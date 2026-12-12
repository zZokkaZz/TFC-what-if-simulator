// M3 Sales (service level → penalty → realized revenue): test BẮT BUỘC + hướng tác động + frozen period chưa mô hình.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import data from '../src/data/round0.json';
import type { Round0Data } from '../src/data/types';
import type { Inputs } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { adherenceSlSlope, productRisk } from '../src/model/supplyChain';
import { crossWarnings } from '../src/model/warnings';
import { COEFFS } from '../src/model/assumptions';
import { setSalesTableRule } from '../src/model/sales';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const d = data as unknown as Round0Data;
const base = baselineInputs(d);
const b = simulate(base, d);
const run = (f: (i: Inputs) => void) => { const i: Inputs = structuredClone(base); f(i); return { i, r: simulate(i, d) }; };
const allProd = (i: Inputs, patch: object) => { for (const k of Object.keys(i.sc.products)) Object.assign((i.sc.products as Record<string, object>)[k], patch); };
// Trần phạt game [đã xác minh, COEFFS.salesPenaltyMaxCiDrop]: attained CI tụt tối đa 0,30 điểm → phạt ≤ contracted × min(1; 0,30 ÷ CI)
// (official R0 SAVE tụt đúng 0,300000; trial R0–R2 không khách nào tụt quá 0,196 → không mâu thuẫn). Sửa 12/12 (fuzz Antigravity R2):
// cách dự phòng trước đây KHÔNG có trần → ngoại suy ra phạt tới 100% doanh thu (192/500 bộ hợp lệ có doanh thu 0).
const gameCap = (c: { contracted: number; contractIndex: number }) =>
  c.contractIndex > 0 ? -c.contracted * Math.min(1, COEFFS.salesPenaltyMaxCiDrop.value / c.contractIndex) : -c.contracted;

describe('BẮT BUỘC: giảm safety stock TP 3 → 1 tuần làm ROI XẤU đi', () => {
  const { i, r } = run((x) => allProd(x, { safetyStockWeeks: 1 }));
  it('ROI xấu đi (không được tốt lên)', () => {
    expect(r.finance.roi).toBeLessThan(b.finance.roi);
  });
  it('… và không chỉ vì Investment giảm khi đang lỗ: Operating profit cũng xấu đi vì penalty tăng nhiều hơn phần tiết kiệm tồn kho', () => {
    expect(r.finance.investment).toBeLessThan(b.finance.investment); // tồn ít hơn
    expect(r.finance.operatingProfit).toBeLessThan(b.finance.operatingProfit);
    expect(r.sales.penaltyTotal).toBeLessThan(b.sales.penaltyTotal); // penalty âm → lớn hơn về độ lớn
    expect(r.sales.realizedRevenue).toBeLessThan(b.sales.realizedRevenue);
    for (const c of r.sales.customers) expect(c.slOrderLines).toBeLessThan(c.slOrderLinesR0);
  });
  it('cảnh báo service level ghi số penalty tăng (không còn "chưa tính")', () => {
    const w = crossWarnings(d, base, i, r, b).find((x) => x.id === 'sc-sl')!;
    expect(w.title).toMatch(/penalty tăng €/);
    expect(w.roi[0].delta).toBeLessThan(0);
    expect(JSON.stringify(w)).not.toMatch(/chưa tính penalty|CHƯA trừ penalty/);
  });
  it('giảm từng bước 3 → 2 → 1: ROI giảm dần (đơn điệu)', () => {
    const r2 = run((x) => allProd(x, { safetyStockWeeks: 2 })).r;
    expect(r2.finance.roi).toBeLessThan(b.finance.roi);
    expect(r.finance.roi).toBeLessThan(r2.finance.roi);
  });
});

describe('Service level ← availability NL + plan adherence + safety stock TP', () => {
  it('độ dốc SL theo plan adherence = hồi quy 6 SKU tab 7 (đọc thẳng Excel)', () => {
    const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(XLSX.readFile('data/TFC_Round0.xlsx').Sheets['7_Supply Chain'], { header: 1, raw: true, defval: null });
    const h = rows.findIndex((x) => (x ?? []).some((c) => /^Service level \(pieces\)$/.test(String(c ?? '').trim())));
    const iS = rows[h].findIndex((c) => /^Service level \(pieces\)$/.test(String(c ?? '').trim()));
    const iA = rows[h].findIndex((c) => /plan adherence/i.test(String(c ?? '')));
    const body = rows.slice(h + 1, h + 7);
    const xs = body.map((x) => x[iA] as number), ys = body.map((x) => x[iS] as number);
    const mx = xs.reduce((a, c) => a + c) / 6, my = ys.reduce((a, c) => a + c) / 6;
    const slope = xs.reduce((s, x, k) => s + (x - mx) * (ys[k] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
    expect(adherenceSlSlope(d).slope).toBeCloseTo(slope, 12);
    expect(adherenceSlSlope(d).r2).toBeGreaterThan(0.9);
  });
  it('tăng safety stock Vitamin C → availability NL ↑ → plan adherence C-power ↑ → SL ↑ → penalty ↓ → doanh thu ↑', () => {
    const { r } = run((x) => { x.sc.components['Vitamin C'].safetyStockWeeks = 6; });
    const cp = r.sc.products.find((p) => p.sku === 'C-power 1L')!, cb = b.sc.products.find((p) => p.sku === 'C-power 1L')!;
    expect(cp.componentAvailability).toBeGreaterThan(cb.componentAvailability);
    expect(cp.slPiecesEst).toBeGreaterThan(cb.slPiecesEst);
    expect(r.sales.penaltyTotal).toBeGreaterThan(b.sales.penaltyTotal);
    expect(r.sales.realizedRevenue).toBeGreaterThan(b.sales.realizedRevenue);
  });
  // Hiệu chỉnh R1 (27/11): đạt/vượt SL hứa → THƯỞNG nhỏ (Info Center + Finance R1), không còn chặn ở 0
  // Sửa 03/12: thưởng mặc định theo luật bảng CI (½ độ tăng CI, COEFFS.salesBonusCiShare — kiểm bằng R1 game, xem
  // tests/sales-table-rule.test.ts); thưởng phẳng COEFFS.salesBonusRate chỉ còn là cách dự phòng → kiểm khi tắt luật bảng.
  it('thêm ca (plan adherence ↑) → SL ↑ → penalty ↓; đạt SL hứa thì hết phạt và được thưởng (luật bảng: > 0; dự phòng: = contracted × COEFFS.salesBonusRate)', () => {
    const { r } = run((x) => { x.ops.shifts = 3; });
    expect(r.ops.line.planAdherence).toBeGreaterThan(b.ops.line.planAdherence);
    expect(r.sales.penaltyTotal).toBeGreaterThan(b.sales.penaltyTotal);
    for (const c of r.sales.customers) {
      if (c.slOrderLines > c.promised) expect(c.penalty).toBeGreaterThan(0);
      else expect(c.penalty).toBeLessThanOrEqual(0);
    }
    setSalesTableRule(false);
    try {
      const { r: o } = run((x) => { x.ops.shifts = 3; });
      for (const c of o.sales.customers) {
        if (c.slOrderLines >= c.promised) expect(c.penalty).toBeCloseTo(c.contracted * COEFFS.salesBonusRate.value, 9);
        else expect(c.penalty).toBeLessThan(0);
        expect(c.revenue).toBeLessThanOrEqual(c.contracted * (1 + COEFFS.salesBonusRate.value) + 1e-9);
      }
    } finally { setSalesTableRule(true); }
  });
  // Sửa 01/12: 3 → 5 tuần làm tuổi tồn 7 tuần > 5 tuần cho phép → obsolete ~20% → sản xuất bù chiếm capacity (R1) → adherence ↓;
  // với độ dốc thiếu NL → SL hiệu chỉnh R1 + R2 (COEFFS.materialSlScale) SL không còn tăng. Kiểm hướng trong hạn dùng: 3 → 3,5.
  // Sửa 03/12: trial R0 tuổi tồn = SS 3 + chu kỳ 2 = 5 tuần = đúng tuổi cho phép, nên 3 → 3,5 (5,5 tuần) là VƯỢT hạn, không phải
  // "trong hạn dùng" như tên cũ. Inbox game "Shelf life explanation" (đọc 03/12): safety stock quá cao chỉ tốn chi phí, không nâng
  // service level → vượt hạn thì SL không tăng. Kiểm hướng TRONG hạn: interval 10 → 5 ngày (chu kỳ 1 tuần), SS 3 → 3,5 (4,5 tuần).
  // Sửa 10/12 (hiệu chỉnh official R1, ASSUMPTIONS mục 42): capacity giờ tác động mạnh hơn (official R1: adherence 72–76% → 93–94%
  // kéo SL lên 95–99%). SS 3,5 làm obsolete 3,4 → 5,8% → sản xuất bù → adherence capacity 76,3 → 75,4% → SKU đã ~97% (Orange PET)
  // mất 0,05 điểm qua kênh capacity, nhiều hơn phần SS bù thêm. Kiểm riêng KÊNH SS (tỷ lệ thiếu do SS giảm ở mọi SKU), SL không SKU nào
  // rơi quá 0,1 điểm, SL trung bình và doanh thu vẫn tăng.
  it('tăng safety stock TP 3 → 3,5 TRONG hạn tuổi (interval 5 ngày, tuổi tồn 4,5 ≤ 5 tuần) → thiếu do SS ↓ → SL TB ↑ → doanh thu ↑', () => {
    const { i: ia, r: a } = run((x) => allProd(x, { productionIntervalDays: 5 }));
    const { i: ic, r: c } = run((x) => allProd(x, { productionIntervalDays: 5, safetyStockWeeks: 3.5 }));
    const ra = productRisk(ia, d, a.opsRaw.production), rc = productRisk(ic, d, a.opsRaw.production);
    for (const [k, p] of c.sc.products.entries()) {
      expect(rc[p.sku].shortRate).toBeLessThan(ra[p.sku].shortRate);
      expect(p.slPiecesEst).toBeGreaterThan(a.sc.products[k].slPiecesEst - 0.001);
    }
    const mean = (r: typeof a) => r.sc.products.reduce((s, p) => s + p.slPiecesEst, 0) / r.sc.products.length;
    expect(mean(c)).toBeGreaterThan(mean(a));
    expect(c.sales.realizedRevenue).toBeGreaterThan(a.sales.realizedRevenue);
  });
  it('tăng safety stock TP 3 → 3,5 VƯỢT hạn tuổi (5,5 > 5 tuần) → phần vượt không chống thiếu hàng: tỷ lệ thiếu do SS giữ nguyên, obsolete ↑', () => {
    const { i, r } = run((x) => allProd(x, { safetyStockWeeks: 3.5 }));
    // Sửa 10/12: kiểm thẳng kênh SS — tỷ lệ thiếu do SS (cùng sản xuất) KHÔNG đổi khi phần SS vượt hạn tuổi. SL chỉ còn đổi qua kênh khác:
    // capacity (< 0,1 điểm như cũ) và kênh NL (availability Vitamin C 83,3 → 84,6% khi sản xuất bù obsolete kéo lượng mua lên → C-power
    // +0,13 điểm; trước đây bị kênh capacity che vì capacity "chữa" cả phần thiếu do NL — official R1 cho thấy không phải vậy).
    const rb = productRisk(base, d, b.opsRaw.production), rr = productRisk(i, d, b.opsRaw.production);
    const matSlope = adherenceSlSlope(d).slope * COEFFS.materialSlScale.value * b.ops.line.capacityAdherence;
    for (const [k, p] of r.sc.products.entries()) {
      expect(rr[p.sku].shortRate).toBeCloseTo(rb[p.sku].shortRate, 12);
      const matGain = Math.max(0, matSlope * (r.opsRaw.production[k].availability - b.opsRaw.production[k].availability));
      expect(p.slPiecesEst).toBeLessThan(b.sc.products[k].slPiecesEst + matGain + 0.001); // kênh khác (adherence) đổi < 0,1 điểm
      expect(p.obsoleteEst).toBeGreaterThan(b.sc.products[k].obsoleteEst);
    }
  });
  it('tăng safety stock TP 3 → 5 (tuổi tồn 7 > 5 tuần cho phép) → obsolete ↑, sản xuất bù → plan adherence ↓ → doanh thu KHÔNG tăng', () => {
    const { r } = run((x) => allProd(x, { safetyStockWeeks: 5 }));
    expect(r.sc.products.every((p, k) => p.obsoleteEst > b.sc.products[k].obsoleteEst)).toBe(true);
    expect(r.ops.line.capacityAdherence).toBeLessThan(b.ops.line.capacityAdherence);
    expect(r.sales.realizedRevenue).toBeLessThan(b.sales.realizedRevenue);
  });
  // 03/12: cách "R0 × (thiếu ÷ thiếu R0)^mũ" là dự phòng (luật bảng CI tắt / SL ngoài bảng) → kiểm khi tắt luật bảng.
  it('penalty tỷ lệ với mức thiếu SL của từng khách (neo R0), chặn ở trần game — cách dự phòng', () => {
    setSalesTableRule(false);
    try {
      const { r } = run((x) => allProd(x, { safetyStockWeeks: 2 }));
      let underCap = 0;
      for (const c of r.sales.customers) {
        const law = c.penaltyR0 * Math.pow(c.shortfall / c.shortfallR0, COEFFS.penaltyShortfallExponent.value);
        expect(c.penalty).toBeCloseTo(Math.max(law, gameCap(c)), 6);
        if (law > gameCap(c)) underCap++;
      }
      expect(underCap).toBeGreaterThan(0); // vẫn còn khách đi theo luật tỷ lệ (không phải mọi khách đều chạm trần)
    } finally { setSalesTableRule(true); }
  });
  it('Contracted sales giữ R0 (nhu cầu, giá chưa mô hình)', () => {
    const { r } = run((x) => allProd(x, { safetyStockWeeks: 1 }));
    for (const c of r.sales.customers) expect(c.contracted).toBe(b.sales.customers.find((x) => x.customer === c.customer)!.contracted);
  });
});

describe('Frozen period: CHƯA MÔ HÌNH — đổi không đổi số nào', () => {
  it('frozen 3 → 6 và 3 → 0: ROI, doanh thu, SL, gợi ý SS TP giữ nguyên', () => {
    for (const f of [0, 6]) {
      const { i, r } = run((x) => { x.sc.frozenPeriodWeeks = f; });
      expect(r.finance.roi).toBe(b.finance.roi);
      expect(r.sales.realizedRevenue).toBe(b.sales.realizedRevenue);
      r.sc.products.forEach((p, k) => {
        expect(p.slPiecesEst).toBe(b.sc.products[k].slPiecesEst);
        expect(p.recommendedSsWeeks).toBe(b.sc.products[k].recommendedSsWeeks);
      });
      expect(crossWarnings(d, base, i, r, b).find((w) => w.id === 'sc-frozen')!.detail).toMatch(/CHƯA mô hình/);
    }
  });
});

describe('C1: penalty bị chặn — doanh thu từng khách không âm; cờ "ngoài vùng dữ liệu R0"', () => {
  it('baseline: không khách nào ngoài vùng, không bị chặn', () => {
    for (const c of b.sales.customers) { expect(c.outOfRange).toBe(false); expect(c.capped).toBe(false); }
  });
  it('2 → 1 ca (SL rơi ~30 điểm): doanh thu mỗi khách ≥ 0, attained CI ≥ 0, phạt không vượt trần game (attained CI tụt ≤ 0,30)', () => {
    const { r } = run((x) => { x.ops.shifts = 1; });
    expect(r.sales.realizedRevenue).toBeGreaterThan(0);
    for (const c of r.sales.customers) {
      expect(c.revenue).toBeGreaterThanOrEqual(0);
      expect(c.attainedCi).toBeGreaterThanOrEqual(0);
      expect(c.penalty).toBeGreaterThanOrEqual(-c.contracted);
      expect(c.penalty).toBeGreaterThanOrEqual(gameCap(c) - 1e-6);
      expect(c.outOfRange).toBe(true);
      if (c.capped) expect(c.revenue).toBe(0);
    }
    // F&G: trước 12/12 ngoại suy vượt contracted → doanh thu 0; nay dừng đúng ở trần game (doanh thu > 0)
    const fg = r.sales.customers.find((c) => c.customer === 'Food & Groceries')!;
    expect(fg.penalty).toBeCloseTo(gameCap(fg), 6);
    expect(fg.revenue).toBeGreaterThan(0);
    expect(r.finance.realizedRevenue).toBeCloseTo(r.sales.realizedRevenue, 6);
  });
  it('cờ ngoài vùng theo mốc COEFFS.outOfRangeFactor (giá trị hiện tại: SS TP 3 → 2 trong vùng, 3 → 1 ngoài vùng ở F&G)', () => {
    const k = COEFFS.outOfRangeFactor.value;
    // Sửa 10/12 (hiệu chỉnh official R1): công thức cũ bỏ sót điều kiện "luật bảng CI đang dùng" của sales.ts — khi đã tra bảng CI
    // (penaltyRule = 'table') model KHÔNG ngoại suy từ 1 điểm R0 nên chỉ gắn cờ khi bị chặn. Trước đây đúng nhờ trùng số
    // (SS 1: mọi khách bị chặn; SS 2: không khách nào vượt 2× R0); SL mới (capacity tách phần thiếu NL) làm Dominick's SS 2 vượt 2× R0
    // nhưng vẫn trong bảng CI. Ngưỡng k giữ nguyên; ảnh chụp k = 2 chạy ở cách dự phòng (tắt luật bảng) — nơi mốc k thực sự áp dụng.
    for (const ss of [2, 1]) {
      const r = run((x) => allProd(x, { safetyStockWeeks: ss })).r;
      for (const c of r.sales.customers) expect(c.outOfRange).toBe(c.capped || (c.penaltyRule !== 'table' && c.shortfall > k * c.shortfallR0));
    }
    // Ảnh chụp với giá trị hiện tại (k = 2), cách dự phòng — đổi k thì kiểm tra lại 2 dòng dưới
    if (k === 2) {
      setSalesTableRule(false);
      try {
        expect(run((x) => allProd(x, { safetyStockWeeks: 2 })).r.sales.customers.find((c) => c.customer === 'Food & Groceries')!.outOfRange).toBe(false);
        expect(run((x) => allProd(x, { safetyStockWeeks: 1 })).r.sales.customers.find((c) => c.customer === 'Food & Groceries')!.outOfRange).toBe(true);
      } finally { setSalesTableRule(true); }
    }
  });
  it('cảnh báo service level ghi "NGOÀI VÙNG DỮ LIỆU R0" khi có khách ngoài vùng', () => {
    const { i, r } = run((x) => { x.ops.shifts = 1; });
    expect(crossWarnings(d, base, i, r, b).find((w) => w.id === 'sc-sl')!.detail).toMatch(/NGOÀI VÙNG DỮ LIỆU R0/);
  });
});
