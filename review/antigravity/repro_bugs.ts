import { readFileSync } from 'node:fs';
import { apply, BASE, OFFICIAL } from '../../scripts/eval';
import officialJson from '../../src/data/official/round0.json';
import type { Round0Data, ComponentKey, SkuKey } from '../../src/data/types';
import { simulate, baselineInputs, getCalibration } from '../../src/model/simulate';
import { simulateOps } from '../../src/model/ops';
import { simulateSupplyChain, componentFlows, componentRisk } from '../../src/model/supplyChain';
import { activeSupplier, COMPONENTS, transportModel, effectivePayWeeks } from '../../src/model/purchasing';
import { simulateSales } from '../../src/model/sales';
import { COEFFS, EST } from '../../src/model/assumptions';
import { TANK_YARD, ROUND, WAREHOUSE } from '../../src/model/rules';

if (!OFFICIAL) throw new Error('Run with OFFICIAL=1');
const data = officialJson as unknown as Round0Data;
const patchRaw = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'));
const patchObj = (Array.isArray(patchRaw) ? patchRaw[0] : patchRaw).patch ?? patchRaw;
const r1Inputs = apply(patchObj);
const r0Inputs = baselineInputs(data);

const r0Res = simulate(r0Inputs, data);
const r1Res = simulate(r1Inputs, data);

console.log('=== 0. CHAIN SNAPSHOT: R0 vs R1 CHOT ===');
console.log({
  R0: { ROI: (r0Res.finance.roi * 100).toFixed(2), OP: Math.round(r0Res.finance.operatingProfit), Inv: Math.round(r0Res.finance.investment), Rev: Math.round(r0Res.finance.realizedRevenue), PT: Math.round(r0Res.finance.rows.find(x => x.label === 'Payment terms')?.value ?? 0) },
  R1: { ROI: (r1Res.finance.roi * 100).toFixed(2), Cons: (r1Res.conservative.roi * 100).toFixed(2), OP: Math.round(r1Res.finance.operatingProfit), Inv: Math.round(r1Res.finance.investment), Rev: Math.round(r1Res.finance.realizedRevenue), PT: Math.round(r1Res.finance.rows.find(x => x.label === 'Payment terms')?.value ?? 0) },
});
for (const c of r1Res.sales.customers) {
  console.log(`Sales R1 ${c.customer}:`, {
    ciR0: c.contractIndexR0, ci: +c.contractIndex.toFixed(4),
    slMeasR0: +(c.slMeasuredR0 * 100).toFixed(2), slMeas: +(c.slMeasured * 100).toFixed(2),
    promised: +(c.promised * 100).toFixed(1),
    contracted: Math.round(c.contracted), penalty: Math.round(c.penalty), revenue: Math.round(c.revenue),
    attainedCiR0: +c.attainedCiR0.toFixed(4), attainedCiModel: +c.attainedCi.toFixed(4),
    attainedCiFormulaCheck: +(c.contractIndex * (c.revenue / c.contracted)).toFixed(4),
  });
}

console.log('\n=== BUG 1: sales.ts:396 attainedCi wrong scaling under CI/volume change ===');
const r0HeavyPromo = apply({ sales: { customers: { Super: { promotionalPressure: 'Heavy' }, Convi: { promotionalPressure: 'Heavy' }, SAVE: { promotionalPressure: 'Heavy' } } } });
const resPromo = simulate(r0HeavyPromo, data);
for (const c of resPromo.sales.customers) {
  console.log(`Promo=Heavy ${c.customer}: ci=${c.contractIndex.toFixed(4)}, demand=${Math.round(c.demand)} vs R0=${Math.round(c.demandR0)}, contracted=${Math.round(c.contracted)}, rev=${Math.round(c.revenue)} vs revR0=${Math.round(c.revenueR0)}, attainedCiModel=${c.attainedCi.toFixed(4)} vs trueFormula=${(c.contractIndex * c.revenue / c.contracted).toFixed(4)}`);
}

console.log('\n=== BUG 2: sales.ts:362, 372-373 -0 / exact-target bonus cliff ===');
const savedBonusShare = COEFFS.salesBonusCiShare.value;
COEFFS.salesBonusCiShare.value = 0;
const r1ZeroShare = simulate(r1Inputs, data);
COEFFS.salesBonusCiShare.value = savedBonusShare;
console.log('With salesBonusCiShare=0:', {
  ROI: (r1ZeroShare.finance.roi * 100).toFixed(2),
  OP: Math.round(r1ZeroShare.finance.operatingProfit),
  penalties: r1ZeroShare.sales.customers.map(c => ({ c: c.customer, pen: Math.round(c.penalty) })),
  trueZeroBonusOP: Math.round(r1Res.finance.operatingProfit - r1Res.sales.penaltyTotal),
  trueZeroBonusROI: (((r1Res.finance.operatingProfit - r1Res.sales.penaltyTotal) / r1Res.finance.investment) * 100).toFixed(2),
});
// Jump discontinuity at sl === promised
const testSlCliff = (targetProm: number, slVal: number) => {
  const inp = apply(mergePatch(patchObj, { sales: { customers: { Super: { serviceLevel: targetProm }, Convi: { serviceLevel: targetProm }, SAVE: { serviceLevel: targetProm } } } }));
  const scMod = {
    ...r1Res.sc,
    products: r1Res.sc.products.map(p => ({ ...p, slPiecesEst: slVal, sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: slVal } } })),
  };
  const s = simulateSales(data, scMod, inp);
  return { sl: +(slVal * 100).toFixed(4), penTotal: Math.round(s.penaltyTotal), perCust: s.customers.map(c => ({ c: c.customer, slM: +(c.slMeasured * 100).toFixed(4), pen: Math.round(c.penalty) })) };
};
console.log('Exact-target discontinuity around promised=92% (testing at 91.999%, 92.000%? Wait need slMeasured=0.92 via inverse of R0 scaling, check Super/Convi/SAVE at SKU sl=0.9355 vs exact promised):');
for (const cust of r1Res.sales.customers) {
  const exactPromInput = apply(mergePatch(patchObj, { sales: { customers: { [cust.customer]: { serviceLevel: cust.slMeasured } } } }));
  const minusEpsInput = apply(mergePatch(patchObj, { sales: { customers: { [cust.customer]: { serviceLevel: cust.slMeasured + 1e-4 } } } }));
  const plusEpsInput = apply(mergePatch(patchObj, { sales: { customers: { [cust.customer]: { serviceLevel: cust.slMeasured - 1e-4 } } } }));
  const p0 = Math.round(simulateSales(data, r1Res.sc, plusEpsInput).customers.find(x => x.customer === cust.customer)!.penalty);
  const pExact = Math.round(simulateSales(data, r1Res.sc, exactPromInput).customers.find(x => x.customer === cust.customer)!.penalty);
  const pMinus = Math.round(simulateSales(data, r1Res.sc, minusEpsInput).customers.find(x => x.customer === cust.customer)!.penalty);
  console.log(`Discontinuity ${cust.customer} (slMeas=${(cust.slMeasured*100).toFixed(2)}%): over+0.01pt=${p0}, exact(diff=0)=${pExact}, short-0.01pt=${pMinus}`);
}

console.log('\n=== BUG 3: ops.ts:302-309 hoursDaily() shrinking FG variance by a=0.59 & RM=0.80 ===');
const cal = getCalibration(data);
const baseRaw = r0Res.opsRaw;
const r1Raw = r1Res.opsRaw;
const rmRatio = {
  rec: (r1Raw.rm.hoursBreakdown.receiving + r1Raw.rm.hoursBreakdown.inspection) / (baseRaw.rm.hoursBreakdown.receiving + baseRaw.rm.hoursBreakdown.inspection),
  iss: r1Raw.rm.hoursBreakdown.issuing / baseRaw.rm.hoursBreakdown.issuing,
};
console.log('FG breakdown R0 raw:', baseRaw.fg.hoursBreakdown, 'R1 raw:', r1Raw.fg.hoursBreakdown);
const selfW = (xs: { size: number; perWeek: number }[]) => {
  const w = xs.reduce((s, x) => s + x.size * x.perWeek, 0);
  return w > 0 ? xs.reduce((s, x) => s + x.size * x.size * x.perWeek, 0) / w : 0;
};
const fgBP = (prods: typeof r1Raw.production) => selfW(prods.map(p => {
  const pd = data.products.find(x => x.key === p.sku)!;
  const bUnits = p.prodUnits / p.batchesPerWeek + p.excessLitersPerBatch / pd.litersPerUnit;
  return { size: bUnits / pd.unitsPerPallet, perWeek: p.batchesPerWeek };
}));
const fgPartsBase = baseRaw.fg.hoursBreakdown.inbound + baseRaw.fg.hoursBreakdown.picking + baseRaw.fg.hoursBreakdown.scrap + baseRaw.fg.hoursBreakdown.overflowMoves;
const fgBatchRatio = fgBP(r1Raw.production) / fgBP(baseRaw.production);
const fgNowWeighted = r1Raw.fg.hoursBreakdown.inbound * fgBatchRatio + r1Raw.fg.hoursBreakdown.picking * 1 + r1Raw.fg.hoursBreakdown.scrap * 1 + r1Raw.fg.hoursBreakdown.overflowMoves * 1;
const fgA = fgNowWeighted / fgPartsBase;
// Recompute counterfactual if picking variance wasn't scaled down by batchShape & overflowMoves drop (keep picking var = 1)
const r0FgVar = cal.replay.fgHours.map(h => h - 4);
const m0Fg = r0FgVar.reduce((s, x) => s + x, 0) / r0FgVar.length;
const vNowFg = (r1Raw.fg.hoursBreakdown.inbound + r1Raw.fg.hoursBreakdown.picking + r1Raw.fg.hoursBreakdown.scrap + r1Raw.fg.hoursBreakdown.overflowMoves) / 5;
const fixedDayFte3 = (3 * 40) / 5;
const excActual = r0FgVar.reduce((s, v) => s + Math.max(0, 4 + Math.max(0, vNowFg + (v - m0Fg) * fgA) - fixedDayFte3), 0);
const excIfA1 = r0FgVar.reduce((s, v) => s + Math.max(0, 4 + Math.max(0, vNowFg + (v - m0Fg) * 1.0) - fixedDayFte3), 0);
const ancMultFg = (data.finance.lines.find(l => /^Outbound flexible/i.test(l.label))!.value) / baseRaw.fg.flexCost;
console.log({
  fgBatchRatio: +fgBatchRatio.toFixed(4),
  fgA_amplitude: +fgA.toFixed(4),
  vNowFg: +vNowFg.toFixed(2),
  m0Fg: +m0Fg.toFixed(2),
  rawExcess130_model: +excActual.toFixed(1),
  rawExcess130_ifA1: +excIfA1.toFixed(1),
  ancFlex_model: Math.round(excActual * cal.flexProductivity * 42 * ancMultFg),
  ancFlex_ifA1: Math.round(excIfA1 * cal.flexProductivity * 42 * ancMultFg),
  ancMultFg: +ancMultFg.toFixed(4),
});

console.log('\n=== BUG 4: ops.ts:272, 399-411 Tank yard ignoring 4 internal tanks ===');
const sqTankInputs = apply(mergePatch(patchObj, { purchasing: { terms: { Orange: { tradeUnit: 'Tank' } } } }));
const sqTankRes = simulate(sqTankInputs, data);
const dailyTanks = sqTankRes.ops.tankYard;
// Access underlying daily tank array directly via simulateOps
const opsSqRaw = simulateOps(sqTankInputs, data, cal, EST);
// Reconstruct daily.tanks by reading component level? Actually daily.pallets is in OpsResults, daily.tanks is only summed inside ops.ts.
// Wait: we can see tankDays, avgTanks, peakTanks, receipts, deliveries from sqTankRes.opsRaw.tankYard!
console.log('Squeeze Tank in model:', {
  R1_IBC_ROI: +(r1Res.finance.roi * 100).toFixed(2),
  SqueezeTank_ROI: +(sqTankRes.finance.roi * 100).toFixed(2),
  tankYard: sqTankRes.ops.tankYard,
  orangePv_IBC: Math.round(r1Res.purchasing.components.find(c => c.key === 'Orange')!.purchaseValue),
  orangePv_Tank: Math.round(sqTankRes.purchasing.components.find(c => c.key === 'Orange')!.purchaseValue),
  rmAvg_IBC: Math.round(r1Res.ops.rm.avgPallets),
  rmAvg_Tank: Math.round(sqTankRes.ops.rm.avgPallets),
});
// Estimate excess tankDays above capacity=4 if mean=7.37, range [0..12]
const avgT = sqTankRes.ops.tankYard.avgTanks;
const tankDaysExcessApprox = Math.max(0, avgT - 4) * 130;
console.log(`If 4 internal tanks are free (R0 capacity=${data.ops.results.tankYard.capacity}): excess tank-days approx >= ${Math.round(tankDaysExcessApprox)} vs model ${sqTankRes.ops.tankYard.tankDays}`);

console.log('\n=== BUG 5: supplyChain.ts:160 /7 vs /5 leadTimeDays unit mismatch ===');
// Temporarily clone data with leadTimeDays scaled by 7/5 in componentRisk calculation? Wait: purchasing.ts:49 uses /5!
// Let's compare componentRisk directly with /7 vs /5:
const flowsR1 = r1Res.opsRaw.components;
const supR1 = Object.fromEntries(COMPONENTS.map(c => [c, activeSupplier(r1Inputs, data, c)])) as Record<ComponentKey, ReturnType<typeof activeSupplier>>;
const risk7 = componentRisk(r1Inputs, data, cal, r1Res.opsRaw.production, flowsR1, supR1);
// Hack a shallow copy where leadTimeDays in spec is multiplied by 7/5? No, risk computes s.leadTimeDays/7, while effectivePayWeeks also uses s.leadTimeDays/5!
// So simulate a clean custom check comparing leadTimeWeeks:
for (const c of COMPONENTS) {
  const s = supR1[c];
  const lt7 = s.leadTimeDays / 7 + r1Inputs.ops.intakeDays / 5;
  const lt5 = s.leadTimeDays / 5 + r1Inputs.ops.intakeDays / 5;
  console.log(`${c} (${s.supplier}): LT_days=${s.leadTimeDays}d | code(/7+intake/5)=${lt7.toFixed(2)}w vs working(/5+intake/5)=${lt5.toFixed(2)}w (diff=${(lt5 - lt7).toFixed(2)}w)`);
}

console.log('\n=== BUG 6: ops.ts:192 stale R0 obsolete in fgMeanHours.scrap & ops.ts:423 lineOutsource flexProductivity ===');
const obsR0Avg = r1Res.sc.products.reduce((s, p) => s + p.obsoleteR0 * p.sheet.demandPerWeek.r0!, 0) / r1Res.sc.products.reduce((s, p) => s + p.sheet.demandPerWeek.r0!, 0);
const obsR1Avg = r1Res.sc.products.reduce((s, p) => s + p.obsoleteEst * (p.sheet.demandPerWeek.value ?? 0), 0) / r1Res.sc.products.reduce((s, p) => s + (p.sheet.demandPerWeek.value ?? 0), 0);
const r0Line = data.ops.lines[0];
const outR0Model = r0Res.opsRaw.line.outsourced * 26 * r0Line.workersPerShift * 42 * 2;
const outR0Game = data.finance.lines.find(l => /Outsourcing/i.test(l.label))!.value;
console.log({
  scrapHoursR0: +baseRaw.fg.hoursBreakdown.scrap.toFixed(2),
  scrapHoursR1: +r1Raw.fg.hoursBreakdown.scrap.toFixed(2),
  trueObsDropRatio: +(obsR1Avg / obsR0Avg).toFixed(3),
  calFlexProductivity: +cal.flexProductivity.toFixed(5),
  lineOutsource_R0_perOutHour_game: +(outR0Game / (data.ops.results.line.outsourcedH * 26)).toFixed(2),
  lineOutsource_R0_perOutHour_opsRaw: +(outR0Model / (r0Res.opsRaw.line.outsourced * 26)).toFixed(2),
  lineOutsource_R0_ratioGameVsRawPerHour: +((outR0Game / (data.ops.results.line.outsourcedH * 26)) / (5 * 42 * 2)).toFixed(4),
});

console.log('\n=== BUG 7: anchor.ts & calibration.ts raw vs anchored leaks ===');
console.log({
  calAdherenceK: +cal.adherenceK.toFixed(4),
  sheetLine_co_bd_ot_out: { co: data.ops.results.line.changeover, bd: data.ops.results.line.breakdown, ot: data.ops.results.line.overtime, out: data.ops.results.line.outsourcedH, capAdh: +(data.ops.results.line.planAdherence / (r0Res.opsRaw.production.reduce((s,p)=>s+p.availability*p.batchesPerWeek,0)/r0Res.opsRaw.production.reduce((s,p)=>s+p.batchesPerWeek,0))).toFixed(4) },
  rawBaseLine_co_bd_ot_out: { co: +baseRaw.line.changeover.toFixed(2), bd: +baseRaw.line.breakdown.toFixed(2), ot: +baseRaw.line.overtime.toFixed(2), out: +baseRaw.line.outsourced.toFixed(3), capAdh: +baseRaw.line.capacityAdherence.toFixed(4) },
  r1Line_rawOut: +r1Res.opsRaw.line.outsourced.toFixed(3),
  r1Line_ancOut: +r1Res.ops.line.outsourced.toFixed(3),
  r1Line_bottleneckFlag: r1Res.ops.line.bottleneck,
  r1Line_hoursCheckAnchored: +(r1Res.ops.line.run + r1Res.ops.line.changeover + r1Res.ops.line.breakdown + r1Res.ops.line.maintenance + r1Res.ops.line.unused - r1Res.ops.line.overtime - r1Res.ops.line.outsourced).toFixed(2),
  r1Line_regularHours: r1Res.ops.line.regularHours,
  rmR0_rawOvf: Math.round(baseRaw.rm.overflowCost),
  rmR0_ancOvf: Math.round(r0Res.ops.rm.overflowCost),
  rmR1_rawPeak: Math.round(r1Raw.rm.peakPallets),
  rmR1_costOptCap_unanchored: r1Res.ops.rm.costOptimalCapacity,
  rmR1_recCap_unanchored: r1Res.ops.rm.recommendedCapacity,
});

console.log('\n=== BUG 8: Missing 10.5% transport admin on new suppliers (purchasing.ts:207) ===');
for (const c of COMPONENTS) {
  const s = activeSupplier(r0Inputs, data, c);
  const f = r0Res.opsRaw.components.find(x => x.key === c)!;
  const modT = transportModel(data, s, f);
  const sheetT = data.purchasing.results.find(r => r.component === c)!.transportCost;
  console.log(`R0 ${c} (${s.supplier}): modT=${Math.round(modT)}, sheetT=${sheetT}, ratio=${(sheetT / modT).toFixed(4)}`);
}
const newSupTrans = r1Res.purchasing.components.filter(c => !c.isR0Supplier).reduce((s, c) => s + c.transportCost, 0);
const add105 = newSupTrans * 0.105;
const newOpWith105 = r1Res.finance.operatingProfit - add105;
console.log(`New suppliers transport sum (PET+Orange+VitC) = €${Math.round(newSupTrans)}; +10.5% admin = +€${Math.round(add105)} -> OP=${Math.round(newOpWith105)}, ROI=${((newOpWith105 / r1Res.finance.investment) * 100).toFixed(2)}%`);

console.log('\n=== BUG 9: WeakMap cache poisoning when mutating COEFFS on same data object ===');
const oldOtW = COEFFS.overtimeDisruptionWeight.value;
COEFFS.overtimeDisruptionWeight.value = 0;
const staleCacheRoi = simulate(r1Inputs, data).finance.roi;
const freshCloneRoi = simulate(r1Inputs, structuredClone(data)).finance.roi;
COEFFS.overtimeDisruptionWeight.value = oldOtW;
console.log({
  otWeight0_sameDataObject_STALE_ROI: +(staleCacheRoi * 100).toFixed(2),
  otWeight0_clonedData_TRUE_ROI: +(freshCloneRoi * 100).toFixed(2),
  cacheBugDiffPts: +((staleCacheRoi - freshCloneRoi) * 100).toFixed(2),
});

console.log('\n=== CHECK: R1 Mixer batch liters & excess liters (Fruitmix MQ min 8,000L / max 12,000L) ===');
for (const p of r1Res.ops.production) {
  console.log(`  ${p.sku.padEnd(12)}: P=${p.intervalDays}d, batchL=${Math.round(p.batchLiters)}, lots=${p.mixerLotsPerBatch}, lotL=${Math.round(p.mixerLotL)}, excessL/batch=${Math.round(p.excessLitersPerBatch)}`);
}

console.log('\n=== CHECK: Sensitivity AROUND R1 CHOT (spots hidden free lunches or cliffs) ===');
const testR1Delta = (label: string, patch: any) => {
  const inp = apply(mergePatch(patchObj, patch));
  const r = simulate(inp, data);
  return { label, dRoi: +((r.finance.roi - r1Res.finance.roi) * 100).toFixed(2), roi: +(r.finance.roi * 100).toFixed(2), note: '' };
};
function mergePatch(a: any, b: any): any {
  if (Array.isArray(b) || typeof b !== 'object' || b === null) return b;
  const o = { ...(a ?? {}) };
  for (const k of Object.keys(b)) o[k] = mergePatch(a?.[k], b[k]);
  return o;
}
const r1Checks = [
  testR1Delta('R1 + Orange quality High->Poor', { purchasing: { terms: { Orange: { quality: 'Poor' } } } }),
  testR1Delta('R1 + Mango quality High->Poor', { purchasing: { terms: { Mango: { quality: 'Poor' } } } }),
  testR1Delta('R1 + VitC quality Middle->High', { purchasing: { terms: { 'Vitamin C': { quality: 'High' } } } }),
  testR1Delta('R1 + VitC quality Middle->Poor', { purchasing: { terms: { 'Vitamin C': { quality: 'Poor' } } } }),
  testR1Delta('R1 + Intake 3->1 day', { ops: { intakeDays: 1 } }),
  testR1Delta('R1 + Intake 3->5 days', { ops: { intakeDays: 5 } }),
  testR1Delta('R1 + Frozen 3->1 week', { sc: { frozenPeriodWeeks: 1 } }),
  testR1Delta('R1 + Shifts 4->5', { ops: { shifts: 5 } }),
  testR1Delta('R1 + PM Minimal->None', { ops: { preventiveMaintenance: 'None' } }),
  testR1Delta('R1 + PM Minimal->Extensive', { ops: { preventiveMaintenance: 'Extensive' } }),
  testR1Delta('R1 + fgFte 3->4', { ops: { fgFte: 4 } }),
  testR1Delta('R1 + Super SL 92->90', { sales: { customers: { Super: { serviceLevel: 0.90 } } } }),
  testR1Delta('R1 + Super SL 92->94', { sales: { customers: { Super: { serviceLevel: 0.94 } } } }),
  testR1Delta('R1 + SAVE SL 92->90', { sales: { customers: { SAVE: { serviceLevel: 0.90 } } } }),
  testR1Delta('R1 + SAVE SL 92->94', { sales: { customers: { SAVE: { serviceLevel: 0.94 } } } }),
];
console.table(r1Checks);
