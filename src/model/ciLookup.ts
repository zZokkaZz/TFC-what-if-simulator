// Contract index từ BẢNG CI GAME Round 2 (đội bấm Negotiate → Calculate, mỗi lần đổi 1 ô; tab R2_Sales_negotiate / R2_Pur_negotiate).
// Kiểm chứng trong game: CI tổ hợp = CI gốc + Σ (CI từng ô − CI gốc), lệch ≤ 0,0002 (Sales B5–B7, Purchasing tổ hợp (a)).
// Ô số (SL, shelf life, payment term, reliability): nội suy tuyến tính giữa các mức đã đo; NGOÀI khoảng đã đo → null (không ngoại suy).
// Ô lựa chọn (trade unit, quality, window, deadline, transport): chỉ mức đã đo. Một ô đổi mà không có trong bảng → null (giữ cách cũ).
import r1j from '../data/round1.json';
import type { ComponentKey, Round0Data } from '../data/types';
import type { Round1Data } from '../data/round1Types';
import type { PurchasingTerms, SalesCustomerTerms } from './types';
import { CUSTOMER_CI_FLOOR, TRANSPORT } from './rules';
import { horizonCiDelta } from './round3';

const r1 = r1j as unknown as Round1Data;
const TABLES = r1.ciTables ?? { sales: [], purchasing: [] };
const EMPTY: typeof TABLES = { sales: [], purchasing: [] };
let enabled = true;
/** Tắt/bật bảng CI (test nhánh không có bảng — round sau khi chưa đo CI). Mặc định bật. */
export function setCiTablesEnabled(on: boolean) { enabled = on; }
/** Bảng của bộ dữ liệu: vòng chính thức mang bảng riêng (data.ciTables, tab R1_*_negotiate); trial dùng bảng R2 trong round1.json. */
const tables = (data?: Round0Data) => (!enabled ? EMPTY : data?.ciTables ?? TABLES);

type Pt = { value: number | string; ci: number };
function numDelta(points: Pt[], baseValue: number, baseCi: number, v: number): number | null {
  const pts = [{ x: baseValue, y: baseCi }, ...points.filter((p) => typeof p.value === 'number' && Math.abs((p.value as number) - baseValue) > 1e-9).map((p) => ({ x: p.value as number, y: p.ci }))]
    .sort((a, b) => a.x - b.x);
  for (let i = 0; i < pts.length; i++) if (Math.abs(pts[i].x - v) < 1e-9) return pts[i].y - baseCi;
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i], b = pts[i + 1];
    if (v > a.x && v < b.x) return a.y + ((v - a.x) / (b.x - a.x)) * (b.y - a.y) - baseCi;
  }
  return null;
}
const strDelta = (points: Pt[], baseCi: number, v: string): number | null => {
  const p = points.find((x) => String(x.value).toLowerCase() === v.toLowerCase());
  return p ? p.ci - baseCi : null;
};
const hourOf = (s: string) => Number((s.match(/\d{1,2}/) ?? ['NaN'])[0]);

/**
 * ΔCI khi đổi Promotional pressure, theo bảng Negotiate (official Round 2: mở khóa, đo từng mức; Super None +0,0105 so với Light).
 * 0 nếu không đổi; null nếu đổi mà bảng chưa có mức đó (trial, official R1) → model giữ cách cũ.
 */
export function promotionCiDelta(customer: string, t: SalesCustomerTerms, t0: SalesCustomerTerms, data?: Round0Data): number | null {
  if (t.promotionalPressure.toLowerCase() === t0.promotionalPressure.toLowerCase()) return 0;
  const p = tables(data).sales.find((x) => x.customer === customer && x.field === 'promotionalPressure' && String(x.value).toLowerCase() === t.promotionalPressure.toLowerCase());
  if (!p) return null;
  const tableBase = (enabled ? data?.ciTables?.salesBase?.[customer] : undefined);
  return tableBase === undefined ? null : p.ci - tableBase;
}

/** CI khách từ bảng game; null nếu có ô đổi chưa đo (hoặc ô không thử được: SL type, horizon; promotion khi bảng chưa có mức đó). */
export function salesCiFromTable(customer: string, t: SalesCustomerTerms, t0: SalesCustomerTerms, baseCi: number, data?: Round0Data): number | null {
  const rows = tables(data).sales.filter((x) => x.customer === customer);
  if (!rows.length) return null;
  // Official: bảng đo từ CI "Calculate lại hợp đồng gốc" (vd Super 0,9443, màn hình 0,9442) → Δ tính so với gốc của bảng, cộng vào CI màn hình
  const tableBase = (enabled ? data?.ciTables?.salesBase?.[customer] : undefined) ?? baseCi;
  if (t.serviceLevelType !== t0.serviceLevelType) return null;
  const dHor = horizonCiDelta(data, customer, t, t0); // R3: đo từng mức; bảng chưa có → null như cũ
  if (dHor === null) return null;
  const dProm = promotionCiDelta(customer, t, t0, data);
  if (dProm === null) return null;
  let delta = dProm + dHor;
  const of = (f: string) => rows.filter((x) => x.field === f);
  for (const [f, v, v0] of [['serviceLevel', t.serviceLevel, t0.serviceLevel], ['shelfLife', t.shelfLife, t0.shelfLife], ['paymentTermWeeks', t.paymentTermWeeks, t0.paymentTermWeeks]] as const) {
    if (Math.abs(v - v0) < 1e-9) continue;
    // SL hứa dưới 85%: thêm điểm 'serviceLevelLow' (R2: 80%, 75% — CI tụt mạnh, 75% chạm sàn 0,1) — chỉ cho CI hợp đồng
    const dd = numDelta(f === 'serviceLevel' ? [...of(f), ...of('serviceLevelLow')] : of(f), v0, tableBase, v);
    if (dd === null) return null;
    delta += dd;
  }
  if (hourOf(t.orderDeadline) !== hourOf(t0.orderDeadline)) {
    const p = of('orderDeadline').find((x) => hourOf(String(x.value)) === hourOf(t.orderDeadline));
    if (!p) return null;
    delta += p.ci - tableBase;
  }
  if (t.tradeUnit !== t0.tradeUnit) {
    const dd = strDelta(of('tradeUnit'), tableBase, t.tradeUnit);
    if (dd === null) return null;
    delta += dd;
  }
  return Math.max(CUSTOMER_CI_FLOOR, baseCi + delta);
}

/**
 * Đường CI theo SL của khách (bảng Negotiate, ô serviceLevel), dạng chênh lệch so với điểm SL hứa của hợp đồng R0:
 * trả hàm sl → ΔCI (nội suy tuyến tính giữa các mức đã đo, null ngoài khoảng đo). null nếu khách không có bảng SL.
 * Dùng cho luật attained CI theo bảng (sales.ts): thiếu SL → phạt theo độ tụt CI, vượt → thưởng theo độ tăng CI.
 */
export function salesSlCurve(customer: string, slBase: number, baseCi: number, data?: Round0Data): ((sl: number) => number | null) | null {
  const all = tables(data).sales.filter((x) => x.customer === customer);
  if (!all.some((x) => x.field === 'serviceLevel')) return null;
  // 24/12: nối thêm hai điểm game đo ở 80% và 75% (serviceLevelLow). Trước đó đường dừng ở 85% → hứa hoặc giao dưới 85% thì mất cả luật
  // thưởng / phạt, ROI nhảy 5–18 điểm giữa 84% và 85%.
  const pts = all.filter((x) => x.field === 'serviceLevel' || x.field === 'serviceLevelLow');
  // Gốc của bảng: official = CI "Calculate lại hợp đồng gốc" (salesBase); trial = CI hợp đồng (= R1, cùng SL 95% như R0)
  const tableBase = (enabled ? data?.ciTables?.salesBase?.[customer] : undefined) ?? baseCi;
  return (sl: number) => numDelta(pts, slBase, tableBase, sl);
}

/** Điều kiện gốc của bảng NCC: hợp đồng đang dùng (trial: hợp đồng R1; official: hợp đồng R0 = R1 đang nhập), ngược lại điều kiện niêm yết. */
export function purTableBase(component: ComponentKey, supplier: string, listed: PurchasingTerms, data?: Round0Data): { terms: PurchasingTerms; ci: number } | null {
  const base = tables(data).purchasing.find((x) => x.supplier === supplier && x.field === 'base');
  if (!base) return null;
  if (data?.ciTables) {
    const k = data.purchasing.contracts.find((x) => x.component === component && x.supplier === supplier);
    const terms = k ? { ...listed, transport: k.transport, tradeUnit: k.tradeUnit, quality: k.quality, deliveryWindow: k.deliveryWindow, paymentTermWeeks: k.paymentTermWeeks, agreedReliability: k.agreedReliability } : listed;
    return { terms, ci: base.ci };
  }
  const d = r1.decisions.purchasing[component];
  const terms = d && d.supplier === supplier
    ? { ...listed, transport: d.transport, tradeUnit: d.tradeUnit, quality: d.quality, deliveryWindow: d.deliveryWindow, paymentTermWeeks: d.paymentTermWeeks, agreedReliability: d.agreedReliability }
    : listed;
  return { terms, ci: base.ci };
}

function purCiFrom(component: ComponentKey, supplier: string, t: PurchasingTerms, listed: PurchasingTerms, data: Round0Data | undefined, r3: Pt[]): number | null {
  const b = purTableBase(component, supplier, listed, data);
  if (!b) return null;
  const rows = tables(data).purchasing.filter((x) => x.supplier === supplier);
  const of = (f: string) => rows.filter((x) => x.field === f);
  let delta = 0;
  for (const [f, v, v0] of [['paymentTermWeeks', t.paymentTermWeeks, b.terms.paymentTermWeeks], ['agreedReliability', t.agreedReliability, b.terms.agreedReliability]] as const) {
    if (Math.abs(v - v0) < 1e-9) continue;
    // Reliability 100%: CI nhảy lên ≈ 3 [game, R1 + R2 Negotiate; mentor "100% thì nhảy"] → điểm 100% chỉ dùng khi nhập đúng 100%,
    // không nội suy qua khoảng 99–100% (nội suy sẽ ra 98% ≈ 1,4 — sai)
    const all: Pt[] = f === 'agreedReliability' ? [...of(f), ...r3] : of(f);
    const pts = f === 'agreedReliability' && Math.max(v, v0) < 0.9999 ? all.filter((x) => Number(x.value) < 0.9999) : all;
    const dd = numDelta(pts, v0, b.ci, v);
    if (dd === null) return null;
    delta += dd;
  }
  for (const [f, v, v0] of [['tradeUnit', t.tradeUnit, b.terms.tradeUnit], ['quality', t.quality, b.terms.quality], ['deliveryWindow', t.deliveryWindow, b.terms.deliveryWindow], ['transport', t.transport, b.terms.transport]] as const) {
    if (String(v).toLowerCase() === String(v0).toLowerCase()) continue;
    const dd = strDelta(of(f), b.ci, v);
    if (dd === null) return null;
    delta += dd;
  }
  return b.ci + delta;
}

/** CI NCC từ bảng game đo ở R1 + R2; null nếu NCC chưa đo hoặc có ô đổi chưa đo. */
export function purCiFromTable(component: ComponentKey, supplier: string, t: PurchasingTerms, listed: PurchasingTerms, data?: Round0Data): number | null {
  return purCiFrom(component, supplier, t, listed, data, []);
}

/**
 * CI NCC có thêm các mức reliability đo ở Round 3 và ĐƯỜNG GIÁ CHUNG của game (24/12) → mọi mức từ 1% tới 99% và 100% đều có giá, không nhảy bậc.
 * `curve: true` = mức này game chưa đo riêng cho NCC đó (suy từ đường chung) → gắn nhãn ước lượng. Round chưa có số R3 → y hệt purCiFromTable.
 */
export function purCiR3(component: ComponentKey, supplier: string, t: PurchasingTerms, listed: PurchasingTerms, data?: Round0Data): { ci: number; curve: boolean } | null {
  const b = purTableBase(component, supplier, listed, data);
  if (!b) return null;
  const r3 = (tables(data) as { purchasingR3?: { supplier: string; value: number; ci: number; curve?: true }[] }).purchasingR3?.filter((x) => x.supplier === supplier) ?? [];
  const ci = purCiFrom(component, supplier, t, listed, data, r3);
  if (ci === null) return null;
  const v = t.agreedReliability, is = (x: number) => Math.abs(x - v) < 1e-9;
  const measured = is(b.terms.agreedReliability) || !r3.length || tables(data).purchasing.some((x) => x.supplier === supplier && x.field === 'agreedReliability' && is(Number(x.value))) || r3.some((x) => is(x.value) && !x.curve);
  return { ci, curve: !measured };
}

/**
 * CI NCC khi reliability cam kết nằm NGOÀI khoảng đã đo (round chưa đo ở R3): giữ CI ở mức đo gần nhất (không ngoại suy) — ƯỚC LƯỢNG.
 * Chỉ dùng khi purCiR3 trả null. Trước 24/12 rơi thẳng về CI niêm yết (Squeeze 82% đắt hơn 83% → ROI nhảy 0,8 điểm).
 */
export function purCiNearest(component: ComponentKey, supplier: string, t: PurchasingTerms, listed: PurchasingTerms, data?: Round0Data): { ci: number; agreedReliability: number } | null {
  const b = purTableBase(component, supplier, listed, data);
  if (!b) return null;
  const xs = [b.terms.agreedReliability, ...tables(data).purchasing.filter((x) => x.supplier === supplier && x.field === 'agreedReliability').map((x) => Number(x.value)).filter((x) => x < 0.9999)];
  const agreedReliability = Math.min(Math.max(t.agreedReliability, Math.min(...xs)), Math.max(...xs));
  const ci = purCiFromTable(component, supplier, { ...t, agreedReliability }, listed, data);
  return ci === null ? null : { ci, agreedReliability };
}

/** Lead time game hiển thị khi đổi transport (bảng CI có cột lead time). */
export function purLeadTimeFromTable(supplier: string, transport: string, data?: Round0Data): number | null {
  const p = tables(data).purchasing.find((x) => x.supplier === supplier && x.field === 'transport' && String(x.value).toLowerCase() === transport.toLowerCase());
  return p?.leadTimeDays ?? null;
}

/**
 * Số pallet / 1 xe FTL suy ra từ phí vận chuyển THẬT Round 1 — CHỈ cho nguyên liệu R1 đi FTL (PET, Philyp Jones).
 * Người dùng chốt 28/11: chỉ áp cho dòng FTL của PET; nguyên liệu khác giữ số sheet (30).
 * Cách suy: số xe/chuyến = (phí vận chuyển ÷ 1,105 ÷ số chuyến − phí mỗi chuyến) ÷ giá 1 xe; pallet/chuyến = cỡ đơn ÷ đv/pallet.
 * Phí game gồm phí hành chính 10,5% (TRANSPORT.adminShare, 07/12) → bỏ trước khi suy, vì transportModel cộng lại:
 * R1: (94.074 ÷ 1,105 ÷ 10,3 − 100) ÷ 500 ≈ 16,33 xe cho 488,6 pallet → ≈ 29,9 pallet/xe (≈ 30 của game; trước khi biết
 * phí 10,5% suy ra 27,0 — chênh này chính là phí hành chính).
 */
export function palletsPerFtlR1(component: ComponentKey, specCostPerShipment: number | undefined, specCostPerFull: number | undefined, unitsPerPallet: number | undefined): number | null {
  const d = r1.decisions.purchasing[component];
  const s = r1.suppliers[component];
  if (!d || !s || !/ftl/i.test(d.tradeUnit) || !specCostPerShipment || !specCostPerFull || !unitsPerPallet || s.deliveries <= 0) return null;
  const trucks = (s.transportCosts / (1 + TRANSPORT.adminShare) / s.deliveries - specCostPerShipment) / specCostPerFull;
  const pallets = s.orderSize / unitsPerPallet;
  return trucks > 0 ? pallets / trucks : null;
}
