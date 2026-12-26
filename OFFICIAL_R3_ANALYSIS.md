# Round 3 CHÍNH THỨC: kết quả thật, mất tiền ở đâu, model sai chỗ nào, chơi lại được bao nhiêu (26/12/2026)

> Dựng bằng `npx tsx scripts/bao-cao-r3kq.ts`. **Đừng sửa tay**: sửa lời trong script rồi chạy lại.
> Số **[game]** đọc từ `src/data/official/round3_results.json`, sinh từ `data/official/TFC_Official_R3_KQ.xlsx`, có test so từng ô. Số **[model]** tính lại mỗi lần dựng.
> **Web lúc nộp** = model ngày 25/12, đúng thứ đội thấy khi bấm nộp. **Web nay** = model đã hiệu chỉnh 26/12.
> Bằng chứng từng hệ số: `ASSUMPTIONS.md` mục 71–79. Bộ đã nộp: `notes/R3_chot_nop.json` (15 ô), phiếu `notes/R3_phieu_nop.md`.

## 1. Tóm tắt

|  | Round 2 [game] | Round 3 [game] | Web lúc nộp đoán Round 3 | Web nay |
|---|---|---|---|---|
| **ROI** | 29,38% | **34,68%** | 36,25% | 34,81% |
| Operating profit | €1.089.255 | €1.280.274 | €1.333.223 | €1.281.865 |
| Investment | €3.707.169 | €3.691.146 | €3.678.140 | €3.681.948 |
| Hạng của vòng | 7 | **1** |  |  |
| ROI có trọng số | 27,10%, hạng 6 | **30,89%, hạng 2** |  |  |

- **Hạng 1 vòng này, nhưng hạng 2 tổng.** Đội đầu tổng 30,90%, mình 30,89%: kém 0,01 điểm. Năm đội đầu tổng: 30,90 · 30,89 · 30,55 · 30,28 · 30,21. Năm đội đầu vòng này: 34,68 · 34,23 · 33,90 · 32,70 · 32,66.
- Lợi nhuận tăng €191.019. Hai khoản làm gần hết việc: thưởng phạt +€105.543, người đóng chai +€63.398.
- **Ô sai duy nhất trong 15 ô: thuê kho Conventional.** Hóa đơn €263.394. Tự làm 1.300 chỗ, 3 người hết €230.545 đến €241.913 [suy luận]. Mất €21.481 đến €32.849, tức 0,58 đến 0,89 điểm. Không sai ô này thì ROI 35,3 đến 35,6%, ROI có trọng số 31,18 đến 31,33%: **đã đứng đầu tổng**.
- **Ô đúng hướng nhưng đi chưa hết: hạn dùng riêng từng khách.** Game xác nhận luật. Super hứa 76%, đáng lẽ khoảng 82% (+0,65 điểm [model]).
- **Model sai cấu trúc ở ba chỗ:** phí xử lý hàng của kho thuê; sản lượng và số mẻ; chỉ học một vòng. Web lúc nộp đoán cao 1,57 điểm. Đã sửa: nay lệch 0,13 điểm; giấu Round 3 đi rồi đoán lại thì lệch 0,37 điểm.
- **Chơi lại Round 3 bằng model mới: 34,49 → 36,18%, +1,7 điểm** (mục 9).
- **May rủi:** bốc ngẫu nhiên mọi giả định 800 lần, bộ đã nộp trung bình 34,20%, 64% số lần ra thấp hơn con số thật. Vòng này hơi may, không nhiều.

**Câu CEO hỏi: chỉnh quyết định hay chỉnh model?** Cả hai. Model sai nên mình tin nhầm một ô (thuê kho). Quyết định thì 14 trên 15 ô đúng, còn khoảng 1,7 điểm chưa khai thác.

## 2. Từ Round 2 sang Round 3, tiền đổi ở đâu

Lợi nhuận €1.089.255 → €1.280.274. Cột giữa là số thật. Cột phải là web lúc nộp đoán.

| Khoản | Đổi thật [game] | Web lúc nộp đoán [model] | Thật hơn (+) hay kém (−) web |
|---|---|---|---|
| Thưởng, phạt ba khách | +€105.543 | +€60.440 | +€45.103 |
| Người đóng chai, làm thêm giờ | +€63.398 | +€60.467 | +€2.931 |
| Mua nguyên liệu | +€15.115 | +€33.245 | −€18.130 |
| Hủy hàng | +€9.003 | +€11.054 | −€2.051 |
| Tiền hợp đồng ba khách | +€2.644 | −€456 | +€3.100 |
| Kho thành phẩm | −€5.381 | +€49.772 | −€55.153 |
| Các dòng còn lại | +€697 | +€8.257 | −€7.560 |
| **Cộng** | **+€191.019** | **+€222.779** | **−€31.760** |

- **Người đóng chai:** 4 ca xuống 3 ca bớt €80.000 lương, thêm €17.058 làm thêm giờ. Đoán trúng.
- **Thưởng phạt:** SAVE từ −€53.581 thành +€50.536.
- **Kho thành phẩm:** Round 2 tự làm hết €258.013, Round 3 đi thuê hết €263.394. Web lúc nộp tưởng có lời.

## 3. Từng dòng tiền

### 3.1 Tổng

| | Game Round 3 | Web lúc nộp | Web nay | Web nay, số nhà cung cấp thật |
|---|---:|---:|---:|---:|
| ROI | 34,68% | 36,25% | 34,81% | 34,87% |
| Realized revenue | 4.419.703 | 4.382.515 | 4.401.680 | 4.402.146 |
| Operating profit | 1.280.274 | 1.333.223 | 1.281.865 | 1.284.202 |
| Investment | 3.691.146 | 3.678.140 | 3.681.948 | 3.682.824 |

ROI game trừ web: lúc nộp −1,57 điểm (các dòng tiền −1,43 · Investment −0,13) · web nay −0,13 · web nay với số nhà cung cấp thật −0,19.


### 3.2 Mọi dòng, xếp theo mức web lúc nộp đoán sai

Xếp theo mức web lúc nộp đoán sai. Hai cột "lệch" = lợi nhuận thật hơn (+) hay kém (−) web vì dòng đó.

| Nhóm | Dòng | Game R2 | Game R3 | Web lúc nộp | Lệch lúc nộp | Web nay | Lệch nay |
|---|---|---:|---:|---:|---:|---:|---:|
| Kho thành phẩm | Outsourcing handling | 0 | 61.356 | 15.153 | −46.203 | 61.210 | −146 |
| Thưởng / phạt | SAVE | -53.581 | 50.536 | 33.253 | +17.283 | 37.135 | +13.401 |
| Mua nguyên liệu | Squeeze | 628.510 | 611.947 | 596.540 | −15.407 | 607.037 | −4.910 |
| Kho thành phẩm | Outsourcing pallet locations | 0 | 202.038 | 187.422 | −14.616 | 196.634 | −5.404 |
| Hợp đồng | SAVE | 2.452.937 | 2.411.731 | 2.398.249 | +13.482 | 2.410.139 | +1.592 |
| Kho nguyên liệu | Inbound flexible manpower | 20.262 | 22.147 | 12.111 | −10.036 | 20.263 | −1.884 |
| Overhead | Water | 37.261 | 38.077 | 43.855 | +5.778 | 40.409 | +2.332 |
| Mua nguyên liệu | Transparant | 363.015 | 364.668 | 359.070 | −5.598 | 363.714 | −954 |
| Sản xuất | Flexible manpower | 2.431 | 19.489 | 25.007 | +5.518 | 18.703 | −786 |
| Kho nguyên liệu | Overflow raw materials warehouse | 8.026 | 10.008 | 5.131 | −4.877 | 8.070 | −1.938 |
| Hủy hàng | Costs of scrap | 25.723 | 16.720 | 21.453 | +4.733 | 14.868 | −1.852 |
| Thưởng / phạt | Super | 2.612 | 6.420 | 2.002 | +4.418 | 2.366 | +4.054 |
| Kho nguyên liệu | Outsourcing tank yard | 34.067 | 33.526 | 29.387 | −4.139 | 32.944 | −582 |
| Sản xuất | Mixer variable costs | 206.172 | 204.602 | 208.597 | +3.995 | 205.783 | +1.181 |
| Mua nguyên liệu | Bio Mango | 128.437 | 130.306 | 126.670 | −3.636 | 129.032 | −1.274 |
| Mua nguyên liệu | Tight | 137.786 | 134.747 | 131.529 | −3.218 | 134.158 | −589 |
| Overhead | Energy | 218.028 | 215.157 | 212.222 | −2.935 | 213.930 | −1.227 |
| Giao hàng | Distribution costs | 234.286 | 234.495 | 237.265 | +2.770 | 234.438 | −57 |
| Lãi tồn kho | Interest products | 17.268 | 16.247 | 14.473 | −1.774 | 15.696 | −551 |
| Mua nguyên liệu | C Plus Plus | 57.006 | 57.970 | 56.211 | −1.759 | 57.309 | −661 |
| Sản xuất | Outsourcing | 637 | 181 | 1.323 | +1.142 | 216 | +35 |
| Hợp đồng | Convi | 1.066.063 | 1.081.392 | 1.080.262 | +1.130 | 1.081.369 | +23 |
| Hợp đồng | Super | 831.226 | 859.747 | 858.825 | +922 | 859.687 | +60 |
| Overhead | Other | 198.257 | 198.336 | 197.870 | −466 | 198.286 | −50 |
| Lãi tồn kho | Interest components | 13.990 | 13.695 | 14.102 | +407 | 13.443 | −252 |
| Lãi | Interest | -7.282 | -7.169 | -6.777 | +392 | -7.055 | +114 |
| Kho nguyên liệu | Raw materials inspection | 5.403 | 5.198 | 4.963 | −235 | 4.991 | −207 |
| Hành chính | Outbound orders | 8.513 | 8.512 | 8.719 | +207 | 8.719 | +207 |
| Hành chính | Inbound orders | 4.388 | 4.236 | 4.065 | −171 | 4.083 | −153 |
| Thưởng / phạt | Convi | 12.260 | 9.876 | 9.923 | −47 | 10.982 | −1.106 |
| Hành chính | Inbound order lines | 878 | 847 | 814 | −33 | 817 | −30 |
| Hành chính | Outbound order lines | 1.040 | 1.041 | 1.068 | +27 | 1.068 | +27 |
| Sản xuất | Bottling lines fixed costs | 57.500 | 57.500 | 57.500 | ±0 | 57.500 | ±0 |
| Sản xuất | Permanent employees | 320.000 | 240.000 | 240.000 | ±0 | 240.000 | ±0 |
| Sản xuất | Mixer fixed costs | 31.250 | 31.250 | 31.250 | ±0 | 31.250 | ±0 |
| Kho nguyên liệu | Pallet locations raw materials warehouse | 40.000 | 40.000 | 40.000 | ±0 | 40.000 | ±0 |
| Kho nguyên liệu | Inbound permanent employees | 40.000 | 40.000 | 40.000 | ±0 | 40.000 | ±0 |
| Kho thành phẩm | Pallet locations finished goods warehouse | 142.500 | 0 | 0 | ±0 | 0 | ±0 |
| Kho thành phẩm | Overflow finished goods warehouse | 18.656 | 0 | 0 | ±0 | 0 | ±0 |
| Kho thành phẩm | Outbound permanent employees | 60.000 | 0 | 0 | ±0 | 0 | ±0 |
| Kho thành phẩm | Outbound flexible manpower | 36.857 | 0 | 0 | ±0 | 0 | ±0 |
| Hành chính | Contracted suppliers | 100.000 | 100.000 | 100.000 | ±0 | 100.000 | ±0 |
| Dự án | Solve breakdowns training | 6.400 | 4.800 | 4.800 | ±0 | 4.800 | ±0 |
| Dự án | SMED | 10.000 | 10.000 | 10.000 | ±0 | 10.000 | ±0 |
| Dự án | Increase speed | 15.000 | 15.000 | 15.000 | ±0 | 15.000 | ±0 |
| Dự án | VMI with customers | 0 | 2.500 | 2.500 | ±0 | 2.500 | ±0 |
| | **Cộng: Operating profit** | 1.089.255 | 1.280.274 | 1.333.223 | −52.949 | 1.281.865 | −1.591 |
| Investment | Fixed | 2.500.000 | 2.500.000 | 2.500.000 | | 2.500.000 | |
| Investment | Stock | 416.763 | 399.226 | 381.006 | | 388.515 | |
| Investment | Machines | 887.500 | 887.500 | 887.500 | | 887.500 | |
| Investment | Payment terms | -97.094 | -95.580 | -90.366 | | -94.067 | |


### 3.3 Gom theo nhóm

| Nhóm | Web lúc nộp | Web nay | Thật [game] | Lợi nhuận thật so với web lúc nộp | So với web nay |
|---|---|---|---|---|---|
| Kho thành phẩm | €202.575 | €257.843 | €263.394 | −€60.819 | −€5.551 |
| Mua nguyên liệu | €1.270.020 | €1.291.250 | €1.299.638 | −€29.618 | −€8.388 |
| Thưởng / phạt | €45.178 | €50.484 | €66.832 | +€21.654 | +€16.348 |
| Kho nguyên liệu | €131.592 | €146.268 | €150.879 | −€19.287 | −€4.611 |
| Hợp đồng | €4.337.337 | €4.351.196 | €4.352.870 | +€15.533 | +€1.674 |
| Sản xuất | €563.676 | €553.452 | €553.022 | +€10.654 | +€430 |
| Overhead | €453.948 | €452.624 | €451.570 | +€2.378 | +€1.054 |
| Hủy hàng | €21.453 | €14.868 | €16.720 | +€4.733 | −€1.852 |

Riêng kho thành phẩm đã làm web lệch 1,65 điểm, hơn cả tổng độ lệch.

## 4. Vận hành

### 4.1 Khách

| Khách | Hứa | Giao dòng đơn game / web nay | Giao cái game / web nay | CI đạt game / web nay | Thưởng phạt game / web nay | Hợp đồng game / web nay |
|---|---:|---|---|---|---|---|
| Super | 96% | 98,0% / 96,7% | 98,4% / 98,1% | 1,093 / 1,088 | 6.420 / 2.366 | 859.747 / 859.687 |
| Convi | 98% | 98,9% / 99,0% | 99,4% / 99,2% | 1,068 / 1,069 | 9.876 / 10.982 | 1.081.392 / 1.081.369 |
| SAVE | 96% | 98,1% / 97,6% | 98,1% / 98,2% | 0,996 / 0,991 | 50.536 / 37.135 | 2.411.731 / 2.410.139 |


### 4.2 Mã hàng

| Mã | Nhu cầu/tuần game / web nay | Giao dòng game / web nay | Hủy game / web nay | Tồn tuần game / web nay | Giá trị tồn game / web nay | Số mẻ game / web nay | Đạt kế hoạch game / web nay |
|---|---|---|---|---|---|---|---|
| Orange 1L | 134.412 / 134.325 | 97,8% / 95,0% | 0,3% / 0,8% | 2,7 / 2,6 | 70.240 / 70.502 | 37,7 / 38,0 | 91,9% / 92,2% |
| C-power 1L | 44.912 / 44.862 | 97,5% / 96,2% | 3,1% / 2,6% | 3,2 / 3,1 | 39.120 / 38.398 | 20 / 20,8 | 90,8% / 91,8% |
| Mango 1L | 11.786 / 11.778 | 98,4% / 96,0% | 13,3% / 8,4% | 4,2 / 4,1 | 13.704 / 12.790 | 10,4 / 12,9 | 91,9% / 92,1% |
| Orange PET | 176.968 / 177.025 | 99,3% / 99,1% | 1,8% / 1,5% | 3 / 2,8 | 56.790 / 53.279 | 20,6 / 20,8 | 91,8% / 92,0% |
| C-power PET | 19.301 / 19.300 | 98,0% / 97,3% | 11,7% / 7,3% | 3,9 / 3,9 | 12.322 / 11.200 | 11,2 / 10,5 | 90,6% / 91,7% |
| Mango PET | 54.907 / 54.911 | 98,3% / 97,9% | 7,2% / 5,9% | 3,4 / 3,3 | 24.448 / 23.108 | 11 / 12,9 | 91,8% / 92,0% |


**Hụt dòng đơn theo khách × mã, Round 3 (%)** [game]

| Khách | Orange 1L | C-power 1L | Mango 1L | Orange PET | C-power PET | Mango PET |
|---|---|---|---|---|---|---|
| Super | 2,0 | 2,0 | 1,6 | 1,1 | 2,8 | 2,5 |
| Convi | — | — | — | 0,6 | 1,8 | 1,4 |
| SAVE | 2,3 | 3,1 | 1,6 | 0,4 | 1,4 | 1,7 |

### 4.3 Nguyên liệu

| Nguyên liệu (nhà cung cấp) | Đúng hẹn game / web nay | Hàng loại game / web nay | Lượng mua game / web nay | Số chuyến game / web nay | Vận chuyển game / web nay | Sẵn hàng game / web nay | Giá trị tồn game / web nay |
|---|---|---|---|---|---|---|---|
| Pack (Tight) | 74,3% / 74,2% | 5,9% / 6,0% | 5.413.524 / 5.395.648 | 9 / 9,0 | 8.314 / 8.143 | 100,0% / 100,0% | 21.664 / 21.453 |
| PET (Transparant) | 79,6% / 79,4% | 4,9% / 5,4% | 7.249.039 / 7.242.458 | 36,9 / 33,2 | 154.852 / 154.088 | 99,9% / 99,8% | 17.986 / 18.309 |
| Orange (Squeeze) | 68,4% / 67,6% | 0,9% / 0,9% | 1.317.697 / 1.307.344 | 22,8 / 22,3 | 68.140 / 67.503 | 100,0% / 99,9% | 102.265 / 100.301 |
| Mango (Bio Mango) | 96,6% / 96,7% | 1,1% / 1,1% | 111.085 / 109.966 | 7,7 / 7,8 | 9.445 / 9.387 | 100,0% / 100,0% | 28.587 / 27.244 |
| Vitamin C (C Plus Plus) | 78,4% / 78,9% | 7,3% / 7,0% | 19.438 / 19.137 | 8,3 / 9,4 | 3.078 / 3.266 | 98,4% / 99,6% | 12.101 / 11.930 |


### 4.4 Máy và kho

| | Game | Web nay |
|---|---:|---:|
| Chạy (giờ/tuần) | 83,4 | 83,1 |
| Đổi mã | 15,1 | 15,8 |
| Hỏng (gồm bảo trì) | 5,3 | 5,4 |
| Trống | 19,7 | 19,0 |
| Làm thêm | 3,4 | 3,4 |
| Đạt kế hoạch | 91,5% | 92,0% |
| Máy trộn: rửa / lô (lít) | 14,1% / 11.009 | 15,0% / 10.941 |
| Kho nguyên liệu: pallet TB / tràn / giờ mỗi tuần | 322 / 8,0% / 70 | 325 / 6,4% / 68,2 |
| Bồn thuê (bồn-ngày/tuần) | 39 | 35,7 |
| Kho thành phẩm thuê: pallet TB | 1195 | 1164 |

### 4.5 KPI của mình và dải các đội Round 3 [game]

Cột cuối là đầu tốt của dải game vẽ. Có thể là nhiều đội khác nhau, đừng coi là một đội.

| KPI | Round 2 | Round 3 | Đầu kém | Đầu tốt |
|---|---|---|---|---|
| ROI (%) | 29,38% | **34,68%** | 1,12% | 34,68% |
| Revenue (customer) | €4.311.516 | **€4.419.703** | €3.468.258 | €4.571.352 |
| Gross margin (customer) | €2.378.774 | **€2.567.043** | €1.443.505 | €2.744.427 |
| Profit (%) | 25,26% | **28,97%** | 1,31% | 34,10% |
| Raw material costs (%) | 30,49% | **29,41%** | 61,82% | 25,66% |
| Production costs (%) | 14,33% | **12,51%** | 35,00% | 13,20% |
| Stock costs (%) | 6,96% | **7,52%** | 15,55% | 6,28% |
| Service level outbound order lines | 96,74% | **98,33%** | 91,01% | 99,34% |
| Shelf life customer (%) | 85,84% | **84,88%** | 83,54% | 92,78% |
| Obsolete products (%) | 3,73% | **2,78%** | 23,61% | 1,22% |
| Stock products (value) | €230.234 | **€216.623** | €393.792 | €159.641 |
| Stock components (value) | €186.529 | **€182.604** | €347.843 | €131.601 |
| Production plan adherence | 94,31% | **91,54%** | 79,69% | 98,72% |
| Capacity loss production | 14,0% | **17,0%** | 26,7% | 11,3% |
| Availability components (%) | 99,89% | **99,89%** | 97,38% | 100,00% |
| Rejection components (%) | 2,94% | **2,85%** | 2,98% | 1,52% |

- **Production costs % của mình thấp hơn đầu tốt của dải.** Ba ca là đòn đúng.
- **Còn kém xa đầu tốt:** Raw material costs, Profit, Shelf life khách, tồn nguyên liệu, tồn thành phẩm.
- Đội có Profit 34,1% và Raw material costs 25,7% rất có thể là đội thổi chai PET tại chỗ [suy luận]. Lợi nhuận cao nhưng vốn thêm khoảng €700.000, nên ROI của họ vẫn dưới mình.

**Hạng từng phòng (vòng này / cộng dồn):** Purchasing 2 / 2 · Operations 14 / 10 · Sales 27 / 22 · Supply Chain 74 / 60.

## 5. Thuê kho: ô sai duy nhất, và vì sao sai

**Hóa đơn thật** [game]: tiền chỗ €202.038 + xử lý hàng €61.356 = €263.394. Web lúc nộp tính €202.575.

**Phí xử lý dựng lại từ định mức** [suy luận, khớp 0,1%]:

- 10.877 pallet từ xưởng × (€1,25 nhận + 6 phút × €42 một giờ) = €59.280
- 517 dòng đơn × €3,00 = €1.551
- 231 pallet hủy × €2,50 = €578
- Cộng €61.408. Khoản "6 phút người mỗi pallet" là khoản web bỏ sót.

**Nếu giữ kho nhà, đi đúng đường tồn thật từng ngày của Round 3:**

| Chỗ | Chỗ + tràn | Với 3 người, giờ công như R1 | như R2 | Rẻ hơn thuê |
|---:|---:|---:|---:|---:|
| 1.200 | 149.517 | 235.006 | 246.374 | 17.020 – 28.388 |
| 1.250 | 146.286 | 231.775 | 243.143 | 20.251 – 31.619 |
| 1.300 | 145.056 | 230.545 | 241.913 | 21.481 – 32.849 |
| 1.350 | 145.221 | 230.710 | 242.078 | 21.316 – 32.684 |
| 1.400 | 146.853 | 232.342 | 243.710 | 19.684 – 31.052 |
| 1.425 | 147.951 | 233.440 | 244.808 | 18.586 – 29.954 |

Người kho: 2 người 88.914 (R1) / 104.278 (R2) · 3 người 85.489 (R1) / 96.857 (R2) · 4 người 92.656 (R1) / 103.737 (R2)

**Mình đã có hai dấu hiệu cảnh báo trước khi nộp:**

1. Ghi chú tự viết: "phí thêm trên €2,26 mỗi pallet thì hết lời". Phí thật là €4,20.
2. Sách luật mùa trước có câu "handling costs are incurred for making the pallets available".

Vậy mà vẫn kết luận "không có phí riêng" vì bản năm nay không nhắc. **Bài học: khoản nào chưa thấy hóa đơn thì coi như chưa biết giá.** Lời dự tính nhỏ mà một phí lạ đủ xóa hết thì giữ phương án đã biết giá.

## 6. Lật từng ô của phiếu nộp về như cũ [model, web nay]

Mỗi dòng: trả riêng ô đó về mức Round 2, các ô khác giữ nguyên. Dấu + là ô đã đổi đúng. Dưới 0,2 điểm là hòa.

| Phòng | Ô | Đổi | Đáng (TB 10 tình huống) | Đáng (tình huống xấu nhất) |
|---|---|---|---|---|
| Operations | Number of shifts | 4 → 3 | +1,41 | +1,25 |
| Supply Chain | Safety stock Orange 1 liter | 3,1 → 2,3 | +1,06 | +1,23 |
| Sales | SAVE bật VMI (chốt đơn 20.00 → 14.00) | No → Yes | +0,68 | +1,62 |
| Sales | Shelf life Super | 72 → 76% | +0,45 | +0,47 |
| Sales | Shortage rule | Proportional → SAVE, Convi, Super | +0,41 | +0,97 |
| Sales | Shelf life SAVE | 72 → 68% | +0,39 | +0,52 |
| Purchasing | Agreed reliability Squeeze | 85 → 83% | +0,22 | +0,20 |
| Sales | Promotion horizon Convi | Middle → Long | +0,21 | +0,12 |
| Supply Chain | Safety stock Orange PET | 2,1 → 1,7 | +0,19 | +0,23 |
| Sales | Service level Convi | 97 → 98% | +0,18 | +0,04 |
| Supply Chain | Safety stock Orange/Mango 1 liter | 1,8 → 3,0 | +0,16 | +0,19 |
| Supply Chain | Production interval C-power PET | 15 → 10 | +0,12 | +0,09 |
| Supply Chain | Production interval Orange/Mango 1 liter | 14 → 10 | +0,10 | +0,06 |
| Supply Chain | Safety stock C-power PET | 2,0 → 3,0 | +0,09 | +0,01 |
| Operations | Outsource finished goods warehouse | None → Conventional | −0,56 | −0,61 |

**Chia công khi các ô đi cùng nhau.** 15 ô gom thành 9 việc, chạy đủ 512 cách bật tắt rồi chia đều phần công. Từ 29,34% lên 34,49%.

| Việc | Phần công (TB) | Phần công (xấu nhất) | Làm riêng một mình | Bỏ riêng thì mất |
|---|---|---|---|---|
| Ba ca | +1,08 | +0,69 | +0,60 | +1,41 |
| Bớt đệm mã lớn | +1,06 | +0,91 | +0,80 | +1,24 |
| SAVE chốt đơn sớm (VMI) | +0,91 | +1,16 | +1,09 | +0,68 |
| Hạn dùng riêng từng khách | +0,89 | +0,95 | +1,08 | +0,68 |
| Dồn đệm, làm dày hơn cho mã nhỏ | +0,60 | +0,65 | +0,68 | +0,44 |
| Ưu tiên khách | +0,48 | +0,74 | +0,52 | +0,41 |
| Convi hứa 98%, horizon Long | +0,40 | +0,38 | +0,44 | +0,36 |
| Cam cam kết 83% | +0,21 | +0,19 | +0,20 | +0,22 |
| Thuê kho Conventional | −0,50 | −0,69 | −0,45 | −0,56 |

Cách cao nhất trong 512 cách: 35,05%, là làm đủ chín việc **trừ** thuê kho Conventional.

## 7. Nhìn lại lời hứa với khách

**7.1 Mức giao.** Giữ mức giao THẬT Round 3, chỉ đổi mức hứa [suy luận trên bảng contract index của game]:

| Khách | Giao thật (dòng) | Đã hứa | 95% | 96% | 97% | 98% | 99% |
|---|---:|---:|---:|---:|---:|---:|---:|
| Super | 98,0% | 96% | −4.754 | +0 | +3.169 | +6.338 | −2.670 |
| Convi | 98,9% | 98% | −19.671 | −14.051 | −8.431 | +0 | +8.070 |
| SAVE | 98,1% | 96% | −13.591 | +0 | +20.387 | +47.570 | −10.194 |

SAVE giao thật 98,1% mà chỉ hứa 96%. Hứa 97% thì thêm €20.387, tức 0,55 điểm. Đây là nhìn lại, không phải sai lầm lúc chọn: lúc nộp web đoán SAVE giao 97,5%, và hứa 97% trung bình chỉ hơn 0,09 điểm mà lúc xấu nhất kém 0,64.

**7.2 Hạn dùng.** Mỗi 1% hứa thêm đáng, mỗi vòng:

| Khách | Contract index mỗi 1% | Tiền mỗi vòng |
|---|---|---|
| Super | +0,009 | +€7.131 |
| Convi | +0,003 | +€3.066 |
| SAVE | +0,003 | +€7.418 |

Vì vậy nâng Super và hạ Convi, SAVE. Hàng già đi về khách dễ tính, hàng tươi về Super. Game xác nhận bằng hai số độc lập:

- Hàng hủy thật €2.137 mỗi tuần. Luật "mỗi khách một giới hạn" ra €2.192, luật "khách khó nhất" ra €5.327.
- Độ tươi hàng PET, Super trừ SAVE (điểm):

| Vòng | Orange PET | C-power PET | Mango PET |
|---|---|---|---|
| R1 | −1,0 | −0,9 | −0,7 |
| R2 | −1,5 | −0,3 | −1,1 |
| R3 | +0,6 | +2,4 | +2,0 |

**7.3 Lệch bao nhiêu là vừa.** ROI cơ sở của bộ Round 3 giữ kho nhà, tính bằng hai cách khác nhau (web, và mô phỏng từng ngày):

| Hứa Super / Convi / SAVE | Web | Mô phỏng thẳng |
|---|---|---|
| 72 / 72 / 72 | 34,76 | 34,48 |
| 76 / 72 / 68 (đã nộp) | 35,42 | 35,00 |
| 78 / 72 / 68 | 35,61 | 35,17 |
| 80 / 72 / 68 | 35,79 | 35,28 |
| 80 / 68 / 66 | 35,90 | 35,55 |
| **82 / 68 / 66** | 36,07 | 35,69 |
| 85 / 72 / 68 | 35,69 | 34,95 |
| 85 / 68 / 66 | 36,04 | 35,50 |
| 85 / 67 / 64 | 36,06 | 35,59 |

Từ 80 đến 85% gần như phẳng. 82% là mức vừa phải. Đi quá thì kho còn hàng mà Super không nhận được, đúng lời mentor cảnh báo.

## 8. Round 3 chấm các quy luật cũ (phép thử ngoài mẫu)

Quy luật viết trước khi có số Round 3. Chạy lại: `npx tsx scripts/quy-luat-r3.ts`. Bản đầy đủ: `notes/R3_quy_luat.md`.

| Quy luật | Trước Round 3 | Round 3 ra [game] | Kết luận |
|---|---|---|---|
| Khách chốt đơn muộn thì hụt nhiều | SAVE chốt 20.00 hụt hơn Super +1,50 / +1,52 / +1,83 điểm | chốt 14.00: −0,25 điểm | **Đúng.** Ba ô đổi cùng lúc nên không tách được công từng ô |
| Đạt kế hoạch = 95% trừ phần làm thêm giờ, nhân sẵn hàng | lệch TB 0,37 điểm trên 42 ô | sáu ô mới lệch TB 0,30, lớn nhất 0,42 | **Đúng** |
| Ba ca vẫn kịp | đoán làm thêm 3,7–4,4 giờ, đạt 91,5–92,0% | 3,4 giờ, 91,5% | **Đúng** |
| Tải máy quyết định đạt kế hoạch | 114→74 · 107→79 · 97→90 · 88→91 · 76→94 · 73→94 | 87,3→91,5 | **Đúng** cả 7 vòng |
| Game tính 130 ngày làm việc | 11 trên 12 số | tràn kho 129,5 ngày; lưu kho thuê €1,3005 một pallet một ngày | **Đúng**, đóng câu hỏi 130 hay 182 |
| Xưởng bù hàng chậm 4–6 tuần | tuần 1–3 +0,14 · tuần 4–6 +0,62 | tuần 1–3 +0,08 · tuần 4–6 +0,51 (p = 0,009, 30 chuỗi) | **Đúng** |
| Cắt đệm là hụt hàng | hai game đều thấy | cắt mã LỚN (làm 3–6 ngày một lần) không hụt thêm; làm dày mã NHỎ bớt hụt nhưng hủy tăng | **Nói lại:** chỉ đúng với mã nhỏ |
| Ưu tiên khách | chưa có bằng chứng | SAVE ×0,95 · Convi ×1,23 · Super ×0,93 | **Chưa rõ.** SAVE được đỡ, nhưng Super xếp cuối cũng đỡ. Giữ cũng không hại |

**Đệm và chu kỳ từng mã, Round 2 → Round 3** [game]

| Mã | Đệm (tuần) / chu kỳ (ngày) | Hụt dòng | Hàng hủy |
|---|---|---|---|
| Orange 1L | 3,1 / 3 → 2,3 / 3 | 3,1 → 2,2% | 4,0 → 0,3% |
| Mango 1L | 1,8 / 14 → 3 / 10 | 6,7 → 1,6% | 8,8 → 13,3% |
| C-power 1L | 2,1 / 6 → 2,1 / 6 | 4,8 → 2,5% | 3,9 → 3,1% |
| Orange PET | 2,1 / 6 → 1,7 / 6 | 1,1 → 0,7% | 2,0 → 1,8% |
| C-power PET | 2 / 15 → 3 / 10 | 4,4 → 2,0% | 7,6 → 11,7% |
| Mango PET | 2 / 10 → 2 / 10 | 2,8 → 1,7% | 3,5 → 7,2% |

**Mức giao trung bình ba khách:** R0 87,3% (−€955.744) · R1 97,8% (+€170.986) · R2 96,7% (−€38.709) · R3 98,3% (+€66.832). Sau vòng tốt hay là vòng tụt, vì đội cắt đệm và nâng hứa cùng lúc. Round 4 phải tránh.

## 9. Chơi lại Round 3 bằng model mới [model]

**9.1 Từ bộ đã nộp tới bộ chơi lại, cộng dồn**

| Việc | ROI TB 10 tình huống | Xấu nhất | Web | Bước này: TB / xấu | OP | Investment |
|---|---:|---:|---:|---:|---:|---:|
| bộ đã nộp | 34,49% | 33,23% | 34,81% |  | 1.281.865 | 3.681.948 |
| + giữ kho nhà: 1.300 chỗ, 3 người | 35,01% | 33,81% | 35,39% | +0,52 / +0,58 | 1.303.155 | 3.681.948 |
| + hạn dùng Super 82 / Convi 68 / SAVE 66 | 35,66% | 34,45% | 36,11% | +0,65 / +0,64 | 1.329.862 | 3.682.699 |
| + cam: lô 0,1 tuần, đệm 4,2 tuần | 35,86% | 34,65% | 36,30% | +0,20 / +0,20 | 1.331.719 | 3.668.176 |
| + cam: VMI | 35,92% | 34,71% | 36,36% | +0,06 / +0,06 | 1.333.662 | 3.667.595 |
| + cam: quality Middle | 36,00% | 34,80% | 36,45% | +0,09 / +0,09 | 1.335.830 | 3.664.808 |
| + Vitamin C quality High, Mango quality Middle | 36,08% | 34,88% | 36,53% | +0,08 / +0,08 | 1.338.906 | 3.665.518 |
| + SAVE chốt đơn 12.00, bỏ VMI | 36,18% | 34,99% | 36,63% | +0,10 / +0,12 | 1.342.609 | 3.665.233 |
| (thử thêm) SAVE hứa 97% | 36,52% | 34,60% | 37,13% | +0,34 / −0,40 | 1.361.655 | 3.666.801 |

Bộ chơi lại: `notes/R3_choi_lai.json`. **Không phải kế hoạch Round 4**: nhu cầu, giá và luật vòng 4 có thể khác.

**9.2 Thử riêng từng hướng lớn**

| Hướng | TB | Xấu nhất | OP | Investment |
|---|---:|---:|---:|---:|
| về 4 ca | −1,39 | −1,24 | −54.434 | +8.148 |
| thổi chai PET, kho nguyên liệu thu còn 150 chỗ / 1 người | −0,70 | −0,59 | +231.732 | +728.636 |
| thổi chai PET, kho nguyên liệu giữ 400 chỗ | −1,69 | −1,58 | +188.160 | +728.636 |
| Super hứa 80% | −0,16 | −0,19 | −8.354 | −568 |
| Super hứa 85% | −0,05 | +0,05 | −2.422 | +857 |
| SAVE hứa giao 97% | +0,22 | −0,45 | +19.046 | +1.568 |
| VMI cho Convi | −0,11 | −0,16 | −3.161 | +118 |
| VMI cho Super | −0,09 | −0,05 | −5.222 | −152 |
| Thuê kho Conventional | −0,51 | −0,58 | −21.272 | +0 |
| Thuê kho Automated | −1,24 | −1,31 | −48.125 | +0 |
| Thuê kho MCC | −1,38 | −1,44 | −53.125 | +0 |
| kho nhà 2 người | −0,24 | −0,24 | −8.807 | +0 |
| kho nhà 4 người | −0,22 | −0,22 | −8.082 | +0 |
| kho nhà 1.200 chỗ | −0,26 | −0,26 | −9.548 | +0 |
| kho nhà 1.400 chỗ | +0,05 | +0,05 | +1.746 | +0 |

- **Thổi chai PET:** lợi nhuận tăng rất nhiều nhưng vốn thêm hơn €700.000, nên ROI giảm. Ai chạy theo lợi nhuận sẽ chọn nhầm.
- **VMI cho Super, Convi:** không lời. Lời của VMI chỉ là kéo giờ chốt đơn muộn về 14.00.

**9.3 Hai cách tính đồng ý** (web | mô phỏng từng ngày, ROI cơ sở): đã nộp 34,84 | 34,42 · kho nhà 35,42 | 35,00 · thêm hạn dùng 36,07 | 35,69 · bộ chơi lại 36,61 | 36,18.

**9.4 May rủi, 800 lần bốc**

| Bộ | TB | 5% xấu | Giữa | 5% tốt | Tệ nhất | Dưới 34,68% |
|---|---|---|---|---|---|---|
| đang nhập đầu vòng | 29,23 | 27,07 | 29,33 | 31,05 | 25,14 | 100% |
| 9 ô | 30,88 | 29,18 | 30,91 | 32,47 | 24,20 | 100% |
| đã nộp | 34,20 | 31,72 | 34,32 | 36,16 | 23,78 | 64% |
| chơi lại | 35,91 | 33,36 | 36,02 | 37,95 | 27,45 | 16% |

Các cú xấu đến cùng lúc: đang nhập đầu vòng 29,25 (5% xấu 26,24, tệ nhất 22,63) · 9 ô 30,90 (5% xấu 29,33, tệ nhất 26,99) · đã nộp 34,08 (5% xấu 29,76, tệ nhất 16,54) · chơi lại 35,81 (5% xấu 31,93, tệ nhất 21,32). Bộ chơi lại hơn bộ đã nộp ở 100% số lần, trung bình +1,71 điểm.

## 10. Model đã sửa gì, tin tới đâu

**10.1 Độ khớp bảy vòng thật (ROI, %)**

| Vòng | Game | Web lúc nộp | Web nay | Giấu vòng đó rồi đoán |
|---|---|---|---|---|
| Thử R0 | −7,68 | — | −7,68 | — |
| Thử R1 | 5,04 | — | 5,31 | — |
| Thử R2 | 9,17 | — | 9,89 | — |
| Chính thức R0 | −24,14 | −24,14 | −24,14 | — |
| Chính thức R1 | 22,53 | 21,75 | 21,76 | 21,56 |
| Chính thức R2 | 29,38 | 29,73 | 29,51 | 29,68 |
| Chính thức R3 | 34,68 | 36,30 | 34,87 | 35,05 |

Bảng này nhập số nhà cung cấp thật của từng vòng, nên Round 3 ra 36,30% và 34,87% thay vì 36,25% và 34,81%.

Tổng lệch ba vòng: 2,75 (web lúc nộp) → **1,64 điểm** (web nay, giấu vòng). Vòng mới có cách chơi gần Round 1–3 thì coi sai số khoảng 0,3–1,0 điểm.

**10.2 Đã sửa** (chi tiết và bằng chứng: `ASSUMPTIONS.md` 71–78)

1. Sản lượng, số mẻ, giờ đổi mã, giờ hỏng: luật mới khớp 7 vòng.
2. Khuyến mãi: cùng mức thì cùng nhu cầu, lấy thẳng nhu cầu thật.
3. Phí hủy hàng đi theo số pallet.
4. Kho: phí xử lý hàng của kho thuê, giờ công, pallet tràn đi tràn về.
5. Web chạy **hai chuỗi**: bộ xa cách chơi hiện tại dùng số Round 0, bộ gần Round 1–3 dùng bộ hiệu chỉnh ba vòng. Có kết quả vòng mới thì bộ hiệu chỉnh tự tính lại.
6. Hạn dùng: phần hụt của khách đòi tươi nhất cộng thêm chứ không nhân.

**10.3 Chỗ web vẫn yếu**

- **Mức giao một vòng là may rủi:** mỗi khách khoảng 170 dòng đơn, lệch 1 điểm là thường. Round 3 giao tốt hơn web đoán ở Super (98,0% so 96,7%) và SAVE (98,1% so 97,6%).
- **Hủy hàng mã nhỏ:** tăng đệm 2 lên 3 tuần thì hủy thật tăng 1,5 lần, web chỉ tính 1,0–1,1 lần.
- **Bộ do chính web dò ra thì trừ khoảng 1 điểm** [suy luận]. Hai vòng gần nhất đều thấp hơn đoán (Round 2 −2,87, Round 3 −1,57), vì máy dò luôn chọn đúng chỗ web lạc quan.
- Chưa tính: frozen period, lợi ích của MCC và supplier development, VMI làm dự báo tốt lên.

**10.4 Ba đời web chấm cùng bộ đã nộp:** trước 24/12 25,32% · lúc nộp 36,25% · nay 34,81% · game 34,68%. Với số nhà cung cấp thật, web nay ra 34,87% (lệch 0,19).

## 11. Tách ba thứ: lỗi model, lỗi quyết định, may rủi

| Loại | Là gì | Bao nhiêu |
|---|---|---|
| Lỗi model | Web lúc nộp đoán cao hơn thật | 1,57 điểm; riêng khoản kho 1,65 điểm |
| Lỗi quyết định | Thuê kho | 0,58–0,89 điểm |
| Chưa khai thác | Hạn dùng chưa đi hết; cam lô nhỏ, VMI, quality; SAVE chốt 12.00 | +0,65 rồi +0,52 điểm [model] |
| May rủi | SAVE và Super giao tốt hơn đoán | +€16.348, khoảng +0,44 điểm |

## 12. Đối chiếu mentor từng vô địch

Bản đầy đủ: `notes/mentor_sharing_phan_tich.md`, mục "Đối chiếu sau Round 3".

- **Khớp:** contract index hạn dùng 0,009 / 0,003 / 0,003 mỗi 1%. "Bãi rác" 85/75/65 kèm cảnh báo đừng lệch quá. Lô nhỏ hơn mình tưởng (cam 0,1 tuần). Thổi PET "in basic variant, it doesn't work". Tải máy 75–85%, mình 87%.
- **Lệch:** "Thuê kho kể cả khi kho nhà rẻ hơn chút": chênh thật 8–12%, không phải chút. "VMI always yes": số của mình không ủng hộ, trừ SAVE. "Plan adherence trên 93%": mình 91,5% vẫn hạng 1. "Always High quality": cam, Mango Middle lời hơn.
- **Chưa thử:** frozen period 2 tuần (chu kỳ dài nhất nay 10 ngày nên đã hợp lệ). Muốn thử thì chỉ đổi riêng ô này.

## 13. Bảy bài học

1. Phí lạ thì giữ phương án đã biết giá.
2. Nghi ngờ của mình phải theo tới cùng, đừng để một câu chữ dập tắt.
3. Hứa theo mức đã giao được, từng khách một.
4. Có bằng chứng rồi thì đi hết đường: Super 76% là đi nửa đường.
5. Model học nhiều vòng tốt hơn học một vòng.
6. Con số quan trọng thì kiểm bằng hai cách tính khác nhau.
7. Đổi nhiều ô cùng lúc thì sau không biết công của ai.

## 14. Việc nên thử trước ở Round 4 (CHƯA phải kế hoạch)

Chỉ đúng khi nhu cầu như Round 3 và không có luật mới. Nhu cầu đổi quá 5% thì dò lại từ đầu.

| Phòng | Việc | Đáng [model] | Chắc tới đâu |
|---|---|---|---|
| Operations | Kho thành phẩm để None, 1.300–1.425 chỗ, 3 người | +0,52 | Chắc nhất: có hóa đơn thật |
| Sales | Hạn dùng quanh 82 / 68 / 66 (Super / Convi / SAVE) | +0,65 | Hai cách tính đồng ý; luật đã được game xác nhận |
| Supply Chain | Cam lô 0,1 tuần, đệm 4,2 tuần | +0,20 | Khá: mentor cũng nói lô nhỏ |
| Purchasing | Cam VMI, quality Middle; Mango Middle, Vitamin C High | +0,22 | Nhỏ, từng món dưới 0,1 |
| Sales | SAVE chốt đơn 12.00, bỏ VMI | +0,10 | Hòa |
| Sales | SAVE hứa 97% | +0,34, tình huống xấu −0,40 | Tùy mức chịu rủi ro |

Giữ 3 ca, TopSpeed 1, Convi 98% và Long, đệm và chu kỳ sáu mã.

**Xem Weekly demand trước mọi ô khác.** Nhu cầu mọi mã lệch so với forecast 0% thì ROI ra (TB | xấu nhất):

| Nhu cầu | Đã nộp, 3 ca | Đã nộp, 4 ca | Chơi lại, 3 ca | Chơi lại, 4 ca |
|---|---|---|---|---|
| −10% | **28,09** / 26,60 | 26,06 / 24,63 | **29,79** / 28,29 | 27,73 / 26,31 |
| −5% | **31,58** / 30,19 | 29,76 / 28,47 | **33,37** / 31,97 | 31,53 / 30,22 |
| như Round 3 | **34,49** / 33,23 | 33,08 / 31,99 | **36,18** / 34,99 | 34,80 / 33,73 |
| +3% | **35,72** / 33,55 | 34,84 / 33,66 | **37,25** / 34,99 | 36,47 / 35,14 |
| +5% | **36,04** / 32,29 | 35,87 / 33,99 | **37,50** / 33,69 | 37,40 / 35,39 |
| +6% | 35,98 / 31,07 | **36,31** / 33,94 | 37,42 / 32,50 | **37,80** / 35,32 |
| +10% | 33,23 / 19,06 | **37,32** / 31,67 | 34,69 / 20,74 | **38,66** / 32,97 |

Để forecast 0% thì từ khoảng +6% bốn ca mới hơn về trung bình, nhưng lúc xấu nhất bốn ca hơn từ +3%. Nâng forecast theo thì khác (chỉ số web, bộ đã nộp):

| Nhu cầu thật | Forecast nhập | 3 ca | 4 ca |
|---|---|---|---|
| +5% | +0% | 36,99 | 36,23 |
| +5% | +5% | 36,94 | 35,77 |
| +10% | +0% | 35,12 | 38,20 |
| +10% | +5% | 38,68 | 38,67 |
| +10% | +10% | 38,88 | 38,19 |

**Hậu quả:** thấy nhu cầu tăng thì nâng forecast trước, đổi số ca sau.

## 15. Điều đã nói rồi rút lại (đừng nhắc lại như đúng)

- "Thuê kho Conventional lời €27.000–39.000", "năm nay không có phí xử lý riêng": **sai**.
- "Ba ca chỉ lời trên giấy": sai, thật là €63.398 một vòng.
- "Cứ cắt đệm là hụt hàng": chỉ đúng với mã nhỏ.
- "Luật ưu tiên khách không có tác dụng" và cả "đã chứng minh có tác dụng": chưa kết luận được.
- "SAVE đổi horizon về Middle gần như không mất gì": sai, mất khoảng 0,5 điểm.
- "Nhu cầu tăng 10% thì 3 ca vẫn hơn": chỉ đúng khi nâng forecast theo (bảng ở mục 14).
- "Lần tệ nhất trong 800 lần vẫn 24,4%": đúng với cách bốc từng cú riêng, nhưng làm đuôi xấu trông mỏng hơn thật (bảng ở mục 9.4).
