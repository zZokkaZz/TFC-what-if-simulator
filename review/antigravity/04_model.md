# Phản biện Model & Đối chiếu Excel đội — Round 1 Chính thức (`04_model.md`)

> Quy ước nguồn: `[game]` = số trực tiếp từ Excel/Info Center trong `data/official/` hoặc `data/` trial; `[model]` = chạy `src/` / `scripts/` / script kiểm định trong `review/antigravity/`; `[excel-team]` = `notes/team_excel/TFC_Model_R0_-_R1.xlsx`; `[suy luận]` = suy ra từ kiểm chứng định lượng / đại số.

---

## 1. Kiến trúc model & Chuỗi truyền dẫn (`src/model/`)

Đã đọc đủ 11 file lõi (`simulate.ts`, `ops.ts`, `supplyChain.ts`, `sales.ts`, `purchasing.ts`, `finance.ts`, `anchor.ts`, `calibration.ts`, `assumptions.ts`, `rules.ts`, `ciLookup.ts`). Model là hàm thuần `simulate(inputs, data, est?)` neo tương đối về R0 (không đổi quyết định → khớp sheet R0).

### 1.1 Chuỗi Decision → Service Level → Penalty/Bonus → ROI

```text
[Purchasing decisions + terms]
  └─ activeSupplier() (purchasing.ts:99): chọn NCC, transport mode, leadTimeDays,
     contractIndex (ciGame > ciLookup purCiFromTable > listed), reliability (NCC R0: +shift×relCutFactor; mới: listed - median gap 2,7đ), rejection (ĐÓNG BĂNG R0!)
        │
[Supply Chain & Ops inputs]
  └─ opsCore() (ops.ts:68):
     ├─ production[6 SKU]: prodUnits = demand × cal.prodFactor × prodMult[vòng 2: 1 + Δobsolete]
     ├─ batches/tuần = 5/P → batchLiters → mixer lots (Fruitmix 8k–12kL) & excessLiters
     ├─ Dây chuyền: run + changeover + breakdown(qNow/qR0, tolRel, PM, training) + maintenance(PM)
     │    └─ Normal(needHours, cal.loadCv × needHours) vs shiftHours[C] → unused, overtime, outsourced
     ├─ componentFlows() → orderUnits = max(lot×purchased + orderOffsetWeeks×usage, tradeUnit), ceil nếu đổi TU
     ├─ componentRisk() → sigmaLT(reliability, min(LT, cycle), window) + sigmaWeek → shortRate → hybrid anchor → componentAvailability[5] → SKU p.availability
     └─ capacityAdherence = 1 − cal.adherenceK × (bd + co + w_pm·maint + w_ot·(ot+out))/(C+ot)
          └─ p.adherence = capacityAdherence × p.availability  →  planAdherence
        │
[Vòng SC] simulateSupplyChain() (supplyChain.ts:279) & vòng lặp 2 (simulate.ts:55-60):
  ├─ productRisk(): sigmaProtection = sigmaWeek×sqrt(P/5 + frozenR0); effSsWeeks = min(SS, allowedAge - P/5)
  ├─ slEst (chính, B=0,5) & slCons (thận trọng, C=0,25):
  │    sl0 = slPiecesR0 − ΔshortRate + slSlope × 0,65 × capB × Δavail
  │    slEst = 1 − (1 − sl0) × exp(−(capacitySlopeB / shortageR0) × dCap)
  ├─ slOrderLines = 1 − (1 − slOlR0) × (1 − slEst)/(1 − slPiecesR0)
  ├─ obsEst = obsoleteR0 × (overAgeShare(new)/overAgeShare(R0)) × (p.adherence/pb.adherence)
  │    └─ nếu Δobsolete ≠ 0 → chạy lại simulateOps với prodMult = max(0,5, 1 + Δobsolete)
  └─ anchorOps() (ops.tsRaw → ops, anchor.ts:34): neo ratio/cận dưới overflow/cộng adherence
        │
[M3 Sales] simulateSales() (sales.ts:300):
  ├─ contractIndex (ciGame > ciLookup salesCiFromTable > R0×(1+ΣCI_COEF)) → contracted = contractedR0 × promo × CI/CI_R0
  ├─ shortP, shortL = trung bình gia quyền nhu cầu của (1 − SL SKU) (shortagePriorityShare=0)
  ├─ slMeasured[khách] = 1 − (1 − slR0) × (shortL / shortL0)^customerShortageExp(1,4)
  ├─ tableRuleRate():
  │    ├─ slMeasured < promised: rate = (2 × (CI_prom − CI_bảng(slMeas)) × anchor_R0) / ci  → Penalty
  │    └─ slMeasured ≥ promised: rate = −(0,5 × (CI_bảng(slMeas) − CI_prom)) / ci         → Bonus
  └─ realizedRevenue = Σ (contracted + penalty/bonus); arDelta = Σ Δ(contracted/26 × PT)
        │
[M4 Finance] simulateFinance() (finance.ts:64) → OP / Investment = ROI (thận trọng chỉ giảm Revenue theo slCons)
```

### 1.2 Chuỗi Chi phí & Đầu tư (`ops.ts` + `purchasing.ts` + `supplyChain.ts` + `finance.ts`)

1. **Giá vốn mua NL (`purchasing.ts:190`)**:
   - `goodsValue = (pvR0 − transR0) × (purchased/purchased_base) × (basePrice·CI / base_basePrice·base_CI)`
   - `transportCost`: NCC R0 neo tỷ lệ `transR0 × (transMod / transMod_base)`; NCC mới dùng thẳng `transportModel(s,f) × qtyAdj` (**thiếu +10,5% admin**, xem mục 2).
   - `payables = PV/26 × (PT − [When ordering ? LT/5 : 0])`; `paymentTermsDelta = −(AP − AP_base)`.
2. **Chi phí sản xuất (`ops.ts:420-428` → `anchor.ts:103-119`)**:
   - Theo luật × 0,5 round: `lineFixed`, `linePerm` (`crew × shifts × 20k`), `mixerFixed`, `smed` (`10k`), `speed` (`15k`). (Lưu ý: `smed/speed/training` bị `finance.ts:125-131` đưa xuống nhóm **Indirect** sau `Distribution costs` đúng chuẩn P&L R1).
   - Hiệu chỉnh/neo: `lineFlex` (`ot × 26 × crew × 42 × 1,300`), `lineOutsource` (Official neo `€66.950`), `mixerVar` (`(mix+clean) × 26 × rate`).
   - Theo giả định: `training` (`400 × crew × shifts`).
3. **Chi phí kho, tồn & gián tiếp (`ops.ts:258-438`, `anchor.ts:39-69`, `finance.ts:85-120`)**:
   - `fgTheory` & `rmTheory` → `stockDaily` replay 130 ngày R0 (`mức TB mới + dao động R0 × s`, với `s_RM = lotRatio^0,5`, `s_FG = batchRatio`) → `overflow` (neo R0 + sàn vật lý `130 × 3 × max(0, avg − cap)` tại `anchor.ts:52`).
   - `rmHours` & `fgHours` qua `hoursDaily()` → `flexCost` (neo R0 tại `anchor.ts:40`).
   - `repriceStock()` (`supplyChain.ts:443`) định giá lại `Stock` (NL theo `pricePaid`, TP theo `unitCost + ΣBOM·Δprice`), kéo theo `Interest on components/products`, `startupLossEur`.
   - `Costs of scrap = R0 × (obsVal/obsValR0)^0,7`. `Inbound orders/lines = R0 × (deliveries/base)`. `Interest = R0 × (ptNew / ptR0)` (= 7,5% × `Payment terms`). `Distribution = R0 × (pickingPallets/base)`.
   - **Giữ nguyên R0 (`LINE_BASIS: r0`)**: `Energy`, `Water`, `Other`, `Contracted suppliers` (luôn 5 NCC, không tính phí hủy HĐ), `Outbound orders/lines`, `Fixed`.

---

## 2. Danh sách lỗi & giới hạn mô hình

*(Kịch bản tái hiện toàn bộ nằm trong [`review/antigravity/repro_bugs.ts`](file:///G:/code/TFC-check/review/antigravity/repro_bugs.ts), kết quả chạy trong [`review/antigravity/repro_bugs_out.txt`](file:///G:/code/TFC-check/review/antigravity/repro_bugs_out.txt).)*

### 2.1 Lỗi code chắc chắn (`Bug code`)

| # | Vị trí (`file:dòng`) | Mô tả lỗi & Tác động | Số kỳ vọng vs Số model `[model]` | Lệnh tái hiện | Mức độ / ROI |
|---|---|---|---|---|---|
| **B1** | `src/model/simulate.ts:17-46`, `ops.ts:354`, `calibration.ts:117` | **Nhiễm cache `WeakMap` khi đổi `COEFFS`**: `calCache`, `baseOpsCache`, `basePurCache`, `baseCache` chỉ lấy `Round0Data` (và `est`) làm key, bỏ qua singleton `COEFFS`. Đổi `COEFFS.overtimeDisruptionWeight` (vốn dùng trong `calibration.ts:117` để tính `adherenceK`) trên cùng object `data` khiến model vẫn dùng `adherenceK` cũ từ cache (đó là lý do `scripts/robustness.ts:26` phải `structuredClone(D0)` mỗi biến thể). | Đổi `overtimeDisruptionWeight = 0` trên R1 CHỐT: dùng `structuredClone(data)` = **17,56%**; dùng cùng object `data` = **18,47%** (**lệch +0,90 điểm ROI**). | `$env:OFFICIAL='1'; npx tsx review/antigravity/repro_bugs.ts` (Mục BUG 9) | **Cao (+0,90 đ ROI nếu script không clone `data`)** |
| **B2** | `src/model/ops.ts:302-309, 385-390` | **`hoursDaily()` bóp nhỏ dao động toàn kho khi giảm batch TP (`#7`)**: Hệ số co giãn biên độ `a = Σ(now × shape) / baseSum` lấy `shape = fgBatchPallets/base` (`0,2842`) cho phần `inbound`, cộng `overflowMoves` giảm `23,25 → 1,09 h/tuần`, làm `a = 0,5683` áp lên **toàn bộ dao động ngày `(v - m0)` gồm cả `picking` (`52,81 h/tuần`, không đổi)**. Hậu quả nghịch lý: giảm `fgFte 5 → 3` (giờ cố định `200 → 120`, `daysAboveFixed 18 → 35 ngày`) nhưng `Outbound flex` lại **giảm** từ `€37.026` (R0) xuống **`€33.498`**. | Với `fgFte=3` trên R1: model `a=0,5683` cho `rawExcess130 = 468,4h`, `ancFlex = €33.498`. Nếu không bóp biên độ picking (`a=1,0`): `rawExcess130 = 830,2h`, **`ancFlex = €59.369`** (chênh `+€25.871`). | `repro_bugs.ts` Mục BUG 3; `audit_bugs_out.txt` Mục 2 | **Trung bình–Cao (−0,71 đ ROI)** |
| **B3** | `src/model/sales.ts:362, 372-373` | **Lỗi dấu `-0` và bước nhảy thưởng tại `sl = promised`**: (1) `sales.ts:296` tính `-(b * g)/ci`. Khi thử `salesBonusCiShare = 0`, `tr.rate = -0`, phép kiểm tra `tr.rate < 0` trả về `false` → nhảy về nhánh `else` dòng 373 tặng thưởng phẳng **`+0,675%`** (`+€25.183`) thay vì `0`; (2) Nếu `slMeasured === promised` (`g = 0`), thưởng nhảy vọt từ gần 0 lên `+0,675%` rồi tụt ngay về gần 0 khi vượt +0,01 điểm! | `salesBonusCiShare = 0` trên R1 CHỐT: kỳ vọng **`€0` thưởng / ROI 15,00%**, model ra **`+€25.183` / ROI 15,69%**. Bậc nhảy tại SAVE `95,75%`: vượt `+0,01đ = +€125`, khớp đúng `= +€15.084`, thiếu `-0,01đ = -€389`. | `repro_bugs.ts` Mục BUG 2 | **Thấp trên R1 (+0,69 đ khi tắt bonus)** |
| **B4** | `src/model/sales.ts:396` | **`attainedCi` nhân sai theo tỷ số `revenue / revenueR0` (trộn cả sản lượng)**: Công thức đúng theo `R1_Sales_luat` là `contractIndex × (revenue / contracted)` (`Super R0: 0,9442×593.113/751.932 = 0,7448`). Model viết `r.attainedContractIndex * (revenue / revenueR0)`, khiến mọi biến động sản lượng (`promotionalPressure`) nhân thẳng vào `attainedCi` hiển thị. | Kịch bản `Promo=Heavy` trên R0 (nhu cầu SAVE +6,6%): `trueFormula = 0,3809`, **`attainedCiModel = 0,4058`** (vọt +6,5% giả). Không đổi `OP/ROI` trực tiếp nhưng báo sai KPI/CI khách nếu bật Promotion. | `repro_bugs.ts` Mục BUG 1 | **Thấp (chỉ sai chỉ số hiển thị khi đổi Promotion)** |
| **B5** | `src/model/supplyChain.ts:160` | **Lệch đơn vị ngày/tuần (`/7` vs `/5`) trong cùng `componentRisk`**: `leadTimeWeeks = s.leadTimeDays / 7 + inputs.ops.intakeDays / 5`. Trong khi `purchasing.ts:49` chia chính `s.leadTimeDays` cho `5` (khớp DPO game) và FAQ chính thức (`R1_Pur_luat` R271) khẳng định **1 tuần = 5 ngày làm việc**. Làm thấp giả `leadTimeWeeks` từ `0,29` tuần (Pack/PET) tới **`1,71` tuần** (Mango/Vitamin C: `4,89w` vs đúng `6,60w`). | Pack/PET `5d`: `1,31w` vs `1,60w`; Orange `25d`: `4,17w` vs `5,60w`; Mango/VitC `30d`: `4,89w` vs `6,60w` (khiến rủi ro hết hàng của NL nguồn xa/SS mỏng bị đánh giá thấp hơn thực). | `repro_bugs.ts` Mục BUG 5 | **Thấp trên R1 CHỐT (vì `min(LT, cycle)` chặn bởi `cycle ≤ 3w`), cao nếu dùng lot dài** |
| **B6** | `src/model/ops.ts:192` | **Giờ hủy hàng kho TP (`fgMeanHours.scrap`) giữ chết `obsolete` R0**: Dù `simulate.ts:55-60` đã chạy lại `simulateOps` vòng 2 với `prodMult` khi obsolete thay đổi, dòng `ops.ts:192` vẫn đọc `obsoleteBySku(data)` cố định của R0 thay vì `obsEst` mới (`trueObsDropRatio = 0,554`), làm giảm ít giờ công kho TP hơn thực (~`4,68h` vs ~`2,60h`). | Trên R1: obsolete TB giảm còn 0,554× R0, nhưng `fgMeanHours.scrap` chỉ giảm theo `prodUnits` (`4,90 → 4,68 h/tuần`), lệch ~`2 h/tuần` giờ kho TP. | `repro_bugs.ts` Mục BUG 6 | **Rất nhỏ (~€1–2k)** |
| **B7** | `calibration.ts:117` vs `ops.ts:148`; `anchor.ts:77,85`; `ops.ts:321,344` | **Trộn số thô (`raw`) và số neo (`sheet`)**: (a) `adherenceK = 0,6793` hiệu chỉnh trên số **sheet** (`co=7,3, out=4,7`), nhưng `ops.ts:148` dùng trên **raw** (`co=6,0, out=3,39`); (b) `anchor.ts:85` gắn cờ `bottleneck` bằng `L.outsourced` **raw** (`0,421 > 0,05` bật `true` ở R1 4 ca); (c) `ops.ts:321,344` tính `costOptimalCapacity` (`700` RM) & `recommendedCapacity` (`1.370`) trên **raw overflow** (`€24.888`, gấp **5,16×** sheet `€4.826`!) trước khi `anchorOps` chạy; (d) `ops.ts:423` tính `lineOutsource` thiếu hệ số `1,300` (`cal.flexProductivity`), trên Official được `anchor.ts:110` cứu bằng neo `€66.950` (`420 → 547,87 €/giờ`, đúng `2×273`), nhưng trên Trial (`R0=0`) sẽ tính thiếu 1,3×; (e) `anchor.ts:77` cộng `run+co+bd+maint` mà không bảo toàn cân bằng giờ (`run+co+bd+maint+unused-ot-out = 144,4h ≠ 144h` trên R1). | Raw R0 `rmOverflow = €24.888` vs `sheet €4.826`; `lineOutsource` raw = `€420/h` vs đúng game `€547,87/h`; `costOptimalCap = 700` vs R1 `750`. | `repro_bugs.ts` Mục BUG 6 & BUG 7 | **Thấp trên Official R1; bóp méo gợi ý công suất kho NL** |

### 2.2 Thiếu luật / Giới hạn ngoại suy / Giả định nghi ngờ (`Thiếu luật & Ngoại suy`)

| # | Vị trí (`file:dòng`) | Mô tả | Bằng chứng & Số đối chiếu | Mức độ / ROI |
|---|---|---|---|---|
| **M1** | `purchasing.ts:157-180, 207` | **Thiếu phụ phí hành chính `+10,5%` cho 3 NCC mới**: Info Center (`R1_Pur_luat` R57) ghi nguyên văn: transport gồm *"shipments, FTLs or pallets and an administrative cost of 10.5%"*. Đối chiếu R0: `sheet/model` của `Orange = 1,1024`, `Mango = 1,1113`, `VitC = 1,0882` (khớp ~1,105). Vì `purchasing.ts:207` chỉ neo R0 cho NCC cũ, còn 3 NCC mới (`Transparant`, `Squeeze`, `C Plus Plus`, tổng vận chuyển mô hình **`€204.002`** `[model]`) không nhân `1,105` → **thiếu ~`€21.420`** chi phí. | Bù +10,5% vào 3 NCC mới: `OP €673.634 → €652.214`, **ROI `18,52% → 17,93%` (`−0,59 đ`)** `[model]`. | **Trung bình (−0,59 đ ROI)** |
| **M2** | `ops.ts:272, 399-411` & `rules.ts:25` | **`Tank yard` tính phí 100% tank-day, bỏ qua `capacity = 4` bồn của R0**: `R0.ops.results.tankYard.capacity = 4`, `usage = 0`, P&L R0 = `0` `[game]`. Nếu chọn `Squeeze Tank`, model ra `avgTanks = 7,37`, `peakTanks = 12` (`958` tank-days) và tính trọn **`€28.588`**, khiến `Squeeze Tank` bị tụt ROI **`18,37%`** (thua `IBC` `18,52%`) dù Purchase Orange giảm `€623.069 → €607.834` và tồn kho NL giảm `604 → 414` pallet `[model]`. Lưu ý Info Center có hai đoạn hơi mâu thuẫn (`tocid=26` ghi bơm thẳng ra PulpStore; `tocid=30` ghi overflow chỉ khi usage > capacity `4`). Nếu 4 bồn nội bộ miễn phí, phần vượt chỉ ≥~`438` tank-days (tiết kiệm ~€13k–15k). | `Squeeze Tank`: `€28.588` toàn bộ → ROI `18,37%`; nếu trừ 4 bồn nội bộ miễn phí (giảm ~€13k): **ROI ~`18,7%`** (vượt `IBC`). | **Nghi ngờ (ảnh hưởng lựa chọn IBC vs Tank)** |
| **M3** | `purchasing.ts:138-140`, `ops.ts:25-36` | **`Rejection` NL đóng băng ở R0; chất lượng NL lỏng không có chi phí khi hạ xuống `Poor` ("lợi miễn phí")**: Đổi `Mango` sang `High` không giảm mức reject R0 `8,9%`; ngược lại hạ `Orange High → Poor` giảm giá mua mà `breakdown`, `rejection`, `rejects TP` không đổi! | Quét quanh R1: `Orange High → Poor` cho **`+0,66 đ` ROI (`19,18%`)**, `VitC Middle → Poor` cho **`+0,04 đ`** (`18,56%`) hoàn toàn không có rủi ro trong model `[model]`. | **Cao nếu đội chạy theo tối ưu chất lượng xuống Poor** |
| **M4** | `ops.ts:194, 280` | **Tồn TP nhân thẳng theo `p.adherence` thô (`0,753 → 0,912`, +21,2%)**: Làm `Stock` và `Interest on products` tăng ~21% khi tăng ca/giảm hỏng (ví dụ `Số ca 3 → 5` làm `Stock 547k → 589k`). | Phù hợp định hướng trial R1 (`ROUND1_BACKTEST 5.1`), nhưng nếu R1 thật tồn không tăng theo `adherence`, tồn TP trên Web đang cao hơn Excel (`€250.534` vs `€226.224`). | **Thấp (~0,2 đ ROI)** |
| **M5** | `supplyChain.ts:186`, `sales.ts:356,420` | **Ô quyết định chưa mô hình (`ΔROI = 0,00%`)**: `Frozen period` (`1..6` tuần), `Order deadline` (`12h..20h` vào giờ kho TP), `Shortage rule` (`shortagePriorityShare = 0`), và `Intake time` chỉ cộng tuyến tính `LT` (`sensitivity_out.txt`: R0 `Intake 5 → 1` tự nhiên vọt **`+5,85 đ` ROI**, dù ở R1 CHỐT là `-0,16 đ`). | Không có độ lớn từ R0; đội cần tự kiểm tra rủi ro nếu đẩy các ô này tới biên. | **Trung bình (che mất rủi ro ở biên)** |

---

## 3. Kiểm định 13 chỗ yếu (`REVIEW_BRIEF.md` mục 5)

Tổng hợp kết quả chạy trên phương án R1 CHỐT (từ [`repro_bugs_out.txt`](file:///G:/code/TFC-check/review/antigravity/repro_bugs_out.txt), [`audit_bugs_out.txt`](file:///G:/code/TFC-check/review/antigravity/audit_bugs_out.txt), [`robustness_out.txt`](file:///G:/code/TFC-check/review/antigravity/robustness_out.txt)):

| # | Giả định (`REVIEW_BRIEF` mục 5) | Model đang tính gì (`file:dòng`) | Bằng chứng (Trial & Official Info Center) | ROI thay đổi nếu đổi giả định `[model]` | Kết luận |
|---|---|---|---|---|---|
| **1** | **SL tăng theo `plan adherence`** (`capacitySlopeB = 0,5`, thận trọng `0,25`) | `supplyChain.ts:346-353`: Bão hòa mũ `1 − (1−sl0)·exp(−(slope/shortR0)·dCap)` trên `dCap = p.avail × ΔcapAdh` (R1 nhảy `74,0% → 89,9%`). | **Yếu về độ lớn**: R0 official hồi quy 6 SKU chỉ có **`R² = 0,37`** (trial R0 có 0 điểm thay đổi capacity; trial R1 `Δadh +10,9 đ` tăng SL khách `+4,2..4,7 đ` có cả đổi SS TP & availability đi cùng). Tuy nhiên Excel dùng `0,1` tuyến tính (`+2,4 đ`) quá thấp khi so với trial R1. | `B = 0,1`: **`14,40%`** (SL ~`91,9%`); `B = 0,25`: **`16,95%`** (SL ~`93,6%`); `B = 0,5`: **`18,52%`** (SL ~`95,8%`); `B = 0,75`: **`19,57%`** (SL ~`97,2%`). Gánh **`4,12 đ` ROI** từ 0,1→0,5 (và ~24 đ nếu so từ R0!). | **Biến số nhạy nhất — không thể biết trước R1; cần dùng mốc `0,25` (`16,95%`) làm tâm thận trọng.** |
| **2** | **`SL khách = SL SKU` mũ `1,4`** (`customerShortageExp`) | `sales.ts:349`: `shortCust = shortR0 × (shortSku / shortSkuR0)^1,4`. | **Khá hợp lý trên trial, hơi lạc quan ở SL cao**: R0→R1→R2 trial cho trung vị ~1,4 (`1,21–1,66`), vì order lines khách co mạnh hơn pieces khi thiếu ít. Nhưng mũ `1,4` khuếch đại tốc độ giảm thiếu hàng khi `dCap` đẩy SL SKU lên cao. | `exp = 1,0` (tuyến tính): **`17,44%`** (SL `94,0–94,3%`); `exp = 1,4`: **`18,52%`**; `exp = 2,0`: **`19,80%`** (SL `97,2–97,5%`). | **Chấp nhận được ở `[1,0; 1,4]`; `1,0` an toàn hơn (`−1,08 đ`).** |
| **3** | **Phạt = `2 × hụt CI` neo R0 từng khách** (SAVE `×0,777`) | `sales.ts:282-298`: `rate = (2 × -g × anchor)/ci` với `anchor = penR0 / ruleR0` (Super `0,974`, Convi `0,955`, SAVE `0,777`). | **Hợp lý**: Mentor VSCC nói rõ *"làm tệ 1 bị phạt 2"*, khớp trial R2 `±0,002` CI. Chênh SAVE `0,777` ở R0 có thể do R0 SAVE bị phạt ở `SL = 85,9%` hoặc giới hạn phạt theo năm/khác nhóm. Trên R1 CHỐT (`SL > 92%`) nhánh phạt **không kích hoạt**. | Trên R1 (vì đang ở vùng thưởng): `noAnchor` = **`18,52%`**; quay về `penaltyOld` (thưởng phẳng `0,675%`): **`15,69%`**. Nếu trượt SL xuống vùng phạt (`88%`), `anchor 0,777` giảm phạt SAVE nhẹ ~`€170k` so với không neo. | **Hợp lý nếu SL > 92%, nhưng rủi ro phạt SAVE bị đánh giá nhẹ 22% nếu SL < 90%.** |
| **4** | **Thưởng = `½` độ tăng CI vượt hứa** (`salesBonusCiShare = 0,5`) | `sales.ts:296, 372`: `rate = −(0,5 × g)/ci`. R1 cộng thưởng **`+€127.995`** (gần 19% OP!). | **Hiệu chỉnh tốt từ trial R1 (khớp 3/3 khách `±0,001` CI)**, nhưng **Info Center official** (`R1_Sales_luat` R10/R14) nói: *"If service levels exceed expectations, a customer may offer a small bonus"* (`small bonus` có thể là `½`, `⅓` như mentor, phẳng `0,675%`, hoặc có trần). Chưa có điểm vượt SL nào trong `data/official/`. | `½` (model): **`18,52%`** (`+€128,0k`); `⅓` (mentor): **`17,34%`** (`+€85,3k`); `0,675%` phẳng (trial R1 trước kia): **`15,69%`** (`+€25,2k`); thực sự `= 0` (sửa lỗi B3): **`15,00%`** (`€0`). | **Rủi ro lớn thứ 2 (`−1,18` đến `−3,52 đ` ROI) — thưởng đóng góp tới `+3,5 đ` ROI nhưng chưa kiểm chứng trên official.** |
| **5** | **Obsolete theo tuổi tồn** (`obsoleteAgeSpreadScale = 4`) | `supplyChain.ts:218-245, 366-373`: `overAgeShare(S, P, ageNew, 4·σ0)` × `adherence/base`. | **Overfit 1 điểm dữ liệu trial R1** (`SS 3 → 2,5`, RMSE 0,43 đ với `scale=4`), chưa thử ở round có **`interval` khác 10–15 ngày** (trong khi R1 CHỐT rút `Orange 1L` về **4 ngày**!). | `scale=1`: `22,44%` (`obs 0,04%`, scrap `€1.2k`); `scale=2`: `21,26%` (`obs 1,83%`, `€17,2k`); `scale=4`: **`18,52%`** (`obs 6,47%`, `€41,6k`); `scale=8`: **`15,98%`** (`obs 9,87%`, `€56,0k`). | **Biến thiên `−2,54` đến `+3,92 đ` ROI; vẫn chưa kiểm chứng khi rút interval `15 → 4` ngày.** |
| **6** | **Cỡ đơn NL = `lot + orderOffsetWeeks` (~0,7–0,8 tuần) ở `lot = 0,3w`** | `supplyChain.ts:64`: `lotOrder = lot×purchased + offset×usage`. Tại `lot = 0,3w`: `PET offset=0,72w` → đơn `259.200` (26 chuyến); `Orange offset=0,67w` → `47.491 L` (**26,9 chuyến**). | **Chỉ kiểm chứng ở trial R1 khi `lot 4 → 2 tuần`**, **chưa bao giờ thử ở `lot = 0,3 tuần`**! Ở `lot = 0,3w`, `offset = 0,72w` chiếm tới **70% cỡ đơn**! Về cơ chế MRP thật (order-up-to khi dưới ROP), cỡ đơn kỳ vọng gồm `lot × D` + lượng thiếu hụt vượt ROP trong thời gian đáp ứng; phần `offset` này nhiều khả năng tỉ lệ với hoặc nhỏ đi khi rút `lot` sâu xuống `0,3w`. | Nếu `orderOffsetWeeks = 0` (`PET` lên **`77,9` chuyến**, `Orange` **`85,3` chuyến**, trùng với Excel `73,3` và `74,7` chuyến): **`ROI giảm còn 17,95%` (`OP = €653.058`, `−0,57 đ`)**, `Orange_trans €72,6k → €85,0k`, `Inbound admin €4,6k → €9,7k`. | **Cảnh báo nặng: `lot = 0,3w` chắc chắn kích hoạt giao dày hơn model đoán (`~75–85` chuyến vs `27`), khiến `Inbound FTE = 2` chịu áp lực lớn hơn (`−0,57 đ` + rủi ro giờ kho).** |
| **7** | **Thời vụ kho TP khi `fgFte 5 → 3`** | `ops.ts:302-309, 385-390` + `anchor.ts:40`: đã phân tích ở **Bug B2**. | Info Center: `40h/tuần/FTE`, vượt giờ ngày thuê thời vụ `€42/h` kém hiệu quả hơn (`1,30×`). Excel R0 kiểm tra biểu đồ ngày ra hệ số neo `1,706` (`Outbound flex €37.026`). Do **Bug B2** (`batchShape` bóp biên độ `picking`), Web ra **`€33.498` < R0 `€37.026`** dù FTE giảm `5 → 3`! Excel đội ra **`€71.883`** (`+€38,4k`). | Web `fgFte 5/4/3/2` → `ancFlex`: `€8,5k / €18,5k / €33,5k / €74,3k`; tổng lương TP: `€108,5k / €98,5k / €93,5k / €114,3k`. Nếu sửa Bug B2 (`a=1`), `fgFte=3` tốn **`€59.369`** (tổng `€119,4k`, ROI giảm **`−0,71 đ`**) và `fgFte=4` lại tối ưu hơn `fgFte=3`! | **Model sai hướng (Bug B2) khiến việc cắt `fgFte 5 → 3` trông rẻ giả; thực tế cắt xuống 3 rất dễ nổ giờ thời vụ TP (~€59k–72k).** |
| **8** | **Phí hủy HĐ NCC = `0`** | Không trừ dòng `Contract costs` trong `finance.ts` khi đổi 3 NCC (PET, Orange, VitC). | `round1_official_phuong_an.md` mục 10 + `R0_InfoCenter` R75: *"Terminating a purchasing contract that was agreed upon for multiple rounds will result in a contract cancellation cost"*. Nếu hợp đồng R0 chỉ là 1 round (hết hiệu lực từ R0) thì phí = `€0`; nếu đa round, mỗi NCC ~`€20k`. | `3 × €20k = €60.000` (như Excel đội đang trích sẵn) → **`−1,65 đ` ROI (`18,52% → 16,87%`)**. | **Chưa biết trước khi bấm Deal trên game (bên đội cần xem popup xác nhận trên màn hình game khi đổi NCC).** |
| **9** | **`Payment terms` (Investment) âm (`−€110.724`)** | `finance.ts:72,100-103`: `AP` tăng mạnh (`PT NCC = 8w`) + `AR` giảm (`PT khách = 1w`) → `PT = −€110.724` và `Interest = −€8.304` (lãi dương!). | Toán học khớp Info Center (DPO âm ở R1 trial đã kiểm chứng `Miami −10d` ở `tests/backtest-r2.test.ts`), nhưng tổng `Investment Payment terms` ròng âm chưa từng thấy ở 3 round trial (`R0/1/2` đều > 0). | `ptFloor0` (nếu game chặn sàn = 0 ở `Payment terms` & `Interest`): **`17,75%`** (`−0,77 đ` ROI). | **Rủi ro vừa (`−0,77 đ`), toán học thuận nhưng chờ xác minh trong game.** |
| **10** | **Reliability NCC mới** (`listed − 2,7đ`) | `purchasing.ts:130`: lấy trung vị chênh lệch R0 (`2,7 đ`) rồi cộng `reliabilityShift(shift)`. Vd `Squeeze`: `93% − 2,7 − 5×2 = 82,8%`. | Trial R2 từng có `Tampa` thực tế thấp hơn model đoán tới 10 điểm (`low free capacity` + uncertified). Ba NCC mới R1: `Transparant` (free cap 10%, certified Yes), `Squeeze` (**free cap 5%**, certified Yes), `C Plus Plus` (free cap 25%, certified Yes). | `newSupp10` (thực tế thấp hơn đoán 10 đ ở cả 3 NCC mới): **`18,39%`** (`−0,13 đ`). Vì `Orange/VitC` có `SS 3,9–4,2w` + `lot 0,3w` dày nên chịu được `rel` xấu khá tốt! | **Rủi ro nhỏ trên ROI (`−0,13 đ`) nhờ đã rào bằng `SS` cao và `lot` nhỏ.** |
| **11** | **Giờ PM nằm ở breakdown hay changeover** | `ops.ts:114-116,146` & `assumptions.ts:191`: tách riêng `maintenance = 1h` nhưng vẫn nhân `maintenanceDisruptionWeight = 1` vào `capacityAdherence`. | **`TFC_Official_R1.xlsx` (`R1_Ops_luat` R128–129) kết thúc tranh cãi**: *"Breakdown time (hours): ... If preventive maintenance is performed, the required time is also included here."* Tức Info Center official **xác nhận PM tính vào Breakdown time**, hoàn toàn bác bỏ ghi chú trial trong `assumptions.ts:195`. | `weight = 0`: **`18,55%`** (`adh 90,39%`); `weight = 1`: **`18,52%`** (`adh 89,93%`). Chênh chỉ **`0,03 đ` ROI** vì PM Minimal chỉ có `1h/144h`. | **Info Center official giải quyết dứt điểm (`đồng ý PM làm tăng Breakdown time` trong báo cáo), nhưng ảnh hưởng ROI gần như bằng 0 (`0,03 đ`).** |
| **12** | **Changeover model thấp hơn game ~20%** | `ops.ts:102` dùng TB `(formula + size)/2 = 2,5h`, cho R0 `6,00h` vs game `7,30h` (`−18%`); `anchor.ts:73` nhân tỷ lệ neo lên `10,75h`. | Khi đổi số batch (`2 → 4,2 batch/tuần`), chênh lệch công thức (`2,5h` vs hiệu dụng R0 `3,65h`) giữ nguyên tỷ lệ qua `anchor.ts`. | `changeover120` (tăng giờ CO gốc +20% trong `data`): **`18,42%`** (`−0,10 đ` ROI). | **Tác động nhỏ (`−0,10 đ`) trên 4 ca dư giờ (`unused 31,5h`).** |
| **13** | **Vách SL: hứa `92%` vs `91%`** | Giữ `promised = 92%` giúp `contracted` cao hơn `91%`, nhưng tụt quá 3 điểm → nhảy sang vùng phạt `×2` rất dốc. | Bảng SL Super/Convi/SAVE R1 cho CI tăng `~0,028–0,033` mỗi +1 đ SL quanh 91–92%, đổi lại rủi ro phạt `×2` khi hụt dưới `92%`. | Slip `0..5 đ`: **`92%`**: `18,52 / 17,74 / 16,63 / 14,55 / 6,99 / −3,35%`; **`91%`**: `16,95 / 16,18 / 15,06 / 13,37 / 9,33 / −1,03%`. | **`92%` thắng `91%` trong vùng trượt 0–3 đ (`+1,2..1,6 đ`), nhưng thua tại trượt ≥4 đ (`−2,3 đ`). Hợp lý nếu tin SL thật ≥ `91,8%`, nhưng cực nhạy nếu `capacitySlopeB` thực chỉ `~0,1`.** |

---

## 4. Cầu nối Excel đội (`−19,36%`) ↔ Web (`+18,52%`)

Script [`review/antigravity/excel_vs_web_bridge.ts`](file:///G:/code/TFC-check/review/antigravity/excel_vs_web_bridge.ts) (kết quả [`excel_vs_web_out.txt`](file:///G:/code/TFC-check/review/antigravity/excel_vs_web_out.txt)) đọc trực tiếp từng ô `TFC_Model_R0_-_R1.xlsx` và đối chiếu với `src/model/simulate.ts` trên cùng quyết định chốt.

### 4.1 Phát hiện quan trọng về đầu vào trên file Excel

Các ô vàng của Sales, Purchasing, Operations, Supply Chain NL khớp patch JSON, **TRỪ 1 lỗi gõ nhầm SKU ở tab `SupplyChain` (dòng 14–15)**:
- `notes/round1_official_patch.json` đặt `C-power 1L` (`Fressie Orange/Mango+C 1L`, 41.877 đv/tuần) = `interval 5 ngày, SS 2,5 tuần` và giữ nguyên `Mango 1L` (`Fressie Orange/Mango 1 liter`, 11.009 đv/tuần) = `15 ngày, SS 2,0 tuần`.
- Trong Excel (`SupplyChain!B14:C15`), người nhập **đã tráo hai dòng này**: gán `5 / 2,5` cho `Fressie Orange/Mango 1 liter` và giữ `15 / 2,0` cho `Fressie Orange/Mango+C 1L`! Kết quả: SKU bán nhiều thứ 3 (`Orange/Mango+C 1L`) phải chạy mẻ `136.820 L` (`12` lot trộn/mẻ → đẩy giờ máy trộn Excel lên `24,5 lot/tuần` và `Mixer variable` lên `+€13.174`), đồng thời đẩy `Obsolete` lên `8,91%`. (Nếu đưa chính lỗi tráo này vào Web, ROI Web tụt `18,52% → 17,92%`, OP giảm `-€20.613` `[model]`).

### 4.2 Bảng đối chiếu P&L và Investment từng dòng (`[excel-team]` vs `[model]`)

| Nhóm / Dòng tài chính (`€`) | R0 `[game]` | Excel đội `[excel-team]` | Web `[model]` | Chênh (`Ex − Web`) | Nguyên nhân chính |
|---|---:|---:|---:|---:|---|
| Contracted sales (Super + Convi + SAVE) | 3.619.766 | 3.730.877 | 3.730.877 | **0** | Khớp tuyệt đối 100% cùng bảng Negotiate R1 |
| Penalty / Bonus SL – Super | -158.819 | -181.825 | +27.715 | **-209.540** | Ex SL 88,1% (−182k) vs Web 95,8% (+28k) |
| Penalty / Bonus SL – Convi | -114.943 | -150.510 | +34.684 | **-185.194** | Ex SL 89,3% (−151k) vs Web 95,7% (+35k) |
| Penalty / Bonus SL – SAVE | -681.982 | -725.283 | +65.596 | **-790.880** | Ex SL 86,6% (−725k) vs Web 95,8% (+66k) |
| **Tổng Realized revenue** | **2.664.023** | **2.673.259** | **3.858.872** | **-1.185.613** | **86,5% toàn bộ chênh lệch OP** |
| Purchase – Pack 1L | 140.517 | 142.716 | 132.435 | +10.282 | Ex dùng CI R0 `0,9804` & `t=€14,2k` vs Web `0,9692` & `t=€7,0k` |
| Purchase – PET | 386.096 | 355.363 | 330.180 | +25.182 | Ex CI `1,010` + `lot=0,3w` không offset (`73,3` vs `26` chuyến) |
| Purchase – Orange | 731.238 | 658.969 | 623.069 | +35.900 | Ex CI `0,966` + `lot=0,3w` không offset (`74,7` vs `26,9` chuyến) |
| Purchase – Mango | 131.319 | 128.916 | 132.026 | -3.110 | Ex dùng CI R0 `0,941` dù đổi lên `High` vs Web CI bảng `0,9891` |
| Purchase – Vitamin C | 95.160 | 58.042 | 55.747 | +2.295 | Ex dùng CI niêm yết `0,732` + `11` chuyến vs Web `0,741` & `8,9` |
| **Tổng Purchase value** | **1.484.330** | **1.344.005** | **1.273.457** | **+70.548** | **Làm OP Excel thấp hơn `-€70.548`** |
| Bottling fixed + Perm (4 shifts) + Mixer fixed | 381.250 | 481.250 | 481.250 | **0** | Khớp luật 100% |
| Flexible + Outsourcing (bottling) | 203.950 | 0 | 22.632 | **-22.632** | Ex tính tuyến tính (116,8 < 144h → 0) vs Web `loadCv 19%` |
| Mixer variable costs | 185.023 | 201.710 | 188.536 | **+13.174** | Lỗi tráo `Orange/Mango 1L ↔ +C 1L` trong Excel (24,5 vs ~22 lot) |
| **Tổng Production costs** | **770.223** | **682.960** | **692.418** | **-9.458** | **Làm OP Excel cao hơn `+€9.458`** |
| Energy + Water | 236.684 | 229.628 | 236.684 | -7.056 | Ex nhân tỷ lệ sản lượng `0,9702`; Web giữ R0 |
| Interest on components + products | 41.023 | 31.007 | 32.699 | -1.692 | Web tăng tồn TP theo `p.adherence` (`250,5k` vs `226,2k`) |
| Pallet locations (RM+FG) + Nhân công cố định (In+Out) + Fixed suppliers + Other + Out Admin + Dist + Projects | 959.206 | 862.207 | 862.206 | +1 | Khớp 100% (`Ex/Web: 75k+145k+40k+60k+100k+176,3k+9,8k+223,1k+33k`) |
| Overflow (RM + FG) | 58.038 | 7.648 | 4.194 | +3.454 | FG Ex `€6,9k` vs Web `€1,9k` (do tráo C-power 1L sang 15d) |
| Costs of scrap | 60.384 | 42.328 | 41.628 | +700 | Ex `obs 8,07%` (lỗi tráo SKU + γ=3/1) vs Web `obs 5,92%` (`σ×4`) |
| Inbound flexible manpower | 18.051 | 37.304 | 12.113 | **+25.192** | Ex `181,1` chuyến (không offset `lot=0,3w`, không chia intake^0,5) vs Web `77,5` |
| Outbound flexible manpower | 37.026 | 71.883 | 33.498 | **+38.386** | Web bị Bug B2 (`a=0,568`) vs Ex giữ dao động `×1,706` (không trút `batchShape`) |
| Admin – inbound orders + lines | 1.655 | 10.822 | 4.646 | +6.176 | Trực tiếp từ `181,1` chuyến (Ex) vs `77,5` (Web) |
| Phí chấm dứt HĐ NCC (3 NCC) | 0 | 60.000 | 0 | **+60.000** | Ex trích `3 × €20.000` thận trọng; Web = `0` |
| Interest (payment terms) | 31.896 | -9.312 | -8.304 | -1.008 | `7,5% × PT`: Ex `−€124,2k` vs Web `−€110,7k` |
| **Tổng Indirect cost** | **1.443.963** | **1.343.516** | **1.219.364** | **+124.152** | **Làm OP Excel thấp hơn `-€124.152`** |
| **OPERATING PROFIT** | **-1.034.494** | **-697.222** | **673.634** | **-1.370.856** | **Khớp chính xác 100% = -1.185.613 − 70.548 + 9.458 − 124.152** |
| **INVESTMENT (Stock / PT / Fixed / Mach)** | **4.284.753** | **3.601.769** | **3.637.769** | **-36.000** | Stock `-€22.560`, Payment terms `-€13.439` |
| **ROI** | **-24,14%** | **-19,36%** | **18,52%** | **-37,88 đ** | |

### 4.3 Cầu nối ROI & Doanh thu từng bước + Phân xử bên nào có bằng chứng tốt hơn

Tại sao chỉ chênh `-€1,185,613` doanh thu khi **Contracted sales khớp tới từng euro**? Phân rã bước trong [`excel_vs_web_out.txt`](file:///G:/code/TFC-check/review/antigravity/excel_vs_web_out.txt):

1. **Web (`18,52%`, OP `+€673,6k`, SL `95,7–95,8%`)** → bỏ phần thưởng `1/2` (`-€128,0k`): còn OP `+€545,6k`, ROI `15,00%` (tại SL `92%`).
2. **Hạ độ dốc `capacitySlopeB` (`0,5 → 0,1`)**: SL Web rơi từ `95,8%` xuống **`92,0%`** (`-€149,7k` doanh thu → OP `+€524,0k`, **ROI `14,40%`**), chạm sát mép vách `92%`.
3. **Chênh lệch Availability NL (`+3,4 đ` ở Web vs `−2,55 đ` ở Excel) + `customerShortageExp` (`1,4` vs `1,0`)**: Đưa SL từ `~92%` xuống mức Excel **`88,1 / 89,3 / 86,6%`** → rơi thẳng vào **vách phạt `×2`**! Nếu áp chính luật phạt `2 × neo R0` của Web tại SL `88,1/89,3/86,6%`, tiền phạt lên tới **`-€1.140.823`** (cú sụt **`-€1.268.818`** so với thưởng `+€128,0k`!). Excel thực ra còn tính phạt nhẹ hơn Web `€83,2k` tại mức SL đó (`-€1.057.618`, gồm `-€688,1k` phạt 1× theo bảng cộng **`-€369,6k`** `"Phần hụt CI R0 không giải thích được"`).
4. **Cộng phần chi phí ròng Excel cao hơn Web `-€185.243`** (`Purchase +€70,5k`, `Hủy HĐ +€60k`, `Kho flex +€63,6k`, `Inbound Admin +€6,2k`, `Mixer/Overflow +€16,6k`, bù một phần bởi `Line flex/out -€22,6k` & `Energy/Water -€7,1k`) và chia cho `Inv €3,602M` → về đúng **`-19,36%`**!

**Phân xử bằng chứng giữa Excel đội và Web ở từng điểm bất đồng:**

| Giả định bất đồng | Bên có bằng chứng tốt hơn | Vì sao (Bằng chứng Trial + Official Info Center) |
|---|---|---|
| **Phạt/thưởng SL & "Phần hụt CI R0" (`Sales!27`)** | **Web thắng áp đảo** | Excel tự chế khoản `"Phần hụt CI R0 không giải thích được"` (`0,058–0,104` CI) vì không biết luật `×2` mức hụt CI của TFC (`03_mentor.md` + `tests/backtest-r1/r2`). Luật `2×` của Web giải thích được R0/R2 trial; thưởng `1/2` khớp 3/3 khách R1 trial (`ASSUMPTIONS` mục 20). |
| **RM Availability (`Orange 94,9%, VitC 92,7%` vs `~99,9%`)** | **Web thắng áp đảo** | Excel dùng tỷ số `(I/H − 1)` làm nổ rủi ro `11,2×` ở `Squeeze` (`1−0,843` vs `Laranja 1−0,986`) và `14,9×` ở `C Plus Plus` dù `SS = 3,9–4,2w` và giao dày `lot = 0,3w`. Trial R2 `Medina` (`rel 87,5%`, `22,5` chuyến) đạt **`99,93%` availability** `[game]`, chứng minh giao dày bù trễ nhanh đúng như `min(LT, cycle)` trong `supplyChain.ts:167`. |
| **Độ dốc SL theo `plan adherence` (`0,5` vs `0,1`)** | **Trung gian (`~0,25` đáng tin nhất)** | Excel đặt `0,1` thuần túy theo cảm tính (`"Chưa có số đo"`), quá bi quan so với trial R0→R1 (`+10,9 đ adherence → +4,2..4,7 đ SL`, dù có lẫn SS TP). Ngược lại Web `0,5` ngoại suy khá bạo từ `74 → 90%` (`R² = 0,37` ở R0 official). |
| **Cỡ đơn NL tại `lot = 0,3w` (`offset` vs không offset)** | **Excel hợp lý hơn về rủi ro; Web hợp lý hơn ở mức vừa phải** | Web giữ `offset +0,72w` từ R0 (`lot=4w`), nên `lot=0,3w` chỉ còn `26–27` chuyến; Excel dùng `max(lot, 0,25)` ra `73–75` chuyến (`181` tổng chuyến). Thực tế MRP với `lot=0,3w` gần với `~50–75` chuyến hơn là `27` chuyến — dù vẫn thấp hơn Excel một chút do bội số TU/đỉnh ngắn. |
| **Outbound flex khi `fgFte 5 → 3` (`€72k` vs `€33,5k`)** | **Excel gần thực tế hơn** | Web dính **Bug B2** (`hoursDaily` nhân `0,568×` vào dao động picking khiến FTE 3 lại rẻ hơn R0 FTE 5!). Khi vá `a=1`, Web cho **`€59,4k`** — nằm sát mức `€71,9k` của Excel. |
| **Contract index & lỗi tráo SKU** | **Web thắng tuyệt đối** | Excel dùng CI niêm yết cũ thay vì bảng Negotiate Calculate R1 cho Pack/PET/Orange/Mango, và **tráo nhầm dòng `Orange/Mango 1L ↔ +C 1L`** (`SupplyChain!14-15`). |
| **Bottling OT/Out (`€22,6k` vs `€0`) & Mixer var (`€188,5k` vs `€201,7k`)** | **Web thắng** | Game R0 có `unused 7,9h` đi kèm `OT 19,3h` + `out 4,7h` chứng tỏ **dao động tuần rất lớn (`CV ~ 19%`)**, không thể `OT = 0` khi `115,5 < 144h` như Excel; còn Mixer var Excel cao là do lỗi tráo SKU. |
| **Phí hủy HĐ (`€60k` vs `€0`) & Energy/Water** | **Chưa xác định (`phí hủy` cảnh giác theo Excel)** | Cần nhìn màn hình Deal của game cho 3 NCC bị đổi; Energy/Water cố định theo R0 hay theo sản lượng chưa kiểm được trên R0 alone. |

---

## 5. Tổng hợp `sensitivity.ts 2` & `robustness.ts` — Ô nhạy bất thường & "Lợi không có chi phí"

Đã chạy `OFFICIAL=1 npx tsx scripts/sensitivity.ts 2` (trên R0, 184 ô, [`sensitivity_out.txt`](file:///G:/code/TFC-check/review/antigravity/sensitivity_out.txt)), `OFFICIAL=1 npx tsx scripts/robustness.ts notes/round1_official_patch.json` ([`robustness_out.txt`](file:///G:/code/TFC-check/review/antigravity/robustness_out.txt)), và quét thêm 15 ô quanh R1 CHỐT trong [`repro_bugs_out.txt`](file:///G:/code/TFC-check/review/antigravity/repro_bugs_out.txt):

1. **Tổng quan `robustness.ts` trên phương án R1 CHỐT**:
   - Chính: **`18,52%`** | Thận trọng (`B → C = 0,25`): **`16,95%`** | SL trượt 1 / 2 điểm: **`17,74% / 16,63%`** | Tệ nhất (lật 1 giả định): **`14,40%`** (`slope01`) | Bi quan kết hợp (cùng lúc `slope 0,25 + mat 0,33 + exp 1,0 + bonus ⅓`): **`13,46%`**.
   - 7 biến thể làm rơi ROI mạnh nhất từ `18,52%`: `slope01` (**14,40%**), `bonusFlat` / `penaltyOld` (**15,69%** — hoặc **15,00%** nếu sửa Bug B3 về đúng 0 thưởng), `obs8` (**15,98%**), `bonusThird` (**17,34%**), `custExp1` (**17,44%**), `otOff` (**17,56%**), `ptFloor0` (**17,75%**).

2. **Các ô nhạy bất thường trong `sensitivity.ts 2` (R0) và quanh R1**:
   - **Ngược chiều / phi tuyến mạnh trên R0 (`sensitivity_out.txt`)**:
     - `Số ca 3 → 4`: **`+22,93 đ`**, `3 → 5`: **`+23,39 đ`** vs `3 → 2`: **`−63,72 đ`** (vì R0 nằm sát đỉnh quá tải nên giảm ca sập SL, tăng ca giải phóng mạnh, nhưng riêng `capacitySlopeB` gánh phần lớn).
     - `Interval Orange 1L 15 → 20 ngày`: **`−38,61 đ`**; `SS TP 6 SKU −0,5w`: **`−25,16 đ`**, nhưng `SS TP 6 SKU +1w` cũng **`−11,36 đ`** (hầu hết tăng SS TP đều **giảm** ROI vì đụng trần `allowedAge = 5w` bị cắt `effSsWeeks` + tăng `adherence`/tồn/obsolete!).
     - `Super/Convi/SAVE shelf life 75 → 85%`: sập **`−67,5 / −64,3 / −67,7 đ`** (vì `allowedAge` co từ `5w → 3w`, hàng TP vừa xuất xưởng đã cận hạn hủy hàng loạt → sản xuất bù → quá tải dây chuyền).
   - **Các ô "lợi mà không có chi phí" (`Free Lunch` do model chưa mô hình mặt trái)**:
     - **`Purchasing Quality` nguyên liệu lỏng (`Orange High → Poor`: R0 `+0,52 đ`, quanh R1 `+0,66 đ`; `VitC Middle → Poor`: R0 `+0,03 đ`, quanh R1 `+0,04 đ`)**: Hạ chất lượng chỉ lấy CI thấp (rẻ tiền hàng) mà **0% tăng reject, 0% tăng hỏng máy, 0% tăng phế phẩm TP**. Ngược lại nâng `Mango Poor → High` bị phạt `-0,12 đ` trên R0 (`repro_bugs_out.txt` quanh R1: hạ `Mango High → Poor` tự nhiên thêm `+0,14 đ`!).
     - **`Intake time 5 → 1 ngày` trên R0: `+5,85 đ` ROI (`sensitivity_out.txt:23`)** (giảm `0,8w` lead time trong `componentRisk` với cái giá `Inbound flex` chỉ tăng `+€16,4k` — giả định `intakeSmoothingExp = 0,5` quá nhẹ?).
     - **`Mango delivery window 1 week → 4 hours`: `+4,97 đ` ROI trên R0 (`sensitivity_out.txt:124`)** vì thu hẹp window làm giảm `sigmaWindow` đẩy availability lên mà dòng mua `Bio Mango` không bị đội giá (`sensitivity_out.txt:276`: `ciLookup.ts:108-116` trả `null` khi ô đổi không có trong bảng đo nên rơi về giữ `CI R0 0,941`!).
     - **`Frozen period` (`+0,00 đ`), `Shortage rule` (`+0,00 đ`), `Order deadline` (chỉ tăng/giảm CI, `0` chi phí kho TP)**: Nếu tin theo model mà thu hẹp Frozen về `1` hay đẩy Deadline về `20.00 pm`, ta ăn lợi giả mà không thấy rủi ro thực.

---

## 6. Danh sách script đã tạo trong `review/antigravity/`

- [`review/antigravity/inspect_excel_model.mjs`](file:///G:/code/TFC-check/review/antigravity/inspect_excel_model.mjs) → xuất [`excel_model_dump.txt`](file:///G:/code/TFC-check/review/antigravity/excel_model_dump.txt) (đọc toàn bộ công thức và giá trị các tab của `TFC_Model_R0_-_R1.xlsx`).
- [`review/antigravity/dump_official_rules.mjs`](file:///G:/code/TFC-check/review/antigravity/dump_official_rules.mjs) → xuất [`official_rules_dump.txt`](file:///G:/code/TFC-check/review/antigravity/official_rules_dump.txt) (trích nguyên văn Info Center & tab luật từ `TFC_Official_R0/R1.xlsx`).
- [`review/antigravity/audit_bugs_and_weakspots.ts`](file:///G:/code/TFC-check/review/antigravity/audit_bugs_and_weakspots.ts) → xuất [`audit_bugs_out.txt`](file:///G:/code/TFC-check/review/antigravity/audit_bugs_out.txt) (đối chiếu raw vs anchored, quét `fgFte 5→2`, 13 chỗ yếu, kiểm tra bảng CI SL).
- [`review/antigravity/repro_bugs.ts`](file:///G:/code/TFC-check/review/antigravity/repro_bugs.ts) → xuất [`repro_bugs_out.txt`](file:///G:/code/TFC-check/review/antigravity/repro_bugs_out.txt) (tái hiện 9 lỗi/giới hạn code B1–B7, M1–M3 + 15 ô sensitivity quanh R1 CHỐT).
- [`review/antigravity/excel_vs_web_bridge.ts`](file:///G:/code/TFC-check/review/antigravity/excel_vs_web_bridge.ts) → xuất [`excel_vs_web_out.txt`](file:///G:/code/TFC-check/review/antigravity/excel_vs_web_out.txt) (cầu nối từng dòng P&L + Investment + doanh thu Excel `−19,36%` vs Web `+18,52%`, khớp `0` sai số).
- Kết quả chạy công cụ gốc lưu tham chiếu: [`sensitivity_out.txt`](file:///G:/code/TFC-check/review/antigravity/sensitivity_out.txt) và [`robustness_out.txt`](file:///G:/code/TFC-check/review/antigravity/robustness_out.txt).
