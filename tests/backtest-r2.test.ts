// Backtest Round 2: chạy lại đúng bộ quyết định R2 (data/TFC_Round2.xlsx → src/data/round2.json) và so với số game.
// Nhập CI / reliability / rejection THẬT của NCC (như đội nhập ô "số game") để đo lỗi cấu trúc của model.
// Các công thức / hệ số "đã xác minh" bằng R2 được suy lại từ file (không gõ số game vào test). Ngưỡng: ROUND2_BACKTEST.md.
import { describe, expect, it } from 'vitest';
import data from '../src/data/round0.json';
import r1j from '../src/data/round1.json';
import r2j from '../src/data/round2.json';
import hj from '../src/data/history.json';
import type { ComponentKey, Round0Data } from '../src/data/types';
import type { Round1Data } from '../src/data/round1Types';
import type { HistoryData, Round2Data } from '../src/data/round2Types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { buildKpis } from '../src/model/kpi';
import { deadlineShortage } from '../src/model/sales';
import { round1Inputs } from '../src/model/round1';
import { round2Inputs } from '../src/model/round2';
import { before2212 } from './truoc2212';
import { COEFFS } from '../src/model/assumptions';
import { specOf } from '../src/model/purchasing';

const d = data as unknown as Round0Data;
const r1 = r1j as unknown as Round1Data;
const r2 = r2j as unknown as Round2Data;
const H = hj as unknown as HistoryData;
const b = simulate(baselineInputs(d), d);
const r = simulate(round2Inputs(d, r2), d);
const r1912 = before2212(() => simulate(round2Inputs(d, r2), d)); // trước hiệu chỉnh 22/12 (ngưỡng cũ giữ nguyên)
const kpi = (label: string) => buildKpis(d, r, b).find((k) => k.label === label)!.scenario!;
const fin = (re: RegExp) => r.finance.rows.find((x) => !x.isTotal && re.test(x.label))!.value;
const fin1912 = (re: RegExp) => r1912.finance.rows.find((x) => !x.isTotal && re.test(x.label))!.value;
const g2 = (re: RegExp) => r2.finance.rows.find((x) => re.test(x.label))!.r2;
const CUST = ['Food & Groceries', 'LAND Market', "Dominick's"];
const COMP: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
/** Chạy lại với một hệ số đổi tạm (dữ liệu sao chép → bộ nhớ đệm hiệu chỉnh tính lại). */
function withCoeff<T>(id: keyof typeof COEFFS, v: number, f: (dd: Round0Data) => T): T {
  const c = COEFFS[id] as { value: number }; const old = c.value; c.value = v;
  try { return f(structuredClone(d)); } finally { c.value = old; }
}

describe('Dữ liệu R2 đọc đúng file', () => {
  it('ROI 9,17%, OP 324.727, Investment 3.539.750; realized = Σ contracted + phạt; OP ÷ Investment = ROI', () => {
    expect(r2.finance.roi).toBe(0.0917);
    expect(r2.finance.operatingProfit).toBe(324727);
    expect(r2.finance.investment).toBe(3539750);
    expect(r2.finance.realizedRevenue).toBe(CUST.reduce((s, c) => s + r2.finance.contracted[c] + r2.finance.penaltyBonus[c], 0));
    expect(Math.abs(r2.finance.operatingProfit / r2.finance.investment - r2.finance.roi)).toBeLessThan(0.0005);
  });
  it('quyết định R2 dựng lại đúng decision log: máy trộn Fruitmix MQ, intake 1 ngày, PET lot 0,3, 5 NCC và CI đã Deal', () => {
    const i = round2Inputs(d, r2);
    expect(i.ops.mixer).toBe('Fruitmix MQ');
    expect(i.ops.intakeDays).toBe(1);
    expect(i.sc.components.PET.lotSizeWeeks).toBe(0.3);
    for (const c of COMP) {
      expect(i.purchasing.suppliers[c]).toBe(r2.decisions.purchasing[c].supplier);
      expect(i.purchasing.terms[c].ciGame).toBe(r2.decisions.purchasing[c].contractIndex);
    }
    expect(i.sales.customers["Dominick's"].orderDeadline).toBe('20.00');
  });
  it('R0 vẫn đúng từng ô sheet (ROI −7,68%) sau hiệu chỉnh R2', () => {
    expect((b.finance.roi * 100).toFixed(2)).toBe('-7.68');
  });
});

describe('Backtest R2: model ≈ game (biết số NCC thật)', () => {
  it('ROI trong ±0,5 điểm; OP ±€20k; Investment ±1%; doanh thu ±1%', () => {
    expect(Math.abs(r1912.finance.roi - r2.finance.roi)).toBeLessThan(0.005);
    expect(Math.abs(r1912.finance.operatingProfit - r2.finance.operatingProfit)).toBeLessThan(20000);
    expect(Math.abs(r1912.finance.investment / r2.finance.investment - 1)).toBeLessThan(0.01);
    expect(Math.abs(r1912.finance.realizedRevenue / r2.finance.realizedRevenue - 1)).toBeLessThan(0.01);
  });
  it('Sales: SL order lines F&G, LAND ±1 điểm và bị PHẠT như game; tổng phạt 3 khách ±€15k; SL toàn công ty ±0,5 điểm', () => {
    for (const c of r.sales.customers.filter((x) => x.customer !== "Dominick's")) {
      expect(Math.abs(c.slOrderLines - r2.customers[c.customer].slOrderLines), c.customer).toBeLessThan(0.01);
      expect(c.penalty, c.customer).toBeLessThan(0);
    }
    const pen = r.sales.customers.reduce((s, c) => s + c.penalty, 0), gpen = CUST.reduce((s, c) => s + r2.finance.penaltyBonus[c], 0);
    expect(Math.abs(pen - gpen)).toBeLessThan(15000);
    expect(Math.abs(kpi('Service level outbound order lines') - r2.kpi['Service level outbound order lines'])).toBeLessThan(0.005);
  });
  it('Giới hạn đã biết (ROUND2_BACKTEST.md): Dominick\'s (ưu tiên cuối, chỉ mua PET) model SL cao hơn game, phạt thấp hơn', () => {
    const dom = r.sales.customers.find((x) => x.customer === "Dominick's")!;
    expect(dom.slOrderLines).toBeGreaterThan(r2.customers["Dominick's"].slOrderLines);
    expect(dom.penalty).toBeGreaterThan(r2.finance.penaltyBonus["Dominick's"]);
  });
  it('SC: availability NL ±1 điểm (Mango 94,2% do Tampa 76%); SL order lines 6 SKU RMSE < 1,6 điểm; obsolete KPI ±0,6 điểm', () => {
    for (const c of r.sc.components) expect(Math.abs(c.availability - r2.components[c.key].availability), c.key).toBeLessThan(0.01);
    const rmse = Math.sqrt(r.sc.products.reduce((s, p) => s + (p.sheet.slOrderLines.value! - r2.products[p.sku].slOrderLines) ** 2, 0) / 6);
    expect(rmse).toBeLessThan(0.016);
    expect(Math.abs(kpi('Obsolete products (%)') - r2.kpi['Obsolete products (%)'])).toBeLessThan(0.006);
  });
  it('Ops: plan adherence ±1,5 điểm; run / changeover (+ giờ PM) ±0,6 giờ; kho NL overflow ±1 điểm; tank yard ±3%', () => {
    expect(Math.abs(kpi('Production plan adherence') - r2.kpi['Production plan adherence'])).toBeLessThan(0.015);
    const L = r1912.ops.line;
    expect(Math.abs(L.run - r2.line.run)).toBeLessThan(0.6);
    expect(Math.abs(L.changeover + L.maintenance - r2.line.changeover)).toBeLessThan(0.6);
    expect(Math.abs(r1912.ops.rm.overflowShare - r2.warehouse.rm.overflow)).toBeLessThan(0.01);
    expect(Math.abs(fin1912(/tank yard/i) / g2(/tank yard/i) - 1)).toBeLessThan(0.03);
  });
  it('Finance: Interest ±10%; Payment terms ±10%; Stock ±2% (11/12: +0,5%, trước +4,8%); Costs of scrap ±12%; phí vận chuyển PET (27 pallet/FTL) ±1%', () => {
    expect(Math.abs(fin1912(/^Interest$/) / r2.finance.interest.r2 - 1)).toBeLessThan(0.1);
    expect(Math.abs(fin1912(/^Payment terms$/) / r2.finance.paymentTerms.r2 - 1)).toBeLessThan(0.1);
    expect(Math.abs(fin1912(/^Stock$/) / r2.finance.stock - 1)).toBeLessThan(0.02);
    expect(Math.abs(fin1912(/^Costs of scrap$/) / g2(/^Costs of scrap$/) - 1)).toBeLessThan(0.12);
    expect(Math.abs(r.purchasing.components.find((c) => c.key === 'PET')!.transportCost / r2.suppliers.PET.transportCosts - 1)).toBeLessThan(0.01);
  });
  // 13/12/2026: Energy / Water thôi giữ R0 (người dùng cho sửa khi có bằng chứng) — Energy theo giờ run, Water theo số lô; giới hạn cũ
  // "Energy model > game" thay bằng kiểm độ khớp ±1% (tests/water-energy.test.ts kiểm cả trial R1 và official R1)
  it('Energy (theo giờ run) và Water (theo số lô) ±1% game R2; giới hạn đã biết: kho TP giờ thời vụ model thấp hơn game', () => {
    expect(Math.abs(fin(/^Energy$/) / g2(/^Energy$/) - 1)).toBeLessThan(0.01);
    expect(Math.abs(fin(/^Water$/) / g2(/^Water$/) - 1)).toBeLessThan(0.01);
    expect(fin(/^Outbound flexible/)).toBeLessThan(g2(/^Outbound flexible/));
  });
  it('R1 vẫn khớp sau hiệu chỉnh R2: ROI ±0,5 điểm (cả khi đoán NCC)', () => {
    for (const o of [true, false]) expect(Math.abs(simulate(round1Inputs(d, r1, { gameSupplierActuals: o }), d).finance.roi - r1.finance.roi)).toBeLessThan(0.005);
  });
});

describe('Công thức / hệ số xác minh bằng R2 suy ra đúng từ file', () => {
  it('Interest = 7,5% × Payment terms ở R0, R1, R2 (model: R0 × Payment terms mới ÷ R0)', () => {
    const i0 = d.finance.lines.find((l) => /^Interest$/.test(l.label))!.value, p0 = d.finance.lines.find((l) => /^Payment terms$/.test(l.label))!.value;
    const i1 = r1.finance.rows.find((x) => /^Interest$/.test(x.label))!.r1;
    for (const [i, p] of [[i0, p0], [i1, r1.finance.paymentTerms.r1], [r2.finance.interest.r2, r2.finance.paymentTerms.r2]]) expect(Math.abs(i / p - i0 / p0)).toBeLessThan(0.0002);
  });
  it('Phải trả NCC: tính lại KPI "Days payable outstanding" R1 và R2 từ purchase value, payment term, lead time, start payment term', () => {
    const dpo = (dec: Round1Data['decisions']['purchasing'], pv: Record<ComponentKey, number>) => {
      let s = 0, t = 0;
      for (const c of COMP) {
        const k = dec[c], ordering = /order/i.test(specOf(d, c, k.supplier)?.startPaymentTerm ?? '');
        s += pv[c] * (5 * k.paymentTermWeeks - (ordering ? k.leadTimeDays : 0)); t += pv[c];
      }
      return s / t;
    };
    const pv1 = Object.fromEntries(COMP.map((c) => [c, r1.suppliers[c].purchaseValue])) as Record<ComponentKey, number>;
    const pv2 = Object.fromEntries(COMP.map((c) => [c, r2.suppliers[c].purchaseValue])) as Record<ComponentKey, number>;
    const k = r2.kpiHistory['Days payable outstanding'].team;
    expect(Math.abs(dpo(r1.decisions.purchasing, pv1) - k[3]!)).toBeLessThan(0.02);
    expect(Math.abs(dpo(r2.decisions.purchasing, pv2) - k[4]!)).toBeLessThan(0.02);
  });
  it('penaltyShortfallExponent: mũ suy ra từ F&G và LAND (R2 so với R0, tỷ lệ phạt = 1 − attained CI ÷ CI) trong ±0,05', () => {
    const ps = ['Food & Groceries', 'LAND Market'].map((c) => {
      const k0 = d.sales.contracts.find((x) => x.customer === c)!, r0 = d.sales.customerResults.find((x) => x.customer === c)!;
      const f0 = 1 - r0.attainedContractIndex / k0.contractIndex, s0 = k0.serviceLevel - r0.slOrderLines;
      const k2 = r2.decisions.sales.customers[c], c2 = r2.customers[c];
      const f2 = 1 - c2.attainedContractIndex / k2.contractIndex, s2 = k2.serviceLevel - c2.slOrderLines;
      return Math.log(f2 / f0) / Math.log(s2 / s0);
    });
    expect(Math.abs(COEFFS.penaltyShortfallExponent.value - ps.reduce((a, x) => a + x, 0) / ps.length)).toBeLessThan(0.05);
  });
  it('reliabilityCutFactor: trung vị (giảm reliability thực tế ÷ mức hạ cam kết) của Philyp, SYI, Mono (R1 → R2) trong ±0,1', () => {
    const f = (['PET', 'Vitamin C', 'Pack'] as ComponentKey[]).map((c) => (r1.suppliers[c].reliability - r2.suppliers[c].reliability) / (r1.decisions.purchasing[c].agreedReliability - r2.decisions.purchasing[c].agreedReliability)).sort((a, x) => a - x);
    expect(Math.abs(COEFFS.reliabilityCutFactor.value - f[1])).toBeLessThan(0.1);
  });
  it('customerShortageExp: TB mũ (thiếu khách − phần deadline) ÷ R0 theo (thiếu SKU gia quyền ÷ R0) của R1, R2 từ bảng Analysis (bỏ Dom R2) trong ±0,1 (11/12: 1,71 với deadlineShortagePerHour 0,0015)', () => {
    const prod = H.tables['Product'], cu = H.tables['Customer'];
    const keyOf = (n: unknown) => d.products.find((p) => p.name.toLowerCase() === String(n).toLowerCase())!.key;
    const short = (rd: number, c: string) => {
      const rows = d.sales.customerProduct.filter((x) => x.customer === c), w = rows.reduce((s, x) => s + x.demandPerWeek, 0);
      const sku = rows.reduce((s, x) => s + x.demandPerWeek * Number(prod.find((p) => p.Round === rd && keyOf(p.Product) === x.sku)!['Service level (order lines)']), 0) / w;
      return { s: 1 - sku, c: 1 - Number(cu.find((x) => x.Round === rd && x.Customer === c)!['Service level (order lines)']) };
    };
    // Phần thiếu do order deadline (cộng thẳng, không co theo SKU) — deadline từng round lấy từ quyết định đã nộp
    const dlOf = (rd: number, c: string) => deadlineShortage(rd === 0 ? d.sales.contracts.find((k) => k.customer === c)!.orderDeadline : (rd === 1 ? r1 : r2).decisions.sales.customers[c].orderDeadline);
    const es: number[] = [];
    for (const c of CUST) { const z = short(0, c); for (const rd of [1, 2]) { if (rd === 2 && c === "Dominick's") continue; const y = short(rd, c); es.push(Math.log((y.c - dlOf(rd, c)) / (z.c - dlOf(0, c))) / Math.log(y.s / z.s)); } }
    expect(Math.abs(COEFFS.customerShortageExp.value - es.reduce((a, x) => a + x, 0) / es.length)).toBeLessThan(0.1);
  });
  it('reliabilityDelaySpread: giá trị hiện tại cho availability Mango + Pack R2 sát game hơn 1 (cũ) và 4', () => {
    const err = (v: number) => withCoeff('reliabilityDelaySpread', v, (dd) => {
      const x = simulate(round2Inputs(dd, r2), dd);
      return (['Mango', 'Pack'] as ComponentKey[]).reduce((s, c) => s + Math.abs(x.sc.components.find((y) => y.key === c)!.availability - r2.components[c].availability), 0);
    });
    const v = COEFFS.reliabilityDelaySpread.value;
    expect(err(v)).toBeLessThan(err(1));
    expect(err(v)).toBeLessThan(err(4));
  });
  it('materialSlScale: giá trị hiện tại cho sai số SL order lines 6 SKU (R1 + R2) nhỏ hơn 1 (cũ) và 0,3', () => {
    const err = (v: number) => withCoeff('materialSlScale', v, (dd) => [simulate(round1Inputs(dd, r1), dd), simulate(round2Inputs(dd, r2), dd)].reduce((s, x, j) => {
      const g = j === 0 ? r1.products : r2.products;
      return s + x.sc.products.reduce((t, p) => t + (p.sheet.slOrderLines.value! - g[p.sku].slOrderLines) ** 2, 0);
    }, 0));
    const v = COEFFS.materialSlScale.value;
    expect(err(v)).toBeLessThan(err(1));
    expect(err(v)).toBeLessThan(err(0.3));
  });
});

describe('Lịch sử NCC cho lập phương án (src/model/supplierHistory.ts — không dùng trong simulate)', () => {
  it('quan sát gần nhất: Tampa (chỉ R2), Philyp (R2 mới hơn R1), Miami (chỉ R1), giới hạn round', async () => {
    const { latestSupplierObservation, expectedReliability } = await import('../src/model/supplierHistory');
    expect(latestSupplierObservation('Mango', 'Tampa Fruits')!.reliability).toBe(r2.suppliers.Mango.reliability);
    expect(latestSupplierObservation('PET', 'Philyp Jones Plastics')!.round).toBe(2);
    expect(latestSupplierObservation('PET', 'Philyp Jones Plastics', 1)!.reliability).toBe(r1.suppliers.PET.reliability);
    expect(latestSupplierObservation('Orange', 'Miami Oranges')!.round).toBe(1);
    expect(latestSupplierObservation('Orange', 'Arancia d\'Espana')).toBeNull();
    // Philyp R2: 93% → 86,62%; ký lại 93% → giữ nguyên; hạ 91% → giảm 2 × COEFFS.reliabilityCutFactor điểm
    const o = latestSupplierObservation('PET', 'Philyp Jones Plastics')!;
    expect(expectedReliability(o, o.agreedReliability)).toBe(o.reliability);
    expect(expectedReliability(o, o.agreedReliability - 0.02)).toBeCloseTo(o.reliability - 0.02 * COEFFS.reliabilityCutFactor.value, 12);
  });
});

describe('Giá vốn TP/đv trong tồn (11/12: theo giá vật tư + chi phí sản xuất/đv + hàng hủy)', () => {
  it('6 SKU: (giá trị tồn ÷ tuần tồn) model/game trong ±4% (trước 11/12: chỉ theo giá vật tư, cao hơn game tới +9,5%)', () => {
    const res = simulate(round2Inputs(d, r2), d);
    for (const p of res.sc.products) {
      const q = r2.products[p.sku];
      expect(Math.abs((p.stockValue / p.sheet.stockWeeks.value!) / (q.stockValue / q.stockWeeks) - 1), p.sku).toBeLessThan(0.04);
    }
  });
});
