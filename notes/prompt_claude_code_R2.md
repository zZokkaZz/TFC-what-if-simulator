# Prompt cho phiên Claude Code khi đã có file Round 2

Model gợi ý: **Opus 5.5, effort xhigh**. Dán nguyên khối dưới vào phiên Claude Code mới (repo TFC-what-if-simulator).

```text
Đọc HANDOFF.md trước, rồi các file nó liệt kê theo đúng thứ tự (CLAUDE.md, PROGRESS.md, MODEL_GUIDE.md, ROUND1_BACKTEST.md, notes/round2_bien_ban.md mục 9–11, notes/round2_bang_dien.md, ASSUMPTIONS.md mục 19–28). Chạy npm install và npm run verify, báo số test.

Đã có kết quả thật Round 2: file "TFC Round 2.xlsx" ở thư mục gốc trên main (tab R2_*, trích bằng notes/prompts_trich_xuat_R2.md). Bản đội đã nộp R2 = notes/round2_M1_patch.json (M1-MQ, model dự báo 10,54%; web để trống số thực tế NCC 10,37%). Game: Weighted ROI 9,17%, hạng 5 nhóm; ROI riêng Round 2 xem tab R2_Finance. Đội hạng 1 đạt 11,81%.

Làm theo thứ tự, báo tôi sau MỖI bước rồi mới làm bước tiếp:

BƯỚC 1 — Nạp dữ liệu (không sửa model)
- git mv file vào data/TFC_Round2.xlsx. KHÔNG đè R0 hay R1.
- Viết scripts/build-data-r2.ts (hoặc mở rộng build-data-r1.ts) đọc theo tiêu đề cột → src/data/round2.json; chạy trong npm run data. Tab/ô nào thiếu hay "thiếu" thì báo, không đoán.
- Dựng bộ quyết định R2 thật từ tab R2_*_decisions (src/model/round2.ts), so với notes/round2_M1_patch.json và tab R2_DOICHIEU, báo ô nào khác.
- Trả lời: 9,17% là ROI riêng R2 hay Weighted ROI? ROI R2 thật bao nhiêu?

BƯỚC 2 — Backtest R2 (không sửa model)
- Viết tests/backtest-r2.test.ts và ROUND2_BACKTEST.md giống ROUND1_BACKTEST.md: chạy model với quyết định R2 thật (có và không nhập số NCC thật của game: CI, reliability, rejection).
- So TỪNG DÒNG: P&L Finance (mọi dòng), Investment từng dòng, SL từng khách và SKU, penalty/bonus, obsolete từng SKU và từng NL, tồn NL/TP, availability, kho NL/TP (cube, overflow, giờ, thời vụ), tank yard, dây chuyền (run/changeover/breakdown/overtime, adherence), máy trộn, phí vận chuyển và số lần giao từng NCC, cỡ đơn PET (lot 0,3) và Pack (FTL), KPI mới (DSO, DPO, Source cycle time, Make cycle time, tank yard, shelf life customer).
- Bảng "lệch ROI từ đâu": xếp các dòng theo € lệch, cộng dồn ra đúng khoảng cách model − game.

BƯỚC 3 — Chấm từng giả định
Với mỗi hệ số trong src/model/assumptions.ts (COEFFS/EST) và mỗi giả định ASSUMPTIONS.md mục 19–28, nhất là: deliveryWindowSpread, tác dụng intake 1 ngày, phần cộng thêm cỡ đơn NL ở lot < 1 tuần (orderOffsetWeeks), reliability NCC mới khi hạ cam kết, thưởng SL khi vượt ít, giờ kho TP khi deadline 20.00, capacitySlopeB/C, penalty theo mức thiếu, obsolete theo tuổi tồn, payment term → phải thu / phải trả (so DSO/DPO), quality Orange Middle, PET 27 pallet/FTL, Vitamin C số IBC/đơn.
Xếp vào 3 nhóm, kèm số bằng chứng R2: (a) ĐÃ ỔN (R0+R1+R2 khớp), (b) SAI — cần sửa (bao nhiêu, theo hướng nào), (c) CHƯA KIỂM ĐƯỢC (R2 không chạm tới).

BƯỚC 4 — Hiệu chỉnh (tôi cho phép sửa model ở bước này, theo đúng quy tắc HANDOFF mục 3–4)
- Chỉ sửa các mục nhóm (b), mỗi sửa có bằng chứng R2, ưu tiên theo € lệch.
- Bắt buộc giữ: R0 đúng từng ô (ROI −7,68%), backtest R1 xanh, KHÔNG nới ngưỡng, không xóa test. Sửa xong thêm ngưỡng backtest R2 tương tự R1 (ROI ±0,5 điểm…).
- Không gõ tay số game vào code; hệ số mới vào COEFFS có nguồn "R2".
- Báo bảng trước/sau: ROI model R1, R2 so với game; còn lệch gì và vì sao chưa sửa.
- Ghi ASSUMPTIONS.md, PROGRESS.md, HANDOFF.md; npm run verify xanh; commit, push nhánh riêng, PR nháp.

BƯỚC 5 — Học từ đội 11,81%
- Đọc tab R2_Ranking và mọi số về đội khác có trong file. Nếu có quyết định/chiến lược của đội top (Sales/Purchasing/SC/Ops "show"), so với của mình, ước lượng bằng scripts/eval.ts xem khác biệt nào giải thích được khoảng cách 9,17 → 11,81. Không có dữ liệu thì nói rõ, không đoán.

BƯỚC 6 — Phương án Round 3 (chỉ khi tôi bảo)
- Hỏi tôi trước: ô nào bị khóa ở R3 (máy trộn, NCC, promotion…), luật/mục mới (CO2?).
- Tối ưu bằng model ĐÃ hiệu chỉnh, mục tiêu bền: ROI thấp nhất qua các kịch bản cho mọi hệ số còn "chưa xác minh" (×0,5 / ×1 / ×2), giữ biên SL ≥ 0,5 điểm, ưu tiên lời từ phần đã kiểm bằng số thật. So với phương án ROI tối đa và nói rõ chênh lệch.
- Script tạm đặt scripts/zz-*.ts và xóa trước khi commit.

Trao đổi tiếng Việt, câu ngắn. Mọi số "của game" phải chép đúng từ file Excel; số mô hình ghi rõ là mô hình.
```
