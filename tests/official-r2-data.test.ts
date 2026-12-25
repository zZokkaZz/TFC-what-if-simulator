// ROUND 2 CHÍNH THỨC (trước khi nộp): src/data/official/round2.json phải = data/official/TFC_Official_R2.xlsx; bộ quyết định
// đang nhập = bộ đã nộp Round 1; bảng CI Negotiate R2 khớp bảng R1 (CI cộng dồn qua 2 round) và model dùng đúng CI promotion của game.
// Đọc thẳng Excel (không qua script build) rồi so — LUẬT SỐ 1: số game chép nguyên.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Inputs } from '../src/model/types';
import { before2212, before2412, mocCu, truocHanDung, truocLuat } from './truoc2212';
import { baselineInputs, simulate } from '../src/model/simulate';
import { officialR2StartInputs } from '../src/model/officialR2';
import { salesCiFromTable } from '../src/model/ciLookup';
import { crossWarnings } from '../src/model/warnings';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const wb = XLSX.readFile('data/official/TFC_Official_R2.xlsx');
type Cell = string | number | boolean | null;
const rows = (name: string): Cell[][] => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[name], { header: 1, raw: true, defval: null, blankrows: false });
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const d = off as unknown as Round0Data;
const r2 = r2j as unknown as OfficialR2Data;
const r1 = r1j as unknown as OfficialR1Results;
const start = officialR2StartInputs(d, r2, r1);
const SKU_NAME: Record<SkuKey, string> = {
  'Orange 1L': 'Fressie Orange 1 liter', 'Mango 1L': 'Fressie Orange/Mango 1 liter', 'C-power 1L': 'Fressie Orange/Mango+C 1L',
  'Orange PET': 'Fressie Orange PET', 'C-power PET': 'Fressie Orange/C-power PET', 'Mango PET': 'Fressie Orange/Mango PET',
};
const merge = (a: any, b: any): any => {
  if (Array.isArray(b) || typeof b !== 'object' || b === null) return b;
  const o = { ...(a ?? {}) };
  for (const k of Object.keys(b)) o[k] = merge(a?.[k], b[k]);
  return o;
};

describe('round2.json = file Excel (mọi tab đọc theo tiêu đề)', () => {
  it('không đọc tab inbox (có tên người nhận)', () => {
    expect(r2.meta.sheets.some((s) => /inbox/i.test(s))).toBe(false);
    expect(JSON.stringify(r2)).not.toMatch(/_inbox/);
  });
  it('Production interval tool lúc mở: 6 SKU, chi phí và giờ chép nguyên', () => {
    const t = rows('R2_Ops_production_interval_tool');
    for (const p of r2.ops.tool.products) {
      const row = t.find((r) => str(r[0]) === SKU_NAME[p.sku])!;
      expect([p.demand, p.interval]).toEqual([row[1], row[2]]);
    }
    const lab = (re: RegExp) => { for (const r of t) for (let j = 0; j + 1 < r.length; j++) if (re.test(str(r[j]))) return r[j + 1]; return null; };
    expect(r2.ops.tool.result).toEqual({
      stockCosts: lab(/^Stock costs$/), startupLoss: lab(/^Start up productivity loss$/), changeoverCosts: lab(/^Changeover costs$/), totalCosts: lab(/^Total costs$/),
      runH: lab(/^Run time \(hours\)$/), formulaChangeoverH: lab(/^Changeover time formula/), sizeChangeoverH: lab(/^Changeover time size/), totalH: lab(/^Total time \(hours\)$/), utilization: lab(/^Utilization rate/),
    });
    expect(r2.ops.tool.result.totalH).toBe(99.5);
  });
  it('103 lần tính thử tool (R2_Ops_interval_thu): interval và kết quả từng dòng', () => {
    const t = rows('R2_Ops_interval_thu');
    const h = t.findIndex((r) => str(r[0]) === 'Kịch bản');
    const body = t.slice(h + 1).filter((r) => str(r[0]) && typeof r[10] === 'number');
    expect(r2.ops.intervalTries.length).toBe(103);
    expect(body.length).toBe(103);
    r2.ops.intervalTries.forEach((x, k) => {
      const r = body[k];
      expect(x.scenario).toBe(str(r[0]));
      expect((Object.keys(SKU_NAME) as SkuKey[]).map((s) => x.intervals[s])).toEqual((Object.keys(SKU_NAME) as SkuKey[]).map((s) => r[t[h].map(str).indexOf(SKU_NAME[s])]));
      expect([x.stockCosts, x.startupLoss, x.changeoverCosts, x.totalCosts, x.runH, x.formulaChangeoverH, x.sizeChangeoverH, x.totalH, x.utilization]).toEqual(r.slice(7, 16));
    });
  });
  it('lần đổi dây chuyền / ca / SMED / speed (R2_Ops_day_chuyen_thu): từng dòng', () => {
    const t = rows('R2_Ops_day_chuyen_thu');
    const h = t.findIndex((r) => str(r[0]) === 'Kịch bản');
    const body = t.slice(h + 1).filter((r) => str(r[0]) && typeof r[9] === 'number');
    expect(r2.ops.lineTries.length).toBe(body.length);
    r2.ops.lineTries.forEach((x, k) => {
      const r = body[k];
      expect([x.scenario, x.line, x.shifts, x.intervals]).toEqual([str(r[0]), str(r[1]), r[2], str(r[5])]);
      expect([x.stockCosts, x.startupLoss, x.changeoverCosts, x.totalCosts, x.runH, x.formulaChangeoverH, x.sizeChangeoverH, x.totalH, x.utilization]).toEqual(r.slice(6, 15));
    });
    const one = (line: string) => r2.ops.lineTries.find((x) => x.line === line && x.shifts === 4 && x.smed && x.increaseSpeed && x.intervals === '4 | 15 | 6 | 8 | 15 | 10')!.totalH;
    expect([one('Swiss Fill 1'), one('Swiss Fill 2'), one('TopSpeed 1'), one('MultiFlex 1')]).toEqual([99.5, 89.8, 88.4, 193.9]);
  });
  it('thông số 4 dây chuyền + 3 máy trộn ở R2 = dữ liệu official R0 (máy không đổi giữa 2 round)', () => {
    for (const l of r2.ops.lines) {
      const m = d.ops.lines.find((x) => x.name === l.name)!;
      expect([l.capacityLph, l.operators, l.costsPerYear, l.investment, l.formulaChangeoverH, l.sizeChangeoverH, l.tolerances, l.startupLoss], l.name)
        .toEqual([m.speedLph, m.workersPerShift, m.annualFee, m.investment, m.formulaChangeoverH, m.sizeChangeoverH, m.tolerance, m.startupLoss]);
      expect(l.switchFee).toBe('Không');
    }
    for (const x of r2.ops.mixers) {
      const m = d.ops.mixers.find((y) => y.name === x.name)!;
      expect([x.batchMinL, x.batchMaxL, x.costsPerYear, x.investment, x.cleaningHours], x.name).toEqual([m.minBatchL, m.maxBatchL, m.annualFee, m.investment, m.cleanHours]);
    }
  });
  it('forecasting: Weekly demand [game] và 0% đang nhập; forecast = weekly demand × (1 + %)', () => {
    expect(r2.sales.forecasting.map((f) => f.weeklyDemand)).toEqual([125900, 11000, 41900, 166100, 18000, 51300]);
    for (const f of r2.sales.forecasting) { expect(f.pct).toBe(0); expect(f.forecast).toBe(f.weeklyDemand * (1 + f.pct)); }
  });
  it('cat.mgmt: 15 ô mở, 3 ô khóa (Convi × 3 SKU 1L) — R2_Sales_options ghi "Mở 15 ô; khóa 3 ô"', () => {
    const locked = r2.sales.catMgmt.flatMap((c) => c.locked.map((cu) => `${cu} ${c.sku}`)).sort();
    expect(locked).toEqual(['Convi C-power 1L', 'Convi Mango 1L', 'Convi Orange 1L']);
    expect(r2.sales.options.find((o) => o.screen === 'cat.mgmt')!.state).toBe('Mở 15 ô; khóa 3 ô');
  });
  it('dual sourcing: Orange / Mango / Vitamin C, tối đa 1 NCC phụ, €40.000 / năm (đọc từ chữ của file)', () => {
    expect(r2.purchasing.dualSourcing.components).toEqual(['Orange', 'Mango', 'Vitamin C']);
    expect(r2.purchasing.dualSourcing.maxPerComponent).toBe(1);
    expect(r2.purchasing.dualSourcing.feePerYear).toBe(40000);
  });
  it('NCC niêm yết đổi điều khoản ở R2 (không phải NCC đang dùng): Laranja Grande, Dose', () => {
    expect(r2.purchasing.market.filter((m) => m.changed && !m.current).map((m) => m.supplier)).toEqual(['Laranja Grande', 'Dose']);
    expect(r2.purchasing.market.filter((m) => m.current).map((m) => m.supplier).sort()).toEqual(r2.purchasing.contracts.map((k) => k.supplier).sort());
  });
});

describe('Bộ quyết định đang nhập ở R2 = bộ đã nộp Round 1 (notes/round1_official_patch.json)', () => {
  const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
  const r1Inputs = merge(baselineInputs(d), patch) as Inputs;
  it('Ops, SC, Sales: từng ô bằng nhau', () => {
    expect(start.ops).toEqual(r1Inputs.ops);
    expect(start.sc).toEqual(r1Inputs.sc);
    const strip = (s: Inputs['sales']) => ({ ...s, customers: Object.fromEntries(Object.entries(s.customers).map(([k, v]) => [k, { ...v, ciGame: null }])) });
    expect(strip(start.sales)).toEqual(strip(r1Inputs.sales));
  });
  it('Purchasing: cùng NCC, cùng điều khoản; CI = số game R2; reliability / rejection = quan sát R1 cùng NCC', () => {
    expect(start.purchasing.suppliers).toEqual(r1Inputs.purchasing.suppliers);
    for (const [c, t] of Object.entries(start.purchasing.terms)) {
      const p = r1Inputs.purchasing.terms[c as keyof typeof start.purchasing.terms];
      expect({ ...t, ciGame: null, reliabilityActual: null, rejectionActual: null }, c).toEqual({ ...p, ciGame: null, reliabilityActual: null, rejectionActual: null });
      expect(t.ciGame).toBe(r2.purchasing.contracts.find((k) => k.component === c)!.contractIndex);
      expect(t.ciGame).toBe(r1.decisions.purchasing[c as 'Pack']['Contract index']);
      expect(t.reliabilityActual).toBe(r1.components[c as 'Pack'].reliability);
    }
  });
  it('model chạy bộ R2 đang nhập: ROI 20,77% (model, hiệu chỉnh 19/12; cách cũ 22,39%; game R1 22,53% — backtest official R1)', () => {
    expect(simulate(start, d).finance.roi).toBeCloseTo(0.21751, 3); // 25/12 (ASSUMPTIONS 70); bản trước vẫn:
    expect(truocHanDung(() => simulate(start, d)).finance.roi).toBeCloseTo(0.21649, 3); // 24/12 tối (ASSUMPTIONS 69.12); bản trước vẫn:
    expect(truocLuat(() => simulate(start, mocCu(d))).finance.roi).toBeCloseTo(0.22006, 3); // 24/12 (ASSUMPTIONS 68); trước nữa vẫn:
    expect(before2412(() => simulate(start, d)).finance.roi).toBeCloseTo(0.21375, 3); // 22/12 (ASSUMPTIONS 63); trước nữa vẫn 0,2077:
    expect(before2212(() => simulate(start, d)).finance.roi).toBeCloseTo(0.2077, 3); // 19/12: 22,39% → 20,77% khi bật hiệu chỉnh R2 (ASSUMPTIONS 62)
  });
});

describe('Bảng CI Negotiate R2 trùng bảng R1 (CI cộng dồn qua 2 round) và model đọc đúng promotion', () => {
  const t0 = baselineInputs(d).sales.customers;
  const ciOf = (cu: string, t: Inputs['sales']['customers'][string]) => salesCiFromTable(cu, t, t0[cu], d.sales.contracts.find((k) => k.customer === cu)!.contractIndex, d);
  it('CI hợp đồng R2 theo bảng = số game R2 (±0,0002: gốc bảng R1 0,9443 vs màn hình 0,9442)', () => {
    for (const k of r2.sales.contracts) expect(Math.abs(ciOf(k.customer, start.sales.customers[k.customer])! - k.contractIndex), k.customer).toBeLessThanOrEqual(0.0002);
  });
  // Từ 12/12 (Antigravity R2 #2) gồm cả SL 75% / 80% (điểm 'serviceLevelLow', chỉ cho CI hợp đồng) — trước đó bỏ qua, web ra ước lượng
  it('mọi dòng đo 1 ô (SL 75–100%, shelf life, payment, promotion): ΔCI model = ΔCI game (±0,0003)', () => {
    let n = 0;
    for (const x of r2.sales.negotiate) {
      if (x.ci === null || x.delta === null) continue;
      const item = x.item.replace(/^\(thêm\) /, '');
      const t = { ...start.sales.customers[x.customer] };
      if (/^Service level \(%\)$/.test(item)) t.serviceLevel = Number(x.tried) / 100;
      else if (/^Shelf life \(%\)$/.test(item)) t.shelfLife = Number(x.tried) / 100;
      else if (/^Payment term/.test(item)) t.paymentTermWeeks = Number(x.tried);
      else if (/^Promotional pressure$/.test(item)) t.promotionalPressure = x.tried;
      else continue;
      const dm = ciOf(x.customer, t)! - ciOf(x.customer, start.sales.customers[x.customer])!;
      expect(Math.abs(dm - x.delta), `${x.customer} ${x.item} ${x.tried}`).toBeLessThanOrEqual(0.0003);
      n++;
    }
    expect(n).toBeGreaterThanOrEqual(96);
  });
  it('SL hứa 80% → CI theo bảng = số game (Super 0,3319); đường phạt / thưởng vẫn chỉ dùng 85–100% (neo R0 không đổi)', () => {
    const i = structuredClone(start);
    i.sales.customers.Super.serviceLevel = 0.8;
    const s = simulate(i, d).sales.customers.find((c) => c.customer === 'Super')!;
    expect(s.ciBasis).toBe('table');
    expect(s.contractIndex).toBeCloseTo(0.3319, 3);
    expect(simulate(i, d).finance.roi).toBeLessThan(simulate(start, d).finance.roi);
  });
  it('mô phỏng: Super promotion Light → None: CI +0,0105 [game], tính theo bảng (không rơi về ước lượng), luật phạt theo bảng vẫn dùng', () => {
    const i = structuredClone(start);
    i.sales.customers.Super.promotionalPressure = 'None';
    const a = simulate(start, d).sales.customers.find((c) => c.customer === 'Super')!;
    const b = simulate(i, d).sales.customers.find((c) => c.customer === 'Super')!;
    expect(b.contractIndex - a.contractIndex).toBeCloseTo(0.0105, 6);
    expect(b.ciBasis).toBe('table');
    expect(b.penaltyRule).toBe('table');
    expect(b.demand).toBeLessThan(a.demand); // bỏ khuyến mãi → bán ít hơn (hướng theo luật; độ lớn ước lượng)
  });
});

describe('Model so với Production interval tool của game (chỉ kiểm HƯỚNG; độ lớn ghi ở ASSUMPTIONS 46)', () => {
  const tot = (line: string) => { const r = simulate({ ...start, ops: { ...start.ops, bottlingLine: line } }, d).ops.line; return r.run + r.changeover; };
  it('thứ tự tổng giờ (chạy + changeover) của 4 dây chuyền giống tool: MultiFlex 1 > Swiss Fill 1 > Swiss Fill 2 > TopSpeed 1', () => {
    const m = ['MultiFlex 1', 'Swiss Fill 1', 'Swiss Fill 2', 'TopSpeed 1'].map(tot);
    for (let k = 0; k + 1 < m.length; k++) expect(m[k]).toBeGreaterThan(m[k + 1]);
  });
  it('Swiss Fill 2 cùng changeover với Swiss Fill 1 (cùng thời gian đổi trong bảng máy), chạy nhanh hơn đúng tỷ lệ tốc độ', () => {
    const a = simulate(start, d).ops.line, b = simulate({ ...start, ops: { ...start.ops, bottlingLine: 'Swiss Fill 2' } }, d).ops.line;
    expect(b.changeover).toBeCloseTo(a.changeover, 9);
    const s1 = d.ops.lines.find((l) => l.name === 'Swiss Fill 1')!.speedLph, s2 = d.ops.lines.find((l) => l.name === 'Swiss Fill 2')!.speedLph;
    const tool = (line: string) => r2.ops.lineTries.find((x) => x.line === line && x.shifts === 4 && x.smed && x.increaseSpeed && x.intervals === '4 | 15 | 6 | 8 | 15 | 10')!.runH;
    expect(tool('Swiss Fill 2') / tool('Swiss Fill 1')).toBeCloseTo(s1 / s2, 2);
  });
});

describe('Cảnh báo chéo phòng Round 2', () => {
  const base = baselineInputs(d);
  const baseRes = simulate(base, d);
  it('đổi dây chuyền → cảnh báo r2-line (không phí đổi, giờ, adherence, lương ca, investment)', () => {
    const i = { ...base, ops: { ...base.ops, bottlingLine: 'Swiss Fill 2' } };
    const w = crossWarnings(d, base, i, simulate(i, d), baseRes).find((x) => x.id === 'r2-line');
    expect(w?.detail).toMatch(/Không phí đổi/);
    expect(w?.roi.map((x) => x.label)).toContain('Investment: Machines');
  });
  // 11/12 (khuya): Forecast thành ô của web (src/model/forecast.ts) → cảnh báo nói forecast lệch nhu cầu model, kèm % gợi ý
  // (trước: "Forecasting chưa là ô của web", chỉ cảnh báo). Lời thay đổi có chủ đích, ý giữ nguyên: đổi promotion mà không
  // chỉnh forecast → game không tự chỉnh → cảnh báo + gợi ý % từng SKU (R2_Sales_ket_luan_thu).
  it('đổi promotion → cảnh báo r2-forecast (game không tự chỉnh forecast) kèm % gợi ý theo SKU', () => {
    const i = structuredClone(base);
    for (const c of Object.values(i.sales.customers)) c.promotionalPressure = 'Heavy';
    const w = crossWarnings(d, base, i, simulate(i, d), baseRes).find((x) => x.id === 'r2-forecast');
    expect(w?.title).toMatch(/^Forecast lệch nhu cầu/);
    expect(w?.detail).toMatch(/KHÔNG tự tăng forecast/);
    expect(w?.detail).toMatch(/Gợi ý \+5%/);
  });
});
