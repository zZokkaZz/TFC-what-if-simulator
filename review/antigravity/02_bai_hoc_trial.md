# Đánh giá độc lập 2 round trial & bài học cho vòng chính thức

> **Phạm vi & nguồn số liệu:** Độc lập tính toán bằng script trong `review/antigravity/` đọc trực tiếp từ 4 file Excel game thật ([TFC_Round0.xlsx](file:///g:/code/TFC-check/data/TFC_Round0.xlsx), [TFC_Round1.xlsx](file:///g:/code/TFC-check/data/TFC_Round1.xlsx), [TFC_Round2.xlsx](file:///g:/code/TFC-check/data/TFC_Round2.xlsx), [TFC_Analysis_R-2_R2.xlsx](file:///g:/code/TFC-check/data/TFC_Analysis_R-2_R2.xlsx)) và đối chiếu với mô hình hiện hành tại [assumptions.ts](file:///g:/code/TFC-check/src/model/assumptions.ts).
> **Quy ước nhãn nguồn:** `[game]` = đọc trực tiếp từ Excel game (kèm file + tab + dòng); `[model]` = kết quả chạy simulator hoặc đọc từ code hiện hành; `[suy luận]` = ước lượng/tổng hợp tính ra từ số `[game]`/`[model]`.

---

## 1. Bảng tổng hợp số game thật R0 → R1 → R2 (Trial)

### 1.1. Tài chính & Vốn đầu tư (P&L và Investment)

| Chỉ tiêu | R0 | R1 | R2 | Δ R0→R1 | Δ R1→R2 | Nguồn `[game]` |
|---|---:|---:|---:|---:|---:|---|
| **ROI (%)** | −7,68% | 5,04% | 9,17% | +12,72 đ | +4,13 đ | `R0/2_Finance` R3; `R1/R1_Finance` R3; `R2/R2_Finance` R5 |
| **Operating profit (€)** | −306.505 *(game −306.503)* | 200.194 | 324.727 | +506.697 | +124.533 | `R0/2_Finance` R48; `R1/R1_Finance` R67; `R2/R2_Finance` R70 |
| **Investment (€)** | 3.989.513 | 3.971.406 | 3.539.750 | −18.108 | −431.656 | `R0/2_Finance` R53; `R1/R1_Finance` R68; `R2/R2_Finance` R71 |
| — Fixed | 2.500.000 | 2.500.000 | 2.500.000 | 0 | 0 | `R0/2_Finance` R49; `R1/R1_Finance` R69; `R2/R2_Finance` R72 |
| — Stock | 321.424 | 286.794 | 220.046 | −34.630 | −66.748 | `R0/2_Finance` R50; `R1/R1_Finance` R70; `R2/R2_Finance` R73 |
| — Machines | 802.500 | 802.500 | 802.500 | 0 | 0 | `R0/2_Finance` R51; `R1/R1_Finance` R71; `R2/R2_Finance` R74 |
| — Payment terms | 365.589 | 382.112 | 17.204 | +16.523 | −364.908 | `R0/2_Finance` R52; `R1/R1_Finance` R72; `R2/R2_Finance` R75 |
| **Contracted sales (€)** | 2.628.963 | 2.628.963 | 2.666.285 | 0 | +37.322 | `R0/2_Finance` R4–6; `R1/R1_Finance` R5; `R2/R2_Finance` R7 |
| **Bonus / Penalties SL (€)** | −322.708 | +17.977 | −47.723 | +340.685 | −65.700 | `R0/2_Finance` R7–9; `R1/R1_Finance` R9; `R2/R2_Finance` R11 |
| — Food & Groceries | −252.766 | +9.200 | −22.669 | +261.966 | −31.869 | `R0/2_Finance` R7; `R1/R1_Finance` R11; `R2/R2_Finance` R13 |
| — LAND Market | −46.360 | +4.075 | −4.317 | +50.435 | −8.392 | `R0/2_Finance` R8; `R1/R1_Finance` R12; `R2/R2_Finance` R14 |
| — Dominick's | −23.582 | +4.702 | −20.737 | +28.285 | −25.439 | `R0/2_Finance` R9; `R1/R1_Finance` R13; `R2/R2_Finance` R15 |
| **Realized revenue (€)** | 2.306.255 | 2.646.940 | 2.618.562 | +340.685 | −28.378 | `R0/2_Finance` R10; `R1/R1_Finance` R4; `R2/R2_Finance` R6 |
| **Purchase value (€)** | 911.618 *(game 911.617)* | 858.846 | 839.777 | −52.771 | −19.070 | `R0/2_Finance` R16; `R1/R1_Finance` R16; `R2/R2_Finance` R18 |
| **Production costs (€)** | 491.489 | 453.064 | 429.194 | −38.425 | −23.870 | `R0/2_Finance` R22; `R1/R1_Finance` R24; `R2/R2_Finance` R26 |
| — Flex bottling (€) | 66.670 | 28.704 | 6.271 | −37.966 | −22.434 | `R0/2_Finance` R19; `R1/R1_Finance` R27; `R2/R2_Finance` R29 |
| **Gross margin (€)** | 903.148 | 1.335.030 | 1.349.592 | +431.881 | +14.562 | `R0/2_Finance` R24; `R1/R1_Finance` R14; `R2/R2_Finance` R16 |
| **Indirect cost (€)** | 1.209.653 *(game 1.209.651)* | 1.134.836 | 1.024.865 | −74.816 | −109.971 | `R0/2_Finance` R47; `R1/R1_Finance` R30; `R2/R2_Finance` R32 |
| — Overflow RM (€) | 35.423 | 15.694 | 4.537 | −19.730 | −11.157 | `R0/2_Finance` R31; `R1/R1_Finance` R41; `R2/R2_Finance` R43 |
| — Outsourcing tank yard (€) | 25.282 | 21.228 | 16.903 | −4.054 | −4.325 | `R0/2_Finance` R32; `R1/R1_Finance` R42; `R2/R2_Finance` R44 |
| — Overflow FG (€) | 607 | 2.970 | 8.309 | +2.363 | +5.339 | `R0/2_Finance` R34; `R1/R1_Finance` R44; `R2/R2_Finance` R46 |
| — Costs of scrap (€) | 40.203 | 37.242 | 24.220 | −2.961 | −13.022 | `R0/2_Finance` R35; `R1/R1_Finance` R46; `R2/R2_Finance` R48 |
| — Inbound flex (€) | 6.753 | 17.809 | 24.820 | +11.057 | +7.011 | `R0/2_Finance` R37; `R1/R1_Finance` R50; `R2/R2_Finance` R52 |
| — Outbound flex (€) | 3.725 | 14.836 | 14.369 | +11.111 | −467 | `R0/2_Finance` R39; `R1/R1_Finance` R53; `R2/R2_Finance` R55 |
| — Distribution costs (€) | 192.114 | 192.114 | 191.021 | 0 | −1.093 | `R0/2_Finance` R45; `R1/R1_Finance` R62; `R2/R2_Finance` R64 |
| — Project costs (Train/SMED/Speed) | 0 | 14.000 | 29.000 | +14.000 | +15.000 | `R1/R1_Finance` R63–65; `R2/R2_Finance` R65–68 |
| — Interest (€) | 27.419 | 28.658 | 1.290 | +1.239 | −27.368 | `R0/2_Finance` R46; `R1/R1_Finance` R66; `R2/R2_Finance` R69 |

*(Ghi chú làm tròn `[game]`: ở `R2_Finance` R77, tổng Purchase value cộng từng NCC là `839.776` vs tổng dòng `839.777` [lệch 1€]; tổng Indirect cấp 2 là `1.024.864` vs `1.024.865` [lệch 1€].)*

---

### 1.2. Khách hàng & Thành phẩm (SL, Obsolete, Tồn kho TP, Adherence theo SKU)

| Khách hàng | R0 | R1 | R2 | Nguồn `[game]` |
|---|---:|---:|---:|---|
| **Food & Groceries** — Hứa SL OL / Contr CI | 95% / 1,0085 | 95% / 1,0085 | 96% / 1,0199 | `R0/6_Sales` R4; `R1/R1_Sales_decisions` R3; `R2/R2_Sales_decisions` R3 |
| — Attained CI / Revenue (€) | 0,8121 / 1.045.136 | 1,0156 / 1.307.102 | 1,0023 / 1.289.914 | `Analysis/Customer` R4–6; `R0/6_Sales` R10; `R1/R1_Sales_customer` R3; `R2/R2_Sales_customer` R3 |
| — SL pieces / **SL OL** / SL orders | 94,81% / **91,17%** / 85,50% | 96,60% / **95,88%** / 93,11% | 96,15% / **95,42%** / 92,25% | `Analysis/Customer` R4–6 *(hiển thị 1 số lẻ ở R0/R1/R2)* |
| **LAND Market** — Hứa SL OL / Contr CI | 95% / 0,9615 | 95% / 0,9615 | 96% / 0,9668 | `R0/6_Sales` R5; `R1/R1_Sales_decisions` R4; `R2/R2_Sales_decisions` R4 |
| — Attained CI / Revenue (€) | 0,8911 / 586.461 | 0,9677 / 636.896 | 0,9602 / 631.976 | `Analysis/Customer` R9–11; `R0/6_Sales` R11; `R1/R1_Sales_customer` R4; `R2/R2_Sales_customer` R4 |
| — SL pieces / **SL OL** / SL orders | 94,38% / **92,05%** / 86,85% | 96,98% / **96,70%** / 94,41% | 96,31% / **95,56%** / 92,86% | `Analysis/Customer` R9–11 |
| **Dominick's** — Hứa SL OL / Contr CI | 95% / 1,0166 | 95% / 1,0166 | 97% / 1,0445 | `R0/6_Sales` R6; `R1/R1_Sales_decisions` R5; `R2/R2_Sales_decisions` R5 |
| — Attained CI / Revenue (€) | 0,9823 / 674.658 | 1,0234 / 702.942 | 1,0143 / 696.672 | `Analysis/Customer` R14–16; `R0/6_Sales` R12; `R1/R1_Sales_customer` R5; `R2/R2_Sales_customer` R5 |
| — SL pieces / **SL OL** / SL orders | 96,75% / **93,19%** / 91,18% | 98,70% / **97,35%** / 96,53% | 96,34% / **94,65%** / 93,14% | `Analysis/Customer` R14–16 |

| SKU | Quyết định Int(ngày)/SS(tuần) R0→R1→R2 | SL pieces (R0→R1→R2) | SL OL (R0→R1→R2) | Obsolete % (R0→R1→R2) | Stock tuần / € (R0→R1→R2) | SKU Adh % (R0→R1→R2) | Nguồn `[game]` |
|---|---|---|---|---|---|---|---|
| **Orange 1L** | 10/3 → 10/3 → 7/2,5 | 93,38 → 96,08 → 97,32 | 92,13 → 95,69 → 97,00 | 8,44 → 9,08 → 4,51 | 3,17/49.522 → 3,38/51.439 → 3,07/44.962 | 82,94 → 89,49 → 93,17 | `Analysis/Product` R4–6; `R1_SC_decisions` R16; `R2_SC_decisions` R13 |
| **C-power 1L** | 10/3 → 10/3 → 13/2 | 83,84 → 96,67 → 94,15 | 80,27 → 95,71 → 93,27 | 7,14 → 9,05 → 6,19 | 2,54/7.466 → 3,22/9.146 → 2,75/7.363 | 69,80 → 89,49 → 93,17 | `Analysis/Product` R9–11; `R1_SC_decisions` R17; `R2_SC_decisions` R14 |
| **Mango 1L** | 10/3 → 10/2,5 → 10/2 | 97,40 → 97,60 → 95,75 | 97,00 → 97,13 → 95,21 | 8,83 → 6,95 → 3,49 | 3,34/37.556 → 3,21/34.463 → 2,74/28.132 | 82,88 → 89,49 → 85,61 | `Analysis/Product` R14–16; `R1_SC_decisions` R18; `R2_SC_decisions` R15 |
| **Orange PET** | 10/3 → 10/2,5 → 7/2 | 98,05 → 98,32 → 96,94 | 97,55 → 98,14 → 96,63 | 8,19 → 6,18 → 1,27 | 3,38/49.505 → 3,29/43.001 → 2,68/34.006 | 83,33 → 89,69 → 93,84 | `Analysis/Product` R19–21; `R1_SC_decisions` R19; `R2_SC_decisions` R16 |
| **C-power PET** | 10/3 → 10/3 → 15/2,5 | 83,57 → 95,62 → 93,70 | 80,60 → 94,41 → 93,79 | 5,50 → 8,08 → 12,43 | 2,32/5.761 → 3,07/7.004 → 3,16/7.130 | 70,12 → 89,69 → 93,84 | `Analysis/Product` R24–26; `R1_SC_decisions` R20; `R2_SC_decisions` R17 |
| **Mango PET** | 10/3 → 10/2,5 → 10/2,5 | 97,11 → 97,86 → 95,01 | 96,11 → 97,14 → 94,39 | 8,00 → 5,86 → 5,74 | 3,22/22.539 → 3,08/19.349 → 2,98/18.663 | 83,27 → 89,69 → 86,22 | `Analysis/Product` R29–31; `R1_SC_decisions` R21; `R2_SC_decisions` R18 |

*(Tổng giá trị tồn TP `[game]`: R0 `172.349 €` [`R0/7_Supply Chain` R40] → R1 `164.402 €` [`R1_SC_product` R3–8] → R2 `140.256 €` [`R2_SC_product` R4–9].)*

---

### 1.3. Sản xuất (Bottling line, Mixer) & Kho bãi (RM/FG/Tank yard)

| Chỉ số Operations | R0 | R1 | R2 | Nguồn `[game]` |
|---|---:|---:|---:|---|
| **Quyết định line / ca / PM / Train / SMED / Speed** | SF2 / 2 ca / None / No / No / No | SF2 / 2 ca / A little / Yes / Yes / No | SF2 / 2 ca / A little / Yes / Yes / **Yes** | `R0/5_Ops` R9–14; `R1_Ops_decisions` R13–18; `R2_Ops_decisions` R12–17 |
| **Run time (h/tuần | %)** | 62,59h \| 78,24% | 62,25h \| 77,81% | 54,88h \| 68,61% | `Analysis/Bottling line` R4–6 *(bảng màn hình: 62,6 / 62,2 / 54,9)* |
| **Changeover (h/tuần | %)** | 12,10h \| 15,13% | 9,45h \| 11,81% | 9,88h \| 12,35% | `Analysis/Bottling line` R4–6 *(R2 màn hình: 9,9h / 12,3%)* |
| **Breakdown (h/tuần | %)** | 10,85h \| 13,56% | 4,71h \| 5,88% | 4,27h \| 5,34% | `Analysis/Bottling line` R4–6 *(R2 màn hình: 4,3h)* |
| **Unused capacity (h/tuần | %)** | 3,94h \| 4,92% | 7,73h \| 9,67% | 11,93h \| 14,92% | `Analysis/Bottling line` R4–6 |
| **Overtime (h/tuần | %)** | 9,39h \| 11,74% | 4,04h \| 5,05% | 0,88h \| 1,10% | `Analysis/Bottling line` R4–6 |
| **Production plan adherence (%)** | **78,72%** *(78,7%)* | **89,59%** *(89,6%)* | **91,09%** *(91,1%)* | `Analysis/Bottling line` R4–6; `R0/5_Ops` R45; `R1_OpsM` R3; `R2_OpsM` R3 |
| **Start-up loss (€/round)** / Mixer clean / avgLot | 8.435 / 14,49% / 11.022 L | 7.812 / 14,61% / 11.013 L | 8.599 / 15,48% / 10.903 L | `Analysis/Bottling line` R4–6; `Analysis/Mixers` R4–6 |
| **Kho NL (Cap / FTE / Intake)** | 900 / 5 / 5d | 800 / 3 / 5d | 500 / 2 / 1d | `R0/5_Ops` R5–7; `R1_Ops_decisions` R9–11; `R2_Ops_decisions` R8–10 |
| — Usage / Util / Overflow % | 840,5 / 93,39% / 10,81% | 694,1 / 86,77% / 5,80% | 375,7 / 75,14% / 3,10% | `Analysis/Warehouse` R4–6 |
| — Giờ công/tuần / Flex FTE / Tank-days/tuần | 73,8h / 0,15 / 29 td | 73,8h / 0,41 / 23 td | 64,0h / 0,57 / 16 td | `Analysis/Warehouse` R4–6; `R0/5_Ops` R29; `R1_OpsW` R4; `R2_OpsW` R4 |
| **Kho TP (Cap / FTE)** | 1.500 / 4 | 1.350 / 3 | 1.100 / 3 | `R0/5_Ops` R15–16; `R1_Ops_decisions` R20–21; `R2_Ops_decisions` R19–20 |
| — Usage / Util / Overflow % | 1.061,1 / 70,74% / 0,15% | 1.085,2 / 80,39% / 0,70% | 956,5 / 86,95% / 2,23% | `Analysis/Warehouse` R14–16 |
| — Giờ công/tuần / Flex FTE | 99,8h / 0,09 | 101,7h / 0,34 | 102,7h / 0,33 | `Analysis/Warehouse` R14–16 |

---

### 1.4. Purchasing & Nguyên liệu (Availability, Reliability hứa vs thực, Tồn kho NL)

| NL | Round | NCC (Quality, Window, TU, FreeCap, Cert) | Agreed Rel | Actual Rel | Chênh | Rejection | Avail NL | Tồn (tuần / €) | SS / Lot (w) | Nguồn `[game]` |
|---|---|---|---:|---:|---:|---:|---:|---|---|---|
| **Pack** | R0 | Mono (High, 4h, Pal, 18%, ✕) | 95,0% | 92,30% | −2,70 đ | 3,63% | 99,53% | 4,25w / 17.553€ | 2 / 4 | `Analysis/Comp` R4; `Sup` R4; `R0/4_Pur` R4,22 |
| | R1 | Mono (High, 4h, Pal, 18%, ✕) | 95,0% | 92,44% | −2,56 đ | 3,61% | 99,79% | 5,23w / 21.570€ | 3 / 4 | `Analysis/Comp` R5; `R1_SC_dec` R5; `R1_PurD` R3 |
| | R2 | Mono (High, 4h, **FTL**, 18%, ✕) | **90,0%** | **79,13%** | **−10,87 đ** | 3,80% | 99,05% | 4,43w / 17.426€ | 2,5 / 3 | `Analysis/Comp` R6; `R2_SC_dec` R3; `R2_PurD` R3 |
| **PET** | R0 | Trio (Poor, 1d, Pal, 3%, ✕) | 94,0% | 84,11% | −9,89 đ | 5,89% | 99,49% | 4,15w / 46.566€ | 2 / 4 | `Analysis/Comp` R9; `R0/4_Pur` R5,28 |
| | R1 | **Philyp** (Mid, 1d, FTL, 5%, ✓) | 98,0% | 96,36% | −1,64 đ | 3,79% | 100,00% | 3,40w / 32.903€ | 2 / 2 | `Analysis/Comp` R10; `R1_PurD` R4; `R1_SC_dec` R6 |
| | R2 | Philyp (Mid, 1d, FTL, 5%, ✓) | **93,0%** | **86,62%** | **−6,38 đ** | 3,99% | 100,00% | 1,79w / 17.092€ | 1,5 / **0,3** | `Analysis/Comp` R11; `R2_PurD` R4; `R2_SC_dec` R4 |
| **Orange** | R0 | Miami (High, 1d, Tank, 38%, ✓) | 98,0% | 97,76% | −0,24 đ | 1,03% | 99,29% | 4,53w / 70.610€ | 2 / 4 | `Analysis/Comp` R14; `R0/4_Pur` R6,32 |
| | R1 | Miami (High, 1d, Tank, 38%, ✓) | 98,0% | 97,83% | −0,17 đ | 0,94% | 99,64% | 3,45w / 53.570€ | 2 / 2 | `Analysis/Comp` R15; `R1_PurD` R5; `R1_SC_dec` R7 |
| | R2 | **Medina** (Mid, 4h, Tank, 20%, ✓) | **91,0%** *(niêm 96)* | **87,48%** | **−3,52 đ** | **2,58%** | 99,93% | 2,34w / 35.230€ | 2 / **0,5** | `Analysis/Comp` R16; `R2_PurD` R5; `R2_SC_dec` R5 |
| **Mango** | R0 | NO8DO (High, 1d, IBC, 4%, ✓) | 96,0% | 93,69% | −2,31 đ | 0,49% | 100,00% | 4,45w / 13.983€ | 2 / 4 | `Analysis/Comp` R19; `R0/4_Pur` R7,37 |
| | R1 | NO8DO (High, 1d, IBC, 4%, ✓) | 96,0% | 93,54% | −2,46 đ | 0,57% | 99,99% | 4,52w / 13.962€ | 2 / 4 | `Analysis/Comp` R20; `R1_PurD` R6; `R1_SC_dec` R8 |
| | R2 | **Tampa** (Mid, **1w**, IBC, **2%**, ✕) | **91,0%** *(niêm 93)* | **76,18%** | **−14,82 đ** | **2,14%** | **94,15%** | 3,48w / 9.824€ | 2,5 / 3 | `Analysis/Comp` R21; `R2_PurD` R6; `R2_SC_dec` R6 |
| **Vit C** | R0 | Seitan (High, 1d, Drum, 50%, ✕) | 90,0% | 81,46% | −8,54 đ | 1,20% | **84,26%** | 4,18w / 364€ | 2 / 4 | `Analysis/Comp` R24; `R0/4_Pur` R8,42 |
| | R1 | **SYI** (High, 4h, IBC, 29%, ✕) | 98,0% | **98,22%** | +0,22 đ | 0,00% | 100,00% | 7,43w / 387€ | 4 / 4 | `Analysis/Comp` R25; `R1_PurD` R7; `R1_SC_dec` R9 |
| | R2 | SYI (High, 4h, IBC, 29%, ✕) | **93,0%** | **88,10%** | **−4,90 đ** | 0,62% | 100,00% | 4,24w / 218€ | 1 / 4 | `Analysis/Comp` R26; `R2_PurD` R7; `R2_SC_dec` R7 |

*(Tổng giá trị tồn NL `[game]`: R0 `149.076 €` [`7_Supply Chain` R30] → R1 `122.392 €` [`R1_SC_component` R3–7] → R2 `79.790 €` [`R2_SC_component` R3–7].)*

---

## 2. Tự ước lượng độc lập từ Excel game (Mục 3a–3e)

### 2a. SL tăng bao nhiêu khi Plan adherence tăng 1 điểm? & Yếu tố làm nhiễu

Tính trực tiếp từ `TFC_Analysis_R-2_R2.xlsx` (`Bottling line`, `Customer`, `Product`):

- **Cấp tổng khách hàng (gia quyền theo contracted sales R0 = 2.628.963 €)** `[suy luận từ game]`:
  - **R−2 → R0** (quyết định giống nhau, bottling adh `78,28% → 78,72%`, `+0,44 đ`): SL order lines thực tế lại **giảm `−0,532 đ`** (F&G `−0,64`, LAND `−0,39`, Dom `−0,46`), cho thấy **biến động ngẫu nhiên giữa các round lên tới `~±0,5 đ` SL**.
  - **R0 → R1** (bottling adh `78,72% → 89,59%`, **`+10,87 đ`**): SL order lines tăng **`+4,549 đ`** (`91,92% → 96,47%`), tức **`+0,419 đ SL_OL / +1 đ adherence`** (`+0,433` ở F&G; `+0,428` ở LAND; `+0,383` ở Dom). Theo `SL pieces` là `+2,027 đ` (`+0,187 đ / đ adherence`).
  - **R1 → R2** (bottling adh `89,59% → 91,09%`, **`+1,50 đ`**): SL order lines khách hàng **GIẢM `−1,219 đ`** (`96,47% → 95,25%`), tức hệ số thô **`−0,812 đ SL_OL / đ adherence`** (`−0,307` F&G; `−0,760` LAND; `−1,800` Dom).

- **Bóc nhiễu theo từng SKU (R0 → R1 và R1 → R2)** `[suy luận từ game]`:
  - **R0 → R1 bị nhiễu nặng bởi Vitamin C (`avail 84,26% → 100%`) và cắt `SS TP 3,0 → 2,5w`:**
    - 2 SKU chứa Vitamin C (`C-power 1L`, `C-power PET`): SKU adh nhảy `+19,69 đ` và `+19,57 đ`, kéo SL_OL nhảy `+15,44 đ` (`0,784 đ/đ`) và `+13,81 đ` (`0,706 đ/đ`). **Chính cú nhảy Vitamin C đóng góp phần lớn vào con số +0,42 tổng thể.**
    - **4 SKU sạch không thiếu NL (`avail ≥ 99,3%`)**: SKU adh tăng `+6,36` đến `+6,61 đ`. Riêng `Orange 1L` (giữ `SS=3w`) tăng SL_OL `+3,56 đ` (**`0,544 đ/đ`**; `SL_P` **`0,412 đ/đ`**), trong khi 3 SKU bị giảm `SS TP 3 → 2,5w` chỉ tăng **`+0,13 đ`** (`Mango 1L`, `0,020`), **`+0,59 đ`** (`Orange PET`, `0,093`), **`+1,03 đ`** (`Mango PET`, `0,160`). **Hồi quy OLS trên 4 SKU sạch ở R0→R1 chỉ cho độ dốc `0,216 đ SL_OL / đ adh` (`R² = 0,161`) và `0,163 đ SL_P / đ adh` (`R² = 0,124`)!** Cắt 0,5 tuần SS TP đã gần như triệt tiêu lợi ích của +6,5 điểm adherence.
  - **R1 → R2 bị nhiễu chồng chéo bởi 4 yếu tố đồng thời:**
    1. **Mango availability sập `99,99% → 94,15%`:** Kéo `Mango 1L/PET` tụt SKU adh `−3,88 / −3,47 đ` → SL_OL tụt `−1,92 / −2,75 đ` (`0,495` và `0,793 đ/đ`).
    2. **Giảm SS TP & giãn interval:** `C-power 1L` (`adh +3,68 đ`, nhưng `SS 3→2w`, `int 10→13d`) tụt SL_OL `−2,44 đ`; ngay cả `Orange PET` không dùng Mango (`adh +4,15 đ`, `SS 2,5→2w`, `int 10→7d`, tồn thực giảm `3,29→2,68w`) cũng tụt SL_OL `−1,51 đ` (`−0,364 đ/đ`), ngược với `Orange 1L` (`adh +3,68 đ`, `SS 3→2,5w`, `int 10→7d`, SL_OL `+1,31 đ` = `0,356 đ/đ`).
    3. **Đổi Trade unit & SL hứa ở Sales:** F&G & LAND đổi `Pallet layer → Pallet` và tăng SL hứa `95→96/97%`.
    4. **Customer Priority #3 của Dominick's** khi thiếu Mango (chỉ mua PET, Dom tụt `−2,70 đ` trong khi F&G tụt `−0,46 đ`).
  - **Kết luận 3a:** Hồi quy 24 điểm `(6 SKU × R−2,0,1,2)` ra `0,618 đ SL_OL / đ adh` bị kéo lên mạnh bởi thiếu NL; **phần hiệu ứng thuần của capacity adherence khi giữ nguyên SS chỉ vào khoảng `~0,35–0,54 đ` trên SKU ít tồn (Orange 1L) và bị `~0,16–0,22 đ` khi kèm cắt SS 0,5 tuần.**

---

### 2b. Luật Phạt & Thưởng Sales vs Bảng CI Negotiate R2

Tính trực tiếp từ `TFC_Round1.xlsx :: R2_Sales_negotiate` (`SL 90, 95, 96, 97, 98, 99, 100`), `2_Finance / R1_Finance / R2_Finance` và `TFC_Analysis_R-2_R2.xlsx :: Customer` `[suy luận từ game]`:
*(Kiểm tra đồng nhất: ở tất cả 12 cặp (round × khách), `Attained CI (Analysis)` khớp chính xác tuyệt đối với `Contracted CI × (Realized rev / Contracted rev)` tới 4 chữ số thập phân).*

| Round | Khách | SL hứa | SL OL đạt | Thiếu/Vượt | Contr CI | Attained CI thật | Phạt/Thưởng thật (€) | Dự đoán `1 × ΔCI` (€) | Dự đoán `2 × ΔCI` (€) | Dự đoán `0,5 × ΔCI` (€) | Tỷ số thật / `1×ΔCI` | Sai số `2×ΔCI` vs thật |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| R−2 | F&G | 95% | 91,81% | −3,19 đ | 1,0085 | 0,8529 | −200.299 | −114.952 | −229.903 | — | **1,742×** | −29.604 (−14,8%) |
| R−2 | LAND | 95% | 92,44% | −2,56 đ | 0,9615 | 0,9023 | −38.971 | −23.588 | −47.177 | — | **1,652×** | −8.206 (−21,1%) |
| R−2 | Dom | 95% | 93,65% | −1,35 đ | 1,0166 | 0,9921 | −16.854 | −11.349 | −22.699 | — | **1,485×** | −5.845 (−34,7%) |
| **R0** | F&G | 95% | 91,17% | −3,83 đ | 1,0085 | 0,8121 | **−252.766** | −138.014 | −276.028 | — | **1,831×** | −23.262 (−9,2%) |
| **R0** | LAND | 95% | 92,05% | −2,95 đ | 0,9615 | 0,8911 | **−46.360** | −27.182 | −54.364 | — | **1,706×** | −8.004 (−17,3%) |
| **R0** | Dom | 95% | 93,19% | −1,81 đ | 1,0166 | 0,9823 | **−23.582** | −15.216 | −30.433 | — | **1,550×** | −6.851 (−29,1%) |
| **R2** | F&G | 96% | 95,42% | −0,58 đ | 1,0199 | 1,0023 | **−22.669** | −11.943 | −23.886 | — | **1,898×** | −1.217 (−5,4%) |
| **R2** | LAND | 96% | 95,56% | −0,44 đ | 0,9668 | 0,9602 | **−4.317** | −2.317 | −4.633 | — | **1,863×** | −316 (−7,3%) |
| **R2** | Dom | 97% | 94,65% | −2,35 đ | 1,0445 | 1,0143 | **−20.737** | −11.391 | −22.781 | — | **1,821×** | −2.044 (−9,9%) |
| **R1** | F&G | 95% | 95,88% | +0,88 đ | 1,0085 | 1,0156 | **+9.200** | +18.120 | — | **+9.060** | **0,508×** | — |
| **R1** | LAND | 95% | 96,70% | +1,70 đ | 0,9615 | 0,9677 | **+4.075** | +8.030 | — | **+4.015** | **0,508×** | — |
| **R1** | Dom | 95% | 97,35% | +2,35 đ | 1,0166 | 1,0234 | **+4.702** | +9.289 | — | **+4.645** | **0,506×** | — |

- **Về luật phạt:** `1 × ΔCI_table` luôn đánh giá thấp phạt (chỉ giải thích 53%–67% phạt thật ở mọi ca). Luật **`2 × ΔCI_table` gần quy mô thật hơn nhiều, nhưng LUÔN phạt nặng hơn thực tế ở cả 9/9 ca trial**: trong khoảng 90–95% (R0/R−2, nội suy tuyến tính trên bước rộng 5 điểm `[90, 95]`) hệ số thực tế chỉ là `1,49×–1,83×`; còn trong vùng 94,6–97% (R2, khoảng chia 1 điểm chính xác hơn) hệ số thực tế ổn định ở **`1,82×–1,90×`** (sai lệch của `2×` chỉ còn 5,4%–9,9%). *Cảnh báo đối chiếu vòng chính thức:* ở Official R0, khách `SAVE` chỉ bị phạt bằng `0,777×` mức `2× ΔCI_table` (`Attained CI = 0,588` vs `0,497` của luật `2×` — lệch rất xa).
- **Về luật thưởng (R1):**
  - Tỷ lệ **phẳng theo % contracted sales** (`bonus / (ContrRev × ΔSL_pct_pt)`) **KHÔNG ĐÚNG theo từng khách**: F&G là `0,8055%/điểm`, LAND `0,3788%/điểm`, Dominick's `0,2866%/điểm` (gấp **2,81 lần** nhau!). Chỉ vì Dominick's vượt nhiều hơn F&G (2,35 vs 0,88 đ) nên tổng tiền thưởng chia contracted sales vô tình đều quanh `0,64–0,71%`.
  - Luật **`½ × ΔCI_table`** khớp đồng đều **0,508× / 0,508× / 0,506×** trên cả 3 khách (tổng dự `+17.720 €` vs thật `+17.977 €`, lệch 1,4%), phủ nhận hẳn tỷ lệ `⅓` (`+11.813 €`). *Giới hạn:* mới kiểm tối đa ở `+2,35 đ`, chưa biết game có khóa trần khi vượt 3–4 điểm hay không.

---

### 2c. Reliability thực tế vs cam kết & Rejection NCC

Từ 15 quan sát thật trong trial (`Analysis/Supplier` & `R0/R1/R2 Pur_decisions`) `[suy luận từ game]`:

1. **Giữ nguyên NCC & cam kết (R0 → R1, 3 ca):** gần như đứng yên: `Mono 92,30% → 92,44%` (`+0,14 đ`), `Miami 97,76% → 97,83%` (`+0,07 đ`), `NO8DO 93,69% → 93,54%` (`−0,15 đ`). Dao động ngẫu nhiên giữa các round (kể cả R−2 → R0) khoảng `±0,1–0,6 đ`.
2. **Giữ nguyên NCC & HẠ cam kết `−5,0 đ` (R1 → R2, 3 ca):** thực tế tụt **~2× đến 2,66× mức hạ**:
   - `Philyp Jones` (cert ✓, freeCap 5%, giữ FTL/1d): `98→93%` (`−5`), thực tế `96,36% → 86,62%` (**`−9,74 đ` = `1,948×`**).
   - `SYI` (cert ✕, freeCap 29%, giữ IBC/4h): `98→93%` (`−5`), thực tế `98,22% → 88,10%` (**`−10,12 đ` = `2,024×`**).
   - `Mono Packaging` (cert ✕, freeCap 18%, **đổi Pallet → FTL**): `95→90%` (`−5`), thực tế `92,44% → 79,13%` (**`−13,31 đ` = `2,662×`**).
3. **Giữ nguyên NCC & NÂNG cam kết:** **Chưa có 1 ca nào trong trial** → không có bằng chứng định lượng thực nghiệm.
4. **Đổi sang NCC mới (4 ca trong trial):** thiếu hụt `actual − agreed` bị chi phối mạnh bởi **Free capacity thấp** và **không có Certification** cộng dồn với mức cắt dưới niêm yết:
   - `SYI` (R1, niêm 98→98%, freeCap 29%, cert ✕): `98,22%` (`+0,22 đ`).
   - `Philyp` (R1, niêm 98→98%, freeCap 5%, cert ✓): `96,36%` (`−1,64 đ`).
   - `Medina` (R2, niêm 96→91% [−5], freeCap 20%, cert ✓): `87,48%` (`−3,52 đ` vs hứa 91%; tức `−8,52 đ` dưới niêm yết 96%).
   - `Tampa` (R2, niêm 93→91% [−2], **freeCap 2%, cert ✕**, 1w window): `76,18%` (**`−14,82 đ` dưới hứa**, làm Mango avail sập `94,15%`).
5. **Rejection theo Quality khi đổi NCC:** Khi hạ `High → Middle` ở R2, rejection tăng nhảy bậc (`Miami High 0,94% → Medina Middle 2,58%`, gấp **2,74×**; `NO8DO High 0,57% → Tampa Middle 2,14%`, gấp **3,75×**), gần tiệm cận nhóm Middle sẵn có (`Philyp 3,79–3,99%`), thấp hơn `Poor` (`Trio 5,89%`).

---

### 2d. Obsolete theo tuổi tồn / production interval & Costs of scrap

Tính từ `Analysis/Product` (18 điểm `6 SKU × R0, R1, R2`) với `hạn tối đa khách nhận = 20 × (1 − 0,75) = 5,0 tuần` `[suy luận từ game]`:

- **Phương trình tuổi tối đa lý thuyết (`maxTheo = SS + interval/5`) giải thích rất tốt biến thiên tổng thể (`R² = 0,839`, `RMSE = 0,97 đ%`)**, vượt xa `Stock weeks thực tế` (`R² = 0,308`):
  $$\widehat{\text{Obsolete (\% )}} = -13,94 + 4,45 \times (\text{SS} + \text{interval}/5) \quad [R^2 = 0,839]$$
- **Tách riêng hiệu ứng khi chỉ đổi SS (`R0 → R1`, `interval = 10 ngày` không đổi):**
  - 3 SKU giữ `SS = 3w` (`Orange 1L`, `C-power 1L`, `C-power PET`): `Obsolete` **TĂNG** (`8,44→9,08%`, `7,14→9,05%`, `5,50→8,08%`) do Vit C hết thiếu nên tồn kho không còn bị cạn giả tạo (`C-power stkW` tăng `2,54→3,22w`, `2,32→3,07w`).
  - 3 SKU giảm `SS 3,0 → 2,5w` (`Mango 1L`, `Orange PET`, `Mango PET`): `Obsolete` giảm từ `8,83→6,95%`, `8,19→6,18%`, `8,00→5,86%`, tức **giảm 21%–27%** (`−1,88` đến `−2,14 đ%` cho `−0,5w SS` ≈ `−4,0 đ%/tuần`, rất sát độ dốc OLS 4,45).
- **Khi đổi cả `interval` (`R1 → R2`):**
  - Giảm `interval 10 → 7d` + giảm `SS −0,5w` (`Orange 1L 5,0→3,9w`; `Orange PET 4,5→3,4w`): obsolete giảm mạnh `9,08 → 4,51%` (`−4,57 đ`) và `6,18 → 1,27%` (`−4,91 đ`).
  - Kéo dài `interval 10 → 15d` dù cắt `SS 3→2,5w` (`C-power PET 5,0→5,5w`): obsolete vọt **`8,08 → 12,43%`** (`+4,35 đ`). `C-power 1L` (`SS 3→2w`, `int 10→13d`, `maxTheo 5,0→4,6w`) giảm **`9,05 → 6,19%`**. Riêng `Mango PET` giữ nguyên `SS=2,5 / int=10` nhưng bị thiếu Mango nên `obs` đi ngang (`5,86→5,74%`).
- **Tỷ lệ `Costs of scrap` (Finance) vs `Σ(Obsolete value/tuần × 26)` (SC):**
  - R0: `40.203 €` vs `114.942 €` (tỷ lệ `0,350`). R1: `37.242 €` vs `97.423 €` (tỷ lệ `0,382`, co giãn R0→R1 = **`0,463`**). R2: `24.220 €` vs `51.652 €` (tỷ lệ `0,469`, co giãn R0→R2 = **`0,634`**, R1→R2 = **`0,678`**). Lưu ý `Rejects value × 26` không giảm theo obsolete (tăng từ `206k` R1 lên `342k €` R2) nhưng `Costs of scrap` vẫn giảm mạnh 35%.

---

### 2e. Sai số dự báo lúc nộp vs Game thật & các lỗi triệt tiêu

So sánh trực tiếp kết quả chạy `simulate()` `[model]` với `R1_Finance` / `R2_Finance` `[game]`:

| Mắt xích (€ hoặc %) | R1 Game `[game]` | R1 Lúc nộp (`ROUND1_ANALYSIS`) | R1 Model hiện tại (chưa biết NCC) `[model]` | R2 Game `[game]` | R2 Lúc nộp (`round2_M1_patch`) `[model]` | R2 Model hiện tại (biết NCC thật) `[model]` |
|---|---:|---:|---:|---:|---:|---:|
| **ROI (%)** | **5,04%** | 4,29% *(thận trọng 3,01%)* | 5,13% *(+0,09 đ)* | **9,17%** | **10,54%** *(chạy lại 10,51%, +1,34 đ)* | 9,20% *(+0,03 đ)* |
| **Operating profit (€)** | **200.194** | — | 203.834 *(+3.640)* | **324.727** | 373.682 ***(+48.955)*** | 326.616 *(+1.889)* |
| **Investment (€)** | **3.971.406** | — | 3.976.319 *(+4.913)* | **3.539.750** | 3.553.970 *(+14.220)* | 3.550.499 *(+10.749)* |
| — Realized revenue | **2.646.940** | — | 2.651.256 *(+4.316)* | **2.618.562** | 2.654.060 *(+35.498)* | 2.613.321 *(−5.241)* |
| — Bonus / Penalties | **+17.977** | ~0 *(chưa có luật)* | +22.293 *(+4.316)* | **−47.723** | **−12.431 *(+35.292)*** | −52.964 *(−5.241)* |
| — — F&G / LAND / Dom | +9,2k / +4,1k / +4,7k | — | +13,4k / +4,1k / +4,8k | −22,7k / −4,3k / −20,7k | −12,6k / +0,1k / +0,1k | **−44,3k / −5,8k / −2,8k** |
| — Purchase value | **858.846** | — | 864.405 *(+5.559)* | **839.777** | **824.665 *(−15.112)*** | 832.465 *(−7.312)* |
| — Production costs | **453.064** | — | 451.152 *(−1.912)* | **429.194** | 433.112 *(+3.918)* | 433.061 *(+3.867)* |
| — Overflow RM / FG | 15.694 / 2.970 | — | 13.756 / 5.487 | 4.537 / **8.309** | 3.668 / 4.572 | 3.643 / **3.883** |
| — Flex In / Out | 17.809 / 14.836 | — | 13.553 / 14.953 | 24.820 / **14.369** | 23.690 / 10.437 | 23.721 / **10.188** |
| — Costs of scrap | **37.242** | — | 37.222 *(−20)* | **24.220** | 26.537 *(+2.317)* | 26.284 *(+2.064)* |

*(Nguồn dự báo lúc nộp: R1 lấy từ `ROUND1_ANALYSIS.md`; R2 `10,54%` lấy từ `ROUND2_BACKTEST.md` và chạy lại `notes/round2_M1_patch.json` ra `10,51%` `[model]`; số hiện tại `[model]` từ `check_stats.ts`.)*

- **R1 lúc nộp: Lệch về phía BI QUAN (`4,29%` vs game `5,04%`, −0,75 điểm ROI)** vì model lúc nộp chưa có khoản thưởng vượt SL (`+17.977 €`), ước lượng obsolete giảm quá nhiều hoặc chưa co giãn scrap, và chưa tách `RM lot dispersion` / `PM` hợp lý (`ROUND1_BACKTEST.md`). Sau khi hiệu chỉnh đè khớp R1 (`R1_noActuals`), ROI lệch `+0,09 đ`, nhưng vẫn còn sai số triệt tiêu: thưởng `+4,3k` vs PV `−5,6k`, Inbound flex thiếu `4,3k` vs FG overflow/stock.
- **R2 lúc nộp: Lệch nặng về phía LẠC QUAN (`10,54%` / `10,51%` vs game `9,17%`, +1,34–1,37 điểm ROI, OP vống `+48.955 €`)**, chủ yếu qua **3 mắt xích**:
  1. **Mắt xích NCC → Avail → SL → Phạt (`+35.292 €` OP sai số, chiếm 72% lỗi OP):** Model lúc nộp không lường trước `Tampa` (`freeCap 2%`) chỉ giao `76,18%` làm Mango avail sập `94,15%` (model tưởng `98,85%`), `Mono/Philyp/SYI` bị cắt 5đ rơi `2×–2,66×`, và khách #3 `Dominick's` bị phạt `−20.737 €` (model tưởng thưởng `+139 €`).
  2. **Mắt xích Rejection → Purchase Value (`+15.112 €` OP sai số tại lúc nộp; vẫn còn `−7.312 €` khi đã nhập `withActuals`):** Model giữ mức `rejection` cũ của R0 (`Orange 1,0%`, `Mango 0,5%`) khi chuyển sang NCC `Middle` (`Medina 2,58%`, `Tampa 2,14%`), làm giả chi phí mua.
  3. **Mắt xích "Khớp ROI giả tạo do triệt tiêu lỗi" ở `R2_withActuals` (`9,20%` vs `9,17%`):** Ngay cả khi đã nhập hết số thật NCC R2, mô hình vẫn **phạt F&G nặng gấp đôi (`−44,3k` vs `−22,7k`)** bù cho **phạt Dominick's thiếu mất `17,9k` (`−2,8k` vs `−20,7k`)**, và **`Purchase value` thấp `−7,3k` bù cho `Prod + Scrap` cao `+5,9k`**, đồng thời **`FG overflow` và `Outbound flex` vẫn dự thấp hơn thật lần lượt `−53%` và `−29%`**.

---

## 3. Đánh giá các hệ số trong `src/model/assumptions.ts` (Kiểm tra Overfit)

Đối chiếu `COEFFS` & `EST` trong `src/model/assumptions.ts` `[model]` với bằng chứng trial ở Mục 2 `[game]`/`[suy luận]`:

| Hệ số model (`assumptions.ts`) | Giá trị | Bằng chứng trial (2 vòng R0→R1→R2) | Đánh giá độc lập |
|---|---:|---|---|
| `capacitySlopeB` | **0,5** | 4 SKU sạch R0→R1: OLS **`0,216`** (OL) / **`0,163`** (pieces); riêng Orange 1L giữ SS `0,544` (OL) / `0,412` (P). R1→R2 nhiễu hoàn toàn (Orange PET tụt dù adh tăng). Không có điểm thử đổi ca thuần. | **Yếu (chưa có bằng chứng vững / lạc quan)** — Rủi ro cao khi ngoại suy cú nhảy +16 đ adh ở Official R1. |
| `capacitySlopeC` | **0,25** | Rất gần độ dốc OLS 4 SKU sạch R0→R1 (`0,16–0,22`), nhưng vẫn chỉ dựa trên cùng vùng hẹp ~83→90% adh và có cắt SS đi kèm. | **Yếu (hợp lý hơn B để làm biên thận trọng)** |
| `materialSlScale` | **0,65** | Chỉ có **2 sự kiện** thiếu NL (`Vit C R0 84,3%`, `Mango R2 94,2%`), lại khác nhau về mức tồn & interval; chọn `0,65` để giảm RMSE 6 SKU của R1/R2 (`1,57/2,83 → 0,89/1,33 đ`). | **Yếu (overfit nhẹ trên 2 điểm thiếu NL)** |
| `customerShortageExp` | **1,4** | Tự tính `ln(cs_t/cs_0)/ln(skuSf_OL_t/skuSf_OL_0)`: R1 cho `1,24 / 1,43 / 1,62`; R2 cho **`2,22 / 1,97 / 5,22`**! Khác hẳn nhau giữa 2 round vì đổi `trade unit` & priority #3. | **Yếu / Sai theo cơ cấu (overfit R1+R2)** — Không giải thích được cú sập Dominick's R2 (`−2,8k` vs thật `−20,7k`). |
| `shortagePriorityShare` | **0** | R1 (không thiếu hàng): Priority #1 thấp hơn #3. R2 (thiếu Mango nhẹ): khách #3 Dominick's tụt nặng nhất (`−2,70 đ` vs F&G `−0,46 đ`) dù chỉ mua PET. | **Yếu / Sai khi thiếu cục bộ** — Phẳng 0% triệt tiêu mất rủi ro khách cuối hàng khi hụt NL. |
| `salesPenaltyCiMultiplier` | **2** | 9 ca phạt thật trial: `1×` sai hoàn toàn (53–67%); `2×` đúng quy mô nhưng **cao hơn thật ở cả 9/9 ca** (thật là `1,49–1,83×` ở R−2/R0 và **`1,82–1,90×`** ở R2). Official R0 `SAVE` lại chỉ là `~0,78×` của `2×`. | **Hợp lý ở hướng (hơi nặng 5–10% quanh vùng 95%)** — An toàn để dự phạt, trừ khi neo bất thường như `SAVE` (`0,777×`). |
| `penaltyShortfallExponent` | **1,25** | F&G/LAND khớp R0→R2 (`1,25–1,28`), nhưng `Dominick's` **mâu thuẫn ngược chiều** (`−2,35 đ` R2 phạt ít % hơn `−1,81 đ` R0). Hiện chỉ dùng khi ngoài bảng CI. | **Yếu (overfit 2 điểm, mâu thuẫn Dominick's)** |
| `salesBonusCiShare` | **0,5** | 3/3 khách R1 khớp chặt **`0,508× / 0,508× / 0,506×`** (`+17.720 €` vs `+17.977 €`), hơn hẳn `1/3` của mentor. Chưa kiểm ở mức vượt > 2,4 điểm. | **Hợp lý (trên vùng vượt ≤ 2,4 đ; chưa kiểm ngoại suy > 3 đ)** |
| `salesBonusRate` | **0,00675** | Thực tế mỗi điểm vượt mang lại `0,81%` (F&G), `0,38%` (LAND), `0,29%` (Dom) — chênh **2,8×**; lấy TB `0,675%` là overfit ngẫu nhiên lên R1. *(Hiện bị tắt khi dùng bảng CI)*. | **Sai về cấu trúc (overfit 3 điểm R1)** |
| `reliabilityCutFactor` | **2** | Đúng 3 điểm hạ `−5 đ` ở R1→R2: `Philyp 1,95×`, `SYI 2,02×`, `Mono 2,66×` (trung vị `2,02×`). Không có mức hạ khác −5 và chưa tính tới `freeCap` thấp / đổi `tradeUnit`. | **Hợp lý (trên cỡ mẫu 3 NCC cắt −5 đ)** — Có nguy cơ nhẹ tay với NCC yếu (`Mono 2,66×`, `Tampa −14,8 đ`). |
| `reliabilityRaiseFactor` | **0** | **0 điểm dữ liệu** trong trial (chưa từng nâng cam kết cùng NCC); dựa vào Info Center ("reliability là lời hứa"). | **Yếu (chưa có dữ liệu thực; giả định thận trọng hợp lý)** |
| `reliabilityDelaySpread` | **2,5** | Chỉnh chủ yếu trên **1 điểm** `Tampa (76,2% → Mango 94,15%)` kèm quy tắc chặn theo chu kỳ giao; `deliveryWindowSpread = 1` chưa từng tách riêng khỏi reliability. | **Yếu (overfit 1 điểm Mango R2)** |
| `rmLotDispersionExp` | **0,5** | Fit đúng trên **1 điểm R1** (`lot 4→2`: overflow `14.8k` vs `15.7k`). Sang R2 (`lot 0,3/0,5w`) **đoán thiếu −19,7%** (`3.643 €` vs game `4.537 €`). | **Yếu (overfit 1 điểm R1)** — Sai nặng khi ép lot nhỏ như Official `0,3w`. |
| `obsoleteAgeSpreadScale` | **4** | `maxTheo = SS + int/5` giải thích 84% phương sai (`R²=0,839`); nhưng `scale = 4` fit R1 (đều `int=10d`) khi sang R2 đổi interval vẫn lệch mạnh trên từng SKU (`Orange PET 2,78%` vs `1,27%`; `C-power PET 8,24%` vs `12,43%`). | **Yếu (overfit R1 ở interval cố định 10d)** |
| `scrapObsoleteElasticity` | **0,7** | R0→R1 ra co giãn `0,463`; R1→R2 ra `0,678`; số tiền R2 khá sát (`26.284 €` vs `24.220 €`) dù bỏ qua `rejects`. | **Hợp lý tương đối (cỡ mẫu nhỏ 2 bước)** |
| `maintenanceDisruptionWeight` | **1** | R1 bật PM `A little`: changeover `9,45h ≈ 12,1*0,7 + 1h PM`; với trọng số `1`, `adh` R1 model `90,25%` vs game `89,59%`. | **Hợp lý** |
| `overtimeDisruptionWeight` | **1** | R0→R1→R2 overtime giảm cùng lúc breakdown & changeover nên chưa tách riêng được trọng số thực. | **Yếu (chưa kiểm chứng tách biệt)** |
| `EST` khác (`FG overflow`, `Out flex`, `Rej` NCC mới) | — | R2 model thiếu **−53% FG overflow** (`3,9k` vs `8,3k`), thiếu **−29% Outbound flex** (`10,2k` vs `14,4k`), và **không dự báo tăng Rejection** khi hạ `Quality High → Middle` ở NCC mới (`Medina/Tampa`). | **Sai / Thiếu hụt** — Cần bù biên dự phòng cho kho TP và rejection. |

---

## 4. Năm bài học quan trọng nhất cho vòng chính thức (và kiểm tra Official R1)

Kiểm tra trực tiếp [round1_official_patch.json](file:///g:/code/TFC-check/notes/round1_official_patch.json) trên dữ liệu `src/data/official/round0.json` cho thấy **ROI kỳ vọng nhảy từ `−24,14%` (`OP −1.034.494 €`) lên `+18,52%` (`OP +673.634 €`, thận trọng `+16,95%`)** — tức cải thiện `+1.708.128 €` OP `[model]`. Cả 5 bài học từ trial đều đang **lặp lại hoặc chạm đúng điểm yếu** trong phương án Official R1:

1. **Đổi sang NCC mới có `free capacity` thấp và cắt cam kết là nguồn sai số lớn nhất (lặp lại nguyên xi từ R2):**
   - *Bài học trial:* 72% lỗi OP lúc nộp R2 (`+35,3k` phạt + `+15,1k` PV) đến từ việc tin NCC `freeCap 2%` (`Tampa 76,2%`) và cắt `−5 đ` trên NCC không ổn định (`Mono −13,3 đ`, `Philyp −9,7 đ`), cộng thêm `rejection` nhảy vọt khi chất lượng thấp hơn R0.
   - *Official R1 có lặp lại không? **CÓ — RẤT NẶNG.*** Official R1 chuyển **Orange** (chiếm 49,3% giá trị mua NL R0 = `731.238/1.484.330 €` `[model]`, dùng cho cả 6 SKU) sang `Squeeze` (**`freeCapacity = 5%`**, cắt `agreed 93% → 88%`, `lot 0,3w`, tàu biển `Boat`), model giả định `rel 82,8%` và `avail 99,94%`. Đồng thời chuyển PET sang `Transparant` (`freeCap 10%`, cắt `98% → 93%`), giữ `Tight` (`freeCap 11%`, không cert, cắt `92% → 87%`, window `2 days`), và **nâng** `Bio Mango` (`freeCap 3%`, không cert, rejection R0 `8,9%`, dùng cho 3 SKU) từ `96% → 98%` với giả định `reliabilityRaiseFactor = 0` và `avail 99,95%`. Nếu `Squeeze` hoặc `Bio Mango` hụt xuống ~75–79% như `Tampa`/`Mono`, các SKU dùng cam/xoài sẽ mất availability dây chuyền hàng loạt.
2. **Đừng đặt cược OP vào cú nhảy `capacitySlopeB = 0,50` và `+128.000 €` tiền thưởng vượt SL:**
   - *Bài học trial:* Bỏ nhiễu Vitamin C ra, 4 SKU sạch R0→R1 chỉ tăng `0,22 đ SL_OL / đ adh` (do có cắt SS); R1 chỉ kiểm chứng thưởng tới `+2,35 đ` vượt SL, chưa biết trần thưởng.
   - *Official R1 có lặp lại không? **CÓ.*** Official R1 nâng 3→4 ca + SMED + Increase speed + PM Minimal + Training, kéo model adherence `74,0% → 89,93%` (`+15,93 đ`) và cắt interval từ `15d` xuống `4/5/8/10d`, từ đó đẩy SL dự báo lên **`95,7%–95,8%`** (vượt mức hứa `92,0%` tới `+3,7–3,8 đ`) để ăn **`+127.995 €` tiền thưởng** (`~19%` tổng OP kỳ vọng, `+3,5 đ` ROI)! *Điểm tích cực so với Trial R2:* hạ SL hứa xuống `92%` tạo biên đệm chống phạt tốt, nhưng đội không nên coi `+128k €` tiền thưởng là tiền chắc chắn.
3. **Ngoại suy `lot size = 0,3 tuần` và cắt 56% kho NL dựa trên `rmLotDispersionExp = 0,5` (fit từ 1 điểm):**
   - *Bài học trial:* Fit `0,5` ở R1 (`lot 4→2`) khiến sang R2 (`lot 0,3 / 0,5w`) model đoán thiếu `RM overflow` `−19,7%` (`3,6k` vs `4,5k`) và thiếu `FG overflow` `−53,3%` (`3,9k` vs `8,3k`).
   - *Official R1 có lặp lại không? **CÓ.*** Cả **PET và Orange đều ép xuống `lot = 0,3 tuần`** trong khi giảm kho NL `1.700 → 750 pallet` (`−56%`) và FTE `3 → 2`. Thực tế giao hàng dồn toa hoặc lệch pha sẽ đẩy `RM overflow` và `Inbound flex` cao hơn đáng kể so với dự báo model.
4. **Cẩn trọng với "khớp tổng ROI nhờ triệt tiêu sai số" và độ lệch neo của `SAVE` (`×0,777`):**
   - *Bài học trial:* `R2_withActuals` chỉ lệch `+0,03 đ` ROI nhưng F&G phạt thừa `+21,6k` bù cho Dominick's thiếu `−17,9k`, còn `PV` thiếu `−7,3k` bù cho `Prod/Scrap`.
   - *Official R1 có lặp lại không? **CÓ.*** Ở Official R0, `SAVE` bị phạt nhẹ bất thường (`Attained CI 0,588` vs `0,497` của luật `2×` → `penaltyAnchor = 0,777`), và Official R1 dự tính riêng `SAVE` đóng góp **`+65.596 €` thưởng** (trên tổng `+128k €`). Nếu cơ chế thưởng/phạt thật của `SAVE` ở R1 không nhân theo `0,777` hoặc nếu `Squeeze/Bio Mango` thiếu hàng đẩy `SAVE` (nếu xếp cuối priority) hụt dưới `92%`, lệch riêng trên khách hàng này rất lớn.
5. **Tránh đổi quá nhiều biến nhạy cảm cùng lúc và luôn tính biên nhiễu ngẫu nhiên `±0,5–1,5 đ` SL:**
   - *Bài học trial:* Giữa R−2 và R0 không đổi quyết định nhưng SL vẫn dao động `0,4–0,6 đ`; sang R2 vừa đổi tốc độ, interval, SS, lot, NCC mới, vừa đổi trade unit/SL hứa làm cả lúc lập phương án lẫn lúc backtest không tách nổi nguyên nhân sai lệch.
   - *Official R1 có lặp lại không? **CÓ.*** Official R1 thay đồng thời 3 NCC, ép lot `0,3w`, sửa gần hết interval/SS TP, đổi cả 4 thông số Operations lớn và điều chỉnh 3 hợp đồng Sales (`SL 92%, PT 1w`). Khi có kết quả game R1 chính thức, đội bắt buộc phải đối chiếu **từng mắt xích** (Purchase value, Availability từng NL, Adh line, Overflow RM/FG, Attained CI từng khách) thay vì chỉ nhìn tổng ROI.
