/**
 * DÒ PHƯƠNG ÁN ROUND 3 (23/12/2026): xuất phát từ bộ R3 đang nhập (= bộ nộp R2), đổi từng ô, giữ khi MỨC TĂNG ROI (so với chính bộ xuất phát,
 * cùng tình huống) tốt lên ở tình huống xấu nhất. Không đổi model, không ghi file; hệ số chỉ đổi tạm trong lúc chạy rồi trả về.
 * Forecast khóa 0% ở game: nhu cầu model đã bằng Weekly demand R3 (lệch ≤ 1%), nên hạ forecast chỉ là cắt đệm trá hình.
 * Tình huống: hai đời model × hai độ dốc deadline; mức giao trượt 1 điểm; cắt safety stock TP nhạy như số game gợi ý (SS_SENS).
 * 24/12: giữ nguyên để chạy lại đúng lần dò ra bộ 9 ô → mọi tình huống chạy MODEL TRƯỚC 24/12 (slAnchorR2: 0). Bộ chấm mới: scripts/cham-r3.ts.
 * Chạy: npx tsx scripts/do-phuong-an-r3.ts [None|Conventional] [inflate|noinflate] [keepdl]   → in JSON ở dòng cuối.
 */
import { pathToFileURL } from 'node:url';
import off from '../src/data/official/round0.json';
import r3j from '../src/data/official/round3.json';
import r2q from '../src/data/official/round2_results.json';
import type { ComponentKey, Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR3Data } from '../src/data/officialR3Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Inputs, Results } from '../src/model/types';
import { BEFORE_2212, BEFORE_2412, BEFORE_R3KQ, COEFFS } from '../src/model/assumptions';
import { officialR3StartInputs } from '../src/model/officialR2';
import { reliabilityShift } from '../src/model/purchasing';
import { applyVmi } from '../src/model/round3';
import { simulateSales } from '../src/model/sales';
import { simulate } from '../src/model/simulate';

export const d = off as unknown as Round0Data;
export const START = officialR3StartInputs(d, r3j as unknown as OfficialR3Data, r2q as unknown as OfficialR1Results);
export const SKUS = Object.keys(START.sc.products) as SkuKey[];
const COMPS = Object.keys(START.sc.components) as ComponentKey[], CUSTS = Object.keys(START.sales.customers);
/** Cắt 1 tuần safety stock TP của một SKU → mức giao SKU đó tụt thêm bao nhiêu [suy luận, cận trên]: 4 mã cắt R2 mất 7,0 điểm cho 1,9 tuần. */
export const SS_SENS = 0.07 / 1.9;
const cf = COEFFS as unknown as Record<string, { value: number }>;
export const withC = <T>(v: Record<string, number>, f: () => T): T => {
  const k = Object.keys(v), keep = k.map((x) => cf[x].value);
  k.forEach((x) => { cf[x].value = v[x]; });
  try { return f(); } finally { k.forEach((x, n) => { cf[x].value = keep[n]; }); }
};
const OLD = BEFORE_2212 as unknown as Record<string, number>, N = { ...BEFORE_2412, ...BEFORE_R3KQ, outsourceFgPrepMinutes: 6 }; // tiền thuê kho theo hóa đơn thật Round 3 (ASSUMPTIONS 74)
export const SCEN: { name: string; c: Record<string, number>; slip?: number; ss?: boolean }[] = [
  { name: 'mới', c: { ...N, deadlineShortagePerHour: 0.0015 } },
  { name: 'mới, deadline nhạy', c: { ...N, deadlineShortagePerHour: 0.005 } },
  { name: 'cũ', c: { ...N, ...OLD, deadlineShortagePerHour: 0.0015 } },
  { name: 'cũ, deadline nhạy', c: { ...N, ...OLD, deadlineShortagePerHour: 0.005 } },
  { name: 'mới, trượt 1 điểm', c: { ...N, deadlineShortagePerHour: 0.0015 }, slip: 0.01 },
  { name: 'mới, đệm nhạy', c: { ...N, deadlineShortagePerHour: 0.0015 }, ss: true },
];
const clip = (x: number) => Math.max(0, Math.min(1, x));
export function roiAdj(i: Inputs, r: Results, drop: (s: SkuKey) => number): number {
  const sc = { ...r.sc, products: r.sc.products.map((p) => ({ ...p, slPiecesEst: clip(p.slPiecesEst - drop(p.sku)), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip((p.sheet.slOrderLines.value ?? p.slPiecesEst) - drop(p.sku)) } } })) };
  return (r.finance.operatingProfit - (r.sales.realizedRevenue - simulateSales(d, sc, applyVmi(i, d)).realizedRevenue)) / r.finance.investment;
}
export function rois(i: Inputs): number[] {
  const memo = new Map<string, Results>();
  return SCEN.map((s) => withC(s.c, () => {
    const k = JSON.stringify(s.c), r = memo.get(k) ?? simulate(i, d); memo.set(k, r);
    if (s.slip) return roiAdj(i, r, () => s.slip!);
    // đệm THỰC (đã gồm phần forecast lệch nhu cầu): hạ forecast cũng là cắt đệm
    if (s.ss) return roiAdj(i, r, (p) => SS_SENS * Math.max(0, START.sc.products[p].safetyStockWeeks - (r.forecast.products.find((x) => x.sku === p)?.ssEffective ?? i.sc.products[p].safetyStockWeeks)));
    return r.finance.roi;
  }));
}
export const ROI0 = rois(START);
export const gains = (i: Inputs) => rois(i).map((x, n) => (x - ROI0[n]) * 100);
const score = (i: Inputs) => { const g = gains(i); return Math.min(...g) * 0.7 + (g.reduce((a, b) => a + b, 0) / g.length) * 0.3; };

/** Bước nhỏ hơn mức này (điểm ROI) coi như nhiễu: không đổi ô, để phiếu nhập ngắn. */
const MIN_GAIN = 0.04;
type Move = [string, (i: Inputs) => void];
const r2 = (x: number) => Math.round(x * 100) / 100;
function moves(cur: Inputs, keepDl: boolean): Move[] {
  const m: Move[] = [], o = cur.ops;
  const num = (n: string, get: (i: Inputs) => number, set: (i: Inputs, v: number) => void, steps: number[], lo: number, hi: number) => {
    for (const s of steps) { const v = r2(get(cur) + s); if (v >= lo && v <= hi) m.push([`${n} ${r2(get(cur))} → ${v}`, (i) => set(i, v)]); }
  };
  num('Chỗ kho NL', (i) => i.ops.rmPalletLocations, (i, v) => { i.ops.rmPalletLocations = v; }, [-150, -100, -50, -25, 25, 50, 100], 0, 1000);
  num('FTE kho NL', (i) => i.ops.rmFte, (i, v) => { i.ops.rmFte = v; }, [-1, 1], 1, 8);
  num('Intake', (i) => i.ops.intakeDays, (i, v) => { i.ops.intakeDays = v; }, [-1, 1], 1, 10);
  if ((o.outsourceFg ?? 'None') === 'None') {
    num('Chỗ kho TP', (i) => i.ops.fgPalletLocations, (i, v) => { i.ops.fgPalletLocations = v; }, [-200, -100, -50, -25, 25, 50], 200, 3000);
    num('FTE kho TP', (i) => i.ops.fgFte, (i, v) => { i.ops.fgFte = v; }, [-1, 1], 1, 8);
  }
  num('Ca', (i) => i.ops.shifts, (i, v) => { i.ops.shifts = v; }, [-1, 1], 2, 5);
  for (const v of ['None', 'Minimal', 'Extensive'] as const) m.push([`PM ${v}`, (i) => { i.ops.preventiveMaintenance = v; }]);
  for (const l of d.ops.lines) m.push([`Dây chuyền ${l.name}`, (i) => { i.ops.bottlingLine = l.name; }]);
  for (const x of d.ops.mixers) m.push([`Máy trộn ${x.name}`, (i) => { i.ops.mixer = x.name; }]);
  for (const c of COMPS) {
    num(`SS ${c}`, (i) => i.sc.components[c].safetyStockWeeks, (i, v) => { i.sc.components[c].safetyStockWeeks = v; }, [-0.5, -0.2, -0.1, 0.1, 0.2, 0.5], Math.max(0.5, START.sc.components[c].safetyStockWeeks - 1.5), 8);
    num(`Lot ${c}`, (i) => i.sc.components[c].lotSizeWeeks, (i, v) => { i.sc.components[c].lotSizeWeeks = v; }, [-0.5, -0.2, -0.1, 0.1, 0.2, 0.5], 0.1, 8);
    m.push([`VMI NCC ${c}`, (i) => { i.purchasing.vmi = { ...i.purchasing.vmi, [c]: !i.purchasing.vmi?.[c] }; }]);
    // cam kết đúng hẹn: so với hợp đồng R3 (CI tra bảng, reliability thực tế dịch theo)
    const a0 = START.purchasing.terms[c];
    for (const s of [-3, -1, 1, 3]) {
      const v = r2(cur.purchasing.terms[c].agreedReliability + s / 100);
      if (Math.abs(v - a0.agreedReliability) <= 0.0501 && v <= 0.99) m.push([`Cam kết ${c} ${r2(cur.purchasing.terms[c].agreedReliability)} → ${v}`, (i) => {
        const same = Math.abs(v - a0.agreedReliability) < 1e-9;
        i.purchasing.terms[c] = { ...a0, agreedReliability: v, ciGame: same ? a0.ciGame : null, reliabilityActual: a0.reliabilityActual === null ? null : clip(a0.reliabilityActual + reliabilityShift(v - a0.agreedReliability)) };
      }]);
    }
  }
  for (const s of SKUS) {
    const small = s !== 'Orange 1L' && s !== 'Orange PET';
    num(`SS ${s}`, (i) => i.sc.products[s].safetyStockWeeks, (i, v) => { i.sc.products[s].safetyStockWeeks = v; }, [-0.3, -0.1, 0.1, 0.3], small ? START.sc.products[s].safetyStockWeeks : 1.8, 5);
    num(`Interval ${s}`, (i) => i.sc.products[s].productionIntervalDays, (i, v) => { i.sc.products[s].productionIntervalDays = v; }, [-3, -1, 1, 3], 3, 20);
  }
  for (const c of CUSTS) {
    const t = START.sales.customers[c];
    for (const s of [-0.01, 0.01]) { const v = r2(cur.sales.customers[c].serviceLevel + s); if (v >= 0.92 && v <= 0.99) m.push([`Hứa ${c} ${v}`, (i) => { i.sales.customers[c].serviceLevel = v; }]); }
    for (const s of [-0.02, -0.01, 0.01, 0.02]) { const v = r2(cur.sales.customers[c].shelfLife + s); if (v >= 0.62 && v <= 0.8) m.push([`Shelf ${c} ${v}`, (i) => { i.sales.customers[c].shelfLife = v; }]); }
    if (!keepDl) for (const v of ['12.00', '14.00', '17.00', '20.00']) m.push([`Deadline ${c} ${v}`, (i) => { i.sales.customers[c].orderDeadline = v; }]);
    for (const v of ['None', 'Light', 'Middle', 'Heavy']) m.push([`Khuyến mãi ${c} ${v}`, (i) => { i.sales.customers[c].promotionalPressure = v; }]);
    if (t.promotionHorizon === 'Long') m.push([`Horizon ${c} Middle`, (i) => { i.sales.customers[c].promotionHorizon = 'Middle'; }]);
  }
  return m;
}
export function search(init: Inputs, keepDl = false, log: (s: string) => void = () => {}) {
  let cur = structuredClone(init), best = score(cur);
  const path: { move: string; score: number }[] = [];
  for (let n = 0; n < 60; n++) {
    // chấm mọi nước đi, rồi áp LẦN LƯỢT các nước tốt nhất (mỗi nước chấm lại trên bộ mới nhất)
    const scored = moves(cur, keepDl).map(([name, f]) => { const i = structuredClone(cur); f(i); return { name, f, s: score(i) }; }).filter((x) => x.s > best + MIN_GAIN).sort((a, b) => b.s - a.s);
    if (!scored.length) break;
    let any = false;
    for (const x of scored.slice(0, 12)) {
      const i = structuredClone(cur); x.f(i); const s = score(i);
      if (s > best + MIN_GAIN) { cur = i; best = s; any = true; path.push({ move: x.name, score: s }); log(`${best.toFixed(2)}  ${x.name}`); }
    }
    if (!any) break;
  }
  return { i: cur, best, path };
}

if (/do-phuong-an-r3/.test(process.argv[1] ?? '') && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), i = structuredClone(START);
  for (const c of CUSTS) i.sales.customers[c].ciGame = null; // CI tra bảng Negotiate khi đổi điều khoản
  i.ops.outsourceFg = a[0] ?? 'None'; i.ops.inflatePet = a[1] === 'inflate';
  if (i.ops.inflatePet) { i.ops.rmPalletLocations = 150; i.ops.rmFte = 1; }
  const f = (g: number[]) => g.map((x, n) => `${SCEN[n].name} ${x >= 0 ? '+' : ''}${x.toFixed(2)}`).join(' | ');
  console.log('ROI bộ xuất phát:', ROI0.map((x, n) => `${SCEN[n].name} ${(x * 100).toFixed(2)}`).join(' | '));
  console.log('Trước khi dò:', f(gains(i)));
  const r = search(i, a[2] === 'keepdl', (s) => console.log('  ', s));
  console.log('Sau khi dò:', f(gains(r.i)));
  const s = simulate(r.i, d);
  console.log('ROI', (s.finance.roi * 100).toFixed(2), 'OP', Math.round(s.finance.operatingProfit), 'Inv', Math.round(s.finance.investment), s.sales.customers.map((c) => `${c.customer} hứa ${c.promised} giao ${(c.slOrderLines * 100).toFixed(1)}`).join(' · '), 'adherence', s.ops.line.planAdherence.toFixed(3));
  console.log(JSON.stringify(r.i));
}
