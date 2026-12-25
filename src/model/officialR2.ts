// VÒNG CHÍNH THỨC — ROUND 2: dựng bộ quyết định ĐANG NHẬP trong game (data/official/TFC_Official_R2.xlsx → round2.json)
// thành Inputs của model, để chạy "điểm xuất phát Round 2" (= bộ đã nộp Round 1) và nạp lên web bằng 1 nút.
// Số NCC: CI = số game hiển thị ở R2 (R2_Pur_decisions); reliability / rejection thực tế = quan sát Round 1 (round1_results.json),
// vì cùng NCC, cùng điều khoản — đây là ước lượng tốt nhất cho R2, không phải số R2.
// CI khách để trống (model tính từ bảng Negotiate: 0,9318 / 0,9479 / 0,9253, game 0,9319 / 0,9479 / 0,9253).
import type { ComponentKey, Round0Data, SkuKey } from '../data/types';
import type { OfficialR2Data } from '../data/officialR2Types';
import type { OfficialR1Results } from '../data/officialR1Types';
import type { OfficialR3Data } from '../data/officialR3Types';
import type { Inputs, PM } from './types';
import { baselineInputs } from './baseline';
import { editTerms } from './purchasing';

const PM_OF: Record<string, PM> = { none: 'None', 'a little': 'Minimal', minimal: 'Minimal', 'a lot': 'Extensive', extensive: 'Extensive' };
const hourOf = (s: string) => Number((s.match(/\d{1,2}/) ?? ['NaN'])[0]);

export function officialR2StartInputs(data: Round0Data, r2: OfficialR2Data, r1?: OfficialR1Results): Inputs {
  const i = baselineInputs(data);
  const d = r2.ops.decisions;
  if (!d.lines.length || !d.mixers.length) throw new Error('R2 đang nhập không có dây chuyền / máy trộn');
  const line = d.lines[0], ls = d.lineSettings[line];
  for (const n of d.lines) if (!data.ops.lines.some((l) => l.name === n)) throw new Error(`Dây chuyền "${n}" không có trong dữ liệu`);
  for (const n of d.mixers) if (!data.ops.mixers.some((m) => m.name === n)) throw new Error(`Máy trộn "${n}" không có trong dữ liệu`);
  // Đang nhập ở R2: 1 dây chuyền + 1 máy trộn (R2_Ops_decisions). Có thêm máy → dây chuyền / máy thêm; gán SKU không có trong file → máy chính
  i.ops.extraLines = d.lines.slice(1).map((n) => ({ name: n, shifts: d.lineSettings[n].shifts, smed: d.lineSettings[n].smed, increaseSpeed: d.lineSettings[n].increaseSpeed }));
  i.ops.extraMixers = d.mixers.slice(1);
  const pm = PM_OF[d.preventiveMaintenance.toLowerCase()];
  if (!pm) throw new Error(`Preventive maintenance "${d.preventiveMaintenance}" lạ`);
  const compOfSupplier = Object.fromEntries(r2.purchasing.contracts.map((k) => [k.supplier, k.component])) as Record<string, ComponentKey>;
  for (const [sup, on] of Object.entries(d.inspectionBySupplier)) {
    const c = compOfSupplier[sup];
    if (!c) throw new Error(`Inspection: NCC "${sup}" không có trong hợp đồng R2`);
    i.ops.rmInspection[c] = on;
  }
  Object.assign(i.ops, {
    rmPalletLocations: d.rmPalletLocations, rmFte: d.rmFte, intakeDays: d.intakeDays, mixer: d.mixers[0], preventiveMaintenance: pm,
    breakdownTraining: d.breakdownTraining, bottlingLine: line, shifts: ls.shifts, smed: ls.smed, increaseSpeed: ls.increaseSpeed,
    fgPalletLocations: d.fgPalletLocations, fgFte: d.fgFte,
  });
  for (const [c, v] of Object.entries(r2.sc.components)) i.sc.components[c as ComponentKey] = { ...v };
  for (const [k, v] of Object.entries(r2.sc.products)) i.sc.products[k as SkuKey] = { ...v };
  i.sc.frozenPeriodWeeks = r2.sc.frozenPeriodWeeks;
  for (const k of r2.purchasing.contracts) {
    if (!data.purchasing.market.some((m) => m.component === k.component && m.supplier === k.supplier)) throw new Error(`NCC "${k.supplier}" không có trong thị trường`);
    const obs = r1?.components[k.component];
    const same = obs && obs.supplier === k.supplier;
    i.purchasing.suppliers[k.component] = k.supplier;
    i.purchasing.terms[k.component] = {
      transport: k.transport, tradeUnit: k.tradeUnit, quality: k.quality, deliveryWindow: k.deliveryWindow, paymentTermWeeks: k.paymentTermWeeks,
      agreedReliability: k.agreedReliability, ciGame: k.contractIndex,
      reliabilityActual: same ? obs.reliability : null, rejectionActual: same ? obs.rejection : null,
    };
  }
  const tuChoices = data.sales.options.find((o) => o.key === 'tradeUnit')?.choices ?? [];
  const dlChoices = data.sales.options.find((o) => o.key === 'orderDeadline')?.choices ?? [];
  for (const k of r2.sales.contracts) {
    const c = i.sales.customers[k.customer];
    if (!c) throw new Error(`Khách "${k.customer}" không có trong dữ liệu`);
    const tu = tuChoices.find((x) => x.toLowerCase() === k.tradeUnit.toLowerCase());
    const dl = dlChoices.find((x) => hourOf(x) === hourOf(k.orderDeadline));
    if (!tu || !dl) throw new Error(`${k.customer}: trade unit "${k.tradeUnit}" / deadline "${k.orderDeadline}" không có trong lựa chọn`);
    Object.assign(c, {
      serviceLevelType: k.serviceLevelType, serviceLevel: k.serviceLevel, shelfLife: k.shelfLife, paymentTermWeeks: k.paymentTermWeeks,
      promotionalPressure: k.promotionalPressure, promotionHorizon: k.promotionHorizon, tradeUnit: tu, orderDeadline: dl, ciGame: null,
    });
  }
  const sr = data.sales.options.find((o) => o.key === 'shortageRule')?.choices ?? [];
  const rule = sr.find((x) => x.toLowerCase() === r2.sales.shortageRule.value.toLowerCase());
  if (!rule) throw new Error(`Shortage rule "${r2.sales.shortageRule.value}" lạ`);
  i.sales.shortageRule = rule;
  // Sales > forecasting: % đang nhập từng SKU (R2_Sales_forecasting)
  for (const f of r2.sales.forecasting) i.sales.forecastPct[f.sku] = f.pct;
  return i;
}

/**
 * ROUND 3: bộ ĐANG NHẬP (TFC_Official_R3.xlsx = bộ đã nộp Round 2, forecast 0%) + số NCC quan sát ở Round 2.
 * Ô forecast của web tính trên Weekly demand ROUND 2 (data.forecasting); game R3 tính trên Weekly demand R3 (đã gồm khuyến mãi)
 * → quy đổi để ra đúng CÙNG số forecast: % web = Weekly demand R3 × (1 + % game R3) ÷ Weekly demand R2 − 1.
 */
export function officialR3StartInputs(data: Round0Data, r3: OfficialR3Data, r2Results?: OfficialR1Results): Inputs {
  const i = officialR2StartInputs(data, r3 as unknown as OfficialR2Data, r2Results);
  const d = r3.ops.decisions;
  Object.assign(i.ops, { inflatePet: d.inflatePet, outsourceFg: d.outsourceFg, mccPartner: d.mccPartner ?? '' });
  for (const k of r3.purchasing.contracts) {
    if (k.vmi) i.purchasing.vmi = { ...i.purchasing.vmi, [k.component]: true };
    if (k.supplierDevelopment) i.purchasing.supplierDevelopment = { ...i.purchasing.supplierDevelopment, [k.component]: true };
  }
  for (const k of r3.sales.contracts) i.sales.customers[k.customer].vmi = k.vmi;
  for (const f of r3.sales.forecasting) i.sales.forecastPct[f.sku] = webForecastPct(data, f.sku, f.pct);
  return i;
}
/**
 * ROUND 3: phiếu nộp (notes/R3_chot_nop.json, "đường dẫn ô → giá trị") áp lên bộ đang nhập, đúng như người ta bấm đổi từng ô trên web.
 * Ô không có trong bộ đang nhập → báo lỗi, để gõ sai tên ô không lặng lẽ mất.
 */
export function officialR3SubmitInputs(data: Round0Data, start: Inputs, plan: Record<string, unknown>): Inputs {
  const i = structuredClone(start);
  for (const [k, v] of Object.entries(plan)) {
    const s = k.split('.');
    if (k === 'sales.uuTien') {
      const rule = data.sales.options.find((o) => o.key === 'shortageRule')?.choices?.find((x) => /priority/i.test(x));
      if (!rule) throw new Error('Thiếu dữ liệu: ô Shortage rule không có lựa chọn Customer priority');
      i.sales.shortageRule = rule; i.sales.customerPriority = String(v).split('>'); continue;
    }
    if (k.startsWith('purchasing.agreedReliability.')) {
      const c = s[2] as ComponentKey;
      i.purchasing.terms[c] = editTerms(data, c, i.purchasing.suppliers[c], i.purchasing.terms[c], { agreedReliability: Number(v) }); continue;
    }
    let o = i as unknown as Record<string, unknown>;
    for (const x of s.slice(0, -1)) o = (o?.[x] ?? {}) as Record<string, unknown>;
    const last = s[s.length - 1];
    if (!(last in o)) throw new Error(`Phiếu nộp Round 3: không có ô "${k}"`);
    o[last] = v;
  }
  return i;
}
const wd = (data: Round0Data, sku: SkuKey) => ({ r2: data.forecasting?.find((f) => f.sku === sku)?.weeklyDemand, r3: data.newOptionsR3?.weeklyDemand[sku] });
/** % gõ trong game R3 → % của ô web (cùng số forecast). */
export function webForecastPct(data: Round0Data, sku: SkuKey, gamePct: number): number {
  const w = wd(data, sku);
  return w.r2 && w.r3 ? (w.r3 * (1 + gamePct)) / w.r2 - 1 : gamePct;
}
/** % của ô web → % phải gõ trong game R3; null = thiếu Weekly demand R3. */
export function gameForecastPctR3(data: Round0Data, sku: SkuKey, webPct: number): number | null {
  const w = wd(data, sku);
  return w.r2 && w.r3 ? (w.r2 * (1 + webPct)) / w.r3 - 1 : null;
}
/**
 * Các mức của ô Forecast: đúng bước 5% game nhận. `game` = % gõ trong game, `web` = % model dùng (Round 3: quy từ Weekly demand R3 về R2).
 * Trước 24/12 web liệt kê bước 5% trên Weekly demand CŨ → mức 0% của Round 3 (web +6,6%) biến mất ngay khi thử mức khác, không quay lại được.
 */
export function forecastLevels(data: Round0Data, sku: SkuKey, lim: { min: number; max: number }): { game: number; web: number }[] {
  const out: { game: number; web: number }[] = [];
  for (let g = Math.round(lim.min * 100); g <= Math.round(lim.max * 100); g += 5) {
    const web = webForecastPct(data, sku, g / 100);
    if (web >= lim.min - 1e-12 && web <= lim.max + 1e-12) out.push({ game: g / 100, web });
  }
  return out;
}
