/**
 * Bước 4 tối ưu ROUND 2 CHÍNH THỨC (notes/prompts_toi_uu_R2.md): kiểm từng phương án (AN TOÀN / CÂN BẰNG / TẤN CÔNG). KHÔNG đổi model.
 *  - Đóng góp từng nhóm: trả một nhóm ô về gốc R2 (bộ đang nhập), SL hứa tối ưu lại → mất bao nhiêu ROBUST / ROI chính.
 *  - Biến thể: promotion biên thấp / cao của khoảng nhu cầu luật game (giữ forecast đã chọn, không chuẩn hóa lại);
 *    NCC mới giao thấp hơn cam kết 10 điểm; kho TP tràn như game R1 (giãn dao động pallet theo ngày cho khớp overflow game R1); SAVE giao SL thấp hơn model 1,7 điểm (bài học R1); SL trượt đều 1 / 2 điểm.
 *  - SL hứa so với SL model từng khách; cảnh báo đỏ trọng tài (gốc R2 đang nhập) và web (gốc R0, như trên app).
 *  - Bảng ĐIỀN GAME: mọi ô 4 phòng, cũ (bộ R2 đang nhập) → mới, "giữ" nếu không đổi.
 * Số ROI ở đây = trọng tài scripts/eval.ts (simulate) trừ thêm Water ước lượng khi giờ rửa máy trộn tăng (một phía, như optimize-r2).
 * Chạy: OFFICIAL_R2=1 npx tsx scripts/plans-r2.ts <file [{name,patch}]> [out=<file.json>] [md=<file.md>]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { ComponentKey, Round0Data, SkuKey } from '../src/data/types';
import type { Inputs, Results, ScResults } from '../src/model/types';
import { simulate, baselineInputs } from '../src/model/simulate';
import { simulateSales, activeShare, catMgmtCells, catKey } from '../src/model/sales';
import { crossWarnings } from '../src/model/warnings';
import { roleScores } from '../src/model/kpi';
import { lineSettings, mixerNames } from '../src/model/machines';
import { BASE, apply } from './eval';
import gR1 from '../src/data/official/round1_results.json';
import { d, SKUS, COMPS, CUSTS, evaluate, normalize, parseAllow, flagsOf, sigmaScore, promoUp, WATER_R0, CLEAN_BASE, CLEAN_R0, type Opts } from './optimize-r2';

const arg = (k: string, dflt: string) => (process.argv.find((a) => a.startsWith(k + '=')) ?? `${k}=${dflt}`).slice(k.length + 1);
const FILE = process.argv[2], OUT = arg('out', ''), MD = arg('md', '');
const plans = JSON.parse(readFileSync(FILE, 'utf8')) as { name: string; patch: any }[];
const pct = (x: number) => (x * 100).toFixed(2);
const pt = (x: number) => (x >= 0 ? '+' : '') + (x * 100).toFixed(2);
const eur = (x: number) => Math.round(x).toLocaleString('vi-VN');
const clip01 = (x: number) => Math.max(0, Math.min(1, x));
const ALL: Opts = { obj: 'robust', allow: parseAllow('all'), optPromise: true };

// ---------- Chấm với một bộ dữ liệu bất kỳ (biến thể promotion dùng bản sao dữ liệu) ----------
const slipSc = (sc: ScResults, slip: number): ScResults => ({ ...sc, products: sc.products.map((p) => ({ ...p, slPiecesEst: clip01(p.slPiecesEst - slip), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip01((p.sheet.slOrderLines.value ?? p.slPiecesEst) - slip) } } })) });
const cleanOf = (r: Results) => r.ops.mixers.reduce((s, m) => s + m.cleanHours, 0);
function red(i: Inputs, r: Results, data: Round0Data): string[] {
  const out: string[] = [];
  for (const p of r.sc.products) if (p.allowedAgeWeeks !== null && p.maxAgeWeeks > p.allowedAgeWeeks + 1e-9) out.push(`tuổi tồn ${p.sku} ${p.maxAgeWeeks.toFixed(1)} > ${p.allowedAgeWeeks.toFixed(1)} tuần`);
  for (const m of r.ops.mixers) if (m.utilization > 1) out.push(`máy trộn ${m.name} quá tải ${pct(m.utilization)}%`);
  if (r.ops.mixer.excessLitersPerWeek > 1) out.push(`mẻ trộn dưới tối thiểu (dư ${Math.round(r.ops.mixer.excessLitersPerWeek)} L/tuần)`);
  for (const c of r.sc.components) if (c.availability < 0.95) out.push(`availability ${c.key ?? ''} ${pct(c.availability)}%`);
  for (const l of r.ops.lines) if (l.needHours > 168 || l.outsourced > 1) out.push(`dây chuyền ${l.name} cần ${l.needHours.toFixed(0)} giờ/tuần`);
  for (const c of r.sales.customers) if (activeShare(data, i, c.customer) > 0 && (c.ciStale || c.ciBasis === 'estimate')) out.push(`CI ${c.customer} ước lượng`);
  for (const c of r.purchasing.components) if (c.ciStale || c.ciBasis === 'estimate') out.push(`CI NCC ${c.key ?? ''} ước lượng`);
  return out;
}
function score(i: Inputs, data: Round0Data = d) {
  const r = simulate(i, data);
  const water = WATER_R0 * Math.max(0, cleanOf(r) - CLEAN_BASE) / Math.max(1e-9, CLEAN_R0);
  const inv = r.finance.investment, op = r.finance.operatingProfit - water;
  const rev1 = simulateSales(data, slipSc(r.sc, 0.01), i).realizedRevenue, rev2 = simulateSales(data, slipSc(r.sc, 0.02), i).realizedRevenue;
  const main = op / inv, cons = (r.conservative.operatingProfit - water) / inv;
  const slip1 = (op - (r.sales.realizedRevenue - rev1)) / inv, slip2 = (op - (r.sales.realizedRevenue - rev2)) / inv;
  return { r, main, cons, slip1, slip2, robust: (cons + slip1 + slip2) / 3, water, op, inv, rev: r.finance.realizedRevenue, mainNoWater: r.finance.roi, red: red(i, r, data) };
}
const R0IN = baselineInputs(d);
const baseRes = simulate(BASE, d), r0Res = simulate(R0IN, d);
const critical = (i: Inputs, r: Results, b: Inputs, br: Results, data: Round0Data = d) => crossWarnings(data, b, i, r, br).filter((w) => w.severity === 'critical').map((w) => w.title);

// ---------- Nhóm ô (trả về gốc R2) ----------
type Group = { name: string; revert: (i: Inputs) => void; keepPromise?: boolean };
const B = BASE;
const GROUPS: Group[] = [
  { name: 'Sales: SL hứa (về 92% như bộ đang nhập)', revert: (i) => { for (const c of CUSTS) i.sales.customers[c].serviceLevel = B.sales.customers[c].serviceLevel; }, keepPromise: true },
  { name: 'Ops: dây chuyền (chính, ca, SMED, speed, dây chuyền thêm, gán SKU)', revert: (i) => { Object.assign(i.ops, { bottlingLine: B.ops.bottlingLine, shifts: B.ops.shifts, smed: B.ops.smed, increaseSpeed: B.ops.increaseSpeed, extraLines: structuredClone(B.ops.extraLines ?? []), skuLine: { ...(B.ops.skuLine ?? {}) } }); } },
  { name: 'Ops: máy trộn (chính, máy thêm, gán SKU)', revert: (i) => { Object.assign(i.ops, { mixer: B.ops.mixer, extraMixers: [...(B.ops.extraMixers ?? [])], skuMixer: { ...(B.ops.skuMixer ?? {}) } }); } },
  { name: 'Ops: kho NL (pallet, FTE, intake)', revert: (i) => { Object.assign(i.ops, { rmPalletLocations: B.ops.rmPalletLocations, rmFte: B.ops.rmFte, intakeDays: B.ops.intakeDays }); } },
  { name: 'Ops: kho TP (pallet, FTE)', revert: (i) => { Object.assign(i.ops, { fgPalletLocations: B.ops.fgPalletLocations, fgFte: B.ops.fgFte }); } },
  { name: 'Ops: RM inspection', revert: (i) => { i.ops.rmInspection = { ...B.ops.rmInspection }; } },
  { name: 'Ops: PM + training', revert: (i) => { i.ops.preventiveMaintenance = B.ops.preventiveMaintenance; i.ops.breakdownTraining = B.ops.breakdownTraining; } },
  { name: 'SC: SS + lot size NL', revert: (i) => { i.sc.components = structuredClone(B.sc.components); } },
  { name: 'SC: SS TP', revert: (i) => { for (const s of SKUS) i.sc.products[s].safetyStockWeeks = B.sc.products[s].safetyStockWeeks; } },
  { name: 'SC: production interval', revert: (i) => { for (const s of SKUS) i.sc.products[s].productionIntervalDays = B.sc.products[s].productionIntervalDays; } },
  ...COMPS.map((c): Group => ({
    name: `Pur: ${c} (NCC, điều khoản, NCC phụ)`, revert: (i) => {
      i.purchasing.suppliers[c] = B.purchasing.suppliers[c]; i.purchasing.terms[c] = structuredClone(B.purchasing.terms[c]);
      const sec = { ...(i.purchasing.secondary ?? {}) }; delete sec[c]; if (B.purchasing.secondary?.[c]) sec[c] = B.purchasing.secondary[c]; i.purchasing.secondary = sec;
    },
  })),
  { name: 'Sales: shelf life', revert: (i) => { for (const c of CUSTS) i.sales.customers[c].shelfLife = B.sales.customers[c].shelfLife; } },
  { name: 'Sales: promotion', revert: (i) => { for (const c of CUSTS) i.sales.customers[c].promotionalPressure = B.sales.customers[c].promotionalPressure; } },
  { name: 'Sales: order deadline', revert: (i) => { for (const c of CUSTS) i.sales.customers[c].orderDeadline = B.sales.customers[c].orderDeadline; } },
  { name: 'Sales: trade unit khách', revert: (i) => { for (const c of CUSTS) i.sales.customers[c].tradeUnit = B.sales.customers[c].tradeUnit; } },
  { name: 'Sales: payment term khách', revert: (i) => { for (const c of CUSTS) i.sales.customers[c].paymentTermWeeks = B.sales.customers[c].paymentTermWeeks; } },
  { name: 'Sales: cat. mgmt', revert: (i) => { i.sales.catMgmtOff = [...(B.sales.catMgmtOff ?? [])]; } },
];
function ablate(plan: Inputs, g: Group) {
  const i = structuredClone(plan);
  g.revert(i);
  if (JSON.stringify(i) === JSON.stringify(plan)) return null;
  const t = structuredClone(i);
  const s = evaluate(t, { ...ALL, optPromise: !g.keepPromise });
  if (s.ok) return { robust: s.robust, main: s.main, note: '', promises: s.promises };
  // vi phạm luật → vẫn chấm (SL hứa của phương án) để biết độ lớn, ghi lý do
  normalize(i);
  const e = score(i);
  return { robust: e.robust, main: e.main, note: `vi phạm: ${s.why}`, promises: undefined };
}

// ---------- Biến thể promotion: biên thấp / cao của khoảng nhu cầu (luật tab 6), giữ forecast đã chọn ----------
function promoData(kind: 'low' | 'high'): Round0Data {
  const data = structuredClone(d);
  const o = data.sales.options.find((x) => x.key === 'promotionalPressure')!;
  const lv = o.levels as Record<string, { min: number; max: number }>;
  // R0 = Light: biên thấp = mức mới ở min, Light ở max (tỷ lệ nhỏ nhất); biên cao = ngược lại
  for (const k of Object.keys(lv)) {
    const { min, max } = lv[k];
    const v = k === 'Light' ? (kind === 'low' ? max : min) : (kind === 'low' ? min : max);
    lv[k] = { min: v, max: v };
  }
  return data;
}
const PROMO_LOW = promoData('low'), PROMO_HIGH = promoData('high');
// σ nhu cầu × k: xem optimize-r2 sigmaSc / sigmaScore (chỉ thiếu hàng TP của phương án tăng, mốc R0 giữ nguyên).
// Energy: model giữ R0 (finance.ts). Game R1: Energy 218.537 → 199.884 khi giờ chạy model 112,1 → 94,5 giờ/tuần (1 điểm dữ liệu, không tỷ lệ thẳng)
// → phép thử một phía: trừ Energy R0 × (giờ chạy tăng so với gốc R2) ÷ giờ chạy R0; giờ chạy giảm thì không cộng lời.
const ENERGY_R0 = d.finance.lines.find((l) => /^Energy$/i.test(l.label))!.value;
const runOf = (r: Results) => r.ops.lines.reduce((x, l) => x + l.run, 0);
const RUN_BASE = runOf(baseRes), RUN_R0 = runOf(r0Res);
// Kho TP: model ép phẳng dao động tồn theo ngày → overflow thấp hơn game (R1: game 13.871 vs model 2.456 với cùng quyết định, 1.465 chỗ).
// Phép thử một phía: giãn dao động pallet kho TP quanh trung bình theo hệ số f sao cho overflow của bộ R1 (= gốc R2) khớp game R1,
// rồi áp cùng f cho phương án (chỗ kho TP của phương án). Chỉ trừ phần overflow tăng thêm (€3/pallet/ngày), không đổi model.
const FG_GAME_R1 = (gR1 as any).finance.find((x: any) => x.label === 'Overflow finished goods warehouse').r1 as number;
const PPD = baseRes.ops.fg.overflowCost / Math.max(1e-9, baseRes.ops.fg.daily.overflow.reduce((a, x) => a + x, 0)); // €/pallet/ngày (luật game)
function fgSpread(r: Results, f: number) {
  const p = r.ops.fg.daily.pallets, m = p.reduce((a, x) => a + x, 0) / p.length, cap = r.ops.fg.capacity;
  return p.reduce((a, x) => a + Math.max(0, m + f * (x - m) - cap), 0) * PPD;
}
const FG_F = (() => { let lo = 1, hi = 20; for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (fgSpread(baseRes, mid) < FG_GAME_R1) lo = mid; else hi = mid; } return (lo + hi) / 2; })();

// ---------- Bảng ĐIỀN GAME ----------
const skuName = (s: SkuKey) => d.meta.skuNames?.[s] ?? s;
const compName = (c: ComponentKey) => d.components.find((x) => x.key === c)?.name ?? c;
const yes = (b: boolean) => (b ? 'Có' : 'Không');
const slp = (x: number) => `${Math.round(x * 1000) / 10}%`;
function cells(i: Inputs): [string, string, string][] {
  const rows: [string, string, string][] = [];
  const o = i.ops, ls = lineSettings(o, d), ms = mixerNames(o, d);
  for (const c of COMPS) rows.push(['Ops', `RM inspection ${compName(c)}`, o.rmInspection[c] ? 'Bật' : 'Tắt']);
  rows.push(['Ops', 'Kho NL: pallet locations', String(o.rmPalletLocations)], ['Ops', 'Kho NL: FTE', String(o.rmFte)], ['Ops', 'Kho NL: intake (ngày/tuần nhận hàng)', String(o.intakeDays)]);
  rows.push(['Ops', 'Máy trộn chính', o.mixer]);
  for (let k = 0; k < 2; k++) rows.push(['Ops', `Máy trộn thêm ${k + 1}`, ms[k + 1] ?? '— (không)']);
  for (const s of SKUS) rows.push(['Ops', `Gán máy trộn: ${skuName(s)}`, o.skuMixer?.[s] && ms.includes(o.skuMixer[s]!) ? o.skuMixer[s]! : o.mixer]);
  rows.push(['Ops', 'Preventive maintenance', o.preventiveMaintenance], ['Ops', 'Breakdown training', yes(o.breakdownTraining)]);
  rows.push(['Ops', 'Dây chuyền chính', o.bottlingLine], ['Ops', 'Dây chuyền chính: số ca', String(o.shifts)], ['Ops', 'Dây chuyền chính: SMED', yes(o.smed)], ['Ops', 'Dây chuyền chính: increase speed', yes(o.increaseSpeed)]);
  for (let k = 0; k < 2; k++) {
    const l = ls[k + 1];
    rows.push(['Ops', `Dây chuyền thêm ${k + 1}`, l ? `${l.name} · ${l.shifts} ca · SMED ${yes(l.smed)} · speed ${yes(l.increaseSpeed)}` : '— (không)']);
  }
  const lnames = ls.map((l) => l.name);
  for (const s of SKUS) rows.push(['Ops', `Gán dây chuyền: ${skuName(s)}`, o.skuLine?.[s] && lnames.includes(o.skuLine[s]!) ? o.skuLine[s]! : o.bottlingLine]);
  rows.push(['Ops', 'Kho TP: pallet locations', String(o.fgPalletLocations)], ['Ops', 'Kho TP: FTE', String(o.fgFte)]);
  for (const c of COMPS) rows.push(['SC', `SS NL ${compName(c)} (tuần)`, String(i.sc.components[c].safetyStockWeeks)], ['SC', `Lot size NL ${compName(c)} (tuần)`, String(i.sc.components[c].lotSizeWeeks)]);
  rows.push(['SC', 'Frozen period (tuần)', String(i.sc.frozenPeriodWeeks)]);
  for (const s of SKUS) rows.push(['SC', `Production interval ${skuName(s)} (ngày)`, String(i.sc.products[s].productionIntervalDays)], ['SC', `SS TP ${skuName(s)} (tuần)`, String(i.sc.products[s].safetyStockWeeks)]);
  for (const c of COMPS) {
    const t = i.purchasing.terms[c];
    rows.push(['Purchasing', `${compName(c)}: NCC`, i.purchasing.suppliers[c]], ['Purchasing', `${compName(c)}: transport`, t.transport], ['Purchasing', `${compName(c)}: trade unit`, t.tradeUnit],
      ['Purchasing', `${compName(c)}: quality`, t.quality], ['Purchasing', `${compName(c)}: delivery window`, t.deliveryWindow], ['Purchasing', `${compName(c)}: payment term (tuần)`, String(t.paymentTermWeeks)],
      ['Purchasing', `${compName(c)}: agreed reliability`, slp(t.agreedReliability)]);
    if ((d.purchasing.dualSourcing?.components ?? []).includes(c)) rows.push(['Purchasing', `${compName(c)}: NCC phụ (dual sourcing)`, i.purchasing.secondary?.[c] ?? '— (không)']);
  }
  for (const c of CUSTS) {
    const t = i.sales.customers[c];
    rows.push(['Sales', `${c}: SL type`, t.serviceLevelType], ['Sales', `${c}: service level hứa`, slp(t.serviceLevel)], ['Sales', `${c}: shelf life`, slp(t.shelfLife)],
      ['Sales', `${c}: payment term (tuần)`, String(t.paymentTermWeeks)], ['Sales', `${c}: trade unit`, t.tradeUnit], ['Sales', `${c}: order deadline`, t.orderDeadline],
      ['Sales', `${c}: promotional pressure`, t.promotionalPressure], ['Sales', `${c}: promotion horizon`, t.promotionHorizon]);
  }
  rows.push(['Sales', 'Shortage rule', i.sales.shortageRule], ['Sales', 'Customer priority', i.sales.customerPriority.join(' > ')]);
  for (const s of SKUS) rows.push(['Sales', `Forecast ${skuName(s)} (tăng/giảm %)`, `${Math.round((i.sales.forecastPct[s] ?? 0) * 100)}%`]);
  const off = new Set(i.sales.catMgmtOff ?? []);
  for (const { customer, sku } of catMgmtCells(d)) rows.push(['Sales', `Cat. mgmt ${customer} × ${skuName(sku)}`, off.has(catKey(customer, sku)) ? 'BỎ tick (không bán)' : 'Tick (bán)']);
  return rows;
}
function fillTable(i: Inputs) {
  const a = cells(BASE), b = cells(i);
  return b.map(([dept, cell, v], k) => ({ dept, cell, old: a[k][2], now: v, changed: a[k][2] !== v }));
}

// ---------- Chạy ----------
const out: any[] = [];
const md: string[] = [];
for (const p of plans) {
  const plan = apply(p.patch);
  const t = structuredClone(plan);
  const ev = evaluate(t, ALL); // chuẩn hóa + kiểm (không đổi SL hứa nếu đã tối ưu: so sánh bên dưới)
  const s = score(plan);
  const flags = flagsOf(plan, s.r);
  const critR2 = critical(plan, s.r, BASE, baseRes), critR0 = critical(plan, s.r, R0IN, r0Res);
  // SL hứa vs SL model từng khách
  const slRows = s.r.sales.customers.filter((c) => activeShare(d, plan, c.customer) > 0).map((c) => ({ customer: c.customer, promised: c.promised, sl: c.slMeasured, margin: c.slMeasured - c.promised, penalty: c.penalty }));
  // CI model dùng (bảng game) cho điều khoản mới — đội đo lại bằng Negotiate trước khi nhập
  const ciRows = [
    ...s.r.sales.customers.filter((c) => activeShare(d, plan, c.customer) > 0).map((c) => ({ who: `Khách ${c.customer}`, ci: c.contractIndex, basis: c.ciBasis, base: baseRes.sales.customers.find((x) => x.customer === c.customer)!.contractIndex })),
    ...s.r.purchasing.components.map((c) => ({ who: `NCC ${c.key} (${c.supplier})`, ci: c.contractIndex, basis: c.ciBasis, base: baseRes.purchasing.components.find((x) => x.key === c.key)!.contractIndex })),
  ];
  // điểm 4 phòng (luật tab luật; neo R0 như trên web / eval.ts) — gốc R2 để so
  const rs = roleScores(d, s.r, r0Res), rsB = roleScores(d, baseRes, r0Res);
  const scores = rs.map((x, j) => ({ dept: x.dept, value: x.scenario, base: rsB[j].scenario, unit: x.unit, good: x.good }));
  // tuổi tồn tối đa vs tuổi cho phép (shelf life khách cao nhất), obsolete, SL SKU
  const ages = s.r.sc.products.map((p) => ({ sku: p.sku, max: p.maxAgeWeeks, allowed: p.allowedAgeWeeks, obsolete: p.obsoleteEst, sl: p.slPiecesEst, slBase: baseRes.sc.products.find((x) => x.sku === p.sku)!.slPiecesEst }));
  // SAVE thấp hơn model 1,7 điểm
  const s17 = simulateSales(d, slipSc(s.r.sc, 0.017), plan);
  const saveRow = s17.customers.find((c) => c.customer === 'SAVE'), save0 = s.r.sales.customers.find((c) => c.customer === 'SAVE');
  const save17 = saveRow && save0 ? { roi: (s.op + (saveRow.revenue - save0.revenue)) / s.inv, sl: saveRow.slMeasured, promised: save0.promised } : null;
  // promotion biên thấp / cao (mọi phương án: Light của bộ gốc cũng đổi theo biên)
  const promo = Object.fromEntries((['low', 'high'] as const).map((k) => {
    const data = k === 'low' ? PROMO_LOW : PROMO_HIGH;
    const e = score(plan, data);
    return [k, { main: e.main, robust: e.robust, red: e.red, crit: critical(plan, e.r, BASE, simulate(BASE, data), data) }];
  }));
  // σ nhu cầu tăng 25% / 50% (promotion nặng làm nhu cầu biến động hơn — CHƯA mô hình). CHỈ thiếu hàng TP của phương án tăng, mốc R0 giữ
  // nguyên (optimize-r2 sigmaSc): nhân σ trong dữ liệu làm tăng cả thiếu hàng bộ R0 làm mốc → sai chiều (bản đầu 12/12). SL hứa giữ nguyên.
  const sigma = Object.fromEntries(([['x1.1', 1.1], ['x1.25', 1.25], ['x1.5', 1.5]] as const).map(([k, kv]) => {
    const e = sigmaScore(plan, s.r, kv, s.water);
    return [k, { main: e.main, robust: e.robust, red: [] as string[] }];
  }));
  // đường cong σ × k (cùng phép thử) để tìm điểm hòa giữa các phương án
  const sigmaCurve = [1, 1.05, 1.1, 1.15, 1.2, 1.25, 1.3, 1.4, 1.5].map((k) => ({ k, robust: sigmaScore(plan, s.r, k, s.water).robust }));
  // Energy theo giờ chạy (một phía)
  const runPlan = runOf(s.r), energy = ENERGY_R0 * Math.max(0, runPlan - RUN_BASE) / RUN_R0;
  const energyRoi = { run: runPlan, runBase: RUN_BASE, deduct: energy, main: (s.op - energy) / s.inv, robust: s.robust - energy / s.inv };
  // Cảnh báo đỏ sc-sl ("SL TP giảm ở n SKU → penalty tăng €x") tách bằng số: phần do SL SKU giảm (giữ SL hứa 92% như gốc)
  // và phần do hứa SL cao hơn (thưởng / phạt SL đổi, bù bằng Contracted sales vì CI khách tăng)
  const rowSum = (r: Results, re: RegExp) => r.finance.rows.filter((x) => !x.isTotal && re.test(x.label)).reduce((a, x) => a + x.value, 0);
  const PENRE = /^Penalty service level/, CONRE = /^Contracted sales/;
  const i92 = structuredClone(plan);
  for (const c of CUSTS) { i92.sales.customers[c].serviceLevel = BASE.sales.customers[c].serviceLevel; i92.sales.customers[c].ciGame = null; }
  const r92 = simulate(i92, d);
  const slSplit = {
    penTotal: rowSum(s.r, PENRE) - rowSum(baseRes, PENRE),
    penBySlDrop: rowSum(r92, PENRE) - rowSum(baseRes, PENRE),
    penByPromise: rowSum(s.r, PENRE) - rowSum(r92, PENRE),
    contractedByPromise: rowSum(s.r, CONRE) - rowSum(r92, CONRE),
    revenueTotal: s.r.finance.realizedRevenue - baseRes.finance.realizedRevenue,
  };
  // Kho TP tràn như game R1 (giãn dao động f)
  const fgExtra = Math.max(0, fgSpread(s.r, FG_F) - s.r.ops.fg.overflowCost);
  const fgStress = { f: FG_F, cap: s.r.ops.fg.capacity, model: s.r.ops.fg.overflowCost, stressed: s.r.ops.fg.overflowCost + fgExtra, deduct: fgExtra, main: (s.op - fgExtra) / s.inv, robust: s.robust - fgExtra / s.inv };
  // Quét số chỗ kho TP (giữ mọi ô khác): tốt nhất theo model và theo phép thử tràn như game R1
  const fgScan: { cap: number; robust: number; robustStress: number }[] = [];
  for (let cap = 1000; cap <= 1600; cap += 25) {
    const i2 = structuredClone(plan); i2.ops.fgPalletLocations = cap;
    const e = score(i2), ex = Math.max(0, fgSpread(e.r, FG_F) - e.r.ops.fg.overflowCost);
    fgScan.push({ cap, robust: e.robust, robustStress: e.robust - ex / e.inv });
  }
  const bestM = fgScan.reduce((x, y) => (y.robust > x.robust ? y : x)), bestS = fgScan.reduce((x, y) => (y.robustStress > x.robustStress ? y : x));
  Object.assign(fgStress, { bestCapModel: bestM.cap, bestCapStress: bestS.cap, atStressCap: bestS });
  // NCC mới: reliability thực tế = cam kết − 10 điểm
  const newSup = COMPS.filter((c) => plan.purchasing.suppliers[c] !== BASE.purchasing.suppliers[c]);
  let ncc10: any = null;
  if (newSup.length) {
    const i2 = structuredClone(plan);
    for (const c of newSup) i2.purchasing.terms[c].reliabilityActual = Math.max(0, i2.purchasing.terms[c].agreedReliability - 0.10);
    const e = score(i2);
    ncc10 = { comps: newSup, main: e.main, robust: e.robust, red: e.red };
  }
  // đóng góp nhóm
  const groups = GROUPS.map((g) => { const a = ablate(plan, g); return a ? { group: g.name, robust: a.robust, main: a.main, lossRobust: s.robust - a.robust, lossMain: s.main - a.main, note: a.note } : null; })
    .filter(Boolean).sort((x: any, y: any) => y.lossRobust - x.lossRobust);
  const res = {
    name: p.name, patch: p.patch, check: ev.ok ? 'đạt luật chống lợi ảo' : `VI PHẠM: ${ev.why}`, flags,
    roi: { main: s.main, cons: s.cons, slip1: s.slip1, slip2: s.slip2, robust: s.robust, mainNoWater: s.mainNoWater, water: s.water },
    // như optimize-r2 obj=hedge / hedge4: chỉ phương án TĂNG promotion mới chịu phép thử σ (promotion ↑ → biến động ↑, model chưa tính); không tăng → = ROBUST
    promoUp: promoUp(plan), hedge: promoUp(plan) ? (s.robust + sigma['x1.25'].robust + promo.low.robust) / 3 : s.robust,
    hedge4: promoUp(plan) ? (s.robust + sigma['x1.25'].robust + promo.low.robust + sigma['x1.5'].robust) / 4 : s.robust,
    // như optimize-r2 obj=hedgeAll: MỌI phương án cùng 3 tình huống (bình thường, σ ×1,25, promotion biên thấp) — mục tiêu tối ưu cuối của 3 phương án
    hedgeAll: (s.robust + sigma['x1.25'].robust + promo.low.robust) / 3,
    op: s.op, inv: s.inv, rev: s.rev, scores, ciRows, critR2, critR0, red: s.red, slRows, ages, save17, promo, sigma, sigmaCurve, energy: energyRoi, fgStress, slSplit, ncc10, groups, fill: fillTable(plan),
  };
  out.push(res);
  console.log(`\n=== ${p.name}  [${res.check}]`);
  console.log(`ROI chính ${pct(s.main)}% (trọng tài, chưa trừ Water: ${pct(s.mainNoWater)}%) | thận trọng ${pct(s.cons)} | trượt 1/2 ${pct(s.slip1)}/${pct(s.slip2)} | ROBUST ${pct(s.robust)} | OP ${eur(s.op)} | Investment ${eur(s.inv)} | Revenue ${eur(s.rev)} | Water ước lượng trừ thêm ${eur(s.water)}`);
  console.log(`CI (gốc R2 → mới, nguồn): ${ciRows.map((x) => `${x.who} ${x.base.toFixed(4)} → ${x.ci.toFixed(4)} (${x.basis})`).join(' · ')}`);
  console.log(`Điểm 4 phòng (gốc R2 → mới): ${scores.map((x) => `${x.dept} ${x.unit === 'eur' ? eur(x.base) : x.unit === 'pct' ? pct(x.base) + '%' : x.base.toFixed(4)} → ${x.unit === 'eur' ? eur(x.value) : x.unit === 'pct' ? pct(x.value) + '%' : x.value.toFixed(4)} (${x.good === 'up' ? 'cao' : 'thấp'} là tốt)`).join(' · ')}`);
  console.log(`Cờ: ${flags.join(', ') || '—'} | Cảnh báo đỏ trọng tài (gốc R2): ${critR2.join(' / ') || 'không'} | web (gốc R0): ${critR0.join(' / ') || 'không'} | luật: ${s.red.join(' / ') || 'không vi phạm'}`);
  console.log(`SL hứa vs SL model: ${slRows.map((x) => `${x.customer} hứa ${pct(x.promised)} / model ${pct(x.sl)} (dư ${pt(x.margin)} điểm)`).join(' · ')}`);
  console.log(`Tuổi tồn tối đa / cho phép (tuần), obsolete, SL SKU (gốc → mới): ${ages.map((a) => `${a.sku} ${a.max.toFixed(1)}/${(a.allowed ?? NaN).toFixed(1)} obs ${pct(a.obsolete)}% SL ${pct(a.slBase)}→${pct(a.sl)}`).join(' · ')}`);
  console.log(`Penalty SL (Δ so với gốc R2): tổng ${eur(slSplit.penTotal)} = do SL SKU đổi (giữ hứa 92%) ${eur(slSplit.penBySlDrop)} + do hứa SL cao hơn ${eur(slSplit.penByPromise)}; hứa cao hơn làm Contracted sales ${slSplit.contractedByPromise >= 0 ? '+' : ''}${eur(slSplit.contractedByPromise)}; Realized revenue ${slSplit.revenueTotal >= 0 ? '+' : ''}${eur(slSplit.revenueTotal)}`);
  if (save17) console.log(`SAVE giao thấp hơn model 1,7 điểm: SL ${pct(save17.sl)} (hứa ${pct(save17.promised)}) → ROI chính ${pct(save17.roi)}%`);
  if (promo) console.log(`Promotion biên thấp: ROI ${pct(promo.low.main)} / ROBUST ${pct(promo.low.robust)} ${promo.low.red.join(' / ')} | biên cao: ROI ${pct(promo.high.main)} / ROBUST ${pct(promo.high.robust)} ${promo.high.red.join(' / ')}`);
  if (sigma) console.log(`Promotion làm σ nhu cầu ×1,25: ROI ${pct(sigma['x1.25'].main)} / ROBUST ${pct(sigma['x1.25'].robust)} ${sigma['x1.25'].red.join(' / ')} | ×1,5: ROI ${pct(sigma['x1.5'].main)} / ROBUST ${pct(sigma['x1.5'].robust)} ${sigma['x1.5'].red.join(' / ')}`);
  console.log(`Energy theo giờ chạy: ${runPlan.toFixed(1)} giờ/tuần (gốc R2 ${RUN_BASE.toFixed(1)}) → trừ ${eur(energy)} → ROI ${pct(energyRoi.main)} / ROBUST ${pct(energyRoi.robust)}`);
  console.log(`Kho TP tràn như game R1 (dao động ×${FG_F.toFixed(2)}): ${fgStress.cap} chỗ, overflow model ${eur(fgStress.model)} → ${eur(fgStress.stressed)} → ROI ${pct(fgStress.main)} / ROBUST ${pct(fgStress.robust)} | quét chỗ: tốt nhất model ${bestM.cap} (ROBUST ${pct(bestM.robust)}), tốt nhất khi tràn như R1 ${bestS.cap} (ROBUST model ${pct(bestS.robust)}, khi tràn ${pct(bestS.robustStress)})`);
  if (ncc10) console.log(`NCC mới (${ncc10.comps.join(', ')}) giao thấp hơn cam kết 10 điểm: ROI ${pct(ncc10.main)} / ROBUST ${pct(ncc10.robust)} ${ncc10.red.join(' / ')}`);
  console.log('Đóng góp nhóm (bỏ nhóm → mất ROBUST / ROI chính, điểm %):');
  for (const g of groups as any[]) console.log(`  ${g.group}: ${pt(g.lossRobust)} / ${pt(g.lossMain)}${g.note ? ` (${g.note})` : ''}`);
  md.push(`### ${p.name}\n\n| Phòng | Ô | Cũ (R2 đang nhập) | Mới |\n|---|---|---|---|\n${res.fill.map((r) => `| ${r.dept} | ${r.cell} | ${r.old} | ${r.changed ? `**${r.now}**` : 'giữ'} |`).join('\n')}\n`);
}
if (OUT) writeFileSync(OUT, JSON.stringify(out, null, 1));
if (MD) writeFileSync(MD, md.join('\n'));
