'use client';
import { useLang } from '@/lib/i18n';
import { useStore } from '@/lib/view';
import { compact, display, num, pct } from '@/lib/format';
import { Card, Kpi, PageHeader, Skeleton } from '@/components/ui';
import { FilterBar } from '@/components/controls';
import { Donut, HBars } from '@/components/charts';
import { DataTable } from '@/components/DataTable';

export default function Products() {
  const { t, lang } = useLang();
  const { view, toggle } = useStore();
  const header = <PageHeader title={t('products')} sub={t('productsSub')} />;
  if (!view) return <>{header}<FilterBar /><Skeleton /></>;

  const k = view.kpi;
  return (
    <>
      {header}
      <FilterBar />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={t('productsSold')} value={num(k.products)} foot={`${t('quantity')} ${num(k.qty)}`} accent />
        <Kpi label={t('byCategory')} value={num(view.categories.length)} foot={`${view.subcats.length} ${t('subcats')}`} />
        <Kpi label={t('units')} value={num(k.qty)} foot={`${t('avgPrice')} ${num(k.avgPrice)}`} />
        <Kpi label={t('orders')} value={num(k.orders)} foot={`${t('productsSold')} ${num(k.products)}`} />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2" title={t('topProducts')}>
          <DataTable
            rows={view.topProducts} csvName="products" initialSort="sales" limit={60} nameLabel={t('product')}
            cols={[
              { key: 'sales', label: t('revenue'), numeric: true },
              { key: 'qty', label: t('units'), numeric: true },
              { key: 'orders', label: t('orders'), numeric: true },
            ]}
          />
        </Card>
        <div className="grid grid-cols-1 gap-3">
          <Card title={t('byCategory')} hint={t('tapHint')}>
            <Donut
              data={view.categories.map((c) => ({ label: display(c.name, lang), value: c.sales, key: c.key }))}
              centerLabel={t('totalSales')} centerValue={compact(k.sales)}
              onPick={(key) => toggle('cats', Number(key))}
            />
          </Card>
          <Card title={t('categoryPerf')} hint={t('units')}>
            <ul className="flex flex-col">
              {view.categories.map((c) => (
                <li key={c.key} className="flex items-baseline justify-between gap-3 border-t border-white/[0.06] py-2 first:border-0 first:pt-0">
                  <span className="text-[12.5px] text-white/80">{display(c.name, lang)}</span>
                  <span className="num text-[12px] text-white/55">{num(c.qty)} · {pct(c.sales, k.sales)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <div className="mt-3">
        <Card title={t('subcats')}>
          <HBars
            data={view.subcats.slice(0, 12).map((s) => ({ label: display(s.name, lang), value: s.sales, key: s.key }))}
            height={340}
          />
        </Card>
      </div>
    </>
  );
}
