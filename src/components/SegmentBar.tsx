import type { Scale5 } from '../types/film';

interface SegmentBarProps {
  value: Scale5;
  label?: string;
  compact?: boolean;
  ariaLabel?: string;
}

export function SegmentBar({ value, label, compact = false, ariaLabel }: SegmentBarProps) {
  const segments = [1, 2, 3, 4, 5] as const;
  return (
    <div
      className={compact ? 'flex flex-col gap-1' : 'flex items-center gap-2.5'}
      aria-label={ariaLabel ?? (label ? `${label}: ${value} / 5` : `${value} / 5`)}
    >
      <div className="flex items-center gap-[3px]" aria-hidden="true">
        {segments.map((seg) => (
          <span
            key={seg}
            className={`block ${compact ? 'h-[3px] flex-1 min-w-[10px] max-w-[20px]' : 'h-[3px] w-[14px]'}`}
            style={{
              backgroundColor: seg <= value ? '#F5F5F7' : '#232327',
            }}
          />
        ))}
      </div>
      {label ? (
        <span
          className={`text-[#A1A1A6] leading-tight ${
            compact ? 'text-[11px]' : 'text-[12px] tabular-nums'
          }`}
        >
          {label}
        </span>
      ) : null}
    </div>
  );
}
