'use client';
import { ReactNode } from 'react';
import { useLang } from '@/lib/i18n';
import { IS_TECHNICAL } from '@/lib/variant';
import { compact, num } from '@/lib/format';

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

export function Skeleton() {
  return (
    <div className="animate-pulse">
      <div className="mb-3 h-6 w-40 rounded-lg bg-white/[0.07]" />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <div key={i} className="glass h-[92px]" />)}
      </div>
      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <div className="glass h-[240px] lg:col-span-2" />
        <div className="glass h-[240px]" />
      </div>
      <div className="glass mt-3 h-[220px]" />
    </div>
  );
}

export function Provenance() {
  const { t } = useLang();
  if (!IS_TECHNICAL) return null;
  return (
    <div className="glass-soft mt-4 p-4 text-[11.5px] leading-relaxed text-white/45">
      <div className="mb-1 text-[11px] uppercase tracking-[0.1em] text-white/55">{t('dataNote')}</div>
      <p>{t('dataNoteBody')}</p>
      <p className="num mt-1.5">{t('provLine')}</p>
    </div>
  );
}
