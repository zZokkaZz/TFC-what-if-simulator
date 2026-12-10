# Tóm tắt cho phiên Claude Code mới: model + quyết định Round 1 chính thức → ROI (10/12/2026)

> Đọc sau `HANDOFF.md`. Mục đích: hiểu model và lý do của từng quyết định R1 TRƯỚC khi đọc dữ liệu kết quả R1. Mọi số ROI dưới đây là **model, ước lượng** (lệnh `OFFICIAL=1 npx tsx scripts/eval.ts notes/round1_official_patch.json`), trừ chỗ ghi [game].

## 1. Bối cảnh

- Game The Fresh Connection (TFC), VSCC 2027, Team 48, vòng **chính thức**. Người dùng = VP Operations, trao đổi tiếng Việt, câu ngắn, không đọc code.
- Round 0 [game]: ROI **−24,14%**. R0 thua chủ yếu vì phạt service level €955.744 (26% contracted), dây chuyền quá tải (adherence 74%, overtime 19,3 giờ/tuần, thuê ngoài 4,7 giờ/tuần), mọi SKU chạm hạn tuổi tồn, obsolete 7,8–12,5%.
- Round 1 đã nộp đúng `notes/round1_official_patch.json` (đội kiểm từng ô: khớp; CI game khớp CI model, Super 0,9319 vs 0,9318). Kết quả [game, dashboard]: ROI **22,5%**; model dự kiến **18,44%** (thận trọng 16,92%). Chi tiết kết quả chưa trích (prompt: `notes/prompts_trich_xuat_official_R1_KQ.md`).

## 2. Model chạy thế nào (đọc thêm `MODEL_GUIDE.md`)

- `simulate(inputs, data)` (`src/model/simulate.ts`) là hàm thuần: Ops (`ops.ts`: kho NL / TP theo ngày, máy trộn, dây chuyền, giờ công) → Supply Chain (`supplyChain.ts`: tồn, availability NL, obsolete theo tuổi tồn) → Sales (`sales.ts`: SL SKU → SL khách → phạt / thưởng theo bảng CI) → Purchasing (`purchasing.ts`: giá × CI × lượng + phí vận chuyển) → Finance (`finance.ts`: P&L, Investment, ROI).
- **Neo R0** (`anchor.ts`): số hiển thị = số sheet R0 × (model mới ÷ model baseline). Không đổi gì → đúng từng ô sheet. Model chỉ quyết định PHẦN THAY ĐỔI.
- **Hệ số chưa chắc** gom ở `src/model/assumptions.ts` (COEFFS: giá trị, nguồn, trạng thái "đã / chưa xác minh"). Không đổi hệ số để "cho khớp"; đổi phải có bằng chứng số và ghi ASSUMPTIONS.
- **Hai cách nhìn rủi ro:** "thận trọng" (độ dốc năng lực → SL 0,25 thay 0,5); `scripts/robustness.ts` lật từng trong 20 giả định; "SL trượt k điểm" (`slipRoi` trong `scripts/eval.ts`).
- **Luật quan trọng đã kiểm bằng số game:** phạt = 2 × độ tụt CI trên bảng Negotiate, **trần 0,30 điểm CI** (SAVE R0 đúng 0,300000); thưởng ½ độ tăng CI (khớp trial R1, official chưa kiểm); phí vận chuyển + 10,5% hành chính, Pallet > 1 xe = xe đầy giá FTL + phần dư, số xe/IBC không làm tròn; hạ agreed reliability → thực tế giảm ×2 (trial R2); lot size bị trade unit làm tròn lên.

## 3. Quyết định R1 và ROI đến từ đâu

**P&L: R0 [game] → R1 (model)**

| Dòng | R0 [game] | R1 model |
|---|---|---|
| Realized revenue | €2.664.022 | €3.870.115 |
| — trong đó phạt / thưởng SL (Super / Convi / SAVE) | −€158.819 / −€114.943 / −€681.982 | +€28.323 / +€35.485 / +€66.943 |
| COGS | €2.254.553 | €1.974.651 |
| Gross margin | €409.469 | €1.895.464 |
| Indirect cost | €1.443.963 | €1.223.312 |
| Operating profit | −€1.034.494 | €672.152 |
| Investment | €4.284.753 | €3.645.351 |
| **ROI** | **−24,14%** | **18,44%** |

**Từng phòng góp bao nhiêu (model):** các phòng phụ thuộc nhau, nên đo 2 cách.

| Phòng | Trả riêng phòng đó về R0 (các phòng khác giữ R1) | Chỉ đổi riêng phòng đó (các phòng khác giữ R0) |
|---|---|---|
| Operations | ROI còn −9,52% (mất 28 điểm) | −2,72% |
| Supply Chain | 7,74% (mất 10,7 điểm) | −15,87% |
| Purchasing | 12,19% (mất 6,3 điểm) | −38,98% (đổi NCC / lot nhỏ mà dây chuyền chưa đủ → thiếu hàng) |
| Sales | 13,42% (mất 5,0 điểm) | −19,76% |

Đọc: **Ops là đòn bẩy chính** (4 ca + SMED + speed + PM + training → đủ năng lực → SL ~95,8% > hứa 92% → hết phạt, có thưởng). SC (interval ngắn, SS hợp lý) giảm obsolete và tồn. Purchasing giảm giá mua (CI) và phí vận chuyển, nhưng chỉ có lời khi dây chuyền đủ năng lực. Sales hạ shelf life 68% (bớt obsolete), SL hứa 92% (CI cao hơn), payment 1 tuần (bớt phải thu).

**Quyết định từng phòng (R0 → R1) và chuỗi tác động:**
- **Ops:** 3 → 4 ca (+€100k lương, nhưng overtime 19,3 → ~2 giờ, thuê ngoài gần 0, adherence 74 → ~90%); PM A little, training, SMED (−30% changeover), speed (+10%); kho NL 1700 → 500 chỗ, 2 FTE, intake 3; kho TP 1200 → 1465, 3 FTE; inspection Bio Mango + C Plus Plus.
- **SC:** interval 15 → 4 / 15 / 6 / 8 / 15 / 10 ngày (Orange 1L, Orange/Mango 1L, Orange/Mango+C 1L, Orange PET, C-power PET, Mango PET); SS TP 2.8 / 2.2 / 2.5 / 2 / 2.7 / 2.4; SS / lot NL: Pack 2.1 / 1.2, PET 1.4 / 0.3, Orange 4 / 0.5, Mango 4.6 / 2.6, Vitamin C 4.4 / 2.1.
- **Purchasing:** đổi 3 NCC (PET L'astique → Transparant FTL 93%; Orange Laranja → Squeeze Tank 88%; Vitamin C Dose → C Plus Plus IBC 90%); Tight FTL 87%; Bio Mango High 98% (thí nghiệm E3b, E6); payment 8 tuần cả 5.
- **Sales:** SL hứa 90 → 92, shelf life 75 → 68, payment → 1 tuần cả 3 khách.
- **KPI:** 12 KPI không trùng (file phương án mục 11).

## 4. Model đang đoán ở đâu (xem trước khi đọc kết quả R1)

Xếp theo độ ảnh hưởng ROI (file phương án mục 6, 10):
1. Năng lực dây chuyền → plan adherence → SL (`capacitySlopeB` 0,5; nếu 0,1: ROI 14,7%). Kỳ vọng adherence ~90%, SL khách 95,8–95,9%.
2. Thưởng ½ độ tăng CI (phẳng 0,675%: 15,5%; ⅓: 17,2%). Kỳ vọng thưởng Super / Convi / SAVE +€28k / +€35k / +€67k.
3. Obsolete theo tuổi tồn (`obsoleteAgeSpreadScale` 4; hệ số 8: 16,0%, 2: 21,2%). Kỳ vọng KPI obsolete ~6,5%.
4. Dao động giờ kho TP (`fgDailyAmplitudeWeight`); thời vụ kho TP kỳ vọng ~€32k.
5. Reliability 3 NCC mới (đoán Transparant 87,8%, Squeeze 82,8%, C Plus Plus 84,8%).
6. Overflow kho NL thu nhỏ ×0,19 theo R0 (kỳ vọng €3.030; thô €15.600). Dashboard [game] R1: overflow kho NL 1,7%.
7. Payment terms âm (kỳ vọng −€114k), Interest âm.
8. Phí hủy hợp đồng = 0 (chưa kiểm).
9. Cỡ đơn / số chuyến sau làm tròn trade unit (bảng mục 1 file phương án; trial R2 game ít chuyến hơn model).

Số kỳ vọng đầy đủ để so: `notes/round1_official_phuong_an.md` mục 4 (bảng kỳ vọng) và mục 1 (cỡ đơn).

## 5. Lịch sử cần biết (chi tiết ở các file)

- Trial R0–R2: model hiệu chỉnh trên trial (`ROUND1_BACKTEST.md`, `ROUND2_BACKTEST.md`, `notes/round2_bien_ban.md`). Dự báo ngoài mẫu trial R2 lệch +1,8 điểm ROI, chủ yếu ở chuỗi SL.
- Phản biện Antigravity (Gemini) 2 lần: `notes/phan_bien_antigravity_ketqua.md`. Đã sửa: phí vận chuyển (10,5%, FTL), trần phạt 0,30, cache COEFFS, điểm Ops, cận / trần thời vụ kho… Chưa sửa có lý do: intake không áp cho Tank (sửa làm trial R2 khớp kém), 1 drum = 1 pallet.
- Quyết định đã chốt và giả định: `ASSUMPTIONS.md` mục 30–41; nhật ký `PROGRESS.md`.

## 6. Khi có dữ liệu kết quả R1

Làm theo `notes/prompts_trich_xuat_official_R1_KQ.md` mục "Sau khi có file". Nguyên tắc: so từng chỉ số với kỳ vọng mục 4 trên; mỗi chỗ lệch tìm mắt xích (mục 4 bài này) và hệ số tương ứng; chỉ hiệu chỉnh khi có bằng chứng số; không nới test cũ; giả định chưa chắc thì hỏi người dùng.
