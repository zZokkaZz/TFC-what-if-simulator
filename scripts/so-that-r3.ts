/**
 * LỚP SỐ THẬT cho bộ dò R3 (24/12/2026): chơi lại đường tồn kho từng ngày của official R1 và R2 khi đổi safety stock / chỗ kho.
 * Không phải model, không ghi vào web. Tồn thành phẩm game ghi theo "tuần nhu cầu trung bình"; đổi SS một tuần coi như dời cả đường tồn một tuần [suy luận].
 *   mức giao : phần đường tồn chìm dưới 0 = hàng không giao được; lấy trung bình hai cách đếm (hụt một lần / hụt lại mỗi đợt).
 *   kho TP   : pallet mỗi ngày = tồn × nhu cầu ÷ cái/pallet, chỉnh về pallet TB game ghi; tràn €3/pallet/ngày, chỉnh về phí tràn game ghi.
 *   máy trộn : số mẻ con = làm tròn lên (nhu cầu thật của từng đợt sản xuất ÷ cỡ mẻ tối đa), tính trên 26 tuần nhu cầu thật; tiền trộn R1 +1,7%, R2 −1,8% so với game.
 */
import r1j from '../src/data/official/round1_results.json';
import r2j from '../src/data/official/round2_results.json';
import off from '../src/data/official/round0.json';
import type { SkuKey } from '../src/data/types';
import { COEFFS } from '../src/model/assumptions';
import { WAREHOUSE } from '../src/model/rules';

interface Game { weeklyDemand: Record<string, number[]>; dailyStockWeeks: { products: Record<string, number[]> }; products: Record<string, { demandPerWeek: number }>; decisions: { sc: { products: Record<string, { safetyStockWeeks: number; productionIntervalDays: number }> } }; warehouses: { fg: { capacity: number; usage: number; palletsPerWeek: number; orderLinesPerWeek: number } }; finance: { label: string; r1?: number; r2?: number }[] }
const GAME: Record<1 | 2, Game> = { 1: r1j as unknown as Game, 2: r2j as unknown as Game };
const lit = Object.fromEntries((off.products as { key: string; litersPerUnit: number }[]).map((p) => [p.key, p.litersPerUnit]));
const upp = Object.fromEntries((off.products as { key: string; unitsPerPallet: number }[]).map((p) => [p.key, p.unitsPerPallet]));
export type Vong = 1 | 2;
export type DecTP = Record<string, { safetyStockWeeks: number; productionIntervalDays: number }>;

const lostMemo = new Map<string, number>();
/**
 * Phần nhu cầu (0–1) không giao được THÊM so với chính vòng đó nếu SKU chạy với safety stock `ss`.
 * Cắt nhiều hơn không bao giờ hụt ít hơn: cách đếm "hụt lại mỗi đợt" lấy mức cao nhất của mọi mức cắt nhỏ hơn (đỉnh chỉ nằm ngay tại một mức tồn của ngày nào đó, nên thử đúng các mức ấy, không theo bước). (Nó gộp hai đợt làm một khi cắt sâu,
 * nên bản trước 24/12 báo Orange 1L R2 hụt 4,85 điểm ở một mức rồi tụt còn 3,90 khi cắt sâu thêm 0,1 tuần: bậc giả.)
 */
export function lost(n: Vong, sku: SkuKey, ss: number): number {
  const k = `${n}|${sku}|${ss}`, h = lostMemo.get(k);
  if (h !== undefined) return h;
  const cut = Math.round((GAME[n].decisions.sc.products[sku].safetyStockWeeks - ss) * 1000) / 1000;
  let moiDot = 0;
  if (cut > 0) for (const c of [cut, ...GAME[n].dailyStockWeeks.products[sku].filter((x) => x > 0 && x < cut)]) moiDot = Math.max(moiDot, dem(n, sku, c).moiDot);
  const v = (dem(n, sku, cut).motLan + moiDot) / 2 / 26;
  lostMemo.set(k, v);
  return v;
}
/** Hai cách đếm (tuần nhu cầu): hụt một lần rồi thôi / hụt lại mỗi đợt chìm. */
function dem(n: Vong, sku: SkuKey, cut: number): { motLan: number; moiDot: number } {
  let once = 0, lift = 0, again = 0, depth = 0;
  if (cut > 0) for (const x of GAME[n].dailyStockWeeks.products[sku]) {
    const y = x - cut;
    if (y + lift < 0) { once -= y + lift; lift = -y; }
    if (y < 0) depth = Math.max(depth, -y); else { again += depth; depth = 0; }
  }
  return { motLan: once, moiDot: again + depth };
}

const pal: Record<Vong, number[]> = { 1: [], 2: [] }, overK: Record<Vong, number> = { 1: 1, 2: 1 };
for (const n of [1, 2] as Vong[]) {
  const g = GAME[n], ds = g.dailyStockWeeks.products, skus = Object.keys(ds);
  const raw = Array.from({ length: 130 }, (_, t) => skus.reduce((s, k) => s + (ds[k][t + 1] * g.products[k].demandPerWeek) / upp[k], 0));
  const scale = g.warehouses.fg.usage / (raw.reduce((a, b) => a + b, 0) / raw.length);
  pal[n] = raw.map((x) => x * scale);
  const fee = g.finance.find((x) => x.label === 'Overflow finished goods warehouse')![n === 1 ? 'r1' : 'r2']!;
  overK[n] = fee / (3 * pal[n].reduce((s, p) => s + Math.max(0, p - g.warehouses.fg.capacity), 0));
}
/** Pallet TB tăng / giảm khi đổi safety stock và nửa chu kỳ sản xuất. */
function doiPallet(n: Vong, dec: DecTP): number {
  const g = GAME[n], d0 = g.decisions.sc.products;
  return Object.keys(d0).reduce((s, k) => s + ((dec[k].safetyStockWeeks - d0[k].safetyStockWeeks + (dec[k].productionIntervalDays - d0[k].productionIntervalDays) / 10) * g.products[k].demandPerWeek) / upp[k], 0);
}
const dong = (n: Vong, label: string) => GAME[n].finance.find((x) => x.label === label)![n === 1 ? 'r1' : 'r2']!;
/** Người kho thành phẩm game ghi (cố định + thời vụ): hết khi thuê ngoài. */
export const nguoiKhoTP = (n: Vong) => dong(n, 'Outbound permanent employees') + dong(n, 'Outbound flexible manpower');
/**
 * Tiền kho thuê ngoài của một vòng theo biểu phí R3, trên số pallet thật của vòng đó. 130 ngày và 6 phút công €42/giờ mỗi pallet từ xưởng: hóa đơn thật Round 3
 * (26/12, ASSUMPTIONS 74); trước đó hàm này thiếu phần công nên thuê kho trông rẻ hơn thật khoảng €46.000 một vòng. Chưa tính phí pallet hủy (vài trăm euro).
 */
export function khoThue(n: Vong, dec: DecTP, t: { perPalletDay: number; perPalletIn: number; perOrderLineOut: number }): number {
  const f = GAME[n].warehouses.fg;
  return (f.usage + doiPallet(n, dec)) * t.perPalletDay * 130 + 26 * (f.palletsPerWeek * (t.perPalletIn + (COEFFS.outsourceFgPrepMinutes.value / 60) * WAREHOUSE.flexPerHour) + f.orderLinesPerWeek * t.perOrderLineOut);
}
/** Tiền chỗ + tràn kho thành phẩm của một vòng (€), nếu chơi lại vòng `n` với quyết định tồn `dec` và `cap` chỗ. */
export function khoTP(n: Vong, dec: DecTP, cap: number): number {
  const shift = doiPallet(n, dec);
  return cap * 100 + 3 * overK[n] * pal[n].reduce((s, p) => s + Math.max(0, p + shift - cap), 0);
}
export const overflowScale = overK;

export interface MayTron { name: string; minBatchL: number; maxBatchL: number; costPerRunHour: number; mixHoursPerBatch: number; cleanHours: number }
const tronMemo = new Map<string, number>();
/** Tiền chạy máy trộn của một vòng (€), nhu cầu thật từng tuần, theo production interval trong `dec`. */
export function tronTP(n: Vong, dec: DecTP, m: MayTron): number {
  let eur = 0;
  for (const [k, w] of Object.entries(GAME[n].weeklyDemand)) {
    const P = dec[k].productionIntervalDays, id = `${n}|${k}|${P}|${m.name}`;
    let v = tronMemo.get(id);
    if (v === undefined) {
      let lots = 0;
      for (let at = 0; at < P; at++) {
        let sum = 0, cnt = 0;
        for (let a = at; a + P <= 130; a += P) {
          let L = 0; for (let t = a; t < a + P; t++) L += (w[Math.floor(t / 5)] / 5) * lit[k];
          if (L > 0) { sum += Math.max(1, Math.ceil(L / m.maxBatchL - 1e-9)); cnt++; }
        }
        lots += cnt ? sum / cnt : 0;
      }
      v = (130 / P) * m.costPerRunHour * ((lots / P) * m.mixHoursPerBatch + m.cleanHours);
      tronMemo.set(id, v);
    }
    eur += v;
  }
  return eur;
}
