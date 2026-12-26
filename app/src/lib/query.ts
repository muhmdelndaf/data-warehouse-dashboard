/** All the numbers on the dashboard, computed in the browser from the packed
 *  Gold rows. One pass builds the KPIs and the breakdowns, a second pass fills
 *  the customer and product tables for whatever survived the filters. */

import type { Dataset } from './data';

export type Filters = {
  from: string | null; // YYYY-MM
  to: string | null;
  countries: number[];
  cats: number[];
  lines: number[];
};

export const EMPTY_FILTERS: Filters = { from: null, to: null, countries: [], cats: [], lines: [] };

export type Row = { key: string; name: string; meta?: string; sales: number; qty: number; orders: number; customers: number };

export type View = {
  rows: number;
  kpi: {
    sales: number; qty: number; orders: number; customers: number; products: number;
    avgOrder: number; avgPrice: number; revenuePerCustomer: number; avgQty: number;
  };
  monthly: { m: string; sales: number; orders: number; qty: number }[];
  yearly: { y: number; sales: number; orders: number; customers: number }[];
  countries: Row[];
  categories: Row[];
  lines: Row[];
  subcats: Row[];
  gender: { code: number; sales: number; customers: number }[];
  marital: { code: number; sales: number; customers: number }[];
  newCustomers: { y: number; customers: number }[];
  topCustomers: Row[];
  topProducts: Row[];
  totals: { sales: number; orders: number; customers: number };
};

let stampCounter = 0;
const monthCache = new WeakMap<Dataset, Uint16Array>();

function dateMonths(ds: Dataset): Uint16Array {
  const cached = monthCache.get(ds);
  if (cached) return cached;
  const mIndex = new Map(ds.months.map((m, i) => [m, i]));
  const out = new Uint16Array(ds.dims.dates.length);
  for (let i = 0; i < ds.dims.dates.length; i++) out[i] = mIndex.get(ds.dims.dates[i].slice(0, 7)) ?? 0;
  monthCache.set(ds, out);
  return out;
}

export function computeView(ds: Dataset, f: Filters): View {
  const stamp = ++stampCounter;
  const nc = ds.dims.customers.length;
  const np = ds.dims.products.length;
  const nCountries = ds.dims.dicts.countries.length;
  const nCats = ds.dims.dicts.categories.length;
  const nLines = ds.dims.dicts.lines.length;
  const nSubs = ds.dims.dicts.subcategories.length;

  const months = ds.months;
  const mIdx = dateMonths(ds);
  const fromM = f.from ? Math.max(0, months.indexOf(f.from)) : 0;
  const toM = f.to ? Math.min(months.length - 1, months.indexOf(f.to)) : months.length - 1;

  const cSet = f.countries.length ? new Set(f.countries) : null;
  const kSet = f.cats.length ? new Set(f.cats) : null;
  const lSet = f.lines.length ? new Set(f.lines) : null;

  const orderSeen = new Uint32Array(ds.dims.orders);
  const custSeen = new Uint32Array(nc);
  const prodSeen = new Uint8Array(np);
  const custFirst = new Uint32Array(nc);

  const salesByCust = new Float64Array(nc);
  const salesByProd = new Float64Array(np);
  const qtyByProd = new Uint32Array(np);
  const salesByCountry = new Float64Array(nCountries);
  const ordersByCountry = new Uint32Array(nCountries);
  const custByCountry = new Uint32Array(nCountries);
  const salesByCat = new Float64Array(nCats);
  const qtyByCat = new Float64Array(nCats);
  const ordersByCat = new Uint32Array(nCats);
  const salesByLine = new Float64Array(nLines);
  const qtyByLine = new Float64Array(nLines);
  const ordersByLine = new Uint32Array(nLines);
  const salesBySub = new Float64Array(nSubs);
  const qtyBySub = new Float64Array(nSubs);
  const ordersBySub = new Uint32Array(nSubs);
  const genderSales = new Float64Array(3);
  const genderCust = new Uint32Array(3);
  const maritalSales = new Float64Array(3);
  const maritalCust = new Uint32Array(3);
  const monthlySales = new Float64Array(months.length);
  const monthlyQty = new Float64Array(months.length);
  const monthlyOrders = new Uint32Array(months.length);
  const yearSales = new Map<number, number>();
  const yearOrders = new Map<number, Set<number>>();
  const newCustByYear = new Map<number, number>();

  let rows = 0;
  let totalSales = 0;
  let totalQty = 0;
  let orders = 0;
  let customers = 0;
  let products = 0;
  let priceSum = 0;
  const kept: number[] = [];

  const orderCat = new Uint32Array(nCats);
  const orderLine = new Uint32Array(nLines);
  const orderSub = new Uint32Array(nSubs);
  const orderCountry = new Uint32Array(nCountries);

  for (let i = 0; i < ds.n; i++) {
    const mi = mIdx[ds.date[i]];
    if (mi < fromM || mi > toM) continue;
    if (cSet && !cSet.has(ds.rowCountry[i])) continue;
    const p = ds.prod[i];
    if (kSet && !kSet.has(ds.prodCat[p])) continue;
    if (lSet && !lSet.has(ds.prodLine[p])) continue;

    rows++;
    kept.push(i);
    const s = ds.sales[i];
    const q = ds.qty[i];
    const o = ds.order[i];
    const c = ds.cust[i];
    const country = ds.rowCountry[i];
    const cat = ds.prodCat[p];
    const line = ds.prodLine[p];
    const sub = ds.prodSub[p];

    totalSales += s;
    totalQty += q;
    priceSum += q ? s / q : 0;

    if (orderSeen[o] !== stamp) {
      orderSeen[o] = stamp;
      orders++;
      if (orderCountry[country] !== stamp) { orderCountry[country] = stamp; ordersByCountry[country]++; }
      if (orderCat[cat] !== stamp) { orderCat[cat] = stamp; ordersByCat[cat]++; }
      if (orderLine[line] !== stamp) { orderLine[line] = stamp; ordersByLine[line]++; }
      if (orderSub[sub] !== stamp) { orderSub[sub] = stamp; ordersBySub[sub]++; }
    }
    if (custSeen[c] !== stamp) {
      custSeen[c] = stamp;
      customers++;
      custByCountry[country]++;
      genderCust[ds.custGender[c]]++;
      maritalCust[ds.custMarital[c]]++;
      const fy = ds.firstYear[c];
      if (fy > 0) newCustByYear.set(fy, (newCustByYear.get(fy) ?? 0) + 1);
      custFirst[c] = i;
    }
    if (prodSeen[p] !== stamp) { prodSeen[p] = stamp; products++; }

    salesByCust[c] += s;
    salesByProd[p] += s;
    qtyByProd[p] += q;
    salesByCountry[country] += s;
    salesByCat[cat] += s;
    qtyByCat[cat] += q;
    salesByLine[line] += s;
    qtyByLine[line] += q;
    salesBySub[sub] += s;
    qtyBySub[sub] += q;
    genderSales[ds.custGender[c]] += s;
    maritalSales[ds.custMarital[c]] += s;
    monthlySales[mi] += s;
    monthlyQty[mi] += q;

    const y = Number(ds.dims.dates[ds.date[i]].slice(0, 4));
    yearSales.set(y, (yearSales.get(y) ?? 0) + s);
  }

  // monthly orders: second cheap pass over the kept rows using the same stamp trick
  const orderSeen2 = new Uint32Array(ds.dims.orders);
  const stamp2 = ++stampCounter;
  const custSeenYear = new Uint32Array(nc);
  const stamp3 = ++stampCounter;
  const yearCust = new Map<number, number>();
  for (const i of kept) {
    const mi = mIdx[ds.date[i]];
    const o = ds.order[i];
    if (orderSeen2[o] !== stamp2) { orderSeen2[o] = stamp2; monthlyOrders[mi]++; }
    const y = Number(ds.dims.dates[ds.date[i]].slice(0, 4));
    const c = ds.cust[i];
    if (custSeenYear[c] !== stamp3) {
      custSeenYear[c] = stamp3;
      yearCust.set(y, (yearCust.get(y) ?? 0) + 1);
    }
  }

  // tables: top customers by sales (distinct orders counted for the shortlist only)
  const custIdx: number[] = [];
  for (let c = 0; c < nc; c++) if (custSeen[c] === stamp) custIdx.push(c);
  custIdx.sort((a, b) => salesByCust[b] - salesByCust[a]);
  const shortlist = custIdx.slice(0, 120);
  const orderPerCust = new Uint32Array(nc);
  const custOrderSeen = new Map<number, Set<number>>();
  for (const c of shortlist) custOrderSeen.set(c, new Set());
  for (const i of kept) {
    const set = custOrderSeen.get(ds.cust[i]);
    if (set) set.add(ds.order[i]);
  }
  for (const c of shortlist) orderPerCust[c] = custOrderSeen.get(c)!.size;

  const prodOrderSeen = new Map<number, Set<number>>();
  for (let p = 0; p < np; p++) if (prodSeen[p] === stamp) prodOrderSeen.set(p, new Set());
  for (const i of kept) {
    const set = prodOrderSeen.get(ds.prod[i]);
    if (set) set.add(ds.order[i]);
  }

  const countryName = ds.dims.dicts.countries;
  const catName = ds.dims.dicts.categories;
  const lineName = ds.dims.dicts.lines;
  const subName = ds.dims.dicts.subcategories;

  const countries: Row[] = countryName.map((name, idx) => ({
    key: String(idx), name, sales: salesByCountry[idx], qty: 0,
    orders: ordersByCountry[idx], customers: custByCountry[idx],
  })).filter((r) => r.customers > 0 || r.sales > 0).sort((a, b) => b.sales - a.sales);

  const categories: Row[] = catName.map((name, idx) => ({
    key: String(idx), name, sales: salesByCat[idx], qty: qtyByCat[idx],
    orders: ordersByCat[idx], customers: 0,
  })).filter((r) => r.sales > 0 || r.qty > 0).sort((a, b) => b.sales - a.sales);

  const lines: Row[] = lineName.map((name, idx) => ({
    key: String(idx), name, sales: salesByLine[idx], qty: qtyByLine[idx],
    orders: ordersByLine[idx], customers: 0,
  })).filter((r) => r.sales > 0 || r.qty > 0).sort((a, b) => b.sales - a.sales);

  const subcats: Row[] = subName.map((name, idx) => ({
    key: String(idx), name, sales: salesBySub[idx], qty: qtyBySub[idx],
    orders: ordersBySub[idx], customers: 0,
  })).filter((r) => r.sales > 0 || r.qty > 0).sort((a, b) => b.sales - a.sales);

  const topCustomers: Row[] = shortlist.slice(0, 60).map((c) => ({
    key: String(c),
    name: ds.dims.customers[c][0],
    meta: countryName[ds.custCountry[c]],
    sales: salesByCust[c],
    qty: 0,
    orders: orderPerCust[c],
    customers: 0,
  }));

  const topProducts: Row[] = [];
  for (let p = 0; p < np; p++) {
    if (prodSeen[p] !== stamp) continue;
    topProducts.push({
      key: String(p),
      name: ds.dims.products[p][0],
      meta: catName[ds.prodCat[p]],
      sales: salesByProd[p],
      qty: qtyByProd[p],
      orders: prodOrderSeen.get(p)?.size ?? 0,
      customers: 0,
    });
  }
  topProducts.sort((a, b) => b.sales - a.sales);

  const monthly = months
    .map((m, i) => ({ m, sales: monthlySales[i], orders: monthlyOrders[i], qty: monthlyQty[i] }))
    .slice(fromM, toM + 1);

  const yearly = [...yearSales.entries()]
    .map(([y, sales]) => ({ y, sales, orders: 0, customers: yearCust.get(y) ?? 0 }))
    .sort((a, b) => a.y - b.y);

  const newCustomers = [...newCustByYear.entries()]
    .map(([y, customers]) => ({ y, customers }))
    .sort((a, b) => a.y - b.y);

  return {
    rows,
    kpi: {
      sales: totalSales,
      qty: totalQty,
      orders,
      customers,
      products,
      avgOrder: orders ? totalSales / orders : 0,
      avgPrice: rows ? priceSum / rows : 0,
      revenuePerCustomer: customers ? totalSales / customers : 0,
      avgQty: orders ? totalQty / orders : 0,
    },
    monthly,
    yearly,
    countries,
    categories,
    lines,
    subcats,
    gender: [0, 1, 2].map((code) => ({ code, sales: genderSales[code], customers: genderCust[code] })),
    marital: [0, 1, 2].map((code) => ({ code, sales: maritalSales[code], customers: maritalCust[code] })),
    newCustomers,
    topCustomers,
    topProducts,
    totals: { sales: totalSales, orders, customers },
  };
}
