import { MAX_COMPARE, SCHEMA_VERSION, STORAGE_KEY } from '../../config/app';
import type { Locale } from '../../types/film';
import {
  DEFAULT_CAMERA,
  DEFAULT_PREFERENCES,
  createInitialState,
  type PersistedAppState,
  type RollEntry,
  type RollStatus,
  type RollVerdict,
} from '../../types/user';
import type { StorageProvider } from './types';

const VALID_LOCALES: Locale[] = ['en', 'hu', 'de', 'es'];
const VALID_STATUS: RollStatus[] = ['in_camera', 'stash', 'finished'];
const VALID_VERDICT: RollVerdict[] = ['favorite', 'neutral', 'skip'];

function sanitizeRoll(raw: unknown): RollEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== 'string' || typeof r.filmId !== 'string') return null;
  const status = VALID_STATUS.includes(r.status as RollStatus)
    ? (r.status as RollStatus)
    : 'stash';
  const verdict = VALID_VERDICT.includes(r.verdict as RollVerdict)
    ? (r.verdict as RollVerdict)
    : undefined;
  const ratedIso =
    typeof r.ratedIso === 'number' && Number.isFinite(r.ratedIso) && r.ratedIso > 0
      ? Math.round(r.ratedIso)
      : 400;

  return {
    id: r.id,
    filmId: r.filmId,
    status,
    whereBought: typeof r.whereBought === 'string' ? r.whereBought.slice(0, 80) : undefined,
    ratedIso,
    verdict,
    note: typeof r.note === 'string' ? r.note.slice(0, 140) : undefined,
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString(),
    updatedAt: typeof r.updatedAt === 'string' ? r.updatedAt : new Date().toISOString(),
  };
}

export function validatePersistedState(raw: unknown): PersistedAppState {
  if (!raw || typeof raw !== 'object') {
    throw new Error('Backup must be a JSON object.');
  }
  const obj = raw as Record<string, unknown>;
  const locale = VALID_LOCALES.includes(obj.locale as Locale) ? (obj.locale as Locale) : 'en';

  const prefsObj =
    obj.preferences && typeof obj.preferences === 'object'
      ? (obj.preferences as Record<string, unknown>)
      : {};

  const camObj =
    obj.camera && typeof obj.camera === 'object'
      ? (obj.camera as Record<string, unknown>)
      : {};

  const allowedShutters = [500, 1000, 2000, 4000, 8000];
  const allowedApertures = [1.4, 1.7, 2, 2.8, 3.5];

  const compareIds = Array.isArray(obj.compareIds)
    ? obj.compareIds.filter((id): id is string => typeof id === 'string').slice(0, MAX_COMPARE)
    : [];

  const rolls = Array.isArray(obj.rolls)
    ? obj.rolls.map(sanitizeRoll).filter((r): r is RollEntry => r !== null)
    : [];

  return {
    version: SCHEMA_VERSION,
    locale,
    preferences: {
      contrast: ['low', 'balanced', 'high'].includes(String(prefsObj.contrast))
        ? (prefsObj.contrast as PersistedAppState['preferences']['contrast'])
        : DEFAULT_PREFERENCES.contrast,
      highlights: ['soft', 'crisp'].includes(String(prefsObj.highlights))
        ? (prefsObj.highlights as PersistedAppState['preferences']['highlights'])
        : DEFAULT_PREFERENCES.highlights,
      shadows: ['deep', 'open'].includes(String(prefsObj.shadows))
        ? (prefsObj.shadows as PersistedAppState['preferences']['shadows'])
        : DEFAULT_PREFERENCES.shadows,
      texture: ['organic', 'fine_crisp', 'raw_gritty'].includes(String(prefsObj.texture))
        ? (prefsObj.texture as PersistedAppState['preferences']['texture'])
        : DEFAULT_PREFERENCES.texture,
      qualityFloor: ['reliable_only', 'open_experimental'].includes(String(prefsObj.qualityFloor))
        ? (prefsObj.qualityFloor as PersistedAppState['preferences']['qualityFloor'])
        : DEFAULT_PREFERENCES.qualityFloor,
      lighting: ['mixed', 'bright_daylight', 'low_light'].includes(String(prefsObj.lighting))
        ? (prefsObj.lighting as PersistedAppState['preferences']['lighting'])
        : DEFAULT_PREFERENCES.lighting,
    },
    camera: {
      name: typeof camObj.name === 'string' ? camObj.name.slice(0, 60) : DEFAULT_CAMERA.name,
      maxShutter: allowedShutters.includes(Number(camObj.maxShutter))
        ? (Number(camObj.maxShutter) as PersistedAppState['camera']['maxShutter'])
        : null,
      fastestAperture: allowedApertures.includes(Number(camObj.fastestAperture))
        ? (Number(camObj.fastestAperture) as PersistedAppState['camera']['fastestAperture'])
        : null,
      isoSetting: ['manual', 'dx_auto'].includes(String(camObj.isoSetting))
        ? (camObj.isoSetting as PersistedAppState['camera']['isoSetting'])
        : null,
    },
    compareIds,
    rolls,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : new Date().toISOString(),
  };
}

export function loadLocalStateSync(): PersistedAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    return validatePersistedState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

export function saveLocalStateSync(state: PersistedAppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function createLocalProvider(): StorageProvider {
  return {
    id: 'local',
    cloudAvailable: false,
    async load() {
      return loadLocalStateSync();
    },
    async save(state) {
      saveLocalStateSync(state);
    },
    exportJson(state) {
      return JSON.stringify(state, null, 2);
    },
    importJson(raw) {
      const parsed: unknown = JSON.parse(raw);
      return validatePersistedState(parsed);
    },
  };
}
