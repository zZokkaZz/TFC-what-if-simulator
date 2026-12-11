/**
 * Phần 1: Tự trích toàn bộ dữ liệu từ data/official/TFC_Official_R1_KQ.xlsx → CSV trong review/antigravity/r1_data/
 * Đồng thời đối chiếu với src/data/official/round1_results.json, notes/round1_official_patch.json và kiểm nhất quán tài chính / thưởng SL.
 * Chạy: npx tsx review/antigravity/scripts/extract_r1.ts
 */
import XLSX from 'xlsx';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { salesSlCurve } from '../../../src/model/ciLookup';
import type { Round0Data } from '../../../src/data/types';

const OUT_DIR = 'review/antigravity/r1_data';
mkdirSync(OUT_DIR, { recursive: true });

const wb = XLSX.readFile('data/official/TFC_Official_R1_KQ.xlsx');
const d0 = JSON.parse(readFileSync('src/data/official/round0.json', 'utf8')) as Round0Data;
const r1Json = JSON.parse(readFileSync('src/data/official/round1_results.json', 'utf8'));
const patchJson = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;

function csvEscape(v: unknown): string {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function sheetRows(name: string): any[][] {
  const ws = wb.Sheets[name];
  if (!ws) throw new Error(`Missing tab ${name}`);
  return XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' }) as any[][];
}
function dumpCsv(tab: string, filename: string, startRow = 1): any[][] {
  const rows = sheetRows(tab).slice(startRow);
  const csv = rows.map((r) => r.map(csvEscape).join(',')).join('\n');
  writeFileSync(`${OUT_DIR}/${filename}`, '\uFEFF' + csv, 'utf8');
  return rows;
}

const EXPORTS: [string, string][] = [
  ['R1_Finance', 'pnl_r1_r0.csv'],
  ['R1_Ranking', 'ranking.csv'],
  ['R1_Results_benchmark', 'benchmark_kpis.csv'],
  ['R1_KPI', 'kpis_history.csv'],
  ['R1_Sales_customer', 'customers.csv'],
  ['R1_Sales_customer_product', 'customer_product.csv'],
  ['R1_SC_product', 'products_sc.csv'],
  ['R1_Sales_product', 'products_sales.csv'],
  ['R1_Pur_supplier', 'suppliers.csv'],
  ['R1_Pur_component', 'components_pur.csv'],
  ['R1_SC_component', 'components_sc.csv'],
  ['R1_Ops_mixing_bottling', 'ops_mixing_bottling.csv'],
  ['R1_Ops_warehousing', 'ops_warehousing.csv'],
  ['R1_Ops_warehousing_daily', 'ops_warehousing_daily.csv'],
  ['R1_SC_daily', 'sc_daily.csv'],
  ['R1_SC_weekly_demand', 'sc_weekly_demand.csv'],
  ['R1_Pur_decisionlog', 'decisions_pur.csv'],
  ['R1_Ops_decisionlog', 'decisions_ops.csv'],
  ['R1_Sales_decisionlog', 'decisions_sales.csv'],
  ['R1_SC_decisionlog', 'decisions_sc.csv'],
  ['R1_Inbox', 'inbox.csv'],
];

const data: Record<string, any[][]> = {};
for (const [tab, file] of EXPORTS) {
  data[tab] = dumpCsv(tab, file, 1); // skip row 1 title, keep row 2 header + body
}
console.log(`Đã xuất ${EXPORTS.length} file CSV vào ${OUT_DIR}/`);

// ==================== PRINT KEY EXTRACTED TABLES ====================
console.log('\n=== 1. R1_Ranking ===');
for (const r of data['R1_Ranking']) if (r.some((x) => String(x).trim() !== '')) console.log(' ', r.join(' | '));

console.log('\n=== 2. R1_Results_benchmark (15 KPI dải 80% đội) ===');
for (const r of data['R1_Results_benchmark']) if (r.some((x) => String(x).trim() !== '')) console.log(' ', r.join(' | '));

console.log('\n=== 3. R1_Finance (P&L + Investment + ROI) ===');
const finRows = data['R1_Finance'].slice(1).filter((r) => String(r[0]).trim() !== '');
for (const [idx, r] of finRows.entries()) {
  console.log(`  R${idx + 3}: ${String(r[0]).padEnd(46)} | R1=${String(r[1]).padStart(11)} | R0=${String(r[2]).padStart(11)} | diff=${String(r[3]).padStart(11)} | cap=${r[4]}`);
}

console.log('\n=== 4. R1_Sales_customer ===');
for (const r of data['R1_Sales_customer']) if (r.some((x) => String(x).trim() !== '')) console.log(' ', r.join(' | '));

console.log('\n=== 5. R1_SC_product ===');
for (const r of data['R1_SC_product']) if (r.some((x) => String(x).trim() !== '')) console.log(' ', r.join(' | '));

console.log('\n=== 6. R1_Pur_supplier & R1_SC_component ===');
for (const r of data['R1_Pur_supplier']) if (r.some((x) => String(x).trim() !== '')) console.log('  SUP:', r.join(' | '));
for (const r of data['R1_SC_component']) if (r.some((x) => String(x).trim() !== '')) console.log('  SC :', r.join(' | '));

console.log('\n=== 7. R1_Ops_mixing_bottling & R1_Ops_warehousing ===');
for (const r of data['R1_Ops_mixing_bottling']) if (r.some((x) => String(x).trim() !== '')) console.log('  LINE:', r.join(' | '));
for (const r of data['R1_Ops_warehousing']) if (r.some((x) => String(x).trim() !== '')) console.log('  WH  :', r.join(' | '));

console.log('\n=== 8. R1_Inbox (chỉ thư MỚI sau Round 1 hoặc liên quan R1) ===');
for (const r of data['R1_Inbox']) {
  if (r[0] === 'STT' || /có|yes|true|mới/i.test(String(r[5])) || /round 1|r1|result|bonus|penalty|contract|interval/i.test(String(r[4]) + String(r[6] ?? ''))) {
    console.log(' ', r.join(' | '));
  }
}

console.log('\n=== 9. DECISION LOGS (đã nộp thực tế) ===');
for (const tab of ['R1_Pur_decisionlog', 'R1_Ops_decisionlog', 'R1_Sales_decisionlog', 'R1_SC_decisionlog']) {
  console.log(`--- ${tab} ---`);
  for (const r of data[tab]) if (r.some((x) => String(x).trim() !== '')) console.log(' ', r.filter((x) => String(x).trim() !== '').join(' | '));
}

// ==================== CONSISTENCY CHECKS ====================
console.log('\n=== 10. KIỂM NHẤT QUÁN TÀI CHÍNH & THƯỞNG SL ===');
// R1_Finance có tên trùng ('Super', 'Convi', 'SAVE') dưới 2 mục cha khác nhau → gắn parent theo cấp (col 4 = level)
interface FinRec { idx: number; label: string; parent: string | null; level: number; r1: number; r0: number; diff: number }
const finRecs: FinRec[] = [];
const stack: { level: number; label: string }[] = [];
for (const [i, r] of finRows.entries()) {
  const label = String(r[0]).trim();
  const level = Number(r[4]);
  while (stack.length && stack[stack.length - 1].level >= level) stack.pop();
  const parent = stack.length ? stack[stack.length - 1].label : null;
  finRecs.push({ idx: i + 3, label, parent, level, r1: Number(r[1]), r0: Number(r[2]), diff: Number(r[3]) });
  stack.push({ level, label });
}
const findFin = (label: string, parent?: string | null): number => {
  const hit = finRecs.find((x) => x.label === label && (parent === undefined || x.parent === parent));
  return hit ? hit.r1 : NaN;
};
const f1 = (k: string, p?: string | null) => findFin(k, p);

const contractedSum = f1('Super', 'Contracted sales revenue') + f1('Convi', 'Contracted sales revenue') + f1('SAVE', 'Contracted sales revenue');
const bonusSum = f1('Super', 'Service level') + f1('Convi', 'Service level') + f1('SAVE', 'Service level');
const realizedCheck = contractedSum + bonusSum;
console.log(`  Contracted sum = ${contractedSum} vs row '${f1('Contracted sales revenue')}' (diff ${contractedSum - f1('Contracted sales revenue')})`);
console.log(`  Bonus/Penalty sum = ${bonusSum} vs row '${f1('Bonus or penalties')}' (diff ${bonusSum - f1('Bonus or penalties')})`);
console.log(`  Realized rev = ${realizedCheck} vs row '${f1('Realized revenue')}' (diff ${realizedCheck - f1('Realized revenue')})`);
console.log(`  COGS = Purchase(${f1('Purchase value')}) + Prod(${f1('Production costs')}) = ${f1('Purchase value') + f1('Production costs')} vs row '${f1('Cost of goods sold')}' (diff ${f1('Purchase value') + f1('Production costs') - f1('Cost of goods sold')})`);
console.log(`  Gross margin = Realized(${f1('Realized revenue')}) - COGS(${f1('Cost of goods sold')}) = ${f1('Realized revenue') - f1('Cost of goods sold')} vs row '${f1('Gross margin')}' (diff ${f1('Realized revenue') - f1('Cost of goods sold') - f1('Gross margin')})`);
console.log(`  OP = GM(${f1('Gross margin')}) - Indirect(${f1('Indirect cost')}) = ${f1('Gross margin') - f1('Indirect cost')} vs row '${f1('Operating profit')}' (diff ${f1('Gross margin') - f1('Indirect cost') - f1('Operating profit')})`);
const invSum = f1('Fixed') + f1('Stock') + f1('Machines') + f1('Payment terms');
console.log(`  Investment = Fixed(${f1('Fixed')}) + Stock(${f1('Stock')}) + Machines(${f1('Machines')}) + PT(${f1('Payment terms')}) = ${invSum} vs row '${f1('Investment')}' (diff ${invSum - f1('Investment')})`);
const roiCalc = f1('Operating profit') / f1('Investment');
console.log(`  ROI = OP / Inv = ${(roiCalc * 100).toFixed(4)}% vs sheet '${(f1('ROI') * 100).toFixed(4)}%' (diff ${((roiCalc - f1('ROI')) * 100).toFixed(4)} pts)`);

const indLvl2 = finRecs.filter((x) => x.parent === 'Indirect cost');
const indLvl2Sum = indLvl2.reduce((s, x) => s + x.r1, 0);
console.log(`  Indirect level-2 sum (${indLvl2.map((x) => `${x.label}=${x.r1}`).join(', ')}) = ${indLvl2Sum} vs Indirect cost ${f1('Indirect cost')} (diff ${indLvl2Sum - f1('Indirect cost')})`);
const pvSubs = finRecs.filter((x) => x.parent === 'Purchase value');
const pvSum = pvSubs.reduce((s, x) => s + x.r1, 0);
console.log(`  Purchase value sub-lines sum = ${pvSum} vs row ${f1('Purchase value')} (diff ${pvSum - f1('Purchase value')})`);
const prodSubs = finRecs.filter((x) => x.parent === 'Production costs');
const prodSum = prodSubs.reduce((s, x) => s + x.r1, 0);
console.log(`  Production costs sub-lines sum = ${prodSum} vs row ${f1('Production costs')} (diff ${prodSum - f1('Production costs')})`);
const stockCostSubs = finRecs.filter((x) => x.parent === 'Stock costs');
console.log(`  Stock costs sub-lines sum = ${stockCostSubs.reduce((s, x) => s + x.r1, 0)} vs row ${f1('Stock costs')}`);
const spaceSubs = finRecs.filter((x) => x.parent === 'Space');
console.log(`  Space sub-lines sum = ${spaceSubs.reduce((s, x) => s + x.r1, 0)} vs row ${f1('Space')}`);
const handlingSubs = finRecs.filter((x) => x.parent === 'Handling costs');
console.log(`  Handling sub-lines sum = ${handlingSubs.reduce((s, x) => s + x.r1, 0)} vs row ${f1('Handling costs')}`);
const overheadSubs = finRecs.filter((x) => x.parent === 'Overhead costs');
console.log(`  Overhead sub-lines sum = ${overheadSubs.reduce((s, x) => s + x.r1, 0)} vs row ${f1('Overhead costs')}`);

// Check customer bonus formula: ½ × (CI_table(SL_achieved) − CI_table(SL_promised)) × contracted ÷ CI_promised
console.log('\n  Kiểm công thức thưởng SL khách (bảng CI round0.json):');
const custHdr = data['R1_Sales_customer'][0];
const slOlCol = custHdr.indexOf('Service level (order lines)');
const attCiCol = custHdr.indexOf('Attained contract index');
const revCol = custHdr.indexOf('Revenue');
for (const row of data['R1_Sales_customer'].slice(1)) {
  const cu = String(row[0]).trim();
  if (!cu) continue;
  const k = d0.sales.contracts.find((x) => x.customer === cu)!;
  const f = salesSlCurve(cu, k.serviceLevel, k.contractIndex, d0)!;
  // Read promised SL & CI directly from R1_Sales_decisionlog (not r1Json!)
  const dlRows = data['R1_Sales_decisionlog'];
  const ciProm = Number(dlRows.find((r) => r[0] === cu && r[1] === 'Contract index')![2]);
  const slProm = Number(dlRows.find((r) => r[0] === cu && r[1] === 'Service level (%)')![2]) / 100;
  const slAch = Number(row[slOlCol]);
  const attCi = Number(row[attCiCol]);
  const contracted = f1(cu, 'Contracted sales revenue');
  const bonusGame = f1(cu, 'Service level');
  const dCi = f(slAch)! - f(slProm)!;
  const bonusHalf = 0.5 * dCi * contracted / ciProm;
  const shareActual = (bonusGame * ciProm) / (contracted * dCi);
  const attCiCalc = ciProm + 0.5 * dCi;
  console.log(`    ${cu.padEnd(6)}: SL=${(slAch * 100).toFixed(2)}% (hứa ${slProm * 100}%), CI hứa=${ciProm}, ΔCI_bảng=${dCi.toFixed(5)} | thưởng ½=€${bonusHalf.toFixed(0)} vs game=€${bonusGame} (lệch €${(bonusHalf - bonusGame).toFixed(0)}, tỷ lệ thật=${shareActual.toFixed(4)}) | attCI tính=${attCiCalc.toFixed(4)} vs game=${attCi} | rev_tab=${row[revCol]} vs fin=${contracted + bonusGame}`);
}

// ==================== CROSS-CHECK VS src/data/official/round1_results.json ====================
console.log('\n=== 11. ĐỐI CHIẾU EXCEL VS src/data/official/round1_results.json ===');
let jsonDiffs = 0;
if (finRecs.length !== r1Json.finance.length) {
  console.log(`  Finance length mismatch: xlsx=${finRecs.length} vs json=${r1Json.finance.length}`);
  jsonDiffs++;
}
for (let i = 0; i < finRecs.length; i++) {
  const x = finRecs[i], j = r1Json.finance[i];
  if (!j || x.label !== j.label || x.parent !== j.parent || Math.abs(x.r1 - j.r1) > 1e-6 || Math.abs(x.r0 - j.r0) > 1e-6) {
    console.log(`  DIFF finance[${i}]: xlsx=(${x.parent}/${x.label}: r1=${x.r1}, r0=${x.r0}) vs json=(${j?.parent}/${j?.label}: r1=${j?.r1}, r0=${j?.r0})`);
    jsonDiffs++;
  }
}
console.log(`  Finance JSON diffs (checked ${finRecs.length} rows including parent/r1/r0): ${jsonDiffs}`);

// Cross-check customers, products, components, line, warehouses, ranking
let otherDiffs = 0;
const chk = (name: string, a: any, b: any, tol = 1e-6) => {
  const eq = typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) <= tol : String(a) === String(b);
  if (!eq) { console.log(`  DIFF ${name}: xlsx=${a} vs json=${b}`); otherDiffs++; }
};
chk('ranking.roi', f1('ROI'), r1Json.ranking.roi);
for (const row of data['R1_Sales_customer'].slice(1)) {
  const cu = String(row[0]).trim(); if (!cu) continue;
  const jc = r1Json.customers[cu];
  chk(`cust.${cu}.attainedCi`, Number(row[1]), jc.attainedCi);
  chk(`cust.${cu}.slPieces`, Number(row[2]), jc.slPieces);
  chk(`cust.${cu}.slOrderLines`, Number(row[3]), jc.slOrderLines);
  chk(`cust.${cu}.revenue`, Number(row[6]), jc.revenue);
  chk(`cust.${cu}.attainedShelfLife`, Number(row[12]), jc.attainedShelfLife);
  chk(`cust.${cu}.contracted`, f1(cu, 'Contracted sales revenue'), jc.contracted);
  chk(`cust.${cu}.bonus`, f1(cu, 'Service level'), jc.bonus);
}
const SKU_MAP: Record<string, string> = {
  'Fressie Orange 1 liter': 'Orange 1L',
  'Fressie Orange/Mango 1 liter': 'Mango 1L',
  'Fressie Orange/Mango+C 1L': 'C-power 1L',
  'Fressie Orange PET': 'Orange PET',
  'Fressie Orange/C-power PET': 'C-power PET',
  'Fressie Orange/Mango PET': 'Mango PET',
};
for (const row of data['R1_SC_product'].slice(1)) {
  const p = SKU_MAP[String(row[1]).trim()]; if (!p) continue;
  const jp = r1Json.products[p];
  chk(`prod.${p}.demand`, Number(row[2]), jp.demandPerWeek);
  chk(`prod.${p}.slPieces`, Number(row[3]), jp.slPieces);
  chk(`prod.${p}.slOrderLines`, Number(row[4]), jp.slOrderLines);
  chk(`prod.${p}.stockWeeks`, Number(row[5]), jp.stockWeeks);
  chk(`prod.${p}.stockValue`, Number(row[6]), jp.stockValue);
  chk(`prod.${p}.obsolete`, Number(row[9]), jp.obsolete);
  chk(`prod.${p}.adherence`, Number(row[16]), jp.adherence);
}
const COMP_MAP: Record<string, string> = { 'Pack 1L': 'Pack', 'PET': 'PET', 'Orange': 'Orange', 'Mango': 'Mango', 'Vitamin C': 'Vitamin C' };
for (const row of data['R1_SC_component'].slice(1)) {
  const c = COMP_MAP[String(row[0]).trim()]; if (!c) continue;
  const jc = r1Json.components[c];
  chk(`comp.${c}.reliability`, Number(row[1]), jc.reliability);
  chk(`comp.${c}.stockWeeks`, Number(row[3]), jc.stockWeeks);
  chk(`comp.${c}.stockValue`, Number(row[4]), jc.stockValue);
  chk(`comp.${c}.availability`, Number(row[8]), jc.availability);
  chk(`comp.${c}.demandPerWeek`, Number(row[6]), jc.demandPerWeek);
  chk(`comp.${c}.amountPurchased`, Number(row[10]), jc.amountPurchased);
}
const lineRow = data['R1_Ops_mixing_bottling'].find((r) => r[0] === 'Swiss Fill 1')!;
chk('line.run', Number(lineRow[1]), r1Json.line.run);
chk('line.changeover', Number(lineRow[2]), r1Json.line.changeover);
chk('line.breakdown', Number(lineRow[3]), r1Json.line.breakdown);
chk('line.unused', Number(lineRow[4]), r1Json.line.unused);
chk('line.overtime', Number(lineRow[5]), r1Json.line.overtime);
chk('line.adherence', Number(lineRow[12]), r1Json.line.adherence);
const rmRow = data['R1_Ops_warehousing'].find((r) => r[0] === 'Raw materials warehouse')!;
const fgRow = data['R1_Ops_warehousing'].find((r) => r[0] === 'Finished goods warehouse')!;
const tyRow = data['R1_Ops_warehousing'].find((r) => r[0] === 'Outsourcing tank yard')!;
chk('wh.rm.usage', Number(rmRow[2]), r1Json.warehouses.rm.usage);
chk('wh.rm.overflow', Number(rmRow[4]), r1Json.warehouses.rm.overflow);
chk('wh.rm.hoursPerWeek', Number(rmRow[7]), r1Json.warehouses.rm.hoursPerWeek);
chk('wh.rm.flexFte', Number(rmRow[8]), r1Json.warehouses.rm.flexFte);
chk('wh.fg.usage', Number(fgRow[2]), r1Json.warehouses.fg.usage);
chk('wh.fg.overflow', Number(fgRow[4]), r1Json.warehouses.fg.overflow);
chk('wh.fg.hoursPerWeek', Number(fgRow[7]), r1Json.warehouses.fg.hoursPerWeek);
chk('wh.fg.flexFte', Number(fgRow[8]), r1Json.warehouses.fg.flexFte);
chk('wh.tankYardTankDaysPerWeek', Number(tyRow[9]), r1Json.warehouses.tankYardTankDaysPerWeek);
// Check R1_KPI parsing quirk in round1_results.json
const junkKpis = (r1Json.kpis ?? []).filter((k: any) => k.kpi === 'True' || k.kpi === 'False' || k.kpi === 'Purchasing');
console.log(`  Other JSON diffs (customers/products/components/line/warehouses): ${otherDiffs}`);
console.log(`  JSON kpis total=${r1Json.kpis?.length}, junk entries (bảng 2 của R1_KPI bị ghép nhầm cột)=${junkKpis.length}`);

// ==================== CROSS-CHECK DECISION LOGS VS notes/round1_official_patch.json ====================
console.log('\n=== 12. ĐỐI CHIẾU DECISION LOG GAME VS notes/round1_official_patch.json ===');
process.env.OFFICIAL = '1';
const { apply } = await import('../../../scripts/eval');
const patched = apply(patchJson);
const toBool = (v: any) => String(v).trim().toLowerCase() === 'true' || String(v).trim().toLowerCase() === 'yes';
let decDiffs = 0;
const chkDec = (k: string, gameVal: any, patchVal: any) => {
  const eq = typeof gameVal === 'number' && typeof patchVal === 'number'
    ? Math.abs(gameVal - patchVal) < 1e-6
    : typeof gameVal === 'boolean' && typeof patchVal === 'boolean'
    ? gameVal === patchVal
    : String(gameVal).toLowerCase() === String(patchVal).toLowerCase();
  if (!eq) { console.log(`  DIFF decision ${k}: game='${gameVal}' vs patch='${patchVal}'`); decDiffs++; }
};
// Ops
const opsDl = data['R1_Ops_decisionlog'];
const opsGet = (sec: string, item: string) => opsDl.find((r) => r[0] === sec && r[1] === item)?.[2];
chkDec('ops.rmPalletLocations', Number(opsGet('Raw materials warehouse', 'Number of pallet locations')), patched.ops.rmPalletLocations);
chkDec('ops.rmFte', Number(opsGet('Raw materials warehouse', 'Number of permanent employees (FTE)')), patched.ops.rmFte);
chkDec('ops.intakeDays', Number(opsGet('Raw materials warehouse', 'Intake time (days)')), patched.ops.intakeDays);
const pmMap: Record<string, string> = { 'None': 'None', 'A little': 'Minimal', 'Minimal': 'Minimal', 'Medium': 'Medium', 'Much': 'High' };
chkDec('ops.preventiveMaintenance', pmMap[String(opsGet('General settings', 'Preventive maintenance'))] ?? opsGet('General settings', 'Preventive maintenance'), patched.ops.preventiveMaintenance);
chkDec('ops.breakdownTraining', toBool(opsGet('General settings', 'Solve breakdowns training')), patched.ops.breakdownTraining);
chkDec('ops.shifts', Number(opsGet('Line settings', 'Number of shifts')), patched.ops.shifts);
chkDec('ops.smed', toBool(opsGet('Line settings', 'SMED action')), patched.ops.smed);
chkDec('ops.increaseSpeed', toBool(opsGet('Line settings', 'Increase speed')), patched.ops.increaseSpeed);
chkDec('ops.fgPalletLocations', Number(opsGet('Finished goods warehouse', 'Number of pallet locations')), patched.ops.fgPalletLocations);
chkDec('ops.fgFte', Number(opsGet('Finished goods warehouse', 'Number of permanent employees (FTE)')), patched.ops.fgFte);
const supToComp: Record<string, string> = { 'Tight': 'Pack', 'Transparant': 'PET', 'Squeeze': 'Orange', 'Bio Mango': 'Mango', 'C Plus Plus': 'Vitamin C' };
for (const [sup, comp] of Object.entries(supToComp)) {
  chkDec(`ops.rmInspection.${comp}`, toBool(opsGet('Per supplier', sup)), (patched.ops.rmInspection as any)[comp]);
}
// Purchasing
const purDl = data['R1_Pur_decisionlog'];
for (const comp of ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'] as const) {
  const rows = purDl.filter((r) => r[0] === comp);
  const sup = String(rows[0][2] || rows[0][1]).trim();
  const get = (item: string) => rows.find((r) => r[1] === item)?.[2];
  chkDec(`pur.supplier.${comp}`, sup, patched.purchasing.suppliers[comp]);
  chkDec(`pur.${comp}.transport`, get('Transport mode'), patched.purchasing.terms[comp].transport);
  chkDec(`pur.${comp}.tradeUnit`, get('Trade unit'), patched.purchasing.terms[comp].tradeUnit);
  chkDec(`pur.${comp}.quality`, get('Quality'), patched.purchasing.terms[comp].quality);
  chkDec(`pur.${comp}.deliveryWindow`, get('Delivery window'), patched.purchasing.terms[comp].deliveryWindow);
  chkDec(`pur.${comp}.paymentTermWeeks`, Number(get('Payment term (weeks)')), patched.purchasing.terms[comp].paymentTermWeeks);
  chkDec(`pur.${comp}.agreedReliability`, Number(get('Agreed delivery reliability (%)')), patched.purchasing.terms[comp].agreedReliability);
}
// Sales
const salesDl = data['R1_Sales_decisionlog'];
chkDec('sales.shortageRule', salesDl.find((r) => r[1] === 'Shortage rule')?.[2], patched.sales.shortageRule);
for (const cu of ['Super', 'Convi', 'SAVE']) {
  const get = (item: string) => salesDl.find((r) => r[0] === cu && r[1] === item)?.[2];
  chkDec(`sales.${cu}.serviceLevel`, Number(get('Service level (%)')) / 100, patched.sales.customers[cu].serviceLevel);
  chkDec(`sales.${cu}.shelfLife`, Number(get('Shelf life (%)')) / 100, patched.sales.customers[cu].shelfLife);
  chkDec(`sales.${cu}.paymentTermWeeks`, Number(get('Payment term (weeks)')), patched.sales.customers[cu].paymentTermWeeks);
  chkDec(`sales.${cu}.tradeUnit`, get('Trade unit'), patched.sales.customers[cu].tradeUnit);
  chkDec(`sales.${cu}.orderDeadline`, String(get('Order deadline')).replace(/ pm$/i, ''), patched.sales.customers[cu].orderDeadline);
  chkDec(`sales.${cu}.promotionalPressure`, get('Promotional pressure'), patched.sales.customers[cu].promotionalPressure);
  chkDec(`sales.${cu}.promotionHorizon`, get('Promotion horizon'), patched.sales.customers[cu].promotionHorizon);
}
// SC
const scDl = data['R1_SC_decisionlog'];
chkDec('sc.frozenWeeks', Number(scDl.find((r) => r[1] === 'Frozen period of production (weeks)')?.[2]), patched.sc.frozenPeriodWeeks);
for (const [label, comp] of Object.entries(COMP_MAP)) {
  const row = scDl.find((r) => r[0] === 'Stock management components' && r[1] === label)!;
  chkDec(`sc.comp.${comp}.ss`, Number(row[2]), (patched.sc.components as any)[comp].safetyStockWeeks);
  chkDec(`sc.comp.${comp}.lot`, Number(row[3]), (patched.sc.components as any)[comp].lotSizeWeeks);
}
for (const [label, sku] of Object.entries(SKU_MAP)) {
  const row = scDl.find((r) => r[0] === 'Stock management finished goods' && r[1] === label)!;
  chkDec(`sc.prod.${sku}.interval`, Number(row[2]), (patched.sc.products as any)[sku].productionIntervalDays);
  chkDec(`sc.prod.${sku}.ss`, Number(row[3]), (patched.sc.products as any)[sku].safetyStockWeeks);
}
console.log(`  Decision diffs (game decisionlog vs apply(round1_official_patch.json)): ${decDiffs}`);

// ==================== EXTRA DIAGNOSTICS: DAILY & WEEKLY DEMAND & KPI HISTORY ====================
console.log('\n=== 13. THỐNG KÊ NGÀY / TUẦN & LỊCH SỬ KPI ===');
const whDaily = data['R1_Ops_warehousing_daily'].slice(1).filter((r) => r[0] !== '');
console.log(`  Ops_warehousing_daily header: ${data['R1_Ops_warehousing_daily'][0].join(' | ')}`);
console.log(`  Ops_warehousing_daily rows: ${whDaily.length}`);
const colsWh = data['R1_Ops_warehousing_daily'][0];
for (let c = 1; c < colsWh.length; c++) {
  const vals = whDaily.map((r) => Number(r[c])).filter((v) => !Number.isNaN(v));
  const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
  const max = Math.max(...vals), min = Math.min(...vals);
  const pos = vals.filter((v) => v > 0).length;
  console.log(`    ${String(colsWh[c]).padEnd(36)}: avg=${avg.toFixed(1)}, min=${min.toFixed(1)}, max=${max.toFixed(1)}, >0 days=${pos}/${vals.length}`);
}
const scDailyHdr = data['R1_SC_daily'][0];
const scDaily = data['R1_SC_daily'].slice(1).filter((r) => r[0] !== '');
console.log(`  SC_daily rows: ${scDaily.length}, cols: ${scDailyHdr.join(' | ')}`);
for (let c = 1; c < scDailyHdr.length; c++) {
  const vals = scDaily.map((r) => Number(r[c])).filter((v) => !Number.isNaN(v));
  const zeros = vals.filter((v) => v <= 0).length;
  const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
  console.log(`    ${String(scDailyHdr[c]).padEnd(34)}: avg=${avg.toFixed(0)}, min=${Math.min(...vals).toFixed(0)}, max=${Math.max(...vals).toFixed(0)}, zeroDays=${zeros}`);
}
const wdHdr = data['R1_SC_weekly_demand'][0];
const wdRows = data['R1_SC_weekly_demand'].slice(1).filter((r) => r[0] !== '');
console.log(`  SC_weekly_demand rows: ${wdRows.length}, cols: ${wdHdr.join(' | ')}`);
for (let c = 1; c < wdHdr.length; c++) {
  const vals = wdRows.map((r) => Number(r[c])).filter((v) => !Number.isNaN(v));
  const avg = vals.reduce((s, v) => s + v, 0) / vals.length;
  const sd = Math.sqrt(vals.reduce((s, v) => s + (v - avg) ** 2, 0) / (vals.length - 1));
  console.log(`    ${String(wdHdr[c]).padEnd(34)}: mean=${avg.toFixed(0)}, sd=${sd.toFixed(0)}, CV=${(sd / avg).toFixed(3)}`);
}
console.log('\n  R1_KPI (các KPI đang theo dõi R-2..R1):');
for (const r of data['R1_KPI']) if (r.some((x) => String(x).trim() !== '')) console.log('   ', r.join(' | '));
