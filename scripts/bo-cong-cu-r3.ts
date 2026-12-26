/**
 * [BẢN CŨ, đã dùng để chốt bộ 9 ô ngày 24/12 — chạy MODEL TRƯỚC 24/12; bộ chấm đang dùng: scripts/cham-r3.ts]
 * BỘ CÔNG CỤ DÒ PHƯƠNG ÁN R3 cho AI khác (ChatGPT, Codex…): model thật + dữ liệu, gói thành MỘT file chạy bằng Node, không cần cài gì.
 * Đóng gói: npx tsx scripts/dong-goi-chatgpt.ts. Không đổi model, không đổi hệ số trong file.
 *   goc | cham <pa.json> [bien=0.3] | do [giay=60] [hat=1] [kho=None|Conventional|tudo] [thoi=khong|co|tudo] [trong=0.7] [out=f.json] | chung <f.json…> | boc <pa.json>
 * Phương án = CHỈ các ô đổi so với bộ R3 đang nhập, vd {"sc.products.Orange 1L.safetyStockWeeks":2.8,"sales.customers.SAVE.orderDeadline":"12.00"}.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { d, roiAdj, SKUS, START as S0, withC } from './do-phuong-an-r3';
import { khoThue, khoTP, lost, nguoiKhoTP, tronTP, type Vong } from './so-that-r3';
import type { ComponentKey, SkuKey } from '../src/data/types';
import type { Inputs, PurchasingTerms, Results } from '../src/model/types';
import { BEFORE_2212, BEFORE_2412 as B2412, BEFORE_R3KQ } from '../src/model/assumptions';
import { purCiR3 } from '../src/model/ciLookup';
import { webForecastPct } from '../src/model/officialR2';
import { defaultTerms, editTerms, listingTerms, reliabilityShift } from '../src/model/purchasing';
import { simulate } from '../src/model/simulate';
import { validateDept } from '../src/sync/limits';

/** Model trước 24/12 (bản mà bộ chấm cũ này dùng), trừ một chỗ đã biết là sai: tiền thuê kho lấy theo hóa đơn thật Round 3 (6 phút công mỗi pallet, ASSUMPTIONS 74). */
const BEFORE_2412 = { ...B2412, ...BEFORE_R3KQ, outsourceFgPrepMinutes: 6 };
export type V = string | number | boolean;
export type Plan = Record<string, V>;
type Dom = { v: V[]; ord: boolean };
const START = structuredClone(S0);
for (const t of Object.values(START.sales.customers)) t.ciGame = null; // CI tra bảng Negotiate
const COMPS = Object.keys(START.sc.components) as ComponentKey[], CUSTS = Object.keys(START.sales.customers);
const r2 = (x: number) => Math.round(x * 100) / 100;

// ---------- Ô được đổi và mức được phép ----------
const range = (a: number, b: number, s: number) => Array.from({ length: Math.round((b - a) / s) + 1 }, (_, k) => r2(a + k * s));
/** Mức reliability cam kết được thử của một nhà: từ niêm yết của CHÍNH nhà đó − 10 điểm tới 99%, chỉ lấy mức có giá. */
const mucCamKet = (c: ComponentKey, nha: string, t: PurchasingTerms) => range(r2(d.purchasing.market.find((m) => m.component === c && m.supplier === nha)!.agreedReliability - 0.1), 0.99, 0.01)
  .filter((v) => purCiR3(c, nha, { ...t, agreedReliability: v }, defaultTerms(d, c, nha), d) !== null);
export const DOM: Record<string, Dom> = {};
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
  ord(`sc.components.${c}.safetyStockWeeks`, range(r2(c === 'Orange' ? ss - 1 : ss), r2(ss + 2), 0.1));
  ord(`sc.components.${c}.lotSizeWeeks`, range(0.1, 4, 0.1));
  // Reliability cam kết: từ SÀN giá (niêm yết − 10 điểm, dưới đó giá đứng yên mà hàng vẫn trễ thêm [game]) tới 99%.
  // Trước 24/12 chỉ dò ±5 điểm quanh mức đang nhập nên chưa bao giờ thử Mango dưới 93%.
  ord(`purchasing.agreedReliability.${c}`, mucCamKet(c, START.purchasing.suppliers[c], START.purchasing.terms[c]));
  cat(`purchasing.suppliers.${c}`, [...new Set(d.purchasing.market.filter((m) => m.component === c).map((m) => m.supplier))]);
  cat(`purchasing.vmi.${c}`, [false, true]);
}
for (const s of SKUS) {
  // Sàn: không cắt quá 0,8 tuần dưới mức Round 2 (xa hơn thì đường tồn thật hết tin được)
  ord(`sc.products.${s}.safetyStockWeeks`, range(r2(START.sc.products[s].safetyStockWeeks - 0.8), 4.5, 0.1));
  ord(`sc.products.${s}.productionIntervalDays`, range(3, 20, 1));
}
for (const c of CUSTS) {
  // Convi không dưới 97%: game giao 99,1% (R1), 98,4% (R2), model đoán thấp
  ord(`sales.customers.${c}.serviceLevel`, range(c === 'Convi' ? 0.97 : 0.92, 0.99, 0.01)); ord(`sales.customers.${c}.shelfLife`, range(0.62, 0.85, 0.01));
  cat(`sales.customers.${c}.orderDeadline`, ['12.00', '14.00', '17.00', '20.00']);
  cat(`sales.customers.${c}.promotionHorizon`, ['Short', 'Middle', 'Long']); cat(`sales.customers.${c}.vmi`, [false, true]);
}
/** Điều khoản hợp đồng (thêm 24/12, chỉ `cham-r3` quét): trade unit và payment term của khách; quality, trade unit, delivery window, payment term, transport của nhà cung cấp. Lựa chọn đọc từ form Negotiate [game]. */
export const DIEU_KHOAN: Record<string, Dom> = {};
for (const c of CUSTS) {
  DIEU_KHOAN[`sales.customers.${c}.tradeUnit`] = { v: d.sales.options.find((o) => o.key === 'tradeUnit')!.choices!, ord: false };
  DIEU_KHOAN[`sales.customers.${c}.paymentTermWeeks`] = { v: range(1, 8, 1), ord: true };
}
for (const c of COMPS) {
  const n = d.purchasing.negotiation.find((x) => x.component === c)!;
  for (const [f, v] of [['quality', n.qualities], ['tradeUnit', n.tradeUnits], ['deliveryWindow', n.deliveryWindows]] as const) DIEU_KHOAN[`purchasing.terms.${c}.${f}`] = { v: [...v], ord: false };
  DIEU_KHOAN[`purchasing.terms.${c}.paymentTermWeeks`] = { v: range(1, 8, 1), ord: true };
  if (/truck \/ boat/i.test(n.transport)) DIEU_KHOAN[`purchasing.terms.${c}.transport`] = { v: ['Truck', 'Boat'], ord: false };
}
/** Được CHẤM nhưng bộ dò không tự đổi: forecast % ở game (hạ forecast = cắt đệm trá hình); kiểm hàng (model chỉ thấy phí, không thấy lợi). */
export const EXTRA: Record<string, Dom> = Object.fromEntries(SKUS.map((s) => [`sales.forecastGame.${s}`, { v: range(-0.1, 0.15, 0.05), ord: true }]));
for (const c of CUSTS) EXTRA[`sales.customers.${c}.promotionalPressure`] = { v: ['None', 'Light', 'Middle', 'Heavy'], ord: false }; // model chưa tính biến động thêm do khuyến mãi
/** Luật chia hàng thiếu: 'Proportional' hoặc thứ tự ưu tiên khách. */
const UU_TIEN = ['Proportional', ...CUSTS.flatMap((a) => CUSTS.filter((b) => b !== a).map((b) => [a, b, CUSTS.find((c) => c !== a && c !== b)!].join('>')))];
EXTRA['sales.uuTien'] = { v: UU_TIEN, ord: false };
EXTRA['sc.frozenPeriodWeeks'] = { v: [1, 2, 3, 4, 5, 6], ord: true }; // cả 6 vòng đều 3 tuần: độ lớn là ước lượng
for (const c of COMPS) EXTRA[`ops.rmInspection.${c}`] = { v: [true, false], ord: false };

const split = (k: string) => k.split('.');
const norm = (v: unknown) => (typeof v === 'string' ? v.replace(/ ?(am|pm)$/i, '') : v);
export function current(k: string): V {
  if (k.startsWith('purchasing.agreedReliability.')) return START.purchasing.terms[split(k)[2] as ComponentKey].agreedReliability;
  if (k.startsWith('sales.forecastGame.')) return 0;
  if (k === 'sales.uuTien') return /priority/i.test(START.sales.shortageRule) ? START.sales.customerPriority.join('>') : 'Proportional';
  let o: any = START; for (const x of split(k)) o = o?.[x];
  return (norm(o ?? false)) as V;
}
/**
 * Ô `k` đang là gì trong phương án `p`. Đổi nhà cung cấp thì điều khoản chưa nhập = niêm yết của nhà MỚI, không phải của nhà đang dùng.
 * (ChatGPT tìm ra 24/12: bộ chấm so với nhà CŨ nên bỏ qua điều khoản trùng nhà cũ, vd đổi sang Laranja Grande và nhập trả 8 tuần thì vẫn tính 4 tuần.)
 */
export function giaTri(p: Plan, k: string): V {
  if (p[k] !== undefined) return norm(p[k]) as V;
  const m = /^purchasing\.(?:agreedReliability|terms)\.([^.]+)(?:\.(.+))?$/.exec(k), c = m?.[1] as ComponentKey | undefined, nha = c && nhaMoi(p, c);
  return nha ? norm((listingTerms(d, c, nha) as unknown as Record<string, V>)[m![2] ?? 'agreedReliability']) as V : current(k);
}
const nhaMoi = (p: Plan, c: ComponentKey) => { const n = p[`purchasing.suppliers.${c}`]; return n !== undefined && n !== START.purchasing.suppliers[c] ? String(n) : null; };
/** Các mức được phép của ô `k` trong phương án `p` (reliability cam kết có mức riêng cho từng nhà cung cấp). */
export function mien(p: Plan, k: string): Dom | undefined {
  const c = k.startsWith('purchasing.agreedReliability.') ? k.split('.')[2] as ComponentKey : null, nha = c && nhaMoi(p, c);
  return nha ? { v: mucCamKet(c, nha, listingTerms(d, c, nha)), ord: true } : DOM[k] ?? DIEU_KHOAN[k] ?? EXTRA[k];
}
export function build(p: Plan): Inputs {
  const i = structuredClone(START), order = Object.keys(p).sort((a, b) => Number(b.includes('suppliers')) - Number(a.includes('suppliers')));
  for (const k of order) {
    const dom = mien(p, k);
    if (!dom) throw new Error(`Ô không có hoặc không được đổi: "${k}"`);
    if (!dom.v.some((x) => (typeof x === 'number' ? Math.abs(x - Number(p[k])) < 1e-9 : x === p[k]))) throw new Error(`"${k}" = ${p[k]} ngoài mức cho phép (${dom.ord ? `${dom.v[0]} … ${dom.v.at(-1)}, bước ${r2(Number(dom.v[1]) - Number(dom.v[0]))}` : dom.v.join(' / ')})`);
    const s = split(k), c = s[2] as ComponentKey, doiNha = /^purchasing\.(agreedReliability|terms)\./.test(k) && i.purchasing.suppliers[c] !== START.purchasing.suppliers[c];
    if (!doiNha && norm(p[k]) === current(k)) continue; // đã đổi nhà thì điều khoản trùng nhà cũ vẫn phải ghi đè niêm yết của nhà mới
    if (k.startsWith('purchasing.suppliers.')) { i.purchasing.suppliers[c] = String(p[k]); i.purchasing.terms[c] = listingTerms(d, c, String(p[k])); continue; }
    if (k.startsWith('purchasing.agreedReliability.')) {
      const t = i.purchasing.terms[c], v = Number(p[k]);
      if (t.reliabilityActual !== null) t.reliabilityActual = Math.max(0, Math.min(1, t.reliabilityActual + reliabilityShift(v - t.agreedReliability)));
      t.agreedReliability = v; t.ciGame = null; continue;
    }
    if (k.startsWith('purchasing.terms.')) { i.purchasing.terms[c] = editTerms(d, c, i.purchasing.suppliers[c], i.purchasing.terms[c], { [s[3]]: p[k] }); continue; } // đúng hàm web dùng khi người ta bấm đổi ô
    if (k === 'sales.uuTien') {
      i.sales.shortageRule = d.sales.options.find((o) => o.key === 'shortageRule')!.choices!.find((x) => /priority/i.test(x))!;
      i.sales.customerPriority = String(p[k]).split('>'); continue;
    }
    if (k.startsWith('sales.forecastGame.')) { i.sales.forecastPct[s[2] as SkuKey] = webForecastPct(d, s[2] as SkuKey, Number(p[k])); continue; }
    let o: any = i; for (const x of s.slice(0, -1)) o = o[x] ??= {};
    o[s.at(-1)!] = p[k];
  }
  return i;
}

// ---------- Chấm: 9 tình huống ----------
// "số thật": đệm thành phẩm và chỗ kho chấm bằng đường tồn thật từng ngày của R1 + R2 (so-that-r3.ts) thay cho công thức; cỡ đơn không nhảy bậc xe/bồn;
// đệm Squeeze chỉ bị phạt một nửa mức model (hai vòng thật tồn chưa từng dưới 1,2 tuần). "web" = đúng model đang chạy trên web.
interface Case { name: string; c: Record<string, number>; slip?: number; that?: 'tb' | 'xau' | Vong }
const OLD = BEFORE_2212 as unknown as Record<string, number>, N0 = { orderTradeUnitRounding: 0, ...BEFORE_2412 }, DL = 'deadlineShortagePerHour';
export const CASES: Case[] = [
  { name: 'số thật', c: { ...N0, [DL]: 0.0015 }, that: 'tb' },
  { name: 'số thật, deadline nhạy', c: { ...N0, [DL]: 0.005 }, that: 'tb' },
  { name: 'số thật, deadline vô tác dụng', c: { ...N0, [DL]: 0 }, that: 'tb' },
  { name: 'số thật, model cũ', c: { ...OLD, ...N0, [DL]: 0.0015 }, that: 'tb' },
  { name: 'số thật, trượt 1 điểm', c: { ...N0, [DL]: 0.0015 }, that: 'tb', slip: 0.01 },
  { name: 'đệm tệ (vòng tệ hơn, tồn −0,3 tuần)', c: { ...N0, [DL]: 0.0015 }, that: 'xau' },
  { name: 'xui kép (trượt, đệm tệ, deadline 0)', c: { ...N0, [DL]: 0 }, that: 'xau', slip: 0.01 },
  { name: 'web', c: { [DL]: 0.0015, ...BEFORE_2412 } },
  { name: 'model cũ, deadline nhạy', c: { ...OLD, ...N0, [DL]: 0.005 } },
];
/** Chơi lại đúng một vòng bằng đường tồn của vòng đó. */
const REPLAY: Case[] = [2, 1].flatMap((n) => [0.0015, 0].map((x) => ({ name: `chơi lại Round ${n}, deadline ${x ? 'thường' : 'vô tác dụng'}`, c: { ...N0, [DL]: x }, that: n as Vong })));
/** Hai vòng là mẫu nhỏ: tình huống "đệm tệ" cho cả đường tồn thật thấp hơn 0,3 tuần rồi mới cắt, lấy vòng tệ hơn. */
let BIEN = 0.3;
/** Thử khắc nghiệt: tồn vòng tới thấp hơn cả R1 và R2 bao nhiêu tuần (hai tình huống "đệm tệ", "xui kép"). Bộ đang nhập không đổi điểm. */
export const datBien = (x: number) => { BIEN = x; own.clear(); };
const own = new Map<string, number>(), slOf = (r: Results, s: string) => r.sc.products.find((p) => p.sku === s)!.slPiecesEst;
const penalty = (r: Results) => r.finance.rows.filter((x) => !x.isTotal && x.label.startsWith('Penalty service level')).reduce((a, x) => a + x.value, 0);
/** Phần model tự trừ khi CHỈ đổi một ô đệm trên bộ đang nhập (để thay bằng số thật, không trừ hai lần). Gọi trong withC. */
function ownEffect(sig: string, k: string, v: number, f: (r: Results) => number, ngay?: number): number {
  const id = `${sig}|${k}|${v}|${ngay ?? ''}`, h = own.get(id);
  if (h !== undefined) return h;
  const i = structuredClone(START), s = split(k); if (ngay !== undefined) (i as any)[s[0]][s[1]][s[2]].productionIntervalDays = ngay; // cùng interval của phương án
  const a = f(simulate(i, d)); (i as any)[s[0]][s[1]][s[2]][s[3]] = v;
  const x = a - f(simulate(i, d));
  own.set(id, x);
  return x;
}
const mixModel = (r: Results) => r.finance.rows.filter((x) => !x.isTotal && x.label === 'Mixer variable costs').reduce((a, x) => a + x.value, 0);
const khoAll = (r: Results) => r.finance.rows.filter((x) => !x.isTotal && /(finished goods warehouse|Outsourcing (pallet locations|handling)|Outbound (permanent|flexible))/i.test(x.label)).reduce((a, x) => a + x.value, 0);
const khoModel = (r: Results) => r.finance.rows.filter((x) => !x.isTotal && /(Pallet locations|Overflow) finished goods/.test(x.label)).reduce((a, x) => a + x.value, 0);
function roiCase(s: Case, i: Inputs, r: Results, r0: () => Results): number {
  if (!s.that) return s.slip || s.c[DL] !== 0.0015 ? roiAdj(i, r, () => s.slip ?? 0) : r.finance.roi;
  const sig = JSON.stringify(s.c), inv = r.finance.investment, P = i.sc.products, P0 = START.sc.products;
  const vs: Vong[] = typeof s.that === 'number' ? [s.that] : [1, 2];
  const drop = Object.fromEntries(SKUS.map((k) => {
    const a = P[k].safetyStockWeeks, b = P0[k].safetyStockWeeks;
    if (Math.abs(a - b) < 1e-9) return [k, 0];
    const m = s.that === 'xau' ? BIEN : 0, l = vs.map((n) => lost(n, k, r2(a - m)) - lost(n, k, r2(b - m))), real = s.that === 'xau' ? Math.max(...l) : l.reduce((x, y) => x + y, 0) / l.length;
    const mine = ownEffect(sig, `sc.products.${k}.safetyStockWeeks`, a, (z) => slOf(z, k), P[k].productionIntervalDays);
    return [k, a < b ? real - mine : Math.min(0, real - mine)]; // tăng đệm: lấy mức lợi lớn hơn giữa model và đường tồn thật
  })) as Record<SkuKey, number>;
  let roi = roiAdj(i, r, (k) => (s.slip ?? 0) + drop[k]);
  if ((i.ops.outsourceFg ?? 'None') === 'None') {
    const real = vs.reduce((x, n) => x + khoTP(n, P, i.ops.fgPalletLocations) - khoTP(n, P0, START.ops.fgPalletLocations), 0) / vs.length;
    roi += (khoModel(r) - khoModel(r0()) - real) / inv;
  } else if (i.ops.outsourceFg === 'Conventional') {
    // thuê ngoài: cả hai vế theo số thật (chỗ + tràn + người game ghi ↔ biểu phí R3 × pallet thật)
    const real = vs.reduce((x, n) => x + khoThue(n, P, d.newOptionsR3!.outsourceFg.Conventional) - khoTP(n, P0, START.ops.fgPalletLocations) - nguoiKhoTP(n), 0) / vs.length;
    roi += (khoAll(r) - khoAll(r0()) - real) / inv;
  }
  const M = (x: Inputs) => d.ops.mixers.find((m) => m.name === x.ops.mixer)!, tron = vs.reduce((x, n) => x + tronTP(n, P, M(i)) - tronTP(n, P0, M(START)), 0) / vs.length;
  if (Math.abs(tron) > 1e-9) roi += (mixModel(r) - mixModel(r0()) - tron) / inv;
  const o = i.sc.components.Orange.safetyStockWeeks;
  if (o < START.sc.components.Orange.safetyStockWeeks - 1e-9) {
    // phạt do cắt đệm Squeeze, tính ngay trên phương án này (đúng mức hứa của nó), rồi trả lại một nửa
    const j = structuredClone(i); j.sc.components.Orange.safetyStockWeeks = START.sc.components.Orange.safetyStockWeeks;
    // cả hai vế chạy lại dưới đúng hệ số của tình huống: `r` của bản nhanh dùng chung một độ dốc deadline (lỗi ChatGPT tìm ra 24/12)
    const id = `${sig}|squeeze|${JSON.stringify(i)}`, v = own.get(id) ?? penalty(simulate(j, d)) - penalty(simulate(i, d));
    if (own.size < 200000) own.set(id, v);
    roi += (0.5 * Math.max(0, v)) / inv;
  }
  return roi;
}
const startMemo = new Map<string, Results>();
/** Bản nhanh cho bộ dò: các tình huống chỉ khác độ dốc deadline dùng chung một lần chạy model, tính lại riêng Sales (deadline chỉ chạm Sales). */
function roisNhanh(i: Inputs): number[] {
  const memo = new Map<string, Results>(), noOut = (i.ops.outsourceFg ?? 'None') === 'None';
  return CASES.map((s) => {
    const c = noOut ? Object.fromEntries(Object.entries(s.c).filter(([k]) => k !== 'outsourceFgDays')) : s.c, k = JSON.stringify({ ...c, [DL]: 0 });
    const r = memo.get(k) ?? withC({ ...c, [DL]: 0.0015 }, () => simulate(i, d)); memo.set(k, r);
    const at = JSON.stringify(c);
    return withC(c, () => roiCase({ ...s, c }, i, r, () => { let z = startMemo.get(at); if (!z) { z = simulate(START, d); startMemo.set(at, z); } return z; }));
  });
}
function rois(i: Inputs, cases = CASES): number[] {
  const memo = new Map<string, Results>(), noOut = (i.ops.outsourceFg ?? 'None') === 'None';
  return cases.map((s) => {
    const c = noOut ? Object.fromEntries(Object.entries(s.c).filter(([k]) => k !== 'outsourceFgDays')) : s.c, k = JSON.stringify(c);
    return withC(c, () => {
      const r = memo.get(k) ?? simulate(i, d); memo.set(k, r);
      return roiCase({ ...s, c }, i, r, () => { let z = startMemo.get(k); if (!z) { z = simulate(START, d); startMemo.set(k, z); } return z; });
    });
  });
}
const BASE = rois(START), BASE_R = rois(START, REPLAY);
/** Tăng ROI (điểm) nếu chơi lại R2 / R1 thật với phương án này. */
export const choiLai = (p: Plan) => rois(build(p), REPLAY).map((x, n) => ({ name: REPLAY[n].name, g: (x - BASE_R[n]) * 100 }));
let TRONG = 0.7, BO: number[] = []; // trọng số cho tình huống xấu nhất; tình huống bỏ qua (chỉ khi dò riêng kho thuê ngoài)
const gop = (all: number[]) => { const g = all.filter((_, n) => !BO.includes(n)), chac = Math.min(...g), tb = g.reduce((a, b) => a + b, 0) / g.length; return { g: all, chac, tb, diem: TRONG * chac + (1 - TRONG) * tb }; };
export const datMucTieu = (trong: number, bo: number[] = []) => { TRONG = trong; BO = bo; };
export const cham = (p: Plan) => gop(rois(build(p)).map((x, n) => (x - BASE[n]) * 100));
let BASE_N: number[] | null = null;
export const chamNhanh = (p: Plan) => { BASE_N ??= roisNhanh(START); return gop(roisNhanh(build(p)).map((x, n) => (x - BASE_N![n]) * 100)); };
const f = (x: number) => `${x >= 0 ? '+' : ''}${x.toFixed(2)}`;
function detail(p: Plan) {
  const i = build(p), bad = (['ops', 'sc', 'purchasing', 'sales'] as const).flatMap((k) => validateDept(k, i[k])), c = cham(p), r = withC(BEFORE_2412, () => simulate(i, d));
  console.log('Tăng ROI (điểm %) so với bộ R3 đang nhập, từng tình huống:');
  CASES.forEach((s, n) => console.log(`  ${s.name.padEnd(42)} ${f(c.g[n])}   (ROI model ${((BASE[n] + c.g[n] / 100) * 100).toFixed(2)}%)`));
  for (const x of choiLai(p)) console.log(`  ${x.name.padEnd(42)} ${f(x.g)}`);
  console.log(`CHẮC (xấu nhất) ${f(c.chac)} | TRUNG BÌNH ${f(c.tb)} | ĐIỂM ${f(c.diem)} | số ô đổi ${Object.keys(p).length}`);
  console.log(`Operating profit ${Math.round(r.finance.operatingProfit)} | Investment ${Math.round(r.finance.investment)} | đạt kế hoạch ${(r.ops.line.planAdherence * 100).toFixed(1)}%`);
  for (const x of r.sales.customers) console.log(`  ${x.customer}: hứa ${(x.promised * 100).toFixed(0)}%, model giao ${(x.slOrderLines * 100).toFixed(2)}%`);
  if (bad.length) console.log('VI PHẠM GIỚI HẠN Ô NHẬP:', JSON.stringify(bad));
}

// ---------- Dò: tôi luyện + khởi động lại ngẫu nhiên, có hạt để chạy lại được ----------
function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const PEN = 0.03; // mỗi ô đổi phải đáng ít nhất 0,03 điểm
type Hit = { diem: number; chac: number; tb: number; g: number[]; phuongAn: Plan };
function search(sec: number, seed: number, kho: string, thoi: string, tu: Plan[] = []) {
  const r = rng(seed * 7919 + 13), fixed: Plan = {};
  if (kho !== 'tudo') fixed['ops.outsourceFg'] = kho;
  if (thoi !== 'tudo') fixed['ops.inflatePet'] = thoi === 'co';
  const keys = Object.keys(DOM).filter((k) => !(k in fixed)), seen = new Map<string, Hit>();
  const clean = (p: Plan) => Object.fromEntries(Object.entries(p).filter(([k, v]) => norm(v) !== current(k)).sort(([a], [b]) => (a < b ? -1 : 1)));
  let n = 0, loi = 0;
  const ev = (raw: Plan): Hit | null => {
    const p = clean(raw), k = JSON.stringify(p), h = seen.get(k);
    if (h) return h;
    n++;
    try { const c = chamNhanh(p); if (!c.g.every(Number.isFinite)) { loi++; return null; } const x = { ...c, phuongAn: p }; if (c.diem > 0) seen.set(k, x); return x; } catch { loi++; return null; }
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
  let best: Hit | null = null;
  while (Date.now() < end) {
    vong++;
    let cur = ev({ ...(tu.length ? tu[(vong - 1) % tu.length] : {}), ...fixed })!;
    for (let z = 0; z < (vong === 1 || tu.length ? 0 : 6); z++) { const x = ev({ ...step(cur.phuongAn), ...fixed }); if (x && x.chac > -6) cur = x; }
    const T0 = Date.now(), len = Math.min(end - T0, Math.max(8000, (sec * 1000) / 4));
    while (Date.now() < T0 + len) {
      const T = 0.25 * Math.pow(0.01, (Date.now() - T0) / len), x = ev({ ...step(cur.phuongAn), ...fixed });
      if (x && (val(x) >= val(cur) || r() < Math.exp((val(x) - val(cur)) / T))) cur = x;
      if (!best || val(cur) > val(best)) best = cur;
    }
    // vét: từ bộ tốt nhất, thử MỌI mức của MỌI ô, lặp tới khi không ô nào cải thiện
    for (let more = true, cap = Date.now() + sec * 500; more && Date.now() < cap;) {
      more = false;
      for (const k of keys) for (const v of DOM[k].v) { const x = ev({ ...best!.phuongAn, [k]: v }); if (x && val(x) > val(best!) + 1e-6) { best = x; more = true; } }
    }
  }
  return { n, loi, vong, top: [...seen.values()].sort((a, b) => val(b) - val(a)).slice(0, 200) };
}

function cli() {
const [cmd, ...rest] = process.argv.slice(2);
const files = rest.filter((x) => !x.includes('=')), opt = Object.fromEntries(rest.filter((x) => x.includes('=')).map((x) => x.split('=')));
if (opt.bien) { datBien(Number(opt.bien)); console.log(`Thử khắc nghiệt: tồn thấp hơn ${opt.bien} tuần (thường 0.3)`); }
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const planOf = (p: string): Plan => { const j = read(p); return j.top ? j.top[0].phuongAn : j.phuongAn ?? j; };
if (cmd === 'goc') {
  detail({});
  console.log('\nÔ được đổi: đang nhập → mức cho phép');
  for (const [k, D] of Object.entries({ ...DOM, ...EXTRA })) console.log(`${k} = ${current(k)} → ${D.ord ? `${D.v[0]} … ${D.v.at(-1)}, bước ${r2(Number(D.v[1]) - Number(D.v[0]))}` : D.v.join(' / ')}`);
} else if (cmd === 'cham') detail(planOf(files[0]));
else if (cmd === 'do') {
  datMucTieu(Number(opt.trong ?? 0.7), opt.bo ? opt.bo.split(',').map(Number) : []);
  const x = search(Number(opt.giay ?? 60), Number(opt.hat ?? 1), opt.kho ?? 'tudo', opt.thoi ?? 'tudo', opt.tu ? opt.tu.split(',').map(planOf) : []);
  console.log(`Đã chấm ${x.n} phương án khác nhau, mỗi bộ ${CASES.length} tình huống, ${x.vong} lần khởi động, ${x.loi} bộ lỗi`);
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
} else console.log('Lệnh: goc | cham <pa.json> [bien=0.5] | do [giay=60] [hat=1] [kho=None|Conventional|Automated|MCC|tudo] [thoi=khong|co|tudo] [trong=0.7] [out=f.json] | chung <f.json…> | boc <pa.json>');
}
if (/bo-cong-cu-r3|tfc-r3/.test(process.argv[1] ?? '')) cli();
