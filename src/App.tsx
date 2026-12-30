import { useMemo, useState } from 'react';
import { BottomNav, type AppTab } from './components/BottomNav';
import { CatalogView } from './components/CatalogView';
import { CompareSheet } from './components/CompareSheet';
import { CompareTray } from './components/CompareTray';
import { FilmDetailSheet } from './components/FilmDetailSheet';
import { GlossaryPopover } from './components/GlossaryPopover';
import { ProfileView } from './components/ProfileView';
import { RollModal } from './components/RollModal';
import { RollsView } from './components/RollsView';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { GlossaryProvider } from './context/GlossaryContext';
import { FILM_BY_ID } from './data/films';
import type { FilmStock } from './types/film';
import type { RollEntry } from './types/user';

function AppShell() {
  const { state, toast, toggleCompare, removeCompare, clearCompare } = useAppState();
  const [activeTab, setActiveTab] = useState<AppTab>('catalog');
  const [compareOpen, setCompareOpen] = useState(false);
  const [detailFilmId, setDetailFilmId] = useState<string | null>(null);
  const [rollModalState, setRollModalState] = useState<{
    open: boolean;
    initialFilmId?: string;
    editingRoll?: RollEntry | null;
  }>({ open: false });

  const selectedFilms = useMemo<FilmStock[]>(
    () => state.compareIds.map((id) => FILM_BY_ID[id]).filter((f): f is FilmStock => Boolean(f)),
    [state.compareIds],
  );

  const activeRollsCount = useMemo(
    () => state.rolls.filter((r) => r.status === 'in_camera').length,
    [state.rolls],
  );

  const detailFilm = detailFilmId ? FILM_BY_ID[detailFilmId] : null;

  return (
    <div className="min-h-dvh bg-[#000000] text-[#F5F5F7]">
      {activeTab === 'catalog' ? (
        <CatalogView onOpenDetail={(filmId) => setDetailFilmId(filmId)} />
      ) : activeTab === 'profile' ? (
        <ProfileView />
      ) : (
        <RollsView
          onAddRoll={() => setRollModalState({ open: true })}
          onEditRoll={(roll) => setRollModalState({ open: true, editingRoll: roll })}
          onOpenDetail={(filmId) => setDetailFilmId(filmId)}
        />
      )}

      {activeTab === 'catalog' && !compareOpen && !detailFilm && !rollModalState.open ? (
        <CompareTray
          films={selectedFilms}
          onRemove={removeCompare}
          onClear={clearCompare}
          onOpenCompare={() => setCompareOpen(true)}
        />
      ) : null}

      <BottomNav
        activeTab={activeTab}
        onChange={(tab) => {
          setActiveTab(tab);
          setCompareOpen(false);
        }}
        activeRollsCount={activeRollsCount}
      />

      {compareOpen ? (
        <CompareSheet
          films={selectedFilms}
          onClose={() => setCompareOpen(false)}
          onOpenDetail={(filmId) => setDetailFilmId(filmId)}
          onRemoveFilm={(filmId) => {
            removeCompare(filmId);
            if (selectedFilms.length <= 1) setCompareOpen(false);
          }}
        />
      ) : null}

      {detailFilm ? (
        <FilmDetailSheet
          film={detailFilm}
          inCompare={state.compareIds.includes(detailFilm.id)}
          onToggleCompare={() => toggleCompare(detailFilm.id)}
          onLogRoll={() =>
            setRollModalState({ open: true, initialFilmId: detailFilm.id, editingRoll: null })
          }
          onSelectFilm={(id) => setDetailFilmId(id)}
          onClose={() => setDetailFilmId(null)}
        />
      ) : null}

      {rollModalState.open ? (
        <RollModal
          initialFilmId={rollModalState.initialFilmId}
          editingRoll={rollModalState.editingRoll}
          onClose={() => setRollModalState({ open: false })}
        />
      ) : null}

      <GlossaryPopover />

      {toast ? (
        <div
          key={toast.id}
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-[calc(80px+env(safe-area-inset-bottom,0px))] z-[80] px-4 py-2 rounded-full bg-[#1C1C1E] border border-[#2C2C2E] text-[12.5px] text-[#F5F5F7] shadow-lg whitespace-nowrap popover-enter"
        >
          {toast.text}
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <AppStateProvider>
      <GlossaryProvider>
        <AppShell />
      </GlossaryProvider>
    </AppStateProvider>
  );
}
