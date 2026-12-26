'use client';
import { useLang } from '@/lib/i18n';
import { useStore } from '@/lib/view';
import { compact, display, num, pct } from '@/lib/format';
import { Card, Kpi, PageHeader, Skeleton } from '@/components/ui';
import { FilterBar } from '@/components/controls';
import { BarsTrend, Donut, HBars } from '@/components/charts';
import { DataTable } from '@/components/DataTable';
import { IS_TECHNICAL } from '@/lib/variant';

export default function Customers() {
  const { t, lang } = useLang();
  const { view, toggle } = useStore();
  const header = <PageHeader title={t('customers')} sub={t('customersSub')} />;
  if (!view) return <>{header}<FilterBar /><Skeleton /></>;

  const k = view.kpi;
  const genderLabels = [t('male'), t('female'), t('unknown')];
  const maritalLabels = [t('married'), t('single'), t('unknown')];

  return (
    <>
      {header}
      <FilterBar />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={t('customersCount')} value={num(k.customers)} foot={`${view.countries.length} ${t('country')}`} accent />
        <Kpi label={t('orders')} value={num(k.orders)} foot={`${t('ordersPerCustomer')} ${(k.orders / Math.max(1, k.customers)).toFixed(2)}`} />
        <Kpi label={t('revenuePerCustomer')} value={num(k.revenuePerCustomer)} foot={num(k.sales)} />
        <Kpi label={t('avgOrder')} value={num(k.avgOrder)} foot={`${t('totalSales')} ${compact(k.sales)}`} />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card title={t('topCustomers')} hint={t('tapHint')}>
          <DataTable
            rows={view.topCustomers} csvName="customers" initialSort="sales" limit={40} nameLabel={t('customer')}
            cols={[
              { key: 'sales', label: t('revenue'), numeric: true },
              { key: 'orders', label: t('orders'), numeric: true },
            ]}
          />
        </Card>
        <div className="grid grid-cols-1 gap-3">
          <Card title={t('byCountry')} hint={t('tapHint')}>
            <HBars
              data={view.countries.slice(0, 8).map((c) => ({ label: display(c.name, lang), value: c.sales, key: c.key }))}
              onPick={(key) => toggle('countries', Number(key))}
              height={230}
            />
          </Card>
          <Card title={t('newCustomers')}>
            <BarsTrend
              data={view.newCustomers.map((n) => ({ label: String(n.y), value: n.customers, key: String(n.y) }))}
              height={150}
            />
          </Card>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        <Card title={t('genderSplit')} hint={t('revenue')}>
          <Donut
            data={view.gender.filter((g) => g.sales > 0).map((g) => ({ label: genderLabels[g.code], value: g.sales, key: String(g.code) }))}
            centerLabel={t('customersCount')} centerValue={compact(k.customers)}
          />
        </Card>
        <Card title={t('maritalSplit')} hint={t('customersLabel')}>
          <Donut
            data={view.marital.filter((m) => m.customers > 0).map((m) => ({ label: maritalLabels[m.code], value: m.customers, key: String(m.code) }))}
            centerLabel={t('customersCount')} centerValue={compact(k.customers)}
          />
        </Card>
      </div>

      {IS_TECHNICAL && (
        <div className="glass-soft mt-3 p-4 text-[11.5px] leading-relaxed text-white/45">{t('noteUs')}</div>
      )}
    </>
  );
}
