import { X } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { useGlossary } from '../context/GlossaryContext';

export function GlossaryPopover() {
  const { activeEntry, closeGlossary } = useGlossary();
  const { state, t } = useAppState();

  if (!activeEntry) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-black/65 backdrop-blur-[2px]"
      onClick={closeGlossary}
      role="dialog"
      aria-modal="true"
      aria-label={activeEntry.term}
    >
      <div
        className="w-full max-w-lg bg-[#0A0A0C] border-t border-[#2C2C2E] px-5 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] popover-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[10px] font-mono-tech uppercase tracking-[0.1em] text-[#6E6E73]">
              {t.glossary.title}
            </div>
            <h3 className="text-[16px] font-semibold text-[#F5F5F7] mt-0.5 tracking-[-0.01em]">
              {activeEntry.term}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeGlossary}
            aria-label={t.glossary.close}
            className="w-9 h-9 -mr-2 -mt-1 flex items-center justify-center text-[#A1A1A6] hover:text-[#F5F5F7] shrink-0"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
        <p className="mt-2.5 text-[14px] leading-[1.55] text-[#D1D1D6]">
          {activeEntry.definition[state.locale]}
        </p>
      </div>
    </div>
  );
}
