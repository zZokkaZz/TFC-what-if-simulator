# Round 1 CHÍNH THỨC — kết quả thật, model lệch ở đâu, đã sửa gì, rút kinh nghiệm (10/12/2026)

Nguồn số game: `data/official/TFC_Official_R1_KQ.xlsx` → `src/data/official/round1_results.json` (`scripts/build-data-official-r1.ts`, kiểm từng ô bằng `tests/official-r1-data.test.ts`).
Bộ quyết định đã nộp = `notes/round1_official_patch.json` (test xác nhận khớp file kết quả). Backtest: `tests/backtest-official-r1.test.ts`.
Ký hiệu: **[game]** = số chép từ file; **[model]** = số model tính.

## 1. Tóm tắt

| | ROI | Operating profit | Investment |
|---|---|---|---|
| Game R1 [game] | **22,53%** (hạng 6; hạng 1: 28,4%) | 814.120 | 3.613.122 |
| Model lúc nộp (09/12, số NCC đoán) | 18,44% | 672.152 (−141.968) | 3.645.351 |
| Model lúc nộp, nhập số NCC thật | 18,78% | 685.423 (−128.697) | 3.649.222 |
| **Model sau hiệu chỉnh 10–11/12, số NCC đoán** | **22,16%** | 808.681 (−5.439) | 3.650.097 |
| **Model sau hiệu chỉnh, số NCC thật** | **22,38%** | 817.747 (+3.627) | 3.653.686 |

Lệch ROI giảm **4,09 → 0,37 điểm** khi đoán NCC như lúc nộp, và **3,75 → 0,15 điểm** khi nhập số NCC thật. Mọi test trial giữ ngưỡng cũ, 576/576 xanh.

## 2. Trước hiệu chỉnh: model bi quan vì 3 chỗ (số NCC đoán)

| Dòng | Game | Model cũ | Lệch | Nguyên nhân |
|---|---|---|---|---|
| Purchase value | 1.221.217 | 1.283.344 | +62.127 | obsolete model 6,5% vs game 1,9% → sản xuất bù nhiều → mua nhiều |
| Costs of scrap | 12.619 | 42.940 | +30.321 | cùng nguyên nhân |
| Production costs | 674.976 | 691.308 | +16.332 | sản xuất bù chiếm giờ dây chuyền |
| Realized revenue (thưởng SL) | 3.910.431 | 3.870.115 | −40.316 | SL khách model 95,8% vs game 96,4–99,1% → thiếu thưởng |
| Plan adherence | 94,0% | 90,3% | −3,7 điểm | overtime đo nhẹ quá |

Obsolete từng SKU [game]: SKU rút interval 15 ngày → 4 / 6 / 8 / 10 ngày giảm mạnh: Orange 1L 12,5 → 1,3%, C-power 1L 11,4 → 2,6%, Orange PET 9,7 → 0,6%, Mango PET 9,9 → 2,3%. Hai SKU giữ 15 ngày gần như đứng yên: Mango 1L 10,1 → 8,3%, C-power PET 7,8 → 7,3%. Model cũ chỉ cho các SKU rút interval giảm còn 8,5 / 7,2 / 4,2 / 6,4%.

SL pieces từng SKU [game]: 83–90% (R0) → 95–99% (R1) khi plan adherence 72–76% → 93–94%. SL tăng 0,40–0,55 điểm cho mỗi điểm adherence, đã gồm cả phần SS tăng.

## 3. Đã sửa gì (`src/model/supplyChain.ts`, `src/model/assumptions.ts`, ASSUMPTIONS mục 42)

| Sửa | Trước → sau | Bằng chứng |
|---|---|---|
| **Obsolete:** độ phân tán tuổi tồn theo chu kỳ, σ × (chu kỳ mới ÷ R0)^mũ (`obsoleteSpreadIntervalExp`) | mũ 0 → **0,35** | Chu kỳ dài = lô lớn bán lâu → tuổi tồn phân tán rộng. RMSE obsolete 6 SKU: official 4,14 → 1,86 điểm, trial R2 1,87 → 1,53, trial R1 không đổi 0,42 |
| **SL phần capacity:** dạng lũy thừa trên mức thiếu, `(1 − adherence capacity mới) ÷ (1 − R0)` mũ `capacitySlopeB` | bão hòa mũ dốc 0,5 → **lũy thừa mũ 1,1** (thận trọng 0,55) | Official R0 → R1 adherence +18–21 điểm kéo SL lên 95–99%. Dạng cũ chỉ cho ~96% |
| **Capacity chỉ chữa phần thiếu KHÔNG do nguyên liệu** (cấu trúc mới) | — | Không tách thì trial R0 thêm 1 ca làm C-power (Vitamin C thiếu, availability 83%) tăng 1,3 điểm SL/điểm adherence, gấp 2–3 lần mức official đo được (0,40–0,55) |
| **Overtime trong plan adherence** (`overtimeDisruptionWeight`) | 1 → **1,25** | Adherence model/game: official 90,6 → 91,3 (game 94,0); trial R2 89,8 → 90,1 (91,1); trial R1 90,2 → 90,4 (89,6) |
| **σ bảo vệ của SS thành phẩm** (`fgProtectionSigmaScale`) | 1 → **1,1** | SS TP đổi SL mạnh hơn model cũ (official tăng SS, trial R2 giảm SS). Ảnh hưởng nhỏ |

Kết quả gộp, RMSE SL SKU / khách (điểm): official 2,91 / 2,19 → 1,03 / 1,21; trial R1 0,83 / 0,30 → 0,57 / 0,66; trial R2 1,25 / 1,08 → 1,20 / 0,98.

**Không đổi:** `customerShortageExp` 1,4. Official R1 suy ra mũ thấp hơn (0,84 / 0,97 / 1,19), nhưng phần lệch khách lớn nhất (SAVE, Convi) không do mũ này (mục 5).

**3 test cũ sửa kỳ vọng, có ghi lý do trong test:**
1. `tests/sales.test.ts` cờ "ngoài vùng". Công thức trong test bỏ sót điều kiện "đang dùng luật bảng CI" mà `sales.ts` có từ trước. Trước đây test đúng chỉ vì trùng số. Ngưỡng k = 2 giữ nguyên.
2. SS 3 → 3,5 TRONG hạn tuổi. SS tăng làm obsolete tăng, phải sản xuất bù, capacity giảm 1 điểm. Khi đó Orange PET (SL đã 97%) mất 0,05 điểm. Test giờ kiểm riêng kênh SS (thiếu do SS giảm ở mọi SKU), SL trung bình tăng và doanh thu tăng.
3. SS 3 → 3,5 VƯỢT hạn tuổi. Test kiểm thẳng: tỷ lệ thiếu do SS không đổi. Phần SL C-power tăng 0,13 điểm đến từ kênh nguyên liệu (availability Vitamin C 83,3 → 84,6%), test tính riêng phần này.

**Đã xác minh bằng official R1 (không đổi số):**
- Luật thưởng = ½ × (CI bảng tại SL đạt − CI bảng tại SL hứa) × contracted ÷ CI. Suy ra từ file: Super 0,496, Convi 0,500, SAVE 0,498 (test).
- Không có phí hủy hợp đồng NCC (Contract costs = 0).
- Payment terms và Interest được âm (−101.116 / −7.584 [game]); model −102k.
- Phí vận chuyển NCC mới khớp ±1,3% (PET 138.967 vs 137.249; Orange 63.603 vs 63.924; Mango 8.888 vs 8.894).
- Changeover 9,9 vs 9,5 giờ/tuần [game]. Mối lo "model thấp hơn game ~20%" không xảy ra ở official.

## 4. Còn lệch sau hiệu chỉnh (số NCC thật)

| Dòng | Game | Model | Lệch | Ghi chú |
|---|---|---|---|---|
| Thưởng SAVE | 75.938 | 116.793 | +40.855 | game SL order lines SAVE 96,4% < Super 97,8% < Convi 99,1%; model ~98,2% cả 3 |
| Thưởng Convi | 60.895 | 51.211 | −9.684 | như trên |
| Costs of scrap | 12.619 | 29.153 | +16.534 | obsolete KPI model 4,0% vs game 1,9% (mũ bị chặn ở 0,35, mục 6) |
| Production costs | 674.976 | 687.022 | +12.046 | sản xuất bù obsolete |
| Overflow kho TP | 13.871 | 2.456 | −11.415 | game overflow 2,8%, model 0,5% |
| Energy / Water | 199.884 / 33.689 | 218.537 / 18.147 | +18.653 / −15.542 | chưa mô hình (neo R0), gộp lại ≈ +3k |
| Inbound flex | 13.980 | 8.176 | −5.804 | giờ kho NL/tuần khớp (60,1 vs 59), phần thời vụ theo ngày lệch |
| Outbound flex | 25.489 | 29.518 | +4.029 | model hơi bi quan |
| **Stock** (Investment) | 401.738 | 444.974 | +43.236 | Orange NL 4,6 vs 3,7 tuần (cỡ đơn model 60.000 vs game 51.164); giá trị TP/đơn vị cao hơn (Orange 1L 106.912 vs 93.379, cùng 3,3 tuần) |
| Plan adherence | 94,0% | 91,1% | −2,9 điểm | xem mục 6 |

Các lệch lớn bù nhau một phần: OP chỉ lệch +3.627, nhưng doanh thu lệch +32.909 và chi phí lệch +29.282. **Đừng hiểu ROI khớp là mọi dòng đã khớp.**

## 5. Kiểm từng giả định (checklist HANDOFF mục 6.3)

| Giả định | Kết luận | Số |
|---|---|---|
| Overtime → plan adherence | **Sửa** 1 → 1,25 (official muốn ≥ 2, bị trial R1 chặn) | mục 3 |
| Độ dốc SL theo capacity (`capacitySlopeB`) | **Sửa** dạng + giá trị | mục 3 |
| Khuếch đại SL khách (`customerShortageExp` 1,4) | Giữ. Official chỉ ra mũ thấp hơn | 0,84 / 0,97 / 1,19 |
| Độ dốc SL theo availability NL (`materialSlScale`) | **Chưa đủ dữ liệu**: availability NL R1 99,4–100% | — |
| Thưởng ½ độ tăng CI | **Đã xác minh** | 0,496 / 0,500 / 0,498 |
| Phạt ×2, neo SAVE | Chưa kiểm: không khách nào dưới SL hứa | — |
| Nâng agreed reliability cùng NCC → thực tế không tăng (`reliabilityRaiseFactor` 0) | **Sửa 0 → 1** (11/12, 1 điểm dữ liệu): Bio Mango 96 → 98% làm thực tế 93,5 → 96,7% [game]; model nay 95,5% | ASSUMPTIONS 43 |
| Hạ agreed reliability → thực tế giảm ×2 | Gần đúng: Tight 92 → 87% cam kết, model đoán 81,8%, game 80,6% | |
| Reliability NCC mới (đoán) | Squeeze model **lạc quan**: 82,8 vs game 78,0%. Transparant 87,8 vs 89,3%, C Plus Plus 84,8 vs 87,2% | dùng số thật cho R2 |
| Quality High → rejection | Bio Mango High: rejection 8,9 → 1,8% [game]; model (NCC cũ, đổi quality) đoán 8,9% | dùng số thật cho R2 |
| SMED, changeover | Khớp: changeover 9,9 vs 9,5 giờ/tuần, start-up loss 9.667 vs 8.924 | |
| Obsolete theo tuổi tồn | **Sửa** (mũ interval) | mục 3 |
| Thí nghiệm interval khác nhau giữa SKU | Rõ: rút interval giảm obsolete mạnh hơn mọi dự đoán | mục 2 |
| Outbound flex (`fgDailyAmplitudeWeight`) | Giữ: model +4k, hơi bi quan | |
| Phí vận chuyển (+10,5% hành chính) | **Đã xác minh** ±1,3% | |
| Phí hủy NCC (Contract costs) | **Đã xác minh** = 0 | |
| Cỡ đơn NL (làm tròn trade unit) | **Lệch**: PET 259.200 vs 238.895, Orange 60.000 vs 51.164 → tồn NL model cao | chưa sửa, mục 7 |
| Intake time với Tank (ASSUMPTIONS 41) | Chưa tách được: inbound flex lệch −5,8k nhưng giờ/tuần khớp | |

## 6. Vì sao chưa khớp 100%: official và trial kéo hệ số về 2 phía

Model dùng 1 bộ hệ số cho cả trial và official, và **không nới ngưỡng test trial nào**. Hai chỗ bị kẹt:

- **Mũ obsolete theo interval.** Từng SKU (official + trial R2) cho thấy 0,75 tốt nhất. Ở 0,75, ROI official ra 23,05%, obsolete KPI 2,0% (game 1,9%). Nhưng trial R2 có C-power PET interval 15 ngày, obsolete game 12,4%, model chỉ 9,6%. Tổng obsolete trial R2 khi đó thấp hơn game 0,65 điểm (ngưỡng 0,6) và Payment terms trial R2 lệch 14% (ngưỡng 10%). Mũ 0,35 là mức cao nhất qua được.
- **Trọng số overtime.** Official và trial R2 muốn ≥ 2 (adherence official 92,7 vs 94,0). Nhưng trial R1 vốn đã có adherence model cao hơn game, nên trọng số > ~1,3 đẩy tồn kho trial R1 lệch quá 2%.

Nếu **ưu tiên official**, có thể nâng 2 hệ số này: ROI official ~22,6–23,0%. Đổi lại 2–3 test trial R2 phải nới ngưỡng.

**Quyết định 11/12 (người dùng giao "làm tối ưu"): KHÔNG ưu tiên official, giữ ngưỡng trial.** Lý do: official mới có 1 round (1 điểm dữ liệu); lệch còn lại chỉ 0,15–0,38 điểm ROI; nâng tiếp là khớp đuổi theo 1 điểm (overfit) và làm model sai ở 2 round trial đã khớp. Model hiện vẫn hơi bi quan ở obsolete / adherence, tức lập phương án R2 có biên an toàn. Official R2 là phép thử: nếu obsolete và adherence game vẫn tốt hơn model thì nâng.

## 7. Rút kinh nghiệm

1. **Lệch lớn nhất nằm ở obsolete, không ở chỗ cả đội lo.** Đội lo SL trượt (rủi ro lạc quan). Thực tế model bi quan vì không thấy rút interval giảm hàng hủy mạnh đến vậy (12,5% → 1,3%). Từ R2: interval ngắn (4–8 ngày) đáng giá hơn model cũ nghĩ, miễn dây chuyền còn giờ (R1: unused 35,8 giờ/tuần).
2. **Hệ số hiệu chỉnh trên trial không chuyển nguyên sang official.** Official R0 quá tải hơn nhiều (adherence 72–76%). Khi gỡ quá tải, SL bật lên gần 99%. Phần capacity là mắt xích chưa có dữ liệu trước R1; giờ đã có 1 điểm official.
3. **ROI khớp ≠ từng dòng khớp.** Sau hiệu chỉnh: thưởng SAVE +41k, Convi −10k, scrap +17k, overflow TP −11k, Stock +43k. Lập phương án R2 phải nhìn từng dòng, không chỉ ROI.
4. **Khách khác nhau thật:** SAVE (giao Pallet, deadline 20.00) nhận SL thấp nhất (96,4%), Convi (Pallet layer, 12.00) cao nhất (99,1%). Model chưa phân biệt, nên với SAVE nó lạc quan khoảng 1,7 điểm SL. Ở R2, đừng hứa SAVE sát mức model đoán.
5. **Số NCC đoán vs thật:** Squeeze đoán 82,8%, thật 78,0%. NCC "tin cậy theo cam kết" chưa chắc giữ cam kết. Bio Mango nâng cam kết 96 → 98% thì thực tế tăng thật (93,5 → 96,7%), trái với giả định 0 của model cũ → đã sửa thành 1 (11/12).
6. **Bị kẹt giữa trial và official là tín hiệu:** model còn thiếu biến. Ví dụ: obsolete của C-power PET trial R2 cao bất thường; khách nhận SL khác nhau. Đừng ép hệ số; ghi lại và chờ thêm điểm dữ liệu.
7. **Quy trình hiệu chỉnh tốt:** quét lưới trong bộ nhớ, tái hiện đúng ngưỡng test trial (`feas`), chọn bộ khả thi gần game nhất. Tránh chỉnh từng hệ số rồi chạy test từng lần.

## 8. Việc tiếp theo

- **Còn thiếu dữ liệu R2:** màn hình Round 2 (ô mới / mở khóa, CI đo thêm) và **Production interval tool** (`notes/prompts_trich_xuat_official_R1_KQ.md` K1–K4). Có file này thì lập phương án R2.
- Đã quyết 11/12: (a) `reliabilityRaiseFactor` 0 → 1 (ASSUMPTIONS 43); (b) giữ ngưỡng trial, không ưu tiên official (mục 6).
- Ứng viên sửa khi có thêm số: cỡ đơn NL / làm tròn trade unit (Stock +43k), giá trị TP/đơn vị, SL theo khách (trade unit, deadline), overflow kho TP, inbound flex theo ngày (`dailyHours.rm` đã có trong JSON).
- Lưu ý: file kết quả ghi đội đăng nhập là **Team 102**; repo ghi Team 48. → Người dùng xác nhận **Team 102** (11/12).

## 9. Vì sao đội hạng 1 đạt 28,4%? (11/12/2026)

Game không cho xem quyết định của đội khác. Chỉ có: top 5 ROI, hạng 4 phòng của mình, và dải 80% đội cho 15 KPI (tab `R1_Ranking`, `R1_Results_benchmark`). Phần dưới suy luận từ các số đó, cộng luật thưởng/phạt đã xác minh, cộng model đã hiệu chỉnh. Script: `scripts/hindsight-official-r1.mts`.

### 9.1 Đội top thắng ở đâu: Gross margin, không phải chi phí

| | Mình [game] | Đầu dải [game] |
|---|---|---|
| Gross margin (customer) | 2.014.237 | **2.237.960** (+224k) |
| Hạng Sales (contracted sales revenue) | **53** | — |
| Hạng Purchasing (CI NCC thấp) | 5 | — |
| SL order lines | 97,81% | 99,36% |
| Shelf life giao thực tế | 83,33% | 92,62% (mình **dưới** cả dải 84,67%) |
| Stock products | 3,37 tuần | 2,14 tuần |
| Delivery reliability NCC | 83,56% | 98,66% (mình dưới cả dải 92,46%) |

Nếu chỉ thêm 224k Gross margin, giữ nguyên chi phí gián tiếp và vốn của mình: ROI = (814.120 + 224k) ÷ 3,61M ≈ **28,7%**, gần đúng 28,4%. Nghĩa là gần như cả khoảng cách nằm ở **doanh thu theo hợp đồng**, không phải ở vận hành. Hạng Sales 53 nói cùng điều đó: doanh thu hợp đồng của mình thấp so với các đội khác.

### 9.2 Nguyên nhân số 1: hứa SL quá thấp (92%) trong khi giao được 96–99%

Luật (đã xác minh trên 3 khách):
- Giao vượt mức hứa: chỉ được **½** độ tăng CI.
- Giao dưới mức hứa: bị phạt **2×**.

Tính lại thưởng R1 bằng luật này ra 34,4k / 60,9k / 76,3k. Game ghi 34,2k / 60,9k / 75,9k.

**Tính bằng số game, không dùng model** (giữ nguyên mọi vận hành, chỉ đổi SL hứa):

| SL hứa (cả 3 khách) | OP thêm | ROI |
|---|---|---|
| 92% (đã nộp) | 0 | 22,53% |
| 94% | +85k | 24,85% |
| 95% | +111k | 25,58% |
| **96%** | **+134k** | **26,20%** |
| 97% | +127k | 26,02% (SAVE đạt 96,4% → bị phạt) |
| 98% | +86k | 24,89% |
| Biết trước: Super 97 / Convi 99 / SAVE 96 | +160k | 26,92% |

→ **Riêng hứa SL đúng mức đã chiếm 3,7–4,4 trong 5,9 điểm khoảng cách.**

**Quy tắc hứa SL** (suy ra từ ½ và 2×): hứa thêm 1 bậc thì lợi ½ ΔCI nếu đạt, mất 1 ΔCI nếu trượt. Hòa vốn khi xác suất trượt = **1/3**. Vậy hãy hứa ở mức mà khả năng đạt dưới nó khoảng 33%. Với sai số dự báo ~1,5 điểm, mức đó là SL dự báo **− 0,5 đến 1 điểm**. R1 đã hứa thấp hơn dự báo (95,8%) gần 4 điểm, vì sợ SL trượt 3–5 điểm. Trần phạt 0,30 CI (ASSUMPTIONS 40) cũng giới hạn mức thiệt khi trượt.

### 9.3 Nguyên nhân số 2: tồn thành phẩm hơi dày (model, số NCC thật)

| Phương án (model sau hiệu chỉnh) | ROI | ROI nếu SL trượt 1,5 điểm |
|---|---|---|
| Đã nộp | 22,38% | 20,95% |
| Giữ hứa 92%, tối ưu SS TP / interval | 23,13% | 21,89% |
| Hứa 96 / 97 / 96 + SS TP 1,5–2,5 tuần | 26,74% | 25,30% |
| Như trên + kho NL 400, kho TP 1.200 | **27,30%** | 25,78% |
| Như trên nhưng 3 ca | 26,25% | 25,12% |

- SS TP giảm từ 2,2–2,8 tuần xuống 1,5–2,5 tuần thì tồn thấp hơn và hàng tươi hơn. Đội đầu dải chỉ tồn TP 2,14 tuần, so với 3,37 tuần của mình.
- **3 ca không lợi.** Dây chuyền R1 trống 35,8 giờ/tuần, nhưng bỏ 1 ca làm SL tụt ~2 điểm theo model. Khi đó phải hứa thấp lại, mất nhiều hơn €100k tiết kiệm được.
- Payment term khách 1 tuần vẫn là tốt nhất. Kéo dài làm CI tăng ít, nhưng Receivables tăng nhiều.

### 9.4 Ẩn số còn lại (~1 điểm): shelf life hứa

- R1 hạ shelf life hứa từ 75% (R0) xuống 68%, mất khoảng **118k CI** (Super −0,063, Convi / SAVE −0,021). Shelf life giao thực tế vẫn 81–84%.
- Super trả cao nhất cho shelf life: +0,009 CI mỗi điểm %, gấp 3 Convi / SAVE. 68 → 80% chỉ riêng Super ≈ +86k doanh thu, nếu không làm hủy hàng tăng.
- Model (lấy shelf life cao nhất trong các khách mua SKU) nói nâng shelf life làm hủy hàng tăng mạnh, nên không đáng. Nhưng **chưa có dữ liệu tách được tác động này**: trial luôn để 75%, còn official R1 đổi shelf life cùng lúc với rút interval. Game có thể đẩy hàng già cho khách đòi shelf life thấp hơn; nếu vậy, nâng riêng Super là lợi.
- Đây là chỗ đội top có thể hơn mình thêm ~1 điểm. **Chưa xác minh, không đưa vào model.**

### 9.5 Bài học cho R2

1. **Hứa SL = dự báo model − 0,5 đến 1 điểm**, riêng từng khách. SAVE thấp hơn model ~1,7 điểm ở R1, nên với SAVE hãy trừ thêm. Đây là việc đáng giá nhất: khoảng +3,5 điểm ROI.
2. Giảm SS TP xuống ~1,5–2,5 tuần cho SKU nhỏ. Giữ 4 ca, SMED, speed.
3. ~~Thí nghiệm nâng shelf life chỉ Super 68 → 73%~~ → **thay bằng 72/72/72% hoặc 74/72/72%** (mục 9.6: Super đơn lẻ lỗ nếu luật "shelf life cao nhất" đúng).
4. Đừng tối ưu theo ROI "thận trọng" quá mức: R1 mất ~4 điểm ROI chỉ vì hứa SL quá an toàn.

### 9.6 Antigravity phản biện (11/12) — Claude Code đã chạy lại từng số

Báo cáo: nhánh `review/antigravity-r1-mo-xe`, file `review/antigravity/r1_mo_xe.md`. Mọi số dưới đây Claude Code đã tự chạy lại bằng script của Antigravity trên model hiện tại.

**Antigravity ĐÚNG, đã nhận:**
- **Model đạt ~28% chứ không dừng ở 27,3%.** Script `hindsight` leo từng ô một nên kẹt shelf life 68%. Khi hạ SS TP các SKU phụ xuống 1,2–1,5 tuần, nâng shelf life **đồng bộ 3 khách** 68 → 72% lời **+0,57 điểm** ngay trên model đang bi quan về hủy hàng. Bộ P1 của Antigravity:
  - hứa SL 96% cả 3 khách, shelf life 72%;
  - 4 ca, kho NL 350, kho TP 1.100;
  - SS TP 1,2–2,5 tuần.

  Kết quả: **28,08%**, SL trượt 1,5 điểm còn **26,55%**. Intake 1 ngày trong P1 chỉ đóng góp 0,02 điểm (lợi ảo không đáng kể). Kết luận: **model giải thích được gần trọn 28,4% của đội top.**
- **Thí nghiệm "chỉ Super 73%" là rủi ro.** Nếu game dùng shelf life cao nhất trong các khách mua SKU (như model), Super đơn lẻ làm cả 6 SKU phải tươi hơn mà chỉ thu CI của 1 khách: model −1,31 điểm. **Thay bằng 72/72/72%** (không lỗ ở mọi giả định đã thử) **hoặc 74/72/72%** (tách được luật "cao nhất" và luật "từng khách").
- **SL model lệch theo khách.** Ở 3 backtest (trial R1, trial R2, official R1), 5/5 khách có order deadline 20.00 bị model đoán **cao hơn game 0,76–2,61 điểm** (SAVE R1 +1,74). Khách deadline 12.00 thì ngược lại. Quy tắc hứa SL (mục 9.2) phải **khử lệch từng khách trước**, rồi mới trừ biên. Chỉ 9 điểm dữ liệu → [ước lượng].
- **Quy tắc 1/3 đúng về đại số.** Trần phạt gần như không đổi nghiệm. Lực cản AR làm xác suất trượt tối ưu còn ~32%. Đỉnh lợi kỳ vọng rất phẳng, nên với SAVE (56% doanh thu) **hạ thêm 1 điểm** (trượt ~15–25%) gần như không mất tiền mà giảm rủi ro nhiều.
- **2 lỗi kỹ thuật, đã sửa:**
  - `round1_results.json` có 70 dòng KPI rác: đã sửa `scripts/build-data-official-r1.ts`, thêm test.
  - `scripts/hindsight-official-r1.mts` không chạy được trên Windows: đã dùng `pathToFileURL`, thêm nước đi "shelf life cả 3 khách".
- **Dòng "giữ 92% → 23,13% / 21,89%" ở mục 9.3** chạy với mục tiêu ROI chính, không phải mục tiêu "SL trượt". Chạy mục tiêu "SL trượt" ra 23,41% / 22,32%. Kết luận không đổi: khóa SL 92% thì kẹt ~23%.

**Antigravity đề xuất sửa model. CHƯA làm, chờ người dùng quyết từng mục:**

| Ưu tiên | Sửa gì | Bằng chứng [game] |
|---|---|---|
| P0 ✅ 11/12 | SL theo khách (order deadline / trade unit) | 5/5 khách deadline 20.00 bị model đoán cao; SAVE thưởng model +40,9k. **Đã sửa:** phần thiếu do deadline (0,15 điểm/giờ sau 12.00, không co) + mũ 1,7. RMSE SL khách 3 round 0,95 → 0,70 điểm; SAVE 98,1 → 97,7% (game 96,4%). Trade unit chưa tách. ASSUMPTIONS 45 |
| P0 ✅ 11/12 | Giá trị tồn TP tính cả chi phí sản xuất / đơn vị giảm | Inv–Stock model +43k (TP +29,8k). **Đã sửa:** giá vốn/đv = vật tư + phần sản xuất × chi phí sản xuất/đv ÷ R0 × hàng hủy. Stock official +10,8 → +5,6%, trial R1 +2,0 → −0,3%, R2 +4,8 → +0,5%. ASSUMPTIONS 45 |
| P1 | Cỡ đơn Orange Tank (model 60.000 L vs game 51.164 L) | Tồn Orange +23k |
| P1 | Overflow kho TP (model 2,5k vs game 13,9k) | Dao động tồn TP theo ngày bị ép phẳng |
| P1 | Water theo giờ rửa máy trộn, Energy theo giờ chạy | Water ×1,856 khớp cleaning ×1,840 |
| P2 | Quality High → rejection (Bio Mango 8,9 → 1,8%) | 1 điểm dữ liệu |
| P3 | Mũ obsolete 0,35 → 0,6–0,75 | Chờ official R2 (tránh overfit) |

