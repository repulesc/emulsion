import type { RollEntry } from '../types/user';

export function getFilmRecall(filmId: string, rolls: RollEntry[]): RollEntry | null {
  const finished = rolls
    .filter((r) => r.filmId === filmId && r.status === 'finished' && (r.verdict || (r.note && r.note.trim())))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));

  return finished[0] ?? null;
}

export function getActiveRollCount(filmId: string, rolls: RollEntry[]): number {
  return rolls.filter((r) => r.filmId === filmId && (r.status === 'in_camera' || r.status === 'stash')).length;
}
