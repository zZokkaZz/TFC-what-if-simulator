// Kết quả thật Round 2 VÒNG CHÍNH THỨC (đội nộp B+): src/data/official/round2_results.json phải = data/official/TFC_Official_R2_KQ.xlsx.
// Đọc thẳng Excel theo tiêu đề / nhãn (không qua script build) rồi so từng ô — LUẬT SỐ 1: số game chép nguyên, không làm tròn.
// Thêm: decision log trong file = bộ B+ đã nộp (notes/round2_official_patch.json #3 ghi đè lên bộ R2 đang nhập).
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import gj from '../src/data/official/round2_results.json';
import type { ComponentKey, Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { OfficialR2Results } from '../src/data/officialR2ResultsTypes';
import type { Inputs } from '../src/model/types';
import { officialR2StartInputs } from '../src/model/officialR2';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const wb = XLSX.readFile('data/official/TFC_Official_R2_KQ.xlsx');
type Cell = string | number | boolean | null;
const rows = (name: string): Cell[][] => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[name], { header: 1, raw: true, defval: null, blankrows: true });
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const g = gj as unknown as OfficialR2Results;
const d = off as unknown as Round0Data;
const SKU_NAME: Record<SkuKey, string> = {
  'Orange 1L': 'Fressie Orange 1 liter', 'Mango 1L': 'Fressie Orange/Mango 1 liter', 'C-power 1L': 'Fressie Orange/Mango+C 1L',
  'Orange PET': 'Fressie Orange PET', 'C-power PET': 'Fressie Orange/C-power PET', 'Mango PET': 'Fressie Orange/Mango PET',
};
const SKUS = Object.keys(SKU_NAME) as SkuKey[];
/** Bảng: dòng tiêu đề có ô đầu = `head`, thân tới dòng trống. */
function tab(name: string, head: string) {
  const r = rows(name);
  const h = r.findIndex((x) => str(x[0]) === head);
  const cols = r[h].map(str);
  const body: Cell[][] = [];
  for (let k = h + 1; k < r.length && !r[k].every((x) => str(x) === ''); k++) body.push(r[k]);
  const col = (c: string) => { const j = cols.indexOf(c); if (j < 0) throw new Error(`${name}: thiếu cột "${c}" (có ${cols.join(' | ')})`); return j; };
  return { h, cols, body, col };
}
const merge = (a: any, b: any): any => {
  if (Array.isArray(b) || typeof b !== 'object' || b === null) return b;
  const o = { ...(a ?? {}) };
  for (const k of Object.keys(b)) o[k] = merge(a?.[k], b[k]);
  return o;
};
const bplusEntry = JSON.parse(readFileSync('notes/round2_official_patch.json', 'utf8'))[3];
const bplus: Inputs = merge(officialR2StartInputs(d, r2j as unknown as OfficialR2Data, r1j as unknown as OfficialR1Results), bplusEntry.patch);

describe('R2_Finance: mọi dòng JSON = cột round "2" và "1" của file', () => {
  const t = tab('R2_Finance', 'Round');
  const c2 = t.cols.indexOf('2'), c1 = t.cols.indexOf('1');
  it('tìm thấy bảng, 2 cột round, 71 dòng', () => {
    expect(t.h).toBeGreaterThanOrEqual(0);
    expect(c2).toBeGreaterThan(0);
    expect(c1).toBeGreaterThan(0);
    expect(t.body.length).toBe(71);
  });
  it('cùng số dòng, cùng nhãn, cùng số (không làm tròn)', () => {
    expect(g.finance.length).toBe(t.body.length);
    g.finance.forEach((row, k) => {
      expect(row.label).toBe(str(t.body[k][0]));
      expect(row.r2).toBe(t.body[k][c2]);
      expect(row.r1).toBe(t.body[k][c1]);
      expect(row.diff).toBe(t.body[k][t.col('Difference')]);
      expect(row.level).toBe(t.body[k][t.col('Cấp')]);
    });
  });
  it('ROI 29,38%, Operating profit 1.089.255, Investment 3.707.169; ROI = OP ÷ Investment (làm tròn 4 chữ số)', () => {
    const v = (l: string) => g.finance.find((x) => x.label === l)!.r2;
    expect(v('ROI')).toBe(0.2938);
    expect(v('Operating profit')).toBe(1089255);
    expect(v('Investment')).toBe(3707169);
    expect(v('Realized revenue')).toBe(4311516);
    expect(Math.round((v('Operating profit') / v('Investment')) * 1e4) / 1e4).toBe(v('ROI'));
  });
  it('cột round "1" của file R2 = Finance R1 đã lưu (round1_results.json) ở các dòng tổng', () => {
    const r1 = r1j as unknown as OfficialR1Results;
    for (const l of ['ROI', 'Realized revenue', 'Gross margin', 'Indirect cost', 'Operating profit', 'Investment']) {
      expect(g.finance.find((x) => x.label === l)!.r1, l).toBe(r1.finance.find((x) => x.label === l)!.r1);
    }
  });
});

describe('Khách hàng, khách × SKU, SKU (Sales / SC)', () => {
  const tc = tab('R2_Sales_customer', 'Customer');
  it('3 khách: attained CI, SL order lines, doanh thu, phạt/thưởng = file; phạt/thưởng = dòng Finance', () => {
    for (const cu of ['Super', 'Convi', 'SAVE']) {
      const r = tc.body.find((x) => str(x[0]) === cu)!;
      const o = g.customers[cu];
      expect(o.attainedCi, cu).toBe(r[tc.col('Attained contract index')]);
      expect(o.slOrderLines, cu).toBe(r[tc.col('Service level (order lines)')]);
      expect(o.slPieces, cu).toBe(r[tc.col('Service level (pieces)')]);
      expect(o.revenue, cu).toBe(r[tc.col('Revenue')]);
      expect(o.distributionCosts, cu).toBe(r[tc.col('Distribution costs')]);
      expect(o.bonus, cu).toBe(r[tc.col('Penalty/Bonus (Finance)')]);
    }
    expect(g.customers.SAVE.bonus).toBe(-53581);
    expect(g.customers.SAVE.slOrderLines).toBe(0.95);
  });
  it('15 cặp khách × SKU (Convi chỉ PET), "Additional sales" do promotion = file', () => {
    const t = tab('R2_Sales_customer_product', 'Customer');
    const data = t.body.filter((x) => x[t.col('Cấp')] === 2);
    expect(g.customerProducts.length).toBe(15);
    expect(data.length).toBe(15);
    data.forEach((r, k) => {
      const cp = g.customerProducts[k];
      expect(cp.customer).toBe(str(r[0]));
      expect(SKU_NAME[cp.sku]).toBe(str(r[t.col('Product')]));
      expect(cp.demandPerWeek).toBe(r[t.col('Demand per week (pieces)')]);
      expect(cp.slOrderLines).toBe(r[t.col('Service level (order lines)')]);
      expect(cp.promoExtra).toBe(r[t.col('Additional sales as a result of promotions (%)')]);
    });
    expect(g.customerProducts.filter((x) => x.customer === 'Super').every((x) => x.promoExtra === 0)).toBe(true); // Super: promotion None
  });
  it('6 SKU: nhu cầu, SL, obsolete, tồn, batch, start-up loss, adherence, MAPE, bias = R2_SC_product', () => {
    const t = tab('R2_SC_product', 'Warehouse');
    for (const s of SKUS) {
      const r = t.body.find((x) => str(x[t.col('Product')]) === SKU_NAME[s])!;
      const p = g.products[s];
      const pairs: [keyof typeof p, string][] = [['demandPerWeek', 'Demand per week (pieces)'], ['slPieces', 'Service level (pieces)'],
        ['slOrderLines', 'Service level (order lines)'], ['stockWeeks', 'Stock (weeks)'], ['stockValue', 'Stock value'], ['obsolete', 'Obsoletes (%)'],
        ['obsoleteValuePerWeek', 'Obsoletes value per week'], ['mape', 'Forecast error (MAPE)'], ['bias', 'Bias'], ['batches', 'Production batches'],
        ['startupLoss', 'Start up productivity loss per batch (value)'], ['rejectsValue', 'Rejects (value)'], ['adherence', 'Production plan adherence (%)']];
      for (const [k, c] of pairs) expect(p[k], `${s} ${c}`).toBe(r[t.col(c)]);
    }
  });
  it('"Start up productivity loss per batch" cộng 6 SKU ≈ start-up loss của dây chuyền (game ghi tổng theo SKU, không phải / batch)', () => {
    const sum = SKUS.reduce((a, s) => a + g.products[s].startupLoss, 0);
    expect(Math.abs(sum - g.line.startupLoss)).toBeLessThanOrEqual(3); // làm tròn từng SKU
  });
});

describe('NCC / nguyên liệu, dây chuyền, máy trộn, kho', () => {
  it('5 NCC: reliability, rejection, deliveries, purchase value, transport = R2_Pur_supplier; purchase value = Finance', () => {
    const t = tab('R2_Pur_supplier', 'Supplier/Component');
    for (const c of ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'] as ComponentKey[]) {
      const o = g.components[c];
      const r = t.body.find((x) => str(x[0]) === o.supplier && x[t.col('Cấp')] === 1)!;
      expect(o.reliability, c).toBe(r[t.col('Delivery reliability (%)')]);
      expect(o.rejection, c).toBe(r[t.col('Rejection (%)')]);
      expect(o.deliveries, c).toBe(r[t.col('Deliveries')]);
      expect(o.purchaseValue, c).toBe(r[t.col('Purchase value')]);
      expect(o.transport, c).toBe(r[t.col('Transport costs')]);
      expect(o.purchaseValue, c).toBe(g.finance.find((x) => x.label === o.supplier && x.parent === 'Purchase value')!.r2);
    }
    expect(g.components.Pack.supplier).toBe('Tight');
    expect(g.components.PET.rejection).toBe(0.054);
  });
  it('dây chuyền TopSpeed 1: 84,6 / 14,9 / 5,3 / 39,7 / 0,4 giờ, adherence 94,3%, start-up loss 16.752; Analysis ghi breakdown 5', () => {
    expect(g.line).toMatchObject({ name: 'TopSpeed 1', run: 84.6, changeover: 14.9, breakdown: 5.3, unused: 39.7, overtime: 0.4, startupLoss: 16752, adherence: 0.943 });
    expect(g.line.breakdownAnalysis).toBe(5);
    // 4 ca = 144 giờ: run + changeover + breakdown + unused − overtime (game: overtime nằm ngoài 144)
    expect(Math.abs(g.line.run + g.line.changeover + g.line.breakdown + g.line.unused - g.line.overtime - 144)).toBeLessThan(0.2);
    expect(g.mixer).toEqual({ name: 'Fruitmix MQ', cleaning: 0.137, avgLot: 11027 });
  });
  it('kho NL 400 chỗ / dùng 319 / overflow 6,5% / 69 giờ; kho TP 1.425 / 1.268 / 3,8% / 124 giờ; tank yard 40 tank-ngày/tuần', () => {
    expect(g.warehouses.rm).toMatchObject({ capacity: 400, usage: 319, overflow: 0.065, hoursPerWeek: 69, flexFte: 0.5 });
    expect(g.warehouses.fg).toMatchObject({ capacity: 1425, usage: 1268, overflow: 0.038, hoursPerWeek: 124, flexFte: 0.8 });
    expect(g.warehouses.tankYardTankDaysPerWeek).toBe(40);
  });
  it('chuỗi ngày đủ 131 điểm (ngày 0…130), nhu cầu tuần 26 tuần + tuần 0 để riêng', () => {
    expect(g.dailyHours.rm.length).toBe(131);
    expect(g.dailyHours.fg.length).toBe(131);
    for (const s of SKUS) {
      expect(g.weeklyDemand[s].length, s).toBe(26);
      expect(g.dailyStockWeeks.products[s].length, s).toBe(131);
    }
    const t = tab('R2_SC_weekly_demand', 'week');
    expect(g.weeklyDemandWeek0['Orange 1L']).toBe(t.body[0][t.col(SKU_NAME['Orange 1L'])]);
    expect(g.weeklyDemand['Orange 1L'][25]).toBe(t.body[26][t.col(SKU_NAME['Orange 1L'])]);
  });
});

describe('KPI, benchmark, xếp hạng', () => {
  it('16 KPI của 4 phòng, giá trị Round 2 = file', () => {
    const t = tab('R2_KPI', 'Phòng');
    expect(g.kpis.length).toBe(16);
    g.kpis.forEach((k, i) => {
      expect(k.kpi).toBe(str(t.body[i][1]));
      expect(k.rounds['2']).toBe(t.body[i][t.col('Round 2')]);
      expect(k.bandLow).toBe(t.body[i][t.col('band R2 low')]);
    });
  });
  it('ROI xếp hạng = Finance; hạng 7 round 2 (đỉnh 31,33%), weighted 27,10% hạng 6', () => {
    expect(g.ranking.roi).toBe(g.finance.find((x) => x.label === 'ROI')!.r2);
    expect(g.ranking).toMatchObject({ position: 7, topRoi: 0.3133, weightedRoi: 0.271, weightedPosition: 6, topWeightedRoi: 0.2913 });
    expect(g.ranking.departments.Purchasing).toEqual({ ofRound2: 2, untilRound2: 2 });
    expect(g.ranking.departments['Supply Chain']).toEqual({ ofRound2: 63, untilRound2: 55 });
  });
  it('[suy ra, không phải luật game đã công bố] weighted ROI = (0,5 × ROI R1 + 1 × ROI R2) / 1,5 — khớp số game tới 4 chữ số', () => {
    const r1 = g.finance.find((x) => x.label === 'ROI')!.r1, r2 = g.finance.find((x) => x.label === 'ROI')!.r2;
    expect(Math.abs((0.5 * r1 + r2) / 1.5 - g.ranking.weightedRoi)).toBeLessThan(5e-5);
  });
  it('bảng xếp hạng không chép tên người (chỉ tên đội)', () => {
    const txt = JSON.stringify(g.ranking);
    expect(txt).not.toMatch(/User/);
  });
});

describe('Decision log trong file = bộ B+ đã nộp (patch #3 ghi đè bộ R2 đang nhập)', () => {
  it('patch #3 đúng là B+', () => {
    expect(bplusEntry.name).toMatch(/B\+/);
  });
  it('Operations: inspection 5 NCC, kho NL / TP, PM, training, dây chuyền, số ca, SMED, speed', () => {
    const o = g.decisions.ops;
    for (const c of Object.keys(bplus.ops.rmInspection) as ComponentKey[]) {
      expect(o[`Raw materials inspection: ${bplus.purchasing.suppliers[c]}`], c).toBe(bplus.ops.rmInspection[c]);
    }
    expect(o['Raw materials warehouse: Number of pallet locations']).toBe(bplus.ops.rmPalletLocations);
    expect(o['Raw materials warehouse: Number of permanent employees (FTE)']).toBe(bplus.ops.rmFte);
    expect(o['Raw materials warehouse: Intake time (days)']).toBe(bplus.ops.intakeDays);
    expect(o['Mixer']).toBe(bplus.ops.mixer);
    expect(bplus.ops.preventiveMaintenance).toBe('Minimal');
    expect(o['General settings: Preventive maintenance']).toBe('A little');
    expect(o['General settings: Solve breakdowns training']).toBe(bplus.ops.breakdownTraining ? 'Yes' : 'No');
    expect(o['Line settings: Bottling line']).toBe(bplus.ops.bottlingLine);
    expect(o['Line settings: Number of shifts']).toBe(bplus.ops.shifts);
    expect(o['Line settings: SMED action']).toBe(bplus.ops.smed);
    expect(o['Line settings: Increase speed']).toBe(bplus.ops.increaseSpeed);
    expect(o['Finished goods warehouse (DC Netherlands): Number of pallet locations']).toBe(bplus.ops.fgPalletLocations);
    expect(o['Finished goods warehouse (DC Netherlands): Number of permanent employees (FTE)']).toBe(bplus.ops.fgFte);
    expect(bplus.ops.extraLines ?? []).toEqual([]);
  });
  it('Supply Chain: SS / lot NL, interval / SS TP, frozen period', () => {
    expect(g.decisions.sc.components).toEqual(bplus.sc.components);
    expect(g.decisions.sc.products).toEqual(bplus.sc.products);
    expect(g.decisions.sc.frozenPeriodWeeks).toBe(bplus.sc.frozenPeriodWeeks);
  });
  it('Purchasing: NCC, quality, trade unit, delivery window, payment term, agreed reliability, transport', () => {
    for (const c of Object.keys(bplus.purchasing.suppliers) as ComponentKey[]) {
      const p = g.decisions.purchasing[c], t = bplus.purchasing.terms[c];
      expect(p['Supplier'], c).toBe(bplus.purchasing.suppliers[c]);
      expect(p['Quality'], c).toBe(t.quality);
      expect(p['Trade unit'], c).toBe(t.tradeUnit);
      expect(p['Delivery window'], c).toBe(t.deliveryWindow);
      expect(p['Payment term (weeks)'], c).toBe(t.paymentTermWeeks);
      expect(p['Agreed delivery reliability (%)'], c).toBe(t.agreedReliability);
      expect(p['Transport mode'], c).toBe(t.transport);
    }
  });
  it('Sales: SL 96/97/96, shelf life 72, promotion None/Heavy/Heavy, trade unit, deadline, payment term, horizon; forecast +5% mọi SKU', () => {
    for (const cu of ['Super', 'Convi', 'SAVE']) {
      const s = g.decisions.sales[cu], t = bplus.sales.customers[cu];
      expect((s['Service level (%)'] as number) / 100, cu).toBeCloseTo(t.serviceLevel, 12);
      expect((s['Shelf life (%)'] as number) / 100, cu).toBeCloseTo(t.shelfLife, 12);
      expect(s['Service level type'], cu).toBe(t.serviceLevelType);
      expect(s['Promotional pressure'], cu).toBe(t.promotionalPressure);
      expect(s['Promotion horizon'], cu).toBe(t.promotionHorizon);
      expect(s['Trade unit'], cu).toBe(t.tradeUnit);
      expect(s['Payment term (weeks)'], cu).toBe(t.paymentTermWeeks);
      expect(str(s['Order deadline']).startsWith(t.orderDeadline), cu).toBe(true); // file: "17.00 pm", model: "17.00"
    }
    expect(g.decisions.sales._general['Shortage rule']).toBe(bplus.sales.shortageRule);
    for (const s of SKUS) {
      expect(g.forecast[s].pct, s).toBe(bplus.sales.forecastPct[s]);
      expect(g.forecast[s].forecast, s).toBe(Math.round(g.forecast[s].weeklyDemand * (1 + g.forecast[s].pct)));
    }
  });
  it('Category management: mọi cặp khách × SKU đang bán đều tick (B+ không bỏ cặp nào); Convi không có SKU 1L', () => {
    expect(bplus.sales.catMgmtOff ?? []).toEqual([]);
    for (const cu of ['Super', 'SAVE']) for (const s of SKUS) expect(g.decisions.catMgmt[cu][s], `${cu} ${s}`).toBe(true);
    for (const s of SKUS) expect(g.decisions.catMgmt.Convi[s], s).toBe(s.endsWith('PET'));
  });
});
