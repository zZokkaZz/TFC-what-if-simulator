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
import { before2212, before2412, duMeTheoLich, mocCu, truocDemMe, truocHanDung, truocLuat, truocR3KQ } from './truoc2212';
import { baselineInputs, simulate } from '../src/model/simulate';
import { officialR2StartInputs } from '../src/model/officialR2';
import { lineSettings, mixerNames, primaryLinePatch, primaryMixerPatch } from '../src/model/machines';
import { merge } from '../src/sync/sanitize';
import { validateDept } from '../src/sync/limits';
import { changedPaths, describePath } from '../src/ui/trace';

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
    // 22,39% → 22,40% (13/12: Energy theo giờ run, Water theo số lô — game R1 22,53%)
    expect(Math.abs(simulate(start, d).finance.roi - 0.2253)).toBeLessThan(0.01); // 26/12: hiệu chỉnh theo Round 1–3 (ASSUMPTIONS 71–77; game R1 22,53%); bản trước vẫn:
    expect(truocR3KQ(() => simulate(start, d)).finance.roi).toBeCloseTo(0.21751, 4); // 25/12: hạn dùng đo theo độ dày đệm (ASSUMPTIONS 70); bản trước vẫn:
    expect(truocHanDung(() => simulate(start, d)).finance.roi).toBeCloseTo(0.21649, 4); // 24/12 tối: đạt kế hoạch chỉ theo giờ làm thêm, mốc Round 2 = forecast đã nộp (ASSUMPTIONS 69.12; game R1 22,53%); bản trước vẫn:
    expect(truocLuat(() => simulate(start, mocCu(d))).finance.roi).toBeCloseTo(0.22012, 4); // 24/12 chiều: đếm mẻ trộn theo cỡ lô dao động (ASSUMPTIONS 69); trước nữa vẫn:
    expect(truocDemMe(() => simulate(start, mocCu(d))).finance.roi).toBeCloseTo(0.22006, 4); // 24/12 sáng (ASSUMPTIONS 68); trước nữa vẫn:
    expect(before2412(() => simulate(start, d)).finance.roi).toBeCloseTo(0.21375, 4); // 22/12 (ASSUMPTIONS 63); trước nữa vẫn 0,2077:
    expect(before2212(() => simulate(start, d)).finance.roi).toBeCloseTo(0.2077, 4); // 19/12: 0,2240 → 0,2077 khi bật hiệu chỉnh R2 (ASSUMPTIONS 62)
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
    const r = duMeTheoLich(() => simulate(split(start, a, b, PET), d)).opsRaw; // tool đếm đủ mẻ theo lịch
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

// Antigravity R2 #11 (12/12): đổi máy chính sang máy đang là máy thêm → trước đây extraLines / extraMixers giữ bản ghi ma.
describe('Đổi máy chính sang máy đang là máy thêm: không để bản ghi ma', () => {
  it('dây chuyền: MultiFlex 1 (thêm, 3 PET) lên làm máy chính → bỏ khỏi extraLines, giữ số ca của nó, ô gán SKU sạch', () => {
    const x = split(start, 'Swiss Fill 1', 'MultiFlex 1', PET, 3);
    const o = { ...x.ops, ...primaryLinePatch(x.ops, 'MultiFlex 1') };
    expect(o.bottlingLine).toBe('MultiFlex 1');
    expect(o.extraLines).toEqual([]);
    expect(o.shifts).toBe(3);
    expect(Object.values(o.skuLine ?? {}).every((v) => v === 'MultiFlex 1')).toBe(true);
    expect(lineSettings(o, d).map((l) => l.name)).toEqual(['MultiFlex 1']);
    // đổi máy chính về lại Swiss Fill 1: MultiFlex 1 KHÔNG "sống lại"
    const back = { ...o, ...primaryLinePatch(o, 'Swiss Fill 1') };
    expect(lineSettings(back, d).map((l) => l.name)).toEqual(['Swiss Fill 1']);
    expect(validateDept('ops', back)).toEqual([]);
  });
  it('máy trộn: máy thêm lên làm máy chính → bỏ khỏi extraMixers; máy không phải máy thêm → chỉ đổi tên', () => {
    const extra = d.ops.mixers.find((m) => m.name !== start.ops.mixer)!.name;
    const x = structuredClone(start); x.ops.extraMixers = [extra]; x.ops.skuMixer = Object.fromEntries(PET.map((s) => [s, extra]));
    const o = { ...x.ops, ...primaryMixerPatch(x.ops, extra) };
    expect(o.mixer).toBe(extra);
    expect(o.extraMixers).toEqual([]);
    expect(mixerNames(o, d)).toEqual([extra]);
    expect(primaryMixerPatch(start.ops, extra)).toEqual({ mixer: extra });
    expect(primaryLinePatch(start.ops, 'MultiFlex 1')).toEqual({ bottlingLine: 'MultiFlex 1' });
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

// Antigravity R2 #16 (12/12): changedPaths chỉ duyệt khóa của bản hiện tại → xóa khóa (bỏ máy thêm, bỏ NCC phụ…) không được ghi nhận.
describe('Truy vết đổi ô: thấy cả khóa bị XÓA so với baseline; nhãn tiếng Việt', () => {
  it('baseline có máy thêm + NCC phụ + cat.mgmt + forecast; bản hiện tại xóa hết → đủ đường dẫn bị xóa', () => {
    const rich = split(start, 'Swiss Fill 1', 'MultiFlex 1', PET, 3);
    rich.ops.extraMixers = ['FMM 4000']; rich.ops.skuMixer = { 'Orange PET': 'FMM 4000' };
    rich.purchasing.secondary = { 'Vitamin C': 'Caro' };
    rich.sales.catMgmtOff = ['Super|Mango PET'];
    const ch = changedPaths(rich, start);
    for (const p of ['ops.extraLines.0.name', 'ops.extraLines.0.shifts', 'ops.extraMixers.0', 'ops.skuMixer.Orange PET', 'purchasing.secondary.Vitamin C', 'sales.catMgmtOff.0'])
      expect(ch, p).toContain(p);
    for (const s of PET) expect(ch).toContain(`ops.skuLine.${s}`);
    expect(changedPaths(start, start)).toEqual([]);
  });
  it('describePath: forecast có tên SKU; trường dây chuyền thêm bằng tiếng Việt', () => {
    expect(describePath('sales.forecastPct.Orange 1L')).toEqual({ dept: 'Sales', label: 'forecast (Orange 1L)' });
    expect(describePath('ops.extraLines.0.shifts')).toEqual({ dept: 'Ops', label: 'dây chuyền thêm (thứ 2, số ca)' });
    expect(describePath('ops.extraLines.1.increaseSpeed')).toEqual({ dept: 'Ops', label: 'dây chuyền thêm (thứ 3, increase speed)' });
  });
});
