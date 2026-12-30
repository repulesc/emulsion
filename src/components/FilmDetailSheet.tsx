import { useState } from 'react';
import { Check, ChevronDown, Film, Plus, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { FILM_BY_ID } from '../data/films';
import { scale10Label } from '../data/i18n';
import { evaluateCameraPhysics, hasActiveCamera } from '../lib/cameraPhysics';
import { displayFilmName } from '../lib/compareInsights';
import { evaluateFilmFit, hasActivePreferences } from '../lib/matching';
import { getFilmRecall } from '../lib/recall';
import type { FilmStock, Scale10 } from '../types/film';
import { GlossaryText } from './GlossaryText';
import { ProcessBadge } from './ProcessBadge';
import { SegmentBar } from './SegmentBar';

interface FilmDetailSheetProps {
  film: FilmStock;
  inCompare: boolean;
  onToggleCompare: () => void;
  onLogRoll: () => void;
  onSelectFilm: (filmId: string) => void;
  onClose: () => void;
}

export function FilmDetailSheet({
  film,
  inCompare,
  onToggleCompare,
  onLogRoll,
  onSelectFilm,
  onClose,
}: FilmDetailSheetProps) {
  const { state, t, toggleCompare } = useAppState();
  const locale = state.locale;
  const [deepDiveOpen, setDeepDiveOpen] = useState(false);

  const prefsActive = hasActivePreferences(state.preferences);
  const cameraActive = hasActiveCamera(state.camera);
  const fit = evaluateFilmFit(film, state.preferences);
  const physics = evaluateCameraPhysics(film, state.camera);
  const recall = getFilmRecall(film.id, state.rolls);

  const siblings = (film.lineage.siblingIds ?? [])
    .map((id) => FILM_BY_ID[id])
    .filter((f): f is FilmStock => Boolean(f));

  const baseValue = film.datasheet.baseNote
    ? `${t.baseMaterials[film.datasheet.baseMaterial]} · ${film.datasheet.baseNote}`
    : t.baseMaterials[film.datasheet.baseMaterial];

  const deepRows: Array<{ label: string; text: string }> = [
    { label: t.detail.deepEmulsion, text: film.content.deepDive.emulsionDetail[locale] },
    { label: t.detail.deepSpectral, text: film.content.deepDive.spectralSensitivity[locale] },
    { label: t.detail.deepHalation, text: film.content.deepDive.halation[locale] },
    { label: t.detail.deepPushPull, text: film.content.deepDive.pushPullNote[locale] },
    { label: t.detail.deepReciprocity, text: film.content.deepDive.reciprocity[locale] },
    { label: t.detail.deepQuirks, text: film.content.deepDive.quirksAndTips[locale] },
  ];

  return (
    <div
      className="fixed inset-0 z-[60] bg-[#000000] flex flex-col sheet-enter"
      role="dialog"
      aria-modal="true"
      aria-label={`${film.brand} ${film.name}`}
    >
      {/* Header */}
      <header className="shrink-0 bg-[#000000]/95 backdrop-blur-md border-b border-[#1C1C1E] pt-safe">
        <div className="max-w-2xl mx-auto px-4 h-[52px] flex items-center justify-between">
          <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#6E6E73]">
            {film.brand}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.detail.close}
            className="w-10 h-10 -mr-2 flex items-center justify-center text-[#A1A1A6] hover:text-[#F5F5F7]"
          >
            <X className="w-5 h-5" strokeWidth={1.5} />
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))]">
        <div className="max-w-2xl mx-auto">
          {/* LAYER 1: Immediate Overview */}
          <section className="px-4 pt-5 pb-5 border-b border-[#1C1C1E]">
            <h2 className="text-[26px] font-semibold tracking-[-0.025em] text-[#F5F5F7] leading-tight">
              {film.name}
            </h2>

            <div className="mt-2.5 flex items-center flex-wrap gap-2">
              <span className="font-mono-tech text-[12px] text-[#F5F5F7] bg-[#141416] border border-[#2C2C2E] px-2 py-[3px] rounded-[4px] leading-none">
                ISO {film.iso}
              </span>
              <ProcessBadge process={film.process} />
              <span className="font-mono-tech text-[11px] text-[#A1A1A6] px-1">
                {film.formats.join(' / ')}
              </span>
              <span className="font-mono-tech text-[11px] text-[#6E6E73]">
                {'€'.repeat(film.priceTier)}
              </span>
            </div>

            <p className="mt-3.5 text-[15px] leading-[1.48] text-[#D1D1D6]">
              <GlossaryText text={film.content.oneLiner[locale]} />
            </p>

            {/* Recall Banner if user previously finished this stock */}
            {recall ? (
              <div className="mt-3.5 px-3 py-2.5 bg-[#0A0A0C] border border-[#2C2C2E] rounded-[8px] flex items-center gap-2 text-[12.5px]">
                <span className="text-[#6E6E73] shrink-0">{t.rolls.recallPrefix}</span>
                {recall.verdict ? (
                  <span
                    className="font-medium shrink-0"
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
                  <span className="text-[#D1D1D6] truncate">
                    {recall.verdict ? '— ' : ''}
                    {recall.note.trim()}
                  </span>
                ) : null}
              </div>
            ) : null}

            {/* Quick Actions */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onToggleCompare}
                className={`h-[44px] rounded-[8px] border flex items-center justify-center gap-2 text-[13.5px] font-medium transition-colors ${
                  inCompare
                    ? 'bg-[#F5F5F7] border-[#F5F5F7] text-[#000000]'
                    : 'bg-[#0A0A0C] border-[#2C2C2E] text-[#F5F5F7] hover:border-[#6E6E73]'
                }`}
              >
                {inCompare ? (
                  <>
                    <Check className="w-4 h-4" strokeWidth={2} />
                    <span>{t.detail.comparedBtn}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" strokeWidth={1.5} />
                    <span>{t.detail.compareBtn.replace(/^\+\s*/, '')}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onLogRoll}
                className="h-[44px] rounded-[8px] border border-[#2C2C2E] bg-[#0A0A0C] text-[#F5F5F7] hover:border-[#6E6E73] flex items-center justify-center gap-2 text-[13.5px] font-medium transition-colors"
              >
                <Film className="w-4 h-4 text-[#A1A1A6]" strokeWidth={1.5} />
                <span>{t.detail.logRollBtn.replace(/^\+\s*/, '')}</span>
              </button>
            </div>
          </section>

          {/* LAYER 2: Core Assessment */}
          <section className="px-4 py-5 flex flex-col gap-5 border-b border-[#1C1C1E]">
            {/* Profile Fit */}
            {prefsActive && (fit.pros.length > 0 || fit.cons.length > 0) ? (
              <div className="bg-[#0A0A0C] border border-[#1C1C1E] rounded-[10px] p-3.5">
                <div className="text-[11px] font-mono-tech uppercase tracking-[0.08em] text-[#6E6E73] mb-2.5">
                  {t.detail.fitTitle}
                </div>
                <div className="flex flex-col gap-1.5 text-[13px] leading-[1.4]">
                  {fit.pros.map((p, i) => (
                    <div key={`p-${i}`} className="flex items-start gap-2">
                      <span className="font-mono-tech text-[#5CC994] font-semibold shrink-0">+</span>
                      <span className="text-[#D1D1D6]">
                        <GlossaryText text={p[locale]} />
                      </span>
                    </div>
                  ))}
                  {fit.cons.map((c, i) => (
                    <div key={`c-${i}`} className="flex items-start gap-2">
                      <span className="font-mono-tech text-[#E06C65] font-semibold shrink-0">−</span>
                      <span className="text-[#D1D1D6]">
                        <GlossaryText text={c[locale]} />
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Camera Physics Check */}
            {cameraActive && physics.notes.length > 0 ? (
              <div className="bg-[#0A0A0C] border border-[#1C1C1E] rounded-[10px] p-3.5">
                <div className="text-[11px] font-mono-tech uppercase tracking-[0.08em] text-[#6E6E73] mb-2">
                  {t.detail.cameraCheckTitle}
                  {state.camera.name ? ` · ${state.camera.name}` : ''}
                </div>
                <div className="flex flex-col gap-1.5 text-[13px] leading-[1.4]">
                  {physics.notes.map((n, i) => (
                    <div
                      key={i}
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
                  ))}
                </div>
              </div>
            ) : null}

            {/* Datasheet Specs Strip */}
            <div>
              <div className="text-[11px] font-mono-tech uppercase tracking-[0.08em] text-[#6E6E73] mb-2.5">
                {t.detail.datasheetTitle}
              </div>
              <div className="grid grid-cols-2 border border-[#1C1C1E] rounded-[8px] overflow-hidden bg-[#08080A]">
                <DatasheetCell label={t.detail.specTrueIso} value={film.datasheet.trueIso} />
                <DatasheetCell label={t.detail.specLatitudeEv} value={film.datasheet.latitudeEv} borderLeft />
                <DatasheetCell label={t.detail.specPushCeiling} value={film.datasheet.pushMaxLabel} borderTop />
                <DatasheetCell label={t.detail.specReciprocity} value={film.datasheet.reciprocity} borderTop borderLeft />
                <DatasheetCell
                  label={t.detail.specBase}
                  value={baseValue}
                  borderTop
                  spanFull={!film.datasheet.publishedGrain && !film.datasheet.publishedResolution}
                />
                {film.datasheet.publishedGrain ? (
                  <DatasheetCell
                    label={t.detail.specPublishedGrain}
                    value={film.datasheet.publishedGrain}
                    borderTop
                    borderLeft
                  />
                ) : null}
                {film.datasheet.publishedResolution ? (
                  <DatasheetCell
                    label={t.detail.specResolution}
                    value={film.datasheet.publishedResolution}
                    borderTop
                    borderLeft={Boolean(!film.datasheet.publishedGrain)}
                    spanFull={Boolean(film.datasheet.publishedGrain)}
                  />
                ) : null}
              </div>
            </div>

            {/* 10-Segment Quantitative Bars */}
            <div>
              <div className="text-[11px] font-mono-tech uppercase tracking-[0.08em] text-[#6E6E73] mb-2.5">
                {t.detail.assessmentTitle}
              </div>
              <div className="divide-y divide-[#1C1C1E] border-t border-b border-[#1C1C1E]">
                <MetricRow
                  label={t.detail.metricContrast}
                  value={film.metrics.contrast}
                  scaleText={scale10Label(t.scaleLabels.contrast, film.metrics.contrast)}
                />
                <MetricRow
                  label={t.detail.metricMidtoneContrast}
                  value={film.metrics.midtoneContrast}
                  scaleText={scale10Label(
                    t.scaleLabels.midtoneContrast,
                    film.metrics.midtoneContrast,
                  )}
                />
                <MetricRow
                  label={t.detail.metricHighlightSoftness}
                  value={film.metrics.highlightSoftness}
                  scaleText={scale10Label(
                    t.scaleLabels.highlightSoftness,
                    film.metrics.highlightSoftness,
                  )}
                />
                <MetricRow
                  label={t.detail.metricShadowWeight}
                  value={film.metrics.shadowWeight}
                  scaleText={scale10Label(t.scaleLabels.shadowWeight, film.metrics.shadowWeight)}
                />
                <MetricRow
                  label={t.detail.metricGrain}
                  value={film.metrics.grainSize}
                  scaleText={scale10Label(t.scaleLabels.grain, film.metrics.grainSize)}
                />
                <MetricRow
                  label={t.detail.metricAcutance}
                  value={film.metrics.acutance}
                  scaleText={scale10Label(t.scaleLabels.acutance, film.metrics.acutance)}
                />
                <MetricRow
                  label={t.detail.metricLatitude}
                  value={film.metrics.latitude}
                  scaleText={scale10Label(t.scaleLabels.latitude, film.metrics.latitude)}
                />
              </div>
              <p className="mt-2 text-[11px] text-[#6E6E73] leading-snug">
                {t.detail.baselineNote}
              </p>
            </div>

            {/* Factory & Lineage */}
            <div className="border-t border-[#1C1C1E] pt-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono-tech uppercase tracking-[0.08em] text-[#6E6E73]">
                  {t.detail.lineageTitle}
                </span>
                <span className="text-[11px] font-mono-tech text-[#A1A1A6]">
                  {t.coatingTiers[film.lineage.coatingTier]}
                </span>
              </div>
              <div className="text-[13px] text-[#F5F5F7] font-medium">
                {film.lineage.manufacturer}
              </div>
              {film.lineage.note ? (
                <p className="text-[12.5px] leading-[1.45] text-[#A1A1A6]">
                  <GlossaryText text={film.lineage.note[locale]} />
                </p>
              ) : null}
              {siblings.length > 0 ? (
                <div className="pt-1 flex flex-col gap-1.5">
                  <span className="text-[10.5px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73]">
                    {t.detail.siblingsLabel}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {siblings.map((sib) => {
                      const sibInCompare = state.compareIds.includes(sib.id);
                      return (
                        <div
                          key={sib.id}
                          className="flex items-center border border-[#2C2C2E] bg-[#0A0A0C] rounded-[6px] overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => onSelectFilm(sib.id)}
                            className="px-2.5 py-1.5 text-[11.5px] text-[#D1D1D6] hover:text-[#F5F5F7] hover:bg-[#141416] transition-colors"
                          >
                            {displayFilmName(sib)}
                          </button>
                          <button
                            type="button"
                            onClick={() => toggleCompare(sib.id)}
                            aria-label={
                              sibInCompare
                                ? `${t.catalog.removeCompare}: ${sib.name}`
                                : `${t.catalog.addCompare}: ${sib.name}`
                            }
                            className={`w-7 h-7 border-l border-[#2C2C2E] flex items-center justify-center transition-colors ${
                              sibInCompare
                                ? 'bg-[#F5F5F7] text-[#000000]'
                                : 'text-[#8E8E93] hover:text-[#F5F5F7] hover:bg-[#141416]'
                            }`}
                          >
                            {sibInCompare ? (
                              <Check className="w-3.5 h-3.5" strokeWidth={2} />
                            ) : (
                              <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Key-Value Behavioral Notes */}
            <div className="flex flex-col gap-3.5 text-[13.5px] border-t border-[#1C1C1E] pt-4">
              <SpecNote label={t.detail.highlightsLabel} text={film.content.highlightsNote[locale]} />
              <SpecNote label={t.detail.shadowsLabel} text={film.content.shadowsNote[locale]} />
              <SpecNote label={t.detail.grainClarityLabel} text={film.content.grainClarityNote[locale]} />
              <SpecNote label={t.detail.signatureLabel} text={film.content.colorOrToneSignature[locale]} />
            </div>

            {/* Contemporary Consensus */}
            <div className="pt-3 border-t border-[#1C1C1E]">
              <div className="text-[11px] font-mono-tech uppercase tracking-[0.08em] text-[#6E6E73] mb-1.5">
                {t.detail.consensusTitle}
              </div>
              <p className="text-[13.5px] leading-[1.5] text-[#A1A1A6]">
                <GlossaryText text={film.content.consensusVibe[locale]} />
              </p>
            </div>
          </section>

          {/* LAYER 3: Technical Deep Dive (Collapsed by Default) */}
          <section className="px-4 py-2 border-b border-[#1C1C1E]">
            <button
              type="button"
              onClick={() => setDeepDiveOpen((prev) => !prev)}
              aria-expanded={deepDiveOpen}
              className="w-full min-h-[52px] flex items-center justify-between text-left"
            >
              <span className="text-[14px] font-medium text-[#F5F5F7]">
                {t.detail.deepDiveTitle}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#6E6E73] transition-transform duration-150 ${
                  deepDiveOpen ? 'rotate-180' : ''
                }`}
                strokeWidth={1.5}
              />
            </button>

            {deepDiveOpen ? (
              <div className="pb-5 flex flex-col gap-4 pt-1">
                {/* Handling flags */}
                {(film.tags.hasRemjet || film.tags.polyesterLightPiping || film.tags.noDxCodeCommon) ? (
                  <div className="flex flex-wrap gap-1.5">
                    {film.tags.hasRemjet ? (
                      <span className="text-[11px] font-mono-tech px-2 py-1 border border-[#E09F5A]/40 text-[#E09F5A] rounded-[4px]">
                        <GlossaryText text={t.detail.remjetBadge} />
                      </span>
                    ) : null}
                    {film.tags.polyesterLightPiping ? (
                      <span className="text-[11px] font-mono-tech px-2 py-1 border border-[#E09F5A]/40 text-[#E09F5A] rounded-[4px]">
                        {t.detail.lightPipingBadge}
                      </span>
                    ) : null}
                    {film.tags.noDxCodeCommon ? (
                      <span className="text-[11px] font-mono-tech px-2 py-1 border border-[#2C2C2E] text-[#A1A1A6] rounded-[4px]">
                        <GlossaryText text={t.detail.noDxBadge} />
                      </span>
                    ) : null}
                  </div>
                ) : null}

                {deepRows.map((row) => (
                  <div key={row.label} className="border-t border-[#1C1C1E] pt-3">
                    <div className="text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73] mb-1">
                      {row.label}
                    </div>
                    <p className="text-[13px] leading-[1.5] text-[#D1D1D6]">
                      <GlossaryText text={row.text} />
                    </p>
                  </div>
                ))}

                <div className="border-t border-[#1C1C1E] pt-3 flex items-center justify-between text-[12.5px]">
                  <span className="text-[#6E6E73]">{t.detail.standardChemistry}</span>
                  <span className="font-mono-tech text-[#F5F5F7]">
                    <GlossaryText text={film.process === 'BW' ? 'B&W' : film.process} />
                  </span>
                </div>

                {film.aliases && film.aliases.length > 0 ? (
                  <div className="border-t border-[#1C1C1E] pt-3 flex items-start justify-between gap-4 text-[12px]">
                    <span className="text-[#6E6E73] shrink-0">{t.detail.aliases}</span>
                    <span className="text-[#A1A1A6] text-right">{film.aliases.join(', ')}</span>
                  </div>
                ) : null}
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}

function DatasheetCell({
  label,
  value,
  borderTop = false,
  borderLeft = false,
  spanFull = false,
}: {
  label: string;
  value: string;
  borderTop?: boolean;
  borderLeft?: boolean;
  spanFull?: boolean;
}) {
  return (
    <div
      className={`px-3 py-2.5 flex flex-col gap-0.5 ${borderTop ? 'border-t border-[#1C1C1E]' : ''} ${
        borderLeft ? 'border-l border-[#1C1C1E]' : ''
      } ${spanFull ? 'col-span-2' : ''}`}
    >
      <span className="text-[10px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73]">
        {label}
      </span>
      <span className="font-mono-tech text-[12px] text-[#F5F5F7] leading-snug">
        <GlossaryText text={value} />
      </span>
    </div>
  );
}

function MetricRow({
  label,
  value,
  scaleText,
}: {
  label: string;
  value: Scale10;
  scaleText: string;
}) {
  return (
    <div className="py-2.5 flex items-center justify-between gap-3">
      <span className="text-[12.5px] text-[#A1A1A6] shrink-0">{label}</span>
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="text-[11.5px] text-[#8E8E93] truncate text-right hidden sm:inline">
          {scaleText}
        </span>
        <SegmentBar value={value} ariaLabel={`${label}: ${value}/10 (${scaleText})`} />
      </div>
    </div>
  );
}

function SpecNote({ label, text }: { label: string; text: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[11px] font-mono-tech uppercase tracking-[0.06em] text-[#6E6E73]">
        {label}
      </span>
      <p className="leading-[1.45] text-[#D1D1D6]">
        <GlossaryText text={text} />
      </p>
    </div>
  );
}
