import XLSX from 'xlsx';
import { readFileSync } from 'node:fs';
import trialData from '../../src/data/round0.json';
import officialData from '../../src/data/official/round0.json';
import r1j from '../../src/data/round1.json';
import r2j from '../../src/data/round2.json';
import type { ComponentKey, Round0Data } from '../../src/data/types';
import type { Round1Data } from '../../src/data/round1Types';
import type { Round2Data } from '../../src/data/round2Types';
import type { Inputs, PurchasingTerms } from '../../src/model/types';
import { simulate, baselineInputs } from '../../src/model/simulate';
import { round1Inputs } from '../../src/model/round1';
import { round2Inputs } from '../../src/model/round2';
import { defaultTerms, reliabilityShift } from '../../src/model/purchasing';
import { expectedReliability, latestSupplierObservation } from '../../src/model/supplierHistory';
import { COEFFS, EST } from '../../src/model/assumptions';

const trialD = trialData as unknown as Round0Data;
const officialD = officialData as unknown as Round0Data;
const r1 = r1j as unknown as Round1Data;
const r2 = r2j as unknown as Round2Data;

function readSheet(file: string, sheet: string): any[][] {
  const wb = XLSX.readFile(file);
  const ws = wb.Sheets[sheet];
  if (!ws) throw new Error(`Missing sheet ${sheet} in ${file}`);
  return XLSX.utils.sheet_to_json(ws, { header: 1, defval: null }) as any[][];
}

const r0Fin = readSheet('data/TFC_Round0.xlsx', '2_Finance');
const r0Pur = readSheet('data/TFC_Round0.xlsx', '4_Purchasing');
const r0Ops = readSheet('data/TFC_Round0.xlsx', '5_Operations');
const r0Sal = readSheet('data/TFC_Round0.xlsx', '6_Sales');
const r0Sc = readSheet('data/TFC_Round0.xlsx', '7_Supply Chain');

const r1Fin = readSheet('data/TFC_Round1.xlsx', 'R1_Finance');
const r1PurS = readSheet('data/TFC_Round1.xlsx', 'R1_Pur_supplier');
const r1OpsM = readSheet('data/TFC_Round1.xlsx', 'R1_Ops_mixing_bottling');
const r1OpsW = readSheet('data/TFC_Round1.xlsx', 'R1_Ops_warehousing');
const r1ScC = readSheet('data/TFC_Round1.xlsx', 'R1_SC_component');
const r1ScP = readSheet('data/TFC_Round1.xlsx', 'R1_SC_product');

const r2Fin = readSheet('data/TFC_Round2.xlsx', 'R2_Finance');
const r2PurS = readSheet('data/TFC_Round2.xlsx', 'R2_Pur_supplier');
const r2OpsM = readSheet('data/TFC_Round2.xlsx', 'R2_Ops_mixing_bottling');
const r2OpsW = readSheet('data/TFC_Round2.xlsx', 'R2_Ops_warehousing');
const r2ScC = readSheet('data/TFC_Round2.xlsx', 'R2_SC_component');
const r2ScP = readSheet('data/TFC_Round2.xlsx', 'R2_SC_product');

const anMix = readSheet('data/TFC_Analysis_R-2_R2.xlsx', 'Mixers');

console.log('=== EXACT ROW INDEX DUMPS FOR FINANCE / OPS / SUPPLIERS ===');
console.log('R0_Fin all rows:');
r0Fin.forEach((r, idx) => { if (r.some((x) => x !== null)) console.log(`  R${idx+1}: ${JSON.stringify(r)}`); });
console.log('R1_Fin all rows (non-null):');
r1Fin.forEach((r, idx) => { if (r.some((x) => x !== null)) console.log(`  R${idx+1}: ${JSON.stringify(r.slice(0, 6))}`); });
console.log('R2_Fin all rows (non-null):');
r2Fin.forEach((r, idx) => { if (r.some((x) => x !== null)) console.log(`  R${idx+1}: ${JSON.stringify(r.slice(0, 5))}`); });
console.log('R0_Ops all rows:');
r0Ops.forEach((r, idx) => { if (r.some((x) => x !== null)) console.log(`  R${idx+1}: ${JSON.stringify(r.slice(0, 8))}`); });
console.log('R1_OpsW all rows:');
r1OpsW.forEach((r, idx) => { if (r.some((x) => x !== null)) console.log(`  R${idx+1}: ${JSON.stringify(r)}`); });
console.log('R2_OpsW all rows:');
r2OpsW.forEach((r, idx) => { if (r.some((x) => x !== null)) console.log(`  R${idx+1}: ${JSON.stringify(r)}`); });
console.log('R1_OpsM all rows:');
r1OpsM.forEach((r, idx) => { if (r.some((x) => x !== null)) console.log(`  R${idx+1}: ${JSON.stringify(r)}`); });
console.log('R2_OpsM all rows:');
r2OpsM.forEach((r, idx) => { if (r.some((x) => x !== null)) console.log(`  R${idx+1}: ${JSON.stringify(r)}`); });
console.log('Analysis Mixers:');
anMix.forEach((r, idx) => { if (r.some((x) => x !== null)) console.log(`  R${idx+1}: ${JSON.stringify(r)}`); });
console.log('R0_Pur all supplier option rows:');
r0Pur.forEach((r, idx) => { if (r.some((x) => x !== null)) console.log(`  R${idx+1}: ${JSON.stringify(r)}`); });

// =========================================================================
// 3E. MODEL SIMULATIONS & EXACT FORECAST ERRORS
// =========================================================================
function merge(a: any, b: any): any {
  if (Array.isArray(b) || typeof b !== 'object' || b === null) return b;
  const o = { ...(a ?? {}) };
  for (const k of Object.keys(b)) o[k] = merge(a?.[k], b[k]);
  return o;
}
const PUR_KEYS = ['transport', 'tradeUnit', 'quality', 'deliveryWindow', 'paymentTermWeeks', 'agreedReliability'] as const;
const SALES_KEYS = ['serviceLevelType', 'serviceLevel', 'shelfLife', 'orderDeadline', 'tradeUnit', 'paymentTermWeeks', 'promotionalPressure', 'promotionHorizon'] as const;
function termsFor(baseRound: number, d: Round0Data, c: ComponentKey, supplier: string): PurchasingTerms {
  const t = defaultTerms(d, c, supplier);
  const obs = latestSupplierObservation(c, supplier, baseRound);
  if (obs) {
    t.reliabilityActual = expectedReliability(obs, t.agreedReliability);
    t.rejectionActual = obs.quality === t.quality ? obs.rejection : null;
  }
  return t;
}
function retune(t: PurchasingTerms, prev: PurchasingTerms, explicit: Record<string, unknown> = {}) {
  if (!('ciGame' in explicit) && PUR_KEYS.some((k) => String(t[k]) !== String(prev[k]))) t.ciGame = null;
  if (!('reliabilityActual' in explicit) && t.reliabilityActual !== null && Math.abs(t.agreedReliability - prev.agreedReliability) > 1e-9)
    t.reliabilityActual = Math.min(1, Math.max(0, (prev.reliabilityActual ?? t.reliabilityActual) + reliabilityShift(t.agreedReliability - prev.agreedReliability)));
  if (!('rejectionActual' in explicit) && t.quality !== prev.quality) t.rejectionActual = null;
}
function applyPatch(base: Inputs, baseRound: number, d: Round0Data, patch: any): Inputs {
  const i: Inputs = merge(structuredClone(base), patch);
  for (const c of Object.keys(i.purchasing.terms) as ComponentKey[]) {
    const pt = patch?.purchasing?.terms?.[c] ?? {};
    const sup = i.purchasing.suppliers[c];
    if (sup !== base.purchasing.suppliers[c]) {
      const fresh = termsFor(baseRound, d, c, sup);
      const t = { ...fresh, ...pt };
      retune(t, fresh, pt);
      i.purchasing.terms[c] = t;
    } else if (patch?.purchasing?.terms?.[c]) retune(i.purchasing.terms[c], base.purchasing.terms[c], pt);
  }
  for (const [name, pc] of Object.entries<any>(patch?.sales?.customers ?? {})) {
    const t = i.sales.customers[name], t0 = base.sales.customers[name];
    if (t && t0 && !('ciGame' in pc) && SALES_KEYS.some((k) => String((t as any)[k]) !== String((t0 as any)[k]))) t.ciGame = null;
  }
  return i;
}

const r0Inp = baselineInputs(trialD);
const r1InpNoAct = round1Inputs(trialD, r1, { gameSupplierActuals: false });
const r1InpWithAct = round1Inputs(trialD, r1, { gameSupplierActuals: true });
const r2M1Patch = JSON.parse(readFileSync('notes/round2_M1_patch.json', 'utf8'));
const r2M1Inp = applyPatch(r1InpWithAct, 1, trialD, r2M1Patch);
const r2InpNoAct = round2Inputs(trialD, r2, { gameSupplierActuals: false });
const r2InpWithAct = round2Inputs(trialD, r2, { gameSupplierActuals: true });

function summarizeRes(label: string, inp: Inputs) {
  const r = simulate(inp, trialD);
  const finVal = (idOrLabel: string) => r.finance.rows.find((x) => x.id === idOrLabel || x.label === idOrLabel)?.value ?? null;
  const prodCost = r.ops.costs.filter((c) => c.group === 'production').reduce((s, x) => s + x.value, 0);
  console.log(`\n[SIM] ${label}:`);
  console.log('  ROI:', +(r.finance.roi * 100).toFixed(4) + '%', '| Cons ROI:', +(r.conservative.roi * 100).toFixed(4) + '%', '| OP:', Math.round(r.finance.operatingProfit), '| Inv:', Math.round(r.finance.investment));
  console.log('  P&L core:', {
    realizedRev: Math.round(r.finance.realizedRevenue),
    contractedRev: Math.round(r.sales.customers.reduce((s, c) => s + c.contracted, 0)),
    bonusPen: Math.round(r.sales.penaltyTotal),
    purchaseValue: Math.round(r.purchasing.purchaseValue),
    productionCost: Math.round(r.ops.productionCost),
    cogs: Math.round(r.finance.cogs),
    grossMargin: Math.round(r.finance.grossMargin),
    indirectCost: Math.round(r.finance.indirectCost),
  });
  console.log('  Finance rows (key):', r.finance.rows.map((x) => ({ id: x.id, label: x.label, val: Math.round(x.value), r0: x.r0 })));
  console.log('  Line:', {
    run: +r.ops.line.run.toFixed(2), co: +r.ops.line.changeover.toFixed(2), bd: +r.ops.line.breakdown.toFixed(2),
    maint: +r.ops.line.maintenance.toFixed(2), unused: +r.ops.line.unused.toFixed(2), ot: +r.ops.line.overtime.toFixed(2),
    capAdh: +(r.ops.line.capacityAdherence * 100).toFixed(2), planAdh: +(r.ops.line.planAdherence * 100).toFixed(2),
    startupLoss: Math.round(r.ops.line.startupLossEur), cleanShare: +(r.ops.mixer.cleaningShare * 100).toFixed(2), avgLotL: Math.round(r.ops.mixer.avgLotL)
  });
  console.log('  Warehouses:', {
    rmUsage: Math.round(r.ops.rm.avgPallets), rmUtil: +(r.ops.rm.utilization * 100).toFixed(2), rmOvfPct: +(r.ops.rm.overflowShare * 100).toFixed(2), rmOvfCost: Math.round(r.ops.rm.overflowCost), rmHrs: +r.ops.rm.hoursPerWeek.toFixed(1), rmFlex: Math.round(r.ops.rm.flexCost), tankCost: Math.round(r.ops.tankYard.cost),
    fgUsage: Math.round(r.ops.fg.avgPallets), fgUtil: +(r.ops.fg.utilization * 100).toFixed(2), fgOvfPct: +(r.ops.fg.overflowShare * 100).toFixed(2), fgOvfCost: Math.round(r.ops.fg.overflowCost), fgHrs: +r.ops.fg.hoursPerWeek.toFixed(1), fgFlex: Math.round(r.ops.fg.flexCost),
  });
  console.log('  Customers:', r.sales.customers.map((c) => ({ c: c.customer, contrCI: +c.contractIndex.toFixed(4), attCI: +c.attainedCi.toFixed(4), slP: +(c.slPieces * 100).toFixed(2), slOL: +(c.slOrderLines * 100).toFixed(2), bp: Math.round(c.penalty), rev: Math.round(c.revenue), rule: c.penaltyRule })));
  console.log('  SKUs:', r.sc.products.map((p) => ({ sku: p.sku, slP: +(p.slPiecesEst * 100).toFixed(2), slOL: +(p.sheet.slOrderLines.value! * 100).toFixed(2), stkW: +p.avgStockWeeks.toFixed(2), stkVal: Math.round(p.stockValue), obs: +(p.obsoleteEst * 100).toFixed(2), obsWk: Math.round(p.obsoleteValuePerWeek), maxAge: +p.maxAgeWeeks.toFixed(2), adh: +((p.sheet.planAdherence.value ?? 0) * 100).toFixed(2) })));
  console.log('  Components & Suppliers:', r.purchasing.components.map((s) => {
    const sc = r.sc.components.find((c) => c.key === s.key)!;
    return { comp: s.key, sup: s.supplier, rel: +(s.reliability * 100).toFixed(2), rej: +(s.rejection * 100).toFixed(2), pv: Math.round(s.purchaseValue), stkW: +sc.avgStockWeeks.toFixed(2), stkVal: Math.round(sc.stockValue), avail: +(sc.availability * 100).toFixed(2) };
  }));
}

summarizeRes('R0_model', r0Inp);
summarizeRes('R1_noActuals', r1InpNoAct);
summarizeRes('R1_withActuals', r1InpWithAct);
summarizeRes('R2_M1_submission (M1-MQ patch applied on R1)', r2M1Inp);
summarizeRes('R2_noActuals', r2InpNoAct);
summarizeRes('R2_withActuals', r2InpWithAct);

console.log('\n=== COEFFS & EST ===');
console.log('COEFFS:', JSON.stringify(COEFFS, null, 2));
console.log('EST:', JSON.stringify(EST, null, 2));

// Official R1 patch quick summary
const offBase = baselineInputs(officialD);
const offPatchList = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'));
const offPatch = offPatchList[0].patch;
const offR1Inp = applyPatch(offBase, 0, officialD, offPatch);
const offBaseRes = simulate(offBase, officialD);
const offR1Res = simulate(offR1Inp, officialD);
console.log('\n=== OFFICIAL R0 vs OFFICIAL R1 PATCH ===');
console.log('Official R0 ROI:', +(offBaseRes.finance.roi * 100).toFixed(4) + '%', 'OP:', Math.round(offBaseRes.finance.operatingProfit), 'Inv:', Math.round(offBaseRes.finance.investment));
console.log('Official R1 ROI:', +(offR1Res.finance.roi * 100).toFixed(4) + '%', 'Cons:', +(offR1Res.conservative.roi * 100).toFixed(4) + '%', 'OP:', Math.round(offR1Res.finance.operatingProfit), 'Inv:', Math.round(offR1Res.finance.investment));
console.log('Official R1 Line adh:', +(offR1Res.ops.line.planAdherence * 100).toFixed(2) + '% vs R0:', +(offBaseRes.ops.line.planAdherence * 100).toFixed(2) + '%', 'capAdh:', +(offR1Res.ops.line.capacityAdherence * 100).toFixed(2) + '%');
console.log('Official R1 Customers:', offR1Res.sales.customers.map((c) => ({ c: c.customer, slP: +(c.slPieces * 100).toFixed(2), slOL: +(c.slOrderLines * 100).toFixed(2), prom: +(c.promised * 100).toFixed(1), attCI: +c.attainedCi.toFixed(4), contrCI: +c.contractIndex.toFixed(4), bp: Math.round(c.penalty), rule: c.penaltyRule })));
console.log('Official R1 Suppliers:', offR1Res.purchasing.components.map((s) => ({ comp: s.key, sup: s.supplier, agreed: +(offR1Inp.purchasing.terms[s.key].agreedReliability * 100).toFixed(1), relEst: +(s.reliability * 100).toFixed(2), rejEst: +(s.rejection * 100).toFixed(2), freeCap: officialD.purchasing.suppliers.find((x: any) => x.name === s.supplier && x.component === s.key)?.freeCapacity })));
console.log('Official R1 SC Components:', offR1Res.sc.components.map((c) => ({ comp: c.key, ss: c.safetyStockWeeks, lot: c.lotSizeWeeks, stkW: +c.avgStockWeeks.toFixed(2), avail: +(c.availability * 100).toFixed(2) })));
console.log('Official R1 SC Products:', offR1Res.sc.products.map((p) => ({ sku: p.sku, int: p.intervalDays, ss: p.safetyStockWeeks, obs: +(p.obsoleteEst * 100).toFixed(2), slP: +(p.slPiecesEst * 100).toFixed(2), slOL: +((p.sheet.slOrderLines.value ?? 0) * 100).toFixed(2), maxAge: +p.maxAgeWeeks.toFixed(2), allowedAge: p.allowedAgeWeeks })));
