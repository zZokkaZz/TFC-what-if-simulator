// Cận dưới vật lý của overflow kho (sửa 03/12, lỗi ngoại suy của neo tỷ lệ): pallet-ngày overflow ≥ 130 × max(0, tồn TB − số chỗ).
// Trước khi sửa: official kho NL 50 chỗ (tồn TB 1.351 pallet [game]) hiện overflow €102.786 — thấp hơn mức tối thiểu €507.390.
import { describe, expect, it } from 'vitest';
import off from '../src/data/official/round0.json';
import type { Round0Data } from '../src/data/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { WAREHOUSE } from '../src/model/rules';

const d = off as unknown as Round0Data;
const run = (rm: number, fg?: number) => { const i = structuredClone(baselineInputs(d)); i.ops.rmPalletLocations = rm; if (fg !== undefined) i.ops.fgPalletLocations = fg; return simulate(i, d); };
describe('Overflow kho không thấp hơn cận dưới vật lý', () => {
  it('baseline official: overflow = đúng sheet (cận dưới = 0 vì tồn TB < số chỗ)', () => {
    const r = simulate(baselineInputs(d), d);
    expect(r.ops.rm.overflowCost).toBeCloseTo(d.finance.lines.find((l) => /^Overflow raw/i.test(l.label))!.value, 6);
    expect(r.ops.fg.overflowCost).toBeCloseTo(d.finance.lines.find((l) => /^Overflow finished/i.test(l.label))!.value, 6);
  });
  for (const cap of [50, 400, 800, 1200]) {
    it(`kho NL ${cap} chỗ: overflow ≥ €3 × 130 × (tồn TB − số chỗ); tỷ lệ overflow ≥ (tồn TB − số chỗ) ÷ tồn TB`, () => {
      const r = run(cap);
      const excess = Math.max(0, r.ops.rm.avgPallets - cap);
      expect(r.ops.rm.overflowCost).toBeGreaterThanOrEqual(excess * WAREHOUSE.overflowPerPalletDay * 130 - 1e-6);
      expect(r.ops.rm.overflowShare).toBeGreaterThanOrEqual(excess / r.ops.rm.avgPallets - 1e-9);
    });
  }
  it('kho TP 600 chỗ (tồn TB ≈ 1.119): overflow ≥ cận dưới', () => {
    const r = run(1700, 600);
    expect(r.ops.fg.overflowCost).toBeGreaterThanOrEqual(Math.max(0, r.ops.fg.avgPallets - 600) * WAREHOUSE.overflowPerPalletDay * 130 - 1e-6);
  });
});
