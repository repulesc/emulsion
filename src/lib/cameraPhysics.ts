import type { FilmStock, LocalizedString } from '../types/film';
import type { CameraProfile } from '../types/user';

export type PhysicsSeverity = 'ok' | 'caution' | 'warn';

export interface CameraPhysicsNote {
  severity: PhysicsSeverity;
  text: LocalizedString;
}

export interface CameraPhysicsResult {
  hasCamera: boolean;
  notes: CameraPhysicsNote[];
  worstSeverity: PhysicsSeverity;
}

const STANDARD_STOPS = [1, 1.4, 2, 2.8, 4, 5.6, 8, 11, 16, 22, 32, 45, 64];
const STANDARD_ISO_STEPS = [50, 100, 125, 160, 200, 400, 800, 1600, 3200];

function snapFStop(value: number): number {
  let closest = STANDARD_STOPS[0];
  let minDiff = Math.abs(Math.log2(value / closest));
  for (const stop of STANDARD_STOPS) {
    const diff = Math.abs(Math.log2(value / stop));
    if (diff < minDiff) {
      minDiff = diff;
      closest = stop;
    }
  }
  return closest;
}

export function hasActiveCamera(camera: CameraProfile): boolean {
  return Boolean(camera.maxShutter || camera.fastestAperture || camera.isoSetting);
}

export function evaluateCameraPhysics(
  film: FilmStock,
  camera: CameraProfile,
): CameraPhysicsResult {
  if (!hasActiveCamera(camera)) {
    return {
      hasCamera: false,
      notes: [],
      worstSeverity: 'ok',
    };
  }

  const notes: CameraPhysicsNote[] = [];

  // 1. Sunny 16 minimum aperture at user's max shutter speed
  if (camera.maxShutter) {
    const exactMinF = 16 * Math.sqrt(film.iso / camera.maxShutter);
    const snapped = snapFStop(exactMinF);
    const shutterLabel = `1/${camera.maxShutter}s`;

    if (exactMinF > 18) {
      notes.push({
        severity: 'warn',
        text: {
          en: `Bright sun at ${shutterLabel} needs f/${snapped}+ (f/22 or ND filter required).`,
          hu: `Erős napfényben ${shutterLabel} mellett f/${snapped}+ kell (f/22 vagy ND szűrő ajánlott).`,
          de: `In greller Sonne bei ${shutterLabel} nötig: f/${snapped}+ (f/22 oder ND-Filter).`,
          es: `Sol intenso a ${shutterLabel} exige f/${snapped}+ (usa f/22 o filtro ND).`,
        },
      });
    } else if (exactMinF > 10) {
      notes.push({
        severity: 'caution',
        text: {
          en: `Sunny 16 ceiling at ${shutterLabel} is f/${snapped} — wide-open daytime bokeh is limited.`,
          hu: `Sunny 16 határ ${shutterLabel} mellett f/${snapped} — napfényben szűkebb a nyitott rekesz mozgástér.`,
          de: `Sunny-16-Grenze bei ${shutterLabel}: f/${snapped} — Offenblende tagsüber begrenzt.`,
          es: `Límite Sunny 16 a ${shutterLabel}: f/${snapped}; poca apertura amplia al sol.`,
        },
      });
    } else if (camera.fastestAperture && exactMinF > camera.fastestAperture * 1.4) {
      notes.push({
        severity: 'ok',
        text: {
          en: `Bright sun at ${shutterLabel}: stop down to f/${snapped} (comfortably inside standard lens range).`,
          hu: `Erős napfényben ${shutterLabel}: f/${snapped} rekesz elég (kényelmes tartomány).`,
          de: `In Sonne bei ${shutterLabel}: f/${snapped} genügt (komfortabler Bereich).`,
          es: `Sol intenso a ${shutterLabel}: basta f/${snapped} (rango cómodo).`,
        },
      });
    }
  }

  // 2. Low-light handheld check at 1/60s, EV 6
  if (camera.fastestAperture) {
    const requiredIso = 93.75 * camera.fastestAperture * camera.fastestAperture;
    const stopsShort = Math.log2(requiredIso / film.iso);
    const apLabel = `f/${camera.fastestAperture === 1.7 ? '1.7–1.8' : camera.fastestAperture}`;

    if (stopsShort > 1.0) {
      const roundedStops = Math.max(1, Math.round(stopsShort));
      notes.push({
        severity: 'caution',
        text: {
          en: `Dim indoor (EV 6, 1/60s) at ${apLabel}: ~${roundedStops} EV short — brace, slow shutter, or flash.`,
          hu: `Gyenge beltér (EV 6, 1/60 mp) ${apLabel} mellett: ~${roundedStops} Fé hiány — támaszd meg vagy használj vakut.`,
          de: `Innenlicht (EV 6, 1/60 s) bei ${apLabel}: ~${roundedStops} Blenden knapp — Stativ oder Blitz.`,
          es: `Interior tenue (EV 6, 1/60 s) a ${apLabel}: faltan ~${roundedStops} pasos — trípode o flash.`,
        },
      });
    } else if (film.iso >= 400 && camera.fastestAperture <= 2) {
      notes.push({
        severity: 'ok',
        text: {
          en: `Handles dim indoor EV 6 handheld cleanly at ${apLabel}.`,
          hu: `Gyenge beltéri EV 6 fényben kézből is jól használható ${apLabel} mellett.`,
          de: `Bewältigt Innenlicht EV 6 aus der Hand sauber bei ${apLabel}.`,
          es: `Maneja bien interior tenue EV 6 a mano alzada con ${apLabel}.`,
        },
      });
    }
  }

  // 3. DX-code auto-only body checks
  if (camera.isoSetting === 'dx_auto') {
    if (film.tags.noDxCodeCommon) {
      notes.push({
        severity: 'warn',
        text: {
          en: `Often lacks DX Code — DX-only body defaults to ISO 100 (use DX sticker to rate ISO ${film.iso}).`,
          hu: `Gyakran nincs DX Code — automata gép ISO 100-ra áll (használj DX matricát ISO ${film.iso}-hoz).`,
          de: `Oft ohne DX Code — Automatik wählt ISO 100 (DX-Sticker für ISO ${film.iso} nutzen).`,
          es: `Suele no traer DX Code — cámara auto leerá ISO 100 (usa pegatina DX para ISO ${film.iso}).`,
        },
      });
    } else if (!STANDARD_ISO_STEPS.includes(film.iso)) {
      notes.push({
        severity: 'caution',
        text: {
          en: `Non-standard ISO ${film.iso}; some DX-only cameras round to nearest common step.`,
          hu: `Nem szabványos ISO ${film.iso}; egyes DX-es gépek a legközelebbi lépésre kerekítik.`,
          de: `Sonder-ISO ${film.iso}; manche DX-Kameras runden auf den nächsten Standardschritt.`,
          es: `ISO ${film.iso} poco común; algunas cámaras DX redondean al paso estándar más cercano.`,
        },
      });
    }
  }

  // 4. Physical quirk reminders if camera is configured
  if (film.tags.polyesterLightPiping) {
    notes.push({
      severity: 'caution',
      text: {
        en: 'Clear polyester base light-pipes — load and unload strictly in shade.',
        hu: 'A víztiszta poliészter hordozó vezeti a fényt — árnyékban töltsd be!',
        de: 'Polyesterträger leitet Licht — unbedingt im Schatten laden.',
        es: 'La base de poliéster filtra luz — cargar siempre a la sombra.',
      },
    });
  }

  let worstSeverity: PhysicsSeverity = 'ok';
  if (notes.some((n) => n.severity === 'warn')) {
    worstSeverity = 'warn';
  } else if (notes.some((n) => n.severity === 'caution')) {
    worstSeverity = 'caution';
  }

  return {
    hasCamera: true,
    notes,
    worstSeverity,
  };
}
