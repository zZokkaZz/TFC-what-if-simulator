/** Phần tổng quan, theo phòng, lỗi model và bài học. Dùng chung cho HTML và MD (cùng một nguồn để hai file không lệch nhau). */
import { QUYET_DINH, type QD } from './quyet-dinh';
import { BT, SKUS, c1, c2, cp, dcRows, dd, deur, eur, f1, f2, fd, fgPallets, g1, g2, huaKhac, k1, k2, nf, p1, p2, pc, roiCau, roiModelR1, roiModelR2, v } from './so';

export type Bar = { l: string; v: number; tip?: string };
export type Block =
  | { k: 'p'; t: string } | { k: 'h'; t: string } | { k: 'ul'; t: string[] } | { k: 'ol'; t: string[] }
  | { k: 'box'; tone: 'tot' | 'xau' | 'luu'; t: string }
  | { k: 'table'; h: string[]; r: string[][]; num?: number[]; note?: string }
  | { k: 'stats'; r: { l: string; v: string; s: string }[] }
  | { k: 'bars'; t: string; d: Bar[]; unit: string; dp: number; note?: string }
  | { k: 'line'; t: string; y: number[]; ref: { v: number; l: string }; x: string; note?: string }
  | { k: 'cols'; t: string; d: { l: string; v: number }[]; ref: { v: number; l: string }; note?: string }
  | { k: 'dumb'; t: string; d: { l: string; a: number; b: number }[]; la: string; lb: string; ref: { v: number; l: string }; note?: string }
  | { k: 'pair'; t: string; d: { l: string; a: number; b: number }[]; la: string; lb: string; unit: string; note?: string }
  | { k: 'qd'; q: QD };
export interface Slide { id: string; nhom: string; t: string; sub?: string; b: Block[] }

export const PHONG = ['Purchasing', 'Operations', 'Sales', 'Supply Chain'];
export const dcOf = (id: string) => dcRows.find((r) => r.id === id)!;
const roi = (id: string) => 100 * dcOf(id).dRoi;
const dr = (x: number) => (Math.abs(x) < 0.05 ? 'gần 0' : `${dd(x, 2)} điểm`);
const S = (p: string) => QUYET_DINH.filter((q) => q.phong === p);
const bangQD = (qs: QD[], coPhong = false): Block => ({ k: 'table', h: [...(coPhong ? ['Phòng'] : []), 'Quyết định', 'Chấm', 'Lý do chấm', 'ROI so với mức R1 [model]'],
  r: qs.map((q) => { const m = q.dc.map(dcOf).filter((r) => r.kieu === 've-R1'); return [...(coPhong ? [q.phong] : []), q.ten, q.cham, q.chamVi, m.length ? (m.length === 1 ? dr(100 * m[0].dRoi) : m.map((r) => `${r.o} ${dr(100 * r.dRoi)}`).join('; ')) : 'ô giữ nguyên']; }) });
const kpi = (dep: string, k: string) => g2.kpis.find((x: any) => x.department === dep && x.kpi === k);
const kpiRow = (dep: string, k: string, f: (x: number) => string) => { const x = kpi(dep, k); return [k, f(x.rounds['0']), f(x.rounds['1']), f(x.rounds['2']), `${f(x.bandLow)} → ${f(x.bandHigh)}`]; };
const P = (x: number) => pc(x, 2), H = (o: any, c: string, s: string) => cp(o, c, s).slOrderLines;
const cat = ['C-power 1L', 'Mango 1L', 'C-power PET', 'Mango PET'];
const tut = (ss: string[]) => ss.reduce((a, s) => a + 100 * (H(g1, 'SAVE', s) - H(g2, 'SAVE', s)), 0);
const rv = f2('Realized revenue');
const xh = g2.ranking;
const BTr = (w: 'truoc' | 'sau', r: string) => BT[w].find((x: any) => x.round === r);
const RND = ['trial R1', 'trial R2', 'official R1', 'official R2'];
const VN: Record<string, string> = { 'trial R1': 'Thử nghiệm R1', 'trial R2': 'Thử nghiệm R2', 'official R1': 'Chính thức R1', 'official R2': 'Chính thức R2' };
const le = (r: string, w: 'truoc' | 'sau') => 100 * (BTr(w, r).roiModel - BTr(w, r).roiGame);
const vd = (r: string, dong: string, w: 'truoc' | 'sau') => deur(BTr(w, r).lech.find((x: any) => x.dong === dong).eur);
const hkBest = (c: string) => huaKhac(c).muc.reduce((a, b) => (b.d > a.d ? b : a));
const tongHk = ['Super', 'Convi', 'SAVE'].reduce((a, c) => a + hkBest(c).d, 0);

const tongQuan: Slide[] = [
  { id: 'mo-dau', nhom: 'Tổng quan', t: 'Round 2: ROI 29,38%, hạng 7, và vì sao không phải 31%', sub: 'Team 102 · vòng chính thức. Mổ từng quyết định của bốn phòng.', b: [
    { k: 'stats', r: [
      { l: 'ROI', v: P(f2('ROI')), s: `R1 ${P(f1('ROI'))} · hạng ${xh.position}, đội đầu ${P(xh.topRoi)}` },
      { l: 'Operating profit', v: eur(f2('Operating profit')), s: `R1 ${eur(f1('Operating profit'))}` },
      { l: 'Investment', v: eur(f2('Investment')), s: `R1 ${eur(f1('Investment'))}` },
      { l: 'ROI có trọng số', v: P(xh.weightedRoi), s: `hạng ${xh.weightedPosition}, đội đầu ${P(xh.topWeightedRoi)}` }] },
    { k: 'p', t: `Round 2 tốt hơn Round 1 **${v(100 * (f2('ROI') - f1('ROI')), 2)} điểm ROI**. Phần lớn đến từ Sales: hứa giao cao hơn để bán được giá, và khuyến mãi mạnh cho hai khách nhạy khuyến mãi. Operations góp thêm nhờ đổi dây chuyền, bớt €80.000 lương.` },
    { k: 'p', t: `Chỗ mất nhiều nhất là **SAVE: hứa giao 96%, giao được 95,0%, bị phạt €53.581**. Nguyên nhân nằm ở ba phòng: Sales hứa sát quá, Supply Chain cắt tồn đệm bốn sản phẩm đúng lúc khuyến mãi làm đơn giật mạnh hơn, và model báo SAVE sẽ giao 97,3%.` },
    { k: 'h', t: 'Cả Round 2 trong một bảng' },
    { k: 'table', h: ['Phòng', 'Đã làm gì', 'Ra kết quả gì', 'Sai hoặc hở ở đâu', 'Đáng bao nhiêu ROI [model]'], r: [
      ['**Purchasing**', 'Hạ cam kết đúng hẹn của 4 NCC (Pack 82, PET 88, cam 85, Vitamin C 85%) để mua rẻ', 'Giá giảm, hàng vẫn đủ 99,9%; hạng 2 [game]', 'NCC giao trễ nhiều hơn; PET trễ mạnh nên gần như không lời', dr(roi('all-pur'))],
      ['**Operations**', 'Đổi Swiss Fill 1 sang TopSpeed 1, giữ 4 ca và gói năng lực, kiểm hàng thêm 2 NCC', 'Bớt €80.000 lương, đạt kế hoạch 94,3%, tốt nhất dải [game]', 'Kho TP tràn và thời vụ tăng; kiểm hàng đi kèm hàng bị loại nhiều hơn', dr(roi('all-ops'))],
      ['**Sales**', 'Hứa giao 96 / 97 / 96%, hứa shelf life 72%, Heavy cho Convi và SAVE', `Thực thu tăng ${eur(fd('Realized revenue'))} [game]`, 'SAVE giao 95,0%, bị phạt €53.581 [game]', dr(roi('all-sal'))],
      ['**Supply Chain**', 'Rút chu kỳ Orange 1L, Mango 1L, Orange PET; tăng đệm cam, Pack, Vitamin C; cắt đệm 4 thành phẩm', 'Nguyên liệu không đứt; Orange PET giao tốt lên [game]', 'Bốn mã bị cắt đệm đều giao tụt, kéo SAVE xuống', dr(roi('all-sc'))]] },
    { k: 'h', t: 'Cách đọc nhãn sau mỗi con số' },
    { k: 'ul', t: ['[game] chép từ kết quả game.', '[model] do model của đội tính ra. Là ước lượng, không phải số game.', '[suy luận] phép tính cộng trừ trên số game.', '"Vì sao chọn" lấy từ ghi chép lúc nộp bài. Chỗ nào ghi chép không có lý do thì ghi rõ là không có.'] }] },
  { id: 'dong-tien', nhom: 'Tổng quan', t: 'Tiền đi như thế nào: bán €4,31 triệu, giữ lại €1,09 triệu', b: [
    { k: 'table', h: ['Dòng', 'Round 1', 'Round 2', 'Thay đổi', 'Trên 100 đồng doanh thu R2'], num: [1, 2, 3, 4], r: ([['Contracted sales revenue (bán theo hợp đồng)', 'Contracted sales revenue', 1], ['Thưởng / phạt giao hàng', 'Bonus or penalties', 1], ['**Realized revenue (thực thu)**', 'Realized revenue', 1], ['Mua nguyên liệu', 'Purchase value', -1], ['Sản xuất', 'Production costs', -1], ['**Gross margin (lãi gộp)**', 'Gross margin', 1], ['Overhead: điện, nước, Other', 'Overhead costs', -1], ['Kho, lãi tồn, hàng hủy', 'Stock costs', -1], ['Nhân công kho, kiểm hàng', 'Handling costs', -1], ['Hành chính', 'Administration costs', -1], ['Phân phối tới khách', 'Distribution costs', -1], ['Dự án: SMED, tăng tốc, training', 'Project costs', -1], ['Lãi payment term', 'Interest', -1], ['**Operating profit**', 'Operating profit', 1]] as [string, string, number][]).map(([l, x]) => [l, eur(f1(x)), eur(f2(x)), deur(fd(x)), v((100 * f2(x)) / rv, 1)]).concat([['**Investment (vốn)**', eur(f1('Investment')), eur(f2('Investment')), deur(fd('Investment')), '—'], ['**ROI = Operating profit ÷ Investment**', P(f1('ROI')), P(f2('ROI')), `${dd(100 * fd('ROI'), 2)} điểm`, '—']]), note: 'Mọi số là [game]. Cột cuối là phép chia.' },
    { k: 'p', t: `Bán theo hợp đồng tăng ${eur(fd('Contracted sales revenue'))}, nhưng tiền thưởng ${eur(f1('Bonus or penalties'))} của R1 biến thành phạt ${eur(-f2('Bonus or penalties'))}. Đổi thưởng lấy giá cao là chủ ý, vì hứa cao thì giá hợp đồng cao. Phần không chủ ý chỉ là khoản phạt SAVE.` }] },
  { id: 'roi-tu-dau', nhom: 'Tổng quan', t: '6,85 điểm ROI tăng thêm đến từ đâu', sub: 'Tách từng dòng lãi lỗ R1 → R2, quy ra điểm ROI.', b: [
    { k: 'bars', t: 'Đóng góp vào ROI, R1 → R2 (điểm %)', unit: 'điểm', dp: 2, d: roiCau.map((x) => ({ l: x.ten, v: 100 * x.roi, tip: deur(x.eur) })), note: 'Phép tính trên số [game]: thay đổi của mỗi dòng ÷ Investment R2; dòng vốn tính riêng. Cộng lại đúng 6,85 điểm.' },
    { k: 'ul', t: [`Cộng cả hợp đồng và thưởng/phạt, SAVE mang thêm ${eur(k2('SAVE').revenue - k1('SAVE').revenue)}, Convi ${eur(k2('Convi').revenue - k1('Convi').revenue)}, Super ${eur(k2('Super').revenue - k1('Super').revenue)}. [game]`, `Bán thêm thì phải mua thêm: nguyên liệu ${deur(fd('Purchase value'))}, Other ${deur(fd('Other'))} (3% doanh thu hợp đồng), điện ${deur(fd('Energy'))}. [game]`, 'Bớt được một chỗ lớn: lương dây chuyền −€80.000 nhờ TopSpeed 1. [game]'] }] },
  { id: 'phong-nao', nhom: 'Tổng quan', t: 'Phòng nào kéo ROI lên: Sales nhiều nhất, Purchasing ít nhất', sub: 'Trả nguyên một phòng về quyết định R1, giữ ba phòng kia ở R2, rồi tính lại.', b: [
    { k: 'bars', t: 'Bộ quyết định R2 của mỗi phòng đáng bao nhiêu điểm ROI [model]', unit: 'điểm', dp: 2, d: [['Sales', 'all-sal'], ['Operations', 'all-ops'], ['Supply Chain', 'all-sc'], ['Purchasing', 'all-pur']].map(([l, i]) => ({ l, v: roi(i), tip: `Operating profit ${deur(dcOf(i).dOp)}, vốn ${deur(dcOf(i).dInv)}` })), note: `Model tính R1 ${P(roiModelR1)} → R2 ${P(roiModelR2)}, tức +${v(100 * (roiModelR2 - roiModelR1), 2)} điểm; game chỉ +6,85. Model đang nói quá phần tăng khoảng ${v(100 * (roiModelR2 - roiModelR1) - 6.85, 1)} điểm, nên đọc các cột này như thứ tự, đừng đọc như số tiền chính xác.` },
    { k: 'table', h: ['Phòng', 'Hạng riêng R2', 'Game chấm phòng bằng gì', 'Đọc thế nào'], r: [
      ['Purchasing', String(xh.departments.Purchasing.ofRound2), 'Contract index NCC, thấp là tốt', 'Hạng cao vì mua rẻ. Không nói gì về NCC giao đúng hẹn hay không.'],
      ['Operations', String(xh.departments.Operations.ofRound2), 'Chi phí sản xuất + kho so với doanh thu, thấp là tốt', 'Dây chuyền tốt nhất dải; kho đỉnh và thời vụ kéo lại.'],
      ['Sales', String(xh.departments.Sales.ofRound2), 'Contracted sales revenue, cao là tốt', 'Còn thiếu doanh thu so với nhóm đầu. Tiền phạt không tính vào hạng này.'],
      ['Supply Chain', String(xh.departments['Supply Chain'].ofRound2), 'Tổng giá trị tồn NL + TP, thấp là tốt', 'Hạng thấp vì giữ nhiều đệm. Một phần là cố ý: đệm nguyên liệu nuôi mức giao hàng.']], note: 'Hạng và cách chấm: [game]. Xếp hạng đội chỉ dùng ROI.' }] },
  { id: 'dat-nhat', nhom: 'Tổng quan', t: 'Quyết định nào đáng tiền nhất', sub: 'Đổi riêng từng quyết định về mức R1, giữ mọi thứ khác ở R2.', b: [
    { k: 'bars', t: 'Tác động lên ROI của từng quyết định (điểm %) [model]', unit: 'điểm', dp: 2, d: [['SAVE: Heavy', 'sal-promo-SAVE'], ['Dây chuyền TopSpeed 1', 'ops-line'], ['Convi: hứa giao 97%', 'sal-sl-Convi'], ['SAVE: hứa giao 96% thay 92%', 'sal-sl-SAVE'], ['Convi: Heavy', 'sal-promo-Convi'], ['Cam: safety stock 4,8 tuần', 'sc-ssn-Orange'], ['Super: hứa giao 96%', 'sal-sl-Super'], ['Cam: cam kết NCC 85%', 'pur-Orange'], ['Khách nhận nguyên pallet', 'sal-tu'], ['Orange 1L: chu kỳ 3 ngày', 'sc-int-Orange 1L'], ['Shelf life hứa 72%', 'sal-shelf'], ['PET: lot 0,1 tuần', 'sc-lot-PET'], ['Kho NL 400 chỗ', 'ops-rm'], ['Sáu safety stock TP', 'sc-ss'], ['Orange 1L: safety stock 3,1 tuần', 'sc-ss-Orange 1L'], ['Kiểm Pack + PET', 'ops-insp']].map(([l, i]) => ({ l, v: roi(i), tip: `Operating profit ${deur(dcOf(i).dOp)}, vốn ${deur(dcOf(i).dInv)}` })).sort((a, b) => b.v - a.v), note: 'Các cột không cộng lại thành tổng được, vì quyết định này làm thay đổi giá trị của quyết định kia. Hai cột Heavy là cận trên: model chưa tính nhu cầu giật mạnh hơn khi khuyến mãi.' }] },
  { id: 'bang-diem', nhom: 'Tổng quan', t: `Bảng điểm ${QUYET_DINH.length} quyết định`, sub: ['ĐÚNG', 'MỘT PHẦN', 'HÒA', 'SAI', 'CHƯA CHẤM ĐƯỢC'].map((c) => `${QUYET_DINH.filter((q) => q.cham === c).length} ${c.toLowerCase()}`).join(' · '), b: [
    { k: 'p', t: 'Chấm theo số thật của game trước, model sau. "Đúng" nghĩa là hướng đi đúng và có lợi, không phải là mức tốt nhất có thể.' }, { ...bangQD(QUYET_DINH, true) }] },
  { id: 'bon-loi', nhom: 'Tổng quan', t: 'Bốn chỗ làm sai, xếp theo tiền', b: [
    { k: 'table', h: ['Lỗi', 'Phòng', 'Mất bao nhiêu', 'Đáng lẽ'], r: [
      ['Hứa SAVE 96% khi chỉ giao nổi 95,0%', 'Sales', `Phạt €53.581 [game]. So với hứa 95%: mất ${eur(huaKhac('SAVE').muc.find((m) => m.p === 0.95)!.d)}, khoảng 0,7 điểm ROI [suy luận]`, 'Hứa 95%. Chỉ hứa 96 khi chắc giao trên 95,7%.'],
      ['Cắt tồn đệm C-power 1L, C-power PET, Mango PET, Mango 1L cùng lúc bật Heavy', 'Supply Chain', `Bốn mã này gây ${v((tut(cat) / tut(SKUS)) * 100, 0)}% cú tụt giao hàng của SAVE [suy luận]`, 'Giữ mức R1 (C-power PET tối đa 2,6 tuần vì vướng shelf life). Chỉ tốn khoảng €12.800 vốn tồn [suy luận].'],
      ['Tin số giao hàng của model dù R1 đã thấy nó đoán SAVE cao hơn 1,3 điểm', 'Cả đội, model', 'Là gốc của lỗi đầu tiên', 'Lệch lặp lại thì trừ thẳng vào mức hứa.'],
      ['Không tính trước phần tăng của điện, Other, phí kiểm hàng', 'Model', 'ROI báo cao hơn thật 1,46 điểm [suy luận]. Không làm mất tiền, chỉ làm kỳ vọng sai', 'Đã sửa thành luật trong model.']] },
    { k: 'p', t: `Nếu biết trước mức giao thật, hứa Super 97 / Convi 98 / SAVE 95 sẽ thêm khoảng **${eur(tongHk)}**, gần 1 điểm ROI. [suy luận] Nghĩa là chỉ riêng việc chọn số hứa, không cần giao tốt hơn, đã đáng khoảng một nửa khoảng cách tới đội đầu (${P(xh.topRoi)}).` }] },
  { id: 'chuoi-save', nhom: 'Tổng quan', t: 'Vì sao SAVE chỉ giao được 95%', sub: 'Mức giao của khách tính theo dòng đơn, nên mã nhỏ nặng bằng mã lớn.', b: [
    { k: 'dumb', t: 'SAVE: giao đủ theo dòng đơn từng sản phẩm, R1 và R2 [game]', d: SKUS.map((s) => ({ l: `${s} (${cat.includes(s) ? 'cắt đệm' : 'thêm đệm'})`, a: H(g1, 'SAVE', s), b: H(g2, 'SAVE', s) })), la: 'Round 1', lb: 'Round 2', ref: { v: 0.96, l: 'Mức hứa R2: 96%' } },
    { k: 'ul', t: [`Cộng cú tụt của 6 mã rồi chia 6 ra đúng ${v(tut(SKUS) / 6, 1)} điểm, bằng cú tụt của cả khách SAVE (96,4% → 95,0%). [suy luận]`, `Bốn mã bị cắt safety stock gây ${v(tut(cat) / 6, 2)} điểm trong đó. Nếu bốn mã giữ nguyên mức R1, SAVE giao khoảng ${v(95 + tut(cat) / 6, 1)}% và **không bị phạt**. [suy luận, là cận trên]`, 'C-power PET là bằng chứng rõ nhất: nhu cầu gần như không giật thêm, chỉ bị cắt đệm 2,7 → 2 tuần, mà tụt 2,5 điểm. Vitamin C, nguyên liệu riêng của nó, cũng không thiếu hơn R1 (đủ 98,1% → 98,4%). [game]', 'Orange PET thì ngược lại: Heavy, nhu cầu giật mạnh, nhưng rút chu kỳ còn 6 ngày và không cắt đệm, nên gần như không tụt. [game]'] },
    { k: 'box', tone: 'luu', t: `Chưa chứng minh được hoàn toàn. Khi thử trả cả sáu safety stock về R1, model chỉ thấy SAVE tăng ${v(-100 * dcOf('sc-ss').sl.SAVE, 2)} điểm. Hoặc model nhạy quá ít với đệm, hoặc phần lớn cú tụt là do đơn dồn cục. Đây là câu hỏi quan trọng nhất còn để ngỏ.` }] },
  { id: 'hua-bao-nhieu', nhom: 'Tổng quan', t: 'Nếu giao y như R2, mỗi khách nên hứa bao nhiêu', b: [
    { k: 'table', h: ['Hứa', ...['Super', 'Convi', 'SAVE'].map((c) => `${c} (giao ${pc(k2(c).slOrderLines)})`)], num: [1, 2, 3], r: [0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99].map((p, i) => [pc(p, 0), ...['Super', 'Convi', 'SAVE'].map((c) => { const h = huaKhac(c), m = h.muc[i]; const s = Math.abs(p - h.p0) < 1e-9 ? '0 (đã hứa)' : deur(m.d); return hkBest(c).p === p ? `**${s}**` : s; })]), note: 'Tiền thu thêm hoặc mất đi so với mức đã hứa. [suy luận] từ bảng giá của game và luật: giao thiếu thì giá tụt gấp đôi, giao dư chỉ được cộng một nửa. In đậm là mức tốt nhất.' },
    { k: 'ul', t: [`Luật này tính lại đúng thưởng/phạt game của cả 3 khách, cả 2 round. SAVE R2: luật ${eur(huaKhac('SAVE').luat)}, game ${eur(huaKhac('SAVE').game)}.`, 'Hứa 97% cho SAVE mất nhiều hơn hẳn hứa 95%: phía hứa cao dốc hơn phía hứa thấp.', 'R1 thì ngược lại: đội hứa 92% cho cả ba trong khi giao 96–99%, để lại hơn €160.000. R2 đã lấy phần lớn chỗ đó.'] }] },
  { id: 'lech-du-bao', nhom: 'Tổng quan', t: 'Lúc nộp model báo 32,25%, game ra 29,38%: 2,87 điểm lệch đi đâu', b: [
    { k: 'bars', t: 'Từ dự báo xuống kết quả (điểm ROI)', unit: 'điểm', dp: 2, d: [{ l: 'SAVE bị phạt thay vì được thưởng', v: -2.2 }, { l: 'Thiếu 3 luật: điện, Other, phí kiểm hàng', v: -1.46 }, { l: 'Kho TP: tràn và thời vụ cao hơn', v: -0.79 }, { l: 'Đoán sai tỷ lệ hàng loại, độ đúng hẹn NCC', v: -0.45 }, { l: 'Kho NL và các dòng nhỏ', v: 0.13 }, { l: 'Vốn tồn thấp hơn model', v: 0.18 }, { l: 'Hủy hàng ít hơn model', v: 0.34 }, { l: 'Heavy bán được nhiều hơn', v: 1.4 }], note: 'Tính bằng model bản lúc nộp (OFFICIAL_R2_ANALYSIS.md mục 9). Cộng lại −2,85, lệch 0,02 do làm tròn. [suy luận]' },
    { k: 'p', t: 'Trong 2,20 điểm của SAVE: khoảng 0,76 là model đoán lạc quan như đã làm ở R1, 0,73 là lỗi quyết định (hứa 96 thay vì 95), 0,72 là giao thấp hơn mức hợp lý có thể kỳ vọng, gồm may rủi và đơn dồn cục mà model chưa có.' }] },
  { id: 'so-dai', nhom: 'Tổng quan', t: 'So với các đội: dẫn đầu chi phí, còn thiếu doanh thu và dư tồn kho', b: [
    { k: 'table', h: ['Chỉ số', 'R0', 'R1', 'R2', 'Dải các đội (kém → tốt)'], num: [1, 2, 3, 4], r: [
      kpiRow('Operations', 'Production plan adherence', pc), kpiRow('Operations', 'Production costs (%)', pc), kpiRow('Purchasing', 'Raw material costs (%)', pc), kpiRow('Purchasing', 'Rejection components (%)', P), kpiRow('Purchasing', 'Availability components (%)', P), kpiRow('Sales', 'Revenue (customer)', eur), kpiRow('Sales', 'Profit (%)', pc), kpiRow('Sales', 'Shelf life customer (%)', pc), kpiRow('Supply Chain', 'Stock components (value)', eur), kpiRow('Supply Chain', 'Stock products (value)', eur), kpiRow('Supply Chain', 'Stock costs (%)', pc)], note: '[game]' },
    { k: 'ul', t: ['Tốt nhất dải: đạt kế hoạch sản xuất 94,3%. Chi phí nguyên liệu trên doanh thu còn tốt hơn cả đầu dải.', `Thiếu doanh thu: kém đầu dải ${eur(kpi('Sales', 'Revenue (customer)').bandHigh - rv)}.`, `Dư tồn kho: thành phẩm hơn đầu dải ${eur(f2('Stock') - kpi('Supply Chain', 'Stock components (value)').rounds['2'] - kpi('Supply Chain', 'Stock products (value)').bandHigh)}, nguyên liệu ${eur(kpi('Supply Chain', 'Stock components (value)').rounds['2'] - kpi('Supply Chain', 'Stock components (value)').bandHigh)}.`, 'Hàng tới tay khách già hơn phần lớn các đội (85,8% trong dải 84,1–93,3%), và hàng nguyên liệu bị loại gần cuối dải.'] }] },
];

const tongPhong: Record<string, Block[]> = {
  Purchasing: [
    { k: 'p', t: `Purchasing làm một việc chính: **hạ cam kết giao hàng của bốn NCC để mua rẻ hơn**. Cả bốn giao trễ hơn trước, nhưng nhờ Supply Chain tăng đệm nên hàng vẫn đủ ${pc(kpi('Purchasing', 'Availability components (%)').rounds['2'])}. Đáng khoảng ${dr(roi('all-pur'))} ROI [model].` },
    { k: 'table', h: ['Nguyên liệu (NCC)', 'Cam kết', 'Đúng hẹn thật R1 → R2', 'Bị loại R1 → R2', 'Đủ hàng R2', 'Tiền mua R1 → R2', 'Trong đó vận chuyển R2'], r: (['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C']).map((c, i) => [`${c} (${c2(c).supplier})`, ['87 → 82%', '93 → 88%', '88 → 85%', '98% giữ', '90 → 85%'][i], `${pc(c1(c).reliability)} → ${pc(c2(c).reliability)}`, `${pc(c1(c).rejection)} → ${pc(c2(c).rejection)}`, pc(c2(c).availability), `${eur(c1(c).purchaseValue)} → ${eur(c2(c).purchaseValue)}`, eur(c2(c).transport)]), note: '[game]' },
    { k: 'ul', t: ['Bốn NCC hạ tổng 18 điểm cam kết, đúng hẹn thật mất tổng 31 điểm: hạ 1 mất khoảng 1,7. [suy luận]', `Tiền mua tăng ${eur(fd('Purchase value'))} vì bán nhiều hơn, nhưng tính trên doanh thu thì giảm ${pc(kpi('Purchasing', 'Raw material costs (%)').rounds['1'])} → ${pc(kpi('Purchasing', 'Raw material costs (%)').rounds['2'])}. [game]`, 'Hạng 2 của phòng đo bằng giá mua, nên đừng coi đó là bằng chứng nên hạ tiếp.'] }],
  Operations: [
    { k: 'p', t: `Operations đổi một thứ lớn, **dây chuyền TopSpeed 1**, và giữ nguyên gói năng lực của R1. Cược này thắng: bớt €80.000 lương mà máy không hỏng nặng. Phòng đáng khoảng ${dr(roi('all-ops'))} [model].` },
    { k: 'table', h: ['Chỉ số', 'R1 (Swiss Fill 1)', 'R2 (TopSpeed 1)'], num: [1, 2], r: [
      ['Chạy, giờ/tuần', v(g1.line.run), v(g2.line.run)], ['Đổi hàng, giờ/tuần', v(g1.line.changeover), v(g2.line.changeover)], ['Hỏng (gồm bảo trì), giờ/tuần', v(g1.line.breakdown), v(g2.line.breakdown)], ['Trống, giờ/tuần', v(g1.line.unused), v(g2.line.unused)], ['Tăng ca, giờ/tuần', v(g1.line.overtime), v(g2.line.overtime)], ['Đạt kế hoạch sản xuất', pc(g1.line.adherence), pc(g2.line.adherence)], ['Hao đầu mẻ', eur(g1.line.startupLoss), eur(g2.line.startupLoss)],
      ['Chi phí sản xuất', eur(f1('Production costs')), eur(f2('Production costs'))], ['Kho NL: đầy / tràn', `${pc(g1.warehouses.rm.cubeUtilization)} / ${pc(g1.warehouses.rm.overflow)}`, `${pc(g2.warehouses.rm.cubeUtilization)} / ${pc(g2.warehouses.rm.overflow)}`], ['Kho TP: đầy / tràn', `${pc(g1.warehouses.fg.cubeUtilization)} / ${pc(g1.warehouses.fg.overflow)}`, `${pc(g2.warehouses.fg.cubeUtilization)} / ${pc(g2.warehouses.fg.overflow)}`], ['Nhân công kho + kiểm hàng', eur(f1('Handling costs')), eur(f2('Handling costs'))]], note: '[game]' },
    { k: 'line', t: 'Kho thành phẩm R2: số pallet mỗi ngày so với sức chứa', y: fgPallets, ref: { v: 1425, l: 'Sức chứa 1.425' }, x: 'Ngày trong round', note: '[suy luận] từ tồn theo ngày của game × nhu cầu ÷ số chai mỗi pallet. Trung bình 1.259, sát số game 1.268.' },
    { k: 'p', t: 'Kho không chật quanh năm. Nó chật trong vài đợt, và €3 mỗi pallet mỗi ngày tính đúng vào những đợt đó. Nhân công kho cũng vậy.' }],
  Sales: [
    { k: 'p', t: `Sales đóng góp lớn nhất, khoảng ${dr(roi('all-sal'))} [model]. Hai đòn chính: **hứa giao và hứa tươi cao hơn để được giá tốt**, và **khuyến mãi Heavy cho hai khách "value for money"**. Một lỗi đắt: hứa SAVE quá tay 1 điểm.` },
    { k: 'table', h: ['Khách', 'Hứa giao', 'Giao thật R1 → R2', 'Contract index', 'Hợp đồng R1 → R2', 'Thưởng/phạt R1 → R2', 'Thực thu tăng'], r: ['Super', 'Convi', 'SAVE'].map((c) => [c, `${g1.decisions.sales[c]['Service level (%)']} → ${g2.decisions.sales[c]['Service level (%)']}%`, `${pc(k1(c).slOrderLines)} → ${pc(k2(c).slOrderLines)}`, `${nf(g1.decisions.sales[c]['Contract index'], 4)} → ${nf(g2.decisions.sales[c]['Contract index'], 4)}`, `${eur(k1(c).contracted)} → ${eur(k2(c).contracted)}`, `${eur(k1(c).bonus)} → ${eur(k2(c).bonus)}`, eur(k2(c).revenue - k1(c).revenue)]), note: '[game]' },
    { k: 'cols', t: 'Khách đặt Orange 1L theo tuần trong R2 (nghìn chai) [game]', d: g2.weeklyDemand['Orange 1L'].map((x: number, i: number) => ({ l: String(i + 1), v: x / 1000 })), ref: { v: p2('Orange 1L').demandPerWeek / 1000, l: `Trung bình ${nf(p2('Orange 1L').demandPerWeek / 1000)}` }, note: 'Tuần 5 và tuần 21 gấp hơn 3 lần bình thường. Tồn đệm 3,1 tuần không đủ cho kiểu đơn này, và kế hoạch sản xuất bị khóa 3 tuần.' }],
  'Supply Chain': [
    { k: 'p', t: `Supply Chain làm hai việc ngược hướng. **Tăng đệm nguyên liệu là đúng**, đáng ${dr(roi('sc-nl'))} vì che cho NCC giao trễ. **Bớt đệm thành phẩm là sai**, ${dr(roi('sc-ss'))} và nhiều khả năng còn tệ hơn model thấy. Rút chu kỳ sản xuất đáng ${dr(roi('sc-int'))}. Cả phòng khoảng ${dr(roi('all-sc'))}. [model]` },
    { k: 'table', h: ['Sản phẩm', 'Production interval (ngày)', 'Safety stock (tuần)', 'Giao đủ R1 → R2', 'Hủy R1 → R2', 'Tồn (tuần) R1 → R2', 'Số lô R1 → R2'], r: SKUS.map((s, i) => [s, ['4 → 3', '6', '15 → 14', '8 → 6', '15', '10'][i], ['2,8 → 3,1', '2,5 → 2,1', '2,2 → 1,8', '2 → 2,1', '2,7 → 2', '2,4 → 2'][i], `${pc(p1(s).slOrderLines)} → ${pc(p2(s).slOrderLines)}`, `${pc(p1(s).obsolete)} → ${pc(p2(s).obsolete)}`, `${v(p1(s).stockWeeks)} → ${v(p2(s).stockWeeks)}`, `${v(p1(s).batches)} → ${v(p2(s).batches)}`]), note: '[game]. Giao đủ tính theo dòng đơn.' },
    { k: 'table', h: ['Nguyên liệu', 'Safety stock (tuần)', 'Lot size (tuần)', 'Tồn (tuần) R1 → R2', 'Giá trị tồn R1 → R2', 'Đủ hàng R1 → R2', 'Số lần giao R1 → R2'], r: ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'].map((c, i) => [c, ['2,1 → 3,1', '1,4', '4 → 4,8', '4,6 → 4', '4,4 → 5'][i], ['1,2', '0,3 → 0,1', '0,5', '2,6', '2,1 → 2'][i], `${v(c1(c).stockWeeks)} → ${v(c2(c).stockWeeks)}`, `${eur(c1(c).stockValue)} → ${eur(c2(c).stockValue)}`, `${pc(c1(c).availability)} → ${pc(c2(c).availability)}`, `${v(c1(c).orderLines)} → ${v(c2(c).orderLines)}`]), note: '[game]' },
    { k: 'ul', t: [`Bốn mã bị cắt đệm đều giao tụt. Hai mã được thêm đệm: Orange PET tăng, Orange 1L vẫn tụt vì tuần 21 gấp 3,5 lần.`, 'Hạng 63 của phòng đo bằng giá trị tồn kho. Đua hạng này bằng cách cắt đệm sẽ kéo ROI cả đội xuống.'] }],
};

const phongSlides: Slide[] = PHONG.flatMap((p) => [
  { id: `phong-${p.toLowerCase().replace(' ', '-')}`, nhom: p, t: `${p}: tổng quan`, sub: `Hạng riêng R2: ${xh.departments[p].ofRound2}`, b: [...tongPhong[p], { k: 'h', t: 'Các quyết định của phòng' } as Block, bangQD(S(p))] },
  ...S(p).map((q): Slide => ({ id: q.id, nhom: p, t: q.ten, b: [{ k: 'qd', q }] })),
]);

const model: Slide[] = [
  { id: 'model-chay', nhom: 'Model', t: 'Model tính ROI như thế nào', sub: 'Mỗi lần sửa một ô, cả chuỗi này chạy lại.', b: [
    { k: 'ol', t: ['**Nhu cầu**: lượng gốc từng khách × sản phẩm, cộng phần bán thêm do khuyến mãi. Forecast lệch thì tồn và đặt hàng lệch theo.', '**Nguyên liệu**: safety stock, lot size, trade unit, độ đúng hẹn NCC → tồn, số chuyến, xác suất thiếu.', '**Dây chuyền**: production interval → số lô → giờ đổi hàng; cộng giờ chạy, hỏng, bảo trì so với giờ ca → tỷ lệ đạt kế hoạch.', '**Giao hàng**: safety stock TP + đạt kế hoạch + thiếu nguyên liệu → mức giao từng sản phẩm → trung bình theo dòng đơn ra mức giao từng khách.', '**Doanh thu**: giá theo contract index. Giao thiếu so với hứa thì giá tụt gấp đôi, giao dư được cộng một nửa.', '**Kho và hàng hủy**: diễn lại 130 ngày để ra ngày đỉnh, tràn, thời vụ; tuổi hàng so với shelf life hứa → hủy.', '**Tài chính**: cộng từng dòng lãi lỗ và vốn → ROI.'] },
    { k: 'box', tone: 'luu', t: 'Model neo vào số Round 0: không đổi gì thì ra đúng Round 0. Nó tính phần **chênh** do quyết định, nên càng xa Round 0 càng dễ lệch.' }] },
  { id: 'model-sua', nhom: 'Model', t: 'Lần này sửa thêm 4 lỗi, tổng sai số giảm một phần tư', sub: 'Cộng 5 luật đã bật hôm 19/12.', b: [
    { k: 'pair', t: 'Tổng độ lệch tuyệt đối mọi dòng tiền so với game (nghìn €) [model]', unit: 'nghìn €', la: 'Trước 22/12', lb: 'Sau 22/12', d: RND.map((r) => ({ l: VN[r], a: BTr('truoc', r).tongLech / 1000, b: BTr('sau', r).tongLech / 1000 })), note: `Cộng 4 round: ${eur(RND.reduce((a, r) => a + BTr('truoc', r).tongLech, 0))} → ${eur(RND.reduce((a, r) => a + BTr('sau', r).tongLech, 0))}.` },
    { k: 'table', h: ['Round', 'ROI game', 'ROI model trước', 'ROI model sau', 'Lệch trước → sau (điểm)'], num: [1, 2, 3, 4], r: RND.map((r) => [VN[r], P(BTr('sau', r).roiGame), P(BTr('truoc', r).roiModel), P(BTr('sau', r).roiModel), `${dd(le(r, 'truoc'))} → ${dd(le(r, 'sau'))}`]), note: 'Dùng số NCC thật. Thử nghiệm R2 lệch hơn trước một chút (0,40 → 0,72): cái giá phải trả, ghi ra để biết.' },
    { k: 'table', h: ['Lỗi', 'Sai thế nào', 'Bằng chứng', 'Sửa'], r: [
      ['Tồn kho TP theo ngày quá phẳng', 'Đoán trung bình đúng nhưng không có ngày đỉnh, nên báo tràn kho thấp 4–6 lần', 'Dao động ngày: game 261 và 312 pallet, model 159 và 142 (R1, R2)', `Hệ số lô: mũ 1 → 0,5. Lệch tràn kho R2 ${vd('official R2', 'Overflow FG', 'truoc')} → ${vd('official R2', 'Overflow FG', 'sau')}`],
      ['Hàng hủy đoán quá cao', 'Rút chu kỳ sản xuất làm hàng tươi hơn mức model tin', 'Từng sản phẩm, 4 round', `Mũ 0,35 → 0,5. Lệch scrap R2 ${vd('official R2', 'Costs of scrap', 'truoc')} → ${vd('official R2', 'Costs of scrap', 'sau')}`],
      ['Tồn nguyên liệu không hụt khi NCC trễ', 'NCC trễ thì đệm bị ăn bớt, model vẫn tính đủ', '20 điểm đo: 5 nguyên liệu × 4 round', 'Thêm hệ số 0,4. Dữ liệu gợi ý 0,75 nhưng mức đó làm round khác xấu đi'],
      ['Giờ đổi hàng bị coi như máy hỏng', 'Đổi hàng nằm trong kế hoạch, không phá kế hoạch như hỏng máy', 'R1 → R2 đổi hàng tăng 9,5 → 14,9 giờ mà đạt kế hoạch vẫn 94,0 → 94,3%', 'Trọng số 1 → 0,75']] }] },
  { id: 'model-truoc', nhom: 'Model', t: 'Năm luật tìm ra từ số Round 2, đã bật từ 19/12', b: [
    { k: 'table', h: ['Luật', 'Bằng chứng', 'Trước đây model làm gì', 'Lệch ở R2'], r: [
      ['Mức giao của khách = trung bình theo **dòng đơn**', '6 round, sai số 1,22 → 0,27 điểm', 'Tính theo số chai, nên mã lớn che mã nhỏ', 'Báo SAVE 97,3% thay vì 95,0%'],
      ['Other = €67.750 + 3% × doanh thu hợp đồng', '6 round, lệch không quá €0,3', 'Giữ nguyên số R0', '€21.914'],
      ['Điện = €0,030 × số lít', '6 round, 3 dây chuyền, lệch không quá 0,3%', 'Tính theo giờ chạy', '€26.583'],
      ['Kiểm hàng = 2 giờ × €42 × số lần giao', '2 round, lệch không quá €2', 'Không có dòng này', '€5.403'],
      ['Heavy cho khách "value for money" bán thêm 8–11%', '9 cặp khách × sản phẩm', 'Đoán 7,0–8,9%', 'Doanh thu thiếu khoảng €71.000']] }] },
  { id: 'model-con', nhom: 'Model', t: 'Model còn sai ở đâu, và khi đọc số phải cộng trừ thế nào', b: [
    { k: 'table', h: ['Chỗ sai', 'R1 (model − game)', 'R2 (model − game)', 'Khi dùng cho R3'], r: ([
      ['ROI', () => `${dd(le('official R1', 'sau'))} điểm`, () => `${dd(le('official R2', 'sau'))} điểm`, 'Đây là độ lệch khi đã biết kết quả. Dự báo trước khi nộp phải chừa 3–4 điểm, xem bảng dưới'],
      ['Mức giao Convi', () => `${dd(100 * (BTr('sau', 'official R1').sl.Convi.model - BTr('sau', 'official R1').sl.Convi.game), 1)} điểm`, () => `${dd(100 * (BTr('sau', 'official R2').sl.Convi.model - BTr('sau', 'official R2').sl.Convi.game), 1)} điểm`, 'Cộng khoảng 1,3 điểm rồi mới chọn mức hứa'],
      ['Mức giao SAVE', () => `${dd(100 * (BTr('sau', 'official R1').sl.SAVE.model - BTr('sau', 'official R1').sl.SAVE.game), 1)} điểm`, () => `${dd(100 * (BTr('sau', 'official R2').sl.SAVE.model - BTr('sau', 'official R2').sl.SAVE.game), 1)} điểm`, 'Khớp, nhưng vẫn chừa nửa điểm khi hứa'],
      ['Đạt kế hoạch sản xuất', () => `${dd(100 * (BTr('sau', 'official R1').adherence.model - BTr('sau', 'official R1').adherence.game), 1)} điểm`, () => `${dd(100 * (BTr('sau', 'official R2').adherence.model - BTr('sau', 'official R2').adherence.game), 1)} điểm`, 'Model bi quan. Đừng thêm ca chỉ vì con số này'],
      ['Tiền mua nguyên liệu', () => vd('official R1', 'Purchase value (Σ NCC)', 'sau'), () => vd('official R2', 'Purchase value (Σ NCC)', 'sau'), 'Heavy thì model mua thiếu: cộng thêm 1–2%'],
      ['Thời vụ kho TP', () => vd('official R1', 'Outbound flexible', 'sau'), () => vd('official R2', 'Outbound flexible', 'sau'), 'Ngược chiều hai round, chưa hiểu. Đừng tin số này'],
      ['Thời vụ kho NL', () => vd('official R1', 'Inbound flexible', 'sau'), () => vd('official R2', 'Inbound flexible', 'sau'), 'Luôn thiếu: cộng khoảng €6.500'],
      ['Hàng hủy', () => vd('official R1', 'Costs of scrap', 'sau'), () => vd('official R2', 'Costs of scrap', 'sau'), 'Hơi cao']] as [string, () => string, () => string, string][]).map(([a, b, c, e]) => [a, b(), c(), e]), note: 'Dùng số NCC thật. [model]' },
    { k: 'h', t: 'Dự báo trước khi nộp thì lệch lớn hơn nhiều' },
    { k: 'table', h: ['Round chính thức', 'Model báo lúc nộp', 'Game ra', 'Lệch'], num: [1, 2, 3], r: [['R1', '18,44%', P(f1('ROI')), '−4,09 điểm'], ['R2', '32,25%', P(f2('ROI')), '+2,87 điểm']], note: 'Mới có hai lần và ngược chiều nhau. Bước nhảy R1 → R2: game +6,85 điểm, model trước 22/12 +7,25, model sau 22/12 +8,67. Tức là bản mới khớp từng round hơn nhưng đoán bước nhảy kém hơn. So phương án R3 thì nên chạy cả hai bản và chọn phương án thắng ở cả hai.' },
    { k: 'h', t: 'Thứ model chưa có, nên quyết định phải tự nghĩ thêm' },
    { k: 'ul', t: ['Khuyến mãi Heavy làm đơn giật mạnh hơn. Mới có một round Heavy nên chưa đủ bằng chứng để đưa vào.', 'Pack và PET bị loại nhiều hơn từ R2, do kiểm hàng hoặc do dung sai Narrow của TopSpeed 1: hai thứ đổi cùng lúc nên chưa tách được.', 'Số lần giao PET thật (39) cao hơn model.', 'Frozen period, và đơn dồn vào một tuần.', 'Số lô thật ít hơn lý thuyết khi chu kỳ sản xuất rất ngắn.'] }] },
];

const baiHoc: Slide[] = [
  { id: 'bai-hoc', nhom: 'Bài học', t: 'Mười điều rút ra cho Round 3', sub: 'Đây là bài học, chưa phải kế hoạch: chưa có file dữ liệu R3.', b: [
    { k: 'ol', t: ['**Mức hứa giao là ô nhạy nhất.** Phạt nặng gấp 4 thưởng, nên phân vân thì hứa thấp một nấc. SAVE hứa 96 chỉ khi chắc giao trên 95,7%.', '**Bật Heavy thì không cắt tồn đệm.** Sales bấm khuyến mãi thì Supply Chain phải được báo trước khi chốt safety stock.', '**Mã nhỏ quan trọng ngang mã lớn** trong mức giao của khách. Thêm đệm cho mã nhỏ rẻ nhất.', '**Mẫu chạy tốt là Orange PET**: rút chu kỳ, giữ đệm.', '**Giữ TopSpeed 1, 4 ca, SMED, tăng tốc, bảo trì nhẹ, training.** Gói này đã đứng đầu dải.', '**NCC đã xuống 72–79% đúng hẹn.** Đừng hạ cam kết tiếp; PET đáng thử nâng lại.', '**Kho tính tiền theo ngày đỉnh.** Muốn giảm tiền kho thì giảm đỉnh, đừng chỉnh vài chục chỗ.', '**Bán thêm €100 thì mất €3 vào Other** và €0,03 tiền điện mỗi lít. Tính lãi khuyến mãi phải trừ hai khoản này.', '**Hạng từng phòng không phải ROI.** Purchasing hạng 2 và Supply Chain hạng 63 cùng nằm trong một bộ quyết định ăn khớp nhau.', '**Sai lệch model lặp lại hai round thì phải trừ vào quyết định**, không chỉ ghi chú.'] }] },
  { id: 'cho-r3', nhom: 'Bài học', t: 'Cơ hội còn lại, và thứ chưa biết', b: [
    { k: 'table', h: ['Cơ hội', 'Cỡ khoảng', 'Chắc tới đâu'], r: [
      ['Chọn đúng mức hứa ba khách', `${eur(tongHk)}, gần 1 điểm ROI`, 'Luật chắc; mức giao thật thì phải đoán'],
      ['Trả đệm bốn mã về mức R1', `SAVE có thể giao khoảng ${v(95 + tut(cat) / 6, 1)}%, tránh phạt €53.581`, 'Cận trên. Model thấy ít hơn nhiều'],
      ['Tự thổi chai PET (lựa chọn mới trong Inbox)', 'Nửa tiền vật tư PET là €104.310, khoảng 2,8 điểm ROI trước chi phí', 'Thiếu dữ liệu: chưa có phí máy, vốn, công suất'],
      ['Doanh thu kém đầu dải', eur(kpi('Sales', 'Revenue (customer)').bandHigh - rv), 'Chưa biết các đội kia làm cách nào'],
      ['Deadline SAVE 20.00 → 17.00', 'thiếu dữ liệu', 'Chưa từng thử ở vòng chính thức'],
      ['Frozen period khác 3 tuần', 'thiếu dữ liệu', 'Chưa từng thử']] },
    { k: 'p', t: 'Các lựa chọn khác Inbox nhắc tới mà chưa có số: VMI cho khách, MCC, supplier development, VMI với NCC, promotion horizon, thuê ngoài kho thành phẩm. Chờ file R3.' }] },
];
export const SLIDES: Slide[] = [...tongQuan, ...phongSlides, ...model, ...baiHoc];
