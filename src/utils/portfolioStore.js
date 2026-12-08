import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_PROFILE } from '../data/profile';
import {
  dataUrlToBlob,
  fetchCloudPortfolio,
  fileToDataUrl,
  getCloudConfig,
  pushCloudPortfolio,
} from './cloudSync';

const STORAGE_KEY = 'pruthvi_portfolio_live_v2';
const MESSAGES_KEY = 'pruthvi_portfolio_messages_v1';
const ADMIN_HASH_KEY = 'pruthvi_admin_pass_hash_v1';
const ADMIN_SESSION_KEY = 'pruthvi_admin_unlocked_v1';
const DEFAULT_PASSCODE =
  (import.meta.env.VITE_ADMIN_PASSCODE || '').trim() || 'pruthvi2026';

export function loadInboxMessages() {
  try {
    const raw = localStorage.getItem(MESSAGES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveInboxMessage(entry) {
  try {
    const list = loadInboxMessages();
    const next = [
      {
        id: `msg-${Date.now()}`,
        createdAt: new Date().toISOString(),
        ...entry,
      },
      ...list,
    ];
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(next));
    broadcastUpdate('messages-updated');
    return next;
  } catch {
    return [];
  }
}

export function deleteInboxMessage(id) {
  try {
    const next = loadInboxMessages().filter((m) => m.id !== id);
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(next));
    broadcastUpdate('messages-updated');
    return next;
  } catch {
    return [];
  }
}

const CHANNEL_NAME = 'pruthvi_portfolio_sync_channel';
const IDB_NAME = 'pruthvi_portfolio_assets';
const IDB_STORE = 'files';
const RESUME_KEY = 'custom_resume_pdf';

export async function hashPasscode(secret) {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(secret);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < secret.length; i++) {
    h ^= secret.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fallback-${(h >>> 0).toString(16)}`;
}

export async function verifyAdminPasscode(input) {
  const storedHash = localStorage.getItem(ADMIN_HASH_KEY);
  const expectedHash = storedHash || (await hashPasscode(DEFAULT_PASSCODE));
  const inputHash = await hashPasscode(input);
  return inputHash === expectedHash;
}

export async function updateAdminPasscode(newPasscode) {
  const nextHash = await hashPasscode(newPasscode);
  localStorage.setItem(ADMIN_HASH_KEY, nextHash);
}

export function isAdminSessionUnlocked() {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setAdminSessionUnlocked(unlocked) {
  try {
    if (unlocked) sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    else sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore storage errors
  }
}

function deepMerge(defaults, saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return defaults;
  const out = { ...defaults };
  for (const key of Object.keys(saved)) {
    if (
      saved[key] &&
      typeof saved[key] === 'object' &&
      !Array.isArray(saved[key]) &&
      defaults[key] &&
      typeof defaults[key] === 'object' &&
      !Array.isArray(defaults[key])
    ) {
      out[key] = deepMerge(defaults[key], saved[key]);
    } else if (saved[key] !== undefined) {
      out[key] = saved[key];
    }
  }
  return out;
}

export function loadStoredProfile() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const merged = deepMerge(DEFAULT_PROFILE, JSON.parse(raw));
    // Clean up legacy default CGPA strings if still cached from earlier version
    if (Array.isArray(merged.about?.quickFacts)) {
      merged.about.quickFacts = merged.about.quickFacts.map((f) =>
        f.value === 'B.E. CSE (AI & ML) · CGPA 7.5/10'
          ? { ...f, value: 'B.E. in CSE (AI & ML)' }
          : f
      );
    }
    if (Array.isArray(merged.educations)) {
      merged.educations = merged.educations.map((e) =>
        e.score === '7.5 / 10 CGPA' ? { ...e, score: '' } : e
      );
    }
    if (merged.education?.cgpa === '7.5 / 10') {
      merged.education = { ...merged.education, cgpa: '' };
    }
    return merged;
  } catch {
    return DEFAULT_PROFILE;
  }
}

function openAssetsDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveCustomResumeBlob(blob) {
  const db = await openAssetsDb();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(blob, RESUME_KEY);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
}

export async function saveCustomResumeFile(file) {
  const buffer = await file.arrayBuffer();
  const blob = new Blob([buffer], { type: file.type || 'application/pdf' });
  await saveCustomResumeBlob(blob);
}

export async function loadCustomResumeBlob() {
  try {
    const db = await openAssetsDb();
    const blob = await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(RESUME_KEY);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return blob || null;
  } catch {
    return null;
  }
}

export async function loadCustomResumeUrl() {
  try {
    const blob = await loadCustomResumeBlob();
    if (!blob) return null;
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

export async function clearCustomResumeFile() {
  try {
    const db = await openAssetsDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(RESUME_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

function broadcastUpdate(type, payload) {
  try {
    const ch = new BroadcastChannel(CHANNEL_NAME);
    ch.postMessage({ type, payload, ts: Date.now() });
    ch.close();
  } catch {
    // fallback handled by localStorage storage event
  }
  window.dispatchEvent(new CustomEvent('portfolio-local-sync', { detail: { type, payload } }));
}

export function usePortfolioData() {
  const cloudEnabled = getCloudConfig().enabled;
  const [profile, setProfileState] = useState(() => loadStoredProfile());
  const [customResumeObjectUrl, setCustomResumeObjectUrl] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(() => new Date());
  const [cloudStatus, setCloudStatus] = useState(cloudEnabled ? 'syncing' : 'local');
  const [cloudError, setCloudError] = useState('');
  const pushTimerRef = useRef(null);
  const isEditingRef = useRef(false);
  const localVersionRef = useRef(0);
  const pendingPushRef = useRef(null);

  const refreshResumeBlob = useCallback(async () => {
    const url = await loadCustomResumeUrl();
    setCustomResumeObjectUrl((prev) => {
      if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
      return url;
    });
  }, []);

  useEffect(() => {
    refreshResumeBlob();
  }, [profile.links.hasCustomResume, refreshResumeBlob]);

  const pullFromCloud = useCallback(async () => {
    if (!getCloudConfig().enabled || isEditingRef.current) return;
    const startVersion = localVersionRef.current;
    try {
      const row = await fetchCloudPortfolio();
      if (localVersionRef.current !== startVersion || isEditingRef.current) return;
      if (row && row.data) {
        const merged = deepMerge(DEFAULT_PROFILE, row.data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        setProfileState(merged);
        if (row.resume_base64) {
          const blob = dataUrlToBlob(row.resume_base64);
          await saveCustomResumeBlob(blob);
          await refreshResumeBlob();
        } else if (!merged.links?.hasCustomResume) {
          await clearCustomResumeFile();
          await refreshResumeBlob();
        }
        setLastSyncedAt(new Date());
      }
      setCloudStatus('synced');
      setCloudError('');
    } catch (err) {
      setCloudStatus('error');
      setCloudError(err?.message || 'Cloud sync failed');
    }
  }, [refreshResumeBlob]);

  useEffect(() => {
    if (!cloudEnabled) return;
    pullFromCloud();
    const interval = setInterval(pullFromCloud, 20000);
    const onFocus = () => pullFromCloud();
    const flushPending = () => {
      if (!pendingPushRef.current) return;
      const { nextProfile, resumeDataUrl } = pendingPushRef.current;
      pendingPushRef.current = null;
      if (pushTimerRef.current) {
        clearTimeout(pushTimerRef.current);
        pushTimerRef.current = null;
      }
      pushCloudPortfolio(nextProfile, resumeDataUrl, { keepalive: true }).catch(() => {});
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flushPending();
    };
    window.addEventListener('focus', onFocus);
    window.addEventListener('pagehide', flushPending);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      window.removeEventListener('pagehide', flushPending);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [cloudEnabled, pullFromCloud]);

  useEffect(() => {
    const handleSync = (type) => {
      setProfileState(loadStoredProfile());
      setLastSyncedAt(new Date());
      if (type === 'resume-updated') {
        refreshResumeBlob();
      }
    };

    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) handleSync('profile-updated');
    };
    const onLocal = (e) => {
      handleSync(e.detail?.type || 'profile-updated');
    };

    let ch;
    try {
      ch = new BroadcastChannel(CHANNEL_NAME);
      ch.onmessage = (e) => handleSync(e.data?.type || 'profile-updated');
    } catch {
      ch = null;
    }

    window.addEventListener('storage', onStorage);
    window.addEventListener('portfolio-local-sync', onLocal);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('portfolio-local-sync', onLocal);
      if (ch) ch.close();
    };
  }, [refreshResumeBlob]);

  const scheduleCloudPush = useCallback((nextProfile, resumeDataUrl) => {
    if (!getCloudConfig().enabled) return;
    isEditingRef.current = true;
    pendingPushRef.current = { nextProfile, resumeDataUrl };
    setCloudStatus('syncing');
    if (pushTimerRef.current) clearTimeout(pushTimerRef.current);

    pushTimerRef.current = setTimeout(async () => {
      const payload = pendingPushRef.current || { nextProfile, resumeDataUrl };
      pendingPushRef.current = null;
      try {
        await pushCloudPortfolio(payload.nextProfile, payload.resumeDataUrl);
        setCloudStatus('synced');
        setCloudError('');
        setLastSyncedAt(new Date());
      } catch (err) {
        setCloudStatus('error');
        setCloudError(err?.message || 'Cloud save failed');
      } finally {
        isEditingRef.current = false;
      }
    }, 450);
  }, []);

  const updateProfile = useCallback(
    (updater) => {
      localVersionRef.current += 1;
      setProfileState((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // ignore quota errors
        }
        broadcastUpdate('profile-updated');
        scheduleCloudPush(next);
        return next;
      });
      setLastSyncedAt(new Date());
    },
    [scheduleCloudPush]
  );

  const uploadResume = useCallback(
    async (file) => {
      localVersionRef.current += 1;
      await saveCustomResumeFile(file);
      const dataUrl = getCloudConfig().enabled ? await fileToDataUrl(file) : undefined;
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      const sizeLabel = sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(2)} MB` : `${sizeKb} KB`;

      let nextSnapshot;
      setProfileState((prev) => {
        nextSnapshot = {
          ...prev,
          links: {
            ...prev.links,
            resumeFileName: file.name,
            hasCustomResume: true,
            customResumeSize: sizeLabel,
          },
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSnapshot));
        } catch {
          // ignore
        }
        return nextSnapshot;
      });
      broadcastUpdate('resume-updated');

      if (getCloudConfig().enabled && nextSnapshot) {
        setCloudStatus('syncing');
        try {
          await pushCloudPortfolio(nextSnapshot, dataUrl);
          setCloudStatus('synced');
          setCloudError('');
        } catch (err) {
          setCloudStatus('error');
          setCloudError(err?.message || 'Cloud résumé upload failed');
        }
      }
      setLastSyncedAt(new Date());
    },
    []
  );

  const resetResume = useCallback(async () => {
    localVersionRef.current += 1;
    await clearCustomResumeFile();
    let nextSnapshot;
    setProfileState((prev) => {
      nextSnapshot = {
        ...prev,
        links: {
          ...prev.links,
          resumeFileName: DEFAULT_PROFILE.links.resumeFileName,
          hasCustomResume: false,
          customResumeSize: '',
        },
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSnapshot));
      } catch {
        // ignore
      }
      return nextSnapshot;
    });
    broadcastUpdate('resume-updated');

    if (getCloudConfig().enabled && nextSnapshot) {
      setCloudStatus('syncing');
      try {
        await pushCloudPortfolio(nextSnapshot, null);
        setCloudStatus('synced');
      } catch (err) {
        setCloudStatus('error');
        setCloudError(err?.message || 'Cloud sync failed');
      }
    }
  }, []);

  const resetAllData = useCallback(async () => {
    localVersionRef.current += 1;
    await clearCustomResumeFile();
    localStorage.removeItem(STORAGE_KEY);
    setProfileState(DEFAULT_PROFILE);
    setLastSyncedAt(new Date());
    broadcastUpdate('resume-updated');

    if (getCloudConfig().enabled) {
      setCloudStatus('syncing');
      try {
        await pushCloudPortfolio(DEFAULT_PROFILE, null);
        setCloudStatus('synced');
      } catch (err) {
        setCloudStatus('error');
        setCloudError(err?.message || 'Cloud reset failed');
      }
    }
  }, []);

  const pushNowToCloud = useCallback(async () => {
    if (!getCloudConfig().enabled) return false;
    if (pushTimerRef.current) {
      clearTimeout(pushTimerRef.current);
      pushTimerRef.current = null;
    }
    pendingPushRef.current = null;
    isEditingRef.current = false;
    setCloudStatus('syncing');
    try {
      let resumeDataUrl;
      if (profile.links?.hasCustomResume) {
        const blob = await loadCustomResumeBlob();
        if (blob) {
          resumeDataUrl = await fileToDataUrl(blob);
        }
      }
      await pushCloudPortfolio(profile, resumeDataUrl);
      setCloudStatus('synced');
      setCloudError('');
      setLastSyncedAt(new Date());
      return true;
    } catch (err) {
      setCloudStatus('error');
      setCloudError(err?.message || 'Cloud sync failed');
      return false;
    }
  }, [profile]);

  const effectiveResumeUrl =
    profile.links.hasCustomResume && customResumeObjectUrl
      ? customResumeObjectUrl
      : profile.links.resumeUrl || DEFAULT_PROFILE.links.resumeUrl;

  const effectiveProfile = {
    ...profile,
    links: {
      ...profile.links,
      resumeUrl: effectiveResumeUrl,
    },
  };

  return {
    profile: effectiveProfile,
    rawProfile: profile,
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
  };
}
