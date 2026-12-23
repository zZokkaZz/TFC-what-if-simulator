# Dò phương án Round 3, lần đầu (23/12/2026)

> Số trong file là **[model]**, là mức TĂNG ROI (điểm %) so với bộ R3 đang nhập (= bộ đã nộp Round 2). Chưa phải phương án nộp.
> Chạy lại: `npx tsx scripts/do-phuong-an-r3.ts Conventional noinflate`. Forecast khóa ở 0% của game.

Bộ đang nhập: model mới 29,76%, model trước 22/12 26,35%. Game Round 2: 29,38%.

## 1. Từng ô, đổi một mình

| Đổi | Model mới | Model mới, deadline nhạy | Model cũ | Cắt đệm nhạy | Nếu deadline vô tác dụng | Nếu kho tính 182 ngày |
|---|---|---|---|---|---|---|
| SAVE deadline 20.00 → 12.00 | +0,72 | +2,96 | +1,17 | +0,72 | −0,57 | +0,72 |
| SAVE deadline 20.00 → 14.00 | +0,75 | +2,18 | +0,92 | +0,75 | −0,38 | +0,75 |
| SAVE hứa 96 → 95, giữ deadline | +0,43 | +0,43 | +0,75 | +0,43 | +0,43 | +0,43 |
| Orange 1L safety stock 3,1 → 2,8 | +0,42 | +0,42 | +1,75 | +0,05 | +0,42 | +0,42 |
| Orange 1L safety stock 3,1 → 2,5 | +0,63 | +0,63 | +1,89 | −0,11 | +0,63 | +0,63 |
| Kho thành phẩm thuê Conventional | +0,35 | +0,35 | +0,02 | +0,35 | +0,35 | −2,00 |
| SAVE horizon Long → Middle | +0,09 | +0,09 | +0,09 | +0,09 | +0,09 | +0,09 |
| VMI với Squeeze | +0,06 | +0,06 | +0,06 | +0,06 | +0,06 | +0,06 |
| Tự thổi chai, kho NL 150 chỗ / 1 người | +0,07 | +0,07 | +0,78 | +0,07 | +0,07 | +0,07 |
| Như trên, PET safety stock 1,4 → 1,9 | +0,44 | +0,44 | +1,23 | +0,44 | +0,44 | +0,44 |
| Convi hứa 97 → 98 | −0,43 | −0,43 | −0,43 | −0,43 | −0,43 | −0,43 |

Convi: model đoán mức giao thấp hơn game 1,2–1,5 điểm ở cả hai round, nên dòng này bi quan.

## 2. Gộp

| Bộ | Model mới | Model mới, deadline nhạy | Model cũ | Model cũ, deadline nhạy | Cắt đệm nhạy | Deadline vô tác dụng | Kho tính 182 ngày |
|---|---|---|---|---|---|---|---|
| A. Kho tự làm: deadline 12.00, Orange 1L 2,8, horizon Middle, VMI Squeeze | +1,38 | +3,57 | +3,08 | +5,16 | +1,23 | 0,00 | +1,38 |
| B. A + kho Conventional | +1,85 | +4,05 | +3,27 | +5,35 | +1,71 | +0,48 | −0,38 |
| C. B + tự thổi chai (150 chỗ / 1 người, PET 1,9) | +1,94 | +3,80 | +3,96 | +5,67 | +1,82 | +0,83 | +0,07 |

## 3. Đọc thế nào

- Mức +3 đến +4 điểm chỉ có ở cách tính thuận: deadline nhạy, hoặc model cũ. Cách tính chặt cho +1,2 đến +1,9.
- Hai ẩn số quyết định: deadline của SAVE kéo mức giao bao nhiêu, và phí lưu kho tính 130 hay 182 ngày.
- Dò tự do từng ô (nhiều thay đổi nhỏ hơn) tới +2,65 ở model mới, +3,99 ở model cũ. Phần thêm chủ yếu do cắt Orange 1L xuống 2,5 tuần, là chỗ model có thể nhạy quá ít.
- Hạ forecast 5% làm model báo thêm khoảng +0,5: bỏ, vì đó là cắt đệm trá hình.
- Sai số dự báo lúc nộp của hai round trước là −4,09 và +2,87 điểm.

## 4. Dò rộng hơn (24/12): lõi chung

> **ĐÃ THAY** bằng `R3_doi_dau.md`: chấm lại bằng tồn kho thật thì lõi này gần như không còn chắc tăng.

Bộ dò mới (`scripts/bo-cong-cu-r3.ts`) chấm 8 tình huống, gồm cả "deadline vô tác dụng" và "kho tính 182 ngày". Ba lần dò độc lập, 11.415 phương án, kho tự làm. Cả ba cùng chọn: SAVE hứa 95, SAVE chốt đơn sớm hơn (14.00 hoặc 17.00), SAVE horizon ngắn hơn, Orange 1L safety stock 2,5 (chạm sàn), Squeeze cam kết 83%, kho thành phẩm khoảng 1.300 chỗ; VMI Squeeze ở 97% phương án đứng đầu.

| Bộ (`notes/R3_pa_loi_chung.json`) | Xấu nhất | Trung bình 8 tình huống | Cao nhất |
|---|---|---|---|
| Lõi 7 ô, Orange 1L 2,5 tuần | +1,35 | +2,54 | +4,80 |
| Lõi 7 ô, Orange 1L 2,8 tuần | +0,91 | +2,16 | +4,50 |

- Lõi này chắc hơn bộ A ở mục 2: deadline vô tác dụng thì vẫn +1,35 (bộ A: 0,00), nhờ hứa SAVE 95.
- Hơn một nửa mức tăng xấu nhất đến từ cắt Orange 1L, là chỗ model có thể nhạy quá ít.
- Bộ dò KHÔNG được tắt kiểm hàng (model chỉ thấy phí) và không hạ forecast.
- Đưa ChatGPT dò tiếp: `notes/prompt_chatgpt_R3.md`; đóng gói bằng `npx tsx scripts/dong-goi-chatgpt.ts <thư mục>`.
