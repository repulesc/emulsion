import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { FILM_BY_ID } from '../data/films';
import type { RollEntry, RollStatus } from '../types/user';
import { ProcessBadge } from './ProcessBadge';

interface RollsViewProps {
  onAddRoll: () => void;
  onEditRoll: (roll: RollEntry) => void;
  onOpenDetail: (filmId: string) => void;
}

type FilterStatus = 'all' | RollStatus;

export function RollsView({ onAddRoll, onEditRoll }: RollsViewProps) {
  const { state, t } = useAppState();
  const [filter, setFilter] = useState<FilterStatus>('all');

  const pills: Array<{ id: FilterStatus; label: string }> = [
    { id: 'all', label: t.rolls.filterAll },
    { id: 'in_camera', label: t.rolls.statusInCamera },
    { id: 'stash', label: t.rolls.statusStash },
    { id: 'finished', label: t.rolls.statusFinished },
  ];

  const visibleRolls = useMemo(() => {
    const list =
      filter === 'all' ? state.rolls : state.rolls.filter((r) => r.status === filter);
    return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [state.rolls, filter]);

  const statusLabel = (s: RollStatus) =>
    s === 'in_camera'
      ? t.rolls.statusInCamera
      : s === 'stash'
        ? t.rolls.statusStash
        : t.rolls.statusFinished;

  return (
    <div className="min-h-dvh bg-[#000000] pb-[calc(88px+env(safe-area-inset-bottom,0px))]">
      <header className="sticky top-0 z-20 bg-[#000000]/96 backdrop-blur-md border-b border-[#1C1C1E] pt-safe">
        <div className="max-w-2xl mx-auto">
          <div className="px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-[#F5F5F7]">
                {t.rolls.title}
              </h1>
              <p className="text-[12.5px] text-[#6E6E73]">{t.rolls.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onAddRoll}
              className="h-[38px] px-3.5 rounded-[8px] bg-[#F5F5F7] text-[#000000] text-[13px] font-semibold inline-flex items-center gap-1.5 shrink-0"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              <span>{t.rolls.addRoll}</span>
            </button>
          </div>

          <div className="px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto scroll-rail">
            {pills.map((pill) => {
              const active = filter === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setFilter(pill.id)}
                  className={`shrink-0 h-[32px] px-3 rounded-full border text-[12px] font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#F5F5F7] border-[#F5F5F7] text-[#000000]'
                      : 'bg-transparent border-[#2C2C2E] text-[#A1A1A6] hover:text-[#F5F5F7]'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto">
        {visibleRolls.length === 0 ? (
          <div className="px-6 py-16 text-center flex flex-col items-center gap-2.5">
            <p className="text-[15px] font-medium text-[#F5F5F7]">{t.rolls.emptyTitle}</p>
            <p className="text-[13px] text-[#6E6E73] max-w-xs leading-[1.45]">
              {t.rolls.emptyBody}
            </p>
            <button
              type="button"
              onClick={onAddRoll}
              className="mt-2 h-[40px] px-4 rounded-[8px] border border-[#2C2C2E] text-[13px] text-[#F5F5F7] hover:border-[#6E6E73]"
            >
              + {t.rolls.addRoll}
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#1C1C1E]">
            {visibleRolls.map((roll) => {
              const film = FILM_BY_ID[roll.filmId];
              const verdictText =
                roll.verdict === 'favorite'
                  ? t.rolls.verdictFavorite
                  : roll.verdict === 'skip'
                    ? t.rolls.verdictSkip
                    : roll.verdict === 'neutral'
                      ? t.rolls.verdictNeutral
                      : null;

              return (
                <button
                  key={roll.id}
                  type="button"
                  onClick={() => onEditRoll(roll)}
                  className="w-full px-4 py-3.5 text-left flex flex-col gap-1 active:bg-[#0A0A0C]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[15px] font-medium text-[#F5F5F7] truncate">
                        {film ? `${film.brand} ${film.name}` : roll.filmId}
                      </span>
                      {film ? <ProcessBadge process={film.process} /> : null}
                    </div>
                    <span className="font-mono-tech text-[11px] text-[#A1A1A6] shrink-0">
                      {t.rolls.isoAt(roll.ratedIso)}
                    </span>
                  </div>

                  <div className="flex items-center flex-wrap gap-x-2.5 gap-y-0.5 text-[12px]">
                    <span className="text-[#6E6E73]">{statusLabel(roll.status)}</span>
                    {roll.whereBought ? (
                      <span className="text-[#6E6E73]">· {roll.whereBought}</span>
                    ) : null}
                    {verdictText ? (
                      <span
                        className="font-medium"
                        style={{
                          color:
                            roll.verdict === 'favorite'
                              ? '#5CC994'
                              : roll.verdict === 'skip'
                                ? '#E06C65'
                                : '#A1A1A6',
                        }}
                      >
                        · {verdictText}
                      </span>
                    ) : null}
                  </div>

                  {roll.note?.trim() ? (
                    <p className="text-[12.5px] text-[#A1A1A6] leading-snug mt-0.5 line-clamp-1">
                      {roll.note.trim()}
                    </p>
                  ) : null}
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
