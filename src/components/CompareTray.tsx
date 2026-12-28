import { ArrowRight, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import type { FilmStock } from '../types/film';

interface CompareTrayProps {
  films: FilmStock[];
  onRemove: (filmId: string) => void;
  onClear: () => void;
  onOpenCompare: () => void;
}

export function CompareTray({ films, onRemove, onClear, onOpenCompare }: CompareTrayProps) {
  const { t } = useAppState();

  if (films.length === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-nav-offset z-30 px-3 pb-2 pointer-events-none">
      <div className="max-w-2xl mx-auto pointer-events-auto bg-[#0A0A0C]/96 backdrop-blur-md border border-[#2C2C2E] rounded-[12px] px-3 py-2.5 shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
        <div className="flex items-center gap-2 overflow-x-auto scroll-rail pb-2">
          {films.map((film) => (
            <button
              key={film.id}
              type="button"
              onClick={() => onRemove(film.id)}
              className="inline-flex items-center gap-1.5 shrink-0 px-2 py-1 rounded-[6px] bg-[#141418] border border-[#2C2C2E] text-[12px] text-[#F5F5F7] hover:border-[#6E6E73]"
              aria-label={`${t.catalog.removeCompare}: ${film.name}`}
            >
              <span className="truncate max-w-[130px]">{film.name}</span>
              <span className="font-mono-tech text-[10px] text-[#8E8E93]">{film.iso}</span>
              <X className="w-3 h-3 text-[#6E6E73]" strokeWidth={1.5} />
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClear}
            className="text-[12px] text-[#8E8E93] hover:text-[#F5F5F7] px-1 py-1.5 min-h-[36px]"
          >
            {t.catalog.clearTray}
          </button>

          <button
            type="button"
            onClick={onOpenCompare}
            className="inline-flex items-center justify-center gap-2 px-4 h-[38px] rounded-[8px] bg-[#F5F5F7] text-[#000000] text-[13px] font-semibold tracking-[-0.01em] hover:bg-white transition-colors"
          >
            <span>{t.catalog.compareTrayAction(films.length)}</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}
