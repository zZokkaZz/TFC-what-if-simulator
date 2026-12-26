// Kết quả thật Round 3 VÒNG CHÍNH THỨC (đội nộp bộ 15 ô): src/data/official/round3_results.json phải = data/official/TFC_Official_R3_KQ.xlsx.
// Đọc thẳng Excel theo tiêu đề / nhãn (không qua script build) rồi so từng ô — LUẬT SỐ 1: số game chép nguyên, không làm tròn.
// Thêm: decision log trong file = bộ đang nhập + 15 ô của notes/R3_chot_nop.json; cột Round 2 của file này = kết quả Round 2 đã lưu.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import gj from '../src/data/official/round3_results.json';
import r2j from '../src/data/official/round2_results.json';
import type { ComponentKey, SkuKey } from '../src/data/types';
import type { OfficialR3Results } from '../src/data/officialR3ResultsTypes';
import type { OfficialR2Results } from '../src/data/officialR2ResultsTypes';
import { build } from '../scripts/bo-cong-cu-r3';
import { START } from '../scripts/do-phuong-an-r3';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const wb = XLSX.readFile('data/official/TFC_Official_R3_KQ.xlsx');
type Cell = string | number | boolean | null;
const rows = (name: string): Cell[][] => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[name], { header: 1, raw: true, defval: null, blankrows: true });
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const g = gj as unknown as OfficialR3Results, r2 = r2j as unknown as OfficialR2Results;
const SKU_NAME: Record<SkuKey, string> = {
  'Orange 1L': 'Fressie Orange 1 liter', 'Mango 1L': 'Fressie Orange/Mango 1 liter', 'C-power 1L': 'Fressie Orange/Mango+C 1L',
  'Orange PET': 'Fressie Orange PET', 'C-power PET': 'Fressie Orange/C-power PET', 'Mango PET': 'Fressie Orange/Mango PET',
};
const SKUS = Object.keys(SKU_NAME) as SkuKey[], COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'], CUST = ['Super', 'Convi', 'SAVE'];
/** Bảng: dòng tiêu đề có ô đầu = `head` và đủ `min` cột, thân tới dòng trống. `from`: tìm từ dòng chứa chữ này trở đi. */
function tab(name: string, head: string, min = 2, from?: RegExp) {
  const all = rows(name), at = from ? all.findIndex((x) => from.test(str(x[0]))) : 0, r = all.slice(at);
  const h = r.findIndex((x) => str(x[0]) === head && x.filter((c) => str(c) !== '').length >= min);
  if (at < 0 || h < 0) throw new Error(`${name}: không thấy bảng "${head}"`);
  const cols = r[h].map(str), body: Cell[][] = [];
  for (let k = h + 1; k < r.length && !r[k].every((x) => str(x) === ''); k++) body.push(r[k]);
  const col = (c: string) => { const j = cols.indexOf(c); if (j < 0) throw new Error(`${name}: thiếu cột "${c}" (có ${cols.join(' | ')})`); return j; };
  return { cols, body, col };
}
const fin = (l: string, parent?: string) => g.finance.find((x) => x.label === l && (!parent || x.parent === parent))!;

describe('R3_Finance: mọi dòng JSON = cột Round 3 và Round 2 của file', () => {
  const t = tab('R3_Finance', 'Round');
  it('74 dòng: cùng nhãn, cùng số (không làm tròn)', () => {
    expect(t.body.length).toBe(74);
    expect(g.finance.length).toBe(74);
    g.finance.forEach((row, k) => {
      expect(row.label).toBe(str(t.body[k][0]));
      for (const [key, c] of [['r3', 'Round 3'], ['r2', 'Round 2'], ['diff', 'Difference'], ['level', 'Cấp']] as const) expect(row[key], `${row.label} ${c}`).toBe(t.body[k][t.col(c)]);
    });
  });
  it('ROI 34,68%, Operating profit 1.280.274, Investment 3.691.146; ROI = OP ÷ Investment trong sai số làm tròn', () => {
    expect(fin('ROI').r3).toBe(0.3468);
    expect(fin('Operating profit').r3).toBe(1280274);
    expect(fin('Investment').r3).toBe(3691146);
    // OP ÷ Investment = 0,3468500: nằm đúng mép làm tròn, game (tính trên số chưa làm tròn) ghi 34,68%
    expect(Math.abs(fin('Operating profit').r3 / fin('Investment').r3 - fin('ROI').r3)).toBeLessThanOrEqual(0.5e-4 + 1e-6);
  });
  it('cột Round 2 trong file này = Finance Round 2 đã lưu, ở mọi dòng hai file cùng có', () => {
    let n = 0;
    for (const x of g.finance) {
      const y = r2.finance.find((z) => z.label === x.label && z.parent === x.parent);
      if (!y) { expect(['Outsourcing pallet locations', 'Outsourcing handling', 'VMI with customers'], x.label).toContain(x.label); continue; }
      expect(x.r2, `${x.parent} > ${x.label}`).toBe(y.r2); n++;
    }
    expect(n).toBe(71);
  });
  it('mỗi dòng cha = tổng các dòng con, lệch tối đa €1 mỗi con do game làm tròn', () => {
    const ops: Record<string, number> = { 'Gross margin': -1, 'Operating profit': -1, ROI: 0 };
    for (const p of g.finance) {
      const con = g.finance.filter((x) => x.parent === p.label && x.level === p.level + 1 && g.finance.indexOf(x) > g.finance.indexOf(p));
      if (!con.length || p.label in ops) continue;
      expect(Math.abs(con.reduce((s, x) => s + x.r3, 0) - p.r3), p.label).toBeLessThanOrEqual(con.length);
    }
    expect(Math.abs(fin('Realized revenue').r3 - fin('Cost of goods sold').r3 - fin('Gross margin').r3)).toBeLessThanOrEqual(1);
    expect(Math.abs(fin('Gross margin').r3 - fin('Indirect cost').r3 - fin('Operating profit').r3)).toBeLessThanOrEqual(1);
  });
});

describe('Khách hàng, khách × SKU, SKU', () => {
  it('3 khách = file; thưởng phạt = Finance', () => {
    const t = tab('R3_Sales_customer', 'Customer', 5), b = tab('R3_Sales_customer', 'Customer', 2, /^Bonus or penalties >/);
    for (const cu of CUST) {
      const r = t.body.find((x) => str(x[0]) === cu)!, o = g.customers[cu];
      for (const [k, c] of [['attainedCi', 'Attained contract index'], ['slPieces', 'Service level (pieces)'], ['slOrderLines', 'Service level (order lines)'], ['slOrders', 'Service level (orders)'],
        ['revenue', 'Revenue'], ['grossMarginPerWeek', 'Gross margin per week'], ['palletsPerWeek', 'Pallets per week'], ['orderLinesPerWeek', 'Order lines per week'],
        ['daysInWarehouse', 'Days in warehouse'], ['distributionCosts', 'Distribution costs']] as const) expect(o[k], `${cu} ${c}`).toBe(r[t.col(c)]);
      expect(o.bonus, cu).toBe(b.body.find((x) => str(x[0]) === cu)![1]);
      expect(o.bonus, cu).toBe(fin(cu, 'Service level').r3);
      expect(o.contracted, cu).toBe(fin(cu, 'Contracted sales revenue').r3);
    }
  });
  it('15 cặp khách × SKU = file', () => {
    const t = tab('R3_Sales_customer_product', 'Customer');
    expect(t.body.length).toBe(15);
    t.body.forEach((r, k) => {
      const cp = g.customerProducts[k];
      expect([cp.customer, SKU_NAME[cp.sku]]).toEqual([str(r[0]), str(r[t.col('Product')])]);
      for (const [f, c] of [['demandPerWeek', 'Demand per week (pieces)'], ['salesPrice', 'Sales price'], ['slOrderLines', 'Service level (order lines)'], ['slPieces', 'Service level (pieces)'],
        ['grossMarginPerWeek', 'Gross margin per week']] as const) expect(cp[f], `${cp.customer} ${cp.sku} ${c}`).toBe(r[t.col(c)]);
    });
  });
  it('6 SKU = R3_SC_product', () => {
    const t = tab('R3_SC_product', 'Warehouse');
    for (const s of SKUS) {
      const r = t.body.find((x) => str(x[t.col('Product')]) === SKU_NAME[s])!, p = g.products[s];
      for (const [k, c] of [['demandPerWeek', 'Demand per week (pieces)'], ['slPieces', 'Service level (pieces)'], ['slOrderLines', 'Service level (order lines)'], ['stockWeeks', 'Stock (weeks)'],
        ['stockValue', 'Stock value'], ['obsolete', 'Obsoletes (%)'], ['obsoleteValuePerWeek', 'Obsoletes value per week'], ['mape', 'Forecast error (MAPE)'], ['bias', 'Bias'],
        ['batches', 'Production batches'], ['rejectsValue', 'Rejects (value)'], ['adherence', 'Production plan adherence (%)']] as const) expect(p[k], `${s} ${c}`).toBe(r[t.col(c)]);
    }
  });
});

describe('NCC / nguyên liệu, dây chuyền, máy trộn, kho, chuỗi ngày', () => {
  it('5 NCC và nguyên liệu = R3_Pur_supplier + R3_SC_component; tiền mua = Finance', () => {
    const t = tab('R3_Pur_supplier', 'Supplier/Component'), q = tab('R3_SC_component', 'Component');
    for (const c of COMPS) {
      const o = g.components[c], k = t.body.findIndex((x) => str(x[0]) === o.supplier && x[t.col('Cấp')] === 1), r = t.body[k], con = t.body[k + 1];
      for (const [f, l] of [['reliability', 'Delivery reliability (%)'], ['rejection', 'Rejection (%)'], ['deliveries', 'Deliveries'], ['purchaseValue', 'Purchase value'], ['transport', 'Transport costs']] as const) expect(o[f], `${c} ${l}`).toBe(r[t.col(l)]);
      expect(o.purchaseValue, c).toBe(fin(o.supplier, 'Purchase value').r3);
      expect(o.amountPurchased, c).toBe(con[t.cols.findIndex((x) => /^Amount purchased/.test(x))]);
      expect(o.demandPerWeek, c).toBe(con[t.cols.findIndex((x) => /^Demand per week/.test(x))]);
      const s = q.body.find((x) => str(x[0]).toLowerCase().startsWith(c.toLowerCase()))!;
      expect(o.stockValue, c).toBe(s[q.col('Stock value')]);
      expect(o.stockWeeks, c).toBe(s[q.col('Stock (weeks)')]);
    }
  });
  it('dây chuyền TopSpeed 1: 83,4 / 15,1 / 5,3 / 19,7 / 3,4 giờ; 3 ca = 120 giờ; đạt kế hoạch 91,5%', () => {
    const L = g.line;
    expect(L).toMatchObject({ name: 'TopSpeed 1', run: 83.4, changeover: 15.1, breakdown: 5.3, unused: 19.7, overtime: 3.4, startupLoss: 16812, adherence: 0.915, outsourcedHours: 0 });
    expect(Math.abs(L.run + L.changeover + L.breakdown + L.unused - L.overtime - 120)).toBeLessThan(0.3);
    expect(g.mixer).toEqual({ name: 'Fruitmix MQ', cleaning: 0.141, avgLot: 11009 });
  });
  it('kho = R3_Ops_warehousing: kho nguyên liệu 400 chỗ, kho thuê dùng 1.195 pallet', () => {
    const t = tab('R3_Ops_warehousing', 'Inbound/Outbound'), r = (n: string) => t.body.find((x) => str(x[0]) === n)!;
    const a = r('Raw materials warehouse'), b = r('Outsourced warehouse'), w = g.warehouses;
    for (const [f, c] of [['capacity', 'Capacity'], ['usage', 'Usage'], ['overflow', 'Overflow (%)'], ['orderLinesPerWeek', 'Order lines per week'], ['palletsPerWeek', 'Pallets/tanks per week'], ['hoursPerWeek', 'Hours per week']] as const) expect(w.rm[f], c).toBe(a[t.col(c)]);
    for (const [f, c] of [['usage', 'Usage'], ['orderLinesPerWeek', 'Order lines per week'], ['palletsPerWeek', 'Pallets/tanks per week']] as const) expect(w.fgOutsourced[f], c).toBe(b[t.col(c)]);
    expect(w.rm.capacity).toBe(400);
    expect(w.fgOutsourced.usage).toBe(1195);
  });
  it('kho thuê: pallet TB × €1,30 × 130 ngày = dòng "Outsourcing pallet locations" (game tính theo 130 ngày làm việc, không phải 182)', () => {
    const tien = fin('Outsourcing pallet locations').r3;
    expect(Math.abs(tien / 1.3 / 130 - g.warehouses.fgOutsourced.usage)).toBeLessThan(1);
    expect(Math.abs(tien / 1.3 / 182 - g.warehouses.fgOutsourced.usage)).toBeGreaterThan(300);
  });
  it('chuỗi ngày 131 điểm, nhu cầu tuần 1–26 + tuần 0, khớp file', () => {
    const w = tab('R3_SC_weekly_demand', rows('R3_SC_weekly_demand').map((x) => str(x[0])).find((x) => /^week$/i.test(x))!), s = tab('R3_SC_daily', 'Day'), h = tab('R3_Ops_warehousing_daily', 'Day');
    expect(g.dailyHours.rm).toEqual(h.body.map((r) => r[1]));
    for (const k of SKUS) {
      expect(g.weeklyDemand[k], k).toEqual(w.body.slice(1).map((r) => r[w.col(SKU_NAME[k])]));
      expect(g.weeklyDemandWeek0[k], k).toBe(w.body[0][w.col(SKU_NAME[k])]);
      expect(g.dailyStockWeeks.products[k], k).toEqual(s.body.map((r) => r[s.col(SKU_NAME[k])]));
      expect(g.dailyStockWeeks.products[k].length).toBe(131);
    }
  });
});

describe('KPI, xếp hạng', () => {
  it('20 KPI × 6 round = file, có dải của các đội ở Round 3', () => {
    const t = tab('R3_KPI', 'Phòng'), cMe = t.cols.findIndex((x) => /^Đội mình/.test(x));
    expect(g.kpis.length).toBe(20);
    expect(t.body.length).toBe(120);
    for (const r of t.body) {
      const k = g.kpis.find((x) => x.department === str(r[0]) && x.kpi === str(r[1]))!, rd = str(r[t.col('Round')]);
      expect(k.rounds[rd], `${k.kpi} ${rd}`).toBe(r[cMe]);
    }
    const roi = g.kpis.find((x) => x.kpi === 'ROI (%)')!;
    expect(roi.rounds['3']).toBe(34.68);
    expect(roi.high['3']).toBe(34.68); // đội mình chính là đầu tốt của dải
  });
  it('hạng 1 của riêng Round 3; Weighted ROI 30,89% hạng 2, đội đầu 30,90%', () => {
    expect(g.ranking).toMatchObject({ roi: 0.3468, position: 1, secondRoi: 0.3423, weightedRoi: 0.3089, weightedPosition: 2, topWeightedRoi: 0.309 });
    expect(g.ranking.departments.Purchasing).toEqual({ ofRound3: 2, untilRound3: 2 });
    expect(g.ranking.departments['Supply Chain']).toEqual({ ofRound3: 74, untilRound3: 60 });
    expect(JSON.stringify(g.ranking)).not.toMatch(/Team|User/); // không giữ tên đội, tên người
  });
  it('trọng số vòng 0,5 · 1 · 1,5 được ba vòng thật xác nhận: tính lại ra đúng Weighted ROI của game', () => {
    const r1 = r2.finance.find((x) => x.label === 'ROI')!.r1;
    expect(Math.abs((0.5 * r1 + fin('ROI').r2 + 1.5 * fin('ROI').r3) / 3 - g.ranking.weightedRoi)).toBeLessThan(1e-4);
  });
});

describe('Decision log trong file = bộ đang nhập + 15 ô đã nộp', () => {
  const nop = build(JSON.parse(readFileSync('notes/R3_chot_nop.json', 'utf8')));
  it('Operations', () => {
    const o = g.decisions.ops, v = (re: RegExp) => { const k = Object.keys(o).filter((x) => re.test(x)); expect(k.length, String(re)).toBe(1); return o[k[0]]; };
    for (const c of COMPS) expect(o[`Raw materials inspection: ${nop.purchasing.suppliers[c]}`], c).toBe(nop.ops.rmInspection[c]);
    expect(v(/Number of shifts$/)).toBe(nop.ops.shifts);
    expect(nop.ops.shifts).toBe(3);
    expect(v(/Bottling line$/)).toBe(nop.ops.bottlingLine);
    expect(v(/Outsource finished goods warehouse$/)).toBe(nop.ops.outsourceFg);
  });
  it('Supply Chain: đệm, cỡ lô, chu kỳ, frozen', () => {
    expect(g.decisions.sc.components).toEqual(nop.sc.components);
    expect(g.decisions.sc.products).toEqual(nop.sc.products);
    expect(g.decisions.sc.frozenPeriodWeeks).toBe(nop.sc.frozenPeriodWeeks);
  });
  it('Purchasing: nhà cung cấp, reliability cam kết (Squeeze 83%), quality, payment term', () => {
    for (const c of COMPS) {
      const p = g.decisions.purchasing[c], t = nop.purchasing.terms[c];
      expect(p['Supplier'], c).toBe(nop.purchasing.suppliers[c]);
      expect(p['Agreed delivery reliability (%)'], c).toBe(t.agreedReliability);
      expect(p['Quality'], c).toBe(t.quality);
      expect(p['Payment term (weeks)'], c).toBe(t.paymentTermWeeks);
    }
    expect(nop.purchasing.terms.Orange.agreedReliability).toBe(0.83);
  });
  it('Sales: hứa, hạn dùng, horizon, khuyến mãi, VMI; luật chia hàng = ưu tiên khách', () => {
    for (const cu of CUST) {
      const s = g.decisions.sales[cu], t = nop.sales.customers[cu];
      expect((s['Service level (%)'] as number) / 100, cu).toBeCloseTo(t.serviceLevel, 12);
      expect((s['Shelf life (%)'] as number) / 100, cu).toBeCloseTo(t.shelfLife, 12);
      expect(s['Promotion horizon'], cu).toBe(t.promotionHorizon);
      expect(s['Promotional pressure'], cu).toBe(t.promotionalPressure);
      expect(s['VMI'] ?? false, cu).toBe(t.vmi ?? false);
    }
    expect(g.decisions.sales.SAVE['Order deadline']).toBe('14.00 pm'); // VMI tự kéo giờ chốt về 14.00
    expect(nop.sales.shortageRule).toMatch(/priority/i);
    expect(nop.sales.customerPriority).toEqual(['SAVE', 'Convi', 'Super']);
  });
  it('đúng 15 ô khác bộ đang nhập', () => {
    expect(Object.keys(JSON.parse(readFileSync('notes/R3_chot_nop.json', 'utf8'))).length).toBe(15);
    expect(START.ops.shifts).toBe(4);
  });
});
