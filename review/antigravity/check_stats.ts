import XLSX from 'xlsx';
import { readFileSync } from 'node:fs';
import trialData from '../../src/data/round0.json';
import officialData from '../../src/data/official/round0.json';
import r1j from '../../src/data/round1.json';
import r2j from '../../src/data/round2.json';
import type { ComponentKey, Round0Data } from '../../src/data/types';
import type { Round1Data } from '../../src/data/round1Types';
import type { Round2Data } from '../../src/data/round2Types';
import type { Inputs, Results } from '../../src/model/types';
import { simulate, baselineInputs } from '../../src/model/simulate';
import { round1Inputs } from '../../src/model/round1';
import { round2Inputs } from '../../src/model/round2';
import { defaultTerms, reliabilityShift } from '../../src/model/purchasing';
import { expectedReliability, latestSupplierObservation } from '../../src/model/supplierHistory';

const trialD = trialData as unknown as Round0Data;
const officialD = officialData as unknown as Round0Data;
const r1 = r1j as unknown as Round1Data;
const r2 = r2j as unknown as Round2Data;

function readSheet(file: string, sheet: string): any[][] {
  const wb = XLSX.readFile(file);
  return XLSX.utils.sheet_to_json(wb.Sheets[sheet], { header: 1, defval: null }) as any[][];
}

function ols(xs: number[], ys: number[]) {
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0, den = 0, tot = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - mx) * (ys[i] - my);
    den += (xs[i] - mx) ** 2;
    tot += (ys[i] - my) ** 2;
  }
  const slope = num / den;
  const intercept = my - slope * mx;
  let rss = 0;
  for (let i = 0; i < n; i++) rss += (ys[i] - (intercept + slope * xs[i])) ** 2;
  const r2Val = 1 - rss / tot;
  return { slope: +slope.toFixed(4), intercept: +intercept.toFixed(4), r2: +r2Val.toFixed(4), rmse: +Math.sqrt(rss / n).toFixed(4) };
}

// 1. Official R0 baseline details (shifts, PM, SMED, component availabilities, customer penalty anchors)
const offBase = baselineInputs(officialD);
const offBaseRes = simulate(offBase, officialD);
const offPatch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
function merge(a: any, b: any): any {
  if (Array.isArray(b) || typeof b !== 'object' || b === null) return b;
  const o = { ...(a ?? {}) };
  for (const k of Object.keys(b)) o[k] = merge(a?.[k], b[k]);
  return o;
}
const PUR_KEYS = ['transport', 'tradeUnit', 'quality', 'deliveryWindow', 'paymentTermWeeks', 'agreedReliability'] as const;
const SALES_KEYS = ['serviceLevelType', 'serviceLevel', 'shelfLife', 'orderDeadline', 'tradeUnit', 'paymentTermWeeks', 'promotionalPressure', 'promotionHorizon'] as const;
function applyOffPatch(base: Inputs, d: Round0Data, patch: any): Inputs {
  const i: Inputs = merge(structuredClone(base), patch);
  for (const c of Object.keys(i.purchasing.terms) as ComponentKey[]) {
    const pt = patch?.purchasing?.terms?.[c] ?? {};
    const sup = i.purchasing.suppliers[c];
    if (sup !== base.purchasing.suppliers[c]) {
      const fresh = defaultTerms(d, c, sup);
      const t = { ...fresh, ...pt };
      if (!('ciGame' in pt) && PUR_KEYS.some((k) => String(t[k]) !== String(fresh[k]))) t.ciGame = null;
      i.purchasing.terms[c] = t;
    } else if (patch?.purchasing?.terms?.[c]) {
      const prev = base.purchasing.terms[c], t = i.purchasing.terms[c];
      if (!('ciGame' in pt) && PUR_KEYS.some((k) => String(t[k]) !== String(prev[k]))) t.ciGame = null;
      if (!('reliabilityActual' in pt) && t.reliabilityActual !== null && Math.abs(t.agreedReliability - prev.agreedReliability) > 1e-9)
        t.reliabilityActual = Math.min(1, Math.max(0, (prev.reliabilityActual ?? t.reliabilityActual) + reliabilityShift(t.agreedReliability - prev.agreedReliability)));
      if (!('rejectionActual' in pt) && t.quality !== prev.quality) t.rejectionActual = null;
    }
  }
  for (const [name, pc] of Object.entries<any>(patch?.sales?.customers ?? {})) {
    const t = i.sales.customers[name], t0 = base.sales.customers[name];
    if (t && t0 && !('ciGame' in pc) && SALES_KEYS.some((k) => String((t as any)[k]) !== String((t0 as any)[k]))) t.ciGame = null;
  }
  return i;
}
const offR1Inp = applyOffPatch(offBase, officialD, offPatch);
const offR1Res = simulate(offR1Inp, officialD);

console.log('=== OFFICIAL R0 BASELINE ===');
console.log('Official R0 Ops:', {
  shifts: offBase.ops.shifts, pm: offBase.ops.preventiveMaintenance, training: offBase.ops.breakdownTraining,
  smed: offBase.ops.smed, speed: offBase.ops.increaseSpeed, line: offBase.ops.bottlingLine, mixer: offBase.ops.mixer,
  rmLocs: offBase.ops.rmPalletLocations, rmFte: offBase.ops.rmFte, fgLocs: offBase.ops.fgPalletLocations, fgFte: offBase.ops.fgFte,
  overtimeR0: offBaseRes.ops.line.overtime, runR0: offBaseRes.ops.line.run, bdR0: offBaseRes.ops.line.breakdown, coR0: offBaseRes.ops.line.changeover
});
console.log('Official R0 Components avail:', offBaseRes.sc.components.map((c) => ({ key: c.key, avail: c.availability, rel: c.reliability })));
console.log('Official R1 Customer penaltyAnchors & breakdown:', offR1Res.sales.customers.map((c) => ({
  c: c.customer, rule: c.penaltyRule, anchor: c.penaltyAnchor, r0Pen: c.penaltyR0, r1Pen: c.penalty, slOL_R0: c.slOrderLinesR0, slOL_R1: c.slOrderLines, slP_R1: c.slPieces
})));

// 2. Trial Obsolete & Scrap regressions directly from Analysis :: Product & Finance
console.log('\n=== 3D STATISTICAL CHECK (FROM EXCEL ANALYSIS & FINANCE) ===');
const anProd = readSheet('data/TFC_Analysis_R-2_R2.xlsx', 'Product');
const skuMeta: Record<string, { ss: [number, number, number]; intDays: [number, number, number] }> = {
  'Fressie Orange 1 liter': { ss: [3, 3, 2.5], intDays: [10, 10, 7] },
  'Fressie Orange/C-power 1 liter': { ss: [3, 3, 2], intDays: [10, 10, 13] },
  'Fressie Orange/Mango 1 liter': { ss: [3, 2.5, 2], intDays: [10, 10, 10] },
  'Fressie Orange PET': { ss: [3, 2.5, 2], intDays: [10, 10, 7] },
  'Fressie Orange/C-power PET': { ss: [3, 3, 2.5], intDays: [10, 10, 15] },
  'Fressie Orange/Mango PET': { ss: [3, 2.5, 2.5], intDays: [10, 10, 10] },
};
const obsPts: { sku: string; round: number; maxTheo: number; avgTheo: number; stkW: number; obsPct: number; excess: number }[] = [];
for (const rNum of [0, 1, 2]) {
  for (const row of anProd.slice(1)) {
    const sku = String(row[0] ?? '');
    if (!sku || Number(row[1]) !== rNum) continue;
    const ss = skuMeta[sku].ss[rNum];
    const intW = skuMeta[sku].intDays[rNum] / 5;
    obsPts.push({ sku, round: rNum, maxTheo: ss + intW, avgTheo: ss + 0.5 * intW, stkW: Number(row[13]), obsPct: Number(row[11]) * 100, excess: ss + intW - 5.0 });
  }
}
console.log('All 18 obsPts OLS: obsPct ~ maxTheo:', ols(obsPts.map((p) => p.maxTheo), obsPts.map((p) => p.obsPct)));
console.log('All 18 obsPts OLS: obsPct ~ avgTheo:', ols(obsPts.map((p) => p.avgTheo), obsPts.map((p) => p.obsPct)));
console.log('All 18 obsPts OLS: obsPct ~ actualStkW:', ols(obsPts.map((p) => p.stkW), obsPts.map((p) => p.obsPct)));
// Separate R0->R1 SS reduction at constant interval 10d
console.log('R0->R1 obs ratios (SS 3->3 vs 3->2.5 at interval=10d):');
for (const sku of Object.keys(skuMeta)) {
  const p0 = obsPts.find((x) => x.sku === sku && x.round === 0)!;
  const p1 = obsPts.find((x) => x.sku === sku && x.round === 1)!;
  const p2 = obsPts.find((x) => x.sku === sku && x.round === 2)!;
  console.log(`  ${sku}: R0 ${p0.obsPct.toFixed(2)}% -> R1 ${p1.obsPct.toFixed(2)}% (x${(p1.obsPct/p0.obsPct).toFixed(3)}, Δ=${(p1.obsPct-p0.obsPct).toFixed(2)}) -> R2 ${p2.obsPct.toFixed(2)}% (x${(p2.obsPct/p1.obsPct).toFixed(3)}, Δ=${(p2.obsPct-p1.obsPct).toFixed(2)})`);
}
// Scrap elasticity: log(scrap_t / scrap_0) / log(obsVal_t / obsVal_0)
const obsSum0 = anProd.slice(1).filter((r) => Number(r[1]) === 0).reduce((s, r) => s + Number(r[12]), 0) * 26;
const obsSum1 = anProd.slice(1).filter((r) => Number(r[1]) === 1).reduce((s, r) => s + Number(r[12]), 0) * 26;
const obsSum2 = anProd.slice(1).filter((r) => Number(r[1]) === 2).reduce((s, r) => s + Number(r[12]), 0) * 26;
const scrap0 = 40203, scrap1 = 37242, scrap2 = 24220;
const rej0 = anProd.slice(1).filter((r) => Number(r[1]) === 0).reduce((s, r) => s + Number(r[23]), 0) * 26;
const rej1 = anProd.slice(1).filter((r) => Number(r[1]) === 1).reduce((s, r) => s + Number(r[23]), 0) * 26;
const rej2 = anProd.slice(1).filter((r) => Number(r[1]) === 2).reduce((s, r) => s + Number(r[23]), 0) * 26;
console.log('ObsVal*26 vs Scrap vs RejectsVal*26:', {
  R0: { obs26: Math.round(obsSum0), scrap: scrap0, rej26: Math.round(rej0), scrapMinusRej: Math.round(scrap0 - rej0) },
  R1: { obs26: Math.round(obsSum1), scrap: scrap1, rej26: Math.round(rej1), scrapMinusRej: Math.round(scrap1 - rej1), elastVsR0: +(Math.log(scrap1/scrap0)/Math.log(obsSum1/obsSum0)).toFixed(3) },
  R2: { obs26: Math.round(obsSum2), scrap: scrap2, rej26: Math.round(rej2), scrapMinusRej: Math.round(scrap2 - rej2), elastVsR0: +(Math.log(scrap2/scrap0)/Math.log(obsSum2/obsSum0)).toFixed(3), elastR1toR2: +(Math.log(scrap2/scrap1)/Math.log(obsSum2/obsSum1)).toFixed(3) }
});

// 3. Trial 3A SKU regression across all 18/24 points & clean vs shortage
const allSkuPts = anProd.slice(1).filter((r) => r[0] && [-2, 0, 1, 2].includes(Number(r[1]))).map((r) => ({
  sku: String(r[0]), round: Number(r[1]), adh: Number(r[20]) * 100, slP: Number(r[7]) * 100, slOL: Number(r[8]) * 100
}));
console.log('\n3A OLS Across all 24 (6 SKU x R-2,0,1,2):');
console.log('  slOL ~ adh (all 24):', ols(allSkuPts.map((x) => x.adh), allSkuPts.map((x) => x.slOL)));
console.log('  slP  ~ adh (all 24):', ols(allSkuPts.map((x) => x.adh), allSkuPts.map((x) => x.slP)));
const clean01 = allSkuPts.filter((x) => (x.round === 0 || x.round === 1) && !x.sku.includes('C-power'));
console.log('  R0->R1 clean 4 SKUs (no VitC shortage) slOL ~ adh:', ols(clean01.map((x) => x.adh), clean01.map((x) => x.slOL)));
console.log('  R0->R1 clean 4 SKUs (no VitC shortage) slP  ~ adh:', ols(clean01.map((x) => x.adh), clean01.map((x) => x.slP)));

// 4. Exact Model vs Game Delta Tables for R1 and R2
const r1No = simulate(round1Inputs(trialD, r1, { gameSupplierActuals: false }), trialD);
const r1Act = simulate(round1Inputs(trialD, r1, { gameSupplierActuals: true }), trialD);
const r2No = simulate(round2Inputs(trialD, r2, { gameSupplierActuals: false }), trialD);
const r2Act = simulate(round2Inputs(trialD, r2, { gameSupplierActuals: true }), trialD);
const r2M1Patch = JSON.parse(readFileSync('notes/round2_M1_patch.json', 'utf8'));
// apply patch on R1 with actuals
function applyTrialPatch(base: Inputs, baseRound: number, d: Round0Data, patch: any): Inputs {
  const i: Inputs = merge(structuredClone(base), patch);
  for (const c of Object.keys(i.purchasing.terms) as ComponentKey[]) {
    const pt = patch?.purchasing?.terms?.[c] ?? {};
    const sup = i.purchasing.suppliers[c];
    if (sup !== base.purchasing.suppliers[c]) {
      const fresh = defaultTerms(d, c, sup);
      const obs = latestSupplierObservation(c, sup, baseRound);
      if (obs) {
        fresh.reliabilityActual = expectedReliability(obs, fresh.agreedReliability);
        fresh.rejectionActual = obs.quality === fresh.quality ? obs.rejection : null;
      }
      const t = { ...fresh, ...pt };
      if (!('ciGame' in pt) && PUR_KEYS.some((k) => String(t[k]) !== String(fresh[k]))) t.ciGame = null;
      if (!('reliabilityActual' in pt) && t.reliabilityActual !== null && Math.abs(t.agreedReliability - fresh.agreedReliability) > 1e-9)
        t.reliabilityActual = Math.min(1, Math.max(0, (fresh.reliabilityActual ?? t.reliabilityActual) + reliabilityShift(t.agreedReliability - fresh.agreedReliability)));
      if (!('rejectionActual' in pt) && t.quality !== fresh.quality) t.rejectionActual = null;
      i.purchasing.terms[c] = t;
    } else if (patch?.purchasing?.terms?.[c]) {
      const prev = base.purchasing.terms[c], t = i.purchasing.terms[c];
      if (!('ciGame' in pt) && PUR_KEYS.some((k) => String(t[k]) !== String(prev[k]))) t.ciGame = null;
      if (!('reliabilityActual' in pt) && t.reliabilityActual !== null && Math.abs(t.agreedReliability - prev.agreedReliability) > 1e-9)
        t.reliabilityActual = Math.min(1, Math.max(0, (prev.reliabilityActual ?? t.reliabilityActual) + reliabilityShift(t.agreedReliability - prev.agreedReliability)));
      if (!('rejectionActual' in pt) && t.quality !== prev.quality) t.rejectionActual = null;
    }
  }
  for (const [name, pc] of Object.entries<any>(patch?.sales?.customers ?? {})) {
    const t = i.sales.customers[name], t0 = base.sales.customers[name];
    if (t && t0 && !('ciGame' in pc) && SALES_KEYS.some((k) => String((t as any)[k]) !== String((t0 as any)[k]))) t.ciGame = null;
  }
  return i;
}
const r2Sub = simulate(applyTrialPatch(round1Inputs(trialD, r1, { gameSupplierActuals: true }), 1, trialD, r2M1Patch), trialD);

const fv = (r: Results, id: string) => Math.round(r.finance.rows.find((x) => x.id === id)?.value ?? 0);

console.log('\n=== 3E. LINK-BY-LINK MODEL VS GAME COMPARISON ===');
const r1Game: Record<string, number> = {
  rev: 2646940, bp: 17977, pv: 858846, prod: 453064, prodFlex: 28704, gm: 1335030,
  ind: 1134836, rmOvf: 15694, tank: 21228, fgOvf: 2970, scrap: 37242, inFlex: 17809, outFlex: 14836, dist: 192114, interest: 28658,
  op: 200194, inv: 3971406, stock: 286794, pt: 382112
};
const r2Game: Record<string, number> = {
  rev: 2618562, bp: -47723, pv: 839777, prod: 429194, prodFlex: 6271, gm: 1349592,
  ind: 1024865, rmOvf: 4537, tank: 16903, fgOvf: 8309, scrap: 24220, inFlex: 24820, outFlex: 14369, dist: 191021, interest: 1290,
  op: 324727, inv: 3539750, stock: 220046, pt: 17204
};
function metrics(r: Results) {
  return {
    rev: fv(r, 't-rev'),
    bp: Math.round(r.sales.penaltyTotal),
    pv: fv(r, 't-pur'),
    prod: fv(r, 't-prod'),
    prodFlex: fv(r, 'r13'),
    gm: fv(r, 't-gm'),
    ind: fv(r, 't-ind'),
    rmOvf: fv(r, 'r22'),
    tank: fv(r, 'r23'),
    fgOvf: fv(r, 'r25'),
    scrap: fv(r, 'r26'),
    inFlex: fv(r, 'r28'),
    outFlex: fv(r, 'r30'),
    dist: fv(r, 'r36'),
    interest: fv(r, 'r37'),
    op: fv(r, 't-op'),
    inv: fv(r, 't-inv'),
    stock: fv(r, 'r39'),
    pt: fv(r, 'r41'),
    roiPct: +(r.finance.roi * 100).toFixed(2),
  };
}
console.log('R1 Game vs R1_noActuals vs R1_withActuals:', {
  game: { ...r1Game, roiPct: 5.04 },
  model_noAct: metrics(r1No),
  model_withAct: metrics(r1Act),
});
console.log('R2 Game vs R2_M1_sub vs R2_noActuals vs R2_withActuals:', {
  game: { ...r2Game, roiPct: 9.17 },
  model_sub: metrics(r2Sub),
  model_noAct: metrics(r2No),
  model_withAct: metrics(r2Act),
});
