import React, { useEffect } from 'react';
import { ArrowUpRight, CheckCircle2, Github, X } from 'lucide-react';

export function ProjectModal({ project, onClose }) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} case study`}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        backgroundColor: 'rgba(0, 0, 0, 0.74)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        className="modal-panel"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 620,
          maxHeight: '88vh',
          overflowY: 'auto',
          backgroundColor: 'var(--bg-elev)',
          border: '1px solid var(--border-strong)',
          borderRadius: 22,
          padding: '1.5rem',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1rem',
          }}
        >
          <div>
            <div
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--accent)',
                marginBottom: 4,
              }}
            >
              Case Study · {project.year} · {project.metrics}
            </div>
            <h3
              className="display"
              style={{ margin: 0, fontSize: '1.65rem', fontWeight: 800, color: 'var(--fg)' }}
            >
              {project.title}
            </h3>
            <p style={{ margin: '0.4rem 0 0', fontSize: '0.94rem', color: 'var(--fg-muted)' }}>
              {project.tagline}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--fg-muted)',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1.25rem' }}>
          {project.tech.map((t) => (
            <span
              key={t}
              style={{
                fontSize: '0.76rem',
                padding: '0.25rem 0.65rem',
                borderRadius: 9999,
                backgroundColor: 'var(--card)',
                border: '1px solid var(--border-strong)',
                color: 'var(--fg-muted)',
              }}
            >
              {t}
            </span>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div
            style={{
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: '1rem',
            }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--fg-muted)', marginBottom: 4 }}>
              THE PROBLEM
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--fg)' }}>
              {project.caseStudy.problem}
            </p>
          </div>

          <div
            style={{
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: '1rem',
            }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--fg-muted)', marginBottom: 4 }}>
              THE ARCHITECTURE
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--fg)' }}>
              {project.caseStudy.solution}
            </p>
          </div>

          <div
            style={{
              backgroundColor: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: '1rem',
            }}
          >
            <div style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--fg-muted)', marginBottom: 8 }}>
              KEY OUTCOMES
            </div>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {project.caseStudy.outcomes.map((item, idx) => (
                <li
                  key={idx}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 8,
                    fontSize: '0.88rem',
                    lineHeight: 1.5,
                    color: 'var(--fg)',
                  }}
                >
                  <CheckCircle2 size={15} style={{ color: 'var(--accent)', marginTop: 3, flexShrink: 0 }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: '0.65rem',
            marginTop: '1.25rem',
          }}
        >
          <a
            href={project.codeUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-outline"
            style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}
          >
            <Github size={14} />
            <span>View Code</span>
          </a>
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-contrast"
            style={{ padding: '0.5rem 1.05rem', fontSize: '0.84rem' }}
          >
            <span>Live Project</span>
            <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
    </div>
  );
}
