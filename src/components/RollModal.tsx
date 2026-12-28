import { useMemo, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { FILM_BY_ID, FILM_STOCKS } from '../data/films';
import { searchFilms } from '../lib/search';
import type { RollEntry, RollStatus, RollVerdict } from '../types/user';

interface RollModalProps {
  initialFilmId?: string;
  editingRoll?: RollEntry | null;
  onClose: () => void;
}

export function RollModal({ initialFilmId, editingRoll, onClose }: RollModalProps) {
  const { t, addRoll, updateRoll, deleteRoll } = useAppState();
  const [filmQuery, setFilmQuery] = useState('');
  const [selectedFilmId, setSelectedFilmId] = useState<string>(
    editingRoll?.filmId ?? initialFilmId ?? '',
  );
  const [status, setStatus] = useState<RollStatus>(editingRoll?.status ?? 'in_camera');
  const [whereBought, setWhereBought] = useState(editingRoll?.whereBought ?? '');
  const [ratedIso, setRatedIso] = useState<string>(
    editingRoll
      ? String(editingRoll.ratedIso)
      : initialFilmId && FILM_BY_ID[initialFilmId]
        ? String(FILM_BY_ID[initialFilmId].iso)
        : '',
  );
  const [verdict, setVerdict] = useState<RollVerdict | undefined>(editingRoll?.verdict);
  const [note, setNote] = useState(editingRoll?.note ?? '');

  const selectedFilm = selectedFilmId ? FILM_BY_ID[selectedFilmId] : undefined;

  const filteredFilms = useMemo(() => searchFilms(FILM_STOCKS, filmQuery), [filmQuery]);

  const handleSelectFilm = (filmId: string) => {
    setSelectedFilmId(filmId);
    const film = FILM_BY_ID[filmId];
    if (film) {
      setRatedIso(String(film.iso));
    }
  };

  const handleSave = () => {
    if (!selectedFilmId || !selectedFilm) return;
    const parsedIso = Number(ratedIso);
    const cleanIso =
      Number.isFinite(parsedIso) && parsedIso > 0 ? Math.round(parsedIso) : selectedFilm.iso;

    const payload = {
      filmId: selectedFilmId,
      status,
      whereBought: whereBought.trim() || undefined,
      ratedIso: cleanIso,
      verdict,
      note: note.trim() || undefined,
    };

    if (editingRoll) {
      updateRoll(editingRoll.id, payload);
    } else {
      addRoll(payload);
    }
    onClose();
  };

  const handleDelete = () => {
    if (!editingRoll) return;
    deleteRoll(editingRoll.id);
    onClose();
  };

  const statusOptions: Array<{ value: RollStatus; label: string }> = [
    { value: 'in_camera', label: t.rolls.statusInCamera },
    { value: 'stash', label: t.rolls.statusStash },
    { value: 'finished', label: t.rolls.statusFinished },
  ];

  const verdictOptions: Array<{ value: RollVerdict; label: string; color: string }> = [
    { value: 'favorite', label: t.rolls.verdictFavorite, color: '#5CC994' },
    { value: 'neutral', label: t.rolls.verdictNeutral, color: '#F5F5F7' },
    { value: 'skip', label: t.rolls.verdictSkip, color: '#E06C65' },
  ];

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/80 backdrop-blur-[2px] flex items-end justify-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={editingRoll ? t.rolls.modalTitleEdit : t.rolls.modalTitleAdd}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] bg-[#0A0A0C] border-t border-[#2C2C2E] rounded-t-[16px] flex flex-col sheet-enter pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 h-[52px] border-b border-[#1C1C1E] flex items-center justify-between shrink-0">
          <h3 className="text-[16px] font-semibold text-[#F5F5F7]">
            {editingRoll ? t.rolls.modalTitleEdit : t.rolls.modalTitleAdd}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.rolls.cancel}
            className="w-10 h-10 -mr-2 flex items-center justify-center text-[#A1A1A6] hover:text-[#F5F5F7]"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-4 py-4 flex flex-col gap-4">
          {/* Film Selector */}
          <div>
            <label className="block text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] mb-1.5">
              {t.rolls.filmLabel}
            </label>
            {selectedFilm ? (
              <div className="flex items-center justify-between px-3 py-2.5 bg-[#000000] border border-[#2C2C2E] rounded-[8px]">
                <span className="text-[14px] font-medium text-[#F5F5F7]">
                  {selectedFilm.brand} {selectedFilm.name}{' '}
                  <span className="font-mono-tech text-[11px] text-[#6E6E73] ml-1">
                    {selectedFilm.iso}
                  </span>
                </span>
                {!editingRoll ? (
                  <button
                    type="button"
                    onClick={() => setSelectedFilmId('')}
                    className="text-[12px] text-[#A1A1A6] hover:text-[#F5F5F7]"
                  >
                    {t.catalog.clearTray}
                  </button>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <input
                  type="search"
                  value={filmQuery}
                  onChange={(e) => setFilmQuery(e.target.value)}
                  placeholder={t.rolls.pickFilmPlaceholder}
                  className="w-full h-[42px] px-3 bg-[#000000] border border-[#2C2C2E] rounded-[8px] text-[14px] text-[#F5F5F7] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#F5F5F7]"
                />
                <div className="max-h-[168px] overflow-y-auto border border-[#1C1C1E] rounded-[8px] divide-y divide-[#1C1C1E] bg-[#000000]">
                  {filteredFilms.map((film) => (
                    <button
                      key={film.id}
                      type="button"
                      onClick={() => handleSelectFilm(film.id)}
                      className="w-full px-3 py-2.5 text-left flex items-center justify-between text-[13.5px] text-[#F5F5F7] hover:bg-[#141416]"
                    >
                      <span>
                        {film.brand} {film.name}
                      </span>
                      <span className="font-mono-tech text-[11px] text-[#6E6E73]">{film.iso}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Status */}
          <div>
            <div className="text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] mb-1.5">
              {t.rolls.statusLabel}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {statusOptions.map((opt) => {
                const active = status === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setStatus(opt.value)}
                    className={`min-h-[40px] px-2 rounded-[8px] border text-[12px] font-medium transition-colors ${
                      active
                        ? 'bg-[#F5F5F7] border-[#F5F5F7] text-[#000000]'
                        : 'bg-[#000000] border-[#2C2C2E] text-[#A1A1A6]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Rated ISO + Where Bought */}
          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="roll-iso"
                className="block text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] mb-1.5"
              >
                {t.rolls.ratedIsoLabel}
              </label>
              <input
                id="roll-iso"
                type="number"
                inputMode="numeric"
                min={1}
                max={25600}
                value={ratedIso}
                onChange={(e) => setRatedIso(e.target.value)}
                placeholder={selectedFilm ? String(selectedFilm.iso) : '400'}
                className="w-full h-[42px] px-3 bg-[#000000] border border-[#2C2C2E] rounded-[8px] text-[14px] font-mono-tech text-[#F5F5F7] focus:outline-none focus:border-[#F5F5F7]"
              />
            </div>
            <div className="col-span-2">
              <label
                htmlFor="roll-where"
                className="block text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] mb-1.5"
              >
                {t.rolls.whereBoughtLabel}
              </label>
              <input
                id="roll-where"
                type="text"
                value={whereBought}
                onChange={(e) => setWhereBought(e.target.value)}
                placeholder={t.rolls.whereBoughtPlaceholder}
                className="w-full h-[42px] px-3 bg-[#000000] border border-[#2C2C2E] rounded-[8px] text-[14px] text-[#F5F5F7] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#F5F5F7]"
              />
            </div>
          </div>

          {/* Verdict */}
          <div>
            <div className="text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] mb-1.5">
              {t.rolls.verdictLabel}
            </div>
            <div className="grid grid-cols-3 gap-2">
              {verdictOptions.map((opt) => {
                const active = verdict === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setVerdict(active ? undefined : opt.value)}
                    className={`min-h-[40px] px-2 rounded-[8px] border text-[12px] font-medium transition-colors ${
                      active ? 'bg-[#141418]' : 'bg-[#000000] border-[#2C2C2E] text-[#A1A1A6]'
                    }`}
                    style={
                      active
                        ? { borderColor: opt.color, color: opt.color }
                        : undefined
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 1-line note */}
          <div>
            <label
              htmlFor="roll-note"
              className="block text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] mb-1.5"
            >
              {t.rolls.noteLabel}
            </label>
            <input
              id="roll-note"
              type="text"
              maxLength={140}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.rolls.notePlaceholder}
              className="w-full h-[42px] px-3 bg-[#000000] border border-[#2C2C2E] rounded-[8px] text-[14px] text-[#F5F5F7] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#F5F5F7]"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#1C1C1E] flex items-center gap-2.5 shrink-0">
          {editingRoll ? (
            <button
              type="button"
              onClick={handleDelete}
              aria-label={t.rolls.delete}
              className="w-[44px] h-[44px] rounded-[8px] border border-[#2C2C2E] flex items-center justify-center text-[#E06C65] hover:bg-[#1C1414]"
            >
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={handleSave}
            disabled={!selectedFilmId}
            className="flex-1 h-[44px] rounded-[8px] bg-[#F5F5F7] text-[#000000] text-[14px] font-semibold disabled:opacity-35 disabled:cursor-not-allowed"
          >
            {t.rolls.save}
          </button>
        </div>
      </div>
    </div>
  );
}
