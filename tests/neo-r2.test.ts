// Mức giao neo Round 2 thật (24/12/2026, ASSUMPTIONS 68): src/model/neoR2.ts + bảng độ nhạy + bộ chấm scripts/cham-r3.ts.
// Số game đọc từ JSON (test dữ liệu so từng ô với Excel). Số mô phỏng là ƯỚC LƯỢNG, chỉ khóa để không trôi.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import o0 from '../src/data/official/round0.json';
import t0 from '../src/data/round0.json';
import o1j from '../src/data/official/round1_results.json';
import o2j from '../src/data/official/round2_results.json';
import r2j from '../src/data/official/round2.json';
import sensJ from '../src/data/official/do_nhay_r2.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { Inputs, Results } from '../src/model/types';
import { COEFFS } from '../src/model/assumptions';
import { lateLines, slNeoOn } from '../src/model/neoR2';
import { officialR2StartInputs } from '../src/model/officialR2';
import { SKUS } from '../src/model/sales';
import { baselineInputs, simulate } from '../src/model/simulate';
import { validateDept } from '../src/sync/limits';
import { build } from '../scripts/bo-cong-cu-r3';
import { cham, SCEN } from '../scripts/cham-r3';
import { d, START, withC } from '../scripts/do-phuong-an-r3';
import { hut } from '../scripts/do-nhay-r2';
import { before2412 } from './truoc2212';

const off = o0 as unknown as Round0Data, trial = t0 as unknown as Round0Data, o1 = o1j as any, o2 = o2j as any;
const run = (f: (i: Inputs) => void = () => {}) => { const i = structuredClone(START); for (const t of Object.values(i.sales.customers)) t.ciGame = null; f(i); return simulate(i, d); };
const sl = (r: Results, c: string) => r.sales.customers.find((x) => x.customer === c)!.slOrderLines;
const base = run(), CUST = Object.keys(off.slAnchorR2!.customers), doc = (f: string) => JSON.parse(readFileSync(f, 'utf8'));

describe('mốc Round 2 = số game', () => {
  it('khách, khách × mã, mã: đúng từng số của kết quả Round 2; bảng độ nhạy đúng file mô phỏng', () => {
    const a = off.slAnchorR2!;
    for (const c of CUST) expect(a.customers[c]).toEqual({ orderLines: o2.customers[c].slOrderLines, pieces: o2.customers[c].slPieces, orders: o2.customers[c].slOrders });
    for (const x of a.cells) { const g = o2.customerProducts.find((y: any) => y.customer === x.customer && y.sku === x.sku); expect([x.orderLines, x.pieces]).toEqual([g.slOrderLines, g.slPieces]); }
    for (const k of SKUS) expect(a.products[k]).toEqual({ orderLines: o2.products[k].slOrderLines, pieces: o2.products[k].slPieces });
    expect(a.sens).toEqual(sensJ);
  });
  it('chạy đúng bộ Round 2: ba khách ra đúng số game ở cả ba loại đo, sáu mã cũng vậy; tab Supply Chain khớp tab Sales', () => {
    expect(base.neo!.weight).toBe(1);
    for (const c of CUST) { const x = base.sales.customers.find((y) => y.customer === c)!, g = o2.customers[c]; expect(x.slOrderLines).toBeCloseTo(g.slOrderLines, 9); expect(x.slPieces).toBeCloseTo(g.slPieces, 9); expect(x.slOrders).toBeCloseTo(g.slOrders, 9); }
    for (const p of base.sc.products) { expect(p.sheet.slOrderLines.value).toBeCloseTo(o2.products[p.sku].slOrderLines, 9); expect(p.slPiecesEst).toBeCloseTo(o2.products[p.sku].slPieces, 9); }
    expect(Math.abs(base.finance.roi - o2.ranking.roi)).toBeLessThan(0.004);
  });
  it('kiểm ngoài mẫu: đoán ngược Round 1, từng khách lệch < 0,6 điểm; ROI sát game hơn bản cũ', () => {
    const i = officialR2StartInputs(off, r2j as any, o1), r = simulate(i, off), old = before2412(() => simulate(i, off));
    for (const c of CUST) expect(Math.abs(sl(r, c) - o1.customers[c].slOrderLines), c).toBeLessThan(0.006);
    expect(Math.abs(r.finance.roi - o1.ranking.roi)).toBeLessThan(Math.abs(old.finance.roi - o1.ranking.roi));
  });
});

describe('không phá bản cũ', () => {
  it('baseline Round 0 vẫn đúng sheet, không dùng lớp neo; bộ vòng thử không có mốc Round 2', () => {
    const r = simulate(baselineInputs(off), off);
    expect(r.neo).toBeNull();
    for (const c of off.sales.customerResults) expect(sl(r, c.customer)).toBe(c.slOrderLines);
    expect(r.finance.roi).toBe(before2412(() => simulate(baselineInputs(off), off)).finance.roi);
    expect(slNeoOn(trial)).toBe(false); expect(simulate(baselineInputs(trial), trial).neo).toBeNull();
  });
  it('tắt công tắc = web trước 24/12: bộ đang nhập 29,76%, bộ 9 ô 32,15%', () => {
    expect(before2412(() => simulate(START, d)).finance.roi * 100).toBeCloseTo(29.76, 2);
    expect(before2412(() => simulate(build(doc('notes/R3_chot_cuoi.json')), d)).finance.roi * 100).toBeCloseTo(32.15, 2);
  });
  it('đổi dần số ca: xa Round 2 thì trả về chuỗi cũ, không nhảy bậc', () => {
    const w = [2, 3, 4].map((n) => run((i) => { i.ops.shifts = n; }).neo?.weight ?? 0);
    expect(w[0]).toBe(0); expect(w[2]).toBe(1); expect(w[1]).toBeGreaterThanOrEqual(w[0]);
  });
});

describe('chiều tác động', () => {
  it('order deadline: 12.00 < 14.00 < 17.00 < 20.00 dòng trễ; đúng hệ số; giữa mốc nội suy; SAVE chốt sớm hơn thì giao tốt hơn đúng phần đó', () => {
    const v = ['12.00', '14.00', '17.00', '20.00'].map((x) => lateLines(x));
    [0, COEFFS.lateLines14.value, COEFFS.lateLines17.value, COEFFS.lateLines20.value].forEach((x, i) => expect(v[i]).toBeCloseTo(x, 12));
    for (let i = 1; i < v.length; i++) expect(v[i]).toBeGreaterThan(v[i - 1]);
    expect(lateLines('18.30')).toBeCloseTo((v[2] + v[3]) / 2, 12);
    const r = run((i) => { i.sales.customers.SAVE.orderDeadline = '12.00'; });
    expect(sl(r, 'SAVE') - sl(base, 'SAVE')).toBeCloseTo(v[3], 9); expect(sl(r, 'Super')).toBe(sl(base, 'Super'));
  });
  it('luật ưu tiên SAVE > Convi > Super: SAVE lên nhiều nhất, Super không tăng đáng kể; đặt SAVE cuối thì SAVE thấp hơn', () => {
    const uu = (p: string[]) => run((i) => { i.sales.shortageRule = 'Customer priority'; i.sales.customerPriority = p; }), a = uu(['SAVE', 'Convi', 'Super']), z = uu(['Super', 'Convi', 'SAVE']);
    expect(sl(a, 'SAVE') - sl(base, 'SAVE')).toBeGreaterThan(0.003); expect(Math.abs(sl(a, 'Super') - sl(base, 'Super'))).toBeLessThan(0.002);
    expect(sl(z, 'SAVE')).toBeLessThan(sl(a, 'SAVE'));
  });
  it('đệm TP tăng → mã đó và khách mua nó giao tốt hơn; cắt đệm → kém hơn (cả 6 mã)', () => {
    for (const s of SKUS) {
      const v = (k: number) => run((i) => { i.sc.products[s].safetyStockWeeks += k; }), up = v(0.4), dn = v(-0.4), at = (r: Results) => r.sc.products.find((p) => p.sku === s)!.sheet.slOrderLines.value!;
      expect(at(up), s).toBeGreaterThan(at(base)); expect(at(dn), s).toBeLessThan(at(base)); expect(sl(dn, 'SAVE'), s).toBeLessThan(sl(up, 'SAVE'));
    }
  });
  it('horizon ngắn hơn, hạn dùng hứa cao hơn, ít ca hơn → giao kém hơn; bản thận trọng không bao giờ lạc quan hơn', () => {
    expect(sl(run((i) => { i.sales.customers.SAVE.promotionHorizon = 'Middle'; }), 'SAVE')).toBeLessThan(sl(base, 'SAVE'));
    expect(sl(run((i) => { for (const t of Object.values(i.sales.customers)) t.shelfLife = 0.76; }), 'SAVE')).toBeLessThan(sl(base, 'SAVE'));
    expect(sl(run((i) => { i.ops.shifts = 3; }), 'SAVE')).toBeLessThan(sl(base, 'SAVE'));
    for (const f of ['notes/R3_chot_cuoi.json', 'notes/R3_chot_moi.json']) { const r = simulate(build(doc(f)), d); expect(r.conservative.roi).toBeLessThanOrEqual(r.finance.roi + 1e-12); }
  });
});

describe('hai lỗi tính oan của web cũ', () => {
  const mua = (r: Results) => r.finance.rows.filter((x) => !x.isTotal && /mua NL/i.test(x.group)).reduce((s, x) => s + x.value, 0);
  const cp = (ngay: number, ss = 3) => run((i) => { i.sc.products['C-power PET'] = { ...i.sc.products['C-power PET'], productionIntervalDays: ngay, safetyStockWeeks: ss }; });
  it('lít dư vì mẻ tối thiểu nằm trong tồn: C-power PET 10 ngày không mua thêm nguyên liệu mỗi mẻ (cách cũ: hơn €8.000)', () => {
    expect(Math.abs(mua(cp(10)) - mua(cp(8)))).toBeLessThan(2500);
    withC({ mixerSurplusToStock: 0 }, () => expect(mua(cp(10)) - mua(cp(8))).toBeGreaterThan(8000));
    expect(cp(10).opsRaw.mixer.excessLitersPerWeek).toBe(0);
  });
  it('nhích đệm Mango PET từng 0,1 tuần: ROI đổi đều, bước lớn nhất dưới một nửa bậc nhảy của cách cũ (tròn cỡ đơn nguyên xe)', () => {
    const p = doc('notes/R3_chot_moi.json'), roi = (v: number) => simulate(build({ ...p, 'sc.products.Mango PET.safetyStockWeeks': v }), d).finance.roi * 100;
    const buoc = () => { const x = [1.8, 1.9, 2, 2.1, 2.2, 2.3, 2.4].map(roi); return Math.max(...x.slice(1).map((y, k) => Math.abs(y - x[k]))); };
    const moi = buoc(); let cu = 0; withC({ orderSizeSmooth: 0 }, () => { cu = buoc(); });
    expect(moi).toBeLessThan(0.05); expect(cu).toBeGreaterThan(2 * moi);
  });
});

describe('mô phỏng từng ngày và bộ chấm', () => {
  it('chạy lại vài ô của do_nhay_r2.json ra đúng số đã ghi', () => {
    const s = (sensJ as any).sku as Record<SkuKey, any>, h0 = hut('Mango 1L'), h1 = hut('Mango 1L', { uuTien: ['SAVE', 'Convi', 'Super'] });
    for (const c of Object.keys(h0)) expect(h1[c] / h0[c], c).toBeCloseTo(s['Mango 1L'].priority['SAVE>Convi>Super'][c], 4);
  });
  it('bảng độ nhạy: đệm dày hơn không bao giờ hụt nhiều hơn', () => {
    for (const s of SKUS) { const t = (sensJ as any).sku[s]; for (let j = 0; j < t.interval.length; j++) for (let i = 1; i < t.grid.length; i++) expect(t.grid[i][j], `${s} ${t.interval[j]} ngày`).toBeLessThan(t.grid[i - 1][j]); }
  });
  it('bộ chấm: tình huống cơ sở, không nhiễu = đúng ROI trên web; trọng số cộng bằng 1', () => {
    expect(SCEN.reduce((a, s) => a + s.w, 0)).toBeCloseTo(1, 9);
    const p = doc('notes/R3_chot_moi.json'); expect(cham(p, 0).roi[0]).toBeCloseTo(simulate(build(p), d).finance.roi * 100, 9);
  });
  it('bộ mới hơn bộ 9 ô ở cả 9 tình huống, hơn bộ đang nhập ít nhất 2 điểm; không ô nào ngoài mức', () => {
    const p = doc('notes/R3_chot_moi.json'), m = cham(p), c = cham(doc('notes/R3_chot_cuoi.json')), g = cham({}), i = build(p);
    m.roi.forEach((x, k) => { expect(x, SCEN[k].name).toBeGreaterThan(c.roi[k]); expect(x, SCEN[k].name).toBeGreaterThan(g.roi[k] + 2); });
    expect((['ops', 'sc', 'purchasing', 'sales'] as const).flatMap((k) => validateDept(k, i[k]))).toEqual([]);
  });
});
