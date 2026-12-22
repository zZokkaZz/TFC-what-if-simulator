/** File MD tự đủ để đưa cho Gemini: bối cảnh, model, số liệu, phân tích, câu hỏi. Dùng chung nội dung với HTML. */
import { GON } from './html';
import type { QD } from './quyet-dinh';
import { dcOf, PHONG, SLIDES, type Block } from './slides';
import { SKUS, coeffs, d, dcRows, dd, deur, eur, fgPallets, g1, g2, nf, p1, p2, pc, v } from './so';

const D = d as any;
const o = (x: string) => x.replace(/\|/g, '/').replace(/\n/g, ' ');
export const tbl = (h: string[], r: string[][]) => `| ${h.map(o).join(' | ')} |\n|${h.map(() => '---').join('|')}|\n${r.map((c) => `| ${c.map((x) => o(String(x))).join(' | ')} |`).join('\n')}\n`;
const ul = (t: string[], n = false) => `${t.map((x, i) => `${n ? `${i + 1}.` : '-'} ${x}`).join('\n')}\n`;
const qd = (q: QD) => `**Chấm: ${q.cham}.** ${q.chamVi}\n\n${tbl(['Ô trong game', 'Round 1', 'Round 2'], q.o)}\n**Vì sao chọn (theo ghi chép lúc nộp):**\n\n${ul(q.viSao)}\n**Kết quả:**\n\n${ul(q.ketQua)}\n${q.dc.length ? `**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):\n\n${tbl(['Phương án kia', 'ROI (điểm)', 'Operating profit', 'SL khách đổi (Super / Convi / SAVE, điểm)', 'Dòng tiền đổi nhiều nhất'], q.dc.map(dcOf).map((r) => [`${r.o}: ${r.tu} thay vì ${r.den}`, dd(100 * r.dRoi, 2), deur(r.dOp), ['Super', 'Convi', 'SAVE'].map((c) => dd(100 * r.sl[c], 2)).join(' / '), r.dong.slice(0, 5).map((l) => `${GON(l.label)} ${deur(l.d)}`).join('; ')]))}\n` : ''}**Rút kinh nghiệm:**\n\n${ul(q.hoc)}`;
export const blk = (b: Block): string => {
  switch (b.k) {
    case 'p': return `${b.t}\n`; case 'h': return `**${b.t}**\n`; case 'ul': return ul(b.t); case 'ol': return ul(b.t, true); case 'box': return `> ${b.t}\n`;
    case 'table': return tbl(b.h, b.r) + (b.note ? `\n${b.note}\n` : '');
    case 'stats': return tbl(['Chỉ số', 'Round 2 [game]', 'So sánh'], b.r.map((s) => [s.l, s.v, s.s]));
    case 'bars': return `**${b.t}**\n\n${tbl(['Mục', b.unit, 'Chi tiết'], b.d.map((x) => [x.l, dd(x.v, b.dp), x.tip ?? '']))}${b.note ? `\n${b.note}\n` : ''}`;
    case 'cols': return `**${b.t}**\n\n${b.d.map((x) => `T${x.l}: ${nf(x.v, 1)}`).join(' · ')}\n${b.note ? `\n${b.note}\n` : ''}`;
    case 'line': return `**${b.t}** (${b.ref.l}). ${b.note ?? ''}\n\nTheo ngày 1 → 130: ${b.y.map((x) => Math.round(x)).join(', ')}\n`;
    case 'dumb': return `**${b.t}** (${b.ref.l})\n\n${tbl(['Sản phẩm', b.la, b.lb, 'Đổi (điểm)'], b.d.map((x) => [x.l, pc(x.a), pc(x.b), dd(100 * (x.b - x.a), 1)]))}`;
    case 'pair': return `**${b.t}**\n\n${tbl(['', b.la, b.lb], b.d.map((x) => [x.l, nf(x.a, 1), nf(x.b, 1)]))}${b.note ? `\n${b.note}\n` : ''}`;
    case 'qd': return qd(b.q);
  }
};
export const nhom = (n: string, lv = '###') => SLIDES.filter((s) => s.nhom === n).map((s) => `${lv} ${s.t}\n\n${s.sub ? `${s.sub}\n\n` : ''}${s.b.map(blk).join('\n')}`).join('\n');
const val = (x: any) => (x === true ? 'Yes' : x === false ? 'No' : typeof x === 'number' ? String(x).replace('.', ',') : String(x));
const fin = () => tbl(['Dòng', 'R1 [game]', 'R2 [game]', 'Thay đổi'], g2.finance.map((r: any) => [`${'  '.repeat(Math.max(0, (r.level ?? 1) - 1)).replace(/ /g, '· ').trim()} ${r.label}${r.parent ? ` (${r.parent})` : ''}`.trim(), r.label === 'ROI' ? pc(r.r1, 2) : eur(r.r1), r.label === 'ROI' ? pc(r.r2, 2) : eur(r.r2), r.label === 'ROI' ? `${dd(100 * r.diff, 2)} điểm` : deur(r.r2 - r.r1)]));
const opsR0 = D.ops.decisions, scR0 = D.supplyChain;
export function quyetDinh() {
  const chon = (o: any, ...ks: string[]) => { for (const k of ks) if (k in o) return val(o[k]); return 'thiếu dữ liệu'; };
  const R = 'Raw materials warehouse: ', F = 'Finished goods warehouse: ', F2 = 'Finished goods warehouse (DC Netherlands): ', L = 'Line settings: ', G0 = 'General settings: ';
  const n1 = 'Number of pallet locations', n2 = 'Number of permanent employees (FTE)';
  const hang: [string, any, string[]][] = [['Kho NL: số chỗ', opsR0.rmPalletLocations, [R + n1]], ['Kho NL: FTE', opsR0.rmFte, [R + n2]], ['Kho NL: intake (ngày)', opsR0.intakeDays, [`${R}Intake time (days)`]], ['Máy trộn', opsR0.mixer, ['Mixer']],
    ['Dây chuyền', opsR0.bottlingLine, [`${L}Bottling line`]], ['Số ca', opsR0.shifts, [`${L}Number of shifts`]], ['SMED', opsR0.smed, [`${L}SMED action`]], ['Increase speed', opsR0.increaseSpeed, [`${L}Increase speed`]], ['Preventive maintenance', opsR0.preventiveMaintenance, [`${G0}Preventive maintenance`]], ['Training sửa hỏng', opsR0.breakdownTraining, [`${G0}Solve breakdowns training`]],
    ['Kho TP: số chỗ', opsR0.fgPalletLocations, [F + n1, F2 + n1]], ['Kho TP: FTE', opsR0.fgFte, [F + n2, F2 + n2]]];
  const ncc = ['Tight', 'Transparant', 'Squeeze', 'Bio Mango', 'C Plus Plus'];
  let s = `**Operations**\n\n${tbl(['Ô', 'R0', 'R1', 'R2'], [...hang.map(([t, r0, ks]) => [t, r0 === undefined || r0 === null ? 'thiếu dữ liệu' : val(r0), chon(g1.decisions.ops, ...ks), chon(g2.decisions.ops, ...ks)]), ...ncc.map((n) => [`Kiểm hàng ${n}`, "—", chon(g1.decisions.ops, `Raw materials inspection: ${n}`), chon(g2.decisions.ops, `Raw materials inspection: ${n}`)])])}\nR0 mua một phần từ NCC khác nên không so ô kiểm hàng. Cả 6 SKU chạy trên một máy trộn và một dây chuyền ở cả ba round.\n\n`;
  const cs = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'], f = (x: any, a: string, b: string) => `${v(x[a], 1)} / ${v(x[b], 1)}`;
  s += `**Supply Chain, nguyên liệu** (safety stock / lot size, tuần)\n\n${tbl(['Nguyên liệu', 'R0', 'R1', 'R2'], cs.map((c) => [c, f(scR0.components.find((x: any) => x.component === c), 'safetyStockWeeks', 'lotSizeWeeks'), f(g1.decisions.sc.components[c], 'safetyStockWeeks', 'lotSizeWeeks'), f(g2.decisions.sc.components[c], 'safetyStockWeeks', 'lotSizeWeeks')]))}\n`;
  s += `**Supply Chain, thành phẩm** (production interval ngày / safety stock tuần). Frozen period 3 tuần ở cả ba round.\n\n${tbl(['Sản phẩm', 'R0', 'R1', 'R2'], SKUS.map((k) => { const h = (x: any) => `${x.productionIntervalDays} / ${v(x.safetyStockWeeks, 1)}`; return [k, h(scR0.products.find((x: any) => x.sku === k)), h(g1.decisions.sc.products[k]), h(g2.decisions.sc.products[k])]; }))}\n`;
  for (const [n, G] of [['R1', g1], ['R2', g2]] as const) {
    const pk = Object.keys(G.decisions.purchasing.PET); s += `**Purchasing ${n}**\n\n${tbl(['Ô', ...cs], pk.map((k) => [k, ...cs.map((c) => val(G.decisions.purchasing[c][k] ?? '—'))]))}\n`;
    const sk = Object.keys(G.decisions.sales.SAVE); s += `**Sales ${n}**\n\n${tbl(['Ô', 'Super', 'Convi', 'SAVE'], sk.map((k) => [k, ...['Super', 'Convi', 'SAVE'].map((c) => val(G.decisions.sales[c][k] ?? '—'))]))}\n`;
  }
  return s + `Forecast R1: 0% mọi SKU. R2: +5% mọi SKU. Shortage rule: Proportional cả hai round. Convi chỉ mua 3 SKU PET; Super và SAVE mua cả 6.\n`;
}
export const coefTbl = () => tbl(['Hệ số', 'Giá trị', 'Ý nghĩa', 'Trạng thái'], Object.entries<any>(coeffs).filter(([k, x]) => !(k.startsWith('salesCiPer') && x.value === 0)).map(([k, x]) => [`\`${k}\``, val(x.value), x.label, x.status]));
export const skuData = () => tbl(['SKU', 'Nhu cầu gốc/tuần', 'Lít/chai', 'Chai/pallet', 'Giá gốc', 'Công thức mỗi chai'], D.products.map((p: any) => [`${p.key} (${p.name})`, nf(p.demandPerWeek), val(p.litersPerUnit), nf(p.unitsPerPallet), `€${val(p.basePrice)}`, Object.entries(p.bom).filter(([, x]) => (x as number) > 0).map(([k, x]) => `${k} ${val(x)}`).join(', ')]));
export const custSku = () => tbl(['Khách', 'SKU', 'Nhu cầu/tuần R2', 'Bán thêm do KM R2', 'SL dòng đơn R1', 'SL dòng đơn R2'], g2.customerProducts.map((x: any) => { const a = g1.customerProducts.find((y: any) => y.customer === x.customer && y.sku === x.sku); return [x.customer, x.sku, nf(x.demandPerWeek), pc(x.promoExtra), pc(a.slOrderLines), pc(x.slOrderLines)]; }));
export const lineTbl = () => tbl(['Dây chuyền', 'L/giờ', 'Người/ca', 'Phí năm', 'Vốn', 'Đổi vị (giờ)', 'Đổi cỡ (giờ)', 'Tolerance', 'Start-up loss'], (D.ops.lines ?? D.ops.bottlingLines).map((l: any) => [l.name, nf(l.speedLph), l.workersPerShift, eur(l.annualFee), eur(l.investment), l.formulaChangeoverH, l.sizeChangeoverH, l.tolerance, pc(l.startupLoss, 0)]));
const weekly = () => SKUS.map((s) => `- ${s} R1: ${g1.weeklyDemand[s].map((x: number) => Math.round(x)).join(', ')}\n- ${s} R2: ${g2.weeklyDemand[s].map((x: number) => Math.round(x)).join(', ')}`).join('\n');
const stockD = () => SKUS.map((s) => `- ${s}: ${g2.dailyStockWeeks.products[s].slice(-130).filter((_: number, i: number) => i % 5 === 0).map((x: number) => nf(x, 1)).join(' ')}`).join('\n');

export function dungMd() {
  const all = tbl(['Phòng', 'Đổi', 'Từ (phương án kia)', 'Đã chọn', 'Loại', 'ROI (điểm)', 'OP', 'Vốn'], dcRows.map((r) => [r.phong, r.o, r.tu, r.den, r.kieu === 've-R1' ? 'trả về R1' : 'thử mức khác', dd(100 * r.dRoi, 2), deur(r.dOp), deur(r.dInv)]));
  return `# The Fresh Connection, Team 102: mổ xẻ Round 2 và model, từ A đến Z

Tài liệu này để Gemini đọc và **cùng phân tích**. Nó tự đủ: không cần file nào khác. Viết ngày 22/12/2026, sau khi có kết quả Round 2 và sau khi sửa model lần ba.

## 0. Việc cần Gemini làm

Bạn là người phản biện độc lập. Hãy đọc hết, rồi trả lời theo mục 9 và mục 10. Yêu cầu chính:

1. Giải thích **vì sao từng quyết định Round 2 của từng phòng dẫn tới kết quả như vậy**, và chỗ nào sai.
2. Chỉ ra **model của đội sai ở đâu**, sửa thế nào, bằng chứng gì.
3. **Đừng đồng ý cho xong.** Phần phân tích ở mục 6 và 7 là ý kiến của Claude. Chỗ nào suy luận yếu, nhầm tương quan với nhân quả, hoặc tính sai thì nói thẳng.

Luật bắt buộc khi trả lời:

- **Không bịa số.** Chỉ dùng số trong file này, hoặc phép tính ghi rõ công thức. Không có thì viết "thiếu dữ liệu".
- Mỗi con số ghi nguồn: **[game]** số kết quả game, **[model]** số model của đội, **[suy luận]** phép tính trên số game, **[luật]** luật game.
- Không trình bày số model như sự thật. Game chỉ chạy một lần mỗi round, không có đối chứng.
- Đây là bài thi thật. Chưa có dữ liệu Round 3, nên **không đưa bộ quyết định R3 hoàn chỉnh**; chỉ nêu bài học, phép thử và thứ cần đo.
- Trả lời bằng tiếng Việt, giữ nguyên thuật ngữ game tiếng Anh. Số kiểu Việt Nam: dấu chấm ngăn nghìn, dấu phẩy thập phân.

## 1. Trò chơi

The Fresh Connection là game chuỗi cung ứng: một công ty nước ép, bốn phòng (Purchasing, Operations, Sales, Supply Chain), xếp hạng bằng ROI. Một round là 6 tháng = 26 tuần = 130 ngày làm việc. Chi phí ghi theo năm thì chia 2 cho một round. Tồn kho đầu mỗi round do game đặt lại, không mang từ round trước.

- ROI = Operating profit ÷ Investment.
- Operating profit = Realized revenue − mua nguyên liệu − sản xuất − indirect cost (overhead, kho, nhân công kho, hành chính, phân phối, dự án, lãi).
- Investment = Fixed + Machines + Stock + Payment terms (phải thu − phải trả, có thể âm).
- Đội xếp hạng bằng ROI round cao nhất hoặc ROI trung bình có trọng số. Trọng số: R2 1,0 · R3 1,5 · R4 2,0.

Diễn biến ROI vòng chính thức [game]: R0 ${pc(g2.kpis[0].rounds['0'], 2)} → R1 ${pc(g2.kpis[0].rounds['1'], 2)} → R2 ${pc(g2.kpis[0].rounds['2'], 2)}. "Thử nghiệm R1, R2" ở phần model là vòng chơi thử trước đó, công ty và số liệu khác, chỉ dùng để kiểm model.

### Luật và định mức [luật]

- Kho: €200 mỗi chỗ pallet một năm. Tràn: €3 mỗi pallet mỗi ngày. Nhân viên cố định €40.000 một năm, 40 giờ một tuần. Thời vụ €42 một giờ.
- Kho nguyên liệu: nhận hàng 1 giờ mỗi dòng đơn + 6 phút mỗi pallet; kiểm hàng thêm 2 giờ mỗi dòng đơn; việc cố định 4 giờ mỗi ngày.
- Kho thành phẩm: nhập 6 phút mỗi pallet; soạn 10 phút mỗi dòng đơn + 6 phút mỗi pallet hoặc layer + 3 phút mỗi thùng; cố định 4 giờ mỗi ngày. Phân phối €31 mỗi pallet.
- Ca: 1/2/3/4/5 ca = 40/80/120/144/168 giờ một tuần. Quá 168 giờ thì thuê ngoài, đắt gấp đôi.
- SMED €20.000 một năm, giảm 30% giờ đổi hàng. Increase speed €30.000 một năm, +10% lít/giờ. Bảo trì "A little" 1 giờ một tuần, giảm 30% số lần hỏng; "A lot" 3 giờ, giảm 50%. Training €400 mỗi người, giảm 40% thời gian sửa.
- **Mức giao và giá:** mỗi khách có bảng contract index theo mức service level hứa. Giao **thiếu** so với hứa: giá tụt **gấp đôi** chênh lệch trên bảng, trần 0,30 điểm CI. Giao **dư**: được cộng **một nửa**. Đã kiểm lại khớp ở cả 3 khách, cả 2 round chính thức.
- Khuyến mãi: Heavy bán thêm khoảng 4–5,5%, khách "value for money" (Convi, SAVE) nhân đôi. Không tự đổi forecast.
- Hạn dùng sản phẩm 20 tuần. Hứa shelf life 72% thì hàng xuất kho được già tối đa 20 × 28% = 5,6 tuần; quá là hủy.
- Safety stock và lot size nhập theo tuần nhu cầu; production interval nhập theo ngày làm việc.

### Sản phẩm, khách, máy [game]

${skuData()}
${lineTbl()}
Khách: Super (chốt đơn 17.00, không "value for money", mua 6 SKU), Convi (12.00, "value for money", 3 SKU PET), SAVE (20.00, "value for money", 6 SKU, hơn nửa doanh thu).

## 2. Model hoạt động như thế nào

Model là hàm thuần \`simulate(quyết định, dữ liệu) → kết quả\`, viết bằng TypeScript, chạy trong trình duyệt. Có hai nguyên tắc nền:

- **Neo Round 0.** Mỗi số hiển thị = số R0 của game × (model kịch bản ÷ model R0). Không đổi quyết định nào thì ra đúng R0.
- **Mỗi hệ số phải có bằng chứng** từ ít nhất hai round hoặc hai nguồn; một điểm dữ liệu thì chỉ ghi "ước lượng". Sửa hệ số thì phải chạy lại mọi round cũ.

### Chuỗi tính

${SLIDES.find((s) => s.id === 'model-chay')!.b.map(blk).join('\n')}
### Công thức chính

Ký hiệu: d = nhu cầu tuần, σ = độ lệch chuẩn nhu cầu tuần, SS = safety stock (đơn vị), G(z) = hàm mất mát chuẩn.

1. **Nhu cầu** = nhu cầu R0 × (1 + bán thêm mới) ÷ (1 + bán thêm R0), cộng trên các khách mua SKU đó. σ co theo d, tức **giữ hệ số biến động CV của R0 kể cả khi Heavy** (điểm yếu đã biết).
2. **Reliability thật** khi hạ cam kết: giảm 2 điểm cho mỗi 1 điểm hạ (khi chưa có số thật). Có số game thì nhập số game.
3. **Thiếu nguyên liệu**: σ_giao = √[((1 − reliability) × min(lead time, chu kỳ giao) × 2,5)² + (cửa giao ÷ √3)²]; σ_bv = √(L·σ² + d²·σ_giao²); tỷ lệ thiếu = số chuyến × σ_bv × G(SS ÷ σ_bv) ÷ (26·d).
4. **Tồn nguyên liệu trung bình** = SS + ½ cỡ đơn, neo R0, nhân thêm [1 − 0,4 × (1 − reliability)] (mới 22/12).
5. **Đạt kế hoạch do năng lực** = 1 − k × (hỏng + 0,75 × đổi hàng + bảo trì + 1,25 × tăng ca và thuê ngoài) ÷ (giờ ca + tăng ca). k hiệu chỉnh ở R0. Trọng số 0,75 là mới (trước là 1).
6. **Đạt kế hoạch của SKU** = năng lực × tỷ lệ đủ nguyên liệu của SKU đó.
7. **Thiếu thành phẩm**: σ_bv = σ × √(production interval ÷ 5 + frozen period) × 1,1; tỷ lệ thiếu = số chu kỳ × σ_bv × G(SS ÷ σ_bv) ÷ (26·d). SS chỉ tính phần không làm hàng quá tuổi.
8. **SL khách** = trung bình **theo dòng đơn** của SL các SKU khách mua (mỗi SKU nặng gần như nhau), trừ 0,0015 cho mỗi giờ deadline sau 12.00.
9. **Doanh thu khách** = lượng × giá gốc × attained CI. attained CI = CI hứa − 2 × (thiếu trên bảng) hoặc + ½ × (dư trên bảng).
10. **Tồn thành phẩm theo ngày** = mức trung bình mới + (dao động ngày của R0) × (cỡ lô mới ÷ cỡ lô R0)^0,5 (trước là mũ 1). Tràn = Σ max(0, tồn − chỗ) × €3. Thời vụ = Σ max(0, giờ cần − FTE × 8) × €42 × 1,3.
11. **Hàng hủy**: tuổi lúc xuất ~ đều trên [SS, SS + chu kỳ] cộng nhiễu σ_tuổi; hủy phần vượt tuổi cho phép. σ_tuổi ∝ (chu kỳ ÷ chu kỳ R0)^0,5 (trước là 0,35).
12. **Other** = €67.750 + 3% × doanh thu hợp đồng. **Điện** = €0,030 × lít. **Kiểm hàng** = 2 giờ × €42 × số lần giao.

### Toàn bộ hệ số đang dùng [model]

${coefTbl()}
Giá trị đang chạy là cột 2; chữ "mặc định" trong cột ý nghĩa là ghi chú cũ. Bỏ qua các hệ số CI khách bằng 0, vì CI đọc thẳng từ bảng Negotiate của game.

## 3. Quyết định đã nộp, R0 → R1 → R2 [game]

${quyetDinh()}
## 4. Kết quả game

### Lãi lỗ và vốn, từng dòng

${fin()}
### Khách × sản phẩm [game]

${custSku()}
### Sản phẩm [game]

${tbl(['SKU', 'Nhu cầu/tuần', 'SL pieces R1 → R2', 'SL dòng đơn R1 → R2', 'Hủy R1 → R2', 'Tồn tuần R1 → R2', 'Adherence R1 → R2', 'MAPE R2', 'Bias R2'], SKUS.map((s) => [s, `${nf(p1(s).demandPerWeek)} → ${nf(p2(s).demandPerWeek)}`, `${pc(p1(s).slPieces)} → ${pc(p2(s).slPieces)}`, `${pc(p1(s).slOrderLines)} → ${pc(p2(s).slOrderLines)}`, `${pc(p1(s).obsolete)} → ${pc(p2(s).obsolete)}`, `${v(p1(s).stockWeeks)} → ${v(p2(s).stockWeeks)}`, `${pc(p1(s).adherence)} → ${pc(p2(s).adherence)}`, pc(p2(s).mape), pc(p2(s).bias)]))}
### Nhu cầu từng tuần, 26 tuần [game]

${weekly()}

### Tồn thành phẩm R2 theo ngày, cứ 5 ngày lấy một (đơn vị: tuần nhu cầu) [game]

${stockD()}

Tổng pallet kho TP [suy luận]: trung bình ${nf(fgPallets.reduce((a, x) => a + x, 0) / 130)}, đỉnh ${nf(Math.max(...fgPallets))}.

## 5. Bảng đối chứng đầy đủ [model]

Gốc là bộ R2 đã nộp với số NCC thật. Mỗi dòng đổi đúng một thứ rồi chạy lại. Dấu + nghĩa là mức đã chọn ở R2 tốt hơn phương án kia. Các dòng không cộng lại được.

${all}
## 6. Tổng quan Round 2 (phân tích của Claude)

${nhom('Tổng quan')}
## 7. Từng phòng, từng quyết định (phân tích của Claude)

${PHONG.map((p, i) => `### 7.${i + 1} ${p}\n\n${nhom(p, '####')}`).join('\n')}
## 8. Model: đã sửa gì, còn sai gì

${nhom('Model')}
### Đã thử nhưng không giữ

- Hệ số tồn nguyên liệu 0,75 (khớp dữ liệu nhất): làm tràn kho NL thử nghiệm R1 và vốn tồn chính thức R2 lệch hơn, nên lấy 0,4.
- Trọng số đổi hàng 0,5 hoặc 0,25: đạt kế hoạch khớp hơn nữa nhưng SL khách vọt cao hơn thật.
- Trọng số bảo trì 0,75: không cải thiện gì. Trọng số tăng ca 2: SL và ROI lệch xa hơn.
- Dao động giờ công kho theo mũ như tồn kho: thời vụ xuất hàng chính thức R1 tệ hơn.
- Hệ số deadline 0,0028 cho vòng chính thức: hóa ra chỉ bù cho lỗi gộp SL theo số chai.
- CV nhu cầu ×1,27 khi Heavy: mới có một round Heavy, chưa đủ bằng chứng.

### Bài học và cơ hội (ý kiến của Claude)

${nhom('Bài học', '####')}
## 9. Câu hỏi cho Gemini

**Chung**

1. Vì sao ROI R2 là 29,38% mà không phải 31% trở lên? Xếp hạng nguyên nhân bằng điểm ROI, kèm phép tính.
2. Trong bảng điểm ở mục 6, quyết định nào Claude chấm sai? Nêu bằng chứng ngược.

**Purchasing**

3. Hạ cam kết NCC có thật sự lời không, khi tính cả safety stock phải tăng, bồn chứa thuê thêm và số lần giao? Tính cho từng NCC.
4. Tỷ lệ bị loại Pack và PET tăng là do bật kiểm hàng, do hạ cam kết, hay do cả hai? Dữ liệu ở mục 4 và 7 phân biệt được tới đâu?

**Operations**

5. TopSpeed 1 thắng nhờ bao bì High, nhờ kiểm hàng, hay chỉ nhờ may? Phép thử rẻ nhất để tách hai cái là gì?
6. Thời vụ kho thành phẩm tăng €11.368 dù khách đã nhận nguyên pallet. Dùng nhu cầu tuần và tồn theo ngày để giải thích.

**Sales**

7. Kiểm lại ngưỡng hòa vốn 95,67% giữa hứa 95 và 96 cho SAVE. Với độ bất định của SL thật (bạn ước bao nhiêu, dựa vào đâu), mức hứa nào có kỳ vọng tốt nhất?
8. Heavy cho SAVE có còn lời khi tính cả biến động nhu cầu tăng, tiền phạt, hàng hủy và kho đỉnh?

**Supply Chain**

9. Bốn SKU bị cắt safety stock đều giao tụt. Bao nhiêu phần do cắt đệm, bao nhiêu do nhu cầu giật mạnh hơn? C-power PET (CV gần như không đổi) nói lên điều gì? Vì sao model chỉ thấy tác động nhỏ?
10. Orange 1L được thêm đệm và rút chu kỳ mà vẫn tụt. Đệm bao nhiêu mới chịu được tuần 21, và có đáng tiền không?
11. Frozen period 3 tuần có phải thủ phạm giấu mặt không?

**Model**

12. Công thức 7 (thiếu thành phẩm) giữ CV của R0. Đề xuất cách đưa biến động do Heavy vào mà không khớp đuổi một điểm dữ liệu.
13. Vì sao thời vụ kho TP lệch ngược chiều giữa R1 và R2? Đề xuất cơ chế và cách kiểm bằng số có sẵn.
14. SL ba SKU PET của model thấp hơn game. Công thức nào ở mục 2 đáng nghi nhất?
15. Còn luật ẩn nào có thể rút ra từ số R0, R1, R2 như Other và Điện không? Nếu có, nêu công thức và sai số từng round.

## 10. Cách trả lời

1. **Tóm tắt**: 5 dòng, kết luận trước.
2. **Từng phòng một**, theo thứ tự Purchasing, Operations, Sales, Supply Chain. Mỗi quyết định một dòng trong bảng: ô và giá trị | vì sao ra kết quả đó | € và điểm ROI, ghi nguồn | đúng / sai / chưa rõ | độ chắc (cao, vừa, thấp) | bài học.
3. **Chỗ không đồng ý với Claude**: trích câu gốc, nêu lý do và số.
4. **Lỗi model**: triệu chứng | cơ chế | sửa đề xuất | kiểm bằng số nào | rủi ro làm hỏng round khác.
5. **Thứ cần đo ở Round 3**, xếp theo giá trị thông tin.
6. **Danh sách "thiếu dữ liệu"**.
`;
}
