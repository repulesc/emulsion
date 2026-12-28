import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { MAX_COMPARE } from '../config/app';
import { UI_COPY, type Translations } from '../data/i18n';
import {
  getStorageProvider,
  loadLocalStateSync,
  saveLocalStateSync,
  type CloudAuthProvider,
  type CloudUser,
} from '../lib/storage';
import type { Locale } from '../types/film';
import {
  DEFAULT_CAMERA,
  DEFAULT_PREFERENCES,
  type CameraProfile,
  type PersistedAppState,
  type RollEntry,
  type UserPreferences,
} from '../types/user';

interface ToastMessage {
  id: number;
  text: string;
}

interface AppStateContextValue {
  state: PersistedAppState;
  t: Translations;
  toast: ToastMessage | null;
  showToast: (text: string) => void;
  setLocale: (locale: Locale) => void;
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  resetPreferences: () => void;
  updateCamera: (patch: Partial<CameraProfile>) => void;
  clearCamera: () => void;
  toggleCompare: (filmId: string) => void;
  removeCompare: (filmId: string) => void;
  clearCompare: () => void;
  addRoll: (roll: Omit<RollEntry, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateRoll: (id: string, patch: Partial<Omit<RollEntry, 'id' | 'createdAt'>>) => void;
  deleteRoll: (id: string) => void;
  exportBackup: () => void;
  importBackup: (raw: string) => void;
  cloudAvailable: boolean;
  cloudUser: CloudUser | null;
  cloudBusy: boolean;
  signInCloud: (provider: CloudAuthProvider) => Promise<void>;
  signOutCloud: () => Promise<void>;
  syncCloudNow: () => Promise<void>;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `r_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const provider = useMemo(() => getStorageProvider(), []);
  const [state, setState] = useState<PersistedAppState>(() => loadLocalStateSync());
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [cloudUser, setCloudUser] = useState<CloudUser | null>(null);
  const [cloudBusy, setCloudBusy] = useState(false);
  const toastTimer = useRef<number | null>(null);

  const t = UI_COPY[state.locale];

  const showToast = useCallback((text: string) => {
    if (toastTimer.current !== null) {
      window.clearTimeout(toastTimer.current);
    }
    setToast({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
      toastTimer.current = null;
    }, 2400);
  }, []);

  // Immediate local-first persistence
  useEffect(() => {
    saveLocalStateSync(state);
    document.documentElement.lang = state.locale;
  }, [state]);

  // Quietly inspect existing cloud session only if adapter is configured
  useEffect(() => {
    if (!provider.cloudAvailable || !provider.getUser) return;
    let active = true;
    provider.getUser().then((user) => {
      if (active) setCloudUser(user);
    });
    return () => {
      active = false;
    };
  }, [provider]);

  const mutate = useCallback((updater: (prev: PersistedAppState) => PersistedAppState) => {
    setState((prev) => {
      const next = updater(prev);
      return { ...next, updatedAt: new Date().toISOString() };
    });
  }, []);

  const setLocale = useCallback(
    (locale: Locale) => mutate((prev) => ({ ...prev, locale })),
    [mutate],
  );

  const updatePreferences = useCallback(
    (patch: Partial<UserPreferences>) =>
      mutate((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch },
      })),
    [mutate],
  );

  const resetPreferences = useCallback(
    () => mutate((prev) => ({ ...prev, preferences: { ...DEFAULT_PREFERENCES } })),
    [mutate],
  );

  const updateCamera = useCallback(
    (patch: Partial<CameraProfile>) =>
      mutate((prev) => ({
        ...prev,
        camera: { ...prev.camera, ...patch },
      })),
    [mutate],
  );

  const clearCamera = useCallback(
    () => mutate((prev) => ({ ...prev, camera: { ...DEFAULT_CAMERA } })),
    [mutate],
  );

  const toggleCompare = useCallback(
    (filmId: string) => {
      setState((prev) => {
        if (prev.compareIds.includes(filmId)) {
          return {
            ...prev,
            compareIds: prev.compareIds.filter((id) => id !== filmId),
            updatedAt: new Date().toISOString(),
          };
        }
        if (prev.compareIds.length >= MAX_COMPARE) {
          showToast(UI_COPY[prev.locale].catalog.compareMaxReached(MAX_COMPARE));
          return prev;
        }
        return {
          ...prev,
          compareIds: [...prev.compareIds, filmId],
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [showToast],
  );

  const removeCompare = useCallback(
    (filmId: string) =>
      mutate((prev) => ({
        ...prev,
        compareIds: prev.compareIds.filter((id) => id !== filmId),
      })),
    [mutate],
  );

  const clearCompare = useCallback(
    () => mutate((prev) => ({ ...prev, compareIds: [] })),
    [mutate],
  );

  const addRoll = useCallback(
    (roll: Omit<RollEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      mutate((prev) => ({
        ...prev,
        rolls: [
          {
            ...roll,
            id: makeId(),
            createdAt: now,
            updatedAt: now,
          },
          ...prev.rolls,
        ],
      }));
    },
    [mutate],
  );

  const updateRoll = useCallback(
    (id: string, patch: Partial<Omit<RollEntry, 'id' | 'createdAt'>>) => {
      const now = new Date().toISOString();
      mutate((prev) => ({
        ...prev,
        rolls: prev.rolls.map((r) => (r.id === id ? { ...r, ...patch, updatedAt: now } : r)),
      }));
    },
    [mutate],
  );

  const deleteRoll = useCallback(
    (id: string) =>
      mutate((prev) => ({
        ...prev,
        rolls: prev.rolls.filter((r) => r.id !== id),
      })),
    [mutate],
  );

  const exportBackup = useCallback(() => {
    const json = provider.exportJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `emulsion-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(t.profile.exportSuccess);
  }, [provider, state, showToast, t.profile.exportSuccess]);

  const importBackup = useCallback(
    (raw: string) => {
      try {
        const imported = provider.importJson(raw);
        setState({ ...imported, updatedAt: new Date().toISOString() });
        showToast(t.profile.importSuccess);
      } catch {
        showToast(t.profile.importError);
      }
    },
    [provider, showToast, t.profile.importSuccess, t.profile.importError],
  );

  const signInCloud = useCallback(
    async (authProvider: CloudAuthProvider) => {
      if (!provider.signIn) return;
      setCloudBusy(true);
      try {
        await provider.signIn(authProvider);
      } catch {
        showToast(t.profile.syncError);
      } finally {
        setCloudBusy(false);
      }
    },
    [provider, showToast, t.profile.syncError],
  );

  const signOutCloud = useCallback(async () => {
    if (!provider.signOut) return;
    setCloudBusy(true);
    try {
      await provider.signOut();
      setCloudUser(null);
    } finally {
      setCloudBusy(false);
    }
  }, [provider]);

  const syncCloudNow = useCallback(async () => {
    if (!provider.pullCloud || !provider.pushCloud) return;
    setCloudBusy(true);
    try {
      const remote = await provider.pullCloud();
      if (remote && remote.updatedAt > state.updatedAt) {
        setState(remote);
      } else {
        await provider.pushCloud(state);
      }
      showToast(t.profile.syncSuccess);
    } catch {
      showToast(t.profile.syncError);
    } finally {
      setCloudBusy(false);
    }
  }, [provider, state, showToast, t.profile.syncSuccess, t.profile.syncError]);

  const value = useMemo<AppStateContextValue>(
    () => ({
      state,
      t,
      toast,
      showToast,
      setLocale,
      updatePreferences,
      resetPreferences,
      updateCamera,
      clearCamera,
      toggleCompare,
      removeCompare,
      clearCompare,
      addRoll,
      updateRoll,
      deleteRoll,
      exportBackup,
      importBackup,
      cloudAvailable: provider.cloudAvailable,
      cloudUser,
      cloudBusy,
      signInCloud,
      signOutCloud,
      syncCloudNow,
    }),
    [
      state,
      t,
      toast,
      showToast,
      setLocale,
      updatePreferences,
      resetPreferences,
      updateCamera,
      clearCamera,
      toggleCompare,
      removeCompare,
      clearCompare,
      addRoll,
      updateRoll,
      deleteRoll,
      exportBackup,
      importBackup,
      provider.cloudAvailable,
      cloudUser,
      cloudBusy,
      signInCloud,
      signOutCloud,
      syncCloudNow,
    ],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used within AppStateProvider');
  return ctx;
}
