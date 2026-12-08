import React, { useEffect } from 'react';
import { Download, ExternalLink, FileText, X } from 'lucide-react';

export function ResumeModal({ open, onClose, profile }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Résumé — ${profile.fullName}`}
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        backgroundColor: 'rgba(0, 0, 0, 0.76)',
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
          maxWidth: 790,
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--bg-elev)',
          border: '1px solid var(--border-strong)',
          borderRadius: 20,
          overflow: 'hidden',
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.55)',
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.85rem 1.15rem',
            borderBottom: '1px solid var(--border)',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <FileText size={16} style={{ color: 'var(--accent)' }} />
            <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
              Résumé — {profile.fullName}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            <a
              href={profile.links.resumeUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
              style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem' }}
            >
              <ExternalLink size={13} />
              <span>New tab</span>
            </a>

            <a
              href={profile.links.resumeUrl}
              download={profile.links.resumeFileName}
              className="btn-contrast"
              style={{ padding: '0.42rem 0.95rem', fontSize: '0.8rem' }}
            >
              <Download size={13} />
              <span>Download PDF</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close résumé preview"
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--fg-muted)',
                cursor: 'pointer',
                padding: 6,
                borderRadius: 8,
              }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* PDF Preview Frame */}
        <div style={{ flex: 1, minHeight: 500, backgroundColor: '#18181b' }}>
          <iframe
            key={profile.links.resumeUrl}
            title={`Résumé preview for ${profile.fullName}`}
            src={`${profile.links.resumeUrl}#toolbar=0`}
            style={{
              width: '100%',
              height: '68vh',
              border: 'none',
              display: 'block',
            }}
          />
        </div>
      </div>
    </div>
  );
}
