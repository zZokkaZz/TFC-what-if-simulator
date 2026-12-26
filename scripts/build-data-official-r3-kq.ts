/**
 * VÒNG CHÍNH THỨC — KẾT QUẢ THẬT ROUND 3: đọc data/official/TFC_Official_R3_KQ.xlsx (tab R3_*, AN_*, đội trích từ game 26/12/2026 sau khi
 * Round 3 tính xong; đội nộp bộ 15 ô = notes/R3_chot_nop.json) → src/data/official/round3_results.json (kiểu OfficialR3Results).
 *
 * Nguyên tắc (CLAUDE.md mục 0): chép nguyên số; tìm bảng theo tiêu đề cột / nhãn dòng, không hard-code tọa độ ô;
 * thiếu cột / nhãn lạ → DỪNG, không đoán. Không ghi thời điểm tạo vào JSON. Bảng xếp hạng: chỉ giữ hạng và số, không giữ tên đội khác.
 * Khác file Round 2: decision log gộp một tab dài (Phòng | Màn hình | Ô | Round 2 | Round 3), KPI dạng dài, kho thành phẩm đổi thành "Outsourced warehouse".
 *
 * Chạy: npm run data (tự bỏ qua nếu chưa có file).
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ComponentKey, Round0Data, RoundPlayed, SkuKey } from '../src/data/types';
import type { OfficialR2Component, OfficialR2Customer, OfficialR2Product, OfficialR2Warehouse } from '../src/data/officialR2ResultsTypes';
import { officialR2StartInputs, officialR3StartInputs, officialR3SubmitInputs } from '../src/model/officialR2';
import type { OfficialR3FinanceRow, OfficialR3Kpi, OfficialR3Results } from '../src/data/officialR3ResultsTypes';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const SRC = resolve('data/official/TFC_Official_R3_KQ.xlsx');
const OUT = resolve('src/data/official/round3_results.json');
if (!existsSync(SRC)) { console.log('ℹ build-data-official-r3-kq: chưa có data/official/TFC_Official_R3_KQ.xlsx — bỏ qua'); process.exit(0); }

type Cell = string | number | boolean | null;
type Rows = Cell[][];
function fail(msg: string): never { console.error(`\n✖ build-data-official-r3-kq: ${msg}\n`); process.exit(1); }
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const n = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const num = (v: unknown, what: string): number => { const x = n(v); if (x === null) fail(`${what}: "${String(v)}" không phải số`); return x; };

const wb = XLSX.readFile(SRC);
function sheet(name: string): Rows {
  const nm = wb.SheetNames.find((s) => s.normalize('NFC').toLowerCase() === name.toLowerCase());
  if (!nm) fail(`Thiếu tab ${name}. Có: ${wb.SheetNames.join(', ')}`);
  return XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[nm], { header: 1, raw: true, defval: null, blankrows: true });
}
/** Bảng có dòng tiêu đề mà ô đầu khớp `head` (và có ít nhất `minCols` cột): cột + các dòng tới dòng trống. */
function table(rows: Rows, head: RegExp, what: string, minCols = 2) {
  const i = rows.findIndex((r) => head.test(str(r[0])) && r.filter((x) => str(x) !== '').length >= minCols);
  if (i < 0) fail(`${what}: không thấy dòng tiêu đề ${head}`);
  const cols = rows[i].map(str);
  const body: Rows = [];
  for (let k = i + 1; k < rows.length; k++) {
    if (rows[k].every((x) => str(x) === '')) break;
    body.push(rows[k]);
  }
  const c = (re: RegExp) => { const j = cols.findIndex((x) => re.test(x)); if (j < 0) fail(`${what}: thiếu cột ${re} (có: ${cols.join(' | ')})`); return j; };
  return { cols, body, c };
}

const SKU_OF: Record<string, SkuKey> = {
  'Fressie Orange 1 liter': 'Orange 1L', 'Fressie Orange/Mango 1 liter': 'Mango 1L', 'Fressie Orange/Mango+C 1L': 'C-power 1L',
  'Fressie Orange PET': 'Orange PET', 'Fressie Orange/C-power PET': 'C-power PET', 'Fressie Orange/Mango PET': 'Mango PET',
};
const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const skuOf = (name: unknown): SkuKey => { const k = SKU_OF[str(name)]; if (!k) fail(`SKU lạ "${str(name)}"`); return k; };
const nameOf = (sku: SkuKey) => Object.keys(SKU_OF).find((k) => SKU_OF[k] === sku)!;
const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const compOf = (name: unknown): ComponentKey => {
  const s = str(name);
  if (/^Pack/i.test(s)) return 'Pack';
  return COMPS.find((c) => c.toLowerCase() === s.toLowerCase()) ?? fail(`nguyên liệu lạ "${s}"`);
};
const CUSTOMERS = ['Super', 'Convi', 'SAVE'];

// ======================= Finance =======================
const tFin = table(sheet('R3_Finance'), /^Round$/, 'R3_Finance');
const cR3 = tFin.c(/^Round 3$/), cR2 = tFin.c(/^Round 2$/), cDiff = tFin.c(/^Difference$/), cLvl = tFin.c(/^Cấp$/);
const stack: OfficialR3FinanceRow[] = [];
const finance: OfficialR3FinanceRow[] = tFin.body.map((r) => {
  const level = num(r[cLvl], `cấp dòng ${str(r[0])}`);
  while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
  const row: OfficialR3FinanceRow = {
    label: str(r[0]), level, parent: stack.length ? stack[stack.length - 1].label : null,
    r3: num(r[cR3], `R3 ${str(r[0])}`), r2: num(r[cR2], `R2 ${str(r[0])}`), diff: num(r[cDiff], `Difference ${str(r[0])}`),
  };
  stack.push(row);
  return row;
});
const fin = (label: string, parent?: string) => {
  const r = finance.find((x) => x.label === label && (parent === undefined || x.parent === parent));
  return r ? r.r3 : fail(`R3_Finance thiếu dòng ${label}${parent ? ` (dưới ${parent})` : ''}`);
};
for (const l of ['ROI', 'Realized revenue', 'Gross margin', 'Indirect cost', 'Operating profit', 'Investment', 'Outsourcing pallet locations', 'Outsourcing handling', 'VMI with customers']) fin(l);

// ======================= Khách hàng =======================
const rowsCus = sheet('R3_Sales_customer');
const tCus = table(rowsCus, /^Customer$/, 'R3_Sales_customer', 5);
const tBon = table(rowsCus.slice(rowsCus.findIndex((r) => /^Bonus or penalties >/.test(str(r[0])))), /^Customer$/, 'R3_Sales_customer (thưởng phạt)');
const customers = Object.fromEntries(CUSTOMERS.map((cu) => {
  const r = tCus.body.find((x) => str(x[0]) === cu) ?? fail(`R3_Sales_customer thiếu ${cu}`);
  const v = (re: RegExp) => num(r[tCus.c(re)], `${cu} ${re}`);
  const o: OfficialR2Customer = {
    attainedCi: v(/^Attained contract index$/), slPieces: v(/^Service level \(pieces\)$/), slOrderLines: v(/^Service level \(order lines\)$/),
    slOrders: v(/^Service level \(orders\)$/), osa: v(/^OSA$/), revenue: v(/^Revenue$/), grossMarginPerWeek: v(/^Gross margin per week$/),
    shipmentsPerWeek: v(/^Shipments per week$/), orderLinesPerWeek: v(/^Order lines per week$/), palletsPerWeek: v(/^Pallets per week$/),
    daysInWarehouse: v(/^Days in warehouse$/), attainedShelfLife: v(/^Attained shelf life/), distributionCosts: v(/^Distribution costs$/),
    contracted: fin(cu, 'Contracted sales revenue'), bonus: fin(cu, 'Service level'),
  };
  const b = tBon.body.find((x) => str(x[0]) === cu) ?? fail(`R3_Sales_customer thiếu thưởng phạt ${cu}`);
  if (num(b[1], `thưởng phạt ${cu}`) !== o.bonus) fail(`R3_Sales_customer ${cu}: thưởng phạt ${String(b[1])} ≠ Finance ${o.bonus}`);
  return [cu, o];
})) as Record<string, OfficialR2Customer>;

const tCp = table(sheet('R3_Sales_customer_product'), /^Customer$/, 'R3_Sales_customer_product');
const customerProducts: OfficialR3Results['customerProducts'] = tCp.body.map((r) => {
  const cu = str(r[0]);
  if (!CUSTOMERS.includes(cu)) fail(`R3_Sales_customer_product: khách lạ "${cu}"`);
  const v = (re: RegExp) => num(r[tCp.c(re)], `${cu}/${str(r[1])} ${re}`);
  return {
    customer: cu, sku: skuOf(r[tCp.c(/^Product$/)]), demandPerWeek: v(/^Demand per week \(pieces\)$/), salesPrice: v(/^Sales price$/),
    attainedShelfLife: v(/^Attained shelf life/), slPieces: v(/^Service level \(pieces\)$/), slOrderLines: v(/^Service level \(order lines\)$/),
    osa: v(/^OSA$/), promoExtra: v(/^Additional sales/),
    demandValuePerWeek: v(/^Demand value per week$/), grossMarginPerWeek: v(/^Gross margin per week$/), grossMarginPerPiece: v(/^Gross margin per piece$/),
  };
});
if (customerProducts.length !== 15) fail(`R3_Sales_customer_product: ${customerProducts.length} cặp khách–SKU (cần 15)`);

// ======================= Sản phẩm =======================
const tSp = table(sheet('R3_SC_product'), /^Warehouse$/, 'R3_SC_product');
const tSales = table(sheet('R3_Sales_product'), /^Product$/, 'R3_Sales_product');
const tAnP = table(sheet('AN_Product'), /^Round$/, 'AN_Product');
const products = Object.fromEntries(SKUS.map((sku) => {
  const r = tSp.body.find((x) => SKU_OF[str(x[tSp.c(/^Product$/)])] === sku) ?? fail(`R3_SC_product thiếu ${sku}`);
  const s = tSales.body.find((x) => SKU_OF[str(x[0])] === sku) ?? fail(`R3_Sales_product thiếu ${sku}`);
  const a = tAnP.body.find((x) => str(x[0]) === '3' && SKU_OF[str(x[1])] === sku) ?? fail(`AN_Product thiếu round 3 ${sku}`);
  const v = (re: RegExp) => num(r[tSp.c(re)], `${sku} ${re}`);
  const o: OfficialR2Product = {
    name: str(r[tSp.c(/^Product$/)]), demandPerWeek: v(/^Demand per week/), unitPrice: num(s[tSales.c(/^Unit price$/)], `${sku} giá`),
    grossMarginPerPiece: num(s[tSales.c(/^Gross margin per piece$/)], `${sku} GM/cái`),
    slPieces: v(/^Service level \(pieces\)$/), slOrderLines: v(/^Service level \(order lines\)$/), osa: num(s[tSales.c(/^OSA$/)], `${sku} OSA`),
    obsolete: v(/^Obsoletes \(%\)$/), obsoleteAnalysis: num(a[tAnP.c(/^Obsoletes \(%\)$/)], `${sku} obsolete AN`),
    obsoleteValuePerWeek: v(/^Obsoletes value per week$/), stockWeeks: v(/^Stock \(weeks\)$/), stockValue: v(/^Stock value$/),
    batches: v(/^Production batches$/), startupLoss: v(/^Start up productivity loss/), rejectsValue: v(/^Rejects \(value\)$/),
    adherence: v(/^Production plan adherence/), mape: v(/^Forecast error \(MAPE\)$/), bias: v(/^Bias$/),
  };
  return [sku, o];
})) as Record<SkuKey, OfficialR2Product>;

// ======================= Nguyên liệu / NCC =======================
const tSup = table(sheet('R3_Pur_supplier'), /^Supplier\/Component$/, 'R3_Pur_supplier');
const tScC = table(sheet('R3_SC_component'), /^Component$/, 'R3_SC_component');
const components = {} as Record<ComponentKey, OfficialR2Component>;
for (let k = 0; k < tSup.body.length; k++) {
  const r = tSup.body[k];
  if (num(r[tSup.c(/^Cấp$/)], 'cấp NCC') !== 1) continue;
  const supplier = str(r[0]);
  const child = tSup.body[k + 1];
  if (!child || num(child[tSup.c(/^Cấp$/)], 'cấp NL') !== 2) fail(`R3_Pur_supplier: NCC ${supplier} thiếu dòng nguyên liệu`);
  const key = compOf(child[0]);
  const sc = tScC.body.find((x) => compOf(x[0]) === key) ?? fail(`R3_SC_component thiếu ${key}`);
  const v = (row: Cell[], t: typeof tSup, re: RegExp) => num(row[t.c(re)], `${key} ${re}`);
  components[key] = {
    supplier, reliability: v(r, tSup, /^Delivery reliability/), rejection: v(r, tSup, /^Rejection/), deliveries: v(r, tSup, /^Deliveries$/),
    orderLines: v(r, tSup, /^Order lines$/), purchaseValue: v(r, tSup, /^Purchase value$/), transport: v(r, tSup, /^Transport costs$/),
    demandPerWeek: v(child, tSup, /^Demand per week/), amountPurchased: v(child, tSup, /^Amount purchased/), price: v(child, tSup, /^Purchase price/),
    orderSize: v(child, tSup, /^Order size/),
    stockUnits: v(sc, tScC, /^Stock \(pieces or liters\)$/), stockWeeks: v(sc, tScC, /^Stock \(weeks\)$/), stockValue: v(sc, tScC, /^Stock value$/),
    availability: v(sc, tScC, /^Component availability/),
  };
  if (fin(supplier, 'Purchase value') !== components[key].purchaseValue) fail(`${supplier}: purchase value Purchasing ≠ Finance`);
}
for (const c of COMPS) if (!components[c]) fail(`thiếu nguyên liệu ${c}`);

// ======================= Dây chuyền, máy trộn, kho =======================
const mb = sheet('R3_Ops_mixing_bottling');
const tLine = table(mb, /^Line$/, 'R3_Ops_mixing_bottling (dây chuyền)');
if (tLine.body.length !== 1) fail(`R3_Ops_mixing_bottling: ${tLine.body.length} dòng dây chuyền (bộ đã nộp chạy 1 dây chuyền)`);
const lr = tLine.body[0];
const tAnB = table(sheet('AN_Bottling_line'), /^Round$/, 'AN_Bottling_line');
const anB = tAnB.body.find((x) => str(x[0]) === '3' && str(x[1]) === str(lr[0])) ?? fail(`AN_Bottling_line thiếu round 3 ${str(lr[0])}`);
const lv = (re: RegExp) => num(lr[tLine.c(re)], `dây chuyền ${re}`);
const line = {
  name: str(lr[0]), run: lv(/^Run time \(hours\)$/), changeover: lv(/^Changeover time \(hours\)$/), breakdown: lv(/^Breakdown time \(hours\)$/),
  unused: lv(/^Unused capacity \(hours\)$/), overtime: lv(/^Overtime \(hours\)$/),
  breakdownAnalysis: num(anB[tAnB.c(/^Breakdown time per week/)], 'breakdown AN'),
  startupLoss: lv(/^Start up productivity loss/), adherence: lv(/^Production plan adherence/),
  outsourcedHours: num(anB[tAnB.c(/^Outsourced \(hours\)$/)], 'outsourced hours'),
};
const tMix = table(mb, /^Mixer$/, 'R3_Ops_mixing_bottling (máy trộn)', 2);
const mixer = { name: str(tMix.body[0][0]), cleaning: num(tMix.body[0][tMix.c(/^Cleaning time/)], 'cleaning'), avgLot: num(tMix.body[0][tMix.c(/^Average lot size/)], 'lô TB') };

const tWh = table(sheet('R3_Ops_warehousing'), /^Inbound\/Outbound$/, 'R3_Ops_warehousing');
const whRow = (re: RegExp) => tWh.body.find((x) => re.test(str(x[0]))) ?? fail(`R3_Ops_warehousing thiếu ${re}`);
const wv = (re: RegExp, c: RegExp) => num(whRow(re)[tWh.c(c)], `kho ${re} ${c}`);
const RM = /^Raw materials warehouse$/, OUTS = /^Outsourced warehouse$/;
const rm: OfficialR2Warehouse = {
  capacity: wv(RM, /^Capacity$/), usage: wv(RM, /^Usage$/), cubeUtilization: wv(RM, /^Cube utilization/), overflow: wv(RM, /^Overflow/),
  orderLinesPerWeek: wv(RM, /^Order lines per week$/), palletsPerWeek: wv(RM, /^Pallets\/tanks per week$/), hoursPerWeek: wv(RM, /^Hours per week$/), flexFte: wv(RM, /^Flexible manpower/),
};
const warehouses = {
  rm, fgOutsourced: { usage: wv(OUTS, /^Usage$/), orderLinesPerWeek: wv(OUTS, /^Order lines per week$/), palletsPerWeek: wv(OUTS, /^Pallets\/tanks per week$/) },
  tankYardTankDaysPerWeek: wv(/^Outsourcing tank yard$/, /^Outsourcing tank yard/),
};

// ======================= Chuỗi theo tuần / ngày =======================
const tWd = table(sheet('R3_SC_weekly_demand'), /^week$/i, 'R3_SC_weekly_demand');
const weeks = tWd.body.map((r) => num(r[0], 'số tuần'));
if (weeks.length !== 27 || weeks.some((w, k) => w !== k)) fail(`R3_SC_weekly_demand: tuần phải là 0…26 (có ${weeks.join(',')})`);
const wdCol = (sku: SkuKey) => { const j = tWd.cols.findIndex((x) => SKU_OF[x] === sku); if (j < 0) fail(`R3_SC_weekly_demand thiếu cột ${sku}`); return j; };
const weeklyDemand = Object.fromEntries(SKUS.map((sku) => [sku, tWd.body.slice(1).map((r) => num(r[wdCol(sku)], `nhu cầu tuần ${sku}`))])) as Record<SkuKey, number[]>;
const weeklyDemandWeek0 = Object.fromEntries(SKUS.map((sku) => [sku, num(tWd.body[0][wdCol(sku)], `nhu cầu tuần 0 ${sku}`)])) as Record<SkuKey, number>;

const tDh = table(sheet('R3_Ops_warehousing_daily'), /^Day$/i, 'R3_Ops_warehousing_daily');
const dailyHours = { rm: tDh.body.map((r) => num(r[tDh.c(/^Raw materials warehouse/)], 'giờ kho NL / ngày')) };
if (dailyHours.rm.length !== 131) fail(`R3_Ops_warehousing_daily: ${dailyHours.rm.length} ngày (cần 0…130)`);

const tSd = table(sheet('R3_SC_daily'), /^Day$/i, 'R3_SC_daily');
const colOf = (name: string) => { const j = tSd.cols.findIndex((x) => x === name); if (j < 0) fail(`R3_SC_daily thiếu cột ${name}`); return j; };
const dailyStockWeeks = {
  components: Object.fromEntries(COMPS.map((c) => [c, tSd.body.map((r) => num(r[colOf(c === 'Pack' ? 'Pack 1L' : c)], `tồn ngày ${c}`))])) as Record<ComponentKey, number[]>,
  products: Object.fromEntries(SKUS.map((s) => [s, tSd.body.map((r) => num(r[colOf(nameOf(s))], `tồn ngày ${s}`))])) as Record<SkuKey, number[]>,
};
if (dailyStockWeeks.products['Orange 1L'].length !== 131) fail('R3_SC_daily: cần 131 ngày (0…130)');

// ======================= KPI, xếp hạng =======================
const tK = table(sheet('R3_KPI'), /^Phòng$/, 'R3_KPI');
const kpis: OfficialR3Kpi[] = [];
for (const r of tK.body) {
  const department = str(r[0]), kpi = str(r[1]), rd = str(r[tK.c(/^Round$/)]);
  let k = kpis.find((x) => x.department === department && x.kpi === kpi);
  if (!k) kpis.push(k = { department, kpi, rounds: {}, low: {}, high: {} });
  k.rounds[rd] = num(r[tK.c(/^Đội mình/)], `KPI ${kpi} round ${rd}`);
  k.low[rd] = n(r[tK.c(/low$/)]);
  k.high[rd] = n(r[tK.c(/high$/)]);
}
for (const k of kpis) if (Object.keys(k.rounds).length !== 6) fail(`R3_KPI: ${k.department} ${k.kpi} có ${Object.keys(k.rounds).length} round (cần 6)`);

const tR = table(sheet('R3_Ranking'), /^Scores$/, 'R3_Ranking');
const cScope = 0, cRd = tR.c(/^Round$/), cFrom = tR.c(/^From$/), cPos = tR.c(/^Hạng/), cTeam = tR.c(/^Team$/), cVal = tR.c(/^Giá trị$/);
const board = (scope: string, from: string) => tR.body.filter((r) => str(r[cScope]) === scope && str(r[cRd]) === 'Round #3' && str(r[cFrom]) === from);
const isMine = (r: Cell[]) => /Team 102$/.test(str(r[cTeam]));
const pos = (scope: string, from: string) => { const r = board(scope, from).find(isMine); return r ? num(r[cPos], `hạng ${from}`) : null; };
const values = (scope: string) => board(scope, 'ROI').map((r) => num(r[cVal], `ROI ${scope}`)).sort((a, b) => b - a);
const topRound3 = values('of'), topWeighted = values('until');
const mine = board('of', 'ROI').find(isMine) ?? fail('R3_Ranking: không thấy Team 102 ở bảng ROI Round 3');
const mineW = board('until', 'ROI').find(isMine) ?? fail('R3_Ranking: không thấy Team 102 ở bảng Weighted ROI');
const ranking: OfficialR3Results['ranking'] = {
  roi: num(mine[cVal], 'ROI đội'), position: num(mine[cPos], 'hạng'), topRoi: topRound3[0], secondRoi: topRound3[1],
  weightedRoi: num(mineW[cVal], 'weighted ROI'), weightedPosition: num(mineW[cPos], 'hạng weighted'), topWeightedRoi: topWeighted[0],
  topRound3, topWeighted,
  departments: Object.fromEntries(['Purchasing', 'Operations', 'Sales', 'Supply Chain'].map((dep) => [dep, { ofRound3: pos('of', dep), untilRound3: pos('until', dep) }])),
};
if (Math.abs(ranking.roi - fin('ROI')) > 1e-9) fail(`ROI xếp hạng ${ranking.roi} ≠ ROI Finance ${fin('ROI')}`);

// ======================= Decision log (một tab dài) =======================
const tD = table(sheet('R3_Decisionlog'), /^Phòng$/, 'R3_Decisionlog');
const cDep = 0, cScr = tD.c(/^Màn hình$/), cCell = tD.c(/^Ô$/), cD3 = tD.c(/^Round 3$/);
const val = (v: Cell): string | number | boolean | null => (v === null || str(v) === '' ? null : typeof v === 'string' ? (/^true$/i.test(v) ? true : /^false$/i.test(v) ? false : str(v)) : v);
const ops: Record<string, string | number | boolean> = {};
const purchasing = {} as Record<ComponentKey, Record<string, string | number | boolean>>;
const sales: Record<string, Record<string, string | number | boolean>> = {};
const catMgmt: Record<string, Record<SkuKey, boolean>> = {};
const scComps = {} as Record<ComponentKey, { safetyStockWeeks: number; lotSizeWeeks: number }>;
const scProds = {} as Record<SkuKey, { productionIntervalDays: number; safetyStockWeeks: number }>;
const fc = {} as Record<SkuKey, { weeklyDemand: number; pct: number; forecast: number }>;
let frozen: number | null = null;
for (const r of tD.body) {
  const dep = str(r[cDep]), path = str(r[cScr]).split('>').map((x) => x.trim()), cell = str(r[cCell]), v = val(r[cD3]);
  const sec = path[1];
  if (dep === 'Purchasing') {
    const key = compOf(sec);
    (purchasing[key] ??= { Supplier: path[2] });
    if (v !== null) purchasing[key][cell] = v; // Certification trống ở cả hai round
  } else if (dep === 'Operations') {
    const m = /^(.+) — Raw materials inspection$/.exec(cell);
    if (m) { if (typeof v !== 'boolean') fail(`RM inspection ${m[1]} không phải true/false`); ops[`Raw materials inspection: ${m[1]}`] = v; }
    else if (v !== null) ops[`${sec}: ${cell}`] = v;
  } else if (dep === 'Sales') {
    if (sec === 'Order management') { if (v !== null) (sales['_general'] ??= {})[cell] = v; }
    else if (sec === 'Category management' || sec === 'Product forecasting') {
      const m = /^(.+) — (.+)$/.exec(cell) ?? fail(`Sales ${sec}: dòng lạ "${cell}"`);
      const sku = skuOf(m[1]);
      if (sec === 'Category management') { if (typeof v !== 'boolean') fail(`cat.mgmt ${cell} không phải true/false`); (catMgmt[m[2]] ??= {} as Record<SkuKey, boolean>)[sku] = v; }
      else {
        const k = /^Weekly demand$/.test(m[2]) ? 'weeklyDemand' : /^Increase or decrease/.test(m[2]) ? 'pct' : /^Forecast$/.test(m[2]) ? 'forecast' : fail(`forecast: ô lạ "${m[2]}"`);
        (fc[sku] ??= {} as (typeof fc)[SkuKey])[k] = num(v, cell);
      }
    } else if (CUSTOMERS.includes(sec)) { if (v !== null) (sales[sec] ??= {})[cell] = v; }
    else fail(`Sales decision log: mục lạ "${sec}"`);
  } else if (dep === 'Supply Chain') {
    if (/^Frozen period/.test(cell)) { frozen = num(v, 'frozen'); continue; }
    const m = /^(.+) — (.+)$/.exec(cell) ?? fail(`SC decision log: dòng lạ "${cell}"`);
    if (sec === 'Stock management components') {
      const c = (scComps[compOf(m[1])] ??= {} as (typeof scComps)[ComponentKey]);
      if (/^Safety stock/.test(m[2])) c.safetyStockWeeks = num(v, cell); else if (/^Lot size/.test(m[2])) c.lotSizeWeeks = num(v, cell); else fail(`SC: ô lạ "${cell}"`);
    } else if (sec === 'Stock management finished goods') {
      const p = (scProds[skuOf(m[1])] ??= {} as (typeof scProds)[SkuKey]);
      if (/^Safety stock/.test(m[2])) p.safetyStockWeeks = num(v, cell); else if (/^Production interval/.test(m[2])) p.productionIntervalDays = num(v, cell); else fail(`SC: ô lạ "${cell}"`);
    } else fail(`SC decision log: mục lạ "${sec}"`);
  } else fail(`Decision log: phòng lạ "${dep}"`);
}
if (frozen === null || Object.keys(scComps).length !== 5 || Object.keys(scProds).length !== 6 || Object.keys(purchasing).length !== 5) fail('R3_Decisionlog thiếu dòng SC / Purchasing');
for (const cu of CUSTOMERS) if (!sales[cu] || Object.keys(catMgmt[cu] ?? {}).length !== 6) fail(`R3_Decisionlog thiếu khách ${cu}`);
const forecast = Object.fromEntries(SKUS.map((sku) => [sku, { ...(fc[sku] ?? fail(`thiếu forecast ${sku}`)), actualDemand: products[sku].demandPerWeek, bias: products[sku].bias }])) as OfficialR3Results['forecast'];

const out: OfficialR3Results = {
  meta: {
    source: 'data/official/TFC_Official_R3_KQ.xlsx', sheets: wb.SheetNames,
    note: 'Kết quả thật Round 3 vòng chính thức (Team 102 nộp bộ 15 ô = notes/R3_chot_nop.json). KPI có % ghi 34.68 = 34,68%. Bảng xếp hạng: chỉ giữ hạng và số, không giữ tên đội khác.',
  },
  finance, customers, customerProducts, products, components, line, mixer, warehouses, weeklyDemand, weeklyDemandWeek0, forecast,
  dailyHours, dailyStockWeeks, kpis, ranking,
  decisions: { ops, sc: { components: scComps, products: scProds, frozenPeriodWeeks: frozen }, purchasing, sales, catMgmt },
};
mkdirSync(resolve('src/data/official'), { recursive: true });
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`✓ build-data-official-r3-kq: ${finance.length} dòng Finance, ROI ${fin('ROI')}, ${Object.keys(components).length} NL, ${SKUS.length} SKU, ${kpis.length} KPI → ${OUT}`);

// ---------- Ghép ba vòng đã chơi vào dữ liệu model (src/data/official/round0.json → roundsPlayed) để src/model/neoVong.ts tính hệ số hiệu chỉnh ----------
const MODEL = resolve('src/data/official/round0.json');
const J = (f: string) => JSON.parse(readFileSync(resolve('src/data/official', f), 'utf8'));
const model = J('round0.json') as Round0Data;
if (!model.slAnchorR2) fail('round0.json chưa có slAnchorR2 — chạy build-data-official-r3 trước');
const kq = { 1: J('round1_results.json'), 2: J('round2_results.json'), 3: JSON.parse(JSON.stringify(out)) } as Record<1 | 2 | 3, any>;
const goc3 = officialR3StartInputs(model, J('round3.json'), kq[2]), nop3 = officialR3SubmitInputs(model, goc3, JSON.parse(readFileSync(resolve('notes/R3_chot_nop.json'), 'utf8')));
for (const [c, t] of Object.entries(nop3.purchasing.terms)) Object.assign(t, { ciGame: num(purchasing[c as ComponentKey]['Contract index'], `CI ${c}`), reliabilityActual: components[c as ComponentKey].reliability, rejectionActual: components[c as ComponentKey].rejection });
const boVong = { 1: officialR2StartInputs(model, J('round2.json'), kq[1]), 2: null, 3: nop3 };
const pick = <T extends object, K extends keyof T>(o: T, ks: K[], what: string) => Object.fromEntries(ks.map((k) => [k, typeof o[k] === 'number' ? o[k] : fail(`${what}: thiếu ${String(k)}`)])) as unknown as Record<K, number>;
model.roundsPlayed = ([1, 2, 3] as const).map((v): RoundPlayed => {
  const g = kq[v], f = (label: string) => { const r = g.finance.find((x: any) => x.label === label); return typeof r?.[`r${v}`] === 'number' ? (r[`r${v}`] as number) : fail(`Round ${v}: thiếu dòng ${label}`); };
  const demand: RoundPlayed['game']['demand'] = {};
  for (const x of g.customerProducts) if (x.demandPerWeek > 0) (demand[x.customer] ??= {})[x.sku as SkuKey] = x.demandPerWeek;
  return {
    round: v, source: g.meta.source, inputs: boVong[v],
    game: {
      line: pick(g.line, ['run', 'changeover', 'breakdown', 'unused', 'overtime', 'adherence', 'outsourcedHours', 'startupLoss'], `R${v} dây chuyền`),
      mixer: { cleaningShare: num(g.mixer.cleaning, `R${v} rửa máy trộn`), avgLotL: num(g.mixer.avgLot, `R${v} cỡ mẻ trộn`), variableCost: f('Mixer variable costs') },
      bottlingFlexCost: f('Flexible manpower') + f('Outsourcing'),
      rm: { usage: num(g.warehouses.rm.usage, 'kho NL'), hoursPerWeek: num(g.warehouses.rm.hoursPerWeek, 'giờ kho NL'), overflowCost: f('Overflow raw materials warehouse'), flexCost: f('Inbound flexible manpower') },
      fgUsage: num((g.warehouses.fg ?? g.warehouses.fgOutsourced).usage, 'kho TP'),
      fg: g.warehouses.fg ? { hoursPerWeek: num(g.warehouses.fg.hoursPerWeek, 'giờ kho TP'), overflowCost: f('Overflow finished goods warehouse'), flexCost: f('Outbound flexible manpower') } : null,
      fgOutsourced: g.warehouses.fgOutsourced ? { locations: f('Outsourcing pallet locations'), handling: f('Outsourcing handling') } : null,
      tankYardCost: f('Outsourcing tank yard'), scrapCost: f('Costs of scrap'),
      components: Object.fromEntries(COMPS.map((c) => [c, { usage: num(g.components[c].demandPerWeek, `R${v} ${c}`), ...pick(g.components[c], ['stockUnits', 'stockValue', 'availability'], `R${v} ${c}`) }])) as RoundPlayed['game']['components'],
      products: Object.fromEntries(SKUS.map((k) => [k, pick(g.products[k], ['demandPerWeek', 'obsolete', 'obsoleteValuePerWeek', 'stockWeeks', 'batches'], `R${v} ${k}`)])) as RoundPlayed['game']['products'],
      demand,
      customers: Object.fromEntries(CUSTOMERS.map((c) => [c, { orderLinesPerWeek: num(g.customers[c].orderLinesPerWeek, c), slOrderLines: num(g.customers[c].slOrderLines, c), distributionCost: num(g.customers[c].distributionCosts, c) }])),
    },
  };
});
writeFileSync(MODEL, JSON.stringify(model, null, 1) + '\n');
console.log(`  Ghép ${model.roundsPlayed.length} vòng đã chơi vào round0.json (roundsPlayed)`);
