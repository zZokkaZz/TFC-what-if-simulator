// Test FUZZ (bài học Antigravity R2, 12/12): trước đây chỉ kiểm "số hữu hạn" trên vài kịch bản chọn tay → 277/500 bộ quyết định
// hợp lệ ngẫu nhiên của Antigravity ra Infinity / NaN (raw material costs, utilization kho 0 chỗ, tuần tồn NL khi bỏ hết SKU).
// Ở đây: 500 bộ quyết định ngẫu nhiên (hạt cố định → lặp lại được) TRONG khoảng game cho phép, trên bộ R2 chính thức, kiểm:
//   1. mọi số trong Results hữu hạn (không NaN / Infinity), không lỗi;
//   2. đẳng thức P&L: GM = doanh thu − COGS; OP = GM − Indirect; ROI = OP ÷ Investment;
//   3. bộ quyết định qua được kiểm tra trước khi ghi Firebase (validateDept) — khoảng web ⊇ khoảng game;
//   4. tool tái tạo (Production interval tool) hữu hạn ở mọi bộ;
//   5. phạt từng khách không vượt trần game (COEFFS.salesPenaltyMaxCiDrop).
import { describe, expect, it } from 'vitest';
import { COEFFS } from '../src/model/assumptions';
import off from '../src/data/official/round0.json';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import type { ComponentKey, Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Inputs } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { officialR2StartInputs } from '../src/model/officialR2';
import { catKey, catMgmtCells, SKUS } from '../src/model/sales';
import { COMPONENTS, defaultTerms } from '../src/model/purchasing';
import { productionTool } from '../src/model/productionTool';
import { validateDept } from '../src/sync/limits';
import { buildKpis } from '../src/model/kpi';

const d = off as unknown as Round0Data;
const start = officialR2StartInputs(d, r2j as unknown as OfficialR2Data, r1j as unknown as OfficialR1Results);

/** mulberry32 — PRNG có hạt (lặp lại được) */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function randomInputs(r: () => number): Inputs {
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = <T,>(xs: readonly T[]) => xs[Math.floor(r() * xs.length)];
  /** bội số của 1/n trong [lo, hi], chia ở bước cuối để ra đúng số web nhập (61 × 5 ÷ 100 = 3,05, không phải 3,0500000000000003) */
  const step = (lo: number, hi: number, n: number) => int(Math.round(lo * n), Math.round(hi * n)) / n;
  const x = structuredClone(start);
  const o = x.ops;
  // Ops — khoảng game R2 (R2_Ops_o_nhap_thu): pallet 0–10.000, FTE 0–50 nguyên, intake 1–15, ca 1–5
  o.rmPalletLocations = r() < 0.1 ? 0 : int(0, 10_000);
  o.fgPalletLocations = r() < 0.1 ? 0 : int(0, 10_000);
  o.rmFte = int(0, 50); o.fgFte = int(0, 50);
  o.intakeDays = int(1, 15);
  o.shifts = int(1, 5);
  o.smed = r() < 0.5; o.increaseSpeed = r() < 0.5; o.breakdownTraining = r() < 0.5;
  o.preventiveMaintenance = pick(['None', 'Minimal', 'Extensive'] as const);
  for (const c of COMPONENTS) o.rmInspection[c] = r() < 0.3;
  const lines = d.ops.lines.map((l) => l.name), mixers = d.ops.mixers.map((m) => m.name);
  o.bottlingLine = pick(lines);
  const otherL = lines.filter((l) => l !== o.bottlingLine).sort(() => r() - 0.5).slice(0, int(0, 2));
  o.extraLines = otherL.map((name) => ({ name, shifts: int(1, 5), smed: r() < 0.5, increaseSpeed: r() < 0.5 }));
  const allL = [o.bottlingLine, ...otherL];
  o.skuLine = Object.fromEntries(SKUS.filter(() => allL.length > 1 && r() < 0.6).map((s) => [s, pick(allL)]));
  o.mixer = pick(mixers);
  const otherM = mixers.filter((m) => m !== o.mixer).sort(() => r() - 0.5).slice(0, int(0, 2));
  o.extraMixers = otherM;
  const allM = [o.mixer, ...otherM];
  o.skuMixer = Object.fromEntries(SKUS.filter(() => allM.length > 1 && r() < 0.6).map((s) => [s, pick(allM)]));
  // SC — khoảng game: interval 1–25 nguyên, SS 0–8, lot 0–26, frozen 1–6
  x.sc.frozenPeriodWeeks = int(1, 6);
  for (const c of COMPONENTS) x.sc.components[c] = { safetyStockWeeks: step(0, 8, 10), lotSizeWeeks: step(0, r() < 0.8 ? 6 : 26, 10) };
  for (const s of SKUS) x.sc.products[s] = { productionIntervalDays: int(1, 25), safetyStockWeeks: step(0, 8, 10) };
  // Purchasing — NCC bất kỳ của thị trường; payment 1–8; reliability cam kết 80–100% (gồm đúng 100%: CI ≈ 3); NCC phụ
  for (const c of COMPONENTS) {
    if (r() < 0.4) {
      const sup = pick(d.purchasing.market.filter((m) => m.component === c).map((m) => m.supplier));
      x.purchasing.suppliers[c] = sup;
      x.purchasing.terms[c] = defaultTerms(d, c, sup);
    }
    const t = x.purchasing.terms[c];
    if (r() < 0.4) t.paymentTermWeeks = int(1, 8);
    if (r() < 0.3) t.agreedReliability = int(80, 100) / 100;
  }
  x.purchasing.secondary = {};
  for (const c of (d.purchasing.dualSourcing?.components ?? []) as ComponentKey[]) {
    if (r() < 0.35) {
      const sup = pick(d.purchasing.market.filter((m) => m.component === c && m.supplier !== x.purchasing.suppliers[c]).map((m) => m.supplier));
      if (sup) x.purchasing.secondary[c] = sup;
    }
  }
  // Sales — SL 75–100%, shelf life 40–85%, payment 1–8, promotion, forecast −100%…+305% bước 5%, cat.mgmt, shortage rule
  for (const cu of Object.keys(x.sales.customers)) {
    const t = x.sales.customers[cu];
    if (r() < 0.5) t.serviceLevel = int(75, 100) / 100;
    if (r() < 0.4) t.shelfLife = int(40, 85) / 100;
    if (r() < 0.4) t.paymentTermWeeks = int(1, 8);
    if (r() < 0.4) t.promotionalPressure = pick(['None', 'Light', 'Middle', 'Heavy']);
  }
  for (const s of SKUS) x.sales.forecastPct[s] = (r() < 0.15 ? int(-20, 61) : int(-6, 6)) * 5 / 100;
  x.sales.catMgmtOff = catMgmtCells(d).filter(() => r() < 0.15).map((c) => catKey(c.customer, c.sku));
  if (r() < 0.05) x.sales.catMgmtOff = catMgmtCells(d).map((c) => catKey(c.customer, c.sku)); // bỏ hết
  x.sales.shortageRule = pick(['Customer priority', 'Proportional', 'First come, first served']);
  return x;
}

/** Đường dẫn các số không hữu hạn trong object. */
function nonFinite(v: unknown, path = 'res', out: string[] = [], seen = new Set<unknown>()): string[] {
  if (typeof v === 'number') { if (!Number.isFinite(v)) out.push(`${path}=${v}`); return out; }
  if (!v || typeof v !== 'object' || seen.has(v)) return out;
  seen.add(v);
  if (Array.isArray(v)) v.forEach((x, i) => nonFinite(x, `${path}[${i}]`, out, seen));
  else for (const [k, x] of Object.entries(v)) nonFinite(x, `${path}.${k}`, out, seen);
  return out;
}

describe('Fuzz 500 bộ quyết định hợp lệ (bộ R2 chính thức, hạt 20261212)', () => {
  const r = rng(20261212);
  const cases = Array.from({ length: 500 }, () => randomInputs(r));
  const baseRes = simulate(start, d);
  it('mọi số hữu hạn; đẳng thức P&L; qua validateDept; tool hữu hạn', () => {
    const bad: string[] = [];
    cases.forEach((x, i) => {
      let res;
      try { res = simulate(x, d); } catch (e) { bad.push(`#${i}: lỗi ${String(e)}`); return; }
      const nf = nonFinite(res);
      if (nf.length) bad.push(`#${i}: ${nf.slice(0, 4).join(', ')}${nf.length > 4 ? ` (+${nf.length - 4})` : ''}`);
      const f = res.finance;
      if (Math.abs(f.grossMargin - (f.realizedRevenue - f.cogs)) > 1) bad.push(`#${i}: GM ≠ doanh thu − COGS`);
      if (Math.abs(f.operatingProfit - (f.grossMargin - f.indirectCost)) > 1) bad.push(`#${i}: OP ≠ GM − Indirect`);
      if (f.investment > 0 && Math.abs(f.roi - f.operatingProfit / f.investment) > 1e-9) bad.push(`#${i}: ROI ≠ OP ÷ Investment`);
      // Trần phạt game (COEFFS.salesPenaltyMaxCiDrop, đã xác minh): phạt ≤ contracted × min(1; 0,30 ÷ CI). Trước 12/12 cách dự phòng
      // không có trần → 192/500 bộ có doanh thu 0. Doanh thu khách chỉ về 0 khi contracted = 0 (bỏ hết sản phẩm) hoặc CI ≤ 0,30.
      // Neo R0 SAVE (penaltyAnchor) = 1,0000005 do sheet làm tròn → cho lệch 1e-5 × contracted (≤ 25 €); vượt hơn = mất trần.
      for (const c of res.sales.customers) {
        if (c.contractIndex < 0 || c.contracted < 0) bad.push(`#${i}: ${c.customer} CI ${c.contractIndex} / contracted ${Math.round(c.contracted)} âm`);
        const cap = c.contractIndex > 0 ? c.contracted * Math.min(1, COEFFS.salesPenaltyMaxCiDrop.value / c.contractIndex) : c.contracted;
        if (c.penalty < -cap - 1e-5 * c.contracted - 1e-6) bad.push(`#${i}: ${c.customer} phạt ${Math.round(c.penalty)} vượt trần game ${Math.round(-cap)}`);
      }
      for (const p of res.purchasing.components) if (!(p.contractIndex > 0)) bad.push(`#${i}: CI NCC ${p.key} = ${p.contractIndex}`);
      for (const dept of ['ops', 'sc', 'purchasing', 'sales'] as const) {
        const iss = validateDept(dept, JSON.parse(JSON.stringify(x[dept])));
        if (iss.length) bad.push(`#${i}: validateDept ${dept}: ${iss.slice(0, 2).map((z) => `${z.path} ${z.message}`).join('; ')}`);
      }
      // KPI dashboard (Codex 12/12: bỏ hết 15 ô cat. mgmt → 3 KPI NaN do chia 0)
      for (const k of buildKpis(d, res, baseRes)) if (k.scenario !== null && !Number.isFinite(k.scenario)) bad.push(`#${i}: KPI ${k.id} = ${k.scenario}`);
      const units = Object.fromEntries(res.forecast.products.map((p) => [p.sku, p.forecast ?? p.demand])) as Record<SkuKey, number>;
      const tl = nonFinite(productionTool(x, d, units), 'tool');
      if (tl.length) bad.push(`#${i}: ${tl.slice(0, 2).join(', ')}`);
    });
    expect(bad, bad.slice(0, 15).join('\n')).toEqual([]);
  }, 120_000);
});

describe('Bỏ hết 15 ô cat. mgmt (Codex 12/12)', () => {
  it('doanh thu 0 → KPI dashboard hữu hạn (Raw material costs, Stock components / products = 0)', () => {
    const x = structuredClone(start);
    x.sales.catMgmtOff = catMgmtCells(d).map((c) => catKey(c.customer, c.sku));
    const res = simulate(x, d);
    expect(res.finance.realizedRevenue).toBe(0);
    const k = buildKpis(d, res, simulate(start, d));
    for (const id of ['pur-rmcost', 'sc-stc', 'sc-stp']) expect(Number.isFinite(k.find((z) => z.id === id)!.scenario), id).toBe(true);
  });
});
