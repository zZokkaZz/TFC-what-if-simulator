// Hiệu chỉnh 22/12/2026 (ASSUMPTIONS 63): 4 hệ số sửa theo kết quả official R1 + R2, kiểm lại trên trial R1 + R2.
// Số game đọc từ JSON (test dữ liệu so từng ô với Excel). Ghi cả chỗ khá lên lẫn chỗ tệ đi.
// `now` = bản 22/12 (chưa có lớp neo Round 2 của 24/12 — bản đó ở tests/neo-r2.test.ts).
import { describe, expect, it } from 'vitest';
import t0 from '../src/data/round0.json';
import t1j from '../src/data/round1.json';
import t2j from '../src/data/round2.json';
import o0 from '../src/data/official/round0.json';
import o1j from '../src/data/official/round1_results.json';
import type { Round0Data } from '../src/data/types';
import type { Inputs, Results } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { round1Inputs } from '../src/model/round1';
import { round2Inputs } from '../src/model/round2';
import { BEFORE_2212, COEFFS } from '../src/model/assumptions';
import { before2212, before2412 } from './truoc2212';

process.env.OFFICIAL_R2 = '1';
const { g: o2g, inputsAct } = await import('../scripts/backtest-official-r2');
const trial = t0 as unknown as Round0Data, off = o0 as unknown as Round0Data;
const o1 = o1j as any, o2 = o2g as any, t1 = t1j as any, t2 = t2j as any;
const { officialR2StartInputs } = await import('../src/model/officialR2');
const r2data = (await import('../src/data/official/round2.json')).default as any;
// Bộ R1 đã nộp với số NCC thật = bộ khởi đầu R2 (tests/official-r2-data.test.ts kiểm bằng nhau); rejection thật
const inR1 = officialR2StartInputs(off, r2data, o1) as Inputs;

const ROUNDS: { name: string; d: Round0Data; i: Inputs; g: any; roi: number }[] = [
  { name: 'trial R1', d: trial, i: (round1Inputs as any)(trial, t1), g: t1, roi: t1.finance.roi },
  { name: 'trial R2', d: trial, i: (round2Inputs as any)(trial, t2), g: t2, roi: t2.finance.roi },
  { name: 'official R1', d: off, i: inR1, g: o1, roi: o1.ranking.roi },
  { name: 'official R2', d: off, i: inputsAct as Inputs, g: o2, roi: o2.ranking.roi },
];
const res = ROUNDS.map((x) => ({ ...x, now: before2412(() => simulate(x.i, x.d)), old: before2212(() => simulate(x.i, x.d)) }));
const rmse = (xs: number[]) => Math.sqrt(xs.reduce((s, x) => s + x * x, 0) / xs.length);
const obs = (r: Results, g: any) => rmse(r.sc.products.map((p) => p.obsoleteEst - (g.products[p.sku].obsolete ?? g.products[p.sku].obsoletes)));
const stock = (r: Results, g: any) => r.sc.components.reduce((s, c) => s + Math.abs(c.stockValue - g.components[c.key].stockValue), 0);
const sd = (a: number[]) => { const m = a.reduce((s, x) => s + x, 0) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); };
const line = (r: Results, re: RegExp) => r.finance.rows.filter((x) => !x.isTotal && re.test(x.label)).reduce((s, x) => s + x.value, 0);
const gOff = (g: any, l: string, k: string) => g.finance.find((x: any) => x.label === l)[k] as number;

describe('Hiệu chỉnh 22/12 — baseline không đổi, giá trị đã chốt', () => {
  it('4 hệ số: 0,5 / 0,5 / 0,4 / 0,75; R0 trial và official vẫn đúng sheet, bằng bản cũ', () => {
    const want = { fgBatchDispersionExp: 0.5, obsoleteSpreadIntervalExp: 0.5, rmStockLateShortfall: 0.4, changeoverDisruptionWeight: 0.75 };
    for (const [id, v] of Object.entries(want)) expect((COEFFS as any)[id].value, id).toBe(v);
    expect(Object.keys(BEFORE_2212).sort()).toEqual(Object.keys(want).sort());
    for (const data of [trial, off]) {
      const f = () => simulate(baselineInputs(data), data).finance.roi;
      expect(f()).toBeCloseTo(before2212(f), 12);
    }
  });
});

describe('Bằng chứng từng hệ số (số game)', () => {
  it('Changeover là giờ dừng có kế hoạch: official R1 → R2 giờ changeover tăng > 50% mà plan adherence không giảm', () => {
    expect(o2.line.changeover / o1.line.changeover).toBeGreaterThan(1.5);
    expect(o2.line.adherence).toBeGreaterThanOrEqual(o1.line.adherence);
  });
  it('Giá trị tồn NL (Σ |lệch| 5 NL): giảm ở 3 round có NCC giao trễ nhiều; trial R1 (NCC ≥ 92%) tăng < €2,5k (ghi lại)', () => {
    for (const x of res.slice(1)) expect(stock(x.now, x.g), x.name).toBeLessThan(stock(x.old, x.g));
    expect(stock(res[0].now, t1) - stock(res[0].old, t1)).toBeLessThan(2_500);
  });
  it('Hủy hàng 6 SKU: sai số không tăng ở round nào; 2 round official giảm > 0,5 điểm', () => {
    for (const x of res) expect(obs(x.now, x.g), x.name).toBeLessThan(obs(x.old, x.g) + 0.0005);
    for (const x of res.slice(2)) expect(obs(x.old, x.g) - obs(x.now, x.g), x.name).toBeGreaterThan(0.005);
  });
  it('Tồn TP theo ngày official: độ lệch chuẩn gần game hơn (game đo từ tab Theo ngày)', () => {
    for (const x of res.slice(2)) {
      const upp = Object.fromEntries(off.products.map((p) => [p.key, p.unitsPerPallet])) as Record<string, number>;
      const days = Array.from({ length: 130 }, (_, i) => Object.entries(x.g.dailyStockWeeks.products as Record<string, number[]>).reduce((s, [k, w]) => s + (w.slice(-130)[i] * x.g.products[k].demandPerWeek) / upp[k], 0));
      const G = sd(days), N = sd(x.now.opsRaw.fg.daily.pallets), O = sd(x.old.opsRaw.fg.daily.pallets);
      expect(Math.abs(N - G), x.name).toBeLessThan(Math.abs(O - G));
    }
  });
});

describe('Kết quả bản mặc định mới (ghi lại để chặn hồi quy)', () => {
  it('ROI model − game: trial R1 < 0,5; trial R2 < 0,9 (TỆ HƠN bản cũ 0,4 — ghi lại); official R1 < 1,3 và official R2 < 0,9 điểm, cả hai sát hơn bản cũ', () => {
    const lim = [0.005, 0.009, 0.013, 0.009];
    res.forEach((x, i) => expect(Math.abs(x.now.finance.roi - x.roi), x.name).toBeLessThan(lim[i]));
    for (const x of res.slice(2)) expect(Math.abs(x.now.finance.roi - x.roi), x.name).toBeLessThan(Math.abs(x.old.finance.roi - x.roi));
  });
  it('Official R2: SL order lines Super, SAVE lệch < 0,3 điểm; Convi vẫn thấp hơn game 1–2 điểm (giới hạn đã biết: SL SKU PET)', () => {
    const s = (c: string) => res[3].now.sales.customers.find((x) => x.customer === c)!.slOrderLines - o2.customers[c].slOrderLines;
    expect(Math.abs(s('Super'))).toBeLessThan(0.003);
    expect(Math.abs(s('SAVE'))).toBeLessThan(0.003);
    expect(s('Convi')).toBeLessThan(-0.01);
    expect(s('Convi')).toBeGreaterThan(-0.02);
  });
  it('Overflow kho TP, Costs of scrap, Stock official: |lệch| giảm ở cả R1 và R2', () => {
    for (const [x, k] of [[res[2], 'r1'], [res[3], 'r2']] as const)
      for (const [re, l] of [[/^Overflow finished/, 'Overflow finished goods warehouse'], [/^Costs of scrap$/, 'Costs of scrap'], [/^Stock$/, 'Stock']] as const) {
        const G = gOff(x.g, l, k);
        expect(Math.abs(line(x.now, re) - G), `${x.name} ${l}`).toBeLessThan(Math.abs(line(x.old, re) - G));
      }
  });
  it('GIÁ PHẢI TRẢ: trial R2 Payment terms lệch 10–13% (€2k), tank yard < 5%; official R2 mua NL thấp hơn game < 2%', () => {
    const pt = line(res[1].now, /^Payment terms$/) / t2.finance.paymentTerms.r2 - 1;
    expect(pt).toBeGreaterThan(0.1); expect(pt).toBeLessThan(0.13);
    const ty = t2.finance.rows.find((x: any) => /tank yard/i.test(x.label)).r2;
    expect(Math.abs(line(res[1].now, /tank yard/i) / ty - 1)).toBeLessThan(0.05);
    const pv = res[3].now.finance.rows.filter((x) => !x.isTotal && /mua NL/i.test(x.group)).reduce((s, x) => s + x.value, 0);
    const G = gOff(o2, 'Purchase value', 'r2');
    expect(pv).toBeLessThan(G); expect(pv / G - 1).toBeGreaterThan(-0.02);
  });
});
