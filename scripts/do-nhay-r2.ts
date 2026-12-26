/**
 * BẢNG ĐỘ NHẠY MỨC GIAO QUANH BỘ ROUND 2 (24/12/2026) → src/data/official/do_nhay_r2.json, dùng bởi src/model/neoR2.ts.
 * Mỗi số = hụt dòng đơn của mô phỏng từng ngày (scripts/mo-phong-ngay.ts, TB 10 mô hình) CHIA cho hụt của chính bộ Round 2.
 * Mọi số ở đây là ƯỚC LƯỢNG (không phải số game). Model nhân tỷ lệ này vào số hụt THẬT của Round 2 từng khách × mã.
 * KHÔNG có bảng khuyến mãi: mô phỏng ra "bỏ khuyến mãi thì hụt nhiều hơn", trái luật game và chưa vòng nào kiểm được → coi như thiếu dữ liệu.
 * Có hạt giống ngẫu nhiên cố định: chạy lại ra đúng file cũ (tests/neo-r2.test.ts kiểm vài ô). Chạy: npx tsx scripts/do-nhay-r2.ts (~1 phút, 4 tiến trình)
 */
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import off from '../src/data/official/round0.json';
import r2q from '../src/data/official/round2_results.json';
import r3j from '../src/data/official/round3.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { OfficialR3Data } from '../src/data/officialR3Types';
import { customerSkuLineWeights, SKUS } from '../src/model/sales';
import { MO_HINH, moPhong, type Khach, type KichBan } from './mo-phong-ngay';

const d = off as unknown as Round0Data, q = r2q as unknown as OfficialR1Results, r3 = r3j as unknown as OfficialR3Data;
const CUST = r3.sales.contracts.map((k) => k.customer), dong = customerSkuLineWeights(d);
export const LUOI_SS = [1, 1.4, 1.8, 2.1, 2.5, 3, 3.5, 4.2];
export const LUOI_NGAY: Record<SkuKey, number[]> = { 'Orange 1L': [2, 3, 4, 5, 7, 10], 'C-power 1L': [4, 6, 8, 10, 14], 'Mango 1L': [5, 7, 8, 9, 10, 12, 14, 18], 'Orange PET': [3, 4, 6, 8, 10], 'C-power PET': [7, 8, 9, 10, 12, 15, 20], 'Mango PET': [5, 7, 8, 10, 12, 14, 18] };
export const LUOI_SHELF = [0.62, 0.65, 0.68, 0.7, 0.74, 0.76, 0.8, 0.83, 0.85];
/** MỘT khách hứa hạn dùng cao hơn, khách khác giữ 72% (25/12). Bảng ghi phần hụt RIÊNG của khách đó sau khi đã tính mức trung bình theo lượng bán. */
export const LUOI_RIENG = [0.74, 0.77, 0.8, 0.83, 0.85];
/** Hạn dùng hại hay lợi nhiều ít là tùy hàng nằm kho bao lâu (đệm + chu kỳ): đo lại bảng hạn dùng ở 4 mức đệm × 3 chu kỳ (25/12). */
export const HAN_SS = [1.4, 2.1, 3, 4.2], HAN_MUC = [0.62, 0.68, 0.72, 0.76, 0.8, 0.85];
/** Phần hụt THÊM của khách đòi tươi nhất (26/12), đo ở cùng lưới đệm × chu kỳ, cho khách trả nhiều nhất cho hàng tươi. Đơn vị: số lần mức hụt của chính khách đó ở bộ Round 2. Hai khách kia giữ 72%. */
export const KHACH_TUOI = ['Super'], RIENG_MUC = [0.76, 0.8, 0.83, 0.85];
export const hanNgay = (s: SkuKey): number[] => { const v = LUOI_NGAY[s]; return [v[0], v[Math.floor(v.length / 2)], v[v.length - 1]]; };
/** Frozen period (tuần) khác 3. Đo khi mọi khách đã báo khuyến mãi sớm nhất (Long): chỉ còn phần phản ứng với nhu cầu thường, không đếm trùng với bảng horizon. */
export const LUOI_FROZEN = [1, 2, 4, 5, 6];
/** Số lần chơi 26 tuần cho mỗi mô hình. */
export const LAN = 200;
export interface Doi { ss?: number; ngay?: number; uuTien?: string[]; horizon?: Record<string, string>; shelf?: number; /** hạn dùng hứa riêng từng khách */ shelfRieng?: Record<string, number>; frozen?: number }
/** Kịch bản mô phỏng của một SKU; mọi ô không nêu = bộ Round 2. */
export function kichBan(sku: SkuKey, o: Doi = {}): KichBan {
  const rows = q.customerProducts.filter((x) => x.sku === sku && x.demandPerWeek > 0), tong = rows.reduce((s, x) => s + x.demandPerWeek, 0), dec = q.decisions.sc.products[sku];
  const khach: Khach[] = rows.map((x) => {
    const k = r3.sales.contracts.find((c) => c.customer === x.customer)!;
    return { ten: x.customer, mu: x.demandPerWeek / tong, dong: dong[x.customer][sku], promo: k.promotionalPressure, horizon: o.horizon?.[x.customer] ?? k.promotionHorizon, shelf: o.shelfRieng?.[x.customer] ?? o.shelf ?? k.shelfLife, uuTien: o.uuTien ? o.uuTien.indexOf(x.customer) : 0 };
  });
  const lit = d.products.find((p) => p.key === sku)!.litersPerUnit, may = d.ops.mixers.find((m) => m.name === q.mixer.name)!;
  return { khach, ss: o.ss ?? dec.safetyStockWeeks, ngay: o.ngay ?? dec.productionIntervalDays, frozen: o.frozen ?? q.decisions.sc.frozenPeriodWeeks, datKeHoach: q.products[sku].adherence, meToiThieu: may.minBatchL / (tong * lit), meToiDa: may.maxBatchL / (tong * lit), uuTien: !!o.uuTien };
}
/** Hụt dòng (0–1) theo khách của một SKU, TB 10 mô hình. */
export function hut(sku: SkuKey, o: Doi = {}, lan = LAN): Record<string, number> {
  const kb = kichBan(sku, o), out: Record<string, number> = Object.fromEntries(kb.khach.map((x) => [x.ten, 0]));
  for (const m of MO_HINH) { const r = moPhong(kb, m.p, m.don, lan); for (const c of Object.keys(out)) out[c] += r.hutDong[c] / MO_HINH.length; }
  return out;
}
const r4 = (x: number) => Math.round(x * 1e4) / 1e4;
/** Gộp các khách của SKU theo số dòng đơn. */
export const gop = (sku: SkuKey, h: Record<string, number>) => { const cs = Object.keys(h), w = cs.reduce((s, c) => s + dong[c][sku], 0); return cs.reduce((s, c) => s + dong[c][sku] * h[c], 0) / w; };
/** Nội suy theo log trên bảng hạn dùng chung (mức Round 2 = 1), như src/model/neoR2.ts. */
export function tyLeHan(bang: Record<string, number>, x: number, x0: number): number {
  const t: Record<string, number> = { ...bang, [String(x0)]: 1 }, xs = Object.keys(t).map(Number).sort((a, b) => a - b), i = Math.min(xs.length - 2, Math.max(0, xs.findIndex((v) => x <= v) - 1));
  const u = Math.min(1, Math.max(0, (x - xs[i]) / (xs[i + 1] - xs[i]))); return Math.exp((1 - u) * Math.log(t[String(xs[i])]) + u * Math.log(t[String(xs[i + 1])]));
}
const hoanVi = (a: string[]): string[][] => (a.length < 2 ? [a] : a.flatMap((x, i) => hoanVi([...a.slice(0, i), ...a.slice(i + 1)]).map((y) => [x, ...y])));

/** Bảng của một SKU (chạy riêng từng tiến trình cho nhanh). */
export function bangSku(s: SkuKey, lan = LAN) {
  const g0 = hut(s, {}, lan), b = gop(s, g0), tl = (o: Doi) => r4(gop(s, hut(s, o, lan)) / b), mua = Object.keys(g0);
  const theoKhach = (muc: string[], cur: (c: string) => string, doi: (c: string, z: string) => Doi) => Object.fromEntries(mua.map((c) => [c, Object.fromEntries(muc.filter((z) => z !== cur(c)).map((z) => [z, tl(doi(c, z))]))]));
  const hd = (c: string) => r3.sales.contracts.find((x) => x.customer === c)!, long = Object.fromEntries(mua.map((c) => [c, 'Long'])), bLong = gop(s, hut(s, { horizon: long }, lan));
  const shelf = Object.fromEntries(LUOI_SHELF.map((z) => [String(z), tl({ shelf: z })])), kb0 = kichBan(s), phan = (c: string) => kb0.khach.find((x) => x.ten === c)!.mu, han0 = hd(mua[0]).shelfLife;
  if (mua.some((c) => hd(c).shelfLife !== han0)) throw new Error('bảng shelfOwn cần ba khách hứa bằng nhau ở bộ mốc');
  const theoHan = HAN_SS.map((ss) => hanNgay(s).map((ngay) => { const h = hut(s, { ss, ngay }, lan), g = gop(s, h); return { h, r: HAN_MUC.map((z) => (z === han0 ? 1 : r4(gop(s, hut(s, { ss, ngay, shelf: z }, lan)) / g))) }; }));
  const riengTheo = (c: string) => HAN_SS.map((ss, a) => hanNgay(s).map((ngay, b) => RIENG_MUC.map((z) => r4(Math.max(0, hut(s, { ss, ngay, shelfRieng: { [c]: z } }, lan)[c] - theoHan[a][b].h[c]) / g0[c]))));
  const rieng = (c: string, z: number) => r4(hut(s, { shelfRieng: { [c]: z } }, lan)[c] / g0[c] / tyLeHan(shelf, han0 + phan(c) * (z - han0), han0));
  return {
    base: r4(b), interval: LUOI_NGAY[s], grid: LUOI_SS.map((ss) => LUOI_NGAY[s].map((ngay) => tl({ ss, ngay }))),
    priority: Object.fromEntries(hoanVi(CUST).map((v) => { const h = hut(s, { uuTien: v }, lan); return [v.join('>'), Object.fromEntries(mua.map((c) => [c, r4(h[c] / g0[c])]))]; })),
    horizon: theoKhach(['Short', 'Middle', 'Long'], (c) => hd(c).promotionHorizon, (c, z) => ({ horizon: { [c]: z } })),
    shelf, shelfOwn: Object.fromEntries(mua.map((c) => [c, Object.fromEntries(LUOI_RIENG.map((z) => [String(z), rieng(c, z)]))])),
    shelfBy: { ss: HAN_SS, interval: hanNgay(s), level: HAN_MUC, ratio: theoHan.map((x) => x.map((y) => y.r)) },
    shelfOwnBy: { ss: HAN_SS, interval: hanNgay(s), level: RIENG_MUC, them: Object.fromEntries(mua.filter((c) => KHACH_TUOI.includes(c)).map((c) => [c, riengTheo(c)])) },
    frozen: Object.fromEntries(LUOI_FROZEN.map((z) => [String(z), r4(gop(s, hut(s, { horizon: long, frozen: z }, lan)) / bLong)])),
  };
}

if (/do-nhay-r2/.test(process.argv[1] ?? '')) {
  const mot = process.argv[2] as SkuKey | undefined;
  if (mot) process.stdout.write(JSON.stringify(bangSku(mot)));
  else {
    const t0 = Date.now(), sku: Record<string, unknown> = {}, hang = [...SKUS];
    const tho = async () => {
      for (let s = hang.shift(); s; s = hang.shift()) {
        const { stdout } = await promisify(execFile)(process.execPath, [...process.execArgv, process.argv[1], s], { maxBuffer: 1e8 });
        sku[s] = JSON.parse(stdout); console.log(`${s} xong · ${((Date.now() - t0) / 1000).toFixed(0)} giây`);
      }
    };
    await Promise.all([tho(), tho(), tho(), tho()]);
    const out = { note: 'ƯỚC LƯỢNG, không phải số game: tỷ lệ hụt dòng đơn so với bộ Round 2, mô phỏng từng ngày (scripts/do-nhay-r2.ts, TB 10 mô hình). Không sửa tay.', runs: LAN, ss: LUOI_SS, sku: Object.fromEntries(SKUS.map((s) => [s, sku[s]])) };
    writeFileSync('src/data/official/do_nhay_r2.json', JSON.stringify(out, null, 1).replace(/\n\s+(-?\d)/g, ' $1').replace(/(\d)\n\s+\]/g, '$1 ]') + '\n');
    console.log(`✔ do_nhay_r2.json — ${((Date.now() - t0) / 1000).toFixed(0)} giây`);
  }
}
