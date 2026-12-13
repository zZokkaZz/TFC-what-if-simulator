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

function showRows(label: string, file: string, sheet: string, start1: number, end1: number) {
  console.log(`\n=== ${label} (${file} :: ${sheet} R${start1}..R${end1}) ===`);
  const rows = readSheet(file, sheet);
  for (let i = start1 - 1; i < Math.min(rows.length, end1); i++) {
    const r = rows[i];
    if (r && r.some((x) => x !== null && x !== '')) {
      console.log(`  R${i + 1}: ${JSON.stringify(r)}`);
    }
  }
}

showRows('R0_Sales', 'data/TFC_Round0.xlsx', '6_Sales', 1, 25);
showRows('R0_SC', 'data/TFC_Round0.xlsx', '7_Supply Chain', 1, 45);
showRows('R0_SKU', 'data/TFC_Round0.xlsx', '3_Sản phẩm', 1, 15);

showRows('R1_Sales_customer', 'data/TFC_Round1.xlsx', 'R1_Sales_customer', 1, 10);
showRows('R1_Pur_supplier', 'data/TFC_Round1.xlsx', 'R1_Pur_supplier', 1, 12);
showRows('R1_Ops_decisions', 'data/TFC_Round1.xlsx', 'R1_Ops_decisions', 1, 25);
showRows('R1_SC_component', 'data/TFC_Round1.xlsx', 'R1_SC_component', 1, 10);
showRows('R1_SC_product', 'data/TFC_Round1.xlsx', 'R1_SC_product', 1, 10);
showRows('R1_SC_decisions', 'data/TFC_Round1.xlsx', 'R1_SC_decisions', 1, 25);

showRows('R2_Sales_customer', 'data/TFC_Round2.xlsx', 'R2_Sales_customer', 1, 10);
showRows('R2_Pur_supplier', 'data/TFC_Round2.xlsx', 'R2_Pur_supplier', 1, 12);
showRows('R2_Ops_decisions', 'data/TFC_Round2.xlsx', 'R2_Ops_decisions', 1, 25);
showRows('R2_SC_component', 'data/TFC_Round2.xlsx', 'R2_SC_component', 1, 10);
showRows('R2_SC_product', 'data/TFC_Round2.xlsx', 'R2_SC_product', 1, 10);
showRows('R2_SC_decisions', 'data/TFC_Round2.xlsx', 'R2_SC_decisions', 1, 25);

// Official purchasing structure & suppliers
console.log('\n=== OFFICIAL PURCHASING OPTIONS & R1 PATCH DETAILS ===');
console.log('officialD.purchasing keys:', Object.keys(officialD.purchasing));
console.log('officialD.purchasing.market:', JSON.stringify(officialD.purchasing.market, null, 2));

function merge(a: any, b: any): any {
  if (Array.isArray(b) || typeof b !== 'object' || b === null) return b;
  const o = { ...(a ?? {}) };
  for (const k of Object.keys(b)) o[k] = merge(a?.[k], b[k]);
  return o;
}
const PUR_KEYS = ['transport', 'tradeUnit', 'quality', 'deliveryWindow', 'paymentTermWeeks', 'agreedReliability'] as const;
const SALES_KEYS = ['serviceLevelType', 'serviceLevel', 'shelfLife', 'orderDeadline', 'tradeUnit', 'paymentTermWeeks', 'promotionalPressure', 'promotionHorizon'] as const;
function applyPatch(base: Inputs, d: Round0Data, patch: any): Inputs {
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

const offBase = baselineInputs(officialD);
const offPatch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
const offR1Inp = applyPatch(offBase, officialD, offPatch);
const offBaseRes = simulate(offBase, officialD);
const offR1Res = simulate(offR1Inp, officialD);

console.log('\nOfficial R0 vs R1 Suppliers:');
for (const c of offR1Res.purchasing.components) {
  const r0c = offBaseRes.purchasing.components.find((x) => x.key === c.key)!;
  const mkt = officialD.purchasing.market.find((x) => x.component === c.key && x.supplier === c.supplier);
  const scC = offR1Res.sc.components.find((x) => x.key === c.key)!;
  console.log({
    comp: c.key,
    r0Sup: r0c.supplier, r0Agreed: offBase.purchasing.terms[c.key].agreedReliability, r0Rel: r0c.reliability, r0Rej: r0c.rejection,
    r1Sup: c.supplier, r1Agreed: offR1Inp.purchasing.terms[c.key].agreedReliability, r1RelEst: +c.reliability.toFixed(4), r1RejEst: +c.rejection.toFixed(4),
    relBasis: c.reliabilityBasis, freeCap: mkt?.freeCapacity, certified: mkt?.certified,
    r1Lot: scC.lotSizeWeeks, r1SS: scC.safetyStockWeeks, r1Avail: +(scC.availability * 100).toFixed(2)
  });
}

console.log('\nOfficial R1 Products:');
for (const p of offR1Res.sc.products) {
  const p0 = offBaseRes.sc.products.find((x) => x.sku === p.sku)!;
  console.log({
    sku: p.sku, r0Int: p0.intervalDays, r1Int: p.intervalDays, r0SS: p0.safetyStockWeeks, r1SS: p.safetyStockWeeks,
    r0Adh: p0.sheet.planAdherence.value, r1Adh: +((p.sheet.planAdherence.value ?? 0)).toFixed(4),
    r0SlP: p0.slPiecesR0, r1SlP: +p.slPiecesEst.toFixed(4), r1SlPCons: +p.slPiecesEstCons.toFixed(4),
    r0Obs: p0.obsoleteR0, r1Obs: +p.obsoleteEst.toFixed(4), maxAge: +p.maxAgeWeeks.toFixed(2), allowedAge: p.allowedAgeWeeks
  });
}

console.log('\nOfficial R0 Customers (vs model R0):', offBaseRes.sales.customers.map((c) => ({
  c: c.customer, contrCI: c.contractIndex, attCI_R0: c.attainedCiR0, slOL_R0: c.slOrderLinesR0, prom: c.promised, bp: c.penalty
})));
console.log('Official R1 Finance summary:', {
  r0OP: Math.round(offBaseRes.finance.operatingProfit), r1OP: Math.round(offR1Res.finance.operatingProfit),
  r0Inv: Math.round(offBaseRes.finance.investment), r1Inv: Math.round(offR1Res.finance.investment),
  r1BonusTotal: Math.round(offR1Res.sales.penaltyTotal),
  r1ConsOP: Math.round(offR1Res.conservative.operatingProfit),
  r1ConsROI: +(offR1Res.conservative.roi * 100).toFixed(2) + '%'
});

// Check customerShortageExp on trial R0 -> R1 -> R2 directly from Excel Analysis numbers
console.log('\n=== INDEPENDENT CHECK: customerShortageExp & materialSlScale ===');
const anCus = readSheet('data/TFC_Analysis_R-2_R2.xlsx', 'Customer');
const anProd = readSheet('data/TFC_Analysis_R-2_R2.xlsx', 'Product');
// SKU weekly demand weights (pieces) by customer in R0? Recall Dominick's only buys PET SKUs!
// We can use R0 product weekly demand or sales mix from round0.json
console.log('Trial R0 customer demand shares from round0.json:', trialD.sales.contracts.map((c) => ({ c: c.customer, demand: c.demandPerWeek, rev: c.revenuePerWeek })));
// Also print product availability / stockout analysis for C-power vs Mango vs Orange in R0->R1->R2
const r0ProdMap = Object.fromEntries(anProd.slice(1).filter((r) => Number(r[1]) === 0).map((r) => [String(r[0]), r]));
const r1ProdMap = Object.fromEntries(anProd.slice(1).filter((r) => Number(r[1]) === 1).map((r) => [String(r[0]), r]));
const r2ProdMap = Object.fromEntries(anProd.slice(1).filter((r) => Number(r[1]) === 2).map((r) => [String(r[0]), r]));

let totDem = 0, sf0 = 0, sf1 = 0, sf2 = 0, sfOL0 = 0, sfOL1 = 0, sfOL2 = 0;
let totPetDem = 0, sfPet0 = 0, sfPet1 = 0, sfPet2 = 0, sfOlPet0 = 0, sfOlPet1 = 0, sfOlPet2 = 0;
for (const name of Object.keys(r0ProdMap)) {
  const dem = Number(r0ProdMap[name][2]);
  totDem += dem;
  sf0 += dem * (1 - Number(r0ProdMap[name][7]));
  sf1 += dem * (1 - Number(r1ProdMap[name][7]));
  sf2 += dem * (1 - Number(r2ProdMap[name][7]));
  sfOL0 += dem * (1 - Number(r0ProdMap[name][8]));
  sfOL1 += dem * (1 - Number(r1ProdMap[name][8]));
  sfOL2 += dem * (1 - Number(r2ProdMap[name][8]));
  if (name.includes('PET')) {
    totPetDem += dem;
    sfPet0 += dem * (1 - Number(r0ProdMap[name][7]));
    sfPet1 += dem * (1 - Number(r1ProdMap[name][7]));
    sfPet2 += dem * (1 - Number(r2ProdMap[name][7]));
    sfOlPet0 += dem * (1 - Number(r0ProdMap[name][8]));
    sfOlPet1 += dem * (1 - Number(r1ProdMap[name][8]));
    sfOlPet2 += dem * (1 - Number(r2ProdMap[name][8]));
  }
}
console.log('Demand-weighted SKU shortfall (pieces):', { R0: +(sf0/totDem*100).toFixed(3), R1: +(sf1/totDem*100).toFixed(3), R2: +(sf2/totDem*100).toFixed(3) });
console.log('Demand-weighted SKU shortfall (OL):', { R0: +(sfOL0/totDem*100).toFixed(3), R1: +(sfOL1/totDem*100).toFixed(3), R2: +(sfOL2/totDem*100).toFixed(3) });
console.log('PET-only SKU shortfall (pieces, for Dominick\'s):', { R0: +(sfPet0/totPetDem*100).toFixed(3), R1: +(sfPet1/totPetDem*100).toFixed(3), R2: +(sfPet2/totPetDem*100).toFixed(3) });
console.log('PET-only SKU shortfall (OL, for Dominick\'s):', { R0: +(sfOlPet0/totPetDem*100).toFixed(3), R1: +(sfOlPet1/totPetDem*100).toFixed(3), R2: +(sfOlPet2/totPetDem*100).toFixed(3) });

// Customer shortfalls (OL and pieces) from Analysis :: Customer
for (const cust of ['Food & Groceries', 'LAND Market', "Dominick's"]) {
  const c0 = anCus.find((r) => String(r[0]) === cust && Number(r[1]) === 0)!;
  const c1 = anCus.find((r) => String(r[0]) === cust && Number(r[1]) === 1)!;
  const c2 = anCus.find((r) => String(r[0]) === cust && Number(r[1]) === 2)!;
  const skuSf0 = cust === "Dominick's" ? sfOlPet0/totPetDem : sfOL0/totDem;
  const skuSf1 = cust === "Dominick's" ? sfOlPet1/totPetDem : sfOL1/totDem;
  const skuSf2 = cust === "Dominick's" ? sfOlPet2/totPetDem : sfOL2/totDem;
  const cs0 = 1 - Number(c0[4]), cs1 = 1 - Number(c1[4]), cs2 = 1 - Number(c2[4]);
  const exp1 = Math.log(cs1 / cs0) / Math.log(skuSf1 / skuSf0);
  const exp2 = Math.log(cs2 / cs0) / Math.log(skuSf2 / skuSf0);
  console.log(`Customer ${cust} (OL): cs0=${(cs0*100).toFixed(2)}%, cs1=${(cs1*100).toFixed(2)}% (exp=${exp1.toFixed(3)}), cs2=${(cs2*100).toFixed(2)}% (exp=${exp2.toFixed(3)}) | skuSf: ${(skuSf0*100).toFixed(2)}% -> ${(skuSf1*100).toFixed(2)}% -> ${(skuSf2*100).toFixed(2)}%`);
}
