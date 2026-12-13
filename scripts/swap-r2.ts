/**
 * Vòng chốt ROUND 2 CHÍNH THỨC (13/12/2026, notes/prompts_toi_uu_R2.md Prompt C bước 2 + 5): bảng Ô KHÁC NHAU giữa bộ tham chiếu (ref)
 * và từng bộ khác, kèm giá trị của TỪNG ô khi đổi riêng ô đó:
 *   - "ref lấy ô bên kia": bộ ref, chỉ ô đó đổi sang giá trị của bộ kia → Δ so với ref;
 *   - "bên kia lấy ô ref": bộ kia, chỉ ô đó đổi sang giá trị của ref → Δ so với bộ kia.
 * Ô gắn nhau đổi CẢ NHÓM: NCC (supplier + mọi ô hợp đồng của nguyên liệu đó), dây chuyền (line, ca, SMED, speed, dây chuyền thêm, gán SKU),
 * máy trộn (máy, máy thêm, gán SKU).
 * Chấm: optimize-r2 evaluate() — cùng trọng tài (scripts/eval.ts apply + simulate), cùng luật loại lợi ảo, mục tiêu hedgeAll
 * (TB ROBUST của bình thường / σ nhu cầu ×1,25 / promotion biên thấp), ROI hiệu chỉnh R1 (r1Adj), SL hứa GIỮ ĐÚNG Ô (không tối ưu lại).
 * Cuối: GHÉP tham lam — lần lượt nhận các ô bên kia làm hedge của ref tăng (chấm lại sau mỗi lần nhận).
 * KHÔNG đổi model.
 * Chạy: OFFICIAL_R2=1 npx tsx scripts/swap-r2.ts ref=<file.json>[#i] <nhãn>=<file.json>[#i] ... [out=<file.json>]
 *   file.json: mảng { name, patch } | { top: [...] } | { patch }; #i = chỉ số trong mảng (mặc định 0).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { BASE, apply } from './eval';
import { evaluate, exact, parseAllow, type Opts } from './optimize-r2';

const args = process.argv.slice(2);
const OUT = (args.find((a) => a.startsWith('out=')) ?? '').slice(4);
const load = (spec: string): { name: string; patch: any } => {
  const [file, idx] = spec.split('#');
  const js = JSON.parse(readFileSync(file, 'utf8'));
  const list = Array.isArray(js) ? js : js.top ?? [js];
  const p = list[Number(idx ?? 0)];
  return { name: p.name ?? p.tag ?? file, patch: p.patch ?? p };
};
const srcs = args.filter((a) => !a.startsWith('out=')).map((a) => { const k = a.indexOf('='); return { label: a.slice(0, k), ...load(a.slice(k + 1)) }; });
const ref = srcs.find((s) => s.label === 'ref');
if (!ref) throw new Error('Thiếu ref=<file.json>');
const others = srcs.filter((s) => s !== ref);

const OPTS: Opts = { obj: 'hedgeAll', allow: parseAllow('all'), optPromise: false, adjR1: true };
const pct = (x: number) => (x * 100).toFixed(2);
const dpt = (x: number) => (x >= 0 ? '+' : '−') + Math.abs(x * 100).toFixed(2);

// ---------- Ô lá của patch (mảng = 1 ô) và nhóm ô gắn nhau ----------
type Path = string[];
function leaves(o: any, pre: Path = [], out: Path[] = []): Path[] {
  if (o === null || typeof o !== 'object' || Array.isArray(o)) { out.push(pre); return out; }
  for (const k of Object.keys(o)) leaves(o[k], [...pre, k], out);
  return out;
}
const getP = (o: any, p: Path) => p.reduce((x, k) => (x === undefined || x === null ? undefined : x[k]), o);
function setP(o: any, p: Path, v: any) {
  let x = o;
  for (let k = 0; k < p.length - 1; k++) { if (x[p[k]] === undefined || typeof x[p[k]] !== 'object') x[p[k]] = {}; x = x[p[k]]; }
  if (v === undefined) delete x[p[p.length - 1]]; else x[p[p.length - 1]] = structuredClone(v);
}
/** Giá trị của ô trong bộ: patch nếu có, không thì gốc R2 (BASE). */
const valOf = (patch: any, p: Path) => { const v = getP(patch, p); return v !== undefined ? v : getP(BASE, p); };
const same = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);
const LINE_KEYS = ['bottlingLine', 'shifts', 'smed', 'increaseSpeed', 'extraLines', 'skuLine'];
const MIXER_KEYS = ['mixer', 'extraMixers', 'skuMixer'];
/** Khóa nhóm của ô: ô gắn nhau đổi cùng nhau. */
function groupOf(p: Path, a: any, b: any): string {
  if (p[0] === 'purchasing' && (p[1] === 'suppliers' || p[1] === 'terms')) {
    const c = p[2];
    if (!same(valOf(a, ['purchasing', 'suppliers', c]), valOf(b, ['purchasing', 'suppliers', c]))) return `Pur: NCC ${c} (cả hợp đồng)`;
  }
  if (p[0] === 'ops' && LINE_KEYS.includes(p[1]) && !same(valOf(a, ['ops', 'bottlingLine']), valOf(b, ['ops', 'bottlingLine']))) return 'Ops: dây chuyền (line + ca + SMED + speed + gán SKU)';
  if (p[0] === 'ops' && MIXER_KEYS.includes(p[1]) && !same(valOf(a, ['ops', 'mixer']), valOf(b, ['ops', 'mixer']))) return 'Ops: máy trộn (+ gán SKU)';
  return p.join('.');
}
function groupPaths(g: string, all: Path[]): Path[] {
  if (g.startsWith('Pur: NCC ')) { const c = g.slice(9).replace(' (cả hợp đồng)', ''); return [['purchasing', 'suppliers', c], ['purchasing', 'terms', c]]; }
  if (g.startsWith('Ops: dây chuyền')) return LINE_KEYS.map((k) => ['ops', k]);
  if (g.startsWith('Ops: máy trộn')) return MIXER_KEYS.map((k) => ['ops', k]);
  return all.filter((p) => p.join('.') === g);
}
const show = (v: any): string => (v === undefined ? '—' : typeof v === 'object' ? JSON.stringify(v).replace(/"/g, '').slice(0, 60) : String(v));

// ---------- Chấm ----------
function score(patch: any) {
  const i = apply(patch);
  const s = evaluate(structuredClone(i), OPTS);
  if (!s.ok) return { ok: false as const, why: s.why ?? '?' };
  const e = exact(i, true);
  return { ok: true as const, hedge: s.obj, robust: s.robust, main: s.main, robustPure: e.robust + e.water / e.r.finance.investment, mainPure: e.mainNoWater, flags: s.flags };
}
/** Bộ A lấy nhóm ô g từ bộ B. */
function swapIn(a: any, b: any, g: string, paths: Path[]) {
  const t = structuredClone(a);
  for (const p of groupPaths(g, paths)) {
    const vb = getP(b, p);
    // ô không có trong patch B = gốc R2 → xóa khỏi patch A (apply lấy gốc)
    setP(t, p, vb);
  }
  return t;
}

const refScore = score(ref.patch);
if (!refScore.ok) throw new Error(`ref bị loại: ${refScore.why}`);
console.log(`REF ${ref.name}: hedge ${pct(refScore.hedge)} · ROBUST hc ${pct(refScore.robust)} · chính hc ${pct(refScore.main)} · ROBUST thuần ${pct(refScore.robustPure)} · chính thuần ${pct(refScore.mainPure)} · cờ ${refScore.flags.join(',')}`);
const report: any[] = [];
for (const o of others) {
  const oScore = score(o.patch);
  console.log(`\n=== ${o.label}: ${o.name}`);
  console.log(oScore.ok ? `  hedge ${pct(oScore.hedge)} · ROBUST hc ${pct(oScore.robust)} · chính hc ${pct(oScore.main)} · ROBUST thuần ${pct(oScore.robustPure)} · chính thuần ${pct(oScore.mainPure)} · cờ ${oScore.flags.join(',')}` : `  LOẠI: ${oScore.why}`);
  const paths = [...new Map([...leaves(ref.patch), ...leaves(o.patch)].map((p) => [p.join('.'), p])).values()];
  const groups = new Map<string, true>();
  for (const p of paths) if (!same(valOf(ref.patch, p), valOf(o.patch, p))) groups.set(groupOf(p, ref.patch, o.patch), true);
  const rows: any[] = [];
  for (const g of groups.keys()) {
    const gp = groupPaths(g, paths);
    const vr = gp.length === 1 ? show(valOf(ref.patch, gp[0])) : gp.map((p) => show(valOf(ref.patch, p))).filter((x) => x !== '—').join(' · ');
    const vo = gp.length === 1 ? show(valOf(o.patch, gp[0])) : gp.map((p) => show(valOf(o.patch, p))).filter((x) => x !== '—').join(' · ');
    const a = score(swapIn(ref.patch, o.patch, g, paths));
    const b = oScore.ok ? score(swapIn(o.patch, ref.patch, g, paths)) : null;
    rows.push({ cell: g, ref: vr, other: vo,
      refTakes: a.ok ? { dHedge: a.hedge - refScore.hedge, dRobust: a.robust - refScore.robust, dMain: a.main - refScore.main } : { why: a.why },
      otherTakes: b && b.ok && oScore.ok ? { dHedge: b.hedge - oScore.hedge, dRobust: b.robust - oScore.robust } : b ? { why: (b as any).why } : null });
  }
  rows.sort((x, y) => (y.refTakes.dHedge ?? -9) - (x.refTakes.dHedge ?? -9));
  console.log('  ô | ref | bên kia | ref lấy ô bên kia: Δhedge / ΔROBUST / Δchính | bên kia lấy ô ref: Δhedge / ΔROBUST');
  for (const r of rows) {
    const a = r.refTakes.why ? `loại (${r.refTakes.why})` : `${dpt(r.refTakes.dHedge)} / ${dpt(r.refTakes.dRobust)} / ${dpt(r.refTakes.dMain)}`;
    const b = !r.otherTakes ? '—' : r.otherTakes.why ? `loại (${r.otherTakes.why})` : `${dpt(r.otherTakes.dHedge)} / ${dpt(r.otherTakes.dRobust)}`;
    console.log(`  ${r.cell} | ${r.ref} | ${r.other} | ${a} | ${b}`);
  }
  // GHÉP tham lam: nhận lần lượt ô làm hedge tăng
  let cur = structuredClone(ref.patch), curS = refScore as any;
  const taken: string[] = [];
  for (const r of rows.filter((x) => !x.refTakes.why && x.refTakes.dHedge > 1e-5)) {
    const t = swapIn(cur, o.patch, r.cell, paths);
    const s = score(t);
    if (s.ok && s.hedge > curS.hedge + 1e-5) { cur = t; curS = s; taken.push(r.cell); }
  }
  console.log(`  GHÉP tham lam (${taken.length} ô): ${taken.join(' | ') || '—'} → hedge ${pct(curS.hedge)} · ROBUST hc ${pct(curS.robust)} · chính hc ${pct(curS.main)}`);
  report.push({ label: o.label, name: o.name, score: oScore, rows, greedy: { taken, score: curS, patch: cur } });
}
if (OUT) writeFileSync(OUT, JSON.stringify({ ref: { name: ref.name, score: refScore }, others: report }, null, 1));
