'use client';
import { useLang } from '@/lib/i18n';
import { useStore } from '@/lib/view';
import { compact, display, num } from '@/lib/format';
import { Card, Kpi, PageHeader, Skeleton } from '@/components/ui';
import { FilterBar } from '@/components/controls';
import { AreaTrend, BarsTrend, HBars } from '@/components/charts';
import { DataTable } from '@/components/DataTable';

export default function Sales() {
  const { t, lang } = useLang();
  const { view, setFilters, toggle } = useStore();
  const header = <PageHeader title={t('sales')} sub={t('salesSub')} />;
  if (!view) return <>{header}<FilterBar /><Skeleton /></>;

  const k = view.kpi;
  return (
    <>
      {header}
      <FilterBar />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={t('totalSales')} value={compact(k.sales)} foot={num(k.sales)} accent />
        <Kpi label={t('orders')} value={num(k.orders)} foot={`${t('avgOrder')} ${num(k.avgOrder)}`} />
        <Kpi label={t('quantity')} value={num(k.qty)} foot={`${t('avgPrice')} ${num(k.avgPrice)}`} />
        <Kpi label={t('productsSold')} value={num(k.products)} foot={`${t('units')} ${num(k.avgQty)} / ${t('ordersLabel')}`} />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2" title={t('monthlyRevenue')} hint={t('tapHint')}>
          <AreaTrend
            data={view.monthly.map((m) => ({ label: `${m.m.slice(2, 4)}·${m.m.slice(5, 7)}`, value: m.sales, key: m.m }))}
            onPick={(key) => setFilters({ from: key, to: key })}
          />
        </Card>
        <Card title={t('yearly')} hint={t('tapHint')}>
          <BarsTrend
            data={view.yearly.map((y) => ({ label: String(y.y), value: y.sales, key: String(y.y) }))}
            onPick={(key) => setFilters({ from: `${key}-01`, to: `${key}-12` })}
          />
        </Card>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card title={t('yearly')}>
          <DataTable
            rows={view.yearly.map((y) => ({ key: String(y.y), name: String(y.y), sales: y.sales, orders: y.orders, customers: y.customers }))}
            csvName="yearly" initialSort="name" limit={20} nameLabel={t('year')}
            cols={[
              { key: 'sales', label: t('revenue'), numeric: true },
              { key: 'orders', label: t('orders'), numeric: true },
              { key: 'customers', label: t('customersWord'), numeric: true },
            ]}
          />
        </Card>
        <Card title={t('productLines')} hint={t('tapHint')}>
          <HBars
            data={view.lines.map((l) => ({ label: display(l.name, lang), value: l.sales, key: l.key }))}
            onPick={(key) => toggle('lines', Number(key))}
            height={200}
          />
        </Card>
      </div>
    </>
  );
}
