# Round 1 CHÍNH THỨC — phương án chốt CUỐI (cập nhật 09/12/2026, sau Antigravity lần 2)

> **Luật số 1.** Cột "R0 [game]" chép từ file official (baseline web = đúng sheet). **Mọi số khác (ROI, SL, chi phí, CI kỳ vọng) là ƯỚC LƯỢNG của model**, chưa kiểm bằng kết quả official.
> Bộ quyết định máy đọc: `notes/round1_official_patch.json`. Chạy lại: `OFFICIAL=1 npx tsx scripts/eval.ts notes/round1_official_patch.json`.
> Lịch sử:
> - Bản sáng 09/12 (chỉ đổi PET sang Transparant): `notes/round1_official_patch_0912a.json`. Bản 07/12: `_0712.json`. Bản 03/12: `_0312.json`.
> - Phản biện Antigravity lần 1, lần 2 (Prompt 1–3), các chỗ đã sửa trong model: `notes/phan_bien_antigravity_ketqua.md`, ASSUMPTIONS mục 38–41.

## 0. Tóm tắt (đọc 1 phút)

**Bản chốt cuối = bản sáng 09/12 + các cải tiến "bảo hiểm" Antigravity tìm ra (Prompt 3), đã lọc bỏ phần lợi ảo.** Đổi 11 ô so với bản sáng (bảng mục 1, ô in đậm khác bản sáng đánh dấu ★):
- Squeeze cam kết 90 → **88** + tồn an toàn Orange 3.8 → **4.0** (rẻ hơn mà không kém an toàn).
- C-power PET production interval **giữ 15 ngày** (không hạ xuống 10) + tăng nhẹ tồn an toàn thành phẩm (Mango 1L 2.2, C-power PET 2.7, Mango PET 2.4), kho TP 1450 → **1465**: ít đổi mã dây chuyền hơn, SL có đệm hơn.
- Tinh chỉnh SS / lot nguyên liệu: Pack 2.1 / 1.2; Mango 4.6 / 2.6; Vitamin C 4.4 / 2.1.

**KHÔNG lấy từ Antigravity (lý do có số):**
- PET cam kết 95% + tồn an toàn 1,2 + kho NL 460: model +0,08 điểm, nhưng nếu Transparant (NCC mới) chỉ giao đúng hạn 60% thì ROI thận trọng rơi còn 9,0% (giữ như bản sáng: 13,4%). Giữ PET 93% / 1,4 / kho NL 500.
- Intake 3 → 2 ngày: một phần là lợi ảo (model đang cộng intake vào cả hàng giao Tank — sai luật Inbox, nhưng sửa model thì khớp trial R2 kém đi). Giữ 3.
- Bỏ thí nghiệm Mango: +0,15 nhưng mất thông tin (như trước).

| ROI (model, ước lượng) | **Chốt cuối** | Bản sáng 09/12 | R0 [game] |
|---|---|---|---|
| Chính | **18,4%** | 18,5% | −24,1% |
| Thận trọng | **16,9%** | 16,9% | |
| SL thật thấp hơn model 2 / 3 / 4 điểm | 16,6% / 14,8% / **6,6%** | 16,6% / 14,6% / 6,1% | |
| Tệ nhất khi lật 1 trong 20 giả định chưa kiểm | **14,7%** | 14,5% | |
| Bi quan kết hợp (4 giả định xấu cùng lúc) | **13,4%** | 13,2% | |
| Transparant chỉ giao đúng hạn 60% (thận trọng) | 13,4% | 13,1% | |

**Cách chọn:** ROI chính gần như bằng (−0,02), nhưng mọi kịch bản xấu đều tốt hơn. Đây là bản "chuẩn nhất": không dựa vào chỗ model chưa chắc.

**Toàn bộ thay đổi so với R0 (chi tiết mục 1):**
- **Operations:** 3 → 4 ca; PM A little; training, SMED, Increase speed: Yes. Kho NL 1700 → **500** chỗ, FTE 3 → 2, intake 5 → 3. Kho TP 1200 → **1465** chỗ, FTE 5 → 3. RM inspection Yes cho Bio Mango và C Plus Plus. Máy trộn, dây chuyền khóa.
- **Supply Chain:** production interval 4 / 15 / 6 / 8 / **15** / 10 ngày (thứ tự SKU như game); SS thành phẩm 2.8 / 2.2 / 2.5 / 2 / 2.7 / 2.4 tuần; SS / lot nguyên liệu theo bảng.
- **Purchasing:** đổi 3 NCC (PET → Transparant 93%, Orange → Squeeze giao Tank **88%**, Vitamin C → C Plus Plus). Payment term 8 tuần cả 5 NCC.
- **Sales:** SL hứa 92% cả 3 khách; shelf life 68%; khách trả tiền sau 1 tuần.
- **Thí nghiệm giữ 2:** Mango cam kết 98% và Mango quality High.
- **KPI:** chọn lại 3 KPI mỗi phòng theo mục 11 (không ảnh hưởng điểm, chỉ để lấy thông tin cho Round 2).

**Rủi ro lớn nhất:** ROI dương nhờ SL khách ~95,8% (model). SL thật thấp hơn model 4 điểm thì ROI còn ~6,6%; thấp hơn 5 điểm thì âm (mục 7). Nếu đội tin SL thật hụt trung bình ≥ 3 điểm thì hứa SAVE 91% có lợi hơn (mục 5, phương án 5).

**Việc đội cần làm:**
1. Chạy prompt Claude in Chrome ở mục 3 **trước khi nhập** (đo CI, xem phí hủy hợp đồng).
2. Nhập theo bảng mục 1, checklist mục 2. Ghi CI game vào web. ROI web phải ≈ 18,4%.
3. Chọn KPI theo mục 11.

## 1. Bảng điền game 4 phòng

Số nhập trong game dùng **dấu chấm thập phân** (2.5, không phải 2,5). Không có dấu phân cách hàng nghìn (1465, không phải 1.465). Thứ tự dòng = thứ tự trên màn hình game. "(giữ)" = không đổi so với R0. CI là kỳ vọng của model, cộng dồn từ bảng Negotiate [game].

**Khác bản sáng 09/12 (11 ô):** kho TP 1465; SS / lot Pack 2.1 / 1.2; SS Orange 4; SS / lot Mango 4.6 / 2.6; SS / lot Vitamin C 4.4 / 2.1; SS Fressie Orange/Mango 1 liter 2.2; Fressie Orange/C-power PET interval **15 (giữ)** + SS 2.7; SS Fressie Orange/Mango PET 2.4; Squeeze cam kết 88.

Hai SKU dễ nhầm:
- *Fressie Orange/Mango 1 liter*: interval giữ 15 ngày, SS 2 → **2.2**.
- *Fressie Orange/Mango+C 1L*: đổi 6 ngày / 2.5 tuần.

**Operations**

| Màn hình | Ô | Nhập |
|---|---|---|
| inbound > Per supplier | Raw materials inspection — Tight (Pack 1L) | No (không tick) |
| inbound > Per supplier | Raw materials inspection — Transparant (PET) | No (không tick) |
| inbound > Per supplier | Raw materials inspection — Squeeze (Orange) | No (không tick) |
| inbound > Per supplier | Raw materials inspection — Bio Mango (Mango) | **Yes (tick)** |
| inbound > Per supplier | Raw materials inspection — C Plus Plus (Vitamin C) | **Yes (tick)** |
| inbound > Raw materials warehouse | Number of pallet locations | 1700 → **500** |
| inbound > Raw materials warehouse | Number of permanent employees (FTE) | 3 → **2** |
| inbound > Raw materials warehouse | Intake time (days) | 5 → **3** |
| mixing | Máy trộn | Fruitmix MQ (khóa) |
| bottling > General settings | Preventive maintenance | None → **A little** |
| bottling > General settings | Solve breakdowns training | No → **Yes** |
| bottling > Line settings | Bottling line | Swiss Fill 1 (giữ, chỉ có 1 dây chuyền) |
| bottling > Line settings | Number of shifts | 3 → **4** |
| bottling > Line settings | SMED action | No → **Yes (tick)** |
| bottling > Line settings | Increase speed | No → **Yes (tick)** |
| outbound > Finished goods warehouse | Number of pallet locations | 1200 → **1465** |
| outbound > Finished goods warehouse | Number of permanent employees (FTE) | 5 → **3** |

**Supply Chain**

| Màn hình | Safety stock (weeks) | Lot size (weeks) |
|---|---|---|
| component > Pack 1L | 3 → **2.1** | 4 → **1.2** |
| component > PET | 3 → **1.4** | 4 → **0.3** |
| component > Orange | 3 → **4** | 4 → **0.5** |
| component > Mango | 3 → **4.6** | 4 → **2.6** |
| component > Vitamin C | 3 → **4.4** | 4 → **2.1** |

**Lot size bị trade unit làm tròn lên — model đã tính sẵn.** Luật game (sheet, tab luật): "lot size NL tính bằng tuần và có thể bị trade unit làm vượt"; trade unit = mức đặt tối thiểu và bội số. Model lấy cỡ đơn = lot + phần cộng thêm hiệu chỉnh R0, tối thiểu 1 trade unit, làm tròn lên bội số. Mọi số của các phòng khác (pallet kho NL, giờ nhận hàng, số chuyến, phí vận chuyển, tank yard) đã tính theo cỡ đơn SAU khi làm tròn, nên **không phòng nào phải chỉnh thêm**. Cỡ đơn model dự kiến:

| NL | Trade unit | Lot nhập | Cỡ đơn thật (model) | Chuyến / round |
|---|---|---|---|---|
| Pack 1L | FTL (30 pallet) | 1.2 | 1 xe = ~3,1 tuần | 8,6 |
| PET | FTL | 0.3 | 6 xe = ~1,0 tuần | 26,1 |
| Orange | Tank (30.000 L) | 0.5 | 2 bồn = ~1,2 tuần | 21,4 |
| Mango | IBC | 2.6 | ~14 IBC = ~3,6 tuần | 8,0 |
| Vitamin C | IBC | 2.1 | 2 IBC = ~3,1 tuần | 9,0 |

Pack: lot 1.2 hay 1.5 đều ra 1 xe đầy, nên khác nhau rất ít. Bằng chứng trial R2: PET lot 0,3 → game giao 30,9 chuyến, cỡ đơn 0,88 tuần (model đoán 36,5 chuyến, 0,74 tuần → model hơi nhiều chuyến hơn thật, tức kho NL thật có thể đầy hơn một chút; kho NL 500 chỗ đã chừa ~1,2 × tồn TB). Khi có kết quả R1: so cột "order size" / số chuyến trong báo cáo Purchasing > component với bảng này.


| Màn hình (thứ tự như game) | Production interval (days) | Safety stock (weeks) |
|---|---|---|
| product > Fressie Orange 1 liter | 15 → **4** | 2 → **2.8** |
| product > Fressie Orange/Mango 1 liter | 15 (giữ) | 2 → **2.2** |
| product > Fressie Orange/Mango+C 1L | 15 → **6** | 2 → **2.5** |
| product > Fressie Orange PET | 15 → **8** | 2 (giữ) |
| product > Fressie Orange/C-power PET | 15 (giữ) | 2 → **2.7** |
| product > Fressie Orange/Mango PET | 15 → **10** | 2 → **2.4** |
| production > Frozen period of production (weeks) | 3 (giữ) | |

**Purchasing** (agreements > nguyên liệu > Negotiate)

| Nguyên liệu | Supplier | Quality | Transport | Trade unit | Delivery window | Payment term (weeks) | Agreed reliability (%) | CI kỳ vọng (R0 → mới) |
|---|---|---|---|---|---|---|---|---|
| Pack 1L | Tight (giữ) | High (giữ) | Truck (giữ) | Pallet → **FTL** | 2 days (giữ) | 4 → **8** | 92 → **87** | 0.9804 → **0.9692** |
| PET | L'astique → **Transparant** (đổi NCC) | High (giữ) | Truck (giữ) | Pallet → **FTL** | 1 day (giữ) | 4 → **8** | 94 → **93** | 0.9520 → **0.9998** |
| Orange | Laranja Grande → **Squeeze** (đổi NCC) | High (giữ) | Boat (giữ) | IBC → **Tank** | 1 day → **2 days** | 4 → **8** | 98 → **88** | 1.0260 → **0.9521** |
| Mango | Bio Mango (giữ) | Poor → **High** | Boat (giữ) | IBC (giữ) | 1 week (giữ) | 4 → **8** | 96 → **98** | 0.9410 → **0.9891** |
| Vitamin C | Dose → **C Plus Plus** (đổi NCC) | Middle (giữ) | Truck → **Boat** | Drum → **IBC** | 4 hours → **2 days** | 6 → **8** | 98 → **90** | 1.2192 → **0.7410** |

**Sales** (agreements > khách > Negotiate)

| Khách | Service level (%) (Order lines, khóa) | Shelf life (%) | Order deadline | Trade unit | Payment term (weeks) | CI kỳ vọng (R0 → mới) |
|---|---|---|---|---|---|---|
| Super | 90 → **92** | 75 → **68** | 17.00 (giữ) | Box (giữ) | 5 → **1** | 0.9442 → **0.9318** |
| Convi | 90 → **92** | 75 → **68** | 12.00 (giữ) | Pallet layer (giữ) | 4 → **1** | 0.9010 → **0.9479** |
| SAVE | 90 → **92** | 75 → **68** | 20.00 (giữ) | Pallet (giữ) | 2 → **1** | 0.8878 → **0.9253** |

ord.mgmt > Shortage rule: Proportional (giữ).


## 2. Checklist nhập liệu

**Trước khi nhập**
- [ ] Chạy prompt mục 3. Ghi CI game đo được.
  - Lệch CI kỳ vọng > 0,01: nhập CI game vào web, xem lại ROI.
  - Lệch > 0,03, hoặc ROI web < 14%: dừng, báo lại.
- [ ] Phí hủy hợp đồng NCC (L'astique, Laranja Grande, Dose): kỳ vọng = 0. Có phí thì so mức hòa vốn ở mục 9.
- [ ] Mỗi VP nhập phần của phòng mình trên web (bản chung). ROI web ≈ 18,4%, thận trọng ≈ 16,9%.

**Purchasing** (làm trước, vì đổi NCC làm đổi danh sách inspection của Ops)
- [ ] **Transparant**, **Squeeze** và **C Plus Plus**: supplier market → chọn NCC → Negotiate → sửa đủ 6 ô như bảng → Calculate → CI ≈ kỳ vọng → Deal.
  - Transparant: trade unit **FTL**, window **1 day**, payment **8**, cam kết **93**.
  - Squeeze: trade unit **Tank**, cam kết **88**.
- [ ] Nếu game bắt Terminate hợp đồng cũ (L'astique, Laranja Grande, Dose): đọc cửa sổ xác nhận. Có số phí thì dừng, so mục 9.
- [ ] **Tight (Pack), Bio Mango (Mango):** KHÔNG đổi NCC. Negotiate ngay trên hợp đồng đang có → sửa → Calculate → Deal.
- [ ] Trang agreements còn **đúng 5 hợp đồng, mỗi nguyên liệu 1 NCC**: Tight, Transparant, Squeeze, Bio Mango, C Plus Plus. Thiếu NCC cho nguyên liệu nào thì nguyên liệu đó không được giao (Inbox trial).

**Sales**
- [ ] Super, Convi, SAVE: Negotiate → SL 92, shelf life 68, payment 1 → Calculate → CI ≈ kỳ vọng → Deal. Không đổi order deadline, trade unit.

**Supply Chain**
- [ ] 5 nguyên liệu, 6 sản phẩm theo bảng (dò đúng tên SKU; C-power PET interval **giữ 15**). Frozen 3. Save → thấy **thanh xanh**.

**Operations**
- [ ] Inspection: tick **Bio Mango** và **C Plus Plus**; Tight, Transparant, Squeeze không tick.
- [ ] Kho NL **500**, FTE 2, intake 3. Kho TP **1465**, FTE 3. PM A little, training, 4 ca, SMED, speed. Save → thanh xanh.

**Sau khi nhập**
- [ ] Tải lại từng trang (không thấy thanh xanh là chưa lưu). Đọc lại từng ô so với bảng mục 1.
- [ ] Nhập CI game thật của 8 hợp đồng vào web, xem ROI web lần cuối.
- [ ] Đội thống nhất rồi mới bấm Calculate chung của round (= nộp).

## 3. Prompt Claude in Chrome (kiểm trước khi nộp, CHỈ ĐỌC)

```text
Vào game TFC, Round 1 chính thức, Team 48. CHỈ ĐỌC.
ĐƯỢC bấm: Negotiate → Calculate → Cancel (chỉ tính contract index, không lưu). Mở tooltip (i), rê chuột.
KHÔNG BAO GIỜ bấm: Deal, Terminate, Select, Save, Edit-rồi-lưu, nút Calculate chung của round.
Số trong game dùng dấu chấm thập phân.

A. Purchasing. Với mỗi dòng: mở Negotiate (NCC đang dùng: trang agreements; NCC mới: supplier market),
   nhập ĐỦ các ô dưới, bấm Calculate, ghi contract index, bấm Cancel. Trong ngoặc là CI kỳ vọng.
   1. Pack 1L — Tight: High, Truck, FTL, 2 days, payment 8, reliability 87 (0.9692)
   2. PET — Transparant (supplier market): High, Truck, FTL, 1 day, payment 8, reliability 93 (0.9998)
   3. Orange — Squeeze (supplier market): High, Boat, Tank, 2 days, payment 8, reliability 88 (0.9521)
   4. Mango — Bio Mango: High, Boat, IBC, 1 week, payment 8, reliability 98 (0.9891)
   5. Vitamin C — C Plus Plus (supplier market): Middle, Boat, IBC, 2 days, payment 8, reliability 90 (0.7410)
   Dự phòng (đo thêm nếu còn thời gian):
   6. PET — L'astique (đang dùng): High, Truck, FTL, 1 day, payment 8, reliability 94 (0.9548)
   7. Orange — Squeeze: High, Boat, Tank, 2 days, payment 8, reliability 90 (0.9601)
   8. Orange — Laranja Grande: High, Boat, Tank, 2 days, payment 8, reliability 94 (1.0121)
   9. Vitamin C — Dose: Middle, Truck, IBC, 2 days, payment 8, reliability 93 (1.2034)
   Thêm: ở trang agreements, xem cạnh nút Terminate của L'astique, Laranja Grande và Dose (tooltip, chữ nhỏ)
   có ghi phí hủy / termination cost / contract duration không. KHÔNG bấm Terminate.

B. Sales. Negotiate từng khách, nhập, Calculate, ghi CI, Cancel. Không đổi order deadline, trade unit.
   1. Super: SL 92, shelf life 68, payment 1 (0.9318)
   2. Convi: SL 92, shelf life 68, payment 1 (0.9479)
   3. SAVE: SL 92, shelf life 68, payment 1 (0.9253)

C. Operations > bottling. Tìm danh sách dây chuyền có sẵn (ngoài form Edit Line settings) và nút Select.
   Ghi: nút Select của TopSpeed 1 / Swiss Fill 2 có bật không; có chữ nào về chi phí đổi máy không. KHÔNG bấm Select.

Trả về 1 bảng: mục | ô đã nhập | contract index / kết quả | ghi chú. Cuối cùng xác nhận đã Cancel mọi cửa sổ, không lưu gì.
```

## 4. Bảng kỳ vọng (đối chiếu khi có kết quả R1)

Cột "Kỳ vọng" là model (ước lượng). Dòng nào lệch nhiều thì xem giả định tương ứng ở mục 6 và phụ lục A5.

| Chỉ số | R0 [game] | Kỳ vọng (model, ROI chính) | Thận trọng / ghi chú |
|---|---|---|---|
| ROI | -24,1% | **18,4%** | thận trọng 16,9%; SL trượt 1 / 2 điểm 17,7% / 16,6%; bi quan kết hợp 13,4% |
| Operating profit | −€1.034.494 | €672.152 | thận trọng €616.859 |
| Investment | €4.284.753 | €3.645.351 |  |
| Realized revenue | €2.664.022 | €3.870.115 | thận trọng €3.814.821 |
| Super: SL order lines (hứa) | 87,4% (90,0%) | 95,9% (92,0%) | thận trọng 93,8% |
| Super: CI hợp đồng | 0.9442 | 0.9318 | bảng Negotiate [game], cộng dồn |
| Super: phạt (−) / thưởng (+) | −€158.819 | +€28.323 | thận trọng +€16.287 |
| Convi: SL order lines (hứa) | 88,6% (90,0%) | 95,8% (92,0%) | thận trọng 93,7% |
| Convi: CI hợp đồng | 0.9010 | 0.9479 | bảng Negotiate [game], cộng dồn |
| Convi: phạt (−) / thưởng (+) | −€114.943 | +€35.485 | thận trọng +€20.380 |
| SAVE: SL order lines (hứa) | 85,9% (90,0%) | 95,9% (92,0%) | thận trọng 93,7% |
| SAVE: CI hợp đồng | 0.8878 | 0.9253 | bảng Negotiate [game], cộng dồn |
| SAVE: phạt (−) / thưởng (+) | −€681.982 | +€66.943 | thận trọng +€38.790 |
| Production plan adherence | 74,0% | 90,3% |  |
| Dây chuyền: run / changeover / breakdown / unused (giờ/tuần) | 112,1 / 7,3 / 16,8 / 7,9 | 97,7 / 9,9 / 6,2 / 31,9 | báo cáo game gộp giờ PM vào breakdown → ≈ 7,2 |
| Overtime / thuê ngoài (giờ/tuần) | 19,3 / 4,7 | 1,9 / 0,5 |  |
| Start-up productivity loss | €5.603 | €9.665 |  |
| Fressie Orange 1 liter: obsolete / SL pieces | 12,5% / 90,4% | 8,4% / 96,2% | tuổi tồn tối đa 3,6 / cho phép 6,4 tuần |
| Fressie Orange/Mango+C 1L: obsolete / SL pieces | 11,4% / 87,8% | 7,2% / 95,5% | tuổi tồn tối đa 3,7 / cho phép 6,4 tuần |
| Fressie Orange/Mango 1 liter: obsolete / SL pieces | 10,1% / 83,2% | 7,8% / 92,6% | tuổi tồn tối đa 5,2 / cho phép 6,4 tuần |
| Fressie Orange PET: obsolete / SL pieces | 9,7% / 90,4% | 4,1% / 95,0% | tuổi tồn tối đa 3,6 / cho phép 6,4 tuần |
| Fressie Orange/C-power PET: obsolete / SL pieces | 7,8% / 88,3% | 6,4% / 94,4% | tuổi tồn tối đa 5,7 / cho phép 6,4 tuần |
| Fressie Orange/Mango PET: obsolete / SL pieces | 9,9% / 89,2% | 6,3% / 96,0% | tuổi tồn tối đa 4,4 / cho phép 6,4 tuần |
| Obsolete products (%) (KPI) | 11,0% | 6,5% |  |
| Pack: availability / reliability thực tế | 100,0% / 91,8% | 99,9% / 81,8% | Tight, FTL, cam kết 87,0%; reliability ước lượng |
| PET: availability / reliability thực tế | 100,0% / 90,3% | 99,9% / 87,8% | Transparant, FTL, cam kết 93,0%; reliability ước lượng |
| Orange: availability / reliability thực tế | 99,1% / 98,6% | 99,9% / 82,8% | Squeeze, Tank, cam kết 88,0%; reliability ước lượng |
| Mango: availability / reliability thực tế | 95,3% / 93,5% | 100,0% / 93,5% | Bio Mango, IBC, cam kết 98,0%; reliability ước lượng |
| Vitamin C: availability / reliability thực tế | 99,7% / 98,0% | 99,7% / 84,8% | C Plus Plus, IBC, cam kết 90,0%; reliability ước lượng |
| Pack: phí vận chuyển / số chuyến | €8.059 / 5,5 | €7.822 / 8,6 | Tight; gồm 10,5% phí hành chính |
| PET: phí vận chuyển / số chuyến | €183.507 / 5,5 | €142.715 / 26,1 | Transparant; gồm 10,5% phí hành chính |
| Orange: phí vận chuyển / số chuyến | €112.584 / 5,6 | €66.097 / 21,4 | Squeeze; gồm 10,5% phí hành chính |
| Mango: phí vận chuyển / số chuyến | €9.428 / 5,6 | €9.645 / 8,0 | Bio Mango; gồm 10,5% phí hành chính |
| Vitamin C: phí vận chuyển / số chuyến | €3.941 / 5,5 | €3.093 / 9,0 | C Plus Plus; gồm 10,5% phí hành chính |
| Kho NL: tồn TB / overflow / phí | 1351 / 0,9% / €4.826 | 411 / 1,8% / €2.962 | 500 chỗ; đỉnh (model) 1054 |
| Kho NL: giờ công / tuần; thời vụ | 72; €18.051 | 61; €8.895 | 2 FTE |
| Tank yard thuê ngoài (bồn TB / phí) | 0,0 / €0 | 7,5 / €28.872 | Squeeze giao bằng Tank |
| Kho TP: tồn TB / overflow / phí | 1119 / 12,2% / €53.212 | 1220 / 0,5% / €2.550 | 1465 chỗ |
| Kho TP: giờ công / tuần; thời vụ | 144; €37.026 | 119; €32.362 | 3 FTE; giả định dao động R0 (Antigravity) → cao hơn ~€27k |

**Dòng P&L / Investment đổi nhiều (model; R0 = sheet):**

| Dòng | R0 [game] | Kỳ vọng |
|---|---|---|
| Contracted sales – Super | €751.932 | €742.057 |
| Contracted sales – Convi | €849.623 | €893.849 |
| Contracted sales – SAVE | €2.018.211 | €2.103.459 |
| Penalty service level – Super | −€158.819 | €28.323 |
| Penalty service level – Convi | −€114.943 | €35.485 |
| Penalty service level – SAVE | −€681.982 | €66.943 |
| Tight (Pack) | €140.517 | €133.436 |
| L'astique (PET) | €386.096 | €0 |
| Laranja Grande (Orange) | €731.238 | €0 |
| Bio Mango (Mango) | €131.319 | €132.866 |
| Dose (Vitamin C) | €95.160 | €0 |
| Permanent employees (bottling) | €300.000 | €400.000 |
| Flexible manpower (bottling) | €137.000 | €13.744 |
| Outsourcing (bottling) | €66.950 | €7.778 |
| Mixer variable costs | €185.023 | €188.536 |
| Energy | €218.537 | €218.537 |
| Other | €176.343 | €176.343 |
| Interest on components | €22.166 | €14.170 |
| Pallet locations raw materials warehouse | €170.000 | €50.000 |
| Outsourcing tank yard | €0 | €28.872 |
| Pallet locations finished goods warehouse | €120.000 | €146.500 |
| Overflow finished goods warehouse | €53.212 | €2.550 |
| Costs of scrap | €60.384 | €42.940 |
| Inbound permanent employees | €60.000 | €40.000 |
| Inbound flexible manpower | €18.051 | €8.895 |
| Outbound permanent employees | €100.000 | €60.000 |
| Distribution costs | €223.076 | €223.076 |
| SMED action (dòng mới) | €0 | €10.000 |
| Increase speed (dòng mới) | €0 | €15.000 |
| Solve breakdowns training (dòng mới) | €0 | €8.000 |
| Interest | €31.896 | −€8.574 |
| Fixed | €2.500.000 | €2.500.000 |
| Stock | €546.970 | €447.176 |
| Machines | €812.500 | €812.500 |
| Payment terms | €425.283 | −€114.325 |
| Transparant (PET) — thay L'astique | €0 | €345.153 |
| Squeeze (Orange) — thay Laranja Grande | €0 | €615.268 |
| C Plus Plus (Vitamin C) — thay Dose | €0 | €56.621 |

## 5. Các phương án khác để đội họp so sánh

Mọi số là ROI model (%), cùng model 09/12 (có trần phạt 0,30). "Tệ nhất" = thấp nhất trong ROI thận trọng và 20 lần lật từng giả định chưa kiểm (mục 6). Cột cuối: nếu phí overflow kho NL đúng như mô hình thô (không thu nhỏ theo R0).

| # | Phương án | Khác phương án chốt ở đâu | Chính | Thận trọng | SL trượt 2 | Tệ nhất | Bi quan kết hợp | Overflow thô |
|---|---|---|---|---|---|---|---|---|
| ★ | **CHỐT CUỐI 09/12** | — | **18,44** | **16,92** | **16,62** | **14,71** | **13,44** | 18,06 |
| 1 | Bỏ 2 thí nghiệm Mango | Mango cam kết 96, quality Poor (như R0) | 18,59 | 17,07 | 16,77 | 14,85 | 13,59 | 18,21 |
| 2 | Thêm thí nghiệm Convi | Convi shelf life 65 | 18,21 | 16,69 | 16,39 | 14,47 | 13,21 | 17,83 |
| 3 | Squeeze 90 như bản sáng | Squeeze cam kết 90, SS Orange 3.8 | 18,36 | 16,85 | 16,54 | 14,64 | 13,37 | 17,99 |
| 4 | Hứa SL 91% cả 3 khách | SL hứa 91 | 16,88 | 15,36 | 15,06 | 12,37 | 12,55 | 16,50 |
| 5 | Chỉ SAVE hứa 91% | SAVE 91, Super / Convi 92 | 17,60 | 16,08 | 15,78 | 13,83 | 13,51 | 17,22 |
| 6 | Giữ Laranja Grande (Orange) | Tank, 2 days, pay 8, 94%; SS 4.2 | 16,06 | 14,56 | 14,27 | 12,15 | 11,11 | 15,70 |
| 7 | Giữ Dose (Vitamin C) | IBC, Truck, 2 days, pay 8, 93%; SS 2.2, lot 2.2 | 17,60 | 16,08 | 15,78 | 13,84 | 12,59 | 17,22 |
| 8 | Giữ PET L'astique | FTL, 1 day, pay 8, 94% | 17,79 | 16,25 | 15,95 | 13,88 | 12,74 | 17,41 |
| 9 | Squeeze giao IBC | IBC, cam kết 88, lot 0.3, SS 3.9; kho NL 750 | 18,02 | 16,51 | 16,20 | 14,32 | 13,03 | 17,73 |
| 10 | Kho TP 4 FTE | FTE kho TP 4 thay 3 | 18,29 | 16,77 | 16,47 | 14,56 | 13,29 | 17,92 |
| 11 | 3 ca | 3 ca thay 4 | 19,59 | 17,94 | 16,62 | 14,04 | 10,43 | 19,24 |
| 12 | 5 ca | 5 ca thay 4 | 15,98 | 14,48 | 14,36 | 12,32 | 11,93 | 15,60 |
| 13 | Không inspection | Bỏ inspection Bio Mango, C Plus Plus | 18,46 | 16,94 | 16,64 | 14,73 | 13,46 | 18,09 |
| 14 | Kho rộng hơn | Kho NL 600, kho TP 1550 | 18,10 | 16,58 | 16,28 | 14,36 | 13,10 | 17,91 |
| 15 | Bản sáng 09/12 | Squeeze 90, SS Orange 3.8, C-power PET 10 ngày, SS / lot cũ, kho TP 1450 | 18,46 | 16,93 | 16,61 | 14,53 | 13,23 | 18,08 |
| 16 | PET kiểu Antigravity | PET cam kết 95, SS 1.2, kho NL 460 | 18,52 | 17,00 | 16,70 | 14,74 | 13,51 | 18,14 |
| 17 | Antigravity PA3 | PET 98% 4 hours, SS 0.9, kho NL 383, bỏ thí nghiệm | 18,92 | 17,37 | 17,06 | 15,00 | 13,74 | 18,49 |
| 18 | Antigravity PA5 | 3 ca + hứa 91% cả 3 khách, bỏ thí nghiệm | 18,60 | 16,87 | 15,89 | 14,87 | 13,85 | 18,15 |

**Đánh đổi từng phương án (so với phương án chốt):**

1. **Bỏ 2 thí nghiệm Mango (+0,15 mọi kịch bản).** Thêm ~€5.400 lợi nhuận, nhưng mất 2 thông tin cho Round 2: nâng cam kết có làm NCC giao tốt hơn không; nước ép High có giảm hàng lỗi không (Mango lỗi 8,9% [game R0]; model chưa tính lợi này). **Khuyến nghị giữ.**
2. **Thêm thí nghiệm Convi shelf life 65 (−0,23).** Kiểm game có giao hàng "già" hơn cho khách đòi shelf life thấp không. Chi phí thật ngay R1.
3. **Squeeze 90 như bản sáng (−0,08 mọi kịch bản).** Cam kết 88 rẻ hơn (CI 0.9521 so với 0.9601); SS Orange 4.0 bù phần giao kém hơn. Squeeze chỉ còn 5% công suất trống (chưa mô hình) — rủi ro chung của cả hai bản.
4. **Hứa SL 91% (−1,56).** Bảo hiểm khi SL thật hụt nhiều: hụt 4 điểm ROI 9,4% (chốt 6,6%), hụt 5 điểm −2,0% (chốt −5,0%). Hụt ≤ 3 điểm thì luôn thua 92%.
5. **Chỉ SAVE hứa 91% (−0,84 chính; bi quan kết hợp +0,07).** Bảo hiểm riêng khách lớn nhất. Hòa với chốt khi SL thật hụt trung bình ~3 điểm (mục 7). **Lựa chọn đội nên bàn:** tin model → 92; lo SL hụt nhiều → SAVE 91 (chỉ đổi 1 ô).
6. **Giữ Laranja Grande (−2,38).** Chỉ khi phí hủy hợp đồng Laranja > **€86.700**.
7. **Giữ Dose (−0,84).** Chỉ khi phí hủy > **€30.700**.
8. **Giữ PET L'astique (−0,65).** Chỉ khi phí hủy > **€23.700**, hoặc đội tin Transparant giao đúng hạn dưới ~62%.
9. **Squeeze giao IBC (−0,42).** Không phụ thuộc kho bồn thuê ngoài, nhưng chiếm thêm ~190 pallet kho NL (phải thuê 750 chỗ).
10. **Kho TP 4 FTE (−0,15).** Ít phụ thuộc thời vụ; kể cả giả định dao động giờ kho TP như R0, 3 FTE vẫn rẻ hơn.
11. **3 ca (+1,15 chính, nhưng bi quan kết hợp −3,01, tệ nhất −0,67).** Cược model đúng về năng lực dây chuyền. Không khuyến nghị.
12. **5 ca (−2,46).** Chỉ khi dây chuyền thực tế tệ hơn model rất nhiều.
13. **Không inspection (+0,02).** Tiết kiệm ~€760; lợi ích của inspection (loại hàng lỗi) model chưa tính. Rẻ nên giữ.
14. **Kho rộng hơn (−0,34).** Kể cả khi overflow đúng như mô hình thô, vẫn thua (17,91 so với 18,06).
15. **Bản sáng 09/12 (+0,02 chính, nhưng tệ nhất −0,18, SL trượt 4 điểm −0,47, bi quan kết hợp −0,21).**
16. **PET kiểu Antigravity (+0,08 chính, +0,03 tệ nhất).** Lời nhỏ, đổi lại nếu Transparant giao đúng hạn 60% thì thận trọng 9,0% (chốt 13,4%); 70%: 15,8% (chốt 16,4%). Không đáng.
17. **Antigravity PA3 (+0,48 chính, +0,29 tệ nhất).** Hơn trên giấy, nhưng dựa hẳn vào Transparant: cam kết 98%, cửa sổ 4 hours, tồn chai PET chỉ 0,9 tuần, kho NL 383. Transparant giao đúng hạn 70% → thận trọng 11,7%; 60% → 3,2% (số Antigravity). Transparant là NCC mới, chưa có số thật → không cược.
18. **Antigravity PA5 (3 ca + hứa 91%).** Bi quan kết hợp tốt nhất (13,85) nhưng SL trượt 2 điểm 15,9 và trượt 4 điểm ~0%. Không khuyến nghị.

**Không có trong bảng:** đổi dây chuyền, máy trộn, SL type, promotion (khóa); order deadline, frozen period, shortage rule (model chưa tính đủ, giữ R0). Bộ tối ưu chạy lại quanh bản chốt (3 lượt + 20 lượt của Antigravity): phần lời thêm đều đến từ bỏ thí nghiệm, intake 2 ngày (lợi ảo) hoặc cắt mỏng tồn PET — đã loại có lý do ở trên.

## 6. Độ ổn định: 20 giả định chưa kiểm (ROI chính của phương án chốt, %)

| Lật giả định (model đang dùng → thử) | ROI |
|---|---|
| (không lật) | 18,44 |
| Thưởng phẳng 0,675% (thay ½ độ tăng CI) | 15,54 |
| Thưởng ⅓ độ tăng CI (mentor) | 17,24 |
| Phạt cách cũ (mũ 1,25, thưởng phẳng) | 15,54 |
| Phạt ×2 không neo R0 (SAVE neo 1,00 nhờ trần 0,30) | 18,44 |
| **Độ dốc SL theo năng lực 0,1 (thay 0,5)** | **14,71** |
| Overtime không tính vào gián đoạn adherence | 17,70 |
| Overtime tính ½ | 18,27 |
| Dao động giờ kho TP giữ như R0 (giả định Antigravity) | 17,72 |
| Changeover mỗi lần +20% | 18,35 |
| SMED −23% (thay −30%) | 18,36 |
| Hạ cam kết → thực tế giảm ×3 (thay ×2) | 18,40 |
| PM / training giảm hỏng ½ mức luật | 18,02 |
| Hệ số phân tán tuổi tồn 2 (đang 4): obsolete ít hơn | 21,24 |
| Hệ số phân tán tuổi tồn 8 (đang 4): obsolete nhiều hơn | 15,95 |
| SL khách theo SL SKU mũ 1,0 (thay 1,4) | 17,38 |
| Độ dốc SL theo availability NL × 0,33 (thay 0,65) | 18,22 |
| Delivery window không ảnh hưởng availability | 18,45 |
| Delivery window ảnh hưởng ×2 | 18,40 |
| "Payment terms" (Investment) và Interest không được âm | 17,65 |
| NCC mới: reliability thực tế thấp hơn đoán 10 điểm | 18,28 |
| **Bi quan kết hợp** | **13,44** |

NCC mới giao kém: Transparant (đoán 87,8%) giao đúng hạn 80% / 70% / 60% → ROI 18,41 / 18,25 / 17,76, thận trọng 16,83 / 16,35 / 13,36. Squeeze và C Plus Plus giao 60% vẫn gần như không ảnh hưởng (SS Orange 4.0, Vitamin C 4.4; số Antigravity).

## 7. Biên SL: SL hứa × SL thật thấp hơn model (ROI chính, %)

"Trượt k" = SL từng SKU thấp hơn model k điểm, chi phí giữ nguyên. SL khách kỳ vọng 95,8–95,9% (thận trọng 93,7–93,9%). Có trần phạt 0,30 điểm CI.

| SL hứa | Trượt 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| 90 | 15,03 | 14,28 | 13,21 | 11,60 | 9,33 | 1,69 | −13,07 |
| 91 | 16,88 | 16,13 | 15,06 | 13,45 | 9,43 | −1,96 | −16,70 |
| **92 (chốt)** | **18,44** | **17,69** | **16,62** | **14,79** | **6,56** | **−5,03** | **−16,37** |
| 93 | 19,72 | 18,97 | 17,90 | 12,92 | 4,03 | −7,55 | −15,04 |
| Chỉ SAVE 91, Super / Convi 92 | 17,60 | 16,85 | 15,78 | 14,17 | 8,28 | −3,32 | −18,05 |

**Kỳ vọng theo mức hụt SL trung bình** (hụt phân bố quanh mức trung bình, lệch chuẩn 1,5–2 điểm; ước lượng):

| Hụt trung bình | 92/92/92 (chốt) | Chỉ SAVE 91 | 91/91/91 |
|---|---|---|---|
| ~1 điểm | **16,8** | 16,1 | 15,5 |
| ~2,3 điểm | **13,6** | 13,4 | 13,0 |
| ~3,7 điểm | 6,7 | 6,9 | **7,1** |

Điểm hòa ~3 điểm. Bằng chứng về độ hụt: trial lúc nộp model đoán SL cao hơn game 2,4–3,5 điểm (trước hiệu chỉnh); dự báo ngoài mẫu trial R2 vẫn lệch SL Dominick's +3,0 điểm (Antigravity).

## 8. Thí nghiệm kèm theo

| # | Thí nghiệm | Kiểm giả định gì | Tốn (ROI chính) | Đọc kết quả ở đâu |
|---|---|---|---|---|
| E3b | Mango agreed reliability 96 → 98% | Nâng cam kết không tăng thực tế (Info Center; model = 0) | ~0,01 | Reliability Bio Mango (R0 [game] 93,5%) |
| E6 | Mango quality Poor → High | Quality nước ép có giảm hàng lỗi không (model: không) | ~0,14 (có thể tự hoàn vốn) | Rejection Mango (R0 [game] 8,9%) |

**Phép thử miễn phí có sẵn trong phương án:** hạ cam kết ×2 (Tight 92 → 87, Squeeze 93 → 88, Transparant 98 → 93); độ tin cậy 3 NCC mới; trần phạt 0,30; thưởng ½; obsolete theo tuổi tồn (C-power PET 15 ngày so với SKU khác 4–10 ngày); chuỗi năng lực (adherence kỳ vọng ~90%); phí vận chuyển FTL; tank yard thuê ngoài; thời vụ kho TP 3 FTE.

## 9. Đổi NCC: phí hủy hợp đồng

**3** hợp đồng phải hủy: L'astique (PET), Laranja Grande (Orange), Dose (Vitamin C). Bằng chứng phí = 0 (chưa chắc 100%): Info Center chỉ có phí với hợp đồng nhiều round; form Negotiate không có ô contract duration; Inbox trial: không có duration thì hủy không tốn phí; trial R2 đổi 2 NCC không có dòng Contract costs. Kiểm trên màn hình (prompt mục 3).

| Giữ NCC cũ cho | Điều khoản dự phòng | ROI chính / thận trọng | Phí hòa vốn |
|---|---|---|---|
| PET: L'astique | FTL, 1 day, pay 8, 94%, High, Truck; SS 1.4, lot 0.3 | 17,79 / 16,25 | €23.700 |
| Orange: Laranja Grande | Tank, 2 days, pay 8, 94%, High, Boat; SS 4.2, lot 0.5 | 16,06 / 14,56 | €86.700 |
| Vitamin C: Dose | IBC, Truck, 2 days, pay 8, 93%, Middle; SS 2.2, lot 2.2 | 17,60 / 16,08 | €30.700 |

## 10. Rủi ro chính và nhìn vào đâu trong kết quả R1

| Giả định (model đang dùng) | Nếu sai: ROI phương án chốt | Nhìn vào đâu |
|---|---|---|
| Năng lực → plan adherence → SL (độ dốc 0,5) | 0,1: 14,7% | Adherence (kỳ vọng ~90%), SL SKU |
| SL model nói chung | Trượt 1 / 2 / 3 / 4 / 5: 17,7 / 16,6 / 14,8 / 6,6 / −5,0% | SL order lines 3 khách (kỳ vọng 95,8–95,9%) |
| Trần phạt 0,30 điểm CI | Đã tính | Attained CI khách hụt nặng: dừng ở CI hứa − 0,30? |
| Thưởng ½ độ tăng CI | Phẳng 0,675%: 15,5%; ⅓: 17,2% | Bonus từng khách |
| Obsolete theo tuổi tồn | Hệ số 8: 16,0%; hệ số 2: 21,2% | Obsolete từng SKU (C-power PET 15 ngày là phép thử) |
| Dao động giờ kho TP | Giữ như R0: 17,7% | Outbound flexible manpower |
| Transparant giao đúng hạn (đoán 87,8%) | 70%: 18,3% (thận trọng 16,4%); 60%: 17,8% (13,4%) | Delivery reliability Transparant |
| Phí overflow kho NL (thu nhỏ ×0,19) | Dùng số thô: 18,1% | Overflow raw materials warehouse |
| "Payment terms" được âm | Sàn 0: 17,7% | Dòng Payment terms, Interest |
| Phí hủy hợp đồng = 0 | Phí F → ROI giảm F ÷ €3,65M (€36.500 ≈ 1 điểm) | Dòng Contract costs |
| Chưa mô hình | — | Frozen period; order deadline; free capacity NCC; thiếu người kho làm trễ; chất lượng nước ép → hàng lỗi |

## 11. KPI 4 phòng (chọn trong game, tab kpis)

**Luật (file official R1, tab `R1_*_kpi` + Inbox "KPIs" + Info Center):**
- Mỗi phòng tối đa 4 KPI, ROI bắt buộc → **chọn được 3**. Cả 4 phòng dùng **chung 1 danh sách 69 KPI** → đội nên chọn **12 KPI khác nhau**, không trùng giữa các phòng.
- KPI **không ảnh hưởng điểm** (điểm phòng cố định: Purchasing = CI trung bình; Ops = chi phí sản xuất + kho ÷ doanh thu; Sales = doanh thu; SC = giá trị tồn). Giá trị của KPI = (1) **so với trung bình các đội và đội giỏi nhất** (trang kết quả + cảnh báo trên My Company), (2) biểu đồ xu hướng nhiều round.
- Đổi KPI thì thông tin mới hiện từ **round sau**.

**Tiêu chí chọn:** KPI phải đo đúng chỗ model đang yếu nhất (mục 6, 10). Phần lớn số KPI đã có trong báo cáo thường; giá trị thêm của KPI là so với các đội (dải 80% + đội giỏi nhất) và cảnh báo. **Không chọn** KPI mà mình biết trước kết quả từ chính quyết định của mình — đây là lỗi ở vòng trial:
- Make cycle time, Source cycle time: tính thẳng từ lead time, interval, frozen.
- Days payable / Days sales outstanding, Cash to cash: tính thẳng từ payment term.
- Utilization rate tank yard, Tanks overflow: kho bồn thuê ngoài (sức chứa 0) → luôn 0%.
- Raw material costs (%): biết trước từ CI × lượng mua.
- Inbound / outbound order lines, deliveries: tính thẳng từ lot size.
- CO2 (3 KPI): không ảnh hưởng ROI.
- Forecast error products (Bias), Forecast error components (Bias), Obsolete components (%): gần 0 hoặc bằng 0.

| Phòng | KPI chọn (ngoài ROI) | Giữ / đổi so với mặc định | Để làm gì cho Round 2 |
|---|---|---|---|
| **Purchasing** | Delivery reliability suppliers (%) | giữ | Kiểm reliability thật của 3 NCC mới (model đoán: Transparant 87,8%, Squeeze 82,8%, C Plus Plus 84,8%) và luật hạ cam kết ×2; so với các đội khác |
| | Rejection components (%) | giữ | Kiểm thí nghiệm E6 (Mango High) + inspection: hàng lỗi có giảm không (model chưa tính) |
| | Availability components (%) | **đổi** (thay Raw material costs) | Đo NL có đủ cho sản xuất không → kiểm hệ số trễ giao hàng (reliabilityDelaySpread) |
| **Operations** | Production plan adherence | giữ | Mắt xích yếu nhất (năng lực → SL, ±4 điểm ROI). Kỳ vọng ~90% |
| | Capacity loss production (%) | **đổi** (thay Cube utilization RM) | Phần năng lực mất vì changeover + hỏng máy → kiểm SMED −30%, PM, training |
| | Flexible labor finished goods warehouse (FTE) | **đổi** (thay Cube utilization FG) | Kiểm giả định dao động giờ kho TP (€32k so với €59k) → quyết số FTE kho TP round sau |
| **Sales** | Service level outbound order lines | giữ | Đúng thước đo của hợp đồng; so với các đội → biết hứa 92% là cao hay thấp |
| | Obsolete products (%) | giữ | Kiểm obsolete theo tuổi tồn (giả định dao động ROI 16–21%) |
| | Shelf life customer (%) | **đổi** (thay Gross margin (customer)) | Hàng giao "tươi" bao nhiêu so với mức hứa 68% → kiểm game có giao hàng già cho khách đòi thấp (FEFO) không |
| **Supply Chain** | Stock products (weeks) | giữ | Điểm phòng SC = giá trị tồn; so với các đội → tồn an toàn thành phẩm đang dư hay thiếu |
| | Stock components (weeks) | giữ | Tồn NL thật sau khi trade unit (FTL / Tank / IBC) làm tròn cỡ đơn (kỳ vọng ~4,0 tuần [model]) |
| | Overflow raw materials warehouse (%) | **đổi** (thay Availability components — chuyển sang Purchasing) | Kiểm giả định overflow kho NL thu nhỏ ×0,19 theo R0 (rủi ro −0,38 điểm ROI) khi cắt kho NL 1700 → 500 chỗ |

**Sửa 09/12 (Antigravity kiểm lại, đúng):** Forecast error (MAPE) và Bias **đã có sẵn** trong báo cáo Supply Chain > product (tab R0_SC_product: MAPE 45,7–53,4% từng SKU, Bias −0,2…+0,1%), nên không cần làm KPI; Bias gần 0 nên vô dụng. Round 1 promotion bị khóa nên MAPE gần như giống nhau giữa các đội. Thay bằng Overflow raw materials warehouse (%).

Gross margin (customer), Cube utilization RM / FG, Stock components (weeks), Raw material costs vẫn xem được trong báo cáo thường (Finance, Warehousing, SC component), nên bỏ khỏi KPI không mất số.

---

# Phụ lục A — phân tích lệnh 2 ngày 03/12 (số theo model TRƯỚC khi sửa 07/12)

> Giữ để tham khảo cách làm và lý do. Số trong phụ lục là của model cũ: cao hơn số hiện tại khoảng 0,5 điểm, do lúc đó chưa có phí vận chuyển 10,5%. Các tham chiếu "mục x" bên trong phụ lục là số mục cũ. Bảng điền, checklist, prompt, bảng kỳ vọng, phí hủy cũ đã được thay bằng mục 1–4 và 9 ở trên.


## A1. Cách làm (03/12)

**Công cụ (trong repo):**
- `scripts/optimize-official.ts`: tìm kiếm cục bộ lặp (leo đồi + xáo trộn ngẫu nhiên) trên 775 nước đi. Gồm mọi ô cho đổi của 4 phòng, các nước đi ghép (gói năng lực dây chuyền; interval / SS / SL hứa cả nhóm) và bước tinh chỉnh (SS 0,1 tuần, interval 1 ngày, SL hứa 1%, kho ±50).
  - Mục tiêu: `obj=cons` (ROI thận trọng), `mix`, `slip1`, `robust` = TB (thận trọng, SL trượt 2 điểm, bi quan kết hợp).
  - `safe=1 margin=1.5`: thêm ràng buộc chống lạc quan (dưới đây).
- `scripts/robustness.ts`: chạy lại phương án dưới **19 biến thể**, mỗi biến thể lật đúng 1 giả định chưa kiểm bằng official. Mỗi biến thể dùng bản sao dữ liệu riêng, nên phần neo R0 cũng tính lại. Thêm "**bi quan kết hợp**": cùng lúc độ dốc SL theo năng lực 0,25, độ dốc theo NL × 0,33, không khuếch đại SL khách, thưởng ⅓.
- `scripts/eval.ts`: ROI khi **SL trượt 1 / 2 điểm** (từ lệnh 1).

**Quy mô:** 11 lượt tìm kiếm, tổng ≈ 2,0 triệu lần chạy model. 4 lượt không ràng buộc an toàn, 4 lượt có, 3 lượt mục tiêu `robust`. Sau đó làm tròn theo độ chính xác game (0,1 tuần), so 7 phương án gần nhất, tính giá từng thí nghiệm.

**Ràng buộc luôn áp dụng** (không để bộ tối ưu ăn lợi ảo):
- Ô khóa giữ R0: máy trộn, dây chuyền, SL type, promotion pressure / horizon.
- Giữ R0 vì model không / chưa tính đủ: order deadline, frozen period, shortage rule, RM inspection.
- Quality NL không thấp hơn R0, **kể cả khi đổi NCC** (vị nước ép hỏng → hủy hàng: chưa có số).
- CI khách và NCC phải có trong bảng Negotiate [game]. Interval 1–15 ngày (frozen 3 tuần ≥ interval). SS TP 0–8 tuần.

**Ràng buộc an toàn (`safe=1`)**, thêm sau khi phân rã phương án tối ưu thô (mục 4.3):
- Hạ agreed reliability **≤ 5 điểm** so với gốc NCC. Hệ số "thực tế giảm ×2" mới kiểm ở mức hạ ~5 điểm (trial R2).
- **Trade unit khách giữ R0.** Lợi nhỏ (~0,3 điểm), tác động lên cỡ đơn khách chưa mô hình.
- **Số chỗ kho NL / TP ≥ 1,2 × tồn trung bình.** Mentor khuyên +20%.
- **SL hứa ≤ SL thận trọng − 1,5 điểm** (mục 4.4).


## A2. Phương án 03/12 so với các phương án gần nhất (model cũ)

### A2.1 So với các phương án gần nhất (model, ước lượng, điểm %)

| Phương án | Chính | Thận trọng | SL trượt 2 | Tệ nhất (lật 1 giả định) | Bi quan kết hợp | Ghi chú |
|---|---|---|---|---|---|---|
| **CHỐT** | **18,52** | **16,95** | **16,63** | **14,40** | **13,46** | |
| Bỏ 3 thí nghiệm | 18,89 | 17,33 | 17,01 | 14,78 | 13,83 | +0,38 điểm, mất thông tin cho R2 |
| Giữ L'astique cho PET | 18,28 | 16,69 | 16,37 | 13,97 | 13,16 | −0,26 (mục 10) |
| 3 ca (giữ phần khác) | 19,55 | 17,84 | 16,10 | 13,83 | 10,60 | Cao hơn khi model đúng, thấp hơn khi sai |
| Hứa SL 93% | 19,80 | 18,23 | 17,91 | 12,48 | 11,55 | SL trượt 3: 12,99 |
| Hứa SL 91% | 16,95 | 15,39 | 15,06 | 12,51 | 12,58 | SL trượt 4: 9,33 (CHỐT 6,99) |
| Không đổi NCC nào | 15,10 | 13,55 | 13,24 | 10,90 | 10,12 | Điều khoản NCC cũ đã tinh chỉnh lại |
| Tối ưu thô (không ràng buộc an toàn) | 22,08 | 20,51 | 17,21 | 14,27 | 11,38 | Ăn 5 lợi ảo (mục 4.3) |

### A2.2 Bốn lựa chọn khó

1. **4 ca thay vì 3 ca.** 3 ca cao hơn 1,0 điểm nếu model đúng. Nhưng nếu mắt xích năng lực → SL sai: tệ nhất thấp hơn 0,6 điểm, bi quan kết hợp thấp hơn 2,9 điểm. 4 ca là bảo hiểm, phí bảo hiểm ≈ 1,0 điểm ROI (≈ €37.000) khi model đúng.
2. **Hứa SL 92%.** Tốt nhất theo cả 3 tiêu chí: max(min thận trọng, SL trượt 2, bi quan kết hợp); max(min thận trọng, SL trượt 3, bi quan kết hợp); TB 6 kịch bản. Đã thử mọi tổ hợp 90–93% từng khách (64 tổ hợp). Hứa 91% chỉ tốt hơn khi SL thật thấp hơn model **≥ 4 điểm** (bảng mục 4.4).
3. **Đổi 3 NCC.** So với giữ NCC cũ (điều khoản cũ đã tinh chỉnh lại): Orange +2,15 điểm, Vitamin C +0,85, PET +0,26. Phí hủy hợp đồng kỳ vọng = 0 (bằng chứng mục 10). Nếu game hiện phí lớn hơn mức hòa vốn → giữ NCC cũ.
4. **Thí nghiệm.** Mỗi cái < 0,3 điểm thận trọng (luật lệnh 2). Tổng 0,38 điểm. Đội muốn tối đa ROI tuyệt đối thì bỏ cả 3 (dòng 2 bảng trên).


## A3. Độ ổn định 19 giả định (model cũ)

| Lật giả định (model đang dùng → thử) | CHỐT | Bỏ thí nghiệm | 3 ca |
|---|---|---|---|
| (không lật) | 18,52 | 18,89 | 19,55 |
| Thưởng phẳng 0,675% (thay ½ độ tăng CI) | 15,69 | 16,07 | 17,59 |
| Thưởng ⅓ độ tăng CI (mentor) | 17,34 | 17,72 | 18,66 |
| Phạt cách cũ (mũ 1,25, thưởng phẳng) | 15,69 | 16,07 | 17,59 |
| Phạt ×2 không neo R0 | 18,52 | 18,89 | 19,55 |
| **Độ dốc SL theo năng lực 0,1 (thay 0,5)** | **14,40** | **14,78** | **13,83** |
| Overtime không tính vào gián đoạn adherence | 17,56 | 17,94 | 18,45 |
| Overtime tính ½ | 18,32 | 18,70 | 19,30 |
| Changeover mỗi lần +20% | 18,42 | 18,79 | 19,33 |
| SMED −23% (thay −30%) | 18,42 | 18,80 | 19,33 |
| Hạ cam kết → thực tế giảm ×3 (thay ×2) | 18,48 | 18,85 | 19,48 |
| PM / training giảm hỏng ½ mức luật | 18,06 | 18,44 | 18,39 |
| Phân tán tuổi tồn ×2 (obsolete ít nhạy) | 21,26 | 21,63 | 22,59 |
| Phân tán tuổi tồn ×8 (obsolete nhạy hơn) | 15,98 | 16,36 | 16,83 |
| SL khách theo SL SKU mũ 1,0 (thay 1,4) | 17,44 | 17,82 | 18,07 |
| Độ dốc SL theo availability NL × 0,33 (thay 0,65) | 18,29 | 18,66 | 19,18 |
| Delivery window không ảnh hưởng availability | 18,53 | 18,90 | 19,56 |
| Delivery window ảnh hưởng ×2 | 18,48 | 18,85 | 19,48 |
| "Payment terms" (Investment) và Interest không được âm | 17,75 | 18,13 | 18,75 |
| NCC mới: reliability thực tế thấp hơn đoán 10 điểm | 18,39 | 18,77 | 19,32 |
| **Bi quan kết hợp** | **13,46** | **13,83** | **10,60** |

Đọc bảng: không giả định đơn lẻ nào kéo ROI xuống dưới 14%. Ba giả định nặng nhất: độ dốc SL theo năng lực, thưởng ½, obsolete theo tuổi tồn.


## A4. Chống lạc quan (model cũ)

### A4.1 Ô một mình đóng góp > 2 điểm (trả riêng ô đó về R0, điểm %)

| Ô | R0 → mới | Chính | Thận trọng | Chuỗi tác động | Mắt xích chưa kiểm |
|---|---|---|---|---|---|
| SS TP Fressie Orange 1 liter | 2 → 2,8 tuần | 0,12 | **4,81** | Chỉ có lợi khi SL tụt (kịch bản thận trọng): SS che thiếu hàng → SL SKU → SL khách → phạt | Độ dốc năng lực. Tuổi tồn 3,6 < cho phép 6,4 tuần nên SS còn chống thiếu (luật Inbox) |
| Interval Fressie Orange 1 liter | 15 → 4 ngày | 3,72 | 3,63 | Hàng tươi hơn → obsolete 12,5% [game] → 8,4% → ít hủy, ít sản xuất bù. Tốn: thêm changeover (đã tính; cả phương án 7,3 → 10,8 giờ/tuần) | Obsolete theo tuổi tồn (biến thể ×8, cả phương án: −2,5 điểm); changeover +20% (−0,1) |
| Orange: Laranja Grande → Squeeze | đổi NCC | 3,55 | 3,54 | CI 1,0260 [game] → 0,9561 (bảng Negotiate [game]): purchase Orange €731.238 → €623.069; lead time 40 → 25 ngày | Reliability Squeeze (model 82,8%, ước lượng; free capacity 5%) |
| Lot size PET | 4 → 0,3 tuần | 2,82 | 2,81 | Tồn PET (hàng cồng kềnh) giảm → cho phép kho NL 750 chỗ. Tốn: nhiều lần nhận hơn (giờ công, phí đơn hàng: đã tính) | Phân bố đỉnh pallet theo ngày (neo R0) |
| Shelf life SAVE | 75 → 68% | 2,73 | 2,75 | Tuổi cho phép 5 → 6,4 tuần → obsolete giảm. Tốn: CI giảm (bảng [game]) | Obsolete theo tuổi tồn |
| Shelf life Super | 75 → 68% | 2,66 | 2,68 | Như trên | Như trên |
| Số chỗ kho NL | 1.700 → 750 | 2,45 | 2,45 | Phí chỗ €170.000 → €75.000. 750 chỗ = 1,24 × tồn TB 604 | Đỉnh tồn (neo tỷ lệ R0); đã sửa lỗi overflow (mục 13) |

### A4.2 Theo nhóm (trả cả nhóm về R0, điểm %)

| Nhóm | ROI khi trả về | Chính | Thận trọng | SL trượt 2 | SL khách khi trả về |
|---|---|---|---|---|---|
| **Năng lực dây chuyền** (ca, PM, training, SMED, speed) | −5,85 | **24,37** | 22,80 | 52,43 | 89,0 / 88,7 / 88,9 |
| SS + lot NL 5 nguyên liệu | 10,99 | 7,53 | 11,33 | 10,26 | 94,3 / 94,4 / 94,1 |
| NCC + điều khoản Purchasing | 12,61 | 5,91 | 5,85 | 5,81 | 95,7 / 95,6 / 95,7 |
| Production interval 6 SKU | 13,20 | 5,32 | 5,25 | 5,04 | 96,3 / 96,2 / 96,3 |
| SL hứa về 90% | 15,10 | 3,41 | 3,42 | 3,42 | |
| Kho + FTE + intake | 15,44 | 3,08 | 3,13 | 3,12 | |
| Payment term khách | 16,93 | 1,59 | 1,47 | 1,44 | |
| Payment term NCC | 17,36 | 1,16 | 1,08 | 1,06 | |
| Shelf life 3 khách | 17,93 | 0,59 | 0,61 | 0,70 | |
| SS TP 6 SKU | 18,45 | 0,07 | 6,24 | 4,24 | 94,6 / 95,6 / 93,4 |

**Kết luận:** 24 điểm ROI dựa vào gói năng lực. Không có gói này SL khách ~89% (dưới hứa 92%) → bị phạt. Đây là chỗ phụ thuộc lớn nhất và chưa kiểm bằng official. Vì vậy chọn 4 ca + SS TP làm bảo hiểm, chấp nhận mất ~1 điểm nếu model đúng.

### A4.3 Lợi ảo đã chặn

| Lợi ảo bộ tối ưu tìm ra | Cách chặn |
|---|---|
| **Lỗi code:** kho NL 50 chỗ, ROI ảo ~22% (overflow bị neo tỷ lệ, thấp hơn mức tối thiểu vật lý) | Sửa model, có test (mục 13) |
| "Payment terms" trong Investment âm −€113.000 | Giữ, nhưng báo rủi ro: sàn 0 thì −0,77 điểm |
| Hạ cam kết reliability 10–12 điểm | Tối đa 5 điểm |
| SL hứa = SL thận trọng (không còn biên) | Biên 1,5 điểm so với thận trọng |
| Kho NL = đúng tồn TB | ≥ 1,2 × tồn TB |
| Trade unit khách → Pallet | Giữ R0 |
| Đổi NCC để hạ quality (Vitamin C → C Plus Plus Poor) | Quality ≥ R0 kể cả khi đổi NCC |

**Lợi "không có chi phí" đã soát:** máy trộn không nghẽn (dùng 36,8%; vệ sinh 7,5 → 15,5%). Mẻ tối thiểu chỉ chặn C-power PET khi interval < ~7,4 ngày; phương án dùng 10 ngày. Tuổi tồn tối đa mọi SKU 3,5–5,0 < 6,4 tuần cho phép. Interval ≤ frozen 3 tuần. Lot nhỏ có tính giờ nhận hàng, phí đơn hàng, phí vận chuyển theo xe FTL.

### A4.4 Biên SL: SL hứa × SL thật thấp hơn model (ROI chính, điểm %)

"Trượt k" = SL từng SKU thấp hơn model k điểm, giữ chi phí. Trial R2 từng lệch 2,4–3,5 điểm trước hiệu chỉnh.

| SL hứa | Trượt 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| 89 | 12,97 | 12,19 | 11,07 | 9,37 | 7,04 | 3,31 | −8,12 |
| 90 | 15,10 | 14,33 | 13,21 | 11,52 | 9,19 | 1,70 | −11,25 |
| 91 | 16,95 | 16,18 | 15,06 | 13,37 | 9,33 | −1,03 | −13,96 |
| **92 (chốt)** | **18,52** | **17,74** | **16,63** | **14,55** | **6,99** | **−3,35** | **−16,27** |
| 93 | 19,80 | 19,02 | 17,91 | 12,99 | 5,07 | −5,27 | −18,16 |

- SL khách kỳ vọng 95,7–95,8% (thận trọng 93,6–93,7%). Biên 92% so với thận trọng: 1,6–1,7 điểm; so với chính: 3,7–3,8 điểm.
- 92% tốt nhất khi trượt ≤ 3 điểm (mức lệch đã từng thấy). Đội muốn bảo hiểm thêm cho trượt ≥ 4 điểm: hứa 91% (mất 1,6 điểm khi model đúng; trượt 4: 9,3% thay vì 7,0%). **Khuyến nghị giữ 92%.**


## A5. Rủi ro nếu từng giả định sai (số model cũ)

| Giả định (model đang dùng) | Nếu sai: ROI phương án | Nhìn vào đâu trong kết quả R1 |
|---|---|---|
| **Năng lực → plan adherence → SL** (độ dốc 0,5; thận trọng 0,25) | 0,1: 14,4% | Adherence (kỳ vọng 89,9%), SL SKU |
| **SL model nói chung** (gộp mọi nguyên nhân) | Trượt 1 / 2 / 3 / 4 / 5: 17,7 / 16,6 / 14,6 / 7,0 / −3,4% | SL order lines 3 khách (kỳ vọng 95,7–95,8%) |
| **Thưởng = ½ độ tăng CI** (khớp 3/3 khách trial R1) | Phẳng 0,675%: 15,7%; ⅓: 17,3% | Dòng Bonus từng khách (kỳ vọng +€27.715 / +€34.684 / +€65.596) |
| **Obsolete theo tuổi tồn** | Nhạy ×8: 16,0%; ×2: 21,3% | Obsolete từng SKU (kỳ vọng 3,9–8,4%), KPI 6,2% |
| Khuếch đại SL khách mũ 1,4 | Mũ 1,0: 17,4% | SL khách so với SL SKU |
| Overtime trong adherence | Bỏ: 17,6%; ½: 18,3% | Overtime (kỳ vọng 2,0 giờ/tuần) |
| PM / training đúng luật | ½: 18,1% | Breakdown báo cáo (kỳ vọng 6,1 + 1,0 giờ PM = 7,1 giờ/tuần) |
| "Payment terms" được âm | Sàn 0: 17,8% | Dòng Payment terms (kỳ vọng −€110.724), Interest (−€8.304) |
| Changeover / SMED | +20% / −23%: 18,4% | Changeover (kỳ vọng 10,8 giờ/tuần) |
| NCC mới tin cậy như đoán | −10 điểm: 18,4% | Reliability 3 NCC mới |
| Hạ cam kết → thực tế ×2 | ×3: 18,5% | Reliability Tight |
| **Phí hủy hợp đồng NCC = 0** | Phí F → ROI giảm F ÷ €3,64M (€36.400 ≈ 1 điểm) | Dòng Contract costs (mục 10) |
| **Chưa mô hình** | Không đo được | Frozen period; order deadline → changeover; free capacity NCC (Squeeze 5%, Transparant 10%); obsolete làm thiếu hàng thêm |


## A6. Ngoài phạm vi: nếu game thật sự cho đổi dây chuyền

Dữ liệu mâu thuẫn: `R1_Ops_decisions` (02/12) ghi "có thể đổi sang TopSpeed 1, MultiFlex 1, Swiss Fill 2 (nút Select, đang bật)". Kiểm Chrome 03/12 chỉ xem form Edit Line settings, không thấy ô chọn. Phương án chốt **giữ Swiss Fill 1**.

Ước lượng thêm (model, chưa tối ưu lại, **chưa có phí đổi máy**): TopSpeed 1 + 4 ca 20,57 / 19,01 / trượt 2 18,61 / bi quan 15,04. Swiss Fill 2 + 3 ca 20,91 / 19,27 / 18,62 / 14,15. Chỉ cân nhắc nếu mục 12C xác nhận đổi được và không có phí. Báo lại để tính lại, không tự đổi.


## A7. Model đã sửa trong lệnh 2 (03/12)

Đều có test, baseline R0 không đổi (ROI −24,14% = sheet), backtest trial giữ ngưỡng.

1. **Lỗi chắc chắn: overflow kho bị đánh giá thấp khi số chỗ < tồn trung bình.**
   - Overflow chia theo tỷ lệ neo (sheet R0 ÷ model R0 ≈ 0,19 ở kho NL official).
   - Hậu quả: 50 chỗ hiện €102.786. Mức tối thiểu vật lý (1.351 − 50) × €3 × 130 ngày = €507.390.
   - Sửa: cận dưới 130 × max(0, tồn TB − số chỗ) × €3/pallet/ngày (luật game) cho phí overflow, tỷ lệ overflow, pallet overflow TB. `src/model/anchor.ts`, `tests/warehouse-floor.test.ts`.
   - Bộ tối ưu đã khai thác lỗi này (kho NL 50 chỗ, ROI ảo ~22%).
2. **Không đổi số:** đưa trọng số overtime trong công thức plan adherence (trước viết cứng = 1) ra `COEFFS.overtimeDisruptionWeight` (= 1, chưa xác minh), để chạy được biến thể "overtime không tính / tính ½". Kết quả mọi kịch bản giống hệt trước.

