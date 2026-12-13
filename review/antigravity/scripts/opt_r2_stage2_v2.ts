import fs from 'node:fs';
import officialData from '../../../src/data/official/round0.json';
import type { ComponentKey, Round0Data, SkuKey } from '../../../src/data/types';
import type { Inputs, PurchasingTerms, Results } from '../../../src/model/types';
import { simulate } from '../../../src/model/simulate';
import { simulateSales, catMgmtCells } from '../../../src/model/sales';
import { apply, BASE, OFFICIAL_R2, report, retune, slipRoi, termsFor } from '../../../scripts/eval';
import { crossWarnings } from '../../../src/model/warnings';
import { roleScores } from '../../../src/model/kpi';
import { baselineInputs } from '../../../src/model/baseline';
import { purCiFromTable } from '../../../src/model/ciLookup';
import { listingTerms } from '../../../src/model/purchasing';

if (!OFFICIAL_R2) throw new Error('Must run with OFFICIAL_R2=1');
const d = officialData as unknown as Round0Data;
const baseRes = simulate(BASE, d);
const r0Res = simulate(baselineInputs(d), d);

const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const CUSTS = ['Super', 'Convi', 'SAVE'] as const;
const QRANK: Record<string, number> = { Poor: 0, Middle: 1, High: 2 };

let seed = 20261213;
const rand = () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;

const stats = {
  evaluated: 0,
  valid: 0,
  rejected: {
    ciEstimate: 0, redMixerOver: 0, redAge: 0, redSl: 0, redAvail: 0,
    mixerMin: 0, lineOverload: 0, slOverPromised: 0, saveMargin: 0,
    qualityDrop: 0, whFloor: 0, waterClean: 0, relCut: 0, interval1: 0, other: 0,
  },
};

const t0Start = Date.now();
let lastLog = t0Start;
const maybeLog = (phase: string, msg: string) => {
  const now = Date.now();
  if (now - lastLog > 12000) {
    console.log(`  [${((now - t0Start) / 1000).toFixed(1)}s] ${phase} | eval=${stats.evaluated} valid=${stats.valid} | ${msg}`);
    lastLog = now;
  }
};

function alignForecast(inp: Inputs): Inputs {
  const rTmp = simulate(inp, d);
  for (const row of rTmp.forecast.products) inp.sales.forecastPct[row.sku] = row.suggestPct;
  return inp;
}

function saveSlipRoi(i: Inputs, r: Results, saveSlip = 0.017): number {
  const clip = (x: number) => Math.max(0, Math.min(1, x));
  const scSlip = {
    ...r.sc,
    products: r.sc.products.map((p) => ({
      ...p,
      slPiecesEst: clip(p.slPiecesEst - saveSlip),
      sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip((p.sheet.slOrderLines.value ?? p.slPiecesEst) - saveSlip) } },
    })),
  };
  const sSlip = simulateSales(d, scSlip, i);
  const saveNorm = r.sales.customers.find((c) => c.customer === 'SAVE')!;
  const saveBad = sSlip.customers.find((c) => c.customer === 'SAVE')!;
  return (r.finance.operatingProfit - (saveNorm.revenue - saveBad.revenue)) / r.finance.investment;
}

interface Policy {
  name: string;
  allowTopSpeed: boolean;
  allowHeavyPromo: boolean;
  allowDeadlineChange: boolean;
  allowTradeUnitChange: boolean;
  allowScSlRed: boolean;
  relRefMode: 'listing' | 'base';
  maxRelDrop: number;
  minWhRatio: number;
  maxCleanH: number;
  minSaveMargin: number;
  minOtherMargin: number;
}

interface ScoredPlan {
  ok: boolean;
  robust: number;
  main: number;
  cons: number;
  slip1: number;
  slip2: number;
  saveSlip: number;
  cleanH: number;
  redWarns: string[];
  inputs: Inputs;
  res?: Results;
}

function evaluatePlan(inp: Inputs, pol: Policy, preSim?: Results): ScoredPlan {
  stats.evaluated++;
  const bad: ScoredPlan = { ok: false, robust: -9, main: -9, cons: -9, slip1: -9, slip2: -9, saveSlip: -9, cleanH: 0, redWarns: [], inputs: inp };

  if (inp.sc.frozenPeriodWeeks !== BASE.sc.frozenPeriodWeeks) { stats.rejected.other++; return bad; }
  if (inp.ops.intakeDays > 3 || inp.ops.intakeDays < 1) { stats.rejected.other++; return bad; }
  for (const s of SKUS) {
    const p = inp.sc.products[s];
    if (!Number.isInteger(p.productionIntervalDays) || p.productionIntervalDays < 2 || p.productionIntervalDays > 25) { stats.rejected.interval1++; return bad; }
    if (p.safetyStockWeeks < 0 || p.safetyStockWeeks > 8) { stats.rejected.other++; return bad; }
  }
  for (const c of COMPS) {
    const t = inp.purchasing.terms[c];
    if (QRANK[t.quality] < QRANK[BASE.purchasing.terms[c].quality]) { stats.rejected.qualityDrop++; return bad; }
    if (t.agreedReliability >= 0.999) { stats.rejected.relCut++; return bad; }
    const sup = inp.purchasing.suppliers[c];
    const refRel = pol.relRefMode === 'listing'
      ? listingTerms(d, c, sup).agreedReliability
      : (sup === BASE.purchasing.suppliers[c] ? BASE.purchasing.terms[c].agreedReliability : listingTerms(d, c, sup).agreedReliability);
    if (t.agreedReliability < refRel - pol.maxRelDrop - 1e-9) { stats.rejected.relCut++; return bad; }
  }
  if (!pol.allowTopSpeed) {
    if (inp.ops.bottlingLine === 'TopSpeed 1' || (inp.ops.extraLines ?? []).some((l) => l.name === 'TopSpeed 1')) { stats.rejected.other++; return bad; }
  }
  for (const cu of CUSTS) {
    const ct = inp.sales.customers[cu];
    if (ct.serviceLevel < 0.80) { stats.rejected.other++; return bad; }
    if (!pol.allowHeavyPromo && ct.promotionalPressure === 'Heavy') { stats.rejected.other++; return bad; }
    if (!pol.allowDeadlineChange && ct.orderDeadline !== BASE.sales.customers[cu].orderDeadline) { stats.rejected.other++; return bad; }
    if (!pol.allowTradeUnitChange && ct.tradeUnit !== BASE.sales.customers[cu].tradeUnit) { stats.rejected.other++; return bad; }
  }

  const r = preSim ?? simulate(inp, d);

  if (r.sales.customers.some((c) => c.ciStale || c.ciBasis === 'estimate')
    || r.purchasing.components.some((c) => c.ciStale || c.ciBasis === 'estimate')) {
    stats.rejected.ciEstimate++; return bad;
  }
  if (r.ops.mixers.some((m) => m.utilization > 1.0)) { stats.rejected.redMixerOver++; return bad; }
  if (r.ops.mixer.excessLitersPerWeek > 1) { stats.rejected.mixerMin++; return bad; }
  if (r.ops.lines.some((l) => l.outsourced > 0.05)) { stats.rejected.lineOverload++; return bad; }
  if (r.ops.mixer.cleanHours > pol.maxCleanH + 1e-9) { stats.rejected.waterClean++; return bad; }

  if (inp.ops.rmPalletLocations < pol.minWhRatio * r.ops.rm.avgPallets - 1e-6
    || inp.ops.fgPalletLocations < pol.minWhRatio * r.ops.fg.avgPallets - 1e-6) {
    stats.rejected.whFloor++; return bad;
  }

  const redWarns = crossWarnings(d, BASE, inp, r, baseRes).filter((w) => w.severity === 'critical').map((w) => w.id);
  for (const w of redWarns) {
    if (w === 'sc-age') { stats.rejected.redAge++; return bad; }
    if (w.startsWith('mixer-over')) { stats.rejected.redMixerOver++; return bad; }
    if (w.startsWith('avail')) { stats.rejected.redAvail++; return bad; }
    if (w === 'sc-sl' && !pol.allowScSlRed) { stats.rejected.redSl++; return bad; }
  }

  for (const cu of r.sales.customers) {
    const reqMargin = cu.customer === 'SAVE' ? pol.minSaveMargin : pol.minOtherMargin;
    if (cu.promised > cu.slOrderLines - reqMargin + 1e-9) {
      if (cu.customer === 'SAVE') stats.rejected.saveMargin++;
      else stats.rejected.slOverPromised++;
      return bad;
    }
  }

  const s1 = slipRoi(inp, r, 0.01);
  const s2 = slipRoi(inp, r, 0.02);
  const robust = (r.conservative.roi + s1 + s2) / 3;
  const ss = saveSlipRoi(inp, r, 0.017);
  stats.valid++;
  return {
    ok: true, robust, main: r.finance.roi, cons: r.conservative.roi,
    slip1: s1, slip2: s2, saveSlip: ss, cleanH: r.ops.mixer.cleanHours, redWarns, inputs: inp, res: r,
  };
}

// Smart evaluator: auto-repairs WH floor & tiny sc-sl dips if needed, then picks exact optimal SL for ROBUST!
function evalWithSmartSl(inp: Inputs, pol: Policy, allowRepair = true): ScoredPlan {
  const work = structuredClone(inp);
  let r0 = simulate(work, d);

  if (allowRepair) {
    let repaired = false;
    // 1. Auto-bump warehouse capacities if a demand/stock move pushed avgPallets above whFloor
    const rmMin = Math.ceil((pol.minWhRatio * r0.ops.rm.avgPallets) / 10) * 10;
    const fgMin = Math.ceil((pol.minWhRatio * r0.ops.fg.avgPallets) / 10) * 10;
    if (work.ops.rmPalletLocations < rmMin && rmMin <= 10000) { work.ops.rmPalletLocations = rmMin; repaired = true; }
    if (work.ops.fgPalletLocations < fgMin && fgMin <= 10000) { work.ops.fgPalletLocations = fgMin; repaired = true; }

    // 2. If !allowScSlRed and some SKU slipped slightly below baseRes.slPiecesEst - 0.005, try nudging SS TP up (within allowedAge)!
    if (!pol.allowScSlRed) {
      for (const p of r0.sc.products) {
        const bp = baseRes.sc.products.find((x) => x.sku === p.sku)!;
        if (p.slPiecesEst < bp.slPiecesEst - 0.0049) {
          const dec = work.sc.products[p.sku];
          const maxSs = p.allowedAgeWeeks !== null ? r1(Math.max(0.5, p.allowedAgeWeeks - dec.productionIntervalDays / 5 - 0.05)) : 5.0;
          const bump = Math.min(maxSs, r1(dec.safetyStockWeeks + 0.3));
          if (bump > dec.safetyStockWeeks + 0.05) { dec.safetyStockWeeks = bump; repaired = true; }
        }
      }
    }
    if (repaired) r0 = simulate(work, d);
  }

  // Fast reject on hard structural failures before running SL search
  if (r0.ops.mixers.some((m) => m.utilization > 1.0)
    || r0.ops.mixer.excessLitersPerWeek > 1
    || r0.ops.lines.some((l) => l.outsourced > 0.05)
    || r0.ops.mixer.cleanHours > pol.maxCleanH + 1e-9
    || work.ops.rmPalletLocations < pol.minWhRatio * r0.ops.rm.avgPallets - 1e-6
    || work.ops.fgPalletLocations < pol.minWhRatio * r0.ops.fg.avgPallets - 1e-6) {
    return evaluatePlan(work, pol, r0);
  }
  const red0 = crossWarnings(d, BASE, work, r0, baseRes).filter((w) => w.severity === 'critical').map((w) => w.id);
  if (red0.some((w) => w === 'sc-age' || w.startsWith('mixer-over') || w.startsWith('avail') || (w === 'sc-sl' && !pol.allowScSlRed))) {
    return evaluatePlan(work, pol, r0);
  }

  const clip = (x: number) => Math.max(0, Math.min(1, x));
  const scCons = { ...r0.sc, products: r0.sc.products.map((p) => ({ ...p, slPiecesEst: p.slPiecesEstCons, sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: p.slOrderLinesEstCons } } })) };
  const scS1 = { ...r0.sc, products: r0.sc.products.map((p) => ({ ...p, slPiecesEst: clip(p.slPiecesEst - 0.01), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip((p.sheet.slOrderLines.value ?? p.slPiecesEst) - 0.01) } } })) };
  const scS2 = { ...r0.sc, products: r0.sc.products.map((p) => ({ ...p, slPiecesEst: clip(p.slPiecesEst - 0.02), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip((p.sheet.slOrderLines.value ?? p.slPiecesEst) - 0.02) } } })) };

  for (const cu of r0.sales.customers) {
    const reqMargin = cu.customer === 'SAVE' ? pol.minSaveMargin : pol.minOtherMargin;
    const maxSl = Math.min(99, Math.floor((cu.slOrderLines - reqMargin) * 100 + 1e-6));
    const minSl = Math.max(85, maxSl - 4);
    let bestSl = Math.max(80, maxSl) / 100;
    let bestScore = -1e18;
    for (let x = minSl; x <= maxSl; x++) {
      const sl = x / 100;
      work.sales.customers[cu.customer].serviceLevel = sl;
      work.sales.customers[cu.customer].ciGame = null;
      const cM = simulateSales(d, r0.sc, work).customers.find((z) => z.customer === cu.customer)!;
      if (cM.ciStale || cM.ciBasis === 'estimate') continue;
      const cC = simulateSales(d, scCons, work).customers.find((z) => z.customer === cu.customer)!;
      const c1 = simulateSales(d, scS1, work).customers.find((z) => z.customer === cu.customer)!;
      const c2 = simulateSales(d, scS2, work).customers.find((z) => z.customer === cu.customer)!;
      const meanRev = (cC.revenue + c1.revenue + c2.revenue) / 3 - 0.30 * cM.ar;
      if (meanRev > bestScore) { bestScore = meanRev; bestSl = sl; }
    }
    work.sales.customers[cu.customer].serviceLevel = bestSl;
    work.sales.customers[cu.customer].ciGame = null;
  }
  return evaluatePlan(work, pol);
}

function optimizeWarehousesFast(inp: Inputs, pol: Policy): Inputs {
  const work = structuredClone(inp);
  const r0 = simulate(work, d);
  for (const [key, avg, peak, opt] of [
    ['rmPalletLocations', r0.ops.rm.avgPallets, r0.ops.rm.peakPallets, r0.ops.rm.costOptimalCapacity],
    ['fgPalletLocations', r0.ops.fg.avgPallets, r0.ops.fg.peakPallets, r0.ops.fg.costOptimalCapacity],
  ] as const) {
    const floor = Math.ceil((pol.minWhRatio * avg) / 10) * 10;
    const cands = new Set<number>([
      floor,
      Math.max(floor, opt),
      Math.max(floor, Math.ceil((avg * 1.25) / 10) * 10),
      Math.max(floor, Math.ceil((avg * 1.35) / 10) * 10),
      Math.max(floor, Math.ceil((peak * 0.85) / 10) * 10),
      Math.max(floor, Math.ceil((peak * 0.95) / 10) * 10),
      Math.max(floor, Math.ceil(peak / 10) * 10),
    ]);
    let bestV = Math.max(floor, work.ops[key]);
    let bestR = -9;
    for (const v of cands) {
      if (v > 10000) continue;
      work.ops[key] = v;
      const r = simulate(work, d);
      const rob = (r.conservative.roi + slipRoi(work, r, 0.01) + slipRoi(work, r, 0.02)) / 3;
      if (rob > bestR) { bestR = rob; bestV = v; }
    }
    work.ops[key] = bestV;
  }
  for (const [key, list] of [['rmFte', [1, 2, 3]], ['fgFte', [2, 3, 4, 5]]] as const) {
    let bestV = work.ops[key];
    let bestR = -9;
    for (const v of list) {
      work.ops[key] = v;
      const r = simulate(work, d);
      const rob = (r.conservative.roi + slipRoi(work, r, 0.01) + slipRoi(work, r, 0.02)) / 3;
      if (rob > bestR) { bestR = rob; bestV = v; }
    }
    work.ops[key] = bestV;
  }
  return work;
}

// ==================== STEP A: TOP CI-TABLE PURCHASING CONTRACTS ====================
console.log('=== STEP A: TOP CI-TABLE SUPPLIER CONTRACTS ===');
interface PurCand {
  comp: ComponentKey; supplier: string; terms: Partial<PurchasingTerms>;
  ci: number; dRobust: number; rel: number; withinListing5: boolean;
}
const bestPurListing5: Record<ComponentKey, PurCand[]> = { Pack: [], PET: [], Orange: [], Mango: [], 'Vitamin C': [] };
const bestPurBase5: Record<ComponentKey, PurCand[]> = { Pack: [], PET: [], Orange: [], Mango: [], 'Vitamin C': [] };

for (const c of COMPS) {
  const minQ = QRANK[BASE.purchasing.terms[c].quality];
  const validTus = c === 'Pack' ? ['Pallet', 'FTL'] : c === 'PET' ? ['Pallet layer', 'Pallet', 'FTL'] : ['Drum', 'IBC', 'Tank'];
  const cands: PurCand[] = [];
  for (const m of d.purchasing.market.filter((x) => x.component === c)) {
    const listed = listingTerms(d, c, m.supplier);
    const isBase = m.supplier === BASE.purchasing.suppliers[c];
    const baseRef = isBase ? BASE.purchasing.terms[c].agreedReliability : listed.agreedReliability;
    const spec = d.purchasing.specs.find((x) => x.component === c && x.supplier === m.supplier);
    const modes = spec?.transportModes ?? [listed.transport];
    const quals = ['High', 'Middle', 'Poor'].filter((q) => QRANK[q] >= minQ);
    const rels = new Set<number>([listed.agreedReliability, BASE.purchasing.terms[c].agreedReliability]);
    for (const dRel of [-5, -4, -3, -2, -1, 0, 2, 4]) {
      const rv1 = r2(listed.agreedReliability + dRel / 100);
      const rv2 = r2(baseRef + dRel / 100);
      if (rv1 >= 0.70 && rv1 <= 0.99) rels.add(rv1);
      if (rv2 >= 0.70 && rv2 <= 0.99) rels.add(rv2);
    }
    for (const transport of modes) {
      for (const quality of quals) {
        for (const tradeUnit of validTus) {
          for (const deliveryWindow of ['1 day', '2 days', '1 week']) {
            const paymentTermWeeks = 8;
            for (const agreedReliability of rels) {
              if (agreedReliability < baseRef - 0.05 - 1e-9) continue;
              const tFull: PurchasingTerms = { transport, tradeUnit, quality: quality as any, deliveryWindow, paymentTermWeeks, agreedReliability, ciGame: null, reliabilityActual: null, rejectionActual: null };
              const ci = purCiFromTable(c, m.supplier, tFull, listed, d);
              if (ci === null) continue;
              const inp = apply({ purchasing: { suppliers: { [c]: m.supplier }, terms: { [c]: { transport, tradeUnit, quality, deliveryWindow, paymentTermWeeks, agreedReliability } } } });
              const r = simulate(inp, d);
              const pc = r.purchasing.components.find((x) => x.key === c)!;
              if (pc.ciStale || pc.ciBasis === 'estimate') continue;
              const rob = (r.conservative.roi + slipRoi(inp, r, 0.01) + slipRoi(inp, r, 0.02)) / 3;
              const baseRob = (baseRes.conservative.roi + slipRoi(BASE, baseRes, 0.01) + slipRoi(BASE, baseRes, 0.02)) / 3;
              cands.push({
                comp: c, supplier: m.supplier,
                terms: { transport, tradeUnit, quality: quality as any, deliveryWindow, paymentTermWeeks, agreedReliability },
                ci: pc.contractIndex, dRobust: (rob - baseRob) * 100, rel: pc.reliability,
                withinListing5: agreedReliability >= listed.agreedReliability - 0.05 - 1e-9,
              });
            }
          }
        }
      }
    }
  }
  cands.sort((a, b) => b.dRobust - a.dRobust);
  bestPurBase5[c] = cands.slice(0, 5);
  bestPurListing5[c] = cands.filter((x) => x.withinListing5).slice(0, 5);
  const b0 = cands.find((x) => x.supplier === BASE.purchasing.suppliers[c] && Math.abs((x.terms.agreedReliability ?? 0) - BASE.purchasing.terms[c].agreedReliability) < 1e-6 && x.terms.deliveryWindow === BASE.purchasing.terms[c].deliveryWindow);
  if (b0 && !bestPurListing5[c].includes(b0)) bestPurListing5[c].push(b0);
  if (b0 && !bestPurBase5[c].includes(b0)) bestPurBase5[c].push(b0);
  console.log(`  ${c.padEnd(10)} | list5: ${bestPurListing5[c][0]?.supplier} CI=${bestPurListing5[c][0]?.ci.toFixed(4)} agr=${Math.round((bestPurListing5[c][0]?.terms.agreedReliability ?? 0) * 100)}% (${bestPurListing5[c][0]?.dRobust >= 0 ? '+' : ''}${bestPurListing5[c][0]?.dRobust.toFixed(3)}pt) | base5: ${bestPurBase5[c][0]?.supplier} agr=${Math.round((bestPurBase5[c][0]?.terms.agreedReliability ?? 0) * 100)}% (${bestPurBase5[c][0]?.dRobust >= 0 ? '+' : ''}${bestPurBase5[c][0]?.dRobust.toFixed(3)}pt)`);
}

// ==================== STEP B: 4-VP STANDALONE PROPOSALS ====================
console.log('\n=== STEP B: 4-VP STANDALONE PROPOSALS ===');
const vpSalesPatch = {
  sales: {
    customers: {
      Super: { serviceLevel: 0.96, shelfLife: 0.74, promotionalPressure: 'Heavy' },
      Convi: { serviceLevel: 0.97, shelfLife: 0.74, promotionalPressure: 'Heavy' },
      SAVE: { serviceLevel: 0.96, shelfLife: 0.74, promotionalPressure: 'Heavy' },
    },
    forecastPct: { 'Orange 1L': 0.05, 'C-power 1L': 0.05, 'Mango 1L': 0.05, 'Orange PET': 0.05, 'C-power PET': 0.05, 'Mango PET': 0.05 },
  },
};
const vpOpsPatch = { ops: { bottlingLine: 'Swiss Fill 2', shifts: 3, smed: true, increaseSpeed: true, rmPalletLocations: 400, fgPalletLocations: 1200, rmFte: 2, fgFte: 3 } };
const vpPurPatch: any = { purchasing: { suppliers: {}, terms: {} } };
for (const c of COMPS) { const b = bestPurListing5[c][0]; vpPurPatch.purchasing.suppliers[c] = b.supplier; vpPurPatch.purchasing.terms[c] = b.terms; }
const vpScPatch = {
  sc: {
    components: { Pack: { safetyStockWeeks: 1.5, lotSizeWeeks: 1.0 }, PET: { safetyStockWeeks: 1.0, lotSizeWeeks: 0.4 }, Orange: { safetyStockWeeks: 3.0, lotSizeWeeks: 0.5 }, Mango: { safetyStockWeeks: 3.0, lotSizeWeeks: 1.5 }, 'Vitamin C': { safetyStockWeeks: 3.0, lotSizeWeeks: 1.5 } },
    products: { 'Orange 1L': { productionIntervalDays: 4, safetyStockWeeks: 2.0 }, 'C-power 1L': { productionIntervalDays: 5, safetyStockWeeks: 1.8 }, 'Mango 1L': { productionIntervalDays: 10, safetyStockWeeks: 1.5 }, 'Orange PET': { productionIntervalDays: 6, safetyStockWeeks: 1.6 }, 'C-power PET': { productionIntervalDays: 10, safetyStockWeeks: 1.6 }, 'Mango PET': { productionIntervalDays: 8, safetyStockWeeks: 1.6 } },
  },
};
const vpSummary: any[] = [];
for (const [label, patch] of [
  ['BASE (R2 đang nhập)', {}],
  ['VP Sales (SL 96/97/96, shelf 74%, Heavy+fc+5%)', vpSalesPatch],
  ['VP Ops (SF2 3ca, kho 400/1200)', vpOpsPatch],
  ['VP Purchasing (top CI-table <=5pt listing)', vpPurPatch],
  ['VP SC (hạ SS TP/NL + rút interval)', vpScPatch],
  ['GHÉP 4 VP (chưa hòa giải)', { ...vpOpsPatch, ...vpScPatch, ...vpPurPatch, ...vpSalesPatch }],
] as const) {
  const inp = apply(patch);
  const r = simulate(inp, d);
  const s1 = slipRoi(inp, r, 0.01), s2 = slipRoi(inp, r, 0.02);
  const rob = (r.conservative.roi + s1 + s2) / 3;
  const rs = roleScores(d, r, r0Res);
  const reds = crossWarnings(d, BASE, inp, r, baseRes).filter((w) => w.severity === 'critical').map((w) => w.id);
  vpSummary.push({
    label, main: +(r.finance.roi * 100).toFixed(2), robust: +(rob * 100).toFixed(2),
    purScore: +rs[0].scenario.toFixed(4), opsScore: +(rs[1].scenario * 100).toFixed(2),
    salesRev: Math.round(rs[2].scenario), scStock: Math.round(rs[3].scenario),
    slCust: r.sales.customers.map((c) => `${c.customer}:${(c.slOrderLines * 100).toFixed(1)}%`).join('/'), reds,
  });
}

// ==================== STEP C: FAST MACRO SCREEN + DEEP MULTI-SEED OPTIMIZATION ====================
console.log('\n=== STEP C: MACRO SCREEN (17 ARCHS × PRESETS) + DEEP MULTI-SEED ILS ===');

const POLICIES: Policy[] = [
  {
    name: 'AN_TOAN_STRICT', // SF2 (no TS1), NO Heavy promo, NO deadline/TU change, <=5pt listing, ZERO red warnings, SAVE >= 1.8pt margin, cleanH <= 10.5
    allowTopSpeed: false, allowHeavyPromo: false, allowDeadlineChange: false, allowTradeUnitChange: false,
    allowScSlRed: false, relRefMode: 'listing', maxRelDrop: 0.05, minWhRatio: 1.20, maxCleanH: 10.5, minSaveMargin: 0.018, minOtherMargin: 0.008,
  },
  {
    name: 'CAN_BANG_NO_RED', // SF2 (no TS1), ALLOW Heavy promo (matched fc), NO deadline/TU change, <=5pt listing, ZERO red warnings, SAVE >= 1.5pt margin, cleanH <= 11.5
    allowTopSpeed: false, allowHeavyPromo: true, allowDeadlineChange: false, allowTradeUnitChange: false,
    allowScSlRed: false, relRefMode: 'listing', maxRelDrop: 0.05, minWhRatio: 1.15, maxCleanH: 11.5, minSaveMargin: 0.015, minOtherMargin: 0.005,
  },
  {
    name: 'CAN_BANG_3CA', // SF2 (no TS1), ALLOW Heavy promo, NO deadline/TU, <=5pt listing, allow sc-sl red (3ca!) if promised <= model - margin
    allowTopSpeed: false, allowHeavyPromo: true, allowDeadlineChange: false, allowTradeUnitChange: false,
    allowScSlRed: true, relRefMode: 'listing', maxRelDrop: 0.05, minWhRatio: 1.15, maxCleanH: 11.5, minSaveMargin: 0.015, minOtherMargin: 0.005,
  },
  {
    name: 'TAN_CONG_ZERO_RED', // ALL R2 levers (TS1 + Heavy + deadline + TU), ZERO red warnings!
    allowTopSpeed: true, allowHeavyPromo: true, allowDeadlineChange: true, allowTradeUnitChange: true,
    allowScSlRed: false, relRefMode: 'base', maxRelDrop: 0.05, minWhRatio: 1.10, maxCleanH: 13.5, minSaveMargin: 0.010, minOtherMargin: 0.002,
  },
  {
    name: 'TAN_CONG_3CA_MAX', // ALL R2 levers + 3ca (sc-sl allowed only if promised <= model - margin)
    allowTopSpeed: true, allowHeavyPromo: true, allowDeadlineChange: true, allowTradeUnitChange: true,
    allowScSlRed: true, relRefMode: 'base', maxRelDrop: 0.05, minWhRatio: 1.05, maxCleanH: 15.0, minSaveMargin: 0.008, minOtherMargin: 0.002,
  },
];

const ARCHS: { name: string; opsPatch: any }[] = [
  { name: 'SF1-4ca-FMQ', opsPatch: { bottlingLine: 'Swiss Fill 1', shifts: 4, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [], extraMixers: [], skuLine: {}, skuMixer: {} } },
  { name: 'SF2-4ca-FMQ', opsPatch: { bottlingLine: 'Swiss Fill 2', shifts: 4, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [], extraMixers: [], skuLine: {}, skuMixer: {} } },
  { name: 'SF2-3ca-FMQ', opsPatch: { bottlingLine: 'Swiss Fill 2', shifts: 3, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [], extraMixers: [], skuLine: {}, skuMixer: {} } },
  { name: 'SF2-5ca-FMQ', opsPatch: { bottlingLine: 'Swiss Fill 2', shifts: 5, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [], extraMixers: [], skuLine: {}, skuMixer: {} } },
  { name: 'SF2-4ca-MC20', opsPatch: { bottlingLine: 'Swiss Fill 2', shifts: 4, smed: true, increaseSpeed: true, mixer: 'MegaChurn 20', extraLines: [], extraMixers: [], skuLine: {}, skuMixer: {} } },
  { name: 'SF2-3ca-MC20', opsPatch: { bottlingLine: 'Swiss Fill 2', shifts: 3, smed: true, increaseSpeed: true, mixer: 'MegaChurn 20', extraLines: [], extraMixers: [], skuLine: {}, skuMixer: {} } },
  { name: 'SF2-4ca-FMQ+FMM', opsPatch: { bottlingLine: 'Swiss Fill 2', shifts: 4, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [], extraMixers: ['FMM 4000'], skuLine: {}, skuMixer: { 'Mango 1L': 'FMM 4000', 'C-power PET': 'FMM 4000', 'Mango PET': 'FMM 4000' } } },
  { name: 'SF2-4ca-MC20+FMM', opsPatch: { bottlingLine: 'Swiss Fill 2', shifts: 4, smed: true, increaseSpeed: true, mixer: 'MegaChurn 20', extraLines: [], extraMixers: ['FMM 4000'], skuLine: {}, skuMixer: { 'Mango 1L': 'FMM 4000', 'C-power PET': 'FMM 4000', 'Mango PET': 'FMM 4000' } } },
  { name: 'SF2-2ca+MF1-2ca', opsPatch: { bottlingLine: 'Swiss Fill 2', shifts: 2, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [{ name: 'MultiFlex 1', shifts: 2, smed: false, increaseSpeed: false }], extraMixers: [], skuLine: { 'Orange 1L': 'Swiss Fill 2', 'C-power 1L': 'Swiss Fill 2', 'Mango 1L': 'Swiss Fill 2', 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' }, skuMixer: {} } },
  { name: 'SF2-3ca+MF1-2ca', opsPatch: { bottlingLine: 'Swiss Fill 2', shifts: 3, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [{ name: 'MultiFlex 1', shifts: 2, smed: false, increaseSpeed: false }], extraMixers: [], skuLine: { 'Orange 1L': 'Swiss Fill 2', 'C-power 1L': 'Swiss Fill 2', 'Mango 1L': 'Swiss Fill 2', 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' }, skuMixer: {} } },
  { name: 'TS1-4ca-FMQ', opsPatch: { bottlingLine: 'TopSpeed 1', shifts: 4, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [], extraMixers: [], skuLine: {}, skuMixer: {} } },
  { name: 'TS1-3ca-FMQ', opsPatch: { bottlingLine: 'TopSpeed 1', shifts: 3, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [], extraMixers: [], skuLine: {}, skuMixer: {} } },
  { name: 'TS1-4ca-MC20', opsPatch: { bottlingLine: 'TopSpeed 1', shifts: 4, smed: true, increaseSpeed: true, mixer: 'MegaChurn 20', extraLines: [], extraMixers: [], skuLine: {}, skuMixer: {} } },
  { name: 'TS1-3ca-MC20', opsPatch: { bottlingLine: 'TopSpeed 1', shifts: 3, smed: true, increaseSpeed: true, mixer: 'MegaChurn 20', extraLines: [], extraMixers: [], skuLine: {}, skuMixer: {} } },
  { name: 'TS1-4ca-FMQ+FMM', opsPatch: { bottlingLine: 'TopSpeed 1', shifts: 4, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [], extraMixers: ['FMM 4000'], skuLine: {}, skuMixer: { 'Mango 1L': 'FMM 4000', 'C-power PET': 'FMM 4000', 'Mango PET': 'FMM 4000' } } },
  { name: 'TS1-3ca-FMQ+FMM', opsPatch: { bottlingLine: 'TopSpeed 1', shifts: 3, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [], extraMixers: ['FMM 4000'], skuLine: {}, skuMixer: { 'Mango 1L': 'FMM 4000', 'C-power PET': 'FMM 4000', 'Mango PET': 'FMM 4000' } } },
  { name: 'TS1-2ca+MF1-2ca', opsPatch: { bottlingLine: 'TopSpeed 1', shifts: 2, smed: true, increaseSpeed: true, mixer: 'Fruitmix MQ', extraLines: [{ name: 'MultiFlex 1', shifts: 2, smed: false, increaseSpeed: false }], extraMixers: [], skuLine: { 'Orange 1L': 'TopSpeed 1', 'C-power 1L': 'TopSpeed 1', 'Mango 1L': 'TopSpeed 1', 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' }, skuMixer: {} } },
];

function snapZeroExcess(inp: Inputs, maxAllowedWeeks?: number): void {
  const rTmp = simulate(inp, d);
  for (const p of rTmp.ops.production) {
    if (p.excessLitersPerBatch <= 1e-6) continue;
    const mx = d.ops.mixers.find((m) => m.name === p.mixer) ?? d.ops.mixers[0];
    const prodL = p.prodLiters;
    if (prodL <= 0) continue;
    const curP = inp.sc.products[p.sku].productionIntervalDays;
    const ss = inp.sc.products[p.sku].safetyStockWeeks;
    const maxP = maxAllowedWeeks !== undefined ? Math.min(20, Math.floor((maxAllowedWeeks - Math.min(ss, 1.4) - 0.05) * 5)) : 20;
    let bestP = curP, bestDist = 999;
    for (let P = 2; P <= Math.max(2, maxP); P++) {
      const bL = (prodL * P) / 5;
      const lots = Math.max(1, Math.ceil(bL / mx.maxBatchL - 1e-9));
      const lotL = Math.max(mx.minBatchL, bL / lots);
      if (lots * lotL - bL <= 1e-6) {
        const dist = Math.abs(P - curP);
        if (dist < bestDist) { bestDist = dist; bestP = P; }
      }
    }
    inp.sc.products[p.sku].productionIntervalDays = bestP;
    if (maxAllowedWeeks !== undefined) {
      const maxSs = Math.max(0.8, r1(maxAllowedWeeks - bestP / 5 - 0.05));
      if (inp.sc.products[p.sku].safetyStockWeeks > maxSs) inp.sc.products[p.sku].safetyStockWeeks = maxSs;
    }
  }
}

function buildMacroPreset(archPatch: any, sh: number, promo: string, ssScale: number, dl12: boolean): Inputs {
  const allowed = 20 * (1 - sh);
  const scProds: any = {};
  for (const s of SKUS) {
    let ss = r1(Math.max(1.2, BASE.sc.products[s].safetyStockWeeks * ssScale));
    let P = BASE.sc.products[s].productionIntervalDays;
    if (ss + P / 5 > allowed - 0.05) {
      P = Math.max(2, Math.floor((allowed - 0.1 - Math.min(ss, 1.8)) * 5));
      ss = r1(Math.max(0.9, Math.min(ss, allowed - P / 5 - 0.05)));
    }
    scProds[s] = { productionIntervalDays: P, safetyStockWeeks: ss };
  }
  const custPatch: any = {};
  for (const cu of CUSTS) {
    custPatch[cu] = {
      shelfLife: sh,
      promotionalPressure: promo,
      ...(dl12 ? { orderDeadline: '12.00' } : {}),
    };
  }
  const inp = apply({ ops: archPatch, sc: { products: scProds }, sales: { customers: custPatch } });
  alignForecast(inp);
  snapZeroExcess(inp, allowed);
  alignForecast(inp);
  return inp;
}

function localOptimizeFast(startInp: Inputs, pol: Policy, rounds = 2): ScoredPlan {
  const purPool = pol.relRefMode === 'listing' ? bestPurListing5 : bestPurBase5;
  let cur = structuredClone(startInp);
  alignForecast(cur);
  let best = evalWithSmartSl(cur, pol, true);

  const tryMove = (mut: (i: Inputs) => void, doAlign = false) => {
    const cand = structuredClone(best.ok ? best.inputs : cur);
    mut(cand);
    if (doAlign) alignForecast(cand);
    const sc = evalWithSmartSl(cand, pol, true);
    if (sc.ok && (!best.ok || sc.robust > best.robust + 1e-6)) {
      best = sc;
      return true;
    }
    return false;
  };

  for (let rd = 0; rd < rounds; rd++) {
    let improved = false;

    // 1. Coupled Shelf life (all 3) × intervals & SS scaled to fit allowedAge (snapping out of mixer dead zones!)
    for (const sh of [0.68, 0.70, 0.72, 0.74, 0.75, 0.76, 0.78, 0.80, 0.82]) {
      const allowed = 20 * (1 - sh);
      if (tryMove((i) => {
        for (const cu of CUSTS) { i.sales.customers[cu].shelfLife = sh; i.sales.customers[cu].ciGame = null; }
        for (const s of SKUS) {
          const p = i.sc.products[s];
          if (p.safetyStockWeeks + p.productionIntervalDays / 5 > allowed - 0.05) {
            const targetInt = Math.max(2, Math.floor((allowed - 0.1 - Math.min(p.safetyStockWeeks, 1.8)) * 5));
            p.productionIntervalDays = Math.min(p.productionIntervalDays, Math.max(2, targetInt));
            const maxSs = Math.max(0.8, r1(allowed - p.productionIntervalDays / 5 - 0.05));
            if (p.safetyStockWeeks > maxSs) p.safetyStockWeeks = maxSs;
          }
        }
        snapZeroExcess(i, allowed);
      })) improved = true;
    }
    // Asymmetric Super shelf life (+2 / +4)
    if (best.ok) {
      const baseSh = best.inputs.sales.customers.SAVE.shelfLife;
      for (const superSh of [r2(baseSh + 0.02), r2(baseSh + 0.04)]) {
        if (superSh > 0.85) continue;
        const allowed = 20 * (1 - superSh);
        if (tryMove((i) => {
          i.sales.customers.Super.shelfLife = superSh; i.sales.customers.Super.ciGame = null;
          for (const s of SKUS) {
            const p = i.sc.products[s];
            if (p.safetyStockWeeks + p.productionIntervalDays / 5 > allowed - 0.05) {
              const targetInt = Math.max(2, Math.floor((allowed - 0.1 - Math.min(p.safetyStockWeeks, 1.6)) * 5));
              p.productionIntervalDays = Math.min(p.productionIntervalDays, Math.max(2, targetInt));
              const maxSs = Math.max(0.8, r1(allowed - p.productionIntervalDays / 5 - 0.05));
              if (p.safetyStockWeeks > maxSs) p.safetyStockWeeks = maxSs;
            }
          }
          snapZeroExcess(i, allowed);
        })) improved = true;
      }
    }

    // 2. Promotion combos (auto-matched forecast + snap zero-excess!)
    const promoOpts = pol.allowHeavyPromo ? ['None', 'Light', 'Middle', 'Heavy'] : ['None', 'Light', 'Middle'];
    for (const pr of promoOpts) {
      if (tryMove((i) => { for (const cu of CUSTS) { i.sales.customers[cu].promotionalPressure = pr; i.sales.customers[cu].ciGame = null; } snapZeroExcess(i); }, true)) improved = true;
    }
    if (pol.allowHeavyPromo) {
      for (const superPr of ['None', 'Light', 'Middle']) {
        if (tryMove((i) => {
          i.sales.customers.Super.promotionalPressure = superPr; i.sales.customers.Super.ciGame = null;
          i.sales.customers.Convi.promotionalPressure = 'Heavy'; i.sales.customers.Convi.ciGame = null;
          i.sales.customers.SAVE.promotionalPressure = 'Heavy'; i.sales.customers.SAVE.ciGame = null;
          snapZeroExcess(i);
        }, true)) improved = true;
      }
    }
    for (const cu of CUSTS) {
      for (const pr of promoOpts) {
        if (tryMove((i) => { i.sales.customers[cu].promotionalPressure = pr; i.sales.customers[cu].ciGame = null; snapZeroExcess(i); }, true)) improved = true;
      }
    }

    // 3. Deadline & Trade unit (when allowed)
    if (pol.allowDeadlineChange) {
      for (const cu of CUSTS) for (const dl of ['12.00', '14.00', '17.00', '20.00']) {
        if (tryMove((i) => { i.sales.customers[cu].orderDeadline = dl; i.sales.customers[cu].ciGame = null; })) improved = true;
      }
    }
    if (pol.allowTradeUnitChange) {
      const tuOpts = d.sales.options.find((o) => o.key === 'tradeUnit')!.choices!;
      for (const cu of CUSTS) for (const tu of tuOpts) {
        if (tryMove((i) => { i.sales.customers[cu].tradeUnit = tu; i.sales.customers[cu].ciGame = null; })) improved = true;
      }
    }

    // 4. Ops toggles
    for (const pm of ['None', 'Minimal', 'Extensive'] as const) if (tryMove((i) => { i.ops.preventiveMaintenance = pm; })) improved = true;
    for (const b of [true, false]) {
      if (tryMove((i) => { i.ops.smed = b; })) improved = true;
      if (tryMove((i) => { i.ops.increaseSpeed = b; })) improved = true;
      if (tryMove((i) => { i.ops.breakdownTraining = b; })) improved = true;
    }
    for (const c of COMPS) if (tryMove((i) => { i.ops.rmInspection[c] = !i.ops.rmInspection[c]; })) improved = true;

    // 5. SC Products (interval & SS TP)
    for (const s of SKUS) {
      for (const P of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15]) if (tryMove((i) => { i.sc.products[s].productionIntervalDays = P; })) improved = true;
      for (const ss of [1.0, 1.3, 1.6, 1.9, 2.2, 2.5, 2.8, 3.2]) if (tryMove((i) => { i.sc.products[s].safetyStockWeeks = ss; })) improved = true;
      const curSs = (best.ok ? best.inputs : cur).sc.products[s].safetyStockWeeks;
      for (const dss of [-0.2, -0.1, 0.1, 0.2]) if (tryMove((i) => { i.sc.products[s].safetyStockWeeks = r1(Math.max(0.5, Math.min(6, curSs + dss))); })) improved = true;
    }

    // 6. Purchasing + SC NL
    for (const c of COMPS) {
      for (const cand of purPool[c].slice(0, 4)) {
        if (tryMove((i) => {
          const prev = { ...i.purchasing.terms[c] };
          const supChanged = i.purchasing.suppliers[c] !== cand.supplier;
          i.purchasing.suppliers[c] = cand.supplier;
          const fresh = supChanged ? termsFor(c, cand.supplier) : prev;
          const next = { ...fresh, ...cand.terms };
          retune(next, fresh, {});
          i.purchasing.terms[c] = next;
        })) improved = true;
      }
      for (const ss of [1.2, 1.8, 2.4, 3.0, 3.6, 4.2, 4.8]) if (tryMove((i) => { i.sc.components[c].safetyStockWeeks = ss; })) improved = true;
      for (const lot of [0.3, 0.5, 1.0, 1.5, 2.5]) if (tryMove((i) => { i.sc.components[c].lotSizeWeeks = lot; })) improved = true;
    }

    // 7. Warehouses & FTE (once per round!)
    if (best.ok) {
      const whOpt = optimizeWarehousesFast(best.inputs, pol);
      const scWh = evalWithSmartSl(whOpt, pol, false);
      if (scWh.ok && scWh.robust > best.robust + 1e-6) { best = scWh; improved = true; }
    }

    maybeLog(`${pol.name} rd=${rd + 1}`, best.ok ? `best ROBUST=${(best.robust * 100).toFixed(2)}% (main ${(best.main * 100).toFixed(2)}%)` : 'searching...');
    if (!improved) break;
  }
  return best;
}

const regimeResults: Record<string, { best: ScoredPlan; byArch: any[] }> = {};

for (const pol of POLICIES) {
  console.log(`\n>>> REGIME: ${pol.name} <<<`);
  // Phase 1: FAST macro grid across ALL 17 architectures × 6 presets (~100 evals, < 1s!)
  const archScreen: { arch: typeof ARCHS[number]; best: ScoredPlan }[] = [];
  const promoList = pol.allowHeavyPromo ? ['Light', 'Middle', 'Heavy'] : ['Light', 'Middle'];
  for (const arch of ARCHS) {
    if (!pol.allowTopSpeed && arch.name.startsWith('TS1')) continue;
    let bestA: ScoredPlan = { ok: false, robust: -9, main: -9, cons: -9, slip1: -9, slip2: -9, saveSlip: -9, cleanH: 0, redWarns: [], inputs: BASE };
    for (const sh of [0.68, 0.72, 0.76, 0.80]) {
      for (const pr of promoList) {
        for (const ssScale of [0.85, 1.0, 1.15]) {
          const inp = buildMacroPreset(arch.opsPatch, sh, pr, ssScale, pol.allowDeadlineChange);
          const sc = evalWithSmartSl(inp, pol, true);
          if (sc.ok && sc.robust > bestA.robust) bestA = sc;
        }
      }
    }
    archScreen.push({ arch, best: bestA });
  }
  archScreen.sort((a, b) => b.best.robust - a.best.robust);

  // Select top 4 architectures + best 2-line + best 2-mixer for deep local optimization!
  const toRefine = new Set<string>(archScreen.slice(0, 4).filter((x) => x.best.ok).map((x) => x.arch.name));
  const best2L = archScreen.find((x) => x.arch.name.includes('MF1') && x.best.ok);
  if (best2L) toRefine.add(best2L.arch.name);
  const best2M = archScreen.find((x) => x.arch.name.includes('FMM') && x.best.ok);
  if (best2M) toRefine.add(best2M.arch.name);

  let regimeBest: ScoredPlan | null = null;
  const byArch: any[] = [];
  for (const item of archScreen) {
    let finalA = item.best;
    if (toRefine.has(item.arch.name)) {
      finalA = localOptimizeFast(item.best.inputs, pol, 2);
    }
    byArch.push({
      arch: item.arch.name, refined: toRefine.has(item.arch.name), ok: finalA.ok,
      main: +(finalA.main * 100).toFixed(2), robust: +(finalA.robust * 100).toFixed(2),
      cons: +(finalA.cons * 100).toFixed(2), s1: +(finalA.slip1 * 100).toFixed(2), s2: +(finalA.slip2 * 100).toFixed(2),
      saveSlip: +(finalA.saveSlip * 100).toFixed(2), cleanH: +finalA.cleanH.toFixed(1), reds: finalA.redWarns,
    });
    if (finalA.ok && (!regimeBest || finalA.robust > regimeBest.robust)) regimeBest = finalA;
  }
  byArch.sort((a, b) => b.robust - a.robust);
  console.log(`  Top 6 architectures in ${pol.name}:`);
  for (const a of byArch.slice(0, 6)) {
    console.log(`    ${a.arch.padEnd(18)} ${a.refined ? '*' : ' '} | ok=${a.ok} | main=${a.main}% ROBUST=${a.robust}% (cons=${a.cons}% s1=${a.s1}% s2=${a.s2}% SAVE-1.7=${a.saveSlip}%) | cleanH=${a.cleanH}h red=[${a.reds.join(',')}]`);
  }

  // Phase 2: 6-seed ILS around regimeBest + Dual sourcing & Cat.mgmt synergy test on top of regimeBest!
  if (regimeBest && regimeBest.ok) {
    const purPool = pol.relRefMode === 'listing' ? bestPurListing5 : bestPurBase5;
    for (let sIdx = 0; sIdx < 6; sIdx++) {
      const pert = structuredClone(regimeBest.inputs);
      const shPert = [0.70, 0.72, 0.74, 0.76, 0.78, 0.80][Math.floor(rand() * 6)];
      for (const cu of CUSTS) { pert.sales.customers[cu].shelfLife = shPert; pert.sales.customers[cu].ciGame = null; }
      for (const s of SKUS) {
        pert.sc.products[s].productionIntervalDays = Math.max(2, Math.min(15, pert.sc.products[s].productionIntervalDays + Math.floor(rand() * 5) - 2));
        pert.sc.products[s].safetyStockWeeks = r1(Math.max(1.0, Math.min(3.5, pert.sc.products[s].safetyStockWeeks + (rand() - 0.5) * 1.0)));
      }
      snapZeroExcess(pert, 20 * (1 - shPert));
      for (const c of COMPS) {
        const pickC = purPool[c][Math.floor(rand() * Math.min(3, purPool[c].length))];
        if (pickC) {
          const prev = { ...pert.purchasing.terms[c] };
          const chg = pert.purchasing.suppliers[c] !== pickC.supplier;
          pert.purchasing.suppliers[c] = pickC.supplier;
          const fresh = chg ? termsFor(c, pickC.supplier) : prev;
          const next = { ...fresh, ...pickC.terms };
          retune(next, fresh, {});
          pert.purchasing.terms[c] = next;
        }
      }
      const resIls = localOptimizeFast(pert, pol, 2);
      if (resIls.ok && resIls.robust > regimeBest.robust + 1e-6) {
        console.log(`    [ILS seed ${sIdx + 1} IMPROVED!] ${(regimeBest.robust * 100).toFixed(2)}% -> ${(resIls.robust * 100).toFixed(2)}% (main ${(resIls.main * 100).toFixed(2)}%)`);
        regimeBest = resIls;
      }
    }
    // Final deep polish
    regimeBest = localOptimizeFast(regimeBest.inputs, pol, 3);
    // Test cat.mgmt & dual sourcing on top of regimeBest
    let bestCatDelta = -99, bestCatName = '';
    for (const cell of catMgmtCells(d)) {
      const k = `${cell.customer}|${cell.sku}`;
      const cInp = structuredClone(regimeBest.inputs);
      cInp.sales.catMgmtOff = [k];
      alignForecast(cInp);
      const sc = evalWithSmartSl(cInp, pol, true);
      if (sc.ok && (sc.robust - regimeBest.robust) * 100 > bestCatDelta) { bestCatDelta = (sc.robust - regimeBest.robust) * 100; bestCatName = k; }
    }
    let bestDualDelta = -99, bestDualName = '';
    for (const [comp, sec] of [['Vitamin C', 'Caro'], ['Mango', 'Sabrosa Fresca'], ['Orange', 'Laranja Grande']] as [ComponentKey, string][]) {
      const dInp = structuredClone(regimeBest.inputs);
      dInp.purchasing.secondary = { [comp]: sec };
      dInp.sc.components[comp].safetyStockWeeks = 1.5;
      const sc = evalWithSmartSl(dInp, pol, true);
      if (sc.ok && (sc.robust - regimeBest.robust) * 100 > bestDualDelta) { bestDualDelta = (sc.robust - regimeBest.robust) * 100; bestDualName = `${comp}+${sec}@SS1.5`; }
    }
    console.log(`  >>> FINAL ${pol.name}: main=${(regimeBest.main * 100).toFixed(2)}% | ROBUST=${(regimeBest.robust * 100).toFixed(2)}% (cons ${(regimeBest.cons * 100).toFixed(2)}% / s1 ${(regimeBest.slip1 * 100).toFixed(2)}% / s2 ${(regimeBest.slip2 * 100).toFixed(2)}%) | SAVE-1.7=${(regimeBest.saveSlip * 100).toFixed(2)}% | cleanH=${regimeBest.cleanH.toFixed(1)}h | red=[${regimeBest.redWarns.join(',')}]`);
    console.log(`      Synergy check on top: best cat.mgmt=${bestCatName} (${bestCatDelta.toFixed(2)}pt), best dual=${bestDualName} (${bestDualDelta.toFixed(2)}pt)`);
    regimeResults[pol.name] = { best: regimeBest, byArch };
  }
}

console.log('\n=== GLOBAL SEARCH STATS ===');
console.log(`Elapsed: ${((Date.now() - t0Start) / 1000).toFixed(1)}s`);
console.log('Stats:', JSON.stringify(stats, null, 2));

function diffPatch(base: any, cur: any): any {
  if (Array.isArray(cur)) return JSON.stringify(base) === JSON.stringify(cur) ? undefined : cur;
  if (cur && typeof cur === 'object') {
    const out: any = {};
    for (const k of Object.keys(cur)) {
      if (k === 'ciGame' || k === 'reliabilityActual' || k === 'rejectionActual') continue;
      const v = diffPatch(base?.[k], cur[k]);
      if (v !== undefined) out[k] = v;
    }
    return Object.keys(out).length ? out : undefined;
  }
  return base === cur ? undefined : cur;
}

const savedPlans: Record<string, any> = {};
for (const [k, v] of Object.entries(regimeResults)) {
  const patch = diffPatch(BASE, v.best.inputs) ?? {};
  const reApp = apply(patch);
  const reRes = simulate(reApp, d);
  const reRob = (reRes.conservative.roi + slipRoi(reApp, reRes, 0.01) + slipRoi(reApp, reRes, 0.02)) / 3;
  console.log(`\n--- VERIFY PATCH ROUND-TRIP [${k}] ---`);
  console.log(`  Search ROBUST=${(v.best.robust * 100).toFixed(4)}% vs apply(patch) ROBUST=${(reRob * 100).toFixed(4)}%`);
  console.log(report(k, reApp, reRes));
  savedPlans[k] = {
    name: k,
    metrics: {
      main: +(reRes.finance.roi * 100).toFixed(2),
      cons: +(reRes.conservative.roi * 100).toFixed(2),
      slip1: +(slipRoi(reApp, reRes, 0.01) * 100).toFixed(2),
      slip2: +(slipRoi(reApp, reRes, 0.02) * 100).toFixed(2),
      robust: +(reRob * 100).toFixed(2),
      saveSlip: +(saveSlipRoi(reApp, reRes, 0.017) * 100).toFixed(2),
      cleanH: +reRes.ops.mixer.cleanHours.toFixed(2),
    },
    patch,
    byArch: v.byArch,
  };
}

fs.writeFileSync('review/antigravity/r2_data/opt_stage2_results.json', JSON.stringify({ stats, vpSummary, bestPurListing5, bestPurBase5, savedPlans }, null, 2));
console.log('\nSaved Stage 2 v2 global search results to review/antigravity/r2_data/opt_stage2_results.json');
