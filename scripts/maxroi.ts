/**
 * Tìm ROI CAO NHẤT (không ràng buộc an toàn của đội). Chỉ giữ: CI phải có trong bảng game (không lợi ảo),
 * không đổi ô game khóa (promotion, horizon, SL type). Không giới hạn biên SL, tuổi tồn, SS tối thiểu, Tank, deadline.
 * Delivery window: đã mô hình (lệch ngày giao, COEFFS.deliveryWindowSpread — ước lượng).
 * Chế độ `full`: cho phép hạ quality nước ép (game hủy thành phẩm không đạt vị — KHÔNG có số → lợi có thể ảo).
 * Tìm kiếm: leo đồi + xáo trộn ngẫu nhiên nhiều lần (iterated local search), nhiều điểm xuất phát.
 * Gốc = round gần nhất (scripts/eval.ts BASE, mặc định R2). Ô game khóa ở round tới: lock=mixer,line.
 * Chạy: npx tsx scripts/maxroi.ts [full] [restarts=N] [seed=S] [lock=mixer]
 */
import data from '../src/data/round0.json';
import r1j from '../src/data/round1.json';
import type { Round0Data, ComponentKey, SkuKey } from '../src/data/types';
import type { Round1Data } from '../src/data/round1Types';
import type { Inputs } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { apply, report, BASE as R1, BASE_ROUND, retune, termsFor } from './eval';


const d = data as unknown as Round0Data;
const r1 = r1j as unknown as Round1Data;
const FULL = process.argv.includes('full');
const LOCK = (process.argv.find((a) => a.startsWith('lock=')) ?? 'lock=').slice(5).split(',').filter(Boolean); // vd lock=mixer,line,suppliers
const RESTARTS = Number((process.argv.find((a) => a.startsWith('restarts=')) ?? 'restarts=12').split('=')[1]);
let seed = Number((process.argv.find((a) => a.startsWith('seed=')) ?? 'seed=7').split('=')[1]);
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const C: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const FRUIT: ComponentKey[] = ['Orange', 'Mango', 'Vitamin C'];
const S: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const CUST = ['Food & Groceries', 'LAND Market', "Dominick's"];
const inTable = (s: string) => (r1.ciTables?.purchasing ?? []).some((x) => x.supplier === s && x.field === 'base');

function score(i: Inputs): number {
  const r = simulate(i, d);
  if (r.sales.customers.some((c) => c.ciStale) || r.purchasing.components.some((c) => c.ciStale || c.ciBasis === 'estimate')) return -1;
  return r.finance.roi;
}
function setTerm(i: Inputs, c: ComponentKey, patch: Record<string, unknown>) {
  const t = i.purchasing.terms[c], prev = { ...t };
  Object.assign(t, patch);
  retune(t, prev, {}); // bỏ CI game cũ; hạ cam kết → reliability thực tế giảm × COEFFS.reliabilityCutFactor (eval.ts)
}
type Move = [string, (i: Inputs) => void];
const moves: Move[] = [];
const add = (n: string, f: (i: Inputs) => void) => moves.push([n, f]);
for (const cu of CUST) {
  for (const v of [0.95, 0.96, 0.97, 0.98, 0.99, 1]) add(`${cu} SL hứa ${Math.round(v * 100)}`, (i) => { i.sales.customers[cu].serviceLevel = v; });
  for (const v of [0.7, 0.75, 0.76, 0.77, 0.78, 0.79, 0.8, 0.85]) add(`${cu} shelf ${Math.round(v * 100)}`, (i) => { i.sales.customers[cu].shelfLife = v; });
  for (const v of [2, 3, 4, 5, 6]) add(`${cu} payment ${v}`, (i) => { i.sales.customers[cu].paymentTermWeeks = v; });
  for (const v of ['Box (outer box)', 'Pallet layer', 'Pallet']) add(`${cu} trade unit ${v}`, (i) => { i.sales.customers[cu].tradeUnit = v; });
  for (const v of ['12.00', '14.00', '17.00', '20.00']) add(`${cu} deadline ${v}`, (i) => { i.sales.customers[cu].orderDeadline = v; });
}
for (const c of C) {
  for (const m of d.purchasing.market.filter((x) => x.component === c && inTable(x.supplier))) {
    add(`NCC ${c} → ${m.supplier}`, (i) => { i.purchasing.suppliers[c] = m.supplier; i.purchasing.terms[c] = termsFor(c, m.supplier); });
    for (const tu of ['Tank', 'IBC', 'Drum', 'Pallet', 'FTL']) add(`NCC ${c} → ${m.supplier} (${tu}, pay 8)`, (i) => { i.purchasing.suppliers[c] = m.supplier; { const f = termsFor(c, m.supplier); const t = { ...f, tradeUnit: tu, paymentTermWeeks: 8 }; retune(t, f, {}); i.purchasing.terms[c] = t; } });
  }
  for (const v of [1, 2, 4, 6, 8]) add(`${c} NCC payment ${v}`, (i) => setTerm(i, c, { paymentTermWeeks: v }));
  for (const dv of [-0.05, -0.03, -0.02, 0.02]) add(`${c} NCC reliability ${dv > 0 ? '+' : ''}${Math.round(dv * 100)}`, (i) => {
    const base = R1.purchasing.suppliers[c] === i.purchasing.suppliers[c] ? R1.purchasing.terms[c].agreedReliability : termsFor(c, i.purchasing.suppliers[c]).agreedReliability;
    setTerm(i, c, { agreedReliability: Math.round((base + dv) * 100) / 100 });
  });
  for (const v of ['Pallet layer', 'Pallet', 'FTL', 'Drum', 'IBC', 'Tank']) add(`${c} NCC trade unit ${v}`, (i) => setTerm(i, c, { tradeUnit: v }));
  if (FULL || !FRUIT.includes(c)) for (const v of ['High', 'Middle', 'Poor']) add(`${c} NCC quality ${v}`, (i) => setTerm(i, c, { quality: v }));
  for (const v of ['4 hours', '1 day', '2 days', '1 week']) add(`${c} NCC window ${v}`, (i) => setTerm(i, c, { deliveryWindow: v }));
  add(`${c} NCC transport Truck`, (i) => setTerm(i, c, { transport: 'Truck' }));
  add(`${c} NCC transport Boat`, (i) => setTerm(i, c, { transport: 'Boat' }));
  for (const v of [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5]) add(`SS NL ${c}=${v}`, (i) => { i.sc.components[c].safetyStockWeeks = v; });
  for (const v of [0.25, 0.5, 1, 1.5, 2, 3, 4, 6]) add(`lot NL ${c}=${v}`, (i) => { i.sc.components[c].lotSizeWeeks = v; });
}
for (const s of S) {
  for (const v of [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4]) add(`SS TP ${s}=${v}`, (i) => { i.sc.products[s].safetyStockWeeks = v; });
  for (const v of [3, 5, 7, 10, 13, 15, 20]) add(`interval ${s}=${v}`, (i) => { i.sc.products[s].productionIntervalDays = v; });
}
// Nước đi ghép: hứa SL cao hơn + thêm tồn TP (tìm "mua SL bằng tồn kho")
for (const cu of CUST) for (const v of [0.96, 0.97, 0.98, 0.99]) for (const ss of [0.5, 1]) add(`${cu} SL hứa ${Math.round(v * 100)} + SS TP +${ss}`, (i) => { i.sales.customers[cu].serviceLevel = v; for (const s of S) i.sc.products[s].safetyStockWeeks += ss; });
for (const v of [400, 500, 550, 600, 650, 700, 800, 900]) add(`kho NL ${v}`, (i) => { i.ops.rmPalletLocations = v; });
for (const v of [1, 2, 3, 4]) add(`FTE NL ${v}`, (i) => { i.ops.rmFte = v; });
for (const v of [900, 1000, 1100, 1150, 1200, 1300, 1400, 1500]) add(`kho TP ${v}`, (i) => { i.ops.fgPalletLocations = v; });
for (const v of [1, 2, 3, 4]) add(`FTE TP ${v}`, (i) => { i.ops.fgFte = v; });
for (const v of [1, 2, 3, 4, 5, 7]) add(`intake ${v}`, (i) => { i.ops.intakeDays = v; });
add('speed on', (i) => { i.ops.increaseSpeed = true; }); add('speed off', (i) => { i.ops.increaseSpeed = false; });
add('SMED off', (i) => { i.ops.smed = false; }); add('SMED on', (i) => { i.ops.smed = true; });
add('training off', (i) => { i.ops.breakdownTraining = false; }); add('training on', (i) => { i.ops.breakdownTraining = true; });
for (const v of ['None', 'Minimal', 'Extensive'] as const) add(`PM ${v}`, (i) => { i.ops.preventiveMaintenance = v; });
for (const v of [1, 2, 3, 4]) add(`ca ${v}`, (i) => { i.ops.shifts = v; });
for (const c of C) add(`inspection ${c}`, (i) => { i.ops.rmInspection[c] = !i.ops.rmInspection[c]; });
if (!LOCK.includes('mixer')) for (const m of d.ops.mixers) add(`máy trộn ${m.name}`, (i) => { i.ops.mixer = m.name; });
if (!LOCK.includes('line')) for (const l of d.ops.lines) add(`dây chuyền ${l.name}`, (i) => { i.ops.bottlingLine = l.name; });
for (const v of [1, 2, 3, 4, 5, 6]) add(`frozen ${v}`, (i) => { i.sc.frozenPeriodWeeks = v; });

function climb(start: Inputs, best: number): { cur: Inputs; best: number } {
  let cur = start;
  for (let pass = 0; pass < 8; pass++) {
    let improved = false;
    for (const [, f] of moves) {
      const t = structuredClone(cur); f(t);
      const s = score(t);
      if (s > best + 1e-6) { best = s; cur = t; improved = true; }
    }
    if (!improved) break;
  }
  return { cur, best };
}
const K2: any = JSON.parse(process.env.START ?? 'null');
const starts: Inputs[] = [structuredClone(R1)];
if (K2) starts.push(apply(K2));
let gBest = -1, gCur: Inputs = R1; const found: { roi: number; i: Inputs }[] = [];
let evals = 0; const origScore = score; 
for (const st of starts) {
  let { cur, best } = climb(structuredClone(st), score(st));
  for (let k = 0; k < RESTARTS; k++) {
    const t = structuredClone(cur);
    const n = 2 + Math.floor(rnd() * 5);
    for (let j = 0; j < n; j++) moves[Math.floor(rnd() * moves.length)][1](t);
    const s0 = score(t);
    const res = climb(t, s0 < 0 ? -1 : s0);
    if (res.best > best + 1e-6) { best = res.best; cur = res.cur; process.stderr.write(`  restart ${k}: ${(best * 100).toFixed(2)}%\n`); }
    found.push({ roi: res.best, i: res.cur });
  }
  if (best > gBest) { gBest = best; gCur = cur; }
}
void evals; void origScore;
// Dọn: ô nào trả về R1 mà ROI không giảm thì trả về (phương án gọn, không đổi vô ích)
{
  const paths: string[][] = [];
  const walk = (a: any, b: any, p: string[]) => { if (typeof b !== 'object' || b === null || Array.isArray(b)) { if (JSON.stringify(a) !== JSON.stringify(b)) paths.push(p); return; } for (const k of Object.keys(b)) walk(a?.[k], b[k], [...p, k]); };
  walk(R1, gCur, []);
  for (const p of paths) {
    if (p[0] === 'purchasing') continue; // NCC/điều khoản đi theo cụm
    const t = structuredClone(gCur) as any; let o: any = t, src: any = R1;
    for (let k = 0; k < p.length - 1; k++) { o = o[p[k]]; src = src[p[k]]; }
    o[p[p.length - 1]] = structuredClone(src[p[p.length - 1]]);
    const sc = score(t);
    if (sc >= gBest - 1e-7) { gCur = t; gBest = Math.max(gBest, sc); }
  }
}
console.log(`Số nước đi: ${moves.length}; chế độ: ${FULL ? 'FULL (cho hạ quality nước ép)' : 'giữ quality nước ép'}`);
console.log(report('ROI CAO NHẤT TÌM ĐƯỢC', gCur));
const diff = (a: any, b: any): any => { if (typeof b !== 'object' || b === null || Array.isArray(b)) return JSON.stringify(a) === JSON.stringify(b) ? undefined : b; const o: any = {}; for (const k of Object.keys(b)) { const v = diff(a?.[k], b[k]); if (v !== undefined) o[k] = v; } return Object.keys(o).length ? o : undefined; };
// Patch đầy đủ điều khoản NCC cho mọi NL đổi NCC / đổi điều khoản (diff bỏ ô trùng gốc → nạp lại sẽ lấy mặc định NCC mới)
{
  const pp: any = diff(R1, gCur) ?? {};
  for (const c of C) if (gCur.purchasing.suppliers[c] !== R1.purchasing.suppliers[c] || pp.purchasing?.terms?.[c]) ((pp.purchasing ??= {}).terms ??= {})[c] = structuredClone(gCur.purchasing.terms[c]);
  console.log(`PATCH (so với gốc R${BASE_ROUND})=` + JSON.stringify(pp));
  console.log('Kiểm nạp lại patch: ROI ' + (simulate(apply(pp), d).finance.roi * 100).toFixed(2) + '%');
}
const r = simulate(gCur, d);
console.log('CI khách:', r.sales.customers.map((c) => `${c.customer} ${c.contractIndex.toFixed(4)} SLhứa ${(c.promised * 100).toFixed(0)} SL ${(c.slMeasured * 100).toFixed(2)}`).join('; '));
console.log('NCC:', r.purchasing.components.map((c) => `${c.key} ${c.supplier} CI ${c.contractIndex.toFixed(4)} rel ${(c.reliability * 100).toFixed(1)}`).join('; '));
const top = found.sort((a, b) => b.roi - a.roi).slice(0, 5).map((x) => (x.roi * 100).toFixed(2));
console.log('Top 5 cực trị các lần chạy:', top.join(' / '));
