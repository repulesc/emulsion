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
export type Locale = 'en' | 'hu' | 'de' | 'es';
export type LocalizedString = Record<Locale, string>;

export interface FilmStock {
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

  // Quantitative ratings (1–5) for minimalist bars & deterministic matching
  metrics: {
    contrast: Scale5;          // 1 = very low/flat, 5 = high/graphic
    highlightSoftness: Scale5; // 1 = harsh/clips fast, 5 = extremely soft roll-off
    shadowWeight: Scale5;      // 1 = thin/muddy, 5 = deep/dense sculptural blacks
    grainSize: Scale5;         // 1 = virtually grainless, 5 = heavy/chunky
    acutance: Scale5;          // 1 = soft/low clarity, 5 = razor-sharp/crispy
    latitude: Scale5;          // 1 = strict (±0.5 EV), 5 = huge (-1 to +3 EV)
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
