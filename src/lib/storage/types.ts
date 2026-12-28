import type { PersistedAppState } from '../../types/user';

export type CloudAuthProvider = 'google' | 'apple';

export interface CloudUser {
  id: string;
  email: string;
}

export interface StorageProvider {
  readonly id: 'local' | 'supabase';
  load(): Promise<PersistedAppState>;
  save(state: PersistedAppState): Promise<void>;
  exportJson(state: PersistedAppState): string;
  importJson(raw: string): PersistedAppState;
  readonly cloudAvailable: boolean;
  getUser?(): Promise<CloudUser | null>;
  signIn?(provider: CloudAuthProvider): Promise<void>;
  signOut?(): Promise<void>;
  pullCloud?(): Promise<PersistedAppState | null>;
  pushCloud?(state: PersistedAppState): Promise<void>;
}
