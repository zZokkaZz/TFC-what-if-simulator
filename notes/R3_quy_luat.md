# QUY LUẬT QUA CÁC VÒNG, VÀ BỘ 13 Ô CHO ROUND 3

> 24/12/2026, cập nhật 25/12 sau phản biện vòng 4 của ChatGPT. Rút từ số thật của các vòng: thử R0, R1, R2 và chính thức R0, R1, R2 (riêng quy luật đạt kế hoạch có thêm vòng thử R−2).
> **[game]** số thật · **[model]** web hoặc mô phỏng tính · **[suy luận]** suy ra, chưa đo.
> In lại toàn bộ bằng chứng: `npx tsx scripts/quy-luat.ts` (trong gói gửi ChatGPT: `node quy-luat.mjs`). Phiếu nhập: `notes/R3_phieu_nhap_13_o.md`.

> **Thêm ngày 25/12: bộ 15 ô** = bộ 13 ô trong bài này + Super hứa hạn dùng 76%, SAVE 68%, đệm Orange 1 liter 2,3. Kỳ vọng **35,9%**, xấu nhất 34,7% [model]. Phiếu: `notes/R3_phieu_nhap_15_o.md`, bằng chứng: ASSUMPTIONS mục 70. Các số dưới đây vẫn đo quanh bộ 13 ô.

## 0. ROUND 3 ĐÃ CHẤM (26/12/2026). Đọc mục này trước

Các mục dưới viết **trước** khi có kết quả Round 3, số model trong đó là của model cũ. Bản phân tích đủ: `OFFICIAL_R3_ANALYSIS.md`. Chạy lại phép chấm: `npx tsx scripts/quy-luat-r3.ts`.

| # | Quy luật (mục 4) | Round 3 thật [game] | Kết luận |
|---|---|---|---|
| 1 | Đạt kế hoạch chỉ mất vì làm thêm giờ và thiếu nguyên liệu | 6 ô mới lệch TB 0,30 điểm | **Đúng** |
| 2 | Chốt đơn 20.00 bị giao kém | SAVE về 14.00: từ hụt hơn Super 1,83 điểm thành hụt ít hơn 0,25 | **Đúng hướng** |
| 3 | Vòng sau vòng tốt là vòng tụt | Không tụt: 98,3%, cao nhất từ trước tới nay. Lần này không cắt đệm mã nhỏ, SAVE không nâng hứa | **Để ý ở Round 4** |
| 4 | Cắt đệm mã nhỏ là hụt ngay | Làm dày mã nhỏ thì bớt hụt (Mango 1L 6,7 → 1,6%, C-power PET 4,4 → 2,0%) nhưng hủy tăng (8,8 → 13,3%, 7,6 → 11,7%). Cắt mã LỚN không hụt thêm | **Nói lại** |
| 5 | Đếm theo dòng đơn: dồn đệm vào mã nhỏ | Orange 1L cắt 3,1 → 2,3 tuần, hụt 3,1 → 2,2% | **Đúng** |
| 6 | Thiếu trừ gấp đôi, dư được một nửa | Khớp thưởng phạt cả ba khách trong €450 | **Đúng** |
| 7 | Xưởng phản ứng chậm 4–6 tuần | +0,08 rồi +0,51, p = 0,009, 30 chuỗi | **Đúng**, chắc hơn trước |
| 8 | Luật ưu tiên khách có tác dụng | SAVE ×0,95, nhưng Super xếp cuối cũng ×0,93 | **Chưa rõ.** Giữ cũng không hại |
| 9 | Hàng bị loại vẫn phải trả tiền | 5/5 nguyên liệu | **Đúng** |
| 10 | Hạ reliability thì rẻ dần | Squeeze 83%: giá đúng 0,9171, đúng hẹn 71,6 → 68,4%, cam vẫn đủ 100% | **Đúng** |
| 11 | Phí mỗi ngày tính 130 ngày | Khớp tuyệt đối. Nhưng "Conventional lợi €25.000" là **SAI** | Luật đúng, kết luận sai |
| 12 | Forecast lệch một chiều là thiếu đệm ngầm | Forecast 0% lệch không quá 0,3% | **Đúng** |
| 13 | Máy trộn tính theo mẻ thật | 646,9 mẻ, lệch 0,57% | **Đúng** |

**Luật mới rút ra từ Round 3**

1. **Kho thuê có phí xử lý hàng €5,45 mỗi pallet** (€1,25 nhận + 6 phút người), ngoài phí chỗ. Round 3 mất €21.481 đến €32.849 so với tự làm 1.300 chỗ, 3 người.
2. **Mỗi khách một giới hạn hạn dùng.** Hàng già đi về khách dễ tính. Mỗi 1% hứa thêm đáng €7.131 ở Super, €3.066 ở Convi, €7.418 ở SAVE. Mức vừa phải: Super 82 / Convi 68 / SAVE 66.
3. **Kho nhà rẻ nhất quanh 1.300–1.425 chỗ, 3 người.** Kho nguyên liệu 400 chỗ, 2 người là đúng.
4. **Ba ca đủ sức** khi tải khoảng 87%: làm thêm 3,4 giờ mỗi tuần, đạt kế hoạch 91,5%, bớt €63.398.
5. **SAVE giao được 98,1%.** Nhìn lại thì hứa 97% đã thêm €20.387.

**Mục 12 và 13 nay đã có trả lời:** 3 ca chạy được · Conventional có phí ẩn · 130 ngày · SAVE giao 98,1% (đoán 97,7) · Super 98,0% (đoán 96,7) · nhu cầu ba khách không đổi · volume factor vẫn chưa thấy chạy. Còn mở: frozen period khác 3 tuần, bao bì sai chuẩn làm TopSpeed 1 hỏng tới đâu.

## 1. Kết luận nhanh (viết trước khi có kết quả)

1. **Đề nghị bộ 13 ô, kỳ vọng khoảng 35%** [model]. Tình huống xấu nhất đã tính trước là 33,75%. Bộ 9 ô đã chốt: 32,2%, xấu 30,3%. Để nguyên: 29,6%.
2. **Đòn bẩy lớn nhất mà web từng giấu: chạy 3 ca thay vì 4.** Đáng thêm 1,35 điểm. Web cũ tính sai nên báo nó **lỗ 2,35 điểm**.
3. **Round 2 mình thua vì mức giao, không phải vì chi phí.** Giữ được mức giao của Round 1 thì Round 2 đã là 31,37%, ngang đội đầu bảng 31,33% [model trên số game].
4. Đòn bẩy thứ hai là **mức giao của SAVE** (57% doanh thu). Chìa khóa là giờ chốt đơn 20.00 → 12.00.
5. Đã thử mọi mức của **mọi ô** quanh bộ này: cả từng điều khoản hợp đồng với khách và nhà cung cấp, 22 nhà cung cấp, mọi máy, mọi kiểu kho. Không ô nào thêm quá 0,2 điểm một cách chắc chắn. Cho máy tự gộp 11 thay đổi nhỏ thì thêm được 0,7 điểm trên giấy; không lấy, vì từng cái đều nhỏ hơn sai số của web (mục 8).
6. Chuyện "điền một tí là ROI tụt 1–2%" phần lớn là **lỗi web**: đã tìm ra và sửa **15 chỗ** (mục 9). Web bản chung vẫn là bản cũ cho tới khi CEO cho gộp.

## 2. Vì sao mở nhiều lựa chọn mà ROI chỉ tăng ít

**Mẫu số gần như đứng yên.** Investment €3.707.169, trong đó nhà xưởng €2.500.000 và máy €887.500 là **91,4%** [game]. Cắt 10% tồn kho chỉ thêm khoảng 0,3 điểm ROI. Muốn tăng ROI thì phải tăng lợi nhuận: **1 điểm ROI = khoảng €37.000 mỗi round**.

**Lựa chọn mới của Round 3 phần lớn không dành cho mình** [model]: tự thổi chai PET −1,86 điểm, kho Automated −0,73, MCC −0,86, supplier development −0,81, VMI từ −0,12 đến +0,06. Chỉ hai thứ có lời: kho Conventional +0,69 **(SAI: thật ra lỗ, mục 0)** và horizon Long của Convi +0,24. (Soát lại 25/12: tính đủ lợi ích tối đa thì MCC cũng chỉ hòa Conventional. VMI với khách chưa tính phần dự báo tốt lên, nên bật cho SAVE là một cược nhỏ đáng đặt: ASSUMPTIONS 70.6.)

**Chỗ còn tiền là hai chỗ mình đang làm chưa tốt** [game, Round 2]:

| | Mình | Tốt nhất trong bảng |
|---|---:|---:|
| Mức giao (dòng đơn) | 96,74% | 99,17% |
| Doanh thu thực | €4.311.516 | €4.572.531 |
| Lãi gộp | €2.378.774 | €2.500.311 |
| Đạt kế hoạch sản xuất | 94,31% | 94,31% (chính mình) |
| Chi phí sản xuất ÷ doanh thu | 14,33% | 13,93% |
| Hạng phòng: Purchasing / Operations / Sales / Supply Chain | 2 / 18 / 19 / **63** | |

Mình đạt kế hoạch cao nhất bảng, nhưng phải trả lương cho **39,7 giờ máy đứng không mỗi tuần, tức 28%** [game]. Đó là chỗ ca thứ 4 đang đốt tiền.

**Trần của Round 3** nếu ba khách đều được giao như nhau [model]:

| Giao cả ba khách | 97% | 98% | 99% | 100% |
|---|---:|---:|---:|---:|
| Bộ 13 ô | 33,8% | 35,5% | 36,9% | 38,5% |
| Bộ 9 ô | 32,6% | 33,6% | 35,0% | 36,6% |

Lên 99% phải chất thêm đệm Orange 1 liter, mã chiếm 224 pallet mỗi tuần nhu cầu. Tiền kho ăn hết phần lời: đệm 2,5 → 3,1 tuần làm **mất 1,1 điểm** [model]. Vì vậy 35% là mức hợp lý, 36–37% là vòng may, cao hơn nữa không có đường chắc chắn.

## 3. Sáu vòng cạnh nhau [game]

| | Thử R0 | Thử R1 | Thử R2 | Chính R0 | Chính R1 | Chính R2 |
|---|---:|---:|---:|---:|---:|---:|
| **ROI %** | −7,68 | 5,04 | 9,17 | −24,14 | 22,53 | **29,38** |
| Giao dòng %, từng khách | 91,2 / 92,1 / 93,2 | 95,9 / 96,7 / 97,4 | 95,4 / 95,6 / 94,7 | 87,4 / 88,6 / 85,9 | 97,8 / 99,1 / 96,4 | 96,8 / 98,4 / 95,0 |
| Đã hứa % | 95 / 95 / 95 | 95 / 95 / 95 | 96 / 96 / 97 | 90 / 90 / 90 | 92 / 92 / 92 | 96 / 97 / 96 |
| Chốt đơn (giờ) | 20 / 17 / 12 | 20 / 17 / 12 | 20 / 20 / 20 | 17 / 12 / 20 | 17 / 12 / 20 | 17 / 12 / 20 |
| Thưởng (+), phạt (−) € | −322.708 | +17.977 | −47.723 | −955.744 | +170.986 | −38.709 |
| Tải dây chuyền % | 106,9 | 96,6 | 87,6 | 113,5 | 76,3 | 73,5 |
| Đạt kế hoạch % | 78,7 | 89,6 | 91,1 | 74,0 | 94,0 | 94,3 |
| Tăng ca + thuê đóng chai € | 66.670 | 28.704 | 6.271 | 203.950 | 4.697 | 3.068 |
| Tồn thành phẩm € | 172.349 | 164.402 | 140.256 | 251.424 | 246.194 | 230.235 |
| Kho thành phẩm € | 234.332 | 212.806 | 192.678 | 310.238 | 245.860 | 258.013 |
| Hủy hàng € | 40.203 | 37.242 | 24.220 | 60.384 | 12.619 | 25.723 |

Thứ tự khách: vòng thử = Food & Groceries / LAND Market / Dominick's; vòng chính thức = Super / Convi / SAVE.

**Mỗi vòng mắc gì:**

| Vòng | Sửa được gì | Mắc gì |
|---|---|---|
| Thử R0 | | Dây chuyền quá tải, Vitamin C hết hàng 31/130 ngày, kho nguyên liệu tràn €35.423, phạt €322.708 |
| Thử R1 | Đổi nhà cung cấp, thêm SMED; phạt thành thưởng | Tiền khách nợ vẫn €382.112 |
| Thử R2 | Khách trả nhanh hơn, vốn nợ giảm €365.000 | Dời LAND Market và Dominick's sang chốt 20.00 (cả ba khách đều 20.00) và cắt đệm: từ thưởng €17.977 thành phạt €47.723 |
| Chính R0 | | Quá tải 113,5%, tăng ca và thuê ngoài €203.950, phạt €955.744 |
| Chính R1 | SMED, tăng tốc, đào tạo, bảo trì: tải còn 76%, giao vọt lên | Hứa thấp (92%) nên phần giao dư chỉ được nửa giá. Thêm ca thứ 4 cùng lúc nên không biết ca đó thừa |
| Chính R2 | Nâng hứa và khuyến mãi Heavy: tiền hợp đồng thêm €610.781 | Cắt đệm 4 mã nhỏ, SAVE vẫn chốt 20.00: thưởng/phạt xấu đi **€209.696**. Ca thứ 4 vẫn thừa |

## 4. Các quy luật, xếp theo độ chắc

| # | Quy luật | Bằng chứng [game] | Độ chắc | Ô Round 3 |
|---|---|---|---|---|
| 1 | **Đạt kế hoạch chỉ mất vì làm thêm giờ và thiếu nguyên liệu** | Info Center ghi: "Adherence is impacted by overtime (as it may disrupt planning) and the availability of components". Công thức 95% × (1 − giờ làm thêm ÷ giờ ca) × sẵn hàng nguyên liệu khớp **42 ô mã × vòng của hai game, sai số trung bình 0,37 điểm, lớn nhất 2,2** | Rất chắc | **4 ca → 3 ca** (mục 5) |
| 2 | **Khách chốt đơn 20.00 bị giao kém nhất** | Đúng cả 5/5 vòng có khách chốt riêng 20.00, kém trung bình hai khách kia 1,1–2,6 điểm. Hồi quy 90 ô khách × mã × vòng: 20.00 so 12.00 là −1,75 ± 0,32 điểm; tính thêm lượng mua của khách thì −2,19 ± 0,37. Web dùng 1,95. Đã loại hai cách giải thích khác, xem ngay dưới bảng | Rất chắc | SAVE 20.00 → **12.00** |
| 3 | **Vòng sau vòng tốt là vòng tụt**, vì cắt đệm và nâng hứa cùng lúc | Hai game đều vậy: 92,2 → 96,7 → 95,2% và 87,3 → 97,8 → 96,7% | Rất chắc | Không cắt thêm đệm mã nhỏ, SAVE không hứa thêm |
| 4 | **Cắt đệm mã nhỏ là hụt ngay** | Chính R2 cắt 4 mã, cả 4 hụt thêm: Mango 1L 6,2 → 6,7% · C-power 1L 3,2 → 4,8 · C-power PET 2,0 → 4,4 · Mango PET 1,1 → 2,8 | Chắc | Mango 1L và C-power PET lên **3 tuần, 10 ngày** |
| 5 | **Mức giao đếm theo dòng đơn**: mã nhỏ nặng bằng mã lớn, mà đệm rẻ hơn 10–30 lần | Một tuần đệm: Orange 1L 224 pallet, C-power PET 6,7 | Chắc | Dồn đệm vào mã nhỏ, cắt Orange 1L 3,1 → **2,5** |
| 6 | **Giao thiếu so với hứa bị trừ gấp đôi, giao dư chỉ được một nửa** | Khớp tiền thưởng/phạt của cả 3 khách Round 2 | Chắc | Hứa thấp hơn mức giao một chút: SAVE **96%**, Convi **98%** |
| 7 | **Xưởng phản ứng chậm:** sau một tuần đơn cao, tuần 1–3 bù 0,14 phần, **tuần 4–6 bù 0,62 phần** | 24 chuỗi mã × vòng, số từng ngày. Cả 4 vòng cùng chiều, mọi cách tính đều cùng chiều, p từ 0,01 tới 0,05 tùy cách. Đúng với frozen 3 tuần | Khá | Đệm phải tự gánh 3 tuần đầu. Convi horizon **Long** (báo trước 7 tuần, Middle chỉ 4) |
| 8 | **Luật ưu tiên khách có tác dụng thật** | Trên cùng lượng hàng thiếu, vòng thử R1–R2 (bật luật) khách đứng đầu hụt ít dòng hơn: × 0,87, khách giữa × 0,96, khách cuối × 1,05. Vòng chính thức (chia đều) không có thứ tự đó. Hai khách lớn, bật so với không bật: t = −3,16, hoán vị p = 0,003 | Khá | **Customer priority**, SAVE đứng đầu |
| 9 | **Hàng bị loại vẫn phải trả tiền** | 15/15 dòng chính thức: mua = nhu cầu ÷ (1 − tỷ lệ loại). Mango Poor loại 8,9%, High 1,0% | Rất chắc | Giữ quality High, trừ Vitamin C đang Middle |
| 10 | **Hạ reliability cam kết thì rẻ dần, có sàn** | Một đường giá chung cho 22 nhà, đoán đúng 17/17 tổ hợp Round 2 không dùng để dựng nó. Dưới niêm yết 2 điểm −0,003 · 5 điểm −0,015 · 8 điểm −0,036 · từ 10 điểm −0,050 | Rất chắc | Squeeze 85 → **83%** (nguyên liệu đang đủ đệm) |
| 11 | **Phí "mỗi pallet mỗi ngày" tính 130 ngày**, không phải 182 | 11/12 dòng tràn kho cho 129–132 ngày | Rất chắc | ~~Thuê kho Conventional lợi thật, khoảng €25.000~~ **SAI, mục 0** |
| 12 | **Forecast lệch một chiều là thiếu đệm ngầm** | Round 2 nhập +5%, nhu cầu thật +6,6 đến +7,2%: bias −1,5 đến −2,1% ở cả 6 mã. Round 1 bias 0 và giao tốt hơn | Chắc | Để forecast **0%**: Weekly demand Round 3 đã gồm khuyến mãi |
| 13 | **Máy trộn tính theo mẻ thật**, cỡ lô dao động | Khớp cả 6 vòng, lệch dưới 0,25% | Rất chắc | Giữ Fruitmix MQ, máy to hơn không lợi |

**Tính lại bằng cách khác, chỉ từ số thô, không dùng model:**
- *Quy luật 1:* để máy tự tìm hệ số thì ra 94,9% × (1 − 0,96 × làm thêm) × sẵn hàng^1,04, tức gần đúng công thức đã chọn. Che từng vòng rồi đoán vòng đó: lệch không quá 0,8 điểm.
- *Quy luật 2 và 8:* ra đúng số cũ tới hai chữ số.
- *Quy luật 7 yếu hơn tôi viết lúc đầu:* tính gộp mọi độ trễ thì rõ, tính từng độ trễ riêng thì mờ (p = 0,21). Vì vậy tôi hạ từ "chắc" xuống "khá". Nó sai thì phần lời của Convi horizon Long và một phần lời của đệm mã nhỏ mất theo; chuyện đó đã nằm trong tình huống "đệm chỉ được nửa tác dụng" ở mục 7 (vẫn 34,55%).

**Quy luật 2 đã bị thử bác bỏ hai cách, và đứng vững:**
- *"Tại khách to thì giao kém?"* Khách chốt 20.00 đúng là khách lớn nhất ở cả hai game. Nhưng ở ba mã PET, Convi mua 60% (chốt 12.00) còn SAVE chỉ 20% (chốt 20.00), mà SAVE vẫn hụt hơn Convi ở **9/9 ô**, trung bình 2,3 điểm. Đưa lượng mua vào hồi quy thì giờ chốt đơn còn rõ hơn, không mờ đi.
- *"Tại thiếu hàng?"* Chênh lệch giữa khách 20.00 và khách 17.00 đứng yên 0,9–1,8 điểm, dù mức hụt chung đổi từ 3,8% tới 14,5%. Vậy là hàng ra trễ, không phải thiếu tồn.
- *Bằng chứng yếu hơn, nói cho đủ:* thử R2 dời Dominick's 12 → 20 thì tụt 2,19 điểm. Nhưng cùng vòng đó đệm các mã PET bị cắt và Dominick's đứng cuối thứ tự ưu tiên, nên riêng con số này có thể cao hơn thật.
- **Một chi tiết web chưa có:** Orange 1 liter gần như không bị (0,4 điểm), C-power 1 liter và Mango 1 liter bị nặng nhất (2,3–2,5 điểm). Tính vào thì ROI kỳ vọng của bộ 13 ô còn 34,65% thay vì 35,00%; thứ tự các bộ không đổi.

## 5. Vì sao Round 0 chạy 3 ca thì vỡ, mà bây giờ lại được

**Vì bây giờ máy nhanh hơn nhiều.** Số ca là 120 giờ ở cả hai lần; thứ thay đổi là việc phải làm.

| | Chính R0 (3 ca) | Round 3, bộ 13 ô (3 ca) |
|---|---:|---:|
| Tốc độ máy | 2.500 L/giờ | 3.300 L/giờ (TopSpeed 1 + Increase speed) |
| Đổi mã, hỏng máy | Chưa SMED, chưa đào tạo, chưa bảo trì | Có đủ cả ba |
| Giờ cần mỗi tuần | 136 (113% của 120) | 107 (89% của 120) [model] |
| Làm thêm + thuê ngoài | 24 giờ, 20% giờ ca | 4,9 giờ, 4,1% giờ ca [model] |
| Đạt kế hoạch | 74,0% | khoảng 90% [model] |

**Bốn bằng chứng độc lập:**
1. **Đạt kế hoạch không phụ thuộc tải, miễn là không phải làm thêm giờ.** Tải 73% (chính R2) đạt 94,3%. Tải 87,6% (thử R2) riêng phần dây chuyền vẫn khoảng 94%, y như nhau [game].
2. **Thử R1 còn chạy sát hơn thế mà vẫn giao tốt nhất game thử:** 2 ca, tải 96,6%, làm thêm 5% giờ ca, đạt kế hoạch 89,6%, ba khách vẫn được giao 95,9 / 96,7 / 97,4% [game]. Bộ 3 ca của mình tải 89%, làm thêm 4%.
3. **Công cụ của chính game báo 80%:** đội đã bấm thử Number of shifts 4 → 3 trong Production interval tool, Utilization rate đi từ 67% lên **80%** [game]. Mentor khuyên giữ 75–85%. 4 ca đang ở 67%, tức là dưới mức nên có.
4. **Tính lại Round 1 và Round 2 với đúng tải thật mà chỉ chạy 3 ca** [suy luận]: Round 1 bớt €100.000 lương, thêm €27.358 làm thêm; Round 2 bớt €80.000, thêm €18.458. Đạt kế hoạch còn khoảng 92%.

**Cái giá phải trả:** đạt kế hoạch 93,6 → 90,4% trên web, mỗi khách giao kém đi 0,2–0,6 điểm. Tiền được vẫn nhiều hơn tiền mất, trừ khi:

| Nếu … | thì 3 ca hết lời khi | Đo được đến nay |
|---|---|---|
| Mỗi điểm đạt kế hoạch mất đi làm phần đang hụt tăng … | trên 16,5% | 6–10% |
| Máy phải chạy nhiều giờ hơn dự tính … | trên 11% (so với 4 ca có SAVE 97%: trên 9%); ở tình huống xấu nhất là trên 7% | Model đoán **dư** giờ chứ không thiếu: Round 1 dư 0,3%, Round 2 dư 1,3% [game so model] |
| Nhu cầu thật cao hơn Weekly demand (forecast không đổi) … | trên 5% | Nhu cầu nền **không đổi** qua ba vòng: 15/15 cặp khách × mã lệch dưới 0,3% [game] |
| Tải từng tuần dao động mạnh hơn … | ở 45% trung bình vẫn còn lời 0,4 điểm | 20–23% ở Round 1, 2; web dùng 27% |

## 6. Bộ 13 ô: ô nào đáng tiền

Thêm dần từng cụm, từ bộ đang nhập [model, trung bình 10 tình huống | tình huống xấu nhất]:

| Bước | Trung bình | Xấu nhất |
|---|---:|---:|
| Đang nhập | 29,62% | 28,54% |
| + Orange 1 liter 2,5, Orange PET 1,7 | +0,69 | +0,90 |
| + Mango 1 liter và C-power PET lên 3 tuần / 10 ngày | +0,88 | +0,54 |
| + SAVE chốt 12.00 | +1,00 | +0,63 |
| + Customer priority, SAVE > Convi > Super | +0,37 | +1,01 |
| + Convi hứa 98%, horizon Long | +0,33 | +0,26 |
| + Kho Conventional | +0,56 | +0,55 |
| + Squeeze 83% | +0,18 | +0,17 |
| + 3 ca | +1,35 | +1,15 |
| **= Bộ 13 ô** | **35,00%** | **33,75%** |

Bỏ riêng một ô khỏi bộ thì mất bao nhiêu:

| Ô | Trung bình | Xấu nhất |
|---|---:|---:|
| 3 ca | −1,35 | −1,15 |
| Orange 1 liter đệm 2,5 | −1,08 | −1,21 |
| SAVE chốt 12.00 | −0,84 | −1,96 |
| Kho Conventional | −0,69 | −0,67 |
| Customer priority | −0,45 | −1,46 |
| Convi horizon Long | −0,24 | −0,48 |
| Mango 1 liter đệm 3,0 | −0,21 | −0,66 |
| Orange PET đệm 1,7 | −0,18 | −0,24 |
| Squeeze 83% | −0,18 | −0,15 |
| Convi hứa 98% | −0,17 | −0,12 |
| Mango 1 liter 10 ngày | −0,17 | −0,23 |
| C-power PET 10 ngày | −0,13 | −0,11 |
| C-power PET đệm 3,0 | −0,10 | −0,18 |

**Tiền đi đâu** so với bộ đang nhập [model]: lợi nhuận €1.110.445 → €1.304.830, thêm **€194.385**.
- Lương đóng chai bớt €80.000, làm thêm giờ tăng €21.827.
- Riêng SAVE: từ phạt €34.486 thành thưởng €38.390. Đổi lại giá hợp đồng SAVE giảm €22.131 vì chốt sớm.
- Kho thành phẩm €252.347 → €209.777, bớt €42.570.
- Mua nguyên liệu bớt €22.775, chủ yếu là cam.
- Giá hợp đồng Convi thêm €15.313. Hủy hàng bớt €5.861.
- Vốn: Investment bớt €41.148 vì tồn kho thấp hơn.

## 7. Chịu đòn: nếu giả định sai thì sao [model]

| Tình huống (trọng số) | Đang nhập | 9 ô | **13 ô** |
|---|---:|---:|---:|
| Như web (14%) | 29,77 | 32,33 | **35,43** |
| Làm thêm giờ hại gấp đôi (8%) | 29,76 | 32,34 | **34,65** |
| Thuê kho thì hết trễ giờ chốt (18%) | 29,77 | 32,78 | **35,51** |
| Giờ chốt ảnh hưởng mạnh hơn (10%) | 29,75 | 32,23 | **35,56** |
| Giờ chốt ảnh hưởng yếu hơn (10%) | 29,84 | 32,10 | **35,11** |
| Luật ưu tiên vô tác dụng (10%) | 29,77 | 32,33 | **34,99** |
| Đệm, chu kỳ chỉ được nửa tác dụng (12%) | 29,50 | 32,43 | **34,55** |
| Vòng xui, hụt thêm 0,5 điểm (8%) | 28,86 | 31,74 | **34,76** |
| Nửa tác dụng và hụt thêm 0,5 (5%) | 28,54 | 31,88 | **33,75** |
| Giờ chốt vô tác dụng (5%) | 30,06 | 30,28 | **33,82** |
| **Trung bình** | 29,62 | 32,22 | **35,00** |
| **Xấu nhất** | 28,54 | 30,28 | **33,75** |

Trọng số và độ rộng là [suy luận] của tôi, không phải số game.

**Bốc ngẫu nhiên mọi giả định, mỗi thứ bốc riêng, 800 lần** (kể cả máy chạy lâu hơn, tải dao động, phí kho lạ):

| | Trung bình | 90% số lần nằm trong | Trên 31,33% (đội đầu Round 2) |
|---|---:|---:|---:|
| Đang nhập | 29,6% | 27,5–31,4 | 6% |
| 9 ô | 32,3% | 30,6–34,0 | khoảng 87% |
| 13 ô nhưng giữ 4 ca | 33,6% | 32,0–35,3 | 98% |
| **13 ô** | **34,9%** | **32,1–37,1** | **98–99%** |

- 3 ca hơn 4 ca ở **95–97% số lần** (ba loạt, mỗi loạt 400 lần), trung bình +1,3 đến +1,4 điểm.
- Nếu mọi giả định cùng sai một lúc: 13 ô 23,9% · 13 ô giữ 4 ca 30,3% · 9 ô 30,0% · đang nhập 28,7%.
- **Vòng may:** 13 ô 36,1% · giữ 4 ca 34,7% · 9 ô 33,3%.

### 7b. Cú sốc đến cùng lúc (ChatGPT chỉ ra ở vòng 4, và đúng)

Bảng trên bốc từng giả định riêng rẽ. Ngoài đời vòng xấu thường xấu cùng lúc: máy chạy lâu hơn, tải giật hơn, đệm kém tác dụng hơn. Vì vậy thêm phép thử cho mọi thứ **cùng ngả về phía xấu** (tương quan 0,5). Mỗi dòng 2.800 lần bốc [model]:

| Cách bốc | 3 ca hơn 4 ca | Hơn trung bình | Khi thua, thua trung bình | Mốc 5% xấu: 3 ca / 4 ca | Dưới 30%: 3 ca / 4 ca |
|---|---:|---:|---:|---:|---:|
| Riêng rẽ, độ rộng nới tay | 95,5% | +1,31 | 1,10 | 32,1 / 31,9 | 0,9% / 0,1% |
| **Cùng lúc**, độ rộng nới tay | **88,2%** | +1,04 | 2,17 | 29,7 / 31,3 | 5,7% / 1,1% |
| **Cùng lúc**, độ rộng đo từ Round 1, 2 | **96,2%** | +1,54 | 1,14 | 32,2 / 31,9 | 1,4% / 0,4% |

- *Nới tay* = giờ máy cao hơn dự tính 2% ± 4%, tải tuần dao động 25% ± 3%. *Đo từ Round 1, 2* = giờ máy thấp hơn 0,8% ± 2%, dao động 23% ± 3,5%.
- **3 ca vẫn đáng chọn, nhưng đuôi xấu dày hơn mình từng viết.** Bản trước ghi "lần tệ nhất còn 24,4%"; bốc nhiều hơn thì có lần 17,0%, và khi mọi thứ xấu cùng lúc ở mức cực đoan (máy chạy thêm 15%, làm thêm giờ hại hơn gấp đôi, đệm chỉ được một phần ba tác dụng) thì ROI chỉ còn khoảng 2%.
- Thứ lật được 3 ca nhiều nhất là **giờ máy hoặc nhu cầu cao hơn hẳn dự tính** (những lần thua, giờ máy trung bình cao hơn 7%). Vì vậy đó là thứ phải kiểm trước khi nộp (phiếu, mục 6).

**Nếu nhu cầu thật lệch Weekly demand** (doanh thu, giờ máy, đệm cùng đổi; forecast vẫn 0%) [model, trung bình | xấu nhất]:

| Nhu cầu thật | 13 ô, 3 ca | 13 ô nhưng 4 ca | Ai hơn |
|---|---:|---:|---|
| −10% | 28,06 \| 26,57 | 26,04 \| 24,67 | 3 ca +2,0 |
| −5% | 31,85 \| 30,48 | 30,08 \| 28,82 | 3 ca +1,8 |
| Đúng như Weekly demand | **35,00 \| 33,75** | 33,64 \| 32,60 | 3 ca +1,4 |
| +3% | 36,24 \| 33,58 | 35,52 \| 34,20 | 3 ca +0,7 |
| +5% | 36,44 \| 31,84 | 36,59 \| 34,54 | hòa |
| +10% | 32,42 \| 16,20 | 37,90 \| 31,64 | **4 ca +5,5** |

Nếu biết trước nhu cầu tăng mà nâng forecast theo thì hai bên lại ngang nhau (+10%: 38,46 so 38,33; model sau Round 3: 3 ca 38,88 so 4 ca 38,19). Cái hại là **forecast thiếu**, không phải số ca.

Vì sao không sợ nhánh +10%: Info Center có ghi "volume factor" làm thị phần khách đổi tới ±10% ở vòng sau, nhưng **chưa thấy nó chạy** [game]. Round 1 mình hạng 6 mà sang Round 2 nhu cầu nền không tăng; thị phần ba khách trên màn hình Round 3 vẫn 5 / 12 / 8% như Round 0; đội tìm báo cáo Market forces sales ở Round 2 và Round 3, không có trong menu. Phải tin tới 20% là nhu cầu sẽ tăng 10% thì 4 ca mới đáng hơn.

## 8. Những cửa đã thử và đóng

ROI thay đổi so với giữ nguyên bộ 13 ô [model, trung bình | xấu nhất]:

| Cửa | Kết quả | Ghi chú |
|---|---|---|
| 4 ca / 5 ca / 2 ca | −1,35 / −3,51 / ROI còn 1,2% | 2 ca là vỡ kế hoạch |
| Tắt tăng tốc / SMED / training | −1,10 / −0,55 / −0,46 | Ở 3 ca ba thứ này càng quan trọng. Tắt tăng tốc xấu nhất −2,6 |
| Bảo trì None / A lot | −0,22 / −0,02 | |
| Dây chuyền Swiss Fill 1 / Swiss Fill 2 / MultiFlex 1 | −3,98 / −1,21 / −62,8 | |
| Máy trộn MegaChurn / FMM 4000 | −0,26 / −2,04 | |
| Tự thổi chai PET | −1,86 | Vốn thêm €730.000 nhưng chỉ sinh khoảng 24%, thấp hơn mức đang có nên kéo ROI xuống |
| Kho TP Automated / MCC / tự làm (**SAI ở "tự làm"**: hóa đơn thật cho thấy tự làm hơn 0,58–0,89 điểm) | −0,73 / −0,86 / −0,69 | MCC đủ lợi ích tối đa thì hòa Conventional (+0,04), chưa trừ phí chuẩn bị pallet |
| Đổi nhà cung cấp: cả 17 nhà chưa dùng, mỗi nhà với điều khoản **tốt nhất của chính nhà đó** (quét lại 25/12 sau khi sửa lỗi ChatGPT tìm ra) | cao nhất +0,13 | AA Packs +0,13 (phải hạ cam kết xuống 80%) · Domanga +0,07 · Boxed In 0,00 · 14 nhà còn lại lỗ 0,08 đến 2,65 |
| Vẫn Squeeze nhưng đổi 5 ô cùng lúc: Middle, VMI, window 1 tuần, lô 0,1, đệm 4,7 | +0,29 | Từng ô riêng −0,18 đến +0,10. Dựa vào một lần đo hàng loại và lô nhỏ hơn một xe bồn: không lấy |
| SAVE hứa 97 / 98 / 99% | +0,17 (xấu **−0,82**) / −0,50 / −2,22 | 97% chỉ hơn ở 70% số lần bốc ngẫu nhiên. **Riêng khi chạy 4 ca thì nên hứa 97%:** +0,42, xấu +0,08 |
| Convi giữ 97% thay vì 98% (đề nghị của ChatGPT) | −0,17, xấu −0,12 | Hòa theo ngưỡng 0,2. 98% hơn ở 81–94% số lần, trung bình +0,10 đến +0,17; khi thua thì thua tối đa 0,44. Điểm hòa vốn: Convi được giao 97,67%; Round 1, 2 thật 99,1 và 98,4% |
| SAVE hứa 95% | −0,30 | |
| SAVE horizon Middle | −0,30, xấu −0,79 | Phiếu 9 ô có ô này: nên trả lại |
| SAVE chốt 14.00 / 17.00 | +0,01 / −0,02 | Trung bình ngang nhau, 12.00 đỡ nhất khi xấu (−0,09 / −0,28) |
| Khuyến mãi SAVE None / Light / Middle | −2,52 / −2,41 / −1,78 | Heavy đang đúng |
| Khuyến mãi Convi None / Light / Middle | −1,07 / −1,04 / −0,76 | Heavy đang đúng |
| Khuyến mãi Super Light / Middle / Heavy | −0,15 / −0,18 / +0,02 | Heavy xấu nhất −0,22, chưa kể nhu cầu giật mạnh hơn |
| Hạn dùng hứa cho cả ba khách 68 / 70 / 73 / 74 / 76% | −0,08 / +0,12 / −0,20 / −0,51 / −1,91 | 72% đang nằm gần đỉnh. Từ 74% trở lên là dốc đứng (76% xấu nhất −4,44). **Chỉ đúng khi đổi CẢ BA khách cùng lúc** |
| **Hạn dùng hứa riêng từng khách: Super 76%, SAVE 68%, Convi 72%** (25/12) | **+0,93, xấu +0,93** (kèm đệm Orange 1 liter 2,3) | Hướng mới, đưa vào phiếu 15 ô. Luật game viết theo từng khách nhưng chưa vòng nào hứa khác nhau; đoán sai thì còn 31,4% (ASSUMPTIONS 70) |
| Cả ba khách trả chậm 2 / 3 / 4 tuần | −1,64 / −3,15 / −4,55 | Riêng SAVE thêm 1 tuần: −0,93. 1 tuần là ô đáng tiền nhất đang đặt đúng |
| Khách nhận theo Box / Pallet layer | +0,06 / +0,03 | Giá chỉ nhích 0,0004–0,0012 [game] |
| Trả nhà cung cấp 7 tuần thay vì 8 | −0,02 đến −0,24 mỗi nhà | 8 tuần là trần của game |
| 70 phép đổi điều khoản nhà cung cấp (quality, trade unit, delivery window, thời hạn trả, transport) | cao nhất +0,10 | Cam High → Middle: giá rẻ 2%, hàng loại 0,9 → 2,5%. Mức 2,5% dựa trên đúng một lần đo ở vòng thử |
| Thêm nhà cung cấp phụ (dual sourcing) | lỗ chắc | Phí €20.000 mỗi vòng cho một nhà [game]. Nếu mọi nguyên liệu luôn đủ 100% cũng chỉ lời €13.394 |
| VMI với khách / nhà cung cấp | −0,12 đến +0,06 | Chưa tính phần dự báo tốt lên. **VMI cho SAVE** thay ô chốt đơn 12.00: vô dụng thì −0,06, đơn bớt giật 10% thì +0,28 (ASSUMPTIONS 70.6) |
| Bỏ bán một mã, hoặc một cặp khách × mã | −0,5 trở xuống | Nhẹ nhất là bỏ Mango 1 liter ở Super, vẫn lỗ |
| **Tắt kiểm hàng Transparant** | +0,12 | **Vẫn không tắt.** Game ghi TopSpeed 1 cần bao bì đúng chuẩn tuyệt đối, sai là "break down irrevocably" |
| **Frozen period 1 / 2 / 4 / 5 / 6 tuần** (đo riêng ngoài web 25/12, tính cả lợi lẫn hại) | −0,94 / −0,13 / −0,18 / −0,73 / −2,37 | **Giữ 3.** 2, 3, 4 tuần hòa nhau. Chưa vòng nào thử; phần hại là giả định 2,5 điểm đạt kế hoạch mỗi tuần (ASSUMPTIONS 70.4) |
| Orange 1 liter 2,5 → 2,3 | +0,21, xấu −0,06 | Còn +0,05 khi tính Orange 1 liter ít bị trễ |
| Lô cam 0,5 → 0,1 · cam Middle · VMI cam · Mango PET 8 ngày | +0,10 · +0,10 · +0,06 · +0,06 | Dưới sai số, không đưa vào phiếu |
| **Gộp cả 11 thay đổi nhỏ mà máy tìm được** | +0,69, xấu +0,62 | Bốc ngẫu nhiên: lần tệ nhất còn xấu hơn 2,1 điểm. Đây là toàn bộ phần còn vắt được trên giấy |

## 9. Web từng sai ở đâu (đã sửa, có test khóa lại)

Cùng một thao tác, từ bộ đang nhập, web cũ và web mới báo ROI đổi bao nhiêu điểm:

| Khi làm việc này | Web cũ (bản chung bây giờ) | Web mới |
|---|---:|---:|
| **4 ca → 3 ca** | **−2,35** | **+0,65** (trong bộ 13 ô: +1,52) |
| SAVE chốt 12.00 | +0,72 | +1,13 |
| SAVE hứa 97% và chốt 12.00 | +0,40 | +1,63 |
| Bật Customer priority, SAVE đứng đầu | không tính | +0,70 |
| Convi hứa 98% | −0,43 | +0,21 |
| Convi horizon Long | −0,04 | +0,30 |
| SAVE horizon Middle | +0,09 | −0,50 |
| C-power PET 15 → 10 ngày | −0,71 | +0,16 |
| Mango 1 liter 14 → 10 ngày | −0,13 | +0,19 |
| Chọn cam loại Poor | 0 | −0,72 |
| **Nhập đủ bộ 13 ô** | **28,69%** | **35,42%** |

Ngoài bảng trên còn sửa: nhảy 5–18 điểm khi hứa dưới 85%; nhảy 0,83 điểm ở reliability 82 → 83%; đứng im khi đổi điều khoản sau khi nạp Round 3; đổi nhà cung cấp rồi quay lại không về số cũ; MegaChurn được lợi oan; mốc Round 2 dùng nhầm forecast; cảnh báo đỏ "quá tải" khi thuê ngoài chỉ 0,1 giờ mỗi tuần.

**Phần tụt thật, không phải lỗi:** nhập riêng SAVE hứa 97% mà vẫn chốt 20.00 thì tụt 1,14 điểm, vì giao không tới.

## 10. Kiểm ngược sau khi sửa

Nhập đúng quyết định đã nộp của từng vòng, ROI % (game | web):

| Thử R0 | Thử R1 | Thử R2 | Chính R0 | Chính R1 | Chính R2 |
|---:|---:|---:|---:|---:|---:|
| −7,68 \| −7,68 | 5,04 \| 5,31 | 9,17 \| 9,89 | −24,14 \| −24,14 | 22,53 \| **21,75** | 29,38 \| **29,73** |

- Hai cột R0 khớp vì web hiệu chỉnh từ đó. Mức giao của web **neo thẳng vào số thật Round 2**, nên 29,73 không chứng minh web đoán giỏi. **Round 1 mới là phép thử:** ROI lệch 0,78 điểm, mức giao ba khách lệch trung bình 0,17 điểm, đạt kế hoạch 93,2 so 94,0% (25/12, sau khi đo hạn dùng theo độ dày đệm; trước đó 0,88 và 0,21).
- Ngày 24/12, ROI Round 1 lệch thêm (22,01 → 21,65) vì mức giao đoán đúng hơn, không còn che chỗ web tính dư chi phí: hủy hàng Round 1 web cao hơn game €11.093, thời vụ kho thành phẩm cao hơn €8.860. Tôi không chỉnh hệ số để che hai chỗ này.
- **Sai số còn lại khi kiểm ngược cỡ 0,4–0,8 điểm ROI.** Vì vậy hơn kém dưới 0,2 điểm giữa hai phương án là hòa.
- **Đoán trước khó hơn kiểm ngược.** Lúc nộp Round 1 web đoán 18,44%, thật ra 22,53%. Lúc nộp Round 2 web đoán 32,25%, thật ra 29,38%. Web nay đã sửa 15 chỗ và neo vào Round 2, nhưng chưa có vòng nào chứng minh nó đoán trước giỏi hơn. Nếu lần này lại đoán cao 2,9 điểm thì bộ 13 ô ra khoảng 32%. Thứ tự các bộ đáng tin hơn con số: cả ba bộ dùng chung một thước.

## 11. Điều đã nói sai, nay rút lại

1. **"Bớt còn 3 ca chỉ lời trên giấy":** sai. Con số 0,3 điểm giao mất cho mỗi điểm đạt kế hoạch không lặp lại được ở vòng nào.
2. "Luật ưu tiên khách không có tác dụng" (03/12): sai. Giờ chốt đơn muộn đã che mất tác dụng.
3. "SAVE đổi Long sang Middle chỉ mất 0,1–0,25 điểm": tính lại mất 0,3, xấu 0,8. Phiếu 9 ô mắc lỗi này.
4. "SAVE nên hứa 97%" (bản nháp 13 ô đầu tiên): nay để 96%. 97% chỉ hơn 0,17 điểm, lúc xấu kém 0,82.
5. "Horizon phải dài hơn frozen, p = 0,009": phép thử dùng số tuần sai (1/3/5; game ghi 1/4/7). Lý do đúng là quy luật 7.
6. "Round 2 bật kiểm hàng làm hàng loại tăng": chưa tách được khỏi việc đổi sang TopSpeed 1 cùng vòng.
7. "Thuê kho lợi €27.000–39.000" (phiếu 9 ô): ở bộ 13 ô chỉ khoảng €25.000.
8. "Lần tệ nhất trong 800 lần, bộ 13 ô còn 24,4%": đúng với 800 lần đó, nhưng làm đuôi xấu trông mỏng hơn thật (mục 7b).
9. "Điều kiện an toàn hơn là 4 ca, mọi ô khác giữ nguyên": thiếu một ô. Đã về 4 ca thì SAVE nên hứa 97%.
10. Bộ chấm gửi ChatGPT ở vòng 4 có lỗi: đổi nhà cung cấp rồi nhập điều khoản trùng mức của nhà cũ thì bị bỏ qua (nhập trả 8 tuần, máy tính 4 tuần). ChatGPT tìm ra, đã sửa. Web không dính. Các bộ 9 ô, 13 ô không đổi nhà cung cấp nên số không đổi.
11. "Luật đạt kế hoạch lệch trung bình 0,58 điểm": 0,58 là căn trung bình bình phương. Trung bình là 0,37 điểm. ChatGPT tìm ra.

## 12. Còn thiếu dữ liệu

- **Chưa vòng chính thức nào chạy 3 ca với TopSpeed 1.** Bằng chứng ở mục 5 là gián tiếp.
- **Thuê kho rồi thì chốt muộn còn làm trễ không?** Chưa ai biết. SAVE chốt 12.00 nên câu trả lời nào cũng không hại.
- **Conventional có phí nào ngoài bốn loại phí đã đọc không?** Operations xem màn hình trước khi Save.
- Bao bì sai chuẩn làm TopSpeed 1 hỏng nặng tới đâu. Vì vậy giữ kiểm hàng.
- Frozen period khác 3 tuần.
- Volume factor (thị phần khách đổi tới ±10%): có trong Info Center, chưa vòng nào thấy chạy (mục 7b). **Phải xem lại trước Round 4** (trọng số 2,0). Bản trước ghi "nhu cầu tăng 10% thì 3 ca vẫn hơn 0,2 điểm": số đó chỉ cho máy chạy thêm 10% giờ, quên phần đệm bị hao vì forecast thiếu. Tính đủ thì 4 ca hơn 5,5 điểm.

## 13. Xem gì khi có kết quả Round 3

1. Đạt kế hoạch có quanh 90–92% không, làm thêm giờ có quanh 4–5 giờ mỗi tuần không. Dưới 88% thì Round 4 quay lại 4 ca.
2. SAVE có giao gần 97,7% không. Kém 97% thì giờ chốt đơn yếu hơn mình nghĩ.
3. Mango 1 liter và C-power PET còn hụt bao nhiêu (Round 2: 6,7% và 4,4%).
4. Super có tụt nhiều không: đứng cuối thứ tự ưu tiên, đoán 96,7%.
5. Hóa đơn kho Conventional so với €209.777.
6. Nhu cầu ba khách có đổi so với Round 2 không (thị phần).

**Đừng lặp lại quy luật 3 ở Round 4:** giao tốt rồi thì không cắt đệm mã nhỏ và không nâng hứa cùng một lúc.
