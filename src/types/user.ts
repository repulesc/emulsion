import type { Locale } from './film';

export type ContrastPref = 'low' | 'balanced' | 'high';
export type HighlightsPref = 'soft' | 'crisp';
export type ShadowsPref = 'deep' | 'open';
export type TexturePref = 'organic' | 'fine_crisp' | 'raw_gritty';
export type QualityFloorPref = 'reliable_only' | 'open_experimental';
export type LightingPref = 'mixed' | 'bright_daylight' | 'low_light';

export interface UserPreferences {
  contrast: ContrastPref | null;
  highlights: HighlightsPref | null;
  shadows: ShadowsPref | null;
  texture: TexturePref | null;
  qualityFloor: QualityFloorPref | null;
  lighting: LightingPref | null;
}

export type MaxShutterOption = 500 | 1000 | 2000 | 4000 | 8000;
export type FastestApertureOption = 1.4 | 1.7 | 2 | 2.8 | 3.5;
export type IsoSettingOption = 'manual' | 'dx_auto';

export interface CameraProfile {
  name: string;
  maxShutter: MaxShutterOption | null;
  fastestAperture: FastestApertureOption | null;
  isoSetting: IsoSettingOption | null;
}

export type RollStatus = 'in_camera' | 'stash' | 'finished';
export type RollVerdict = 'favorite' | 'neutral' | 'skip';

export interface RollEntry {
  id: string;
  filmId: string;
  status: RollStatus;
  whereBought?: string;
  ratedIso: number;
  verdict?: RollVerdict;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PersistedAppState {
  version: 1;
  locale: Locale;
  preferences: UserPreferences;
  camera: CameraProfile;
  compareIds: string[];
  rolls: RollEntry[];
  updatedAt: string;
}

export const DEFAULT_PREFERENCES: UserPreferences = {
  contrast: null,
  highlights: null,
  shadows: null,
  texture: null,
  qualityFloor: null,
  lighting: null,
};

export const DEFAULT_CAMERA: CameraProfile = {
  name: '',
  maxShutter: null,
  fastestAperture: null,
  isoSetting: null,
};

export function createInitialState(): PersistedAppState {
  return {
    version: 1,
    locale: 'en',
    preferences: { ...DEFAULT_PREFERENCES },
    camera: { ...DEFAULT_CAMERA },
    compareIds: [],
    rolls: [],
    updatedAt: new Date().toISOString(),
  };
}
