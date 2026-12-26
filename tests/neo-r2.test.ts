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
import { baselineInputs, neoRef, simulate } from '../src/model/simulate';
import { buildIssues } from '../src/model/issues';
import { crossWarnings } from '../src/model/warnings';
import { validateDept } from '../src/sync/limits';
import { build, current, DIEU_KHOAN, DOM, giaTri, mien } from '../scripts/bo-cong-cu-r3';
import { bocSo, cham, datCau, datDoRong, datHeSo, ganhNang, quetNha, roiKhi, SCEN, tomTat, xacSuat } from '../scripts/cham-r3';
import { d, START, withC } from '../scripts/do-phuong-an-r3';
import { hut } from '../scripts/do-nhay-r2';
import { before2412, truocR3KQ } from './truoc2212';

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
    const r = simulate(off.slAnchorR2!.inputs, off); // 24/12 tối: bộ Round 2 ĐÚNG NHƯ ĐÃ NỘP (forecast +5%), không phải bộ đang nhập Round 3 (forecast 0%)
    expect(r.neo!.weight).toBe(1);
    for (const c of CUST) { const x = r.sales.customers.find((y) => y.customer === c)!, g = o2.customers[c]; expect(x.slOrderLines).toBeCloseTo(g.slOrderLines, 9); expect(x.slPieces).toBeCloseTo(g.slPieces, 9); expect(x.slOrders).toBeCloseTo(g.slOrders, 9); }
    for (const p of r.sc.products) { expect(p.sheet.slOrderLines.value).toBeCloseTo(o2.products[p.sku].slOrderLines, 9); expect(p.slPiecesEst).toBeCloseTo(o2.products[p.sku].slPieces, 9); }
    expect(Math.abs(r.finance.roi - o2.ranking.roi)).toBeLessThan(0.004);
  });
  it('mốc giữ đúng forecast đã nộp ở Round 2 (+5%); bộ đang nhập Round 3 hết thiếu forecast nên giao nhỉnh hơn mọi khách, dưới 0,5 điểm', () => {
    for (const k of SKUS) expect(off.slAnchorR2!.inputs.sales.forecastPct[k]).toBe(o2.forecast[k].pct);
    for (const c of CUST) { const x = sl(base, c) - o2.customers[c].slOrderLines; expect(x, c).toBeGreaterThan(0); expect(x, c).toBeLessThan(0.005); }
  });
  it('kiểm ngoài mẫu: đoán ngược Round 1, từng khách lệch < 0,6 điểm; ROI sát game hơn bản cũ', () => {
    const i = officialR2StartInputs(off, r2j as any, o1), r = simulate(i, off), old = before2412(() => simulate(i, off));
    for (const c of CUST) expect(Math.abs(sl(r, c) - o1.customers[c].slOrderLines), c).toBeLessThan(0.006);
    expect(CUST.reduce((s, c) => s + Math.abs(sl(r, c) - o1.customers[c].slOrderLines), 0) / 3).toBeLessThan(0.003); // TB tuyệt đối 3 khách 0,21 điểm
    expect(Math.abs(r.finance.roi - o1.ranking.roi)).toBeLessThan(Math.abs(old.finance.roi - o1.ranking.roi));
  });
});

describe('đạt kế hoạch sản xuất chỉ mất vì làm thêm giờ và thiếu nguyên liệu (ASSUMPTIONS 69.12)', () => {
  const dat = (i: Inputs) => simulate(i, off).ops.line.planAdherence, i1 = officialR2StartInputs(off, r2j as any, o1), i2 = off.slAnchorR2!.inputs;
  it('web ra đạt kế hoạch Round 1, Round 2 lệch game dưới 1 điểm; công thức cũ lệch hơn 2 điểm', () => {
    for (const [i, g] of [[i1, o1], [i2, o2]] as const) { expect(Math.abs(dat(i) - g.line.adherence)).toBeLessThan(0.01); expect(truocR3KQ(() => withC({ adherenceOvertimeLaw: 0 }, () => Math.abs(dat(i) - g.line.adherence)))).toBeGreaterThan(0.018); }
  });
  it('bớt SMED, training, bảo trì chỉ hại qua giờ làm thêm: còn dư giờ ca thì đạt kế hoạch gần như đứng yên', () => {
    const v = (s: number, f: (i: Inputs) => void) => { const i = structuredClone(i2); i.ops.shifts = s; f(i); return dat(i); }, bo = (i: Inputs) => { i.ops.smed = false; i.ops.breakdownTraining = false; };
    expect(v(5, () => {}) - v(5, bo)).toBeLessThan(0.01); expect(v(3, () => {}) - v(3, bo)).toBeGreaterThan(0.02);
  });
  it('3 ca hơn 4 ca ở cả 10 tình huống quanh bộ mới (ít nhất 0,5 điểm); với bộ 9 ô đệm mỏng thì tình huống xấu lại lỗ', () => {
    const p = doc('notes/R3_chot_moi.json'), a = cham(p), b = cham({ ...p, 'ops.shifts': 4 }); expect(p['ops.shifts']).toBe(3);
    a.roi.forEach((x, k) => expect(x - b.roi[k], SCEN[k].name).toBeGreaterThan(0.5));
    const c = doc('notes/R3_chot_cuoi.json'); expect(cham({ ...c, 'ops.shifts': 3 }).xau).toBeLessThan(cham(c).xau - 1);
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

describe('cảnh báo trên web nói đúng với bộ 3 ca', () => {
  const p = doc('notes/R3_chot_moi.json'), i = build(p), r = simulate(i, d), w = crossWarnings(d, START, i, r, simulate(START, d)), tim = (id: string) => w.find((x) => x.id === id)!;
  it('làm thêm dưới 5% giờ ca, thuê ngoài 0,1 giờ: không báo đỏ "quá tải"; bộ R0 (thuê ngoài 4,7 giờ) vẫn báo đỏ', () => {
    expect(r.ops.line.outsourced).toBeLessThan(0.5); expect(r.ops.line.bottleneck).toBe(false);
    const b = simulate(baselineInputs(off), off); expect(buildIssues(off, r, b).find((x) => x.id === 'ops-line')!.resolved).toBe(true); expect(b.ops.line.bottleneck).toBe(true); expect(buildIssues(off, b, b).find((x) => x.id === 'ops-line')!.resolved).toBe(false);
  });
  it('đổi 4 → 3 ca: một dòng giải thích, tiền đúng bằng chênh lệch P&L', () => {
    const f = (re: RegExp) => r.finance.rows.filter((x) => re.test(x.label)).reduce((s, x) => s + x.value, 0) - base.finance.rows.filter((x) => re.test(x.label)).reduce((s, x) => s + x.value, 0), x = tim('ops-shifts');
    expect(x.severity).toBe('info'); expect(f(/^Permanent employees \(bottling\)/)).toBeCloseTo(-80000, 6); expect(x.title).toMatch(/lương ca −€80\.000/); expect(x.title).toContain(`làm thêm giờ +€${Math.round(f(/^(Flexible manpower|Outsourcing) \(bottling\)/)).toLocaleString('vi-VN')}`);
  });
  it('có mã giao kém đi nhưng ba khách vẫn lời thì không báo đỏ; phạt thật thì vẫn đỏ', () => {
    expect(r.sales.penaltyTotal).toBeGreaterThan(base.sales.penaltyTotal); expect(tim('sc-sl').severity).toBe('info'); expect(tim('sc-sl').title).toMatch(/tốt lên €/); expect(tim('sc-sl').detail).not.toMatch(/€-|−€-/);
    const j = structuredClone(START); for (const s of SKUS) j.sc.products[s].safetyStockWeeks = 1.3; const x = crossWarnings(d, START, j, simulate(j, d), simulate(START, d)).find((y) => y.id === 'sc-sl')!; expect(x.severity).toBe('critical'); expect(x.title).toMatch(/penalty tăng €/);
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
  it('nhích đệm Mango PET từng 0,1 tuần (1,5–2,4): ROI đổi đều, bước lớn nhất dưới một nửa bậc nhảy của cách cũ (tròn cỡ đơn nguyên xe)', () => {
    const p = doc('notes/R3_chot_moi.json'), roi = (v: number) => simulate(build({ ...p, 'sc.products.Mango PET.safetyStockWeeks': v }), d).finance.roi * 100;
    const buoc = () => { const x = [1.5, 1.6, 1.7, 1.8, 1.9, 2, 2.1, 2.2, 2.3, 2.4].map(roi); return Math.max(...x.slice(1).map((y, k) => Math.abs(y - x[k]))); };
    const moi = buoc(); let cu = 0, moi25 = 0; truocR3KQ(() => { moi25 = buoc(); withC({ orderSizeSmooth: 0 }, () => { cu = buoc(); }); });
    expect(moi).toBeLessThan(0.05); expect(moi25).toBeLessThan(0.05); expect(cu).toBeGreaterThan(2 * moi25);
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
  it('bộ mới hơn bộ 9 ô ở cả 10 tình huống, hơn bộ đang nhập ít nhất 2 điểm; không ô nào ngoài mức', () => {
    expect(SCEN.length).toBe(10);
    const p = doc('notes/R3_chot_moi.json'), m = cham(p), c = cham(doc('notes/R3_chot_cuoi.json')), g = cham({}), i = build(p);
    m.roi.forEach((x, k) => { expect(x, SCEN[k].name).toBeGreaterThan(c.roi[k]); expect(x, SCEN[k].name).toBeGreaterThan(g.roi[k] + 2); });
    expect((['ops', 'sc', 'purchasing', 'sales'] as const).flatMap((k) => validateDept(k, i[k]))).toEqual([]);
  });
  it('bốc ngẫu nhiên mọi giả định cùng lúc: chạy lại ra đúng số cũ, trả hết hệ số và tốc độ máy; bộ mới hơn bộ 9 ô và hơn chính nó ở 4 ca trên 85% số lần', () => {
    const p = doc('notes/R3_chot_moi.json'), ps = [doc('notes/R3_chot_cuoi.json'), { ...p, 'ops.shifts': 4 }, p], truoc = cham(p).roi, v = d.ops.lines.map((l) => l.speedLph), x = xacSuat(ps, 40, 3);
    expect(xacSuat(ps, 40, 3)).toEqual(x); expect(cham(p).roi).toEqual(truoc); expect(d.ops.lines.map((l) => l.speedLph)).toEqual(v); expect(COEFFS.outsourceFgDays.value).toBe(130);
    for (const k of [0, 1]) expect(x.filter((r) => r[2] > r[k]).length / x.length).toBeGreaterThan(0.85);
    const s = tomTat(x.map((r) => r[2])); expect(s.min).toBeLessThanOrEqual(s.p5); expect(s.p5).toBeLessThan(s.p50); expect(s.p50).toBeLessThan(s.p95); expect(s.tren(-99)).toBe(1);
  }, 30_000);
  it('dây chuyền phải chạy nhiều giờ hơn (gio=…): mốc Round 2 vẫn tính ở tốc độ thật; càng nặng thì 3 ca càng mất lợi thế và thua 4 ca khi nặng thêm 15%; hoàn lại thì đúng số cũ', () => {
    const p = doc('notes/R3_chot_moi.json'), p4 = { ...p, 'ops.shifts': 4 }, truoc = cham(p).roi, moc = { ...neoRef(d).capacity }, hon: number[] = [];
    for (const g of [1, 1.05, 1.1, 1.15]) { const tra = ganhNang(g); try { for (const k of SKUS) expect(neoRef(d).capacity[k], `${k} ×${g}`).toBeCloseTo(moc[k]!, 6); hon.push(cham(p).tb - cham(p4).tb); } finally { tra(); } }
    for (let i = 1; i < hon.length; i++) expect(hon[i]).toBeLessThan(hon[i - 1]);
    expect(hon[0]).toBeGreaterThan(1); expect(hon[2]).toBeGreaterThan(0); expect(hon[3]).toBeLessThan(0); expect(cham(p).roi).toEqual(truoc);
  });
  it('một lần bốc: phí thuê kho không đụng tới bộ không thuê kho, và chỉ làm bộ có thuê xấu đi (khóa thứ tự: hệ số trước, làm chậm máy sau)', () => {
    const is = [build({}), build(doc('notes/R3_chot_moi.json'))];
    for (const b of bocSo(3, 5)) { const [a0, b0] = roiKhi(is, { ...b, phi: 0 }), [a1, b1] = roiKhi(is, { ...b, phi: 0.1 }); expect(a1).toBeCloseTo(a0, 6); expect(b1).toBeLessThan(b0 - 0.2); }
  });
  it('mọi điều khoản hợp đồng (khách: trade unit, payment term; nhà cung cấp: quality, trade unit, window, payment, transport): quanh bộ mới không ô nào thêm được 0,2 điểm; đặt lại đúng mức cũ thì ROI y nguyên', () => {
    const p = doc('notes/R3_chot_moi.json'), g = cham(p).tb; expect(Object.keys(DIEU_KHOAN).length).toBe(3 * 2 + 5 * 4 + 1);
    for (const [k, D] of Object.entries(DIEU_KHOAN)) for (const v of D.v) { const x = cham({ ...p, [k]: v }).tb - g; if (v === current(k)) expect(x, k).toBeCloseTo(0, 9); else expect(x, `${k} → ${v}`).toBeLessThan(0.2); }
  }, 30_000);
  it('đổi nhà cung cấp (lỗi ChatGPT tìm ra ở vòng 4): mọi nhà × mọi điều khoản × mọi mức, nhập gì thì model dùng đúng thế, kể cả khi trùng mức của nhà cũ', () => {
    let trung = 0;
    for (const c of ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C']) for (const nha of DOM[`purchasing.suppliers.${c}`].v) {
      const goc = { [`purchasing.suppliers.${c}`]: nha }, ks = [`purchasing.agreedReliability.${c}`, ...Object.keys(DIEU_KHOAN).filter((k) => k.startsWith(`purchasing.terms.${c}.`))];
      const dung = (p: Record<string, any>, k: string) => (build(p).purchasing.terms as any)[c][k.split('.')[3] ?? 'agreedReliability'];
      for (const k of ks) { expect(giaTri(goc, k), `${nha} ${k} chưa nhập`).toBe(dung(goc, k)); for (const v of mien(goc, k)!.v) { expect(dung({ ...goc, [k]: v }, k), `${nha} ${k} = ${v}`).toBe(v); if (v === current(k) && giaTri(goc, k) !== v) trung++; } }
    }
    expect(trung).toBeGreaterThan(50); // số ca trùng mức nhà cũ: trước đây đều bị bỏ qua
    const t = (n: number) => cham({ 'purchasing.suppliers.Orange': 'Laranja Grande', 'purchasing.terms.Orange.paymentTermWeeks': n }).tb; expect(t(8)).toBeGreaterThan(t(7)); expect(t(7)).toBeGreaterThan(t(4));
  });
  it('quét nhà cung cấp với điều khoản tốt nhất của chính nhà đó: tìm ra mức trả 8 tuần (trùng nhà cũ, trước đây không thử được), hơn hẳn điều khoản niêm yết nhưng vẫn không hơn nhà đang dùng', () => {
    const p = doc('notes/R3_chot_moi.json'), [q] = quetNha(p, 'PET', 0.3, "L'astique"), niem = cham({ ...p, 'purchasing.suppliers.PET': "L'astique" }).tb;
    expect(q.q['purchasing.terms.PET.paymentTermWeeks']).toBe(8); expect(q.tb).toBeGreaterThan(niem + 0.1); expect(q.tb).toBeLessThan(cham(p).tb); expect(cham(q.q).tb).toBeCloseTo(q.tb, 9);
  }, 20000);
  it('cú sốc xảy ra cùng lúc (cung=…): mặc định ra đúng số đã công bố; 0,5 thì các giả định tương quan 0,5 mà giữa và độ rộng giữ nguyên; 3 ca bớt lợi thế nhưng trung bình vẫn hơn 4 ca', () => {
    const b0 = bocSo(1, 1)[0]; expect(b0.gio).toBeCloseTo(1.079945248576961, 12); expect(b0.cv).toBeCloseTo(0.18099193653040185, 12);
    const x = bocSo(3000, 5, 0.5), tb = (v: number[]) => v.reduce((s, z) => s + z, 0) / v.length, tq = (f: (b: any) => number, g: (b: any) => number) => { const u = x.map(f), v = x.map(g), a = tb(u), c = tb(v); return tb(u.map((z, k) => (z - a) * (v[k] - c))) / Math.sqrt(tb(u.map((z) => (z - a) ** 2)) * tb(v.map((z) => (z - c) ** 2))); };
    expect(tq((b) => b.gio, (b) => b.cv)).toBeCloseTo(0.5, 1); expect(tq((b) => b.gio, (b) => b.dem)).toBeCloseTo(-0.5, 1); expect(tb(x.map((b) => b.gio))).toBeCloseTo(1.02, 2); expect(tb(x.map((b) => b.cv))).toBeCloseTo(0.25, 2);
    const p = doc('notes/R3_chot_moi.json'), ps = [{ ...p, 'ops.shifts': 4 }, p], hon = (cung: number) => { const r = xacSuat(ps, 150, 11, cung).map((y) => y[1] - y[0]); return { tb: tb(r), thang: r.filter((y) => y > 0).length / r.length }; }, rieng = hon(0), cung = hon(0.5);
    expect(cung.tb).toBeLessThan(rieng.tb); expect(cung.tb).toBeGreaterThan(0.6); expect(cung.thang).toBeGreaterThan(0.8);
    const tra = datDoRong('gioChay:-0.008:0.02,taiDaoDong:0.23:0.035'); try { expect(hon(0.5).thang).toBeGreaterThan(cung.thang); } finally { tra(); } expect(bocSo(1, 1)[0]).toEqual(b0); expect(() => datDoRong('la:1:1')).toThrow();
  }, 30_000);
  it('nhu cầu thật lệch Weekly demand (cau=…): doanh thu và giờ máy cùng đổi; tới +3% thì 3 ca vẫn hơn, +10% thì 4 ca hơn; hoàn lại thì đúng số cũ', () => {
    const p = doc('notes/R3_chot_moi.json'), p4 = { ...p, 'ops.shifts': 4 }, g = cham(p), hon = (k: number) => { const tra = datCau(k); try { const a = cham(p), b = cham(p4); return { d: a.tb - b.tb, a }; } finally { tra(); } };
    const x = hon(1.03), y = hon(1.1), z = hon(0.9), can = (c: typeof g) => c.r.ops.line.run + c.r.ops.line.changeover + c.r.ops.line.breakdown;
    expect(hon(1).a.tb).toBeCloseTo(g.tb, 9); expect(can(y.a)).toBeGreaterThan(can(g) + 5); expect(z.a.r.finance.realizedRevenue).toBeLessThan(g.r.finance.realizedRevenue * 0.95);
    expect(x.d).toBeGreaterThan(0); expect(z.d).toBeGreaterThan(1); expect(y.d).toBeLessThan(-2); expect(cham(p).roi).toEqual(g.roi);
  }, 30_000);
  it('nhu cầu nền không đổi qua ba vòng chính thức [game]: 15/15 cặp khách × mã, bỏ phần khuyến mãi, lệch dưới 0,3%', () => {
    const nen = (n: number, k: number) => n / (1 + (k ?? 0)), key = (r: any) => `${r.customer}|${r.sku}`, r1 = new Map(o1.customerProducts.map((r: any) => [key(r), nen(r.demandPerWeek, r.promoExtra)])), r2 = new Map(o2.customerProducts.map((r: any) => [key(r), nen(r.demandPerWeek, r.promoExtra)]));
    expect(off.sales.customerProduct.length).toBe(15);
    for (const r of off.sales.customerProduct) { const n0 = nen(r.demandPerWeek, r.promoUplift); for (const m of [r1, r2]) expect(Math.abs((m.get(key(r)) as number) / n0 - 1), key(r)).toBeLessThan(0.003); }
  });
  it('thử hệ số riêng (hs=…): đổi cả tình huống theo cùng tỷ lệ, hoàn lại thì đúng số cũ; tên lạ thì báo lỗi', () => {
    const p = doc('notes/R3_chot_moi.json'), truoc = cham(p).roi, s0 = SCEN.map((s) => ({ ...s.c })), v0 = COEFFS.lateLines20.value, tra = datHeSo('lateLines20:0.039,slAdherenceLog:0.12');
    try {
      expect(COEFFS.lateLines20.value).toBe(0.039); SCEN.forEach((s, k) => { if ('lateLines20' in s0[k]) expect(s.c.lateLines20).toBeCloseTo(s0[k].lateLines20 * 0.039 / v0, 12); if ('slAdherenceLog' in s0[k]) expect(s.c.slAdherenceLog).toBeCloseTo(0.24, 12); });
      expect(cham({}).roi[0]).toBeLessThan(30); expect(cham(p).roi[0]).not.toBe(truoc[0]);
    } finally { tra(); }
    expect(SCEN.map((s) => s.c)).toEqual(s0); expect(cham(p).roi).toEqual(truoc);
    expect(() => datHeSo('khongCo:1')).toThrow(); expect(() => datHeSo('lateLines20:abc')).toThrow();
  });
});
