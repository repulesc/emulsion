export type FilmCategory = 'bw' | 'color_neg' | 'slide' | 'cinema';
export type FilmProcess = 'BW' | 'C-41' | 'E-6' | 'ECN-2';
export type EmulsionType =
  | 'classic_cubic'
  | 'tabular_tgrain'
  | 'chromogenic'
  | 'cinema_bw'
  | 'cinema_color'
  | 'slide_reversal'
  | 'ortho'
  | 'extended_red'
  | 'experimental';

export type Scale5 = 1 | 2 | 3 | 4 | 5;
export type Scale10 = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;
export type BaseMaterial = 'acetate' | 'polyester' | 'estar';
export type CoatingTier =
  | 'flagship'
  | 'standard'
  | 'economy'
  | 'cinema'
  | 'specialty'
  | 'experimental';

export type Locale = 'en' | 'hu' | 'de' | 'es';
export type LocalizedString = Record<Locale, string>;

export interface FilmMetrics10 {
  contrast: Scale10;          // 1 = ultra-flat, 10 = graphic high contrast
  midtoneContrast: Scale10;   // 1 = veiled/soft midtones, 10 = punchy biting separation
  highlightSoftness: Scale10; // 1 = clips sharply, 10 = extremely soft roll-off
  shadowWeight: Scale10;      // 1 = thin/open, 10 = deep dense sculptural blacks
  grainSize: Scale10;         // 1 = virtually grainless, 10 = heavy/chunky
  acutance: Scale10;          // 1 = soft/low clarity, 10 = razor-sharp/crispy
  latitude: Scale10;          // 1 = strict (±0.5 EV), 10 = huge (-2 to +4 EV)
}

export interface FilmDatasheet {
  trueIso: string;              // e.g. 'EI 400', 'EI 320–400', 'EI ~1000 (box 3200)'
  trueIsoValue: number;         // numeric midpoint for deterministic compare
  latitudeEv: string;           // e.g. '−2 / +4 EV', '±0.5 EV'
  pushMaxStops: number;         // 0 | 0.5 | 1 | 1.5 | 2 | 3
  pushMaxLabel: string;         // e.g. '+3 EV (3200)', '+2 EV (1600)', 'Box only'
  reciprocity: string;          // e.g. 'p = 1.31 (>1 s)', 'No adj ≤120 s', 'Steep >1 s'
  reciprocityRank: 1 | 2 | 3 | 4; // 1=steep >1s, 2=moderate >1s, 3=good ≤4-10s, 4=elite ≤60-128s
  baseMaterial: BaseMaterial;
  baseNote?: string;            // optional published thickness/trait, e.g. '0.10 mm clear PET'
  publishedGrain?: string;      // ONLY real manufacturer-published RMS or PGI
  publishedResolution?: string; // ONLY real manufacturer-published lp/mm
}

export interface FilmLineage {
  manufacturer: string;         // Actual coating factory / maker
  familyId?: string;            // Shared factory/lineup family ID
  rebadgeGroupId?: string;      // Set ONLY for near-identical rebadges / same-base twins
  coatingTier: CoatingTier;
  siblingIds?: string[];        // Valid film IDs in FILM_STOCKS
  note?: LocalizedString;       // Concise localized counter guidance
}

export interface FilmCalibration {
  metrics: FilmMetrics10;
  datasheet: FilmDatasheet;
  lineage: FilmLineage;
}

export interface RawFilmStock {
  id: string;
  brand: string;
  name: string;
  aliases?: string[]; // e.g., ['5222', 'Budachrome Mono', 'Cinestill BwXX']
  category: FilmCategory;
  process: FilmProcess;
  iso: number;
  formats: ('35mm' | '120')[];
  emulsionType: EmulsionType;
  priceTier: 1 | 2 | 3; // € / €€ / €€€

  // Legacy coarse ratings kept in raw prose files; overridden by calibration.ts
  metrics: {
    contrast: Scale5;
    highlightSoftness: Scale5;
    shadowWeight: Scale5;
    grainSize: Scale5;
    acutance: Scale5;
    latitude: Scale5;
  };

  // Structured tags for deterministic Pro/Con engine
  tags: {
    isLoFi: boolean;
    isClinical: boolean;
    isOrganic: boolean;
    hasRemjet: boolean;
    noDxCodeCommon: boolean;
    polyesterLightPiping: boolean;
    goodPushability: boolean;
  };

  // Localized editorial content (concise, factual, zero fluff)
  content: {
    oneLiner: LocalizedString;
    highlightsNote: LocalizedString;
    shadowsNote: LocalizedString;
    grainClarityNote: LocalizedString;
    colorOrToneSignature: LocalizedString;
    consensusVibe: LocalizedString;
    deepDive: {
      emulsionDetail: LocalizedString;
      spectralSensitivity: LocalizedString;
      halation: LocalizedString;
      pushPullNote: LocalizedString;
      reciprocity: LocalizedString;
      quirksAndTips: LocalizedString;
    };
  };
}

export interface FilmStock extends Omit<RawFilmStock, 'metrics'> {
  metrics: FilmMetrics10;
  datasheet: FilmDatasheet;
  lineage: FilmLineage;
}
