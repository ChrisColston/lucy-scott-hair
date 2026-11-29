import { useEffect } from 'react';

// The previous tracker (public/tracker/) only ever saved to this browser's
// localStorage. This copies those entries into the database once, then
// remembers which ones were copied so nothing is imported twice.
const LEGACY_KEY = 'lucyHairTrackerData';
const IMPORTED_KEY = 'lucyHairTrackerImportedIds';

type LegacyEntry = {
  id?: string;
  type?: string;
  service?: string;
  description?: string;
  price?: number;
  quantity?: number;
  total?: number;
  amount?: number;
  date?: string;
  timestamp?: string;
};

function toApiEntry(e: LegacyEntry) {
  const date = e.date || (e.timestamp ? e.timestamp.slice(0, 10) : '');
  if (!e.type || !date) return null;
  if (e.type === 'haircut') {
    const quantity = e.quantity || 1;
    const amount = e.total ?? (e.price || 0) * quantity;
    return { type: 'haircut', service: e.service || null, quantity, amount, date };
  }
  if (e.type === 'misc' || e.type === 'expense') {
    return { type: e.type, description: e.description || null, amount: e.amount || 0, date };
  }
  return null;
}

export function useLegacyImport(onImported: () => void | Promise<void>) {
  useEffect(() => {
    let legacy: LegacyEntry[] = [];
    let imported: string[] = [];
    try {
      legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || '[]');
      imported = JSON.parse(localStorage.getItem(IMPORTED_KEY) || '[]');
    } catch {
      return;
    }
    if (!Array.isArray(legacy) || legacy.length === 0) return;

    const done = new Set(imported);
    const pending = legacy.filter(e => e && e.id && !done.has(String(e.id)));
    if (pending.length === 0) return;

    let cancelled = false;
    (async () => {
      let count = 0;
      for (const e of pending) {
        if (cancelled) break;
        const body = toApiEntry(e);
        if (!body) {
          done.add(String(e.id));
          continue;
        }
        try {
          const res = await fetch('/api/entries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          });
          if (!res.ok) break; // try again on next visit
          done.add(String(e.id));
          count++;
          localStorage.setItem(IMPORTED_KEY, JSON.stringify(Array.from(done)));
        } catch {
          break;
        }
      }
      localStorage.setItem(IMPORTED_KEY, JSON.stringify(Array.from(done)));
      if (count > 0) await onImported();
    })();
    return () => {
      cancelled = true;
    };
    // run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
