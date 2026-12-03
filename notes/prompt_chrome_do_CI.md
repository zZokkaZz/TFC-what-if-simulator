# Prompt cho Claude in Chrome: đo CI theo service level (vòng chính thức, Round 1)

> Dùng: mở game, đăng nhập sẵn, vào màn hình Sales Round 1. Dán nguyên khối dưới đây cho Claude in Chrome.
> Mục đích: lấy thêm điểm cho bảng CI theo SL để simulator tính phạt / thưởng chính xác hơn (ASSUMPTIONS mục 34).
> Kết quả: dán bảng Claude in Chrome trả về vào chat Claude Code (hoặc thêm vào tab `R1_Sales_negotiate` của file Excel rồi upload).

---

```
Bạn đang ở trang game The Fresh Connection (vòng chính thức, Round 1), màn hình Sales → hợp đồng khách hàng.
Nhiệm vụ: CHỈ ĐỌC số contract index (CI) khi đổi service level trong form Negotiate. KHÔNG nộp bài.

LUẬT AN TOÀN (bắt buộc):
1. Chỉ bấm nút "Calculate" NẰM TRONG form/popup Negotiate của từng khách (nút tính CI của hợp đồng).
   TUYỆT ĐỐI KHÔNG bấm nút Calculate / Run / Submit của cả round (nút đó = nộp bài).
2. KHÔNG bấm Save / Accept / Deal / OK để lưu hợp đồng. Đo xong mỗi khách thì đặt service level về lại giá trị ban đầu
   (90%), bấm Calculate trong form để chắc CI quay về số ban đầu, rồi bấm Cancel / đóng form.
3. Chỉ đổi đúng ô "Service level" (agreed service level). Không đổi ô nào khác (shelf life, payment term, trade unit,
   order deadline, SL type).
4. Nếu không chắc nút nào là nút tính CI trong form, DỪNG và hỏi tôi, đừng đoán.

CÁCH LÀM cho từng khách: Super, Convi, SAVE
1. Mở form Negotiate của khách. Ghi lại các giá trị ban đầu của mọi ô và CI đang hiện.
2. Lần lượt đặt service level = 86%, 95%, 96%, 97%, 98%, 99%. Mỗi lần: bấm Calculate trong form, chờ số cập nhật,
   đọc CI (giữ đủ số chữ số game hiện, vd 0,8123).
3. Kiểm tra lại 1 điểm đã biết: đặt 90% → CI phải ≈ CI ban đầu (Super ≈ 0,9443, Convi ≈ 0,901, SAVE ≈ 0,8878).
   Nếu khác nhiều, ghi chú lại.
4. Trả service level về 90%, Calculate trong form, rồi Cancel / đóng form (không lưu).

TRẢ VỀ đúng bảng này (dấu phẩy thập phân hay dấu chấm đều được, nhưng giữ nguyên chữ số game hiện):

| Khách | SL | CI |
|---|---|---|
| Super | 86% | ... |
| Super | 95% | ... |
| Super | 96% | ... |
| Super | 97% | ... |
| Super | 98% | ... |
| Super | 99% | ... |
| Super | 90% (kiểm) | ... |
| Convi | 86% | ... |
| ... (tương tự Convi, SAVE) | | |

Kèm theo: các giá trị ban đầu của từng form (SL type, SL, shelf life, payment term, trade unit, order deadline, CI)
và xác nhận "đã trả về giá trị ban đầu, không lưu, không nộp".
```

---

**Ghi chú cho đội:**
- Điểm quan trọng nhất là **SAVE 86%**. R0 SAVE đạt 85,9%, đang nằm giữa 2 điểm bảng 85% và 87%; luật phạt lệch nhiều nhất ở khách này.
- Điểm 95–99% dùng khi đội tính hứa SL cao hơn 94% (bảng hiện có 94% rồi nhảy thẳng lên 100%).
- Sau Round 1 chính thức: gửi thêm file kết quả (như các round trial) để kiểm lại thưởng ½, mũ phạt, SMED, changeover.
