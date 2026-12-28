import { Check, Plus } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { FilmFitResult } from '../lib/matching';
import type { FilmStock } from '../types/film';
import type { RollEntry } from '../types/user';
import { ProcessBadge } from './ProcessBadge';

interface FilmRowProps {
  film: FilmStock;
  selected: boolean;
  fit: FilmFitResult;
  recall: RollEntry | null;
  onOpenDetail: (filmId: string) => void;
  onToggleCompare: (filmId: string) => void;
}

export function FilmRow({
  film,
  selected,
  fit,
  recall,
  onOpenDetail,
  onToggleCompare,
}: FilmRowProps) {
  const { state, t } = useAppState();
  const locale = state.locale;

  const fitDotColor =
    fit.tier === 'strong' ? '#5CC994' : fit.tier === 'caution' ? '#E06C65' : '#E09F5A';

  const verdictLabel =
    recall?.verdict === 'favorite'
      ? t.rolls.verdictFavorite
      : recall?.verdict === 'skip'
        ? t.rolls.verdictSkip
        : recall?.verdict === 'neutral'
          ? t.rolls.verdictNeutral
          : null;

  const verdictColor =
    recall?.verdict === 'favorite'
      ? '#5CC994'
      : recall?.verdict === 'skip'
        ? '#E06C65'
        : '#A1A1A6';

  return (
    <div className="flex items-center border-b border-[#1C1C1E] transition-colors active:bg-[#0A0A0C]">
      <button
        type="button"
        onClick={() => onOpenDetail(film.id)}
        className="flex-1 min-w-0 text-left py-3.5 pl-4 pr-2 flex flex-col gap-1 focus-visible:outline-none focus-visible:bg-[#0A0A0C]"
      >
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span className="text-[15px] font-medium text-[#F5F5F7] tracking-[-0.015em] leading-snug truncate">
            {film.brand} {film.name}
          </span>
          {fit.hasPreferences ? (
            <span
              className="w-[6px] h-[6px] rounded-full shrink-0"
              style={{ backgroundColor: fitDotColor }}
              title={
                fit.tier === 'strong'
                  ? t.catalog.matchStrong
                  : fit.tier === 'caution'
                    ? t.catalog.matchCaution
                    : t.catalog.matchMixed
              }
            />
          ) : null}
          <span className="font-mono-tech text-[11px] text-[#F5F5F7] bg-[#141416] border border-[#2C2C2E] px-1.5 py-[2px] rounded-[3px] leading-none shrink-0">
            {film.iso}
          </span>
          <ProcessBadge process={film.process} />
        </div>

        <p className="text-[13px] text-[#A1A1A6] leading-[1.35] line-clamp-1 pr-1">
          {film.content.oneLiner[locale]}
        </p>

        {recall ? (
          <div className="flex items-center gap-1.5 text-[11px] leading-tight mt-0.5 truncate">
            <span className="text-[#6E6E73] shrink-0">{t.rolls.previouslyShot}:</span>
            {verdictLabel ? (
              <span className="font-medium shrink-0" style={{ color: verdictColor }}>
                {verdictLabel}
              </span>
            ) : null}
            {recall.note?.trim() ? (
              <span className="text-[#8E8E93] truncate">
                {verdictLabel ? '— ' : ''}
                {recall.note.trim()}
              </span>
            ) : null}
          </div>
        ) : null}
      </button>

      <button
        type="button"
        onClick={() => onToggleCompare(film.id)}
        aria-pressed={selected}
        aria-label={selected ? `${t.catalog.removeCompare}: ${film.name}` : `${t.catalog.addCompare}: ${film.name}`}
        className="w-[52px] min-h-[56px] shrink-0 flex items-center justify-center pr-2"
      >
        <span
          className={`w-[32px] h-[32px] rounded-full border flex items-center justify-center transition-colors ${
            selected
              ? 'bg-[#F5F5F7] border-[#F5F5F7] text-[#000000]'
              : 'bg-transparent border-[#2C2C2E] text-[#A1A1A6] hover:border-[#6E6E73] hover:text-[#F5F5F7]'
          }`}
        >
          {selected ? (
            <Check className="w-4 h-4" strokeWidth={2} />
          ) : (
            <Plus className="w-4 h-4" strokeWidth={1.5} />
          )}
        </span>
      </button>
    </div>
  );
}
