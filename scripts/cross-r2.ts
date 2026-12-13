/**
 * Vòng 2–3 tối ưu ROUND 2 CHÍNH THỨC (notes/prompts_toi_uu_R2.md, Prompt C + D): chấm CHÉO mọi bộ của Claude Code / Antigravity / Codex
 * bằng CÙNG trọng tài (scripts/eval.ts: apply + simulate) và CÙNG phép thử. KHÔNG đổi model: phép thử dùng bản sao dữ liệu hoặc đổi TẠM
 * hệ số ước lượng (EST / COEFFS, có trên tab Giả định của web) rồi trả lại ngay sau mỗi lần chạy.
 *
 * Mỗi bộ:
 *  - Trọng tài (số thuần, như eval.ts): ROI chính, thận trọng, trượt 1 / 2 điểm, ROBUST.
 *  - ROI hiệu chỉnh R1 [model + ước lượng]: 4 dòng chi phí model lệch game R1 với CÙNG quyết định (bộ gốc R2 = quyết định R1), neo về số game R1:
 *      Overflow kho TP (game 13.871 vs model 2.456): giãn dao động pallet/ngày ×f cho bộ gốc khớp game, áp cùng f cho bộ;
 *      Water (33.689 vs 18.147): Water game R1 × giờ rửa máy trộn của bộ ÷ giờ rửa bộ gốc;
 *      Energy (199.884 vs 218.537): Energy game R1 + (Energy R0 − R1) ÷ (giờ chạy R0 − R1) × (giờ chạy bộ − giờ chạy bộ gốc);
 *      Costs of scrap (12.619 vs 29.153): scrap game R1 × scrap model của bộ ÷ scrap model bộ gốc.
 *    Mỗi dòng chỉ 1 điểm dữ liệu → ước lượng, KHÔNG phải luật game.
 *  - Phép thử: TopSpeed tolerance Narrow hỏng ×2 / ×3 (model ×1,25 ước lượng); mọi NCC giao thấp hơn model 5 điểm; σ nhu cầu ×1,25;
 *    promotion biên thấp; SAVE giao thấp hơn model 1,7 điểm (bài học R1); đổi order deadline KHÔNG cải thiện SL (giữ CI mới) + SAVE −1,7;
 *    obsolete theo mũ 0,75 (official R1 từng SKU nghiêng về 0,75, model dùng 0,35).
 *  - Cờ: trọng tài + web (cảnh báo chéo đỏ, bảng vấn đề đỏ, gốc R0 như trên app), thuê ngoài / OT, kiểm NL lỏng tắt, hạ reliability lần 2
 *    (dưới niêm yết > 5 điểm), interval > frozen period, NCC mới, CI ước lượng.
 * Chạy: OFFICIAL_R2=1 npx tsx scripts/cross-r2.ts <nhãn>=<file.json> ... [out=<file.json>]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { ComponentKey, Round0Data } from '../src/data/types';
import type { Inputs, Results, ScResults } from '../src/model/types';
import { simulate, baselineInputs } from '../src/model/simulate';
import { simulateSales, activeShare } from '../src/model/sales';
import { crossWarnings } from '../src/model/warnings';
import { buildIssues } from '../src/model/issues';
import { listedTerms } from '../src/model/purchasing';
import { EST, COEFFS } from '../src/model/assumptions';
import { lineSettings } from '../src/model/machines';
import { BASE, apply } from './eval';
import gR1 from '../src/data/official/round1_results.json';
import { d, SKUS, COMPS, CUSTS, flagsOf, sigmaScore, promoBoundData, r1Adj } from './optimize-r2';

const args = process.argv.slice(2);
const OUT = (args.find((a) => a.startsWith('out=')) ?? '').slice(4);
const srcs = args.filter((a) => !a.startsWith('out=')).map((a) => { const k = a.indexOf('='); return { label: a.slice(0, k), file: a.slice(k + 1) }; });
const pct = (x: number) => (x * 100).toFixed(2);
const eur = (x: number) => Math.round(x).toLocaleString('vi-VN');
const clip01 = (x: number) => Math.max(0, Math.min(1, x));

// ---------- Trọng tài (số thuần như eval.ts) ----------
const slipSc = (sc: ScResults, slip: number): ScResults => ({ ...sc, products: sc.products.map((p) => ({ ...p, slPiecesEst: clip01(p.slPiecesEst - slip), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip01((p.sheet.slOrderLines.value ?? p.slPiecesEst) - slip) } } })) });
function referee(i: Inputs, data: Round0Data = d) {
  const r = simulate(i, data);
  const inv = r.finance.investment, op = r.finance.operatingProfit;
  const rev1 = simulateSales(data, slipSc(r.sc, 0.01), i).realizedRevenue, rev2 = simulateSales(data, slipSc(r.sc, 0.02), i).realizedRevenue;
  const main = op / inv, cons = r.conservative.operatingProfit / inv;
  const slip1 = (op - (r.sales.realizedRevenue - rev1)) / inv, slip2 = (op - (r.sales.realizedRevenue - rev2)) / inv;
  return { r, main, cons, slip1, slip2, robust: (cons + slip1 + slip2) / 3, op, inv };
}
/** Chạy với hệ số tạm đổi (trả lại ngay). */
function withTemp<T>(set: () => () => void, fn: () => T): T { const undo = set(); try { return fn(); } finally { undo(); } }
const narrow = (k: number) => () => { const v = EST.toleranceMult.Narrow; EST.toleranceMult.Narrow = k; return () => { EST.toleranceMult.Narrow = v; }; };
const obsExp = (k: number) => () => { const v = COEFFS.obsoleteSpreadIntervalExp.value; COEFFS.obsoleteSpreadIntervalExp.value = k; return () => { COEFFS.obsoleteSpreadIntervalExp.value = v; }; };

const R0IN = baselineInputs(d);
const r0Res = simulate(R0IN, d);
const base = referee(BASE);
const baseRes = base.r;

// ---------- Hiệu chỉnh R1 (4 dòng): dùng chung r1Adj của optimize-r2 (một nguồn) ----------
const r1adj = r1Adj;
const cleanOf = (r: Results) => r.ops.mixers.reduce((s, m) => s + m.cleanHours, 0);
const runOf = (r: Results) => r.ops.lines.reduce((s, l) => s + l.run, 0);
const ADJ0 = r1Adj(baseRes);

// ---------- Cờ thêm cho vòng chéo ----------
const hourOf = (s: string) => Number(String(s).replace(',', '.').split('.')[0]);
function extraFlags(i: Inputs, r: Results): string[] {
  const f: string[] = [];
  for (const c of ['Orange', 'Mango', 'Vitamin C'] as ComponentKey[]) if (BASE.ops.rmInspection[c] && !i.ops.rmInspection[c]) f.push(`tắt kiểm NL ${c}`);
  for (const c of COMPS) {
    const lt = listedTerms(d, c, i.purchasing.suppliers[c]);
    const t = i.purchasing.terms[c];
    if (lt && t.agreedReliability < lt.agreedReliability - 0.05 - 1e-9) f.push(`${c} cam kết ${pct(t.agreedReliability)}% < niêm yết ${pct(lt.agreedReliability)}% − 5`);
    if (i.purchasing.suppliers[c] !== BASE.purchasing.suppliers[c]) f.push(`NCC mới ${c}: ${i.purchasing.suppliers[c]}`);
  }
  const maxP = Math.max(...SKUS.map((s) => i.sc.products[s].productionIntervalDays));
  if (maxP > i.sc.frozenPeriodWeeks * 5) f.push(`interval ${maxP} ngày > frozen ${i.sc.frozenPeriodWeeks * 5} ngày`);
  for (const c of CUSTS) if (hourOf(i.sales.customers[c].orderDeadline) !== hourOf(BASE.sales.customers[c].orderDeadline)) f.push(`deadline ${c} ${BASE.sales.customers[c].orderDeadline}→${i.sales.customers[c].orderDeadline}`);
  if (r.ops.line.outsourced > 0.05) f.push(`thuê ngoài ${r.ops.line.outsourced.toFixed(3)} giờ/tuần`);
  for (const c of r.sales.customers) if (activeShare(d, i, c.customer) > 0 && (c.ciStale || c.ciBasis === 'estimate')) f.push(`CI ${c.customer} ước lượng`);
  for (const c of r.purchasing.components) if (c.ciStale || c.ciBasis === 'estimate') f.push(`CI NCC ${c.key} ước lượng`);
  return f;
}
function desc(i: Inputs): string {
  const ls = lineSettings(i.ops, d).map((l) => `${l.name} ${l.shifts}ca`).join('+');
  const cu = CUSTS.map((c) => { const t = i.sales.customers[c]; return `${c[0]}:${Math.round(t.serviceLevel * 100)}/${Math.round(t.shelfLife * 100)}/${t.promotionalPressure[0]}/${t.orderDeadline}/${t.tradeUnit.replace('Pallet layer', 'Layer')}`; }).join(' ');
  const fc = SKUS.map((s) => Math.round((i.sales.forecastPct[s] ?? 0) * 100)).join('/');
  const rel = COMPS.map((c) => Math.round(i.purchasing.terms[c].agreedReliability * 100)).join('/');
  const P = SKUS.map((s) => i.sc.products[s].productionIntervalDays).join('/');
  const ins = COMPS.map((c) => (i.ops.rmInspection[c] ? '1' : '0')).join('');
  return `${ls} | ${cu} | fc ${fc} | rel ${rel} | P ${P} | kiểm ${ins} | kho ${i.ops.rmPalletLocations}/${i.ops.fgPalletLocations}`;
}

// ---------- Chạy ----------
const PROMO_LOW = promoBoundData('low');
const out: any[] = [];
const plans: { src: string; name: string; patch: any }[] = [{ src: 'gốc', name: 'GỐC R2 (bộ đang nhập)', patch: {} }];
for (const s of srcs) for (const p of JSON.parse(readFileSync(s.file, 'utf8')) as { name: string; patch: any }[]) plans.push({ src: s.label, name: p.name, patch: p.patch });
for (const p of plans) {
  const i = apply(p.patch);
  const s = referee(i);
  const r = s.r;
  const adj = r1adj(r);
  const isTS = lineSettings(i.ops, d).some((l) => /TopSpeed/i.test(l.name));
  const n2 = isTS ? withTemp(narrow(2), () => referee(i)) : s;
  const n3 = isTS ? withTemp(narrow(3), () => referee(i)) : s;
  // mọi NCC giao thấp hơn model 5 điểm (giữ CI)
  const i5 = structuredClone(i);
  for (const c of COMPS) { const pc = r.purchasing.components.find((x) => x.key === c)!; i5.purchasing.terms[c].reliabilityActual = Math.max(0, pc.reliability - 0.05); }
  const nc5 = referee(i5);
  // σ nhu cầu ×1,25 (chỉ thiếu hàng TP của bộ tăng, mốc R0 giữ — optimize-r2 sigmaSc)
  const sg = sigmaScore(i, r, 1.25, 0);
  // promotion biên thấp
  const pl = referee(i, PROMO_LOW);
  // SAVE −1,7 điểm (bài học R1): trượt mọi SKU 1,7 điểm, chỉ lấy phần doanh thu SAVE
  const saveDelta = (rr: Results, ii: Inputs, slip: number) => {
    const s17 = simulateSales(d, slipSc(rr.sc, slip), ii);
    const a = s17.customers.find((c) => c.customer === 'SAVE'), b = rr.sales.customers.find((c) => c.customer === 'SAVE');
    return a && b ? a.revenue - b.revenue : 0;
  };
  const save17 = (s.op + saveDelta(r, i, 0.017)) / s.inv;
  // order deadline đổi nhưng SL KHÔNG cải thiện: chạy SL với deadline gốc, giữ CI của điều khoản mới (ciGame = CI mới)
  const moved = CUSTS.filter((c) => i.sales.customers[c].orderDeadline !== BASE.sales.customers[c].orderDeadline);
  let dlOff: { main: number; robust: number; dbl: number } | null = null;
  if (moved.length) {
    const i2 = structuredClone(i);
    for (const c of moved) { const cr = r.sales.customers.find((x) => x.customer === c)!; i2.sales.customers[c].orderDeadline = BASE.sales.customers[c].orderDeadline; i2.sales.customers[c].ciGame = cr.contractIndex; }
    const e = referee(i2);
    dlOff = { main: e.main, robust: e.robust, dbl: (e.op + saveDelta(e.r, i2, 0.017)) / e.inv };
  }
  // obsolete mũ 0,75
  const ob = withTemp(obsExp(0.75), () => referee(i));
  const webCrit = crossWarnings(d, R0IN, i, r, r0Res).filter((w) => w.severity === 'critical').map((w) => w.title);
  const issCrit = buildIssues(d, r, r0Res).filter((x) => x.severity === 'critical' && !x.resolved).map((x) => x.title);
  const refCrit = crossWarnings(d, BASE, i, r, baseRes).filter((w) => w.severity === 'critical').map((w) => w.title);
  const sl = r.sales.customers.filter((c) => activeShare(d, i, c.customer) > 0).map((c) => ({ c: c.customer, promised: c.promised, sl: c.slMeasured, margin: c.slMeasured - c.promised }));
  const res = {
    src: p.src, name: p.name, patch: p.patch, desc: desc(i),
    ref: { main: s.main, cons: s.cons, slip1: s.slip1, slip2: s.slip2, robust: s.robust, op: s.op, inv: s.inv, rev: r.finance.realizedRevenue },
    adj, adjMain: s.main + adj.total / s.inv, adjRobust: s.robust + adj.total / s.inv,
    narrow2: { main: n2.main, robust: n2.robust }, narrow3: { main: n3.main, robust: n3.robust },
    ncc5: { main: nc5.main, robust: nc5.robust }, sigma125: { main: sg.main, robust: sg.robust }, promoLow: { main: pl.main, robust: pl.robust },
    save17, dlOff, obs075: { main: ob.main, robust: ob.robust },
    ops: { run: runOf(r), clean: cleanOf(r), outsourced: r.ops.line.outsourced, overtime: r.ops.line.overtime, adherence: r.ops.line.planAdherence, util: (r.ops.line.run + r.ops.line.changeover) / r.ops.line.regularHours, breakdown: r.ops.line.breakdown },
    obsolete: r.sc.products.map((x) => x.obsoleteEst), sl,
    flags: flagsOf(i, r), extra: extraFlags(i, r), webCrit, issCrit, refCrit,
  };
  out.push(res);
}
// ---------- In ----------
const w = (x: number) => pct(x).padStart(6);
console.log(`Gốc: trọng tài ROI ${pct(base.main)} / ROBUST ${pct(base.robust)}; hiệu chỉnh R1 → ROI ${pct(out[0].adjMain)} (game R1 ${pct((gR1 as any).finance.find((x: any) => x.label === 'ROI').r1)}). f kho TP ${ADJ0.fgF.toFixed(2)}, Energy ${eur(ADJ0.energySlope)} €/giờ chạy/tuần.`);
console.log('nguồn | phương án | ROI | thận | tr1 | tr2 | ROBUST | ROI hc | ROB hc | N×2 ROB | N×3 ROB | NCC−5 ROB | σ1,25 ROB | KM thấp ROB | SAVE−1,7 | DL vô hiệu ROB / +SAVE | obs0,75 ROI');
for (const x of [...out].sort((a, b) => b.ref.robust - a.ref.robust)) {
  console.log([x.src.padEnd(5), x.name.slice(0, 44).padEnd(44), w(x.ref.main), w(x.ref.cons), w(x.ref.slip1), w(x.ref.slip2), w(x.ref.robust), w(x.adjMain), w(x.adjRobust), w(x.narrow2.robust), w(x.narrow3.robust), w(x.ncc5.robust), w(x.sigma125.robust), w(x.promoLow.robust), w(x.save17), x.dlOff ? `${pct(x.dlOff.robust)} / ${pct(x.dlOff.dbl)}` : '  —  ', w(x.obs075.main)].join(' |'));
}
console.log('\nChi tiết:');
for (const x of out) {
  console.log(`\n[${x.src}] ${x.name}\n  ${x.desc}`);
  console.log(`  hiệu chỉnh R1 (€): tràn TP ${eur(x.adj.fg)} · Water ${eur(x.adj.water)} · Energy ${eur(x.adj.energy)} · scrap ${eur(x.adj.scrap)} · tổng ${eur(x.adj.total)} | chạy ${x.ops.run.toFixed(1)} h · rửa ${x.ops.clean.toFixed(2)} h · hỏng ${x.ops.breakdown.toFixed(2)} h · thuê ngoài ${x.ops.outsourced.toFixed(3)} h · OT ${x.ops.overtime.toFixed(2)} h · adherence ${pct(x.ops.adherence)}% · util ${pct(x.ops.util)}%`);
  console.log(`  SL hứa/model: ${x.sl.map((c: any) => `${c.c} ${pct(c.promised)}/${pct(c.sl)} (${(c.margin * 100).toFixed(2)})`).join(' · ')} | N×2 ROI ${pct(x.narrow2.main)} · N×3 ROI ${pct(x.narrow3.main)}`);
  console.log(`  cờ: ${[...x.flags, ...x.extra].join(', ') || '—'} | đỏ web (cảnh báo / vấn đề): ${[...x.webCrit, ...x.issCrit].join(' / ') || 'không'} | đỏ trọng tài: ${x.refCrit.join(' / ') || 'không'}`);
}
if (OUT) writeFileSync(OUT, JSON.stringify(out, null, 1));
