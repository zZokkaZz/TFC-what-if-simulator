// Lỗi code chắc chắn tìm thấy khi Antigravity phản biện (07/12/2026, review/antigravity 04_model.md). Mỗi lỗi một test.
// Baseline R0 không đổi (fidelity tests). Giả định chưa chắc KHÔNG sửa ở đây — xem ASSUMPTIONS mục 38.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import trial from '../src/data/round0.json';
import type { Round0Data } from '../src/data/types';
import type { Inputs } from '../src/model/types';
import { baselineInputs, getCalibration, simulate } from '../src/model/simulate';
import { COEFFS } from '../src/model/assumptions';
import { obsoleteBySku } from '../src/model/sales';
import { BOTTLING, FG_NORMS, ROUND, WAREHOUSE } from '../src/model/rules';

const o = off as unknown as Round0Data;
const t = trial as unknown as Round0Data;

/** Phương án R1 chính thức (notes/round1_official_patch.json) áp lên baseline official. */
function planInputs(): Inputs {
  const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
  const merge = (a: any, b: any): any => {
    if (b === null || typeof b !== 'object' || Array.isArray(b)) return b;
    const out = { ...(a ?? {}) };
    for (const k of Object.keys(b)) out[k] = merge(a?.[k], b[k]);
    return out;
  };
  const i = merge(structuredClone(baselineInputs(o)), patch) as Inputs;
  for (const cu of Object.keys(i.sales.customers)) i.sales.customers[cu].ciGame = null;
  return i;
}
function withCoeff<T>(key: keyof typeof COEFFS, v: number, f: () => T): T {
  const c = COEFFS[key] as { value: number };
  const old = c.value;
  c.value = v;
  try { return f(); } finally { c.value = old; }
}

describe('B1 — cache hiệu chỉnh / baseline theo giá trị COEFFS', () => {
  it('đổi tạm overtimeDisruptionWeight trên CÙNG bộ dữ liệu = kết quả trên bản sao dữ liệu; trả lại thì về số cũ', () => {
    const i = planInputs();
    // Từ 24/12 vòng chính thức tính đạt kế hoạch theo giờ làm thêm (adherenceOvertimeLaw): overtimeDisruptionWeight chỉ còn trong công thức cũ → thử ở công thức cũ
    withCoeff('adherenceOvertimeLaw', 0, () => {
      const before = simulate(i, o).finance.roi;
      const same = withCoeff('overtimeDisruptionWeight', 0, () => simulate(i, o).finance.roi);
      const fresh = withCoeff('overtimeDisruptionWeight', 0, () => simulate(i, structuredClone(o)).finance.roi);
      expect(same).toBeCloseTo(fresh, 12);
      expect(Math.abs(same - before)).toBeGreaterThan(0.001); // hệ số này có tác động thật → cache cũ sẽ cho kết quả sai
      expect(simulate(i, o).finance.roi).toBeCloseTo(before, 12);
    });
    const now = simulate(i, o).finance.roi, cu = withCoeff('adherenceOvertimeLaw', 0, () => simulate(i, o).finance.roi); // chính công tắc luật cũng không dính cache
    expect(cu).toBeCloseTo(withCoeff('adherenceOvertimeLaw', 0, () => simulate(i, structuredClone(o)).finance.roi), 12);
    expect(Math.abs(cu - now)).toBeGreaterThan(0.0005); expect(simulate(i, o).finance.roi).toBeCloseTo(now, 12);
    expect((simulate(baselineInputs(o), o).finance.roi * 100).toFixed(2)).toBe('-24.14');
  });
});

describe('B3 — thưởng khi đạt / vượt SL hứa theo bảng: hệ số thưởng 0 → thưởng 0 (không rơi về thưởng phẳng)', () => {
  it('salesBonusCiShare = 0: cả 3 khách vượt SL hứa nhưng phạt/thưởng = 0', () => {
    const r = withCoeff('salesBonusCiShare', 0, () => simulate(planInputs(), o));
    for (const c of r.sales.customers) {
      expect(c.slMeasured).toBeGreaterThan(c.promised);
      expect(c.penalty).toBe(0);
    }
  });
  it('hệ số thưởng ½ (mặc định): thưởng dương, ½ độ tăng CI theo bảng', () => {
    const r = simulate(planInputs(), o);
    for (const c of r.sales.customers) expect(c.penalty).toBeGreaterThan(0);
  });
});

describe('B4 — attained CI = CI hợp đồng × doanh thu ÷ contracted (neo sheet R0)', () => {
  it('baseline = đúng số sheet', () => {
    const r = simulate(baselineInputs(o), o);
    for (const c of r.sales.customers) expect(c.attainedCi).toBeCloseTo(c.attainedCiR0, 12);
  });
  it('promotion Heavy (sản lượng đổi): attainedCi ÷ attainedCiR0 = (CI × doanh thu ÷ contracted) ÷ (CI R0 × doanh thu R0 ÷ contracted R0)', () => {
    const i = structuredClone(baselineInputs(o));
    for (const cu of Object.keys(i.sales.customers)) i.sales.customers[cu].promotionalPressure = 'Heavy';
    const r = simulate(i, o);
    for (const c of r.sales.customers) {
      const want = ((c.contractIndex * c.revenue) / c.contracted) / ((c.contractIndexR0 * c.revenueR0) / c.contractedR0);
      expect(c.attainedCi / c.attainedCiR0).toBeCloseTo(want, 10);
    }
  });
});

describe('B6 — giờ soạn hủy hàng kho TP theo obsolete ước lượng (không giữ obsolete R0)', () => {
  it('phương án R1 (obsolete giảm): giờ hủy hàng ≈ Σ obsolete R0 × (ước lượng ÷ R0) × sản lượng ÷ đv/pallet × 6 phút', () => {
    const r = simulate(planInputs(), o);
    const obsR0 = obsoleteBySku(o);
    let want = 0, old = 0;
    for (const p of r.opsRaw.production) {
      const sc = r.sc.products.find((x) => x.sku === p.sku)!;
      const ratio = sc.obsoleteR0 > 0 ? sc.obsoleteEst / sc.obsoleteR0 : 1;
      const pallets = p.prodUnits / o.products.find((x) => x.key === p.sku)!.unitsPerPallet;
      want += obsR0[p.sku] * ratio * pallets * FG_NORMS.overflowOrScrapHoursPerPallet;
      old += obsR0[p.sku] * pallets * FG_NORMS.overflowOrScrapHoursPerPallet;
    }
    // simulate.ts lấy tỷ lệ obsolete từ vòng SC đầu (1 vòng điểm bất động) → so với vòng cuối lệch rất nhỏ
    expect(Math.abs(r.opsRaw.fg.hoursBreakdown.scrap / want - 1)).toBeLessThan(0.02);
    expect(r.opsRaw.fg.hoursBreakdown.scrap).toBeLessThan(old * 0.8); // cách cũ (obsolete R0) cao hơn rõ
  });
});

describe('B7d — giờ thuê ngoài dây chuyền = 2 × giá giờ thời vụ (gồm hệ số năng suất 1,30)', () => {
  it('official R0: chi phí thô / giờ thuê ngoài = 2 × người/ca × €42 × hệ số năng suất; số hiển thị vẫn = sheet', () => {
    const r = simulate(baselineInputs(o), o);
    const raw = r.opsRaw.costs.find((c) => c.id === 'lineOutsource')!.value;
    const crew = o.ops.lines.find((l) => l.name === o.ops.decisions.bottlingLine)!.workersPerShift;
    const perHour = raw / (r.opsRaw.line.outsourced * ROUND.weeks);
    expect(perHour).toBeCloseTo(BOTTLING.outsourcingCostMultiplier * crew * WAREHOUSE.flexPerHour * getCalibration(o).flexProductivity, 6);
    expect(r.ops.costs.find((c) => c.id === 'lineOutsource')!.value).toBeCloseTo(o.finance.lines.find((l) => /^Outsourcing \(bottling\)/i.test(l.label))!.value, 6);
  });
  it('trial: baseline thuê ngoài vẫn 0', () => {
    const r = simulate(baselineInputs(t), t);
    expect(r.ops.costs.find((c) => c.id === 'lineOutsource')!.value).toBeCloseTo(0, 6);
  });
});
