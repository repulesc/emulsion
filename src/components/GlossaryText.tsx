import React, { useMemo } from 'react';
import { SORTED_PATTERN_ENTRIES, type GlossaryEntry } from '../data/glossary';
import { useGlossary } from '../context/GlossaryContext';

interface GlossaryTextProps {
  text: string;
  className?: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const PATTERN_MAP = new Map<string, GlossaryEntry>(
  SORTED_PATTERN_ENTRIES.map(({ pattern, entry }) => [pattern.toLowerCase(), entry]),
);

const GLOSSARY_REGEX = new RegExp(
  `(${SORTED_PATTERN_ENTRIES.map((item) => escapeRegExp(item.pattern)).join('|')})`,
  'g',
);

export function GlossaryText({ text, className }: GlossaryTextProps) {
  const { openGlossary } = useGlossary();

  const parts = useMemo(() => {
    const tokens: Array<{ text: string; entry?: GlossaryEntry }> = [];
    let lastIndex = 0;
    const regex = new RegExp(GLOSSARY_REGEX.source, 'g');
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      const idx = match.index;
      const raw = match[0];

      // Guard against matching inside plain ASCII words (e.g. "ISO" wouldn't match anyway, check edges)
      const prevChar = idx > 0 ? text[idx - 1] : '';
      const nextChar = idx + raw.length < text.length ? text[idx + raw.length] : '';
      const validStart = !/[A-Za-z]/.test(prevChar);
      const validEnd = !/[A-Za-z]/.test(nextChar);

      if (!validStart || !validEnd) {
        continue;
      }

      if (idx > lastIndex) {
        tokens.push({ text: text.slice(lastIndex, idx) });
      }
      const entry = PATTERN_MAP.get(raw.toLowerCase());
      tokens.push({ text: raw, entry });
      lastIndex = idx + raw.length;
    }

    if (lastIndex < text.length) {
      tokens.push({ text: text.slice(lastIndex) });
    }
    return tokens;
  }, [text]);

  return (
    <span className={className}>
      {parts.map((part, i) =>
        part.entry ? (
          <button
            key={`${part.entry.id}-${i}`}
            type="button"
            className="glossary-term"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              openGlossary(part.entry!.id);
            }}
          >
            {part.text}
          </button>
        ) : (
          <React.Fragment key={i}>{part.text}</React.Fragment>
        ),
      )}
    </span>
  );
}
