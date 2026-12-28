import type { FilmStock } from '../types/film';

function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function isSubsequence(needle: string, haystack: string): boolean {
  let ni = 0;
  for (let hi = 0; hi < haystack.length && ni < needle.length; hi++) {
    if (haystack[hi] === needle[ni]) {
      ni++;
    }
  }
  return ni === needle.length;
}

function scoreFilmToken(token: string, film: FilmStock): number {
  const brand = normalize(film.brand);
  const name = normalize(film.name);
  const fullName = `${brand} ${name}`;
  const isoStr = String(film.iso);
  const process = normalize(film.process);
  const category = normalize(film.category.replace('_', ' '));
  const emulsion = normalize(film.emulsionType.replace(/_/g, ' '));
  const aliases = (film.aliases ?? []).map(normalize);

  const semanticTags: string[] = [];
  if (film.tags.hasRemjet) semanticTags.push('remjet');
  if (film.emulsionType === 'extended_red') semanticTags.push('infrared', 'ir');
  if (film.emulsionType === 'ortho') semanticTags.push('ortho', 'orthochromatic');
  if (film.emulsionType === 'slide_reversal') semanticTags.push('slide', 'reversal', 'positive');
  if (film.tags.isLoFi) semanticTags.push('lofi', 'experimental');

  const compactToken = token.replace(/[\s\-_/&]+/g, '');

  if (token === isoStr || token === `iso${isoStr}`) return 110;
  if (aliases.some((a) => a === token)) return 105;
  if (name === token || fullName === token) return 100;
  if (name.startsWith(token) || fullName.startsWith(token)) return 85;
  if (semanticTags.some((tag) => tag === token || tag === compactToken)) return 84;
  if (aliases.some((a) => a.startsWith(token))) return 82;
  if (brand.startsWith(token) || process === token || category === token || compactToken === process) return 75;
  if (process.includes(token) || category.includes(token) || emulsion.includes(token)) return 65;
  if (semanticTags.some((tag) => tag.startsWith(token) && token.length >= 2)) return 62;
  if (isoStr.startsWith(token) && token.length >= 2) return 60;
  if (name.includes(token) || fullName.includes(token)) return 55;
  if (aliases.some((a) => a.includes(token))) return 52;
  if (brand.includes(token)) return 45;

  const compactTarget = `${fullName} ${aliases.join(' ')} ${process} ${category} ${emulsion} ${semanticTags.join(' ')} ${isoStr}`.replace(
    /[\s\-_/&]+/g,
    '',
  );
  if (compactToken.length >= 2 && compactTarget.includes(compactToken)) return 40;
  if (compactToken.length >= 3 && isSubsequence(compactToken, compactTarget)) return 18;

  return 0;
}

export function searchFilms(films: FilmStock[], query: string): FilmStock[] {
  const clean = normalize(query);
  if (!clean) return films;

  const tokens = clean.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return films;

  const scored: Array<{ film: FilmStock; score: number; index: number }> = [];

  films.forEach((film, index) => {
    let total = 0;
    for (const token of tokens) {
      const s = scoreFilmToken(token, film);
      if (s === 0) return;
      total += s;
    }
    scored.push({ film, score: total, index });
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.index - b.index;
  });

  return scored.map((item) => item.film);
}

export type IsoBucket = 'any' | 'le100' | '125_250' | '400' | '800plus';

export function matchesIsoBucket(iso: number, bucket: IsoBucket): boolean {
  switch (bucket) {
    case 'any':
      return true;
    case 'le100':
      return iso <= 100;
    case '125_250':
      return iso >= 125 && iso <= 250;
    case '400':
      return iso === 400;
    case '800plus':
      return iso >= 800;
  }
}
