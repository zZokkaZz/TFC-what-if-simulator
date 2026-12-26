// ROUND 3: lựa chọn mới nối vào model (ASSUMPTIONS mục 66). Phí / hệ số so với data.newOptionsR3 (chép từ Excel, tests/official-r3-data.test.ts kiểm file).
import { describe, expect, it } from 'vitest';
import off from '../src/data/official/round0.json';
import trial from '../src/data/round0.json';
import r3j from '../src/data/official/round3.json';
import r2q from '../src/data/official/round2_results.json';
import type { Round0Data } from '../src/data/types';
import type { OfficialR3Data } from '../src/data/officialR3Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Inputs } from '../src/model/types';
import { COEFFS } from '../src/model/assumptions';
import { baselineInputs } from '../src/model/baseline';
import { gameForecastPctR3, officialR3StartInputs } from '../src/model/officialR2';
import { OUTSOURCE_TYPES } from '../src/model/round3';
import { COMPONENTS } from '../src/model/purchasing';
import { simulate } from '../src/model/simulate';
import { crossWarnings } from '../src/model/warnings';
import { leanR3, validateDept } from '../src/sync/limits';
import { makeSanitizer } from '../src/sync/sanitize';
import { before2212, before2412, truocR3KQ } from './truoc2212';

const d = off as unknown as Round0Data, r3 = r3j as unknown as OfficialR3Data, o = d.newOptionsR3!;
const start = officialR3StartInputs(d, r3, r2q as unknown as OfficialR1Results);
const base = simulate(start, d);
const run = (f: (i: Inputs) => void) => { const i = structuredClone(start); f(i); return simulate(i, d); };
const row = (r: typeof base, re: RegExp) => r.finance.rows.filter((x) => re.test(x.label)).reduce((s, x) => s + x.value, 0);

describe('dữ liệu và mặc định', () => {
  it('newOptionsR3 = round3.json; bộ trial không có lựa chọn R3', () => {
    expect(o.weeklyDemand).toEqual(Object.fromEntries(r3.sales.forecasting.map((f) => [f.sku, f.weeklyDemand])));
    expect((trial as unknown as Round0Data).newOptionsR3).toBeUndefined();
    expect('inflatePet' in baselineInputs(trial as unknown as Round0Data).ops).toBe(false);
  });
  it('mọi ô R3 mặc định tắt; bỏ hẳn ô R3 khỏi bộ quyết định → kết quả y hệt', () => {
    const b = baselineInputs(d), i = structuredClone(b);
    expect([b.ops.inflatePet, b.ops.outsourceFg]).toEqual([false, 'None']);
    delete i.ops.inflatePet; delete i.ops.outsourceFg; delete i.ops.mccPartner; delete i.purchasing.vmi; delete i.purchasing.supplierDevelopment;
    for (const t of Object.values(i.sales.customers)) delete t.vmi;
    expect(simulate(i, d).finance.rows).toEqual(simulate(b, d).finance.rows);
  });
  it('bộ R3 đang nhập: forecast web quy đổi đúng 0% ở game R3, cùng số forecast = Weekly demand R3', () => {
    for (const f of r3.sales.forecasting) {
      expect(gameForecastPctR3(d, f.sku, start.sales.forecastPct[f.sku]!), f.sku).toBeCloseTo(f.pct, 9);
      expect(base.forecast.products.find((p) => p.sku === f.sku)!.forecast!, f.sku).toBeCloseTo(f.weeklyDemand * (1 + f.pct), 3);
    }
    for (const dep of ['ops', 'sc', 'purchasing', 'sales'] as const) expect(validateDept(dep, start[dep]), dep).toEqual([]);
  });
});

describe('thuê ngoài kho thành phẩm', () => {
  // Bản 25/12 (lúc nộp Round 3): chỉ biểu phí. Hóa đơn thật có thêm 6 phút công mỗi pallet và tách hai dòng: tests/hieu-chinh-r3kq.test.ts
  for (const t of ['Conventional', 'Automated', 'MCC'] as const) it(`${t}: hết phí kho tự làm, trả đúng biểu phí`, () => truocR3KQ(() => {
    const base = simulate(start, d), r = run((i) => { i.ops.outsourceFg = t; }), x = r.ops.fgOutsource!, f = t === 'MCC' ? o.outsourceFg.Automated : o.outsourceFg[t];
    for (const re of [/^Pallet locations finished/, /^Overflow finished/, /^Outbound permanent/, /^Outbound flexible/]) expect(row(r, re), String(re)).toBe(0);
    expect(x.storage).toBeCloseTo(x.avgPallets * f.perPalletDay * COEFFS.outsourceFgDays.value, 6);
    expect(x.inbound).toBeCloseTo(x.palletsIn * f.perPalletIn, 6);
    expect(x.outbound).toBeCloseTo(x.orderLines * f.perOrderLineOut, 6);
    expect(x.fixedFee).toBe(t === 'MCC' ? o.outsourceFg.MCC.feePerYear / 2 : 0);
    expect(row(r, /^Outsourcing finished goods/)).toBeCloseTo(x.total, 6);
    expect(r.finance.realizedRevenue).toBeCloseTo(base.finance.realizedRevenue, 6);
    // đổi chỗ / FTE kho TP không còn tác dụng
    const r2 = run((i) => { i.ops.outsourceFg = t; i.ops.fgFte = 0; i.ops.fgPalletLocations = 0; });
    expect(r2.finance.operatingProfit).toBeCloseTo(r.finance.operatingProfit, 6);
  }));
  it('tồn TP giảm thì phí lưu giảm', () => {
    const a = run((i) => { i.ops.outsourceFg = 'Conventional'; });
    const b = run((i) => { i.ops.outsourceFg = 'Conventional'; for (const p of Object.values(i.sc.products)) p.safetyStockWeeks *= 0.8; });
    expect(b.ops.fgOutsource!.storage).toBeLessThan(a.ops.fgOutsource!.storage);
  });
});

describe('tự thổi chai PET', () => {
  const r = run((i) => { i.ops.inflatePet = true; });
  const pet = (x: typeof base) => x.purchasing.components.find((c) => c.key === 'PET')!;
  it('phí ½ năm, vốn vào Machines, chỉ giá hàng PET × hệ số', () => {
    expect(row(r, /^Inflate PET/)).toBeCloseTo(o.inflatePet.feePerYear / 2, 6);
    expect(row(r, /^Machines$/) - row(base, /^Machines$/)).toBeCloseTo(o.inflatePet.investment, 6);
    // giá hàng (chưa gồm vận chuyển) × hệ số game; "giá thực trả" của game gồm cả vận chuyển nên giảm nhiều hơn
    expect(pet(r).basePrice / pet(base).basePrice).toBeCloseTo(o.inflatePet.priceFactor, 9);
    expect(pet(r).goodsValue / pet(r).amountPurchased / (pet(base).goodsValue / pet(base).amountPurchased)).toBeCloseTo(o.inflatePet.priceFactor, 6);
    // Orange không đổi giá: so ở cỡ đơn tròn bồn (bản trước 24/12); cỡ đơn không tròn thì phí xe / lít nhích 0,0001% theo lượng dùng
    const [a, b] = before2412(() => [run((i) => { i.ops.inflatePet = true; }), run(() => {})]).map((x) => x.purchasing.components.find((c) => c.key === 'Orange')!.pricePaid);
    expect(a).toBeCloseTo(b, 9);
  });
  it('kho NL và phí vận chuyển giảm; doanh thu gộp hợp đồng không đổi', () => {
    expect(r.ops.rm.avgPallets).toBeLessThan(base.ops.rm.avgPallets);
    expect(pet(r).transportCost).toBeLessThan(pet(base).transportCost);
    expect(row(r, /^Contracted sales/)).toBeCloseTo(row(base, /^Contracted sales/), 6);
  });
});

describe('VMI, supplier development, promotion horizon', () => {
  for (const k of r3.sales.contracts) it(`VMI ${k.customer} = tự đổi deadline 14.00 + Pallet, cộng đúng phí ½ năm`, () => {
    const r = run((i) => { i.sales.customers[k.customer].vmi = true; });
    const cu = r.sales.customers.find((c) => c.customer === k.customer)!;
    expect(cu.terms.orderDeadline).toMatch(/14/); expect(cu.terms.tradeUnit).toBe('Pallet');
    const same = run((i) => { Object.assign(i.sales.customers[k.customer], { orderDeadline: cu.terms.orderDeadline, tradeUnit: cu.terms.tradeUnit }); });
    expect(same.finance.operatingProfit - r.finance.operatingProfit).toBeCloseTo(o.vmiCustomer.feePerYear / 2, 6);
  });
  for (const k of r3.purchasing.contracts) it(`VMI ${k.supplier}: CI giảm đúng số đo, trả đúng phí ½ năm`, () => {
    const r = run((i) => { i.purchasing.vmi = { [k.component]: true }; });
    const ci = (x: typeof base) => x.purchasing.components.find((c) => c.key === k.component)!.contractIndex;
    expect(ci(r) - ci(base)).toBeCloseTo(o.vmiSupplier.ciDelta[k.supplier] ?? 0, 9);
    expect(r.purchasing.vmiFee).toBe(o.vmiSupplier.feePerYear / 2);
    const s = run((i) => { i.purchasing.supplierDevelopment = { [k.component]: true }; });
    expect(base.finance.operatingProfit - s.finance.operatingProfit).toBeCloseTo(o.supplierDevelopment.feePerYear / 2, 6);
  });
  for (const [c, h] of Object.entries(o.promotionHorizon)) it(`horizon ${c}: CI đổi đúng số đo Round 3`, () => {
    for (const [lv, v] of Object.entries(h.ci)) {
      const r = run((i) => { i.sales.customers[c].promotionHorizon = lv; });
      const at = (x: typeof base) => x.sales.customers.find((y) => y.customer === c)!.contractIndex;
      expect(at(r) - at(base), lv).toBeCloseTo(v - h.ci[start.sales.customers[c].promotionHorizon], 9);
    }
  });
});

describe('đồng bộ và mọi tổ hợp', () => {
  it('bản ghi không có ô R3 khi tất cả tắt; bật thì giữ; đọc lại ra đúng bộ', () => {
    const san = makeSanitizer(baselineInputs(d));
    const on = structuredClone(start);
    on.ops.outsourceFg = 'MCC'; on.ops.inflatePet = true; on.purchasing.vmi = { Orange: true }; on.sales.customers.SAVE.vmi = true;
    expect(JSON.stringify(['ops', 'purchasing', 'sales'].map((k) => leanR3(k as 'ops', start[k as 'ops'])))).not.toMatch(/inflatePet|outsourceFg|mccPartner|vmi|supplierDevelopment/);
    for (const i of [start, on]) for (const k of ['ops', 'purchasing', 'sales'] as const) {
      expect(validateDept(k, i[k]), k).toEqual([]);
      const back = san(k, leanR3(k, i[k]));
      expect(simulate({ ...i, [k]: back } as Inputs, d).finance.operatingProfit, k).toBeCloseTo(simulate(i, d).finance.operatingProfit, 6);
    }
    expect((san('sales', leanR3('sales', on.sales)) as Inputs['sales']).customers.SAVE.vmi).toBe(true);
    expect(validateDept('ops', { ...start.ops, outsourceFg: 'Khác' }).length).toBe(1);
  });
  it('200 tổ hợp ô R3 (cả hai đời model): số hữu hạn, P&L cộng khớp', () => {
    let a = 7; const r = () => (a = (a * 48271) % 2147483647) / 2147483647;
    const f = () => {
      for (let n = 0; n < 100; n++) {
        const i = structuredClone(start);
        i.ops.inflatePet = r() < 0.5; i.ops.outsourceFg = OUTSOURCE_TYPES[Math.floor(r() * 4)];
        i.ops.rmPalletLocations = Math.floor(r() * 500); i.ops.rmFte = Math.floor(r() * 4); i.ops.fgPalletLocations = Math.floor(r() * 2000);
        i.purchasing.vmi = Object.fromEntries(COMPONENTS.map((c) => [c, r() < 0.5]));
        i.purchasing.supplierDevelopment = Object.fromEntries(COMPONENTS.map((c) => [c, r() < 0.3]));
        for (const t of Object.values(i.sales.customers)) { t.vmi = r() < 0.5; t.promotionHorizon = ['Short', 'Middle', 'Long'][Math.floor(r() * 3)]; }
        const F = simulate(i, d).finance;
        for (const x of F.rows) expect(Number.isFinite(x.value), x.label).toBe(true);
        expect(F.grossMargin - F.indirectCost).toBeCloseTo(F.operatingProfit, 4);
        expect(F.operatingProfit / F.investment).toBeCloseTo(F.roi, 9);
      }
    };
    f(); before2212(f);
  });
  it('có cảnh báo cho thuê ngoài, tự thổi chai, VMI khách, supplier development', () => {
    const i = structuredClone(start);
    i.ops.outsourceFg = 'Conventional'; i.ops.inflatePet = true; i.sales.customers.SAVE.vmi = true; i.purchasing.supplierDevelopment = { Orange: true };
    const ids = crossWarnings(d, start, i, simulate(i, d), base).map((w) => w.id);
    for (const id of ['r3-outsource', 'r3-inflate', 'r3-vmi-cust', 'r3-supdev']) expect(ids).toContain(id);
  });
});
