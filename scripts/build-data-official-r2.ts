/**
 * VÒNG CHÍNH THỨC — ROUND 2 (trước khi nộp): đọc data/official/TFC_Official_R2.xlsx (tab R2_*, đội trích từ game bằng Claude in Chrome,
 * 11/12/2026; mọi ô thử đã trả về như cũ) → src/data/official/round2.json (kiểu OfficialR2Data, src/data/officialR2Types.ts).
 *
 * Nguyên tắc (CLAUDE.md mục 0): chép nguyên số; tìm bảng theo tiêu đề cột / nhãn dòng, không hard-code tọa độ ô;
 * thiếu cột / nhãn lạ → DỪNG, không đoán. Không ghi thời điểm tạo vào JSON. KHÔNG đọc tab *_inbox (có tên người nhận).
 * Bảng CI Negotiate R2 (khuyến mãi, shelf life thấp) được nối vào bảng CI chính thức ở scripts/build-data-official.ts.
 *
 * Chạy: npm run data (tự bỏ qua nếu chưa có file).
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ComponentKey, SkuKey } from '../src/data/types';
import type {
  OfficialR2Data, OfficialR2OpsCell, OfficialR2Line, OfficialR2Mixer, OfficialR2ToolResult, OfficialR2IntervalTry, OfficialR2LineTry,
  OfficialR2SalesContract, OfficialR2SalesNegotiateRow, OfficialR2PurNegotiateRow, OfficialR2PurContract, OfficialR2MarketRow, OfficialR2NewItem,
} from '../src/data/officialR2Types';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const SRC = resolve('data/official/TFC_Official_R2.xlsx');
const OUT = resolve('src/data/official/round2.json');
if (!existsSync(SRC)) { console.log('ℹ build-data-official-r2: chưa có data/official/TFC_Official_R2.xlsx — bỏ qua'); process.exit(0); }

type Cell = string | number | boolean | null;
type Rows = Cell[][];
function fail(msg: string): never { console.error(`\n✖ build-data-official-r2: ${msg}\n`); process.exit(1); }
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
/** Số của file official: ô số thật; chuỗi dấu chấm thập phân, dấu phẩy ngăn nghìn; "%" → 0–1. */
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
/** True / False / Có / Không / Yes / No của file → boolean */
function bool(v: unknown, what: string): boolean {
  if (typeof v === 'boolean') return v;
  const s = str(v).toLowerCase();
  if (['true', 'có', 'yes'].includes(s)) return true;
  if (['false', 'không', 'no'].includes(s)) return false;
  return fail(`${what}: "${String(v)}" không phải True/False`);
}
const cellVal = (v: Cell): number | string | boolean | null => (v === null || v === '' ? null : typeof v === 'number' || typeof v === 'boolean' ? v : str(v));

const wb = XLSX.readFile(SRC);
function sheet(name: string): Rows {
  const nm = wb.SheetNames.find((s) => s.normalize('NFC').toLowerCase() === name.toLowerCase());
  if (!nm) fail(`Thiếu tab ${name}. Có: ${wb.SheetNames.join(', ')}`);
  return XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[nm], { header: 1, raw: true, defval: null, blankrows: false });
}
/** Dòng tiêu đề có ô đầu khớp `head` → hàm tìm cột theo tiêu đề + các dòng sau (tới dòng trống / dòng `stop`). */
function table(rows: Rows, head: RegExp, what: string, stop?: RegExp) {
  const i = rows.findIndex((r) => head.test(str(r[0])));
  if (i < 0) fail(`${what}: không thấy dòng tiêu đề ${head}`);
  const cols = rows[i].map(str);
  const body: Rows = [];
  for (let k = i + 1; k < rows.length; k++) {
    const r = rows[k];
    if (r.every((x) => str(x) === '') || (stop && stop.test(str(r[0])))) break;
    body.push(r);
  }
  const c = (re: RegExp) => { const j = cols.findIndex((x) => re.test(x)); if (j < 0) fail(`${what}: thiếu cột ${re} (có: ${cols.join(' | ')})`); return j; };
  return { cols, body, c };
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
const isSku = (name: unknown) => !!SKU_OF[str(name)];
const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const compOf = (name: unknown): ComponentKey => {
  const s = str(name);
  if (/^Pack/i.test(s)) return 'Pack';
  const k = COMPS.find((c) => c.toLowerCase() === s.toLowerCase());
  return k ?? fail(`nguyên liệu lạ "${s}"`);
};
const isComp = (name: unknown) => /^Pack/i.test(str(name)) || COMPS.some((c) => c.toLowerCase() === str(name).toLowerCase());
const CUSTOMERS = ['Super', 'Convi', 'SAVE'];
const bySku = <T>(f: (k: SkuKey) => T) => Object.fromEntries(SKUS.map((k) => [k, f(k)])) as Record<SkuKey, T>;

// ======================= Operations =======================
const tOd = table(sheet('R2_Ops_decisions'), /^Màn hình$/, 'R2_Ops_decisions');
const opsCells: OfficialR2OpsCell[] = tOd.body.filter((r) => str(r[tOd.c(/^Tên ô$/)])).map((r) => ({
  screen: str(r[tOd.c(/^Màn hình$/)]), object: str(r[tOd.c(/^Đối tượng$/)]), field: str(r[tOd.c(/^Tên ô$/)]),
  r2: cellVal(r[tOd.c(/^Giá trị đang nhập Round 2/)]), r1: cellVal(r[tOd.c(/^Giá trị Round 1/)]),
  allowed: str(r[tOd.c(/^Lựa chọn/)]), status: str(r[tOd.c(/^KHÓA hay MỞ/)]), effect: str(r[tOd.c(/^Chi phí/)]),
}));
const opsCell = (screen: string, field: RegExp, object?: RegExp) => {
  const hits = opsCells.filter((x) => x.screen === screen && field.test(x.field) && (!object || object.test(x.object)));
  if (hits.length !== 1) fail(`R2_Ops_decisions: tìm ${screen} / ${field} ${object ?? ''} được ${hits.length} dòng`);
  return hits[0];
};
const inspectionBySupplier = Object.fromEntries(opsCells.filter((x) => x.screen === 'inbound' && /^Raw materials inspection$/.test(x.field)).map((x) => [x.object, bool(x.r2, `inspection ${x.object}`)]));
if (Object.keys(inspectionBySupplier).length !== 5) fail(`R2_Ops_decisions: cần 5 dòng Raw materials inspection, có ${Object.keys(inspectionBySupplier).length}`);
const alloc = (field: RegExp) => {
  const rows = opsCells.filter((x) => field.test(x.field) && isSku(x.object));
  if (rows.length !== 6) fail(`R2_Ops_decisions: ${field} cần 6 SKU, có ${rows.length}`);
  return Object.fromEntries(rows.map((x) => [skuOf(x.object), str(x.r2)])) as Record<SkuKey, string>;
};
const mixerOf = alloc(/^Allocate products to mixers$/);
const lineOf = alloc(/^Allocate products to bottling lines$/);
const lineNames = [...new Set(Object.values(lineOf))];
const lineSettings = Object.fromEntries(lineNames.map((l) => [l, {
  shifts: num(opsCell('bottling', /^Number of shifts$/, new RegExp(`^${l}$`)).r2, `${l} shifts`),
  smed: bool(opsCell('bottling', /^SMED action$/, new RegExp(`^${l}$`)).r2, `${l} SMED`),
  increaseSpeed: bool(opsCell('bottling', /^Increase speed$/, new RegExp(`^${l}$`)).r2, `${l} speed`),
}]));
const opsDecisions: OfficialR2Data['ops']['decisions'] = {
  inspectionBySupplier,
  rmPalletLocations: num(opsCell('inbound', /^Number of pallet locations$/).r2, 'kho NL pallet'),
  rmFte: num(opsCell('inbound', /^Number of permanent employees/).r2, 'kho NL FTE'),
  intakeDays: num(opsCell('inbound', /^Intake time/).r2, 'intake'),
  mixers: [str(opsCell('mixing', /^Mixer đang dùng$/).r2)],
  mixerOf,
  preventiveMaintenance: str(opsCell('bottling', /^Preventive maintenance$/).r2),
  breakdownTraining: bool(opsCell('bottling', /^Solve breakdowns training$/).r2, 'training'),
  lines: [str(opsCell('bottling', /^Bottling line$/).r2)],
  lineOf, lineSettings,
  fgPalletLocations: num(opsCell('outbound', /^Number of pallet locations$/).r2, 'kho TP pallet'),
  fgFte: num(opsCell('outbound', /^Number of permanent employees/).r2, 'kho TP FTE'),
};
for (const l of lineNames) if (!opsDecisions.lines.includes(l)) fail(`SKU gán vào dây chuyền ${l} không có trong ô Bottling line`);
for (const m of Object.values(mixerOf)) if (!opsDecisions.mixers.includes(m)) fail(`SKU gán vào máy trộn ${m} không có trong ô Mixer`);

// Máy: 2 bảng liền nhau trong R2_Ops_machines
const mRows = sheet('R2_Ops_machines');
const tL = table(mRows, /^Bottling line type$/, 'R2_Ops_machines (dây chuyền)', /^Mixer type$/);
const lines: OfficialR2Line[] = tL.body.filter((r) => n(r[tL.c(/^Capacity/)]) !== null).map((r) => ({
  name: str(r[0]), status: str(r[tL.c(/^Trạng thái$/)]), capacityLph: num(r[tL.c(/^Capacity/)], 'capacity'),
  operators: num(r[tL.c(/^Number of operators$/)], 'operators'), operatorCostPerYear: num(r[tL.c(/^Operator costs per annum$/)], 'operator cost'),
  flexPerHour: num(r[tL.c(/^Costs flexible labor/)], 'flex'), costsPerYear: num(r[tL.c(/^Costs per annum$/)], 'costs/yr'),
  investment: num(r[tL.c(/^Investment$/)], 'investment'), formulaChangeoverH: num(r[tL.c(/^Formula changeover/)], 'formula co'),
  sizeChangeoverH: num(r[tL.c(/^Size changeover/)], 'size co'), tolerances: str(r[tL.c(/^Tolerances$/)]),
  startupLoss: num(r[tL.c(/^Start up productivity loss$/)], 'start-up'), switchFee: str(r[tL.c(/^Phí đổi máy$/)]), description: str(r[tL.c(/^Mô tả/)]),
}));
const tM = table(mRows, /^Mixer type$/, 'R2_Ops_machines (máy trộn)', /^Chữ về chi phí/);
const mixers: OfficialR2Mixer[] = tM.body.filter((r) => n(r[tM.c(/^Technical batch minimum/)]) !== null).map((r) => ({
  name: str(r[0]), status: str(r[tM.c(/^Trạng thái$/)]), batchMinL: num(r[tM.c(/^Technical batch minimum/)], 'batch min'),
  batchMaxL: num(r[tM.c(/^Maximum lot size/)], 'batch max'), costsPerYear: num(r[tM.c(/^Yearly costs$/)], 'mixer yearly'),
  costPerHour: num(r[tM.c(/^Mixer costs per hour$/)], 'mixer €/h'), investment: num(r[tM.c(/^Investment$/)], 'mixer inv'),
  runHoursPerBatch: num(r[tM.c(/^Run time per batch/)], 'mixer run'), cleaningHours: num(r[tM.c(/^Cleaning time/)], 'mixer clean'),
  switchFee: str(r[tM.c(/^Phí đổi máy$/)]), description: str(r[tM.c(/^Mô tả/)]),
}));
if (lines.length !== 4 || mixers.length !== 3) fail(`R2_Ops_machines: cần 4 dây chuyền + 3 máy trộn, có ${lines.length} + ${mixers.length}`);

// Production interval tool lúc mở
const toolRows = sheet('R2_Ops_production_interval_tool');
const toolLine = (str(toolRows[0]?.[0]).match(/Select bottling line: (?:chỉ có )?(.+)$/) ?? fail('R2_Ops_production_interval_tool: tiêu đề không ghi dây chuyền'))[1].trim();
const tT = table(toolRows, /^Product$/, 'R2_Ops_production_interval_tool');
const toolProducts = tT.body.slice(0, tT.body.findIndex((r) => !isSku(r[0]))).map((r) => ({ sku: skuOf(r[0]), demand: num(r[tT.c(/^Demand$/)], 'tool demand'), interval: num(r[tT.c(/^Production interval$/)], 'tool interval') }));
if (toolProducts.length !== 6) fail(`R2_Ops_production_interval_tool: cần 6 SKU, có ${toolProducts.length}`);
const labelVal = (rows: Rows, re: RegExp, what: string): number => {
  for (const r of rows) for (let j = 0; j + 1 < r.length; j++) if (re.test(str(r[j]))) return num(r[j + 1], what);
  return fail(`R2_Ops_production_interval_tool: thiếu nhãn ${re}`);
};
const toolResult: OfficialR2ToolResult = {
  stockCosts: labelVal(toolRows, /^Stock costs$/, 'stock costs'), startupLoss: labelVal(toolRows, /^Start up productivity loss$/, 'start-up'),
  changeoverCosts: labelVal(toolRows, /^Changeover costs$/, 'changeover costs'), totalCosts: labelVal(toolRows, /^Total costs$/, 'total costs'),
  runH: labelVal(toolRows, /^Run time \(hours\)$/, 'run'), formulaChangeoverH: labelVal(toolRows, /^Changeover time formula/, 'formula'),
  sizeChangeoverH: labelVal(toolRows, /^Changeover time size/, 'size'), totalH: labelVal(toolRows, /^Total time \(hours\)$/, 'total h'),
  utilization: labelVal(toolRows, /^Utilization rate/, 'utilization'),
};
const resultOf = (r: Cell[], c: (re: RegExp) => number, what: string): OfficialR2ToolResult => ({
  stockCosts: num(r[c(/^Stock costs$/)], `${what} stock`), startupLoss: num(r[c(/^Start.?up productivity loss$/i)], `${what} start-up`),
  changeoverCosts: num(r[c(/^Changeover costs$/)], `${what} co cost`), totalCosts: num(r[c(/^Total costs$/)], `${what} total`),
  runH: num(r[c(/^Run time/)], `${what} run`), formulaChangeoverH: num(r[c(/^(Changeover time formula|Formula changeover)/)], `${what} formula`),
  sizeChangeoverH: num(r[c(/^(Changeover time size|Size changeover)/)], `${what} size`), totalH: num(r[c(/^Total (time|\(giờ\))/)], `${what} total h`),
  utilization: num(r[c(/^Utilization/)], `${what} utilization`),
});
const tI = table(sheet('R2_Ops_interval_thu'), /^Kịch bản$/, 'R2_Ops_interval_thu');
const skuCols = SKUS.map((k) => { const name = Object.keys(SKU_OF).find((x) => SKU_OF[x] === k)!; return [k, tI.c(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}$`))] as const; });
const intervalTries: OfficialR2IntervalTry[] = tI.body.filter((r) => str(r[0]) && n(r[tI.c(/^Total costs$/)]) !== null).map((r) => ({
  scenario: str(r[0]), intervals: Object.fromEntries(skuCols.map(([k, j]) => [k, num(r[j], `interval_thu ${k}`)])) as Record<SkuKey, number>,
  ...resultOf(r, tI.c, `interval_thu "${str(r[0])}"`),
}));
const tD = table(sheet('R2_Ops_day_chuyen_thu'), /^Kịch bản$/, 'R2_Ops_day_chuyen_thu');
const lineTries: OfficialR2LineTry[] = tD.body.filter((r) => str(r[0]) && n(r[tD.c(/^Total costs$/)]) !== null).map((r) => ({
  scenario: str(r[0]), line: str(r[tD.c(/^Dây chuyền$/)]), shifts: num(r[tD.c(/^Số ca$/)], 'số ca'),
  smed: bool(r[tD.c(/^SMED$/)], 'SMED'), increaseSpeed: bool(r[tD.c(/^Increase speed$/)], 'speed'),
  intervals: str(r[tD.c(/^Production interval/)]), note: str(r[tD.c(/^Ghi chú$/)]),
  ...resultOf(r, tD.c, `day_chuyen_thu "${str(r[0])}"`),
}));

// ======================= Supply Chain =======================
const tS = table(sheet('R2_SC_decisions'), /^Màn hình$/, 'R2_SC_decisions');
const scVal = (screen: string, object: RegExp | null, field: RegExp) => {
  const hits = tS.body.filter((r) => str(r[0]) === screen && (!object || object.test(str(r[1]))) && field.test(str(r[2])));
  if (hits.length !== 1) fail(`R2_SC_decisions: ${screen} / ${object} / ${field}: ${hits.length} dòng`);
  return num(hits[0][tS.c(/^Giá trị Round 2$/)], `SC ${field}`);
};
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const compRowName: Record<ComponentKey, RegExp> = { Pack: /^Pack/, PET: /^PET$/, Orange: /^Orange$/, Mango: /^Mango$/, 'Vitamin C': /^Vitamin C$/ };
const sc: OfficialR2Data['sc'] = {
  components: Object.fromEntries(COMPS.map((c) => [c, { safetyStockWeeks: scVal('component', compRowName[c], /^Safety stock/), lotSizeWeeks: scVal('component', compRowName[c], /^Lot size/) }])) as OfficialR2Data['sc']['components'],
  products: bySku((k) => {
    const name = new RegExp(`^${esc(Object.keys(SKU_OF).find((x) => SKU_OF[x] === k)!)}$`);
    return { productionIntervalDays: scVal('product', name, /^Production interval/), safetyStockWeeks: scVal('product', name, /^Safety stock/) };
  }),
  frozenPeriodWeeks: scVal('production', null, /^Frozen period/),
};

// ======================= Purchasing =======================
const tP = table(sheet('R2_Pur_decisions'), /^Nguyên liệu$/, 'R2_Pur_decisions');
const purContracts: OfficialR2PurContract[] = tP.body.filter((r) => isComp(r[0])).map((r) => ({
  component: compOf(r[0]), supplier: str(r[tP.c(/^NCC$/)]), contractIndex: num(r[tP.c(/^Contract index$/)], 'CI NCC'), quality: str(r[tP.c(/^Quality$/)]),
  leadTimeDays: num(r[tP.c(/^Lead time/)], 'lead time'), certification: bool(r[tP.c(/^Certification$/)], 'certification'), country: str(r[tP.c(/^Country$/)]),
  transport: str(r[tP.c(/^Transport mode$/)]), freeCapacity: num(r[tP.c(/^Free capacity$/)], 'free capacity'),
  paymentTermWeeks: num(r[tP.c(/^Payment term/)], 'payment'), tradeUnit: str(r[tP.c(/^Trade unit$/)]),
  agreedReliability: num(r[tP.c(/^Agreed delivery reliability/)], 'reliability'), deliveryWindow: str(r[tP.c(/^Delivery window$/)]),
}));
if (purContracts.length !== 5) fail(`R2_Pur_decisions: cần 5 nguyên liệu, có ${purContracts.length}`);
const tMk = table(sheet('R2_Pur_market'), /^Nguyên liệu$/, 'R2_Pur_market');
const market: OfficialR2MarketRow[] = tMk.body.filter((r) => isComp(r[0])).map((r) => {
  const changeNote = str(r[tMk.c(/^Khác Round 1\?$/)]);
  return {
    component: compOf(r[0]), supplier: str(r[tMk.c(/^NCC$/)]), current: /^Có(\s|$)/i.test(str(r[tMk.c(/^Đang dùng\?$/)])),
    contractIndex: num(r[tMk.c(/^Contract index$/)], 'CI market'), quality: str(r[tMk.c(/^Quality$/)]), leadTimeDays: num(r[tMk.c(/^Lead time \(days\)$/)], 'lead time'),
    transport: str(r[tMk.c(/^Transport mode$/)]), paymentTermWeeks: num(r[tMk.c(/^Payment term/)], 'payment'), tradeUnit: str(r[tMk.c(/^Trade unit$/)]),
    agreedReliability: num(r[tMk.c(/^Agreed delivery reliability/)], 'reliability'), deliveryWindow: str(r[tMk.c(/^Delivery window$/)]),
    changeNote, changed: /^CÓ/i.test(changeNote),
  };
});
if (market.length !== 22) fail(`R2_Pur_market: cần 22 NCC, có ${market.length}`);
const tPn = table(sheet('R2_Pur_negotiate'), /^Nguyên liệu$/, 'R2_Pur_negotiate');
const purNegotiate: OfficialR2PurNegotiateRow[] = tPn.body.filter((r) => isComp(r[0])).map((r) => ({
  component: compOf(r[0]), supplier: str(r[tPn.c(/^NCC$/)]), change: str(r[tPn.c(/^Tổ hợp/)]), ci: n(r[tPn.c(/^CI sau Calculate$/)]),
  delta: n(r[tPn.c(/^ΔCI/)]), leadTimeDays: n(r[tPn.c(/^Lead time/)]), note: str(r[tPn.c(/^Ghi chú$/)]), level: n(r[tPn.c(/^Mức/)]),
}));
const tPm = table(sheet('R2_Pur_moi'), /^Mục$/, 'R2_Pur_moi');
const dualRow = tPm.body.find((r) => /^Dual sourcing/i.test(str(r[0]))) ?? fail('R2_Pur_moi: thiếu dòng Dual sourcing');
const dualChoice = str(dualRow[tPm.c(/^Lựa chọn$/)]);
const dm = dualChoice.match(/^([^:]+):\s*mỗi nguyên liệu tối đa (\d+) NCC phụ/) ?? fail(`R2_Pur_moi: không đọc được nguyên liệu dual sourcing "${dualChoice}"`);
const dualCost = str(dualRow[tPm.c(/^Chi phí$/)]);
const fee = (dualCost.match(/€\s?([\d,.]+)\s*\/\s*năm/) ?? fail(`R2_Pur_moi: không đọc được phí dual sourcing "${dualCost}"`))[1];
const dualSourcing = {
  components: dm[1].split(',').map((x) => compOf(x.trim())), maxPerComponent: Number(dm[2]), feePerYear: num(fee, 'phí dual sourcing'),
  text: [dualChoice, dualCost, str(dualRow[tPm.c(/^Tác động$/)])].filter(Boolean).join(' · '),
};

// ======================= Sales =======================
const tSd = table(sheet('R2_Sales_decisions'), /^Khách$/, 'R2_Sales_decisions');
const salesContracts: OfficialR2SalesContract[] = tSd.body.filter((r) => CUSTOMERS.includes(str(r[0]))).map((r) => ({
  customer: str(r[0]), contractIndex: num(r[tSd.c(/^Contract index$/)], 'CI khách'), serviceLevelType: str(r[tSd.c(/^Service level type$/)]),
  serviceLevel: num(r[tSd.c(/^Service level \(%\)$/)], 'SL') / 100, shelfLife: num(r[tSd.c(/^Shelf life/)], 'shelf') / 100,
  orderDeadline: str(r[tSd.c(/^Order deadline$/)]), tradeUnit: str(r[tSd.c(/^Trade unit$/)]), paymentTermWeeks: num(r[tSd.c(/^Payment term/)], 'payment'),
  promotionalPressure: str(r[tSd.c(/^Promotional pressure$/)]), promotionHorizon: str(r[tSd.c(/^Promotion horizon$/)]),
  stores: n(r[tSd.c(/Number of stores/)]), marketShare: n(r[tSd.c(/Market share/)]), valueForMoney: str(r[tSd.c(/Value for money/)]), note: str(r[tSd.c(/^Khác Round 1\?$/)]),
}));
if (salesContracts.length !== 3) fail(`R2_Sales_decisions: cần 3 khách, có ${salesContracts.length}`);
const tSn = table(sheet('R2_Sales_negotiate'), /^Khách$/, 'R2_Sales_negotiate');
const salesNegotiate: OfficialR2SalesNegotiateRow[] = tSn.body.filter((r) => CUSTOMERS.includes(str(r[0]))).map((r) => ({
  customer: str(r[0]), item: str(r[tSn.c(/^Mục đổi$/)]), base: str(r[tSn.c(/^Giá trị gốc$/)]), tried: str(r[tSn.c(/^Thử$/)]),
  ci: n(r[tSn.c(/^CI sau Calculate$/)]), delta: n(r[tSn.c(/^Chênh CI/)]), note: str(r[tSn.c(/^Ghi chú$/)]),
}));
for (const cu of CUSTOMERS) if (!salesNegotiate.some((x) => x.customer === cu && x.item === 'gốc')) fail(`R2_Sales_negotiate: thiếu dòng gốc của ${cu}`);
const tO = table(sheet('R2_Sales_ordmgmt'), /^Ô$/, 'R2_Sales_ordmgmt');
const srRow = tO.body.find((r) => /^Shortage rule$/.test(str(r[0]))) ?? fail('R2_Sales_ordmgmt: thiếu Shortage rule');
const shortageRule = { value: str(srRow[tO.c(/^Giá trị$/)]), choices: str(srRow[tO.c(/^Lựa chọn$/)]).split('|').map((x) => x.trim()).filter(Boolean) };
const tC = table(sheet('R2_Sales_catmgmt'), /^SKU$/, 'R2_Sales_catmgmt');
const catMgmt = tC.body.filter((r) => isSku(r[0])).map((r) => {
  const note = str(r[tC.c(/^Mở hay khóa$/)]);
  const lockedPart = (note.match(/khóa với (.+)$/i) ?? [])[1] ?? '';
  return {
    sku: skuOf(r[0]), on: Object.fromEntries(CUSTOMERS.map((cu) => [cu, bool(r[tC.c(new RegExp(`^${cu}$`))], `cat.mgmt ${cu}`)])),
    locked: CUSTOMERS.filter((cu) => new RegExp(`\\b${cu}\\b`).test(lockedPart)), note,
  };
});
if (catMgmt.length !== 6) fail(`R2_Sales_catmgmt: cần 6 SKU, có ${catMgmt.length}`);
const tF = table(sheet('R2_Sales_forecasting'), /^Thị trường$/, 'R2_Sales_forecasting');
const forecasting = tF.body.filter((r) => isSku(r[tF.c(/^SKU$/)])).map((r) => ({
  sku: skuOf(r[tF.c(/^SKU$/)]), weeklyDemand: num(r[tF.c(/^Weekly demand$/)], 'weekly demand'), pct: num(r[tF.c(/^Increase or decrease/)], 'forecast %'),
  forecast: num(r[tF.c(/^Forecast$/)], 'forecast'),
}));
if (forecasting.length !== 6) fail(`R2_Sales_forecasting: cần 6 SKU, có ${forecasting.length}`);
const tSo = table(sheet('R2_Sales_options'), /^Màn hình$/, 'R2_Sales_options');
const salesOptions = tSo.body.filter((r) => str(r[1])).map((r) => ({
  screen: str(r[0]), field: str(r[tSo.c(/^Ô$/)]), choices: str(r[tSo.c(/^Lựa chọn/)]), state: str(r[tSo.c(/^Mở hay khóa$/)]),
  vsR1: str(r[tSo.c(/^So với Round 1$/)]), note: str(r[tSo.c(/^Ghi chú$/)]),
}));

// ======================= Mục mới (chữ của file, để hiện trên web) =======================
function newItems(tab: string, dept: OfficialR2NewItem['dept'], cols: { item: RegExp; status: RegExp; detail: RegExp; cost?: RegExp; effect: RegExp; info: RegExp }): OfficialR2NewItem[] {
  const t = table(sheet(tab), cols.item, tab);
  return t.body.filter((r) => str(r[0]) && str(r[1]) && !/^Căn cứ/.test(str(r[0]))).map((r) => ({
    dept, item: str(r[0]), status: str(r[t.c(cols.status)]), detail: str(r[t.c(cols.detail)]), cost: cols.cost ? str(r[t.c(cols.cost)]) : '',
    effect: str(r[t.c(cols.effect)]), infocenter: str(r[t.c(cols.info)]),
  }));
}
const items: OfficialR2NewItem[] = [
  ...newItems('R2_Ops_moi', 'Ops', { item: /^Hạng mục$/, status: /^Thấy ở Round 2/, detail: /^Ô \/ lựa chọn$/, cost: /^Chi phí$/, effect: /^Tác dụng$/, info: /^Infocenter/ }),
  ...newItems('R2_Pur_moi', 'Purchasing', { item: /^Mục$/, status: /^Ở đâu$/, detail: /^Lựa chọn$/, cost: /^Chi phí$/, effect: /^Tác động$/, info: /^Infocenter/ }),
  ...newItems('R2_Sales_moi', 'Sales', { item: /^Mục$/, status: /^Trạng thái$/, detail: /^Chi tiết/, effect: /^Ảnh hưởng$/, info: /^Infocenter/ }),
  ...newItems('R2_SC_moi', 'Supply Chain', { item: /^Mục$/, status: /^Trạng thái$/, detail: /^Ô và lựa chọn$/, cost: /^Chi phí$/, effect: /^Tác dụng$/, info: /^Infocenter/ }),
];

const out: OfficialR2Data = {
  meta: {
    source: 'data/official/TFC_Official_R2.xlsx',
    sheets: wb.SheetNames.filter((s) => !/inbox/i.test(s)),
    notes: [
      'Round 2 chính thức, TRƯỚC khi nộp: ô đang nhập = bộ đã nộp Round 1. Đội đã trả mọi ô thử về như cũ (kiểm lại 12 màn hình).',
      `Production interval tool lúc mở: chỉ chọn được ${toolLine}.`,
    ],
  },
  ops: { cells: opsCells, decisions: opsDecisions, lines, mixers, tool: { line: toolLine, products: toolProducts, result: toolResult }, intervalTries, lineTries },
  sc,
  purchasing: { contracts: purContracts, market, negotiate: purNegotiate, dualSourcing },
  sales: { contracts: salesContracts, negotiate: salesNegotiate, shortageRule, catMgmt, forecasting, options: salesOptions },
  newItems: items,
};
mkdirSync(resolve('src/data/official'), { recursive: true });
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`✔ build-data-official-r2: ${OUT} — Ops ${opsCells.length} ô, tool thử ${intervalTries.length} + ${lineTries.length} lần, NCC ${market.length}, CI Sales ${salesNegotiate.length} / Pur ${purNegotiate.length} dòng, mục mới ${items.length}`);
