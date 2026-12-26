'use client';
import raw from '@/data/dashboard.json';
import type { Dashboard } from '@/lib/types';
import { useLang } from '@/lib/i18n';
import { compact, num } from '@/lib/format';
import { Card, Kpi, PageHeader, RankList } from '@/components/ui';
import { Donut, HBars, YearBars } from '@/components/charts';

const d = raw as Dashboard;

export default function Customers() {
  const { t } = useLang();
  const k = d.kpi;
  return (
    <>
      <PageHeader title={t('customers')} sub={t('customersSub')} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={t('customersCount')} value={num(k.total_customers)} foot={t('allGold')} accent />
        <Kpi label={t('purchasing')} value={num(k.purchasing_customers)} foot={`${t('orders')} ${num(k.total_orders)}`} />
        <Kpi label={t('revenuePerCustomer')} value={num(k.revenue_per_customer)} foot={num(k.total_sales)} />
        <Kpi label={t('byCountry')} value={num(d.countries.length)} foot={t('country')} />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card title={t('topCustomers')} hint={`${d.top_customers.length}`}>
          <RankList rows={d.top_customers} nameKey="customer_name" metaKey="country"
            valueKey="total_sales" total={k.total_sales} />
        </Card>
        <div className="grid grid-cols-1 gap-3">
          <Card title={t('byCountry')} hint={`${d.countries.length}`}>
            <HBars data={d.countries.slice(0, 8)} nameKey="country" valueKey="total_customers" height={196} />
          </Card>
          <Card title={t('newCustomers')} hint={`${d.new_customers.length} ${t('year')}`}>
            <YearBars data={d.new_customers.map((n) => ({ order_year: n.yr, total_sales: n.new_customers, total_orders: 0 }))} />
          </Card>
        </div>
      </div>

      <div className="glass-soft mt-3 p-4 text-[11.5px] leading-relaxed text-white/45">
        <span className="text-white/65">United State (4,091) + United States (3,391)</span> — silver.erp_loc_a101 maps
        &apos;US&apos;/&apos;USA&apos; to &apos;United State&apos;, but the ERP extract also carries the full spelling, so one country
        lands in two rows. That is your source data showing through, not the dashboard.
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        <Card title={t('genderSplit')} hint={t('revenue')}>
          <Donut data={d.gender} nameKey="gender" valueKey="total_sales"
            centerLabel={t('customersCount')} centerValue={compact(k.total_customers)} />
        </Card>
        <Card title={t('maritalSplit')} hint={t('customersLabel')}>
          <Donut data={d.marital} nameKey="marital_status" valueKey="customers"
            centerLabel={t('customersCount')} centerValue={compact(k.total_customers)} />
        </Card>
      </div>
    </>
  );
}
