import { createRequire } from 'node:module';
const XLSX = createRequire(import.meta.url)('xlsx');
import { readFileSync } from 'node:fs';
import { apply, OFFICIAL } from '../../scripts/eval';
import officialJson from '../../src/data/official/round0.json';
import type { Round0Data } from '../../src/data/types';
import { simulate, baselineInputs } from '../../src/model/simulate';
import { simulateSales } from '../../src/model/sales';
import { salesSlCurve } from '../../src/model/ciLookup';
import { COEFFS } from '../../src/model/assumptions';

if (!OFFICIAL) throw new Error('Run with OFFICIAL=1');
const data = officialJson as unknown as Round0Data;
const patchRaw = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'));
const patchObj = (Array.isArray(patchRaw) ? patchRaw[0] : patchRaw).patch ?? patchRaw;
const r1Inputs = apply(patchObj);
const r0Inputs = baselineInputs(data);
const r0Res = simulate(r0Inputs, data);
const r1Res = simulate(r1Inputs, data);

// Read Excel ROI sheet
const wb = XLSX.readFile('notes/team_excel/TFC_Model_R0_-_R1.xlsx');
const roiSheet = wb.Sheets['ROI'];
const salesSheet = wb.Sheets['Sales'];
const purSheet = wb.Sheets['Purchasing'];
const scSheet = wb.Sheets['SupplyChain'];
const opsSheet = wb.Sheets['Operations'];

const cell = (ws: XLSX.WorkSheet, addr: string) => ws[addr]?.v;
const num = (ws: XLSX.WorkSheet, addr: string) => Number(ws[addr]?.v ?? 0);

console.log('=== 1. VERIFY EXCEL INPUTS MATCH PATCH ===');
console.log('Excel Sales SL/Shelf/PT:', {
  Super: [num(salesSheet,'B5'), num(salesSheet,'B6'), num(salesSheet,'B9')],
  Convi: [num(salesSheet,'C5'), num(salesSheet,'C6'), num(salesSheet,'C9')],
  SAVE:  [num(salesSheet,'D5'), num(salesSheet,'D6'), num(salesSheet,'D9')],
});
console.log('Excel Purchasing:', {
  sup: [cell(purSheet,'B5'), cell(purSheet,'C5'), cell(purSheet,'D5'), cell(purSheet,'E5'), cell(purSheet,'F5')],
  rel: [num(purSheet,'B12'), num(purSheet,'C12'), num(purSheet,'D12'), num(purSheet,'E12'), num(purSheet,'F12')],
});
console.log('Excel SC:', {
  rmSS: [num(scSheet,'B5'), num(scSheet,'B6'), num(scSheet,'B7'), num(scSheet,'B8'), num(scSheet,'B9')],
  rmLot: [num(scSheet,'C5'), num(scSheet,'C6'), num(scSheet,'C7'), num(scSheet,'C8'), num(scSheet,'C9')],
  fgInt: [num(scSheet,'B13'), num(scSheet,'B14'), num(scSheet,'B15'), num(scSheet,'B16'), num(scSheet,'B17'), num(scSheet,'B18')],
  fgSS: [num(scSheet,'C13'), num(scSheet,'C14'), num(scSheet,'C15'), num(scSheet,'C16'), num(scSheet,'C17'), num(scSheet,'C18')],
});
console.log('Excel Ops:', {
  rmLoc: num(opsSheet,'B6'), rmFte: num(opsSheet,'B7'), intake: num(opsSheet,'B8'),
  pm: cell(opsSheet,'B15'), train: cell(opsSheet,'B16'), shifts: num(opsSheet,'B18'),
  smed: cell(opsSheet,'B19'), speed: cell(opsSheet,'B20'), fgLoc: num(opsSheet,'B21'), fgFte: num(opsSheet,'B22'),
});

// Map Finance rows
const findWeb = (re: RegExp) => r1Res.finance.rows.find(r => re.test(r.label))?.value ?? 0;
const findR0 = (re: RegExp) => data.finance.lines.find(l => re.test(l.label))?.value ?? 0;

const lineMap: Array<{ label: string; excelRow: number; webVal: number; r0Val: number }> = [
  { label: 'Contracted sales – Super', excelRow: 15, webVal: findWeb(/Contracted sales.*Super/i), r0Val: findR0(/Contracted sales.*Super/i) },
  { label: 'Contracted sales – Convi', excelRow: 16, webVal: findWeb(/Contracted sales.*Convi/i), r0Val: findR0(/Contracted sales.*Convi/i) },
  { label: 'Contracted sales – SAVE', excelRow: 17, webVal: findWeb(/Contracted sales.*SAVE/i), r0Val: findR0(/Contracted sales.*SAVE/i) },
  { label: 'Penalty SL – Super', excelRow: 18, webVal: findWeb(/Penalty.*Super/i), r0Val: findR0(/Penalty.*Super/i) },
  { label: 'Penalty SL – Convi', excelRow: 19, webVal: findWeb(/Penalty.*Convi/i), r0Val: findR0(/Penalty.*Convi/i) },
  { label: 'Penalty SL – SAVE', excelRow: 20, webVal: findWeb(/Penalty.*SAVE/i), r0Val: findR0(/Penalty.*SAVE/i) },
  { label: 'Purchase – Pack 1L (Tight)', excelRow: 23, webVal: findWeb(/\(Pack\)/i), r0Val: findR0(/\(Pack\)/i) },
  { label: 'Purchase – PET (Transparant vs L\'astique)', excelRow: 24, webVal: findWeb(/\(PET\)/i), r0Val: findR0(/\(PET\)/i) },
  { label: 'Purchase – Orange (Squeeze vs Laranja)', excelRow: 25, webVal: findWeb(/\(Orange\)/i), r0Val: findR0(/\(Orange\)/i) },
  { label: 'Purchase – Mango (Bio Mango)', excelRow: 26, webVal: findWeb(/\(Mango\)/i), r0Val: findR0(/\(Mango\)/i) },
  { label: 'Purchase – Vitamin C (C Plus Plus vs Dose)', excelRow: 27, webVal: findWeb(/\(Vitamin C\)/i), r0Val: findR0(/\(Vitamin C\)/i) },
  { label: 'Bottling line fixed costs', excelRow: 29, webVal: findWeb(/^Bottling line fixed/i), r0Val: findR0(/^Bottling line fixed/i) },
  { label: 'Permanent employees (bottling)', excelRow: 30, webVal: findWeb(/^Permanent employees \(bottling\)/i), r0Val: findR0(/^Permanent employees \(bottling\)/i) },
  { label: 'Flexible manpower (bottling)', excelRow: 31, webVal: findWeb(/^Flexible manpower \(bottling\)/i), r0Val: findR0(/^Flexible manpower \(bottling\)/i) },
  { label: 'Outsourcing (bottling)', excelRow: 32, webVal: findWeb(/^Outsourcing \(bottling\)/i), r0Val: findR0(/^Outsourcing \(bottling\)/i) },
  { label: 'Mixer fixed costs', excelRow: 33, webVal: findWeb(/^Mixer fixed/i), r0Val: findR0(/^Mixer fixed/i) },
  { label: 'Mixer variable costs', excelRow: 34, webVal: findWeb(/^Mixer variable/i), r0Val: findR0(/^Mixer variable/i) },
  { label: 'Energy', excelRow: 39, webVal: findWeb(/^Energy$/i), r0Val: findR0(/^Energy$/i) },
  { label: 'Water', excelRow: 40, webVal: findWeb(/^Water$/i), r0Val: findR0(/^Water$/i) },
  { label: 'Other overhead', excelRow: 41, webVal: findWeb(/^Other$/i), r0Val: findR0(/^Other$/i) },
  { label: 'Interest on components', excelRow: 42, webVal: findWeb(/^Interest on components/i), r0Val: findR0(/^Interest on components/i) },
  { label: 'Interest on products', excelRow: 43, webVal: findWeb(/^Interest on products/i), r0Val: findR0(/^Interest on products/i) },
  { label: 'Pallet locations RM', excelRow: 44, webVal: findWeb(/^Pallet locations raw/i), r0Val: findR0(/^Pallet locations raw/i) },
  { label: 'Overflow RM', excelRow: 45, webVal: findWeb(/^Overflow raw/i), r0Val: findR0(/^Overflow raw/i) },
  { label: 'Pallet locations FG', excelRow: 46, webVal: findWeb(/^Pallet locations finished/i), r0Val: findR0(/^Pallet locations finished/i) },
  { label: 'Overflow FG', excelRow: 47, webVal: findWeb(/^Overflow finished/i), r0Val: findR0(/^Overflow finished/i) },
  { label: 'Outsourcing tank yard', excelRow: 48, webVal: findWeb(/tank yard/i), r0Val: findR0(/tank yard/i) },
  { label: 'Costs of scrap', excelRow: 49, webVal: findWeb(/^Costs of scrap/i), r0Val: findR0(/^Costs of scrap/i) },
  { label: 'Inbound permanent employees', excelRow: 50, webVal: findWeb(/^Inbound permanent/i), r0Val: findR0(/^Inbound permanent/i) },
  { label: 'Inbound flexible manpower', excelRow: 51, webVal: findWeb(/^Inbound flexible/i), r0Val: findR0(/^Inbound flexible/i) },
  { label: 'Outbound permanent employees', excelRow: 52, webVal: findWeb(/^Outbound permanent/i), r0Val: findR0(/^Outbound permanent/i) },
  { label: 'Outbound flexible manpower', excelRow: 53, webVal: findWeb(/^Outbound flexible/i), r0Val: findR0(/^Outbound flexible/i) },
  { label: 'Admin – inbound orders + order lines', excelRow: 54, webVal: findWeb(/^Inbound orders$/i) + findWeb(/^Inbound order lines$/i), r0Val: findR0(/^Inbound orders$/i) + findR0(/^Inbound order lines$/i) },
  { label: 'Contracted suppliers', excelRow: 55, webVal: findWeb(/^Contracted suppliers$/i), r0Val: findR0(/^Contracted suppliers$/i) },
  { label: 'Contract cancel fee (Excel only)', excelRow: 56, webVal: 0, r0Val: 0 },
  { label: 'Admin – outbound orders + lines', excelRow: 57, webVal: findWeb(/^Outbound orders$/i) + findWeb(/^Outbound order lines$/i), r0Val: findR0(/^Outbound orders$/i) + findR0(/^Outbound order lines$/i) },
  { label: 'Distribution costs', excelRow: 58, webVal: findWeb(/^Distribution costs$/i), r0Val: findR0(/^Distribution costs$/i) },
  { label: 'Project costs (SMED+Speed+Train)', excelRow: 59, webVal: findWeb(/SMED/) + findWeb(/Increase speed/) + findWeb(/Solve breakdowns/), r0Val: 0 },
  { label: 'Interest (payment terms)', excelRow: 60, webVal: findWeb(/^Interest$/i), r0Val: findR0(/^Interest$/i) },
];

console.log('\n=== 2. P&L LINE-BY-LINE: EXCEL R1 vs WEB R1 ===');
let sumRevDiff = 0, sumPurDiff = 0, sumProdDiff = 0, sumIndDiff = 0;
for (const row of lineMap) {
  const exVal = num(roiSheet, `E${row.excelRow}`);
  const diff = exVal - row.webVal;
  if (row.excelRow <= 20) sumRevDiff += diff;
  else if (row.excelRow <= 27) sumPurDiff += diff;
  else if (row.excelRow <= 34) sumProdDiff += diff;
  else sumIndDiff += diff;
  console.log(`${row.label.padEnd(40)} | R0=${Math.round(row.r0Val).toString().padStart(9)} | Ex=${Math.round(exVal).toString().padStart(9)} | Web=${Math.round(row.webVal).toString().padStart(9)} | Ex-Web=${Math.round(diff).toString().padStart(10)}`);
}
const exOP = num(roiSheet, 'E62'), webOP = r1Res.finance.operatingProfit;
const exInv = num(roiSheet, 'E68'), webInv = r1Res.finance.investment;
console.log('\nTotals check (Ex - Web on OP = sumRevDiff - sumPurDiff - sumProdDiff - sumIndDiff):', {
  sumRevDiff: Math.round(sumRevDiff),
  minus_PurDiff: Math.round(-sumPurDiff),
  minus_ProdDiff: Math.round(-sumProdDiff),
  minus_IndDiff: Math.round(-sumIndDiff),
  sumBridge: Math.round(sumRevDiff - sumPurDiff - sumProdDiff - sumIndDiff),
  actual_ExOP_minus_WebOP: Math.round(exOP - webOP),
  ExOP: Math.round(exOP), WebOP: Math.round(webOP),
  ExInv: Math.round(exInv), WebInv: Math.round(webInv),
});

console.log('\n=== 3. INVESTMENT COMPARISON ===');
for (const [label, r] of [['Fixed', 64], ['Stock', 65], ['Machines', 66], ['Payment terms', 67]] as const) {
  const exV = num(roiSheet, `E${r}`);
  const webV = findWeb(new RegExp(`^${label}$`, 'i'));
  console.log(`${label.padEnd(15)} | Ex=${Math.round(exV).toString().padStart(9)} | Web=${Math.round(webV).toString().padStart(9)} | Ex-Web=${Math.round(exV - webV).toString().padStart(9)}`);
}

console.log('\n=== 4. QUANTITATIVE DECOMPOSITION OF REVENUE GAP (-1,185,613 EUR) ===');
// Stepwise turn off Web features / switch to Excel assumptions to quantify exact € bridge of Revenue & OP:
// (A) Contracted sales diff = sum(Ex contracted) - sum(Web contracted)
const exContracted = num(roiSheet,'E15') + num(roiSheet,'E16') + num(roiSheet,'E17');
const webContracted = r1Res.sales.customers.reduce((s,c)=>s+c.contracted, 0);
console.log('Contracted diff (Ex - Web):', Math.round(exContracted - webContracted));
for (let idx = 0; idx < 3; idx++) {
  const r = 15 + idx;
  const c = r1Res.sales.customers[idx];
  console.log(`  ${c.customer}: ExContracted=${Math.round(num(roiSheet,`E${r}`))} (CI=${num(salesSheet,`${['B','C','D'][idx]}21`).toFixed(4)}) vs Web=${Math.round(c.contracted)} (CI=${c.contractIndex.toFixed(4)})`);
}
// 4-step exact Revenue bridge (Web €3,858,872 -> Excel €2,673,259, Δ = -€1,185,613):
// Step R1: Contracted sales diff = €0 (€3,730,877 both)
// Step R2: Web bonus (+€127,995) removed -> contracted sales (€3,730,877), Δ = -€127,995
// Step R3: Using Web's 2× anchored CI penalty rule at Excel's predicted SL [88.1178%, 89.3178%, 86.6178%]
const exSls = [num(salesSheet, 'B23') / 100, num(salesSheet, 'C23') / 100, num(salesSheet, 'D23') / 100];
const { customers } = r1Res.sales;
let penWebRuleAtExSl = 0;
let penExcelNoUnexplainedGap = 0;
let penExcelFull = 0;
customers.forEach((c, idx) => {
  const slEx = exSls[idx];
  const f = salesSlCurve(c.customer, data.sales.contracts[idx].serviceLevel, data.sales.contracts[idx].contractIndex, data)!;
  const gEx = f(slEx)! - f(c.promised)!; // negative since slEx < 0.92
  // Web penalty rule: rate = 2 * (-gEx) * anchor / ci; find anchor via R0
  const k0 = data.sales.contracts[idx];
  const r0 = data.sales.customerResults.find(x => x.customer === k0.customer)!;
  const f0 = f(r0.slOrderLines)!;
  const penRate0 = -findR0(new RegExp(`Penalty.*${k0.customer}`, 'i')) / findR0(new RegExp(`Contracted.*${k0.customer}`, 'i'));
  const ruleRate0 = f0 < 0 ? (2 * -f0) / k0.contractIndex : 0;
  const anc = ruleRate0 > 1e-9 && penRate0 > 0 ? penRate0 / ruleRate0 : 1;
  const webPenAtEx = -c.contracted * ((2 * -gEx * anc) / c.contractIndex);
  penWebRuleAtExSl += webPenAtEx;
  const col = ['B', 'C', 'D'][idx];
  const ciContract = num(salesSheet, `${col}21`);
  const gapUnexp = num(salesSheet, `${col}27`);
  const dCiSlEx = num(salesSheet, `${col}25`) - num(salesSheet, `${col}19`);
  const penNoGap = c.contracted * (dCiSlEx / ciContract);
  const penGap = c.contracted * (-gapUnexp / ciContract);
  penExcelNoUnexplainedGap += penNoGap;
  penExcelFull += num(roiSheet, `E${18 + idx}`);
  console.log(`  Bridge Cust ${c.customer}: Ex_SL=${(slEx*100).toFixed(2)}% | gEx=${gEx.toFixed(4)} | WebRuleAtExSl(anc=${anc.toFixed(3)})=${Math.round(webPenAtEx)} | Ex_1x_table=${Math.round(penNoGap)} | Ex_unexpGap=${Math.round(penGap)} | ExTotal=${Math.round(num(roiSheet,`E${18+idx}`))}`);
});
const scAtExSl = { ...r1Res.sc, products: r1Res.sc.products.map(p => ({ ...p, slPiecesEst: 0.875, sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: 0.875 } } })) };
const salesAt875 = simulateSales(data, scAtExSl, r1Inputs);
console.log({
  Web_BonusTotal: Math.round(r1Res.sales.penaltyTotal),
  WebRule_at_ExSL: Math.round(penWebRuleAtExSl),
  Ex_1xTableOnly: Math.round(penExcelNoUnexplainedGap),
  Ex_UnexplainedGap_Euro: Math.round(penExcelFull - penExcelNoUnexplainedGap),
  Ex_TotalPen: Math.round(penExcelFull),
});
const origB = COEFFS.capacitySlopeB.value;
COEFFS.capacitySlopeB.value = 0.1;
const r1Slope01 = simulate(r1Inputs, data);
COEFFS.capacitySlopeB.value = origB;
console.log('Web with capacitySlopeB=0.1:', { rev: Math.round(r1Slope01.finance.realizedRevenue), op: Math.round(r1Slope01.finance.operatingProfit), roi: +(r1Slope01.finance.roi*100).toFixed(2), sl: r1Slope01.sales.customers.map(c=>`${c.customer}:${(c.slOrderLines*100).toFixed(2)}%`) });

// Compare RM availability in Web vs Excel
console.log('RM availability R1 Web vs Excel:', r1Res.sc.components.map((c, i) => ({
  comp: c.key,
  webRel: +(c.reliability * 100).toFixed(1), exRel: num(scSheet, `G${23+i}`),
  webAvail: +(c.availability * 100).toFixed(2), exAvail: +(num(scSheet, `J${23+i}`) * 100).toFixed(2),
})));

// Compare Purchase value per component breakdown: goodsValue vs transportCost
console.log('Purchase Value Web (goods + transport) vs Excel (goods + transport):');
r1Res.purchasing.components.forEach((c, i) => {
  const col = ['B','C','D','E','F'][i];
  const exGoods = num(purSheet, `${col}32`), exTrans = num(purSheet, `${col}31`), exTotal = num(purSheet, `${col}33`);
  console.log(`  ${c.key.padEnd(9)} | Ex=${Math.round(exTotal)} (g=${Math.round(exGoods)} t=${Math.round(exTrans)} CI=${num(purSheet,`${col}19`).toFixed(4)}) | Web=${Math.round(c.purchaseValue)} (g=${Math.round(c.goodsValue)} t=${Math.round(c.transportCost)} CI=${c.contractIndex.toFixed(4)}) | diff=${Math.round(exTotal - c.purchaseValue)}`);
});

// Compare Obsolete & Production hours
console.log('Ops bottling Web vs Excel:', {
  Ex_run: +num(opsSheet,'B29').toFixed(2), Web_run: +r1Res.ops.line.run.toFixed(2),
  Ex_co: +num(opsSheet,'B30').toFixed(2), Web_co: +r1Res.ops.line.changeover.toFixed(2),
  Ex_bd: +num(opsSheet,'B31').toFixed(2), Web_bd: +r1Res.ops.line.breakdown.toFixed(2),
  Ex_pm: +num(opsSheet,'B32').toFixed(2), Web_pm: +r1Res.ops.line.maintenance.toFixed(2),
  Ex_need: +num(opsSheet,'B33').toFixed(2), Web_need: +r1Res.ops.line.needHours.toFixed(2),
  Ex_ot: +num(opsSheet,'B37').toFixed(2), Web_ot: +r1Res.ops.line.overtime.toFixed(2),
  Ex_out: +num(opsSheet,'B38').toFixed(2), Web_out: +r1Res.ops.line.outsourced.toFixed(2),
  Ex_adh: +(num(opsSheet,'B39')*100).toFixed(2), Web_adh: +(r1Res.ops.line.planAdherence*100).toFixed(2),
});
console.log('SupplyChain Obsolete Web vs Excel:', {
  Ex_obsAvg: +(num(scSheet,'B44')*100).toFixed(2),
  Web_obsAvg: +(r1Res.sc.products.reduce((s,p)=>s+p.obsoleteEst*(p.sheet.demandPerWeek.value??0),0)/r1Res.sc.products.reduce((s,p)=>s+(p.sheet.demandPerWeek.value??0),0)*100).toFixed(2),
  Ex_prodMult: +num(scSheet,'B41').toFixed(4),
  Ex_rmStock: Math.round(num(scSheet,'B47')), Web_rmStock: Math.round(r1Res.sc.stockValue.components),
  Ex_fgStock: Math.round(num(scSheet,'B48')), Web_fgStock: Math.round(r1Res.sc.stockValue.products),
});

// Check effect of Excel swapping Mango 1L (5/2.5) <-> C-power 1L (15/2.0) in Web model
const swappedPatch = structuredClone(patchObj);
delete swappedPatch.sc.products['C-power 1L'];
swappedPatch.sc.products['Mango 1L'] = { productionIntervalDays: 5, safetyStockWeeks: 2.5 };
const r1Swapped = simulate(apply(swappedPatch), data);
console.log('Web if Mango 1L <-> C-power 1L swapped as in Excel:', {
  ROI: +(r1Swapped.finance.roi * 100).toFixed(2),
  OP: Math.round(r1Swapped.finance.operatingProfit),
  Inv: Math.round(r1Swapped.finance.investment),
});
