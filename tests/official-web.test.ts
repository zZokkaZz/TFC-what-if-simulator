// Web dùng dữ liệu VÒNG CHÍNH THỨC (người dùng chốt 02/12/2026): bộ dữ liệu, đồng bộ nhóm, khóa máy trộn, tên SKU.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import type { Round0Data } from '../src/data/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { SALES_CUSTOMERS, SALES_CUSTOMERS_OFFICIAL, validateDept } from '../src/sync/limits';
import { makeSanitizer } from '../src/sync/sanitize';
import { DATA, DATASET, LOCKS, OFFICIAL_TEAM_SUFFIX, skuLabel, teamPath, withSkuNames } from '../src/ui/dataset';
import { TEAM_CODE_RE } from '../src/sync/types';

const d = off as unknown as Round0Data;
const base = baselineInputs(d);
const rules = readFileSync('firestore.rules', 'utf8');

describe('Bộ dữ liệu mặc định của web = chính thức', () => {
  it('không có ?data= / lựa chọn đã lưu → official', () => {
    expect(DATASET).toBe('official');
    expect(DATA.meta.dataset).toBe('official');
  });
  it('giờ thuê ngoài baseline = 4,7 giờ/tuần (Analysis > Bottling line), không phải số mô hình thô', () => {
    expect(simulate(base, d).ops.line.outsourced).toBeCloseTo(d.ops.results.line.outsourcedH, 9);
  });
  it('máy trộn bị khóa ở vòng chính thức (người dùng báo: game không cho đổi)', () => {
    expect(LOCKS.mixer).toMatch(/không cho đổi máy trộn/);
    expect(base.ops.mixer).toBe('Fruitmix MQ');
  });
});

describe('Ô Sales khóa = ô "khóa" trong form Negotiate (không theo màn hình chỉ xem)', () => {
  it('khóa SL type, promotion, horizon; MỞ shortage rule (người dùng xác nhận 03/12: game đổi được sau khi bấm Edit)', () => {
    const locked = d.sales.options.filter((o) => /khóa/i.test(o.impact)).map((o) => o.key).sort();
    expect(locked).toEqual(['promotionHorizon', 'promotionalPressure', 'serviceLevelType']);
  });
});

describe('Đồng bộ nhóm: bản chung chính thức tách khỏi trial', () => {
  it('mã đội trên Firestore = mã + "-official"; vẫn hợp lệ với rules (8–64 ký tự) khi mã ≤ 55', () => {
    expect(teamPath('team-abc-12345')).toBe('team-abc-12345-official');
    expect(teamPath('team-abc-12345', 'trial')).toBe('team-abc-12345');
    expect(TEAM_CODE_RE.test(teamPath('a'.repeat(55)))).toBe(true);
    expect(TEAM_CODE_RE.test(`${'a'.repeat(56)}${OFFICIAL_TEAM_SUFFIX}`)).toBe(false);
  });
  it('khách chính thức = đúng 3 khách trong file official; trial giữ nguyên', () => {
    expect([...SALES_CUSTOMERS_OFFICIAL].sort()).toEqual(d.sales.contracts.map((k) => k.customer).sort());
    expect([...SALES_CUSTOMERS]).toEqual(['Food & Groceries', 'LAND Market', "Dominick's"]);
  });
  it('firestore.rules cho phép điều khoản và thứ tự ưu tiên của Super / Convi / SAVE', () => {
    for (const c of SALES_CUSTOMERS_OFFICIAL) {
      expect(rules, c).toMatch(new RegExp(`validCust\\(m\\['${c}'\\]\\)`));
      expect(rules, c).toContain(`'${c}'`);
    }
    expect(rules).toMatch(/customerPriority\.hasOnly\(\[[^\]]*'Super', 'Convi', 'SAVE'\]\)/);
  });
  it('bộ quyết định R0 chính thức qua kiểm tra trước khi ghi (không lỗi) và qua sanitize nguyên vẹn', () => {
    const san = makeSanitizer(base);
    for (const dept of ['ops', 'sc', 'purchasing', 'sales'] as const) {
      expect(validateDept(dept, base[dept]), dept).toEqual([]);
      expect(san(dept, structuredClone(base[dept])), dept).toEqual(base[dept]);
    }
  });
  it('bản lưu trial (khách F&G…) nạp vào bộ chính thức → bỏ khách lạ, giữ R0 chính thức', () => {
    const san = makeSanitizer(base);
    const got = san('sales', { customers: { 'Food & Groceries': { ...base.sales.customers.Super, serviceLevel: 0.99 } } }) as typeof base.sales;
    expect(Object.keys(got.customers).sort()).toEqual(['Convi', 'SAVE', 'Super']);
    expect(got.customers.Super.serviceLevel).toBe(base.sales.customers.Super.serviceLevel);
  });
});

describe('Tên SKU hiển thị (khóa nội bộ → tên thật vòng chính thức)', () => {
  it('khóa C-power 1L = Orange/Mango+C 1L; Mango PET = Orange/Mango PET', () => {
    expect(skuLabel('C-power 1L', d)).toBe('Orange/Mango+C 1L');
    expect(skuLabel('Mango 1L', d)).toBe('Orange/Mango 1L');
    expect(skuLabel('C-power PET', d)).toBe('Orange/C-power PET');
    expect(skuLabel('Orange 1L', d)).toBe('Orange 1L');
  });
  it('thay trong câu chữ 1 lượt, không thay chồng ("Mango PET" trong "Orange/Mango PET")', () => {
    expect(withSkuNames('C-power 1L và Mango PET thiếu hàng; Orange PET đủ', d)).toBe('Orange/Mango+C 1L và Orange/Mango PET thiếu hàng; Orange PET đủ');
    expect(withSkuNames(withSkuNames('Mango PET', d), d)).toBe('Orange/Mango PET');
  });
});
