# Kiểm lại phản biện Antigravity — Round 2 (12/12/2026)

> Đầu vào: `r2_kiem_tra.md` (18 lỗi + 3 nghi ngờ) và `fuzz_loi.json` (hạt 20261212, 500 bộ, 277 bộ ra NaN/Infinity).
> Mỗi mục được chạy lại bằng số trên bộ R2 đang nhập (ROI khởi điểm 22,39%, model). ROI là số **mô hình**, không phải số game.
> Luật và giả định: `ASSUMPTIONS.md` mục 50.

## 1. Kết luận từng mục

| # | Mức | Phát hiện | Kết luận | Đã làm | ROI trước → sau (model) |
|---|---|---|---|---|---|
| 1 | P0 | Changeover / SMED khác tool game (SMED ÷1,3, size changeover tách) | **Một phần.** Model đúng là khác tool. Nhưng tool ≠ kết quả thật: 3 round trial thì model lệch nhau < 2%, tool > 10%. 2 round chính thức thì cả ba cùng lệch 13–17% | Tái tạo tool đúng 158/158 dòng, hiện bảng "số tool" ở tab Round 2. Model **không đổi** | 0 |
| 2 | P0 | Bảng CI R2 thiếu dòng (Pur, Sales SL 75/80%) | **Đúng.** Tight 100%: model dùng ước lượng 0,9804, game 3,0202 | Đọc thêm 49 điểm Purchasing + 33 điểm Sales | Tight 100%: 22,35 → **15,38** (khớp Antigravity). Super SL 80%: 21,81 → **8,38** |
| 3 | P0 | NL không còn SKU dùng → tồn ma, stockWeeks = Infinity | **Đúng** | Không đặt hàng, tồn = 0, stockWeeks = 0 | ≈ 0 |
| 4 | P0 | Raw material costs ÷ doanh thu 0 → Infinity / NaN | **Đúng** | Chặn mẫu = 0 | 0 |
| 5 | P0 | Kiểm `catMgmtOff` dán lọt vào giữa if/else của `forecastPct` | **Đúng** (cả 3 tình huống A/B/C) | Tách khối, thêm test | 0 |
| 6 | P1 | Dual sourcing: phí vận chuyển NCC chính tính trùng, đơn phụ không vào giờ kho NL, cỡ đơn không theo forecast | **Đúng** cả 3 ý. Orange SS 0,5 + Laranja: phí 87.076 → 70.548 (thừa €16.529, khớp) | Phí chính × (1 − phần NCC phụ); dòng đơn kho NL 2,71 → 2,76 / tuần; cỡ đơn = 1 tuần forecast | Vitamin C + Caro: 21,84 (không đổi); SS 0,5: 21,24 → 21,25 |
| 7 | P1 | 0 chỗ kho → utilization Infinity | **Đúng** | Trả 0 | 0 |
| 8 | P1 | 2 dây chuyền: giờ trống tính 168 cứng, cờ quá tải sai | **Đúng** | 168 × số dây chuyền; quá tải khi bất kỳ dây chuyền nào quá tải | 0 (hiển thị) |
| 9 | P1 | Start-up loss từng dây chuyền không định giá lại | **Đúng** (lệch +11,5%) | Định giá lại từng dây chuyền | 0 |
| 10 | P1 | Dropdown forecast chỉ tới +100% | **Đúng** | −100…+305% theo game | 0 |
| 11 | P1 | Đổi máy chính trùng máy phụ → máy phụ "ma" | **Đúng** | Đổi máy chính tự bỏ máy phụ trùng, chuyển ca / SMED / speed sang | 0 |
| 12 | P1 | Cảnh báo cat. mgmt luôn hiện "Realized revenue ±€0" | **Đúng** | Đọc thẳng chênh doanh thu | 0 (hiển thị) |
| 13 | P1 | NCC phụ không có đơn → mất khỏi bảng và cảnh báo, vẫn trừ phí | **Đúng** (−0,55 điểm) | Giữ dòng + cảnh báo "trả phí mà không dùng" | 0 (đã trừ phí từ trước) |
| 14 | P1 | Khoảng nhập rộng hơn game | **Đúng.** Riêng intake: game nhận 16 và 20 → để 1–20 (không phải 1–15) | pallet 0–10.000; FTE 0–50 nguyên; intake 1–20 nguyên; payment NCC 1–8 nguyên. Mở rộng ô CI game vì game có CI 3,2735 và 0,123 | 0 |
| 15 | P1 | Tab Round 2 so tổng giờ 2 dây chuyền với tool 1 dây chuyền; 3 câu cũ | **Đúng** | So từng dây chuyền; sửa câu | 0 |
| 16 | P2 | Trace bỏ sót key bị xóa; thiếu tên SKU | **Đúng** | Duyệt hợp key 2 bên; thêm nhãn | 0 |
| 17 | P2 | 8 nhóm câu chữ cũ / sai số trial | **Đúng** (a–h) | Sửa hết; Payment terms R0 đọc từ dữ liệu | 0 |
| 18 | P2 | Rules lỏng hơn client | **Đúng** | Rules kiểm kiểu phần tử, NCC phụ ≠ NCC chính, 36 ô cat. mgmt. Emulator 110 / 0 | 0 |

Tổng: **16 đúng hoàn toàn, 2 một phần (#1, chi tiết intake ở #14), 0 sai.**

### Fuzz
- 277 bộ lỗi của Antigravity chạy lại: **0 bộ còn NaN/Infinity**, 0 bộ lỗi chạy.
- Fuzz riêng của mình (`tests/fuzz-invariants.test.ts`, 500 bộ) tìm thêm 2 lỗi Antigravity chưa thấy:
  1. **Phạt ở nhánh dự phòng không có trần.** Luật game đã xác minh: phạt ≤ contracted × min(1, 0,30 / CI). Trần chỉ áp ở nhánh bảng.
  2. **CI ước lượng âm** khi hạ nhiều bậc → contracted âm, "phạt" dương.
- Đã sửa cả hai. Kịch bản cực đoan đổi nhiều (bộ R2 gốc không đổi, 22,39%):

| Kịch bản | Trước | Sau |
|---|---|---|
| 1 ca | −91,63% (doanh thu 0) | −19,57% (doanh thu 2.535.579) |
| SS TP 0,5 tuần mọi SKU | −37,25% | −2,64% |
| Orange SS 0,5 tuần | −87,78% | −15,36% |
| Mọi khách SL 75% | 14,35% | −77,34% (CI bảng game rất thấp) |

### 3 điểm "nghi ngờ" — giữ nguyên, chưa đủ số game
1. Phí Outbound order lines / orders giữ R0 khi bỏ SKU.
2. TopSpeed 1 "Tolerances: Narrow" × rejection bao bì.
3. Run ở P = 1 ngày (model cộng giờ start-up vào run).

### Phát hiện thêm khi kiểm
- **Ô "CI game" Purchasing ghim theo hợp đồng R2.** Đổi điều khoản mà không xóa ô → model vẫn dùng CI cũ. Đây là lý do Tight 100% vẫn ra 22,35% trên bộ R2 kể cả sau khi thêm bảng.
  - Đã làm: cảnh báo dưới ô và trong bảng cảnh báo khi ô lệch bảng game > 0,005.
  - Không tự xóa ô, vì có thể là số game vừa Calculate.
- **Máy thứ 2 cùng loại** ("TopSpeed 2"…): game cho mua, nhưng chưa có thông số → web chưa có.

## 2. Bài học

1. **Đọc hết mọi khối của bảng game, có test đếm dòng.** Thiếu 1 khối R2_Pur_negotiate làm Tight 100% lệch 7 điểm ROI. Nay `tests/r2-pur-ci.test.ts` so từng dòng sheet với dữ liệu web.
2. **Luật đã xác minh phải áp ở MỌI nhánh tính.** Trần phạt chỉ có ở nhánh bảng, còn nhánh dự phòng thì không → kịch bản cực đoan tệ gấp 4–5 lần luật game.
3. **Test bất biến (fuzz) phải nằm trong bộ test.** Mọi số hữu hạn, CI ≥ 0, phạt ≤ trần: một test bắt được 5 lỗi một lúc.
4. **Mở rộng 1 → N (dây chuyền, NCC) phải rà mọi chỗ viết cứng** (`168`, `lines[0]`, "phí NCC chính giữ nguyên").
5. **Ô "số game" ghim sẵn là bẫy khi đổi điều khoản.** Ô nhập tay phải tự báo khi không còn khớp điều kiện hiện tại.
6. **Tool của game ≠ engine của game.** Trước khi đổi model theo tool, so với kết quả thật đã nộp.
7. **Sau mỗi tính năng, rà câu chữ cũ.** 8 nhóm câu nói "chưa mô hình" cho thứ đã mô hình.
8. **Khoảng nhập web + rules lấy từ sheet game, có test** (`tests/limits-game.test.ts`). Không đoán.
9. **Khi dán khối code vào if/else, đọc lại cả cấu trúc** (lỗi #5).
