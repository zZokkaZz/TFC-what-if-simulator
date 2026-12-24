/**
 * VÒNG CHÍNH THỨC — ROUND 3 (trước khi nộp): đọc data/official/TFC_Official_R3.xlsx (tab R3_*, đội trích từ game 19–22/12/2026;
 * mọi ô thử đã trả về như cũ) → src/data/official/round3.json (kiểu OfficialR3Data, src/data/officialR3Types.ts).
 *
 * Nguyên tắc (CLAUDE.md mục 0): chép nguyên số; tìm bảng theo tiêu đề cột / nhãn dòng, không hard-code tọa độ ô;
 * thiếu cột / nhãn lạ → DỪNG, không đoán. Không ghi thời điểm tạo vào JSON. KHÔNG đọc tab *_inbox.
 * 23/12 (CEO gật): ghép lựa chọn mới (`newOptionsR3`) và dây chuyền TopSpeed 2 vào src/data/official/round0.json cho model (src/model/round3.ts).
 *
 * Chạy: npm run data (tự bỏ qua nếu chưa có file).
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ComponentKey, Round0Data, Round3Options, SkuKey, SlAnchorR2 } from '../src/data/types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { OfficialR2Results } from '../src/data/officialR2ResultsTypes';
import type { OfficialR2ToolResult } from '../src/data/officialR2Types';
import type { OfficialR3Data, OfficialR3NewItem, OfficialR3OpsCell } from '../src/data/officialR3Types';
import { officialR3StartInputs } from '../src/model/officialR2';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const SRC = resolve('data/official/TFC_Official_R3.xlsx');
const OUT = resolve('src/data/official/round3.json');
if (!existsSync(SRC)) { console.log('ℹ build-data-official-r3: chưa có data/official/TFC_Official_R3.xlsx — bỏ qua'); process.exit(0); }

type Cell = string | number | boolean | null;
type Rows = Cell[][];
function fail(msg: string): never { console.error(`\n✖ build-data-official-r3: ${msg}\n`); process.exit(1); }
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
/** Ô số thật của file; chuỗi "140,000" / "1.30" (dấu chấm thập phân, dấu phẩy ngăn nghìn). */
function n(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  let s = String(v).trim().replace(/[€\s]/g, '');
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  return s !== '' && Number.isFinite(Number(s)) ? Number(s) : null;
}
const num = (v: unknown, what: string): number => { const x = n(v); if (x === null) fail(`${what}: "${String(v)}" không phải số`); return x; };
/** ✓ / ✗ / có… / không… / bật / tắt → boolean */
function bool(v: unknown, what: string): boolean {
  if (typeof v === 'boolean') return v;
  const s = str(v).toLowerCase();
  if (/^(✓|có\b|có$|bật|yes)/.test(s) || s.startsWith('có')) return true;
  if (/^(✗|tắt|no$)/.test(s) || s.startsWith('không')) return false;
  return fail(`${what}: "${String(v)}" không phải ✓/✗`);
}
const val = (v: Cell): number | string | null => (v === null || v === '' ? null : typeof v === 'number' ? v : str(v));
const cellVal = (v: Cell): number | string | boolean | null => { const s = str(v); return s === '✓' ? true : s === '✗' ? false : val(v); };

const wb = XLSX.readFile(SRC);
function sheet(name: string): Rows {
  const nm = wb.SheetNames.find((s) => s.normalize('NFC').toLowerCase() === name.toLowerCase());
  if (!nm) fail(`Thiếu tab ${name}. Có: ${wb.SheetNames.join(', ')}`);
  return XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[nm], { header: 1, raw: true, defval: null, blankrows: true });
}
/** Dòng tiêu đề (ô đầu khớp `head`, thêm `also` để phân biệt 2 bảng cùng ô đầu) → cột theo tiêu đề + các dòng tới dòng trống. */
function table(rows: Rows, head: RegExp, what: string, also?: RegExp) {
  const i = rows.findIndex((r) => head.test(str(r[0])) && (!also || r.some((x) => also.test(str(x)))));
  if (i < 0) fail(`${what}: không thấy dòng tiêu đề ${head}`);
  const cols = rows[i].map(str);
  const body: Rows = [];
  for (let k = i + 1; k < rows.length && rows[k].some((x) => str(x) !== ''); k++) body.push(rows[k]);
  const c = (re: RegExp) => { const j = cols.findIndex((x) => re.test(x)); if (j < 0) fail(`${what}: thiếu cột ${re} (có: ${cols.join(' | ')})`); return j; };
  return { cols, body, c };
}

const SKU_OF: Record<string, SkuKey> = {
  'Fressie Orange 1 liter': 'Orange 1L', 'Fressie Orange/Mango 1 liter': 'Mango 1L', 'Fressie Orange/Mango+C 1L': 'C-power 1L',
  'Fressie Orange PET': 'Orange PET', 'Fressie Orange/C-power PET': 'C-power PET', 'Fressie Orange/Mango PET': 'Mango PET',
};
const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const nameOf = (k: SkuKey) => Object.keys(SKU_OF).find((x) => SKU_OF[x] === k)!;
const skuOf = (name: unknown): SkuKey => SKU_OF[str(name)] ?? fail(`SKU lạ "${str(name)}"`);
const isSku = (name: unknown) => !!SKU_OF[str(name)];
const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const compOf = (name: unknown): ComponentKey => (/^Pack/i.test(str(name)) ? 'Pack' : COMPS.find((c) => c === str(name)) ?? fail(`nguyên liệu lạ "${str(name)}"`));
const isComp = (name: unknown) => /^Pack( 1L)?$/i.test(str(name)) || COMPS.some((c) => c === str(name));
const CUSTOMERS = ['Super', 'Convi', 'SAVE'];
const bySku = <T>(f: (k: SkuKey) => T) => Object.fromEntries(SKUS.map((k) => [k, f(k)])) as Record<SkuKey, T>;
const one = <T>(xs: T[], what: string): T => (xs.length === 1 ? xs[0] : fail(`${what}: ${xs.length} dòng, cần 1`));
const count = (got: number, want: number, what: string) => { if (got !== want) fail(`${what}: cần ${want}, có ${got}`); };

// ======================= Operations =======================
const tOd = table(sheet('R3_Ops_decisions'), /^Màn hình$/, 'R3_Ops_decisions');
const opsCells: OfficialR3OpsCell[] = tOd.body.filter((r) => str(r[tOd.c(/^Tên ô$/)])).map((r) => ({
  screen: str(r[0]), object: str(r[tOd.c(/^Đối tượng$/)]), field: str(r[tOd.c(/^Tên ô$/)]),
  r3: cellVal(r[tOd.c(/^Giá trị Round 3/)]), r2: cellVal(r[tOd.c(/^Giá trị Round 2$/)]),
  allowed: str(r[tOd.c(/^Mọi lựa chọn/)]), status: str(r[tOd.c(/^KHÓA hay MỞ/)]), effect: str(r[tOd.c(/^Chi phí/)]),
}));
const cell = (screen: string, field: RegExp, object?: RegExp) =>
  one(opsCells.filter((x) => x.screen === screen && field.test(x.field) && (!object || object.test(x.object))), `R3_Ops_decisions ${screen} / ${field}`).r3;
const inspectionBySupplier = Object.fromEntries(opsCells.filter((x) => /^Raw materials inspection$/.test(x.field)).map((x) => [x.object, bool(x.r3, `inspection ${x.object}`)]));
count(Object.keys(inspectionBySupplier).length, 5, 'Raw materials inspection');
const alloc = (field: RegExp) => {
  const rows = opsCells.filter((x) => field.test(x.field) && isSku(x.object));
  count(rows.length, 6, `R3_Ops_decisions ${field}`);
  return Object.fromEntries(rows.map((x) => [skuOf(x.object), str(x.r3)])) as Record<SkuKey, string>;
};
const lineOf = alloc(/^Allocate products to bottling lines$/), mixerOf = alloc(/^Allocate products to mixers$/);
const lineNames = [...new Set(Object.values(lineOf))];
const mcc = val(cell('outbound', /^MCC/) as Cell);
const opsDecisions: OfficialR3Data['ops']['decisions'] = {
  inspectionBySupplier,
  rmPalletLocations: num(cell('inbound', /^Number of pallet locations$/), 'kho NL pallet'),
  rmFte: num(cell('inbound', /^Number of permanent employees/), 'kho NL FTE'),
  intakeDays: num(cell('inbound', /^Intake time/), 'intake'),
  mixers: [str(cell('mixing', /^Mixer$/))], mixerOf,
  preventiveMaintenance: str(cell('bottling', /^Preventive maintenance$/)),
  breakdownTraining: bool(cell('bottling', /^Solve breakdowns training$/), 'training'),
  lines: [str(cell('bottling', /^Bottling line$/))], lineOf,
  lineSettings: Object.fromEntries(lineNames.map((l) => { const o = new RegExp(`^${l}$`); return [l, {
    shifts: num(cell('bottling', /^Number of shifts$/, o), `${l} shifts`), smed: bool(cell('bottling', /^SMED action$/, o), `${l} SMED`), increaseSpeed: bool(cell('bottling', /^Increase speed$/, o), `${l} speed`),
  }]; })),
  fgPalletLocations: num(cell('outbound', /^Number of pallet locations$/), 'kho TP pallet'),
  fgFte: num(cell('outbound', /^Number of permanent employees/), 'kho TP FTE'),
  inflatePet: bool(cell('bottling', /^Inflate PET bottles$/), 'Inflate PET'),
  outsourceFg: str(cell('outbound', /^Outsource finished goods warehouse$/)),
  mccPartner: mcc === '-' ? null : (mcc as string | null),
};
for (const l of lineNames) if (!opsDecisions.lines.includes(l)) fail(`SKU gán vào dây chuyền ${l} không có trong ô Bottling line`);

const mRows = sheet('R3_Ops_machines');
const tL = table(mRows, /^Loại$/, 'R3_Ops_machines (dây chuyền)', /^Bottling line type$/);
const tM = table(mRows, /^Loại$/, 'R3_Ops_machines (máy trộn)', /^Mixer type$/);
const lines = tL.body.filter((r) => str(r[0]) === 'Bottling line').map((r) => ({
  name: str(r[1]), status: `${bool(r[tL.c(/^Đang dùng/)], 'đang dùng') ? 'Đang dùng' : 'Chưa chọn'} · Select: ${str(r[tL.c(/^Nút Select$/)])}`,
  capacityLph: num(r[tL.c(/^Capacity/)], 'capacity'), operators: num(r[tL.c(/^Number of operators$/)], 'operators'),
  operatorCostPerYear: num(r[tL.c(/^Operator costs per annum$/)], 'operator cost'), flexPerHour: num(r[tL.c(/^Costs flexible labor/)], 'flex'),
  costsPerYear: num(r[tL.c(/^Costs per annum$/)], 'costs/yr'), investment: num(r[tL.c(/^Investment$/)], 'investment'),
  formulaChangeoverH: num(r[tL.c(/^Formula changeover/)], 'formula co'), sizeChangeoverH: num(r[tL.c(/^Size changeover/)], 'size co'),
  tolerances: str(r[tL.c(/^Tolerances$/)]), startupLoss: num(r[tL.c(/^Start up productivity loss$/)], 'start-up'),
  switchFee: str(r[tL.c(/^Phí đổi máy$/)]), description: str(r[tL.c(/^Mô tả/)]),
}));
const mixers = tM.body.filter((r) => str(r[0]) === 'Mixer').map((r) => ({
  name: str(r[1]), status: `${bool(r[tM.c(/^Đang dùng/)], 'đang dùng') ? 'Đang dùng' : 'Chưa chọn'} · Select: ${str(r[tM.c(/^Nút Select$/)])}`,
  batchMinL: num(r[tM.c(/^Technical batch minimum/)], 'batch min'), batchMaxL: num(r[tM.c(/^Maximum lot size/)], 'batch max'),
  costsPerYear: num(r[tM.c(/^Yearly costs$/)], 'mixer yearly'), costPerHour: num(r[tM.c(/^Mixer costs per hour$/)], 'mixer €/h'),
  investment: num(r[tM.c(/^Investment$/)], 'mixer inv'), runHoursPerBatch: num(r[tM.c(/^Run time per batch/)], 'mixer run'),
  cleaningHours: num(r[tM.c(/^Cleaning time/)], 'mixer clean'), switchFee: str(r[tM.c(/^Phí đổi máy$/)]), description: str(r[tM.c(/^Mô tả/)]),
}));
count(lines.length, 4, 'dây chuyền'); count(mixers.length, 3, 'máy trộn');

const toolRows = sheet('R3_Ops_interval_tool');
const toolLine = (str(toolRows[0]?.[0]).match(/dây chuyền ([^;)]+)/) ?? fail('R3_Ops_interval_tool: tiêu đề không ghi dây chuyền'))[1].trim();
const tT = table(toolRows, /^SKU \/ chỉ số$/, 'R3_Ops_interval_tool');
const lab = (re: RegExp) => num(one(tT.body.filter((r) => re.test(str(r[0]))), `R3_Ops_interval_tool ${re}`)[1], String(re));
const toolProducts = tT.body.filter((r) => isSku(r[0])).map((r) => ({ sku: skuOf(r[0]), demand: num(r[tT.c(/^Demand$/)], 'tool demand'), interval: num(r[tT.c(/^Production interval$/)], 'tool interval') }));
count(toolProducts.length, 6, 'R3_Ops_interval_tool SKU');
const toolResult: OfficialR2ToolResult = {
  stockCosts: lab(/^Stock costs$/), startupLoss: lab(/^Start up productivity loss$/), changeoverCosts: lab(/^Changeover costs$/), totalCosts: lab(/^Total costs$/),
  runH: lab(/^Run time/), formulaChangeoverH: lab(/^Changeover time formula/), sizeChangeoverH: lab(/^Changeover time size/), totalH: lab(/^Total time/), utilization: lab(/^Utilization rate/),
};
const tTry = table(sheet('R3_Ops_thu'), /^Màn hình$/, 'R3_Ops_thu');
const tries = tTry.body.map((r) => ({
  screen: str(r[0]), field: str(r[tTry.c(/^Ô$/)]), base: str(r[tTry.c(/^Gốc$/)]), tried: str(r[tTry.c(/^Thử$/)]), seen: str(r[tTry.c(/^Số nào/)]),
  popup: str(r[tTry.c(/^Popup/)]), restored: str(r[tTry.c(/^Đã trả gốc/)]),
}));

// ======================= Supply Chain =======================
const tS = table(sheet('R3_SC_decisions'), /^Màn hình$/, 'R3_SC_decisions');
const scVal = (screen: string, object: RegExp, field: RegExp) =>
  num(one(tS.body.filter((r) => str(r[0]) === screen && object.test(str(r[1])) && field.test(str(r[2]))), `R3_SC_decisions ${screen} / ${object} / ${field}`)[tS.c(/^Giá trị Round 3$/)], `SC ${field}`);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const tI = table(sheet('R3_SC_interval_tool'), /^Lần$/, 'R3_SC_interval_tool');
const skuCols = SKUS.map((k) => [k, tI.c(new RegExp(`^(Interval )?${esc(nameOf(k))}$`))] as const);
const sc: OfficialR3Data['sc'] = {
  components: Object.fromEntries(COMPS.map((c) => { const o = c === 'Pack' ? /^Pack/ : new RegExp(`^${c}$`); return [c, { safetyStockWeeks: scVal('component', o, /^Safety stock/), lotSizeWeeks: scVal('component', o, /^Lot size/) }]; })) as OfficialR3Data['sc']['components'],
  products: bySku((k) => { const o = new RegExp(`^${esc(nameOf(k))}$`); return { productionIntervalDays: scVal('product', o, /^Production interval/), safetyStockWeeks: scVal('product', o, /^Safety stock/) }; }),
  frozenPeriodWeeks: scVal('production', /./, /^Frozen period/),
  intervalTries: tI.body.filter((r) => n(r[0]) !== null).map((r) => ({
    no: num(r[0], 'lần'), line: str(r[tI.c(/^Bottling line$/)]), scenario: str(r[tI.c(/^Ghi chú$/)]),
    intervals: Object.fromEntries(skuCols.map(([k, j]) => [k, num(r[j], `interval ${k}`)])) as Record<SkuKey, number>,
    stockCosts: num(r[tI.c(/^Stock costs/)], 'stock'), startupLoss: num(r[tI.c(/^Start up productivity loss/)], 'start-up'), changeoverCosts: num(r[tI.c(/^Changeover costs/)], 'co cost'),
    totalCosts: num(r[tI.c(/^Total costs/)], 'total'), runH: num(r[tI.c(/^Run time/)], 'run'), formulaChangeoverH: num(r[tI.c(/^Changeover (time )?formula/)], 'formula'),
    sizeChangeoverH: num(r[tI.c(/^Changeover (time )?size/)], 'size'), totalH: num(r[tI.c(/^Total time/)], 'total h'), utilization: num(r[tI.c(/^Utilization/)], 'utilization'),
  })),
};
count(sc.intervalTries.length, 45, 'R3_SC_interval_tool lần chạy');

// ======================= Purchasing =======================
const tP = table(sheet('R3_Pur_decisions'), /^Component$/, 'R3_Pur_decisions');
const contracts: OfficialR3Data['purchasing']['contracts'] = tP.body.filter((r) => isComp(r[0])).map((r) => ({
  component: compOf(r[0]), supplier: str(r[tP.c(/^Supplier$/)]), contractIndex: num(r[tP.c(/^Contract index$/)], 'CI NCC'), quality: str(r[tP.c(/^Quality$/)]),
  leadTimeDays: num(r[tP.c(/^Lead time/)], 'lead time'), certification: bool(r[tP.c(/^Certification$/)], 'certification'), country: str(r[tP.c(/^Country$/)]),
  transport: str(r[tP.c(/^Transport mode$/)]), freeCapacity: num(r[tP.c(/^Free capacity$/)], 'free capacity'), paymentTermWeeks: num(r[tP.c(/^Payment term/)], 'payment'),
  tradeUnit: str(r[tP.c(/^Trade unit$/)]), agreedReliability: num(r[tP.c(/^Agreed delivery reliability/)], 'reliability'), deliveryWindow: str(r[tP.c(/^Delivery window$/)]),
  supplierDevelopment: bool(r[tP.c(/^Supplier development$/)], 'supplier development'), vmi: bool(r[tP.c(/^VMI with suppliers$/)], 'VMI NCC'), dualSource: str(r[tP.c(/^NCC thứ 2/)]),
}));
count(contracts.length, 5, 'R3_Pur_decisions');
const tMk = table(sheet('R3_Pur_market'), /^Component$/, 'R3_Pur_market');
const fee = (v: Cell) => n(v) ?? str(v);
const market: OfficialR3Data['purchasing']['market'] = tMk.body.filter((r) => isComp(r[0])).map((r) => ({
  component: compOf(r[0]), supplier: str(r[1]), current: bool(r[tMk.c(/^đang dùng\?$/)], 'đang dùng'), contractIndex: num(r[tMk.c(/^Contract index/)], 'CI market'),
  quality: str(r[tMk.c(/^Quality$/)]), leadTimeDays: num(r[tMk.c(/^Lead time \(days\)$/)], 'lead time'), transport: str(r[tMk.c(/^Transport mode$/)]),
  paymentTermWeeks: num(r[tMk.c(/^Payment term/)], 'payment'), tradeUnit: str(r[tMk.c(/^Trade unit$/)]), agreedReliability: num(r[tMk.c(/^Agreed delivery reliability/)], 'reliability'),
  deliveryWindow: str(r[tMk.c(/^Delivery window$/)]), certification: bool(r[tMk.c(/^Certification$/)], 'certification'), country: str(r[tMk.c(/^Country$/)]),
  freeCapacity: num(r[tMk.c(/^Free capacity$/)], 'free capacity'), marketShare: num(r[tMk.c(/^popup: Market share/)], 'market share'), startPaymentTerm: str(r[tMk.c(/^popup: Start payment/)]),
  basicContractIndex: num(r[tMk.c(/^popup: Basic contract index$/)], 'basic CI'), costsPerShipment: fee(r[tMk.c(/^popup: Costs per shipment$/)]),
  costPerPallet: fee(r[tMk.c(/^popup: Transport costs per Pallet/)]), costPerFull: fee(r[tMk.c(/^popup: Transport costs per FTL/)]),
  freeCapacityExclTfc: num(r[tMk.c(/^popup: Free capacity \(excluding/)], 'free cap excl'), dualSourceButton: bool(r[tMk.c(/^Có nút Deal dual source/)], 'dual source'),
  note: str(r[tMk.c(/^Khác Round 2\?$/)]),
}));
count(market.length, 22, 'R3_Pur_market');
const PUR_FIELD: Record<string, string> = {
  Quality: 'quality', 'Trade unit': 'tradeUnit', 'Delivery window': 'deliveryWindow', 'Payment term': 'paymentTermWeeks', 'Agreed reliability': 'agreedReliability',
  'Supplier development': 'supplierDevelopment', 'VMI with suppliers': 'vmi', 'Transport mode': 'transport',
};
/** "Payment term=1 (thấp nhất)" → { paymentTermWeeks, 1 }; dòng gốc / tổ hợp → null */
function single(change: string): { field: string | null; value: number | string | null } {
  if (/^gốc/.test(change) || /CỘNG DỒN| \+ /.test(change)) return { field: null, value: null };
  const m = change.match(/^([^=]+)=(.+)$/) ?? fail(`R3_Pur_negotiate: không hiểu "${change}"`);
  const field = PUR_FIELD[m[1].trim()] ?? fail(`R3_Pur_negotiate: ô lạ "${m[1]}"`);
  const v = m[2].replace(/\s*\(.*\)$/, '').trim(), x = n(v);
  return { field, value: x === null ? v : field === 'agreedReliability' ? Number((x / 100).toFixed(4)) : x };
}
const pnRows = sheet('R3_Pur_negotiate');
const pnHead = pnRows.findIndex((r) => str(r[0]) === 'Nguyên liệu');
const tPn = table(pnRows, /^Nguyên liệu$/, 'R3_Pur_negotiate');
const purNegotiate = pnRows.slice(pnHead + 1).filter((r) => isComp(r[0]) && str(r[1])).map((r) => {
  const change = str(r[tPn.c(/^Tổ hợp/)]);
  return { component: compOf(r[0]), supplier: str(r[1]), change, ...single(change), ci: n(r[tPn.c(/^CI sau Calculate$/)]), delta: n(r[tPn.c(/^ΔCI/)]), leadTimeDays: n(r[tPn.c(/^Lead time/)]), note: str(r[tPn.c(/^Ghi chú$/)]) };
});

// ======================= Sales =======================
const tSd = table(sheet('R3_Sales_decisions'), /^Khách$/, 'R3_Sales_decisions');
const salesContracts: OfficialR3Data['sales']['contracts'] = tSd.body.filter((r) => CUSTOMERS.includes(str(r[0]))).map((r) => ({
  customer: str(r[0]), contractIndex: num(r[tSd.c(/^Contract index$/)], 'CI khách'), serviceLevelType: str(r[tSd.c(/^Service level type$/)]),
  serviceLevel: num(r[tSd.c(/^Service level \(%\)$/)], 'SL'), shelfLife: num(r[tSd.c(/^Shelf life/)], 'shelf'), orderDeadline: str(r[tSd.c(/^Order deadline$/)]),
  tradeUnit: str(r[tSd.c(/^Trade unit$/)]), paymentTermWeeks: num(r[tSd.c(/^Payment term/)], 'payment'), promotionalPressure: str(r[tSd.c(/^Promotional pressure$/)]),
  promotionHorizon: str(r[tSd.c(/^Promotion horizon$/)]), vmi: bool(r[tSd.c(/^VMI/)], 'VMI khách'), stores: n(r[tSd.c(/^Number of stores/)]), marketShare: n(r[tSd.c(/^Market share/)]),
  valueForMoney: str(r[tSd.c(/^Value for money$/)]), attainedCiR2: num(r[tSd.c(/^Attained contract index Round 2/)], 'attained CI'), note: str(r[tSd.c(/^Khác Round 2\?$/)]),
}));
count(salesContracts.length, 3, 'R3_Sales_decisions');
const snRows = sheet('R3_Sales_negotiate');
const tSn = table(snRows, /^Khách$/, 'R3_Sales_negotiate');
const salesNegotiate = snRows.slice(snRows.findIndex((r) => str(r[0]) === 'Khách') + 1).filter((r) => CUSTOMERS.includes(str(r[0])) && str(r[1])).map((r) => ({
  customer: str(r[0]), item: str(r[1]), base: val(r[tSn.c(/^Giá trị gốc$/)]), tried: val(r[tSn.c(/^Thử$/)]), ci: n(r[tSn.c(/^CI sau Calculate$/)]),
  delta: n(r[tSn.c(/^Chênh CI/)]), note: str(r[tSn.c(/^Ghi chú$/)]),
}));
for (const cu of CUSTOMERS) one(salesNegotiate.filter((x) => x.customer === cu && x.item === 'gốc'), `R3_Sales_negotiate gốc ${cu}`);
const tO = table(sheet('R3_Sales_ordmgmt'), /^Ô$/, 'R3_Sales_ordmgmt');
const sr = one(tO.body.filter((r) => str(r[0]) === 'Shortage rule'), 'Shortage rule');
const tC = table(sheet('R3_Sales_catmgmt'), /^SKU$/, 'R3_Sales_catmgmt');
const tF = table(sheet('R3_Sales_forecast'), /^SKU$/, 'R3_Sales_forecast');
const tSo = table(sheet('R3_Sales_options'), /^Màn hình$/, 'R3_Sales_options');
const sales: OfficialR3Data['sales'] = {
  contracts: salesContracts, negotiate: salesNegotiate,
  shortageRule: { value: str(sr[tO.c(/^Giá trị$/)]), choices: str(sr[tO.c(/^Lựa chọn/)]).split('/').map((x) => x.trim()).filter(Boolean) },
  catMgmt: tC.body.filter((r) => isSku(r[0])).map((r) => ({ sku: skuOf(r[0]), on: Object.fromEntries(CUSTOMERS.map((cu) => [cu, bool(r[tC.c(new RegExp(`^${cu}$`))], `cat.mgmt ${cu}`)])) })),
  forecasting: tF.body.filter((r) => isSku(r[0])).map((r) => ({ sku: skuOf(r[0]), weeklyDemand: num(r[tF.c(/^Weekly demand$/)], 'weekly demand'), pct: num(r[tF.c(/^Increase or decrease/)], 'forecast %'), forecast: num(r[tF.c(/^Forecast$/)], 'forecast') })),
  options: tSo.body.filter((r) => str(r[1])).map((r) => ({ screen: str(r[0]), field: str(r[1]), choices: str(r[tSo.c(/^Lựa chọn/)]), state: str(r[tSo.c(/^Mở \/ khóa/)]), vsR2: str(r[tSo.c(/^So với Round 2$/)]) })),
};
count(sales.catMgmt.length, 6, 'cat.mgmt'); count(sales.forecasting.length, 6, 'forecasting');

// ======================= Lựa chọn mới: phí và biểu phí đọc từ chữ của file =======================
const tOm = table(sheet('R3_Ops_moi'), /^mục$/, 'R3_Ops_moi');
const opsNew = (re: RegExp) => { const r = one(tOm.body.filter((x) => re.test(str(x[0]))), `R3_Ops_moi ${re}`); return { choice: str(r[tOm.c(/^lựa chọn$/)]), cost: str(r[tOm.c(/^chi phí$/)]), effect: str(r[tOm.c(/^tác dụng$/)]) }; };
const grab = (text: string, re: RegExp, what: string) => num((text.match(re) ?? fail(`${what}: không đọc được từ "${text}"`))[1], what);
const inflate = opsNew(/Inflate PET/), conv = opsNew(/= Conventional$/), auto = opsNew(/= Automated$/), mccN = opsNew(/= MCC$/);
const tariff = (t: string, w: string) => ({ perPalletDay: grab(t, /([\d.]+) mỗi pallet mỗi ngày/, `${w} lưu`), perPalletIn: grab(t, /nhận ([\d.]+) mỗi pallet/, `${w} nhận`), perOrderLineOut: grab(t, /xuất ([\d.]+) mỗi order line/, `${w} xuất`) });
const tPm = table(sheet('R3_Pur_moi'), /^ô \/ tính năng$/, 'R3_Pur_moi');
const purNew = (re: RegExp) => { const r = one(tPm.body.filter((x) => re.test(str(x[0]))), `R3_Pur_moi ${re}`); return { cost: str(r[tPm.c(/^chi phí$/)]), effect: str(r[tPm.c(/^tác dụng/)]) }; };
const sd = purNew(/> Supplier development$/), vs = purNew(/> VMI with suppliers$/), ds = purNew(/^Dual sourcing/);
const vmiRows = sheet('R3_Sales_vmi');
const vmiText = (re: RegExp) => str(one(vmiRows.filter((r) => re.test(str(r[0]))), `R3_Sales_vmi ${re}`)[1]);
const tV = table(vmiRows, /^Khách$/, 'R3_Sales_vmi');
const newOptions: OfficialR3Data['newOptions'] = {
  inflatePet: {
    feePerYear: grab(inflate.cost, /^([\d,]+) mỗi năm/, 'phí Inflate PET'), investment: grab(inflate.cost, /Investment ([\d,]+)/, 'vốn Inflate PET'),
    priceFactor: 1 / grab(inflate.effect, /giá bằng 1\/(\d+)/, 'giá preform'), spaceFactor: 1 / grab(inflate.effect, /chiếm 1\/(\d+) chỗ/, 'chỗ preform'), text: `${inflate.cost} · ${inflate.effect}`,
  },
  outsourceFg: {
    Conventional: { ...tariff(conv.cost, 'Conventional'), perObsoleteLot: grab(conv.effect, /obsolete ([\d.]+) mỗi lô/, 'hủy obsolete') },
    Automated: tariff(auto.cost, 'Automated'),
    MCC: {
      feePerYear: grab(mccN.cost, /^([\d,]+) mỗi năm/, 'phí MCC'), partners: (mccN.choice.match(/With an? [^/]+/g) ?? fail('đối tác MCC')).map((x) => x.trim()),
      maxDistributionSaving: grab(mccN.effect, /giảm tối đa ([\d.]+)%/, 'MCC phân phối') / 100, maxCiIncrease: grab(mccN.effect, /tăng giá tối đa ([\d.]+)%/, 'MCC CI') / 100, text: `${mccN.cost} · ${mccN.effect}`,
    },
  },
  supplierDevelopment: { feePerYear: grab(sd.cost, /^(\d+)\/năm\/NCC/, 'phí supplier development'), text: `${sd.cost} · ${sd.effect}` },
  vmiSupplier: { feePerYear: grab(vs.cost, /^(\d+)\/năm\/NCC/, 'phí VMI NCC'), text: `${vs.cost} · ${vs.effect}` },
  vmiCustomer: {
    feePerYear: grab(vmiText(/^Chi phí$/), /€([\d,]+) mỗi năm/, 'phí VMI khách'), orderDeadline: (vmiText(/^Order deadline$/).match(/thành (\d{2}\.\d{2} pm)/) ?? fail('VMI deadline'))[1],
    tradeUnit: (vmiText(/^Trade unit$/).match(/thành (\w+)/) ?? fail('VMI trade unit'))[1],
    ci: Object.fromEntries(tV.body.filter((r) => CUSTOMERS.includes(str(r[0]))).map((r) => [str(r[0]), { off: num(r[tV.c(/^CI gốc$/)], 'CI gốc'), on: num(r[tV.c(/^CI khi bật VMI$/)], 'CI VMI') }])),
    text: vmiText(/^Chi phí$/),
  },
  dualSourcing: { feePerYear: grab(ds.cost, /^(\d+)\/năm mỗi NCC phụ/, 'phí dual sourcing'), suppliers: market.filter((m) => m.dualSourceButton).map((m) => ({ component: m.component, supplier: m.supplier })) },
};
count(Object.keys(newOptions.vmiCustomer.ci).length, 3, 'VMI khách'); count(newOptions.outsourceFg.MCC.partners.length, 3, 'đối tác MCC');

const newItems: OfficialR3NewItem[] = [
  ...tOm.body.filter((r) => /^Ô MỚI/.test(str(r[0]))).map((r) => ({ dept: 'Ops' as const, item: str(r[0]), where: str(r[1]), detail: str(r[2]), cost: str(r[3]), effect: str(r[4]) })),
  ...tPm.body.filter((r) => /^(Collaboration projects|Dual sourcing)/.test(str(r[0]))).map((r) => ({ dept: 'Purchasing' as const, item: str(r[0]), where: str(r[1]), detail: str(r[2]), cost: str(r[3]), effect: str(r[4]) })),
  ...table(sheet('R3_Sales_moi'), /^mục$/, 'R3_Sales_moi').body.filter((r) => str(r[0])).map((r) => ({ dept: 'Sales' as const, item: str(r[0]), where: str(r[1]), detail: str(r[2]), cost: '', effect: '' })),
];

const out: OfficialR3Data = {
  meta: {
    source: 'data/official/TFC_Official_R3.xlsx', sheets: wb.SheetNames.filter((s) => !/inbox/i.test(s)),
    notes: ['Round 3 chính thức, TRƯỚC khi nộp. Đội đã trả mọi ô thử về như cũ. Lựa chọn mới đã nối vào model 23/12 (src/model/round3.ts).'],
  },
  ops: { cells: opsCells, decisions: opsDecisions, lines, mixers, tool: { line: toolLine, products: toolProducts, result: toolResult }, tries },
  sc, purchasing: { contracts, market, negotiate: purNegotiate }, sales, newOptions, newItems,
};
mkdirSync(resolve('src/data/official'), { recursive: true });
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`✔ build-data-official-r3: ${OUT} — Ops ${opsCells.length} ô, tool ${sc.intervalTries.length} lần, NCC ${market.length}, CI Sales ${salesNegotiate.length} / Pur ${purNegotiate.length} dòng, mục mới ${newItems.length}`);

// ======================= Ghép vào dữ liệu model (official/round0.json) =======================
const MODEL = resolve('src/data/official/round0.json');
const model = JSON.parse(readFileSync(MODEL, 'utf8')) as Round0Data;
const { text: _a, ...inflatePet } = newOptions.inflatePet, { text: _b, ...mccOpt } = newOptions.outsourceFg.MCC;
const horizon: Round3Options['promotionHorizon'] = {};
for (const c of salesContracts) {
  const hs = salesNegotiate.filter((x) => x.customer === c.customer && x.item === 'Promotion horizon');
  count(hs.length, 3, `Promotion horizon ${c.customer}`);
  horizon[c.customer] = { pressure: c.promotionalPressure, ci: Object.fromEntries(hs.map((x) => [str(x.tried), x.ci ?? fail(`horizon ${c.customer} thiếu CI`)])) };
}
// Khuyến mãi × horizon phụ thuộc nhau → ghép đủ 12 cặp / khách từ dòng gốc, dòng đổi một ô và dòng "Tổ hợp" (chỉ tổ hợp đúng hai ô này)
const promotionCi: Round3Options['promotionCi'] = {};
for (const c of salesContracts) {
  const g: Record<string, Record<string, number>> = {};
  const put = (pr: string, hz: string, ci: number | null) => {
    if (ci === null) fail(`${c.customer} ${pr} + ${hz}: thiếu CI`);
    const cu = (g[pr] ??= {})[hz];
    if (cu !== undefined && Math.abs(cu - ci) > 1e-9) fail(`${c.customer} ${pr} + ${hz}: hai số CI ${cu} và ${ci}`);
    g[pr][hz] = ci;
  };
  put(c.promotionalPressure, c.promotionHorizon, c.contractIndex);
  for (const x of salesNegotiate.filter((y) => y.customer === c.customer)) {
    if (x.item === 'Promotional pressure') put(str(x.tried), c.promotionHorizon, x.ci);
    if (x.item === 'Promotion horizon') put(c.promotionalPressure, str(x.tried), x.ci);
    const m = x.item === 'Tổ hợp' ? str(x.tried).match(/^Promotional pressure (\w+) \+ Promotion horizon (\w+)$/) : null;
    if (m) put(m[1], m[2], x.ci);
  }
  count(Object.values(g).flatMap((h) => Object.values(h)).length, 12, `cặp khuyến mãi × horizon ${c.customer}`);
  promotionCi[c.customer] = Object.fromEntries(['None', 'Light', 'Middle', 'Heavy'].map((k) => [k, Object.fromEntries(['Short', 'Middle', 'Long'].map((h) => [h, g[k]?.[h] ?? fail(`${c.customer} ${k} + ${h}: chưa đo`)]))]));
}
model.newOptionsR3 = {
  inflatePet, outsourceFg: { Conventional: newOptions.outsourceFg.Conventional, Automated: newOptions.outsourceFg.Automated, MCC: mccOpt },
  supplierDevelopment: { feePerYear: newOptions.supplierDevelopment.feePerYear },
  vmiSupplier: { feePerYear: newOptions.vmiSupplier.feePerYear, ciDelta: Object.fromEntries(purNegotiate.filter((x) => x.field === 'vmi' && x.delta !== null).map((x) => [x.supplier, x.delta!])) },
  vmiCustomer: { feePerYear: newOptions.vmiCustomer.feePerYear, orderDeadline: newOptions.vmiCustomer.orderDeadline, tradeUnit: newOptions.vmiCustomer.tradeUnit },
  promotionHorizon: horizon,
  promotionCi,
  weeklyDemand: Object.fromEntries(sales.forecasting.map((f) => [f.sku, f.weeklyDemand])) as Record<SkuKey, number>,
};
// Dây chuyền R3 chưa có trong dữ liệu R0 (TopSpeed 2) → thêm để chọn được; dây chuyền cũ giữ nguyên số R0 (đã so: trùng)
const newLines = lines.filter((l) => !model.ops.lines.some((x) => x.name === l.name));
for (const l of newLines) model.ops.lines.push({
  name: l.name, inUse: false, speedLph: l.capacityLph, workersPerShift: l.operators, annualFee: l.costsPerYear, investment: l.investment,
  formulaChangeoverH: l.formulaChangeoverH, sizeChangeoverH: l.sizeChangeoverH, tolerance: l.tolerances as Round0Data['ops']['lines'][number]['tolerance'], startupLoss: l.startupLoss,
});
// Bảng CI của web đo ở R1 / R2 (thưa) → bổ sung mọi mức đội đo dày ở Round 3. CI = CI của bảng tại mức gốc R3 + Δ đo ở R3 (CI cộng dồn [game]).
// Mức đã có thì chỉ so (lệch > 0,0002 → dừng). Chạy lại nhiều lần vẫn ra đúng một bảng.
const T = model.ciTables ?? fail('dữ liệu model thiếu ciTables'), r6 = (x: number) => Math.round(x * 1e6) / 1e6;
const near = (a: number | string, b: number) => typeof a === 'number' && Math.abs(a - b) < 1e-9;
let addedPur = 0, addedCurve = 0, addedSales = 0;
const R3P: NonNullable<typeof T.purchasingR3> = T.purchasingR3 = [];
// ĐƯỜNG GIÁ CHUNG [game]: CI theo reliability cam kết là MỘT đường cho mọi NCC, tính từ sàn = niêm yết − 10 điểm (dưới sàn CI đứng yên; sàn → niêm yết = +0,05).
// Dựng từ NCC đo đủ dày, đòi các NCC đó trùng nhau; rồi dùng cho NCC chỉ đo 1% / 99% / 100%, và đòi khớp MỌI mức đã đo của chúng.
const relRows = (s: string) => purNegotiate.filter((x) => x.supplier === s && x.field === 'agreedReliability' && x.ci !== null).map((x) => ({ v: x.value as number, ci: x.ci! }));
const gocOf = (s: string) => purNegotiate.find((x) => x.supplier === s && /^gốc/.test(x.change))?.ci ?? fail(`R3_Pur_negotiate ${s}: thiếu dòng gốc`);
const rel0Of = (s: string) => contracts.find((x) => x.supplier === s)?.agreedReliability ?? market.find((x) => x.supplier === s)?.agreedReliability ?? fail(`${s}: thiếu reliability gốc R3`);
const listed0 = (s: string) => model.purchasing.market.find((x) => x.supplier === s) ?? fail(`${s}: không có trong thị trường`);
const suppliersR3 = [...new Set(purNegotiate.map((x) => x.supplier))], dense = suppliersR3.filter((s) => relRows(s).length > 8);
const curve = new Map<number, number>();
for (const s of dense) {
  const rs = [...relRows(s), { v: rel0Of(s), ci: gocOf(s) }], floor = rs.find((x) => near(x.v, 0.01))?.ci ?? fail(`${s}: thiếu mức 1%`);
  for (const x of rs) {
    const k = Math.round((x.v - listed0(s).agreedReliability + 0.1) * 1000) / 10, up = r6(x.ci - floor);
    if (x.v > 0.9999 || Math.abs(k - Math.round(k)) > 1e-6) continue;
    if (k <= 0) { if (Math.abs(up) > 1e-9) fail(`${s} ${x.v}: dưới sàn mà CI còn đổi`); continue; }
    const cu = curve.get(k); if (cu !== undefined && Math.abs(cu - up) > 1.5e-4) fail(`${s} ${x.v}: đường giá chung ${cu}, đo ${up}`);
    if (cu === undefined) curve.set(k, up);
  }
}
if (Math.abs((curve.get(10) ?? fail('đường giá chung thiếu mức niêm yết')) - 0.05) > 1e-9) fail('sàn → niêm yết khác 0,05');
for (const s of suppliersR3) {
  const b = T.purchasing.find((x) => x.supplier === s && x.field === 'base') ?? fail(`bảng CI thiếu gốc ${s}`), mk = listed0(s), k0 = model.purchasing.contracts.find((x) => x.supplier === s) ?? mk;
  const at = (v: number) => (near(k0.agreedReliability, v) ? b.ci : (T.purchasing.find((x) => x.supplier === s && x.field === 'agreedReliability' && near(x.value, v)) ?? R3P.find((x) => x.supplier === s && near(x.value, v)))?.ci);
  const at0 = at(rel0Of(s)) ?? fail(`${s}: bảng CI không có mức gốc R3 ${rel0Of(s)}`), rs = relRows(s), floor = r6(at0 + rs.find((x) => near(x.v, 0.01))!.ci - gocOf(s)), vF = r6(mk.agreedReliability - 0.1);
  const put = (v: number, ci: number, law: boolean) => {
    const cu = at(v);
    if (cu !== undefined) { if (Math.abs(cu - ci) > 2e-4) fail(`${s} reliability ${v}: bảng ${cu}, Round 3${law ? ' (đường chung)' : ''} ${ci}`); return; }
    R3P.push({ supplier: s, value: v, ci, ...(law ? { curve: true as const } : {}) });
    if (law) addedCurve++; else addedPur++;
  };
  for (const x of rs) put(x.v, r6(at0 + x.ci - gocOf(s)), false);
  put(vF, floor, true);
  for (const [k, up] of curve) { const v = r6(vF + k / 100); if (v <= 0.99 + 1e-9) put(v, r6(floor + up), true); }
}
for (const c of salesContracts) {
  const k0 = model.sales.contracts.find((x) => x.customer === c.customer)!, sl = (x: { field: string }) => x.field === 'serviceLevel' || x.field === 'serviceLevelLow';
  const at = (v: number) => (near(k0.serviceLevel, v) ? T.salesBase[c.customer] : T.sales.find((x) => x.customer === c.customer && sl(x) && near(x.value, v))?.ci);
  const at0 = at(c.serviceLevel) ?? fail(`${c.customer}: bảng CI không có mức hứa gốc R3 ${c.serviceLevel}`);
  for (const x of salesNegotiate.filter((y) => y.customer === c.customer && y.item === 'Service level (%)' && y.ci !== null)) {
    const v = Number(x.tried), ci = r6(at0 + x.ci! - c.contractIndex), cu = at(v);
    // Dưới 85%: CI chạm sàn 0,1 [game] nên hai lần đo ở hai hợp đồng khác nhau có thể lệch → lấy số thấp hơn (ít bị sàn che hơn)
    if (cu !== undefined && v >= 0.85 - 1e-9) { if (Math.abs(cu - ci) > 2e-4) fail(`${c.customer} hứa ${v}: bảng ${cu}, Round 3 ${ci}`); continue; }
    const low = T.sales.find((y) => y.customer === c.customer && y.field === 'serviceLevelLow' && near(y.value, v));
    if (low) low.ci = Math.min(low.ci, ci);
    else { T.sales.push({ customer: c.customer, field: v >= 0.85 - 1e-9 ? 'serviceLevel' : 'serviceLevelLow', value: v, ci, round: 3 }); addedSales++; }
  }
}
// Mốc mức giao Round 2 thật + bộ đã nộp + bảng độ nhạy mô phỏng (src/model/neoR2.ts)
const kq = JSON.parse(readFileSync(resolve('src/data/official/round2_results.json'), 'utf8')) as OfficialR1Results;
const sens = JSON.parse(readFileSync(resolve('src/data/official/do_nhay_r2.json'), 'utf8')) as SlAnchorR2['sens'];
const cells = kq.customerProducts.filter((x) => x.demandPerWeek > 0).map((x) => ({ customer: x.customer, sku: x.sku, orderLines: x.slOrderLines, pieces: x.slPieces }));
count(cells.length, 15, 'ô khách × SKU Round 2');
// Hàng loại theo quality: TB mọi vòng đã chơi (vòng thử + chính thức). Bỏ Pack / PET của chính thức R2: vòng đó bật kiểm hàng và đổi sang TopSpeed 1 (Narrow)
// cùng lúc nên hàng loại tăng ~2,5 điểm dù quality vẫn High (chưa tách được do cái nào), không phải do quality.
{
  const J = (p: string) => JSON.parse(readFileSync(resolve('src/data', p), 'utf8')), obs: { c: ComponentKey; q: string; rej: number; at: string }[] = [];
  for (const [at, p] of [['chính thức R0', 'official/round0.json'], ['thử R0', 'round0.json']] as const) {
    const x = J(p); for (const r of x.purchasing.results) obs.push({ c: r.component, q: x.purchasing.contracts.find((k: any) => k.component === r.component).quality, rej: r.rejection, at });
  }
  for (const [at, p] of [['chính thức R1', 'official/round1_results.json'], ['chính thức R2', 'official/round2_results.json']] as const) {
    const x = J(p); for (const [c, r] of Object.entries<any>(x.components)) {
      if ((c === 'Pack' || c === 'PET') && x.decisions.ops[`Raw materials inspection: ${r.supplier}`] === true) continue;
      obs.push({ c: c as ComponentKey, q: x.decisions.purchasing[c].Quality, rej: r.rejection, at });
    }
  }
  for (const [at, p] of [['thử R1', 'round1.json'], ['thử R2', 'round2.json']] as const) {
    const x = J(p); for (const [c, r] of Object.entries<any>(x.suppliers)) obs.push({ c: c as ComponentKey, q: x.decisions.purchasing[c].quality, rej: r.rejection, at });
  }
  if (obs.length !== 28 || obs.some((x) => !['High', 'Middle', 'Poor'].includes(x.q) || !(x.rej >= 0 && x.rej < 0.2))) fail(`hàng loại theo quality: đọc ${obs.length} dòng, cần 28`);
  const t: NonNullable<Round0Data['rejectionByQuality']> = {} as never;
  for (const x of obs) { const z = ((t[x.c] ??= {})[x.q as 'High'] ??= { avg: 0, n: 0, rounds: [] }); z.avg += x.rej; z.n++; z.rounds.push(x.at); }
  for (const c of Object.values(t)) for (const z of Object.values(c)) z!.avg = r6(z!.avg / z!.n);
  model.rejectionByQuality = t;
}
// Bộ mốc = quyết định Round 2 ĐÚNG NHƯ ĐÃ NỘP: forecast +5% (nhu cầu thật +6,6 đến +7,2%, bias −1,5 đến −2,1% [game]), không phải 0% của bộ đang nhập Round 3 (ASSUMPTIONS 69.12)
const mocR2 = officialR3StartInputs(model, out, kq), fcR2 = (kq as unknown as OfficialR2Results).forecast;
count(Object.keys(fcR2).length, 6, 'ô forecast Round 2 đã nộp');
for (const [k, f] of Object.entries(fcR2)) mocR2.sales.forecastPct[k as SkuKey] = f.pct;
model.slAnchorR2 = {
  source: 'data/official/TFC_Official_R2_KQ.xlsx (R2_Sales_customer, _customer_product, _product); bảng sens = ƯỚC LƯỢNG, scripts/do-nhay-r2.ts',
  customers: Object.fromEntries(Object.entries(kq.customers).map(([c, x]) => [c, { orderLines: x.slOrderLines, pieces: x.slPieces, orders: x.slOrders }])),
  cells, products: Object.fromEntries(Object.entries(kq.products).map(([k, x]) => [k, { orderLines: x.slOrderLines, pieces: x.slPieces }])) as SlAnchorR2['products'],
  inputs: mocR2, sens,
};
writeFileSync(MODEL, JSON.stringify(model, null, 1) + '\n');
console.log(`  Ghép vào model: lựa chọn R3 + dây chuyền mới ${newLines.map((l) => l.name).join(', ') || 'không'}; bảng CI thêm ${addedPur} mức NCC đo + ${addedCurve} theo đường giá chung, ${addedSales} mức khách`);
