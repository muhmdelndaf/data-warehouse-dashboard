'use client';
import { ReactNode } from 'react';
import { useLang } from '@/lib/i18n';
import { compact, num, pct } from '@/lib/format';

export function PageHeader({ title, sub, right }: { title: string; sub: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-3 md:mb-5">
      <div>
        <h1 className="text-[22px] font-semibold leading-tight tracking-tight md:text-[26px]">{title}</h1>
        <p className="mt-1 text-[12.5px] leading-relaxed text-white/50 md:text-[13px]">{sub}</p>
      </div>
      {right}
    </div>
  );
}

export function Card({ title, hint, children, className = '' }: { title?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`glass rise p-4 md:p-5 ${className}`}>
      {title && (
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h2 className="text-[13px] font-medium tracking-wide text-white/80">{title}</h2>
          {hint && <span className="num text-[11px] text-white/40">{hint}</span>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Kpi({ label, value, foot, accent }: { label: string; value: string; foot?: string; accent?: boolean }) {
  return (
    <div className="glass rise flex flex-col justify-between gap-2 p-4 md:p-5">
      <div className="text-[11.5px] uppercase tracking-[0.08em] text-white/50">{label}</div>
      <div className={`num text-[30px] font-semibold leading-none tracking-tight md:text-[34px] ${accent ? 'text-emerald' : 'text-white'}`}>
        {value}
      </div>
      {foot && <div className="num text-[11px] text-white/40">{foot}</div>}
    </div>
  );
}

export function Empty() {
  const { t } = useLang();
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-white/12 px-4 py-10 text-center">
      <p className="text-[12.5px] text-white/45">{t('noData')}</p>
    </div>
  );
}

/** A ranked row list that works at 390px: name, meta line, value, and a share bar. */
export function RankList({
  rows, nameKey, metaKey, valueKey, total, valueLabel,
}: {
  rows: Record<string, any>[]; nameKey: string; metaKey?: string; valueKey: string; total: number; valueLabel?: string;
}) {
  if (!rows.length) return <Empty />;
  const max = Math.max(...rows.map((r) => Number(r[valueKey]) || 0), 1);
  return (
    <ul className="flex flex-col">
      {rows.map((r, i) => {
        const v = Number(r[valueKey]) || 0;
        const share = (v / max) * 100;
        return (
          <li key={i} className="border-t border-white/[0.06] py-2.5 first:border-0 first:pt-0">
            <div className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate text-[13px] text-white/85">{String(r[nameKey] ?? '—')}</div>
                {metaKey && <div className="truncate text-[11px] text-white/40">{String(r[metaKey] ?? '—')}</div>}
              </div>
              <div className="num shrink-0 text-end text-[13px] text-white/90">{num(v)}</div>
            </div>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
              <div className="h-full rounded-full bg-emerald/70" style={{ width: `${Math.max(share, 1.5)}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Provenance() {
  const { t } = useLang();
  return (
    <div className="glass-soft mt-4 p-4 text-[11.5px] leading-relaxed text-white/45">
      <div className="mb-1 text-[11px] uppercase tracking-[0.1em] text-white/55">{t('dataNote')}</div>
      <p>{t('dataNoteBody')}</p>
      <p className="num mt-1.5">
        repo muhmdelndaf/data-warehouse-sql-server · 18,494 CRM customers → 18,484 gold · 397 product rows → 295 current · 60,398 sales rows → 60,398 fact rows
      </p>
    </div>
  );
}
