import { createSupabaseProvider } from './supabaseProvider';
import type { StorageProvider } from './types';

let cachedProvider: StorageProvider | null = null;

export function getStorageProvider(): StorageProvider {
  if (!cachedProvider) {
    cachedProvider = createSupabaseProvider();
  }
  return cachedProvider;
}

export * from './types';
export { loadLocalStateSync, saveLocalStateSync, validatePersistedState } from './localProvider';
