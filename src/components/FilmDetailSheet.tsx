import { useState } from 'react';
import { Check, ChevronDown, Film, Plus, X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { evaluateCameraPhysics, hasActiveCamera } from '../lib/cameraPhysics';
import { evaluateFilmFit, hasActivePreferences } from '../lib/matching';
import { getFilmRecall } from '../lib/recall';
import type { FilmStock } from '../types/film';
import { GlossaryText } from './GlossaryText';
import { ProcessBadge } from './ProcessBadge';
import { SegmentBar } from './SegmentBar';

interface FilmDetailSheetProps {
  film: FilmStock;
  inCompare: boolean;
  onToggleCompare: () => void;
  onLogRoll: () => void;
  onClose: () => void;
}

export function FilmDetailSheet({
  film,
  inCompare,
  onToggleCompare,
  onLogRoll,
  onClose,
}: FilmDetailSheetProps) {
  const { state, t } = useAppState();
  const locale = state.locale;
  const [deepDiveOpen, setDeepDiveOpen] = useState(false);

  const prefsActive = hasActivePreferences(state.preferences);
  const cameraActive = hasActiveCamera(state.camera);
  const fit = evaluateFilmFit(film, state.preferences);
  const physics = evaluateCameraPhysics(film, state.camera);
  const recall = getFilmRecall(film.id, state.rolls);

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

            {/* 5-Segment Quantitative Bars */}
            <div>
              <div className="text-[11px] font-mono-tech uppercase tracking-[0.08em] text-[#6E6E73] mb-3">
                {t.detail.assessmentTitle}
              </div>
              <div className="divide-y divide-[#1C1C1E] border-t border-b border-[#1C1C1E]">
                <MetricRow
                  label={t.detail.metricContrast}
                  value={film.metrics.contrast}
                  scaleText={t.scaleLabels.contrast[film.metrics.contrast - 1]}
                />
                <MetricRow
                  label={t.detail.metricGrain}
                  value={film.metrics.grainSize}
                  scaleText={t.scaleLabels.grain[film.metrics.grainSize - 1]}
                />
                <MetricRow
                  label={t.detail.metricAcutance}
                  value={film.metrics.acutance}
                  scaleText={t.scaleLabels.acutance[film.metrics.acutance - 1]}
                />
                <MetricRow
                  label={t.detail.metricShadowWeight}
                  value={film.metrics.shadowWeight}
                  scaleText={t.scaleLabels.shadowWeight[film.metrics.shadowWeight - 1]}
                />
                <MetricRow
                  label={t.detail.metricLatitude}
                  value={film.metrics.latitude}
                  scaleText={t.scaleLabels.latitude[film.metrics.latitude - 1]}
                />
              </div>
            </div>

            {/* Key-Value Behavioral Notes */}
            <div className="flex flex-col gap-3.5 text-[13.5px]">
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

function MetricRow({
  label,
  value,
  scaleText,
}: {
  label: string;
  value: 1 | 2 | 3 | 4 | 5;
  scaleText: string;
}) {
  return (
    <div className="py-2.5 flex items-center justify-between gap-4">
      <span className="text-[13px] text-[#A1A1A6] shrink-0">{label}</span>
      <div className="flex items-center gap-3 min-w-0">
        <span className="text-[12px] text-[#D1D1D6] truncate text-right">{scaleText}</span>
        <SegmentBar value={value} ariaLabel={`${label}: ${scaleText}`} />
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
