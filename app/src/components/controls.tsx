'use client';
/** Filter chips, the bottom sheet they open, and the date range control. */

import { ReactNode, useMemo, useState } from 'react';
import { useLang } from '@/lib/i18n';
import { display } from '@/lib/format';
import { useStore } from '@/lib/view';

export function Sheet({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center md:items-center" role="dialog" aria-modal="true">
      <button aria-label="close" onClick={onClose} className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
      <div className="glass relative z-10 max-h-[80vh] w-full overflow-y-auto rounded-b-none p-4 pb-[max(16px,env(safe-area-inset-bottom))] md:max-w-md md:rounded-glass md:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-[14px] font-medium text-white/90">{title}</h3>
          <button onClick={onClose} className="rounded-lg px-2 py-1 text-[12px] text-white/60 ring-1 ring-white/12">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Chip({
  label, value, active, onClick, wide,
}: { label: string; value: string; active: boolean; onClick: () => void; wide?: boolean }) {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] transition-colors ${
        active
          ? 'border-emerald/45 bg-emerald/15 text-emerald'
          : 'border-white/12 bg-white/[0.04] text-white/65 hover:bg-white/[0.08]'
      }`}
    >
      <span className="text-white/40">{label}</span>
      <span className={`${wide ? 'max-w-[13rem]' : 'max-w-[8rem]'} truncate`}>{value}</span>
      <svg viewBox="0 0 24 24" className="h-3 w-3 opacity-60" fill="currentColor" aria-hidden="true">
        <path d="M7 10l5 5 5-5z" />
      </svg>
    </button>
  );
}

const PRESETS = ['all', '2014', '2013', '2012', '2011', 'last12'] as const;

export function FilterBar() {
  const { t, lang } = useLang();
  const { ds, filters, setFilters, clear, activeCount } = useStore();
  const [sheet, setSheet] = useState<null | 'date' | 'countries' | 'cats' | 'lines'>(null);
  if (!ds) return null;

  const dicts = ds.dims.dicts;
  const rangeFrom = filters.from ?? ds.months[0];
  const rangeTo = filters.to ?? ds.months[ds.months.length - 1];
  const periodLabel = !filters.from && !filters.to
    ? t('allTime')
    : lang === 'ar'
      ? `${t('from')} \u2066${rangeFrom}\u2069 ${t('to')} \u2066${rangeTo}\u2069`
      : `${rangeFrom} → ${rangeTo}`;
  const manyLabel = (idx: number[], dict: string[]) =>
    idx.length === 0 ? t('all') : idx.length === 1 ? display(dict[idx[0]], lang) : `${idx.length} ${t('selected')}`;

  const months = ds.months;

  const applyPreset = (p: (typeof PRESETS)[number]) => {
    if (p === 'all') return setFilters({ from: null, to: null });
    if (p === 'last12') {
      const to = months[months.length - 1];
      const from = months[Math.max(0, months.length - 12)];
      return setFilters({ from, to });
    }
    return setFilters({ from: `${p}-01`, to: `${p}-12` });
  };

  const toggleIdx = (kind: 'countries' | 'cats' | 'lines', i: number) => {
    const list = filters[kind];
    setFilters({ [kind]: list.includes(i) ? list.filter((x) => x !== i) : [...list, i] } as any);
  };

  const optionList = (kind: 'countries' | 'cats' | 'lines', dict: string[]) => (
    <ul className="flex flex-col gap-1">
      {dict.map((name, i) => {
        const on = filters[kind].includes(i);
        return (
          <li key={name}>
            <button
              onClick={() => toggleIdx(kind, i)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13px] transition-colors ${
                on ? 'bg-emerald/15 text-emerald ring-1 ring-emerald/30' : 'text-white/75 hover:bg-white/[0.06]'
              }`}
            >
              <span>{display(name, lang)}</span>
              <span className={`grid h-4 w-4 place-items-center rounded-[5px] border ${on ? 'border-emerald bg-emerald/30' : 'border-white/20'}`}>
                {on && (
                  <svg viewBox="0 0 24 24" className="h-3 w-3" fill="currentColor" aria-hidden="true">
                    <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z" />
                  </svg>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <div className="sticky top-0 z-20 -mx-4 mb-3 bg-ink/70 px-4 py-2 backdrop-blur-md md:mx-0 md:rounded-glass md:px-2">
        <div className="flex flex-wrap items-center gap-2 pb-1">
          <Chip label={t('period')} value={periodLabel} active={!!(filters.from || filters.to)} wide onClick={() => setSheet('date')} />
          <Chip label={t('country')} value={manyLabel(filters.countries, dicts.countries)} active={filters.countries.length > 0} onClick={() => setSheet('countries')} />
          <Chip label={t('category')} value={manyLabel(filters.cats, dicts.categories)} active={filters.cats.length > 0} onClick={() => setSheet('cats')} />
          <Chip label={t('line')} value={manyLabel(filters.lines, dicts.lines)} active={filters.lines.length > 0} onClick={() => setSheet('lines')} />
          {activeCount > 0 && (
            <button onClick={clear} className="shrink-0 rounded-full border border-white/12 px-3 py-1.5 text-[12px] text-white/60">
              {t('clearAll')}
            </button>
          )}
        </div>
      </div>

      <Sheet open={sheet === 'date'} title={t('period')} onClose={() => setSheet(null)}>
        <div className="mb-4 grid grid-cols-3 gap-2">
          {PRESETS.map((p) => {
            const on = p === 'all'
              ? !filters.from && !filters.to
              : p === 'last12'
                ? filters.from === months[Math.max(0, months.length - 12)] && filters.to === months[months.length - 1]
                : filters.from === `${p}-01` && filters.to === `${p}-12`;
            return (
              <button
                key={p}
                onClick={() => applyPreset(p)}
                className={`rounded-xl px-2 py-2.5 text-[12.5px] transition-colors ${
                  on ? 'bg-emerald/15 text-emerald ring-1 ring-emerald/30' : 'bg-white/[0.05] text-white/75'
                }`}
              >
                {p === 'all' ? t('allTime') : p === 'last12' ? t('last12') : p}
              </button>
            );
          })}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1 text-[11px] text-white/45">
            {t('from')}
            <select
              value={filters.from ?? ''}
              onChange={(e) => setFilters({ from: e.target.value || null })}
              className="num rounded-xl border border-white/12 bg-ink/80 px-3 py-2 text-[13px] text-white/85"
            >
              <option value="">{t('earliest')}</option>
              {months.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-white/45">
            {t('to')}
            <select
              value={filters.to ?? ''}
              onChange={(e) => setFilters({ to: e.target.value || null })}
              className="num rounded-xl border border-white/12 bg-ink/80 px-3 py-2 text-[13px] text-white/85"
            >
              <option value="">{t('latest')}</option>
              {months.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </label>
        </div>
      </Sheet>

      <Sheet open={sheet === 'countries'} title={t('country')} onClose={() => setSheet(null)}>
        {optionList('countries', dicts.countries)}
      </Sheet>
      <Sheet open={sheet === 'cats'} title={t('category')} onClose={() => setSheet(null)}>
        {optionList('cats', dicts.categories)}
      </Sheet>
      <Sheet open={sheet === 'lines'} title={t('line')} onClose={() => setSheet(null)}>
        {optionList('lines', dicts.lines)}
      </Sheet>
    </>
  );
}
