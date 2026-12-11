// Kết quả thật Round 1 VÒNG CHÍNH THỨC: src/data/official/round1_results.json phải = file data/official/TFC_Official_R1_KQ.xlsx.
// Đọc thẳng Excel theo tiêu đề / nhãn (không qua script build) rồi so từng ô — LUẬT SỐ 1: số game chép nguyên, không làm tròn.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import gj from '../src/data/official/round1_results.json';
import type { OfficialR1Results } from '../src/data/officialR1Types';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const g = gj as unknown as OfficialR1Results;
const wb = XLSX.readFile('data/official/TFC_Official_R1_KQ.xlsx');
type Cell = string | number | boolean | null;
const rows = (name: string): Cell[][] => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[name], { header: 1, raw: true, defval: null, blankrows: false });
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;

describe('R1_Finance: mọi dòng JSON = cột round "1" và "0" của file', () => {
  const r = rows('R1_Finance');
  const h = r.findIndex((x) => str(x[0]) === 'Round (Finance report)');
  const cols = r[h].map(str);
  const c1 = cols.indexOf('1'), c0 = cols.indexOf('0');
  const body = r.slice(h + 1).filter((x) => str(x[0]) !== '');
  it('tìm thấy bảng và 2 cột round', () => {
    expect(h).toBeGreaterThanOrEqual(0);
    expect(c1).toBeGreaterThan(0);
    expect(c0).toBeGreaterThan(0);
  });
  it('cùng số dòng, cùng nhãn, cùng số (không làm tròn)', () => {
    expect(g.finance.length).toBe(body.length);
    g.finance.forEach((row, k) => {
      expect(row.label).toBe(str(body[k][0]));
      expect(row.r1).toBe(body[k][c1]);
      expect(row.r0).toBe(body[k][c0]);
    });
  });
  it('ROI 22,53%, Operating profit 814.120, Investment 3.613.122; ROI = OP ÷ Investment (làm tròn 4 chữ số)', () => {
    const v = (l: string) => g.finance.find((x) => x.label === l)!.r1;
    expect(v('ROI')).toBe(0.2253);
    expect(v('Operating profit')).toBe(814120);
    expect(v('Investment')).toBe(3613122);
    expect(Math.round((v('Operating profit') / v('Investment')) * 1e4) / 1e4).toBe(v('ROI'));
  });
});

describe('R1_Ranking: ROI đội mình', () => {
  it('= ROI tab Finance', () => {
    expect(g.ranking.roi).toBe(g.finance.find((x) => x.label === 'ROI')!.r1);
  });
});

describe('Quyết định trong file kết quả = bộ quyết định đã nộp (notes/round1_official_patch.json)', () => {
  it('Supply Chain: SS / lot size NL, interval / SS TP (ô không có trong patch = giữ R0)', () => {
    for (const [c, v] of Object.entries<any>(patch.sc.components)) {
      expect(g.decisions.sc.components[c as keyof typeof g.decisions.sc.components].safetyStockWeeks, c).toBe(v.safetyStockWeeks);
      expect(g.decisions.sc.components[c as keyof typeof g.decisions.sc.components].lotSizeWeeks, c).toBe(v.lotSizeWeeks);
    }
    for (const [s, v] of Object.entries<any>(patch.sc.products)) {
      const gs = g.decisions.sc.products[s as keyof typeof g.decisions.sc.products];
      if (v.safetyStockWeeks !== undefined) expect(gs.safetyStockWeeks, s).toBe(v.safetyStockWeeks);
      if (v.productionIntervalDays !== undefined) expect(gs.productionIntervalDays, s).toBe(v.productionIntervalDays);
    }
  });
  it('Operations: kho NL / TP, số ca, SMED, speed', () => {
    const o = g.decisions.ops as Record<string, unknown>;
    expect(o['Raw materials warehouse: Number of pallet locations']).toBe(patch.ops.rmPalletLocations);
    expect(o['Raw materials warehouse: Number of permanent employees (FTE)']).toBe(patch.ops.rmFte);
    expect(o['Raw materials warehouse: Intake time (days)']).toBe(patch.ops.intakeDays);
    expect(o['Line settings: Number of shifts']).toBe(patch.ops.shifts);
    expect(o['Line settings: SMED action']).toBe(patch.ops.smed);
    expect(o['Line settings: Increase speed']).toBe(patch.ops.increaseSpeed);
    expect(o['Finished goods warehouse: Number of pallet locations']).toBe(patch.ops.fgPalletLocations);
    expect(o['Finished goods warehouse: Number of permanent employees (FTE)']).toBe(patch.ops.fgFte);
  });
  it('Purchasing: NCC đổi (PET, Orange, Vitamin C) và agreed reliability 5 NL', () => {
    for (const [c, s] of Object.entries<string>(patch.purchasing.suppliers)) expect((g.decisions.purchasing as any)[c].Supplier, c).toBe(s);
    for (const [c, t] of Object.entries<any>(patch.purchasing.terms)) expect((g.decisions.purchasing as any)[c]['Agreed delivery reliability (%)'], c).toBe(t.agreedReliability);
  });
  it('Sales: SL hứa 92%, shelf life 68%, payment term 1 tuần cả 3 khách', () => {
    for (const [cu, t] of Object.entries<any>(patch.sales.customers)) {
      const s = (g.decisions.sales as any)[cu];
      expect(s['Service level (%)'] / 100, cu).toBeCloseTo(t.serviceLevel, 12);
      expect(s['Shelf life (%)'] / 100, cu).toBeCloseTo(t.shelfLife, 12);
      expect(s['Payment term (weeks)'], cu).toBe(t.paymentTermWeeks);
    }
  });
});

describe('KPI R1 (tab R1_KPI)', () => {
  it('chỉ có KPI của 4 phòng, không lẫn bảng "toàn danh sách" True/False (Antigravity 11/12: 70 dòng rác)', () => {
    const k16 = (gj as unknown as OfficialR1Results).kpis;
    expect(k16.length).toBe(16);
    expect(k16.every((k) => ['Purchasing', 'Operations', 'Sales', 'Supply Chain'].includes(k.department))).toBe(true);
    expect(k16.every((k) => k.kpi !== 'True' && k.kpi !== 'False')).toBe(true);
  });
});
