// HIỆU CHỈNH THEO KẾT QUẢ OFFICIAL R2 (18/12/2026) — phần 1: luật suy từ số game + model khi bật công tắc (official R2, trial, R0).
// Số game đọc thẳng từ JSON (đã có test so từng ô với Excel), không gõ tay; định mức lấy từ src/model/rules.ts, hệ số từ COEFFS.
// 5 công tắc (src/model/assumptions.ts CALIBRATION_SWITCHES_1812) đang TẮT chờ CEO duyệt — test kiểm cả "đang tắt" lẫn "bật thì khớp game hơn".
// Phần official R1 (bật công tắc): tests/calibration-switches-r1.test.ts (scripts/eval.ts chỉ nạp được 1 gốc mỗi file).
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import t0j from '../src/data/round0.json';
import t1j from '../src/data/round1.json';
import t2j from '../src/data/round2.json';
import o0j from '../src/data/official/round0.json';
import o1j from '../src/data/official/round1_results.json';
import o2j from '../src/data/official/round2_results.json';
import type { Round0Data } from '../src/data/types';
import type { Results } from '../src/model/types';
import { CALIBRATION_SWITCHES_1812, CALIBRATION_SWITCHES_1912, COEFFS } from '../src/model/assumptions';
import { BOTTLING, RM_NORMS, ROUND, WAREHOUSE } from '../src/model/rules';
import { before2212 } from './truoc2212';
import { baselineInputs, simulate } from '../src/model/simulate';
import { round1Inputs } from '../src/model/round1';
import { round2Inputs } from '../src/model/round2';
import { salesOption } from '../src/model/sales';
// Bộ B+ đã nộp + số NCC thật (module này tự đặt OFFICIAL_R2=1 trước khi nạp scripts/eval.ts)
import { d as off, g as o2g, inputsAct } from '../scripts/backtest-official-r2';

const t0 = t0j as any, t1 = t1j as any, t2 = t2j as any, o0 = o0j as any, o1 = o1j as any, o2 = o2j as any;
const trial = t0j as unknown as Round0Data;
const sw = COEFFS as unknown as Record<string, { value: number }>;
// Các phép "bật / tắt cả 5" đo đúng GÓI 18/12 như lúc thiết kế: công tắc 19/12 (gộp SL theo dòng đơn) giữ = 0 trong phép đo
// (bật nó thì deadline 0,0028 không còn tác dụng — ASSUMPTIONS 61). Mặc định mới (19/12) đo ở tests/customer-sl-lines.test.ts.
const ALL = [...CALIBRATION_SWITCHES_1812, ...CALIBRATION_SWITCHES_1912];
const setSwitches = (v: number, ids: readonly string[] = CALIBRATION_SWITCHES_1812) => { for (const id of ids) sw[id].value = v; for (const id of CALIBRATION_SWITCHES_1912) sw[id].value = 0; };
const saved = ALL.map((id) => sw[id].value); // giá trị trong file — trả lại sau khi test bật / tắt
const restore = () => ALL.forEach((id, i) => { sw[id].value = saved[i]; });
const fin = (r: Results, re: RegExp) => r.finance.rows.filter((x) => !x.isTotal && re.test(x.label)).reduce((s, x) => s + x.value, 0);
const has = (r: Results, re: RegExp) => r.finance.rows.some((x) => !x.isTotal && re.test(x.label));
const sumContracted = (lines: { label: string; value: number }[]) => lines.filter((l) => /^Contracted sales/.test(l.label)).reduce((s, l) => s + l.value, 0);
const offRow = (g: any, label: string, key: 'r1' | 'r2', parent?: string) => g.finance.find((x: any) => x.label === label && (!parent || x.parent === parent))[key] as number;

// ------------------------------------------------------------------ 6 round game (trial R0–R2, official R0–R2)
const ROUNDS = [
  { name: 'trial R0', other: t0.finance.lines.find((l: any) => l.label === 'Other').value, contracted: sumContracted(t0.finance.lines),
    energy: t0.finance.lines.find((l: any) => l.label === 'Energy').value, run: t0.ops.results.line.run,
    line: t0.ops.decisions.bottlingLine, inc: t0.ops.decisions.increaseSpeed, lines: t0.ops.lines },
  { name: 'trial R1', other: t1.finance.rows.find((l: any) => l.label === 'Other').r1, contracted: Object.values(t1.finance.contracted as Record<string, number>).reduce((s, x) => s + x, 0),
    energy: t1.finance.rows.find((l: any) => l.label === 'Energy').r1, run: t1.line.run,
    line: t1.decisions.ops.bottlingLine, inc: t1.decisions.ops.increaseSpeed, lines: t0.ops.lines },
  { name: 'trial R2', other: t2.finance.rows.find((l: any) => l.label === 'Other').r2, contracted: Object.values(t2.finance.contracted as Record<string, number>).reduce((s, x) => s + x, 0),
    energy: t2.finance.rows.find((l: any) => l.label === 'Energy').r2, run: t2.line.run,
    line: t2.decisions.ops.bottlingLine, inc: t2.decisions.ops.increaseSpeed, lines: t0.ops.lines },
  { name: 'official R0', other: o0.finance.lines.find((l: any) => l.label === 'Other').value, contracted: sumContracted(o0.finance.lines),
    energy: o0.finance.lines.find((l: any) => l.label === 'Energy').value, run: o0.ops.results.line.run,
    line: o0.ops.decisions.bottlingLine, inc: o0.ops.decisions.increaseSpeed, lines: o0.ops.lines },
  { name: 'official R1', other: offRow(o1, 'Other', 'r1'), contracted: offRow(o1, 'Contracted sales revenue', 'r1'),
    energy: offRow(o1, 'Energy', 'r1'), run: o1.line.run,
    line: o1.decisions.ops['Line settings: Bottling line'], inc: o1.decisions.ops['Line settings: Increase speed'], lines: o0.ops.lines },
  { name: 'official R2', other: offRow(o2, 'Other', 'r2'), contracted: offRow(o2, 'Contracted sales revenue', 'r2'),
    energy: offRow(o2, 'Energy', 'r2'), run: o2.line.run,
    line: o2.decisions.ops['Line settings: Bottling line'], inc: o2.decisions.ops['Line settings: Increase speed'], lines: o0.ops.lines },
];

describe('Luật suy từ số game (6 round) — không phụ thuộc model', () => {
  it('Other = hằng số + COEFFS.otherContractedShare (3%) × Contracted sales revenue: hằng số giống nhau ±€1 ở cả 6 round (≈ €67.750)', () => {
    const k = COEFFS.otherContractedShare.value;
    const c0 = ROUNDS[0].other - k * ROUNDS[0].contracted;
    expect(c0).toBeGreaterThan(67_000);
    expect(c0).toBeLessThan(68_500);
    for (const r of ROUNDS) expect(Math.abs(r.other - k * r.contracted - c0), r.name).toBeLessThan(1);
  });
  it('Energy ÷ lít đóng chai (giờ run/tuần × tốc độ L/giờ × increase speed × 26) = €0,0299–0,0301 ở cả 6 round, 3 dây chuyền', () => {
    const seen = new Set<string>();
    for (const r of ROUNDS) {
      const spec = r.lines.find((l: any) => l.name === r.line);
      expect(spec, `${r.name}: ${r.line}`).toBeTruthy();
      seen.add(r.line);
      const liters = r.run * spec.speedLph * (r.inc ? 1 + BOTTLING.speedIncrease : 1) * ROUND.weeks;
      const perL = r.energy / liters;
      expect(perL, r.name).toBeGreaterThan(0.0299);
      expect(perL, r.name).toBeLessThan(0.0301);
    }
    expect(seen.size).toBe(3); // Swiss Fill 2 (trial), Swiss Fill 1 (official R0, R1), TopSpeed 1 (official R2)
  });
  it('Raw materials inspection = 2 giờ × €42 × dòng nhận hàng game của NL bật kiểm (official R1, R2; sai ≤ làm tròn 0,1 dòng)', () => {
    for (const [g, key] of [[o1, 'r1'], [o2, 'r2']] as const) {
      const sup = Object.entries(g.decisions.ops as Record<string, unknown>).filter(([k, v]) => /^Raw materials inspection: /.test(k) && v === true).map(([k]) => k.replace('Raw materials inspection: ', ''));
      const comps = Object.values(g.components as Record<string, { supplier: string; orderLines: number }>).filter((c) => sup.includes(c.supplier));
      expect(comps.length, key).toBe(sup.length);
      const rule = RM_NORMS.inspectionHoursPerLine * WAREHOUSE.flexPerHour * comps.reduce((s, c) => s + c.orderLines, 0);
      const game = offRow(g, 'Raw materials inspection', key);
      expect(Math.abs(game - rule), key).toBeLessThanOrEqual(RM_NORMS.inspectionHoursPerLine * WAREHOUSE.flexPerHour * 0.05 * comps.length);
    }
    expect(offRow(o1, 'Raw materials inspection', 'r1')).toBeGreaterThan(0);
  });
  it('Promotion official R2 Light → Heavy: % bán thêm thật của khách VfM (Convi, SAVE) nằm trong khoảng Heavy × 2 của sheet; Super None = 0', () => {
    const lv = salesOption(off, 'promotionalPressure')!.levels!;
    for (const c of ['Convi', 'SAVE']) {
      expect(off.sales.contracts.find((k) => k.customer === c)!.valueForMoney).toBe(true);
      expect(o2.decisions.sales[c]['Promotional pressure']).toBe('Heavy');
      for (const r of o2.customerProducts.filter((x: any) => x.customer === c)) {
        expect(r.promoExtra, `${c} ${r.sku}`).toBeGreaterThanOrEqual(lv.Heavy.min * 2 - 1e-9);
        expect(r.promoExtra, `${c} ${r.sku}`).toBeLessThanOrEqual(lv.Heavy.max * 2 + 1e-9);
        // Cách neo cũ (% R0 × điểm giữa Heavy ÷ điểm giữa Light) cho thấp hơn game ở mọi cặp
        const u0 = off.sales.customerProduct.find((x) => x.customer === c && x.sku === r.sku)!.promoUplift;
        const mid = (l: { min: number; max: number }) => (l.min + l.max) / 2;
        expect(u0 * mid(lv.Heavy) / mid(lv.Light), `${c} ${r.sku}`).toBeLessThan(r.promoExtra);
      }
    }
    expect(o2.decisions.sales.Super['Promotional pressure']).toBe('None');
    for (const r of o2.customerProducts.filter((x: any) => x.customer === 'Super')) expect(r.promoExtra).toBe(0);
  });
  it('Cùng SKU, SL order lines: SAVE (deadline 20.00) thấp hơn Convi (12.00) 2,0–2,8 điểm và Super (17.00) 1,4–1,9 điểm ở official R0, R1, R2 — không co khi hết thiếu hàng', () => {
    const gap = (cp: any[], a: string, b: string) => {
      const by: Record<string, Record<string, number>> = {};
      for (const x of cp) (by[x.sku] ??= {})[x.customer] = x.slOrderLines;
      const xs = Object.values(by).filter((m) => m[a] !== undefined && m[b] !== undefined).map((m) => m[a] - m[b]);
      return xs.reduce((s, x) => s + x, 0) / xs.length;
    };
    for (const [name, cp] of [['R0', off.sales.customerProduct], ['R1', o1.customerProducts], ['R2', o2.customerProducts]] as const) {
      const sc = gap(cp as any[], 'SAVE', 'Convi'), ss = gap(cp as any[], 'SAVE', 'Super');
      expect(sc, name).toBeGreaterThan(-0.028); expect(sc, name).toBeLessThan(-0.020);
      expect(ss, name).toBeGreaterThan(-0.019); expect(ss, name).toBeLessThan(-0.014);
    }
    const dl = Object.fromEntries(off.sales.contracts.map((k) => [k.customer, k.orderDeadline]));
    expect(dl).toEqual({ Super: '17.00', Convi: '12.00', SAVE: '20.00' });
  });
});

describe('Công tắc hiệu chỉnh 18/12 — giá trị đã chốt 19/12 (CEO giao Claude chọn: "thấy hợp lí nhất thì làm")', () => {
  // Bật 4 luật có bằng chứng nhiều round / luật sheet; deadline official 0,0028 TẮT (phần bù cho lỗi gộp SL, ASSUMPTIONS 61).
  it('Other, Energy theo lít, dòng RM inspection, promotion theo sheet = 1; deadline official = 0', () => {
    const want: Record<string, number> = { energyLitersRule: 1, otherContractedRule: 1, rmInspectionCostLine: 1, deadlineOfficialRule: 0, promoMidpointRuleOfficial: 1 };
    for (const id of CALIBRATION_SWITCHES_1812) expect(saved[ALL.indexOf(id)], id).toBe(want[id]);
  });
});

describe('Bật cả 5 công tắc', () => {
  beforeAll(() => setSwitches(1));
  afterAll(restore);

  it('baseline vẫn = sheet (trial R0, official R0): Other, Energy đúng số tab 2, không có dòng Raw materials inspection, ROI = sheet', () => {
    for (const [data, j] of [[trial, t0], [off, o0]] as const) {
      const b = simulate(baselineInputs(data), data);
      expect(fin(b, /^Other$/)).toBe(j.finance.lines.find((l: any) => l.label === 'Other').value);
      expect(fin(b, /^Energy$/)).toBe(j.finance.lines.find((l: any) => l.label === 'Energy').value);
      expect(has(b, /^Raw materials inspection/)).toBe(false);
    }
    expect(simulate(baselineInputs(trial), trial).finance.roi).toBeCloseTo(-0.0768, 4);
  });

  it('official R2 (B+, số NCC thật): Energy ±1%, Other ±€2,5k, Raw materials inspection ±20%, contracted Convi / SAVE ±1%, Purchase value ±1%', () => {
    const r = before2212(() => simulate(inputsAct, off));
    const g = (l: string, parent?: string) => offRow(o2g, l, 'r2', parent);
    expect(Math.abs(fin(r, /^Energy$/) / g('Energy') - 1)).toBeLessThan(0.01);
    expect(Math.abs(fin(r, /^Other$/) - g('Other'))).toBeLessThan(2_500);
    expect(Math.abs(fin(r, /^Raw materials inspection/) / g('Raw materials inspection') - 1)).toBeLessThan(0.2);
    for (const c of ['Convi', 'SAVE']) expect(Math.abs(fin(r, new RegExp(`^Contracted sales – ${c}$`)) / g(c, 'Contracted sales revenue') - 1), c).toBeLessThan(0.01);
    const purchase = r.finance.rows.filter((x) => !x.isTotal && /mua NL/i.test(x.group)).reduce((s, x) => s + x.value, 0);
    expect(Math.abs(purchase / g('Purchase value') - 1)).toBeLessThan(0.01);
  });

  it('official R2: SL order lines SAVE / Super sát game hơn hẳn khi tắt (deadline official, fit R1 — R2 là kiểm ngoài mẫu)', () => {
    const slOf = (r: Results, c: string) => r.sales.customers.find((x) => x.customer === c)!.slOrderLines;
    const on = before2212(() => simulate(inputsAct, off));
    setSwitches(0); const offRes = before2212(() => simulate(inputsAct, off)); setSwitches(1);
    for (const c of ['SAVE', 'Super']) {
      const game = o2g.customers[c as 'SAVE'].slOrderLines;
      expect(Math.abs(slOf(on, c) - game), c).toBeLessThan(Math.abs(slOf(offRes, c) - game));
    }
    expect(Math.abs(slOf(on, 'SAVE') - o2g.customers.SAVE.slOrderLines)).toBeLessThan(0.015);
    expect(Math.abs(slOf(on, 'Super') - o2g.customers.Super.slOrderLines)).toBeLessThan(0.003);
  });

  it('trial R1, R2: công tắc deadline / promotion (chỉ vòng chính thức) không đổi số nào', () => {
    for (const [rr, f] of [[t1j, round1Inputs], [t2j, round2Inputs]] as const) {
      const i = (f as any)(trial, rr);
      const on = simulate(i, trial);
      setSwitches(0, ['deadlineOfficialRule', 'promoMidpointRuleOfficial']);
      const offRes = simulate(i, trial);
      setSwitches(1, ['deadlineOfficialRule', 'promoMidpointRuleOfficial']);
      expect(on.finance.roi).toBe(offRes.finance.roi);
      expect(on.sales.customers.map((x) => x.slOrderLines)).toEqual(offRes.sales.customers.map((x) => x.slOrderLines));
    }
  });
});
