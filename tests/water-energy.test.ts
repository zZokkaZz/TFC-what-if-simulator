// 13/12/2026: Water theo số lô sản xuất, Energy theo giờ run dây chuyền (thôi giữ số R0 — người dùng cho sửa khi có bằng chứng game).
// Bằng chứng đọc thẳng từ file (không gõ tay số game): Water ÷ số lô ≈ hằng số ở 5 round; Energy đổi theo giờ run ở trial R2, official R1.
// Lý do + số: ASSUMPTIONS.md mục 54.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import data from '../src/data/round0.json';
import r1j from '../src/data/round1.json';
import r2j from '../src/data/round2.json';
import off from '../src/data/official/round0.json';
import gj from '../src/data/official/round1_results.json';
import type { Round0Data } from '../src/data/types';
import type { Round1Data } from '../src/data/round1Types';
import type { Round2Data } from '../src/data/round2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Results } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { round1Inputs } from '../src/model/round1';
import { round2Inputs } from '../src/model/round2';
import { COEFFS } from '../src/model/assumptions';

process.env.OFFICIAL = '1';
const { apply } = await import('../scripts/eval');

const d = data as unknown as Round0Data, od = off as unknown as Round0Data;
const r1 = r1j as unknown as Round1Data, r2 = r2j as unknown as Round2Data, g = gj as unknown as OfficialR1Results;
const fin = (res: Results, l: string) => res.finance.rows.find((x) => x.label === l)!.value;
const tab2 = (dd: Round0Data, l: string) => dd.finance.lines.find((x) => x.label === l)!.value;
const sheetBatches = (dd: Round0Data) => dd.supplyChain.productStock.reduce((s, p) => s + (p.batches ?? 0), 0);

const actualR1 = (() => {
  const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
  for (const c of Object.keys(patch.purchasing.terms)) {
    const t = patch.purchasing.terms[c], comp = (g.components as any)[c];
    t.ciGame = (g.decisions.purchasing as any)[c]['Contract index'];
    t.reliabilityActual = comp.reliability;
    t.rejectionActual = comp.rejection;
  }
  return apply(patch);
})();
// 19/12: mặc định Energy theo LÍT (COEFFS.energyLitersRule = 1, tests/rules-r2-official.test.ts). File này giữ kiểm cách theo GIỜ RUN
// (vẫn là đường dự phòng trong code) → đo với energyLitersRule = 0. Water không phụ thuộc công tắc này.
const withRunHourEnergy = <T,>(f: () => T): T => {
  const keep = COEFFS.energyLitersRule.value;
  COEFFS.energyLitersRule.value = 0;
  try { return f(); } finally { COEFFS.energyLitersRule.value = keep; }
};
const rounds: [string, Round0Data, Results, (l: string) => number][] = withRunHourEnergy(() => [
  ['trial R1', d, simulate(round1Inputs(d, r1), d), (l: string) => r1.finance.rows.find((x) => x.label === l)!.r1],
  ['trial R2', d, simulate(round2Inputs(d, r2), d), (l: string) => r2.finance.rows.find((x) => x.label === l)!.r2],
  ['official R1', od, simulate(actualR1, od), (l: string) => g.finance.find((x) => x.label === l)!.r1],
]);

describe('Water theo số lô sản xuất', () => {
  it('bằng chứng game: Water ÷ số lô (tab 2 ÷ tab 7) gần như hằng số — trial R0 vs official R0 lệch < 2%', () => {
    const a = tab2(d, 'Water') / sheetBatches(d), b = tab2(od, 'Water') / sheetBatches(od);
    expect(Math.abs(a / b - 1)).toBeLessThan(0.02);
    // official R1: Water game ÷ số lô game (Σ batches 6 SKU)
    const nG = Object.values(g.products).reduce((s, p: any) => s + p.batches, 0);
    expect(Math.abs((g.finance.find((x) => x.label === 'Water')!.r1 / nG) / b - 1)).toBeLessThan(0.02);
  });
  it('baseline = đúng tab 2 (trial và official)', () => {
    for (const dd of [d, od]) expect(fin(simulate(baselineInputs(dd), dd), 'Water')).toBe(tab2(dd, 'Water'));
  });
  it.each(rounds.map((x) => x[0]))('%s: model ±5% game (official R1 lệch do số lô model 100,8 vs game 97,9)', (n) => {
    const [, , res, game] = rounds.find((x) => x[0] === n)!;
    expect(Math.abs(fin(res, 'Water') / game('Water') - 1)).toBeLessThan(0.05);
  });
  it('production interval ngắn hơn → nhiều lô hơn → Water tăng', () => {
    const i = baselineInputs(d);
    i.sc.products['Orange 1L'].productionIntervalDays = 5;
    expect(fin(simulate(i, d), 'Water')).toBeGreaterThan(tab2(d, 'Water'));
  });
});

describe('Energy theo giờ run dây chuyền (COEFFS.energyPerRunHourShare; đường dự phòng khi energyLitersRule = 0)', () => {
  it('baseline = đúng tab 2 (trial và official)', () => {
    for (const dd of [d, od]) expect(fin(simulate(baselineInputs(dd), dd), 'Energy')).toBe(tab2(dd, 'Energy'));
  });
  it.each(rounds.map((x) => x[0]))('%s: model ±1% game (giữ R0 lệch đến 9%)', (n) => {
    const [, , res, game] = rounds.find((x) => x[0] === n)!;
    expect(Math.abs(fin(res, 'Energy') / game('Energy') - 1)).toBeLessThan(0.01);
  });
  it('hệ số suy từ 2 game khác nhau cùng độ lớn: trial R2 và official R1 (ΔEnergy game ÷ Energy R0 ÷ Δ giờ run model) trong ±15% hệ số', () => {
    for (const [, dd, res, game] of rounds.slice(1)) {
      const k = (game('Energy') / tab2(dd, 'Energy') - 1) / (res.ops.line.run - dd.ops.results.line.run);
      expect(Math.abs(k / COEFFS.energyPerRunHourShare.value - 1)).toBeLessThan(0.15);
    }
  });
  it('thêm ca: Energy chỉ đổi theo giờ run (không theo số ca) — official R1: 3 → 4 ca mà Energy giảm 8,5%', () => {
    const i = baselineInputs(d);
    i.ops.shifts = 3;
    const r = withRunHourEnergy(() => simulate(i, d));
    const k = 1 + COEFFS.energyPerRunHourShare.value * (r.ops.line.run - d.ops.results.line.run);
    expect(fin(r, 'Energy')).toBeCloseTo(tab2(d, 'Energy') * k, 6);
    expect(Math.abs(fin(r, 'Energy') / tab2(d, 'Energy') - 1)).toBeLessThan(0.01);
  });
});
