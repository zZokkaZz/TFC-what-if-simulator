// Web dùng dữ liệu VÒNG CHÍNH THỨC (người dùng chốt 02/12/2026): bộ dữ liệu, đồng bộ nhóm, khóa máy trộn, tên SKU.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import r2j from '../src/data/official/round2.json';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { Round0Data } from '../src/data/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { SALES_CUSTOMERS, SALES_CUSTOMERS_OFFICIAL, validateDept } from '../src/sync/limits';
import { makeSanitizer } from '../src/sync/sanitize';
import { DATA, DATASET, LOCKS, OFFICIAL_TEAM_SUFFIX, skuLabel, teamPath, withSkuNames } from '../src/ui/dataset';
import { TEAM_CODE_RE } from '../src/sync/types';

const d = off as unknown as Round0Data;
const r2 = r2j as unknown as OfficialR2Data;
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
  // Round 1 chính thức khóa máy trộn + dây chuyền (người dùng báo 02/12, đội kiểm 03/12). 11/12/2026: Round 2 MỞ cả hai —
  // bằng chứng: data/official/TFC_Official_R2.xlsx, tab R2_Ops_decisions, cột "KHÓA hay MỞ" = "MỚI MỞ ở Round 2" cho Mixer và Bottling line.
  it('Round 2 chính thức: máy trộn và dây chuyền MỞ (file R2 ghi "MỚI MỞ ở Round 2"), máy R0 vẫn là Fruitmix MQ / Swiss Fill 1', () => {
    expect(LOCKS.mixer).toBeUndefined();
    expect(LOCKS.bottlingLine).toBeUndefined();
    const cells = r2.ops.cells.filter((c) => /^(Mixer đang dùng|Bottling line)$/.test(c.field));
    expect(cells.map((c) => c.status)).toEqual(['MỚI MỞ ở Round 2', 'MỚI MỞ ở Round 2']);
    expect(base.ops.mixer).toBe('Fruitmix MQ');
    expect(base.ops.bottlingLine).toBe('Swiss Fill 1');
  });
});

describe('Ô Sales khóa = ô "khóa" trong form Negotiate (không theo màn hình chỉ xem)', () => {
  // Round 1: khóa SL type, promotion, horizon. 11/12/2026 Round 2: form Negotiate R2 (R2_Sales_negotiate) chỉ còn "khóa" ở SL type và
  // horizon — Promotional pressure đo được CI 3 mức (None / Middle / Heavy) → MỞ (R2_Sales_options: "MỚI MỞ KHÓA (Round 1 khóa)").
  it('Round 2: khóa SL type, horizon; MỞ promotion (form Negotiate R2) và shortage rule', () => {
    const locked = d.sales.options.filter((o) => /khóa/i.test(o.impact)).map((o) => o.key).sort();
    expect(locked).toEqual(['promotionHorizon', 'serviceLevelType']);
    expect(d.sales.options.find((o) => o.key === 'serviceLevelType')!.impact).toMatch(/Negotiate Round 2/);
    expect(r2.sales.options.find((o) => o.field === 'Promotional pressure')!.state).toBe('Mở');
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
