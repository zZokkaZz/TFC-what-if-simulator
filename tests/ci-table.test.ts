// Bảng CI game Round 2 (Negotiate → Calculate từng ô): model tái tạo đúng CI tổ hợp đội đã bấm thử trong game.
import { describe, expect, it } from 'vitest';
import data from '../src/data/round0.json';
import r1j from '../src/data/round1.json';
import type { Round0Data } from '../src/data/types';
import type { Round1Data } from '../src/data/round1Types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { salesCiFromTable, purCiFromTable } from '../src/model/ciLookup';
import { defaultTerms } from '../src/model/purchasing';

const d = data as unknown as Round0Data;
const r1 = r1j as unknown as Round1Data;
const b = baselineInputs(d);
const ci0 = (c: string) => d.sales.contracts.find((k) => k.customer === c)!.contractIndex;
const sales = (c: string, patch: Record<string, unknown>) => salesCiFromTable(c, { ...b.sales.customers[c], ...patch } as never, b.sales.customers[c], ci0(c));

describe('Đọc bảng CI R2 từ file', () => {
  it('có đủ 3 khách và các NCC đã thử', () => {
    expect(new Set(r1.ciTables!.sales.map((x) => x.customer)).size).toBe(3);
    for (const s of ['Swenska Cartons', 'Tampa Fruits', 'AIL Vitamins', 'Philyp Jones Plastics', 'Miami Oranges']) expect(r1.ciTables!.purchasing.some((x) => x.supplier === s && x.field === 'base')).toBe(true);
  });
  it('không lấy dòng bất thường (reliability 100% → CI > 2)', () => {
    expect(r1.ciTables!.purchasing.every((x) => x.ci < 2)).toBe(true);
  });
});

describe('Sales: CI tổ hợp = gốc + Σ từng ô (đúng số game tab R2_Sales_negotiate, lệch ≤ 0,0003)', () => {
  const cases: [string, Record<string, unknown>, number][] = [
    ['Food & Groceries', { serviceLevel: 0.96, shelfLife: 0.78 }, 1.0434],
    ['Food & Groceries', { serviceLevel: 0.97, shelfLife: 0.8 }, 1.068],
    ['LAND Market', { serviceLevel: 0.96, shelfLife: 0.78, orderDeadline: '20.00' }, 0.9888],
    ['LAND Market', { serviceLevel: 0.97, orderDeadline: '20.00' }, 0.978],
    ["Dominick's", { serviceLevel: 0.96, orderDeadline: '20.00', tradeUnit: 'Pallet layer' }, 1.0433],
    ["Dominick's", { serviceLevel: 0.97, orderDeadline: '20.00', tradeUnit: 'Box (outer box)' }, 1.0531],
    ["Dominick's", { serviceLevel: 0.98, orderDeadline: '20.00', tradeUnit: 'Pallet layer' }, 1.052],
  ];
  it.each(cases)('%s %j → %d', (c, p, game) => { expect(Math.abs(sales(c, p)! - game)).toBeLessThan(0.0003); });
  it('ô không thử được (SL type, promotion) → null (không bịa CI)', () => {
    expect(sales('Food & Groceries', { promotionalPressure: 'Heavy' })).toBeNull();
    expect(sales('Food & Groceries', { serviceLevelType: 'Orders' })).toBeNull();
  });
  it('trong simulate: đổi điều khoản có trong bảng → CI basis "table", contracted theo CI bảng', () => {
    const i = structuredClone(b);
    Object.assign(i.sales.customers['Food & Groceries'], { serviceLevel: 0.97 });
    const cu = simulate(i, d).sales.customers.find((x) => x.customer === 'Food & Groceries')!;
    expect(cu.ciBasis).toBe('table');
    expect(cu.contractIndex).toBeCloseTo(1.0365, 6);
    expect(cu.ciStale).toBe(false);
  });
});

describe('Purchasing: CI tổ hợp (a) "dễ dãi nhất" = gốc + Σ từng ô (đúng số game, lệch ≤ 0,0003)', () => {
  const cases: [string, string, Record<string, unknown>, number][] = [
    ['Pack', 'Swenska Cartons', { agreedReliability: 0.85, paymentTermWeeks: 1 }, 0.9706],
    ['Mango', 'Tampa Fruits', { agreedReliability: 0.88, paymentTermWeeks: 1 }, 0.9432],
    ['Vitamin C', 'AIL Vitamins', { deliveryWindow: '1 week', agreedReliability: 0.91, paymentTermWeeks: 1 }, 1.0036],
    ['Orange', 'Miami Oranges', { deliveryWindow: '1 week', agreedReliability: 0.93, paymentTermWeeks: 1 }, 0.9772],
    ['Mango', 'Dalima Mango', { deliveryWindow: '1 week', agreedReliability: 0.9, paymentTermWeeks: 1 }, 0.9992],
  ];
  it.each(cases)('%s %s %j → %d', (c, s, p, game) => {
    const listed = defaultTerms(d, c as never, s);
    expect(Math.abs(purCiFromTable(c as never, s, { ...listed, ...p } as never, listed)! - game)).toBeLessThan(0.0003);
  });
  it('Philyp: gốc của bảng là hợp đồng R1 (FTL, 1,02), không phải niêm yết Pallet', () => {
    const listed = defaultTerms(d, 'PET', 'Philyp Jones Plastics');
    expect(purCiFromTable('PET', 'Philyp Jones Plastics', { ...listed, tradeUnit: 'FTL' }, listed)).toBeCloseTo(1.02, 6);
    expect(purCiFromTable('PET', 'Philyp Jones Plastics', { ...listed, tradeUnit: 'FTL', deliveryWindow: '1 week', agreedReliability: 0.93, paymentTermWeeks: 1 }, listed)).toBeCloseTo(0.9966, 3);
  });
});

describe('Bẫy dữ liệu: reliability 100% → CI ≈ 3,0 (PET, Miami, SYI, Arancia) KHÔNG được dùng', () => {
  it.each([['PET', 'Philyp Jones Plastics'], ['Orange', 'Miami Oranges'], ['Vitamin C', 'SYI'], ['Orange', "Arancia d'Espana"]])('%s %s: reliability 100% → null (không nội suy tới điểm lỗi)', (c, s) => {
    const listed = defaultTerms(d, c as never, s);
    expect(purCiFromTable(c as never, s, { ...listed, agreedReliability: 1 } as never, listed)).toBeNull();
  });
});

describe('FTL: chỉ PET dùng số pallet/xe suy ra từ phí vận chuyển thật R1 (người dùng chốt 28/11)', () => {
  // 07/12: kỳ vọng cũ "≈ 27 pallet/xe" suy ra khi chưa biết phí hành chính 10,5% (Info Center official, Reports > Supplier).
  // Bỏ 10,5% khỏi phí game trước khi suy (transportModel cộng lại) → ≈ 29,9 pallet/xe, khớp số game 30 pallet/FTL.
  // Phí vận chuyển PET R1 mô hình vẫn khớp game (kiểm ở tests/transport-admin.test.ts).
  it('PET ≈ 30 pallet/xe sau khi bỏ phí hành chính 10,5% (trước: 27); Pack giữ số sheet 30', async () => {
    const { ftlPallets } = await import('../src/model/purchasing');
    expect(ftlPallets(d, 'PET')!).toBeGreaterThan(29.5);
    expect(ftlPallets(d, 'PET')!).toBeLessThan(30.5);
    expect(ftlPallets(d, 'Pack')).toBe(d.palletsPerFtl);
  });
});
