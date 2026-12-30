import { describe, expect, it } from 'bun:test';
import { FILM_BY_ID, FILM_STOCKS } from '../../data/films';
import { GLOSSARY_ENTRIES } from '../../data/glossary';
import { evaluateCameraPhysics } from '../cameraPhysics';
import { analyzeComparison } from '../compareInsights';
import { evaluateFilmFit } from '../matching';
import { getFilmRecall } from '../recall';
import { matchesIsoBucket, searchFilms } from '../search';
import { validatePersistedState } from '../storage/localProvider';
import { DEFAULT_CAMERA, DEFAULT_PREFERENCES, createInitialState } from '../../types/user';
import type { EmulsionType, FilmMetrics10, Locale } from '../../types/film';

const LOCALES: Locale[] = ['en', 'hu', 'de', 'es'];
const METRIC_KEYS: (keyof FilmMetrics10)[] = [
  'contrast',
  'midtoneContrast',
  'highlightSoftness',
  'shadowWeight',
  'grainSize',
  'acutance',
  'latitude',
];

describe('Film catalog integrity', () => {
  it('contains 97 unique film stocks covering all 4 categories and all 9 emulsion types', () => {
    expect(FILM_STOCKS.length).toBe(97);
    const ids = new Set(FILM_STOCKS.map((f) => f.id));
    expect(ids.size).toBe(97);

    expect(FILM_STOCKS.filter((f) => f.category === 'bw').length).toBe(47);
    expect(FILM_STOCKS.filter((f) => f.category === 'color_neg').length).toBe(29);
    expect(FILM_STOCKS.filter((f) => f.category === 'slide').length).toBe(7);
    expect(FILM_STOCKS.filter((f) => f.category === 'cinema').length).toBe(14);

    const expectedEmulsions: EmulsionType[] = [
      'classic_cubic',
      'tabular_tgrain',
      'chromogenic',
      'cinema_bw',
      'cinema_color',
      'slide_reversal',
      'ortho',
      'extended_red',
      'experimental',
    ];
    const emulsions = new Set(FILM_STOCKS.map((f) => f.emulsionType));
    for (const em of expectedEmulsions) {
      expect(emulsions.has(em)).toBe(true);
    }
  });

  it('has complete Scale10 calibration, valid datasheet specs, and valid sibling lineage for all 97 stocks', () => {
    for (const film of FILM_STOCKS) {
      for (const key of METRIC_KEYS) {
        const val = film.metrics[key];
        expect(Number.isInteger(val)).toBe(true);
        expect(val).toBeGreaterThanOrEqual(1);
        expect(val).toBeLessThanOrEqual(10);
      }

      expect(film.datasheet.trueIso.trim().length).toBeGreaterThan(2);
      expect(film.datasheet.trueIsoValue).toBeGreaterThan(0);
      expect(film.datasheet.latitudeEv.trim().length).toBeGreaterThan(2);
      expect(film.datasheet.pushMaxStops).toBeGreaterThanOrEqual(0);
      expect(film.datasheet.pushMaxLabel.trim().length).toBeGreaterThan(2);
      expect(film.datasheet.reciprocity.trim().length).toBeGreaterThan(2);
      expect([1, 2, 3, 4]).toContain(film.datasheet.reciprocityRank);

      expect(film.lineage.manufacturer.trim().length).toBeGreaterThan(2);
      if (film.lineage.siblingIds) {
        for (const sibId of film.lineage.siblingIds) {
          expect(sibId).not.toBe(film.id);
          expect(FILM_BY_ID[sibId]).toBeDefined();
        }
      }
      if (film.lineage.note) {
        for (const locale of LOCALES) {
          expect(film.lineage.note[locale].trim().length).toBeGreaterThan(10);
        }
      }
    }

    // Factual reciprocity verification for Ilford Delta 400 (Harman Dec 2023 chart: p = 1.41)
    expect(FILM_BY_ID['ilford-delta-400'].datasheet.reciprocity).toContain('1.41');
    expect(FILM_BY_ID['ilford-delta-400'].content.deepDive.reciprocity.en).toContain('1.41');

    // Never fabricate RMS/PGI on manufacturers that don't publish them
    expect(FILM_BY_ID['ilford-hp5-plus'].datasheet.publishedGrain).toBeUndefined();
    expect(FILM_BY_ID['kentmere-pan-400'].datasheet.publishedGrain).toBeUndefined();
    expect(FILM_BY_ID['fuji-200'].datasheet.publishedGrain).toBeUndefined();
    expect(FILM_BY_ID['kodak-trix-400'].datasheet.publishedGrain).toBe('RMS 17');
    expect(FILM_BY_ID['kodak-portra-400'].datasheet.publishedGrain).toBe('PGI 37');
  });

  it('has complete, genuinely localized copy across EN, HU, DE, ES for every stock and glossary entry', () => {
    for (const film of FILM_STOCKS) {
      expect(film.content.oneLiner.hu).not.toBe(film.content.oneLiner.en);
      expect(film.content.oneLiner.de).not.toBe(film.content.oneLiner.en);
      expect(film.content.oneLiner.es).not.toBe(film.content.oneLiner.en);

      for (const locale of LOCALES) {
        expect(film.content.oneLiner[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.highlightsNote[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.shadowsNote[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.grainClarityNote[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.colorOrToneSignature[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.consensusVibe[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.deepDive.emulsionDetail[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.deepDive.spectralSensitivity[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.deepDive.halation[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.deepDive.pushPullNote[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.deepDive.reciprocity[locale].trim().length).toBeGreaterThan(10);
        expect(film.content.deepDive.quirksAndTips[locale].trim().length).toBeGreaterThan(10);
      }
    }

    expect(GLOSSARY_ENTRIES.length).toBe(17);
    for (const g of GLOSSARY_ENTRIES) {
      for (const locale of LOCALES) {
        expect(g.definition[locale].trim().length).toBeGreaterThan(15);
      }
    }
  });
});

describe('Comparison tie-breaker & lineage engine', () => {
  it('separates Harman 400 family clearly and triggers rebadge + same-factory alerts', () => {
    const hp5 = FILM_BY_ID['ilford-hp5-plus'];
    const kentmere = FILM_BY_ID['kentmere-pan-400'];
    const pan400 = FILM_BY_ID['ilford-pan-400'];
    const apx400 = FILM_BY_ID['agfaphoto-apx-400'];

    // HP5 Plus must stand clearly above economy cousins
    expect(hp5.metrics.midtoneContrast).toBeGreaterThan(kentmere.metrics.midtoneContrast);
    expect(hp5.metrics.midtoneContrast).toBeGreaterThan(pan400.metrics.midtoneContrast);
    expect(hp5.metrics.latitude).toBeGreaterThan(kentmere.metrics.latitude);
    expect(hp5.metrics.latitude).toBeGreaterThan(pan400.metrics.latitude);
    expect(hp5.metrics.grainSize).toBeLessThan(kentmere.metrics.grainSize);
    expect(hp5.metrics.grainSize).toBeLessThan(pan400.metrics.grainSize);
    expect(hp5.datasheet.pushMaxStops).toBeGreaterThan(kentmere.datasheet.pushMaxStops);
    expect(hp5.datasheet.pushMaxStops).toBeGreaterThan(pan400.datasheet.pushMaxStops);

    // Kentmere 400 vs Ilford Pan 400 are distinct profiles
    expect(JSON.stringify(pan400.metrics)).not.toBe(JSON.stringify(kentmere.metrics));

    const analysis = analyzeComparison([hp5, kentmere, pan400, apx400]);

    const rebadgeAlert = analysis.alerts.find((a) => a.type === 'rebadge');
    expect(rebadgeAlert).toBeDefined();
    expect(rebadgeAlert?.filmIds).toContain('kentmere-pan-400');
    expect(rebadgeAlert?.filmIds).toContain('agfaphoto-apx-400');
    expect(rebadgeAlert?.text.en).toContain('120');

    const factoryAlert = analysis.alerts.find((a) => a.type === 'same_factory');
    expect(factoryAlert).toBeDefined();
    expect(factoryAlert?.manufacturer).toContain('Harman');
    expect(factoryAlert?.text.en).toContain('HP5 Plus');

    const diffKeys = analysis.differences.map((d) => d.key);
    expect(diffKeys).toContain('push');
    expect(diffKeys).toContain('midtone');
    expect(diffKeys).toContain('grain');
    expect(diffKeys).toContain('formats');
  });
});

describe('Fuzzy search & ISO filter', () => {
  it('matches aliases, emulsion names, and semantic chemistry/tag queries', () => {
    expect(searchFilms(FILM_STOCKS, '5222')[0]?.id).toBe('kodak-double-x-5222');
    expect(searchFilms(FILM_STOCKS, 'Double-X')[0]?.id).toBe('kodak-double-x-5222');
    const budachromeResults = searchFilms(FILM_STOCKS, 'Budachrome');
    expect(budachromeResults.length).toBeGreaterThanOrEqual(4);
    expect(budachromeResults.some((f) => f.id === 'kodak-double-x-5222')).toBe(true);
    expect(searchFilms(FILM_STOCKS, 'BwXX')[0]?.id).toBe('kodak-double-x-5222');
    expect(searchFilms(FILM_STOCKS, '5219')[0]?.id).toBe('kodak-vision3-500t');

    expect(searchFilms(FILM_STOCKS, 'Santacolor')[0]?.id).toBe('kodak-aerocolor-125');
    expect(searchFilms(FILM_STOCKS, 'Acros II')[0]?.id).toBe('fuji-acros-ii');
    expect(searchFilms(FILM_STOCKS, 'NC500')[0]?.id).toBe('orwo-wolfen-nc500');
    expect(searchFilms(FILM_STOCKS, '5203')[0]?.id).toBe('kodak-vision3-50d');
    expect(searchFilms(FILM_STOCKS, 'Pro 400H')[0]?.id).toBe('fuji-pro-400h');
    expect(searchFilms(FILM_STOCKS, 'P30')[0]?.id).toBe('ferrania-p30');
    expect(searchFilms(FILM_STOCKS, 'CMS 20')[0]?.id).toBe('adox-cms-20-ii');

    const bwResults = searchFilms(FILM_STOCKS, 'b&w');
    expect(bwResults.some((f) => f.process === 'BW')).toBe(true);
    expect(bwResults.length).toBeGreaterThanOrEqual(47);

    const remjetResults = searchFilms(FILM_STOCKS, 'remjet');
    expect(remjetResults.length).toBeGreaterThanOrEqual(4);
    expect(remjetResults.slice(0, 4).every((f) => f.tags.hasRemjet)).toBe(true);

    const irResults = searchFilms(FILM_STOCKS, 'infrared');
    expect(irResults.some((f) => f.id === 'rollei-infrared-400')).toBe(true);
    expect(irResults.some((f) => f.id === 'ilford-sfx-200')).toBe(true);
    expect(irResults.length).toBeGreaterThanOrEqual(6);
  });

  it('matches ISO buckets accurately', () => {
    expect(matchesIsoBucket(50, 'le100')).toBe(true);
    expect(matchesIsoBucket(100, 'le100')).toBe(true);
    expect(matchesIsoBucket(125, '125_250')).toBe(true);
    expect(matchesIsoBucket(250, '125_250')).toBe(true);
    expect(matchesIsoBucket(400, '400')).toBe(true);
    expect(matchesIsoBucket(500, '800plus')).toBe(false);
    expect(matchesIsoBucket(800, '800plus')).toBe(true);
    expect(matchesIsoBucket(3200, '800plus')).toBe(true);
  });
});

describe('Deterministic preference matching', () => {
  it('scores reliable soft-highlight stocks above lo-fi harsh stocks without hiding them', () => {
    const prefs = {
      ...DEFAULT_PREFERENCES,
      highlights: 'soft' as const,
      qualityFloor: 'reliable_only' as const,
      shadows: 'open' as const,
    };
    const portraFit = evaluateFilmFit(FILM_BY_ID['kodak-portra-400'], prefs);
    const phoenixFit = evaluateFilmFit(FILM_BY_ID['harman-phoenix-200'], prefs);

    expect(portraFit.hasPreferences).toBe(true);
    expect(portraFit.score).toBeGreaterThan(phoenixFit.score);
    expect(portraFit.tier).toBe('strong');
    expect(phoenixFit.tier).toBe('caution');
    expect(phoenixFit.cons.length).toBeGreaterThan(0);
  });

  it('differentiates low-contrast vs high-contrast stocks on Scale10', () => {
    const lowPrefs = { ...DEFAULT_PREFERENCES, contrast: 'low' as const };
    const hp5Fit = evaluateFilmFit(FILM_BY_ID['ilford-hp5-plus'], lowPrefs);
    const triXFit = evaluateFilmFit(FILM_BY_ID['kodak-trix-400'], lowPrefs);
    expect(hp5Fit.score).toBeGreaterThan(triXFit.score);
    expect(hp5Fit.pros.some((p) => p.en.includes('/10'))).toBe(true);
    expect(triXFit.cons.some((c) => c.en.includes('/10'))).toBe(true);
  });
});

describe('Camera physics engine', () => {
  it('flags Sunny 16 ceiling for fast film on 1/1000 Konica T3', () => {
    const konica = {
      ...DEFAULT_CAMERA,
      name: 'Konica T3',
      maxShutter: 1000 as const,
      fastestAperture: 1.7 as const,
      isoSetting: 'manual' as const,
    };
    const delta3200 = evaluateCameraPhysics(FILM_BY_ID['ilford-delta-3200'], konica);
    expect(delta3200.worstSeverity).toBe('warn');
    expect(delta3200.notes[0].text.en).toContain('ND filter');

    const fp4 = evaluateCameraPhysics(FILM_BY_ID['ilford-fp4-plus'], konica);
    expect(fp4.notes.some((n) => n.text.en.includes('EV 6'))).toBe(true);
  });

  it('flags DX-code missing cinema stocks on dx_auto cameras', () => {
    const autoCam = {
      ...DEFAULT_CAMERA,
      isoSetting: 'dx_auto' as const,
    };
    const dxCheck = evaluateCameraPhysics(FILM_BY_ID['kodak-double-x-5222'], autoCam);
    expect(dxCheck.worstSeverity).toBe('warn');
    expect(dxCheck.notes.some((n) => n.text.en.includes('DX Code'))).toBe(true);
  });
});

describe('Smart roll recall & JSON backup validation', () => {
  it('returns latest finished roll verdict/note only', () => {
    const rolls = [
      {
        id: '1',
        filmId: 'kodak-trix-400',
        status: 'in_camera' as const,
        ratedIso: 400,
        note: 'Active roll',
        createdAt: '2026-12-01T00:00:00Z',
        updatedAt: '2026-12-05T00:00:00Z',
      },
      {
        id: '2',
        filmId: 'kodak-trix-400',
        status: 'finished' as const,
        ratedIso: 800,
        verdict: 'skip' as const,
        note: 'Too harsh highlights',
        createdAt: '2026-11-01T00:00:00Z',
        updatedAt: '2026-11-02T00:00:00Z',
      },
    ];
    const recall = getFilmRecall('kodak-trix-400', rolls);
    expect(recall?.id).toBe('2');
    expect(recall?.note).toBe('Too harsh highlights');
  });

  it('validates and sanitizes persisted state backups cleanly', () => {
    const initial = createInitialState();
    initial.locale = 'hu';
    initial.camera.name = 'Konica T3';
    initial.compareIds = ['a', 'b', 'c', 'd', 'e']; // capped to 4
    const validated = validatePersistedState(JSON.parse(JSON.stringify(initial)));
    expect(validated.locale).toBe('hu');
    expect(validated.camera.name).toBe('Konica T3');
    expect(validated.compareIds.length).toBe(4);
    expect(() => validatePersistedState('bad')).toThrow();
  });
});
