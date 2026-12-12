// Round 2 chính thức: category management (Sales > cat.mgmt). Đọc thẳng R2_Sales_catmgmt + R2_Sales_catmgmt_thu.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import off from '../src/data/official/round0.json';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { officialR2StartInputs } from '../src/model/officialR2';
import { catMgmtCells, demandBySku } from '../src/model/sales';
import { crossWarnings } from '../src/model/warnings';
import { merge } from '../src/sync/sanitize';
import { validateDept } from '../src/sync/limits';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const wb = XLSX.readFile('data/official/TFC_Official_R2.xlsx');
type Cell = string | number | boolean | null;
const rows = (n: string) => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[n], { header: 1, raw: true, defval: null, blankrows: false });
const d = off as unknown as Round0Data;
const start = officialR2StartInputs(d, r2j as unknown as OfficialR2Data, r1j as unknown as OfficialR1Results);
const NAME: Record<string, SkuKey> = {
  'Fressie Orange 1 liter': 'Orange 1L', 'Fressie Orange/Mango 1 liter': 'Mango 1L', 'Fressie Orange/Mango+C 1L': 'C-power 1L',
  'Fressie Orange PET': 'Orange PET', 'Fressie Orange/C-power PET': 'C-power PET', 'Fressie Orange/Mango PET': 'Mango PET',
};
const drop = (cells: string[]) => { const x = structuredClone(start); x.sales.catMgmtOff = cells; return x; };
const finite = (o: unknown): boolean => typeof o === 'number' ? Number.isFinite(o) : o && typeof o === 'object' ? Object.values(o).every(finite) : true;
const base = simulate(start, d);

describe('Ô cat.mgmt = R2_Sales_catmgmt', () => {
  it('15 ô mở (Convi × 3 SKU 1L khóa), gốc tick hết', () => {
    const r = rows('R2_Sales_catmgmt');
    const h = r.findIndex((x) => x[0] === 'SKU');
    const cust = (r[h].slice(1, 4) as string[]);
    const open: string[] = [];
    for (const x of r.slice(h + 1)) {
      const sku = NAME[String(x[0])];
      if (!sku) continue;
      cust.forEach((c, j) => { if (x[j + 1] === true || x[j + 1] === 'True') open.push(`${c}|${sku}`); });
    }
    expect(catMgmtCells(d).map((c) => `${c.customer}|${c.sku}`).sort()).toEqual(open.sort());
    expect(open).toHaveLength(15);
    expect(baselineInputs(d).sales.catMgmtOff).toEqual([]);
  });
});

describe('Bỏ 1 ô khách × SKU', () => {
  it('nhu cầu SKU giảm đúng phần của khách; doanh thu khách giảm; không NaN', () => {
    const x = drop(['Super|Mango 1L']);
    const row = (c: string) => d.sales.customerProduct.find((r) => r.customer === c && r.sku === 'Mango 1L')!.demandPerWeek;
    const share = row('Super') / (row('Super') + row('SAVE'));
    expect(demandBySku(d, x)['Mango 1L'] / demandBySku(d, start)['Mango 1L']).toBeCloseTo(1 - share, 9);
    const r = simulate(x, d);
    expect(r.sales.customers.find((c) => c.customer === 'Super')!.contracted).toBeLessThan(base.sales.customers.find((c) => c.customer === 'Super')!.contracted);
    expect(r.sales.customers.find((c) => c.customer === 'SAVE')!.contracted).toBeCloseTo(base.sales.customers.find((c) => c.customer === 'SAVE')!.contracted, 6);
    expect(finite(r.finance) && finite(r.ops.line) && finite(r.sc.products)).toBe(true);
  });
  it('gợi ý hạ forecast = "% forecast phải tự giảm" của đội (R2_Sales_catmgmt_thu)', () => {
    let n = 0;
    for (const x of rows('R2_Sales_catmgmt_thu')) {
      if (x[0] !== 'Bỏ 1 ô') continue;
      const [name, cust] = String(x[1]).split(' × ');
      const sku = NAME[name];
      const r = simulate(drop([`${cust}|${sku}`]), d);
      expect(r.forecast.products.find((p) => p.sku === sku)!.suggestPct).toBeCloseTo(Number(x[3]), 2);
      n++;
    }
    expect(n).toBe(15);
  });
});

describe('Bỏ hẳn 1 SKU: giờ dây chuyền giảm ≈ tool game', () => {
  const t = rows('R2_Sales_catmgmt_thu');
  const g = t.find((x) => x[0] === 'GỐC')!;
  it.each(Object.entries(NAME))('%s', (name, sku) => {
    const x = t.find((r) => r[0] === 'Bỏ hẳn 1 SKU' && r[1] === name)!;
    const r = simulate(drop(['Super', 'Convi', 'SAVE'].map((c) => `${c}|${sku}`)), d);
    const p = r.opsRaw.production.find((q) => q.sku === sku)!;
    expect(p.batchesPerWeek).toBe(0);
    expect(r.sc.products.find((q) => q.sku === sku)!.stockValue).toBe(0);
    expect(finite(r.finance) && finite(r.sc.products)).toBe(true);
    // Δ giờ chạy model vs tool (cột Run time): cùng dấu, lệch ≤ 15% hoặc ≤ 1 giờ
    const dTool = Number(x[5]) - Number(g[5]);
    const dModel = r.opsRaw.line.run - base.opsRaw.line.run;
    expect(Math.abs(dModel - dTool)).toBeLessThanOrEqual(Math.max(1, 0.15 * Math.abs(dTool)));
    // Forecast SKU đã bỏ không kéo NL (dòng SKU biến mất)
    const y = drop(['Super', 'Convi', 'SAVE'].map((c) => `${c}|${sku}`)); y.sales.forecastPct[sku] = -1;
    expect(simulate(y, d).finance.roi).toBeCloseTo(r.finance.roi, 9);
  });
  it('bỏ mọi SKU có Vitamin C → cảnh báo hợp đồng NCC vẫn còn', () => {
    const x = drop(['Super|C-power 1L', 'SAVE|C-power 1L', 'Super|C-power PET', 'Convi|C-power PET', 'SAVE|C-power PET']);
    const r = simulate(x, d);
    const w = crossWarnings(d, start, x, r, base).find((y) => y.id === 'r2-catmgmt')!;
    expect(w.detail).toMatch(/Vitamin C/);
    expect(w.detail).toMatch(/Terminate/);
  });
});

describe('Đồng bộ', () => {
  it('merge giữ danh sách; validateDept chặn ô lạ', () => {
    const x = drop(['Super|Mango 1L']);
    expect(merge(baselineInputs(d).sales, JSON.parse(JSON.stringify(x.sales))).catMgmtOff).toEqual(['Super|Mango 1L']);
    expect(validateDept('sales', x.sales)).toEqual([]);
    expect(validateDept('sales', { ...x.sales, catMgmtOff: ['Ai đó|Mango 1L'] }).length).toBeGreaterThan(0);
  });
});
