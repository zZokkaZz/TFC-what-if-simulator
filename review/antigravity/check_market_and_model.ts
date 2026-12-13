import XLSX from 'xlsx';
import fs from 'node:fs';
import officialData from '../../src/data/official/round0.json';
import { apply, BASE } from '../../scripts/eval';
import { simulate } from '../../src/model/simulate';
import type { Round0Data } from '../../src/data/types';

const wb0 = XLSX.readFile('data/official/TFC_Official_R0.xlsx');
const wb1 = XLSX.readFile('data/official/TFC_Official_R1.xlsx');
const rowsOf = (wb: XLSX.WorkBook, name: string) => XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1, raw: true, defval: null }) as any[][];

const pm0 = rowsOf(wb0, 'R0_Pur_market');
const pm1 = rowsOf(wb1, 'R1_Pur_market');
console.log('R0_Pur_market headers:', pm0[1]);
console.log('R1_Pur_market headers:', pm1[1]);
console.log('R1_Pur_market Transparant:', pm1.find((r) => r[1] === 'Transparant')?.slice(0, 18));
console.log('R1_Pur_market Squeeze:', pm1.find((r) => r[1] === 'Squeeze')?.slice(0, 18));
console.log('R1_Pur_market C Plus Plus:', pm1.find((r) => r[1] === 'C Plus Plus')?.slice(0, 18));

// Compare market in round0.json with R0_Pur_market
const d = officialData as unknown as Round0Data;
let marketJsonMismatch = 0;
for (let r = 2; r < pm0.length; r++) {
  const row = pm0[r];
  if (!row[1]) continue;
  const comp = row[0] === 'Pack 1L' ? 'Pack' : row[0];
  const sup = row[1];
  const m = d.purchasing.market.find((x) => x.component === comp && x.supplier === sup);
  const sp = d.purchasing.specs.find((x) => x.component === comp && x.supplier === sup);
  if (!m || !sp) {
    console.log('Missing market/spec:', comp, sup);
    marketJsonMismatch++;
    continue;
  }
  if (Math.abs(m.contractIndex - Number(row[3])) > 1e-9 || m.quality !== row[4] || m.leadTimeDays !== Number(row[6]) || m.tradeUnit !== row[12] || Math.abs(m.agreedReliability * 100 - Number(row[14])) > 1e-9) {
    console.log('Market mismatch:', comp, sup, row.slice(0, 16), m);
    marketJsonMismatch++;
  }
}
console.log('Market vs JSON mismatches:', marketJsonMismatch);

// Simulate patch and inspect exact Purchasing & Sales CIs + component & SKU breakdown
const patch = JSON.parse(fs.readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
const inp = apply(patch);
const res = simulate(inp, d);
console.log('\n=== SIMULATE(PATCH) PURCHASING ===');
console.log(res.purchasing.components.map((c) => ({
  key: c.key, sup: c.supplier, ci: c.ci, ciR0: c.ciR0, rel: c.reliability, rej: c.rejection,
  pricePaid: c.pricePaid, purchaseValue: c.purchaseValue, transport: c.transportCost
})));
console.log('\n=== SIMULATE(PATCH) SALES ===');
console.log(res.sales.customers.map((c) => ({
  cust: c.customer, ci: c.ci, ciR0: c.ciR0, attainedCi: c.attainedCi,
  slOl: c.slOrderLines, promised: c.promised, contracted: c.contracted, penalty: c.penalty, rev: c.revenue
})));
console.log('\n=== SIMULATE(PATCH) SC PRODUCTS ===');
console.log(res.sc.products.map((p) => ({
  sku: p.sku, name: d.meta.skuNames?.[p.sku], slPieces: p.slPiecesEst, slOl: p.slOrderLinesEst,
  slOlCons: p.slOrderLinesEstCons, obs: p.obsoleteEst, maxAge: p.maxAgeWeeks, allowedAge: p.allowedAgeWeeks
})));
console.log('\n=== SIMULATE(PATCH) SC COMPONENTS ===');
console.log(res.sc.components.map((c) => ({
  key: c.key, avail: c.availability, rel: c.reliability, orderUnits: c.orderUnits, deliveries: c.deliveriesPerRound
})));
console.log('\n=== SIMULATE(PATCH) OPS LINE & WH ===');
console.log('line:', res.ops.line);
console.log('rm:', { cap: res.ops.rm.capacity, avg: res.ops.rm.avgPallets, peak: res.ops.rm.peakPallets, over: res.ops.rm.overflowCost, flex: res.ops.rm.flexCost, daysAbove: res.ops.rm.daysAboveFixed });
console.log('fg:', { cap: res.ops.fg.capacity, avg: res.ops.fg.avgPallets, peak: res.ops.fg.peakPallets, over: res.ops.fg.overflowCost, flex: res.ops.fg.flexCost, daysAbove: res.ops.fg.daysAboveFixed });
