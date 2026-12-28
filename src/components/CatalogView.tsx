import { useMemo, useState } from 'react';
import { ChevronDown, Search, Sparkles, X } from 'lucide-react';
import { APP_NAME } from '../config/app';
import { useAppState } from '../context/AppStateContext';
import { FILM_STOCKS } from '../data/films';
import { evaluateFilmFit, hasActivePreferences } from '../lib/matching';
import { getFilmRecall } from '../lib/recall';
import { matchesIsoBucket, searchFilms, type IsoBucket } from '../lib/search';
import type { FilmCategory } from '../types/film';
import { FilmRow } from './FilmRow';

interface CatalogViewProps {
  onOpenDetail: (filmId: string) => void;
}

type CategoryFilter = 'all' | FilmCategory;

export function CatalogView({ onOpenDetail }: CatalogViewProps) {
  const { state, t, toggleCompare, showToast } = useAppState();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [isoBucket, setIsoBucket] = useState<IsoBucket>('any');
  const [isoMenuOpen, setIsoMenuOpen] = useState(false);
  const [bestMatchOnlySort, setBestMatchOnlySort] = useState(false);

  const prefsActive = hasActivePreferences(state.preferences);

  const categoryPills: Array<{ id: CategoryFilter; label: string }> = [
    { id: 'all', label: t.catalog.filterAll },
    { id: 'bw', label: t.catalog.filterBw },
    { id: 'color_neg', label: t.catalog.filterColorNeg },
    { id: 'slide', label: t.catalog.filterSlide },
    { id: 'cinema', label: t.catalog.filterCinema },
  ];

  const isoOptions: Array<{ id: IsoBucket; label: string }> = [
    { id: 'any', label: t.catalog.isoAny },
    { id: 'le100', label: '≤100' },
    { id: '125_250', label: '125–250' },
    { id: '400', label: '400' },
    { id: '800plus', label: '800+' },
  ];

  const rows = useMemo(() => {
    const searched = searchFilms(FILM_STOCKS, query);
    const filtered = searched.filter((film) => {
      if (category !== 'all' && film.category !== category) return false;
      if (!matchesIsoBucket(film.iso, isoBucket)) return false;
      return true;
    });

    const enriched = filtered.map((film, idx) => ({
      film,
      idx,
      fit: evaluateFilmFit(film, state.preferences),
      recall: getFilmRecall(film.id, state.rolls),
    }));

    if (bestMatchOnlySort && prefsActive) {
      enriched.sort((a, b) => {
        if (b.fit.score !== a.fit.score) return b.fit.score - a.fit.score;
        return a.idx - b.idx;
      });
    }

    return enriched;
  }, [query, category, isoBucket, bestMatchOnlySort, prefsActive, state.preferences, state.rolls]);

  const handleResetFilters = () => {
    setQuery('');
    setCategory('all');
    setIsoBucket('any');
    setIsoMenuOpen(false);
    setBestMatchOnlySort(false);
  };

  const handleToggleBestMatch = () => {
    if (!prefsActive) {
      showToast(t.catalog.bestMatchHint);
      return;
    }
    setBestMatchOnlySort((prev) => !prev);
  };

  const isoActiveLabel =
    isoBucket === 'any'
      ? t.catalog.isoPill
      : isoOptions.find((o) => o.id === isoBucket)?.label ?? t.catalog.isoPill;

  return (
    <div className="min-h-dvh bg-[#000000]">
      {/* Sticky Top Search & Filter Rail */}
      <header className="sticky top-0 z-20 bg-[#000000]/96 backdrop-blur-md border-b border-[#1C1C1E] pt-safe">
        <div className="max-w-2xl mx-auto">
          <div className="px-4 pt-3 pb-2 flex items-baseline justify-between gap-3">
            <h1 className="text-[13px] font-mono-tech font-semibold tracking-[0.16em] text-[#F5F5F7]">
              {APP_NAME}
            </h1>
            <span className="text-[11px] font-mono-tech text-[#6E6E73]">
              {t.catalog.resultsCount(rows.length)}
            </span>
          </div>

          {/* Search input */}
          <div className="px-4 pb-2.5">
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-[#6E6E73] absolute left-3 pointer-events-none"
                strokeWidth={1.5}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                aria-label={t.catalog.searchPlaceholder}
                className="w-full h-[40px] pl-9 pr-9 rounded-[8px] bg-[#0A0A0C] border border-[#2C2C2E] text-[14px] text-[#F5F5F7] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#F5F5F7]"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t.catalog.clearSearch}
                  className="absolute right-0 w-9 h-10 flex items-center justify-center text-[#6E6E73] hover:text-[#F5F5F7]"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} />
                </button>
              ) : null}
            </div>
          </div>

          {/* Single-row horizontally scrollable filter pills */}
          <div className="px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto scroll-rail">
            {categoryPills.map((pill) => {
              const active = category === pill.id;
              return (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setCategory(pill.id)}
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

            <button
              type="button"
              onClick={() => setIsoMenuOpen((prev) => !prev)}
              aria-expanded={isoMenuOpen}
              className={`shrink-0 h-[32px] px-3 rounded-full border text-[12px] font-medium font-mono-tech inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                isoBucket !== 'any' || isoMenuOpen
                  ? 'bg-[#141418] border-[#F5F5F7] text-[#F5F5F7]'
                  : 'bg-transparent border-[#2C2C2E] text-[#A1A1A6] hover:text-[#F5F5F7]'
              }`}
            >
              <span>{isoActiveLabel}</span>
              <ChevronDown
                className={`w-3 h-3 transition-transform ${isoMenuOpen ? 'rotate-180' : ''}`}
                strokeWidth={1.5}
              />
            </button>

            <button
              type="button"
              onClick={handleToggleBestMatch}
              aria-pressed={bestMatchOnlySort && prefsActive}
              className={`shrink-0 h-[32px] px-3 rounded-full border text-[12px] font-medium inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                bestMatchOnlySort && prefsActive
                  ? 'bg-[#102119] border-[#5CC994] text-[#5CC994]'
                  : prefsActive
                    ? 'bg-transparent border-[#2C2C2E] text-[#A1A1A6] hover:text-[#F5F5F7]'
                    : 'bg-transparent border-[#1C1C1E] text-[#6E6E73]'
              }`}
            >
              <Sparkles className="w-3 h-3" strokeWidth={1.5} />
              <span>{t.catalog.bestMatch}</span>
            </button>
          </div>

          {/* Inline ISO Selector Drawer */}
          {isoMenuOpen ? (
            <div className="px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto scroll-rail border-t border-[#1C1C1E] pt-2">
              {isoOptions.map((opt) => {
                const active = isoBucket === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setIsoBucket(opt.id);
                      setIsoMenuOpen(false);
                    }}
                    className={`shrink-0 h-[30px] px-2.5 rounded-[6px] border text-[12px] font-mono-tech transition-colors ${
                      active
                        ? 'bg-[#F5F5F7] border-[#F5F5F7] text-[#000000]'
                        : 'bg-[#0A0A0C] border-[#2C2C2E] text-[#A1A1A6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </header>

      {/* Film List */}
      <main
        className={`max-w-2xl mx-auto ${
          state.compareIds.length > 0
            ? 'pb-[calc(180px+env(safe-area-inset-bottom,0px))]'
            : 'pb-[calc(84px+env(safe-area-inset-bottom,0px))]'
        }`}
      >
        {rows.length === 0 ? (
          <div className="px-6 py-16 text-center flex flex-col items-center gap-3">
            <p className="text-[14px] text-[#A1A1A6]">{t.catalog.noResults}</p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="h-[38px] px-4 rounded-[8px] border border-[#2C2C2E] text-[13px] text-[#F5F5F7] hover:border-[#6E6E73]"
            >
              {t.catalog.resetFilters}
            </button>
          </div>
        ) : (
          rows.map(({ film, fit, recall }) => (
            <FilmRow
              key={film.id}
              film={film}
              selected={state.compareIds.includes(film.id)}
              fit={fit}
              recall={recall}
              onOpenDetail={onOpenDetail}
              onToggleCompare={toggleCompare}
            />
          ))
        )}
      </main>
    </div>
  );
}
