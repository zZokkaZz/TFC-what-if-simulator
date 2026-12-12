/**
 * Đánh giá nhanh kịch bản bằng simulator (dùng cho thương lượng giữa các phòng).
 * Gốc = bộ quyết định round gần nhất đã nộp, với số NCC thật của game: mặc định Round 2 (round2Inputs);
 * BASE_ROUND=1 → gốc Round 1 (để dựng lại các bảng R2 cũ: K2, M1 trong notes/).
 * Chạy: npx tsx scripts/eval.ts '[{"name":"A","patch":{...}}, ...]'   (hoặc đường dẫn file .json)
 * patch = phần ghi đè lên Inputs (merge sâu). Đổi NCC mà không ghi "terms" → điều kiện mặc định của NCC mới.
 * Số NCC tự điền (như đội nhập ô "số game" trên web) khi patch không ghi:
 *  - đổi điều khoản NCC / khách mà không ghi ciGame → bỏ CI game cũ (model dùng bảng CI game / ước lượng);
 *  - cùng NCC, đổi agreed reliability → reliability thực tế = số gốc + Δ (hạ → × COEFFS.reliabilityCutFactor);
 *  - đổi sang NCC đã từng dùng ở R1/R2 → reliability / rejection thực tế theo quan sát gần nhất (src/model/supplierHistory.ts).
 * In: ROI, ROI thận trọng, OP, Investment, điểm 4 phòng (luật tab luật), KPI chính, cảnh báo chéo phòng.
 *
 * ROUND 2 CHÍNH THỨC: OFFICIAL_R2=1 npx tsx scripts/eval.ts '[...]' → gốc = bộ R2 đang nhập (officialR2StartInputs, ROI 22,39%);
 * patch ghi đè lên bộ đó. Mảng (extraLines, extraMixers, catMgmtOff) bị THAY cả mảng. Đổi điều khoản mà không ghi ciGame → bỏ CI ghim.
 * VÒNG CHÍNH THỨC: OFFICIAL=1 npx tsx scripts/eval.ts '[...]' → dữ liệu src/data/official/round0.json, gốc = quyết định R0
 * (= quyết định Round 1 đang nhập trong game, đội chưa sửa). Không dùng lịch sử NCC trial. Khóa SKU nội bộ: 'C-power 1L' =
 * Fressie Orange/Mango+C 1L, 'Mango 1L' = Fressie Orange/Mango 1 liter (meta.skuNames).
 */
import { readFileSync, existsSync } from 'node:fs';
import trialData from '../src/data/round0.json';
import officialData from '../src/data/official/round0.json';
import r1j from '../src/data/round1.json';
import r2j from '../src/data/round2.json';
import offR2j from '../src/data/official/round2.json';
import offR1j from '../src/data/official/round1_results.json';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import { officialR2StartInputs } from '../src/model/officialR2';
import type { ComponentKey, Round0Data } from '../src/data/types';
import type { Round1Data } from '../src/data/round1Types';
import type { Round2Data } from '../src/data/round2Types';
import type { Inputs, PurchasingTerms, Results } from '../src/model/types';
import { simulate, baselineInputs } from '../src/model/simulate';
import { simulateSales, activeShare } from '../src/model/sales';
import { round1Inputs } from '../src/model/round1';
import { round2Inputs } from '../src/model/round2';
import { listingTerms, reliabilityShift } from '../src/model/purchasing';
import { expectedReliability, latestSupplierObservation } from '../src/model/supplierHistory';
import { roleScores, buildKpis } from '../src/model/kpi';
import { crossWarnings } from '../src/model/warnings';

/** OFFICIAL_R2=1 (12/12): vòng chính thức, gốc = bộ Round 2 đang nhập trong game (= quyết định R1 đã nộp, ROI model 22,39%). */
export const OFFICIAL_R2 = process.env.OFFICIAL_R2 === '1';
export const OFFICIAL = process.env.OFFICIAL === '1' || OFFICIAL_R2;
const d = (OFFICIAL ? officialData : trialData) as unknown as Round0Data;
const r1 = r1j as unknown as Round1Data;
const r2 = r2j as unknown as Round2Data;
const trialD = trialData as unknown as Round0Data;
export const R1 = round1Inputs(trialD, r1);
export const R2 = round2Inputs(trialD, r2);
export const BASE_ROUND = OFFICIAL ? 0 : process.env.BASE_ROUND === '1' ? 1 : 2;
/** Bộ quyết định gốc (trial: round gần nhất, số NCC thật; official: R0 = Round 1 đang nhập). */
export const BASE = OFFICIAL_R2 ? officialR2StartInputs(d, offR2j as unknown as OfficialR2Data, offR1j as unknown as OfficialR1Results)
  : OFFICIAL ? baselineInputs(d) : BASE_ROUND === 1 ? R1 : R2;
const baseRes = simulate(BASE, d);
const r0Res = simulate(baselineInputs(d), d); // KPI / điểm phòng neo theo R0 (số sheet) như trên web

function merge(a: any, b: any): any {
  if (Array.isArray(b) || typeof b !== 'object' || b === null) return b;
  const o = { ...(a ?? {}) };
  for (const k of Object.keys(b)) o[k] = merge(a?.[k], b[k]);
  return o;
}
const PUR_KEYS = ['transport', 'tradeUnit', 'quality', 'deliveryWindow', 'paymentTermWeeks', 'agreedReliability'] as const;
const SALES_KEYS = ['serviceLevelType', 'serviceLevel', 'shelfLife', 'orderDeadline', 'tradeUnit', 'paymentTermWeeks', 'promotionalPressure', 'promotionHorizon'] as const;
/** Điều kiện mặc định của NCC + số thực tế theo lịch sử (nếu đã dùng ở R1/R2, quan sát ≤ round gốc). */
export function termsFor(c: ComponentKey, supplier: string): PurchasingTerms {
  const t = listingTerms(d, c, supplier); // official R2: niêm yết mới (Laranja Grande, Dose)
  if (OFFICIAL) return t; // chưa có lịch sử NCC của vòng chính thức
  const obs = latestSupplierObservation(c, supplier, BASE_ROUND);
  if (obs) { t.reliabilityActual = expectedReliability(obs, t.agreedReliability); t.rejectionActual = obs.quality === t.quality ? obs.rejection : null; }
  return t;
}
/** Sau khi đổi điều khoản của NCC `c` (so với `prev`): bỏ CI game cũ, dịch reliability thực tế theo Δ cam kết. */
export function retune(t: PurchasingTerms, prev: PurchasingTerms, explicit: Record<string, unknown> = {}) {
  if (!('ciGame' in explicit) && PUR_KEYS.some((k) => String(t[k]) !== String(prev[k]))) t.ciGame = null;
  if (!('reliabilityActual' in explicit) && t.reliabilityActual !== null && Math.abs(t.agreedReliability - prev.agreedReliability) > 1e-9)
    t.reliabilityActual = Math.min(1, Math.max(0, (prev.reliabilityActual ?? t.reliabilityActual) + reliabilityShift(t.agreedReliability - prev.agreedReliability)));
  if (!('rejectionActual' in explicit) && t.quality !== prev.quality) t.rejectionActual = null;
}
export function apply(patch: any): Inputs {
  const i: Inputs = merge(structuredClone(BASE), patch);
  for (const c of Object.keys(i.purchasing.terms) as ComponentKey[]) {
    const pt = patch?.purchasing?.terms?.[c] ?? {};
    const sup = i.purchasing.suppliers[c];
    if (sup !== BASE.purchasing.suppliers[c]) {
      const fresh = termsFor(c, sup);
      const t = { ...fresh, ...pt };
      retune(t, fresh, pt);
      i.purchasing.terms[c] = t;
    } else if (patch?.purchasing?.terms?.[c]) retune(i.purchasing.terms[c], BASE.purchasing.terms[c], pt);
  }
  for (const [name, pc] of Object.entries<any>(patch?.sales?.customers ?? {})) {
    const t = i.sales.customers[name], t0 = BASE.sales.customers[name];
    if (t && t0 && !('ciGame' in pc) && SALES_KEYS.some((k) => String((t as any)[k]) !== String((t0 as any)[k]))) t.ciGame = null;
  }
  return i;
}
/**
 * Phép thử căng "SL trượt" (03/12, kiểm định lệnh 1) — KHÔNG đổi model: giả sử game giao SL order lines / pieces từng SKU
 * thấp hơn model `slip` (0,01 = 1 điểm), tính lại phạt/thưởng, giữ chi phí và Investment. Mốc 1–2 điểm lấy từ sai số
 * thật: trial R2, trước hiệu chỉnh model đoán SL SKU cao hơn game 2,4–3,5 điểm (ROUND2_BACKTEST.md mục 1–2).
 */
export function slipRoi(i: Inputs, r: Results, slip: number): number {
  const clip = (x: number) => Math.max(0, Math.min(1, x));
  const sc = { ...r.sc, products: r.sc.products.map((p) => ({ ...p, slPiecesEst: clip(p.slPiecesEst - slip), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip((p.sheet.slOrderLines.value ?? p.slPiecesEst) - slip) } } })) };
  const s2 = simulateSales(d, sc, i);
  return (r.finance.operatingProfit - (r.sales.realizedRevenue - s2.realizedRevenue)) / r.finance.investment;
}
const pct = (x: number) => (x * 100).toFixed(2) + '%';
const eur = (x: number) => Math.round(x).toLocaleString('vi-VN');
export function report(name: string, i: Inputs, r: Results = simulate(i, d)): string {
  const rs = roleScores(d, r, r0Res), rs0 = roleScores(d, baseRes, r0Res);
  const k = (l: string) => buildKpis(d, r, r0Res).find((x) => x.label === l)?.scenario ?? NaN;
  const scores = rs.map((s, j) => {
    const v = s.scenario, v0 = rs0[j].scenario;
    const f = s.unit === 'eur' ? eur : s.unit === 'pct' ? pct : (x: number) => x.toFixed(4);
    const better = s.good === 'up' ? v > v0 + 1e-9 : v < v0 - 1e-9, worse = s.good === 'up' ? v < v0 - 1e-9 : v > v0 + 1e-9;
    return `${s.dept} ${f(v)} (${better ? 'tốt hơn' : worse ? 'XẤU HƠN' : '='} gốc)`;
  }).join(' | ');
  const w = crossWarnings(d, BASE, i, r, baseRes).filter((x) => x.severity === 'critical').map((x) => x.title);
  return [
    `=== ${name}`,
    `ROI ${pct(r.finance.roi)} (thận trọng ${pct(r.conservative.roi)}; SL trượt 1 / 2 điểm: ${pct(slipRoi(i, r, 0.01))} / ${pct(slipRoi(i, r, 0.02))}) | ΔROI vs gốc ${OFFICIAL_R2 ? "R2 đang nhập" : `R${BASE_ROUND}`}-model ${((r.finance.roi - baseRes.finance.roi) * 100).toFixed(2)} điểm | OP ${eur(r.finance.operatingProfit)} | Investment ${eur(r.finance.investment)} | Revenue ${eur(r.finance.realizedRevenue)}`,
    `Điểm phòng: ${scores}`,
    `SL khách (order lines): ${r.sales.customers.map((c) => (activeShare(d, i, c.customer) <= 0 ? `${c.customer} không bán (bỏ hết SKU ở cat. mgmt)` : `${c.customer} ${pct(c.slOrderLines)} (hứa ${pct(c.promised)}, ${c.penalty >= 0 ? 'thưởng' : 'phạt'} ${eur(c.penalty)})`)).join('; ')}`,
    // Codex 12/12: hứa SL cao hơn SL model đoán = đang bị phạt; bài học R1: game giao SAVE thấp hơn model ~1,7 điểm
    ...(() => {
      const over = r.sales.customers.filter((c) => activeShare(d, i, c.customer) > 0 && c.promised > c.slOrderLines + 1e-9);
      return over.length ? [`Rủi ro SL: hứa > SL model ở ${over.map((c) => `${c.customer} (hứa ${pct(c.promised)} > ${pct(c.slOrderLines)}, phạt ${eur(c.penalty)})`).join(', ')} → xem ROI trượt 1 / 2 điểm; SAVE thực tế thấp hơn model ~1,7 điểm (R1)`] : [];
    })(),
    `Adherence ${pct(k('Production plan adherence'))} | Obsolete ${pct(k('Obsolete products (%)'))} | Cube NL ${pct(k('Cube utilization raw materials warehouse'))} TP ${pct(k('Cube utilization finished goods warehouse'))} | Availability NL ${pct(k('Availability components (%)'))} | Tăng ca ${r.ops.line.overtime.toFixed(1)} h/tuần | Overflow NL ${eur(r.ops.rm.overflowCost)} TP ${eur(r.ops.fg.overflowCost)} | Thời vụ kho NL ${eur(r.ops.rm.flexCost)} TP ${eur(r.ops.fg.flexCost)}`,
    `Tuổi tồn TP tối đa: ${r.sc.products.map((p) => `${p.sku} ${p.maxAgeWeeks.toFixed(1)}/${(p.allowedAgeWeeks ?? NaN).toFixed(1)}`).join(', ')} | Mẻ trộn C-power PET ${Math.round(r.ops.production.find((p) => p.sku === 'C-power PET')!.batchLiters)} L`,
    w.length ? `Cảnh báo đỏ: ${w.join(' / ')}` : 'Cảnh báo đỏ: không',
  ].join('\n');
}
if (process.argv[1]?.endsWith("eval.ts") && process.argv[2]) {
  const arg = process.argv[2];
  const list = JSON.parse(existsSync(arg) ? readFileSync(arg, 'utf8') : arg);
  console.log(report(OFFICIAL_R2 ? 'GỐC = OFFICIAL R2 đang nhập (= quyết định R1 đã nộp)' : OFFICIAL ? 'GỐC = OFFICIAL R0 (= Round 1 đang nhập, chưa sửa)' : `GỐC = quyết định Round ${BASE_ROUND} (model, số NCC thật)`, BASE, baseRes));
  for (const s of Array.isArray(list) ? list : [list]) console.log(report(s.name ?? 'kịch bản', apply(s.patch ?? s)));
}
