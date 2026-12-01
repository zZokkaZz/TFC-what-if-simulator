# ROUND 2 — Backtest, chấm giả định, hiệu chỉnh (01/12/2026)

> Dữ liệu: `data/TFC_Round2.xlsx` (39 tab R2_*, trích bằng `notes/prompts_trich_xuat_R2.md`; Finance 213/213 ô, quyết định 98/98 ô đã đối chiếu)
> và `data/TFC_Analysis_R-2_R2.xlsx` (bảng Analysis của game, round −2 … 2, 4 chữ số thập phân).
> Đọc tự động: `scripts/build-data-r2.ts` → `src/data/round2.json`, `src/data/history.json` (chạy trong `npm run data`).
> Bộ quyết định R2 dựng lại: `src/model/round2.ts`. So sánh từng dòng: `npx tsx scripts/backtest-r2.ts`. Kiểm tra cố định: `tests/backtest-r2.test.ts` (18 test).

## 1. Kết quả thật Round 2

| | Game R2 | Model lúc nộp (bản chốt M1-MQ) |
|---|---|---|
| ROI | **9,17%** (hạng 5 nhóm, top 1 = 11,81%) | 10,54% (web để trống số NCC: 10,37%) |
| Realized revenue | 2.618.562 | 2.684.490 |
| Phạt / thưởng SL (F&G / LAND / Dom) | **−22.669 / −4.317 / −20.737** | +8.860 / +4.295 / +4.844 |
| SL order lines (hứa 96 / 96 / 97) | 95,42 / 95,56 / 94,65 | 96,27 / 96,52 / 97,85 |
| Operating profit / Investment | 324.727 / 3.539.750 | 376.192 / 3.569.743 |
| Reliability NCC thực tế (Pack / PET / Orange / Mango / Vit C) | 79,1 / 86,6 / 87,5 / **76,2** / 88,1% | 87,3 / 91,4 / 88,3 / 88,3 / 93,2% |
| Availability NL | 99,1 / 100 / 99,9 / **94,2** / 100% | ≥ 99,6% |

9,17% là ROI riêng R2 (Finance report), trùng Weighted ROI của bảng xếp hạng.

## 2. Model trước hiệu chỉnh: lệch từ đâu (biết số NCC thật → đo lỗi cấu trúc)

Model 10,31% so với game 9,17% (+1,14 điểm). Các dòng lệch > €5k:

| Dòng | Model − game | Nguyên nhân |
|---|---|---|
| Phạt / thưởng SL | +65.721 | SL SKU dự kiến cao 2,4–3,5 điểm ở 5/6 SKU; tỷ lệ "thiếu khách ÷ thiếu SKU" neo R0 sai; availability Mango 99,6% (game 94,2%) dù đã biết Tampa 76,2%; mũ phạt 1 phạt sai độ lớn |
| Interest (chi phí tài chính) | +26.129 | model giữ R0 27.419; game = 7,5% × Payment terms → 1.290 |
| Payment terms (Investment) | +15.018 | phải trả NCC: lead time ÷ 7 và chặn ≥ 0; game: ngày làm việc (÷ 5), được âm |
| Stock (Investment) | +12.625 | tồn NL Orange, Mango, Vitamin C cao hơn game |
| Energy | +5.127 | giữ số R0 (người dùng chốt) |

Phần lớn dòng chi phí khác (mua NL, dây chuyền, máy trộn, kho NL, tank yard, distribution, order lines) lệch < €3k.

## 3. Chấm giả định

### 3.1 ĐÃ ỔN (R0 + R1 + R2 khớp)

| Giả định | Bằng chứng R2 |
|---|---|
| CI cộng dồn từ bảng Negotiate | 8/8 CI đã Deal khớp bảng (Dom 1,0445 vs 1,0448) |
| Purchase value = giá × CI × lượng + vận chuyển | lệch ≤ €2,8k / NCC |
| PET 27 pallet/xe FTL (người dùng chốt 28/11) | phí vận chuyển PET 94.550 vs 94.725; xe/đơn 5,95 ≈ làm tròn lên bội số FTL |
| Lot size bị trade unit làm vượt, có "phần cộng thêm" cố định | PET lot 0,3: cỡ đơn 0,88 tuần nhu cầu (phần cộng thêm ≈ 0,56 tuần; R1 lot 2: ≈ 0,54) → KHÔNG biến mất khi lot nhỏ. Model (phần thêm R0 0,42 + làm tròn FTL) cho 0,74 tuần, 36,5 chuyến (game 30,9) |
| Dây chuyền: run / changeover (+PM) / plan adherence | 54,8 / 9,9 / 89,7% vs 54,9 / 9,9 / 91,1% |
| Máy trộn MQ | cleaning 15,2% vs 15,5%; lô TB 10.716 vs 10.903 L |
| Obsolete theo tuổi tồn + sản xuất bù | KPI 4,33% vs 4,18%; Costs of scrap 26,3k vs 24,2k |
| Kho NL (overflow, giờ công), tank yard | overflow 2,4% vs 3,1%; tank yard 17.027 vs 16.903 |
| Phải thu theo contracted × payment term khách | KPI DSO R2 = 10 ngày = 2 tuần × 5 |
| Thưởng SL 0,675% (R1) | R2 không có khách đạt → không kiểm thêm |

### 3.2 SAI → ĐÃ SỬA (bước 4, mỗi mục có test suy lại từ file)

| # | Sửa | Trước → sau | Bằng chứng |
|---|---|---|---|
| 1 | **Interest = 7,5% × Payment terms** | giữ R0 → R0 × (PT mới ÷ R0) | tỷ số 0,07500 ở R0, R1, R2 |
| 2 | **Phải trả NCC "When ordering"**: payment term − lead time theo ngày làm việc, được âm | max(0, PT − LT/7) → PT − LT/5 | tính lại KPI DPO: R1 3,38 (game 3,38), R2 29,09 (game 29,09) |
| 3 | **Mũ phạt theo mức thiếu SL** (`penaltyShortfallExponent`) | 1 → **1,25** | F&G R2/R0 1,28, LAND 1,25 (round −2: 1,27 / 1,22) |
| 4 | **Hạ cam kết reliability → thực tế giảm** (`reliabilityCutFactor`) | 1× → **2×** (nâng: giữ 1×) | Philyp 1,95×, SYI 2,02×, Mono 2,66× (R1 → R2, hạ 5 điểm) |
| 5 | **Reliability → availability**: σ trễ = k × (1 − rel) × min(lead time, chu kỳ giao) (`reliabilityDelaySpread`) | k 1, không chặn → **k 2,5, chặn theo chu kỳ giao** | Mango 94,9 vs 94,2; Pack 99,1 vs 99,1; Orange 99,6 vs 99,9 (giao 22,5 lần: chuyến sau bù chuyến trễ; R0 → R1 Orange lot 4 → 2 availability cũng tăng 99,29 → 99,64) |
| 6 | **Thiếu NL → SL thành phẩm** (`materialSlScale`) | độ dốc 0,97 × 1 → **× 0,65** | RMSE SL 6 SKU: R1 1,57 → 0,89; R2 2,83 → 1,33 điểm (tồn TP 2–3 tuần đệm thiếu NL ngắn) |
| 7 | **Thiếu SL khách theo thiếu SKU** (`customerShortageExp`) | tỷ lệ thuận → **mũ 1,4** | tỷ số thiếu khách ÷ thiếu SKU: R0 1,45/1,23/1,53, R1 1,27/0,97/1,07, R2 1,12/1,09/1,26 |

### 3.3 CHƯA KIỂM ĐƯỢC (R2 không chạm tới hoặc chỉ 1 điểm)

| Giả định | Vì sao |
|---|---|
| `deliveryWindowSpread` (window rộng) | R2 chỉ Mango dùng 1 week, lẫn với Tampa kém tin cậy → không tách được |
| Tác dụng intake 1 ngày lên availability | Source cycle time R1 8,2 → R2 8,4 tuần (gần như không đổi), không tách được |
| Giờ kho TP khi deadline 20.00 | giờ kho TP 103 (R1 102) — model 98,8; thời vụ TP model thấp €4,2k ở cả R2 (xem 5) |
| Thưởng SL khi vượt ít | R2 không khách nào đạt |
| `capacitySlopeB/C` | adherence tăng do speed nhưng nhu cầu ngẫu nhiên lấn át |
| Frozen period, promotion | không đổi |

## 4. Sau hiệu chỉnh

| | Model trước | **Model sau** | Game |
|---|---|---|---|
| R2 ROI (biết NCC) | 10,31% | **9,03%** | 9,17% |
| R2 OP / Investment | 367.951 / 3.567.393 | **320.614 / 3.550.499** | 324.727 / 3.539.750 |
| R2 phạt SL 3 khách | +17.997 | **−58.967** | −47.723 |
| R2 SL F&G / LAND / Dom | 96,08 / 96,35 / 97,72 | **94,98 / 95,40 / 96,66** | 95,42 / 95,56 / 94,65 |
| R2 SL toàn công ty | 96,56 | **95,53** | 95,31 |
| R2 availability Mango / Pack | 99,56 / 99,86 | **94,88 / 99,14** | 94,15 / 99,05 |
| R2 Interest / Payment terms | 27.419 / 32.222 | **1.409 / 18.789** | 1.290 / 17.204 |
| R1 ROI biết NCC / đoán NCC | 5,19% / — | **5,16% / 5,01%** | 5,04% |
| R0 | −7,68% | −7,68% (đúng từng ô) | −7,68% |

Chế độ "như lúc nộp" (model tự đoán reliability NCC): R2 10,69%. Phần lệch còn lại chủ yếu do **Tampa thực tế 76,2%** (model đoán 86,3% từ "niêm yết − 2,7 − 2 × mức hạ"). Từ R3, `scripts/eval.ts` / `maxroi.ts` tự lấy reliability thật đã thấy của NCC (R1, R2) làm gốc (`src/model/supplierHistory.ts`).

## 5. Còn lệch (chưa sửa)

| Chỗ | Lệch (model − game) | Vì sao chưa sửa |
|---|---|---|
| Phạt Dominick's | +17,8k (model phạt ít) | Dom chỉ mua PET, ưu tiên cuối (Customer priority) → gánh thiếu Mango; R1 cùng quy tắc thì Dom tốt nhất. 1 điểm dữ liệu. F&G ngược lại (model phạt nhiều hơn 26,9k) → tổng 3 khách lệch −11k |
| SL từng SKU do NHU CẦU NGẪU NHIÊN | Orange 1L −2,1, Orange PET +2,1 điểm | Nhu cầu thực tế mỗi round khác nhau (R2: Orange 1L thấp hơn kế hoạch 9%; Orange PET CV 0,60 so với 0,39 ở R0; C-power, Mango PET cao hơn kế hoạch 7–8%). Model tính theo kỳ vọng → **biên SL cần ≥ 1 điểm** |
| Energy / Water / Other | +5,1k / −1,3k / −1,1k | giữ R0 (người dùng chốt); Energy R2 giảm ~3% không theo giờ chạy |
| Kho TP: overflow, thời vụ | −4,4k / −4,2k | tồn TP model 2,69 vs 2,88 tuần; giờ kho TP 98,8 vs 103 (có thể do deadline 20.00) |
| Stock NL | +9,2k | tồn NL Orange / Mango / Vitamin C cao hơn (Vitamin C model 2 IBC/đơn, game 1,13) |

## 6. KPI mới và vùng tốt nhất của pool (R2, dashboard)

| KPI | Team 48 | Tốt nhất pool | Tệ nhất pool |
|---|---|---|---|
| ROI | 9,17% | 11,81% | −11,41% |
| SL outbound order lines | 95,31% | 98,87% | 89,67% |
| Obsolete products | 4,18% | 1,06% | 26,64% |
| Stock products (tuần) | 2,88 | 1,99 | 4,52 |
| Stock components (tuần) | 2,54 | 2,49 | 6,65 |
| Availability components | 99,33% | 100% | 98,45% |
| Shelf life customer | 86,61% | 92,58% | 84,84% |
| Days sales outstanding | 10 | 5 | 27,4 |
| Days payable outstanding | 29,09 | 37,80 | 2,81 |
| Source / Make cycle time (tuần) | 8,4 / 6 | 7,7 / 3 | 29,5 / 7 |
| Gross margin | 1.349.592 | 1.403.292 | 745.508 |

Vùng "tốt nhất" là của từng KPI riêng (có thể là các đội khác nhau), không phải một đội. Game không cho xem quyết định của đội 11,81%.
