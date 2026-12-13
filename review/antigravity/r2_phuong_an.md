# PHƯƠNG ÁN TỐI ƯU ROUND 2 CHÍNH THỨC — THE FRESH CONNECTION (ANTIGRAVITY)

- **Commit kiểm định:** `35ff79c` (`Merge pull request #62`, nhánh `main`).
- **Kiểm định repo:** `npm run verify` xanh **708 / 708 test** (44 file test).
- **Trọng tài chung:** `$env:OFFICIAL_R2='1'; npx tsx scripts/eval.ts review/antigravity/r2_phuong_an.json`
  - Gốc (bộ R2 đang nhập = quyết định R1 đã nộp): **ROI chính `22,39%`**, thận trọng `20,71%`, SL trượt 1 / 2 điểm `21,60% / 20,86%`, **`ROBUST = 21,05%`** `[model]`.
  - Kết quả thật R1 của đội: **`22,53%`** `[game]`. Đội hạng 1 R1: **`28,4%`** `[game]`.
- **Quy mô tìm kiếm:** đã chấm **`44.516` kịch bản** qua 5 giai đoạn (335 độ nhạy đơn/nhóm + 29.783 quét 17 cấu hình máy × 5 chính sách & leo đồi đa seed + 10.248 tối ưu tương tác cặp ô + 3.990 tinh chỉnh sạch 0 cảnh báo đỏ + 160 lưới tinh `TopSpeed 1`).
- **Số kịch bản bị loại bởi bộ lọc chống lợi ảo & ràng buộc an toàn:** **`16.214` kịch bản** (gồm: quá tải / đuôi dây chuyền `10.837`, mẻ trộn dưới tối thiểu / rơi vào vùng chết `1.410`, thiếu biên sức chứa kho `1.313`, cảnh báo đỏ `sc-sl` `1.259`, vượt tuổi tồn `sc-age` `238`, vượt giới hạn giờ rửa máy trộn `108`, tụt availability NL `74`, biên SL SAVE không đạt `1`, còn lại thuộc giai đoạn 4 lọc chặt `P ≤ 15` và giữ nguyên `RM inspection`). Không phương án nào dùng CI `'estimate'`, không tắt kiểm tra NL nước ép, không giảm chất lượng nước ép, không hạ reliability quá 5 điểm dưới niêm yết.

> **Tóm tắt 5 dòng cho CEO:**
> 1. **Khuyên dùng phương án `CÂN BẰNG`:** **ROI chính `30,75%`** (`+8,36 điểm` so với gốc), **`ROBUST = 29,04%`** — **vượt mốc đội hạng 1 R1 (`28,4%`) ngay cả ở chỉ số ROBUST lẫn kịch bản riêng SAVE trượt −1,7 điểm (`29,86%`)** `[model]`.
> 2. **Rất sạch & an toàn vận hành:** **`0` cảnh báo đỏ**, **không dùng `TopSpeed 1`** (tránh rủi ro hỏng máy do `tolerance = Narrow`), **không đổi `orderDeadline`** (tránh đặt cược vào hệ số ước lượng), **giữ nguyên 100% 5 NCC R1** (không phải đàm phán lại hợp đồng mua hàng).
> 3. **4 đòn bẩy sinh lời lớn nhất của `CÂN BẰNG`:** (1) Nâng SL hứa sát mức giao `96% / 97% / 96%` (`+3,64 điểm ROBUST`), (2) Bật `Promotional pressure = Heavy` + chỉnh `Forecast = +5%` cả 6 SKU (`+2,75 điểm`), (3) Đổi dây chuyền `Swiss Fill 1 → Swiss Fill 2` miễn phí (`+1,68 điểm`), (4) Rút nhẹ chu kỳ sản xuất + nâng `Shelf life = 72%` + đổi `Trade unit = Pallet` (`+1,41 điểm`) `[model]`.
> 4. **Các đòn bẩy R2 mới đã thử và BỎ vì lỗ:** nhiều dây chuyền (`−0,4 đến −2,0 điểm`), máy trộn thứ 2 `FMM 4000` (`−1,5 đến −2,5 điểm`), Category Management bỏ SKU (`−0,23 đến −1,41 điểm`), Dual Sourcing (`−0,55 đến −34,6 điểm`), 2 NCC đổi niêm yết R2 `Laranja Grande` / `Dose` (`−0,83 đến −2,55 điểm`) `[model]`.
> 5. **Lựa chọn thay thế:** muốn siêu chắc không chạy `Heavy` → chọn **`AN TOÀN`** (`ROI 28,35%`, `ROBUST 26,87%`, cả 4 phòng tốt hơn gốc); muốn tối đa điểm chấp nhận rủi ro `TopSpeed 1` + đổi deadline SAVE `12.00` → chọn **`TẤN CÔNG`** (`ROI 31,94%`, `ROBUST 30,17%`, `0` cảnh báo đỏ) `[model]`.

---

## 1. Bảng so sánh 3 phương án (chạy trực tiếp bằng trọng tài chung)

Lệnh tái hiện:
```powershell
$env:OFFICIAL_R2='1'; npx tsx scripts/eval.ts review/antigravity/r2_phuong_an.json
```

| Chỉ tiêu | Gốc (R2 đang nhập) `[model]` | **AN TOÀN** `[model]` | **CÂN BẰNG (Khuyên dùng)** `[model]` | **TẤN CÔNG** `[model]` |
|---|---:|---:|---:|---:|
| **ROI chính** | 22,39% | **28,35%** (+5,96 đ) | **30,75%** (+8,36 đ) | **31,94%** (+9,55 đ) |
| **ROI thận trọng** | 20,71% | 26,24% | 28,20% | 29,57% |
| **ROI SL trượt 1 điểm** | 21,60% | 27,56% | 29,92% | 30,98% |
| **ROI SL trượt 2 điểm** | 20,86% | 26,81% | 29,00% | 29,97% |
| **ROBUST (TB 3 mức trên)** | **21,05%** | **26,87%** (+5,82 đ) | **29,04%** (+7,99 đ) | **30,17%** (+9,12 đ) |
| **ROI riêng SAVE trượt −1,7 đ** (bài học R1) | 21,56% | 27,50% | **29,86%** | 30,77% |
| **ROI đã trừ Water ẩn** (giờ rửa máy trộn) | 22,39% (7,75h) | 28,35% (7,75h, €0) | **30,58%** (9,20h, −€6.294) | 31,92% (7,98h, −€983) |
| **Operating Profit (€)** | 813.483 | 1.031.173 | **1.121.546** | 1.187.813 |
| **Investment (€)** | 3.632.840 | 3.637.429 | **3.646.967** | 3.718.602 |
| **Realized Revenue (€)** | 3.937.263 | 4.192.992 | **4.351.162** | 4.290.607 |
| **Điểm Purchasing** (CI TB, thấp hơn tốt) | 0,9302 | 0,9302 (= gốc) | **0,9302** (= gốc) | 0,9302 (= gốc) |
| **Điểm Operations** (chi phí/DT, thấp hơn tốt) | 26,79% | 24,79% (tốt hơn) | **24,23%** (tốt hơn) | 22,61% (tốt hơn) |
| **Điểm Sales** (Doanh thu €, cao hơn tốt) | 3.937.263 | 4.192.992 (tốt hơn) | **4.351.162** (tốt hơn) | 4.290.607 (tốt hơn) |
| **Điểm Supply Chain** (Tồn €, thấp hơn tốt) | 424.128 | 421.747 (tốt hơn) | 433.788 (cao hơn 2,3% do +6% sản lượng Heavy) | 427.220 (cao hơn 0,7%) |
| **SL khách: Super / Convi / SAVE** (model → hứa) | 98,1/98,8/97,7 → 92/92/92 | 98,3/98,9/97,8 → **96/97/96** | 98,0/98,6/97,6 → **96/97/96** | 97,9/98,2/98,7 → **96/96/97** |
| **Biên SL dư (Super / Convi / SAVE)** | +6,1 / +6,8 / +5,7 đ | +2,25 / +1,92 / +1,80 đ | **+2,02 / +1,62 / +1,61 đ** | +1,91 / +2,19 / +1,71 đ |
| **Adherence / Tăng ca / Obsolete** | 91,1% / 1,4h / 4,00% | 91,9% / 0,6h / 6,00% | **91,0% / 1,1h / 5,13%** | 90,3% / 0,6h / 3,58% |
| **Cảnh báo đỏ (trọng tài & web R0)** | **Không** | **Không** | **Không** | **Không** |

**Vì sao khuyên dùng `CÂN BẰNG` làm bộ chính?**
- So với `AN TOÀN`: `CÂN BẰNG` lời hơn **`+2,40 điểm` ROI chính** và **`+2,17 điểm` ROBUST**, thậm chí khi Promotion rơi xuống tận biên thấp (`4,0%`) thì `CÂN BẰNG` vẫn đạt **`29,92%` chính / `28,39%` ROBUST** — cao hơn cả mức trung bình của `AN TOÀN` (`28,35% / 26,87%`) `[model]`.
- So với `TẤN CÔNG`: `TẤN CÔNG` chỉ cao hơn `+1,13 điểm` ROBUST nhưng phải gánh đồng thời **2 giả định chưa có dữ liệu kiểm chứng**: (1) `TopSpeed 1` có `tolerance = Narrow` (nếu hỏng máy gấp 3× thay vì 1,25× thì ROBUST tụt xuống `25,51%`, thấp hơn cả `AN TOÀN`!), và (2) đổi `SAVE orderDeadline 20.00 → 12.00` (nếu thực tế không giúp tăng SL +1,44 đ mà SAVE vẫn trượt −1,7 đ như R1 → cú đấm kép −3,14 đ làm ROI tụt về `27,99%`, thua `CÂN BẰNG` ở mức `29,86%`) `[model]`.

---

## 2. Bảng ĐIỀN GAME đầy đủ cho phương án khuyên dùng (`CÂN BẰNG`)

Ghi chú tên sản phẩm thật trong game `[game, round0.json meta.skuNames]`:
- `Orange 1L` = **Fressie Orange 1 liter** | `C-power 1L` = **Fressie Orange/Mango+C 1L** | `Mango 1L` = **Fressie Orange/Mango 1 liter**
- `Orange PET` = **Fressie Orange PET** | `C-power PET` = **Fressie Orange/C-power PET** | `Mango PET` = **Fressie Orange/Mango PET**

### 2.1. Phòng Purchasing (GIỮ NGUYÊN 100% — không sửa ô nào!)

| Màn hình / Ô | Cũ (R2 đang nhập) `[game]` | Mới (`CÂN BẰNG`) | Ghi chú |
|---|---|---|---|
| **Pack** — Supplier & điều khoản | Tight · Truck · FTL · High · 2 days · 8w · 87% | **giữ** | CI game đã khóa `0,9692` |
| **PET** — Supplier & điều khoản | Transparant · Truck · FTL · High · 1 day · 8w · 93% | **giữ** | CI game đã khóa `0,9998` |
| **Orange** — Supplier & điều khoản | Squeeze · Boat · Tank · High · 2 days · 8w · 88% | **giữ** | CI game đã khóa `0,9521` |
| **Mango** — Supplier & điều khoản | Bio Mango · Boat · IBC · High · 1 week · 8w · 98% | **giữ** | CI game đã khóa `0,9891` |
| **Vitamin C** — Supplier & điều khoản | C Plus Plus · Boat · IBC · Middle · 2 days · 8w · 90% | **giữ** | CI game đã khóa `0,7410` |
| **Dual Sourcing (mới R2)** — Orange / Mango / Vitamin C | Không chọn NCC phụ | **giữ** (không bật) | Bật tốn €20k/NCC, giảm ROBUST |

### 2.2. Phòng Operations

| Màn hình / Ô | Cũ (R2 đang nhập) `[game]` | Mới (`CÂN BẰNG`) | Ghi chú |
|---|---|---|---|
| **RM Warehouse** — Pallet locations | 500 | **510** | Đáp ứng +6% sản lượng Heavy, giữ biên an toàn ≥ 1,15× tồn TB |
| **RM Warehouse** — Permanent employees (FTE) | 2 | **giữ** (2) | Tối ưu giờ công |
| **RM Warehouse** — Intake time (days) | 3 | **giữ** (3) | Không tăng > 3 (tránh lợi ảo Tank) |
| **RM Warehouse** — Inspection (Pack / PET / Orange / Mango / Vit C) | Off / Off / Off / **On / On** | **giữ** (Off / Off / Off / **On / On**) | Tuyệt đối không tắt Mango & Vit C |
| **Production — Mixer chính** | Fruitmix MQ | **giữ** (Fruitmix MQ) | Đủ tải (`39,4%`), 0 L dư |
| **Production — Extra mixers (mới R2)** | Không có | **giữ** (không thêm) | Thêm FMM 4000 giảm −1,5 đ ROBUST |
| **Production — Bottling line chính** | Swiss Fill 1 | **Swiss Fill 2** | Đổi miễn phí 0 €, nhanh hơn (3.300 vs 3.000 L/h), tolerance giữ Middle |
| **Production — Extra bottling lines (mới R2)** | Không có | **giữ** (không thêm) | 1 dây chuyền thắng 2 dây chuyền |
| **Production — Gán SKU vào Line & Mixer (mới R2)** | Cả 6 SKU → Line chính & Mixer chính | **Cả 6 SKU → Swiss Fill 2 & Fruitmix MQ** | Kiểm kỹ đủ cả 6 SKU, tránh bỏ trống! |
| **Production — Shifts (Swiss Fill 2)** | 4 | **giữ** (4) | 4 ca thắng 3 ca khi chạy Heavy (tăng ca chỉ 1,1h vs 4,3h, 0 cảnh báo đỏ) |
| **Production — SMED** | On | **giữ** (On) | Giảm 30% changeover |
| **Production — Increase speed** | On | **giữ** (On) | +10% tốc độ (3.630 L/h) |
| **Production — Preventive maintenance** | A little (`Minimal`) | **giữ** (A little) | Tối ưu cân bằng giờ PM / hỏng máy |
| **Production — Breakdown training** | On | **giữ** (On) | Giảm 40% hỏng máy |
| **FG Warehouse** — Pallet locations | 1.465 | **1.410** | Tồn TP gọn hơn nhờ rút chu kỳ sản xuất (`Cube 86,95%`, overflow chỉ €2.343) |
| **FG Warehouse** — Permanent employees (FTE) | 3 | **giữ** (3) | Kết hợp đổi `Trade unit = Pallet` giảm thời vụ kho TP €29,5k → €22,3k |

### 2.3. Phòng Supply Chain

| Màn hình / Ô | Cũ (R2 đang nhập) `[game]` | Mới (`CÂN BẰNG`) | Ghi chú |
|---|---|---|---|
| **Frozen period** (weeks) | 3 | **giữ** (3) | Khớp chu kỳ dài nhất = 15 ngày (3 tuần) |
| **Components — Pack** (SS / Lot size, tuần) | 2,1 / 1,2 | **2,6** / **giữ** (1,2) | Giữ Availability NL = 100% khi tăng sản lượng Heavy |
| **Components — PET** (SS / Lot size, tuần) | 1,4 / 0,3 | **giữ** (1,4) / **0,4** | Tăng nhẹ cỡ lô giảm số chuyến FTL |
| **Components — Orange** (SS / Lot size, tuần) | 4,0 / 0,5 | **4,2** / **giữ** (0,5) | Đệm an toàn cho Squeeze (`rel 78%`) |
| **Components — Mango** (SS / Lot size, tuần) | 4,6 / 2,6 | **4,2** / **giữ** (2,6) | Hạ nhẹ tồn dư Mango |
| **Components — Vitamin C** (SS / Lot size, tuần) | 4,4 / 2,1 | **giữ** (4,4 / 2,1) | Giữ Availability = 100% |
| **Fressie Orange 1 liter** (`Orange 1L`) — Interval / SS | 4 ngày / 2,8 tuần | **3 ngày** / **2,9 tuần** | Tuổi tối đa 3,46 / 5,60w; mẻ 82.805 L (0 L dư) |
| **Fressie Orange/Mango+C 1L** (`C-power 1L`) — Interval / SS | 6 ngày / 2,5 tuần | **5 ngày** / **2,3 tuần** | Tuổi tối đa 3,26 / 5,60w; mẻ 46.135 L (0 L dư) |
| **Fressie Orange/Mango 1 liter** (`Mango 1L`) — Interval / SS | 15 ngày / 2,2 tuần | **13 ngày** / **2,0 tuần** | Tuổi tối đa 4,48 / 5,60w; mẻ 33.443 L (0 L dư) |
| **Fressie Orange PET** (`Orange PET`) — Interval / SS | 8 ngày / 2,0 tuần | **7 ngày** / **1,9 tuần** | Tuổi tối đa 3,26 / 5,60w; mẻ 76.973 L (0 L dư) |
| **Fressie Orange/C-power PET** (`C-power PET`) — Interval / SS | 15 ngày / 2,7 tuần | **giữ** (15 ngày) / **2,1 tuần** | Tuổi tối đa 5,05 / 5,60w; mẻ 18.976 L (tránh vùng chết 12k–16k L!) |
| **Fressie Orange/Mango PET** (`Mango PET`) — Interval / SS | 10 ngày / 2,4 tuần | **giữ** (10 ngày) / **2,0 tuần** | Tuổi tối đa 3,93 / 5,60w; mẻ 35.083 L (0 L dư) |

### 2.4. Phòng Sales

| Màn hình / Ô | Super (Cũ → Mới) | Convi (Cũ → Mới) | SAVE (Cũ → Mới) | Ghi chú |
|---|---|---|---|---|
| **Service level type** (khóa R2) | Order lines → **giữ** | Order lines → **giữ** | Order lines → **giữ** | Khóa trong game |
| **Service level hứa (%)** | 92% → **96%** | 92% → **97%** | 92% → **96%** | Biên dư: +2,02 / +1,62 / +1,61 đ |
| **Shelf life (%)** | 68% → **72%** | 68% → **72%** | 68% → **72%** | Nâng đồng bộ cả 3 khách (tuổi cho phép 5,6 tuần) |
| **Payment term (tuần)** | 1 → **giữ** (1) | 1 → **giữ** (1) | 1 → **giữ** (1) | Tối ưu AR (mỗi +1w mất −0,17 đến −0,50 đ) |
| **Trade unit** | Box → **Pallet** | Pallet layer → **Pallet** | Pallet → **giữ** (Pallet) | Tiết kiệm ~€7,2k–€10,7k thời vụ kho TP, CI giảm rất ít (`−0,0012` / `−0,0002`) |
| **Order deadline** | 17.00 → **giữ** (17.00) | 12.00 → **giữ** (12.00) | 20.00 → **giữ** (20.00) | Không đặt cược vào hệ số deadline ước lượng |
| **Promotional pressure** | Light → **Heavy** | Light → **Heavy** | Light → **Heavy** | CI bảng: Super `1,0281`, Convi `1,0432`, SAVE `0,9933` |
| **Promotion horizon** (khóa R2) | Middle → **giữ** | Middle → **giữ** | Long → **giữ** | Khóa trong game |
| **Order mgmt — Shortage rule** | Proportional → **giữ** | *(chung 3 khách)* | *(chung 3 khách)* | Hệ số model = 0 |
| **Category management (mới R2)** | Giữ tick đủ 6 SKU | Giữ tick đủ 3 PET (3 1L khóa) | Giữ tick đủ 6 SKU | Giữ đủ 15/15 ô mở! |
| **Forecasting (mới R2) — cả 6 SKU** | 0% → **+5%** (cả 6 SKU) | *(chung 6 SKU)* | *(chung 6 SKU)* | `Orange 1L: 132.195`, `C-power 1L: 43.995`, `Mango 1L: 11.550`, `Orange PET: 174.405`, `C-power PET: 18.900`, `Mango PET: 53.865` đv/tuần (lệch chỉ `−0,6% đến −1,5%`) |

### 2.5. Khác biệt nhanh nếu CEO chọn `AN TOÀN` hoặc `TẤN CÔNG`

- **Nếu chọn `AN TOÀN`** (`ROI 28,35%`, `ROBUST 26,87%`):
  - **Sales:** Promotional pressure đổi thành **Super `None` / Convi `Middle` / SAVE `Middle`**; giữ **Forecast = `0%`** cả 6 SKU. Giữ SL hứa `96 / 97 / 96`, Shelf life `72 / 72 / 72`, Trade unit `Pallet / Pallet / Pallet`, Order deadline gốc.
  - **Ops:** `Swiss Fill 2` (4 ca), kho NL **`470`**, kho TP **`1.430`**.
  - **SC:** giữ nguyên cả 6 **Production interval gốc** (`4 / 6 / 15 / 8 / 15 / 10` ngày → giờ rửa máy trộn `7,75h`, không tốn Water ẩn!); SS TP = `2,7 / 2,4 / 2,0 / 2,0 / 1,9 / 2,4`; SS NL = `2,6 / 1,2 / 4,2 / 4,2 / 3,6` (giữ nguyên mọi lot size NL gốc).
- **Nếu chọn `TẤN CÔNG`** (`ROI 31,94%`, `ROBUST 30,17%`):
  - **Ops:** đổi dây chuyền chính sang **`TopSpeed 1`** (4 ca, SMED, speed, PM A little, training), kho NL **`480`**, kho TP **`1.390`**.
  - **Sales:** SL hứa **`96% / 96% / 97%`**, giữ **Shelf life `68% / 68% / 68%`**, Promotional pressure **Super `None` / Convi `Heavy` / SAVE `Heavy`** + **Forecast `+5%`** cả 6 SKU, Trade unit `Pallet / Pallet / Pallet`, **Order deadline** `Super 17.00 / Convi 14.00 / SAVE 12.00`.
  - **SC:** Interval `4 / 6 / 14 / 7 / 15 / 10`; SS TP `2,8 / 2,4 / 2,2 / 2,0 / 2,5 / 2,1`; SS NL `2,6 / 1,4 / 4,2 / 4,2 / 4,8` (giữ nguyên mọi lot size NL gốc).

---

## 3. Đóng góp từng nhóm thay đổi, Độ nhạy đòn bẩy & Xung đột 4 VP

### 3.1. Xếp hạng đòn bẩy đơn lẻ (Giai đoạn 1 — 335 kịch bản so với gốc `ROBUST = 21,05%`)

| Hạng | Nhóm / Ô thay đổi đơn lẻ | ROI chính `[model]` | ROBUST `[model]` | ΔROBUST | Cảnh báo / Lưu ý |
|---:|---|---:|---:|---:|---|
| 1 | SL hứa cả 3 khách = `96%` (từ `92%`) | 25,98% | 24,60% | **+3,55 đ** | 0 cảnh báo đỏ — đòn bẩy sạch lớn nhất |
| 2 | Đổi dây chuyền `TopSpeed 1` 3 ca | 25,56% | 24,42% | +3,37 đ | Đỏ `sc-sl`; `tolerance = Narrow` ước lượng |
| 3 | Đổi dây chuyền `Swiss Fill 2` 3 ca | 24,72% | 23,49% | +2,43 đ | Đỏ `sc-sl` (khi giữ Heavy sẽ quá căng) |
| 4 | Promo `Heavy` cả 3 khách (khớp forecast `+5%`) | 24,43% | 23,05% | **+2,00 đ** | Riêng `SAVE Heavy` đóng góp `+1,65 đ`, `Convi Heavy` `+0,53 đ` |
| 5 | Đổi dây chuyền `TopSpeed 1` 4 ca | 24,23% | 22,94% | +1,89 đ | 0 cảnh báo đỏ; `Narrow` ước lượng |
| 6 | Promo `Middle` cả 3 khách (forecast `0%`) | 22,94% | 21,58% | +0,53 đ | 0 cảnh báo đỏ |
| 7 | Đổi dây chuyền `Swiss Fill 2` 4 ca | 22,87% | 21,57% | **+0,52 đ** | 0 cảnh báo đỏ; giải phóng ~10,6 giờ/tuần! |
| 8 | Đổi `Trade unit` Super `Box → Pallet` | 22,61% | 21,27% | +0,22 đ | Luật kho TP (3 phút/thùng vs 6 phút/pallet) |
| 9 | Đổi `SAVE orderDeadline 20.00 → 12.00` | 22,60% | 21,26% | +0,21 đ | Dựa vào hệ số ước lượng `0,18 đ/giờ` |
| 10 | Nâng `Shelf life` 3 khách `68% → 70%` | 22,62% | 21,28% | +0,23 đ | Nếu không rút interval, >72% sẽ tăng hủy |
| — | Mọi phương án **Category Mgmt** (15 ô / 6 SKU) | 20,98–22,16% | 19,65–20,82% | **−0,23 đến −1,41 đ** | 100% làm giảm ROBUST |
| — | Mọi phương án **Dual Sourcing** (6 NCC phụ) | 21,34–21,84% | 20,10–20,50% | **−0,55 đến −34,6 đ** | Phí €20k/round, không bù nổi |

### 3.2. Nghĩ như 4 VP: lợi ích từng phòng vs thảm họa khi ghép không hòa giải

| Kịch bản `[model]` | ROI chính | ROBUST | Pur (CI) | Ops (%DT) | Sales (DT €) | SC (Tồn €) | SL 3 khách | Cảnh báo đỏ |
|---|---:|---:|---:|---:|---:|---:|---|---|
| Gốc (R2 đang nhập) | 22,39% | 21,05% | 0,9302 | 26,79% | 3.937.263 | 424.128 | 98,1 / 98,8 / 97,7% | Không |
| **VP Sales** (SL 96/97/96, shelf 74%, Heavy +5%) | 27,76% | 25,21% | 0,9302 | 25,61% | **4.361.674** | 457.212 *(xấu)* | 97,4 / 98,0 / 97,0% | `sc-sl`, `sc-age` |
| **VP Ops** (`SF2` 3 ca, kho 400/1.200) | 24,94% | 23,71% | 0,9302 | **24,27%** | 3.915.997 *(xấu)* | 405.840 | 97,6 / 98,2 / 97,2% | `sc-sl` |
| **VP Purchasing** (top bảng CI ≤5đ niêm yết) | 22,42% | 21,08% | **0,9283** | 26,80% | 3.935.887 | 423.698 | 98,1 / 98,7 / 97,7% | Không |
| **VP Supply Chain** (cắt sâu SS TP/NL + rút chu kỳ) | 22,47% | 17,37% | 0,9302 | 27,18% *(xấu)* | 3.859.818 *(xấu)* | **312.376** | 95,7 / 97,0 / 94,6% | `sc-sl` |
| **GHÉP 4 VP (chưa hòa giải)** | **16,37%** | **1,90%** | 0,9283 | 26,23% | 3.712.635 | 313.244 | **92,5 / 94,3 / 90,8%** | `sc-sl` |
| **Hòa giải tối ưu (`CÂN BẰNG`)** | **30,75%** | **29,04%** | 0,9302 | **24,23%** | **4.351.162** | 433.788 | **98,0 / 98,6 / 97,6%** | **Không** |

**Bài học hòa giải liên phòng:** Khi VP Ops giảm xuống 3 ca và VP SC cắt mạnh tồn về €312k để đẹp KPI phòng mình, SL giao thực tế sập xuống `90,8–94,3%` — nếu VP Sales vẫn hứa `96/97/96%` thì đội bị phạt gấp đôi theo bảng CI, **ROBUST sụp từ `21,05%` xuống `1,90%`**! Hòa giải đúng: **Ops nâng tốc độ bằng `Swiss Fill 2` nhưng GIỮ 4 ca** để bảo vệ adherence `91%`, **SC chỉ hạ nhẹ SS TP SKU nhỏ và rút chu kỳ vừa phải** (tăng tồn nhẹ 2,3% để nuôi sản lượng Heavy +6%), đổi lại **Sales thu thêm +€414k doanh thu sạch** → tổng ROI tăng **`+8,36 điểm`**!

### 3.3. Đóng góp từng nhóm thay đổi (bỏ riêng từng nhóm — xếp giảm dần theo ΔROBUST)

**A. Phương án `CÂN BẰNG` (khuyên dùng — ROI chính `30,75%`, ROBUST `29,04%`):**

| Hạng | Nhóm thay đổi bị bỏ khỏi `CÂN BẰNG` | ROI chính nếu bỏ | ROBUST nếu bỏ | **Đóng góp ROI chính** | **Đóng góp ROBUST** | Ghi chú khi bỏ |
|---:|---|---:|---:|---:|---:|---|
| 1 | Nâng SL hứa (`92% → 96/97/96%`) | 26,83% | 25,41% | **+3,92 đ** | **+3,64 đ** | Bài học lớn nhất từ R1 |
| 2 | `Promotional pressure Heavy` + `Forecast +5%` | 27,74% | 26,29% | **+3,01 đ** | **+2,75 đ** | Động cơ tăng trưởng R2 (+€270k doanh thu) |
| 3 | Đổi dây chuyền `Swiss Fill 1 → Swiss Fill 2` | 29,67% | 27,36% | **+1,08 đ** | **+1,68 đ** | Giữ `SF1` bị quá căng giờ khi chạy Heavy (`sc-sl`) |
| 4 | Chỉnh Interval & SS TP 6 SKU (SC) | 29,79% | 28,35% | +0,97 đ | **+0,69 đ** | Không rút chu kỳ/SS thì vi phạm `sc-age` ở 72%! |
| 5 | Nâng `Shelf life` 3 khách `68% → 72%` | 30,27% | 28,60% | +0,48 đ | **+0,44 đ** | Chỉ có lãi nhờ đi cặp với nhóm #4 |
| 6 | Đổi `Trade unit` Super/Convi → `Pallet` | 30,47% | 28,76% | +0,28 đ | **+0,28 đ** | Giảm thời vụ kho TP €30k → €22k |
| 7 | Chỉnh SS & Lot size 5 NL (SC) | 30,78% | 28,95% | −0,03 đ | **+0,09 đ** | Bỏ đi bị `sc-sl` ở 1 SKU khi sản lượng tăng |
| 8 | Tối ưu sức chứa kho NL `510` / TP `1.410` | 30,67% | 28,96% | +0,08 đ | **+0,08 đ** | Tiết kiệm chỗ trống kho TP, bù chỗ kho NL |

**B. Phương án `AN TOÀN` (`28,35%` / `ROBUST 26,87%`):**
`Nâng SL hứa (+3,68 đ ROBUST)` > `Đổi SF1 → SF2 (+1,00 đ)` > `Promo None/Mid/Mid (+0,78 đ)` > `Trade unit Pallet (+0,26 đ)` > `Shelf life 72% (+0,25 đ)` > `SC TP (+0,16 đ)` > `Kho NL/TP (+0,11 đ)` > `SC NL (+0,09 đ)` `[model]`.

**C. Phương án `TẤN CÔNG` (`31,94%` / `ROBUST 30,17%`):**
`Nâng SL hứa (+4,06 đ ROBUST)` > `Promo None/Heavy/Heavy + fc +5% (+2,51 đ)` > `Đổi SF1 → TopSpeed 1 (+1,89 đ)` > `Order deadline SAVE 12.00 / Convi 14.00 (+1,44 đ)` > `Trade unit Pallet (+0,28 đ)` > `SC NL (+0,17 đ)` > `SC TP (+0,15 đ)` > `Kho NL/TP (+0,12 đ)` `[model]`.

---

## 4. Tổng kết các đòn bẩy mới của Round 2 đã thử

| Đòn bẩy mới R2 | Đã thử gì | Kết quả tốt nhất `[model]` | Quyết định | Vì sao |
|---|---|---|---|---|
| **1. Đổi dây chuyền chính** (`SF2`, `TS1`) | Quét `SF1 / SF2 / TS1` × `3–5 ca` × `PM/SMED/speed` | `SF2 4ca` (`+1,68 đ` trong `CÂN BẰNG`); `TS1 4ca` (`+1,89 đ` trong `TẤN CÔNG`) | **CHỌN `SF2`** (`AN TOÀN`, `CÂN BẰNG`), **`TS1`** (`TẤN CÔNG`) | Phí đổi `0 €` `[game]`. `SF2` tăng tốc 3.000→3.300 L/h mà vẫn giữ `tolerance = Middle`. `TS1` nhanh hơn nữa (4.000 L/h, chỉ 2 người/ca) nhưng có rủi ro `tolerance = Narrow`. `4 ca` thắng `3 ca` khi chạy Heavy (tăng ca 1,1h vs 4,3h, không đỏ `sc-sl`). |
| **2. Nhiều dây chuyền** (`SF2 + MF1`, `TS1 + MF1`, chia 1L / PET) | Quét 6 cấu hình 2 dây chuyền (`2ca+2ca`, `3ca+2ca`) + tối ưu sâu | `SF2 3ca + MF1 2ca`: `ROBUST 26,42%` (kém `SF2 4ca` `−0,44 đ` ở cùng chính sách; kém `CÂN BẰNG` `−2,62 đ`); `TS1 2ca + MF1 2ca`: `ROBUST 28,07%` (kém `TS1 4ca` `−2,10 đ`) | **BỎ** | Bỏ được `size changeover` (~3h/tuần) nhưng phải gánh thêm phí năm `€100k × ½ = €50k`, lương 2 công nhân × 2 ca = `€80k`, và đầu tư `+€500k` của `MultiFlex 1` — chi phí cố định lớn gấp nhiều lần tiết kiệm changeover. |
| **3. Máy trộn (`MegaChurn 20`) & 2 máy trộn (`FMQ + FMM 4000`)** | Quét `FMQ`, `MC20`, `FMQ + FMM 4000`, `MC20 + FMM 4000`, kể cả cặp với `shelf life 74–80%` | `SF2 4ca + FMQ + FMM`: `ROBUST 25,29%` (kém 1 máy `FMQ` `−1,57 đ` ở chính sách cũ; với Heavy tại 74–80% tối đa `24,26%` main vs `29,61%` của `FMQ` đơn) | **BỎ** (giữ `Fruitmix MQ`) | **Phát hiện quan trọng về "vùng chết" máy trộn:** `Fruitmix MQ` (`8.000–12.000 L`) có vùng chết `12.000–16.000 L` (2 mẻ tối thiểu 16k L!). Nếu `C-power PET` đặt `P = 11–13 ngày` sẽ sinh dư 514–2.897 L/tuần, nhưng đặt `P = 15 ngày` (18.976 L, 2 mẻ) hoặc `P = 7–9 ngày` (1 mẻ) thì **0 L dư** mà không cần tốn €15k phí + €100k đầu tư mua thêm `FMM 4000`. `MegaChurn 20` có vùng chết `20k–30k L` và giờ rửa 3h/lần (tốn Water hơn). |
| **4. Category management** (15 ô mở) | Quét từng ô đơn lẻ (15 ô), bỏ trọn từng SKU (6 SKU), và ghép thử lên đỉnh của cả 5 chính sách tối ưu | Tốt nhất (ít lỗ nhất) là bỏ `Super\|Mango 1L`: **`−0,23 đ`** ở gốc và **`−0,38 đến −0,40 đ`** trên đỉnh tối ưu; bỏ cả SKU `Mango 1L`: **`−1,38 đ`** | **BỎ** (giữ đủ 15/15 ô) | Mọi SKU đều có biên lợi nhuận gộp dương khá cao (kể cả slowmover `Mango 1L` và `C-power PET`), trong khi chi phí cố định dây chuyền/kho không giảm tương ứng và CI khách khi cắt SKU còn chưa đo trong game. |
| **5. Promotional pressure** (64 tổ hợp `Super × Convi × SAVE`) | Quét đủ 64 tổ hợp × khớp forecast + kiểm biên thấp (`4,0%`) / giữa (`4,75%`) / cao (`5,5%`) | `Heavy / Heavy / Heavy` thắng ở cả 3 biên cho `CÂN BẰNG` (`ROBUST 28,39% / 29,04% / 29,61%`); `None / Heavy / Heavy` đạt `ROBUST 30,17%` ở `TẤN CÔNG`; `None / Middle / Middle` đạt `ROBUST 26,87%` ở `AN TOÀN` | **CHỌN** (`H/H/H` cho `CÂN BẰNG`, `N/M/M` cho `AN TOÀN`, `N/H/H` cho `TẤN CÔNG`) | `Convi` và `SAVE` là khách Value-for-Money (nhu cầu tăng ×2, riêng `SAVE` chiếm 56% doanh thu → `+1,65 đ`, `Convi` `+0,53 đ`) trong khi CI bảng chỉ giảm `−0,0045` (`Light → Heavy`). Với `Super`, trong `CÂN BẰNG` khi tất cả 6 SKU đặt `forecast +5%`, đặt `Super = Heavy` giúp nhu cầu 1L khớp sát `+5%` hơn (ít hủy thừa hơn), nhỉnh hơn `Super = None` ở cả 3 biên (`+0,05 đ` TB ROBUST). |
| **6. Forecasting** (`−100% … +305%`, bước 5%) | Khớp `suggestPct` và kiểm `+5%` trên mỗi SKU (cấm bias âm thấp hơn `suggestPct`) | `CÂN BẰNG` & `TẤN CÔNG`: **`+5%`** cả 6 SKU (bias còn `−0,6% đến −1,5%` ở `CÂN BẰNG`, `−0,3% đến +0,2%` ở `TẤN CÔNG`); `AN TOÀN`: **`0%`** cả 6 SKU | **CHỌN** (`+5%` khi chạy `Heavy`) | Luật game: game KHÔNG tự chỉnh forecast theo promotion `[game, R2_Sales_ket_luan_thu]`. Nếu chạy `Heavy` mà quên nâng forecast lên `+5%`, tồn hiệu dụng hụt gây thiếu hàng & trượt SL thật. |
| **7. Dual Sourcing** (Orange / Mango / Vit C) | Quét 6 NCC phụ ở SS hiện tại và ở SS thấp (`1,0–1,5` tuần) + kiểm ghép trên đỉnh tối ưu | Ở SS hiện tại: **`−0,55 đ`** (đúng phí cố định €20k/round); hạ SS về `1,0–1,5w`: **`−0,78 đến −34,6 đ`** | **BỎ** | Availability NL của 5 NCC hiện tại đã đạt **100,00%** `[model]` nhờ SS NL hợp lý; trả €20.000/round/NCC phụ không tạo thêm SL nào. |
| **8. NCC đổi niêm yết R2** (`Laranja Grande`, `Dose`) & đổi NCC khác (`AA Packs`, `Novarcis`) | Quét toàn bộ NCC × mọi tổ hợp điều khoản có trong bảng CI game (giữ chất lượng ≥ gốc) | `Laranja Grande` (`High`, `pay 8w`): **`−2,31 đến −2,55 đ`** vs `Squeeze`; `Dose` (`Poor/Middle`, `pay 8w`): **`−0,83 đến −1,33 đ`** vs `C Plus Plus`; `AA Packs` (`FTL`, `rel 85%`): chỉ **`+0,03 đ`** vs `Tight` | **BỎ** (giữ cả 5 NCC R1) | `Laranja Grande` và `Dose` đắt hơn hẳn `Squeeze` / `C Plus Plus` sau khi quy về cùng điều kiện `pay 8w` và chất lượng `High`. `AA Packs` chỉ hơn `+0,03 đ` (~€1k) nhưng chịu rủi ro NCC mới chưa biết reliability/rejection thực tế. |
| **9. Shortage rule & các ô khóa** | Giữ `Proportional`, `Frozen = 3`, `SL type = Order lines`, `Promotion horizon` gốc | Không đổi số (`COEFFS.shortagePriorityShare = 0`) | **GIỮ NGUYÊN** | Đúng luật chống lợi ảo. |

---

## 5. Rủi ro, kiểm soát lợi ảo & Biến thể "không dựa vào chỗ chưa mô hình"

### 5.1. Rà soát Luật chống lợi ảo mục 1 (những cạm bẫy đã phát hiện & chặn)

1. **Bẫy tắt `RM inspection` của Mango & Vitamin C (phát hiện mới):** Trong `src/model/ops.ts:179,275`, `rmInspection` chỉ nối với hỏng dây chuyền của bao bì (`Pack`, `PET`), KHÔNG có phạt phế phẩm khi tắt kiểm tra `Mango` / `Vitamin C`. Nếu để bộ tối ưu tự do, nó tắt cả 2 để ăn gian ~€3k giờ kho NL (`+0,08 đ` lợi ảo). **Đã chặn cứng** — cả 3 phương án đều giữ bật `RM inspection` cho `Mango` và `Vitamin C` như R1.
2. **Bẫy hạ reliability gấp đôi (`−10 điểm` dưới niêm yết):** Ở R1 đội đã hạ `Squeeze` (`93→88%`), `Tight` (`92→87%`), `Transparant` (`98→93%`), `C Plus Plus` (`95→90%`). Nếu tiếp tục hạ thêm −5 điểm (`Squeeze 83%`), thực tế ngoại suy tụt về ~68% rất nguy hiểm. **Đã chặn cứng** — cả 3 phương án giữ nguyên 100% hợp đồng R1.
3. **Bẫy `Water` ẩn theo giờ rửa máy trộn (ASSUMPTIONS mục 51):** R1 thật Water nhảy từ €18.147 → €33.689 (`×1,86`) khi giờ rửa máy trộn tăng `×1,84` (`7,75h`). Chúng tôi tính thẳng **Water-adjusted ROI** (`ΔWater = €33.689 × (cleanH / 7,75 − 1)`):
   - `AN TOÀN`: `7,75h` → Water ẩn **`€0`** (`WaterAdj = 28,35%`).
   - `CÂN BẰNG`: `9,20h` → Water ẩn ước tính **`€6.294` (`−0,17 điểm`)** → `WaterAdj = 30,58%` (vẫn rất cao!).
   - `TẤN CÔNG`: `7,98h` → Water ẩn ước tính **`€983` (`−0,02 điểm`)** → `WaterAdj = 31,92%`.
4. **Cảnh báo web & trọng tài:** Đã chạy `crossWarnings` trên cả 2 gốc (gốc R0 của web và gốc R2 của trọng tài) — cả 3 phương án có **`0` cảnh báo đỏ**, `0` dòng `Rủi ro SL`, `0` ô CI `'estimate'`, mọi `interval ≤ 15 ngày` (không dính cảnh báo `sc-frozen-pi`).

### 5.2. Biến thể "không dựa vào chỗ chưa mô hình / ước lượng thô"

| Phương án / Biến thể `[model]` | ROI chính | ROBUST | Thận trọng | SAVE −1,7 đ | Cảnh báo đỏ | Nhận xét |
|---|---:|---:|---:|---:|---|---|
| **`AN TOÀN`** (chuẩn) | **28,35%** | **26,87%** | 26,24% | 27,50% | Không | Không dùng `TopSpeed`, `Heavy`, hay đổi `deadline` |
| ↳ `AN TOÀN` — bỏ đổi `Trade unit` (giữ Box/Layer) | 28,09% | 26,61% | 25,98% | 27,24% | Không | Chỉ giảm `−0,26 đ` |
| **`CÂN BẰNG`** (chuẩn — khuyên dùng) | **30,75%** | **29,04%** | 28,20% | 29,86% | Không | Chỉ dựa vào ước lượng `Heavy promo` + `Trade unit` |
| ↳ `CÂN BẰNG` — bỏ đổi `Trade unit` (giữ Box/Layer) | 30,47% | 28,76% | 27,92% | 29,58% | Không | Vẫn > 30,4% chính / 28,7% ROBUST |
| ↳ `CÂN BẰNG` — hạ `Heavy → Middle` + forecast `0%` | 28,45% | 26,80% | 25,93% | 27,60% | Không | Tương đương `AN TOÀN` (`28,35%`) |
| **`TẤN CÔNG`** (chuẩn) | **31,94%** | **30,17%** | 29,57% | 30,77% | Không | Dựa thêm `TopSpeed 1 (Narrow)` + `SAVE deadline 12.00` |
| ↳ `TẤN CÔNG` — đổi `TopSpeed 1 → Swiss Fill 2` | 30,82% | 29,16% | 28,68% | 29,65% | Không | Mất `−1,01 đ` ROBUST nếu bỏ `TopSpeed 1` |
| ↳ `TẤN CÔNG` — giữ `orderDeadline` gốc (SAVE hứa 96%) | 31,02% | 29,44% | 28,91% | 30,15% | Không | Mất `−0,73 đ` ROBUST nếu bỏ đổi `deadline` |
| ↳ `TẤN CÔNG` — hạ `Heavy → Middle` + forecast `0%` | 29,93% | 28,07% | 27,25% | 28,81% | Không | Mất `−2,10 đ` ROBUST |

### 5.3. Bảng phép thử căng (Stress Tests) khi giả định sai

| Kịch bản stress `[model]` | **AN TOÀN** (ROI / ROBUST) | **CÂN BẰNG** (ROI / ROBUST) | **TẤN CÔNG** (ROI / ROBUST) | Ý nghĩa rủi ro |
|---|---:|---:|---:|---|
| **Cơ sở (model chuẩn)** | **28,35% / 26,87%** | **30,75% / 29,04%** | **31,94% / 30,17%** | Mốc chuẩn (gốc 22,39% / 21,05%) |
| SL cả 3 khách trượt **−1 / −2 điểm** | 27,56% / 26,81% | **29,92% / 29,00%** | 30,98% / 29,97% | Cả 3 đều rất bền tới −2 điểm |
| SL cả 3 khách trượt **−3 / −4 điểm** | 24,88% / 21,96% | **26,45% / 22,88%** | 26,88% / 23,47% | Trượt 4 điểm vẫn cao hơn gốc |
| **Riêng SAVE trượt −1,7 điểm** (bài học R1) | 27,50% | **29,86%** | 30,77% | `CÂN BẰNG` giữ gần 30% |
| **Riêng SAVE trượt −2,5 điểm** (sốc nặng) | 26,81% | **28,84%** | 29,33% | `CÂN BẰNG` vẫn vượt top 1 R1 (`28,4%`) |
| **Cú đấm kép SAVE** (deadline 12.00 vô tác dụng + trượt −1,7 đ = −3,14 đ) | 27,50% *(không bị)* | **29,86%** *(không bị)* | **27,99%** *(tụt −3,95 đ!)* | Lý do chính KHÔNG khuyên dùng đổi deadline làm bộ chính |
| **Promo biên THẤP** (`Heavy = 4,0%`, `Mid = 1,5%`) | 28,09% / 26,65% | **29,92% / 28,39%** | 31,24% / 29,63% | Kể cả biên thấp, `CÂN BẰNG` vẫn vượt `AN TOÀN` |
| **Promo biên CAO** (`Heavy = 5,5%`, `Mid = 2,0%`) | 28,60% / 27,08% | **31,56% / 29,61%** | 32,38% / 30,37% | Dư địa tăng khi Heavy sát 5,5% |
| **Sốc biến động CV do Promo** (`B = 0,7`, không co kho TP, SL −1 đ) | 25,04% / 24,28% | **26,78% / 25,97%** | 27,82% / 27,01% | Chịu sốc CV mạnh vẫn lời +4–5 đ so với R1 |
| **`TopSpeed 1 Narrow` nặng ×2,0** (mặc định 1,25) | 28,35% / 26,87% *(miễn nhiễm)* | **30,75% / 29,04%** *(miễn nhiễm)* | 31,29% / 28,54% *(adh 88,5%)* | `TẤN CÔNG` mất lợi thế ROBUST trước `CÂN BẰNG`! |
| **`TopSpeed 1 Narrow` nặng ×3,0** (xấu cực đoan) | 28,35% / 26,87% *(miễn nhiễm)* | **30,75% / 29,04%** *(miễn nhiễm)* | **30,32% / 25,51%** *(adh 86,0%)* | `TẤN CÔNG` tụt sâu dưới cả `AN TOÀN`! |
| **Obsolete bi quan** (`obsoleteSpreadIntervalExp = 0,0`) | 26,42% / 24,91% (obs 8,5%) | **27,72% / 25,60%** (obs 8,1%) | 29,65% / 27,38% (obs 6,2%) | `CÂN BẰNG` có shelf 72% nên nhạy obsolete hơn `TẤN CÔNG` (68%) |
| **Obsolete kiểu R1 official** (`obsoleteSpreadIntervalExp = 0,75`) | 30,20% / 28,74% (obs 4,8%) | **32,69% / 31,04%** (obs 3,9%) | 33,26% / 31,51% (obs 2,9%) | Nếu game R2 hủy ít như R1, `CÂN BẰNG` chạm **32,7%**! |
| **20 biến thể giả định (`robustness.ts`) — TB 20 biến thể** | 26,80% | **29,00%** | 30,16% | Khớp sát ROBUST |
| **20 biến thể — Tệ thứ 2 (`otOff`, bỏ `slope01` đã bị R1 bác bỏ)** | 24,79% (`obs8`: 25,97%) | **25,50%** (`obs8`: 27,33%) | 23,68% (`obs8`: 28,79%) | `CÂN BẰNG` có đáy `otOff` cao nhất trong 3 bộ! |
| **20 biến thể — Tệ nhất tuyệt đối (`slope01` + bi quan kết hợp)** | 9,06% / 5,39% | 11,15% / 5,94% | 16,39% / 11,00% | *(Ghi chú: `slope01` giả sử 4 ca gần như không tăng SL so với 2 ca R0 — đã bị R1 thật bác bỏ khi R1 giao 96,4–99,6% SL)* |

---

## 6. Việc đội PHẢI làm trong game TRƯỚC khi bấm nộp Round 2

### Bước 1 — Bấm `Negotiate → Calculate` cho Sales (Purchasing không cần làm vì giữ nguyên R1!)

Nhập các điều khoản Sales của phương án đã chọn và bấm **Calculate** trong game, đối chiếu **Contract Index (CI)** game hiện với bảng CI dự kiến của model dưới đây:

| Khách hàng | CI dự kiến `CÂN BẰNG` `[model]` | CI dự kiến `AN TOÀN` `[model]` | CI dự kiến `TẤN CÔNG` `[model]` | Ngưỡng hành động nếu CI game lệch |
|---|---:|---:|---:|---|
| **Super** | **1,0281** (96%, 72%, Heavy, Pallet, 17.00) | 1,0491 (96%, 72%, None, Pallet, 17.00) | 1,0131 (96%, 68%, None, Pallet, 17.00) | Nếu CI `Super` ở `Heavy` thấp hơn bảng > 0,008 → đổi riêng `Super` sang `None` (vẫn đạt `30,57% / ROBUST 28,99%`!) |
| **Convi** | **1,0432** (97%, 72%, Heavy, Pallet, 12.00) | 1,0447 (97%, 72%, Mid, Pallet, 12.00) | 1,0232 (96%, 68%, Heavy, Pallet, 14.00) | Nếu CI lệch > 0,005 → nhập CI game vào web app để tính lại |
| **SAVE** | **0,9933** (96%, 72%, Heavy, Pallet, 20.00) | 0,9948 (96%, 72%, Mid, Pallet, 20.00) | 0,9888 (97%, 68%, Heavy, Pallet, 12.00) | `SAVE` chiếm 56% doanh thu: lệch `0,01` CI ≈ `0,65 đ` ROI — bắt buộc kiểm kỹ! |

### Bước 2 — Chạy thử `Production interval tool` trong game (miễn phí!)

Trước khi chốt, vào **Operations → Production interval tool** (sau khi đã nhập Forecast & đổi dây chuyền sang `Swiss Fill 2` / `TopSpeed 1`, bật SMED + Increase speed + 4 ca), nhập đúng bộ Production Interval và đối chiếu với số dự kiến từ `src/model/productionTool.ts`:

| Phương án | Dây chuyền (4 ca = 144h) | Bộ interval (ngày) | Run (h) `[model tool]` | Formula CO (h) | Size CO (h) | **Tổng giờ tool** | **Utilization tool** |
|---|---|---|---:|---:|---:|---:|---:|
| **`AN TOÀN`** | Swiss Fill 2 | `4 / 6 / 15 / 8 / 15 / 10` | 81,0 h | 6,0 h | 2,9 h | **89,8 h** | **62,4%** |
| **`CÂN BẰNG`** | Swiss Fill 2 | `3 / 5 / 13 / 7 / 15 / 10` | 85,0 h | 7,1 h | 3,3 h | **95,4 h** | **66,3%** |
| **`TẤN CÔNG`** | TopSpeed 1 | `4 / 6 / 14 / 7 / 15 / 10` | 79,4 h | 9,2 h | 4,4 h | **93,0 h** | **64,6%** |

- **Ngưỡng cảnh báo:** Nếu **Utilization tool trong game > 75%** (tổng giờ > 108h trên tool, nghĩa là thực tế có hỏng máy sẽ áp sát 120–130h) → lập tức nới `Orange 1L` từ `3 → 4 ngày` và `C-power 1L` từ `5 → 6 ngày` (lúc đó `CÂN BẰNG` vẫn đạt `30,05% / ROBUST 28,56%` và giảm giờ rửa máy trộn về `7,8h`!).

### Bước 3 — Checklist 6 điểm chống sai sót trước khi bấm Submit

1. **Gán SKU (Ops):** Đảm bảo **cả 6 SKU** đều được gán rõ vào `Swiss Fill 2` và `Fruitmix MQ` (luật game: SKU không gán = không sản xuất!).
2. **RM inspection (Ops):** Kiểm tra **Mango = On**, **Vitamin C = On** (không tắt nhầm).
3. **Forecasting (Sales):** Kiểm tra cả 6 SKU đã chỉnh đúng **`+5%`** (nếu nộp `CÂN BẰNG` hoặc `TẤN CÔNG`), hoặc **`0%`** (nếu nộp `AN TOÀN`).
4. **Category management (Sales):** Đảm bảo vẫn tick đủ **15/15 ô mở** (không bỏ tick nhầm SKU nào).
5. **Dual sourcing (Purchasing):** Không chọn NCC phụ nào (tránh mất trắng €20.000/NCC).
6. **Không sửa nhầm Purchasing:** Kiểm tra 5 NCC vẫn là `Tight / Transparant / Squeeze / Bio Mango / C Plus Plus` với đúng payment `8` tuần và CI R1.

---

## 7. Model yếu ở đâu (ghi nhận để đội biết, KHÔNG sửa code)

1. **Tắt `RM inspection` của nguyên liệu lỏng tạo lợi ảo (`src/model/ops.ts:179,275`):** `qualityFactor` chỉ đọc `rmInspection` của `Pack` và `PET`; tắt kiểm tra `Mango` và `Vitamin C` giúp tiết kiệm ~€2,5k–€3k giờ kho NL mà **không tăng `Costs of scrap` hay `rejection`**. Nếu bộ tối ưu không chặn sẽ bị dụ tắt 2 ô này.
2. **Chi phí `Water` và `Energy` bị ghim cứng ở R0 (`src/model/finance.ts`):** Thực tế R1 chứng minh `Water` tăng `×1,86` (`€18.147 → €33.689`) gần như tỷ lệ thuận với giờ rửa máy trộn (`×1,84`). Model không tính khoản này → phương án rút interval mạnh có ROI thực thấp hơn model khoảng `€4.347` cho mỗi `+1 giờ/tuần` giờ rửa thêm (`−0,17 đ` ở `CÂN BẰNG`).
3. **`Promotional pressure` chưa mô hình độ biến động nhu cầu tăng thêm (`src/model/sales.ts:186-211`):** Model chỉ nâng trung bình nhu cầu (lấy điểm giữa khoảng `[4,0%, 5,5%]` cho `Heavy`) và giữ nguyên hệ số biến thiên `CV` của R0. Thực tế khuyến mãi mạnh thường tạo đỉnh nhu cầu gắt hơn → có thể kéo SL thực tế xuống 0,5–1,5 điểm so với dự báo (đó là lý do `CÂN BẰNG` giữ biên SL dư `+1,61 đến +2,02 điểm` cho cả 3 khách!).
4. **`orderDeadline` chỉ dựa trên hệ số tuyến tính thô (`COEFFS.deadlineShortagePerHour = 0,0018/giờ`, `src/model/sales.ts:66`) và chưa nối vào giờ công kho TP:** Chưa có bằng chứng trực tiếp trong game xác nhận kéo `SAVE` từ `20.00 → 12.00` sẽ tự động tăng SL lên `+1,44 điểm` như model dự báo (đây là điểm yếu lớn nhất của `TẤN CÔNG`).
5. **`TopSpeed 1` (`tolerance = Narrow`) chưa từng được hiệu chỉnh bằng dữ liệu thật (`src/model/assumptions.ts:422`):** Hệ số hỏng máy `Narrow = 1,25×` là ước lượng hoàn toàn; nếu game phạt `Narrow` gấp `2,0–3,0×` (đặc biệt khi bao bì có rejection `2,8–3,5%` ở R1) thì `TopSpeed 1` mất sạch lợi thế ROBUST so với `Swiss Fill 2`.
6. **`Trade unit` (`Box → Pallet`) chưa mô hình tác động lên `Distribution costs` (`src/model/warnings.ts:330`):** Tiết kiệm giờ soạn hàng kho TP (`+0,28 đ`) là định mức luật cứng, nhưng game mô tả trade unit còn ảnh hưởng cỡ đặt hàng tối thiểu/bội số — chưa rõ có làm đổi nhẹ chi phí phân phối hay tồn khách hàng không.
7. **Cảnh báo `sc-sl` đánh mức đỏ (`critical`) quá nhạy (`src/model/warnings.ts:252`):** Chỉ cần 1 SKU giảm SL `0,5 điểm` so với R1 là bật cảnh báo đỏ `sc-sl`, ngay cả khi SL thực tế vẫn `97,5%` và cao hơn mức hứa `2 điểm` — khiến các kịch bản `3 ca` có mức cảnh báo trông nghiêm trọng ngang quá tải máy trộn dù bản chất hoàn toàn khác.
