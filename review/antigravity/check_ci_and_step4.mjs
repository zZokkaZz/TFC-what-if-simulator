import XLSX from 'xlsx';
import fs from 'node:fs';

const wb0 = XLSX.readFile('data/official/TFC_Official_R0.xlsx');
const wb1 = XLSX.readFile('data/official/TFC_Official_R1.xlsx');
const j = JSON.parse(fs.readFileSync('src/data/official/round0.json', 'utf8'));
const patchObj = JSON.parse(fs.readFileSync('notes/round1_official_patch.json', 'utf8'))[0];
const patch = patchObj.patch;

console.log('=== SAMPLE ciTables.sales (first 20 + orderDeadline) ===');
console.log(j.ciTables.sales.filter((x) => x.field === 'orderDeadline' || x.customer === 'Super').slice(0, 25));

console.log('=== SAMPLE ciTables.purchasing (unique fields & Transparant) ===');
console.log('fields:', [...new Set(j.ciTables.purchasing.map((x) => x.field))]);
console.log('Transparant:', j.ciTables.purchasing.filter((x) => x.supplier === 'Transparant'));
console.log('ciTables.purchasing count by supplier:', Object.entries(
  j.ciTables.purchasing.reduce((acc, x) => { acc[x.supplier] = (acc[x.supplier] || 0) + 1; return acc; }, {})
));

// Compare R0_SC_component vs AN_Component, R0_Pur_supplier vs AN_Supplier, R0_Sales_product vs AN_Product, R0_Ops_mixing_bottling vs AN_Mixers
const rowsOf = (wb, name) => XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: null });
const anComp = rowsOf(wb0, 'AN_Component');
const scComp = rowsOf(wb0, 'R0_SC_component');
console.log('\n=== AN_Component R0 vs R0_SC_component ===');
console.log('AN_Component headers:', anComp[1]);
for (const r of anComp.filter((x) => x[0] === 0)) console.log('AN R0:', r);

console.log('\n=== AN_Mixers R0 vs R0_Ops_mixing_bottling ===');
const anMix = rowsOf(wb0, 'AN_Mixers');
console.log('AN_Mixers:', anMix);

console.log('\n=== R0_Pur_market vs R1_Pur_market vs JSON market ===');
const purM0 = rowsOf(wb0, 'R0_Pur_market');
const purM1 = rowsOf(wb1, 'R1_Pur_market');
console.log('R0_Pur_market rows:', purM0.length, 'R1_Pur_market rows:', purM1.length, 'JSON market len:', j.purchasing.market.length);
console.log('R0_Pur_market sample header + rows 0..8:', purM0.slice(0, 9));
console.log('R1_Pur_market sample header + rows 0..8:', purM1.slice(0, 9));

// Step 4: Check phuong_an.md Section 8 vs round1_official_patch.json vs meta.skuNames vs R1 decisions
console.log('\n=== STEP 4: PATCH VS R0 BASELINE VS SKU NAMES ===');
console.log('meta.skuNames:', j.meta.skuNames);
console.log('products in round0.json:', j.products.map((p) => ({ key: p.key, name: p.name })));
console.log('patch.sc.products:', patch.sc.products);
console.log('R0 supplyChain.products:', j.supplyChain.products);
console.log('patch.ops:', patch.ops);
console.log('R0 ops.decisions:', j.ops.decisions);
console.log('patch.sc.components:', patch.sc.components);
console.log('R0 supplyChain.components:', j.supplyChain.components);
console.log('patch.purchasing:', patch.purchasing);
console.log('patch.sales:', patch.sales);
