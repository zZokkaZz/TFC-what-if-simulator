# Bài học từ Round 2 để quyết Round 3 (19/12/2026, cập nhật 22/12)

> **Chưa phải kế hoạch R3.** Chưa có file R3, nên chưa biết bảng CI, giá NCC và lựa chọn mới của R3.
> File này gom những gì R2 đã dạy, kèm số, để khi có file R3 thì quyết nhanh và tránh lặp lỗi.
>
> Nhãn nguồn:
> - **[game]**: số chép từ `data/official/TFC_Official_R2_KQ.xlsx` (qua `src/data/official/round2_results.json`, đã có test so từng ô).
> - **[model]**: số do simulator tính.
> - **[suy luận]**: phép tính trên số game.

## 0. Model đã đổi gì (19/12) — đọc số model R3 thế nào

CEO giao "thấy hợp lí nhất thì làm". Claude bật 5 sửa có bằng chứng; tất cả nằm trong `COEFFS` (ASSUMPTIONS 56–62):

| Sửa | Bằng chứng | Ảnh hưởng khi đọc số R3 |
|---|---|---|
| SL khách gộp theo **dòng đơn**, không theo đơn vị bán | 6 round; dự báo từ SL SKU thật RMSE 1,22 → 0,27 điểm | Model hết báo SL SAVE / Super cao hơn thật 1,3–2,4 điểm |
| Other = €67.750 + 3% × contracted | 6 round, ±€0,3 | Bán thêm €100k thì chi phí chung +€3k |
| Energy = €0,030 × lít đóng chai | 6 round, 3 dây chuyền | Máy nhanh hơn không tiết kiệm điện; điện theo lít |
| Dòng Raw materials inspection = 2 giờ × €42 × dòng nhận hàng | official R1 + R2, ±€2 | Bật kiểm NL có giá thật (R2 €5.403) |
| Bán thêm khi đổi promotion = luật sheet | 9/9 cặp R2 nằm trong khoảng | Heavy: nhu cầu +7–8% (game R2 +6,7% khi Super không khuyến mãi) |

- **Không bật** hệ số deadline official 0,0028: đó là phần bù cho lỗi gộp SL.
- **22/12 sửa thêm 4 lỗi** (ASSUMPTIONS 63): tồn kho TP theo ngày, hàng hủy, tồn NL khi NCC trễ, giờ changeover. Tổng độ lệch các dòng tiền qua 4 round giảm 26%.
- **Lệch còn lại** (official R1 / R2, model − game, số NCC thật):

| Dòng | R1 | R2 | Đọc model R3 thế nào |
|---|---|---|---|
| ROI | −1,16 điểm | +0,66 điểm | Độ lệch khi **đã biết** kết quả, không phải sai số dự báo. Dự báo lúc nộp từng lệch −4,09 (R1) và +2,87 điểm (R2) → chừa 3–4 điểm |
| SL Convi | −1,2 điểm | −1,5 điểm | Cộng khoảng 1,3 điểm trước khi chọn SL hứa |
| SL SAVE / Super | −0,3 / −0,2 | +0,2 / −0,1 | Khớp; vẫn chừa biên |
| Costs of scrap | +€10,9k | +€4,0k | Model hơi cao |
| Stock (vốn) | +€11,7k | −€4,2k | Dùng được |
| Overflow kho TP | −€1,3k | −€5,3k | Model hơi thấp |
| Outbound flex | +€8,3k | −€10,3k | Ngược chiều hai round: đừng tin |
| Inbound flex | −€6,2k | −€6,9k | Cộng khoảng €6,5k |
| Mua nguyên liệu | −€1,4k | −€19,9k | Khi Heavy, cộng thêm 1–2% |

- Nguồn: `scripts/backtest-all.ts`, mặc định 22/12.
- **Bước nhảy R1 → R2:** game +6,85 điểm; model trước 22/12 +7,25; sau 22/12 +8,67. Bản mới khớp từng round hơn nhưng đoán bước nhảy kém hơn (chủ yếu ở phạt SAVE và vốn tồn). Quyết R3: chạy cả hai bản (`BEFORE_2212`), chọn phương án thắng ở cả hai.
- Cách cũ (mọi công tắc = 0) cho ROI official R1 22,40% (game 22,53%) là nhờ lỗi bù nhau, R2 thì lệch +2,42 điểm.

## 1. Service level hứa với khách — chỗ R2 mất nhiều nhất

- **R2 [game]:** SAVE hứa 96%, giao 95,0% → phạt −€53.581.
  - Model lúc nộp báo SAVE 97,3% và thưởng +€43k (cả 3 khách).
  - Lệch thưởng/phạt −€81.848 ≈ −2,2 điểm ROI.
- **Nguyên nhân:** lỗi gộp SL (đã sửa). Đưa SL SKU thật vào model cũ vẫn ra SAVE 97,37%.
- **Luật phạt / thưởng [game, đã xác minh]:**
  - phạt = 2 × độ tụt CI theo bảng, trần 0,30;
  - thưởng = ½ × độ tăng CI theo bảng.
  - Phạt nặng khoảng 4 lần thưởng cho cùng 1 điểm SL (nếu bảng CI dốc đều) → **hứa thấp hơn mức giao kỳ vọng thì lợi hơn**.
- **Ngưỡng hòa vốn [suy luận]:** bảng CI SAVE (R0) là 0,9978 / 1,0088 / 1,0253 tại 95 / 96 / 97%. Giữa hứa 95 và 96, mức giao hòa vốn ≈ **95,7%** (đã tính Other 3%):
  - nếu biết chắc mức giao: từ 95,7% thì hứa 96;
  - thực tế mức giao còn lệch: sai số 0,8 điểm thì cần dự báo ≥ 95,9%, sai số 1 điểm ≥ 96,0%, sai số 1,5 điểm ≥ 96,2%; dưới đó hứa 95.
  - Khi có bảng R3 phải tính lại với bảng mới.
- **SAVE "nếu" [suy luận, giữ lượng và chi phí R2]:**

| Kịch bản | ROI |
|---|---|
| Hứa 95, giao 95 | 30,09% |
| Hứa 96, giao 96 | 30,83% |
| Hứa 96, giao 97 | 31,38% |

- **Dùng model R3:**
  - SL khách model (22/12): SAVE / Super lệch trong ±0,3 điểm; Convi thấp hơn thật 1,2–1,5 điểm.
  - Sai số SL SKU còn ±1–2,5 điểm → chừa biên ít nhất 1 điểm giữa SL model và SL hứa.

- **Cắt safety stock TP đúng lúc bật Heavy [suy luận]:** bốn SKU bị cắt (C-power 1L, C-power PET, Mango PET, Mango 1L) gây 83% cú tụt SL của SAVE.
  - Nếu bốn SKU giữ SL của R1 thì SAVE khoảng 96,2%, không bị phạt. Đây là cận trên: model chỉ thấy tác động nhỏ.
  - Cả bốn lần cắt chỉ bớt €12.799 vốn tồn.
- **Mức hứa tốt nhất nếu giao y như R2 [suy luận]:** Super 97, Convi 98, SAVE 95 → thêm €36.863, gần 1 điểm ROI.

## 2. Promotion và forecast

- **R2 [game]:** Heavy cho Convi / SAVE.
  - Nhu cầu thật 442.111 / tuần; đội nhập forecast 434.910 (+5%); thiếu 1,63%.
  - Doanh thu hợp đồng cao hơn model lúc nộp €72k (+1,9 điểm). Đây là phần bù lại lớn nhất.
- **Biến động nhu cầu tăng mạnh** [game, CV 26 tuần R0 → R2]:
  - Orange 1L 0,70 → 0,85; C-power 1L 0,61 → 0,88; Orange PET 0,46 → 0,61.
  - Heavy làm đơn dồn cục → cần safety stock cao hơn và kho chịu đỉnh.
- **Model mới:** chọn Heavy thì nhu cầu +7–8%, ô gợi ý forecast +5% (+10% với SKU nào ≥ +7,5%).
- **Bài học:** Heavy bán được, nhưng cái giá là biến động. Phải tính chung với SL hứa (mục 1) và kho (mục 4), không tính riêng.

## 3. Mua hàng — hạ cam kết giao hàng của NCC

- **R1 → R2 [game]:** 4 NCC hạ cam kết tổng 18 điểm, độ đúng hẹn thật giảm tổng 31 điểm (×1,72).

| NCC | Cam kết | Đúng hẹn thật |
|---|---|---|
| Pack | 87 → 82 | 80,6 → 74,2 |
| PET | 93 → 88 | 89,3 → 79,4 |
| Orange | 88 → 85 | 78,0 → 71,6 |
| Vitamin C | 90 → 85 | 87,2 → 78,9 |
| Mango | 98 → 98 | 96,7 → 96,7 |

- Hàng vẫn đủ: availability 99,9% (Vitamin C 98,4%). Lần này cược hạ cam kết ổn.
- Nhưng đừng giả định "hạ 1 điểm thì mất 1 điểm". R1 Squeeze giao kém ×2,7 khi hạ.
- **Rejection [game]** tăng ở bao bì: Pack 3,5 → 6,0%, PET 2,8 → 5,4%. Chỉ riêng tỷ lệ loại thật làm mua NL +€12.168 (ROI model −0,48 điểm).
- **Bật kiểm NL** có giá €5.403 / round [game]. Lợi ích chưa đo được: chưa có đối chứng.
- **PET giao 39,1 lần / round [game]**, model chỉ 27,6–32,3 → model thiếu phí nhận hàng và giờ kho NL cho PET.

## 4. Kho thành phẩm — tràn theo ngày đỉnh, không theo trung bình

- **R2 [game]:** tràn kho TP €18.656, model chỉ €3.332. Lý do: kho đầy theo **ngày đỉnh**.
- **Đường tồn theo ngày của game [suy luận]** (tồn tuần × nhu cầu ÷ đv / pallet):
  - TB 1.259 pallet (game usage 1.268);
  - đỉnh 1.985 pallet ngày 68;
  - 40 ngày vượt 1.425 chỗ;
  - ước phí tràn €20.562.
  - Cách này cho official R1: €8.994 vs game €13.871.
- **Thử số chỗ kho TP trên đường tồn thật [suy luận]**, €100 / chỗ / round + €3 / pallet / ngày tràn:

| Số chỗ | Tổng phí (chỗ + tràn) |
|---|---|
| 1.325 | €168.000 |
| 1.375 | €164.829 |
| **1.425 (R2)** | €163.062 |
| 1.475 | **€162.791** |
| 1.525 | €163.652 |

  → 1.425–1.475 gần tối ưu. Thêm chỗ không đáng; giảm đỉnh mới đáng (lô nhỏ hơn, Heavy ít dồn hơn).
- **Giờ kho TP [game]:** đỉnh 91,78 giờ công ngày 104 (3 FTE ≈ 24 giờ / ngày); thời vụ xuất €36.857.
  - Model thấp ở R2 (€23k).
  - Đỉnh giờ trùng lúc Orange 1L tuần 21 khách đặt 465.000 (×3,5 tuần thường).
- **Dùng model R3 (22/12):** đỉnh tồn theo ngày đã sửa, tràn kho TP chỉ còn thấp hơn thật khoảng €1–5k. Thời vụ xuất vẫn chưa tin được: R1 model cao hơn €8k, R2 thấp hơn €10k.

## 5. Dây chuyền, máy trộn, chi phí chung

- **Điện theo lít [game, 6 round]:** R2 chạy ít giờ hơn R1 (84,6 vs 93 giờ / tuần) mà điện tăng €199.884 → €218.028, vì máy nhanh đóng nhiều lít hơn.
- **Other theo contracted:** doanh thu R2 tăng → Other €198.257 (R1 €179.933).
- **Nước:** game 108,5 lô × ~€343 / lô; model 117,7 lô (cao 8%). Số lô thật thấp hơn lý thuyết, cơ chế chưa rõ.
- **Adherence** game 94,3% vs model 90,6% (official R2, mặc định 22/12): model thận trọng về khả năng theo kế hoạch.

## 6. Lựa chọn MỚI trong Inbox R2 — cần thông tin R3 mới quyết được

- **Tự thổi chai PET [game, Inbox R2]:**
  - Inbox nói phôi giá ½ chai, chiếm 1/10 chỗ.
  - PET R2 €363.015, trong đó vận chuyển €154.396. Riêng nửa tiền vật tư là €104.310 ≈ 2,8 điểm ROI **gộp**.
  - Chưa có phí module, vốn, công suất, điện, lỗi → **thiếu dữ liệu**. Đây là cơ hội lớn nhất nếu phí module thấp.
- **Các lựa chọn khác:** VMI khách, MCC, supplier development, VMI NCC, promotion horizon, thuê ngoài kho TP. Chưa có luật / số (OFFICIAL_R2_ANALYSIS mục 11).
- **Công thức chọn đầu tư [suy luận]:** để ROI cao hơn R2, mỗi €100.000 vốn thêm phải mang về > €29.382 lợi nhuận thêm trong round.

## 7. Thứ tự khi có file R3

1. Đọc file R3 vào repo (bảng CI, giá NCC, lựa chọn mới), `npm run verify`.
2. **SL hứa:** tính lại ngưỡng hòa vốn với bảng CI R3 (mục 1), chừa biên 1 điểm.
3. **Promotion:** cân Heavy (doanh thu) với biến động → safety stock và kho (mục 2, 4).
4. **NCC:** không hạ cam kết thêm khi đúng hẹn đã 72–79% (mục 3).
5. **PET tự thổi:** đọc Info Center R3 và tính hòa vốn.
6. Đọc số model theo bảng lệch ở mục 0.

## 8. Bổ sung sau khi kiểm bài của Gemini (22/12)

Chi tiết và bằng chứng: `notes/gemini_R2_kiem_lai.md`.

- **Order deadline SAVE 20.00 → 17.00 là ô đáng thử nhất chưa ai đụng.** Bảng CI R2 chỉ mất 0,003. Mức giao tăng bao nhiêu thì chưa chắc (model 0,45 điểm; so cùng SKU giữa SAVE và Super gợi ý tới 1,5–1,8 điểm).
- **Frozen period:** sáu round đều để 3 tuần. Game cho 1–6. Model chưa tính ô này: đổi mà số đứng yên không có nghĩa là không ảnh hưởng.
- **Tính theo cặp:** hạ cam kết NCC đi cùng safety stock nguyên liệu; Heavy đi cùng forecast, safety stock và mức hứa.
- **Kiểm hàng và TopSpeed 1 bị trùng thời điểm:** chưa biết cái nào làm Pack / PET bị loại nhiều hơn.
- **PET lot 0,1:** không coi là lời 0,20 điểm. Game giao mỗi lần khoảng 6 xe.
