const nf = new Intl.NumberFormat('en-US');
const cf = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

export const num = (v: number | null | undefined) => (v == null ? '—' : nf.format(Math.round(v)));
export const compact = (v: number | null | undefined) => (v == null ? '—' : cf.format(v));
export const pct = (part: number, whole: number) => (whole ? `${((part / whole) * 100).toFixed(1)}%` : '—');
export const money = (v: number | null | undefined) => (v == null ? '—' : nf.format(Math.round(v)));
export const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

/**
 * Display names for values that come out of his warehouse (gold.dim_products,
 * gold.dim_customers). The warehouse keeps its own English values; only the
 * label on screen is translated, and anything not in this map shows as stored.
 */
const AR_NAMES: Record<string, string> = {
  // categories / subcategories (erp_px_cat_g1v2)
  Bikes: 'دراجات', Accessories: 'إكسسوارات', Clothing: 'ملابس',
  'Mountain Bikes': 'دراجات جبلية', 'Road Bikes': 'دراجات طريق', 'Touring Bikes': 'دراجات سياحية',
  'Tires and Tubes': 'إطارات', Jerseys: 'قمصان', 'Bottles and Cages': 'زجاجات وحوامل',
  Helmets: 'خوذات', Caps: 'كابات', Fenders: 'رفارف', 'Hydration Packs': 'حقائب مياه',
  Cleaners: 'منظفات', 'Bike Stands': 'حوامل دراجات', 'Bike Racks': 'رفوف دراجات',
  Gloves: 'جوانتيات', Socks: 'شرابات', Vests: 'سترات', Shorts: 'شورتات',
  // product lines (crm_prd_info.prd_line after silver)
  Road: 'طريق', Mountain: 'جبال', Touring: 'سياحية', 'Other sales': 'مبيعات أخرى',
  // countries (erp_loc_a101 after silver)
  Australia: 'أستراليا', 'United State': 'الولايات المتحدة', 'United States': 'الولايات المتحدة',
  'United Kingdom': 'المملكة المتحدة', France: 'فرنسا', Germany: 'ألمانيا', Canada: 'كندا',
  // demographics
  Male: 'ذكر', Female: 'أنثى', Married: 'متزوج', Single: 'أعزب',
  'N/a': 'غير محدد', 'N/A': 'غير محدد', 'n/a': 'غير محدد', Unknown: 'غير محدد',
};

export const display = (v: unknown, lang: 'en' | 'ar') => {
  const s = String(v ?? '—');
  return lang === 'ar' ? (AR_NAMES[s] ?? s) : s;
};
