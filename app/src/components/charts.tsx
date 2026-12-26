'use client';
/** Charts. Every series is plain {label, value, key} so a tap can hand the key
 *  back to the page and turn it into a filter. */

import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { useLang } from '@/lib/i18n';
import { compact, num } from '@/lib/format';

const EM = '#10B981';
export const PALETTE = [EM, '#38BDF8', '#F59E0B', '#A78BFA', '#2DD4BF', '#FB7185', '#FACC15', '#94A3B8'];

const axis = { stroke: 'rgba(255,255,255,0.36)', fontSize: 11 };
const tip = {
  contentStyle: {
    background: 'rgba(12,17,23,0.94)', border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 12, fontSize: 11.5, color: '#E6EDF3', boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
  },
  labelStyle: { color: 'rgba(255,255,255,0.6)', fontSize: 11 },
  itemStyle: { color: '#E6EDF3' },
};

export type Point = { label: string; value: number; key: string };

export function AreaTrend({ data, onPick, height = 190 }: { data: Point[]; onPick?: (key: string) => void; height?: number }) {
  const { t } = useLang();
  if (!data.length) return <div style={{ height }} />;
  return (
    <div style={{ height }} className="w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={EM} stopOpacity={0.42} />
              <stop offset="100%" stopColor={EM} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="label" {...axis} tickLine={false} interval={Math.max(0, Math.floor(data.length / 6) - 1)} />
          <YAxis {...axis} tickLine={false} tickFormatter={(v: number) => compact(v)} width={40} />
          <Tooltip {...tip} formatter={(v: number) => [num(v), t('revenue')]} />
          <Area
            type="monotone" dataKey="value" stroke={EM} strokeWidth={1.6} fill="url(#revFill)" dot={false}
            isAnimationActive={false} className={onPick ? 'cursor-pointer' : undefined}
            onClick={(p: any) => onPick?.(p?.payload?.key)}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarsTrend({ data, onPick, height = 180 }: { data: Point[]; onPick?: (key: string) => void; height?: number }) {
  const { t } = useLang();
  if (!data.length) return <div style={{ height }} />;
  return (
    <div style={{ height }} className="w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="label" {...axis} tickLine={false} />
          <YAxis {...axis} tickLine={false} tickFormatter={(v: number) => compact(v)} width={40} />
          <Tooltip {...tip} formatter={(v: number) => [num(v), t('revenue')]} />
          <Bar dataKey="value" radius={[6, 6, 0, 0]} fill={EM} maxBarSize={34} isAnimationActive={false}
            className={onPick ? 'cursor-pointer' : undefined}
            onClick={(p: any) => onPick?.(p?.key)} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Donut({
  data, centerLabel, centerValue, onPick, height = 150,
}: { data: Point[]; centerLabel: string; centerValue: string; onPick?: (key: string) => void; height?: number }) {
  if (!data.length) return <div style={{ height: 190 }} />;
  const sum = data.reduce((a, r) => a + r.value, 0);
  const share = (key: string) => {
    const row = data.find((r) => r.key === key);
    return row && sum ? `${((row.value / sum) * 100).toFixed(1)}%` : '';
  };
  return (
    <div className="relative w-full" dir="ltr">
      <div style={{ height }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="label" innerRadius={52} outerRadius={74} paddingAngle={2}
              stroke="none" isAnimationActive={false} className={onPick ? 'cursor-pointer' : undefined}
              onClick={(p: any) => onPick?.(p?.payload?.key)}>
              {data.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} fillOpacity={0.92} />)}
            </Pie>
            <Tooltip {...tip} formatter={(v: number, n: string) => [num(v), n]} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-[46px] text-center">
        <div className="num text-[17px] font-semibold leading-none">{centerValue}</div>
        <div className="mt-1 text-[10px] uppercase tracking-[0.08em] text-white/40">{centerLabel}</div>
      </div>
      <ul className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        {data.map((r, i) => (
          <li key={r.key}>
            <button
              onClick={() => onPick?.(r.key)}
              className={`flex items-center gap-1.5 rounded-full px-1.5 py-0.5 text-[10.5px] text-white/60 ${
                onPick ? 'hover:bg-white/[0.06]' : ''
              }`}
            >
              <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
              {r.label} <span className="num text-white/35">{share(r.key)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HBars({
  data, onPick, height = 220,
}: { data: Point[]; onPick?: (key: string) => void; height?: number }) {
  if (!data.length) return <div style={{ height }} />;
  return (
    <div style={{ height }} className="w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 2, right: 10, bottom: 0, left: 6 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
          <XAxis type="number" {...axis} tickLine={false} tickFormatter={(v: number) => compact(v)} />
          <YAxis type="category" dataKey="label" {...axis} tickLine={false} width={104}
            tickFormatter={(v: string) => (v.length > 18 ? v.slice(0, 17) + '…' : v)} />
          <Tooltip {...tip} formatter={(v: number, n: string) => [num(v), n]} />
          <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={16} isAnimationActive={false}
            className={onPick ? 'cursor-pointer' : undefined}
            onClick={(p: any) => onPick?.(p?.key)}>
            {data.map((_, i) => <Cell key={i} fill={i === 0 ? EM : 'rgba(16,185,129,0.55)'} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
