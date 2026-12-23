// Giới hạn hợp lệ cho từng ô quyết định — DÙNG CHUNG cho ô nhập trên giao diện và kiểm tra trước khi
// ghi Firebase. Các giới hạn ops/sc khớp với firestore.rules (sửa ở đây thì sửa cả rules).
import type { Dept } from './types';
import { OUTSOURCE_TYPES } from '../model/round3';

export interface NumLimit { min: number; max: number; int?: boolean; label: string; unit?: string }

/** Ops — khoảng GAME cho phép (official R2, R2_Ops_o_nhap_thu: đội bấm thử từng ô; test tests/limits-game.test.ts đọc thẳng file):
 *  pallet 0–10.000 (10.001 bị chặn), FTE 0–50 số nguyên (51 và 2,5 bị chặn), intake 1–20 (0 bị chặn; (i) ghi tối đa 15 nhưng
 *  game vẫn lưu 16 và 20; chặn ở đâu đó giữa 21 và 31 → web lấy 20, mức đã thấy game nhận). Trước 12/12: pallet ≤ 100.000,
 *  FTE ≤ 200 số lẻ, intake ≤ 60 → tính được ROI cho bộ quyết định không nhập được vào game (Antigravity R2 #14). Khớp firestore.rules. */
export const OPS_LIMITS: Record<string, NumLimit> = {
  rmPalletLocations: { min: 0, max: 10_000, int: true, label: 'Pallet locations kho NL', unit: 'pallet' },
  rmFte: { min: 0, max: 50, int: true, label: 'FTE kho NL', unit: 'FTE' },
  intakeDays: { min: 1, max: 20, int: true, label: 'Intake time', unit: 'ngày' },
  shifts: { min: 1, max: 5, int: true, label: 'Số ca' },
  fgPalletLocations: { min: 0, max: 10_000, int: true, label: 'Pallet locations kho TP', unit: 'pallet' },
  fgFte: { min: 0, max: 50, int: true, label: 'FTE kho TP', unit: 'FTE' },
};

/** Supply Chain — khoảng GAME cho phép (Round 2 chính thức: R2_SC_thu_o_nhap thử nhập + GHI_CHU_i_SC chú thích (i)):
 *  frozen 1–6 tuần số nguyên, safety stock 0–8 tuần (NL và TP), lot size 0–26 tuần, production interval 1–25 ngày số nguyên.
 *  Test tests/sc-limits.test.ts đọc thẳng file R2 so từng khoảng. Frozen khớp firestore.rules (validSc). */
/** Round 2: số máy THÊM tối đa mỗi loại (game: tối đa 3 dây chuyền, 3 máy trộn). SKU được gán (khớp rules). */
export const OPS_EXTRA_MAX = 2;
/** R2 cat.mgmt: tối đa 3 khách × 6 SKU. */
export const SALES_CATMGMT_MAX = 18;
export const OPS_SKUS = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'] as const;

export const SC_LIMITS = {
  frozenPeriodWeeks: { min: 1, max: 6, int: true, label: 'Frozen period', unit: 'tuần' } as NumLimit,
  safetyStockWeeks: { min: 0, max: 8, label: 'Safety stock', unit: 'tuần' } as NumLimit,
  lotSizeWeeks: { min: 0, max: 26, label: 'Lot size', unit: 'tuần' } as NumLimit,
  productionIntervalDays: { min: 1, max: 25, int: true, label: 'Production interval', unit: 'ngày' } as NumLimit,
};

/** Purchasing. Payment term = khoảng GAME (R2_Pur_options: "Số nguyên từ 1 đến 8", cả 5 NL; trước 12/12 web cho 0–52).
 *  CI game: chống nhập nhầm nhưng phải chứa mọi số game đã đo — R2_Pur_negotiate có CI tới 3,2735 (agreed reliability 100% nhảy ~+2),
 *  trước 12/12 web chặn > 2 → không nhập được CI game cho các ô đó. Còn lại: chống nhập nhầm. Tỷ lệ lưu dạng 0–1. Khớp firestore.rules. */
export const PUR_LIMITS = {
  paymentTermWeeks: { min: 1, max: 8, int: true, label: 'Payment term', unit: 'tuần' } as NumLimit,
  agreedReliability: { min: 0.5, max: 1, label: 'Agreed delivery reliability' } as NumLimit,
  ciGame: { min: 0.5, max: 4, label: 'Contract index (game hiển thị)' } as NumLimit,
  reliabilityActual: { min: 0, max: 1, label: 'Reliability thực tế' } as NumLimit,
  rejectionActual: { min: 0, max: 0.5, label: 'Rejection thực tế' } as NumLimit,
};
/** Ô chữ của điều kiện hợp đồng: độ dài tối đa (rules: shortStr). */
export const PUR_TEXT = ['transport', 'tradeUnit', 'quality', 'deliveryWindow'] as const;
export const PUR_TEXT_MAX = 20;
export const PUR_COMPONENTS = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'] as const;
/** Dual sourcing R2: NL được chọn NCC phụ — PHẢI khớp data.purchasing.dualSourcing.components (test) và firestore.rules validPurchasing */
export const PUR_DUAL_COMPONENTS = ['Orange', 'Mango', 'Vitamin C'] as const;

/** Sales — ô hợp đồng từng khách. Tên khách = tab 6 (test kiểm tra khớp dữ liệu và firestore.rules).
 *  Lựa chọn hợp lệ của ô chữ đọc từ sheet; ở đây (và rules) chỉ chặn độ dài chuỗi.
 *  Khoảng SL hứa / shelf life / payment term = khoảng game cho phép ghi ở tab 6 (test so với sheet); tỷ lệ lưu dạng 0–1. */
export const SALES_CUSTOMERS = ['Food & Groceries', 'LAND Market', "Dominick's"] as const;
/** Vòng chính thức (data/official, R0_Sales_customer) — test kiểm khớp dữ liệu official và firestore.rules. */
export const SALES_CUSTOMERS_OFFICIAL = ['Super', 'Convi', 'SAVE'] as const;
/** Khách hợp lệ khi ghi Firebase: cả 2 bộ dữ liệu (bản chung trial và chính thức nằm ở 2 mã đội khác nhau). */
const ALL_CUSTOMERS: readonly string[] = [...SALES_CUSTOMERS, ...SALES_CUSTOMERS_OFFICIAL];
export const SALES_LIMITS = {
  // CI khách game đo thấp tới 0,123 (SL hứa 75%, R2_Sales_negotiate); trước 12/12 web chặn < 0,5 → không nhập được số game
  ciGame: { min: 0, max: 2, label: 'Contract index khách (game hiển thị)' } as NumLimit,
  serviceLevel: { min: 0.75, max: 1, label: 'Service level hứa' } as NumLimit,
  shelfLife: { min: 0.4, max: 0.85, label: 'Shelf life yêu cầu' } as NumLimit,
  paymentTermWeeks: { min: 1, max: 8, int: true, label: 'Payment term khách', unit: 'tuần' } as NumLimit,
};
export const SALES_TEXT = ['tradeUnit', 'orderDeadline', 'serviceLevelType', 'promotionalPressure', 'promotionHorizon'] as const;
export const SALES_TEXT_MAX = 20;
/** Shortage rule ("First come, first served" = 23 ký tự) — khớp firestore.rules */
export const SALES_SHORTAGE_MAX = 30;
/** Sales > forecasting (Round 2 chính thức): % từng SKU dạng tỷ lệ. Game: thấp nhất −100%, đã bấm tới +305% chưa chạm trần
 *  (R2_Sales_ket_luan_thu) → web cho −100% … +305%. Khớp firestore.rules (validForecast). */
export const SALES_FORECAST: NumLimit = { min: -1, max: 3.05, label: 'Forecast (Increase or decrease %)' };
export const SALES_FORECAST_SKUS = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'] as const;

export interface Issue { path: string; label: string; value: string; message: string }

const fmt = (v: unknown) => (typeof v === 'number' ? v.toLocaleString('vi-VN') : JSON.stringify(v));

/** Lỗi của một giá trị số theo giới hạn, hoặc null nếu hợp lệ. */
export function checkNumber(v: unknown, lim: NumLimit): string | null {
  if (typeof v !== 'number' || !Number.isFinite(v)) return 'phải là số';
  if (lim.int && !Number.isInteger(v)) return 'phải là số nguyên';
  if (v < lim.min) return `tối thiểu ${lim.min.toLocaleString('vi-VN')}${lim.unit ? ' ' + lim.unit : ''}`;
  if (v > lim.max) return `tối đa ${lim.max.toLocaleString('vi-VN')}${lim.unit ? ' ' + lim.unit : ''}`;
  return null;
}

/** Kiểm tra dữ liệu một phòng trước khi ghi lên bản chung. */
export function validateDept(dept: Dept, data: unknown): Issue[] {
  const out: Issue[] = [];
  const d = (data ?? {}) as Record<string, unknown>;
  const add = (path: string, label: string, v: unknown, msg: string | null) => { if (msg) out.push({ path, label, value: fmt(v), message: msg }); };
  if (dept === 'ops') {
    for (const [k, lim] of Object.entries(OPS_LIMITS)) add(`ops.${k}`, lim.label, d[k], checkNumber(d[k], lim));
    for (const k of ['mixer', 'bottlingLine']) if (typeof d[k] !== 'string' || (d[k] as string).length > 60) add(`ops.${k}`, k, d[k], 'tên không hợp lệ');
    if (!['None', 'Minimal', 'Extensive'].includes(d.preventiveMaintenance as string)) add('ops.preventiveMaintenance', 'Preventive maintenance', d.preventiveMaintenance, 'chỉ được None / Minimal / Extensive');
    // Round 2: máy thêm (tối đa 2 mỗi loại → tổng 3) + gán SKU. Khớp firestore.rules (validOps / validLine).
    const xl = d.extraLines;
    if (xl !== undefined) {
      if (!Array.isArray(xl) || xl.length > OPS_EXTRA_MAX) add('ops.extraLines', 'Dây chuyền thêm', xl, `tối đa ${OPS_EXTRA_MAX} dây chuyền thêm`);
      else xl.forEach((l, i) => {
        const v = (l ?? {}) as Record<string, unknown>;
        if (typeof v.name !== 'string' || v.name.length > 60 || typeof v.smed !== 'boolean' || typeof v.increaseSpeed !== 'boolean'
          || Object.keys(v).some((k) => !['name', 'shifts', 'smed', 'increaseSpeed'].includes(k))) add(`ops.extraLines.${i}`, `Dây chuyền thêm ${i + 1}`, v.name, 'không hợp lệ');
        add(`ops.extraLines.${i}.shifts`, `Số ca dây chuyền thêm ${i + 1}`, v.shifts, checkNumber(v.shifts, OPS_LIMITS.shifts));
      });
    }
    const xm = d.extraMixers;
    if (xm !== undefined && (!Array.isArray(xm) || xm.length > OPS_EXTRA_MAX || !xm.every((x) => typeof x === 'string' && x.length <= 60))) add('ops.extraMixers', 'Máy trộn thêm', xm, `tối đa ${OPS_EXTRA_MAX} máy, tên ≤ 60 ký tự`);
    for (const k of ['skuLine', 'skuMixer'] as const) {
      const m = d[k];
      if (m === undefined) continue;
      if (!m || typeof m !== 'object' || Array.isArray(m) || Object.entries(m).some(([s, v]) => !(OPS_SKUS as readonly string[]).includes(s) || typeof v !== 'string' || v.length > 60)) add(`ops.${k}`, k === 'skuLine' ? 'Gán SKU → dây chuyền' : 'Gán SKU → máy trộn', m, 'không hợp lệ');
    }
    // Round 3 (khớp firestore.rules validOps)
    if (d.inflatePet !== undefined && typeof d.inflatePet !== 'boolean') add('ops.inflatePet', 'Inflate PET bottles', d.inflatePet, 'chỉ được Yes / No');
    if (d.outsourceFg !== undefined && !(OUTSOURCE_TYPES as readonly unknown[]).includes(d.outsourceFg)) add('ops.outsourceFg', 'Outsource finished goods warehouse', d.outsourceFg, `chỉ được ${OUTSOURCE_TYPES.join(' / ')}`);
    if (d.mccPartner !== undefined && (typeof d.mccPartner !== 'string' || d.mccPartner.length > 60)) add('ops.mccPartner', 'Đối tác MCC', d.mccPartner, 'tên không hợp lệ');
  } else if (dept === 'sc') {
    add('sc.frozenPeriodWeeks', SC_LIMITS.frozenPeriodWeeks.label, d.frozenPeriodWeeks, checkNumber(d.frozenPeriodWeeks, SC_LIMITS.frozenPeriodWeeks));
    for (const [c, v] of Object.entries((d.components ?? {}) as Record<string, Record<string, unknown>>)) {
      add(`sc.components.${c}.safetyStockWeeks`, `Safety stock NL (${c})`, v?.safetyStockWeeks, checkNumber(v?.safetyStockWeeks, SC_LIMITS.safetyStockWeeks));
      add(`sc.components.${c}.lotSizeWeeks`, `Lot size NL (${c})`, v?.lotSizeWeeks, checkNumber(v?.lotSizeWeeks, SC_LIMITS.lotSizeWeeks));
    }
    for (const [s, v] of Object.entries((d.products ?? {}) as Record<string, Record<string, unknown>>)) {
      add(`sc.products.${s}.productionIntervalDays`, `Production interval (${s})`, v?.productionIntervalDays, checkNumber(v?.productionIntervalDays, SC_LIMITS.productionIntervalDays));
      add(`sc.products.${s}.safetyStockWeeks`, `Safety stock TP (${s})`, v?.safetyStockWeeks, checkNumber(v?.safetyStockWeeks, SC_LIMITS.safetyStockWeeks));
    }
  } else if (dept === 'purchasing') {
    for (const [c, v] of Object.entries((d.suppliers ?? {}) as Record<string, unknown>)) if (typeof v !== 'string' || v.length > 60) add(`purchasing.suppliers.${c}`, `NCC ${c}`, v, 'tên NCC không hợp lệ');
    for (const [c, t] of Object.entries((d.terms ?? {}) as Record<string, Record<string, unknown>>)) {
      if (!(PUR_COMPONENTS as readonly string[]).includes(c)) { add(`purchasing.terms.${c}`, `Điều kiện ${c}`, c, 'nguyên liệu không hợp lệ'); continue; }
      for (const k of PUR_TEXT) if (typeof t?.[k] !== 'string' || (t[k] as string).length > PUR_TEXT_MAX) add(`purchasing.terms.${c}.${k}`, `${k} (${c})`, t?.[k], 'giá trị không hợp lệ');
      add(`purchasing.terms.${c}.paymentTermWeeks`, `Payment term (${c})`, t?.paymentTermWeeks, checkNumber(t?.paymentTermWeeks, PUR_LIMITS.paymentTermWeeks));
      add(`purchasing.terms.${c}.agreedReliability`, `Reliability cam kết (${c})`, t?.agreedReliability, checkNumber(t?.agreedReliability, PUR_LIMITS.agreedReliability));
      for (const k of ['ciGame', 'reliabilityActual', 'rejectionActual'] as const) {
        if (t?.[k] !== null) add(`purchasing.terms.${c}.${k}`, `${PUR_LIMITS[k].label} (${c})`, t?.[k], checkNumber(t?.[k], PUR_LIMITS[k]));
      }
    }
    // Round 3: dự án với NCC, từng NL bật / tắt (khớp rules validFlags)
    for (const [f, l] of [['vmi', 'VMI với NCC'], ['supplierDevelopment', 'Supplier development']] as const) {
      const m = d[f];
      if (m === undefined) continue;
      if (!m || typeof m !== 'object' || Array.isArray(m) || Object.entries(m).some(([c, v]) => !(PUR_COMPONENTS as readonly string[]).includes(c) || typeof v !== 'boolean')) add(`purchasing.${f}`, l, m, 'giá trị không hợp lệ');
    }
    // R2 dual sourcing: NCC phụ chỉ cho Orange / Mango / Vitamin C (luật game R2_Pur_moi), tên ≤ 60 ký tự, khác NCC chính
    if (d.secondary !== undefined) {
      if (!d.secondary || typeof d.secondary !== 'object' || Array.isArray(d.secondary)) add('purchasing.secondary', 'NCC phụ', d.secondary, 'giá trị không hợp lệ');
      else for (const [c, v] of Object.entries(d.secondary as Record<string, unknown>)) {
        if (!(PUR_DUAL_COMPONENTS as readonly string[]).includes(c)) add(`purchasing.secondary.${c}`, `NCC phụ ${c}`, c, 'nguyên liệu không được dual sourcing');
        else if (typeof v !== 'string' || v.length > 60) add(`purchasing.secondary.${c}`, `NCC phụ ${c}`, v, 'tên NCC không hợp lệ');
        else if (v === (d.suppliers as Record<string, unknown> | undefined)?.[c]) add(`purchasing.secondary.${c}`, `NCC phụ ${c}`, v, 'trùng NCC chính');
      }
    }
  } else if (dept === 'sales') {
    if (d.shortageRule !== undefined && (typeof d.shortageRule !== 'string' || d.shortageRule.length > SALES_SHORTAGE_MAX)) add('sales.shortageRule', 'Shortage rule', d.shortageRule, 'giá trị không hợp lệ');
    if (d.customerPriority !== undefined) {
      const p = d.customerPriority as unknown;
      if (!Array.isArray(p) || p.length > SALES_CUSTOMERS.length || !p.every((x) => ALL_CUSTOMERS.includes(x as string))) add('sales.customerPriority', 'Thứ tự ưu tiên khách', p, 'phải là danh sách tên khách hợp lệ');
    }
    if (d.forecastPct !== undefined) {
      const f = d.forecastPct as Record<string, unknown>;
      if (!f || typeof f !== 'object' || Array.isArray(f)) add('sales.forecastPct', 'Forecast', f, 'không hợp lệ');
      else for (const [k, v] of Object.entries(f)) {
        if (!(SALES_FORECAST_SKUS as readonly string[]).includes(k)) add(`sales.forecastPct.${k}`, `Forecast ${k}`, k, 'SKU không hợp lệ');
        else add(`sales.forecastPct.${k}`, `${SALES_FORECAST.label} (${k})`, v, checkNumber(v, SALES_FORECAST));
      }
    }
    // R2 cat.mgmt: danh sách "Khách|SKU" bỏ tick (≤ 18 ô; khớp rules validSales). Kiểm ĐỘC LẬP với forecastPct
    // (trước 12/12 khối này bị dán chen vào giữa if/else của forecastPct — Antigravity R2 #5).
    const cm = d.catMgmtOff;
    if (cm !== undefined && (!Array.isArray(cm) || cm.length > SALES_CATMGMT_MAX || !cm.every((x) => typeof x === 'string' && x.length <= 40 && ALL_CUSTOMERS.includes(x.split('|')[0]) && (OPS_SKUS as readonly string[]).includes(x.split('|')[1]))))
      add('sales.catMgmtOff', 'Category management', cm, 'không hợp lệ');
    for (const [c, t] of Object.entries((d.customers ?? {}) as Record<string, Record<string, unknown>>)) {
      if (!ALL_CUSTOMERS.includes(c)) { add(`sales.customers.${c}`, `Khách ${c}`, c, 'khách hàng không hợp lệ'); continue; }
      for (const k of SALES_TEXT) if (typeof t?.[k] !== 'string' || (t[k] as string).length > SALES_TEXT_MAX) add(`sales.customers.${c}.${k}`, `${k} (${c})`, t?.[k], 'giá trị không hợp lệ');
      if (t?.vmi !== undefined && typeof t.vmi !== 'boolean') add(`sales.customers.${c}.vmi`, `VMI (${c})`, t.vmi, 'chỉ được Yes / No');
      if (t?.ciGame !== null) add(`sales.customers.${c}.ciGame`, `${SALES_LIMITS.ciGame.label} (${c})`, t?.ciGame, checkNumber(t?.ciGame, SALES_LIMITS.ciGame));
      for (const k of ['serviceLevel', 'shelfLife', 'paymentTermWeeks'] as const) add(`sales.customers.${c}.${k}`, `${SALES_LIMITS[k].label} (${c})`, t?.[k], checkNumber(t?.[k], SALES_LIMITS[k]));
    }
  }
  return out;
}

export const describeIssues = (issues: Issue[]) =>
  issues.slice(0, 3).map((i) => `${i.label} = ${i.value} (${i.message})`).join('; ') + (issues.length > 3 ? ` … +${issues.length - 3}` : '');

/**
 * Bỏ các ô Round 3 đang ở mức TẮT trước khi ghi Firebase: khi đọc lại, sanitize điền mức mặc định. Nhờ vậy, trong lúc bản rules mới
 * CHƯA được Publish, đội vẫn lưu bình thường (rules cũ chặn khóa lạ); chỉ khi bật một ô Round 3 mới cần rules mới.
 */
export function leanR3(dept: Dept, data: unknown): unknown {
  const d = { ...(data as Record<string, unknown>) };
  const empty = (o: unknown) => !o || !Object.values(o as object).some(Boolean);
  if (dept === 'ops') {
    if (d.inflatePet === false) delete d.inflatePet;
    if (d.outsourceFg === 'None') delete d.outsourceFg;
    if (d.mccPartner === '') delete d.mccPartner;
  } else if (dept === 'purchasing') {
    for (const k of ['vmi', 'supplierDevelopment']) if (k in d && empty(d[k])) delete d[k];
  } else if (dept === 'sales' && d.customers) {
    d.customers = Object.fromEntries(Object.entries(d.customers as Record<string, Record<string, unknown>>).map(([c, t]) => {
      if (t?.vmi !== false) return [c, t];
      const { vmi: _v, ...rest } = t;
      return [c, rest];
    }));
  }
  return d;
}
