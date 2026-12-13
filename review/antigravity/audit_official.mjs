import XLSX from 'xlsx';
import fs from 'node:fs';

const wb0 = XLSX.readFile('data/official/TFC_Official_R0.xlsx');
const wb1 = XLSX.readFile('data/official/TFC_Official_R1.xlsx');
const csvExtra = fs.readFileSync('data/official/R1_Sales_negotiate_them.csv', 'utf8');
const j = JSON.parse(fs.readFileSync('src/data/official/round0.json', 'utf8'));
const patch = JSON.parse(fs.readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;

const rowsOf = (wb, name) => XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: null });

console.log('=== META ===');
console.log('skuNames:', JSON.stringify(j.meta.skuNames, null, 2));
console.log('notes:', JSON.stringify(j.meta.notes, null, 2));

const comparisons = [];
function cmp(category, label, excelSrc, excelVal, jsonPath, jsonVal, tol = 1e-9) {
  let match = false;
  let diff = null;
  if (typeof excelVal === 'number' && typeof jsonVal === 'number') {
    diff = jsonVal - excelVal;
    match = Math.abs(diff) <= tol;
  } else {
    match = String(excelVal) === String(jsonVal);
  }
  comparisons.push({ category, label, excelSrc, excelVal, jsonPath, jsonVal, match, diff });
}

// 1. P&L R0 (Finance) - R0_Finance
const finRows = rowsOf(wb0, 'R0_Finance');
const findFin = (name) => {
  const idx = finRows.findIndex((r) => String(r[0] ?? '').trim() === name);
  return idx >= 0 ? { row: idx + 1, val: finRows[idx][1] } : { row: -1, val: undefined };
};
const findJsonFin = (re) => j.finance.lines.find((l) => re.test(l.label))?.value;

const finChecks = [
  ['ROI', 'R0_Finance', 'ROI', j.finance.totals.roi, 'finance.totals.roi'],
  ['Realized revenue', 'R0_Finance', 'Realized revenue', j.finance.totals.realizedRevenue, 'finance.totals.realizedRevenue'],
  ['Contracted sales - Super', 'R0_Finance', 'Super', findJsonFin(/^Contracted sales.*Super$/i), 'finance.lines[Super]'],
  ['Contracted sales - Convi', 'R0_Finance', 'Convi', findJsonFin(/^Contracted sales.*Convi$/i), 'finance.lines[Convi]'],
  ['Contracted sales - SAVE', 'R0_Finance', 'SAVE', findJsonFin(/^Contracted sales.*SAVE$/i), 'finance.lines[SAVE]'],
  ['Penalty SL - Super', 'R0_Finance', 'Super', findJsonFin(/^Penalty.*Super$/i), 'finance.lines[Penalty Super]'],
  ['Penalty SL - Convi', 'R0_Finance', 'Convi', findJsonFin(/^Penalty.*Convi$/i), 'finance.lines[Penalty Convi]'],
  ['Penalty SL - SAVE', 'R0_Finance', 'SAVE', findJsonFin(/^Penalty.*SAVE$/i), 'finance.lines[Penalty SAVE]'],
  ['Gross margin', 'R0_Finance', 'Gross margin', j.finance.totals.grossMargin, 'finance.totals.grossMargin'],
  ['Cost of goods sold', 'R0_Finance', 'Cost of goods sold', j.finance.totals.cogs, 'finance.totals.cogs'],
  ['Purchase value', 'R0_Finance', 'Purchase value', j.finance.totals.purchaseValue, 'finance.totals.purchaseValue'],
  ['Production costs', 'R0_Finance', 'Production costs', j.finance.totals.productionCosts, 'finance.totals.productionCosts'],
  ['Outsourcing (bottling)', 'R0_Finance', 'Outsourcing', findJsonFin(/^Outsourcing/i), 'finance.lines[Outsourcing]'],
  ['Flexible manpower (bottling)', 'R0_Finance', 'Flexible manpower', findJsonFin(/^Flexible manpower/i), 'finance.lines[Flexible manpower]'],
  ['Indirect cost', 'R0_Finance', 'Indirect cost', j.finance.totals.indirectCost, 'finance.totals.indirectCost'],
  ['Overflow RM', 'R0_Finance', 'Overflow raw materials warehouse', findJsonFin(/^Overflow raw/i), 'finance.lines[Overflow RM]'],
  ['Overflow FG', 'R0_Finance', 'Overflow finished goods warehouse', findJsonFin(/^Overflow finished/i), 'finance.lines[Overflow FG]'],
  ['Costs of scrap', 'R0_Finance', 'Costs of scrap', findJsonFin(/^Costs of scrap/i), 'finance.lines[Costs of scrap]'],
  ['Distribution costs', 'R0_Finance', 'Distribution costs', findJsonFin(/^Distribution costs/i), 'finance.lines[Distribution costs]'],
  ['Interest', 'R0_Finance', 'Interest', findJsonFin(/^Interest$/i), 'finance.lines[Interest]'],
  ['Operating profit', 'R0_Finance', 'Operating profit', j.finance.totals.operatingProfit, 'finance.totals.operatingProfit'],
  ['Investment', 'R0_Finance', 'Investment', j.finance.totals.investment, 'finance.totals.investment'],
  ['Stock (Investment)', 'R0_Finance', 'Stock', findJsonFin(/^Stock$/i), 'finance.lines[Stock]'],
  ['Payment terms (Investment)', 'R0_Finance', 'Payment terms', findJsonFin(/^Payment terms$/i), 'finance.lines[Payment terms]'],
  ['Machines (Investment)', 'R0_Finance', 'Machines', findJsonFin(/^Machines$/i), 'finance.lines[Machines]'],
  ['Fixed (Investment)', 'R0_Finance', 'Fixed', findJsonFin(/^Fixed$/i), 'finance.lines[Fixed]'],
];
// Need exact row matching for Super/Convi/SAVE (both Contracted and Penalty exist!)
const finSuperContract = { row: 6, val: finRows[5][1] };
const finConviContract = { row: 7, val: finRows[6][1] };
const finSaveContract = { row: 8, val: finRows[7][1] };
const finSuperPen = { row: 11, val: finRows[10][1] };
const finConviPen = { row: 12, val: finRows[11][1] };
const finSavePen = { row: 13, val: finRows[12][1] };

for (const [label, tab, exKey, jVal, jPath] of finChecks) {
  let res;
  if (label === 'Contracted sales - Super') res = finSuperContract;
  else if (label === 'Contracted sales - Convi') res = finConviContract;
  else if (label === 'Contracted sales - SAVE') res = finSaveContract;
  else if (label === 'Penalty SL - Super') res = finSuperPen;
  else if (label === 'Penalty SL - Convi') res = finConviPen;
  else if (label === 'Penalty SL - SAVE') res = finSavePen;
  else res = findFin(exKey);
  cmp('Finance P&L', label, `${tab}!R${res.row}`, res.val, jPath, jVal);
}

// Check sum of Finance lines vs totals in Excel vs JSON
const finGroupSums = {};
for (const l of j.finance.lines) {
  finGroupSums[l.group] = (finGroupSums[l.group] || 0) + l.value;
}
console.log('\n=== FINANCE GROUP SUMS IN JSON ===');
console.log(finGroupSums);
console.log('JSON gamePrinted:', j.finance.gamePrinted);

// 2. Sales: SL / CI / penalty / distribution 3 customers
const salesCustRows = rowsOf(wb0, 'R0_Sales_customer');
const salesDecRows = rowsOf(wb0, 'R0_Sales_decisions');
const anCustRows = rowsOf(wb0, 'AN_Customer');
for (const cust of ['Super', 'Convi', 'SAVE']) {
  const srIdx = salesCustRows.findIndex((r) => r[0] === cust);
  const sr = salesCustRows[srIdx];
  const decCiIdx = salesDecRows.findIndex((r, idx) => idx > 0 && r[0] === cust && r[1] === 'Contract index');
  const jc = j.sales.contracts.find((c) => c.customer === cust);
  const jr = j.sales.customerResults.find((c) => c.customer === cust);
  const anIdx = anCustRows.findIndex((r) => r[0] === 0 && r[1] === cust);
  const anr = anCustRows[anIdx];

  cmp('Sales 3 khách', `${cust} Contract index (decisions)`, `R0_Sales_decisions!R${decCiIdx + 1}`, salesDecRows[decCiIdx][3], `sales.contracts[${cust}].contractIndex`, jc.contractIndex);
  cmp('Sales 3 khách', `${cust} Attained CI`, `R0_Sales_customer!R${srIdx + 1}`, sr[1], `sales.customerResults[${cust}].attainedContractIndex`, jr.attainedContractIndex);
  cmp('Sales 3 khách', `${cust} SL (pieces)`, `R0_Sales_customer!R${srIdx + 1}`, sr[2], `sales.customerResults[${cust}].slPieces`, jr.slPieces);
  cmp('Sales 3 khách', `${cust} SL (order lines) [R0_Sales_customer]`, `R0_Sales_customer!R${srIdx + 1}`, sr[3], `sales.customerResults[${cust}].slOrderLines`, jr.slOrderLines);
  cmp('Sales 3 khách', `${cust} SL (order lines) [AN_Customer vs JSON]`, `AN_Customer!R${anIdx + 1}`, anr[4], `sales.customerResults[${cust}].slOrderLines`, jr.slOrderLines);
  cmp('Sales 3 khách', `${cust} Revenue`, `R0_Sales_customer!R${srIdx + 1}`, sr[6], `sales.customerResults[${cust}].revenue`, jr.revenue);
  cmp('Sales 3 khách', `${cust} Shipments/wk [R0_Sales_customer]`, `R0_Sales_customer!R${srIdx + 1}`, sr[8], `sales.customerResults[${cust}].shipmentsPerWeek`, jr.shipmentsPerWeek);
  cmp('Sales 3 khách', `${cust} Distribution cost`, `R0_Sales_customer!R${srIdx + 1}`, sr[13], `sales.customerResults[${cust}].distributionCost`, jr.distributionCost);
}

// 3. Purchasing: 5 suppliers (reliability, rejection, purchase value, transport, order size)
const purSupRows = rowsOf(wb0, 'R0_Pur_supplier');
for (const [compKey, supName, compExcel] of [
  ['Pack', 'Tight', 'Pack 1L'],
  ['PET', "L'astique", 'PET'],
  ['Orange', 'Laranja Grande', 'Orange'],
  ['Mango', 'Bio Mango', 'Mango'],
  ['Vitamin C', 'Dose', 'Vitamin C'],
]) {
  const sIdx = purSupRows.findIndex((r) => r[0] === supName);
  const cIdx = purSupRows.findIndex((r) => r[0] === compExcel);
  const jr = j.purchasing.results.find((r) => r.component === compKey);
  cmp('Purchasing 5 NCC', `${supName} (${compKey}) Reliability`, `R0_Pur_supplier!R${sIdx + 1}`, purSupRows[sIdx][1], `purchasing.results[${compKey}].reliability`, jr.reliability);
  cmp('Purchasing 5 NCC', `${supName} (${compKey}) Rejection`, `R0_Pur_supplier!R${sIdx + 1}`, purSupRows[sIdx][2], `purchasing.results[${compKey}].rejection`, jr.rejection);
  cmp('Purchasing 5 NCC', `${supName} (${compKey}) Purchase value`, `R0_Pur_supplier!R${sIdx + 1}`, purSupRows[sIdx][5], `purchasing.results[${compKey}].purchaseValue`, jr.purchaseValue);
  cmp('Purchasing 5 NCC', `${supName} (${compKey}) Transport cost`, `R0_Pur_supplier!R${sIdx + 1}`, purSupRows[sIdx][6], `purchasing.results[${compKey}].transportCost`, jr.transportCost);
  cmp('Purchasing 5 NCC', `${supName} (${compKey}) Order size`, `R0_Pur_supplier!R${cIdx + 1}`, purSupRows[cIdx][10], `purchasing.results[${compKey}].orderSize`, jr.orderSize);
}

// 4. Bottling line & Mixer (run, changeover, breakdown, overtime, outsourced, adherence)
const opsMixRows = rowsOf(wb0, 'R0_Ops_mixing_bottling');
const anLineRows = rowsOf(wb0, 'AN_Bottling_line');
const lineRow = opsMixRows[3]; // R4
const anLineRow = anLineRows[4]; // R5 (Round 0)
cmp('Dây chuyền', 'Run time (h/wk)', 'R0_Ops_mixing_bottling!R4', lineRow[1], 'ops.results.line.run', j.ops.results.line.run);
cmp('Dây chuyền', 'Changeover time (h/wk)', 'R0_Ops_mixing_bottling!R4', lineRow[2], 'ops.results.line.changeover', j.ops.results.line.changeover);
cmp('Dây chuyền', 'Breakdown time (h/wk) [R0_Ops_mixing_bottling]', 'R0_Ops_mixing_bottling!R4', lineRow[3], 'ops.results.line.breakdown', j.ops.results.line.breakdown);
cmp('Dây chuyền', 'Breakdown time (h/wk) [AN_Bottling_line vs JSON]', 'AN_Bottling_line!R5', anLineRow[4], 'ops.results.line.breakdown', j.ops.results.line.breakdown);
cmp('Dây chuyền', 'Unused capacity (h/wk)', 'R0_Ops_mixing_bottling!R4', lineRow[4], 'ops.results.line.unused', j.ops.results.line.unused);
cmp('Dây chuyền', 'Overtime (h/wk)', 'R0_Ops_mixing_bottling!R4', lineRow[5], 'ops.results.line.overtime', j.ops.results.line.overtime);
cmp('Dây chuyền', 'Outsourced (h/wk)', 'AN_Bottling_line!R5', anLineRow[14], 'ops.results.line.outsourcedH', j.ops.results.line.outsourcedH);
cmp('Dây chuyền', 'Start up productivity loss (€)', 'R0_Ops_mixing_bottling!R4', lineRow[11], 'ops.results.line.startupLossEur', j.ops.results.line.startupLossEur);
cmp('Dây chuyền', 'Production plan adherence (%)', 'R0_Ops_mixing_bottling!R4', lineRow[12], 'ops.results.line.planAdherence', j.ops.results.line.planAdherence);
cmp('Máy trộn', 'Fruitmix MQ Cleaning time (%)', 'R0_Ops_mixing_bottling!R7', opsMixRows[6][1], 'ops.results.mixer.cleaningShare', j.ops.results.mixer.cleaningShare);
cmp('Máy trộn', 'Fruitmix MQ Avg lot size (L)', 'R0_Ops_mixing_bottling!R7', opsMixRows[6][2], 'ops.results.mixer.avgLotL', j.ops.results.mixer.avgLotL);

// 5. Warehouses (RM / FG) + Component stock
const whRows = rowsOf(wb0, 'R0_Ops_warehousing');
cmp('Kho NL/TP', 'RM capacity', 'R0_Ops_warehousing!R3', whRows[2][1], 'ops.results.rm.capacity', j.ops.results.rm.capacity);
cmp('Kho NL/TP', 'RM usage (avg pallets)', 'R0_Ops_warehousing!R3', whRows[2][2], 'ops.results.rm.usage', j.ops.results.rm.usage);
cmp('Kho NL/TP', 'RM utilization', 'R0_Ops_warehousing!R3', whRows[2][3], 'ops.results.rm.utilization', j.ops.results.rm.utilization);
cmp('Kho NL/TP', 'RM overflow (%)', 'R0_Ops_warehousing!R3', whRows[2][4], 'ops.results.rm.overflow', j.ops.results.rm.overflow);
cmp('Kho NL/TP', 'RM hours/wk', 'R0_Ops_warehousing!R3', whRows[2][7], 'ops.results.rm.hoursPerWeek', j.ops.results.rm.hoursPerWeek);
cmp('Kho NL/TP', 'FG capacity', 'R0_Ops_warehousing!R6', whRows[5][1], 'ops.results.fg.capacity', j.ops.results.fg.capacity);
cmp('Kho NL/TP', 'FG usage (avg pallets)', 'R0_Ops_warehousing!R6', whRows[5][2], 'ops.results.fg.usage', j.ops.results.fg.usage);
cmp('Kho NL/TP', 'FG utilization', 'R0_Ops_warehousing!R6', whRows[5][3], 'ops.results.fg.utilization', j.ops.results.fg.utilization);
cmp('Kho NL/TP', 'FG overflow (%)', 'R0_Ops_warehousing!R6', whRows[5][4], 'ops.results.fg.overflow', j.ops.results.fg.overflow);
cmp('Kho NL/TP', 'FG hours/wk', 'R0_Ops_warehousing!R6', whRows[5][7], 'ops.results.fg.hoursPerWeek', j.ops.results.fg.hoursPerWeek);

const scCompRows = rowsOf(wb0, 'R0_SC_component');
for (const [compKey, compExcel] of [['Pack', 'Pack 1L'], ['PET', 'PET'], ['Orange', 'Orange'], ['Mango', 'Mango'], ['Vitamin C', 'Vitamin C']]) {
  const idx = scCompRows.findIndex((r) => r[0] === compExcel);
  const jc = j.supplyChain.componentStock.find((x) => x.component === compKey);
  cmp('SC Component Stock', `${compKey} availability`, `R0_SC_component!R${idx + 1}`, scCompRows[idx][8], `supplyChain.componentStock[${compKey}].availability`, jc.availability);
  cmp('SC Component Stock', `${compKey} stockValue`, `R0_SC_component!R${idx + 1}`, scCompRows[idx][4], `supplyChain.componentStock[${compKey}].stockValue`, jc.stockValue);
}

// 6. Obsolete 6 SKU + Stock value FG + Start-up loss per SKU
const scProdRows = rowsOf(wb0, 'R0_SC_product');
const anProdRows = rowsOf(wb0, 'AN_Product');
const skuMap = [
  ['Orange 1L', 'Fressie Orange 1 liter'],
  ['Mango 1L', 'Fressie Orange/Mango 1 liter'],
  ['C-power 1L', 'Fressie Orange/Mango+C 1L'],
  ['Orange PET', 'Fressie Orange PET'],
  ['C-power PET', 'Fressie Orange/C-power PET'],
  ['Mango PET', 'Fressie Orange/Mango PET'],
];
let sumJsonStockVal = 0;
let sumScProdStockVal = 0;
let sumAnProdStockVal = 0;
for (const [skuKey, realName] of skuMap) {
  const idx = scProdRows.findIndex((r) => r[1] === realName);
  const anIdx = anProdRows.findIndex((r) => r[0] === 0 && r[1] === realName);
  const js = j.supplyChain.productStock.find((x) => x.sku === skuKey);
  cmp('Obsolete 6 SKU', `${realName} (${skuKey}) obsolete`, `R0_SC_product!R${idx + 1}`, scProdRows[idx][9], `supplyChain.productStock[${skuKey}].obsolete`, js.obsolete);
  cmp('Tồn kho TP 6 SKU', `${realName} stockValue [R0_SC_product]`, `R0_SC_product!R${idx + 1}`, scProdRows[idx][6], `supplyChain.productStock[${skuKey}].stockValue`, js.stockValue);
  cmp('Tồn kho TP 6 SKU', `${realName} stockValue [AN_Product vs JSON]`, `AN_Product!R${anIdx + 1}`, anProdRows[anIdx][14], `supplyChain.productStock[${skuKey}].stockValue`, js.stockValue);
  sumScProdStockVal += scProdRows[idx][6];
  sumAnProdStockVal += anProdRows[anIdx][14];
  sumJsonStockVal += js.stockValue;
}
console.log('\n=== STOCK VALUE SUM CHECK ===');
const sumCompStockVal = j.supplyChain.componentStock.reduce((s, x) => s + x.stockValue, 0);
console.log({ sumCompStockVal, sumScProdStockVal, sumAnProdStockVal, sumJsonProdStockVal: sumJsonStockVal, compPlusProdJson: sumCompStockVal + sumJsonStockVal, jsonTotalStockValue: j.supplyChain.totalStockValue, financeStock: findJsonFin(/^Stock$/i) });

// 7. CI Negotiate tables (Sales + Purchasing)
const sNegRows = rowsOf(wb1, 'R1_Sales_negotiate');
const pNegRows = rowsOf(wb1, 'R1_Pur_negotiate');

// Check Sales CI rows from R1_Sales_negotiate + CSV against j.ciTables.sales
let salesCiMismatch = 0;
const salesFieldMap = {
  'Payment term (weeks)': 'paymentTermWeeks',
  'Service level (%)': 'serviceLevel',
  'Shelf life (%)': 'shelfLife',
  'Order deadline': 'orderDeadline',
  'Trade unit': 'tradeUnit',
};
for (let r = 3; r < sNegRows.length; r++) {
  const row = sNegRows[r];
  if (!row[0] || String(row[0]).startsWith('#') || String(row[0]).startsWith('ĐÃ')) break;
  const cust = row[0];
  const rawField = String(row[1] ?? '').replace(' — max', '').trim();
  const field = salesFieldMap[rawField];
  if (!field) continue;
  if (row[4] === null || row[3] === 'khóa') continue;
  let val = row[3];
  if (field === 'serviceLevel' || field === 'shelfLife') val = Number(val) / 100;
  else if (field === 'paymentTermWeeks') val = Number(val);
  else val = String(val).replace(/\s*\([^)]*\)\s*$/, '').trim();
  const ciExcel = Number(row[4]);
  const hit = j.ciTables.sales.find((x) => x.customer === cust && x.field === field && (typeof val === 'number' ? Math.abs(Number(x.value) - val) < 1e-9 : String(x.value).toLowerCase() === val.toLowerCase()));
  if (!hit || Math.abs(hit.ci - ciExcel) > 1e-9) {
    salesCiMismatch++;
    console.log('SALES CI MISMATCH:', { row: r + 1, cust, field, val, ciExcel, hit });
  }
}

// Also check CSV 18+3 points against j.ciTables.sales & salesBase
const csvLines = csvExtra.trim().split(/\r?\n/).slice(1);
for (const line of csvLines) {
  const [cust, oCol, thu, ciStr] = line.split(',');
  const ciVal = Number(ciStr);
  if (oCol.startsWith('Kiem')) {
    const baseVal = j.ciTables.salesBase[cust];
    cmp('CI Negotiate Sales', `${cust} SL=90% Kiem (CSV vs salesBase)`, 'R1_Sales_negotiate_them.csv', ciVal, `ciTables.salesBase[${cust}]`, baseVal);
  } else {
    const sl = Number(thu) / 100;
    const hit = j.ciTables.sales.find((x) => x.customer === cust && x.field === 'serviceLevel' && Math.abs(Number(x.value) - sl) < 1e-9);
    cmp('CI Negotiate Sales', `${cust} SL=${thu}% (CSV vs json)`, 'R1_Sales_negotiate_them.csv', ciVal, `ciTables.sales[${cust},sl=${thu}%]`, hit?.ci);
  }
}

// Check Purchasing CI rows (all suppliers in R1_Pur_negotiate Mức 1 + Mức 2 + Mức 3)
let purCiChecked = 0;
let purCiMismatch = 0;
let purCiSkipped100 = 0;
for (let r = 2; r < pNegRows.length; r++) {
  const row = pNegRows[r];
  if (!row[0] || String(row[0]).startsWith('ĐÃ')) break;
  const compRaw = row[0] === 'Pack 1L' ? 'Pack' : row[0];
  const sup = row[1];
  const what = String(row[2] ?? '');
  if (row[3] === 'khoá' || row[3] === null || what.startsWith('Cộng dồn')) continue;
  const ciExcel = Number(row[3]);
  if (what.includes('Agreed reliability = 100.0')) {
    purCiSkipped100++;
    continue; // model explicitly filters out 100% anomaly (let's verify!)
  }
  let field = null;
  let val = null;
  if (what === 'niêm yết') { field = 'base'; val = 'base'; }
  else if (what.startsWith('Quality = ')) { field = 'quality'; val = what.split('=')[1].trim(); }
  else if (what.startsWith('Trade unit = ')) { field = 'tradeUnit'; val = what.split('=')[1].trim(); }
  else if (what.startsWith('Delivery window = ')) { field = 'deliveryWindow'; val = what.split('=')[1].trim(); }
  else if (what.startsWith('Transport mode = ')) { field = 'transport'; val = what.split('=')[1].split('(')[0].trim(); }
  else if (what.startsWith('Payment term = ')) { field = 'paymentTermWeeks'; val = Number(what.match(/Payment term\s*=\s*(\d+)/)[1]); }
  else if (what.startsWith('Agreed reliability = ')) { field = 'agreedReliability'; val = Number(what.match(/Agreed reliability\s*=\s*([\d.]+)/)[1]) / 100; }
  if (!field) continue;
  purCiChecked++;
  const hit = j.ciTables.purchasing.find((x) => x.component === compRaw && x.supplier === sup && x.field === field && (typeof val === 'number' ? Math.abs(Number(x.value) - val) < 1e-9 : String(x.value) === String(val)));
  if (!hit || Math.abs(hit.ci - ciExcel) > 1e-9) {
    purCiMismatch++;
    console.log('PUR CI MISMATCH:', { row: r + 1, compRaw, sup, field, val, ciExcel, hit });
  }
}

console.log(`\n=== CI TABLE SUMMARY ===`);
console.log({ salesCiCountInJson: j.ciTables.sales.length, salesCiMismatch, purCiCountInJson: j.ciTables.purchasing.length, purCiChecked, purCiMismatch, purCiSkipped100 });

// Sample specific Negotiate points for the report table (SL, shelf life, payment term for customers + suppliers)
const sampleSales = [
  ['Super', 'serviceLevel', 0.92, 'R1_Sales_negotiate!R17'],
  ['Convi', 'serviceLevel', 0.92, 'R1_Sales_negotiate!R57'],
  ['SAVE', 'serviceLevel', 0.92, 'R1_Sales_negotiate!R97'],
  ['Super', 'shelfLife', 0.65, 'R1_Sales_negotiate!R21'],
  ['Convi', 'shelfLife', 0.65, 'R1_Sales_negotiate!R61'],
  ['SAVE', 'shelfLife', 0.65, 'R1_Sales_negotiate!R101'],
  ['Super', 'paymentTermWeeks', 1, 'R1_Sales_negotiate!R5'],
  ['Convi', 'paymentTermWeeks', 1, 'R1_Sales_negotiate!R45'],
  ['SAVE', 'paymentTermWeeks', 1, 'R1_Sales_negotiate!R85'],
];
for (const [cust, field, val, src] of sampleSales) {
  const excelRow = Number(src.split('!R')[1]) - 1;
  const exVal = Number(sNegRows[excelRow][4]);
  const hit = j.ciTables.sales.find((x) => x.customer === cust && x.field === field && (typeof val === 'number' ? Math.abs(Number(x.value) - val) < 1e-9 : x.value === val));
  cmp('CI Negotiate Sales', `${cust} ${field}=${val}`, src, exVal, `ciTables.sales[${cust},${field}=${val}]`, hit?.ci);
}

const samplePur = [
  ['Pack', 'Tight', 'paymentTermWeeks', 8, 'R1_Pur_negotiate!R17'],
  ['PET', 'Transparant', 'base', 'base', 'R1_Pur_negotiate!R206'],
  ['PET', 'Transparant', 'quality', 'High', 'R1_Pur_negotiate!R207'],
  ['Orange', 'Squeeze', 'agreedReliability', 0.88, 'R1_Pur_negotiate!R246'],
  ['Mango', 'Bio Mango', 'quality', 'High', 'R1_Pur_negotiate!R72'],
  ['Vitamin C', 'C Plus Plus', 'tradeUnit', 'IBC', 'R1_Pur_negotiate!R322'],
];
for (const [comp, sup, field, val, src] of samplePur) {
  const excelRow = Number(src.split('!R')[1]) - 1;
  const exVal = Number(pNegRows[excelRow][3]);
  const hit = j.ciTables.purchasing.find((x) => x.component === comp && x.supplier === sup && x.field === field && (typeof val === 'number' ? Math.abs(Number(x.value) - val) < 1e-9 : x.value === val));
  cmp('CI Negotiate Purchasing', `${sup} (${comp}) ${field}=${val}`, src, exVal, `ciTables.purchasing[${sup},${field}=${val}]`, hit?.ci);
}

console.log(`\n=== ALL COMPARISONS (${comparisons.length}) ===`);
for (const c of comparisons) {
  const status = c.match ? 'OK' : 'LECH';
  console.log(`[${status}] ${c.category} | ${c.label} | ${c.excelSrc}: ${c.excelVal} | ${c.jsonPath}: ${c.jsonVal}${c.diff !== null && !c.match ? ` (diff=${c.diff})` : ''}`);
}

console.log('\n=== MISMATCHES ONLY ===');
for (const c of comparisons.filter((x) => !x.match)) {
  console.log(c);
}
