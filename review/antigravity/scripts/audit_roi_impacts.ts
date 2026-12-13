import off from '../../../src/data/official/round0.json';
import r2j from '../../../src/data/official/round2.json';
import r1j from '../../../src/data/official/round1_results.json';
import { simulate } from '../../../src/model/simulate';
import { officialR2StartInputs } from '../../../src/model/officialR2';
import { COEFFS, EST, withEst } from '../../../src/model/assumptions';
import type { Round0Data, ComponentKey, SkuKey } from '../../../src/data/types';

const data = off as unknown as Round0Data;
const start = officialR2StartInputs(data, r2j as any, r1j as any);
const base = simulate(start, data);

console.log('=== 1. ROI IMPACTS OF KEY BUGS ===');

// 1a. Missing R2 Negotiate CI rows (100% reliability, Domanga R1 terms, Merk Pak R1 terms)
for (const [label, comp, sup, patchTerms, gameCi] of [
  ['Pack Tight rel=100% (game CI 3.0202 vs model 0.9804)', 'Pack', 'Tight', { agreedReliability: 1.0, ciGame: null }, 3.0202],
  ['Mango Domanga R1 terms (game CI 1.0571 vs model 0.9780)', 'Mango', 'Domanga', { quality: 'High', paymentTermWeeks: 8, tradeUnit: 'IBC', agreedReliability: 0.98, deliveryWindow: '1 week', ciGame: null }, 1.0571],
  ['Pack Merk Pak R1 terms (game CI 0.9642 vs model 1.0100)', 'Pack', 'Merk Pak', { quality: 'High', paymentTermWeeks: 8, tradeUnit: 'FTL', agreedReliability: 0.87, deliveryWindow: '2 days', ciGame: null }, 0.9642],
] as [string, ComponentKey, string, any, number][]) {
  const iMod = structuredClone(start);
  iMod.purchasing.suppliers[comp] = sup;
  iMod.purchasing.terms[comp] = { ...iMod.purchasing.terms[comp], ...patchTerms, ciGame: null };
  const iGame = structuredClone(iMod);
  iGame.purchasing.terms[comp].ciGame = gameCi;
  const rMod = simulate(iMod, data);
  const rGame = simulate(iGame, data);
  console.log(`  ${label}: model ROI=${(rMod.finance.roi * 100).toFixed(2)}% vs gameCI ROI=${(rGame.finance.roi * 100).toFixed(2)}% | diff=${((rMod.finance.roi - rGame.finance.roi) * 100).toFixed(2)} pt (OP diff €${Math.round(rMod.finance.operatingProfit - rGame.finance.operatingProfit)})`);
}

// 1b. Dual sourcing transport double-count magnitude
for (const [label, comp, ss, sec] of [
  ['VitC SS=0.5 + Caro', 'Vitamin C', 0.5, 'Caro'],
  ['Orange SS=0.5 + Laranja Grande', 'Orange', 0.5, 'Laranja Grande'],
  ['Mango SS=0.5 + Sabrosa Fresca', 'Mango', 0.5, 'Sabrosa Fresca'],
] as [string, ComponentKey, number, string][]) {
  const inp = structuredClone(start);
  inp.sc.components[comp].safetyStockWeeks = ss;
  inp.purchasing.secondary = { [comp]: sec };
  const r = simulate(inp, data);
  const pc = r.purchasing.components.find((c) => c.key === comp)!;
  const priTr = pc.transportCost - (pc.secondary?.transportCost ?? 0);
  const overTr = priTr * (pc.secondary?.share ?? 0);
  console.log(`  Dual transport double-count [${label}]: share=${((pc.secondary?.share ?? 0) * 100).toFixed(1)}% priTr=€${Math.round(priTr)} overcount≈€${Math.round(overTr)} (${(overTr / r.finance.investment * 100).toFixed(2)} pt ROI)`);
}

// 1c. SMED / changeover error impact estimate (compare SMED ON vs OFF & 3ca sensitivity to ±2h changeover)
{
  const i3 = structuredClone(start); i3.ops.shifts = 3;
  const r3 = simulate(i3, data);
  const i3NoSmed = structuredClone(i3); i3NoSmed.ops.smed = false;
  const r3NoSmed = simulate(i3NoSmed, data);
  console.log(`  SF1 3ca SMED ON vs OFF: chg=${r3.ops.line.changeover.toFixed(2)}h vs ${r3NoSmed.ops.line.changeover.toFixed(2)}h (Δ=${(r3NoSmed.ops.line.changeover - r3.ops.line.changeover).toFixed(2)}h vs game 2.65h) | ROI=${(r3.finance.roi * 100).toFixed(2)}% vs ${(r3NoSmed.finance.roi * 100).toFixed(2)}% (Δ=${((r3.finance.roi - r3NoSmed.finance.roi) * 100).toFixed(2)} pt)`);
  // On 4ca:
  const i4NoSmed = structuredClone(start); i4NoSmed.ops.smed = false;
  const r4NoSmed = simulate(i4NoSmed, data);
  console.log(`  SF1 4ca SMED ON vs OFF: chg=${base.ops.line.changeover.toFixed(2)}h vs ${r4NoSmed.ops.line.changeover.toFixed(2)}h | ROI=${(base.finance.roi * 100).toFixed(2)}% vs ${(r4NoSmed.finance.roi * 100).toFixed(2)}% (Δ=${((base.finance.roi - r4NoSmed.finance.roi) * 100).toFixed(2)} pt)`);
}

// === 2. SUSPICIOUS ASSUMPTIONS SENSITIVITY (SECTION 5) ===
console.log('\n=== 2. SUSPICIOUS ASSUMPTIONS SENSITIVITY (SECTION 5) ===');

// A) TopSpeed 1 toleranceMult Narrow (uncalibrated!)
console.log('--- A. Machine toleranceMult.Narrow (TopSpeed 1 4ca & 3ca, Pack/PET quality High vs Poor) ---');
for (const narrowVal of [1.0, 1.25, 1.5, 2.0, 3.0]) {
  const est2 = withEst({ toleranceMult: { ...EST.toleranceMult, Narrow: narrowVal } });
  const i4 = structuredClone(start); i4.ops.bottlingLine = 'TopSpeed 1'; i4.ops.shifts = 4;
  const i3 = structuredClone(i4); i3.ops.shifts = 3;
  const r4 = simulate(i4, data, est2);
  const r3 = simulate(i3, data, est2);
  console.log(`  TopSpeed 1 Narrow=${narrowVal.toFixed(2)} | 4ca: brk=${r4.ops.line.breakdown.toFixed(1)}h adh=${(r4.ops.line.planAdherence * 100).toFixed(1)}% ROI=${(r4.finance.roi * 100).toFixed(2)}% | 3ca: brk=${r3.ops.line.breakdown.toFixed(1)}h adh=${(r3.ops.line.planAdherence * 100).toFixed(1)}% ROI=${(r3.finance.roi * 100).toFixed(2)}%`);
}

// B) forecastBiasWindow (0.5 vs 1.0 vs 2.0) on fc=-10% and on Promo Heavy + fc=0%
console.log('--- B. COEFFS.forecastBiasWindow (0.5 vs 1.0 vs 2.0) ---');
const origFbw = COEFFS.forecastBiasWindow.value;
for (const w of [0.5, 1.0, 2.0]) {
  COEFFS.forecastBiasWindow.value = w;
  const iNeg = structuredClone(start);
  for (const s of Object.keys(iNeg.sales.forecastPct) as SkuKey[]) iNeg.sales.forecastPct[s] = -0.10;
  const iHeavy0 = structuredClone(start);
  for (const c of ['Super', 'Convi', 'SAVE']) iHeavy0.sales.customers[c].promotionalPressure = 'Heavy';
  const iHeavy5 = structuredClone(iHeavy0);
  for (const s of Object.keys(iHeavy5.sales.forecastPct) as SkuKey[]) iHeavy5.sales.forecastPct[s] = 0.05;
  const rNeg = simulate(iNeg, data);
  const rH0 = simulate(iHeavy0, data);
  const rH5 = simulate(iHeavy5, data);
  console.log(`  forecastBiasWindow=${w.toFixed(1)} | fc=-10%: SL=${((rNeg.sales.slOutbound ?? 0) * 100).toFixed(2)}% ROI=${(rNeg.finance.roi * 100).toFixed(2)}% | Heavy+fc0%: SL=${((rH0.sales.slOutbound ?? 0) * 100).toFixed(2)}% ROI=${(rH0.finance.roi * 100).toFixed(2)}% | Heavy+fc+5%: ROI=${(rH5.finance.roi * 100).toFixed(2)}%`);
}
COEFFS.forecastBiasWindow.value = origFbw;

// C) dualSourcingCoverage (0.0 vs 0.5 vs 1.0) at VitC SS=0.5 + Caro and Mango SS=0.5 + Sabrosa
console.log('--- C. COEFFS.dualSourcingCoverage (0.0 vs 0.5 vs 1.0) ---');
const origDsc = COEFFS.dualSourcingCoverage.value;
for (const cov of [0.0, 0.5, 1.0]) {
  COEFFS.dualSourcingCoverage.value = cov;
  const iV = structuredClone(start); iV.sc.components['Vitamin C'].safetyStockWeeks = 0.5; iV.purchasing.secondary = { 'Vitamin C': 'Caro' };
  const iM = structuredClone(start); iM.sc.components.Mango.safetyStockWeeks = 0.5; iM.purchasing.secondary = { Mango: 'Sabrosa Fresca' };
  const rV = simulate(iV, data);
  const rM = simulate(iM, data);
  console.log(`  dualSourcingCoverage=${cov.toFixed(1)} | VitC SS0.5+Caro: avail=${(rV.ops.scLink.componentAvailability['Vitamin C'] * 100).toFixed(2)}% ROI=${(rV.finance.roi * 100).toFixed(2)}% | Mango SS0.5+Sabrosa: avail=${(rM.ops.scLink.componentAvailability.Mango * 100).toFixed(2)}% ROI=${(rM.finance.roi * 100).toFixed(2)}%`);
}
COEFFS.dualSourcingCoverage.value = origDsc;

// D) Promotional Heavy demand spike & unmodeled demand CV surge (check 3ca & 4ca Heavy + fc+5%!)
console.log('--- D. Promotional Heavy + fc +5% (4ca vs 3ca, SF1 vs SF2) ---');
for (const [lbl, line, sh] of [['SF1 4ca', 'Swiss Fill 1', 4], ['SF1 3ca', 'Swiss Fill 1', 3], ['SF2 3ca', 'Swiss Fill 2', 3]] as [string, string, number][]) {
  const iL = structuredClone(start); iL.ops.bottlingLine = line; iL.ops.shifts = sh;
  const iH = structuredClone(iL);
  for (const c of ['Super', 'Convi', 'SAVE']) iH.sales.customers[c].promotionalPressure = 'Heavy';
  for (const s of Object.keys(iH.sales.forecastPct) as SkuKey[]) iH.sales.forecastPct[s] = 0.05;
  const rL = simulate(iL, data), rH = simulate(iH, data);
  console.log(`  ${lbl}: Light ROI=${(rL.finance.roi * 100).toFixed(2)}% (need ${rL.ops.line.needHours.toFixed(1)}h) -> Heavy+fc5% ROI=${(rH.finance.roi * 100).toFixed(2)}% (need ${rH.ops.line.needHours.toFixed(1)}h, ΔROI=+${((rH.finance.roi - rL.finance.roi) * 100).toFixed(2)} pt)`);
}

// E) Swiss Fill 2 breakdown assumption (same breakdownPerRunHour as SF1 vs +30% / -30%)
console.log('--- E. Swiss Fill 2 3ca vs SF1 3ca & 4ca ---');
{
  const iSF1_3 = structuredClone(start); iSF1_3.ops.shifts = 3;
  const iSF2_3 = structuredClone(iSF1_3); iSF2_3.ops.bottlingLine = 'Swiss Fill 2';
  const r1 = simulate(iSF1_3, data), r2 = simulate(iSF2_3, data);
  console.log(`  SF1 3ca: ROI=${(r1.finance.roi * 100).toFixed(2)}% (cons ${(r1.conservative.roi * 100).toFixed(2)}%, need ${r1.ops.line.needHours.toFixed(1)}h, ot ${r1.ops.line.overtime.toFixed(1)}h)`);
  console.log(`  SF2 3ca: ROI=${(r2.finance.roi * 100).toFixed(2)}% (cons ${(r2.conservative.roi * 100).toFixed(2)}%, need ${r2.ops.line.needHours.toFixed(1)}h, ot ${r2.ops.line.overtime.toFixed(1)}h)`);
}

// F) CatMgmt: what if customer penalizes CI when dropping 1 SKU (unmodeled in game/model)?
console.log('--- F. CatMgmt unmodeled CI drop & dead component Pack phantom pallets ---');
{
  const iNo1L = structuredClone(start);
  iNo1L.sales.catMgmtOff = ['Super|Orange 1L', 'SAVE|Orange 1L', 'Super|Mango 1L', 'SAVE|Mango 1L', 'Super|C-power 1L', 'SAVE|C-power 1L'];
  const rNo1L = simulate(iNo1L, data);
  const packFlow = rNo1L.ops.components.find((c) => c.key === 'Pack')!;
  const packComp = data.components.find((c) => c.key === 'Pack')!;
  console.log(`  Drop all 1L SKUs: Pack phantom avgStockUnits=${Math.round(packFlow.avgStockUnits)} (~${(packFlow.avgStockUnits / packComp.unitsPerPallet!).toFixed(1)} pallets), RM peak=${rNo1L.ops.rm.peakPallets.toFixed(0)}, RM ovf=€${Math.round(rNo1L.ops.rm.overflowCost)}, stockWeeks=${rNo1L.sc.components[0].sheet.stockWeeks.value}`);
}
