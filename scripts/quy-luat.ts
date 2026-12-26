/**
 * QUY LUẬT QUA 6 VÒNG THẬT (24/12/2026) — vòng thử R0–R2 và vòng chính thức R0–R2. Mọi số đọc từ src/data (đã kiểm từng ô với Excel), không gõ tay.
 * Trả lời: mỗi vòng mắc gì, điều gì lặp lại, và hai ô quan trọng nhất của Round 3 (giờ chốt đơn, luật ưu tiên khách) có bằng chứng thật hay không.
 * Chạy: npx tsx scripts/quy-luat.ts   (gói cho AI khác: node quy-luat.mjs)
 */
import { pathToFileURL } from 'node:url';
import t0j from '../src/data/round0.json';
import t1j from '../src/data/round1.json';
import t2j from '../src/data/round2.json';
import hj from '../src/data/history.json';
import o0j from '../src/data/official/round0.json';
import o1j from '../src/data/official/round1_results.json';
import o2j from '../src/data/official/round2_results.json';
import type { ComponentKey, Round0Data } from '../src/data/types';
import { COEFFS } from '../src/model/assumptions';
import { purCiR3 } from '../src/model/ciLookup';
import { expectedLots } from '../src/model/ops';
import { listingTerms } from '../src/model/purchasing';

const t0 = t0j as any, t1 = t1j as any, t2 = t2j as any, h = hj as any, o0 = o0j as any, o1 = o1j as any, o2 = o2j as any;
export interface O { khach: string; ma: string; /** hụt dòng, hụt thùng (0–1) */ dong: number; thung: number; /** nhu cầu mỗi tuần (unit) */ cau: number }
export interface KhachVong { ten: string; chot: number; hua: number; /** mức giao theo dòng đơn */ giao: number; hopDong: number; thuongPhat: number }
export interface Vong { ten: string; game: 'thử' | 'chính thức'; so: number; roi: number; khach: KhachVong[]; o: O[]; uuTien: string[] | null; taiMay: number; datKeHoach: number; tangCa: number; tonTP: number; tonNL: number; khoTP: number; huy: number; dem: Record<string, [number, number]>; tran: { kho: string; pallet: number; lamTron: number; phi: number }[] }
const gio = (x: string) => Number(String(x).match(/\d+/)![0]);
export const SO_GIO = [0, 40, 80, 120, 144, 168], BAO_TRI: Record<string, number> = { 'A little': 1, Minimal: 1, Extensive: 3 };
/** P&L của một vòng: nhãn → số. */
export const pl = (rows: any[], k: string) => { const m = new Map<string, number>(); for (const r of rows) { const v = r[k] ?? r.value; if (typeof v === 'number' && !m.has(r.label)) m.set(r.label, v); } return (x: string) => m.get(x) ?? 0; };
const khoTP = (p: (x: string) => number) => p('Pallet locations finished goods warehouse') + p('Overflow finished goods warehouse') + p('Outbound permanent employees') + p('Outbound flexible manpower');
const ten = (x: string) => { const m = x.replace(/^Fressie\s+/i, '').replace(/\s*1 liter$/i, ' 1L').replace(/\s*PET$/i, ' PET'); return m.replace('Orange/C-power', 'C-power').replace('Orange/Mango', 'Mango'); };
const oThu = (r: number): O[] => h.tables['Customer - Product'].filter((x: any) => x.Round === r).map((x: any) => ({ khach: x.Customer, ma: ten(x.Product), dong: 1 - x['Service level (order lines)'], thung: 1 - x['Service level (pieces)'], cau: x['Demand per week (units)'] }));
const tran = (rm: any, fg: any, p: (x: string) => number) => [['nguyên liệu', rm, 'Overflow raw materials warehouse'], ...(fg ? [['thành phẩm', fg, 'Overflow finished goods warehouse']] : [])].map(([kho, w, l]: any) => ({ kho, pallet: w.overflow * w.usage, lamTron: 0.0005 * w.usage, phi: p(l) }));
const tai = (l: any, ca: number, bt: string) => (l.run + l.changeover + l.breakdown + (BAO_TRI[bt] ?? 0)) / SO_GIO[ca];

/** Một vòng chính thức đọc từ file kết quả (Round 1 trở đi). `quy-luat-r3.ts` dùng lại cho Round 3. */
export function vongKq(so: number, d: any): Vong {
  const p = pl(d.finance, `r${so}`), D = d.decisions.ops, tim = (re: RegExp) => D[Object.keys(D).find((k) => re.test(k))!];
  return { ten: `chính thức R${so}`, game: 'chính thức', so, roi: d.ranking.roi, uuTien: null, o: d.customerProducts.map((x: any) => ({ khach: x.customer, ma: x.sku, dong: 1 - x.slOrderLines, thung: 1 - x.slPieces, cau: x.demandPerWeek })),
    khach: Object.keys(d.customers).map((k) => { const c = d.decisions.sales[k] ?? {}; return { ten: k, chot: gio(c['Order deadline']), hua: c['Service level (%)'] / 100, giao: d.customers[k].slOrderLines, hopDong: d.customers[k].contracted, thuongPhat: d.customers[k].bonus }; }),
    taiMay: tai(d.line, Number(String(tim(/shifts/i)).match(/\d+/)![0]), tim(/Preventive maintenance/i)), datKeHoach: d.line.adherence, tangCa: p('Flexible manpower') + p('Outsourcing'), tonTP: Object.values<any>(d.products).reduce((s, x) => s + x.stockValue, 0), tonNL: Object.values<any>(d.components).reduce((s, x) => s + x.stockValue, 0),
    khoTP: khoTP(p), huy: p('Costs of scrap'), dem: Object.fromEntries(Object.entries<any>(d.decisions.sc.products).map(([k, x]) => [k, [x.safetyStockWeeks, x.productionIntervalDays]])), tran: tran(d.warehouses.rm, d.warehouses.fg, p) };
}
function docVong(): Vong[] {
  const out: Vong[] = [];
  const r0 = (d: any, game: Vong['game'], o: O[]): Vong => {
    const p = pl(d.finance.lines, 'value'), D = d.ops.decisions, L = d.ops.results.line;
    return { ten: `${game} R0`, game, so: 0, roi: d.finance.totals.roi, uuTien: null, o, khach: d.sales.contracts.map((c: any) => ({ ten: c.customer, chot: gio(c.orderDeadline), hua: c.serviceLevel, giao: d.sales.customerResults.find((x: any) => x.customer === c.customer).slOrderLines, hopDong: p(`Contracted sales – ${c.customer}`), thuongPhat: p(`Penalty service level – ${c.customer}`) })),
      taiMay: tai(L, D.shifts ?? D.line?.shifts, D.preventiveMaintenance ?? 'None'), datKeHoach: L.planAdherence, tangCa: p('Flexible manpower (bottling)') + p('Outsourcing (bottling)'), tonTP: d.supplyChain.productStock.reduce((s: number, x: any) => s + (x.stockValue ?? 0), 0), tonNL: d.supplyChain.componentStock.reduce((s: number, x: any) => s + (x.stockValue ?? 0), 0),
      khoTP: khoTP(p), huy: p('Costs of scrap'), dem: Object.fromEntries(d.supplyChain.products.map((x: any) => [x.sku, [x.safetyStockWeeks, x.productionIntervalDays]])), tran: tran(d.ops.results.rm, d.ops.results.fg, p) };
  };
  out.push(r0(t0, 'thử', oThu(0)));
  for (const [so, d] of [[1, t1], [2, t2]] as const) {
    const p = pl(d.finance.rows, `r${so}`), S = d.decisions.sales;
    out.push({ ten: `thử R${so}`, game: 'thử', so, roi: d.finance.roi, uuTien: /priority/i.test(S.shortageRule) ? S.customerPriority : null, o: oThu(so), khach: Object.entries<any>(S.customers).map(([k, c]) => ({ ten: k, chot: gio(c.orderDeadline), hua: c.serviceLevel, giao: d.customers[k].slOrderLines, hopDong: d.finance.contracted[k], thuongPhat: d.finance.penaltyBonus[k] })),
      taiMay: tai(d.line, d.decisions.ops.shifts, d.decisions.ops.preventiveMaintenance), datKeHoach: d.line.planAdherence, tangCa: p('Flexible manpower'), tonTP: Object.values<any>(d.products).reduce((s, x) => s + x.stockValue, 0), tonNL: Object.values<any>(d.components).reduce((s, x) => s + x.stockValue, 0),
      khoTP: khoTP(p), huy: p('Costs of scrap'), dem: Object.fromEntries(Object.entries<any>(d.decisions.sc.products).map(([k, x]) => [k, [x.safetyStockWeeks, x.productionIntervalDays]])), tran: tran(d.warehouse.rm, d.warehouse.fg, p) });
  }
  out.push(r0(o0, 'chính thức', o0.sales.customerProduct.map((x: any) => ({ khach: x.customer, ma: x.sku, dong: 1 - x.slOrderLines, thung: 1 - x.slPieces, cau: x.demandPerWeek }))));
  for (const [so, d] of [[1, o1], [2, o2]] as const) out.push(vongKq(so, d));
  return out;
}
export const VONG = docVong();
const V = (t: string) => VONG.find((v) => v.ten === t)!;
export const tb = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
export const sai = (a: number[]) => { const m = tb(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1) / a.length); };

/** QL1. Khách chốt đơn 20.00 so với hai khách còn lại, ở vòng chỉ có một khách chốt 20.00. */
export const khachChotMuon = () => VONG.filter((v) => v.khach.filter((k) => k.chot === 20).length === 1).map((v) => { const m = v.khach.find((k) => k.chot === 20)!, r = v.khach.filter((k) => k !== m); return { vong: v.ten, khach: m.ten, giao: m.giao, kemNhat: r.every((k) => k.giao > m.giao), kem: tb(r.map((k) => k.giao)) - m.giao }; });
/** QL2. Thí nghiệm vòng thử R1 → R2: một khách đổi giờ chốt, F&G giữ 20.00; cùng các mã PET (điểm mức giao dòng). */
export const doiGioChot = () => {
  const a = V('thử R1'), b = V('thử R2'), d = (k: string, m: string) => { const f = (v: Vong) => v.o.find((x) => x.khach === k && x.ma === m)!.dong; return -(f(b) - f(a)) * 100; };
  return ['LAND Market', "Dominick's"].map((k) => { const ma = a.o.filter((x) => x.khach === k && /PET/.test(x.ma)).map((x) => x.ma); return { khach: k, tu: a.khach.find((x) => x.ten === k)!.chot, den: b.khach.find((x) => x.ten === k)!.chot, diem: tb(ma.map((m) => d(k, m) - d('Food & Groceries', m))) }; });
};
/** QL3. Hồi quy 90 ô khách × mã × vòng, so trong cùng mã cùng vòng: điểm mức giao mất khi chốt 17.00 / 20.00 thay vì 12.00, và mỗi giờ. */
export function hoiQuyGioChot() {
  const nhom = VONG.flatMap((v) => [...new Set(v.o.map((x) => x.ma))].map((m) => v.o.filter((x) => x.ma === m).map((x) => ({ y: -x.dong * 100, h: v.khach.find((k) => k.ten === x.khach)!.chot }))));
  const giam = (f: (x: { y: number; h: number }) => number) => nhom.flatMap((g) => { const m = tb(g.map(f)); return g.map((x) => f(x) - m); });
  const y = giam((x) => x.y), a = giam((x) => +(x.h === 17)), b = giam((x) => +(x.h === 20)), c = giam((x) => x.h - 12), S = (p: number[], q: number[]) => p.reduce((s, x, i) => s + x * q[i], 0), n = y.length, bac = n - nhom.length;
  const det = S(a, a) * S(b, b) - S(a, b) ** 2, b17 = (S(b, b) * S(a, y) - S(a, b) * S(b, y)) / det, b20 = (S(a, a) * S(b, y) - S(a, b) * S(a, y)) / det, s2 = y.reduce((s, v, i) => s + (v - b17 * a[i] - b20 * b[i]) ** 2, 0) / (bac - 2);
  const g = S(c, y) / S(c, c), sg = Math.sqrt(y.reduce((s, v, i) => s + (v - g * c[i]) ** 2, 0) / (bac - 1) / S(c, c));
  return { n, chot17: [b17, Math.sqrt((s2 * S(b, b)) / det)], chot20: [b20, Math.sqrt((s2 * S(a, a)) / det)], moiGio: [g, sg] };
}
/** Giải hệ tuyến tính (khử Gauss). */
const giai = (A: number[][], b: number[]) => {
  const M = A.map((r, i) => [...r, b[i]]), n = b.length;
  for (let i = 0; i < n; i++) { let j = i; for (let k = i + 1; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[j][i])) j = k; [M[i], M[j]] = [M[j], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let l = i; l <= n; l++) M[k][l] -= f * M[i][l]; } }
  return M.map((r, i) => r[n] / r[i]);
};
/** QL3b. Như QL3 nhưng thêm phần mua của khách trong mã (khách to). Trả [hệ số, sai số] của chốt 17.00, chốt 20.00, và phần mua (0 → 100%). */
export function hoiQuyCoPhanMua(): [number, number][] {
  const nhom = VONG.flatMap((v) => [...new Set(v.o.map((x) => x.ma))].map((m) => { const o = v.o.filter((x) => x.ma === m), T = o.reduce((s, x) => s + x.cau, 0); return o.map((x) => { const h = v.khach.find((k) => k.ten === x.khach)!.chot; return [+(h === 17), +(h === 20), x.cau / T, -x.dong * 100]; }); }));
  const X = nhom.flatMap((g) => g.map((r) => r.map((x, j) => x - tb(g.map((q) => q[j]))))), A = [0, 1, 2].map((a) => [0, 1, 2].map((b) => X.reduce((s, r) => s + r[a] * r[b], 0)));
  const B = giai(A, [0, 1, 2].map((a) => X.reduce((s, r) => s + r[a] * r[3], 0))), s2 = X.reduce((s, r) => s + (r[3] - B[0] * r[0] - B[1] * r[1] - B[2] * r[2]) ** 2, 0) / (X.length - nhom.length - 3);
  return B.map((b, i) => [b, Math.sqrt(s2 * giai(A, [0, 1, 2].map((j) => +(j === i)))[i])]);
}
/** QL4. Dấu vết luật ưu tiên: tỷ lệ hụt dòng ÷ hụt thùng của R1, R2 so với R0, cùng ô (log). Ưu tiên → khách đầu được giao trọn dòng → tỷ lệ giảm. */
export function dauVetUuTien() {
  const r = (x: O) => Math.log(Math.max(x.dong, 5e-4) / Math.max(x.thung, 5e-4)), out: { nhom: string; uuTien: boolean; doi: number[] }[] = [];
  for (const game of ['thử', 'chính thức'] as const) { const g0 = V(`${game} R0`); for (const k of g0.khach) out.push({ nhom: `${game}: ${k.ten}`, uuTien: game === 'thử', doi: [1, 2].flatMap((n) => V(`${game} R${n}`).o.filter((x) => x.khach === k.ten).map((x) => r(x) - r(g0.o.find((y) => y.khach === x.khach && y.ma === x.ma)!))) }); }
  const lay = (re: RegExp) => out.filter((x) => re.test(x.nhom)).flatMap((x) => x.doi), A = lay(/Food|LAND/), B = lay(/SAVE|Super/);
  // hoán vị nhãn ưu tiên / chia đều (có hạt giống): bao nhiêu phần số lần xáo cho ra chênh lệch lớn bằng hoặc hơn số thật, hai phía
  const chenh = tb(A) - tb(B), all = [...A, ...B]; let h = 2024, hon = 0; const u = () => (h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296, N = 20000;
  for (let n = 0; n < N; n++) { for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } if (Math.abs(tb(all.slice(0, A.length)) - tb(all.slice(A.length))) >= Math.abs(chenh)) hon++; }
  return { nhom: out.map((x) => ({ ...x, tb: tb(x.doi), se: sai(x.doi) })), chenh, t: chenh / Math.hypot(sai(A), sai(B)), p: hon / N };
}
/** QL1b. Khách chốt 20.00 hụt dòng nhiều hơn khách chốt 17.00 bao nhiêu điểm, từng mã × 5 vòng có đúng một khách chốt 20.00. Gần như đứng yên khi mức thiếu hàng đổi 4 lần → là hàng TRỄ, không phải thiếu tồn. */
export const chenhGioChot = () => VONG.flatMap((v) => {
  const a = v.khach.filter((k) => k.chot === 20), b = v.khach.find((k) => k.chot === 17); if (a.length !== 1 || !b) return [];
  const hut = (k: string, m: string) => v.o.find((x) => x.khach === k && x.ma === m)!.dong * 100, ma = v.o.filter((x) => x.khach === a[0].ten).map((x) => x.ma), chenh = Object.fromEntries(ma.map((m) => [m, hut(a[0].ten, m) - hut(b.ten, m)]));
  return [{ vong: v.ten, hutTB: tb(ma.map((m) => hut(a[0].ten, m))), chenh, chenhTB: tb(Object.values(chenh)) }];
});
/** QL1c. "Khách to thì giao kém"? Ba mã PET vòng chính thức: Convi mua nhiều nhất, SAVE và Super bằng nhau. Tỷ trọng = phần của khách trong nhu cầu của mã. */
export const pet3Khach = () => VONG.filter((v) => v.game === 'chính thức').flatMap((v) => ['Orange PET', 'C-power PET', 'Mango PET'].map((ma) => {
  const r = v.o.filter((x) => x.ma === ma), T = r.reduce((s, x) => s + x.cau, 0); return { vong: v.ten, ma, khach: r.map((x) => ({ ten: x.khach, phan: x.cau / T, hut: x.dong * 100 })) };
}));
/** QL5. Số ngày game tính phí "mỗi pallet mỗi ngày", suy từ phí tràn kho €3 của 6 vòng × 2 kho (khoảng do làm tròn % tràn). */
export const ngayTinhPhi = () => VONG.flatMap((v) => v.tran.map((x) => ({ vong: v.ten, kho: x.kho, ngay: x.phi / 3 / x.pallet, tu: x.phi / 3 / (x.pallet + x.lamTron), den: x.phi / 3 / Math.max(1e-9, x.pallet - x.lamTron) })));
/** QL6. Tải dây chuyền (giờ cần ÷ giờ ca) và đạt kế hoạch. */
export const taiVaKeHoach = () => VONG.map((v) => ({ vong: v.ten, tai: v.taiMay, dat: v.datKeHoach })).sort((a, b) => b.tai - a.tai);
/** QL7. Round 1 → Round 2 chính thức: đổi đệm từng mã và hụt dòng (điểm). */
export const catDem = () => { const a = V('chính thức R1'), b = V('chính thức R2'); return Object.keys(a.dem).map((m) => ({ ma: m, tu: a.dem[m], den: b.dem[m], hutR1: (1 - o1.products[m].slOrderLines) * 100, hutR2: (1 - o2.products[m].slOrderLines) * 100 })); };
/** QL8. Vòng sau một vòng giao tốt: mức giao TB ba khách và tổng thưởng / phạt. */
export const lapLai = () => (['thử', 'chính thức'] as const).map((g) => ({ game: g, giao: [0, 1, 2].map((n) => tb(V(`${g} R${n}`).khach.map((k) => k.giao))), tien: [0, 1, 2].map((n) => V(`${g} R${n}`).khach.reduce((s, k) => s + k.thuongPhat, 0)) }));
/** Hàng bị loại có phải trả tiền không: lượng mua ÷ nhu cầu so với 1 ÷ (1 − tỷ lệ loại), và tiền mua ÷ (giá × lượng mua). Vòng chính thức, 5 nguyên liệu × 3 vòng. */
export const traTienHangLoai = (them: [string, any][] = []) => [
  ...o0.purchasing.results.map((r: any) => ({ vong: 'chính thức R0', nl: r.component as string, loai: r.rejection as number, mua: r.purchasedInRound / r.demandPerWeek / 26, tien: r.purchaseValue / (r.pricePaid * r.purchasedInRound) })),
  ...([['chính thức R1', o1], ['chính thức R2', o2], ...them] as [string, any][]).flatMap(([vong, d]) => Object.entries<any>(d.components).map(([nl, r]) => ({ vong, nl, loai: r.rejection as number, mua: r.amountPurchased / r.demandPerWeek / 26, tien: r.purchaseValue / (r.price * r.amountPurchased) }))),
].map((x) => ({ ...x, mongDoi: 1 / (1 - x.loai) }));
/** Tỷ lệ hàng loại theo quality, TB mọi vòng đã chơi (bảng web dùng, sinh từ file kết quả). */
export const loaiTheoQuality = () => Object.entries<any>(o0.rejectionByQuality).map(([nl, q]) => ({ nl, ...Object.fromEntries(['High', 'Middle', 'Poor'].map((x) => [x, q[x] ? { tb: q[x].avg as number, n: q[x].n as number } : null])) })) as { nl: string; High: { tb: number; n: number } | null; Middle: { tb: number; n: number } | null; Poor: { tb: number; n: number } | null }[];
/** Số mẻ trộn THẬT, rút từ tiền máy trộn (€135/giờ; mỗi mẻ 2 giờ, rửa 2 giờ mỗi lô), so hai cách đếm: chia đều rồi làm tròn lên | cỡ lô dao động như web dùng. */
export function meTron(them: [string, any, number][] = []) {
  const M = o0.ops.mixers.find((m: any) => m.inUse), pet = (d: any) => Object.fromEntries(d.products.map((p: any) => [p.key, p.litersPerUnit]));
  const nguon: [string, any, any, any, number][] = [['thử R0', t0, 0, t0.ops.results.mixer.avgLotL, 0], ['thử R1', t1, 1, t1.mixer.avgLotL, 0], ['thử R2', t2, 2, t2.mixer.avgLotL, 0], ['chính thức R0', o0, 0, o0.ops.results.mixer.avgLotL, 1], ['chính thức R1', o1, 1, o1.mixer.avgLot, 1], ['chính thức R2', o2, 2, o2.mixer.avgLot, 1], ...them.map(([v, x, n]) => [v, x, n, x.mixer.avgLot, 1] as [string, any, any, any, number])];
  return nguon.map(([vong, x, n, avgL, ct]) => {
    const sp: { k: string; nhuCau: number; lo: number; huy: number }[] = n === 0 ? x.supplyChain.productStock.map((y: any) => ({ k: y.sku, nhuCau: y.demandPerWeek, lo: y.batches, huy: y.obsolete })) : Object.entries<any>(x.products).map(([k, y]) => ({ k, nhuCau: y.demandPerWeek, lo: y.batches, huy: y.obsolete ?? y.obsoletes }));
    const rows = x.finance.lines ?? x.finance.rows ?? x.finance, tien = pl(rows, `r${n}`)('Mixer variable costs'), lit = pet(ct ? o0 : t0);
    const lo = sp.reduce((s, y) => s + y.lo, 0), that = (tien / M.costPerRunHour - lo * M.cleanHours) / M.mixHoursPerBatch, can = sp.reduce((s, y) => s + y.nhuCau * lit[y.k] * (1 + y.huy) * 26, 0), f = (that * avgL) / can;
    const dem = (cv: number) => sp.reduce((s, y) => s + y.lo * expectedLots((y.nhuCau * lit[y.k] * (1 + y.huy) * 26 * f) / y.lo, M.maxBatchL, cv), 0);
    return { vong, tien, that, deu: dem(0) / that - 1, daoDong: dem(COEFFS.mixerLotsVary.value) / that - 1 };
  });
}
/** Đường giá chung của nhà cung cấp: hạ reliability cam kết bao nhiêu điểm so với niêm yết thì contract index đổi bao nhiêu (điều khoản hợp đồng Round 2 của Squeeze). */
export const duongGia = () => {
  const d = o0 as Round0Data, i = d.slAnchorR2!.inputs.purchasing, c: ComponentKey = 'Orange', s = i.suppliers[c], g = d.purchasing.market.find((m) => m.component === c && m.supplier === s)!, ci = (r: number) => purCiR3(c, s, { ...i.terms[c], agreedReliability: r }, listingTerms(d, c, s), d)?.ci ?? null, moc = ci(g.agreedReliability)!;
  return [-0.12, -0.1, -0.08, -0.06, -0.05, -0.04, -0.03, -0.02, -0.01, 0, 0.01, 0.02, 0.03, 0.04, 0.05].filter((x) => g.agreedReliability + x < 0.995).map((x) => ({ lech: x, doi: (ci(Math.round((g.agreedReliability + x) * 100) / 100) ?? NaN) - moc }));
};

/**
 * Sau một tuần đơn cao, tuần thứ mấy xưởng mới bù hàng? Sản lượng về kho mỗi tuần = tồn cuối tuần − tồn đầu tuần + nhu cầu (đơn vị: tuần nhu cầu),
 * hồi quy theo nhu cầu của chính tuần đó và 8 tuần trước, 24 chuỗi mã × vòng (4 vòng có số từng ngày), mã nhiễu nhiều thì nhẹ cân.
 * p = tỷ lệ hoán vị tuần (có hạt giống) cho ra phần bù tuần 4–6 lớn bằng hoặc hơn số thật.
 */
export function treLich(hoanVi = 1500, them: any[] = []) {
  const K = 9, tuNgay = (x: any) => ({ ton: (k: string) => x.daily.slice(-130).map((y: any) => y.fgWeeks[k]) as number[], cau: (k: string) => x.weekly.weeks.slice(-26).map((y: any) => y.demand[k]) as number[] });
  const tuKq = (o: any) => ({ ton: (k: string) => o.dailyStockWeeks.products[k].slice(-130) as number[], cau: (k: string) => o.weeklyDemand[k].slice(-26) as number[] });
  const tb = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
  const chuoi = [tuNgay(t0), tuNgay(o0), tuKq(o1), tuKq(o2), ...them.map(tuKq)].flatMap((v) => o0.products.map((p: any) => {
    const cau = v.cau(p.key), m = tb(cau), d = cau.map((x) => x / m), ton = v.ton(p.key), cuoi = d.map((_, w) => ton[5 * w + 4]), sx = d.map((x, w) => (w ? cuoi[w] - cuoi[w - 1] + x : NaN)), m1 = tb(sx.slice(1));
    return { X: d.slice(K).map((_, i) => Array.from({ length: K }, (_, k) => d[i + K - k] - 1)), y: sx.slice(K).map((x) => x - m1) };
  })) as { X: number[][]; y: number[] }[];
  const fit = (w: number[], ys: number[][]) => {
    const A = Array.from({ length: K }, () => new Array(K).fill(0)), b = new Array(K).fill(0);
    chuoi.forEach((c, s) => c.X.forEach((x, i) => { for (let a = 0; a < K; a++) { b[a] += w[s] * x[a] * ys[s][i]; for (let e = 0; e < K; e++) A[a][e] += w[s] * x[a] * x[e]; } }));
    return giai(A, b);
  };
  const y0 = chuoi.map((c) => c.y); let w = y0.map((y) => 1 / tb(y.map((x) => x * x))), bu = fit(w, y0);
  for (let l = 0; l < 5; l++) { w = chuoi.map((c) => 1 / tb(c.X.map((x, i) => (c.y[i] - x.reduce((s, z, k) => s + z * bu[k], 0)) ** 2))); bu = fit(w, y0); }
  const tong = (b: number[], a: number, z: number) => b.slice(a, z + 1).reduce((s, x) => s + x, 0), that = tong(bu, 4, 6);
  let h = 12345, hon = 0; const u = () => (h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296, xao = (a: number[]) => { const z = [...a]; for (let i = z.length - 1; i > 0; i--) { const j = Math.floor(u() * (i + 1)); [z[i], z[j]] = [z[j], z[i]]; } return z; };
  for (let i = 0; i < hoanVi; i++) if (tong(fit(w, y0.map(xao)), 4, 6) >= that) hon++;
  return { bu, tuan1den3: tong(bu, 1, 3), tuan4den6: that, p: hon / hoanVi, chuoi: chuoi.length };
}

/** Forecast đã nộp so với nhu cầu thật, chính thức R1 và R2: cột Bias của game, và tự tính lại từ forecast ÷ nhu cầu − 1 (R2 có đủ hai số). */
export const lechForecast = () => o0.products.map((p: any) => { const f = o2.forecast[p.key]; return { ma: p.key as string, r1: o1.products[p.key].bias as number, r2: o2.products[p.key].bias as number, nhap: f.pct as number, tinhLai: f.forecast / f.actualDemand - 1 as number, tang: f.actualDemand / f.weeklyDemand - 1 as number }; }) as { ma: string; r1: number; r2: number; nhap: number; tinhLai: number; tang: number }[];

/**
 * QL14. Đạt kế hoạch sản xuất = trần × (1 − (làm thêm giờ + thuê ngoài) ÷ giờ ca) × sẵn hàng nguyên liệu của mã.
 * 42 ô = 6 mã × 7 vòng: vòng thử R−2, R0, R1, R2 (bảng lịch sử; R−1 trùng y hệt R0 nên bỏ) và chính thức R0–R2. `tran` = trần suy ngược của từng vòng.
 */
export function luatDatKeHoach(tran = 0.95, them: [string, any][] = []) {
  const nl = (x: string) => (/pack/i.test(x) ? 'Pack' : /pet/i.test(x) ? 'PET' : /orange/i.test(x) ? 'Orange' : /mango/i.test(x) ? 'Mango' : 'Vitamin C');
  const v: { vong: string; ca: number; them: number; dat: Record<string, number>; san: Record<string, number> }[] = [];
  for (const r of [-2, 0, 1, 2]) {
    const T = (b: string) => h.tables[b].filter((x: any) => x.Round === r), l = T('Bottling line')[0], ca = r > 0 ? [0, t1, t2][r] : t0;
    v.push({ vong: `thử R${r}`, ca: SO_GIO[r > 0 ? (ca as any).decisions.ops.shifts : t0.ops.decisions.shifts], them: l['Overtime per week (hours)'] + l['Outsourced (hours)'],
      dat: Object.fromEntries(T('Product').map((x: any) => [ten(x.Product), x['Production plan adherence (%)']])), san: Object.fromEntries(T('Component').map((x: any) => [nl(x.Component), x['Component availability (%)']])) });
  }
  const L = o0.ops.results.line, S = o0.supplyChain;
  v.push({ vong: 'chính thức R0', ca: SO_GIO[o0.ops.decisions.shifts], them: L.overtime + (L.outsourcedH ?? 0), dat: Object.fromEntries(S.productStock.map((x: any) => [x.sku, x.planAdherence])), san: Object.fromEntries(S.componentStock.map((x: any) => [x.component, x.availability])) });
  for (const [n, o] of [['R1', o1], ['R2', o2], ...them] as [string, any][]) {
    const D = o.decisions.ops, ca = Number(String(D[Object.keys(D).find((k) => /shifts/i.test(k))!]).match(/\d+/)![0]);
    v.push({ vong: `chính thức ${n}`, ca: SO_GIO[ca], them: o.line.overtime + o.line.outsourcedHours, dat: Object.fromEntries(Object.entries<any>(o.products).map(([k, x]) => [k, x.adherence])), san: Object.fromEntries(Object.entries<any>(o.components).map(([k, x]) => [k, x.availability])) });
  }
  const o = v.flatMap((x) => (x.vong.startsWith('thử') ? t0 : o0).products.map((p: any) => { const san = Object.entries<number>(p.bom).filter(([, q]) => q > 0).reduce((s, [c]) => s * x.san[c], 1); return { vong: x.vong, ma: p.key as string, that: x.dat[p.key], san, doan: tran * (1 - x.them / x.ca) * san, them: x.them / x.ca, ca: x.ca }; }));
  return { o, saiSo: Math.sqrt(tb(o.map((x) => (x.that - x.doan) ** 2))), saiTb: tb(o.map((x) => Math.abs(x.that - x.doan))), saiMax: Math.max(...o.map((x) => Math.abs(x.that - x.doan))), tran: v.map((x) => ({ vong: x.vong, lamThem: x.them / x.ca, tran: tb(o.filter((y) => y.vong === x.vong).map((y) => y.that / y.san)) / (1 - x.them / x.ca) })) };
}
/** QL15. Round 1 và Round 2 chính thức chạy 4 ca; từ TIỀN làm thêm giờ và thuê ngoài thật suy ra tải tuần dao động bao nhiêu, rồi tính nếu chỉ 3 ca thì phải làm thêm mấy giờ. Phân phối chuẩn [suy luận]. */
export function neuBaCa() {
  const phi = (z: number) => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI), Phi = (z: number) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), p = phi(z) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
  const vuot = (m: number, s: number, c: number) => (m - c) * Phi((m - c) / s) + s * phi((m - c) / s), gia = (nguoi: number) => nguoi * 42 * 26 * 1.3;
  return ([['R1', o1, 5], ['R2', o2, 4]] as const).map(([n, o, nguoi]) => {
    const p = pl(o.finance, n.toLowerCase()), can = o.line.run + o.line.changeover + o.line.breakdown, them = p('Flexible manpower') / gia(nguoi) + p('Outsourcing') / (2 * gia(nguoi));
    let a = 1, b = 80; for (let i = 0; i < 60; i++) { const c = (a + b) / 2; if (vuot(can, c, 144) < them) a = c; else b = c; }
    const ba = vuot(can, a, 120);
    return { vong: n, can, them4: them, lech: a / can, them3: ba, dat3: 0.95 * (1 - ba / 120), dat4: 0.95 * (1 - them / 144), luong: nguoi * 20000, tienThem: (ba - them) * gia(nguoi) };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const p1 = (x: number) => (x * 100).toFixed(1), eur = (x: number) => Math.round(x).toLocaleString('vi-VN'), sg = (x: number, n = 2) => `${x >= 0 ? '+' : ''}${x.toFixed(n)}`, hang = (t: string, f: (v: Vong) => string) => console.log(`| ${t} | ${VONG.map(f).join(' | ')} |`);
  console.log(`## Sáu vòng cạnh nhau [game]\n\n| | ${VONG.map((v) => v.ten).join(' | ')} |\n|---|${VONG.map(() => '---:').join('|')}|`);
  hang('ROI %', (v) => (v.roi * 100).toFixed(2)); hang('Giao dòng % (từng khách)', (v) => v.khach.map((k) => p1(k.giao)).join(' / ')); hang('Đã hứa %', (v) => v.khach.map((k) => (k.hua * 100).toFixed(0)).join(' / ')); hang('Chốt đơn', (v) => v.khach.map((k) => k.chot).join(' / '));
  hang('Thưởng (+) / phạt (−) €', (v) => eur(v.khach.reduce((s, k) => s + k.thuongPhat, 0))); hang('Tải dây chuyền %', (v) => p1(v.taiMay)); hang('Đạt kế hoạch %', (v) => p1(v.datKeHoach)); hang('Tăng ca + thuê đóng chai €', (v) => eur(v.tangCa));
  hang('Tồn thành phẩm €', (v) => eur(v.tonTP)); hang('Tồn nguyên liệu €', (v) => eur(v.tonNL)); hang('Kho thành phẩm €', (v) => eur(v.khoTP)); hang('Hủy hàng €', (v) => eur(v.huy)); hang('Luật chia hàng', (v) => (v.uuTien ? 'ưu tiên' : 'chia đều'));
  console.log(`\nThứ tự khách: vòng thử = ${V('thử R0').khach.map((k) => k.ten).join(' / ')}; chính thức = ${V('chính thức R0').khach.map((k) => k.ten).join(' / ')}.`);
  console.log('\n## QL1. Khách chốt 20.00 luôn bị giao kém nhất'); for (const x of khachChotMuon()) console.log(`- ${x.vong}: ${x.khach} giao ${p1(x.giao)}%, kém hai khách kia ${(x.kem * 100).toFixed(1)} điểm${x.kemNhat ? '' : ' (KHÔNG kém nhất)'}`);
  console.log('\n## QL1b. Khách chốt 20.00 hụt nhiều hơn khách chốt 17.00 (điểm), từng mã'); for (const x of chenhGioChot()) console.log(`- ${x.vong}: hụt TB ${x.hutTB.toFixed(1)}% · chênh ${Object.entries(x.chenh).map(([m, y]) => `${m} ${sg(y, 1)}`).join(' · ')} · TB ${sg(x.chenhTB)}`);
  console.log('\n## QL1c. Không phải vì khách to: ba mã PET vòng chính thức, phần mua và hụt dòng từng khách'); for (const x of pet3Khach()) console.log(`- ${x.vong}, ${x.ma}: ${x.khach.map((k) => `${k.ten} mua ${(k.phan * 100).toFixed(0)}%, hụt ${k.hut.toFixed(1)}%`).join(' · ')}`);
  console.log('\n## QL2. Đổi giờ chốt đơn, vòng thử R1 → R2 (so với F&G giữ 20.00, cùng các mã PET)'); for (const x of doiGioChot()) console.log(`- ${x.khach}: ${x.tu}.00 → ${x.den}.00, mức giao ${sg(x.diem)} điểm`);
  const q = hoiQuyGioChot(); console.log(`\n## QL3. Hồi quy ${q.n} ô khách × mã × vòng (so trong cùng mã, cùng vòng)\n- 17.00 so 12.00: ${sg(q.chot17[0])} ± ${q.chot17[1].toFixed(2)} điểm\n- 20.00 so 12.00: ${sg(q.chot20[0])} ± ${q.chot20[1].toFixed(2)} điểm\n- Mỗi giờ muộn: ${sg(q.moiGio[0])} ± ${q.moiGio[1].toFixed(2)} điểm`);
  const qm = hoiQuyCoPhanMua(); console.log(`\n## QL3b. Như trên, thêm phần mua của khách trong mã\n- 17.00: ${sg(qm[0][0])} ± ${qm[0][1].toFixed(2)} · 20.00: ${sg(qm[1][0])} ± ${qm[1][1].toFixed(2)} · mua thêm 10% của mã: ${sg(qm[2][0] / 10)} ± ${(qm[2][1] / 10).toFixed(2)} điểm`);
  const u = dauVetUuTien(); console.log('\n## QL4. Dấu vết luật ưu tiên khách: tỷ lệ hụt dòng ÷ hụt thùng so với R0'); for (const x of u.nhom) console.log(`- ${x.nhom} (${x.uuTien ? 'ưu tiên' : 'chia đều'}): × ${Math.exp(x.tb).toFixed(2)} (log ${sg(x.tb, 3)} ± ${x.se.toFixed(3)}, ${x.doi.length} ô)`); console.log(`- Hai khách lớn, ưu tiên so chia đều: ${sg(u.chenh, 3)}, t = ${u.t.toFixed(2)}, hoán vị p = ${u.p.toFixed(3)}`);
  console.log('\n## QL5. Game tính phí pallet theo bao nhiêu ngày'); for (const x of ngayTinhPhi()) console.log(`- ${x.vong}, kho ${x.kho}: ${x.ngay.toFixed(0)} ngày (làm tròn: ${x.tu.toFixed(0)}–${x.den.toFixed(0)})`);
  console.log('\n## QL6. Tải dây chuyền → đạt kế hoạch'); for (const x of taiVaKeHoach()) console.log(`- ${x.vong}: tải ${p1(x.tai)}% → đạt ${p1(x.dat)}%`);
  console.log('\n## QL7. Đổi đệm chính thức R1 → R2 (tuần / ngày) và hụt dòng'); for (const x of catDem()) console.log(`- ${x.ma}: ${x.tu.join('/')} → ${x.den.join('/')}; hụt ${x.hutR1.toFixed(1)}% → ${x.hutR2.toFixed(1)}%`);
  console.log('\n## QL8. Sau một vòng giao tốt là một vòng tụt'); for (const x of lapLai()) console.log(`- ${x.game}: giao TB ${x.giao.map(p1).join(' → ')}%; thưởng/phạt ${x.tien.map(eur).join(' → ')} €`);
  const tt = traTienHangLoai(); console.log(`\n## QL9. Hàng bị loại vẫn phải trả tiền: ${tt.filter((x) => Math.abs(x.mua / x.mongDoi - 1) < 0.005 && Math.abs(x.tien - 1) < 0.005).length}/${tt.length} dòng khớp`); for (const x of tt) console.log(`- ${x.vong}, ${x.nl}: loại ${p1(x.loai)}% → mua ${x.mua.toFixed(3)} lần nhu cầu (1 ÷ (1 − loại) = ${x.mongDoi.toFixed(3)})`);
  console.log('\nTỷ lệ loại theo quality (TB các vòng, trong ngoặc = số vòng):'); for (const x of loaiTheoQuality()) console.log(`- ${x.nl}: ${(['High', 'Middle', 'Poor'] as const).filter((q) => x[q]).map((q) => `${q} ${p1(x[q]!.tb)}% (${x[q]!.n})`).join(' · ')}`);
  console.log('\n## QL10. Số mẻ trộn: cỡ lô dao động, không chia đều'); for (const x of meTron()) console.log(`- ${x.vong}: tiền trộn ${eur(x.tien)} → ${x.that.toFixed(0)} mẻ thật; chia đều lệch ${sg(x.deu * 100)}%, cỡ lô dao động 15% lệch ${sg(x.daoDong * 100)}%`);
  console.log('\n## QL11. Giá nhà cung cấp theo reliability cam kết (chung cho cả 22 nhà, so với mức niêm yết)'); console.log(duongGia().map((x) => `${sg(x.lech * 100, 0)} điểm: ${sg(x.doi, 4)}`).join(' · '));
  const tl = treLich(); console.log(`\n## QL12. Sau một tuần đơn cao, tuần thứ mấy xưởng mới bù (${tl.chuoi} chuỗi mã × vòng, frozen period 3 tuần)\n${tl.bu.map((x, k) => `tuần ${k}: ${sg(x)}`).join(' · ')}\n- Cộng tuần 1–3: ${sg(tl.tuan1den3)} phần · tuần 4–6: ${sg(tl.tuan4den6)} phần (hoán vị p = ${tl.p.toFixed(3)})`);
  console.log('\n## QL13. Forecast lệch một chiều: chính thức R1 gần 0, R2 thiếu ở cả 6 mã'); for (const x of lechForecast()) console.log(`- ${x.ma}: bias R1 ${sg(x.r1 * 100, 1)}% → R2 ${sg(x.r2 * 100, 1)}% (nhập ${sg(x.nhap * 100, 0)}%, nhu cầu thật ${sg(x.tang * 100, 1)}%)`);
  const lk = luatDatKeHoach(); console.log(`\n## QL14. Đạt kế hoạch = 95% × (1 − giờ làm thêm ÷ giờ ca) × sẵn hàng nguyên liệu: ${lk.o.length} ô, sai số trung bình ${(lk.saiTb * 100).toFixed(2)} điểm, lớn nhất ${(lk.saiMax * 100).toFixed(2)} (căn trung bình bình phương ${(lk.saiSo * 100).toFixed(2)})`); for (const x of lk.tran) { const y = lk.o.filter((z) => z.vong === x.vong); console.log(`- ${x.vong}: làm thêm + thuê ${p1(x.lamThem)}% giờ ca, trần suy ngược ${p1(x.tran)}% · ${y.map((z) => `${z.ma} ${p1(z.that)}|${p1(z.doan)}`).join(' · ')}`); }
  console.log('\n## QL15. Nếu chỉ chạy 3 ca với đúng tải thật của vòng đó [suy luận]'); for (const x of neuBaCa()) console.log(`- ${x.vong}: cần ${x.can.toFixed(1)} giờ/tuần; 4 ca làm thêm ${x.them4.toFixed(2)} giờ (tải dao động ${p1(x.lech)}%) → 3 ca làm thêm ${x.them3.toFixed(1)} giờ, đạt kế hoạch ${p1(x.dat4)} → ${p1(x.dat3)}%; bớt lương €${eur(x.luong)}, thêm tiền làm thêm €${eur(x.tienThem)}`);
}
