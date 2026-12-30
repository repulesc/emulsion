import type { Scale10 } from '../types/film';

interface SegmentBarProps {
  value: Scale10;
  label?: string;
  compact?: boolean;
  showNumeric?: boolean;
  highlight?: 'high' | 'low' | 'none';
  ariaLabel?: string;
}

export function SegmentBar({
  value,
  label,
  compact = false,
  showNumeric = true,
  highlight = 'none',
  ariaLabel,
}: SegmentBarProps) {
  const segments = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
  const activeColor =
    highlight === 'high' ? '#FFFFFF' : highlight === 'low' ? '#98989D' : '#F5F5F7';
  const numericColor =
    highlight === 'high' ? '#FFFFFF' : highlight === 'low' ? '#8E8E93' : '#D1D1D6';

  return (
    <div
      className={compact ? 'flex flex-col gap-1' : 'flex items-center gap-2.5'}
      aria-label={ariaLabel ?? (label ? `${label}: ${value} / 10` : `${value} / 10`)}
    >
      <div
        className={`flex items-center ${compact ? 'gap-[2px]' : 'gap-[2px]'}`}
        aria-hidden="true"
      >
        {segments.map((seg) => (
          <span
            key={seg}
            className={`block rounded-[0.5px] ${
              compact
                ? 'h-[4px] flex-1 min-w-[6px] max-w-[10px]'
                : 'h-[4px] w-[7px]'
            } ${seg === 6 ? 'ml-[1.5px]' : ''}`}
            style={{
              backgroundColor: seg <= value ? activeColor : '#232327',
            }}
          />
        ))}
      </div>
      {showNumeric || label ? (
        <span
          className={`leading-tight flex items-baseline gap-1.5 min-w-0 ${
            compact ? 'text-[10.5px]' : 'text-[12px]'
          }`}
        >
          {showNumeric ? (
            <span
              className={`font-mono-tech tabular-nums shrink-0 font-medium ${
                compact ? '' : 'w-[34px] text-right'
              }`}
              style={{ color: numericColor }}
            >
              {value}/10
            </span>
          ) : null}
          {label ? (
            <span className="text-[#8E8E93] truncate">{label}</span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}
