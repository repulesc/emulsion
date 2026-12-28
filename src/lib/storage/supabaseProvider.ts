import type { PersistedAppState } from '../../types/user';
import { createLocalProvider, validatePersistedState } from './localProvider';
import type { CloudAuthProvider, CloudUser, StorageProvider } from './types';

const SESSION_KEY = 'emulsion_supabase_session_v1';

interface SupabaseSession {
  access_token: string;
  user: {
    id: string;
    email?: string;
  };
}

function readConfig(): { url: string; anonKey: string } | null {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return null;
  return { url: url.replace(/\/+$/, ''), anonKey };
}

function consumeHashSession(): SupabaseSession | null {
  if (typeof window === 'undefined' || !window.location.hash.includes('access_token=')) {
    return null;
  }
  const params = new URLSearchParams(window.location.hash.slice(1));
  const accessToken = params.get('access_token');
  if (!accessToken) return null;

  const session: SupabaseSession = {
    access_token: accessToken,
    user: { id: '', email: undefined },
  };
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  } catch {
    // ignore
  }
  return session;
}

function loadSession(): SupabaseSession | null {
  const fromHash = consumeHashSession();
  if (fromHash) return fromHash;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SupabaseSession;
    return parsed?.access_token ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * Ready-to-wire Supabase Auth + PostgREST storage adapter.
 * Uses zero extra third-party SDK weight; activates automatically when
 * VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are configured.
 */
export function createSupabaseProvider(): StorageProvider {
  const local = createLocalProvider();
  const cfg = readConfig();

  if (!cfg) {
    return local;
  }

  async function fetchAuthUser(): Promise<CloudUser | null> {
    if (!cfg) return null;
    const session = loadSession();
    if (!session) return null;

    const res = await fetch(`${cfg.url}/auth/v1/user`, {
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${session.access_token}`,
      },
    });
    if (!res.ok) {
      window.localStorage.removeItem(SESSION_KEY);
      return null;
    }
    const data = (await res.json()) as { id?: string; email?: string };
    if (!data.id) return null;
    const updated: SupabaseSession = {
      access_token: session.access_token,
      user: { id: data.id, email: data.email },
    };
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    return { id: data.id, email: data.email ?? data.id };
  }

  return {
    id: 'supabase',
    cloudAvailable: true,
    load: local.load,
    save: local.save,
    exportJson: local.exportJson,
    importJson: local.importJson,

    async getUser() {
      try {
        return await fetchAuthUser();
      } catch {
        return null;
      }
    },

    async signIn(provider: CloudAuthProvider) {
      const redirectTo = encodeURIComponent(window.location.href.split('#')[0]);
      window.location.assign(
        `${cfg.url}/auth/v1/authorize?provider=${provider}&redirect_to=${redirectTo}`,
      );
    },

    async signOut() {
      const session = loadSession();
      window.localStorage.removeItem(SESSION_KEY);
      if (!session) return;
      try {
        await fetch(`${cfg.url}/auth/v1/logout`, {
          method: 'POST',
          headers: {
            apikey: cfg.anonKey,
            Authorization: `Bearer ${session.access_token}`,
          },
        });
      } catch {
        // Ignore offline sign-out errors
      }
    },

    async pullCloud(): Promise<PersistedAppState | null> {
      const session = loadSession();
      const user = await fetchAuthUser();
      if (!session || !user) return null;

      const res = await fetch(
        `${cfg.url}/rest/v1/user_app_state?user_id=eq.${encodeURIComponent(user.id)}&select=state,updated_at&limit=1`,
        {
          headers: {
            apikey: cfg.anonKey,
            Authorization: `Bearer ${session.access_token}`,
          },
        },
      );
      if (!res.ok) throw new Error('Cloud fetch failed');
      const rows = (await res.json()) as Array<{ state?: unknown }>;
      if (!rows.length || !rows[0].state) return null;
      return validatePersistedState(rows[0].state);
    },

    async pushCloud(state: PersistedAppState): Promise<void> {
      const session = loadSession();
      const user = await fetchAuthUser();
      if (!session || !user) throw new Error('Not signed in');

      const res = await fetch(`${cfg.url}/rest/v1/user_app_state?on_conflict=user_id`, {
        method: 'POST',
        headers: {
          apikey: cfg.anonKey,
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
          Prefer: 'resolution=merge-duplicates,return=minimal',
        },
        body: JSON.stringify({
          user_id: user.id,
          state,
          updated_at: state.updatedAt,
        }),
      });
      if (!res.ok) throw new Error('Cloud upsert failed');
    },
  };
}
