/**
 * Vòng chốt ROUND 2 CHÍNH THỨC (13/12/2026, notes/prompts_toi_uu_R2.md Prompt D): số cho notes/round2_official_phuong_an.md. KHÔNG đổi model.
 *  - ROI: trọng tài (scripts/eval.ts: apply + simulate; = số web) + ROI hiệu chỉnh R1 (r1Adj, optimize-r2) + hedgeAll.
 *  - 12 KPI đội đã chọn ở R1 (official R1 tab KPI [game]): R1 [game] · gốc R2 [model] · phương án [model]; ô model không tính → "chưa mô hình".
 *  - CI từng hợp đồng: CI bảng Negotiate (kỳ vọng), độ nhạy ROI khi CI game lệch 0,01; hợp đồng NCC bị HẠ cam kết: CI HÒA VỐN —
 *    CI game đo được cao hơn mức này thì trả ô cam kết về hợp đồng R1 (cùng mục tiêu hedgeAll hiệu chỉnh R1 như bộ tối ưu).
 *  - Bảng kỳ vọng: khách, SKU, NL, dây chuyền, máy trộn, kho, dòng P&L / Investment đổi nhiều so với gốc R2.
 * Chạy: OFFICIAL_R2=1 npx tsx scripts/chot-r2.ts <file.json>[#i] [out=<file.json>]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { Results } from '../src/model/types';
import { simulate, baselineInputs } from '../src/model/simulate';
import { buildKpis } from '../src/model/kpi';
import { BASE, apply } from './eval';
import gR1 from '../src/data/official/round1_results.json';
import { d, SKUS, COMPS, CUSTS, evaluate, exact, parseAllow, r1Adj, type Opts } from './optimize-r2';

const args = process.argv.slice(2);
const OUT = (args.find((a) => a.startsWith('out=')) ?? '').slice(4);
const [file, idx] = args.find((a) => !a.startsWith('out='))!.split('#');
const js = JSON.parse(readFileSync(file, 'utf8'));
const plan = (Array.isArray(js) ? js : js.top ?? [js])[Number(idx ?? 0)];
const PATCH = plan.patch ?? plan;
const OPTS: Opts = { obj: 'hedgeAll', allow: parseAllow('all'), optPromise: false, adjR1: true };
const pct = (x: number | null | undefined, k = 2) => (x === null || x === undefined || !Number.isFinite(x) ? '—' : (x * 100).toFixed(k));
const eur = (x: number) => Math.round(x).toLocaleString('vi-VN');
const r0Res = simulate(baselineInputs(d), d);
const g = gR1 as any;

function full(patch: any) {
  const i = apply(patch);
  const r = simulate(i, d);
  const s = evaluate(structuredClone(i), OPTS);
  const e = exact(i, true);
  return { i, r, s, e, adj: r1Adj(r) };
}
const P = full(PATCH), B = full({});
if (!P.s.ok) throw new Error(`Phương án bị loại: ${P.s.why}`);
const hedgeOf = (patch: any) => { const s = evaluate(apply(patch), OPTS); return s.ok ? s.obj : NaN; };
const robPure = (x: ReturnType<typeof full>) => x.e.robust + x.e.water / x.r.finance.investment;
/** ROI chính hiệu chỉnh R1, KHÔNG chuẩn hóa (giữ ciGame của khách — evaluate() xóa ciGame khách vì SL hứa được tối ưu lại). */
const mainOf = (patch: any) => exact(apply(patch), true).main;

console.log(`=== ${plan.name ?? file}`);
console.log(`ROI web (trọng tài, = số web) ${pct(P.r.finance.roi)}% | ROBUST thuần ${pct(robPure(P))}% | ROI hiệu chỉnh R1 ${pct(P.e.main)}% | ROBUST hiệu chỉnh ${pct(P.e.robust)}% | hedgeAll ${pct(P.s.obj)}%`);
console.log(`Gốc R2: ROI web ${pct(B.r.finance.roi)}% | ROBUST thuần ${pct(robPure(B))}% | ROI hiệu chỉnh ${pct(B.e.main)}% (game R1 22,53%)`);
console.log(`OP ${eur(P.r.finance.operatingProfit)} | Investment ${eur(P.r.finance.investment)} | Realized revenue ${eur(P.r.finance.realizedRevenue)} | Gross margin ${eur(P.r.finance.grossMargin)} | Indirect ${eur(P.r.finance.indirectCost)}`);
console.log(`Hiệu chỉnh R1 (€): tràn TP ${eur(P.adj.fg)} · Water ${eur(P.adj.water)} · Energy ${eur(P.adj.energy)} · scrap ${eur(P.adj.scrap)} · tổng ${eur(P.adj.total)}`);

// ---------- 12 KPI ----------
const kpiGame = (dept: string, re: RegExp) => g.kpis.find((k: any) => k.department === dept && re.test(k.kpi))?.rounds?.['1'] ?? null;
const kp = (r: Results, id: string) => buildKpis(d, r, r0Res).find((k) => k.id === id)?.scenario ?? null;
const capLoss = (r: Results) => (r.ops.line.changeover + r.ops.line.breakdown + r.ops.line.maintenance) / r.ops.line.regularHours;
const flexFte = (r: Results) => r.ops.fg.flexHours / 26 / 40;
type K = { dept: string; kpi: string; game: number | null; unit: 'pct' | 'fte' | 'weeks' | 'ratio'; f: ((r: Results) => number | null) | null; note: string };
const KPIS: K[] = [
  { dept: 'Purchasing', kpi: 'Rejection components (%)', game: kpiGame('Purchasing', /^Rejection/), unit: 'pct', f: (r) => kp(r, 'pur-rej'), note: 'TB hàng lỗi 5 NL' },
  { dept: 'Purchasing', kpi: 'Availability components (%)', game: kpiGame('Purchasing', /^Availability/), unit: 'pct', f: (r) => kp(r, 'sc-av'), note: 'NL đủ cho sản xuất' },
  { dept: 'Purchasing', kpi: 'Delivery reliability suppliers (%)', game: kpiGame('Purchasing', /^Delivery reliability/), unit: 'pct', f: (r) => kp(r, 'pur-rel'), note: 'kiểm luật hạ cam kết ×2 lần 2' },
  { dept: 'Operations', kpi: 'Flexible labor finished goods warehouse (FTE)', game: kpiGame('Operations', /^Flexible labor/), unit: 'fte', f: flexFte, note: 'giờ thời vụ kho TP ÷ (26 tuần × 40 giờ)' },
  { dept: 'Operations', kpi: 'Production plan adherence', game: kpiGame('Operations', /^Production plan adherence/), unit: 'pct', f: (r) => kp(r, 'ops-adh'), note: 'Swiss Fill 2 mới' },
  { dept: 'Operations', kpi: 'Capacity loss production', game: kpiGame('Operations', /^Capacity loss/), unit: 'ratio', f: capLoss, note: '(changeover + hỏng + bảo trì) ÷ giờ ca — cách đọc của model' },
  { dept: 'Sales', kpi: 'Obsolete products (%)', game: kpiGame('Sales', /^Obsolete/), unit: 'pct', f: (r) => kp(r, 'sal-obs'), note: 'hàng hủy vì quá tuổi' },
  { dept: 'Sales', kpi: 'Shelf life customer (%)', game: kpiGame('Sales', /^Shelf life/), unit: 'pct', f: null, note: 'chưa mô hình (model không tính tuổi hàng lúc giao)' },
  { dept: 'Sales', kpi: 'Service level outbound order lines', game: kpiGame('Sales', /^Service level outbound/), unit: 'pct', f: (r) => kp(r, 'sal-sl'), note: 'SL hứa 96 / 97 / 96' },
  { dept: 'Supply Chain', kpi: 'Overflow raw materials warehouse (%)', game: kpiGame('Supply Chain', /^Overflow raw/), unit: 'pct', f: (r) => r.ops.rm.overflowShare, note: 'kho NL' },
  { dept: 'Supply Chain', kpi: 'Stock components (weeks)', game: kpiGame('Supply Chain', /^Stock components/), unit: 'weeks', f: (r) => kp(r, 'sc-stc'), note: 'tồn NL' },
  { dept: 'Supply Chain', kpi: 'Stock products (weeks)', game: kpiGame('Supply Chain', /^Stock products/), unit: 'weeks', f: (r) => kp(r, 'sc-stp'), note: 'tồn TP' },
];
const fmtK = (u: K['unit'], v: number | null, fromGame = false) => {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  if (u === 'pct') return fromGame ? `${v.toFixed(2)}%` : `${(v * 100).toFixed(2)}%`;
  if (u === 'ratio') return v.toFixed(3);
  return v.toFixed(2);
};
const kpiRows = KPIS.map((k) => ({ dept: k.dept, kpi: k.kpi, game: fmtK(k.unit, k.game, true), base: k.f ? fmtK(k.unit, k.f(B.r)) : 'chưa mô hình', plan: k.f ? fmtK(k.unit, k.f(P.r)) : 'chưa mô hình', note: k.note }));
console.log('\n12 KPI (R1 [game] | gốc R2 [model] | phương án [model]):');
for (const k of kpiRows) console.log(`  ${k.dept} · ${k.kpi}: ${k.game} | ${k.base} | ${k.plan} — ${k.note}`);

// ---------- CI từng hợp đồng ----------
const setCi = (patch: any, path: string[], ci: number) => { const t = structuredClone(patch); let x = t; for (const k of path) { x[k] = x[k] ?? {}; x = x[k]; } x.ciGame = ci; return t; };
const ciRows: any[] = [];
for (const c of COMPS) {
  const pc = P.r.purchasing.components.find((x) => x.key === c)!;
  const ci = pc.contractIndex, path = ['purchasing', 'terms', c];
  const dCi = mainOf(setCi(PATCH, path, ci + 0.01)) - P.e.main;
  const cut = P.i.purchasing.suppliers[c] === BASE.purchasing.suppliers[c] && P.i.purchasing.terms[c].agreedReliability < BASE.purchasing.terms[c].agreedReliability - 1e-9;
  let breakEven: number | null = null, revHedge: number | null = null;
  if (cut) {
    const rev = structuredClone(PATCH); delete rev.purchasing.terms[c].agreedReliability;
    if (Object.keys(rev.purchasing.terms[c]).length === 0) delete rev.purchasing.terms[c];
    revHedge = hedgeOf(rev);
    let lo = ci, hi = ci + 0.2;
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (hedgeOf(setCi(PATCH, path, m)) > revHedge) lo = m; else hi = m; }
    breakEven = (lo + hi) / 2;
  }
  ciRows.push({ who: `${c} — ${pc.supplier}`, base: B.r.purchasing.components.find((x) => x.key === c)!.contractIndex, ci, basis: pc.ciBasis, dMainPer001: dCi, cut, breakEven, revHedge, agreed: P.i.purchasing.terms[c].agreedReliability, agreedBase: BASE.purchasing.terms[c].agreedReliability });
}
for (const cu of CUSTS) {
  const sc = P.r.sales.customers.find((x) => x.customer === cu)!;
  const ci = sc.contractIndex;
  const dCi = mainOf(setCi(PATCH, ['sales', 'customers', cu], ci - 0.01)) - P.e.main;
  ciRows.push({ who: `Khách ${cu}`, base: B.r.sales.customers.find((x) => x.customer === cu)!.contractIndex, ci, basis: sc.ciBasis, dMainPer001: dCi, cut: false, breakEven: null });
}
console.log('\nCI (gốc R2 → phương án, nguồn) · ΔROI hiệu chỉnh khi CI game xấu hơn 0,01 (NCC cao hơn / khách thấp hơn) · CI hòa vốn hedgeAll (NCC hạ cam kết):');
for (const x of ciRows) console.log(`  ${x.who}: ${x.base.toFixed(4)} → ${x.ci.toFixed(4)} (${x.basis}) · ${pct(x.dMainPer001)} điểm${x.cut ? ` · cam kết ${pct(x.agreedBase, 0)} → ${pct(x.agreed, 0)} · hòa vốn CI ${x.breakEven.toFixed(4)} (trả về R1: hedge ${pct(x.revHedge)})` : ''}`);

// ---------- Bảng kỳ vọng ----------
const custRows = CUSTS.map((cu) => {
  const a = P.r.sales.customers.find((x) => x.customer === cu)!, b = B.r.sales.customers.find((x) => x.customer === cu)!, gc = g.customers[cu];
  const pen = (r: Results) => r.finance.rows.find((x) => new RegExp(`^Penalty service level.*${cu}`, 'i').test(x.label))?.value ?? NaN;
  const con = (r: Results) => r.finance.rows.find((x) => new RegExp(`^Contracted sales.*${cu}`, 'i').test(x.label))?.value ?? NaN;
  return { cu, slGame: gc?.slOrderLines ?? null, ciGame: gc?.attainedCi ?? null, slBase: b.slMeasured, sl: a.slMeasured, promise: a.terms.serviceLevel, ci: a.contractIndex, pen: pen(P.r), penBase: pen(B.r), con: con(P.r), conBase: con(B.r) };
});
console.log('\nKhách (SL order lines R1 [game] | gốc R2 [model] | phương án [model] (hứa) | CI | contracted | phạt/thưởng):');
for (const x of custRows) console.log(`  ${x.cu}: ${pct(x.slGame)} | ${pct(x.slBase)} | ${pct(x.sl)} (${pct(x.promise, 0)}) | ${x.ci.toFixed(4)} | ${eur(x.conBase)} → ${eur(x.con)} | ${eur(x.penBase)} → ${eur(x.pen)}`);
const skuRows = SKUS.map((s) => {
  const a = P.r.sc.products.find((x) => x.sku === s)!, b = B.r.sc.products.find((x) => x.sku === s)!, gp = g.products[s];
  return { sku: s, name: d.meta.skuNames?.[s] ?? s, obsGame: gp?.obsolete ?? null, slGame: gp?.slPieces ?? null, obsBase: b.obsoleteEst, obs: a.obsoleteEst, slBase: b.slPiecesEst, sl: a.slPiecesEst, age: a.maxAgeWeeks, allowed: a.allowedAgeWeeks, P: P.i.sc.products[s].productionIntervalDays, ss: P.i.sc.products[s].safetyStockWeeks };
});
console.log('\nSKU (obsolete R1 [game] / gốc / phương án · SL pieces R1 [game] / gốc / phương án · tuổi tồn max / cho phép):');
for (const x of skuRows) console.log(`  ${x.name}: P ${x.P} · SS ${x.ss} | obs ${pct(x.obsGame, 1)} / ${pct(x.obsBase, 1)} / ${pct(x.obs, 1)} | SL ${pct(x.slGame, 1)} / ${pct(x.slBase, 1)} / ${pct(x.sl, 1)} | tuổi ${x.age.toFixed(1)} / ${x.allowed === null ? '—' : x.allowed.toFixed(1)}`);
const compRows = COMPS.map((c) => {
  const a = P.r.purchasing.components.find((x) => x.key === c)!, b = B.r.purchasing.components.find((x) => x.key === c)!, gc = g.components[c];
  const av = (r: Results) => r.sc.components.find((x) => x.key === c)!.availability;
  return { c, supplier: a.supplier, relGame: gc?.reliability ?? null, relBase: b.reliability, rel: a.reliability, avGame: gc?.availability ?? null, avBase: av(B.r), av: av(P.r), deliveries: a.deliveriesPerRound, deliveriesGame: gc?.deliveries ?? null, transport: a.transportCost, transportGame: gc?.transport ?? null };
});
console.log('\nNL (reliability thực tế R1 [game] / gốc / phương án · availability · số chuyến · phí vận chuyển):');
for (const x of compRows) console.log(`  ${x.c} — ${x.supplier}: rel ${pct(x.relGame, 1)} / ${pct(x.relBase, 1)} / ${pct(x.rel, 1)} | avail ${pct(x.avGame, 1)} / ${pct(x.avBase, 1)} / ${pct(x.av, 1)} | chuyến ${x.deliveriesGame ?? '—'} / ${x.deliveries.toFixed(1)} | vận chuyển ${x.transportGame === null ? '—' : eur(x.transportGame)} / ${eur(x.transport)}`);
const L = P.r.ops.line, LB = B.r.ops.line, gl = g.line;
console.log(`\nDây chuyền ${P.i.ops.bottlingLine} ${P.i.ops.shifts} ca: run / changeover / hỏng / bảo trì / unused / OT / thuê ngoài (giờ/tuần): ${[L.run, L.changeover, L.breakdown, L.maintenance, L.unused, L.overtime, L.outsourced].map((x) => x.toFixed(2)).join(' / ')} | gốc R2: ${[LB.run, LB.changeover, LB.breakdown, LB.maintenance, LB.unused, LB.overtime, LB.outsourced].map((x) => x.toFixed(2)).join(' / ')} | R1 [game] ${gl.name}: ${[gl.run, gl.changeover, gl.breakdown, '—', gl.unused, gl.overtime, gl.outsourcedHours].join(' / ')}`);
console.log(`Adherence ${pct(L.planAdherence)}% (gốc ${pct(LB.planAdherence)}%, R1 [game] ${pct(gl.adherence)}%) · start-up loss €${eur(L.startupLossEur)} (gốc €${eur(LB.startupLossEur)}, R1 [game] €${eur(gl.startupLoss)})`);
const M = P.r.ops.mixers[0];
console.log(`Máy trộn ${M.name}: lô TB ${Math.round(M.avgLotL)} L · giờ trộn ${M.mixHours.toFixed(1)} · giờ rửa ${M.cleanHours.toFixed(2)} · tải ${pct(M.utilization)}% (R1 [game] cleaning ${pct(g.mixer.cleaning)}%, lô TB ${g.mixer.avgLot} L)`);
const wh = (w: Results['ops']['rm']) => `${w.capacity} chỗ · tồn TB ${Math.round(w.avgPallets)} · đỉnh ${Math.round(w.peakPallets)} · util ${pct(w.utilization, 1)}% · overflow ${pct(w.overflowShare, 1)}% (€${eur(w.overflowCost)}) · ${w.hoursPerWeek.toFixed(0)} giờ/tuần · thời vụ €${eur(w.flexCost)}`;
console.log(`Kho NL: ${wh(P.r.ops.rm)} | gốc: ${wh(B.r.ops.rm)} | R1 [game]: util ${pct(g.warehouses.rm.cubeUtilization, 1)}% · overflow ${pct(g.warehouses.rm.overflow, 1)}% · ${g.warehouses.rm.hoursPerWeek} giờ/tuần`);
console.log(`Kho TP: ${wh(P.r.ops.fg)} | gốc: ${wh(B.r.ops.fg)} | R1 [game]: util ${pct(g.warehouses.fg.cubeUtilization, 1)}% · overflow ${pct(g.warehouses.fg.overflow, 1)}% · ${g.warehouses.fg.hoursPerWeek} giờ/tuần`);
// Dòng P&L / Investment đổi nhiều
const rowsP = P.r.finance.rows, rowsB = B.r.finance.rows;
const gFin = (label: string) => g.finance.find((x: any) => x.label === label)?.r1 ?? null;
const diffRows = rowsP.map((x) => { const b = rowsB.find((y) => y.id === x.id); return { label: x.label, group: x.group, game: gFin(x.label), base: b?.value ?? 0, value: x.value, d: x.value - (b?.value ?? 0), basis: x.basis }; })
  .filter((x) => Math.abs(x.d) >= 3000).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
console.log('\nDòng P&L / Investment đổi ≥ €3.000 so với gốc R2 (R1 [game] | gốc R2 [model] | phương án [model]):');
for (const x of diffRows) console.log(`  ${x.label} (${x.group}): ${x.game === null ? '—' : eur(x.game)} | ${eur(x.base)} | ${eur(x.value)} (${x.d >= 0 ? '+' : ''}${eur(x.d)})${x.basis && x.basis !== 'model' && x.basis !== 'rule' ? ` [${x.basis}]` : ''}`);
if (OUT) writeFileSync(OUT, JSON.stringify({ name: plan.name, roi: { web: P.r.finance.roi, robustPure: robPure(P), adjMain: P.e.main, adjRobust: P.e.robust, hedge: P.s.obj }, base: { web: B.r.finance.roi, robustPure: robPure(B), adjMain: B.e.main }, fin: { op: P.r.finance.operatingProfit, inv: P.r.finance.investment, rev: P.r.finance.realizedRevenue }, adj: P.adj, kpis: kpiRows, ciRows, custRows, skuRows, compRows, diffRows }, null, 1));
