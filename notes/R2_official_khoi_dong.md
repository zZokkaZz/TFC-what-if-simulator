# Khởi động ROUND 2 CHÍNH THỨC — đọc ngay sau HANDOFF.md

> Viết 11/12/2026 (tối), cuối phiên hiệu chỉnh R1. Chat mới đọc file này để biết: đã làm gì, model đang ở đâu, đội đang nhắm tới đâu, và làm gì khi người dùng upload file Round 2.
> Người dùng: **CEO, Team 102** (VSCC 2027; xác nhận 11/12 khuya, trước ghi VP Operations). Trao đổi tiếng Việt, câu ngắn, giải thích bằng số và hậu quả. Người dùng **không** muốn tự gõ lệnh git / terminal: Claude tự làm hết.

## 1. Kết quả Round 1 chính thức (số game, `src/data/official/round1_results.json`)

| Chỉ số | Mình | Ghi chú |
|---|---|---|
| ROI | **22,53%**, hạng 6 | Đội top **28,4%** |
| Hạng phòng | Sales 53 · Ops 50 · Purchasing 5 · SC 48 | Purchasing tốt; Sales kém nhất |
| SL đạt (order lines) Super / Convi / SAVE | 97,8 / 99,1 / 96,4% | Đã **hứa 92%** cả 3 → chỉ được thưởng ½ |
| Gross margin | €2.014.237 | Đầu dải €2.237.960 (+224k ≈ 5,9 điểm ROI) |
| Stock products | 3,37 tuần | Đầu dải 2,14 tuần |
| Dây chuyền | 4 ca, 35,8 giờ/tuần không dùng | |

Tài khoản game ghi **Team 102**: người dùng **đã xác nhận Team 102** (11/12). Team 48 trong tài liệu cũ là sai.

> Giải thích dài từng quyết định R1 (vì sao chọn, ảnh hưởng chéo phòng, kết quả thật): `notes/GIAI_THICH_QUYET_DINH_R1.md`.

## 2. Vì sao đội top hơn ~6 điểm (`OFFICIAL_R1_ANALYSIS.md` mục 9, 9.6)

1. **Hứa SL quá thấp.** Tính bằng số game: chỉ đổi hứa 96% cả 3 khách → ROI 26,2%. Đây là việc lớn nhất (~+3,5 điểm).
2. **Shelf life hứa 68% làm mất CI** (~118k). Nâng **đồng bộ cả 3 khách** lên ~72% lời thêm ~+0,6 điểm. Đừng nâng riêng 1 khách: nếu game lấy shelf life cao nhất trong các khách mua SKU, cả 6 SKU phải tươi hơn mà chỉ 1 khách trả thêm CI.
3. **Tồn TP thừa**: SS TP 1,2–2,5 tuần cho SKU nhỏ là đủ.
4. Giữ 4 ca, SMED, speed. 3 ca kém hơn.

Bộ "P1" (Antigravity đề xuất, Claude Code chạy lại trên model hiện tại): ROI model **28,24%**, khi SL trượt 1,5 điểm còn **26,91%**. Gồm:
- hứa SL 96% cả 3 khách, shelf life 72%;
- 4 ca, kho NL 350, kho TP 1.100;
- SS TP 1,2–2,5 tuần.

Hứa 98% cả 3 khách: 28,02% / trượt chỉ còn 23,81%, rủi ro cao.

**Quy tắc hứa SL (đã kiểm):**
- Thưởng = ½ × (CI bảng tại SL đạt − CI bảng tại SL hứa) × contracted ÷ CI.
- Phạt = 2 × chênh CI, trần 0,30 CI.
- Vì vậy hứa ở mức xác suất trượt ~15–33%, tức dự báo model **đã khử lệch** trừ 1–1,5 điểm. SAVE chiếm ~56% doanh thu: chọn vùng an toàn hơn.
- Khử lệch từng khách: SAVE model vẫn cao hơn game ~1,3 điểm (deadline 20.00, giao Pallet).

## 3. Model hiện tại (main sau PR #51)

- `npm run verify`: **582/582** test xanh.
- Backtest official R1 (số NCC thật): ROI **22,39%** vs game 22,53%. Với số NCC đoán: 22,11%.
- Trial R1 / R2 vẫn khớp trong ngưỡng cũ; không nới ngưỡng nào.

**Đã sửa hôm 10–11/12** (ASSUMPTIONS 42–45):
- Obsolete theo interval; SL phần capacity; overtime; σ SS TP.
- `reliabilityRaiseFactor` = 1.
- Giá vốn TP trong tồn tính cả chi phí sản xuất + hàng hủy. Stock official +10,8 → +5,6%.
- SL khách có phần thiếu do **order deadline** (0,15 điểm SL/giờ sau 12.00, không co); `customerShortageExp` 1,7.

**Còn lệch, biết hướng** (dùng làm biên an toàn, đừng để tối ưu khai thác):

| Chỗ lệch | Model | Game | Hướng lệch |
|---|---|---|---|
| SL SAVE | cao hơn ~1,3 điểm | | lạc quan |
| Obsolete KPI | 4,0% | 1,9% | bi quan |
| Plan adherence | 91,1% | 94,0% | bi quan |

Thêm: Stock vẫn +5,6% (do cỡ đơn Orange: model 60.000 L, game 51.164 L); overflow kho TP thấp hơn game ~11k; Energy / Water chưa mô hình.

**Đề xuất sửa model P1–P3 chưa làm**, chờ kết quả official R2 để không khớp đuổi 1 round: cỡ đơn Orange, overflow kho TP, Water theo giờ rửa máy trộn, quality → rejection, mũ obsolete. Danh sách: `OFFICIAL_R1_ANALYSIS.md` 9.6.

**Chưa có trong model:**
- frozen period;
- phí đổi máy;
- deadline → giờ kho TP (chỉ cảnh báo);
- trade unit → SL;
- promotion (đang khóa).

## 4. Round 2: cái gì mới / mở khóa (CHƯA KIỂM — chờ file)

Antigravity đọc game và báo R2 có thêm:
- Forecasting;
- Promotion;
- Category management;
- **Mixers & Lines** (đổi máy trộn / dây chuyền);
- **Dual sourcing** (2 NCC cho 1 NL).

Game cũng có **Production interval tool** (Supply Chain): số của chính game về chi phí tồn / start-up loss / changeover theo interval, dùng để hiệu chỉnh.

Hiện web khóa máy trộn, dây chuyền, SL type, promotional pressure, promotion horizon (`src/ui/dataset.ts` LOCKS). **Chỉ mở khóa ô nào file R2 / màn hình game cho thấy là đổi được.**

Model đã có sẵn (từ trial) nhưng chưa kiểm ở official: bảng 3 máy trộn, 4 dây chuyền, promotion theo trial. Forecasting, category management, dual sourcing **chưa có công thức**: phải lấy luật từ Info Center trong file. Chưa có luật → gắn "ước lượng" và hỏi người dùng, **không bịa**.

## 5. Khi người dùng upload file Round 2 — làm theo thứ tự

1. `git fetch` + `git pull` main. Tìm file .xlsx / .csv mới (thư mục gốc hoặc `data/official/`).
   - Đặt tên `data/official/TFC_Official_R2.xlsx` (dùng `git mv`).
   - **Không đè** `TFC_Official_R0.xlsx`, `TFC_Official_R1.xlsx`, `TFC_Official_R1_KQ.xlsx`, file trial.
   - Báo người dùng đã nhận những tab nào.
2. Đọc từng tab. Lập bảng cho người dùng xem:
   - (a) ô quyết định R2 và lựa chọn;
   - (b) cái gì mới so với R1;
   - (c) luật Info Center mới;
   - (d) số bắt đầu R2: quyết định đang nhập sẵn, CI Negotiate.
3. Viết `scripts/build-data-official-r2.ts` → `src/data/official/round2*.json`, đọc theo tiêu đề cột. Thêm test "số = đúng sheet" (LUẬT SỐ 1). Không gõ tay số.
4. Hỏi người dùng trước khi đổi model cho tính năng mới. Mỗi tính năng: luật lấy ở đâu, cái gì chắc, cái gì ước lượng.
5. Mở khóa ô ở web (`dataset.ts`) đúng theo game. Thêm option mới vào UI phòng tương ứng.
6. Lập phương án R2:
   - Gốc = bộ P1 + bài học mục 2.
   - Thử từng option mới bằng `scripts/eval.ts`, rồi `optimize-official.ts` / `robustness.ts`.
   - Xếp hạng theo **ROI khi SL trượt 1,5 điểm**, không theo ROI chính.
   - Ra bảng điền cho đội + patch JSON + biên SL.
7. Mỗi bước xong:
   - `npm run verify` xanh;
   - commit, push nhánh `claude/...`, mở PR nháp (`gh api`), người dùng tự merge;
   - cập nhật `PROGRESS.md`, `ASSUMPTIONS.md`, `HANDOFF.md`.

## 6. Công cụ (dữ liệu chính thức: thêm `OFFICIAL=1`)

- `scripts/eval.ts '[{"name":"A","patch":{...}}]'`: ROI, ROI thận trọng, ROI khi SL trượt, SL khách, KPI. Gốc official = quyết định R0. Khi có R2 cần thêm gốc R2.
- `scripts/hindsight-official-r1.mts <main|slip|mix> <slip>`: leo đồi tìm phương án tốt nhất trên R1. Có nước đi shelf life đồng bộ.
- `scripts/optimize-official.ts`, `scripts/robustness.ts`, `scripts/sensitivity.ts`: xem đầu mỗi file.
- Kiểm định ngoài bằng Antigravity: `notes/prompts_antigravity_R1_mo_xe.md`, mẫu 1 prompt chống treo (không push, `GIT_TERMINAL_PROMPT=0`). Kết quả Antigravity là **giả thuyết**: chạy lại từng số trước khi nhận.

## 7. Hướng của đội

- Mục tiêu R2: **vượt 28%, nhắm ~30%+**, nhờ:
  - (1) hứa SL / shelf life đúng;
  - (2) tồn gọn;
  - (3) option mới mở khóa (dây chuyền / máy trộn, dual sourcing, forecasting…) — chỉ khi model có luật và đã kiểm.
- Nguyên tắc: **không vì muốn ROI cao mà bịa công thức.** Số game đặt cạnh số model, gắn nhãn rõ.
- Làm từng bước, báo ngắn, chờ người dùng gật trước khi đổi model.
