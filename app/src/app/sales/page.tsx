'use client';
import raw from '@/data/dashboard.json';
import type { Dashboard } from '@/lib/types';
import { useLang } from '@/lib/i18n';
import { compact, num, pct } from '@/lib/format';
import { Card, Empty, Kpi, PageHeader } from '@/components/ui';
import { HBars, RevenueArea, YearBars } from '@/components/charts';

const d = raw as Dashboard;

export default function Sales() {
  const { t } = useLang();
  const k = d.kpi;
  const maxYear = Math.max(...d.yearly.map((y) => y.total_sales), 1);
  return (
    <>
      <PageHeader title={t('sales')} sub={t('salesSub')} />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi label={t('totalSales')} value={compact(k.total_sales)} foot={num(k.total_sales)} accent />
        <Kpi label={t('orders')} value={num(k.total_orders)} foot={`${t('avgOrder')} ${num(k.avg_order_value)}`} />
        <Kpi label={t('quantity')} value={num(k.total_quantity)} foot={`${t('avgPrice')} ${num(k.avg_price)}`} />
        <Kpi label={t('productsSold')} value={num(k.products_sold)} foot={`${t('productsCount')} ${num(k.total_products)}`} />
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
        <Card className="lg:col-span-2" title={t('monthlyRevenue')} hint={`${d.monthly.length} ${t('monthsCount')}`}>
          <RevenueArea data={d.monthly} />
        </Card>
        <Card title={t('yearly')} hint={`${d.yearly.length} ${t('yearsCount')}`}>
          <YearBars data={d.yearly} />
        </Card>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Card title={t('yearly')} hint={t('allGold')}>
          {d.yearly.length === 0 ? <Empty /> : (
            <ul className="flex flex-col">
              {d.yearly.map((y) => (
                <li key={y.order_year} className="border-t border-white/[0.06] py-2.5 first:border-0 first:pt-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <div className="num text-[13px] text-white/85">{y.order_year}</div>
                      <div className="num text-[11px] text-white/40">
                        {num(y.total_orders)} {t('ordersLabel')} · {num(y.purchasing_customers)} {t('customersLabel')}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="num text-[13px] text-white/90">{num(y.total_sales)}</div>
                      <div className="num text-[11px] text-white/40">{pct(y.total_sales, k.total_sales)}</div>
                    </div>
                  </div>
                  <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/[0.07]">
                    <div className="h-full rounded-full bg-emerald/70" style={{ width: `${Math.max((y.total_sales / maxYear) * 100, 1.5)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title={t('productLines')} hint={`${d.product_lines.length}`}>
          <HBars data={d.product_lines} nameKey="product_line" valueKey="total_sales" height={200} />
        </Card>
      </div>
    </>
  );
}
