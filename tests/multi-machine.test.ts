// Round 2 chính thức: nhiều dây chuyền / máy trộn + gán SKU (src/model/machines.ts, ops.ts).
// (1) Không thêm máy → đúng số cũ (baseline = sheet). (2) Giờ từng dây chuyền so với Production interval tool của game
// (R2_Ops_day_chuyen_thu, đọc thẳng Excel). (3) Chi phí, investment theo luật game cho từng máy. (4) Đồng bộ: sanitize, limits.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import off from '../src/data/official/round0.json';
import trial from '../src/data/round0.json';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Inputs } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { officialR2StartInputs } from '../src/model/officialR2';
import { lineSettings, mixerNames } from '../src/model/machines';
import { merge } from '../src/sync/sanitize';
import { validateDept } from '../src/sync/limits';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const wb = XLSX.readFile('data/official/TFC_Official_R2.xlsx');
const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(wb.Sheets.R2_Ops_day_chuyen_thu, { header: 1, raw: true, defval: null, blankrows: false });
const d = off as unknown as Round0Data;
const start = officialR2StartInputs(d, r2j as unknown as OfficialR2Data, r1j as unknown as OfficialR1Results);
const L1: SkuKey[] = ['Orange 1L', 'Mango 1L', 'C-power 1L'];
const PET: SkuKey[] = ['Orange PET', 'C-power PET', 'Mango PET'];
const split = (i: Inputs, primary: string, extra: string, skus: SkuKey[], shifts = 4) => {
  const x = structuredClone(i);
  x.ops.bottlingLine = primary;
  x.ops.extraLines = [{ name: extra, shifts, smed: true, increaseSpeed: true }];
  x.ops.skuLine = Object.fromEntries(skus.map((k) => [k, extra]));
  return x;
};
/** Dòng tool: [run, formula, size] của kịch bản + dây chuyền */
const tool = (scenario: RegExp, line: string) => {
  const h = rows.findIndex((r) => r[0] === 'Kịch bản');
  const c = (re: RegExp) => rows[h].findIndex((x) => re.test(String(x ?? '')));
  const r = rows.find((x) => scenario.test(String(x[0])) && x[1] === line)!;
  return { run: Number(r[c(/^Run time/)]), formula: Number(r[c(/^Formula changeover/)]), size: Number(r[c(/^Size changeover/)]) };
};

describe('Không thêm máy → giữ đúng số cũ', () => {
  it('baseline và bộ R2: 1 dây chuyền, 1 máy trộn, tổng = dây chuyền đó', () => {
    for (const [data, inp] of [[d, baselineInputs(d)], [d, start], [trial as unknown as Round0Data, baselineInputs(trial as unknown as Round0Data)]] as const) {
      const r = simulate(inp, data).opsRaw;
      expect(r.lines).toHaveLength(1);
      expect(r.mixers).toHaveLength(1);
      expect(r.lines[0].run).toBeCloseTo(r.line.run, 9);
      expect(r.lines[0].capacityAdherence).toBeCloseTo(r.line.capacityAdherence, 12);
      expect(r.production.every((p) => p.line === inp.ops.bottlingLine && p.mixer === inp.ops.mixer)).toBe(true);
    }
    expect(simulate(start, d).finance.roi).toBeCloseTo(0.2239, 4);
    expect(simulate(baselineInputs(d), d).finance.roi).toBeCloseTo(-0.2414, 4);
  });
  it('gán SKU sang máy không chọn / tên lạ → về máy chính (model không vỡ)', () => {
    const x = structuredClone(start);
    x.ops.skuLine = { 'Orange 1L': 'TopSpeed 1' };
    x.ops.extraLines = [{ name: 'Không có', shifts: 2, smed: false, increaseSpeed: false }];
    expect(lineSettings(x.ops, d)).toHaveLength(1);
    expect(simulate(x, d).finance.roi).toBeCloseTo(simulate(start, d).finance.roi, 12);
  });
});

describe('Giờ từng dây chuyền ≈ Production interval tool (R2_Ops_day_chuyen_thu)', () => {
  it.each([
    [/^Chia 5/, 'Swiss Fill 1', 'MultiFlex 1'],
    [/^Chia 7/, 'Swiss Fill 1', 'Swiss Fill 2'],
    [/^Chia 1:/, 'Swiss Fill 1', 'TopSpeed 1'],
  ])('%s: 1L trên %s, PET trên %s', (sc, a, b) => {
    const r = simulate(split(start, a, b, PET), d).opsRaw;
    for (const [name, skus] of [[a, L1], [b, PET]] as const) {
      const t = tool(sc, name), l = r.lines.find((x) => x.name === name)!;
      expect(l.skus.sort()).toEqual([...skus].sort());
      // Model = tool + giờ start-up loss + bù hàng hủy (≈ +4%, cùng mức khi 1 dây chuyền — notes/R2_official_doc_file.md mục 6)
      expect(l.run / t.run).toBeGreaterThan(0.98);
      expect(l.run / t.run).toBeLessThan(1.08);
      expect(t.size).toBe(0); // tool: chia 1L / PET → hết size changeover
      expect(Math.abs(l.changeover - t.formula)).toBeLessThan(0.5);
    }
  });
});

describe('Chi phí và investment theo từng máy (luật game)', () => {
  const r0 = simulate(start, d);
  const cost = (r: ReturnType<typeof simulate>, id: string) => r.ops.costs.find((c) => c.id === id)!.value;
  it('thêm MultiFlex 1 (2 ca, không SKU): phí năm ÷ 2 + 4 người × 2 ca × €20.000, investment + €100.000, PM +1 giờ', () => {
    const x = structuredClone(start);
    x.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 2, smed: false, increaseSpeed: false }];
    const r = simulate(x, d);
    expect(cost(r, 'lineFixed') - cost(r0, 'lineFixed')).toBeCloseTo(50_000 / 2, 6);
    expect(cost(r, 'linePerm') - cost(r0, 'linePerm')).toBeCloseTo(4 * 2 * 20_000, 6);
    expect(r.ops.machinesInvestment - r0.ops.machinesInvestment).toBe(100_000);
    expect(r.opsRaw.lines[1].skus).toEqual([]);
    expect(r.opsRaw.lines[1].maintenance).toBe(1); // A little: 1 giờ / tuần / dây chuyền
    expect(r.finance.roi).toBeLessThan(r0.finance.roi);
  });
  it('SMED / speed tính cho từng dây chuyền; training €400 × operator mọi dây chuyền', () => {
    const x = split(start, 'Swiss Fill 1', 'MultiFlex 1', PET, 2);
    const r = simulate(x, d);
    expect(cost(r, 'smed')).toBeCloseTo(2 * 10_000, 6);
    expect(cost(r, 'speed')).toBeCloseTo(2 * 15_000, 6);
    expect(cost(r, 'training')).toBeCloseTo(400 * (5 * 4 + 4 * 2), 6);
  });
  it('máy trộn thêm FMM 4000 cho PET: phí năm ÷ 2 + investment, SKU đi đúng máy', () => {
    const x = structuredClone(start);
    x.ops.extraMixers = ['FMM 4000'];
    x.ops.skuMixer = Object.fromEntries(PET.map((k) => [k, 'FMM 4000']));
    const r = simulate(x, d);
    expect(mixerNames(x.ops, d)).toEqual(['Fruitmix MQ', 'FMM 4000']);
    expect(cost(r, 'mixerFixed') - cost(r0, 'mixerFixed')).toBeCloseTo(30_000 / 2, 6);
    expect(r.ops.machinesInvestment - r0.ops.machinesInvestment).toBe(100_000);
    expect(r.opsRaw.mixers[1].skus.sort()).toEqual([...PET].sort());
    expect(r.opsRaw.production.filter((p) => PET.includes(p.sku)).every((p) => p.mixerLotL <= 4200 + 1e-9)).toBe(true);
  });
  it('dây chuyền quá tải (6 SKU lên MultiFlex 1) → thuê ngoài, ROI sập; chia ra thì không', () => {
    const x = structuredClone(start); x.ops.bottlingLine = 'MultiFlex 1';
    expect(simulate(x, d).opsRaw.line.outsourced).toBeGreaterThan(10);
    expect(simulate(split(start, 'Swiss Fill 1', 'MultiFlex 1', PET), d).opsRaw.line.outsourced).toBeLessThan(0.1);
  });
});

describe('Đồng bộ nhóm: giữ ô máy thêm khi tải lại; kiểm tra trước khi ghi', () => {
  it('merge giữ extraLines / skuLine, bản cũ không có ô → rỗng', () => {
    const x = split(start, 'Swiss Fill 1', 'MultiFlex 1', PET);
    const m = merge(baselineInputs(d).ops, JSON.parse(JSON.stringify(x.ops)));
    expect(m.extraLines).toEqual(x.ops.extraLines);
    expect(m.skuLine).toEqual(x.ops.skuLine);
    const { extraLines: _a, skuLine: _b, ...old } = x.ops;
    expect(merge(baselineInputs(d).ops, old).extraLines).toEqual([]);
  });
  it('validateDept: hợp lệ; 3 dây chuyền thêm / số ca 6 / SKU lạ bị chặn', () => {
    expect(validateDept('ops', split(start, 'Swiss Fill 1', 'MultiFlex 1', PET).ops)).toEqual([]);
    const l = { name: 'TopSpeed 1', shifts: 2, smed: false, increaseSpeed: false };
    expect(validateDept('ops', { ...start.ops, extraLines: [l, l, l] }).length).toBeGreaterThan(0);
    expect(validateDept('ops', { ...start.ops, extraLines: [{ ...l, shifts: 6 }] }).length).toBeGreaterThan(0);
    expect(validateDept('ops', { ...start.ops, skuLine: { 'Apple 1L': 'TopSpeed 1' } }).length).toBeGreaterThan(0);
  });
});
