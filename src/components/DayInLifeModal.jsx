import React, { useEffect, useState } from 'react';
import { Clock, Globe, X, ArrowRight } from 'lucide-react';
import { MoodMiniAvatar } from './Avatars';

const STATUS_LABELS = {
  available: 'Available',
  busy: 'Busy',
  offline: 'Offline',
};

export function DayInLifeModal({ open, onClose, profile, scheduleState, onSayHi }) {
  const [tab, setTab] = useState(scheduleState.isWeekend ? 'weekend' : 'weekdays');

  useEffect(() => {
    setTab(scheduleState.isWeekend ? 'weekend' : 'weekdays');
  }, [scheduleState.isWeekend, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const {
    currentBlock,
    nextBlock,
    nextStartsAt,
    countdownText,
    clockLive,
    tzDiffText,
    isWeekend,
    isManualOverride,
  } = scheduleState;
  const shownBlocks = tab === 'weekend' ? profile.schedule.weekend : profile.schedule.weekdays;
  const isShowingTodayTab = (tab === 'weekend') === isWeekend;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="A day in my life real-time status"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        backgroundColor: 'rgba(0, 0, 0, 0.72)',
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
          maxWidth: 465,
          backgroundColor: 'var(--bg-elev)',
          border: '1px solid var(--border-strong)',
          borderRadius: 22,
          padding: '1.35rem',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.5)',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <MoodMiniAvatar mood={currentBlock.mood} />
            <div>
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--fg-muted)',
                  marginBottom: 2,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>A day in my life · Real-time check</span>
                {isManualOverride && (
                  <span
                    style={{
                      fontSize: '0.66rem',
                      padding: '0.08rem 0.42rem',
                      borderRadius: 9999,
                      backgroundColor: 'var(--accent-soft)',
                      color: 'var(--accent)',
                      fontWeight: 600,
                    }}
                  >
                    Live Status
                  </span>
                )}
              </div>
              <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--fg)' }}>
                {currentBlock.title}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.8rem',
                  marginTop: 4,
                  color: 'var(--fg-muted)',
                }}
              >
                <span className={`status-dot status-${currentBlock.status}`} />
                <span style={{ color: 'var(--fg)', fontWeight: 600 }}>
                  {STATUS_LABELS[currentBlock.status]}
                </span>
                <span>·</span>
                <span>{currentBlock.replyHint}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--fg-muted)',
              cursor: 'pointer',
              padding: 4,
              borderRadius: 8,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Up next & Live clock card */}
        <div
          style={{
            backgroundColor: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: '0.9rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
            <Clock size={15} style={{ color: 'var(--fg-muted)', marginTop: 2, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>Up next</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--fg)' }}>
                {nextBlock.title}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--fg-muted)' }}>
                {nextStartsAt} {profile.timezoneLabel} · {countdownText}
              </div>
            </div>
          </div>

          <div style={{ height: 1, backgroundColor: 'var(--border)' }} />

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem' }}>
            <Globe size={15} style={{ color: 'var(--accent)', marginTop: 2, flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: '0.75rem', color: 'var(--fg-muted)' }}>My live time</div>
              <div
                className="mono"
                style={{ fontSize: '0.92rem', fontWeight: 600, color: 'var(--fg)' }}
              >
                {clockLive} {profile.timezoneLabel}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--fg-muted)' }}>{tzDiffText}</div>
            </div>
          </div>
        </div>

        {/* Weekdays / Weekend segmented toggle */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            backgroundColor: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: 9999,
            padding: 3,
            marginBottom: '0.85rem',
          }}
        >
          {[
            { key: 'weekdays', label: 'Weekdays' },
            { key: 'weekend', label: 'Weekend' },
          ].map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                style={{
                  border: 'none',
                  borderRadius: 9999,
                  padding: '0.45rem 0.75rem',
                  fontSize: '0.82rem',
                  fontWeight: active ? 600 : 500,
                  cursor: 'pointer',
                  backgroundColor: active ? 'var(--card-hover)' : 'transparent',
                  color: active ? 'var(--fg)' : 'var(--fg-muted)',
                  transition: 'all 150ms ease',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Schedule Blocks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginBottom: '1rem' }}>
          {shownBlocks.map((block) => {
            const isNow =
              !isManualOverride && isShowingTodayTab && block.id === scheduleState.scheduledBlock.id;
            return (
              <div
                key={block.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  padding: '0.55rem 0.7rem',
                  borderRadius: 12,
                  backgroundColor: isNow ? 'var(--card-hover)' : 'transparent',
                  border: isNow ? '1px solid var(--border-strong)' : '1px solid transparent',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
                  <MoodMiniAvatar mood={block.mood} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--fg-muted)' }}>
                      {block.rangeLabel}
                    </div>
                    <div
                      style={{
                        fontSize: '0.84rem',
                        fontWeight: isNow ? 600 : 500,
                        color: 'var(--fg)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {block.title}
                    </div>
                  </div>
                </div>

                {isNow ? (
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.74rem',
                      fontWeight: 600,
                      padding: '0.2rem 0.55rem',
                      borderRadius: 9999,
                      backgroundColor: 'var(--bg)',
                      border: '1px solid var(--border-strong)',
                      color: 'var(--fg)',
                      flexShrink: 0,
                    }}
                  >
                    <span className={`status-dot status-${block.status}`} />
                    Now
                  </span>
                ) : (
                  <span className={`status-dot status-${block.status}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Footer legend + Say hi */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: '1px solid var(--border)',
            paddingTop: '0.9rem',
            gap: '0.6rem',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              fontSize: '0.73rem',
              color: 'var(--fg-muted)',
              flexWrap: 'wrap',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span className="status-dot status-available" /> Available
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span className="status-dot status-busy" /> Busy
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <span className="status-dot status-offline" /> Offline
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onSayHi();
            }}
            className="btn-contrast"
            style={{ padding: '0.48rem 0.92rem', fontSize: '0.82rem', flexShrink: 0 }}
          >
            <span>Say hi</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
