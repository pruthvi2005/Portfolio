import React, { useEffect, useState } from 'react';
import { Download, Menu, Moon, Search, Sun, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'more', label: 'More' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  profile,
  theme,
  onToggleTheme,
  onOpenCommandMenu,
  onOpenResume,
}) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('about');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      setScrollProgress(pct);

      const offsets = NAV_ITEMS.map((item) => {
        const el = document.getElementById(item.id);
        if (!el) return { id: item.id, top: Infinity };
        return { id: item.id, top: Math.abs(el.getBoundingClientRect().top - 140) };
      });
      offsets.sort((a, b) => a.top - b.top);
      if (offsets[0]) setActiveSection(offsets[0].id);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Top coral scroll progress bar */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          zIndex: 60,
          pointerEvents: 'none',
          background: 'transparent',
        }}
      >
        <div
          style={{
            height: '100%',
            width: '100%',
            transformOrigin: '0 50%',
            transform: `scaleX(${scrollProgress})`,
            backgroundColor: 'var(--accent)',
            transition: 'transform 60ms linear',
          }}
        />
      </div>

      {/* Floating pill header */}
      <header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 50,
          display: 'flex',
          justifyContent: 'center',
          padding: '1rem 1rem 0',
          pointerEvents: 'none',
        }}
      >
        <nav
          aria-label="Primary navigation"
          style={{
            pointerEvents: 'auto',
            width: '100%',
            maxWidth: 960,
            backgroundColor: 'var(--nav-glass)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '1px solid var(--border)',
            borderRadius: 9999,
            padding: '0.45rem 0.55rem 0.45rem 0.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.16)',
          }}
        >
          {/* Brand Monogram */}
          <a
            href="#top"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.6rem',
              textDecoration: 'none',
              color: 'var(--fg)',
              fontWeight: 700,
              fontSize: '0.95rem',
            }}
          >
            <span
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: 'var(--accent)',
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '0.74rem',
                fontWeight: 800,
                letterSpacing: '-0.02em',
              }}
            >
              {profile.monogram}
            </span>
            <span className="display" style={{ letterSpacing: '-0.02em' }}>
              {profile.brandName}
              <span style={{ color: 'var(--accent)' }}>.</span>
            </span>
          </a>

          {/* Center Nav Links (Desktop) */}
          <div className="nav-links-desktop">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  style={{
                    textDecoration: 'none',
                    fontSize: '0.84rem',
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? 'var(--fg)' : 'var(--fg-muted)',
                    backgroundColor: isActive ? 'var(--card-hover)' : 'transparent',
                    borderRadius: 9999,
                    padding: '0.38rem 0.78rem',
                    transition: 'background-color 150ms ease, color 150ms ease',
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </div>

          {/* Right Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <button
              type="button"
              onClick={onOpenCommandMenu}
              title="Command menu (Ctrl+K)"
              aria-label="Open command menu"
              style={iconBtnStyle}
            >
              <Search size={15} />
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle color theme"
              style={iconBtnStyle}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <button
              type="button"
              onClick={onOpenResume}
              className="btn-contrast"
              style={{
                padding: '0.45rem 0.95rem',
                fontSize: '0.82rem',
              }}
            >
              <Download size={13} />
              <span>Résumé</span>
            </button>

            <button
              type="button"
              className="nav-mobile-toggle"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              style={iconBtnStyle}
            >
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div
          style={{
            position: 'fixed',
            top: 76,
            left: 16,
            right: 16,
            zIndex: 49,
            backgroundColor: 'var(--bg-elev)',
            border: '1px solid var(--border-strong)',
            borderRadius: 18,
            padding: '0.75rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.25rem',
            boxShadow: '0 18px 40px rgba(0, 0, 0, 0.35)',
          }}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setMobileOpen(false)}
              style={{
                textDecoration: 'none',
                color: 'var(--fg)',
                fontWeight: 500,
                fontSize: '0.95rem',
                padding: '0.65rem 0.9rem',
                borderRadius: 10,
                backgroundColor:
                  activeSection === item.id ? 'var(--card-hover)' : 'transparent',
              }}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}

      <style>{`
        .nav-links-desktop {
          display: none;
          align-items: center;
          gap: 0.22rem;
        }
        .nav-mobile-toggle {
          display: inline-flex;
        }
        @media (min-width: 740px) {
          .nav-links-desktop {
            display: flex;
          }
          .nav-mobile-toggle {
            display: none !important;
          }
        }
        @media (max-width: 440px) {
          .hide-xs-inline {
            display: none;
          }
        }
      `}</style>
    </>
  );
}

const iconBtnStyle = {
  width: 34,
  height: 34,
  borderRadius: 9999,
  border: '1px solid var(--border)',
  backgroundColor: 'var(--card)',
  color: 'var(--fg-muted)',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  transition: 'background-color 150ms ease, color 150ms ease',
};
