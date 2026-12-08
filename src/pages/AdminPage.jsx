import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  FolderGit2,
  Github,
  Inbox,
  KeyRound,
  Lock,
  Mail,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  Upload,
  User,
  Wrench,
} from 'lucide-react';
import { useRealtimeSchedule } from '../utils/timeStatus';
import {
  loadGitHubPublishConfig,
  publishProfileToGitHub,
  saveGitHubPublishConfig,
  SUPABASE_SETUP_SQL,
} from '../utils/cloudSync';
import {
  deleteInboxMessage,
  isAdminSessionUnlocked,
  loadCustomResumeBlob,
  loadInboxMessages,
  setAdminSessionUnlocked,
  updateAdminPasscode,
  verifyAdminPasscode,
} from '../utils/portfolioStore';

const TABS = [
  { id: 'availability', label: 'Availability & Live Status', icon: Clock },
  { id: 'inbox', label: 'Messages Inbox', icon: Inbox },
  { id: 'resume', label: 'Résumé PDF', icon: FileText },
  { id: 'profile', label: 'Profile, Email & Security', icon: User },
  { id: 'about', label: 'About & Experience', icon: Briefcase },
  { id: 'projects', label: 'Projects & GitHub', icon: FolderGit2 },
  { id: 'skills', label: 'Skills', icon: Wrench },
  { id: 'deploy', label: 'Deploy & Live Sync', icon: Cloud },
];

export function AdminPage({
  profile,
  rawProfile,
  initialTab = 'availability',
  lastSyncedAt,
  cloudStatus = 'local',
  cloudError = '',
  cloudEnabled = false,
  onPushNow,
  onPullNow,
  onUpdateProfile,
  onUploadResume,
  onResetResume,
  onResetAll,
  onBackToPortfolio,
}) {
  const [unlocked, setUnlocked] = useState(() => isAdminSessionUnlocked());
  const [passInput, setPassInput] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState('');

  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passChangeMsg, setPassChangeMsg] = useState('');
  const [sqlCopied, setSqlCopied] = useState(false);
  const [ghCfg, setGhCfg] = useState(() => loadGitHubPublishConfig());
  const [ghPublishing, setGhPublishing] = useState(false);
  const [ghPublishMsg, setGhPublishMsg] = useState('');
  const [ghCommitUrl, setGhCommitUrl] = useState('');

  const [activeTab, setActiveTab] = useState(initialTab);
  const [messages, setMessages] = useState(() => loadInboxMessages());
  const [uploadStatus, setUploadStatus] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef(null);
  const scheduleState = useRealtimeSchedule(profile);

  useEffect(() => {
    const refresh = () => setMessages(loadInboxMessages());
    window.addEventListener('portfolio-local-sync', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('portfolio-local-sync', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const handleUnlock = async (e) => {
    e.preventDefault();
    setAuthError('');
    const ok = await verifyAdminPasscode(passInput);
    if (!ok) {
      setAuthError('Incorrect password. Please try again.');
      return;
    }
    setAdminSessionUnlocked(true);
    setUnlocked(true);
    setPassInput('');
  };

  const handleLock = () => {
    setAdminSessionUnlocked(false);
    setUnlocked(false);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassChangeMsg('');
    const ok = await verifyAdminPasscode(curPass);
    if (!ok) {
      setPassChangeMsg('error:Current password is incorrect.');
      return;
    }
    if (newPass.length < 4) {
      setPassChangeMsg('error:New password must be at least 4 characters.');
      return;
    }
    if (newPass !== confirmPass) {
      setPassChangeMsg('error:New passwords do not match.');
      return;
    }
    await updateAdminPasscode(newPass);
    setCurPass('');
    setNewPass('');
    setConfirmPass('');
    setPassChangeMsg('ok:Admin password updated!');
    setTimeout(() => setPassChangeMsg(''), 3000);
  };

  if (!unlocked) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.25rem',
          position: 'relative',
          zIndex: 2,
        }}
      >
        <div
          className="editorial-card modal-panel"
          style={{
            width: '100%',
            maxWidth: 410,
            padding: '1.85rem',
            borderRadius: 22,
            borderColor: 'var(--border-strong)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.85rem' }}>
            <span
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Lock size={18} />
            </span>
            <div>
              <h1 className="display" style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800 }}>
                Editor Studio
              </h1>
              <div style={{ fontSize: '0.8rem', color: 'var(--fg-muted)' }}>
                Enter your password to edit portfolio &amp; résumé
              </div>
            </div>
          </div>

          <form onSubmit={handleUnlock} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '1.1rem' }}>
            <div>
              <Label>Password</Label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPass ? 'text' : 'password'}
                  autoFocus
                  required
                  placeholder="Enter admin password"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  style={{ ...inputStyle, paddingRight: '2.4rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  style={{
                    position: 'absolute',
                    right: 8,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--fg-muted)',
                    cursor: 'pointer',
                    padding: 4,
                  }}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {authError && (
              <div
                style={{
                  fontSize: '0.8rem',
                  color: '#f87171',
                  backgroundColor: 'rgba(239, 68, 68, 0.12)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: 10,
                  padding: '0.5rem 0.75rem',
                }}
              >
                {authError}
              </div>
            )}

            <button type="submit" className="btn-contrast" style={{ width: '100%' }}>
              <KeyRound size={14} />
              <span>Unlock Studio</span>
            </button>

            <button
              type="button"
              onClick={onBackToPortfolio}
              className="btn-outline"
              style={{ width: '100%' }}
            >
              <ArrowLeft size={14} />
              <span>Back to Portfolio</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleFileChange = async (file) => {
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setUploadStatus('Please choose a valid .pdf file.');
      return;
    }
    await onUploadResume(file);
    setUploadStatus(`Uploaded "${file.name}" and synced live!`);
    setTimeout(() => setUploadStatus(''), 3500);
  };

  const setField = (path, value) => {
    onUpdateProfile((prev) => {
      const clone = structuredClone(prev);
      let ref = clone;
      for (let i = 0; i < path.length - 1; i++) {
        ref = ref[path[i]];
      }
      ref[path[path.length - 1]] = value;
      return clone;
    });
  };

  const applyAvailabilityPreset = (status, shortPill, title, replyHint) => {
    onUpdateProfile((prev) => ({
      ...prev,
      availabilityOverride: {
        mode: 'manual',
        status,
        shortPill,
        title,
        replyHint,
      },
    }));
  };

  const addProject = () => {
    onUpdateProfile((prev) => ({
      ...prev,
      projects: [
        {
          id: `proj-${Date.now()}`,
          title: 'New Project',
          tagline: 'Short compelling one-liner about what it solves.',
          summary: 'Describe the architecture, technologies used, and measurable impact.',
          tech: ['Python', 'React', 'PostgreSQL'],
          liveUrl: prev.links.github,
          codeUrl: prev.links.github,
          year: String(new Date().getFullYear()),
          metrics: 'Featured Build',
          caseStudy: {
            problem: 'What problem did this solve?',
            solution: 'How did you design and build the solution?',
            outcomes: ['First measurable impact or technical highlight.'],
          },
        },
        ...prev.projects,
      ],
    }));
  };

  const addExperience = () => {
    onUpdateProfile((prev) => ({
      ...prev,
      experience: [
        {
          id: `exp-${Date.now()}`,
          company: 'Company Name',
          role: 'Software Engineer',
          period: '2026 – Present',
          location: prev.location,
          summary: 'Key engineering responsibilities and measurable impact.',
          highlights: ['Designed and shipped production services and APIs.'],
        },
        ...prev.experience,
      ],
    }));
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: '4rem', position: 'relative', zIndex: 2 }}>
      {/* Top Studio Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'var(--nav-glass)',
          backdropFilter: 'blur(14px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div
          className="container-editorial"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            paddingTop: '0.85rem',
            paddingBottom: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="btn-outline"
              style={{ padding: '0.42rem 0.85rem', fontSize: '0.82rem' }}
            >
              <ArrowLeft size={14} />
              <span>View Portfolio</span>
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
              <span className="display" style={{ fontWeight: 800, fontSize: '1.05rem' }}>
                Live Editor Studio
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.73rem',
                  fontWeight: 600,
                  padding: '0.2rem 0.6rem',
                  borderRadius: 9999,
                  backgroundColor: 'var(--card)',
                  border: '1px solid var(--border-strong)',
                  color: 'var(--fg)',
                }}
              >
                <span
                  className={`status-dot ${
                    !cloudEnabled
                      ? 'status-busy'
                      : cloudStatus === 'error'
                      ? 'status-offline'
                      : cloudStatus === 'syncing'
                      ? 'status-busy'
                      : 'status-available'
                  }`}
                />
                <span>
                  {cloudEnabled
                    ? cloudStatus === 'syncing'
                      ? 'Cloud Syncing...'
                      : cloudStatus === 'error'
                      ? 'Cloud Error (Saved Locally)'
                      : 'Global Cloud Synced'
                    : 'This Device Only'}{' '}
                  (
                  {lastSyncedAt.toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                  )
                </span>
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="btn-outline"
              style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
            >
              <span>Open Preview Tab</span>
              <ArrowUpRight size={13} />
            </a>

            <button
              type="button"
              onClick={handleLock}
              className="btn-outline"
              style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
              title="Lock studio session"
            >
              <Lock size={13} />
              <span>Lock</span>
            </button>

            {confirmReset ? (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setConfirmReset(false);
                  }}
                  style={{
                    ...dangerBtnStyle,
                    padding: '0.42rem 0.85rem',
                    fontSize: '0.8rem',
                  }}
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn-outline"
                  style={{ padding: '0.42rem 0.7rem', fontSize: '0.8rem' }}
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn-outline"
                style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
              >
                <RotateCcw size={13} />
                <span>Reset Defaults</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="container-editorial" style={{ paddingTop: '1.75rem' }}>
        {!cloudEnabled && (
          <div
            style={{
              padding: '0.95rem 1.2rem',
              marginBottom: '1rem',
              borderRadius: 16,
              backgroundColor: 'rgba(251, 191, 36, 0.1)',
              border: '1px solid rgba(251, 191, 36, 0.35)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.75rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', flex: '1 1 320px' }}>
              <AlertTriangle
                size={17}
                style={{ color: 'var(--status-busy)', flexShrink: 0, marginTop: 2 }}
              />
              <div style={{ fontSize: '0.83rem', lineHeight: 1.5, color: 'var(--fg)' }}>
                <strong>Local Device Mode:</strong> Edits made here are saved only in this browser
                and will <strong>not</strong> appear on other devices yet. Connect{' '}
                <strong>Supabase Cloud Sync</strong> (instant) or{' '}
                <strong>Publish to GitHub</strong> (auto-redeploy) to update your live site
                globally.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('deploy')}
              className="btn-contrast"
              style={{ padding: '0.42rem 0.9rem', fontSize: '0.78rem' }}
            >
              <Cloud size={13} />
              <span>Setup Global Sync</span>
            </button>
          </div>
        )}

        {/* Live Preview Status Banner */}
        <div
          className="editorial-card"
          style={{
            padding: '1rem 1.25rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span className={`status-dot status-${scheduleState.currentBlock.status}`} />
            <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
              Live Hero Pill: {scheduleState.currentBlock.shortPill}
            </span>
            <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--fg-muted)' }}>
              {scheduleState.clockLive} {profile.timezoneLabel}
            </span>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--fg-muted)' }}>
            {cloudEnabled
              ? 'Changes sync automatically to your global Supabase database.'
              : 'Changes preview instantly on this device. Use Deploy & Live Sync to publish globally.'}
          </span>
        </div>

        {/* Layout: Sidebar + Content */}
        <div className="admin-layout">
          <aside className="admin-sidebar">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.68rem 0.9rem',
                    borderRadius: 12,
                    border: active ? '1px solid var(--border-strong)' : '1px solid transparent',
                    backgroundColor: active ? 'var(--card-hover)' : 'transparent',
                    color: active ? 'var(--fg)' : 'var(--fg-muted)',
                    fontWeight: active ? 600 : 500,
                    fontSize: '0.86rem',
                    cursor: 'pointer',
                  }}
                >
                  <Icon
                    size={15}
                    style={{ color: active ? 'var(--accent)' : 'var(--fg-muted)', flexShrink: 0 }}
                  />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </aside>

          <main style={{ minWidth: 0 }}>
            {/* ================= TAB 1: AVAILABILITY ================= */}
            {activeTab === 'availability' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <SectionCard
                  title="Real-Time Availability Mode"
                  description="Choose whether your portfolio follows your daily clock schedule automatically or shows a live manual status override."
                >
                  <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    {[
                      { id: 'auto', label: 'Auto (Follow Clock Schedule)' },
                      { id: 'manual', label: 'Manual Live Override' },
                    ].map((m) => {
                      const active = rawProfile.availabilityOverride.mode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setField(['availabilityOverride', 'mode'], m.id)}
                          className={active ? 'btn-contrast' : 'btn-outline'}
                          style={{ padding: '0.5rem 1rem', fontSize: '0.84rem' }}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>

                  <div style={{ fontSize: '0.78rem', color: 'var(--fg-muted)', marginBottom: 8 }}>
                    Quick 1-click Live Presets (switches to Manual Override):
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.1rem' }}>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
                      onClick={() =>
                        applyAvailabilityPreset(
                          'available',
                          'Available · Open to roles',
                          'Open to Software & AI Engineering roles',
                          'Online now — fast replies'
                        )
                      }
                    >
                      <span className="status-dot status-available" /> Open to Roles
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
                      onClick={() =>
                        applyAvailabilityPreset(
                          'busy',
                          'Building · Heads down',
                          'Deep work on backend & AI systems',
                          'Replies in the evening'
                        )
                      }
                    >
                      <span className="status-dot status-busy" /> Deep Work / Busy
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: '0.4rem 0.8rem', fontSize: '0.78rem' }}
                      onClick={() =>
                        applyAvailabilityPreset(
                          'offline',
                          'Offline · Back soon',
                          'Away from keyboard right now',
                          'Replies tomorrow morning'
                        )
                      }
                    >
                      <span className="status-dot status-offline" /> Offline
                    </button>
                  </div>

                  {rawProfile.availabilityOverride.mode === 'manual' && (
                    <div className="form-grid-2">
                      <div>
                        <Label>Status Indicator</Label>
                        <select
                          value={rawProfile.availabilityOverride.status}
                          onChange={(e) =>
                            setField(['availabilityOverride', 'status'], e.target.value)
                          }
                          style={inputStyle}
                        >
                          <option value="available">Available (Green)</option>
                          <option value="busy">Busy (Amber)</option>
                          <option value="offline">Offline (Gray)</option>
                        </select>
                      </div>
                      <div>
                        <Label>Hero Status Pill Text</Label>
                        <input
                          style={inputStyle}
                          value={rawProfile.availabilityOverride.shortPill}
                          onChange={(e) =>
                            setField(['availabilityOverride', 'shortPill'], e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <Label>Activity Title (in Modal)</Label>
                        <input
                          style={inputStyle}
                          value={rawProfile.availabilityOverride.title}
                          onChange={(e) =>
                            setField(['availabilityOverride', 'title'], e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <Label>Reply Expectation Hint</Label>
                        <input
                          style={inputStyle}
                          value={rawProfile.availabilityOverride.replyHint}
                          onChange={(e) =>
                            setField(['availabilityOverride', 'replyHint'], e.target.value)
                          }
                        />
                      </div>
                    </div>
                  )}
                </SectionCard>

                <SectionCard
                  title="Timezone & Daily Schedule"
                  description="Customize the live clock timezone and your Weekdays / Weekend schedule blocks."
                >
                  <div className="form-grid-2" style={{ marginBottom: '1rem' }}>
                    <div>
                      <Label>IANA Timezone (e.g. Asia/Kolkata, America/New_York)</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.timezone}
                        onChange={(e) => setField(['timezone'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Timezone Label (e.g. IST, EST, UTC)</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.timezoneLabel}
                        onChange={(e) => setField(['timezoneLabel'], e.target.value)}
                      />
                    </div>
                  </div>

                  {['weekdays', 'weekend'].map((dayType) => (
                    <div key={dayType} style={{ marginTop: '1rem' }}>
                      <div
                        style={{
                          fontWeight: 700,
                          fontSize: '0.88rem',
                          marginBottom: '0.6rem',
                          textTransform: 'capitalize',
                        }}
                      >
                        {dayType} Blocks
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {rawProfile.schedule[dayType].map((block, idx) => (
                          <div
                            key={block.id}
                            style={{
                              padding: '0.75rem',
                              borderRadius: 12,
                              backgroundColor: 'var(--bg)',
                              border: '1px solid var(--border)',
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                              gap: '0.55rem',
                            }}
                          >
                            <div>
                              <Label>Range Label</Label>
                              <input
                                style={inputStyle}
                                value={block.rangeLabel}
                                onChange={(e) =>
                                  setField(['schedule', dayType, idx, 'rangeLabel'], e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <Label>Activity Title</Label>
                              <input
                                style={inputStyle}
                                value={block.title}
                                onChange={(e) =>
                                  setField(['schedule', dayType, idx, 'title'], e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <Label>Hero Pill Label</Label>
                              <input
                                style={inputStyle}
                                value={block.shortPill}
                                onChange={(e) =>
                                  setField(['schedule', dayType, idx, 'shortPill'], e.target.value)
                                }
                              />
                            </div>
                            <div>
                              <Label>Status</Label>
                              <select
                                style={inputStyle}
                                value={block.status}
                                onChange={(e) =>
                                  setField(['schedule', dayType, idx, 'status'], e.target.value)
                                }
                              >
                                <option value="available">Available</option>
                                <option value="busy">Busy</option>
                                <option value="offline">Offline</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </SectionCard>
              </div>
            )}

            {/* ================= TAB: INBOX MESSAGES ================= */}
            {activeTab === 'inbox' && (
              <SectionCard
                title={`Messages Inbox (${messages.length})`}
                description="Every message submitted through your portfolio Contact Me form is saved here in real time. Add a Web3Forms key or Formspree URL in Profile, Email & Security for automatic silent delivery straight to Gmail."
              >
                {messages.length === 0 ? (
                  <div
                    style={{
                      padding: '2rem 1rem',
                      textAlign: 'center',
                      borderRadius: 14,
                      backgroundColor: 'var(--bg)',
                      border: '1px solid var(--border)',
                      color: 'var(--fg-muted)',
                      fontSize: '0.88rem',
                    }}
                  >
                    No messages submitted yet.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        style={{
                          padding: '1rem',
                          borderRadius: 14,
                          backgroundColor: 'var(--bg)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            flexWrap: 'wrap',
                            gap: '0.5rem',
                            marginBottom: 8,
                          }}
                        >
                          <div>
                            <strong style={{ fontSize: '0.95rem' }}>{msg.name}</strong>{' '}
                            <span style={{ fontSize: '0.82rem', color: 'var(--fg-muted)' }}>
                              ({msg.email})
                            </span>
                            <div style={{ fontSize: '0.74rem', color: 'var(--fg-subtle)', marginTop: 2 }}>
                              {new Date(msg.createdAt).toLocaleString()} ·{' '}
                              {msg.deliveredViaRelay ? 'Delivered via email relay' : 'Saved locally / Gmail handoff'}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <a
                              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                                msg.email
                              )}&su=${encodeURIComponent(`Re: Your message on my portfolio`)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="btn-outline"
                              style={{ padding: '0.32rem 0.7rem', fontSize: '0.76rem' }}
                            >
                              <Mail size={12} /> Reply in Gmail
                            </a>
                            <button
                              type="button"
                              onClick={() => setMessages(deleteInboxMessage(msg.id))}
                              style={dangerBtnStyle}
                            >
                              <Trash2 size={12} /> Delete
                            </button>
                          </div>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.88rem', lineHeight: 1.6, color: 'var(--fg)' }}>
                          {msg.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            )}

            {/* ================= TAB 2: RÉSUMÉ PDF ================= */}
            {activeTab === 'resume' && (
              <SectionCard
                title="Change Downloadable Résumé (PDF)"
                description="Upload a new PDF résumé at any time. Every Download Résumé button and the Résumé Preview modal across your portfolio updates in real time."
              >
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFileChange(file);
                  }}
                  style={{
                    border: '2px dashed var(--border-strong)',
                    borderRadius: 16,
                    padding: '2rem 1.25rem',
                    textAlign: 'center',
                    backgroundColor: 'var(--bg)',
                    marginBottom: '1.1rem',
                  }}
                >
                  <Upload size={26} style={{ color: 'var(--accent)', marginBottom: 8 }} />
                  <div style={{ fontWeight: 600, fontSize: '0.96rem' }}>
                    Drop your new Résumé PDF here, or click to browse
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--fg-muted)', marginTop: 4 }}>
                    Stored locally in IndexedDB so multi-megabyte PDFs work immediately.
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    style={{ display: 'none' }}
                    onChange={(e) => handleFileChange(e.target.files?.[0])}
                  />

                  <div
                    style={{
                      marginTop: '1rem',
                      display: 'flex',
                      justifyContent: 'center',
                      gap: '0.65rem',
                      flexWrap: 'wrap',
                    }}
                  >
                    <button
                      type="button"
                      className="btn-contrast"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={14} />
                      <span>Upload New PDF</span>
                    </button>

                    <a
                      href={profile.links.resumeUrl}
                      download={profile.links.resumeFileName}
                      className="btn-outline"
                    >
                      <Download size={14} />
                      <span>Test Download</span>
                    </a>

                    {profile.links.hasCustomResume && (
                      <button type="button" className="btn-outline" onClick={onResetResume}>
                        <RotateCcw size={14} />
                        <span>Use Built-in PDF</span>
                      </button>
                    )}
                  </div>

                  {uploadStatus && (
                    <div
                      style={{
                        marginTop: '0.9rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        color: 'var(--status-available)',
                        fontSize: '0.84rem',
                        fontWeight: 600,
                      }}
                    >
                      <CheckCircle2 size={15} />
                      <span>{uploadStatus}</span>
                    </div>
                  )}
                </div>

                <div className="form-grid-2" style={{ marginBottom: '1rem' }}>
                  <div>
                    <Label>Download File Name</Label>
                    <input
                      style={inputStyle}
                      value={rawProfile.links.resumeFileName}
                      onChange={(e) => setField(['links', 'resumeFileName'], e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Active Source</Label>
                    <div
                      style={{
                        ...inputStyle,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>
                        {profile.links.hasCustomResume
                          ? `Custom Upload (${profile.links.customResumeSize || 'PDF'})`
                          : 'Built-in Pruthvi Resume PDF'}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    borderRadius: 14,
                    overflow: 'hidden',
                    border: '1px solid var(--border-strong)',
                  }}
                >
                  <iframe
                    key={profile.links.resumeUrl}
                    title="Active Résumé Preview"
                    src={`${profile.links.resumeUrl}#toolbar=0`}
                    style={{ width: '100%', height: 420, border: 'none', display: 'block' }}
                  />
                </div>
              </SectionCard>
            )}

            {/* ================= TAB 3: PROFILE, EMAIL & SECURITY ================= */}
            {activeTab === 'profile' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <SectionCard
                  title="Identity & Hero Headline"
                  description="Edit your name, role, location, and the hero introduction."
                >
                  <div className="form-grid-2">
                    <div>
                      <Label>Full Name</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.fullName}
                        onChange={(e) => setField(['fullName'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Navbar Brand Name</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.brandName}
                        onChange={(e) => setField(['brandName'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Monogram (also updates Favicon)</Label>
                      <input
                        style={inputStyle}
                        maxLength={3}
                        value={rawProfile.monogram}
                        onChange={(e) => setField(['monogram'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Role / Title</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.role}
                        onChange={(e) => setField(['role'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Location</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.location}
                        onChange={(e) => setField(['location'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Hero Underlined Phrase</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.heroUnderline}
                        onChange={(e) => setField(['heroUnderline'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Hero Highlight 1</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.heroBold1}
                        onChange={(e) => setField(['heroBold1'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Hero Highlight 2</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.heroBold2}
                        onChange={(e) => setField(['heroBold2'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Hero Highlight 3</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.heroBold3}
                        onChange={(e) => setField(['heroBold3'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Hero Closing Line</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.heroSuffix}
                        onChange={(e) => setField(['heroSuffix'], e.target.value)}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <Label>Contact Card Statement (under &quot;Have an idea worth building?&quot;)</Label>
                      <textarea
                        rows={2}
                        style={inputStyle}
                        value={rawProfile.contactSubtitle || ''}
                        onChange={(e) => setField(['contactSubtitle'], e.target.value)}
                      />
                    </div>
                  </div>
                </SectionCard>

                <SectionCard
                  title="GitHub, LinkedIn & Gmail Inbox Delivery"
                  description="Contact form submissions are sent directly to your Email Address below via FormSubmit (or a custom Formspree/Web3Forms URL if entered)."
                >
                  <div className="form-grid-2">
                    <div>
                      <Label>GitHub URL</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.links.github}
                        onChange={(e) => setField(['links', 'github'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>GitHub Handle</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.links.githubHandle}
                        onChange={(e) => setField(['links', 'githubHandle'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>LinkedIn URL</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.links.linkedin}
                        onChange={(e) => setField(['links', 'linkedin'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>LinkedIn Handle</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.links.linkedinHandle}
                        onChange={(e) => setField(['links', 'linkedinHandle'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>LeetCode URL (leave empty to hide)</Label>
                      <input
                        style={inputStyle}
                        placeholder="https://leetcode.com/u/your-username"
                        value={rawProfile.links.leetcode || ''}
                        onChange={(e) => setField(['links', 'leetcode'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Instagram URL (leave empty to hide)</Label>
                      <input
                        style={inputStyle}
                        placeholder="https://www.instagram.com/your-username"
                        value={rawProfile.links.instagram || ''}
                        onChange={(e) => setField(['links', 'instagram'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Gmail / Inbox Email Address</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.links.email}
                        onChange={(e) => setField(['links', 'email'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Phone Number</Label>
                      <input
                        style={inputStyle}
                        value={rawProfile.links.phone || ''}
                        onChange={(e) => setField(['links', 'phone'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Web3Forms Access Key (Recommended for silent Gmail delivery)</Label>
                      <input
                        style={inputStyle}
                        placeholder="Get free key at web3forms.com"
                        value={rawProfile.links.web3formsKey || ''}
                        onChange={(e) => setField(['links', 'web3formsKey'], e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Or Formspree / Custom Form Endpoint URL</Label>
                      <input
                        style={inputStyle}
                        placeholder="https://formspree.io/f/your_form_id"
                        value={rawProfile.links.formEndpoint || ''}
                        onChange={(e) => setField(['links', 'formEndpoint'], e.target.value)}
                      />
                    </div>
                  </div>
                </SectionCard>

                <SectionCard
                  title="Admin Password Security"
                  description="Change the password used to unlock /admin."
                >
                  <form onSubmit={handleChangePassword} className="form-grid-3">
                    <div>
                      <Label>Current Password</Label>
                      <input
                        type="password"
                        required
                        style={inputStyle}
                        value={curPass}
                        onChange={(e) => setCurPass(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>New Password</Label>
                      <input
                        type="password"
                        required
                        style={inputStyle}
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Confirm New Password</Label>
                      <input
                        type="password"
                        required
                        style={inputStyle}
                        value={confirmPass}
                        onChange={(e) => setConfirmPass(e.target.value)}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
                      <button type="submit" className="btn-contrast" style={{ padding: '0.45rem 1rem', fontSize: '0.82rem' }}>
                        <KeyRound size={14} />
                        <span>Update Password</span>
                      </button>
                      {passChangeMsg && (
                        <span
                          style={{
                            fontSize: '0.82rem',
                            fontWeight: 600,
                            color: passChangeMsg.startsWith('ok:')
                              ? 'var(--status-available)'
                              : '#f87171',
                          }}
                        >
                          {passChangeMsg.replace(/^(ok:|error:)/, '')}
                        </span>
                      )}
                    </div>
                  </form>
                </SectionCard>
              </div>
            )}

            {/* ================= TAB 4: ABOUT & EXPERIENCE ================= */}
            {activeTab === 'about' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <SectionCard title="About Me Section">
                  <div style={{ marginBottom: '0.85rem' }}>
                    <Label>Section Heading</Label>
                    <input
                      style={inputStyle}
                      value={rawProfile.about.heading}
                      onChange={(e) => setField(['about', 'heading'], e.target.value)}
                    />
                  </div>

                  {rawProfile.about.paragraphs.map((p, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '0.85rem',
                        borderRadius: 12,
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                        marginBottom: '0.65rem',
                      }}
                    >
                      <div style={{ fontSize: '0.76rem', fontWeight: 700, marginBottom: 6 }}>
                        Paragraph {idx + 1}
                      </div>
                      <div className="form-grid-2">
                        <div>
                          <Label>Before Highlight</Label>
                          <input
                            style={inputStyle}
                            value={p.before}
                            onChange={(e) =>
                              setField(['about', 'paragraphs', idx, 'before'], e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label>Highlighted Phrase</Label>
                          <input
                            style={inputStyle}
                            value={p.highlight}
                            onChange={(e) =>
                              setField(['about', 'paragraphs', idx, 'highlight'], e.target.value)
                            }
                          />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                          <Label>After Highlight</Label>
                          <input
                            style={inputStyle}
                            value={p.after}
                            onChange={(e) =>
                              setField(['about', 'paragraphs', idx, 'after'], e.target.value)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div style={{ fontWeight: 700, fontSize: '0.85rem', margin: '0.9rem 0 0.5rem' }}>
                    Quick Facts Cards
                  </div>
                  <div className="form-grid-3">
                    {rawProfile.about.quickFacts.map((fact, idx) => (
                      <div
                        key={idx}
                        style={{
                          padding: '0.7rem',
                          borderRadius: 12,
                          backgroundColor: 'var(--bg)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <Label>Label</Label>
                        <input
                          style={{ ...inputStyle, marginBottom: 6 }}
                          value={fact.label}
                          onChange={(e) =>
                            setField(['about', 'quickFacts', idx, 'label'], e.target.value)
                          }
                        />
                        <Label>Value</Label>
                        <input
                          style={inputStyle}
                          value={fact.value}
                          onChange={(e) =>
                            setField(['about', 'quickFacts', idx, 'value'], e.target.value)
                          }
                        />
                      </div>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard
                  title="Experience"
                  action={
                    <button
                      type="button"
                      onClick={addExperience}
                      className="btn-outline"
                      style={{ padding: '0.38rem 0.78rem', fontSize: '0.78rem' }}
                    >
                      <Plus size={13} /> Add Role
                    </button>
                  }
                >
                  {rawProfile.experience.map((exp, idx) => (
                    <div
                      key={exp.id}
                      style={{
                        padding: '0.9rem',
                        borderRadius: 12,
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <div className="form-grid-2">
                        <div>
                          <Label>Company</Label>
                          <input
                            style={inputStyle}
                            value={exp.company}
                            onChange={(e) =>
                              setField(['experience', idx, 'company'], e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label>Role</Label>
                          <input
                            style={inputStyle}
                            value={exp.role}
                            onChange={(e) =>
                              setField(['experience', idx, 'role'], e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label>Employment Type (e.g. Full-time, Internship)</Label>
                          <input
                            style={inputStyle}
                            value={exp.employmentType || ''}
                            onChange={(e) =>
                              setField(['experience', idx, 'employmentType'], e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label>Period</Label>
                          <input
                            style={inputStyle}
                            value={exp.period}
                            onChange={(e) =>
                              setField(['experience', idx, 'period'], e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label>Location</Label>
                          <input
                            style={inputStyle}
                            value={exp.location}
                            onChange={(e) =>
                              setField(['experience', idx, 'location'], e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label>Company Badge Letters</Label>
                          <input
                            style={inputStyle}
                            maxLength={3}
                            value={exp.monogram || ''}
                            onChange={(e) =>
                              setField(['experience', idx, 'monogram'], e.target.value)
                            }
                          />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                          <Label>Highlights / Bullet Points (one per line for Show more)</Label>
                          <textarea
                            rows={3}
                            style={inputStyle}
                            value={(exp.highlights || [exp.summary]).join('\n')}
                            onChange={(e) => {
                              const lines = e.target.value.split('\n');
                              setField(['experience', idx, 'highlights'], lines);
                              setField(['experience', idx, 'summary'], lines[0] || '');
                            }}
                          />
                        </div>
                      </div>
                      {rawProfile.experience.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProfile((prev) => ({
                              ...prev,
                              experience: prev.experience.filter((_, i) => i !== idx),
                            }))
                          }
                          style={{ ...dangerBtnStyle, marginTop: 8 }}
                        >
                          <Trash2 size={13} /> Remove Role
                        </button>
                      )}
                    </div>
                  ))}
                </SectionCard>

                <SectionCard
                  title="Education (Life beyond the code)"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProfile((prev) => ({
                          ...prev,
                          educations: [
                            ...(prev.educations || []),
                            {
                              id: `edu-${Date.now()}`,
                              institution: 'School / University Name',
                              degree: 'Degree / Stream',
                              location: prev.location,
                              period: '2020 – 2022',
                            },
                          ],
                        }))
                      }
                      className="btn-outline"
                      style={{ padding: '0.38rem 0.78rem', fontSize: '0.78rem' }}
                    >
                      <Plus size={13} /> Add Education
                    </button>
                  }
                >
                  {(rawProfile.educations || []).map((edu, idx) => (
                    <div
                      key={edu.id}
                      style={{
                        padding: '0.9rem',
                        borderRadius: 12,
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <div className="form-grid-2">
                        <div>
                          <Label>Institution</Label>
                          <input
                            style={inputStyle}
                            value={edu.institution}
                            onChange={(e) =>
                              setField(['educations', idx, 'institution'], e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label>Degree / Program</Label>
                          <input
                            style={inputStyle}
                            value={edu.degree}
                            onChange={(e) =>
                              setField(['educations', idx, 'degree'], e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label>Location</Label>
                          <input
                            style={inputStyle}
                            value={edu.location}
                            onChange={(e) =>
                              setField(['educations', idx, 'location'], e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label>Period</Label>
                          <input
                            style={inputStyle}
                            value={edu.period}
                            onChange={(e) =>
                              setField(['educations', idx, 'period'], e.target.value)
                            }
                          />
                        </div>
                      </div>
                      {(rawProfile.educations || []).length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProfile((prev) => ({
                              ...prev,
                              educations: (prev.educations || []).filter((_, i) => i !== idx),
                            }))
                          }
                          style={{ ...dangerBtnStyle, marginTop: 8 }}
                        >
                          <Trash2 size={13} /> Remove Education
                        </button>
                      )}
                    </div>
                  ))}
                </SectionCard>

                <SectionCard
                  title="Publications & Leadership"
                  action={
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProfile((prev) => ({
                          ...prev,
                          publications: [
                            ...prev.publications,
                            {
                              id: `pub-${Date.now()}`,
                              title: 'New Publication',
                              date: '2026',
                              description: 'Short summary of your research paper or article.',
                              link: prev.links.github,
                            },
                          ],
                        }))
                      }
                      className="btn-outline"
                      style={{ padding: '0.38rem 0.78rem', fontSize: '0.78rem' }}
                    >
                      <Plus size={13} /> Add Publication
                    </button>
                  }
                >
                  {rawProfile.publications.map((pub, idx) => (
                    <div
                      key={pub.id}
                      style={{
                        padding: '0.9rem',
                        borderRadius: 12,
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                        marginBottom: '0.75rem',
                      }}
                    >
                      <div className="form-grid-2">
                        <div>
                          <Label>Title</Label>
                          <input
                            style={inputStyle}
                            value={pub.title}
                            onChange={(e) =>
                              setField(['publications', idx, 'title'], e.target.value)
                            }
                          />
                        </div>
                        <div>
                          <Label>Date</Label>
                          <input
                            style={inputStyle}
                            value={pub.date}
                            onChange={(e) =>
                              setField(['publications', idx, 'date'], e.target.value)
                            }
                          />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                          <Label>Description</Label>
                          <textarea
                            rows={2}
                            style={inputStyle}
                            value={pub.description}
                            onChange={(e) =>
                              setField(['publications', idx, 'description'], e.target.value)
                            }
                          />
                        </div>
                        <div style={{ gridColumn: '1 / -1' }}>
                          <Label>Link</Label>
                          <input
                            style={inputStyle}
                            value={pub.link || ''}
                            onChange={(e) =>
                              setField(['publications', idx, 'link'], e.target.value)
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}

                  <div style={{ marginTop: '0.85rem' }}>
                    <Label>Leadership Activities (one per line)</Label>
                    <textarea
                      rows={3}
                      style={inputStyle}
                      value={rawProfile.leadership.join('\n')}
                      onChange={(e) =>
                        setField(
                          ['leadership'],
                          e.target.value
                            .split('\n')
                            .map((s) => s.trim())
                            .filter(Boolean)
                        )
                      }
                    />
                  </div>
                </SectionCard>
              </div>
            )}

            {/* ================= TAB 5: PROJECTS & GITHUB ================= */}
            {activeTab === 'projects' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <SectionCard
                  title="Projects"
                  description="Add, edit, or remove projects shown in Things I've shipped."
                  action={
                    <button
                      type="button"
                      onClick={addProject}
                      className="btn-contrast"
                      style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
                    >
                      <Plus size={14} /> Add Project
                    </button>
                  }
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                    {rawProfile.projects.map((proj, idx) => (
                      <div
                        key={proj.id}
                        style={{
                          padding: '1rem',
                          borderRadius: 14,
                          backgroundColor: 'var(--bg)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: 8,
                          }}
                        >
                          <strong style={{ fontSize: '0.95rem' }}>
                            {proj.title || 'Untitled Project'}
                          </strong>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProfile((prev) => ({
                                ...prev,
                                projects: prev.projects.filter((_, i) => i !== idx),
                              }))
                            }
                            style={dangerBtnStyle}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>

                        <div className="form-grid-2">
                          <div>
                            <Label>Title</Label>
                            <input
                              style={inputStyle}
                              value={proj.title}
                              onChange={(e) => setField(['projects', idx, 'title'], e.target.value)}
                            />
                          </div>
                          <div>
                            <Label>Highlight Badge (e.g. 95%+ Accuracy)</Label>
                            <input
                              style={inputStyle}
                              value={proj.metrics}
                              onChange={(e) =>
                                setField(['projects', idx, 'metrics'], e.target.value)
                              }
                            />
                          </div>
                          <div style={{ gridColumn: '1 / -1' }}>
                            <Label>Tagline</Label>
                            <input
                              style={inputStyle}
                              value={proj.tagline}
                              onChange={(e) =>
                                setField(['projects', idx, 'tagline'], e.target.value)
                              }
                            />
                          </div>
                          <div style={{ gridColumn: '1 / -1' }}>
                            <Label>Summary</Label>
                            <textarea
                              rows={2}
                              style={inputStyle}
                              value={proj.summary}
                              onChange={(e) =>
                                setField(['projects', idx, 'summary'], e.target.value)
                              }
                            />
                          </div>
                          <div>
                            <Label>Tech Stack (comma-separated)</Label>
                            <input
                              style={inputStyle}
                              value={proj.tech.join(', ')}
                              onChange={(e) =>
                                setField(
                                  ['projects', idx, 'tech'],
                                  e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean)
                                )
                              }
                            />
                          </div>
                          <div>
                            <Label>Year</Label>
                            <input
                              style={inputStyle}
                              value={proj.year}
                              onChange={(e) => setField(['projects', idx, 'year'], e.target.value)}
                            />
                          </div>
                          <div>
                            <Label>Live URL</Label>
                            <input
                              style={inputStyle}
                              value={proj.liveUrl}
                              onChange={(e) =>
                                setField(['projects', idx, 'liveUrl'], e.target.value)
                              }
                            />
                          </div>
                          <div>
                            <Label>GitHub Code URL</Label>
                            <input
                              style={inputStyle}
                              value={proj.codeUrl}
                              onChange={(e) =>
                                setField(['projects', idx, 'codeUrl'], e.target.value)
                              }
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </SectionCard>

                <SectionCard
                  title="GitHub Fallback Stats"
                  description="The portfolio automatically fetches live stats from GitHub for your GitHub URL; these values act as offline fallback."
                >
                  <div className="form-grid-4">
                    {[
                      { key: 'repositories', label: 'Repositories' },
                      { key: 'stars', label: 'Stars' },
                      { key: 'followers', label: 'Followers' },
                      { key: 'contributions', label: 'Contributions (1y)' },
                    ].map((item) => (
                      <div key={item.key}>
                        <Label>{item.label}</Label>
                        <input
                          type="number"
                          style={inputStyle}
                          value={rawProfile.githubStats[item.key]}
                          onChange={(e) =>
                            setField(['githubStats', item.key], Number(e.target.value) || 0)
                          }
                        />
                      </div>
                    ))}
                  </div>
                </SectionCard>
              </div>
            )}

            {/* ================= TAB 6: SKILLS ================= */}
            {activeTab === 'skills' && (
              <SectionCard
                title="Technical Skills"
                description="Enter comma-separated skills for your core pills and categorized groups."
              >
                <div style={{ marginBottom: '1.1rem' }}>
                  <Label>Core Stack Pills (comma-separated)</Label>
                  <textarea
                    rows={2}
                    style={inputStyle}
                    value={rawProfile.skills.core.join(', ')}
                    onChange={(e) =>
                      setField(
                        ['skills', 'core'],
                        e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean)
                      )
                    }
                  />
                </div>

                <div className="form-grid-2">
                  {rawProfile.skills.groups.map((grp, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '0.85rem',
                        borderRadius: 12,
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <Label>Category Name</Label>
                      <input
                        style={{ ...inputStyle, marginBottom: 8 }}
                        value={grp.category}
                        onChange={(e) =>
                          setField(['skills', 'groups', idx, 'category'], e.target.value)
                        }
                      />
                      <Label>Items (comma-separated)</Label>
                      <textarea
                        rows={2}
                        style={inputStyle}
                        value={grp.items.join(', ')}
                        onChange={(e) =>
                          setField(
                            ['skills', 'groups', idx, 'items'],
                            e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean)
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              </SectionCard>
            )}
            {/* ================= TAB 7: DEPLOY & LIVE SYNC ================= */}
            {activeTab === 'deploy' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <SectionCard
                  title="Global Live Sync Status"
                  description="When deployed to Vercel, Netlify, or GitHub Pages, connecting a free Supabase project lets every change you make in /admin (availability, résumé PDF, projects, bio) go live immediately for all visitors on every device."
                >
                  <div
                    style={{
                      padding: '1rem',
                      borderRadius: 14,
                      backgroundColor: 'var(--bg)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      flexWrap: 'wrap',
                      gap: '0.75rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span
                        className={`status-dot ${
                          cloudEnabled
                            ? cloudStatus === 'error'
                              ? 'status-offline'
                              : 'status-available'
                            : 'status-busy'
                        }`}
                      />
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                          {cloudEnabled
                            ? cloudStatus === 'error'
                              ? 'Cloud Sync Error'
                              : 'Connected to Global Cloud Sync'
                            : 'Local Browser Mode (Ready to Connect Cloud)'}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--fg-muted)' }}>
                          {cloudEnabled
                            ? cloudError || 'All edits and PDF uploads publish globally in real time.'
                            : 'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env or Vercel Environment Variables.'}
                        </div>
                      </div>
                    </div>

                    {cloudEnabled && (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          onClick={onPushNow}
                          className="btn-contrast"
                          style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
                        >
                          <Upload size={13} /> Push Live Now
                        </button>
                        <button
                          type="button"
                          onClick={onPullNow}
                          className="btn-outline"
                          style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
                        >
                          <RefreshCw size={13} /> Pull Latest
                        </button>
                      </div>
                    )}
                  </div>

                  <div style={{ fontSize: '0.85rem', color: 'var(--fg-muted)', lineHeight: 1.65 }}>
                    <strong>3-step setup for live global updates after deploying on Vercel:</strong>
                    <ol style={{ margin: '0.5rem 0 0', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <li>Create a free project at <strong>supabase.com</strong> and run the SQL below in the Supabase SQL Editor.</li>
                      <li>In Vercel Project Settings → Environment Variables, add <code>VITE_SUPABASE_URL</code>, <code>VITE_SUPABASE_ANON_KEY</code>, and optionally <code>VITE_ADMIN_PASSCODE</code>.</li>
                      <li>Redeploy once. From then on, every edit or PDF upload in <code>/admin</code> goes live globally in seconds without redeploying.</li>
                    </ol>
                  </div>

                  <div style={{ marginTop: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                      <Label>Supabase SQL Setup Script</Label>
                      <button
                        type="button"
                        className="btn-outline"
                        style={{ padding: '0.3rem 0.7rem', fontSize: '0.74rem' }}
                        onClick={async () => {
                          await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
                          setSqlCopied(true);
                          setTimeout(() => setSqlCopied(false), 2000);
                        }}
                      >
                        {sqlCopied ? <Check size={12} /> : <Copy size={12} />}
                        <span>{sqlCopied ? 'Copied SQL' : 'Copy SQL'}</span>
                      </button>
                    </div>
                    <pre
                      className="mono"
                      style={{
                        margin: 0,
                        padding: '0.9rem',
                        borderRadius: 12,
                        backgroundColor: 'var(--bg)',
                        border: '1px solid var(--border)',
                        fontSize: '0.76rem',
                        overflowX: 'auto',
                        color: 'var(--fg)',
                      }}
                    >
                      {SUPABASE_SETUP_SQL}
                    </pre>
                  </div>
                </SectionCard>

                <SectionCard
                  title="Publish Directly to GitHub Repo (No Database Needed)"
                  description="If you deployed from GitHub to Vercel or Netlify, you can push your latest edits (and uploaded résumé PDF) straight to your GitHub repo. Vercel/Netlify will automatically rebuild and make the changes live globally on every device."
                >
                  <div className="form-grid-3" style={{ marginBottom: '0.85rem' }}>
                    <div>
                      <Label>GitHub Repository (owner/repo)</Label>
                      <input
                        style={inputStyle}
                        placeholder="e.g. pruthvi2005/portfolio"
                        value={ghCfg.repo}
                        onChange={(e) => {
                          const next = { ...ghCfg, repo: e.target.value };
                          setGhCfg(next);
                          saveGitHubPublishConfig(next);
                        }}
                      />
                    </div>
                    <div>
                      <Label>Branch</Label>
                      <input
                        style={inputStyle}
                        placeholder="main"
                        value={ghCfg.branch}
                        onChange={(e) => {
                          const next = { ...ghCfg, branch: e.target.value };
                          setGhCfg(next);
                          saveGitHubPublishConfig(next);
                        }}
                      />
                    </div>
                    <div>
                      <Label>GitHub Token (stored only in this browser)</Label>
                      <input
                        type="password"
                        style={inputStyle}
                        placeholder="github_pat_..."
                        value={ghCfg.token}
                        onChange={(e) => {
                          const next = { ...ghCfg, token: e.target.value };
                          setGhCfg(next);
                          saveGitHubPublishConfig(next);
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ fontSize: '0.78rem', color: 'var(--fg-muted)', marginBottom: '0.9rem', lineHeight: 1.5 }}>
                    Create a fine-grained token at{' '}
                    <strong>GitHub → Settings → Developer settings → Personal access tokens</strong>{' '}
                    with <code>Contents: Read and write</code> access to your portfolio repo only.
                    Your token stays strictly in this device&apos;s browser storage and is never published.
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      disabled={ghPublishing}
                      className="btn-contrast"
                      style={{ opacity: ghPublishing ? 0.7 : 1 }}
                      onClick={async () => {
                        setGhPublishing(true);
                        setGhPublishMsg('');
                        setGhCommitUrl('');
                        try {
                          saveGitHubPublishConfig(ghCfg);
                          const resumeBlob = rawProfile.links?.hasCustomResume
                            ? await loadCustomResumeBlob()
                            : null;
                          const res = await publishProfileToGitHub({
                            repoSlug: ghCfg.repo,
                            branch: ghCfg.branch,
                            token: ghCfg.token,
                            profileData: rawProfile,
                            resumeBlob,
                          });
                          setGhCommitUrl(res.commitUrl);
                          setGhPublishMsg(
                            `ok:Published to ${res.repo}! Your host (Vercel/Netlify) will auto-deploy globally in ~30–60s.`
                          );
                        } catch (err) {
                          setGhPublishMsg(`error:${err?.message || 'GitHub publish failed'}`);
                        } finally {
                          setGhPublishing(false);
                        }
                      }}
                    >
                      <Github size={14} />
                      <span>{ghPublishing ? 'Publishing to GitHub...' : 'Publish Changes to GitHub'}</span>
                    </button>

                    {ghCommitUrl && (
                      <a
                        href={ghCommitUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline"
                        style={{ padding: '0.45rem 0.9rem', fontSize: '0.8rem' }}
                      >
                        <span>View Commit</span>
                        <ArrowUpRight size={13} />
                      </a>
                    )}
                  </div>

                  {ghPublishMsg && (
                    <div
                      style={{
                        marginTop: '0.85rem',
                        fontSize: '0.8rem',
                        color: ghPublishMsg.startsWith('ok:')
                          ? 'var(--status-available)'
                          : '#f87171',
                      }}
                    >
                      {ghPublishMsg.replace(/^(ok:|error:)/, '')}
                    </div>
                  )}
                </SectionCard>

                <SectionCard
                  title="Export Baked Profile Config"
                  description="Want to commit your latest changes directly into Git instead? Download an updated profile.js file anytime."
                >
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => {
                      const content = `export const DEFAULT_PROFILE = ${JSON.stringify(
                        rawProfile,
                        null,
                        2
                      )};\n\nexport const PROFILE = DEFAULT_PROFILE;\n`;
                      const blob = new Blob([content], { type: 'application/javascript' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'profile.js';
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <Download size={14} />
                    <span>Download profile.js</span>
                  </button>
                </SectionCard>
              </div>
            )}
          </main>
        </div>
      </div>

      <style>{`
        .admin-layout {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 1.5rem;
        }
        .admin-sidebar {
          display: flex;
          flex-wrap: wrap;
          gap: 0.4rem;
        }
        @media (min-width: 820px) {
          .admin-layout {
            grid-template-columns: 240px minmax(0, 1fr);
            align-items: start;
          }
          .admin-sidebar {
            flex-direction: column;
            position: sticky;
            top: 84px;
          }
        }
        .form-grid-2 {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.75rem;
        }
        .form-grid-3 {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 0.75rem;
        }
        .form-grid-4 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
        }
        @media (min-width: 640px) {
          .form-grid-2 {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .form-grid-3 {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
          .form-grid-4 {
            grid-template-columns: repeat(4, minmax(0, 1fr));
          }
        }
      `}</style>
    </div>
  );
}

function SectionCard({ title, description, action, children }) {
  return (
    <section
      className="editorial-card"
      style={{ padding: '1.25rem 1.35rem', borderRadius: 18 }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: description ? '0.35rem' : '1rem',
        }}
      >
        <h2 className="display" style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
          {title}
        </h2>
        {action}
      </div>
      {description && (
        <p style={{ margin: '0 0 1.1rem', fontSize: '0.85rem', color: 'var(--fg-muted)' }}>
          {description}
        </p>
      )}
      {children}
    </section>
  );
}

function Label({ children }) {
  return (
    <label
      style={{
        display: 'block',
        fontSize: '0.73rem',
        fontWeight: 600,
        color: 'var(--fg-muted)',
        marginBottom: 4,
      }}
    >
      {children}
    </label>
  );
}

const inputStyle = {
  width: '100%',
  padding: '0.52rem 0.72rem',
  borderRadius: 9,
  border: '1px solid var(--border-strong)',
  backgroundColor: 'var(--bg-elev)',
  color: 'var(--fg)',
  fontSize: '0.86rem',
  outline: 'none',
  fontFamily: 'inherit',
};

const dangerBtnStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  backgroundColor: 'rgba(239, 68, 68, 0.14)',
  color: '#f87171',
  border: '1px solid rgba(239, 68, 68, 0.35)',
  borderRadius: 9999,
  padding: '0.32rem 0.72rem',
  fontSize: '0.76rem',
  fontWeight: 600,
  cursor: 'pointer',
};
