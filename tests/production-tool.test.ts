// Production interval tool của game (Round 2): src/model/productionTool.ts phải ra ĐÚNG số tool game đã ghi
// (R2_Ops_interval_thu 103 dòng, R2_Ops_day_chuyen_thu 55 dòng) — số game hiển thị 1 chữ số thập phân → lệch ≤ 0,05 (+ sai số làm tròn cộng dồn).
// Kèm bằng chứng vì sao MODEL không đổi theo tool: changeover thật của 5 round (đã nộp) khớp model hơn tool (ASSUMPTIONS mục 50).
import { describe, expect, it } from 'vitest';
import off from '../src/data/official/round0.json';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import t0j from '../src/data/round0.json';
import t1j from '../src/data/round1.json';
import t2j from '../src/data/round2.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import { productionTool, productionToolLine, type ToolItem } from '../src/model/productionTool';
import { officialR2StartInputs } from '../src/model/officialR2';
import { simulate } from '../src/model/simulate';
import { SKUS } from '../src/model/sales';

const d = off as unknown as Round0Data;
const r2 = r2j as unknown as OfficialR2Data;
const r1 = r1j as unknown as OfficialR1Results;
/** Thứ tự SKU trong chuỗi interval của tab tool. */
const FILE_ORDER: SkuKey[] = ['Orange 1L', 'Mango 1L', 'C-power 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const fc = Object.fromEntries(r2.sales.forecasting.map((f) => [f.sku, f.forecast])) as Record<SkuKey, number>;
const item = (sku: SkuKey, P: number): ToolItem => {
  const p = d.products.find((x) => x.key === sku)!;
  return { sku, packaging: p.packaging, litersPerWeek: fc[sku] * p.litersPerUnit, intervalDays: P };
};
const spec = (name: string) => d.ops.lines.find((l) => l.name === name)!;
const close = (a: number, b: number, tol = 0.051) => Math.abs(a - b) <= tol;

describe('Tool tái tạo = số tool game', () => {
  it('103 dòng R2_Ops_interval_thu (Swiss Fill 1, 4 ca, SMED + speed): chạy / formula / size / tổng / utilization', () => {
    const s = { smed: true, increaseSpeed: true, shifts: 4 };
    expect(r2.ops.intervalTries.length).toBe(103);
    for (const t of r2.ops.intervalTries) {
      const r = productionToolLine(SKUS.map((k) => item(k, t.intervals[k])), spec(r2.ops.tool.line), s);
      const msg = `${t.scenario}: tool ${t.runH}/${t.formulaChangeoverH}/${t.sizeChangeoverH}/${t.totalH} vs ${r.runH.toFixed(2)}/${r.formulaChangeoverH.toFixed(2)}/${r.sizeChangeoverH.toFixed(2)}/${r.totalH.toFixed(2)}`;
      expect(close(r.runH, t.runH) && close(r.formulaChangeoverH, t.formulaChangeoverH) && close(r.sizeChangeoverH, t.sizeChangeoverH), msg).toBe(true);
      expect(close(r.totalH, t.totalH, 0.11), msg).toBe(true);
      expect(close(r.utilization, t.utilization, 0.006), msg).toBe(true);
    }
  });

  it('55 dòng R2_Ops_day_chuyen_thu (4 dây chuyền, số ca, SMED, speed, chia SKU)', () => {
    // SKU của các dòng "Chia 3 / 4" (chép từ tên kịch bản trong file)
    const subsets: Record<string, SkuKey[]> = {
      '4 SKU': ['Orange 1L', 'C-power 1L', 'Orange PET', 'Mango PET'],
      '3 SKU|Swiss Fill 1': ['Orange 1L', 'C-power 1L', 'Orange PET'],
      '2 SKU': ['Mango 1L', 'C-power PET'],
      '3 SKU|MultiFlex 1': ['Mango 1L', 'C-power PET', 'Mango PET'],
      '1L': ['Orange 1L', 'Mango 1L', 'C-power 1L'],
      PET: ['Orange PET', 'C-power PET', 'Mango PET'],
    };
    expect(r2.ops.lineTries.length).toBe(55);
    let n = 0;
    for (const t of r2.ops.lineTries) {
      const m = t.intervals.match(/^(?:(.+?):\s*)?([\d |]+)$/)!;
      const Ps = m[2].split('|').map((x) => Number(x.trim()));
      const skus = m[1] ? (subsets[`${m[1]}|${t.line}`] ?? subsets[m[1]]) : FILE_ORDER;
      expect(skus, t.scenario).toBeTruthy();
      expect(skus.length, t.scenario).toBe(Ps.length);
      const r = productionToolLine(skus.map((k, i) => item(k, Ps[i])), spec(t.line), { smed: t.smed, increaseSpeed: t.increaseSpeed, shifts: t.shifts });
      const msg = `${t.scenario} / ${t.line} ${t.shifts} ca SMED ${t.smed} speed ${t.increaseSpeed} ${t.intervals}: tool ${t.runH}/${t.formulaChangeoverH}/${t.sizeChangeoverH} vs ${r.runH.toFixed(2)}/${r.formulaChangeoverH.toFixed(2)}/${r.sizeChangeoverH.toFixed(2)}`;
      expect(close(r.runH, t.runH) && close(r.formulaChangeoverH, t.formulaChangeoverH) && close(r.sizeChangeoverH, t.sizeChangeoverH), msg).toBe(true);
      expect(close(r.totalH, t.totalH, 0.11), msg).toBe(true);
      expect(close(r.utilization, t.utilization, 0.006), msg).toBe(true);
      n++;
    }
    expect(n).toBe(55);
  });

  it('bộ R2 đang nhập trên web → đúng dòng "Baseline" của tool (99,5 giờ, 69%)', () => {
    const start = officialR2StartInputs(d, r2, r1);
    const res = simulate(start, d);
    const units = Object.fromEntries(res.forecast.products.map((p) => [p.sku, p.forecast ?? p.demand])) as Record<SkuKey, number>;
    const [l] = productionTool(start, d, units);
    const b = r2.ops.tool.result;
    expect(l.name).toBe(r2.ops.tool.line);
    expect([l.runH, l.formulaChangeoverH, l.sizeChangeoverH, l.totalH].map((x) => Math.round(x * 10) / 10)).toEqual([b.runH, b.formulaChangeoverH, b.sizeChangeoverH, b.totalH]);
    expect(Math.round(l.utilization * 100) / 100).toBe(b.utilization);
  });

  it('chia 1L / PET ra 2 dây chuyền trên web → size changeover = 0 ở cả 2 (như tool "Chia 5")', () => {
    const start = officialR2StartInputs(d, r2, r1);
    const x = structuredClone(start);
    x.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 4, smed: true, increaseSpeed: true }];
    x.ops.skuLine = { 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' };
    const res = simulate(x, d);
    const units = Object.fromEntries(res.forecast.products.map((p) => [p.sku, p.forecast ?? p.demand])) as Record<SkuKey, number>;
    const ls = productionTool(x, d, units);
    const g = r2.ops.lineTries.filter((t) => /^Chia 5/.test(t.scenario));
    for (const t of g) {
      const l = ls.find((y) => y.name === t.line)!;
      expect([l.runH, l.formulaChangeoverH, l.sizeChangeoverH].map((v) => Math.round(v * 10) / 10), t.line).toEqual([t.runH, t.formulaChangeoverH, t.sizeChangeoverH]);
    }
  });
});

// Vì sao model KHÔNG đổi theo tool: changeover THẬT của 5 round đã nộp (giờ/tuần, số game) so với công thức tool và model.
// Model: mọi changeover trên dây chuyền chạy cả 1L + PET tính như size changeover, SMED ×0,7, giờ PM nằm trong cột changeover của game.
// Đo bằng tỷ lệ thật ÷ công thức; cùng một bộ dữ liệu (trial / chính thức) tỷ lệ càng ổn định thì công thức càng đúng (neo R0 khử hệ số chung).
describe('Changeover thật (5 round) — model ổn định hơn tool', () => {
  type R = { fH: number; sH: number; smed: boolean; pm: number; actual: number; P: Record<SkuKey, number> };
  const t0 = t0j as unknown as Round0Data;
  const t1 = t1j as unknown as { line: { changeover: number }; decisions: { sc: { products: Record<SkuKey, { productionIntervalDays: number }> } } };
  const t2 = t2j as unknown as typeof t1;
  const P = (x: Record<SkuKey, { productionIntervalDays: number }>) => Object.fromEntries(SKUS.map((s) => [s, x[s].productionIntervalDays])) as Record<SkuKey, number>;
  const sp = (data: Round0Data, name: string) => data.ops.lines.find((l) => l.name === name)!;
  const tl = sp(t0, 'Swiss Fill 2'), ol = sp(d, 'Swiss Fill 1');
  // PM "A little" = 1 giờ / tuần ở trial R1, R2 và chính thức R1; SMED bật ở cả 3 round đó
  const trial: R[] = [
    { fH: tl.formulaChangeoverH, sH: tl.sizeChangeoverH, smed: false, pm: 0, actual: t0.ops.results.line.changeover, P: Object.fromEntries(t0.supplyChain.products.map((p) => [p.sku, p.productionIntervalDays])) as Record<SkuKey, number> },
    { fH: tl.formulaChangeoverH, sH: tl.sizeChangeoverH, smed: true, pm: 1, actual: t1.line.changeover, P: P(t1.decisions.sc.products) },
    { fH: tl.formulaChangeoverH, sH: tl.sizeChangeoverH, smed: true, pm: 1, actual: t2.line.changeover, P: P(t2.decisions.sc.products) },
  ];
  const official: R[] = [
    { fH: ol.formulaChangeoverH, sH: ol.sizeChangeoverH, smed: false, pm: 0, actual: d.ops.results.line.changeover, P: Object.fromEntries(d.supplyChain.products.map((p) => [p.sku, p.productionIntervalDays])) as Record<SkuKey, number> },
    { fH: ol.formulaChangeoverH, sH: ol.sizeChangeoverH, smed: true, pm: 1, actual: r1.line.changeover, P: P(r1.decisions.sc.products as unknown as Record<SkuKey, { productionIntervalDays: number }>) },
  ];
  const F = (r: R) => SKUS.reduce((s, k) => s + 5 / r.P[k], 0);
  const tool = (r: R) => productionToolLine(SKUS.map((k) => ({ sku: k, packaging: k.endsWith('PET') ? 'PET' : 'Pack', litersPerWeek: 1, intervalDays: r.P[k] })), { speedLph: 1, formulaChangeoverH: r.fH, sizeChangeoverH: r.sH }, { smed: r.smed, increaseSpeed: false, shifts: 2 });
  const toolCo = (r: R) => { const x = tool(r); return x.formulaChangeoverH + x.sizeChangeoverH; };
  const model = (r: R) => F(r) * r.sH * (r.smed ? 0.7 : 1) + r.pm;
  // Cách hiểu khác: SMED ÷1,3 như tool, giờ PM KHÔNG nằm trong cột changeover (phải nằm ở breakdown / run vì
  // run + changeover + breakdown + unused − overtime = giờ ca đúng từng round) — số thật chưa phân biệt được với model.
  const alt = (r: R) => (F(r) * r.sH) / (r.smed ? 1.3 : 1);
  const spread = (rs: R[], f: (r: R) => number) => { const k = rs.map((r) => r.actual / f(r)); return Math.max(...k) / Math.min(...k) - 1; };
  it('trial R0 / R1 / R2 (Swiss Fill 2): model lệch nhau ≤ 2%, tool lệch > 10%', () => {
    expect(trial.map((r) => r.actual)).toEqual([12.1, 9.4, 9.9]);
    expect(spread(trial, model)).toBeLessThan(0.02);
    expect(spread(trial, alt)).toBeLessThan(0.02);
    expect(spread(trial, toolCo)).toBeGreaterThan(0.1);
  });
  it('chính thức R0 / R1 (Swiss Fill 1): cả ba cùng lệch > 10% (model 17%, ÷1,3 14,5%, tool 13%) — R0 chính thức quá tải, thuê ngoài 4,7 giờ / tuần', () => {
    expect(official.map((r) => r.actual)).toEqual([7.3, 9.5]);
    expect(spread(official, model)).toBeCloseTo(0.170, 2);
    expect(spread(official, alt)).toBeCloseTo(0.145, 2);
    expect(spread(official, toolCo)).toBeCloseTo(0.133, 2);
  });
});
