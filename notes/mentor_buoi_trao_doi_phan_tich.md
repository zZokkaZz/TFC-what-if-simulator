# Buổi trao đổi với mentor (sau 2 round trial): phân tích và đối chiếu

> 03/12/2026. Nguồn: transcript buổi mentor do đội gửi (2 bản ghi + bản tóm tắt). Lời mentor là kinh nghiệm năm trước, đọc có chọn lọc.
> **Nhãn:** ✅ kiểm bằng số của mình · ❓ chưa kiểm được · ⚠ ngược với cách model đang làm.
> Mọi số kịch bản là **ước lượng** của model (`OFFICIAL=1 scripts/eval.ts`). Không đổi model trong lần này.

## 1. Câu hỏi mentor giao về: số của mình trả lời được

| # | Câu hỏi / ý của mentor | Trả lời bằng dữ liệu của đội | Nhãn |
|---|---|---|---|
| 1 | Giá bán theo CI đã thỏa thuận hay theo performance? | **Cả hai.** Contracted sales = giá × CI đã thỏa thuận (official R0 khớp từng khách). Sau đó phạt/thưởng theo SL thật đạt được: thiếu SL thì CI tụt 2 × độ tụt trên bảng, vượt SL thì cộng ½ (trial R1, R2, official R0; ASSUMPTIONS 34). Vậy CI thỏa thuận có ý nghĩa: hứa sát SL dự báo, hơi thấp hơn một chút. | ✅ |
| 2 | Giá mua theo CI NCC thỏa thuận hay theo performance? | **Theo CI thỏa thuận.** Purchase value = giá × CI × lượng + vận chuyển, khớp game trial R2 ≤ €2,8k mỗi NCC. Reliability thực tế không đổi giá, nhưng đổi availability NL. **Mẹo của đội ở trial R2** (hạ agreed reliability để rẻ hơn) có cái giá: hạ 1 điểm cam kết thì reliability thực tế giảm ~2 điểm (`COEFFS.reliabilityCutFactor`, kiểm trial R1 → R2). | ✅ |
| 3 | "CI không có công thức, đừng đào sâu" | Đội đã đo bảng CI từng ô bằng Negotiate. CI tổ hợp = cộng dồn các ô (official 10/10 lệch 0). Bảng SL giờ liền từng 1% từ 85% đến 100%. Model làm tốt hơn mức mentor khuyên, nên giữ. | ✅ |
| 4 | Không tin biểu đồ pallet theo ngày vì không biết cách game đặt hàng | Cách tính của web: phát lại 130 ngày tồn **thật** của R0 (tab theo ngày), co giãn theo cỡ lô, có hiệu chỉnh độ lệch đặt hàng (`orderOffsetWeeks`). Kiểm bằng trial: overflow kho NL R2 lệch ≤ 1 điểm. Đúng là chưa biết chính sách đặt hàng của game, nhưng con số đã được so với kết quả thật 2 lần. Cách Q/2 + biên của mentor thô hơn; dùng để kiểm chéo thì được. | ✅ |
| 5 | Demand cao lên hay chỉ biến động? | Official R0, 26 tuần: CV nhu cầu tuần 44–68% (Orange 1L 67%, Mango 1L 68%, Orange PET 44%). Trung bình tuần gần số tab 3. Biến động lớn và ngẫu nhiên, đúng như mentor nói. Muốn so 2 round thì so **tổng** và CV. | ✅ |
| 6 | Data official mentor xem: máy quá tải (run 93,4%) | Utilization (run + changeover) ÷ giờ ca = 99,5%. Overtime 19,3 + thuê ngoài 4,7 giờ/tuần. Web đã có vấn đề "ops-util", "ops-line". | ✅ |
| 7 | Phí vận chuyển PET và Orange cao; rejection Mango và Vitamin C cao | Đúng với khung "Vấn đề" của web: pur-tr-PET, pur-rej-Mango, pur-rej-Vitamin C. | ✅ |
| 8 | "3 nguyên liệu out of stock dù tồn cao" → tăng SS, giảm order size | Official R0: availability NL toàn bộ 99,14%; thấp nhất là Mango (web có sc-avail-Mango). Model: 5 ca + lot PET 4 → 2 tuần thì ROI tăng nhẹ, −0,75% → −0,51%. | ✅ một phần |

## 2. Lời khuyên vận hành: đối chiếu với model

| # | Lời khuyên | Đối chiếu | Nhãn |
|---|---|---|---|
| 9 | Interval: hàng bán chạy và **ít obsolete** thì tăng interval; hàng obsolete / tồn cao thì giảm | Official: obsolete 7,8–12,5% ở **cả 6 SKU** → không SKU nào "ít obsolete". Model đồng ý hướng này: 5 ca + Orange 1L lên 20 ngày thì ROI **giảm** (−0,75% → −2,38%) vì quá tuổi tồn. Giảm interval SKU nhỏ (C-power PET, Mango 1L → 10 ngày) cũng không lợi (−0,91%) vì thêm changeover. | ✅ |
| 10 | Giảm safety stock từng bước 0,1–0,2 tuần | Web nhập được số lẻ. Ví dụ 5 ca + SS TP 2 → 1,8: −0,48% (nhỉnh hơn −0,75%). | ✅ dùng được |
| 11 | Đổi NCC mới thì đừng cắt SS NL ngay; giữ cao hơn | Model chưa có lịch sử cho NCC mới, nên chỉ dùng reliability cam kết (ước lượng). Trial R2: Tampa (mới) thực tế chỉ 76%. Nên làm theo mentor. | ✅ hướng |
| 12 | Pallet location: không cắt "một bước một cọc"; tính phí overflow | Web có gợi ý số chỗ tối ưu (chỗ thuê vs overflow €3/pallet/ngày). Lưu ý official 5 ca: kho TP lên 107% → overflow TP ~€75k (ước lượng) → cần xem lại số chỗ kho TP. | ✅ |
| 13 | FTE kho 3–4 người, đừng cắt quá | Web tính thời vụ €42/giờ theo replay ngày; chọn bằng số chứ không theo kinh nghiệm. | ✅ công cụ có |
| 14 | Order deadline muộn → production phải gom đơn, changeover nhiều | Info Center chỉ nói deadline ảnh hưởng giờ soạn hàng kho TP. Model chưa tính tác động lên changeover (chỉ cảnh báo). | ❓ |
| 15 | Một khách shelf life thấp để "clear" hàng sắp hết hạn | **Ngược** tài liệu mentor trước (tránh "bãi rác"). Model tính obsolete theo shelf life **cao nhất** của các khách mua SKU, nên hạ 1 khách không giảm obsolete. Chưa biết game phân hàng sắp hết hạn cho khách nào. | ⚠ ❓ |
| 16 | Mixer khóa, chỉ xét máy đóng chai | Official cũng khóa máy trộn (người dùng báo). | ✅ |

## 3. ĐỔI MÁY ĐÓNG CHAI — KHÔNG LÀM ĐƯỢC Ở R1 CHÍNH THỨC

> **03/12:** đội kiểm màn hình Operations R1 bằng Claude in Chrome: form Edit Line settings chỉ có Number of shifts, SMED, Increase speed; không có ô chọn dây chuyền. Infocenter không nói gì về chi phí thay máy. Web đã khóa ô Bottling line (giữ Swiss Fill 1). Bảng dưới chỉ để tham khảo nếu round sau mở ô này.

Model (ước lượng, các ô khác giữ R0):

| Phương án | ROI | OP | SL đạt Super / Convi / SAVE |
|---|---|---|---|
| Swiss Fill 1, 3 ca (R0) | −24,14% | −1.034.494 | 87,4 / 88,6 / 85,9% |
| Swiss Fill 1, 5 ca | −0,75% | −32.496 | 93,5 / 94,2 / 92,8% |
| Swiss Fill 2, 4 ca | 1,86% | 80.380 | 93,1 / 93,8 / 92,3% |
| Swiss Fill 2, 5 ca | 0,81% | 35.280 | 94,2 / 94,8 / 93,5% |
| **TopSpeed 1, 4 ca** | **3,21%** | 140.818 | 92,3 / 93,1 / 91,4% |
| TopSpeed 1, 5 ca | 2,80% | 123.394 | 93,6 / 94,2 / 92,8% |

**Vì sao TopSpeed 1 lợi:** nhanh hơn 20% (3.000 so với 2.500 L/giờ), mỗi ca 4 người thay vì 5, nên 4 ca là đủ.

**Cảnh báo, chưa chắc:**
- (a) **Chưa biết R1 chính thức có cho đổi dây chuyền không.**
- (b) Chi phí chuyển đổi dây chuyền **chưa mô hình** (0 €). Dữ liệu luật official không ghi khoản này; phí năm và vốn đầu tư thì đã tính.
- (c) TopSpeed: tolerance Narrow → hỏng ×1,25 và start-up loss 15% là **ước lượng** từ mô tả.
- (d) Kho TP sẽ đầy hơn → cần thêm chỗ.

→ **Cần người dùng xác nhận (a), (b) trong game** trước khi dùng con số này.

Các tùy chọn khác (5 ca, Swiss Fill 1): PM Minimal + training 0,39%; training 0,22%; increase speed 0,31%; SMED −0,59%.

## 4. Quy trình mentor nhấn mạnh (đội nên làm mỗi round)

Problem → Decision (input nào, từ bao nhiêu đến bao nhiêu) → **Expectation** (KPI nào, phòng nào, trade-off) → Actual → Verify.

Web làm được bước Expectation:
- Chụp "bản chung" trước khi nộp (snapshot có tên).
- Khi có kết quả round, gửi file như các round trial → Claude so model với game từng ô (backtest). Đây đúng là vòng "dự đoán trước, đối chiếu sau" mentor yêu cầu.

## 5. "Demand is proportional, observe the ratio" (tài liệu zip) — đã tính (03/12)

- **Trial:** nhu cầu dự kiến/tuần (tab Product của game) R0 = R1 = R2 cho cả 6 SKU, lệch tối đa 1 đơn vị (tổng 307.782 / 307.782 / 307.783). Promotion giữ Middle cả 3 round. Đội đổi SL hứa, CI, deadline, trade unit, payment term ở R2 mà nhu cầu không đổi → các điều khoản đó đổi **giá** (CI), không đổi **lượng**.
- **Official:** nhu cầu dự kiến R-2 = R0 đúng từng ô (6 SKU, 15 cặp khách × SKU). Promotion R1 khóa → nhu cầu dự kiến R1 nhiều khả năng giữ nguyên.
- **Kết luận:** tỷ lệ không chỉ "ổn định" mà **bằng nhau tuyệt đối**. Thứ thay đổi giữa các round chỉ là nhu cầu thực từng tuần (ngẫu nhiên, CV 44–68%). Câu "demand round này cao hơn" ở buổi mentor là sai nếu xét nhu cầu dự kiến. Model đang dùng nhu cầu = R0 × promotion → đúng, không cần sửa.
- Ý "ratio" của mentor chỉ có ích ở variant có thị trường / sản phẩm / khách mới với nhu cầu ẩn. R1 chính thức không có.

> **26/12/2026:** đối chiếu với kết quả thật Round 3 nằm ở mục 6 của `notes/mentor_sharing_phan_tich.md`.
