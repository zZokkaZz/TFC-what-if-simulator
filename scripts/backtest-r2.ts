/**
 * Backtest Round 2: chạy lại đúng bộ quyết định R2 (data/TFC_Round2.xlsx → src/data/round2.json) và in so sánh từng dòng với game.
 * Hai chế độ: "biết NCC" = nhập CI / reliability / rejection THẬT của game (đo lỗi cấu trúc model);
 *             "như lúc nộp" = số NCC model tự ước lượng (đo lỗi dự báo thật khi chưa biết NCC).
 * Chạy: npx tsx scripts/backtest-r2.ts
 */
import data from '../src/data/round0.json';
import r2j from '../src/data/round2.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { Round2Data } from '../src/data/round2Types';
import type { Results } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { round2Inputs } from '../src/model/round2';
import { buildKpis } from '../src/model/kpi';

const d = data as unknown as Round0Data;
const r2 = r2j as unknown as Round2Data;
const base = simulate(baselineInputs(d), d);
const known = simulate(round2Inputs(d, r2), d);
const guess = simulate(round2Inputs(d, r2, { gameSupplierActuals: false }), d);

const eur = (x: number) => Math.round(x).toLocaleString('vi-VN');
const p2 = (x: number) => (x * 100).toFixed(2);
// Dòng model → dòng game (nhãn Finance R2). Dòng khách lặp tên → lấy theo vị trí sau dòng cha.
const g = (re: RegExp, after?: RegExp) => {
  const rows = r2.finance.rows;
  const start = after ? rows.findIndex((x) => after.test(x.label)) + 1 : 0;
  return rows.slice(start).find((x) => re.test(x.label))?.r2 ?? NaN;
};
const m = (r: Results, re: RegExp) => r.finance.rows.filter((x) => re.test(x.label)).reduce((s, x) => s + x.value, 0);
type Line = [string, RegExp, () => number];
const C = ['Food & Groceries', 'LAND Market', "Dominick's"];
const lines: Line[] = [
  ...C.map((c): Line => [`Contracted ${c}`, new RegExp(`^Contracted sales – ${c}`), () => g(new RegExp(`^${c}$`), /^Contracted sales revenue$/)]),
  ...C.map((c): Line => [`Penalty/bonus ${c}`, new RegExp(`^Penalty service level – ${c}`), () => g(new RegExp(`^${c}$`), /^Service level$/)]),
  ['Pack (Mono)', /^Mono Packaging/, () => g(/^Mono Packaging/)],
  ['PET (Philyp)', /^Philyp Jones/, () => g(/^Philyp Jones/)],
  ['Orange (Medina)', /^Medina Portogal/, () => g(/^Medina Portogal/)],
  ['Mango (Tampa)', /^Tampa Fruits/, () => g(/^Tampa Fruits/)],
  ['Vitamin C (SYI)', /^SYI/, () => g(/^SYI$/)],
  ['Flexible manpower (bottling)', /^Flexible manpower \(bottling\)/, () => g(/^Flexible manpower$/)],
  ['Mixer variable costs', /^Mixer variable/, () => g(/^Mixer variable/)],
  ['Energy', /^Energy$/, () => g(/^Energy$/)],
  ['Water', /^Water$/, () => g(/^Water$/)],
  ['Other', /^Other$/, () => g(/^Other$/)],
  ['Interest components', /^Interest on components$/, () => g(/^Interest components$/)],
  ['Interest products', /^Interest on products$/, () => g(/^Interest products$/)],
  ['Pallet locations kho NL', /^Pallet locations raw/, () => g(/^Pallet locations raw/)],
  ['Overflow kho NL', /^Overflow raw/, () => g(/^Overflow raw/)],
  ['Outsourcing tank yard', /^Outsourcing tank yard$/, () => g(/^Outsourcing tank yard$/)],
  ['Pallet locations kho TP', /^Pallet locations finished/, () => g(/^Pallet locations finished/)],
  ['Overflow kho TP', /^Overflow finished/, () => g(/^Overflow finished/)],
  ['Costs of scrap', /^Costs of scrap$/, () => g(/^Costs of scrap$/)],
  ['Inbound flexible manpower', /^Inbound flexible/, () => g(/^Inbound flexible/)],
  ['Outbound flexible manpower', /^Outbound flexible/, () => g(/^Outbound flexible/)],
  ['Inbound order lines', /^Inbound order lines$/, () => g(/^Inbound order lines$/)],
  ['Inbound orders', /^Inbound orders$/, () => g(/^Inbound orders$/)],
  ['Outbound order lines', /^Outbound order lines$/, () => g(/^Outbound order lines$/)],
  ['Outbound orders', /^Outbound orders$/, () => g(/^Outbound orders$/)],
  ['Distribution costs', /^Distribution costs$/, () => g(/^Distribution costs$/)],
  ['Interest (tài chính)', /^Interest$/, () => g(/^Interest$/)],
  ['Stock (Investment)', /^Stock$/, () => g(/^Stock$/)],
  ['Payment terms (Investment)', /^Payment terms$/, () => g(/^Payment terms$/)],
  ['Realized revenue', /^Realized revenue$/, () => r2.finance.realizedRevenue],
  ['Purchase value', /^Purchase value$/, () => g(/^Purchase value$/)],
  ['Production costs', /^Production costs$/, () => g(/^Production costs$/)],
  ['Gross margin', /^Gross margin$/, () => g(/^Gross margin$/)],
  ['Indirect cost', /^Indirect cost$/, () => g(/^Indirect cost$/)],
  ['Operating profit', /^Operating profit$/, () => r2.finance.operatingProfit],
  ['Investment', /^Investment$/, () => r2.finance.investment],
];
console.log('=== Finance R2: dòng | game | model (biết NCC) | lệch | model (như lúc nộp) | lệch');
for (const [name, re, gv] of lines) {
  const gg = gv(), a = m(known, re), b = m(guess, re);
  console.log(`${name.padEnd(30)} ${eur(gg).padStart(11)} ${eur(a).padStart(11)} ${eur(a - gg).padStart(9)} ${eur(b).padStart(11)} ${eur(b - gg).padStart(9)}`);
}
console.log(`ROI: game ${p2(r2.finance.roi)}% | model biết NCC ${p2(known.finance.roi)}% | như lúc nộp ${p2(guess.finance.roi)}%`);

const kpi = (r: Results, l: string) => buildKpis(d, r, base).find((k) => k.label === l)?.scenario ?? NaN;
console.log('\n=== Sales: SL order lines khách (game | model) · hứa');
for (const c of known.sales.customers) console.log(`${c.customer.padEnd(18)} ${p2(r2.customers[c.customer].slOrderLines)} | ${p2(c.slOrderLines)} (như nộp ${p2(guess.sales.customers.find((x) => x.customer === c.customer)!.slOrderLines)}) · hứa ${p2(c.promised)} · attained CI game ${r2.customers[c.customer].attainedContractIndex}`);
console.log('\n=== SKU: SL order lines | SL pieces | adherence | obsolete | tuần tồn (game | model)');
for (const p of known.sc.products) {
  const gp = r2.products[p.sku as SkuKey];
  const adh = known.ops.production.find((x) => x.sku === p.sku) as unknown as { planAdherence?: number } | undefined;
  console.log(`${p.sku.padEnd(12)} OL ${p2(gp.slOrderLines)}|${p2(p.sheet.slOrderLines.value ?? NaN)}  pcs ${p2(gp.slPieces)}|${p2(p.slPiecesEst)}  adh ${p2(gp.planAdherence)}|${adh?.planAdherence !== undefined ? p2(adh.planAdherence) : '—'}  obs ${p2(gp.obsoletes)}|${p2(p.obsoleteEst)}  tuần ${gp.stockWeeks}|${(p.sheet.stockWeeks.value ?? NaN).toFixed(2)}`);
}
console.log('\n=== NL: reliability | availability | tuần tồn | cỡ đơn | số lần giao | phí vận chuyển (game | model biết NCC | model như nộp)');
for (const c of known.purchasing.components) {
  const gs = r2.suppliers[c.key], gc = r2.components[c.key];
  const sc = known.sc.components.find((x) => x.key === c.key)!, f = known.ops.components.find((x) => x.key === c.key)!;
  const gq = guess.purchasing.components.find((x) => x.key === c.key)!, gsc = guess.sc.components.find((x) => x.key === c.key)!;
  console.log(`${c.key.padEnd(10)} rel ${p2(gs.reliability)}|${p2(c.reliability)}|${p2(gq.reliability)}  avail ${p2(gc.availability)}|${p2(sc.availability)}|${p2(gsc.availability)}  tuần ${gc.stockWeeks}|${(sc.sheet.stockWeeks.value ?? NaN).toFixed(2)}  đơn ${eur(gs.orderSize)}|${eur(f.orderUnits)}  giao ${gs.deliveries}|${f.deliveriesPerRound.toFixed(1)}  vc ${eur(gs.transportCosts)}|${eur(c.transportCost)}`);
}
const L = known.ops.line;
console.log('\n=== Dây chuyền (game | model): run, changeover(+PM), breakdown, unused, overtime, adherence, start-up loss');
console.log(`run ${r2.line.run}|${L.run.toFixed(1)}  co ${r2.line.changeover}|${(L.changeover + L.maintenance).toFixed(1)}  bd ${r2.line.breakdown}|${L.breakdown.toFixed(1)}  unused ${r2.line.unused}|${L.unused.toFixed(1)}  ot ${r2.line.overtime}|${L.overtime.toFixed(1)}  adh ${p2(r2.line.planAdherence)}|${p2(kpi(known, 'Production plan adherence'))}  startup ${eur(r2.line.startupLossEur)}|${eur(L.startupLossEur)}`);
console.log(`Máy trộn: cleaning ${p2(r2.mixer.cleaningShare)}|${p2(known.ops.mixer.cleaningShare)}  lô TB ${eur(r2.mixer.avgLotL)}|${eur(known.ops.mixer.avgLotL)}`);
const w = r2.warehouse;
console.log('\n=== Kho (game | model)');
console.log(`NL: cube ${p2(w.rm.utilization)}|${p2(kpi(known, 'Cube utilization raw materials warehouse'))}  overflow ${p2(w.rm.overflow)}|${p2(known.ops.rm.overflowShare)}  giờ/tuần ${w.rm.hoursPerWeek}|${known.ops.rm.hoursPerWeek?.toFixed?.(1) ?? '—'}  dòng đơn/tuần ${w.rm.orderLinesPerWeek}`);
console.log(`TP: cube ${p2(w.fg.utilization)}|${p2(kpi(known, 'Cube utilization finished goods warehouse'))}  overflow ${p2(w.fg.overflow)}|${p2(known.ops.fg.overflowShare)}  giờ/tuần ${w.fg.hoursPerWeek}|${known.ops.fg.hoursPerWeek?.toFixed?.(1) ?? '—'}`);
console.log('\n=== KPI dashboard (game | model)');
for (const l of ['Service level outbound order lines', 'Obsolete products (%)', 'Availability components (%)', 'Stock components (weeks)', 'Stock products (weeks)', 'Production plan adherence']) {
  const gv = r2.kpi[l], mv = kpi(known, l);
  console.log(`${l.padEnd(36)} ${/weeks/.test(l) ? gv : p2(gv)} | ${/weeks/.test(l) ? mv.toFixed(2) : p2(mv)}`);
}
