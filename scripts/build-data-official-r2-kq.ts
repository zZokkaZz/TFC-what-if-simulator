/**
 * VÒNG CHÍNH THỨC — KẾT QUẢ THẬT ROUND 2: đọc data/official/TFC_Official_R2_KQ.xlsx (tab R2_*, AN_*, đội trích từ game sau khi
 * Round 2 tính xong; đội nộp bộ B+ = notes/round2_official_patch.json #3) → src/data/official/round2_results.json
 * (kiểu OfficialR2Results, src/data/officialR2ResultsTypes.ts).
 *
 * Nguyên tắc (CLAUDE.md mục 0): chép nguyên số; tìm bảng theo tiêu đề cột / nhãn dòng, không hard-code tọa độ ô;
 * thiếu cột / nhãn lạ → DỪNG, không đoán. Không ghi thời điểm tạo vào JSON (tránh đổi file mỗi lần verify).
 * Số trong file: ô số thật (dấu chấm thập phân); tỷ lệ dạng 0–1. Bảng xếp hạng: chỉ giữ tên đội (cột "Team"), không có tên người.
 *
 * Chạy: npm run data (tự bỏ qua nếu chưa có file).
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ComponentKey, SkuKey } from '../src/data/types';
import type {
  OfficialR2Results, OfficialR2FinanceRow, OfficialR2Customer, OfficialR2CustomerProduct, OfficialR2Product, OfficialR2Component,
  OfficialR2Warehouse, OfficialR2Kpi,
} from '../src/data/officialR2ResultsTypes';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const SRC = resolve('data/official/TFC_Official_R2_KQ.xlsx');
const OUT = resolve('src/data/official/round2_results.json');
if (!existsSync(SRC)) { console.log('ℹ build-data-official-r2-kq: chưa có data/official/TFC_Official_R2_KQ.xlsx — bỏ qua'); process.exit(0); }

type Cell = string | number | boolean | null;
type Rows = Cell[][];
function fail(msg: string): never { console.error(`\n✖ build-data-official-r2-kq: ${msg}\n`); process.exit(1); }
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
function n(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  let s = String(v).trim().replace(/[€\s]/g, '');
  if (s === '-' || s === '') return null;
  const pct = s.endsWith('%');
  if (pct) s = s.slice(0, -1);
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  const x = Number(s);
  if (!Number.isFinite(x)) return null;
  return pct ? x / 100 : x;
}
const num = (v: unknown, what: string): number => { const x = n(v); if (x === null) fail(`${what}: "${String(v)}" không phải số`); return x; };

const wb = XLSX.readFile(SRC);
function sheet(name: string): Rows {
  const nm = wb.SheetNames.find((s) => s.normalize('NFC').toLowerCase() === name.toLowerCase());
  if (!nm) fail(`Thiếu tab ${name}. Có: ${wb.SheetNames.join(', ')}`);
  // blankrows: true — giữ dòng trống để table() dừng đúng chỗ: nhiều tab R2 có 2 bảng xếp dọc cách 1 dòng trống
  // (R2_Pur_supplier + popup Specifications, R2_Ops_mixing_bottling dây chuyền + máy trộn + biểu đồ, R2_Ranking + cách tính điểm).
  return XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[nm], { header: 1, raw: true, defval: null, blankrows: true });
}
/** Bảng có dòng tiêu đề mà ô đầu khớp `head`: cột + các dòng tới dòng trống. */
function table(rows: Rows, head: RegExp, what: string, from = 0) {
  const i = rows.findIndex((r, k) => k >= from && head.test(str(r[0])));
  if (i < 0) fail(`${what}: không thấy dòng tiêu đề ${head}`);
  const cols = rows[i].map(str);
  const body: Rows = [];
  for (let k = i + 1; k < rows.length; k++) {
    const r = rows[k];
    if (r.every((x) => str(x) === '')) break;
    body.push(r);
  }
  const c = (re: RegExp) => { const j = cols.findIndex((x) => re.test(x)); if (j < 0) fail(`${what}: thiếu cột ${re} (có: ${cols.join(' | ')})`); return j; };
  return { cols, body, c, at: i };
}

const SKU_OF: Record<string, SkuKey> = {
  'Fressie Orange 1 liter': 'Orange 1L',
  'Fressie Orange/Mango 1 liter': 'Mango 1L',
  'Fressie Orange/Mango+C 1L': 'C-power 1L',
  'Fressie Orange PET': 'Orange PET',
  'Fressie Orange/C-power PET': 'C-power PET',
  'Fressie Orange/Mango PET': 'Mango PET',
};
const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const skuOf = (name: unknown): SkuKey => { const k = SKU_OF[str(name)]; if (!k) fail(`SKU lạ "${str(name)}"`); return k; };
const nameOf = (sku: SkuKey) => Object.keys(SKU_OF).find((k) => SKU_OF[k] === sku)!;
const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const compOf = (name: unknown): ComponentKey => {
  const s = str(name);
  if (/^Pack/i.test(s)) return 'Pack';
  const k = COMPS.find((c) => c.toLowerCase() === s.toLowerCase());
  return k ?? fail(`nguyên liệu lạ "${s}"`);
};
const CUSTOMERS = ['Super', 'Convi', 'SAVE'];

// ======================= Finance =======================
const tFin = table(sheet('R2_Finance'), /^Round$/, 'R2_Finance');
const cR2 = tFin.cols.findIndex((x) => x === '2'), cR1 = tFin.cols.findIndex((x) => x === '1');
if (cR2 < 0 || cR1 < 0) fail(`R2_Finance: thiếu cột round 2 / 1 (có ${tFin.cols.join(' | ')})`);
const cDiff = tFin.c(/^Difference$/), cLvl = tFin.c(/^Cấp$/);
const stack: OfficialR2FinanceRow[] = [];
const finance: OfficialR2FinanceRow[] = tFin.body.map((r) => {
  const level = num(r[cLvl], `cấp dòng ${str(r[0])}`);
  while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
  const row: OfficialR2FinanceRow = {
    label: str(r[0]), level, parent: stack.length ? stack[stack.length - 1].label : null,
    r2: num(r[cR2], `R2 ${str(r[0])}`), r1: num(r[cR1], `R1 ${str(r[0])}`), diff: num(r[cDiff], `Difference ${str(r[0])}`),
  };
  stack.push(row);
  return row;
});
const fin = (label: string, parent?: string) => {
  const r = finance.find((x) => x.label === label && (parent === undefined || x.parent === parent));
  return r ? r.r2 : fail(`R2_Finance thiếu dòng ${label}${parent ? ` (dưới ${parent})` : ''}`);
};
for (const l of ['ROI', 'Realized revenue', 'Gross margin', 'Indirect cost', 'Operating profit', 'Investment', 'Raw materials inspection']) fin(l);

// ======================= Khách hàng =======================
const tCus = table(sheet('R2_Sales_customer'), /^Customer$/, 'R2_Sales_customer');
const customers = Object.fromEntries(CUSTOMERS.map((cu) => {
  const r = tCus.body.find((x) => str(x[0]) === cu) ?? fail(`R2_Sales_customer thiếu ${cu}`);
  const v = (re: RegExp) => num(r[tCus.c(re)], `${cu} ${re}`);
  const o: OfficialR2Customer = {
    attainedCi: v(/^Attained contract index$/), slPieces: v(/^Service level \(pieces\)$/), slOrderLines: v(/^Service level \(order lines\)$/),
    slOrders: v(/^Service level \(orders\)$/), osa: v(/^OSA$/), revenue: v(/^Revenue$/), grossMarginPerWeek: v(/^Gross margin per week$/),
    shipmentsPerWeek: v(/^Shipments per week$/), orderLinesPerWeek: v(/^Order lines per week$/), palletsPerWeek: v(/^Pallets per week$/),
    daysInWarehouse: v(/^Days in warehouse$/), attainedShelfLife: v(/^Attained shelf life/), distributionCosts: v(/^Distribution costs$/),
    contracted: fin(cu, 'Contracted sales revenue'), bonus: fin(cu, 'Service level'),
  };
  // Cột đối chiếu do đội chép từ Finance: phải trùng dòng Finance (không thì file tự mâu thuẫn → dừng).
  if (v(/^Penalty\/Bonus/) !== o.bonus) fail(`R2_Sales_customer ${cu}: Penalty/Bonus ${v(/^Penalty\/Bonus/)} ≠ Finance ${o.bonus}`);
  return [cu, o];
})) as Record<string, OfficialR2Customer>;

const tCp = table(sheet('R2_Sales_customer_product'), /^Customer$/, 'R2_Sales_customer_product');
const cCpLvl = tCp.c(/^Cấp$/);
const customerProducts: OfficialR2CustomerProduct[] = [];
for (const r of tCp.body) {
  if (num(r[cCpLvl], 'cấp khách–SKU') !== 2) continue; // dòng nhóm khách (Cấp 1) không có số
  const cu = str(r[0]);
  if (!CUSTOMERS.includes(cu)) fail(`R2_Sales_customer_product: khách lạ "${cu}"`);
  const v = (re: RegExp) => num(r[tCp.c(re)], `${cu}/${str(r[1])} ${re}`);
  customerProducts.push({
    customer: cu, sku: skuOf(r[tCp.c(/^Product$/)]), demandPerWeek: v(/^Demand per week \(pieces\)$/), salesPrice: v(/^Sales price$/),
    attainedShelfLife: v(/^Attained shelf life/), slPieces: v(/^Service level \(pieces\)$/), slOrderLines: v(/^Service level \(order lines\)$/),
    osa: v(/^OSA$/), promoExtra: v(/^Additional sales/),
  });
}
if (customerProducts.length !== 15) fail(`R2_Sales_customer_product: ${customerProducts.length} cặp khách–SKU (cần 15: Convi chỉ mua PET)`);

// ======================= Sản phẩm =======================
const tSp = table(sheet('R2_SC_product'), /^Warehouse$/, 'R2_SC_product');
const tSales = table(sheet('R2_Sales_product'), /^Product$/, 'R2_Sales_product');
const tAnP = table(sheet('AN_Product'), /^Round$/, 'AN_Product');
const products = Object.fromEntries(SKUS.map((sku) => {
  const r = tSp.body.find((x) => SKU_OF[str(x[tSp.c(/^Product$/)])] === sku) ?? fail(`R2_SC_product thiếu ${sku}`);
  const s = tSales.body.find((x) => SKU_OF[str(x[0])] === sku) ?? fail(`R2_Sales_product thiếu ${sku}`);
  const a = tAnP.body.find((x) => str(x[0]) === '2' && SKU_OF[str(x[1])] === sku) ?? fail(`AN_Product thiếu round 2 ${sku}`);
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
const tSup = table(sheet('R2_Pur_supplier'), /^Supplier\/Component$/, 'R2_Pur_supplier');
const tScC = table(sheet('R2_SC_component'), /^Component$/, 'R2_SC_component');
const components = {} as Record<ComponentKey, OfficialR2Component>;
for (let k = 0; k < tSup.body.length; k++) {
  const r = tSup.body[k];
  if (num(r[tSup.c(/^Cấp$/)], 'cấp NCC') !== 1) continue;
  const supplier = str(r[0]);
  const child = tSup.body[k + 1];
  if (!child || num(child[tSup.c(/^Cấp$/)], 'cấp NL') !== 2) fail(`R2_Pur_supplier: NCC ${supplier} thiếu dòng nguyên liệu`);
  const key = compOf(child[0]);
  const sc = tScC.body.find((x) => compOf(x[0]) === key) ?? fail(`R2_SC_component thiếu ${key}`);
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
const mb = sheet('R2_Ops_mixing_bottling');
const tLine = table(mb, /^Line$/, 'R2_Ops_mixing_bottling (dây chuyền)');
if (tLine.body.length !== 1) fail(`R2_Ops_mixing_bottling: ${tLine.body.length} dòng dây chuyền (B+ chạy 1 dây chuyền)`);
const lr = tLine.body[0];
const tAnB = table(sheet('AN_Bottling_line'), /^Round$/, 'AN_Bottling_line');
const anB = tAnB.body.find((x) => str(x[0]) === '2' && str(x[1]) === str(lr[0])) ?? fail(`AN_Bottling_line thiếu round 2 ${str(lr[0])}`);
const lv = (re: RegExp) => num(lr[tLine.c(re)], `dây chuyền ${re}`);
const line = {
  name: str(lr[0]), run: lv(/^Run time \(hours\)$/), changeover: lv(/^Changeover time \(hours\)$/), breakdown: lv(/^Breakdown time \(hours\)$/),
  unused: lv(/^Unused capacity \(hours\)$/), overtime: lv(/^Overtime \(hours\)$/),
  breakdownAnalysis: num(anB[tAnB.c(/^Breakdown time per week/)], 'breakdown AN'),
  startupLoss: lv(/^Start up productivity loss/), adherence: lv(/^Production plan adherence/),
  outsourcedHours: num(anB[tAnB.c(/^Outsourced \(hours\)$/)], 'outsourced hours'),
};
const tMix = table(mb, /^Mixer$/, 'R2_Ops_mixing_bottling (máy trộn)');
const mixer = { name: str(tMix.body[0][0]), cleaning: num(tMix.body[0][tMix.c(/^Cleaning time/)], 'cleaning'), avgLot: num(tMix.body[0][tMix.c(/^Average lot size/)], 'lô TB') };

const tWh = table(sheet('R2_Ops_warehousing'), /^Inbound\/Outbound$/, 'R2_Ops_warehousing');
const wh = (re: RegExp): OfficialR2Warehouse => {
  const r = tWh.body.find((x) => re.test(str(x[0]))) ?? fail(`R2_Ops_warehousing thiếu ${re}`);
  const v = (c: RegExp) => num(r[tWh.c(c)], `kho ${re} ${c}`);
  return {
    capacity: v(/^Capacity$/), usage: v(/^Usage$/), cubeUtilization: v(/^Cube utilization/), overflow: v(/^Overflow/),
    orderLinesPerWeek: v(/^Order lines per week$/), palletsPerWeek: v(/^Pallets\/tanks per week$/), hoursPerWeek: v(/^Hours per week$/), flexFte: v(/^Flexible manpower/),
  };
};
const tyRow = tWh.body.find((x) => /^Outsourcing tank yard$/.test(str(x[0]))) ?? fail('R2_Ops_warehousing thiếu Outsourcing tank yard');
const warehouses = { rm: wh(/^Raw materials warehouse$/), fg: wh(/^Finished goods warehouse$/), tankYardTankDaysPerWeek: num(tyRow[tWh.c(/^Outsourcing tank yard/)], 'tank-days') };

// ======================= Chuỗi theo tuần / ngày =======================
// Biểu đồ Demand pattern có tuần 0…26; tuần 0 của game = giá trị điểm đầu biểu đồ (file: trùng tuần 1 ở cả 6 SKU). Giữ riêng, không gộp.
const tWd = table(sheet('R2_SC_weekly_demand'), /^week$/i, 'R2_SC_weekly_demand');
const wkCol = tWd.cols.findIndex((x) => /^week$/i.test(x));
const weeks = tWd.body.map((r) => num(r[wkCol], 'số tuần'));
if (weeks.length !== 27 || weeks.some((w, k) => w !== k)) fail(`R2_SC_weekly_demand: tuần phải là 0…26 (có ${weeks.join(',')})`);
const wdCol = (sku: SkuKey) => { const j = tWd.cols.findIndex((x) => SKU_OF[x] === sku); if (j < 0) fail(`R2_SC_weekly_demand thiếu cột ${sku}`); return j; };
const weeklyDemand = Object.fromEntries(SKUS.map((sku) => [sku, tWd.body.slice(1).map((r) => num(r[wdCol(sku)], `nhu cầu tuần ${sku}`))])) as Record<SkuKey, number[]>;
const weeklyDemandWeek0 = Object.fromEntries(SKUS.map((sku) => [sku, num(tWd.body[0][wdCol(sku)], `nhu cầu tuần 0 ${sku}`)])) as Record<SkuKey, number>;

const tFc = table(sheet('R2_Sales_forecast'), /^Product$/, 'R2_Sales_forecast');
const forecast = Object.fromEntries(SKUS.map((sku) => {
  const r = tFc.body.find((x) => SKU_OF[str(x[0])] === sku) ?? fail(`R2_Sales_forecast thiếu ${sku}`);
  const v = (re: RegExp) => num(r[tFc.c(re)], `forecast ${sku} ${re}`);
  return [sku, {
    weeklyDemand: v(/^Weekly demand/), pct: v(/^Increase or decrease/), forecast: v(/^Forecast/),
    actualDemand: v(/^Demand per week/), bias: v(/^Bias/),
  }];
})) as OfficialR2Results['forecast'];

const tDh = table(sheet('R2_Ops_warehousing_daily'), /^day$/i, 'R2_Ops_warehousing_daily');
const dailyHours = {
  rm: tDh.body.map((r) => num(r[tDh.c(/^Raw materials warehouse/)], 'giờ kho NL / ngày')),
  fg: tDh.body.map((r) => num(r[tDh.c(/^DC Netherlands/)], 'giờ kho TP / ngày')),
};
if (dailyHours.rm.length !== 131) fail(`R2_Ops_warehousing_daily: ${dailyHours.rm.length} ngày (cần 0…130)`);

const tSd = table(sheet('R2_SC_daily'), /^day$/i, 'R2_SC_daily');
const colOf = (name: string) => { const j = tSd.cols.findIndex((x) => x === name); if (j < 0) fail(`R2_SC_daily thiếu cột ${name}`); return j; };
const dailyStockWeeks = {
  components: Object.fromEntries(COMPS.map((c) => [c, tSd.body.map((r) => num(r[colOf(c === 'Pack' ? 'Pack 1L' : c)], `tồn ngày ${c}`))])) as Record<ComponentKey, number[]>,
  products: Object.fromEntries(SKUS.map((s) => [s, tSd.body.map((r) => num(r[colOf(nameOf(s))], `tồn ngày ${s}`))])) as Record<SkuKey, number[]>,
};
if (dailyStockWeeks.products['Orange 1L'].length !== 131) fail('R2_SC_daily: cần 131 ngày (0…130)');

// ======================= KPI, benchmark, xếp hạng =======================
const tK = table(sheet('R2_KPI'), /^Phòng$/, 'R2_KPI');
const DEPTS = new Set(['Purchasing', 'Operations', 'Sales', 'Supply Chain']);
const kpis: OfficialR2Kpi[] = tK.body.map((r) => {
  if (!DEPTS.has(str(r[0]))) fail(`R2_KPI: phòng lạ "${str(r[0])}"`);
  return {
    department: str(r[0]), kpi: str(r[1]),
    rounds: Object.fromEntries(['-2', '-1', '0', '1', '2'].map((rd) => [rd, n(r[tK.c(new RegExp(`^Round ${rd.replace('-', '\\-')}$`))])])),
    bandLow: n(r[tK.c(/^band R2 low$/)]), bandHigh: n(r[tK.c(/^band R2 high$/)]),
  };
});
const tB = table(sheet('R2_Results_benchmark'), /^Phòng$/, 'R2_Results_benchmark');
const benchmark = tB.body.map((r) => ({
  department: str(r[0]), kpi: str(r[1]), value: n(r[tB.c(/^Team 102/)]), bandLow: n(r[tB.c(/^KPI band low$/)]), bandHigh: n(r[tB.c(/^KPI band high$/)]),
}));

const tR = table(sheet('R2_Ranking'), /^Bảng/, 'R2_Ranking');
const cPos = tR.c(/^#$/), cTeam = tR.c(/^Team$/), cVal = tR.c(/^Giá trị$/);
const MINE = /Team 102$/;
const rk = (board: RegExp) => tR.body.filter((r) => board.test(str(r[0])));
const mineOf = (board: RegExp, what: string) => rk(board).find((r) => MINE.test(str(r[cTeam]))) ?? fail(`R2_Ranking: không thấy Team 102 ở bảng ${what}`);
const topOf = (board: RegExp, what: string) => rk(board).find((r) => num(r[cPos], 'hạng') === 1) ?? fail(`R2_Ranking: không thấy hạng 1 bảng ${what}`);
const W = /^Weighted ROI/, R2 = /^of Round #2, ROI$/, R1B = /^of Round #1, ROI$/;
const departments: OfficialR2Results['ranking']['departments'] = {};
for (const dep of ['Purchasing', 'Operations', 'Sales', 'Supply Chain']) {
  const pos = (scope: string) => { const r = rk(new RegExp(`^${scope} Round #2, ${dep}$`)).find((x) => MINE.test(str(x[cTeam]))); return r ? num(r[cPos], `hạng ${dep}`) : null; };
  departments[dep] = { ofRound2: pos('of'), untilRound2: pos('until') };
}
const ranking = {
  roi: num(mineOf(R2, 'ROI R2')[cVal], 'ROI đội'), position: num(mineOf(R2, 'ROI R2')[cPos], 'hạng'), topRoi: num(topOf(R2, 'ROI R2')[cVal], 'ROI hạng 1'),
  weightedRoi: num(mineOf(W, 'Weighted')[cVal], 'weighted ROI'), weightedPosition: num(mineOf(W, 'Weighted')[cPos], 'hạng weighted'),
  topWeightedRoi: num(topOf(W, 'Weighted')[cVal], 'weighted hạng 1'),
  roiR1Position: num(mineOf(R1B, 'ROI R1')[cPos], 'hạng R1'), topRoiR1: num(topOf(R1B, 'ROI R1')[cVal], 'ROI R1 hạng 1'),
  departments,
};
if (Math.abs(ranking.roi - fin('ROI')) > 1e-9) fail(`ROI xếp hạng ${ranking.roi} ≠ ROI Finance ${fin('ROI')}`);
const r1Mine = mineOf(R1B, 'ROI R1');
if (Math.abs(num(r1Mine[cVal], 'ROI R1 đội') - finance.find((x) => x.label === 'ROI')!.r1) > 1e-9) fail('ROI R1 xếp hạng ≠ cột round 1 của Finance');

// ======================= Decision log =======================
const val = (v: Cell): string | number | boolean => {
  if (typeof v === 'boolean' || typeof v === 'number') return v;
  const s = str(v);
  if (/^(true|false)$/i.test(s)) return s.toLowerCase() === 'true'; // chữ ẩn sau ✓ / ✗
  if (/^✓/.test(s)) return true; // "✓ (ảnh chụp)"
  if (/^✗/.test(s)) return false;
  return n(v) ?? s;
};
const opsRows = table(sheet('R2_Ops_decisionlog'), /^Nhóm$/, 'R2_Ops_decisionlog').body;
const ops: Record<string, string | number | boolean> = {};
for (const r of opsRows) {
  const sec = str(r[0]), item = str(r[1]);
  if (sec === 'Per supplier') { const m = /^Raw materials inspection — (.+)$/.exec(item) ?? fail(`R2_Ops_decisionlog: dòng lạ "${item}"`); ops[`Raw materials inspection: ${m[1]}`] = val(r[2]); }
  else if (sec === 'Mixers available') ops['Mixer'] = item;
  else if (item && r[2] !== null && r[2] !== '') ops[`${sec}: ${item}`] = val(r[2]);
}
const scT = table(sheet('R2_SC_decisionlog'), /^Nhóm$/, 'R2_SC_decisionlog');
const scComps = {} as OfficialR2Results['decisions']['sc']['components'];
const scProds = {} as OfficialR2Results['decisions']['sc']['products'];
let frozen: number | null = null;
for (const r of scT.body) {
  const sec = str(r[0]), item = str(r[1]);
  if (item === 'Component' || item === 'Product') continue; // dòng tiêu đề phụ
  if (sec === 'Stock management components') scComps[compOf(item)] = { safetyStockWeeks: num(r[2], `SS ${item}`), lotSizeWeeks: num(r[3], `lot ${item}`) };
  else if (/^Frozen period/.test(item)) frozen = num(r[2], 'frozen');
  else if (/^Stock management finished goods/.test(sec)) scProds[skuOf(item)] = { productionIntervalDays: num(r[2], `interval ${item}`), safetyStockWeeks: num(r[3], `SS ${item}`) };
}
if (frozen === null || Object.keys(scComps).length !== 5 || Object.keys(scProds).length !== 6) fail('R2_SC_decisionlog thiếu dòng');
// Purchasing decision log của R2 xếp ngang: dòng = mục, cột = nguyên liệu.
const purT = table(sheet('R2_Pur_decisionlog'), /^Component$/, 'R2_Pur_decisionlog');
const purchasing = {} as Record<ComponentKey, Record<string, string | number | boolean>>;
for (let j = 1; j < purT.cols.length; j++) {
  if (!purT.cols[j]) continue;
  const key = compOf(purT.cols[j]);
  purchasing[key] = {};
  for (const r of purT.body) purchasing[key][str(r[0])] = val(r[j]);
}
for (const c of COMPS) if (!purchasing[c]) fail(`R2_Pur_decisionlog thiếu cột ${c}`);
const salT = table(sheet('R2_Sales_decisionlog'), /^Nhóm$/, 'R2_Sales_decisionlog');
const sales: Record<string, Record<string, string | number | boolean>> = {};
const catMgmt: Record<string, Record<SkuKey, boolean>> = {};
const cuCol = (cu: string) => salT.c(new RegExp(`^${cu}$`));
for (const r of salT.body) {
  const sec = str(r[0]), item = str(r[1]);
  if (sec === 'Order management' && item) (sales['_general'] ??= {})[item] = val(r[2]);
  else if (sec === 'Category management') for (const cu of CUSTOMERS) {
    const v = val(r[cuCol(cu)]);
    if (typeof v !== 'boolean') fail(`R2_Sales_decisionlog: cat.mgmt ${cu}/${item} không phải true/false`);
    (catMgmt[cu] ??= {} as Record<SkuKey, boolean>)[skuOf(item)] = v;
  }
  else if (sec === 'Hợp đồng khách' && item) for (const cu of CUSTOMERS) (sales[cu] ??= {})[item] = val(r[cuCol(cu)]);
}
for (const cu of CUSTOMERS) if (!sales[cu] || Object.keys(catMgmt[cu] ?? {}).length !== 6) fail(`R2_Sales_decisionlog thiếu khách ${cu}`);

const out: OfficialR2Results = {
  meta: {
    source: 'data/official/TFC_Official_R2_KQ.xlsx', sheets: wb.SheetNames,
    note: 'Kết quả thật Round 2 vòng chính thức (Team 102 nộp bộ B+ = notes/round2_official_patch.json #3). Game không hiện best score / 80% / phân vị, chỉ dải KPI low–high. Bảng xếp hạng: không có tên người.',
  },
  finance, customers, customerProducts, products, components, line, mixer, warehouses, weeklyDemand, weeklyDemandWeek0, forecast,
  dailyHours, dailyStockWeeks, kpis, benchmark, ranking,
  decisions: { ops, sc: { components: scComps, products: scProds, frozenPeriodWeeks: frozen }, purchasing, sales, catMgmt },
};
mkdirSync(resolve('src/data/official'), { recursive: true });
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`✓ build-data-official-r2-kq: ${finance.length} dòng Finance, ROI ${fin('ROI')}, ${Object.keys(components).length} NL, ${SKUS.length} SKU, ${kpis.length} KPI → ${OUT}`);
