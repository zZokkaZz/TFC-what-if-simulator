# Kết quả kiểm lại phản biện Antigravity — lần 1 (07/12/2026), lần 2 (09/12/2026, ở cuối file)

> Đầu vào: file zip `Review_antigravity_p1.zip` (04_model.md, 05_ket_luan.md, script và log). File 01–03 không có trong zip; nội dung của chúng lấy theo bản tóm tắt người dùng dán trong chat.
> Mỗi phát hiện được chạy lại bằng số. ROI là của model, ước lượng. "Ô hiện tại" = bảng điền mục 8 của `round1_official_phuong_an.md`.

## 1. Bảng kết luận từng phát hiện

| # | Phát hiện | Kết luận | Loại | Đã làm | Ảnh hưởng ROI (ô hiện tại) |
|---|---|---|---|---|---|
| M1 | Phí vận chuyển NCC mới thiếu phí hành chính 10,5% | **Đúng.** Info Center official: "administrative cost of 10.5%". Trial R2 NCC mới: model thiếu đúng −10,6% (Medina), −10,5% (Tampa); sau sửa −1,2% / −1,1% | Luật game có bằng chứng | **Sửa** (`rules.ts` TRANSPORT, `purchasing.ts`; suy lại pallet/FTL PET trial ra ≈ 30 = số game) | −0,59 |
| B6 | Giờ hủy hàng kho TP giữ obsolete R0 | **Đúng** | Lỗi code | **Sửa** (`ops.ts`, `simulate.ts`) | +0,05 |
| B1 | Cache không theo giá trị COEFFS | **Đúng.** Chỉ ảnh hưởng script đổi hệ số tạm thời, không ảnh hưởng web | Lỗi code (công cụ) | **Sửa** (khóa cache theo chữ ký COEFFS) | 0 |
| B3 | Thưởng rơi về mức phẳng 0,675% khi rate = 0 / −0 | **Đúng** (chỉ khi SL đạt đúng mức hứa, hoặc hệ số thưởng = 0) | Lỗi code | **Sửa** (`sales.ts`) | 0 |
| B4 | Attained CI hiển thị sai khi đổi promotion | **Đúng** (chỉ số hiển thị; promotion đang khóa) | Lỗi code | **Sửa** (`sales.ts`) | 0 |
| B7d | Giá giờ thuê ngoài dây chuyền thiếu hệ số 1,30 | **Đúng** cho trial; official được neo R0 nên không đổi | Lỗi code | **Sửa** (`ops.ts`) | 0 |
| B2 | Dao động giờ kho TP bị co quá tay → thời vụ kho TP thấp | **Đúng một phần.** Là giả định, không phải lỗi code. Trial R1 (FTE 4 → 3): model ăn khớp (+0,8%). Trial R2: thiếu −29%, đổi giả định thì −10% (R2 còn đổi order deadline, chưa mô hình) | Giả định chưa kiểm | Thêm hệ số `fgDailyAmplitudeWeight` (= 1, không đổi số) + biến thể kiểm | −0,73 nếu Antigravity đúng |
| B2b | → Nên tăng kho TP lên 4 FTE | **Sai.** Cả 2 giả định đều cho 3 FTE rẻ nhất (giả định Antigravity: 3 FTE 17,68%, 4 FTE 17,59%) | — | Không đổi | — |
| B5 | Lead time chia 7, chỗ khác chia 5 (FAQ: 1 tuần = 5 ngày làm việc) | **Đúng về đơn vị**, nhưng hệ số `reliabilityDelaySpread` 2,5 hiệu chỉnh trên trial R2 với cách chia 7. Chỉ đổi đơn vị thì 4 test backtest R2 đỏ → phải hiệu chỉnh lại cả cặp | Giả định (cần hiệu chỉnh lại) | Không đổi, ghi lại | −0,03 chính / −0,10 thận trọng |
| B7a–c, e | Trộn số thô / số neo (k adherence, cờ nút cổ chai, gợi ý số chỗ kho) | Đúng là không nhất quán. Sửa k adherence làm model **lạc quan hơn** nên giữ. Phần còn lại chỉ ảnh hưởng hiển thị | Ý kiến / hiển thị | Không đổi | 0 |
| M2 | Tank yard có 4 bồn miễn phí, model tính phí thừa | **Sai.** Trial R0: sức chứa 20 bồn, dùng TB 6, mà thuê ngoài 29 bồn-ngày/tuần (= toàn bộ). Info Center official: nước trái cây "pumped directly into an outsourced tank yard" | — | Không đổi | — |
| M2b | → Nên giao Squeeze bằng Tank | **Đúng, nhưng vì lý do khác.** Tank cho CI rẻ hơn, bớt ~190 pallet kho NL → hạ kho NL 750 → 500 chỗ: +0,43 điểm. Bộ tối ưu cũ bỏ sót vì cần đổi 2 ô cùng lúc | Quyết định | **Đề xuất, chờ đội chọn** (mục 3) | +0,43 |
| #6 | Lot 0,3 tuần thực tế giao ~75–85 chuyến (model 26) | **Sai.** Trial R2 đội đã đặt lot PET 0,3 tuần: game giao 30,9 chuyến (đơn 0,88 tuần), model dự báo 36,5 | — | Không đổi | — |
| M5 | CI Mango đổi window "trả null, giữ CI cũ" | **Sai.** CI lấy từ bảng đo (4 hours: 0,971). ROI tăng mạnh ở R0 là do Mango đủ hàng hơn | — | Không đổi | — |
| M3 | Chất lượng nước trái cây không làm đổi tỷ lệ hàng lỗi ("lợi miễn phí" khi hạ quality) | **Đúng là model chưa có.** Bằng chứng: official R0 High 1,2% / Middle 6,4% / Poor 8,9%; trial R2 Middle ≈ 2,7–3,8 × High (khác NCC). Phương án đã chặn quality ≥ R0. Hệ quả: thí nghiệm E6 (Mango Poor → High) có thể tự hoàn vốn (ước lượng thô ~€9k nếu tỷ lệ lỗi về mức High), model chưa tính | Giả định chưa kiểm | Không đổi | 0 (có thể +0,25 cho E6) |
| M4 | Tồn TP tăng theo plan adherence | Model chọn theo bằng chứng trial R1 | — | Không đổi | — |
| #11 | Giờ PM nằm trong breakdown (Info Center official) | **Đúng**, chỉ khác cách hiển thị | Hiển thị | Ghi chú bảng kỳ vọng | 0,03 |
| #1, #4, #5, #9, #13 | Độ dốc SL theo năng lực, thưởng ½, obsolete, Payment terms âm, vách SL 92% | Đúng là rủi ro, trùng với các rủi ro đã ghi | Giả định chưa kiểm | Bảng ổn định cập nhật (mục 2) | xem mục 2 |
| ALT1 | Bật inspection Mango + Vitamin C | **Đồng ý.** Tốn 0,02 điểm; Info Center: loại hàng lỗi trước khi vào sản xuất. Lợi ích chưa có trong model | Quyết định | Đề xuất (trong v3) | −0,02 |
| ALT3 | "SafeOps": FTE TP 4, kho 800/1500, PET SS 1,8 | **Không đồng ý.** FTE 4 kém hơn ở mọi giả định. PET SS 1,5 + lot 0,3 ở trial R2 vẫn đủ hàng 100% | — | Không đổi | — |
| 05 mục 5 | Checklist trong game | **Có lỗi, đừng làm theo:** (a) "TopSpeed 1 cho máy 1, Swiss Fill 2 cho máy 2" — **sai**, chỉ có 1 dây chuyền, giữ Swiss Fill 1; (b) "Mango/Lemon ở Tank" — không có Lemon, Mango đi IBC; (c) "Bio Mango 87%, Squeeze 90%" — sai số (phương án: Tight 87, Bio Mango 98) | — | Dùng checklist mục 9 của file phương án | — |

## 2. Số sau khi sửa model (ROI model, %)

| Phương án | Chính | Thận trọng | SL trượt 2 | Tệ nhất (lật 1 trong 20 giả định) | Bi quan kết hợp |
|---|---|---|---|---|---|
| Ô hiện tại, model cũ (03/12) | 18,52 | 16,95 | 16,63 | 14,40 | 13,46 |
| **Ô hiện tại, model đã sửa** | **17,98** | **16,42** | **16,09** | **13,87** | **12,92** |
| v2: + PET giữ L'astique + inspection Mango, VitC | 18,08 | 16,49 | 16,17 | 13,78 | 12,96 |
| **v3: v2 + Squeeze giao Tank, kho NL 500** | **18,41** | **16,83** | **16,51** | **14,18** | **13,32** |
| v3 bỏ 3 thí nghiệm | 18,79 | 17,21 | 16,89 | 14,56 | 13,70 |

Biến thể mới "giờ kho TP giữ dao động R0" (giả định Antigravity B2): ô hiện tại 17,25%, v3 17,68%.

## 3. Đề xuất đổi ô — v3 (07/12: đã chốt bản v3 + tinh chỉnh, xem `round1_official_phuong_an.md`)

Patch v3: `notes/round1_official_patch_v3.json`. Bản chốt cuối (`notes/round1_official_patch.json`) = v3 + bộ tối ưu chỉnh nhẹ (SS Pack 2.4, SS Orange 3.8, interval C-power 1L 6, SS Mango PET 2.3) và bỏ thí nghiệm Convi: ROI 18,61 / thận trọng 17,05 / tệ nhất 14,57. So với bảng điền 03/12, v3 đổi các ô sau:

| Phòng | Ô | Đang | v3 | Vì sao |
|---|---|---|---|---|
| Purchasing | PET: supplier | Transparant (đổi NCC) | **L'astique (giữ, không đổi NCC)** | Sau khi cộng phí 10,5%, đổi sang Transparant thua giữ L'astique €4,4k. Bớt 1 lần hủy hợp đồng, bớt 1 NCC phải đoán độ tin cậy (L'astique R0 giao đúng hạn 90,3% [game]) |
| Purchasing | PET: trade unit / payment | Pallet / 4 (R0) | **FTL / 8** (quality High, Truck, 1 day, 94% giữ) | CI kỳ vọng 0,9548 |
| Purchasing | Orange Squeeze: trade unit | IBC | **Tank** (đúng niêm yết của Squeeze) | Cùng cam kết 88%: CI Tank 0,9521 rẻ hơn IBC 0,9561; vận chuyển rẻ hơn; bớt ~190 pallet kho NL |
| Purchasing | Orange Squeeze: agreed reliability | 88 | **90** | Giữ biên SL hứa (ràng buộc an toàn); CI kỳ vọng 0,9601. Window 2 days, pay 8, High, Boat giữ |
| Supply Chain | Orange: lot size | 0.3 | **0.5** | Mỗi chuyến ≥ 1 bồn |
| Operations | Kho NL: pallet locations | 750 | **500** | Tồn TB 414 (1,21 ×) |
| Operations | Inspection: Bio Mango, C Plus Plus | No | **Yes** | Bảo hiểm rẻ (−0,02) |

Kỳ vọng v3 (model): OP €667.620, Investment €3.625.660, doanh thu €3.858.633; thưởng Super / Convi / SAVE +€27.649 / +€34.541 / +€65.566. Tank yard thuê ngoài €28.588 (TB 7,4 bồn). Kho NL tồn TB 414 pallet, đỉnh 1.058, overflow 1,85% (€3.045). Squeeze nếu chỉ giao đúng hạn 60%: Orange vẫn đủ hàng 98,9%, ROI 18,23%.

## 4. Không đổi (đã kiểm)

- Đổi NCC Orange (Squeeze) và Vitamin C (C Plus Plus): vẫn đáng. Phí hủy hòa vốn ≈ €70.000 (Orange), €30.500 (Vitamin C). Giữ Laranja Grande: ROI 16,05%.
- Kho TP 3 FTE: tốt nhất dưới mọi giả định đã thử.
- Hứa SL 92%: vẫn tốt nhất khi SL thật hụt 0–3 điểm (v3: 18,41 / 17,64 / 16,51 / 14,41). Hứa 91% chỉ hơn khi hụt ≥ 4 điểm (9,10% so với 6,76%).

---

# Lần 2 (09/12/2026) — Prompt 1: logic model + test

> Đầu vào: file zip `antigravity2.zip` (`A_model_va_test.md`, script kiểm, log 23 đột biến, 13 test đề xuất). Mỗi phát hiện chạy lại bằng số trên repo. ROI là của model, ước lượng.

## L2.1 Bảng kết luận

| # | Phát hiện | Kết luận | Loại | Đã làm | Ảnh hưởng ROI |
|---|---|---|---|---|---|
| C1 | Phí vận chuyển NCC R0 đổi Pallet → FTL bị giảm 2 lần (PET L'astique −16%, Pack Tight −12%) | **Đúng**, kiểm bằng số game: (a) công thức cũ tính đơn Pallet toàn bộ theo giá pallet lẻ, lệch sheet R0 +18,6% (PET official), +19,3% (PET trial), +13% (Pack); game tính **xe đầy giá FTL + phần dư giá pallet** (lệch −0,2…−0,6%). (b) Số đơn vị mỗi chuyến không làm tròn lên (cỡ đơn game là trung bình các chuyến): trial R2 Mono FTL làm tròn +69,9%, liên tục −0,4%; Drum / IBC tương tự. (c) Game thật trial R2: Pack Mono đổi Pallet → FTL, model cũ −11,9%, nay +0,6% | Lỗi code + luật có bằng chứng | **Sửa** `purchasing.ts` transportModel. Sau sửa mô hình thô khớp sheet R0 cả 10 NCC (official + trial) trong ±1,4% | Bảng 07/12: 18,61 → **17,82**. **Đổi PET sang Transparant: 18,46** |
| C2 | `sales.ts` chụp hệ số COEFFS lúc import | **Đúng.** Chỉ ảnh hưởng script đổi hệ số tạm thời (biến thể robustness), không ảnh hưởng web | Lỗi code (công cụ) | **Sửa** (đọc lúc gọi) | 0 |
| C3 | Một ô ngoài khoảng bảng CI làm mất cả phần CI của các ô khác | **Đúng một phần.** Có xảy ra, nhưng kết quả đã gắn cờ "ước lượng" / "CI chưa cập nhật" trên web, và bộ tối ưu chế độ an toàn loại các kịch bản này. Phương án chốt: mọi ô nằm trong bảng | Giả định (cách ngoại suy) | Thêm test khóa cờ; **không đổi cách tính** (mục L2.3 cho đội chọn) | 0 |
| C4 | `drumsPerPallet = 4` trái luật "1 drum = 1 pallet" | **Đúng về luật**: Inbox official "Each IBC or drum requires one pallet location". Nhưng đổi sang 1 làm backtest R1 (cube kho NL) lệch 5,05 điểm, ngưỡng 5 điểm (trước 4,94) | Luật có bằng chứng, vướng ngưỡng test | **Chưa sửa, chờ đội chọn** (mục L2.3) | +0,01 |
| C5 | 2 chỗ tính điểm phòng Ops ra 2 số (lệch €33k) | **Đúng.** Game R1 xếp SMED / speed / training vào Indirect, không vào Production costs | Lỗi code (hiển thị) | **Sửa**: 1 định nghĩa (`finance.ts` OPS_WAREHOUSE_ROW, `kpi.ts` dùng lại) | 0 |
| C6 | `scripts/eval.ts` lọc cảnh báo đỏ sai tên mức → luôn in "không" | **Đúng** | Lỗi code (công cụ) | **Sửa** (`critical`) | 0 |
| I1 | Thời vụ kho sau khi neo tỷ lệ R0: 0 FTE kho NL thấp hơn mức vật lý; 0 FTE kho TP cao hơn mọi giờ đều thời vụ (+30%); ngày vượt giờ cố định 125 / 106 thay vì 130 | **Đúng** (chỉ khi FTE rất thấp) | Bất biến vật lý | **Sửa** `anchor.ts`: cận dưới (giờ cần − giờ cố định) và trần (mọi giờ cần) × €42 × hệ số năng suất; 0 FTE → 130 ngày. Baseline không đổi | 0 (phương án 2 / 3 FTE) |
| I2 | Overflow kho NL thu nhỏ ×0,19 theo R0 kể cả khi còn chỗ trung bình | **Đúng là giả định.** Phương án: thô €15.628, neo €3.030 | Giả định chưa kiểm | Không đổi; thêm cột "overflow thô" vào bảng phương án | −0,38 nếu thô đúng |
| I3 | Giờ dây chuyền sau neo không cộng khớp (lệch ≤ 2 giờ/tuần) | Đúng, nhỏ, chỉ hiển thị. Neo từng hạng mục là thiết kế | Hiển thị | Không đổi | ~0 |
| I4 | Infinity khi số chỗ = 0 / doanh thu = 0 | Đúng ở biên; số chỗ 0 → utilization ∞ là chủ ý (mọi pallet overflow) | — | Chặn ở điểm Ops (doanh thu 0) | 0 |
| T1 | 7 đột biến sống sót | **Đúng** | Lỗ hổng test | **Thêm test** (neo số game khi có): training €4.000, SMED €10.000, speed €15.000 = P&L trial R1/R2; ưu tiên CI game; tank yard; reliability; fgDailyAmplitudeWeight | — |
| T2 | `rules.test.ts` không đọc `rules.ts` | **Đúng** | Lỗ hổng test | **Sửa**: đọc số trong chuỗi định mức Excel, so với hằng số code (bắt được €200 → €250, €25 → €35) | — |
| T3 | Không có test NCC R0 đổi Pallet → FTL | **Đúng** (để lọt C1) | Lỗ hổng test | **Thêm** (trial R2 Mono ±3% game; 10 NCC R0 ±2% sheet) | — |
| T4 | 3 test luôn xanh | **Đúng**: c2v1 có `if` bỏ qua từ khi hệ số lên 4; calibration so dòng đã neo; purchasing `≤ 1` | Lỗ hổng test | **Sửa** cả 3 (nay so số mô hình thô / kiểm cả hệ số cũ / kiểm giảm thật) | — |
| O1 | Cảnh báo delivery window ghi "CHƯA đưa vào số" | **Đúng** (đã tính availability từ 28/11) | Chữ trên web | **Sửa** chữ + test | 0 |
| O2 | Dùng công thức liên tục cho FTL / IBC / Drum | **Đồng ý**, gộp vào C1 | — | Đã làm | — |
| O3 | Xem lại PET L'astique vs Transparant | **Đồng ý**: sau C1, Transparant hơn ở mọi kịch bản | Quyết định | **Đổi trong phương án chốt 09/12** | +0,64 |
| O4 | intake days cộng vào lead time của hàng giao bằng Tank | Có thể đúng, nhưng gắn với hệ số hiệu chỉnh trial R2 (bỏ thì 3 test backtest R2 đỏ) | Giả định (cần hiệu chỉnh lại) | Không đổi | +0,01 |

Test đề xuất của Antigravity: dùng ý tưởng, viết lại trong `tests/review-antigravity2.test.ts` (neo số game thay vì số tự tính khi có). Mỗi test của lỗi đã sửa đều đỏ khi bỏ bản sửa, xanh khi có. Tổng: 534 → **554 test**.

## L2.2 Số phương án sau khi sửa (ROI model, %)

| Phương án | Chính | Thận trọng | SL trượt 2 | Tệ nhất | Bi quan kết hợp |
|---|---|---|---|---|---|
| Bảng 07/12, model trước sửa | 18,61 | 17,05 | 16,74 | 14,57 | 13,69 |
| Bảng 07/12 (PET L'astique), model đã sửa | 17,82 | 16,25 | 15,94 | 13,77 | 12,89 |
| **Chốt 09/12: như 07/12, PET → Transparant** | **18,46** | **16,93** | **16,61** | **14,58** | **13,59** |
| Bộ tối ưu chạy lại quanh bản chốt (giữ thí nghiệm, Squeeze 90) | 18,46–18,48 | 16,90–16,92 | 16,60–16,63 | 14,21–14,58 | 13,50–13,73 |

## L2.3 Cho đội chọn (giả định chưa chắc, chưa sửa)

1. **C4 — 1 drum = 1 pallet (luật Inbox official).** Phương án dùng IBC cho Vitamin C nên chỉ +0,01 điểm. Sửa thì test backtest R1 "cube kho NL ±5 điểm" lệch 5,05 (đang 4,94). Chọn: (a) sửa luật + nới ngưỡng test đó lên 5,5 điểm, ghi lý do trong test (khuyến nghị); (b) giữ 4 drum/pallet, ghi là sai luật đã biết.
2. **I2 — overflow kho NL.** Model thu nhỏ phí overflow theo tỷ lệ R0 (sheet €4.826 ÷ model €24.888 ≈ 0,19). Nếu game giống mô hình thô thì phương án mất 0,38 điểm (18,46 → 18,08). Kho rộng hơn (NL 600) vẫn thua kể cả khi đó (17,91). Chọn: (a) giữ (khuyến nghị); (b) bỏ thu nhỏ khi tồn trung bình < số chỗ.
3. **C3 — ô ngoài bảng CI.** Hiện: rơi về CI R0 + cờ "ước lượng". Chọn: (a) giữ (khuyến nghị, web đã báo); (b) kẹp ô về mức đo gần nhất và giữ phần CI các ô khác (vẫn là ước lượng).

---

# Lần 2 (09/12/2026) — Prompt 2: chuỗi logic + bài học round trước

> Đầu vào: `B_logic_chain_va_round_truoc.md` + script. Lưu ý: Antigravity chạy trên commit cũ `ef7245c` (chưa có bản sửa C1), số sau C1 họ quy đổi bằng suy luận; tôi chạy lại trên bản mới. Prompt 3 (tự tối ưu) chưa có kết quả.

| # | Phát hiện | Kết luận | Đã làm | Ảnh hưởng |
|---|---|---|---|---|
| P2-1 | **Trần phạt 0,30 điểm CI** (SAVE neo 0,77 là do chạm trần) | **Đúng, bằng chứng chắc:** official R0 SAVE CI × phạt ÷ contracted = 0,300000 (6 chữ số); AN_Customer R−2 → R−1 SL SAVE 86,0 → 85,9% mà attained CI (0,588) và doanh thu tuần (€51.393) không đổi, trong khi Super đổi theo SL; trial R0–R2 không khách nào vượt 0,30 | **Sửa** `sales.ts` (COEFFS.salesPenaltyMaxCiDrop = 0,30), neo SAVE 0,77 → 1,00; 3 test mới + sửa kỳ vọng 1 test (ghi lý do) | ROI chính 0; trượt 4 điểm 7,4 → 6,1; bi quan kết hợp 13,6 → 13,2 |
| P2-2 | PET → Transparant tốt hơn L'astique | Đúng — đã làm từ trước (chốt 09/12) | — | — |
| P2-3 | Chỉ SAVE hứa 91% (N3) làm bảo hiểm | **Đáng cân nhắc hơn trước** sau P2-1: bi quan kết hợp 13,45 > chốt 13,23; hòa chốt khi SL hụt trung bình ~3 điểm | Ghi vào file phương án mục 5, 7 để đội chọn | −0,84 chính |
| P2-4 | Xác suất SL hụt ≥ 3 điểm 32–63%, ≥ 4 điểm 13–44% | Là ước lượng của họ (Monte Carlo trên phân bố hệ số tự đặt), không phải số game. Hướng thì hợp lý: dự báo ngoài mẫu trial R2 lệch SL Dominick's +3,0 | Ghi bảng kỳ vọng theo mức hụt (mục 7) | — |
| P2-5 | Khớp R1 / R2 chủ yếu là khớp trong mẫu; dự báo ngoài mẫu R2 lệch +1,8 điểm ROI, 95% do chuỗi SL / phạt-thưởng | Hợp lý, trùng rủi ro đã ghi (mắt xích năng lực → SL) | Ghi lại | — |
| P2-6 | Intake time không áp cho hàng Tank (Inbox: "only applies to the delivery of pallets") | **Đúng luật** (trùng O4 Prompt 1), nhưng sửa thì 3 test backtest R2 đỏ (hệ số hiệu chỉnh R2 gắn với cách cũ) | Chờ đội chọn (cùng nhóm C4) | +0,01 |
| P2-7 | Luật chưa dùng: chất lượng nước ép → hàng lỗi + lợi của inspection; thiếu nhân lực kho làm trễ; free capacity / certification → reliability NCC mới; market forces ±10% | Đúng là chưa mô hình (không có độ lớn). Chất lượng nước ép đã ghi từ lần 1; thiếu nhân lực kho là rủi ro cho 2 / 3 FTE | Ghi vào rủi ro | ± vài phần mười điểm |
| P2-8 | Thưởng ½ có thể bị trần ("small bonus") | Đúng là rủi ro, đã có biến thể thưởng phẳng (15,6%) / ⅓ (17,3%) | — | — |
| P2-9 | Khoảng ROI tin cậy 13,8–16,5% (50%) | Suy luận của họ; dùng tham khảo | — | — |

---

# Lần 2 (09/12/2026) — Prompt 3: tự tối ưu 4 phòng

> Đầu vào: `C_toi_uu.md`, `C_phuong_an_de_xuat.json` (5 phương án), 20 lượt bộ tối ưu + tìm kiếm tự viết. Lần này Antigravity chạy đúng bản mới (557 test). Tôi chạy lại 5 phương án bằng `scripts/robustness.ts`: số khớp.

| Đề xuất / phát hiện | Kết luận | Đã làm |
|---|---|---|
| PA2 (giữ thí nghiệm) hơn bản sáng ở mọi chỉ số | **Đúng**, nhưng một phần nhờ intake 3 → 2 ngày (lợi ảo: model cộng intake cả vào hàng Tank) và nhờ cắt mỏng tồn PET | Lấy phần lời thật, bỏ 2 phần trên → **chốt cuối** |
| Squeeze 88% + SS Orange 4.0 | Lời thật, +0,08 mọi kịch bản | **Lấy** |
| C-power PET giữ 15 ngày + SS TP cao hơn + kho TP 1465 | Bảo hiểm thật: SL trượt 4 điểm +0,5, tệ nhất +0,2 | **Lấy** |
| PET cam kết 95% + SS 1,2 + kho NL 460 | Lời +0,08 trong model, nhưng Transparant giao 60% → thận trọng 9,0% (giữ 1,4: 13,4%) | **Không lấy** |
| PA3 (PET 98%, 4 hours, SS 0,9) | +0,48 chính trên giấy; Transparant 70% → thận trọng 11,7%, 60% → 3,2% | **Không lấy** (cược vào NCC chưa có số) |
| PA4 (chỉ SAVE 91%) | Hòa khi SL hụt trung bình ~2,5–3 điểm | Ghi để đội chọn |
| PA5 (3 ca + 91%) | SL trượt 4 điểm ~0% | Không lấy |
| intake time không áp cho Tank (sai luật) | Đúng luật. Sửa model thì khớp trial R2 kém đi (ROI 9,06 → 8,62%, game 9,17%; 3 test đỏ) vì neo R0 trial (Miami cũng giao Tank). Ảnh hưởng phương án ±0,01 | Không sửa model; giữ intake 3 trong phương án để không ăn lợi ảo |

**Chốt cuối 09/12** (`notes/round1_official_patch.json`; bản sáng: `_0912a.json`): ROI 18,44% / thận trọng 16,92% / trượt 4 điểm 6,56% / tệ nhất 14,71% / bi quan kết hợp 13,44% (bản sáng 18,46 / 16,93 / 6,09 / 14,53 / 13,23).

