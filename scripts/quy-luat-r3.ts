/**
 * ROUND 3 CHẤM CÁC QUY LUẬT RÚT RA TỪ SÁU VÒNG TRƯỚC (26/12/2026).
 * Quy luật viết trước khi có số Round 3 (`quy-luat.ts`, `notes/R3_quy_luat.md`), nên đây là phép thử ngoài mẫu.
 * Mọi số đọc từ `src/data/official/round3_results.json` (test so từng ô với file Excel). Chạy: npx tsx scripts/quy-luat-r3.ts (~3 giây)
 */
import { pathToFileURL } from 'node:url';
import o1j from '../src/data/official/round1_results.json';
import o2j from '../src/data/official/round2_results.json';
import o3j from '../src/data/official/round3_results.json';
import { catDem, luatDatKeHoach, meTron, neuBaCa, pl, sai, taiVaKeHoach, tb, traTienHangLoai, treLich, VONG, vongKq, type O } from './quy-luat';

const o1 = o1j as any, o2 = o2j as any, o3 = o3j as any;
export const R3 = vongKq(3, o3);
export const VONG7 = [...VONG, R3];
const V = (t: string) => VONG7.find((v) => v.ten === t)!, CT = ['chính thức R0', 'chính thức R1', 'chính thức R2', 'chính thức R3'];
const o = (v: string, k: string, m: string) => V(v).o.find((x) => x.khach === k && x.ma === m)!;

/** 1. SAVE rời giờ chốt 20.00: chênh hụt dòng SAVE − Super (Super giữ 17.00 suốt), cùng mã, từng vòng (điểm). Hai khách mua ba mã PET bằng nhau. */
export const chenhSaveSuper = () => CT.map((v) => { const ma = V(v).o.filter((x) => x.khach === 'SAVE').map((x) => x.ma), d = ma.map((m) => ({ ma: m, chenh: (o(v, 'SAVE', m).dong - o(v, 'Super', m).dong) * 100 })); return { vong: v, chot: V(v).khach.find((k) => k.ten === 'SAVE')!.chot, tb: tb(d.map((x) => x.chenh)), pet: tb(d.filter((x) => /PET/.test(x.ma)).map((x) => x.chenh)), d }; });
/** 2. Dấu vết luật ưu tiên: tỷ lệ hụt dòng ÷ hụt thùng của Round 3 so với TB ba vòng chia đều (R0–R2), cùng khách cùng mã. Khách xếp đầu phải giảm, xếp cuối phải tăng. */
export const uuTienR3 = () => ['SAVE', 'Convi', 'Super'].map((k) => { const r = (x: O) => Math.log(Math.max(x.dong, 5e-4) / Math.max(x.thung, 5e-4)), d = R3.o.filter((x) => x.khach === k).map((x) => r(x) - tb(['chính thức R0', 'chính thức R1', 'chính thức R2'].map((v) => r(o(v, k, x.ma))))); return { khach: k, tl: Math.exp(tb(d)), lo: Math.exp(tb(d) - sai(d)), hi: Math.exp(tb(d) + sai(d)), n: d.length }; });
/** 3. Số ngày tính phí: tràn kho nguyên liệu Round 3, và tiền lưu kho thuê ngoài. */
export const ngayR3 = () => { const x = R3.tran[0], p = pl(o3.finance, 'r3'), thue = p('Outsourcing pallet locations'); return { tranNL: x.phi / 3 / x.pallet, tu: x.phi / 3 / (x.pallet + x.lamTron), den: x.phi / 3 / (x.pallet - x.lamTron), thue, giaNgay130: thue / o3.warehouses.fgOutsourced.usage / 130, giaNgay182: thue / o3.warehouses.fgOutsourced.usage / 182 }; };
/** 4. Đạt kế hoạch: sáu ô mới của Round 3, công thức không chỉnh gì. */
export const datKeHoachR3 = () => { const x = luatDatKeHoach(0.95, [['R3', o3]]), m = x.o.filter((y) => y.vong === 'chính thức R3'); return { o: m, saiTb: tb(m.map((y) => Math.abs(y.that - y.doan))), saiMax: Math.max(...m.map((y) => Math.abs(y.that - y.doan))), ca: x }; };
/** 5. Ba ca: từ tiền làm thêm giờ của Round 1, Round 2 đã đoán trước "nếu chạy 3 ca". */
export const baCaR3 = () => { const d = neuBaCa(), p2 = pl(o2.finance, 'r2'), p3 = pl(o3.finance, 'r3'), ca = (n: string, p: (x: string) => number) => p('Permanent employees') + p('Flexible manpower') + p('Outsourcing') + 0 * n.length; return { doan: d, that: { them: o3.line.overtime as number, dat: o3.line.adherence as number, can: o3.line.run + o3.line.changeover + o3.line.breakdown as number }, tien: [ca('r2', p2), ca('r3', p3)] }; };
/** 6. Đổi đệm, chu kỳ từ Round 2 sang Round 3 và phần đơn bị hụt. */
export const doiDemR3 = () => Object.keys(R3.dem).map((m) => ({ ma: m, tu: V('chính thức R2').dem[m], den: R3.dem[m], hutR2: (1 - o2.products[m].slOrderLines) * 100, hutR3: (1 - o3.products[m].slOrderLines) * 100, huyR2: o2.products[m].obsolete * 100, huyR3: o3.products[m].obsolete * 100 }));
/** 7. Xưởng bù hàng chậm: thêm sáu chuỗi của Round 3. */
export const treR3 = () => treLich(1500, [o3]);
/** 8. Forecast nhập 0% và nhu cầu thật. */
export const forecastR3 = () => Object.entries<any>(o3.forecast).map(([m, f]) => ({ ma: m, nhap: f.pct as number, lech: f.bias as number }));
/** 9. Hàng bị loại vẫn phải trả tiền: năm dòng mới. */
export const hangLoaiR3 = () => traTienHangLoai([['chính thức R3', o3]]).filter((x) => x.vong === 'chính thức R3');
/** 10. Số mẻ trộn. */
export const meTronR3 = () => meTron([['chính thức R3', o3, 3]]).find((x) => x.vong === 'chính thức R3')!;
/** 11. Thưởng/phạt và mức giao trung bình từng vòng chính thức. */
export const giaoTB = () => CT.map((v) => ({ vong: v, giao: tb(V(v).khach.map((k) => k.giao)) * 100, tien: V(v).khach.reduce((s, k) => s + k.thuongPhat, 0) }));
/** 12. Độ tươi hàng PET: Super trừ SAVE (điểm). Trước Round 3 ba khách hứa bằng nhau. */
export const doTuoi = () => ([['R1', o1], ['R2', o2], ['R3', o3]] as const).map(([v, x]) => ({ vong: v, ma: ['Orange PET', 'C-power PET', 'Mango PET'].map((m) => { const f = (k: string) => x.customerProducts.find((y: any) => y.customer === k && y.sku === m).attainedShelfLife as number; return { ma: m, chenh: (f('Super') - f('SAVE')) * 100 }; }) }));
export const taiR3 = () => [...taiVaKeHoach(), { vong: R3.ten, tai: R3.taiMay, dat: R3.datKeHoach }].sort((a, b) => b.tai - a.tai);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const n1 = (x: number) => x.toFixed(1), n2 = (x: number) => x.toFixed(2), sg = (x: number, n = 1) => `${x >= 0 ? '+' : ''}${x.toFixed(n)}`, eur = (x: number) => Math.round(x).toLocaleString('vi-VN');
  console.log('## 1. Giờ chốt: SAVE hụt hơn Super bao nhiêu điểm (cùng mã; Super 17.00 suốt)'); for (const x of chenhSaveSuper()) console.log(`- ${x.vong}: SAVE chốt ${x.chot}.00 → TB ${sg(x.tb, 2)} · ba mã PET ${sg(x.pet, 2)} · ${x.d.map((y) => `${y.ma} ${sg(y.chenh)}`).join(', ')}`);
  console.log('\n## 2. Luật ưu tiên: hụt dòng ÷ hụt thùng của Round 3 so với TB R0–R2'); for (const x of uuTienR3()) console.log(`- ${x.khach}: × ${n2(x.tl)} (${n2(x.lo)}–${n2(x.hi)}, ${x.n} mã)`);
  const g = ngayR3(); console.log(`\n## 3. Số ngày tính phí\n- Tràn kho nguyên liệu: ${n1(g.tranNL)} ngày (làm tròn ${n1(g.tu)}–${n1(g.den)})\n- Lưu kho thuê ngoài: €${eur(g.thue)} ÷ ${o3.warehouses.fgOutsourced.usage} pallet ÷ 130 ngày = €${g.giaNgay130.toFixed(4)} (÷ 182 = €${g.giaNgay182.toFixed(4)})`);
  const k = datKeHoachR3(); console.log(`\n## 4. Đạt kế hoạch, sáu ô mới: lệch TB ${n2(k.saiTb * 100)} điểm, lớn nhất ${n2(k.saiMax * 100)}; cả ${k.ca.o.length} ô: TB ${n2(k.ca.saiTb * 100)}, lớn nhất ${n2(k.ca.saiMax * 100)}`); for (const x of k.o) console.log(`- ${x.ma}: thật ${n1(x.that * 100)} · đoán ${n1(x.doan * 100)}`); console.log(k.ca.tran.map((x) => `${x.vong} trần ${n1(x.tran * 100)}`).join(' · '));
  const b = baCaR3(); console.log(`\n## 5. Ba ca\n- Đoán từ tiền làm thêm giờ: ${b.doan.map((x) => `${x.vong} → ${n1(x.them3)} giờ, đạt ${n1(x.dat3 * 100)}%`).join(' · ')}\n- Thật Round 3: làm thêm ${n1(b.that.them)} giờ, đạt ${n1(b.that.dat * 100)}%, cần ${n1(b.that.can)} giờ/tuần\n- Tiền người đóng chai (cố định + làm thêm + thuê ngoài): €${eur(b.tien[0])} → €${eur(b.tien[1])}`);
  console.log('\n## 6. Đổi đệm / chu kỳ R2 → R3, hụt dòng %, hủy %'); for (const x of doiDemR3()) console.log(`- ${x.ma}: ${x.tu.join('/')} → ${x.den.join('/')}; hụt ${n1(x.hutR2)} → ${n1(x.hutR3)}; hủy ${n1(x.huyR2)} → ${n1(x.huyR3)}`);
  const t = treR3(); console.log(`\n## 7. Xưởng bù hàng (${t.chuoi} chuỗi)\n${t.bu.map((x, i) => `tuần ${i}: ${sg(x, 2)}`).join(' · ')}\n- tuần 1–3: ${sg(t.tuan1den3, 2)} · tuần 4–6: ${sg(t.tuan4den6, 2)} (hoán vị p = ${t.p.toFixed(3)})`);
  console.log('\n## 8. Forecast'); console.log(forecastR3().map((x) => `${x.ma} nhập ${x.nhap}%, lệch ${sg(x.lech * 100)}%`).join(' · '));
  console.log('\n## 9. Hàng bị loại vẫn trả tiền'); for (const x of hangLoaiR3()) console.log(`- ${x.nl}: loại ${n1(x.loai * 100)}% → mua ${x.mua.toFixed(4)} lần nhu cầu (mong đợi ${x.mongDoi.toFixed(4)}); tiền ÷ (giá × lượng) = ${x.tien.toFixed(4)}`);
  const m = meTronR3(); console.log(`\n## 10. Số mẻ trộn: thật ${m.that.toFixed(1)}; cỡ lô dao động lệch ${sg(m.daoDong * 100, 2)}%, chia đều lệch ${sg(m.deu * 100, 2)}%`);
  console.log('\n## 11. Mức giao và thưởng phạt'); for (const x of giaoTB()) console.log(`- ${x.vong}: ${n1(x.giao)}% · €${eur(x.tien)}`);
  console.log('\n## 12. Độ tươi hàng PET, Super trừ SAVE (điểm)'); for (const x of doTuoi()) console.log(`- ${x.vong}: ${x.ma.map((y) => `${y.ma} ${sg(y.chenh)}`).join(' · ')}`);
  console.log('\n## 13. Tải máy → đạt kế hoạch'); console.log(taiR3().map((x) => `${x.vong} ${n1(x.tai * 100)}→${n1(x.dat * 100)}`).join(' · '));
  console.log('\n## 14. Khách × mã Round 3: hụt dòng %'); for (const kh of ['Super', 'Convi', 'SAVE']) console.log(`- ${kh}: ${R3.o.filter((x) => x.khach === kh).map((x) => `${x.ma} ${n1(x.dong * 100)}`).join(' · ')}`); void catDem;
}
