// Sales — nhu cầu và đặc điểm đơn hàng cho Ops; M3: service level → penalty → realized revenue; ô hợp đồng từng khách
// (trade unit, order deadline, SL type, SL hứa, shelf life, payment term, promotional pressure, promotion horizon, CI game).
// Lựa chọn / khoảng đọc từ tab 6 "LỰA CHỌN HỢP ĐỒNG SALES". R2: shortage rule (ord.mgmt), SKU bán cho khách (cat.mgmt, soldTo).
import type { Round0Data, SalesOption, SalesOptionKey, SkuKey } from '../data/types';
import type { Inputs, SalesCiBasis, SalesCiSteps, SalesCustomerResult, SalesCustomerTerms, SalesResults, ScResults } from './types';
import { adherenceSlSlope } from './supplyChain';
import { COEFFS } from './assumptions';
import { horizonCiDelta, mccBenefit } from './round3';
import { ROUND } from './rules';
import { promotionCiDelta, salesCiFromTable, salesSlCurve } from './ciLookup';
import type { SlNeo } from './neoR2';

export const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];

/** Category management (R2): khóa ô "Khách|SKU". */
export const catKey = (customer: string, sku: SkuKey) => `${customer}|${sku}`;
/** Khách còn được giao SKU (cat.mgmt còn tick). Không truyền inputs / không có ô → như R0. */
export function soldTo(inputs: Inputs | undefined, customer: string, sku: SkuKey): boolean {
  return !inputs?.sales?.catMgmtOff?.includes(catKey(customer, sku));
}
/** Ô cat.mgmt mở: cặp khách × SKU có nhu cầu R0 (R2_Sales_catmgmt: Convi × 3 SKU 1L khóa = Convi không mua 1L). */
export function catMgmtCells(data: Round0Data): { customer: string; sku: SkuKey }[] {
  return data.sales.customerProduct.filter((r) => r.demandPerWeek > 0).map((r) => ({ customer: r.customer, sku: r.sku }));
}

/** Giá vốn/đv R0 = giá bán TB − gross margin/đv (dùng để quy start-up loss ra €). */
export function unitCostBySku(data: Round0Data): Record<SkuKey, number> {
  return Object.fromEntries(data.sales.productResults.map((p) => [p.sku, p.avgPrice - p.gmPerUnit])) as Record<SkuKey, number>;
}

export function obsoleteBySku(data: Round0Data): Record<SkuKey, number> {
  return Object.fromEntries(data.sales.productResults.map((p) => [p.sku, p.obsolete])) as Record<SkuKey, number>;
}

export type PickUnit = 'pallet' | 'layer' | 'case';

export interface CustomerPicking {
  customer: string;
  pickUnit: PickUnit;
  orderLinesPerWeek: number;
  palletsPerWeek: number;
  layersPerPallet: number; // trung bình theo nhu cầu
  casesPerPallet: number;
}

export function pickUnitOf(tradeUnit: string): PickUnit {
  const t = tradeUnit.toLowerCase();
  if (t.includes('layer')) return 'layer';
  if (t.includes('case') || t.includes('thùng') || t.includes('box')) return 'case';
  return 'pallet';
}

// ======================= Ô hợp đồng Sales: lựa chọn đọc từ sheet =======================
const normMemo = new Map<string, string>(); // tập chuỗi nhỏ, cố định (tên ô, mức chọn) → nhớ lại cho nhanh
const normTxt = (x: unknown) => {
  const k = String(x ?? '');
  let v = normMemo.get(k);
  if (v === undefined) { v = k.normalize('NFC').trim().toLowerCase(); if (normMemo.size < 5000) normMemo.set(k, v); }
  return v;
};

export function salesOption(data: Round0Data, key: SalesOptionKey): SalesOption | undefined {
  return data.sales.options.find((o) => o.key === key);
}

/** "20:00" (bảng hợp đồng) và "20.00" (khối lựa chọn) → phút trong ngày; không đọc được → null. */
export function deadlineMinutes(v: string): number | null {
  const m = String(v).trim().match(/^(\d{1,2})[.:h](\d{2})$/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}


/**
 * Điểm SL (tuyệt đối) khách thiếu thêm mỗi giờ order deadline sau 12.00 — ước lượng. Mặc định: COEFFS.deadlineShortagePerHour (11/12, 3 round);
 * vòng chính thức khi bật COEFFS.deadlineOfficialRule: COEFFS.deadlineShortagePerHourOfficial (18/12: fit official R1, kiểm R2 — cùng SKU, SAVE 20.00 thấp hơn Convi 12.00 ≈ 2,1–2,7 điểm
 * ở R0 / R1 / R2 và không co khi hết thiếu hàng; ASSUMPTIONS 58).
 */
export function deadlinePerHour(data?: { meta?: { dataset?: string } }): number {
  return deadlineOfficialOn(data) ? COEFFS.deadlineShortagePerHourOfficial.value : COEFFS.deadlineShortagePerHour.value;
}
/** Vòng chính thức + công tắc COEFFS.deadlineOfficialRule bật (TẮT: 19/12 xác định 0,0028 là phần bù cho lỗi gộp SL — ASSUMPTIONS 61).
 *  Khi bật COEFFS.customerSlLineWeights (19/12) thì không dùng: 0,0028 là phần bù cho lỗi gộp SL theo đơn vị (ASSUMPTIONS 61). */
export function deadlineOfficialOn(data?: { meta?: { dataset?: string } }): boolean {
  return data?.meta?.dataset === 'official' && COEFFS.deadlineOfficialRule.value >= 0.5 && !customerSlLinesOn();
}
/** Công tắc 19/12: gộp SL SKU → SL khách theo dòng đơn, cộng thẳng (BẬT từ 19/12 — CEO giao Claude chọn; ASSUMPTIONS 61–62). */
export function customerSlLinesOn(): boolean {
  return COEFFS.customerSlLineWeights.value >= 0.5;
}

/**
 * Số dòng đơn/tuần của từng cặp khách × SKU ở R0 — số game chỉ có tổng theo khách (tab 6, kết quả theo khách) và theo SKU (theo sản phẩm),
 * không có từng cặp → ước lượng bằng IPF (khớp lần lượt tổng theo khách và theo SKU, khởi đầu 1 cho mỗi cặp có bán, 200 vòng).
 * Thiếu số dòng → trọng số đều (1). Dùng làm trọng số khi gộp SL order lines của SKU thành SL của khách (ASSUMPTIONS 61).
 */
const lineWeightCache = new WeakMap<object, Record<string, Record<string, number>>>();
export function customerSkuLineWeights(data: Round0Data): Record<string, Record<string, number>> {
  const hit = lineWeightCache.get(data);
  if (hit) return hit;
  const m: Record<string, Record<string, number>> = {};
  for (const x of data.sales.customerProduct) (m[x.customer] ??= {})[x.sku] = 1;
  const custLines = Object.fromEntries(data.sales.customerResults.map((c) => [c.customer, c.orderLinesPerWeek]));
  const skuLines = Object.fromEntries(data.sales.productResults.map((p) => [p.sku, p.orderLinesPerWeek]));
  const ok = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v > 0;
  const usable = Object.keys(m).every((c) => ok(custLines[c])) && Object.values(m).every((row) => Object.keys(row).every((s) => ok(skuLines[s])));
  if (usable) {
    for (let it = 0; it < 200; it++) {
      for (const c of Object.keys(m)) {
        const tot = Object.values(m[c]).reduce((a, b) => a + b, 0);
        for (const s of Object.keys(m[c])) m[c][s] *= custLines[c] / tot;
      }
      for (const s of Object.keys(skuLines)) {
        let tot = 0;
        for (const c of Object.keys(m)) if (m[c][s] !== undefined) tot += m[c][s];
        if (tot > 0) for (const c of Object.keys(m)) if (m[c][s] !== undefined) m[c][s] *= skuLines[s] / tot;
      }
    }
  }
  lineWeightCache.set(data, m);
  return m;
}

/** Order deadline muộn → thiếu SL thêm (cộng thẳng): deadlinePerHour(data) × số giờ sau 12.00 (ước lượng, ASSUMPTIONS mục 45, 58). */
export function deadlineShortage(v: string, data?: { meta?: { dataset?: string } }): number {
  const m = String(v).match(/(\d{1,2})[.:h](\d{2})/);
  if (!m) return 0;
  let h = Number(m[1]) + Number(m[2]) / 60;
  if (/pm/i.test(String(v)) && h < 12) h += 12;
  return deadlinePerHour(data) * Math.max(0, h - 12);
}

/** Lựa chọn của sheet trùng với giá trị hợp đồng R0 (so theo nghĩa: giờ theo phút, chữ không phân biệt hoa thường). */
function matchChoice(key: SalesOptionKey, choices: string[] | null | undefined, v: string): string | null {
  if (!choices) return null;
  if (key === 'orderDeadline') { const m = deadlineMinutes(v); return choices.find((c) => m !== null && deadlineMinutes(c) === m) ?? null; }
  return choices.find((c) => normTxt(c) === normTxt(v)) ?? null;
}

/** Điều khoản R0 của từng khách, viết bằng đúng chuỗi lựa chọn của sheet (nếu khối lựa chọn có). */
export function baselineSalesTerms(data: Round0Data): Record<string, SalesCustomerTerms> {
  const ch = (k: SalesOptionKey) => salesOption(data, k)?.choices;
  const pick = (k: SalesOptionKey, v: string) => matchChoice(k, ch(k), v) ?? v;
  return Object.fromEntries(data.sales.contracts.map((c) => [c.customer, {
    serviceLevelType: pick('serviceLevelType', c.serviceLevelType),
    serviceLevel: c.serviceLevel,
    shelfLife: c.shelfLife,
    paymentTermWeeks: c.paymentTermWeeks,
    promotionalPressure: pick('promotionalPressure', c.promotionalPressure),
    promotionHorizon: pick('promotionHorizon', c.promotionHorizon),
    tradeUnit: pick('tradeUnit', c.tradeUnit),
    orderDeadline: pick('orderDeadline', c.orderDeadline),
    ciGame: null,
    ...(data.newOptionsR3 ? { vmi: false } : {}), // Round 3
  }]));
}

/** Màn hình ord.mgmt R0: shortage rule (khối lựa chọn tab 6, ô chung cho 3 khách) + thứ tự khách (thứ tự bảng hợp đồng tab 6). */
export function baselineOrderMgmt(data: Round0Data): { shortageRule: string; customerPriority: string[] } {
  const o = salesOption(data, 'shortageRule');
  const r0 = o ? Object.values(o.r0).find((v) => typeof v === 'string' && v.trim() !== '') : undefined;
  return { shortageRule: typeof r0 === 'string' ? r0 : (o?.choices?.[0] ?? 'Proportional'), customerPriority: data.sales.contracts.map((c) => c.customer) };
}

export interface SalesOptionCheck { customer: string; field: string; optionValue: string | number | null; contractValue: string | number; same: boolean; inChoices: boolean }

/** Đối chiếu giá trị R0 trong khối lựa chọn với bảng hợp đồng (cùng tab 6) và với danh sách lựa chọn / khoảng. */
export function salesOptionChecks(data: Round0Data): SalesOptionCheck[] {
  const out: SalesOptionCheck[] = [];
  const pctKeys: SalesOptionKey[] = ['serviceLevel', 'shelfLife'];
  for (const o of data.sales.options) {
    for (const c of data.sales.contracts) {
      const cv = (c as unknown as Record<string, string | number>)[o.key];
      if (cv === undefined || o.key === 'shortageRule') continue;
      const ov = o.r0[c.customer] ?? null;
      let same: boolean;
      if (ov === null) same = false;
      else if (pctKeys.includes(o.key)) same = typeof ov === 'number' && Math.abs(ov / 100 - Number(cv)) < 1e-9;
      else if (o.key === 'paymentTermWeeks') same = Number(ov) === Number(cv);
      else if (o.key === 'orderDeadline') same = deadlineMinutes(String(ov)) !== null && deadlineMinutes(String(ov)) === deadlineMinutes(String(cv));
      else same = normTxt(ov) === normTxt(cv);
      const inChoices = ov === null ? false
        : o.choices ? o.choices.some((x) => normTxt(x) === normTxt(ov))
        : o.range ? typeof ov === 'number' && ov >= o.range.min && ov <= o.range.max
        : true;
      out.push({ customer: c.customer, field: o.field, optionValue: ov, contractValue: cv, same, inChoices });
    }
  }
  return out;
}

const TU_RANK: Record<PickUnit, number> = { case: 0, layer: 1, pallet: 2 };
/** Vị trí của lựa chọn trong danh sách sheet (−1 nếu không có). */
const idxOf = (xs: string[] | null | undefined, v: string) => (xs ?? []).findIndex((x) => normTxt(x) === normTxt(v));
const stepIdx = (xs: string[] | null | undefined, from: string, to: string) => { const a = idxOf(xs, from), b = idxOf(xs, to); return a >= 0 && b >= 0 ? b - a : 0; };

/** Thứ tự mức promotion theo % nhu cầu thêm (đọc từ sheet), thấp → cao. */
function promoOrder(data: Round0Data): string[] {
  const o = salesOption(data, 'promotionalPressure');
  const lv = o?.levels ?? {};
  return [...(o?.choices ?? [])].sort((a, b) => ((lv[a]?.min ?? 0) + (lv[a]?.max ?? 0)) - ((lv[b]?.min ?? 0) + (lv[b]?.max ?? 0)));
}

/**
 * Số bậc thay đổi so với R0, dương = hướng làm CI TĂNG theo Info Center (tab 6 cột "Tác động"):
 * trade unit nhỏ hơn; deadline muộn hơn; SL hứa cao hơn (điểm %); SL type khó đo hơn (thứ tự sheet Units → Order lines → Orders — hướng CI là giả định);
 * shelf life cao hơn (điểm %); payment term dài hơn (tuần); promotion THẤP hơn; horizon ngắn hơn (thứ tự sheet Short → Middle → Long).
 */
export function ciSteps(data: Round0Data, cur: SalesCustomerTerms, r0: SalesCustomerTerms): SalesCiSteps {
  const order = [...(salesOption(data, 'orderDeadline')?.choices ?? [])].sort((a, b) => (deadlineMinutes(a) ?? 0) - (deadlineMinutes(b) ?? 0));
  const ia = order.indexOf(r0.orderDeadline), ib = order.indexOf(cur.orderDeadline);
  const z = (x: number) => (Math.abs(x) < 1e-12 ? 0 : x);
  return {
    tradeUnit: TU_RANK[pickUnitOf(r0.tradeUnit)] - TU_RANK[pickUnitOf(cur.tradeUnit)],
    orderDeadline: ia >= 0 && ib >= 0 ? ib - ia : 0,
    serviceLevel: z((cur.serviceLevel - r0.serviceLevel) * 100),
    serviceLevelType: stepIdx(salesOption(data, 'serviceLevelType')?.choices, r0.serviceLevelType, cur.serviceLevelType),
    shelfLife: z((cur.shelfLife - r0.shelfLife) * 100),
    paymentTerm: cur.paymentTermWeeks - r0.paymentTermWeeks,
    promotionalPressure: -stepIdx(promoOrder(data), r0.promotionalPressure, cur.promotionalPressure),
    promotionHorizon: -stepIdx(salesOption(data, 'promotionHorizon')?.choices, r0.promotionHorizon, cur.promotionHorizon),
  };
}

/** Hệ số CI (COEFFS) của từng loại bậc — đều = 0 theo người dùng chốt; đọc từ COEFFS LÚC GỌI (không chụp lúc import:
 *  script thử biến thể đổi COEFFS phải thấy tác dụng — phản biện lần 2 C2, 09/12). */
const ciCoef = (): Record<keyof SalesCiSteps, number> => ({
  tradeUnit: COEFFS.salesCiPerStepTradeUnit.value,
  orderDeadline: COEFFS.salesCiPerStepOrderDeadline.value,
  serviceLevel: COEFFS.salesCiPerPointServiceLevel.value,
  serviceLevelType: COEFFS.salesCiPerStepSlType.value,
  shelfLife: COEFFS.salesCiPerPointShelfLife.value,
  paymentTerm: COEFFS.salesCiPerWeekPaymentTerm.value,
  promotionalPressure: COEFFS.salesCiPerStepPromotion.value,
  promotionHorizon: COEFFS.salesCiPerStepPromotionHorizon.value,
});
/** Các khóa bậc làm đổi CI (để UI biết ghi chú "giá tăng" hay "giá giảm"). */
export const CI_STEP_KEYS = Object.keys(ciCoef()) as (keyof SalesCiSteps)[];

/** Điều khoản đang dùng của khách: ô nhập nếu có, ngược lại R0. */
function termsOf(data: Round0Data, inputs: Inputs | undefined, customer: string): SalesCustomerTerms {
  return inputs?.sales?.customers?.[customer] ?? baselineSalesTerms(data)[customer];
}

// ======================= Promotion → nhu cầu (ước lượng, neo R0) =======================
/**
 * Luật (tab 6 F63, đọc từ sheet): nhu cầu thêm None 0% · Light 0,5–1% · Middle 1,5–2% · Heavy 4–5,5%; khách Value for money ×2; cặp slowmover ×2.
 * App dùng ĐIỂM GIỮA khoảng và NEO vào % bán thêm nhờ khuyến mãi thực tế R0 của từng cặp khách × SKU (tab 6, đã gồm ×2 VfM / slowmover):
 *   bán thêm mới = bán thêm R0 × (điểm giữa mức mới ÷ điểm giữa mức R0);  nhu cầu = nhu cầu R0 × (1 + bán thêm mới) ÷ (1 + bán thêm R0).
 * Không cần tự xác định cặp nào là slowmover. Nếu mức R0 có điểm giữa 0 (None) → bán thêm mới = điểm giữa × (VfM ? 2 : 1) (không biết slowmover).
 */
export function promoMid(data: Round0Data, level: string): number | null {
  const lv = salesOption(data, 'promotionalPressure')?.levels;
  const key = Object.keys(lv ?? {}).find((k) => normTxt(k) === normTxt(level));
  return key && lv ? (lv[key].min + lv[key].max) / 2 : null;
}
/** baselineSalesTerms chỉ để ĐỌC trong vòng lặp nóng (nhớ theo bộ dữ liệu + hợp đồng; không trả ra ngoài nên không ai sửa được). */
const baseReadMemo = new WeakMap<object, { key: unknown; t: ReturnType<typeof baselineSalesTerms> }>();
function baselineTermsRead(data: Round0Data) {
  const h = baseReadMemo.get(data);
  if (h && h.key === data.sales.contracts) return h.t;
  const t = baselineSalesTerms(data);
  baseReadMemo.set(data, { key: data.sales.contracts, t });
  return t;
}
/**
 * Nhu cầu/tuần THẬT của một ô khách × mã ở mức khuyến mãi đã chơi (TB các vòng chính thức 1–3 dùng đúng mức đó); null = chưa vòng nào chơi mức này.
 * Vì sao: Round 2 và Round 3 cùng mức khuyến mãi thì 15 ô khách × mã ra cùng một nhu cầu (lệch ≤ 0,3%), còn điểm giữa khoảng của Info Center lệch tới 1,4%.
 */
const playedMemo = new WeakMap<object, Map<string, number | null>>();
export function playedDemand(data: Round0Data, customer: string, sku: SkuKey, level: string): number | null {
  const rounds = data.roundsPlayed;
  if (!rounds?.length) return null;
  let m = playedMemo.get(rounds);
  if (!m) { m = new Map(); playedMemo.set(rounds, m); }
  const key = `${customer}|${sku}|${normTxt(level)}`, hit = m.get(key);
  if (hit !== undefined) return hit;
  const xs = rounds.filter((r) => normTxt((r.inputs ?? data.slAnchorR2?.inputs)?.sales.customers[customer]?.promotionalPressure ?? '') === normTxt(level)).map((r) => r.game.demand[customer]?.[sku]).filter((x): x is number => typeof x === 'number');
  const v = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  m.set(key, v);
  return v;
}
/** Hệ số nhu cầu của cặp khách × SKU so với R0 (1 = không đổi). */
export function promoFactor(data: Round0Data, inputs: Inputs | undefined, customer: string, sku: SkuKey): number {
  if (!inputs) return 1;
  // Category management: bỏ tick → khách không được giao SKU → nhu cầu (và doanh thu, soạn hàng, phân phối) của cặp = 0 [luật game]
  if (!soldTo(inputs, customer, sku)) return 0;
  const t = termsOf(data, inputs, customer), t0 = baselineTermsRead(data)[customer];
  if (!t || !t0 || normTxt(t.promotionalPressure) === normTxt(t0.promotionalPressure)) return 1;
  const row = data.sales.customerProduct.find((r) => r.customer === customer && r.sku === sku);
  const k = data.sales.contracts.find((c) => c.customer === customer);
  const mNew = promoMid(data, t.promotionalPressure), m0 = promoMid(data, t0.promotionalPressure);
  if (!row || !k || mNew === null || m0 === null) return 1;
  // 26/12: mức khuyến mãi đã chơi ở Round 1–3 → lấy đúng nhu cầu thật của game (COEFFS.promoActualRule, ASSUMPTIONS 72)
  const real = COEFFS.promoActualRule.value >= 0.5 ? playedDemand(data, customer, sku, t.promotionalPressure) : null;
  if (real !== null && row.demandPerWeek > 0) return real / row.demandPerWeek;
  const u0 = row.promoUplift;
  const vfm = k.valueForMoney ? 2 : 1;
  // 18/12 — vòng CHÍNH THỨC (COEFFS.promoMidpointRuleOfficial = 1): đổi mức → bán thêm = điểm giữa mức mới × 2 (VfM) × 2 (slowmover) theo
  // luật sheet, KHÔNG neo % R0. Official R2 Light → Heavy: game 9,5 / 9,8 / 10,3% (Convi), 9,7–11,0% (SAVE) — điểm giữa × VfM = 9,5%;
  // neo R0 (u0 × 4,75 ÷ 0,75) chỉ ra 7,0–8,9% (vị trí trong khoảng của mức Light R0 KHÔNG giữ sang Heavy). Slowmover nhận ra khi % R0
  // vượt trần mức R0 × VfM (vd Super Mango 1L 1,1% > 1%). Trial chưa lần nào đổi mức → giữ cách neo (ASSUMPTIONS 59).
  if (m0 > 0 && data.meta?.dataset === 'official' && COEFFS.promoMidpointRuleOfficial.value >= 0.5) {
    const lv0 = salesOption(data, 'promotionalPressure')?.levels;
    const key0 = Object.keys(lv0 ?? {}).find((x) => normTxt(x) === normTxt(t0.promotionalPressure));
    const max0 = key0 && lv0 ? lv0[key0].max : 0;
    const slow = max0 > 0 && u0 > max0 * vfm + 1e-9 ? 2 : 1;
    return (1 + mNew * vfm * slow) / (1 + u0);
  }
  const u = m0 > 0 ? u0 * (mNew / m0) : mNew * vfm;
  return (1 + u) / (1 + u0);
}

/** Nhu cầu/tuần từng SKU: R0 (tab 3) × (Σ nhu cầu khách × SKU sau promotion ÷ Σ R0, tab 6). Không truyền inputs → R0. */
export function demandBySku(data: Round0Data, inputs?: Inputs): Record<SkuKey, number> {
  const out = Object.fromEntries(data.products.map((p) => [p.key, p.demandPerWeek])) as Record<SkuKey, number>;
  if (!inputs) return out;
  for (const sku of Object.keys(out) as SkuKey[]) {
    const rows = data.sales.customerProduct.filter((r) => r.sku === sku);
    const w0 = rows.reduce((s, r) => s + r.demandPerWeek, 0);
    const w1 = rows.reduce((s, r) => s + r.demandPerWeek * promoFactor(data, inputs, r.customer, sku), 0);
    if (w0 > 0 && Math.abs(w1 - w0) > 1e-9 * w0) out[sku] *= w1 / w0;
  }
  return out;
}

/** Phần SKU khách còn mua (cat.mgmt) so với R0, theo số SKU. 1 = như R0. */
export function activeShare(data: Round0Data, inputs: Inputs | undefined, customer: string): number {
  const rows = data.sales.customerProduct.filter((r) => r.customer === customer && r.demandPerWeek > 0);
  return rows.length ? rows.filter((r) => soldTo(inputs, customer, r.sku)).length / rows.length : 1;
}

/** Giờ soạn hàng theo khách: trade unit lấy từ ô quyết định Sales, lượng theo promotion (không truyền inputs → hợp đồng R0). */
export function customerPicking(data: Round0Data, inputs?: Inputs): CustomerPicking[] {
  const prod = Object.fromEntries(data.products.map((p) => [p.key, p]));
  return data.sales.contracts.map((c) => {
    const rows = data.sales.customerProduct.filter((r) => r.customer === c.customer).map((r) => ({ ...r, demandPerWeek: r.demandPerWeek * promoFactor(data, inputs, c.customer, r.sku) }));
    const res = data.sales.customerResults.find((r) => r.customer === c.customer);
    const units = rows.reduce((s, r) => s + r.demandPerWeek, 0) || 1;
    const pallets = rows.reduce((s, r) => s + r.demandPerWeek / prod[r.sku].unitsPerPallet, 0);
    const layersPerPallet = rows.reduce((s, r) => s + (r.demandPerWeek / units) * (prod[r.sku].unitsPerPallet / prod[r.sku].unitsPerLayer), 0);
    const casesPerPallet = rows.reduce((s, r) => s + (r.demandPerWeek / units) * (prod[r.sku].unitsPerPallet / prod[r.sku].unitsPerCase), 0);
    return {
      customer: c.customer,
      pickUnit: pickUnitOf(termsOf(data, inputs, c.customer).tradeUnit),
      // Số dòng đơn giữ R0 (promotion làm dòng to hơn, không thêm dòng — ước lượng). Cat.mgmt bỏ SKU → dòng đơn × (số SKU còn bán ÷ số SKU R0) [ước lượng]
      orderLinesPerWeek: (res?.orderLinesPerWeek ?? 0) * activeShare(data, inputs, c.customer),
      palletsPerWeek: pallets,
      layersPerPallet,
      casesPerPallet,
    };
  });
}

/**
 * Shelf life dùng để tính tuổi tồn cho phép của SKU (ô Sales; không truyền inputs → R0). null = không có khách.
 * Bộ trial: mức CAO NHẤT trong các khách mua. Vòng chính thức (25/12, COEFFS.shelfLifeByCustomer): TRUNG BÌNH theo lượng bán, vì hàng quá già
 * với khách khó vẫn giao được cho khách dễ. Ba khách hứa bằng nhau → hai cách ra đúng cùng một số.
 */
export function requiredShelfLife(data: Round0Data, inputs: Inputs | undefined, sku: SkuKey): number | null {
  const rows = data.sales.customerProduct.filter((r) => r.sku === sku && soldTo(inputs, r.customer, sku)).map((r) => ({ s: termsOf(data, inputs, r.customer)?.shelfLife, w: r.demandPerWeek * promoFactor(data, inputs, r.customer, sku) })).filter((x): x is { s: number; w: number } => typeof x.s === 'number');
  if (!rows.length) return null;
  const max = Math.max(...rows.map((x) => x.s)), k = data.slAnchorR2 ? COEFFS.shelfLifeByCustomer.value : 0, w = rows.reduce((n, x) => n + x.w, 0);
  if (k <= 0 || w <= 0 || rows.every((x) => x.s === max)) return max;
  return max + k * (rows.reduce((n, x) => n + x.w * x.s, 0) / w - max);
}
/** SL hứa cao nhất trong các khách mua SKU (ô Sales). */
export function requiredServiceLevel(data: Round0Data, inputs: Inputs | undefined, sku: SkuKey): number | null {
  const buyers = [...new Set(data.sales.customerProduct.filter((r) => r.sku === sku && soldTo(inputs, r.customer, sku)).map((r) => r.customer))];
  const vals = buyers.map((c) => termsOf(data, inputs, c)?.serviceLevel).filter((x): x is number => typeof x === 'number');
  return vals.length ? Math.max(...vals) : null;
}

/** SL type → chỉ số đo tương ứng của tab 6 (Units = SL pieces). */
export type SlMeasure = 'pieces' | 'orderLines' | 'orders';
export function slMeasureOf(type: string): SlMeasure {
  const t = normTxt(type);
  if (t.includes('unit') || t.includes('piece')) return 'pieces';
  if (t.includes('line')) return 'orderLines';
  return 'orders';
}

// ======================= M3: service level → penalty → realized revenue =======================
/**
 * ĐÃ KIỂM CHỨNG bằng R0: doanh thu khách (tab 6) = contracted + penalty (tab 2) — khớp đúng cả 3 khách;
 * penalty ≈ contracted × (1 − attained CI ÷ CI) (lệch 0,05–0,77% do CI làm tròn 3 chữ số).
 * ƯỚC LƯỢNG (game không công bố công thức penalty):
 *  - SL của khách (pieces / order lines / orders) = SL R0 tab 6 + TB (theo nhu cầu khách × SKU) của thay đổi SL TP từng SKU;
 *  - mức thiếu = max(0, SL hứa − SL theo LOẠI ĐO đang hứa (ô Sales)); R0: 95% − SL order lines;
 *  - penalty = penalty R0 của khách × (contracted ÷ contracted R0) × (mức thiếu mới ÷ mức thiếu R0)^mũ (COEFFS, mũ = 1).
 *    Neo TỪNG KHÁCH (tỷ lệ penalty/điểm thiếu R0 khác nhau: 5,1% / 2,5% / 1,9% contracted). Đạt hoặc vượt SL hứa → THƯỞNG contracted × COEFFS.salesBonusRate (hiệu chỉnh R1).
 *    TỪ 03/12 đây là CÁCH DỰ PHÒNG: mặc định dùng luật bảng CI (tableRuleRate bên dưới) khi khách có bảng SL và SL nằm trong khoảng đo.
 *    Đổi SL type → không có dữ liệu R0 cho loại đo khác → cờ "ngoài vùng dữ liệu R0" nếu còn thiếu.
 *  - Contracted sales = contracted R0 × (Σ nhu cầu × giá sau promotion ÷ R0) × (CI ÷ CI R0). CI = "CI game hiển thị" nếu đội nhập;
 *    bỏ trống mà đã đổi điều khoản → CI R0 × (1 + Σ hệ số COEFFS × bậc) (người dùng chốt hệ số = 0).
 *  - Chặn penalty ≤ contracted (doanh thu khách ≥ 0). Mức thiếu > COEFFS.outOfRangeFactor × mức thiếu R0 hoặc bị chặn → "ngoài vùng dữ liệu R0".
 *  - Attained CI kịch bản = attained CI R0 (tab 6) × (revenue mới ÷ revenue R0) → baseline = đúng ô tab 6.
 *  - Phải thu (AR) = revenue khách ÷ 26 × payment term khách; Investment "Payment terms" = R0 + Δ AR (ước lượng, neo 365.589).
 */
// Hệ số ước lượng: chỉ đọc từ COEFFS (src/model/assumptions.ts) — sửa ở đó khi có dữ liệu trial
let tableRule = true;
/** Bật/tắt luật phạt/thưởng theo bảng CI (so sánh trong test; mặc định bật). Tắt → cách cũ (mũ phạt + thưởng phẳng). */
export function setSalesTableRule(on: boolean) { tableRule = on; }
// Thưởng theo bảng (½ độ tăng CI): BẬT 03/12 (người dùng đồng ý — khớp 3/3 khách trial R1, official chưa kiểm).
// Tắt → thưởng phẳng COEFFS.salesBonusRate như cũ.
let bonusTableRule = true;
export function setSalesBonusTableRule(on: boolean) { bonusTableRule = on; }

/** Sửa ô hợp đồng khách trên web: CI game đội tự gõ là số của điều khoản cũ → bỏ, để tra bảng Negotiate theo điều khoản mới. */
export function editCustomer(t: SalesCustomerTerms, patch: Partial<SalesCustomerTerms>): SalesCustomerTerms {
  const n = { ...t, ...patch };
  const moved = (Object.keys(patch) as (keyof SalesCustomerTerms)[]).some((k) => k !== 'ciGame' && patch[k] !== t[k]);
  return moved && t.ciGame !== null && !('ciGame' in patch) ? { ...n, ciGame: null } : n;
}

/**
 * Luật attained CI theo BẢNG CI SL của game (03/12, tài liệu mentor VSCC + kiểm bằng trial R1/R2, official R0):
 *  thiếu SL → attained = CI − m × (CI − CI_bảng(SL đạt)), m = COEFFS.salesPenaltyCiMultiplier (2);
 *  vượt SL → attained = CI + b × (CI_bảng(SL đạt) − CI), b = COEFFS.salesBonusCiShare (½).
 *  Đường CI_bảng của kịch bản = đường bảng (đo quanh hợp đồng R0) dịch theo CI kịch bản tại SL hứa (CI cộng dồn).
 *  TRẦN: attained CI tụt tối đa COEFFS.salesPenaltyMaxCiDrop (0,30 điểm CI; official R0 SAVE đúng 0,300000 — 09/12).
 *  NEO R0 từng khách: phần phạt × k, k = phạt R0 sheet ÷ phạt luật ở R0 (Super 0,97, Convi 0,96; SAVE 1,00 nhờ trần,
 *  trước 09/12 là 0,77 vì thiếu trần) → baseline đúng sheet.
 *  Trả null (dùng cách cũ) khi: khách không có bảng SL, SL ngoài khoảng đo, đổi SL type / promotion.
 */
function tableRuleRate(data: Round0Data, k: { customer: string; serviceLevel: number; contractIndex: number }, t: SalesCustomerTerms, t0: SalesCustomerTerms,
  ci: number, slMeasured: number, slMeasuredR0: number, penaltyRateR0: number): { rate: number; anchor: number } | null {
  if (!tableRule || ci <= 0 || k.contractIndex <= 0) return null;
  // Horizon: R3 đã đo CI từng mức → chỉ dịch đường CI như promotion; chưa đo → cách cũ
  if (normTxt(t.serviceLevelType) !== normTxt(t0.serviceLevelType) || horizonCiDelta(data, k.customer, t, t0) === null) return null;
  // Promotion: CI cộng dồn (game kiểm tổ hợp SL + promotion lệch 0,0000, R2_Sales_negotiate) → đường CI theo SL không đổi hình dạng,
  // chỉ dịch. Dùng được luật bảng khi bảng CÓ mức promotion đó (official R2); ngược lại giữ cách cũ.
  if (normTxt(t.promotionalPressure) !== normTxt(t0.promotionalPressure) && promotionCiDelta(k.customer, t, t0, data) === null) return null;
  const f = salesSlCurve(k.customer, k.serviceLevel, k.contractIndex, data);
  if (!f) return null;
  const fProm = f(t.serviceLevel), fAch = f(slMeasured), fAch0 = f(slMeasuredR0);
  if (fProm === null || fAch === null || fAch0 === null) return null;
  const m = COEFFS.salesPenaltyCiMultiplier.value, b = COEFFS.salesBonusCiShare.value, cap = COEFFS.salesPenaltyMaxCiDrop.value;
  const drop = (x: number) => Math.min(cap, m * x); // điểm CI bị trừ khi thiếu SL (có trần)
  // Neo R0: tỷ lệ phạt sheet ÷ tỷ lệ phạt theo luật (R0 thiếu SL); R0 không thiếu → 1
  const g0 = fAch0; // f(SL hứa R0) = 0
  const ruleRate0 = g0 < 0 ? drop(-g0) / k.contractIndex : 0;
  const anchor = ruleRate0 > 1e-9 && penaltyRateR0 > 0 ? penaltyRateR0 / ruleRate0 : 1;
  const g = fAch - fProm; // CI_bảng(SL đạt) − CI(SL hứa), cùng gốc dịch
  const rate = g < 0 ? (drop(-g) * anchor) / ci : -(b * g) / ci; // dương = phạt (tỷ lệ contracted), âm = thưởng
  return { rate, anchor };
}

/** Tỷ lệ attained CI kịch bản ÷ R0 theo công thức CI × doanh thu ÷ contracted (1 khi không đổi gì). */
function attainedRatio(ci: number, revenue: number, contracted: number, ci0: number, revenue0: number, contracted0: number): number {
  const now = contracted !== 0 ? (ci * revenue) / contracted : 0;
  const base = contracted0 !== 0 ? (ci0 * revenue0) / contracted0 : 0;
  return base !== 0 ? now / base : 1;
}

/** `distK`: tiền phân phối thật ÷ model từng khách, đo ở Round 1–3 (neoVong.ts); trống = 1. */
export function simulateSales(data: Round0Data, sc: ScResults, inputs?: Inputs, priorityShare: number = COEFFS.shortagePriorityShare.value, neo: SlNeo | null = null, distK?: Record<string, number>): SalesResults {
  const baseTerms = baselineSalesTerms(data);
  const coef = ciCoef();
  const fin = (label: string) => data.finance.lines.find((l) => l.label.normalize('NFC') === label.normalize('NFC'))?.value ?? null;
  // SL SKU (pieces / order lines): R0 và kịch bản → mức thiếu theo khách co giãn TỶ LỆ (không cộng thẳng):
  // R1 game: F&G order lines 91,2 → 95,9 trong khi TB gia quyền SKU chỉ +2,8 điểm → cộng thẳng đánh giá thấp mức cải thiện.
  const skuSl = Object.fromEntries(sc.products.map((p) => [p.sku, { p0: p.slPiecesR0, p: p.slPiecesEst, ol0: p.sheet.slOrderLines.r0 ?? p.slPiecesR0, ol: p.sheet.slOrderLines.value ?? p.slPiecesEst }])) as Record<SkuKey, { p0: number; p: number; ol0: number; ol: number }>;
  const skuSlFor = inputs ? shortageAllocation(data, inputs, skuSl, priorityShare) : (_c: string, sku: SkuKey) => skuSl[sku];
  const slOf = (r: { slPieces: number; slOrderLines: number; slOrders: number }, type: string) => { const m = slMeasureOf(type); return m === 'pieces' ? r.slPieces : m === 'orderLines' ? r.slOrderLines : r.slOrders; };
  // Tỷ lệ penalty/điểm thiếu TB của R0 — chỉ dùng khi một khách R0 KHÔNG thiếu (penalty R0 = 0) mà kịch bản thiếu
  const rates: number[] = [];
  const pre = data.sales.contracts.map((k) => {
    const r = data.sales.customerResults.find((x) => x.customer === k.customer)!;
    const contractedR0 = fin(`Contracted sales – ${k.customer}`) ?? r.revenue;
    const penaltyR0 = fin(`Penalty service level – ${k.customer}`) ?? r.revenue - contractedR0;
    const shortfallR0 = Math.max(0, k.serviceLevel - slOf(r, k.serviceLevelType));
    if (shortfallR0 > 0 && contractedR0 > 0) rates.push(-penaltyR0 / contractedR0 / shortfallR0);
    // Contract index: số game nếu đội nhập; ngược lại R0 × (1 + Σ hệ số × bậc) — ước lượng (COEFFS, = 0)
    const t0 = baseTerms[k.customer], t = termsOf(data, inputs, k.customer);
    const steps = ciSteps(data, t, t0);
    const termsChanged = CI_STEP_KEYS.some((x) => steps[x] !== 0) || t.tradeUnit !== t0.tradeUnit || t.orderDeadline !== t0.orderDeadline
      || normTxt(t.serviceLevelType) !== normTxt(t0.serviceLevelType) || normTxt(t.promotionalPressure) !== normTxt(t0.promotionalPressure) || normTxt(t.promotionHorizon) !== normTxt(t0.promotionHorizon);
    // CI: số game đội nhập > bảng CI game R2 (Negotiate từng ô, cộng dồn) > R0 × (1 + hệ số COEFFS × bậc)
    const ciTable = t.ciGame === null && termsChanged ? salesCiFromTable(k.customer, t, t0, k.contractIndex, data) : null;
    const ciRaw = t.ciGame !== null ? t.ciGame : ciTable !== null ? ciTable : k.contractIndex * (1 + CI_STEP_KEYS.reduce((s, x) => s + coef[x] * steps[x], 0));
    // CI cộng dồn có thể ra ÂM khi gộp nhiều điều khoản rẻ (fuzz 12/12: Super SL 77% + shelf life/payment thấp → −0,050 → contracted âm,
    // "phạt" thành cộng tiền). Game chưa đo vùng này (điểm bảng thấp nhất 0,123) → chặn 0, gắn "ước lượng", yêu cầu nhập CI game.
    const ciFloored = t.ciGame === null && ciRaw < 0;
    const ci = (ciFloored ? 0 : ciRaw) + mccBenefit(inputs, data).ci; // R3 MCC: mặc định 0 (thiếu dữ liệu)
    const ciBasis: SalesCiBasis = t.ciGame !== null ? 'game' : ciFloored ? 'estimate' : ciTable !== null ? 'table' : termsChanged ? 'estimate' : 'sheet';
    const ciRatio = k.contractIndex > 0 ? ci / k.contractIndex : 1;
    // Promotion → lượng bán (giá bán từng cặp khách × SKU, tab 6)
    const rows = data.sales.customerProduct.filter((x) => x.customer === k.customer);
    const demandR0 = rows.reduce((s, x) => s + x.demandPerWeek, 0);
    const demand = rows.reduce((s, x) => s + x.demandPerWeek * promoFactor(data, inputs, k.customer, x.sku), 0);
    const v0 = rows.reduce((s, x) => s + x.demandPerWeek * x.price, 0);
    const v1 = rows.reduce((s, x) => s + x.demandPerWeek * x.price * promoFactor(data, inputs, k.customer, x.sku), 0);
    const scale = (v0 > 0 ? v1 / v0 : 1) * ciRatio;
    const same = Math.abs(scale - 1) < 1e-12;
    const contracted = same ? contractedR0 : contractedR0 * scale;
    return { k, r, t, t0, steps, ciBasis, ci, ciStale: ciFloored || (termsChanged && t.ciGame === null && ciTable === null), contractedR0, contracted, penaltyR0Scaled: same ? penaltyR0 : penaltyR0 * scale, penaltyR0, shortfallR0, demandR0, demand };
  });
  const avgRate = rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : 0;

  // M4: phí phân phối ∝ pallet giao/tuần (promotion đổi lượng); neo số tab 6 từng khách (≈ €22,09/pallet R0, khác luật €31 — xem ASSUMPTIONS mục 21)
  const pick = customerPicking(data, inputs), pick0 = customerPicking(data);
  const customers: SalesCustomerResult[] = pre.map(({ k, r, t, t0, steps, ciBasis, ci, ciStale, contractedR0, contracted, penaltyR0Scaled, penaltyR0, shortfallR0, demandR0, demand }) => {
    // Cat.mgmt: SKU khách không còn mua không tính vào SL của khách (cả mốc R0 và kịch bản, cùng trọng số)
    const allRows = data.sales.customerProduct.filter((x) => x.customer === k.customer);
    const kept = allRows.filter((x) => soldTo(inputs, k.customer, x.sku));
    const rows = kept.length ? kept : allRows;
    const w = rows.reduce((s, x) => s + x.demandPerWeek, 0);
    const wAvgSku = (f: (v: { p0: number; p: number; ol0: number; ol: number }) => number) => (w > 0 ? rows.reduce((s, x) => s + x.demandPerWeek * (skuSl[x.sku] ? f(skuSlFor(k.customer, x.sku)) : 0), 0) / w : 0);
    const shortP0 = 1 - wAvgSku((v) => v.p0), shortP = 1 - wAvgSku((v) => v.p);
    const shortL0 = 1 - wAvgSku((v) => v.ol0), shortL = 1 - wAvgSku((v) => v.ol);
    const clip = (x: number) => Math.min(1, Math.max(0, x));
    // Mức thiếu của khách = phần do order deadline (cộng thẳng, không co) + phần còn lại của R0 × (mức thiếu SKU gia quyền mới ÷ R0)^mũ
    // (COEFFS.customerShortageExp, deadlinePerHour: trial / official). Phần deadline đo theo order lines; pieces / orders theo tỷ lệ thiếu R0 của khách.
    const dl0 = deadlineShortage(t0.orderDeadline, data), dl1 = deadlineShortage(t.orderDeadline, data);
    const scaled = (r0v: number, s0: number, s1: number, ol0: number) => {
      const m = 1 - ol0 > 1e-9 ? (1 - r0v) / (1 - ol0) : 1; // phần deadline của thước đo này
      const d0 = Math.min(1 - r0v, dl0 * m), d1 = dl1 * m;
      if (Math.abs(s1 - s0) < 1e-12 && Math.abs(d1 - d0) < 1e-12) return r0v;
      const rest = 1 - r0v - d0;
      return s0 > 1e-9 ? clip(1 - d1 - rest * Math.pow(s1 / s0, COEFFS.customerShortageExp.value)) : clip(r0v - (s1 - s0) - (d1 - d0));
    };
    // Công tắc 19/12 (COEFFS.customerSlLineWeights, ASSUMPTIONS 61): order lines gộp theo DÒNG đơn từng cặp (IPF từ tổng dòng R0), cộng thẳng
    // (mức thiếu khách đổi đúng bằng mức thiếu SKU gộp theo dòng + phần deadline); pieces gộp theo đơn vị (đúng định nghĩa), cộng thẳng;
    // orders: mức thiếu orders tỷ lệ với mức thiếu order lines của chính khách (game: (1 − orders) ∝ (1 − order lines)).
    const lineSl = (() => {
      if (!customerSlLinesOn()) return null;
      const lw = customerSkuLineWeights(data)[k.customer] ?? {};
      const wl = rows.reduce((s, x) => s + (lw[x.sku] ?? 1), 0);
      const lAvg = (f: (v: { p0: number; p: number; ol0: number; ol: number }) => number) => (wl > 0 ? rows.reduce((s, x) => s + (lw[x.sku] ?? 1) * (skuSl[x.sku] ? f(skuSlFor(k.customer, x.sku)) : 0), 0) / wl : 0);
      const sL0 = 1 - lAvg((v) => v.ol0), sL = 1 - lAvg((v) => v.ol);
      const m = 1 - r.slOrderLines > 1e-9 ? (1 - r.slPieces) / (1 - r.slOrderLines) : 1; // phần deadline của pieces (như cách cũ)
      const ol = Math.abs(sL - sL0) < 1e-12 && Math.abs(dl1 - dl0) < 1e-12 ? r.slOrderLines : clip(r.slOrderLines - (sL - sL0) - (dl1 - dl0));
      const pc = Math.abs(shortP - shortP0) < 1e-12 && Math.abs(dl1 - dl0) < 1e-12 ? r.slPieces : clip(r.slPieces - (shortP - shortP0) - (dl1 - dl0) * m);
      const od = ol === r.slOrderLines ? r.slOrders
        : 1 - r.slOrderLines > 1e-9 ? clip(1 - (1 - r.slOrders) * ((1 - ol) / (1 - r.slOrderLines))) : clip(r.slOrders - (r.slOrderLines - ol));
      return { pc, ol, od };
    })();
    // Vòng chính thức, gần Round 2: thay bằng mức giao neo Round 2 thật (neoR2.ts), trộn theo neo.weight
    const nx = neo?.customers[k.customer], mix = (old: number, x: number | undefined) => (nx && x !== undefined ? old + neo!.weight * (x - old) : old);
    const slPieces = mix(lineSl ? lineSl.pc : scaled(r.slPieces, shortP0, shortP, r.slOrderLines), nx?.pieces);
    const slOrderLines = mix(lineSl ? lineSl.ol : scaled(r.slOrderLines, shortL0, shortL, r.slOrderLines), nx?.orderLines);
    const slOrders = mix(lineSl ? lineSl.od : scaled(r.slOrders, shortL0, shortL, r.slOrderLines), nx?.orders);
    const typeChanged = slMeasureOf(t.serviceLevelType) !== slMeasureOf(k.serviceLevelType);
    const slMeasuredR0 = slOf(r, k.serviceLevelType);
    const slMeasured = slOf({ slPieces, slOrderLines, slOrders }, t.serviceLevelType);
    const shortfall = Math.max(0, t.serviceLevel - slMeasured);
    const unchanged = Math.abs(slMeasured - slMeasuredR0) < 1e-12 && Math.abs(t.serviceLevel - k.serviceLevel) < 1e-12;
    // Luật theo bảng CI (phạt: mặc định; thưởng: khi bật bonusTableRule); null → cách cũ
    const tr = unchanged ? null : tableRuleRate(data, k, t, t0, ci, slMeasured, slMeasuredR0, contractedR0 > 0 ? -penaltyR0 / contractedR0 : 0);
    // Cách cũ: penalty R0 co giãn theo contracted (CI, promotion) rồi theo mức thiếu; thưởng phẳng COEFFS.salesBonusRate
    const usePen = tr !== null && tr.rate > 0; // thiếu SL → phạt theo luật bảng (×2, neo R0)
    // Đạt / vượt SL → thưởng ½ theo bảng (chỉ khi bật). rate ≤ 0 (gồm 0 và −0): SL đạt đúng mức hứa hoặc hệ số thưởng 0 → thưởng 0,
    // không rơi về thưởng phẳng cũ (phản biện Antigravity B3: trước đây rate = 0 / −0 cho thưởng phẳng 0,675%).
    const useBonus = tr !== null && bonusTableRule && tr.rate <= 0;
    // Trần game [đã xác minh, COEFFS.salesPenaltyMaxCiDrop]: attained CI tụt tối đa 0,30 điểm → phạt ≤ contracted × 0,30 ÷ CI.
    // Luật bảng đã có trần; cách cũ (vd SL đạt dưới khoảng bảng 85–100%) trước 12/12 KHÔNG có → ngoại suy lũy thừa ra phạt 100%
    // doanh thu (fuzz: 192/500 bộ quyết định hợp lệ có doanh thu 0, ROI tới −88%).
    const capEur = ci > 0 ? -contracted * Math.min(1, COEFFS.salesPenaltyMaxCiDrop.value / ci) : -contracted;
    const sameShort = Math.abs(shortfall - shortfallR0) < 1e-12;
    const extrap = shortfallR0 > 0 ? penaltyR0Scaled * Math.pow(shortfall / shortfallR0, COEFFS.penaltyShortfallExponent.value)
      : -contracted * avgRate * shortfall;
    const penaltyRaw = usePen ? -contracted * tr!.rate
      : useBonus ? 0
      : sameShort ? penaltyR0Scaled
      : Math.max(capEur, extrap);
    // Chặn: penalty không vượt contracted → doanh thu khách ≥ 0 (cờ capped giữ nghĩa cũ: doanh thu bị kẹp về 0)
    const capped = penaltyRaw < -contracted;
    const penaltyCapped = Math.max(penaltyRaw, -contracted);
    // Thưởng khi vượt SL hứa: luật bảng → ½ độ tăng CI; cách cũ → phẳng contracted × COEFFS.salesBonusRate (R1: +0,64…0,71%)
    const bonus = useBonus ? Math.max(0, contracted * -tr!.rate)
      : shortfall <= 0 && slMeasured >= t.serviceLevel ? contracted * COEFFS.salesBonusRate.value : 0;
    const penalty = penaltyCapped + bonus === 0 ? 0 : penaltyCapped + bonus; // dương = thưởng; tránh -0
    const revenue = contracted + penalty;
    const revenueR0 = contractedR0 + penaltyR0;
    // "Ngoài vùng dữ liệu R0": mức thiếu > COEFFS.outOfRangeFactor × mức thiếu R0, hoặc R0 không thiếu mà kịch bản thiếu,
    // hoặc đã phải chặn, hoặc đổi SL type mà vẫn thiếu (R0 chỉ có dữ liệu penalty cho loại đo R0)
    // Luật bảng trong khoảng SL đã đo → không phải ngoại suy từ 1 điểm R0 (chỉ còn cờ khi bị chặn)
    const ruled = usePen || useBonus;
    const outOfRange = capped || (!ruled && ((typeChanged && shortfall > 0) || (shortfallR0 > 0 ? shortfall > COEFFS.outOfRangeFactor.value * shortfallR0 : shortfall > 0)));
    // Phải thu theo CONTRACTED sales (trước phạt/thưởng): R1 game Payment terms +16.523 ≈ chỉ phần NCC; R0 theo realized thì phải trả âm (ROUND1_BACKTEST.md 6.3)
    const arR0 = (contractedR0 / ROUND.weeks) * t0.paymentTermWeeks;
    const ar = Math.abs(contracted - contractedR0) < 1e-9 && t.paymentTermWeeks === t0.paymentTermWeeks ? arR0 : (contracted / ROUND.weeks) * t.paymentTermWeeks;
    const distributionR0 = r.distributionCost;
    const pN = pick.find((x) => x.customer === k.customer)?.palletsPerWeek ?? 0, pB = pick0.find((x) => x.customer === k.customer)?.palletsPerWeek ?? 0;
    const distribution = (pB > 0 && Math.abs(pN - pB) > 1e-9 * pB ? distributionR0 * (pN / pB) : distributionR0) * (distK?.[k.customer] ?? 1) * (1 - mccBenefit(inputs, data).distribution);
    return {
      customer: k.customer, contractIndex: ci, contractIndexR0: k.contractIndex, ciBasis, ciStale, ciSteps: steps, terms: t, termsR0: t0,
      tradeUnit: t.tradeUnit, tradeUnitR0: t0.tradeUnit, orderDeadline: t.orderDeadline, orderDeadlineR0: t0.orderDeadline,
      serviceLevelType: t.serviceLevelType, promised: t.serviceLevel,
      demandR0, demand, slMeasured, slMeasuredR0, slOrdersR0: r.slOrders, slOrders, arR0, ar, distributionR0, distribution,
      slOrderLinesR0: r.slOrderLines, slOrderLines, slPiecesR0: r.slPieces, slPieces, shortfallR0, shortfall,
      contractedR0, contracted, penaltyR0, penalty, revenueR0, revenue, capped, outOfRange,
      penaltyRule: ruled ? 'table' : unchanged && Math.abs(contracted - contractedR0) < 1e-9 ? 'sheet' : 'r0scale', penaltyAnchor: ruled ? tr!.anchor : null,
      // Attained CI = CI hợp đồng × (doanh thu ÷ contracted) (Info Center; Super R0 0,9442 × 593.113 ÷ 751.932 = 0,7448), neo số sheet R0.
      // Trước đây nhân theo doanh thu ÷ doanh thu R0 → sai khi promotion đổi sản lượng (phản biện Antigravity B4).
      attainedCiR0: r.attainedContractIndex,
      attainedCi: attainedRatio(ci, revenue, contracted, k.contractIndex, revenueR0, contractedR0) * r.attainedContractIndex,
    };
  });
  const olw = (c: SalesCustomerResult) => data.sales.customerResults.find((x) => x.customer === c.customer)?.orderLinesPerWeek ?? 0;
  const wSum = customers.reduce((s, c) => s + olw(c), 0);
  const wAvg = (get: (c: SalesCustomerResult) => number) => (wSum > 0 ? customers.reduce((s, c) => s + olw(c) * get(c), 0) / wSum : 0);
  const slR0 = data.kpiQuick.find((k) => /^Service level outbound/.test(k.label))?.value ?? null;
  return {
    customers,
    realizedRevenue: customers.reduce((s, c) => s + c.revenue, 0),
    penaltyTotal: customers.reduce((s, c) => s + c.penalty, 0),
    slOutbound: slR0 === null ? null : (() => {
      const delta = wAvg((c) => c.slOrderLines) - wAvg((c) => c.slOrderLinesR0);
      return Math.abs(delta) < 1e-12 ? slR0 : Math.min(1, Math.max(0, slR0 + delta)); // không đổi → đúng số tab 1
    })(),
    adherenceSlope: adherenceSlSlope(data),
    arDelta: customers.reduce((s, c) => s + (c.ar - c.arR0), 0),
    distributionR0: customers.reduce((s, c) => s + c.distributionR0, 0),
    distribution: customers.reduce((s, c) => s + c.distribution, 0),
    vmiFee: Object.values(inputs?.sales?.customers ?? {}).filter((t) => t?.vmi).length * (data.newOptionsR3?.vmiCustomer.feePerYear ?? 0) * ROUND.annualToRound,
  };
}

/**
 * SHORTAGE RULE (ước lượng, 03/12/2026 — game không công bố cách chia hàng thiếu).
 * Proportional / First come, first served: mọi khách mua SKU chịu cùng tỷ lệ thiếu của SKU (như R0 — R0 cả trial và chính thức đều Proportional).
 * Customer priority: phần `share` (COEFFS.shortagePriorityShare, hiệu chỉnh trial = 0) của TỔNG số thiếu của từng SKU giữ nguyên (lượng thiếu × nhu cầu R0 các khách mua), dồn vào khách xếp CUỐI trước,
 *   hết nhu cầu của khách đó mới sang khách kế trên → khách ưu tiên cao gần như không thiếu. Đây là cận "dồn hết"; game chia theo từng
 *   thời điểm thiếu nên thực tế có thể nhẹ hơn. Phần R0 (p0, ol0) giữ Proportional vì R0 game là Proportional.
 */
export function shortageAllocation(data: Round0Data, inputs: Inputs, skuSl: Record<SkuKey, { p0: number; p: number; ol0: number; ol: number }>, share: number) {
  const so = inputs.sales;
  const priority = /priority/i.test(so?.shortageRule ?? '') && (so?.customerPriority?.length ?? 0) > 0;
  if (!priority || share <= 0) return (_c: string, sku: SkuKey) => skuSl[sku];
  const order = [...so.customerPriority].reverse(); // khách xếp cuối gánh trước
  const alloc: Record<string, Partial<Record<SkuKey, { p: number; ol: number }>>> = {};
  for (const sku of Object.keys(skuSl) as SkuKey[]) {
    const rows = data.sales.customerProduct.filter((x) => x.sku === sku && x.demandPerWeek > 0 && soldTo(inputs, x.customer, sku));
    const total = rows.reduce((s, x) => s + x.demandPerWeek, 0);
    for (const kind of ['p', 'ol'] as const) {
      let miss = Math.max(0, 1 - skuSl[sku][kind]) * total;
      const ranked = [...rows].sort((a, b) => {
        const ia = order.indexOf(a.customer), ib = order.indexOf(b.customer);
        return (ia < 0 ? order.length : ia) - (ib < 0 ? order.length : ib);
      });
      for (const x of ranked) {
        const m = Math.min(miss, x.demandPerWeek);
        miss -= m;
        ((alloc[x.customer] ??= {})[sku] ??= { p: 1, ol: 1 })[kind] = 1 - m / x.demandPerWeek;
      }
    }
  }
  return (c: string, sku: SkuKey) => {
    const a = alloc[c]?.[sku];
    const k = Math.min(1, share);
    return a ? { ...skuSl[sku], p: (1 - k) * skuSl[sku].p + k * a.p, ol: (1 - k) * skuSl[sku].ol + k * a.ol } : skuSl[sku];
  };
}
