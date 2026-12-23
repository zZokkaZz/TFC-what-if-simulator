/**
 * BỘ CÔNG CỤ DÒ PHƯƠNG ÁN R3 cho AI khác (ChatGPT, Codex…): model thật + dữ liệu, gói thành MỘT file chạy bằng Node, không cần cài gì.
 * Đóng gói: npx tsx scripts/dong-goi-chatgpt.ts. Không đổi model, không đổi hệ số trong file.
 *   goc | cham <pa.json> | do [giay=60] [hat=1] [kho=None|Conventional|tudo] [thoi=khong|co|tudo] [out=f.json] | chung <f.json…> | boc <pa.json>
 * Phương án = CHỈ các ô đổi so với bộ R3 đang nhập, vd {"sc.products.Orange 1L.safetyStockWeeks":2.8,"sales.customers.SAVE.orderDeadline":"12.00"}.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { d, gains as _g, ROI0 as _r, roiAdj, SCEN, SKUS, SS_SENS, START as S0, withC } from './do-phuong-an-r3';
import type { ComponentKey, SkuKey } from '../src/data/types';
import type { Inputs, Results } from '../src/model/types';
import { webForecastPct } from '../src/model/officialR2';
import { listingTerms, reliabilityShift } from '../src/model/purchasing';
import { simulate } from '../src/model/simulate';
import { validateDept } from '../src/sync/limits';

type V = string | number | boolean;
type Plan = Record<string, V>;
type Dom = { v: V[]; ord: boolean };
void _g; void _r;
const START = structuredClone(S0);
for (const t of Object.values(START.sales.customers)) t.ciGame = null; // CI tra bảng Negotiate
const COMPS = Object.keys(START.sc.components) as ComponentKey[], CUSTS = Object.keys(START.sales.customers);
const r2 = (x: number) => Math.round(x * 100) / 100;

// ---------- Ô được đổi và mức được phép ----------
const range = (a: number, b: number, s: number) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, k) => r2(a + k * s));
const DOM: Record<string, Dom> = {};
const ord = (k: string, v: number[]) => { DOM[k] = { v, ord: true }; };
const cat = (k: string, v: V[]) => { DOM[k] = { v, ord: false }; };
ord('ops.rmPalletLocations', range(50, 700, 25)); ord('ops.rmFte', range(1, 5, 1)); ord('ops.intakeDays', range(1, 8, 1));
ord('ops.fgPalletLocations', range(800, 1900, 25)); ord('ops.fgFte', range(1, 6, 1)); ord('ops.shifts', range(2, 5, 1));
cat('ops.smed', [true, false]); cat('ops.increaseSpeed', [true, false]); cat('ops.breakdownTraining', [true, false]);
cat('ops.preventiveMaintenance', ['None', 'Minimal', 'Extensive']);
cat('ops.bottlingLine', d.ops.lines.map((l) => l.name)); cat('ops.mixer', d.ops.mixers.map((m) => m.name));
cat('ops.outsourceFg', ['None', 'Conventional', 'Automated', 'MCC']); cat('ops.inflatePet', [false, true]);
for (const c of COMPS) {
  const ss = START.sc.components[c].safetyStockWeeks;
  ord(`sc.components.${c}.safetyStockWeeks`, range(Math.max(0.5, r2(ss - 1.5)), r2(ss + 2), 0.1));
  ord(`sc.components.${c}.lotSizeWeeks`, range(0.1, 4, 0.1));
  const a = START.purchasing.terms[c].agreedReliability;
  ord(`purchasing.agreedReliability.${c}`, range(r2(a - 0.05), Math.min(0.99, r2(a + 0.05)), 0.01));
  cat(`purchasing.suppliers.${c}`, [...new Set(d.purchasing.market.filter((m) => m.component === c).map((m) => m.supplier))]);
  cat(`purchasing.vmi.${c}`, [false, true]);
}
for (const s of SKUS) {
  const p = START.sc.products[s], lo = s === 'Orange 1L' ? 2.5 : s === 'Orange PET' ? 2 : p.safetyStockWeeks;
  // SKU nhỏ: không cắt thêm đệm (bài học R2). Hai SKU cam: có sàn, vì model có thể nhạy quá ít với đệm
  ord(`sc.products.${s}.safetyStockWeeks`, range(lo, 4.5, 0.1));
  ord(`sc.products.${s}.productionIntervalDays`, range(3, 20, 1));
}
for (const c of CUSTS) {
  ord(`sales.customers.${c}.serviceLevel`, range(0.92, 0.99, 0.01)); ord(`sales.customers.${c}.shelfLife`, range(0.62, 0.8, 0.01));
  cat(`sales.customers.${c}.orderDeadline`, ['12.00', '14.00', '17.00', '20.00']);
  cat(`sales.customers.${c}.promotionalPressure`, ['None', 'Light', 'Middle', 'Heavy']);
  cat(`sales.customers.${c}.promotionHorizon`, ['Short', 'Middle', 'Long']); cat(`sales.customers.${c}.vmi`, [false, true]);
}
/** Được CHẤM nhưng bộ dò không tự đổi: forecast % ở game (hạ forecast = cắt đệm trá hình); kiểm hàng (model chỉ thấy phí, không thấy lợi). */
const EXTRA: Record<string, Dom> = Object.fromEntries(SKUS.map((s) => [`sales.forecastGame.${s}`, { v: range(-0.1, 0.15, 0.05), ord: true }]));
for (const c of COMPS) EXTRA[`ops.rmInspection.${c}`] = { v: [true, false], ord: false };

const split = (k: string) => k.split('.');
const norm = (v: unknown) => (typeof v === 'string' ? v.replace(/ ?(am|pm)$/i, '') : v);
function current(k: string): V {
  if (k.startsWith('purchasing.agreedReliability.')) return START.purchasing.terms[split(k)[2] as ComponentKey].agreedReliability;
  if (k.startsWith('sales.forecastGame.')) return 0;
  let o: any = START; for (const x of split(k)) o = o?.[x];
  return (norm(o ?? false)) as V;
}
export function build(p: Plan): Inputs {
  const i = structuredClone(START), order = Object.keys(p).sort((a, b) => Number(b.includes('suppliers')) - Number(a.includes('suppliers')));
  for (const k of order) {
    const dom = DOM[k] ?? EXTRA[k];
    if (!dom) throw new Error(`Ô không có hoặc không được đổi: "${k}"`);
    if (!dom.v.some((x) => (typeof x === 'number' ? Math.abs(x - Number(p[k])) < 1e-9 : x === p[k]))) throw new Error(`"${k}" = ${p[k]} ngoài mức cho phép (${dom.ord ? `${dom.v[0]} … ${dom.v.at(-1)}, bước ${r2(Number(dom.v[1]) - Number(dom.v[0]))}` : dom.v.join(' / ')})`);
    if (norm(p[k]) === current(k)) continue;
    const s = split(k), c = s[2] as ComponentKey;
    if (k.startsWith('purchasing.suppliers.')) { i.purchasing.suppliers[c] = String(p[k]); i.purchasing.terms[c] = listingTerms(d, c, String(p[k])); continue; }
    if (k.startsWith('purchasing.agreedReliability.')) {
      const t = i.purchasing.terms[c], v = Number(p[k]);
      if (t.reliabilityActual !== null) t.reliabilityActual = Math.max(0, Math.min(1, t.reliabilityActual + reliabilityShift(v - t.agreedReliability)));
      t.agreedReliability = v; t.ciGame = null; continue;
    }
    if (k.startsWith('sales.forecastGame.')) { i.sales.forecastPct[s[2] as SkuKey] = webForecastPct(d, s[2] as SkuKey, Number(p[k])); continue; }
    let o: any = i; for (const x of s.slice(0, -1)) o = o[x] ??= {};
    o[s.at(-1)!] = p[k];
  }
  return i;
}

// ---------- Chấm 8 tình huống ----------
const CASES = [...SCEN, { name: 'deadline vô tác dụng', c: { deadlineShortagePerHour: 0 } }, { name: 'kho thuê tính 182 ngày', c: { deadlineShortagePerHour: 0.0015, outsourceFgDays: 182 } }] as typeof SCEN;
function rois(i: Inputs): number[] {
  const memo = new Map<string, Results>();
  return CASES.map((s) => withC(s.c, () => {
    const k = JSON.stringify(s.c), r = memo.get(k) ?? simulate(i, d); memo.set(k, r);
    if (s.slip) return roiAdj(i, r, () => s.slip!);
    if (s.ss) return roiAdj(i, r, (p) => SS_SENS * Math.max(0, START.sc.products[p].safetyStockWeeks - (r.forecast.products.find((x) => x.sku === p)?.ssEffective ?? i.sc.products[p].safetyStockWeeks)));
    return r.finance.roi;
  }));
}
const BASE = rois(START);
/** Bộ dò: tình huống đầu đã lỗ hơn 1 điểm thì khỏi chấm 7 tình huống còn lại. */
export function lo(p: Plan) { return withC(CASES[0].c, () => (simulate(build(p), d).finance.roi - BASE[0]) * 100) < -1; }
export function cham(p: Plan) {
  const g = rois(build(p)).map((x, n) => (x - BASE[n]) * 100), chac = Math.min(...g), tb = g.reduce((a, b) => a + b, 0) / g.length;
  return { g, chac, tb, diem: 0.7 * chac + 0.3 * tb };
}
const f = (x: number) => `${x >= 0 ? '+' : ''}${x.toFixed(2)}`;
function detail(p: Plan) {
  const i = build(p), bad = (['ops', 'sc', 'purchasing', 'sales'] as const).flatMap((k) => validateDept(k, i[k])), c = cham(p), r = simulate(i, d);
  console.log('Tăng ROI (điểm %) so với bộ R3 đang nhập, từng tình huống:');
  CASES.forEach((s, n) => console.log(`  ${s.name.padEnd(26)} ${f(c.g[n])}   (ROI model ${((BASE[n] + c.g[n] / 100) * 100).toFixed(2)}%)`));
  console.log(`CHẮC (xấu nhất) ${f(c.chac)} | TRUNG BÌNH ${f(c.tb)} | ĐIỂM ${f(c.diem)} | số ô đổi ${Object.keys(p).length}`);
  console.log(`Operating profit ${Math.round(r.finance.operatingProfit)} | Investment ${Math.round(r.finance.investment)} | đạt kế hoạch ${(r.ops.line.planAdherence * 100).toFixed(1)}%`);
  for (const x of r.sales.customers) console.log(`  ${x.customer}: hứa ${(x.promised * 100).toFixed(0)}%, model giao ${(x.slOrderLines * 100).toFixed(2)}%`);
  if (bad.length) console.log('VI PHẠM GIỚI HẠN Ô NHẬP:', JSON.stringify(bad));
}

// ---------- Dò: tôi luyện + khởi động lại ngẫu nhiên, có hạt để chạy lại được ----------
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const PEN = 0.02; // mỗi ô đổi phải đáng ít nhất 0,02 điểm ROI
type Hit = { diem: number; chac: number; tb: number; g: number[]; phuongAn: Plan };
function search(sec: number, seed: number, kho: string, thoi: string) {
  const r = rng(seed * 7919 + 13), fixed: Plan = {};
  if (kho !== 'tudo') fixed['ops.outsourceFg'] = kho;
  if (thoi !== 'tudo') fixed['ops.inflatePet'] = thoi === 'co';
  const keys = Object.keys(DOM).filter((k) => !(k in fixed)), seen = new Map<string, Hit>();
  const clean = (p: Plan) => Object.fromEntries(Object.entries(p).filter(([k, v]) => norm(v) !== current(k)).sort(([a], [b]) => (a < b ? -1 : 1)));
  let n = 0, loi = 0, som = 0;
  const ev = (raw: Plan): Hit | null => {
    const p = clean(raw), k = JSON.stringify(p), h = seen.get(k);
    if (h) return h;
    n++;
    try { if (lo(p)) { som++; return null; } const c = cham(p); if (!c.g.every(Number.isFinite)) { loi++; return null; } const x = { ...c, phuongAn: p }; if (c.diem > 0) seen.set(k, x); return x; } catch { loi++; return null; }
  };
  const val = (h: Hit) => h.diem - PEN * Object.keys(h.phuongAn).length;
  const step = (p: Plan): Plan => {
    const q = { ...p }, m = 1 + (r() < 0.35 ? 1 : 0) + (r() < 0.1 ? 1 : 0);
    for (let z = 0; z < m; z++) {
      const changed = Object.keys(q).filter((k) => !(k in fixed));
      if (changed.length && r() < 0.15) { delete q[changed[Math.floor(r() * changed.length)]]; continue; }
      const k = keys[Math.floor(r() * keys.length)], D = DOM[k], cur = q[k] ?? current(k);
      if (D.ord && r() < 0.85) { const at = D.v.reduce<number>((b, x, j) => (Math.abs(Number(x) - Number(cur)) < Math.abs(Number(D.v[b]) - Number(cur)) ? j : b), 0); q[k] = D.v[Math.max(0, Math.min(D.v.length - 1, at + (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 3))))]; }
      else q[k] = D.v[Math.floor(r() * D.v.length)];
    }
    return q;
  };
  const end = Date.now() + sec * 1000; let vong = 0;
  while (Date.now() < end) {
    vong++;
    let cur = ev(fixed)!;
    for (let z = 0; z < (vong === 1 ? 0 : 6); z++) { const x = ev({ ...step(cur.phuongAn), ...fixed }); if (x && x.chac > -6) cur = x; }
    const T0 = Date.now(), len = Math.min(end - T0, Math.max(8000, (sec * 1000) / 4));
    while (Date.now() < T0 + len) {
      const T = 0.25 * Math.pow(0.01, (Date.now() - T0) / len), x = ev({ ...step(cur.phuongAn), ...fixed });
      if (x && (val(x) >= val(cur) || r() < Math.exp((val(x) - val(cur)) / T))) cur = x;
    }
  }
  return { n, loi, som, vong, top: [...seen.values()].sort((a, b) => val(b) - val(a)).slice(0, 200) };
}

function cli() {
const [cmd, ...rest] = process.argv.slice(2);
const files = rest.filter((x) => !x.includes('=')), opt = Object.fromEntries(rest.filter((x) => x.includes('=')).map((x) => x.split('=')));
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const planOf = (p: string): Plan => { const j = read(p); return j.top ? j.top[0].phuongAn : j.phuongAn ?? j; };
if (cmd === 'goc') {
  detail({});
  console.log('\nÔ được đổi: đang nhập → mức cho phép');
  for (const [k, D] of Object.entries({ ...DOM, ...EXTRA })) console.log(`${k} = ${current(k)} → ${D.ord ? `${D.v[0]} … ${D.v.at(-1)}, bước ${r2(Number(D.v[1]) - Number(D.v[0]))}` : D.v.join(' / ')}`);
} else if (cmd === 'cham') detail(planOf(files[0]));
else if (cmd === 'do') {
  const x = search(Number(opt.giay ?? 60), Number(opt.hat ?? 1), opt.kho ?? 'tudo', opt.thoi ?? 'tudo');
  console.log(`Đã chấm ${x.n} phương án (${x.som} bộ lỗ rõ, loại sớm sau 1 tình huống; còn lại đủ ${CASES.length} tình huống), ${x.vong} lần khởi động, ${x.loi} bộ lỗi`);
  for (const h of x.top.slice(0, 3)) console.log(`chắc ${f(h.chac)} | tb ${f(h.tb)} | ${JSON.stringify(h.phuongAn)}`);
  if (opt.out) writeFileSync(opt.out, JSON.stringify(x));
} else if (cmd === 'chung') {
  // mỗi file góp cùng số phương án → một hạt giống không lấn át
  const top = files.flatMap((p) => read(p).top.slice(0, 20).map((h: Hit) => h.phuongAn)) as Plan[], by = new Map<string, V[]>();
  for (const p of top) for (const [k, v] of Object.entries(p)) by.set(k, [...(by.get(k) ?? []), v]);
  console.log(`Điểm chung của ${top.length} phương án đứng đầu, ${files.length} lần dò`);
  for (const [k, vs] of [...by].sort((a, b) => b[1].length - a[1].length)) {
    const cnt = new Map<V, number>(); vs.forEach((v) => cnt.set(v, (cnt.get(v) ?? 0) + 1));
    console.log(`${String(Math.round((vs.length / top.length) * 100)).padStart(3)}%  ${k}: ${current(k)} → ${[...cnt].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([v, n]) => `${v} (${n})`).join(', ')}`);
  }
} else if (cmd === 'boc') {
  const p = planOf(files[0]), all = cham(p);
  console.log(`Cả bộ: chắc ${f(all.chac)} | tb ${f(all.tb)}. Bỏ từng ô thì mất:`);
  const rows = Object.keys(p).map((k) => { const q = { ...p }; delete q[k]; const c = cham(q); return { k, a: all.chac - c.chac, b: all.tb - c.tb }; }).sort((x, y) => y.a + y.b - x.a - x.b);
  for (const x of rows) console.log(`  ${x.k}: ${current(x.k)} → ${p[x.k]} | chắc ${f(x.a)} | tb ${f(x.b)}`);
} else console.log('Lệnh: goc | cham <pa.json> | do [giay=60] [hat=1] [kho=None|Conventional|Automated|MCC|tudo] [thoi=khong|co|tudo] [out=f.json] | chung <f.json…> | boc <pa.json>');
}
if (/bo-cong-cu-r3|tfc-r3/.test(process.argv[1] ?? '')) cli();
