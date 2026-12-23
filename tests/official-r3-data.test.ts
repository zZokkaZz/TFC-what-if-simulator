// ROUND 3 CHÍNH THỨC (trước khi nộp): src/data/official/round3.json phải = data/official/TFC_Official_R3.xlsx, và những điều đã báo
// người dùng ở notes/R3_official_doc_file.md (cái mới, cái đổi so với R2) phải còn đúng với dữ liệu.
// Đọc thẳng Excel (không qua script build) rồi so — LUẬT SỐ 1: số game chép nguyên. Phần nối vào model: tests/round3-options.test.ts.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import r3j from '../src/data/official/round3.json';
import type { SkuKey } from '../src/data/types';
import type { OfficialR3Data } from '../src/data/officialR3Types';
import { ciMax, diffs, soO } from '../scripts/so-r3-r2';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const wb = XLSX.readFile('data/official/TFC_Official_R3.xlsx');
type Cell = string | number | boolean | null;
const rows = (name: string): Cell[][] => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[name], { header: 1, raw: true, defval: null, blankrows: false });
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const r3 = r3j as unknown as OfficialR3Data;
const SKU_NAME: Record<SkuKey, string> = {
  'Orange 1L': 'Fressie Orange 1 liter', 'Mango 1L': 'Fressie Orange/Mango 1 liter', 'C-power 1L': 'Fressie Orange/Mango+C 1L',
  'Orange PET': 'Fressie Orange PET', 'C-power PET': 'Fressie Orange/C-power PET', 'Mango PET': 'Fressie Orange/Mango PET',
};
const SKUS = Object.keys(SKU_NAME) as SkuKey[];
/** Bảng có tiêu đề ở dòng có ô đầu = head → hàm lấy ô theo tên cột chính xác. */
const tab = (name: string, head: string) => {
  const t = rows(name), i = t.findIndex((r) => str(r[0]) === head), h = t[i].map(str);
  return { body: t.slice(i + 1), at: (r: Cell[], col: string) => { const j = h.indexOf(col); if (j < 0) throw new Error(`${name}: thiếu cột "${col}" (${h.join(' | ')})`); return r[j]; } };
};
const yes = (v: Cell) => v === true || /^(✓|có)/i.test(str(v));

describe('round3.json = file Excel', () => {
  it('không đọc, không liệt kê tab inbox', () => {
    expect(r3.meta.sheets.some((s) => /inbox/i.test(s))).toBe(false);
    expect(JSON.stringify(r3)).not.toMatch(/_inbox/i);
  });
  it('Operations: mọi ô ở R3_Ops_decisions, giá trị R3 và R2 chép nguyên', () => {
    const t = tab('R3_Ops_decisions', 'Màn hình'), body = t.body.filter((r) => str(t.at(r, 'Tên ô')));
    expect(r3.ops.cells.length).toBe(body.length);
    const v = (x: Cell) => (str(x) === '✓' ? true : str(x) === '✗' ? false : typeof x === 'number' ? x : str(x) || null);
    r3.ops.cells.forEach((c, k) => {
      const col = rows('R3_Ops_decisions').find((r) => str(r[0]) === 'Màn hình')!.map(str), j3 = col.findIndex((x) => x.startsWith('Giá trị Round 3')), j2 = col.indexOf('Giá trị Round 2');
      expect([c.screen, c.field, c.r3, c.r2], `dòng ${k}`).toEqual([str(body[k][0]), str(t.at(body[k], 'Tên ô')), v(body[k][j3]), v(body[k][j2])]);
    });
  });
  it('4 dây chuyền, 3 máy trộn: thông số từng cột', () => {
    const t = rows('R3_Ops_machines');
    const pick = (mark: string) => { const i = t.findIndex((r) => r.some((x) => str(x) === mark)); return { h: t[i].map(str), t }; };
    const L = pick('Bottling line type').h, M = pick('Mixer type').h;
    const col = (h: string[], re: RegExp) => h.findIndex((x) => re.test(x));
    for (const l of r3.ops.lines) {
      const r = t.find((x) => str(x[0]) === 'Bottling line' && str(x[1]) === l.name)!;
      expect([l.capacityLph, l.operators, l.costsPerYear, l.investment, l.formulaChangeoverH, l.sizeChangeoverH, l.startupLoss], l.name)
        .toEqual([/^Capacity/, /^Number of operators$/, /^Costs per annum$/, /^Investment$/, /^Formula changeover/, /^Size changeover/, /^Start up productivity loss$/].map((re) => r[col(L, re)]));
    }
    for (const m of r3.ops.mixers) {
      const r = t.find((x) => str(x[0]) === 'Mixer' && str(x[1]) === m.name)!;
      expect([m.batchMinL, m.batchMaxL, m.costsPerYear, m.investment, m.cleaningHours], m.name).toEqual([/^Technical batch minimum/, /^Maximum lot size/, /^Yearly costs$/, /^Investment$/, /^Cleaning time/].map((re) => r[col(M, re)]));
    }
    expect([r3.ops.lines.length, r3.ops.mixers.length]).toEqual([4, 3]);
  });
  it('Supply Chain: 5 nguyên liệu, 6 SKU, frozen period; 45 lần chạy interval tool từng số', () => {
    const d = tab('R3_SC_decisions', 'Màn hình').body;
    const g = (screen: string, obj: RegExp, f: RegExp) => { const r = d.filter((x) => str(x[0]) === screen && obj.test(str(x[1])) && f.test(str(x[2]))); expect(r.length).toBe(1); return tab('R3_SC_decisions', 'Màn hình').at(r[0], 'Giá trị Round 3'); };
    for (const [c, v] of Object.entries(r3.sc.components)) expect([v.safetyStockWeeks, v.lotSizeWeeks], c).toEqual([g('component', new RegExp(`^${c}`), /^Safety stock/), g('component', new RegExp(`^${c}`), /^Lot size/)]);
    for (const s of SKUS) { const o = { test: (x: string) => x === SKU_NAME[s] } as RegExp; expect([r3.sc.products[s].productionIntervalDays, r3.sc.products[s].safetyStockWeeks], s).toEqual([g('product', o, /^Production interval/), g('product', o, /^Safety stock/)]); }
    const t = rows('R3_SC_interval_tool'), h = t.findIndex((r) => str(r[0]) === 'Lần'), H = t[h].map(str), body = t.slice(h + 1).filter((r) => typeof r[0] === 'number');
    expect(r3.sc.intervalTries.length).toBe(45); expect(body.length).toBe(45);
    r3.sc.intervalTries.forEach((x, k) => {
      expect(SKUS.map((s) => x.intervals[s]), `lần ${x.no}`).toEqual(SKUS.map((s) => body[k][H.findIndex((y) => y.replace(/^Interval /, '') === SKU_NAME[s])]));
      expect([x.stockCosts, x.startupLoss, x.changeoverCosts, x.totalCosts, x.runH, x.formulaChangeoverH, x.sizeChangeoverH, x.totalH, x.utilization], `lần ${x.no}`).toEqual(body[k].slice(8, 17));
    });
  });
  it('Purchasing: 5 hợp đồng, 22 NCC, mọi dòng Negotiate', () => {
    const c = tab('R3_Pur_decisions', 'Component');
    for (const k of r3.purchasing.contracts) {
      const r = c.body.find((x) => str(c.at(x, 'Supplier')) === k.supplier)!;
      expect([k.contractIndex, k.quality, k.tradeUnit, k.deliveryWindow, k.vmi, k.supplierDevelopment], k.supplier)
        .toEqual([c.at(r, 'Contract index'), str(c.at(r, 'Quality')), str(c.at(r, 'Trade unit')), str(c.at(r, 'Delivery window')), yes(c.at(r, 'VMI with suppliers')), yes(c.at(r, 'Supplier development'))]);
    }
    const m = tab('R3_Pur_market', 'Component'), mb = m.body.filter((r) => str(r[1]) && typeof m.at(r, 'Contract index (niêm yết)') === 'number');
    expect(r3.purchasing.market.length).toBe(22); expect(mb.length).toBe(22);
    r3.purchasing.market.forEach((x, k) => expect([x.supplier, x.contractIndex, x.leadTimeDays, x.agreedReliability, x.freeCapacity, x.basicContractIndex, x.costsPerShipment, x.certification], x.supplier)
      .toEqual([str(mb[k][1]), m.at(mb[k], 'Contract index (niêm yết)'), m.at(mb[k], 'Lead time (days)'), m.at(mb[k], 'Agreed delivery reliability (%)'), m.at(mb[k], 'Free capacity'), m.at(mb[k], 'popup: Basic contract index'), m.at(mb[k], 'popup: Costs per shipment'), yes(m.at(mb[k], 'Certification'))]));
    const g = tab('R3_Pur_negotiate', 'Nguyên liệu'), gb = g.body.filter((r) => str(r[1]) && str(g.at(r, 'Tổ hợp (ô đã đổi so với gốc)')) && /^(Pack|PET|Orange|Mango|Vitamin C)/.test(str(r[0])));
    expect(r3.purchasing.negotiate.length).toBe(gb.length);
    const num = (v: Cell) => (typeof v === 'number' ? v : null);
    r3.purchasing.negotiate.forEach((x, k) => expect([x.supplier, x.change, x.ci], `dòng ${k}`).toEqual([str(gb[k][1]), str(gb[k][2]), num(gb[k][3])]));
  });
  it('Sales: 3 hợp đồng, forecasting, mọi dòng Negotiate', () => {
    const c = tab('R3_Sales_decisions', 'Khách');
    for (const k of r3.sales.contracts) {
      const r = c.body.find((x) => str(x[0]) === k.customer)!;
      expect([k.contractIndex, k.serviceLevel, k.promotionalPressure, k.promotionHorizon], k.customer).toEqual([c.at(r, 'Contract index'), c.at(r, 'Service level (%)'), str(c.at(r, 'Promotional pressure')), str(c.at(r, 'Promotion horizon'))]);
    }
    const f = tab('R3_Sales_forecast', 'SKU');
    for (const x of r3.sales.forecasting) { const r = f.body.find((y) => str(y[0]) === SKU_NAME[x.sku])!; expect([x.weeklyDemand, x.pct, x.forecast], x.sku).toEqual([f.at(r, 'Weekly demand'), f.at(r, 'Increase or decrease (%)'), f.at(r, 'Forecast')]); }
    const g = tab('R3_Sales_negotiate', 'Khách'), gb = g.body.filter((r) => ['Super', 'Convi', 'SAVE'].includes(str(r[0])) && str(r[1]));
    expect(r3.sales.negotiate.length).toBe(gb.length);
    r3.sales.negotiate.forEach((x, k) => expect([x.customer, x.item, x.ci], `dòng ${k}`).toEqual([str(gb[k][0]), str(gb[k][1]), typeof gb[k][4] === 'number' ? gb[k][4] : null]));
  });
  it('phí của lựa chọn mới: mỗi số đều nằm trong chữ của file', () => {
    const O = r3.newOptions, ops = rows('R3_Ops_moi');
    const cost = (re: RegExp) => str(ops.find((r) => re.test(str(r[0])))![3]);
    const en = (x: number) => x.toLocaleString('en-US');
    for (const x of [O.inflatePet.feePerYear, O.inflatePet.investment]) expect(cost(/Inflate PET/)).toContain(en(x));
    for (const [k, t] of [['Conventional', O.outsourceFg.Conventional], ['Automated', O.outsourceFg.Automated]] as const) for (const x of [t.perPalletDay, t.perPalletIn, t.perOrderLineOut]) expect(cost(new RegExp(`= ${k}$`)), k).toContain(x.toFixed(2));
    expect(cost(/= MCC$/)).toContain(en(O.outsourceFg.MCC.feePerYear));
    const pur = rows('R3_Pur_moi');
    expect(str(pur.find((r) => /> Supplier development$/.test(str(r[0])))![3])).toContain(String(O.supplierDevelopment.feePerYear));
    expect(str(pur.find((r) => /> VMI with suppliers$/.test(str(r[0])))![3])).toContain(String(O.vmiSupplier.feePerYear));
    expect([O.inflatePet.priceFactor, O.inflatePet.spaceFactor]).toEqual([1 / 2, 1 / 10]); // "giá bằng 1/2 chai làm sẵn, chiếm 1/10 chỗ"
    for (const [c, x] of Object.entries(O.vmiCustomer.ci)) expect(x.off, c).toBe(r3.sales.contracts.find((k) => k.customer === c)!.contractIndex);
  });
});

describe('So với Round 2 (scripts/so-r3-r2.ts, không dùng model)', () => {
  const of = (nhom: string) => diffs.filter((x) => x.nhom === nhom);
  it('đã so đủ: 29 ô quyết định, 30 ô hợp đồng NCC, 484 ô thị trường, 132 + 181 mức CI', () => {
    expect([soO['Quyết định'], soO['Hợp đồng NCC'], soO['Thị trường NCC'], ciMax.salesN, ciMax.purN]).toEqual([29, 30, 484, 132, 181]);
  });
  it('ô đang nhập = bộ đã nộp R2; khác duy nhất: forecast 6 SKU về 0%', () => {
    expect(of('Quyết định')).toEqual([]); expect(of('Hợp đồng NCC')).toEqual([]);
    expect(of('Bảng so round trong file').length).toBe(6);
    for (const x of of('Bảng so round trong file')) expect(x.o).toMatch(/Forecast/);
    expect(r3.sales.forecasting.every((f) => f.pct === 0)).toBe(true);
  });
  it('5 ô mới, đều đang tắt', () => {
    expect(of('Ô mới').length).toBe(5);
    const o = r3.ops.decisions;
    expect([o.inflatePet, o.outsourceFg, o.mccPartner]).toEqual([false, 'None', null]);
    expect(r3.purchasing.contracts.some((c) => c.vmi || c.supplierDevelopment) || r3.sales.contracts.some((c) => c.vmi)).toBe(false);
  });
  it('bảng CI khách và NCC không đổi một mức nào', () => {
    expect(ciMax.sales).toBeLessThan(1e-9); expect(ciMax.pur).toBeLessThan(1e-9);
    expect(of('CI khách')).toEqual([]); expect(of('CI NCC')).toEqual([]);
  });
  it('danh sách dây chuyền: mất Swiss Fill 2, thêm TopSpeed 2 (thông số = TopSpeed 1)', () => {
    expect(of('Máy').map((x) => x.o).sort()).toEqual(['Swiss Fill 2', 'TopSpeed 2']);
    const strip = (n: string) => { const { name: _n, status: _s, description: _d, ...x } = r3.ops.lines.find((l) => l.name === n)!; return x; };
    expect(strip('TopSpeed 2')).toEqual(strip('TopSpeed 1'));
  });
  it('22 NCC: chỉ 4 NCC đang dùng khác R2, đúng ở CI và mức cam kết đội đã tự hạ', () => {
    expect([...new Set(of('Thị trường NCC').map((x) => x.o.split(' · ')[0].split('|')[1]))].sort()).toEqual(['C Plus Plus', 'Squeeze', 'Tight', 'Transparant']);
    expect(of('Thị trường NCC').every((x) => /Contract index|Agreed delivery reliability/.test(x.o))).toBe(true);
  });
  it('số tài chính R2 chép trong file R3 = kết quả R2 đã lưu', () => { expect(of('Tài chính R2')).toEqual([]); });
});
