import fs from 'node:fs';
import officialData from '../../../src/data/official/round0.json';
import type { ComponentKey, Round0Data, SkuKey } from '../../../src/data/types';
import type { Inputs, PurchasingTerms, Results } from '../../../src/model/types';
import { simulate } from '../../../src/model/simulate';
import { simulateSales } from '../../../src/model/sales';
import { apply, BASE, OFFICIAL_R2, report, retune, slipRoi, termsFor } from '../../../scripts/eval';
import { crossWarnings } from '../../../src/model/warnings';
import { purCiFromTable } from '../../../src/model/ciLookup';
import { listingTerms } from '../../../src/model/purchasing';

if (!OFFICIAL_R2) throw new Error('Run with OFFICIAL_R2=1');
const d = officialData as unknown as Round0Data;
const baseRes = simulate(BASE, d);

const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const CUSTS = ['Super', 'Convi', 'SAVE'] as const;
const QRANK: Record<string, number> = { Poor: 0, Middle: 1, High: 2 };
const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;

let evals = 0, valids = 0;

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

function waterAdjRoi(r: Results): number {
  const extraWater = 33689 * (r.ops.mixer.cleanHours / baseRes.ops.mixer.cleanHours - 1);
  return (r.finance.operatingProfit - extraWater) / r.finance.investment;
}

function setSupplierExact(inp: Inputs, c: ComponentKey, supplier: string, termPatch: Partial<PurchasingTerms>): void {
  inp.purchasing.suppliers[c] = supplier;
  if (supplier !== BASE.purchasing.suppliers[c]) {
    const fresh = termsFor(c, supplier);
    const next = { ...fresh, ...termPatch };
    retune(next, fresh, {});
    inp.purchasing.terms[c] = next;
  } else {
    const prev = structuredClone(BASE.purchasing.terms[c]);
    const next = { ...prev, ...termPatch };
    retune(next, prev, {});
    inp.purchasing.terms[c] = next;
  }
}

function validZeroExcessPs(inp: Inputs, sku: SkuKey, maxAllowedW?: number): number[] {
  const rTmp = simulate(inp, d);
  const prod = rTmp.ops.production.find((p) => p.sku === sku)!;
  const mx = d.ops.mixers.find((m) => m.name === prod.mixer) ?? d.ops.mixers[0];
  const ss = inp.sc.products[sku].safetyStockWeeks;
  // Cap at P <= 15 (= frozenPeriodWeeks * 5) to avoid sc-frozen-pi warning!
  const maxP = Math.min(15, maxAllowedW !== undefined ? Math.floor((maxAllowedW - Math.min(ss, 1.2) - 0.05) * 5) : 15);
  const out: number[] = [];
  for (let P = 2; P <= Math.max(2, maxP); P++) {
    const bL = (prod.prodLiters * P) / 5;
    const lots = Math.max(1, Math.ceil(bL / mx.maxBatchL - 1e-9));
    const lotL = Math.max(mx.minBatchL, bL / lots);
    if (lots * lotL - bL <= 1e-6) out.push(P);
  }
  return out.length ? out : [Math.min(15, Math.max(2, maxP))];
}

function snapZeroExcess(inp: Inputs, maxAllowedW?: number): void {
  const rTmp = simulate(inp, d);
  for (const p of rTmp.ops.production) {
    const mx = d.ops.mixers.find((m) => m.name === p.mixer) ?? d.ops.mixers[0];
    const ss = inp.sc.products[p.sku].safetyStockWeeks;
    const curP = inp.sc.products[p.sku].productionIntervalDays;
    const maxP = Math.min(15, maxAllowedW !== undefined ? Math.floor((maxAllowedW - Math.min(ss, 1.2) - 0.05) * 5) : 15);
    if (curP <= maxP && p.excessLitersPerBatch <= 1e-6) continue;
    let bestP = Math.max(2, Math.min(curP, maxP)), bestDist = 999;
    for (let P = 2; P <= Math.max(2, maxP); P++) {
      const bL = (p.prodLiters * P) / 5;
      const lots = Math.max(1, Math.ceil(bL / mx.maxBatchL - 1e-9));
      const lotL = Math.max(mx.minBatchL, bL / lots);
      if (lots * lotL - bL <= 1e-6) {
        const dist = Math.abs(P - Math.min(curP, maxP));
        if (dist < bestDist) { bestDist = dist; bestP = P; }
      }
    }
    inp.sc.products[p.sku].productionIntervalDays = bestP;
    if (maxAllowedW !== undefined) {
      const maxSs = Math.max(0.8, r1(maxAllowedW - bestP / 5 - 0.05));
      if (inp.sc.products[p.sku].safetyStockWeeks > maxSs) inp.sc.products[p.sku].safetyStockWeeks = maxSs;
    }
  }
}

interface Policy {
  name: string;
  allowTopSpeed: boolean;
  allowHeavyPromo: boolean;
  allowDeadlineChange: boolean;
  allowTradeUnitChange: boolean;
  allowSwitchSupplier: boolean;
  allowScSlRed: boolean;
  relRefMode: 'listing' | 'base';
  maxRelDrop: number;
  minWhRatio: number;
  maxCleanH: number;
  minSaveMargin: number;
  minOtherMargin: number;
}

interface Scored {
  ok: boolean; robust: number; main: number; cons: number; slip1: number; slip2: number;
  saveSlip: number; waterAdj: number; cleanH: number; reds: string[]; inputs: Inputs; res?: Results;
}

function evaluatePlan(inp: Inputs, pol: Policy, preSim?: Results): Scored {
  evals++;
  const bad: Scored = { ok: false, robust: -9, main: -9, cons: -9, slip1: -9, slip2: -9, saveSlip: -9, waterAdj: -9, cleanH: 0, reds: [], inputs: inp };
  for (const c of COMPS) if (inp.ops.rmInspection[c] !== BASE.ops.rmInspection[c]) return bad;
  if (inp.sc.frozenPeriodWeeks !== BASE.sc.frozenPeriodWeeks || inp.ops.intakeDays > 3) return bad;
  for (const s of SKUS) {
    const p = inp.sc.products[s];
    if (!Number.isInteger(p.productionIntervalDays) || p.productionIntervalDays < 2 || p.productionIntervalDays > 15) return bad;
  }
  for (const c of COMPS) {
    const t = inp.purchasing.terms[c];
    if (QRANK[t.quality] < QRANK[BASE.purchasing.terms[c].quality]) return bad;
    if (!pol.allowSwitchSupplier && inp.purchasing.suppliers[c] !== BASE.purchasing.suppliers[c]) return bad;
    const sup = inp.purchasing.suppliers[c];
    const refRel = pol.relRefMode === 'listing'
      ? listingTerms(d, c, sup).agreedReliability
      : (sup === BASE.purchasing.suppliers[c] ? BASE.purchasing.terms[c].agreedReliability : listingTerms(d, c, sup).agreedReliability);
    if (t.agreedReliability < refRel - pol.maxRelDrop - 1e-9 || t.agreedReliability >= 0.999) return bad;
  }
  if (!pol.allowTopSpeed && inp.ops.bottlingLine === 'TopSpeed 1') return bad;
  for (const cu of CUSTS) {
    const ct = inp.sales.customers[cu];
    if (ct.serviceLevel < 0.80) return bad;
    if (!pol.allowHeavyPromo && ct.promotionalPressure === 'Heavy') return bad;
    if (!pol.allowDeadlineChange && ct.orderDeadline !== BASE.sales.customers[cu].orderDeadline) return bad;
    if (!pol.allowTradeUnitChange && ct.tradeUnit !== BASE.sales.customers[cu].tradeUnit) return bad;
  }
  const r = preSim ?? simulate(inp, d);
  if (r.sales.customers.some((c) => c.ciStale || c.ciBasis === 'estimate') || r.purchasing.components.some((c) => c.ciStale || c.ciBasis === 'estimate')) return bad;
  if (r.ops.mixers.some((m) => m.utilization > 1.0) || r.ops.mixer.excessLitersPerWeek > 1) return bad;
  if (r.ops.lines.some((l) => l.needHours > 168 || l.outsourced > 1.0)) return bad;
  if (r.ops.mixer.cleanHours > pol.maxCleanH + 1e-9) return bad;
  if (inp.ops.rmPalletLocations < pol.minWhRatio * r.ops.rm.avgPallets - 1e-6 || inp.ops.fgPalletLocations < pol.minWhRatio * r.ops.fg.avgPallets - 1e-6) return bad;
  const reds = crossWarnings(d, BASE, inp, r, baseRes).filter((w) => w.severity === 'critical').map((w) => w.id);
  for (const w of reds) {
    if (w === 'sc-age' || w.startsWith('mixer-over') || w.startsWith('avail')) return bad;
    if (w === 'sc-sl' && !pol.allowScSlRed) return bad;
  }
  for (const cu of r.sales.customers) {
    const reqM = cu.customer === 'SAVE' ? pol.minSaveMargin : pol.minOtherMargin;
    if (cu.promised > cu.slOrderLines - reqM + 1e-9) return bad;
  }
  const s1 = slipRoi(inp, r, 0.01), s2 = slipRoi(inp, r, 0.02);
  const robust = (r.conservative.roi + s1 + s2) / 3;
  valids++;
  return { ok: true, robust, main: r.finance.roi, cons: r.conservative.roi, slip1: s1, slip2: s2, saveSlip: saveSlipRoi(inp, r, 0.017), waterAdj: waterAdjRoi(r), cleanH: r.ops.mixer.cleanHours, reds, inputs: inp, res: r };
}

function evalSmart(inp: Inputs, pol: Policy, repair = true): Scored {
  const work = structuredClone(inp);
  let r0 = simulate(work, d);
  if (repair) {
    let ch = false;
    const rmMin = Math.ceil((pol.minWhRatio * r0.ops.rm.avgPallets) / 10) * 10;
    const fgMin = Math.ceil((pol.minWhRatio * r0.ops.fg.avgPallets) / 10) * 10;
    if (work.ops.rmPalletLocations < rmMin && rmMin <= 10000) { work.ops.rmPalletLocations = rmMin; ch = true; }
    if (work.ops.fgPalletLocations < fgMin && fgMin <= 10000) { work.ops.fgPalletLocations = fgMin; ch = true; }
    if (!pol.allowScSlRed) {
      for (const p of r0.sc.products) {
        const bp = baseRes.sc.products.find((x) => x.sku === p.sku)!;
        if (p.slPiecesEst < bp.slPiecesEst - 0.0049) {
          const dec = work.sc.products[p.sku];
          const maxSs = p.allowedAgeWeeks !== null ? r1(Math.max(0.5, p.allowedAgeWeeks - dec.productionIntervalDays / 5 - 0.05)) : 5.0;
          const bump = Math.min(maxSs, r1(dec.safetyStockWeeks + 0.5));
          if (bump > dec.safetyStockWeeks + 0.05) { dec.safetyStockWeeks = bump; ch = true; }
        }
      }
    }
    if (ch) r0 = simulate(work, d);
  }
  if (r0.ops.mixers.some((m) => m.utilization > 1.0) || r0.ops.mixer.excessLitersPerWeek > 1 || r0.ops.lines.some((l) => l.needHours > 168 || l.outsourced > 1.0) || r0.ops.mixer.cleanHours > pol.maxCleanH + 1e-9 || work.ops.rmPalletLocations < pol.minWhRatio * r0.ops.rm.avgPallets - 1e-6 || work.ops.fgPalletLocations < pol.minWhRatio * r0.ops.fg.avgPallets - 1e-6) {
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
    const reqM = cu.customer === 'SAVE' ? pol.minSaveMargin : pol.minOtherMargin;
    const maxSl = Math.min(99, Math.floor((cu.slOrderLines - reqM) * 100 + 1e-6));
    const minSl = Math.max(85, maxSl - 4);
    let bestSl = Math.max(80, maxSl) / 100, bestScore = -1e18;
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

function optimizeWh(inp: Inputs, pol: Policy): Inputs {
  const work = structuredClone(inp);
  const r0 = simulate(work, d);
  for (const [key, avg, peak, opt] of [
    ['rmPalletLocations', r0.ops.rm.avgPallets, r0.ops.rm.peakPallets, r0.ops.rm.costOptimalCapacity],
    ['fgPalletLocations', r0.ops.fg.avgPallets, r0.ops.fg.peakPallets, r0.ops.fg.costOptimalCapacity],
  ] as const) {
    const floor = Math.ceil((pol.minWhRatio * avg) / 10) * 10;
    const cands = new Set<number>([floor, Math.max(floor, opt)]);
    for (let k = 1.15; k <= 1.55; k += 0.05) cands.add(Math.max(floor, Math.ceil((avg * k) / 10) * 10));
    cands.add(Math.max(floor, Math.ceil(peak / 10) * 10));
    let bestV = Math.max(floor, work.ops[key]), bestR = -9;
    for (const v of cands) {
      if (v > 10000) continue;
      work.ops[key] = v;
      const r = simulate(work, d);
      const rob = (r.conservative.roi + slipRoi(work, r, 0.01) + slipRoi(work, r, 0.02)) / 3;
      if (rob > bestR) { bestR = rob; bestV = v; }
    }
    work.ops[key] = bestV;
  }
  for (const [key, list] of [['rmFte', [1, 2, 3]], ['fgFte', [1, 2, 3, 4]]] as const) {
    let bestV = work.ops[key], bestR = -9;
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

// Build Purchasing candidates properly using apply()-identical retune!
interface PurCand { comp: ComponentKey; supplier: string; terms: Partial<PurchasingTerms>; dRob: number; withinListing5: boolean; }
const purPoolList5: Record<ComponentKey, PurCand[]> = { Pack: [], PET: [], Orange: [], Mango: [], 'Vitamin C': [] };
const purPoolBase5: Record<ComponentKey, PurCand[]> = { Pack: [], PET: [], Orange: [], Mango: [], 'Vitamin C': [] };
const bRob = (baseRes.conservative.roi + slipRoi(BASE, baseRes, 0.01) + slipRoi(BASE, baseRes, 0.02)) / 3;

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
    for (const dRel of [-5, -4, -3, -2, -1, 0]) {
      const rv1 = r2(listed.agreedReliability + dRel / 100);
      const rv2 = r2(baseRef + dRel / 100);
      if (rv1 >= 0.70 && rv1 <= 0.99) rels.add(rv1);
      if (rv2 >= 0.70 && rv2 <= 0.99) rels.add(rv2);
    }
    for (const transport of modes) for (const quality of quals) for (const tradeUnit of validTus) for (const deliveryWindow of ['1 day', '2 days', '1 week']) for (const agreedReliability of rels) {
      if (agreedReliability < baseRef - 0.05 - 1e-9) continue;
      const tCheck: PurchasingTerms = { transport, tradeUnit, quality: quality as any, deliveryWindow, paymentTermWeeks: 8, agreedReliability, ciGame: null, reliabilityActual: null, rejectionActual: null };
      if (purCiFromTable(c, m.supplier, tCheck, listed, d) === null) continue;
      const inp = structuredClone(BASE);
      setSupplierExact(inp, c, m.supplier, { transport, tradeUnit, quality: quality as any, deliveryWindow, paymentTermWeeks: 8, agreedReliability });
      const r = simulate(inp, d);
      const pc = r.purchasing.components.find((x) => x.key === c)!;
      if (pc.ciStale || pc.ciBasis === 'estimate') continue;
      const rob = (r.conservative.roi + slipRoi(inp, r, 0.01) + slipRoi(inp, r, 0.02)) / 3;
      cands.push({
        comp: c, supplier: m.supplier,
        terms: { transport, tradeUnit, quality: quality as any, deliveryWindow, paymentTermWeeks: 8, agreedReliability },
        dRob: (rob - bRob) * 100, withinListing5: agreedReliability >= listed.agreedReliability - 0.05 - 1e-9,
      });
    }
  }
  cands.sort((a, b) => b.dRob - a.dRob);
  purPoolBase5[c] = cands.slice(0, 5);
  purPoolList5[c] = cands.filter((x) => x.withinListing5).slice(0, 5);
}

function deepPolish(startSeeds: Inputs[], pol: Policy): Scored {
  const purPool = pol.relRefMode === 'listing' ? purPoolList5 : purPoolBase5;
  let globalBest: Scored = { ok: false, robust: -9, main: -9, cons: -9, slip1: -9, slip2: -9, saveSlip: -9, waterAdj: -9, cleanH: 0, reds: [], inputs: BASE };

  for (const seedInp of startSeeds) {
    const init = structuredClone(seedInp);
    alignForecast(init);
    let best = evalSmart(init, pol, true);
    if (!best.ok) continue;

    const tryMove = (mut: (i: Inputs) => void, doAlign = false) => {
      const cand = structuredClone(best.inputs);
      mut(cand);
      if (doAlign) alignForecast(cand);
      const sc = evalSmart(cand, pol, true);
      if (sc.ok && sc.robust > best.robust + 1e-6) { best = sc; return true; }
      return false;
    };

    for (let rd = 0; rd < 4; rd++) {
      let imp = false;
      const promoCombos: [string, string, string][] = pol.allowHeavyPromo
        ? [['None', 'Heavy', 'Heavy'], ['Light', 'Heavy', 'Heavy'], ['Heavy', 'Heavy', 'Heavy'], ['None', 'Middle', 'Heavy'], ['None', 'Heavy', 'Middle'], ['None', 'Middle', 'Middle']]
        : [['None', 'Middle', 'Middle'], ['None', 'Light', 'Middle'], ['Light', 'Middle', 'Middle'], ['None', 'Middle', 'Light'], ['None', 'Light', 'Light']];
      for (const [pS, pC, pV] of promoCombos) {
        if (tryMove((i) => {
          i.sales.customers.Super.promotionalPressure = pS; i.sales.customers.Super.ciGame = null;
          i.sales.customers.Convi.promotionalPressure = pC; i.sales.customers.Convi.ciGame = null;
          i.sales.customers.SAVE.promotionalPressure = pV; i.sales.customers.SAVE.ciGame = null;
          snapZeroExcess(i);
        }, true)) imp = true;
      }

      for (const sh of [0.68, 0.70, 0.72, 0.74, 0.76]) {
        const allowed = 20 * (1 - sh);
        if (tryMove((i) => {
          for (const cu of CUSTS) { i.sales.customers[cu].shelfLife = sh; i.sales.customers[cu].ciGame = null; }
          for (const s of SKUS) {
            const p = i.sc.products[s];
            if (p.safetyStockWeeks + p.productionIntervalDays / 5 > allowed - 0.05) {
              const targetInt = Math.max(2, Math.min(15, Math.floor((allowed - 0.1 - Math.min(p.safetyStockWeeks, 1.8)) * 5)));
              p.productionIntervalDays = Math.min(p.productionIntervalDays, targetInt);
              const maxSs = Math.max(0.9, r1(allowed - p.productionIntervalDays / 5 - 0.05));
              if (p.safetyStockWeeks > maxSs) p.safetyStockWeeks = maxSs;
            }
          }
          snapZeroExcess(i, allowed);
        })) imp = true;
      }
      if (pol.allowTradeUnitChange) {
        for (const cu of CUSTS) for (const tu of ['Box', 'Pallet layer', 'Pallet']) {
          if (tryMove((i) => { i.sales.customers[cu].tradeUnit = tu; i.sales.customers[cu].ciGame = null; })) imp = true;
        }
      }
      if (pol.allowDeadlineChange) {
        for (const cu of CUSTS) for (const dl of ['12.00', '14.00', '17.00', '20.00']) {
          if (tryMove((i) => { i.sales.customers[cu].orderDeadline = dl; i.sales.customers[cu].ciGame = null; })) imp = true;
        }
      }
      for (const s of SKUS) {
        const sug = best.res!.forecast.products.find((f) => f.sku === s)!.suggestPct;
        for (const fc of [sug, r2(sug + 0.05)]) {
          if (tryMove((i) => { i.sales.forecastPct[s] = fc; })) imp = true;
        }
      }
      for (const pm of ['None', 'Minimal', 'Extensive'] as const) if (tryMove((i) => { i.ops.preventiveMaintenance = pm; })) imp = true;
      for (const b of [true, false]) {
        if (tryMove((i) => { i.ops.smed = b; })) imp = true;
        if (tryMove((i) => { i.ops.increaseSpeed = b; })) imp = true;
        if (tryMove((i) => { i.ops.breakdownTraining = b; })) imp = true;
      }
      for (const s of SKUS) {
        const maxSh = Math.max(...CUSTS.map((cu) => best.inputs.sales.customers[cu].shelfLife));
        const ps = validZeroExcessPs(best.inputs, s, 20 * (1 - maxSh));
        for (const P of ps) if (tryMove((i) => { i.sc.products[s].productionIntervalDays = P; })) imp = true;
        for (const ss of [1.2, 1.5, 1.8, 2.1, 2.4, 2.7, 3.0, 3.3]) if (tryMove((i) => { i.sc.products[s].safetyStockWeeks = ss; })) imp = true;
        const curSs = best.inputs.sc.products[s].safetyStockWeeks;
        for (const dss of [-0.2, -0.1, 0.1, 0.2]) if (tryMove((i) => { i.sc.products[s].safetyStockWeeks = r1(Math.max(0.6, Math.min(6, curSs + dss))); })) imp = true;
      }
      for (const c of COMPS) {
        for (const cand of purPool[c]) {
          if (!pol.allowSwitchSupplier && cand.supplier !== BASE.purchasing.suppliers[c]) continue;
          if (tryMove((i) => { setSupplierExact(i, c, cand.supplier, cand.terms); })) imp = true;
        }
        for (const ss of [1.0, 1.2, 1.5, 1.8, 2.2, 2.6, 3.0, 3.6, 4.2, 4.8]) if (tryMove((i) => { i.sc.components[c].safetyStockWeeks = ss; })) imp = true;
        for (const lot of [0.3, 0.4, 0.5, 0.7, 1.0, 1.5, 2.0, 2.5, 3.0]) if (tryMove((i) => { i.sc.components[c].lotSizeWeeks = lot; })) imp = true;
      }
      const whOpt = optimizeWh(best.inputs, pol);
      const scWh = evalSmart(whOpt, pol, false);
      if (scWh.ok && scWh.robust > best.robust + 1e-6) { best = scWh; imp = true; }
      if (!imp) break;
    }
    if (best.ok && best.robust > globalBest.robust) globalBest = best;
  }
  return globalBest;
}

function buildExactPatch(cur: Inputs): any {
  function diff(b: any, c: any): any {
    if (Array.isArray(c)) return JSON.stringify(b) === JSON.stringify(c) ? undefined : c;
    if (c && typeof c === 'object') {
      const out: any = {};
      for (const k of Object.keys(c)) {
        if (k === 'ciGame' || k === 'reliabilityActual' || k === 'rejectionActual') continue;
        const v = diff(b?.[k], c[k]);
        if (v !== undefined) out[k] = v;
      }
      return Object.keys(out).length ? out : undefined;
    }
    return b === c ? undefined : c;
  }
  const p = diff(BASE, cur) ?? {};
  for (const c of COMPS) {
    if (cur.purchasing.suppliers[c] !== BASE.purchasing.suppliers[c]) {
      p.purchasing = p.purchasing ?? {};
      p.purchasing.terms = p.purchasing.terms ?? {};
      const t = cur.purchasing.terms[c];
      p.purchasing.terms[c] = {
        transport: t.transport, tradeUnit: t.tradeUnit, quality: t.quality,
        deliveryWindow: t.deliveryWindow, paymentTermWeeks: t.paymentTermWeeks, agreedReliability: t.agreedReliability,
      };
    }
  }
  return p;
}

const ARCHS: { pol: Policy; seeds: Inputs[] }[] = [
  {
    pol: {
      name: 'AN_TOAN_ZERO_RED',
      allowTopSpeed: false, allowHeavyPromo: false, allowDeadlineChange: false, allowTradeUnitChange: true,
      allowSwitchSupplier: false, allowScSlRed: false, relRefMode: 'listing', maxRelDrop: 0.05, minWhRatio: 1.20, maxCleanH: 9.5, minSaveMargin: 0.018, minOtherMargin: 0.008,
    },
    seeds: [
      apply({ ops: { bottlingLine: 'Swiss Fill 2', shifts: 4 }, sales: { customers: { Super: { promotionalPressure: 'None', shelfLife: 0.70, tradeUnit: 'Pallet' }, Convi: { promotionalPressure: 'Middle', shelfLife: 0.70, tradeUnit: 'Pallet' }, SAVE: { promotionalPressure: 'Middle', shelfLife: 0.70 } } } }),
      apply({ ops: { bottlingLine: 'Swiss Fill 2', shifts: 4 }, sales: { customers: { Super: { promotionalPressure: 'None', shelfLife: 0.72, tradeUnit: 'Pallet' }, Convi: { promotionalPressure: 'Middle', shelfLife: 0.72, tradeUnit: 'Pallet' }, SAVE: { promotionalPressure: 'Middle', shelfLife: 0.72 } } } }),
    ],
  },
  {
    pol: {
      name: 'CAN_BANG_ZERO_RED',
      allowTopSpeed: false, allowHeavyPromo: true, allowDeadlineChange: false, allowTradeUnitChange: true,
      allowSwitchSupplier: false, allowScSlRed: false, relRefMode: 'listing', maxRelDrop: 0.05, minWhRatio: 1.15, maxCleanH: 10.5, minSaveMargin: 0.015, minOtherMargin: 0.006,
    },
    seeds: [
      apply({ ops: { bottlingLine: 'Swiss Fill 2', shifts: 4 }, sales: { customers: { Super: { promotionalPressure: 'None', shelfLife: 0.70, tradeUnit: 'Pallet' }, Convi: { promotionalPressure: 'Heavy', shelfLife: 0.70, tradeUnit: 'Pallet' }, SAVE: { promotionalPressure: 'Heavy', shelfLife: 0.70 } } } }),
      apply({ ops: { bottlingLine: 'Swiss Fill 2', shifts: 4 }, sales: { customers: { Super: { promotionalPressure: 'None', shelfLife: 0.72, tradeUnit: 'Pallet' }, Convi: { promotionalPressure: 'Heavy', shelfLife: 0.72, tradeUnit: 'Pallet' }, SAVE: { promotionalPressure: 'Heavy', shelfLife: 0.72 } } } }),
    ],
  },
  {
    pol: {
      name: 'TAN_CONG_ZERO_RED_LIST5',
      allowTopSpeed: true, allowHeavyPromo: true, allowDeadlineChange: true, allowTradeUnitChange: true,
      allowSwitchSupplier: true, allowScSlRed: false, relRefMode: 'listing', maxRelDrop: 0.05, minWhRatio: 1.12, maxCleanH: 11.5, minSaveMargin: 0.012, minOtherMargin: 0.004,
    },
    seeds: [
      apply({ ops: { bottlingLine: 'TopSpeed 1', shifts: 4 }, sales: { customers: { Super: { promotionalPressure: 'None', shelfLife: 0.70, tradeUnit: 'Pallet', orderDeadline: '20.00' }, Convi: { promotionalPressure: 'Heavy', shelfLife: 0.70, tradeUnit: 'Pallet', orderDeadline: '12.00' }, SAVE: { promotionalPressure: 'Heavy', shelfLife: 0.70, orderDeadline: '12.00' } } } }),
      apply({ ops: { bottlingLine: 'TopSpeed 1', shifts: 4 }, sales: { customers: { Super: { promotionalPressure: 'None', shelfLife: 0.72, tradeUnit: 'Pallet', orderDeadline: '20.00' }, Convi: { promotionalPressure: 'Heavy', shelfLife: 0.72, tradeUnit: 'Pallet', orderDeadline: '12.00' }, SAVE: { promotionalPressure: 'Heavy', shelfLife: 0.72, orderDeadline: '12.00' } } } }),
    ],
  },
  {
    pol: {
      name: 'TAN_CONG_ZERO_RED_BASE5',
      allowTopSpeed: true, allowHeavyPromo: true, allowDeadlineChange: true, allowTradeUnitChange: true,
      allowSwitchSupplier: true, allowScSlRed: false, relRefMode: 'base', maxRelDrop: 0.05, minWhRatio: 1.10, maxCleanH: 11.5, minSaveMargin: 0.012, minOtherMargin: 0.004,
    },
    seeds: [
      apply({ ops: { bottlingLine: 'TopSpeed 1', shifts: 4 }, sales: { customers: { Super: { promotionalPressure: 'None', shelfLife: 0.70, tradeUnit: 'Pallet', orderDeadline: '20.00' }, Convi: { promotionalPressure: 'Heavy', shelfLife: 0.70, tradeUnit: 'Pallet', orderDeadline: '12.00' }, SAVE: { promotionalPressure: 'Heavy', shelfLife: 0.70, orderDeadline: '12.00' } } } }),
      apply({ ops: { bottlingLine: 'TopSpeed 1', shifts: 4 }, sales: { customers: { Super: { promotionalPressure: 'None', shelfLife: 0.72, tradeUnit: 'Pallet', orderDeadline: '20.00' }, Convi: { promotionalPressure: 'Heavy', shelfLife: 0.72, tradeUnit: 'Pallet', orderDeadline: '12.00' }, SAVE: { promotionalPressure: 'Heavy', shelfLife: 0.72, orderDeadline: '12.00' } } } }),
    ],
  },
];

const t0 = Date.now();
const out: Record<string, any> = {};
for (const a of ARCHS) {
  const best = deepPolish(a.seeds, a.pol);
  const patch = buildExactPatch(best.inputs);
  const reApp = apply(patch);
  const reRes = simulate(reApp, d);
  const reRob = (reRes.conservative.roi + slipRoi(reApp, reRes, 0.01) + slipRoi(reApp, reRes, 0.02)) / 3;
  const reSave = saveSlipRoi(reApp, reRes, 0.017);
  const reWater = waterAdjRoi(reRes);
  console.log(`\n>>> [${a.pol.name}] Search=${(best.robust * 100).toFixed(4)}% vs apply(patch)=${(reRob * 100).toFixed(4)}% | SAVE-1.7=${(reSave * 100).toFixed(2)}% | WaterAdj=${(reWater * 100).toFixed(2)}% | cleanH=${reRes.ops.mixer.cleanHours.toFixed(2)}h`);
  console.log(report(a.pol.name, reApp, reRes));
  out[a.pol.name] = {
    metrics: {
      main: +(reRes.finance.roi * 100).toFixed(2),
      cons: +(reRes.conservative.roi * 100).toFixed(2),
      slip1: +(slipRoi(reApp, reRes, 0.01) * 100).toFixed(2),
      slip2: +(slipRoi(reApp, reRes, 0.02) * 100).toFixed(2),
      robust: +(reRob * 100).toFixed(2),
      saveSlip: +(reSave * 100).toFixed(2),
      waterAdj: +(reWater * 100).toFixed(2),
      cleanH: +reRes.ops.mixer.cleanHours.toFixed(2),
    },
    patch,
  };
}
console.log(`\nDone in ${((Date.now() - t0) / 1000).toFixed(1)}s | evals=${evals} valids=${valids}`);
fs.writeFileSync('review/antigravity/r2_data/opt_stage4_final_cands.json', JSON.stringify({ evals, valids, out }, null, 2));
