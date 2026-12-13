import fs from 'node:fs';
import officialData from '../../../src/data/official/round0.json';
import type { ComponentKey, Round0Data, SkuKey } from '../../../src/data/types';
import type { Inputs, Results } from '../../../src/model/types';
import { simulate } from '../../../src/model/simulate';
import { simulateSales } from '../../../src/model/sales';
import { apply, BASE, OFFICIAL_R2, report, slipRoi } from '../../../scripts/eval';
import { robustness, VARIANTS } from '../../../scripts/robustness';
import { crossWarnings } from '../../../src/model/warnings';
import { roleScores, buildKpis } from '../../../src/model/kpi';
import { baselineInputs } from '../../../src/model/baseline';
import { productionTool } from '../../../src/model/productionTool';
import { COEFFS, EST } from '../../../src/model/assumptions';

if (!OFFICIAL_R2) throw new Error('Run with OFFICIAL_R2=1');
const D0 = officialData as unknown as Round0Data;
const baseRes = simulate(BASE, D0);
const r0Res = simulate(baselineInputs(D0), D0);

const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const CUSTS = ['Super', 'Convi', 'SAVE'] as const;

const s4 = JSON.parse(fs.readFileSync('review/antigravity/r2_data/opt_stage4_final_cands.json', 'utf8')).out;

function robust3(i: Inputs, r: Results, data: Round0Data = D0): number {
  const clip = (x: number) => Math.max(0, Math.min(1, x));
  const slip = (sl: number) => {
    const sc = { ...r.sc, products: r.sc.products.map((p) => ({ ...p, slPiecesEst: clip(p.slPiecesEst - sl), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip((p.sheet.slOrderLines.value ?? p.slPiecesEst) - sl) } } })) };
    const s2 = simulateSales(data, sc, i);
    return (r.finance.operatingProfit - (r.sales.realizedRevenue - s2.realizedRevenue)) / r.finance.investment;
  };
  return (r.conservative.roi + slip(0.01) + slip(0.02)) / 3;
}

function saveSlipRoi(i: Inputs, r: Results, saveSlip = 0.017, data: Round0Data = D0): number {
  const clip = (x: number) => Math.max(0, Math.min(1, x));
  const scSlip = {
    ...r.sc,
    products: r.sc.products.map((p) => ({
      ...p,
      slPiecesEst: clip(p.slPiecesEst - saveSlip),
      sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip((p.sheet.slOrderLines.value ?? p.slPiecesEst) - saveSlip) } },
    })),
  };
  const sSlip = simulateSales(data, scSlip, i);
  const saveNorm = r.sales.customers.find((c) => c.customer === 'SAVE')!;
  const saveBad = sSlip.customers.find((c) => c.customer === 'SAVE')!;
  return (r.finance.operatingProfit - (saveNorm.revenue - saveBad.revenue)) / r.finance.investment;
}

function waterAdjRoi(r: Results): { roi: number; extraEur: number } {
  const extraEur = 33689 * (r.ops.mixer.cleanHours / baseRes.ops.mixer.cleanHours - 1);
  return { roi: (r.finance.operatingProfit - extraEur) / r.finance.investment, extraEur };
}

function promoBoundEval(i: Inputs, bound: 'low' | 'high'): { main: number; robust: number } {
  const dc = structuredClone(D0);
  const opt = dc.sales.options.find((o) => o.key === 'promotionalPressure')!;
  if (opt?.levels) {
    // Keep R0 anchor ('Light' = 0.75%) fixed; shift ONLY Middle & Heavy to their game range min/max!
    for (const [k, lv] of Object.entries(opt.levels)) {
      if (/light|none/i.test(k)) continue;
      if (bound === 'low') lv.max = lv.min;
      else lv.min = lv.max;
    }
  }
  const r = simulate(i, dc);
  return { main: r.finance.roi, robust: robust3(i, r, dc) };
}

function promoCvStress(i: Inputs): { main: number; robust: number; saveSl: number } {
  // Simulate +30% extra demand variability (promo spikes) via extra FG sigma / lower capacity adherence & higher fgDailyAmp
  const oldB = COEFFS.capacitySlopeB.value;
  const oldAmp = COEFFS.fgDailyAmplitudeWeight.value;
  // Also slip SL by -1.0pt to reflect promo spike CV on FG stock (which model assumes fixed R0 CV)
  (COEFFS.capacitySlopeB as any).value = 0.70;
  (COEFFS.fgDailyAmplitudeWeight as any).value = 0.0;
  try {
    const dc = structuredClone(D0);
    const r = simulate(i, dc);
    const clip = (x: number) => Math.max(0, Math.min(1, x));
    const scSpike = { ...r.sc, products: r.sc.products.map((p) => ({ ...p, slPiecesEst: clip(p.slPiecesEst - 0.01), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip((p.sheet.slOrderLines.value ?? p.slPiecesEst) - 0.01) } } })) };
    const sSpike = simulateSales(dc, scSpike, i);
    const main = (r.finance.operatingProfit - (r.sales.realizedRevenue - sSpike.realizedRevenue)) / r.finance.investment;
    const saveSl = sSpike.customers.find((c) => c.customer === 'SAVE')!.slOrderLines;
    return { main, robust: robust3(i, r, dc), saveSl };
  } finally {
    (COEFFS.capacitySlopeB as any).value = oldB;
    (COEFFS.fgDailyAmplitudeWeight as any).value = oldAmp;
  }
}

function narrowTolStress(i: Inputs, narrowVal: number): { main: number; robust: number; adh: number } {
  const dc = structuredClone(D0);
  const r = simulate(i, dc, { ...EST, toleranceMult: { ...EST.toleranceMult, Narrow: narrowVal } });
  return { main: r.finance.roi, robust: robust3(i, r, dc), adh: r.ops.line.planAdherence };
}

function deadlineZeroStress(i: Inputs): { main: number; robust: number; saveSl: number } {
  const old = COEFFS.deadlineShortagePerHour.value;
  (COEFFS.deadlineShortagePerHour as any).value = 0;
  try {
    const dc = structuredClone(D0);
    const r = simulate(i, dc);
    return { main: r.finance.roi, robust: robust3(i, r, dc), saveSl: r.sales.customers.find((c) => c.customer === 'SAVE')!.slOrderLines };
  } finally {
    (COEFFS.deadlineShortagePerHour as any).value = old;
  }
}

function obsExpStress(i: Inputs, expVal: number): { main: number; robust: number; obs: number } {
  const old = COEFFS.obsoleteSpreadIntervalExp.value;
  (COEFFS.obsoleteSpreadIntervalExp as any).value = expVal;
  try {
    const dc = structuredClone(D0);
    const r = simulate(i, dc);
    const obs = r.sc.products.reduce((s, p) => s + p.obsoleteEst, 0) / 6;
    return { main: r.finance.roi, robust: robust3(i, r, dc), obs };
  } finally {
    (COEFFS.obsoleteSpreadIntervalExp as any).value = old;
  }
}

// ==================== 1. DECIDE CAN_BANG: Super=Heavy vs Super=None ====================
console.log('=== 1. CAN_BANG TIE-BREAKER: H/H/H vs N/H/H UNDER PROMO BOUNDS ===');
const cbHHH = structuredClone(s4.CAN_BANG_ZERO_RED.patch);
const cbNHH = structuredClone(s4.CAN_BANG_ZERO_RED.patch);
cbNHH.sales.customers.Super.promotionalPressure = 'None';
// Optimize WH for cbNHH (keep >= 1.15 * avg)
{
  const iTmp = apply(cbNHH);
  const rTmp = simulate(iTmp, D0);
  cbNHH.ops.rmPalletLocations = Math.ceil((1.15 * rTmp.ops.rm.avgPallets) / 10) * 10;
  cbNHH.ops.fgPalletLocations = Math.ceil((1.15 * rTmp.ops.fg.avgPallets) / 10) * 10;
}
for (const [nm, p] of [['CB H/H/H', cbHHH], ['CB N/H/H', cbNHH]] as const) {
  const i = apply(p); const r = simulate(i, D0);
  const lo = promoBoundEval(i, 'low'), hi = promoBoundEval(i, 'high');
  const cv = promoCvStress(i);
  const sv = saveSlipRoi(i, r, 0.017);
  console.log(`  ${nm} | MID: main=${(r.finance.roi * 100).toFixed(2)}% ROB=${(robust3(i, r) * 100).toFixed(2)}% cons=${(r.conservative.roi * 100).toFixed(2)}% | LOW: main=${(lo.main * 100).toFixed(2)}% ROB=${(lo.robust * 100).toFixed(2)}% | HIGH: main=${(hi.main * 100).toFixed(2)}% ROB=${(hi.robust * 100).toFixed(2)}% | CV-spike: main=${(cv.main * 100).toFixed(2)}% | SV1.7=${(sv * 100).toFixed(2)}%`);
}

// Pick winner for CAN_BANG: compare mean(LOW ROB, MID ROB, HIGH ROB) & CV-spike & conservative!
const iHHH = apply(cbHHH), iNHH = apply(cbNHH);
const scoreHHH = (promoBoundEval(iHHH, 'low').robust + robust3(iHHH, simulate(iHHH, D0)) + promoBoundEval(iHHH, 'high').robust) / 3;
const scoreNHH = (promoBoundEval(iNHH, 'low').robust + robust3(iNHH, simulate(iNHH, D0)) + promoBoundEval(iNHH, 'high').robust) / 3;
console.log(`  Mean(LOW/MID/HIGH) ROBUST: H/H/H=${(scoreHHH * 100).toFixed(3)}% vs N/H/H=${(scoreNHH * 100).toFixed(3)}%`);
const cbFinalPatch = scoreNHH >= scoreHHH ? cbNHH : cbHHH;
const cbPromoLabel = scoreNHH >= scoreHHH ? 'None/Heavy/Heavy' : 'Heavy/Heavy/Heavy';

// ==================== 2. WRITE FINAL review/antigravity/r2_phuong_an.json ====================
// Clean zero-value micro-tweaks (Bio Mango 98->97 and Mango lotSize 2.6->2.5 add 0.00pt while adding negotiation/trip-estimate risk)
function cleanZeroValueTweaks(p: any): any {
  const out = structuredClone(p);
  delete out.purchasing;
  if (out.sc?.components?.Mango) {
    delete out.sc.components.Mango.lotSizeWeeks;
    if (Object.keys(out.sc.components.Mango).length === 0) delete out.sc.components.Mango;
  }
  return out;
}

const FINAL_PLANS = [
  {
    name: 'AN TOÀN — SF2 4ca, không Heavy, không TopSpeed, không đổi deadline',
    patch: cleanZeroValueTweaks(s4.AN_TOAN_ZERO_RED.patch),
  },
  {
    name: `CÂN BẰNG (Khuyên dùng) — SF2 4ca, Promo ${cbPromoLabel} + forecast +5%, không TopSpeed, không đổi deadline`,
    patch: cleanZeroValueTweaks(cbFinalPatch),
  },
  {
    name: 'TẤN CÔNG — TopSpeed 1 4ca, Promo None/Heavy/Heavy + forecast +5%, đổi deadline SAVE 12.00',
    patch: cleanZeroValueTweaks(s4.TAN_CONG_ZERO_RED_BASE5.patch),
  },
];
fs.writeFileSync('review/antigravity/r2_phuong_an.json', JSON.stringify(FINAL_PLANS, null, 2));
console.log('\nWrote review/antigravity/r2_phuong_an.json!');

// ==================== 3. FULL AUDIT OF ALL 3 FINAL PLANS ====================
const audit: Record<string, any> = {};

function removeGroup(patch: any, grp: string): any {
  const p = structuredClone(patch);
  if (grp === 'line') { if (p.ops) delete p.ops.bottlingLine; }
  else if (grp === 'promo_fc') {
    if (p.sales?.customers) for (const c of CUSTS) delete p.sales.customers[c]?.promotionalPressure;
    delete p.sales?.forecastPct;
  } else if (grp === 'sl') {
    if (p.sales?.customers) for (const c of CUSTS) delete p.sales.customers[c]?.serviceLevel;
  } else if (grp === 'shelf') {
    if (p.sales?.customers) for (const c of CUSTS) delete p.sales.customers[c]?.shelfLife;
  } else if (grp === 'tradeUnit') {
    if (p.sales?.customers) for (const c of CUSTS) delete p.sales.customers[c]?.tradeUnit;
  } else if (grp === 'deadline') {
    if (p.sales?.customers) for (const c of CUSTS) delete p.sales.customers[c]?.orderDeadline;
  } else if (grp === 'sc_prod') {
    if (p.sc) delete p.sc.products;
  } else if (grp === 'sc_comp') {
    if (p.sc) delete p.sc.components;
  } else if (grp === 'warehouse') {
    if (p.ops) { delete p.ops.rmPalletLocations; delete p.ops.fgPalletLocations; delete p.ops.rmFte; delete p.ops.fgFte; }
  } else if (grp === 'purchasing') {
    delete p.purchasing;
  }
  return p;
}

const GROUPS = [
  ['sl', 'Nâng SL hứa (Sales)'],
  ['promo_fc', 'Promotional pressure + Forecast +5% (Sales)'],
  ['line', 'Đổi dây chuyền chính (Ops: SF1 → SF2 / TS1)'],
  ['shelf', 'Nâng Shelf life khách lên 72% (Sales)'],
  ['tradeUnit', 'Đổi Trade unit → Pallet (Sales → kho TP)'],
  ['deadline', 'Đổi Order deadline (Sales: SAVE 12.00 / Convi 14.00)'],
  ['sc_prod', 'Chỉnh Interval & SS TP 6 SKU (Supply Chain)'],
  ['sc_comp', 'Chỉnh SS & Lot size 5 NL (Supply Chain)'],
  ['warehouse', 'Tối ưu sức chứa kho NL / TP (Ops)'],
  ['purchasing', 'Chỉnh Bio Mango reliability 98% → 97% (Purchasing)'],
] as const;

for (const plan of FINAL_PLANS) {
  const inp = apply(plan.patch);
  const res = simulate(inp, D0);
  const rob = robust3(inp, res);
  const s1 = slipRoi(inp, res, 0.01), s2 = slipRoi(inp, res, 0.02);
  const s3 = slipRoi(inp, res, 0.03), s4s = slipRoi(inp, res, 0.04);
  const sv17 = saveSlipRoi(inp, res, 0.017), sv25 = saveSlipRoi(inp, res, 0.025);
  const wa = waterAdjRoi(res);
  const rs = roleScores(D0, res, r0Res);
  const kpis = buildKpis(D0, res, r0Res);
  const allWarns = crossWarnings(D0, BASE, inp, res, baseRes);
  const rb = robustness(inp);

  // Leave-one-group-out ablation
  const ablation: any[] = [];
  for (const [gk, glabel] of GROUPS) {
    const pWithout = removeGroup(plan.patch, gk);
    if (JSON.stringify(pWithout) === JSON.stringify(plan.patch)) continue;
    const iW = apply(pWithout);
    const rW = simulate(iW, D0);
    const robW = robust3(iW, rW);
    ablation.push({
      group: gk, label: glabel,
      withoutMain: +(rW.finance.roi * 100).toFixed(2),
      withoutRobust: +(robW * 100).toFixed(2),
      dMain: +((res.finance.roi - rW.finance.roi) * 100).toFixed(2),
      dRobust: +((rob - robW) * 100).toFixed(2),
      redsWithout: crossWarnings(D0, BASE, iW, rW, baseRes).filter((w) => w.severity === 'critical').map((w) => w.id),
    });
  }
  ablation.sort((a, b) => b.dRobust - a.dRobust);

  // Non-reliance variants
  const variants: Record<string, any> = {};
  const addVar = (k: string, label: string, pMod: any) => {
    const im = apply(pMod); const rm = simulate(im, D0);
    variants[k] = {
      label,
      main: +(rm.finance.roi * 100).toFixed(2),
      robust: +(robust3(im, rm) * 100).toFixed(2),
      cons: +(rm.conservative.roi * 100).toFixed(2),
      saveSlip17: +(saveSlipRoi(im, rm, 0.017) * 100).toFixed(2),
      reds: crossWarnings(D0, BASE, im, rm, baseRes).filter((w) => w.severity === 'critical').map((w) => w.id),
    };
  };
  if (inp.ops.bottlingLine === 'TopSpeed 1') {
    const pSf2 = structuredClone(plan.patch); pSf2.ops.bottlingLine = 'Swiss Fill 2';
    addVar('noTopSpeed', 'Đổi TopSpeed 1 → Swiss Fill 2 (bỏ rủi ro Narrow)', pSf2);
  }
  if (CUSTS.some((c) => inp.sales.customers[c].promotionalPressure === 'Heavy')) {
    const pNoH = structuredClone(plan.patch);
    for (const c of CUSTS) if (pNoH.sales?.customers?.[c]?.promotionalPressure === 'Heavy') pNoH.sales.customers[c].promotionalPressure = 'Middle';
    delete pNoH.sales?.forecastPct;
    addVar('noHeavyPromo', 'Hạ Heavy → Middle + forecast 0% (bỏ rủi ro khuyến mãi Heavy)', pNoH);
  }
  if (CUSTS.some((c) => inp.sales.customers[c].orderDeadline !== BASE.sales.customers[c].orderDeadline)) {
    const pNoDl = removeGroup(plan.patch, 'deadline');
    pNoDl.sales.customers.SAVE.serviceLevel = 0.96;
    addVar('noDeadline', 'Giữ orderDeadline gốc (SAVE 20.00, hạ SL hứa SAVE 97→96%)', pNoDl);
  }
  if (CUSTS.some((c) => inp.sales.customers[c].tradeUnit !== BASE.sales.customers[c].tradeUnit)) {
    addVar('noTradeUnit', 'Giữ tradeUnit gốc (Super Box, Convi Layer)', removeGroup(plan.patch, 'tradeUnit'));
  }

  // Stress tests
  const loP = promoBoundEval(inp, 'low');
  const hiP = promoBoundEval(inp, 'high');
  const cvP = promoCvStress(inp);
  const tol2 = narrowTolStress(inp, 2.0);
  const tol3 = narrowTolStress(inp, 3.0);
  const dl0 = deadlineZeroStress(inp);
  const saveNoDlGain = saveSlipRoi(inp, res, inp.sales.customers.SAVE.orderDeadline === '12.00' ? 0.0144 : 0);
  const saveDoubleWhammy = saveSlipRoi(inp, res, inp.sales.customers.SAVE.orderDeadline === '12.00' ? 0.0314 : 0.017);
  const obs0 = obsExpStress(inp, 0.0);
  const obs75 = obsExpStress(inp, 0.75);

  // Production interval tool numbers (exact game forecast units!)
  const fcUnits: Partial<Record<SkuKey, number>> = {};
  for (const row of res.forecast.products) fcUnits[row.sku] = row.forecast ?? row.demand;
  const toolRes = productionTool(inp, D0, fcUnits);

  // P&L summary
  const pnl: Record<string, number> = {};
  for (const row of res.finance.rows) pnl[row.label] = Math.round(row.value);

  audit[plan.name] = {
    metrics: {
      main: +(res.finance.roi * 100).toFixed(2),
      cons: +(res.conservative.roi * 100).toFixed(2),
      slip1: +(s1 * 100).toFixed(2),
      slip2: +(s2 * 100).toFixed(2),
      slip3: +(s3 * 100).toFixed(2),
      slip4: +(s4s * 100).toFixed(2),
      robust: +(rob * 100).toFixed(2),
      saveSlip17: +(sv17 * 100).toFixed(2),
      saveSlip25: +(sv25 * 100).toFixed(2),
      waterAdjRoi: +(wa.roi * 100).toFixed(2),
      waterExtraEur: Math.round(wa.extraEur),
      cleanHours: +res.ops.mixer.cleanHours.toFixed(2),
      op: Math.round(res.finance.operatingProfit),
      investment: Math.round(res.finance.investment),
      revenue: Math.round(res.finance.realizedRevenue),
      grossMargin: Math.round(res.finance.grossMargin),
      indirect: Math.round(res.finance.grossMargin - res.finance.operatingProfit),
    },
    roleScores: rs.map((s) => ({ dept: s.dept, val: s.scenario, unit: s.unit })),
    customers: res.sales.customers.map((c) => ({
      customer: c.customer, ci: +c.contractIndex.toFixed(4), ciBasis: c.ciBasis,
      promised: +(c.promised * 100).toFixed(0), slModel: +(c.slOrderLines * 100).toFixed(2),
      margin: +((c.slOrderLines - c.promised) * 100).toFixed(2),
      revenue: Math.round(c.revenue), bonus: Math.round(c.penalty),
    })),
    purchasing: res.purchasing.components.map((c) => ({
      key: c.key, supplier: c.supplier, ci: +c.contractIndex.toFixed(4), ciBasis: c.ciBasis,
      rel: +(c.reliability * 100).toFixed(2), pv: Math.round(c.purchaseValue),
    })),
    ops: {
      line: res.ops.line.name, shifts: inp.ops.shifts,
      runH: +res.ops.line.run.toFixed(2), coH: +res.ops.line.changeover.toFixed(2),
      bdH: +res.ops.line.breakdown.toFixed(2), pmH: +res.ops.line.maintenance.toFixed(2),
      needH: +res.ops.line.needHours.toFixed(2), otH: +res.ops.line.overtime.toFixed(2),
      outH: +res.ops.line.outsourced.toFixed(4), adh: +(res.ops.line.planAdherence * 100).toFixed(2),
      mixerUtil: +(res.ops.mixer.utilization * 100).toFixed(2), mixerExcess: +res.ops.mixer.excessLitersPerWeek.toFixed(2),
      rmCube: +(res.ops.rm.cubeUtilization * 100).toFixed(2), fgCube: +(res.ops.fg.cubeUtilization * 100).toFixed(2),
      rmOv: Math.round(res.ops.rm.overflowCost), fgOv: Math.round(res.ops.fg.overflowCost),
      rmFlex: Math.round(res.ops.rm.flexCost), fgFlex: Math.round(res.ops.fg.flexCost),
    },
    scProducts: res.sc.products.map((p) => ({
      sku: p.sku, P: inp.sc.products[p.sku].productionIntervalDays, ss: inp.sc.products[p.sku].safetyStockWeeks,
      maxAge: +p.maxAgeWeeks.toFixed(2), allowedAge: p.allowedAgeWeeks,
      obsPct: +(p.obsoleteEst * 100).toFixed(2), slPct: +(p.slPiecesEst * 100).toFixed(2),
      batchL: Math.round(res.ops.production.find((x) => x.sku === p.sku)!.batchLiters),
    })),
    warnings: {
      critical: allWarns.filter((w) => w.severity === 'critical').map((w) => ({ id: w.id, title: w.title })),
      warn: allWarns.filter((w) => w.severity === 'warn').map((w) => ({ id: w.id, title: w.title })),
    },
    ablation,
    variants,
    stress: {
      promoLow: { main: +(loP.main * 100).toFixed(2), robust: +(loP.robust * 100).toFixed(2) },
      promoHigh: { main: +(hiP.main * 100).toFixed(2), robust: +(hiP.robust * 100).toFixed(2) },
      promoCvSpike: { main: +(cvP.main * 100).toFixed(2), robust: +(cvP.robust * 100).toFixed(2), saveSl: +(cvP.saveSl * 100).toFixed(2) },
      topSpeedNarrow2: { main: +(tol2.main * 100).toFixed(2), robust: +(tol2.robust * 100).toFixed(2), adh: +(tol2.adh * 100).toFixed(2) },
      topSpeedNarrow3: { main: +(tol3.main * 100).toFixed(2), robust: +(tol3.robust * 100).toFixed(2), adh: +(tol3.adh * 100).toFixed(2) },
      deadlineEffectZero: { main: +(dl0.main * 100).toFixed(2), robust: +(dl0.robust * 100).toFixed(2), saveSl: +(dl0.saveSl * 100).toFixed(2) },
      saveNoDlGain: +(saveNoDlGain * 100).toFixed(2),
      saveDoubleWhammy: +(saveDoubleWhammy * 100).toFixed(2),
      obsExp0: { main: +(obs0.main * 100).toFixed(2), robust: +(obs0.robust * 100).toFixed(2), obs: +(obs0.obs * 100).toFixed(2) },
      obsExp075: { main: +(obs75.main * 100).toFixed(2), robust: +(obs75.robust * 100).toFixed(2), obs: +(obs75.obs * 100).toFixed(2) },
      rob20: {
        worst: +(rb.worst * 100).toFixed(2), worstId: rb.worstId,
        mean: +(rb.mean * 100).toFixed(2), combo: +(rb.combo * 100).toFixed(2),
        all20: Object.fromEntries(Object.entries(rb.v).map(([k, v]) => [k, +(v * 100).toFixed(2)])),
      },
    },
    productionTool: toolRes,
    forecastTable: res.forecast.products.map((f) => ({
      sku: f.sku, baseW: Math.round(f.demandBase), demandW: Math.round(f.demand),
      fcPct: +(f.pct * 100).toFixed(0), fcW: Math.round(f.forecast ?? f.demand),
      sugPct: +(f.suggestPct * 100).toFixed(0), biasPct: +((f.ratio - 1) * 100).toFixed(2),
    })),
    kpis12: kpis.map((k) => ({ label: k.label, val: k.scenario, unit: k.unit })),
    pnl,
    fullInputs: inp,
  };

  console.log(`\n==================== ${plan.name} ====================`);
  console.log(`  Main=${audit[plan.name].metrics.main}% | Cons=${audit[plan.name].metrics.cons}% | s1=${audit[plan.name].metrics.slip1}% | s2=${audit[plan.name].metrics.slip2}% | ROBUST=${audit[plan.name].metrics.robust}% | s3=${audit[plan.name].metrics.slip3}% | s4=${audit[plan.name].metrics.slip4}%`);
  console.log(`  SAVE-1.7=${audit[plan.name].metrics.saveSlip17}% | SAVE-2.5=${audit[plan.name].metrics.saveSlip25}% | WaterAdj=${audit[plan.name].metrics.waterAdjRoi}% (extra €${audit[plan.name].metrics.waterExtraEur}, cl=${audit[plan.name].metrics.cleanHours}h)`);
  console.log(`  20-assump: worst=${audit[plan.name].stress.rob20.worst}% (${audit[plan.name].stress.rob20.worstId}) | mean=${audit[plan.name].stress.rob20.mean}% | combo=${audit[plan.name].stress.rob20.combo}%`);
  console.log(`  Promo LOW=${audit[plan.name].stress.promoLow.main}% (ROB ${audit[plan.name].stress.promoLow.robust}%) | HIGH=${audit[plan.name].stress.promoHigh.main}% (ROB ${audit[plan.name].stress.promoHigh.robust}%) | CV-spike=${audit[plan.name].stress.promoCvSpike.main}%`);
  console.log(`  TS1 Narrow2=${audit[plan.name].stress.topSpeedNarrow2.main}% (ROB ${audit[plan.name].stress.topSpeedNarrow2.robust}%) | Narrow3=${audit[plan.name].stress.topSpeedNarrow3.main}% (ROB ${audit[plan.name].stress.topSpeedNarrow3.robust}%) | DL=0=${audit[plan.name].stress.deadlineEffectZero.main}% (SAVE SL ${audit[plan.name].stress.deadlineEffectZero.saveSl}%)`);
  console.log(`  ObsExp0=${audit[plan.name].stress.obsExp0.main}% (obs ${audit[plan.name].stress.obsExp0.obs}%) | ObsExp0.75=${audit[plan.name].stress.obsExp075.main}% (obs ${audit[plan.name].stress.obsExp075.obs}%)`);
  console.log(`  Ablation top 6:`, ablation.slice(0, 6).map((x) => `${x.group}:${x.dRobust >= 0 ? '+' : ''}${x.dRobust}pt`).join(' | '));
  console.log(`  Tool:`, toolRes.map((t) => `${t.name} run=${t.runH.toFixed(1)}h form=${t.formulaChangeoverH.toFixed(1)}h size=${t.sizeChangeoverH.toFixed(1)}h tot=${t.totalH.toFixed(1)}h util=${(t.utilization * 100).toFixed(1)}%`).join('; '));
  console.log(`  Red warns:`, audit[plan.name].warnings.critical.length, '| Yellow warns:', audit[plan.name].warnings.warn.map((w: any) => w.id).join(','));
}

// Also save BASE summary for exact Bảng ĐIỀN GAME comparison
const baseAudit = {
  metrics: {
    main: +(baseRes.finance.roi * 100).toFixed(2),
    cons: +(baseRes.conservative.roi * 100).toFixed(2),
    slip1: +(slipRoi(BASE, baseRes, 0.01) * 100).toFixed(2),
    slip2: +(slipRoi(BASE, baseRes, 0.02) * 100).toFixed(2),
    robust: +(robust3(BASE, baseRes) * 100).toFixed(2),
    op: Math.round(baseRes.finance.operatingProfit),
    investment: Math.round(baseRes.finance.investment),
    revenue: Math.round(baseRes.finance.realizedRevenue),
  },
  roleScores: roleScores(D0, baseRes, r0Res).map((s) => ({ dept: s.dept, val: s.scenario, unit: s.unit })),
  fullInputs: BASE,
};

fs.writeFileSync('review/antigravity/r2_data/opt_stage5_full_audit.json', JSON.stringify({ baseAudit, audit, variantsDesc: VARIANTS.map((v) => ({ id: v.id, label: v.label })) }, null, 2));
console.log('\nSaved full audit to review/antigravity/r2_data/opt_stage5_full_audit.json');
