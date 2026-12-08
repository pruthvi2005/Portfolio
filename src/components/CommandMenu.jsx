import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Clock,
  Copy,
  Download,
  FileText,
  FolderGit2,
  Github,
  Linkedin,
  Mail,
  Moon,
  Search,
  Send,
  Sun,
  User,
  Wrench,
} from 'lucide-react';

export function CommandMenu({
  open,
  onClose,
  profile,
  theme,
  onToggleTheme,
  onOpenDayModal,
  onOpenResume,
  onCopyEmail,
}) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      setQuery('');
      return;
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const actions = useMemo(
    () => [
      {
        id: 'about',
        label: 'Go to About Me',
        group: 'Navigate',
        icon: User,
        run: () => document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'experience',
        label: 'Go to Experience & Education',
        group: 'Navigate',
        icon: Briefcase,
        run: () => document.getElementById('experience')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'projects',
        label: 'Go to Projects',
        group: 'Navigate',
        icon: FolderGit2,
        run: () => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'skills',
        label: 'Go to Skills',
        group: 'Navigate',
        icon: Wrench,
        run: () => document.getElementById('skills')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'contact',
        label: 'Go to Contact Me',
        group: 'Navigate',
        icon: Send,
        run: () => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        id: 'realtime',
        label: 'Check Live Status & Real-Time Clock',
        group: 'Actions',
        icon: Clock,
        run: onOpenDayModal,
      },
      {
        id: 'resume-preview',
        label: 'Preview Résumé',
        group: 'Actions',
        icon: FileText,
        run: onOpenResume,
      },
      {
        id: 'resume-download',
        label: 'Download Résumé (PDF)',
        group: 'Actions',
        icon: Download,
        run: () => {
          const a = document.createElement('a');
          a.href = profile.links.resumeUrl;
          a.download = profile.links.resumeFileName;
          a.click();
        },
      },
      {
        id: 'copy-email',
        label: `Copy Email (${profile.links.email})`,
        group: 'Connect',
        icon: Copy,
        run: onCopyEmail,
      },
      {
        id: 'email',
        label: 'Email Me',
        group: 'Connect',
        icon: Mail,
        run: () => window.open(`mailto:${profile.links.email}`, '_self'),
      },
      {
        id: 'github',
        label: 'Open GitHub',
        group: 'Connect',
        icon: Github,
        run: () => window.open(profile.links.github, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'linkedin',
        label: 'Open LinkedIn',
        group: 'Connect',
        icon: Linkedin,
        run: () => window.open(profile.links.linkedin, '_blank', 'noopener,noreferrer'),
      },
      {
        id: 'theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        group: 'Preferences',
        icon: theme === 'dark' ? Sun : Moon,
        run: onToggleTheme,
      },
    ],
    [profile, theme, onToggleTheme, onOpenDayModal, onOpenResume, onCopyEmail]
  );

  const filtered = actions.filter((a) =>
    a.label.toLowerCase().includes(query.trim().toLowerCase())
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command menu"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 85,
        backgroundColor: 'rgba(0, 0, 0, 0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '12vh 1rem 1rem',
      }}
    >
      <div
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 540,
          backgroundColor: 'var(--bg-elev)',
          border: '1px solid var(--border-strong)',
          borderRadius: 18,
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            padding: '0.85rem 1rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <Search size={16} style={{ color: 'var(--fg-muted)', flexShrink: 0 }} />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, download résumé, open GitHub..."
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--fg)',
              fontSize: '0.92rem',
            }}
          />
          <kbd
            style={{
              fontSize: '0.7rem',
              padding: '0.18rem 0.45rem',
              borderRadius: 6,
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border-strong)',
              color: 'var(--fg-muted)',
            }}
          >
            ESC
          </kbd>
        </div>

        <div style={{ maxHeight: 360, overflowY: 'auto', padding: '0.5rem' }}>
          {filtered.length === 0 ? (
            <div
              style={{
                padding: '1.5rem',
                textAlign: 'center',
                fontSize: '0.85rem',
                color: 'var(--fg-muted)',
              }}
            >
              No matching actions found.
            </div>
          ) : (
            filtered.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    action.run();
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.65rem 0.75rem',
                    borderRadius: 10,
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--fg)',
                    cursor: 'pointer',
                    textAlign: 'left',
                    fontSize: '0.88rem',
                    transition: 'background-color 120ms ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--card-hover)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.65rem' }}>
                    <Icon size={15} style={{ color: 'var(--fg-muted)' }} />
                    <span>{action.label}</span>
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--fg-subtle)' }}>
                    {action.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
