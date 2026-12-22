/** Từng quyết định Round 2: số nhập, vì sao chọn (theo ghi chép lúc nộp), kết quả [game], đối chứng [model], chấm, bài học. */
import { c1, c2, cp, cv, eur, deur, f12, f2, fd, flexAt, g1, g2, huaKhac, k1, k2, nf, p1, p2, pc, v } from './so';
export type Cham = 'ĐÚNG' | 'SAI' | 'MỘT PHẦN' | 'HÒA' | 'CHƯA CHẤM ĐƯỢC';
export interface QD { id: string; phong: string; ten: string; o: [string, string, string][]; viSao: string[]; ketQua: string[]; dc: string[]; cham: Cham; chamVi: string; hoc: string[] }
const n1 = (x: number) => v(x, 1);
const rel = (c: string) => `${pc(c1(c).reliability)} → ${pc(c2(c).reliability)}`;
const rej = (c: string) => `${pc(c1(c).rejection)} → ${pc(c2(c).rejection)}`;
const mult = (c: string, cam: number) => `×${nf((100 * (c1(c).reliability - c2(c).reliability)) / cam, 1)}`;
const sl = (s: string) => `${pc(p1(s).slOrderLines)} → ${pc(p2(s).slOrderLines)}`;
const hs = (s: string) => `${pc(p1(s).obsolete)} → ${pc(p2(s).obsolete)}`;
const ton = (s: string) => `${n1(p1(s).stockWeeks)} → ${n1(p2(s).stockWeeks)} tuần (${eur(p1(s).stockValue)} → ${eur(p2(s).stockValue)})`;
const cvs = (s: string) => `${nf(cv(g1, s), 2)} → ${nf(cv(g2, s), 2)}`;
const lo = (s: string) => `${n1(p1(s).batches)} → ${n1(p2(s).batches)} lô/round`;
const saveSl = (s: string) => `${pc(cp(g1, 'SAVE', s).slOrderLines)} → ${pc(cp(g2, 'SAVE', s).slOrderLines)}`;
const hk = (c: string, p: number) => deur(huaKhac(c).muc.find((m) => Math.abs(m.p - p) < 1e-9)!.d);
const W = g1.warehouses, X = g2.warehouses;

export const QUYET_DINH: QD[] = [
  // ------------------------------------------------ PURCHASING
  {
    id: 'pur-pack', phong: 'Purchasing', ten: 'Pack 1L (Tight): hạ cam kết giao đúng hẹn 87% → 82%',
    o: [['Agreed delivery reliability', '87%', '82%'], ['Contract index (giá)', '0,9692', '0,9342'], ['Điều khoản khác', 'High · Truck · FTL · 2 days · trả sau 8 tuần', 'giữ nguyên']],
    viSao: ['Hạ cam kết thì NCC bán rẻ hơn: 5 điểm cam kết đổi 0,035 điểm CI, đã đo bằng nút Calculate trong game trước khi Deal.', 'R1 đã hạ một lần mà không đứt hàng, nên R2 hạ tiếp. Supply Chain nâng safety stock Pack 2,1 → 3,1 tuần để đỡ phần giao trễ.', 'Ghi chép lúc nộp ước lợi riêng ô này khoảng +0,11 ROBUST / +0,12 ROI; hòa vốn nếu NCC giao kém gấp khoảng 4 lần mức hạ.'],
    ketQua: [`Giao đúng hẹn thật ${rel('Pack')}: hạ 5 điểm cam kết thì mất 6,4 điểm thật (${mult('Pack', 5)}), nhẹ hơn mức ×2 model giả định. [game]`, `Pack vẫn đủ hàng ${pc(c2('Pack').availability)}. [game]`, `Tỷ lệ bị loại ${rej('Pack')}. Tăng đúng lúc bật kiểm hàng Tight, xem mục Operations. [game]`, `Tiền mua Pack ${f12('Tight', 'Purchase value')}, vì bán nhiều hơn và bị loại nhiều hơn. Đơn giá giảm ${nf(c1('Pack').price, 4)} → ${nf(c2('Pack').price, 4)}. [game]`],
    dc: ['pur-Pack'], cham: 'ĐÚNG', chamVi: 'Giá giảm chắc chắn, hàng không đứt.', hoc: ['Pack rẻ, nhẹ, dễ đệm bằng tồn kho: hạ cam kết là đúng chỗ.', 'Đúng hẹn thật đã xuống 74%. Đừng hạ thêm chỉ vì lần này ổn.'],
  },
  {
    id: 'pur-pet', phong: 'Purchasing', ten: 'PET (Transparant): hạ cam kết 93% → 88%',
    o: [['Agreed delivery reliability', '93%', '88%'], ['Contract index (giá)', '0,9998', '0,9648'], ['Điều khoản khác', 'High · Truck · FTL · 1 day · trả sau 8 tuần', 'giữ nguyên']],
    viSao: ['Cùng lý do với Pack: đổi 5 điểm cam kết lấy 0,035 điểm CI trên dòng mua lớn thứ hai.', 'Ở R1 Transparant là NCC giữ hẹn tốt nhất trong nhóm bị hạ (89,3%), nên được coi là còn chỗ để hạ.', 'Ghi chép ước lợi +0,12 ROBUST / +0,15 ROI, hòa vốn nếu giao kém khoảng ×3.'],
    ketQua: [`Giao đúng hẹn thật ${rel('PET')}: mất 9,9 điểm cho 5 điểm cam kết (${mult('PET', 5)}). [game]`, `Số lần giao ${n1(c1('PET').orderLines)} → ${n1(c2('PET').orderLines)} lần/round. Model lúc nộp chỉ đoán 32,3 lần. [game / model]`, `Tỷ lệ bị loại ${rej('PET')}. [game]`, `Tiền mua PET ${f12('Transparant', 'Purchase value')}, trong đó vận chuyển ${eur(c1('PET').transport)} → ${eur(c2('PET').transport)}, tức ${pc(c2('PET').transport / c2('PET').purchaseValue, 0)} tiền mua. [game]`],
    dc: ['pur-PET'], cham: 'HÒA', chamVi: 'Giá rẻ hơn, nhưng hàng trễ ăn lại gần hết phần lời.', hoc: ['PET là NCC phản ứng mạnh khi hạ cam kết. Lần sau thử trả về 90–93% và tính lại với bảng CI mới.', 'Gần nửa tiền PET là cước xe. Chỗ đáng đào là cước và số chuyến, không phải cam kết.'],
  },
  {
    id: 'pur-orange', phong: 'Purchasing', ten: 'Orange (Squeeze): hạ cam kết 88% → 85%, không xuống 83%',
    o: [['Agreed delivery reliability', '88%', '85%'], ['Contract index (giá)', '0,9521', '0,9311'], ['Điều khoản khác', 'High · Boat · Tank · 2 days · trả sau 8 tuần', 'giữ nguyên']],
    viSao: ['Cam đắt nhất trong nguyên liệu, gần nửa tiền mua. Mỗi 0,01 CI ở đây đáng tiền hơn mọi chỗ khác.', 'Bản đầu của phương án đặt 83%. ChatGPT phản biện: R1 Squeeze giao kém gấp 2,7 lần mức hạ, nặng nhất trong các NCC, và chỉ còn 5% công suất trống.', 'Chạy lại bằng hệ số riêng: 85% chỉ kém 83% khoảng 0,05 điểm nếu mọi thứ như cũ, nhưng hơn 0,37–1,17 điểm nếu lần hạ thứ hai tệ hơn. Đội trả giá nhỏ để mua bảo hiểm.'],
    ketQua: [`Giao đúng hẹn thật ${rel('Orange')}: mất 6,4 điểm cho 3 điểm cam kết (${mult('Orange', 3)}). [game]`, `Cam vẫn đủ ${pc(c2('Orange').availability)}, không dừng máy. [game]`, `Tiền mua cam ${f12('Squeeze', 'Purchase value')}; đơn giá ${nf(c1('Orange').price, 4)} → ${nf(c2('Orange').price, 4)}. [game]`],
    dc: ['pur-Orange'], cham: 'ĐÚNG', chamVi: 'Có lời nhưng mỏng khi tính cả safety stock cam phải tăng theo; dừng ở 85% là đúng.', hoc: ['Với NCC cứ hạ 1 là mất 2, đừng hạ tới đáy. Dừng sớm vài điểm tốn rất ít.', 'Đúng hẹn 71,6% là vùng mỏng. Safety stock cam 4,8 tuần đang gánh thay NCC.'],
  },
  {
    id: 'pur-vitc', phong: 'Purchasing', ten: 'Vitamin C (C Plus Plus): hạ cam kết 90% → 85%',
    o: [['Agreed delivery reliability', '90%', '85%'], ['Contract index (giá)', '0,7410', '0,7060'], ['Điều khoản khác', 'Middle · Boat · IBC · 2 days · trả sau 8 tuần', 'giữ nguyên']],
    viSao: ['CI thấp nhất trong 5 NCC, hạ thêm vẫn được bớt 0,035.', 'Lượng dùng nhỏ nên đệm tồn kho rẻ: safety stock nâng 4,4 → 5 tuần.', 'Ghi chép ước lợi nhỏ, +0,06 ROBUST / +0,07 ROI.'],
    ketQua: [`Giao đúng hẹn thật ${rel('Vitamin C')} (${mult('Vitamin C', 5)}). [game]`, `Đủ hàng ${pc(c1('Vitamin C').availability)} → ${pc(c2('Vitamin C').availability)}: thấp nhất trong 5 nguyên liệu nhưng không tệ hơn R1. [game]`, `Tiền mua ${f12('C Plus Plus', 'Purchase value')}. Tỷ lệ bị loại ${rej('Vitamin C')}. [game]`, 'Hai vị C-power (1L và PET) là hai SKU duy nhất dùng Vitamin C, và cũng là hai SKU giao tụt nhiều trong R2. Game không cho biết bao nhiêu phần là do thiếu Vitamin C.'],
    dc: ['pur-Vitamin C'], cham: 'ĐÚNG', chamVi: 'Lợi nhỏ, rủi ro nhỏ.', hoc: ['Nguyên liệu nhỏ mà chặn được 2 SKU thì ưu tiên đủ hàng trước, giá sau.'],
  },
  {
    id: 'pur-giu', phong: 'Purchasing', ten: 'Giữ Bio Mango 98%, giữ 5 NCC, trả tiền sau 8 tuần, không mua hai nguồn',
    o: [['Bio Mango, cam kết', '98% (CI 0,9891)', '98% (giữ)'], ['Payment term 5 NCC', '8 tuần', '8 tuần (giữ)'], ['Trade unit', 'FTL / FTL / Tank / IBC / IBC', 'giữ'], ['Dual sourcing', 'không', 'không']],
    viSao: ['Bio Mango giao xa, cửa giao 1 tuần. Giữ cam kết cao để khỏi thiếu xoài.', 'Đã thử 17 cách đổi NCC chính và 11 cách mua hai nguồn trong model: không cách nào hơn. Mua hai nguồn lỗ đúng phí hợp đồng.', 'Trả NCC sau 8 tuần trong khi khách trả sau 1 tuần: NCC đang cho mình vay vốn, vốn nhỏ thì ROI cao.'],
    ketQua: [`Bio Mango giao đúng hẹn ${rel('Mango')}, đủ hàng ${pc(c2('Mango').availability)}. [game]`, `Dòng Payment terms trong vốn là ${eur(f2('Payment terms'))}, tức vốn được bớt ngần ấy. [game]`, `Lãi được hưởng ${eur(-f2('Interest'))}. [game]`, 'Phòng Purchasing đứng hạng 2 ở R2. Game chấm phòng này bằng contract index NCC trung bình: càng thấp càng tốt. [game]'],
    dc: [], cham: 'ĐÚNG', chamVi: 'NCC không hạ cam kết thì giữ hẹn y như R1, đúng như một nhóm đối chứng.', hoc: ['Bio Mango giữ 98% và giao đúng 96,7% cả hai round: bằng chứng rằng NCC khác giao kém đi là do mình hạ cam kết.', 'Hạng 2 của phòng đo giá, không đo độ tin cậy. Đừng hạ tiếp chỉ để giữ hạng.'],
  },
  // ------------------------------------------------ OPERATIONS
  {
    id: 'ops-line', phong: 'Operations', ten: 'Đổi dây chuyền Swiss Fill 1 → TopSpeed 1',
    o: [['Dây chuyền', 'Swiss Fill 1', 'TopSpeed 1'], ['Tốc độ gốc', '2.500 L/giờ', '3.000 L/giờ'], ['Người mỗi ca', '5', '4'], ['Phí năm / vốn máy', '€100.000 / €500.000', '€115.000 / €575.000']],
    viSao: ['Bớt 1 người mỗi ca × 4 ca = tiết kiệm €80.000 một round. Đây là tiền chắc, không cần model.', 'Bản CHỐT đầu tiên chọn Swiss Fill 2 vì an toàn: TopSpeed 1 dung sai Narrow, game mô tả "bao bì phải đúng chuẩn, nếu không sẽ hỏng nặng". Chưa round nào có số hỏng thật.', 'CEO chọn TopSpeed 1 ngày 17/12: model cho +1,33 điểm so với Swiss Fill 2, và R2 trọng số thấp nhất (R2 1,0 · R3 1,5 · R4 2,0) nên là round rẻ nhất để thử. Kèm điều kiện: bao bì High và bật kiểm hàng.'],
    ketQua: [`Máy hỏng ${n1(g1.line.breakdown)} → ${n1(g2.line.breakdown)} giờ/tuần, đã gồm 1 giờ bảo trì. Lo hỏng nặng đã không xảy ra. [game]`, `Lương dây chuyền ${f12('Permanent employees', 'Production costs')}; phí máy ${f12('Bottling lines fixed costs')}. [game]`, `Giờ chạy ${n1(g1.line.run)} → ${n1(g2.line.run)} giờ/tuần dù làm nhiều hàng hơn. [game]`, `Giá phải trả: đổi hàng ${n1(g1.line.changeover)} → ${n1(g2.line.changeover)} giờ/tuần, hao đầu mẻ ${eur(g1.line.startupLoss)} → ${eur(g2.line.startupLoss)}. [game]`, `Vốn máy tăng €75.000. Điện vẫn tăng ${f12('Energy')}, vì điện tính theo lít chứ không theo giờ. [game]`],
    dc: ['ops-line', 'ops-line-sf2'], cham: 'ĐÚNG', chamVi: 'Cược lớn nhất của phòng và thắng. Kế hoạch sản xuất đạt 94,3%, bằng mức tốt nhất dải các đội.', hoc: ['Máy dung sai hẹp chạy được với bao bì High. Giữ TopSpeed 1 làm gốc cho R3.', 'Máy nhanh không tiết kiệm điện: điện là €0,030 mỗi lít.', 'Đổi hàng trên máy này lâu hơn (3–4 giờ gốc), nên mỗi lần rút ngắn chu kỳ sản xuất tốn hơn trước.'],
  },
  {
    id: 'ops-ca', phong: 'Operations', ten: 'Giữ 4 ca (144 giờ/tuần)',
    o: [['Số ca', '4', '4 (giữ)']],
    viSao: ['3 ca có ROI đẹp hơn trong model cũ (32,81%) nhưng điểm an toàn chỉ 28,18%, vì mất biên giao hàng.', 'Khuyến mãi Heavy làm đơn dồn cục, cần giờ trống để chạy bù.'],
    ketQua: [`Còn trống ${n1(g2.line.unused)} giờ/tuần; tăng ca ${n1(g2.line.overtime)} giờ, thuê ngoài ${n1(g2.line.outsourcedHours)} giờ. [game]`, `Tiền tăng ca ${eur(f2('Flexible manpower', 'Production costs'))}, thuê ngoài ${eur(f2('Outsourcing', 'Production costs'))}. [game]`, `Kế hoạch sản xuất đạt ${pc(g2.line.adherence)}. [game]`, 'Tổng giờ bận trung bình 104,8 giờ/tuần. 3 ca là 120 giờ, chỉ dư khoảng 15 giờ. [suy luận]'],
    dc: ['ops-ca3', 'ops-ca5', 'ops-ca2'], cham: 'ĐÚNG', chamVi: 'Giờ trống chính là lớp đệm giữ mức giao hàng.', hoc: ['39,7 giờ trống nhìn như phí nhưng đang mua mức giao hàng. Model nói bỏ ca 4 mất khoảng 2,8 điểm ROI.', '3 ca bớt €80.000 lương. Chỉ tính lại nếu R3 bỏ Heavy và tuần cao điểm thấp xuống.'],
  },
  {
    id: 'ops-goi', phong: 'Operations', ten: 'Giữ gói năng lực: SMED, tăng tốc, bảo trì "A little", training sửa hỏng',
    o: [['SMED', 'Yes', 'Yes'], ['Increase speed', 'Yes', 'Yes'], ['Preventive maintenance', 'A little', 'A little'], ['Solve breakdowns training', 'Yes', 'Yes']],
    viSao: ['SMED cắt 30% giờ đổi hàng, cần hơn nữa khi rút chu kỳ sản xuất.', 'Tăng tốc +10% lít/giờ. Bảo trì nhẹ mất 1 giờ để giảm 30% hỏng. Training rút 40% thời gian sửa.', 'Bảo trì "A lot" đã thử: kém 0,10 điểm.'],
    ketQua: [`Tiền: SMED ${eur(f2('SMED'))}, tăng tốc ${eur(f2('Increase speed'))}, training ${f12('Solve breakdowns training')} (ít người hơn). Bảo trì không có dòng tiền riêng, chỉ tốn 1 giờ máy mỗi tuần. [game]`, `Giờ hỏng ${n1(g2.line.breakdown)} giờ/tuần, thấp nhất trong 3 round chính thức. [game]`],
    dc: ['ops-smed', 'ops-speed', 'ops-pm', 'ops-train'], cham: 'ĐÚNG', chamVi: 'Bốn ô rẻ, ô nào bỏ cũng mất từ gần 1 đến hơn 2 điểm ROI trong model.', hoc: ['Giữ cả bốn. Đây là tiền rẻ nhất trong toàn công ty.', 'Các con số model này đi qua mức giao hàng, nên nếu R3 hứa thấp hơn thì chúng nhỏ lại.'],
  },
  {
    id: 'ops-kiem', phong: 'Operations', ten: 'Bật kiểm hàng đầu vào cho Tight (Pack) và Transparant (PET)',
    o: [['Kiểm Tight', 'No', 'Yes'], ['Kiểm Transparant', 'No', 'Yes'], ['Kiểm Bio Mango, C Plus Plus', 'Yes', 'Yes (giữ)'], ['Kiểm Squeeze', 'No', 'No']],
    viSao: ['Là điều kiện đi kèm TopSpeed 1. Mentor: "nên set quality high + inspection". Inbox R2: kiểm hàng giảm hỏng máy nhưng không giảm tỷ lệ bị loại.', 'Model chỉ thấy chi phí, không thấy lợi giảm hỏng trên máy Narrow. Đội biết trước và vẫn trả, coi như bảo hiểm.'],
    ketQua: [`Dòng kiểm hàng ${f12('Raw materials inspection')}. Riêng Pack và PET khoảng €4.057. [game / suy luận]`, `Tỷ lệ bị loại tăng đúng ở hai NCC vừa bật kiểm: Pack ${rej('Pack')}, PET ${rej('PET')}. Ba nguyên liệu kia không tăng (cam ${rej('Orange')}, xoài ${rej('Mango')}, Vitamin C ${rej('Vitamin C')}). [game]`, 'Riêng phần bị loại thêm làm tiền mua tăng €12.168, model tính là −0,48 điểm ROI. [model]', 'Chưa quy được cho kiểm hàng: cùng round đó đội đổi sang TopSpeed 1 (dung sai Narrow), và Pack với PET là hai thứ duy nhất chạm dây chuyền. Hai thay đổi trùng nhau. [suy luận, Gemini chỉ ra]', 'Máy hỏng ít, nhưng không có round nào chạy TopSpeed 1 mà tắt kiểm để so.'],
    dc: ['ops-insp', 'ops-insp-phi'], cham: 'CHƯA CHẤM ĐƯỢC', chamVi: 'Tốn khoảng 0,4–0,5 điểm ROI thấy được; lợi (máy không hỏng nặng) thì không đo được.', hoc: ['Phí nhìn thấy không chỉ là giờ kiểm, mà còn là hàng bị loại phải mua thêm.', 'Có thể thử tắt kiểm một trong hai ở R3, nhưng R3 trọng số 1,5 nên thử sai sẽ đắt hơn R2.'],
  },
  {
    id: 'ops-khonl', phong: 'Operations', ten: 'Kho nguyên liệu: 500 → 400 chỗ, giữ 2 người, nhận hàng 3 ngày',
    o: [['Pallet locations', '500', '400'], ['FTE cố định', '2', '2 (giữ)'], ['Intake time', '3 ngày', '3 ngày (giữ)']],
    viSao: ['R1 kho chỉ đầy 66,4%, trong khi model đoán 80,6%: đang thuê thừa.', 'Lô PET hạ còn 0,1 tuần (mỗi lần một xe đầy) nên đỉnh tồn thấp hơn.', 'Ghi chép ước lợi +0,12 điểm.'],
    ketQua: [`Độ đầy ${pc(W.rm.cubeUtilization)} → ${pc(X.rm.cubeUtilization)}; tràn ${pc(W.rm.overflow)} → ${pc(X.rm.overflow)}. [game]`, `Thuê chỗ ${f12('Pallet locations raw materials warehouse')}; phí tràn ${f12('Overflow raw materials warehouse')}. Cộng hai dòng vẫn lời €4.199. [game]`, `Thời vụ kho NL ${f12('Inbound flexible manpower')}: giờ công ${W.rm.hoursPerWeek} → ${X.rm.hoursPerWeek} giờ/tuần, do PET về nhiều chuyến hơn và kiểm thêm hai NCC. [game]`, `Nếu thuê người thứ 3 (€20.000/round), thời vụ chỉ bớt khoảng ${eur(flexAt('rm', 2) - flexAt('rm', 3))}: không đáng. [suy luận, từ giờ công từng ngày]`],
    dc: ['ops-rm', 'ops-rmfte3', 'ops-rmfte1'], cham: 'ĐÚNG', chamVi: 'Lời nhỏ nhưng thật.', hoc: ['400 chỗ là vừa. Đừng cắt tiếp: tràn đã từ 1,7% lên 6,5%.', 'Giữ 2 người cộng thời vụ.'],
  },
  {
    id: 'ops-khotp', phong: 'Operations', ten: 'Kho thành phẩm: 1.465 → 1.425 chỗ, giữ 3 người',
    o: [['Pallet locations', '1.465', '1.425'], ['FTE cố định', '3', '3 (giữ)']],
    viSao: ['Model lúc nộp nói 1.375–1.425 như nhau, chọn đầu trên cho an toàn vì biết model đoán tràn kho thấp hơn thật ở R1.', 'Safety stock vài SKU giảm nên tồn bình quân thấp đi một chút.'],
    ketQua: [`Độ đầy ${pc(W.fg.cubeUtilization)} → ${pc(X.fg.cubeUtilization)}; tràn ${pc(W.fg.overflow)} → ${pc(X.fg.overflow)}. [game]`, `Bớt €4.000 tiền chỗ nhưng tràn tăng ${deur(fd('Overflow finished goods warehouse'))} (${f12('Overflow finished goods warehouse')}): hai dòng cộng lại lỗ €786. [game]`, 'Tồn ngày trung bình 1.259 pallet nhưng đỉnh 1.985 (ngày 68); 40 trên 130 ngày vượt sức chứa. [suy luận]', `Thời vụ xuất hàng ${f12('Outbound flexible manpower')}; ngày nặng nhất cần 91,8 giờ công trong khi 3 người có 24 giờ. [game]`, `Thuê người thứ 4 (€20.000) chỉ bớt khoảng ${eur(flexAt('fg', 3) - flexAt('fg', 4))} thời vụ: giữ 3 là đúng. [suy luận]`],
    dc: ['ops-fg', 'ops-fgfte4', 'ops-fgfte2'], cham: 'HÒA', chamVi: 'Số chỗ gần như không quan trọng trong khoảng 1.425–1.475. Đỉnh tồn mới quan trọng.', hoc: ['Muốn giảm tiền kho TP phải hạ ngày đỉnh (đơn đỡ dồn, lô nhỏ hơn), không phải thêm bớt 40 chỗ.', 'Model lúc nộp đoán tràn €3.332, thật €18.656. Lỗi này nay đã sửa phần lớn.'],
  },
  {
    id: 'ops-tron', phong: 'Operations', ten: 'Giữ máy trộn Fruitmix MQ, một dây chuyền duy nhất',
    o: [['Máy trộn', 'Fruitmix MQ', 'Fruitmix MQ (giữ)'], ['Số dây chuyền', '1', '1']],
    viSao: ['Đã thử 255 cách thêm dây chuyền và 36 cách đổi hoặc thêm máy trộn: tất cả đều kém, vì thêm lương ca và vốn máy trong khi một dây chuyền đã đủ giờ.'],
    ketQua: [`Mẻ trung bình ${nf(g1.mixer.avgLot)} → ${nf(g2.mixer.avgLot)} L; rửa máy ${pc(g1.mixer.cleaning)} → ${pc(g2.mixer.cleaning)} thời gian. [game]`, `Chi phí trộn biến đổi ${f12('Mixer variable costs')}, tăng theo sản lượng. [game]`],
    dc: [], cham: 'ĐÚNG', chamVi: 'Máy trộn không phải điểm nghẽn.', hoc: ['Không cần động vào trừ khi R3 có máy mới.'],
  },
  // ------------------------------------------------ SALES
  {
    id: 'sal-super', phong: 'Sales', ten: 'Super: hứa giao 92% → 96%',
    o: [['Service level hứa', '92%', '96%'], ['Contract index', '0,9319', '1,0492 (cả gói điều khoản)']],
    viSao: ['R1 giao Super 97,8% mà chỉ hứa 92%. Vượt hứa chỉ được thưởng nửa giá trị; hứa cao thì ăn trọn giá.', 'Đổi SL hứa cho cả ba khách là đòn bẩy lớn nhất của bộ R2: ghi chép ước +3,76 ROBUST / +3,87 ROI.'],
    ketQua: [`Giao thật ${pc(k1('Super').slOrderLines)} → ${pc(k2('Super').slOrderLines)}, trên mức hứa. [game]`, `Doanh thu hợp đồng ${f12('Super', 'Contracted sales revenue')}; thưởng ${f12('Super', 'Service level')}. Cộng lại hơn ${eur(k2('Super').revenue - k1('Super').revenue)}. [game]`, `Nếu hứa 97% mà vẫn giao 96,8%: ${hk('Super', 0.97)}. Hứa 95%: ${hk('Super', 0.95)}. [suy luận]`],
    dc: ['sal-sl-Super'], cham: 'ĐÚNG', chamVi: '96% là đúng chỗ; 97% cũng gần như bằng.', hoc: ['Hứa sát mức giao thật, đừng để vượt hứa 5–6 điểm như R1.'],
  },
  {
    id: 'sal-convi', phong: 'Sales', ten: 'Convi: hứa giao 92% → 97%',
    o: [['Service level hứa', '92%', '97%'], ['Contract index', '0,9479', '1,0432 (cả gói điều khoản)']],
    viSao: ['Convi chỉ mua 3 SKU PET và chốt đơn sớm nhất (12.00), nên giao tốt nhất: R1 đạt 99,1%.', 'Model lúc nộp đoán R2 giao khoảng 98,1%, còn biên hơn 1 điểm. Hứa 98% bị loại vì dư quá mỏng.'],
    ketQua: [`Giao thật ${pc(k1('Convi').slOrderLines)} → ${pc(k2('Convi').slOrderLines)}. [game]`, `Doanh thu hợp đồng ${f12('Convi', 'Contracted sales revenue')}; thưởng ${f12('Convi', 'Service level')}. Cộng lại hơn ${eur(k2('Convi').revenue - k1('Convi').revenue)}. [game]`, `Nếu hứa 98% mà vẫn giao 98,4%: ${hk('Convi', 0.98)}. [suy luận]`],
    dc: ['sal-sl-Convi', 'sal-sl-Convi-0.98'], cham: 'ĐÚNG', chamVi: 'Hứa đúng, còn để lại khoảng €8.400 vì hơi dè.', hoc: ['Model đang đoán Convi thấp hơn thật 1,2–1,5 điểm ở cả hai round. Đừng hạ mức hứa Convi chỉ vì model.', 'Bảng đối chứng model nói 98% là lỗ, chính vì nó đoán Convi thấp. Tin số giao thật hơn.'],
  },
  {
    id: 'sal-save', phong: 'Sales', ten: 'SAVE: hứa giao 92% → 96%, giao được 95,0%',
    o: [['Service level hứa', '92%', '96%'], ['Contract index', '0,9253', '0,9933 (cả gói điều khoản)']],
    viSao: ['SAVE chiếm hơn nửa doanh thu, nên mỗi điểm hứa ở đây to nhất.', 'Model lúc nộp đoán giao 97,3%, dư 1,3 điểm. R1 giao thật 96,4%.', 'ChatGPT đã đề xuất 95%. Đội tính: 96 hơn 95 miễn là giao thật trên khoảng 95,5–95,7%, và kỳ vọng thật khoảng 96,4% nên vẫn chọn 96. Biên thật chỉ còn khoảng nửa điểm.'],
    ketQua: [`Giao thật ${pc(k1('SAVE').slOrderLines)} → ${pc(k2('SAVE').slOrderLines)}, thiếu đúng 1 điểm so với hứa. [game]`, `Thưởng/phạt ${f12('SAVE', 'Service level')}. Luật phạt gấp đôi độ tụt CI tính ra ${eur(huaKhac('SAVE').luat)}, sát số game. [game / suy luận]`, `Cả gói SAVE vẫn hơn R1 ${eur(k2('SAVE').revenue - k1('SAVE').revenue)} doanh thu. [game]`, `Nếu hứa 95% mà vẫn giao 95,0%: ${hk('SAVE', 0.95)}, ROI khoảng 30,1%. Hứa 94%: ${hk('SAVE', 0.94)}. Giữ 92% như R1: ${hk('SAVE', 0.92)}. [suy luận]`],
    dc: ['sal-sl-SAVE', 'sal-sl-SAVE-0.95', 'sal-sl-SAVE-0.94'], cham: 'SAI', chamVi: 'Nâng khỏi 92% là đúng, nhưng 96% là quá tay 1 điểm. Sai lầm đắt nhất của R2.', hoc: ['Phạt nặng gấp 4 thưởng: lúc phân vân thì hứa thấp hơn một nấc.', 'Ngưỡng SAVE 95 hay 96 nằm ở mức giao 95,7% nếu biết chắc. Vì mức giao còn lệch khoảng 1 điểm, chỉ hứa 96 khi dự báo đã khử lệch từ 96,0% trở lên.', 'R1 model đã đoán SAVE cao hơn thật 1,3 điểm. Lỗi lặp lại thì phải trừ thẳng vào mức hứa, không ghi chú rồi bỏ qua.'],
  },
  {
    id: 'sal-shelf', phong: 'Sales', ten: 'Shelf life hứa cả 3 khách: 68% → 72%',
    o: [['Shelf life hứa', '68%', '72%'], ['Đổi lấy CI', '—', 'Super +0,036 · Convi +0,012 · SAVE +0,012']],
    viSao: ['R1 giao hàng còn 82–84% hạn trong khi chỉ hứa 68%: đang cho không.', '72% là mức tốt nhất trong model. 73% rơi 0,68 điểm vì bắt đầu phải hủy nhiều.'],
    ketQua: [`Hàng giao còn hạn: Super ${pc(k1('Super').attainedShelfLife)} → ${pc(k2('Super').attainedShelfLife)}, Convi ${pc(k1('Convi').attainedShelfLife)} → ${pc(k2('Convi').attainedShelfLife)}, SAVE ${pc(k1('SAVE').attainedShelfLife)} → ${pc(k2('SAVE').attainedShelfLife)}. [game]`, `Hàng hủy ${f12('Costs of scrap')}, KPI obsolete 1,9% → 3,7%. Một phần do hứa tươi hơn, một phần do đơn dồn cục; game không tách. [game]`],
    dc: ['sal-shelf'], cham: 'ĐÚNG', chamVi: 'CI tăng đáng tiền hơn phần hàng hủy thêm.', hoc: ['Số này là trung bình nên không có nghĩa là hứa 80% được: hàng già nhất mới quyết định hủy hay không.', 'R3 thử lại 73–75% với bảng CI mới. Model từng đoán hủy cao hơn thật, nên có thể còn chỗ.'],
  },
  {
    id: 'sal-promo-super', phong: 'Sales', ten: 'Super: khuyến mãi Light → None',
    o: [['Promotional pressure', 'Light', 'None'], ['Đổi CI', '—', '+0,0105']],
    viSao: ['Super không phải khách "value for money", nên khuyến mãi chỉ đẩy lượng ít, trong khi giá bị trừ.', 'Heavy cho Super đã thử: kém None 0,20 ROBUST.'],
    ketQua: ['Bán thêm nhờ khuyến mãi: 0% ở cả 6 SKU, đúng như chọn. [game]', `Lãi gộp Super ${eur(k1('Super').grossMarginPerWeek)} → ${eur(k2('Super').grossMarginPerWeek)} mỗi tuần (gồm cả các thay đổi khác). [game]`],
    dc: ['sal-promo-Super'], cham: 'ĐÚNG', chamVi: 'Lợi nhỏ, lại bớt được một nguồn dao động.', hoc: ['Khách không nhạy khuyến mãi thì bán đúng giá.'],
  },
  {
    id: 'sal-heavy-convi', phong: 'Sales', ten: 'Convi: khuyến mãi Light → Heavy',
    o: [['Promotional pressure', 'Light', 'Heavy'], ['Đổi CI', '—', '−0,0045']],
    viSao: ['Convi là khách "value for money": cùng mức khuyến mãi mà bán thêm gấp đôi.', 'CI chỉ mất 0,0045. Ghi chép ước None kém Heavy khoảng 0,8 điểm.'],
    ketQua: [`Bán thêm 9,5–10,3% tùy SKU. Model lúc nộp chỉ đoán 7,0–8,2%. [game / model]`, `Doanh thu hợp đồng ${deur(fd('Convi', 'Contracted sales revenue'))} so với R1 (gồm cả CI tăng). [game]`],
    dc: ['sal-promo-Convi'], cham: 'ĐÚNG', chamVi: 'Bán được nhiều hơn dự kiến mà mức giao vẫn 98,4%.', hoc: ['Giữ Heavy cho Convi. Chỉ 3 SKU PET, chạy trên dây chuyền còn trống giờ.'],
  },
  {
    id: 'sal-heavy-save', phong: 'Sales', ten: 'SAVE: khuyến mãi Light → Heavy (horizon Long)',
    o: [['Promotional pressure', 'Light', 'Heavy'], ['Promotion horizon', 'Long', 'Long (khóa)'], ['Đổi CI', '—', '−0,0045']],
    viSao: ['SAVE cũng là khách "value for money" và mua cả 6 SKU, nên đây là khoản tăng lượng lớn nhất.', 'Ghi chép có cảnh báo: nếu biến động nhu cầu tăng ×1,25 thì điểm an toàn mất 3,76. Đội chấp nhận.'],
    ketQua: [`Bán thêm 9,7–11,0% tùy SKU, doanh thu hợp đồng ${deur(fd('SAVE', 'Contracted sales revenue'))} so với R1 (gồm cả CI tăng). [game]`, `Cái giá: nhu cầu giật mạnh hơn. Hệ số biến động (CV) R1 → R2: Orange 1L ${cvs('Orange 1L')}, C-power 1L ${cvs('C-power 1L')}, Orange PET ${cvs('Orange PET')}, Mango PET ${cvs('Mango PET')}. [game]`, `Tuần 21 khách đặt ${nf(Math.max(...g2.weeklyDemand['Orange 1L']))} chai Orange 1L, gấp khoảng 3,5 lần tuần thường. [game]`, 'SAVE giao tụt 1,4 điểm và bị phạt €53.581. [game / suy luận]'],
    dc: ['sal-promo-SAVE'], cham: 'MỘT PHẦN', chamVi: 'Doanh thu đúng, nhưng không tăng đệm hàng tương xứng nên một phần quay lại thành tiền phạt.', hoc: ['Heavy là quyết định của ba phòng: Sales bán, Supply Chain tăng đệm, Operations chừa giờ. R2 chỉ làm hai trong ba.', 'Model chưa có phần biến động tăng khi Heavy, nên số +ROI trong bảng đối chứng là cận trên.', 'Bảng đối chứng còn giữ forecast +5% khi trả về Light, nên thổi phồng thêm. Cho forecast đi cùng (0–2%) thì model chỉ còn khoảng +1,6 đến +1,8 điểm.'],
  },
  {
    id: 'sal-forecast', phong: 'Sales', ten: 'Forecast: 0% → +5% cho cả 6 SKU',
    o: [['Increase forecast', '0%', '+5% (cả 6 SKU)'], ['Tổng nhu cầu dự báo', '—', '434.910 đơn vị/tuần']],
    viSao: ['Luật R2: khuyến mãi không tự nâng forecast. Không bấm tay thì mua và sản xuất thiếu.', 'Game chỉ cho nhảy bước 5%. Model gợi ý +5% cho cả 6 SKU.'],
    ketQua: ['Nhu cầu thật 442.111 đơn vị/tuần, cao hơn mức gốc 6,7%, vượt forecast 1,6%. [game]', `Sai lệch forecast từng SKU −1,5% đến −2,1%: thấp đều cả 6 mã. [game]`],
    dc: ['sal-fc0', 'sal-fc0.1'], cham: 'ĐÚNG', chamVi: '+5% gần sự thật hơn +10%; thiếu một chút.', hoc: ['Heavy cho khách "value for money" bán thêm khoảng 10%, không phải 7–8%. R3 dùng số thật này để tính forecast.', 'SKU nào phần lớn bán cho khách Heavy thì cân nhắc +10% riêng cho nó.'],
  },
  {
    id: 'sal-pallet', phong: 'Sales', ten: 'Super đổi Box → Pallet, Convi đổi Pallet layer → Pallet',
    o: [['Super, trade unit', 'Box', 'Pallet'], ['Convi, trade unit', 'Pallet layer', 'Pallet'], ['SAVE', 'Pallet', 'Pallet']],
    viSao: ['Soạn nguyên pallet nhanh hơn soạn thùng. CI chỉ mất 0,0012 và 0,0002.', 'Ghi chép ước +0,29 điểm.'],
    ketQua: [`Giờ công kho TP lại tăng ${W.fg.hoursPerWeek} → ${X.fg.hoursPerWeek} giờ/tuần, thời vụ ${f12('Outbound flexible manpower')}. [game]`, `Pallet qua kho ${n1(W.fg.palletsPerWeek)} → ${n1(X.fg.palletsPerWeek)} mỗi tuần (+5,9%), giờ công +7,8%. Phần tiết kiệm nhờ pallet không lộ ra trong số tổng. [game]`],
    dc: ['sal-tu'], cham: 'CHƯA CHẤM ĐƯỢC', chamVi: 'Model nói bớt khoảng €12.000 thời vụ, game lại tăng €11.368 vì lượng và ngày đỉnh cùng tăng.', hoc: ['Giữ Pallet vì gần như không mất giá, nhưng đừng ghi khoản tiết kiệm này vào kế hoạch.', 'Đây là chỗ model lệch ngược chiều giữa hai round, chưa rõ nguyên nhân.'],
  },
  {
    id: 'sal-giu', phong: 'Sales', ten: 'Giữ order deadline, payment term 1 tuần, chia hàng Proportional, đủ 15 ô sản phẩm',
    o: [['Order deadline', '17.00 / 12.00 / 20.00', 'giữ'], ['Payment term khách', '1 tuần', 'giữ'], ['Shortage rule', 'Proportional', 'giữ'], ['Category management', '15 ô', 'giữ']],
    viSao: ['Đưa deadline SAVE sớm lên có thể giúp giao tốt hơn, nhưng mất CI, và bằng chứng yếu: phải tin trên 71% mới đáng.', 'Bỏ SKU nào cũng mất doanh thu nhiều hơn chi phí tiết kiệm được (−1,42 đến −24,07 ROBUST).'],
    ketQua: ['SAVE vẫn thấp hơn Super trên cùng SKU ở cả 6 mã, cả hai round: trung bình 1,5 điểm (R1) và 1,8 điểm (R2). [game]', `Khách trả sau 1 tuần góp phần làm Payment terms âm ${eur(-f2('Payment terms'))}. [game]`],
    dc: [], cham: 'CHƯA CHẤM ĐƯỢC', chamVi: 'Payment term thì đúng. Deadline SAVE 20.00 vẫn là nghi phạm chưa thử.', hoc: ['SAVE chốt đơn 20.00 và luôn giao kém hơn Super chốt 17.00. R3 đo CI khi đổi deadline về 17.00 trước khi quyết.'],
  },
  // ------------------------------------------------ SUPPLY CHAIN: thành phẩm
  {
    id: 'sc-o1l', phong: 'Supply Chain', ten: 'Orange 1L: production interval 4 → 3 ngày, safety stock 2,8 → 3,1 tuần',
    o: [['Production interval', '4 ngày', '3 ngày'], ['Safety stock TP', '2,8 tuần', '3,1 tuần']],
    viSao: ['SKU 1L lớn nhất. R1 cho thấy rút chu kỳ làm hàng hủy giảm mạnh, nên rút tiếp.', 'Tăng safety stock vì có Heavy ở SAVE. Phép thử: 2,4 tuần cho ROI thường cao hơn 0,61 nhưng gãy khi nhu cầu biến động.', 'Nhóm production interval được ước +1,41 ROBUST / +1,37 ROI.'],
    ketQua: [`Giao theo dòng đơn ${sl('Orange 1L')}: vẫn tụt dù nhiều đệm hơn. Riêng SAVE ${saveSl('Orange 1L')}. [game]`, `Biến động nhu cầu ${cvs('Orange 1L')}; tuần 21 đặt 465.000 chai. [game]`, `Hàng hủy ${hs('Orange 1L')}; tồn ${ton('Orange 1L')}. [game]`, `Số mẻ ${lo('Orange 1L')}; model lúc nộp đoán 43,3. Hao đầu mẻ ${eur(p1('Orange 1L').startupLoss)} → ${eur(p2('Orange 1L').startupLoss)}. [game / suy luận]`],
    dc: ['sc-int-Orange 1L', 'sc-ss-Orange 1L'], cham: 'MỘT PHẦN', chamVi: 'Chu kỳ 3 ngày có lợi; thêm 0,3 tuần tồn trên SKU lớn nhất thì model cho là lỗ.', hoc: ['Đỉnh 3,5 lần tuần thường thì 0,3 tuần đệm không cứu nổi. Đệm nên để ở SKU nhỏ, rẻ hơn nhiều.', 'Dưới 4 ngày, game gộp bớt mẻ (37 thay vì 43), nên lợi thật của việc rút tiếp nhỏ dần.'],
  },
  {
    id: 'sc-c1l', phong: 'Supply Chain', ten: 'C-power 1L: giữ interval 6 ngày, safety stock 2,5 → 2,1 tuần',
    o: [['Production interval', '6 ngày', '6 ngày (giữ)'], ['Safety stock TP', '2,5 tuần', '2,1 tuần']],
    viSao: ['Nằm trong nhóm giảm tồn thành phẩm để bớt vốn và bớt hàng hủy: cả nhóm ước +0,51 ROBUST / +0,36 ROI.', 'Ghi chép lúc nộp không có lý do riêng cho con số 2,1; đó là mức máy dò chọn.'],
    ketQua: [`Giao theo dòng đơn ${sl('C-power 1L')}. Riêng SAVE ${saveSl('C-power 1L')}, tụt 2,1 điểm. [game]`, `Biến động nhu cầu ${cvs('C-power 1L')}: tăng mạnh nhất trong 6 SKU. [game]`, `Tồn ${ton('C-power 1L')}; hàng hủy ${hs('C-power 1L')}. [game / suy luận]`],
    dc: ['sc-ss-C-power 1L'], cham: 'SAI', chamVi: 'Cắt đệm đúng SKU mà nhu cầu bắt đầu giật mạnh nhất.', hoc: ['Bật Heavy thì không cắt safety stock của SKU đi kèm. Tiết kiệm €5.985 vốn tồn, đổi lại SAVE tụt 2,1 điểm trên mã này.', 'Model nói cắt là có lời nhẹ vì nó giữ biến động nhu cầu của R0. Đây là chỗ không nên nghe model.'],
  },
  {
    id: 'sc-m1l', phong: 'Supply Chain', ten: 'Mango 1L: interval 15 → 14 ngày, safety stock 2,2 → 1,8 tuần',
    o: [['Production interval', '15 ngày', '14 ngày'], ['Safety stock TP', '2,2 tuần', '1,8 tuần']],
    viSao: ['SKU nhỏ nhất, hủy nhiều nhất. Rút 1 ngày và bớt đệm để hàng trẻ hơn khi khách đòi shelf life 72%.', 'ChatGPT đề nghị 12 ngày với 2,0 tuần: thử thì kém.'],
    ketQua: [`Giao theo dòng đơn ${sl('Mango 1L')}, thấp nhất trong 6 SKU ở cả hai round. [game]`, `Hàng hủy ${hs('Mango 1L')}: vẫn cao nhất. Tồn ${ton('Mango 1L')}. [game]`],
    dc: ['sc-int-Mango 1L', 'sc-ss-Mango 1L'], cham: 'HÒA', chamVi: 'Vừa hủy nhiều vừa thiếu hàng, đổi chút ít không ăn thua.', hoc: ['SL của khách tính theo dòng đơn: mã nhỏ nhất kéo SAVE xuống y như mã lớn nhất. Đừng coi thường Mango 1L.', 'Rút chu kỳ xuống 10–12 ngày đã thử trong model trước khi nộp: vẫn kém chút ít. Mã này chưa có lời giải tốt, cần nghĩ thêm.'],
  },
  {
    id: 'sc-opet', phong: 'Supply Chain', ten: 'Orange PET: interval 8 → 6 ngày, safety stock 2 → 2,1 tuần',
    o: [['Production interval', '8 ngày', '6 ngày'], ['Safety stock TP', '2 tuần', '2,1 tuần']],
    viSao: ['SKU nhiều chai nhất, Convi và SAVE đều Heavy. Chu kỳ ngắn phản ứng nhanh hơn với đơn dồn.', 'Đổi về 7 hoặc 8 ngày kém 0,2–0,4 điểm trong phép thử.'],
    ketQua: [`Giao theo dòng đơn ${sl('Orange PET')}: SKU duy nhất giao tốt lên, dù nhu cầu tăng 6,6%. [game]`, `Biến động nhu cầu ${cvs('Orange PET')}. Hàng hủy ${hs('Orange PET')}; tồn ${ton('Orange PET')}. [game]`, `Số mẻ ${lo('Orange PET')}. [game / suy luận]`],
    dc: ['sc-int-Orange PET', 'sc-ss-Orange PET'], cham: 'ĐÚNG', chamVi: 'Cặp chu kỳ ngắn hơn và đệm giữ nguyên là công thức chạy tốt nhất R2.', hoc: ['Lấy đây làm mẫu cho các SKU Heavy: rút chu kỳ, không cắt đệm.', 'Model đang đoán mã này thấp hơn thật 2,6 điểm. Đừng tăng đệm thêm vì model lo hộ.'],
  },
  {
    id: 'sc-cpet', phong: 'Supply Chain', ten: 'C-power PET: giữ interval 15 ngày, safety stock 2,7 → 2 tuần',
    o: [['Production interval', '15 ngày', '15 ngày (giữ)'], ['Safety stock TP', '2,7 tuần', '2 tuần']],
    viSao: ['Hứa shelf life 72% thì hàng chỉ được già tối đa 5,6 tuần. Đệm 2,7 cộng chu kỳ 3 tuần là 5,7: phải hạ, nhưng chỉ cần xuống 2,6. Đội hạ hẳn về 2.', 'Rút chu kỳ xuống 10–11 ngày bị loại vì cần 2 mẻ trộn dưới mức tối thiểu 8.000 L.'],
    ketQua: [`Giao theo dòng đơn ${sl('C-power PET')}. Riêng SAVE ${saveSl('C-power PET')}, tụt 2,5 điểm, nhiều nhất trong 6 SKU. [game]`, `Biến động nhu cầu gần như không đổi (${cvs('C-power PET')}). Vậy thủ phạm chính nhiều khả năng là phần đệm bị cắt. [suy luận]`, `Hàng hủy ${hs('C-power PET')}: cắt đệm cũng không giảm được hủy. Tồn ${ton('C-power PET')}. [game / suy luận]`],
    dc: ['sc-ss-C-power PET'], cham: 'SAI', chamVi: 'Bằng chứng rõ nhất rằng cắt đệm làm tụt giao hàng: nhu cầu không giật thêm mà giao vẫn rơi.', hoc: ['Tiết kiệm €1.781 vốn tồn, đổi lấy cú tụt lớn nhất của SAVE. Nếu còn hứa 72% và chạy 15 ngày thì đặt được tối đa 2,6 tuần.', 'Model mới cũng cho ô này là lỗ, dù nhẹ.'],
  },
  {
    id: 'sc-mpet', phong: 'Supply Chain', ten: 'Mango PET: giữ interval 10 ngày, safety stock 2,4 → 2 tuần',
    o: [['Production interval', '10 ngày', '10 ngày (giữ)'], ['Safety stock TP', '2,4 tuần', '2 tuần']],
    viSao: ['Cùng nhóm giảm tồn thành phẩm. R1 mã này giao 98,9%, nên được coi là dư đệm.', 'Ghi chép không có lý do riêng cho con số 2,0.'],
    ketQua: [`Giao theo dòng đơn ${sl('Mango PET')}. Riêng SAVE ${saveSl('Mango PET')}, tụt 2,0 điểm. [game]`, `Biến động nhu cầu ${cvs('Mango PET')}. Hàng hủy ${hs('Mango PET')}; tồn ${ton('Mango PET')}. [game / suy luận]`],
    dc: ['sc-ss-Mango PET'], cham: 'SAI', chamVi: 'Dư đệm của R1 là dư khi Light, không phải khi Heavy.', hoc: ['Tiết kiệm €3.708 vốn tồn. Trả về khoảng 2,4 tuần nếu R3 còn Heavy.'],
  },
  // ------------------------------------------------ SUPPLY CHAIN: nguyên liệu
  {
    id: 'sc-nl-orange', phong: 'Supply Chain', ten: 'Cam: safety stock 4 → 4,8 tuần, giữ lot 0,5 tuần',
    o: [['Safety stock NL', '4 tuần', '4,8 tuần'], ['Lot size', '0,5 tuần', '0,5 tuần (giữ)']],
    viSao: ['Đi kèm việc hạ cam kết Squeeze: NCC giao kém hơn thì mình giữ nhiều hơn.', '6 SKU đều dùng cam, thiếu là dừng cả nhà máy. Hạ xuống 4,2 kém 0,49 ROBUST.'],
    ketQua: [`Tồn cam ${n1(c1('Orange').stockWeeks)} → ${n1(c2('Orange').stockWeeks)} tuần, giá trị ${eur(c1('Orange').stockValue)} → ${eur(c2('Orange').stockValue)}. [game]`, `Đủ hàng ${pc(c1('Orange').availability)} → ${pc(c2('Orange').availability)}. [game]`, `Thuê bồn ngoài ${f12('Outsourcing tank yard')}. [game]`],
    dc: ['sc-ssn-Orange'], cham: 'ĐÚNG', chamVi: 'Tốn €24.719 vốn và €6.440 thuê bồn, đổi lấy cam không đứt dù NCC trễ gần 30%.', hoc: ['Khoản này kéo hạng phòng SC xuống (hạng chấm bằng giá trị tồn) nhưng ROI cả đội cần nó.', 'Cam đặt kiểu lot 0,5 tuần, bồn nhỏ, vẫn hợp lý.'],
  },
  {
    id: 'sc-nl-pack', phong: 'Supply Chain', ten: 'Pack: safety stock 2,1 → 3,1 tuần, giữ lot 1,2 tuần',
    o: [['Safety stock NL', '2,1 tuần', '3,1 tuần'], ['Lot size', '1,2 tuần', '1,2 tuần (giữ)']],
    viSao: ['Bù cho Tight hạ cam kết 82%. Bao bì 1L rẻ và gọn nên đệm thêm gần như không tốn.'],
    ketQua: [`Tồn ${n1(c1('Pack').stockWeeks)} → ${n1(c2('Pack').stockWeeks)} tuần, giá trị ${eur(c1('Pack').stockValue)} → ${eur(c2('Pack').stockValue)}. [game]`, `Đủ hàng ${pc(c2('Pack').availability)}. [game]`],
    dc: ['sc-ssn-Pack'], cham: 'ĐÚNG', chamVi: 'Thêm €5.416 vốn, không bao giờ thiếu.', hoc: ['Đủ 100% hai round liền: có thể hạ nhẹ về 2,6–2,8 để thử, nếu không hạ cam kết thêm.'],
  },
  {
    id: 'sc-nl-pet', phong: 'Supply Chain', ten: 'PET: giữ safety stock 1,4 tuần, lot 0,3 → 0,1 tuần',
    o: [['Safety stock NL', '1,4 tuần', '1,4 tuần (giữ)'], ['Lot size', '0,3 tuần', '0,1 tuần']],
    viSao: ['PET cồng kềnh nhất. Một xe đầy khoảng 0,15 tuần, nên lúc nộp đội nghĩ đặt 0,1 là mỗi lần đúng một xe: vẫn được giá xe đầy, tồn ít nhất.', 'Đi kèm kho NL 400 chỗ. Lot 0,4 kém 0,52 ROBUST.'],
    ketQua: [`Tồn ${n1(c1('PET').stockWeeks)} → ${n1(c2('PET').stockWeeks)} tuần (${eur(c1('PET').stockValue)} → ${eur(c2('PET').stockValue)}); đủ hàng ${pc(c2('PET').availability)}. [game]`, `Số lần giao ${n1(c1('PET').orderLines)} → ${n1(c2('PET').orderLines)}; cỡ đơn ${nf(c1('PET').orderSize)} → ${nf(c2('PET').orderSize)} chai. [game]`, 'Đội đoán sai cỡ đơn: mỗi lần giao thật khoảng 6 xe, bằng hai phần ba lượng mua một tuần, không phải một xe. [suy luận]', 'Mỗi lần giao thêm là 1 giờ nhận hàng, cộng 2 giờ kiểm vì R2 bật kiểm Transparant. [luật]'],
    dc: ['sc-lot-PET'], cham: 'HÒA', chamVi: 'Tồn giảm €2.286 nhưng thêm 12 chuyến phải nhận và kiểm. Phần lớn khoản lời model báo là mức giao tăng, mà game không cho thấy.', hoc: ['Lot nhỏ và bật kiểm cộng dồn: 39 chuyến × 3 giờ. Nếu R3 còn kiểm PET, thử lot 0,2.'],
  },
  {
    id: 'sc-nl-mango', phong: 'Supply Chain', ten: 'Xoài và Vitamin C: xoài 4,6 → 4 tuần; Vitamin C 4,4 → 5 tuần, lot 2,1 → 2',
    o: [['Mango: safety stock / lot', '4,6 / 2,6 tuần', '4 / 2,6 tuần'], ['Vitamin C: safety stock / lot', '4,4 / 2,1 tuần', '5 / 2 tuần']],
    viSao: ['Xoài: Bio Mango giữ hẹn 96,7% và R1 đủ 100%, nên bớt đệm.', 'Vitamin C: R1 chỉ đủ 98,1%, lại hạ cam kết, nên thêm đệm và rút lot cho về đều hơn.'],
    ketQua: [`Xoài: đủ ${pc(c2('Mango').availability)}, tồn ${eur(c1('Mango').stockValue)} → ${eur(c2('Mango').stockValue)}: tiền tồn không giảm vì tiêu thụ và cỡ lô tăng. [game]`, `Vitamin C: đủ ${pc(c1('Vitamin C').availability)} → ${pc(c2('Vitamin C').availability)}, tồn ${eur(c1('Vitamin C').stockValue)} → ${eur(c2('Vitamin C').stockValue)}. [game]`],
    dc: ['sc-ssn-Mango', 'sc-ssn-Vitamin C', 'sc-lot-Vitamin C'], cham: 'ĐÚNG', chamVi: 'Hai ô nhỏ, đi đúng hướng.', hoc: ['Vitamin C vẫn là nguyên liệu hở nhất. Thêm nửa tuần đệm chỉ tốn khoảng €1.000 vốn [model].'],
  },
  {
    id: 'sc-frozen', phong: 'Supply Chain', ten: 'Giữ frozen period 3 tuần',
    o: [['Frozen period', '3 tuần', '3 tuần (giữ)']],
    viSao: ['Model chưa mô hình ô này đủ tốt để dám đổi. Mọi chu kỳ sản xuất đều dưới 15 ngày nên không vướng.'],
    ketQua: ['Không có đối chứng: ba round liền đều 3 tuần. [game]', 'Kế hoạch bị khóa 3 tuần trong khi đơn có tuần gấp 3,5 lần bình thường: nhiều khả năng sản xuất không kịp phản ứng. [suy luận, chưa kiểm]'],
    dc: [], cham: 'CHƯA CHẤM ĐƯỢC', chamVi: 'Chưa ai biết 3 tuần có phải mức tốt.', hoc: ['Đọc Info Center R3 về frozen period trước khi quyết. Đây là ô ít hiểu nhất của phòng SC.'],
  },
];
