'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { DemoModal } from './DemoModal';

interface DemoContextValue {
  openDemo: (interest?: string) => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used inside <DemoProvider>');
  return ctx;
}

export function DemoProvider({ children, programmeTitles }: { children: ReactNode; programmeTitles: string[] }) {
  const [open, setOpen] = useState(false);
  const [interest, setInterest] = useState<string | undefined>();
  // Bumped on every open so the modal remounts with fresh state and the
  // latest pre-selected programme (fixes the stale-initialInterest bug).
  const [session, setSession] = useState(0);

  const openDemo = useCallback((next?: string) => {
    setInterest(next);
    setSession((s) => s + 1);
    setOpen(true);
  }, []);

  return (
    <DemoContext.Provider value={{ openDemo }}>
      {children}
      {open && (
        <DemoModal
          key={session}
          initialInterest={interest}
          programmeTitles={programmeTitles}
          onClose={() => setOpen(false)}
        />
      )}
    </DemoContext.Provider>
  );
}
