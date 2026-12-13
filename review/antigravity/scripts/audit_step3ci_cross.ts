import fs from 'fs';
import path from 'path';
import off from '../../../src/data/official/round0.json';
import r2j from '../../../src/data/official/round2.json';
import r1j from '../../../src/data/official/round1_results.json';
import { simulate } from '../../../src/model/simulate';
import { officialR2StartInputs } from '../../../src/model/officialR2';
import { listingTerms } from '../../../src/model/purchasing';
import { crossWarnings } from '../../../src/model/warnings';
const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const COMPONENTS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
import type { ComponentKey, Round0Data, SkuKey } from '../../../src/data/types';
import type { Inputs } from '../../../src/model/types';

const data = off as unknown as Round0Data;
const start = officialR2StartInputs(data, r2j as any, r1j as any);
const resBase = simulate(start, data);

const fmtPct = (v: number) => (isFinite(v) ? (v >= 0 ? '+' : '') + v.toFixed(1) + '%' : String(v));
const checkPnl = (r: ReturnType<typeof simulate>) => {
  const f = r.finance;
  const gmErr = Math.abs(f.grossMargin - (f.realizedRevenue - f.cogs));
  const opErr = Math.abs(f.operatingProfit - (f.grossMargin - f.indirectCost));
  const roiErr = Math.abs(f.roi - (f.operatingProfit / f.investment));
  const badNums: string[] = [];
  const walk = (o: any, p: string) => {
    if (typeof o === 'number') { if (!Number.isFinite(o)) badNums.push(`${p}=${o}`); }
    else if (Array.isArray(o)) o.forEach((v, i) => walk(v, `${p}[${i}]`));
    else if (o && typeof o === 'object') Object.entries(o).forEach(([k, v]) => walk(v, `${p}.${k}`));
  };
  walk(r, 'res');
  return { gmErr, opErr, roiErr, badNums };
};

// Quick check: MegaChurn 20 with short interval (minBatchL = 15000)
console.log('=== EXTRA 3b CHECK: MegaChurn 20 short interval ===');
{
  const inp = structuredClone(start);
  inp.ops.mixer = 'MegaChurn 20';
  inp.sc.products['Mango 1L'].productionIntervalDays = 3; // 11000 * 3/5 = 6600L < 15000L!
  inp.sc.products['C-power PET'].productionIntervalDays = 3; // 5400 * 3/5 = 3240L < 15000L!
  const r = simulate(inp, data);
  console.log('  MegaChurn 20 (Mango 1L=3d, C-power PET=3d):', r.ops.mixers[0], '| Mango1L prod:', r.ops.production.find(p => p.sku === 'Mango 1L')?.excessLitersPerBatch.toFixed(0), 'L/batch | ROI:', (r.finance.roi * 100).toFixed(2) + '%');
}

// ==================== 3c. CATEGORY MANAGEMENT ====================
console.log('\n==================== 3c. CATEGORY MANAGEMENT ====================');
const allBuyers: Record<SkuKey, string[]> = {
  'Orange 1L': ['Super', 'SAVE'],
  'Mango 1L': ['Super', 'SAVE'],
  'C-power 1L': ['Super', 'SAVE'],
  'Orange PET': ['Super', 'Convi', 'SAVE'],
  'C-power PET': ['Super', 'Convi', 'SAVE'],
  'Mango PET': ['Super', 'Convi', 'SAVE'],
};
const dropSkuKeys = (skus: SkuKey[]) => skus.flatMap((s) => allBuyers[s].map((c) => `${c}|${s}`));

// 3c-1: Single cell drop (Orange 1L x Super, Orange PET x Convi) -> demand, rev, order lines, SL/shelf life, forecast suggest
console.log('\n--- 3c-1. Bỏ 1 ô & kiểm tra cầu, doanh thu, order lines, SL/shelf life, gợi ý forecast ---');
for (const [label, offList, expectedFcPct, skuCheck] of [
  ['Drop Super|Orange 1L', ['Super|Orange 1L'], -20, 'Orange 1L'],
  ['Drop SAVE|Orange 1L', ['SAVE|Orange 1L'], -80, 'Orange 1L'],
  ['Drop Convi|Orange PET', ['Convi|Orange PET'], -60, 'Orange PET'],
  ['Drop Super|Mango 1L', ['Super|Mango 1L'], -20, 'Mango 1L'],
] as [string, string[], number, SkuKey][]) {
  const inp = structuredClone(start);
  inp.sales.catMgmtOff = offList;
  const r = simulate(inp, data);
  const p0 = resBase.ops.production.find((p) => p.sku === skuCheck)!;
  const p1 = r.ops.production.find((p) => p.sku === skuCheck)!;
  const demDropPct = ((p1.demandUnits - p0.demandUnits) / p0.demandUnits) * 100;
  const fcRow = r.forecast.products.find((x) => x.sku === skuCheck)!;
  const custDropped = offList[0].split('|')[0];
  const cu0 = resBase.sales.customers.find((c) => c.customer === custDropped)!;
  const cu1 = r.sales.customers.find((c) => c.customer === custDropped)!;
  console.log(`  ${label.padEnd(23)} | demDrop=${demDropPct.toFixed(1)}% (game ${expectedFcPct}%) | fc.suggestPct=${(fcRow.suggestPct * 100).toFixed(1)}% ratio=${fcRow.ratio.toFixed(3)} | ${custDropped} rev ${Math.round(cu0.revenue)}->${Math.round(cu1.revenue)} (${Math.round(cu1.revenue - cu0.revenue)}) | fgOL ${resBase.ops.fg.orderLinesPerWeek.toFixed(1)}->${r.ops.fg.orderLinesPerWeek.toFixed(1)} | ROI ${(r.finance.roi * 100).toFixed(2)}%`);
  // Check warnings
  const wCat = crossWarnings(data, start, inp, r, resBase).find((w) => w.id === 'r2-catmgmt');
  if (wCat) console.log(`    WARNING r2-catmgmt: roi=${JSON.stringify(wCat.roi)} | detail="${(wCat.detail ?? '').slice(0, 120)}..."`);
}

// Check shelf life / SL only counts remaining buyers!
console.log('\n--- 3c-1b. Kiểm tra shelf life & SL chỉ tính khách còn mua ---');
{
  const inp1 = structuredClone(start);
  inp1.sales.customers.Super.shelfLife = 0.85; // raise Super to 85%, SAVE stays 68%
  const rAll = simulate(inp1, data);
  const inp2 = structuredClone(inp1);
  inp2.sales.catMgmtOff = ['Super|Orange 1L']; // drop Super from Orange 1L -> only SAVE (68%) buys Orange 1L!
  const rDrop = simulate(inp2, data);
  const obsAll = rAll.sc.products.find((p) => p.sku === 'Orange 1L')!.obsoleteEst;
  const obsDrop = rDrop.sc.products.find((p) => p.sku === 'Orange 1L')!.obsoleteEst;
  const obsBase = resBase.sc.products.find((p) => p.sku === 'Orange 1L')!.obsoleteEst;
  console.log(`  Orange 1L obsoleteEst: base(68%/68%)=${(obsBase * 100).toFixed(2)}% | Super 85% buying=${(obsAll * 100).toFixed(2)}% | Super 85% DROPPED=${(obsDrop * 100).toFixed(2)}% (should drop back toward base!)`);
}

// 3c-2: Drop full SKU / drop all SKUs using a component / drop entire customer -> compare vs R2_Sales_catmgmt_thu!
console.log('\n--- 3c-2. Bỏ hẳn 1 SKU / bỏ hết 1 NL / bỏ hẳn 1 khách (so R2_Sales_catmgmt_thu) ---');
const catCases: { label: string; off: string[]; gRun: number; gTot: number; gChgNote?: string }[] = [
  { label: 'Drop Orange 1L', off: dropSkuKeys(['Orange 1L']), gRun: 44.9, gTot: 51.8 },
  { label: 'Drop Mango 1L', off: dropSkuKeys(['Mango 1L']), gRun: 86.7, gTot: 95.0 },
  { label: 'Drop C-power 1L', off: dropSkuKeys(['C-power 1L']), gRun: 75.5, gTot: 83.0 },
  { label: 'Drop Orange PET', off: dropSkuKeys(['Orange PET']), gRun: 72.6, gTot: 79.9 },
  { label: 'Drop C-power PET', off: dropSkuKeys(['C-power PET']), gRun: 88.7, gTot: 97.1 },
  { label: 'Drop Mango PET', off: dropSkuKeys(['Mango PET']), gRun: 85.1, gTot: 93.2 },
  { label: 'Drop 2 slow (M1L+CPET)', off: dropSkuKeys(['Mango 1L', 'C-power PET']), gRun: 84.7, gTot: 92.6 },
  { label: 'Drop all Vit C SKUs', off: dropSkuKeys(['C-power 1L', 'C-power PET']), gRun: 73.5, gTot: 80.5 },
  { label: 'Drop all Mango SKUs', off: dropSkuKeys(['Mango 1L', 'C-power 1L', 'Mango PET']), gRun: 65.9, gTot: 72.1 },
  { label: 'Drop all 1L (no Pack)', off: dropSkuKeys(['Orange 1L', 'Mango 1L', 'C-power 1L']), gRun: 25.7, gTot: 27.9 },
  { label: 'Drop Super (6 SKU)', off: SKUS.map((s) => `Super|${s}`), gRun: 90.7, gTot: 99.5 },
  { label: 'Drop Convi (3 PET)', off: ['Convi|Orange PET', 'Convi|C-power PET', 'Convi|Mango PET'], gRun: 90.7, gTot: 99.5 },
  { label: 'Drop SAVE (6 SKU)', off: SKUS.map((s) => `SAVE|${s}`), gRun: 90.7, gTot: 99.5 },
  { label: 'Drop ALL 15 cells', off: dropSkuKeys([...SKUS]), gRun: 0, gTot: 0 },
];

for (const tc of catCases) {
  const inp = structuredClone(start);
  inp.sales.catMgmtOff = tc.off;
  const r = simulate(inp, data);
  const chk = checkPnl(r);
  const L = r.ops.line;
  const mTot = L.run + L.changeover;
  const dRun = tc.gRun > 0 ? ((L.run - tc.gRun) / tc.gRun) * 100 : 0;
  const dTot = tc.gTot > 0 ? ((mTot - tc.gTot) / tc.gTot) * 100 : 0;
  console.log(`  ${tc.label.padEnd(23)} | Run g=${tc.gRun.toFixed(1)} m=${L.run.toFixed(1)} (${fmtPct(dRun)}) | Run+Chg g=${tc.gTot.toFixed(1)} m=${mTot.toFixed(1)} (${fmtPct(dTot)}) | Chg=${L.changeover.toFixed(1)}h | ROI=${(r.finance.roi * 100).toFixed(2)}% | badNums=${chk.badNums.length}`);
  if (chk.badNums.length) console.log(`    BAD NUMBERS (${chk.badNums.length}):`, chk.badNums.slice(0, 8).join(', '));
  if (tc.label.includes('Vit C') || tc.label.includes('Mango SKUs') || tc.label.includes('all 1L')) {
    const deadKey: ComponentKey = tc.label.includes('Vit C') ? 'Vitamin C' : tc.label.includes('Mango') ? 'Mango' : 'Pack';
    const flow = r.ops.components.find((c) => c.key === deadKey)!;
    const scC = r.sc.components.find((c) => c.key === deadKey)!;
    const purC = r.purchasing.components.find((c) => c.key === deadKey)!;
    console.log(`    DEAD COMP ${deadKey}: flow=${JSON.stringify({ use: +flow.usagePerWeek.toFixed(1), ord: Math.round(flow.orderUnits), avgStock: Math.round(flow.avgStockUnits), deliv: +flow.deliveriesPerRound.toFixed(2) })} | sc.stockWeeks=${scC.sheet.stockWeeks.value} stockVal=${Math.round(scC.sheet.stockValue.value)} | pur.purchased=${Math.round(purC.amountPurchased)} val=${Math.round(purC.purchaseValue)} tr=${Math.round(purC.transportCost)}`);
  }
  if (tc.label.includes('Drop Convi')) {
    const cu = r.sales.customers.find((c) => c.customer === 'Convi')!;
    console.log(`    DEAD CUST Convi: demand=${cu.demand} contracted=${cu.contracted} rev=${cu.revenue} pen=${cu.penalty} slOutbound=${r.sales.slOutbound?.toFixed(4)} (base ${resBase.sales.slOutbound?.toFixed(4)})`);
  }
}

// ==================== 3d. DUAL SOURCING ====================
console.log('\n==================== 3d. DUAL SOURCING ====================');
// Check €40k/yr × 0.5 = €20k/round fee even when orders = 0, Caro (5d) vs Pop C (45d) at Vit C SS = 0.5w vs 4.4w
for (const [label, ss, secSup, comp] of [
  ['VitC SS=4.4 (hiện tại), không NCC phụ', 4.4, undefined, 'Vitamin C'],
  ['VitC SS=4.4 + Caro (5d, nhanh)', 4.4, 'Caro', 'Vitamin C'],
  ['VitC SS=4.4 + Pop C (45d, chậm)', 4.4, 'Pop C', 'Vitamin C'],
  ['VitC SS=0.5 (thấp), không NCC phụ', 0.5, undefined, 'Vitamin C'],
  ['VitC SS=0.5 + Caro (5d, nhanh)', 0.5, 'Caro', 'Vitamin C'],
  ['VitC SS=0.5 + Pop C (45d, chậm)', 0.5, 'Pop C', 'Vitamin C'],
  ['VitC SS=8.0 (0 đơn phụ) + Caro', 8.0, 'Caro', 'Vitamin C'],
  ['Orange SS=0.5, không NCC phụ', 0.5, undefined, 'Orange'],
  ['Orange SS=0.5 + Laranja Grande', 0.5, 'Laranja Grande', 'Orange'],
  ['Mango SS=0.5, không NCC phụ', 0.5, undefined, 'Mango'],
  ['Mango SS=0.5 + Sabrosa Fresca (10d)', 0.5, 'Sabrosa Fresca', 'Mango'],
] as [string, number, string | undefined, ComponentKey][]) {
  const inp = structuredClone(start);
  inp.sc.components[comp].safetyStockWeeks = ss;
  if (secSup) inp.purchasing.secondary = { [comp]: secSup };
  const r = simulate(inp, data);
  const avail = r.ops.scLink.componentAvailability[comp];
  const avail1 = r.ops.scLink.availabilitySingle[comp];
  const risk = r.ops.scLink.risk[comp];
  const pc = r.purchasing.components.find((c) => c.key === comp)!;
  const dualFeeRow = r.finance.rows.find((x) => x.id === 'c-dual');
  const wDual = crossWarnings(data, start, inp, r, resBase).find((w) => w.id === 'r2-dual');
  const skuRef: SkuKey = comp === 'Vitamin C' ? 'C-power 1L' : comp === 'Mango' ? 'Mango 1L' : 'Orange 1L';
  const adh = r.ops.production.find((p) => p.sku === skuRef)!.adherence;
  const sl = r.sc.products.find((p) => p.sku === skuRef)!.sheet.slOrderLines.value;
  console.log(`  ${label.padEnd(38)} | avail=${(avail * 100).toFixed(2)}% (1NCC=${avail1 !== undefined ? (avail1 * 100).toFixed(2) + '%' : '-'}) | adh=${(adh * 100).toFixed(1)}% SL=${(sl * 100).toFixed(1)}% | pen=${Math.round(r.sales.penaltyTotal)} | secOrd=${risk.dual?.ordersPerRound.toFixed(2) ?? '-'} share=${pc.secondary ? (pc.secondary.share * 100).toFixed(1) + '%' : 'null'} secGoods=${Math.round(pc.secondary?.goodsValue ?? 0)} secTr=${Math.round(pc.secondary?.transportCost ?? 0)} priTr=${Math.round(pc.transportCost - (pc.secondary?.transportCost ?? 0))} | dualFee=${Math.round(dualFeeRow?.value ?? 0)} | warnDual=${!!wDual} | ROI=${(r.finance.roi * 100).toFixed(2)}%`);
}

// Check Dual Sourcing transport & inbound order lines & payables & edge cases!
console.log('\n--- 3d-2. Dual sourcing: trường hợp biên (sec=pri, đổi pri=sec, Pack/PET, 0 orders) ---');
{
  // Edge 1: secondary = primary (C Plus Plus)
  const inp1 = structuredClone(start);
  inp1.purchasing.secondary = { 'Vitamin C': 'C Plus Plus' };
  const r1 = simulate(inp1, data);
  console.log('  Edge 1 (sec === pri: C Plus Plus): dualFee=', r1.purchasing.dualSourcingFee, 'pc.secondary=', r1.purchasing.components.find(c => c.key === 'Vitamin C')!.secondary, 'ROI=', (r1.finance.roi * 100).toFixed(2) + '%');

  // Edge 2: secondary on Pack / PET (game forbids!)
  const inp2 = structuredClone(start);
  inp2.purchasing.secondary = { Pack: 'AA Packs', PET: 'Pété' };
  const r2 = simulate(inp2, data);
  console.log('  Edge 2 (sec on Pack & PET — forbidden in game): dualFee=', r2.purchasing.dualSourcingFee, 'Pack.sec=', r2.purchasing.components.find(c => c.key === 'Pack')!.secondary, 'PET.sec=', r2.purchasing.components.find(c => c.key === 'PET')!.secondary, 'ROI=', (r2.finance.roi * 100).toFixed(2) + '%');

  // Edge 3: primary transport cost vs share when secondary buys significant volume!
  const inp3a = structuredClone(start); inp3a.sc.components['Vitamin C'].safetyStockWeeks = 0.2;
  const r3a = simulate(inp3a, data);
  const inp3b = structuredClone(inp3a); inp3b.purchasing.secondary = { 'Vitamin C': 'Caro' };
  const r3b = simulate(inp3b, data);
  const pc3a = r3a.purchasing.components.find((c) => c.key === 'Vitamin C')!;
  const pc3b = r3b.purchasing.components.find((c) => c.key === 'Vitamin C')!;
  console.log('  Edge 3 (VitC SS=0.2, primary vs +Caro):');
  console.log(`    No sec:  goods=${Math.round(pc3a.goodsValue)} tr=${Math.round(pc3a.transportCost)} pv=${Math.round(pc3a.purchaseValue)} deliv=${pc3a.deliveriesPerRound.toFixed(1)} payables=${Math.round(pc3a.payables)} rmLines=${r3a.ops.rm.orderLinesPerWeek.toFixed(2)}`);
  console.log(`    +Caro:   goods=${Math.round(pc3b.goodsValue)} tr=${Math.round(pc3b.transportCost)} (secTr=${Math.round(pc3b.secondary?.transportCost ?? 0)}) pv=${Math.round(pc3b.purchaseValue)} deliv=${pc3b.deliveriesPerRound.toFixed(1)} (secOrd=${pc3b.secondary?.ordersPerRound.toFixed(1)}) payables=${Math.round(pc3b.payables)} rmLines=${r3b.ops.rm.orderLinesPerWeek.toFixed(2)} share=${((pc3b.secondary?.share ?? 0) * 100).toFixed(1)}%`);

  // Edge 4: Dual source order size when Forecast is +50% (game rule: each secondary order = 1 week FORECAST!)
  const inp4a = structuredClone(start);
  inp4a.sc.components['Vitamin C'].safetyStockWeeks = 0.5;
  inp4a.purchasing.secondary = { 'Vitamin C': 'Caro' };
  const r4a = simulate(inp4a, data);
  const inp4b = structuredClone(inp4a);
  inp4b.sales.forecastPct['C-power 1L'] = 0.5;
  inp4b.sales.forecastPct['C-power PET'] = 0.5;
  const r4b = simulate(inp4b, data);
  const s4a = r4a.purchasing.components.find((c) => c.key === 'Vitamin C')!.secondary;
  const s4b = r4b.purchasing.components.find((c) => c.key === 'Vitamin C')!.secondary;
  console.log('  Edge 4 (Forecast +50% on VitC SKUs — does dual order size = 1 wk forecast?):');
  console.log(`    fc=0%:   orders=${s4a?.ordersPerRound.toFixed(2)} units=${Math.round(s4a?.units ?? 0)} units/order=${s4a ? Math.round(s4a.units / s4a.ordersPerRound) : 0}`);
  console.log(`    fc=+50%: orders=${s4b?.ordersPerRound.toFixed(2)} units=${Math.round(s4b?.units ?? 0)} units/order=${s4b ? Math.round(s4b.units / s4b.ordersPerRound) : 0}`);
}

// ==================== 3e. FORECASTING ====================
console.log('\n==================== 3e. FORECASTING ====================');
for (const pctVal of [-0.20, -0.10, -0.05, 0, 0.05, 0.10, 0.20, 0.50, -0.50, -1.0]) {
  const inp = structuredClone(start);
  for (const s of SKUS) inp.sales.forecastPct[s] = pctVal;
  const r = simulate(inp, data);
  const chk = checkPnl(r);
  const fgStock = r.sc.products.reduce((s, p) => s + p.sheet.stockValue.value, 0);
  const rmStock = r.sc.components.reduce((s, c) => s + c.sheet.stockValue.value, 0);
  const avgObs = r.sc.products.reduce((s, p) => s + p.obsoleteEst, 0) / 6;
  console.log(`  All 6 SKU fc=${(pctVal * 100 >= 0 ? '+' : '') + (pctVal * 100).toFixed(0).padStart(3)}% | run=${r.ops.line.run.toFixed(1)}h | fgStock=${Math.round(fgStock)} rmStock=${Math.round(rmStock)} | avgObs=${(avgObs * 100).toFixed(2)}% | slOut=${((r.sales.slOutbound ?? 0) * 100).toFixed(2)}% | pen=${Math.round(r.sales.penaltyTotal)} | ROI=${(r.finance.roi * 100).toFixed(2)}% | bad=${chk.badNums.length}`);
}

// ==================== 3f. PROMOTIONAL PRESSURE ====================
console.log('\n==================== 3f. PROMOTIONAL PRESSURE ====================');
for (const level of ['None', 'Light', 'Middle', 'Heavy']) {
  const inp = structuredClone(start);
  for (const c of ['Super', 'Convi', 'SAVE']) inp.sales.customers[c].promotionalPressure = level;
  const r = simulate(inp, data);
  const superC = r.sales.customers.find((c) => c.customer === 'Super')!;
  const conviC = r.sales.customers.find((c) => c.customer === 'Convi')!;
  const saveC = r.sales.customers.find((c) => c.customer === 'SAVE')!;
  const demRatioS = (superC.demand / resBase.sales.customers[0].demand - 1) * 100;
  const demRatioC = (conviC.demand / resBase.sales.customers[1].demand - 1) * 100;
  const demRatioV = (saveC.demand / resBase.sales.customers[2].demand - 1) * 100;
  const fcNote = r.forecast.products.map((x) => `${x.sku}:ratio=${x.ratio.toFixed(3)}(sug ${(x.suggestPct * 100).toFixed(0)}%)`).join(' ');
  console.log(`  Promo=${level.padEnd(6)} | CI: S=${superC.contractIndex.toFixed(4)} C=${conviC.contractIndex.toFixed(4)} V=${saveC.contractIndex.toFixed(4)} | Δdem vs Light: S=${fmtPct(demRatioS)} C=${fmtPct(demRatioC)} V=${fmtPct(demRatioV)} | Rev=${Math.round(r.finance.realizedRevenue)} | ROI=${(r.finance.roi * 100).toFixed(2)}%`);
  if (level === 'Heavy') {
    console.log('    Heavy forecast bias (when forecast left at 0%):', fcNote);
    // Check slowmover ×2 vs fastmover per customer
    for (const s of SKUS) {
      const p0 = resBase.ops.production.find((p) => p.sku === s)!.demandUnits;
      const p1 = r.ops.production.find((p) => p.sku === s)!.demandUnits;
      console.log(`      SKU ${s.padEnd(12)}: ${Math.round(p0)} -> ${Math.round(p1)} (${fmtPct((p1 / p0 - 1) * 100)})`);
    }
  }
}

// ==================== 3g. R2 SUPPLIER LISTING CHANGES (Laranja Grande, Dose) ====================
console.log('\n==================== 3g. R2 SUPPLIER LISTING CHANGES ====================');
for (const [comp, sup] of [['Orange', 'Laranja Grande'], ['Vitamin C', 'Dose']] as [ComponentKey, string][]) {
  const inp = structuredClone(start);
  inp.purchasing.suppliers[comp] = sup;
  inp.purchasing.terms[comp] = listingTerms(data, comp, sup);
  const r = simulate(inp, data);
  const pc = r.purchasing.components.find((c) => c.key === comp)!;
  console.log(`  Switch ${comp} -> ${sup}: terms=${JSON.stringify({ q: pc.quality, tu: pc.tradeUnit, pay: pc.paymentTermWeeks, rel: pc.agreedReliability, win: pc.deliveryWindow, lt: pc.leadTimeDays })} | CI=${pc.contractIndex.toFixed(4)} (${pc.ciBasis}) | tr=${Math.round(pc.transportCost)} tankYard=${Math.round(r.ops.tankYard.cost)} | ROI=${(r.finance.roi * 100).toFixed(2)}%`);
}

// ==================== 3h. SHORTAGE RULE ====================
console.log('\n==================== 3h. SHORTAGE RULE ====================');
for (const rule of ['Proportional', 'First come, first served', 'Customer priority']) {
  const inp = structuredClone(start);
  inp.sales.shortageRule = rule;
  inp.sales.customerPriority = ['SAVE', 'Convi', 'Super'];
  inp.ops.shifts = 2; // trigger real shortage to confirm whether rule changes anything
  const r = simulate(inp, data);
  console.log(`  Rule=${rule.padEnd(25)} (at 2ca shortage) | SL: ${r.sales.customers.map((c) => `${c.customer}=${(c.slMeasured * 100).toFixed(2)}%`).join(', ')} | ROI=${(r.finance.roi * 100).toFixed(2)}%`);
}

// ==================== 3i. CROSS-FEATURE COMBINATIONS (>= 6) ====================
console.log('\n==================== 3i. 7 CROSS-FEATURE COMBINATIONS ====================');
const combos: { name: string; build: () => Inputs }[] = [
  {
    name: 'Combo 1: 2 lines (1L SF1 2ca + PET MF1 2ca) + drop Mango 1L + fc -20% M1L',
    build: () => {
      const i = structuredClone(start);
      i.ops.shifts = 2;
      i.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 2, smed: false, increaseSpeed: true }];
      i.ops.skuLine = { 'Orange 1L': 'Swiss Fill 1', 'Mango 1L': 'Swiss Fill 1', 'C-power 1L': 'Swiss Fill 1', 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' };
      i.sales.catMgmtOff = ['Super|Mango 1L', 'SAVE|Mango 1L'];
      i.sales.forecastPct['Mango 1L'] = -0.2;
      return i;
    },
  },
  {
    name: 'Combo 2: Dual sourcing VitC (Caro) + Orange (Laranja) + lower SS NL to 1.0w',
    build: () => {
      const i = structuredClone(start);
      i.purchasing.secondary = { 'Vitamin C': 'Caro', Orange: 'Laranja Grande' };
      i.sc.components['Vitamin C'].safetyStockWeeks = 1.0;
      i.sc.components.Orange.safetyStockWeeks = 1.0;
      return i;
    },
  },
  {
    name: 'Combo 3: Promo Heavy (all 3) + forecast 0% (unadjusted) + 1 line 3 shifts',
    build: () => {
      const i = structuredClone(start);
      for (const c of ['Super', 'Convi', 'SAVE']) i.sales.customers[c].promotionalPressure = 'Heavy';
      i.ops.shifts = 3;
      return i;
    },
  },
  {
    name: 'Combo 4: Drop ALL PET SKUs + keep dedicated PET line (MultiFlex 1 2ca)',
    build: () => {
      const i = structuredClone(start);
      i.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 2, smed: true, increaseSpeed: false }];
      i.ops.skuLine = { 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' };
      i.sales.catMgmtOff = dropSkuKeys(['Orange PET', 'C-power PET', 'Mango PET']);
      return i;
    },
  },
  {
    name: 'Combo 5: Drop ALL Vit C SKUs + Dual sourcing Vit C (Caro) still ON',
    build: () => {
      const i = structuredClone(start);
      i.sales.catMgmtOff = dropSkuKeys(['C-power 1L', 'C-power PET']);
      i.purchasing.secondary = { 'Vitamin C': 'Caro' };
      return i;
    },
  },
  {
    name: 'Combo 6: 3 lines + 3 mixers + Promo Heavy + Forecast +10% + Drop Convi|Mango PET + Dual Mango (Sabrosa)',
    build: () => {
      const i = structuredClone(start);
      i.ops.bottlingLine = 'Swiss Fill 2'; i.ops.shifts = 2;
      i.ops.extraLines = [
        { name: 'TopSpeed 1', shifts: 2, smed: true, increaseSpeed: true },
        { name: 'MultiFlex 1', shifts: 1, smed: false, increaseSpeed: false },
      ];
      i.ops.extraMixers = ['MegaChurn 20', 'FMM 4000'];
      i.ops.skuLine = { 'Orange 1L': 'TopSpeed 1', 'C-power 1L': 'Swiss Fill 2', 'Mango 1L': 'MultiFlex 1', 'Orange PET': 'Swiss Fill 2', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' };
      i.ops.skuMixer = { 'Orange 1L': 'MegaChurn 20', 'Orange PET': 'MegaChurn 20', 'C-power 1L': 'Fruitmix MQ', 'Mango 1L': 'FMM 4000', 'C-power PET': 'FMM 4000', 'Mango PET': 'FMM 4000' };
      for (const c of ['Super', 'Convi', 'SAVE']) i.sales.customers[c].promotionalPressure = 'Heavy';
      for (const s of SKUS) i.sales.forecastPct[s] = 0.10;
      i.sales.catMgmtOff = ['Convi|Mango PET'];
      i.purchasing.secondary = { Mango: 'Sabrosa Fresca' };
      i.sc.components.Mango.safetyStockWeeks = 1.0;
      return i;
    },
  },
  {
    name: 'Combo 7: Drop Super|Orange 1L (forecast unadjusted vs adjusted -20%)',
    build: () => {
      const i = structuredClone(start);
      i.sales.catMgmtOff = ['Super|Orange 1L'];
      i.sales.forecastPct['Orange 1L'] = -0.20;
      return i;
    },
  },
];

for (const cb of combos) {
  const inp = cb.build();
  const r = simulate(inp, data);
  const chk = checkPnl(r);
  const warns = crossWarnings(data, start, inp, r, resBase);
  console.log(`\n  [${cb.name}]`);
  console.log(`    ROI=${(r.finance.roi * 100).toFixed(2)}% | OP=${Math.round(r.finance.operatingProfit)} | Inv=${Math.round(r.finance.investment)} | P&L errs(gm/op/roi)=${chk.gmErr.toFixed(4)}/${chk.opErr.toFixed(4)}/${chk.roiErr.toFixed(8)} | badNums=${chk.badNums.length}`);
  if (chk.badNums.length) console.log(`    BAD NUMS:`, chk.badNums.slice(0, 10).join(', '));
  console.log(`    Warnings (${warns.length}):`, warns.map((w) => `${w.id}[${w.severity}]: ${w.title} (roi=${w.roi.map((x) => `${x.label}:${x.delta === null ? 'null' : Math.round(x.delta)}`).join(',')})`).join(' ; '));
}
