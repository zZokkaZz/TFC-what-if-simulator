// Phiếu nộp Round 3 (CEO chốt 25/12/2026): nút "Nạp phiếu nộp R3" trên web phải ra đúng bộ đã chấm và đúng chỉ số giá ghi trên phiếu.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { describe, expect, it } from 'vitest';
import plan from '../notes/R3_chot_nop.json';
import r3Raw from '../src/data/official/round3.json';
import r2q from '../src/data/official/round2_results.json';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { OfficialR3Data } from '../src/data/officialR3Types';
import { officialR3StartInputs, officialR3SubmitInputs } from '../src/model/officialR2';
import { simulate } from '../src/model/simulate';
import { build } from '../scripts/bo-cong-cu-r3';
import { d } from '../scripts/do-phuong-an-r3';
import { truocR3KQ } from './truoc2212';

const start = officialR3StartInputs(d, r3Raw as unknown as OfficialR3Data, r2q as unknown as OfficialR1Results);
const nop = officialR3SubmitInputs(d, start, plan);

describe('Phiếu nộp Round 3 trên web', () => {
  it('đủ 15 ô, không sửa vào bộ đang nhập', () => {
    expect(Object.keys(plan)).toHaveLength(15);
    expect(start.ops.shifts).toBe(4);
    expect(start.sales.customers.SAVE.vmi).toBe(false);
    expect(nop.ops.shifts).toBe(3);
    expect(nop.sales.customers.SAVE.vmi).toBe(true);
    expect(nop.sales.customerPriority).toEqual(['SAVE', 'Convi', 'Super']);
  });
  it('ROI bằng đúng bộ đã chấm (scripts/cham-r3.ts dùng build)', () => {
    const a = simulate(nop, d).finance, b = simulate(build(plan), d).finance;
    expect(a.roi).toBeCloseTo(b.roi, 10);
    // Số web lúc nộp (25/12); game thật ra 34,68%. Bản hiệu chỉnh 26/12: tests/hieu-chinh-r3kq.test.ts
    expect(truocR3KQ(() => simulate(nop, d)).finance.roi).toBeCloseTo(0.3625, 4);
    expect(truocR3KQ(() => simulate(start, d)).finance.roi).toBeCloseTo(0.2981, 4);
  });
  it('bốn chỉ số giá đúng như ghi trên phiếu', () => {
    const r = simulate(nop, d), ci = Object.fromEntries(r.sales.customers.map((c) => [c.customer, c.contractIndex]));
    expect(ci.Super).toBeCloseTo(1.0852, 3);
    expect(ci.Convi).toBeCloseTo(1.0582, 3);
    expect(ci.SAVE).toBeCloseTo(0.9753, 3);
    const orange = r.purchasing.components.find((c) => c.key === 'Orange')!;
    expect(orange.contractIndex).toBeCloseTo(0.9171, 4);
  });
  it('phiếu chữ và phiếu máy đọc cùng một bộ', () => {
    const rows = readFileSync('notes/R3_phieu_nop.md', 'utf8').split('\n').filter((l) => /^\| (Operations|Supply Chain|Sales|Purchasing) \|/.test(l));
    expect(rows).toHaveLength(15);
    const so = (re: RegExp) => { const l = rows.find((x) => re.test(x))!; return l.split('|')[4].match(/\*\*(.+?)\*\*/)![1]; };
    expect(Number(so(/Number of shifts/))).toBe(plan['ops.shifts']);
    expect(so(/Outsource/)).toBe(plan['ops.outsourceFg']);
    expect(Number(so(/Orange 1 liter: safety/))).toBe(plan['sc.products.Orange 1L.safetyStockWeeks']);
    expect(Number(so(/Orange\/Mango 1 liter: safety/))).toBe(plan['sc.products.Mango 1L.safetyStockWeeks']);
    expect(Number(so(/Orange\/Mango 1 liter: production/))).toBe(plan['sc.products.Mango 1L.productionIntervalDays']);
    expect(Number(so(/Orange PET: safety/))).toBe(plan['sc.products.Orange PET.safetyStockWeeks']);
    expect(Number(so(/C-power PET: safety/))).toBe(plan['sc.products.C-power PET.safetyStockWeeks']);
    expect(Number(so(/C-power PET: production/))).toBe(plan['sc.products.C-power PET.productionIntervalDays']);
    expect(so(/Super > Shelf/)).toBe(`${plan['sales.customers.Super.shelfLife'] * 100}%`);
    expect(so(/Convi > Service/)).toBe(`${plan['sales.customers.Convi.serviceLevel'] * 100}%`);
    expect(so(/Convi > Promotion/)).toBe(plan['sales.customers.Convi.promotionHorizon']);
    expect(so(/SAVE > Shelf/)).toBe(`${plan['sales.customers.SAVE.shelfLife'] * 100}%`);
    expect(so(/SAVE > Collaboration/)).toBe('bật');
    expect(so(/Shortage rule/)).toBe('Customer priority: SAVE 1, Convi 2, Super 3');
    expect(so(/Squeeze/)).toBe(`${plan['purchasing.agreedReliability.Orange'] * 100}%`);
  });
  it('gõ sai tên ô thì báo lỗi, không lặng lẽ bỏ qua', () => {
    expect(() => officialR3SubmitInputs(d, start, { 'sc.products.Orange 1L.safetyStock': 2 })).toThrow(/không có ô/);
  });
});

describe('KPI ghi trên phiếu nộp Round 3', () => {
  const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
  const wb = XLSX.readFile('data/official/TFC_Official_R3.xlsx');
  const TAB = { Purchasing: 'R3_Pur_kpi', Operations: 'R3_Ops_kpi', Sales: 'R3_Sales_kpi', 'Supply Chain': 'R3_SC_kpi' } as const;
  type Dept = keyof typeof TAB;
  const game = (p: Dept) => {
    const t = XLSX.utils.sheet_to_json<(string | number | null)[]>(wb.Sheets[TAB[p]], { header: 1, raw: true, defval: null });
    const h = t.findIndex((r) => r[0] === 'KPI'), col = t[h].indexOf('Round 2');
    return t.slice(h + 1).filter((r) => r[1] === '✓' || r[1] === '✗').map((r) => ({ ten: String(r[0]), tick: r[1] === '✓', r2: r[col] as number | null }));
  };
  const md = readFileSync('notes/R3_phieu_nop.md', 'utf8').split('\n');
  const dau = md.findIndex((l) => l.startsWith('| KPI cần tick'));
  const bang = md.slice(dau + 2, md.findIndex((l, i) => i > dau && !l.startsWith('|'))).map((l) => l.split('|').slice(1, -1).map((x) => x.trim()));

  it.each(Object.keys(TAB) as Dept[])('%s: đúng 3 KPI cộng ROI, tên có thật trong game, số Round 2 chép đúng', (p) => {
    const g = game(p), chon = bang.filter((r) => r[1] === p);
    expect(chon).toHaveLength(3);
    expect(g.find((k) => k.ten === 'ROI (%)')!.tick).toBe(true);
    for (const [ten, , so] of chon) {
      const k = g.find((x) => x.ten === ten);
      expect(k, ten).toBeTruthy();
      if (!k!.tick) continue; // KPI mới tick: game chưa hiện số
      const v = Number(so.replace(/[€%.]/g, '').replace(',', '.'));
      if (so.startsWith('€')) expect(v).toBe(Math.round(k!.r2!));
      else expect(v).toBeCloseTo(k!.r2! * 100, 1);
    }
  });
  it('so với đang tick chỉ đổi một KPI: bỏ Breakdown capacity loss, thêm Capacity loss production', () => {
    const cu = (Object.keys(TAB) as Dept[]).flatMap((p) => game(p).filter((k) => k.tick && k.ten !== 'ROI (%)').map((k) => `${p}: ${k.ten}`));
    const moi = bang.map((r) => `${r[1]}: ${r[0]}`);
    expect(cu.filter((x) => !moi.includes(x))).toEqual(['Operations: Breakdown capacity loss']);
    expect(moi.filter((x) => !cu.includes(x))).toEqual(['Operations: Capacity loss production']);
  });
  it('mọi KPI trên phiếu đều đã từng hiện số trong game (Breakdown capacity loss thì không)', () => {
    const co = new Set<string>();
    for (const [file, tab] of [['data/official/TFC_Official_R1_KQ.xlsx', 'R1_KPI'], ['data/official/TFC_Official_R2_KQ.xlsx', 'R2_KPI']] as const) {
      const t = XLSX.utils.sheet_to_json<(string | number | null)[]>(XLSX.readFile(file).Sheets[tab], { header: 1, raw: true, defval: null });
      const h = t.findIndex((r) => String(r[1]).startsWith('KPI')), n = t[h].filter((x) => x !== null).length;
      for (const r of t.slice(h + 1)) {
        if (!(String(r[0]) in TAB)) continue;
        const so = r.slice(2, n), dai = so.slice(-2);
        if (so.slice(0, -2).some((x) => typeof x === 'number' && x !== 0) && dai.every((x) => typeof x === 'number')) co.add(`${r[0]}: ${r[1]}`);
      }
    }
    expect(co.has('Operations: Breakdown capacity loss')).toBe(false);
    for (const r of bang) expect(co.has(`${r[1]}: ${r[0]}`), `${r[1]}: ${r[0]}`).toBe(true);
  });
});
