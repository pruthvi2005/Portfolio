// Built-in Global Cloud Sync via Supabase REST API (works on Vercel, Netlify, GitHub Pages & localhost)

export const SUPABASE_SETUP_SQL = `create table if not exists public.portfolio_state (
  id text primary key,
  data jsonb not null,
  resume_base64 text,
  updated_at timestamptz default now()
);

alter table public.portfolio_state enable row level security;

create policy "Public read portfolio" on public.portfolio_state
  for select using (true);

create policy "Public upsert portfolio" on public.portfolio_state
  for insert with check (true);

create policy "Public update portfolio" on public.portfolio_state
  for update using (true);`;

export function getCloudConfig() {
  const url = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();
  return {
    enabled: Boolean(url && key),
    url,
    key,
  };
}

function getHeaders(key, extra = {}) {
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    ...extra,
  };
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

export async function pushCloudPortfolio(profileData, resumeBase64) {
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

  const res = await fetch(`${url}/rest/v1/portfolio_state?on_conflict=id`, {
    method: 'POST',
    headers: getHeaders(key, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Cloud save failed (${res.status}): ${errText}`);
  }
  return true;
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
