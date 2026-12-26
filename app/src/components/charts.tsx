'use client';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from 'recharts';
import { compact, display, num, MONTHS } from '@/lib/format';
import { useLang } from '@/lib/i18n';

const EM = '#10B981', AM = '#F59E0B';
const PALETTE = [EM, '#38BDF8', AM, '#A78BFA', '#2DD4BF', '#FB7185', '#FACC15', '#94A3B8'];

const axis = { stroke: 'rgba(255,255,255,0.32)', fontSize: 10.5 };
const tip = {
  contentStyle: {
    background: 'rgba(12,17,23,0.92)', border: '1px solid rgba(255,255,255,0.12)',
    borderRadius: 12, fontSize: 11.5, color: '#E6EDF3', boxShadow: '0 10px 30px rgba(0,0,0,0.45)',
  },
  labelStyle: { color: 'rgba(255,255,255,0.6)', fontSize: 11 },
  itemStyle: { color: '#E6EDF3' },
};

export function RevenueArea({ data }: { data: { order_year: number; order_month: number; total_sales: number }[] }) {
  const { t } = useLang();
  const rows = data.map((d) => ({ label: `${String(d.order_year).slice(2)}·${MONTHS[d.order_month - 1]}`, v: d.total_sales }));
  if (!rows.length) return <div className="h-[190px]" />;
  return (
    <div className="h-[190px] w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={EM} stopOpacity={0.42} />
              <stop offset="100%" stopColor={EM} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="label" {...axis} tickLine={false} interval={Math.max(0, Math.floor(rows.length / 6) - 1)} />
          <YAxis {...axis} tickLine={false} tickFormatter={(v: number) => compact(v)} width={40} />
          <Tooltip {...tip} formatter={(v: number) => [num(v), t('revenue')]} />
          <Area type="monotone" dataKey="v" stroke={EM} strokeWidth={1.6} fill="url(#revFill)" dot={false} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function YearBars({ data, labelKey }: { data: { order_year: number; total_sales: number; total_orders: number }[]; labelKey?: string }) {
  const { t } = useLang();
  if (!data.length) return <div className="h-[180px]" />;
  return (
    <div className="h-[180px] w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
          <XAxis dataKey="order_year" {...axis} tickLine={false} />
          <YAxis {...axis} tickLine={false} tickFormatter={(v: number) => compact(v)} width={40} />
          <Tooltip {...tip} formatter={(v: number) => [num(v), labelKey ?? t('revenue')]} />
          <Bar dataKey="total_sales" radius={[6, 6, 0, 0]} fill={EM} maxBarSize={34} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Donut({
  data, nameKey, valueKey, centerLabel, centerValue,
}: { data: Record<string, any>[]; nameKey: string; valueKey: string; centerLabel: string; centerValue: string }) {
  const { lang } = useLang();
  if (!data.length) return <div className="h-[190px]" />;
  const sum = data.reduce((a, r) => a + (Number(r[valueKey]) || 0), 0);
  const shareOf = (name: string) => {
    const row = data.find((r) => String(r[nameKey]) === name);
    return row && sum ? `${(((Number(row[valueKey]) || 0) / sum) * 100).toFixed(1)}%` : '';
  };
  return (
    <div className="relative h-[150px] w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey={valueKey} nameKey={nameKey} innerRadius={54} outerRadius={76} paddingAngle={2} stroke="none" isAnimationActive={false}>
            {data.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} fillOpacity={0.9} />)}
          </Pie>
          <Tooltip {...tip} formatter={(v: number, n: string) => [num(v), display(n, lang)]} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 top-[52px] text-center">
        <div className="num text-[17px] font-semibold leading-none">{centerValue}</div>
        <div className="mt-1 text-[10px] uppercase tracking-[0.08em] text-white/40">{centerLabel}</div>
      </div>
      <ul className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
        {data.map((r, i) => (
          <li key={i} className="flex items-center gap-1.5 text-[10.5px] text-white/60">
            <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
            {display(r[nameKey], lang)} <span className="num text-white/35">{shareOf(String(r[nameKey]))}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HBars({
  data, nameKey, valueKey, height = 200,
}: { data: Record<string, any>[]; nameKey: string; valueKey: string; height?: number }) {
  const { lang } = useLang();
  if (!data.length) return <div style={{ height }} />;
  return (
    <div style={{ height }} className="w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 2, right: 8, bottom: 0, left: 8 }}>
          <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
          <XAxis type="number" {...axis} tickLine={false} tickFormatter={(v: number) => compact(v)} />
          <YAxis type="category" dataKey={nameKey} {...axis} tickLine={false} width={104}
            tickFormatter={(v: string) => { const d = display(v, lang); return d.length > 18 ? d.slice(0, 17) + '…' : d; }} />
          <Tooltip {...tip} formatter={(v: number, n: string) => [num(v), display(n, lang)]} />
          <Bar dataKey={valueKey} radius={[0, 6, 6, 0]} maxBarSize={16} isAnimationActive={false}>
            {data.map((_, i) => <Cell key={i} fill={i === 0 ? EM : 'rgba(16,185,129,0.55)'} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MiniSpark({ data }: { data: { total_sales: number }[] }) {
  return (
    <div className="h-[46px] w-full" dir="ltr">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
          <Area type="monotone" dataKey="total_sales" stroke={EM} strokeWidth={1.2} fill="rgba(16,185,129,0.16)" dot={false} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
