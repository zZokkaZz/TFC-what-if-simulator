/**
 * Tối ưu ROI vòng CHÍNH THỨC (lệnh 2, 03/12/2026): leo đồi + xáo trộn ngẫu nhiên (iterated local search) trên mọi ô game
 * cho đổi của 4 phòng, rồi tinh chỉnh bước nhỏ. KHÔNG đổi model.
 *
 * Ràng buộc (để không ăn "lợi ảo"):
 *  - Ô game khóa giữ R0: máy trộn, dây chuyền, SL type, promotional pressure, promotion horizon.
 *  - Giữ R0 vì model không / chưa tính đủ tác động: order deadline (deadline → changeover chưa mô hình), frozen period
 *    (chưa mô hình), shortage rule (hệ số trial = 0), RM inspection (≈ 0). Quality NL không thấp hơn R0, kể cả khi đổi NCC
 *    (vị nước ép hỏng → hủy hàng: chưa có số; hỏng máy theo bao bì: ước lượng).
 *  - CI phải có trong bảng Negotiate game (loại mọi phương án có CI "ước lượng" của khách hoặc NCC).
 *  - Production interval số ngày nguyên 1–15 (frozen 3 tuần ≥ interval, mentor + cảnh báo web); safety stock TP 0–8 tuần (giới hạn game).
 *
 * Mục tiêu (obj=): cons = ROI thận trọng (mặc định) | slip1 = ROI khi SL trượt 1 điểm | mix = TB (cons, slip1) | main = ROI chính
 *   | robust = TB (thận trọng, SL trượt 2 điểm, bi quan kết hợp).
 * Chạy: OFFICIAL=1 npx tsx scripts/optimize-official.ts obj=cons seed=1 restarts=30 out=/tmp/x.json [start=patch.json]
 * In ra / ghi file: top phương án (patch so với R0 official) kèm ROI chính / thận trọng / SL trượt 1, 2 điểm.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import officialData from '../src/data/official/round0.json';
import type { ComponentKey, Round0Data, SkuKey } from '../src/data/types';
import type { Inputs, Results } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { apply, BASE, OFFICIAL, retune, slipRoi, termsFor } from './eval';
import { COEFFS } from '../src/model/assumptions';

if (!OFFICIAL) throw new Error('Chạy với OFFICIAL=1');
const d = officialData as unknown as Round0Data;
const arg = (k: string, dflt: string) => (process.argv.find((a) => a.startsWith(k + '=')) ?? `${k}=${dflt}`).slice(k.length + 1);
const OBJ = arg('obj', 'cons');
// Chế độ an toàn (safe=1): thêm ràng buộc chống lạc quan ngoài model (lệnh 2, sau khi phân rã phương án tối ưu thô):
//  - hạ agreed reliability ≤ 5 điểm so với gốc của NCC (R0 hoặc niêm yết) — hệ số ×2 mới kiểm với mức hạ ~5 điểm;
//  - trade unit khách giữ R0 (tác động lên cỡ đơn chưa mô hình);
//  - số chỗ kho NL / TP ≥ 1,2 × tồn trung bình (overflow ngày cao điểm bị neo tỷ lệ đánh giá thấp; mentor: +20%);
//  - SL hứa ≤ SL thận trọng − margin (margin= điểm %, mặc định 1,5).
const SAFE = arg('safe', '0') === '1';
const MARGIN = Number(arg('margin', '1.5')) / 100;
const RESTARTS = Number(arg('restarts', '30'));
const OUT = arg('out', '');
const START = arg('start', '');
let seed = Number(arg('seed', '1'));
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };

const C = Object.keys(BASE.sc.components) as ComponentKey[];
const S = Object.keys(BASE.sc.products) as SkuKey[];
const CUST = Object.keys(BASE.sales.customers);
const nego = (c: ComponentKey) => d.purchasing.negotiation.find((x) => x.component === c)!;
const market = (c: ComponentKey) => d.purchasing.market.filter((x) => x.component === c);
const QRANK: Record<string, number> = { Poor: 0, Middle: 1, High: 2 };
const r2 = (x: number) => Math.round(x * 100) / 100;

// ---------- Đánh giá ----------
export interface Scored { ok: boolean; obj: number; main: number; cons: number; slip1: number; slip2: number; r?: Results }
export function evaluate(i: Inputs, withSlip2 = false): Scored {
  const bad: Scored = { ok: false, obj: -9, main: -9, cons: -9, slip1: -9, slip2: -9 };
  for (const s of S) {
    const p = i.sc.products[s];
    if (!Number.isInteger(p.productionIntervalDays) || p.productionIntervalDays < 1 || p.productionIntervalDays > 15) return bad;
    if (p.safetyStockWeeks < 0 || p.safetyStockWeeks > 8) return bad;
  }
  for (const c of C) {
    const x = i.sc.components[c];
    if (x.safetyStockWeeks < 0 || x.lotSizeWeeks < 0.2) return bad;
    if (QRANK[i.purchasing.terms[c].quality] < QRANK[BASE.purchasing.terms[c].quality]) return bad; // kể cả khi đổi NCC
  }
  if (SAFE) {
    for (const c of C) {
      const ref = i.purchasing.suppliers[c] === BASE.purchasing.suppliers[c] ? BASE.purchasing.terms[c].agreedReliability : (d.purchasing.market.find((m) => m.component === c && m.supplier === i.purchasing.suppliers[c])?.agreedReliability ?? 1);
      if (i.purchasing.terms[c].agreedReliability < ref - 0.05 - 1e-9) return bad;
    }
    for (const cu of CUST) if (i.sales.customers[cu].tradeUnit !== BASE.sales.customers[cu].tradeUnit) return bad;
  }
  const r = simulate(i, d);
  if (SAFE) {
    if (i.ops.rmPalletLocations < 1.2 * r.ops.rm.avgPallets || i.ops.fgPalletLocations < 1.2 * r.ops.fg.avgPallets) return bad;
    for (const c of r.conservative.sales.customers) if (c.promised > c.slMeasured - MARGIN + 1e-9) return bad;
  }
  if (r.sales.customers.some((c) => c.ciStale || c.ciBasis === 'estimate')) return bad;
  if (r.purchasing.components.some((c) => c.ciStale || c.ciBasis === 'estimate')) return bad;
  const main = r.finance.roi, cons = r.conservative.roi;
  const slip1 = OBJ === 'slip1' || OBJ === 'mix' || withSlip2 ? slipRoi(i, r, 0.01) : NaN;
  const slip2 = withSlip2 || OBJ === 'robust' ? slipRoi(i, r, 0.02) : NaN;
  const obj = OBJ === 'main' ? main : OBJ === 'slip1' ? slip1 : OBJ === 'mix' ? (cons + slip1) / 2 : OBJ === 'robust' ? (cons + slip2 + combo(i)) / 3 : cons;
  return { ok: true, obj, main, cons, slip1, slip2, r };
}

/** "Bi quan kết hợp" (như scripts/robustness.ts pessimisticCombo) tính nhanh trên cùng dữ liệu: chỉ đổi hệ số SL, không đụng
 *  hiệu chỉnh / cache neo (capacitySlopeB, materialSlScale, customerShortageExp, salesBonusCiShare không dùng trong calibration). */
function combo(i: Inputs): number {
  const keys = ['capacitySlopeB', 'materialSlScale', 'customerShortageExp', 'salesBonusCiShare'] as const;
  const vals = [0.25, 0.33, 1.0, 1 / 3];
  const old = keys.map((k) => COEFFS[k].value);
  keys.forEach((k, j) => { (COEFFS[k] as { value: number }).value = vals[j]; });
  try { return simulate(i, d).finance.roi; } finally { keys.forEach((k, j) => { (COEFFS[k] as { value: number }).value = old[j]; }); }
}

// ---------- Nước đi ----------
type Move = { name: string; f: (i: Inputs) => void; fine?: boolean };
const moves: Move[] = [];
const add = (name: string, f: (i: Inputs) => void, fine = false) => moves.push({ name, f, fine });
const setTerm = (i: Inputs, c: ComponentKey, patch: Record<string, unknown>) => { const t = i.purchasing.terms[c], prev = { ...t }; Object.assign(t, patch); retune(t, prev, {}); };

// Ops
for (const v of [3, 4, 5]) add(`ca ${v}`, (i) => { i.ops.shifts = v; });
for (const v of ['None', 'Minimal', 'Extensive'] as const) add(`PM ${v}`, (i) => { i.ops.preventiveMaintenance = v; });
for (const v of [true, false]) { add(`training ${v}`, (i) => { i.ops.breakdownTraining = v; }); add(`SMED ${v}`, (i) => { i.ops.smed = v; }); add(`speed ${v}`, (i) => { i.ops.increaseSpeed = v; }); }
for (const sh of [3, 4, 5]) for (const pm of ['None', 'Minimal', 'Extensive'] as const) for (const tr of [true, false]) for (const sp of [true, false])
  add(`năng lực ${sh} ca/${pm}/${tr ? 'tr' : '-'}/${sp ? 'sp' : '-'}`, (i) => { i.ops.shifts = sh; i.ops.preventiveMaintenance = pm; i.ops.breakdownTraining = tr; i.ops.increaseSpeed = sp; });
for (let v = 800; v <= 2400; v += 100) { add(`kho NL ${v}`, (i) => { i.ops.rmPalletLocations = v; }); add(`kho TP ${v}`, (i) => { i.ops.fgPalletLocations = v; }); }
for (const dv of [-50, 50]) { add(`kho NL ${dv > 0 ? '+' : ''}${dv}`, (i) => { i.ops.rmPalletLocations = Math.max(0, i.ops.rmPalletLocations + dv); }, true); add(`kho TP ${dv > 0 ? '+' : ''}${dv}`, (i) => { i.ops.fgPalletLocations = Math.max(0, i.ops.fgPalletLocations + dv); }, true); }
for (let v = 1; v <= 6; v++) add(`FTE NL ${v}`, (i) => { i.ops.rmFte = v; });
for (let v = 2; v <= 9; v++) add(`FTE TP ${v}`, (i) => { i.ops.fgFte = v; });
for (let v = 1; v <= 7; v++) add(`intake ${v}`, (i) => { i.ops.intakeDays = v; });

// Supply Chain
for (const c of C) {
  for (let v = 0; v <= 6; v += 0.5) add(`SS NL ${c}=${v}`, (i) => { i.sc.components[c].safetyStockWeeks = v; });
  for (const v of [0.25, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6]) add(`lot NL ${c}=${v}`, (i) => { i.sc.components[c].lotSizeWeeks = v; });
  for (const dv of [-0.1, 0.1]) {
    add(`SS NL ${c} ${dv > 0 ? '+' : ''}${dv}`, (i) => { i.sc.components[c].safetyStockWeeks = r2(Math.max(0, i.sc.components[c].safetyStockWeeks + dv)); }, true);
    add(`lot NL ${c} ${dv > 0 ? '+' : ''}${dv}`, (i) => { i.sc.components[c].lotSizeWeeks = r2(Math.max(0.2, i.sc.components[c].lotSizeWeeks + dv)); }, true);
  }
}
for (const s of S) {
  for (let v = 0; v <= 4; v += 0.25) add(`SS TP ${s}=${v}`, (i) => { i.sc.products[s].safetyStockWeeks = v; });
  for (let v = 5; v <= 15; v++) add(`interval ${s}=${v}`, (i) => { i.sc.products[s].productionIntervalDays = v; });
  for (const dv of [-0.1, 0.1]) add(`SS TP ${s} ${dv > 0 ? '+' : ''}${dv}`, (i) => { i.sc.products[s].safetyStockWeeks = r2(Math.max(0, i.sc.products[s].safetyStockWeeks + dv)); }, true);
  for (const dv of [-1, 1]) add(`interval ${s} ${dv > 0 ? '+' : ''}${dv}`, (i) => { i.sc.products[s].productionIntervalDays = i.sc.products[s].productionIntervalDays + dv; }, true);
}
for (let v = 7; v <= 15; v++) add(`interval cả 6=${v}`, (i) => { for (const s of S) i.sc.products[s].productionIntervalDays = v; });
for (let v = 1; v <= 3.5; v += 0.25) add(`SS TP cả 6=${v}`, (i) => { for (const s of S) i.sc.products[s].safetyStockWeeks = v; });

// Purchasing
for (const c of C) {
  for (const m of market(c)) add(`NCC ${c} → ${m.supplier}`, (i) => { i.purchasing.suppliers[c] = m.supplier; i.purchasing.terms[c] = termsFor(c, m.supplier); });
  const n = nego(c);
  for (const v of n.tradeUnits) add(`${c} trade unit ${v}`, (i) => setTerm(i, c, { tradeUnit: v }));
  for (const v of n.deliveryWindows) add(`${c} window ${v}`, (i) => setTerm(i, c, { deliveryWindow: v }));
  for (const v of n.qualities) add(`${c} quality ${v}`, (i) => { if (QRANK[v] >= QRANK[i.purchasing.terms[c].quality]) setTerm(i, c, { quality: v }); });
  for (let v = 1; v <= 8; v++) add(`${c} payment ${v}`, (i) => setTerm(i, c, { paymentTermWeeks: v }));
  for (let dv = -6; dv <= 3; dv++) if (dv !== 0) add(`${c} agreed rel ${dv > 0 ? '+' : ''}${dv}`, (i) => setTerm(i, c, { agreedReliability: r2(i.purchasing.terms[c].agreedReliability + dv / 100) }), Math.abs(dv) === 1);
  if (/Truck \/ Boat/.test(d.purchasing.contractTransportChoice[c] ?? '')) for (const v of ['Truck', 'Boat']) add(`${c} transport ${v}`, (i) => setTerm(i, c, { transport: v }));
}

// Sales
const tradeUnits = d.sales.options.find((x) => x.key === 'tradeUnit')?.choices ?? [];
for (const cu of CUST) {
  for (let v = 85; v <= 99; v++) add(`${cu} SL hứa ${v}`, (i) => { i.sales.customers[cu].serviceLevel = v / 100; });
  for (let v = 65; v <= 85; v++) add(`${cu} shelf ${v}`, (i) => { i.sales.customers[cu].shelfLife = v / 100; });
  for (let v = 1; v <= 8; v++) add(`${cu} payment ${v}`, (i) => { i.sales.customers[cu].paymentTermWeeks = v; });
  for (const v of tradeUnits) add(`${cu} trade unit ${v}`, (i) => { i.sales.customers[cu].tradeUnit = v; });
  for (const dv of [-0.01, 0.01]) add(`${cu} SL hứa ${dv > 0 ? '+' : '−'}1`, (i) => { i.sales.customers[cu].serviceLevel = r2(i.sales.customers[cu].serviceLevel + dv); }, true);
}
for (let v = 86; v <= 96; v++) add(`SL hứa cả 3=${v}`, (i) => { for (const cu of CUST) i.sales.customers[cu].serviceLevel = v / 100; });
// Bỏ cờ CI game cũ khi điều khoản khách đổi (như eval.apply): official không nhập CI game → luôn null.
for (const m of moves) { const f = m.f; m.f = (i) => { f(i); for (const cu of CUST) i.sales.customers[cu].ciGame = null; }; }

// ---------- Tìm kiếm ----------
const key = (i: Inputs) => JSON.stringify([i.ops, i.sc, i.purchasing.suppliers, C.map((c) => { const t = i.purchasing.terms[c]; return [t.tradeUnit, t.quality, t.deliveryWindow, t.paymentTermWeeks, t.agreedReliability, t.transport]; }), CUST.map((cu) => { const t = i.sales.customers[cu]; return [t.serviceLevel, t.shelfLife, t.paymentTermWeeks, t.tradeUnit]; })]);
const pool = new Map<string, { i: Inputs; s: Scored }>();
const remember = (i: Inputs, s: Scored) => { if (s.ok) pool.set(key(i), { i: structuredClone(i), s: { ...s, r: undefined } }); };
let evals = 0;
function score(i: Inputs): Scored { evals++; return evaluate(i); }
function shuffle<T>(a: T[]): T[] { const b = a.slice(); for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return b; }

function climb(start: Inputs, s0: Scored, fineToo = false): { i: Inputs; s: Scored } {
  let cur = start, best = s0;
  for (let pass = 0; pass < 15; pass++) {
    let improved = false;
    for (const m of shuffle(moves.filter((x) => fineToo || !x.fine))) {
      const t = structuredClone(cur); m.f(t);
      const s = score(t);
      if (s.ok && s.obj > best.obj + 1e-7) { cur = t; best = s; improved = true; remember(t, s); }
    }
    if (!improved) break;
  }
  return { i: cur, s: best };
}

// ---------- Kết quả ----------
const diff = (a: any, b: any): any => { if (typeof b !== 'object' || b === null || Array.isArray(b)) return JSON.stringify(a) === JSON.stringify(b) ? undefined : b; const o: any = {}; for (const k of Object.keys(b)) { const v = diff(a?.[k], b[k]); if (v !== undefined) o[k] = v; } return Object.keys(o).length ? o : undefined; };
export function patchOf(i: Inputs): any {
  const pp: any = diff(BASE, i) ?? {};
  for (const c of C) if (i.purchasing.suppliers[c] !== BASE.purchasing.suppliers[c] || pp.purchasing?.terms?.[c]) ((pp.purchasing ??= {}).terms ??= {})[c] = structuredClone(i.purchasing.terms[c]);
  if (pp.sales?.customers) for (const cu of Object.keys(pp.sales.customers)) delete pp.sales.customers[cu].ciGame;
  return pp;
}

// Chỉ chạy tìm kiếm khi gọi trực tiếp file này; import (vd lấy evaluate / patchOf để kiểm ràng buộc) thì không chạy.
// evaluate đọc obj= / safe= / margin= từ dòng lệnh của script đang chạy.
if (process.argv[1]?.endsWith('optimize-official.ts')) {
  const starts: Inputs[] = [structuredClone(BASE)];
  starts.push(apply({ ops: { shifts: 4, preventiveMaintenance: 'Minimal', breakdownTraining: true, increaseSpeed: true }, sc: { products: Object.fromEntries(S.map((s) => [s, { productionIntervalDays: 10 }])) } }));
  if (START && existsSync(START)) for (const p of JSON.parse(readFileSync(START, 'utf8')) as any[]) starts.push(apply(p.patch ?? p));

  const t0 = Date.now();
  let gBest: { i: Inputs; s: Scored } | null = null;
  for (const st of starts) {
    let { i: cur, s: best } = climb(structuredClone(st), score(st));
    for (let k = 0; k < RESTARTS; k++) {
      const t = structuredClone(cur);
      const n = 2 + Math.floor(rnd() * 6);
      for (let j = 0; j < n; j++) moves[Math.floor(rnd() * moves.length)].f(t);
      const s0 = score(t);
      const res = climb(t, s0.ok ? s0 : { ...s0, obj: -9 });
      if (res.s.obj > best.obj + 1e-7) { cur = res.i; best = res.s; process.stderr.write(`  [${OBJ} seed ${arg('seed', '1')}] restart ${k}: obj ${(best.obj * 100).toFixed(2)}% (chính ${(best.main * 100).toFixed(2)}, thận trọng ${(best.cons * 100).toFixed(2)}) — ${((Date.now() - t0) / 1000).toFixed(0)}s, ${evals} lần chạy\n`); }
    }
    const fine = climb(cur, best, true);
    if (!gBest || fine.s.obj > gBest.s.obj) gBest = fine;
  }

  const top = [...pool.values()].sort((a, b) => b.s.obj - a.s.obj);
  const distinct: { i: Inputs; s: Scored }[] = [];
  for (const x of top) { if (distinct.length >= 25) break; if (!distinct.some((y) => Math.abs(y.s.obj - x.s.obj) < 2e-5)) distinct.push(x); }
  const outList = distinct.map((x) => { const s = evaluate(x.i, true); return { obj: OBJ, seed: arg('seed', '1'), main: s.main, cons: s.cons, slip1: s.slip1, slip2: s.slip2, patch: patchOf(x.i) }; });
  console.log(`obj=${OBJ} seed=${arg('seed', '1')} — ${evals} lần chạy, ${((Date.now() - t0) / 1000).toFixed(0)}s, ${moves.length} nước đi`);
  for (const o of outList.slice(0, 5)) console.log(`ROI ${(o.main * 100).toFixed(2)}% | thận trọng ${(o.cons * 100).toFixed(2)}% | SL trượt 1/2: ${(o.slip1 * 100).toFixed(2)} / ${(o.slip2 * 100).toFixed(2)}%`);
  if (gBest) console.log('BEST PATCH=' + JSON.stringify(patchOf(gBest.i)));
  if (OUT) writeFileSync(OUT, JSON.stringify(outList, null, 1));
}
