import type { FilmStock, Locale, LocalizedString } from '../types/film';
import type { UserPreferences } from '../types/user';

export type FitTier = 'strong' | 'mixed' | 'caution';

export interface FilmFitResult {
  hasPreferences: boolean;
  score: number;
  tier: FitTier;
  pros: LocalizedString[];
  cons: LocalizedString[];
}

export function hasActivePreferences(prefs: UserPreferences): boolean {
  return Boolean(
    prefs.contrast ||
      prefs.highlights ||
      prefs.shadows ||
      prefs.texture ||
      prefs.qualityFloor ||
      prefs.lighting,
  );
}

export function evaluateFilmFit(film: FilmStock, prefs: UserPreferences): FilmFitResult {
  if (!hasActivePreferences(prefs)) {
    return {
      hasPreferences: false,
      score: 0,
      tier: 'mixed',
      pros: [],
      cons: [],
    };
  }

  let score = 0;
  const pros: LocalizedString[] = [];
  const cons: LocalizedString[] = [];
  const m = film.metrics;
  const t = film.tags;

  // Contrast
  if (prefs.contrast === 'low') {
    if (m.contrast <= 2) {
      score += 2;
      pros.push({
        en: 'Low, controlled native contrast',
        hu: 'Alacsony, kontrollált alapkontraszt',
        de: 'Niedriger, kontrollierter Grundkontrast',
        es: 'Contraste nativo bajo y controlado',
      });
    } else if (m.contrast === 3) {
      score += 0;
    } else {
      score -= 2;
      cons.push({
        en: `Punchy native contrast (${m.contrast}/5)`,
        hu: `Erős alapkontraszt (${m.contrast}/5)`,
        de: `Kräftiger Grundkontrast (${m.contrast}/5)`,
        es: `Contraste nativo elevado (${m.contrast}/5)`,
      });
    }
  } else if (prefs.contrast === 'balanced') {
    if (m.contrast === 3) {
      score += 2;
      pros.push({
        en: 'Balanced midtone contrast (3/5)',
        hu: 'Kiegyensúlyozott kontraszt (3/5)',
        de: 'Ausgewogener Kontrast (3/5)',
        es: 'Contraste equilibrado (3/5)',
      });
    } else if (m.contrast === 2 || m.contrast === 4) {
      score += 1;
    } else {
      score -= 1;
      cons.push({
        en: m.contrast === 1
          ? 'Very flat native curve (1/5)'
          : 'Graphic high contrast (5/5)',
        hu: m.contrast === 1
          ? 'Nagyon lapos alapgörbe (1/5)'
          : 'Grafikus, erős kontraszt (5/5)',
        de: m.contrast === 1
          ? 'Sehr flache Grundkurve (1/5)'
          : 'Grafischer Hochkontrast (5/5)',
        es: m.contrast === 1
          ? 'Curva muy plana (1/5)'
          : 'Contraste gráfico extremo (5/5)',
      });
    }
  } else if (prefs.contrast === 'high') {
    if (m.contrast >= 4) {
      score += 2;
      pros.push({
        en: `High, assertive contrast (${m.contrast}/5)`,
        hu: `Határozott, magas kontraszt (${m.contrast}/5)`,
        de: `Starker, knackiger Kontrast (${m.contrast}/5)`,
        es: `Contraste alto y contundente (${m.contrast}/5)`,
      });
    } else if (m.contrast <= 2) {
      score -= 2;
      cons.push({
        en: 'Flat base curve needs added contrast',
        hu: 'Lapos alapgörbe, utólagos kontrasztot kér',
        de: 'Flache Grundkurve benötigt Nachbearbeitung',
        es: 'Curva plana que pide contraste adicional',
      });
    }
  }

  // Highlights
  if (prefs.highlights === 'soft') {
    if (m.highlightSoftness >= 4) {
      score += 2;
      pros.push({
        en: 'Soft, protected highlight roll-off',
        hu: 'Lágy, védett csúcsfény-lefutás',
        de: 'Weicher, geschützter Lichterabfall',
        es: 'Transición de altas luces suave y protegida',
      });
    } else if (m.highlightSoftness <= 2) {
      score -= 2;
      cons.push({
        en: 'Highlights clip quickly when pushed',
        hu: 'A csúcsfények gyorsabban kiéghetnek',
        de: 'Lichter brennen schneller aus',
        es: 'Las altas luces recortan pronto',
      });
    }
  } else if (prefs.highlights === 'crisp') {
    if (m.highlightSoftness <= 3 && m.contrast >= 3) {
      score += 2;
      pros.push({
        en: 'Crisp, lively highlight separation',
        hu: 'Élénk, határozott csúcsfény-elválasztás',
        de: 'Klare, brillante Lichtertrennung',
        es: 'Separación nítida y viva en altas luces',
      });
    } else if (m.highlightSoftness === 5 && m.contrast <= 2) {
      score -= 1;
      cons.push({
        en: 'Very soft highlights may feel restrained',
        hu: 'A lágy csúcsfények visszafogottabbak lehetnek',
        de: 'Sehr weiche Lichter wirken eventuell zurückhaltend',
        es: 'Luces muy suaves, pueden parecer contenidas',
      });
    }
  }

  // Shadows
  if (prefs.shadows === 'deep') {
    if (m.shadowWeight >= 4) {
      score += 2;
      pros.push({
        en: 'Deep, sculptural shadow density',
        hu: 'Mély, súlyos árnyéksűrűség',
        de: 'Tiefe, dichte Schattenzeichnung',
        es: 'Sombras profundas y densas',
      });
    } else if (m.shadowWeight <= 2) {
      score -= 2;
      cons.push({
        en: 'Open/light blacks at Box Speed',
        hu: 'Nyitottabb, világosabb feketék Box Speed-en',
        de: 'Offene, eher helle Tiefen bei Box Speed',
        es: 'Negros abiertos a Box Speed',
      });
    }
  } else if (prefs.shadows === 'open') {
    if (m.shadowWeight <= 3 && m.latitude >= 4) {
      score += 2;
      pros.push({
        en: 'Open, forgiving shadow detail',
        hu: 'Nyitott, részletgazdag árnyékok',
        de: 'Offene, detailreiche Schatten',
        es: 'Sombras abiertas con buen detalle',
      });
    } else if (m.shadowWeight >= 5) {
      score -= 2;
      cons.push({
        en: 'Dense shadows drop off steeply',
        hu: 'A sűrű feketék gyorsan bebukhatnak',
        de: 'Dichte Schwärzen kippen rasch ab',
        es: 'Negros muy densos que cierran rápido',
      });
    }
  }

  // Texture / Acutance
  if (prefs.texture === 'organic') {
    if (t.isOrganic && m.acutance <= 3) {
      score += 2;
      pros.push({
        en: 'Organic texture with softer Acutance',
        hu: 'Organikus textúra lágyabb Acutance-szal',
        de: 'Organische Textur mit weicherer Acutance',
        es: 'Textura orgánica con Acutance más suave',
      });
    } else if (t.isOrganic && m.acutance === 4) {
      score += 1;
      pros.push({
        en: 'Classic organic character',
        hu: 'Klasszikus organikus karakter',
        de: 'Klassisch organischer Charakter',
        es: 'Carácter orgánico clásico',
      });
    } else if (t.isClinical || m.acutance === 5) {
      score -= 2;
      cons.push({
        en: 'Clinical sharpness and crisp Acutance',
        hu: 'Klinikai élesség és kemény Acutance',
        de: 'Klinische Schärfe und harte Acutance',
        es: 'Nitidez clínica y Acutance muy marcada',
      });
    }
  } else if (prefs.texture === 'fine_crisp') {
    if (m.grainSize <= 2 && m.acutance >= 4) {
      score += 2;
      pros.push({
        en: 'Fine grain with razor-crisp Acutance',
        hu: 'Finom szemcse és éles Acutance',
        de: 'Feines Korn mit knackiger Acutance',
        es: 'Grano fino y Acutance muy nítida',
      });
    } else if (m.grainSize >= 4) {
      score -= 2;
      cons.push({
        en: `Prominent visible grain (${m.grainSize}/5)`,
        hu: `Jól látható, markáns szemcse (${m.grainSize}/5)`,
        de: `Deutlich sichtbares Korn (${m.grainSize}/5)`,
        es: `Grano claramente visible (${m.grainSize}/5)`,
      });
    }
  } else if (prefs.texture === 'raw_gritty') {
    if (m.grainSize >= 4) {
      score += 2;
      pros.push({
        en: 'Raw, pronounced grain character',
        hu: 'Nyers, határozott szemcsekarakter',
        de: 'Rohes, ausgeprägtes Korn',
        es: 'Grano crudo y pronunciado',
      });
    } else if (m.grainSize <= 1) {
      score -= 2;
      cons.push({
        en: 'Almost grainless, clean look',
        hu: 'Szinte szemcsementes, tiszta rajzolat',
        de: 'Nahezu kornloser, sauberer Look',
        es: 'Aspecto casi sin grano y muy limpio',
      });
    }
  }

  // Quality floor
  if (prefs.qualityFloor === 'reliable_only') {
    if (t.isLoFi) {
      score -= 4;
      cons.push({
        en: 'Experimental / unpredictable lo-fi stock',
        hu: 'Kísérleti, kiszámíthatatlan lo-fi film',
        de: 'Experimenteller, unberechenbarer Lo-Fi-Film',
        es: 'Película lo-fi experimental e impredecible',
      });
    } else if (m.latitude >= 4) {
      score += 1;
      pros.push({
        en: 'Reliable emulsion with wide Latitude',
        hu: 'Megbízható emulzió széles Latitude-dal',
        de: 'Zuverlässige Emulsion mit hoher Latitude',
        es: 'Emulsión fiable con amplia Latitude',
      });
    }
  } else if (prefs.qualityFloor === 'open_experimental') {
    if (t.isLoFi || film.emulsionType === 'ortho' || film.emulsionType === 'extended_red') {
      score += 2;
      pros.push({
        en: 'Distinctive experimental / specialty character',
        hu: 'Karakteres kísérleti / speciális film',
        de: 'Markanter Spezial- oder Experimentierfilm',
        es: 'Carácter distintivo experimental / especial',
      });
    }
  }

  // Primary lighting
  if (prefs.lighting === 'mixed') {
    if (film.iso >= 250 && film.iso <= 800 && m.latitude >= 4) {
      score += 2;
      pros.push({
        en: `Flexible ISO ${film.iso} for indoor + outdoor`,
        hu: `Rugalmas ISO ${film.iso} beltérre és kültérre`,
        de: `Flexibel bei ISO ${film.iso} für innen & außen`,
        es: `ISO ${film.iso} versátil para interior y exterior`,
      });
    } else if (film.iso <= 100 || m.latitude <= 2) {
      score -= 1;
      cons.push({
        en: film.iso <= 100
          ? `Slow ISO ${film.iso} limits indoor handheld use`
          : `Narrow Latitude (${m.latitude}/5) in mixed light`,
        hu: film.iso <= 100
          ? `Lassú ISO ${film.iso} gyenge beltéri fényben`
          : `Szűk Latitude (${m.latitude}/5) vegyes fényben`,
        de: film.iso <= 100
          ? `Langsame ISO ${film.iso} begrenzt Innenaufnahmen`
          : `Enge Latitude (${m.latitude}/5) bei Mischlicht`,
        es: film.iso <= 100
          ? `ISO ${film.iso} lenta para interior sin trípode`
          : `Latitude estrecha (${m.latitude}/5) en luz mixta`,
      });
    }
  } else if (prefs.lighting === 'bright_daylight') {
    if (film.iso <= 250) {
      score += 2;
      pros.push({
        en: `Daylight-friendly ISO ${film.iso} ceiling`,
        hu: `Napfényhez ideális ISO ${film.iso}`,
        de: `Tageslichttaugliche ISO ${film.iso}`,
        es: `ISO ${film.iso} óptima para luz diurna`,
      });
    } else if (film.iso >= 1600) {
      score -= 3;
      cons.push({
        en: `ISO ${film.iso} easily overexposes in bright sun`,
        hu: `ISO ${film.iso} erős napban könnyen túlexponálódik`,
        de: `ISO ${film.iso} überbelichtet in Sonne schnell`,
        es: `ISO ${film.iso} se sobreexpone fácil bajo sol`,
      });
    }
  } else if (prefs.lighting === 'low_light') {
    if (film.iso >= 500 || (film.iso >= 400 && t.goodPushability)) {
      score += 2;
      pros.push({
        en: film.iso >= 800
          ? `Fast ISO ${film.iso} for dim available light`
          : `Good low-light Push / Pull capability`,
        hu: film.iso >= 800
          ? `Gyors ISO ${film.iso} gyenge fényhez`
          : `Jó Push / Pull tűrés gyenge fényhez`,
        de: film.iso >= 800
          ? `Schnelle ISO ${film.iso} für wenig Licht`
          : `Starke Push / Pull Eignung im Dämmerlicht`,
        es: film.iso >= 800
          ? `ISO ${film.iso} rápida para poca luz`
          : `Buen Push / Pull para baja luz`,
      });
    } else if (film.iso <= 160) {
      score -= 3;
      cons.push({
        en: `ISO ${film.iso} needs tripod or flash at night`,
        hu: `ISO ${film.iso} állványt vagy vakut igényel éjjel`,
        de: `ISO ${film.iso} braucht nachts Stativ oder Blitz`,
        es: `ISO ${film.iso} requiere trípode o flash de noche`,
      });
    }
  }

  // Deduplicate keeping top 3 pros/cons for crisp scanability
  let tier: FitTier = 'mixed';
  if (score >= 3 && cons.length === 0) {
    tier = 'strong';
  } else if (score >= 2) {
    tier = 'strong';
  } else if (score <= -2) {
    tier = 'caution';
  } else {
    tier = 'mixed';
  }

  return {
    hasPreferences: true,
    score,
    tier,
    pros: pros.slice(0, 4),
    cons: cons.slice(0, 4),
  };
}

export function getLocalizedList(items: LocalizedString[], locale: Locale): string[] {
  return items.map((item) => item[locale]);
}
