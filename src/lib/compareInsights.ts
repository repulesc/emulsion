import type { FilmMetrics10, FilmStock, LocalizedString } from '../types/film';

export interface LineageAlert {
  type: 'rebadge' | 'same_factory';
  filmIds: string[];
  manufacturer: string;
  text: LocalizedString;
}

export interface KeyDifference {
  key: string;
  label: LocalizedString;
  summary: LocalizedString;
  priority: number;
}

export interface MetricSpread {
  min: number;
  max: number;
  spread: number;
}

export interface ComparisonAnalysis {
  alerts: LineageAlert[];
  differences: KeyDifference[];
  spreads: Record<keyof FilmMetrics10, MetricSpread>;
}

const METRIC_KEYS: (keyof FilmMetrics10)[] = [
  'contrast',
  'midtoneContrast',
  'highlightSoftness',
  'shadowWeight',
  'grainSize',
  'acutance',
  'latitude',
];

export function displayFilmName(film: FilmStock): string {
  const brand = film.brand.trim();
  const name = film.name.trim();
  const brandFirst = brand.toLowerCase().split(/\s+/)[0];
  if (name.toLowerCase().startsWith(brandFirst)) {
    return name;
  }
  return `${brand} ${name}`;
}

function joinNames(films: FilmStock[], sep = ', '): string {
  return films.map(displayFilmName).join(sep);
}

function sameIdSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((id) => setA.has(id));
}

function shortFormatNote(films: FilmStock[]): {
  has120: FilmStock[];
  only35: FilmStock[];
} {
  return {
    has120: films.filter((f) => f.formats.includes('120')),
    only35: films.filter((f) => !f.formats.includes('120')),
  };
}

export function analyzeComparison(films: FilmStock[]): ComparisonAnalysis {
  const spreads = {} as Record<keyof FilmMetrics10, MetricSpread>;

  for (const key of METRIC_KEYS) {
    if (films.length === 0) {
      spreads[key] = { min: 0, max: 0, spread: 0 };
      continue;
    }
    const vals = films.map((f) => f.metrics[key]);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    spreads[key] = { min, max, spread: max - min };
  }

  if (films.length < 2) {
    return { alerts: [], differences: [], spreads };
  }

  // 1. Lineage & Rebadge Alerts
  const alerts: LineageAlert[] = [];
  const rebadgeGroups = new Map<string, FilmStock[]>();
  const familyGroups = new Map<string, FilmStock[]>();

  for (const film of films) {
    if (film.lineage.rebadgeGroupId) {
      const group = rebadgeGroups.get(film.lineage.rebadgeGroupId) ?? [];
      group.push(film);
      rebadgeGroups.set(film.lineage.rebadgeGroupId, group);
    }
    if (film.lineage.familyId) {
      const group = familyGroups.get(film.lineage.familyId) ?? [];
      group.push(film);
      familyGroups.set(film.lineage.familyId, group);
    }
  }

  const emittedRebadgeSets: string[][] = [];

  for (const group of rebadgeGroups.values()) {
    if (group.length < 2) continue;
    const ids = group.map((f) => f.id);
    emittedRebadgeSets.push(ids);

    const names = joinNames(group, ' & ');
    const manufacturer = group[0].lineage.manufacturer;
    const { has120, only35 } = shortFormatNote(group);
    const processes = new Set(group.map((f) => f.process));

    let formatSuffixEn = 'Buy whichever is cheaper.';
    let formatSuffixHu = 'Vedd az olcsóbbat.';
    let formatSuffixDe = 'Nimm den günstigeren.';
    let formatSuffixEs = 'Elige la más barata.';

    if (has120.length > 0 && only35.length > 0) {
      const n120 = joinNames(has120);
      const n35 = joinNames(only35);
      formatSuffixEn = `${n120} offers 120; ${n35} is 35mm-only — otherwise buy whichever is cheaper.`;
      formatSuffixHu = `${n120} 120-ban is kapható; ${n35} csak 35mm — különben vedd az olcsóbbat.`;
      formatSuffixDe = `${n120} bietet 120; ${n35} nur 35mm — sonst den günstigeren wählen.`;
      formatSuffixEs = `${n120} ofrece 120; ${n35} solo 35mm — si no, elige la más barata.`;
    } else if (processes.size > 1) {
      formatSuffixEn = 'Pick based on lab process and price.';
      formatSuffixHu = 'A laborfolyamat és az ár alapján válassz.';
      formatSuffixDe = 'Nach Laborprozess und Preis entscheiden.';
      formatSuffixEs = 'Elige según proceso de laboratorio y precio.';
    }

    alerts.push({
      type: 'rebadge',
      filmIds: ids,
      manufacturer,
      text: {
        en: `${names} share essentially the same ${manufacturer} emulsion. ${formatSuffixEn}`,
        hu: `${names} gyakorlatilag azonos ${manufacturer} emulzióra épül. ${formatSuffixHu}`,
        de: `${names} teilen praktisch dieselbe ${manufacturer}-Emulsion. ${formatSuffixDe}`,
        es: `${names} comparten prácticamente la misma emulsión de ${manufacturer}. ${formatSuffixEs}`,
      },
    });
  }

  for (const group of familyGroups.values()) {
    if (group.length < 2) continue;
    const ids = group.map((f) => f.id);
    if (emittedRebadgeSets.some((rIds) => sameIdSet(rIds, ids))) continue;

    const names = joinNames(group, ', ');
    const manufacturer = group[0].lineage.manufacturer;
    const hasFlagship = group.some((f) => f.lineage.coatingTier === 'flagship');
    const hasEconomy = group.some((f) => f.lineage.coatingTier === 'economy');
    const hasRemjet = group.some((f) => f.tags.hasRemjet);
    const hasNoRemjet = group.some((f) => !f.tags.hasRemjet);

    let splitEn = 'Compare tier, format, and push ceiling below.';
    let splitHu = 'Hasonlítsd össze a szintet, formátumot és push-tűrést lent.';
    let splitDe = 'Vergleiche Stufe, Format und Push-Spielraum unten.';
    let splitEs = 'Compara gama, formato y límite de push abajo.';

    if (hasFlagship && hasEconomy) {
      const flagshipNames = joinNames(group.filter((f) => f.lineage.coatingTier === 'flagship'));
      splitEn = `${flagshipNames} is the flagship coat; economy siblings trade midtone separation & push headroom for lower price.`;
      splitHu = `${flagshipNames} a zászlóshajó bevonat; a budget testvérek olcsóbbak, de szerényebb középtónus- és push-tűréssel.`;
      splitDe = `${flagshipNames} ist das Flaggschiff; die Budget-Geschwister sparen bei Mitteltontrennung & Push-Reserve.`;
      splitEs = `${flagshipNames} es el buque insignia; las versiones económicas sacrifican medios tonos y margen de push por precio.`;
    } else if (hasRemjet && hasNoRemjet) {
      splitEn = 'Remjet ECN-2 versions protect highlights cleanly; remjet-free C-41 versions trade red halation for easy lab access.';
      splitHu = 'A Remjet ECN-2 verziók tisztán védik a csúcsfényeket; a Remjet-mentes C-41 verziók vörös halationt adnak könnyebb laborral.';
      splitDe = 'Remjet-ECN-2 schützt Lichter sauber; Remjet-freie C-41-Versionen liefern roten Lichthof mit einfachem Laborzugang.';
      splitEs = 'ECN-2 con Remjet protege luces sin halos; las C-41 sin Remjet añaden halo rojo y acceso fácil a laboratorio.';
    }

    alerts.push({
      type: 'same_factory',
      filmIds: ids,
      manufacturer,
      text: {
        en: `${names} all come from ${manufacturer}. ${splitEn}`,
        hu: `${names} mind a(z) ${manufacturer} gyártótól származik. ${splitHu}`,
        de: `${names} stammen alle von ${manufacturer}. ${splitDe}`,
        es: `${names} proceden de ${manufacturer}. ${splitEs}`,
      },
    });
  }

  // 2. Ranked Key Differences (Counter Tie-Breakers)
  const candidates: KeyDifference[] = [];

  // Process / Remjet split
  const uniqueProcesses = Array.from(new Set(films.map((f) => f.process)));
  const remjetFilms = films.filter((f) => f.tags.hasRemjet);
  const nonRemjetFilms = films.filter((f) => !f.tags.hasRemjet);
  if (uniqueProcesses.length > 1 || (remjetFilms.length > 0 && nonRemjetFilms.length > 0)) {
    const processList = uniqueProcesses.map((p) => (p === 'BW' ? 'B&W' : p)).join(' vs ');
    if (remjetFilms.length > 0 && nonRemjetFilms.length > 0) {
      candidates.push({
        key: 'process',
        priority: 100,
        label: {
          en: 'Lab / Remjet',
          hu: 'Labor / Remjet',
          de: 'Labor / Remjet',
          es: 'Lab / Remjet',
        },
        summary: {
          en: `${joinNames(remjetFilms)} needs Remjet removal (${processList}).`,
          hu: `${joinNames(remjetFilms)} Remjet-eltávolítást igényel (${processList}).`,
          de: `${joinNames(remjetFilms)} benötigt Remjet-Entfernung (${processList}).`,
          es: `${joinNames(remjetFilms)} requiere quitar Remjet (${processList}).`,
        },
      });
    } else {
      candidates.push({
        key: 'process',
        priority: 95,
        label: {
          en: 'Process',
          hu: 'Eljárás',
          de: 'Prozess',
          es: 'Proceso',
        },
        summary: {
          en: `Mixed chemistry: ${processList}.`,
          hu: `Eltérő hívás: ${processList}.`,
          de: `Unterschiedliche Chemie: ${processList}.`,
          es: `Química distinta: ${processList}.`,
        },
      });
    }
  }

  // Push ceiling gap
  const maxPush = Math.max(...films.map((f) => f.datasheet.pushMaxStops));
  const minPush = Math.min(...films.map((f) => f.datasheet.pushMaxStops));
  if (maxPush - minPush >= 1) {
    const leaders = films.filter((f) => f.datasheet.pushMaxStops === maxPush);
    const lows = films.filter((f) => f.datasheet.pushMaxStops === minPush);
    candidates.push({
      key: 'push',
      priority: 90,
      label: {
        en: 'Push ceiling',
        hu: 'Push plafon',
        de: 'Push-Limit',
        es: 'Tope Push',
      },
      summary: {
        en: `${joinNames(leaders)} leads (${leaders[0].datasheet.pushMaxLabel}) vs ${joinNames(lows)} (${lows[0].datasheet.pushMaxLabel}).`,
        hu: `${joinNames(leaders)} vezet (${leaders[0].datasheet.pushMaxLabel}) vs ${joinNames(lows)} (${lows[0].datasheet.pushMaxLabel}).`,
        de: `${joinNames(leaders)} führt (${leaders[0].datasheet.pushMaxLabel}) vs ${joinNames(lows)} (${lows[0].datasheet.pushMaxLabel}).`,
        es: `${joinNames(leaders)} lidera (${leaders[0].datasheet.pushMaxLabel}) vs ${joinNames(lows)} (${lows[0].datasheet.pushMaxLabel}).`,
      },
    });
  }

  // Midtone separation gap
  if (spreads.midtoneContrast.spread >= 2) {
    const leaders = films.filter((f) => f.metrics.midtoneContrast === spreads.midtoneContrast.max);
    const flattest = films.filter((f) => f.metrics.midtoneContrast === spreads.midtoneContrast.min);
    candidates.push({
      key: 'midtone',
      priority: 85,
      label: {
        en: 'Midtone punch',
        hu: 'Középtónus',
        de: 'Mitteltöne',
        es: 'Medios tonos',
      },
      summary: {
        en: `${joinNames(leaders)} separates best (${spreads.midtoneContrast.max}/10) vs ${joinNames(flattest)} (${spreads.midtoneContrast.min}/10).`,
        hu: `${joinNames(leaders)} különít el legjobban (${spreads.midtoneContrast.max}/10) vs ${joinNames(flattest)} (${spreads.midtoneContrast.min}/10).`,
        de: `${joinNames(leaders)} trennt am stärksten (${spreads.midtoneContrast.max}/10) vs ${joinNames(flattest)} (${spreads.midtoneContrast.min}/10).`,
        es: `${joinNames(leaders)} separa mejor (${spreads.midtoneContrast.max}/10) vs ${joinNames(flattest)} (${spreads.midtoneContrast.min}/10).`,
      },
    });
  }

  // Grain gap
  if (spreads.grainSize.spread >= 2) {
    const finest = films.filter((f) => f.metrics.grainSize === spreads.grainSize.min);
    const coarsest = films.filter((f) => f.metrics.grainSize === spreads.grainSize.max);
    const fineLab = finest[0].datasheet.publishedGrain
      ? `, ${finest[0].datasheet.publishedGrain}`
      : '';
    const coarseLab = coarsest[0].datasheet.publishedGrain
      ? `, ${coarsest[0].datasheet.publishedGrain}`
      : '';
    candidates.push({
      key: 'grain',
      priority: 82,
      label: {
        en: 'Grain',
        hu: 'Szemcse',
        de: 'Korn',
        es: 'Grano',
      },
      summary: {
        en: `${joinNames(finest)} finest (${spreads.grainSize.min}/10${fineLab}) vs ${joinNames(coarsest)} (${spreads.grainSize.max}/10${coarseLab}).`,
        hu: `${joinNames(finest)} a legfinomabb (${spreads.grainSize.min}/10${fineLab}) vs ${joinNames(coarsest)} (${spreads.grainSize.max}/10${coarseLab}).`,
        de: `${joinNames(finest)} am feinsten (${spreads.grainSize.min}/10${fineLab}) vs ${joinNames(coarsest)} (${spreads.grainSize.max}/10${coarseLab}).`,
        es: `${joinNames(finest)} más fino (${spreads.grainSize.min}/10${fineLab}) vs ${joinNames(coarsest)} (${spreads.grainSize.max}/10${coarseLab}).`,
      },
    });
  }

  // Format availability (120 vs 35mm-only)
  const { has120, only35 } = shortFormatNote(films);
  if (has120.length > 0 && only35.length > 0) {
    candidates.push({
      key: 'formats',
      priority: 78,
      label: {
        en: 'Formats',
        hu: 'Formátum',
        de: 'Formate',
        es: 'Formatos',
      },
      summary: {
        en: `${joinNames(has120)} also in 120; ${joinNames(only35)} is 35mm-only.`,
        hu: `${joinNames(has120)} 120-ban is elérhető; ${joinNames(only35)} csak 35mm.`,
        de: `${joinNames(has120)} auch in 120; ${joinNames(only35)} nur 35mm.`,
        es: `${joinNames(has120)} también en 120; ${joinNames(only35)} solo 35mm.`,
      },
    });
  }

  // Latitude spread
  if (spreads.latitude.spread >= 2) {
    const widest = films.filter((f) => f.metrics.latitude === spreads.latitude.max);
    const tightest = films.filter((f) => f.metrics.latitude === spreads.latitude.min);
    candidates.push({
      key: 'latitude',
      priority: 74,
      label: {
        en: 'Latitude',
        hu: 'Latitude',
        de: 'Latitude',
        es: 'Latitude',
      },
      summary: {
        en: `${joinNames(widest)} widest (${widest[0].datasheet.latitudeEv}) vs ${joinNames(tightest)} (${tightest[0].datasheet.latitudeEv}).`,
        hu: `${joinNames(widest)} a legtágabb (${widest[0].datasheet.latitudeEv}) vs ${joinNames(tightest)} (${tightest[0].datasheet.latitudeEv}).`,
        de: `${joinNames(widest)} am größten (${widest[0].datasheet.latitudeEv}) vs ${joinNames(tightest)} (${tightest[0].datasheet.latitudeEv}).`,
        es: `${joinNames(widest)} más amplia (${widest[0].datasheet.latitudeEv}) vs ${joinNames(tightest)} (${tightest[0].datasheet.latitudeEv}).`,
      },
    });
  }

  // Macro contrast spread
  if (spreads.contrast.spread >= 2) {
    const punchiest = films.filter((f) => f.metrics.contrast === spreads.contrast.max);
    const flattest = films.filter((f) => f.metrics.contrast === spreads.contrast.min);
    candidates.push({
      key: 'contrast',
      priority: 70,
      label: {
        en: 'Macro contrast',
        hu: 'Fő kontraszt',
        de: 'Kontrast',
        es: 'Contraste',
      },
      summary: {
        en: `${joinNames(punchiest)} highest (${spreads.contrast.max}/10) vs ${joinNames(flattest)} (${spreads.contrast.min}/10).`,
        hu: `${joinNames(punchiest)} a legerősebb (${spreads.contrast.max}/10) vs ${joinNames(flattest)} (${spreads.contrast.min}/10).`,
        de: `${joinNames(punchiest)} am höchsten (${spreads.contrast.max}/10) vs ${joinNames(flattest)} (${spreads.contrast.min}/10).`,
        es: `${joinNames(punchiest)} mayor (${spreads.contrast.max}/10) vs ${joinNames(flattest)} (${spreads.contrast.min}/10).`,
      },
    });
  }

  // True EI vs Box Speed
  const belowBox = films.filter((f) => f.datasheet.trueIsoValue <= f.iso * 0.85);
  const atBox = films.filter((f) => f.datasheet.trueIsoValue > f.iso * 0.85);
  if (belowBox.length > 0 && atBox.length > 0) {
    candidates.push({
      key: 'true-ei',
      priority: 66,
      label: {
        en: 'True EI',
        hu: 'Valós EI',
        de: 'Reale EI',
        es: 'EI real',
      },
      summary: {
        en: `${joinNames(belowBox)} tests below Box Speed (${belowBox[0].datasheet.trueIso}).`,
        hu: `${joinNames(belowBox)} a Box Speed alatt mérhető (${belowBox[0].datasheet.trueIso}).`,
        de: `${joinNames(belowBox)} liegt real unter Box Speed (${belowBox[0].datasheet.trueIso}).`,
        es: `${joinNames(belowBox)} rinde por debajo de Box Speed (${belowBox[0].datasheet.trueIso}).`,
      },
    });
  }

  // Reciprocity gap
  const maxRecip = Math.max(...films.map((f) => f.datasheet.reciprocityRank));
  const minRecip = Math.min(...films.map((f) => f.datasheet.reciprocityRank));
  if (maxRecip - minRecip >= 2) {
    const best = films.filter((f) => f.datasheet.reciprocityRank === maxRecip);
    const worst = films.filter((f) => f.datasheet.reciprocityRank === minRecip);
    candidates.push({
      key: 'reciprocity',
      priority: 60,
      label: {
        en: 'Reciprocity',
        hu: 'Reciprocity',
        de: 'Reciprocity',
        es: 'Reciprocity',
      },
      summary: {
        en: `${joinNames(best)} wins long exposures (${best[0].datasheet.reciprocity}) vs ${joinNames(worst)} (${worst[0].datasheet.reciprocity}).`,
        hu: `${joinNames(best)} jobb hosszú expónál (${best[0].datasheet.reciprocity}) vs ${joinNames(worst)} (${worst[0].datasheet.reciprocity}).`,
        de: `${joinNames(best)} besser bei Langzeit (${best[0].datasheet.reciprocity}) vs ${joinNames(worst)} (${worst[0].datasheet.reciprocity}).`,
        es: `${joinNames(best)} mejor en larga exposición (${best[0].datasheet.reciprocity}) vs ${joinNames(worst)} (${worst[0].datasheet.reciprocity}).`,
      },
    });
  }

  const differences = candidates.sort((a, b) => b.priority - a.priority).slice(0, 4);

  return { alerts, differences, spreads };
}
