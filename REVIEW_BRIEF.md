# REVIEW_BRIEF — dành cho AI kiểm định bên ngoài (Antigravity / Gemini / Claude khác)

> Cập nhật 07/12/2026. Lần phản biện 1 đã được kiểm lại: `notes/phan_bien_antigravity_ketqua.md` (đọc trước để không lặp lại các phát hiện đã bị dữ liệu bác bỏ). Bạn là **người phản biện độc lập**, không phải người sửa. Mục tiêu: tìm lỗi, chỗ lạc quan, giả định yếu trong model và phương án Round 1 chính thức, có bằng chứng. Prompt từng bước: `notes/prompts_antigravity.md`.

## 1. Luật khi kiểm (bắt buộc)

1. **CHỈ ĐỌC repo.** Không sửa file trong `src/`, `data/`, `tests/`, `scripts/`, `notes/`, các file `.md` gốc. Chỉ được tạo file trong `review/` (báo cáo, script tạm của bạn).
2. **Không truy cập game** `game.thefreshconnection.eu`. **Không chạy** `notes/mentor-sharing/Python-Crawl_TFC_(Global).py` hay script cào game nào trong file zip.
3. **Không bịa số.** Mọi số ghi nguồn: `[game]` (chép từ file Excel trong `data/`, ghi tab + ô/dòng), `[model]` (chạy lệnh nào ra), `[mentor]` (file nào, năm trước), `[suy luận]`.
4. Báo lỗi phải có: file:dòng, lệnh tái hiện, số kỳ vọng vs số thực, mức nghiêm trọng (điểm ROI ảnh hưởng ước tính).
5. Phân biệt rõ **lỗi code chắc chắn** / **giả định có bằng chứng ngược** / **giả định chưa kiểm được** / **ý kiến**.

## 2. Bối cảnh 30 giây

- Game The Fresh Connection (TFC), VSCC 2027, Team 48. 4 phòng: Purchasing, Operations, Sales, Supply Chain. Xếp hạng theo **ROI** từng round (26 tuần). Các round không mang hiệu ứng sang nhau.
- Đã chơi **2 round trial** (dữ liệu `data/TFC_Round0/1/2.xlsx`, kịch bản khách F&G / LAND / Dominick's). Giờ là **vòng chính thức** (`data/official/`, khách Super / Convi / SAVE), Round 0 official ROI **−24,14%** [game], chưa nộp Round 1.
- Repo là web app what-if: `simulate(inputs, data)` thuần (`src/model/`), neo về R0 (không đổi quyết định → mọi số = đúng sheet).
- Phương án Round 1 chốt 09/12: `notes/round1_official_phuong_an.md` (patch `notes/round1_official_patch.json`; bản 07/12: `_0712.json`; bản 03/12: `_0312.json`). Model (sau sửa 09/12, gồm trần phạt 0,30): ROI 18,46%, thận trọng 16,93%, tệ nhất khi lật 1 giả định 14,53%. Khác 07/12 duy nhất: PET đổi sang Transparant (sau khi sửa lỗi phí vận chuyển FTL do Antigravity lần 2 tìm ra).
- Một bảng tính Excel độc lập của đội (`notes/team_excel/TFC_Model_R0_-_R1.xlsx`) cho **cùng bộ quyết định** ra ROI −19,4%. Chênh chủ yếu ở 1 giả định: SL tăng bao nhiêu khi dây chuyền hết quá tải (mục 5).

## 3. Bản đồ file

| Nhóm | File | Đọc để |
|---|---|---|
| Trạng thái | `HANDOFF.md`, `CLAUDE.md`, `PROGRESS.md` | Luật dự án, đang ở đâu |
| Giả định | `ASSUMPTIONS.md` **mục 30–37** (official); 1–29 (trial) | Mọi hệ số, nguồn, trạng thái |
| Luồng model | `MODEL_GUIDE.md`, `src/model/simulate.ts` → `ops.ts`, `supplyChain.ts`, `sales.ts`, `purchasing.ts`, `finance.ts`, `anchor.ts`, `calibration.ts`, `assumptions.ts` (COEFFS) | Cách tính |
| Dữ liệu official | `data/official/TFC_Official_R0.xlsx`, `TFC_Official_R1.xlsx`, `R1_Sales_negotiate_them.csv` → `scripts/build-data-official.ts` → `src/data/official/round0.json` | Số game |
| Phương án R1 | `notes/round1_official_phuong_an.md`, `notes/round1_official_patch.json` | Quyết định, kỳ vọng, rủi ro |
| Kiểm định trước | `notes/kiem_dinh_doc_lap.md` | Độ nhạy 184 ô, top rủi ro lạc quan |
| Trial | `ROUND1_ANALYSIS.md`, `ROUND1_BACKTEST.md`, `ROUND2_BACKTEST.md`, `notes/round2_bien_ban.md`, `data/TFC_Round*.xlsx`, `data/TFC_Analysis_R-2_R2.xlsx`, `tests/backtest-r1.test.ts`, `tests/backtest-r2.test.ts` | Model đã sai ở đâu, học gì |
| Mentor | `notes/mentor-sharing/*.md` (chữ), file zip gốc ở `review_inputs/mentor_zip/` (ảnh, PDF), `notes/mentor_sharing_phan_tich.md`, `notes/mentor_buoi_trao_doi_phan_tich.md` | Mentor (năm trước) nói gì, đội đã kiểm ý nào |
| Công cụ | `scripts/eval.ts`, `scripts/robustness.ts`, `scripts/optimize-official.ts`, `scripts/sensitivity.ts` | Chạy kịch bản, không sửa model |

## 4. Lệnh chạy

```bash
npm install
npm run verify
```
Phải ra 557/557 test xanh + build OK (09/12).

```bash
OFFICIAL=1 npx tsx scripts/eval.ts "$(cat notes/round1_official_patch.json)"
```
In ROI, ROI thận trọng, SL trượt 1/2 điểm, SL khách, KPI của phương án.

```bash
OFFICIAL=1 npx tsx scripts/robustness.ts review/x.json
```
`x.json` = `[{"patch": {...}}]`. Chạy 20 biến thể giả định + bi quan kết hợp.

```bash
OFFICIAL=1 npx tsx scripts/sensitivity.ts 2
```
Đổi từng ô một, phân rã ô đổi ROI > 2 điểm.

Script tạm của bạn: đặt trong `review/`, import bằng đường dẫn tương đối tới `src/` và `scripts/`.

## 5. Chỗ yếu đã biết — hãy tấn công trước

| # | Giả định | Ở đâu | Vì sao đáng ngờ |
|---|---|---|---|
| 1 | **SL tăng theo plan adherence** (`capacitySlopeB` 0,5; thận trọng 0,25) | `supplyChain.ts`, `assumptions.ts` | Gánh ~24 điểm ROI. Hiệu chỉnh trên trial (R0→R1: adherence +10,9 → SL khách +4,2…4,7), official nhảy xa hơn nhiều (74 → 90%). Excel của đội dùng 0,1 |
| 2 | SL khách = SL SKU khuếch đại mũ 1,4 (`customerShortageExp`) | `sales.ts` | Hiệu chỉnh trial |
| 3 | Phạt = 2 × hụt CI bảng, **neo R0 từng khách** (SAVE ×0,77) | `sales.ts` `tableRuleRate` | SAVE lệch luật, chưa giải thích |
| 4 | Thưởng = ½ độ tăng CI khi vượt SL hứa | `assumptions.ts` | Khớp trial R1 3/3 khách, chưa kiểm official; gánh ~3,6 điểm |
| 5 | Obsolete theo tuổi tồn (độ phân tán) | `supplyChain.ts` | Biến thể ×8 → −2,5 điểm |
| 6 | Cỡ đơn NL = lot + **offset cộng** ~0,9 tuần (hiệu chỉnh R0) | `supplyChain.ts` `componentFlows` | Lot 0,3 tuần → đơn thật ~1,1 tuần. Nếu offset là nhân thì nhiều lần giao hơn → giờ kho, phí đơn, vận chuyển cao hơn |
| 7 | Thời vụ kho TP khi FTE 5 → 3 | `ops.ts` `warehouse` | Web €33k, Excel đội €72k |
| 8 | Phí hủy hợp đồng NCC = 0 | — | Bằng chứng ở `round1_official_phuong_an.md` mục 10 |
| 9 | "Payment terms" (Investment) được âm (−€110k) | `finance.ts` | Game chưa từng thấy âm |
| 10 | Reliability NCC mới (đoán) | `purchasing.ts` | Trial R2: Tampa thực tế thấp hơn đoán 10 điểm |
| 11 | Giờ PM: Info Center official nói nằm trong "breakdown"; ghi chú trial (`ROUND1_BACKTEST.md` mục 9) nói game gộp vào changeover | — | Mâu thuẫn |
| 12 | Changeover model thấp hơn game ~20% | `ops.ts` | Đã biết, chưa sửa |
| 13 | Vách SL: SL thật thấp hơn model 4 / 5 điểm → ROI 7% / −3% (hứa 92%) | phương án mục 4.4 | Có nên hứa 91%? |

**Thành tích dự báo trial:**
- R1: model 4,29%, game 5,04%.
- R2: lúc nộp 10,54%, game 9,17%. Sau hiệu chỉnh model ra 9,37%.

## 6. Đầu ra mong muốn

Mỗi bước 1 file trong `review/antigravity/` (tên trong prompt). Cuối cùng `review/antigravity/05_ket_luan.md`:
- Bảng phát hiện xếp theo mức ảnh hưởng ROI.
- Giả định bạn tin là sai, kèm bằng chứng.
- Khoảng ROI bạn tin cho phương án.
- Thay đổi quyết định bạn đề xuất (nếu có), mỗi cái kèm ROI chạy bằng `scripts/eval.ts`.
