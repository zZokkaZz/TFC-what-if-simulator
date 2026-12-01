/**
 * Đọc data/TFC_Round2.xlsx (tab R2_*, trích từ game bằng notes/prompts_trich_xuat_R2.md) → src/data/round2.json,
 * và data/TFC_Analysis_R-2_R2.xlsx (bảng Analysis của game, round −2 … 2) → src/data/history.json.
 * Nguyên tắc như build-data-r1.ts: tìm bảng theo dòng tiêu đề / nhãn, không hard-code tọa độ ô, thiếu thì dừng (không đoán).
 * Chạy: npm run data
 */
import { createRequire } from 'node:module';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseVN } from './lib/parse';
import type { ComponentKey, SkuKey } from '../src/data/types';
import type { HistoryData, R2FinanceRow, Round2Data } from '../src/data/round2Types';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
type Cell = string | number | boolean | null;
type Rows = Cell[][];
function fail(msg: string): never { console.error(`\n✖ build-data-r2: ${msg}\n`); process.exit(1); }
const str = (v: unknown) => String(v ?? '').normalize('NFC').trim();

// ======================= Lịch sử (Analysis −2 … 2) =======================
const HSRC = resolve('data/TFC_Analysis_R-2_R2.xlsx');
if (existsSync(HSRC)) {
  const hb = XLSX.readFile(HSRC);
  const tables: HistoryData['tables'] = {};
  for (const n of hb.SheetNames) {
    const rows = XLSX.utils.sheet_to_json<Cell[]>(hb.Sheets[n], { header: 1, raw: true, defval: null, blankrows: false });
    if (rows.length < 2) continue;
    const head = rows[0].map(str);
    const ri = head.findIndex((h) => /^Round$/i.test(h));
    if (ri < 0) fail(`${n}: thiếu cột Round`);
    tables[n] = rows.slice(1).filter((r) => parseVN(r[ri]) !== null).map((r) => Object.fromEntries(head.map((h, j) => [h || `col${j}`, typeof r[j] === 'number' ? r[j] as number : r[j] === null ? null : str(r[j])])));
  }
  const out: HistoryData = { meta: { source: 'data/TFC_Analysis_R-2_R2.xlsx', generatedAt: new Date().toISOString(), sheets: hb.SheetNames }, tables };
  writeFileSync(resolve('src/data/history.json'), JSON.stringify(out, null, 1) + '\n');
  console.log(`✔ Đã ghi src/data/history.json · ${Object.keys(tables).length} bảng Analysis (round −2 … 2)`);
} else console.log('ℹ build-data-r2: chưa có data/TFC_Analysis_R-2_R2.xlsx — bỏ qua lịch sử');

// ======================= Round 2 =======================
const SRC = resolve('data/TFC_Round2.xlsx');
const OUT = resolve('src/data/round2.json');
if (!existsSync(SRC)) { console.log('ℹ build-data-r2: chưa có data/TFC_Round2.xlsx — bỏ qua'); process.exit(0); }
const wb = XLSX.readFile(SRC);
function sheet(name: string): Rows {
  const n = wb.SheetNames.find((s) => s.normalize('NFC').toLowerCase() === name.toLowerCase());
  if (!n) fail(`Thiếu tab ${name}. Có: ${wb.SheetNames.join(', ')}`);
  return XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[n], { header: 1, raw: true, defval: null, blankrows: false });
}
const num = (v: Cell, what: string): number => { const x = parseVN(v); if (x === null) fail(`${what}: "${v}" không phải số`); return x; };
const pct = (v: Cell, what: string): number => { const x = num(v, what); return x > 1.5 ? x / 100 : x; };
const bool = (v: Cell): boolean => /true|✓|^yes/i.test(str(v));
function table(rows: Rows, head: RegExp, what: string) {
  const i = rows.findIndex((r) => head.test(str(r[0])));
  if (i < 0) fail(`${what}: không thấy dòng tiêu đề ${head}`);
  const cols = rows[i].map(str);
  const body: Rows = [];
  for (let k = i + 1; k < rows.length; k++) {
    const r = rows[k];
    if (!str(r[0]) || /^(popup|bóng đèn|ghi chú|biểu đồ|cột|nhận xét|thiếu|kiểm tra|tổng)/i.test(str(r[0]))) break;
    body.push(r);
  }
  const c = (re: RegExp) => { const j = cols.findIndex((h) => re.test(h)); if (j < 0) fail(`${what}: thiếu cột ${re}. Có: ${cols.join(' | ')}`); return j; };
  return { cols, body, c };
}
const r0 = JSON.parse(readFileSync(resolve('src/data/round0.json'), 'utf8')) as { products: { key: SkuKey; name: string }[] };
const skuOf = (name: string): SkuKey => {
  const n = str(name).toLowerCase();
  const p = r0.products.find((x) => x.name.toLowerCase() === n);
  if (!p) fail(`SKU "${name}" không khớp tên sản phẩm R0`);
  return p.key;
};
const compOf = (name: string): ComponentKey => {
  const n = str(name).toLowerCase();
  const map: [RegExp, ComponentKey][] = [[/^pack/, 'Pack'], [/^pet/, 'PET'], [/^orange/, 'Orange'], [/^mango/, 'Mango'], [/^vitamin/, 'Vitamin C']];
  const hit = map.find(([re]) => re.test(n));
  if (!hit) fail(`Nguyên liệu "${name}" không nhận ra`);
  return hit[1];
};
const CUSTOMERS = ['Food & Groceries', 'LAND Market', "Dominick's"];

// ---------- Finance ----------
const finRows = sheet('R2_Finance');
const fh = finRows.findIndex((r) => /^round$/i.test(str(r[0])));
if (fh < 0) fail('R2_Finance: thiếu dòng "Round"');
if (parseVN(finRows[fh][1]) !== 2 || parseVN(finRows[fh][2]) !== 1) fail('R2_Finance: dòng "Round" phải có cột 2 rồi 1');
const rows: R2FinanceRow[] = [];
for (const r of finRows.slice(fh + 1)) {
  const v2 = parseVN(r[1]), v1 = parseVN(r[2]), lv = parseVN(r[4]);
  if (v2 === null || v1 === null || lv === null) continue; // bỏ dòng ghi chú ("ROI Round 2 riêng", "Weighted ROI", kiểm tra)
  rows.push({ label: str(r[0]), r2: v2, r1: v1, level: lv });
}
const byLabel = (re: RegExp) => rows.find((x) => re.test(x.label)) ?? fail(`R2_Finance: thiếu dòng ${re}`);
const idx = (re: RegExp) => { const i = rows.findIndex((x) => re.test(x.label)); if (i < 0) fail(`R2_Finance: thiếu dòng ${re}`); return i; };
// Contracted: các dòng khách ngay sau "Contracted sales revenue"; penalty: sau dòng "Service level"
const contracted: Record<string, number> = {}, penaltyBonus: Record<string, number> = {};
const ci = idx(/^Contracted sales revenue$/), si = idx(/^Service level$/);
for (const c of CUSTOMERS) {
  const k = rows.slice(ci + 1, ci + 4).find((x) => x.label === c), p = rows.slice(si + 1, si + 4).find((x) => x.label === c);
  if (!k || !p) fail(`R2_Finance: thiếu dòng contracted / penalty của ${c}`);
  contracted[c] = k.r2; penaltyBonus[c] = p.r2;
}
const roiRow = byLabel(/^ROI$/);
const realizedRevenue = byLabel(/^Realized revenue$/).r2;
const sumK = CUSTOMERS.reduce((s, c) => s + contracted[c] + penaltyBonus[c], 0);
if (Math.abs(sumK - realizedRevenue) > 2) fail(`R2_Finance: realized revenue ${realizedRevenue} ≠ Σ contracted + penalty ${sumK}`);
const op = byLabel(/^Operating profit$/), inv = byLabel(/^Investment$/), pay = byLabel(/^Payment terms$/), intr = byLabel(/^Interest$/);
if (Math.abs(op.r2 / inv.r2 - roiRow.r2) > 0.0006) fail(`R2_Finance: OP ÷ Investment = ${(op.r2 / inv.r2).toFixed(4)} ≠ ROI ${roiRow.r2}`);

// ---------- Quyết định (decision log Round 2) ----------
const opsDec = sheet('R2_Ops_decisions');
const od = (group: RegExp, label: RegExp) => opsDec.find((r) => group.test(str(r[0])) && label.test(str(r[1])))?.[2] ?? fail(`R2_Ops_decisions: thiếu ${group} / ${label}`);
const rmInspection: Record<string, boolean> = {};
for (const r of opsDec.filter((r) => /^per supplier$/i.test(str(r[0])))) rmInspection[str(r[1]).replace(/^Raw materials inspection\s*[—-]\s*/i, '')] = bool(r[2]);
if (Object.keys(rmInspection).length !== 5) fail(`R2_Ops_decisions: cần 5 dòng RM inspection, có ${Object.keys(rmInspection).length}`);

const scDec = sheet('R2_SC_decisions');
const scC = table(scDec, /^Stock management components$/i, 'R2_SC_decisions (NL)');
const scComponents = {} as Round2Data['decisions']['sc']['components'];
for (const r of scC.body) { if (parseVN(r[1]) === null) break; scComponents[compOf(str(r[0]))] = { safetyStockWeeks: num(r[scC.c(/Safety stock/)], 'SS NL'), lotSizeWeeks: num(r[scC.c(/Lot size/)], 'Lot NL') }; }
const fzI = scDec.findIndex((r) => /^Production management/i.test(str(r[0])));
const frozen = fzI >= 0 ? scDec.slice(fzI + 1).map((r) => parseVN(r[1])).find((x) => x !== null) : null;
if (frozen === null || frozen === undefined) fail('R2_SC_decisions: thiếu Frozen period');
const scP = table(scDec, /^Stock management finished goods/i, 'R2_SC_decisions (TP)');
const scProducts = {} as Round2Data['decisions']['sc']['products'];
for (const r of scP.body) { if (parseVN(r[1]) === null) break; scProducts[skuOf(str(r[0]))] = { productionIntervalDays: num(r[scP.c(/interval/i)], 'interval'), safetyStockWeeks: num(r[scP.c(/Safety stock/)], 'SS TP') }; }

const purDec = table(sheet('R2_Pur_decisions'), /^Component$/, 'R2_Pur_decisions');
const purchasing = {} as Round2Data['decisions']['purchasing'];
for (const r of purDec.body) {
  const c = purDec.c;
  purchasing[compOf(str(r[0]))] = {
    supplier: str(r[c(/^Supplier$/)]), contractIndex: num(r[c(/Contract index/)], 'CI NCC'), quality: str(r[c(/^Quality/)]),
    leadTimeDays: num(r[c(/Lead time/)], 'lead time'), certified: bool(r[c(/Certification/)]), transport: str(r[c(/Transport mode/)]),
    freeCapacity: pct(r[c(/Free capacity/)], 'free capacity'), paymentTermWeeks: num(r[c(/Payment term/)], 'payment term NCC'),
    tradeUnit: str(r[c(/Trade unit/)]), agreedReliability: pct(r[c(/Agreed delivery/)], 'agreed reliability'), deliveryWindow: str(r[c(/Delivery window/)]),
  };
}

const salesDecRows = sheet('R2_Sales_decisions');
const sd = table(salesDecRows, /^Customer$/, 'R2_Sales_decisions');
const salesCustomers: Round2Data['decisions']['sales']['customers'] = {};
for (const r of sd.body) {
  if (!CUSTOMERS.includes(str(r[0]))) break;
  const c = sd.c;
  salesCustomers[str(r[0])] = {
    contractIndex: num(r[c(/Contract index/)], 'CI khách'), serviceLevelType: str(r[c(/Service level type/)]), serviceLevel: pct(r[c(/^Service level \(%\)/)], 'SL'),
    shelfLife: pct(r[c(/Shelf life/)], 'shelf life'), orderDeadline: str(r[c(/Order deadline/)]), tradeUnit: str(r[c(/Trade unit/)]),
    paymentTermWeeks: num(r[c(/Payment term/)], 'payment term khách'), promotionalPressure: str(r[c(/Promotional pressure/)]), promotionHorizon: str(r[c(/Promotion horizon/)]),
  };
}
const shortRow = salesDecRows.find((r) => /^Shortage rule$/i.test(str(r[0]))) ?? fail('R2_Sales_decisions: thiếu Shortage rule');
const customerPriority = salesDecRows.filter((r) => /^Customer priority \d+$/i.test(str(r[0])) && str(r[1]))
  .sort((a, b) => num(str(a[0]).replace(/\D/g, ''), 'priority') - num(str(b[0]).replace(/\D/g, ''), 'priority')).map((r) => str(r[1]));

// ---------- Kết quả ----------
const mbRows = sheet('R2_Ops_mixing_bottling');
const mb = table(mbRows, /^Line$/, 'R2_Ops_mixing_bottling');
const L = mb.body[0];
const mixI = mbRows.findIndex((r) => /^Mixer$/i.test(str(r[0])));
const mixRow = mixI >= 0 ? mbRows[mixI + 1] : fail('R2_Ops_mixing_bottling: thiếu bảng Mixer');

const whRows = sheet('R2_Ops_warehousing');
const wh = table(whRows, /^Inbound\/Outbound$/, 'R2_Ops_warehousing');
const whOf = (re: RegExp) => {
  const r = whRows.find((x) => re.test(str(x[0]))) ?? fail(`R2_Ops_warehousing: thiếu ${re}`);
  const c = wh.c;
  return {
    capacity: num(r[c(/^Capacity/)], 'capacity'), usage: num(r[c(/^Usage/)], 'usage'), utilization: pct(r[c(/Cube/)], 'cube'), overflow: pct(r[c(/^Overflow/)], 'overflow'),
    orderLinesPerWeek: num(r[c(/Order lines/)], 'order lines'), palletsPerWeek: num(r[c(/Pallets\/tanks/)], 'pallets'), hoursPerWeek: num(r[c(/Hours per week/)], 'hours'), flexFte: num(r[c(/Flexible/)], 'flex'),
  };
};
const tankRow = whRows.find((x) => /^Outsourcing tank yard$/i.test(str(x[0]))) ?? fail('thiếu tank yard');
const dRows = sheet('R2_Ops_warehousing_daily');
const dh = table(dRows, /^Day$/, 'R2_Ops_warehousing_daily');
const dayVals = dh.body.filter((r) => parseVN(r[0]) !== null && num(r[0], 'ngày') >= 1); // x = 0 trùng x = 1 (như R1)
if (dayVals.length !== 130) fail(`R2_Ops_warehousing_daily: cần 130 ngày, đọc được ${dayVals.length}`);

const comp = table(sheet('R2_SC_component'), /^Component$/, 'R2_SC_component');
const components = {} as Round2Data['components'];
for (const r of comp.body) {
  const c = comp.c;
  components[compOf(str(r[0]))] = {
    reliability: pct(r[c(/Delivery reliability/)], 'rel'), stockUnits: num(r[c(/^Stock \(pieces/)], 'stock'), stockWeeks: num(r[c(/^Stock \(weeks/)], 'weeks'), stockValue: num(r[c(/^Stock value/)], 'value'),
    demandPerWeek: num(r[c(/Demand per week/)], 'demand'), availability: pct(r[c(/availability/i)], 'avail'), amountPurchased: num(r[c(/Amount purchased/)], 'purchased'), orderSize: num(r[c(/Order size/)], 'order'),
    obsoletes: pct(r[c(/^Obsoletes/)], 'obs NL'), economicWeeks: num(r[c(/Economic inventory/)], 'economic'),
  };
}
const prodRows = sheet('R2_SC_product');
const prod = table(prodRows, /^Warehouse \/ Product$/, 'R2_SC_product');
const products = {} as Round2Data['products'];
for (const r of prod.body) {
  if (parseVN(r[1]) === null) continue; // dòng kho "DC Netherlands"
  const c = prod.c;
  products[skuOf(str(r[0]))] = {
    demandPerWeek: num(r[c(/Demand per week/)], 'demand'), slPieces: pct(r[c(/Service level \(pieces/)], 'sl'), slOrderLines: pct(r[c(/Service level \(order/)], 'sl ol'),
    stockWeeks: num(r[c(/^Stock \(weeks/)], 'weeks'), stockValue: num(r[c(/^Stock value/)], 'value'), obsoletes: pct(r[c(/^Obsoletes \(%/)], 'obs'), obsoleteValuePerWeek: num(r[c(/Obsoletes value/)], 'obs value'),
    batches: num(r[c(/Production batches/)], 'batches'), startupLossPerBatch: num(r[c(/Start up/)], 'startup'), rejects: num(r[c(/Rejects/)], 'rejects'), planAdherence: pct(r[c(/plan adherence/i)], 'adh'),
  };
}
const sup = table(sheet('R2_Pur_supplier'), /^Supplier\/Component$/, 'R2_Pur_supplier');
const suppliers = {} as Round2Data['suppliers'];
for (let i = 0; i + 1 < sup.body.length; i += 2) {
  const s = sup.body[i], k = sup.body[i + 1], c = sup.c;
  suppliers[compOf(str(k[0]))] = {
    supplier: str(s[0]), reliability: pct(s[c(/Delivery reliability/)], 'rel'), rejection: pct(s[c(/Rejection/)], 'rej'), deliveries: num(s[c(/^Deliveries/)], 'deliveries'),
    orderLines: num(s[c(/^Order lines/)], 'order lines'), purchaseValue: num(s[c(/Purchase value/)], 'pv'), transportCosts: num(s[c(/Transport costs/)], 'transport'),
    amountPurchased: num(k[c(/Amount purchased/)], 'amount'), pricePaid: num(k[c(/Purchase price/)], 'price'), orderSize: num(k[c(/Order size/)], 'order'),
  };
}
const cust = table(sheet('R2_Sales_customer'), /^Customer$/, 'R2_Sales_customer');
const customers: Round2Data['customers'] = {};
for (const r of cust.body) {
  const c = cust.c;
  customers[str(r[0])] = {
    attainedContractIndex: num(r[c(/Attained contract/)], 'att ci'), slPieces: pct(r[c(/\(pieces\)/)], 'sl p'), slOrderLines: pct(r[c(/\(order lines\)/)], 'sl ol'), slOrders: pct(r[c(/\(orders\)/)], 'sl o'),
    revenue: num(r[c(/^Revenue/)], 'revenue'), palletsPerWeek: num(r[c(/Pallets per week/)], 'pallets'), distributionCost: num(r[c(/Distribution/)], 'dist'),
    attainedShelfLife: pct(r[c(/Attained shelf life/)], 'shelf'), daysInWarehouse: num(r[c(/Days in warehouse/)], 'days'),
  };
}
// ---------- KPI dashboard (đường của đội + vùng cam) ----------
const kpi: Record<string, number> = {};
const kpiHistory: Round2Data['kpiHistory'] = {};
for (const tab of ['R2_Ops_dashboard', 'R2_SC_dashboard', 'R2_Sales_dashboard', 'R2_Pur_dashboard', 'R2_MyCompany']) {
  for (const r of sheet(tab)) {
    const chart = str(r[0]).replace(/\s+/g, ' '), line = str(r[1]);
    if (!chart || !line || /^(Biểu đồ|Đường)$/i.test(chart)) continue;
    const vals = [2, 3, 4, 5, 6].map((j) => parseVN(r[j]));
    if (vals.every((v) => v === null)) continue;
    const h = (kpiHistory[chart] ??= { team: [], bandLow: [], bandHigh: [] });
    if (/đường của đội/i.test(line)) h.team = vals; else if (/low/i.test(line)) h.bandLow = vals; else if (/high/i.test(line)) h.bandHigh = vals;
  }
}
for (const [k, h] of Object.entries(kpiHistory)) {
  const v = h.team[4];
  if (v === null || v === undefined) continue;
  kpi[k] = /\(%\)|Service level|ROI/i.test(k) ? v / 100 : v;
}
kpi['Cube utilization raw materials warehouse'] = whOf(/^Raw materials warehouse$/i).utilization;
kpi['Cube utilization finished goods warehouse'] = whOf(/^Finished goods warehouse$/i).utilization;
kpi['Production plan adherence'] = pct(L[mb.c(/plan adherence/i)], 'adh');

const out: Round2Data = {
  meta: { source: 'data/TFC_Round2.xlsx', generatedAt: new Date().toISOString(), sheets: wb.SheetNames },
  finance: {
    rows, roi: roiRow.r2, realizedRevenue, contracted, penaltyBonus, operatingProfit: op.r2, investment: inv.r2,
    paymentTerms: { r2: pay.r2, r1: pay.r1 }, stock: byLabel(/^Stock$/).r2, interest: { r2: intr.r2, r1: intr.r1 },
  },
  decisions: {
    ops: {
      rmPalletLocations: num(od(/^Raw materials/i, /pallet locations/i), 'RM pallet'), rmFte: num(od(/^Raw materials/i, /FTE/), 'RM FTE'), intakeDays: num(od(/^Raw materials/i, /Intake/), 'intake'),
      preventiveMaintenance: str(od(/^General/i, /Preventive/)), breakdownTraining: bool(od(/^General/i, /training/i)), bottlingLine: str(od(/^Line/i, /Bottling line/)),
      shifts: num(od(/^Line/i, /shifts/), 'shifts'), smed: bool(od(/^Line/i, /SMED/)), increaseSpeed: bool(od(/^Line/i, /speed/i)),
      fgPalletLocations: num(od(/^Finished/i, /pallet locations/i), 'FG pallet'), fgFte: num(od(/^Finished/i, /FTE/), 'FG FTE'), rmInspection,
      mixer: str(od(/^Mixers/i, /^Mixer$/)),
    } as Round2Data['decisions']['ops'],
    sc: { components: scComponents, frozenPeriodWeeks: frozen, products: scProducts },
    purchasing,
    sales: { customers: salesCustomers, shortageRule: str(shortRow[1]), customerPriority },
  },
  line: {
    name: str(L[0]), run: num(L[mb.c(/^Run time \(hours/)], 'run'), changeover: num(L[mb.c(/^Changeover time \(hours/)], 'co'), breakdown: num(L[mb.c(/^Breakdown time \(hours/)], 'bd'),
    unused: num(L[mb.c(/^Unused capacity \(hours/)], 'unused'), overtime: num(L[mb.c(/^Overtime \(hours/)], 'ot'), startupLossEur: num(L[mb.c(/Start up/)], 'startup'), planAdherence: pct(L[mb.c(/plan adherence/i)], 'adh'),
  },
  mixer: { cleaningShare: pct(mixRow[1], 'cleaning'), avgLotL: num(mixRow[2], 'lot') },
  warehouse: {
    rm: whOf(/^Raw materials warehouse$/i), fg: whOf(/^Finished goods warehouse$/i), tankDaysPerWeek: num(tankRow[wh.c(/tank-days/)], 'tank-days'),
    dailyHours: { rm: dayVals.map((r) => num(r[1], 'giờ NL')), fg: dayVals.map((r) => num(r[2], 'giờ TP')) },
  },
  components, products, suppliers, customers, kpi, kpiHistory,
};
for (const [k, v] of [['NL', Object.keys(components).length], ['SKU', Object.keys(products).length], ['NCC', Object.keys(suppliers).length], ['khách', Object.keys(customers).length], ['NL quyết định', Object.keys(scComponents).length], ['SKU quyết định', Object.keys(scProducts).length], ['NCC quyết định', Object.keys(purchasing).length], ['khách quyết định', Object.keys(salesCustomers).length]] as const) {
  const need = /SKU/.test(k) ? 6 : /khách/.test(k) ? 3 : 5;
  if (v !== need) fail(`đọc được ${v} ${k} (cần ${need})`);
}
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`✔ Đã ghi ${OUT} · ROI R2 = ${(out.finance.roi * 100).toFixed(2)}% · OP ${out.finance.operatingProfit} · Investment ${out.finance.investment}`);
