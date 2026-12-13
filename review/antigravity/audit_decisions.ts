import { readFileSync } from 'node:fs';
import { apply, OFFICIAL, slipRoi } from '../../scripts/eval';
import officialJson from '../../src/data/official/round0.json';
import type { Round0Data, SkuKey, ComponentKey } from '../../src/data/types';
import { simulate, baselineInputs } from '../../src/model/simulate';
import { COEFFS } from '../../src/model/assumptions';

if (!OFFICIAL) throw new Error('Run with OFFICIAL=1');
const data = officialJson as unknown as Round0Data;
const patchRaw = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'));
const patchObj = (Array.isArray(patchRaw) ? patchRaw[0] : patchRaw).patch ?? patchRaw;

function mergePatch(a: any, b: any): any {
  if (Array.isArray(b) || typeof b !== 'object' || b === null) return b;
  const o = { ...(a ?? {}) };
  for (const k of Object.keys(b)) o[k] = mergePatch(a?.[k], b[k]);
  return o;
}

const r0Inputs = baselineInputs(data);
const r1Inputs = apply(patchObj);
const r0Res = simulate(r0Inputs, data);
const r1Res = simulate(r1Inputs, data);

function runVariant(label: string, modPatch: any, mutateCoeff?: [keyof typeof COEFFS, number]) {
  const fullPatch = mergePatch(patchObj, modPatch);
  const inp = apply(fullPatch);
  let old: number | undefined;
  if (mutateCoeff) {
    old = COEFFS[mutateCoeff[0]].value;
    (COEFFS[mutateCoeff[0]] as { value: number }).value = mutateCoeff[1];
  }
  const d = mutateCoeff ? structuredClone(data) : data;
  const r = simulate(inp, d);
  const res = {
    label,
    roi: +(r.finance.roi * 100).toFixed(2),
    dChot: +((r.finance.roi - r1Res.finance.roi) * 100).toFixed(2),
    cons: +(r.conservative.roi * 100).toFixed(2),
    slip2: +(slipRoi(inp, r, 0.02) * 100).toFixed(2),
    slip3: +(slipRoi(inp, r, 0.03) * 100).toFixed(2),
    slip4: +(slipRoi(inp, r, 0.04) * 100).toFixed(2),
    op: Math.round(r.finance.operatingProfit),
    inv: Math.round(r.finance.investment),
    adh: +(r.ops.line.planAdherence * 100).toFixed(2),
    slCust: r.sales.customers.map(c => +(c.slOrderLines * 100).toFixed(2)).join('/'),
    bonusPen: Math.round(r.sales.penaltyTotal),
    ot: +r.ops.line.overtime.toFixed(1),
    out: +r.ops.line.outsourced.toFixed(1),
  };
  if (mutateCoeff && old !== undefined) (COEFFS[mutateCoeff[0]] as { value: number }).value = old;
  return res;
}

console.log('=== 1. SHIFTS (3 vs 4 vs 5) x CAPACITY SLOPE B (0.5 vs 0.25 vs 0.1) ===');
for (const sh of [3, 4, 5]) {
  const b05 = runVariant(`Shifts=${sh} (B=0.5)`, { ops: { shifts: sh } });
  const b025 = runVariant(`Shifts=${sh} (B=0.25)`, { ops: { shifts: sh } }, ['capacitySlopeB', 0.25]);
  const b01 = runVariant(`Shifts=${sh} (B=0.1)`, { ops: { shifts: sh } }, ['capacitySlopeB', 0.1]);
  console.log({ shifts: sh, B05: `${b05.roi}% (adh ${b05.adh}%, SL ${b05.slCust}, OT ${b05.ot}, out ${b05.out})`, B025: `${b025.roi}% (SL ${b025.slCust})`, B01: `${b01.roi}% (SL ${b01.slCust})`, slip2: b05.slip2, slip3: b05.slip3, slip4: b05.slip4 });
}

console.log('\n=== 2. SL HUA (90 vs 91 vs 92 vs asymmetric SAVE 91) ===');
console.table([
  runVariant('SL 92/92/92 (CHOT)', {}),
  runVariant('SL 91/91/91', { sales: { customers: { Super: { serviceLevel: 0.91 }, Convi: { serviceLevel: 0.91 }, SAVE: { serviceLevel: 0.91 } } } }),
  runVariant('SL 90/90/90', { sales: { customers: { Super: { serviceLevel: 0.90 }, Convi: { serviceLevel: 0.90 }, SAVE: { serviceLevel: 0.90 } } } }),
  runVariant('SL Super92/Convi92/SAVE91', { sales: { customers: { SAVE: { serviceLevel: 0.91 } } } }),
  runVariant('SL 93/93/93', { sales: { customers: { Super: { serviceLevel: 0.93 }, Convi: { serviceLevel: 0.93 }, SAVE: { serviceLevel: 0.93 } } } }),
]);

console.log('\n=== 3. SINGLE-DECISION REVERSIONS (FROM CHOT BACK TO R0 OR ALT) ===');
// Build revert patches cleanly from r0Inputs
const rev = [
  runVariant('CHOT Baseline', {}),
  runVariant('Ops: PM A little -> None', { ops: { preventiveMaintenance: 'None' } }),
  runVariant('Ops: PM A little -> Extensive', { ops: { preventiveMaintenance: 'Extensive' } }),
  runVariant('Ops: Training Yes -> No', { ops: { breakdownTraining: false } }),
  runVariant('Ops: SMED Yes -> No', { ops: { smed: false } }),
  runVariant('Ops: Speed Yes -> No', { ops: { increaseSpeed: false } }),
  runVariant('Ops: RM Loc 750 -> 1700 (R0)', { ops: { rmPalletLocations: 1700 } }),
  runVariant('Ops: RM Loc 750 -> 800', { ops: { rmPalletLocations: 800 } }),
  runVariant('Ops: RM FTE 2 -> 3 (R0)', { ops: { rmFte: 3 } }),
  runVariant('Ops: Intake 3 -> 5 (R0)', { ops: { intakeDays: 5 } }),
  runVariant('Ops: FG Loc 1450 -> 1200 (R0)', { ops: { fgPalletLocations: 1200 } }),
  runVariant('Ops: FG Loc 1450 -> 1500', { ops: { fgPalletLocations: 1500 } }),
  runVariant('Ops: FG FTE 3 -> 5 (R0)', { ops: { fgFte: 5 } }),
  runVariant('Ops: FG FTE 3 -> 4', { ops: { fgFte: 4 } }),
  runVariant('Ops: RM Inspection Mango+VitC Yes', { ops: { rmInspection: { Mango: true, 'Vitamin C': true } } }),
  runVariant('Ops: RM Inspection ALL 5 Yes', { ops: { rmInspection: { Pack: true, PET: true, Orange: true, Mango: true, 'Vitamin C': true } } }),
  runVariant('Pur: Keep L\'astique (PET, R0 terms)', { purchasing: { suppliers: { PET: 'L\'astique' }, terms: { PET: r0Inputs.purchasing.terms.PET } } }),
  runVariant('Pur: Keep Laranja (Orange, R0 terms)', { purchasing: { suppliers: { Orange: 'Laranja Grande' }, terms: { Orange: r0Inputs.purchasing.terms.Orange } } }),
  runVariant('Pur: Keep Dose (VitC, R0 terms)', { purchasing: { suppliers: { 'Vitamin C': 'Dose' }, terms: { 'Vitamin C': r0Inputs.purchasing.terms['Vitamin C'] } } }),
  runVariant('Pur: Pack Tight rel 87 -> 92 (keep FT/PT8)', { purchasing: { terms: { Pack: { agreedReliability: 0.92 } } } }),
  runVariant('Pur: All 4 rel -5pt back to listed/R0', { purchasing: { terms: { Pack: { agreedReliability: 0.92 }, PET: { agreedReliability: 0.98 }, Orange: { agreedReliability: 0.93 }, 'Vitamin C': { agreedReliability: 0.95 } } } }),
  runVariant('Pur: E3b off (Mango rel 98 -> 96)', { purchasing: { terms: { Mango: { agreedReliability: 0.96 } } } }),
  runVariant('Pur: E6 off (Mango Qual High -> Poor)', { purchasing: { terms: { Mango: { quality: 'Poor' } } } }),
  runVariant('Sales: E5 off (Convi Shelf 65 -> 68)', { sales: { customers: { Convi: { shelfLife: 0.68 } } } }),
  runVariant('Sales: All Shelf 68/65/68 -> 75/75/75', { sales: { customers: { Super: { shelfLife: 0.75 }, Convi: { shelfLife: 0.75 }, SAVE: { shelfLife: 0.75 } } } }),
  runVariant('Sales: PT 1/1/1 -> 5/4/2 (R0)', { sales: { customers: { Super: { paymentTermWeeks: 5 }, Convi: { paymentTermWeeks: 4 }, SAVE: { paymentTermWeeks: 2 } } } }),
  runVariant('Pur: PT all 8 -> R0 (4/4/4/4/6)', { purchasing: { terms: { Pack: { paymentTermWeeks: 4 }, PET: { paymentTermWeeks: 4 }, Orange: { paymentTermWeeks: 4 }, Mango: { paymentTermWeeks: 4 }, 'Vitamin C': { paymentTermWeeks: 6 } } } }),
  runVariant('SC: PET lot 0.3 -> 1.0, Orange lot 0.3 -> 1.0', { sc: { components: { PET: { lotSizeWeeks: 1.0 }, Orange: { lotSizeWeeks: 1.0 } } } }),
  runVariant('SC: PET SS 1.4 -> 2.0, lot 0.3 -> 0.5', { sc: { components: { PET: { safetyStockWeeks: 2.0, lotSizeWeeks: 0.5 } } } }),
  runVariant('SC: Prod Interval back to 15 all', { sc: { products: { 'Orange 1L': { productionIntervalDays: 15 }, 'C-power 1L': { productionIntervalDays: 15 }, 'Orange PET': { productionIntervalDays: 15 }, 'C-power PET': { productionIntervalDays: 15 }, 'Mango PET': { productionIntervalDays: 15 } } } }),
  runVariant('SC: FG SS back to 2.0 all', { sc: { products: { 'Orange 1L': { safetyStockWeeks: 2.0 }, 'C-power 1L': { safetyStockWeeks: 2.0 }, 'C-power PET': { safetyStockWeeks: 2.0 }, 'Mango PET': { safetyStockWeeks: 2.0 } } } }),
];
console.table(rev.map(({ label, roi, dChot, cons, slip2, adh, bonusPen }) => ({ label, roi, dChot, cons, slip2, adh, bonusPen })));

console.log('\n=== 4. NO-OFFSET + LOW-RELIABILITY STRESS ON LOT 0.3w & 3 NEW SUPPLIERS ===');
const testStress = (label: string, dMod: (d: Round0Data) => void, inpMod: any) => {
  const dc = structuredClone(data);
  dMod(dc);
  const inp = apply(mergePatch(patchObj, inpMod));
  const r = simulate(inp, dc);
  console.log(label, {
    roi: +(r.finance.roi * 100).toFixed(2),
    cons: +(r.conservative.roi * 100).toFixed(2),
    op: Math.round(r.finance.operatingProfit),
    rmAvg: Math.round(r.ops.rm.avgPallets),
    rmOvf: Math.round(r.ops.rm.overflowCost),
    rmFlex: Math.round(r.ops.rm.flexCost),
    inAdmin: Math.round(r.purchasing.inboundOrders + r.purchasing.inboundOrderLines),
    deliv: Math.round(r.purchasing.deliveriesPerRound),
    orangeAv: +(r.sc.components.find(c => c.key === 'Orange')!.availability * 100).toFixed(2),
    petAv: +(r.sc.components.find(c => c.key === 'PET')!.availability * 100).toFixed(2),
    sl: r.sales.customers.map(c => +(c.slOrderLines * 100).toFixed(2)).join('/'),
  });
};
// Note: orderOffsetWeeks is calibrated from st.orderSize - lot * purchasedPerWeek.
// If we set st.orderSize = lot * purchasedPerWeek in dc, cal.orderOffsetWeeks becomes 0!
const zeroOffsetData = (dc: Round0Data) => {
  for (const st of dc.supplyChain.componentStock) {
    const c = dc.supplyChain.components.find(x => x.component === st.component)!;
    st.orderSize = c.lotSizeWeeks * (st.purchasedInRound / 26);
  }
};
testStress('CHOT with zero offset', zeroOffsetData, {});
testStress('CHOT with zero offset + rmFte 3 + rmLoc 800', zeroOffsetData, { ops: { rmFte: 3, rmPalletLocations: 800 } });
testStress('CHOT + Squeeze 75% rel actual + Transparant 80% + C++ 75% + Tight 80%', () => {}, {
  purchasing: { terms: { Pack: { reliabilityActual: 0.80 }, PET: { reliabilityActual: 0.80 }, Orange: { reliabilityActual: 0.75 }, 'Vitamin C': { reliabilityActual: 0.75 } } },
});
testStress('Same bad rel WITH zero offset', zeroOffsetData, {
  purchasing: { terms: { Pack: { reliabilityActual: 0.80 }, PET: { reliabilityActual: 0.80 }, Orange: { reliabilityActual: 0.75 }, 'Vitamin C': { reliabilityActual: 0.75 } } },
});
