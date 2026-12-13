import XLSX from 'xlsx';
import fs from 'node:fs';
import officialData from '../../src/data/official/round0.json';
import { apply } from '../../scripts/eval';
import { simulate } from '../../src/model/simulate';
import type { Round0Data } from '../../src/data/types';

const d = officialData as unknown as Round0Data;
const patch = JSON.parse(fs.readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
const inp = apply(patch);
const res = simulate(inp, d);

console.log('=== PURCHASING CI IN MODEL VS MUC 8 ===');
for (const c of res.purchasing.components) {
  console.log(c.key, c.supplier, 'contractIndex:', c.contractIndex.toFixed(4), 'basis:', c.ciBasis);
}

console.log('=== SALES CI IN MODEL VS MUC 8 ===');
for (const c of res.sales.customers) {
  console.log(c.customer, 'contractIndex:', c.contractIndex.toFixed(4), 'basis:', c.ciBasis);
}

console.log('=== CHECK ALL MUC 8 ITEMS VS PATCH ===');
console.log('ops:', inp.ops);
console.log('sc.components:', inp.sc.components);
console.log('sc.frozenPeriodWeeks:', inp.sc.frozenPeriodWeeks, 'R0:', d.supplyChain.frozenPeriodWeeks);
console.log('sc.products:', inp.sc.products);
console.log('sales.shortageRule:', inp.sales.shortageRule);
console.log('sales.customers:', inp.sales.customers);

// Check R0_Ops_machines & R0_Sales_customer_product vs JSON
const wb0 = XLSX.readFile('data/official/TFC_Official_R0.xlsx');
const rowsOf = (name: string) => XLSX.utils.sheet_to_json(wb0.Sheets[name], { header: 1, raw: true, defval: null }) as any[][];
console.log('\n=== R0_Ops_machines ===');
console.log(rowsOf('R0_Ops_machines').slice(0, 20));
console.log('JSON mixers:', d.ops.mixers.map((m) => ({ name: m.name, min: m.minBatchL, max: m.maxBatchL, fee: m.annualFee, var: m.costPerRunHour, inv: m.investment })));
console.log('JSON lines:', d.ops.lines.map((l) => ({ name: l.name, speed: l.speedLph, crew: l.workersPerShift, fee: l.annualFee, inv: l.investment, fCo: l.formulaChangeoverH, sCo: l.sizeChangeoverH, tol: l.tolerance, loss: l.startupLoss })));

const cp = rowsOf('R0_Sales_customer_product');
console.log('\n=== R0_Sales_customer_product header + count ===');
console.log(cp.slice(0, 5));
console.log('JSON customerProduct count:', d.sales.customerProduct.length);
