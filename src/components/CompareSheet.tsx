import { X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { evaluateCameraPhysics, hasActiveCamera } from '../lib/cameraPhysics';
import { evaluateFilmFit, hasActivePreferences } from '../lib/matching';
import { getFilmRecall } from '../lib/recall';
import type { FilmStock } from '../types/film';
import { GlossaryText } from './GlossaryText';
import { ProcessBadge } from './ProcessBadge';
import { SegmentBar } from './SegmentBar';

interface CompareSheetProps {
  films: FilmStock[];
  onClose: () => void;
  onOpenDetail: (filmId: string) => void;
  onRemoveFilm: (filmId: string) => void;
}

export function CompareSheet({ films, onClose, onOpenDetail, onRemoveFilm }: CompareSheetProps) {
  const { state, t } = useAppState();
  const locale = state.locale;
  const prefsActive = hasActivePreferences(state.preferences);
  const cameraActive = hasActiveCamera(state.camera);

  const evaluations = films.map((film) => ({
    film,
    fit: evaluateFilmFit(film, state.preferences),
    physics: evaluateCameraPhysics(film, state.camera),
    recall: getFilmRecall(film.id, state.rolls),
  }));

  const anyRecall = evaluations.some((item) => item.recall !== null);

  // Column width tuned so 2 stocks fit comfortably on 390px iPhone screen; 3-4 scroll horizontally
  const colMinWidth = films.length <= 2 ? 'min-w-[144px] flex-1' : 'min-w-[148px] w-[148px] shrink-0';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#000000] flex flex-col sheet-enter"
      role="dialog"
      aria-modal="true"
      aria-label={t.compare.title}
    >
      {/* Top Bar */}
      <header className="shrink-0 bg-[#000000]/95 backdrop-blur-md border-b border-[#1C1C1E] pt-safe">
        <div className="max-w-4xl mx-auto px-4 h-[52px] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#F5F5F7] leading-tight">
              {t.compare.title}
            </h2>
            <p className="text-[11px] text-[#6E6E73] leading-tight">
              {t.compare.subtitle(films.length)} · {t.compare.tapHeaderHint}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.compare.close}
            className="w-10 h-10 -mr-2 flex items-center justify-center text-[#A1A1A6] hover:text-[#F5F5F7] shrink-0"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>
      </header>

      {films.length === 0 ? (
        <div className="flex-1 flex items-center justify-center px-6 text-center text-[14px] text-[#A1A1A6]">
          {t.compare.needOneMore}
        </div>
      ) : (
        <div className="flex-1 overflow-auto pb-[calc(2rem+env(safe-area-inset-bottom,0px))]">
          <div className="max-w-4xl mx-auto">
            {/* Sticky Comparison Header Row */}
            <div className="sticky top-0 z-10 bg-[#000000]/98 backdrop-blur-md border-b border-[#2C2C2E] flex">
              <div className="w-[88px] shrink-0 px-3 py-3 text-[10px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] sticky left-0 bg-[#000000] z-20 border-r border-[#1C1C1E] flex items-end">
                {films.length === 1 ? '1' : `${films.length}×`}
              </div>
              <div className="flex flex-1 min-w-0">
                {evaluations.map(({ film }) => (
                  <div
                    key={film.id}
                    className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-1.5`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => onOpenDetail(film.id)}
                        className="text-left min-w-0 group"
                      >
                        <div className="text-[11px] text-[#6E6E73] leading-tight truncate">
                          {film.brand}
                        </div>
                        <div className="text-[13px] font-semibold text-[#F5F5F7] leading-snug group-hover:underline underline-offset-2">
                          {film.name}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFilm(film.id)}
                        aria-label={`${t.catalog.removeCompare}: ${film.name}`}
                        className="w-6 h-6 -mr-1 -mt-0.5 flex items-center justify-center text-[#6E6E73] hover:text-[#F5F5F7] shrink-0"
                      >
                        <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono-tech text-[10px] text-[#F5F5F7] bg-[#141416] border border-[#2C2C2E] px-1.5 py-[2px] rounded-[3px] leading-none">
                        {film.iso}
                      </span>
                      <ProcessBadge process={film.process} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {films.length === 1 ? (
              <div className="px-4 py-2.5 text-[12px] text-[#A1A1A6] border-b border-[#1C1C1E] bg-[#0A0A0C]">
                {t.compare.needOneMore}
              </div>
            ) : null}

            {/* Optional Recall Note Row */}
            {anyRecall ? (
              <CompareRow label={t.compare.rowYourNote} labelMuted>
                {evaluations.map(({ film, recall }) => (
                  <div
                    key={film.id}
                    className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 text-[12px] leading-snug`}
                  >
                    {recall ? (
                      <div className="flex flex-col gap-1">
                        {recall.verdict ? (
                          <span
                            className="font-mono-tech text-[10px] uppercase tracking-[0.04em] font-medium"
                            style={{
                              color:
                                recall.verdict === 'favorite'
                                  ? '#5CC994'
                                  : recall.verdict === 'skip'
                                    ? '#E06C65'
                                    : '#A1A1A6',
                            }}
                          >
                            {recall.verdict === 'favorite'
                              ? t.rolls.verdictFavorite
                              : recall.verdict === 'skip'
                                ? t.rolls.verdictSkip
                                : t.rolls.verdictNeutral}
                          </span>
                        ) : null}
                        {recall.note?.trim() ? (
                          <p className="text-[#D1D1D6]">{recall.note.trim()}</p>
                        ) : null}
                      </div>
                    ) : (
                      <span className="text-[#3A3A3C]">—</span>
                    )}
                  </div>
                ))}
              </CompareRow>
            ) : null}

            {/* 1. Profile Fit */}
            {prefsActive ? (
              <CompareRow label={t.compare.rowProfileFit}>
                {evaluations.map(({ film, fit }) => (
                  <div
                    key={film.id}
                    className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 text-[12px] leading-snug flex flex-col gap-1.5`}
                  >
                    {fit.pros.length === 0 && fit.cons.length === 0 ? (
                      <span className="text-[#6E6E73]">—</span>
                    ) : (
                      <>
                        {fit.pros.map((p, idx) => (
                          <div key={`p-${idx}`} className="flex items-start gap-1.5 text-[#5CC994]">
                            <span className="font-mono-tech shrink-0">+</span>
                            <span className="text-[#D1D1D6]">
                              <GlossaryText text={p[locale]} />
                            </span>
                          </div>
                        ))}
                        {fit.cons.map((c, idx) => (
                          <div key={`c-${idx}`} className="flex items-start gap-1.5 text-[#E06C65]">
                            <span className="font-mono-tech shrink-0">−</span>
                            <span className="text-[#D1D1D6]">
                              <GlossaryText text={c[locale]} />
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                ))}
              </CompareRow>
            ) : null}

            {/* 2. Camera Physics Note */}
            {cameraActive ? (
              <CompareRow label={t.compare.rowCameraPhysics}>
                {evaluations.map(({ film, physics }) => (
                  <div
                    key={film.id}
                    className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 text-[12px] leading-snug flex flex-col gap-1.5`}
                  >
                    {physics.notes.length === 0 ? (
                      <span className="text-[#5CC994]">OK</span>
                    ) : (
                      physics.notes.map((n, idx) => (
                        <div
                          key={idx}
                          className="text-[11.5px] leading-snug"
                          style={{
                            color:
                              n.severity === 'warn'
                                ? '#E06C65'
                                : n.severity === 'caution'
                                  ? '#E09F5A'
                                  : '#A1A1A6',
                          }}
                        >
                          <GlossaryText text={n.text[locale]} />
                        </div>
                      ))
                    )}
                  </div>
                ))}
              </CompareRow>
            ) : null}

            {/* 3. Emulsion & Process */}
            <CompareRow label={t.compare.rowEmulsionProcess}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 text-[12px] leading-snug flex flex-col gap-1`}
                >
                  <span className="text-[#F5F5F7]">
                    <GlossaryText text={t.emulsionLabels[film.emulsionType]} />
                  </span>
                  <span className="font-mono-tech text-[11px] text-[#6E6E73]">
                    {film.formats.join(' / ')} · {'€'.repeat(film.priceTier)}
                  </span>
                  {film.tags.hasRemjet ? (
                    <span className="text-[11px] text-[#E09F5A] font-medium">
                      <GlossaryText text={t.detail.remjetBadge} /> ({film.process})
                    </span>
                  ) : null}
                </div>
              ))}
            </CompareRow>

            {/* 4. Contrast */}
            <CompareRow label={t.compare.rowContrast}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-1`}
                >
                  <SegmentBar
                    value={film.metrics.contrast}
                    label={t.scaleLabels.contrast[film.metrics.contrast - 1]}
                    compact
                  />
                </div>
              ))}
            </CompareRow>

            {/* 5. Highlights */}
            <CompareRow label={t.compare.rowHighlights}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 text-[12px] leading-[1.4] text-[#D1D1D6]`}
                >
                  <GlossaryText text={film.content.highlightsNote[locale]} />
                </div>
              ))}
            </CompareRow>

            {/* 6. Shadows & Blacks */}
            <CompareRow label={t.compare.rowShadows}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-2`}
                >
                  <SegmentBar
                    value={film.metrics.shadowWeight}
                    label={t.scaleLabels.shadowWeight[film.metrics.shadowWeight - 1]}
                    compact
                  />
                  <p className="text-[11.5px] leading-[1.4] text-[#A1A1A6]">
                    <GlossaryText text={film.content.shadowsNote[locale]} />
                  </p>
                </div>
              ))}
            </CompareRow>

            {/* 7. Grain & Acutance */}
            <CompareRow label={t.compare.rowGrainAcutance}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-2`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div>
                      <div className="text-[10px] font-mono-tech uppercase text-[#6E6E73] mb-0.5">
                        {t.detail.metricGrain}
                      </div>
                      <SegmentBar
                        value={film.metrics.grainSize}
                        label={t.scaleLabels.grain[film.metrics.grainSize - 1]}
                        compact
                      />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono-tech uppercase text-[#6E6E73] mb-0.5">
                        {t.detail.metricAcutance}
                      </div>
                      <SegmentBar
                        value={film.metrics.acutance}
                        label={t.scaleLabels.acutance[film.metrics.acutance - 1]}
                        compact
                      />
                    </div>
                  </div>
                  <p className="text-[11.5px] leading-[1.4] text-[#A1A1A6]">
                    <GlossaryText text={film.content.grainClarityNote[locale]} />
                  </p>
                </div>
              ))}
            </CompareRow>

            {/* 8. Exposure Latitude */}
            <CompareRow label={t.compare.rowLatitude}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-1`}
                >
                  <SegmentBar
                    value={film.metrics.latitude}
                    label={t.scaleLabels.latitude[film.metrics.latitude - 1]}
                    compact
                  />
                </div>
              ))}
            </CompareRow>

            {/* 9. Color / Tone Signature */}
            <CompareRow label={t.compare.rowSignature}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 text-[12px] leading-[1.4] text-[#D1D1D6]`}
                >
                  <GlossaryText text={film.content.colorOrToneSignature[locale]} />
                </div>
              ))}
            </CompareRow>

            {/* 10. Contemporary Consensus */}
            <CompareRow label={t.compare.rowConsensus}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 text-[12px] leading-[1.4] text-[#A1A1A6]`}
                >
                  <GlossaryText text={film.content.consensusVibe[locale]} />
                </div>
              ))}
            </CompareRow>
          </div>
        </div>
      )}
    </div>
  );
}

function CompareRow({
  label,
  labelMuted = false,
  children,
}: {
  label: string;
  labelMuted?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="flex border-b border-[#1C1C1E]">
      <div
        className={`w-[88px] shrink-0 px-3 py-3 text-[11px] font-medium leading-tight sticky left-0 z-[5] bg-[#000000] border-r border-[#1C1C1E] ${
          labelMuted ? 'text-[#8E8E93]' : 'text-[#A1A1A6]'
        }`}
      >
        {label}
      </div>
      <div className="flex flex-1 min-w-0">{children}</div>
    </div>
  );
}
