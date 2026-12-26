const nf = new Intl.NumberFormat('en-US');
const cf = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export const num = (v: number | null | undefined) => (v == null ? '—' : nf.format(Math.round(v)));
export const compact = (v: number | null | undefined) => (v == null ? '—' : cf.format(v));
export const pct = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1)}%` : '—');
export const money = (v: number | null | undefined) => (v == null ? '—' : nf.format(Math.round(v)));
export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
