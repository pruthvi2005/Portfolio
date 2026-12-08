// Built-in Global Cloud Sync via Supabase REST API (works on Vercel, Netlify, GitHub Pages & localhost)

export const SUPABASE_SETUP_SQL = `create table if not exists public.portfolio_state (
  id text primary key,
  data jsonb not null,
  resume_base64 text,
  updated_at timestamptz default now()
);

alter table public.portfolio_state enable row level security;

drop policy if exists "Public read portfolio" on public.portfolio_state;
create policy "Public read portfolio" on public.portfolio_state
  for select using (true);

drop policy if exists "Public upsert portfolio" on public.portfolio_state;
create policy "Public upsert portfolio" on public.portfolio_state
  for insert with check (true);

drop policy if exists "Public update portfolio" on public.portfolio_state;
create policy "Public update portfolio" on public.portfolio_state
  for update using (true);`;

export function getCloudConfig() {
  const url = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();
  return {
    enabled: Boolean(url && key),
    url,
    key,
  };
}

function getHeaders(key, extra = {}) {
  const headers = {
    apikey: key,
    'Content-Type': 'application/json',
    ...extra,
  };
  // Legacy JWT anon keys (eyJ...) expect Authorization: Bearer; new sb_publishable_ keys must only use apikey
  if (!key.startsWith('sb_')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

export async function fetchCloudPortfolio() {
  const { enabled, url, key } = getCloudConfig();
  if (!enabled) return null;

  const res = await fetch(
    `${url}/rest/v1/portfolio_state?id=eq.main&select=data,resume_base64,updated_at`,
    {
      method: 'GET',
      headers: getHeaders(key),
    }
  );
  if (!res.ok) {
    throw new Error(`Cloud fetch failed (${res.status})`);
  }
  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0) return null;
  return rows[0];
}

export async function pushCloudPortfolio(profileData, resumeBase64, options = {}) {
  const { enabled, url, key } = getCloudConfig();
  if (!enabled) return false;

  const body = {
    id: 'main',
    data: profileData,
    updated_at: new Date().toISOString(),
  };
  if (resumeBase64 !== undefined) {
    body.resume_base64 = resumeBase64;
  }

  const serialized = JSON.stringify(body);
  const canKeepalive = Boolean(options.keepalive) && serialized.length < 60000;

  const res = await fetch(`${url}/rest/v1/portfolio_state?on_conflict=id`, {
    method: 'POST',
    headers: getHeaders(key, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: serialized,
    ...(canKeepalive ? { keepalive: true } : {}),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Cloud save failed (${res.status}): ${errText}`);
  }
  return true;
}

const GITHUB_PUBLISH_CFG_KEY = 'pruthvi_github_publish_cfg_v1';

export function loadGitHubPublishConfig() {
  try {
    const raw = localStorage.getItem(GITHUB_PUBLISH_CFG_KEY);
    if (!raw) return { repo: '', branch: 'main', token: '' };
    const parsed = JSON.parse(raw);
    return {
      repo: String(parsed.repo || ''),
      branch: String(parsed.branch || 'main'),
      token: String(parsed.token || ''),
    };
  } catch {
    return { repo: '', branch: 'main', token: '' };
  }
}

export function saveGitHubPublishConfig(cfg) {
  try {
    localStorage.setItem(
      GITHUB_PUBLISH_CFG_KEY,
      JSON.stringify({
        repo: String(cfg.repo || '').trim(),
        branch: String(cfg.branch || 'main').trim() || 'main',
        token: String(cfg.token || '').trim(),
      })
    );
  } catch {
    // ignore storage errors
  }
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

async function upsertGitHubFile({ owner, repo, branch, token, path, contentBase64, message }) {
  const encodedPath = path.split('/').map(encodeURIComponent).join('/');
  const apiUrl = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
    repo
  )}/contents/${encodedPath}`;
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };

  let sha;
  const getRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
    method: 'GET',
    headers,
    cache: 'no-store',
  });
  if (getRes.ok) {
    const existing = await getRes.json();
    sha = existing.sha;
  } else if (getRes.status !== 404) {
    const err = await getRes.json().catch(() => ({}));
    throw new Error(err.message || `GitHub read failed for ${path} (${getRes.status})`);
  }

  const putRes = await fetch(apiUrl, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      message,
      content: contentBase64,
      branch,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putRes.ok) {
    const err = await putRes.json().catch(() => ({}));
    throw new Error(err.message || `GitHub commit failed for ${path} (${putRes.status})`);
  }
  return putRes.json();
}

export async function publishProfileToGitHub({ repoSlug, branch = 'main', token, profileData, resumeBlob }) {
  const cleanedSlug = repoSlug
    .trim()
    .replace(/^https?:\/\/github\.com\//i, '')
    .replace(/\.git$/i, '')
    .replace(/^\/+|\/+$/g, '');
  const parts = cleanedSlug.split('/').filter(Boolean);
  if (parts.length !== 2) {
    throw new Error('Enter repository as owner/repo (e.g. pruthvi2005/portfolio).');
  }
  const [owner, repo] = parts;
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error('GitHub Personal Access Token is required.');
  }

  const normalizedProfile = resumeBlob
    ? {
        ...profileData,
        links: {
          ...profileData.links,
          resumeUrl: '/resume.pdf',
          hasCustomResume: false,
          customResumeSize: '',
        },
      }
    : profileData;

  const profileSource = `/* Default Portfolio Profile Configuration\n * Updated via Live Editor Studio\n */\n\nexport const DEFAULT_PROFILE = ${JSON.stringify(
    normalizedProfile,
    null,
    2
  )};\n\nexport const PROFILE = DEFAULT_PROFILE;\n`;

  const result = await upsertGitHubFile({
    owner,
    repo,
    branch: branch.trim() || 'main',
    token: cleanToken,
    path: 'src/data/profile.js',
    contentBase64: utf8ToBase64(profileSource),
    message: 'chore: update portfolio profile via Editor Studio',
  });

  if (resumeBlob) {
    const dataUrl = await fileToDataUrl(resumeBlob);
    const base64 = dataUrl.split(',')[1] || '';
    if (base64) {
      await upsertGitHubFile({
        owner,
        repo,
        branch: branch.trim() || 'main',
        token: cleanToken,
        path: 'public/resume.pdf',
        contentBase64: base64,
        message: 'chore: update resume PDF via Editor Studio',
      });
    }
  }

  return {
    commitUrl: result?.commit?.html_url || `https://github.com/${owner}/${repo}`,
    repo: `${owner}/${repo}`,
  };
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export function dataUrlToBlob(dataUrl) {
  const [header, base64] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'application/pdf';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}
