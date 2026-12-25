// Hạn dùng hứa riêng từng khách (25/12/2026, ASSUMPTIONS 70): COEFFS.shelfLifeByCustomer, bảng shelfOwn / shelfBy của scripts/do-nhay-r2.ts.
// Mọi vòng đã chơi đều hứa ba khách BẰNG NHAU nên chưa có số game; test khóa luật, hướng, và việc bằng nhau thì không số nào đổi.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import t0 from '../src/data/round0.json';
import t1 from '../src/data/round1.json';
import t2 from '../src/data/round2.json';
import r1q from '../src/data/official/round1_results.json';
import r2j from '../src/data/official/round2.json';
import r3j from '../src/data/official/round3.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { Inputs } from '../src/model/types';
import { COEFFS } from '../src/model/assumptions';
import { requiredShelfLife, SKUS } from '../src/model/sales';
import { officialR2StartInputs } from '../src/model/officialR2';
import { simulate } from '../src/model/simulate';
import { crossWarnings, roiStrictestShelf } from '../src/model/warnings';
import { validateDept } from '../src/sync/limits';
import { build } from '../scripts/bo-cong-cu-r3';
import { cham, SCEN } from '../scripts/cham-r3';
import { d, START, withC } from '../scripts/do-phuong-an-r3';
import { gop, hut, tyLeHan } from '../scripts/do-nhay-r2';

const doc = (f: string) => JSON.parse(readFileSync(f, 'utf8')), P13 = doc('notes/R3_chot_moi.json'), P15 = doc('notes/R3_chot_15_o.json');
const hua = (s: number, c: number, v: number, p = P13): Inputs => { const i = build(p); i.sales.customers.Super.shelfLife = s; i.sales.customers.Convi.shelfLife = c; i.sales.customers.SAVE.shelfLife = v; return i; };
const chay = (i: Inputs, k = 1) => { let r!: ReturnType<typeof simulate>; withC({ shelfLifeByCustomer: k }, () => { r = simulate(i, d); }); return r; };
const huy = (r: ReturnType<typeof simulate>) => r.finance.rows.find((x) => /^Costs of scrap$/.test(x.label))!.value;
const sl = (r: ReturnType<typeof simulate>, c: string) => r.sales.customers.find((x) => x.customer === c)!.slOrderLines;

describe('ba khách hứa bằng nhau: luật mới và luật cũ ra cùng từng số', () => {
  it('bộ đang nhập, bộ 13 ô, và cả ba cùng 68% / 76% / 80%', () => {
    for (const i of [START, build(P13), hua(0.68, 0.68, 0.68), hua(0.76, 0.76, 0.76), hua(0.8, 0.8, 0.8)]) {
      const a = chay(i, 1), b = chay(i, 0); expect(a.finance.roi).toBe(b.finance.roi); expect(a.sc.products).toEqual(b.sc.products); expect(a.sales.customers).toEqual(b.sales.customers);
    }
  });
  it('cả 6 vòng đã chơi [game] đều hứa ba khách bằng nhau (thử 75%; chính thức 75 / 68 / 72%), nên kiểm ngược không đổi số nào', () => {
    const hd = (x: any): number[] => (x.sales?.contracts ?? Object.values(x.decisions.sales.customers)).map((c: any) => c.shelfLife);
    expect([t0, t1, t2, d, r2j, r3j].map(hd)).toEqual([0.75, 0.75, 0.75, 0.75, 0.68, 0.72].map((x) => [x, x, x])); // hợp đồng đầu Round 2 = bộ Round 1, đầu Round 3 = bộ Round 2
  });
  it('bộ trial giữ luật cũ (khách đòi cao nhất), không đọc hệ số mới', () => {
    const t = t0 as unknown as Round0Data; expect(t.slAnchorR2).toBeUndefined(); expect(requiredShelfLife(t, undefined, 'Orange 1L')).toBe(Math.max(...t.sales.contracts.map((c) => c.shelfLife)));
  });
});

describe('hứa khác nhau: đi theo mức trung bình theo lượng bán', () => {
  it('mức tính của mỗi mã nằm giữa, đúng trung bình theo nhu cầu khách mua; tắt công tắc thì lấy khách khó nhất', () => {
    const i = hua(0.8, 0.72, 0.68);
    for (const k of SKUS) {
      const r = simulate(i, d).sales.customers, w = d.sales.customerProduct.filter((x) => x.sku === k).map((x) => ({ s: i.sales.customers[x.customer].shelfLife, w: x.demandPerWeek * (r.find((c) => c.customer === x.customer)!.demand / r.find((c) => c.customer === x.customer)!.demandR0) }));
      const tb = w.reduce((n, x) => n + x.s * x.w, 0) / w.reduce((n, x) => n + x.w, 0); expect(requiredShelfLife(d, i, k)!, k).toBeCloseTo(tb, 2);
      expect(requiredShelfLife(d, i, k)!, k).toBeLessThan(0.75); withC({ shelfLifeByCustomer: 0 }, () => expect(requiredShelfLife(d, i, k)).toBe(0.8));
    }
  });
  it('chỉ Super tươi hơn: hủy tăng ít, Super hụt nhiều hơn khách khác; cả ba cùng lên thì hủy và hụt tăng gấp nhiều lần', () => {
    const g = chay(build(P13)), s = chay(hua(0.8, 0.72, 0.72)), ba = chay(hua(0.8, 0.8, 0.8));
    expect(huy(s)).toBeGreaterThan(huy(g)); expect(huy(ba) - huy(g)).toBeGreaterThan(4 * (huy(s) - huy(g)));
    expect(sl(g, 'Super') - sl(s, 'Super')).toBeGreaterThan(sl(g, 'SAVE') - sl(s, 'SAVE')); for (const c of ['Super', 'Convi', 'SAVE']) { expect(sl(s, c), c).toBeLessThan(sl(g, c)); expect(sl(ba, c), c).toBeLessThan(sl(s, c)); }
  });
  it('hạ hạn dùng của SAVE (khách lấy hơn 80% hàng 1L) thì hủy giảm và mọi khách mua hàng 1L được giao tốt hơn', () => {
    const g = chay(hua(0.76, 0.72, 0.72)), h = chay(hua(0.76, 0.72, 0.68)); expect(huy(h)).toBeLessThan(huy(g) - 3000); for (const c of ['Super', 'SAVE']) expect(sl(h, c), c).toBeGreaterThan(sl(g, c));
  });
  it('công thức gọn (mức trung bình + phần riêng) sát mô phỏng chạy thẳng khi hứa khác nhau: tỷ lệ hụt lệch dưới 0,1', () => {
    const s = (d.slAnchorR2!.sens.sku as any) as Record<SkuKey, any>, mu = { Super: 0.184, SAVE: 0.816 };
    for (const k of ['Orange 1L', 'C-power 1L'] as SkuKey[]) {
      const h0 = hut(k, {}, 80), h = hut(k, { shelfRieng: { Super: 0.8, SAVE: 0.68 } }, 80), tb = tyLeHan(s[k].shelf, mu.Super * 0.8 + mu.SAVE * 0.68, 0.72);
      expect(Math.abs(h.SAVE / h0.SAVE - tb), `${k} SAVE`).toBeLessThan(0.1); expect(Math.abs(h.Super / h0.Super - tb * s[k].shelfOwn.Super['0.8']), `${k} Super`).toBeLessThan(0.1);
    }
  });
  it('bảng đo theo đệm và chu kỳ: mức Round 2 = 1, hứa cao hơn thì hụt nhiều hơn; đệm dày thì hạn dùng quyết định nhiều hơn; chạy lại một ô ra đúng số đã ghi', () => {
    for (const k of SKUS) {
      const t = d.slAnchorR2!.sens.sku[k].shelfBy!, m = t.level.indexOf(0.72);
      for (const a of t.ratio) for (const b of a) { expect(b[m]).toBe(1); for (let j = 1; j < b.length; j++) expect(b[j], k).toBeGreaterThan(b[j - 1]); }
      for (let j = 0; j < t.interval.length; j++) expect(t.ratio.at(-1)![j].at(-1)!, k).toBeGreaterThan(t.ratio[0][j].at(-1)!);
    }
    const t = d.slAnchorR2!.sens.sku['Orange 1L'].shelfBy!, o = { ss: t.ss[1], ngay: t.interval[0] }; expect(gop('Orange 1L', hut('Orange 1L', { ...o, shelf: 0.68 })) / gop('Orange 1L', hut('Orange 1L', o))).toBeCloseTo(t.ratio[1][0][1], 4);
  });
});

describe('phần hụt vì hạn dùng đo theo độ dày đệm (COEFFS.shelfByStockR2)', () => {
  it('kiểm ngoài mẫu ở Round 1 (hứa 68%, đệm khác Round 2): mức giao ba khách và ROI sát game hơn cách cũ; hứa 72% thì không đổi số nào', () => {
    const i1 = officialR2StartInputs(d, r2j as any, r1q as any), a = simulate(i1, d), b = withC({ shelfByStockR2: 0 }, () => simulate(i1, d)) as unknown as typeof a, g = (r1q as any).customers;
    const lech = (r: typeof a) => ['Super', 'Convi', 'SAVE'].reduce((n, c) => n + Math.abs(sl(r, c) - g[c].slOrderLines), 0) / 3; expect(lech(a)).toBeLessThan(lech(b)); expect(lech(a)).toBeLessThan(0.002);
    const roi = (r1q as any).ranking.roi; expect(Math.abs(a.finance.roi - roi)).toBeLessThan(Math.abs(b.finance.roi - roi));
    for (const i of [START, build(P13)]) { let z = 0; withC({ shelfByStockR2: 0 }, () => { z = simulate(i, d).finance.roi; }); expect(z).toBe(simulate(i, d).finance.roi); }
  });
});

describe('bộ 15 ô (notes/R3_chot_15_o.json)', () => {
  it('khác bộ 13 ô đúng ba chỗ: Super 76%, SAVE 68%, đệm Orange 1L 2,3; không ô nào ngoài mức game cho', () => {
    const { 'sales.customers.Super.shelfLife': a, 'sales.customers.SAVE.shelfLife': b, 'sc.products.Orange 1L.safetyStockWeeks': c, ...con } = P15, { 'sc.products.Orange 1L.safetyStockWeeks': c13, ...con13 } = P13;
    expect([a, b, c, c13]).toEqual([0.76, 0.68, 2.3, 2.5]); expect(con).toEqual(con13); const i = build(P15); expect((['ops', 'sc', 'purchasing', 'sales'] as const).flatMap((k) => validateDept(k, i[k]))).toEqual([]);
  });
  it('hơn bộ 13 ô ở cả 10 tình huống; nếu game lấy khách khó nhất thì mất 3–5 điểm nhưng vẫn hơn bộ đang nhập', () => {
    const a = cham(P15), b = cham(P13), g = cham({}); a.roi.forEach((x, k) => expect(x, SCEN[k].name).toBeGreaterThan(b.roi[k] + 0.5));
    let x!: ReturnType<typeof cham>; withC({ shelfLifeByCustomer: 0 }, () => { x = cham(P15); }); expect(b.tb - x.tb).toBeGreaterThan(3); expect(b.tb - x.tb).toBeLessThan(5); expect(x.tb).toBeGreaterThan(g.tb + 1);
  });
  it('web nói thẳng rủi ro: có cảnh báo ghi ROI nếu đoán sai luật; hứa bằng nhau thì không có cảnh báo; đo xong trả lại hệ số', () => {
    const b = simulate(START, d), i = build(P15), r = simulate(i, d), w = crossWarnings(d, START, i, r, b).find((x) => x.id === 'sales-shelf-split')!, z = roiStrictestShelf(i, d);
    expect(COEFFS.shelfLifeByCustomer.value).toBe(1); expect(z).toBe(chay(i, 0).finance.roi); expect(z).toBeLessThan(r.finance.roi - 0.03);
    expect(w.title).toContain(`${(z * 100).toLocaleString('vi-VN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })}%`);
    const j = build(P13); expect(crossWarnings(d, START, j, simulate(j, d), b).some((x) => x.id === 'sales-shelf-split')).toBe(false);
    expect(crossWarnings(d, START, i, r, b).find((x) => x.id === 'sales-shelf-Super')!.detail).toContain('TRUNG BÌNH theo lượng bán');
  });
});
