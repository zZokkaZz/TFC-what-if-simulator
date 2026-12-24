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

const t0 = t0j as any, t1 = t1j as any, t2 = t2j as any, h = hj as any, o0 = o0j as any, o1 = o1j as any, o2 = o2j as any;
export interface O { khach: string; ma: string; /** hụt dòng, hụt thùng (0–1) */ dong: number; thung: number }
export interface KhachVong { ten: string; chot: number; hua: number; /** mức giao theo dòng đơn */ giao: number; hopDong: number; thuongPhat: number }
export interface Vong { ten: string; game: 'thử' | 'chính thức'; so: number; roi: number; khach: KhachVong[]; o: O[]; uuTien: string[] | null; taiMay: number; datKeHoach: number; tangCa: number; tonTP: number; tonNL: number; khoTP: number; huy: number; dem: Record<string, [number, number]>; tran: { kho: string; pallet: number; lamTron: number; phi: number }[] }
const gio = (x: string) => Number(String(x).match(/\d+/)![0]);
const SO_GIO = [0, 40, 80, 120, 144, 168], BAO_TRI: Record<string, number> = { 'A little': 1, Minimal: 1, Extensive: 3 };
/** P&L của một vòng: nhãn → số. */
const pl = (rows: any[], k: string) => { const m = new Map<string, number>(); for (const r of rows) { const v = r[k] ?? r.value; if (typeof v === 'number' && !m.has(r.label)) m.set(r.label, v); } return (x: string) => m.get(x) ?? 0; };
const khoTP = (p: (x: string) => number) => p('Pallet locations finished goods warehouse') + p('Overflow finished goods warehouse') + p('Outbound permanent employees') + p('Outbound flexible manpower');
const ten = (x: string) => { const m = x.replace(/^Fressie\s+/i, '').replace(/\s*1 liter$/i, ' 1L').replace(/\s*PET$/i, ' PET'); return m.replace('Orange/C-power', 'C-power').replace('Orange/Mango', 'Mango'); };
const oThu = (r: number): O[] => h.tables['Customer - Product'].filter((x: any) => x.Round === r).map((x: any) => ({ khach: x.Customer, ma: ten(x.Product), dong: 1 - x['Service level (order lines)'], thung: 1 - x['Service level (pieces)'] }));
const tran = (rm: any, fg: any, p: (x: string) => number) => [['nguyên liệu', rm, 'Overflow raw materials warehouse'], ['thành phẩm', fg, 'Overflow finished goods warehouse']].map(([kho, w, l]: any) => ({ kho, pallet: w.overflow * w.usage, lamTron: 0.0005 * w.usage, phi: p(l) }));
const tai = (l: any, ca: number, bt: string) => (l.run + l.changeover + l.breakdown + (BAO_TRI[bt] ?? 0)) / SO_GIO[ca];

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
  out.push(r0(o0, 'chính thức', o0.sales.customerProduct.map((x: any) => ({ khach: x.customer, ma: x.sku, dong: 1 - x.slOrderLines, thung: 1 - x.slPieces }))));
  for (const [so, d] of [[1, o1], [2, o2]] as const) {
    const p = pl(d.finance, `r${so}`), D = d.decisions.ops, tim = (re: RegExp) => D[Object.keys(D).find((k) => re.test(k))!];
    out.push({ ten: `chính thức R${so}`, game: 'chính thức', so, roi: d.ranking.roi, uuTien: null, o: d.customerProducts.map((x: any) => ({ khach: x.customer, ma: x.sku, dong: 1 - x.slOrderLines, thung: 1 - x.slPieces })),
      khach: Object.keys(d.customers).map((k) => { const c = d.decisions.sales[k] ?? {}; return { ten: k, chot: gio(c['Order deadline']), hua: c['Service level (%)'] / 100, giao: d.customers[k].slOrderLines, hopDong: d.customers[k].contracted, thuongPhat: d.customers[k].bonus }; }),
      taiMay: tai(d.line, Number(String(tim(/shifts/i)).match(/\d+/)![0]), tim(/Preventive maintenance/i)), datKeHoach: d.line.adherence, tangCa: p('Flexible manpower') + p('Outsourcing'), tonTP: Object.values<any>(d.products).reduce((s, x) => s + x.stockValue, 0), tonNL: Object.values<any>(d.components).reduce((s, x) => s + x.stockValue, 0),
      khoTP: khoTP(p), huy: p('Costs of scrap'), dem: Object.fromEntries(Object.entries<any>(d.decisions.sc.products).map(([k, x]) => [k, [x.safetyStockWeeks, x.productionIntervalDays]])), tran: tran(d.warehouses.rm, d.warehouses.fg, p) });
  }
  return out;
}
export const VONG = docVong();
const V = (t: string) => VONG.find((v) => v.ten === t)!, tb = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
const sai = (a: number[]) => { const m = tb(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1) / a.length); };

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
/** QL4. Dấu vết luật ưu tiên: tỷ lệ hụt dòng ÷ hụt thùng của R1, R2 so với R0, cùng ô (log). Ưu tiên → khách đầu được giao trọn dòng → tỷ lệ giảm. */
export function dauVetUuTien() {
  const r = (x: O) => Math.log(Math.max(x.dong, 5e-4) / Math.max(x.thung, 5e-4)), out: { nhom: string; uuTien: boolean; doi: number[] }[] = [];
  for (const game of ['thử', 'chính thức'] as const) { const g0 = V(`${game} R0`); for (const k of g0.khach) out.push({ nhom: `${game}: ${k.ten}`, uuTien: game === 'thử', doi: [1, 2].flatMap((n) => V(`${game} R${n}`).o.filter((x) => x.khach === k.ten).map((x) => r(x) - r(g0.o.find((y) => y.khach === x.khach && y.ma === x.ma)!))) }); }
  const lay = (re: RegExp) => out.filter((x) => re.test(x.nhom)).flatMap((x) => x.doi), A = lay(/Food|LAND/), B = lay(/SAVE|Super/);
  return { nhom: out.map((x) => ({ ...x, tb: tb(x.doi), se: sai(x.doi) })), chenh: tb(A) - tb(B), t: (tb(A) - tb(B)) / Math.hypot(sai(A), sai(B)) };
}
/** QL5. Số ngày game tính phí "mỗi pallet mỗi ngày", suy từ phí tràn kho €3 của 6 vòng × 2 kho (khoảng do làm tròn % tràn). */
export const ngayTinhPhi = () => VONG.flatMap((v) => v.tran.map((x) => ({ vong: v.ten, kho: x.kho, ngay: x.phi / 3 / x.pallet, tu: x.phi / 3 / (x.pallet + x.lamTron), den: x.phi / 3 / Math.max(1e-9, x.pallet - x.lamTron) })));
/** QL6. Tải dây chuyền (giờ cần ÷ giờ ca) và đạt kế hoạch. */
export const taiVaKeHoach = () => VONG.map((v) => ({ vong: v.ten, tai: v.taiMay, dat: v.datKeHoach })).sort((a, b) => b.tai - a.tai);
/** QL7. Round 1 → Round 2 chính thức: đổi đệm từng mã và hụt dòng (điểm). */
export const catDem = () => { const a = V('chính thức R1'), b = V('chính thức R2'); return Object.keys(a.dem).map((m) => ({ ma: m, tu: a.dem[m], den: b.dem[m], hutR1: (1 - o1.products[m].slOrderLines) * 100, hutR2: (1 - o2.products[m].slOrderLines) * 100 })); };
/** QL8. Vòng sau một vòng giao tốt: mức giao TB ba khách và tổng thưởng / phạt. */
export const lapLai = () => (['thử', 'chính thức'] as const).map((g) => ({ game: g, giao: [0, 1, 2].map((n) => tb(V(`${g} R${n}`).khach.map((k) => k.giao))), tien: [0, 1, 2].map((n) => V(`${g} R${n}`).khach.reduce((s, k) => s + k.thuongPhat, 0)) }));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const p1 = (x: number) => (x * 100).toFixed(1), eur = (x: number) => Math.round(x).toLocaleString('vi-VN'), sg = (x: number, n = 2) => `${x >= 0 ? '+' : ''}${x.toFixed(n)}`, hang = (t: string, f: (v: Vong) => string) => console.log(`| ${t} | ${VONG.map(f).join(' | ')} |`);
  console.log(`## Sáu vòng cạnh nhau [game]\n\n| | ${VONG.map((v) => v.ten).join(' | ')} |\n|---|${VONG.map(() => '---:').join('|')}|`);
  hang('ROI %', (v) => (v.roi * 100).toFixed(2)); hang('Giao dòng % (từng khách)', (v) => v.khach.map((k) => p1(k.giao)).join(' / ')); hang('Đã hứa %', (v) => v.khach.map((k) => (k.hua * 100).toFixed(0)).join(' / ')); hang('Chốt đơn', (v) => v.khach.map((k) => k.chot).join(' / '));
  hang('Thưởng (+) / phạt (−) €', (v) => eur(v.khach.reduce((s, k) => s + k.thuongPhat, 0))); hang('Tải dây chuyền %', (v) => p1(v.taiMay)); hang('Đạt kế hoạch %', (v) => p1(v.datKeHoach)); hang('Tăng ca + thuê đóng chai €', (v) => eur(v.tangCa));
  hang('Tồn thành phẩm €', (v) => eur(v.tonTP)); hang('Tồn nguyên liệu €', (v) => eur(v.tonNL)); hang('Kho thành phẩm €', (v) => eur(v.khoTP)); hang('Hủy hàng €', (v) => eur(v.huy)); hang('Luật chia hàng', (v) => (v.uuTien ? 'ưu tiên' : 'chia đều'));
  console.log(`\nThứ tự khách: vòng thử = ${V('thử R0').khach.map((k) => k.ten).join(' / ')}; chính thức = ${V('chính thức R0').khach.map((k) => k.ten).join(' / ')}.`);
  console.log('\n## QL1. Khách chốt 20.00 luôn bị giao kém nhất'); for (const x of khachChotMuon()) console.log(`- ${x.vong}: ${x.khach} giao ${p1(x.giao)}%, kém hai khách kia ${(x.kem * 100).toFixed(1)} điểm${x.kemNhat ? '' : ' (KHÔNG kém nhất)'}`);
  console.log('\n## QL2. Đổi giờ chốt đơn, vòng thử R1 → R2 (so với F&G giữ 20.00, cùng các mã PET)'); for (const x of doiGioChot()) console.log(`- ${x.khach}: ${x.tu}.00 → ${x.den}.00, mức giao ${sg(x.diem)} điểm`);
  const q = hoiQuyGioChot(); console.log(`\n## QL3. Hồi quy ${q.n} ô khách × mã × vòng (so trong cùng mã, cùng vòng)\n- 17.00 so 12.00: ${sg(q.chot17[0])} ± ${q.chot17[1].toFixed(2)} điểm\n- 20.00 so 12.00: ${sg(q.chot20[0])} ± ${q.chot20[1].toFixed(2)} điểm\n- Mỗi giờ muộn: ${sg(q.moiGio[0])} ± ${q.moiGio[1].toFixed(2)} điểm`);
  const u = dauVetUuTien(); console.log('\n## QL4. Dấu vết luật ưu tiên khách: tỷ lệ hụt dòng ÷ hụt thùng so với R0'); for (const x of u.nhom) console.log(`- ${x.nhom} (${x.uuTien ? 'ưu tiên' : 'chia đều'}): × ${Math.exp(x.tb).toFixed(2)} (log ${sg(x.tb, 3)} ± ${x.se.toFixed(3)}, ${x.doi.length} ô)`); console.log(`- Hai khách lớn, ưu tiên so chia đều: ${sg(u.chenh, 3)}, t = ${u.t.toFixed(2)}`);
  console.log('\n## QL5. Game tính phí pallet theo bao nhiêu ngày'); for (const x of ngayTinhPhi()) console.log(`- ${x.vong}, kho ${x.kho}: ${x.ngay.toFixed(0)} ngày (làm tròn: ${x.tu.toFixed(0)}–${x.den.toFixed(0)})`);
  console.log('\n## QL6. Tải dây chuyền → đạt kế hoạch'); for (const x of taiVaKeHoach()) console.log(`- ${x.vong}: tải ${p1(x.tai)}% → đạt ${p1(x.dat)}%`);
  console.log('\n## QL7. Đổi đệm chính thức R1 → R2 (tuần / ngày) và hụt dòng'); for (const x of catDem()) console.log(`- ${x.ma}: ${x.tu.join('/')} → ${x.den.join('/')}; hụt ${x.hutR1.toFixed(1)}% → ${x.hutR2.toFixed(1)}%`);
  console.log('\n## QL8. Sau một vòng giao tốt là một vòng tụt'); for (const x of lapLai()) console.log(`- ${x.game}: giao TB ${x.giao.map(p1).join(' → ')}%; thưởng/phạt ${x.tien.map(eur).join(' → ')} €`);
}
