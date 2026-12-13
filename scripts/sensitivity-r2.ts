/**
 * Độ nhạy Round 2 chính thức (12/12/2026): đổi TỪNG ô / nhóm ô một mình so với gốc R2 đang nhập (ROI 22,39% [model]).
 * Mỗi nước đi của scripts/optimize-r2.ts chấm 2 cách:
 *  (a) giữ SL hứa 92% như gốc;  (b) SL hứa tối ưu lại theo ROBUST (SL hứa là đòn bẩy chi phối → xem ô khác "cộng thêm" bao nhiêu).
 * Luật chống lợi ảo như bộ tối ưu (CI ngoài bảng, cảnh báo đỏ… → ghi "loại: lý do"); mọi cờ được phép để thấy hết.
 * In: bảng xếp hạng theo nhóm ô (giá trị tốt nhất của nhóm), ΔROI chính và ΔROBUST so với gốc.
 * Chạy: OFFICIAL_R2=1 npx tsx scripts/sensitivity-r2.ts [out=/tmp/sens.json]
 */
import { writeFileSync } from 'node:fs';
import { BASE } from './eval';
import { evaluate, moves, parseAllow, type Opts, type Scored } from './optimize-r2';

const arg = (k: string, dflt: string) => (process.argv.find((a) => a.startsWith(k + '=')) ?? `${k}=${dflt}`).slice(k.length + 1);
const OUT = arg('out', '');
const fixed: Opts = { obj: 'robust', allow: parseAllow('all'), optPromise: false };
const opt: Opts = { obj: 'robust', allow: parseAllow('all'), optPromise: true };
const base = evaluate(structuredClone(BASE), fixed);
const baseOpt = evaluate(structuredClone(BASE), opt);
const p = (x: number) => (x * 100).toFixed(2);
console.log(`GỐC (SL hứa 92%): ROI ${p(base.main)}% · ROBUST ${p(base.robust)}% (thận trọng ${p(base.cons)}, trượt 1/2 ${p(base.slip1)}/${p(base.slip2)})`);
console.log(`GỐC + chỉ tối ưu SL hứa: ROI ${p(baseOpt.main)}% · ROBUST ${p(baseOpt.robust)}% · SL hứa ${JSON.stringify(baseOpt.promises)}`);

type Row = { g: string; name: string; a: Scored; b: Scored };
const rows: Row[] = [];
let n = 2, rej = 0;
const t0 = Date.now();
for (const m of moves) {
  const ia = structuredClone(BASE); m.f(ia);
  const ib = structuredClone(BASE); m.f(ib);
  if (JSON.stringify(ia) === JSON.stringify(BASE)) continue;
  const a = evaluate(ia, fixed), b = evaluate(ib, opt);
  n += 2; if (!a.ok) rej++; if (!b.ok) rej++;
  rows.push({ g: m.g, name: m.name, a, b });
}
const groups = [...new Set(rows.map((r) => r.g))];
const best = groups.map((g) => {
  const rs = rows.filter((r) => r.g === g);
  const okA = rs.filter((r) => r.a.ok), okB = rs.filter((r) => r.b.ok);
  const bA = okA.sort((x, y) => y.a.robust - x.a.robust)[0], bB = okB.sort((x, y) => y.b.robust - x.b.robust)[0];
  const why = [...new Set(rs.filter((r) => !r.b.ok).map((r) => r.b.why))].slice(0, 2).join('; ');
  return {
    g, tried: rs.length, rejected: rs.filter((r) => !r.b.ok).length,
    a: bA ? { move: bA.name, dMain: bA.a.main - base.main, dRobust: bA.a.robust - base.robust, flags: bA.a.flags } : null,
    b: bB ? { move: bB.name, dMain: bB.b.main - baseOpt.main, dRobust: bB.b.robust - baseOpt.robust, main: bB.b.main, robust: bB.b.robust, flags: bB.b.flags, promises: bB.b.promises } : null,
    why,
  };
}).sort((x, y) => (y.b?.dRobust ?? -9) - (x.b?.dRobust ?? -9));
console.log(`\nĐã chấm ${n} kịch bản (${rows.length} nước đi × 2 cách + 2 gốc), loại ${rej} vì luật chống lợi ảo, ${((Date.now() - t0) / 1000).toFixed(0)} giây.`);
console.log('\nNhóm ô | tốt nhất (SL hứa tối ưu) | ΔROBUST | ΔROI chính | — giữ SL 92%: tốt nhất | ΔROBUST | ΔROI | cờ | thử / loại');
for (const x of best) {
  const b = x.b, a = x.a;
  console.log(`${x.g} | ${b?.move ?? '—'} | ${b ? (b.dRobust >= 0 ? '+' : '') + p(b.dRobust) : '—'} | ${b ? (b.dMain >= 0 ? '+' : '') + p(b.dMain) : '—'} | ${a?.move ?? '—'} | ${a ? (a.dRobust >= 0 ? '+' : '') + p(a.dRobust) : '—'} | ${a ? (a.dMain >= 0 ? '+' : '') + p(a.dMain) : '—'} | ${(b?.flags ?? []).filter((f) => f !== 'slDrop').join(',')} | ${x.tried}/${x.rejected}${x.rejected && x.why ? ' (' + x.why + ')' : ''}`);
}
if (OUT) writeFileSync(OUT, JSON.stringify({ base, baseOpt, best, rows: rows.map((r) => ({ g: r.g, name: r.name, a: { ok: r.a.ok, why: r.a.why, main: r.a.main, robust: r.a.robust, flags: r.a.flags }, b: { ok: r.b.ok, why: r.b.why, main: r.b.main, robust: r.b.robust, flags: r.b.flags, promises: r.b.promises } })) }, null, 1));
