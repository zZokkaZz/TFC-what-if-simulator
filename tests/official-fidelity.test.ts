// VÒNG CHÍNH THỨC — "KHÔNG BỊA SỐ": đọc THẲNG data/official/TFC_Official_R0.xlsx (+ R1) bằng SheetJS và so từng ô với
// (1) dữ liệu app (src/data/official/round0.json) và (2) số app hiển thị khi KHÔNG đổi quyết định nào (simulate baseline).
// Dữ liệu trial giữ nguyên (tests/sheet-fidelity.test.ts vẫn kiểm R0 trial −7,68%).
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import trial from '../src/data/round0.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import { simulate, baselineInputs } from '../src/model/simulate';
import { purCiFromTable, salesCiFromTable } from '../src/model/ciLookup';
import { defaultTerms } from '../src/model/purchasing';
import { baselineSalesTerms } from '../src/model/sales';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const d = off as unknown as Round0Data;
const wb = XLSX.readFile('data/official/TFC_Official_R0.xlsx');
const wb1 = existsSync('data/official/TFC_Official_R1.xlsx') ? XLSX.readFile('data/official/TFC_Official_R1.xlsx') : null;
type Row = (string | number | null)[];
const rowsOf = (w: import('xlsx').WorkBook, s: string) => XLSX.utils.sheet_to_json<Row>(w.Sheets[s], { header: 1, raw: true, defval: null });
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
/** Số trong file official: dấu chấm thập phân (chuỗi "0.9443" giữ đủ chữ số) */
const num = (v: unknown) => (typeof v === 'number' ? v : Number(String(v).replace(/,/g, '')));
function tab(s: string, head: RegExp, w = wb) {
  const rows = rowsOf(w, s);
  const i = rows.findIndex((r) => head.test(str(r?.[0])));
  if (i < 0) throw new Error(`${s}: không thấy ${head}`);
  const cols = rows[i].map(str);
  const body: Row[] = [];
  for (let k = i + 1; k < rows.length && rows[k] && !rows[k].every((x) => str(x) === '') && !/^##/.test(str(rows[k][0])); k++) body.push(rows[k]);
  const c = (re: RegExp) => { const hits = cols.map((x, j) => (re.test(x) ? j : -1)).filter((j) => j >= 0); if (hits.length !== 1) throw new Error(`${s}: ${re} khớp ${hits.length} cột`); return hits[0]; };
  return { body, c };
}
const SKU: Record<string, SkuKey> = { 'Fressie Orange 1 liter': 'Orange 1L', 'Fressie Orange/Mango 1 liter': 'Mango 1L', 'Fressie Orange/Mango+C 1L': 'C-power 1L', 'Fressie Orange PET': 'Orange PET', 'Fressie Orange/C-power PET': 'C-power PET', 'Fressie Orange/Mango PET': 'Mango PET' };

const base = simulate(baselineInputs(d), d);
const fin = tab('R0_Finance', /^Round$/);
const finVal = (label: string, level?: number) => {
  const r = fin.body.find((x) => str(x[0]) === label && (level === undefined || num(x[fin.c(/^Cấp$/)]) === level));
  if (!r) throw new Error(`R0_Finance thiếu ${label}`);
  return num(r[1]);
};

describe('Official R0: dữ liệu app = đúng file Excel', () => {
  it('đánh dấu bộ dữ liệu official; trial vẫn là trial (không đè)', () => {
    expect(d.meta.dataset).toBe('official');
    expect((trial as unknown as Round0Data).meta.dataset).toBeUndefined();
    expect((trial as unknown as Round0Data).finance.totals.roi).toBeCloseTo(-0.0768, 4);
  });
  it('tổng Finance = đúng dòng game in', () => {
    const t = d.finance.totals;
    expect(t.realizedRevenue).toBe(finVal('Realized revenue'));
    expect(t.purchaseValue).toBe(finVal('Purchase value'));
    expect(t.productionCosts).toBe(finVal('Production costs'));
    expect(t.cogs).toBe(finVal('Cost of goods sold'));
    expect(t.grossMargin).toBe(finVal('Gross margin'));
    expect(t.indirectCost).toBe(finVal('Indirect cost'));
    expect(t.operatingProfit).toBe(finVal('Operating profit'));
    expect(t.investment).toBe(finVal('Investment'));
    expect(Math.round(t.roi * 10000) / 10000).toBe(finVal('ROI'));
  });
  it('mọi dòng lá Finance có trong dữ liệu app với đúng số (trừ dòng tank yard = 0 do game không in)', () => {
    const lv = fin.c(/^Cấp$/);
    const leaves = fin.body.filter((r, i) => { const next = fin.body[i + 1]; return !next || num(next[lv]) <= num(r[lv]); });
    const appLines = d.finance.lines.filter((l) => l.label !== 'Outsourcing tank yard');
    // ROI và Operating profit là dòng cấp 1 không có con nhưng là dòng tổng, không phải dòng P&L
    const leafLines = leaves.filter((x) => !['ROI', 'Operating profit'].includes(str(x[0])));
    expect(appLines.length).toBe(leafLines.length);
    for (const r of leafLines) {
      const v = num(r[1]);
      // Tên dòng app = tên game, trừ các dòng đổi tên cho khớp model (ghi rõ ở đây) và dòng theo khách / NCC
      const RENAME: Record<string, string> = { 'Bottling lines fixed costs': 'Bottling line fixed costs', 'Permanent employees': 'Permanent employees (bottling)', 'Flexible manpower': 'Flexible manpower (bottling)', Outsourcing: 'Outsourcing (bottling)', 'Interest components': 'Interest on components', 'Interest products': 'Interest on products' };
      const g = str(r[0]);
      const hit = appLines.filter((l) => l.value === v && (l.label === g || l.label === RENAME[g] || l.label.endsWith(` – ${g}`) || l.label.startsWith(`${g} (`)));
      expect(hit.length, `${str(r[0])} = ${v}`).toBeGreaterThanOrEqual(1);
    }
  });
  it('sản phẩm, BOM, nhu cầu = R0_San_pham / R0_Sales_product', () => {
    const t = tab('R0_San_pham', /^Product$/);
    for (const r of t.body) {
      const p = d.products.find((x) => x.key === SKU[str(r[0])])!;
      expect(p.name).toBe(str(r[0]));
      expect(p.basePrice).toBe(num(r[t.c(/^Basic Sales price/)]));
      expect(p.unitsPerPallet).toBe(num(r[t.c(/^Number per pallet$/)]));
      expect(p.bom.Orange).toBe(num(r[t.c(/BOM \(per unit\): Orange/)]) || 0);
      expect(p.bom['Vitamin C']).toBe(num(r[t.c(/BOM \(per unit\): Vitamin C/)]) || 0);
    }
  });
  it('thị trường NCC: 22 NCC, CI niêm yết đúng file', () => {
    const t = tab('R0_Pur_market', /^Component$/);
    expect(d.purchasing.market.length).toBe(22);
    for (const r of t.body) expect(d.purchasing.market.find((m) => m.supplier === str(r[1]))!.contractIndex).toBe(num(r[t.c(/^Offer: Contract index/)]));
  });
});

describe('Official R0: không đổi quyết định → số app hiển thị = đúng sheet', () => {
  it('ROI, Operating profit, Investment, Gross margin', () => {
    expect(base.finance.operatingProfit).toBe(finVal('Operating profit'));
    expect(base.finance.investment).toBe(finVal('Investment'));
    expect(base.finance.grossMargin).toBe(finVal('Gross margin'));
    expect(Math.round(base.finance.roi * 10000) / 10000).toBe(finVal('ROI'));
    // Realized revenue: tổng dòng con 3 khách 2.664.022 vs game in 2.664.023 (làm tròn từng dòng; ghi trong meta.notes)
    expect(Math.abs(base.finance.realizedRevenue - finVal('Realized revenue'))).toBeLessThanOrEqual(1);
  });
  it('mọi dòng P&L baseline = số R0 của dòng (không dòng nào bị model làm lệch)', () => {
    for (const r of base.finance.rows.filter((x) => !x.isTotal)) expect(Math.abs(r.value - (r.r0 ?? 0)), r.label).toBeLessThan(0.5);
  });
  it('dây chuyền, máy trộn, kho = R0_Ops_*', () => {
    const mb = tab('R0_Ops_mixing_bottling', /^Line$/);
    const L = mb.body[0];
    expect(base.ops.line.run).toBeCloseTo(num(L[mb.c(/^Run time \(hours/)]), 9);
    expect(base.ops.line.changeover).toBeCloseTo(num(L[mb.c(/^Changeover time \(hours/)]), 9);
    expect(base.ops.line.breakdown).toBeCloseTo(num(L[mb.c(/^Breakdown time \(hours/)]), 9);
    expect(base.ops.line.unused).toBeCloseTo(num(L[mb.c(/^Unused capacity \(hours/)]), 9);
    expect(base.ops.line.overtime).toBeCloseTo(num(L[mb.c(/^Overtime \(hours/)]), 9);
    expect(base.ops.line.planAdherence).toBeCloseTo(num(L[mb.c(/plan adherence/i)]), 9);
    expect(base.ops.line.startupLossEur).toBeCloseTo(num(L[mb.c(/^Start up/)]), 6);
    const mx = tab('R0_Ops_mixing_bottling', /^Mixer$/);
    expect(base.ops.mixer.cleaningShare).toBeCloseTo(num(mx.body[0][1]), 9);
    expect(base.ops.mixer.avgLotL).toBeCloseTo(num(mx.body[0][2]), 6);
    const wh = tab('R0_Ops_warehousing', /^Inbound\/Outbound$/);
    const rm = wh.body.find((r) => /^Raw materials/.test(str(r[0])))!, fg = wh.body.find((r) => /^Finished goods/.test(str(r[0])))!;
    expect(base.ops.rm.utilization).toBeCloseTo(num(rm[wh.c(/^Cube/)]), 9);
    expect(base.ops.rm.overflowShare).toBeCloseTo(num(rm[wh.c(/^Overflow/)]), 9);
    expect(base.ops.rm.hoursPerWeek).toBeCloseTo(num(rm[wh.c(/^Hours per week/)]), 9);
    expect(base.ops.fg.utilization).toBeCloseTo(num(fg[wh.c(/^Cube/)]), 9);
    expect(base.ops.fg.overflowShare).toBeCloseTo(num(fg[wh.c(/^Overflow/)]), 9);
    expect(base.ops.fg.hoursPerWeek).toBeCloseTo(num(fg[wh.c(/^Hours per week/)]), 9);
  });
  it('chi phí Ops = dòng Finance (gồm Outsourcing €66.950 — dòng mới của vòng chính thức)', () => {
    const c = (id: string) => base.ops.costs.find((x) => x.id === id)!.value;
    expect(c('lineOutsource')).toBeCloseTo(finVal('Outsourcing'), 6);
    expect(c('lineFlex')).toBeCloseTo(finVal('Flexible manpower', 4), 6);
    expect(c('rmOverflow')).toBeCloseTo(finVal('Overflow raw materials warehouse'), 6);
    expect(c('fgOverflow')).toBeCloseTo(finVal('Overflow finished goods warehouse'), 6);
    expect(c('inFlex')).toBeCloseTo(finVal('Inbound flexible manpower'), 6);
    expect(c('outFlex')).toBeCloseTo(finVal('Outbound flexible manpower'), 6);
  });
  it('Purchasing: CI, purchase value, reliability từng NL = R0_Pur_*', () => {
    const sup = tab('R0_Pur_supplier', /^Supplier\/Component$/);
    for (const pc of base.purchasing.components) {
      const r = sup.body.find((x) => str(x[0]) === pc.supplier)!;
      expect(pc.purchaseValue, pc.supplier).toBeCloseTo(num(r[sup.c(/^Purchase value/)]), 6);
      expect(pc.reliability, pc.supplier).toBeCloseTo(num(r[sup.c(/^Delivery reliability/)]), 9);
      expect(pc.contractIndex, pc.supplier).toBe(d.purchasing.contracts.find((k) => k.component === pc.key)!.contractIndex);
    }
  });
  it('Supply Chain: availability NL, SL & obsolete SKU = R0_SC_*', () => {
    const comp = tab('R0_SC_component', /^Component$/);
    for (const c of base.sc.components) {
      const r = comp.body.find((x) => (str(x[0]) === 'Pack 1L' ? 'Pack' : str(x[0])) === c.key)!;
      expect(c.availability, c.key).toBeCloseTo(num(r[comp.c(/^Component availability/)]), 9);
    }
    const prod = tab('R0_SC_product', /^Warehouse$/);
    for (const p of base.sc.products) {
      const r = prod.body.find((x) => SKU[str(x[1])] === p.sku)!;
      expect(p.slPiecesEst, p.sku).toBeCloseTo(num(r[prod.c(/^Service level \(pieces/)]), 9);
      expect(p.obsoleteEst, p.sku).toBeCloseTo(num(r[prod.c(/^Obsoletes \(%\)/)]), 9);
    }
  });
  it('Sales: SL order lines, penalty, contracted từng khách; SL outbound = dashboard', () => {
    const cu = tab('R0_Sales_customer', /^Customer$/);
    for (const c of base.sales.customers) {
      const r = cu.body.find((x) => str(x[0]) === c.customer)!;
      expect(c.slOrderLines, c.customer).toBeCloseTo(num(r[cu.c(/^Service level \(order lines/)]), 9);
      expect(c.penalty, c.customer).toBe(finVal(c.customer, 4));
      expect(c.contracted, c.customer).toBe(finVal(c.customer, 3));
    }
    const dash = rowsOf(wb, 'R0_Sales_dashboard');
    const i = dash.findIndex((r) => /Service level outbound order lines/.test(str(r[0])) && /^##/.test(str(r[0])));
    expect(base.sales.slOutbound).toBeCloseTo(num(dash[i + 2][3]) / 100, 9);
  });
});

describe('Official: luật trial kiểm lại bằng số vòng chính thức (R0)', () => {
  it('Interest = 7,5% × Payment terms (15%/năm ÷ 2) — đúng như trial', () => {
    expect(finVal('Interest', 2) / finVal('Payment terms')).toBeCloseTo(0.075, 4);
  });
  it('Payment terms = phải thu − phải trả, đúng công thức hiệu chỉnh trial R2 (khớp ±1 €)', () => {
    // Phải thu = contracted sales khách ÷ 26 × payment term khách; phải trả NCC "When ordering" = (payment term × 5 − lead time ngày) ÷ 5 tuần (được âm),
    // "At delivery" = payment term; × purchase value ÷ 26. Official R0: 430.560 − 5.278 = 425.283 (game 425.283).
    const ar = d.sales.contracts.reduce((s, k) => s + (finVal(k.customer, 3) / 26) * k.paymentTermWeeks, 0);
    const ap = d.purchasing.contracts.reduce((s, k) => {
      const sp = d.purchasing.specs.find((x) => x.supplier === k.supplier)!;
      const w = sp.startPaymentTerm === 'When ordering' ? (k.paymentTermWeeks * 5 - k.leadTimeDays) / 5 : k.paymentTermWeeks;
      return s + (finVal(k.supplier, 4) / 26) * w;
    }, 0);
    expect(Math.abs(ar - ap - finVal('Payment terms'))).toBeLessThan(1);
  });
  it('Penalty khách = contracted × (1 − attained CI ÷ CI) — như trial (±0,3% do attained CI làm tròn 3 số)', () => {
    const cu = tab('R0_Sales_customer', /^Customer$/);
    for (const k of d.sales.contracts) {
      const att = num(cu.body.find((x) => str(x[0]) === k.customer)![cu.c(/^Attained contract index/)]);
      const est = -finVal(k.customer, 3) * (1 - att / k.contractIndex);
      expect(Math.abs(est / finVal(k.customer, 4) - 1), k.customer).toBeLessThan(0.003);
    }
  });
  it('Lãi tồn kho (components + products) = 7,5% × Stock', () => {
    expect((finVal('Interest components') + finVal('Interest products')) / finVal('Stock')).toBeCloseTo(0.075, 4);
  });
  it('Phí cố định theo luật: pallet €200/năm × 0,5; FTE €40.000/năm × 0,5; dây chuyền 3 ca × 5 người', () => {
    expect(finVal('Pallet locations raw materials warehouse')).toBe(d.ops.decisions.rmPalletLocations * 100);
    expect(finVal('Pallet locations finished goods warehouse')).toBe(d.ops.decisions.fgPalletLocations * 100);
    expect(finVal('Inbound permanent employees')).toBe(d.ops.decisions.rmFte * 20000);
    expect(finVal('Outbound permanent employees')).toBe(d.ops.decisions.fgFte * 20000);
    expect(finVal('Permanent employees', 4)).toBe(d.ops.decisions.shifts * 5 * 20000);
    expect(finVal('Machines')).toBe(312500 + 500000); // Fruitmix MQ + Swiss Fill 1 (R0_Ops_machines)
  });
});

describe.runIf(!!wb1)('Official R1: bảng CI Negotiate (R1_*_negotiate)', () => {
  it('kiểm cộng dồn: model tính CI tổ hợp bằng cộng từng ô = CI game đo được (6 tổ hợp NCC, 4 tổ hợp khách)', () => {
    const terms0 = baselineSalesTerms(d);
    const sc = d.ciTables!.combos.filter((x) => x.kind === 'sales');
    expect(sc.length).toBe(4);
    const cases: [string, Record<string, unknown>][] = [
      ['SAVE', { paymentTermWeeks: 3, serviceLevel: 0.92 }],
      ['SAVE', { shelfLife: 0.8, orderDeadline: '17.00', tradeUnit: 'Pallet layer' }],
      ['Convi', { paymentTermWeeks: 5, serviceLevel: 0.92 }],
      ['Convi', { shelfLife: 0.8, orderDeadline: '14.00', tradeUnit: 'Box' }],
    ];
    cases.forEach(([cu, p], i) => {
      const k = d.sales.contracts.find((x) => x.customer === cu)!;
      const got = salesCiFromTable(cu, { ...terms0[cu], ...p } as never, terms0[cu], k.contractIndex, d)!;
      const game = sc.filter((x) => x.who === cu)[i % 2].ci;
      expect(Math.abs(got - game), `${cu} ${JSON.stringify(p)}`).toBeLessThanOrEqual(0.00011); // CI màn hình 0,9442 vs Calculate 0,9443
    });
    // Tổ hợp R1 (6). Từ 12/12 bảng có thêm 21 tổ hợp R2_Pur_negotiate (gắn "R2:", kiểm ở tests/r2-pur-ci.test.ts)
    const pc = d.ciTables!.combos.filter((x) => x.kind === 'purchasing' && !x.what.startsWith('R2:'));
    expect(pc.length).toBe(6);
    const pcases: [string, string, Record<string, unknown>][] = [
      ['Pack', 'Tight', { quality: 'Poor', paymentTermWeeks: 1 }],
      ['Pack', 'Tight', { deliveryWindow: '1 week', tradeUnit: 'FTL', agreedReliability: 0.9 }],
      ['Pack', 'Tight', { paymentTermWeeks: 8, deliveryWindow: '4 hours', quality: 'Middle' }],
      ['Mango', 'Bio Mango', { quality: 'High', deliveryWindow: '2 days' }],
      ['Mango', 'Bio Mango', { tradeUnit: 'Tank', paymentTermWeeks: 1, agreedReliability: 0.98 }],
      ['Mango', 'Bio Mango', { quality: 'Middle', deliveryWindow: '1 day', paymentTermWeeks: 8 }],
    ];
    pcases.forEach(([c, s, p], i) => {
      const listed = defaultTerms(d, c as never, s);
      expect(purCiFromTable(c as never, s, { ...listed, ...p } as never, listed, d)!).toBeCloseTo(pc[i].ci, 6);
    });
  });
  // Sửa kỳ vọng 12/12 (Antigravity R2 #2): trước đây coi "reliability 100% → CI ≈ 3" là lỗi hiển thị và loại khỏi bảng → web ra CI ≈ 0,98
  // khi nhập 100% (ROI ảo +7 điểm). Bằng chứng giữ: mentor "CI theo agreed reliability … 100% thì nhảy" (notes/mentor_sharing_phan_tich.md #15),
  // R1 + R2 Negotiate đo lại ra 2,77–3,02 ở cả 5 NCC đang dùng. CI > 2 CHỈ ở mức đúng 100%; mức khác không nội suy qua bước nhảy.
  it('reliability 100% → CI ≈ 3 (bước nhảy của game, chỉ ở đúng 100%); NCC chưa đổi điều khoản → CI niêm yết', () => {
    const big = d.ciTables!.purchasing.filter((x) => x.ci >= 2);
    expect(big.length).toBeGreaterThan(0);
    expect(big.every((x) => x.field === 'agreedReliability' && x.value === 1 && x.ci < 3.5)).toBe(true);
    const listed = defaultTerms(d, 'Orange', 'Squeeze');
    expect(purCiFromTable('Orange', 'Squeeze', listed, listed, d)).toBeCloseTo(0.966, 6);
    const lg = defaultTerms(d, 'Orange', 'Laranja Grande');
    const at100 = purCiFromTable('Orange', 'Laranja Grande', { ...lg, agreedReliability: 1 }, lg, d);
    expect(at100 === null || at100 > 2).toBe(true);
    expect(purCiFromTable('Orange', 'Squeeze', { ...listed, agreedReliability: 0.99 }, listed, d) ?? 0).toBeLessThan(1.1);
  });
  it('quyết định Round 1 đang nhập = R0 (đội chưa sửa): không có ghi chú "R1 khác R0"', () => {
    expect((d.meta.notes ?? []).filter((x) => /R1 khác R0/.test(x))).toEqual([]);
  });
});
