// ROI "thận trọng" (COEFFS.capacitySlopeC) phải hạ cả SL ORDER LINES — khách official và trial đều hứa theo Order lines.
// Lỗi tìm ra 03/12: trước đây chỉ hạ SL pieces → ROI thận trọng luôn = ROI chính (vd official 4 ca: −1,21% cả hai).
import { describe, expect, it } from 'vitest';
import off from '../src/data/official/round0.json';
import type { Round0Data } from '../src/data/types';
import { baselineInputs, simulate } from '../src/model/simulate';

const d = off as unknown as Round0Data;
describe('ROI thận trọng', () => {
  it('baseline: thận trọng = chính = đúng sheet', () => {
    const b = simulate(baselineInputs(d), d);
    expect(b.conservative.roi).toBeCloseTo(b.finance.roi, 12);
  });
  it('official 3 → 4 ca: SL order lines thận trọng ≤ chính ở mọi SKU và khách; ROI thận trọng THẤP hơn ROI chính', () => {
    const i = structuredClone(baselineInputs(d)); i.ops.shifts = 4;
    const r = simulate(i, d);
    for (const p of r.sc.products) expect(p.slOrderLinesEstCons).toBeLessThanOrEqual((p.sheet.slOrderLines.value ?? 1) + 1e-12);
    for (const c of r.conservative.sales.customers) expect(c.slOrderLines).toBeLessThanOrEqual(r.sales.customers.find((x) => x.customer === c.customer)!.slOrderLines + 1e-12);
    expect(r.conservative.roi).toBeLessThan(r.finance.roi - 0.01);
  });
});
