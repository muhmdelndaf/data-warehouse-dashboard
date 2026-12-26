'use client';
import raw from '@/data/dashboard.json';
import type { Dashboard } from '@/lib/types';
import { useLang } from '@/lib/i18n';
import { compact, display, num, pct } from '@/lib/format';
import { Card, Kpi, PageHeader, Provenance, RankList } from '@/components/ui';
import { Donut, RevenueArea } from '@/components/charts';
import { IS_TECHNICAL } from '@/lib/variant';

const d = raw as Dashboard;

export default function Overview() {
  const { t, lang } = useLang();
  const k = d.kpi;
  const bestYear = d.yearly.reduce((a, b) => (b.total_sales > a.total_sales ? b : a), d.yearly[0]);
  const topCategory = d.categories[0];
  const topMarket = d.countries[0];
  return (
    <>
      <PageHeader title={t('overview')} sub={IS_TECHNICAL ? t('overviewSub') : t('overviewSubClient')} />

      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: t('insightBestYear'), main: String(bestYear?.order_year ?? '—'),
            sub: `${compact(bestYear?.total_sales ?? 0)} · ${pct(bestYear?.total_sales ?? 0, k.total_sales)} ${t('ofRevenue')}` },
          { label: t('insightTopCategory'), main: display(topCategory?.category, lang),
            sub: `${pct(topCategory?.total_sales ?? 0, k.total_sales)} ${t('ofRevenue')}` },
          { label: t('insightTopMarket'), main: display(topMarket?.country, lang),
            sub: `${num(topMarket?.total_customers ?? 0)} ${t('customersWord')}` },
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
        <Kpi label={t('totalSales')} value={compact(k.total_sales)} foot={IS_TECHNICAL ? `${num(k.total_sales)} · ${t('allGold')}` : `${num(k.total_orders)} ${t('ordersLabel')}`} accent />
        <Kpi label={t('orders')} value={num(k.total_orders)} foot={`${t('avgOrder')} ${num(k.avg_order_value)}`} />
        <Kpi label={t('purchasing')} value={num(k.purchasing_customers)} foot={`${t('revenuePerCustomer')} ${num(k.revenue_per_customer)}`} />
        <Kpi label={t('productsSold')} value={num(k.products_sold)} foot={`${t('productsCount')} ${num(k.total_products)}`} />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2" title={t('monthlyRevenue')} hint={`${d.monthly.length} ${t('monthsCount')}`}>
          <RevenueArea data={d.monthly} />
        </Card>
        <Card title={t('byCategory')} hint={`${d.categories.length}`}>
          <Donut data={d.categories} nameKey="category" valueKey="total_sales"
            centerLabel={t('totalSales')} centerValue={compact(k.total_sales)} />
        </Card>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card title={t('topProducts')} hint={`${d.top_products.length}`}>
          <RankList rows={d.top_products.slice(0, 6)} nameKey="product_name" metaKey="category"
            valueKey="total_sales" total={k.total_sales} />
        </Card>
        <Card title={t('byCountry')} hint={`${d.countries.length}`}>
          <RankList rows={d.countries.slice(0, 6)} nameKey="country" valueKey="total_customers"
            total={k.total_customers} />
        </Card>
      </div>

      <Provenance />
    </>
  );
}
