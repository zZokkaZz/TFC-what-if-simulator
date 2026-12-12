// Phản biện Antigravity Round 2 (12/12, notes/phan_bien_antigravity_r2.md): các lỗi hiển thị / tổng hợp đã sửa — test chặn tái phát.
// Lỗi số (NaN/Infinity, dual sourcing, CI, trần phạt, khoảng nhập) có test riêng: fuzz-invariants, dual-sourcing, r2-pur-ci, limits-game.
import { describe, expect, it } from 'vitest';
import off from '../src/data/official/round0.json';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Inputs } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { officialR2StartInputs } from '../src/model/officialR2';
import { crossWarnings } from '../src/model/warnings';
import { catKey } from '../src/model/sales';
import { BOTTLING } from '../src/model/rules';

const d = off as unknown as Round0Data;
const start = officialR2StartInputs(d, r2j as unknown as OfficialR2Data, r1j as unknown as OfficialR1Results);
const base = simulate(start, d);
const PET: SkuKey[] = ['Orange PET', 'C-power PET', 'Mango PET'];
const twoLines = (shifts1: number, shifts2: number) => {
  const x = structuredClone(start);
  x.ops.shifts = shifts1;
  x.ops.extraLines = [{ name: 'MultiFlex 1', shifts: shifts2, smed: false, increaseSpeed: false }];
  x.ops.skuLine = Object.fromEntries(PET.map((s) => [s, 'MultiFlex 1']));
  return x;
};
const warn = (x: Inputs) => crossWarnings(d, start, x, simulate(x, d), base);

describe('#8 — nhiều dây chuyền: giờ trống theo 168 × số dây chuyền; quá tải khi BẤT KỲ dây chuyền nào quá tải', () => {
  it('2 dây chuyền: freeHours = 2 × 168 − tổng giờ tải (> 0 dù tổng giờ > 168)', () => {
    const r = simulate(twoLines(2, 2), d).ops;
    expect(r.lines).toHaveLength(2);
    expect(r.line.freeHours).toBeCloseTo(2 * BOTTLING.maxHoursPerWeek - r.line.needHours, 9);
    expect(r.line.freeHours).toBeGreaterThan(0);
  });
  it('cờ quá tải tổng = true khi có dây chuyền quá tải (kể cả khi tổng overtime < 10% tổng giờ ca)', () => {
    for (const [a, b] of [[1, 5], [2, 2], [1, 1], [5, 1]]) {
      const r = simulate(twoLines(a, b), d).ops;
      if (r.lines.some((l) => l.bottleneck)) expect(r.line.bottleneck, `${a} ca + ${b} ca`).toBe(true);
    }
  });
  it('1 dây chuyền: giữ nguyên 168 − giờ tải', () => {
    expect(base.ops.line.freeHours).toBeCloseTo(BOTTLING.maxHoursPerWeek - base.ops.line.needHours, 9);
  });
});

describe('#9 — start-up loss từng dây chuyền định giá lại cùng tổng', () => {
  it('bộ R2 (giá NL khác R0): 1 dây chuyền → lines[0] = line', () => {
    expect(base.ops.lines).toHaveLength(1);
    expect(base.ops.lines[0].startupLossEur).toBeCloseTo(base.ops.line.startupLossEur, 6);
  });
  it('2 dây chuyền: tổng lines ≈ line (lệch < 0,5%)', () => {
    const r = simulate(twoLines(2, 2), d).ops;
    const sum = r.lines.reduce((s, l) => s + l.startupLossEur, 0);
    expect(Math.abs(sum / r.line.startupLossEur - 1)).toBeLessThan(0.005);
  });
});

describe('#12 — cảnh báo category management: dòng Realized revenue = đúng mức giảm doanh thu', () => {
  it('bỏ SAVE × Orange 1L → Δ Realized revenue ≠ 0 và = finance', () => {
    const x = structuredClone(start); x.sales.catMgmtOff = [catKey('SAVE', 'Orange 1L')];
    const r = simulate(x, d);
    const w = crossWarnings(d, start, x, r, base).find((y) => y.id === 'r2-catmgmt')!;
    const row = w.roi.find((y) => y.label === 'Realized revenue')!;
    expect(row.delta).toBeCloseTo(r.finance.realizedRevenue - base.finance.realizedRevenue, 6);
    expect(row.delta!).toBeLessThan(-100_000);
  });
});

describe('#17 — chữ cảnh báo đúng trạng thái model', () => {
  it('(c) CI khách tra bảng CI game → không ghi "Chưa nhập CI game"', () => {
    const x = structuredClone(start); x.sales.customers.Super.serviceLevel = 0.8;
    const r = simulate(x, d);
    expect(r.sales.customers.find((c) => c.customer === 'Super')!.ciBasis).toBe('table');
    const w = crossWarnings(d, start, x, r, base).find((y) => y.id === 'sales-sl-Super')!;
    expect(w.detail).toContain('tra bảng CI game');
    expect(w.detail).not.toContain('Chưa nhập CI game');
  });
  it('(d) không in "€-" trong tiêu đề cảnh báo (SL giảm / tăng, có thưởng)', () => {
    const cases: ((x: Inputs) => void)[] = [
      (x) => { x.ops.shifts = 2; },
      (x) => { for (const s of Object.keys(x.sc.products)) x.sc.products[s as SkuKey].safetyStockWeeks += 1; },
      (x) => { for (const c of Object.values(x.sales.customers)) c.serviceLevel = 0.85; },
    ];
    for (const f of cases) {
      const x = structuredClone(start); f(x);
      for (const w of warn(x)) expect(w.title, w.id).not.toMatch(/€-|€−/);
    }
  });
  it('(e) không cảnh báo "dư 0 L/tuần" ở máy trộn', () => {
    for (const w of [...warn(start), ...warn(twoLines(2, 2))]) if (w.id === 'mixer-min') expect(w.title).not.toMatch(/dư 0 L/);
  });
  it('Payment terms R0 trong cảnh báo đọc từ dữ liệu official (không phải số trial)', () => {
    const x = structuredClone(start); x.sales.customers.Super.paymentTermWeeks = start.sales.customers.Super.paymentTermWeeks === 8 ? 7 : 8;
    const w = warn(x).find((y) => y.id.startsWith('sales-pay') || /Payment terms/.test(y.detail) && /Phải thu/.test(y.detail))!;
    expect(w).toBeDefined();
    const r0 = d.finance.lines.find((l) => /^Payment terms$/i.test(l.label))!.value;
    expect(w.detail).toContain(Math.round(r0).toLocaleString('vi-VN'));
    expect(w.detail).not.toContain('365.589');
  });
});

describe('Nghi ngờ "CI 100%" — bộ R2 ghim CI game hợp đồng: đổi điều khoản mà giữ ô CI cũ thì phải cảnh báo', () => {
  it('khởi điểm R2: CI ghim = bảng CI game cho mọi NL → không cảnh báo', () => {
    for (const p of base.purchasing.components) expect(p.ciGameVsTable, p.key).toBeNull();
  });
  it('Pack reliability 100% giữ CI game 0,9692 → báo bảng 3,0202; xóa ô CI → model dùng bảng, ROI giảm', () => {
    const x = structuredClone(start);
    x.purchasing.terms.Pack!.agreedReliability = 1;
    const r = simulate(x, d);
    const p = r.purchasing.components.find((c) => c.key === 'Pack')!;
    expect(p.contractIndex).toBeCloseTo(0.9692, 4);
    expect(p.ciGameVsTable).toBeCloseTo(3.0202, 4);
    expect(warn(x).find((w) => w.id === 'pur-Pack')!.detail).toContain('khác bảng CI game');
    x.purchasing.terms.Pack!.ciGame = null;
    const r2 = simulate(x, d);
    const p2 = r2.purchasing.components.find((c) => c.key === 'Pack')!;
    expect(p2.ciBasis).toBe('table');
    expect(p2.contractIndex).toBeCloseTo(3.0202, 4);
    expect(r2.finance.roi).toBeLessThan(r.finance.roi - 0.05);
  });
});

describe('Codex 12/12 — máy trộn quá tải phải có cảnh báo đỏ (model chưa giảm SL theo máy trộn)', () => {
  it('3 ca + FMM 4000 cho cả 6 SKU → tải > 100% → cảnh báo critical', () => {
    const x = structuredClone(start);
    x.ops.shifts = 3; x.ops.mixer = 'FMM 4000';
    const r = simulate(x, d);
    expect(r.opsRaw.mixers[0].utilization).toBeGreaterThan(1);
    expect(warn(x).some((w) => w.id === 'mixer-over-FMM 4000' && w.severity === 'critical')).toBe(true);
  });
  it('bộ R2 đang nhập: không cảnh báo quá tải máy trộn', () => {
    expect(warn(structuredClone(start)).some((w) => w.id.startsWith('mixer-over'))).toBe(false);
  });
});
