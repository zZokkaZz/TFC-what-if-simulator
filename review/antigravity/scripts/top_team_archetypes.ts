/**
 * So sánh 3 kịch bản "Đội hạng 1 (28,4%)" khả dĩ nhất + kiểm trần ROI của nhánh 3 ca và 5 ca.
 * Chạy: $env:OFFICIAL='1'; npx tsx review/antigravity/scripts/top_team_archetypes.ts
 */
import { readFileSync } from 'node:fs';
import off from '../../../src/data/official/round0.json';
import gj from '../../../src/data/official/round1_results.json';
import type { Round0Data, SkuKey } from '../../../src/data/types';
import type { OfficialR1Results } from '../../../src/data/officialR1Types';
import type { Inputs } from '../../../src/model/types';
import { baselineInputs, simulate } from '../../../src/model/simulate';
import { buildKpis, roleScores } from '../../../src/model/kpi';
import { SKUS } from '../../../src/model/sales';
import { COMPONENTS } from '../../../src/model/purchasing';
import { COEFFS } from '../../../src/model/assumptions';

process.env.OFFICIAL = '1';
const { apply, slipRoi } = await import('../../../scripts/eval');

const d = off as unknown as Round0Data;
const g = gj as unknown as OfficialR1Results;
const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
const actualPatch = structuredClone(patch);
for (const c of Object.keys(actualPatch.purchasing.terms)) {
  const t = actualPatch.purchasing.terms[c], comp = (g.components as any)[c];
  t.ciGame = (g.decisions.purchasing as any)[c]['Contract index'];
  t.reliabilityActual = comp.reliability;
  t.rejectionActual = comp.rejection;
}
const r0 = simulate(baselineInputs(d), d);
const inpAct = apply(actualPatch);
const pct = (x: number) => `${(x * 100).toFixed(2)}%`;
const eur = (x: number) => `${x >= 0 ? '' : '-'}€${Math.abs(Math.round(x)).toLocaleString('en-US')}`;

function reportPlan(name: string, mut: (x: Inputs) => void) {
  const inp = structuredClone(inpAct);
  mut(inp);
  const r = simulate(inp, d);
  const slp = slipRoi(inp, r, 0.015);
  // Also evaluate under obsExp = 0.75 (sensitivity matching R1 game obsolete 1.9%)
  const saved = COEFFS.obsoleteSpreadIntervalExp.value;
  COEFFS.obsoleteSpreadIntervalExp.value = 0.75;
  const r75 = simulate(inp, d);
  const slp75 = slipRoi(inp, r75, 0.015);
  COEFFS.obsoleteSpreadIntervalExp.value = saved;

  const kpis = buildKpis(d, r, r0);
  const k = (l: string) => kpis.find((x) => x.label === l)?.scenario ?? NaN;
  const k75 = (l: string) => buildKpis(d, r75, r0).find((x) => x.label === l)?.scenario ?? NaN;
  const rs = roleScores(d, r, r0);
  const stkW = k('Stock products (weeks)');
  console.log(`\n=== ${name} ===`);
  console.log(`  Model fffc843: Main=${pct(r.finance.roi)} | Slip1.5=${pct(slp)} | OP=${eur(r.finance.operatingProfit)} | Inv=${eur(r.finance.investment)} | GM=${eur(r.finance.grossMargin)}`);
  console.log(`  Sens obs0.75 : Main=${pct(r75.finance.roi)} | Slip1.5=${pct(slp75)} | Obs=${pct(k75('Obsolete products (%)'))}`);
  console.log(`  KPIs (fffc843): SL_OL=${pct(k('Service level outbound order lines'))} (${r.sales.customers.map((c) => `${c.customer} ${(c.slOrderLines * 100).toFixed(1)}%`).join('/')}) | Obs=${pct(k('Obsolete products (%)'))} | StkTP=${stkW.toFixed(2)}w (~shelf ${(100 - stkW / 20 * 100).toFixed(1)}%) | StkNL=${k('Stock components (weeks)').toFixed(2)}w | Adh=${pct(r.ops.line.planAdherence)} | FlexFG=${(r.ops.fg.flexHours / 1040).toFixed(2)}FTE | OvfRM=${pct(r.ops.rm.overflowShare)} | OvfFG=${pct(r.ops.fg.overflowShare)}`);
  console.log(`  Role scores   : Pur=${rs[0].scenario.toFixed(4)} | Ops=${pct(rs[1].scenario)} | Sales=${eur(rs[2].scenario)} | SC=${eur(rs[3].scenario)}`);
}

// Archetype 1: "Vua Sales 4 ca" (giữ TU/DL R0, hứa SL 97/98/96 + Shelf 72%, kho gọn hơn)
reportPlan('PA Top 1 — "Vua Sales 4 ca" (SL 97/98/96, Shelf 72%, giữ TU/DL R0, kho gọn)', (x) => {
  x.sales.customers.Super.serviceLevel = 0.97; x.sales.customers.Super.shelfLife = 0.72; x.sales.customers.Super.ciGame = null;
  x.sales.customers.Convi.serviceLevel = 0.98; x.sales.customers.Convi.shelfLife = 0.72; x.sales.customers.Convi.ciGame = null;
  x.sales.customers.SAVE.serviceLevel = 0.96; x.sales.customers.SAVE.shelfLife = 0.72; x.sales.customers.SAVE.ciGame = null;
  x.ops.rmPalletLocations = 400; x.ops.fgPalletLocations = 1200;
  x.sc.products['Orange 1L'] = { productionIntervalDays: 4, safetyStockWeeks: 2.5 };
  x.sc.products['C-power 1L'] = { productionIntervalDays: 7, safetyStockWeeks: 1.8 };
  x.sc.products['Mango 1L'] = { productionIntervalDays: 15, safetyStockWeeks: 1.5 };
  x.sc.products['Orange PET'] = { productionIntervalDays: 7, safetyStockWeeks: 1.8 };
  x.sc.products['C-power PET'] = { productionIntervalDays: 15, safetyStockWeeks: 1.8 };
  x.sc.products['Mango PET'] = { productionIntervalDays: 10, safetyStockWeeks: 1.8 };
});

// Archetype 2: "Tinh gọn toàn diện 4 ca + Shelf 75% + tồn TP ~2,2w + Trade unit Pallet" (khớp KPI đầu dải!)
reportPlan('PA Top 2 — "Tinh gọn + Shelf 75% + Pallet" (SL 96/97/96, Shelf 75%, TU Pallet, tồn TP ~2,3w)', (x) => {
  x.sales.customers.Super.serviceLevel = 0.96; x.sales.customers.Super.shelfLife = 0.75; x.sales.customers.Super.tradeUnit = 'Pallet'; x.sales.customers.Super.ciGame = null;
  x.sales.customers.Convi.serviceLevel = 0.97; x.sales.customers.Convi.shelfLife = 0.75; x.sales.customers.Convi.tradeUnit = 'Pallet'; x.sales.customers.Convi.ciGame = null;
  x.sales.customers.SAVE.serviceLevel = 0.96; x.sales.customers.SAVE.shelfLife = 0.75; x.sales.customers.SAVE.tradeUnit = 'Pallet'; x.sales.customers.SAVE.ciGame = null;
  x.ops.rmPalletLocations = 400; x.ops.fgPalletLocations = 1050; x.ops.fgFte = 3;
  x.sc.products['Orange 1L'] = { productionIntervalDays: 3, safetyStockWeeks: 2.2 };
  x.sc.products['C-power 1L'] = { productionIntervalDays: 5, safetyStockWeeks: 1.5 };
  x.sc.products['Mango 1L'] = { productionIntervalDays: 10, safetyStockWeeks: 1.2 };
  x.sc.products['Orange PET'] = { productionIntervalDays: 5, safetyStockWeeks: 1.5 };
  x.sc.products['C-power PET'] = { productionIntervalDays: 12, safetyStockWeeks: 1.2 };
  x.sc.products['Mango PET'] = { productionIntervalDays: 8, safetyStockWeeks: 1.4 };
});

// Archetype 3: "Nhánh 3 ca tối ưu" (3 ca + SL 95/96/95 + Shelf 72%, kho gọn)
reportPlan('PA Top 3 — "Nhánh 3 ca tối ưu" (3 ca, SL 95/96/95, Shelf 72%, giữ TU/DL R0)', (x) => {
  x.ops.shifts = 3;
  x.sales.customers.Super.serviceLevel = 0.95; x.sales.customers.Super.shelfLife = 0.72; x.sales.customers.Super.ciGame = null;
  x.sales.customers.Convi.serviceLevel = 0.96; x.sales.customers.Convi.shelfLife = 0.72; x.sales.customers.Convi.ciGame = null;
  x.sales.customers.SAVE.serviceLevel = 0.95; x.sales.customers.SAVE.shelfLife = 0.72; x.sales.customers.SAVE.ciGame = null;
  x.ops.rmPalletLocations = 400; x.ops.fgPalletLocations = 1200;
  x.sc.products['Orange 1L'] = { productionIntervalDays: 4, safetyStockWeeks: 2.8 };
  x.sc.products['C-power 1L'] = { productionIntervalDays: 8, safetyStockWeeks: 1.8 };
  x.sc.products['Mango 1L'] = { productionIntervalDays: 15, safetyStockWeeks: 1.5 };
  x.sc.products['Orange PET'] = { productionIntervalDays: 7, safetyStockWeeks: 2.0 };
  x.sc.products['C-power PET'] = { productionIntervalDays: 15, safetyStockWeeks: 2.0 };
  x.sc.products['Mango PET'] = { productionIntervalDays: 10, safetyStockWeeks: 2.0 };
});

// Also check 3-shift ceiling with Shelf 75% + TU Pallet + DL 20.00!
reportPlan('PA Top 3b — "Trần nhánh 3 ca" (3 ca, SL 96/96/95, Shelf 75%, TU Pallet, DL 20.00)', (x) => {
  x.ops.shifts = 3;
  x.sales.customers.Super.serviceLevel = 0.96; x.sales.customers.Super.shelfLife = 0.75; x.sales.customers.Super.tradeUnit = 'Pallet'; x.sales.customers.Super.orderDeadline = '20.00'; x.sales.customers.Super.ciGame = null;
  x.sales.customers.Convi.serviceLevel = 0.96; x.sales.customers.Convi.shelfLife = 0.75; x.sales.customers.Convi.tradeUnit = 'Pallet'; x.sales.customers.Convi.orderDeadline = '20.00'; x.sales.customers.Convi.ciGame = null;
  x.sales.customers.SAVE.serviceLevel = 0.95; x.sales.customers.SAVE.shelfLife = 0.75; x.sales.customers.SAVE.tradeUnit = 'Pallet'; x.sales.customers.SAVE.orderDeadline = '20.00'; x.sales.customers.SAVE.ciGame = null;
  x.ops.rmPalletLocations = 400; x.ops.fgPalletLocations = 1200;
  x.sc.products['Orange 1L'] = { productionIntervalDays: 4, safetyStockWeeks: 2.5 };
  x.sc.products['C-power 1L'] = { productionIntervalDays: 7, safetyStockWeeks: 1.5 };
  x.sc.products['Mango 1L'] = { productionIntervalDays: 15, safetyStockWeeks: 1.2 };
  x.sc.products['Orange PET'] = { productionIntervalDays: 7, safetyStockWeeks: 1.8 };
  x.sc.products['C-power PET'] = { productionIntervalDays: 15, safetyStockWeeks: 1.5 };
  x.sc.products['Mango PET'] = { productionIntervalDays: 10, safetyStockWeeks: 1.8 };
});

// Archetype 4: "5 ca + SL 99%" (check if 5 shifts can hit 28.4% by unlocking 99% SL!)
reportPlan('Kiểm tra 5 ca — (5 ca, SL 98/99/98, Shelf 75%, kho gọn)', (x) => {
  x.ops.shifts = 5;
  x.sales.customers.Super.serviceLevel = 0.98; x.sales.customers.Super.shelfLife = 0.75; x.sales.customers.Super.ciGame = null;
  x.sales.customers.Convi.serviceLevel = 0.99; x.sales.customers.Convi.shelfLife = 0.75; x.sales.customers.Convi.ciGame = null;
  x.sales.customers.SAVE.serviceLevel = 0.98; x.sales.customers.SAVE.shelfLife = 0.75; x.sales.customers.SAVE.ciGame = null;
  x.ops.rmPalletLocations = 400; x.ops.fgPalletLocations = 1200;
  x.sc.products['Orange 1L'] = { productionIntervalDays: 4, safetyStockWeeks: 2.5 };
  x.sc.products['C-power 1L'] = { productionIntervalDays: 6, safetyStockWeeks: 1.8 };
  x.sc.products['Mango 1L'] = { productionIntervalDays: 12, safetyStockWeeks: 1.5 };
  x.sc.products['Orange PET'] = { productionIntervalDays: 6, safetyStockWeeks: 1.8 };
  x.sc.products['C-power PET'] = { productionIntervalDays: 15, safetyStockWeeks: 1.8 };
  x.sc.products['Mango PET'] = { productionIntervalDays: 10, safetyStockWeeks: 1.8 };
});
