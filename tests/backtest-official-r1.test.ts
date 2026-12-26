// Backtest ROUND 1 VÒNG CHÍNH THỨC (10/12): chạy lại đúng bộ quyết định đã nộp (notes/round1_official_patch.json) trên dữ liệu
// official R0 và so với kết quả thật (data/official/TFC_Official_R1_KQ.xlsx → src/data/official/round1_results.json).
// Như backtest trial: nhập CI / reliability / rejection THẬT của NCC (như đội nhập ô "số game") để đo lỗi cấu trúc của model;
// thêm 1 phép đo với số NCC ƯỚC LƯỢNG (đúng thứ đội thấy trên web trước khi nộp). Số game đọc từ JSON (test dữ liệu riêng), không gõ tay.
// Ngưỡng = sai số model sau hiệu chỉnh 10/12 + biên nhỏ — chặn hồi quy; phân tích: OFFICIAL_R1_ANALYSIS.md.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import gj from '../src/data/official/round1_results.json';
import type { Round0Data } from '../src/data/types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Results } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { buildKpis } from '../src/model/kpi';
import { salesSlCurve } from '../src/model/ciLookup';
import { before2212, before2412, truocR3KQ } from './truoc2212';
import { CALIBRATION_SWITCHES_1812, CALIBRATION_SWITCHES_1912, COEFFS } from '../src/model/assumptions';

process.env.OFFICIAL = '1'; // scripts/eval.ts đọc biến này lúc nạp: gốc = official R0
const { apply } = await import('../scripts/eval');

const d = off as unknown as Round0Data;
const g = gj as unknown as OfficialR1Results;
const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
const actual = structuredClone(patch);
for (const c of Object.keys(actual.purchasing.terms)) {
  const t = actual.purchasing.terms[c], comp = (g.components as any)[c];
  t.ciGame = (g.decisions.purchasing as any)[c]['Contract index'];
  t.reliabilityActual = comp.reliability;
  t.rejectionActual = comp.rejection;
}
const b = simulate(baselineInputs(d), d);
const r = simulate(apply(actual), d);
const rEst = simulate(apply(patch), d);
// Cách tính TRƯỚC 19/12 (mọi công tắc hiệu chỉnh = 0): giữ để chặn hồi quy phần code cũ. ROI cũ khớp game nhờ lỗi bù nhau (ASSUMPTIONS 60–61).
const SW = [...CALIBRATION_SWITCHES_1812, ...CALIBRATION_SWITCHES_1912];
const withOld = <T,>(f: () => T): T => {
  const cf = COEFFS as unknown as Record<string, { value: number }>, keep = SW.map((id) => cf[id].value);
  SW.forEach((id) => { cf[id].value = 0; });
  try { return f(); } finally { SW.forEach((id, i) => { cf[id].value = keep[i]; }); }
};
const rOld = before2212(() => withOld(() => simulate(apply(actual), d)));
const rEstOld = before2212(() => withOld(() => simulate(apply(patch), d)));
const r2212 = before2412(() => simulate(apply(actual), d)), rEst2212 = before2412(() => simulate(apply(patch), d)); // bản 22/12, trước lớp neo Round 2 (24/12)
const r1912 = before2212(() => simulate(apply(actual), d)); // mặc định 19/12, trước hiệu chỉnh 22/12
const gf = (l: string) => g.finance.find((x) => x.label === l)!.r1;
const fin = (res: Results, l: string) => res.finance.rows.find((x) => x.label === l)!.value;
const kpi = (res: Results, l: string) => buildKpis(d, res, b).find((k) => k.label === l)!.scenario!;
const gk = (l: string) => (g.kpis.find((k) => k.kpi === l)!.rounds['1'] ?? NaN) / 100;
const rmse = (xs: number[]) => Math.sqrt(xs.reduce((s, x) => s + x * x, 0) / xs.length);

describe('Backtest official R1 (số NCC thật)', () => {
  it('Cách tính trước 19/12 (công tắc = 0): ROI ±0,5 điểm (model 22,39% vs game 22,53%; trước hiệu chỉnh 10/12: 18,44% với số NCC ước lượng); OP ±€20k; doanh thu ±1,5%', () => {
    expect(Math.abs(rOld.finance.roi - g.ranking.roi)).toBeLessThan(0.005);
    expect(Math.abs(rOld.finance.operatingProfit - gf('Operating profit'))).toBeLessThan(20000);
    expect(Math.abs(rOld.finance.realizedRevenue / gf('Realized revenue') - 1)).toBeLessThan(0.015);
  });
  it('GIÁ PHẢI TRẢ khi bật hiệu chỉnh 19/12 (mặc định): ROI model THẤP hơn game 1,2–2,3 điểm (20,77% vs 22,53%) — lỗi bù nhau lộ ra: SL SKU PET official model thấp → phạt / thưởng Convi thấp; scrap, tồn model cao (ASSUMPTIONS 61–62); doanh thu ±1,5%', () => {
    expect(g.ranking.roi - r1912.finance.roi).toBeGreaterThan(0.012);
    expect(g.ranking.roi - r1912.finance.roi).toBeLessThan(0.023);
    expect(Math.abs(r.finance.realizedRevenue / gf('Realized revenue') - 1)).toBeLessThan(0.015);
  });
  it('Purchase value ±2% (obsolete thấp hơn → mua ít hơn; trước hiệu chỉnh +5%)', () => {
    expect(Math.abs(fin(r, 'Purchase value') / gf('Purchase value') - 1)).toBeLessThan(0.02);
  });
  it('Service level: RMSE SL pieces 6 SKU < 1,3 điểm, SL order lines 3 khách < 1,0 điểm (10/12: 2,9 / 2,2 → 1,1 / 1,2; 11/12 thêm phần deadline: 0,8), KPI SL order lines ±1 điểm', () => {
    expect(rmse(r.sc.products.map((p) => p.slPiecesEst - g.products[p.sku].slPieces))).toBeLessThan(0.013);
    expect(rmse(r.sales.customers.map((c) => c.slOrderLines - (g.customers as any)[c.customer].slOrderLines))).toBeLessThan(0.01);
    expect(Math.abs(kpi(r, 'Service level outbound order lines') - gk('Service level outbound order lines'))).toBeLessThan(0.01);
  });
  it('Obsolete: RMSE 6 SKU < 2,2 điểm (trước 4,1); KPI model 4,0% vs game 1,9% — giới hạn đã biết: model vẫn CAO hơn game, < 4,5%', () => {
    expect(rmse(r.sc.products.map((p) => p.obsoleteEst - g.products[p.sku].obsolete))).toBeLessThan(0.022);
    const k = kpi(r, 'Obsolete products (%)');
    expect(k).toBeGreaterThan(gk('Obsolete products (%)'));
    expect(k).toBeLessThan(0.045);
  });
  it('Plan adherence: giới hạn đã biết — model 91,1% THẤP hơn game 94,0%, lệch < 3,5 điểm (trước 90,3%)', () => {
    const truoc = truocR3KQ(() => simulate(apply(actual), d)).ops.line.planAdherence; // bản 25/12: 93,3%
    expect(truoc).toBeLessThan(g.line.adherence);
    expect(g.line.adherence - truoc).toBeLessThan(0.035);
    expect(Math.abs(r.ops.line.planAdherence - g.line.adherence)).toBeLessThan(0.005); // 26/12 (ASSUMPTIONS 71): 94,2% so game 94,0%
  });
  it('Giới hạn đã biết: Stock model cao hơn game 3–8% (Orange tồn 4,6 vs 3,7 tuần do làm tròn cỡ đơn 60.000 L) → Investment cao hơn ≤ 1%; trước 11/12: +10,8% (giá vốn TP chỉ theo giá vật tư)', () => {
    const k = fin(r1912, 'Stock') / gf('Stock') - 1;
    expect(k).toBeGreaterThan(0.03);
    expect(k).toBeLessThan(0.08);
    expect(Math.abs(r.finance.investment / gf('Investment') - 1)).toBeLessThan(0.01);
  });
  it('Giá vốn TP/đv trong tồn (giá trị ÷ (tuần tồn × nhu cầu)): 6 SKU model/game trong ±7%, tổng giá trị tồn TP ±5% (11/12; trước: +6…+15%, tổng +5,8%)', () => {
    let tm = 0, tg = 0;
    for (const p of r.sc.products) {
      const q = g.products[p.sku];
      const k = (p.stockValue / p.sheet.stockWeeks.value!) / (q.stockValue / q.stockWeeks);
      expect(Math.abs(k - 1), p.sku).toBeLessThan(0.07);
      tm += p.stockValue; tg += q.stockValue;
    }
    expect(Math.abs(tm / tg - 1)).toBeLessThan(0.05);
  });
  it('Giới hạn đã biết, cách tính trước 19/12: SAVE (giao theo pallet, 20.00) game SL order lines 96,4% < model 97,7% (trước 11/12: 98,1%); Convi game 99,1% > model', () => {
    const sl = (cu: string) => rOld.sales.customers.find((c) => c.customer === cu)!.slOrderLines;
    expect(sl('SAVE')).toBeGreaterThan((g.customers as any).SAVE.slOrderLines);
    expect(sl('Convi')).toBeLessThan((g.customers as any).Convi.slOrderLines);
  });
  it('Bản 19–22/12 (gộp SL theo dòng đơn): SAVE lệch game < 1 điểm (95,8 vs 96,4); Convi thấp hơn game > 1 điểm (97,6 vs 99,1: SL SKU PET model thấp — lỗi tầng SKU, ASSUMPTIONS 61)', () => {
    const sl = (cu: string) => r2212.sales.customers.find((c) => c.customer === cu)!.slOrderLines;
    expect(Math.abs(sl('SAVE') - (g.customers as any).SAVE.slOrderLines)).toBeLessThan(0.01);
    expect((g.customers as any).Convi.slOrderLines - sl('Convi')).toBeGreaterThan(0.01);
  });
});

describe('Số NCC ước lượng (đúng thứ đội thấy trên web khi nộp)', () => {
  it('Cách tính trước 19/12 (công tắc = 0): ROI ±0,6 điểm (model 22,15% vs game 22,53%; trước hiệu chỉnh 10/12: 18,44%)', () => {
    expect(Math.abs(rEstOld.finance.roi - g.ranking.roi)).toBeLessThan(0.006);
  });
  it('Bản 19–22/12: ROI thấp hơn game 1,2–2,5 điểm (cùng nguyên nhân với số NCC thật)', () => {
    expect(g.ranking.roi - rEst2212.finance.roi).toBeGreaterThan(0.012);
    expect(g.ranking.roi - rEst2212.finance.roi).toBeLessThan(0.025);
  });
});

describe('Bản 24/12 (mức giao neo Round 2, ASSUMPTIONS 68) — Round 1 là kiểm ngoài mẫu', () => {
  it('ROI lệch game < 0,9 điểm với cả số NCC thật lẫn ước lượng, sát hơn bản 22/12; SL order lines từng khách lệch < 0,6 điểm', () => {
    for (const [now, old] of [[r, r2212], [rEst, rEst2212]] as const) {
      const gap = (x: Results) => Math.abs(x.finance.roi - g.ranking.roi);
      expect(gap(now)).toBeLessThan(0.009); expect(gap(now)).toBeLessThan(gap(old));
      for (const c of now.sales.customers) expect(Math.abs(c.slOrderLines - (g.customers as any)[c.customer].slOrderLines), c.customer).toBeLessThan(0.006);
    }
  });
});

describe('Luật thưởng SL đã xác minh bằng official R1: thưởng = ½ × (CI bảng tại SL đạt − CI bảng tại SL hứa) × contracted ÷ CI', () => {
  it('tỷ lệ suy ra từ file 3 khách = COEFFS.salesBonusCiShare ± 0,01 (Super 0,496 / Convi 0,500 / SAVE 0,498)', () => {
    for (const k of d.sales.contracts) {
      const f = salesSlCurve(k.customer, k.serviceLevel, k.contractIndex, d)!;
      const gc = (g.customers as any)[k.customer], dec = (g.decisions.sales as any)[k.customer];
      const share = (gc.bonus * dec['Contract index']) / (gc.contracted * (f(gc.slOrderLines)! - f(dec['Service level (%)'] / 100)!));
      expect(Math.abs(share - COEFFS.salesBonusCiShare.value), k.customer).toBeLessThan(0.01);
    }
  });
});
