'use client';
import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type Lang = 'en' | 'ar';

const dict = {
  en: {
    app: 'Data Warehouse', tagline: 'CRM × ERP · Medallion Gold layer',
    overview: 'Overview', sales: 'Sales', customers: 'Customers', products: 'Products',
    overviewSub: 'Every number below is read from your Gold layer.',
    salesSub: 'Revenue, orders and volume over time.',
    customersSub: 'Who buys, where they are, what they are worth.',
    productsSub: 'What sells, by category and product line.',
    totalSales: 'Total sales', orders: 'Orders', quantity: 'Units sold', avgOrder: 'Avg order value',
    avgPrice: 'Avg unit price', customersCount: 'Customers', productsCount: 'Products',
    purchasing: 'Buying customers', productsSold: 'Products sold', revenuePerCustomer: 'Revenue / customer',
    monthlyRevenue: 'Monthly revenue', yearly: 'Yearly performance', byCategory: 'Revenue by category',
    topCustomers: 'Top customers by revenue', byCountry: 'Customers by country', topProducts: 'Top products by revenue',
    categoryPerf: 'Category performance', productLines: 'Product line', genderSplit: 'Revenue by gender',
    maritalSplit: 'Customers by marital status', newCustomers: 'New customers per year', subcats: 'Subcategories',
    customer: 'Customer', country: 'Country', revenue: 'Revenue', product: 'Product', category: 'Category',
    units: 'Units', share: 'Share', year: 'Year', month: 'Month', line: 'Line',
    noData: 'No rows for this query in the warehouse.',
    dataNote: 'Data', dataNoteBody: 'Computed by running the silver and gold SQL from your repository over the six CRM/ERP extracts, loaded into SQLite. Source CSVs are not in the repo (datasets/**/*.csv is gitignored).',
    range: 'Order dates', rows: 'Gold rows', generated: 'Built', source: 'Source',
    customersLabel: 'customers', ordersLabel: 'orders', unitsLabel: 'units',
    allGold: 'Gold layer', emptyChart: 'Nothing to plot for this range.',
    monthsCount: 'month', yearsCount: 'year', catsCount: 'category', newCustomersShort: 'new customers',
    period: 'Period', allTime: 'All time', all: 'Any', selected: 'selected', clearAll: 'Clear',
    from: 'From', to: 'To', earliest: 'Earliest', latest: 'Latest', last12: 'Last 12 months',
    searchPlaceholder: 'Search…', rowsShown: 'rows', tapHint: 'Tap a chart to filter',
    loading: 'Loading your warehouse…', loadError: 'The data file did not load.',
    revenueShort: 'Revenue', ordersShort: 'Orders', shareOf: 'of total',
    male: 'Male', female: 'Female', unknown: 'Not set', married: 'Married', single: 'Single', ordersPerCustomer: 'Orders / customer',
    credit: 'Built by Mohamed Elndaf', taglineClient: 'Sales, customers and products',
    overviewSubClient: 'The full picture of sales, customers and products.',
    insightBestYear: 'Best year by revenue', insightTopCategory: 'Biggest category by revenue', insightTopMarket: 'Largest market by revenue',
    ofRevenue: 'of revenue', customersWord: 'customers',
    noteUs: 'United State (4,091) + United States (3,391) — silver.erp_loc_a101 maps US/USA to "United State", but the ERP extract also carries the full spelling, so one country lands in two rows. That is your source data showing through, not the dashboard.',
    provLine: 'repo muhmdelndaf/data-warehouse-sql-server · 18,494 CRM customers → 18,484 gold · 397 product rows → 295 current · 60,398 sales rows → 60,398 fact rows',
  },
  ar: {
    app: 'مستودع البيانات', tagline: 'CRM × ERP · طبقة Gold',
    overview: 'نظرة عامة', sales: 'المبيعات', customers: 'العملاء', products: 'المنتجات',
    overviewSub: 'كل رقم هنا مقروء من طبقة Gold عندك.',
    salesSub: 'الإيراد والطلبات والكميات على مدار الوقت.',
    customersSub: 'مين بيشتري، فين، وقيمته قد إيه.',
    productsSub: 'إيه اللي بيتبيع، بالفئة وخط المنتج.',
    totalSales: 'إجمالي المبيعات', orders: 'الطلبات', quantity: 'الوحدات المبيعة', avgOrder: 'متوسط قيمة الطلب',
    avgPrice: 'متوسط سعر الوحدة', customersCount: 'العملاء', productsCount: 'المنتجات',
    purchasing: 'عملاء اشتروا', productsSold: 'منتجات مبيعة', revenuePerCustomer: 'إيراد / عميل',
    monthlyRevenue: 'الإيراد الشهري', yearly: 'الأداء السنوي', byCategory: 'الإيراد حسب الفئة',
    topCustomers: 'أفضل العملاء بالإيراد', byCountry: 'العملاء حسب الدولة', topProducts: 'أفضل المنتجات بالإيراد',
    categoryPerf: 'أداء الفئات', productLines: 'خط المنتج', genderSplit: 'الإيراد حسب النوع',
    maritalSplit: 'العملاء حسب الحالة الاجتماعية', newCustomers: 'عملاء جدد سنويًا', subcats: 'الفئات الفرعية',
    customer: 'العميل', country: 'الدولة', revenue: 'الإيراد', product: 'المنتج', category: 'الفئة',
    units: 'الوحدات', share: 'النسبة', year: 'السنة', month: 'الشهر', line: 'الخط',
    noData: 'مفيش صفوف للاستعلام ده في المستودع.',
    dataNote: 'البيانات', dataNoteBody: 'محسوبة بتشغيل سكربتات silver و gold من الريبو بتاعك على ملفات CRM/ERP الستة، محمّلة في SQLite. ملفات CSV نفسها مش في الريبو (datasets/**/*.csv مستثناة).',
    range: 'تواريخ الطلبات', rows: 'صفوف Gold', generated: 'تاريخ البناء', source: 'المصدر',
    customersLabel: 'عميل', ordersLabel: 'طلب', unitsLabel: 'وحدة',
    allGold: 'طبقة Gold', emptyChart: 'مفيش حاجة تترسم في المدى ده.',
    monthsCount: 'شهر', yearsCount: 'سنة', catsCount: 'فئة', newCustomersShort: 'عميل جديد',
    period: 'الفترة', allTime: 'كل الفترة', all: 'الكل', selected: 'محدد', clearAll: 'مسح',
    from: 'من', to: 'إلى', earliest: 'البداية', latest: 'النهاية', last12: 'آخر 12 شهر',
    searchPlaceholder: 'بحث…', rowsShown: 'صف', tapHint: 'اضغط على أي رسم للفلترة',
    loading: 'بيتم تحميل بيانات المستودع…', loadError: 'ملف البيانات مش محمّل.',
    revenueShort: 'الإيراد', ordersShort: 'الطلبات', shareOf: 'من الإجمالي',
    male: 'ذكر', female: 'أنثى', unknown: 'غير محدد', married: 'متزوج', single: 'أعزب', ordersPerCustomer: 'طلبات / عميل',
    credit: 'إعداد: محمد النداف', taglineClient: 'المبيعات والعملاء والمنتجات',
    overviewSubClient: 'صورة كاملة للمبيعات والعملاء والمنتجات.',
    insightBestYear: 'أقوى سنة بالإيراد', insightTopCategory: 'أكبر فئة بالإيراد', insightTopMarket: 'أكبر سوق بالإيراد',
    ofRevenue: 'من الإيراد', customersWord: 'عميل',
    noteUs: '«United State» (4,091 عميل) و«United States» (3,391) نفس الدولة مقسومة على صفّين: سكربت silver.erp_loc_a101 بيحوّل US/USA لـ«United State»، وملف ERP فيه كمان الاسم الكامل، فالدولة الواحدة بتنزل في صفين. ده الداتا الأصلية ظاهرة، مش غلطة في الداشبورد.',
    provLine: 'الريبو muhmdelndaf/data-warehouse-sql-server · 18,494 عميل CRM ← 18,484 في Gold · 397 صف منتج ← 295 حالي · 60,398 صف مبيعات ← 60,398 صف في fact',
  },
} as const;

export type Key = keyof typeof dict.en;

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string }>({
  lang: 'ar', setLang: () => {}, t: (k) => dict.ar[k],
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('ar'); // Arabic is the default; ?lang=en or the toggle switches to English
  useEffect(() => {
    // ?lang=ar gives a shareable Arabic (RTL) link; otherwise the last choice sticks.
    const q = new URLSearchParams(window.location.search).get('lang');
    if (q === 'ar' || q === 'en') { setLang(q); return; }
    const saved = window.localStorage.getItem('dw-lang') as Lang | null;
    if (saved === 'ar' || saved === 'en') setLang(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { window.localStorage.setItem('dw-lang', lang); } catch {}
  }, [lang]);
  const t = (k: Key) => dict[lang][k];
  return <Ctx.Provider value={{ lang, setLang, t }}>{children}</Ctx.Provider>;
}

export const useLang = () => useContext(Ctx);
