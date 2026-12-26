// NEO MỨC GIAO VÀO KẾT QUẢ THẬT ROUND 2 (24/12/2026, ASSUMPTIONS mục 68) — chỉ vòng chính thức, tắt bằng COEFFS.slAnchorR2 = 0.
// Vì sao: chuỗi cũ neo R0 (mức giao 86–89%) nên ở 95–98% coi mức giao gần như cố định: deadline chỉ 0,15 điểm/giờ, luật ưu tiên khách 0 điểm,
// safety stock TP yếu 3–5 lần. Ở đây:  hụt dòng (khách × mã) = hụt THẬT Round 2 × tỷ lệ mô phỏng (đệm, chu kỳ, thứ tự ưu tiên, horizon, hạn dùng, frozen period)
//                                     + phần do nguyên liệu và năng lực đổi so với Round 2 (model web tính);
//                    mức giao khách = 100% − hụt (theo số dòng đơn) − dòng trễ vì order deadline (đo ở vòng thử + 90 ô khách × mã × vòng).
// Số THẬT Round 2 [game] nằm trong data.slAnchorR2; tỷ lệ mô phỏng [ước lượng] sinh bởi scripts/do-nhay-r2.ts. Chạy đúng quyết định Round 2 ĐÃ NỘP
// (forecast +5%, thiếu 1,5–2,1% so với nhu cầu thật [game]) → ra đúng số game. Bộ đang nhập Round 3 để forecast 0% nên giao nhỉnh hơn một chút (ASSUMPTIONS 69.12).
// Năng lực dây chuyền: mỗi điểm đạt kế hoạch mất đi làm phần đang hụt tăng 8% (slAdherenceLog), không trừ thẳng một số điểm cố định.
// Xa Round 2 (đạt kế hoạch thấp, vd bộ R0 74%) thì trả dần về chuỗi cũ → baseline R0 vẫn đúng từng số của sheet.
import type { Round0Data, SkuKey } from '../data/types';
import type { Inputs, OpsResults, ScResults } from './types';
import { COEFFS } from './assumptions';
import { customerSkuLineWeights, requiredShelfLife, soldTo } from './sales';
import { adherenceSlSlope } from './supplyChain';

interface Sl { orderLines: number; pieces: number }
export interface SlNeo {
  /** Phần dùng số neo Round 2 (0–1); phần còn lại là chuỗi cũ neo R0 */
  weight: number;
  customers: Record<string, Sl & { orders: number; /** dòng trễ vì order deadline */ late: number }>;
  products: Partial<Record<SkuKey, Sl>>;
}
/** Mốc so sánh: đạt năng lực, sẵn hàng nguyên liệu và đệm hiệu dụng (sau forecast) mà model web tính cho chính bộ Round 2. */
export interface NeoRef { capacity: Partial<Record<SkuKey, number>>; availability: Partial<Record<SkuKey, number>>; products: Inputs['sc']['products'] }

/** Hệ số chỉ đi vào phép neo mức giao ở file này. Bộ hiệu chỉnh Round 1–3 (neoVong.ts) dựng khi phép neo đang tắt nên không phụ thuộc chúng: đổi chúng thì khỏi dựng lại (kiểm trong test). */
export const SL_ONLY_COEFFS = ['lateLines14', 'lateLines17', 'lateLines20', 'lateLinesOutsourced', 'shelfByStockR2', 'shelfOwnByStock', 'shortagePriorityEffectR2', 'slAdherenceLog', 'slExtraShort', 'slPerAdherence', 'slSimEffect', 'slAnchorR2'] as const;
/** Công tắc bật và dữ liệu có mốc Round 2 (vòng chính thức). */
export const slNeoOn = (data?: Round0Data): boolean => !!data?.slAnchorR2 && COEFFS.slAnchorR2.value >= 0.5;

const LATE_AT: [number, () => number][] = [[12, () => 0], [14, () => COEFFS.lateLines14.value], [17, () => COEFFS.lateLines17.value], [20, () => COEFFS.lateLines20.value]];
/** Phần dòng đơn (0–1) kho TP soạn không kịp theo giờ chốt đơn; giữa các mốc nội suy thẳng. Thuê ngoài kho: × COEFFS.lateLinesOutsourced. */
export function lateLines(deadline: string, outsourced = false): number {
  const m = String(deadline).match(/(\d{1,2})[.:h](\d{2})/);
  if (!m) return 0;
  const h = Number(m[1]) + Number(m[2]) / 60, k = outsourced ? COEFFS.lateLinesOutsourced.value : 1;
  if (h <= 12) return 0;
  for (let i = 1; i < LATE_AT.length; i++) if (h <= LATE_AT[i][0]) {
    const [a, fa] = LATE_AT[i - 1], [b, fb] = LATE_AT[i];
    return k * (fa() + ((fb() - fa()) * (h - a)) / (b - a));
  }
  return k * COEFFS.lateLines20.value;
}

const at = (xs: number[], x: number): [number, number] => { // chỉ số + phần lẻ, chặn ở hai đầu bảng
  if (x <= xs[0]) return [0, 0];
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return [i - 1, (x - xs[i - 1]) / (xs[i] - xs[i - 1])];
  return [xs.length - 2, 1];
};
type Sens = NonNullable<Round0Data['slAnchorR2']>['sens'];
/** log tỷ lệ hụt ở (đệm, chu kỳ), nội suy trên bảng mô phỏng; ngoài bảng lấy mép (không ngoại suy). */
function lnGrid(s: Sens, sku: SkuKey, ss: number, days: number): number {
  const t = s.sku[sku], [i, u] = at(s.ss, ss), [j, v] = at(t.interval, days), g = (a: number, b: number) => Math.log(t.grid[a][b]);
  return (1 - u) * ((1 - v) * g(i, j) + v * g(i, j + 1)) + u * ((1 - v) * g(i + 1, j) + v * g(i + 1, j + 1));
}
/** Bảng một chiều (hạn dùng, frozen period): tỷ lệ hụt so với mức Round 2 (= 1), nội suy theo log, ngoài bảng lấy mép. */
function ratio1(table: Record<string, number> | undefined, x: number, x0: number): number {
  const t = { ...table, [String(x0)]: 1 }, xs = Object.keys(t).map(Number).sort((a, b) => a - b);
  if (xs.length < 2) return 1;
  const [i, u] = at(xs, x);
  return Math.exp((1 - u) * Math.log(t[String(xs[i])]) + u * Math.log(t[String(xs[i + 1])]));
}

/** log tỷ lệ hụt khi hứa hạn dùng khác 72%, đo ở (đệm, chu kỳ) bất kỳ: hàng nằm kho càng lâu thì hạn dùng càng quyết định. Mức Round 2 = 0. */
function lnShelfBy(t: Sens['sku'][SkuKey]['shelfBy'], ss: number, days: number, shelf: number): number {
  if (!t) return 0;
  const [i, u] = at(t.ss, ss), [j, v] = at(t.interval, days), [k, w] = at(t.level, shelf), g = (a: number, b: number) => (1 - w) * Math.log(t.ratio[a][b][k]) + w * Math.log(t.ratio[a][b][k + 1]);
  return (1 - u) * ((1 - v) * g(i, j) + v * g(i, j + 1)) + u * ((1 - v) * g(i + 1, j) + v * g(i + 1, j + 1));
}

/** Phần hụt THÊM của khách đòi hàng tươi hơn các khách khác, ở (đệm, chu kỳ) bất kỳ; đơn vị = mức hụt của khách đó ở bộ Round 2, hứa mức Round 2 (`x0`) = 0. null = khách không có trong bảng. */
function hanThem(t: Sens['sku'][SkuKey]['shelfOwnBy'], c: string, ss: number, days: number, shelf: number, x0: number): number | null {
  const b = Object.entries(t?.them ?? {}).find(([x]) => x.toLowerCase() === c.trim().toLowerCase())?.[1];
  if (!t || !b) return null;
  const [i, u] = at(t.ss, ss), [j, v] = at(t.interval, days), [k, w] = at([x0, ...t.level], shelf), y = (a: number, z: number, n: number) => (n === 0 ? 0 : b[a][z][n - 1]), g = (a: number, z: number) => (1 - w) * y(a, z, k) + w * y(a, z, k + 1);
  return (1 - u) * ((1 - v) * g(i, j) + v * g(i, j + 1)) + u * ((1 - v) * g(i + 1, j) + v * g(i + 1, j + 1));
}

/**
 * Mức giao từng khách / SKU theo mốc Round 2. `mi` = bộ quyết định đã đổi forecast thành safety stock hiệu dụng (forecast.ts).
 * `half` = bản thận trọng: chỉ nhận một nửa phần cải thiện so với Round 2.
 */
export function slNeo(data: Round0Data, inputs: Inputs, mi: Inputs, ops: OpsResults, ref: NeoRef, half = false): SlNeo | null {
  const a = data.slAnchorR2;
  if (!a || !slNeoOn(data)) return null;
  const lo = COEFFS.slAnchorAdherenceFrom.value, hi = COEFFS.slAnchorAdherenceFull.value;
  const weight = Math.min(1, Math.max(0, (ops.line.planAdherence - lo) / (hi - lo)));
  if (weight <= 0) return null;
  const s = a.sens, lw = customerSkuLineWeights(data), out0 = (a.inputs.ops.outsourceFg ?? 'None') !== 'None', out1 = (inputs.ops.outsourceFg ?? 'None') !== 'None';
  const matSlope = adherenceSlSlope(data).slope * COEFFS.materialSlScale.value, order = inputs.sales.customerPriority;
  const eq = (x: string, y: string) => x.trim().toLowerCase() === y.trim().toLowerCase();
  const prio = /priority/i.test(inputs.sales.shortageRule) && order.length ? order.join('>') : null, prio0 = /priority/i.test(a.inputs.sales.shortageRule) ? a.inputs.sales.customerPriority.join('>') : null;
  const table = <T>(m: Record<string, T> | undefined, k: string) => Object.entries(m ?? {}).find(([x]) => eq(x, k))?.[1];
  const skuNew: Partial<Record<SkuKey, number>> = {}, skuOld: Partial<Record<SkuKey, number>> = {}, skuW: Partial<Record<SkuKey, number>> = {};
  const customers: SlNeo['customers'] = {};
  for (const [c, g] of Object.entries(a.customers)) {
    const t = inputs.sales.customers[c], t0 = a.inputs.sales.customers[c];
    if (!t || !t0) continue;
    const late0 = lateLines(t0.orderDeadline, out0), late = lateLines(t.orderDeadline, out1), W = lw[c] ?? {};
    const cells = a.cells.filter((x) => x.customer === c), w0 = cells.reduce((n, x) => n + (W[x.sku] ?? 1), 0);
    // hụt thật Round 2 từng ô, bỏ phần trễ; chỉnh chung một hệ số để cộng theo dòng đúng bằng số game của khách
    const raw = cells.map((x) => Math.max(0.002, 1 - x.orderLines - late0)), sum = cells.reduce((n, x, i) => n + (W[x.sku] ?? 1) * raw[i], 0) / w0;
    const fit = Math.max(0.002, 1 - g.orderLines - late0) / sum;
    let miss = 0, wOn = 0;
    cells.forEach((x, i) => {
      const base = raw[i] * fit, k = x.sku, w = W[k] ?? 1, d0 = ref.products[k], d1 = mi.sc.products[k], p = ops.production.find((z) => z.sku === k);
      let r = Math.exp(lnGrid(s, k, d1.safetyStockWeeks, d1.productionIntervalDays) - lnGrid(s, k, d0.safetyStockWeeks, d0.productionIntervalDays));
      const pr = (v: string | null) => (v ? table(s.sku[k].priority, v)?.[c] ?? 1 : 1);
      r *= 1 + COEFFS.shortagePriorityEffectR2.value * (pr(prio) / pr(prio0) - 1);
      for (const [c2, h] of Object.entries(s.sku[k].horizon)) { // khách nào báo khuyến mãi sớm / muộn hơn cũng làm cả mã thừa / thiếu
        const n = inputs.sales.customers[c2]?.promotionHorizon, o = a.inputs.sales.customers[c2]?.promotionHorizon;
        if (n && o && !eq(n, o) && soldTo(inputs, c2, k)) r *= table(h, n) ?? 1;
      }
      // hạn dùng: hụt theo mức trung bình theo lượng bán của mã, chỉnh theo đệm và chu kỳ mới (hàng quay nhanh thì hạn dùng ít quyết định hơn)
      const han = requiredShelfLife(data, inputs, k) ?? t.shelfLife, han0 = requiredShelfLife(data, a.inputs, k) ?? t0.shelfLife;
      const theoHan = (x: number) => ratio1(s.sku[k].shelf, x, han0) * Math.exp(COEFFS.shelfByStockR2.value * (lnShelfBy(s.sku[k].shelfBy, d1.safetyStockWeeks, d1.productionIntervalDays, x) - lnShelfBy(s.sku[k].shelfBy, d0.safetyStockWeeks, d0.productionIntervalDays, x)));
      const them = t.shelfLife > han + 1e-9 && COEFFS.shelfOwnByStock.value ? hanThem(s.sku[k].shelfOwnBy, c, d1.safetyStockWeeks, d1.productionIntervalDays, t.shelfLife, han0) : null;
      if (them === null) {
        r *= theoHan(han);
        if (t.shelfLife > han + 1e-9) r *= Math.max(1, ratio1(table(s.sku[k].shelfOwn, c), t.shelfLife, han0)); // phần riêng đo ở đệm Round 2
      } else {
        // khách đòi tươi nhất: kho còn hàng mà quá già với khách này. Phần đó CỘNG THÊM: đổi luật chia hàng, báo khuyến mãi sớm hay khách khác dễ tính hơn đều không cứu được
        r *= theoHan(requiredShelfLife(data, { ...inputs, sales: { ...inputs.sales, customers: { ...inputs.sales.customers, [c]: { ...t, shelfLife: Math.min(t.shelfLife, t0.shelfLife) } } } }, k) ?? han);
        r += them;
      }
      r *= 1 + COEFFS.frozenEffectR2.value * (ratio1(s.sku[k].frozen, mi.sc.frozenPeriodWeeks, a.inputs.sc.frozenPeriodWeeks) - 1);
      let now = base * (1 + COEFFS.slSimEffect.value * (r - 1));
      // nguyên liệu và năng lực dây chuyền: phần model web tính KHÁC so với chính nó ở bộ Round 2
      const cap = p?.capacityAdherence ?? ops.line.capacityAdherence, cap0 = ref.capacity[k] ?? cap;
      now *= Math.exp(COEFFS.slAdherenceLog.value * 100 * (cap0 - cap)); // lô về trễ hại theo tỷ lệ phần đang hụt: đệm dày thì hại ít
      now += matSlope * cap0 * ((ref.availability[k] ?? 1) - (p?.availability ?? 1)) + COEFFS.slPerAdherence.value * (cap0 - cap) + COEFFS.slExtraShort.value;
      now = Math.min(0.6, Math.max(0, now));
      if (half && now < base) now = (now + base) / 2;
      skuOld[k] = (skuOld[k] ?? 0) + w * (base + late0); skuW[k] = (skuW[k] ?? 0) + w;
      skuNew[k] = (skuNew[k] ?? 0) + w * (now + late);
      if (soldTo(inputs, c, k)) { miss += w * now; wOn += w; }
    });
    const short0 = 1 - g.orderLines, lateNow = half && late < late0 ? (late + late0) / 2 : late, short = Math.min(1, (wOn > 0 ? miss / wOn : 0) + lateNow), q = short0 > 1e-9 ? short / short0 : 1;
    // pieces, orders: đi theo dòng đơn, đúng tỷ lệ của chính khách ở Round 2
    customers[c] = { orderLines: 1 - short, pieces: 1 - Math.min(1, (1 - g.pieces) * q), orders: 1 - Math.min(1, (1 - g.orders) * q), late: lateNow };
  }
  const products: SlNeo['products'] = {};
  for (const k of Object.keys(a.products) as SkuKey[]) {
    const g = a.products[k], w = skuW[k] ?? 0, o = w > 0 ? skuOld[k]! / w : 0, n = w > 0 ? skuNew[k]! / w : 0, short0 = 1 - g.orderLines, q = o > 1e-9 ? n / o : 1;
    products[k] = { orderLines: 1 - Math.min(1, short0 * q), pieces: 1 - Math.min(1, (1 - g.pieces) * q) };
  }
  return { weight, customers, products };
}

/** Bảng SC: mức giao SKU theo cùng mốc (trộn theo `weight`), để tab Supply Chain khớp tab Sales. */
export function scWithNeo(sc: ScResults, neo: SlNeo | null, cons: SlNeo | null): ScResults {
  if (!neo) return sc;
  const mix = (x: number, n: SlNeo | null, y: number | undefined) => (n && y !== undefined ? x + n.weight * (y - x) : x);
  return {
    ...sc, products: sc.products.map((p) => {
      const pc = mix(p.slPiecesEst, neo, neo.products[p.sku]?.pieces), ol = p.sheet.slOrderLines.value === null ? null : mix(p.sheet.slOrderLines.value, neo, neo.products[p.sku]?.orderLines);
      return {
        ...p, slPiecesEst: pc, slPiecesEstCons: Math.min(pc, mix(p.slPiecesEstCons, cons, cons?.products[p.sku]?.pieces)), slOrderLinesEstCons: Math.min(ol ?? 1, mix(p.slOrderLinesEstCons, cons, cons?.products[p.sku]?.orderLines)),
        sheet: { ...p.sheet, slPieces: { ...p.sheet.slPieces, value: pc, basis: 'model' as const }, slOrderLines: { ...p.sheet.slOrderLines, value: ol, basis: 'model' as const } },
      };
    }),
  };
}
