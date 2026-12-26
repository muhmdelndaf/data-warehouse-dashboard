'use client';
import raw from '@/data/dashboard.json';
import type { Dashboard } from '@/lib/types';
import { useLang } from '@/lib/i18n';
import { compact, num } from '@/lib/format';
import { Card, Kpi, PageHeader, Provenance, RankList } from '@/components/ui';
import { Donut, RevenueArea } from '@/components/charts';

const d = raw as Dashboard;

export default function Overview() {
  const { t } = useLang();
  const k = d.kpi;
  return (
    <>
      <PageHeader title={t('overview')} sub={t('overviewSub')} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={t('totalSales')} value={compact(k.total_sales)} foot={`${num(k.total_sales)} · ${t('allGold')}`} accent />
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
