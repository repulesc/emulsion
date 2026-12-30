import type { FilmStock, RawFilmStock } from '../../types/film';
import { BW_FILMS } from './bw';
import { BW_EXTENDED_FILMS } from './bwExtended';
import { BW_SPECIALTY_FILMS } from './bwSpecialty';
import { COLOR_NEG_FILMS } from './colorNeg';
import { COLOR_NEG_EXTENDED_FILMS } from './colorNegExtended';
import { SLIDE_FILMS } from './slide';
import { CINEMA_FILMS } from './cinema';
import { FILM_CALIBRATION } from './calibration';

const RAW_FILM_STOCKS: RawFilmStock[] = [
  ...BW_FILMS,
  ...BW_EXTENDED_FILMS,
  ...BW_SPECIALTY_FILMS,
  ...COLOR_NEG_FILMS,
  ...COLOR_NEG_EXTENDED_FILMS,
  ...SLIDE_FILMS,
  ...CINEMA_FILMS,
];

export const FILM_STOCKS: FilmStock[] = RAW_FILM_STOCKS.map((raw) => {
  const cal = FILM_CALIBRATION[raw.id];
  if (!cal) {
    throw new Error(`Missing calibration entry for film stock "${raw.id}"`);
  }
  return {
    ...raw,
    metrics: cal.metrics,
    datasheet: cal.datasheet,
    lineage: cal.lineage,
  };
});

export const FILM_BY_ID: Record<string, FilmStock> = Object.fromEntries(
  FILM_STOCKS.map((film) => [film.id, film]),
);
