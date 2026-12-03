// Ô Shortage rule + thứ tự ưu tiên khách (ord.mgmt, 26/11): ghi nhận & đồng bộ — CHƯA MÔ HÌNH (không đổi số).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import data from '../src/data/round0.json';
import type { Round0Data } from '../src/data/types';
import type { Inputs } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { salesOption } from '../src/model/sales';
import { crossWarnings } from '../src/model/warnings';
import { makeSanitizer } from '../src/sync/sanitize';
import { SALES_CUSTOMERS, SALES_SHORTAGE_MAX, validateDept } from '../src/sync/limits';
import { describePath } from '../src/ui/trace';

const d = data as unknown as Round0Data;
const base = baselineInputs(d);
const b = simulate(base, d);
const opt = salesOption(d, 'shortageRule')!;
const prio = opt.choices!.find((x) => /priority/i.test(x))!;

describe('Shortage rule (ord.mgmt)', () => {
  it('baseline = giá trị R0 của sheet; lựa chọn đọc từ sheet; thứ tự khách = bảng hợp đồng', () => {
    expect(base.sales.shortageRule).toBe(Object.values(opt.r0).find((v) => typeof v === 'string'));
    expect(opt.choices).toContain(base.sales.shortageRule);
    expect(base.sales.customerPriority).toEqual(d.sales.contracts.map((c) => c.customer));
    for (const x of opt.choices!) expect(x.length).toBeLessThanOrEqual(SALES_SHORTAGE_MAX);
  });
  // 03/12: đã mô hình (src/model/sales.ts shortageAllocation) với COEFFS.shortagePriorityShare = 0 — hiệu chỉnh trial R1 + R2
  // (Customer priority không làm khách ưu tiên 1 được giao tốt hơn trong game). Số KHÔNG đổi vẫn đúng; câu cảnh báo đổi từ
  // "CHƯA MÔ HÌNH" sang "Đã mô hình … KHÔNG đổi" + trường hợp xấu nhất.
  it('Customer priority (F&G đầu): hệ số trial 0% → không đổi số; cảnh báo ghi rõ "KHÔNG đổi" và trường hợp xấu nhất', () => {
    const i: Inputs = structuredClone(base);
    i.sales.shortageRule = prio;
    i.sales.customerPriority = ['Food & Groceries', "Dominick's", 'LAND Market'];
    const r = simulate(i, d);
    expect(r.finance.roi).toBe(b.finance.roi);
    expect(r.sales.penaltyTotal).toBe(b.sales.penaltyTotal);
    const w = crossWarnings(d, base, i, r, b).find((x) => x.id === 'sales-shortage')!;
    expect(w.detail).toContain('KHÔNG đổi');
    expect(w.detail).toContain('Trường hợp xấu nhất');
    expect(w.title).toContain('Food & Groceries > Dominick');
    expect(crossWarnings(d, base, base, b, b).some((x) => x.id === 'sales-shortage')).toBe(false);
  });
  it('sanitize: nhận rule + hoán vị khách; bỏ danh sách lạ/thiếu; bản lưu cũ (chưa có ô) → baseline', () => {
    const s = makeSanitizer(base);
    const ok = s('sales', { ...base.sales, shortageRule: prio, customerPriority: ["Dominick's", 'Food & Groceries', 'LAND Market'] }) as Inputs['sales'];
    expect(ok.shortageRule).toBe(prio);
    expect(ok.customerPriority).toEqual(["Dominick's", 'Food & Groceries', 'LAND Market']);
    expect((s('sales', { ...base.sales, customerPriority: ['Hacker', 'LAND Market', "Dominick's"] }) as Inputs['sales']).customerPriority).toEqual(base.sales.customerPriority);
    expect((s('sales', { ...base.sales, customerPriority: ['LAND Market'] }) as Inputs['sales']).customerPriority).toEqual(base.sales.customerPriority);
    const old = s('sales', { customers: base.sales.customers }) as Inputs['sales'];
    expect(old.shortageRule).toBe(base.sales.shortageRule);
    expect(Array.isArray(old.customerPriority)).toBe(true);
  });
  it('validateDept + nhật ký + rules', () => {
    expect(validateDept('sales', base.sales)).toEqual([]);
    expect(validateDept('sales', { ...base.sales, shortageRule: 'x'.repeat(SALES_SHORTAGE_MAX + 1) })[0].path).toBe('sales.shortageRule');
    expect(validateDept('sales', { ...base.sales, customerPriority: ['Hacker'] })[0].path).toBe('sales.customerPriority');
    expect(describePath('sales.shortageRule')).toEqual({ dept: 'Sales', label: 'shortage rule' });
    expect(describePath('sales.customerPriority.0')).toEqual({ dept: 'Sales', label: 'thứ tự ưu tiên khách (hạng 1)' });
    const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
    expect(rules).toContain(`d.shortageRule.size() <= ${SALES_SHORTAGE_MAX}`);
    expect(rules).toContain(`d.customerPriority.size() <= ${SALES_CUSTOMERS.length}`);
  });
});

describe('Shortage rule — cách chia phần thiếu (ước lượng)', () => {
  it('dồn hết (share 1): tổng thiếu giữ nguyên, khách xếp đầu ≥ Proportional, khách xếp cuối ≤ Proportional', async () => {
    const { simulateSales } = await import('../src/model/sales');
    const i: Inputs = structuredClone(base);
    i.ops.shifts = 1; // tạo thiếu hàng
    i.sales.shortageRule = prio;
    i.sales.customerPriority = ['Food & Groceries', 'LAND Market', "Dominick's"];
    const r = simulate(i, d);
    const prop = simulateSales(d, r.sc, i, 0), all = simulateSales(d, r.sc, i, 1);
    const sl = (x: typeof prop, c: string) => x.customers.find((y) => y.customer === c)!.slOrderLines;
    expect(sl(all, 'Food & Groceries')).toBeGreaterThanOrEqual(sl(prop, 'Food & Groceries'));
    expect(sl(all, "Dominick's")).toBeLessThanOrEqual(sl(prop, "Dominick's"));
    expect(prop.penaltyTotal).toBe(r.sales.penaltyTotal); // mặc định = hệ số trial 0
  });
});
