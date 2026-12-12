/**
 * VÒNG CHÍNH THỨC — đọc data/official/TFC_Official_R0.xlsx (tab R0_*, AN_*, dạng màn hình game, đội trích 02/12/2026)
 * và data/official/TFC_Official_R1.xlsx (tab R1_*: quyết định Round 1 + bảng CI Negotiate)
 * → src/data/official/round0.json, CÙNG KIỂU Round0Data với dữ liệu trial để simulate(inputs, data) dùng chung.
 *
 * Nguyên tắc (CLAUDE.md mục 0): mọi số chép từ file; tìm bảng theo tiêu đề / nhãn, không hard-code tọa độ ô;
 * thiếu cột / nhãn lạ (vd dòng Finance mới) → DỪNG, không đoán. KHÔNG đụng dữ liệu trial (data/TFC_Round*.xlsx, src/data/*.json).
 *
 * Ánh xạ khóa nội bộ (model dùng 6 khóa SKU cố định; tên thật nằm ở products[].name, meta.skuNames):
 *   'Orange 1L'  ← Fressie Orange 1 liter          'Orange PET'  ← Fressie Orange PET
 *   'Mango 1L'   ← Fressie Orange/Mango 1 liter    'Mango PET'   ← Fressie Orange/Mango PET
 *   'C-power 1L' ← Fressie Orange/Mango+C 1L       'C-power PET' ← Fressie Orange/C-power PET
 * Công thức (BOM) đọc từ file nên khóa chỉ là nhãn; SKU có Vitamin C nằm ở khóa 'C-power …'.
 *
 * Chạy: npm run data (tự bỏ qua nếu chưa có file).
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type {
  ComponentKey, Round0Data, SkuKey, FinanceLine, Product, Component, SupplierTerms, SupplierResult, SupplierSpec, NegotiationOption,
  Mixer, BottlingLine, CustomerContract, CustomerResult, ProductResult, CustomerProduct, ComponentStock, ProductStock, DailyRow, SalesOption, OfficialCiTables,
} from '../src/data/types';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const SRC0 = resolve('data/official/TFC_Official_R0.xlsx');
const SRC1 = resolve('data/official/TFC_Official_R1.xlsx');
const OUT_DIR = resolve('src/data/official');
const OUT = resolve(OUT_DIR, 'round0.json');
if (!existsSync(SRC0)) { console.log('ℹ build-data-official: chưa có data/official/TFC_Official_R0.xlsx — bỏ qua'); process.exit(0); }

type Cell = string | number | boolean | null;
type Rows = Cell[][];
function fail(msg: string): never { console.error(`\n✖ build-data-official: ${msg}\n`); process.exit(1); }
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();

/** Số kiểu file official: dấu CHẤM thập phân, dấu phẩy ngăn nghìn ("1,875.00"); chuỗi "0.9443" giữ đủ chữ số. KHÔNG dùng parseVN (hiểu "1.026" là 1026). */
function n(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  let s = String(v).trim().replace(/[€\s]/g, '');
  if (s === '-' || s === '') return null;
  const pct = s.endsWith('%');
  if (pct) s = s.slice(0, -1);
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  else if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.'); // ô gõ tay kiểu VN (locale VN của file R1)
  const x = Number(s);
  if (!Number.isFinite(x)) return null;
  return pct ? x / 100 : x;
}
const num = (v: unknown, what: string): number => { const x = n(v); if (x === null) fail(`${what}: "${String(v)}" không phải số`); return x; };

const wb0 = XLSX.readFile(SRC0);
const wb1 = existsSync(SRC1) ? XLSX.readFile(SRC1) : null;
function sheetOf(wb: import('xlsx').WorkBook, name: string): Rows {
  const nm = wb.SheetNames.find((s) => s.normalize('NFC').toLowerCase() === name.toLowerCase());
  if (!nm) fail(`Thiếu tab ${name}. Có: ${wb.SheetNames.join(', ')}`);
  return XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[nm], { header: 1, raw: true, defval: null, blankrows: false });
}
const s0 = (name: string) => sheetOf(wb0, name);
const s1 = (name: string) => (wb1 ? sheetOf(wb1, name) : fail(`thiếu file R1 (cần tab ${name})`));
const has1 = (name: string) => !!wb1 && wb1.SheetNames.some((s) => s.normalize('NFC').toLowerCase() === name.toLowerCase());
/** Round 2 chính thức (trước khi nộp): chỉ lấy bảng CI Negotiate R2 (promotion mở khóa, shelf life thấp) và ô khóa của form Negotiate R2.
 *  Phần còn lại của file R2 đọc ở scripts/build-data-official-r2.ts → src/data/official/round2.json. */
const SRC2 = resolve('data/official/TFC_Official_R2.xlsx');
const wb2 = existsSync(SRC2) ? XLSX.readFile(SRC2) : null;
const has2 = (name: string) => !!wb2 && wb2.SheetNames.some((s) => s.normalize('NFC').toLowerCase() === name.toLowerCase());
const s2 = (name: string) => (wb2 ? sheetOf(wb2, name) : fail(`thiếu file R2 (cần tab ${name})`));

/** Bảng có dòng tiêu đề mà ô đầu khớp `head`: trả về cột + các dòng tới dòng trống / dòng "##". */
function table(rows: Rows, head: RegExp, what: string, from = 0) {
  const i = rows.findIndex((r, k) => k >= from && head.test(str(r[0])));
  if (i < 0) fail(`${what}: không thấy dòng tiêu đề ${head}`);
  const cols = rows[i].map(str);
  const body: Rows = [];
  for (let k = i + 1; k < rows.length; k++) {
    const r = rows[k];
    if (r.every((x) => str(x) === '') || /^##/.test(str(r[0]))) break;
    body.push(r);
  }
  const c = (re: RegExp) => { const j = cols.findIndex((x) => re.test(x)); if (j < 0) fail(`${what}: thiếu cột ${re} (có: ${cols.join(' | ')})`); return j; };
  const cOpt = (re: RegExp) => cols.findIndex((x) => re.test(x));
  return { cols, body, c, cOpt, at: i };
}

// ======================= Khóa SKU / nguyên liệu =======================
const SKU_OF: Record<string, SkuKey> = {
  'Fressie Orange 1 liter': 'Orange 1L',
  'Fressie Orange/Mango 1 liter': 'Mango 1L',
  'Fressie Orange/Mango+C 1L': 'C-power 1L',
  'Fressie Orange PET': 'Orange PET',
  'Fressie Orange/C-power PET': 'C-power PET',
  'Fressie Orange/Mango PET': 'Mango PET',
};
const SKU_ORDER: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const skuOf = (name: unknown): SkuKey => { const k = SKU_OF[str(name)]; if (!k) fail(`SKU lạ "${str(name)}" — cần ánh xạ khóa`); return k; };
const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const compOf = (name: unknown): ComponentKey => {
  const s = str(name);
  if (/^Pack/i.test(s)) return 'Pack';
  if (/^PET$/i.test(s)) return 'PET';
  if (/^Orange$/i.test(s)) return 'Orange';
  if (/^Mango$/i.test(s)) return 'Mango';
  if (/^Vitamin C$/i.test(s)) return 'Vitamin C';
  return fail(`nguyên liệu lạ "${s}"`);
};

// ======================= Sản phẩm & nguyên liệu (R0_San_pham, R0_Nguyen_lieu) =======================
const tProd = table(s0('R0_San_pham'), /^Product$/, 'R0_San_pham');
const tSalesProd = table(s0('R0_Sales_product'), /^Product$/, 'R0_Sales_product');
const demandOf = (sku: SkuKey) => {
  const r = tSalesProd.body.find((x) => SKU_OF[str(x[0])] === sku);
  return r ? num(r[tSalesProd.c(/^Demand per week \(pieces\)/)], `nhu cầu ${sku}`) : fail(`R0_Sales_product thiếu ${sku}`);
};
const bomCol = (c: ComponentKey) => tProd.c(new RegExp(`^BOM \\(per unit\\): ${c === 'Pack' ? 'Pack 1L' : c}$`));
const products: Product[] = tProd.body.map((r) => {
  const key = skuOf(r[0]);
  const bom = Object.fromEntries(COMPS.map((c) => [c, n(r[bomCol(c)]) ?? 0])) as Record<ComponentKey, number>;
  return {
    key, name: str(r[0]),
    packaging: bom.Pack > 0 ? 'Pack' : 'PET',
    litersPerUnit: num(r[tProd.c(/^Liters per pack/)], 'lít/đv'),
    unitsPerCase: num(r[tProd.c(/^Number per outer box/)], 'đv/thùng'),
    unitsPerLayer: num(r[tProd.c(/^Number per pallet layer/)], 'đv/layer'),
    unitsPerPallet: num(r[tProd.c(/^Number per pallet$/)], 'đv/pallet'),
    basePrice: num(r[tProd.c(/^Basic Sales price/)], 'giá cơ bản'),
    bom,
    demandPerWeek: demandOf(key),
  } as Product;
}).sort((a, b) => SKU_ORDER.indexOf(a.key) - SKU_ORDER.indexOf(b.key));
if (products.length !== 6) fail(`đọc được ${products.length} SKU`);
const shelfLives = [...new Set(tProd.body.map((r) => num(r[tProd.c(/^Shelf life in weeks/)], 'hạn dùng SKU')))];
if (shelfLives.length !== 1) fail(`hạn dùng SKU khác nhau (${shelfLives.join(', ')}) — model hiện dùng 1 số chung`);

const nlRows = s0('R0_Nguyen_lieu');
const tNl = table(nlRows, /^Component$/, 'R0_Nguyen_lieu');
const tUnits = table(nlRows, /^Item$/, 'R0_Nguyen_lieu (bảng 2)');
const unitVal = (re: RegExp) => { const r = tUnits.body.find((x) => re.test(str(x[0]))); return r ? num(r[1], str(r[0])) : fail(`R0_Nguyen_lieu thiếu ${re}`); };
const liquidUnits = { drum: unitVal(/drum/i), ibc: unitVal(/IBC/i), tank: unitVal(/tank/i) };
const palletsPerFtl = unitVal(/Pallets per FTL/i);
const components: Component[] = tNl.body.map((r) => {
  const key = compOf(r[0]);
  const liquid = key === 'Orange' || key === 'Mango' || key === 'Vitamin C';
  const pal = n(r[tNl.c(/^Pallet content/)]), lay = n(r[tNl.c(/^Pallet layer content/)]);
  return {
    key, name: str(r[0]), unit: liquid ? 'lít' : 'cái',
    basePrice: num(r[tNl.c(/^Basic price/)], `giá NL ${key}`),
    spec: liquid ? `Drum ${liquidUnits.drum} L, IBC ${liquidUnits.ibc} L, tank ${liquidUnits.tank} L` : [lay ? `${lay} cái/layer` : null, pal ? `${pal} cái/pallet` : null].filter(Boolean).join(', '),
    unitsPerPallet: liquid ? null : pal,
    unitsPerLayer: liquid ? null : lay,
    liquidUnits: liquid ? liquidUnits : null,
    shelfLifeWeeks: n(r[tNl.c(/^Shelf life/)]),
  };
}).sort((a, b) => COMPS.indexOf(a.key) - COMPS.indexOf(b.key));
if (components.length !== 5) fail(`đọc được ${components.length} nguyên liệu`);

// ======================= Purchasing =======================
const tMarket = table(s0('R0_Pur_market'), /^Component$/, 'R0_Pur_market');
const mc = (re: RegExp) => tMarket.c(re);
const splitModes = (v: Cell) => str(v).split('/').map((x) => x.trim()).filter(Boolean);
const perMode = (modes: string[], v: Cell, what: string): Record<string, number> => {
  const parts = str(v).split('/').map((x) => x.trim());
  if (parts.length !== modes.length) fail(`${what}: "${str(v)}" không khớp ${modes.length} phương tiện`);
  return Object.fromEntries(modes.map((m, i) => [m, num(parts[i], what)]));
};
const market: SupplierTerms[] = [];
const specs: SupplierSpec[] = [];
for (const r of tMarket.body) {
  const component = compOf(r[0]);
  const supplier = str(r[1]);
  const inUse = /^Yes/i.test(str(r[mc(/^Đang dùng/)]));
  const modeTxt = str(r[mc(/^💡 Mode of transport/)]) || str(r[mc(/^Offer: Transport mode/)]);
  const modes = splitModes(modeTxt);
  const certified = /^Yes/i.test(str(r[mc(/^💡 Certification/)]));
  market.push({
    component, supplier, inUse,
    contractIndex: num(r[mc(/^Offer: Contract index/)], `CI ${supplier}`),
    quality: str(r[mc(/^Offer: Quality/)]) as SupplierTerms['quality'],
    leadTimeDays: num(r[mc(/^Offer: Lead time/)], `lead time ${supplier}`),
    certified, country: str(r[mc(/^Offer: Country/)]),
    transport: str(r[mc(/^Offer: Transport mode/)]),
    freeCapacity: num(r[mc(/^Offer: Free capacity/)], `free cap ${supplier}`),
    paymentTermWeeks: num(r[mc(/^Offer: Payment term/)], `payment ${supplier}`),
    tradeUnit: str(r[mc(/^Offer: Trade unit/)]),
    agreedReliability: num(r[mc(/^Offer: Agreed delivery reliability/)], `rel ${supplier}`) / 100,
    deliveryWindow: str(r[mc(/^Offer: Delivery window/)]),
  });
  specs.push({
    component, supplier, inUse,
    basicContractIndex: num(r[mc(/^💡 Basic contract index/)], `basic CI ${supplier}`),
    marketContractIndex: num(r[mc(/^Offer: Contract index/)], `CI ${supplier}`),
    basePrice: components.find((c) => c.key === component)!.basePrice, // game không ghi giá theo NCC: giá NL cơ bản (My Company > Information)
    transportModes: modes,
    leadTimeDays: perMode(modes, r[mc(/^💡 Lead time/)], `lead time 💡 ${supplier}`),
    costPerShipment: perMode(modes, r[mc(/^💡 Costs per shipment/)], `phí chuyến ${supplier}`),
    costPerSmallUnit: perMode(modes, r[mc(/^💡 Transport costs per Pallet/)], `phí pallet ${supplier}`),
    costPerFull: perMode(modes, r[mc(/^💡 Transport costs per FTL/)], `phí FTL ${supplier}`),
    freeCapacityExclTfc: num(r[mc(/^💡 Free capacity \(excluding/)], `free excl ${supplier}`),
    freeCapacityInclTfc: num(r[mc(/^💡 Free capacity \(including/)], `free incl ${supplier}`),
    startPaymentTerm: str(r[mc(/^💡 Start payment term/)]),
    worldShare: num(r[mc(/^💡 Market share world/)], `share ${supplier}`),
    certified,
  });
}
if (market.length !== 22) fail(`thị trường NCC: đọc ${market.length} dòng (README ghi 22)`);

// Hợp đồng R0 (R0_Pur_decisions: legend | ô | giá trị | chữ hiển thị)
const decRows = s0('R0_Pur_decisions');
const decVal = (comp: string, label: RegExp, col = 2) => {
  const r = decRows.find((x) => str(x[0]) === comp && label.test(str(x[1])));
  return r ? (str(r[col]) === '' ? str(r[3]) : r[col]) : fail(`R0_Pur_decisions thiếu ${comp} / ${label}`);
};
const contracts: SupplierTerms[] = COMPS.map((c) => {
  const legend = c; // legend trên màn hình agreements: Pack, PET, Orange, Mango, Vitamin C
  const supplier = str(decVal(legend, /^\(tên\)/, 3));
  const m = market.find((x) => x.supplier === supplier) ?? fail(`hợp đồng ${c}: NCC ${supplier} không có trong thị trường`);
  return {
    component: c, supplier, inUse: true,
    contractIndex: num(decVal(legend, /^Contract index/, 3), `CI ${supplier}`),
    quality: str(decVal(legend, /^Quality/)) as SupplierTerms['quality'],
    leadTimeDays: num(decVal(legend, /^Lead time/, 3), `lead time ${supplier}`),
    certified: m.certified,
    country: str(decVal(legend, /^Country/, 3)),
    transport: str(decVal(legend, /^Transport mode/)),
    freeCapacity: num(decVal(legend, /^Free capacity/, 3), `free ${supplier}`),
    paymentTermWeeks: num(decVal(legend, /^Payment term/), `payment ${supplier}`),
    tradeUnit: str(decVal(legend, /^Trade unit/)),
    agreedReliability: num(decVal(legend, /^Agreed delivery reliability/), `rel ${supplier}`) / 100,
    deliveryWindow: str(decVal(legend, /^Delivery window/)),
  };
});

// Kết quả NCC R0 (R0_Pur_supplier: dòng NCC cấp 1 + dòng nguyên liệu cấp 2)
const tSup = table(s0('R0_Pur_supplier'), /^Supplier\/Component$/, 'R0_Pur_supplier');
const results: SupplierResult[] = [];
for (let i = 0; i < tSup.body.length; i++) {
  const r = tSup.body[i];
  if (num(r[tSup.c(/^Cấp$/)], 'cấp') !== 1) continue;
  const sub = tSup.body[i + 1];
  const supplier = str(r[0]);
  const component = compOf(sub[0]);
  results.push({
    supplier, component,
    reliability: num(r[tSup.c(/^Delivery reliability/)], `rel ${supplier}`),
    rejection: num(r[tSup.c(/^Rejection/)], `rej ${supplier}`),
    purchaseValue: num(r[tSup.c(/^Purchase value/)], `PV ${supplier}`),
    transportCost: num(r[tSup.c(/^Transport costs/)], `TC ${supplier}`),
    demandPerWeek: num(sub[tSup.c(/^Demand per week/)], `demand ${supplier}`),
    pricePaid: num(sub[tSup.c(/^Purchase price/)], `price ${supplier}`),
    orderSize: num(sub[tSup.c(/^Order size/)], `order size ${supplier}`),
    deliveriesCol: n(r[tSup.c(/^Deliveries/)]),
    orderLinesCol: n(r[tSup.c(/^Order lines/)]),
    purchasedInRound: n(sub[tSup.c(/^Amount purchased/)]),
  });
}
if (results.length !== 5) fail(`R0_Pur_supplier: ${results.length} NCC`);

const tPo = table(s0('R0_Pur_options'), /^Màn hình$/, 'R0_Pur_options');
const negotiation: NegotiationOption[] = COMPS.map((c) => {
  const rowsC = tPo.body.filter((r) => str(r[tPo.c(/^Nhóm/)]) === c);
  const field = (re: RegExp) => rowsC.find((r) => re.test(str(r[tPo.c(/^Ô/)])));
  const choices = (re: RegExp) => str(field(re)?.[tPo.c(/^Lựa chọn/)]).split('|').map((x) => x.trim()).filter(Boolean);
  const range = (re: RegExp) => { const r = field(re); return r ? `${str(r[tPo.c(/^Min/)])} – ${str(r[tPo.c(/^Max/)])}` : 'thiếu dữ liệu'; };
  const cur = contracts.find((x) => x.component === c)!;
  const tr = field(/^Transport mode/);
  return {
    component: c, tradeUnits: choices(/^Trade unit/), qualities: choices(/^Quality/), deliveryWindows: choices(/^Delivery window/),
    paymentTerm: `Nhập số ${range(/^Payment term/)} tuần`, reliability: `Nhập số ${range(/^Agreed delivery reliability/)} %`,
    transport: tr ? `Chọn: ${choices(/^Transport mode/).join(' / ')}` : `Cố định theo NCC (${cur.transport})`,
  };
});
const contractTransportChoice = Object.fromEntries(COMPS.map((c) => {
  const s = specs.find((x) => x.supplier === contracts.find((k) => k.component === c)!.supplier)!;
  return [c, s.transportModes.join(' / ')];
})) as Record<string, string | null>;

// ======================= Finance (R0_Finance, cột Cấp) =======================
const tFin = table(s0('R0_Finance'), /^Round$/, 'R0_Finance');
const finRows = tFin.body.map((r) => ({ label: str(r[0]), v: num(r[1], `Finance ${str(r[0])}`), lv: num(r[tFin.c(/^Cấp$/)], 'cấp') }));
const finTop = (re: RegExp) => finRows.find((x) => re.test(x.label))?.v ?? fail(`Finance thiếu ${re}`);
const supplierComp = (s: string) => contracts.find((k) => k.supplier === s)?.component ?? null;
const PROD_LABEL: Record<string, string> = {
  'Bottling lines fixed costs': 'Bottling line fixed costs',
  'Permanent employees': 'Permanent employees (bottling)',
  'Flexible manpower': 'Flexible manpower (bottling)',
  'Outsourcing': 'Outsourcing (bottling)',
  'Mixer fixed costs': 'Mixer fixed costs',
  'Mixer variable costs': 'Mixer variable costs',
};
const lines: FinanceLine[] = [];
const path: string[] = [];
for (const r of finRows) {
  path[r.lv - 1] = r.label; path.length = r.lv;
  const parentOf = (k: number) => path[r.lv - 1 - k] ?? '';
  const p1 = parentOf(1), p2 = parentOf(2);
  const add = (group: string, label: string, note: string | null = null) => lines.push({ group, label, value: r.v, note });
  if (r.lv === 3 && p1 === 'Contracted sales revenue') add('Doanh thu', `Contracted sales – ${r.label}`);
  else if (r.lv === 4 && p1 === 'Service level' && p2 === 'Bonus or penalties') add('Doanh thu', `Penalty service level – ${r.label}`, r.v > 0 ? 'Game ghi dương = thưởng' : null);
  else if (r.lv === 4 && p1 === 'Purchase value') { const c = supplierComp(r.label); if (!c) fail(`Finance: NCC ${r.label} không có trong hợp đồng`); add('COGS – mua NL', `${r.label} (${c})`); }
  else if (r.lv === 4 && p1 === 'Production costs') { const l = PROD_LABEL[r.label]; if (!l) fail(`Finance: dòng Production costs mới "${r.label}" — cần ánh xạ`); add('COGS – sản xuất', l); }
  else if (r.lv === 3 && p1 === 'Overhead costs') add('Indirect – overhead', r.label);
  else if (r.lv === 4 && p1 === 'Interest on stock value') add('Indirect – tồn kho', r.label === 'Interest components' ? 'Interest on components' : r.label === 'Interest products' ? 'Interest on products' : fail(`Finance: dòng lãi tồn kho lạ "${r.label}"`));
  else if (r.lv === 4 && p1 === 'Space') {
    add('Indirect – kho', r.label);
    // Game không in dòng tank yard khi = 0 (Ops > warehousing: Outsourcing tank yard 0 tank-days/tuần). Model cần dòng để tính khi đổi sang Tank.
    if (/^Overflow raw/i.test(r.label)) lines.push({ group: 'Indirect – kho', label: 'Outsourcing tank yard', value: 0, note: 'Finance R0 không có dòng này; Ops > warehousing R0: Outsourcing tank yard = 0 tank-days/tuần' });
  }
  else if (r.lv === 4 && p1 === 'Costs of scrap') { /* không có cấp 5 */ }
  else if (r.lv === 4 && p1 === 'Risk') add('Indirect – rủi ro', r.label);
  else if (r.lv === 4 && (p1 === 'Inbound handling' || p1 === 'Outbound handling')) add('Indirect – handling', r.label);
  else if (r.lv === 4 && (p1 === 'Inbound' || p1 === 'Outbound') && p2 === 'Administration costs') add('Indirect – admin', r.label);
  else if (r.lv === 2 && (r.label === 'Distribution costs' || r.label === 'Interest')) add('Indirect', r.label);
  else if (r.lv === 2 && path[0] === 'Investment') add('Investment', r.label);
  else if (r.lv === 4 || (r.lv === 3 && !['Contracted sales revenue', 'Service level', 'Purchase value', 'Production costs', 'Overhead costs', 'Interest on stock value', 'Space', 'Risk', 'Inbound handling', 'Outbound handling', 'Inbound', 'Outbound', 'Cost of goods sold'].includes(r.label) && !['Bonus or penalties', 'Cost of goods sold', 'Overhead costs', 'Stock costs', 'Handling costs', 'Administration costs'].includes(p1))) {
    fail(`Finance: dòng lạ "${r.label}" (cấp ${r.lv}, cha "${p1}") — cần ánh xạ, không đoán`);
  }
}
const sumG = (re: RegExp) => lines.filter((l) => re.test(l.group)).reduce((s, l) => s + l.value, 0);
const totals = {
  roi: finTop(/^Operating profit$/) / finTop(/^Investment$/),
  realizedRevenue: finTop(/^Realized revenue$/),
  purchaseValue: finTop(/^Purchase value$/),
  productionCosts: finTop(/^Production costs$/),
  cogs: finTop(/^Cost of goods sold$/),
  grossMargin: finTop(/^Gross margin$/),
  indirectCost: finTop(/^Indirect cost$/),
  operatingProfit: finTop(/^Operating profit$/),
  investment: finTop(/^Investment$/),
};
// Đối chiếu (luật 4): game làm tròn từng dòng → tổng dòng con lệch ±1 € với dòng tổng game in
const finChecks = [
  ['Realized revenue', sumG(/^Doanh thu/), totals.realizedRevenue],
  ['Purchase value', sumG(/mua NL/), totals.purchaseValue],
  ['Production costs', sumG(/sản xuất/), totals.productionCosts],
  ['Indirect cost', sumG(/^Indirect/), totals.indirectCost],
  ['Investment', sumG(/^Investment/), totals.investment],
] as const;
for (const [k, a, b] of finChecks) if (Math.abs(a - b) > 2) fail(`Finance: tổng dòng con ${k} = ${a} lệch game ${b} quá 2 €`);
const roiPrinted = finTop(/^ROI$/);

// ======================= Operations =======================
const opsDec = s0('R0_Ops_decisions');
const od = (legend: RegExp, label: RegExp, col = 2) => { const r = opsDec.find((x) => legend.test(str(x[0])) && label.test(str(x[1]))); return r ? r[col] : fail(`R0_Ops_decisions thiếu ${legend} / ${label}`); };
const insp = Object.fromEntries(COMPS.map((c) => {
  const sup = contracts.find((k) => k.component === c)!.supplier;
  const r = opsDec.find((x) => /^Per supplier/.test(str(x[0])) && str(x[1]) === sup) ?? fail(`RM inspection: thiếu ${sup}`);
  return [c, /\[x\]|true/i.test(str(r[2]) + str(r[3]))];
})) as Record<ComponentKey, boolean>;
const mixerInUse = str((opsDec.find((x) => /^Mixers available/.test(str(x[0])) && str(x[1]) !== '') ?? fail('thiếu máy trộn'))[1]);
const pmTxt = str(od(/^General settings/, /^Preventive maintenance/));
const PM: Record<string, 'None' | 'Minimal' | 'Extensive'> = { 'none': 'None', 'a little': 'Minimal', 'a lot': 'Extensive' };
const opsDecisions = {
  rmInspection: insp,
  rmPalletLocations: num(od(/^Raw materials warehouse/, /pallet locations/i), 'RM pallet'),
  rmFte: num(od(/^Raw materials warehouse/, /FTE/), 'RM FTE'),
  intakeDays: num(od(/^Raw materials warehouse/, /Intake/), 'intake'),
  mixer: mixerInUse,
  preventiveMaintenance: PM[pmTxt.toLowerCase()] ?? fail(`PM lạ "${pmTxt}"`),
  breakdownTraining: /yes/i.test(str(od(/^General settings/, /training/i))),
  bottlingLine: str(od(/^Line settings/, /^Bottling line/, 3)),
  shifts: num(od(/^Line settings/, /shifts/), 'shifts'),
  smed: /\[x\]/i.test(str(od(/^Line settings/, /SMED/))),
  increaseSpeed: /\[x\]/i.test(str(od(/^Line settings/, /speed/i))),
  fgPalletLocations: num(od(/^Finished goods warehouse/, /pallet locations/i), 'FG pallet'),
  fgFte: num(od(/^Finished goods warehouse/, /FTE/), 'FG FTE'),
};

const tWh = table(s0('R0_Ops_warehousing'), /^Inbound\/Outbound$/, 'R0_Ops_warehousing');
const whRow = (re: RegExp) => tWh.body.find((r) => re.test(str(r[0]))) ?? fail(`warehousing thiếu ${re}`);
const whOf = (re: RegExp) => {
  const r = whRow(re);
  return {
    capacity: num(r[tWh.c(/^Capacity/)], 'cap'), usage: num(r[tWh.c(/^Usage/)], 'usage'), utilization: num(r[tWh.c(/^Cube/)], 'cube'),
    overflow: num(r[tWh.c(/^Overflow/)], 'overflow'), orderLinesPerWeek: num(r[tWh.c(/^Order lines/)], 'OL'), palletsPerWeek: num(r[tWh.c(/^Pallets\/tanks/)], 'pallets'),
    hoursPerWeek: num(r[tWh.c(/^Hours per week/)], 'hours'), flexFte: num(r[tWh.c(/^Flexible manpower/)], 'flex'),
  };
};
const tankRow = whRow(/^Outsourcing tank yard/);
const tAnWh = table(s0('AN_Warehouse_Salesarea'), /^Round$/, 'AN_Warehouse_Salesarea');
const anTank = tAnWh.body.find((r) => num(r[0], 'round') === 0 && /^Tank yard/i.test(str(r[1])));
const tMb = table(s0('R0_Ops_mixing_bottling'), /^Line$/, 'R0_Ops_mixing_bottling');
const L = tMb.body[0];
const tMix = table(s0('R0_Ops_mixing_bottling'), /^Mixer$/, 'R0_Ops_mixing_bottling (máy trộn)');
const tAnLine = table(s0('AN_Bottling_line'), /^Round$/, 'AN_Bottling_line');
const anLine0 = tAnLine.body.find((r) => num(r[0], 'round') === 0) ?? fail('AN_Bottling_line thiếu round 0');
const opsResults = {
  rm: whOf(/^Raw materials warehouse/),
  tankYard: {
    tankDaysPerWeek: num(tankRow[tWh.c(/tank-days/)], 'tank-days'),
    capacity: anTank ? n(anTank[tAnWh.c(/^Capacity/)]) : null,
    usage: anTank ? n(anTank[tAnWh.c(/^Usage/)]) : null,
    tanksPerWeek: anTank ? n(anTank[tAnWh.c(/^Pallets\/Tanks/)]) : null,
    usageNoteTab5: null,
  },
  fg: whOf(/^Finished goods warehouse/),
  line: {
    name: str(L[0]),
    run: num(L[tMb.c(/^Run time \(hours/)], 'run'), changeover: num(L[tMb.c(/^Changeover time \(hours/)], 'co'),
    breakdown: num(L[tMb.c(/^Breakdown time \(hours/)], 'bd'), unused: num(L[tMb.c(/^Unused capacity \(hours/)], 'unused'),
    overtime: num(L[tMb.c(/^Overtime \(hours/)], 'ot'), planAdherence: num(L[tMb.c(/plan adherence/i)], 'adh'),
    startupLossEur: num(L[tMb.c(/^Start up/)], 'startup'),
    outsourcedH: num(anLine0[tAnLine.c(/^Outsourced \(hours/)], 'outsourced'), // chỉ có ở Analysis > Bottling line
  },
  mixer: { name: str(tMix.body[0][0]), cleaningShare: num(tMix.body[0][1], 'cleaning'), avgLotL: num(tMix.body[0][2], 'lot') },
};

const tMach = table(s0('R0_Ops_machines'), /^Loại máy$/, 'R0_Ops_machines');
const mcol = (re: RegExp) => tMach.c(re);
const mixers: Mixer[] = tMach.body.filter((r) => /^Mixer$/.test(str(r[0]))).map((r) => ({
  name: str(r[1]), inUse: /Đang dùng/.test(str(r[2])),
  minBatchL: num(r[mcol(/^Technical batch minimum/)], 'min batch'), maxBatchL: num(r[mcol(/^Maximum lot size/)], 'max lot'),
  annualFee: num(r[mcol(/^Yearly costs/)], 'yearly'), costPerRunHour: num(r[mcol(/^Mixer costs per hour/)], '€/h'),
  investment: num(r[mcol(/^Investment/)], 'inv'), mixHoursPerBatch: num(r[mcol(/^Run time per batch/)], 'mix h'), cleanHours: num(r[mcol(/^Cleaning time/)], 'clean h'),
}));
const linesM: BottlingLine[] = tMach.body.filter((r) => /^Bottling line$/.test(str(r[0]))).map((r) => ({
  name: str(r[1]), inUse: /Đang dùng/.test(str(r[2])),
  speedLph: num(r[mcol(/^Capacity \(liters per hour/)], 'speed'), workersPerShift: num(r[mcol(/^Number of operators/)], 'operators'),
  annualFee: num(r[mcol(/^Costs per annum/)], 'line fee'), investment: num(r[mcol(/^Investment/)], 'line inv'),
  formulaChangeoverH: num(r[mcol(/^Formula changeover/)], 'formula co'), sizeChangeoverH: num(r[mcol(/^Size changeover/)], 'size co'),
  tolerance: str(r[mcol(/^Tolerances/)]), startupLoss: num(r[mcol(/^Start up productivity loss/)], 'startup loss'),
}));
if (!mixers.some((m) => m.inUse && m.name === opsDecisions.mixer)) fail('máy trộn đang dùng không có trong bảng máy');
if (!linesM.some((l) => l.inUse && l.name === opsDecisions.bottlingLine)) fail('dây chuyền đang dùng không có trong bảng máy');

// Định mức Info Center (nguyên văn tiếng Anh, chỉ để hiển thị)
const info = s0('R0_InfoCenter');
const norms: { area: string; task: string; norm: string }[] = [];
for (const r of s0('R0_Luat_moi')) {
  const ch = str(r[1]);
  if (/Roles > Operations|Finance > Profit\/Loss|Inbox|KPIs/.test(ch) && str(r[2])) norms.push({ area: ch, task: `#${str(r[0])}`, norm: str(r[2]) });
}

// ======================= Sales =======================
const salesDec = s0('R0_Sales_decisions');
const sd = (legend: string, label: RegExp) => { const r = salesDec.find((x) => str(x[0]) === legend && label.test(str(x[1]))); return r ?? fail(`R0_Sales_decisions thiếu ${legend} / ${label}`); };
const tCust = table(s0('R0_Sales_customer'), /^Customer$/, 'R0_Sales_customer');
const CUSTOMERS = tCust.body.map((r) => str(r[0]));
if (CUSTOMERS.length !== 3) fail(`đọc được ${CUSTOMERS.length} khách`);
const ghi = s0('GHI_CHU_i');
const bulb = (customer: string) => {
  const r = ghi.find((x) => /^Sales > customer$/.test(str(x[0])) && str(x[1]) === customer) ?? fail(`GHI_CHU_i thiếu bóng đèn khách ${customer}`);
  const t = str(r[2]);
  const m = (re: RegExp) => (t.match(re) ?? fail(`bóng đèn ${customer}: thiếu ${re}`))[1];
  return { stores: num(m(/Number of stores [^0-9]*(\d[\d,]*)/), 'stores'), vfm: /^yes$/i.test(m(/Value for money (\w+)/)), share: num(m(/Market share [^0-9]*([\d.]+%)/), 'share') };
};
/** "17.00 pm" → "17.00" (model so giờ dạng HH.MM; chữ gốc giữ ở choicesText) */
const hhmm = (v: unknown) => { const m = str(v).match(/(\d{1,2})[.:](\d{2})/); return m ? `${m[1].padStart(2, '0')}.${m[2]}` : str(v); };
const catRows = salesDec.filter((x) => /^Category management$/.test(str(x[0])) && SKU_OF[str(x[1])]);
const skusOf = (ci: number) => {
  const on = catRows.filter((r) => /true|\[x\]/i.test(str(r[2]).split('||')[ci] ?? '')).map((r) => skuOf(r[1]));
  return on.length === 6 ? 'Cả 6 SKU' : `${on.length} SKU: ${on.join(', ')}`;
};
const salesContracts: CustomerContract[] = CUSTOMERS.map((cu, i) => {
  const b = bulb(cu);
  return {
    customer: cu, stores: b.stores, marketShare: b.share, valueForMoney: b.vfm,
    contractIndex: num(sd(cu, /^Contract index/)[3], `CI ${cu}`),
    serviceLevelType: str(sd(cu, /^Service level type/)[2]),
    serviceLevel: num(sd(cu, /^Service level \(%\)/)[2], `SL ${cu}`) / 100,
    shelfLife: num(sd(cu, /^Shelf life/)[2], `shelf ${cu}`) / 100,
    orderDeadline: hhmm(sd(cu, /^Order deadline/)[2]),
    tradeUnit: str(sd(cu, /^Trade unit/)[2]),
    paymentTermWeeks: num(sd(cu, /^Payment term/)[2], `payment ${cu}`),
    promotionalPressure: str(sd(cu, /^Promotional pressure/)[2]),
    promotionHorizon: str(sd(cu, /^Promotion horizon/)[2]),
    skus: skusOf(i),
  };
});
const customerResults: CustomerResult[] = tCust.body.map((r) => ({
  customer: str(r[0]),
  attainedContractIndex: num(r[tCust.c(/^Attained contract index/)], 'aCI'),
  slPieces: num(r[tCust.c(/^Service level \(pieces/)], 'SLp'), slOrderLines: num(r[tCust.c(/^Service level \(order lines/)], 'SLol'), slOrders: num(r[tCust.c(/^Service level \(orders/)], 'SLo'),
  osa: num(r[tCust.c(/^OSA/)], 'OSA'), revenue: num(r[tCust.c(/^Revenue/)], 'rev'), grossMarginPerWeek: num(r[tCust.c(/^Gross margin per week/)], 'GM'),
  shipmentsPerWeek: num(r[tCust.c(/^Shipments per week/)], 'ship'), orderLinesPerWeek: num(r[tCust.c(/^Order lines per week/)], 'OL'), palletsPerWeek: num(r[tCust.c(/^Pallets per week/)], 'pal'),
  daysInWarehouse: num(r[tCust.c(/^Days in warehouse/)], 'days'), attainedShelfLife: num(r[tCust.c(/^Attained shelf life/)], 'shelf'), distributionCost: num(r[tCust.c(/^Distribution costs/)], 'dist'),
}));
const productResults: ProductResult[] = tSalesProd.body.filter((r) => SKU_OF[str(r[0])]).map((r) => ({
  sku: skuOf(r[0]),
  demandPerWeek: num(r[tSalesProd.c(/^Demand per week \(pieces/)], 'demand'), demandValuePerWeek: num(r[tSalesProd.c(/^Demand value per week/)], 'dv'),
  avgPrice: num(r[tSalesProd.c(/^Unit price/)], 'price'), gmPerUnit: num(r[tSalesProd.c(/^Gross margin per piece/)], 'gm'),
  slPieces: num(r[tSalesProd.c(/^Service level \(pieces/)], 'SLp'), slOrderLines: num(r[tSalesProd.c(/^Service level \(order lines/)], 'SLol'),
  osa: num(r[tSalesProd.c(/^OSA/)], 'osa'), orderLinesPerWeek: num(r[tSalesProd.c(/^Order lines per week/)], 'OL'),
  obsolete: num(r[tSalesProd.c(/^Obsoletes \(%\)/)], 'obs'), obsoletePerWeekEur: num(r[tSalesProd.c(/^Obsoletes value per week/)], 'obs €'),
}));
const tCp = table(s0('R0_Sales_customer_product'), /^$/, 'R0_Sales_customer_product', 1);
const cpCol = (re: RegExp) => tCp.c(re);
const customerProduct: CustomerProduct[] = [];
let curCust = '';
for (const r of tCp.body) {
  const lv = num(r[cpCol(/^Cấp$/)], 'cấp');
  if (lv === 1) { curCust = str(r[0]); continue; }
  customerProduct.push({
    customer: curCust, sku: skuOf(r[0]),
    demandPerWeek: num(r[cpCol(/^Demand per week \(pieces/)], 'demand'), price: num(r[cpCol(/^Sales price/)], 'price'),
    attainedShelfLife: num(r[cpCol(/^Attained shelf life/)], 'shelf'), slPieces: num(r[cpCol(/^Service level \(pieces/)], 'SLp'),
    slOrderLines: num(r[cpCol(/^Service level \(order lines/)], 'SLol'), osa: num(r[cpCol(/^OSA/)], 'osa'),
    promoUplift: num(r[cpCol(/^Additional sales as a result of promotions/)], 'promo'),
  });
}

// Lựa chọn hợp đồng (R0_Sales_options) + % bán thêm theo promotion (Info Center, nguyên văn)
const tSo = table(s0('R0_Sales_options'), /^Màn hình$/, 'R0_Sales_options');
const soRow = (cu: string | null, re: RegExp) => tSo.body.find((r) => (cu === null || str(r[tSo.c(/^Nhóm/)]) === cu) && re.test(str(r[tSo.c(/^Ô/)])));
const promoTxt = info.map((r) => str(r[3])).find((t) => /For basic customers the demand will increase/.test(t)) ?? fail('Info Center: thiếu bảng % bán thêm theo promotional pressure');
const promoPct = (label: RegExp) => { const m = promoTxt.match(new RegExp(`${label.source} ¶ = ¶ ([\\d.]+)% - ([\\d.]+)%`)); return m ? { min: Number(m[1]) / 100, max: Number(m[2]) / 100 } : fail(`Info Center: thiếu % cho ${label}`); };
const levels = { None: { min: 0, max: 0 }, Light: promoPct(/Low promotional pressure/), Middle: promoPct(/Middle promotional pressure/), Heavy: promoPct(/High promotional pressure/) };
const optOf = (key: SalesOption['key'], field: string, re: RegExp, kind: 'choice' | 'range' | 'pct'): SalesOption => {
  const r = soRow(CUSTOMERS[0], re) ?? fail(`R0_Sales_options thiếu ${field}`);
  const raw = str(r[tSo.c(/^Lựa chọn/)]);
  const choicesRaw = raw ? raw.split('|').map((x) => x.trim()) : null;
  const choices = choicesRaw && key === 'orderDeadline' ? choicesRaw.map(hhmm) : choicesRaw;
  const min = n(r[tSo.c(/^Min/)]), max = n(r[tSo.c(/^Max/)]);
  const r0 = Object.fromEntries(CUSTOMERS.map((cu) => {
    const x = soRow(cu, re);
    const v = x ? x[tSo.c(/^Giá trị hiện tại/)] : null;
    return [cu, v === null ? null : kind === 'choice' ? (key === 'orderDeadline' ? hhmm(v) : str(v)) : num(v, field)];
  }));
  // Khóa = ô "khóa" trong FORM NEGOTIATE (R1_Sales_negotiate), không theo màn hình chỉ xem (R0_Sales_options ghi "disabled" vì chưa bấm Edit).
  const disabled = negotiateLocked(field);
  return {
    key, field, choicesText: kind === 'choice' ? raw : `${min} – ${max}`, choices: kind === 'choice' ? choices : null,
    range: kind !== 'choice' ? { min: min ?? fail(`${field}: thiếu min`), max: max ?? fail(`${field}: thiếu max`) } : null,
    r0, impact: disabled ? `Ô bị khóa trong form Negotiate Round ${has2('R2_Sales_negotiate') ? 2 : 1} (game disabled)` : '',
    ...(key === 'promotionalPressure' ? { levels } : {}),
  };
};
const shortRow = soRow(null, /^Shortage rule/) ?? fail('thiếu Shortage rule');
/** Ô ghi "khóa" trong cửa sổ Negotiate (đo CI R1) — đây mới là ô game không cho đổi. */
function negotiateLocked(field: string): boolean {
  // Round 2 (round đang chơi): ô ghi "khóa" ở cột CI sau Calculate của R2_Sales_negotiate (promotion MỞ từ R2; SL type, horizon vẫn khóa)
  if (has2('R2_Sales_negotiate')) return s2('R2_Sales_negotiate').some((r) => str(r[1]).startsWith(field) && /^khóa$/i.test(str(r[4])));
  if (!has1('R1_Sales_negotiate')) return false;
  return s1('R1_Sales_negotiate').some((r) => str(r[1]).startsWith(field) && /^khóa$/i.test(str(r[3])));
}
const salesOptions: SalesOption[] = [
  optOf('serviceLevelType', 'Service level type', /^Service level type/, 'choice'),
  optOf('serviceLevel', 'Service level (%)', /^Service level \(%\)/, 'pct'),
  optOf('shelfLife', 'Shelf life (%)', /^Shelf life/, 'pct'),
  optOf('orderDeadline', 'Order deadline', /^Order deadline/, 'choice'),
  optOf('tradeUnit', 'Trade unit', /^Trade unit/, 'choice'),
  optOf('paymentTermWeeks', 'Payment term (weeks)', /^Payment term/, 'range'),
  optOf('promotionalPressure', 'Promotional pressure', /^Promotional pressure/, 'choice'),
  optOf('promotionHorizon', 'Promotion horizon', /^Promotion horizon/, 'choice'),
  {
    key: 'shortageRule', field: 'Shortage rule (ord.mgmt)', choicesText: str(shortRow[tSo.c(/^Lựa chọn/)]),
    choices: str(shortRow[tSo.c(/^Lựa chọn/)]).split('|').map((x) => x.trim()),
    range: null, r0: Object.fromEntries(CUSTOMERS.map((cu, i) => [cu, i === 0 ? str(shortRow[tSo.c(/^Giá trị hiện tại/)]) : null])),
    impact: '', // người dùng xác nhận 03/12: game cho đổi shortage rule + thứ tự ưu tiên sau khi bấm Edit
  },
  { key: 'skus', field: 'SKU bán cho khách (cat.mgmt)', choicesText: 'Bật/tắt từng SKU cho từng khách (chưa mô hình)', choices: null, range: null, r0: Object.fromEntries(salesContracts.map((k) => [k.customer, k.skus])), impact: '' },
];

// ======================= Supply Chain =======================
const scDec = s0('R0_SC_decisions');
const scComponents = COMPS.map((c) => {
  const r = scDec.find((x) => /^Stock management components$/.test(str(x[0])) && compOf2(x[1]) === c) ?? fail(`SC: thiếu ${c}`);
  const [ss, lot] = str(r[2]).split('||').map((x) => num(x, `SS/lot ${c}`));
  return { component: c, safetyStockWeeks: ss, lotSizeWeeks: lot };
});
function compOf2(v: Cell): ComponentKey | null { try { return /^(Pack|PET|Orange|Mango|Vitamin C)/.test(str(v)) ? compOf(v) : null; } catch { return null; } }
const scProducts = SKU_ORDER.map((k) => {
  const r = scDec.find((x) => /^Stock management finished goods$/.test(str(x[0])) && SKU_OF[str(x[1])] === k) ?? fail(`SC: thiếu ${k}`);
  const [pi, ss] = str(r[2]).split('||').map((x) => num(x, `interval/SS ${k}`));
  return { sku: k, productionIntervalDays: pi, safetyStockWeeks: ss };
});
const frozen = num((scDec.find((x) => /^Frozen period/.test(str(x[1]))) ?? fail('thiếu frozen period'))[2], 'frozen');

const tCs = table(s0('R0_SC_component'), /^Component$/, 'R0_SC_component');
const tAnComp = table(s0('AN_Component'), /^Round$/, 'AN_Component');
const componentStock: ComponentStock[] = tCs.body.map((r) => ({
  component: compOf(r[0]),
  supplierReliability: num(r[tCs.c(/^Delivery reliability/)], 'rel'), stockUnits: num(r[tCs.c(/^Stock \(pieces/)], 'stock'), stockWeeks: num(r[tCs.c(/^Stock \(weeks/)], 'weeks'),
  stockValue: num(r[tCs.c(/^Stock value/)], 'value'), economicWeeks: num(r[tCs.c(/^Economic inventory/)], 'econ'), demandPerWeek: num(r[tCs.c(/^Demand per week/)], 'demand'),
  availability: num(r[tCs.c(/^Component availability/)], 'avail'), purchasedInRound: num(r[tCs.c(/^Amount purchased/)], 'purchased'), orderSize: num(r[tCs.c(/^Order size/)], 'order'),
  obsoletes: n(r[tCs.c(/^Obsoletes/)]), bias: n(r[tCs.c(/^Bias/)]),
}));
const tPs = table(s0('R0_SC_product'), /^Warehouse$/, 'R0_SC_product');
const productStock: ProductStock[] = tPs.body.filter((r) => SKU_OF[str(r[1])]).map((r) => ({
  sku: skuOf(r[1]),
  slPieces: num(r[tPs.c(/^Service level \(pieces/)], 'SLp'), slOrderLines: num(r[tPs.c(/^Service level \(order lines/)], 'SLol'),
  stockWeeks: num(r[tPs.c(/^Stock \(weeks/)], 'weeks'), stockValue: num(r[tPs.c(/^Stock value/)], 'value'),
  obsolete: num(r[tPs.c(/^Obsoletes \(%\)/)], 'obs'), mape: num(r[tPs.c(/MAPE/)], 'mape'), batches: num(r[tPs.c(/^Production batches/)], 'batches'),
  // Cột game ghi "per batch" nhưng 6 SKU cộng lại = Start up productivity loss của dây chuyền (giống trial)
  startupLossEur: num(r[tPs.c(/^Start up productivity loss/)], 'startup'),
  planAdherence: num(r[tPs.c(/plan adherence/i)], 'adh'), demandPerWeek: n(r[tPs.c(/^Demand per week/)]),
  economicWeeks: n(r[tPs.c(/^Economic inventory/)]), floatingStockValue: n(r[tPs.c(/^Floating Stock/)]),
  obsoleteValuePerWeek: n(r[tPs.c(/^Obsoletes value per week/)]), bias: n(r[tPs.c(/^Bias/)]), rejectsEur: n(r[tPs.c(/^Rejects/)]),
})).sort((a, b) => SKU_ORDER.indexOf(a.sku) - SKU_ORDER.indexOf(b.sku));
const totalStockValue = componentStock.reduce((s, c) => s + c.stockValue, 0) + productStock.reduce((s, p) => s + p.stockValue, 0);
const stockLine = lines.find((l) => l.label === 'Stock')!.value;
if (Math.abs(totalStockValue - stockLine) > 2) fail(`tồn NL + TP ${totalStockValue} lệch Investment Stock ${stockLine}`);

/** Dashboard (Highcharts): % ghi dạng số (99.14 = 99,14%) → chia 100; tuần giữ nguyên. Nhận xét nguyên văn ngay sau tiêu đề biểu đồ. */
function dashboard(tab: string) {
  const rows = s0(tab);
  const out: { kpi: string; rMinus2: number | null; rMinus1: number | null; r0: number | null; comment: string | null }[] = [];
  for (let i = 0; i < rows.length; i++) {
    const m = str(rows[i][0]).match(/^##Biểu đồ \d+ — (.+)$/);
    if (!m) continue;
    const kpi = m[1];
    const data = rows[i + 2];
    const div = /\(weeks\)|Gross margin/i.test(kpi) ? 1 : 100;
    const textIdx = rows.findIndex((r, k) => k > i && /^##Văn bản khác/.test(str(r[0])));
    let comment: string | null = null;
    if (textIdx > 0) {
      const texts = rows.slice(textIdx + 1).map((r) => str(r[0]));
      const j = texts.lastIndexOf(kpi);
      if (j >= 0 && texts[j + 1] && !/^\w+ \(%\)$/.test(texts[j + 1]) && texts[j + 1].length > 25) comment = texts[j + 1];
    }
    out.push({ kpi, rMinus2: n(data[1]) === null ? null : n(data[1])! / div, rMinus1: n(data[2]) === null ? null : n(data[2])! / div, r0: n(data[3]) === null ? null : n(data[3])! / div, comment });
  }
  return out;
}
const scDash = dashboard('R0_SC_dashboard');
const salesDash = dashboard('R0_Sales_dashboard');
const opsDash = dashboard('R0_Ops_dashboard');
const purDashRows = table(s0('R0_Pur_dashboard'), /^Chart$/, 'R0_Pur_dashboard');
const purDash = (re: RegExp) => { const r = purDashRows.body.find((x) => re.test(str(x[0])) && str(x[0]) === str(x[1])); return r ? n(r[4]) : null; };
/** Dashboard Purchasing dạng bảng (Chart | Series | R−2 | R−1 | R0 | Comment): số đã là tỷ lệ (0,0313) */
const purDashList = purDashRows.body.filter((x) => str(x[0]) === str(x[1])).map((x) => ({ kpi: str(x[0]), rMinus2: n(x[2]), rMinus1: n(x[3]), r0: n(x[4]), comment: str(x[5]) || null }));

// ======================= Theo ngày / theo tuần =======================
const tDay = table(s0('R0_SC_daily'), /^Day$/, 'R0_SC_daily');
const tDayH = table(s0('R0_Ops_warehousing_daily'), /^Day$/, 'R0_Ops_warehousing_daily');
const daily: DailyRow[] = tDay.body.map((r) => {
  const day = num(r[0], 'day');
  const h = tDayH.body.find((x) => num(x[0], 'day') === day) ?? fail(`giờ kho thiếu ngày ${day}`);
  return {
    day,
    rmWeeks: Object.fromEntries(COMPS.map((c) => [c, num(r[tDay.c(new RegExp(`^${c === 'Pack' ? 'Pack 1L' : c} \\(weeks\\)`))], `tồn ${c} ngày ${day}`)])) as Record<ComponentKey, number>,
    fgWeeks: Object.fromEntries(products.map((p) => [p.key, num(r[tDay.c(new RegExp(`^${p.name.replace(/[/+().]/g, '\\$&')} \\(weeks\\)`))], `tồn ${p.key} ngày ${day}`)])) as Record<SkuKey, number>,
    rmHours: num(h[tDayH.c(/^Raw materials warehouse/)], `giờ NL ngày ${day}`),
    fgHours: num(h[tDayH.c(/^DC Netherlands/)], `giờ TP ngày ${day}`),
  };
});
if (daily.length !== 131) fail(`theo ngày: ${daily.length} dòng (cần ngày 0…130)`);
const rmFixed = (opsDecisions.rmFte * 40) / 5, fgFixed = (opsDecisions.fgFte * 40) / 5;
const days1 = daily.filter((d) => d.day >= 1);
const stockoutDays: Record<string, number> = {};
for (const c of COMPS) stockoutDays[c] = days1.filter((d) => d.rmWeeks[c] <= 0).length;
for (const p of products) stockoutDays[p.key] = days1.filter((d) => d.fgWeeks[p.key] <= 0).length;

const tWk = table(s0('R0_SC_weekly_demand'), /^Week$/, 'R0_SC_weekly_demand');
const weeks = tWk.body.map((r) => ({
  week: num(r[0], 'week'),
  demand: Object.fromEntries(products.map((p) => [p.key, num(r[tWk.c(new RegExp(`^${p.name.replace(/[/+().]/g, '\\$&')} `))], `tuần ${p.key}`)])) as Record<SkuKey, number>,
}));
const stat = (f: (xs: number[]) => number) => Object.fromEntries(products.map((p) => [p.key, f(weeks.filter((w) => w.week >= 1).map((w) => w.demand[p.key]))])) as Record<SkuKey, number>;
const mean = stat((xs) => xs.reduce((s, x) => s + x, 0) / xs.length);
const std = stat((xs) => { const m = xs.reduce((s, x) => s + x, 0) / xs.length; return Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1)); });
const cv = Object.fromEntries(products.map((p) => [p.key, std[p.key] / mean[p.key]])) as Record<SkuKey, number>;

// ======================= Analysis (AN_*) =======================
const tAnProd = table(s0('AN_Product'), /^Round$/, 'AN_Product');
const tAnDist = table(s0('AN_Distributor'), /^Round$/, 'AN_Distributor');
const dist0 = tAnDist.body.find((r) => num(r[0], 'round') === 0) ?? fail('AN_Distributor thiếu round 0');
const analysis = {
  components: COMPS.map((c) => {
    const r = tAnComp.body.find((x) => num(x[0], 'round') === 0 && compOf2(x[1]) === c) ?? fail(`AN_Component thiếu ${c}`);
    return { component: c, orderLinesPerRound: num(r[tAnComp.c(/^Order lines previous round/)], 'OL'), obsoletes: num(r[tAnComp.c(/^Obsoletes/)], 'obs') };
  }),
  products: SKU_ORDER.map((k) => {
    const r = tAnProd.body.find((x) => num(x[0], 'round') === 0 && SKU_OF[str(x[1])] === k) ?? fail(`AN_Product thiếu ${k}`);
    const rej = productStock.find((p) => p.sku === k)!.rejectsEur;
    return { sku: k, rejectsEur: rej ?? 0, gmPerWeek: num(r[tAnProd.c(/^Gross margin per week/)], 'gm/w') };
  }),
  distributor: {
    name: str(dist0[1]), cost: num(dist0[tAnDist.c(/^Distribution costs/)], 'dist'), serviceLevel: num(dist0[tAnDist.c(/^Service level/)], 'sl'),
    smallPallets: num(dist0[tAnDist.c(/small/)], 'small'), mediumPallets: num(dist0[tAnDist.c(/medium/)], 'medium'), largePallets: num(dist0[tAnDist.c(/large/)], 'large'),
  },
};
// Lịch sử round −2 / 0 từ AN_* (bảng nguyên văn; model không dùng)
const history: Round0Data['history'] = [];
for (const tab of wb0.SheetNames.filter((s) => /^AN_/.test(s))) {
  const t = table(s0(tab), /^Round$/, tab);
  const objCols = t.cols.slice(1).filter((c) => /^(Component|Supplier|Product|Customer|Mixer|Bottling line|Warehouse|Salesarea|Distributor|Carrier)$/.test(c)).length;
  const keyOf = (r: Cell[]) => r.slice(1, 1 + objCols).map(str).filter(Boolean).join(' / ');
  const objs = [...new Set(t.body.map(keyOf))];
  for (const o of objs) {
    const r2 = t.body.find((r) => num(r[0], 'round') === -2 && keyOf(r) === o);
    const r0 = t.body.find((r) => num(r[0], 'round') === 0 && keyOf(r) === o);
    for (let j = 1 + objCols; j < t.cols.length; j++) history.push({ group: tab.replace(/^AN_/, ''), object: o, metric: t.cols[j], rMinus2: r2 ? n(r2[j]) : null, r0: r0 ? n(r0[j]) : null });
  }
}

// ======================= KPI nhanh / dashboard Purchasing =======================
const dashOf = (list: ReturnType<typeof dashboard>, re: RegExp) => list.find((x) => re.test(x.kpi))?.r0 ?? null;
const kpiQuick: Round0Data['kpiQuick'] = [
  { label: 'ROI', value: totals.roi, source: 'R0_Finance (Operating profit ÷ Investment)' },
  { label: 'Realized revenue (€)', value: totals.realizedRevenue, source: 'R0_Finance' },
  { label: 'Tổng penalty service level (€)', value: finTop(/^Bonus or penalties$/), source: 'R0_Finance' },
  { label: 'Gross margin (€)', value: totals.grossMargin, source: 'R0_Finance' },
  { label: 'Indirect cost (€)', value: totals.indirectCost, source: 'R0_Finance' },
  { label: 'Operating profit (€)', value: totals.operatingProfit, source: 'R0_Finance' },
  { label: 'Investment (€)', value: totals.investment, source: 'R0_Finance' },
  { label: 'Service level outbound (order lines)', value: dashOf(salesDash, /^Service level outbound/), source: 'R0_Sales_dashboard' },
  { label: 'Obsolete products', value: dashOf(salesDash, /^Obsolete products/), source: 'R0_Sales_dashboard' },
  { label: 'Production plan adherence', value: opsResults.line.planAdherence, source: 'R0_Ops_mixing_bottling' },
  { label: 'Utilization kho NL', value: opsResults.rm.utilization, source: 'R0_Ops_warehousing' },
  { label: 'Utilization kho TP', value: opsResults.fg.utilization, source: 'R0_Ops_warehousing' },
];
const purchasingDashboard = {
  sourceText: 'R0_Pur_dashboard (Highcharts, Round 0)',
  rejection: purDash(/^Rejection components/), reliability: purDash(/^Delivery reliability suppliers/), rmCostShare: purDash(/^Raw material costs/),
};

// ======================= Luật (Info Center, nguyên văn) =======================
const rules = s0('R0_Luat_moi').filter((r) => /^\d+$/.test(str(r[0]))).map((r) => ({ topic: str(r[1]), rule: str(r[2]), opsImpact: str(r[3]) || null }));

// ======================= Bảng CI Round 1 (R1_Sales_negotiate, R1_Pur_negotiate) =======================
const ciTables: OfficialCiTables = { sales: [], purchasing: [], salesBase: {}, combos: [] };
if (has1('R1_Sales_negotiate')) {
  const tu = (v: string) => (/box/i.test(v) ? 'Box' : /layer/i.test(v) ? 'Pallet layer' : /pallet/i.test(v) ? 'Pallet' : null);
  for (const r of s1('R1_Sales_negotiate')) {
    const cu = str(r[0]); if (!CUSTOMERS.includes(cu)) continue;
    const field = str(r[1]), tried = str(r[3]), ci = n(r[4]);
    if (ci === null) continue; // dòng "khóa"
    if (/^\(không đổi/.test(field)) { ciTables.salesBase[cu] = ci; continue; }
    if (/^Tổ hợp/.test(field)) { ciTables.combos.push({ kind: 'sales', who: cu, what: `${field}: ${str(r[2])} → ${tried}`, ci, note: str(r[6]) }); continue; }
    const add = (f: OfficialCiTables['sales'][number]['field'], value: number | string | null) => {
      if (value === null) return;
      if (!ciTables.sales.some((x) => x.customer === cu && x.field === f && x.value === value)) ciTables.sales.push({ customer: cu, field: f, value, ci });
    };
    if (/^Payment term/.test(field)) add('paymentTermWeeks', n(tried));
    else if (/^Service level \(%\)/.test(field)) add('serviceLevel', (n(tried) ?? NaN) / 100);
    else if (/^Shelf life/.test(field)) add('shelfLife', (n(tried) ?? NaN) / 100);
    else if (/^Order deadline/.test(field)) add('orderDeadline', hhmm(tried));
    else if (/^Trade unit/.test(field)) add('tradeUnit', tu(tried));
  }
  for (const cu of CUSTOMERS) if (ciTables.salesBase[cu] === undefined) fail(`R1_Sales_negotiate: thiếu dòng CI gốc của ${cu}`);
  // Điểm SL đo thêm (03/12, Claude in Chrome — Negotiate → Calculate, không lưu): data/official/R1_Sales_negotiate_them.csv.
  // Dòng "Kiem 90" phải bằng CI gốc của bảng (±0,0002); điểm trùng mức đã có trong Excel phải cùng CI (±0,0002).
  const extra = resolve('data/official/R1_Sales_negotiate_them.csv');
  if (existsSync(extra)) {
    let added = 0;
    for (const line of readFileSync(extra, 'utf8').split(/\r?\n/).slice(1).filter((l) => l.trim())) {
      const [cu, field, tried, ciS] = line.split(',');
      const ci = Number(ciS), v = Number(tried) / 100;
      if (!CUSTOMERS.includes(cu) || !Number.isFinite(ci) || !Number.isFinite(v)) fail(`R1_Sales_negotiate_them.csv: dòng lạ "${line}"`);
      if (/^Kiem/.test(field)) {
        if (Math.abs(ci - ciTables.salesBase[cu]) > 0.0002) fail(`R1_Sales_negotiate_them.csv: điểm kiểm ${cu} ${tried}% = ${ci} ≠ CI gốc ${ciTables.salesBase[cu]}`);
        continue;
      }
      const same = ciTables.sales.find((x) => x.customer === cu && x.field === 'serviceLevel' && typeof x.value === 'number' && Math.abs(x.value - v) < 1e-9);
      if (same) { if (Math.abs(same.ci - ci) > 0.0002) fail(`R1_Sales_negotiate_them.csv: ${cu} SL ${tried}% = ${ci} khác Excel ${same.ci}`); continue; }
      ciTables.sales.push({ customer: cu, field: 'serviceLevel', value: v, ci });
      added++;
    }
    console.log(`  + ${added} điểm CI SL đo thêm (R1_Sales_negotiate_them.csv)`);
  }
}
// Bảng CI Negotiate ROUND 2 (R2_Sales_negotiate; gốc = hợp đồng R1 đã nộp). Đã kiểm: mọi điểm SL / shelf life / payment R2 nằm trong
// khoảng đo R1 trùng bảng R1 sau khi quy về cùng gốc (lệch ≤ 0,0003; tests/official-r2-data.test.ts) → CI cộng dồn qua 2 round.
// Chỉ THÊM điểm R1 chưa có: Promotional pressure (mở khóa ở R2) và Shelf life dưới mức thấp nhất của R1. Quy về gốc bảng R1:
//   ci (gốc R1) = CI_R1(giá trị gốc R2 của ô đó) + (CI R2 sau Calculate − CI gốc R2).
// SL < 85% (R2: 80%, 75% — 75% chạm sàn CI 0,1): thêm dưới tên ô 'serviceLevelLow' — CHỈ để tra CI hợp đồng khi hứa SL thấp
// (Antigravity R2 #2: trước đó web ra CI ≈ không đổi khi hứa 80%, game ra 0,33). Đường phạt / thưởng theo SL (salesSlCurve) vẫn chỉ dùng
// ô 'serviceLevel' (85–100%) → neo R0 không đổi.
if (has2('R2_Sales_negotiate') && ciTables.sales.length) {
  const rows = s2('R2_Sales_negotiate');
  const base2: Record<string, number> = {};
  for (const r of rows) if (CUSTOMERS.includes(str(r[0])) && str(r[1]) === 'gốc') base2[str(r[0])] = num(r[4], `R2_Sales_negotiate gốc ${str(r[0])}`);
  for (const cu of CUSTOMERS) if (base2[cu] === undefined) fail(`R2_Sales_negotiate: thiếu dòng gốc của ${cu}`);
  const k0 = (cu: string) => salesContracts.find((k) => k.customer === cu)!;
  /** CI theo bảng R1 (nội suy, gốc = hợp đồng R0) tại giá trị v của ô số f. */
  const r1At = (cu: string, f: 'shelfLife', v: number): number | null => {
    const k = k0(cu);
    const pts = [{ x: k[f], y: ciTables.salesBase[cu] }, ...ciTables.sales.filter((x) => x.customer === cu && x.field === f && typeof x.value === 'number' && Math.abs((x.value as number) - k[f]) > 1e-9).map((x) => ({ x: x.value as number, y: x.ci }))].sort((a, b) => a.x - b.x);
    for (const p of pts) if (Math.abs(p.x - v) < 1e-9) return p.y;
    for (let i = 0; i + 1 < pts.length; i++) if (v > pts[i].x && v < pts[i + 1].x) return pts[i].y + ((v - pts[i].x) / (pts[i + 1].x - pts[i].x)) * (pts[i + 1].y - pts[i].y);
    return null;
  };
  /** CI gốc R2 quy về bảng R1 với ô promotion: hợp đồng R1 giữ promotion như R0 (Light) → CI_R1(promotion gốc) = gốc bảng R1. */
  let added = 0;
  // Mức shelf life thấp nhất đã đo ở R1 (tính TRƯỚC khi thêm điểm R2)
  const shelfLo = Object.fromEntries(CUSTOMERS.map((cu) => [cu, Math.min(...ciTables.sales.filter((x) => x.customer === cu && x.field === 'shelfLife').map((x) => x.value as number), k0(cu).shelfLife)]));
  for (const r of rows) {
    const cu = str(r[0]); if (!CUSTOMERS.includes(cu)) continue;
    const field = str(r[1]), ci = n(r[4]);
    if (ci === null) continue; // "khóa"
    const d2 = ci - base2[cu];
    if (/^Promotional pressure$/.test(field)) {
      if (str(r[2]) !== k0(cu).promotionalPressure) fail(`R2_Sales_negotiate: promotion gốc ${cu} = ${str(r[2])}, hợp đồng R0 = ${k0(cu).promotionalPressure} (cần quy đổi khác)`);
      const value = str(r[3]);
      if (!ciTables.sales.some((x) => x.customer === cu && x.field === 'promotionalPressure' && x.value === value)) { ciTables.sales.push({ customer: cu, field: 'promotionalPressure', value, ci: ciTables.salesBase[cu] + d2 }); added++; }
    } else if (/^(\(thêm\) )?Service level \(%\)$/.test(field)) {
      const v = num(r[3], 'R2 SL') / 100, v0 = num(r[2], 'R2 SL gốc') / 100;
      const pts = ciTables.sales.filter((x) => x.customer === cu && x.field === 'serviceLevel');
      const lo = Math.min(...pts.map((x) => x.value as number), k0(cu).serviceLevel);
      if (v >= lo - 1e-9) continue; // trong khoảng đo R1 (đã kiểm trùng ở tests/official-r2-data.test.ts)
      const at0 = Math.abs(v0 - k0(cu).serviceLevel) < 1e-9 ? ciTables.salesBase[cu] : pts.find((x) => Math.abs((x.value as number) - v0) < 1e-9)?.ci
        ?? fail(`R2_Sales_negotiate: SL gốc ${v0} của ${cu} chưa có trong bảng R1`);
      ciTables.sales.push({ customer: cu, field: 'serviceLevelLow', value: v, ci: Math.round((at0 + d2) * 1e6) / 1e6 }); added++;
    } else if (/^(\(thêm\) )?Shelf life \(%\)$/.test(field)) {
      const v = num(r[3], 'R2 shelf life') / 100, v0 = num(r[2], 'R2 shelf life gốc') / 100;
      if (v >= shelfLo[cu] - 1e-9) continue; // đã có trong khoảng đo R1
      const at0 = r1At(cu, 'shelfLife', v0) ?? fail(`R2_Sales_negotiate: shelf life gốc ${v0} của ${cu} ngoài bảng R1`);
      ciTables.sales.push({ customer: cu, field: 'shelfLife', value: v, ci: at0 + d2 }); added++;
    }
  }
  console.log(`  + ${added} điểm CI Round 2 (promotion, shelf life thấp, SL < 85% — R2_Sales_negotiate)`);
}
if (has1('R1_Pur_negotiate')) {
  for (const r of s1('R1_Pur_negotiate')) {
    const c = compOf2(r[0]); if (!c) continue;
    const supplier = str(r[1]), t = str(r[2]), ci = n(r[3]), lt = n(r[5]);
    if (ci === null) continue; // "khoá"
    if (/^Cộng dồn:/.test(t)) { ciTables.combos.push({ kind: 'purchasing', who: supplier, what: t, ci, note: str(r[6]) }); continue; }
    // CI ≈ 3 khi agreed reliability 100%: trước 12/12 bị loại ("lỗi game"); mentor xác nhận "100% thì nhảy" → giữ (Antigravity R2 #2).
    if (ci > 2 && !/^Agreed reliability = 100\b/.test(t)) continue;
    let field: OfficialCiTables['purchasing'][number]['field'] | null = null, value: number | string | null = null, mm: RegExpMatchArray | null;
    if (/^niêm yết$/.test(t)) { field = 'base'; value = ''; }
    else if ((mm = t.match(/^Trade unit = (.+)$/))) { field = 'tradeUnit'; value = mm[1].trim(); }
    else if ((mm = t.match(/^Quality = (High|Middle|Poor)$/))) { field = 'quality'; value = mm[1]; }
    else if ((mm = t.match(/^Delivery window = (.+)$/))) { field = 'deliveryWindow'; value = mm[1].trim(); }
    else if ((mm = t.match(/^Transport mode = (Truck|Boat)/))) { field = 'transport'; value = mm[1]; }
    else if ((mm = t.match(/^Payment term = (\d+)/))) { field = 'paymentTermWeeks'; value = Number(mm[1]); }
    else if ((mm = t.match(/^Agreed reliability = ([\d.]+)/))) { field = 'agreedReliability'; value = Number(mm[1]) / 100; }
    if (!field || value === null) continue;
    ciTables.purchasing.push({ component: c, supplier, field, value, ci, leadTimeDays: lt });
  }
  for (const s of market) if (!ciTables.purchasing.some((x) => x.supplier === s.supplier && x.field === 'base')) fail(`R1_Pur_negotiate: thiếu dòng niêm yết của ${s.supplier}`);
}

// ======================= Round 2: điều khoản NIÊM YẾT đổi (R2_Pur_market, cột "Khác Round 1?" = CÓ) =======================
// Laranja Grande, Dose (NCC R0, đội bỏ ở R1): niêm yết R2 khác R0. Chọn lại NCC này ở R2 → điều kiện mặc định = niêm yết R2.
// KHÔNG sửa hợp đồng R0 / market R0 (baseline giữ đúng sheet). Kiểm: CI niêm yết R2 = bảng CI R1 (gốc + Δ từng ô đổi), lệch ≤ 0,0005.
let listingRound2: Round0Data['purchasing']['listingRound2'];
if (has2('R2_Pur_market')) {
  const tM = table(s2('R2_Pur_market'), /^Nguyên liệu$/, 'R2_Pur_market');
  listingRound2 = [];
  for (const r of tM.body) {
    const component = compOf2(r[0]);
    if (!component) continue;
    const note = str(r[tM.c(/^Khác Round 1\?$/)]);
    // Bỏ NCC đang dùng: dòng của chúng là hợp đồng đội đã đàm phán ở R1 (= bộ R2 đang nhập), không phải niêm yết mới
    if (!/^CÓ/i.test(note) || /^Có(\s|$)/i.test(str(r[tM.c(/^Đang dùng\?$/)]))) continue;
    const supplier = str(r[tM.c(/^NCC$/)]);
    const old = market.find((m) => m.component === component && m.supplier === supplier) ?? fail(`R2_Pur_market: NCC lạ ${supplier}`);
    const row = {
      ...old,
      inUse: false, // R2_Pur_market "Đang dùng?" = Không (inUse của market R0 = hợp đồng R0)
      contractIndex: num(r[tM.c(/^Contract index$/)], `CI R2 ${supplier}`), quality: str(r[tM.c(/^Quality$/)]) as SupplierTerms['quality'],
      leadTimeDays: num(r[tM.c(/^Lead time \(days\)$/)], `lead time R2 ${supplier}`), transport: str(r[tM.c(/^Transport mode$/)]),
      paymentTermWeeks: num(r[tM.c(/^Payment term/)], `payment R2 ${supplier}`), tradeUnit: str(r[tM.c(/^Trade unit$/)]),
      agreedReliability: num(r[tM.c(/^Agreed delivery reliability/)], `rel R2 ${supplier}`), deliveryWindow: str(r[tM.c(/^Delivery window$/)]),
      note,
    };
    if (row.agreedReliability > 1) row.agreedReliability /= 100;
    const base = ciTables.purchasing.find((x) => x.supplier === supplier && x.field === 'base') ?? fail(`bảng CI R1 thiếu gốc ${supplier}`);
    let ci = base.ci;
    for (const f of ['quality', 'tradeUnit', 'deliveryWindow', 'transport', 'paymentTermWeeks', 'agreedReliability'] as const) {
      const v = row[f], v0 = old[f];
      if (typeof v === 'number' ? Math.abs(v - (v0 as number)) < 1e-9 : String(v).toLowerCase() === String(v0).toLowerCase()) continue;
      const pt = ciTables.purchasing.find((x) => x.supplier === supplier && x.field === f && (typeof v === 'number' ? Math.abs(Number(x.value) - v) < 1e-9 : String(x.value).toLowerCase() === String(v).toLowerCase()))
        ?? fail(`${supplier}: niêm yết R2 đổi ${f} = ${v} nhưng bảng CI R1 chưa đo mức này`);
      ci += pt.ci - base.ci;
    }
    if (Math.abs(ci - row.contractIndex) > 0.0005) fail(`${supplier}: CI niêm yết R2 ${row.contractIndex} ≠ bảng CI R1 ${ci.toFixed(4)}`);
    listingRound2.push(row);
  }
  console.log(`  Niêm yết R2 đổi: ${listingRound2.map((x) => `${x.supplier} (CI ${x.contractIndex}, ${x.quality}, ${x.tradeUnit})`).join('; ') || 'không'} — khớp bảng CI R1`);
}

// ======================= Bảng CI Negotiate ROUND 2 — Purchasing (R2_Pur_negotiate) =======================
// Gốc R2: NCC đang dùng (cột Mức = 1) = hợp đồng R1 đã nộp (R2_Pur_decisions); NCC khác (Mức = 2) = niêm yết R2 (= niêm yết R1,
// trừ Laranja Grande / Dose đổi niêm yết). Bảng R1 (ciTables.purchasing) có gốc = hợp đồng R0 (NCC R0) hoặc niêm yết R1.
// Quy điểm R2 về gốc bảng R1 (CI cộng dồn — game kiểm 21 tổ hợp R2 lệch 0,0000), như cách làm với R2_Sales_negotiate:
//   ci (gốc R1) = CI_R1(giá trị gốc R2 của ô đó) + (CI R2 sau Calculate − CI gốc R2)
// Điểm trùng giá trị đã có ở bảng R1 → phải khớp (lệch ≤ 0,0005) — đây là phép kiểm bảng R1 và R2 cùng một luật; không thêm lần 2.
// Reliability 100% (CI ≈ 3): GIỮ (mentor: "100% thì nhảy"; trial + official cùng thấy). ciLookup chỉ dùng điểm 100% khi nhập đúng 100%,
// không nội suy qua khoảng 99–100%.
if (has2('R2_Pur_negotiate') && ciTables.purchasing.length) {
  const rows = s2('R2_Pur_negotiate');
  const tD = table(s2('R2_Pur_decisions'), /^Nguyên liệu$/, 'R2_Pur_decisions');
  type T = Pick<SupplierTerms, 'tradeUnit' | 'quality' | 'deliveryWindow' | 'transport' | 'paymentTermWeeks' | 'agreedReliability'>;
  const cur: Record<string, T> = {};
  for (const r of tD.body) {
    if (!compOf2(r[0])) continue;
    const rel = num(r[tD.c(/^Agreed delivery reliability/)], 'R2_Pur_decisions reliability');
    cur[str(r[tD.c(/^NCC$/)])] = {
      tradeUnit: str(r[tD.c(/^Trade unit$/)]), quality: str(r[tD.c(/^Quality$/)]) as SupplierTerms['quality'], deliveryWindow: str(r[tD.c(/^Delivery window$/)]),
      transport: str(r[tD.c(/^Transport mode$/)]), paymentTermWeeks: num(r[tD.c(/^Payment term/)], 'R2_Pur_decisions payment'), agreedReliability: rel > 1 ? rel / 100 : rel,
    };
  }
  const baseOfTable = (sup: string): T => contracts.find((k) => k.supplier === sup) ?? market.find((m) => m.supplier === sup) ?? fail(`R2_Pur_negotiate: NCC lạ ${sup}`);
  const r2Base = (sup: string, level: number): T => level === 1
    ? cur[sup] ?? fail(`R2_Pur_negotiate: ${sup} ghi Mức 1 nhưng không có trong R2_Pur_decisions`)
    : listingRound2?.find((x) => x.supplier === sup) ?? baseOfTable(sup);
  const same = (a: unknown, b: unknown) => typeof a === 'number' ? Math.abs(a - Number(b)) < 1e-9 : String(a).toLowerCase() === String(b).toLowerCase();
  type F = OfficialCiTables['purchasing'][number]['field'];
  /** CI bảng R1 (gốc bảng + Δ) khi ô f = v, các ô khác như gốc bảng; null = bảng R1 chưa đo mức này. */
  const r1At = (sup: string, f: Exclude<F, 'base'>, v: number | string): number | null => {
    const base = ciTables.purchasing.find((x) => x.supplier === sup && x.field === 'base')!;
    const v0 = baseOfTable(sup)[f];
    if (same(v, v0)) return base.ci;
    const pts = ciTables.purchasing.filter((x) => x.supplier === sup && x.field === f);
    const hit = pts.find((x) => same(v, x.value));
    if (hit) return hit.ci;
    if (typeof v !== 'number') return null;
    // nội suy giữa các mức đã đo (bỏ mức 100% reliability: bước nhảy, không nội suy qua)
    const xs = [{ x: Number(v0), y: base.ci }, ...pts.map((x) => ({ x: Number(x.value), y: x.ci }))].filter((p) => !(f === 'agreedReliability' && p.x >= 0.9999)).sort((a, b) => a.x - b.x);
    for (let i = 0; i + 1 < xs.length; i++) if (v > xs[i].x && v < xs[i + 1].x) return xs[i].y + ((v - xs[i].x) / (xs[i + 1].x - xs[i].x)) * (xs[i + 1].y - xs[i].y);
    return null;
  };
  const baseCi2: Record<string, number> = {};
  for (const r of rows) if (compOf2(r[0]) && /^gốc( \(niêm yết\))?$/.test(str(r[2]))) baseCi2[str(r[1])] = num(r[3], `R2_Pur_negotiate gốc ${str(r[1])}`);
  let added = 0, checked = 0, skipped = 0, combos = 0;
  const conflicts: string[] = [];
  for (const r of rows) {
    const c = compOf2(r[0]); if (!c) continue;
    // bỏ "(thêm)" đầu dòng và chú thích "(trùng gốc)" cuối dòng
    const sup = str(r[1]), text = str(r[2]).replace(/^\(thêm\)\s*/, '').replace(/\s*\(trùng gốc\)$/, ''), ci = n(r[3]), lt = n(r[5]);
    if (ci === null || /^gốc/.test(text)) continue; // "khóa", dòng gốc / đo lại gốc
    const level = Number(r[7]) === 2 ? 2 : 1;
    if (baseCi2[sup] === undefined) fail(`R2_Pur_negotiate: thiếu dòng gốc của ${sup}`);
    if (/^TỔ HỢP/.test(text)) { ciTables.combos.push({ kind: 'purchasing', who: sup, what: `R2: ${text}`, ci, note: str(r[6]) }); combos++; continue; }
    let field: Exclude<F, 'base'> | null = null, value: number | string | null = null, mm: RegExpMatchArray | null;
    if ((mm = text.match(/^Quality: (High|Middle|Poor)$/))) { field = 'quality'; value = mm[1]; }
    else if ((mm = text.match(/^Trade unit(?: như hợp đồng hiện tại)?: (.+)$/))) { field = 'tradeUnit'; value = mm[1].trim(); }
    else if ((mm = text.match(/^Delivery window(?: như hợp đồng hiện tại)?: (.+)$/))) { field = 'deliveryWindow'; value = mm[1].trim(); }
    else if ((mm = text.match(/^Payment term: (\d+)$/))) { field = 'paymentTermWeeks'; value = Number(mm[1]); }
    else if ((mm = text.match(/^Agreed delivery reliability: (\d+)%/))) { field = 'agreedReliability'; value = Number(mm[1]) / 100; }
    else if ((mm = text.match(/^Transport mode: (Truck|Boat)$/))) { field = 'transport'; value = mm[1]; }
    if (!field || value === null) fail(`R2_Pur_negotiate: dòng lạ "${text}" (${sup})`);
    const b2 = r2Base(sup, level);
    const at0 = r1At(sup, field, b2[field]);
    if (at0 === null) { skipped++; continue; } // gốc R2 của ô này chưa có trong bảng R1 → không quy đổi được
    const ciR1 = at0 + (ci - baseCi2[sup]);
    const old = ciTables.purchasing.find((x) => x.supplier === sup && x.field === field && same(value, x.value));
    const tableBase = ciTables.purchasing.find((x) => x.supplier === sup && x.field === 'base')!;
    if (old || same(value, baseOfTable(sup)[field])) {
      const ref = old ? old.ci : tableBase.ci;
      if (Math.abs(ref - ciR1) > 0.0005) conflicts.push(`${sup} ${field} = ${value}: bảng R1 ${ref.toFixed(4)} vs R2 quy đổi ${ciR1.toFixed(4)}`);
      checked++;
      continue;
    }
    ciTables.purchasing.push({ component: c, supplier: sup, field, value, ci: Math.round(ciR1 * 1e6) / 1e6, leadTimeDays: lt });
    added++;
  }
  if (conflicts.length) fail(`R2_Pur_negotiate lệch bảng R1 (${conflicts.length}):\n  ${conflicts.join('\n  ')}`);
  console.log(`  + ${added} điểm CI NCC Round 2 (R2_Pur_negotiate); ${checked} điểm trùng bảng R1 đã khớp (≤ 0,0005); ${combos} tổ hợp; ${skipped} dòng không quy đổi được`);
}

// ======================= Round 2: dual sourcing (R2_Pur_moi, dòng "Dual sourcing") =======================
// Nguyên liệu được chọn NCC phụ, số NCC phụ tối đa / NL, phí / năm — đọc từ chữ của game (cùng cách build-data-official-r2.ts).
let dualSourcing: Round0Data['purchasing']['dualSourcing'];
if (has2('R2_Pur_moi')) {
  const tPm = table(s2('R2_Pur_moi'), /^Mục$/, 'R2_Pur_moi');
  const row = tPm.body.find((r) => /^Dual sourcing/i.test(str(r[0]))) ?? fail('R2_Pur_moi: thiếu dòng Dual sourcing');
  const choice = str(row[tPm.c(/^Lựa chọn$/)]);
  const dm = choice.match(/^([^:]+):\s*mỗi nguyên liệu tối đa (\d+) NCC phụ/) ?? fail(`R2_Pur_moi: không đọc được nguyên liệu dual sourcing "${choice}"`);
  const cost = str(row[tPm.c(/^Chi phí$/)]);
  const fee = (cost.match(/€\s?([\d,.]+)\s*\/\s*năm/) ?? fail(`R2_Pur_moi: không đọc được phí dual sourcing "${cost}"`))[1];
  dualSourcing = {
    components: dm[1].split(',').map((x) => compOf2(x.trim()) ?? fail(`dual sourcing: NL lạ ${x}`)),
    maxPerComponent: Number(dm[2]), feePerYear: num(fee, 'phí dual sourcing'),
  };
  console.log(`  Dual sourcing R2: ${dualSourcing.components.join(', ')} · tối đa ${dualSourcing.maxPerComponent} NCC phụ · €${dualSourcing.feePerYear}/năm`);
}

// ======================= Quyết định Round 1 hiện đang nhập (đối chiếu: đội chưa sửa → phải = R0) =======================
const r1Same: string[] = [];
if (has1('R1_Pur_decisions')) {
  const t = table(s1('R1_Pur_decisions'), /^Component$/, 'R1_Pur_decisions');
  for (const r of t.body) {
    const c = compOf(r[0]); const k = contracts.find((x) => x.component === c)!;
    const same = str(r[t.c(/^Supplier/)]) === k.supplier && Math.abs(num(r[t.c(/^Contract index/)], 'CI') - k.contractIndex) < 1e-9 && num(r[t.c(/^Payment term/)], 'PT') === k.paymentTermWeeks
      && Math.abs(num(r[t.c(/^Agreed delivery reliability/)], 'rel') - k.agreedReliability) < 1e-9 && str(r[t.c(/^Trade unit/)]) === k.tradeUnit && str(r[t.c(/^Delivery window/)]) === k.deliveryWindow && str(r[t.c(/^Quality/)]) === k.quality;
    if (!same) r1Same.push(`Purchasing ${c}: R1 khác R0`);
  }
}

// ======================= Round 2: màn hình Sales > forecasting =======================
// Có tab R2_Sales_forecasting → bộ dữ liệu có ô forecast (model: forecast cố định, KHÔNG tự theo nhu cầu; src/model/forecast.ts).
// Weekly demand = số game (TB round trước, làm tròn trăm). Không có file R2 → bỏ trống (game tự forecast như R0, R1).
let forecasting: Round0Data['forecasting'];
if (has2('R2_Sales_forecasting')) {
  const tF = table(s2('R2_Sales_forecasting'), /^Thị trường$/, 'R2_Sales_forecasting');
  forecasting = tF.body.filter((r) => SKU_OF[str(r[tF.c(/^SKU$/)])]).map((r) => ({
    sku: skuOf(r[tF.c(/^SKU$/)]), weeklyDemand: num(r[tF.c(/^Weekly demand$/)], 'R2_Sales_forecasting weekly demand'),
  })).sort((a, b) => SKU_ORDER.indexOf(a.sku) - SKU_ORDER.indexOf(b.sku));
  if (forecasting.length !== 6) fail(`R2_Sales_forecasting: cần 6 SKU, có ${forecasting.length}`);
}

const out: Round0Data = {
  meta: {
    source: `data/official/TFC_Official_R0.xlsx (+ data/official/TFC_Official_R1.xlsx: bảng CI Round 1${wb2 ? '; TFC_Official_R2.xlsx: CI promotion / shelf life thấp + ô khóa Round 2' : ''})`, generatedAt: new Date().toISOString(), sheets: wb0.SheetNames,
    dataset: 'official',
    skuNames: Object.fromEntries(products.map((p) => [p.key, p.name])) as Record<SkuKey, string>,
    notes: [
      `ROI game in ${(roiPrinted * 100).toFixed(2)}%; app dùng Operating profit ÷ Investment = ${(totals.roi * 100).toFixed(4)}%`,
      ...finChecks.filter(([, a, b]) => a !== b).map(([k, a, b]) => `${k}: tổng dòng con ${a} vs game in ${b} (game làm tròn từng dòng; app tính theo dòng con)`),
      'Breakdown Swiss Fill 1: 16,8 (mixing and bottling) vs 17 (Analysis) — app dùng 16,8 (màn hình mixing and bottling)',
      'Cleaning time Fruitmix MQ: 7,5% (mixing and bottling) vs 7,6% (Analysis) — app dùng 7,5%',
      'Mango availability: 95,3% (SC component) vs 95,4% (Analysis) — app dùng 95,3%',
      'Thống kê nhu cầu tuần (TB, độ lệch chuẩn mẫu, CV) tính từ biểu đồ Demand pattern tuần 1–26 (như cách sheet trial), không phải số game in',
      'stockoutDays = số ngày (1–130) biểu đồ Inventory development = 0 (đếm từ dữ liệu biểu đồ)',
      ...r1Same,
    ],
  },
  issues: [],
  finance: { lines, totals, gamePrinted: { operatingProfit: totals.operatingProfit, indirectCost: totals.indirectCost } },
  products,
  palletsPerFtl,
  productShelfLifeWeeks: shelfLives[0],
  components,
  purchasing: { contracts, results, market, specs, negotiation, contractTransportChoice, ...(listingRound2 ? { listingRound2 } : {}), ...(dualSourcing ? { dualSourcing } : {}) },
  ops: { decisions: opsDecisions, results: opsResults, mixers, lines: linesM, norms },
  sales: { contracts: salesContracts, customerResults, productResults, customerProduct, notes: [`Shortage rule R0: ${str(shortRow[tSo.c(/^Giá trị hiện tại/)])} (ô bị khóa ở Round 1)`], options: salesOptions, optionNotes: [] },
  supplyChain: { components: scComponents, products: scProducts, frozenPeriodWeeks: frozen, componentStock, productStock, totalStockValue, dashboard: scDash },
  history,
  rawTables: [],
  kpiQuick,
  purchasingDashboard,
  analysis,
  daily,
  dailyStats: {
    rmFixedHoursPerDay: rmFixed, fgFixedHoursPerDay: fgFixed,
    rmDaysAboveFixed: days1.filter((d) => d.rmHours > rmFixed + 1e-9).length, fgDaysAboveFixed: days1.filter((d) => d.fgHours > fgFixed + 1e-9).length,
    stockoutDays,
  },
  weekly: { weeks, mean, std, cv },
  rules,
  glossary: [],
  ciTables,
  ...(forecasting ? { forecasting } : {}),
  dashboards: { purchasing: purDashList, sales: salesDash, ops: opsDash, sc: scDash },
};
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
console.log(`  Bảng CI R1 official: Sales ${ciTables.sales.length} dòng (+${Object.keys(ciTables.salesBase).length} gốc), Purchasing ${ciTables.purchasing.length} dòng, kiểm cộng dồn ${ciTables.combos.length}`);
console.log(`✔ Đã ghi ${OUT} · ROI R0 official = ${(totals.roi * 100).toFixed(2)}% · OP ${totals.operatingProfit} · Investment ${totals.investment}`);
