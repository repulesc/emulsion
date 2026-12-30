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

  // Contrast (Scale10)
  if (prefs.contrast === 'low') {
    if (m.contrast <= 4) {
      score += 2;
      pros.push({
        en: `Low, controlled native contrast (${m.contrast}/10)`,
        hu: `Alacsony, kontrollált alapkontraszt (${m.contrast}/10)`,
        de: `Niedriger, kontrollierter Grundkontrast (${m.contrast}/10)`,
        es: `Contraste nativo bajo y controlado (${m.contrast}/10)`,
      });
    } else if (m.contrast <= 6) {
      score += 0;
    } else {
      score -= 2;
      cons.push({
        en: `Punchy native contrast (${m.contrast}/10)`,
        hu: `Erős alapkontraszt (${m.contrast}/10)`,
        de: `Kräftiger Grundkontrast (${m.contrast}/10)`,
        es: `Contraste nativo elevado (${m.contrast}/10)`,
      });
    }
  } else if (prefs.contrast === 'balanced') {
    if (m.contrast >= 5 && m.contrast <= 6) {
      score += 2;
      pros.push({
        en: `Balanced native contrast (${m.contrast}/10)`,
        hu: `Kiegyensúlyozott kontraszt (${m.contrast}/10)`,
        de: `Ausgewogener Kontrast (${m.contrast}/10)`,
        es: `Contraste equilibrado (${m.contrast}/10)`,
      });
    } else if (m.contrast === 4 || m.contrast === 7) {
      score += 1;
    } else {
      score -= 1;
      cons.push({
        en:
          m.contrast <= 3
            ? `Very flat native curve (${m.contrast}/10)`
            : `Graphic high contrast (${m.contrast}/10)`,
        hu:
          m.contrast <= 3
            ? `Nagyon lapos alapgörbe (${m.contrast}/10)`
            : `Grafikus, erős kontraszt (${m.contrast}/10)`,
        de:
          m.contrast <= 3
            ? `Sehr flache Grundkurve (${m.contrast}/10)`
            : `Grafischer Hochkontrast (${m.contrast}/10)`,
        es:
          m.contrast <= 3
            ? `Curva muy plana (${m.contrast}/10)`
            : `Contraste gráfico extremo (${m.contrast}/10)`,
      });
    }
  } else if (prefs.contrast === 'high') {
    if (m.contrast >= 7) {
      score += 2;
      pros.push({
        en: `High, assertive contrast (${m.contrast}/10)`,
        hu: `Határozott, magas kontraszt (${m.contrast}/10)`,
        de: `Starker, knackiger Kontrast (${m.contrast}/10)`,
        es: `Contraste alto y contundente (${m.contrast}/10)`,
      });
    } else if (m.contrast <= 4) {
      score -= 2;
      cons.push({
        en: `Flat base curve needs added contrast (${m.contrast}/10)`,
        hu: `Lapos alapgörbe, utólagos kontrasztot kér (${m.contrast}/10)`,
        de: `Flache Grundkurve benötigt Nachbearbeitung (${m.contrast}/10)`,
        es: `Curva plana que pide contraste adicional (${m.contrast}/10)`,
      });
    }
  }

  // Highlights (Scale10)
  if (prefs.highlights === 'soft') {
    if (m.highlightSoftness >= 7) {
      score += 2;
      pros.push({
        en: `Soft, protected highlight roll-off (${m.highlightSoftness}/10)`,
        hu: `Lágy, védett csúcsfény-lefutás (${m.highlightSoftness}/10)`,
        de: `Weicher, geschützter Lichterabfall (${m.highlightSoftness}/10)`,
        es: `Transición de altas luces suave y protegida (${m.highlightSoftness}/10)`,
      });
    } else if (m.highlightSoftness <= 4) {
      score -= 2;
      cons.push({
        en: `Highlights clip quickly when pushed (${m.highlightSoftness}/10)`,
        hu: `A csúcsfények gyorsabban kiéghetnek (${m.highlightSoftness}/10)`,
        de: `Lichter brennen schneller aus (${m.highlightSoftness}/10)`,
        es: `Las altas luces recortan pronto (${m.highlightSoftness}/10)`,
      });
    }
  } else if (prefs.highlights === 'crisp') {
    if (m.highlightSoftness <= 6 && m.contrast >= 6) {
      score += 2;
      pros.push({
        en: 'Crisp, lively highlight separation',
        hu: 'Élénk, határozott csúcsfény-elválasztás',
        de: 'Klare, brillante Lichtertrennung',
        es: 'Separación nítida y viva en altas luces',
      });
    } else if (m.highlightSoftness >= 9 && m.contrast <= 4) {
      score -= 1;
      cons.push({
        en: 'Very soft highlights may feel restrained',
        hu: 'A lágy csúcsfények visszafogottabbak lehetnek',
        de: 'Sehr weiche Lichter wirken eventuell zurückhaltend',
        es: 'Luces muy suaves, pueden parecer contenidas',
      });
    }
  }

  // Shadows (Scale10)
  if (prefs.shadows === 'deep') {
    if (m.shadowWeight >= 7) {
      score += 2;
      pros.push({
        en: `Deep, sculptural shadow density (${m.shadowWeight}/10)`,
        hu: `Mély, súlyos árnyéksűrűség (${m.shadowWeight}/10)`,
        de: `Tiefe, dichte Schattenzeichnung (${m.shadowWeight}/10)`,
        es: `Sombras profundas y densas (${m.shadowWeight}/10)`,
      });
    } else if (m.shadowWeight <= 4) {
      score -= 2;
      cons.push({
        en: `Open/light blacks at Box Speed (${m.shadowWeight}/10)`,
        hu: `Nyitottabb, világosabb feketék Box Speed-en (${m.shadowWeight}/10)`,
        de: `Offene, eher helle Tiefen bei Box Speed (${m.shadowWeight}/10)`,
        es: `Negros abiertos a Box Speed (${m.shadowWeight}/10)`,
      });
    }
  } else if (prefs.shadows === 'open') {
    if (m.shadowWeight <= 5 && m.latitude >= 7) {
      score += 2;
      pros.push({
        en: 'Open, forgiving shadow detail',
        hu: 'Nyitott, részletgazdag árnyékok',
        de: 'Offene, detailreiche Schatten',
        es: 'Sombras abiertas con buen detalle',
      });
    } else if (m.shadowWeight >= 9) {
      score -= 2;
      cons.push({
        en: `Dense shadows drop off steeply (${m.shadowWeight}/10)`,
        hu: `A sűrű feketék gyorsan bebukhatnak (${m.shadowWeight}/10)`,
        de: `Dichte Schwärzen kippen rasch ab (${m.shadowWeight}/10)`,
        es: `Negros muy densos que cierran rápido (${m.shadowWeight}/10)`,
      });
    }
  }

  // Texture / Acutance (Scale10)
  if (prefs.texture === 'organic') {
    if (t.isOrganic && m.acutance <= 6) {
      score += 2;
      pros.push({
        en: 'Organic texture with softer Acutance',
        hu: 'Organikus textúra lágyabb Acutance-szal',
        de: 'Organische Textur mit weicherer Acutance',
        es: 'Textura orgánica con Acutance más suave',
      });
    } else if (t.isOrganic && m.acutance <= 8) {
      score += 1;
      pros.push({
        en: 'Classic organic character',
        hu: 'Klasszikus organikus karakter',
        de: 'Klassisch organischer Charakter',
        es: 'Carácter orgánico clásico',
      });
    } else if (t.isClinical || m.acutance >= 9) {
      score -= 2;
      cons.push({
        en: `Clinical sharpness and crisp Acutance (${m.acutance}/10)`,
        hu: `Klinikai élesség és kemény Acutance (${m.acutance}/10)`,
        de: `Klinische Schärfe und harte Acutance (${m.acutance}/10)`,
        es: `Nitidez clínica y Acutance muy marcada (${m.acutance}/10)`,
      });
    }
  } else if (prefs.texture === 'fine_crisp') {
    if (m.grainSize <= 4 && m.acutance >= 7) {
      score += 2;
      pros.push({
        en: 'Fine grain with razor-crisp Acutance',
        hu: 'Finom szemcse és éles Acutance',
        de: 'Feines Korn mit knackiger Acutance',
        es: 'Grano fino y Acutance muy nítida',
      });
    } else if (m.grainSize >= 7) {
      score -= 2;
      cons.push({
        en: `Prominent visible grain (${m.grainSize}/10)`,
        hu: `Jól látható, markáns szemcse (${m.grainSize}/10)`,
        de: `Deutlich sichtbares Korn (${m.grainSize}/10)`,
        es: `Grano claramente visible (${m.grainSize}/10)`,
      });
    }
  } else if (prefs.texture === 'raw_gritty') {
    if (m.grainSize >= 7) {
      score += 2;
      pros.push({
        en: `Raw, pronounced grain character (${m.grainSize}/10)`,
        hu: `Nyers, határozott szemcsekarakter (${m.grainSize}/10)`,
        de: `Rohes, ausgeprägtes Korn (${m.grainSize}/10)`,
        es: `Grano crudo y pronunciado (${m.grainSize}/10)`,
      });
    } else if (m.grainSize <= 2) {
      score -= 2;
      cons.push({
        en: `Almost grainless, clean look (${m.grainSize}/10)`,
        hu: `Szinte szemcsementes, tiszta rajzolat (${m.grainSize}/10)`,
        de: `Nahezu kornloser, sauberer Look (${m.grainSize}/10)`,
        es: `Aspecto casi sin grano y muy limpio (${m.grainSize}/10)`,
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
    } else if (m.latitude >= 7) {
      score += 1;
      pros.push({
        en: `Reliable emulsion with wide Latitude (${film.datasheet.latitudeEv})`,
        hu: `Megbízható emulzió széles Latitude-dal (${film.datasheet.latitudeEv})`,
        de: `Zuverlässige Emulsion mit hoher Latitude (${film.datasheet.latitudeEv})`,
        es: `Emulsión fiable con amplia Latitude (${film.datasheet.latitudeEv})`,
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
    if (film.iso >= 250 && film.iso <= 800 && m.latitude >= 7) {
      score += 2;
      pros.push({
        en: `Flexible ISO ${film.iso} for indoor + outdoor`,
        hu: `Rugalmas ISO ${film.iso} beltérre és kültérre`,
        de: `Flexibel bei ISO ${film.iso} für innen & außen`,
        es: `ISO ${film.iso} versátil para interior y exterior`,
      });
    } else if (film.iso <= 100 || m.latitude <= 4) {
      score -= 1;
      cons.push({
        en:
          film.iso <= 100
            ? `Slow ISO ${film.iso} limits indoor handheld use`
            : `Narrow Latitude (${m.latitude}/10) in mixed light`,
        hu:
          film.iso <= 100
            ? `Lassú ISO ${film.iso} gyenge beltéri fényben`
            : `Szűk Latitude (${m.latitude}/10) vegyes fényben`,
        de:
          film.iso <= 100
            ? `Langsame ISO ${film.iso} begrenzt Innenaufnahmen`
            : `Enge Latitude (${m.latitude}/10) bei Mischlicht`,
        es:
          film.iso <= 100
            ? `ISO ${film.iso} lenta para interior sin trípode`
            : `Latitude estrecha (${m.latitude}/10) en luz mixta`,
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
    if (
      film.iso >= 500 ||
      (film.iso >= 400 && (t.goodPushability || film.datasheet.pushMaxStops >= 2))
    ) {
      score += 2;
      pros.push({
        en:
          film.iso >= 800
            ? `Fast ISO ${film.iso} for dim available light`
            : `Good low-light Push / Pull (${film.datasheet.pushMaxLabel})`,
        hu:
          film.iso >= 800
            ? `Gyors ISO ${film.iso} gyenge fényhez`
            : `Jó Push / Pull tűrés gyenge fényhez (${film.datasheet.pushMaxLabel})`,
        de:
          film.iso >= 800
            ? `Schnelle ISO ${film.iso} für wenig Licht`
            : `Starke Push / Pull Eignung (${film.datasheet.pushMaxLabel})`,
        es:
          film.iso >= 800
            ? `ISO ${film.iso} rápida para poca luz`
            : `Buen Push / Pull para baja luz (${film.datasheet.pushMaxLabel})`,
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
