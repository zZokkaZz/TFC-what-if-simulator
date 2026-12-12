# Round 2 CHÍNH THỨC — đọc file `data/official/TFC_Official_R2.xlsx` (11/12/2026)

> File người dùng upload (`_TFC Round 2 Official .xlsx`) → `git mv` vào `data/official/TFC_Official_R2.xlsx`. 49 tab, đội trích bằng Claude in Chrome, **chưa nộp round**, mọi ô thử đã trả về như cũ (đội kiểm lại 12 màn hình).
> Ký hiệu: **[game]** = số chép từ file; **[tính]** = đội hoặc Claude tự tính từ số game, chưa kiểm bằng round thật.
> Không chép tên người nhận thư vào repo (tab `*_inbox` có tên thành viên).

## 0. Các tab

| Nhóm | Tab | Dùng làm gì |
|---|---|---|
| Ops | `R2_Ops_decisions`, `R2_Ops_machines`, `R2_Ops_moi`, `R2_Ops_costs`, `GHI_CHU_i_OPS`, `R2_Ops_inbox` | Ô quyết định, thông số 4 dây chuyền + 3 máy trộn, cái mới, luật |
| Ops (thử) | `R2_Ops_production_interval_tool`, `R2_Ops_interval_thu` (103 lần tính), `R2_Ops_day_chuyen_thu` (đổi máy, chia SKU), `R2_Ops_o_nhap_thu`, `R2_Ops_ket_luan_thu` | Số của chính game theo interval / dây chuyền → hiệu chỉnh |
| Pur | `R2_Pur_decisions`, `R2_Pur_market` (22 NCC), `R2_Pur_options`, `R2_Pur_moi`, `R2_Pur_negotiate` (bảng CI), `GHI_CHU_i_PUR` | |
| Sales | `R2_Sales_decisions`, `_options`, `_ordmgmt`, `_catmgmt`, `_forecasting`, `_moi`, `_negotiate` (bảng CI có promotion), `_forecast_thu`, `_catmgmt_thu`, `_ket_luan_thu`, `GHI_CHU_i_SALES` | |
| SC | `R2_SC_decisions`, `R2_SC_moi`, `R2_SC_interval_tool`, `R2_SC_thu_o_nhap`, `GHI_CHU_i_SC` | |

## 1. Quyết định đang nhập sẵn ở R2 [game]

**Mọi ô cũ = đúng bộ đã nộp R1** (`notes/round1_official_patch.json`): 4 ca, SMED, speed, PM A little, training, kho NL 500 / 2 FTE / intake 3, kho TP 1.465 / 3 FTE, inspection Bio Mango + C Plus Plus; 5 NCC Tight / Transparant / Squeeze / Bio Mango / C Plus Plus; SS / lot NL và interval / SS TP như R1; khách hứa SL 92%, shelf life 68%, payment 1 tuần.
CI NCC đang có [game]: Tight 0,9692 · Transparant 0,9998 · Squeeze 0,9521 · Bio Mango 0,9891 · C Plus Plus 0,741. CI khách: Super 0,9319 · Convi 0,9479 · SAVE 0,9253.

## 2. Cái gì MỚI / MỞ KHÓA so với R1

| Phòng | Ô mới | Lựa chọn | Luật / chi phí [game] |
|---|---|---|---|
| Ops | **Thêm / bỏ máy trộn** (tối đa 3) | Fruitmix MQ, MegaChurn 20, FMM 4000 | **Không có phí đổi.** Thêm máy: investment cộng ngay; bỏ: trừ ngay. Phí năm + phí giờ theo máy |
| Ops | **Thêm / bỏ dây chuyền** (tối đa 3) | Swiss Fill 1, TopSpeed 1, MultiFlex 1, Swiss Fill 2 | Info Center: *"There are no additional costs for switching bottling lines"*. Phí năm + operator + investment theo máy |
| Ops | **Gán SKU → máy trộn**, **SKU → dây chuyền** | mỗi SKU 1 máy | SKU không gán thì không sản xuất |
| Ops / SC | **Production interval tool** | chọn dây chuyền, nhập interval | Miễn phí, chỉ tính thử: stock costs, start-up loss, changeover, giờ/tuần. Không tính breakdown, obsolete |
| Pur | **Dual sourcing** (Orange, Mango, Vitamin C; không cho bao bì) | tối đa 1 NCC phụ / NL | **€40.000/năm mỗi NCC phụ.** NCC phụ chỉ nhận đơn khi NL sắp hết, mỗi đơn = 1 tuần nhu cầu forecast |
| Pur | NCC niêm yết đổi | Laranja Grande (CI 1,026 → 0,982, quality → Poor, IBC → Tank); Dose (CI 1,2192 → 1,1902, Poor, Drum → Tank) | |
| Sales | **Promotional pressure** | None / Light / Middle / Heavy | Bán thêm: Light 0,5–1,0%, Middle 1,5–2,0%, Heavy 4,0–5,5%; khách Value for money (Convi, SAVE) và cặp slowmover ×2. **Forecast KHÔNG tự tăng** |
| Sales | **Forecasting** (màn hình mới) | % mỗi SKU, bước 5%, −100% … ≥ +305% | Forecast = Weekly demand (TB round trước, làm tròn trăm) × (1 + %). Dùng cho tool, SS và lot size (tính theo tuần forecast). Bias dương → tồn, hủy; âm → thiếu hàng |
| Sales | **Category management** | 15 / 18 ô mở (Convi × 3 SKU 1L khóa) | Bỏ SKU với 1 khách: khách đó không được giao. **Forecast không tự giảm.** Bỏ hết SKU dùng 1 NL: hợp đồng NCC vẫn tốn phí tới khi Terminate |
| Sales | **Shortage rule** | Customer priority (xếp 3 khách) / Proportional / First come first served | Chỉ tác dụng khi thiếu hàng |
| — | Vẫn khóa | SL type (Order lines), promotion horizon (Super, Convi Middle; SAVE Long) | |
| SC | Không có ô mới | | Giới hạn: interval 1–25 ngày (số nguyên), SS 0–8, lot 0–26, frozen 1–6 |

Weekly demand trong forecasting [game]: Orange 1L 125.900 · O/Mango 1L 11.000 · O/Mango+C 1L 41.900 · Orange PET 166.100 · C-power PET 18.000 · Mango PET 51.300 (tổng 414.200). Tỷ trọng khách: SKU 1L Super 20% / SAVE 80%; PET Super 20% / Convi 60% / SAVE 20% [tính].

## 3. Số của game để hiệu chỉnh: Production interval tool [game]

Swiss Fill 1, 4 ca, SMED + speed, interval hiện tại (4/15/6/8/15/10):
- Run 90,7 giờ/tuần; changeover formula 6,0 + size 2,9; tổng 99,5; utilization 69% (= ÷ 144).
- Chi phí/năm: stock 57.706 · start-up loss 18.204 · changeover 44.232 · tổng 120.141.
- Tắt SMED: changeover 7,7 + 3,8 (SMED −30% khớp luật); tắt speed: run 99,8 (speed +10% khớp luật).
- Đổi số ca, PM, training: tool không đổi (chỉ utilization).

Một dây chuyền cho 6 SKU (4 ca, SMED + speed, interval hiện tại): Swiss Fill 2 **89,8 giờ** (Swiss Fill 1 99,5), TopSpeed 1 88,4, MultiFlex 1 193,9 (> 168, không gánh nổi).
Chia 2 dây chuyền (tool, chưa tính phí máy, lương): rẻ nhất **1L trên Swiss Fill 1 + PET trên MultiFlex 1**: 68,7 + 54,6 giờ, size changeover = 0, tool €91.572 so với €120.141.

## 4. Mỗi tính năng: model có chưa, chắc / ước lượng

| Tính năng | Model hiện tại | Chắc | Ước lượng / thiếu |
|---|---|---|---|
| Đổi 1 dây chuyền / 1 máy trộn (thay thế) | **Có** (tốc độ, changeover, start-up loss, số operator, phí năm, investment; mẻ min/max, giờ rửa). Web đã mở | Thông số máy [game]; không phí đổi [Info Center] | Breakdown theo tolerance (hệ số `toleranceMult` ước lượng); chưa kiểm model với tool |
| Nhiều dây chuyền / máy trộn + gán SKU | **Có từ 12/12** (tab Ops; giờ, ca, SMED/speed, adherence từng dây chuyền; SL SKU theo dây chuyền của nó) | Luật phí, investment; tool chia 1L / PET | Kiểm tool: run 0,98–1,08; kho / nhân sự song song chưa mô hình (ASSUMPTIONS 49) |
| Promotion | Có từ trial: nhu cầu × % (điểm giữa khoảng, neo R0 từng cặp) | Khoảng % [game]; ΔCI đã đo [game] | σ nhu cầu giữ CV R0 (game nói promotion làm cầu biến động hơn); CI phải nạp từ bảng R2 |
| Forecasting | **Có từ 11/12 khuya** (ô tab Sales, `src/model/forecast.ts`) | Công thức Forecast [game] | Bias → SS hiệu dụng: ước lượng (ASSUMPTIONS 47) |
| Category management | **Có từ 12/12** (tab Sales, 15 ô) | Luật [game]; tool bỏ SKU | Ảnh hưởng CI khi bỏ SKU: chưa đo; số dòng đơn khách: ước lượng |
| Shortage rule | Có hook, hệ số = 0 | | Chưa có dữ liệu |
| Dual sourcing | **Có từ 12/12** (tab Purchasing, Orange / Mango / Vitamin C) | Phí €40k/năm [game] | Availability, số đơn phụ: ước lượng (`dualSourcingCoverage` = 1, chưa hiệu chỉnh) |

## 5. Gợi ý ban đầu (số game, chưa chạy model)

1. **Swiss Fill 2 thay Swiss Fill 1**: cùng phí năm 100.000, cùng 5 operator, cùng investment 500.000, không phí đổi, nhanh hơn 12% → bớt ~9,7 giờ/tuần [game tool]. Bất lợi duy nhất trong tool: start-up loss +€2.184/năm. Mô tả "giống Swiss Fill 1" nên độ hỏng nhiều khả năng như nhau [ước lượng]. Ứng viên số 1.
2. **3 ca trên Swiss Fill 2** (tiết kiệm €100.000/round): tool 75% trước breakdown. Bài học R1: bớt ca làm SL tụt, phải hứa thấp lại → chỉ chốt khi model (SL trượt) vẫn hơn 4 ca.
3. **Chia 1L / PET ra 2 dây chuyền**: hết size changeover, nhưng thêm phí máy và vốn; đội tính lợi ròng chỉ ~€8.600/năm nếu giữ 4 ca → cần model nhiều dây chuyền mới đánh giá được SL / adherence.
4. **Promotion**: Heavy CI Super −0,0105 / Convi −0,0045 / SAVE xem bảng; bán thêm 4–11%. Phải tăng forecast tương ứng, nếu không sẽ thiếu hàng.
5. **Không bỏ SKU** (đội tính: bỏ O/Mango 1L tiết kiệm €9.568/năm tool, mất €117.520/năm gross margin).
6. **Dual sourcing**: chỉ đáng cho NL hay thiếu (R1: Vitamin C hết 7 ngày; Squeeze giao đúng 78%). €40k/năm = €20k/round ≈ 0,55 điểm ROI.

## 6. Đã làm trên web (11/12 khuya) và số model

- Tab **"Round 2 mới"**: bảng quyết định mới (có trong model / chỉ cảnh báo / chưa mô hình) + tác động chéo; tool game vs model; forecasting; CI promotion; cat.mgmt; dual sourcing.
- Nút **"Nạp R2 đang nhập"**: bộ R2 = bộ đã nộp R1, CI NCC = game R2 → ROI model **22,39%**.
- Máy trộn + dây chuyền **mở khóa** (0 € đổi máy). Model vẫn 1 dây chuyền + 1 máy cho cả 6 SKU.
- Promotion đổi được; CI lấy từ bảng Negotiate R2 (bảng R2 trùng R1 sau khi quy về cùng gốc, lệch ≤ 0,0003).

**Model so với tool** [mô hình vs game tool], 4 ca, SMED + speed, interval hiện tại:

| Dây chuyền | Tool run / CO | Model run / CO |
|---|---|---|
| Swiss Fill 1 | 90,7 / 8,9 | 94,5 / 9,9 |
| Swiss Fill 2 | 81,0 / 8,9 | 84,4 / 9,9 |
| TopSpeed 1 | 75,6 / 12,7 | 79,0 / 13,2 |
| MultiFlex 1 | 189,0 / 4,9 | 192,8 / 6,6 |

Model cao hơn ~4% (có giờ start-up loss + sản xuất bù hàng hủy; tool không có). Cùng thứ tự. Không chỉnh hệ số.

**ROI model** (ROI / SL trượt 1,5 điểm), chưa đổi SL hứa / shelf life:

| Phương án | ROI |
|---|---|
| Bộ R2 đang nhập (Swiss Fill 1, 4 ca) | 22,39 / 21,23 |
| Swiss Fill 2, 4 ca | 22,89 / 21,74 |
| Swiss Fill 2, 3 ca | 24,71 / 23,60 |
| Swiss Fill 1, 3 ca | 23,27 / 22,25 |
| TopSpeed 1, 4 ca | 24,22 / 23,09 |
| TopSpeed 1, 3 ca | 25,56 / 24,54 — breakdown Narrow là ước lượng |
| MegaChurn 20 thay Fruitmix MQ | 22,30 |
| FMM 4000 thay Fruitmix MQ | 19,76 |
| Tắt SMED / tắt speed | 22,09 / 21,85 |
| Promotion None cả 3 | 22,57 / 21,44 |
| Promotion Middle cả 3 | 22,75 / 21,58 |
| Promotion Heavy cả 3 | 24,31 / 23,09 — nhu cầu ước lượng, phải tăng forecast |
| MultiFlex 1 một mình | −118 (không gánh nổi) |

Lưu ý: R1 thật cho thấy bớt ca làm SL tụt hơn model nghĩ. 3 ca chỉ chốt khi đã tính cả SL hứa mới và trượt SL.

## 7. Ô Forecast (11/12 khuya)

Ô ở tab Sales, 6 SKU, bước 5%. Model [ước lượng]: SS hiệu dụng = SS × r − (1 − r) × (interval + frozen), r = forecast ÷ nhu cầu model. Số: ASSUMPTIONS 47.
Kết luận: giữ forecast ≈ nhu cầu (web gợi ý %). Bật promotion thì tăng forecast theo gợi ý. Muốn bớt tồn thì giảm safety stock ở SC, không hạ forecast.
