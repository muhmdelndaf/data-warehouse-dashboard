'use client';
/** One place that owns the loaded dataset, the active filters and the URL. */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react';
import { loadDataset, type Dataset } from './data';
import { computeView, EMPTY_FILTERS, type Filters, type View } from './query';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

type Store = {
  ds: Dataset | null;
  error: string | null;
  filters: Filters;
  view: View | null;
  extra: Record<string, string>;
  setFilters: (patch: Partial<Filters>) => void;
  toggle: (kind: 'countries' | 'cats' | 'lines', idx: number) => void;
  clear: () => void;
  setExtra: (key: string, value: string | null) => void;
  activeCount: number;
};

const Ctx = createContext<Store>({
  ds: null, error: null, filters: EMPTY_FILTERS, view: null, extra: {},
  setFilters: () => {}, toggle: () => {}, clear: () => {}, setExtra: () => {}, activeCount: 0,
});

function readUrl(ds: Dataset | null): { filters: Filters; extra: Record<string, string> } {
  if (typeof window === 'undefined') return { filters: EMPTY_FILTERS, extra: {} };
  const q = new URLSearchParams(window.location.search);
  const names = (key: string, dict: string[]) => {
    const raw = q.get(key);
    if (!raw) return [];
    return raw.split(',').map((n) => dict.indexOf(n)).filter((i) => i >= 0);
  };
  const dicts = ds?.dims.dicts;
  const filters: Filters = {
    from: q.get('from'),
    to: q.get('to'),
    countries: dicts ? names('c', dicts.countries) : [],
    cats: dicts ? names('k', dicts.categories) : [],
    lines: dicts ? names('l', dicts.lines) : [],
  };
  const extra: Record<string, string> = {};
  for (const key of ['sort', 'q']) {
    const v = q.get(key);
    if (v) extra[key] = v;
  }
  return { filters, extra };
}

export function ViewProvider({ children }: { children: ReactNode }) {
  const [ds, setDs] = useState<Dataset | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFiltersState] = useState<Filters>(EMPTY_FILTERS);
  const [extra, setExtraState] = useState<Record<string, string>>({});
  const [view, setView] = useState<View | null>(null);
  const ready = useRef(false);

  useEffect(() => {
    let alive = true;
    loadDataset(BASE)
      .then((d) => {
        if (!alive) return;
        setDs(d);
        const initial = readUrl(d);
        setFiltersState(initial.filters);
        setExtraState(initial.extra);
        ready.current = true;
      })
      .catch((e) => alive && setError(String(e?.message ?? e)));
    return () => { alive = false; };
  }, []);

  // recompute whenever the dataset or the filters change
  useEffect(() => {
    if (!ds) return;
    setView(computeView(ds, filters));
  }, [ds, filters]);

  // keep the URL in step so a link carries the whole view
  useEffect(() => {
    if (!ds || !ready.current) return;
    // keep params we do not own (lang, and anything else a shared link carries)
    const q = new URLSearchParams(window.location.search);
    for (const key of ['from', 'to', 'c', 'k', 'l', 'sort', 'q']) q.delete(key);
    if (filters.from) q.set('from', filters.from);
    if (filters.to) q.set('to', filters.to);
    const names = (idx: number[], dict: string[]) => idx.map((i) => dict[i]).join(',');
    if (filters.countries.length) q.set('c', names(filters.countries, ds.dims.dicts.countries));
    if (filters.cats.length) q.set('k', names(filters.cats, ds.dims.dicts.categories));
    if (filters.lines.length) q.set('l', names(filters.lines, ds.dims.dicts.lines));
    for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v);
    const next = `${window.location.pathname}${q.toString() ? `?${q}` : ''}`;
    window.history.replaceState(null, '', next);
  }, [ds, filters, extra]);

  const setFilters = useCallback((patch: Partial<Filters>) => {
    setFiltersState((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggle = useCallback((kind: 'countries' | 'cats' | 'lines', idx: number) => {
    setFiltersState((prev) => {
      const list = prev[kind];
      const next = list.includes(idx) ? list.filter((i) => i !== idx) : [...list, idx];
      return { ...prev, [kind]: next };
    });
  }, []);

  const clear = useCallback(() => setFiltersState(EMPTY_FILTERS), []);

  const setExtra = useCallback((key: string, value: string | null) => {
    setExtraState((prev) => {
      const next = { ...prev };
      if (value) next[key] = value;
      else delete next[key];
      return next;
    });
  }, []);

  const activeCount = filters.countries.length + filters.cats.length + filters.lines.length
    + (filters.from || filters.to ? 1 : 0);

  const value = useMemo(
    () => ({ ds, error, filters, view, extra, setFilters, toggle, clear, setExtra, activeCount }),
    [ds, error, filters, view, extra, setFilters, toggle, clear, setExtra, activeCount],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
