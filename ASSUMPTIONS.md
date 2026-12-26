# ASSUMPTIONS — Giả định & hiệu chỉnh của TFC Simulator

Phiên bản: **M1 (Ops) + M1.5 (đồng bộ nhóm) + M2 (Supply Chain) + M3 Purchasing + M3 Sales phần service level → penalty → doanh thu + M3 Sales đủ ô hợp đồng (trade unit, order deadline, SL type, SL hứa, shelf life, payment term, promotion, horizon, CI game)** (chưa có ô: shortage rule, SKU bán cho khách) + **M4 Finance** (mọi dòng P&L có nguồn; Distribution costs theo pallet). M5 người dùng bỏ (25/11). Mọi số R0 lấy từ `data/TFC_Round0.xlsx` qua `npm run data`.

Nhãn trên giao diện:
- **ước lượng**: giả định không có trong luật game.
- **hiệu chỉnh R0**: chỉ số dùng để tính hệ số, nên khớp R0 do cấu tạo. Không phải bằng chứng là mô hình đúng.
- **số R0**: dòng giữ nguyên số Round 0, chưa mô hình hóa.
- **R0 suy ra**: số R0 dựng lại từ tab 11, game không in trực tiếp.

Tab "Giả định & R0" trong app cho phép chỉnh các giả định ước lượng. Chỉnh ở đó chỉ có tác dụng trên máy của người chỉnh.

## 0. Ghi chú dữ liệu

- File gốc tên `TFC Round Trial.xlsx`, đã `git mv` thành `data/TFC_Round0.xlsx`. Bản upload 25/11 (tối) đã copy đè vào `data/` và xóa ở thư mục gốc (mục 17).
- Tab luật có tên `Luật for ops and others phòng b`, không phải `8_Luật game`, vì Excel giới hạn tên tab 31 ký tự.
- Cột "Start-up loss/mẻ (€)" ở tab 7 thực ra là **tổng cả round** của từng SKU: cộng 6 SKU ra 8.434.
- Tuần 0 / ngày 0 (tab 12 / tab 11) trùng tuần 1 / ngày 1, nên bị bỏ.
- Breakdown dây chuyền: tab 5 ghi 10,8, tab 10 ghi 11,0. App dùng 10,8.
- **"Tồn (tuần)" ở tab 7 và tab 11 tính theo nhu cầu dự báo của các tuần tới**, không theo nhu cầu trung bình:
  - Nếu quy ra pallet bằng nhu cầu trung bình: kho TP không ngày nào vượt 1.500 chỗ (đỉnh 1.362). Không giải thích được overflow 0,1% của game.
  - Nếu quy bằng proxy "trung bình nhu cầu thực tuần này và tuần sau" (tab 12): ra lại phí overflow của **cả hai kho** (kho NL €37.676 so với €35.423; kho TP €555 so với €607).
  - App dùng proxy này. Proxy là ước lượng, vì dự báo thật của game không có trong file.

## 1. Luật đã biết (dùng như chắc chắn)

Lấy từ CLAUDE.md mục 6 và tab 5_Operations "Định mức", nằm trong `src/model/rules.ts`. `tests/rules.test.ts` đối chiếu từng con số với chuỗi định mức trong Excel.

Tab luật **không nêu giới hạn số giờ thời vụ** và **không định nghĩa "cube utilization"**.

## 2. Công thức suy ra từ dữ liệu R0 (dự báo độc lập, không hiệu chỉnh)

| Chỉ số | Công thức | R0 thật → mô hình |
|---|---|---|
| Run time | lít cần đóng ÷ tốc độ + số changeover × start-up loss × 1 giờ | 62,6 → 62,7 |
| Start-up loss € | Σ SKU: số mẻ × (start-up loss × tốc độ × 1 giờ ÷ lít/đv) × giá vốn/đv | 8.435 → 8.442 |
| Cleaning máy trộn | vệ sinh 1 lần mỗi lần đổi SKU; tỷ lệ = vệ sinh ÷ (trộn + vệ sinh) | 14,5% → 14,6% |
| Lô trung bình | mỗi mẻ SKU chia thành ⌈lít ÷ mẻ tối đa⌉ lô, lô ≥ mẻ tối thiểu | 11.022 → 11.058 L |
| Mixer variable cost | (giờ trộn + vệ sinh) × €/giờ | 144.569 → 143.910 |
| Giờ kho NL (TB) | 4 giờ/ngày + nhận hàng + cấp sản xuất + chuyển overflow | 74 → 71,9 giờ/tuần |
| Giờ kho TP (TB) | 4 giờ/ngày + nhập từ sản xuất + soạn hàng + hủy obsolete | 100 → 98,6 giờ/tuần |
| Tồn NL lý thuyết | SS × dùng/tuần + ½ cỡ đơn (PET R0: 4,20 tuần = đúng số tab 7) | — |
| Tank yard TB | tank theo ngày (làm tròn lên) | 6 → 5,97 tank |

## 3. Dao động theo ngày: replay tab 11 (thay cho lịch đều trước đây)

Bản trước mô phỏng lịch đều, không ngẫu nhiên, nên đỉnh tải và số ngày vượt lệch nhiều so với game. Bản này:

- **Tồn theo ngày** của từng NL/SKU = mức TB mô hình + (tồn R0 ngày đó − TB R0) × (cỡ lô mới ÷ cỡ lô R0).
  - Mức TB mô hình = tồn lý thuyết × (TB tab 11 ÷ lý thuyết R0).
  - Cỡ lô: NL = cỡ đơn, TP = cỡ mẻ (∝ production interval).
- **Giờ công theo ngày** = 4 giờ cố định + giờ biến đổi TB mô hình + dao động R0 × a.
  - a = Σ (phần giờ mô hình × hệ số hình dạng) ÷ Σ phần giờ baseline.
  - Hệ số hình dạng: nhận hàng ∝ cỡ lô NL (pallet) × (intake R0 ÷ intake)^0,5 <sup>ước lượng</sup>; nhập TP / cấp NL ∝ cỡ mẻ; các phần khác = 1.
- **Thời vụ** = Σ ngày max(0, giờ cần − FTE × 8) × €42 × **hệ số năng suất thời vụ 1,299** (≈ 1,30; app dùng số chưa làm tròn):
  - Hệ số lấy từ dây chuyền: 66.670 ÷ (9,4 giờ × 26 × 5 × €42).
  - Kho TP xác nhận độc lập: 68,1 giờ vượt (tab 11) × €42 × 1,299 = €3.714 so với P&L €3.725 (đúng số app hiện ở tab "Giả định & R0").
  - Kho NL: 107,1 giờ vượt (tab 11) → €5.843 so với €6.753 (−13%). Đây là phép kiểm chứng dùng giờ vượt **thật** của tab 11; khác với số **mô hình** €5.697 ở bảng mục 7 (giờ vượt do mô hình dựng lại).
- Giới hạn: khi đổi production interval hay lot size, **biên độ** dao động co giãn nhưng **nhịp** vẫn theo lịch R0 (ví dụ chu kỳ 10 ngày).

Vì vậy đỉnh pallet, số ngày vượt sức chứa, đỉnh giờ và số ngày vượt giờ cố định ở baseline **khớp R0 gần như do cấu tạo**, và được gắn nhãn hiệu chỉnh. Kiểm chứng độc lập là phí overflow và chi phí thời vụ (so với P&L, không dùng để hiệu chỉnh).

## 4. Utilization và overflow (trả lời câu hỏi "70,7% mà vẫn overflow")

- Tab luật và tab Analysis không định nghĩa "cube utilization". Về số liệu, ở cả hai kho: utilization = usage ÷ capacity (840/900 = 93,3%; 1.061/1.500 = 70,7%). Tức là **trung bình**.
- Overflow tính theo **pallet từng ngày**. Ngày đỉnh vượt sức chứa thì tràn, dù trung bình thấp. Hai việc này không mâu thuẫn: kho TP trung bình ~1.000 pallet nhưng có 4 ngày vượt 1.500 (đỉnh ~1.608).
- Mô hình: utilization = pallet TB theo ngày ÷ capacity; overflow % = pallet TB ở overflow ÷ pallet TB.
- **Còn lệch:** "usage" game in ra cao hơn TB dựng từ tab 11 khoảng 5% ở cả hai kho (840 so với 799; 1.061 so với 1.003). Có thể do pallet lẻ chiếm trọn 1 chỗ, hoặc dự báo thật khác proxy. Chưa rõ nên **không hiệu chỉnh**. Kết quả: utilization mô hình thấp hơn: kho NL 88,8% (−4,6 điểm), kho TP 66,9% (−3,8 điểm).
- Bỏ nhãn "hiệu chỉnh" ở utilization kho TP. Bản trước khớp 70,6% vì lấy tồn từ tab 7; giờ chỉ số này là kiểm chứng độc lập.

## 5. Hệ số hiệu chỉnh (tự tính trong `src/model/calibration.ts`)

| Hệ số | Giá trị | Cách tính | Khớp do cấu tạo |
|---|---|---|---|
| Sản lượng / nhu cầu | 1,0935 | Bao bì tiêu thụ ÷ nhu cầu 6 SKU | — |
| Cỡ đơn NL / (lot × mua/tuần) | 1,10–1,38 | Cỡ đơn R0 ÷ (4 tuần × mua/tuần) | — |
| Dao động theo ngày | replay tab 11 | Mục 3 | Đỉnh pallet, ngày vượt sức chứa, đỉnh giờ, ngày vượt giờ cố định |
| Tỷ lệ changeover tính như size changeover | 100% | 12,1 ÷ 3 lần = 4,03 giờ ≈ size 4 giờ | Changeover |
| Giờ hỏng / giờ chạy | 0,1725 | 10,8 ÷ 62,6 | Breakdown |
| CV giờ tải tuần | 18,4% | chọn để unused = 3,9 (overtime suy ra 9,4) | Unused, Overtime |
| Độ nhạy plan adherence | 0,706 | adherence = [1 − k × (breakdown + overtime) ÷ (giờ ca + overtime)] × availability NL | Plan adherence |
| Năng suất thời vụ | 1,30 | Mục 3 | Flexible manpower (bottling) |

## 6. Giả định ước lượng (`src/model/assumptions.ts`, chỉnh được trên giao diện)

| Giả định | Mặc định | Vì sao |
|---|---|---|
| Hỏng máy theo chất lượng bao bì | High ×1 · Middle ×1,25 · Poor ×1,6 (trung bình theo lít Pack/PET) | Luật chỉ nói "Poor gây hỏng". **Nguồn của PET 10,8 → 10,0 giờ khi bật inspection:** PET chiếm ~32% số lít; phần dư Poor (0,6) giảm 50% → hệ số chất lượng 1,190 → 1,095 (×0,92) |
| RM inspection giảm phần hỏng do bao bì kém | 50% | Luật không cho độ lớn |
| Tolerance dây chuyền | Narrow ×1,25 · Middle ×1 · Wide ×0,8 | Luật chỉ gợi ý |
| Intake time | Cộng vào lead time NL (intake ÷ 5 tuần) → component availability (M2, mục 11); dàn đỉnh giờ nhận hàng (mũ 0,5) | Ước lượng (sửa chữ 26/11 — bản cũ ghi "chưa mô hình" là sai) |
| Giới hạn thời vụ | Không giới hạn. Cảnh báo khi giờ vượt > 50% tổng giờ công kho | Luật không nêu giới hạn. Với 0 FTE, mô hình tính toàn bộ bằng thời vụ (€42 × 1,30), nên 0 FTE ≈ 5 FTE về chi phí và tối ưu là 2 FTE kho NL. Kết quả có thể quá lạc quan |
| Gợi ý số pallet location | Hai số: (a) đỉnh mô hình + 10% biên; (b) số chỗ tối ưu theo chi phí (€100/chỗ/round so với €3/pallet/ngày). Nhãn "ước lượng – có thể quá lạc quan" | Đỉnh thật phụ thuộc nhu cầu ngẫu nhiên. Chưa tính giờ chuyển overflow. **Gợi ý cũ "kho TP thừa ~357 chỗ ≈ €35.653" đã bỏ:** đỉnh mới ~1.608 > 1.500, tức kho TP không thừa ở ngày đỉnh |
| Drum/IBC ra pallet | 4 drum = 1 pallet · 1 IBC = 1 pallet · tank → tank yard | Không có quy đổi. **09/12: Inbox official ghi "Each IBC or drum requires one pallet location" → 4 drum/pallet sai luật; chờ đội chọn sửa (mục 39)** |
| Chuyển overflow | 6 phút cho mỗi pallet vào overflow | "ra/vào" chưa rõ tính 1 hay 2 lần |
| Soạn hàng | Phần chẵn soạn theo pallet; mỗi dòng đơn lẻ TB nửa pallet, soạn theo layer/thùng | Nếu tính mọi layer là 1 lần soạn → ~200 giờ/tuần, gấp đôi R0 |
| Thuê ngoài > 168 giờ | 2 × (công nhân/ca × €42)/giờ | "Gấp 2" không nói gấp 2 của gì |
| Training | €400 × công nhân/ca × số ca, trả 1 lần/round | Không rõ số người |
| Giờ máy trộn | = giờ dây chuyền (giờ ca + overtime) | Không có dữ liệu |
| Đổi máy trộn/dây chuyền | Chi phí chuyển đổi = 0. App hiện dòng "Thay đổi đầu tư: ±€X" (Investment → ROI) | Không có dữ liệu |
| Cỡ đơn NL | Không làm tròn theo trade unit | Cỡ đơn R0 không phải bội số pallet/drum |
| Tank yard | €25 × tank mỗi ngày (130 ngày) + €10/tank nhận + €100/tank giao | Cách đếm của game chưa rõ |
| Availability NL, nhu cầu, order lines, obsolete | Availability: mô hình ở M2 (SC) + M3 (NCC, mục 15); nhu cầu, order lines khách, obsolete: giữ số R0 | Sales chưa làm |
| Finance | Thay các dòng Ops trong P&L R0; các dòng khác giữ R0 | M2–M4 |

## 7. Bảng đối chiếu baseline (sau sửa)

Tất cả 27 chỉ số trong bảng đối chiếu (mục 7 của CLAUDE.md và 11 dòng theo ngày mới thêm) đều đạt sai số. Sai số gợi ý cho dòng mới: đỉnh ±15%, số ngày ±max(3; 30%), thời vụ ±25%. Các chỗ còn lệch:

| Chỉ số | R0 | Mô hình | Ghi chú |
|---|---|---|---|
| Kho NL utilization | 93,4% | 88,8% | Mục 4 (−4,6 điểm, sát mép ±5) |
| Kho NL overflow | 10,8% | 12,1% | Phí €37.723 so với €35.423 (+6,5%) |
| Thời vụ kho NL | €6.753 | €5.697 | −15,6% |
| Kho TP utilization | 70,7% | 66,9% | Mục 4 |
| Tank yard | €25.282 | €22.790 | −9,9% (ước lượng) |
| Indirect cost (dòng Ops thay, còn lại R0) | €1.209.651 | €1.208.417 | −0,1% |
| ROI | −7,68% | −7,64% | +0,04 điểm % |

## 8. Đồng bộ nhóm: giới hạn bảo mật (mã đội)

- Ai biết **mã đội** đều đọc/ghi được dữ liệu đội đó. Anonymous Auth không xác định danh tính; nó chỉ chặn truy cập không qua SDK. Mã đội đóng vai trò như mật khẩu chung.
- Rules chặn: liệt kê danh sách teams, đọc document gốc, mã < 8 ký tự, giả uid, ghi sai phòng, trường lạ, sai kiểu, xóa/sửa nhật ký. Rules **không** chặn được người có mã ghi số vô lý trong phạm vi hợp lệ, hoặc ghi phần của phòng khác bằng cách tự sửa code (vai trò chỉ kiểm tra ở giao diện; rules chỉ buộc trường `role` khớp tên phòng).
- `apiKey` web Firebase công khai theo thiết kế. Có thể giới hạn API key theo HTTP referrer trong Google Cloud Console, nhưng làm vậy thì mở file trực tiếp (`file://`) sẽ không đồng bộ được.
- Nên dùng mã dài (≥ 16 ký tự ngẫu nhiên) và gửi qua kênh riêng. Khi lộ mã: đổi sang mã mới (dữ liệu cũ vẫn nằm trên Firestore dưới mã cũ, xóa thủ công trong Console nếu cần).
- Nhật ký không xóa được qua app (rules). App chỉ hiện 50 dòng mới nhất; dòng cũ vẫn chiếm dung lượng nhưng rất nhỏ so với 1 GiB của gói Spark.

## 9. Giới hạn ô nhập & báo lỗi đồng bộ

- Giới hạn mỗi ô (`src/sync/limits.ts`) dùng chung cho ô nhập và kiểm tra trước khi ghi; khớp `firestore.rules` (có test đối chiếu): pallet location 0–100.000, FTE 0–200, intake 1–60 ngày, số ca 1–5; SC (từ 12/12/2026 = khoảng game, mục 48): safety stock 0–8 tuần (NL và TP), lot size 0–26 tuần, production interval 1–25 ngày số nguyên, frozen 1–6 tuần số nguyên. Round 2 (mục 49): tối đa 2 dây chuyền thêm (ca 1–5 số nguyên) + 2 máy trộn thêm; gán SKU chỉ 6 SKU; category management ≤ 18 ô; NCC phụ chỉ Orange / Mango / Vitamin C.
- Số sai/vượt giới hạn: ô viền đỏ, không gửi lên Firebase. Lỗi khi ghi: báo phần nào, thay đổi gì, nguyên nhân (quyền, mạng, hạn mức, đăng nhập); trạng thái lưu từng phòng ở nút trạng thái góc phải và tab Nhóm; 30 lỗi gần nhất lưu trên máy, có nút "Copy chi tiết lỗi". Nhật ký nhóm chỉ ghi khi bản chung đã nhận thay đổi.
- Giới hạn trên là giới hạn chống nhập nhầm, không phải luật game.

## 10. Dữ liệu bản 25/11/2026 (file cập nhật)

- Tab 2, 3, 5, 6, 9, 10, 11, 12 và tab luật **không đổi** so với bản trước → số Round 0 và mọi kết quả hiệu chỉnh giữ nguyên.
- Tab 7 đổi tiêu đề sang tên gốc tiếng Anh của game; `build-data.ts` nhận cả hai kiểu. Thêm cột: obsoletes, bias (NL); demand, floating stock, obsolete value, bias, rejects (TP); dashboard KPI R-2/R-1/R0.
- Cột "Start up productivity loss **per batch**" (tab 7): game ghi "per batch" nhưng 6 SKU cộng lại = 8.434 ≈ tổng start-up loss cả round (€8.435) → app hiểu là **tổng/SKU/round** (khớp công thức: 13 mẻ × ~72 € = 934 cho Orange 1L).
- Tab 4, cột mới "Số lần giao/tuần" = 5,7 / 5,9 / 5,4 / 5,3 / 4,7: trùng "Deliveries/round" ở tab 10 và khớp lot size 4 tuần (~6 lần/round) → nhiều khả năng là **mỗi round**, tiêu đề ghi nhầm "tuần". App chưa dùng cột này.
- Tab 1, ô "Availability Vitamin C" = 0 ở bản mới: công thức `='7_Supply Chain'!H29` trỏ vào cột Obsoletes sau khi tab 7 đổi cột (đúng phải là cột I = 84,3%). Lỗi trong sheet; app không đọc ô này (đọc trực tiếp bảng tab 7).
- Tab 13 (R-2 vs R0, 497 chỉ số): **thiếu dữ liệu quyết định Round -2** nên chưa dùng làm điểm hiệu chỉnh thứ hai; chỉ dùng để xem mức dao động giữa các round.
- Bảng thông số 23 NCC (tab 4): lead time, phí mỗi chuyến, phí / pallet-drum-IBC, phí / FTL-tank theo Truck/Boat — đã đọc vào dữ liệu, **chưa dùng trong mô hình** (Purchasing chưa làm). Thử khớp nhanh phí vận chuyển R0: phí mỗi chuyến × số lần giao + phí đơn vị × số đơn vị (làm tròn lên mỗi chuyến) cho sai lệch −6% đến +3% (PET chưa rõ tính theo pallet hay FTL: +8% / −10%).

## 11. M2 — Supply Chain

Ô quyết định: safety stock & lot size từng NL, production interval & safety stock từng SKU, frozen period (giới hạn chống nhập nhầm ở mục 9).

**Đã nối (theo luật/dữ liệu):** lot size, safety stock NL → cỡ đơn, số lần nhận, pallet & giờ công kho NL (dao động tab 11 co giãn theo cỡ lô), overflow; production interval → changeover, overtime, start-up loss, máy trộn (mẻ tối thiểu), đỉnh pallet & giờ nhập kho TP; safety stock TP → pallet kho TP.

**Hiệu chỉnh tỷ lệ (baseline = đúng số game):**
- Giá trị tồn từng NL/SKU = giá trị tồn R0 (tab 7) × (tồn TB mô hình ÷ tồn TB baseline) → Investment: Stock. Baseline €321.425 (tab 7) / €321.424 (tab 2).
- Lãi tồn kho (Interest on components / products) = số P&L R0 × (giá trị tồn mới ÷ giá trị tồn R0).

**Ước lượng (badge trên giao diện):**
| Giả định | Đang dùng | Vì sao |
|---|---|---|
| Availability NL | = availability R0 − (tỷ lệ thiếu mới − tỷ lệ thiếu baseline). Tỷ lệ thiếu = số lần nhận × σ_P × G(z) ÷ lượng dùng; z = SS ÷ σ_P | Công thức chuẩn (mục 6); dạng cộng thêm để baseline đúng 84,3% Vitamin C |
| σ nhu cầu NL | Từ σ nhu cầu SKU tuần 1–26 (tab 12) qua BOM, giả định SKU độc lập | Không có σ nhu cầu NL trực tiếp |
| Giao trễ NCC | Độ lệch lead time = (1 − reliability thực tế R0) × lead time | Không có phân phối giao trễ trong file |
| Lead time | Ngày (tab 4) ÷ 7 (ngày lịch) + intake time ÷ 5 | Không rõ game tính ngày lịch hay ngày làm việc. Intake time giờ đã ảnh hưởng availability (mục Ops cũ "chưa mô hình" → đã nối) |
| SL pieces TP dự kiến | = SL R0 − (tỷ lệ thiếu mới − baseline); σ_P = σ tuần × √(interval + frozen period) | Chưa tính adherence/Vitamin C riêng; **chưa vào doanh thu/penalty (M3)** |
| SS gợi ý | NL: z(99%) × σ_P ÷ nhu cầu; TP: z(SL hứa cao nhất của khách mua SKU) × σ_P ÷ nhu cầu | Tham khảo, không phải luật game |
| Tuổi tồn | Lớn nhất ≈ SS + interval/5 tuần; cho phép = hạn dùng 20 tuần (tab 3) × (1 − shelf life khách đòi 75%, tab 6) = 5 tuần | Cảnh báo obsolete, chưa tính chi phí scrap theo tuổi |
| Frozen period | Chỉ vào σ_P của TP (gợi ý SS, SL dự kiến) | Tác động lên giờ dây chuyền/overtime chưa mô hình |

**Hệ quả cần nhớ:** vì doanh thu/penalty chưa mô hình (M3), giảm safety stock (NL hoặc TP) hiện chỉ làm ROI **tốt lên** (ít tồn, ít lãi, ít overflow) mà chưa trừ thiệt hại service level. Bảng cảnh báo nói rõ điều này ở từng trường hợp; dòng ROI chưa mô hình ghi "M3 — chưa tính".

**Chờ dữ liệu / M3:** đổi NCC (lead time, reliability, trade unit, giá) → availability & SS gợi ý; hợp đồng Sales (SL hứa, shelf life) → z, tuổi tồn cho phép; obsolete theo tuổi tồn → Costs of scrap.

**Hiển thị bảng SC (sửa 25/11):** bảng nguyên liệu và thành phẩm ở tab Supply Chain giờ theo **đúng thứ tự cột tab 7** và hiện **đúng số sheet** khi chưa đổi quyết định (có test kiểm từng ô). Khi đổi quyết định: số kịch bản = số sheet × (mô hình mới ÷ mô hình baseline), in đậm kèm "R0 …" bên dưới. Cột chưa mô hình (economic inventory, obsoletes, bias, MAPE, floating stock, rejects, demand, SL order lines) giữ số R0, in nghiêng xám. Bản trước hiện số mô hình tự tính (vd order size 620.814, Vitamin C 4,77 tuần) dưới tên cột của sheet — gây hiểu nhầm là sai số liệu.

**Số liệu SC rải rác ở nhiều tab (bổ sung 25/11):** tab Supply Chain hiện nguyên văn mọi bảng liên quan: tab 7 (NL, TP, kiểm tra tổng stock, dashboard), tab 10 (Analysis component, product, warehouse), tab 11 (biểu đồ, thống kê, bảng 130 ngày), tab 12 (26 tuần), tab 3 (BOM, quy cách), tab 13 (R-2 vs R0). `tests/sheet-fidelity.test.ts` đọc thẳng file Excel so từng ô.
- **Lệch giữa các tab trong file:** Economic inventory tab 10 làm tròn (NL 9/8/11/8/18; TP 8/7/8/8/7/7) so với tab 7 (NL 8,7/7,7/10,8/7,7/18,4; TP 7,5/7,5/7,5/7,6/7,4/7,5). App dùng tab 7, hiện cả hai.

**Số liệu Ops nguyên văn (bổ sung 25/11):** tab Ops có mục "Toàn bộ số liệu Ops trong sheet": tab 5 (quyết định kèm cột lựa chọn/chi phí, kết quả R0 đủ 29 dòng, máy trộn, dây chuyền, định mức), tab 10 (bottling line, mixers, warehouse, distributor), tab 11 (giờ công thật R0 theo ngày + thống kê), tab 2 (P&L), tab 13 (lịch sử dây chuyền/máy trộn/kho). Định dạng % lấy từ chính ô trong file (cellNF). Lệch giữa các tab trong file: breakdown tab 10 = 11,0 vs tab 5 = 10,8 (app dùng 10,8); tank yard tab 10 (capacity 20, usage 6) vs tab 5 (29 tank-days/tuần).

## 12. Số hiển thị neo vào số đề bài (sửa 25/11)

- **Số hiển thị = số R0 trong sheet × (mô hình kịch bản ÷ mô hình baseline)**; riêng plan adherence: R0 + (mới − baseline). Không đổi quyết định nào → ROI = **−7,6828% = ô ROI tab 2**, Operating profit −306.505, Investment 3.989.513, mọi dòng P&L, mọi chỉ số Ops (run, changeover, breakdown, unused, overtime, adherence, start-up loss, cleaning, lô TB, utilization, overflow, giờ công, thời vụ, ngày vượt, tank yard) = đúng sheet. Có test `tests/sheet-fidelity.test.ts`.
- Trước đây app hiện số mô hình thô (ROI −7,64%, giờ kho NL 71,9…) — lệch đề bài. Số mô hình thô giờ chỉ dùng ở bảng "Độ chính xác của mô hình" (tab Ops) để biết phần thay đổi đáng tin tới đâu.
- Lưu ý từ sheet: game in Operating profit −306.503 / Indirect 1.209.651; tổng các dòng trong sheet ra −306.505 / 1.209.653 (game làm tròn từng dòng — ghi chú có sẵn ở tab 2). App dùng số tính từ các dòng của sheet (giống ô ROI của sheet).

## 13. Dashboard KPI từng phòng

KPI giống dashboard game: Purchasing (rejection, raw material costs, delivery reliability), Operations (cube utilization kho NL/TP, plan adherence), Sales (gross margin, obsolete, SL outbound order lines), Supply Chain (availability, stock components, stock products), ROI chung. Nguồn: tab 7 dashboard, tab 1 KPI nhanh, tiêu đề tab 4 ("dashboard: rejection TB 2,9%…"), tab 5, tab 2, tab 13 (R-2). R-1 = R0 theo ghi chú tab 13.
- **Thiếu trong sheet (app ghi "thiếu", không tự điền):** R-2 của rejection, raw material costs, delivery reliability (Purchasing); R-2 của gross margin tổng, obsolete, SL outbound (Sales); nhận xét game của Purchasing/Operations/Sales.
- Điểm phòng theo tab luật: Purchasing = contract index TB (TB đơn giản — ước lượng trọng số); Ops = (production costs + dòng kho) ÷ doanh thu (ước lượng dòng nào là "kho"); Sales = realized revenue; SC = Investment: Stock.
- Thay đổi KPI theo kịch bản: Ops & ROI & GM theo mô hình; SC (availability, stock weeks) ước lượng; Purchasing/Sales chưa mô hình (M3) nên đứng yên.

## 14. Sửa sau phiên tự kiểm tra app (25/11/2026)

- **Investment → ROI theo dấu Operating profit.** ROI = OP ÷ Investment. R0 đang lỗ (OP âm) nên **giảm Investment làm ROI xấu đi** (cùng khoản lỗ chia mẫu nhỏ hơn). Cảnh báo "Giá trị tồn kho tăng/giảm" giờ ghi đúng chiều theo dấu OP và in "phần do Investment" = OP ÷ Inv kịch bản − OP ÷ Inv baseline (chỉ là số học của công thức ROI, không phải luật mới). Ví dụ safety stock TP 3 → 2: OP +€3.925, Investment −€43.087, riêng phần Investment −0,08 điểm % → ROI tổng chỉ +0,02 điểm %.
- **Giảm lot size NL → nhiều chuyến giao hơn.** Phí mỗi chuyến của NCC (nằm trong Purchase value / transport) và phí đơn hàng nhập (Inbound orders, Inbound order lines) **chưa mô hình** (giữ R0). App thêm cảnh báo "Giảm lot size làm tăng số chuyến giao → phí vận chuyển & phí đơn hàng tăng (chưa tính, M3)" kèm số lần giao/round (tab 10 × tỷ lệ mô hình). Không có công thức tự chế; các dòng ROI ghi "chưa tính".
- **Production interval ngắn → tồn NL và availability NL tăng: do mẻ tối thiểu máy trộn (đã kiểm chứng).** Với Fruitmix MQ (mẻ tối thiểu 8.000 L), interval 5 ngày làm mẻ của các SKU nhỏ bị làm tròn lên (dư 5.757 L/tuần). Lít dư vẫn trộn và đóng chai nên tiêu thụ thêm NL (Vitamin C +32%, Pack +3%, PET +4%, Orange +3%) → cỡ đơn (lot size tuần × lượng dùng) và tồn NL tăng (€149.076 → €153.505). Đổi sang FMM 4000 (mẻ tối thiểu 3.000 L) thì interval 5 **không** còn đổi lượng dùng, tồn hay availability NL (có test).
  - Availability Vitamin C 84,3% → 85,4% là **hệ quả của cách mô hình** (ước lượng): safety stock = tuần × lượng dùng (đã gồm phần thừa) nên nhiều đơn vị hơn trong khi σ nhu cầu giữ nguyên. **Chưa chắc game tính safety stock theo lượng dùng có phần sản xuất thừa** — không sửa mô hình, chỉ ghi rõ trong cảnh báo. Cần người dùng xác nhận nếu có thông tin từ game.
  - Dòng "Interest on components" trong cảnh báo Vitamin C chỉ hiện khi **tăng safety stock** của NL đó (trước đây luôn hiện, gây hiểu nhầm khi đổi interval).
- **Hai nguồn số R0 của dòng TỔNG tab 2.** `build-data.ts` đọc thêm số game in từ cột Ghi chú ("Game: …") → `finance.gamePrinted`: Operating profit −306.503, Indirect cost 1.209.651. App dùng **tổng dòng sheet** (−306.505 / 1.209.653, = ô TỔNG tab 2) để tính ROI; thanh trên cùng và tab Finance hiện cả hai và ghi rõ nguồn. Có test đọc thẳng file Excel.
- Định dạng chênh lệch: dấu theo số đã làm tròn (không còn "−0,00 điểm %", hiện "±0,00").

## 15. M3 — Purchasing (25/11/2026)

Ô quyết định mỗi nguyên liệu (đúng tab 4 "Lựa chọn khi đàm phán"): Supplier (23 NCC thị trường), Transport (chỉ đổi được với NCC có cả Truck/Boat), Trade unit, Quality, Delivery window, Payment term (tuần), Agreed delivery reliability, và 3 ô **số game** bỏ trống được: *CI game hiển thị*, *Reliability thực tế*, *Rejection thực tế*. Đổi NCC → các ô đặt lại về điều kiện niêm yết của NCC mới (bảng thị trường). Giới hạn chống nhập nhầm (không phải luật game): payment term 0–52 tuần (số nguyên), reliability cam kết 50–100%, CI 0,5–2, reliability thực tế 0–100%, rejection 0–50% (`src/sync/limits.ts` = `firestore.rules`).

**Không đổi gì → mọi số = đúng sheet** (test `tests/sheet-fidelity.test.ts` đọc thẳng file): reliability, rejection, purchase value, transport cost, giá thực trả từng NCC (tab 4); 5 dòng mua NL, Inbound order lines/orders, Payment terms, Purchase value (tab 2); KPI rejection 2,9%, reliability 92,1%, raw material costs 39,5%; contract index TB 0,9968; ROI −7,68%.

**Đã kiểm chứng bằng số R0 (dùng như công thức):**
- **Purchase value = giá cơ bản × contract index × lượng mua + phí vận chuyển** — khớp cả 5 NCC, lệch ≤ €1. (ROADMAP cũ ghi "giá thực trả ≠ giá × CI, tỷ lệ 1,04–3,26": vì giá thực trả đã gồm phí vận chuyển.)
- KPI dashboard: rejection TB và reliability TB = **trung bình gia quyền theo purchase value** (2,93% / 92,1%); raw material costs = purchase value ÷ realized revenue (39,5%).
- Số kịch bản neo R0: tiền hàng = (PV R0 − phí vận chuyển R0) × (lượng mua mô hình ÷ baseline) × (giá cơ bản × CI ÷ của R0). Giá thực trả = số sheet × (giá/đv mới ÷ giá/đv R0).

**Ước lượng (badge "ước lượng" trên giao diện):**

| Giả định | Đang dùng | Vì sao |
|---|---|---|
| Phí vận chuyển | *(09/12: công thức đã đổi, xem mục 39)* Phí R0 × (mô hình mới ÷ mô hình baseline). Mô hình = số chuyến × (phí mỗi chuyến + phí đơn vị × số đơn vị/chuyến làm tròn lên). Pallet/drum/IBC dùng "phí / Pallet-Drum-IBC"; FTL/tank dùng "phí / FTL-Tank" × số xe/bồn (30 pallet = 1 FTL, đọc từ ghi chú tab 3). Pallet layer (PET) tính như pallet tương đương | Công thức mô hình lệch R0: Pack +3,5%, PET +8,6%, Orange −5,7%, Mango −7,1%, Vitamin C +3,4% → chỉ dùng tỷ lệ |
| FTL | Mỗi chuyến tính đủ số xe (làm tròn lên). **Sửa 26/11 (mục 22):** cỡ đơn ≥ 1 trade unit; đổi trade unit khác R0 → làm tròn lên bội số (FTL = 30 pallet) | Luật: "lot size có thể bị trade unit làm vượt" — game làm tròn thế nào chưa rõ; cỡ đơn R0 không phải bội số pallet/tank. Hệ quả: Pack lot 4 tuần ≈ 35,9 pallet/chuyến → FTL 2 xe đắt hơn pallet lẻ; lot 3,3 tuần (~30 pallet) → FTL rẻ hơn |
| Phí đơn hàng nhập | Inbound order lines (€271) và Inbound orders (€1.353) × (tổng số chuyến mới ÷ baseline 27,1) ≈ €10/order line, €50/đơn | Suy ra từ R0, game không công bố đơn giá |
| Contracted suppliers (€100.000) | Giữ R0 | Luôn 5 NCC (1 NCC/nguyên liệu) |
| Payment term NCC | Phải trả ≈ purchase value/tuần × payment term; Investment: Payment terms = R0 − (phải trả mới − phải trả baseline). **Sửa 26/11 (mục 22):** tính theo "start payment term" — "When ordering" thì nợ thực = payment term − lead time (không âm). (Bản cũ: bỏ qua "start payment term" (When ordering / At delivery) | Cách game tính AR/AP chưa biết (M4) |
| Contract index khi đổi điều kiện / NCC mới | Dùng CI niêm yết (hợp đồng R0 hoặc bảng thị trường) cho tới khi đội nhập "CI game hiển thị"; có cảnh báo "Chưa nhập số game" | Game chỉ hiện CI mới sau Calculate |
| Reliability thực tế | NCC R0: số R0 + (cam kết mới − cam kết R0). NCC mới: cam kết − 4,72 điểm (chênh lệch TB cam kết − thực tế của 5 NCC R0). Nhập số game thì dùng số game | Sheet chỉ có reliability cam kết của NCC mới |
| Rejection | NCC mới hoặc đổi quality: = rejection R0 của nguyên liệu đó (Pack 3,6%, PET 5,9%, Orange 1,0%, Mango 0,5%, Vitamin C 1,2%) | Không có dữ liệu rejection NCC mới. (Bản M1 dùng High 1% / Middle 3% / Poor 6% — đã bỏ vì tự đặt) |
| Quality bao bì → hỏng dây chuyền | Giữ hệ số mục 6 (Poor ×1,6, Middle ×1,25 so với High) | Luật chỉ nói "Poor gây hỏng" |
| Lead time | Theo phương tiện đang chọn (tab 4 thông số chi tiết) | Có trong sheet |

**Chỉ cảnh báo, KHÔNG đưa vào số (theo duyệt của người dùng):**
- Delivery window: rộng hơn → "hàng về lệch ngày nhiều hơn" (luật) — không có độ lớn.
- Quality Orange/Mango/Vitamin C khác High → "thành phẩm không đạt kiểm tra bị hủy" (luật) — không có độ lớn.
- NCC mới không certification / free capacity < 10% → hay giao trễ (luật) — nên nhập reliability thực tế.

**Firestore rules:** thêm `validTerms` cho `terms` (5 nguyên liệu × 9 trường). Firestore chỉ cho **1.000 biểu thức mỗi request**: bản viết đầy đủ (`is number`, hàm phụ) làm ghi hợp lệ đủ 5 nguyên liệu bị chặn oan → viết tối giản, dựa vào việc so sánh khác kiểu là lỗi = bị chặn. `scripts/test-rules.mjs`: 40/40 trên emulator, gồm ca tốn biểu thức nhất (5 nguyên liệu, điền đủ ô số game). **Người dùng cần Publish lại rules.**

## 16. M3 — Sales, phần service level → penalty → doanh thu (25/11/2026)

Theo yêu cầu người dùng: nối service level ước tính (availability NL + plan adherence + safety stock TP) vào realized revenue và 3 dòng Penalty service level. **Ô quyết định hợp đồng Sales (SL hứa, shelf life, deadline, trade unit, promotion) CHƯA làm**; contracted sales giữ R0.

**Không đổi gì → mọi số = đúng sheet** (test đọc thẳng file): 3 dòng penalty và contracted (tab 2), realized revenue (tab 2), revenue / SL order lines / SL pieces / attained CI từng khách (tab 6), SL outbound 92,0% (tab 1), SL TP từng SKU (tab 7), ROI −7,68%.

**Đã kiểm chứng bằng số R0:**
- Revenue khách (tab 6) = contracted + penalty (tab 2) — **khớp tuyệt đối** cả 3 khách.
- Penalty ≈ contracted × (1 − attained CI ÷ CI): lệch 0,05% (F&G), 0,09% (LAND), 0,77% (Dominick's) — do attained CI làm tròn 3 chữ số.
- Dashboard "Service level outbound order lines" 92,0% = TB gia quyền order lines/tuần của SL order lines 3 khách (91,99%).

**Ước lượng (game không công bố công thức penalty):**

| Giả định | Đang dùng | Cơ sở |
|---|---|---|
| SL TP từng SKU | SL R0 − (tỷ lệ thiếu hàng mới − baseline) + **0,974 × (plan adherence mới − baseline)** | Tỷ lệ thiếu hàng: công thức chuẩn mục 11 (safety stock TP, interval). Độ dốc 0,974: hồi quy SL pieces theo plan adherence của 6 SKU R0 (tab 7), R² = 0,95. Plan adherence đã gồm availability NL và capacity dây chuyền. **Giới hạn:** độ dốc lấy từ chênh lệch GIỮA các SKU (chủ yếu do thiếu Vitamin C), áp cho thay đổi theo kịch bản — có thể quá mạnh khi adherence đổi vì capacity (vd thêm ca) |
| SL order lines | SKU: R0 + cùng thay đổi như SL pieces. Khách: R0 + TB (gia quyền nhu cầu khách × SKU, tab 6) thay đổi SL các SKU khách mua | Không có quan hệ pieces ↔ order lines |
| Penalty | Penalty R0 của khách × (mức thiếu mới ÷ mức thiếu R0); mức thiếu = max(0, SL hứa − SL order lines). Đạt/vượt SL hứa → 0 | R0: penalty/điểm thiếu = 5,12% / 2,53% / 1,88% contracted → **không có một công thức chung** cho 3 khách; neo từng khách, tuyến tính theo mức thiếu. (Khách R0 không thiếu mà kịch bản thiếu → dùng tỷ lệ TB 3 khách.) |
| Thưởng khi vượt SL hứa | **Chưa tính** | Luật: "vượt thì được thưởng nhỏ" — không có độ lớn |
| Attained CI kịch bản | Attained CI R0 × (revenue mới ÷ revenue R0) | Giữ đúng ô tab 6 ở baseline |
| Contracted sales, phí phân phối, obsolete | Giữ R0 | Nhu cầu, giá, hợp đồng chưa mô hình |

**Frozen period: CHƯA MÔ HÌNH** (theo yêu cầu): đổi ô không đổi số nào — gợi ý SS TP, SL dự kiến, doanh thu, giờ dây chuyền đều dùng frozen R0 (3 tuần). Bản M2 cho frozen vào σ bảo vệ của TP (gợi ý SS, SL dự kiến) — đã bỏ.

**Độ lớn đáng chú ý (để người dùng biết, KHÔNG chỉnh hệ số cho "đẹp"):**

| Kịch bản | ROI | Ghi chú |
|---|---|---|
| Safety stock TP 3 → 1 tuần | −7,68% → −23,33% | Penalty +€611.442 (SL order lines F&G 91,2% → 84,7%) |
| Safety stock TP 3 → 2 tuần | → −10,32% | |
| Thêm ca 2 → 3 | → −0,44% | Adherence +9 điểm → SL vượt 95% cả 3 khách → penalty = 0. Có thể quá lạc quan (xem giới hạn độ dốc) |
| SMED | → −4,09% | |
| Production interval 10 → 5 | → −26,47% | Changeover ×2 → adherence ↓ + thiếu hàng ↑ |
| Production interval 10 → 15 | → −3,93% | |
| Vitamin C → NCC SYI | → −6,80% | |

## 17. Sửa sau rà soát 4 phòng (25/11/2026)

- **Dữ liệu mới** (`TFC Round Trial.xlsx` upload lên `main`, đã copy vào `data/TFC_Round0.xlsx`, xóa bản ở thư mục gốc). So từng ô với bản trước: chỉ 2 tab đổi.
  - 5_Operations D29: ghi chú tank yard thêm "usage TB 5,85 tank…".
  - 6_Sales: thêm cột Carbon footprint, Revenue/tuần, MAPE theo SKU, €/tuần & GM theo khách × SKU, bảng Distributor (dòng 51–53), ghi chú Webshop; distribution cost và nhu cầu khách × SKU có số lẻ (tổng 192.114,41 / 307.782,22); G9 "Revenue (€, 26 tuần)", J16 "Assignable Contribution Rate".
  - ROI R0 vẫn −7,68%; mọi số đã hiển thị không đổi.
- **Đọc theo tiêu đề không còn "khớp cột đầu tiên"**: `build-data.ts` dừng với lỗi nếu một mẫu tiêu đề khớp nhiều cột. Đã sửa 3 mẫu mơ hồ: "Vận chuyển" (tab 4, lẫn "Vận chuyển chọn được"), "Revenue" (tab 6, lẫn "Revenue/tuần (€)"), "Nhu cầu/tuần" (khách × SKU, lẫn "Nhu cầu/tuần (€)").
- **Penalty có trần**: penalty khách ≤ contracted → doanh thu khách ≥ 0. Trước đây 2 → 1 ca cho doanh thu F&G −€880.333, attained CI −0,684.
- **"Ngoài vùng dữ liệu R0"** (quy ước hiển thị, không phải luật game): mức thiếu SL > **2 ×** mức thiếu R0 của khách, hoặc R0 không thiếu mà kịch bản thiếu, hoặc penalty bị chặn. Penalty là ngoại suy tuyến tính từ 1 điểm R0 duy nhất mỗi khách → chỉ nên đọc chiều hướng. Hiện ở tab Sales, cảnh báo service level và dưới ROI trên thanh trên.
- **Tank yard hai nguồn**: tab 10 Usage = 6 (app neo tank TB theo số này), ghi chú tab 5 = 5,85. App hiện cả hai (luật 4).
- **Màu Investment trên thanh trên** theo tác động lên ROI (đang lỗ: Investment tăng → ROI tốt lên → xanh).

### 17b. Hệ số ước lượng chưa xác minh — một chỗ duy nhất

Tất cả nằm trong `src/model/assumptions.ts` → `COEFFS`. Mỗi hệ số có: giá trị, nguồn, trạng thái ("chưa xác minh" / "đã xác minh"), file dùng, dữ liệu cần để xác minh. Tab "Giả định & R0" hiện nguyên bảng này.

| Hệ số | Giá trị | Trạng thái | Dùng ở |
|---|---|---|---|
| `outOfRangeFactor` — mốc "ngoài vùng dữ liệu R0" | 2 lần mức thiếu R0 | chưa xác minh | `src/model/sales.ts` |
| `penaltyShortfallExponent` — penalty theo mức thiếu | 1 (tuyến tính) | chưa xác minh | `src/model/sales.ts` |
| `capacitySlopeB` — V1 phương án B | 0,5 | chưa xác minh | chưa dùng (chờ chọn) |
| `capacitySlopeC` — V1 phương án C | 0,25 | chưa xác minh | chưa dùng (chờ chọn) |
| `salesCiPerStepTradeUnit` — CI khách mỗi bậc trade unit nhỏ hơn | 0 | chưa xác minh | `src/model/sales.ts` (mục 19) |
| `salesCiPerStepOrderDeadline` — CI khách mỗi bậc deadline muộn hơn | 0 | chưa xác minh | `src/model/sales.ts` (mục 19) |
| `salesCiPerPointServiceLevel`, `salesCiPerStepSlType`, `salesCiPerPointShelfLife`, `salesCiPerWeekPaymentTerm`, `salesCiPerStepPromotion`, `salesCiPerStepPromotionHorizon` | 0 | chưa xác minh | `src/model/sales.ts` (mục 20) |

**Khi có dữ liệu vòng trial:** sửa `value` (và `status`, `source`) trong `COEFFS` → `npm run verify`. Test đọc giá trị từ `COEFFS`, không gõ lại số; baseline R0 không phụ thuộc các hệ số này (đã thử đổi mốc 2 → 3 và mũ 1 → 1,3: 240/240 vẫn xanh). `tests/coeffs.test.ts` còn kiểm tra mục `usedIn` khớp thực tế: hệ số ghi "chưa dùng" mà có file đọc (hoặc ngược lại) thì test đỏ.

## 18. C2 — obsolete & Costs of scrap theo tuổi tồn; V1 — tách plan adherence (25/11/2026)

### C2 (ước lượng, hiệu chỉnh R0)

- **Tuổi cho phép** A = hạn dùng SP (tab 3: 20 tuần) × (1 − shelf life khách đòi cao nhất, tab 6: 75%) = **5 tuần**.
- **Tuổi lúc xuất kho** của SKU ≈ Đều[S, S + P] + Chuẩn(0, σ): S = safety stock TP (tuần), P = production interval ÷ 5 (tuần). Tỷ lệ quá tuổi
  `f(S, P, A, σ) = σ/P × [L((A − S − P)/σ) − L((A − S)/σ)]`, với L(z) = E[(Z − z)+], Z ~ N(0,1).
- **σ từng SKU hiệu chỉnh** sao cho f(R0: S = 3, P = 2, A = 5) = obsolete R0 tab 7: σ = 0,42 / 0,36 / 0,44 / 0,41 / 0,28 / 0,40 tuần (Orange 1L … Mango PET). Giả định: toàn bộ obsolete R0 do tuổi tồn (không tách được phần do sai dự báo).
- **Obsolete kịch bản** = obsolete R0 × f(mới, σ × `obsoleteAgeSpreadScale`) ÷ f(R0, σ × `obsoleteAgeSpreadScale`) (≤ 100%); không đổi SS/interval → đúng số tab 7.
- **Obsolete value/tuần** = số tab 7 × (obsolete mới ÷ R0).
- **Costs of scrap** = €40.203 (tab 2) × (Σ obsolete value/tuần mới ÷ R0)^`scrapObsoleteElasticity`. R0: obsolete 4.421 €/tuần × 26 = 114.946 € ≠ scrap 40.203 € → quan hệ chính xác chưa rõ.
- **KPI Obsolete products** = 8,1% (tab 1) + (TB gia quyền nhu cầu của obsolete mới − R0).
- **Cảnh báo ĐỎ** khi tuổi tồn lớn nhất (S + P) > A, kèm số Costs of scrap.
- **Chưa mô hình:** hàng hủy làm giảm hàng bán / phải sản xuất bù (giờ dây chuyền, NL); giờ hủy hàng kho TP vẫn theo obsolete R0.
- **`obsoleteAgeSpreadScale` = 2 (người dùng chọn 25/11, vẫn "chưa xác minh").** Lý do: R0 nằm sát mép (SS 3 + chu kỳ 2 = 5 tuần = tuổi cho phép) nên hiệu chỉnh từ 1 điểm cho σ quá nhỏ (~0,4 tuần) → obsolete đổi rất dốc; MAPE dự báo 47–61% (tab 7) cho thấy tuổi hàng phải phân tán rộng hơn. Độ nhạy (obsolete Orange 1L, R0 8,4%):

| Hệ số phân tán | σ (tuần) | Interval 15 | Interval 20 | SS TP 4 | SS TP 5 | Interval 5 |
|---|---|---|---|---|---|---|
| 1 | 0,42 | 33,4% | 50,0% | 50,0% | 91,6% | 0,1% |
| **2 (đang dùng)** | 0,84 | 17,6% | 25,2% | 25,2% | 42,0% | 2,3% |
| 3 | 1,26 | 13,3% | 17,7% | 17,7% | 27,1% | 4,4% |

### V1 (ước lượng) — người dùng chọn phương án B làm số chính, C làm cận dưới

- Δ plan adherence của SKU = **phần thiếu NL** (capacity R0 × Δ availability) + **phần capacity** (availability mới × Δ capacity adherence).
- **Phần thiếu NL**: tuyến tính 0,974 điểm SL / điểm adherence (hồi quy 6 SKU R0, R² 0,95 — chênh lệch giữa SKU trong R0 chỉ do thiếu Vitamin C).
- **Phần capacity** (R0 không có điểm dữ liệu): bão hòa mũ trên tỷ lệ thiếu hàng: `thiếu mới = thiếu × e^(−(độ dốc ÷ 0,0778) × Δ capacity)`; 0,0778 = tỷ lệ thiếu TB R0 (1 − SL pieces, 6 SKU) → độ dốc tại R0 = `capacitySlopeB` (0,5, **số chính**) hoặc `capacitySlopeC` (0,25).
- **"Thận trọng"** = SL thấp hơn giữa B và C từng SKU → doanh thu & ROI thận trọng **luôn ≤ số chính**. Khi capacity giảm (vd 1 ca), C cho SL cao hơn B nên thận trọng = B (C không phải cận dưới khi capacity giảm). Hiện "(thận trọng: x%)" cạnh ROI (thanh trên, Dashboard) và doanh thu thận trọng ở tab Sales khi phần capacity thay đổi.

### PM — giờ bảo trì và plan adherence (kiểm tra 25/11)

- Giờ bảo trì **có** trừ vào công suất: giờ tải = run + changeover + breakdown + giờ bảo trì → overtime, chi phí thời vụ. Lời giờ ròng gần bằng nhau: Minimal 2,25 giờ/tuần (giảm hỏng 3,24 − bảo trì 1), Extensive 2,41 giờ/tuần (5,41 − 3); overtime 7,90 so với 7,79 giờ/tuần.
- Plan adherence = 1 − k × (breakdown + `maintenanceDisruptionWeight` × giờ bảo trì + overtime + thuê ngoài) ÷ (giờ ca + overtime), k hiệu chỉnh R0 (R0 không có PM). Mặc định hệ số = **0**: giờ bảo trì là việc có kế hoạch, không tính như hỏng đột xuất → Extensive có adherence cao hơn Minimal 1,7 điểm (89,4% so với 87,6% phần capacity) → penalty ít hơn ~€39k → ROI hơn ~1 điểm. Đặt hệ số = 1 nếu coi mọi giờ mất như nhau: hai mức gần bằng nhau (có test).
- **Người dùng chọn giữ hệ số = 0 (25/11):** bảo trì có lịch trước nên không làm trễ kế hoạch sản xuất như hỏng đột xuất; giờ bảo trì chỉ làm giảm công suất (đã tính qua giờ tải → overtime). Vẫn "chưa xác minh" — xem lại khi có plan adherence của vòng trial có bật PM.

### Bảng kịch bản trước / sau (ROI; trước = main b59c6a4; sau = phân tán tuổi tồn × 2, PM hệ số 0)

| Kịch bản | Trước | Sau (số chính B) | Thận trọng | Plan adherence | Penalty | Costs of scrap |
|---|---|---|---|---|---|---|
| R0 | −7,68% | −7,68% | −7,68% | 78,7% | −€322.708 | €40.203 |
| 2 → 1 ca | −58,88% | −55,55% | −55,55% | 50,1% | −€2.077.153 | €40.203 |
| 2 → 3 ca | −0,44% | −3,38% | −5,59% | 87,6% | −€117.239 | €40.203 |
| SMED | −4,09% | −6,49% | −6,99% | 80,1% | −€282.015 | €40.203 |
| PM Minimal | −1,06% | −5,14% | −6,22% | 82,0% | −€232.183 | €40.203 |
| PM Extensive | +0,13% | −4,14% | −5,64% | 83,7% | −€193.090 | €40.203 |
| Training | +0,22% | −4,05% | −5,54% | 83,7% | −€194.025 | €40.203 |
| Training + PM Minimal | +0,91% | −2,99% | −4,85% | 85,5% | −€155.639 | €40.203 |
| Training + PM Minimal + SMED | +1,00% | −2,29% | −4,38% | 86,8% | −€131.191 | €40.203 |
| Training + PM Extensive | +0,84% | −2,72% | −4,71% | 86,2% | −€142.087 | €40.203 |
| Interval 10 → 5 | −26,47% | −16,21% | −16,21% | 72,7% | −€540.084 | €10.599 |
| Interval 10 → 15 | −3,93% | −7,81% | −8,37% | 80,3% | −€280.370 | €86.071 |
| Interval 10 → 20 | −3,68% | −9,37% | −10,17% | 81,0% | −€264.369 | €123.807 |
| SS TP 3 → 5 | −8,60% | −12,70% | −12,70% | 78,7% | −€306.284 | €207.410 |

## 19. M3 Sales mục 1 — trade unit, order deadline, CI game khách (25/11/2026)

**Dữ liệu mới** (`TFC Round Trial.xlsx` trên `main` → `data/TFC_Round0.xlsx`, xóa bản ở gốc). So từng ô với bản trước: tab 1 C29 sửa 0 → 0,843 (lỗi đã ghi trong PROGRESS, app không đọc ô này); tab 6 thêm khối **"LỰA CHỌN HỢP ĐỒNG SALES"** (dòng 55–72). Không ô nào khác đổi; ROI R0 vẫn −7,68%.

**Đọc khối lựa chọn** (`build-data.ts`, theo tiêu đề "Ô quyết định" / "Lựa chọn…" / "Tác động…" / "R0 <khách>"): 10 ô → `sales.options` (lựa chọn tách theo "|", khoảng "75 – 100" → min/max, R0 từng khách, câu tác động Info Center), ghi chú dưới khối → `sales.optionNotes`, bảng nguyên văn `sales-options`. Ô lạ hoặc cột "R0 <khách>" không khớp bảng hợp đồng → build-data dừng với lỗi. Dropdown trên app đọc từ đây, không gõ cứng.

**Hai bảng cùng tab 6 ghi giờ khác kiểu** (luật 4): bảng hợp đồng `20:00`, khối lựa chọn `20.00`. App so theo nghĩa (phút trong ngày) và dùng chuỗi của khối lựa chọn cho ô nhập. Bảng "Đối chiếu giá trị R0" ở cuối tab Sales: khớp cả 27 ô (SL/shelf life 95 = 0,95; payment term; trade unit; promotion…), giá trị R0 nằm trong lựa chọn/khoảng (test `tests/sales-contract.test.ts`).

**Không đổi gì → đúng sheet** (`tests/sheet-fidelity.test.ts` đọc thẳng file): lựa chọn & R0 của khối; ô baseline = chuỗi R0 của khối; contract index 3 khách = tab 6; 3 dòng Contracted sales = tab 2; giờ kho TP = tab 5; ROI = tab 2.

| Ô | Đi vào số nào | Loại |
|---|---|---|
| Trade unit khách | Giờ soạn hàng kho TP (`customerPicking` đọc ô Sales): 10 phút/dòng + 6 phút/pallet hoặc layer + 3 phút/thùng (luật); phần lẻ TB nửa pallet/dòng soạn theo đơn vị mới (giả định mục 6) → giờ kho TP, đỉnh, thời vụ (neo R0 qua replay tab 11) | Định mức luật + giả định cũ |
| Order deadline | **CHƯA MÔ HÌNH vào số**: chỉ cảnh báo kèm câu Info Center lấy từ sheet. Luật: "quá muộn → không kịp xử lý dòng đơn" — không có độ lớn, không có mốc | — |
| CI game hiển thị (mỗi khách) | Contracted sales = R0 (tab 2) × CI ÷ CI R0; penalty R0 co giãn cùng tỷ lệ rồi theo mức thiếu SL | Ước lượng (nhu cầu giữ R0) |
| CI khi đổi điều khoản mà **bỏ trống** CI game | CI R0 × (1 + `salesCiPerStepTradeUnit` × bậc trade unit + `salesCiPerStepOrderDeadline` × bậc deadline). Bậc: Pallet → layer → Box = +1/bậc; deadline muộn hơn 1 mốc = +1 | COEFFS, **= 0**, chưa xác minh |

**Vì sao hệ số CI = 0:** Info Center chỉ cho hướng (trade unit nhỏ / deadline muộn → CI cao), game không công bố công thức (tab 6 B70). R0 có 1 tổ hợp/khách, CI 3 khách còn khác nhau do value for money, thị phần, SKU → không tách được. Đặt 0 = app KHÔNG tự cộng doanh thu khi đổi trade unit/deadline: chỉ thấy chi phí soạn hàng, cộng cảnh báo "Chưa nhập CI game". Hệ quả: nếu không nhập CI game thì đổi sang đơn vị nhỏ luôn trông xấu hơn thực tế. Có CI game (đàm phán thử) → nhập ô, hoặc sửa hệ số trong `COEFFS`.

**Người dùng chốt (25/11): giữ 2 hệ số = 0.** Trên web, dưới ô trade unit / order deadline của mỗi khách (khi CI game trống) luôn có câu: *"Chưa tính phần giá tăng (CI) — lựa chọn này đang trông tệ hơn thực tế. Nhập CI game hiển thị để tính đúng."* (tô vàng khi đã đổi điều khoản; ẩn khi đã nhập CI game).

**Chưa mô hình:** trade unit là "mức đặt tối thiểu và bội số" → cỡ đơn, phí phân phối (giữ R0); số dòng đơn/tuần giữ R0.

**Độ lớn** (CI chưa nhập, hệ số 0):

| Kịch bản | Soạn hàng (giờ/tuần) | Giờ kho TP | Outbound flexible | ROI |
|---|---|---|---|---|
| R0 | 38,9 | 100,0 | €3.725 | −7,68% |
| F&G → Box | 47,6 | 108,9 | €6.111 | −7,74% |
| F&G → Pallet | 37,5 | 98,6 | €3.489 | −7,68% |
| LAND → Box | 47,5 | 108,8 | €6.059 | −7,74% |
| Dominick's → Box | 44,5 | 105,7 | €5.058 | −7,72% |
| Dominick's → Pallet layer | 39,7 | 100,8 | €3.866 | −7,69% |
| Cả 3 khách → Box | 61,9 | 123,4 | €13.265 | −7,92% |
| F&G nhập CI game 1,05 (R0 1,0085) | 38,9 | 100,0 | €3.725 | −6,60% |

**Đồng bộ:** `inputs.sales = { customers: { [khách]: { tradeUnit, orderDeadline, ciGame } } }`. Sanitize bỏ nhánh "sales rỗng" (bản lưu cũ `{}` → baseline). `firestore.rules`: `validSales` / `validCustMap` / `validCust` viết tối giản (chỉ chặn độ dài chuỗi ≤ 20, CI 0,5–2, khách & trường lạ, khóa phẳng cũ). `scripts/test-rules.mjs` 49/49 trên emulator. **Người dùng cần Publish lại rules** — chưa Publish thì phần Sales không lưu được lên bản chung (app báo lỗi rõ).

## 20. M3 Sales — 4 mục cuối: shelf life, promotion (+ horizon), SL hứa + SL type, payment term khách (25/11/2026)

Lựa chọn / khoảng của mọi ô đọc từ tab 6 "LỰA CHỌN HỢP ĐỒNG SALES" (SL type, promotion, horizon: dropdown; SL hứa 75–100%, shelf life 40–85%, payment term 1–8 tuần: khoảng). **Không đổi gì → đúng sheet**: ROI −7,68%, Payment terms 365.589, Costs of scrap 40.203, nhu cầu SKU tab 3 / tab 7, ô baseline = giá trị R0 của khối lựa chọn (test đọc thẳng Excel).

| Ô | Đi vào số nào | Cơ sở |
|---|---|---|
| **Shelf life yêu cầu** | Tuổi tồn cho phép của SKU = hạn dùng 20 tuần (tab 3) × (1 − shelf life **cao nhất** của các khách mua SKU) → obsolete theo tuổi tồn (C2, mục 18) → giá trị obsolete/tuần → Costs of scrap | Luật tab 6 F59 (công thức tuổi); "cao nhất trong các khách mua" là giả định (game có thể phân hàng già cho khách đòi thấp hơn — chưa rõ). Hạ shelf life một khách không đổi số nếu khách khác cùng SKU vẫn đòi cao hơn |
| **Promotional pressure** | Bán thêm cặp khách × SKU = % bán thêm R0 (tab 6) × (điểm giữa khoảng mức mới ÷ điểm giữa Middle); nhu cầu = R0 × (1 + bán thêm mới) ÷ (1 + bán thêm R0). Nhu cầu SKU → sản xuất, dây chuyền (plan adherence), máy trộn, mua NL, tồn kho, giờ kho, soạn hàng; contracted sales ∝ Σ nhu cầu × giá (tab 6); giá trị obsolete/tuần ∝ lượng | Khoảng % đọc từ câu tác động tab 6 F63 (None 0 · Light 0,5–1 · Middle 1,5–2 · Heavy 4–5,5%), dùng điểm giữa. Neo vào % bán thêm thực tế R0 nên ×2 Value for money và ×2 slowmover đã nằm sẵn trong số R0 (tab 6 B69 kiểm chứng R0 khớp luật) — app KHÔNG tự đoán cặp nào là slowmover |
| — biến động nhu cầu | σ tuần của SKU co giãn theo nhu cầu (CV giữ R0) → safety stock tính theo tuần vẫn bảo vệ như cũ | **Chưa mô hình:** khuyến mãi làm nhu cầu biến động hơn (luật) — không có độ lớn |
| — số dòng đơn | Giữ R0 (dòng đơn to hơn) | Ước lượng |
| **Promotion horizon** | **Chưa mô hình vào số** — chỉ cảnh báo chiều hướng (dài → dễ lên kế hoạch) | Info Center không cho độ lớn |
| **Service level hứa** | Mức thiếu = max(0, SL hứa − SL theo loại đo); penalty = penalty R0 × (contracted ÷ R0) × (thiếu mới ÷ thiếu R0)^mũ (cách neo đã chốt, mục 16–17) | Đạt/vượt → 0; thưởng khi vượt chưa tính. SL hứa cao nhất của khách mua SKU → gợi ý safety stock TP (SC), app không tự đổi safety stock |
| **SL type** | Loại đo: Units = SL pieces, Order lines, Orders của khách (tab 6) + cùng thay đổi kịch bản | R0 chỉ có penalty cho loại Order lines → đổi loại đo mà còn thiếu = **"ngoài vùng dữ liệu R0"** |
| **Payment term khách** | Phải thu AR = revenue khách ÷ 26 × payment term; Investment "Payment terms" = 365.589 + Δ AR − Δ AP (Purchasing) | Ước lượng; tab 2 chỉ có số ròng. **Hệ quả mới:** mọi thay đổi doanh thu (penalty, promotion) cũng đổi AR → Investment. Ví dụ SS TP 3 → 1: ROI −23,33% (mục 16) → −22,86% vì AR giảm theo doanh thu |
| **Contract index** khi đổi các ô trên | CI R0 × (1 + Σ hệ số × bậc), 6 hệ số mới trong COEFFS = **0** (người dùng chốt); đội nhập "CI game hiển thị" | Hướng theo Info Center (tab 6 F58–F64); hướng của SL type và horizon là suy diễn |

**Ghi chú trên web** (cạnh ô, khi CI game trống): đổi theo hướng làm CI tăng (SL hứa cao hơn, shelf life cao hơn, payment term dài hơn, trade unit nhỏ hơn, deadline muộn hơn, promotion thấp hơn, horizon ngắn hơn, SL type khó đo hơn) → *"Chưa tính phần giá tăng (CI) — lựa chọn này đang trông tệ hơn thực tế…"*; theo hướng làm CI giảm → *"Chưa tính phần giá giảm (CI) — lựa chọn này đang trông tốt hơn thực tế. Nhập CI game hiển thị để tính đúng."*

**Bảng kịch bản (đổi 1 ô, khách Food & Groceries, CI game trống):**

| Kịch bản | ROI | ROI thận trọng | Δ Revenue | Δ Penalty | Δ Scrap | Δ Op. profit | Δ Payment terms | Δ Investment | Plan adherence | Ngoài vùng R0 (F&G) |
|---|---|---|---|---|---|---|---|---|---|---|
| R0 | -7,68% | -7,68% | 0 | 0 | 0 | 0 | 0 | 0 | 78,7% |  |
| SL hứa F&G 95 → 98% | -12,78% | -12,78% | −199.552 | −199.552 | 0 | −199.552 | −30.700 | −30.700 | 78,7% |  |
| SL hứa F&G 95 → 90% | -1,33% | -1,33% | +252.766 | +252.766 | 0 | +252.766 | +38.887 | +38.887 | 78,7% |  |
| SL type F&G → Units | -1,67% | -1,67% | +239.463 | +239.463 | 0 | +239.463 | +36.840 | +36.840 | 78,7% | có |
| SL type F&G → Orders | -17,44% | -17,44% | −379.149 | −379.149 | 0 | −379.149 | −58.331 | −58.331 | 78,7% | có |
| Shelf life F&G 75 → 80% | -9,78% | -9,78% | 0 | 0 | +83.604 | −83.604 | 0 | 0 | 78,7% |  |
| Shelf life F&G 75 → 70% | -7,68% | -7,68% | 0 | 0 | 0 | 0 | 0 | 0 | 78,7% |  |
| Shelf life cả 3 khách → 70% | -6,81% | -6,81% | 0 | 0 | −34.629 | +34.629 | 0 | 0 | 78,7% |  |
| Promotion F&G Middle → Heavy | -8,16% | -8,16% | +22.092 | −51.119 | +1.115 | −19.887 | −116 | +8.558 | 77,6% |  |
| Promotion F&G Middle → Light | -7,56% | -7,70% | −8.659 | +15.745 | −372 | +5.045 | −172 | −3.063 | 79,1% |  |
| Promotion F&G Middle → None | -7,48% | -7,71% | −15.565 | +27.141 | −650 | +8.453 | −358 | −5.418 | 79,4% |  |
| Horizon F&G Short → Long | -7,68% | -7,68% | 0 | 0 | 0 | 0 | 0 | 0 | 78,7% |  |
| Payment term F&G 4 → 8 tuần | -7,39% | -7,39% | 0 | 0 | 0 | 0 | +160.790 | +160.790 | 78,7% |  |
| Payment term F&G 4 → 2 tuần | -7,84% | -7,84% | 0 | 0 | 0 | 0 | −80.395 | −80.395 | 78,7% |  |
| (so sánh) SS TP 3 → 1 tuần | -22,86% | -22,86% | −611.441 | −611.441 | −39.924 | −564.360 | −94.068 | −180.242 | 78,7% | có |

Đọc bảng: SL type / SL hứa đổi penalty rất mạnh vì penalty F&G R0 lớn (−252.766) và neo tuyến tính từ 1 điểm R0 — SL type đã gắn "ngoài vùng dữ liệu R0". Payment term dài hơn làm ROI "tốt lên" chỉ vì đang lỗ (Investment lớn hơn chia khoản lỗ). Promotion Heavy: doanh thu +, nhưng tải dây chuyền ↑ → plan adherence ↓ → penalty ↑ (CI giảm do khuyến mãi chưa tính → thực tế còn xấu hơn).

**Firestore rules:** `validCust` thêm 6 trường (khoảng như trên; bản 3 trường cũ vẫn hợp lệ). `scripts/test-rules.mjs` 59/59 (gồm ca 9 trường × 3 khách, điền CI game). **Người dùng cần Publish lại rules.**

## 21. M4 — Finance đầy đủ (25/11/2026)

**Mọi dòng P&L tab 2 có nhãn nguồn** (`LINE_BASIS` trong `src/model/finance.ts`, rê chuột trên tab Finance để xem cách tính): *luật* (định mức × quyết định), *mô hình* (neo R0), *ước lượng* (game không công bố), *số R0*. Test `tests/finance-m4.test.ts` kiểm: không dòng nào thiếu nhãn, không mẫu nào thừa; đẳng thức Revenue / COGS / Gross margin / Indirect / Operating profit / Investment / ROI đúng ở 6 kịch bản (gồm đổi cả 4 phòng cùng lúc); dòng giữ R0 không đổi ở mọi kịch bản. Không đổi gì → mọi dòng = đúng ô tab 2 (test đọc thẳng Excel).

**Giữ số R0 (người dùng chốt 25/11 — sheet/luật không cho cách tính hoặc không có ô quyết định):**

| Dòng | R0 | Lý do |
|---|---|---|
| Energy, Water, Other | 150.904 / 26.779 / 146.619 | Không có luật hay dữ liệu nào trong sheet. Hệ quả: đổi sản lượng (promotion, số ca) KHÔNG đổi các dòng này — có thể lạc quan khi tăng sản lượng |
| Interest | 27.419 | Sheet không ghi tính trên khoản nào |
| Contracted suppliers | 100.000 | Luôn 5 NCC |
| Outbound order lines / orders | 927 / 7.167 | Số dòng đơn khách giữ R0 trong mô hình |
| Fixed (Investment) | 2.500.000 | Không có ô quyết định |

**Distribution costs (ước lượng, người dùng chốt "theo pallet, neo R0"):** P&L kịch bản = 192.114 (tab 2) × Σ(phí khách tab 6 × pallet giao/tuần mới ÷ baseline) ÷ Σ phí khách tab 6. Hai nguồn lệch (luật 4): tab 2 = 192.114, Σ tab 6 = 192.114,41 (làm tròn) → app neo tab 2. Luật Info Center €31/pallet **không dùng** vì R0 suy ra chỉ ≈ €22,09/pallet (tab 2 ÷ (334,5 pallet/tuần × 26)) — có thể do giá theo cỡ chuyến (bảng Distributor tab 6); tab Finance hiện cả 4 số. Chỉ promotion làm đổi lượng giao; trade unit (cỡ chuyến) chưa mô hình.

| Kịch bản | Distribution costs | Δ | ROI |
|---|---|---|---|
| R0 | 192.114 | 0 | −7,68% |
| Promotion F&G Middle → Heavy | 197.429 | +5.315 | −8,30% |
| Promotion F&G Middle → None | 189.014 | −3.100 | −7,40% |
| Promotion cả 3 khách → Heavy | 201.608 | +9.494 | −9,89% |

(Promotion F&G Heavy trước M4: −8,16% → nay −8,30% vì thêm phí phân phối.)

**Payment terms (Investment)** đã làm ở M3 (Δ AP Purchasing + Δ AR Sales, mục 15, 20) — M4 không đổi. AR / AP tách riêng: **thiếu dữ liệu** (tab 2 chỉ có số ròng 365.589).

## 22. Sửa theo review 26/11 (6 mục)

1. **Availability NL — neo lai** (người dùng chọn): thiếu **giảm** → thiếu mới = thiếu R0 (tab 7) × (tỷ lệ thiếu mô hình mới ÷ baseline) — hết trần cứng (bản cũ neo cộng r0 − Δ nên Vitamin C kẹt 89,0% dù SS 26 tuần hay đổi SYI); thiếu **tăng** → thiếu R0 + Δ mô hình (cộng). Lý do không dùng tỷ lệ cả hai chiều: Orange R0 thiếu 0,7% nhưng baseline mô hình thiếu 0,005% → đổi sang Cabana tỷ lệ ×97 → availability 32%, doanh thu 0, ROI −72,5%; Mango R0 100% thì tỷ lệ không bao giờ giảm. Baseline vẫn đúng tab 7.
2. **Số tuần tồn TP** (cột tab 7 và KPI dashboard "Stock products/components (weeks)") = tồn ÷ nhu cầu/tuần **mới** — promotion không còn làm số tuần tăng theo % nhu cầu. KPI gộp theo giá trị: nhu cầu/tuần theo giá trị từng NL/SKU = giá trị tồn R0 ÷ số tuần R0 (tab 7) × hệ số nhu cầu kịch bản.
3. **Trade unit NL**: cỡ đơn mỗi lần nhận ≥ 1 trade unit (Pallet, Pallet layer, FTL = 30 pallet, Tank 30.000, IBC 1.000, Drum 250 — số đọc từ tab 3); đổi trade unit khác R0 → làm tròn lên bội số. Baseline giữ số R0 (mọi NL R0 đã ≥ 1 trade unit; Orange 172.581 L không làm tròn vì giữ Tank). **Hệ quả:** Vitamin C sang Tank → cỡ đơn tối thiểu 30.000 L ≈ 163 tuần nhu cầu → availability gần 100% vì tồn rất lớn — **hạn dùng nguyên liệu (tab 3) chưa mô hình** nên kịch bản này lạc quan.
4. **Phải trả NCC** theo start payment term (ước lượng): "When ordering" → nợ thực = max(0, payment term − lead time ngày ÷ 7); "At delivery" → payment term. Neo như cũ (Payment terms = R0 − Δ AP + Δ AR) nên baseline = 365.589. R0: Miami (When ordering, 30 ngày) và Seitan (When ordering, 60 ngày) có nợ thực 0 → phải trả mô hình baseline 72.480 (bản cũ 140.602; số nội bộ, không phải số sheet).
5. Sửa chữ trên web: Intake time (đã nối lead time → availability, bản cũ ghi "CHƯA được mô hình" là sai), các câu "chờ M3/M4", "doanh thu giữ R0", "AR giữ R0"; Ops score nhãn "ước lượng".
6. Nhãn P&L: Solve breakdowns training, Outsourcing tank yard, Flexible manpower (bottling) = "ước lượng" (khớp ops.ts). Ghi chú "Chưa tính phần giá tăng (CI)" chỉ hiện khi đã đổi điều khoản theo hướng làm CI tăng.

**Test đổi kỳ vọng do quy tắc mới** (không phải nới để xanh): `tests/purchasing.test.ts` — Pack FTL lot 4 tuần giờ làm tròn 60 pallet/đơn (2 xe đầy: ít chuyến hơn, kho NL đầy hơn) thay cho "36 pallet → 2 xe thiếu tải"; payment term Orange 4 → 8 tuần: Δ phải trả theo nợ thực (Miami When ordering: 0 → 3,71 tuần) thay cho 4 tuần.

**Trước / sau** (mỗi dòng đổi 1 quyết định):

| Kịch bản | Vitamin C availability | ROI | Tuần tồn Orange 1L | KPI Stock products (tuần) | Tank yard TB / đỉnh | Payment terms (€) |
|---|---|---|---|---|---|---|
| R0 | 84,3% → **84,3%** | −7,68% → **−7,68%** | 3,20 → 3,20 | 3,18 → 3,18 | 6,00 → 6,00 / 12,0 → 12,0 | 365.589 → 365.589 |
| SS Vitamin C 2 → 6 tuần | 89,0% → **99,7%** | −6,82% → **−4,83%** | 3,20 → 3,20 | 3,18 → 3,18 | 6,00 → 6,00 / 12,0 → 12,0 | 370.839 → 382.950 |
| SS Vitamin C 2 → 26 tuần | 89,0% → **100,0%** | −6,81% → **−4,79%** | 3,20 → 3,20 | 3,18 → 3,18 | 6,00 → 6,00 / 12,0 → 12,0 | 370.926 → 383.236 |
| Vitamin C → SYI | 89,0% → **100,0%** | −6,78% → **−4,75%** | 3,20 → 3,20 | 3,18 → 3,18 | 6,00 → 6,00 / 12,0 → 12,0 | 371.305 → 383.002 |
| SYI + SS 6 tuần | 89,0% → **100,0%** | −6,78% → **−4,76%** | 3,20 → 3,20 | 3,18 → 3,18 | 6,00 → 6,00 / 12,0 → 12,0 | 371.308 → 383.008 |
| Promotion F&G → Heavy | 84,3% → **84,3%** | −8,30% → **−8,29%** | 3,31 → 3,20 | 3,27 → 3,18 | 6,13 → 6,13 / 12,0 → 12,0 | 365.473 → 367.338 |
| Vitamin C trade unit Drum → Tank | 84,3% → **99,5%** | −7,87% → **−4,90%** | 3,20 → 3,20 | 3,18 → 3,18 | 6,77 → 6,60 / 13,0 → 13,0 | 364.189 → 382.635 |
| Orange: Miami → Cabana (At delivery) | 84,3% → **84,3%** | −8,10% → **−8,23%** | 3,20 → 3,20 | 3,18 → 3,18 | 6,00 → 6,00 / 12,0 → 12,0 | 363.084 → 300.155 |

Orange khi đổi Miami → Cabana: availability 99,3% → 98,8% (cả trước và sau, vì xấu đi vẫn neo cộng; công thức tỷ lệ thuần sẽ cho 32%).

## 23. Shortage rule + thứ tự ưu tiên khách (ord.mgmt, 26/11/2026)

Theo yêu cầu người dùng, tab Sales có ô **Shortage rule** (lựa chọn đọc từ tab 6: Proportional / First come, first served / Customer priority; R0 = Proportional) và **thứ tự ưu tiên khách** (khi chọn Customer priority; R0 = thứ tự bảng hợp đồng). **CHƯA MÔ HÌNH:** đổi ô KHÔNG đổi số nào — sheet không có dữ liệu game chia phần thiếu ra sao. Ô có để cả đội ghi nhận & đồng bộ lựa chọn; cảnh báo "Shortage rule" hiện SL từng khách so với mức hứa và penalty ≈ €/điểm thiếu (neo R0, ước lượng: F&G ≈ €66k, LAND ≈ €16k, Dominick's ≈ €13k ở R0) để cân nhắc. `firestore.rules` (`validSales`) thêm 2 trường → **cần Publish lại rules**; `scripts/test-rules.mjs` 63/63.

## 24. Hiệu chỉnh theo Round 1 thật (27/11/2026)

Nguồn: `data/TFC_Round1.xlsx` (tab R1_*), đọc bằng `scripts/build-data-r1.ts`. Chi tiết, bằng chứng và bảng trước/sau: `ROUND1_BACKTEST.md` mục 9.

- **Hệ số đổi** (COEFFS, trạng thái "đã xác minh", nguồn R1): `salesBonusRate` (mới, 0,675%), `rmLotDispersionExp` (mới, 0,5), `obsoleteAgeSpreadScale` 2 → 4, `maintenanceDisruptionWeight` 0 → 1. Hai hệ số cuối là số người dùng chốt trước đây — đổi theo yêu cầu "chỉnh bám sát kết quả thật" ngày 27/11.
- **Cấu trúc đổi** (thay giả định cũ bị R1 bác bỏ): plan adherence tính cả changeover; tồn TP thực ∝ plan adherence; obsolete ∝ plan adherence; phải thu theo contracted; cỡ đơn NL = lot + phần cộng thêm cố định; SL khách/order lines co giãn theo mức thiếu; tồn định giá theo giá mua mới; phí Tank theo phần xe; reliability NCC mới theo trung vị chênh lệch; SMED/speed/training vào Indirect.
- **Vẫn là ước lượng**: mọi hệ số trên chỉ có 1–2 điểm dữ liệu (R0, R1). Đặc biệt `salesBonusRate` chỉ biết trong khoảng vượt 0,9–2,4 điểm; `rmLotDispersionExp` khớp 1 lần đổi lot (PET + Orange 4 → 2).
- **Người dùng chốt giữ** 30 pallet/FTL theo sheet (R1 suy ra ≈ 27; lệch phí FTL PET ~€12,8k). Hỏng máy theo chất lượng bao bì: giữ nguyên (muốn khớp R1 phải trái Info Center).

## 25. CI từ bảng Negotiate game Round 2 (28/11/2026)

- Nguồn: tab `R2_Sales_negotiate`, `R2_Pur_negotiate` (đội bấm Negotiate → Calculate, mỗi lần đổi 1 ô) → `src/data/round1.json` (`ciTables`) → `src/model/ciLookup.ts`.
- **Đã kiểm chứng:** CI tổ hợp = gốc + Σ Δ từng ô, lệch ≤ 0,0002 (`tests/ci-table.test.ts`). Ô số nội suy tuyến tính giữa các mức đã đo, không ngoại suy; ô chưa đo hoặc khóa (SL type, promotion, horizon) → giữ cách cũ (COEFFS = 0, nhãn ước lượng).
- Dòng bất thường bị bỏ: agreed reliability 100% → CI 3,02 (lỗi hiển thị game).
- Nhãn mới trên web: "bảng CI game" (basis `table`).
- Vẫn chưa có chi phí trong model: order deadline muộn (giờ kho TP), delivery window rộng, quality nước ép thấp → không dùng khi quét.

## 26. Rà lại hệ số chưa xác minh (28/11/2026)

- `scrapObsoleteElasticity` 1 → **0,7** (đã xác minh R1: Costs of scrap backtest €37.197 so với game €37.242).
- 5 hệ số CI Sales (trade unit, deadline, SL, shelf life, payment term): **không còn quyết định số** khi mức đổi nằm trong bảng CI game R2 (CI lấy từ bảng, đã kiểm chứng). Chỉ dùng khi mức đổi ngoài bảng.
- 3 hệ số CI Sales (SL type, promotion, horizon): ô bị khóa trong Negotiate R2 → không đo được.
- Còn chưa xác minh và vì sao (cần round có biến cố đó): `penaltyShortfallExponent` (cần round bị thiếu SL — K2 cố ý tránh), `capacitySlopeB/C` (cần round đổi số ca / adherence lớn), `outOfRangeFactor` (chỉ là cờ hiển thị, không đổi số).

## 27. Sửa model trước khi tìm ROI cao nhất (28/11/2026)

- **Sản xuất bù hàng hủy** (luật "hàng hết hạn → hủy + sản xuất lại", trước đây "CHƯA MÔ HÌNH"): sản lượng từng SKU × (1 + obsolete mới − obsolete R0), 1 vòng điểm bất động trong `simulate.ts`. Baseline không đổi. R1: lượng mua NL khớp game ≤ 0,7%.
- **PET: số pallet/xe FTL suy ra từ phí vận chuyển thật R1 (≈ 27,0)**, chỉ cho PET (người dùng chốt 28/11); nguyên liệu khác giữ số sheet 30. Kiểm chứng độc lập: số chuyến 10,3 = game, cỡ đơn lệch 0,6%.
- **NCC mới: phí vận chuyển tính thẳng theo bảng giá NCC** (không neo vào phí NCC R0). R1: Philyp €93.706 vs game €94.074.
- **Delivery window** → độ lệch ngày giao σ = window/√3 × `COEFFS.deliveryWindowSpread` (ước lượng, chưa xác minh) cộng vào độ lệch lead time → availability NL.
- Quality nước ép thấp: vẫn KHÔNG có chi phí (game không cho số hủy theo vị) → tối ưu mặc định không hạ quality nước ép.
- Backtest R1 sau các sửa: ROI 5,19% vs game 5,04%.

## 28. Lot size NL × trade unit; bản chốt M1 (30/11/2026)

- **Luật game (sheet, tab luật):** "Lot size NL tính bằng tuần và có thể bị trade unit làm vượt"; trade unit = đơn vị đặt nhỏ nhất, đặt theo bội số. Model đã có từ trước (`supplyChain.ts componentFlows`: cỡ đơn ≥ 1 trade unit; đổi trade unit khác R0 thì làm tròn lên bội số).
- **Kiểm bằng R1:** PET (FTL, lot 2): game 527.683 chai/đơn = 18,07 xe × 27 pallet × 1.080; model 18,00 xe, 2,62 tuần = game. Pack (Pallet, lot 4): 4,69 so với 4,73 tuần; Mango 4,92 so với 4,85 tuần.
- **Độ lớn 1 trade unit:** PET 1 FTL ≈ 0,15 tuần nhu cầu; Pack 1 FTL = 518.400 ≈ 4,05 tuần (Pack FTL lot 3 → thực tế 4,05 tuần); Orange Tank 30.000 L ≈ 0,88 tuần; Vitamin C IBC ≈ 5,3 tuần.
- **Chưa xác minh:** phần cộng thêm cố định của cỡ đơn (`cal.orderOffsetWeeks`, PET ≈ 0,42 tuần) chỉ kiểm ở lot 4 và 2. Ở lot < 1 tuần chưa có dữ liệu. Bản chốt dùng PET lot 0,3 vì trội ở cả hai giả định (có / không phần cộng thêm), xem biên bản mục 10.3. Kiểm bằng R2: cỡ đơn và số lần giao PET.
- **Lệch nhỏ đã biết, chưa sửa:** Vitamin C IBC: model 2 IBC/đơn, game R1 trung bình 1,13 IBC (phần cộng thêm hiệu chỉnh từ Drum R0 đẩy qua 1 IBC). Ảnh hưởng tiền rất nhỏ.
- **Ý mentor chưa mô hình:** CO2 (round sau), promotion Heavy (ô khóa ở R2), chạy nhiều lần lấy trung bình (model tính giá trị kỳ vọng, không ngẫu nhiên).
- **30/11 (tối):** game Round 2 chỉ cho chọn máy trộn **Fruitmix MQ** (màn Operations → mixing). Model không biết ô nào bị khóa ở từng round: trước khi tối ưu round sau, phải hỏi người dùng xem các ô Ops / NCC nào chọn được. Bản chốt cuối R2 (M1-MQ) giữ MQ → không còn rủi ro "phí đổi máy trộn chưa có trong model".

## 29. Hiệu chỉnh theo Round 2 thật (01/12/2026)

Chi tiết, số liệu, bảng lệch: `ROUND2_BACKTEST.md`. Test: `tests/backtest-r2.test.ts` (suy lại từng công thức / hệ số từ file).

- **Interest (chi phí tài chính) = 7,5% × Payment terms** (15%/năm ÷ 2): R0 27.419 / 365.589, R1 28.658 / 382.112, R2 1.290 / 17.204 → cùng 0,0750. Model: R0 × (Payment terms mới ÷ R0). Hết "giữ R0".
- **Phải trả NCC "When ordering"** = payment term × 5 − lead time (ngày làm việc), ĐƯỢC ÂM. Tính lại KPI DPO R1 3,38 / R2 29,09 ngày khớp game. Hệ quả: NCC xa (Boat, lead time dài) gần như không cho nợ; Miami 4 tuần / 30 ngày = −10 ngày (trả trước).
- **Mũ phạt SL 1 → 1,25** (đã xác minh F&G, LAND). Dominick's R2 không khớp (thiếu nhiều hơn R0 mà phạt ít hơn) — ghi nhận, chưa sửa.
- **Hạ agreed reliability → reliability thực tế giảm 2× mức hạ** (Philyp, SYI, Mono R1 → R2). Nâng cam kết: giữ 1× (chưa có dữ liệu).
- **Reliability → availability NL:** σ trễ = 2,5 × (1 − reliability) × min(lead time, chu kỳ giao). Chặn theo chu kỳ giao: giao dày thì chuyến sau bù chuyến trễ (Orange R2: 22,5 chuyến, reliability 87,5%, availability 99,93%). Hệ quả: giảm lot size KHÔNG làm availability xấu đi (trước đây model nói ngược lại — đã sửa test kèm bằng chứng).
- **Thiếu NL → SL thành phẩm:** độ dốc hồi quy R0 × 0,65 (tồn TP 2–3 tuần đệm thiếu NL ngắn).
- **Thiếu SL khách = thiếu R0 × (thiếu SKU gia quyền ÷ R0)^1,4** (tỷ số neo R0 phóng đại thiếu khách ở R1/R2).
- **Nhu cầu mỗi round là NGẪU NHIÊN** (cùng "Demand per week" kế hoạch, chuỗi tuần khác nhau): R2 Orange 1L thấp hơn kế hoạch 9%, C-power / Mango PET cao hơn 7–8%, Orange PET CV 0,60 (R0 0,39). Model tính theo kỳ vọng → SL từng SKU lệch ±2 điểm là bình thường; **biên SL khách nên ≥ 1 điểm**.
- **Lịch sử NCC (chỉ khi lập phương án):** `src/model/supplierHistory.ts` + `scripts/eval.ts` tự điền reliability / rejection thực tế theo quan sát gần nhất của chính NCC (R1, R2), dịch theo Δ cam kết. Lõi `simulate()` không dùng (R0 giữ đúng từng ô).
- **Công cụ:** `scripts/eval.ts`, `maxroi.ts`, `plan-table.ts` lấy gốc = quyết định R2 (số NCC thật); `BASE_ROUND=1` để dựng lại bảng R2 cũ. `maxroi.ts lock=mixer,line` khi game khóa máy (R2 chỉ cho Fruitmix MQ).
- **Còn chưa xác minh:** delivery window rộng, tác dụng intake, giờ kho TP khi deadline muộn, thưởng SL khi vượt ít, capacitySlopeB/C, Energy / Water / Other (giữ R0).

## 30. VÒNG CHÍNH THỨC — dữ liệu R0 + bảng CI R1 (02/12/2026)

**Nguồn:** `data/official/TFC_Official_R0.xlsx` (62 tab: R0_*, AN_* Analysis round −2…0, Info Center nguyên văn; đội trích bằng `notes/prompts_trich_xuat_official.md`, tự kiểm 10/10) và `data/official/TFC_Official_R1.xlsx` (quyết định Round 1 4 phòng + bảng CI Negotiate). Đọc bằng `scripts/build-data-official.ts` → `src/data/official/round0.json` (cùng kiểu `Round0Data` với trial, `meta.dataset = 'official'`). **Dữ liệu trial giữ nguyên** (`data/TFC_Round*.xlsx`, `src/data/*.json`); test trial vẫn xanh.

**Khác trial (dữ liệu mới hoàn toàn, cấu trúc value chain giữ nguyên):**
- ROI R0 **−24,14%** (OP −1.034.494; Investment 4.284.753; Realized revenue 2.664.023; phạt SL −955.744 = 26% contracted).
- 6 SKU mới, công thức (BOM) mới — có cả **Water**. Khóa nội bộ giữ 6 khóa cũ, tên thật ở `products[].name` / `meta.skuNames`: 'C-power 1L' = **Fressie Orange/Mango+C 1L** (có Vitamin C), 'Mango 1L' = Fressie Orange/Mango 1 liter. PET 48 chai/thùng, 2.880/pallet; Pack 20.000/pallet. Vitamin C €4/L.
- 22 NCC (Pack 5, PET 3, Orange 2, Mango 6, Vitamin C 6). Dose, Sabrosa Fresca, Fruta del Sol chọn được Truck / Boat.
- 3 khách: **Super** (Box, 17.00, pay 5), **Convi** (Pallet layer, 12.00, pay 4; không mua 3 loại 1 liter), **SAVE** (Pallet, 20.00, pay 2). SL hứa 90% cả 3.
- Ops: **Swiss Fill 1 (2.500 L/giờ), 3 ca**; kho NL 1.700 / 3 FTE; kho TP 1.200 / 5 FTE; Fruitmix MQ. **Thuê ngoài đóng chai R0 4,7 giờ/tuần → dòng P&L mới "Outsourcing" €66.950** (trial không có).
- SC: NL SS 3 / lot 4 tuần; TP interval 15 ngày / SS 2 tuần; frozen 3.
- Ô khóa ở Round 1 (màn hình): SL type, promotional pressure, promotion horizon, shortage rule, cat.mgmt. KHÔNG có Strategy, VMI, Supplier Development, External Collaboration (R0_moi). CO2 chỉ là KPI / cột báo cáo, không có ô quyết định.
- Info Center: mỗi round mô phỏng **40 lần × 6 tháng rồi lấy trung bình** (Calculation model) — kết quả game là trung bình, không phải 1 lần rút ngẫu nhiên.

**Sửa model (không đổi kết quả trial — 456 test trial vẫn xanh):**
1. Dòng P&L `Outsourcing (bottling)` ↔ chi phí `lineOutsource` (finance.ts), neo tỷ lệ R0 (anchor.ts). Trial không có dòng này → như cũ (gộp vào Flexible manpower, R0 = 0).
2. Hiệu chỉnh plan adherence (calibration.ts): gián đoạn gồm cả giờ thuê ngoài, như `ops.ts` đã tính. Trial R0 thuê ngoài 0 giờ → k không đổi. Official: k = 0,679.
3. Bảng CI (ciLookup.ts) lấy theo bộ dữ liệu (`data.ciTables`); trial vẫn bảng R2 cũ. Official: Δ tính so với CI "Calculate lại hợp đồng gốc" (Super 0,9443 vs màn hình 0,9442).
4. PET 27 pallet/FTL (suy từ Philyp R1) chỉ áp cho trial; official dùng số game "Pallets per FTL" 30.

**Luật trial kiểm lại bằng số official R0 (`tests/official-fidelity.test.ts`):**

| Luật (trial) | Official R0 | Kết luận |
|---|---|---|
| Interest = 7,5% × Payment terms | 31.896 / 425.283 = 0,0750 | ĐÚNG |
| Lãi tồn kho = 7,5% × Stock | 41.023 / 546.970 = 0,0750 | ĐÚNG |
| Payment terms = Σ contracted ÷ 26 × payment term khách − Σ purchase ÷ 26 × (When ordering: (PT × 5 − lead time ngày) ÷ 5, được âm; At delivery: PT) | 430.560,5 − 5.277,7 = **425.282,9** vs game 425.283 | ĐÚNG tới 1 € |
| Penalty = contracted × (1 − attained CI ÷ CI) | 3 khách lệch < 0,3% (attained CI làm tròn 3 số) | ĐÚNG |
| Phí cố định (pallet €200/năm, FTE €40.000/năm, 5 người/ca, máy) × 0,5 | khớp đúng | ĐÚNG |
| CI cộng dồn tuyến tính | 6/6 tổ hợp NCC + 4/4 khách lệch 0 | ĐÚNG |
| Reliability 100% → CI ≈ 3 (lỗi game) | 10 NCC đều ≈ 2,8–3,3 | như trial, loại khỏi bảng |
| Hạ reliability → thực tế giảm 2×; mũ phạt 1,25; reliability → availability; thiếu NL → SL × 0,65; thiếu khách mũ 1,4 | **CHƯA KIỂM ĐƯỢC** (cần kết quả Round 1 official) | giữ hệ số trial, nhãn "ước lượng" |

**Chú ý mũ phạt:** so 3 khách official R0 với nhau: phạt ≈ 8–10% contracted / 1 điểm thiếu (Super 2,6 điểm → 21,1%; Convi 1,4 → 13,5%; SAVE 4,1 → 33,8%), gần tuyến tính (mũ ≈ 0,85–1,0) — nhưng đây là so GIỮA các khách (có thể khác hệ số), không phải cùng khách qua các round như cách trial ra 1,25. Chưa đổi `penaltyShortfallExponent`; kiểm lại khi có R1. Phạt official nặng gấp ~2 trial (F&G trial ≈ 5%/điểm).

**Model thô (trước khi neo) so với official R0** — baseline đã neo đúng sheet, nhưng độ nhạy ở chỗ lệch kém tin cậy:
- Khớp tốt: run 111,5 / 112,1; breakdown 16,7 / 16,8; overtime 19,2 / 19,3; start-up loss 5.599 / 5.603; cleaning 7,6% / 7,5%; lô trộn 11.439 / 11.504; giờ kho TP 143 / 144; cube TP 93,7% / 93,3%.
- Lệch: **changeover 6,0 / 7,3 giờ** (2 changeover/tuần × size 3 giờ; game TB 3,65 giờ/lần > size changeover → chưa rõ phần thêm); **overflow kho NL €24,9k / €4,8k**; **overflow kho TP €80,6k / €53,2k**; giờ kho NL 79,6 / 72; thời vụ kho TP €28k / €37k; adherence thô 0,753 / 0,74; thuê ngoài thô 3,4 / 4,7 giờ.

**Kịch bản thử (OFFICIAL=1 scripts/eval.ts, đổi 1 ô, ước lượng):** 4 ca → ROI −24,1% → **−2,7%** (adherence 74 → 81%, SL 3 khách vượt 90% → hết phạt); SS TP 3 tuần → −11,3%; kho TP 1.500 → −24,1% (+0,05); interval 10 ngày → −35,6%; SL hứa SAVE 88% → −18,9%. Độ lớn phụ thuộc độ dốc SL theo adherence và mũ phạt — **hiệu chỉnh từ trial, chưa kiểm bằng official**.

## 31. Web đổi sang dữ liệu CHÍNH THỨC (02/12/2026, người dùng chốt)

- **Mặc định = Chính thức.** Ô chọn "Dữ liệu: Chính thức / Trial" trên thanh trên cùng (nhớ trên máy, tải lại trang); `?data=trial|official` trên URL. Code: `src/ui/dataset.ts`.
- **Lưu riêng từng bộ:** kịch bản "một mình" (localStorage `tfc-sim:inputs:v1:official`; trial giữ khóa cũ); bản chung của nhóm trên Firestore ở **mã đội + "-official"** (đội vẫn nhập mã cũ; mã tối đa 55 ký tự). Bản lưu trial nạp vào bộ chính thức → sanitize bỏ khách / khóa lạ, về R0 chính thức.
- **firestore.rules:** thêm khách Super / Convi / SAVE (điều khoản + thứ tự ưu tiên). `scripts/test-rules.mjs` trên emulator: **69/69** (thêm 6 ca chính thức). **Người dùng cần Publish rules** — chưa Publish thì phần Sales chính thức không lưu được lên bản chung (app báo lỗi rõ); Ops / SC / Purchasing không bị ảnh hưởng.
- **Ô khóa:**
  - Máy trộn: khóa ở **Fruitmix MQ** — người dùng báo "như round trước, máy mixing không đổi được" (KHÔNG đọc từ file; màn hình R1 vẫn hiện nút Select). Model luôn dùng máy trộn R0 kể cả khi bản lưu có giá trị khác.
  - Sales: SL type, promotional pressure, promotion horizon — khóa theo **form Negotiate** (R1_Sales_negotiate ghi "khóa"). Shortage rule + thứ tự ưu tiên: **MỞ** (03/12 người dùng chụp màn hình game: đổi được sau khi bấm Edit; R0_Sales_options ghi "disabled" chỉ vì chép ở chế độ xem). cat.mgmt chưa mô hình.
- **Hiển thị:** tên SKU thật thay khóa nội bộ (bảng, cảnh báo); PM ghi "A little (Minimal) / A lot (Extensive)" như game; Dashboard KPI lấy round −2 / −1 / nhận xét từ dashboard game chính thức; tab Giả định nhắc hệ số "đã xác minh" là theo trial.
- **Sửa số gõ tay trong giao diện** (vi phạm luật số 1, có từ trial): "Availability NL thấp nhất — R0 Vitamin C 84,3%", "Payment terms R0 365.589", "Distribution 192.114", "start-up loss €8.434" → tính từ dữ liệu đang dùng.
- **Giờ thuê ngoài dây chuyền** neo về R0 game (4,7 giờ/tuần) khi R0 có thuê ngoài; trial (R0 = 0) giữ số mô hình.
- Nút "Nạp R2 đã nộp" chỉ hiện ở Trial.

## 32. Shortage rule — đã mô hình, hệ số hiệu chỉnh trial = 0 (03/12/2026)

> **Đã thay (24/12/2026):** kết luận "không có tác dụng" ở mục này SAI cho vòng chính thức. Xem mục 68.3 và 68.6: luật ưu tiên có tác dụng thật, trước đó bị giờ chốt đơn muộn che mất.

- **Cách tính** (`src/model/sales.ts` `shortageAllocation`): Customer priority → phần `COEFFS.shortagePriorityShare` của tổng số thiếu từng SKU dồn sang khách xếp sau (khách cuối gánh trước). Proportional / First come, first served → như R0 (mọi khách cùng tỷ lệ thiếu của SKU).
- **Hiệu chỉnh bằng game trial R1 + R2** (đội dùng Customer priority F&G > LAND > Dominick's): hệ số **0%** khớp tốt nhất; 10%, 20%, 100% lệch xa dần. Game R1: F&G (ưu tiên 1) SL 95,9 < LAND 96,7 < Dom 97,4 → ưu tiên khách gần như không đổi SL từng khách; SL khách do cơ cấu SKU khách mua quyết định.
- **Hệ quả cho vòng chính thức:** đổi shortage rule / thứ tự ưu tiên KHÔNG đổi ROI trên web. Cảnh báo hiện thêm "trường hợp xấu nhất" (dồn hết) chỉ để thấy rủi ro: ví dụ ưu tiên Super > Convi > SAVE thì SAVE có thể tụt mạnh (phạt ≈ −2,0M ở 3 ca). Nếu đội vẫn chọn Customer priority, xếp **SAVE đầu** an toàn nhất (khách lớn nhất, phạt/điểm cao nhất).
- Kiểm lại khi có Round chính thức đổi rule: so SL từng khách trước / sau.
- 03/12 người dùng xác nhận thêm: Purchasing đổi được NCC; phí Terminate không thấy ghi (model = 0, cần nhớ); SC không có Strategy; Ops đổi được số ca, máy trộn khóa; cat.mgmt chỉ xem.

## 33. Khung "Vấn đề" từng phòng (03/12/2026)

- `src/model/issues.ts` + `src/ui/IssuesPanel.tsx`: đầu tab Ops, Supply Chain, Purchasing, Sales, Finance. Chỉ ĐỌC kết quả model và so với **ngưỡng của app** (`ISSUE_THRESHOLDS`: overtime > 10% giờ ca hoặc có thuê ngoài, plan adherence < 85%, overflow > 2%, > 10 ngày vượt giờ cố định, obsolete SKU > 5%, availability NL < 98%, vận chuyển > 25% purchase value, reliability < 93%, rejection > 5%, nguyên liệu > 50% doanh thu, giao dưới SL hứa, phạt > 5% doanh thu, OP âm). Ngưỡng KHÔNG phải luật game, ghi rõ trên giao diện. Không thêm giả định vào model.
- Mỗi dòng: số R0 (sheet) và số kịch bản; đổi quyết định mà hết vấn đề → chuyển xanh "đã xử lý"; vấn đề mới do kịch bản → nhãn "mới do kịch bản".
- Kèm nhận xét nguyên văn của game trên dashboard từng phòng (dữ liệu chính thức có `data.dashboards`).
- Test: `tests/issues.test.ts`.

## 34. Luật phạt SL theo bảng CI + xác minh thêm từ tài liệu mentor (03/12/2026)

Nguồn: tài liệu mentor VSCC năm trước (`notes/mentor_sharing_phan_tich.md`), kiểm bằng số của đội. Người dùng giao "cứ làm những gì cần làm".

**Đổi model (phạt SL):** khi khách THIẾU SL hứa, attained CI = CI − **2** × (CI − CI bảng tại SL đạt) (`COEFFS.salesPenaltyCiMultiplier`), đường bảng = bảng Negotiate (official: R1_Sales_negotiate; trial: bảng R2), dịch theo CI kịch bản tại SL hứa. **Neo R0 từng khách**: phần phạt × k = phạt sheet ÷ phạt theo luật ở R0 (official Super 0,97 · Convi 0,96 · SAVE 0,77; trial F&G 0,92 · LAND 0,87 · Dominick's 0,78) → baseline đúng sheet. SL ngoài khoảng bảng (official < 85%), đổi SL type / promotion, khách không có bảng → cách cũ (phạt R0 × (thiếu ÷ thiếu R0)^1,25). Code: `src/model/sales.ts` (`tableRuleRate`), `src/model/ciLookup.ts` (`salesSlCurve`). Test: `tests/sales-table-rule.test.ts`.

**Bằng chứng (SL thật của game, không qua model):** trial R2 3 khách ±0,002 CI (F&G 1,0007 / 1,002; LAND 0,9604 / 0,960; Dominick's 1,0126 / 1,014 — giải thích luôn ca Dominick's mục 29 ghi "không khớp"); official R0 Super 0,7395 / 0,745, Convi 0,7734 / 0,779; **SAVE 0,497 / 0,588 lệch** (SL 85,9% giữa 2 điểm bảng 85–87% → cần đo CI tại 86%) — neo R0 bù phần này.

**Backtest trial (ngưỡng KHÔNG đổi, đều xanh):** tổng phạt R2 model −46,8k vs game −47,7k (cũ −59,0k); ROI R2 9,37% vs game 9,17% (cũ 9,03%); R1 không đổi (cả 3 khách vượt SL → thưởng). Lệch còn lại do SL model (Dominick's R2 model 96,7% vs game 94,7%), không do luật.

**Thưởng ½ — ĐÃ KIỂM nhưng CHƯA BẬT:** vượt SL hứa → attained = CI + ½ × (CI bảng(SL đạt) − CI) (`COEFFS.salesBonusCiShare`; mentor ghi 1/3, số trial R1 ra ½: 1,0157 / 1,016; 0,9676 / 0,968; 1,0234 / 1,023). Bật (`setSalesBonusTableRule(true)`) làm test backtest R1 "thưởng từng khách ±€1.500" đỏ ở F&G (model SL cao hơn game 0,5 điểm → thưởng cao hơn ~€4k), mà ngưỡng đó đo thưởng phẳng đã fit trên chính R1 → **cần người dùng đồng ý sửa test này** mới bật. Ảnh hưởng official (ước lượng): 4 ca thưởng ≈ €87k (phẳng €24k), 5 ca ≈ €184k → 5 ca có thể nhỉnh hơn 4 ca.

**Xác minh thêm (không đổi số):**
- Thuê ngoài đóng chai = 2 × giờ thời vụ: official R0 €548/giờ ÷ €273/giờ = 2,0.
- Admin: inbound €50/đơn + €10/dòng (1.379 ÷ 276 = 5,0), outbound €2/dòng (1.068 ÷ 2 = 534 ≈ 20,5 × 26), €40.000/năm/NCC (100.000 = 5 × 40.000 × ½) — model tính theo tỷ lệ nên đúng.
- Soạn pallet layer theo pallet chẵn + layer lẻ (mentor: 12 layer = 24 phút) — đúng cách model đang làm.
- Mẻ trộn tối thiểu → interval thực tế: chỉ chặn Fressie Orange/C-power PET khi interval < ~7,4 ngày (8.000 L ÷ 5.413 L/tuần).

**Sửa chữ sai trên web:** "sản xuất bù hàng hủy" và "shortage rule" đang ghi CHƯA MÔ HÌNH trong khi code đã có (simulate.ts prodMult; sales.ts shortageAllocation) → sửa lại.

**Thêm cảnh báo (chỉ cảnh báo, mốc của mentor, không phải luật game):** Vấn đề Ops "utilization (run + changeover) ÷ giờ ca > 85%" (R0 chính thức 99,5%); cảnh báo SC "frozen period < production interval dài nhất".

**Chưa làm (chờ dữ liệu / người dùng):** bật thưởng ½; changeover game hơn model ~1,1–1,3 giờ/tuần chưa giải thích; SMED ÷1,3 hay ×0,7 + PM chưa phân biệt được; ràng buộc khối sản xuất dài; Energy / Water / Other giữ R0 (số trial không theo tỷ lệ đơn giản).

**Cập nhật 03/12 (sau): BẬT thưởng ½** — người dùng đồng ý đổi các giả định chắc ~90%. Test backtest R1 "thưởng ±€1.500" sửa có ghi chú: giữ ±€1.500 cho luật sau khi trừ phần do SL model lệch game (F&G model 96,4% vs game 95,9%). Official (ước lượng, model): 4 ca ROI −1,21% (trước −2,65%), **5 ca −0,75%** (trước −4,44%) → 5 ca nhỉnh hơn. Kiểm ngay khi có Round 1 chính thức (khách vượt SL hứa: thưởng có đúng ½ độ tăng CI không). Prompt đo thêm CI: `notes/prompt_chrome_do_CI.md`.

**Cập nhật 03/12 (đo thêm CI):** đội dùng Claude in Chrome đo CI SL 86%, 95–99% cho Super / Convi / SAVE (Negotiate → Calculate, không lưu, không nộp) → `data/official/R1_Sales_negotiate_them.csv` (18 điểm + 3 điểm kiểm 90% = CI gốc, `build-data-official.ts` tự kiểm). Bảng SL giờ liền từng 1% từ 85% đến 100%. **SAVE vẫn lệch luật ×2** cả khi có điểm 86%: R0 đạt 85,9% → CI bảng 0,6947, luật ra 0,5017, game 0,588 (tỷ lệ thật ≈ 1,55 chứ không phải 2) → không phải do bảng thưa; giữ neo R0 (SAVE × 0,77). Chưa rõ vì sao SAVE khác 2 khách kia. Kết quả (ước lượng): 4 ca −1,21%, 5 ca −0,75%, SS TP 3 tuần −11,99%.

**Cập nhật 03/12 (khóa dây chuyền):** đội kiểm màn hình Operations R1 chính thức (Claude in Chrome, chỉ đọc): form Edit Line settings chỉ có Number of shifts, SMED, Increase speed; không có ô chọn dây chuyền; Infocenter không có câu nào về chi phí thay máy. Web khóa ô Bottling line ở dữ liệu chính thức như máy trộn (`src/ui/dataset.ts` LOCKS). Thông số Swiss Fill 1 trên popup khớp dữ liệu (2.500 L/giờ, 5 người, €100.000/năm, đầu tư €500.000, 2,0 / 3,0 giờ, Middle, 10%).

## 35. Vì sao 3 → 4 ca nhảy ROI −24% → −1%; sửa lỗi ROI thận trọng (03/12/2026)

**Phân rã (official, chỉ đổi 3 → 4 ca):** phạt / thưởng SL +€1,04M (Super +179k, Convi +155k, SAVE +708k) gần như là toàn bộ. Chi phí đổi nhỏ: lương ca 4 +€100k, thời vụ dây chuyền −€87k, overflow TP +€13k, NL +€15k. SL order lines khách: Super 87,4 → 91,7%; Convi 88,6 → 92,5%; SAVE 85,9 → 90,7%.

**Chuỗi suy luận và độ chắc:**
1. 4 ca → overtime 19,3 → 7,0 giờ → plan adherence 74 → 81%. Công thức adherence (gián đoạn gồm overtime) có từ trial; hệ số k hiệu chỉnh official R0. **Chưa kiểm bằng official.**
2. Adherence → SL SKU (`COEFFS.capacitySlopeB` = 0,5 tại R0) → SL khách (`customerShortageExp` 1,4). Đã khớp trial R1 (adherence +11 điểm, SL ±1 điểm), nhưng official đang thiếu SL nhiều hơn trial → **ngoại suy**.
3. SL → tiền phạt / thưởng: luật bảng CI, **đã kiểm** (mục 34).
Lý do nhạy: phạt official rất lớn (€955.744 = 26% contracted), mỗi 1 điểm SL ≈ €60–190k. Model không "lạc quan về công thức tiền", nhưng **mắt xích 1–2 chưa kiểm** nên kết quả có thể lệch nhiều.

**Lỗi đã sửa:** ROI thận trọng (`capacitySlopeC` 0,25) chỉ hạ SL pieces, không hạ SL order lines → vì mọi khách hứa theo Order lines nên ROI thận trọng luôn bằng ROI chính. Sửa: `supplyChain.ts` thêm `slOrderLinesEstCons`, `simulate.ts` dùng nó. Test: `tests/conservative.test.ts`. Official (chính / thận trọng): 4 ca −1,21% / −7,71%; 5 ca −0,75% / −4,02%; 4 ca + PM + training + speed 2,57% / −0,35%; thêm interval 10 ngày 4,71% / 1,23%.

## 36. Kiểm định độc lập (lệnh 1, 03/12/2026)

Chi tiết: `notes/kiem_dinh_doc_lap.md`. Không đổi số model. Công cụ mới: `scripts/sensitivity.ts` (độ nhạy 184 ô), phép thử "SL trượt 1 / 2 điểm" trong `scripts/eval.ts`.
- Không thấy lỗi code chắc chắn nào ngoài lỗi ROI thận trọng (mục 35).
- Model lạc quan có hệ thống: trial trong mẫu +0,09 … +0,23 điểm ROI; ngoài mẫu / phải đoán NCC +1,25 … +1,37 điểm.
- Mắt xích chưa kiểm ở official có tác động lớn: độ dốc SL theo năng lực / availability, khuếch đại SL khách 1,4, obsolete không làm giảm SL (chưa mô hình), tăng agreed reliability → thực tế +1:1 (không có dữ liệu), delivery window (`deliveryWindowSpread`), intake time.
- ROI thận trọng chỉ bao phần năng lực; dùng thêm "SL trượt" để chọn phương án.

**Cập nhật mục 36 (sau khi đọc Info Center + Inbox official, 03/12):**
- `COEFFS.reliabilityRaiseFactor` = 0 (mới): nâng agreed reliability không làm reliability thực tế tăng (Info Center: do free capacity và certification). Hạ cam kết vẫn × 2.
- `productRisk` (supplyChain.ts): phần safety stock TP làm tuổi tồn vượt tuổi cho phép không còn chống thiếu hàng (Inbox "Shelf life explanation"). R0 không đổi.
- Test: `tests/sales.test.ts` sửa test cũ "SS TP 3 → 3,5 (trong hạn dùng)", thực ra vượt hạn 5,5 > 5 tuần; thêm test trong hạn / vượt hạn.
- Xác nhận cấu trúc (không đổi số): intake time, delivery window, overtime → plan adherence, thưởng < lợi CI.

## 37. Lệnh 2: tối ưu Round 1 chính thức + 2 sửa model (03/12/2026)

Chi tiết phương án: `notes/round1_official_phuong_an.md` (patch máy đọc: `notes/round1_official_patch.json`).

- **Sửa lỗi chắc chắn (`anchor.ts` `wh()`):** overflow kho (phí, tỷ lệ, pallet overflow TB) không thấp hơn **cận dưới vật lý** = max(0, tồn TB − số chỗ) × €3/pallet/ngày (luật) × 130 ngày. Trước: neo tỷ lệ (sheet ÷ model R0 ≈ 0,19 ở kho NL official) làm 50 chỗ chỉ €102.786, trong khi tối thiểu là €507.390; 1.200 chỗ €21.414 (sàn €58.890). Baseline không đổi (tồn TB < số chỗ). Bộ tối ưu đã khai thác lỗi này (kho NL 50 chỗ, ROI ảo ~22%). Test: `tests/warehouse-floor.test.ts`.
- **Hook, không đổi số:** `COEFFS.overtimeDisruptionWeight` (= 1, chưa xác minh) thay số 1 viết cứng trong phần gián đoạn của plan adherence (`ops.ts`, `calibration.ts`). Mọi kết quả giống hệt trước. Dùng cho biến thể "overtime không tính / tính ½" trong `scripts/robustness.ts`.
- **Phương án chốt (model, ước lượng):** ROI 18,52%, thận trọng 16,95%, SL trượt 2 điểm 16,63%, tệ nhất khi lật 1 trong 19 giả định 14,40% (độ dốc SL theo năng lực 0,1), bi quan kết hợp 13,46%. Ràng buộc an toàn NGOÀI model (không phải luật game): hạ agreed reliability ≤ 5 điểm; trade unit khách giữ R0; số chỗ kho ≥ 1,2 × tồn TB; SL hứa ≤ SL thận trọng − 1,5 điểm.
- **Phát hiện khi làm (không đổi số):**
  - Info Center official (Reports > Bottling): giờ PM nằm trong "breakdown" của báo cáo. Model để riêng (`line.maintenance`) → khi so với game, cộng hai số.
  - Phí hủy hợp đồng NCC: Info Center official chỉ nói có phí khi hợp đồng ký **nhiều round**; form Negotiate official không có ô contract duration; Inbox trial: không có contract duration thì hủy không tốn phí; trial R2 đổi 2 NCC, Finance không có dòng Contract costs. Model giữ = 0. Kiểm trên màn hình trước khi Terminate (prompt ở file phương án mục 12).
  - Cỡ đơn NL trong model = lot size + offset hiệu chỉnh R0 (R0 lot 4 tuần → đơn thật 4,7–5,1 tuần [game]), tối thiểu 1 trade unit, làm tròn lên bội số khi trade unit khác R0. Lot 0,3 tuần PET → 6 xe FTL (≈ 1,1 tuần). Kiểm "order size" khi có kết quả R1.
  - Sức chịu SL của phương án: SL SKU thấp hơn model 3 / 4 / 5 điểm → ROI 14,6% / 7,0% / −3,4%. Hứa 92% tốt nhất khi trượt ≤ 3 điểm; hứa 91% tốt hơn khi trượt ≥ 4.

## 38. Kiểm lại phản biện Antigravity; sửa 6 chỗ (07/12/2026)

Chi tiết từng phát hiện: `notes/phan_bien_antigravity_ketqua.md`. Test 534/534; baseline official và trial đúng sheet; backtest trial giữ ngưỡng.

**Sửa (luật game có bằng chứng / lỗi code chắc chắn):**
- **Phí vận chuyển + 10,5% phí hành chính** (`rules.ts` TRANSPORT.adminShare, `purchasing.ts` transportModel). Nguồn: Info Center official Reports > Supplier ("administrative cost of 10.5%"). Kiểm: trial R2 NCC mới Medina / Tampa lệch −10,6% / −10,5% → −1,2% / −1,1%. NCC R0 neo tỷ lệ nên không đổi. Suy số pallet/xe FTL PET trial (`ciLookup.ts` palletsPerFtlR1) bỏ 10,5% trước khi suy: 27,0 → 29,9 (≈ 30 của game; 27 cũ chính là phí hành chính). Test `tests/transport-admin.test.ts`; sửa kỳ vọng `tests/ci-table.test.ts` (ghi lý do trong test).
- **Giờ hủy hàng kho TP theo obsolete ước lượng** ở vòng 2 của simulate (trước giữ obsolete R0).
- **Cache hiệu chỉnh / baseline theo chữ ký COEFFS** (`coeffsSignature`): script đổi hệ số tạm thời trên cùng dữ liệu không còn nhận số cũ.
- **Thưởng khi rate = 0 / −0**: không rơi về thưởng phẳng 0,675%.
- **Attained CI** = CI × doanh thu ÷ contracted (neo sheet), đúng cả khi đổi promotion.
- **Giá giờ thuê ngoài dây chuyền** gồm hệ số năng suất thời vụ 1,30 (official neo R0 nên không đổi; trial trước thiếu 1,3×).
- Test `tests/review-antigravity.test.ts`.

**Hook mới, không đổi số:** `COEFFS.fgDailyAmplitudeWeight` (= 1): dao động giờ kho TP co theo mẻ nhỏ. 0 = giữ dao động R0 (giả định Antigravity B2). Trial R1 ủng hộ 1 (+0,8%), trial R2 ủng hộ gần 0 (−29% → −10%, R2 có đổi deadline). Biến thể `fgNoShrink` trong `scripts/robustness.ts` (nay 20 biến thể).

**Không đổi, ghi lại:**
- Lead time ÷ 7 trong `componentRisk` (FAQ: 1 tuần = 5 ngày làm việc). Hệ số `reliabilityDelaySpread` hiệu chỉnh trial R2 cùng cách chia 7; chỉ đổi đơn vị thì 4 test backtest R2 đỏ. Ảnh hưởng phương án −0,03 / −0,10 điểm. Muốn sửa phải hiệu chỉnh lại cả cặp trên trial R2.
- `adherenceK` hiệu chỉnh trên số sheet, dùng với số thô: sửa sẽ làm model lạc quan hơn → giữ.
- Chất lượng nước trái cây chưa làm đổi tỷ lệ hàng lỗi (official R0: High 1,2%, Middle 6,4%, Poor 8,9%). Phương án đã chặn quality ≥ R0.
- **Phát hiện của Antigravity bị dữ liệu bác bỏ:** 4 bồn miễn phí (trial R0: sức chứa 20, dùng 6, vẫn thuê ngoài 29 bồn-ngày/tuần); lot 0,3 tuần → ~80 chuyến (trial R2 lot PET 0,3: game 30,9 chuyến, model 36,5); CI Mango "null" (lấy từ bảng đo); nâng kho TP lên 4 FTE (kém hơn ở mọi giả định).

**Số phương án (model, ước lượng):** ô hiện tại 17,98% / thận trọng 16,42% / tệ nhất 13,87% (trước sửa 18,52 / 16,95 / 14,40). Đề xuất v3: 18,41 / 16,83 / 14,18. **Chốt 07/12** (`notes/round1_official_patch.json`, v3 + tinh chỉnh của bộ tối ưu, bỏ thí nghiệm Convi): 18,61 / thận trọng 17,05 / tệ nhất 14,57 / bi quan kết hợp 13,69.

## 39. Phản biện Antigravity lần 2: sửa phí vận chuyển và 6 chỗ khác; PET đổi sang Transparant (09/12/2026)

Chi tiết từng phát hiện: `notes/phan_bien_antigravity_ketqua.md` phần "Lần 2". Test 554/554; baseline official và trial đúng sheet; backtest trial giữ ngưỡng.

**Sửa (luật / dữ liệu game có bằng chứng, lỗi code chắc chắn):**
- **Phí vận chuyển NL** (`purchasing.ts` transportModel):
  - Giao theo **Pallet** mà mỗi chuyến > 1 xe: **xe đầy tính giá FTL + phần dư tính giá pallet** (phần dư không quá giá 1 xe). Trước: toàn bộ theo giá pallet → mô hình thô lệch sheet R0 +18,6% (PET official), +19,3% (PET trial), +13% (Pack). Sau: ±1,4% cả 10 NCC R0 (official + trial).
  - Số đơn vị mỗi chuyến (xe FTL, IBC, drum) **không làm tròn lên**: cỡ đơn trong báo cáo game là trung bình các chuyến. Làm tròn lên lệch game tới +69,9% (trial R2 Mono FTL); tính liên tục ≤ 0,8%.
  - Hệ quả: NCC R0 neo tỷ lệ nay không bị "giảm 2 lần" khi đổi Pallet → FTL. Game thật trial R2 (Mono đổi Pallet → FTL): model cũ −11,9%, nay +0,6%. Test `tests/review-antigravity2.test.ts` (C1).
- **COEFFS đọc lúc gọi** trong `sales.ts` (hệ số CI theo bậc, mũ penalty, mốc ngoài vùng R0): script thử biến thể nay thấy tác dụng.
- **Điểm phòng Ops 1 định nghĩa** (Production costs P&L + dòng kho ÷ doanh thu; SMED / speed / training ở Indirect như game R1). Trước: tab Ops và bảng điểm phòng lệch €33k.
- **Thời vụ kho: cận dưới và trần vật lý** sau khi neo tỷ lệ R0 (`anchor.ts`): cận = (giờ cần − FTE × 40) × 26 × €42 × hệ số năng suất; trần = mọi giờ cần đều thời vụ; 0 FTE → 130 ngày vượt giờ cố định. Chỉ có tác dụng khi FTE rất thấp; baseline, backtest, phương án không đổi.
- `scripts/eval.ts` in đúng cảnh báo đỏ (`critical`). Chữ cảnh báo delivery window: đã tính vào availability NL (từ 28/11).
- Test: chặn 7 đột biến từng sống sót (chi phí training / SMED / speed = P&L trial R1/R2; ưu tiên CI game; tank yard; reliability; fgDailyAmplitudeWeight); `rules.test.ts` đọc `rules.ts`; sửa 3 test luôn xanh.

**Chưa sửa, chờ đội chọn (`notes/phan_bien_antigravity_ketqua.md` L2.3):**
- `EST.drumsPerPallet` 4 → 1 theo Inbox official. Vướng ngưỡng backtest R1 cube kho NL (5,05 điểm so với ngưỡng 5). Ảnh hưởng phương án +0,01.
- Overflow kho NL thu nhỏ ×0,19 theo R0 kể cả khi tồn TB < số chỗ: nếu sai, phương án −0,38 điểm.
- Ô ngoài bảng CI rơi về CI R0 / niêm yết (đã gắn cờ ước lượng; bộ tối ưu chế độ an toàn loại).
- intake days cộng vào lead time hàng Tank (gắn với hệ số hiệu chỉnh trial R2).

**Số phương án (model, ước lượng):** bảng 07/12 (PET L'astique) sau sửa: 17,82% / thận trọng 16,25% / tệ nhất 13,77% (trước sửa 18,61 / 17,05 / 14,57). **Chốt 09/12** (`notes/round1_official_patch.json`; bản 07/12: `_0712.json`): như 07/12 nhưng **PET đổi sang Transparant** (FTL, 1 day, pay 8, cam kết 93%): 18,46 / thận trọng 16,93 / tệ nhất 14,58 / bi quan kết hợp 13,59. Transparant là NCC mới: model đoán giao đúng hạn 87,8% (ước lượng); dưới ~62% thì thua L'astique. Phí hủy L'astique hòa vốn €23.600.

## 40. Trần phạt 0,30 điểm CI (phản biện Antigravity lần 2, Prompt 2 — 09/12/2026)

- **Luật (suy từ số game):** thiếu SL → attained CI = CI − min(0,30 ; 2 × độ tụt CI bảng). `COEFFS.salesPenaltyMaxCiDrop` = 0,30. Bằng chứng: official R0 SAVE 0,8878 × 681.982 ÷ 2.018.211 = 0,300000; AN_Customer R−2 → R−1 SL SAVE giảm mà attained CI và doanh thu tuần đứng yên (Super cùng lúc đổi theo SL); trial R0–R2 không khách nào vượt 0,30.
- Hệ quả: neo R0 của SAVE 0,77 → 1,00 (Super 0,97, Convi 0,96 giữ). Baseline đúng sheet. Khi SL hụt dưới mức hứa nhưng chưa chạm trần, SAVE nay bị phạt đủ ×2 (trước nhẹ hơn ~29%).
- Phương án chốt 09/12: ROI chính 18,46% không đổi (SL kỳ vọng vượt mức hứa → thưởng, không phạt). Trượt 3 / 4 / 5 điểm: 14,6 / 6,1 / −5,7% (trước 14,7 / 7,4 / −2,8). Bi quan kết hợp 13,2% (trước 13,6%). Tệ nhất 14,5%.
- Chờ đội chọn: hứa SAVE 91% làm bảo hiểm (hòa chốt khi SL hụt trung bình ~3 điểm); intake time không áp cho Tank (luật Inbox, vướng backtest R2).

## 41. Phương án chốt cuối R1 + KPI (Antigravity lần 2, Prompt 3 — 09/12/2026)

- Chốt cuối = bản sáng + Squeeze 88% / SS Orange 4.0 + C-power PET giữ 15 ngày + SS TP và kho TP 1465 + SS / lot NL tinh chỉnh. ROI 18,44%, tệ nhất 14,71%, trượt 4 điểm 6,56%, bi quan kết hợp 13,44%. Patch `notes/round1_official_patch.json`.
- **Intake time không áp cho Tank** (luật Inbox official): đã thử sửa trong `supplyChain.ts` — khớp trial R2 kém đi (ROI 9,06 → 8,62%, game 9,17%; 3 test backtest R2 đỏ) vì trial R0 cũng giao Orange bằng Tank (neo R0 đổi theo). Ảnh hưởng phương án ±0,01. **Không sửa**; phương án giữ intake 3 để không hưởng lợi từ lỗi này. Xem lại khi có số official R1 (Squeeze Tank).
- **1 drum = 1 pallet** (Inbox): chưa sửa (ảnh hưởng +0,01, vướng ngưỡng backtest R1 cube kho NL 5,05 điểm).
- **KPI** (file official R1, tab `R1_*_kpi`): 69 KPI chung cho 4 phòng, mỗi phòng 3 KPI + ROI bắt buộc; KPI không ảnh hưởng điểm, chỉ để so với các đội và cảnh báo; đổi KPI hiện từ round sau. Đề xuất 12 KPI không trùng: file phương án mục 11.


## 42. Hiệu chỉnh theo kết quả thật Round 1 chính thức (10/12/2026)

Chi tiết + bảng số: `OFFICIAL_R1_ANALYSIS.md`. Dữ liệu: `data/official/TFC_Official_R1_KQ.xlsx` → `src/data/official/round1_results.json` (`scripts/build-data-official-r1.ts`, test `tests/official-r1-data.test.ts`). Backtest: `tests/backtest-official-r1.test.ts`.

- **Lệch lúc nộp:** model 18,44% vs game 22,53%. Model bi quan ở obsolete (6,5% vs 1,9%: purchase +62k, scrap +30k, production +16k), thưởng SL (−40k: SL khách 95,8% vs 96,4–99,1%) và plan adherence (90,3% vs 94,0%).
- **Sửa 1 — obsolete:** σ tuổi tồn × (chu kỳ mới ÷ chu kỳ R0)^`obsoleteSpreadIntervalExp` (0 → 0,35). Bằng chứng từng SKU nghiêng về 0,75 (RMSE official 0,94 điểm). 0,35 là mức cao nhất giữ được 2 ngưỡng trial R2 (obsolete KPI ±0,6 điểm, Payment terms ±10%). [ước lượng, chưa xác minh]
- **Sửa 2 — SL phần capacity:** dạng lũy thừa `mức thiếu × ((1 − adherence capacity mới) ÷ (1 − R0))^capacitySlopeB`, B 0,5 (dốc, dạng bão hòa mũ) → **1,1** (mũ), C = ½ B = 0,55. [ước lượng]
- **Sửa 3 — cấu trúc:** capacity chỉ tác động phần thiếu KHÔNG do nguyên liệu. Phần do NL = độ dốc R0 × `materialSlScale` × adherence capacity × (1 − availability) giữ nguyên. Lý do: official R1 SL tăng 0,40–0,55 điểm/điểm adherence; không tách thì trial R0 thêm 1 ca làm C-power tăng 1,3 (`tests/c2v1.test.ts` bắt được).
- **Sửa 4:** `overtimeDisruptionWeight` 1 → 1,25. Official muốn ≥ 2; trial R1 (tồn kho ±2%) chặn ở ~1,3. [ước lượng]
- **Sửa 5:** `fgProtectionSigmaScale` (mới) 1,1: σ bảo vệ SS thành phẩm × 1,1. Ảnh hưởng nhỏ. [ước lượng]
- **Chọn bộ hệ số:** quét 1.144 bộ trong bộ nhớ, tái hiện ngưỡng các test trial (ROI, OP, SL từng khách, phạt, tồn kho, obsolete KPI, Interest). 12 bộ khả thi với `customerShortageExp` giữ 1,4. Chọn bộ gần ROI official nhất. Không nới ngưỡng test trial nào.
- **Kết quả:** ROI official 22,15% (số NCC đoán) / 22,38% (số NCC thật) vs game 22,53%. Trial R1 5,41% (game 5,04%), trial R2 9,39% (9,17%). Baseline official / trial vẫn đúng sheet (−24,14% / −7,68%).
- **3 test sửa kỳ vọng** (`tests/sales.test.ts`, lý do ghi trong test): công thức cờ "ngoài vùng" thiếu điều kiện luật bảng CI; 2 test SS 3 → 3,5 giờ kiểm riêng kênh SS (`productRisk.shortRate`) vì kênh capacity / nguyên liệu nay đủ lớn để lấn 0,05–0,13 điểm.
- **Đã xác minh bằng official R1:** thưởng = ½ độ tăng CI bảng (0,496 / 0,500 / 0,498); Contract costs = 0; Payment terms / Interest được âm; phí vận chuyển NCC mới ±1,3%; changeover 9,9 vs 9,5 giờ/tuần.
- **Mâu thuẫn `reliabilityRaiseFactor`:** đã xử lý ở mục 43.
- **Giới hạn đã biết (có test chặn):**
  - SL theo khách: game SAVE 96,4% < Super 97,8% < Convi 99,1%; model ~98,2% cả 3, nên thưởng SAVE +41k, Convi −10k.
  - Obsolete KPI 4,0% vs 1,9%.
  - Adherence 91,1% vs 94,0%.
  - Stock +43k: cỡ đơn NL lớn hơn game (Orange 60.000 vs 51.164), giá trị TP/đơn vị cao hơn.
  - Overflow kho TP −11k.
  - Energy / Water chưa mô hình (gộp ≈ +3k).

## 43. `reliabilityRaiseFactor` 0 → 1 + giữ ngưỡng trial (11/12/2026)

- **Bằng chứng (official R1):** Bio Mango cùng NCC, nâng agreed reliability 96 → 98% → reliability thực tế 93,5 → 96,7% [game] (tăng 3,2 điểm cho 2 điểm cam kết, ≈ 1,6 lần). Trái với giả định cũ (mục 36: nâng cam kết không làm thực tế tăng).
- **Sửa:** `COEFFS.reliabilityRaiseFactor` 0 → **1**: nâng cam kết x điểm → thực tế tăng x điểm (trần 100%). Lấy 1, không lấy 1,6, vì mới có 1 điểm dữ liệu; Info Center nói NCC giữ cam kết hay không còn tùy free capacity / certification. Hạ cam kết vẫn × 2 (official: Tight 92 → 87%, model 81,8% vs game 80,6%). [ước lượng, chưa xác minh — kiểm lại bằng official R2]
- Ảnh hưởng: backtest official với số NCC đoán 22,15 → 22,16% (Bio Mango model 95,5% vs game 96,7%). Số NCC thật không đổi (22,38%). Test [M19] `tests/review-antigravity2.test.ts` sửa kỳ vọng theo hệ số mới (nâng → tăng = up × hệ số; hạ → vẫn giảm).
- **Giữ ngưỡng trial, không ưu tiên official** cho mũ obsolete theo interval (0,35) và trọng số overtime (1,25): official mới 1 điểm dữ liệu, lệch ROI còn 0,15–0,38 điểm; nâng tiếp = khớp đuổi 1 điểm và làm sai 2 round trial đã khớp. Hệ quả: model vẫn hơi bi quan ở obsolete / adherence với interval ngắn — biên an toàn khi lập phương án R2. Phân tích: `OFFICIAL_R1_ANALYSIS.md` mục 6.

## 44. Antigravity phản biện R1 (11/12/2026) — đã kiểm lại

Chi tiết: `OFFICIAL_R1_ANALYSIS.md` mục 9.6. Không đổi hệ số model.
- Shelf life đồng bộ 72% + SS TP thấp: +0,57 điểm trên model hiện tại. Bộ P1 28,08% (SL trượt 1,5 điểm: 26,55%).
- Thí nghiệm R2 đề xuất: shelf life 72/72/72% hoặc 74/72/72% (thay "chỉ Super 73%").
- SL model cao hơn game ở khách deadline 20.00 (5/5 lần, +0,76–2,61 điểm) [ước lượng, 9 điểm dữ liệu]: khử lệch từng khách trước khi áp quy tắc hứa SL.
- Sửa dữ liệu: `round1_results.json` bỏ 70 dòng KPI rác (bảng "toàn danh sách" dính liền tab R1_KPI). Sửa script hindsight chạy trên Windows.
- Đề xuất sửa model P0–P3 (SL theo khách, giá trị tồn TP, cỡ đơn Orange, overflow kho TP, Water/Energy, quality → rejection, mũ obsolete): 2 mục P0 đã làm (mục 45); P1–P3 chờ kết quả official R2.

## 45. Sửa 2 mục P0 của Antigravity (11/12/2026) — người dùng giao "làm tối ưu"

> **Đã thay một phần (24/12/2026):** hệ số giờ chốt đơn của khách ở vòng chính thức nay lấy theo mục 68.3 (bảng theo từng giờ, có số thật 6 vòng).

Kiểm trên **cả 3 round** (trial R1, trial R2, official R1; số NCC thật), không chỉ official.

**A. Giá vốn TP trong tồn kho** (`repriceStock`, `src/model/supplyChain.ts`; `src/model/simulate.ts`)
- Game định giá tồn TP theo giá vốn: R0 giá trị ÷ (tuần tồn × nhu cầu) = giá vốn/đv tab Sales (Orange 1L 0,272 vs 0,269) [game].
- Cũ: giá vốn/đv = R0 + Σ BOM × Δ giá vật tư. Bỏ qua chi phí sản xuất và hàng hủy → model cao hơn game: official +6…+15%/SKU, trial R1 +2…+7%, R2 +7…+10%.
- Mới: giá vốn/đv = vật tư (BOM × giá mới) + phần còn lại R0 (giá vốn R0 − vật tư R0) × (chi phí sản xuất/đv nhu cầu mới ÷ R0) × (1 − obsolete R0) ÷ (1 − obsolete mới). Ý nghĩa: chi phí hàng hủy dồn vào hàng tốt. Không thêm hệ số hiệu chỉnh nào. [ước lượng — công thức game chưa công bố]
- Kết quả (model ÷ game, từng SKU): official −3…+6%, trial R1 −1…+3%, trial R2 −2…+3%. Stock: official +10,8 → +5,6% (phần còn lại do cỡ đơn Orange 60.000 L, P1), trial R1 +2,0 → −0,3%, trial R2 +4,8 → +0,5%. Test siết lại: official 3–8%, trial ±1% / ±2%; thêm test giá vốn/đv từng SKU (±7% official, ±4% trial).
- Còn lại: Costs of scrap vẫn tính theo giá trị obsolete R0 (chưa định giá lại).

**B. SL khách theo order deadline** (`COEFFS.deadlineShortagePerHour` = 0,0015 mới; `customerShortageExp` 1,4 → 1,7; `src/model/sales.ts`)
- Bằng chứng: R0 cả 2 bộ dữ liệu, khách deadline muộn thiếu nhiều hơn (12.00 < 17.00 < 20.00). Khoảng chênh KHÔNG co khi SL tăng: official R1 SAVE 20.00 vẫn thấp hơn Convi 12.00 2,7 điểm, như R0. Model cũ co tỷ lệ cả phần này → 5/5 khách 20.00 bị đoán cao [game].
- Mới: thiếu khách = phần deadline (0,15 điểm SL × số giờ sau 12.00, cộng thẳng) + phần còn lại R0 × (thiếu SKU ÷ R0)^1,7. Ví dụ: 17.00 → 0,75 điểm; 20.00 → 1,2 điểm. Pieces / orders: cùng phần, nhân tỷ lệ thiếu R0 của khách. Đổi deadline giờ có tác động vào SL (trước đây chỉ có CI).
- Dò 2 hệ số trên 9 cặp khách × round. Bộ (1,7; 0,0015) tốt hơn bộ cũ (1,4; 0) ở cả 3 thước đo:
  - RMSE SL order lines: 0,95 → 0,70 điểm;
  - RMSE doanh thu khách: €16,3k → €12,3k;
  - |ΔROI| trung bình: 0,22 → 0,17 điểm (trial R1 / R2 / official: +0,36 / 0,00 / −0,14).
  Mũ suy thẳng từ bảng Analysis với phần deadline = 1,71 (test `backtest-r2` kiểm ±0,1).
- Official R1 (số NCC thật): SAVE model 98,1 → 97,7% (game 96,4%), Super 97,8 → 98,1% (game 97,8%), Convi 98,2 → 98,8% (game 99,1%); ROI 22,38 → 22,39%.
- **Chưa chắc** [ước lượng]:
  - Chưa tách được trade unit Pallet khỏi deadline 20.00.
  - LAND trial R2 đổi 17.00 → 20.00 nhưng SL game gần như không giảm, nên bằng chứng về việc ĐỔI deadline còn yếu.
  - F&G trial R2 model giờ thấp hơn game −0,9 điểm.
  - SAVE vẫn cao hơn game +1,3 điểm: khi hứa SL cho SAVE vẫn trừ thêm ~1 điểm.
- Cảnh báo chéo phòng "Order deadline" sửa lời: SL có mô hình (ước lượng), giờ kho TP vẫn CHƯA MÔ HÌNH.
- Test sửa kỳ vọng theo luật mới (không nới): `sales-contract` (deadline sớm hơn → SL + đúng phần deadline; muộn hơn → SL giảm), `backtest-r2` (suy mũ trừ phần deadline).

**Ảnh hưởng tới phương án** (official R1, model, ROI / trượt SL 1,5 điểm):

| Phương án | ROI / trượt SL 1,5 điểm |
|---|---|
| Đã nộp | 22,39 / 21,23 |
| P1 Antigravity | 28,08 → **28,24 / 26,91** |
| P1 hứa 97/97/96 | 28,47 / 26,97 |
| P4 (hứa 98% cả 3) | 28,20 → 28,02 / 23,81 (giờ kém P1, khớp cảnh báo Antigravity) |


## 46. Round 2 chính thức: đọc file R2, mở khóa máy, CI promotion (11/12/2026)

Nguồn: `data/official/TFC_Official_R2.xlsx` (49 tab, đội trích, chưa nộp round) → `scripts/build-data-official-r2.ts` → `src/data/official/round2.json`. Phân tích: `notes/R2_official_doc_file.md`. Đội: **Team 102** (người dùng xác nhận 11/12; tài liệu cũ ghi 48 là sai).

**Đã vào model / web**
- **Bộ R2 đang nhập** (`src/model/officialR2.ts`): đọc tab `R2_*_decisions`. Bằng đúng bộ đã nộp R1 (test kiểm từng ô) → ROI model 22,39% (= backtest R1, NCC thật). CI NCC = CI game R2 (= contract index R1). Nút "Nạp R2 đang nhập".
- **Mở khóa máy trộn + dây chuyền** (`LOCKS = {}`). Đổi máy = **0 €** theo Info Center R2 (*"no additional costs for switching bottling lines"*). Phí năm, operator, investment theo bảng máy [game].
- **Model vẫn 1 dây chuyền + 1 máy trộn cho cả 6 SKU** [giới hạn]. Game cho tối đa 3 + gán SKU; model chưa làm. Web ghi rõ ở ô chọn máy.
- **CI promotion và shelf life dưới mức R1**: thêm 27 điểm từ `R2_Sales_negotiate` vào bảng CI official. Bằng chứng gộp được: bảng R2 (gốc = hợp đồng R1) trùng bảng R1 sau khi quy về cùng gốc (≥ 90 điểm, lệch ≤ 0,0003); model tái tạo CI R2 đang có (Super 0,9318 vs game 0,9319). Promotion cộng dồn như các ô khác (game kiểm tổ hợp lệch 0,0000). **Không thêm SL < 85%.**
- Sales: promotion đổi được khi bảng có mức đó (`promotionCiDelta`). SL type và promotion horizon vẫn khóa (R2 Negotiate ghi "khóa").
- Cảnh báo mới: `r2-line`, `r2-mixer`, `r2-forecast`.

**So model với Production interval tool** [game tool vs mô hình, bộ R2, 4 ca, SMED + speed]
| Dây chuyền | Tool run / CO / tổng | Model run / CO |
|---|---|---|
| Swiss Fill 1 | 90,7 / 8,9 / 99,5 | 94,5 / 9,9 |
| Swiss Fill 2 | 81,0 / 8,9 / 89,8 | 84,4 / 9,9 |
| TopSpeed 1 | 75,6 / 12,7 / 88,4 | 79,0 / 13,2 |
| MultiFlex 1 | 189,0 / 4,9 / 193,9 | 192,8 / 6,6 |

Model chạy cao hơn tool ~4%: model cộng giờ start-up loss và sản xuất bù hàng hủy, tool không. Thứ tự các máy giống tool. **Không chỉnh hệ số cho khớp.** Breakdown theo tolerance (TopSpeed 1 = Narrow) vẫn là ước lượng `toleranceMult`.

**Chỉ cảnh báo / chưa mô hình** [ước lượng hoặc thiếu]
- **Forecasting**: model giả định forecast đổi theo nhu cầu. Game KHÔNG tự tăng forecast khi bật promotion → phải nhập % forecast. Cảnh báo `r2-forecast` gợi ý % gần nhất (bước 5%). Độ lớn tồn / thiếu khi forecast lệch: chưa có.
- **Nhu cầu promotion**: điểm giữa khoảng game (Light 0,5–1,0%, Middle 1,5–2,0%, Heavy 4,0–5,5%; Value for money và slowmover ×2). σ giữ CV R0 (game nói biến động tăng) → SL khi Heavy có thể lạc quan.
- **Category management, dual sourcing (€40.000/năm/NCC phụ), nhiều dây chuyền**: ĐÃ mô hình từ 12/12/2026 — xem mục 49. **Shortage rule**: hệ số hiệu chỉnh = 0 (mục 32).
- NCC đổi niêm yết R2: Laranja Grande (CI 1,026 → 0,982, quality Poor, Tank), Dose (CI 1,2192 → 1,1902, Poor, Tank) — đã đọc vào `round2.json`, chưa đổi thị trường NCC của model.

**Test sửa kỳ vọng (có bằng chứng, ghi trong test)**: `official-web` — máy trộn / dây chuyền không còn khóa (R2_Ops_decisions ghi "MỚI MỞ ở Round 2"); ô Sales khóa còn SL type + promotion horizon (R2_Sales_options: promotion "Mở"). Test mới: `official-r2-data` (19 test). Tổng 601 test.

**Số model các phương án R2** (ROI / SL trượt 1,5 điểm; chưa đổi SL hứa, shelf life):
| Phương án | ROI |
|---|---|
| Bộ R2 đang nhập | 22,39 / 21,23 |
| Swiss Fill 2, 4 ca | 22,89 / 21,74 |
| Swiss Fill 2, 3 ca | 24,71 / 23,60 |
| TopSpeed 1, 3 ca | 25,56 / 24,54 (breakdown ước lượng, rủi ro) |
| Promotion Heavy cả 3 | 24,31 / 23,09 (ước lượng; phải tăng forecast) |
| MultiFlex 1 đơn | −118 (không gánh nổi) |

## 47. Ô Forecast (Round 2, Sales > forecasting) — 11/12/2026

Người dùng chọn "Thêm ô Forecast". Code: `src/model/forecast.ts`, ô ở tab Sales, bảng ở tab "Round 2 mới" mục 3.

**Luật game [số game / chữ game]** (R2_Sales_forecasting, R2_SC_moi, R2_Sales_ket_luan_thu, R2_Sales_forecast_thu):
- Forecast = Weekly demand × (1 + %), bước 5%, thấp nhất −100%, đã thử tới +305% chưa chạm trần.
- Safety stock và lot size của SC tính theo **tuần forecast**. Production interval tool lấy Demand = forecast.
- Game **không** tự chỉnh forecast khi đổi promotion hay bỏ SKU (cat.mgmt).
- Bias dương → tồn thừa, hủy; bias âm → thiếu hàng.

**Mô hình [ước lượng]**
- Dữ liệu: `data.forecasting` (Weekly demand từng SKU, đọc từ tab R2_Sales_forecasting vào `src/data/official/round0.json`). Có → ô có tác dụng. Trial: không có → game tự forecast theo nhu cầu, ô không đổi số.
- r = forecast ÷ nhu cầu model; 0% = nhu cầu baseline model. Weekly demand game lệch nhu cầu R0 của model ≤ 0,25% (làm tròn trăm; test kiểm).
- TP: SS hiệu dụng = SS × r − (1 − r) × (interval + frozen R0) × `COEFFS.forecastBiasWindow` (= 1, chưa xác minh). Giả định kế hoạch "đưa tồn lên mức" theo forecast. Chặn dưới −½ interval.
- NL: forecast NL = Σ BOM × forecast SKU → SS và lot size NL × r_NL. Lot NL chặn dưới 0,1 tuần.
- Sản lượng vẫn theo nhu cầu thật (kế hoạch tự bù tồn) → giờ dây chuyền không đổi theo forecast. Tool game thì coi Demand = forecast (forecast +10% cả 6 SKU → run 90,7 → 99,8 giờ [game tool]).
- Bảng SC vẫn hiện ô quyết định (tuần forecast).
- Thay giả định cũ "forecast đổi đúng bằng nhu cầu" (mục 46): đổi promotion mà để forecast 0% giờ làm SS hiệu dụng mỏng đi.

**Số model** (bộ R2 đang nhập, ROI / thận trọng):

| Kịch bản | ROI |
|---|---|
| R2 đang nhập (0%) | 22,39 / 20,70 |
| Forecast −10% cả 6 SKU | 23,02 / 20,20 |
| Forecast −5% | 22,92 / 21,05 |
| Forecast +5% | 21,47 / 19,96 |
| Forecast +10% | 20,05 / 18,65 |
| Forecast +20% | 14,81 / 13,52 |
| Heavy cả 3 khách, forecast 0% | 25,13 / 23,17 |
| Heavy cả 3 khách, forecast +5% (gợi ý) | 24,42 / 22,68 |
| Middle cả 3 khách (gợi ý 0%) | 22,93 / 21,20 |

Đọc số: forecast thấp hơn nhu cầu ≈ giảm safety stock. Bộ R2 đang có SS TP dư (bài học R1) nên hạ forecast trông có lời. **Không dùng forecast để giảm tồn**: muốn bớt tồn thì giảm SS ở SC (rõ ràng, cả đội thấy). Giữ forecast ≈ nhu cầu (gợi ý % trên web).

**Chưa chắc**: cách game lập kế hoạch sản xuất và mua NL theo forecast (cửa sổ interval + frozen là giả định); nhu cầu R2 thật có thể khác Weekly demand (market forces chưa có). Kiểm khi có kết quả R2 (cột Bias tab SC).

**Đồng bộ**: `firestore.rules` thêm `forecastPct` (map 6 SKU, −1 … 3,05) → **người dùng phải Publish rules**. Rules test emulator 78/78 (thêm 7). Test: `tests/forecast.test.ts` (21); `official-r2-data` sửa lời 1 test cảnh báo (có ghi lý do trong test).

## 48. Niêm yết R2 Laranja Grande / Dose + giới hạn ô SC theo game (12/12/2026)

Người dùng: "oke làm đi" (2 mục nhỏ sau khi rà quyết định mới R2).

**1. Niêm yết R2 [số game]** (R2_Pur_market, cột "Khác Round 1?"): 2 NCC R0 mà đội đã bỏ ở R1 đổi điều khoản niêm yết.

| NCC | R0 | R2 niêm yết |
|---|---|---|
| Laranja Grande (Orange) | CI 1,026 · High · IBC | CI 0,982 · Poor · Tank |
| Dose (Vitamin C) | CI 1,2192 · Middle · Drum | CI 1,1902 · Poor · Tank |

- `build-data-official.ts` đọc các dòng này vào `purchasing.listingRound2`. Bỏ dòng NCC đang dùng (đó là hợp đồng R1 của đội).
- Kiểm khi build: CI niêm yết R2 = bảng CI R1 (gốc + Δ Poor + Δ Tank). Khớp tuyệt đối (0,982 / 1,1902).
- Web: chọn lại NCC này ở tab Purchasing → điều kiện mặc định = niêm yết R2 (`listingTerms`), dropdown ghi "niêm yết R2". Hợp đồng R0 và baseline không đổi (`defaultTerms` giữ R0).
- Số model (bộ R2, chỉ đổi 1 NCC): Laranja Grande 19,81%, Dose 20,99% (bộ đang nhập 22,39%). Chất lượng Poor làm hỏng dây chuyền và hàng lỗi tăng theo model [ước lượng].

**2. Giới hạn ô SC [chữ game]** (GHI_CHU_i_SC chú thích (i) + R2_SC_thu_o_nhap thử nhập):
- Production interval 1–25 ngày, số nguyên. Safety stock 0–8 tuần (NL và TP). Lot size 0–26 tuần. Frozen 1–6 tuần, số nguyên.
- Trước đây web cho interval 1–130, SS 0–26, lot 0,2–26, frozen 0–26 (giới hạn chống nhập nhầm, không phải luật game).
- Lot size 0: game lưu được; model chạy được (bộ R2, mọi NL lot 0 → ROI 22,13%). Lượng đặt thật bị trade unit làm tròn lên.
- Production interval tool của game không chặn trên 25, nhưng ô SC > product chặn → web theo ô SC.
- Game làm tròn SS và lot 1 số lẻ trên màn hình; web không làm tròn (ghi chú, không đổi số).
- `firestore.rules` validSc: frozen số nguyên 1–6 (trước 0–26) → **người dùng phải Publish rules lại**. Rules emulator 80 đạt, 0 lỗi (+4 test frozen). Rules không kiểm từng ô SS / lot / interval (web kiểm trước khi ghi).
- Test: `tests/r2-sc-limits-listing.test.ts` đọc thẳng file R2: khoảng (i) = SC_LIMITS, mọi dòng thử nhập (lưu được / bị chặn) = kiểm tra của web, bộ R2 và baseline R0 nằm trong khoảng.

## 49. Round 2: nhiều dây chuyền / máy trộn, category management, dual sourcing (12/12/2026)

Người dùng giao "hoàn thiện bộ quyết định R2 giống game, nhất quán, link với nhau". Luật đọc từ `data/official/TFC_Official_R2.xlsx`; độ lớn chưa có số game ghi **ước lượng**.

**Nhiều dây chuyền / máy trộn + gán SKU (Ops)** — `src/model/machines.ts`, `ops.ts`
- [game] Tối đa 3 dây chuyền, 3 máy trộn; mỗi SKU 1 dây chuyền + 1 máy trộn; ca / SMED / speed theo từng dây chuyền; PM và training chung; đổi máy không tốn phí.
- Model: mỗi dây chuyền tự tính run, changeover (chỉ khi > 1 SKU đang chạy), size changeover (chỉ khi có cả 1L và PET), breakdown, PM (1 hoặc 3 giờ / tuần **mỗi dây chuyền**), unused, overtime, thuê ngoài, capacity adherence. SKU chạy một mình không có start-up loss. Máy trộn: cleaning chỉ khi > 1 SKU.
- Chi phí: phí năm, lương ca (người/ca × ca × €40.000 × ½), tăng ca, thuê ngoài, SMED / speed theo số dây chuyền có tùy chọn, training theo tổng người/ca, investment = Σ máy. Máy để không vẫn trả phí năm và lương ca.
- 1 dây chuyền: số tổng = đúng dây chuyền đó (ROI bộ R2 giữ 22,39%). Nhiều dây chuyền: số hiển thị neo theo cùng tỷ lệ neo của tổng (ước lượng).
- Kiểm với tool game (R2_Ops_day_chuyen_thu, chia 1L / PET): run model / tool 0,98–1,08, size changeover = 0, changeover lệch ≤ 0,5 giờ (`tests/multi-machine.test.ts`).
- Chưa mô hình: nhân sự / kho khi chạy song song (giờ nhập kho TP theo tổng), breakdown tương tác giữa dây chuyền.

**Category management (Sales)** — `src/model/sales.ts`
- [game] 15 ô mở (Convi × 3 SKU 1L khóa). Game KHÔNG tự giảm forecast. NL không còn SKU nào dùng → hợp đồng NCC vẫn còn tới khi Terminate.
- Model: bỏ ô → nhu cầu khách × SKU = 0 (qua hệ số nhu cầu trung tâm) → sản lượng, giờ dây chuyền, NL, tồn, doanh thu. SL hứa / shelf life chỉ tính khách còn mua. Số dòng đơn khách × phần SKU còn bán (**ước lượng**). Bỏ hẳn SKU: không sản xuất, không tồn, không changeover.
- Kiểm: bỏ hẳn từng SKU, Δ giờ run model vs tool game trong max(1 giờ, 15%) (`tests/catmgmt.test.ts`); gợi ý % forecast = cột "% forecast phải tự giảm" của đội cả 15 dòng.
- Chưa mô hình: contract index khách khi bỏ SKU (game chưa đo).

**Dual sourcing (Purchasing)** — `purchasing.ts` (`secondarySupplier`), `supplyChain.ts` (`componentRisk.dual`)
- [game, R2_Pur_moi] Orange, Mango, Vitamin C; tối đa 1 NCC phụ / NL; €40.000 / năm mỗi NCC phụ; NCC phụ chỉ nhận đơn khi NL sắp hết, mỗi đơn = 1 tuần nhu cầu kế hoạch. Đọc vào `round0.json` official (`purchasing.dualSourcing`) bằng `build-data-official.ts`.
- **Ước lượng** (`COEFFS.dualSourcingCoverage` = 1, chưa hiệu chỉnh — chưa round nào đội dùng):
  - thiếu hàng có NCC phụ = tính lại với lead time = min(NCC chính, NCC phụ) (+ intake) và độ trễ NCC chính chặn ở lead time NCC phụ; mức giảm × reliability NCC phụ × hệ số. NCC phụ chậm hơn / bằng NCC chính → gần như không giảm.
  - số đơn NCC phụ / round = số chuyến giao × P(chu kỳ có nguy cơ hết = 1 − Φ(z)) × reliability NCC phụ; phần lượng = số đơn ÷ 26 (mỗi đơn 1 tuần), mua theo giá × CI NCC phụ; vận chuyển NCC phụ theo bảng giá của nó; tổng lượng mua không đổi. *(Sửa 12/12, mục 50: phí vận chuyển NCC chính × (1 − phần NCC phụ); cỡ đơn phụ theo forecast.)*
  - đơn NCC phụ cộng vào số chuyến → Inbound order lines / orders; phải trả NCC phụ theo payment term của nó.
  - NCC phụ dùng điều kiện niêm yết (`listingTerms`), không đàm phán trên web.
- Phí = số NCC phụ × €40.000 × ½ = dòng Indirect mới "Dual sourcing — phí NCC phụ" (trả cả khi không đặt đơn). Nhóm P&L game xếp: chưa biết.
- Chưa mô hình: tồn tăng do đơn phụ về. *(Giờ nhận hàng kho NL của đơn phụ: đã thêm 12/12, mục 50.)*
- Kết quả model (bộ R2 đang nhập, SS Vitamin C 4,4 tuần): Vitamin C + Caro → availability gần như không đổi, ROI 22,39% → 21,84% (≈ phí). SS Vitamin C 0,5 tuần: 21,71% → 21,24% với Caro (availability 87,1% → 91,3%). Kết luận model: với SS NL hiện tại, dual sourcing không đáng.

**Đồng bộ**: `limits.ts` + `firestore.rules` thêm `ops.extraLines` (≤ 2, ca 1–5 số nguyên), `extraMixers` (≤ 2), `skuLine` / `skuMixer` (chỉ 6 SKU), `sales.catMgmtOff` (≤ 18), `purchasing.secondary` (chỉ Orange / Mango / Vitamin C). Bản cũ không có trường mới vẫn hợp lệ. `scripts/test-rules.mjs`: 94 đạt / 0 lỗi (emulator). Người dùng phải **Publish rules mới**.

## 50. Phản biện Antigravity Round 2 (12/12/2026) — kiểm từng mục, sửa cái đúng

Nguồn: báo cáo `r2_kiem_tra.md` (18 lỗi + 3 nghi ngờ) và `fuzz_loi.json` (seed 20261212, 500 bộ, 277 bộ ra NaN/Infinity). Kết luận từng mục + số trước/sau: `notes/phan_bien_antigravity_r2.md`.

**Changeover / SMED (#1) — model KHÔNG đổi theo tool**
- Tool production interval của game được tái tạo đúng 158/158 dòng (`src/model/productionTool.ts`, `tests/production-tool.test.ts`): chạy = lít ÷ (tốc độ × 1,1 nếu speed); formula = Σ(5/P) × giờ formula; size = 2 × 5 ÷ max(P nhỏ nhất 1L, P nhỏ nhất PET) × giờ size; SMED ÷ 1,3. Tab Round 2 hiện bảng "số tool" cạnh model.
- Tool ≠ kết quả thật. Đo tỷ lệ thật ÷ công thức qua 5 round đã nộp: trial R0/R1/R2 model lệch nhau < 2%, tool > 10%; chính thức R0/R1 cả ba cùng lệch (model 17%, SMED ÷1,3 14,5%, tool 13,3%; R0 chính thức quá tải, thuê ngoài 4,7 giờ / tuần). → giữ model (SMED × 0,7, neo R0). **Chưa chắc** cho dây chuyền khác Swiss Fill; hỏi người dùng nếu muốn đổi sang ÷ 1,3.

**Bảng CI game R2 (#2) — `build-data-official.ts`**
- Đọc thêm khối R2_Pur_negotiate: +49 điểm (177 điểm khớp điều khoản R1; 21 tổ hợp có tiền tố `R2: `). Dòng 100% reliability chỉ dùng khi đúng 100% (`ciLookup.ts`). Tight 100%: CI 3,0202 (bảng), trước là ước lượng 0,9804.
- Sales: đọc dòng SL thấp (75%, 80%: `serviceLevelLow`, +33 điểm). Super SL 80%: CI 0,3318 (bảng), trước 0,9442 (ước lượng).

**Trần phạt Sales — áp cho cả nhánh dự phòng**
- Luật game đã xác minh (`COEFFS.salesPenaltyMaxCiDrop` = 0,30): phạt ≤ contracted × min(1, 0,30 / CI). Trước đây trần chỉ áp ở nhánh bảng; nhánh dự phòng (ngoại suy theo R0) không có trần → phạt có thể vượt luật game. Nay `penalty = max(trần, ngoại suy)`.
- CI ước lượng âm (hạ nhiều bậc) → kẹp 0 (badge ước lượng), không còn contracted âm.
- Ảnh hưởng (bộ R2 đang nhập): 1 ca −91,63% → −19,57%; SS TP 0,5 tuần −37,25% → −2,64%; Orange SS 0,5 −87,78% → −15,36%. Bộ R2 gốc không đổi (22,39%).

**Dual sourcing (#6, #13)**
- Phí vận chuyển NCC chính × (1 − phần NCC phụ) (trước tính trùng, vd Orange SS 0,5 + Laranja thừa €16.529).
- Đơn NCC phụ cộng vào dòng đơn / pallet nhận ở kho NL (giờ công, inspection, tank).
- Cỡ đơn phụ = 1 tuần nhu cầu KẾ HOẠCH = 1/26 × tỷ lệ forecast (luật R2_Pur_moi). Phần NCC phụ ≤ 90%.
- NCC phụ không có đơn (bỏ hết SKU dùng NL đó) vẫn hiện trong bảng + cảnh báo "trả phí mà không dùng".

**Số biên → NaN / Infinity (#3, #4, #7 + fuzz)**
- NL không còn SKU dùng: không đặt hàng, không tồn ma, stockWeeks = 0.
- Raw material costs / doanh thu = 0 khi doanh thu = 0. Utilization kho khi 0 chỗ = 0.
- `tests/fuzz-invariants.test.ts`: 500 bộ ngẫu nhiên trong khoảng nhập của game → mọi số hữu hạn, CI ≥ 0, contracted ≥ 0, phạt không vượt trần (cho lệch 1e-5 × contracted vì neo SAVE 1,0000005 do làm tròn sheet), CI NCC > 0.

**Khoảng nhập theo game (#14)** — `limits.ts` + `firestore.rules`
- [game R2_Ops_o_nhap_thu] pallet 0–10.000; FTE 0–50 số nguyên; intake 1–20 ngày (game nhận 16 và 20, chặn ở khoảng 21–31; chưa biết chính xác).
- [game R2_Pur_options] payment term NCC 1–8 tuần, số nguyên.
- CI game: Purchasing 0,5–4 (game đo tới 3,2735), Sales 0–2 (game đo thấp tới 0,123).

**CI game ghim + đổi điều khoản (nghi ngờ "CI 100%")**
- Bộ R2 ghim ô "CI game hiển thị" của Purchasing = CI hợp đồng R2 (bằng đúng bảng game cho điều khoản đó). Đổi điều khoản mà giữ ô cũ → model vẫn dùng CI cũ (vd Pack 100%: 22,35% thay vì 15,38% khi xóa ô).
- Không tự xóa ô (có thể là số game thật vừa Calculate). Model so ô với bảng game cho điều khoản hiện tại; lệch > 0,005 → cảnh báo ngay dưới ô và trong bảng cảnh báo (`ciGameVsTable`).

**Hiển thị (#8–#12, #15–#17)**: giờ trống = 168 × số dây chuyền; quá tải khi bất kỳ dây chuyền nào quá tải; start-up loss từng dây chuyền định giá lại; dropdown forecast −100…+305%; đổi máy chính dọn máy phụ trùng; dòng doanh thu cảnh báo cat. mgmt; trace thấy key bị xóa; các câu cũ ("thưởng chưa tính", "order deadline chưa mô hình", "365.589" trial…) đã sửa theo model hiện tại.

**Rules (#18)**: kiểm kiểu phần tử `extraMixers`, giá trị `skuLine` / `skuMixer` / `secondary` (≠ NCC chính), `catMgmtOff` chỉ nhận 36 ô "Khách|SKU". Emulator 110 đạt / 0 lỗi. Người dùng phải **Publish rules mới**.

**Chưa mô hình / chưa xác minh** (3 nghi ngờ của Antigravity + phát hiện thêm):
- Phí Outbound order lines / orders giữ R0 khi bỏ SKU (chưa có round thật bỏ SKU).
- TopSpeed 1 "Tolerances: Narrow" × rejection bao bì: model chỉ nhìn hạng quality.
- Run ở P = 1 ngày: model cộng giờ start-up vào run, tool thì không; chưa có round thật để kiểm.
- Game cho mua máy thứ 2 cùng loại ("TopSpeed 2"…): chưa có thông số → web chưa có.

## 51. Phản biện Codex Round 2 (12/12/2026) — kiểm từng mục, sửa cái đúng

Codex (ChatGPT) đọc repo, chạy model, ghi `01_boi_canh.md`, `02_model.md`, `03_chinh_thuc_R2.md`. Kết luận từng mục:

**Đã sửa**
- 3 KPI ra NaN khi bỏ hết 15 ô cat. mgmt (doanh thu = 0): Raw material costs / doanh thu, Stock components / products (tuần) → chặn mẫu 0 (`kpi.ts`). `tests/fuzz-invariants.test.ts`: mọi KPI hữu hạn trên 500 bộ fuzz + ca bỏ hết 15 ô.
- Máy trộn quá tải (> 100% giờ chạy được) mà SL / plan adherence không giảm → thêm cảnh báo ĐỎ `mixer-over-*` (`warnings.ts`). KHÔNG bịa độ lớn tác động lên SL (chưa có round thật quá tải máy trộn). Trọng tài `eval.ts` in cảnh báo đỏ → vòng tối ưu loại phương án đó. Bộ R2 đang nhập không có cảnh báo này (test).
- Drum mỗi chỗ pallet: official R0_Inbox "Each IBC or drum requires one pallet location" [game] → bộ official dùng 1 (`drumsPerPalletOf`, `assumptions.ts`). Trial giữ 4 (hiệu chỉnh backtest trial R1, file trial không có câu này). Bộ R2 đang nhập không dùng Drum: ROI 22,39% giữ nguyên (OP 813.233 → 813.483, Cube NL 80,63%). Kịch bản C Plus Plus giao Drum: 22,25% [model].
- Trọng tài `eval.ts`: nhãn Δ ghi "gốc R2 đang nhập" khi `OFFICIAL_R2=1`; dòng "Rủi ro SL" khi hứa > SL model (vd SAVE hứa 98% → phạt €30.510 [model], ROI chính 24,78% nhưng ROBUST 20,92% < gốc 21,06%); khách bỏ hết SKU hiện "không bán" thay vì SL 98,54% ảo.
- Luật chống lợi ảo (`notes/prompts_toi_uu_R2.md`): thêm Water theo giờ rửa, intake với Tank, không hạ chất lượng nước ép, SL hứa < 80%, máy trộn quá tải.

**Đúng nhưng cố ý không sửa (ghi rủi ro)**
- Water / Energy giữ số R0 (`finance.ts`). Official R1 [game]: Water 18.147 → 33.689 (×1,86) khi giờ rửa máy trộn ×1,84 — bằng chứng mạnh Water theo giờ rửa. Nhưng Energy R1 lại GIẢM 218.537 → 199.884 (−18.653) không giải thích được. Sửa riêng Water = trừ ~€15,5k (≈ −0,43 điểm ROI) một phía trong khi Energy đang tính dư ~€18,7k → lệch tổng còn tệ hơn. Giữ R0 cả hai (lệch ròng R1 ≈ +€3k). Rủi ro: phương án tăng số lần rửa có thêm Water mà model không tính → luật chống lợi ảo.
- Intake không áp cho NL giao bằng Tank: luật game có áp; đã biết (mục 39, dòng "Intake time không áp cho Tank"); sửa làm đỏ backtest trial R2, ảnh hưởng ±0,01 điểm → giữ, cấm khai thác trong luật chống lợi ảo.
- SL hứa 75–80%: CI dùng bảng `serviceLevelLow`, đường thưởng / phạt không dùng mức thấp. Cố ý: đưa vào thì thưởng vượt cả doanh thu hợp đồng (vô lý); CI ở mức hứa này đã sụp nên không tạo lợi ảo. Luật chống lợi ảo: không xếp hạng phương án hứa < 80%.
- Bỏ hết SKU 1 khách: tồn TP / obsolete tăng mạnh (forecast không tự giảm, luật R2_Sales_catmgmt) — đúng luật game, giữ.
- Cỡ đơn Orange Tank (model 60.000 L vs game 51.164 L) và overflow kho TP thiếu ~€11k: lệch đã biết, chưa đủ dữ liệu để hiệu chỉnh.

## 52. Tối ưu Round 2 chính thức — Claude Code vòng 1 (12–13/12/2026): luật chống lợi ảo trong script, mục tiêu chịu biến động, phép thử rủi ro

Chạy `notes/prompts_toi_uu_R2.md` (Prompt A). **Model, dữ liệu, test KHÔNG đổi**; chỉ thêm script trong `scripts/` (`optimize-r2.ts`, `sensitivity-r2.ts`, `interact-r2.ts`, `variants-r2.ts`, `plans-r2.ts`). Kết quả: `review/claude/r2_phuong_an.md` + `.json` (3 phương án), `review/claude/r2_bien_the.json` (bộ tham khảo + biến thể). Mọi số dưới đây là [model].

**Luật chống lợi ảo cài trong `optimize-r2.ts`** (ngoài danh sách trong prompt):
- Hợp đồng NCC là hàm của (NCC, ô game): CI ghim, reliability / rejection thực tế suy lại từ hợp đồng R1 đúng như `eval.ts apply()`. Bản đầu lấy theo trạng thái trước → (a) đổi NCC rồi quay về làm mất reliability thực tế R1 (Pack dùng 0,87 cam kết thay vì 0,806 thực tế → lợi ảo); (b) hạ rồi nâng lại agreed reliability làm thực tế thấp hơn R1 (chỉ bi quan). Đã sửa cả hai; patch chỉ ghi ô game.
- Intake: model cộng intake vào lead time mọi NL kể cả Tank (mục 39) → GIẢM intake khi còn NL giao Tank = lợi ảo → loại.
- Water: trừ thêm (một phía) Water R0 × giờ rửa máy trộn tăng so với gốc R2 ÷ giờ rửa R0 (R1 [game]: Water ×1,86 khi giờ rửa ×1,84). Energy không trừ (R1 [game] giảm ngược chiều); `plans-r2.ts` vẫn thử trừ một phía nếu giờ chạy tăng.
- Loại khi: tuổi tồn > shelf life khách, mẻ trộn dưới tối thiểu, máy trộn / dây chuyền quá tải, availability NL < 95%, hạ quality NL, hạ agreed reliability > 5 điểm, agreed reliability 100%, CI ngoài bảng (estimate), cờ không cho phép theo hồ sơ (AN TOÀN cấm cả SL SKU giảm > 0,5 điểm).
- Forecast = % gợi ý của model (≈ nhu cầu sau promotion, bước 5%); không khai thác forecast lệch nhu cầu (SS hiệu dụng ước lượng, mục 47).

**Mục tiêu tối ưu.** Xếp hạng theo ROBUST (prompt). Nhưng luật game "promotion ↑ → biến động nhu cầu ↑" (CLAUDE.md mục 2) model CHƯA tính (giữ CV R0), và nhu cầu R2 có thể biến động hơn R1. Bộ tối đa ROBUST hứa SL sát, SS TP mỏng: σ nhu cầu ×1,25 → ROBUST 31,29% → 23,53% (có promotion), 29,56% → 17,89% (không tăng promotion). Vì vậy cả 3 phương án tối ưu theo `obj=hedgeAll` = TB ROBUST của 3 tình huống, MỌI bộ như nhau (bình thường; σ ×1,25; nhu cầu promotion ở biên thấp khoảng luật game), SL hứa chọn chung cho 3 tình huống; khác nhau ở hồ sơ đòn bẩy (safe / bal / all). Kết quả: AN TOÀN 26,64% (σ ×1,25: 23,77%), CÂN BẰNG 30,29% (26,69%), TẤN CÔNG 30,96% (27,15%) — TẤN CÔNG chỉ thấp hơn trần ROBUST 0,33 điểm. **Phép thử σ phải giữ mốc R0 cố định**: SL SKU model = SL R0 − (rủi ro phương án − rủi ro bộ R0) trên cùng dữ liệu; nhân σ trong dữ liệu làm tăng cả rủi ro bộ R0 → bộ SS dày "được" SL cao hơn khi σ tăng (sai chiều; bản đầu 12/12 dính, các lượt hedge / hedge4 lúc đó bỏ). Bản đúng (`sigmaSc`): chỉ tăng thiếu hàng TP của phương án, mốc giữ nguyên; khi σ ×1 khớp model đến 2e-16 (`checkSigmaReplica`). Thử thêm mục tiêu chỉ phạt σ cho bộ TĂNG promotion (`obj=hedge`): thắng là bộ không tăng promotion ROBUST 29,56%, nhưng σ ×1,25 rơi còn 17,89% → không chọn.

**Phép thử rủi ro (`plans-r2.ts`, bản sao dữ liệu, không đổi model)**: promotion biên thấp / cao; σ nhu cầu ×1,1 / ×1,25 / ×1,5 + đường cong σ ×1…×1,5 (điểm hòa giữa các bộ); SAVE giao thấp hơn model 1,7 điểm (bài học R1); kho TP tràn như game R1 (giãn dao động pallet theo ngày ×2,03 để overflow của bộ R1 khớp game thay vì model 2.456); Energy theo giờ chạy; NCC mới giao thấp hơn cam kết 10 điểm.

**Cảnh báo đỏ `sc-sl` của trọng tài** ở CÂN BẰNG / TẤN CÔNG ("SL TP giảm ở n SKU → penalty tăng") giải thích bằng số: CÂN BẰNG: penalty −113.776 = do hứa SL cao hơn −168.853 (đổi lại Contracted sales +337.705 vì CI khách tăng) + do SL SKU đổi (giữ hứa 92%) +55.077; TẤN CÔNG: penalty −121.040 = do hứa SL cao hơn −160.187 (đổi lại Contracted sales +320.373 vì CI khách tăng) + do SL SKU đổi (giữ hứa 92%) +39.147. Web (gốc R0) không có cảnh báo đỏ.

**Không sửa model (chỉ ghi)**: 14 chỗ yếu ở `review/claude/r2_phuong_an.md` mục 7 (intake Tank, σ theo promotion, nhu cầu promotion điểm giữa, Energy / Water, deadline → SL, reliability ×2, TopSpeed × bao bì, overflow kho TP, obsolete, cỡ đơn Orange Tank, nhiều dây chuyền, cat. mgmt, SL hứa, σ tăng chung bị mốc R0 triệt tiêu).

## 53. Round 2 chính thức — phản biện chéo (vòng 2) và CHỐT (vòng 3), 13/12/2026

Chạy Prompt C + D trong `notes/prompts_toi_uu_R2.md`. **Model, dữ liệu, test KHÔNG đổi.** Script mới: `scripts/cross-r2.ts` (chấm chéo mọi bộ, cùng phép thử), `swap-r2.ts` (đổi từng ô 2 chiều + GHÉP tham lam), `chot-r2.ts` (số kỳ vọng chi tiết + 12 KPI + CI hòa vốn). `optimize-r2.ts` thêm tùy chọn `lockInspect`, `maxP`, `maxOut`, `adjR1`. Kết quả: `review/claude/r2_phan_bien.md`, `notes/round2_official_phuong_an.md`, `notes/round2_official_patch.json` (#0 CHỐT, #1 DỰ PHÒNG). Mọi số dưới đây là [model].

**"ROI hiệu chỉnh R1" (`r1Adj` trong `optimize-r2.ts`) [ước lượng]:** neo 4 dòng mà model lệch game R1 với cùng quyết định.
- Tràn kho TP: giãn dao động pallet theo ngày ×2,03 (R1: game €13.871, model €2.456).
- Water: R1 [game] × (giờ rửa phương án ÷ giờ rửa bộ R1). Model giữ số R0 €18.147; R1 [game] €33.689.
- Energy: R1 [game] + 1,058 € / giờ chạy / tuần × Δ giờ chạy. Model giữ số R0 €218.537; R1 [game] €199.884.
- Scrap: theo tỉ lệ game / model R1 (€12.619 / €29.153).
- Bộ R1 → 22,62% (game 22,53%; web 22,39%).
- Chỉ dùng trong script để xếp hạng và báo cáo. Web vẫn hiện số model.

**Luật chống lợi ảo thêm ở vòng này:**
- Khóa kiểm NL (`lockInspect`): model không nối tắt kiểm với hàng lỗi → tắt kiểm Mango / Vitamin C (+0,01 mỗi NL) là lợi ảo.
- Interval ≤ 15 ngày (frozen 3 tuần; model chưa mô hình frozen).
- Thuê ngoài dây chuyền ≤ 0,34 giờ/tuần (= bộ R1; game R1 chỉ 0,1 giờ).
- Hạ agreed reliability tối đa 5 điểm so với hợp đồng đang có / niêm yết NCC mới.

**Mục tiêu:** hedge = TB ROBUST hiệu chỉnh R1 ở 3 tình huống (bình thường, σ ×1,25, promotion biên thấp).

**CHỐT** (`notes/round2_official_patch.json` #0):
- Swiss Fill 1 → Swiss Fill 2 (4 ca, SMED, speed).
- Promotion Super None / Convi Heavy / SAVE Heavy, forecast +5% cả 6 SKU.
- SL hứa 96 / 97 / 96, shelf life 72%, trade unit Pallet.
- Hạ cam kết NCC lần 2: Tight 82, Transparant 88, Squeeze 83, C Plus Plus 85.
- Interval 3 / 14 / 6 / 6 / 15 / 10 (thứ tự game); SS / lot theo bảng; kho NL 400, kho TP 1425.
- Kết quả: ROI web **31,24%** (đã kiểm trên web), thận trọng 29,18%, ROBUST 29,74%, hiệu chỉnh R1 31,57% / 30,07%, hedge 28,26%.

**Hạ cam kết NCC lần 2 là ngoại suy** (luật ×2 chỉ có bằng chứng cho lần hạ đầu):
- R1 [game] lần hạ đầu tương ứng ×1,3–×2,7, trung bình ×1,9. Mốc "không hạ" = niêm yết − 1,3 (Bio Mango).
- Hạ còn lợi tới ×2,8 (ROBUST) so với DỰ PHÒNG giữ cam kết R1 (29,33%). ×2,8 ↔ KPI Delivery reliability suppliers 71,2% (×3: 70,2%).
- **CI 4 mức hạ đã đo trong game R2** (tab `R2_Pur_negotiate`): 0.9342 / 0.9648 / 0.9171 / 0.7060 [game] = đúng số model dùng.
- CI 3 khách cộng dồn từ `R2_Sales_negotiate` (cộng dồn lệch 0.0000): Super 1.0492 (model 1.0491, vì gốc model là CI R1 0.9318, game R2 0.9319), Convi 1.0432, SAVE 0.9933.

**Shelf life 72% + Orange PET 6 ngày:** chọn bằng tìm cục bộ ở 2 giả định obsolete. Mũ 0,35 hiện tại và mũ 0,75 (khớp từng SKU R1 hơn, mục 42). Tốt hơn bản 71% / 7 ngày ở cả hai. Không lấy bộ tối ưu riêng cho mũ 0,75: +0,82 ROI nếu mũ 0,75 đúng, nhưng −1,79 ROBUST nếu model đúng.

**Không lấy** (số ở `notes/round2_official_phuong_an.md` mục 7):
- TopSpeed 1: tolerance Narrow ×1,25 là ước lượng; hỏng ×2 → −1,04 ROBUST.
- Đổi order deadline: deadline → SL là ước lượng; không tác dụng → −1,33.
- 3 ca: ROI +1,09 nhưng ROBUST −0,88; σ ×1,25 → 17,22%.
- NCC mới AA Packs (hạ 8–9 điểm so với niêm yết).
- Dual sourcing.

**Tool Production interval [công thức tool game]:** Swiss Fill 2, interval CHỐT → 95,8 giờ/tuần (forecast +5%) / 91,8 (forecast 0%).

**Model lệch game R1 có bằng chứng — CHƯA sửa, chờ CEO** (ảnh hưởng ROI CHỐT nếu theo game):

| Chỗ lệch | Ảnh hưởng ROI CHỐT |
|---|---|
| Tràn kho TP | −0,32 |
| Water | −0,58 |
| Energy | +0,63 |
| Scrap | +0,60 |
| Obsolete (mũ 0,75) | +2,00 |
| Tồn NL (3,37 so với 4,00 tuần) | ~+0,29 |

## 54. Kiểm 6 chỗ model lệch game R1 — chỉ sửa chỗ có bằng chứng nhiều round (13/12/2026, tối)

Người dùng: "thấy thật sự hợp lý thì mới sửa … model phải sát thực tế nhất". Tiêu chí sửa: (1) cùng chiều lệch ở ≥ 2 round độc lập (trial R0–R2, official R0–R1), (2) có cơ chế rõ, ít hoặc không có hệ số tự chọn, (3) không làm hỏng ngưỡng test nào của các round khác, (4) baseline vẫn đúng số sheet.

| Chỗ | Số game theo round | Quyết định |
|---|---|---|
| **Water** | Water ÷ số lô sản xuất (tab 2 ÷ tab 7 "batches"): trial R0 343,3 · R1 343,3 · R2 342,6 · official R0 349,0 · R1 344,1 € | **SỬA**: Water = R0 × (Σ lô/round mới ÷ R0). Không hệ số hiệu chỉnh. Model: trial R1 26.779 (game 26.777), R2 28.087 (28.060), official R1 35.160 (33.689 — lệch vì số lô model 100,8 vs game 97,9) |
| **Energy** | ΔEnergy ÷ Energy R0 ÷ Δ giờ run model: trial R2 0,00424; official R1 0,00484 (2 game khác nhau). Số ca không giải thích được (official R1 3 → 4 ca, doanh thu +47%, Energy −8,5%) | **SỬA** [ước lượng]: Energy = R0 × (1 + 0,0045 × Δ giờ run/tuần) (`COEFFS.energyPerRunHourShare`). Model: trial R1 150.646 (150.178), R2 145.457 (145.777), official R1 201.198 (199.884). Chưa biết Energy/giờ có theo loại dây chuyền không (chưa round nào đổi dây chuyền) |
| Overflow kho TP | model − game: trial R1 +2,6k, trial R2 −4,3k, official R1 −11,4k | KHÔNG sửa: lệch ngược chiều giữa các round; hệ số giãn 2,03 chỉ từ 1 điểm official R1 sẽ làm trial R1 tệ hơn |
| Costs of scrap | trial R1 khớp (37,3k vs 37,2k), trial R2 khớp (24,7k vs 24,2k), official R1 model 2,3× game | KHÔNG sửa: gắn với obsolete (dưới) |
| Obsolete | trial R2 KPI 4,33 vs 4,18% (khớp); official R1 4,0 vs 1,9% | KHÔNG sửa: mũ 0,35 (mục 42) đã là mức cao nhất giữ ngưỡng trial; tăng nữa phá trial |
| Tồn NL | official R1 4,00 vs 3,37 tuần; trial R2 +9,2k; trial R1 tổng Stock khớp ±0,4% | KHÔNG sửa: nguyên nhân (cỡ đơn NL theo trade unit) chưa chốt được luật, tác động ROI ~0,3 điểm |

- **Test:** `tests/water-energy.test.ts` (bằng chứng đọc từ file; baseline = tab 2; ±5% Water, ±1% Energy ở 3 round). 3 test cũ ghi giả định "Energy / Water giữ R0" đổi theo (lý do ghi trong test): `backtest-r2` (giới hạn "Energy model > game" → ±1%), `finance-m4` (danh sách dòng giữ R0 bỏ Energy, Water), `multi-machine` (ROI bộ gốc R2 22,39 → 22,40%).
- **Ảnh hưởng ROI:** official R1 22,39 → 22,40% (game 22,53%), trial R1 5,40 → 5,41% (5,04%), trial R2 9,17 → 9,28% (9,17%). Dòng nào cũng sát hơn; ROI tổng gần như không đổi vì hai dòng bù nhau.
- **Script tối ưu:** `r1Adj` (optimize-r2) bỏ phần Water / Energy (đã vào model), chỉ còn tràn kho TP + scrap; bỏ phần trừ Water một phía khi không dùng adjR1. Bộ gốc R2 hiệu chỉnh 22,54% (game R1 22,53%).

## 55. Phản biện ChatGPT cho CHỐT R2 — hệ số giao kém riêng từng NCC (13/12/2026, khuya)

- Model dùng một hệ số chung `COEFFS.reliabilityCutFactor` = 2 (hạ cam kết 1 điểm → giao thật giảm 2 điểm). Ở lần hạ đầu (R1) [game]: Tight ×2,0, Transparant ×1,5, Squeeze ×2,7, C Plus Plus ×1,3. **Không đổi hệ số trong model** (lần hạ 2 chưa có dữ liệu); chỉ dùng hệ số riêng làm phép thử ngoài (`scripts/gpt-check-r2.ts`, kịch bản trong mục 10 của `notes/round2_official_phuong_an.md`).
- Với hệ số riêng, Squeeze 83 → 85 kém 0,05 điểm ROBUST nếu lần hạ 2 giống lần 1, hơn 0,37–1,17 nếu tệ hơn → CHỐT đổi Squeeze 85 (CI 0.9311, có trong bảng Negotiate R2). ROI web 31,20 → 30,98% [model].
- C-power PET 10–11 ngày cần 2 mẻ trộn ở mức tối thiểu 8.000 L của Fruitmix MQ trong model (sản lượng gồm promotion + sản xuất bù) → không tiết kiệm cleaning như ChatGPT tính tay; 9 ngày vừa 1 mẻ nhưng vẫn kém 0,11.
- Swiss Fill 2 tốn điện / giờ cao hơn 12% (ChatGPT nêu, chưa có số game) chỉ làm mất ≈ 0,29 điểm ROI.
- Chưa kiểm được: 2 khách cùng đỉnh promotion một tuần; luật chia hàng khi nhiều khách cùng thiếu.

## 56. Hiệu chỉnh theo official R2 (18/12/2026): luật Other và dòng Raw materials inspection — đã viết, đang TẮT chờ CEO duyệt

**Quy tắc phiên này** (người dùng, prompt C):
- Mỗi hệ số chỉ đổi khi có bằng chứng số từ ≥ 2 round, hoặc từ số game công bố.
- Sau mỗi thay đổi: backtest trial R0/R1/R2 + official R0/R1/R2 (`scripts/backtest-all.ts`).
- Đổi nào làm round cũ lệch hơn → không giữ, báo CEO.
- Không nới ngưỡng, không sửa test cho xanh.

Vì vậy cả 5 sửa ở mục 56–59 nằm sau **công tắc** trong `COEFFS` (`CALIBRATION_SWITCHES_1812`), mặc định **0 = tắt**:
- Model và mọi test cũ y như trước. Backtest 6 round khi tắt: khác bản gốc 0 dòng.
- Bật thử, không sửa code: `BACKTEST_ON=all npx tsx scripts/backtest-all.ts`, hoặc liệt kê id cách nhau bằng dấu phẩy.

| Công tắc | Bật làm đỏ test cũ nào (đã chạy toàn bộ vitest, bật từng cái) | ROI bộ R2 đang nhập khi bật (đang khóa 22,39%) |
|---|---|---|
| `otherContractedRule` | `finance-m4` (Other trong danh sách "giữ R0", người dùng chốt 25/11); `dual-sourcing`, `multi-machine`, `official-r2-data` (khóa ROI bộ R2 đang nhập) | 22,30% |
| `rmInspectionCostLine` | `multi-machine` (khóa 0,2240 ±0,00005) | 22,36% |
| `energyLitersRule` | `water-energy` (2 test khóa cách theo giờ run), `multi-machine` | 22,36% |
| `deadlineOfficialRule` | `backtest-official-r1` (ROI ±0,5 → lệch 0,80; ±0,6 với NCC ước lượng → lệch 1,10); `dual-sourcing`, `multi-machine`, `official-r2-data` | 21,73% |
| `promoMidpointRuleOfficial` | `forecast` (Heavy official: gợi ý forecast +5% cả 6 SKU → Mango 1L +10% vì slowmover) | 22,39% (bộ này chưa đổi mức promotion) |
| cả 5 | tất cả các test trên (9 test ở 7 file) | 21,56% |

Ngoài ra test chốt "mọi công tắc = 0" (`tests/rules-r2-official.test.ts`) cố ý đỏ khi bật. CEO duyệt bật thì sửa đúng test đó.

| Luật | Bằng chứng [game] | Bật thì | Vì sao đang tắt |
|---|---|---|---|
| **Other = €67.750 + 3% × Contracted sales revenue** (`otherContractedRule`, hệ số `otherContractedShare`) | 6 round (trial R0–R2, official R0–R2): hằng số giống nhau ±€0,5 | Other lệch: official R2 €21.914 → €2.169 (phần còn lại do contracted model lệch), R1 €3.590 → €2, trial R2 €1.120 → €0 | Test khóa quyết định 25/11 "Other giữ R0" (lúc đó chưa biết công thức). ROI official R1 22,40 → 22,30% (game 22,53): R1 đang khớp nhờ lỗi bù (mục 60) |
| **Raw materials inspection = 2 giờ × €42 × dòng nhận hàng** của NL bật kiểm (`rmInspectionCostLine`) | official R1 €1.362 (Mango 8,3 + Vitamin C 7,9 dòng), R2 €5.403 (Pack 9,2 + PET 39,1 + Mango 7,9 + Vitamin C 8,1): lệch €1,2 / €1,8 = làm tròn số dòng | Dòng lệch R1 €1.362 → €40, R2 €5.403 → €875 (model ít dòng nhận PET hơn game: 27,6 vs 39,1 dòng/round) | Test khóa ROI bộ R2 đang nhập tới 4 chữ số. ROI official R1 22,40 → 22,36% |

Giờ kiểm vẫn nằm trong giờ công kho NL như trước (luật Info Center "+2 giờ/dòng đơn"):
- Game R2: 69 giờ/tuần.
- Model: 67,6 giờ/tuần, đã gồm 4,1 giờ kiểm. Phần kiểm theo số dòng game: 64,3 × 2 ÷ 26 = 4,9 giờ/tuần.
- Chưa biết 69 giờ của game có gồm giờ kiểm không → chưa đổi.

Test: `tests/rules-r2-official.test.ts` (luật đọc thẳng file, 6 round), `tests/calibration-switches-r1.test.ts`.

## 57. Energy theo lít đóng chai (€0,030/L) — đã viết, đang TẮT chờ CEO duyệt

- **Bằng chứng [game]:** Energy ÷ (giờ run/tuần × tốc độ L/giờ × (1 + 10% nếu increase speed) × 26) bằng:
  - trial R0–R2 (Swiss Fill 2): €0,02991 / 0,02996 / 0,02995;
  - official R0–R2: €0,02999 / 0,03006 / 0,03004.
  - Tổng: 6 round, 3 dây chuyền, có và không increase speed.
- **Cách cũ** (`energyPerRunHourShare`, 13/12) được fit đúng trên trial R2 + official R1, rồi **sai ngoài mẫu ở official R2**:
  - Đổi sang TopSpeed 1 (nhanh hơn) → giờ run giảm nhưng số lít tăng → Energy game tăng, model lại báo giảm.
  - Lệch **€26.583** (−0,72 điểm ROI).
  - Cách cũ còn cho "increase speed" một khoản tiết kiệm điện không có thật.
- **Bật luật lít** (`energyLitersRule`):
  - Khá lên: official R2 €26.583 → €450; trial R1 €468 → €191.
  - Tệ đi: official R1 €1.314 → €2.697; trial R2 €320 → €1.051.
  - Lý do tệ đi: số lít model lệch game +1,6% (official R1, vì obsolete model cao → sản xuất bù) và −0,6% (trial R2). Luật đúng; chỗ sai là sản lượng.
- **Bật làm đỏ:** `tests/water-energy.test.ts` (official R1 ±1% → 1,35%; "thêm ca: chỉ đổi theo giờ run"), `tests/multi-machine.test.ts`.
- Theo luật người dùng ("round cũ lệch hơn → không giữ") → **tắt, báo CEO**.
- Khuyến nghị: bật. Cách cũ đã bị R2 bác bỏ ngoài mẫu, và 2 round nó "tốt hơn" chính là 2 round nó được fit.

## 58. SL khách theo order deadline — hệ số riêng vòng chính thức: đã viết, đang TẮT chờ CEO duyệt

- **Bằng chứng [game]** (bảng khách × sản phẩm, so CÙNG SKU, SL order lines, official R0 / R1 / R2):
  - SAVE (20.00) thấp hơn Convi (12.00) **2,07 / 2,13 / 2,67 điểm**.
  - SAVE thấp hơn Super (17.00) **1,50 / 1,52 / 1,83 điểm**.
  - Khoảng chênh **không co** khi mức thiếu của khách giảm từ 11–14% (R0) xuống 1–4% (R1).
- **Model hiện tại** (0,0015/giờ → 20.00 = 1,2 điểm):
  - Đoán SAVE cao **+1,29 (R1) / +2,31 (R2)**, Super cao +0,33 / +0,82.
  - Đây là nguồn chính của khoản phạt SAVE: game R2 **−€53.581**, model đoán thưởng +€28.098.
- **Fit trên official R1** (SAVE + Super; Convi 12.00 không đổi):
  - Bình phương nhỏ nhất ≈ 0,003.
  - Chọn `deadlineShortagePerHourOfficial` = **0,0028** = mức cao nhất mà không khách R1 nào lệch hơn trước.
  - R1: SAVE +1,29 → +0,34, Super +0,33 → −0,26; thưởng / phạt SAVE R1 lệch €29,0k → €6,8k.
- **Kiểm ngoài mẫu R2:**
  - Chỉ bật công tắc này: SAVE +2,31 → +1,39, Super +0,82 → +0,26.
  - Bật cả 5: SAVE +1,24, Super +0,13.
- **Quét hệ số** (RMSE SL khách, điểm):

  | Hệ số | 0,0015 | 0,002 | 0,0025 | 0,0028 | 0,003 | 0,0035 |
  |---|---|---|---|---|---|---|
  | official R1 | 0,79 | 0,57 | 0,38 | 0,31 | 0,30 | 0,39 |
  | official R2 | 1,43 | 1,20 | 0,97 | 0,84 | 0,75 | 0,55 |

- **Trial R2 cho cùng độ lớn:**
  - Dom đổi 12.00 → 20.00: Dom − F&G từ +1,5 (R1) xuống −0,7 (R2) = −2,2 điểm.
  - Model: 0,0028 × 8 giờ = 2,24 điểm.
- **Thử một hệ số chung cho cả trial: KHÔNG dùng.**
  - 0,002 làm RMSE SL khách của cả 4 round giảm.
  - Nhưng trial R2 lệch thêm: F&G 0,43 → 0,63, LAND 0,43 → 0,70 điểm; penalty F&G €17,7k → €30,8k; ROI trial R2 lệch 0,10 → 0,44 điểm.
- **Giá phải trả khi bật** (`deadlineOfficialRule`):
  - ROI official R1 model 22,40 → 21,73% (game 22,53). Vượt ngưỡng ±0,5 của `tests/backtest-official-r1.test.ts` (và ±0,6 khi dùng NCC ước lượng: lệch 1,10).
  - Lý do: R1 đang khớp nhờ 2 lỗi bù nhau. Thưởng SAVE model cao +€29k bù chi phí obsolete / scrap / thời vụ model cao ≈ +€38k (mục 60).
  - Không nới ngưỡng → **tắt, chờ CEO duyệt**.
- **Chưa tách được deadline khỏi cỡ dòng đơn** [game]: SAVE 39–43 pallet/dòng đơn, Super 11, Convi 7–8. Nếu R3 đổi deadline SAVE, model (khi bật) báo +0,28 điểm SL mỗi giờ sớm hơn — coi là ước lượng.

## 59. Bán thêm khi đổi mức promotion (vòng chính thức) — đã viết, đang TẮT chờ CEO duyệt

- **Luật sheet** (tab 6, số game công bố): None 0% · Light 0,5–1% · Middle 1,5–2% · Heavy 4–5,5%; khách VfM ×2; cặp slowmover ×2.
- **Bằng chứng [game] official R2** (Light → Heavy, Convi + SAVE đều là khách VfM):
  - Convi bán thêm 9,5 / 9,8 / 10,3%; SAVE 9,7 / 10,3 / 10,3 / 10,5 / 11,0 / 10,4%.
  - Cả 9 cặp nằm trong 8–11% (= Heavy × 2), TB 10,2%.
  - Cách neo cũ (% R0 × 4,75 ÷ 0,75) cho 7,0–8,9% → thấp hơn game ở cả 9 cặp.
  - Giả thuyết "giữ vị trí trong khoảng" cho 8,3–9,2% → bác bỏ.
- **Sửa** (`promoMidpointRuleOfficial`):
  - Đổi mức → bán thêm = điểm giữa mức mới × 2 (VfM) × 2 (slowmover).
  - Slowmover = % R0 vượt trần mức R0 × VfM, ví dụ Super Mango 1L 1,1% > 1%.
  - Chỉ áp cho vòng chính thức: trial luôn Middle, chưa đổi mức lần nào. Official R0 / R1 không đổi mức → backtest round cũ y nguyên.
- **Bật thì khá lên** (official R2):
  - Contracted Convi lệch €22,8k → €1,1k; SAVE €48,6k → €10,4k.
  - Purchase value €15,3k → €1,8k.
  - Other (khi bật cả luật 3%) €2,2k → €0,4k.
- **Bật thì tệ đi:**
  - ROI R2 model 31,80 → 32,88% (game 29,38). Model vốn lạc quan ở R2 (phạt SAVE, overflow TP, giờ kho TP); thêm đúng phần doanh thu nên lạc quan hơn.
  - Tải tăng làm adherence, overflow TP, bottling flex lệch thêm chút.
- `tests/forecast.test.ts` khóa cách neo → **tắt, chờ CEO duyệt**.
- **CV nhu cầu tuần khi Heavy — chỉ dùng làm phép thử, KHÔNG đưa vào model:**
  - R2 ÷ R1 = 1,04–1,54 theo SKU, TB 1,27.
  - R1 ÷ R0 = 0,94–1,10, TB 1,01 (cùng mức Light; CV R0 lấy từ cột CV của sheet).
  - Mới có 1 round Heavy nên chỉ dùng như phép thử: σ × 1,25 (đã có trong `scripts/optimize-r2.ts`, chế độ hedge) khi xét Heavy.

## 60. Đã thử, KHÔNG giữ (18/12/2026) + chỗ model còn lệch có hệ thống

| Thử | Bằng chứng | Kết quả backtest | Quyết định |
|---|---|---|---|
| Mũ obsolete theo interval riêng official 0,35 → **0,75** (đo khi đã bật Other, Energy lít, inspection) | Obsolete KPI official R1 4,00 vs 1,90%; R2 5,42 vs 3,73% (model cao cả 2 round); scrap model 2,3× / 1,5× game | Khá lên: obsolete R1 → 1,98% (khớp); scrap R1 lệch €16,5k → €3,2k. Tệ đi: obsolete R2 → 2,40% (quá thấp); Energy (∝ lít đóng chai) R1 +1,35% → −1,36%, R2 −0,2% → −4,1%; Purchase value R2 lệch €15k → €58k; ROI R1 lệch 0,30 → 1,24, R2 1,07 → 3,40 điểm | **Không giữ.** Obsolete game thấp mà sản lượng game vẫn cao → model thiếu một nguồn sản lượng khác. Nghi: tồn TP đầu round do game random, phải xây lại tới mức SS. Số tồn theo ngày chỉ có dạng "tuần nhu cầu" nên chưa chốt được |
| Trọng số overtime trong plan adherence riêng official 1,25 → **2** (đo chồng lên thử obsolete) | Adherence model official R1 91,1 vs game 94,0%; R2 89,4 vs 94,3% | Adherence R1 91,2 → 92,6, R2 89,7 → 91,7 (sát hơn). Nhưng SL khách (vốn đã cao) tăng thêm; ROI lệch thêm R1 +0,33, R2 +0,52 điểm | **Không giữ** |
| Deadline chung 0,0015 → 0,002 (cả trial) | mục 58 | trial R2 F&G, LAND lệch thêm | **Không giữ.** Dùng hệ số riêng official (mục 58) |

**Lệch có hệ thống còn lại ở official** (cùng chiều R1 + R2, model bật cả 5 công tắc, số NCC thật, model − game, R1 / R2):

| Dòng | official R1 | official R2 |
|---|---|---|
| Stock (Investment) | +€22,4k | +€14,2k |
| Costs of scrap | +€16,5k | +€11,2k |
| Overflow kho TP (model thấp khoảng ×5) | −€11,4k | −€15,9k |
| Inbound flex | −€6,0k | −€6,0k |
| Bottling flex + outsourcing | +€10,2k | +€4,6k |
| Plan adherence | −2,9 điểm | −5,0 điểm |

- Chưa sửa: cơ chế chưa rõ, và sửa riêng một dòng làm dòng khác lệch (như mũ obsolete ở trên).
- Ưu tiên kiểm khi có R3:
  1. Tồn TP đầu / cuối round → sản lượng.
  2. Dao động tồn TP theo ngày → overflow.
  3. Nguồn giờ kho NL.

## 61. Gộp SL SKU → SL khách theo DÒNG ĐƠN, không theo đơn vị bán — đã viết, đang TẮT chờ CEO duyệt (19/12/2026)

ChatGPT nêu (gói phân tích R2 của Team 102), Claude kiểm lại bằng số game 6 round. Công tắc `COEFFS.customerSlLineWeights` (src/model/assumptions.ts, `CALIBRATION_SWITCHES_1912`); test: `tests/customer-sl-lines.test.ts`.

**Lỗi là gì.**
- SL theo order lines của một khách = số dòng đơn giao đủ ÷ tổng số dòng đơn của khách đó.
- Mỗi SKU có số dòng đơn/tuần gần như bằng nhau, dù lượng bán chênh rất xa:
  - trial R0: 3 / 2 / 3 / 4 / 3 / 3 dòng; lượng bán chênh 10,4 lần;
  - official R0: 3 / 2 / 3 / 6 / 3 / 4 dòng; lượng bán chênh 15,1 lần.
- Model trước 19/12 lại gộp SL các SKU theo đơn vị bán. Kết quả:
  - SKU bán chạy (thường SL cao) bị đếm quá nặng;
  - SKU bán chậm (SL thấp, hủy nhiều) bị đếm quá nhẹ.

**Vì sao trước đây không thấy.**
1. Gộp theo đơn vị là cách tự nhiên cho SL pieces: SL pieces đúng là tính theo đơn vị. Model lấy luôn cách đó cho order lines.
2. Trial R1 (11/12) cho thấy SL khách cải thiện nhanh hơn trung bình SKU. Khi đó ta thêm mũ 1,7 (`customerShortageExp`) thay vì hỏi lại trọng số. Mũ 1,7 được dò trên trial R1, R2 (bảng Analysis), nên trên trial nhìn vẫn ổn.
3. Official R1 SAVE lệch 1,3 điểm. Ta (18/12) quy cho order deadline 20.00 và dò hệ số deadline riêng vòng chính thức 0,0028. Nhưng official R0 → R1 → R2 không đổi deadline lần nào. Hệ số 0,0028 thực ra được dò trên chính lỗi gộp, tức là **phần bù**.
4. Ở tầng tổng, ROI official R1 khớp nhờ sai số bù nhau: thưởng SAVE model cao hơn game €29k, bù chi phí model cao (mục 60).

**Bằng chứng (chỉ số game, không qua model).**

| Phép kiểm | Gộp theo đơn vị (cũ) | Gộp theo dòng đơn |
|---|---|---|
| SL cặp khách × SKU → SL khách (4 round có số cặp, 12 khách × round), lệch TB | 1,09 điểm | 0,51 điểm (đều) / **0,17** (dòng ước bằng IPF) |
| Dự báo SL order lines khách từ SL SKU THẬT, neo R0 (12 khách × round ngoài R0), RMSE | 1,22 điểm (official 1,47; SAVE R1 +1,59, R2 +2,37) | **0,27** (trial 0,36; official 0,14; SAVE −0,17 / +0,20) |
| Pieces (gộp đơn vị đúng định nghĩa), RMSE | mũ 1,7: 1,15 | cộng thẳng: 0,40 (0,35 nếu bỏ phần deadline) |
| Orders, RMSE | cộng thẳng theo mức thiếu dòng: 3,84 | (1 − orders) tỷ lệ (1 − order lines) của khách: **0,17** |

Ghi chú về các phép kiểm:
- Dòng đơn từng cặp ước bằng IPF: khớp tổng dòng R0 của game theo khách và theo SKU. Game không cho số dòng từng cặp.
- Vòng chính thức dùng hệ số deadline trial 0,0015 và không dò tham số nào trên official.
- Hệ số deadline (chỉ trial R2 có đổi deadline: LAND 17→20, Dom 12→20), RMSE theo k:

| k | 0 | 0,001 | 0,0015 | 0,002 | 0,0028 |
|---|---|---|---|---|---|
| RMSE (điểm) | 0,53 | 0,33 | 0,27 | 0,26 | 0,34 |

  Giữ 0,0015 (đã có từ 11/12), vẫn là **ước lượng** vì chỉ có 1 round đổi deadline.
- Cùng một SKU, SAVE (20.00) vẫn thấp hơn Convi (12.00) 2,0–2,8 điểm ở cả 3 round (`tests/rules-r2-official.test.ts`), tức là có phần chênh riêng theo khách. Cách cộng thẳng giữ nguyên phần này từ R0 vì deadline không đổi. Phần chênh này không tách được độ lớn theo từng giờ: Super (17.00) chỉ cao hơn Convi khoảng 0,75 điểm cho 5 giờ, trong khi SAVE − Super ≈ 1,65 điểm cho 3 giờ. Nó còn lẫn trade unit và các khác biệt khác của khách.

**Công thức khi bật** (`src/model/sales.ts`):
- **Order lines:** SL khách = SL R0 − (mức thiếu SKU gộp theo dòng mới − R0) − (phần deadline mới − R0). Không có mũ.
- **Pieces:** cộng thẳng, gộp theo đơn vị. Phần deadline co theo tỷ lệ thiếu pieces ÷ order lines R0 của khách, như cách cũ.
- **Orders:** 1 − orders = (1 − orders R0) × (1 − order lines mới) ÷ (1 − order lines R0).
- **Hai hệ số không dùng nữa:**
  - mũ `customerShortageExp` 1,7;
  - deadline official 0,0028: `deadlineOfficialOn()` trả false khi bật, kể cả khi bật `deadlineOfficialRule`.
- Baseline R0 không đổi: test so đúng SL từng khách và ROI = sheet.

**Backtest cả chuỗi** (`BACKTEST_ON=customerSlLineWeights npx tsx scripts/backtest-all.ts`; số NCC thật; SL order lines model / game):

| | Tắt | Bật | Game |
|---|---|---|---|
| ROI trial R1 | 5,41 | 5,38 | 5,04 |
| ROI trial R2 | 9,28 | **9,58** | 9,17 |
| ROI official R1 | 22,40 | **20,95** | 22,53 |
| ROI official R2 | 31,80 | **28,70** | 29,38 |
| SL SAVE official R1 / R2 | 97,69 / 97,31 | **95,80 / 94,81** | 96,40 / 95,00 |
| SL Convi official R1 / R2 | 98,78 / 98,07 | **97,59 / 96,47** | 99,10 / 98,40 |
| Thưởng/phạt SAVE official R2 | +€28,1k | −€63,4k | −€53,6k |
| Σ \|lệch\| thưởng/phạt 12 khách × round | €162k | **€97k** | — |

- RMSE SL order lines 12 khách × round, cả chuỗi: tắt 0,94 = bật 0,94 điểm. Lỗi chuyển từ SAVE sang Convi.
- **Vì sao Convi tệ đi: lỗi tầng SKU, trước bị che.** Convi chỉ mua 3 SKU PET. SL order lines PET của model thấp hơn game ở cả 2 round chính thức:

| SKU | official R1 model / game | official R2 model / game |
|---|---|---|
| Orange PET | 96,8 / 98,6 | 95,9 / 98,9 |
| C-power PET | 96,3 / 98,0 | 94,6 / 95,6 |
| Mango PET | 97,5 / 98,9 | 96,4 / 97,2 |

  - Nguyên nhân nghi ngờ: R0 các SKU PET có SL 88–90% mà "mức thiếu lý thuyết theo SS" của model rất nhỏ (Orange PET 0,9%). Toàn bộ phần thiếu bị quy cho capacity dây chuyền, rồi co theo một mũ chung cho 6 SKU (`capacitySlopeB`).
  - Game R0 → R1 PET lên 98–99%, nhanh hơn 1L.
  - Chưa sửa: cần dạng mới cho phần thiếu theo SKU, chưa có bằng chứng chọn dạng.

**Quyết định lúc đầu: TẮT** (19/12 sáng). **Sau đó CEO giao Claude chọn → BẬT (mục 62).**
- Luật người dùng: "đổi nào làm round cũ lệch hơn → không giữ, báo mình". Bật thì ROI official R1 lệch 0,13 → 1,58 điểm và trial R2 0,11 → 0,41.
- Bật cũng làm đỏ 10 test khóa số cũ (chạy thử trong bản sao repo):
  - ROI official R1 ±0,5 / ±0,6 (`backtest-official-r1`) và giới hạn đã biết SAVE / Convi trong file đó;
  - ROI bộ R2 đang nhập 22,39% → 20,95% (`dual-sourcing`, `multi-machine`, `official-r2-data`);
  - thưởng ½ official 4 ca (`sales-table-rule`);
  - 3 test so "bật 5 công tắc 18/12" (`rules-r2-official`, `calibration-switches-r1`), vì công tắc deadline không còn tác dụng khi bật cái này.

**Rủi ro cho các round sau.** Phần cách gộp là đúng (số game). Hai hệ số bù của cách cũ sẽ dự báo sai khi:
- tỷ lệ thiếu giữa SKU bán chạy và bán chậm đổi (vd hết Vitamin C chỉ làm thiếu SKU C-power bán chậm);
- cat.mgmt bỏ / thêm SKU;
- đổi order deadline. Hệ số 0,0028 sẽ trừ gần gấp đôi;
- SL gần 100%, khi mũ 1,7 phóng đại.

Model cũ báo SL SAVE cao hơn thật 1,3–2,4 điểm. Hứa SL SAVE theo model cũ dễ bị phạt (R2: model báo thưởng +€28k, game phạt −€54k).

**Đề xuất cho CEO:**
- (a) Bật công tắc này và chấp nhận ROI official R1 lệch 1,6 điểm. Con số này là lỗi bù nhau lộ ra, không phải lỗi mới.
- (b) Hoặc giữ tắt, nhưng khi quyết SL hứa cho khách mua đủ 6 SKU (SAVE, Super) thì xem số "bật".
- Bước sửa tiếp theo: SL SKU PET ở vòng chính thức. Sửa xong thì Convi hết lệch và có thể bật mà không đổi test cũ nhiều.

## 62. Chốt 19/12/2026: BẬT 5 sửa có bằng chứng (CEO giao Claude chọn)

**Bối cảnh.** CEO: "tập trung từ R2 có những cái gì biết rồi để R3 tốt hơn, m thấy như nào hợp lí nhất thì làm". Claude quyết như sau.

**Bật (value 1):**
- `otherContractedRule`;
- `energyLitersRule`;
- `rmInspectionCostLine`;
- `promoMidpointRuleOfficial`;
- `customerSlLineWeights`.

**Tắt:** `deadlineOfficialRule`. Hệ số 0,0028 là phần bù cho lỗi gộp SL (mục 61), và khi bật cách gộp mới thì hệ số này cũng không có tác dụng.

**Lý do.**
- Mỗi sửa là luật đọc thẳng từ số game nhiều round, hoặc luật sheet; không phải hệ số dò cho khớp.
- Với R3, cơ chế đúng quan trọng hơn khớp ROI round cũ. ROI official R1 trước đây khớp là nhờ lỗi bù nhau.

**Backtest** (ROI model / game, %, số NCC thật):

| Cấu hình | official R1 (game 22,53) | official R2 (game 29,38) |
|---|---|---|
| Cũ | 22,40 | 31,80 |
| Mới | 20,77 | 28,02 |

- Trial R1 / R2: 5,40 / 9,57 (game 5,04 / 9,17; cũ 5,41 / 9,28).
- Model mới **thấp hơn** game khoảng 1,4–1,8 điểm, cùng chiều ở cả 2 round chính thức.
- Nguyên nhân chính:
  - SL SKU PET model thấp → phạt / thưởng Convi lệch €15k / €27k;
  - SAVE phạt nặng hơn game €22k ở R2;
  - scrap và vốn tồn model cao.
- Overflow kho TP model thấp kéo ngược chiều.
- Bảng đọc số model R3: `notes/R3_bai_hoc_tu_R2.md` mục 0.

**Test đổi theo (17).** Không xóa test nào, không nới ngưỡng nào của cách cũ:
- **Ngưỡng ROI official R1 ±0,5 / ±0,6** (`backtest-official-r1`): giữ nguyên, áp cho cách cũ (mọi công tắc = 0). Thêm test ghi giá phải trả của mặc định mới: thấp hơn game 1,2–2,3 điểm.
- **Giới hạn đã biết SAVE / Convi:** giữ cho cách cũ; thêm test cho cách mới (SAVE < 1 điểm; Convi thấp > 1 điểm).
- **ROI bộ R2 đang nhập 22,39% → 20,77%:** `dual-sourcing`, `multi-machine`, `official-r2-data`.
- **Test công thức cũ chạy với công tắc tương ứng = 0** (code vẫn giữ đường cũ):
  - `water-energy`: Energy theo giờ run;
  - `forecast`: gợi ý +5% cách cũ; thêm test gợi ý theo luật sheet.
- `finance-m4`: Other không còn là dòng "giữ R0".
- `sales-table-rule`: 4 ca, SAVE chỉ còn 90,09% vs hứa 90% → thưởng ½ bảng nhỏ hơn thưởng phẳng. Đúng luật; kiểm "lớn hơn thưởng phẳng" chỉ khi vượt hứa ≥ 1 điểm.
- **Guard công tắc** (`rules-r2-official`, `customer-sl-lines`): đổi sang giá trị chốt.
- **Phép đo "gói 5 công tắc 18/12"** (`rules-r2-official`, `calibration-switches-r1`): giữ công tắc 19/12 = 0 khi đo, đúng như lúc thiết kế.

**Quay lại cách cũ:** đặt các công tắc về 0 trong `src/model/assumptions.ts`. Mọi test cách cũ vẫn có.

## 63. Hiệu chỉnh 22/12/2026: bốn lỗi còn lại sau khi có số Round 2

> **Bổ sung (24/12/2026):** nghi vấn "model nhạy quá ít với đệm thành phẩm" cuối mục này đã xác nhận và sửa ở mục 68.

CEO: "sửa tiếp nốt phần còn lại". Bốn hệ số dưới đây nằm trong `COEFFS`; giá trị cũ giữ ở `BEFORE_2212` (`src/model/assumptions.ts`).

| Hệ số | Cũ → mới | Lỗi | Bằng chứng |
|---|---|---|---|
| `fgBatchDispersionExp` | 1 → 0,5 | Tồn kho TP theo ngày quá phẳng khi lô nhỏ đi, nên báo tràn kho quá thấp | Tồn trung bình đúng (1.236 so với 1.229; 1.238 so với 1.259 pallet), nhưng độ lệch chuẩn ngày model 159 / 142, game 261 / 312 (official R1 / R2) |
| `obsoleteSpreadIntervalExp` | 0,35 → 0,5 | Hàng hủy đoán quá cao khi rút production interval | RMSE theo SKU (điểm %): trial R1 0,45 → 0,45; trial R2 1,46 → 1,36; official R1 1,94 → 1,22; official R2 1,96 → 1,11 |
| `rmStockLateShortfall` | 0 → 0,4 (mới) | NCC giao trễ thì tồn trung bình hụt, model không trừ | 20 điểm (5 NL × 4 round). Khớp nhất ở 0,75 (sai số 0,58 → 0,29 tuần), nhưng 0,75 làm tràn kho NL trial R1 và Stock official R2 xấu đi, nên chỉ lấy 0,4 |
| `changeoverDisruptionWeight` | 1 → 0,75 (mới) | Giờ đổi hàng phá kế hoạch nặng như máy hỏng | Official R1 → R2: đổi hàng 9,5 → 14,9 giờ mà adherence 94,0 → 94,3%. RMSE adherence ở 1 / 0,75 / 0,5 = 2,15 / 1,36 / 0,79; mức 0,5 làm SL khách cao hơn thật |

**Backtest** (số NCC thật, model − game):

| Round | ROI trước → sau (điểm) | Tổng độ lệch tuyệt đối các dòng tiền |
|---|---|---|
| Trial R1 | +0,36 → +0,27 | €21,8k → €21,3k |
| Trial R2 | +0,40 → **+0,72 (xấu hơn)** | €56,9k → €49,9k |
| Official R1 | −1,76 → −1,16 | €121,2k → €74,4k |
| Official R2 | −1,36 → +0,66 | €153,1k → €117,3k |
| Cộng | | €353,1k → €262,9k (−26%) |

**Cái giá, nói thẳng:**
- ROI trial R2 lệch hơn 0,32 điểm. Tổng lệch từng dòng của round đó vẫn giảm.
- Dòng Payment terms trial R2 lệch 11,4%, vượt ngưỡng test cũ 10%.
- 13 test khóa số cũ bị đỏ khi đổi mặc định. Không nới ngưỡng: các test đó giữ nguyên ngưỡng và chạy với `BEFORE_2212` (`tests/truoc2212.ts`); mặc định mới có test riêng `tests/hieu-chinh-2212.test.ts`.

- Bước nhảy ROI R1 → R2 lệch hơn: game +6,85 điểm, model trước +7,25, sau +8,67. Trước đây hai round lệch cùng chiều nên phần chênh triệt tiêu. Mới có một bước nhảy chính thức, chưa kết luận được; khi quyết R3 phải chạy cả hai bản.

**Đã thử, không giữ:** mũ dao động cho giờ công kho; trọng số bảo trì 0,75; `rmStockLateShortfall` 0,75; trọng số changeover 0,5 và 0,25.

**Còn lệch** (official R1 / R2):
- Mua nguyên liệu −€1,4k / −€19,9k.
- Thưởng Convi −€12,4k / −€15,1k. SL Convi −1,2 / −1,5 điểm.
- Thời vụ xuất +€8,3k / −€10,3k: ngược chiều, chưa rõ cơ chế.
- Thời vụ nhập −€6,2k / −€6,9k. Hàng hủy +€10,9k / +€4,0k. Adherence −2,1 / −3,7 điểm.

**Chưa mô hình:**
- Heavy làm nhu cầu biến động mạnh hơn (mới có một round Heavy).
- Kiểm hàng làm tỷ lệ bị loại tăng.
- Số lần giao PET thật (39,1).

**Nghi vấn lớn nhất:** model có thể nhạy quá ít với safety stock thành phẩm. Bốn SKU bị cắt safety stock ở R2 đều giao tụt cho SAVE; chúng chiếm 7,0 trong 8,4 điểm tụt cộng dồn. Trả cả sáu ô về mức R1 thì model chỉ cho SAVE +0,14 điểm. Chưa đủ bằng chứng để tách phần do cắt đệm và phần do Heavy, nên chưa sửa.

## 64. Kiểm phản biện của Gemini (22/12/2026): không đổi hệ số

> **Đã thay (24/12/2026):** câu "order deadline giữ 0,15 điểm mỗi giờ" thay bằng bảng theo từng giờ ở mục 68.3. Câu "kiểm hàng và TopSpeed 1 đổi cùng lúc nên chưa tách được" vẫn đúng (mục 69.6).

Chi tiết: `notes/gemini_R2_kiem_lai.md`; chạy lại: `npx tsx scripts/kiem-gemini-r2.ts`.

- **Sửa mục 63:** câu "kiểm hàng làm tỷ lệ bị loại tăng" là quá tay. R2 đổi kiểm hàng và TopSpeed 1 (Narrow) cùng lúc, trên cùng hai nguyên liệu. Chưa tách được.
- **Heavy làm nhu cầu giật mạnh** [ước lượng, CHƯA đưa vào model]: CV² mới = CV² gốc + Σ tỷ trọng khách² × σ², σ ≈ 0,6 khớp R2 (sai số CV 0,146 → 0,066). Một round nên chỉ dùng làm kịch bản xấu.
- **Order deadline → mức giao:** hướng rõ, độ lớn từ 0,15 (model) đến 0,5 điểm mỗi giờ. Giữ 0,15.
- **PET lot 0,1:** model báo lợi 0,20 điểm, phần lớn là mức giao tăng mà game không cho thấy. Game giao khoảng 6 xe mỗi lần.
- **Frozen period:** model không tính; đổi ô này không đổi số nào.

## 65. Ước tính lựa chọn mới Round 3 (22/12/2026): CHƯA nối vào model

Tính bằng `scripts/uoc-tinh-r3.ts`: đặt lựa chọn mới lên số báo cáo R2 của game, phí đọc từ `round3.json`. Kết quả ở `notes/R3_official_doc_file.md` mục 3. Các giả định chưa có số game:

- **Kho thuê ngoài:** "mỗi ngày" = 130 ngày làm việc, tính trên pallet trung bình. Cơ sở: phí tràn kho thành phẩm R2 tính theo 130 ngày ra €18.792, game €18.656. Sai giả định này thì +0,76 điểm thành −1,55.
- **MCC:** dùng biểu phí Automated [luật]; phí chuẩn bị pallet chưa trừ (thiếu dữ liệu).
- **Tự thổi chai PET:** chừa 45% chỗ kho nguyên liệu cho lúc đầy; 80% phí tràn kho nguyên liệu biến mất; mỗi lần nhận một xe phôi; phí vận chuyển một pallet phôi = một pallet chai; module không thêm người, điện, hỏng máy (thiếu dữ liệu).
- **VMI khách:** chỉ tính CI, phí và tác động của deadline 14.00 lên mức giao (hai độ dốc 0,15 và 0,5 điểm mỗi giờ). Dự báo tốt hơn: thiếu dữ liệu, không tính.
- **Supplier development:** đầu cao coi như hết sạch hàng loại; lợi của giao đúng hẹn chưa tính.

## 66. Lựa chọn mới Round 3 ĐÃ nối vào model (23/12/2026)

Phí, hệ số đọc từ `TFC_Official_R3.xlsx` → `data.newOptionsR3`. Mọi ô mặc định tắt: tắt hết thì không đổi số nào của R0–R2 (có test). Code: `src/model/round3.ts`; test: `tests/round3-options.test.ts` (23 test, gồm 200 tổ hợp ngẫu nhiên, cả hai đời model).

| Lựa chọn | Đã tính | Ước lượng hoặc chưa tính |
|---|---|---|
| Thuê ngoài kho thành phẩm | Bỏ phí chỗ, tràn, người, thời vụ; trả theo biểu phí | "Mỗi ngày" = 130 ngày làm việc (`outsourceFgDays`), pallet trung bình. Phí hủy tính như mẻ nào cũng có hủy (cận trên) |
| MCC | Phí năm + biểu phí Automated | Lợi ích để 0 (`mccBenefitShare`), phí chuẩn bị pallet: thiếu dữ liệu (chấm lại khi tính đủ lợi ích: mục 70.6) |
| Tự thổi chai PET | Phí ½ năm, vốn, giá phôi, chỗ chứa, số chuyến | Điện, người, hỏng máy của module: thiếu dữ liệu |
| VMI khách | Đặt deadline 14.00 và Pallet như game, CI bảng, phí | Dự báo tốt hơn, hủy ít hơn: thiếu dữ liệu (điểm hòa vốn: mục 70.6) |
| VMI NCC | CI đo được, phí | Lower / upper limit: chưa tính. Bật thì NCC giữ tồn thay cho safety stock và lot size của SC, model vẫn tính theo số SC đặt nên **đẹp hơn thật** |
| Supplier development | Chỉ phí | Mức cải thiện: thiếu dữ liệu |
| Promotion horizon | CI đo ở R3 | Tác động lên kế hoạch |

- **Forecast:** ô trên web tính trên Weekly demand R2, game R3 tính trên Weekly demand R3. Nút "Nạp R3 đang nhập" quy đổi để 0% ở game R3 ra đúng cùng số forecast; dưới mỗi ô có dòng "Gõ trong game Round 3".
- **Đồng bộ nhóm:** ô R3 đang tắt không được ghi lên Firebase, nên rules cũ vẫn lưu được. Bật một ô R3 trong nhóm thì phải Publish `firestore.rules` mới (kiểm bằng emulator: 118/118).

## 67. Lớp số thật cho bộ dò R3 (24/12/2026): KHÔNG đổi model trên web

> **Đã thay (24/12/2026):** lớp số thật này nay đã vào web (mục 68).

Nằm ở `scripts/so-that-r3.ts`, chỉ dùng khi chấm phương án. Kết quả: `notes/R3_doi_dau.md`.

| Phần | Cách làm | Nhãn |
|---|---|---|
| Đệm thành phẩm | Dời cả đường tồn từng ngày R1, R2 theo mức đổi safety stock; phần dưới 0 là hàng không giao được; cắt sâu hơn không bao giờ hụt ít hơn (sửa 24/12) | suy luận |
| Kho thành phẩm | Pallet từng ngày từ tồn × nhu cầu; hệ số chỉnh phí tràn 0,93 (R1), 0,85 (R2) | dựng lại từ game |
| Máy trộn | Số mẻ con theo nhu cầu thật từng tuần; lệch dưới 2% so với P&L | dựng lại từ game |
| Kho thuê | Biểu phí R3 × pallet thật, 130 ngày. Phí tràn game thu ÷ (€3 × % tràn × pallet đang dùng) = 130 (R0 NL), 131, 129 (R1), 129, 129 (R2) ngày; bãi bồn cũng khớp 5 ngày/tuần | phí tràn: từ số game; áp cho kho thuê: suy luận |
| Đệm Squeeze | Trả lại một nửa mức phạt của model | suy luận |
| `orderTradeUnitRounding` | Công tắc mới, mặc định 1 = như cũ; bộ dò dùng 0 | chưa xác minh |

## 68. Soát model từ A đến Z, neo mức giao vào Round 2 (24/12/2026): ĐÃ đổi model trên web

CEO yêu cầu soát lại toàn bộ. Tìm ra **ba chỗ web tính sai**, đã sửa, mỗi chỗ có công tắc và test. Bản cũ còn nguyên ở `BEFORE_2412`.

### 68.1 Ba chỗ sai

| Chỗ sai | Hậu quả | Sửa | Công tắc |
|---|---|---|---|
| **Mức giao gần như đứng yên.** Giờ chốt đơn yếu (0,15 điểm/giờ), luật ưu tiên khách = 0, promotion horizon chưa tính, đệm yếu hơn thật 3–5 lần | Đội sửa đúng ô mà web không thưởng, nên bộ dò chỉ thấy các khoản tiết kiệm nhỏ. Đây là lý do "mở thêm nhiều thứ mà ROI không lên" | Neo mức giao từng khách × từng mã vào **số thật Round 2**; phần đổi lấy theo mô phỏng từng ngày + dòng trễ vì giờ chốt đơn (`src/model/neoR2.ts`) | `slAnchorR2` |
| Lít dư do mẻ tối thiểu của máy trộn bị tính thành tiền mua thêm mỗi mẻ | Mã nhỏ chạy dày bị tính oan: C-power PET 10 ngày khoảng €13.500 mỗi round | Lít dư nằm lại trong tồn, chỉ tính một lần | `mixerSurplusToStock` |
| Cỡ đơn nguyên liệu làm tròn lên nguyên xe, bồn | ROI nhảy bậc giả khoảng 0,2 điểm khi đổi lot size rất nhỏ | Dùng cỡ đơn trung bình | `orderSizeSmooth` |

Phần còn lại đã đọc lại từng dòng (P&L, mua hàng, kho, dây chuyền, máy trộn, bảng contract index, KPI): không thấy sai thêm.

### 68.2 Lớp neo Round 2 làm gì

- Hụt của một ô khách × mã = hụt thật Round 2 [game] × (hụt mô phỏng ở kịch bản ÷ hụt mô phỏng ở Round 2), cộng phần nguyên liệu và năng lực thay đổi, cộng dòng trễ vì giờ chốt đơn.
- Chỉ dùng khi đạt kế hoạch (web) từ 80–86% trở lên. Round 0 đạt 74% nên vẫn chạy chuỗi cũ: **không đổi ô nào vẫn ra đúng số sheet** (test giữ nguyên).
- Vòng chơi thử không có số neo nên không đổi gì.

| ROI % (số NCC thật) | Game | Bản 22/12 | Bản 24/12 |
|---|---:|---:|---:|
| Chính thức R1 | 22,53 | 21,37 | **22,01** |
| Chính thức R2 | 29,38 | 30,04 | **29,53** |
| Thử R1 | 5,04 | 5,31 | 5,31 |
| Thử R2 | 9,17 | 9,89 | 9,89 |

Kiểm ngược: neo ở Round 2, đoán Round 1 (Round 1 **không** dùng để chỉnh) ra Super 97,85 / Convi 99,50 / SAVE 96,35; game 97,8 / 99,1 / 96,4.

### 68.3 Bằng chứng (chạy lại: `npx tsx scripts/quy-luat.ts`, test `tests/quy-luat.test.ts`)

| Hệ số | Bằng chứng [game] | Chắc tới đâu |
|---|---|---|
| Giờ chốt đơn `lateLines17` 0,0065, `lateLines20` 0,0195 | Năm vòng có đúng một khách chốt 20.00: khách đó kém nhất cả năm (1,1–2,6 điểm). Vòng thử R1 → R2 dời Dominick's 12 → 20 thì tụt 2,19 điểm so với khách không đổi giờ. Hồi quy 90 ô: 20.00 so 12.00 là −1,75 ± 0,32 điểm; riêng chính thức −2,42 ± 0,37 | Hướng: chắc. Độ lớn: 1,5–2,4 điểm |
| `lateLines14` 0,003 | Chưa vòng nào ai chốt 14.00 | Nội suy |
| Luật ưu tiên `shortagePriorityEffectR2` 1 | Vòng thử bật ưu tiên, chính thức chia đều. Tỷ lệ hụt dòng ÷ hụt thùng của khách số 1 giảm còn × 0,87 (mô phỏng đoán 0,86–0,90). Hai khách lớn ưu tiên so chia đều: t = −3,16 | Khá. Có thể lẫn yếu tố khác giữa hai công ty |
| Đệm, chu kỳ `slSimEffect` 1 | Round 1 → 2 cắt đệm 4 mã nhỏ, cả 4 hụt thêm: tổng thật 6,2 điểm, mô phỏng 8,0. Khớp nhất ở 0,6–0,9 | Khá. Giữ 1, thử thêm 0,75 và 0,5 khi chấm |
| Phí pallet tính theo ngày `outsourceFgDays` 130 | 12 số tràn kho của 6 vòng × 2 kho: 11 số cho 129–132 ngày, số còn lại làm tròn quá rộng để biết. Bãi bồn thuê: 5 ngày/tuần | Chắc cho phí tràn. Hóa đơn kho thuê thật: chưa thấy |

### 68.4 Chưa xác minh, đừng coi là chắc

- Thuê ngoài kho thành phẩm thì dòng trễ vì giờ chốt đơn còn hay hết (`lateLinesOutsourced` = 1 là phía thận trọng).
- Promotion horizon: chỉ mô phỏng nói có lợi. **Rút lại** câu "horizon phải dài hơn frozen" (từng ghi p = 0,009): số liệu thật chưa chứng minh. Số tuần đúng là Short 1, Middle 4, Long 7 [game]; bản 1/3/5 của mentor sai.
- ~~`slPerAdherence` 0,3: mỗi điểm đạt kế hoạch đổi 0,3 điểm mức giao. Vì vậy phương án bớt ca (3 ca) chỉ lời trên giấy.~~ **Sai, đã thay ở mục 69.12.**
- Mô phỏng từng ngày không biết khuyến mãi dồn vào tuần nào.

### 68.5 Còn lệch, chưa sửa

- Thời vụ kho nguyên liệu: web €7,7 nghìn so game €14,0 nghìn (R1); €12,3 nghìn so €20,3 nghìn (R2).
- Đạt kế hoạch: web 92,0 / 90,6%, game 94,0 / 94,3%. **Đã sửa ở mục 69.12** (nay 93,2 / 93,7%). Câu "lệch như nhau ở mọi phương án" từng ghi ở đây là sai: chỗ này che mất phương án 3 ca.

### 68.6 Kết luận cũ bị thay

- Mục 32 và ghi chú 03/12 "luật ưu tiên không có tác dụng": **sai**. Tác dụng thật bị giờ chốt đơn muộn che mất.
- Mục 63 "model có thể nhạy quá ít với đệm": **đúng**, nay đã sửa.
- Mục 64 "giữ 0,15 điểm mỗi giờ": thay bằng bảng theo từng giờ ở 68.3.
- Mục 67 "không đổi model trên web": đúng lúc viết; nay lớp số thật đã vào web.

## 69. Soát lần hai, từng ô trên web (24/12/2026, chiều): ĐÃ đổi model trên web

CEO phàn nàn "chỉ điền một tí là ROI tụt 1–2%". Đã bấm máy mọi ô, mọi mức sau khi nạp "R3 đang nhập" (131 lần đổi rồi trả về). Tìm ra **sáu chỗ tụt oan hoặc đứng im** và **ba luật tiền chưa có trong web**. Test: `tests/o-cam.test.ts`, `tests/ci-r3-day-du.test.ts`, `tests/quy-luat.test.ts`.

### 69.1 Sáu chỗ đổi một ô mà ROI tụt oan hoặc đứng im (đã sửa)

| Ô | Trước | Sau |
|---|---|---|
| Đổi mức khuyến mãi mà giữ promotion horizon | Mất bảng giá, rơi về giá Round 0: tụt oan tới 8 điểm (SAVE Light + Short) | Đủ 12 cặp khuyến mãi × horizon mỗi khách, đúng số game đo ở Round 3 |
| Hứa giao dưới 85% | Mất luật thưởng phạt, nhảy 5–18 điểm | Nối xuống 75% (mức thấp nhất game nhận) |
| Reliability cam kết ngoài mức đã đo | Rơi về giá niêm yết: Orange 82 → 83% nhảy 0,83 điểm | Mọi mức đều có giá (mục 69.2) |
| Đổi reliability, trả chậm, quality, window sau khi "Nạp R3 đang nhập" | **Ô câm:** số Round 2 nạp sẵn đè lên, ROI đứng im | Đổi điều khoản thì bỏ số cũ, tra bảng game |
| Thử nhà cung cấp khác rồi chọn lại nhà cũ | Rơi về điều khoản niêm yết: 29,67 → 29,32% | Về đúng hợp đồng đang nhập |
| Forecast: thử mức khác rồi về 0% | Mức 0% của game biến mất | Luôn có |

Phần tụt **thật**, không phải lỗi: nhập riêng ô SAVE hứa 97% thì ROI tụt 1,13 điểm vì SAVE còn chốt 20.00, giao không kịp. Nhập tiếp ô chốt 12.00 thì tăng 2,95 điểm. Hai ô này phải đi cùng nhau.

### 69.2 Giá nhà cung cấp theo reliability là MỘT đường chung [game]

- Hạ cam kết 1, 2, 3, 4, 5 điểm dưới niêm yết thì contract index giảm 0,001 · 0,003 · 0,006 · 0,010 · 0,015; càng sâu càng rẻ nhanh. Sàn ở 10 điểm dưới niêm yết (−0,050), hạ nữa không rẻ thêm.
- Dựng từ 5 nhà đo dày, đoán đúng 17/17 tổ hợp Round 2 chưa dùng để dựng. Mức game chưa đo riêng cho nhà đó thì web gắn nhãn "ước lượng".
- 99 → 100% nhảy khoảng +2 (gấp ba giá). Giá khách hàng không bao giờ dưới 0,1.

### 69.3 Hàng bị loại vẫn phải trả tiền [game] (`rejectByQuality`)

- Lượng mua = nhu cầu ÷ (1 − tỷ lệ loại), tiền mua = giá × lượng mua: đúng 15/15 dòng chính thức R0–R2 (lệch dưới 0,5%).
- Tỷ lệ loại theo quality, TB các vòng đã chơi: Orange High 1,0% · Middle 2,6%; Mango High 1,0% · Middle 2,1% · Poor 8,9%; Vitamin C High 0,6% · Middle 6,9%; PET High 3,4% · Middle 3,9% · Poor 5,9%; Pack High 3,6%.
- Trước đó web giữ nguyên tỷ lệ loại khi đổi quality, nên báo cam Poor **lợi 0,68 điểm**. Đúng ra **lỗ 0,67 điểm**. Mức chưa ai dùng thì suy từ PET (bao bì) và Mango (trái cây, vitamin): **ước lượng**.

### 69.4 Số mẻ trộn: cỡ lô dao động, không chia đều [game] (`mixerLotsVary` 0,15)

- Số mẻ thật rút từ tiền máy trộn của 6 vòng: thử 457 · 456 · 447, chính thức 633 · 602 · 655. Đếm với cỡ lô dao động 15% lệch −0,05 đến +0,23%. Chia đều rồi làm tròn lên lệch tới +2,5%.
- Tiền trộn Round 2: web 208.869, trước 200.916, game 206.172.
- ROI kiểm ngược: R1 22,01% (game 22,53), R2 **29,30%** (game 29,38; bản sáng 29,53).

### 69.5 Đổi máy trộn: dùng chu kỳ thật

Mẻ tối thiểu lớn hơn nhu cầu một chu kỳ thì phải chờ đủ mẻ. Trước đó MegaChurn (mẻ từ 15.000 L) với C-power PET 5 ngày được hưởng mức giao của 5 ngày dù thật ra 12 ngày mới có một mẻ. Cộng với lợi giả ở mục 69.4, web từng báo MegaChurn **hơn gần 0,6 điểm**. Sửa xong thì **kém 0,25 điểm** so với giữ Fruitmix MQ (cả hai đều dò lại mọi ô).

### 69.6 Đã soi, giữ nguyên

| Việc | Vì sao không đổi |
|---|---|
| **Tắt kiểm hàng Tight, Transparant** | Web báo lợi 0,16 điểm, tới 0,47 nếu hàng loại về mức Round 1. Nhưng game ghi về TopSpeed 1: bao bì phải đúng chuẩn tuyệt đối, sai là "break down irrevocably". Chưa vòng nào chạy TopSpeed 1 mà không kiểm. Kiểm hàng và TopSpeed 1 bật cùng một vòng nên **chưa tách được** cái nào làm hàng loại tăng 3,5 → 6,0% và 2,8 → 5,4% |
| **3 ca** (kết luận này **đã bị thay ở mục 69.12**) | Bớt €80.000 lương, kỳ vọng ngang 4 ca. Lời hay lỗ tùy một số chưa biết chắc: mất 1 điểm đạt kế hoạch thì mất bao nhiêu điểm giao. Nếu 0,15: bộ 13 ô chạy 3 ca hơn 1,1 điểm ROI. Nếu 0,3 (web đang dùng): kém 0,24. Nếu 0,45: kém 1,8. Nếu 0,6: kém 3,5. Dò lại mọi ô riêng cho 3 ca thì +1,2 / +0,6 / −0,2 / −1,3, còn 4 ca dò lại cũng được +0,6 |
| MegaChurn, FMM 4000, Swiss Fill, tự thổi chai PET | Đã cho dò lại mọi ô khác đi kèm: đều kém |
| 22 nhà cung cấp × mọi điều khoản | Không nhà nào hơn quá 0,13 điểm; điều khoản đang dùng là tốt nhất, trừ Orange reliability 85 → 83%. Quét lại 25/12 sau khi sửa lỗi đổi nhà của bộ chấm: vẫn vậy (mục 69.13a) |
| **Frozen period 3 → 2 tuần** | Có tác dụng thật (mục 69.8), nhưng chỉ đo được một chiều. Chiều lợi [ước lượng]: +0,2 điểm trên bộ 13 ô, +0,9 trên bộ đang nhập. Chiều hại: hộp thư game ghi frozen period cũng làm đổi đạt kế hoạch sản xuất; chỉ cần giảm 0,5 điểm là hết lời, và cả 6 vòng đều 3 tuần nên **thiếu dữ liệu**. Web giữ ô này ở "chưa mô hình" để không tạo lợi giả; muốn thử chiều lợi thì `frozenEffectR2` = 1 (bộ chấm: thêm `frozen=1`) |
| Lô cam 0,5 → 0,1 tuần | Web báo +0,13. Round 2 đã thử y hệt với PET (0,3 → 0,1): số lần giao tăng 27 → 39, mức có hàng không đổi, nên không tính là lợi |

### 69.7 Còn lệch, chưa sửa

- **Mango nguyên liệu có hai chỗ gãy:** đệm 2,6 → 2,8 tuần và reliability 92 → 93% làm ROI nhảy khoảng 1,5 điểm, do cách neo người dùng chọn 26/11. Đang để 4 tuần / 98% nên không ảnh hưởng. **Đừng hạ đệm Mango nguyên liệu dưới 3 tuần theo web.**
- 2 ca → 3 ca nhảy hơn 30 điểm: **thật**, 2 ca là quá tải.
- Ô không làm ROI nhúc nhích và đúng là vậy: Super › promotion horizon (Super không khuyến mãi), 5 ô transport. **Frozen period:** web chưa mô hình, ghi rõ trên web kèm lý do (mục 69.6, 69.8).

### 69.8 Xưởng phản ứng chậm: sau một tuần đơn cao, tuần 4–6 mới có hàng bù [game]

- Rút từ tồn từng ngày và nhu cầu từng tuần của 4 vòng, 24 chuỗi mã × vòng (`scripts/quy-luat.ts`, QL12). Cứ 1 phần đơn tăng thêm thì tuần 1–3 bù 0,14 phần, **tuần 4–6 bù 0,62 phần** (hoán vị p = 0,006). Khớp luật frozen period 3 tuần. Tính lại độc lập bằng 20 cách khác nhau (bỏ từng vòng, bỏ từng mã, đổi trọng số, đổi số độ trễ): tuần 4–6 luôn lớn hơn tuần 1–3, p phần lớn 0,01–0,05; chỉ xét riêng từng độ trễ thì p = 0,21. Độ chắc: khá, không phải chắc.
- Hệ quả 1: đệm thành phẩm phải tự gánh 3 tuần đầu. Vì vậy cắt đệm mã nhỏ là hụt ngay (Round 2: cả 4 mã bị cắt đều hụt thêm).
- Hệ quả 2: khuyến mãi báo trước 4 tuần (Middle) là vừa sát, 7 tuần (Long) mới kịp xếp vào lịch. Đây là lý do cơ chế cho ô Convi Long; độ lớn vẫn là ước lượng.

### 69.9 Rút lại

- "Horizon phải dài hơn frozen, p = 0,009" (bản nháp 24/12): phép thử đó dùng số tuần sai (1/3/5). Bằng chứng thay thế là mục 69.8.
- "SAVE đổi Long → Middle chỉ mất 0,1–0,25 điểm": tính lại mất 0,3 điểm quanh bộ 13 ô (tình huống xấu nhất 0,8), 0,5 điểm từ bộ đang nhập. **Giữ Long.**
- "Round 2 bật kiểm hàng làm hàng loại tăng 2,5 điểm": chưa tách được khỏi TopSpeed 1 (mục 69.6).

### 69.10 Neo Round 2 bỏ qua phần forecast thiếu [game] (quyết định giữ nguyên ở đây **đã đổi ở mục 69.12**)

- **[game]** Round 2 nộp forecast +5%, nhu cầu thật +6,6 đến +7,2%. Báo cáo Product ghi Bias −1,5 đến −2,1% ở cả 6 mã. Round 1: 0,0 ± 0,2%. Round 3 đang để forecast 0% trên Weekly demand = nhu cầu thật Round 2, nên bias về 0 nếu khuyến mãi giữ nguyên.
- **Hệ quả.** Web neo mức giao thật Round 2 vào bộ *đang nhập Round 3* (quyết định Round 2, forecast khớp nhu cầu). Chạy lại Round 2 với forecast +5% đúng như đã nộp thì ra 96,47 / 98,12 / 94,60% thay vì 96,80 / 98,40 / 95,00%, vì web trừ thêm phần forecast thiếu. Đó cũng là lý do `backtest-all.ts` ra ROI Round 2 29,30 chứ không phải 29,49.
- **Nếu neo lại cho đúng** (mốc = forecast +5%): mọi bộ cao thêm, nhưng đoán ngược Round 1 kém đi. Khớp lại Round 1 thì phải giảm tác dụng mô phỏng (`slSimEffect`) xuống 0,65–0,8. Hai việc bù nhau:

| Mốc | `slSimEffect` | Lệch mức giao Round 1, 3 khách (căn trung bình bình phương) | Lệch hụt Round 1, 6 mã (căn trung bình bình phương) | Đang nhập | 9 ô | 13 ô |
|---|---:|---:|---:|---:|---:|---:|
| Đang dùng | 1 | 0,24 điểm | 0,89 điểm | 29,48 | 32,22 | **34,40** |
| Đang dùng | 0,65 | 0,27 | 0,74 | 29,48 | 32,45 | 33,91 |
| Forecast +5% | 1 | 0,38 | 0,98 | 30,08 | 32,66 | 34,73 |
| Forecast +5% | 0,8 | 0,24 | 0,81 | 29,97 | 32,71 | **34,41** |
| Forecast +5% | 0,65 | 0,22 | 0,73 | 29,89 | 32,73 | 34,17 |

(ROI %, tình huống cơ sở, [model].)

- **Quyết định lúc đó (đã đổi ở 69.12): không đổi mốc, không đổi hệ số.** Chỉ có một vòng để kiểm, và chỉnh `slSimEffect` lúc này là chỉnh cho khớp. Thứ tự các bộ không đổi ở cả năm dòng; riêng bộ 13 ô chỉ xê dịch 33,9–34,7. Có kết quả Round 3 thì tách lại hai phần này.
- Bài học cho đội: khuyến mãi đổi thì forecast phải đổi theo. Bước nhập là 5%, nên phần lẻ phải bù bằng safety stock.

### 69.11 Giờ chốt đơn: hàng trễ cộng thẳng, không phải do khách to; Orange 1L gần như không bị [game]

- **Cộng thẳng, đúng như web giả định.** Khách chốt 20.00 hụt nhiều hơn khách chốt 17.00 từ 0,9 đến 1,8 điểm ở cả 5 vòng, dù mức hụt chung đổi từ 3,8% tới 14,5%. Nếu là thiếu tồn thì chênh lệch phải co giãn theo.
- **Không phải vì khách to.** Khách chốt 20.00 cũng là khách lớn nhất ở cả hai game, nên phải tách. Ba mã PET vòng chính thức: Convi (12.00) mua 60%, SAVE (20.00) chỉ 20%, mà SAVE hụt hơn Convi ở 9/9 ô. Hồi quy 90 ô, thêm phần mua của khách trong từng mã: 20.00 là **−2,19 ± 0,37** điểm, 17.00 là −1,31 ± 0,52, mua thêm 10% của mã −0,17 ± 0,08. Thay bằng tỷ trọng doanh thu của khách: 20.00 còn −1,44 ± 0,61, tỷ trọng −1,10 ± 1,84. Web giữ 1,95 và 0,65: đặt 2,19 và 1,31 thì bộ 13 ô lên 34,21, đổi giờ chốt của Super vẫn không lời (−0,10 đến +0,02).
- **Không đều giữa các mã.** Chênh TB 5 vòng: Orange 1L 0,4 · Mango PET 0,7 · C-power PET 1,1 · Orange PET 1,2 · C-power 1L 2,3 · Mango 1L 2,5 điểm. Orange 1L thấp hơn trung bình ở cả 5 vòng. Web chia đều cho mọi mã.
- **Đáng bao nhiêu.** Cho Orange 1L chỉ chịu 0,2 lần, năm mã kia 1,16 lần: bộ 13 ô còn 33,63 (TB 9 tình huống), 9 ô 31,80; Orange 1L 2,5 tuần vẫn là mức tốt nhất, mức 2,3 hết lợi. Thứ tự các bộ không đổi.
- **Ghép mọi chỗ lệch đã biết** (mốc forecast +5% ở 69.10, tác dụng mô phỏng, Orange 1L ít trễ), ROI TB 9 tình huống | xấu nhất [model]:

| Cách ghép | Đang nhập | 9 ô | 13 ô | 13 ô, SAVE 96% |
|---|---:|---:|---:|---:|
| Web đang chạy | 29,35 \| 28,47 | 32,06 \| 28,67 | **33,97 \| 32,06** | 33,64 \| 32,64 |
| Forecast +5%, tác dụng 0,8 | 29,83 \| 28,78 | 32,61 \| 30,93 | **34,02 \| 32,27** | 33,68 \| 32,72 |
| Như trên, Orange 1L ít trễ | 29,82 \| 28,78 | 32,45 \| 30,93 | **33,78 \| 32,27** | 33,51 \| 32,63 |
| Như trên, tác dụng 0,65 | 29,74 \| 28,73 | 32,52 \| 31,16 | **33,56 \| 31,76** | 33,35 \| 32,46 |

- **Quyết định lúc đó: web giữ nguyên**, vì hai chỗ lệch ngược chiều và gần bằng nhau. Mốc forecast đã sửa ở 69.12; riêng "Orange 1L ít bị trễ" vẫn để nguyên, tính vào thì bộ 13 ô mới còn 34,65 (xấu 33,43).

### 69.12 Đạt kế hoạch chỉ mất vì làm thêm giờ và thiếu nguyên liệu [game]; 3 ca hóa ra lời; mốc Round 2 dùng forecast đã nộp: ĐÃ đổi model trên web

**a. Luật đạt kế hoạch** (`adherenceOvertimeLaw` 1, vòng chính thức; công tắc 0 = công thức cũ)

- Info Center: "Adherence is impacted by overtime (as it may disrupt planning) and the availability of components". Không nhắc hỏng máy, đổi mã, bảo trì.
- Đạt kế hoạch = trần × (1 − (overtime + thuê ngoài) ÷ giờ ca) × tích sẵn hàng nguyên liệu của mã. Trần 95% khớp **42 ô mã × vòng của hai game, sai số trung bình 0,37 điểm, lớn nhất 2,2** (căn trung bình bình phương 0,58; bản trước ghi nhầm số này là trung bình) (`scripts/quy-luat.ts` QL14, test `tests/quy-luat.test.ts`). Trần suy ngược từng vòng: 95,1 · 95,3 · 94,8 · 94,3 (thử R−2 đến R2), 95,7 · 95,2 · 95,1 (chính thức R0 đến R2).
- Web tính trần từ riêng Round 0 (95,7%), rồi đoán Round 1, 2: 93,2 | 94,0 và 93,7 | 94,3 (web | game). Công thức cũ 92,0 và 90,6.

**b. Đạt kế hoạch kém đi thì giao kém đi bao nhiêu** (`slAdherenceLog` 0,08, chưa xác minh)

- Mỗi điểm mất đi làm **phần đang hụt** tăng 8%. Hồi quy 28–36 ô mã × vòng, đã trừ tác dụng đệm và thiếu nguyên liệu: +10% ± 2 (vòng thử), +6% ± 2 (chính thức), +7% ± 1 (mọi ô).
- Số cũ 0,3 điểm mức giao cho mỗi điểm đạt kế hoạch **không lặp lại được** ở vòng nào, nên `slPerAdherence` về 0 (chỉ còn dùng để thử chịu đòn).

**c. Mốc Round 2 = đúng quyết định đã nộp** (forecast +5%), không phải bộ đang nhập Round 3. Chỗ sai này và chỗ sai ở (a) từng che nhau. Đoán ngược mức giao Round 1: Super 97,80 | 97,57 · Convi 99,10 | 99,19 · SAVE 96,40 | 96,09 (game | web), lệch trung bình 0,21 điểm.

**d. Kiểm ngược ROI (game | web):** thử −7,68 | −7,68 · 5,04 | 5,31 · 9,17 | 9,89; chính thức −24,14 | −24,14 · 22,53 | **21,65** · 29,38 | **29,73**. Round 1 lệch thêm so với trước (22,01) vì mức giao đoán đúng hơn, không còn che chỗ web tính dư hủy hàng (+€11.093) và thời vụ kho thành phẩm (+€8.860). Không chỉnh hệ số để che.

**e. 3 ca** (kết luận mới)

| | Đang nhập | 9 ô | 13 ô, 4 ca | **13 ô, 3 ca** |
|---|---:|---:|---:|---:|
| ROI web | 29,81 | 32,33 | 33,90 | **35,42** |
| TB 10 tình huống \| xấu nhất | 29,62 \| 28,54 | 32,22 \| 30,28 | 33,64 \| 32,60 | **35,00 \| 33,75** |
| Bốc ngẫu nhiên 800 lần: TB (5–95%) | 29,6 (27,5–31,4) | 32,3 (30,6–34,0) | 33,6 (32,0–35,3) | **34,9 (32,1–37,1)** |
| Mọi giả định cùng sai một lúc | 28,71 | 30,04 | 30,34 | **23,90** |

- Bằng chứng gián tiếp: thử R1 chạy tải 96,6%, đạt 89,6% mà giao tốt nhất game thử; công cụ của game báo 3 ca = Utilization 80%, 4 ca = 67% (mentor khuyên 75–85%); QL15 tính lại Round 1, 2 với tải thật. **Chưa vòng chính thức nào chạy 3 ca với TopSpeed 1.**
- 3 ca hết lời khi: mỗi điểm đạt kế hoạch làm hụt tăng trên khoảng 16,5% (đo được 6–10%), hoặc máy phải chạy nhiều giờ hơn dự tính trên khoảng 11% (tình huống xấu nhất: trên 7%). Đo bằng `cham-r3 … gio=1.11`, mốc Round 2 giữ ở tốc độ thật.
- SAVE hứa **96%** chứ không phải 97%: 97% hơn 0,17 điểm TB nhưng lúc xấu kém 0,82.

**f. Bộ chấm** `scripts/cham-r3.ts`: thêm tình huống "làm thêm giờ hại gấp đôi" (nay 10 tình huống) và lệnh `xacsuat` (bốc ngẫu nhiên mọi giả định cùng lúc; độ rộng là suy luận, ghi trong `DO_RONG`).

**g. Cảnh báo trên web:** thuê ngoài dưới 0,5 giờ mỗi tuần không còn báo đỏ "quá tải" (`OUTSOURCED_ALERT_H`, ngưỡng của app); có mã giao kém đi mà ba khách vẫn lời thì không báo đỏ; thêm một dòng giải thích khi đổi số ca.

**h. Bộ quét nay gồm mọi điều khoản hợp đồng** (`DIEU_KHOAN` trong `scripts/bo-cong-cu-r3.ts`): khách (trade unit, payment term), nhà cung cấp (quality, trade unit, delivery window, payment term, transport). Trước đó `quanh` và `do` bỏ sót các ô này. Quét lại quanh bộ 13 ô: không ô nào thêm được 0,2 điểm; cao nhất là cam High → Middle +0,10 (tỷ lệ loại 2,6% chỉ có một lần đo, ở vòng thử). Máy tự gộp 11 thay đổi nhỏ được 35,69 | 34,37, không lấy vì từng cái đều dưới 0,25 điểm. Dual sourcing: phí €20.000 mỗi vòng cho một nhà, trong khi mọi nguyên liệu luôn đủ 100% cũng chỉ lời €13.394. Khuyến mãi, forecast, kiểm hàng, frozen: chấm được nhưng máy không tự đổi, vì model chỉ thấy một nửa.

### 69.13 ChatGPT phản biện vòng 4 (25/12): một lỗi bộ chấm, cú sốc cùng lúc, nhu cầu lệch. Model web KHÔNG đổi số

**a. Lỗi bộ chấm khi đổi nhà cung cấp (đã sửa).** `scripts/bo-cong-cu-r3.ts` so điều khoản mới với nhà CŨ để bỏ qua ô không đổi. Đổi nhà rồi nhập đúng mức của nhà cũ (ví dụ Payment term 8 tuần) thì ô đó bị bỏ qua, máy tính bằng mức niêm yết của nhà mới (4 tuần). Laranja Grande 7 → 8 tuần: 25,02 → 24,38 (sai), nay 25,02 → 25,24.

- Giao diện web không dính: nó đặt điều khoản trực tiếp. Mọi bộ đã đề nghị đều giữ nhà cung cấp cũ, nên điểm không đổi.
- Lệnh mới `cham-r3 … ncc`: mỗi nhà được chấm với điều khoản tốt nhất **của chính nhà đó** (reliability từ niêm yết −10 điểm tới 99%). So với bộ 13 ô: AA Packs +0,13 (hạ cam kết còn 80%) · Domanga +0,07 · Boxed In 0,00 · Merk Pak −0,08 · Novarcis −0,13 · Rapid Pack, Pop C −0,19 · Home Grown −0,20 · Mr. Mango −0,25 · Pété −0,44 · L'astique −0,64 · L'asco −0,72 · Caro −0,77 · Dose −0,78 · Fruta del Sol −0,81 · Sabrosa Fresca −0,82 · Laranja Grande −2,65. **Không nhà nào đáng đổi.** Squeeze đổi 5 ô cùng lúc được +0,29, nhưng từng ô chỉ −0,18 đến +0,10 và dựa vào một lần đo: không lấy.

**b. Cú sốc cùng lúc** (`cung=0.5`: tương quan từng cặp 0,5; `rong=` đổi độ rộng). Số [model], mỗi dòng 2.800 lần bốc, 13 ô (3 ca) so với 13 ô giữ 4 ca:

| Cách bốc | 3 ca hơn | Hơn TB | Khi thua, thua TB | Mốc 5%: 3 ca / 4 ca | Dưới 30%: 3 ca / 4 ca |
|---|---:|---:|---:|---:|---:|
| Riêng rẽ, độ rộng gốc | 95,5% | +1,31 | 1,10 | 32,13 / 31,89 | 0,9 / 0,1% |
| Cùng lúc, độ rộng gốc | 88,2% | +1,04 | 2,17 | 29,71 / 31,26 | 5,7 / 1,1% |
| Cùng lúc, độ rộng đo từ Round 1, 2 | 96,2% | +1,54 | 1,14 | 32,20 / 31,92 | 1,4 / 0,4% |

- Độ rộng gốc của giờ máy (+2% ± 4%) nới tay hơn số đo: model đoán **dư** giờ máy 0,3% ở Round 1 và 1,3% ở Round 2 (109,1 so 108,8 và 106,2 so 104,8 giờ mỗi tuần). `rong=gioChay:-0.008:0.02,taiDaoDong:0.23:0.035` là độ rộng theo số đo.
- Ba điều kiện ChatGPT nêu (giờ +5%, tải dao động 30%, hệ số làm thêm 0,10) đúng là làm hai bên hòa và cột xấu của 3 ca thủng 30%. Chúng cùng xảy ra ở 0,3% số lần nếu bốc riêng, 2,2% nếu cùng lúc, dưới 0,1% theo độ rộng đo được.

**c. Nhu cầu thật lệch Weekly demand mà forecast không đổi** (`cau=1.05`; khác `gio`: doanh thu, mua hàng, đệm và giờ máy cùng đổi). 3 ca hơn 4 ca 1,4 điểm ở 0%, 0,7 ở +3%, hòa ở +5%, **kém 5,5 ở +10%**. Nâng forecast theo thì lại hòa.

- Info Center có "volume factor" ±10%. **Chưa thấy nó chạy** [game]: bỏ khuyến mãi ra, nhu cầu 15/15 cặp khách × mã đổi 0,00% từ R0 sang R1 và dưới 0,3% từ R1 sang R2; Weekly demand R3 = nhu cầu thật R2 (lệch dưới 0,3%); thị phần ba khách trên màn hình vẫn 5 / 12 / 8%. Test khóa trong `tests/neo-r2.test.ts`.
- Bản trước ghi "nhu cầu tăng 10% thì 3 ca vẫn hơn 0,2 điểm": sai, vì chỉ cho máy chạy thêm giờ mà quên phần đệm bị hao.

**d. Nếu về 4 ca thì SAVE hứa 97%** (ChatGPT đúng): +0,42 trung bình, +0,08 lúc xấu, hơn ở 92–95% số lần. Ở 3 ca giữ 96% (mục 69.12e).

**e. Convi 98 hay 97%:** 98% hơn 0,17 | 0,12 trên 10 tình huống, hơn 0,10–0,17 khi bốc ngẫu nhiên và hơn ở 81–94% số lần; khi thua thì thua tối đa 0,44. Hòa theo ngưỡng 0,2.

**f. Bậc nhảy ChatGPT nêu, để nguyên.** Mango reliability 92 → 93% làm ROI nhảy 0,92 điểm: đây là chỗ nối hai cách neo quanh sẵn hàng R0 95% (tốt hơn thì theo tỷ lệ, xấu hơn thì cộng thêm; cách neo người dùng chọn 26/11). Dưới 93% model hơi lạc quan. Hợp đồng đang 98% nên không quyết định nào chạm tới.

**g. Nhãn sai số viết nhầm.** 0,58 điểm của luật đạt kế hoạch là căn trung bình bình phương; trung bình là 0,37, lớn nhất 2,2. Mức giao Round 1 cũng vậy: trung bình 0,21, không phải 0,23. Số tính không đổi, chỉ sửa chữ (cả trên web).

## 70. Hứa hạn dùng riêng từng khách, và quét các ô chưa từng động vào (25/12/2026): ĐÃ đổi model trên web

### 70.1 Mỗi khách một giới hạn tuổi hàng [game] (`shelfLifeByCustomer` 1, chỉ vòng chính thức)

**Luật, chữ của game:**

- Info Center, Requested shelf life: hàng 20 tuần, hợp đồng đòi 70% thì "only products with at least 14 weeks of remaining shelf life will be delivered". Hợp đồng là của từng khách.
- Info Center, Calculation model: "products nearing expiry are prioritized for delivery. Stock that exceeds shelf life and cannot be sold is written off as obsolete."
- Info Center, Attained shelf life: "The customer never receives less than the minimum shelf-life promised".
- Thư "Shelf life explanation": quá tuổi thì "this customer will not accept it"; "Once a product can no longer be delivered it must be destroyed".

Suy ra: hàng quá già với Super vẫn giao được cho SAVE; chỉ hủy khi già hơn mức hứa **thấp nhất**. Web cũ lấy khách khó nhất cho mọi khách, nên nâng riêng Super bị phạt oan và hạ riêng SAVE không được lợi gì.

**Chữ rõ nhất nằm ở sách luật mùa trước** (thêm 25/12/2026, chép trong sơ đồ `TFC_Relationship.pdf` của mentor, zip gốc ở thư mục gốc repo). Bản năm nay viết gọn lại từ đây, không có chỗ nào ngược:

- "When delivering to customer, wherever possible product with closest shelf life expiry date - within shelf life agreement with customer - will be delivered to customer. Stock that can no longer be delivered to **any of the customers** will constitute a loss and will be destroyed."
- "if finished product is stocked for too long, it will not be able to be delivered to **any customers**. In that event, the finished product will have to be destroyed."

**Người từng chơi nói cùng ý:** mentor (vô địch mùa trước) gọi cách để một khách hạn dùng rất thấp là "chiến thuật bãi rác", tức hàng già dồn cho khách đó, và dặn **đừng lệch quá mạnh**: khách đòi hàng tươi sẽ thiếu hàng (ví dụ của mentor lệch 85 / 75 / 65). Bộ 15 ô chỉ lệch 76 / 72 / 68. Tài liệu này có trong repo từ đầu; khi quét ngày 25/12 tôi đã bỏ sót.

**Nguồn ngoài cùng ý** (chỉ đọc qua trích đoạn của công cụ tìm kiếm, chưa mở được bản gốc): bài tình huống khóa MITx CTL.SC4x dùng chính game này ("before they fall below the smallest shelf life agreement"); một tài liệu mẹo chơi của sinh viên ĐH Melbourne (giữ ít nhất một khách nhận hàng ít hạn dùng); một bộ slide Level 2 năm 2018 (hạ hạn dùng của một khách để "dump" hàng sắp hết hạn); sách hướng dẫn game bản VILAS (chép y câu "any of the customers" ở trên).

**Đã có số game (26/12): Round 3 xác nhận, xem mục 78.** Lúc viết đoạn này thì chưa: cả 6 vòng đã chơi đều hứa ba khách bằng nhau (thử 75%; chính thức 75, 68, 72%). Bằng nhau thì hai cách tính ra cùng từng số (test khóa).

**Cách tính.** Mô phỏng từng ngày theo đúng luật (hàng già đi trước, mỗi khách một giới hạn), 1.000 ô khách × mã × mức: hủy và hụt đi theo **trung bình theo lượng bán** của các khách mua mã đó; khách đòi cao hơn trung bình chịu thêm phần hụt riêng (`shelfOwn`). Lệch mô phỏng dưới 0,2 điểm mỗi khách khi hứa tới 80%; ở 85% khách đó lệch 0,7 (đã sửa 26/12, mục 78.2).

### 70.2 Phần hụt vì hạn dùng phụ thuộc độ dày đệm (`shelfByStockR2` 1)

- Bảng cũ đo ở đệm Round 2. Đệm mỏng thì hàng quay nhanh, hứa cao hay thấp ít ảnh hưởng. Nay đo ở 4 mức đệm × 2 chu kỳ × 6 mức hạn dùng mỗi mã (`shelfBy`, `scripts/do-nhay-r2.ts`).
- Tác dụng: bớt khen quá tay khi hạ hạn dùng. Bộ 15 ô 35,97 → 35,93.
- **Kiểm ngoài mẫu ở Round 1** (hứa 68%, đệm khác Round 2):

| | Game | Trước | Nay |
|---|---:|---:|---:|
| Super / Convi / SAVE, dòng đơn (%) | 97,80 / 99,10 / 96,40 | 97,57 / 99,19 / 96,09 | 97,66 / 99,27 / 96,21 |
| Lệch trung bình ba khách (điểm) | | 0,21 | **0,17** |
| Lệch trung bình sáu mã (điểm) | | 0,66 | 0,69 |
| ROI (%) | 22,53 | 21,65 | **21,75** |

- **Ba test khóa ROI bộ Round 1** (`dual-sourcing`, `multi-machine`, `official-r2-data`) đổi 21,65 → 21,75. Số cũ vẫn được kiểm trong cùng test khi tắt hai công tắc (`truocHanDung`). Round 0, Round 2 và mọi bộ hứa 72% không đổi số nào.

### 70.3 Đáng bao nhiêu ROI, và mất gì nếu đoán sai [model]

TB 10 tình huống, các ô khác như bộ 15 ô:

| Super / Convi / SAVE | Luật từng khách | Nếu game lấy khách khó nhất |
|---|---:|---:|
| 72 / 72 / 72 | 35,21 | 35,21 |
| 72 / 72 / 68 | 35,51 | 34,44 |
| **76 / 72 / 68 (bộ 15 ô)** | **35,93** | **31,44** |
| 78 / 72 / 68 | 36,11 | 27,84 |
| 80 / 72 / 68 | 36,28 | 21,46 |

- **Xác suất đoán sai: khoảng 2–3% [suy luận]**, trước đó tôi để dưới 10%. Hạ vì câu "any of the customers" ở mục 70.1.
- Dò 84 bộ ba hạn dùng, ROI kỳ vọng theo xác suất đoán sai:

| Đoán sai | 0% | 2% | 3% | 5% | 10% | 20% |
|---|---:|---:|---:|---:|---:|---:|
| 76 / 72 / 68 | 35,93 | 35,84 | 35,79 | 35,70 | 35,48 | 35,03 |
| Tốt nhất ở mức đó | 36,52 (80/68/66) | 36,20 (80/68/66) | 36,05 (80/68/66) | 35,82 (78/68/68) | 35,56 (75/68/68) | 35,33 (72/70/70) |

- **Round 3 giữ 76/72/68.** 80/68/66 chỉ hơn khoảng 0,3 mà đoán sai thì còn 20,8%. Đúng luật thì Round 4 (trọng số 2,0) dùng 80/68/66 hoặc mạnh hơn, được thêm khoảng 0,4–0,8.
- Bộ 15 ô hơn bộ 13 ô ở cả 10 tình huống (+0,9) và ở mọi lần bốc ngẫu nhiên (rủi ro đoán sai luật không nằm trong hai phép thử này, xem cột phải).
- **Kiểm sau Round 3** (tỷ lệ hủy): C-power 1 liter và Mango 1 liter, Round 2 thật 3,9 và 8,8% [game]. Đúng luật khoảng 3 và 8%; đoán sai khoảng 7 và 15% [model].
- Web có cảnh báo `sales-shelf-split`: hứa khác nhau thì ghi ngay ROI còn bao nhiêu nếu đoán sai.

### 70.4 Frozen period: đo cả lợi lẫn hại, giữ 3 tuần [suy luận], web vẫn KHÔNG tính ô này

Cả 42 ô mã × vòng của hai game đều để 3 tuần, nên không có số thật. Đo bằng mô phỏng, trên bộ 15 ô. Lợi: ngắn hơn thì xưởng bù hàng sớm hơn. Hại: trần đạt kế hoạch giả định đổi 2,5 điểm mỗi tuần (Info Center và thư game chỉ nói có đổi, không nói bao nhiêu).

| Tuần | 1 | 2 | **3** | 4 | 5 | 6 |
|---|---:|---:|---:|---:|---:|---:|
| Trần đạt kế hoạch giả định (%) | 90 | 92,5 | 95 | 97,5 | 99 | 99 |
| Giữ nguyên bộ 15 ô, TB | 34,93 | 35,76 | **35,93** | 35,77 | 35,27 | 33,69 |
| Giữ nguyên bộ 15 ô, xấu nhất | 32,46 | 33,87 | **34,68** | 34,28 | 32,97 | 27,87 |
| Dò lại đệm và chu kỳ, TB | 35,82 | 36,25 | **36,28** | 36,12 | 35,63 | 34,50 |

2, 3, 4 tuần hòa nhau. 1, 5, 6 tuần thua. Công tắc `frozenEffectR2` vẫn tắt vì chỉ có chiều lợi.

### 70.5 Các ô chưa từng đổi trong 6 vòng, đã quét đủ dải game cho nhập (bộ 15 ô, TB | xấu nhất)

| Ô | Tốt nhất tìm được | Kết luận |
|---|---|---|
| Hạn dùng riêng từng khách | +0,72 \| +1,0 so với 72/72/72 | **Lấy.** Hướng mới duy nhất đáng tiền |
| Frozen period | hòa | Giữ 3 |
| Payment term khách | 2 tuần: Super −0,34, Convi −0,45, SAVE −0,94 | Giữ 1 tuần |
| Trade unit khách | Box +0,01 đến +0,03 | Hòa |
| Intake time | 2 ngày +0,02 | Hòa |
| Bỏ bán một mã hoặc một cặp khách × mã (21 cách) | đỡ lỗ nhất: bỏ Mango 1 liter ở Super −0,22 | Không |
| 480 cụm dây chuyền × ca × máy trộn × kho × thổi chai | bộ 15 ô đứng đầu (TopSpeed 2 ngang vì game cho hai máy cùng thông số) | Không đổi |
| 64 tổ hợp khuyến mãi ba khách, forecast đi theo | Heavy cả ba +0,01, xấu −0,25 | Hòa, giữ None / Heavy / Heavy |
| Thêm dây chuyền thứ hai (đo trên bộ 13 ô) | còn 19,3% | Không |
| Đệm × lô nguyên liệu, đủ dải | Orange đệm 4,5 lô 0,1: +0,18 \| +0,21 | Dưới 0,2, để dành |
| Đệm × chu kỳ thành phẩm, đủ dải | cao nhất +0,09 mà xấu −0,87 | Không |
| Kiểu đo mức giao (Units / Order lines / Orders) | game khóa ở Round 3 | Không chọn được |

Quét lại 25/12 quanh bộ 15 ô: ngoài việc nâng tiếp hạn dùng của Super (mục 70.3), không ô đơn lẻ nào thêm được 0,2 điểm mà không làm tình huống xấu tệ đi (SAVE hứa 97%: +0,22 nhưng xấu −0,76).

### 70.6 Soát lại theo sách luật mùa trước: VMI với khách, MCC, phí của kho thuê (25/12/2026), KHÔNG đổi số nào trên web

Nguồn: chữ trong sơ đồ của mentor (mục 70.1). Bản năm nay chỉ có tóm tắt tiếng Việt của đội cho ba mục này (`R3_Sales_vmi`, `R3_Ops_moi`).

**a. VMI với khách: lỗ nhỏ, lời có thể lớn.**

- [game] Bật thì game tự đặt Order deadline 14.00 và Pallet, phí €5.000 một năm. Chữ luật mùa trước: "The Fresh Connection can use this information to improve the quality of forecasts"; "The success of VMI depends on several factors, including the type of customer and the available space that customers have in their distribution centers". Không cho con số nào.
- Mentor: "VMI (Sales): ALWAYS YES", vì ít hủy hàng hơn, mức giao cao hơn, sản xuất ổn định hơn.
- Web chỉ tính chỉ số giá, phí và giờ chốt đơn, **không** tính phần dự báo tốt lên. Vì vậy mọi lần quét trước đều ra lỗ nhẹ.
- Đo phần còn thiếu bằng mô phỏng từng ngày (10 mô hình × 120 lần × 6 mã): cho cỡ đơn của khách đó bớt giật x%, lấy tỷ lệ hụt và hủy đưa vào 10 tình huống. **Mức x là giả định, chưa có số game.**

| Bộ 15 ô, đổi thành (TB \| xấu nhất, so với 35,93 \| 34,68) | Không tốt lên | Bớt giật 5% | 10% | 20% | 30% |
|---|---:|---:|---:|---:|---:|
| **VMI cho SAVE** (thay ô chốt đơn 12.00) | −0,06 \| −0,14 | +0,09 \| +0,10 | +0,28 \| +0,39 | +0,66 \| +0,90 | +1,00 \| +1,32 |
| VMI cho cả ba khách | −0,28 \| −0,39 | | +0,27 \| +0,43 | +0,79 \| +1,13 | |
| VMI riêng Convi / riêng Super | −0,10 / −0,12 | | | | |

- Hòa vốn của SAVE: bớt giật khoảng 2%. SAVE lấy hơn nửa doanh thu nên được nhiều nhất cho cùng một khoản phí.
- Phí dòng đơn của kho thuê không đáng kể: SAVE 6,7 dòng mỗi tuần, €519 cả vòng. VMI làm số dòng gấp đôi cũng chỉ mất 0,01 điểm.
- **Đã chốt 25/12: bật cho SAVE** (`notes/R3_phieu_nop.md`). Chỉ số giá SAVE khi đó 0,9753.

**b. MCC: đủ lợi ích tối đa cũng chỉ hòa Conventional.** Các lần quét trước để lợi ích bằng 0. Tính đủ (−5% phân phối, +0,5% giá): 35,97 | 34,72. Được nửa: 35,53 | 34,28. Chưa trừ phí chuẩn bị pallet. Không chọn.

**c. Conventional: một câu luật phải để ý.** Bản mùa trước viết: thuê kho thì không còn phí chỗ và phí người, "Instead, handling costs are incurred for making the pallets available for storage in the outsourced warehouse". Hai cách hiểu:

- Chính là phí nhận €1,25 mỗi pallet và phí xuất, đã tính [suy luận, nghiêng về cách này]: bảng lãi lỗ mùa trước có một dòng tên "Outsourcing Handling", và mentor chỉ nêu ba loại phí (lưu, nhận, xuất).
- Một phí riêng ngoài biểu phí. Lời của Conventional so với tự làm là €23.985, chia 10.597 pallet: **phí thêm trên €2,26 mỗi pallet thì hết lời**. Nếu là 6 phút người cho mỗi pallet: tính lương người cố định thì còn hơn 0,10 điểm, tính giá thời vụ €42 thì thua 0,56.

**SAI, RÚT LẠI 26/12/2026.** Hóa đơn thật có dòng Outsourcing handling €61.356, gồm 6 phút người mỗi pallet (mục 74a). Thuê kho làm mất 0,58 đến 0,89 điểm. Đoạn dưới giữ lại để nhớ mình đã đọc sai thế nào.

**Đã đọc bản năm nay (đội chép từ Info Center > Finished goods warehouse, 25/12/2026): không có phí riêng.** Năm nay câu đó viết lại thành trả phí "for storage and shipment at the outsourced location", tức là chính ba khoản trong biểu phí (lưu €1,30 mỗi pallet mỗi ngày, nhận €1,25 mỗi pallet, xuất €3,00 mỗi order line; hủy €2,50 mỗi lô). Câu "handling costs are incurred for preparing production pallets" chỉ còn ở **MCC**. Vậy cách hiểu thứ nhất đúng [game], và MCC còn kém hơn số đã chấm.

Biểu phí trong model khớp từng số. Số lượng cũng khớp kiểu đếm của game: Round 2 kho thành phẩm 20 order line và 405 pallet mỗi tuần, phương án nộp 533 order line và 10.597 pallet mỗi vòng. Bộ nộp: Conventional €202.575 so với tự làm €226.024 (1.250 chỗ, 3 FTE). Automated 35,17 | 33,84 và MCC (lợi ích để 0) 35,04 | 33,70, đều kém Conventional 35,87 | 34,53 [model].

Còn một điều game không ghi: "per day" là ngày làm việc hay ngày lịch. Phí tràn kho nằm ngay cùng mục, cùng cách viết, và 11 trên 12 số cũ khớp 130 ngày làm việc. Kiểm lại bằng lãi lỗ Round 3. **Đã đóng 26/12: 130 ngày làm việc** (mục 74a).

### 70.7 Kiểm lượt 1 của Gemini (Antigravity, 25/12/2026): KHÔNG đổi ô nào, không đổi model

Gemini làm việc trên gói khóa, chưa xem kết luận của mình. Chấm từng ý trên bộ chốt (35,87 | 34,53):

| Ý của Gemini | Kiểm | Kết luận |
|---|---|---|
| Gỡ SAVE khỏi 20.00 và Proportional | Trả từng ô về cũ: −0,74 và −0,45 | Đúng, đã có trong bộ |
| Hạ 4 ca xuống 3 ca | Về 4 ca: −1,41 | Đúng, đã có trong bộ |
| Hứa hạn dùng riêng từng khách | Tự thấy, trước khi xem kết luận của mình | Trùng hướng, đã có trong bộ |
| Kho Conventional thiếu phí người chuẩn bị pallet | Cùng câu luật ở 70.6c, ngưỡng €2,26 mỗi pallet | Nghi vấn đúng, vẫn phải đọc chữ trong game |
| Cắt đệm nguyên liệu, lời 0,67–1,30 | Xem dưới | Sai phần lớn |
| Thêm máy trộn FMM 4000 cho mã bán chậm | −1,43 tới −1,86; đổi hẳn sang FMM 4000: −1,92 | Sai |
| SMED chia 1,3 chứ không nhân 0,7 | Giờ máy chỉ thêm khoảng 1,5%, 3 ca chịu được tới khoảng 9% (mục 50 đã so tool với kết quả thật) | Không đổi quyết định |

**Đệm nguyên liệu.** Gemini đúng một chỗ: bộ dò của mình khóa sàn, chưa bao giờ thử cắt Pack, PET, Mango, Vitamin C (`scripts/bo-cong-cu-r3.ts`, dòng đặt miền `safetyStockWeeks`). Đã mở ra đo thẳng:

| Cắt 1 tuần | Lời nếu không thiếu hàng | Model (đã trừ thiếu hàng) | Bằng chứng [game] |
|---|---:|---:|---|
| Mango 4.0 → 3.0 | +0,06 | −0,61 | Bốn vòng để từ 3 tuần trở xuống thì hai vòng thiếu nặng: thử R2 (2.5) còn 94,2%, chính thức R0 (3.0) còn 95,3% |
| Pack 3.1 → 2.1 | +0,07 | −0,06 | Chính thức R1 để 2.1, đáy 0,92 tuần, có hàng 100% |
| Vitamin C 5.0 → 4.0 | +0,02 | −0,05 | Hai vòng chính thức đều có ngày về 0 |
| Orange 4.8 → 3.8 | +0,32 | −0,33 | Chính thức R1 để 4.0 thì có hàng 99,7%, R2 để 4.8 thì 100% |

Chỉ Orange đáng tiền, mà lời và lỗ ngang nhau. **Giữ nguyên cả năm.** Lập luận "đáy 1,46 tuần nên Mango còn thừa" của Gemini bỏ sót hai vòng thiếu hàng ở trên.

---

# Hiệu chỉnh theo kết quả thật Round 3 chính thức (26/12/2026): mục 71–79, ĐÃ đổi model trên web

Nguồn số thật: `data/official/TFC_Official_R3_KQ.xlsx` (chép nguyên file CEO gửi), đọc bằng `scripts/build-data-official-r3-kq.ts`, so từng ô với Excel ở `tests/official-r3kq-data.test.ts`.
Đội nộp đúng 15 ô. Game trả **ROI 34,68%** (web lúc nộp đoán 36,25%; đưa số nhà cung cấp thật vào thì 36,30%). Lệch **1,6 điểm**, trong đó khoản xử lý hàng của kho thuê chiếm khoảng 1,65 điểm (mục 74).

| Vòng chính thức | ROI game | Web lúc nộp Round 3 | Web sau hiệu chỉnh | Giấu vòng đó đi rồi đoán (mục 75) |
|---|---:|---:|---:|---:|
| Round 0 | −24,14 | −24,14 | −24,14 | không áp dụng |
| Round 1 | 22,53 | 21,75 | 21,76 | 21,56 |
| Round 2 | 29,38 | 29,73 | 29,51 | 29,68 |
| Round 3 | 34,68 | 36,30 | 34,87 | 35,05 |

Tắt toàn bộ phần này: đặt mọi hệ số trong `BEFORE_R3KQ` (`src/model/assumptions.ts`) → web trở về đúng từng số của bản lúc nộp (đã so 7 vòng, 0 dòng khác). Test: `tests/hieu-chinh-r3kq.test.ts` (18 bài).

## 71. Sản lượng, số mẻ, đổi mã, hỏng máy [game, nhiều vòng]

**a. Sản lượng từng mã** (`prodByObsolete`): lượng nguyên liệu dùng = Σ nhu cầu × BOM × (1 + tỷ lệ hủy của CHÍNH mã đó + phần dùng thêm) + hao khởi động từng mẻ. Khớp 35/35 ô (7 vòng × 5 nguyên liệu). Phần dùng thêm: Round 0 Pack 0,27% / PET 0,97%; Round 1–3 Pack 0,06% / PET 0,54%. Bản cũ nhân một hệ số chung lấy ở Round 0 (1,116) cho mọi mã nên Round 3 thiếu 1,5–3,8% nguyên liệu, tức khoảng €30.000 tiền mua.

**b. Hao khởi động mỗi mẻ** = start-up loss × tốc độ × 1 giờ ÷ lít mỗi cái. Đúng ±3% ở 17/18 ô mã × vòng.

**c. Giờ chạy máy** = (Pack dùng + lít mỗi chai × PET dùng) ÷ tốc độ. Đúng cả 7 vòng, không cộng riêng giờ hao.

**d. Số mẻ làm thật ít hơn lịch** (`batchMadeRate` 2,8, `batchMadeExp` 0,6): phần mẻ làm thật = 1 − e^(−2,8 × (chu kỳ ngày ÷ 5)^0,6).

| Chu kỳ (ngày) | 3 | 4 | 6 | 8 | 10 | 15 |
|---|---:|---:|---:|---:|---:|---:|
| Phần mẻ làm thật | 87% | 91% | 96% | 97,5% | 98,6% | 99,6% |

Game bỏ mẻ khi tồn còn trên mức cần. `Production interval tool` trong game đếm đủ mẻ theo lịch, nên số của tool cao hơn thật một chút (test Chia 1/5/7 vì vậy so với tool ở chế độ đủ mẻ).

**e. Giờ đổi mã** (`changeoverSumRule`): mỗi mẻ = 0,725 × (formula changeover + size changeover) × 0,7 nếu bật SMED. Bốn vòng chính thức cho 0,730 / 0,721 / 0,729 / 0,722.

**f. Nước:** €343,3 mỗi mẻ, đúng cả 7 vòng. Bản cũ sai vì đếm 125,7 mẻ, game làm 110,9.

**g. Hỏng máy** (`toleranceQualityOnly`): số giờ hỏng của game **đã gồm** giờ bảo trì. Dây chuyền Narrow (TopSpeed 1) KHÔNG hỏng nhiều hơn khi bao bì High: 0,051 giờ mỗi giờ chạy so với 0,057 của Swiss Fill 1.

**h. Bồn:** số lần giao bồn xấp xỉ (số mẻ + số bồn dùng) ÷ 2. Web dùng một hệ số 1,176 cho cả dòng, tính từ ba vòng.

## 72. Khuyến mãi: cùng mức thì các vòng ra cùng nhu cầu [game] (`promoActualRule`)

Khách × mã × mức đã chơi thì lấy thẳng nhu cầu thật. SAVE Heavy so với Light: ×1,084 đến ×1,095. Convi Heavy: ×1,082 đến ×1,089. Super None thấp hơn Light chút ít. Round 2 và Round 3 cùng mức thì lệch nhau không quá 0,3%. Mức chưa chơi (ví dụ Super Heavy) vẫn theo khoảng trong Info Center [ước lượng].

## 73. Phí hủy hàng đi theo số pallet [game] (`scrapPerPallet` 48,7)

Costs of scrap = €5.404 + €48,7 × số pallet hủy. Bảy vòng, sai số €1.100. Đây là phí **tiêu hủy**; giá trị hàng bị hủy nằm trong tiền mua và tiền sản xuất bù (đúng ý mentor: "cost dùng để hủy hàng, chứ không phải giá trị").

## 74. Kho [game]

**a. Phí xử lý hàng của kho thuê** (`outsourceFgPrepMinutes` 6). Round 3 thật: `Outsourcing pallet locations` €202.038 + `Outsourcing handling` **€61.356** = €263.394. Web lúc nộp tính €202.575.

- Phí chỗ: 1.195,49 pallet × €1,30 × **130 ngày làm việc** = €202.038, khớp tuyệt đối. Nghi vấn "130 hay 182 ngày" đã đóng.
- Phí xử lý = pallet **từ xưởng** × (€1,25 phí nhận + 6 phút × €42 mỗi giờ = €4,20) + dòng đơn × €3,00 + pallet hủy × €2,50 = 10.877 × 5,45 + 517 × 3 + 231 × 2,5 = €61.409. Lệch 0,09%. [suy luận từ định mức game, một điểm đo]. Automated và MCC cùng cách tính, đắt hơn.
- **Mình đã có hai dấu hiệu mà không kiểm tới cùng:** mục 70.6c đã tính "phí thêm trên €2,26 mỗi pallet thì hết lời" và sách luật mùa trước có câu "handling costs are incurred for making the pallets available". Kết luận "năm nay không có phí riêng" ở 70.6c là **SAI, rút lại**.
- Giữ kho nhà với đúng đường tồn thật Round 3: khoảng 1.300 chỗ, 3 người = €230.500–241.900. Thuê mất thêm **€21.500–32.900, tức 0,58–0,89 điểm ROI**.

**b. Giờ công kho thành phẩm** = 20 + 0,1 × pallet nhập + 0,1 × pallet soạn + dòng ÷ 6 + 0,1 × pallet hủy + 0,1 × (pallet tràn đi + pallet tràn về) (`fgOverflowReturnMove`). Đơn đóng Box: phần lẻ soạn theo lớp trước (`pickLayersFirst`). Round 1: 113,5 so với 115 giờ. Round 2: 124,7 so với 124.

**c. Kho nguyên liệu** không tính công chuyển pallet tràn. Bốn vòng: 71,9 / 61,6 / 69,5 / 69,5 so với 72 / 59 / 69 / 70 giờ.

## 75. Kiểm giấu một vòng

Dựng bộ hiệu chỉnh từ hai vòng, đoán vòng thứ ba. Tổng lệch ROI ba vòng: bản cũ 2,75 điểm → **1,64 điểm**. 16 dòng tiền khá lên, 4 dòng tệ đi (vốn đầu tư 31,7 → 35,7 nghìn; tồn kho 35,5 → 40,9; tiền chỗ kho thuê 0,6 → 8,2; thời vụ kho thành phẩm ngang). Sai số nên kỳ vọng cho một vòng mới có cách chơi gần Round 1–3: **khoảng 0,3–1,0 điểm ROI**.

## 76. Đã thử và BỎ: gộp phần hụt giao của ba vòng

Round 3 giao cao hơn web đoán (Super 98,0 so với 96,8; SAVE 98,1 so với 97,6; Convi 98,9 so với 99,0). Thử một hệ số chung cho phần hụt (0,9175) thì khi giấu vòng tổng lệch lãi tăng từ €45 nghìn lên €65 nghìn. Mỗi khách chỉ khoảng 170–180 dòng đơn mỗi vòng nên lệch 1 điểm nằm trong may rủi. **Mức giao vẫn neo Round 2 thật** (`src/model/neoR2.ts`), không đổi.

Cũng thử lại hai hệ số tuổi hàng với ba vòng: bộ cũ (4; 0,5) vẫn tốt nhất, giữ. Hủy từng mã phần lớn ngẫu nhiên (Mango PET cùng đệm 2, chu kỳ 10: Round 2 hủy 3,5%, Round 3 hủy 7,2%). Hai mã nhỏ tăng đệm lên 3 tuần thì hủy thật tăng 1,5 lần, web chỉ tính 1,0–1,1 lần: **để là rủi ro đã biết, một vòng chưa đủ kết luận**.

Luật hạn dùng riêng từng khách (mục 70.1) **được game xác nhận**: giá trị hủy thật €2.137 mỗi tuần, luật từng khách ra €2.192, luật "khách khó nhất" ra €5.327.

## 77. Web chạy hai chuỗi (`src/model/neoVong.ts`, công tắc `neoVong`)

- **Chuỗi A** neo Round 0 như cũ: bộ Round 0 vẫn đúng từng số của sheet.
- **Chuỗi B** hiệu chỉnh theo số thật Round 1–3. Mọi hệ số **tính lúc chạy** từ `roundsPlayed` trong dữ liệu, không gõ tay: phần dùng thêm, giờ đổi mã, dao động tải (0,220 thay vì 0,269), trần đạt kế hoạch (0,950), giờ hỏng, tuần tồn từng mã, tồn nguyên liệu, số pallet và dao động của hai kho; rồi mới nhân hệ số cho dòng tiền còn lệch.
- Trộn theo mức đạt kế hoạch của chuỗi A: từ 86% trở lên dùng hẳn B, từ 80% trở xuống dùng hẳn A, ở giữa trộn dần. Bộ nào B đã đạt 91% thì chắc chắn dùng B (kiểm 18.000 bộ ngẫu nhiên, 0 lần sai) nên khỏi chạy A.
- Vòng mới: thêm kết quả thật vào `roundsPlayed` là bộ hiệu chỉnh tự tính lại.
- Hệ quả: với bộ gần cách chơi hiện tại, "bản thận trọng" bằng bản chính khi giao kém hơn Round 2.

## 78. Hạn dùng riêng từng khách: game đã xác nhận, và phần hụt CỘNG THÊM của khách đòi tươi nhất (26/12/2026): ĐÃ đổi model trên web

### 78.1 Hai bằng chứng độc lập từ Round 3 thật [game]

Round 3 là vòng đầu tiên ba khách hứa khác nhau (76 / 72 / 68).

1. **Tiền hủy.** Giá trị hàng hủy thật €2.137 mỗi tuần. Luật "mỗi khách một giới hạn" ra €2.192; luật "khách khó nhất" ra €5.327.
2. **Độ tươi hàng từng khách nhận** (Attained shelf life, bảng khách × mã). Chai PET, lấy Super trừ SAVE:

| Mã | R1 (hứa bằng nhau) | R2 (hứa bằng nhau) | R3 (Super 76, SAVE 68) |
|---|---:|---:|---:|
| Orange PET | −1,0 | −1,5 | **+0,6** |
| C-power PET | −0,9 | −0,3 | **+2,4** |
| Mango PET | −0,7 | −1,1 | **+2,0** |

Hàng già bị đẩy sang khách dễ tính đúng như luật. Test: `tests/choi-lai-r3.test.ts`.

### 78.2 Web khen quá tay khi hứa trên 80%: đã sửa (`shelfOwnByStock` 1)

- **Lỗi:** phần hụt riêng của khách đòi tươi chỉ đo ở đệm Round 2 rồi **nhân** vào. Đệm dày hơn, hoặc khách khác hạ thấp hơn, thì phép nhân làm phần này nhỏ đi. Mô phỏng thẳng cả bộ thì ngược lại: kho còn hàng nhưng quá già với Super, xưởng thấy còn hàng nên không làm thêm.
- **Sửa:** đo lại ở 4 mức đệm × 3 chu kỳ × 4 mức hứa mỗi mã (`shelfOwnBy` trong `do_nhay_r2.json`), dạng phần **cộng thêm**, đơn vị là mức hụt của chính khách đó ở Round 2.
- Đổi 2 dòng của Round 3: giao Super 96,80 → 96,76%; ROI 34,87% không đổi. Round 0, 1, 2 không đổi số nào.

ROI cơ sở của bộ Round 3 giữ kho nhà, web trước sửa, web nay, và mô phỏng thẳng (%):

| Hứa Super / Convi / SAVE | Web trước | Web nay | Mô phỏng thẳng | Lời thêm so 76/72/68: web nay / thẳng |
|---|---:|---:|---:|---|
| 76 / 72 / 68 (đã nộp) | 35,43 | 35,42 | 35,00 | |
| 80 / 68 / 66 | 35,95 | 35,90 | 35,55 | +0,48 / +0,55 |
| **82 / 68 / 66** | 36,18 | 36,07 | 35,69 | **+0,65 / +0,69** |
| 85 / 68 / 66 | 36,43 | 36,04 | 35,50 | +0,62 / +0,50 |
| 85 / 67 / 64 | 36,44 | 36,06 | 35,59 | +0,64 / +0,59 |

**Đọc:** lời lớn dần tới khoảng 82% rồi phẳng. Hứa 85% không thêm gì mà Super chỉ còn giao 94,8–95,2%. Khớp lời mentor "đừng lệch quá mạnh". Đưa Super lên đầu luật chia hàng thì 85% đỡ hơn (35,72–35,78 theo mô phỏng), chênh với 82% dưới 0,1 nên coi như hòa.

### 78.3 Công cụ mới

- `scripts/kiem-thang.ts <pa.json> …`: chấm một bộ bất kỳ bằng mô phỏng từng ngày, in cạnh số web (4 giây). **Bộ nào đổi nhiều ô cùng lúc thì chạy cái này trước khi chốt.** `tuoi` in độ tươi game và mô phỏng 3 vòng: 45 ô, lệch tuyệt đối trung bình 1,17 điểm.
- `scripts/choi-lai-r3.ts`: bốn bảng "chơi lại Round 3" dùng trong `OFFICIAL_R3_ANALYSIS.md`. Bộ chơi lại: `notes/R3_choi_lai.json`.

### 78.4 Công thức của mentor thử trên số của mình [game]

| Mentor viết | Số của mình | Kết luận |
|---|---|---|
| CI hạn dùng: Super 0,009, Convi 0,003, SAVE 0,003 mỗi 1% | Bảng CI năm nay ra đúng 0,009 / 0,003 / 0,003 | Khớp. Vì vậy chỉ Super đáng nâng |
| SMED chia 1,3 (còn 77% giờ) | Hệ số giờ đổi mã mỗi mẻ: R0 không SMED 0,730; R1–R3 có SMED nếu nhân 0,7 ra 0,721 / 0,729 / 0,722; nếu chia 1,3 ra 0,656 / 0,663 / 0,658 | Năm nay là nhân 0,7. Giữ web |
| Đệm = Z × √chu kỳ × hằng số từng mã, sai dưới 0,2% | Ba vòng, sáu mã: hằng số dao động 6–23% | Không dùng một mình được: mức giao một vòng là một lần may rủi. Mô phỏng từng ngày tốt hơn |
| Mã nhỏ làm thưa (kiểu ABC) thì hủy nhiều | R3: Mango 1 liter 13,3%, C-power PET 11,7%, Mango PET 7,2% | Đúng là hủy nhiều. Nhưng làm dày hơn (5–8 ngày) mất giờ đổi mã ở 3 ca, web chấm kém 0,0–0,3 điểm. Giữ 10 ngày |
| Thổi PET "in basic variant, it doesn't work" | OP +€231.732 nhưng Investment +€728.636: ROI −0,70 | Khớp |
| "Difference in performance is stack of small improvements" | Bốn việc nhỏ (lô cam, VMI cam, quality, giờ chốt SAVE) cộng +0,53 | Khớp |

## 79. Round 3 chấm quy luật cũ, lật từng ô, nhu cầu lệch (26/12/2026): KHÔNG đổi model

Bản đọc được: `OFFICIAL_R3_ANALYSIS.md`. Công cụ: `scripts/quy-luat-r3.ts` (có test), `scripts/chia-cong-r3.ts` → `notes/R3_so_lieu_phu.json`, `scripts/bao-cao-r3kq.ts` dựng bản phân tích.

### 79.1 Quy luật viết trước khi có số Round 3, nay bị thử [game]

| Quy luật | Round 3 ra | Kết luận |
|---|---|---|
| Đạt kế hoạch = 95% × (1 − làm thêm ÷ giờ ca) × sẵn hàng | 6 ô mới lệch TB 0,30 điểm, lớn nhất 0,42 | Đúng |
| Khách chốt đơn muộn hụt nhiều | SAVE trừ Super: +1,50 / +1,52 / +1,83 (chốt 20.00) → −0,25 (14.00) | Đúng hướng; ba ô đổi cùng lúc nên không tách được công |
| Phí "mỗi ngày" là 130 ngày | Tràn kho 129,5 ngày; lưu kho thuê €1,3005 mỗi pallet mỗi ngày | Đúng |
| Xưởng bù hàng chậm | 30 chuỗi: tuần 1–3 +0,08, tuần 4–6 +0,51, p = 0,009 | Đúng |
| Hàng bị loại vẫn trả tiền | 5/5 nguyên liệu | Đúng |
| Số mẻ trộn | 646,9 mẻ, lệch +0,57% | Đúng |
| Cắt đệm là hụt hàng | Orange 1L 3,1 → 2,3 tuần: hụt 3,1 → 2,2%. Orange PET 2,1 → 1,7: 1,1 → 0,7%. Mango 1L 1,8 → 3,0: hụt 6,7 → 1,6% nhưng hủy 8,8 → 13,3%. C-power PET 2 → 3: 4,4 → 2,0%, hủy 7,6 → 11,7% | **Nói lại:** đúng với mã nhỏ làm thưa; mã lớn làm 3–6 ngày một lần thì không |
| Luật ưu tiên khách | Hụt so với trung bình R0–R2: SAVE ×0,95, Convi ×1,23, Super ×0,93 (khách xếp cuối cũng đỡ) | **Chưa rõ.** Mục 69 viết "có tác dụng thật" là quá chắc |

### 79.2 Lật từng ô của phiếu nộp [model]

- 14 trên 15 ô đáng giữ. Lớn nhất: 3 ca +1,41 · đệm Orange 1 liter 2,3 +1,06 · SAVE VMI +0,68 · Super hạn 76 +0,45. Ô duy nhất âm: thuê kho −0,56.
- Chạy đủ 512 cách bật tắt chín việc: cao nhất 35,05%, là đủ chín việc trừ thuê kho.

### 79.3 Nhu cầu lệch so với forecast [model]

- Forecast để 0%: trung bình thì 4 ca chỉ hơn 3 ca từ khoảng +6% nhu cầu; lúc xấu nhất thì từ +3%.
- Nâng forecast theo thì 3 ca vẫn nhỉnh hơn: nhu cầu +10%, forecast +10% ra 38,88% so 38,19%. Câu cũ "hai bên ngang nhau" (38,46 so 38,33) là số của model trước.
- **Vậy thấy nhu cầu tăng thì nâng forecast trước, đổi số ca sau.**

### 79.4 Cách đọc web ở Round 4

- Bộ do chính web dò ra thì trừ khoảng 1 điểm [suy luận]: Round 2 thật thấp hơn đoán 2,87, Round 3 thấp hơn 1,57, vì máy dò luôn chọn đúng chỗ web lạc quan.
- Hơn nhau dưới 0,2 điểm là hòa. Khoản nào chưa có hóa đơn thật thì coi như chưa biết giá.
