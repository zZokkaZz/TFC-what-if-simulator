# Round 2 CHÍNH THỨC — kết quả thật (bộ B+), model lệch ở đâu, vì sao thua (18/12/2026)

Nguồn số game: `data/official/TFC_Official_R2_KQ.xlsx` → `src/data/official/round2_results.json` (`scripts/build-data-official-r2-kq.ts`; `tests/official-r2kq-data.test.ts` so từng ô với Excel, 22 test). Bộ đã nộp = **B+** = `notes/round2_official_patch.json` #3 ghi đè bộ R2 đang nhập; test xác nhận decision log trong file khớp B+ ở mọi ô.
Backtest: `npx tsx scripts/backtest-official-r2.ts` in đủ các bảng dưới (model **chưa hiệu chỉnh R2**, tức bản lúc nộp).
Ký hiệu: **[game]** = số chép từ file; **[model]** = số model tính. "NCC thật" = nhập CI / reliability / rejection thật của 5 NCC vào model, để đo lỗi cấu trúc. "NCC ước lượng" = đúng thứ đội thấy trên web lúc nộp.

> Phần 1–9 viết TRƯỚC khi hiệu chỉnh (Bước 2). Kết quả hiệu chỉnh (Bước 3): mục 10. Tiềm năng R3 (chưa phải kế hoạch): mục 11.

## 1. Tóm tắt

| | ROI | Operating profit | Investment |
|---|---|---|---|
| Game R2 [game] | **29,38%** (hạng 7 round 2; weighted 27,10% hạng 6; hạng 1 round 2: 31,33%) | 1.089.255 | 3.707.169 |
| Model lúc nộp (NCC ước lượng) | 32,25% | 1.202.924 | 3.730.049 |
| Model, NCC thật | 31,80% | 1.185.429 | 3.727.639 |

- Lệch tổng **2,87 điểm** = **0,45** do đoán số NCC + **2,42** lỗi khác. Phần NCC chủ yếu do rejection Tight / Transparant gần gấp đôi sau khi bật inspection (3,5 → 6,0%, 2,8 → 5,4%).
- 2,42 điểm còn lại (dấu − = game thấp hơn model):
  - **SAVE bị phạt SL: −2,20.** Game SL order lines 95,0% < hứa 96%. Model đoán 97,3%. Luật phạt ×2 CI trong model **đúng**: thiếu 1 điểm → €54k, game €53,6k. Sai là dự báo SL.
  - **3 luật game model chưa có: −1,46.** Energy −0,72, Other −0,59, dòng Raw materials inspection −0,15. Cả 3 nay đã có công thức khớp nhiều round (mục 3).
  - **Kho TP: −0,79.** Overflow −0,41, outbound flex −0,38.
  - **Model bi quan** (bù một phần): doanh thu Heavy promotion **+1,95** (game bán thêm 9,5–11%, model 7–9%), scrap +0,34, Investment +0,18.
- Không bị phạt SAVE (giao đủ 96%) thì ROI game ≈ **30,83%**. Hứa SAVE 95% (CI 0,9823 thay 0,9933) thì ≈ **30,11%** [model + số game]. Cả hai vẫn dưới hạng 1 (31,33%).
- Điểm phòng (hạng round 2 [game]): **Purchasing 2**, Operations 18, Sales 19, **Supply Chain 63**. SC xếp theo giá trị tồn: tồn của đội 416.763, đáy dải KPI 314.109.

## 2. P&L từng dòng (sắp theo tác động ROI)

Lệch điểm ROI của 1 dòng = ± lệch € ÷ Investment game (dấu theo ROI: chi phí game cao hơn → âm). Hiệu ứng Investment = OP model × (1/Inv game − 1/Inv model). Tổng = lệch ROI đúng tới 0,001.


| # | Dòng | Game | Model (NCC thật) | Lệch € (game − model) | Lệch điểm ROI | Nguyên nhân |
|---|---|---:|---:|---:|---:|---|
| 1 | Thưởng / phạt SL: SAVE | -53.581 | 28.098 | −81.679 | −2,20 | SL order lines SAVE game 95,0% < hứa 96% → phạt (luật ×2 CI của model đúng: thiếu 1 điểm → €54k). Model đoán 97,3% (lạc quan 2,3 điểm; R1 đã lạc quan 1,3 điểm — bias biết trước). Xem mục 4 |
| 2 | Doanh thu: SAVE | 2.452.937 | 2.404.375 | +48.562 | +1,31 | Heavy promotion: game bán thêm 9,7–11,0%, model 7,6–8,9% (neo % R0 × tỷ lệ điểm giữa) → nhu cầu model thấp 1,9% |
| 3 | Overhead: Energy | 218.028 | 191.445 | +26.583 | −0,72 | LUẬT MỚI: Energy = €0,030 × lít đóng chai (giờ run × tốc độ), khớp 6 round ±0,3%. Model neo giờ run (bỏ qua tốc độ TopSpeed 3.300 L/h) |
| 4 | Doanh thu: Convi | 1.066.063 | 1.043.225 | +22.838 | +0,62 | như SAVE: game bán thêm 9,5–10,3%, model 7,0–8,2% |
| 5 | Overhead: Other | 198.257 | 176.343 | +21.914 | −0,59 | LUẬT MỚI: Other = €67.750 + 3% × Contracted sales revenue, khớp đúng 6 round. Model giữ R0 |
| 6 | Kho: Overflow finished goods warehouse | 18.656 | 3.332 | +15.324 | −0,41 | overflow kho TP game 3,8% vs model 0,7%; R1 cũng 2,8% vs 0,5% → dao động tồn TP theo ngày của model quá hẹp (thêm: promotion làm σ tăng 27%, model giữ CV R0) |
| 7 | Handling: Outbound flexible manpower | 36.857 | 22.615 | +14.242 | −0,38 | giờ kho TP game 124 vs model 110 giờ/tuần; model giảm giờ soạn khi Super/Convi đổi sang Pallet (52,8 → 43,3) nhưng game TĂNG 115 → 124. R1 model lại cao hơn game (+4k) → chưa rõ |
| 8 | Rủi ro: Costs of scrap | 25.723 | 38.304 | −12.581 | +0,34 | obsolete model 5,4% vs game 3,7% (R1: 4,0 vs 1,9%) → model hủy hàng nhiều hơn game ở cả 2 round |
| 9 | Mua NL: Squeeze | 628.510 | 621.303 | +7.207 | −0,19 | lượng mua Orange game +1,1% (nhu cầu promotion cao hơn) |
| 10 | Handling: Inbound flexible manpower | 20.262 | 13.922 | +6.340 | −0,17 | giờ kho NL/tuần gần khớp (69 vs 67,6) nhưng phần thời vụ lệch; R1 cũng thiếu (14,0k vs 8,0k) |
| 11 | Handling: Raw materials inspection | 5.403 | 0 | +5.403 | −0,15 | LUẬT MỚI: dòng riêng = 2 giờ × €42 × order lines của NCC bật inspection (R1 1.362, R2 5.403 khớp ±€2). Model không có dòng này |
| 12 | Sản xuất: Mixer variable costs | 206.172 | 200.916 | +5.256 | −0,14 | sản lượng game cao hơn (nhu cầu promotion) |
| 13 | Mua NL: Transparant | 363.015 | 358.138 | +4.877 | −0,13 | nhu cầu PET cao hơn; rejection 5,4% (đã nhập số thật) |
| 14 | Overhead: Water | 37.261 | 41.047 | −3.786 | +0,10 | số batch game 108,5 vs model 117,6 (Orange 1L 3 ngày: game 37,3 vs 43,3) — game bỏ bớt batch; €343/batch khớp |
| 15 | Thưởng / phạt SL: Convi | 12.260 | 8.983 | +3.277 | +0,09 | SL Convi game 98,4% vs model 98,1% |
| 16 | Sản xuất: Flexible manpower | 2.431 | 5.066 | −2.635 | +0,07 | overtime model 0,9 vs game 0,4 giờ/tuần (R1: 1,4 vs 0,4) — model dư overtime cả 2 round |
| 17 | Thưởng / phạt SL: Super | 2.612 | 5.127 | −2.515 | −0,07 | SL Super game 96,8% vs model 97,6% |
| 18 | Kho: Overflow raw materials warehouse | 8.026 | 10.502 | −2.476 | +0,07 | model cao hơn game cả 2 round (R1 2.784 vs 2.225) |
| 19 | Lãi tồn kho: Interest components | 13.990 | 15.999 | −2.009 | +0,05 | tồn NL model cao (Orange 128,7k vs 107,1k; PET 24,7k vs 17,8k); R1 cũng +18% |
| 20 | Mua NL: Tight | 137.786 | 136.319 | +1.467 | −0,04 | nhu cầu 1L cao hơn; rejection 6,0% (đã nhập số thật) |
| 21 | Sản xuất: Outsourcing | 637 | 1.783 | −1.146 | +0,03 | model dư giờ thuê ngoài (R1 cũng 4,7k vs 1,6k) |
| 22 | Mua NL: Bio Mango | 128.437 | 127.302 | +1.135 | −0,03 | nhỏ |
| 23 | Doanh thu: Super | 831.226 | 830.332 | +894 | +0,02 | promotion None: nhu cầu khớp (−0,1%) |
| 24 | Mua NL: C Plus Plus | 57.006 | 56.370 | +636 | −0,02 | nhỏ |
| 25 | Admin: Inbound orders | 4.388 | 3.793 | +595 | −0,02 | số lần giao NCC (PET 39,1 vs 27,6 lần) |
| 26 | Kho: Outsourcing tank yard | 34.067 | 33.525 | +542 | −0,01 | khớp ±2% |
| 27 | Lãi tồn kho: Interest products | 17.268 | 16.771 | +497 | −0,01 | khớp ±3% |
| 28 | Phân phối: Distribution costs | 234.286 | 233.977 | +309 | −0,01 | khớp ±0,2% |
| 29 | Admin: Outbound orders | 8.513 | 8.719 | −206 | +0,01 | model giữ R1; game giảm nhẹ |
| 30 | Admin: Inbound order lines | 878 | 759 | +119 | −0,00 | nhỏ |
| 31 | Admin: Outbound order lines | 1.040 | 1.068 | −28 | +0,00 | nhỏ |
| 32 | Lãi: Interest | -7.282 | -7.259 | −23 | +0,00 | khớp |
| | Investment (Stock 416.763 vs 436.930, Payment terms) | 3.707.169 | 3.727.639 | −20.470 | +0,18 | tồn NL model cao (Orange, PET) — R1 cũng +5,6% |
| | **Tổng** | **29,38%** | **31,80%** | OP −96.174 | **−2,42** | Σ dòng −2,59 + Investment +0,18 |

Khớp đúng (lệch < €1): Bottling lines fixed costs, Permanent employees, Mixer fixed costs, Pallet locations raw materials warehouse, Pallet locations finished goods warehouse, Inbound permanent employees, Outbound permanent employees, Contracted suppliers, Solve breakdowns training, SMED, Increase speed.


## 3. Ba luật game mới tìm ra (khớp nhiều round) — model chưa có

| Dòng | Luật suy ra từ số game | Bằng chứng [game] |
|---|---|---|
| **Other** (overhead) | **€67.750 + 3% × Contracted sales revenue** | 6/6 round lệch ≤ €0,3. Trial R0 146.619 (contracted 2.628.963), trial R1 = R0, trial R2 147.739 (2.666.285). Official R0 176.343 (3.619.766), R1 179.933 (3.739.445), R2 198.257 (4.350.226) |
| **Energy** | **€0,030 × lít đóng chai** (giờ run/tuần × tốc độ L/giờ × 26) | Energy ÷ lít: trial R0 / R1 / R2 0,02991 / 0,02996 / 0,02995; official R0 / R1 / R2 0,02999 / 0,03006 / 0,03004. Lệch ≤ 0,3% (giờ run game làm tròn 0,1). Đúng trên 3 dây chuyền (Swiss Fill 2, Swiss Fill 1, TopSpeed 1), có và không increase speed |
| **Raw materials inspection** (dòng riêng trong Inbound handling) | **2 giờ × €42 × order lines/round của các NCC bật inspection** | Official R1: (8,3 + 7,9) × 84 = 1.361 vs 1.362. R2: (9,2 + 39,1 + 7,9 + 8,1) × 84 = 5.401 vs 5.403 |

Vì sao model trượt:
- **Energy:** model neo giờ run (ASSUMPTIONS 54: R0 × (1 + 0,0045 × Δ giờ run)). Khi đổi sang TopSpeed 1 nhanh hơn, giờ run giảm nhưng số lít tăng, nên model báo Energy giảm. Thực tế Energy tăng (191k vs 218k). Mục 54 đã ghi "chưa round nào đổi dây chuyền"; R2 là round đầu tiên đổi.
- **Other:** model giữ số R0. Contracted R2 tăng 16% → Other tăng €21,9k.

## 4. SAVE: vì sao bị phạt €53.581

- **Luật phạt đúng.** SAVE hứa 96%, CI bảng tại 96% = 0,9933, tại 95% = 0,9823 [model, bảng Negotiate]. Phạt = 2 × (0,9933 − 0,9823) × contracted ÷ CI ≈ €54,3k; game €53,6k.
- **Sai ở dự báo SL.** Model đoán SAVE 97,3%, game 95,0%.
- **Bias này đã biết từ R1.** R1: model 97,7%, game 96,4%. `OFFICIAL_R1_ANALYSIS.md` mục 7.4 ghi: "Ở R2, đừng hứa SAVE sát mức model đoán". B+ hứa 96% khi model đoán 97,3%, tức biên 1,3 điểm, đúng bằng bias R1. Kỳ vọng thật chỉ khoảng 96,0%: 50/50 bị phạt.
- **Hậu quả bất đối xứng (4 : 1).** Thiếu 1 điểm: phạt ×2 độ tụt CI (≈ −2,2% contracted). Vượt 1 điểm: thưởng ½ độ tăng CI (≈ +0,5%).
- **SAVE luôn thấp hơn Super trên CÙNG SKU [game]**, SL order lines:
  - R1: 6/6 SKU, thấp hơn 0,1–3,3 điểm, trung bình 1,5;
  - R2: 6/6 SKU, thấp hơn 0,5–3,0 điểm, trung bình 1,8.
  - Ở R2, Super cũng đổi sang Pallet mà khoảng chênh vẫn còn. Vậy nguyên nhân không phải trade unit, mà là deadline 20.00 của SAVE (Super 17.00, Convi 12.00) và/hoặc quy mô khách. Model đã có phần deadline (0,0015/giờ ⇒ 20.00 chỉ thấp hơn 17.00 khoảng 0,45 điểm), nhưng còn quá nhỏ.
- **Heavy promotion làm nhu cầu biến động hơn.** CV tuần của 6 SKU tăng trung bình 27% so với R1 (mục 5). Model giữ CV R0, nên lạc quan SL thêm. Phần này đúng cho cả 3 khách; SAVE có volume Heavy lớn nhất.
- **Phương án khác [model, số CI bảng]:**

  | SAVE hứa | CI | Contracted | Nếu SL đạt 95,0% |
  |---|---|---|---|
  | 96% (B+) | 0,9933 | 2.404.375 | phạt ≈ −54k |
  | 95% | 0,9823 | 2.377.748 (−26,6k) | không phạt → **+27k so với B+** |
  | 94% | 0,9713 | 2.351.122 (−53,3k) | thưởng ≈ +13k → +14k so với B+ |

## 5. Vận hành: khách, promotion, SKU, NCC, dây chuyền, kho, KPI


### 5.1 Khách hàng

| Khách | SL order lines game / model (hứa) | SL pieces game / model | Attained CI game / model | Thưởng/phạt game / model | Contracted game / model | Nhu cầu/tuần game / model | Phân phối game / model |
|---|---|---|---|---|---|---|---|
| Super | 96,8% / 97,6% (96%) | 98,1% / 98,1% | 1,052 / 1,056 | 2.612 / 5.127 | 831.226 / 830.332 | 81.837 / 81.735 | 45.003 / 46.206 |
| Convi | 98,4% / 98,1% (97%) | 98,8% / 98,4% | 1,055 / 1,052 | 12.260 / 8.983 | 1.066.063 / 1.043.225 | 152.808 / 149.545 | 36.101 / 37.513 |
| SAVE | 95,0% / 97,3% (96%) | 96,2% / 97,9% | 0,972 / 1,005 | -53.581 / 28.098 | 2.452.937 / 2.404.375 | 207.468 / 203.469 | 153.183 / 150.259 |

### 5.2 Promotion: "Additional sales" của game vs bán thêm model (khách × SKU)

| Khách | SKU | Game: bán thêm | Model: bán thêm | Nhu cầu/tuần game / model |
|---|---|---:|---:|---|
| Super | Orange 1L | 0,0% | 0,0% | 24.702 / 24.705 |
| Super | Mango 1L | 0,0% | 0,0% | 2.199 / 2.197 |
| Super | C-power 1L | 0,0% | 0,0% | 8.297 / 8.283 |
| Super | Orange PET | 0,0% | 0,0% | 32.811 / 32.737 |
| Super | C-power PET | 0,0% | 0,0% | 3.606 / 3.600 |
| Super | Mango PET | 0,0% | 0,0% | 10.222 / 10.213 |
| Convi | Orange PET | 9,5% | 7,0% | 107.568 / 105.236 |
| Convi | C-power PET | 9,8% | 7,0% | 11.726 / 11.425 |
| Convi | Mango PET | 10,3% | 8,2% | 33.514 / 32.885 |
| SAVE | Orange 1L | 9,7% | 7,6% | 109.534 / 107.428 |
| SAVE | Mango 1L | 10,3% | 8,2% | 9.570 / 9.389 |
| SAVE | C-power 1L | 10,3% | 7,6% | 36.516 / 35.665 |
| SAVE | Orange PET | 10,5% | 8,9% | 36.702 / 36.134 |
| SAVE | C-power PET | 11,0% | 8,9% | 3.966 / 3.889 |
| SAVE | Mango PET | 10,4% | 8,2% | 11.180 / 10.963 |

### 5.3 SKU

| SKU | Nhu cầu/tuần game / model | SL pieces game / model | Obsolete game / model | Tồn (tuần) game / model | Giá trị tồn game / model | Batch/round game / model | Start-up loss game / model | Adherence game / model |
|---|---|---|---|---|---|---|---|---|
| Orange 1L | 134.235 / 132.133 | 96,5% / 97,8% | 4,0% / 6,5% | 3,2 / 3,4 | 91.209 / 98.488 | 37,3 / 43,3 | 3.910 / 5.772 | 94,6% / 89,3% |
| C-power 1L | 44.813 / 43.949 | 95,3% / 96,2% | 3,9% / 5,2% | 2,9 / 2,8 | 37.538 / 35.982 | 19,9 / 21,7 | 2.799 / 3.930 | 93,6% / 89,6% |
| Mango 1L | 11.769 / 11.586 | 95,0% / 94,4% | 8,8% / 8,5% | 3,2 / 2,9 | 10.505 / 9.505 | 9 / 9,3 | 1.230 / 1.491 | 94,6% / 90,0% |
| Orange PET | 177.080 / 174.107 | 98,9% / 96,5% | 2,0% / 3,3% | 3 / 2,5 | 58.961 / 49.734 | 20,7 / 21,7 | 3.795 / 4.806 | 94,5% / 88,9% |
| C-power PET | 19.297 / 18.914 | 96,5% / 95,5% | 7,6% / 6,7% | 3,3 / 3,1 | 10.046 / 8.971 | 8,7 / 8,7 | 2.239 / 2.853 | 93,6% / 88,5% |
| Mango PET | 54.917 / 54.061 | 97,4% / 96,8% | 3,5% / 6,2% | 3,1 / 2,9 | 21.976 / 20.927 | 12,9 / 13,0 | 2.780 / 3.297 | 94,5% / 89,7% |

### 5.4 NCC / nguyên liệu

| NL (NCC) | Reliability game / model ước lượng | Rejection game / model ước lượng | Lượng mua game / model | Giao hàng/round game / model | Vận chuyển game / model | Availability game / model | Giá trị tồn game / model |
|---|---|---|---|---|---|---|---|
| Pack (Tight) | 74,2% / 70,6% | 6,0% / 3,5% | 5.535.372 / 5.482.585 | 9,2 / 9,1 | 8.507 / 8.273 | 100,0% / 100,0% | 22.114 / 22.951 |
| PET (Transparant) | 79,4% / 79,3% | 5,4% / 2,8% | 7.207.680 / 7.150.035 | 39,1 / 27,6 | 154.396 / 151.188 | 99,9% / 99,6% | 17.783 / 24.687 |
| Orange (Squeeze) | 71,6% / 72,0% | 0,9% / 0,9% | 1.335.104 / 1.320.345 | 23,4 / 22,0 | 69.108 / 68.086 | 100,0% / 99,9% | 107.080 / 128.686 |
| Mango (Bio Mango) | 96,7% / 96,7% | 1,1% / 1,8% | 109.431 / 108.471 | 7,9 / 7,8 | 9.375 / 9.284 | 100,0% / 99,9% | 27.622 / 23.984 |
| Vitamin C (C Plus Plus) | 78,9% / 77,2% | 7,0% / 7,4% | 19.119 / 18.820 | 8,1 / 9,3 | 3.015 / 3.223 | 98,4% / 99,6% | 11.930 / 13.017 |

### 5.5 Dây chuyền + máy trộn

| | Game | Model |
|---|---:|---:|
| Run (giờ/tuần) | 84,6 | 84,6 |
| Changeover | 14,9 | 15,4 |
| Breakdown (game gồm PM; Analysis ghi 5) | 5,3 | 6,7 + PM 1 = 7,7 |
| Unused | 39,7 | 38,3 |
| Overtime | 0,4 | 0,9 |
| Outsourced (giờ/tuần) | 0,1 | 0,16 |
| Production plan adherence | 94,3% | 89,4% |
| Start-up loss (€) | 16.752 | 19.486 |
| Batch / round (Σ 6 SKU) | 108,5 | 117,6 |
| Máy trộn: cleaning / lô TB (L) | 13,7% / 11.027 | 15,8% / 11.505 |

### 5.6 Kho

| | Game NL | Model NL | Game TP | Model TP |
|---|---:|---:|---:|---:|
| Chỗ / dùng TB (pallet) | 400 / 319 | 400 / 427 | 1425 / 1268 | 1425 / 1253 |
| Cube utilization | 79,8% | 106,8% | 89,0% | 88,0% |
| Overflow | 6,5% | 6,3% | 3,8% | 0,7% |
| Giờ công / tuần | 69 | 67,6 | 124 | 110,1 |
| FTE thời vụ | 0,5 | 0,32 | 0,8 | 0,52 |
| Pallet vào / tuần | 208,2 | 206,7 | 405,3 | 419,1 |
| Tank yard (tank-ngày/tuần) | 40 | 44,2 | | |

Giờ kho TP model theo hạng mục (giờ/tuần): fixed 20,0 · inbound 41,9 · picking 43,3 · scrap 2,4 · overflowMoves 2,0
Giờ kho NL model theo hạng mục (giờ/tuần): fixed 20,0 · receiving 23,6 · inspection 4,1 · issuing 19,9 · overflowMoves 7,7

### 5.7 KPI (game Round 2 + dải KPI của game) vs model

| KPI | Game | Model | Dải game (low – high) |
|---|---:|---:|---|
| ROI (%) | 29,38% | 31,80% | -8,52% – 31,33% |
| Rejection components (%) | 2,94% | 2,95% | 3,05% – 1,62% |
| Availability components (%) | 99,89% | 100,00% | 97,47% – 100,00% |
| Raw material costs (%) | 30,49% | 30,08% | 59,77% – 31,10% |
| Production plan adherence | 94,31% | 89,42% | 78,13% – 94,31% |
| Production costs (%) | 14,33% | 14,27% | 48,03% – 13,93% |
| Shelf life customer (%) | 85,84% | chưa mô hình | 84,10% – 93,26% |
| Revenue (customer) | 4.311.516 | 4.320.139 | 3.047.142 – 4.572.531 |
| Profit (%) | 25,26% | 27,44% | -9,47% – 26,63% |
| Stock components (value) | 186.529 | 213.324 | 313.807 – 140.456 |
| Stock products (value) | 230.234 | 223.606 | 353.097 – 173.653 |
| Stock costs (%) | 6,96% | 6,97% | 18,90% – 6,58% |
| Gross margin (customer) | 2.378.774 | 2.404.193 | 1.019.892 – 2.500.311 |
| Obsolete products (%) | 3,73% | 5,42% | 25,61% – 2,35% |
| Service level outbound order lines | 96,74% | 97,70% | 89,91% – 99,17% |


## 6. Lệch lặp lại ở CẢ 2 round official (R1 + R2) → ứng viên hiệu chỉnh

Model chạy với số NCC thật. R1: `notes/round1_official_patch.json`; R2: B+.

| Chỗ | R1 game / model | R2 game / model | Chiều | Kết luận |
|---|---|---|---|---|
| Energy | 199.884 / 201.198 | 218.028 / 191.445 | R2 lệch vì đổi dây chuyền | **Luật mới** (mục 3) |
| Other | 179.933 / 176.343 | 198.257 / 176.343 | model thấp cả 2 | **Luật mới** |
| Raw materials inspection | 1.362 / 0 | 5.403 / 0 | model thiếu dòng | **Luật mới** |
| Thưởng / phạt SAVE | 75.938 / 104.899 | −53.581 / 28.098 | model lạc quan cả 2 | SL SAVE: R1 96,4 vs 97,7%, R2 95,0 vs 97,3% |
| SL khách (order lines) | Super 97,8 / 98,1 · Convi 99,1 / 98,8 · SAVE 96,4 / 97,7 | Super 96,8 / 97,6 · Convi 98,4 / 98,1 · SAVE 95,0 / 97,3 | cùng chiều theo deadline (12.00 < 17.00 < 20.00) | sửa phần deadline |
| Bán thêm do promotion | Light giữ nguyên = R0 (model đúng) | Heavy: game 9,5–11,0%, model 7,0–8,9% | model thấp | model ra ngoài khoảng luật 8–11% (Heavy 4–5,5% × 2 VfM) |
| CV nhu cầu tuần | R1 ÷ R0 = 0,94–1,10 (TB 1,01; cùng Light) | R2 ÷ R1 = 1,04–1,54 (TB 1,27; Heavy) | model giữ CV R0 | 1 round có Heavy → ước lượng |
| Overflow kho TP | 13.871 / 2.456 | 18.656 / 3.332 | model thấp ×5 cả 2 | dao động tồn TP theo ngày quá hẹp |
| Costs of scrap | 12.619 / 29.153 | 25.723 / 38.304 | model cao cả 2 | obsolete model cao (KPI R1 4,0 vs 1,9%; R2 5,4 vs 3,7%) |
| Inbound flex | 13.980 / 8.020 | 20.262 / 13.922 | model thấp cả 2 | |
| Outbound flex | 25.489 / 29.518 | 36.857 / 22.615 | **ngược chiều** | không sửa theo hệ số chung |
| Bottling flex + outsourcing | 4.697 / 14.893 | 3.068 / 6.849 | model cao cả 2 | overtime model 1,4 / 0,9 vs game 0,4 / 0,4 giờ/tuần |
| Start-up loss | 8.924 / 9.667 | 16.752 / 19.486 | model cao cả 2 (+8%, +16%) | phần do số batch (R2) + € / batch |
| Số batch / Water | 97,9 / 100,9 batch · 33.689 / 35.160 | 108,5 / 117,6 batch · 37.261 / 41.047 | model nhiều batch hơn | Orange 1L: R1 30,5 vs 32,5; R2 37,3 vs 43,3 (interval 4 → 3 ngày) |
| Overflow kho NL | 2.225 / 2.784 | 8.026 / 10.502 | model cao cả 2 (+25%, +31%) | |
| Interest components (tồn NL) | 11.666 / 13.830 | 13.990 / 15.999 | model cao cả 2 | Orange 82,4k / 105,3k (R1), 107,1k / 128,7k (R2) |
| Stock (Investment) | 401.738 / 424.128 | 416.763 / 436.930 | model cao cả 2 (+5,6%, +4,8%) | chủ yếu tồn NL |
| Plan adherence | 94,0 / 91,1% | 94,3 / 89,4% | model thấp cả 2 | mục 6 `OFFICIAL_R1_ANALYSIS.md`: bị trial R1 chặn |
| Tank yard, phân phối, lãi TP | ±3% | ±2% | khớp | giữ |

**Chú ý:** mục 6 của `OFFICIAL_R1_ANALYSIS.md` đã ghi: "Official R2 là phép thử: nếu obsolete và adherence game vẫn tốt hơn model thì nâng". R2 xác nhận: game vẫn tốt hơn ở cả obsolete và adherence. Nhưng nâng hệ số chung thì phá ngưỡng test trial (trial R1/R2 khớp ở mức hệ số hiện tại). Vậy trial và official khác nhau ở một biến model chưa có. Xem mục 10.

## 7. So với đội top và dải KPI của game

Game chỉ hiện dải "KPI" (low – high), không hiện best score / 80% / phân vị. ROI high = 31,33% = đúng ROI hạng 1, nên **high ≈ đội tốt nhất ở KPI đó**. Riêng Raw material costs, đội mình 30,49% còn tốt hơn high 31,10%, nên dải không hẳn là min–max.

| KPI [game] | Đội mình | Dải (low → high) | Vị trí trong dải | Nhận xét |
|---|---|---|---|---|
| ROI | 29,38% | −8,52% → 31,33% | 95% | hạng 7 |
| Production plan adherence | 94,31% | 78,13% → 94,31% | **100%** | tốt nhất |
| Raw material costs | 30,49% | 59,77% → 31,10% | **> 100%** | Purchasing hạng 2 |
| Production costs | 14,33% | 48,03% → 13,93% | 99% | |
| Stock costs | 6,96% | 18,90% → 6,58% | 97% | |
| Profit | 25,26% | −9,47% → 26,63% | 96% | |
| Availability components | 99,89% | 97,47% → 100% | 96% | |
| Obsolete products | 3,73% | 25,61% → 2,35% | 94% | |
| Gross margin | 2.378.774 | 1.019.892 → 2.500.311 | 92% | thiếu 121,5k so với đỉnh |
| Revenue | 4.311.516 | 3.047.142 → 4.572.531 | 83% | **thiếu 261k so với đỉnh** |
| SL order lines | 96,74% | 89,91% → 99,17% | 74% | phạt SAVE |
| Stock components | 186.529 | 313.807 → 140.456 | 73% | |
| Stock products | 230.234 | 353.097 → 173.653 | **68%** | SC hạng 63 |
| Shelf life khách | 85,84% | 84,10% → 93,26% | **19%** | hàng giao "già" |
| Rejection components | 2,94% | 3,05% → 1,62% | **8%** | inspection làm rejection đo được tăng (mục 8) |

Đội mình đứng đầu về **chi phí** (adherence, production costs, RM costs, stock costs). Đội mình thua ở **doanh thu** (−261k so với đỉnh dải) và **tồn kho** (tồn TP +56,6k, tồn NL +46,1k so với đỉnh dải). Giảm tồn 102k ≈ +0,8 điểm ROI (Investment nhỏ hơn). Doanh thu +261k với biên gộp ~55% ≈ +3 điểm ROI. Đó là chỗ các đội trên đội mình hơn.

## 8. Chấm các cược của B+

| Cược | Kết quả [game] | Chấm |
|---|---|---|
| TopSpeed 1 (Narrow tolerance): breakdown ≤ 8 / 8–14 / > 14 giờ/tuần | Breakdown 5,3 giờ gồm PM 1 giờ (Analysis ghi 5,0), tức ~4,3 giờ hỏng thật; model đoán 6,65 + 1 PM | **Thắng**, rơi vào nhánh tốt nhất (≤ 8). Adherence 94,3% cao nhất dải |
| Bật inspection Tight + Transparant (mentor: TopSpeed cần bao bì High + inspection) | Tốn dòng inspection (9,2 + 39,1) × €84 = €4.057. Rejection đo được tăng 3,5 → 6,0% và 2,8 → 5,4% → KPI rejection kém nhất dải (8%), lượng mua Pack / PET tăng theo | **Chưa chấm được**: không có đối chứng để biết breakdown thấp nhờ inspection hay nhờ bao bì High. Chi phí thấy được ~€4k + phần mua thêm |
| Hạ cam kết reliability NCC (CI rẻ hơn) | Reliability thực tế giảm đúng luật ×2: Tight 74,2% (model 70,6), Squeeze 71,6 (72,0), C Plus Plus 78,9 (77,2). Availability NL 98,4–100% | **Thắng**: Purchasing hạng 2 |
| Heavy promotion Convi + SAVE, forecast +5% | Nhu cầu thật +6,6–7,2% so với số weekly demand (bias forecast −1,5…−2,1%); bán thêm 9,5–11% trên khách Heavy; contracted +72k so với model | **Thắng doanh thu, thua biến động**: CV tuần +27% → SL tụt (SAVE). +5% forecast đúng hướng nhưng còn thiếu: nhu cầu thật +6,6–7,2% (ô bước 5% → chỉ chọn được +5 hoặc +10) |
| SL hứa 96 / 97 / 96 | Super 96,8% (thưởng 2.612), Convi 98,4% (thưởng 12.260), SAVE 95,0% (phạt −53.581) | **2 thắng nhỏ, 1 thua lớn**. Hứa SAVE 95% tốt hơn ≈ +27k (+0,73 điểm) |
| Interval Orange 1L 3 ngày | Game chỉ chạy 37,3 batch (model 43,3); obsolete 4,0% (model 6,5%); adherence SKU 94,6% | Ổn: hàng tươi, ít hủy hơn model nghĩ |

## 9. Tách lỗi model / may rủi / lỗi quyết định (điểm ROI, từ model lúc nộp 32,25% xuống game 29,38%)

| # | Phần | Điểm ROI | Loại |
|---|---|---|---|
| a | Đoán số NCC (rejection Tight / Transparant khi bật inspection, reliability) | −0,45 | lỗi ước lượng đầu vào. Không sửa model; R3 dùng số thật R2 |
| b | 3 luật thiếu: Energy −0,72, Other −0,59, inspection −0,15 | −1,46 | **lỗi model, sửa được bằng luật** |
| c | Heavy promotion: doanh thu +1,95; kéo theo mua NL −0,41, trộn −0,14 | +1,40 | lỗi model (có lợi) |
| d1 | SAVE: model đoán thưởng +28k mà R1 đã cho thấy lạc quan 1,3 điểm | −0,76 | lỗi model (bias 2 round) |
| d2 | SAVE: phạt thật vì SL 95,0% < hứa 96% | −1,45 | **−0,73 lỗi quyết định** (hứa 95% thì không phạt, chỉ mất CI 0,72) + **−0,72 SL thật thấp hơn kỳ vọng** (may rủi + biến động Heavy chưa mô hình) |
| e | Kho TP: overflow −0,41, outbound flex −0,38 | −0,79 | lỗi model (overflow: bias 2 round) |
| f | Scrap (obsolete model cao) | +0,34 | lỗi model (bias 2 round) |
| g | Kho NL và dòng nhỏ (inbound flex −0,17, water +0,10, bottling flex + outsourcing +0,10, overflow NL +0,07, lãi tồn +0,04, thưởng Super / Convi +0,02, admin / tank / phân phối −0,03) | +0,13 | lỗi model nhỏ, một số lặp 2 round |
| h | Investment (tồn NL model cao) | +0,18 | lỗi model (bias 2 round) |
| | **Tổng** | **−2,86** (đúng: −2,87; lệch do làm tròn) | |

- **Lỗi model ròng −0,96** (b + c + d1 + e + f + g + h). Phần sửa được (luật mới hoặc lệch cùng chiều cả 2 round): b −1,46, d1 −0,76, overflow TP −0,41, scrap +0,34, Investment +0,18 = **−2,11**. Heavy promotion +1,40 bù lại phần lớn.
- **Lỗi quyết định −0,73.**
- **May rủi + cơ chế chưa mô hình −0,72.**
- **Lỗi đoán NCC −0,45.**

**Không sửa model cho phần may rủi.** Phần CV promotion là cơ chế thật (6/6 SKU tăng), nhưng mới có 1 round Heavy → chỉ đưa vào dạng **ước lượng** (mục 10).

## 10. Hiệu chỉnh model (Bước 3) — kết quả 18/12/2026

**Quy tắc:**
- Chỉ đổi khi có bằng chứng số từ ≥ 2 round, hoặc từ luật game công bố. Một điểm dữ liệu → "ước lượng".
- Sau mỗi thay đổi chạy lại trial R0/R1/R2 + official R0/R1/R2 (`scripts/backtest-all.ts`, số NCC thật).
- Đổi nào làm round cũ lệch hơn → không giữ, báo CEO.
- Không nới ngưỡng test cũ.

Chi tiết từng sửa: `ASSUMPTIONS.md` mục 56–60.

### 10.1 Làm gì, vì sao đang TẮT

5 sửa có bằng chứng: 4 luật game khớp nhiều round, 1 hệ số fit trên R1 rồi kiểm ngoài mẫu trên R2.
- Mỗi sửa là một **công tắc** trong `COEFFS` (`CALIBRATION_SWITCHES_1812`), mặc định **0 = tắt**. Model mặc định, web và mọi test cũ giữ y như trước.
- **Vì sao tắt:** mỗi sửa làm đúng dòng của nó sát game hơn, nhưng official R1 hiện khớp ROI (lệch 0,13 điểm) là nhờ các lỗi bù nhau:
  - thưởng SAVE model cao +€29k;
  - chi phí obsolete / scrap / thời vụ model cao ≈ +€38k.
- Sửa một phía thì ROI R1 lệch xa hơn và phá ngưỡng test cũ (±0,5 điểm) cùng các số ROI đang khóa. Theo luật của CEO (không nới test; round cũ lệch hơn thì không giữ) → **CEO quyết bật hay không**.
- **Bật thử, không sửa code:** `BACKTEST_ON=all npx tsx scripts/backtest-all.ts` (hoặc liệt kê id). `--json` ghi file, `--diff a.json b.json` so 2 lần chạy.
- Hai mục còn lại của kế hoạch:
  - Mục 5 (CV tăng khi Heavy): chỉ dùng làm phép thử.
  - Mục 6 (hệ số riêng official): đã thử obsolete và overtime, KHÔNG giữ; deadline giữ dưới dạng công tắc.

### 10.2 Từng công tắc so với khi tắt (backtest 6 round)

| Công tắc | Bằng chứng | Dòng khá lên / tệ đi | Lệch ROI (điểm), tắt → bật | Dòng chính, lệch tắt → bật |
|---|---|---|---|---|
| `energyLitersRule` | 6 round, 3 dây chuyền: €0,0299–0,0301 / lít | 4 / 8 | trial R1 0,37 → 0,38 · trial R2 0,11 → 0,14 · off R1 0,13 → 0,17 · off R2 2,42 → 1,72 | Energy: off R2 €26.583 → €450; off R1 €1.314 → €2.697 (lít model +1,6%) |
| `otherContractedRule` | 6 round, hằng số ±€0,5 | 7 / 2 | trial R2 0,11 → 0,08 · off R1 0,13 → 0,23 · off R2 2,42 → 1,89 | Other: off R2 €21.914 → €2.169; off R1 €3.590 → €2 |
| `rmInspectionCostLine` | official R1 + R2 ±€2 | 4 / 2 | off R1 0,13 → 0,17 · off R2 2,42 → 2,30 | dòng inspection: R1 €1.362 → €40; R2 €5.403 → €875 |
| `deadlineOfficialRule` (0,0028 điểm SL / giờ) | cùng SKU 3 round; fit R1, kiểm ngoài mẫu R2 | 10 / 2 | off R1 0,13 → 0,80 · off R2 2,42 → 1,83 | SL SAVE: R1 +1,29 → +0,34, R2 +2,31 → +1,39 điểm; thưởng SAVE R1 €29,0k → €6,8k |
| `promoMidpointRuleOfficial` | luật sheet + 9/9 cặp R2 | 20 / 10 | off R2 2,42 → 3,50 | contracted Convi €22,8k → €1,1k, SAVE €48,6k → €10,4k; Purchase value €15,3k → €1,8k |

### 10.3 ROI 6 round: game / model tắt / model bật cả 5 = "độ vênh" của model

| Round | Game | Model tắt (lệch) | Model bật cả 5 (lệch) |
|---|---|---|---|
| trial R0 | −7,68% | đúng sheet | đúng sheet |
| trial R1 | 5,04% | 5,41% (+0,37) | 5,42% (+0,38) |
| trial R2 | 9,17% | 9,28% (+0,11) | 9,27% (+0,10) |
| official R0 | −24,14% | đúng sheet | đúng sheet |
| official R1 | 22,53% | 22,40% (−0,13) | 21,56% (−0,97) |
| official R2 | 29,38% | 31,80% (+2,42) | 30,87% (+1,49) |

- **Lệch Operating profit:** official R1 −€311 → −€30.946; R2 +€96.174 → +€59.574.
- **RMSE SL khách (điểm):** official R1 0,79 → 0,31; R2 1,43 → 0,77; trial không đổi.
- **Tổng cộng (bật cả 5 so với tắt):** 34 dòng khá lên, 14 dòng tệ đi.
- **Đọc độ vênh thế nào:**
  - Official R1 khớp 0,13 điểm khi tắt là nhờ lỗi bù; bật lên thì lộ lỗi thật (−0,97).
  - Bật cả 5: 2 round official lệch −1,0 / +1,5 điểm, ngược chiều nhau → dùng model cho R3 thì coi **±1–1,5 điểm ROI** là độ vênh. Khi tắt, R2 vênh tới 2,4 điểm.
  - So 2 phương án gần nhau thì phần lỗi chung triệt tiêu bớt. Nhưng nếu 2 phương án khác nhau đúng ở các chỗ còn lệch (SL SAVE, kho TP, obsolete), chênh dưới ~1,5 điểm coi như hòa.

### 10.4 Lệch còn lại lớn nhất (bật cả 5, model − game)

| official R1 | € | official R2 | € |
|---|---|---|---|
| Stock (Investment) | +22.390 | Thưởng / phạt SAVE | +58.513 |
| Costs of scrap | +16.534 | Overflow kho TP | −15.913 |
| Purchase value | +11.558 | Stock (Investment) | +14.201 |
| Overflow kho TP | −11.415 | Outbound flex | −13.798 |
| Bottling flex + outsourcing | +10.196 | Costs of scrap | +11.235 |
| Thưởng / phạt SAVE | +6.783 | Contracted SAVE | −10.426 |
| Inbound flex | −5.960 | Inbound flex | −6.001 |
| Outbound flex | +4.029 | Mixer variable costs | −5.256 |
| Thưởng / phạt Convi | −3.560 | Bottling flex + outsourcing | +4.620 |
| Energy | +2.697 | Thưởng / phạt Convi | −4.309 |

KPI (model − game, điểm):
- Plan adherence: R1 −2,9, R2 −5,0.
- Obsolete: R1 +2,1, R2 +1,4.
- SL SAVE: R1 +0,34, R2 +1,24.

### 10.5 Đã thử, KHÔNG giữ

Chi tiết: `ASSUMPTIONS.md` mục 60.
- Mũ obsolete riêng official 0,75: obsolete R1 khớp, nhưng lít đóng chai / Purchase value lệch xa; ROI R1 / R2 lệch 1,24 / 3,40 điểm.
- Trọng số overtime 2: adherence sát hơn, nhưng SL và ROI lệch xa hơn.
- Hệ số deadline chung 0,002: trial R2 lệch thêm.
- CV ×1,27 khi Heavy: mới 1 round nên chỉ dùng làm phép thử.

### 10.6 Chỗ model còn phải sửa (cần thêm dữ liệu R3, xếp theo tác động)

1. **SL SAVE dưới biến động Heavy.** Kể cả khi bật deadline, R2 còn lệch +€58,5k thưởng / phạt (SL model 96,2% vs game 95,0%). CV Heavy ×1,27 chưa vào model.
2. **Sản lượng và obsolete official.**
   - Obsolete model cao cả 2 round, scrap cao 1,5–2,3×, nhưng số lít model không thấp hơn game → thiếu một cơ chế sản lượng.
   - Nghi: tồn TP đầu round do game random.
   - Cái này đang chặn cả luật Energy theo lít ở R1.
3. **Overflow kho TP thấp khoảng ×5, cả 2 round.** Dao động tồn TP theo ngày trong model quá hẹp.
4. **Outbound flex ngược chiều** (R1 +€4,0k, R2 −€13,8k): chưa rõ.
5. **Inbound flex thấp €6k, cả 2 round.**
6. **Stock cao +3–6%, cả 2 round** (+€22,4k / +€14,2k, chủ yếu tồn NL Orange — mục 6).
7. **Adherence thấp 3–5 điểm; bottling flex / overtime cao.**
8. **Start-up loss, số batch, water cao.** Ví dụ R2 Orange 1L, interval 3 ngày: model 43,3 batch vs game 37,3.
9. **Rejection đo được tăng khi bật inspection** (Tight 3,5 → 6,0%, Transparant 2,8 → 5,4%). Model chưa có; mới 1 round → chỉ là ước lượng.

## 11. Tiềm năng Round 3 (Bước 5c) — CHƯA phải kế hoạch

Bước 4 (đọc màn hình R3 vào web) **bỏ qua**: chưa có file R3. Bảng dưới chỉ liệt kê cơ hội và độ chắc; kế hoạch R3 chỉ làm khi CEO đồng ý.

| # | Cơ hội | Ước ROI | Chắc hay ước lượng | Ghi chú |
|---|---|---|---|---|
| 1 | Không bị phạt SL (R2: SAVE −€53.581) | đến **+1,45 điểm** (R2 không phạt ≈ 30,83%) | Luật phạt **chắc**: model tính €54k vs game €53,6k. SL thật thì có may rủi | Số R2 cho thấy 2 hướng: hứa thấp hơn (SAVE 95% ≈ +0,73 điểm, CI 0,9823 thay 0,9933) hoặc nâng SL thật |
| 2 | Doanh thu thiếu €261k so với đỉnh dải KPI (đội đứng 83%) | ≈ +3 điểm nếu bằng đỉnh (biên gộp ~55%) — rất thô | ước lượng | Chắc từ R2: Heavy trên khách VfM bán thêm 9,5–11% [game]. Super đang None, không VfM: luật sheet Heavy 4–5,5% (Mango 1L slowmover ×2), chưa có số game cho Super |
| 3 | Tồn kho: SC hạng 63; tồn TP ở 68% dải, NL 73%; về đỉnh dải là giảm 102k | ≈ +0,8 điểm | Hiệu ứng Investment chắc; giữ được SL khi giảm tồn thì chưa chắc | Ngược chiều với #1 |
| 4 | 3 luật chi phí mới, **chắc chắn** | không phải cơ hội — là chi phí thật phải tính đúng | **chắc** (6 round / 2 round) | Doanh thu thêm mất 3% vào Other. Increase speed không tiết kiệm điện (€0,030/L). Inspection €84 / dòng nhận hàng (PET 39 dòng ≈ €3,3k / round) |
| 5 | Shelf life giao khách đứng 19% dải | thiếu dữ liệu | chưa biết tác động lên tiền | |
| 6 | Rejection NL đứng 8% dải (bật inspection làm rejection đo được tăng) | thiếu dữ liệu | | |
| 7 | 7 lựa chọn **MỚI** trong Inbox R2 | thiếu dữ liệu | Chưa có luật / số; cần Info Center R3 và màn hình quyết định | Gồm: chai PET thổi tại chỗ (phôi giá 1/2, chiếm 1/10 chỗ), VMI khách, MCC, supplier development, VMI NCC, promotion horizon, thuê ngoài kho TP. PET tại chỗ đụng Purchase value PET (dòng mua lớn) và kho NL. Promotion horizon đụng đúng chỗ thua R2 (biến động Heavy). Supplier development đụng reliability / rejection |

Đội đang đứng đầu dải về chi phí (adherence 100%, production costs 99%, RM costs > 100%, stock costs 97%) → dư địa còn lại nằm ở **SL, doanh thu, tồn kho** và các lựa chọn mới.

## 12. Kiểm báo cáo ChatGPT (19/12/2026) + lỗi gộp SL khách theo đơn vị

Báo cáo ChatGPT (gói "Team102_R2_gui_Claude") được coi là dữ liệu tham khảo. Claude kiểm từng ý bằng file game trong `data/official/` và bằng model (git `95a28a7` + sửa 19/12).

### 12.1 Từng ý

| # | Ý ChatGPT | Kết quả kiểm | Bằng chứng | Có sửa model không |
|---|---|---|---|---|
| 1 | SL khách phải gộp theo **dòng đơn**, không theo đơn vị; đưa SL SKU thật vào model cũ vẫn báo SAVE 97,37% | **Đúng** (lỗi lớn nhất) | Tái lập đúng 97,37% (95,00 + 2,37). SAVE R2: trung bình đơn giản 6 cặp 94,80%, theo đơn vị 95,94%, game 95,00%. 9 khách × round official: lệch TB 0,231 (đều) vs 0,723 (đơn vị). Claude kiểm thêm trên cả 6 round: dòng IPF 0,17 điểm; dự báo từ SL SKU thật RMSE 1,22 → 0,27 | **Có**: công tắc `customerSlLineWeights` (ASSUMPTIONS 61), đang TẮT vì ROI official R1 lệch hơn. Xem 12.2 |
| 2 | Tổng chi phí lệch +€104.115, lãi −€113.669; 91,6% do chi phí | **Đúng số học** | Doanh thu thực 4.321.070 − chi phí 3.118.146 = 1.202.924 (model lúc nộp); game 4.311.516 − 3.222.261 = 1.089.255 (R2_Finance) | Không: đây là bảng tách lệch, đã có ở mục 2 / 9 |
| 3 | R1 khớp nhờ sai số trái dấu | **Đúng** | Như ASSUMPTIONS 60: thưởng SAVE model +€29k bù chi phí model cao | Ghi lại, không sửa |
| 4 | Điện theo lít ≈ giờ chạy × L/giờ × 26 × €0,03 | **Đúng** (trùng kết quả Claude 18/12) | 6 round, ±€400 (test `rules-r2-official`) | Đã có: công tắc `energyLitersRule` (mục 57) |
| 5 | Other theo lượng bán (đề xuất yếu) | **Có cách tốt hơn** | Other = €67.750 + 3% × contracted, lệch ≤ €0,3 ở 6 round | Đã có: công tắc `otherContractedRule` (mục 56) |
| 6 | Phí kiểm NL = 64,3 dòng × 2 giờ × €42 = €5.401 (game €5.403) | **Đúng** | Như mục 56 | Đã có: `rmInspectionCostLine` |
| 7 | Kho TP: đổi tồn theo ngày ra pallet → tràn ≈ €20.562 (game €18.656, model €3.329) | **Đúng số**; là phép đo hậu kiểm từ dữ liệu ngày của game | Tái lập: TB 1.259 pallet (game usage 1.268), đỉnh 1.985 ngày 68, 40 ngày > 1.425 chỗ, €20.562. Cùng cách cho official R1 ra €8.994 vs game €13.871 (−35%). Model R1 / R2: €2.456 / €3.332 → model thấp 4–6 lần vì không có đỉnh tồn theo ngày | **Chưa**: model cần tự dự báo đỉnh tồn (chu kỳ lô / interval + biến động nhu cầu). Dữ liệu ngày của game là kết quả, không dùng làm đầu vào. Ghi vào việc tiếp theo (mục 60: "dao động tồn TP theo ngày → overflow") |
| 8 | Giờ kho TP đỉnh 91,78 giờ ngày 104; thời vụ ước từ giờ ngày €30.256 vs game €36.857 | **Đúng số** | Tái lập: đỉnh 91,78 ngày 104; kho NL đỉnh 59,97 ngày 61. Đồ thị ngày cho TB 122,59 / 66,16 giờ/tuần, báo cáo 124 / 69 | **Không**: chính ước tính của ChatGPT còn thấp 18–32% so với game → chưa ra công thức thời vụ |
| 9 | PET giao 39,1 lần, model 32,28 | **Đúng hướng** | Game 39,1; model lúc nộp 32,3; model số NCC thật 27,6 (mục 5.4) | Chưa: cỡ đơn / số chuyến NCC chưa rõ luật |
| 10 | Chỉ thay tỷ lệ loại thật Pack + PET → mua NL +€12.168, ROI 32,25 → 31,77% | **Đúng** (tái lập khớp từng euro) | Mua NL 1.288.400 → 1.300.568 | Không: đây là số NCC thực tế, model đã nhận khi có số |
| 11 | Biết lượng bán + biến động + NCC thật vẫn ra 32,59% | **Chưa tái lập**, hợp lý | Cùng kết luận với ý 1: lỗi nằm ở bước gộp SL, không ở mức cầu | — |
| 12 | Bản sửa sau khi xem kết quả: ROI 29,24% | **Đúng là hậu kiểm**; ChatGPT tự ghi không dùng làm bằng chứng | Convi theo cách đó 97,67% vs game 98,4% | Không dùng |
| 13 | Nước: lô 117,62 dự kiến vs 108,5 thật | **Đúng** | Mục 5.3: tổng lô game 108,5, model 117,7 | Chưa: số lô thực hiện thấp hơn lý thuyết, cơ chế chưa rõ |
| 14 | Heavy: mức bán thêm thật cao hơn mức đội nhập (+1,63% nhu cầu) | **Đúng** | Như mục 59: TB bán thêm 10,2% | Đã có: công tắc `promoMidpointRuleOfficial` |
| 15 | Hòa vốn hứa 95 vs 96%: giao ≈ 95,67% | **Đúng số học** theo luật model | Bảng CI SAVE 0,9978 / 1,0088 / 1,0253 (95 / 96 / 97%); phạt ×2, thưởng ½; 1 − 2(1 − x) − 0,5x = 0 → x = 2/3 | Không phải sửa model. Ghi làm quy tắc tham khảo khi chọn SL hứa |
| 16 | Tự thổi chai PET: nửa tiền vật tư €104.310 ≈ 2,81 điểm **gộp** | **Đúng số học, chưa kiểm được lợi ròng** | Inbox R2: phôi giá ½ chai, chiếm 1/10 chỗ. Không có phí module, vốn, công suất, điện | Thiếu dữ liệu: chờ Info Center / màn hình R3 |

### 12.2 Vì sao ta bỏ sót ý 1, và còn lỗi nào bị che

- **Bỏ sót vì:**
  - gộp theo đơn vị đúng cho SL pieces, model dùng luôn cho order lines;
  - khi trial R1 lệch (11/12), ta thêm mũ 1,7 thay vì hỏi lại trọng số;
  - khi SAVE official R1 lệch (18/12), ta dò hệ số deadline 0,0028 trên round mà deadline không đổi. Cả hai đều là **phần bù**.
- **Bật cách gộp đúng thì lộ ra lỗi tầng SKU:** SL order lines 3 SKU PET của model thấp hơn game 1–3 điểm ở cả official R1 và R2. Convi chỉ mua PET, nên bị kéo xuống: R2 model 96,47% vs game 98,40%. ROI official R1 lệch 0,13 → 1,58 điểm.
- **Vẫn còn lệch, cùng chiều ở 2 round official (mục 60):**
  - overflow kho TP (model thấp, ý 7);
  - scrap và obsolete (model cao);
  - adherence (model thấp);
  - giờ kho NL.
- **Quyết định:** lúc đầu tắt chờ CEO; sau đó CEO giao Claude chọn → **BẬT** cùng 4 luật 18/12, deadline 0,0028 tắt (ASSUMPTIONS 61–62). Bài học cho R3: `notes/R3_bai_hoc_tu_R2.md`.
