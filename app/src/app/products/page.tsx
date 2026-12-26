'use client';
import raw from '@/data/dashboard.json';
import type { Dashboard } from '@/lib/types';
import { useLang } from '@/lib/i18n';
import { IS_TECHNICAL } from '@/lib/variant';
import { compact, display, num, pct } from '@/lib/format';
import { Card, Empty, Kpi, PageHeader, RankList } from '@/components/ui';
import { Donut, HBars } from '@/components/charts';

const d = raw as Dashboard;

export default function Products() {
  const { t, lang } = useLang();
  const k = d.kpi;
  return (
    <>
      <PageHeader title={t('products')} sub={t('productsSub')} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={t('productsCount')} value={num(k.total_products)}
          foot={IS_TECHNICAL ? t('allGold') : `${d.categories.length} ${t('catsCount')}`} accent />
        <Kpi label={t('productsSold')} value={num(k.products_sold)} foot={`${t('units')} ${num(k.total_quantity)}`} />
        <Kpi label={t('byCategory')} value={num(d.categories.length)} foot={t('category')} />
        <Kpi label={t('subcats')} value={num(d.subcategories.length)} foot={`${d.categories.length} ${t('catsCount')}`} />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2" title={t('topProducts')} hint={`${d.top_products.length}`}>
          <RankList rows={d.top_products} nameKey="product_name" metaKey="category"
            valueKey="total_sales" total={k.total_sales} />
        </Card>
        <div className="grid grid-cols-1 gap-3">
          <Card title={t('byCategory')} hint={t('revenue')}>
            <Donut data={d.categories} nameKey="category" valueKey="total_sales"
              centerLabel={t('totalSales')} centerValue={compact(k.total_sales)} />
          </Card>
          <Card title={t('categoryPerf')} hint={t('units')}>
            {d.categories.length === 0 ? <Empty /> : (
              <ul className="flex flex-col">
                {d.categories.map((c) => (
                  <li key={c.category} className="flex items-baseline justify-between gap-3 border-t border-white/[0.06] py-2 first:border-0 first:pt-0">
                    <span className="text-[12.5px] text-white/80">{display(c.category, lang)}</span>
                    <span className="num text-[12px] text-white/55">
                      {num(c.total_quantity)} · {pct(c.total_quantity, k.total_quantity)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <div className="mt-3">
        <Card title={t('subcats')} hint={`${d.subcategories.length}`}>
          <HBars data={d.subcategories} nameKey="subcategory" valueKey="total_sales" height={340} />
        </Card>
      </div>
    </>
  );
}
