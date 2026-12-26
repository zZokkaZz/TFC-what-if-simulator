// ROUND 2 CHÍNH THỨC — ô Forecast (Sales > forecasting). Luật game: Forecast = Weekly demand × (1 + %), bước 5%;
// SS và lot size tính theo tuần FORECAST; game KHÔNG tự chỉnh forecast khi promotion đổi (R2_Sales_forecasting, R2_SC_moi,
// R2_Sales_ket_luan_thu). Cách game lập kế hoạch: ƯỚC LƯỢNG (src/model/forecast.ts, ASSUMPTIONS mục 47).
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import trial from '../src/data/round0.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Inputs } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { officialR2StartInputs } from '../src/model/officialR2';
import { forecastEffect } from '../src/model/forecast';
import { demandBySku, SKUS } from '../src/model/sales';
import { COEFFS } from '../src/model/assumptions';
import { ROUND } from '../src/model/rules';
import { SALES_FORECAST, SALES_FORECAST_SKUS, validateDept } from '../src/sync/limits';
import { before2412, truocR3KQ } from './truoc2212';
import { makeSanitizer } from '../src/sync/sanitize';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const d = off as unknown as Round0Data;
const t = trial as unknown as Round0Data;
const start = officialR2StartInputs(d, r2j as unknown as OfficialR2Data, r1j as unknown as OfficialR1Results);
const startRes = simulate(start, d);
const withFc = (i: Inputs, f: (s: SkuKey) => number): Inputs => ({ ...i, sales: { ...i.sales, forecastPct: Object.fromEntries(SKUS.map((s) => [s, f(s)])) as Record<SkuKey, number> } });
const heavy = (i: Inputs): Inputs => { const x = structuredClone(i); for (const c of Object.values(x.sales.customers)) c.promotionalPressure = 'Heavy'; return x; };

describe('Dữ liệu: Weekly demand = đúng tab R2_Sales_forecasting (số game)', () => {
  const wb = XLSX.readFile('data/official/TFC_Official_R2.xlsx');
  const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(wb.Sheets['R2_Sales_forecasting'], { header: 1, raw: true, defval: null, blankrows: false });
  const h = rows.findIndex((r) => String(r[0] ?? '').trim() === 'Thị trường');
  const col = (re: RegExp) => rows[h].findIndex((x) => re.test(String(x ?? '')));
  it('6 SKU, từng ô bằng Excel', () => {
    const NAME: Record<SkuKey, string> = { 'Orange 1L': 'Fressie Orange 1 liter', 'Mango 1L': 'Fressie Orange/Mango 1 liter', 'C-power 1L': 'Fressie Orange/Mango+C 1L', 'Orange PET': 'Fressie Orange PET', 'C-power PET': 'Fressie Orange/C-power PET', 'Mango PET': 'Fressie Orange/Mango PET' };
    expect(d.forecasting).toHaveLength(6);
    for (const f of d.forecasting!) {
      const r = rows.find((x) => String(x[col(/^SKU$/)] ?? '').trim() === NAME[f.sku])!;
      expect(f.weeklyDemand, f.sku).toBe(r[col(/^Weekly demand$/)]);
    }
  });
  it('0% = nhu cầu baseline model: Weekly demand game lệch nhu cầu R0 của model ≤ 0,25% (làm tròn trăm)', () => {
    for (const f of d.forecasting!) {
      const m = d.products.find((p) => p.key === f.sku)!.demandPerWeek;
      expect(Math.abs(f.weeklyDemand / m - 1), f.sku).toBeLessThan(0.0025);
    }
  });
  it('bộ R2 đang nhập: % forecast = file (0% cả 6 SKU)', () => {
    for (const f of (r2j as unknown as OfficialR2Data).sales.forecasting) expect(start.sales.forecastPct[f.sku]).toBe(f.pct);
  });
  it('trial không có màn hình forecasting', () => expect(t.forecasting).toBeUndefined());
});

describe('Baseline giữ nguyên (0% và nhu cầu không đổi → r = 1)', () => {
  it('official R0: không lệch, ROI = sheet', () => {
    const r = simulate(baselineInputs(d), d);
    expect(r.forecast.enabled).toBe(true);
    expect(r.forecast.active).toBe(false);
    expect(r.finance.roi).toBeCloseTo(d.finance.totals.roi, 10);
  });
  it('bộ R2 đang nhập: không lệch', () => {
    expect(startRes.forecast.active).toBe(false);
    for (const p of startRes.forecast.products) { expect(p.ratio).toBe(1); expect(p.ssEffective).toBe(p.ssDecision); }
  });
  it('trial: ô forecast không có tác dụng (game tự forecast) — đổi % không đổi số nào', () => {
    const b = baselineInputs(t);
    const a = simulate(b, t), c = simulate(withFc(b, () => 0.2), t);
    expect(c.forecast.enabled).toBe(false);
    expect(c.finance.roi).toBe(a.finance.roi);
    expect(c.sc.stockValue.total).toBe(a.sc.stockValue.total);
  });
});

describe('Hướng tác động (bộ R2 đang nhập)', () => {
  const up = simulate(withFc(start, () => 0.1), d), down = simulate(withFc(start, () => -0.1), d);
  it('forecast +10% (bias dương): tồn TP và NL tăng, obsolete tăng, ROI giảm', () => {
    expect(up.sc.stockValue.products).toBeGreaterThan(startRes.sc.stockValue.products);
    expect(up.sc.stockValue.components).toBeGreaterThan(startRes.sc.stockValue.components);
    for (const p of up.sc.products) expect(p.obsoleteEst, p.sku).toBeGreaterThanOrEqual(startRes.sc.products.find((x) => x.sku === p.sku)!.obsoleteEst);
    expect(up.finance.roi).toBeLessThan(startRes.finance.roi);
  });
  it('forecast −10% (bias âm): SL pieces từng SKU giảm, tồn TP giảm', () => {
    for (const p of down.sc.products) expect(p.slPiecesEst, p.sku).toBeLessThan(startRes.sc.products.find((x) => x.sku === p.sku)!.slPiecesEst);
    expect(down.sc.stockValue.products).toBeLessThan(startRes.sc.stockValue.products);
  });
  it('sản lượng theo nhu cầu thật: giờ chạy dây chuyền không đổi theo forecast (khác tool, tool coi Demand = forecast)', () => {
    expect(up.opsRaw.production.map((p) => p.demandUnits)).toEqual(startRes.opsRaw.production.map((p) => p.demandUnits));
  });
  it('SS hiệu dụng = SS × r − (1 − r) × (interval + frozen R0) × hệ số', () => {
    const p = down.forecast.products.find((x) => x.sku === 'Orange 1L')!;
    const P = start.sc.products['Orange 1L'].productionIntervalDays / ROUND.daysPerWeek;
    expect(p.ratio).toBeCloseTo(0.9, 12);
    expect(p.ssEffective).toBeCloseTo(p.ssDecision * 0.9 - 0.1 * (P + d.supplyChain.frozenPeriodWeeks) * COEFFS.forecastBiasWindow.value, 12);
  });
  it('NL: SS và lot size × r_NL (forecast NL = Σ BOM × forecast SKU)', () => {
    for (const c of up.forecast.components) {
      expect(c.ratio, c.key).toBeCloseTo(1.1, 12);
      expect(c.ssEffective).toBeCloseTo(c.ssDecision * 1.1, 12);
      expect(c.lotEffective).toBeCloseTo(c.lotDecision * 1.1, 12);
    }
  });
  it('bảng SC vẫn hiện ô quyết định (tuần forecast), không phải số hiệu dụng', () => {
    for (const p of down.sc.products) expect(p.safetyStockWeeks).toBe(start.sc.products[p.sku].safetyStockWeeks);
    for (const c of up.sc.components) expect(c.lotSizeWeeks).toBe(start.sc.components[c.key].lotSizeWeeks);
  });
  it('−100%: không vỡ số (lot NL chặn dưới, SS TP chặn −½ interval)', () => {
    const r = simulate(withFc(start, () => -1), d);
    expect(Number.isFinite(r.finance.roi)).toBe(true);
    for (const p of r.forecast.products) expect(p.ssEffective).toBeGreaterThanOrEqual(-start.sc.products[p.sku].productionIntervalDays / ROUND.daysPerWeek / 2 - 1e-12);
  });
});

describe('Promotion + forecast (game không tự chỉnh forecast)', () => {
  const h0 = simulate(heavy(start), d);
  it('Heavy, forecast 0% → forecast thấp hơn nhu cầu ở cả 6 SKU; mặc định 19/12 (promotion theo luật sheet, COEFFS.promoMidpointRuleOfficial): nhu cầu model +7,3…+8,1%, gợi ý +5%, SKU nào ≥ +7,5% thì +10% (game R2 thật: +6,7% với Super không khuyến mãi)', () => {
    for (const p of truocR3KQ(() => simulate(heavy(start), d)).forecast.products) {
      const up = p.demand / p.demandBase - 1;
      expect(p.ratio, p.sku).toBeLessThan(0.94);
      expect(up, p.sku).toBeGreaterThan(0.07); expect(up, p.sku).toBeLessThan(0.085);
      expect(p.suggestPct, p.sku).toBeCloseTo(up >= 0.075 ? 0.10 : 0.05, 12);
    }
  });
  it('26/12 (ASSUMPTIONS 72): Convi, SAVE Heavy đã chơi ở Round 2, 3 → lấy đúng nhu cầu thật; Super Heavy chưa chơi → vẫn theo luật Info Center', () => {
    const that = (r: number, c: string, s: SkuKey) => d.roundsPlayed!.find((x) => x.round === r)!.game.demand[c]?.[s] ?? 0;
    const sup = (s: SkuKey) => truocR3KQ(() => demandBySku({ ...d, sales: { ...d.sales, customerProduct: d.sales.customerProduct.filter((x) => x.customer === 'Super') } }, heavy(start)))[s];
    for (const p of h0.forecast.products) {
      const thuc = (['Convi', 'SAVE'] as const).reduce((a, c) => a + (that(2, c, p.sku) + that(3, c, p.sku)) / 2, 0);
      const sup0 = d.sales.customerProduct.find((x) => x.customer === 'Super' && x.sku === p.sku)!.demandPerWeek;
      const superHeavy = sup0 * sup(p.sku) / d.products.find((x) => x.key === p.sku)!.demandPerWeek;
      expect(p.demand / (thuc + superHeavy), p.sku).toBeCloseTo(1, 3);
      expect(p.ratio, p.sku).toBeLessThan(0.94);
    }
  });
  it('Heavy, cách cũ (promoMidpointRuleOfficial = 0): gợi ý +5% cả 6 SKU (nhu cầu model +5,6…+6,6%)', () => {
    const keep = COEFFS.promoMidpointRuleOfficial.value;
    COEFFS.promoMidpointRuleOfficial.value = 0;
    try {
      for (const p of truocR3KQ(() => simulate(heavy(start), d)).forecast.products) { expect(p.ratio, p.sku).toBeLessThan(0.97); expect(p.suggestPct, p.sku).toBeCloseTo(0.05, 12); }
    } finally { COEFFS.promoMidpointRuleOfficial.value = keep; }
  });
  it('Heavy, forecast theo gợi ý → lệch còn < 2,5% và SL pieces cao hơn khi để 0%', () => {
    const i = withFc(heavy(start), (s) => h0.forecast.products.find((p) => p.sku === s)!.suggestPct);
    const r = simulate(i, d);
    for (const p of r.forecast.products) expect(Math.abs(p.ratio - 1), p.sku).toBeLessThan(0.025);
    for (const p of r.sc.products) expect(p.slPiecesEst, p.sku).toBeGreaterThan(h0.sc.products.find((x) => x.sku === p.sku)!.slPiecesEst);
  });
  it('forecast = nhu cầu đúng tuyệt đối → kết quả = cách cũ (forecast theo nhu cầu)', () => {
    const h = before2412(() => simulate(heavy(start), d)); // nhu cầu của chính chuỗi cũ
    const i = withFc(heavy(start), (s) => { const p = h.forecast.products.find((x) => x.sku === s)!; return p.demand / p.demandBase - 1; });
    // Đo trên chuỗi cũ: bỏ `forecasting` khỏi dữ liệu cũng làm mốc neo Round 2 (24/12) mất phần forecast của chính nó; phần neo kiểm ở tests/neo-r2.test.ts
    before2412(() => {
      const r = simulate(i, d);
      expect(r.forecast.active).toBe(false);
      const old = simulate(heavy(start), { ...d, forecasting: undefined });
      expect(r.finance.roi).toBeCloseTo(old.finance.roi, 9);
    });
  });
});

describe('Đồng bộ: giới hạn web = firestore.rules', () => {
  it('validateDept: hợp lệ / chặn', () => {
    expect(validateDept('sales', { forecastPct: { 'Orange 1L': 0.05, 'Mango PET': -1, 'C-power 1L': 3.05 } })).toEqual([]);
    expect(validateDept('sales', { forecastPct: { 'Orange 1L': -1.05 } })).toHaveLength(1);
    expect(validateDept('sales', { forecastPct: { 'Orange 1L': 3.1 } })).toHaveLength(1);
    expect(validateDept('sales', { forecastPct: { 'Apple 1L': 0 } })).toHaveLength(1);
    expect(validateDept('sales', { forecastPct: { 'Orange 1L': '5' } })).toHaveLength(1);
  });
  it('SKU và khoảng trong rules khớp limits.ts và SKUS của model', () => {
    const rules = readFileSync('firestore.rules', 'utf8');
    expect([...SALES_FORECAST_SKUS]).toEqual(SKUS);
    expect(rules).toContain(`v >= ${SALES_FORECAST.min} && v <= ${SALES_FORECAST.max}`);
    const keys = rules.match(/function validForecast\(m\) \{\s*return m\.keys\(\)\.hasOnly\(\[([^\]]*)\]\)/)![1];
    expect(keys.split(',').map((x) => x.trim().replace(/'/g, ''))).toEqual([...SALES_FORECAST_SKUS]);
    expect(rules).toMatch(/hasOnly\(\['customers', 'shortageRule', 'customerPriority', 'forecastPct', 'catMgmtOff'\]\)/);
  });
  it('bản lưu cũ không có forecastPct → 0% (baseline); bản có → nhận', () => {
    const san = makeSanitizer(baselineInputs(d));
    const old = san('sales', { customers: {}, shortageRule: 'Proportional' }) as Inputs['sales'];
    expect(Object.values(old.forecastPct)).toEqual([0, 0, 0, 0, 0, 0]);
    const now = san('sales', { forecastPct: { 'Orange 1L': 0.05 } }) as Inputs['sales'];
    expect(now.forecastPct['Orange 1L']).toBe(0.05);
    expect(now.forecastPct['Mango PET']).toBe(0);
  });
});

describe('forecastEffect: không lệch → trả đúng object inputs (không copy)', () => {
  it('identity', () => { expect(forecastEffect(start, d).modelInputs).toBe(start); });
});
