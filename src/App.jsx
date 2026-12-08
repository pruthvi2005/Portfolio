import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  Download,
  Github,
  GraduationCap,
  Instagram,
  Linkedin,
  Mail,
} from 'lucide-react';
import { usePortfolioData } from './utils/portfolioStore';
import { useRealtimeSchedule } from './utils/timeStatus';
import { Navbar } from './components/Navbar';
import {
  AboutWaveAvatar,
  BookAvatar,
  GrowthChartAvatar,
  HeroLaptopAvatar,
  ProjectsPointAvatar,
  SkillsToolsAvatar,
} from './components/Avatars';
import { RoughHighlight } from './components/RoughHighlight';
import { DayInLifeModal } from './components/DayInLifeModal';
import { ResumeModal } from './components/ResumeModal';
import { CommandMenu } from './components/CommandMenu';
import { ProjectModal } from './components/ProjectModal';
import { GitHubActivity } from './components/GitHubActivity';
import { ContactSection } from './components/ContactSection';
import { AdminPage } from './pages/AdminPage';

function isAdminLocation() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname === '/admin' ||
    window.location.pathname.startsWith('/admin/') ||
    window.location.hash === '#/admin'
  );
}

export default function App() {
  const {
    profile,
    rawProfile,
    lastSyncedAt,
    cloudStatus,
    cloudError,
    cloudEnabled,
    pushNowToCloud,
    pullFromCloud,
    updateProfile,
    uploadResume,
    resetResume,
    resetAllData,
  } = usePortfolioData();

  const [isAdminRoute, setIsAdminRoute] = useState(() => isAdminLocation());
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('portfolio-theme') || 'dark';
    }
    return 'dark';
  });
  const [dayModalOpen, setDayModalOpen] = useState(false);
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [expandedExp, setExpandedExp] = useState({});
  const [moreTab, setMoreTab] = useState('education');
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);
  const [toast, setToast] = useState('');

  const scheduleState = useRealtimeSchedule(profile);

  useEffect(() => {
    document.title = isAdminRoute
      ? `Editor Studio — ${profile.fullName}`
      : `${profile.fullName} — ${profile.role}`;
  }, [isAdminRoute, profile.fullName, profile.role]);

  // Keep SVG favicon synced with monogram
  useEffect(() => {
    const label = (profile.monogram || 'PR').slice(0, 3);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#ff7a5c"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" fill="#ffffff" font-family="Inter,system-ui,sans-serif" font-size="${
      label.length > 2 ? 22 : 28
    }" font-weight="800">${label}</text></svg>`;
    let link = document.querySelector("link[rel='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/svg+xml';
      document.head.appendChild(link);
    }
    link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }, [profile.monogram]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('portfolio-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onNav = () => setIsAdminRoute(isAdminLocation());
    window.addEventListener('popstate', onNav);
    window.addEventListener('hashchange', onNav);
    return () => {
      window.removeEventListener('popstate', onNav);
      window.removeEventListener('hashchange', onNav);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const navigateToAdmin = () => {
    window.history.pushState({}, '', '/admin');
    setIsAdminRoute(true);
    window.scrollTo(0, 0);
  };

  const navigateToPortfolio = () => {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
    window.scrollTo(0, 0);
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.links.email);
      showToast(`Copied ${profile.links.email}`);
    } catch {
      window.location.href = `mailto:${profile.links.email}`;
    }
  };

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  if (isAdminRoute) {
    return (
      <AdminPage
        profile={profile}
        rawProfile={rawProfile}
        lastSyncedAt={lastSyncedAt}
        cloudStatus={cloudStatus}
        cloudError={cloudError}
        cloudEnabled={cloudEnabled}
        onPushNow={pushNowToCloud}
        onPullNow={pullFromCloud}
        onUpdateProfile={updateProfile}
        onUploadResume={uploadResume}
        onResetResume={resetResume}
        onResetAll={resetAllData}
        onBackToPortfolio={navigateToPortfolio}
      />
    );
  }

  return (
    <div id="top" style={{ position: 'relative', zIndex: 2 }}>
      <Navbar
        profile={profile}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenCommandMenu={() => setCommandOpen(true)}
        onOpenResume={() => setResumeModalOpen(true)}
      />

      <main className="container-editorial">
        {/* ================= HERO ================= */}
        <section
          className="hero-grid"
          style={{
            paddingTop: '7.5rem',
            paddingBottom: '4.5rem',
            alignItems: 'center',
          }}
        >
          {/* Left Column */}
          <div>
            <div
              className="animate-hero-1"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontSize: '0.96rem',
                color: 'var(--fg-muted)',
                marginBottom: '0.85rem',
              }}
            >
              <span>{scheduleState.greeting}, I&apos;m</span>
              <span className="wave-hand" role="img" aria-label="waving hand">
                👋
              </span>
            </div>

            <h1
              className="display animate-hero-2"
              style={{
                margin: 0,
                fontSize: 'clamp(2.3rem, 5.8vw, 4.15rem)',
                fontWeight: 800,
                lineHeight: 0.98,
                color: 'var(--fg)',
              }}
            >
              {profile.fullName}
              <span style={{ color: 'var(--accent)' }}>.</span>
            </h1>

            <p
              className="animate-hero-3"
              style={{
                marginTop: '1.3rem',
                marginBottom: 0,
                fontSize: '1.05rem',
                lineHeight: 1.65,
                color: 'var(--fg-muted)',
                maxWidth: 570,
              }}
            >
              {profile.heroLead}{' '}
              <strong style={{ color: 'var(--fg)', fontWeight: 600 }}>{profile.heroBold1}</strong>,{' '}
              <strong style={{ color: 'var(--fg)', fontWeight: 600 }}>{profile.heroBold2}</strong>,
              and{' '}
              <strong style={{ color: 'var(--fg)', fontWeight: 600 }}>{profile.heroBold3}</strong>{' '}
              that turn{' '}
              <RoughHighlight type="underline" strokeWidth={2.2} delay={450}>
                <span style={{ color: 'var(--fg)', fontWeight: 600 }}>{profile.heroUnderline}</span>
              </RoughHighlight>{' '}
              {profile.heroSuffix}
            </p>

            {/* Primary CTAs + Download Résumé */}
            <div
              className="animate-hero-4"
              style={{
                marginTop: '1.85rem',
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.85rem',
              }}
            >
              <a href="#projects" className="btn-contrast">
                <span>View my work</span>
                <ArrowUpRight size={15} />
              </a>

              <a
                href={profile.links.resumeUrl}
                download={profile.links.resumeFileName}
                className="btn-outline"
              >
                <Download size={14} />
                <span>Download Résumé</span>
              </a>

              <a
                href="#contact"
                style={{
                  color: 'var(--fg)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  textDecoration: 'underline',
                  textUnderlineOffset: 5,
                  textDecorationColor: 'var(--border-strong)',
                  padding: '0.35rem 0.25rem',
                }}
              >
                Get in touch
              </a>
            </div>

            {/* Social Links (GitHub, LinkedIn, LeetCode, Instagram, Email) */}
            <div
              className="animate-hero-4"
              style={{
                marginTop: '1.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '1.25rem',
                flexWrap: 'wrap',
              }}
            >
              <a
                href={profile.links.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
                className="social-icon-link"
              >
                <Github size={19} />
              </a>

              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
                className="social-icon-link"
              >
                <Linkedin size={19} />
              </a>

              {profile.links.leetcode && (
                <a
                  href={profile.links.leetcode}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LeetCode profile"
                  title="LeetCode"
                  className="social-icon-link"
                >
                  <LeetCodeIcon size={19} />
                </a>
              )}

              {profile.links.instagram && (
                <a
                  href={profile.links.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram profile"
                  title="Instagram"
                  className="social-icon-link"
                >
                  <Instagram size={19} />
                </a>
              )}

              <a
                href={`mailto:${profile.links.email}`}
                aria-label="Send email"
                title={profile.links.email}
                className="social-icon-link"
              >
                <Mail size={19} />
              </a>
            </div>
          </div>

          {/* Right Column: Illustrated Avatar + Clickable Real-Time Status Pill */}
          <div
            className="animate-avatar"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifySelf: 'center',
            }}
          >
            <button
              type="button"
              onClick={() => setDayModalOpen(true)}
              aria-label="Open real-time status and daily schedule"
              style={{
                background: 'transparent',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div className="avatar-fade-mask" style={{ width: 330, height: 320 }}>
                <HeroLaptopAvatar size={330} />
              </div>

              <div
                style={{
                  marginTop: '-0.35rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.45rem 0.9rem',
                  borderRadius: 9999,
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--fg)',
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.22)',
                }}
              >
                <span className={`status-dot status-${scheduleState.currentBlock.status}`} />
                <span>{scheduleState.currentBlock.shortPill}</span>
                <span
                  className="mono"
                  style={{
                    fontSize: '0.73rem',
                    color: 'var(--fg-muted)',
                    borderLeft: '1px solid var(--border-strong)',
                    paddingLeft: '0.5rem',
                  }}
                >
                  {scheduleState.clockShort} {profile.timezoneLabel}
                </span>
                <ChevronRight size={14} style={{ color: 'var(--fg-muted)' }} />
              </div>
            </button>

            <div
              style={{
                marginTop: '0.55rem',
                fontSize: '0.74rem',
                color: 'var(--fg-subtle)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <Clock size={12} />
              <span>Click to check live schedule</span>
            </div>
          </div>
        </section>

        {/* ================= ABOUT ME ================= */}
        <section id="about" style={{ paddingTop: '4.5rem', paddingBottom: '4rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1.5rem',
              marginBottom: '1.5rem',
            }}
          >
            <h2
              className="display"
              style={{
                margin: 0,
                fontSize: 'clamp(1.85rem, 4vw, 2.5rem)',
                fontWeight: 800,
                color: 'var(--fg)',
                lineHeight: 1.05,
              }}
            >
              {profile.about.heading}
            </h2>
            <div style={{ flexShrink: 0 }} className="hide-xs">
              <AboutWaveAvatar size={136} />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '1.1rem',
              maxWidth: 740,
              fontSize: '1.01rem',
              lineHeight: 1.72,
              color: 'var(--fg-muted)',
            }}
          >
            {profile.about.paragraphs.map((p, idx) => (
              <p key={idx} style={{ margin: 0 }}>
                {p.before}
                <RoughHighlight
                  type={p.highlightType || 'underline'}
                  strokeWidth={2}
                  delay={180 + idx * 120}
                >
                  <strong style={{ color: 'var(--fg)', fontWeight: 600 }}>{p.highlight}</strong>
                </RoughHighlight>
                {p.after}
              </p>
            ))}
          </div>

          {/* Quick Facts Grid */}
          <div className="about-facts-grid" style={{ marginTop: '2rem' }}>
            {profile.about.quickFacts.map((fact, i) => (
              <div
                key={i}
                className="editorial-card"
                style={{ padding: '1rem 1.15rem', borderRadius: 14 }}
              >
                <div style={{ fontSize: '0.74rem', color: 'var(--fg-subtle)', marginBottom: 4 }}>
                  {fact.label}
                </div>
                <div style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--fg)' }}>
                  {fact.value}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              marginTop: '1.6rem',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <button
              type="button"
              onClick={() => setResumeModalOpen(true)}
              className="btn-outline"
            >
              <Download size={14} />
              <span>Preview &amp; Download Résumé</span>
            </button>

            <button
              type="button"
              onClick={() => setDayModalOpen(true)}
              className="btn-outline"
            >
              <Clock size={14} style={{ color: 'var(--accent)' }} />
              <span>
                Live Time: {scheduleState.clockLive} {profile.timezoneLabel}
              </span>
            </button>
          </div>
        </section>

        {/* ================= EXPERIENCE (Where I've grown) ================= */}
        <section id="experience" style={{ paddingTop: '4.5rem', paddingBottom: '3.5rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1.5rem',
              marginBottom: '1.5rem',
            }}
          >
            <h2
              className="display"
              style={{
                margin: 0,
                fontSize: 'clamp(1.85rem, 4vw, 2.5rem)',
                fontWeight: 800,
                color: 'var(--fg)',
                lineHeight: 1.05,
              }}
            >
              Where I&apos;ve grown
            </h2>
            <div style={{ flexShrink: 0 }} className="hide-xs">
              <GrowthChartAvatar size={156} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {profile.experience.map((exp) => {
              const isExpanded = !!expandedExp[exp.id];
              const bullets =
                Array.isArray(exp.highlights) && exp.highlights.length > 0
                  ? exp.highlights
                  : [exp.summary];
              const shownBullets = isExpanded ? bullets : bullets.slice(0, 1);

              return (
                <div
                  key={exp.id}
                  className="editorial-card"
                  style={{ padding: '1.6rem 1.65rem' }}
                >
                  {/* Company Header */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.9rem',
                      marginBottom: '1.45rem',
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 11,
                        backgroundColor: 'var(--accent)',
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '0.95rem',
                        letterSpacing: '-0.02em',
                        flexShrink: 0,
                      }}
                    >
                      {exp.monogram ||
                        exp.company
                          .split(' ')
                          .map((w) => w[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1.08rem', color: 'var(--fg)' }}>
                        {exp.company}
                      </div>
                      <div style={{ fontSize: '0.84rem', color: 'var(--fg-muted)', marginTop: 2 }}>
                        {exp.location}
                      </div>
                    </div>
                  </div>

                  {/* Role Timeline Row */}
                  <div
                    style={{
                      position: 'relative',
                      paddingLeft: '1.75rem',
                    }}
                  >
                    {/* Vertical timeline line */}
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: 7,
                        top: 10,
                        bottom: 6,
                        width: 1.5,
                        backgroundColor: 'var(--border-strong)',
                      }}
                    />

                    {/* Coral timeline dot */}
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: 1,
                        top: 5,
                        width: 13,
                        height: 13,
                        borderRadius: 9999,
                        backgroundColor: 'var(--accent)',
                        boxShadow: '0 0 0 4px var(--accent-soft)',
                      }}
                    />

                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '1.02rem', color: 'var(--fg)' }}>
                          {exp.role}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--fg-muted)', marginTop: 2 }}>
                          {exp.employmentType || (/intern/i.test(exp.role) ? 'Internship' : 'Full-time')}
                        </div>
                      </div>

                      <span
                        style={{
                          fontSize: '0.84rem',
                          fontWeight: 500,
                          color: (exp.isCurrent ?? exp.id === 'dyashin-intern') ? 'var(--accent)' : 'var(--fg-muted)',
                        }}
                      >
                        {exp.period}
                      </span>
                    </div>

                    <ul
                      style={{
                        margin: '0.85rem 0 0',
                        paddingLeft: '1.05rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.45rem',
                        fontSize: '0.92rem',
                        lineHeight: 1.65,
                        color: 'var(--fg-muted)',
                      }}
                    >
                      {shownBullets.map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>

                    {bullets.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedExp((prev) => ({ ...prev, [exp.id]: !isExpanded }))
                        }
                        style={{
                          marginTop: '0.75rem',
                          background: 'transparent',
                          border: 'none',
                          padding: 0,
                          cursor: 'pointer',
                          color: 'var(--accent)',
                          fontSize: '0.84rem',
                          fontWeight: 600,
                        }}
                      >
                        {isExpanded ? 'Show less' : 'Show more'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ================= PROJECTS ================= */}
        <section id="projects" style={{ paddingTop: '4.5rem', paddingBottom: '3.5rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBottom: '1.65rem',
            }}
          >
            <div>
              <h2
                className="display"
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.85rem, 4vw, 2.5rem)',
                  fontWeight: 800,
                  color: 'var(--fg)',
                  lineHeight: 1.05,
                }}
              >
                Things I&apos;ve shipped
              </h2>
              <p style={{ margin: '0.5rem 0 0', fontSize: '0.95rem', color: 'var(--fg-muted)' }}>
                Selected full-stack, backend, and AI/ML engineering projects.
              </p>
            </div>
            <div style={{ flexShrink: 0 }} className="hide-xs">
              <ProjectsPointAvatar size={136} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {profile.projects.map((project) => (
              <article
                key={project.id}
                className="editorial-card project-card"
                style={{ padding: '1.5rem 1.6rem' }}
              >
                <div className="project-card-inner">
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.65rem',
                        flexWrap: 'wrap',
                        marginBottom: '0.35rem',
                      }}
                    >
                      <h3
                        className="display"
                        style={{
                          margin: 0,
                          fontSize: '1.45rem',
                          fontWeight: 800,
                          color: 'var(--fg)',
                        }}
                      >
                        {project.title}
                      </h3>
                      <span
                        style={{
                          fontSize: '0.73rem',
                          padding: '0.16rem 0.55rem',
                          borderRadius: 9999,
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent)',
                          fontWeight: 600,
                        }}
                      >
                        {project.metrics}
                      </span>
                    </div>

                    <p
                      style={{
                        margin: '0.35rem 0 0',
                        fontSize: '0.96rem',
                        color: 'var(--fg)',
                        fontWeight: 500,
                      }}
                    >
                      {project.tagline}
                    </p>
                    <p
                      style={{
                        margin: '0.4rem 0 0',
                        fontSize: '0.88rem',
                        lineHeight: 1.6,
                        color: 'var(--fg-muted)',
                      }}
                    >
                      {project.summary}
                    </p>

                    <div
                      style={{
                        marginTop: '1rem',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '0.5rem 0.85rem',
                        fontSize: '0.78rem',
                        color: 'var(--fg-subtle)',
                      }}
                    >
                      {project.tech.map((t) => (
                        <span key={t}>{t}</span>
                      ))}
                    </div>
                  </div>

                  {/* Right-aligned links matching reference */}
                  <div className="project-links">
                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        padding: 0,
                        cursor: 'pointer',
                        color: 'var(--accent)',
                        fontWeight: 600,
                        fontSize: '0.86rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <span>Read case study</span>
                      <ArrowRight size={14} />
                    </button>

                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={projectActionLinkStyle}
                    >
                      <span>Live</span>
                      <ArrowUpRight size={14} />
                    </a>

                    <a
                      href={project.codeUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={projectActionLinkStyle}
                    >
                      <span>Code</span>
                      <Github size={14} />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1.5rem' }}>
            <a
              href={profile.links.github}
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
            >
              <span>View all repositories on GitHub</span>
              <ArrowUpRight size={14} />
            </a>
          </div>

          <GitHubActivity theme={theme} profile={profile} />
        </section>

        {/* ================= SKILLS ================= */}
        <section id="skills" style={{ paddingTop: '4.5rem', paddingBottom: '2rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1.5rem',
              marginBottom: '1.35rem',
            }}
          >
            <div>
              <h2
                className="display"
                style={{
                  margin: 0,
                  fontSize: 'clamp(1.85rem, 4vw, 2.5rem)',
                  fontWeight: 800,
                  color: 'var(--fg)',
                }}
              >
                Tools of my trade
              </h2>
              <p style={{ margin: '0.45rem 0 0', fontSize: '0.94rem', color: 'var(--fg-muted)' }}>
                Core stack I ship with every day.
              </p>
            </div>
            <div style={{ flexShrink: 0 }} className="hide-xs">
              <SkillsToolsAvatar size={136} />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
            {profile.skills.core.map((skill) => (
              <span
                key={skill}
                style={{
                  fontSize: '0.84rem',
                  fontWeight: 500,
                  padding: '0.45rem 0.9rem',
                  borderRadius: 9999,
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border)',
                  color: 'var(--fg)',
                }}
              >
                {skill}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowAllSkills((v) => !v)}
            style={{
              marginTop: '1.15rem',
              background: 'transparent',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              color: 'var(--accent)',
              fontSize: '0.86rem',
              fontWeight: 600,
            }}
          >
            <span>
              {showAllSkills ? 'Hide categorized breakdown' : 'Show categorized breakdown'}
            </span>
            {showAllSkills ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
          </button>

          {showAllSkills && (
            <div className="skills-groups-grid" style={{ marginTop: '1.25rem' }}>
              {profile.skills.groups.map((grp) => (
                <div
                  key={grp.category}
                  className="editorial-card"
                  style={{ padding: '1rem 1.15rem', borderRadius: 14 }}
                >
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: 'var(--fg-muted)',
                      marginBottom: '0.65rem',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    {grp.category}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {grp.items.map((item) => (
                      <span
                        key={item}
                        style={{
                          fontSize: '0.78rem',
                          padding: '0.26rem 0.6rem',
                          borderRadius: 8,
                          backgroundColor: 'var(--bg)',
                          border: '1px solid var(--border)',
                          color: 'var(--fg)',
                        }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ================= LIFE BEYOND THE CODE ================= */}
        <section id="more" style={{ paddingTop: '4.5rem', paddingBottom: '2rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1.5rem',
              marginBottom: '1.4rem',
            }}
          >
            <h2
              className="display"
              style={{
                margin: 0,
                fontSize: 'clamp(1.85rem, 4vw, 2.5rem)',
                fontWeight: 800,
                color: 'var(--fg)',
                lineHeight: 1.05,
              }}
            >
              Life beyond the code
            </h2>
            <div style={{ flexShrink: 0 }} className="hide-xs">
              <BookAvatar size={136} />
            </div>
          </div>

          {(() => {
            const educationsList =
              Array.isArray(profile.educations) && profile.educations.length > 0
                ? profile.educations
                : profile.education
                ? [
                    {
                      id: 'edu-default',
                      institution: profile.education.institution,
                      degree: profile.education.degree,
                      location: profile.location,
                      period: profile.education.period,
                      score: '',
                    },
                  ]
                : [];

            const tabs = [
              {
                id: 'education',
                label: 'Education',
                count: educationsList.length,
                icon: GraduationCap,
              },
              {
                id: 'publications',
                label: 'Publications',
                count: profile.publications.length,
                icon: BookOpen,
              },
              {
                id: 'leadership',
                label: 'Leadership',
                count: profile.leadership.length,
                icon: Award,
              },
            ];

            return (
              <>
                {/* Segmented Pill Tabs matching reference */}
                <div
                  style={{
                    display: 'inline-flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.35rem',
                    borderRadius: 16,
                    backgroundColor: 'var(--card)',
                    border: '1px solid var(--border)',
                    marginBottom: '1.25rem',
                  }}
                >
                  {tabs.map((t) => {
                    const Icon = t.icon;
                    const active = moreTab === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setMoreTab(t.id)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          padding: '0.48rem 0.9rem',
                          borderRadius: 12,
                          border: active
                            ? '1px solid rgba(255, 122, 92, 0.35)'
                            : '1px solid transparent',
                          backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                          color: active ? 'var(--accent)' : 'var(--fg-muted)',
                          fontWeight: active ? 600 : 500,
                          fontSize: '0.84rem',
                          cursor: 'pointer',
                          transition: 'all 150ms ease',
                        }}
                      >
                        <Icon size={14} />
                        <span>{t.label}</span>
                        <span
                          style={{
                            fontSize: '0.72rem',
                            padding: '0.08rem 0.42rem',
                            borderRadius: 9999,
                            backgroundColor: active ? 'rgba(255, 122, 92, 0.22)' : 'var(--bg)',
                            color: active ? 'var(--accent)' : 'var(--fg-subtle)',
                            fontWeight: 600,
                          }}
                        >
                          {t.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Tab Content Cards */}
                {moreTab === 'education' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {educationsList.map((edu) => (
                      <div
                        key={edu.id}
                        className="editorial-card"
                        style={{
                          padding: '1.2rem 1.35rem',
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.85rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.95rem' }}>
                          <div
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: 11,
                              backgroundColor: 'var(--bg)',
                              border: '1px solid var(--border-strong)',
                              color: 'var(--accent)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <GraduationCap size={20} />
                          </div>

                          <div>
                            <div style={{ fontWeight: 700, fontSize: '1.02rem', color: 'var(--fg)' }}>
                              {edu.institution}
                            </div>
                            <div style={{ fontSize: '0.88rem', color: 'var(--fg-muted)', marginTop: 2 }}>
                              {edu.degree}
                            </div>
                            {edu.location && (
                              <div
                                style={{
                                  marginTop: 7,
                                  fontSize: '0.8rem',
                                  color: 'var(--fg-subtle)',
                                }}
                              >
                                {edu.location}
                              </div>
                            )}
                          </div>
                        </div>

                        <div style={{ fontSize: '0.84rem', color: 'var(--fg-muted)', fontWeight: 500 }}>
                          {edu.period}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {moreTab === 'publications' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {profile.publications.map((pub) => (
                      <div
                        key={pub.id}
                        className="editorial-card"
                        style={{
                          padding: '1.25rem 1.35rem',
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap',
                          gap: '0.85rem',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.95rem', flex: 1 }}>
                          <div
                            style={{
                              width: 44,
                              height: 44,
                              borderRadius: 11,
                              backgroundColor: 'var(--bg)',
                              border: '1px solid var(--border-strong)',
                              color: 'var(--accent)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                            }}
                          >
                            <BookOpen size={19} />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '1.02rem', color: 'var(--fg)' }}>
                              {pub.title}
                            </div>
                            <p
                              style={{
                                margin: '0.35rem 0 0',
                                fontSize: '0.88rem',
                                lineHeight: 1.6,
                                color: 'var(--fg-muted)',
                              }}
                            >
                              {pub.description}
                            </p>
                            {pub.link && (
                              <a
                                href={pub.link}
                                target="_blank"
                                rel="noreferrer"
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  marginTop: 8,
                                  fontSize: '0.82rem',
                                  fontWeight: 600,
                                  color: 'var(--accent)',
                                  textDecoration: 'none',
                                }}
                              >
                                <span>View research</span>
                                <ArrowUpRight size={13} />
                              </a>
                            )}
                          </div>
                        </div>

                        <div style={{ fontSize: '0.84rem', color: 'var(--fg-muted)', fontWeight: 500 }}>
                          {pub.date}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {moreTab === 'leadership' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                    {profile.leadership.map((item, idx) => (
                      <div
                        key={idx}
                        className="editorial-card"
                        style={{
                          padding: '1.15rem 1.35rem',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '0.95rem',
                        }}
                      >
                        <div
                          style={{
                            width: 40,
                            height: 40,
                            borderRadius: 10,
                            backgroundColor: 'var(--bg)',
                            border: '1px solid var(--border-strong)',
                            color: 'var(--accent)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Award size={18} />
                        </div>
                        <div style={{ fontSize: '0.92rem', lineHeight: 1.6, color: 'var(--fg)' }}>
                          {item}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </section>

        {/* ================= CONTACT ME ================= */}
        <ContactSection
          profile={profile}
          currentBlock={scheduleState.currentBlock}
          onOpenDayModal={() => setDayModalOpen(true)}
        />
      </main>

      {/* ================= FOOTER ================= */}
      <footer
        style={{
          borderTop: '1px solid var(--border)',
          marginTop: '2rem',
          padding: '2.5rem 0 3rem',
        }}
      >
        <div className="container-editorial">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '2rem',
            }}
          >
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.55rem' }}>
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: 7,
                    backgroundColor: 'var(--accent)',
                    color: '#ffffff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                  }}
                >
                  {profile.monogram}
                </span>
                <span className="display" style={{ fontWeight: 700, fontSize: '1rem' }}>
                  {profile.brandName}
                  <span style={{ color: 'var(--accent)' }}>.</span>
                </span>
              </div>
              <p style={{ margin: '0.55rem 0 0', fontSize: '0.84rem', color: 'var(--fg-muted)' }}>
                {profile.role} · Turning complexity into calm.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '1.05rem', marginTop: '1rem' }}>
                <a
                  href={profile.links.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="social-icon-link"
                >
                  <Github size={17} />
                </a>
                <a
                  href={profile.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="social-icon-link"
                >
                  <Linkedin size={17} />
                </a>
                {profile.links.leetcode && (
                  <a
                    href={profile.links.leetcode}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="LeetCode"
                    className="social-icon-link"
                  >
                    <LeetCodeIcon size={17} />
                  </a>
                )}
                {profile.links.instagram && (
                  <a
                    href={profile.links.instagram}
                    target="_blank"
                    rel="noreferrer"
                    aria-label="Instagram"
                    className="social-icon-link"
                  >
                    <Instagram size={17} />
                  </a>
                )}
                <a
                  href={`mailto:${profile.links.email}`}
                  aria-label="Email"
                  className="social-icon-link"
                >
                  <Mail size={17} />
                </a>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.9rem 1.35rem',
                fontSize: '0.86rem',
              }}
            >
              <a href="#top" style={footerNavStyle}>
                Home
              </a>
              <a href="#about" style={footerNavStyle}>
                About
              </a>
              <a href="#experience" style={footerNavStyle}>
                Experience
              </a>
              <a href="#projects" style={footerNavStyle}>
                Projects
              </a>
              <a href="#skills" style={footerNavStyle}>
                Skills
              </a>
              <a href="#more" style={footerNavStyle}>
                More
              </a>
              <a href="#contact" style={footerNavStyle}>
                Contact
              </a>
              <a
                href={profile.links.resumeUrl}
                download={profile.links.resumeFileName}
                style={{ ...footerNavStyle, color: 'var(--accent)', fontWeight: 600 }}
              >
                Download Résumé
              </a>
              <button
                type="button"
                onClick={navigateToAdmin}
                className="btn-outline"
                style={{ padding: '0.36rem 0.8rem', fontSize: '0.8rem' }}
              >
                Admin
              </button>
            </div>
          </div>

          <div
            style={{
              marginTop: '2rem',
              paddingTop: '1.25rem',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
              fontSize: '0.8rem',
              color: 'var(--fg-subtle)',
            }}
          >
            <span>
              © {new Date().getFullYear()} {profile.fullName}
            </span>
            <span>
              Made with{' '}
              <span className="heartbeat" style={{ color: 'var(--accent)' }}>
                ♥
              </span>{' '}
              in {profile.location}
            </span>
          </div>
        </div>
      </footer>

      {/* Back to top button */}
      {showBackTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          style={{
            position: 'fixed',
            right: '1.25rem',
            bottom: '1.25rem',
            zIndex: 45,
            width: 42,
            height: 42,
            borderRadius: 9999,
            backgroundColor: 'var(--card)',
            border: '1px solid var(--border-strong)',
            color: 'var(--fg)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
          }}
        >
          <ArrowUp size={16} />
        </button>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 90,
            backgroundColor: 'var(--pill-contrast-bg)',
            color: 'var(--pill-contrast-fg)',
            padding: '0.55rem 1rem',
            borderRadius: 9999,
            fontSize: '0.82rem',
            fontWeight: 600,
            boxShadow: '0 10px 30px rgba(0,0,0,0.35)',
          }}
        >
          {toast}
        </div>
      )}

      {/* Modals */}
      <DayInLifeModal
        open={dayModalOpen}
        onClose={() => setDayModalOpen(false)}
        profile={profile}
        scheduleState={scheduleState}
        onSayHi={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
      />

      <ResumeModal
        open={resumeModalOpen}
        onClose={() => setResumeModalOpen(false)}
        profile={profile}
      />

      <CommandMenu
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        profile={profile}
        theme={theme}
        onToggleTheme={toggleTheme}
        onOpenDayModal={() => setDayModalOpen(true)}
        onOpenResume={() => setResumeModalOpen(true)}
        onCopyEmail={handleCopyEmail}
      />

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />

      <style>{`
        .hero-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 3rem;
        }
        @media (min-width: 820px) {
          .hero-grid {
            grid-template-columns: minmax(0, 1fr) auto;
            gap: 3.5rem;
            padding-top: 8.5rem !important;
          }
        }
        .social-icon-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--fg-muted);
          text-decoration: none;
          transition: color 150ms ease, transform 150ms ease;
        }
        .social-icon-link:hover {
          color: var(--fg);
          transform: translateY(-2px);
        }
        .about-facts-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.75rem;
        }
        @media (min-width: 640px) {
          .about-facts-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        .credentials-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.85rem;
        }
        @media (min-width: 720px) {
          .credentials-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        .project-card-inner {
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
        }
        .project-links {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }
        @media (min-width: 720px) {
          .project-card-inner {
            flex-direction: row;
            align-items: flex-end;
            justify-content: space-between;
            gap: 2rem;
          }
          .project-links {
            flex-shrink: 0;
            justify-content: flex-end;
          }
        }
        .skills-groups-grid {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.85rem;
        }
        @media (min-width: 640px) {
          .skills-groups-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
        @media (max-width: 520px) {
          .hide-xs {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}

function LeetCodeIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M13.5 3.5L6.5 10.5a4.95 4.95 0 0 0 0 7 4.95 4.95 0 0 0 7 0l3-3" />
      <path d="M10.5 14h8" />
      <path d="M13.5 6.5l3 3" />
    </svg>
  );
}

const projectActionLinkStyle = {
  textDecoration: 'none',
  color: 'var(--fg-muted)',
  fontSize: '0.86rem',
  fontWeight: 500,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
};

const footerIconStyle = {
  color: 'var(--fg-muted)',
  display: 'inline-flex',
  transition: 'color 150ms ease',
};

const footerNavStyle = {
  textDecoration: 'none',
  color: 'var(--fg-muted)',
  transition: 'color 150ms ease',
};
