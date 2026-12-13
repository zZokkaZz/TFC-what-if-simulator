/**
 * Bước 4 tối ưu ROUND 2 CHÍNH THỨC — biến thể "KHÔNG DỰA" vào chỗ chưa mô hình / ước lượng thô (luật chống lợi ảo 1).
 * Với mỗi cờ chưa chắc có trong phương án: trả các ô của cờ về gốc R2 (TopSpeed → Swiss Fill 2), CẤM cờ đó, tối ưu lại cục bộ bằng
 * scripts/optimize-r2.ts (cùng mục tiêu, chạy song song ≤ 4 tiến trình). Thêm biến thể "bỏ hết cờ chưa chắc". KHÔNG đổi model.
 * Chạy: OFFICIAL_R2=1 npx tsx scripts/variants-r2.ts plan=<file [{name,patch}] hoặc {top}> [k=0] allow=all|bal|safe [obj=robust|hedge|hedgeAll|hedge4]
 *       [minutes=2] dir=<thư mục ra> [seed=7] [needPromoUp=1]
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import type { ComponentKey } from '../src/data/types';
import type { Inputs } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { lineSettings } from '../src/model/machines';
import { BASE, apply } from './eval';
import { d, COMPS, CUSTS, PROFILES, evaluate, flagsOf, patchOf, parseAllow, type Flag, type Opts } from './optimize-r2';

const arg = (k: string, dflt: string) => (process.argv.find((a) => a.startsWith(k + '=')) ?? `${k}=${dflt}`).slice(k.length + 1);
const PLAN = arg('plan', ''), K = Number(arg('k', '0')), ALLOW = arg('allow', 'all'), OBJ = arg('obj', 'robust') as Opts['obj'];
const MIN = arg('minutes', '2'), DIR = arg('dir', ''), SEED = Number(arg('seed', '7'));
// needPromoUp=1: phương án vào là bộ TĂNG promotion → biến thể giữ bắt buộc tăng (trừ biến thể bỏ promo), để đo đúng phần đóng góp của từng cờ
const NEED_PROMO = arg('needPromoUp', '0') === '1';
if (!PLAN || !DIR) throw new Error('cần plan= và dir=');
if (!existsSync(DIR)) mkdirSync(DIR, { recursive: true });
const js = JSON.parse(readFileSync(PLAN, 'utf8'));
const list = (Array.isArray(js) ? js : js.top) as any[];
const plan: Inputs = apply(list[K].patch ?? {});
const allowSet = parseAllow(ALLOW);
const opts: Opts = { obj: OBJ, allow: allowSet, optPromise: true, needPromoUp: NEED_PROMO };
const t = structuredClone(plan);
const s0 = evaluate(t, opts);
if (!s0.ok) throw new Error(`phương án vào bị loại: ${s0.why}`);
const flags = flagsOf(t, simulate(t, d));

/** Trả các ô của một cờ về gốc (hoặc máy thay thế đã mô hình đủ). */
const REVERT: Partial<Record<Flag, (i: Inputs) => void>> = {
  TopSpeed: (i) => {
    const o = i.ops;
    if (/TopSpeed/i.test(o.bottlingLine)) o.bottlingLine = 'Swiss Fill 2';
    o.extraLines = (o.extraLines ?? []).filter((l) => !/TopSpeed/i.test(l.name));
    if (o.skuLine) for (const s of Object.keys(o.skuLine) as (keyof typeof o.skuLine)[]) if (/TopSpeed/i.test(o.skuLine[s] ?? '')) o.skuLine[s] = o.bottlingLine;
  },
  promo: (i) => { for (const c of CUSTS) i.sales.customers[c].promotionalPressure = BASE.sales.customers[c].promotionalPressure; },
  deadline: (i) => { for (const c of CUSTS) i.sales.customers[c].orderDeadline = BASE.sales.customers[c].orderDeadline; },
  tuKhach: (i) => { for (const c of CUSTS) i.sales.customers[c].tradeUnit = BASE.sales.customers[c].tradeUnit; },
  relDown: (i) => { for (const c of COMPS as ComponentKey[]) if (i.purchasing.suppliers[c] === BASE.purchasing.suppliers[c] && i.purchasing.terms[c].agreedReliability < BASE.purchasing.terms[c].agreedReliability) i.purchasing.terms[c] = structuredClone(BASE.purchasing.terms[c]); },
  relUp: (i) => { for (const c of COMPS as ComponentKey[]) if (i.purchasing.suppliers[c] === BASE.purchasing.suppliers[c] && i.purchasing.terms[c].agreedReliability > BASE.purchasing.terms[c].agreedReliability) i.purchasing.terms[c] = structuredClone(BASE.purchasing.terms[c]); },
  catmgmt: (i) => { i.sales.catMgmtOff = []; },
  dual: (i) => { i.purchasing.secondary = {}; },
  nccMoi: (i) => { for (const c of COMPS as ComponentKey[]) if (i.purchasing.suppliers[c] !== BASE.purchasing.suppliers[c]) { i.purchasing.suppliers[c] = BASE.purchasing.suppliers[c]; i.purchasing.terms[c] = structuredClone(BASE.purchasing.terms[c]); } },
  multiLine: (i) => { const keep = lineSettings(i.ops, d)[0].name; i.ops.extraLines = []; i.ops.skuLine = {}; i.ops.bottlingLine = keep; },
  multiMixer: (i) => { i.ops.extraMixers = []; i.ops.skuMixer = {}; },
  slDrop: () => { /* kết quả, không phải ô: cấm cờ → bộ tối ưu tự nâng SS / đổi ô cho SL SKU không giảm > 0,5 điểm */ },
};
const UNSURE: Flag[] = ['TopSpeed', 'promo', 'deadline', 'tuKhach', 'relDown', 'relUp', 'catmgmt', 'dual', 'nccMoi', 'multiLine', 'multiMixer', 'slDrop'];
const present = UNSURE.filter((f) => flags.includes(f));
const variants: { name: string; drop: Flag[] }[] = [...present.map((f) => ({ name: `không dựa ${f}`, drop: [f] })), ...(present.length > 1 ? [{ name: 'bỏ hết cờ chưa chắc', drop: present }] : [])];

function run(v: { name: string; drop: Flag[] }, idx: number): Promise<any> {
  const i = structuredClone(plan);
  for (const f of v.drop) REVERT[f]?.(i);
  const start = `${DIR}/start-${idx}.json`, out = `${DIR}/out-${idx}.json`;
  writeFileSync(start, JSON.stringify([{ patch: patchOf(i) }]));
  const allow = [...allowSet].filter((f) => !v.drop.includes(f)).join(',') || 'none';
  return new Promise((res) => {
    const p = spawn('npx', ['tsx', 'scripts/optimize-r2.ts', `obj=${OBJ}`, `allow=${allow}`, `seed=${SEED + idx}`, `minutes=${MIN}`, `start=${start}`, 'nobase=1', `out=${out}`, `tag=${v.name}`, `needPromoUp=${NEED_PROMO && !v.drop.includes('promo') ? 1 : 0}`], { env: { ...process.env, OFFICIAL_R2: '1' }, stdio: ['ignore', 'ignore', 'ignore'] });
    p.on('close', () => res(existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null));
  });
}
const results: any[] = [];
let next = 0;
async function worker() { while (next < variants.length) { const k = next++; const r = await run(variants[k], k); results[k] = r; } }
await Promise.all([worker(), worker(), worker(), worker()]);
const pct = (x: number) => (x * 100).toFixed(2);
console.log(`Phương án vào: ${list[K].name ?? list[K].tag ?? '#' + K} | ROBUST ${pct(s0.robust)} | chính ${pct(s0.main)}${OBJ.startsWith('hedge') ? ` | hedge ${pct(s0.obj)}` : ''} | cờ ${flags.join(',')} | hồ sơ ${ALLOW} (${(PROFILES[ALLOW] ?? []).length} cờ)`);
console.log('Biến thể | ROBUST | ROI chính | mục tiêu | Δ mục tiêu | kịch bản đã chấm | cờ còn lại');
const table = variants.map((v, k) => {
  const r = results[k], b = r?.top?.[0];
  const row = { variant: v.name, drop: v.drop, robust: b?.robust ?? NaN, main: b?.main ?? NaN, obj: b?.obj ?? NaN, dObj: (b?.obj ?? NaN) - s0.obj, evals: r?.stats?.evals ?? 0, flags: b?.flags ?? [], patch: b?.patch ?? null };
  console.log(`${row.variant} | ${pct(row.robust)} | ${pct(row.main)} | ${pct(row.obj)} | ${(row.dObj * 100).toFixed(2)} | ${row.evals} | ${row.flags.join(',')}`);
  return row;
});
writeFileSync(`${DIR}/variants.json`, JSON.stringify({ plan: list[K], s0, flags, table }, null, 1));
