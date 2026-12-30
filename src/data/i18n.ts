import type {
  BaseMaterial,
  CoatingTier,
  EmulsionType,
  FilmCategory,
  Locale,
  Scale10,
} from '../types/film';

export function scale10Label(
  labels: [string, string, string, string, string],
  value: Scale10,
): string {
  return labels[Math.min(4, Math.max(0, Math.floor((value - 1) / 2)))];
}

export interface Translations {
  nav: {
    catalog: string;
    profile: string;
    rolls: string;
  };
  catalog: {
    searchPlaceholder: string;
    clearSearch: string;
    filterAll: string;
    filterBw: string;
    filterColorNeg: string;
    filterSlide: string;
    filterCinema: string;
    isoPill: string;
    isoAny: string;
    bestMatch: string;
    bestMatchHint: string;
    resultsCount: (n: number) => string;
    noResults: string;
    resetFilters: string;
    addCompare: string;
    removeCompare: string;
    compareMaxReached: (max: number) => string;
    compareTrayAction: (n: number) => string;
    clearTray: string;
    matchStrong: string;
    matchMixed: string;
    matchCaution: string;
  };
  compare: {
    title: string;
    subtitle: (n: number) => string;
    close: string;
    needOneMore: string;
    keyDifferencesTitle: string;
    lineageTitle: string;
    rebadgeTag: string;
    sameFactoryTag: string;
    rowProfileFit: string;
    rowCameraPhysics: string;
    rowEmulsionProcess: string;
    rowDatasheet: string;
    rowContrast: string;
    rowHighlights: string;
    rowShadows: string;
    rowGrainAcutance: string;
    rowLatitude: string;
    rowSignature: string;
    rowConsensus: string;
    rowYourNote: string;
    macroContrastLabel: string;
    midtoneLabel: string;
    highlightRollOffLabel: string;
    specTrueIso: string;
    specLatitude: string;
    specPush: string;
    specReciprocity: string;
    specLabGrain: string;
    specResolution: string;
    specBase: string;
    baselineNote: string;
    noPrefsSet: string;
    noCameraSet: string;
    tapHeaderHint: string;
    prosLabel: string;
    consLabel: string;
  };
  detail: {
    formats: string;
    priceTier: string;
    compareBtn: string;
    comparedBtn: string;
    logRollBtn: string;
    fitTitle: string;
    cameraCheckTitle: string;
    datasheetTitle: string;
    specTrueIso: string;
    specLatitudeEv: string;
    specPushCeiling: string;
    specReciprocity: string;
    specBase: string;
    specPublishedGrain: string;
    specResolution: string;
    lineageTitle: string;
    siblingsLabel: string;
    baselineNote: string;
    assessmentTitle: string;
    metricContrast: string;
    metricMidtoneContrast: string;
    metricHighlightSoftness: string;
    metricGrain: string;
    metricAcutance: string;
    metricShadowWeight: string;
    metricLatitude: string;
    highlightsLabel: string;
    shadowsLabel: string;
    grainClarityLabel: string;
    signatureLabel: string;
    consensusTitle: string;
    deepDiveTitle: string;
    deepEmulsion: string;
    deepSpectral: string;
    deepHalation: string;
    deepPushPull: string;
    deepReciprocity: string;
    deepQuirks: string;
    standardChemistry: string;
    remjetBadge: string;
    lightPipingBadge: string;
    noDxBadge: string;
    close: string;
    aliases: string;
  };
  scaleLabels: {
    contrast: [string, string, string, string, string];
    midtoneContrast: [string, string, string, string, string];
    highlightSoftness: [string, string, string, string, string];
    grain: [string, string, string, string, string];
    acutance: [string, string, string, string, string];
    shadowWeight: [string, string, string, string, string];
    latitude: [string, string, string, string, string];
  };
  baseMaterials: Record<BaseMaterial, string>;
  coatingTiers: Record<CoatingTier, string>;
  emulsionLabels: Record<EmulsionType, string>;
  categoryLabels: Record<FilmCategory, string>;
  profile: {
    title: string;
    subtitle: string;
    prefsTitle: string;
    prefsNote: string;
    resetPrefs: string;
    groupContrast: string;
    contrastLow: string;
    contrastBalanced: string;
    contrastHigh: string;
    groupHighlights: string;
    highlightsSoft: string;
    highlightsCrisp: string;
    groupShadows: string;
    shadowsDeep: string;
    shadowsOpen: string;
    groupTexture: string;
    textureOrganic: string;
    textureFineCrisp: string;
    textureRawGritty: string;
    groupQuality: string;
    qualityReliable: string;
    qualityExperimental: string;
    groupLighting: string;
    lightingMixed: string;
    lightingDaylight: string;
    lightingLowLight: string;
    cameraTitle: string;
    cameraNote: string;
    cameraNameLabel: string;
    cameraNamePlaceholder: string;
    maxShutterLabel: string;
    fastestApertureLabel: string;
    isoSettingLabel: string;
    isoManual: string;
    isoDxAuto: string;
    clearCamera: string;
    languageTitle: string;
    backupTitle: string;
    backupNote: string;
    exportJson: string;
    importJson: string;
    exportSuccess: string;
    importSuccess: string;
    importError: string;
    syncTitle: string;
    syncNotConfigured: string;
    syncSignedOut: string;
    syncSignedInAs: (email: string) => string;
    signInGoogle: string;
    signInApple: string;
    syncNow: string;
    signOut: string;
    syncSuccess: string;
    syncError: string;
  };
  rolls: {
    title: string;
    subtitle: string;
    addRoll: string;
    filterAll: string;
    statusInCamera: string;
    statusStash: string;
    statusFinished: string;
    emptyTitle: string;
    emptyBody: string;
    modalTitleAdd: string;
    modalTitleEdit: string;
    filmLabel: string;
    pickFilmPlaceholder: string;
    statusLabel: string;
    whereBoughtLabel: string;
    whereBoughtPlaceholder: string;
    ratedIsoLabel: string;
    verdictLabel: string;
    verdictFavorite: string;
    verdictNeutral: string;
    verdictSkip: string;
    noteLabel: string;
    notePlaceholder: string;
    save: string;
    delete: string;
    cancel: string;
    recallPrefix: string;
    previouslyShot: string;
    isoAt: (iso: number) => string;
    confirmDelete: string;
  };
  glossary: {
    title: string;
    close: string;
  };
}

export const UI_COPY: Record<Locale, Translations> = {
  en: {
    nav: {
      catalog: 'Catalog',
      profile: 'Profile',
      rolls: 'Rolls',
    },
    catalog: {
      searchPlaceholder: 'Search film, ISO, process, alias (5222)…',
      clearSearch: 'Clear search',
      filterAll: 'All',
      filterBw: 'B&W',
      filterColorNeg: 'Color Neg',
      filterSlide: 'Slide',
      filterCinema: 'Cinema',
      isoPill: 'ISO',
      isoAny: 'Any',
      bestMatch: 'Best Match',
      bestMatchHint: 'Set preferences in Profile to sort by fit',
      resultsCount: (n) => `${n} ${n === 1 ? 'stock' : 'stocks'}`,
      noResults: 'No stocks match your current filters.',
      resetFilters: 'Reset filters',
      addCompare: 'Add to compare',
      removeCompare: 'Remove from compare',
      compareMaxReached: (max) => `Compare tray holds up to ${max} stocks.`,
      compareTrayAction: (n) => `Compare (${n})`,
      clearTray: 'Clear',
      matchStrong: 'Strong fit',
      matchMixed: 'Partial fit',
      matchCaution: 'Check trade-offs',
    },
    compare: {
      title: 'Compare Stocks',
      subtitle: (n) => `${n} selected`,
      close: 'Close',
      needOneMore: 'Add at least one more stock to compare side by side.',
      keyDifferencesTitle: 'Key Differences',
      lineageTitle: 'Factory & Lineage',
      rebadgeTag: 'Rebadge / Same Coat',
      sameFactoryTag: 'Same Factory',
      rowProfileFit: 'Profile Fit',
      rowCameraPhysics: 'Camera Check',
      rowEmulsionProcess: 'Emulsion & Process',
      rowDatasheet: 'Datasheet',
      rowContrast: 'Contrast',
      rowHighlights: 'Highlights',
      rowShadows: 'Shadows & Blacks',
      rowGrainAcutance: 'Grain & Acutance',
      rowLatitude: 'Latitude',
      rowSignature: 'Color / Tone',
      rowConsensus: 'Consensus',
      rowYourNote: 'Your Note',
      macroContrastLabel: 'Macro Contrast',
      midtoneLabel: 'Midtone Sep.',
      highlightRollOffLabel: 'Highlight Roll-Off',
      specTrueIso: 'True EI',
      specLatitude: 'Latitude',
      specPush: 'Push Max',
      specReciprocity: 'Reciprocity',
      specLabGrain: 'Lab Grain',
      specResolution: 'Res.',
      specBase: 'Base',
      baselineNote: '10-step ratings reflect a box-speed, standard-lab baseline. Blank RMS/PGI/lp/mm means not published by the manufacturer.',
      noPrefsSet: 'No preferences set.',
      noCameraSet: 'No camera set.',
      tapHeaderHint: 'Tap a film header for full specs.',
      prosLabel: 'Pros',
      consLabel: 'Cons',
    },
    detail: {
      formats: 'Formats',
      priceTier: 'Price',
      compareBtn: '+ Compare',
      comparedBtn: 'In Compare',
      logRollBtn: '+ Log Roll',
      fitTitle: 'Fit for Your Profile',
      cameraCheckTitle: 'Your Camera Check',
      datasheetTitle: 'Datasheet Specs',
      specTrueIso: 'True EI',
      specLatitudeEv: 'Latitude EV',
      specPushCeiling: 'Clean Push',
      specReciprocity: 'Reciprocity',
      specBase: 'Film Base',
      specPublishedGrain: 'Published Grain',
      specResolution: 'Resolution',
      lineageTitle: 'Factory & Lineage',
      siblingsLabel: 'Related / Siblings',
      baselineNote: 'Relative 10-step ratings assume box speed and standard lab processing.',
      assessmentTitle: 'Core Assessment',
      metricContrast: 'Contrast',
      metricMidtoneContrast: 'Midtone Sep.',
      metricHighlightSoftness: 'Highlight Roll-Off',
      metricGrain: 'Grain',
      metricAcutance: 'Acutance',
      metricShadowWeight: 'Shadow Weight',
      metricLatitude: 'Latitude',
      highlightsLabel: 'Highlights',
      shadowsLabel: 'Shadows & Blacks',
      grainClarityLabel: 'Grain & Acutance',
      signatureLabel: 'Color / Tone Signature',
      consensusTitle: 'Contemporary Consensus',
      deepDiveTitle: 'Technical Deep Dive',
      deepEmulsion: 'Emulsion Architecture',
      deepSpectral: 'Spectral Sensitivity',
      deepHalation: 'Halation & Anti-Halation',
      deepPushPull: 'Push / Pull Tolerance',
      deepReciprocity: 'Reciprocity',
      deepQuirks: 'Handling & Lab Quirks',
      standardChemistry: 'Standard Process',
      remjetBadge: 'Remjet',
      lightPipingBadge: 'Load in shade',
      noDxBadge: 'No DX Code',
      close: 'Close',
      aliases: 'Also known as',
    },
    scaleLabels: {
      contrast: ['Very Low', 'Controlled', 'Balanced', 'Punchy', 'High / Graphic'],
      midtoneContrast: ['Veiled', 'Soft', 'Balanced', 'Defined', 'Biting'],
      highlightSoftness: ['Clips Fast', 'Brisk', 'Moderate', 'Soft', 'Ultra-Soft'],
      grain: ['Very Fine', 'Fine', 'Moderate', 'Pronounced', 'Heavy'],
      acutance: ['Soft', 'Smooth', 'Defined', 'Crisp', 'Razor Sharp'],
      shadowWeight: ['Thin', 'Open', 'Balanced', 'Deep', 'Dense Dmax'],
      latitude: ['Strict', 'Narrow', 'Moderate', 'Wide', 'Huge'],
    },
    baseMaterials: {
      acetate: 'Acetate',
      polyester: 'Polyester (PET)',
      estar: 'ESTAR (PET)',
    },
    coatingTiers: {
      flagship: 'Flagship',
      standard: 'Standard',
      economy: 'Economy',
      cinema: 'Cinema',
      specialty: 'Specialty',
      experimental: 'Experimental',
    },
    emulsionLabels: {
      classic_cubic: 'Cubic Grain B&W',
      tabular_tgrain: 'T-Grain B&W',
      chromogenic: 'Chromogenic (C-41)',
      cinema_bw: 'Cinema B&W',
      cinema_color: 'Cinema Color Neg',
      slide_reversal: 'Color Reversal Slide',
      ortho: 'Orthochromatic B&W',
      extended_red: 'Extended Red B&W',
      experimental: 'Experimental Color Neg',
    },
    categoryLabels: {
      bw: 'B&W',
      color_neg: 'Color Neg',
      slide: 'Slide',
      cinema: 'Cinema',
    },
    profile: {
      title: 'Profile',
      subtitle: 'Optional tuning. All specs remain visible.',
      prefsTitle: 'Taste & Technical Preferences',
      prefsNote: 'Select any chips to surface deterministic + / − trade-offs.',
      resetPrefs: 'Reset Preferences',
      groupContrast: 'Contrast',
      contrastLow: 'Low / Controlled',
      contrastBalanced: 'Balanced',
      contrastHigh: 'High / Punchy',
      groupHighlights: 'Highlights',
      highlightsSoft: 'Soft / Protected',
      highlightsCrisp: 'Crisp / Bright',
      groupShadows: 'Shadows',
      shadowsDeep: 'Deep / Heavy Blacks',
      shadowsOpen: 'Open / Detailed',
      groupTexture: 'Texture / Acutance',
      textureOrganic: 'Organic / Lower Clarity',
      textureFineCrisp: 'Fine & Crisp',
      textureRawGritty: 'Raw / Gritty',
      groupQuality: 'Quality Floor',
      qualityReliable: 'No Lo-Fi / Reliable Only',
      qualityExperimental: 'Open to Experimental',
      groupLighting: 'Primary Lighting',
      lightingMixed: 'Mixed (Indoor + Outdoor)',
      lightingDaylight: 'Bright Daylight',
      lightingLowLight: 'Low Light / Night',
      cameraTitle: 'Camera Physics Profile',
      cameraNote: 'Only parameters that physically affect film choice.',
      cameraNameLabel: 'Camera Name (optional)',
      cameraNamePlaceholder: 'e.g. Konica T3',
      maxShutterLabel: 'Max Shutter Speed',
      fastestApertureLabel: 'Fastest Lens Aperture',
      isoSettingLabel: 'ISO Setting',
      isoManual: 'Manual ISO dial',
      isoDxAuto: 'DX-code Auto only',
      clearCamera: 'Clear Camera',
      languageTitle: 'Language',
      backupTitle: 'Backup & Portability',
      backupNote: 'Saved on this device. Export JSON anytime for a zero-account backup.',
      exportJson: 'Export JSON',
      importJson: 'Import JSON',
      exportSuccess: 'Backup file downloaded.',
      importSuccess: 'Backup restored.',
      importError: 'Invalid backup JSON file.',
      syncTitle: 'Optional Cloud Sync',
      syncNotConfigured: 'Local-only mode. No account required to use any feature.',
      syncSignedOut: 'Optional sign-in to sync preferences and rolls across devices.',
      syncSignedInAs: (email) => `Signed in as ${email}`,
      signInGoogle: 'Continue with Google',
      signInApple: 'Continue with Apple',
      syncNow: 'Sync Now',
      signOut: 'Sign Out',
      syncSuccess: 'Synced.',
      syncError: 'Sync failed. Local data is safe.',
    },
    rolls: {
      title: 'Rolls',
      subtitle: 'Lightweight roll-level log.',
      addRoll: 'Add Roll',
      filterAll: 'All',
      statusInCamera: 'In Camera',
      statusStash: 'Bought / Stash',
      statusFinished: 'Finished',
      emptyTitle: 'No rolls logged yet.',
      emptyBody: 'Log a bought, loaded, or finished roll to trigger recall notes in Catalog.',
      modalTitleAdd: 'Log Roll',
      modalTitleEdit: 'Edit Roll',
      filmLabel: 'Film Stock',
      pickFilmPlaceholder: 'Search or pick a film…',
      statusLabel: 'Status',
      whereBoughtLabel: 'Where bought (optional)',
      whereBoughtPlaceholder: 'e.g. Budapest shop',
      ratedIsoLabel: 'Rated ISO',
      verdictLabel: 'Verdict (optional)',
      verdictFavorite: 'Favorite',
      verdictNeutral: 'Neutral',
      verdictSkip: 'Skip',
      noteLabel: '1-line note (optional)',
      notePlaceholder: 'e.g. Too harsh highlights',
      save: 'Save Roll',
      delete: 'Delete',
      cancel: 'Cancel',
      recallPrefix: 'Your note:',
      previouslyShot: 'Previously shot',
      isoAt: (iso) => `EI ${iso}`,
      confirmDelete: 'Remove this roll entry?',
    },
    glossary: {
      title: 'Glossary',
      close: 'Dismiss',
    },
  },
  hu: {
    nav: {
      catalog: 'Katalógus',
      profile: 'Profil',
      rolls: 'Tekercsek',
    },
    catalog: {
      searchPlaceholder: 'Film, ISO, eljárás, álnév (5222)…',
      clearSearch: 'Keresés törlése',
      filterAll: 'Mind',
      filterBw: 'Fekete-fehér',
      filterColorNeg: 'Színes neg.',
      filterSlide: 'Diafilm',
      filterCinema: 'Mozifilm',
      isoPill: 'ISO',
      isoAny: 'Bármely',
      bestMatch: 'Legjobb találat',
      bestMatchHint: 'Állíts be preferenciákat a Profil fülön a rendezéshez',
      resultsCount: (n) => `${n} film`,
      noResults: 'Nincs a szűrőknek megfelelő film.',
      resetFilters: 'Szűrők törlése',
      addCompare: 'Összehasonlításhoz adás',
      removeCompare: 'Eltávolítás az összehasonlításból',
      compareMaxReached: (max) => `Legfeljebb ${max} film hasonlítható össze egyszerre.`,
      compareTrayAction: (n) => `Összehasonlít (${n})`,
      clearTray: 'Ürítés',
      matchStrong: 'Erős egyezés',
      matchMixed: 'Részleges egyezés',
      matchCaution: 'Kompromisszumos',
    },
    compare: {
      title: 'Film összehasonlítás',
      subtitle: (n) => `${n} kiválasztva`,
      close: 'Bezárás',
      needOneMore: 'Adj hozzá még legalább egy filmet a párhuzamos összevetéshez.',
      keyDifferencesTitle: 'Fő különbségek',
      lineageTitle: 'Gyártó és rokonság',
      rebadgeTag: 'Azonos bevonat / Rebadge',
      sameFactoryTag: 'Azonos gyár',
      rowProfileFit: 'Profil illeszkedés',
      rowCameraPhysics: 'Gép ellenőrzés',
      rowEmulsionProcess: 'Emulzió és eljárás',
      rowDatasheet: 'Adatlap',
      rowContrast: 'Kontraszt',
      rowHighlights: 'Csúcsfények',
      rowShadows: 'Árnyékok és feketék',
      rowGrainAcutance: 'Szemcse és Acutance',
      rowLatitude: 'Latitude',
      rowSignature: 'Szín / tónus',
      rowConsensus: 'Konszenzus',
      rowYourNote: 'Megjegyzésed',
      macroContrastLabel: 'Fő kontraszt',
      midtoneLabel: 'Középtónus',
      highlightRollOffLabel: 'Csúcsfény-lefutás',
      specTrueIso: 'Valós EI',
      specLatitude: 'Latitude',
      specPush: 'Push plafon',
      specReciprocity: 'Reciprocity',
      specLabGrain: 'Gyári szemcse',
      specResolution: 'Felbontás',
      specBase: 'Hordozó',
      baselineNote: 'A 10 fokozatú skála Box Speed és szabványos labor alapérték. Üres RMS/PGI/lp/mm azt jelzi, hogy a gyártó nem közli.',
      noPrefsSet: 'Nincs beállított preferencia.',
      noCameraSet: 'Nincs megadott fényképezőgép.',
      tapHeaderHint: 'Koppints a filmnévre a teljes adatlaphoz.',
      prosLabel: 'Előny',
      consLabel: 'Hátrány',
    },
    detail: {
      formats: 'Formátum',
      priceTier: 'Árkategória',
      compareBtn: '+ Összehasonlít',
      comparedBtn: 'Kiválasztva',
      logRollBtn: '+ Tekercs naplózása',
      fitTitle: 'Illeszkedés a profilodhoz',
      cameraCheckTitle: 'Fényképezőgép ellenőrzés',
      datasheetTitle: 'Adatlap értékek',
      specTrueIso: 'Valós EI',
      specLatitudeEv: 'Latitude EV',
      specPushCeiling: 'Tiszta Push',
      specReciprocity: 'Reciprocity',
      specBase: 'Filmhordozó',
      specPublishedGrain: 'Gyári szemcse',
      specResolution: 'Felbontás',
      lineageTitle: 'Gyártó és rokonság',
      siblingsLabel: 'Testvérfilmek',
      baselineNote: 'A 10 fokozatú relatív skála Box Speed és szabványos laborhívást feltételez.',
      assessmentTitle: 'Alap értékelés',
      metricContrast: 'Kontraszt',
      metricMidtoneContrast: 'Középtónus',
      metricHighlightSoftness: 'Csúcsfény-lefutás',
      metricGrain: 'Szemcse',
      metricAcutance: 'Acutance',
      metricShadowWeight: 'Árnyék súly',
      metricLatitude: 'Latitude',
      highlightsLabel: 'Csúcsfények',
      shadowsLabel: 'Árnyékok és feketék',
      grainClarityLabel: 'Szemcse és Acutance',
      signatureLabel: 'Szín- és tónuskarakter',
      consensusTitle: 'Kortárs konszenzus',
      deepDiveTitle: 'Technikai mélyfúrás',
      deepEmulsion: 'Emulzió felépítés',
      deepSpectral: 'Spektrális érzékenység',
      deepHalation: 'Halation és védőréteg',
      deepPushPull: 'Push / Pull tűrés',
      deepReciprocity: 'Reciprocity',
      deepQuirks: 'Kezelés és labor sajátosságok',
      standardChemistry: 'Szabványos hívás',
      remjetBadge: 'Remjet',
      lightPipingBadge: 'Árnyékban töltsd',
      noDxBadge: 'Nincs DX Code',
      close: 'Bezárás',
      aliases: 'Egyéb nevek',
    },
    scaleLabels: {
      contrast: ['Nagyon alacsony', 'Visszafogott', 'Kiegyensúlyozott', 'Markáns', 'Magas / grafikus'],
      midtoneContrast: ['Fátyolos', 'Lágy', 'Kiegyensúlyozott', 'Határozott', 'Éles'],
      highlightSoftness: ['Gyorsan kiég', 'Keményebb', 'Közepes', 'Lágy', 'Extra lágy'],
      grain: ['Nagyon finom', 'Finom', 'Közepes', 'Jól látható', 'Durva'],
      acutance: ['Lágy', 'Simább', 'Határozott', 'Éles', 'Borotvaéles'],
      shadowWeight: ['Vékony', 'Nyitott', 'Kiegyensúlyozott', 'Mély', 'Sűrű Dmax'],
      latitude: ['Szigorú', 'Szűk', 'Közepes', 'Széles', 'Óriási'],
    },
    baseMaterials: {
      acetate: 'Acetát',
      polyester: 'Poliészter (PET)',
      estar: 'ESTAR (PET)',
    },
    coatingTiers: {
      flagship: 'Zászlóshajó',
      standard: 'Standard',
      economy: 'Gazdaságos',
      cinema: 'Mozifilm',
      specialty: 'Speciális',
      experimental: 'Kísérleti',
    },
    emulsionLabels: {
      classic_cubic: 'Cubic Grain FF',
      tabular_tgrain: 'T-Grain FF',
      chromogenic: 'Kromogén (C-41)',
      cinema_bw: 'Mozifilm FF',
      cinema_color: 'Mozifilm színes neg.',
      slide_reversal: 'Színes diafilm',
      ortho: 'Orthochromatic FF',
      extended_red: 'Kiterjesztett vörös FF',
      experimental: 'Kísérleti színes neg.',
    },
    categoryLabels: {
      bw: 'Fekete-fehér',
      color_neg: 'Színes neg.',
      slide: 'Diafilm',
      cinema: 'Mozifilm',
    },
    profile: {
      title: 'Profil',
      subtitle: 'Opcionális finomhangolás. Minden film látható marad.',
      prefsTitle: 'Ízlés és technikai preferenciák',
      prefsNote: 'A kijelölt címkék alapján objektív + / − szempontok jelennek meg.',
      resetPrefs: 'Preferenciák törlése',
      groupContrast: 'Kontraszt',
      contrastLow: 'Alacsony / kontrollált',
      contrastBalanced: 'Kiegyensúlyozott',
      contrastHigh: 'Magas / ütős',
      groupHighlights: 'Csúcsfények',
      highlightsSoft: 'Lágy / védett',
      highlightsCrisp: 'Éles / fényes',
      groupShadows: 'Árnyékok',
      shadowsDeep: 'Mély / súlyos feketék',
      shadowsOpen: 'Nyitott / részletes',
      groupTexture: 'Textúra / Acutance',
      textureOrganic: 'Organikus / lágyabb rajzolat',
      textureFineCrisp: 'Finom és éles',
      textureRawGritty: 'Nyers / szemcsés',
      groupQuality: 'Minőségi küszöb',
      qualityReliable: 'Nincs lo-fi / csak megbízható',
      qualityExperimental: 'Nyitott a kísérletire',
      groupLighting: 'Elsődleges fény',
      lightingMixed: 'Vegyes (beltér + kültér)',
      lightingDaylight: 'Erős napfény',
      lightingLowLight: 'Gyenge fény / éjszaka',
      cameraTitle: 'Fényképezőgép fizika',
      cameraNote: 'Csak azok a paraméterek, amelyek valóban hatnak a filmválasztásra.',
      cameraNameLabel: 'Gép neve (opcionális)',
      cameraNamePlaceholder: 'pl. Konica T3',
      maxShutterLabel: 'Leggyorsabb zársebesség',
      fastestApertureLabel: 'Legnagyobb fényerő',
      isoSettingLabel: 'ISO beállítás',
      isoManual: 'Kézi ISO tárcsa',
      isoDxAuto: 'Csak automata DX Code',
      clearCamera: 'Gép törlése',
      languageTitle: 'Nyelv',
      backupTitle: 'Biztonsági mentés',
      backupNote: 'Helyben tárolva ezen az eszközön. JSON export bármikor, fiók nélkül.',
      exportJson: 'JSON export',
      importJson: 'JSON import',
      exportSuccess: 'Biztonsági mentés letöltve.',
      importSuccess: 'Mentés visszaállítva.',
      importError: 'Érvénytelen JSON fájl.',
      syncTitle: 'Opcionális felhő szinkron',
      syncNotConfigured: 'Helyi mód aktív. Nincs szükség fiókra egyik funkcióhoz sem.',
      syncSignedOut: 'Opcionális bejelentkezés a preferenciák és tekercsek szinkronizálásához.',
      syncSignedInAs: (email) => `Bejelentkezve: ${email}`,
      signInGoogle: 'Folytatás Google-lal',
      signInApple: 'Folytatás Apple-lel',
      syncNow: 'Szinkron most',
      signOut: 'Kijelentkezés',
      syncSuccess: 'Szinkronizálva.',
      syncError: 'A szinkron nem sikerült. A helyi adatok biztonságban vannak.',
    },
    rolls: {
      title: 'Tekercsek',
      subtitle: 'Minimál tekercs-szintű napló.',
      addRoll: 'Új tekercs',
      filterAll: 'Mind',
      statusInCamera: 'Gépben',
      statusStash: 'Vásárolt / készlet',
      statusFinished: 'Kész',
      emptyTitle: 'Még nincs naplózott tekercs.',
      emptyBody: 'Naplózz vett, betöltött vagy kész tekercset az emlékeztető jelzésekhez.',
      modalTitleAdd: 'Tekercs naplózása',
      modalTitleEdit: 'Tekercs szerkesztése',
      filmLabel: 'Film',
      pickFilmPlaceholder: 'Keress vagy válassz filmet…',
      statusLabel: 'Állapot',
      whereBoughtLabel: 'Hol vetted (opcionális)',
      whereBoughtPlaceholder: 'pl. pesti fotóbolt',
      ratedIsoLabel: 'Exponált ISO',
      verdictLabel: 'Ítélet (opcionális)',
      verdictFavorite: 'Kedvenc',
      verdictNeutral: 'Semleges',
      verdictSkip: 'Kihagy',
      noteLabel: '1 soros jegyzet (opcionális)',
      notePlaceholder: 'pl. Túl kemény csúcsfények',
      save: 'Mentés',
      delete: 'Törlés',
      cancel: 'Mégse',
      recallPrefix: 'Jegyzet:',
      previouslyShot: 'Korábban lőve',
      isoAt: (iso) => `EI ${iso}`,
      confirmDelete: 'Törlöd ezt a tekercsbejegyzést?',
    },
    glossary: {
      title: 'Szójegyzék',
      close: 'Bezár',
    },
  },
  de: {
    nav: {
      catalog: 'Katalog',
      profile: 'Profil',
      rolls: 'Filme',
    },
    catalog: {
      searchPlaceholder: 'Film, ISO, Prozess, Alias (5222)…',
      clearSearch: 'Suche löschen',
      filterAll: 'Alle',
      filterBw: 'SW',
      filterColorNeg: 'Farbneg.',
      filterSlide: 'Dia',
      filterCinema: 'Kino',
      isoPill: 'ISO',
      isoAny: 'Alle',
      bestMatch: 'Beste Wahl',
      bestMatchHint: 'Präferenzen im Profil setzen für Sortierung',
      resultsCount: (n) => `${n} ${n === 1 ? 'Film' : 'Filme'}`,
      noResults: 'Keine Filme entsprechen den Filtern.',
      resetFilters: 'Filter zurücksetzen',
      addCompare: 'Zum Vergleich hinzufügen',
      removeCompare: 'Aus Vergleich entfernen',
      compareMaxReached: (max) => `Maximal ${max} Filme gleichzeitig vergleichbar.`,
      compareTrayAction: (n) => `Vergleichen (${n})`,
      clearTray: 'Leeren',
      matchStrong: 'Gute Passung',
      matchMixed: 'Teilweise passend',
      matchCaution: 'Kompromisse prüfen',
    },
    compare: {
      title: 'Filmvergleich',
      subtitle: (n) => `${n} ausgewählt`,
      close: 'Schließen',
      needOneMore: 'Mindestens einen weiteren Film für den Vergleich hinzufügen.',
      keyDifferencesTitle: 'Wichtigste Unterschiede',
      lineageTitle: 'Hersteller & Verwandtschaft',
      rebadgeTag: 'Rebadge / Gleicher Guss',
      sameFactoryTag: 'Gleiches Werk',
      rowProfileFit: 'Profil-Passung',
      rowCameraPhysics: 'Kamera-Check',
      rowEmulsionProcess: 'Emulsion & Prozess',
      rowDatasheet: 'Datenblatt',
      rowContrast: 'Kontrast',
      rowHighlights: 'Lichter',
      rowShadows: 'Schatten & Schwarz',
      rowGrainAcutance: 'Korn & Acutance',
      rowLatitude: 'Latitude',
      rowSignature: 'Farbe / Ton',
      rowConsensus: 'Konsens',
      rowYourNote: 'Deine Notiz',
      macroContrastLabel: 'Makrokontrast',
      midtoneLabel: 'Mitteltöne',
      highlightRollOffLabel: 'Lichterabfall',
      specTrueIso: 'Reale EI',
      specLatitude: 'Latitude',
      specPush: 'Push-Limit',
      specReciprocity: 'Reciprocity',
      specLabGrain: 'Laborkorn',
      specResolution: 'Auflös.',
      specBase: 'Träger',
      baselineNote: 'Die 10-Stufen-Skala zeigt Box Speed im Standardlabor. Leeres RMS/PGI/lp/mm heißt: vom Hersteller nicht veröffentlicht.',
      noPrefsSet: 'Keine Präferenzen gesetzt.',
      noCameraSet: 'Keine Kamera gesetzt.',
      tapHeaderHint: 'Spaltenkopf tippen für volle Daten.',
      prosLabel: 'Pro',
      consLabel: 'Kontra',
    },
    detail: {
      formats: 'Formate',
      priceTier: 'Preis',
      compareBtn: '+ Vergleichen',
      comparedBtn: 'Im Vergleich',
      logRollBtn: '+ Film erfassen',
      fitTitle: 'Passung zu deinem Profil',
      cameraCheckTitle: 'Dein Kamera-Check',
      datasheetTitle: 'Datenblatt-Werte',
      specTrueIso: 'Reale EI',
      specLatitudeEv: 'Latitude EV',
      specPushCeiling: 'Sauberer Push',
      specReciprocity: 'Reciprocity',
      specBase: 'Filmträger',
      specPublishedGrain: 'Hersteller-Korn',
      specResolution: 'Auflösung',
      lineageTitle: 'Hersteller & Verwandtschaft',
      siblingsLabel: 'Verwandte Filme',
      baselineNote: 'Relative 10-Stufen-Werte bei Box Speed und Standardentwicklung.',
      assessmentTitle: 'Kernbewertung',
      metricContrast: 'Kontrast',
      metricMidtoneContrast: 'Mitteltöne',
      metricHighlightSoftness: 'Lichterabfall',
      metricGrain: 'Korn',
      metricAcutance: 'Acutance',
      metricShadowWeight: 'Schattengewicht',
      metricLatitude: 'Latitude',
      highlightsLabel: 'Lichter',
      shadowsLabel: 'Schatten & Schwarz',
      grainClarityLabel: 'Korn & Acutance',
      signatureLabel: 'Farb- / Tonsignatur',
      consensusTitle: 'Zeitgenössischer Konsens',
      deepDiveTitle: 'Technische Details',
      deepEmulsion: 'Emulsionsaufbau',
      deepSpectral: 'Spektrale Empfindlichkeit',
      deepHalation: 'Halation & Lichthofschutz',
      deepPushPull: 'Push / Pull Toleranz',
      deepReciprocity: 'Reciprocity',
      deepQuirks: 'Handhabung & Labor',
      standardChemistry: 'Standardprozess',
      remjetBadge: 'Remjet',
      lightPipingBadge: 'Im Schatten laden',
      noDxBadge: 'Kein DX Code',
      close: 'Schließen',
      aliases: 'Auch bekannt als',
    },
    scaleLabels: {
      contrast: ['Sehr flach', 'Kontrolliert', 'Ausgewogen', 'Kräftig', 'Hoch / grafisch'],
      midtoneContrast: ['Verhangen', 'Weich', 'Ausgewogen', 'Definiert', 'Bissig'],
      highlightSoftness: ['Reißt ab', 'Knackig', 'Mittel', 'Weich', 'Ultraweich'],
      grain: ['Sehr fein', 'Fein', 'Mittel', 'Deutlich', 'Grob'],
      acutance: ['Weich', 'Sanft', 'Definiert', 'Knackig', 'Rasiermesserscharf'],
      shadowWeight: ['Dünn', 'Offen', 'Ausgewogen', 'Tief', 'Dichtes Dmax'],
      latitude: ['Streng', 'Eng', 'Mittel', 'Weit', 'Enorm'],
    },
    baseMaterials: {
      acetate: 'Acetat',
      polyester: 'Polyester (PET)',
      estar: 'ESTAR (PET)',
    },
    coatingTiers: {
      flagship: 'Flaggschiff',
      standard: 'Standard',
      economy: 'Einstieg',
      cinema: 'Kino',
      specialty: 'Spezial',
      experimental: 'Experimentell',
    },
    emulsionLabels: {
      classic_cubic: 'Cubic Grain SW',
      tabular_tgrain: 'T-Grain SW',
      chromogenic: 'Chromogen (C-41)',
      cinema_bw: 'Kino-SW',
      cinema_color: 'Kino-Farbnegativ',
      slide_reversal: 'Farbdiafilm',
      ortho: 'Orthochromatic SW',
      extended_red: 'Erweitertes Rot SW',
      experimental: 'Experimentell Farbneg.',
    },
    categoryLabels: {
      bw: 'SW',
      color_neg: 'Farbneg.',
      slide: 'Dia',
      cinema: 'Kino',
    },
    profile: {
      title: 'Profil',
      subtitle: 'Optionale Abstimmung. Alle Filme bleiben sichtbar.',
      prefsTitle: 'Geschmack & technische Präferenzen',
      prefsNote: 'Aktive Chips liefern faktenbasierte + / − Abwägungen.',
      resetPrefs: 'Präferenzen zurücksetzen',
      groupContrast: 'Kontrast',
      contrastLow: 'Niedrig / kontrolliert',
      contrastBalanced: 'Ausgewogen',
      contrastHigh: 'Hoch / knackig',
      groupHighlights: 'Lichter',
      highlightsSoft: 'Weich / geschützt',
      highlightsCrisp: 'Brillant / klar',
      groupShadows: 'Schatten',
      shadowsDeep: 'Tief / satter Schwarzpunkt',
      shadowsOpen: 'Offen / detailreich',
      groupTexture: 'Textur / Acutance',
      textureOrganic: 'Organisch / weicher',
      textureFineCrisp: 'Fein & knackig',
      textureRawGritty: 'Roh / körnig',
      groupQuality: 'Qualitätsuntergrenze',
      qualityReliable: 'Kein Lo-Fi / zuverlässig',
      qualityExperimental: 'Offen für Experimente',
      groupLighting: 'Hauptlicht',
      lightingMixed: 'Gemischt (innen + außen)',
      lightingDaylight: 'Helles Tageslicht',
      lightingLowLight: 'Wenig Licht / Nacht',
      cameraTitle: 'Kamera-Physik',
      cameraNote: 'Nur Werte, die die Filmwahl physikalisch beeinflussen.',
      cameraNameLabel: 'Kameraname (optional)',
      cameraNamePlaceholder: 'z. B. Konica T3',
      maxShutterLabel: 'Kürzeste Verschlusszeit',
      fastestApertureLabel: 'Lichtstärkstes Objektiv',
      isoSettingLabel: 'ISO-Einstellung',
      isoManual: 'Manuelles ISO-Rad',
      isoDxAuto: 'Nur DX Code Automatik',
      clearCamera: 'Kamera löschen',
      languageTitle: 'Sprache',
      backupTitle: 'Backup & Export',
      backupNote: 'Lokal auf diesem Gerät gespeichert. JSON jederzeit ohne Konto sichern.',
      exportJson: 'JSON exportieren',
      importJson: 'JSON importieren',
      exportSuccess: 'Backup heruntergeladen.',
      importSuccess: 'Backup wiederhergestellt.',
      importError: 'Ungültige JSON-Backup-Datei.',
      syncTitle: 'Optionale Cloud-Synchronisierung',
      syncNotConfigured: 'Reiner Lokalmodus. Kein Konto erforderlich.',
      syncSignedOut: 'Optional anmelden, um Daten geräteübergreifend abzugleichen.',
      syncSignedInAs: (email) => `Angemeldet als ${email}`,
      signInGoogle: 'Weiter mit Google',
      signInApple: 'Weiter mit Apple',
      syncNow: 'Jetzt synchronisieren',
      signOut: 'Abmelden',
      syncSuccess: 'Synchronisiert.',
      syncError: 'Synchronisierung fehlgeschlagen. Lokale Daten bleiben erhalten.',
    },
    rolls: {
      title: 'Filme',
      subtitle: 'Schlankes Rollen-Logbuch.',
      addRoll: 'Film erfassen',
      filterAll: 'Alle',
      statusInCamera: 'In Kamera',
      statusStash: 'Gekauft / Vorrat',
      statusFinished: 'Fertig',
      emptyTitle: 'Noch keine Filme erfasst.',
      emptyBody: 'Erfasse gekaufte, geladene oder fertige Rollen für Hinweise im Katalog.',
      modalTitleAdd: 'Film erfassen',
      modalTitleEdit: 'Film bearbeiten',
      filmLabel: 'Filmtyp',
      pickFilmPlaceholder: 'Film suchen oder wählen…',
      statusLabel: 'Status',
      whereBoughtLabel: 'Kaufort (optional)',
      whereBoughtPlaceholder: 'z. B. Fotoladen Mitte',
      ratedIsoLabel: 'Belichtete ISO',
      verdictLabel: 'Urteil (optional)',
      verdictFavorite: 'Favorit',
      verdictNeutral: 'Neutral',
      verdictSkip: 'Meiden',
      noteLabel: '1-Zeilen-Notiz (optional)',
      notePlaceholder: 'z. B. Zu harte Lichter',
      save: 'Speichern',
      delete: 'Löschen',
      cancel: 'Abbrechen',
      recallPrefix: 'Deine Notiz:',
      previouslyShot: 'Bereits genutzt',
      isoAt: (iso) => `EI ${iso}`,
      confirmDelete: 'Diesen Filmeintrag löschen?',
    },
    glossary: {
      title: 'Glossar',
      close: 'Schließen',
    },
  },
  es: {
    nav: {
      catalog: 'Catálogo',
      profile: 'Perfil',
      rolls: 'Carretes',
    },
    catalog: {
      searchPlaceholder: 'Película, ISO, proceso, alias (5222)…',
      clearSearch: 'Limpiar búsqueda',
      filterAll: 'Todo',
      filterBw: 'B/N',
      filterColorNeg: 'Neg. color',
      filterSlide: 'Diapo',
      filterCinema: 'Cine',
      isoPill: 'ISO',
      isoAny: 'Cualquiera',
      bestMatch: 'Mejor ajuste',
      bestMatchHint: 'Define preferencias en Perfil para ordenar',
      resultsCount: (n) => `${n} ${n === 1 ? 'película' : 'películas'}`,
      noResults: 'Ninguna película coincide con los filtros.',
      resetFilters: 'Restablecer filtros',
      addCompare: 'Añadir a comparar',
      removeCompare: 'Quitar de comparar',
      compareMaxReached: (max) => `Máximo ${max} películas en la comparativa.`,
      compareTrayAction: (n) => `Comparar (${n})`,
      clearTray: 'Vaciar',
      matchStrong: 'Buen ajuste',
      matchMixed: 'Ajuste parcial',
      matchCaution: 'Revisar matices',
    },
    compare: {
      title: 'Comparar películas',
      subtitle: (n) => `${n} seleccionadas`,
      close: 'Cerrar',
      needOneMore: 'Añade al menos otra película para comparar lado a lado.',
      keyDifferencesTitle: 'Diferencias clave',
      lineageTitle: 'Fábrica y origen',
      rebadgeTag: 'Rebadge / Misma emulsión',
      sameFactoryTag: 'Misma fábrica',
      rowProfileFit: 'Ajuste al perfil',
      rowCameraPhysics: 'Revisión cámara',
      rowEmulsionProcess: 'Emulsión y proceso',
      rowDatasheet: 'Ficha técnica',
      rowContrast: 'Contraste',
      rowHighlights: 'Altas luces',
      rowShadows: 'Sombras y negros',
      rowGrainAcutance: 'Grano y Acutance',
      rowLatitude: 'Latitude',
      rowSignature: 'Color / tono',
      rowConsensus: 'Consenso',
      rowYourNote: 'Tu nota',
      macroContrastLabel: 'Macrocontraste',
      midtoneLabel: 'Medios tonos',
      highlightRollOffLabel: 'Transición luces',
      specTrueIso: 'EI real',
      specLatitude: 'Latitude',
      specPush: 'Tope Push',
      specReciprocity: 'Reciprocity',
      specLabGrain: 'Grano lab.',
      specResolution: 'Res.',
      specBase: 'Base',
      baselineNote: 'Escala de 10 puntos a Box Speed y revelado estándar. RMS/PGI/lp/mm vacío indica que el fabricante no lo publica.',
      noPrefsSet: 'Sin preferencias activas.',
      noCameraSet: 'Sin cámara configurada.',
      tapHeaderHint: 'Toca un título para ver la ficha completa.',
      prosLabel: 'Pros',
      consLabel: 'Contras',
    },
    detail: {
      formats: 'Formatos',
      priceTier: 'Precio',
      compareBtn: '+ Comparar',
      comparedBtn: 'En comparativa',
      logRollBtn: '+ Registrar',
      fitTitle: 'Ajuste a tu perfil',
      cameraCheckTitle: 'Chequeo de cámara',
      datasheetTitle: 'Datos de ficha',
      specTrueIso: 'EI real',
      specLatitudeEv: 'Latitude EV',
      specPushCeiling: 'Push limpio',
      specReciprocity: 'Reciprocity',
      specBase: 'Base',
      specPublishedGrain: 'Grano publicado',
      specResolution: 'Resolución',
      lineageTitle: 'Fábrica y origen',
      siblingsLabel: 'Relacionadas',
      baselineNote: 'Valores relativos de 10 puntos a Box Speed y revelado estándar.',
      assessmentTitle: 'Evaluación base',
      metricContrast: 'Contraste',
      metricMidtoneContrast: 'Medios tonos',
      metricHighlightSoftness: 'Transición luces',
      metricGrain: 'Grano',
      metricAcutance: 'Acutance',
      metricShadowWeight: 'Peso en sombras',
      metricLatitude: 'Latitude',
      highlightsLabel: 'Altas luces',
      shadowsLabel: 'Sombras y negros',
      grainClarityLabel: 'Grano y Acutance',
      signatureLabel: 'Firma de color / tono',
      consensusTitle: 'Consenso actual',
      deepDiveTitle: 'Detalle técnico',
      deepEmulsion: 'Arquitectura de emulsión',
      deepSpectral: 'Sensibilidad espectral',
      deepHalation: 'Halation y capa antihalo',
      deepPushPull: 'Tolerancia Push / Pull',
      deepReciprocity: 'Reciprocity',
      deepQuirks: 'Manejo y laboratorio',
      standardChemistry: 'Proceso estándar',
      remjetBadge: 'Remjet',
      lightPipingBadge: 'Cargar a la sombra',
      noDxBadge: 'Sin DX Code',
      close: 'Cerrar',
      aliases: 'También conocida como',
    },
    scaleLabels: {
      contrast: ['Muy bajo', 'Controlado', 'Equilibrado', 'Marcado', 'Alto / gráfico'],
      midtoneContrast: ['Velado', 'Suave', 'Equilibrado', 'Definido', 'Mordiente'],
      highlightSoftness: ['Recorta rápido', 'Ágil', 'Moderada', 'Suave', 'Ultrasuave'],
      grain: ['Muy fino', 'Fino', 'Moderado', 'Pronunciado', 'Grueso'],
      acutance: ['Suave', 'Fina', 'Definida', 'Nítida', 'Muy nítida'],
      shadowWeight: ['Fina', 'Abierta', 'Equilibrada', 'Profunda', 'Dmax denso'],
      latitude: ['Estricta', 'Estrecha', 'Moderada', 'Amplia', 'Enorme'],
    },
    baseMaterials: {
      acetate: 'Acetato',
      polyester: 'Poliéster (PET)',
      estar: 'ESTAR (PET)',
    },
    coatingTiers: {
      flagship: 'Tope gama',
      standard: 'Estándar',
      economy: 'Económica',
      cinema: 'Cine',
      specialty: 'Especial',
      experimental: 'Experimental',
    },
    emulsionLabels: {
      classic_cubic: 'Cubic Grain B/N',
      tabular_tgrain: 'T-Grain B/N',
      chromogenic: 'Cromogénica (C-41)',
      cinema_bw: 'Cine B/N',
      cinema_color: 'Neg. color cine',
      slide_reversal: 'Diapositiva color',
      ortho: 'Orthochromatic B/N',
      extended_red: 'Rojo extendido B/N',
      experimental: 'Color neg. experimental',
    },
    categoryLabels: {
      bw: 'B/N',
      color_neg: 'Neg. color',
      slide: 'Diapo',
      cinema: 'Cine',
    },
    profile: {
      title: 'Perfil',
      subtitle: 'Ajuste opcional. Todas las películas siguen visibles.',
      prefsTitle: 'Preferencias técnicas y de gusto',
      prefsNote: 'Activa etiquetas para ver pros y contras objetivos (+ / −).',
      resetPrefs: 'Restablecer preferencias',
      groupContrast: 'Contraste',
      contrastLow: 'Bajo / controlado',
      contrastBalanced: 'Equilibrado',
      contrastHigh: 'Alto / contundente',
      groupHighlights: 'Altas luces',
      highlightsSoft: 'Suaves / protegidas',
      highlightsCrisp: 'Nítidas / brillantes',
      groupShadows: 'Sombras',
      shadowsDeep: 'Profundas / negros densos',
      shadowsOpen: 'Abiertas / detalladas',
      groupTexture: 'Textura / Acutance',
      textureOrganic: 'Orgánica / menor nitidez',
      textureFineCrisp: 'Fina y nítida',
      textureRawGritty: 'Cruda / granulada',
      groupQuality: 'Mínimo de fiabilidad',
      qualityReliable: 'Sin lo-fi / solo fiables',
      qualityExperimental: 'Abierto a experimental',
      groupLighting: 'Luz principal',
      lightingMixed: 'Mixta (interior + exterior)',
      lightingDaylight: 'Luz solar intensa',
      lightingLowLight: 'Poca luz / noche',
      cameraTitle: 'Física de cámara',
      cameraNote: 'Solo datos que condicionan físicamente la elección del carrete.',
      cameraNameLabel: 'Nombre de cámara (opcional)',
      cameraNamePlaceholder: 'ej. Konica T3',
      maxShutterLabel: 'Velocidad máxima',
      fastestApertureLabel: 'Apertura máxima',
      isoSettingLabel: 'Ajuste ISO',
      isoManual: 'Dial ISO manual',
      isoDxAuto: 'Solo DX Code auto',
      clearCamera: 'Limpiar cámara',
      languageTitle: 'Idioma',
      backupTitle: 'Copia de seguridad',
      backupNote: 'Guardado en este dispositivo. Exporta JSON sin cuenta cuando quieras.',
      exportJson: 'Exportar JSON',
      importJson: 'Importar JSON',
      exportSuccess: 'Copia descargada.',
      importSuccess: 'Copia restaurada.',
      importError: 'Archivo JSON inválido.',
      syncTitle: 'Sincronización opcional',
      syncNotConfigured: 'Modo solo local. No necesitas cuenta para ninguna función.',
      syncSignedOut: 'Inicio de sesión opcional para sincronizar entre dispositivos.',
      syncSignedInAs: (email) => `Sesión iniciada: ${email}`,
      signInGoogle: 'Continuar con Google',
      signInApple: 'Continuar con Apple',
      syncNow: 'Sincronizar ahora',
      signOut: 'Cerrar sesión',
      syncSuccess: 'Sincronizado.',
      syncError: 'Error al sincronizar. Los datos locales están seguros.',
    },
    rolls: {
      title: 'Carretes',
      subtitle: 'Registro simple por carrete.',
      addRoll: 'Añadir carrete',
      filterAll: 'Todo',
      statusInCamera: 'En cámara',
      statusStash: 'Comprado / reserva',
      statusFinished: 'Terminado',
      emptyTitle: 'Sin carretes registrados.',
      emptyBody: 'Registra carretes comprados, cargados o terminados para recordar veredictos.',
      modalTitleAdd: 'Registrar carrete',
      modalTitleEdit: 'Editar carrete',
      filmLabel: 'Película',
      pickFilmPlaceholder: 'Busca o elige una película…',
      statusLabel: 'Estado',
      whereBoughtLabel: 'Dónde se compró (opcional)',
      whereBoughtPlaceholder: 'ej. tienda del centro',
      ratedIsoLabel: 'ISO disparada',
      verdictLabel: 'Veredicto (opcional)',
      verdictFavorite: 'Favorita',
      verdictNeutral: 'Neutral',
      verdictSkip: 'Evitar',
      noteLabel: 'Nota breve (opcional)',
      notePlaceholder: 'ej. Altas luces muy duras',
      save: 'Guardar',
      delete: 'Eliminar',
      cancel: 'Cancelar',
      recallPrefix: 'Tu nota:',
      previouslyShot: 'Ya probada',
      isoAt: (iso) => `EI ${iso}`,
      confirmDelete: '¿Eliminar este registro?',
    },
    glossary: {
      title: 'Glosario',
      close: 'Cerrar',
    },
  },
};
