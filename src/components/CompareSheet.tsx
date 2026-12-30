import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { scale10Label } from '../data/i18n';
import { evaluateCameraPhysics, hasActiveCamera } from '../lib/cameraPhysics';
import { analyzeComparison } from '../lib/compareInsights';
import { evaluateFilmFit, hasActivePreferences } from '../lib/matching';
import { getFilmRecall } from '../lib/recall';
import type { FilmMetrics10, FilmStock } from '../types/film';
import { GlossaryText } from './GlossaryText';
import { ProcessBadge } from './ProcessBadge';
import { SegmentBar } from './SegmentBar';

interface CompareSheetProps {
  films: FilmStock[];
  onClose: () => void;
  onOpenDetail: (filmId: string) => void;
  onRemoveFilm: (filmId: string) => void;
}

function deltaHighlight(
  metric: keyof FilmMetrics10,
  value: number,
  spreads: Record<keyof FilmMetrics10, { min: number; max: number; spread: number }>,
  invert = false,
): 'high' | 'low' | 'none' {
  const s = spreads[metric];
  if (!s || s.spread === 0) return 'none';
  if (invert) {
    if (value === s.min) return 'high';
    if (value === s.max) return 'low';
    return 'none';
  }
  if (value === s.max) return 'high';
  if (value === s.min) return 'low';
  return 'none';
}

export function CompareSheet({ films, onClose, onOpenDetail, onRemoveFilm }: CompareSheetProps) {
  const { state, t } = useAppState();
  const locale = state.locale;
  const prefsActive = hasActivePreferences(state.preferences);
  const cameraActive = hasActiveCamera(state.camera);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState<number | null>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const update = () => setViewportWidth(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [films.length]);

  const stickyBannerStyle: React.CSSProperties | undefined = viewportWidth
    ? { width: `${viewportWidth}px` }
    : { width: '100%' };

  const evaluations = films.map((film) => ({
    film,
    fit: evaluateFilmFit(film, state.preferences),
    physics: evaluateCameraPhysics(film, state.camera),
    recall: getFilmRecall(film.id, state.rolls),
  }));

  const analysis = analyzeComparison(films);
  const anyRecall = evaluations.some((item) => item.recall !== null);
  const anyPublishedGrain = films.some((f) => Boolean(f.datasheet.publishedGrain));
  const anyPublishedRes = films.some((f) => Boolean(f.datasheet.publishedResolution));
  const showTieBreaker =
    films.length >= 2 && (analysis.alerts.length > 0 || analysis.differences.length > 0);

  // Column width tuned so 2 stocks fit comfortably on 390px iPhone screen; 3-4 scroll horizontally
  const colMinWidth = films.length <= 2 ? 'min-w-[140px] flex-1' : 'min-w-[150px] w-[150px] shrink-0';

  return (
    <div
      className="fixed inset-0 z-50 bg-[#000000] flex flex-col sheet-enter"
      role="dialog"
      aria-modal="true"
      aria-label={t.compare.title}
    >
      {/* Top Bar */}
      <header className="shrink-0 bg-[#000000] border-b border-[#1C1C1E] pt-safe">
        <div className="max-w-4xl mx-auto px-4 min-h-[52px] py-1.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[16px] font-semibold tracking-[-0.015em] text-[#F5F5F7] leading-tight">
              {t.compare.title}
            </h2>
            <p className="text-[11px] text-[#6E6E73] leading-snug mt-0.5">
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
        <div
          ref={scrollRef}
          className="flex-1 w-full max-w-4xl mx-auto overflow-auto pb-[calc(2rem+env(safe-area-inset-bottom,0px))]"
        >
          <div className="w-max min-w-full">
            {/* Sticky Comparison Header Row (solid opaque black to prevent text bleed) */}
            <div className="sticky top-0 z-20 bg-[#000000] border-b border-[#2C2C2E] flex">
              <div className="w-[90px] shrink-0 px-3 py-3 text-[10px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] sticky left-0 bg-[#000000] z-30 border-r border-[#1C1C1E] flex items-end">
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
              <div
                style={stickyBannerStyle}
                className="sticky left-0 box-border px-4 py-2.5 text-[12px] text-[#A1A1A6] border-b border-[#1C1C1E] bg-[#08080A]"
              >
                {t.compare.needOneMore}
              </div>
            ) : null}

            {/* Counter Tie-Breaker: Lineage Alerts + Key Differences */}
            {showTieBreaker ? (
              <div
                style={stickyBannerStyle}
                className="sticky left-0 box-border px-4 py-3 bg-[#08080A] border-b border-[#2C2C2E] flex flex-col gap-2.5"
              >
                {analysis.alerts.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    {analysis.alerts.map((alert, idx) => (
                      <div key={idx} className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="font-mono-tech text-[9.5px] uppercase tracking-[0.06em] px-1.5 py-[2px] rounded-[3px] border leading-none shrink-0"
                            style={
                              alert.type === 'rebadge'
                                ? {
                                    color: '#E09F5A',
                                    borderColor: 'rgba(224,159,90,0.45)',
                                    backgroundColor: 'rgba(224,159,90,0.06)',
                                  }
                                : {
                                    color: '#A1A1A6',
                                    borderColor: '#2C2C2E',
                                    backgroundColor: '#121214',
                                  }
                            }
                          >
                            {alert.type === 'rebadge'
                              ? t.compare.rebadgeTag
                              : t.compare.sameFactoryTag}
                          </span>
                          <span className="text-[10.5px] font-mono-tech text-[#6E6E73] truncate">
                            {alert.manufacturer}
                          </span>
                        </div>
                        <p className="text-[12px] leading-[1.4] text-[#D1D1D6]">
                          <GlossaryText text={alert.text[locale]} />
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}

                {analysis.differences.length > 0 ? (
                  <div
                    className={`flex flex-col gap-1.5 ${
                      analysis.alerts.length > 0 ? 'pt-2 border-t border-[#1C1C1E]' : ''
                    }`}
                  >
                    <div className="text-[10px] font-mono-tech uppercase tracking-[0.08em] text-[#6E6E73]">
                      {t.compare.keyDifferencesTitle}
                    </div>
                    <ul className="flex flex-col gap-1">
                      {analysis.differences.map((diff) => (
                        <li key={diff.key} className="text-[12px] leading-[1.38] flex items-baseline gap-1.5">
                          <span className="text-[#6E6E73] font-mono-tech text-[10px] shrink-0">•</span>
                          <span className="min-w-0">
                            <span className="text-[#F5F5F7] font-medium">{diff.label[locale]}:</span>{' '}
                            <span className="text-[#A1A1A6]">
                              <GlossaryText text={diff.summary[locale]} />
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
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

            {/* 3. Emulsion, Origin & Process */}
            <CompareRow label={t.compare.rowEmulsionProcess}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 text-[12px] leading-snug flex flex-col gap-1`}
                >
                  <span className="text-[#F5F5F7]">
                    <GlossaryText text={t.emulsionLabels[film.emulsionType]} />
                  </span>
                  <span className="text-[11px] text-[#8E8E93] leading-tight">
                    {film.lineage.manufacturer}
                  </span>
                  <span className="font-mono-tech text-[10.5px] text-[#6E6E73]">
                    {t.coatingTiers[film.lineage.coatingTier]} · {t.baseMaterials[film.datasheet.baseMaterial]}
                  </span>
                  <span className="font-mono-tech text-[10.5px] text-[#6E6E73]">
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

            {/* 4. Compact Datasheet Quick Row */}
            <CompareRow label={t.compare.rowDatasheet}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-2.5 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-1.5`}
                >
                  <MicroSpec label={t.compare.specTrueIso} value={film.datasheet.trueIso} />
                  <MicroSpec label={t.compare.specLatitude} value={film.datasheet.latitudeEv} />
                  <MicroSpec label={t.compare.specPush} value={film.datasheet.pushMaxLabel} />
                  <MicroSpec label={t.compare.specReciprocity} value={film.datasheet.reciprocity} />
                  {anyPublishedGrain ? (
                    <MicroSpec
                      label={t.compare.specLabGrain}
                      value={film.datasheet.publishedGrain ?? '—'}
                    />
                  ) : null}
                  {anyPublishedRes ? (
                    <MicroSpec
                      label={t.compare.specResolution}
                      value={film.datasheet.publishedResolution ?? '—'}
                    />
                  ) : null}
                </div>
              ))}
            </CompareRow>

            {/* 5. Contrast & Midtone Separation */}
            <CompareRow label={t.compare.rowContrast}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-2`}
                >
                  <div>
                    <div className="text-[9.5px] font-mono-tech uppercase text-[#6E6E73] mb-0.5">
                      {t.compare.macroContrastLabel}
                    </div>
                    <SegmentBar
                      value={film.metrics.contrast}
                      label={scale10Label(t.scaleLabels.contrast, film.metrics.contrast)}
                      highlight={deltaHighlight('contrast', film.metrics.contrast, analysis.spreads)}
                      compact
                    />
                  </div>
                  <div>
                    <div className="text-[9.5px] font-mono-tech uppercase text-[#6E6E73] mb-0.5">
                      {t.compare.midtoneLabel}
                    </div>
                    <SegmentBar
                      value={film.metrics.midtoneContrast}
                      label={scale10Label(
                        t.scaleLabels.midtoneContrast,
                        film.metrics.midtoneContrast,
                      )}
                      highlight={deltaHighlight(
                        'midtoneContrast',
                        film.metrics.midtoneContrast,
                        analysis.spreads,
                      )}
                      compact
                    />
                  </div>
                </div>
              ))}
            </CompareRow>

            {/* 6. Highlights */}
            <CompareRow label={t.compare.rowHighlights}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-2`}
                >
                  <div>
                    <div className="text-[9.5px] font-mono-tech uppercase text-[#6E6E73] mb-0.5">
                      {t.compare.highlightRollOffLabel}
                    </div>
                    <SegmentBar
                      value={film.metrics.highlightSoftness}
                      label={scale10Label(
                        t.scaleLabels.highlightSoftness,
                        film.metrics.highlightSoftness,
                      )}
                      highlight={deltaHighlight(
                        'highlightSoftness',
                        film.metrics.highlightSoftness,
                        analysis.spreads,
                      )}
                      compact
                    />
                  </div>
                  <p className="text-[11.5px] leading-[1.4] text-[#D1D1D6]">
                    <GlossaryText text={film.content.highlightsNote[locale]} />
                  </p>
                </div>
              ))}
            </CompareRow>

            {/* 7. Shadows & Blacks */}
            <CompareRow label={t.compare.rowShadows}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-2`}
                >
                  <SegmentBar
                    value={film.metrics.shadowWeight}
                    label={scale10Label(t.scaleLabels.shadowWeight, film.metrics.shadowWeight)}
                    highlight={deltaHighlight(
                      'shadowWeight',
                      film.metrics.shadowWeight,
                      analysis.spreads,
                    )}
                    compact
                  />
                  <p className="text-[11.5px] leading-[1.4] text-[#A1A1A6]">
                    <GlossaryText text={film.content.shadowsNote[locale]} />
                  </p>
                </div>
              ))}
            </CompareRow>

            {/* 8. Grain & Acutance */}
            <CompareRow label={t.compare.rowGrainAcutance}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-2`}
                >
                  <div className="flex flex-col gap-1.5">
                    <div>
                      <div className="text-[9.5px] font-mono-tech uppercase text-[#6E6E73] mb-0.5">
                        {t.detail.metricGrain}
                      </div>
                      <SegmentBar
                        value={film.metrics.grainSize}
                        label={scale10Label(t.scaleLabels.grain, film.metrics.grainSize)}
                        highlight={deltaHighlight(
                          'grainSize',
                          film.metrics.grainSize,
                          analysis.spreads,
                          true,
                        )}
                        compact
                      />
                    </div>
                    <div>
                      <div className="text-[9.5px] font-mono-tech uppercase text-[#6E6E73] mb-0.5">
                        {t.detail.metricAcutance}
                      </div>
                      <SegmentBar
                        value={film.metrics.acutance}
                        label={scale10Label(t.scaleLabels.acutance, film.metrics.acutance)}
                        highlight={deltaHighlight(
                          'acutance',
                          film.metrics.acutance,
                          analysis.spreads,
                        )}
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

            {/* 9. Exposure Latitude */}
            <CompareRow label={t.compare.rowLatitude}>
              {evaluations.map(({ film }) => (
                <div
                  key={film.id}
                  className={`${colMinWidth} px-3 py-3 border-r border-[#1C1C1E] last:border-r-0 flex flex-col gap-1.5`}
                >
                  <SegmentBar
                    value={film.metrics.latitude}
                    label={scale10Label(t.scaleLabels.latitude, film.metrics.latitude)}
                    highlight={deltaHighlight('latitude', film.metrics.latitude, analysis.spreads)}
                    compact
                  />
                  <span className="font-mono-tech text-[11px] text-[#D1D1D6]">
                    {film.datasheet.latitudeEv}
                  </span>
                </div>
              ))}
            </CompareRow>

            {/* 10. Color / Tone Signature */}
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

            {/* 11. Contemporary Consensus */}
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

            {/* Quiet Baseline Note */}
            <div
              style={stickyBannerStyle}
              className="sticky left-0 box-border px-4 py-3 text-[11px] leading-[1.4] text-[#6E6E73]"
            >
              <GlossaryText text={t.compare.baselineNote} />
            </div>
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
        className={`w-[90px] shrink-0 px-3 py-3 text-[11px] font-medium leading-tight sticky left-0 z-[5] bg-[#000000] border-r border-[#1C1C1E] ${
          labelMuted ? 'text-[#8E8E93]' : 'text-[#A1A1A6]'
        }`}
      >
        {label}
      </div>
      <div className="flex flex-1 min-w-0">{children}</div>
    </div>
  );
}

function MicroSpec({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col leading-tight">
      <span className="text-[9.5px] font-mono-tech uppercase tracking-[0.04em] text-[#6E6E73]">
        {label}
      </span>
      <span
        className={`font-mono-tech text-[11px] tabular-nums ${
          value === '—' ? 'text-[#3A3A3C]' : 'text-[#D1D1D6]'
        }`}
      >
        <GlossaryText text={value} />
      </span>
    </div>
  );
}
