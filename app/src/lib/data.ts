/** Client-side loader for the Gold layer.
 *
 *  The ETL writes a 10-byte-per-row binary (date u16 | customer u16 | product u8 |
 *  order u16 | sales u16 | qty u8) plus gold-dims.json with the dictionaries.
 *  Everything the dashboard shows is computed from these two files in the browser.
 */

export type Dims = {
  generated_at: string;
  rows: number;
  dates: string[]; // YYYY-MM-DD, ascending
  dicts: { countries: string[]; categories: string[]; subcategories: string[]; lines: string[] };
  customers: [string, number, string, string][]; // name, country idx, gender, marital status
  products: [string, number, number, number][]; // name, category idx, subcategory idx, line idx
  orders: number;
};

export type Dataset = {
  dims: Dims;
  n: number;
  date: Uint16Array;
  cust: Uint16Array;
  prod: Uint8Array;
  order: Uint16Array;
  sales: Uint16Array;
  qty: Uint8Array;
  /** per-row lookups, built once after load */
  rowCountry: Uint8Array;
  custCountry: Uint8Array;
  custGender: Uint8Array;
  custMarital: Uint8Array;
  prodCat: Uint8Array;
  prodLine: Uint8Array;
  prodSub: Uint8Array;
  /** first order year per customer, for the "new customers" series */
  firstYear: Int16Array;
  years: number[];
  months: string[]; // YYYY-MM labels, ascending
};

const RECORD = 10;

async function fetchBytes(base: string): Promise<ArrayBuffer> {
  const gz = await fetch(`${base}/data/gold.bin.gz`);
  if (gz.ok && typeof DecompressionStream !== 'undefined' && gz.body) {
    const stream = gz.body.pipeThrough(new DecompressionStream('gzip'));
    return await new Response(stream).arrayBuffer();
  }
  const plain = await fetch(`${base}/data/gold.bin`);
  if (!plain.ok) throw new Error('gold.bin missing');
  return await plain.arrayBuffer();
}

export async function loadDataset(base: string): Promise<Dataset> {
  const [dims, bytes] = await Promise.all([
    fetch(`${base}/data/gold-dims.json`).then((r) => {
      if (!r.ok) throw new Error('gold-dims.json missing');
      return r.json() as Promise<Dims>;
    }),
    fetchBytes(base),
  ]);

  const n = Math.floor(bytes.byteLength / RECORD);
  const view = new DataView(bytes);
  const date = new Uint16Array(n);
  const cust = new Uint16Array(n);
  const prod = new Uint8Array(n);
  const order = new Uint16Array(n);
  const sales = new Uint16Array(n);
  const qty = new Uint8Array(n);

  for (let i = 0, o = 0; i < n; i++, o += RECORD) {
    date[i] = view.getUint16(o, true);
    cust[i] = view.getUint16(o + 2, true);
    prod[i] = view.getUint8(o + 4);
    order[i] = view.getUint16(o + 5, true);
    sales[i] = view.getUint16(o + 7, true);
    qty[i] = view.getUint8(o + 9);
  }

  const nc = dims.customers.length;
  const np = dims.products.length;
  const custCountry = new Uint8Array(nc);
  const custGender = new Uint8Array(nc);
  const custMarital = new Uint8Array(nc);
  const genderDict = ['Male', 'Female', 'n/a'];
  const maritalDict = ['Married', 'Single', 'N/A'];
  for (let i = 0; i < nc; i++) {
    custCountry[i] = dims.customers[i][1];
    custGender[i] = Math.max(0, genderDict.indexOf(dims.customers[i][2]));
    custMarital[i] = Math.max(0, maritalDict.indexOf(dims.customers[i][3]));
  }
  const prodCat = new Uint8Array(np);
  const prodSub = new Uint8Array(np);
  const prodLine = new Uint8Array(np);
  for (let i = 0; i < np; i++) {
    prodCat[i] = dims.products[i][1];
    prodSub[i] = dims.products[i][2];
    prodLine[i] = dims.products[i][3];
  }

  const rowCountry = new Uint8Array(n);
  for (let i = 0; i < n; i++) rowCountry[i] = custCountry[cust[i]];

  // first order year per customer (whole dataset, not filtered)
  const firstYear = new Int16Array(nc).fill(-1);
  for (let i = 0; i < n; i++) {
    const y = Number(dims.dates[date[i]].slice(0, 4));
    const c = cust[i];
    if (firstYear[c] === -1 || y < firstYear[c]) firstYear[c] = y;
  }

  const years = Array.from(new Set(dims.dates.map((d) => Number(d.slice(0, 4))))).sort();
  const months = Array.from(new Set(dims.dates.map((d) => d.slice(0, 7)))).sort();

  return {
    dims, n, date, cust, prod, order, sales, qty,
    rowCountry, custCountry, custGender, custMarital, prodCat, prodLine, prodSub,
    firstYear, years, months,
  };
}
