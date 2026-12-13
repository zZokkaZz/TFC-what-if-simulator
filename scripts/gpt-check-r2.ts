/**
 * Kiểm 12 bộ thử + đề xuất lẻ của phản biện ChatGPT (13/12/2026) trên bộ CHỐT R2 chính thức. KHÔNG đổi model:
 * phép thử đổi TẠM hệ số ước lượng (COEFFS) rồi trả lại ngay. Mọi số là [model].
 *
 * Mỗi bộ (patch CHỐT + thay đổi):
 *  - Trọng tài như eval.ts: ROI web, ROBUST (TB thận trọng, SL trượt 1, 2 điểm); ROBUST hiệu chỉnh R1 (r1Adj: tràn kho TP + scrap theo game R1).
 *  - Phép thử ghép (cú sốc cùng lúc, ROBUST hiệu chỉnh): S1 σ nhu cầu ×1,25 + SAVE giao thấp hơn 1,7 điểm; S2 σ ×1,5 + promotion biên cao;
 *    S3 hạ cam kết NCC làm giao kém ×3 + σ ×1,25; S4 hạ cam kết ×4 + Vitamin C rejection 10%; S6 Swiss Fill 2 tốn điện / giờ chạy +12%
 *    (chỉ phần Energy theo giờ chạy); S7 promotion biên thấp (forecast giữ +5%); OB obsolete mũ 0,75 (như game R1).
 *  - Tóm tắt: thấp nhất, TB 3 kịch bản xấu nhất.
 * Chạy: OFFICIAL_R2=1 npx tsx scripts/gpt-check-r2.ts [out=<file.json>]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { ComponentKey, Round0Data } from '../src/data/types';
import type { Inputs, Results, ScResults } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { simulateSales } from '../src/model/sales';
import { COEFFS } from '../src/model/assumptions';
import { apply } from './eval';
import { d, sigmaScore, promoBoundData, r1Adj, evaluate, parseAllow, type Opts } from './optimize-r2';

const OUT = (process.argv.find((a) => a.startsWith('out=')) ?? '').slice(4);
const CHOT = JSON.parse(readFileSync('notes/round2_official_patch.json', 'utf8'))[0].patch;
const pct = (x: number) => (x * 100).toFixed(2);
const clip01 = (x: number) => Math.max(0, Math.min(1, x));
const slipSc = (sc: ScResults, slip: number): ScResults => ({ ...sc, products: sc.products.map((p) => ({ ...p, slPiecesEst: clip01(p.slPiecesEst - slip), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip01((p.sheet.slOrderLines.value ?? p.slPiecesEst) - slip) } } })) });
function referee(i: Inputs, data: Round0Data = d) {
  const r = simulate(i, data);
  const inv = r.finance.investment, op = r.finance.operatingProfit;
  const rev1 = simulateSales(data, slipSc(r.sc, 0.01), i).realizedRevenue, rev2 = simulateSales(data, slipSc(r.sc, 0.02), i).realizedRevenue;
  const cons = r.conservative.operatingProfit / inv, slip1 = (op - (r.sales.realizedRevenue - rev1)) / inv, slip2 = (op - (r.sales.realizedRevenue - rev2)) / inv;
  return { r, main: op / inv, robust: (cons + slip1 + slip2) / 3, op, inv };
}
function withCoef<T>(id: keyof typeof COEFFS, v: number, fn: () => T): T { const c = COEFFS[id] as { value: number }; const o = c.value; c.value = v; try { return fn(); } finally { c.value = o; } }
const saveDelta = (r: Results, i: Inputs, slip: number) => {
  const a = simulateSales(d, slipSc(r.sc, slip), i).customers.find((c) => c.customer === 'SAVE'), b = r.sales.customers.find((c) => c.customer === 'SAVE');
  return a && b ? a.revenue - b.revenue : 0;
};
const E0 = d.finance.lines.find((l) => /^Energy$/i.test(l.label))!.value;
const OPTS: Opts = { obj: 'hedgeAll', allow: parseAllow('all'), optPromise: false, adjR1: true, keepForecast: true };
const PROMO_HIGH = promoBoundData('high'), PROMO_LOW = promoBoundData('low');

function merge(a: any, b: any): any { const o = structuredClone(a); for (const [k, v] of Object.entries(b)) o[k] = v && typeof v === 'object' && !Array.isArray(v) ? merge(o[k] ?? {}, v) : v; return o; }
const rel = (m: Partial<Record<ComponentKey, number>>) => ({ purchasing: { terms: Object.fromEntries(Object.entries(m).map(([c, v]) => [c, { agreedReliability: v }])) } });
const prod = (sku: string, P: number, ss: number) => ({ sc: { products: { [sku]: { productionIntervalDays: P, safetyStockWeeks: ss } } } });
const T: Record<string, any> = {
  T01: rel({ 'Vitamin C': 0.88 }),
  T02: merge(rel({ 'Vitamin C': 0.9 }), { sc: { components: { 'Vitamin C': { safetyStockWeeks: 4.5 } } } }),
  T03: rel({ Orange: 0.85 }),
  T04: rel({ Pack: 0.84, PET: 0.9, Orange: 0.85, 'Vitamin C': 0.88 }),
  T05: prod('Mango 1L', 12, 2.0),
  T06: prod('C-power PET', 10, 2.2),
  T08: { ops: { fgPalletLocations: 1500 } },
  T10: { sales: { customers: { SAVE: { serviceLevel: 0.95 }, Super: { serviceLevel: 0.97 } } } },
};
T.T07 = merge(T.T05, T.T06);
T.T09 = merge(merge(T.T04, T.T07), T.T08);
T.T11 = merge(T.T09, T.T10);
T.T12 = merge(T.T07, { sales: { forecastPct: { 'Orange 1L': 0.1, 'Mango 1L': 0.1 } } });
const X: Record<string, any> = {
  'M1L 10/2.1': prod('Mango 1L', 10, 2.1), 'M1L 12/2.1': prod('Mango 1L', 12, 2.1), 'CPET 11/2.2': prod('C-power PET', 11, 2.2), 'CPET 9/2.2': prod('C-power PET', 9, 2.2),
  'Tight 84': rel({ Pack: 0.84 }), 'Transp 90': rel({ PET: 0.9 }), 'VitC 87': rel({ 'Vitamin C': 0.87 }), 'VitC 90': rel({ 'Vitamin C': 0.9 }),
  'SAVE 95': { sales: { customers: { SAVE: { serviceLevel: 0.95 } } } }, 'Super 97': { sales: { customers: { Super: { serviceLevel: 0.97 } } } },
  'TP 1465': { ops: { fgPalletLocations: 1465 } }, 'TP 1550': { ops: { fgPalletLocations: 1550 } }, 'TP 4 FTE': { ops: { fgFte: 4 } },
  'PM A lot': { ops: { preventiveMaintenance: 'Extensive' } },
  'VitC High': { purchasing: { terms: { 'Vitamin C': { quality: 'High' } } } },
  'PET window 2d': { purchasing: { terms: { PET: { deliveryWindow: '2 days' } } } },
  'Mango SS 4.5': { sc: { components: { Mango: { safetyStockWeeks: 4.5 } } } },
};
const plans: [string, any][] = [['CHỐT', {}], ...Object.entries(T).sort(([a], [b]) => a.localeCompare(b)), ...Object.entries(X)];

const rows: any[] = [];
for (const [name, extra] of plans) {
  const patch = merge(CHOT, extra);
  const i = apply(patch);
  const s = referee(i);
  const r = s.r, inv = s.inv;
  const adj = r1Adj(r).total / inv;
  const robHc = s.robust + adj;
  const hedge = (() => { const e = evaluate(apply(patch), OPTS); return e.ok ? e.obj : NaN; })();
  const sg125 = sigmaScore(i, r, 1.25, 0).robust;
  const S1 = sg125 + saveDelta(r, i, 0.017) / inv + adj;
  const ph = referee(i, PROMO_HIGH);
  const S2 = sigmaScore(i, r, 1.5, 0).robust + (ph.robust - s.robust) + adj;
  const S3 = withCoef('reliabilityCutFactor', 3, () => { const ii = apply(patch), rr = simulate(ii, d); return sigmaScore(ii, rr, 1.25, 0).robust + r1Adj(rr).total / rr.finance.investment; });
  const S4 = withCoef('reliabilityCutFactor', 4, () => { const ii = apply(patch); ii.purchasing.terms['Vitamin C'].rejectionActual = 0.1; const e = referee(ii); return e.robust + r1Adj(e.r).total / e.inv; });
  const runSF2 = r.ops.lines.reduce((a, l) => a + l.run, 0);
  const S6 = robHc - (0.12 * COEFFS.energyPerRunHourShare.value * E0 * runSF2) / inv;
  const pl = referee(i, PROMO_LOW);
  const S7 = pl.robust + r1Adj(pl.r).total / pl.inv;
  const OB = withCoef('obsoleteSpreadIntervalExp', 0.75, () => { const e = referee(apply(patch)); return e.robust + r1Adj(e.r).total / e.inv; });
  const stress = { S1, S2, S3, S4, S6, S7 };
  const vals = Object.values(stress).sort((a, b) => a - b);
  const sv = r.sales.customers.find((c) => c.customer === 'SAVE')!;
  rows.push({ name, main: s.main, robust: s.robust, robHc, hedge, ...stress, OB, min: vals[0], worst3: (vals[0] + vals[1] + vals[2]) / 3,
    saveSl: sv.slOrderLines, m1lSl: r.sc.products.find((p) => p.sku === 'Mango 1L')!.slPiecesEst, warn: r.ops.line.outsourced });
}
const base = rows[0];
const cols = ['main', 'robust', 'robHc', 'hedge', 'S1', 'S2', 'S3', 'S4', 'S6', 'S7', 'OB', 'min', 'worst3'] as const;
console.log('Bộ'.padEnd(16) + cols.map((c) => c.padStart(7)).join('') + '   SAVE SL');
for (const x of rows) console.log(x.name.padEnd(16) + cols.map((c) => (x === base ? pct(x[c]) : ((x[c] - base[c]) * 100 >= 0 ? '+' : '') + ((x[c] - base[c]) * 100).toFixed(2)).padStart(7)).join('') + '   ' + pct(x.saveSl));
console.log('\nHàng CHỐT = giá trị tuyệt đối (%); hàng khác = chênh lệch so với CHỐT (điểm).');
if (OUT) writeFileSync(OUT, JSON.stringify(rows, null, 1));
