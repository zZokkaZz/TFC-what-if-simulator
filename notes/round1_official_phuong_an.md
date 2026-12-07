# Round 1 CHÍNH THỨC — phương án chốt (lệnh 2, 03/12/2026)

> **Luật số 1.** Cột "R0 [game]" chép từ file official (baseline web = đúng sheet). **Mọi số khác (ROI, SL, chi phí kỳ vọng, CI kỳ vọng) là ƯỚC LƯỢNG của model**, chưa kiểm bằng kết quả official.
> Bộ quyết định dạng máy đọc: `notes/round1_official_patch.json`. Chạy lại: `OFFICIAL=1 npx tsx scripts/eval.ts "$(cat notes/round1_official_patch.json)"`.

## Cập nhật 07/12 — sau phản biện Antigravity (đọc trước)

Chi tiết: `notes/phan_bien_antigravity_ketqua.md`. ASSUMPTIONS mục 38.

- **Model sửa 6 chỗ.** Lớn nhất là phí vận chuyển NCC mới thiếu 10,5% phí hành chính (luật Info Center, kiểm bằng trial R2). Các mục 0–13 bên dưới là **số trước khi sửa** (03/12). Số mới của bảng điền hiện tại: ROI **17,98%**, thận trọng **16,42%**, SL trượt 2 điểm 16,09%, tệ nhất 13,87%, bi quan kết hợp 12,92%.
- **Đề xuất v3 (chờ đội chọn)**, patch `notes/round1_official_patch_v3.json`. ROI **18,41%**, thận trọng **16,83%**, tệ nhất **14,18%**, bi quan kết hợp **13,32%**: hơn bảng hiện tại ở mọi kịch bản. Chỉ đổi 7 ô:
  - PET: **giữ L'astique** (không đổi sang Transparant), trade unit Pallet → **FTL**, payment 4 → **8**. CI kỳ vọng 0.9548.
  - Squeeze (Orange): trade unit IBC → **Tank**, agreed reliability 88 → **90**. CI kỳ vọng 0.9601.
  - Supply Chain: Orange lot size 0.3 → **0.5**.
  - Operations: kho NL 750 → **500** chỗ; RM inspection **Yes** cho Bio Mango (Mango) và C Plus Plus (Vitamin C).
- **Không đổi:** Squeeze và C Plus Plus vẫn đổi NCC; kho TP vẫn 3 FTE (tốt nhất ở mọi giả định đã thử); SL hứa 92%.
- **Checklist trong file 05 của Antigravity có lỗi, không làm theo:** chỉ có 1 dây chuyền, giữ Swiss Fill 1 (không "TopSpeed 1 + Swiss Fill 2"); không có "Lemon"; Mango đi IBC; số reliability ghi sai. Dùng checklist mục 9 bên dưới.
- Nếu đội chọn v3: Claude cập nhật lại bảng điền mục 8, bảng kỳ vọng mục 7 và prompt Chrome mục 12 (thêm Calculate cho L'astique FTL / pay 8 và Squeeze Tank / 90%).

## 0. Tóm tắt (đọc 1 phút)

| ROI (model, ước lượng) | Phương án chốt | R0 [game] |
|---|---|---|
| Chính | **18,5%** | −24,1% |
| Thận trọng | **17,0%** | |
| SL thật thấp hơn model 1 / 2 / 3 điểm | 17,7% / 16,6% / 14,6% | |
| Tệ nhất khi lật 1 trong 19 giả định chưa kiểm | **14,4%** (độ dốc SL theo năng lực 0,1) | |
| Bi quan kết hợp (4 giả định xấu cùng lúc) | 13,5% | |

**Đổi gì (chi tiết mục 8):**
- **Operations:** 3 → 4 ca, PM A little, training Yes, SMED Yes, Increase speed Yes. Kho NL 1.700 → 750 chỗ, FTE 3 → 2, intake 5 → 3 ngày. Kho TP 1.200 → 1.450 chỗ, FTE 5 → 3. Máy trộn, dây chuyền giữ (khóa).
- **Supply Chain:** production interval 15 → 4 / 5 / 15 / 8 / 10 / 10 ngày. SS TP 2 → 2,8 / 2,5 / 2 / 2 / 2,5 / 2,1 tuần. Lot NL nhỏ cho PET và Orange (0,3 tuần), SS NL theo NCC mới.
- **Purchasing:** đổi 3 NCC (PET → Transparant, Orange → Squeeze, Vitamin C → C Plus Plus). Payment term 8 tuần cả 5. Trade unit lớn (FTL, IBC). Hạ cam kết reliability tối đa 5 điểm.
- **Sales:** SL hứa 90 → 92% cả 3 khách. Shelf life 75 → 68% (Convi 65% là thí nghiệm). Payment term khách → 1 tuần.

**ROI đến từ đâu:** phạt SL R0 −€955.744 [game] thành thưởng +€127.995 (model), chênh +€1,08M. Phần còn lại: NCC rẻ hơn, kho rẻ hơn, ít thuê ngoài, ít hàng hủy.

**Rủi ro lớn nhất:** ROI dương nhờ SL khách ~95,7% (model). Mắt xích "năng lực dây chuyền → plan adherence → SL" chưa kiểm ở official. SL thật thấp hơn model 4 điểm → ROI ~7%; 5 điểm → −3% (mục 4.4).

**Thí nghiệm kèm (mục 5):** Mango cam kết 96 → 98%, Mango quality Poor → High, Convi shelf life 65%. Tốn tổng 0,38 điểm ROI thận trọng. Thêm 6 phép thử miễn phí có sẵn trong phương án.

**Việc đội cần làm:**
1. Merge PR. Trên web: tải lại bỏ cache (Ctrl/Cmd + Shift + R).
2. Chạy prompt Claude in Chrome ở mục 12 **trước khi nhập**: đo CI đúng bộ điều khoản, xem có phí hủy hợp đồng NCC không, xem dây chuyền có nút Select không.
3. Nhập theo bảng mục 8, theo checklist mục 9. Ghi CI game hiện ra vào web. ROI web phải ≈ 18,5%.
4. Có kết quả R1: đối chiếu bảng kỳ vọng mục 7, đọc thí nghiệm mục 5, làm theo HANDOFF mục 6.

## 1. Cách làm

**Công cụ (trong repo):**
- `scripts/optimize-official.ts`: tìm kiếm cục bộ lặp (leo đồi + xáo trộn ngẫu nhiên) trên 775 nước đi. Gồm mọi ô cho đổi của 4 phòng, các nước đi ghép (gói năng lực dây chuyền; interval / SS / SL hứa cả nhóm) và bước tinh chỉnh (SS 0,1 tuần, interval 1 ngày, SL hứa 1%, kho ±50).
  - Mục tiêu: `obj=cons` (ROI thận trọng), `mix`, `slip1`, `robust` = TB (thận trọng, SL trượt 2 điểm, bi quan kết hợp).
  - `safe=1 margin=1.5`: thêm ràng buộc chống lạc quan (dưới đây).
- `scripts/robustness.ts`: chạy lại phương án dưới **19 biến thể**, mỗi biến thể lật đúng 1 giả định chưa kiểm bằng official. Mỗi biến thể dùng bản sao dữ liệu riêng, nên phần neo R0 cũng tính lại. Thêm "**bi quan kết hợp**": cùng lúc độ dốc SL theo năng lực 0,25, độ dốc theo NL × 0,33, không khuếch đại SL khách, thưởng ⅓.
- `scripts/eval.ts`: ROI khi **SL trượt 1 / 2 điểm** (từ lệnh 1).

**Quy mô:** 11 lượt tìm kiếm, tổng ≈ 2,0 triệu lần chạy model. 4 lượt không ràng buộc an toàn, 4 lượt có, 3 lượt mục tiêu `robust`. Sau đó làm tròn theo độ chính xác game (0,1 tuần), so 7 phương án gần nhất, tính giá từng thí nghiệm.

**Ràng buộc luôn áp dụng** (không để bộ tối ưu ăn lợi ảo):
- Ô khóa giữ R0: máy trộn, dây chuyền, SL type, promotion pressure / horizon.
- Giữ R0 vì model không / chưa tính đủ: order deadline, frozen period, shortage rule, RM inspection.
- Quality NL không thấp hơn R0, **kể cả khi đổi NCC** (vị nước ép hỏng → hủy hàng: chưa có số).
- CI khách và NCC phải có trong bảng Negotiate [game]. Interval 1–15 ngày (frozen 3 tuần ≥ interval). SS TP 0–8 tuần.

**Ràng buộc an toàn (`safe=1`)**, thêm sau khi phân rã phương án tối ưu thô (mục 4.3):
- Hạ agreed reliability **≤ 5 điểm** so với gốc NCC. Hệ số "thực tế giảm ×2" mới kiểm ở mức hạ ~5 điểm (trial R2).
- **Trade unit khách giữ R0.** Lợi nhỏ (~0,3 điểm), tác động lên cỡ đơn khách chưa mô hình.
- **Số chỗ kho NL / TP ≥ 1,2 × tồn trung bình.** Mentor khuyên +20%.
- **SL hứa ≤ SL thận trọng − 1,5 điểm** (mục 4.4).

## 2. Phương án chốt — vì sao chọn

### 2.1 So với các phương án gần nhất (model, ước lượng, điểm %)

| Phương án | Chính | Thận trọng | SL trượt 2 | Tệ nhất (lật 1 giả định) | Bi quan kết hợp | Ghi chú |
|---|---|---|---|---|---|---|
| **CHỐT** | **18,52** | **16,95** | **16,63** | **14,40** | **13,46** | |
| Bỏ 3 thí nghiệm | 18,89 | 17,33 | 17,01 | 14,78 | 13,83 | +0,38 điểm, mất thông tin cho R2 |
| Giữ L'astique cho PET | 18,28 | 16,69 | 16,37 | 13,97 | 13,16 | −0,26 (mục 10) |
| 3 ca (giữ phần khác) | 19,55 | 17,84 | 16,10 | 13,83 | 10,60 | Cao hơn khi model đúng, thấp hơn khi sai |
| Hứa SL 93% | 19,80 | 18,23 | 17,91 | 12,48 | 11,55 | SL trượt 3: 12,99 |
| Hứa SL 91% | 16,95 | 15,39 | 15,06 | 12,51 | 12,58 | SL trượt 4: 9,33 (CHỐT 6,99) |
| Không đổi NCC nào | 15,10 | 13,55 | 13,24 | 10,90 | 10,12 | Điều khoản NCC cũ đã tinh chỉnh lại |
| Tối ưu thô (không ràng buộc an toàn) | 22,08 | 20,51 | 17,21 | 14,27 | 11,38 | Ăn 5 lợi ảo (mục 4.3) |

### 2.2 Bốn lựa chọn khó

1. **4 ca thay vì 3 ca.** 3 ca cao hơn 1,0 điểm nếu model đúng. Nhưng nếu mắt xích năng lực → SL sai: tệ nhất thấp hơn 0,6 điểm, bi quan kết hợp thấp hơn 2,9 điểm. 4 ca là bảo hiểm, phí bảo hiểm ≈ 1,0 điểm ROI (≈ €37.000) khi model đúng.
2. **Hứa SL 92%.** Tốt nhất theo cả 3 tiêu chí: max(min thận trọng, SL trượt 2, bi quan kết hợp); max(min thận trọng, SL trượt 3, bi quan kết hợp); TB 6 kịch bản. Đã thử mọi tổ hợp 90–93% từng khách (64 tổ hợp). Hứa 91% chỉ tốt hơn khi SL thật thấp hơn model **≥ 4 điểm** (bảng mục 4.4).
3. **Đổi 3 NCC.** So với giữ NCC cũ (điều khoản cũ đã tinh chỉnh lại): Orange +2,15 điểm, Vitamin C +0,85, PET +0,26. Phí hủy hợp đồng kỳ vọng = 0 (bằng chứng mục 10). Nếu game hiện phí lớn hơn mức hòa vốn → giữ NCC cũ.
4. **Thí nghiệm.** Mỗi cái < 0,3 điểm thận trọng (luật lệnh 2). Tổng 0,38 điểm. Đội muốn tối đa ROI tuyệt đối thì bỏ cả 3 (dòng 2 bảng trên).

## 3. Độ ổn định: 19 giả định chưa kiểm (ROI chính, điểm %)

| Lật giả định (model đang dùng → thử) | CHỐT | Bỏ thí nghiệm | 3 ca |
|---|---|---|---|
| (không lật) | 18,52 | 18,89 | 19,55 |
| Thưởng phẳng 0,675% (thay ½ độ tăng CI) | 15,69 | 16,07 | 17,59 |
| Thưởng ⅓ độ tăng CI (mentor) | 17,34 | 17,72 | 18,66 |
| Phạt cách cũ (mũ 1,25, thưởng phẳng) | 15,69 | 16,07 | 17,59 |
| Phạt ×2 không neo R0 | 18,52 | 18,89 | 19,55 |
| **Độ dốc SL theo năng lực 0,1 (thay 0,5)** | **14,40** | **14,78** | **13,83** |
| Overtime không tính vào gián đoạn adherence | 17,56 | 17,94 | 18,45 |
| Overtime tính ½ | 18,32 | 18,70 | 19,30 |
| Changeover mỗi lần +20% | 18,42 | 18,79 | 19,33 |
| SMED −23% (thay −30%) | 18,42 | 18,80 | 19,33 |
| Hạ cam kết → thực tế giảm ×3 (thay ×2) | 18,48 | 18,85 | 19,48 |
| PM / training giảm hỏng ½ mức luật | 18,06 | 18,44 | 18,39 |
| Phân tán tuổi tồn ×2 (obsolete ít nhạy) | 21,26 | 21,63 | 22,59 |
| Phân tán tuổi tồn ×8 (obsolete nhạy hơn) | 15,98 | 16,36 | 16,83 |
| SL khách theo SL SKU mũ 1,0 (thay 1,4) | 17,44 | 17,82 | 18,07 |
| Độ dốc SL theo availability NL × 0,33 (thay 0,65) | 18,29 | 18,66 | 19,18 |
| Delivery window không ảnh hưởng availability | 18,53 | 18,90 | 19,56 |
| Delivery window ảnh hưởng ×2 | 18,48 | 18,85 | 19,48 |
| "Payment terms" (Investment) và Interest không được âm | 17,75 | 18,13 | 18,75 |
| NCC mới: reliability thực tế thấp hơn đoán 10 điểm | 18,39 | 18,77 | 19,32 |
| **Bi quan kết hợp** | **13,46** | **13,83** | **10,60** |

Đọc bảng: không giả định đơn lẻ nào kéo ROI xuống dưới 14%. Ba giả định nặng nhất: độ dốc SL theo năng lực, thưởng ½, obsolete theo tuổi tồn.

## 4. Chống lạc quan

### 4.1 Ô một mình đóng góp > 2 điểm (trả riêng ô đó về R0, điểm %)

| Ô | R0 → mới | Chính | Thận trọng | Chuỗi tác động | Mắt xích chưa kiểm |
|---|---|---|---|---|---|
| SS TP Fressie Orange 1 liter | 2 → 2,8 tuần | 0,12 | **4,81** | Chỉ có lợi khi SL tụt (kịch bản thận trọng): SS che thiếu hàng → SL SKU → SL khách → phạt | Độ dốc năng lực. Tuổi tồn 3,6 < cho phép 6,4 tuần nên SS còn chống thiếu (luật Inbox) |
| Interval Fressie Orange 1 liter | 15 → 4 ngày | 3,72 | 3,63 | Hàng tươi hơn → obsolete 12,5% [game] → 8,4% → ít hủy, ít sản xuất bù. Tốn: thêm changeover (đã tính; cả phương án 7,3 → 10,8 giờ/tuần) | Obsolete theo tuổi tồn (biến thể ×8, cả phương án: −2,5 điểm); changeover +20% (−0,1) |
| Orange: Laranja Grande → Squeeze | đổi NCC | 3,55 | 3,54 | CI 1,0260 [game] → 0,9561 (bảng Negotiate [game]): purchase Orange €731.238 → €623.069; lead time 40 → 25 ngày | Reliability Squeeze (model 82,8%, ước lượng; free capacity 5%) |
| Lot size PET | 4 → 0,3 tuần | 2,82 | 2,81 | Tồn PET (hàng cồng kềnh) giảm → cho phép kho NL 750 chỗ. Tốn: nhiều lần nhận hơn (giờ công, phí đơn hàng: đã tính) | Phân bố đỉnh pallet theo ngày (neo R0) |
| Shelf life SAVE | 75 → 68% | 2,73 | 2,75 | Tuổi cho phép 5 → 6,4 tuần → obsolete giảm. Tốn: CI giảm (bảng [game]) | Obsolete theo tuổi tồn |
| Shelf life Super | 75 → 68% | 2,66 | 2,68 | Như trên | Như trên |
| Số chỗ kho NL | 1.700 → 750 | 2,45 | 2,45 | Phí chỗ €170.000 → €75.000. 750 chỗ = 1,24 × tồn TB 604 | Đỉnh tồn (neo tỷ lệ R0); đã sửa lỗi overflow (mục 13) |

### 4.2 Theo nhóm (trả cả nhóm về R0, điểm %)

| Nhóm | ROI khi trả về | Chính | Thận trọng | SL trượt 2 | SL khách khi trả về |
|---|---|---|---|---|---|
| **Năng lực dây chuyền** (ca, PM, training, SMED, speed) | −5,85 | **24,37** | 22,80 | 52,43 | 89,0 / 88,7 / 88,9 |
| SS + lot NL 5 nguyên liệu | 10,99 | 7,53 | 11,33 | 10,26 | 94,3 / 94,4 / 94,1 |
| NCC + điều khoản Purchasing | 12,61 | 5,91 | 5,85 | 5,81 | 95,7 / 95,6 / 95,7 |
| Production interval 6 SKU | 13,20 | 5,32 | 5,25 | 5,04 | 96,3 / 96,2 / 96,3 |
| SL hứa về 90% | 15,10 | 3,41 | 3,42 | 3,42 | |
| Kho + FTE + intake | 15,44 | 3,08 | 3,13 | 3,12 | |
| Payment term khách | 16,93 | 1,59 | 1,47 | 1,44 | |
| Payment term NCC | 17,36 | 1,16 | 1,08 | 1,06 | |
| Shelf life 3 khách | 17,93 | 0,59 | 0,61 | 0,70 | |
| SS TP 6 SKU | 18,45 | 0,07 | 6,24 | 4,24 | 94,6 / 95,6 / 93,4 |

**Kết luận:** 24 điểm ROI dựa vào gói năng lực. Không có gói này SL khách ~89% (dưới hứa 92%) → bị phạt. Đây là chỗ phụ thuộc lớn nhất và chưa kiểm bằng official. Vì vậy chọn 4 ca + SS TP làm bảo hiểm, chấp nhận mất ~1 điểm nếu model đúng.

### 4.3 Lợi ảo đã chặn

| Lợi ảo bộ tối ưu tìm ra | Cách chặn |
|---|---|
| **Lỗi code:** kho NL 50 chỗ, ROI ảo ~22% (overflow bị neo tỷ lệ, thấp hơn mức tối thiểu vật lý) | Sửa model, có test (mục 13) |
| "Payment terms" trong Investment âm −€113.000 | Giữ, nhưng báo rủi ro: sàn 0 thì −0,77 điểm |
| Hạ cam kết reliability 10–12 điểm | Tối đa 5 điểm |
| SL hứa = SL thận trọng (không còn biên) | Biên 1,5 điểm so với thận trọng |
| Kho NL = đúng tồn TB | ≥ 1,2 × tồn TB |
| Trade unit khách → Pallet | Giữ R0 |
| Đổi NCC để hạ quality (Vitamin C → C Plus Plus Poor) | Quality ≥ R0 kể cả khi đổi NCC |

**Lợi "không có chi phí" đã soát:** máy trộn không nghẽn (dùng 36,8%; vệ sinh 7,5 → 15,5%). Mẻ tối thiểu chỉ chặn C-power PET khi interval < ~7,4 ngày; phương án dùng 10 ngày. Tuổi tồn tối đa mọi SKU 3,5–5,0 < 6,4 tuần cho phép. Interval ≤ frozen 3 tuần. Lot nhỏ có tính giờ nhận hàng, phí đơn hàng, phí vận chuyển theo xe FTL.

### 4.4 Biên SL: SL hứa × SL thật thấp hơn model (ROI chính, điểm %)

"Trượt k" = SL từng SKU thấp hơn model k điểm, giữ chi phí. Trial R2 từng lệch 2,4–3,5 điểm trước hiệu chỉnh.

| SL hứa | Trượt 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| 89 | 12,97 | 12,19 | 11,07 | 9,37 | 7,04 | 3,31 | −8,12 |
| 90 | 15,10 | 14,33 | 13,21 | 11,52 | 9,19 | 1,70 | −11,25 |
| 91 | 16,95 | 16,18 | 15,06 | 13,37 | 9,33 | −1,03 | −13,96 |
| **92 (chốt)** | **18,52** | **17,74** | **16,63** | **14,55** | **6,99** | **−3,35** | **−16,27** |
| 93 | 19,80 | 19,02 | 17,91 | 12,99 | 5,07 | −5,27 | −18,16 |

- SL khách kỳ vọng 95,7–95,8% (thận trọng 93,6–93,7%). Biên 92% so với thận trọng: 1,6–1,7 điểm; so với chính: 3,7–3,8 điểm.
- 92% tốt nhất khi trượt ≤ 3 điểm (mức lệch đã từng thấy). Đội muốn bảo hiểm thêm cho trượt ≥ 4 điểm: hứa 91% (mất 1,6 điểm khi model đúng; trượt 4: 9,3% thay vì 7,0%). **Khuyến nghị giữ 92%.**

## 5. Thí nghiệm kèm theo (để kiểm giả định cho round sau)

**Đã cài (tốn ROI, đo trên phương án chốt):**

| # | Thí nghiệm | Kiểm giả định gì | Tốn (chính / thận trọng) | Đọc kết quả ở đâu |
|---|---|---|---|---|
| E3b | Mango agreed reliability 96 → 98% | Nâng cam kết không tăng thực tế (Info Center; `reliabilityRaiseFactor` = 0) | −0,01 / −0,01 | Reliability Bio Mango. R0 [game] 93,5%. Vẫn ~93,5% → giữ 0; ~95,5% → hệ số 1 |
| E6 | Mango quality Poor → High | Quality trái cây có giảm rejection không (model: không) | −0,13 / −0,14 | Rejection Mango (R0 [game] 8,9%). Giảm rõ → R2 cân nhắc High cho nước ép |
| E5 | Convi shelf life 65% (Super / SAVE 68%) | Game có giao hàng "già" cho khách đòi thấp không. Model: obsolete theo khách đòi cao nhất (Convi chỉ mua PET; Super, SAVE mua cả 6 SKU) | −0,23 / −0,23 | Obsolete 3 SKU PET so với kỳ vọng (mục 7); attained shelf life từng khách |
| | **Tổng** | | **−0,37 / −0,38** | |

**Phép thử miễn phí (có sẵn trong phương án):**
- **Hạ cam kết ×2:** Pack Tight 92 → 87%. Model: thực tế 91,8% [game R0] → 81,8% (ước lượng).
- **NCC mới:** reliability Transparant / Squeeze / C Plus Plus (model 87,8 / 82,8 / 84,8%, ước lượng).
- **Interval khác nhau giữa SKU** (4 / 5 / 15 / 8 / 10 / 10 ngày): obsolete từng SKU theo tuổi tồn.
- **Chuỗi năng lực:** 4 ca + PM + training + SMED + speed → adherence kỳ vọng 89,9%, SL SKU 92–96%.
- **Thưởng ½:** cả 3 khách kỳ vọng vượt SL hứa → đo được thưởng thật.
- **SMED:** Info Center nói giờ PM nằm trong "breakdown", không nằm trong changeover → changeover báo cáo = số lần × giờ/lần × hệ số SMED. Không cần thí nghiệm riêng.

**Không chọn:** SMED không PM (−0,21; không cần vì lý do trên). Interval khác nữa giữa SKU (−0,3 đến −0,5). Hạ thêm cam kết Pack / PET (vượt giới hạn 5 điểm). Convi shelf life < 65% (CI ngoài bảng). Shortage rule Customer priority (model = 0; rủi ro dồn thiếu cho khách sau, ASSUMPTIONS 32).

## 6. Rủi ro nếu từng giả định sai

| Giả định (model đang dùng) | Nếu sai: ROI phương án | Nhìn vào đâu trong kết quả R1 |
|---|---|---|
| **Năng lực → plan adherence → SL** (độ dốc 0,5; thận trọng 0,25) | 0,1: 14,4% | Adherence (kỳ vọng 89,9%), SL SKU |
| **SL model nói chung** (gộp mọi nguyên nhân) | Trượt 1 / 2 / 3 / 4 / 5: 17,7 / 16,6 / 14,6 / 7,0 / −3,4% | SL order lines 3 khách (kỳ vọng 95,7–95,8%) |
| **Thưởng = ½ độ tăng CI** (khớp 3/3 khách trial R1) | Phẳng 0,675%: 15,7%; ⅓: 17,3% | Dòng Bonus từng khách (kỳ vọng +€27.715 / +€34.684 / +€65.596) |
| **Obsolete theo tuổi tồn** | Nhạy ×8: 16,0%; ×2: 21,3% | Obsolete từng SKU (kỳ vọng 3,9–8,4%), KPI 6,2% |
| Khuếch đại SL khách mũ 1,4 | Mũ 1,0: 17,4% | SL khách so với SL SKU |
| Overtime trong adherence | Bỏ: 17,6%; ½: 18,3% | Overtime (kỳ vọng 2,0 giờ/tuần) |
| PM / training đúng luật | ½: 18,1% | Breakdown báo cáo (kỳ vọng 6,1 + 1,0 giờ PM = 7,1 giờ/tuần) |
| "Payment terms" được âm | Sàn 0: 17,8% | Dòng Payment terms (kỳ vọng −€110.724), Interest (−€8.304) |
| Changeover / SMED | +20% / −23%: 18,4% | Changeover (kỳ vọng 10,8 giờ/tuần) |
| NCC mới tin cậy như đoán | −10 điểm: 18,4% | Reliability 3 NCC mới |
| Hạ cam kết → thực tế ×2 | ×3: 18,5% | Reliability Tight |
| **Phí hủy hợp đồng NCC = 0** | Phí F → ROI giảm F ÷ €3,64M (€36.000 ≈ 1 điểm) | Dòng Contract costs (mục 10) |
| **Chưa mô hình** | Không đo được | Frozen period; order deadline → changeover; free capacity NCC (Squeeze 5%, Transparant 10%); obsolete làm thiếu hàng thêm |

## 7. Bảng kỳ vọng (đối chiếu khi có kết quả R1)

Cột "Kỳ vọng" là model (ước lượng). Lệch lớn ở dòng nào → xem giả định tương ứng ở mục 6.

| Chỉ số | R0 [game] | Kỳ vọng (model, ROI chính) | Thận trọng / ghi chú |
|---|---|---|---|
| ROI | −24,1% | **18,5%** | thận trọng 17,0%; SL trượt 1 / 2 điểm 17,7% / 16,6%; bi quan kết hợp 13,5% |
| Operating profit | −€1.034.494 | €673.634 | thận trọng €616.633 |
| Investment | €4.284.753 | €3.637.769 | |
| Realized revenue | €2.664.022 | €3.858.872 | thận trọng €3.801.871 |
| Super: SL order lines (hứa) | 87,4% (90%) | 95,8% (92%) | thận trọng 93,7% |
| Super: CI hợp đồng (sau Calculate) | 0.9442 | 0.9318 | bảng Negotiate [game], cộng dồn |
| Super: phạt (−) / thưởng (+) | −€158.819 | +€27.715 | thận trọng +€15.294 |
| Convi: SL order lines (hứa) | 88,6% (90%) | 95,7% (92%) | thận trọng 93,6% |
| Convi: CI hợp đồng | 0.9010 | 0.9389 | |
| Convi: phạt / thưởng | −€114.943 | +€34.684 | thận trọng +€18.687 |
| SAVE: SL order lines (hứa) | 85,9% (90%) | 95,7% (92%) | thận trọng 93,6% |
| SAVE: CI hợp đồng | 0.8878 | 0.9253 | |
| SAVE: phạt / thưởng | −€681.982 | +€65.596 | thận trọng +€37.013 |
| Production plan adherence | 74,0% | 89,9% | |
| Dây chuyền: run / changeover / breakdown / unused (giờ/tuần) | 112,1 / 7,3 / 16,8 / 7,9 | 97,6 / 10,8 / 6,1 / 31,5 | Báo cáo game gộp giờ PM vào breakdown → kỳ vọng breakdown ≈ 7,1. Changeover game có thể cao hơn ~20% |
| Overtime / thuê ngoài (giờ/tuần) | 19,3 / 4,7 | 2,0 / 0,6 | |
| Số changeover / tuần; giờ / lần | (model R0: 2,0; 3,0) | 4,2; 2,1 (SMED) | model R0 cho 6,0 giờ/tuần, game 7,3 |
| Start-up productivity loss | €5.603 | €10.618 | |
| Máy trộn: vệ sinh / lô TB | 7,5% / 11.504 L | 15,5% / 11.815 L | dùng 36,8% (model; R0 model 37,8%) → không nghẽn |
| Fressie Orange 1 liter: obsolete / SL pieces | 12,5% / 90,4% | 8,4% / 96,1% | tuổi tồn tối đa 3,6 / cho phép 6,4 tuần |
| Fressie Orange/Mango+C 1L | 11,4% / 87,8% | 6,8% / 95,4% | 3,5 / 6,4 |
| Fressie Orange/Mango 1 liter | 10,1% / 83,2% | 7,1% / 92,2% | 5,0 / 6,4 |
| Fressie Orange PET | 9,7% / 90,4% | 4,1% / 94,9% | 3,6 / 6,4 |
| Fressie Orange/C-power PET | 7,8% / 88,3% | 3,9% / 94,2% | 4,5 / 6,4 |
| Fressie Orange/Mango PET | 9,9% / 89,2% | 5,4% / 95,7% | 4,1 / 6,4 |
| Obsolete products (%) (KPI) | 11,0% | 6,2% | |
| Pack: availability / reliability thực tế | 100,0% / 91,8% | 100,0% / 81,8% | Tight, cam kết 87% (hạ 5); reliability ước lượng |
| PET | 100,0% / 90,3% | 99,9% / 87,8% | Transparant, cam kết 93% |
| Orange | 99,1% / 98,6% | 99,9% / 82,8% | Squeeze, cam kết 88% |
| Mango | 95,3% / 93,5% | 100,0% / 93,5% | Bio Mango, cam kết 98% (E3b) |
| Vitamin C | 99,7% / 98,0% | 99,6% / 84,8% | C Plus Plus, cam kết 90% |
| Cỡ đơn NL | Pack 990.851 · PET 1.280.137 · Orange 240.557 L · Mango 21.141 L · Vitamin C 3.430 L | Pack 600.000 (1 xe FTL) · PET 259.200 (6 xe FTL) · Orange 47.491 L · Mango 15.770 L · Vitamin C 2.000 L (2 IBC) | Model giả định game làm tròn lên số trade unit |
| Kho NL: tồn TB / overflow / phí | 1.351 / 0,9% / €4.826 | 604 / 1,0% / €2.302 | 750 chỗ; đỉnh (model) 1.243, R0 model 2.779 |
| Kho NL: giờ công / tuần; ngày vượt giờ cố định | 72; 27 ngày | 68 (cố định 80); 40 ngày | thời vụ €12.113 |
| Kho TP: tồn TB / overflow / phí | 1.119 / 12,2% / €53.212 | 1.195 / 0,4% / €1.892 | 1.450 chỗ; đỉnh (model) 1.598, R0 model 2.973 |
| Kho TP: giờ công / tuần; ngày vượt | 144; 18 ngày | 120 (cố định 120); 35 ngày | thời vụ €33.498 |
| Điểm phòng (cách tính app, ước lượng) | Pur 1,0237 · Ops 50,05% · Sales €2.664.022 · SC €546.970 | Pur 0,9310 · Ops 27,53% · Sales €3.858.872 · SC €435.992 | Pur = CI TB; Ops = (sản xuất + kho) ÷ doanh thu; SC = Stock |

**Dòng P&L / Investment chính (model; R0 = sheet):**

| Dòng | R0 [game] | Kỳ vọng |
|---|---|---|
| Contracted sales – Super / Convi / SAVE | €751.932 / €849.623 / €2.018.211 | €742.057 / €885.362 / €2.103.459 |
| Penalty service level – Super / Convi / SAVE | −€158.819 / −€114.943 / −€681.982 | +€27.715 / +€34.684 / +€65.596 |
| Pack (Tight) | €140.517 | €132.435 |
| PET: L'astique → Transparant | €386.096 | €330.180 |
| Orange: Laranja Grande → Squeeze | €731.238 | €623.069 |
| Mango (Bio Mango) | €131.319 | €132.026 |
| Vitamin C: Dose → C Plus Plus | €95.160 | €55.747 |
| Permanent employees (bottling) | €300.000 | €400.000 |
| Flexible manpower (bottling) | €137.000 | €14.315 |
| Outsourcing (bottling) | €66.950 | €8.317 |
| Pallet locations kho NL / kho TP | €170.000 / €120.000 | €75.000 / €145.000 |
| Overflow kho TP | €53.212 | €1.892 |
| Costs of scrap | €60.384 | €41.628 |
| Inbound / Outbound permanent employees | €60.000 / €100.000 | €40.000 / €60.000 |
| SMED / Increase speed / Solve breakdowns training (dòng mới) | €0 | €10.000 / €15.000 / €8.000 |
| Interest | €31.896 | −€8.304 |
| Investment: Stock | €546.970 | €435.992 |
| Investment: Payment terms | €425.283 | −€110.724 |
| Investment: Fixed / Machines | €2.500.000 / €812.500 | không đổi |

## 8. Bảng điền game 4 phòng

Số nhập trong game dùng **dấu chấm thập phân** (2.5, không phải 2,5), **không có dấu phân cách hàng nghìn** (1450, không phải 1.450). Thứ tự dòng trong bảng = thứ tự trên màn hình game. Hai SKU dễ nhầm: *Fressie Orange/Mango 1 liter* (giữ 15 / 2) và *Fressie Orange/Mango+C 1L* (đổi 5 / 2.5) — dò theo đúng tên. CI trong bảng là kỳ vọng (model, cộng dồn từ bảng Negotiate [game]).

**Operations**

| Màn hình | Ô | R0 (đang nhập) | MỚI |
|---|---|---|---|
| inbound > Per supplier | Raw materials inspection — cả 5 NCC (kể cả 3 NCC mới) | No | No (không tick) |
| inbound > Raw materials warehouse | Number of pallet locations | 1700 | **750** |
| inbound > Raw materials warehouse | Number of permanent employees (FTE) | 3 | **2** |
| inbound > Raw materials warehouse | Intake time (days) | 5 | **3** |
| mixing | Máy trộn | Fruitmix MQ | Fruitmix MQ (khóa) |
| bottling > General settings | Preventive maintenance | None | **A little** |
| bottling > General settings | Solve breakdowns training | No | **Yes** |
| bottling > Line settings | Bottling line | Swiss Fill 1 | Swiss Fill 1 (giữ) |
| bottling > Line settings | Number of shifts | 3 | **4** |
| bottling > Line settings | SMED action | No | **Yes (tick)** |
| bottling > Line settings | Increase speed | No | **Yes (tick)** |
| outbound > Finished goods warehouse | Number of pallet locations | 1200 | **1450** |
| outbound > Finished goods warehouse | Number of permanent employees (FTE) | 5 | **3** |

**Supply Chain**

| Màn hình | Safety stock (weeks) | Lot size (weeks) |
|---|---|---|
| component > Pack 1L | 3 → **2.5** | 4 → **1.5** (game làm tròn lên 1 xe FTL) |
| component > PET | 3 → **1.4** | 4 → **0.3** (làm tròn lên xe FTL) |
| component > Orange | 3 → **3.9** | 4 → **0.3** |
| component > Mango | 3 → **4.5** | 4 → **3** |
| component > Vitamin C | 3 → **4.2** | 4 → **2** |

| Màn hình | Production interval (days) | Safety stock (weeks) |
|---|---|---|
| product > Fressie Orange 1 liter | 15 → **4** | 2 → **2.8** |
| product > Fressie Orange/Mango 1 liter | 15 (giữ) | 2 (giữ) |
| product > Fressie Orange/Mango+C 1L | 15 → **5** | 2 → **2.5** |
| product > Fressie Orange PET | 15 → **8** | 2 (giữ) |
| product > Fressie Orange/C-power PET | 15 → **10** | 2 → **2.5** |
| product > Fressie Orange/Mango PET | 15 → **10** | 2 → **2.1** |
| production > Frozen period of production (weeks) | 3 (giữ) | |

**Purchasing** (agreements > nguyên liệu > Negotiate)

| Nguyên liệu | Supplier | Quality | Transport | Trade unit | Delivery window | Payment term (weeks) | Agreed reliability (%) | CI kỳ vọng (R0 → mới) |
|---|---|---|---|---|---|---|---|---|
| Pack 1L | Tight (giữ) | High | Truck | Pallet → **FTL** | 2 days | 4 → **8** | 92 → **87** | 0.9804 → **0.9692** |
| PET | L'astique → **Transparant** | High | Truck | Pallet → **FTL** | 1 day | 4 → **8** | 94 → **93** | 0.9520 → **0.9998** |
| Orange | Laranja Grande → **Squeeze** | High | Boat | IBC | 1 day → **2 days** | 4 → **8** | 98 → **88** | 1.0260 → **0.9561** |
| Mango | Bio Mango (giữ) | Poor → **High** (E6) | Boat | IBC | 1 week | 4 → **8** | 96 → **98** (E3b) | 0.9410 → **0.9891** |
| Vitamin C | Dose → **C Plus Plus** | Middle | Truck → **Boat** | Drum → **IBC** | 4 hours → **2 days** | 6 → **8** | 98 → **90** | 1.2192 → **0.7410** |

Niêm yết NCC mới [game]: Transparant Middle, Pallet, 1 day, pay 4, 98%, CI 1.01; Squeeze High, Tank, 1 day, pay 4, 93%, CI 0.966; C Plus Plus Poor, Drum, 4 hours, pay 4, 95%, CI 0.732 (chỉ Boat). Phải sửa các ô khác niêm yết trước khi Deal.

**Sales** (agreements > khách > Negotiate)

| Khách | Service level (%) (Order lines, khóa) | Shelf life (%) | Order deadline | Trade unit | Payment term (weeks) | CI kỳ vọng (R0 → mới) |
|---|---|---|---|---|---|---|
| Super | 90 → **92** | 75 → **68** | 17.00 (giữ) | Box (giữ) | 5 → **1** | 0.9442 → **0.9318** |
| Convi | 90 → **92** | 75 → **65** (E5) | 12.00 (giữ) | Pallet layer (giữ) | 4 → **1** | 0.9010 → **0.9389** |
| SAVE | 90 → **92** | 75 → **68** | 20.00 (giữ) | Pallet (giữ) | 2 → **1** | 0.8878 → **0.9253** |

ord.mgmt > Shortage rule: Proportional (giữ).

## 9. Checklist nhập liệu

**Trước khi nhập**
- [ ] Chạy prompt mục 12. Ghi CI game đo được. Lệch CI kỳ vọng > 0,01 → nhập CI game vào web, xem ROI. Lệch > 0,03 hoặc ROI web < 14% → dừng, báo lại.
- [ ] Phí hủy hợp đồng NCC: không có (kỳ vọng) → đổi 3 NCC. Có phí → so mức hòa vốn mục 10.
- [ ] Mỗi VP nhập phần của phòng mình trên web (bản chung). ROI web ≈ 18,5%, thận trọng ≈ 17,0%.

**Purchasing (làm trước: đổi NCC làm đổi danh sách inspection của Ops)**
- [ ] Transparant, Squeeze, C Plus Plus: supplier market → chọn NCC → Negotiate → sửa đủ 6 ô như bảng → Calculate → CI ≈ kỳ vọng → Deal.
- [ ] Nếu game bắt Terminate hợp đồng cũ: đọc cửa sổ xác nhận. Có số phí → dừng, so mục 10.
- [ ] Tight và Bio Mango: Negotiate → sửa → Calculate → Deal.
- [ ] Trang agreements còn **đúng 5 hợp đồng, mỗi nguyên liệu 1 NCC**. Thiếu NCC cho nguyên liệu nào → nguyên liệu đó không được giao, sản phẩm không sản xuất được (Inbox trial "Explanation about selecting suppliers").

**Sales**
- [ ] Super, Convi, SAVE: Negotiate → sửa → Calculate → CI ≈ kỳ vọng → Deal. Không đổi order deadline, trade unit.

**Supply Chain**
- [ ] 5 nguyên liệu, 6 sản phẩm theo bảng. Frozen 3. Save → thấy **thanh xanh**.

**Operations**
- [ ] Inspection: cả 5 NCC không tick (kiểm 3 NCC mới).
- [ ] Kho NL, kho TP, PM, training, ca, SMED, speed theo bảng. Save → thanh xanh.

**Sau khi nhập**
- [ ] Tải lại từng trang (Info Center: không thấy thanh xanh là chưa lưu). Đọc lại từng ô so bảng mục 8.
- [ ] Nhập CI game thật của 8 hợp đồng vào web. ROI web lần cuối.
- [ ] Đội thống nhất rồi mới bấm Calculate chung của round (= nộp).

## 10. Đổi NCC: phí hủy hợp đồng và phương án dự phòng

**Bằng chứng phí = 0 (chưa chắc 100%):**
- Info Center official (Instruction > Decisions): "Terminating a purchasing contract that was agreed upon **for multiple rounds** will result in a contract cancellation cost."
- Form Negotiate official không có ô contract duration (R1_Pur_negotiate).
- Inbox trial (game host): "As long as contract duration is not a part of negotiations, then there are no costs involved with the termination of supplier contracts."
- Trial R2: đội đổi Orange → Medina, Mango → Tampa. Finance R2 không có dòng Contract costs (các dòng Indirect cost cộng đúng tổng).
- Ngược lại: buổi Q&A nói hủy hợp đồng có phí nặng nếu có deal dài hạn. Form supplier market có trường ẩn TerminationCosts (để trống). → kiểm trên màn hình (mục 12).

**Nếu có phí: mức hòa vốn và phương án dự phòng** (giữ NCC cũ, tinh chỉnh lại điều khoản và SS / lot NL đó, cùng ràng buộc an toàn):

| Giữ NCC cũ cho | Điều khoản dự phòng | ROI chính / thận trọng | Phí hòa vốn |
|---|---|---|---|
| PET: L'astique | FTL, 1 day, pay 8, 94%, High, Truck; SS 1.4, lot 0.3 | 18,28 / 16,69 | €8.729 |
| Orange: Laranja Grande | Tank, 2 days, pay 8, 94%, High, Boat; SS 4.2, lot 0.5; kho NL 500 | 16,36 / 14,80 | €78.645 |
| Vitamin C: Dose | IBC, 2 days, pay 8, 93%, Middle, Truck; SS 2.2, lot 2.2 | 17,67 / 16,10 | €30.763 |
| Cả 3 | Như trên (Orange 98%, lot 0.7) | 15,10 / 13,55 | €124.437 (tổng) |

Phí hủy 1 hợp đồng lớn hơn mức hòa vốn của nó → giữ NCC cũ đó với điều khoản dự phòng. CI dự phòng phải đo lại bằng Calculate.

Ghi chú: PET đổi NCC chỉ hơn 0,26 điểm. Phần lớn lợi PET đến từ điều khoản (FTL, pay 8), giữ L'astique cũng có. Vẫn đổi vì L'astique free capacity 2%, không certified [game] (Info Center: NCC giữ cam kết nhờ free capacity và certification).

## 11. Ngoài phạm vi: nếu game thật sự cho đổi dây chuyền

Dữ liệu mâu thuẫn: `R1_Ops_decisions` (02/12) ghi "có thể đổi sang TopSpeed 1, MultiFlex 1, Swiss Fill 2 (nút Select, đang bật)". Kiểm Chrome 03/12 chỉ xem form Edit Line settings, không thấy ô chọn. Phương án chốt **giữ Swiss Fill 1**.

Ước lượng thêm (model, chưa tối ưu lại, **chưa có phí đổi máy**): TopSpeed 1 + 4 ca 20,57 / 19,01 / trượt 2 18,61 / bi quan 15,04. Swiss Fill 2 + 3 ca 20,91 / 19,27 / 18,62 / 14,15. Chỉ cân nhắc nếu mục 12C xác nhận đổi được và không có phí. Báo lại để tính lại, không tự đổi.

## 12. Prompt Claude in Chrome (kiểm trước khi nộp, CHỈ ĐỌC)

```text
Vào game TFC, Round 1 chính thức, Team 48. CHỈ ĐỌC.
ĐƯỢC bấm: Negotiate → Calculate → Cancel (chỉ tính contract index, không lưu). Mở tooltip (i), rê chuột.
KHÔNG BAO GIỜ bấm: Deal, Terminate, Select, Save, Edit-rồi-lưu, nút Calculate chung của round.
Số trong game dùng dấu chấm thập phân.

A. Purchasing. Với mỗi dòng: mở Negotiate (NCC đang dùng: trang agreements; NCC mới: supplier market),
   nhập ĐỦ các ô dưới, bấm Calculate, ghi contract index, bấm Cancel.
   1. Pack 1L — Tight: High, Truck, FTL, 2 days, payment 8, reliability 87
   2. PET — Transparant (supplier market): High, Truck, FTL, 1 day, payment 8, reliability 93
   3. Orange — Squeeze (supplier market): High, Boat, IBC, 2 days, payment 8, reliability 88
   4. Mango — Bio Mango: High, Boat, IBC, 1 week, payment 8, reliability 98
   5. Vitamin C — C Plus Plus (supplier market): Middle, Boat, IBC, 2 days, payment 8, reliability 90
   Dự phòng (đo thêm nếu còn thời gian):
   6. PET — L'astique: High, Truck, FTL, 1 day, payment 8, reliability 94
   7. Orange — Laranja Grande: High, Boat, Tank, 2 days, payment 8, reliability 94
   8. Vitamin C — Dose: Middle, Truck, IBC, 2 days, payment 8, reliability 93
   Thêm: ở trang agreements, xem cạnh nút Terminate của L'astique, Laranja Grande, Dose (tooltip, chữ nhỏ)
   có ghi phí hủy / termination cost / contract duration không. KHÔNG bấm Terminate.

B. Sales. Negotiate từng khách, nhập, Calculate, ghi CI, Cancel. Không đổi order deadline, trade unit.
   1. Super: SL 92, shelf life 68, payment 1
   2. Convi: SL 92, shelf life 65, payment 1
   3. SAVE: SL 92, shelf life 68, payment 1

C. Operations > bottling. Tìm danh sách dây chuyền có sẵn (ngoài form Edit Line settings) và nút Select.
   Ghi: nút Select của TopSpeed 1 / Swiss Fill 2 có bật không; có chữ nào về chi phí đổi máy không. KHÔNG bấm Select.

Trả về 1 bảng: mục | ô đã nhập | contract index / kết quả | ghi chú. Cuối cùng xác nhận đã Cancel mọi cửa sổ, không lưu gì.
```

## 13. Model đã sửa trong lệnh 2

Đều có test, baseline R0 không đổi (ROI −24,14% = sheet), backtest trial giữ ngưỡng.

1. **Lỗi chắc chắn: overflow kho bị đánh giá thấp khi số chỗ < tồn trung bình.**
   - Overflow chia theo tỷ lệ neo (sheet R0 ÷ model R0 ≈ 0,19 ở kho NL official).
   - Hậu quả: 50 chỗ hiện €102.786. Mức tối thiểu vật lý (1.351 − 50) × €3 × 130 ngày = €507.390.
   - Sửa: cận dưới 130 × max(0, tồn TB − số chỗ) × €3/pallet/ngày (luật game) cho phí overflow, tỷ lệ overflow, pallet overflow TB. `src/model/anchor.ts`, `tests/warehouse-floor.test.ts`.
   - Bộ tối ưu đã khai thác lỗi này (kho NL 50 chỗ, ROI ảo ~22%).
2. **Không đổi số:** đưa trọng số overtime trong công thức plan adherence (trước viết cứng = 1) ra `COEFFS.overtimeDisruptionWeight` (= 1, chưa xác minh), để chạy được biến thể "overtime không tính / tính ½". Kết quả mọi kịch bản giống hệt trước.
