/**
 * Quét điều khoản Sales + Purchasing (CI lấy từ bảng CI game R2) cùng các ô SC/Ops, xuất phát từ phương án K1.
 * Ràng buộc: SL model F&G ≥ hứa + 1,0 điểm, LAND/Dom ≥ hứa + 0,8; không nới delivery window (chi phí chưa mô hình);
 * không hạ quality nước ép (Orange, Mango, Vitamin C — game hủy hàng không đạt vị, chưa mô hình); tuổi tồn ≤ cho phép; C-power PET mẻ ≥ 8.000 L.
 * Chạy: npx tsx scripts/sweep-terms.ts [noDeadline] [noRelCut]  (noDeadline: không đổi deadline khách — chi phí chưa mô hình; noRelCut: không hạ agreed reliability NCC)
 */
import data from '../src/data/round0.json';
import r1j from '../src/data/round1.json';
import type { Round0Data, ComponentKey, SkuKey } from '../src/data/types';
import type { Round1Data } from '../src/data/round1Types';
import type { Inputs } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { apply, report, R1 } from './eval';
import { defaultTerms } from '../src/model/purchasing';

const d = data as unknown as Round0Data;
const r1 = r1j as unknown as Round1Data;
export const K1: any = { ops: { rmPalletLocations: 650, rmFte: 2, fgPalletLocations: 1200, increaseSpeed: true }, purchasing: { suppliers: { Pack: 'Swenska Cartons', Mango: 'Tampa Fruits', 'Vitamin C': 'AIL Vitamins' } }, sc: { components: { Pack: { lotSizeWeeks: 2, safetyStockWeeks: 2.5 }, PET: { lotSizeWeeks: 0.5 }, Orange: { lotSizeWeeks: 0.5, safetyStockWeeks: 2.5 }, Mango: { lotSizeWeeks: 2, safetyStockWeeks: 2.5 }, 'Vitamin C': { safetyStockWeeks: 4 } }, products: { 'Orange 1L': { productionIntervalDays: 7 }, 'Mango 1L': { productionIntervalDays: 7 }, 'C-power 1L': { safetyStockWeeks: 2.5 }, 'C-power PET': { safetyStockWeeks: 2.5 } } } };
const NO_DEADLINE = process.argv.includes('noDeadline');
const NO_REL_CUT = process.argv.includes('noRelCut');
const MARGIN: Record<string, number> = { 'Food & Groceries': 0.01, 'LAND Market': 0.008, "Dominick's": 0.008 };
const FRUIT: ComponentKey[] = ['Orange', 'Mango', 'Vitamin C'];
const C: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const S: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];

export function ok(i: Inputs) {
  const r = simulate(i, d);
  if (r.sc.products.some((p) => p.allowedAgeWeeks !== null && p.maxAgeWeeks > p.allowedAgeWeeks + 1e-9)) return null;
  if (r.ops.production.find((p) => p.sku === 'C-power PET')!.batchLiters < 8000) return null;
  if (/tank/i.test(i.purchasing.terms['Vitamin C'].tradeUnit)) return null;
  for (const cu of r.sales.customers) if (cu.slMeasured < cu.promised + MARGIN[cu.customer] - 1e-9) return null;
  // Không lợi ảo: điều khoản đã đổi thì CI phải có trong bảng game (không phải 'estimate')
  if (r.sales.customers.some((c) => c.ciStale) || r.purchasing.components.some((c) => c.ciStale || c.ciBasis === 'estimate')) return null;
  // Mức không nhường của Supply Chain (biên bản vòng 1)
  if (i.sc.components.Pack.safetyStockWeeks < 2 || i.sc.components['Vitamin C'].safetyStockWeeks < 3) return null;
  return r;
}
// Đổi điều khoản NCC: bỏ CI game cũ (để dùng bảng), chỉnh reliability thực tế theo cam kết mới
function setTerm(i: Inputs, c: ComponentKey, patch: Record<string, unknown>) {
  const t = i.purchasing.terms[c];
  const shift = typeof patch.agreedReliability === 'number' ? (patch.agreedReliability as number) - t.agreedReliability : 0;
  Object.assign(t, patch, { ciGame: null });
  if (t.reliabilityActual !== null) t.reliabilityActual = Math.min(1, Math.max(0, t.reliabilityActual + shift));
}
type Move = [string, (i: Inputs) => void];
const moves: Move[] = [];
for (const cu of Object.keys(MARGIN)) {
  for (const v of [0.95, 0.96, 0.97, 0.98, 0.99]) moves.push([`${cu} SL hứa ${v * 100}`, (i) => { i.sales.customers[cu].serviceLevel = v; }]);
  for (const v of [0.75, 0.76, 0.77, 0.78, 0.79, 0.8]) moves.push([`${cu} shelf ${v * 100}`, (i) => { i.sales.customers[cu].shelfLife = v; }]);
  for (const v of [3, 4, 5, 6]) moves.push([`${cu} payment ${v}`, (i) => { i.sales.customers[cu].paymentTermWeeks = v; }]);
  for (const v of ['Box (outer box)', 'Pallet layer', 'Pallet']) moves.push([`${cu} trade unit ${v}`, (i) => { i.sales.customers[cu].tradeUnit = v; }]);
  if (!NO_DEADLINE) for (const v of ['12.00', '14.00', '17.00', '20.00']) moves.push([`${cu} deadline ${v}`, (i) => { i.sales.customers[cu].orderDeadline = v; }]);
}
for (const c of C) {
  for (const v of [1, 2, 4, 6, 8]) moves.push([`${c} NCC payment ${v}`, (i) => setTerm(i, c, { paymentTermWeeks: v })]);
  for (const dv of NO_REL_CUT ? [0.02] : [-0.05, -0.02, 0.02]) moves.push([`${c} NCC reliability ${dv > 0 ? '+' : ''}${dv * 100}`, (i) => setTerm(i, c, { agreedReliability: Math.round((r1.decisions.purchasing[c]?.supplier === i.purchasing.suppliers[c] ? r1.decisions.purchasing[c].agreedReliability : i.purchasing.terms[c].agreedReliability) * 100 + dv * 100) / 100 })]);
  for (const v of ['Pallet layer', 'Pallet', 'FTL', 'Drum', 'IBC', 'Tank']) moves.push([`${c} NCC trade unit ${v}`, (i) => setTerm(i, c, { tradeUnit: v })]);
  if (!FRUIT.includes(c)) for (const v of ['High', 'Middle', 'Poor']) moves.push([`${c} NCC quality ${v}`, (i) => setTerm(i, c, { quality: v })]);
  else moves.push([`${c} NCC quality High`, (i) => setTerm(i, c, { quality: 'High' })]);
  for (const v of [1.5, 2, 2.5, 3, 3.5]) moves.push([`SS NL ${c}=${v}`, (i) => { i.sc.components[c].safetyStockWeeks = v; }]);
  for (const v of [0.5, 1, 2, 3, 4]) moves.push([`lot NL ${c}=${v}`, (i) => { i.sc.components[c].lotSizeWeeks = v; }]);
}
// Đổi NCC (điều kiện niêm yết), kèm biến thể trade unit + payment 8 (chỉ NCC có trong bảng CI game)
for (const c of C) for (const m of d.purchasing.market.filter((x) => x.component === c)) {
  if (!(r1.ciTables?.purchasing ?? []).some((x) => x.supplier === m.supplier && x.field === 'base')) continue;
  moves.push([`NCC ${c} → ${m.supplier}`, (i) => { i.purchasing.suppliers[c] = m.supplier; i.purchasing.terms[c] = defaultTerms(d, c, m.supplier); }]);
  for (const tu of ['Tank', 'IBC', 'Pallet', 'FTL']) moves.push([`NCC ${c} → ${m.supplier} (${tu}, payment 8)`, (i) => { i.purchasing.suppliers[c] = m.supplier; i.purchasing.terms[c] = { ...defaultTerms(d, c, m.supplier), tradeUnit: tu, paymentTermWeeks: 8 }; }]);
}
for (const s of S) {
  for (const v of [1.5, 2, 2.5, 3, 3.5]) moves.push([`SS TP ${s}=${v}`, (i) => { i.sc.products[s].safetyStockWeeks = v; }]);
  for (const v of [5, 7, 10, 13]) moves.push([`interval ${s}=${v}`, (i) => { i.sc.products[s].productionIntervalDays = v; }]);
}
for (const v of [550, 600, 650, 700, 750]) moves.push([`kho NL ${v}`, (i) => { i.ops.rmPalletLocations = v; }]);
for (const v of [2, 3]) moves.push([`FTE NL ${v}`, (i) => { i.ops.rmFte = v; }]);
for (const v of [1100, 1150, 1200, 1250, 1300, 1350, 1400, 1500]) moves.push([`kho TP ${v}`, (i) => { i.ops.fgPalletLocations = v; }]);
for (const v of [2, 3, 4]) moves.push([`FTE TP ${v}`, (i) => { i.ops.fgFte = v; }]);
for (const v of [3, 4, 5]) moves.push([`intake ${v}`, (i) => { i.ops.intakeDays = v; }]);
moves.push(['speed off', (i) => { i.ops.increaseSpeed = false; }], ['speed on', (i) => { i.ops.increaseSpeed = true; }]);
for (const v of ['None', 'Minimal', 'Extensive'] as const) moves.push([`PM ${v}`, (i) => { i.ops.preventiveMaintenance = v; }]);
moves.push(['3 ca', (i) => { i.ops.shifts = 3; }]);

export function climb(start: Inputs, rounds = 6) {
  let cur = structuredClone(start);
  const r0 = ok(cur);
  if (!r0) throw new Error('Điểm xuất phát vi phạm ràng buộc');
  let best = r0.finance.roi; const log: string[] = [];
  for (let pass = 0; pass < rounds; pass++) {
    let improved = false;
    for (const [name, f] of moves) {
      const t = structuredClone(cur); f(t);
      if (JSON.stringify(t) === JSON.stringify(cur)) continue;
      const r = ok(t);
      if (r && r.finance.roi > best + 1e-5) { log.push(`${name}: ${(best * 100).toFixed(2)} → ${(r.finance.roi * 100).toFixed(2)}`); best = r.finance.roi; cur = t; improved = true; }
    }
    if (!improved) break;
  }
  return { cur, log };
}
if (process.argv[1]?.endsWith('sweep-terms.ts')) {
  const { cur, log } = climb(apply(K1));
  console.log(`Leo đồi từ K1${NO_DEADLINE ? ' (KHÔNG đổi deadline)' : ''}:\n` + log.join('\n'));
  console.log(report('KẾT QUẢ', cur));
  const diff = (a: any, b: any): any => { if (typeof b !== 'object' || b === null || Array.isArray(b)) return JSON.stringify(a) === JSON.stringify(b) ? undefined : b; const o: any = {}; for (const k of Object.keys(b)) { const v = diff(a?.[k], b[k]); if (v !== undefined) o[k] = v; } return Object.keys(o).length ? o : undefined; };
  console.log('PATCH vs R1=' + JSON.stringify(diff(R1, cur)));
  console.log('CI khách:', simulate(cur, d).sales.customers.map((c) => `${c.customer} ${c.contractIndex.toFixed(4)} (${c.ciBasis})`).join('; '));
  console.log('CI NCC:', simulate(cur, d).purchasing.components.map((c) => `${c.key} ${c.supplier} ${c.contractIndex.toFixed(4)} (${c.ciBasis})`).join('; '));
}
