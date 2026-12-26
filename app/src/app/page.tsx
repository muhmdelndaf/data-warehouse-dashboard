'use client';
import { useLang } from '@/lib/i18n';
import { useStore } from '@/lib/view';
import { compact, display, num, pct } from '@/lib/format';
import { Card, Kpi, PageHeader, Provenance, Skeleton } from '@/components/ui';
import { FilterBar } from '@/components/controls';
import { AreaTrend, Donut } from '@/components/charts';
import { DataTable } from '@/components/DataTable';
import { IS_TECHNICAL } from '@/lib/variant';

export default function Overview() {
  const { t, lang } = useLang();
  const { view, setFilters, toggle } = useStore();

  const header = <PageHeader title={t('overview')} sub={IS_TECHNICAL ? t('overviewSub') : t('overviewSubClient')} />;
  if (!view) return <>{header}<FilterBar /><Skeleton /></>;

  const k = view.kpi;
  const bestYear = view.yearly.reduce((a, b) => (b.sales > a.sales ? b : a), view.yearly[0]);
  const topCat = view.categories[0];
  const topMarket = view.countries[0];

  return (
    <>
      {header}
      <FilterBar />

      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: t('insightBestYear'), main: bestYear ? String(bestYear.y) : '—', sub: bestYear ? `${compact(bestYear.sales)} · ${pct(bestYear.sales, k.sales)} ${t('ofRevenue')}` : '' },
          { label: t('insightTopCategory'), main: topCat ? display(topCat.name, lang) : '—', sub: topCat ? `${compact(topCat.sales)} · ${pct(topCat.sales, k.sales)} ${t('ofRevenue')}` : '' },
          { label: t('insightTopMarket'), main: topMarket ? display(topMarket.name, lang) : '—', sub: topMarket ? `${compact(topMarket.sales)} · ${pct(topMarket.sales, k.sales)} ${t('ofRevenue')}` : '' },
        ].map((it) => (
          <div key={it.label} className="glass rise flex items-baseline justify-between gap-3 px-4 py-3 sm:flex-col sm:items-start sm:gap-1">
            <span className="text-[10.5px] uppercase tracking-[0.09em] text-white/40">{it.label}</span>
            <span className="flex items-baseline gap-2">
              <span className="num text-[15px] font-medium text-white/90">{it.main}</span>
              <span className="num text-[11px] text-emerald/80">{it.sub}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={t('totalSales')} value={compact(k.sales)} foot={`${num(k.sales)}`} accent />
        <Kpi label={t('orders')} value={num(k.orders)} foot={`${t('avgOrder')} ${num(k.avgOrder)}`} />
        <Kpi label={t('purchasing')} value={num(k.customers)} foot={`${t('revenuePerCustomer')} ${num(k.revenuePerCustomer)}`} />
        <Kpi label={t('productsSold')} value={num(k.products)} foot={`${t('quantity')} ${num(k.qty)}`} />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2" title={t('monthlyRevenue')} hint={t('tapHint')}>
          <AreaTrend
            data={view.monthly.map((m) => ({ label: `${m.m.slice(2, 4)}·${m.m.slice(5, 7)}`, value: m.sales, key: m.m }))}
            onPick={(key) => setFilters({ from: key, to: key })}
          />
        </Card>
        <Card title={t('byCategory')} hint={t('tapHint')}>
          <Donut
            data={view.categories.map((c) => ({ label: display(c.name, lang), value: c.sales, key: c.key }))}
            centerLabel={t('totalSales')} centerValue={compact(k.sales)}
            onPick={(key) => toggle('cats', Number(key))}
          />
        </Card>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card title={t('topProducts')}>
          <DataTable
            rows={view.topProducts} csvName="products" initialSort="sales" limit={8}
            cols={[{ key: 'sales', label: t('revenue'), numeric: true }, { key: 'qty', label: t('units'), numeric: true }]}
          />
        </Card>
        <Card title={t('byCountry')}>
          <DataTable
            rows={view.countries} csvName="countries" initialSort="sales" limit={8}
            cols={[{ key: 'sales', label: t('revenue'), numeric: true }, { key: 'customers', label: t('customersWord'), numeric: true }]}
          />
        </Card>
      </div>

      {IS_TECHNICAL && <Provenance />}
      {!IS_TECHNICAL && <p className="mt-4 text-center text-[11px] text-white/30">{t('credit')}</p>}
    </>
  );
}
