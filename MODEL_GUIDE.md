# MODEL_GUIDE — Simulator chạy thế nào (đọc sau PROGRESS.md)

> **Bổ sung 26/12: vòng CHÍNH THỨC đã hiệu chỉnh theo kết quả thật Round 3.** Giá trị cũ ở `BEFORE_R3KQ` (`src/model/assumptions.ts`): đặt lại hết thì web về đúng từng số của bản lúc nộp. Lý do và số: ASSUMPTIONS 71–78.
>
> | Chỗ | Nay tính thế nào | Công tắc, file |
> |---|---|---|
> | **Hai chuỗi** | Chuỗi A neo Round 0 (cách chơi xa hiện tại). Chuỗi B dùng bộ hệ số tính từ số thật Round 1–3. Trộn theo đạt kế hoạch của chuỗi A: từ 80% trở xuống dùng A, từ 86% trở lên dùng B | `neoVong`, `src/model/neoVong.ts` |
> | Hệ số chuỗi B | **Tự tính lúc chạy** từ `data.roundsPlayed`. Có kết quả vòng mới thì chỉ thêm vòng đó vào, không sửa số tay | `scripts/build-data-official-r3-kq.ts` ghép vào `round0.json` |
> | Sản lượng, số mẻ, giờ đổi mã, giờ hỏng | Theo tỷ lệ hủy của chính mã đó và số mẻ thật làm được; khớp 35/35 ô nguyên liệu, 7/7 vòng giờ chạy | `prodByObsolete`, `batchMadeRate`, `changeoverSumRule`, `toleranceQualityOnly` |
> | Khuyến mãi | Cùng mức thì lấy thẳng nhu cầu thật của các vòng đã chơi | `promoActualRule` |
> | Hủy hàng | €48,7 mỗi pallet + phần cố định | `scrapPerPallet` |
> | Kho thành phẩm | Kho thuê có thêm 6 phút người mỗi pallet; kho nhà tính cả pallet tràn đi và về | `outsourceFgPrepMinutes`, `fgOverflowReturnMove`, `pickLayersFirst` |
> | Hạn dùng riêng từng khách | Phần hụt của khách đòi tươi nhất là phần **cộng thêm**, tra bảng theo đệm và chu kỳ | `shelfOwnByStock` |
>
> **Kiểm trước khi tin một bộ mới:** `scripts/cham-r3.ts cham <bộ>` (10 tình huống) → `scripts/kiem-thang.ts <bộ> lan=100` (mô phỏng từng ngày, cách tính khác hẳn) → `xacSuat` (800 lần bốc). So từng dòng với game: `scripts/backtest-official-r3.ts`; bảy vòng: `scripts/backtest-all.ts`. Mổ kết quả: `scripts/choi-lai-r3.ts`, `scripts/chia-cong-r3.ts`, `scripts/quy-luat-r3.ts`, `scripts/bao-cao-r3kq.ts`.

> **Bổ sung 24/12: vòng CHÍNH THỨC nay chạy khác các dòng cũ bên dưới ở 8 chỗ.** Vòng thử không đổi. Mỗi chỗ có công tắc trong `COEFFS`, giá trị cũ ở `BEFORE_2412`. Lý do và số: ASSUMPTIONS 68, 69.
>
> | Chỗ | Nay tính thế nào | Công tắc, file |
> |---|---|---|
> | Mức giao từng khách × mã | **Neo vào số thật Round 2**, đổi theo mô phỏng từng ngày (đệm, chu kỳ, horizon, luật ưu tiên), dòng trễ vì giờ chốt đơn, nguyên liệu, đạt kế hoạch. Chỉ dùng khi đạt kế hoạch (web) trên 80–86%, nên Round 0 vẫn ra đúng sheet | `slAnchorR2`, `src/model/neoR2.ts` |
> | Mốc Round 2 | Đúng quyết định đã nộp, gồm forecast +5% | `slAnchorR2.inputs` trong `round0.json` |
> | Đạt kế hoạch | Trần × (1 − (overtime + thuê ngoài) ÷ giờ ca) × sẵn hàng nguyên liệu. **Không** trừ hỏng máy, đổi mã | `adherenceOvertimeLaw`, `ops.ts`, `calibration.ts` |
> | Giờ chốt đơn | 14.00 / 17.00 / 20.00 mất 0,30 / 0,65 / 1,95 điểm số dòng (không còn 0,15 điểm mỗi giờ) | `lateLines14/17/20` |
> | Luật ưu tiên khách | **Đã mô hình** (ô `customerPriority`) | `shortagePriorityEffectR2` |
> | Hàng bị loại | Mua = nhu cầu ÷ (1 − tỷ lệ loại); tỷ lệ theo quality | `rejectByQuality` |
> | Máy trộn | Đếm mẻ với cỡ lô dao động 15%; lít dư nằm trong tồn | `mixerLotsVary`, `mixerSurplusToStock` |
> | Giá nhà cung cấp theo reliability | Một đường chung cho 22 nhà | `src/model/ciLookup.ts` |
>
> Chấm một bộ quyết định Round 3: `npx tsx scripts/cham-r3.ts cham <bo.json>`; in bằng chứng các quy luật: `npx tsx scripts/quy-luat.ts`.
> Thử nhà cung cấp khác: `cham-r3.ts ncc <bo.json>`. Thử chịu đòn: `xacsuat … cung=0.5` (mọi cú sốc xấu cùng lúc), `cham … cau=1.05` (nhu cầu thật cao hơn 5%, forecast giữ nguyên), `cham … gio=1.05` (chỉ máy chạy lâu hơn 5%).

> Bổ sung 12/12 (giá trị HIỆN TẠI, thay các con số cũ trong các dòng bổ sung bên dưới): `reliabilityRaiseFactor` = 1 (official R1, không còn 0); mũ thiếu SL khách `customerShortageExp` = 1,7 + phần order deadline cộng thẳng (không còn 1,4); drum mỗi chỗ pallet = 1 cho bộ official (luật Inbox), 4 cho trial; máy trộn quá tải = cảnh báo đỏ (chưa giảm SL). Giá trị đúng luôn ở `src/model/assumptions.ts` (COEFFS / EST). ASSUMPTIONS 51.

> Bổ sung 03/12: phạt SL theo bảng CI (thiếu SL → attained CI tụt 2 × độ tụt trên bảng Negotiate, neo R0 từng khách; `sales.ts` tableRuleRate, `ciLookup.ts` salesSlCurve); thưởng ½ (bật 03/12). Sản xuất bù hàng hủy ĐÃ có (simulate.ts prodMult). Nâng agreed reliability không tăng reliability thực tế (`reliabilityRaiseFactor` = 0); safety stock TP vượt hạn tuổi không chống thiếu hàng (`productRisk`). ROI thận trọng hạ cả SL order lines. ASSUMPTIONS 34–36; tóm tắt ở HANDOFF.md mục 5.

> Bổ sung 01/12: hiệu chỉnh theo Round 2 (`ROUND2_BACKTEST.md`): Interest ∝ Payment terms; phải trả NCC theo ngày làm việc (được âm); mũ phạt 1,25; reliability NCC khi hạ cam kết (×2) và → availability (σ trễ chặn theo chu kỳ giao); độ dốc thiếu NL → SL × 0,65; thiếu SL khách theo thiếu SKU mũ 1,4. Dữ liệu R2: `src/data/round2.json`, lịch sử −2…2: `src/data/history.json`; quyết định R2: `src/model/round2.ts`; lịch sử NCC cho lập phương án: `src/model/supplierHistory.ts`.

> Bổ sung 30/11: luồng tính mới nhất và quy tắc an toàn khi sửa nằm ở `HANDOFF.md` mục 3–4 (sản xuất bù hàng hủy, CI từ bảng game `ciLookup.ts`, phí vận chuyển NCC mới tính thẳng, PET 27 pallet/FTL, delivery window). Công cụ thử kịch bản: `scripts/eval.ts`, `plan-table.ts`, `maxroi.ts`, `sweep-terms.ts`.

> Mục đích: phiên Claude mới hiểu ngay model, luồng dữ liệu giữa 4 phòng, file nào làm gì, sửa ở đâu. Không lặp lại luật game (xem `CLAUDE.md` mục 6) hay giả định (xem `ASSUMPTIONS.md`).

## 1. Nguyên tắc nền

1. **Neo số R0**: mỗi số hiển thị mang tên cột/KPI của game = số R0 trong sheet × (model kịch bản ÷ model baseline). Không đổi quyết định nào → đúng từng ô sheet (ROI −7,68%). Code: `src/model/anchor.ts`, và các `cell(...)`/`ratio(...)` trong `supplyChain.ts`, `purchasing.ts`, `finance.ts`. Ngoại lệ: overflow kho không thấp hơn cận dưới vật lý (tồn TB vượt số chỗ × €3 × 130 ngày), vì neo tỷ lệ làm overflow quá nhỏ khi cắt mạnh số chỗ (ASSUMPTIONS 37).
2. **Hàm thuần**: `simulate(inputs, data, est?) → Results` trong `src/model/simulate.ts`, không đụng DOM, chạy lại toàn bộ mỗi lần đổi một ô (vài ms).
3. **Ba loại số**: luật (định mức Info Center, `rules.ts`), mô hình hiệu chỉnh R0 (`calibration.ts`), ước lượng (hệ số trong `COEFFS` / `EST` ở `assumptions.ts`, có nguồn, trạng thái, nơi dùng). Trên giao diện có badge tương ứng.
4. **Dữ liệu chỉ từ Excel**: `scripts/build-data.ts` đọc `data/TFC_Round0.xlsx` theo tiêu đề cột → `src/data/round0.json`. Không gõ tay số vào code.

## 2. Luồng tính trong `simulate()`

```
inputs (4 phòng) + data (round0.json)
  │
  ├─ simulateOps (ops.ts)              ← dùng: SC (SS/lot NL, interval TP), Purchasing (NCC, quality, trade unit, lead time),
  │    │                                  Sales (promotion → nhu cầu, trade unit khách → giờ soạn hàng)
  │    ├─ sản xuất từng SKU: nhu cầu × hệ số promotion, interval → mẻ, máy trộn (mẻ tối thiểu/tối đa)
  │    ├─ dây chuyền: run, changeover (SMED), breakdown (chất lượng bao bì, PM, training, tolerance), overtime, plan adherence
  │    ├─ componentFlows/componentRisk (supplyChain.ts): lượng dùng, cỡ đơn (≥ 1 trade unit), tồn NL, tỷ lệ thiếu → availability NL
  │    ├─ kho NL / kho TP / tank yard: replay 130 ngày tab 11, co giãn theo cỡ lô → đỉnh, overflow, giờ công, thời vụ
  │    └─ chi phí Ops từng dòng
  ├─ anchorOps (anchor.ts)             → số Ops hiển thị (neo R0)
  ├─ simulateSupplyChain (supplyChain.ts) ← dùng Ops thô
  │    ├─ tồn NL/TP (giá trị, tuần), availability NL hiển thị
  │    ├─ SL TP dự kiến từng SKU: thiếu hàng (SS, interval) + plan adherence (phần thiếu NL: độ dốc hồi quy R0 × 0,65; phần capacity:
  │    │   mức thiếu KHÔNG do NL × ((1 − adherence capacity mới) ÷ (1 − R0))^COEFFS.capacitySlopeB/C — hiệu chỉnh official R1 10/12)
  │    └─ obsolete theo tuổi tồn (C2): tuổi cho phép = 20 tuần × (1 − shelf life; vòng thử: khách cao nhất, vòng chính thức: trung bình theo lượng bán, ASSUMPTIONS 70); σ tuổi × (chu kỳ ÷ R0)^0,35
  ├─ simulateSales (sales.ts)          ← dùng SL TP từng SKU + ô hợp đồng Sales
  │    ├─ SL khách (pieces / order lines / orders) → mức thiếu so với SL hứa → penalty (neo từng khách, COEFFS.penaltyShortfallExponent)
  │    ├─ contracted = R0 × lượng promotion × CI ÷ CI R0 (CI = số game nhập, hoặc hệ số COEFFS = 0)
  │    └─ phải thu (AR) = revenue ÷ 26 × payment term khách; phí phân phối theo pallet
  ├─ simulatePurchasing (purchasing.ts) ← dùng lượng mua từ Ops, revenue
  │    └─ purchase value = giá cơ bản × CI × lượng + phí vận chuyển; phải trả (AP) theo start payment term
  ├─ simulateFinance (finance.ts)      → P&L từng dòng (nhãn nguồn LINE_BASIS), Investment, ROI
  └─ conservative                      → ROI "thận trọng" (SL = min phương án B, C)
```

## 3. Các phòng tác động lẫn nhau ở đâu trong code

| Quyết định | Đi qua | Đến |
|---|---|---|
| SC: safety stock / lot size NL | `componentFlows`, `componentRisk` | tồn & kho NL (Ops), availability → plan adherence → SL → penalty (Sales), số chuyến → phí vận chuyển (Purchasing), Stock (Finance) |
| SC: interval / SS TP | `opsCore` (mẻ, changeover), `productRisk` | giờ dây chuyền (Ops), tồn & kho TP, obsolete/scrap, SL |
| Purchasing: NCC, trade unit, quality | `activeSupplier` | lead time/reliability → availability; quality → hỏng máy; trade unit → cỡ đơn, cách chứa (pallet/tank) |
| Ops: ca, SMED, PM, training, speed | `opsCore` | plan adherence → SL → penalty (Sales) |
| Ops: pallet locations, FTE | replay theo ngày | overflow, thời vụ (Finance) |
| Sales: promotion | `demandBySku`, `promoFactor` | sản xuất, tồn, mua NL, doanh thu |
| Sales: shelf life | `requiredShelfLife`; vòng chính thức thêm `neoR2.ts` (`shelf`, `shelfBy`, `shelfOwn`) | tuổi tồn cho phép → obsolete; mức giao từng khách; ba khách hứa khác nhau → cảnh báo `sales-shelf-split` |
| Sales: SL hứa / SL type | `simulateSales` | penalty; gợi ý SS TP (SC) |
| Sales: payment term | `simulateSales` (AR) | Investment |
| Sales: trade unit, deadline | `customerPicking`; cảnh báo | giờ soạn hàng kho TP (deadline: chỉ cảnh báo); deadline → SL khách (`deadlineShortage`, 0,15 điểm/giờ sau 12.00, ước lượng — ASSUMPTIONS 45) |
| Sales: shortage rule | `neoR2.ts` (vòng chính thức) | mức giao từng khách khi thiếu hàng; vòng thử: chưa mô hình, chỉ ghi nhận + cảnh báo |
| Ops R2: thêm dây chuyền / máy trộn, gán SKU | `lineSettings`, `lineOfSku` (`machines.ts`) → vòng `lines` / `mixers` trong `opsCore` | giờ & ca từng dây chuyền → plan adherence SKU → SL (SC, Sales); phí năm, lương ca, investment (Finance) |
| Sales R2: category management | `soldTo` → `promoFactor` = 0 | nhu cầu SKU → sản xuất, changeover, NL, tồn, doanh thu; SL hứa / shelf life chỉ khách còn mua |
| Purchasing R2: dual sourcing | `secondarySupplier` → `componentRisk.dual` | availability NL → plan adherence → SL; mua ở NCC phụ (Purchase value), số chuyến (Inbound), phí NCC phụ (Indirect mới) |

- Nhãn "← do SC đổi lot size" trên giao diện: bảng `DRIVERS` trong `src/ui/trace.ts`.
- Cảnh báo liên phòng ban (phòng gây ra → phòng bị ảnh hưởng → dòng ROI): `src/model/warnings.ts`.
- KPI dashboard 4 phòng như game: `src/model/kpi.ts`.

## 4. Đồng bộ nhóm (Firebase)

- `src/sync/controller.ts`: bản chung, ghi trễ 500 ms, nhật ký, snapshot; chỉ bỏ qua "tiếng vọng" của lần ghi trong phiên (theo `rev`) — sửa lỗi F5 ngày 26/11.
- `src/sync/sanitize.ts` (ghép dữ liệu nhận về lên baseline), `src/sync/limits.ts` (giới hạn ô) **phải khớp** `firestore.rules` (có test). Đổi rules → chạy `scripts/test-rules.mjs` trên emulator (`npm install --no-save firebase-tools @firebase/rules-unit-testing@4`) và nhắc người dùng Publish.
- Mã đội không bao giờ ghi vào repo.

## 5. Test quan trọng

| Test | Kiểm |
|---|---|
| `tests/sheet-fidelity.test.ts` | Đọc thẳng Excel, baseline = đúng từng ô sheet. Đỏ thì không push. |
| `tests/calibration.test.ts` | Model thô so với R0 (CLAUDE.md mục 7) |
| `tests/coeffs.test.ts` | Mỗi hệ số COEFFS có nguồn, `usedIn` khớp code |
| `tests/finance-m4.test.ts` | Đẳng thức P&L/ROI ở nhiều kịch bản, dòng giữ R0 không đổi |
| `tests/directions.test.ts`, `sales*.test.ts`, `purchasing.test.ts`, `review-fixes.test.ts` | Hướng tác động từng quyết định |
| `tests/sync.test.ts`, `tests/shortage-rule.test.ts` | Đồng bộ, F5, rules |
| `tests/fuzz-invariants.test.ts` | 500 bộ ngẫu nhiên trong khoảng nhập game: mọi số hữu hạn, CI ≥ 0, contracted ≥ 0, phạt ≤ trần 0,30 |
| `tests/production-tool.test.ts` | Tái tạo tool production interval của game (158/158 dòng) + bằng chứng vì sao model không đổi theo tool |
| `tests/limits-game.test.ts`, `tests/r2-pur-ci.test.ts` | Khoảng nhập web = sheet game; bảng CI R2 đọc đủ dòng |

Lệnh: `npm run verify` = đọc Excel → toàn bộ test → build `dist/index.html` (chép sang `docs/` cho GitHub Pages).

## 6. Muốn thử nhanh nhiều kịch bản

Viết test tạm trong `tests/zz-*.test.ts` (gọi `baselineInputs`, `simulate`, `defaultTerms`), chạy `npx vitest run tests/zz-x.test.ts`, **xóa khi xong**. Ví dụ bộ quyết định Round 1 đã nộp: xem `ROUND1_ANALYSIS.md` mục 1.

## 7. Giới hạn đã biết

- **Official R2 (11/12, ASSUMPTIONS 46):** bộ R2 đang nhập dựng bằng `src/model/officialR2.ts` (từ `src/data/official/round2.json`). Máy trộn + dây chuyền mở, đổi máy 0 €. Promotion: CI từ bảng Negotiate R2 (`promotionCiDelta` trong `ciLookup.ts`), nhu cầu điểm giữa khoảng [ước lượng], model giả định forecast đổi theo nhu cầu (game không tự đổi → cảnh báo `r2-forecast`). **Forecast** (11/12, ASSUMPTIONS 47): `simulate()` gọi `forecastEffect()` (`src/model/forecast.ts`) trước Ops / SC → bộ quyết định với SS TP, SS / lot NL hiệu dụng khi forecast ≠ nhu cầu (chỉ khi `data.forecasting` có; không lệch → đúng `inputs`). 12/12 (ASSUMPTIONS 49): đã có nhiều dây chuyền / máy trộn + gán SKU (`machines.ts`, vòng `lines` / `mixers` trong `opsCore`; 1 dây chuyền → tổng = đúng dây chuyền đó), category management (`sales.ts` `soldTo` → `promoFactor` = 0), dual sourcing (`secondarySupplier` → `componentRisk.dual` → availability NL; `simulatePurchasing(…, dual)` → giá, vận chuyển, phí Indirect). So tool game: model run/changeover cao hơn ~4%, cùng thứ tự máy (`tests/official-r2-data.test.ts`). 12/12 (ASSUMPTIONS 50): `productionTool.ts` = công thức tool (chỉ để hiển thị, không vào model); dual sourcing đi vào `opsCore` qua `rmIn` (đơn phụ → dòng đơn / pallet nhận kho NL) và `simulatePurchasing` (`dualShare`, vận chuyển NCC chính × (1 − phần phụ)); trần phạt ở `sales.ts` áp cả nhánh dự phòng; `activeSupplier().ciGameVsTable` báo ô CI game lệch bảng.
- **Official R1 (10/12, `OFFICIAL_R1_ANALYSIS.md`):** backtest ROI 22,38% (số NCC thật) / 22,15% (đoán NCC) vs game 22,53% (`tests/backtest-official-r1.test.ts`). Còn lệch: SL theo khách (SAVE thấp nhất trong game, model không phân biệt → thưởng SAVE +41k), obsolete KPI 4,0 vs 1,9%, adherence 91,1 vs 94,0%, Stock +43k (cỡ đơn NL, giá trị TP/đơn vị), overflow kho TP −11k. Hai hệ số (mũ obsolete theo interval, trọng số overtime) bị trial kẹt — xem phân tích mục 6.
- Trial (chi tiết ở `ROUND1_BACKTEST.md` mục 9.3):
- Đã hiệu chỉnh theo 2 điểm (R0 + R1, 27/11): backtest R1 ROI 5,36% (nhập số NCC thật) / 5,12% (đoán NCC) vs game 5,04%. Test: `tests/backtest-r1.test.ts`; dữ liệu R1: `src/data/round1.json` (`scripts/build-data-r1.ts`), bộ quyết định R1: `src/model/round1.ts`.
- Còn lệch: phí FTL PET (pallet/xe 30 trong sheet vs ≈ 27 suy ra), hỏng máy thấp hơn game, thời vụ kho NL thấp, SL pieces C-power cao.
- Hệ số mới chỉ có 1–2 điểm dữ liệu: thưởng SL, dao động kho NL, phân tán tuổi tồn.
- Chưa mô hình: CI khi đổi điều khoản (hệ số = 0), shortage rule, frozen period, promotion horizon, hạn dùng NL, sản xuất bù hàng hủy, Energy/Water/Other/Interest (giữ R0).
