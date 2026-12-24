// GỘP SL SKU → SL KHÁCH THEO DÒNG ĐƠN (19/12/2026; ChatGPT nêu, Claude kiểm lại trên 6 round, ASSUMPTIONS mục 61).
// Phần 1 chỉ dùng số game (JSON đã có test so từng ô với Excel), không qua model. Phần 2: model khi bật công tắc COEFFS.customerSlLineWeights
// (BẬT từ 19/12 — CEO giao Claude chọn; ROI official R1 lệch hơn vì lỗi bù nhau lộ ra, xem phần "giá phải trả").
import { afterAll, describe, expect, it } from 'vitest';
import t0j from '../src/data/round0.json';
import t1j from '../src/data/round1.json';
import t2j from '../src/data/round2.json';
import o0j from '../src/data/official/round0.json';
import o1j from '../src/data/official/round1_results.json';
import o2j from '../src/data/official/round2_results.json';
import type { Round0Data } from '../src/data/types';
import type { Results } from '../src/model/types';
import { CALIBRATION_SWITCHES_1812, CALIBRATION_SWITCHES_1912, COEFFS } from '../src/model/assumptions';
import { before2212, before2412 } from './truoc2212';
import { baselineInputs, simulate } from '../src/model/simulate';
import { customerSkuLineWeights, deadlinePerHour } from '../src/model/sales';
// Bộ B+ đã nộp + số NCC thật (module này tự đặt OFFICIAL_R2=1 trước khi nạp scripts/eval.ts)
import { d as off, g as o2g, inputsAct } from '../scripts/backtest-official-r2';

const t0 = t0j as any, t1 = t1j as any, t2 = t2j as any, o0 = o0j as any, o1 = o1j as any, o2 = o2j as any;
const trial = t0j as unknown as Round0Data;
const sw = COEFFS as unknown as Record<string, { value: number }>;
const ALL = [...CALIBRATION_SWITCHES_1812, ...CALIBRATION_SWITCHES_1912];
const saved = ALL.map((id) => sw[id].value);
const restore = () => ALL.forEach((id, i) => { sw[id].value = saved[i]; });
afterAll(restore);

// ------------------------------------------------------------------ 6 round số game
type Set = 'trial' | 'official';
const hour = (s: string) => { const m = /(\d+)[.:](\d+)/.exec(String(s)); return m ? +m[1] + +m[2] / 60 : NaN; };
const byKey = (o: Record<string, any>, f: string) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[f] as number]));
const arr = (a: any[], key: string, f: string) => Object.fromEntries(a.map((x) => [x[key], x[f] as number]));
const units = (d: any) => { const m: Record<string, Record<string, number>> = {}; for (const x of d.sales.customerProduct) (m[x.customer] ??= {})[x.sku] = x.demandPerWeek; return m; };
const pairs = (cp: any[]) => { const m: Record<string, Record<string, number>> = {}; for (const x of cp) (m[x.customer] ??= {})[x.sku] = x.slOrderLines; return m; };
interface Rnd { name: string; set: Set; r: number; skuOl: Record<string, number>; skuPc: Record<string, number>; custOl: Record<string, number>; custPc: Record<string, number>; custOd: Record<string, number>; pair: Record<string, Record<string, number>> | null; dl: Record<string, number> }
const dlContracts = (d: any) => Object.fromEntries(d.sales.contracts.map((k: any) => [k.customer, hour(k.orderDeadline)]));
const ROUNDS: Rnd[] = [
  { name: 'trial R0', set: 'trial', r: 0, skuOl: arr(t0.sales.productResults, 'sku', 'slOrderLines'), skuPc: arr(t0.sales.productResults, 'sku', 'slPieces'), custOl: arr(t0.sales.customerResults, 'customer', 'slOrderLines'), custPc: arr(t0.sales.customerResults, 'customer', 'slPieces'), custOd: arr(t0.sales.customerResults, 'customer', 'slOrders'), pair: pairs(t0.sales.customerProduct), dl: dlContracts(t0) },
  ...([[t1, 'trial R1', 1], [t2, 'trial R2', 2]] as const).map(([g, name, r]) => ({ name, set: 'trial' as Set, r, skuOl: byKey(g.products, 'slOrderLines'), skuPc: byKey(g.products, 'slPieces'), custOl: byKey(g.customers, 'slOrderLines'), custPc: byKey(g.customers, 'slPieces'), custOd: byKey(g.customers, 'slOrders'), pair: null, dl: Object.fromEntries(Object.entries(g.decisions.sales.customers).map(([c, v]: [string, any]) => [c, hour(v.orderDeadline)])) })),
  { name: 'official R0', set: 'official', r: 0, skuOl: arr(o0.sales.productResults, 'sku', 'slOrderLines'), skuPc: arr(o0.sales.productResults, 'sku', 'slPieces'), custOl: arr(o0.sales.customerResults, 'customer', 'slOrderLines'), custPc: arr(o0.sales.customerResults, 'customer', 'slPieces'), custOd: arr(o0.sales.customerResults, 'customer', 'slOrders'), pair: pairs(o0.sales.customerProduct), dl: dlContracts(o0) },
  ...([[o1, 'official R1', 1], [o2, 'official R2', 2]] as const).map(([g, name, r]) => ({ name, set: 'official' as Set, r, skuOl: byKey(g.products, 'slOrderLines'), skuPc: byKey(g.products, 'slPieces'), custOl: byKey(g.customers, 'slOrderLines'), custPc: byKey(g.customers, 'slPieces'), custOd: byKey(g.customers, 'slOrders'), pair: pairs(g.customerProducts), dl: Object.fromEntries(['Super', 'Convi', 'SAVE'].map((c) => [c, hour(g.decisions.sales[c]['Order deadline'])])) })),
];
const DATA: Record<Set, any> = { trial: t0, official: o0 };
const UNITS: Record<Set, Record<string, Record<string, number>>> = { trial: units(t0), official: units(o0) };
const LINES: Record<Set, Record<string, Record<string, number>>> = { trial: customerSkuLineWeights(t0j as unknown as Round0Data), official: customerSkuLineWeights(o0j as unknown as Round0Data) };
const k = COEFFS.deadlineShortagePerHour.value; // trial, 3 round (11/12) — dùng cho CẢ vòng chính thức (official chưa đổi deadline lần nào)
const avg = (w: Record<string, number>, sl: Record<string, number>) => { const s = Object.keys(w); return s.reduce((a, x) => a + w[x] * sl[x], 0) / s.reduce((a, x) => a + w[x], 0); };
const rmse = (e: number[]) => 100 * Math.sqrt(e.reduce((s, x) => s + x * x, 0) / e.length);
/** Dự báo SL khách round r từ SL SKU THẬT của round r, neo R0 cùng bộ; trả về sai số (dự báo − game) của 12 khách × round ngoài R0. */
function predictErrors(f: (c: string, set: Set, r0: Rnd, r: Rnd) => number, pick: (r: Rnd) => Record<string, number>) {
  const out: { name: string; c: string; e: number }[] = [];
  for (const r of ROUNDS.filter((x) => x.r > 0)) {
    const r0 = ROUNDS.find((x) => x.set === r.set && x.r === 0)!;
    for (const c of Object.keys(pick(r))) out.push({ name: r.name, c, e: f(c, r.set, r0, r) - pick(r)[c] });
  }
  return out;
}
const dd = (c: string, r0: Rnd, r: Rnd) => k * (Math.max(0, r.dl[c] - 12) - Math.max(0, r0.dl[c] - 12));

describe('Công tắc 19/12 — đã BẬT (CEO giao Claude chọn 19/12)', () => {
  it('customerSlLineWeights = 1', () => {
    for (const id of CALIBRATION_SWITCHES_1912) expect(saved[ALL.indexOf(id)], id).toBe(1);
  });
});

describe('Số game: SL order lines của khách là trung bình theo DÒNG ĐƠN, không theo đơn vị bán', () => {
  it('Số dòng đơn/tuần theo SKU chênh ≤ 3 lần trong khi lượng bán/tuần chênh > 10 lần (trial R0, official R0)', () => {
    for (const d of [t0, o0]) {
      const lines = d.sales.productResults.map((p: any) => p.orderLinesPerWeek as number);
      const dem: Record<string, number> = {};
      for (const x of d.sales.customerProduct) dem[x.sku] = (dem[x.sku] ?? 0) + x.demandPerWeek;
      expect(Math.max(...lines) / Math.min(...lines)).toBeLessThanOrEqual(3);
      expect(Math.max(...Object.values(dem)) / Math.min(...Object.values(dem))).toBeGreaterThan(10);
    }
  });
  it('Trọng số dòng từng cặp (IPF): tổng theo SKU = số dòng SKU của game, tổng theo khách lệch ≤ 3% (2 bảng game không cộng ra cùng tổng)', () => {
    for (const set of ['trial', 'official'] as const) {
      const d = DATA[set], m = LINES[set];
      for (const p of d.sales.productResults) {
        const col = Object.values(m).reduce((s, row) => s + (row[p.sku] ?? 0), 0);
        expect(col, `${set} ${p.sku}`).toBeCloseTo(p.orderLinesPerWeek, 6);
      }
      for (const c of d.sales.customerResults) {
        const row = Object.values(m[c.customer]).reduce((s, x) => s + x, 0);
        expect(Math.abs(row / c.orderLinesPerWeek - 1), `${set} ${c.customer}`).toBeLessThan(0.03);
      }
    }
  });
  it('Từ SL từng cặp khách × SKU (4 round có số cặp): gộp theo dòng IPF lệch TB 0,17 điểm (≤ 0,25), theo đơn vị 1,09 điểm (≥ 0,9)', () => {
    const err = (w: (set: Set, c: string, s: string) => number) => ROUNDS.filter((r) => r.pair).flatMap((r) => Object.keys(r.custOl).map((c) => {
      const p = r.pair![c];
      return avg(Object.fromEntries(Object.keys(p).map((s) => [s, w(r.set, c, s)])), p) - r.custOl[c];
    }));
    const mae = (e: number[]) => 100 * e.reduce((s, x) => s + Math.abs(x), 0) / e.length;
    const eLines = err((set, c, s) => LINES[set][c][s]), eUnits = err((set, c, s) => UNITS[set][c][s]);
    expect(eLines.length).toBe(12);
    expect(mae(eLines)).toBeLessThan(0.25);
    expect(mae(eUnits)).toBeGreaterThan(0.9);
  });
  it('Dự báo SL order lines khách từ SL SKU THẬT (12 khách × round ngoài R0): dòng IPF + cộng thẳng + deadline trial RMSE ≤ 0,35 điểm (official ≤ 0,2, không tham số nào dò trên official); cách cũ (đơn vị, tỷ số mũ 1,7) ≥ 1,0', () => {
    const lineAdd = predictErrors((c, set, r0, r) => r0.custOl[c] - ((1 - avg(LINES[set][c], r.skuOl)) - (1 - avg(LINES[set][c], r0.skuOl))) - dd(c, r0, r), (r) => r.custOl);
    const old = predictErrors((c, set, r0, r) => {
      const s0 = 1 - avg(UNITS[set][c], r0.skuOl), s1 = 1 - avg(UNITS[set][c], r.skuOl);
      const d0 = k * Math.max(0, r0.dl[c] - 12), d1 = k * Math.max(0, r.dl[c] - 12);
      return 1 - d1 - (1 - r0.custOl[c] - d0) * Math.pow(s1 / s0, COEFFS.customerShortageExp.value);
    }, (r) => r.custOl);
    expect(lineAdd.length).toBe(12);
    expect(rmse(lineAdd.map((x) => x.e))).toBeLessThan(0.35);
    expect(rmse(lineAdd.filter((x) => x.name.startsWith('official')).map((x) => x.e))).toBeLessThan(0.2);
    expect(rmse(old.map((x) => x.e))).toBeGreaterThan(1.0);
    // SAVE (bán đủ 6 SKU, nhiều dòng SKU bán chậm SL thấp): cách cũ dự báo cao hơn game 1,6 / 2,4 điểm
    for (const x of old.filter((y) => y.c === 'SAVE')) expect(x.e, x.name).toBeGreaterThan(0.015);
    for (const x of lineAdd.filter((y) => y.c === 'SAVE')) expect(Math.abs(x.e), x.name).toBeLessThan(0.003);
  });
  it('Pieces (trọng số đơn vị đúng định nghĩa): cộng thẳng RMSE ≤ 0,45 điểm, tỷ số mũ 1,7 ≥ 1,0; Orders: (1 − orders) tỷ lệ (1 − order lines) của khách RMSE ≤ 0,25, cộng thẳng ≥ 3', () => {
    const pcAdd = predictErrors((c, set, r0, r) => r0.custPc[c] - ((1 - avg(UNITS[set][c], r.skuPc)) - (1 - avg(UNITS[set][c], r0.skuPc))) - dd(c, r0, r) * (1 - r0.custPc[c]) / (1 - r0.custOl[c]), (r) => r.custPc);
    const pcOld = predictErrors((c, set, r0, r) => 1 - (1 - r0.custPc[c]) * Math.pow((1 - avg(UNITS[set][c], r.skuPc)) / (1 - avg(UNITS[set][c], r0.skuPc)), COEFFS.customerShortageExp.value), (r) => r.custPc);
    const odRatio = predictErrors((c, _s, r0, r) => 1 - (1 - r0.custOd[c]) * (1 - r.custOl[c]) / (1 - r0.custOl[c]), (r) => r.custOd);
    const odAdd = predictErrors((c, _s, r0, r) => r0.custOd[c] - (r0.custOl[c] - r.custOl[c]), (r) => r.custOd);
    expect(rmse(pcAdd.map((x) => x.e))).toBeLessThan(0.45);
    expect(rmse(pcOld.map((x) => x.e))).toBeGreaterThan(1.0);
    expect(rmse(odRatio.map((x) => x.e))).toBeLessThan(0.25);
    expect(rmse(odAdd.map((x) => x.e))).toBeGreaterThan(3);
  });
});

describe('Model khi bật công tắc customerSlLineWeights', () => {
  const slOl = (r: Results, c: string) => r.sales.customers.find((x) => x.customer === c)!.slOrderLines;
  const pen = (r: Results) => r.finance.rows.filter((x) => !x.isTotal && /^Penalty service level – SAVE$/.test(x.label)).reduce((s, x) => s + x.value, 0);
  const pbGame = () => o2g.finance.find((x: any) => x.label === 'SAVE' && x.parent === 'Service level')!.r2 as number;
  const run = <T,>(v: number, f: () => T): T => { sw.customerSlLineWeights.value = v; try { return f(); } finally { sw.customerSlLineWeights.value = saved[ALL.indexOf('customerSlLineWeights')]; } };

  it('baseline vẫn = sheet (trial R0, official R0): SL pieces / order lines / orders từng khách, ROI', () => {
    for (const [data, j] of [[trial, t0], [off, o0]] as const) {
      const b = run(1, () => simulate(baselineInputs(data), data));
      for (const c of j.sales.customerResults) {
        const m = b.sales.customers.find((x) => x.customer === c.customer)!;
        expect(m.slPieces).toBe(c.slPieces); expect(m.slOrderLines).toBe(c.slOrderLines); expect(m.slOrders).toBe(c.slOrders);
      }
      expect(b.finance.roi).toBe(run(0, () => simulate(baselineInputs(data), data)).finance.roi);
    }
  });
  it('bật thì vòng chính thức KHÔNG dùng deadline 0,0028 (phần bù cho lỗi gộp đơn vị), kể cả khi bật deadlineOfficialRule', () => {
    sw.deadlineOfficialRule.value = 1;
    try {
      expect(run(1, () => deadlinePerHour(off))).toBe(COEFFS.deadlineShortagePerHour.value);
      expect(run(0, () => deadlinePerHour(off))).toBe(COEFFS.deadlineShortagePerHourOfficial.value);
    } finally { restore(); }
  });
  it('official R2 (B+, số NCC thật), riêng công tắc này (5 công tắc 18/12 = 0): SL order lines SAVE lệch game < 0,5 điểm khi bật, > 2 điểm khi tắt; thưởng/phạt SAVE lệch < €15k khi bật', () => {
    const iso = <T,>(f: () => T): T => { CALIBRATION_SWITCHES_1812.forEach((id) => { sw[id].value = 0; }); try { return f(); } finally { restore(); } };
    const on = before2212(() => iso(() => run(1, () => simulate(inputsAct, off)))), offRes = before2212(() => iso(() => run(0, () => simulate(inputsAct, off))));
    const game = o2g.customers.SAVE.slOrderLines;
    expect(Math.abs(slOl(on, 'SAVE') - game)).toBeLessThan(0.005);
    expect(Math.abs(slOl(offRes, 'SAVE') - game)).toBeGreaterThan(0.02);
    expect(Math.abs(pen(on) - pbGame())).toBeLessThan(15_000);
  });
  it('official R2, MẶC ĐỊNH 19/12 (thêm luật promotion theo sheet → bán nhiều hơn, SL SKU thấp hơn chút): SAVE lệch < 0,6 điểm, thưởng/phạt SAVE lệch < €25k (model phạt nặng hơn game €22k — ghi lại); cách cũ lệch +2,3 điểm, +€82k', () => {
    const r = simulate(inputsAct, off);
    expect(Math.abs(slOl(r, 'SAVE') - o2g.customers.SAVE.slOrderLines)).toBeLessThan(0.006);
    expect(Math.abs(pen(r) - pbGame())).toBeLessThan(25_000);
  });
  it('GIÁ PHẢI TRẢ (ghi lại, không che): Convi chỉ mua 3 SKU PET mà SL order lines PET model THẤP hơn game ở official R2 (lỗi tầng SKU, trước bị cách gộp cũ che) → bật thì Convi thấp hơn game > 1 điểm', () => {
    const on = before2412(() => run(1, () => simulate(inputsAct, off))); // giới hạn của bản trước 24/12; lớp neo Round 2 sửa chỗ này
    for (const sku of ['Orange PET', 'C-power PET', 'Mango PET']) {
      const m = on.sc.products.find((p) => p.sku === sku)!.sheet.slOrderLines.value!;
      expect(m, sku).toBeLessThan(o2g.products[sku as 'Orange PET'].slOrderLines);
    }
    expect(o2g.customers.Convi.slOrderLines - slOl(on, 'Convi')).toBeGreaterThan(0.01);
  });
});
