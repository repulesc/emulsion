import type { LocalizedString } from '../types/film';

export interface GlossaryEntry {
  id: string;
  term: string;
  patterns: string[];
  definition: LocalizedString;
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'box-speed',
    term: 'Box Speed',
    patterns: ['Box Speed', 'box speed'],
    definition: {
      en: 'The manufacturer’s rated ISO printed on the carton for standard development.',
      hu: 'A gyártó által a dobozon megadott névleges ISO-érték szabványos híváshoz.',
      de: 'Die vom Hersteller auf der Verpackung angegebene Nenn-ISO für Standardentwicklung.',
      es: 'La sensibilidad ISO nominal indicada por el fabricante para revelado estándar.',
    },
  },
  {
    id: 't-grain',
    term: 'T-Grain',
    patterns: ['T-Grain', 'tabular grain', 'T-grain'],
    definition: {
      en: 'Flat, tabular silver halide crystals that pack densely for finer grain and higher efficiency at a given ISO.',
      hu: 'Lapos, táblás ezüst-halogenid kristályok, amelyek azonos ISO mellett finomabb szemcsét és jobb fényérzékenységet adnak.',
      de: 'Flache, tabulare Silberhalogenidkristalle, die bei gleicher ISO feineres Korn und höhere Empfindlichkeit ermöglichen.',
      es: 'Cristales planos tabulares de haluro de plata que ofrecen grano más fino y mayor eficiencia a igual ISO.',
    },
  },
  {
    id: 'cubic-grain',
    term: 'Cubic Grain',
    patterns: ['Cubic Grain', 'cubic grain'],
    definition: {
      en: 'Traditional block-shaped silver crystals known for organic texture, rich midtones, and wide processing forgiveness.',
      hu: 'Hagyományos, kocka alakú ezüstkristályok, amelyeket organikus textúra, telt középtónusok és nagy hívási tűrés jellemez.',
      de: 'Traditionelle würfelförmige Silberkristalle mit organischer Textur, reichen Mitteltönen und hoher Verarbeitungstoleranz.',
      es: 'Cristales tradicionales cúbicos de plata conocidos por su textura orgánica, medios tonos ricos y amplia tolerancia.',
    },
  },
  {
    id: 'acutance',
    term: 'Acutance',
    patterns: ['Acutance', 'acutance'],
    definition: {
      en: 'Perceived edge crispness between light and dark boundaries, distinct from fine resolving power.',
      hu: 'A világos és sötét határvonalak észlelt élélessége, amely elkülönül a valódi felbontóképességtől.',
      de: 'Wahrgenommene Kantenschärfe zwischen hellen und dunklen Übergängen, unabhängig von der reinen Auflösung.',
      es: 'Nitidez percibida en los bordes entre zonas claras y oscuras, distinta del poder de resolución puro.',
    },
  },
  {
    id: 'latitude',
    term: 'Latitude',
    patterns: ['Latitude', 'latitude'],
    definition: {
      en: 'How many stops of over- or underexposure a film tolerates while keeping usable highlight and shadow detail.',
      hu: 'Hány fényértéknyi túl- vagy alulexpozíciót visel el a film használható csúcsfény- és árnyékrészlet mellett.',
      de: 'Wie viele Blendenstufen Über- oder Unterbelichtung ein Film ohne Verlust nutzbarer Details verzeiht.',
      es: 'Cuántos pasos de sobre o subexposición tolera una película conservando detalle útil en luces y sombras.',
    },
  },
  {
    id: 'halation',
    term: 'Halation',
    patterns: ['Halation', 'halation'],
    definition: {
      en: 'Glow or red ring around bright highlights caused by light reflecting off the back of the film base.',
      hu: 'Fényudvar vagy vörös gyűrű az erős csúcsfények körül, amelyet a filmhordozó hátuljáról visszaverődő fény okoz.',
      de: 'Lichthof oder roter Saum um helle Lichter durch Reflexion an der Rückseite des Filmträgers.',
      es: 'Halo o aro rojo alrededor de altas luces intensas por reflejo de la luz en la base posterior.',
    },
  },
  {
    id: 'push-pull',
    term: 'Push / Pull',
    patterns: ['Push / Pull', 'Push/Pull', 'push / pull'],
    definition: {
      en: 'Exposing at a higher or lower ISO than rated and adjusting development time to compensate, shifting contrast and grain.',
      hu: 'A névlegesnél magasabb vagy alacsonyabb ISO-n történő expozíció kompenzált hívási idővel, ami változtatja a kontrasztot és szemcsét.',
      de: 'Belichtung bei höherer oder niedrigerer ISO mit angepasster Entwicklungszeit, was Kontrast und Korn verändert.',
      es: 'Exponer a una ISO mayor o menor de la nominal ajustando el tiempo de revelado, alterando contraste y grano.',
    },
  },
  {
    id: 'reciprocity',
    term: 'Reciprocity',
    patterns: ['Reciprocity', 'reciprocity'],
    definition: {
      en: 'Loss of effective sensitivity during long exposures (often over 1 second), requiring extra time beyond meter readings.',
      hu: 'Az effektív fényérzékenység csökkenése hosszú expozíciónál (gyakran 1 mp felett), ami a fénymérőnél hosszabb időt igényel.',
      de: 'Effektiver Empfindlichkeitsverlust bei Langzeitbelichtungen (oft über 1 s), sodass länger belichtet werden muss.',
      es: 'Pérdida de sensibilidad efectiva en exposiciones largas (más de 1 s), requiriendo tiempo adicional al medido.',
    },
  },
  {
    id: 'dmax',
    term: 'Dmax',
    patterns: ['Dmax'],
    definition: {
      en: 'The maximum optical density a film can produce, corresponding to the deepest blacks on prints or scans.',
      hu: 'A film által elérhető maximális optikai sűrűség, amely a legmélyebb feketéket határozza meg.',
      de: 'Die maximale optische Dichte eines Films, entsprechend den tiefsten Schwarztönen in Abzug oder Scan.',
      es: 'La densidad óptica máxima de una película, equivalente a los negros más profundos en copia o escaneo.',
    },
  },
  {
    id: 'c-41',
    term: 'C-41',
    patterns: ['C-41'],
    definition: {
      en: 'The universal color negative development process accepted by almost every photo lab (also used by chromogenic B&W films).',
      hu: 'Az univerzális színes negatív hívási eljárás, amelyet szinte minden labor kínál (kromogén FF filmekhez is).',
      de: 'Der universelle Farbnegativ-Entwicklungsprozess, den nahezu jedes Labor anbietet (auch für chromogene SW-Filme).',
      es: 'El proceso universal de revelado negativo en color disponible en casi cualquier laboratorio (incluye B/N cromogénico).',
    },
  },
  {
    id: 'e-6',
    term: 'E-6',
    patterns: ['E-6'],
    definition: {
      en: 'The chemical reversal process that produces positive color slides meant for direct viewing or projection.',
      hu: 'A fordítós hívási eljárás, amely közvetlenül nézhető vagy vetíthető pozitív színes diaképet eredményez.',
      de: 'Der Umkehrprozess zur Herstellung positiver Farbdias für direkte Betrachtung oder Projektion.',
      es: 'El proceso químico de inversión que genera diapositivas positivas en color para visión o proyección directa.',
    },
  },
  {
    id: 'ecn-2',
    term: 'ECN-2',
    patterns: ['ECN-2'],
    definition: {
      en: 'Motion-picture color negative process using a softer developer and an alkaline pre-bath to remove remjet backing.',
      hu: 'Mozifilmes színes negatív eljárás lágyabb hívóval és a remjet réteg eltávolítására szolgáló előfürdővel.',
      de: 'Kinofilm-Farbnegativprozess mit weicherem Entwickler und alkalischem Vorbad zur Entfernung der Remjet-Schicht.',
      es: 'Proceso de negativo de cine en color con revelador más suave y baño previo alcalino para retirar el remjet.',
    },
  },
  {
    id: 'orthochromatic',
    term: 'Orthochromatic',
    patterns: ['Orthochromatic', 'orthochromatic'],
    definition: {
      en: 'Black-and-white emulsion insensitive to red light, rendering reds nearly black and blues bright.',
      hu: 'A vörös fényre érzéketlen fekete-fehér emulzió, amely a vöröset szinte feketének, a kéket világosnak adja vissza.',
      de: 'Schwarzweiß-Emulsion ohne Rotempfindlichkeit; Rottöne erscheinen fast schwarz, Blautöne hell.',
      es: 'Emulsión en blanco y negro insensible al rojo, que reproduce los rojos casi negros y los azules claros.',
    },
  },
  {
    id: 'remjet',
    term: 'Remjet',
    patterns: ['Remjet', 'remjet'],
    definition: {
      en: 'Black anti-halation carbon layer on cinema film that prevents static and flare and must be washed off before standard C-41 processing.',
      hu: 'Fekete, fényudvar-gátló szénréteg a mozifilmek hátulján, amelyet normál C-41 hívás előtt el kell távolítani.',
      de: 'Schwarze Ruß-Lichthofschutzschicht auf Kinofilm, die vor einem normalen C-41-Prozess zwingend entfernt werden muss.',
      es: 'Capa negra de carbono antihalo en película de cine que debe retirarse antes del revelado C-41 estándar.',
    },
  },
  {
    id: 'dx-code',
    term: 'DX Code',
    patterns: ['DX Code', 'DX code', 'DX-code'],
    definition: {
      en: 'Conductive silver-and-black pattern on 35mm cassettes that tells automatic cameras which ISO speed is loaded.',
      hu: 'A 35 mm-es kazettákon lévő vezető fémminta, amelyről az automata gépek leolvassák a film ISO-értékét.',
      de: 'Leitfähiges Muster auf 35mm-Patronen, mit dem Automatikkameras die eingelegte ISO-Empfindlichkeit erkennen.',
      es: 'Patrón conductor en los chasis de 35 mm que indica automáticamente la sensibilidad ISO a la cámara.',
    },
  },
  {
    id: 'rms',
    term: 'RMS',
    patterns: ['RMS'],
    definition: {
      en: 'Root-Mean-Square granularity measured with a microdensitometer at density 1.0 (lower number = finer film grain).',
      hu: 'Mikrodenzitométerrel 1,0 sűrűségen mért négyzetes középértékű szemcsézettség (kisebb szám = finomabb szemcse).',
      de: 'Diffuse RMS-Körnigkeit, gemessen mit einem Mikrodensitometer bei Dichte 1,0 (kleinerer Wert = feineres Korn).',
      es: 'Granularidad cuadrática media medida con microdensitómetro a densidad 1,0 (menor número = grano más fino).',
    },
  },
  {
    id: 'pgi',
    term: 'PGI',
    patterns: ['PGI'],
    definition: {
      en: 'Kodak’s Print Grain Index for a 4×6" print from 35mm; 25 is near the visual threshold, higher values show more grain.',
      hu: 'A Kodak Print Grain Indexe 35 mm-ről készült 10×15 cm-es nagyításhoz; 25 körül kezd látszani a szemcse.',
      de: 'Kodaks Print Grain Index für einen 10×15-cm-Abzug von 35mm; ab ~25 wird Korn sichtbar, höher bedeutet gröber.',
      es: 'Índice de grano de impresión de Kodak para copias 10×15 cm desde 35 mm; cerca de 25 empieza a percibirse el grano.',
    },
  },
];

export const GLOSSARY_BY_ID: Record<string, GlossaryEntry> = Object.fromEntries(
  GLOSSARY_ENTRIES.map((e) => [e.id, e]),
);

export const SORTED_PATTERN_ENTRIES: Array<{ pattern: string; entry: GlossaryEntry }> =
  GLOSSARY_ENTRIES.flatMap((entry) =>
    entry.patterns.map((pattern) => ({ pattern, entry })),
  ).sort((a, b) => b.pattern.length - a.pattern.length);
