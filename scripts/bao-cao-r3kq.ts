/**
 * Dựng OFFICIAL_R3_ANALYSIS.md: mổ xẻ kết quả thật Round 3 vòng chính thức. Lời văn ở đây, con số nội suy từ dữ liệu và model, không gõ tay.
 *  - [game]: src/data/official/round{1,2,3}_results.json (có test so từng ô với file Excel);
 *  - [model]: chạy lại model ngay lúc dựng; hai bảng chạy lâu đọc từ notes/R3_so_lieu_phu.json (npx tsx scripts/chia-cong-r3.ts).
 * Ngoại lệ: các hằng số ở khối CHÉP bên dưới, mỗi số ghi nguồn cạnh nó.
 * Chạy: npx tsx scripts/bao-cao-r3kq.ts      (dưới 15 giây)
 */
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { BEFORE_2412, BEFORE_R3KQ } from '../src/model/assumptions';
import { inputsOf } from '../src/model/neoVong';
import { simulate } from '../src/model/simulate';
import type { Round0Data } from '../src/data/types';
import { bang, chay, g as g3, gfin, mrow, NOP, P, pnlLines, roiBridge, SKUS } from './backtest-official-r3';
import { build, type Plan } from './bo-cong-cu-r3';
import { FILE, type SoPhu } from './chia-cong-r3';
import { cham, datCau } from './cham-r3';
import { chuoi, hua, khoNhaR3, LAI, nguoiKhoNha } from './choi-lai-r3';
import { d, withC } from './do-phuong-an-r3';
import * as Q from './quy-luat-r3';

const chayLenh = promisify(execFile), con = async (...a: string[]) => (await chayLenh('npx', ['tsx', ...a], { maxBuffer: 1e8 })).stdout;
const nf = (x: number, k = 0) => { const s = Math.abs(x).toFixed(k).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s.join(','); };
const eur = (x: number) => `${x < -0.5 ? '−' : ''}€${nf(x)}`, deur = (x: number) => `${x < -0.5 ? '−' : '+'}€${nf(x)}`, dd = (x: number, k = 2) => `${x < 0 ? '−' : '+'}${nf(x, k)}`, pc = (x: number, k = 1) => `${x < 0 ? '−' : ''}${nf(100 * x, k)}%`, v = (x: number, k = 2) => `${x < 0 ? '−' : ''}${nf(x, k)}`;
export const tbl = (h: string[], r: (string | number)[][]) => `| ${h.join(' | ')} |\n|${h.map(() => '---').join('|')}|\n${r.map((c) => `| ${c.join(' | ')} |`).join('\n')}\n`;
const J = (f: string) => JSON.parse(readFileSync(f, 'utf8'));
const [allT, choiT] = await Promise.all([con('scripts/backtest-all.ts', '--json'), con('scripts/choi-lai-r3.ts')]);
const all = JSON.parse(allT) as { round: string; roi: { game: number; model: number } }[], phu = J(FILE) as SoPhu;
/** Bảng thứ `n` của scripts/choi-lai-r3.ts, đổi sang dấu phẩy thập phân. */
const bangChoi = (n: number) => { const t = choiT.split(/\n(?=[1-4]\. )/).map((x) => x.trim())[n - 1].split('\n').slice(1); return t.map((x, i) => (i && !x.startsWith('|') && t[i - 1].startsWith('|') ? '\n' : '') + x.replace(/(\d)\.(\d\d?)(?=%| |\/|$)/g, (m, a, b) => (b.length <= 2 ? `${a},${b}` : m))).join('\n'); };

const { nop, est, act } = chay(), bn = roiBridge(nop), be = roiBridge(est), ba = roiBridge(act), rk = g3.ranking!, rk2 = J('src/data/official/round2_results.json').ranking;
const op = [gfin('Operating profit', undefined, 'r2'), gfin('Operating profit')], inv = [gfin('Investment', undefined, 'r2'), gfin('Investment')], diemEur = inv[1] / 100, d2 = (x: number) => x / diemEur;
const thue = gfin('Outsourcing pallet locations') + gfin('Outsourcing handling'), tuLam2 = ['Pallet locations finished goods warehouse', 'Overflow finished goods warehouse', 'Outbound permanent employees', 'Outbound flexible manpower'].reduce((s, l) => s + gfin(l, undefined, 'r2'), 0);
const kho = (cho: number, v0: 1 | 2) => khoNhaR3(cho) + nguoiKhoNha(v0, 3), mat = [thue - kho(1300, 2), thue - kho(1300, 1)], roiNeu = mat.map((x) => 100 * gfin('ROI') + d2(x)), wNeu = roiNeu.map((x) => (0.5 * 100 * gfinR1() + 100 * gfin('ROI', undefined, 'r2') + 1.5 * x) / 3);
function gfinR1() { return (J('src/data/official/round1_results.json').finance as { label: string; r1: number }[]).find((x) => x.label === 'ROI')!.r1; }

// ---------- tiền đổi ở đâu, số thật và số web lúc nộp đoán
const luc0 = withC({ ...BEFORE_R3KQ }, () => simulate(build({}), d)), L0 = pnlLines(luc0, luc0), L1 = pnlLines(nop, nop), LE = pnlLines(est, est);
const NHOM: [string, (x: { group: string; label: string }) => boolean][] = [['Thưởng, phạt ba khách', (x) => x.group === 'Thưởng / phạt'], ['Người đóng chai, làm thêm giờ', (x) => x.group === 'Sản xuất' && /Permanent|Flexible|Outsourcing/.test(x.label)], ['Mua nguyên liệu', (x) => x.group === 'Mua nguyên liệu'], ['Hủy hàng', (x) => x.group === 'Hủy hàng'], ['Tiền hợp đồng ba khách', (x) => x.group === 'Hợp đồng'], ['Kho thành phẩm', (x) => x.group === 'Kho thành phẩm']];
const cong = (f: (n: number) => number, ok: (x: { group: string; label: string }) => boolean) => L1.reduce((s, x, n) => s + (ok(x) ? P[n].sign * f(n) : 0), 0);
const TONG: Record<string, () => number> = { 'Thưởng, phạt ba khách': () => gfin('Service level') - gfin('Service level', undefined, 'r2'), 'Mua nguyên liệu': () => gfin('Purchase value', undefined, 'r2') - gfin('Purchase value') }; // game có dòng tổng thì lấy dòng tổng (cộng tay lệch €1–2 vì làm tròn)
const thac: [string, number, number][] = NHOM.map(([t, ok]) => [t, TONG[t]?.() ?? cong((n) => L1[n].game - L1[n].gameR2, ok), cong((n) => L1[n].model - L0[n].model, ok)]);
const T = [op[1] - op[0], nop.finance.operatingProfit - luc0.finance.operatingProfit]; thac.push(['Các dòng còn lại', T[0] - thac.reduce((s, x) => s + x[1], 0), T[1] - thac.reduce((s, x) => s + x[2], 0)]);
// ---------- web lúc nộp lệch ở nhóm nào
const nhomLech = ['Kho thành phẩm', 'Mua nguyên liệu', 'Thưởng / phạt', 'Kho nguyên liệu', 'Hợp đồng', 'Sản xuất', 'Overhead', 'Hủy hàng'].map((t) => { const ok = (x: { group: string }) => x.group === t, tong = (f: (n: number) => number) => L1.reduce((s, x, n) => s + (ok(x) ? f(n) : 0), 0); return [t, tong((n) => L1[n].model), tong((n) => LE[n].model), tong((n) => L1[n].game), cong((n) => L1[n].game - L1[n].model, ok), cong((n) => L1[n].game - LE[n].model, ok)] as const; });
// ---------- lật từng ô
const TEN: Record<string, [string, string, string]> = {
  'ops.shifts': ['Operations', 'Number of shifts', '4 → 3'], 'sc.products.Orange 1L.safetyStockWeeks': ['Supply Chain', 'Safety stock Orange 1 liter', '3,1 → 2,3'], 'sales.customers.SAVE.vmi': ['Sales', 'SAVE bật VMI (chốt đơn 20.00 → 14.00)', 'No → Yes'], 'sales.customers.Super.shelfLife': ['Sales', 'Shelf life Super', '72 → 76%'],
  'sales.uuTien': ['Sales', 'Shortage rule', 'Proportional → SAVE, Convi, Super'], 'sales.customers.SAVE.shelfLife': ['Sales', 'Shelf life SAVE', '72 → 68%'], 'purchasing.agreedReliability.Orange': ['Purchasing', 'Agreed reliability Squeeze', '85 → 83%'], 'sales.customers.Convi.promotionHorizon': ['Sales', 'Promotion horizon Convi', 'Middle → Long'],
  'sc.products.Orange PET.safetyStockWeeks': ['Supply Chain', 'Safety stock Orange PET', '2,1 → 1,7'], 'sales.customers.Convi.serviceLevel': ['Sales', 'Service level Convi', '97 → 98%'], 'sc.products.Mango 1L.safetyStockWeeks': ['Supply Chain', 'Safety stock Orange/Mango 1 liter', '1,8 → 3,0'], 'sc.products.C-power PET.productionIntervalDays': ['Supply Chain', 'Production interval C-power PET', '15 → 10'],
  'sc.products.Mango 1L.productionIntervalDays': ['Supply Chain', 'Production interval Orange/Mango 1 liter', '14 → 10'], 'sc.products.C-power PET.safetyStockWeeks': ['Supply Chain', 'Safety stock C-power PET', '2,0 → 3,0'], 'ops.outsourceFg': ['Operations', 'Outsource finished goods warehouse', 'None → Conventional'],
};
const goc = cham(NOP), lat = Object.keys(NOP as Plan).map((k) => { if (!TEN[k]) throw new Error(`thiếu tên ô ${k}`); const p = { ...(NOP as Plan) }; delete p[k]; const c = cham(p); return { k, tb: goc.tb - c.tb, xau: goc.xau - c.xau }; }).sort((a, b) => b.tb - a.tb);
// ---------- hạn dùng: mỗi 1% đáng bao nhiêu
const ciHan = (['Super', 'Convi', 'SAVE'] as const).map((c) => { const f = (x: number) => simulate(build({ ...(NOP as Plan), [`sales.customers.${c}.shelfLife`]: x }), d).sales.customers.find((y) => y.customer === c)!.contractIndex, h = est.sales.customers.find((y) => y.customer === c)!, moc = { Super: 0.76, Convi: 0.72, SAVE: 0.68 }[c], ci = f(moc + 0.01) - f(moc); return { c, ci, tien: (g3.customers[c].contracted / h.contractIndex) * ci }; });
// ---------- giấu từng vòng
const gv = [1, 2, 3].map((n) => { const giau = { ...d, roundsPlayed: d.roundsPlayed!.filter((r) => r.round !== n) } as Round0Data; return simulate(inputsOf(giau, d.roundsPlayed!.find((r) => r.round === n)!), giau).finance.roi; });
const luiCu = [1, 2, 3].map((n) => withC({ ...BEFORE_R3KQ }, () => simulate(inputsOf(d, d.roundsPlayed!.find((r) => r.round === n)!), d).finance.roi));
const cu = withC({ ...BEFORE_R3KQ, ...BEFORE_2412 }, () => simulate(build(NOP), d)).finance.roi;
// ---------- lúc nộp web nghĩ gì về SAVE 97%; nhìn lại thì đáng bao nhiêu
const luc97 = withC({ ...BEFORE_R3KQ }, () => { const a = cham(NOP), b = cham({ ...(NOP as Plan), 'sales.customers.SAVE.serviceLevel': 0.97 }); return [b.tb - a.tb, b.xau - a.xau]; }), h96 = hua('SAVE', 0.96), h97 = hua('SAVE', 0.97), tien97 = h97.hopDong + h97.thuongPhat - h96.hopDong - h96.thuongPhat;
const lai0 = cham(LAI), lai97 = cham({ ...(LAI as Plan), 'sales.customers.SAVE.serviceLevel': 0.97 });
// ---------- nhu cầu lệch so với forecast 0%: nhân thẳng nhu cầu của mọi mã với k (TB | xấu nhất)
const CAU = [0.9, 0.95, 1, 1.03, 1.05, 1.06, 1.1], cauLech = CAU.map((k) => { const tra = datCau(k), o = [NOP, LAI].flatMap((p) => [3, 4].map((ca) => { const c = cham({ ...(p as Plan), 'ops.shifts': ca }); return [c.tb, c.xau]; })); tra(); return { k, o }; });
const nang = ([[1.05, 0], [1.05, 0.05], [1.1, 0], [1.1, 0.05], [1.1, 0.1]] as [number, number][]).map(([k, f]) => { const tra = datCau(k), o = [3, 4].map((ca) => { const i = build({ ...(NOP as Plan), 'ops.shifts': ca }); i.sales.forecastPct = Object.fromEntries(Object.entries(i.sales.forecastPct!).map(([s, x]) => [s, (1 + (x as number)) * (1 + f) - 1])) as typeof i.sales.forecastPct; return simulate(i, d).finance.roi; }); tra(); return { k, f, o }; });
// ========== CHÉP: số từ lần chạy lâu hoặc từ người, không tính lại lúc dựng
/** ROI web đội thấy lúc nộp Round 1, 2 [CEO báo] */
const DOAN: Record<number, number> = { 1: 18.44, 2: 32.25 };
/** Hủy hàng €/tuần theo hai cách đọc luật hạn dùng: từng khách, khách khó nhất (ASSUMPTIONS mục 78) */
const HUY = [2192, 5327];
/** Hai cách tính độc lập (26/12/2026): npx tsx scripts/kiem-thang.ts notes/R3_chot_nop.json notes/R3_choi_lai.json lan=100 · [bộ, web, mô phỏng thẳng] */
const KIEM_BO: [string, number, number][] = [['đã nộp', 34.84, 34.42], ['kho nhà', 35.42, 35.0], ['thêm hạn dùng', 36.07, 35.69], ['bộ chơi lại', 36.61, 36.18]];
/** Như trên, đổi hạn dùng Super/Convi/SAVE trên bộ Round 3 giữ kho nhà */
export const KIEM_THANG: [string, number, number][] = [['72 / 72 / 72', 34.76, 34.48], ['76 / 72 / 68 (đã nộp)', 35.42, 35.0], ['78 / 72 / 68', 35.61, 35.17], ['80 / 72 / 68', 35.79, 35.28], ['80 / 68 / 66', 35.9, 35.55], ['**82 / 68 / 66**', 36.07, 35.69], ['85 / 72 / 68', 35.69, 34.95], ['85 / 68 / 66', 36.04, 35.5], ['85 / 67 / 64', 36.06, 35.59]];
const kpi = (k: string) => g3.kpis.find((x) => x.kpi === k)!, F = (k: string, x: number) => (/value|Revenue|Gross/.test(k) ? eur(x) : /Capacity/.test(k) ? pc(x, 1) : `${v(x)}%`);
const KPIS = ['ROI (%)', 'Revenue (customer)', 'Gross margin (customer)', 'Profit (%)', 'Raw material costs (%)', 'Production costs (%)', 'Stock costs (%)', 'Service level outbound order lines', 'Shelf life customer (%)', 'Obsolete products (%)', 'Stock products (value)', 'Stock components (value)', 'Production plan adherence', 'Capacity loss production', 'Availability components (%)', 'Rejection components (%)'];
const bg = bang(act, est, nop).split(/\n(?=### [A-F]\. )/), muc = (c: string, moi: string) => bg.find((x) => x.startsWith(`### ${c}. `))!.replace(/^### .*$/m, `### ${moi}`).replace(/\nBảng C tới F so game với \*\*web nay\*\*\.\n?/, '');
const cl = chuoi().map(([t, p]) => ({ t, c: cham(p) })), dauC = cl[0].c, cuoiC = cl[cl.length - 1].c, dt = (n: number) => dd(cl[n].c.tb - cl[n - 1].c.tb);
const ql = { chot: Q.chenhSaveSuper(), uu: Q.uuTienR3(), ngay: Q.ngayR3(), dat: Q.datKeHoachR3(), ca: Q.baCaR3(), dem: Q.doiDemR3(), tre: Q.treR3(), me: Q.meTronR3(), giao: Q.giaoTB(), tuoi: Q.doTuoi(), tai: Q.taiR3() };
const R = phu.xacSuat.rieng.bo, C = phu.xacSuat.cung.bo, tenPhong = (k: string) => TEN[k][0];
const spt = { vao: 10877, dong: 517, huy: 231 }; // ASSUMPTIONS 74a: pallet từ xưởng, dòng đơn, pallet hủy của cả vòng

const md = `# Round 3 CHÍNH THỨC: kết quả thật, mất tiền ở đâu, model sai chỗ nào, chơi lại được bao nhiêu (26/12/2026)

> Dựng bằng \`npx tsx scripts/bao-cao-r3kq.ts\`. **Đừng sửa tay**: sửa lời trong script rồi chạy lại.
> Số **[game]** đọc từ \`src/data/official/round3_results.json\`, sinh từ \`data/official/TFC_Official_R3_KQ.xlsx\`, có test so từng ô. Số **[model]** tính lại mỗi lần dựng.
> **Web lúc nộp** = model ngày 25/12, đúng thứ đội thấy khi bấm nộp. **Web nay** = model đã hiệu chỉnh 26/12.
> Bằng chứng từng hệ số: \`ASSUMPTIONS.md\` mục 71–79. Bộ đã nộp: \`notes/R3_chot_nop.json\` (15 ô), phiếu \`notes/R3_phieu_nop.md\`.

## 1. Tóm tắt

${tbl(['', 'Round 2 [game]', 'Round 3 [game]', 'Web lúc nộp đoán Round 3', 'Web nay'], [
  ['**ROI**', pc(gfin('ROI', undefined, 'r2'), 2), `**${pc(gfin('ROI'), 2)}**`, pc(nop.finance.roi, 2), pc(est.finance.roi, 2)],
  ['Operating profit', eur(op[0]), eur(op[1]), eur(nop.finance.operatingProfit), eur(est.finance.operatingProfit)],
  ['Investment', eur(inv[0]), eur(inv[1]), eur(nop.finance.investment), eur(est.finance.investment)],
  ['Hạng của vòng', rk2.position, `**${rk.position}**`, '', ''],
  ['ROI có trọng số', `${pc(rk2.weightedRoi, 2)}, hạng ${rk2.weightedPosition}`, `**${pc(rk.weightedRoi, 2)}, hạng ${rk.weightedPosition}**`, '', ''],
])}
- **Hạng 1 vòng này, nhưng hạng 2 tổng.** Đội đầu tổng ${pc(rk.topWeightedRoi, 2)}, mình ${pc(rk.weightedRoi, 2)}: kém ${v(100 * (rk.topWeightedRoi - rk.weightedRoi))} điểm. Năm đội đầu tổng: ${rk.topWeighted.map((x) => v(100 * x)).join(' · ')}. Năm đội đầu vòng này: ${rk.topRound3.map((x) => v(100 * x)).join(' · ')}.
- Lợi nhuận tăng ${eur(T[0])}. Hai khoản làm gần hết việc: thưởng phạt ${deur(thac[0][1])}, người đóng chai ${deur(thac[1][1])}.
- **Ô sai duy nhất trong 15 ô: thuê kho Conventional.** Hóa đơn ${eur(thue)}. Tự làm 1.300 chỗ, 3 người hết ${eur(kho(1300, 1))} đến ${eur(kho(1300, 2))} [suy luận]. Mất ${eur(mat[0])} đến ${eur(mat[1])}, tức ${v(d2(mat[0]))} đến ${v(d2(mat[1]))} điểm. Không sai ô này thì ROI ${v(roiNeu[0], 1)} đến ${v(roiNeu[1], 1)}%, ROI có trọng số ${v(wNeu[0])} đến ${v(wNeu[1])}%: **đã đứng đầu tổng**.
- **Ô đúng hướng nhưng đi chưa hết: hạn dùng riêng từng khách.** Game xác nhận luật. Super hứa 76%, đáng lẽ khoảng 82% (${dt(2)} điểm [model]).
- **Model sai cấu trúc ở ba chỗ:** phí xử lý hàng của kho thuê; sản lượng và số mẻ; chỉ học một vòng. Web lúc nộp đoán cao ${v(100 * (nop.finance.roi - gfin('ROI')))} điểm. Đã sửa: nay lệch ${v(100 * Math.abs(est.finance.roi - gfin('ROI')))} điểm; giấu Round 3 đi rồi đoán lại thì lệch ${v(100 * Math.abs(gv[2] - gfin('ROI')))} điểm.
- **Chơi lại Round 3 bằng model mới: ${v(dauC.tb)} → ${v(cuoiC.tb)}%, ${dd(cuoiC.tb - dauC.tb, 1)} điểm** (mục 9).
- **May rủi:** bốc ngẫu nhiên mọi giả định 800 lần, bộ đã nộp trung bình ${v(R[2].tb)}%, ${nf(100 * R[2].duoiThat)}% số lần ra thấp hơn con số thật. Vòng này hơi may, không nhiều.

**Câu CEO hỏi: chỉnh quyết định hay chỉnh model?** Cả hai. Model sai nên mình tin nhầm một ô (thuê kho). Quyết định thì 14 trên 15 ô đúng, còn khoảng ${v(cuoiC.tb - dauC.tb, 1)} điểm chưa khai thác.

## 2. Từ Round 2 sang Round 3, tiền đổi ở đâu

Lợi nhuận ${eur(op[0])} → ${eur(op[1])}. Cột giữa là số thật. Cột phải là web lúc nộp đoán.

${tbl(['Khoản', 'Đổi thật [game]', 'Web lúc nộp đoán [model]', 'Thật hơn (+) hay kém (−) web'], [...thac.map(([t, a, b]) => [t, deur(a), deur(b), deur(a - b)]), ['**Cộng**', `**${deur(T[0])}**`, `**${deur(T[1])}**`, `**${deur(T[0] - T[1])}**`]])}
- **Người đóng chai:** 4 ca xuống 3 ca bớt €80.000 lương, thêm ${eur(gfin('Flexible manpower') - gfin('Flexible manpower', undefined, 'r2'))} làm thêm giờ. Đoán trúng.
- **Thưởng phạt:** SAVE từ ${eur(gfin('SAVE', 'Service level', 'r2'))} thành ${deur(gfin('SAVE', 'Service level'))}.
- **Kho thành phẩm:** Round 2 tự làm hết ${eur(tuLam2)}, Round 3 đi thuê hết ${eur(thue)}. Web lúc nộp tưởng có lời.

## 3. Từng dòng tiền

${muc('A', '3.1 Tổng')}

${muc('B', '3.2 Mọi dòng, xếp theo mức web lúc nộp đoán sai')}

### 3.3 Gom theo nhóm

${tbl(['Nhóm', 'Web lúc nộp', 'Web nay', 'Thật [game]', 'Lợi nhuận thật so với web lúc nộp', 'So với web nay'], nhomLech.map(([t, a, b, c, x, y]) => [t, eur(a), eur(b), eur(c), deur(x), deur(y)]))}
Riêng kho thành phẩm đã làm web lệch ${v(Math.abs(d2(nhomLech[0][4])))} điểm, hơn cả tổng độ lệch.

## 4. Vận hành

${muc('C', '4.1 Khách')}

${muc('D', '4.2 Mã hàng')}

**Hụt dòng đơn theo khách × mã, Round 3 (%)** [game]

${tbl(['Khách', ...SKUS], ['Super', 'Convi', 'SAVE'].map((k) => [k, ...SKUS.map((s) => { const x = g3.customerProducts.find((y) => y.customer === k && y.sku === s); return x?.slOrderLines === undefined || x.slOrderLines === null ? '—' : v(100 * (1 - x.slOrderLines), 1); })]))}
${muc('E', '4.3 Nguyên liệu')}

${muc('F', '4.4 Máy và kho')}

### 4.5 KPI của mình và dải các đội Round 3 [game]

Cột cuối là đầu tốt của dải game vẽ. Có thể là nhiều đội khác nhau, đừng coi là một đội.

${tbl(['KPI', 'Round 2', 'Round 3', 'Đầu kém', 'Đầu tốt'], KPIS.map((k) => { const x = kpi(k); return [k, F(k, x.rounds['2']!), `**${F(k, x.rounds['3']!)}**`, F(k, x.low['3']!), F(k, x.high['3']!)]; }))}
- **Production costs % của mình thấp hơn đầu tốt của dải.** Ba ca là đòn đúng.
- **Còn kém xa đầu tốt:** Raw material costs, Profit, Shelf life khách, tồn nguyên liệu, tồn thành phẩm.
- Đội có Profit ${v(kpi('Profit (%)').high['3']!, 1)}% và Raw material costs ${v(kpi('Raw material costs (%)').high['3']!, 1)}% rất có thể là đội thổi chai PET tại chỗ [suy luận]. Lợi nhuận cao nhưng vốn thêm khoảng €700.000, nên ROI của họ vẫn dưới mình.

**Hạng từng phòng (vòng này / cộng dồn):** ${Object.entries(rk.departments).map(([k, x]) => `${k} ${x.ofRound3} / ${x.untilRound3}`).join(' · ')}.

## 5. Thuê kho: ô sai duy nhất, và vì sao sai

**Hóa đơn thật** [game]: tiền chỗ ${eur(gfin('Outsourcing pallet locations'))} + xử lý hàng ${eur(gfin('Outsourcing handling'))} = ${eur(thue)}. Web lúc nộp tính ${eur(nhomLech[0][1])}.

**Phí xử lý dựng lại từ định mức** [suy luận, khớp 0,1%]:

- ${nf(spt.vao)} pallet từ xưởng × (€1,25 nhận + 6 phút × €42 một giờ) = ${eur(spt.vao * 5.45)}
- ${spt.dong} dòng đơn × €3,00 = ${eur(spt.dong * 3)}
- ${spt.huy} pallet hủy × €2,50 = ${eur(spt.huy * 2.5)}
- Cộng ${eur(spt.vao * 5.45 + spt.dong * 3 + spt.huy * 2.5)}. Khoản "6 phút người mỗi pallet" là khoản web bỏ sót.

**Nếu giữ kho nhà, đi đúng đường tồn thật từng ngày của Round 3:**

${bangChoi(3)}

**Mình đã có hai dấu hiệu cảnh báo trước khi nộp:**

1. Ghi chú tự viết: "phí thêm trên €2,26 mỗi pallet thì hết lời". Phí thật là €4,20.
2. Sách luật mùa trước có câu "handling costs are incurred for making the pallets available".

Vậy mà vẫn kết luận "không có phí riêng" vì bản năm nay không nhắc. **Bài học: khoản nào chưa thấy hóa đơn thì coi như chưa biết giá.** Lời dự tính nhỏ mà một phí lạ đủ xóa hết thì giữ phương án đã biết giá.

## 6. Lật từng ô của phiếu nộp về như cũ [model, web nay]

Mỗi dòng: trả riêng ô đó về mức Round 2, các ô khác giữ nguyên. Dấu + là ô đã đổi đúng. Dưới 0,2 điểm là hòa.

${tbl(['Phòng', 'Ô', 'Đổi', 'Đáng (TB 10 tình huống)', 'Đáng (tình huống xấu nhất)'], lat.map((x) => [tenPhong(x.k), TEN[x.k][1], TEN[x.k][2], dd(x.tb), dd(x.xau)]))}
**Chia công khi các ô đi cùng nhau.** 15 ô gom thành 9 việc, chạy đủ 512 cách bật tắt rồi chia đều phần công. Từ ${v(phu.chiaCong.dau[0])}% lên ${v(phu.chiaCong.nop[0])}%.

${tbl(['Việc', 'Phần công (TB)', 'Phần công (xấu nhất)', 'Làm riêng một mình', 'Bỏ riêng thì mất'], [...phu.chiaCong.viec].sort((a, b) => b.tb - a.tb).map((x) => [x.ten, dd(x.tb), dd(x.xau), dd(x.themRieng[0]), dd(x.boRieng[0])]))}
Cách cao nhất trong 512 cách: ${v(phu.chiaCong.caoNhat.tb)}%, là làm đủ chín việc **trừ** ${phu.chiaCong.caoNhat.bo.map((x) => x[0].toLowerCase() + x.slice(1)).join(', ')}.

## 7. Nhìn lại lời hứa với khách

**7.1 Mức giao.** Giữ mức giao THẬT Round 3, chỉ đổi mức hứa [suy luận trên bảng contract index của game]:

${bangChoi(4)}

SAVE giao thật ${pc(g3.customers.SAVE.slOrderLines)} mà chỉ hứa 96%. Hứa 97% thì thêm ${eur(tien97)}, tức ${v(d2(tien97))} điểm. Đây là nhìn lại, không phải sai lầm lúc chọn: lúc nộp web đoán SAVE giao ${pc(nop.sales.customers.find((x) => x.customer === 'SAVE')!.slOrderLines!)}, và hứa 97% trung bình chỉ hơn ${v(luc97[0])} điểm mà lúc xấu nhất kém ${v(Math.abs(luc97[1]))}.

**7.2 Hạn dùng.** Mỗi 1% hứa thêm đáng, mỗi vòng:

${tbl(['Khách', 'Contract index mỗi 1%', 'Tiền mỗi vòng'], ciHan.map((x) => [x.c, dd(x.ci, 3), deur(x.tien)]))}
Vì vậy nâng Super và hạ Convi, SAVE. Hàng già đi về khách dễ tính, hàng tươi về Super. Game xác nhận bằng hai số độc lập:

- Hàng hủy thật ${eur(SKUS.reduce((s, k) => s + g3.products[k].obsoleteValuePerWeek, 0))} mỗi tuần. Luật "mỗi khách một giới hạn" ra ${eur(HUY[0])}, luật "khách khó nhất" ra ${eur(HUY[1])}.
- Độ tươi hàng PET, Super trừ SAVE (điểm):

${tbl(['Vòng', 'Orange PET', 'C-power PET', 'Mango PET'], ql.tuoi.map((x) => [x.vong, ...x.ma.map((m) => dd(m.chenh, 1))]))}
**7.3 Lệch bao nhiêu là vừa.** ROI cơ sở của bộ Round 3 giữ kho nhà, tính bằng hai cách khác nhau (web, và mô phỏng từng ngày):

${tbl(['Hứa Super / Convi / SAVE', 'Web', 'Mô phỏng thẳng'], KIEM_THANG.map(([t, a, b]) => [t, v(a), v(b)]))}
Từ 80 đến 85% gần như phẳng. 82% là mức vừa phải. Đi quá thì kho còn hàng mà Super không nhận được, đúng lời mentor cảnh báo.

## 8. Round 3 chấm các quy luật cũ (phép thử ngoài mẫu)

Quy luật viết trước khi có số Round 3. Chạy lại: \`npx tsx scripts/quy-luat-r3.ts\`. Bản đầy đủ: \`notes/R3_quy_luat.md\`.

${tbl(['Quy luật', 'Trước Round 3', 'Round 3 ra [game]', 'Kết luận'], [
  ['Khách chốt đơn muộn thì hụt nhiều', `SAVE chốt 20.00 hụt hơn Super ${ql.chot.slice(0, 3).map((x) => dd(x.tb)).join(' / ')} điểm`, `chốt 14.00: ${dd(ql.chot[3].tb)} điểm`, '**Đúng.** Ba ô đổi cùng lúc nên không tách được công từng ô'],
  ['Đạt kế hoạch = 95% trừ phần làm thêm giờ, nhân sẵn hàng', `lệch TB ${v((100 * (ql.dat.ca.saiTb * ql.dat.ca.o.length - ql.dat.saiTb * ql.dat.o.length)) / (ql.dat.ca.o.length - ql.dat.o.length))} điểm trên ${ql.dat.ca.o.length - ql.dat.o.length} ô`, `sáu ô mới lệch TB ${v(100 * ql.dat.saiTb)}, lớn nhất ${v(100 * ql.dat.saiMax)}`, '**Đúng**'],
  ['Ba ca vẫn kịp', `đoán làm thêm ${ql.ca.doan.map((x) => x.them3).sort((a, b) => a - b).map((x) => v(x, 1)).join('–')} giờ, đạt ${ql.ca.doan.map((x) => x.dat3).sort((a, b) => a - b).map((x) => v(100 * x, 1)).join('–')}%`, `${v(ql.ca.that.them, 1)} giờ, ${v(100 * ql.ca.that.dat, 1)}%`, '**Đúng**'],
  ['Tải máy quyết định đạt kế hoạch', ql.tai.filter((x) => !/R3/.test(x.vong)).map((x) => `${v(100 * x.tai, 0)}→${v(100 * x.dat, 0)}`).join(' · '), ql.tai.filter((x) => /chính thức R3/.test(x.vong)).map((x) => `${v(100 * x.tai, 1)}→${v(100 * x.dat, 1)}`).join(), '**Đúng** cả 7 vòng'],
  ['Game tính 130 ngày làm việc', '11 trên 12 số', `tràn kho ${v(ql.ngay.tranNL, 1)} ngày; lưu kho thuê €${v(ql.ngay.giaNgay130, 4)} một pallet một ngày`, '**Đúng**, đóng câu hỏi 130 hay 182'],
  ['Xưởng bù hàng chậm 4–6 tuần', 'tuần 1–3 +0,14 · tuần 4–6 +0,62', `tuần 1–3 ${dd(ql.tre.tuan1den3)} · tuần 4–6 ${dd(ql.tre.tuan4den6)} (p = ${v(ql.tre.p, 3)}, ${ql.tre.chuoi} chuỗi)`, '**Đúng**'],
  ['Cắt đệm là hụt hàng', 'hai game đều thấy', 'cắt mã LỚN (làm 3–6 ngày một lần) không hụt thêm; làm dày mã NHỎ bớt hụt nhưng hủy tăng', '**Nói lại:** chỉ đúng với mã nhỏ'],
  ['Ưu tiên khách', 'chưa có bằng chứng', ql.uu.map((x) => `${x.khach} ×${v(x.tl)}`).join(' · '), '**Chưa rõ.** SAVE được đỡ, nhưng Super xếp cuối cũng đỡ. Giữ cũng không hại'],
])}
**Đệm và chu kỳ từng mã, Round 2 → Round 3** [game]

${tbl(['Mã', 'Đệm (tuần) / chu kỳ (ngày)', 'Hụt dòng', 'Hàng hủy'], ql.dem.map((x) => [x.ma, `${x.tu.map((y) => v(y, Number.isInteger(y) ? 0 : 1)).join(' / ')} → ${x.den.map((y) => v(y, Number.isInteger(y) ? 0 : 1)).join(' / ')}`, `${v(x.hutR2, 1)} → ${v(x.hutR3, 1)}%`, `${v(x.huyR2, 1)} → ${v(x.huyR3, 1)}%`]))}
**Mức giao trung bình ba khách:** ${ql.giao.map((x) => `${x.vong.replace('chính thức ', '')} ${v(x.giao, 1)}% (${deur(x.tien)})`).join(' · ')}. Sau vòng tốt hay là vòng tụt, vì đội cắt đệm và nâng hứa cùng lúc. Round 4 phải tránh.

## 9. Chơi lại Round 3 bằng model mới [model]

**9.1 Từ bộ đã nộp tới bộ chơi lại, cộng dồn**

${bangChoi(1)}

Bộ chơi lại: \`notes/R3_choi_lai.json\`. **Không phải kế hoạch Round 4**: nhu cầu, giá và luật vòng 4 có thể khác.

**9.2 Thử riêng từng hướng lớn**

${bangChoi(2)}

- **Thổi chai PET:** lợi nhuận tăng rất nhiều nhưng vốn thêm hơn €700.000, nên ROI giảm. Ai chạy theo lợi nhuận sẽ chọn nhầm.
- **VMI cho Super, Convi:** không lời. Lời của VMI chỉ là kéo giờ chốt đơn muộn về 14.00.

**9.3 Hai cách tính đồng ý** (web | mô phỏng từng ngày, ROI cơ sở): ${KIEM_BO.map(([t, a, b]) => `${t} ${v(a)} | ${v(b)}`).join(' · ')}.

**9.4 May rủi, 800 lần bốc**

${tbl(['Bộ', 'TB', '5% xấu', 'Giữa', '5% tốt', 'Tệ nhất', `Dưới ${v(100 * rk.roi)}%`], R.map((x) => [x.ten, v(x.tb), v(x.p5), v(x.p50), v(x.p95), v(x.min), `${nf(100 * x.duoiThat)}%`]))}
Các cú xấu đến cùng lúc: ${C.map((x) => `${x.ten} ${v(x.tb)} (5% xấu ${v(x.p5)}, tệ nhất ${v(x.min)})`).join(' · ')}. Bộ chơi lại hơn bộ đã nộp ở ${nf(100 * phu.xacSuat.rieng.hon.phan)}% số lần, trung bình ${dd(phu.xacSuat.rieng.hon.tb)} điểm.

## 10. Model đã sửa gì, tin tới đâu

**10.1 Độ khớp bảy vòng thật (ROI, %)**

${tbl(['Vòng', 'Game', 'Web lúc nộp', 'Web nay', 'Giấu vòng đó rồi đoán'], [
  ...all.filter((x) => /trial/.test(x.round)).map((x) => [x.round.replace('trial', 'Thử'), v(100 * x.roi.game), '—', v(100 * x.roi.model), '—']),
  ...all.filter((x) => /official/.test(x.round)).map((x) => { const n = Number(x.round.slice(-1)); return [x.round.replace('official', 'Chính thức'), v(100 * x.roi.game), n ? v(100 * luiCu[n - 1]) : v(100 * x.roi.model), v(100 * x.roi.model), n ? v(100 * gv[n - 1]) : '—']; }),
])}
Bảng này nhập số nhà cung cấp thật của từng vòng, nên Round 3 ra ${pc(luiCu[2], 2)} và ${pc(act.finance.roi, 2)} thay vì ${pc(nop.finance.roi, 2)} và ${pc(est.finance.roi, 2)}.

Tổng lệch ba vòng: ${v(luiCu.reduce((s, x, n) => s + 100 * Math.abs(x - all.find((y) => y.round === `official R${n + 1}`)!.roi.game), 0))} (web lúc nộp) → **${v(gv.reduce((s, x, n) => s + 100 * Math.abs(x - all.find((y) => y.round === `official R${n + 1}`)!.roi.game), 0))} điểm** (web nay, giấu vòng). Vòng mới có cách chơi gần Round 1–3 thì coi sai số khoảng 0,3–1,0 điểm.

**10.2 Đã sửa** (chi tiết và bằng chứng: \`ASSUMPTIONS.md\` 71–78)

1. Sản lượng, số mẻ, giờ đổi mã, giờ hỏng: luật mới khớp 7 vòng.
2. Khuyến mãi: cùng mức thì cùng nhu cầu, lấy thẳng nhu cầu thật.
3. Phí hủy hàng đi theo số pallet.
4. Kho: phí xử lý hàng của kho thuê, giờ công, pallet tràn đi tràn về.
5. Web chạy **hai chuỗi**: bộ xa cách chơi hiện tại dùng số Round 0, bộ gần Round 1–3 dùng bộ hiệu chỉnh ba vòng. Có kết quả vòng mới thì bộ hiệu chỉnh tự tính lại.
6. Hạn dùng: phần hụt của khách đòi tươi nhất cộng thêm chứ không nhân.

**10.3 Chỗ web vẫn yếu**

- **Mức giao một vòng là may rủi:** mỗi khách khoảng 170 dòng đơn, lệch 1 điểm là thường. Round 3 giao tốt hơn web đoán ở Super (${pc(g3.customers.Super.slOrderLines)} so ${pc(est.sales.customers.find((x) => x.customer === 'Super')!.slOrderLines!)}) và SAVE (${pc(g3.customers.SAVE.slOrderLines)} so ${pc(est.sales.customers.find((x) => x.customer === 'SAVE')!.slOrderLines!)}).
- **Hủy hàng mã nhỏ:** tăng đệm 2 lên 3 tuần thì hủy thật tăng 1,5 lần, web chỉ tính 1,0–1,1 lần.
- **Bộ do chính web dò ra thì trừ khoảng 1 điểm** [suy luận]. Hai vòng gần nhất đều thấp hơn đoán (Round 2 ${dd(100 * gfin('ROI', undefined, 'r2') - DOAN[2])}, Round 3 ${dd(100 * (gfin('ROI') - nop.finance.roi))}), vì máy dò luôn chọn đúng chỗ web lạc quan.
- Chưa tính: frozen period, lợi ích của MCC và supplier development, VMI làm dự báo tốt lên.

**10.4 Ba đời web chấm cùng bộ đã nộp:** trước 24/12 ${pc(cu, 2)} · lúc nộp ${pc(nop.finance.roi, 2)} · nay ${pc(est.finance.roi, 2)} · game ${pc(gfin('ROI'), 2)}. Với số nhà cung cấp thật, web nay ra ${pc(act.finance.roi, 2)} (lệch ${v(Math.abs(ba.roiGame - ba.roiModel))}).

## 11. Tách ba thứ: lỗi model, lỗi quyết định, may rủi

${tbl(['Loại', 'Là gì', 'Bao nhiêu'], [
  ['Lỗi model', 'Web lúc nộp đoán cao hơn thật', `${v(bn.roiModel - bn.roiGame)} điểm; riêng khoản kho ${v(Math.abs(d2(nhomLech[0][4])))} điểm`],
  ['Lỗi quyết định', 'Thuê kho', `${v(d2(mat[0]))}–${v(d2(mat[1]))} điểm`],
  ['Chưa khai thác', 'Hạn dùng chưa đi hết; cam lô nhỏ, VMI, quality; SAVE chốt 12.00', `${dt(2)} rồi ${dd(cl[cl.length - 1].c.tb - cl[2].c.tb)} điểm [model]`],
  ['May rủi', 'SAVE và Super giao tốt hơn đoán', `${deur(LE.filter((x) => x.group === 'Thưởng / phạt').reduce((s, x) => s + x.op, 0))}, khoảng ${dd(d2(LE.filter((x) => x.group === 'Thưởng / phạt').reduce((s, x) => s + x.op, 0)))} điểm`],
])}
## 12. Đối chiếu mentor từng vô địch

Bản đầy đủ: \`notes/mentor_sharing_phan_tich.md\`, mục "Đối chiếu sau Round 3".

- **Khớp:** contract index hạn dùng 0,009 / 0,003 / 0,003 mỗi 1%. "Bãi rác" 85/75/65 kèm cảnh báo đừng lệch quá. Lô nhỏ hơn mình tưởng (cam 0,1 tuần). Thổi PET "in basic variant, it doesn't work". Tải máy 75–85%, mình ${v(100 * ql.tai.find((x) => /chính thức R3/.test(x.vong))!.tai, 0)}%.
- **Lệch:** "Thuê kho kể cả khi kho nhà rẻ hơn chút": chênh thật 8–12%, không phải chút. "VMI always yes": số của mình không ủng hộ, trừ SAVE. "Plan adherence trên 93%": mình ${pc(g3.line.adherence)} vẫn hạng 1. "Always High quality": cam, Mango Middle lời hơn.
- **Chưa thử:** frozen period 2 tuần (chu kỳ dài nhất nay 10 ngày nên đã hợp lệ). Muốn thử thì chỉ đổi riêng ô này.

## 13. Bảy bài học

1. Phí lạ thì giữ phương án đã biết giá.
2. Nghi ngờ của mình phải theo tới cùng, đừng để một câu chữ dập tắt.
3. Hứa theo mức đã giao được, từng khách một.
4. Có bằng chứng rồi thì đi hết đường: Super 76% là đi nửa đường.
5. Model học nhiều vòng tốt hơn học một vòng.
6. Con số quan trọng thì kiểm bằng hai cách tính khác nhau.
7. Đổi nhiều ô cùng lúc thì sau không biết công của ai.

## 14. Việc nên thử trước ở Round 4 (CHƯA phải kế hoạch)

Chỉ đúng khi nhu cầu như Round 3 và không có luật mới. Nhu cầu đổi quá 5% thì dò lại từ đầu.

${tbl(['Phòng', 'Việc', 'Đáng [model]', 'Chắc tới đâu'], [
  ['Operations', 'Kho thành phẩm để None, 1.300–1.425 chỗ, 3 người', dt(1), 'Chắc nhất: có hóa đơn thật'],
  ['Sales', 'Hạn dùng quanh 82 / 68 / 66 (Super / Convi / SAVE)', dt(2), 'Hai cách tính đồng ý; luật đã được game xác nhận'],
  ['Supply Chain', 'Cam lô 0,1 tuần, đệm 4,2 tuần', dt(3), 'Khá: mentor cũng nói lô nhỏ'],
  ['Purchasing', 'Cam VMI, quality Middle; Mango Middle, Vitamin C High', dd(cl[6].c.tb - cl[3].c.tb), 'Nhỏ, từng món dưới 0,1'],
  ['Sales', 'SAVE chốt đơn 12.00, bỏ VMI', dt(7), 'Hòa'],
  ['Sales', 'SAVE hứa 97%', `${dd(lai97.tb - lai0.tb)}, tình huống xấu ${dd(lai97.xau - lai0.xau)}`, 'Tùy mức chịu rủi ro'],
])}
Giữ 3 ca, TopSpeed 1, Convi 98% và Long, đệm và chu kỳ sáu mã.

**Xem Weekly demand trước mọi ô khác.** Nhu cầu mọi mã lệch so với forecast 0% thì ROI ra (TB | xấu nhất):

${tbl(['Nhu cầu', 'Đã nộp, 3 ca', 'Đã nộp, 4 ca', 'Chơi lại, 3 ca', 'Chơi lại, 4 ca'], cauLech.map((x) => [x.k === 1 ? 'như Round 3' : `${dd(100 * (x.k - 1), 0)}%`, ...x.o.map(([a, b], n) => { const hon = x.o[n % 2 ? n - 1 : n + 1][0] < a; return `${hon ? '**' : ''}${v(a)}${hon ? '**' : ''} | ${v(b)}`.replace(' | ', ' / '); })]))}
Để forecast 0% thì từ khoảng +6% bốn ca mới hơn về trung bình, nhưng lúc xấu nhất bốn ca hơn từ +3%. Nâng forecast theo thì khác (chỉ số web, bộ đã nộp):

${tbl(['Nhu cầu thật', 'Forecast nhập', '3 ca', '4 ca'], nang.map((x) => [`${dd(100 * (x.k - 1), 0)}%`, `${dd(100 * x.f, 0)}%`, v(100 * x.o[0]), v(100 * x.o[1])]))}
**Hậu quả:** thấy nhu cầu tăng thì nâng forecast trước, đổi số ca sau.

## 15. Điều đã nói rồi rút lại (đừng nhắc lại như đúng)

- "Thuê kho Conventional lời €27.000–39.000", "năm nay không có phí xử lý riêng": **sai**.
- "Ba ca chỉ lời trên giấy": sai, thật là ${eur(ql.ca.tien[0] - ql.ca.tien[1])} một vòng.
- "Cứ cắt đệm là hụt hàng": chỉ đúng với mã nhỏ.
- "Luật ưu tiên khách không có tác dụng" và cả "đã chứng minh có tác dụng": chưa kết luận được.
- "SAVE đổi horizon về Middle gần như không mất gì": sai, mất khoảng 0,5 điểm.
- "Nhu cầu tăng 10% thì 3 ca vẫn hơn": chỉ đúng khi nâng forecast theo (bảng ở mục 14).
- "Lần tệ nhất trong 800 lần vẫn 24,4%": đúng với cách bốc từng cú riêng, nhưng làm đuôi xấu trông mỏng hơn thật (bảng ở mục 9.4).
`;
if (/bao-cao-r3kq/.test(process.argv[1] ?? '')) { writeFileSync('OFFICIAL_R3_ANALYSIS.md', md); console.log('OFFICIAL_R3_ANALYSIS.md', Math.round(Buffer.byteLength(md) / 1024), 'KB'); }
void mrow; void be;
