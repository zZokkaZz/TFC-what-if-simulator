import { readFileSync } from 'node:fs';
import { simulate, getCalibration, baselineInputs } from '../../src/model/simulate';
import { COEFFS, EST } from '../../src/model/assumptions';
import { BOTTLING, WAREHOUSE } from '../../src/model/rules';
import { setSalesTableRule, setSalesBonusTableRule } from '../../src/model/sales';
import { obsoleteAgeSigma } from '../../src/model/supplyChain';
import { apply, slipRoi } from '../../scripts/eval';
import { VARIANTS, robustness, pessimisticCombo } from '../../scripts/robustness';
import type { Round0Data, SkuKey } from '../../src/data/types';
import type { Inputs } from '../../src/model/types';

const d: Round0Data = JSON.parse(readFileSync('src/data/official/round0.json', 'utf8'));
const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
const baseIn = baselineInputs(d);
const r1In = apply(patch);

const cloneD = () => structuredClone(d);
const runWith = (i: Inputs, setup?: (dd: Round0Data) => () => void) => {
  const dd = cloneD();
  const undo = setup ? setup(dd) : () => {};
  try {
    return simulate(i, dd);
  } finally {
    undo();
  }
};

const r0 = runWith(baseIn);
const r1 = runWith(r1In);
const cal = getCalibration(d);

console.log('=== 1. RAW BASELINE vs SHEET R0 & R1 ANCHOR CHECK ===');
console.log('Line R0 sheet:', d.ops.results.line);
console.log('Line base.opsRaw:', {
  run: r0.opsRaw.line.run.toFixed(2),
  co: r0.opsRaw.line.changeover.toFixed(2),
  bd: r0.opsRaw.line.breakdown.toFixed(2),
  unused: r0.opsRaw.line.unused.toFixed(2),
  ot: r0.opsRaw.line.overtime.toFixed(2),
  out: r0.opsRaw.line.outsourced.toFixed(3),
  capAdh: r0.opsRaw.line.capacityAdherence.toFixed(4),
  planAdh: r0.opsRaw.line.planAdherence.toFixed(4),
});
console.log('Line R1 raw vs anchored:', {
  raw_ot: r1.opsRaw.line.overtime.toFixed(3),
  anch_ot: r1.ops.line.overtime.toFixed(3),
  raw_out: r1.opsRaw.line.outsourced.toFixed(3),
  anch_out: r1.ops.line.outsourced.toFixed(3),
  raw_unused: r1.opsRaw.line.unused.toFixed(2),
  anch_unused: r1.ops.line.unused.toFixed(2),
  raw_co: r1.opsRaw.line.changeover.toFixed(2),
  anch_co: r1.ops.line.changeover.toFixed(2),
  raw_bd: r1.opsRaw.line.breakdown.toFixed(2),
  anch_bd: r1.ops.line.breakdown.toFixed(2),
  raw_planAdh: (r1.opsRaw.line.planAdherence * 100).toFixed(2),
  anch_planAdh: (r1.ops.line.planAdherence * 100).toFixed(2),
  anch_bottleneck_flag: r1.ops.line.bottleneck,
  anch_outsourced_cost: Math.round(r1.ops.costs.find((c) => c.id === 'lineOutsource')?.value ?? 0),
  raw_outsourced_cost: Math.round(r1.opsRaw.costs.find((c) => c.id === 'lineOutsource')?.value ?? 0),
});

console.log('\n=== 2. WAREHOUSE PARADOX (#7 FG FLEX FTE 5->3 & RM OVERFLOW) ===');
for (const [tag, res] of [['R0_base', r0], ['R1_chot', r1]] as const) {
  for (const whName of ['rm', 'fg'] as const) {
    const raw = res.opsRaw[whName];
    const anc = res.ops[whName];
    console.log(tag, whName.toUpperCase(), {
      cap: raw.capacity,
      rawAvgPallets: raw.avgPallets.toFixed(1),
      ancAvgPallets: anc.avgPallets.toFixed(1),
      rawPeakPallets: raw.peakPallets.toFixed(1),
      rawOvfCost: Math.round(raw.overflowCost),
      ancOvfCost: Math.round(anc.overflowCost),
      rawHoursWk: raw.hoursPerWeek.toFixed(1),
      ancHoursWk: anc.hoursPerWeek.toFixed(1),
      fixedHoursWk: raw.fixedHoursPerWeek,
      rawExcessHrs130: raw.excessHours.toFixed(1),
      rawFlexCost: Math.round(raw.flexCost),
      ancFlexCost: Math.round(anc.flexCost),
      ancFlexHours130: anc.flexHours.toFixed(1),
      rawDaysAboveFixed: raw.daysAboveFixed,
      ancDaysAboveFixed: anc.daysAboveFixed,
      breakdown: Object.fromEntries(Object.entries(raw.hoursBreakdown).map(([k, v]) => [k, Number(v.toFixed(2))])),
    });
  }
}

// Also test FG FTE sweep 5, 4, 3, 2 on R1!
console.log('\nFG FTE sweep on R1 (anchored Outbound flex + perm):');
for (const fte of [5, 4, 3, 2]) {
  const iF = apply({ ...patch, ops: { ...patch.ops, fgFte: fte } });
  const res = runWith(iF);
  const perm = res.ops.costs.find((c) => c.id === 'outPerm')!.value;
  const flex = res.ops.fg.flexCost;
  console.log(`  fgFte=${fte} (fixed=${fte * 40}h): rawHrs/wk=${res.opsRaw.fg.hoursPerWeek.toFixed(1)}, rawExcess130=${res.opsRaw.fg.excessHours.toFixed(1)}, rawFlex=${Math.round(res.opsRaw.fg.flexCost)}, ancFlex=${Math.round(flex)}, perm=${perm}, totalOutCost=${Math.round(perm + flex)}, ancDaysAbove=${res.ops.fg.daysAboveFixed}, ROI=${(res.finance.roi * 100).toFixed(2)}%`);
}
// Compare keeping R0 FG hours fixed (holding R0 ops decisions except fgFte)
console.log('Pure fgFte 5->3 holding ALL OTHER R0 decisions:');
for (const fte of [5, 3]) {
  const iF = apply({ ops: { fgFte: fte } });
  const res = runWith(iF);
  console.log(`  R0+fgFte=${fte}: rawExcess130=${res.opsRaw.fg.excessHours.toFixed(1)}, rawFlex=${Math.round(res.opsRaw.fg.flexCost)}, ancFlex=${Math.round(res.ops.fg.flexCost)}, ancDaysAbove=${res.ops.fg.daysAboveFixed}`);
}

console.log('\n=== 3. CI TABLE GAPS & INTERPOLATION CHECK ===');
for (const cust of ['Super', 'Convi', 'SAVE']) {
  const slPts = d.ciTables!.sales.filter((x) => x.customer === cust && x.field === 'serviceLevel').sort((a, b) => Number(a.value) - Number(b.value));
  console.log(cust, 'SL CI points:', slPts.map((p) => `${p.value}:${p.ci}`).join(', '));
}

console.log('\n=== 4. OBSOLETE SIGMA CHECK ===');
console.log('obsoleteAgeSigma R0:', obsoleteAgeSigma(d));

console.log('\n=== 5. TEST 13 WEAK SPOTS ON OFFICIAL R1 ===');
const printSpot = (label: string, r: ReturnType<typeof simulate>) => {
  const sl = r.sales.customers.map((c) => `${c.customer}:${(c.slOrderLines * 100).toFixed(2)}%`).join(' ');
  const pen = r.sales.customers.map((c) => `${c.customer}:${Math.round(c.penalty)}`).join(' ');
  console.log(`${label} | ROI=${(r.finance.roi * 100).toFixed(2)}% (cons=${(r.conservative.roi * 100).toFixed(2)}%) | OP=${Math.round(r.finance.operatingProfit)} Inv=${Math.round(r.finance.investment)} | Adh=${(r.ops.line.planAdherence * 100).toFixed(2)}% | SL=[${sl}] | Bonus/Pen=[${pen}]`);
};

printSpot('#0 BASELINE R1', r1);

// #1 capacitySlopeB: 0.1, 0.25, 0.5, 0.75, 1.0
for (const b of [0.1, 0.25, 0.5, 0.75]) {
  const res = runWith(r1In, () => {
    const old = COEFFS.capacitySlopeB.value;
    (COEFFS.capacitySlopeB as { value: number }).value = b;
    return () => { (COEFFS.capacitySlopeB as { value: number }).value = old; };
  });
  printSpot(`#1 capacitySlopeB=${b}`, res);
}

// #2 customerShortageExp: 1.0 vs 1.4 vs 2.0
for (const e of [1.0, 1.4, 2.0]) {
  const res = runWith(r1In, () => {
    const old = COEFFS.customerShortageExp.value;
    (COEFFS.customerShortageExp as { value: number }).value = e;
    return () => { (COEFFS.customerShortageExp as { value: number }).value = old; };
  });
  printSpot(`#2 customerShortageExp=${e}`, res);
}

// #3 penalty rule & anchor SAVE
printSpot('#3 penaltyOld (r0scale^1.25)', runWith(r1In, () => { setSalesTableRule(false); return () => setSalesTableRule(true); }));
const noAnchorRoi = VARIANTS.find((v) => v.id === 'noAnchor')!.run(r1In);
console.log(`#3 noAnchor (no R0 penalty anchor) ROI=${(noAnchorRoi * 100).toFixed(2)}%`);

// #4 bonus rule: 1/2 vs 1/3 vs flat 0.675% vs 0 (no bonus)
printSpot('#4 bonus=1/3 (mentor)', runWith(r1In, () => { const o = COEFFS.salesBonusCiShare.value; (COEFFS.salesBonusCiShare as { value: number }).value = 1 / 3; return () => { (COEFFS.salesBonusCiShare as { value: number }).value = o; }; }));
printSpot('#4 bonus=flat 0.675%', runWith(r1In, () => { setSalesBonusTableRule(false); return () => setSalesBonusTableRule(true); }));
printSpot('#4 bonus=0', runWith(r1In, () => { const o = COEFFS.salesBonusCiShare.value; (COEFFS.salesBonusCiShare as { value: number }).value = 0; return () => { (COEFFS.salesBonusCiShare as { value: number }).value = o; }; }));

// #5 obsoleteAgeSpreadScale: 1, 2, 4, 8
for (const sc of [1, 2, 4, 8]) {
  const res = runWith(r1In, () => { const o = COEFFS.obsoleteAgeSpreadScale.value; (COEFFS.obsoleteAgeSpreadScale as { value: number }).value = sc; return () => { (COEFFS.obsoleteAgeSpreadScale as { value: number }).value = o; }; });
  console.log(`#5 obsoleteScale=${sc} -> ROI=${(res.finance.roi * 100).toFixed(2)}%, obsKPI=${((res.sc.products.reduce((s, p) => s + p.obsoleteValuePerWeek, 0) / res.sc.products.reduce((s, p) => s + p.obsoleteValuePerWeekR0, 0)) * 11).toFixed(2)}%, scrap=${Math.round(res.finance.rows.find((x) => /Costs of scrap/.test(x.label))?.value ?? 0)}`);
}

// #6 orderOffsetWeeks at lot=0.3w! What happens if orderSize follows pure lot*purchased (offset=0, or proportional ratio, rounded up to 1 trade unit)?
// Note: we can simulate "no additive offset" by passing custom cal or testing directly how deliveries/RM stock/avail/cost change!
// Wait: we cannot override getCalibration easily without modifying cache, UNLESS we mutate data OR inspect exact componentFlows sensitivity!
// Look: in calibration.ts:64-69, if we set R0 component lotSizeWeeks = something else? No, easier: set SC lotSizeWeeks or inspect what lot=0.3 yields when offset=0 vs proportional!
console.log('\n#6 Detail R1 component orderSize with offset vs PURE lot=0.3 (exact math from componentFlows formula):');
for (const c of ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'] as const) {
  const flow = r1.opsRaw.components.find((x) => x.key === c)!;
  const sup = r1.purchasing.components.find((x) => x.key === c)!;
  const offsetW = cal.orderOffsetWeeks[c];
  const compInfo = d.components.find((x) => x.key === c)!;
  const tuSize = c === 'Pack' ? 30 * 20000 : c === 'PET' ? 30 * 1440 : 1000;
  const pureLot = r1In.sc.components[c].lotSizeWeeks * flow.purchasedPerWeek;
  const pureRounded = Math.ceil(Math.max(pureLot, tuSize) / tuSize) * tuSize;
  const propFactor = cal.orderRatio[c];
  const propLot = pureLot * propFactor;
  const propRounded = Math.ceil(Math.max(propLot, tuSize) / tuSize) * tuSize;
  console.log(`  ${c} (lot=${r1In.sc.components[c].lotSizeWeeks}w, TU=${sup.tradeUnit}=${tuSize}): used/wk=${Math.round(flow.usagePerWeek)}, pur/wk=${Math.round(flow.purchasedPerWeek)}, offset=${offsetW.toFixed(2)}w -> modelOrder=${Math.round(flow.orderUnits)} (${flow.deliveriesPerRound.toFixed(1)} del) | NO_offset(1 TU floor)=${Math.round(pureRounded)} (${(flow.purchasedPerWeek * 26 / pureRounded).toFixed(1)} del) | PROP_offset=${Math.round(propRounded)} (${(flow.purchasedPerWeek * 26 / propRounded).toFixed(1)} del)`);
}
// Wait: approximate ROI if Orange & PET deliver with NO offset (pure lot=0.3 rounded to FTL/IBC):
// For Orange (47491 vs 15000 = 3.17x deliveries), PET (259200 vs 43200 = 6.0x deliveries if 1 FTL, wait Squeeze/Transparant)! Let's test via component lotSizeWeeks=0 equivalent or direct cost delta!
const dNoOff = cloneD();
// Set R0 st.orderSize = lot * purchasedPerWeek so orderOffsetWeeks[c] == 0!!
for (const c of ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'] as const) {
  const st = dNoOff.supplyChain.componentStock.find((x) => x.component === c)!;
  const l0 = dNoOff.supplyChain.components.find((x) => x.component === c)!.lotSizeWeeks;
  st.orderSize = l0 * (st.purchasedInRound! / 26);
}
const r1NoOffset = simulate(r1In, dNoOff);
console.log(`#6 ROI if orderOffsetWeeks=0 (using modified D0 copy in-memory): ROI=${(r1NoOffset.finance.roi * 100).toFixed(2)}% (OP=${Math.round(r1NoOffset.finance.operatingProfit)}), OrangeDel=${r1NoOffset.sc.components.find((x) => x.key === 'Orange')!.deliveriesPerRound.toFixed(1)}, PETDel=${r1NoOffset.sc.components.find((x) => x.key === 'PET')!.deliveriesPerRound.toFixed(1)}, RM_cap_avg=${r1NoOffset.ops.rm.avgPallets.toFixed(0)}, RM_flex=${Math.round(r1NoOffset.ops.rm.flexCost)}, Orange_trans=${Math.round(r1NoOffset.purchasing.components.find((x) => x.key === 'Orange')!.transportCost)}, Inbound_admin=${Math.round(r1NoOffset.finance.rows.filter((x) => /Inbound order/.test(x.label)).reduce((s, x) => s + x.value, 0))}`);

// #8 Contract cancel costs breakeven check already in doc; #9 ptFloor0; #10 newSupp10
console.log(`#9 ptFloor0 ROI=${(VARIANTS.find((v) => v.id === 'ptFloor0')!.run(r1In) * 100).toFixed(2)}%`);
console.log(`#10 newSupp10 ROI=${(VARIANTS.find((v) => v.id === 'newSupp10')!.run(r1In) * 100).toFixed(2)}%`);

// #11 PM in breakdown vs changeover: check maintenanceDisruptionWeight = 0 vs 1, and PM hours into changeover!
for (const w of [0, 1]) {
  const res = runWith(r1In, () => { const o = COEFFS.maintenanceDisruptionWeight.value; (COEFFS.maintenanceDisruptionWeight as { value: number }).value = w; return () => { (COEFFS.maintenanceDisruptionWeight as { value: number }).value = o; }; });
  printSpot(`#11 maintenanceDisruptionWeight=${w}`, res);
}

// #12 changeover120, #13 SL slip 1..5 at 92% vs 91%
console.log(`#12 changeover120 ROI=${(VARIANTS.find((v) => v.id === 'changeover120')!.run(r1In) * 100).toFixed(2)}%`);
const p91 = structuredClone(patch);
p91.sales.customers.Super.serviceLevel = 0.91;
p91.sales.customers.Convi.serviceLevel = 0.91;
p91.sales.customers.SAVE.serviceLevel = 0.91;
const r1_91 = runWith(apply(p91));
console.log('\n#13 SL cliff 92% vs 91% (slip 0..5 pts):');
for (const s of [0, 0.01, 0.02, 0.03, 0.04, 0.05]) {
  console.log(`  slip=${(s * 100).toFixed(0)}pt: 92% -> ${(slipRoi(r1In, r1, s) * 100).toFixed(2)}% | 91% -> ${(slipRoi(apply(p91), r1_91, s) * 100).toFixed(2)}%`);
}

// CHECK TANK YARD FREE 4 TANKS BUG (#14)
console.log('\n=== 6. TANK YARD BUG & 10.5% TRANSPORT ADMIN CHECK ===');
const pTank = structuredClone(patch);
pTank.purchasing.terms.Orange.tradeUnit = 'Tank';
const rTank = runWith(apply(pTank));
console.log('Squeeze IBC (CHOT):', { roi: (r1.finance.roi * 100).toFixed(2), tankAvg: r1.opsRaw.tankYard.avgTanks.toFixed(2), tankPeak: r1.opsRaw.tankYard.peakTanks, tankCost: Math.round(r1.ops.tankYard.cost), rmAvg: Math.round(r1.ops.rm.avgPallets), orangePv: Math.round(r1.purchasing.components.find((c) => c.key === 'Orange')!.purchaseValue) });
console.log('Squeeze Tank (current buggy ops.ts):', { roi: (rTank.finance.roi * 100).toFixed(2), tankAvg: rTank.opsRaw.tankYard.avgTanks.toFixed(2), tankPeak: rTank.opsRaw.tankYard.peakTanks, tankCost: Math.round(rTank.ops.tankYard.cost), rmAvg: Math.round(rTank.ops.rm.avgPallets), orangePv: Math.round(rTank.purchasing.components.find((c) => c.key === 'Orange')!.purchaseValue) });
const tankDailyOverflowOnly = rTank.opsRaw.tankYard.tankDays > 0
  ? (() => {
      // Simulate if first 4 tanks are free: subtract 4 from daily tanks! No receipt/delivery outsourcing fees for internal tanks!
      return `Internal capacity=${d.ops.results.tankYard.capacity} tanks; Squeeze Tank peak=${rTank.opsRaw.tankYard.peakTanks}, avg=${rTank.opsRaw.tankYard.avgTanks.toFixed(2)}. Note if internal tanks=4 are free, tankDays above 4 would be minimal!`;
    })()
  : '';
console.log(tankDailyOverflowOnly);
