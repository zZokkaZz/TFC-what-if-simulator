/** In bảng điền game đầy đủ (mọi ô, theo phòng) cho các patch so với round gốc (BASE_ROUND, mặc định R2). Chạy: npx tsx scripts/plan-table.ts TÊN=file.json ... */
import { readFileSync } from 'node:fs';
import data from '../src/data/round0.json';
import type { Inputs } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { apply, BASE, BASE_ROUND } from './eval';
const d = data as any;
const plans = process.argv.slice(2).map((a) => { const [n, f] = a.split('='); return { n, i: apply(JSON.parse(readFileSync(f, 'utf8'))) as Inputs }; });
const all = [{ n: `R${BASE_ROUND}`, i: BASE }, ...plans];
const res = all.map((p) => simulate(p.i, d));
const pct = (x: number) => `${Math.round(x * 1000) / 10}`.replace('.', ',');
const num = (x: number) => `${x}`.replace('.', ',');
const rows: [string, string, (i: Inputs, k: number) => string][] = [];
const add = (dept: string, f: string, g: (i: Inputs, k: number) => string) => rows.push([dept, f, g]);
for (const c of ['Food & Groceries', 'LAND Market', "Dominick's"]) {
  add('Sales', `${c}: Service level hứa (%) / type`, (i) => `${pct(i.sales.customers[c].serviceLevel)} / ${i.sales.customers[c].serviceLevelType}`);
  add('Sales', `${c}: Shelf life (%)`, (i) => pct(i.sales.customers[c].shelfLife));
  add('Sales', `${c}: Order deadline`, (i) => i.sales.customers[c].orderDeadline);
  add('Sales', `${c}: Trade unit`, (i) => i.sales.customers[c].tradeUnit.replace(' (outer box)', ''));
  add('Sales', `${c}: Payment term (tuần)`, (i) => num(i.sales.customers[c].paymentTermWeeks));
  add('Sales', `${c}: Promotion / horizon`, (i) => `${i.sales.customers[c].promotionalPressure} / ${i.sales.customers[c].promotionHorizon}`);
  add('Sales', `${c}: → CI phải thấy khi Calculate`, (_i, k) => res[k].sales.customers.find((x) => x.customer === c)!.contractIndex.toFixed(4).replace('.', ','));
}
add('Sales', 'Shortage rule / thứ tự', (i) => `${i.sales.shortageRule}: ${i.sales.customerPriority.join(' > ')}`);
for (const c of ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'] as const) {
  add('Purchasing', `${c}: NCC`, (i) => i.purchasing.suppliers[c]);
  add('Purchasing', `${c}: Trade unit / transport`, (i) => `${i.purchasing.terms[c].tradeUnit} / ${i.purchasing.terms[c].transport}`);
  add('Purchasing', `${c}: Quality / delivery window`, (i) => `${i.purchasing.terms[c].quality} / ${i.purchasing.terms[c].deliveryWindow}`);
  add('Purchasing', `${c}: Payment term / agreed reliability`, (i) => `${num(i.purchasing.terms[c].paymentTermWeeks)} / ${pct(i.purchasing.terms[c].agreedReliability)}%`);
  add('Purchasing', `${c}: → CI phải thấy khi Calculate`, (_i, k) => res[k].purchasing.components.find((x) => x.key === c)!.contractIndex.toFixed(4).replace('.', ','));
}
for (const c of ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'] as const) add('Supply Chain', `NL ${c}: safety stock / lot size (tuần)`, (i) => `${num(i.sc.components[c].safetyStockWeeks)} / ${num(i.sc.components[c].lotSizeWeeks)}`);
add('Supply Chain', 'Frozen period (tuần)', (i) => num(i.sc.frozenPeriodWeeks));
for (const s of ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'] as const) add('Supply Chain', `TP ${s}: interval (ngày) / safety stock (tuần)`, (i) => `${i.sc.products[s].productionIntervalDays} / ${num(i.sc.products[s].safetyStockWeeks)}`);
add('Operations', 'RM inspection', (i) => (Object.values(i.ops.rmInspection).some(Boolean) ? JSON.stringify(i.ops.rmInspection) : 'tắt cả 5'));
add('Operations', 'Kho NL: pallet locations / FTE / intake (ngày)', (i) => `${i.ops.rmPalletLocations} / ${i.ops.rmFte} / ${i.ops.intakeDays}`);
add('Operations', 'Máy trộn', (i) => i.ops.mixer);
add('Operations', 'Preventive maintenance / training', (i) => `${i.ops.preventiveMaintenance === 'Minimal' ? 'A little' : i.ops.preventiveMaintenance === 'Extensive' ? 'A lot' : 'None'} / ${i.ops.breakdownTraining ? 'Yes' : 'No'}`);
add('Operations', 'Dây chuyền / số ca', (i) => `${i.ops.bottlingLine} / ${i.ops.shifts}`);
add('Operations', 'SMED / Increase speed', (i) => `${i.ops.smed ? 'Yes' : 'No'} / ${i.ops.increaseSpeed ? 'Yes' : 'No'}`);
add('Operations', 'Kho TP: pallet locations / FTE', (i) => `${i.ops.fgPalletLocations} / ${i.ops.fgFte}`);
const out: string[] = [];
out.push(`| Phòng | Ô | ${all.map((p) => p.n).join(' | ')} |`, `|---|---|${all.map(() => '---').join('|')}|`);
for (const [dept, f, g] of rows) {
  const v = all.map((p, k) => g(p.i, k));
  const changed = v.slice(1).some((x) => x !== v[0]);
  out.push(`| ${dept} | ${f} | ${v.map((x, k) => (k > 0 && x !== v[0] ? `**${x}**` : x)).join(' | ')} |${changed ? '' : ''}`);
}
out.push('', `| Kết quả model | ${all.map((p) => p.n).join(' | ')} |`, `|---|${all.map(() => '---').join('|')}|`);
const kv = (f: (r: typeof res[number]) => string) => res.map(f).join(' | ');
out.push(`| ROI | ${kv((r) => pct(r.finance.roi) + '%')} |`);
out.push(`| SL order lines F&G / LAND / Dom (%) | ${kv((r) => r.sales.customers.map((c) => pct(c.slMeasured)).join(' / '))} |`);
out.push(`| Phạt (−) / thưởng (+) 3 khách (€) | ${kv((r) => r.sales.customers.map((c) => Math.round(c.penalty).toLocaleString('vi-VN')).join(' / '))} |`);
out.push(`| Plan adherence / obsolete (%) | ${kv((r) => `${pct(r.ops.line.planAdherence)} / ${pct(r.sc.products.reduce((s, p) => s + p.obsoleteEst, 0) / 6)}`)} |`);
out.push(`| Doanh thu / OP / Investment (€) | ${kv((r) => [r.finance.realizedRevenue, r.finance.operatingProfit, r.finance.investment].map((x) => Math.round(x).toLocaleString('vi-VN')).join(' / '))} |`);
console.log(out.join('\n'));
