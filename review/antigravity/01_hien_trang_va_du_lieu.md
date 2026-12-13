# 01 — Hiện trạng repo & Kiểm định dữ liệu Official Round 0 / Phương án Round 1

> **Vai trò:** Phản biện độc lập (chỉ đọc repo, chỉ ghi trong `review/`).  
> **Quy ước nguồn số liệu:**  
> - `[game]` = số đọc trực tiếp từ `data/official/TFC_Official_R0.xlsx`, `data/official/TFC_Official_R1.xlsx`, `data/official/R1_Sales_negotiate_them.csv` (ghi rõ file + tab + dòng).  
> - `[model]` = số chạy từ `npm run verify`, `scripts/eval.ts`, hoặc đọc từ `src/data/official/round0.json` / `src/model/`.  
> - `[suy luận]` = tính toán/đối chiếu logic từ số `[game]` và `[model]`.

---

## 1. Kết quả `npm install`, `npm run verify` và `scripts/eval.ts` (Bước 2)

### 1.1 `npm install` và `npm run verify`
- `npm install`: chạy thành công (`up to date in 4s`) `[model]`.
- `npm run verify` (gồm `npm run data`, `vitest run`, `tsc --noEmit && vite build` và copy `dist/index.html` → `docs/index.html`):
  - **Build dữ liệu:** hoàn tất `round0.json` (trial), `round1.json`, `history.json`, `round2.json`, và `src/data/official/round0.json` (ROI R0 official `-24.14%`, OP `-1034494`, Investment `4284753`) `[model]`.
  - **Unit test:** **`521 / 521` test PASS** trên **`28 / 28` file test** (`Test Files 28 passed (28)`, `Tests 521 passed (521)`) `[model]`.
  - **Build:** `tsc --noEmit` và `vite build` (`dist/index.html` `1,399.68 kB`) thành công `[model]`.
  - *Lưu ý:* do chạy `npm run verify`, git working tree có các file build/data được sinh lại (`dist/index.html`, `docs/index.html`, `src/data/history.json`, `src/data/official/round0.json`, `src/data/round0.json`, `src/data/round1.json`, `src/data/round2.json`); không có sửa đổi mã nguồn nào ngoài `review/`.

### 1.2 Nguyên văn kết quả `scripts/eval.ts`
Lệnh chạy trên Windows PowerShell (tương đương `OFFICIAL=1 npx tsx scripts/eval.ts "$(cat notes/round1_official_patch.json)"` vì `scripts/eval.ts` hỗ trợ nhận trực tiếp đường dẫn file `.json`):

```powershell
$env:OFFICIAL = '1'; npx tsx scripts/eval.ts notes/round1_official_patch.json
```

Nguyên văn output `[model]`:

```text
=== GỐC = OFFICIAL R0 (= Round 1 đang nhập, chưa sửa)
ROI -24.14% (thận trọng -24.14%; SL trượt 1 / 2 điểm: -38.56% / -55.51%) | ΔROI vs gốc R0-model 0.00 điểm | OP -1.034.494 | Investment 4.284.753 | Revenue 2.664.022
Điểm phòng: Purchasing 1.0237 (= gốc) | Operations 50.05% (= gốc) | Sales 2.664.022 (= gốc) | Supply Chain 546.970 (= gốc)
SL khách (order lines): Super 87.40% (hứa 90.00%, phạt -158.819); Convi 88.60% (hứa 90.00%, phạt -114.943); SAVE 85.90% (hứa 90.00%, phạt -681.982)
Adherence 74.00% | Obsolete 11.00% | Cube NL 79.50% TP 93.30% | Availability NL 99.14% | Tăng ca 19.3 h/tuần | Overflow NL 4.826 TP 53.212 | Thời vụ kho NL 18.051 TP 37.026
Tuổi tồn TP tối đa: Orange 1L 5.0/5.0, C-power 1L 5.0/5.0, Mango 1L 5.0/5.0, Orange PET 5.0/5.0, C-power PET 5.0/5.0, Mango PET 5.0/5.0 | Mẻ trộn C-power PET 18122 L
Cảnh báo đỏ: không
=== R1 chính thức — phương án chốt (lệnh 2, 03/12/2026, có thí nghiệm E3b/E5/E6)
ROI 18.52% (thận trọng 16.95%; SL trượt 1 / 2 điểm: 17.74% / 16.63%) | ΔROI vs gốc R0-model 42.66 điểm | OP 673.634 | Investment 3.637.769 | Revenue 3.858.872
Điểm phòng: Purchasing 0.9310 (tốt hơn gốc) | Operations 27.53% (tốt hơn gốc) | Sales 3.858.872 (tốt hơn gốc) | Supply Chain 435.992 (tốt hơn gốc)
SL khách (order lines): Super 95.80% (hứa 92.00%, thưởng 27.715); Convi 95.69% (hứa 92.00%, thưởng 34.684); SAVE 95.75% (hứa 92.00%, thưởng 65.596)
Adherence 89.93% | Obsolete 6.24% | Cube NL 80.57% TP 82.48% | Availability NL 100.00% | Tăng ca 2.0 h/tuần | Overflow NL 2.302 TP 1.892 | Thời vụ kho NL 12.113 TP 33.498
Tuổi tồn TP tối đa: Orange 1L 3.6/6.4, C-power 1L 3.5/6.4, Mango 1L 5.0/6.4, Orange PET 3.6/6.4, C-power PET 4.5/6.4, Mango PET 4.1/6.4 | Mẻ trộn C-power PET 11602 L
Cảnh báo đỏ: không
```

---

## 2. Kiểm dữ liệu Official: đối chiếu Excel với `src/data/official/round0.json` (Bước 3)

Kiểm tra độc lập bằng script trong `review/antigravity/` (`audit_official.mjs`, `audit_complete.mjs`, `check_market_and_model.ts`) đọc trực tiếp `data/official/TFC_Official_R0.xlsx`, `data/official/TFC_Official_R1.xlsx` và `data/official/R1_Sales_negotiate_them.csv` bằng thư viện `xlsx`.

### 2.1 Bảng đối chiếu chi tiết (79 chỉ số quan trọng + quét toàn bộ 450 dòng CI)

| Nhóm | Chỉ tiêu | Nguồn `[game]` (File + Tab + Dòng) | Giá trị Excel `[game]` | Giá trị `round0.json` `[model]` | Khớp? | Ghi chú / Lệch |
|---|---|---|---|---|---|---|
| Finance P&L | ROI | `TFC_Official_R0.xlsx` `R0_Finance!R3` | `-0.2414` (`-24.14%`) | `-0.24143608744774786` | Lệch làm tròn | Game in 4 chữ số thập phân; JSON lưu `OP / Investment` (`-1034494 / 4284753`) `[suy luận]` |
| Finance P&L | Realized revenue (tổng) | `TFC_Official_R0.xlsx` `R0_Finance!R4` | `2,664,023` | `totals.realizedRevenue = 2,664,023` | Khớp tổng, **lệch dòng con 1 €** | Tổng 6 dòng con `Doanh thu` trong `finance.lines` = `2,664,022` (`eval.ts` R0 in `2.664.022`) `[model]` `[suy luận]` |
| Finance P&L | Contracted sales – Super / Convi / SAVE | `TFC_Official_R0.xlsx` `R0_Finance!R6–R8` | `751,932` / `849,623` / `2,018,211` (dòng R5 ghi `3,619,767`) | `751,932` / `849,623` / `2,018,211` | Khớp dòng con | Tổng 3 khách = `3,619,766`, lệch `1 €` so với dòng `R5` (`3,619,767`) `[suy luận]` |
| Finance P&L | Penalty SL – Super / Convi / SAVE | `TFC_Official_R0.xlsx` `R0_Finance!R11–R13` | `-158,819` / `-114,943` / `-681,982` | `-158,819` / `-114,943` / `-681,982` | Khớp | Tổng `-955,744` khớp dòng `R9–R10` `[game]` |
| Finance P&L | Gross margin | `TFC_Official_R0.xlsx` `R0_Finance!R14` | `409,469` | `409,469` | Khớp | Khớp `2,664,022 - 2,254,553` (trong Excel `2,664,023 - 2,254,553` lẽ ra `409,470`) `[suy luận]` |
| Finance P&L | Purchase value | `TFC_Official_R0.xlsx` `R0_Finance!R16` | `1,484,330` | `1,484,330` | Khớp | Tổng 5 NCC khớp `1,484,330` |
| Finance P&L | Production costs | `TFC_Official_R0.xlsx` `R0_Finance!R22` | `770,223` | `770,223` | Khớp | Gồm `Flexible manpower 137,000` (`R25`), `Outsourcing 66,950` (`R26`) khớp |
| Finance P&L | Indirect cost | `TFC_Official_R0.xlsx` `R0_Finance!R29` | `1,443,963` | `1,443,963` | Khớp tổng, **lệch 2 nhóm con ±1 €** | `Space` R38 = `348,037` vs tổng 4 dòng con `348,038` (`+1`); `Admin` R52 = `111,443` vs tổng 5 dòng con `111,442` (`-1`, do `Outbound` R57 = `9,788` vs `1,068+8,719 = 9,787`) `[suy luận]` |
| Finance P&L | Overflow RM / FG | `TFC_Official_R0.xlsx` `R0_Finance!R40, R42` | `4,826` / `53,212` | `4,826` / `53,212` | Khớp | |
| Finance P&L | Costs of scrap | `TFC_Official_R0.xlsx` `R0_Finance!R44` | `60,384` | `60,384` | Khớp | |
| Finance P&L | Distribution costs | `TFC_Official_R0.xlsx` `R0_Finance!R60` | `223,076` | `223,076` | Khớp `R0_Finance` | Lệch `1 €` so với tổng 3 khách ở `R0_Sales_customer` (`46,495+35,380+141,202 = 223,077`) `[suy luận]` |
| Finance P&L | Interest | `TFC_Official_R0.xlsx` `R0_Finance!R61` | `31,896` | `31,896` | Khớp | |
| Finance P&L | Operating profit | `TFC_Official_R0.xlsx` `R0_Finance!R62` | `-1,034,494` | `-1,034,494` | Khớp | |
| Finance P&L | Investment (Tổng / Fixed / Stock / Machines / Payment terms) | `TFC_Official_R0.xlsx` `R0_Finance!R63–R67` | `4,284,753` / `2,500,000` / `546,970` / `812,500` / `425,283` | `4,284,753` / `2,500,000` / `546,970` / `812,500` / `425,283` | Khớp | |
| Sales 3 khách | Super: CI gốc / Attained CI / SL pieces / SL OL / Revenue | `R0_Sales_decisions!R12`, `R0_Sales_customer!R3` | `0.9442` / `0.745` / `0.897` / `0.874` / `593,113` | `0.9442` / `0.745` / `0.897` / `0.874` / `593,113` | Khớp `R0_Sales_*`, **lệch `AN_Customer`** | `AN_Customer!R5` ghi SL OL = `0.875` (`+0.001`), Shipments/wk = `4.9` (vs `5` ở `R0_Sales_customer!R3`); `R1_Sales_negotiate!R4` Calculate gốc = `0.9443` |
| Sales 3 khách | Convi: CI gốc / Attained CI / SL pieces / SL OL / Revenue | `R0_Sales_decisions!R21`, `R0_Sales_customer!R4` | `0.901` / `0.779` / `0.907` / `0.886` / `734,680` | `0.901` / `0.779` / `0.907` / `0.886` / `734,680` | Khớp | `AN_Customer!R8` ghi Shipments/wk `3.2` vs `3` ở `R0_Sales_customer!R4` |
| Sales 3 khách | SAVE: CI gốc / Attained CI / SL pieces / SL OL / Revenue | `R0_Sales_decisions!R30`, `R0_Sales_customer!R5` | `0.8878` / `0.588` / `0.89` / `0.859` / `1,336,230` | `0.8878` / `0.588` / `0.89` / `0.859` / `1,336,230` | Khớp | `AN_Customer!R11` ghi Shipments/wk `10.6` vs `11` ở `R0_Sales_customer!R5` |
| Sales 3 khách | Distribution cost: Super / Convi / SAVE | `R0_Sales_customer!R3–R5` | `46,495` / `35,380` / `141,202` | `46,495` / `35,380` / `141,202` | Khớp | Tổng `223,077` (lệch `1 €` với `R0_Finance!R60`) |
| Purchasing 5 NCC | Tight (Pack): reliability / rejection / purchaseValue / transport / orderSize | `R0_Pur_supplier!R3–R4` | `0.918` / `0.035` / `140,517` / `8,059` / `990,851` | `0.918` / `0.035` / `140,517` / `8,059` / `990,851` | Khớp | |
| Purchasing 5 NCC | L'astique (PET): reliability / rejection / purchaseValue / transport / orderSize | `R0_Pur_supplier!R5–R6` | `0.903` / `0.039` / `386,096` / `183,507` / `1,280,137` | `0.903` / `0.039` / `386,096` / `183,507` / `1,280,137` | Khớp | |
| Purchasing 5 NCC | Laranja Grande (Orange): reliability / rejection / purchaseValue / transport / orderSize | `R0_Pur_supplier!R7–R8` | `0.986` / `0.012` / `731,238` / `112,584` / `240,557` | `0.986` / `0.012` / `731,238` / `112,584` / `240,557` | Khớp | |
| Purchasing 5 NCC | Bio Mango (Mango): reliability / rejection / purchaseValue / transport / orderSize | `R0_Pur_supplier!R9–R10` | `0.935` / `0.089` / `131,319` / `9,428` / `21,141` | `0.935` / `0.089` / `131,319` / `9,428` / `21,141` | Khớp | |
| Purchasing 5 NCC | Dose (Vitamin C): reliability / rejection / purchaseValue / transport / orderSize | `R0_Pur_supplier!R11–R12` | `0.98` / `0.064` / `95,160` / `3,941` / `3,430` | `0.98` / `0.064` / `95,160` / `3,941` / `3,430` | Khớp | |
| Dây chuyền & Máy trộn | Swiss Fill 1: run / changeover / breakdown / unused / overtime / outsourced | `R0_Ops_mixing_bottling!R4`, `AN_Bottling_line!R5` | `112.1` / `7.3` / `16.8` / `7.9` / `19.3` / `4.7` | `112.1` / `7.3` / `16.8` / `7.9` / `19.3` / `4.7` | Khớp `R0_Ops_*`, **lệch `AN_Bottling_line`** | `AN_Bottling_line!R5` ghi breakdown = `17` (`+0.2 h/tuần`) `[game]` |
| Dây chuyền & Máy trộn | Swiss Fill 1: Start-up loss / Plan adherence | `R0_Ops_mixing_bottling!R4` | `5,603` / `0.74` | `5,603` / `0.74` | Khớp | |
| Dây chuyền & Máy trộn | Fruitmix MQ: cleaningShare / avgLotL | `R0_Ops_mixing_bottling!R7` | `0.075` / `11,504` | `0.075` / `11,504` | Khớp `R0_Ops_*`, **lệch `AN_Mixers`** | `AN_Mixers!R4` ghi cleaning = `0.076` (`+0.001`) `[game]` |
| Kho NL / TP | Kho NL: capacity / usage / utilization / overflow / hoursPerWeek | `R0_Ops_warehousing!R3` | `1,700` / `1,351` / `0.795` / `0.009` / `72` | `1,700` / `1,351` / `0.795` / `0.009` / `72` | Khớp | |
| Kho NL / TP | Kho TP: capacity / usage / utilization / overflow / hoursPerWeek | `R0_Ops_warehousing!R6` | `1,200` / `1,119` / `0.933` / `0.122` / `144` | `1,200` / `1,119` / `0.933` / `0.122` / `144` | Khớp | |
| Tồn & Avail NL | Pack / PET / Orange / Mango / Vit C availability | `R0_SC_component!R3–R7` | `1` / `1` / `0.991` / `0.953` / `0.997` | `1` / `1` / `0.991` / `0.953` / `0.997` | Khớp `R0_SC_*`, **lệch `AN_Component`** | `AN_Component!R7` ghi Mango availability = `0.954` (`+0.001`) `[game]` |
| Tồn & Avail NL | Stock value 5 NL: Pack / PET / Orange / Mango / Vit C | `R0_SC_component!R3–R7` | `28,851` / `77,277` / `149,314` / `21,487` / `18,617` | `28,851` / `77,277` / `149,314` / `21,487` / `18,617` | Khớp | Tổng `295,546` |
| Obsolete & Tồn TP 6 SKU | `Fressie Orange 1 liter` (`Orange 1L`): obsolete / stockValue | `R0_SC_product!R4` | `0.125` / `102,745` | `0.125` / `102,745` | Khớp `R0_SC_*`, **lệch `AN_Product`** | `AN_Product!R14` ghi stockValue `102,745.4` (`-0.4`) `[game]` |
| Obsolete & Tồn TP 6 SKU | `Fressie Orange/Mango 1 liter` (`Mango 1L`): obsolete / stockValue | `R0_SC_product!R5` | `0.101` / `9,503` | `0.101` / `9,503` | Khớp `R0_SC_*`, **lệch `AN_Product`** | `AN_Product!R17` ghi `9,503.4` (`-0.4`) `[game]` |
| Obsolete & Tồn TP 6 SKU | `Fressie Orange/Mango+C 1L` (`C-power 1L`): obsolete / stockValue | `R0_SC_product!R6` | `0.114` / `45,178` | `0.114` / `45,178` | Khớp `R0_SC_*`, **lệch `AN_Product`** | `AN_Product!R20` ghi `45,177.6` (`+0.4`) `[game]` |
| Obsolete & Tồn TP 6 SKU | `Fressie Orange PET` (`Orange PET`): obsolete / stockValue | `R0_SC_product!R7` | `0.097` / `62,642` | `0.097` / `62,642` | Khớp `R0_SC_*`, **lệch `AN_Product`** | `AN_Product!R5` ghi `62,641.8` (`+0.2`) `[game]` |
| Obsolete & Tồn TP 6 SKU | `Fressie Orange/C-power PET` (`C-power PET`): obsolete / stockValue | `R0_SC_product!R8` | `0.078` / `9,413` | `0.078` / `9,413` | Khớp `R0_SC_*`, **lệch `AN_Product`** | `AN_Product!R8` ghi `9,413.3` (`-0.3`) `[game]` |
| Obsolete & Tồn TP 6 SKU | `Fressie Orange/Mango PET` (`Mango PET`): obsolete / stockValue | `R0_SC_product!R9` | `0.099` / `21,943` | `0.099` / `21,943` | Khớp `R0_SC_*`, **lệch `AN_Product`** | `AN_Product!R11` ghi `21,942.7` (`+0.3`) `[game]` |
| CI Negotiate Khách | Super: SL `92%` / `86%` / `99%` / Shelf `65%` / PT `1` | `R1_Sales_negotiate!R17, R21, R5`, `R1_Sales_negotiate_them.csv!R2, R7` | `1.0043` / `0.7763` / `1.1043` / `0.8543` / `0.9349` | `1.0043` / `0.7763` / `1.1043` / `0.8543` / `0.9349` | Khớp | Toàn bộ 90/90 dòng `R1_Sales_negotiate` + 18 điểm CSV khớp (`salesCi: 105`, `salesBase` 3 khách) |
| CI Negotiate Khách | Convi: SL `92%` / `86%` / `99%` / Shelf `65%` / PT `1` | `R1_Sales_negotiate!R57, R61, R45`, `R1_Sales_negotiate_them.csv!R9, R14` | `0.9725` / `0.6920` / `1.0990` / `0.8710` / `0.8974` | `0.9725` / `0.692` / `1.099` / `0.871` / `0.8974` | Khớp | `salesBase[Convi] = 0.901` |
| CI Negotiate Khách | SAVE: SL `92%` / `86%` / `99%` / Shelf `65%` / PT `1` | `R1_Sales_negotiate!R97, R101, R85`, `R1_Sales_negotiate_them.csv!R16, R21` | `0.9483` / `0.7008` / `1.0748` / `0.8578` / `0.8858` | `0.9483` / `0.7008` / `1.0748` / `0.8578` / `0.8858` | Khớp | `salesBase[SAVE] = 0.8878` |
| CI Negotiate NCC | Tight (Pack): `PT=8` / `FTL` / `rel=87%` | `R1_Pur_negotiate!R17, R6, R19` | `0.9872` / `0.9774` / `0.9654` | `0.9872` / `0.9774` / `0.9654` | Khớp | Toàn bộ 360/360 dòng hợp lệ của 22 NCC khớp; 10 dòng `rel=100%` (CI `~2.77–3.27`) bị lọc bỏ có chủ đích |
| CI Negotiate NCC | Transparant (PET): niêm yết / `High` / `FTL` / `PT=8` / `rel=93%` | `R1_Pur_negotiate!R206–207, R210, R221, R223` | `1.0100` / `1.0120` / `1.0060` / `1.0168` / `0.9950` | `1.01` / `1.012` / `1.006` / `1.0168` / `0.995` | Khớp | Lưu ý `ciTables.purchasing` lưu dòng niêm yết (`base`) với `value = ""` |
| CI Negotiate NCC | Squeeze (Orange): niêm yết / `IBC` / `2 days` / `PT=8` / `rel=88%` | `R1_Pur_negotiate!R229, R233, R235, R244, R246` | `0.9660` / `0.9700` / `0.9620` / `0.9711` / `0.9510` | `0.966` / `0.97` / `0.962` / `0.9711` / `0.951` | Khớp | |
| CI Negotiate NCC | Bio Mango (Mango): niêm yết / `High` / `PT=8` / `rel=98%` | `R1_Pur_negotiate!R71–72, R86, R90` | `0.9410` / `0.9810` / `0.9461` / `0.9440` | `0.941` / `0.981` / `0.9461` / `0.944` | Khớp | |
| CI Negotiate NCC | C Plus Plus (Vit C): niêm yết / `Middle` / `IBC` / `2 days` / `PT=8` / `rel=90%` | `R1_Pur_negotiate!R319, R321–322, R325, R334, R336` | `0.7320` / `0.7520` / `0.7310` / `0.7302` / `0.7388` / `0.7170` | `0.732` / `0.752` / `0.731` / `0.7302` / `0.7388` / `0.717` | Khớp | |

### 2.2 Tổng hợp mọi chỗ lệch (kể cả làm tròn)
1. **Lệch cộng dòng con trong `R0_Finance` (1 €):**
   - `Contracted sales revenue`: dòng tổng `R5` = `3,619,767`, nhưng tổng 3 khách (`R6+R7+R8`) = `3,619,766` `[game]`. Kéo theo `Realized revenue` (`R4`) game in `2,664,023`, còn `round0.json` `finance.lines` cộng ra `2,664,022` (lệch `1 €`, làm `eval.ts` R0 hiện `Revenue 2.664.022`) `[model]`.
   - `Space` (`R38`): `348,037` vs tổng 4 dòng con = `348,038` (`+1 €`); `Administration costs` (`R52`): `111,443` vs tổng 5 dòng con = `111,442` (`-1 €`, do `Outbound` `R57` `9,788` vs `1,068+8,719=9,787`). Hai lệch triệt tiêu nhau nên tổng `Indirect cost` vẫn bằng `1,443,963` `[suy luận]`.
   - `Distribution costs`: `R0_Finance!R60` = `223,076`, tổng 3 khách ở `R0_Sales_customer!R3–R5` = `223,077` (`+1 €`).
2. **Lệch giữa các tab `R0_*` và tab `AN_*` (Analysis):**
   - `Super SL order lines`: `0.874` (`R0_Sales_customer!R3`, JSON dùng) vs `0.875` (`AN_Customer!R5`).
   - `Shipments per week`: `5 / 3 / 11` (`R0_Sales_customer!R3–R5`, JSON dùng) vs `4.9 / 3.2 / 10.6` (`AN_Customer!R5, R8, R11`).
   - `Swiss Fill 1 Breakdown`: `16.8` (`R0_Ops_mixing_bottling!R4`, JSON dùng) vs `17` (`AN_Bottling_line!R5`).
   - `Fruitmix MQ Cleaning time`: `0.075` (`R0_Ops_mixing_bottling!R7`, JSON dùng) vs `0.076` (`AN_Mixers!R4`).
   - `Mango availability`: `0.953` (`R0_SC_component!R6`, JSON dùng) vs `0.954` (`AN_Component!R7`).
   - `Stock value` 6 SKU TP: `R0_SC_product` ghi số nguyên (tổng `251,424`, JSON dùng để khớp `295,546 + 251,424 = 546,970 = R0_Finance!R65`) vs `AN_Product` ghi 1 số lẻ thập phân (tổng `251,424.2`, lệch từng SKU `±0.2` đến `±0.4 €`).
   - `Production batches` 6 SKU: `8.6–8.7` (`R0_SC_product`, JSON dùng) vs làm tròn `9` cả 6 SKU (`AN_Product`).
   - `Order lines per week` 6 SKU: số nguyên `3, 2, 3, 6, 3, 4` (`R0_Sales_product`, JSON dùng) vs `3.5, 1.8, 2.6, 5.5, 3.4, 3.8` (`AN_Product`).
   - `Fressie Orange/Mango PET` unit price: `0.205` (`R0_Sales_product!R8`, JSON dùng) vs `0.206` (`AN_Product!R11`).
3. **Lệch CI giữa màn hình agreements và Calculate gốc:**
   - `Super`: màn hình agreements (`R0_Sales_decisions!R12`) = `0.9442` (`sales.contracts[Super].contractIndex`), nhưng `Negotiate → Calculate` khi không đổi gì (`R1_Sales_negotiate!R4`) ra `0.9443` (`ciTables.salesBase["Super"]`) `[game]`.
4. **Điểm `100% reliability` trong `R1_Pur_negotiate`:**
   - Có 10 dòng `Agreed reliability = 100.0` cho CI nhảy bất thường `~2.77–3.27` `[game]`; `round0.json` đã lọc bỏ hoàn toàn (`360` dòng sạch khớp `100%` với Excel) `[model]`.

---

## 3. Kiểm bảng điền game (Mục 8 `notes/round1_official_phuong_an.md`) vs Patch & `meta.skuNames` (Bước 4)

### 3.1 Ánh xạ khóa nội bộ (`meta.skuNames` trong `round0.json`) vs thứ tự màn hình game
| Thứ tự màn hình game (`R1_SC_decisions`) | Tên thật trong game (`meta.skuNames`) | Khóa nội bộ (`patch`) | Thứ tự trong bảng mục 8 (`phuong_an.md`) |
|---|---|---|---|
| Dòng 1 (`R14–R15`) | `Fressie Orange 1 liter` | `Orange 1L` | Dòng 1 (`4` ngày / `2.8` tuần) |
| **Dòng 2 (`R16–R17`)** | **`Fressie Orange/Mango 1 liter`** | **`Mango 1L`** | **Dòng 3** (`15 (giữ)` / `2 (giữ)`) |
| **Dòng 3 (`R18–R19`)** | **`Fressie Orange/Mango+C 1L`** | **`C-power 1L`** | **Dòng 2** (`5` ngày / `2.5` tuần) |
| Dòng 4 (`R20–R21`) | `Fressie Orange PET` | `Orange PET` | Dòng 4 (`8` ngày / `2 (giữ)`) |
| Dòng 5 (`R22–R23`) | `Fressie Orange/C-power PET` | `C-power PET` | Dòng 5 (`10` ngày / `2.5` tuần) |
| Dòng 6 (`R24–R25`) | `Fressie Orange/Mango PET` | `Mango PET` | Dòng 6 (`10` ngày / `2.1` tuần) |

### 3.2 Các chỗ tên SKU / ô dễ nhập nhầm
1. **Lỗi đảo thứ tự 2 dòng gần giống tên ở bảng `Supply Chain > product` (nguy cơ cao nhất):**
   - Trong bảng mục 8 (`notes/round1_official_phuong_an.md` dòng 308–313), dòng 2 là **`Fressie Orange/Mango+C 1L`** (`5` ngày / `2.5` tuần) và dòng 3 là **`Fressie Orange/Mango 1 liter`** (`15 (giữ)` / `2 (giữ)`).
   - Nhưng trên màn hình game (`R1_SC_decisions!R16–R19`, `R0_SC_decisions!R13–R14`, `R0_San_pham!R4–R5`), dòng 2 là **`Fressie Orange/Mango 1 liter`** và dòng 3 mới là **`Fressie Orange/Mango+C 1L`**! Hai tên giống nhau gần như hoàn toàn (`Fressie Orange/Mango ...`), chỉ khác `+C 1L` vs `1 liter`. Nếu người nhập điền theo thứ tự dòng từ trên xuống mà không soi kỹ đuôi tên sẽ điền ngược toàn bộ thông số giữa 2 SKU này `[game]` `[suy luận]`.
   - Ngoài ra, khóa nội bộ `C-power 1L` (trong `patch` và nhiều bảng phân tích) lại tương ứng với **`Fressie Orange/Mango+C 1L`** (không có chữ `"C-power"` trong tên game, khác với bên PET có chữ `"C-power"` trong `Fressie Orange/C-power PET`), cũng rất dễ nhầm khi đối chiếu chéo với `patch` hoặc web `[model]`.
2. **Dấu chấm hàng nghìn vs dấu chấm thập phân ở bảng `Operations`:**
   - Đầu mục 8 (dòng 276) dặn: *"Số nhập trong game dùng dấu chấm thập phân (2.5, không phải 2,5)"*.
   - Nhưng ngay dưới bảng Operations (dòng 283, 293) lại ghi `1.700 → 750` và **`1.200 → 1.450`**. Trong `patch`, giá trị là `750` và `1450`. Nếu người nhập gõ `1.450` vào ô `Number of pallet locations` (kho TP) trong game, dấu `.` có thể bị hiểu thành `1.45` hoặc lỗi nhập liệu; phải nhập **`1450`** (không có dấu chấm) `[suy luận]`.
3. **Khác tên nhãn lựa chọn giữa `patch` và màn hình game:**
   - `Preventive maintenance`: bảng mục 8 ghi **`A little`** (đúng với dropdown `None | A little | A lot` trong `R1_Ops_decisions!R13`), còn `patch` ghi `"Minimal"`. Nếu người nhập nhìn `patch`/web mà tìm `"Minimal"` trong game sẽ không thấy.
   - `Pack 1L` vs `Pack`: mục 8 ghi `Pack 1L` (đúng với `R1_SC_decisions!R3`), `patch` dùng khóa `"Pack"`.
   - `Order deadline`: mục 8 ghi `17.00`, `12.00`, `20.00`, còn game hiển thị `17.00 pm`, `12.00 pm`, `20.00 pm` (`R1_Sales_decisions`) — các ô này giữ nguyên nên rủi ro thấp.
4. **Lệch `0.0001` ở `CI kỳ vọng` của `Super` và thao tác sửa trước khi `Deal`:**
   - Mục 8 (dòng 332) ghi CI kỳ vọng `Super` = **`0.9318`** (khớp output model: `0.9442 - 0.0124 = 0.9318` `[model]`). Tuy nhiên trong `R1_Sales_negotiate!R4`, khi bấm `Calculate` trên hợp đồng gốc `Super`, game trả `0.9443`, nên khi bấm `Calculate` trực tiếp trong game với `(92, 68, 1)` nhiều khả năng game sẽ hiện **`0.9319`** (`0.9443 - 0.0124`) `[suy luận]`. Cần biết trước để không tưởng nhầm nhập sai.
   - Với 3 NCC mới (`Transparant`, `Squeeze`, `C Plus Plus`), giá trị niêm yết trên `R1_Pur_market` khác hẳn điều khoản mục 8 (đã đối chiếu khớp dòng `R1_Pur_market`: `Transparant` niêm yết `Middle / Pallet / 1 day / PT 4 / 98% / CI 1.0100`; `Squeeze` `High / Tank / 1 day / PT 4 / 93% / CI 0.9660`; `C Plus Plus` `Poor / Drum / 4 hours / PT 4 / 95% / CI 0.7320`). Đặc biệt `C Plus Plus` và `Squeeze` phải sửa nhiều ô (kể cả `Trade unit`, `Delivery window`, `Quality`) trước khi bấm `Deal`.
5. **Các ô giữ nguyên R0 và mâu thuẫn trạng thái khóa `Bottling line`:**
   - `patch` chỉ liệt kê phần thay đổi (bỏ qua `Mango 1L`, bỏ qua `SS` của `Orange PET`, bỏ qua `rmInspection`, `Tight`/`Bio Mango`, `frozenPeriodWeeks`, `shortageRule`, `orderDeadline`, `tradeUnit`). Mục 8 đã ghi đủ các ô giữ nguyên này ngoại trừ 3 ô khóa Sales (`SL type`, `Promotional pressure`, `Promotion horizon`).
   - Mâu thuẫn chưa khép hẳn: `R1_Ops_decisions!R15` ghi dây chuyền `Swiss Fill 1` *"Có thể đổi sang: TopSpeed 1, MultiFlex 1, Swiss Fill 2 (nút Select, đang bật)"*, trong khi mục 8 ghi giữ `Swiss Fill 1` (theo kiểm tra Chrome 03/12 chỉ xem form Edit Line settings). Mục 12C của file phương án đã yêu cầu kiểm lại nút `Select`.

---

## 4. Tóm tắt bằng lời: Luồng tính ROI, thay đổi của R1 và giả định chi phối mạnh nhất (Bước 5)

### 4.1 Model tính ROI qua những mắt xích nào?
Model `simulate(inputs, data)` tính độc lập cho 1 round (`26` tuần = `130` ngày) theo nguyên tắc **neo vào R0**: mọi số hiển thị được nhân theo tỷ lệ giữa kết quả mô hình kịch bản với mô hình baseline (riêng `plan adherence` cộng dồn phần chênh, và `overflow` kho có sàn vật lý không nhỏ hơn `max(0, tồn TB − số chỗ) × €3 × 130 ngày`). Chuỗi tính đi qua 5 mắt xích:

1. **Từ quyết định Ops & SC đến năng lực dây chuyền, availability NL và chi phí Ops (`ops.ts`):**  
   Nhu cầu từng SKU (R0 × promotion) và `production interval` quyết định số lần `changeover` và lượng sản xuất (kể cả phần thừa nếu mẻ nhỏ hơn mức tối thiểu máy trộn). Cộng tốc độ dây chuyền (`increaseSpeed`), `SMED`, chất lượng bao bì (`Pack`, `PET`), `PM` và `training` ra tổng giờ cần chạy (`needHours`). Qua phân phối chuẩn biến động tải theo tuần (`loadCv`), model chia ra giờ rảnh (`unused`), tăng ca (`overtime`, đến `168` giờ/tuần) và thuê ngoài (`outsourced`, trên `168` giờ/tuần).  
   Song song, `componentFlows`/`componentRisk` tính cỡ đơn NL (làm tròn theo `trade unit`), số chuyến giao và độ lệch thời gian giao (từ `reliability`, `delivery window`, `lead time`, `intake time`) để ra **availability từng NL**. Sau đó `capacity adherence` (giảm theo tỷ lệ giờ gián đoạn gồm hỏng máy, changeover, PM, overtime, thuê ngoài nhân hệ số hiệu chỉnh `adherenceK = 0.679`) nhân với tích availability NL của SKU tạo thành **plan adherence**.  
   Cuối cùng, model replay chuỗi dao động 130 ngày của R0 (co giãn theo tỷ lệ tồn TB và cỡ lô/mẻ mới) để tính đỉnh pallet, phí `overflow`, giờ công kho và chi phí thời vụ.
2. **Từ Ops đến Service Level SKU, Obsolete và vòng lặp sản xuất bù (`supplyChain.ts`, `simulate.ts`):**  
   Mức tăng/giảm `SL pieces` từng SKU được tổng hợp từ 3 nguồn: (i) thiếu hụt chu kỳ theo `SS TP` (chặn phần `SS` vượt tuổi cho phép) và `interval`, (ii) thay đổi availability NL nhân độ dốc hồi quy R0 × `0.65`, và (iii) thay đổi năng lực dây chuyền qua hàm bão hòa mũ với độ dốc tại R0 là `0.5` (chính) hoặc `0.25` (thận trọng). Từ `SL pieces` quy ra `SL order lines`.  
   Song song, tuổi tồn lúc xuất (`Đều[SS, SS + chu kỳ] + σ hiệu chỉnh R0 × 4`) vượt quá tuổi cho phép `20 × (1 − shelf life cao nhất)` quyết định tỷ lệ **obsolete**. Nếu `obsolete` đổi so với R0, `simulate()` **chạy lại Ops + SC một vòng** với hệ số sản lượng `1 + Δobsolete` để phản ánh giờ máy và NL phải sản xuất bù hàng hủy.
3. **Từ lượng mua & điều khoản NCC đến Purchase value và Phải trả (`purchasing.ts`):**  
   Lượng mua hàng tuần × `basePrice × CI` (lấy từ bảng `R1_Pur_negotiate` cộng dồn + nội suy) cộng với phí vận chuyển (NCC cũ neo tỷ lệ R0, NCC mới tính thẳng từ cước theo chuyến + đơn vị/xe) ra `Purchase value`. Thay đổi thời hạn nợ thực (`payment term`, trừ `lead time / 5` nếu `"When ordering"`, cho phép âm) nhân giá trị mua/tuần tạo ra `ΔAP`.
4. **Từ SL SKU đến SL khách, Phạt/Thưởng và Doanh thu thực nhận (`sales.ts`):**  
   Mức thiếu từng khách được tính bằng bình quân gia quyền các SKU khách mua, khuếch đại qua hàm mũ `1.4` (`shortagePriorityShare = 0` nên shortage rule không làm đổi số). Khi `SL` đạt thấp hơn hứa, `attained CI` bị trừ gấp `2` lần độ sụt trên bảng `R1_Sales_negotiate` (neo R0 từng khách: Super `0.97`, Convi `0.96`, SAVE `0.77`); khi vượt hứa, `attained CI` được thưởng `½` độ tăng CI trên bảng. Tổng `Contracted sales + Penalty/Bonus` tạo thành `Realized revenue`, còn `Contracted sales / 26 × payment term` tạo ra `ΔAR`.
5. **Tổng hợp P&L, Investment và ROI (`finance.ts`):**  
   `Operating profit = Realized revenue − (Purchase value + Production costs) − Indirect cost` (một số dòng như `Energy`, `Water`, `Other`, `Contracted suppliers`, `Outbound order lines/orders` giữ nguyên R0; `Interest = 7.5% × Payment terms`). Chia `Operating profit` cho `Investment = Fixed + Machines + Stock (định giá lại theo giá mua NL mới) + Payment terms (R0 + ΔAR − ΔAP)` để ra **ROI** chính và **ROI thận trọng**.

### 4.2 Phương án R1 đổi gì so với R0?
- **Operations:** tăng ca `3 → 4` (`120 → 144` giờ/tuần), bật toàn bộ gói năng lực (`PM A little`, `Training Yes`, `SMED Yes`, `Increase speed Yes`); thu hẹp kho NL `1.700 → 750` chỗ, `3 → 2` FTE, rút `intake time` `5 → 3` ngày; mở rộng kho TP `1.200 → 1.450` chỗ, giảm `5 → 3` FTE. Giữ nguyên máy trộn và dây chuyền.
- **Supply Chain:** rút ngắn `production interval` 5/6 SKU từ `15` ngày xuống `4 / 5 / 8 / 10 / 10` ngày (giữ `Mango 1L` ở `15`) và tăng `SS TP` 4 SKU (`2 → 2.8 / 2.5 / 2.5 / 2.1` tuần) để vừa cắt obsolete vừa nâng SL. Giảm mạnh `lot size` của `PET` và `Orange` (`4 → 0.3` tuần) để giảm đỉnh tồn kho NL, kèm điều chỉnh `SS NL` cho 5 nguyên liệu (`2.5 / 1.4 / 3.9 / 4.5 / 4.2` tuần).
- **Purchasing:** thay 3/5 NCC để lấy giá/CI tốt hơn (`PET → Transparant`, `Orange → Squeeze`, `Vitamin C → C Plus Plus`), giữ `Tight` và `Bio Mango`; đẩy `payment term` cả 5 NCC lên `8` tuần; chuyển `Pack/PET` sang `FTL`, `Vit C` sang `Boat + IBC`; hạ `agreed reliability` tối đa `5` điểm (`87% / 93% / 88% / 90%`). Cài 2 thí nghiệm trên `Bio Mango` (`reliability 96 → 98%`, `quality Poor → High`).
- **Sales:** nâng `SL hứa` từ `90% → 92%` cả 3 khách (đặt mục tiêu hưởng thưởng thay vì bị phạt); hạ `shelf life` `75% → 68%` (`Super`, `SAVE`) và `65%` (`Convi`, thí nghiệm E5) để nới tuổi tồn cho phép từ `5 → 6.4` tuần; rút `payment term` cả 3 khách về `1` tuần để giải phóng vốn lưu động.

### 4.3 ROI kỳ vọng (`18.52%`) dựa vào giả định nào nhiều nhất?
1. **Chuỗi Năng lực → Plan adherence (`74% → 89.93%`) → SL khách (`~95.7–95.8%`) → Xóa phạt/Ăn thưởng (`+€1,08M`, ~24.4 điểm ROI):**  
   - **Độ dốc SL theo năng lực (`capacitySlopeB = 0.5`, chưa kiểm official):** Chỉ riêng giả định này kéo `ROI` từ `14.40%` (nếu độ dốc `0.1`) lên `18.52%`. Ở official, R0 thiếu SL nhiều hơn trial và `adherenceSlSlope` giữa 6 SKU chỉ có `R² = 0.37` (lệch nhiều so với `0.95` ở trial), nên việc ngoại suy `capacitySlopeB = 0.5` là điểm dễ gãy nhất `[model]` `[suy luận]`. Nếu SL thật thấp hơn model `4–5` điểm, ROI lao dốc qua vách phạt xuống `+6.99%` rồi `−3.35%` `[model]`.
   - **Khuếch đại SL khách (`customerShortageExp = 1.4`) và Thưởng `½` độ tăng CI (`+€127,995`):** Cả hai chưa kiểm bằng kết quả official; nếu thưởng chỉ phẳng `0.675%` như mô hình cũ hoặc `⅓` theo mentor, ROI mất `1.18–2.83` điểm `[model]`.
2. **Mô hình Obsolete theo tuổi tồn (`obsoleteAgeSpreadScale = 4`) & giả định "obsolete không làm giảm SL":**  
   Việc giảm `interval` + hạ `shelf life` giúp `obsolete` giảm từ `11.0% → 6.24%` (tiết kiệm scrap lẫn giờ máy sản xuất bù). Nếu độ nhạy phân tán tuổi tồn là `×8`, ROI tụt `2.54` điểm xuống `15.98%` `[model]`. Ngược lại, game có cơ chế hàng hết hạn bị hủy làm thiếu hàng thêm hay không vẫn chưa được mô hình hóa.
3. **Các giả định vận hành & hợp đồng riêng lẻ ở official:**  
   - **Phí hủy hợp đồng NCC = `0`:** Nếu game tính phí hủy khi đổi 3 NCC lớn hơn mức hòa vốn (`€8.729 / €78.645 / €30.763`), phần lợi `+5.9` điểm từ Purchasing sẽ bị ăn mòn.
   - **Cỡ đơn NL (`orderOffsetWeeks`) & dao động kho NL (`rmLotDispersionExp = 0.5`) khi cắt chỗ kho `1.700 → 750`:** Khi đặt `lot size = 0.3` tuần cho `Orange`, model vẫn tính cỡ đơn `47,491 L` (~1 tuần nhu cầu) nhờ cộng offset R0 (`~0.6–0.9` tuần), còn nếu game đặt đơn nhỏ hơn (giao dày hơn), chi phí nhận hàng, đơn hàng, vận chuyển và dao động kho sẽ khác mạnh.
   - **Thời vụ kho TP giảm khi cắt FTE `5 → 3` (`€37,026 → €33,498`):** Ở R0 có `5` FTE (`200` giờ cố định/tuần, dùng `144` giờ/tuần), thời vụ kho TP là `€37,026` `[game]`; khi phương án cắt xuống `3` FTE (`120` giờ cố định/tuần, đúng bằng trung bình `120` giờ/tuần, `35` ngày vượt), model chỉ tính `€33,498` `[model]` (thấp hơn cả lúc có 5 FTE, và khác hẳn Excel đội `€72k` được nêu ở `REVIEW_BRIEF.md`).
   - **Reliability NCC mới đoán từ trung vị R0** (chưa kiểm chứng, đặc biệt `Squeeze` có `free capacity 5%`) và **Payment terms / Interest được âm** (`−€110,724` / `−€8,304`, góp `0.77` điểm ROI).

---

## 5. Danh sách câu hỏi cần kiểm ở các bước phản biện tiếp theo

1. **Nghịch lý thời vụ kho TP (`ops.ts` + `anchor.ts`):** Vì sao giảm `fgFte` từ `5 → 3` (`200 → 120` giờ cố định/tuần) lại làm `Outbound flexible manpower` **giảm** từ `€37,026` (R0) xuống `€33,498` (R1), trong khi `daysAboveFixed` tăng từ `18 → 35` ngày? Có phải `hoursDaily()` / `anchorOps()` làm méo phần dao động hoặc neo sai tỷ lệ khi `fgFte` giảm? (Kiểm `ops.ts:302-398` và `anchor.ts:39-60`, so với Excel đội `€72k`).
2. **Độ dốc năng lực (`capacitySlopeB = 0.5`) vs `R² = 0.37` ở official:** Vì sao hồi quy 6 SKU ở official R0 giữa `planAdherence` và `slPieces` chỉ đạt `R² = 0.37` (so với `0.95` ở trial)? Xem lại số liệu 6 SKU R0: hầu như mọi SKU (kể cả `Orange 1L` có availability `99.1%`) đều tụt SL về `83–90%` — điều này phản ánh nút thắt dây chuyền rất nặng ở R0, nhưng khi mở khóa dây chuyền lên `89.9%` adherence, hàm mũ với độ dốc `0.5` có quá lạc quan so với `0.1` trong Excel của đội (`TFC_Model_R0_-_R1.xlsx`)?
3. **Cơ chế `orderOffsetWeeks` cho lot size cực nhỏ (`0.3` tuần):** Khi đặt `lot size = 0.3` tuần cho `Orange` (IBC `1,000 L`) và `PET`, thực tế game có cộng thêm ~`0.63–0.88` tuần như model không, hay `offset` ở R0 thực chất là hệ quả của `lead time` / làm tròn / lịch đặt hàng? Nếu `Orange` thực tế giao theo `0.3` tuần (`~15–16` IBC/lần, `~86` chuyến thay vì `26.9` chuyến), chi phí vận chuyển (`€250/chuyến` + `IBC`), giờ nhận hàng kho NL (`750` chỗ, `2` FTE) và phí đơn hàng sẽ đội lên bao nhiêu?
4. **Tác động chưa mô hình của `frozen period = 3 tuần` (`15` ngày làm việc) khi `interval` giảm xuống `4–5` ngày:** Với `Orange 1L` (`interval 4 ngày`) và `C-power 1L` (`interval 5 ngày`) trong khi `frozen = 15 ngày`, kế hoạch sản xuất bị khóa trước 3–4 chu kỳ; kết hợp với `SS NL` thấp ở `PET (1.4)` và `Pack (2.5)`, rủi ro giao trễ NCC hoặc biến động nhu cầu không kịp điều chỉnh lịch sản xuất có làm sụt `plan adherence` và tăng `obsolete` hơn model dự báo không?
5. **Chênh lệch `changeover` (~20%) và nguồn gốc `7.3` giờ/tuần ở R0:** Tại sao model thô chỉ ra `6.0` giờ/tuần (`2 lần/tuần × 3 giờ`) còn game là `7.3` giờ/tuần? Nếu tỷ lệ thực tế cao hơn `20%` (tức `4.2` lần/tuần × `~3.65` giờ trước SMED → `~10.7–12.9` giờ sau SMED), kết hợp với việc không mô hình `order deadline`, tác động lên giờ dây chuyền (và giờ thuê ngoài) thực tế là bao nhiêu?
6. **Hệ số neo phạt của `SAVE` (`×0.77`) và thưởng `½` khi `SAVE` vượt SL:** Tại sao `SAVE` ở R0 bị phạt nhẹ hơn công thức `×2` (`tỷ lệ thật ≈ 1.55`), và khi `SAVE` đạt `95.75% > 92%` ở R1, liệu phần thưởng của `SAVE` có bị thu hẹp tương tự hay giữ đúng `½`?
7. **`Payment terms` và `Interest` âm trong Finance:** Theo luật/Info Center và các round trial trước, khi `AR − AP` âm (`−€110,724`), `Interest` của TFC có thực sự trở thành thu nhập tài chính (`−€8,304`) và làm `Investment` giảm xuống dưới `Fixed + Machines + Stock` không, hay có chặn dưới `0`?
8. **Chênh lệch với `notes/team_excel/TFC_Model_R0_-_R1.xlsx` (`−19.4%` vs `18.52%`) và câu hỏi `Select` dây chuyền:** Cụ thể từng dòng P&L và Investment giữa bảng Excel của đội với model web lệch nhau ở đâu ngoài độ dốc `SL` và thời vụ kho TP? Và kết quả kiểm tra nút `Select` dây chuyền (`R1_Ops_decisions!R15` vs Chrome 03/12) thực tế trên game thế nào?
