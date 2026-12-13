/**
 * Bước 3 tối ưu ROUND 2 CHÍNH THỨC (notes/prompts_toi_uu_R2.md): kiểm TƯƠNG TÁC các cặp / bộ ba ô quanh một phương án.
 * KHÔNG đổi model; cùng luật chống lợi ảo, cùng mục tiêu, cùng SL hứa tối ưu trong như scripts/optimize-r2.ts.
 * Mỗi lưới chấm ĐỦ mọi tổ hợp, rồi so:
 *   - "từng ô một": tối ưu lần lượt từng ô (giữ các ô kia), 2 vòng — cách leo đồi một nước đi làm được;
 *   - "cả lưới": tổ hợp tốt nhất. Chênh (cả lưới − từng ô một) > 0 = có tương tác mà đổi từng ô một bỏ sót.
 * Lưới: SL hứa × SS TP × interval (từng SKU + cả 6) · số ca × máy trộn × dây chuyền thêm · số ca × máy trộn × máy trộn thêm ·
 *       forecast × SS TP (chỉ để kiểm: forecast ≠ % gợi ý là lợi ảo, không dùng) · cat. mgmt × kho TP · NCC × agreed reliability × SS NL.
 * Ghi ra (out=) các bộ tốt hơn phương án vào để tối ưu lại cục bộ: OFFICIAL_R2=1 npx tsx scripts/optimize-r2.ts start=<out> ...
 * Chạy: OFFICIAL_R2=1 npx tsx scripts/interact-r2.ts start=<file top .json> [k=0] allow=all|bal|safe [obj=robust] [out=<file.json>]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import type { ComponentKey } from '../src/data/types';
import type { Inputs } from '../src/model/types';
import { catMgmtCells } from '../src/model/sales';
import { apply } from './eval';
import { SKUS, COMPS, d, evaluate, exact, moves, patchOf, parseAllow, type Opts, type Scored } from './optimize-r2';

const arg = (k: string, dflt: string) => (process.argv.find((a) => a.startsWith(k + '=')) ?? `${k}=${dflt}`).slice(k.length + 1);
const START = arg('start', ''), K = Number(arg('k', '0')), OUT = arg('out', '');
const opts: Opts = { obj: arg('obj', 'robust') as Opts['obj'], allow: parseAllow(arg('allow', 'all')), optPromise: true };
const js = JSON.parse(readFileSync(START, 'utf8'));
const list = (Array.isArray(js) ? js : js.top) as any[];
const start: Inputs = apply(list[K].patch ?? {});
const r2 = (x: number) => Math.round(x * 100) / 100;
const pct = (x: number) => (x * 100).toFixed(2);

let evals = 0, rejected = 0;
const rejects: Record<string, number> = {};
const better: { i: Inputs; s: Scored; where: string }[] = [];
function score(i: Inputs, _where: string, o: Opts = opts): Scored {
  evals++;
  const s = evaluate(i, o);
  if (!s.ok) { rejected++; rejects[s.why!] = (rejects[s.why!] ?? 0) + 1; }
  return s;
}
const t0 = structuredClone(start);
const s0 = score(t0, 'phương án vào');
if (!s0.ok) throw new Error(`Phương án vào bị loại: ${s0.why}`);
const startN = t0; // đã chuẩn hóa (forecast = % gợi ý, SL hứa tối ưu)
console.log(`Phương án vào (#${K} của ${START}): ROBUST ${pct(s0.robust)}% | chính ${pct(s0.main)}% | cờ ${s0.flags.join(',')} | hứa ${Object.values(s0.promises ?? {}).map((x) => Math.round(x * 100)).join('/')}`);

const mv = (name: string) => { const m = moves.find((x) => x.name === name); if (!m) throw new Error(`không có nước đi: ${name}`); return m.f; };
type Opt = [string, (i: Inputs) => void];
type Dim = { name: string; opts: Opt[] };
const KEEP: Opt = ['giữ', () => { /* không đổi */ }];

interface GridOut { title: string; total: number; ok: number; keep: number; coord: number; coordAt: string; best: number; bestAt: string; gain: number; inter: number; promises: string }
const table: GridOut[] = [];
function grid(title: string, dims: Dim[], o: Opts = opts, base: Inputs = startN, record = true): GridOut {
  const n = dims.map((x) => x.opts.length);
  const total = n.reduce((a, b) => a * b, 1);
  const res = new Map<string, { s: Scored; i: Inputs }>();
  const idx = new Array(dims.length).fill(0);
  for (let c = 0; c < total; c++) {
    let rr = c;
    for (let j = dims.length - 1; j >= 0; j--) { idx[j] = rr % n[j]; rr = Math.floor(rr / n[j]); }
    const t = structuredClone(base);
    dims.forEach((dm, j) => dm.opts[idx[j]][1](t));
    const s = score(t, title, o);
    res.set(idx.join(','), { s, i: t });
  }
  const label = (key: string) => key.split(',').map((x, j) => `${dims[j].name} ${dims[j].opts[Number(x)][0]}`).join(' · ');
  const zero = new Array(dims.length).fill(0).join(',');
  const keep = res.get(zero)!.s;
  let bestK = zero, best = keep.ok ? keep.obj : -Infinity;
  for (const [k, v] of res) if (v.s.ok && v.s.obj > best + 1e-9) { best = v.s.obj; bestK = k; }
  const cur = new Array(dims.length).fill(0);
  let coord = keep.ok ? keep.obj : -Infinity;
  for (let round = 0; round < 2; round++) for (let j = 0; j < dims.length; j++) for (let x = 0; x < n[j]; x++) {
    const t = cur.slice(); t[j] = x;
    const v = res.get(t.join(','))!.s;
    if (v.ok && v.obj > coord + 1e-9) { coord = v.obj; cur[j] = x; }
  }
  const b = res.get(bestK)!;
  if (record && b.s.ok && b.s.obj > s0.obj + 1e-7) better.push({ i: b.i, s: b.s, where: `${title}: ${label(bestK)}` });
  const out: GridOut = {
    title, total, ok: [...res.values()].filter((v) => v.s.ok).length, keep: keep.ok ? keep.obj : NaN, coord, coordAt: label(cur.join(',')),
    best, bestAt: label(bestK), gain: best - (keep.ok ? keep.obj : NaN), inter: best - coord,
    promises: Object.values(b.s.promises ?? {}).map((x) => Math.round(x * 100)).join('/'),
  };
  if (record) table.push(out);
  return out;
}
const rel = (get: (i: Inputs) => number, set: (i: Inputs, v: number) => void, dv: number, lo = 0): Opt =>
  [`${dv > 0 ? '+' : ''}${dv}`, (i) => set(i, r2(Math.max(lo, get(i) + dv)))];

// ---------- 1. SL hứa × SS TP × interval (SL hứa tối ưu trong ở mỗi ô lưới) ----------
for (const s of SKUS) grid(`SL hứa × SS TP × interval — ${s}`, [
  { name: 'SS TP', opts: [KEEP, ...[-0.5, -0.25, 0.25, 0.5].map((dv) => rel((i) => i.sc.products[s].safetyStockWeeks, (i, v) => { i.sc.products[s].safetyStockWeeks = v; }, dv))] },
  { name: 'interval', opts: [KEEP, ...[-2, -1, 1, 2].map((dv) => rel((i) => i.sc.products[s].productionIntervalDays, (i, v) => { i.sc.products[s].productionIntervalDays = v; }, dv, 2))] },
]);
grid('SL hứa × SS TP × interval — cả 6 SKU', [
  { name: 'SS TP cả 6', opts: [KEEP, ...[-0.5, -0.25, 0.25, 0.5].map((dv): Opt => [`${dv > 0 ? '+' : ''}${dv}`, (i) => { for (const s of SKUS) i.sc.products[s].safetyStockWeeks = r2(Math.max(0, i.sc.products[s].safetyStockWeeks + dv)); }])] },
  { name: 'interval cả 6', opts: [KEEP, ...[-2, -1, 1, 2].map((dv): Opt => [`${dv > 0 ? '+' : ''}${dv}`, (i) => { for (const s of SKUS) i.sc.products[s].productionIntervalDays = Math.max(2, i.sc.products[s].productionIntervalDays + dv); }])] },
]);

// ---------- 2. số ca × máy trộn × dây chuyền thêm / máy trộn thêm ----------
const LINES = d.ops.lines.map((l) => l.name), MIXERS = d.ops.mixers.map((m) => m.name);
const GROUPS = ['nhỏ 2', 'nhỏ 3', '1L phụ', 'PET phụ', 'Mango', 'C-power'];
const shiftDim: Dim = { name: 'ca chính', opts: [KEEP, ...[1, 2, 3, 4, 5].map((v): Opt => [String(v), mv(`ca chính ${v}`)])] };
const mixerDim: Dim = { name: 'máy trộn chính', opts: [KEEP, ...MIXERS.map((m): Opt => [m, mv(`máy trộn chính ${m}`)])] };
grid('số ca × máy trộn × dây chuyền thêm', [shiftDim, mixerDim, {
  name: 'dây chuyền thêm',
  opts: [KEEP, ['bỏ hết', (i) => { i.ops.extraLines = []; i.ops.skuLine = {}; }],
    ...LINES.filter((n) => n !== startN.ops.bottlingLine).flatMap((n) => [1, 2, 3].flatMap((sh) => GROUPS.map((g): Opt => [`${n} ${sh} ca ← ${g}`, mv(`thêm ${n} ${sh} ca ← ${g}`)])))],
}]);
grid('số ca × máy trộn × máy trộn thêm', [shiftDim, mixerDim, {
  name: 'máy trộn thêm',
  opts: [KEEP, ['bỏ hết', mv('bỏ hết máy trộn thêm')],
    ...MIXERS.flatMap((m) => ['nhỏ 2', 'nhỏ 3', 'Mango 1L', 'C-power PET', '1L phụ', 'PET phụ'].map((g): Opt => [`${m} ← ${g}`, mv(`thêm máy trộn ${m} ← ${g}`)]))],
}]);

// ---------- 3. forecast × SS TP (CHỈ KIỂM: forecast ≠ % gợi ý = SS hiệu dụng ước lượng → lợi ảo, không đưa vào phương án) ----------
const fc = grid('forecast × SS TP (chỉ kiểm, không dùng)', [
  { name: 'forecast cả 6', opts: [KEEP, ...[-10, -5, 5, 10].map((dv): Opt => [`${dv > 0 ? '+' : ''}${dv}%`, (i) => { for (const s of SKUS) i.sales.forecastPct[s] = r2((i.sales.forecastPct[s] ?? 0) + dv / 100); }])] },
  { name: 'SS TP cả 6', opts: [KEEP, ...[-0.75, -0.5, -0.25, 0.25, 0.5].map((dv): Opt => [`${dv > 0 ? '+' : ''}${dv}`, (i) => { for (const s of SKUS) i.sc.products[s].safetyStockWeeks = r2(Math.max(0, i.sc.products[s].safetyStockWeeks + dv)); }])] },
], { ...opts, keepForecast: true }, startN, false);
table.push({ ...fc, title: `${fc.title}` });

// ---------- 4. cat. mgmt × kho TP ----------
grid('cat. mgmt × kho TP', [
  {
    name: 'cat. mgmt', opts: [KEEP, ['bán lại tất cả', mv('cat.mgmt bán lại tất cả')],
      ...catMgmtCells(d).map(({ customer, sku }): Opt => [`đổi ${customer}×${sku}`, mv(`cat.mgmt ${customer}×${sku} đổi`)]),
      ...SKUS.map((s): Opt => [`bỏ hẳn ${s}`, mv(`cat.mgmt bỏ hẳn ${s}`)])],
  },
  { name: 'kho TP', opts: [KEEP, ...[-300, -200, -100, 100, 200].map((dv) => rel((i) => i.ops.fgPalletLocations, (i, v) => { i.ops.fgPalletLocations = v; }, dv))] },
]);

// ---------- 5. NCC × agreed reliability × SS NL ----------
for (const c of COMPS as ComponentKey[]) grid(`NCC × reliability × SS NL — ${c}`, [
  { name: 'NCC', opts: [KEEP, ...moves.filter((m) => m.g === `Pur: NCC ${c}`).map((m): Opt => [m.name.replace(`NCC ${c} → `, ''), m.f])] },
  { name: 'agreed rel', opts: [KEEP, ...[-5, -3, -2, 2, 3, 5].map((dv): Opt => [`${dv > 0 ? '+' : ''}${dv}`, mv(`${c} agreed rel ${dv > 0 ? '+' : ''}${dv}`)])] },
  { name: 'SS NL', opts: [KEEP, ...[-1, -0.5, -0.25, 0.25, 0.5, 1].map((dv) => rel((i) => i.sc.components[c].safetyStockWeeks, (i, v) => { i.sc.components[c].safetyStockWeeks = v; }, dv))] },
]);

// ---------- In ----------
console.log(`\nLưới | tổ hợp | hợp lệ | giữ | từng ô một | cả lưới | lợi (cả lưới − giữ) | tương tác (cả lưới − từng ô một) | tổ hợp tốt nhất | SL hứa`);
for (const g of table) console.log(`${g.title} | ${g.total} | ${g.ok} | ${pct(g.keep)} | ${pct(g.coord)} | ${pct(g.best)} | ${(g.gain * 100).toFixed(3)} | ${(g.inter * 100).toFixed(3)} | ${g.bestAt} | ${g.promises}`);
console.log(`\nTổng: đã chấm ${evals} kịch bản, loại ${rejected} (${Object.entries(rejects).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join('; ')})`);
better.sort((a, b) => b.s.obj - a.s.obj);
const outTop = better.slice(0, 12).map((x) => { const e = exact(x.i); return { tag: `interact: ${x.where}`, robust: e.robust, main: e.main, cons: e.cons, slip1: e.slip1, slip2: e.slip2, water: e.water, flags: x.s.flags, patch: patchOf(x.i) }; });
for (const o of outTop.slice(0, 5)) console.log(`tốt hơn vào: ROBUST ${pct(o.robust)}% (chính ${pct(o.main)}) ← ${o.tag}`);
if (OUT) writeFileSync(OUT, JSON.stringify({ stats: { evals, rejected, rejects }, table, top: outTop }, null, 1));
