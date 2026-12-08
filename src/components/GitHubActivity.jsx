import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookMarked,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  GitFork,
  Github,
  RefreshCw,
  Search,
  Star,
} from 'lucide-react';

const HEAT_SHADES_DARK = ['#171717', '#4a2219', '#7d3627', '#c4543d', '#ff7a5c'];
const HEAT_SHADES_LIGHT = ['#ececec', '#fbd4cb', '#f7a796', '#eb745b', '#d9482d'];

const LANG_COLORS = {
  Python: '#3572A5',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#563d7c',
  'Jupyter Notebook': '#DA5B0B',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  Shell: '#89e051',
  Go: '#00ADD8',
  Rust: '#dea584',
};

function extractGitHubUsername(url, handle) {
  if (url) {
    const match = url.match(/github\.com\/([^/?#]+)/i);
    if (match && match[1]) return match[1].replace(/^@/, '').trim();
  }
  if (handle) return handle.replace(/^@/, '').trim();
  return 'pruthvi2005';
}

function buildFallbackWeeks() {
  const cols = [];
  for (let w = 0; w < 52; w++) {
    cols.push(new Array(7).fill(0));
  }
  return cols;
}

function groupContributionsToWeeks(contributions) {
  if (!Array.isArray(contributions) || contributions.length === 0) {
    return buildFallbackWeeks();
  }
  const cols = [];
  let current = [];
  const firstDate = new Date(contributions[0].date);
  const startDay = Number.isNaN(firstDate.getDay()) ? 0 : firstDate.getDay();
  for (let pad = 0; pad < startDay; pad++) {
    current.push({ level: 0, count: 0, date: '' });
  }
  for (const item of contributions) {
    current.push(item);
    if (current.length === 7) {
      cols.push(current);
      current = [];
    }
  }
  if (current.length > 0) {
    while (current.length < 7) {
      current.push({ level: 0, count: 0, date: '' });
    }
    cols.push(current);
  }
  return cols;
}

function formatRelativeTime(isoDate) {
  if (!isoDate) return '';
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return '';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  return `${Math.floor(months / 12)}y ago`;
}

function normalizeRepo(r) {
  return {
    id: r.id,
    name: r.name,
    description: r.description || '',
    htmlUrl: r.html_url,
    homepage: r.homepage && /^https?:\/\//i.test(r.homepage) ? r.homepage : '',
    language: r.language || '',
    stars: r.stargazers_count || 0,
    forks: r.forks_count || 0,
    fork: Boolean(r.fork),
    archived: Boolean(r.archived),
    updatedAt: r.pushed_at || r.updated_at || '',
  };
}

export function GitHubActivity({ theme, profile }) {
  const username = extractGitHubUsername(profile.links.github, profile.links.githubHandle);
  const [liveStats, setLiveStats] = useState(null);
  const [reposList, setReposList] = useState(null);
  const [contributions, setContributions] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchStatus, setFetchStatus] = useState('idle'); // 'idle' | 'live' | 'cached' | 'rate-limited' | 'error'
  const [reposOpen, setReposOpen] = useState(true);
  const [repoSort, setRepoSort] = useState('updated'); // 'updated' | 'stars'
  const [hideForks, setHideForks] = useState(true);
  const [repoQuery, setRepoQuery] = useState('');
  const [showAllRepos, setShowAllRepos] = useState(false);

  const fetchGitHub = useCallback(
    async (force = false) => {
      const cacheKey = `gh_live_v2_${username}`;
      if (!force) {
        try {
          const cached = localStorage.getItem(cacheKey);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (
              Date.now() - parsed.ts < 5 * 60 * 1000 &&
              parsed.stats &&
              Array.isArray(parsed.repos)
            ) {
              setLiveStats(parsed.stats);
              setReposList(parsed.repos);
              if (parsed.contributions) setContributions(parsed.contributions);
              setFetchStatus('cached');
              return;
            }
          }
        } catch {
          // ignore cache errors
        }
      }

      setLoading(true);
      const reqInit = force ? { cache: 'no-store' } : undefined;

      try {
        const [userRes, reposRes, contribRes] = await Promise.allSettled([
          fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, reqInit),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`,
            reqInit
          ),
          fetch(
            `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`,
            reqInit
          ),
        ]);

        let gotUser = false;
        let gotRepos = false;
        let rateLimited = false;

        let repositories = profile.githubStats.repositories;
        let followers = profile.githubStats.followers;
        let stars = profile.githubStats.stars;
        let totalContributions = profile.githubStats.contributions;
        let contribList = null;
        let normalizedRepos = null;

        if (userRes.status === 'fulfilled') {
          if (userRes.value.ok) {
            const u = await userRes.value.json();
            if (typeof u.public_repos === 'number') repositories = u.public_repos;
            if (typeof u.followers === 'number') followers = u.followers;
            gotUser = true;
          } else if (userRes.value.status === 403 || userRes.value.status === 429) {
            rateLimited = true;
          }
        }

        if (reposRes.status === 'fulfilled') {
          if (reposRes.value.ok) {
            const repos = await reposRes.value.json();
            if (Array.isArray(repos)) {
              normalizedRepos = repos.map(normalizeRepo);
              stars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
              if (!gotUser) repositories = repos.length;
              gotRepos = true;
            }
          } else if (reposRes.value.status === 403 || reposRes.value.status === 429) {
            rateLimited = true;
          }
        }

        if (contribRes.status === 'fulfilled' && contribRes.value.ok) {
          const c = await contribRes.value.json();
          if (c?.total && typeof c.total.lastYear === 'number') {
            totalContributions = c.total.lastYear;
          }
          if (Array.isArray(c?.contributions)) {
            contribList = c.contributions;
            setContributions(contribList);
          }
        }

        if (gotUser || gotRepos) {
          const nextStats = {
            repositories,
            stars,
            followers,
            contributions: totalContributions,
          };
          setLiveStats(nextStats);
          if (normalizedRepos) setReposList(normalizedRepos);
          setFetchStatus('live');

          try {
            localStorage.setItem(
              cacheKey,
              JSON.stringify({
                ts: Date.now(),
                stats: nextStats,
                repos: normalizedRepos || [],
                contributions: contribList,
              })
            );
          } catch {
            // ignore storage quota errors
          }
        } else {
          setLiveStats(null);
          setReposList(null);
          setFetchStatus(rateLimited ? 'rate-limited' : 'error');
        }
      } catch {
        setLiveStats(null);
        setReposList(null);
        setFetchStatus('error');
      } finally {
        setLoading(false);
      }
    },
    [
      username,
      profile.githubStats.repositories,
      profile.githubStats.followers,
      profile.githubStats.stars,
      profile.githubStats.contributions,
    ]
  );

  useEffect(() => {
    setLiveStats(null);
    setReposList(null);
    setContributions(null);
    setShowAllRepos(false);
    fetchGitHub(false);
  }, [username, fetchGitHub]);

  const activeStats = liveStats || profile.githubStats;
  const weeks = useMemo(() => groupContributionsToWeeks(contributions), [contributions]);

  const fallbackRepos = useMemo(() => {
    return (profile.projects || [])
      .filter((p) => p.codeUrl && /github\.com/i.test(p.codeUrl))
      .map((p) => ({
        id: p.id,
        name: p.codeUrl.split('/').filter(Boolean).pop() || p.title,
        description: p.tagline || p.summary,
        htmlUrl: p.codeUrl,
        homepage: p.liveUrl && p.liveUrl !== p.codeUrl ? p.liveUrl : '',
        language: Array.isArray(p.tech) && p.tech[0] ? p.tech[0] : '',
        stars: 0,
        forks: 0,
        fork: false,
        archived: false,
        updatedAt: '',
      }));
  }, [profile.projects]);

  const displayedRepos = useMemo(() => {
    const source = Array.isArray(reposList) && reposList.length > 0 ? reposList : fallbackRepos;
    const q = repoQuery.trim().toLowerCase();
    const filtered = source.filter((r) => {
      if (hideForks && r.fork) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.language.toLowerCase().includes(q)
      );
    });
    const sorted = [...filtered].sort((a, b) => {
      if (repoSort === 'stars') {
        if (b.stars !== a.stars) return b.stars - a.stars;
      }
      return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
    });
    return sorted;
  }, [reposList, fallbackRepos, repoQuery, hideForks, repoSort]);

  const visibleRepos = showAllRepos ? displayedRepos : displayedRepos.slice(0, 6);
  const usingLiveRepos = Array.isArray(reposList) && reposList.length > 0;

  const shades = theme === 'dark' ? HEAT_SHADES_DARK : HEAT_SHADES_LIGHT;
  const stats = [
    {
      key: 'repositories',
      value: activeStats.repositories,
      label: 'Repositories',
      interactive: true,
    },
    { key: 'stars', value: activeStats.stars, label: 'Stars earned' },
    { key: 'followers', value: activeStats.followers, label: 'Followers' },
    { key: 'contributions', value: activeStats.contributions, label: 'Contributions (1y)' },
  ];

  const statusBadgeText =
    fetchStatus === 'live'
      ? `Live · @${username}`
      : fetchStatus === 'cached'
      ? `Synced · @${username}`
      : fetchStatus === 'rate-limited'
      ? 'GitHub API rate-limited · Fallback'
      : fetchStatus === 'error'
      ? 'Offline · Fallback'
      : `Loading @${username}...`;

  return (
    <div style={{ marginTop: '3.5rem' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          marginBottom: '1.1rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <h3
            className="display"
            style={{ margin: 0, fontSize: '1.45rem', fontWeight: 700, color: 'var(--fg)' }}
          >
            Still building, daily, on GitHub
          </h3>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: '0.72rem',
              fontWeight: 600,
              padding: '0.16rem 0.55rem',
              borderRadius: 9999,
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border-strong)',
              color: 'var(--fg-muted)',
            }}
          >
            <span
              className={`status-dot ${
                fetchStatus === 'live' || fetchStatus === 'cached'
                  ? 'status-available'
                  : fetchStatus === 'rate-limited' || fetchStatus === 'error'
                  ? 'status-busy'
                  : 'status-offline'
              }`}
              style={{ width: 6, height: 6 }}
            />
            <span>{statusBadgeText}</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => fetchGitHub(true)}
            title="Refresh live GitHub stats & repositories"
            aria-label="Refresh live GitHub stats and repositories"
            className="btn-outline"
            style={{ padding: '0.42rem 0.65rem', fontSize: '0.8rem' }}
          >
            <RefreshCw size={13} className={loading ? 'spin-icon' : ''} />
            <span>Refresh</span>
          </button>

          <a
            href={profile.links.github}
            target="_blank"
            rel="noreferrer"
            className="btn-outline"
            style={{ padding: '0.42rem 0.9rem', fontSize: '0.8rem' }}
          >
            <Github size={14} />
            <span>@{username}</span>
            <ArrowUpRight size={13} />
          </a>
        </div>
      </div>

      {/* 4 Stat cards */}
      <div className="github-stats-grid">
        {stats.map((s) =>
          s.interactive ? (
            <button
              key={s.key}
              type="button"
              onClick={() => setReposOpen((v) => !v)}
              className="editorial-card"
              style={{
                padding: '1.05rem 1.15rem',
                borderRadius: 14,
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: reposOpen ? 'var(--accent)' : 'var(--border)',
              }}
              title="Toggle live GitHub repositories box"
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                }}
              >
                <div
                  className="display"
                  style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--fg)', lineHeight: 1.1 }}
                >
                  {s.value}
                </div>
                <span style={{ color: 'var(--accent)' }}>
                  {reposOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                </span>
              </div>
              <div
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--fg-muted)',
                  marginTop: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 4,
                }}
              >
                <span>{s.label}</span>
                <span style={{ fontSize: '0.68rem', color: 'var(--accent)', fontWeight: 600 }}>
                  {reposOpen ? 'Live box open' : 'View repos'}
                </span>
              </div>
            </button>
          ) : (
            <div
              key={s.key}
              className="editorial-card"
              style={{ padding: '1.05rem 1.15rem', borderRadius: 14 }}
            >
              <div
                className="display"
                style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--fg)', lineHeight: 1.1 }}
              >
                {s.value}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--fg-muted)', marginTop: 4 }}>
                {s.label}
              </div>
            </div>
          )
        )}
      </div>

      {/* Dynamic Live Repositories Box */}
      {reposOpen && (
        <div
          className="editorial-card"
          style={{ marginTop: '0.85rem', padding: '1.05rem 1.15rem', borderRadius: 16 }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.65rem',
              marginBottom: '0.9rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <BookMarked size={15} style={{ color: 'var(--accent)' }} />
              <span style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--fg)' }}>
                {usingLiveRepos ? 'Live GitHub Repositories' : 'Featured Repositories'}
              </span>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  padding: '0.12rem 0.5rem',
                  borderRadius: 9999,
                  backgroundColor: 'var(--accent-soft)',
                  color: 'var(--accent)',
                }}
              >
                {displayedRepos.length} shown
              </span>
              {!usingLiveRepos && !loading && (
                <span style={{ fontSize: '0.72rem', color: 'var(--fg-subtle)' }}>
                  (Live API unavailable — showing fallback)
                </span>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={12}
                  style={{
                    position: 'absolute',
                    left: 9,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--fg-subtle)',
                  }}
                />
                <input
                  type="text"
                  value={repoQuery}
                  onChange={(e) => setRepoQuery(e.target.value)}
                  placeholder="Filter repos..."
                  aria-label="Filter GitHub repositories"
                  style={{
                    padding: '0.32rem 0.65rem 0.32rem 1.75rem',
                    fontSize: '0.76rem',
                    borderRadius: 9999,
                    border: '1px solid var(--border-strong)',
                    backgroundColor: 'var(--bg)',
                    color: 'var(--fg)',
                    outline: 'none',
                    width: 150,
                  }}
                />
              </div>

              {[
                { id: 'updated', label: 'Recent' },
                { id: 'stars', label: 'Stars' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRepoSort(opt.id)}
                  style={{
                    padding: '0.28rem 0.62rem',
                    fontSize: '0.73rem',
                    fontWeight: 600,
                    borderRadius: 9999,
                    border:
                      repoSort === opt.id
                        ? '1px solid rgba(255, 122, 92, 0.45)'
                        : '1px solid var(--border-strong)',
                    backgroundColor: repoSort === opt.id ? 'var(--accent-soft)' : 'var(--bg)',
                    color: repoSort === opt.id ? 'var(--accent)' : 'var(--fg-muted)',
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setHideForks((v) => !v)}
                style={{
                  padding: '0.28rem 0.62rem',
                  fontSize: '0.73rem',
                  fontWeight: 500,
                  borderRadius: 9999,
                  border: '1px solid var(--border-strong)',
                  backgroundColor: 'var(--bg)',
                  color: 'var(--fg-muted)',
                  cursor: 'pointer',
                }}
              >
                {hideForks ? 'Sources only' : 'All (incl. forks)'}
              </button>
            </div>
          </div>

          {loading && !usingLiveRepos ? (
            <div
              style={{
                padding: '1.5rem 0.5rem',
                textAlign: 'center',
                fontSize: '0.84rem',
                color: 'var(--fg-muted)',
              }}
            >
              Fetching live repositories from GitHub for @{username}...
            </div>
          ) : visibleRepos.length === 0 ? (
            <div
              style={{
                padding: '1.25rem 0.5rem',
                textAlign: 'center',
                fontSize: '0.82rem',
                color: 'var(--fg-muted)',
              }}
            >
              No repositories match &ldquo;{repoQuery}&rdquo;.
            </div>
          ) : (
            <div className="github-repos-grid">
              {visibleRepos.map((repo) => (
                <div
                  key={repo.id}
                  style={{
                    padding: '0.85rem 0.95rem',
                    borderRadius: 12,
                    backgroundColor: 'var(--bg)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.65rem',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                      }}
                    >
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          fontWeight: 700,
                          fontSize: '0.88rem',
                          color: 'var(--fg)',
                          textDecoration: 'none',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {repo.name}
                      </a>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                        {repo.fork && (
                          <span
                            style={{
                              fontSize: '0.66rem',
                              padding: '0.08rem 0.4rem',
                              borderRadius: 9999,
                              border: '1px solid var(--border-strong)',
                              color: 'var(--fg-subtle)',
                            }}
                          >
                            Fork
                          </span>
                        )}
                        {repo.homepage && (
                          <a
                            href={repo.homepage}
                            target="_blank"
                            rel="noreferrer"
                            title="Open live deployment"
                            aria-label={`Open live site for ${repo.name}`}
                            style={{ color: 'var(--accent)', display: 'inline-flex' }}
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
                        <a
                          href={repo.htmlUrl}
                          target="_blank"
                          rel="noreferrer"
                          title="Open repository on GitHub"
                          aria-label={`Open ${repo.name} on GitHub`}
                          style={{ color: 'var(--fg-muted)', display: 'inline-flex' }}
                        >
                          <ArrowUpRight size={14} />
                        </a>
                      </div>
                    </div>

                    <p
                      style={{
                        margin: '0.35rem 0 0',
                        fontSize: '0.78rem',
                        lineHeight: 1.5,
                        color: 'var(--fg-muted)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {repo.description || 'Repository on GitHub.'}
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.5rem',
                      fontSize: '0.72rem',
                      color: 'var(--fg-subtle)',
                    }}
                  >
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.7rem' }}>
                      {repo.language && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <span
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: 9999,
                              backgroundColor: LANG_COLORS[repo.language] || 'var(--accent)',
                              display: 'inline-block',
                            }}
                          />
                          <span>{repo.language}</span>
                        </span>
                      )}
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Star size={11} />
                        <span>{repo.stars}</span>
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <GitFork size={11} />
                        <span>{repo.forks}</span>
                      </span>
                    </div>

                    {repo.updatedAt && (
                      <span>Updated {formatRelativeTime(repo.updatedAt)}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {displayedRepos.length > 6 && (
            <div style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                onClick={() => setShowAllRepos((v) => !v)}
                className="btn-outline"
                style={{ padding: '0.38rem 0.9rem', fontSize: '0.76rem' }}
              >
                {showAllRepos
                  ? 'Show fewer repositories'
                  : `Show all ${displayedRepos.length} repositories`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Contribution Heatmap */}
      <div
        className="editorial-card"
        style={{ marginTop: '0.85rem', padding: '1rem 1.15rem', borderRadius: 16 }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '0.75rem',
            fontSize: '0.78rem',
            color: 'var(--fg-muted)',
          }}
        >
          <span>Last 12 months ({activeStats.contributions} contributions)</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span>Less</span>
            {shades.map((c, i) => (
              <span
                key={i}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 2.5,
                  backgroundColor: c,
                  display: 'inline-block',
                }}
              />
            ))}
            <span>More</span>
          </span>
        </div>

        <div style={{ overflowX: 'auto', paddingBottom: 4 }}>
          <div style={{ display: 'flex', gap: 4, minWidth: 'max-content' }}>
            {weeks.map((days, wIdx) => (
              <div key={wIdx} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {days.map((cell, dIdx) => {
                  const lvl = typeof cell === 'number' ? cell : Math.min(4, Math.max(0, cell.level || 0));
                  const title =
                    typeof cell === 'object' && cell.date
                      ? `${cell.count} contributions on ${cell.date}`
                      : undefined;
                  return (
                    <span
                      key={dIdx}
                      title={title}
                      style={{
                        width: 11,
                        height: 11,
                        borderRadius: 2.5,
                        backgroundColor: shades[lvl],
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .github-stats-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
        }
        .github-repos-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.65rem;
        }
        @media (min-width: 640px) {
          .github-repos-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (min-width: 680px) {
          .github-stats-grid {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }
        @keyframes spin360 {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin-icon {
          animation: spin360 0.9s linear infinite;
        }
      `}</style>
    </div>
  );
}
