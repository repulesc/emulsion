import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { GLOSSARY_BY_ID, type GlossaryEntry } from '../data/glossary';

interface GlossaryContextValue {
  activeEntry: GlossaryEntry | null;
  openGlossary: (id: string) => void;
  closeGlossary: () => void;
}

const GlossaryContext = createContext<GlossaryContextValue | null>(null);

export function GlossaryProvider({ children }: { children: React.ReactNode }) {
  const [activeId, setActiveId] = useState<string | null>(null);

  const openGlossary = useCallback((id: string) => {
    if (GLOSSARY_BY_ID[id]) {
      setActiveId(id);
    }
  }, []);

  const closeGlossary = useCallback(() => {
    setActiveId(null);
  }, []);

  const value = useMemo<GlossaryContextValue>(
    () => ({
      activeEntry: activeId ? (GLOSSARY_BY_ID[activeId] ?? null) : null,
      openGlossary,
      closeGlossary,
    }),
    [activeId, openGlossary, closeGlossary],
  );

  return <GlossaryContext.Provider value={value}>{children}</GlossaryContext.Provider>;
}

export function useGlossary(): GlossaryContextValue {
  const ctx = useContext(GlossaryContext);
  if (!ctx) throw new Error('useGlossary must be used within GlossaryProvider');
  return ctx;
}
