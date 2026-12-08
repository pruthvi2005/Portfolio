import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Github, RefreshCw } from 'lucide-react';

const HEAT_SHADES_DARK = ['#171717', '#4a2219', '#7d3627', '#c4543d', '#ff7a5c'];
const HEAT_SHADES_LIGHT = ['#ececec', '#fbd4cb', '#f7a796', '#eb745b', '#d9482d'];

function extractGitHubUsername(url, handle) {
  if (url) {
    const match = url.match(/github\.com\/([^/?#]+)/i);
    if (match && match[1]) return match[1].replace(/^@/, '');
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

export function GitHubActivity({ theme, profile }) {
  const username = extractGitHubUsername(profile.links.github, profile.links.githubHandle);
  const [liveStats, setLiveStats] = useState(null);
  const [contributions, setContributions] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchGitHub = async (force = false) => {
    const cacheKey = `gh_live_v1_${username}`;
    if (!force) {
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Date.now() - parsed.ts < 5 * 60 * 1000) {
            setLiveStats(parsed.stats);
            setContributions(parsed.contributions);
            return;
          }
        }
      } catch {
        // ignore cache errors
      }
    }

    setLoading(true);
    try {
      const [userRes, reposRes, contribRes] = await Promise.allSettled([
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}`),
        fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100`),
        fetch(`https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=last`),
      ]);

      let repositories = profile.githubStats.repositories;
      let followers = profile.githubStats.followers;
      let stars = profile.githubStats.stars;
      let totalContributions = profile.githubStats.contributions;
      let contribList = null;

      if (userRes.status === 'fulfilled' && userRes.value.ok) {
        const u = await userRes.value.json();
        if (typeof u.public_repos === 'number') repositories = u.public_repos;
        if (typeof u.followers === 'number') followers = u.followers;
      }

      if (reposRes.status === 'fulfilled' && reposRes.value.ok) {
        const repos = await reposRes.value.json();
        if (Array.isArray(repos)) {
          stars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
        }
      }

      if (contribRes.status === 'fulfilled' && contribRes.value.ok) {
        const c = await contribRes.value.json();
        if (c?.total && typeof c.total.lastYear === 'number') {
          totalContributions = c.total.lastYear;
        }
        if (Array.isArray(c?.contributions)) {
          contribList = c.contributions;
        }
      }

      const nextStats = {
        repositories,
        stars,
        followers,
        contributions: totalContributions,
      };
      setLiveStats(nextStats);
      if (contribList) setContributions(contribList);

      try {
        sessionStorage.setItem(
          cacheKey,
          JSON.stringify({ ts: Date.now(), stats: nextStats, contributions: contribList })
        );
      } catch {
        // ignore
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGitHub(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const activeStats = liveStats || profile.githubStats;
  const weeks = useMemo(() => groupContributionsToWeeks(contributions), [contributions]);

  const shades = theme === 'dark' ? HEAT_SHADES_DARK : HEAT_SHADES_LIGHT;
  const stats = [
    { value: activeStats.repositories, label: 'Repositories' },
    { value: activeStats.stars, label: 'Stars earned' },
    { value: activeStats.followers, label: 'Followers' },
    { value: activeStats.contributions, label: 'Contributions (1y)' },
  ];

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
          {liveStats && (
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 600,
                padding: '0.16rem 0.55rem',
                borderRadius: 9999,
                backgroundColor: 'var(--card)',
                border: '1px solid var(--border-strong)',
                color: 'var(--fg-muted)',
              }}
            >
              Live · @{username}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={() => fetchGitHub(true)}
            title="Refresh live GitHub stats"
            aria-label="Refresh live GitHub stats"
            className="btn-outline"
            style={{ padding: '0.42rem 0.55rem', fontSize: '0.8rem' }}
          >
            <RefreshCw size={13} className={loading ? 'spin-icon' : ''} />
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
        {stats.map((s) => (
          <div
            key={s.label}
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
        ))}
      </div>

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
