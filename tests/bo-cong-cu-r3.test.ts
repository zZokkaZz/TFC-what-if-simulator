// Bộ công cụ đưa cho AI khác (scripts/bo-cong-cu-r3.ts) phải chấm giống bộ dò trong repo và chặn ô ngoài mức.
import { describe, expect, it } from 'vitest';
import { build, cham } from '../scripts/bo-cong-cu-r3';
import { gains, START } from '../scripts/do-phuong-an-r3';

const A = { 'sales.customers.SAVE.orderDeadline': '12.00', 'sc.products.Orange 1L.safetyStockWeeks': 2.8, 'purchasing.vmi.Orange': true, 'ops.outsourceFg': 'Conventional' };
describe('bộ công cụ R3', () => {
  it('không đổi ô nào = 0 ở mọi tình huống', () => { for (const g of cham({}).g) expect(g).toBeCloseTo(0, 9); });
  it('phương án mẫu: 6 tình huống đầu bằng đúng bộ dò của repo', () => {
    const i = structuredClone(START);
    for (const t of Object.values(i.sales.customers)) t.ciGame = null;
    i.sales.customers.SAVE.orderDeadline = '12.00'; i.sc.products['Orange 1L'].safetyStockWeeks = 2.8; i.purchasing.vmi = { Orange: true }; i.ops.outsourceFg = 'Conventional';
    gains(i).forEach((g, n) => expect(cham(A).g[n], `tình huống ${n}`).toBeCloseTo(g, 9));
  });
  it('hạ cam kết NCC kéo reliability thực tế xuống, bỏ CI đã ghim; forecast 0% ở game = bộ gốc', () => {
    const t = build({ 'purchasing.agreedReliability.Orange': 0.83 }).purchasing.terms.Orange, t0 = START.purchasing.terms.Orange;
    expect(t.ciGame).toBeNull(); expect(t.reliabilityActual!).toBeLessThan(t0.reliabilityActual!);
    expect(build({ 'sales.forecastGame.Orange 1L': 0 }).sales.forecastPct).toEqual(START.sales.forecastPct);
  });
  it('chặn ô lạ, ô số thật (CI, reliability) và giá trị ngoài mức', () => {
    for (const p of [{ 'sales.customers.SAVE.ciGame': 1.2 }, { 'purchasing.terms.PET.reliabilityActual': 1 }, { 'ops.shifts': 9 }, { 'ops.mixer': 'x' }, { 'sc.products.C-power PET.safetyStockWeeks': 1.5 }]) expect(() => build(p as never), JSON.stringify(p)).toThrow();
  });
});
