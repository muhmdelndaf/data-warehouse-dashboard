'use client';
/** Sortable, searchable table with a CSV export of exactly what is on screen. */

import { useMemo, useState } from 'react';
import { useLang } from '@/lib/i18n';
import { display, num } from '@/lib/format';
import { useStore } from '@/lib/view';

export type Col = { key: string; label: string; numeric?: boolean; always?: boolean };

export function DataTable({
  rows, cols, nameKey = 'name', metaKey = 'meta', csvName, initialSort, limit = 40, nameLabel,
}: {
  rows: Record<string, any>[];
  cols: Col[];
  nameKey?: string;
  metaKey?: string;
  csvName: string;
  initialSort: string;
  limit?: number;
  nameLabel?: string;
}) {
  const { t, lang } = useLang();
  const { extra, setExtra } = useStore();
  const [localQ, setLocalQ] = useState('');

  const sortParam = extra.sort ?? `${initialSort}:desc`;
  const [sortKey, sortDir] = sortParam.split(':') as [string, 'asc' | 'desc'];

  const q = localQ;

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = rows;
    if (needle) {
      out = rows.filter((r) =>
        String(r[nameKey] ?? '').toLowerCase().includes(needle) ||
        String(r[metaKey] ?? '').toLowerCase().includes(needle) ||
        display(r[metaKey], lang).toLowerCase().includes(needle));
    }
    return out;
  }, [rows, q, nameKey, metaKey, lang]);

  const sorted = useMemo(() => {
    const out = [...filtered];
    out.sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (typeof av === 'number' && typeof bv === 'number') return sortDir === 'asc' ? av - bv : bv - av;
      return sortDir === 'asc'
        ? String(av ?? '').localeCompare(String(bv ?? ''))
        : String(bv ?? '').localeCompare(String(av ?? ''));
    });
    return out;
  }, [filtered, sortKey, sortDir]);

  const clickSort = (key: string) => {
    const next = sortKey === key && sortDir === 'desc' ? 'asc' : 'desc';
    setExtra('sort', `${key}:${next}`);
  };

  const exportCsv = () => {
    const head = [nameLabel ?? t('customer'), ...cols.map((c) => c.label)];
    const lines = [head.join(',')];
    for (const r of sorted) {
      const cells = [r[nameKey], ...cols.map((c) => (c.key === 'meta' ? display(r[metaKey], lang) : r[c.key]))];
      lines.push(cells.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
    }
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${csvName}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="mb-2 flex items-center gap-2">
        <input
          value={q}
          onChange={(e) => setLocalQ(e.target.value)}
          placeholder={t('searchPlaceholder')}
          className="min-w-0 flex-1 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[12.5px] text-white/85 placeholder:text-white/30"
        />
        <button
          onClick={exportCsv}
          className="flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald/35 bg-emerald/10 px-2.5 py-1.5 text-[11.5px] text-emerald"
        >
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
            <path d="M12 16l-5-5h3V4h4v7h3l-5 5zm-7 2h14v2H5z" />
          </svg>
          CSV
        </button>
      </div>

      <div className="overflow-x-auto scroll-thin">
        <table className="w-full border-collapse text-[12.5px]">
          <thead>
            <tr className="text-white/45">
              <th className="sticky top-0 bg-transparent px-1 py-1.5 text-start font-normal">
                <button onClick={() => clickSort(nameKey)} className="flex items-center gap-1">
                  {nameLabel ?? t('customer')}
                  {sortKey === nameKey && <span className="text-emerald">{sortDir === 'asc' ? '↑' : '↓'}</span>}
                </button>
              </th>
              {cols.filter((c) => c.key !== 'meta').map((c) => (
                <th key={c.key} className="px-1 py-1.5 text-end font-normal">
                  <button onClick={() => clickSort(c.key)} className="ms-auto flex items-center gap-1">
                    {c.label}
                    {sortKey === c.key && <span className="text-emerald">{sortDir === 'asc' ? '↑' : '↓'}</span>}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.slice(0, limit).map((r) => (
              <tr key={r.key} className="border-t border-white/[0.06]">
                <td className="max-w-[10rem] px-1 py-2">
                  <div className="truncate text-white/85">{display(r[nameKey], lang)}</div>
                  {r[metaKey] != null && <div className="truncate text-[10.5px] text-white/40">{display(r[metaKey], lang)}</div>}
                </td>
                {cols.filter((c) => c.key !== 'meta').map((c) => (
                  <td key={c.key} className="num px-1 py-2 text-end text-white/85">{num(r[c.key])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sorted.length > limit && (
        <p className="num mt-2 text-[10.5px] text-white/35">
          {num(limit)} / {num(sorted.length)}
        </p>
      )}
    </div>
  );
}
