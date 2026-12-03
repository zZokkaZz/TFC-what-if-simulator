# Kiểm định độc lập model (vòng chính thức), lệnh 1, 03/12/2026

> **Mục tiêu:** tìm chỗ model lạc quan sai hoặc có lỗi **trước khi** dùng model để tối ưu. Kết luận cũ của chính mình được coi là có thể sai.
> **Không đổi số của model.** Chỉ thêm công cụ kiểm (`scripts/sensitivity.ts`, phép thử "SL trượt" trong `scripts/eval.ts`).
> **Nhãn nguồn:** **[game]** = số sheet/game · **[kiểm trial]** / **[kiểm official]** = đã so với kết quả thật · **[ước lượng]** = hệ số hoặc giả định chưa có dữ liệu.
> Mọi ΔROI là **số model** (ước lượng), gốc = official R0 (ROI −24,14% [game]).

## 0. Tóm tắt 6 dòng

1. **Lỗi code đã sửa** (trước lệnh này, commit `ea5c123`): ROI thận trọng chỉ hạ SL pieces → luôn bằng ROI chính. Có test `tests/conservative.test.ts`. Lần quét này **không thấy lỗi code chắc chắn nào khác**.
2. **Model cực nhạy với SL:** ở mức SL R0 official, game giao thấp hơn model **1 điểm SL / SKU thì ROI mất ~14 điểm** (−24,1% → −38,6%). Phạt official = 26% contracted [game], mỗi 1 điểm SL khách ≈ €60–190k [kiểm official, bảng CI].
3. **Nhiều ô một mình đổi ROI 5–23 điểm.** Tất cả đều đi qua **cùng một chuỗi**: X → availability NL hoặc plan adherence → SL → phạt. Đầu chuỗi (luật Info Center) và cuối chuỗi (luật phạt theo bảng CI) đã kiểm. **Mắt xích giữa (độ dốc SL theo adherence/availability, khuếch đại SL khách) mới hiệu chỉnh trên trial**, mà official thiếu SL nhiều hơn trial (khách thiếu 11–14 điểm so với 100%, trial 3–9 điểm) → **ngoại suy**.
4. **Thiên lệch thật:** backtest trial model lạc quan cả 4/4 trường hợp (+0,09 … +0,23 điểm khi biết số NCC; **+1,25 điểm khi phải đoán NCC**). Dự báo trước khi nộp: R1 bi quan 0,75; **R2 lạc quan 1,37** (SL SKU đoán cao 2,4–3,5 điểm). Official đang ở tình huống phải đoán.
5. **Tin tốt:** game thật nằm giữa ROI thận trọng và ROI chính ở cả trial R1 (4,87 < 5,04 < 5,27) và R2 (4,41 < 9,17 < 9,37). Chọn phương án theo ROI thận trọng / SL trượt là hợp lý.
6. **Cách chống lạc quan cho lệnh 2:** chọn phương án có **biên SL vượt mức hứa ≥ 2 điểm** (khi vượt thì trượt chỉ mất thưởng ½, khi thiếu thì bị phạt ×2), xếp hạng theo **ROI khi SL trượt 1–2 điểm**, không dựa vào các ô có cờ ⚠ ở mục 6.

## 1. Lỗi đã sửa và công cụ mới

| Việc | Chi tiết |
|---|---|
| Lỗi ROI thận trọng (đã sửa, `ea5c123`) | `supplyChain.ts` chỉ trả SL pieces thận trọng; mọi khách official/trial hứa theo **Order lines** → `simulate.ts` không hạ SL order lines → ROI thận trọng = ROI chính. Sửa: thêm `slOrderLinesEstCons`. Test: `tests/conservative.test.ts`. Không ảnh hưởng ROI chính (đã so trước/sau). |
| `scripts/sensitivity.ts` (mới) | `OFFICIAL=1 npx tsx scripts/sensitivity.ts 2`: đổi từng ô một (184 ô), in ΔROI chính / thận trọng, cờ, phân rã P&L các ô > 2 điểm. |
| Phép thử "SL trượt" trong `scripts/eval.ts` (mới) | Mỗi kịch bản in thêm ROI nếu game giao SL mỗi SKU thấp hơn model 1 / 2 điểm (tính lại phạt/thưởng, giữ chi phí). Mốc lấy từ sai số thật trial R2. **Không đổi model, không đổi web.** |

## 2. Độ nhạy: các ô một mình đổi ROI > 2 điểm (đủ 184 ô ở phụ lục)

| Ô (một mình) | ΔROI chính | ΔROI thận trọng | Chuỗi tác động | Mắt xích yếu nhất |
|---|---|---|---|---|
| Số ca 3 → 4 | +22,9 | +16,4 | OT 19,3 → 7,0 giờ → adherence 74 → 81% → SL khách +4–5 điểm → phạt −€955k thành thưởng +€87k | adherence → SL (độ dốc B, kiểm trial) [ước lượng ở official] |
| Số ca 3 → 5 | +23,4 | +20,1 | như trên, OT → 0 | như trên |
| Training (No → Yes) | +21,7 | +14,2 | hỏng 16,8 → 10,2 giờ [luật −40%] → adherence 79% → SL +3–4 | như trên |
| Increase speed | +19,3 | +12,2 | run −10% [luật] → OT ↓ → adherence 78% | như trên |
| PM Minimal / Extensive | +15,8 / +19,4 | +9,3 / +12,1 | hỏng −30/−50% [luật] | như trên |
| SMED | +7,9 | +4,2 | changeover −30% [luật; 0,7 hay 0,77 chưa rõ] | như trên |
| Intake 5 → 1 / 3 ngày | +5,9 / +3,1 | = | intake cộng vào lead time NL → availability → SL | **cách intake tác động [ước lượng]**; ô mới ở R1 official |
| SS NL Mango 3 → 4 | +7,8 | = | availability Mango 95,3% [game] ↑ → SL | độ dốc SL theo availability: hồi quy 6 SKU official **R² = 0,37** × 0,65 [kiểm trial] |
| SS NL Orange 3 → 4 | +6,3 | = | availability Orange 99,1% ↑ | như trên |
| Lot NL Mango 4 → 2 | +3,4 | = | chu kỳ giao ngắn → σ trễ nhỏ → availability | `reliabilityDelaySpread` [kiểm trial R2] |
| NCC Mango → Sabrosa / Fruta del Sol / Home Grown | +7,5 / +7,5 / +6,6 | = | reliability niêm yết cao hơn → availability | **reliability NCC mới phải đoán** (trial: đoán cao hơn thật, Tampa 86 vs 76%) |
| Mango agreed reliability 96 → 99% | +5,8 | = | giá +0,6% [bảng CI game] nhưng reliability thực tế +3 điểm | **tăng cam kết → thực tế tăng 1:1: KHÔNG có dữ liệu** (trial: thực tế luôn < cam kết) |
| Mango window 1 tuần → 4 giờ / 1 ngày | +5,0 / +4,9 | = | giá +3,2% [bảng CI] nhưng σ ngày giao ↓ → availability | `deliveryWindowSpread` = 1 **[ước lượng]** |
| SS TP cả 6 SKU +1 tuần | +12,2 | = | SL SKU +0–2,5; obsolete +3,5 điểm, overflow, thuê ngoài ↑ | **hàng hủy không làm giảm SL trong model** |
| SS TP Orange 1L 2 → 3 / 2 → 1,5 | +9,1 / −13,6 | | nhu cầu lớn nhất, Super + SAVE mua | lý thuyết SS → tỷ lệ thiếu [ước lượng ở official] |
| SS TP cả 6 −0,5 tuần | −25,2 | −28,8 | SL < 85% → phạt cách cũ (ngoài bảng) | chiều xấu, không lạc quan |
| Pack quality → Middle / Poor; NCC Pack Merk Pak, Rapid Pack | −16 … −48 | | hỏng ×1,25 / ×1,6 [ước lượng EST] | chiều xấu |
| PET quality → Middle; NCC PET khác | −6 … −15 | | như trên | chiều xấu |
| Orange trade unit IBC → Drum | −6,9 | | phí vận chuyển ~4× [spec NCC, tính thẳng] | ổn |
| Orange / Mango agreed reliability −5 điểm | −4,5 / −3,4 | | thực tế −2 × mức hạ [kiểm trial] | ổn |
| Super / SAVE shelf life 75 → 85% | −22,8 / −23,9 | | tuổi cho phép 5 → 3 tuần → obsolete, sản xuất bù, OT | chiều xấu |
| SAVE SL hứa 90 → 85% / 88% | +4,1 / +2,4 | | CI hứa thấp hơn nhưng hết phạt ×2, có thưởng ½ | luật bảng [kiểm]; thưởng ½ ở official [ước lượng] |
| Interval 3 SKU nhỏ 15 → 10 | −2,0 … −2,3 | | thêm changeover trên dây chuyền quá tải | changeover model thấp hơn game ~20% |

**Không đổi số dù đổi ô** (chưa mô hình, ROI không phản ánh rủi ro): frozen period, shortage rule (hệ số hiệu chỉnh trial = 0), RM inspection (≈ 0).

## 3. Chuỗi nguyên nhân và độ chắc từng mắt xích

**Chuỗi A, năng lực dây chuyền** (`ops.ts` `simulateOps` → `supplyChain.ts` SL → `sales.ts` `tableRuleRate`):

| Mắt xích | Code | Độ chắc |
|---|---|---|
| Ca / PM / training / speed / SMED → giờ | `rules.ts` BOTTLING | **[game]** Info Center (SMED 0,7 vs 0,77 chưa rõ) |
| Hỏng máy gốc, tải, overtime, thuê ngoài | `calibration.ts`, `ops.ts` expectedAbove | **[kiểm official]** R0 (run 111,5 / 112,1; hỏng 16,7 / 16,8; OT 19,2 / 19,3; thuê ngoài thô 3,4 / 4,7) |
| Gián đoạn → plan adherence: 1 − k × (hỏng + changeover + PM + **OT** + thuê ngoài) ÷ (giờ ca + OT) | `ops.ts` dòng 147 | cấu trúc **[kiểm trial 3 điểm]**; k = 0,679 neo official R0. Kiểm thêm lần này: k qua 3 round trial ổn định nhất khi OT có trọng số ≥ 1 (CV 10% ở trọng số 1, 21% ở 0) → **dữ liệu ủng hộ tính OT** (bằng chứng yếu: 4 điểm, chưa tính availability) |
| Adherence (phần năng lực) → SL SKU: độ dốc 0,5 tại R0, dạng bão hòa mũ | `supplyChain.ts` `withCap`, `COEFFS.capacitySlopeB` | **[kiểm trial R1]** (adherence +11 điểm, SL ±1 điểm). **Official chưa kiểm**; thận trọng = 0,25 |
| SL SKU → SL khách: thiếu khách = thiếu R0 × (tỷ số thiếu SKU)^1,4 | `sales.ts`, `COEFFS.customerShortageExp` | **[kiểm trial R1 + R2]**, mức thiếu nhỏ hơn. Official thiếu nhiều hơn → khuếch đại có thể sai |
| SL khách → phạt / thưởng | `sales.ts` `tableRuleRate` | phạt ×2 **[kiểm trial R2, official R0 Super / Convi]**; SAVE lệch → neo R0 × 0,77; thưởng ½ **[kiểm trial R1]**, chưa kiểm official |

**Chuỗi B, nguyên liệu** (`supplyChain.ts` `componentRisk` → availability → `dMat`):

| Mắt xích | Độ chắc |
|---|---|
| Reliability thực tế khi **hạ** cam kết (−2 × mức hạ) | **[kiểm trial R1 → R2]** |
| Reliability thực tế khi **tăng** cam kết (+1 × mức tăng) | **[ước lượng, không có dữ liệu]**; trial: thực tế luôn thấp hơn cam kết 1–15 điểm |
| Reliability NCC **mới** (chưa dùng bao giờ) | đoán từ niêm yết; trial R2 đoán Tampa 86% vs thật 76% → **lạc quan** |
| σ trễ theo reliability, chặn theo chu kỳ giao | **[kiểm trial R2]** |
| Delivery window → σ ngày giao | **[ước lượng]** `deliveryWindowSpread` = 1 |
| Intake time → lead time | **[ước lượng]**; trial R2 đổi intake 5 → 1 cùng nhiều ô khác, backtest availability ±1 điểm (kiểm gián tiếp) |
| Availability → SL SKU: hồi quy 6 SKU × 0,65 | official: độ dốc 1,06 nhưng **R² = 0,37** (trial: 0,97, R² 0,95). Cả 6 SKU official thiếu SL tương tự nhau dù availability NL khác nhau → phần thiếu SL chung lớn, chưa rõ nguyên nhân |

**Chuỗi C, thành phẩm** (SS TP, interval, shelf life):

| Mắt xích | Độ chắc |
|---|---|
| SS / interval → tỷ lệ thiếu (lý thuyết z, σ, neo R0) | **[ước lượng]** ở official |
| Tuổi tồn → obsolete (Đều[SS, SS + chu kỳ] + σ neo R0) | **[kiểm trial]** (C2); official R0 mọi SKU chạm đúng hạn 5/5 tuần |
| Obsolete → sản xuất bù (giờ dây chuyền, NL) | **[kiểm trial R1]** |
| **Obsolete → giảm hàng giao / SL** | **CHƯA MÔ HÌNH**. Nếu game có (mentor: "triple death"), model lạc quan khi tăng SS TP / shelf life, bi quan khi rút interval |

## 4. Soi vật lý và logic

| Kiểm | Kết quả |
|---|---|
| Giờ dây chuyền (run + changeover + hỏng + PM + unused) = giờ ca + OT + thuê ngoài | R0: 144,1 = 120 + 19,3 + 4,7 **[game]**; mọi kịch bản lệch ≤ 0,6 giờ ✅ |
| 4 / 5 ca: thuê ngoài **tăng** 4,7 → 5,2 → 5,5 giờ dù unused 18–33 giờ | Đúng luật (thuê ngoài khi tuần > 168 giờ, không phụ thuộc số ca); nhu cầu giờ tăng vì sản xuất bù hàng hủy. Chi phí có tính đủ → **không lạc quan** |
| "Lợi gần như miễn phí" | (a) tăng agreed reliability: giá +0,6%, lợi +5,8 điểm; (b) rút delivery window: giá +3,2%, lợi +5,0 điểm; (c) intake 5 → 1: chi phí thời vụ +€16k, lợi +5,9 điểm. Cả 3 dựa trên hệ số **[ước lượng]** → mục 6 rủi ro 4–6 |
| Bước nhảy tại biên bảng CI (SL 85%) | SL < 85% chuyển sang cách cũ → nhảy ~2,7% (SAVE) – 5% (Super) contracted ≈ €36–55k (≈ 1 điểm ROI). Chỉ ở vùng rất xấu, không làm lạc quan |
| Nhiễu game | Official R-2 và R0 cùng quyết định: attained CI Super 0,735 vs 0,745 **[game]** → nhiễu tự nhiên ~€7k/khách |

## 5. Thiên lệch so với kết quả thật (trial)

| Trường hợp | ROI model (hiện tại) | ROI thận trọng | Game | Model − game | Phạt / thưởng model − game | SL khách model − game (điểm) |
|---|---|---|---|---|---|---|
| R1, biết số NCC thật | 5,27% | 4,87% | 5,04% | **+0,23** | +€4,3k | F&G +0,50, LAND +0,03, Dom +0,09 |
| R1, đoán NCC | 5,13% | 4,72% | 5,04% | **+0,09** | +€4,3k | như trên |
| R2, biết số NCC thật | 9,37% | 4,41% | 9,17% | **+0,20** | +€0,9k | F&G −0,42, LAND −0,20, Dom +1,96 |
| R2, đoán NCC | 10,42% | 6,94% | 9,17% | **+1,25** | +€38k | F&G +0,33, LAND +0,47, Dom +2,57 |
| R1 **dự báo lúc nộp** | 4,29% | | 5,04% | −0,75 | | |
| R2 **dự báo lúc nộp** | 10,54% | | 9,17% | **+1,37** | | SL SKU đoán cao 2,4–3,5 điểm |

→ Sau hiệu chỉnh, model vẫn **lạc quan có hệ thống ~0,1–0,25 điểm** (dữ liệu trong mẫu) và **~1,3 điểm khi phải đoán NCC hoặc dự báo trước** (ngoài mẫu). Official sai số có thể lớn hơn vì đòn bẩy SL lớn gấp nhiều lần trial (phạt 26% contracted so với ~2–5% ở trial).

## 6. ROI thận trọng: đủ bi quan chưa?

- **Đã thấp hơn ROI chính** ở mọi kịch bản tăng năng lực (test mới). Ví dụ 4 ca: −1,21% / −7,71%.
- **Chưa đủ:** thận trọng chỉ hạ phần **năng lực** (độ dốc 0,25 thay cho 0,5). Nó **không** bao chuỗi B (nguyên liệu), chuỗi C (SS TP, hàng hủy), thưởng ½, khuếch đại 1,4. Các ô như SS NL Mango, intake, agreed reliability có thận trọng = chính.
- **Đề xuất "rất thận trọng" (đã làm dạng công cụ, không đổi số web):** phép thử **SL trượt 1 / 2 điểm** trong `eval.ts`. Mốc 2 điểm ≈ sai số SL thật lúc dự báo R2. Kết quả (official):

| Kịch bản | ROI chính | Thận trọng | SL trượt 1 điểm | SL trượt 2 điểm |
|---|---|---|---|---|
| R0 (không đổi gì) | −24,14% | −24,14% | −38,56% | −55,51% |
| 4 ca | −1,21% | −7,71% | −5,23% | −13,26% |
| 5 ca | −0,75% | −4,02% | −2,20% | −4,53% |
| Training | −2,46% | −9,93% | −9,76% | −21,13% |
| Intake 1 ngày | −18,29% | −18,29% | −31,61% | −47,03% |
| SS NL Mango 4 tuần | −16,36% | −16,36% | −29,38% | −44,55% |
| Mango agreed reliability 99% | −18,31% | −18,31% | −31,70% | −47,19% |
| SS TP +1 tuần (6 SKU) | −11,99% | −11,99% | −22,99% | −36,26% |
| 4 ca + PM Minimal + training + speed | 2,57% | −0,35% | 1,53% | 0,03% |
| … + interval 10 ngày | 4,71% | 1,23% | 3,38% | 1,54% |

→ Phương án chịu trượt tốt là phương án **đưa SL vượt hẳn mức hứa** (trượt chỉ mất thưởng ½). Phương án chỉ đưa SL lên sát 90% thì mất rất nhiều khi trượt.

## 7. Top 10 rủi ro lạc quan

| # | Rủi ro | Bằng chứng | ROI có thể bị thổi phồng | Cách kiểm |
|---|---|---|---|---|
| 1 | **Độ dốc SL theo năng lực (0,5) ngoại suy** sang official (thiếu SL 11–14 điểm, trial 3–9) | Ở 4 ca, chính vs thận trọng chênh 6,5 điểm; trial R2 ngoài mẫu SL đoán cao 2,4–3,5 điểm | 3–12 điểm tùy phương án (xem mục 6) | Chỉ kết quả R1 thật. Lệnh 2: xếp hạng theo SL trượt / thận trọng |
| 2 | **Khuếch đại SL khách (mũ 1,4)** hiệu chỉnh ở mức thiếu nhỏ | Trial khách thiếu 3–9 điểm; official 11–14 điểm | gộp trong #1: 1 điểm SL SKU ≈ 1,4 điểm SL khách ≈ 4–14 điểm ROI | Kết quả R1: so tỷ số thiếu khách ÷ thiếu SKU |
| 3 | **Hàng hủy không làm giảm SL** | Official R0 mọi SKU chạm hạn tuổi 5/5 tuần, obsolete 7,8–12,5% [game]; SL thiếu đều ở mọi SKU (R² 0,37) | SS TP +1 tuần: phần lớn +12 điểm có thể không có thật; ngược lại interval ngắn bị đánh giá thấp | Prompt Chrome A (Info Center về obsolete / shortage); kết quả R1 (thí nghiệm interval khác nhau giữa SKU) |
| 4 | **Tăng agreed reliability → thực tế tăng 1:1** | Không có dữ liệu; trial thực tế luôn < cam kết | Mango 96 → 99%: +5,8 điểm có thể ≈ 0 | Prompt Chrome A; thí nghiệm R1 rẻ: tăng cam kết 1 NCC 2 điểm (giá +0,3–0,5%) |
| 5 | **Delivery window → availability** (hệ số 1, chưa kiểm) | Không có dữ liệu | Mango window 4 giờ: +5,0 điểm có thể nhỏ hơn nhiều | Prompt Chrome A; thí nghiệm R1 |
| 6 | **Intake time** (ô mới R1, model tự giả định cộng vào lead time) | Inbox chỉ ghi "Starting this round you have to set the intake time" | Intake 1 ngày: +5,9 điểm | Prompt Chrome A (đọc nguyên văn inbox + Info Center) |
| 7 | **Độ dốc SL theo availability NL** dùng hồi quy official R² 0,37 | `adherenceSlSlope` official 1,06 (R² 0,37) vs trial 0,97 (R² 0,95) | SS NL Mango / Orange +1 tuần: +6–8 điểm | Kết quả R1 |
| 8 | **Reliability NCC mới phải đoán** | Trial R2: đoán cao 10 điểm (Tampa); ngoài mẫu +1,25 điểm ROI | Đổi NCC Mango: +6,6–7,5 điểm có thể thành âm | Ưu tiên giữ NCC cũ, hoặc chỉ đổi khi lợi vẫn còn sau khi trừ 10 điểm reliability |
| 9 | **Thưởng ½ chưa kiểm official; SAVE không theo luật ×2** (tỷ lệ thật 1,55) | Mục 34 ASSUMPTIONS | Phương án SL > 90%: thưởng có thể thấp hơn (1/3 như mentor → 4 ca giảm ~€29k ≈ 0,7 điểm) | Kết quả R1 (khách vượt SL) |
| 10 | **Changeover model thấp hơn game ~20%; frozen, deadline → changeover chưa mô hình** | R0 6,0 vs 7,3 giờ [kiểm official] | Interval ngắn, deadline muộn đánh giá hơi cao (~0,5–1 điểm) | Lệnh 2: chạy lại với changeover +20% |

**Nhiễu game** (không phải lỗi): cùng quyết định, attained CI Super 0,735 / 0,745 [game] → kết quả R1 lệch dự báo ±0,5 điểm ROI là bình thường.

## 8. Prompt Claude in Chrome (đọc, không đổi, không nộp)

**Prompt A: đọc nguyên văn các cơ chế chưa kiểm (rủi ro 3–6)**
```
Bạn đang ở game The Fresh Connection, vòng chính thức Round 1. CHỈ ĐỌC: không đổi ô nào, không bấm
Save / Deal / Calculate. Mở Inbox và Infocenter (biểu tượng cuốn sách), dùng ô Search.
Chép NGUYÊN VĂN (không tóm tắt) mọi đoạn nói về các chủ đề sau, kèm đường dẫn mục (vd Roles > Purchasing > ...):
1. "Intake time" (tin nhắn Inbox về intake time + mọi mục Infocenter có chữ intake).
2. "Delivery reliability" / "agreed delivery reliability": cam kết cao hơn có làm NCC giao đúng hạn hơn không,
   NCC giao trễ thì sao, giá phụ thuộc thế nào.
3. "Delivery window".
4. "Production plan adherence": cách tính, cái gì làm nó giảm (overtime, flexible labor, breakdown, changeover…).
5. "Obsolete" / "shelf life" / "expired": hàng quá hạn bị hủy rồi có làm thiếu hàng giao khách không,
   có được sản xuất lại không.
6. "Service level" (cách đo: pieces / order lines / orders) và "shortage".
7. "Safety stock" và "production interval" (đơn vị, cách game dùng), "frozen period".
8. "Overtime" / "flexible labor" của dây chuyền (năng suất, chi phí).
Trả về: từng chủ đề → đoạn nguyên văn + đường dẫn mục. Không có thì ghi "không tìm thấy" kèm từ khóa đã thử.
```

Kết quả prompt A dùng để: xác nhận hoặc bác cách model xử lý intake, agreed reliability, window, obsolete → SL, overtime → adherence. Không cần đo thêm bảng CI.

## Phụ lục: độ nhạy 184 ô (official, đổi từng ô một, ΔROI theo điểm %)

Lệnh: `OFFICIAL=1 npx tsx scripts/sensitivity.ts 2`. Cờ: "phạt cách cũ" = SL ra ngoài khoảng bảng CI hoặc đổi điều khoản không có bảng; "ngoài vùng R0" = mức thiếu > 2 × R0.

| Phòng | Ô đổi | ΔROI chính | ΔROI thận trọng | Cờ |
|---|---|---|---|---|
| Ops | Số ca 3 → 1 | -66.56 | -66.56 | ngoài vùng R0; phạt cách cũ |
| Ops | Số ca 3 → 2 | -63.72 | -63.72 | ngoài vùng R0; phạt cách cũ |
| Ops | Số ca 3 → 4 | +22.93 | +16.43 |  |
| Ops | Số ca 3 → 5 | +23.39 | +20.12 |  |
| Ops | PM → Minimal | +15.79 | +9.32 |  |
| Ops | PM → Extensive | +19.36 | +12.07 |  |
| Ops | Training No → Yes | +21.68 | +14.22 |  |
| Ops | SMED No → Yes | +7.85 | +4.16 |  |
| Ops | Increase speed No → Yes | +19.31 | +12.17 |  |
| Ops | Pallet kho NL 1700 → 1190 | +0.54 | +0.54 |  |
| Ops | Pallet kho NL 1700 → 2210 | -1.02 | -1.02 |  |
| Ops | Pallet kho TP 1200 → 900 | -0.35 | -0.35 |  |
| Ops | Pallet kho TP 1200 → 1500 | +0.05 | +0.05 |  |
| Ops | Pallet kho TP 1200 → 1800 | -0.24 | -0.24 |  |
| Ops | FTE kho NL 3 → 2 | +0.15 | +0.15 |  |
| Ops | FTE kho NL 3 → 4 | -0.29 | -0.29 |  |
| Ops | FTE kho TP 5 → 4 | +0.15 | +0.15 |  |
| Ops | FTE kho TP 5 → 6 | -0.21 | -0.21 |  |
| Ops | Intake 5 → 1 ngày | +5.85 | +5.85 |  |
| Ops | Intake 5 → 3 ngày | +3.08 | +3.08 |  |
| Ops | RM inspection Pack → Yes | -0.01 | -0.01 |  |
| Ops | RM inspection PET → Yes | -0.01 | -0.01 |  |
| Ops | RM inspection Orange → Yes | -0.01 | -0.01 |  |
| Ops | RM inspection Mango → Yes | -0.01 | -0.01 |  |
| Ops | RM inspection Vitamin C → Yes | -0.01 | -0.01 |  |
| SC | SS NL Pack 3 → 2 | -0.18 | -0.19 |  |
| SC | SS NL Pack 3 → 4 | +0.01 | +0.01 |  |
| SC | Lot NL Pack 4 → 2 | -0.04 | -0.04 |  |
| SC | Lot NL Pack 4 → 6 | +0.03 | +0.03 |  |
| SC | SS NL PET 3 → 2 | -0.09 | -0.09 |  |
| SC | SS NL PET 3 → 4 | -0.11 | -0.11 |  |
| SC | Lot NL PET 4 → 2 | +0.14 | +0.14 |  |
| SC | Lot NL PET 4 → 6 | -0.25 | -0.25 |  |
| SC | SS NL Orange 3 → 2 | -2.71 | -2.77 |  |
| SC | SS NL Orange 3 → 4 | +6.27 | +6.27 |  |
| SC | Lot NL Orange 4 → 2 | -0.26 | -0.26 |  |
| SC | Lot NL Orange 4 → 6 | +1.60 | +1.60 |  |
| SC | SS NL Mango 3 → 2 | -1.36 | -1.39 |  |
| SC | SS NL Mango 3 → 4 | +7.78 | +7.78 |  |
| SC | Lot NL Mango 4 → 2 | +3.40 | +3.40 |  |
| SC | Lot NL Mango 4 → 6 | +0.29 | +0.29 |  |
| SC | SS NL Vitamin C 3 → 2 | -0.03 | -0.03 |  |
| SC | SS NL Vitamin C 3 → 4 | +0.37 | +0.37 |  |
| SC | Lot NL Vitamin C 4 → 2 | -0.04 | -0.04 |  |
| SC | Lot NL Vitamin C 4 → 6 | +0.13 | +0.13 |  |
| SC | SS TP Orange 1 liter 2 → 1.5 | -13.61 | -15.13 | phạt cách cũ |
| SC | SS TP Orange 1 liter 2 → 3 | +9.13 | +9.13 |  |
| SC | Interval Orange 1 liter 15 → 10 | -0.90 | -1.00 |  |
| SC | Interval Orange 1 liter 15 → 20 | -1.18 | -1.18 |  |
| SC | SS TP Orange/Mango+C 1L 2 → 1.5 | -2.85 | -3.29 |  |
| SC | SS TP Orange/Mango+C 1L 2 → 3 | +1.87 | +1.87 |  |
| SC | Interval Orange/Mango+C 1L 15 → 10 | -1.48 | -1.48 |  |
| SC | Interval Orange/Mango+C 1L 15 → 20 | +0.54 | +0.41 |  |
| SC | SS TP Orange/Mango 1 liter 2 → 1.5 | -0.77 | -0.88 |  |
| SC | SS TP Orange/Mango 1 liter 2 → 3 | +0.52 | +0.52 |  |
| SC | Interval Orange/Mango 1 liter 15 → 10 | -2.31 | -2.31 |  |
| SC | Interval Orange/Mango 1 liter 15 → 20 | +1.10 | +0.64 |  |
| SC | SS TP Orange PET 2 → 1.5 | -3.84 | -4.39 |  |
| SC | SS TP Orange PET 2 → 3 | -0.03 | -0.03 |  |
| SC | Interval Orange PET 15 → 10 | -0.74 | -0.74 |  |
| SC | Interval Orange PET 15 → 20 | -0.41 | -0.43 |  |
| SC | SS TP Orange/C-power PET 2 → 1.5 | -0.88 | -0.94 |  |
| SC | SS TP Orange/C-power PET 2 → 3 | +0.54 | +0.54 |  |
| SC | Interval Orange/C-power PET 15 → 10 | -2.21 | -2.21 |  |
| SC | Interval Orange/C-power PET 15 → 20 | +1.10 | +0.58 |  |
| SC | SS TP Orange/Mango PET 2 → 1.5 | -1.76 | -1.92 |  |
| SC | SS TP Orange/Mango PET 2 → 3 | +0.90 | +0.90 |  |
| SC | Interval Orange/Mango PET 15 → 10 | -1.98 | -1.98 |  |
| SC | Interval Orange/Mango PET 15 → 20 | +0.94 | +0.53 |  |
| SC | SS TP cả 6 SKU −0,5 tuần | -25.16 | -28.77 | phạt cách cũ |
| SC | SS TP cả 6 SKU +1 tuần | +12.15 | +12.15 |  |
| SC | Interval cả 6 SKU −5 ngày | -10.86 | -10.86 | phạt cách cũ |
| SC | Frozen 3 → 1 tuần | +0.00 | +0.00 |  |
| SC | Frozen 3 → 5 tuần | +0.00 | +0.00 |  |
| Purchasing | NCC Pack: Tight → Boxed In | -0.08 | -0.08 |  |
| Purchasing | NCC Pack: Tight → Merk Pak | -48.18 | -48.18 | ngoài vùng R0; phạt cách cũ |
| Purchasing | NCC Pack: Tight → AA Packs | -0.05 | -0.05 |  |
| Purchasing | NCC Pack: Tight → Rapid Pack | -48.15 | -48.15 | ngoài vùng R0; phạt cách cũ |
| Purchasing | Pack quality High → Middle | -16.12 | -16.12 | phạt cách cũ |
| Purchasing | Pack quality High → Poor | -48.11 | -48.11 | ngoài vùng R0; phạt cách cũ |
| Purchasing | Pack window 2 days → 4 hours | -0.01 | -0.01 |  |
| Purchasing | Pack window 2 days → 1 day | -0.00 | -0.00 |  |
| Purchasing | Pack window 2 days → 1 week | -0.01 | -0.02 |  |
| Purchasing | Pack trade unit Pallet → FTL | +0.05 | +0.05 |  |
| Purchasing | Pack payment term 4 → 1 tuần | +0.07 | +0.07 |  |
| Purchasing | Pack payment term 4 → 8 tuần | -0.11 | -0.11 |  |
| Purchasing | Pack agreed reliability 92 → 87% | -0.02 | -0.03 |  |
| Purchasing | Pack agreed reliability 92 → 95% | -0.02 | -0.02 |  |
| Purchasing | NCC PET: L'astique → Pété | -6.18 | -6.18 |  |
| Purchasing | NCC PET: L'astique → Transparant | -5.60 | -5.60 |  |
| Purchasing | PET quality High → Middle | -5.95 | -5.95 |  |
| Purchasing | PET quality High → Poor | -15.24 | -15.24 | phạt cách cũ |
| Purchasing | PET window 1 day → 4 hours | -0.01 | -0.01 |  |
| Purchasing | PET window 1 day → 2 days | +0.01 | +0.01 |  |
| Purchasing | PET window 1 day → 1 week | +0.01 | +0.01 |  |
| Purchasing | PET trade unit Pallet → Pallet layer | -0.02 | -0.02 |  |
| Purchasing | PET trade unit Pallet → FTL | +0.71 | +0.71 |  |
| Purchasing | PET payment term 4 → 1 tuần | +0.18 | +0.18 |  |
| Purchasing | PET payment term 4 → 8 tuần | -0.27 | -0.27 |  |
| Purchasing | PET agreed reliability 94 → 89% | -0.33 | -0.33 |  |
| Purchasing | PET agreed reliability 94 → 97% | -0.03 | -0.03 |  |
| Purchasing | NCC Orange: Laranja Grande → Squeeze | +0.88 | +0.88 |  |
| Purchasing | Orange quality High → Middle | +0.26 | +0.26 |  |
| Purchasing | Orange quality High → Poor | +0.52 | +0.52 |  |
| Purchasing | Orange window 1 day → 4 hours | +0.20 | +0.20 |  |
| Purchasing | Orange window 1 day → 2 days | +0.02 | +0.02 |  |
| Purchasing | Orange window 1 day → 1 week | -0.25 | -0.26 |  |
| Purchasing | Orange trade unit IBC → Drum | -6.93 | -6.93 |  |
| Purchasing | Orange trade unit IBC → Tank | +0.52 | +0.52 |  |
| Purchasing | Orange payment term 4 → 1 tuần | +0.34 | +0.34 |  |
| Purchasing | Orange payment term 4 → 8 tuần | -0.52 | -0.52 |  |
| Purchasing | Orange agreed reliability 98 → 93% | -4.52 | -4.63 |  |
| Purchasing | NCC Mango: Bio Mango → Sabrosa Fresca | +7.54 | +7.54 |  |
| Purchasing | NCC Mango: Bio Mango → Mr. Mango | +0.02 | +0.02 |  |
| Purchasing | NCC Mango: Bio Mango → Home Grown | +6.58 | +6.58 |  |
| Purchasing | NCC Mango: Bio Mango → Fruta del Sol | +7.52 | +7.52 |  |
| Purchasing | NCC Mango: Bio Mango → Domanga | -1.64 | -1.68 |  |
| Purchasing | Mango quality Poor → High | -0.12 | -0.12 |  |
| Purchasing | Mango quality Poor → Middle | -0.06 | -0.06 |  |
| Purchasing | Mango window 1 week → 4 hours | +4.97 | +4.97 |  |
| Purchasing | Mango window 1 week → 1 day | +4.89 | +4.89 |  |
| Purchasing | Mango window 1 week → 2 days | +4.44 | +4.44 |  |
| Purchasing | Mango trade unit IBC → Drum | -0.57 | -0.57 |  |
| Purchasing | Mango trade unit IBC → Tank | +0.27 | +0.27 |  |
| Purchasing | Mango payment term 4 → 1 tuần | +0.06 | +0.06 |  |
| Purchasing | Mango payment term 4 → 8 tuần | -0.09 | -0.09 |  |
| Purchasing | Mango agreed reliability 96 → 91% | -3.44 | -3.53 |  |
| Purchasing | Mango agreed reliability 96 → 99% | +5.84 | +5.84 |  |
| Purchasing | NCC Vitamin C: Dose → L'asco | +0.39 | +0.39 |  |
| Purchasing | NCC Vitamin C: Dose → C Plus Plus | +0.71 | +0.71 |  |
| Purchasing | NCC Vitamin C: Dose → Pop C | -0.01 | -0.04 |  |
| Purchasing | NCC Vitamin C: Dose → Novarcis | +0.83 | +0.83 |  |
| Purchasing | NCC Vitamin C: Dose → Caro | +0.41 | +0.41 |  |
| Purchasing | Vitamin C quality Middle → High | -0.03 | -0.03 |  |
| Purchasing | Vitamin C quality Middle → Poor | +0.03 | +0.03 |  |
| Purchasing | Vitamin C window 4 hours → 1 day | +0.00 | +0.00 |  |
| Purchasing | Vitamin C window 4 hours → 2 days | +0.00 | +0.00 |  |
| Purchasing | Vitamin C window 4 hours → 1 week | +0.00 | +0.00 |  |
| Purchasing | Vitamin C trade unit Drum → IBC | +0.12 | +0.12 |  |
| Purchasing | Vitamin C trade unit Drum → Tank | +0.57 | +0.57 |  |
| Purchasing | Vitamin C payment term 6 → 1 tuần | +0.08 | +0.08 |  |
| Purchasing | Vitamin C payment term 6 → 8 tuần | -0.04 | -0.04 |  |
| Purchasing | Vitamin C agreed reliability 98 → 93% | +0.01 | +0.01 |  |
| Sales | Super SL hứa 90 → 85% | +0.58 | +0.58 |  |
| Sales | Super SL hứa 90 → 88% | +1.30 | +1.30 |  |
| Sales | Super SL hứa 90 → 92% | -1.02 | -1.02 |  |
| Sales | Super SL hứa 90 → 95% | -2.03 | -2.03 |  |
| Sales | Super shelf life 75 → 65% | -1.38 | -1.38 | phạt cách cũ |
| Sales | Super shelf life 75 → 85% | -22.81 | -22.81 | phạt cách cũ |
| Sales | Super payment term 5 → 1 tuần | -0.60 | -0.60 | phạt cách cũ |
| Sales | Super payment term 5 → 8 tuần | +0.36 | +0.36 | phạt cách cũ |
| Sales | Super trade unit Box → Pallet layer | +0.14 | +0.14 | phạt cách cũ |
| Sales | Super trade unit Box → Pallet | +0.15 | +0.15 | phạt cách cũ |
| Sales | Super deadline 17.00 → 12.00 | -0.15 | -0.15 | phạt cách cũ |
| Sales | Super deadline 17.00 → 14.00 | -0.08 | -0.08 | phạt cách cũ |
| Sales | Super deadline 17.00 → 20.00 | +0.08 | +0.08 | phạt cách cũ |
| Sales | Convi SL hứa 90 → 85% | -1.21 | -1.21 |  |
| Sales | Convi SL hứa 90 → 88% | +0.90 | +0.90 |  |
| Sales | Convi SL hứa 90 → 92% | -1.39 | -1.39 |  |
| Sales | Convi SL hứa 90 → 95% | -2.67 | -2.67 |  |
| Sales | Convi shelf life 75 → 65% | -0.59 | -0.59 | phạt cách cũ |
| Sales | Convi shelf life 75 → 85% | -6.11 | -6.11 |  |
| Sales | Convi payment term 4 → 1 tuần | -0.46 | -0.46 | phạt cách cũ |
| Sales | Convi payment term 4 → 8 tuần | +0.54 | +0.54 | phạt cách cũ |
| Sales | Convi trade unit Pallet layer → Box | -0.15 | -0.15 | phạt cách cũ |
| Sales | Convi trade unit Pallet layer → Pallet | +0.02 | +0.02 | phạt cách cũ |
| Sales | Convi deadline 12.00 → 14.00 | +0.06 | +0.06 | phạt cách cũ |
| Sales | Convi deadline 12.00 → 17.00 | +0.12 | +0.12 | phạt cách cũ |
| Sales | Convi deadline 12.00 → 20.00 | +0.18 | +0.18 | phạt cách cũ |
| Sales | SAVE SL hứa 90 → 85% | +4.10 | +4.10 |  |
| Sales | SAVE SL hứa 90 → 88% | +2.38 | +2.38 |  |
| Sales | SAVE SL hứa 90 → 92% | -1.73 | -1.73 |  |
| Sales | SAVE SL hứa 90 → 95% | -3.14 | -3.14 |  |
| Sales | SAVE shelf life 75 → 65% | -1.08 | -1.08 | phạt cách cũ |
| Sales | SAVE shelf life 75 → 85% | -23.89 | -23.89 | phạt cách cũ |
| Sales | SAVE payment term 2 → 1 tuần | -0.38 | -0.38 | phạt cách cũ |
| Sales | SAVE payment term 2 → 8 tuần | +1.89 | +1.89 | phạt cách cũ |
| Sales | SAVE trade unit Pallet → Box | -0.15 | -0.15 | phạt cách cũ |
| Sales | SAVE trade unit Pallet → Pallet layer | -0.02 | -0.02 | phạt cách cũ |
| Sales | SAVE deadline 20.00 → 12.00 | -0.32 | -0.32 | phạt cách cũ |
| Sales | SAVE deadline 20.00 → 14.00 | -0.21 | -0.21 | phạt cách cũ |
| Sales | SAVE deadline 20.00 → 17.00 | -0.11 | -0.11 | phạt cách cũ |
| Sales | Shortage rule → Customer priority | +0.00 | +0.00 |  |
| Sales | Shortage rule → First come, first served | +0.00 | +0.00 |  |


---

## 9. Cập nhật sau Prompt A (Info Center + 23 thư Inbox official, đội đọc bằng Claude in Chrome, 03/12)

Claude in Chrome không chép nguyên văn được (giới hạn trích dẫn) nên tóm tắt kèm đường dẫn mục. Đối chiếu với model:

| Rủi ro | Info Center / Inbox nói | Kết luận | Đã làm |
|---|---|---|---|
| #4 Nâng agreed reliability | Roles > Purchasing > Negotiating "Agreed delivery reliability"; Inbox "Explanation on negotiations"; Entities > Suppliers: NCC có giữ cam kết hay không **do free capacity và certification**, cam kết chỉ là lời hứa, không có gì đảm bảo. Không câu nào nói cam kết cao làm NCC giao tốt hơn. Bản Info Center năm trước trong tài liệu mentor ghi giống hệt. | Model sai hướng lạc quan | **Sửa:** `COEFFS.reliabilityRaiseFactor` = 0 (nâng cam kết chỉ tăng giá). Hạ cam kết giữ × 2 (đã kiểm trial). Mango 96 → 99%: +5,84 → −0,02 điểm. |
| #3 Hàng hủy và SL | Inbox "Shelf life explanation": TFC chỉ được giữ tối đa 5 tuần (20 tuần × 25%), quá hạn hủy hết, **safety stock quá cao chỉ gây tốn chi phí, không nâng service level**. Calculation model > Shelf life: giao hàng gần hết hạn trước. | Model lạc quan khi tăng SS TP | **Sửa:** phần SS làm tuổi tồn (SS + chu kỳ) vượt tuổi cho phép không còn chống thiếu hàng (`supplyChain.ts` `productRisk`). R0 official đúng bằng hạn (5/5) → baseline không đổi. SS TP +1 tuần (6 SKU): +12,15 → **−11,37 điểm**. Chưa mô hình: hàng hủy làm thiếu hàng thêm (Info Center không nói rõ). |
| #6 Intake time | Inbox "Intake time" + Roles > Operations > RM warehouse: số ngày để cất pallet; tăng intake → đỉnh nhân công giảm, ít thời vụ hơn **nhưng NL sẵn sàng cho sản xuất chậm hơn**; tank không áp dụng. | **Cấu trúc model đúng** (cộng vào lead time + dàn đỉnh giờ nhận). Độ lớn còn ước lượng. | Không đổi. |
| #5 Delivery window | Roles > Purchasing > Negotiating "Delivery window": window 1 tuần → NCC được giao sớm hoặc trễ trong khoảng đó; 4 giờ → chính xác; window hẹp giá cao hơn. | **Cấu trúc đúng** (window → σ ngày giao). Hệ số 1 còn ước lượng. | Không đổi. |
| #1 OT → adherence | Reports > Bottling "Production plan adherence": bị ảnh hưởng bởi **overtime** (làm rối kế hoạch) và component availability. Roles > Operations > Bottling lines "Overtime": lao động linh hoạt kém hiệu quả hơn, thiếu công suất lao động làm giảm adherence. | **Xác nhận** cách model tính OT vào gián đoạn adherence (rủi ro #1 giảm một phần; độ dốc adherence → SL vẫn ngoại suy). | Không đổi. |
| #9 Thưởng | Roles > Sales > Negotiating "Service level": vượt cam kết có thể được thưởng nhỏ, thưởng thường thấp hơn so với đàm phán sẵn từ đầu; Inbox: "false modesty is not rewarded". | **Xác nhận** thưởng < lợi CI khi hứa cao (½ phù hợp). | Không đổi. |
| Khác | Safety stock tính theo tuần dự báo nhu cầu; production interval theo ngày làm việc (5 ngày/tuần); frozen period khóa lịch sản xuất; overtime xảy ra cả khi còn công suất rảnh (do dao động) | Khớp model | — |

**Không thấy trong Info Center:** công thức plan adherence chi tiết, mức phạt khi NCC giao trễ, năng suất (%) của lao động linh hoạt, sản xuất bù hàng hủy.

**Top 10 sau cập nhật:** #3, #4 đã sửa. #5, #6 xác nhận cấu trúc, độ lớn còn ước lượng. #1 giảm một phần. Còn lớn nhất: #1–2 (độ dốc SL theo năng lực và khuếch đại SL khách ở official), #7 (độ dốc theo availability NL, R² 0,37), #8 (reliability NCC mới phải đoán).
