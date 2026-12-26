// ROUND 3 CHÍNH THỨC — lựa chọn mới nối vào model (CEO gật 23/12/2026). Phí và hệ số đọc từ data.newOptionsR3 (TFC_Official_R3.xlsx);
// ở đây KHÔNG gõ số game. Mọi ô mặc định tắt → không đổi số nào của R0–R2. Chỗ thiếu luật → COEFFS (ước lượng), xem ASSUMPTIONS mục 66.
//  - Tự thổi chai PET: preform = priceFactor × giá chai, spaceFactor × chỗ → 1 pallet / FTL chở nhiều hơn 1 ÷ spaceFactor lần; phí năm + vốn.
//  - Thuê ngoài kho TP: bỏ chỗ, tràn, người cố định, thời vụ kho TP; trả theo biểu phí. MCC = biểu phí Automated + phí năm.
//  - VMI khách: game tự đặt deadline 14.00 + Pallet; CI theo bảng Negotiate như tự đổi hai ô đó. Lợi ích dự báo / hủy hàng: thiếu dữ liệu.
//  - VMI NCC: CI giảm theo số đã đo. Supplier development: chỉ phí.
import type { OutsourceTariff, Round0Data, Round3Options } from '../data/types';
import type { FgOutsource, Inputs, SalesCustomerTerms } from './types';
import { COEFFS } from './assumptions';
import { ROUND, WAREHOUSE } from './rules';

export const OUTSOURCE_TYPES = ['None', 'Conventional', 'Automated', 'MCC'] as const;

export const inflateOn = (inputs: Inputs, data: Round0Data): Round3Options['inflatePet'] | null =>
  (data.newOptionsR3 && inputs.ops.inflatePet ? data.newOptionsR3.inflatePet : null);

/** Dữ liệu dùng cho kho NL / vận chuyển khi tự thổi chai: 1 pallet (và 1 lớp) PET chứa nhiều đơn vị hơn. Tắt → đúng `data`. */
const cache = new WeakMap<Round0Data, Round0Data>();
export function storageData(inputs: Inputs, data: Round0Data): Round0Data {
  const f = inflateOn(inputs, data);
  if (!f) return data;
  let d = cache.get(data);
  if (!d) {
    d = {
      ...data,
      components: data.components.map((c) => (c.key !== 'PET' ? c : {
        ...c,
        unitsPerPallet: c.unitsPerPallet ? c.unitsPerPallet / f.spaceFactor : c.unitsPerPallet,
        unitsPerLayer: c.unitsPerLayer ? c.unitsPerLayer / f.spaceFactor : c.unitsPerLayer,
      })),
    };
    cache.set(data, d);
  }
  return d;
}

/** Biểu phí đang chọn; null = kho tự làm. MCC dùng biểu phí Automated [game]. */
export function outsourceTariff(inputs: Inputs, data: Round0Data): { type: string; partner: string | null; tariff: OutsourceTariff; fixedFee: number } | null {
  const o = data.newOptionsR3?.outsourceFg, t = inputs.ops.outsourceFg;
  if (!o || !t || t === 'None') return null;
  if (t === 'Conventional') return { type: t, partner: null, tariff: o.Conventional, fixedFee: 0 };
  if (t === 'Automated') return { type: t, partner: null, tariff: o.Automated, fixedFee: 0 };
  if (t === 'MCC') {
    const p = inputs.ops.mccPartner ?? '';
    return { type: t, partner: o.MCC.partners.includes(p) ? p : null, tariff: o.Automated, fixedFee: o.MCC.feePerYear * ROUND.annualToRound };
  }
  return null;
}

/**
 * Phí thuê ngoài cả round. Từ 26/12 (kết quả thật Round 3, COEFFS.outsourceFgPrepMinutes): mỗi pallet từ xưởng còn mất 6 phút công chuẩn bị trả giá thời vụ €42/giờ
 * (= €4,20, gấp 3,4 lần phí nhận €1,25 trong biểu phí), và phí hủy tính theo PALLET hủy. Đặt 0 = cách cũ: chỉ biểu phí, hủy tính như mọi mẻ (`lots`) đều có hủy.
 */
export function outsourceFgCost(x: NonNullable<ReturnType<typeof outsourceTariff>>, q: { avgPallets: number; palletsIn: number; orderLines: number; lots: number; palletsScrapped: number }): FgOutsource {
  const min = COEFFS.outsourceFgPrepMinutes.value, split = min > 0, prep = (min / 60) * WAREHOUSE.flexPerHour;
  const storage = q.avgPallets * x.tariff.perPalletDay * COEFFS.outsourceFgDays.value;
  const inbound = q.palletsIn * (x.tariff.perPalletIn + prep), outbound = q.orderLines * x.tariff.perOrderLineOut, obsolete = (split ? q.palletsScrapped : q.lots) * (x.tariff.perObsoleteLot ?? 0);
  return { type: x.type, partner: x.partner, split, prepPerPallet: prep, storage, inbound, outbound, obsolete, fixedFee: x.fixedFee, total: storage + inbound + outbound + obsolete + x.fixedFee, ...q };
}

/** MCC: phần giảm phân phối và tăng giá bán tính vào model (COEFFS.mccBenefitShare, mặc định 0 vì thiếu dữ liệu). */
export function mccBenefit(inputs: Inputs | undefined, data: Round0Data): { distribution: number; ci: number } {
  const m = data.newOptionsR3?.outsourceFg.MCC;
  if (!m || inputs?.ops?.outsourceFg !== 'MCC') return { distribution: 0, ci: 0 };
  const k = COEFFS.mccBenefitShare.value;
  return { distribution: k * m.maxDistributionSaving, ci: k * m.maxCiIncrease };
}

/** VMI khách: điều khoản game tự đặt (deadline 14.00, Pallet), viết bằng chuỗi lựa chọn của sheet. Tắt → đúng `t`. */
export function vmiTerms(data: Round0Data, t: SalesCustomerTerms): SalesCustomerTerms {
  const v = data.newOptionsR3?.vmiCustomer;
  if (!v || !t?.vmi) return t;
  const ch = (k: string) => data.sales.options.find((o) => o.key === k)?.choices ?? [];
  const h = (s: string) => Number((s.match(/\d{1,2}/) ?? ['NaN'])[0]);
  return {
    ...t,
    orderDeadline: ch('orderDeadline').find((x) => h(x) === h(v.orderDeadline)) ?? v.orderDeadline,
    tradeUnit: ch('tradeUnit').find((x) => x.toLowerCase() === v.tradeUnit.toLowerCase()) ?? v.tradeUnit,
  };
}

/** Bộ quyết định sau khi game áp VMI khách. Không khách nào bật → trả đúng `inputs`. */
export function applyVmi(inputs: Inputs, data: Round0Data): Inputs {
  if (!data.newOptionsR3 || !Object.values(inputs.sales?.customers ?? {}).some((t) => t?.vmi)) return inputs;
  return { ...inputs, sales: { ...inputs.sales, customers: Object.fromEntries(Object.entries(inputs.sales.customers).map(([c, t]) => [c, vmiTerms(data, t)])) } };
}

/**
 * ΔCI khi đổi promotion horizon (R3 đo đủ 12 cặp khuyến mãi × horizon mỗi khách): lấy đúng dòng khuyến mãi ĐANG CHỌN, vì hai ô phụ thuộc nhau.
 * Phần đổi khuyến mãi (ở horizon gốc) nằm ở promotionCiDelta. 0 nếu không đổi; null nếu bộ dữ liệu chưa đo.
 * 24/12: trước đó chỉ có một dòng khuyến mãi / khách → đổi khuyến mãi CÙNG horizon thì mất cả bảng giá, web rơi về CI Round 0 (ROI tụt oan tới 8 điểm).
 */
export function horizonCiDelta(data: Round0Data | undefined, customer: string, t: SalesCustomerTerms, t0: SalesCustomerTerms): number | null {
  const eq = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  if (eq(t.promotionHorizon, t0.promotionHorizon)) return 0;
  const g = data?.newOptionsR3?.promotionCi[customer];
  const row = g && Object.entries(g).find(([k]) => eq(k, t.promotionalPressure))?.[1];
  const at = (v: string) => row && Object.entries(row).find(([k]) => eq(k, v))?.[1];
  const a = at(t.promotionHorizon), b = at(t0.promotionHorizon);
  return a === undefined || b === undefined ? null : a - b;
}
