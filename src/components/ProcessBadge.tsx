import type { FilmProcess } from '../types/film';

interface ProcessBadgeProps {
  process: FilmProcess;
}

export function ProcessBadge({ process }: ProcessBadgeProps) {
  const label = process === 'BW' ? 'B&W' : process;
  return (
    <span className="inline-flex items-center font-mono-tech text-[10px] tracking-[0.04em] uppercase px-1.5 py-[2px] border border-[#2C2C2E] text-[#A1A1A6] rounded-[3px] leading-none shrink-0">
      {label}
    </span>
  );
}
