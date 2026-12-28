import type { FilmStock } from '../../types/film';
import { BW_FILMS } from './bw';
import { COLOR_NEG_FILMS } from './colorNeg';
import { SLIDE_FILMS } from './slide';
import { CINEMA_FILMS } from './cinema';

export const FILM_STOCKS: FilmStock[] = [
  ...BW_FILMS,
  ...COLOR_NEG_FILMS,
  ...SLIDE_FILMS,
  ...CINEMA_FILMS,
];

export const FILM_BY_ID: Record<string, FilmStock> = Object.fromEntries(
  FILM_STOCKS.map((film) => [film.id, film]),
);
