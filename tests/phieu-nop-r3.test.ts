// Phiếu nộp Round 3 (CEO chốt 25/12/2026): nút "Nạp phiếu nộp R3" trên web phải ra đúng bộ đã chấm và đúng chỉ số giá ghi trên phiếu.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import plan from '../notes/R3_chot_nop.json';
import r3Raw from '../src/data/official/round3.json';
import r2q from '../src/data/official/round2_results.json';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { OfficialR3Data } from '../src/data/officialR3Types';
import { officialR3StartInputs, officialR3SubmitInputs } from '../src/model/officialR2';
import { simulate } from '../src/model/simulate';
import { build } from '../scripts/bo-cong-cu-r3';
import { d } from '../scripts/do-phuong-an-r3';

const start = officialR3StartInputs(d, r3Raw as unknown as OfficialR3Data, r2q as unknown as OfficialR1Results);
const nop = officialR3SubmitInputs(d, start, plan);

describe('Phiếu nộp Round 3 trên web', () => {
  it('đủ 15 ô, không sửa vào bộ đang nhập', () => {
    expect(Object.keys(plan)).toHaveLength(15);
    expect(start.ops.shifts).toBe(4);
    expect(start.sales.customers.SAVE.vmi).toBe(false);
    expect(nop.ops.shifts).toBe(3);
    expect(nop.sales.customers.SAVE.vmi).toBe(true);
    expect(nop.sales.customerPriority).toEqual(['SAVE', 'Convi', 'Super']);
  });
  it('ROI bằng đúng bộ đã chấm (scripts/cham-r3.ts dùng build)', () => {
    const a = simulate(nop, d).finance, b = simulate(build(plan), d).finance;
    expect(a.roi).toBeCloseTo(b.roi, 10);
    expect(a.roi).toBeCloseTo(0.3625, 4);
    expect(simulate(start, d).finance.roi).toBeCloseTo(0.2981, 4);
  });
  it('bốn chỉ số giá đúng như ghi trên phiếu', () => {
    const r = simulate(nop, d), ci = Object.fromEntries(r.sales.customers.map((c) => [c.customer, c.contractIndex]));
    expect(ci.Super).toBeCloseTo(1.0852, 3);
    expect(ci.Convi).toBeCloseTo(1.0582, 3);
    expect(ci.SAVE).toBeCloseTo(0.9753, 3);
    const orange = r.purchasing.components.find((c) => c.key === 'Orange')!;
    expect(orange.contractIndex).toBeCloseTo(0.9171, 4);
  });
  it('phiếu chữ và phiếu máy đọc cùng một bộ', () => {
    const rows = readFileSync('notes/R3_phieu_nop.md', 'utf8').split('\n').filter((l) => /^\| (Operations|Supply Chain|Sales|Purchasing) \|/.test(l));
    expect(rows).toHaveLength(15);
    const so = (re: RegExp) => { const l = rows.find((x) => re.test(x))!; return l.split('|')[4].match(/\*\*(.+?)\*\*/)![1]; };
    expect(Number(so(/Number of shifts/))).toBe(plan['ops.shifts']);
    expect(so(/Outsource/)).toBe(plan['ops.outsourceFg']);
    expect(Number(so(/Orange 1 liter: safety/))).toBe(plan['sc.products.Orange 1L.safetyStockWeeks']);
    expect(Number(so(/Orange\/Mango 1 liter: safety/))).toBe(plan['sc.products.Mango 1L.safetyStockWeeks']);
    expect(Number(so(/Orange\/Mango 1 liter: production/))).toBe(plan['sc.products.Mango 1L.productionIntervalDays']);
    expect(Number(so(/Orange PET: safety/))).toBe(plan['sc.products.Orange PET.safetyStockWeeks']);
    expect(Number(so(/C-power PET: safety/))).toBe(plan['sc.products.C-power PET.safetyStockWeeks']);
    expect(Number(so(/C-power PET: production/))).toBe(plan['sc.products.C-power PET.productionIntervalDays']);
    expect(so(/Super > Shelf/)).toBe(`${plan['sales.customers.Super.shelfLife'] * 100}%`);
    expect(so(/Convi > Service/)).toBe(`${plan['sales.customers.Convi.serviceLevel'] * 100}%`);
    expect(so(/Convi > Promotion/)).toBe(plan['sales.customers.Convi.promotionHorizon']);
    expect(so(/SAVE > Shelf/)).toBe(`${plan['sales.customers.SAVE.shelfLife'] * 100}%`);
    expect(so(/SAVE > Collaboration/)).toBe('bật');
    expect(so(/Shortage rule/)).toBe('Customer priority: SAVE 1, Convi 2, Super 3');
    expect(so(/Squeeze/)).toBe(`${plan['purchasing.agreedReliability.Orange'] * 100}%`);
  });
  it('gõ sai tên ô thì báo lỗi, không lặng lẽ bỏ qua', () => {
    expect(() => officialR3SubmitInputs(d, start, { 'sc.products.Orange 1L.safetyStock': 2 })).toThrow(/không có ô/);
  });
});
