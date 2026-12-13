import XLSX from 'xlsx';
import fs from 'node:fs';

const wb0 = XLSX.readFile('data/official/TFC_Official_R0.xlsx');
const wb1 = XLSX.readFile('data/official/TFC_Official_R1.xlsx');
const csvExtra = fs.readFileSync('data/official/R1_Sales_negotiate_them.csv', 'utf8');
const j = JSON.parse(fs.readFileSync('src/data/official/round0.json', 'utf8'));
const patch = JSON.parse(fs.readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;

const rowsOf = (wb, name) => XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: null });

// 1. Verify ALL ciTables.sales vs R1_Sales_negotiate + CSV
const sNegRows = rowsOf(wb1, 'R1_Sales_negotiate');
const salesFieldMap = {
  'Payment term (weeks)': 'paymentTermWeeks',
  'Service level (%)': 'serviceLevel',
  'Shelf life (%)': 'shelfLife',
  'Order deadline': 'orderDeadline',
  'Trade unit': 'tradeUnit',
};
let sExcelCount = 0;
let sMismatches = [];
for (let r = 3; r < sNegRows.length; r++) {
  const row = sNegRows[r];
  if (!row[0] || String(row[0]).startsWith('#') || String(row[0]).startsWith('ĐÃ')) break;
  const cust = row[0];
  const rawField = String(row[1] ?? '').replace(' — max', '').trim();
  const field = salesFieldMap[rawField];
  if (!field || row[4] === null || row[3] === 'khóa') continue;
  let val = row[3];
  if (field === 'serviceLevel' || field === 'shelfLife') val = Number(val) / 100;
  else if (field === 'paymentTermWeeks') val = Number(val);
  else if (field === 'orderDeadline') val = String(val).replace(/\s*\([^)]*\)\s*$/, '').replace(/\s*(am|pm)$/i, '').trim();
  else val = String(val).replace(/\s*\([^)]*\)\s*$/, '').trim();
  const ciExcel = Number(row[4]);
  sExcelCount++;
  const hit = j.ciTables.sales.find((x) => x.customer === cust && x.field === field && (typeof val === 'number' ? Math.abs(Number(x.value) - val) < 1e-9 : String(x.value).toLowerCase() === val.toLowerCase()));
  if (!hit || Math.abs(hit.ci - ciExcel) > 1e-9) {
    sMismatches.push({ row: r + 1, cust, field, val, ciExcel, jsonVal: hit?.ci });
  }
}
console.log('Sales Negotiate sheet rows checked:', sExcelCount, 'mismatches:', sMismatches.length, sMismatches);

// 2. Verify ALL ciTables.purchasing vs R1_Pur_negotiate
const pNegRows = rowsOf(wb1, 'R1_Pur_negotiate');
let pChecked = 0, pSkipped100 = 0;
let pMismatches = [];
for (let r = 2; r < pNegRows.length; r++) {
  const row = pNegRows[r];
  if (!row[0] || String(row[0]).startsWith('ĐÃ')) break;
  const compRaw = row[0] === 'Pack 1L' ? 'Pack' : row[0];
  const sup = row[1];
  const what = String(row[2] ?? '');
  if (row[3] === 'khoá' || row[3] === null || what.startsWith('Cộng dồn')) continue;
  const ciExcel = Number(row[3]);
  if (what.includes('Agreed reliability = 100.0')) { pSkipped100++; continue; }
  let field = null, val = null;
  if (what === 'niêm yết') { field = 'base'; val = ''; }
  else if (what.startsWith('Quality = ')) { field = 'quality'; val = what.split('=')[1].trim(); }
  else if (what.startsWith('Trade unit = ')) { field = 'tradeUnit'; val = what.split('=')[1].trim(); }
  else if (what.startsWith('Delivery window = ')) { field = 'deliveryWindow'; val = what.split('=')[1].trim(); }
  else if (what.startsWith('Transport mode = ')) { field = 'transport'; val = what.split('=')[1].split('(')[0].trim(); }
  else if (what.startsWith('Payment term = ')) { field = 'paymentTermWeeks'; val = Number(what.match(/Payment term\s*=\s*(\d+)/)[1]); }
  else if (what.startsWith('Agreed reliability = ')) { field = 'agreedReliability'; val = Number(what.match(/Agreed reliability\s*=\s*([\d.]+)/)[1]) / 100; }
  if (!field) continue;
  pChecked++;
  const hit = j.ciTables.purchasing.find((x) => x.component === compRaw && x.supplier === sup && x.field === field && (typeof val === 'number' ? Math.abs(Number(x.value) - val) < 1e-9 : String(x.value) === String(val)));
  if (!hit || Math.abs(hit.ci - ciExcel) > 1e-9) {
    pMismatches.push({ row: r + 1, compRaw, sup, field, val, ciExcel, jsonVal: hit?.ci });
  }
}
console.log('Purchasing Negotiate sheet rows checked:', pChecked, 'skipped 100%:', pSkipped100, 'mismatches:', pMismatches.length, pMismatches);

// 3. Check additive CI for Patch's 5 Purchasing contracts & 3 Sales contracts directly from Excel R1_Pur_negotiate & R1_Sales_negotiate!
function calcPurCiFromExcel(sup, changes) {
  const rows = pNegRows.filter((r) => r[1] === sup && r[3] !== null && r[3] !== 'khoá');
  const baseRow = rows.find((r) => r[2] === 'niêm yết');
  let ci = Number(baseRow[3]);
  const deltas = [];
  for (const ch of changes) {
    const r = rows.find((x) => x[2] === ch);
    if (!r) return { ci: NaN, err: `Missing ${sup} ${ch}` };
    const d = Number(r[4]);
    ci += d;
    deltas.push([ch, d]);
  }
  return { base: Number(baseRow[3]), ci: Number(ci.toFixed(6)), deltas };
}
console.log('\n=== ADDITIVE CI CHECK FOR PATCH PURCHASING ===');
console.log('Pack Tight:', calcPurCiFromExcel('Tight', ['Trade unit = FTL', 'Payment term = 8', 'Agreed reliability = 87.0 (niêm yết −5)']));
console.log('PET Transparant:', calcPurCiFromExcel('Transparant', ['Quality = High', 'Trade unit = FTL', 'Payment term = 8', 'Agreed reliability = 93.0 (niêm yết −5)']));
console.log('Orange Squeeze:', calcPurCiFromExcel('Squeeze', ['Trade unit = IBC', 'Delivery window = 2 days', 'Payment term = 8', 'Agreed reliability = 88.0 (niêm yết −5)']));
console.log('Mango Bio Mango:', calcPurCiFromExcel('Bio Mango', ['Quality = High', 'Payment term = 8', 'Agreed reliability = 98.0 (niêm yết +2)']));
console.log('Vitamin C C Plus Plus:', calcPurCiFromExcel('C Plus Plus', ['Quality = Middle', 'Trade unit = IBC', 'Delivery window = 2 days', 'Payment term = 8', 'Agreed reliability = 90.0 (niêm yết −5)']));

function calcSalesCiFromExcel(cust, sl, shelf, pt) {
  const rows = sNegRows.filter((r) => r[0] === cust);
  const base = Number(rows.find((r) => String(r[1]).includes('không đổi'))[4]);
  const dSl = Number(rows.find((r) => String(r[1]).startsWith('Service level') && Number(r[3]) === sl)[5]);
  const dPt = Number(rows.find((r) => String(r[1]).startsWith('Payment term') && Number(r[3]) === pt)[5]);
  // shelf 68 -> interpolate between 65 and 70!
  const sh65 = rows.find((r) => String(r[1]).startsWith('Shelf life') && Number(r[3]) === 65);
  const sh70 = rows.find((r) => String(r[1]).startsWith('Shelf life') && Number(r[3]) === 70);
  let dSh;
  if (shelf === 65) dSh = Number(sh65[5]);
  else dSh = Number(sh65[5]) + ((shelf - 65) / (70 - 65)) * (Number(sh70[5]) - Number(sh65[5]));
  return { base, dSl, dSh, dPt, ci: Number((base + dSl + dSh + dPt).toFixed(6)) };
}
console.log('\n=== ADDITIVE CI CHECK FOR PATCH SALES ===');
console.log('Super (92, 68, 1):', calcSalesCiFromExcel('Super', 92, 68, 1));
console.log('Convi (92, 65, 1):', calcSalesCiFromExcel('Convi', 92, 65, 1));
console.log('SAVE (92, 68, 1):', calcSalesCiFromExcel('SAVE', 92, 68, 1));

// 4. Compare R0_Pur_market vs R1_Pur_market vs JSON market & specs
const pm0 = rowsOf(wb0, 'R0_Pur_market');
const pm1 = rowsOf(wb1, 'R1_Pur_market');
let marketDiff = 0;
for (let r = 2; r < pm0.length; r++) {
  if (JSON.stringify(pm0[r]) !== JSON.stringify(pm1[r])) {
    marketDiff++;
    console.log('Market diff R0 vs R1 at row', r + 1, pm0[r][1]);
  }
}
console.log('\nR0_Pur_market vs R1_Pur_market diff rows:', marketDiff);
// Check the 3 new suppliers' listed offers in R1_Pur_market vs phuong_an.md line 326
for (const sup of ['Transparant', 'Squeeze', 'C Plus Plus']) {
  const r = pm1.find((x) => x[1] === sup);
  console.log(`R1_Pur_market[${sup}]:`, {
    comp: r[0], ci: r[3], quality: r[4], lt: r[6], transport: r[9], freeCapOffer: r[10], pt: r[11], tu: r[12], rel: r[14], win: r[15],
    specFreeExcl: r[26], specFreeIncl: r[27], specCert: r[29], specTransOpts: r[30], specMode: r[31]
  });
}

// 5. Compare R0_Sales_product vs AN_Product vs R0_SC_product vs JSON
const sp = rowsOf(wb0, 'R0_Sales_product');
const anp = rowsOf(wb0, 'AN_Product');
const scp = rowsOf(wb0, 'R0_SC_product');
console.log('\n=== CROSS-TAB DISCREPANCIES IN EXCEL R0 ===');
for (const jp of j.products) {
  const rSales = sp.find((r) => r[0] === jp.name);
  const rAn = anp.find((r) => r[0] === 0 && r[1] === jp.name);
  const rSc = scp.find((r) => r[1] === jp.name);
  const jSc = j.supplyChain.productStock.find((x) => x.sku === jp.key);
  const jSr = j.sales.productResults.find((x) => x.sku === jp.key);
  const jAn = j.analysis.products.find((x) => x.sku === jp.key);
  console.log(jp.name, {
    salesOrderLines: rSales[8], anOrderLines: rAn[10], jsonSrOrderLines: jSr.orderLinesPerWeek,
    salesUnitPrice: rSales[3], anUnitPrice: rAn[4], jsonAvgPrice: jSr.avgPrice,
    salesGmUnit: rSales[4], anGmUnit: rAn[5], jsonGmUnit: jSr.gmPerUnit,
    scBatches: rSc[13], anBatches: rAn[18], jsonBatches: jSc.batches,
    scStartupPerBatch: rSc[14], anStartup: rAn[19], jsonStartup: jSc.startupLossEur,
    scRejects: rSc[15], anRejects: rAn[23], jsonScRejects: jSc.rejectsEur, jsonAnRejects: jAn.rejectsEur,
    scPlanAdh: rSc[16], anPlanAdh: rAn[20], jsonPlanAdh: jSc.planAdherence,
  });
}

// 6. Check R0_Ops_warehousing_daily vs R0_SC_daily vs JSON dailyStats
const whDaily = rowsOf(wb0, 'R0_Ops_warehousing_daily');
const scDaily = rowsOf(wb0, 'R0_SC_daily');
console.log('\n=== DAILY HEADERS ===');
console.log('R0_Ops_warehousing_daily R1-R3:', whDaily.slice(0, 3));
console.log('R0_SC_daily R1-R3:', scDaily.slice(0, 3));
console.log('JSON daily length:', j.daily.length, 'dailyStats:', j.dailyStats);
