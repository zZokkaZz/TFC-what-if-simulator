# Round 1 CHÍNH THỨC — phương án chốt (cập nhật 07/12/2026)

> **Luật số 1.** Cột "R0 [game]" chép từ file official (baseline web = đúng sheet). **Mọi số khác (ROI, SL, chi phí, CI kỳ vọng) là ƯỚC LƯỢNG của model**, chưa kiểm bằng kết quả official.
> Bộ quyết định máy đọc: `notes/round1_official_patch.json`. Chạy lại: `OFFICIAL=1 npx tsx scripts/eval.ts "$(cat notes/round1_official_patch.json)"`.
> Lịch sử:
> - Phương án 03/12: `notes/round1_official_patch_0312.json`.
> - Bản v3 có thêm thí nghiệm Convi: `notes/round1_official_patch_v3.json`.
> - Phản biện Antigravity và các chỗ đã sửa trong model: `notes/phan_bien_antigravity_ketqua.md`, ASSUMPTIONS mục 38.

## 0. Tóm tắt (đọc 1 phút)

| ROI (model, ước lượng) | Phương án chốt 07/12 | Phương án 03/12 (cùng model đã sửa) | R0 [game] |
|---|---|---|---|
| Chính | **18,6%** | 18,0% | −24,1% |
| Thận trọng | **17,0%** | 16,4% | |
| SL thật thấp hơn model 1 / 2 / 3 điểm | 17,8% / 16,7% / 14,8% | 17,2% / 16,1% / – | |
| Tệ nhất khi lật 1 trong 20 giả định chưa kiểm | **14,6%** (độ dốc SL theo năng lực 0,1) | 13,9% | |
| Bi quan kết hợp (4 giả định xấu cùng lúc) | 13,7% | 12,9% | |

**Cách chọn:** trong các phương án đã thử, chọn bản có ROI **tệ nhất** cao nhất mà ROI chính gần như không thua. Bản này hơn phương án 03/12 ở mọi kịch bản. Bản "bỏ hết thí nghiệm" cao hơn khoảng 0,15 điểm, nhưng đội mất thông tin cho Round 2 (mục 5, phương án 1).

**Đổi gì so với R0 (chi tiết mục 1):**
- **Operations:**
  - 3 → 4 ca; PM A little; training, SMED, Increase speed: Yes.
  - Kho NL 1700 → **500** chỗ, FTE 3 → 2, intake 5 → 3 ngày. Kho TP 1200 → 1450 chỗ, FTE 5 → 3.
  - RM inspection: **Yes** cho Bio Mango và C Plus Plus.
  - Máy trộn, dây chuyền giữ nguyên (khóa).
- **Supply Chain:**
  - Production interval 15 → 4 / 15 / **6** / 8 / 10 / 10 ngày (thứ tự SKU như trên game).
  - SS thành phẩm 2.8 / 2 / 2.5 / 2 / 2.5 / **2.3** tuần.
  - SS / lot nguyên liệu theo bảng; lot Orange **0.5** tuần.
- **Purchasing:**
  - Chỉ đổi **2** NCC: Orange → **Squeeze giao bằng Tank**, Vitamin C → C Plus Plus.
  - **PET giữ L'astique**, chỉ đàm phán lại trade unit FTL và payment 8 tuần.
  - Payment term 8 tuần cả 5 NCC.
- **Sales:** SL hứa 92% cả 3 khách; shelf life 68%; khách trả tiền sau 1 tuần.
- **Thí nghiệm giữ 2:** Mango cam kết 98% và Mango quality High. Bỏ thí nghiệm Convi shelf life 65%, vì tốn 0,23 điểm mà thông tin thu được không dùng ngay.

**Rủi ro lớn nhất:** ROI dương nhờ SL khách ~95,8% (model). Mắt xích "năng lực dây chuyền → plan adherence → SL" chưa kiểm ở vòng chính thức. SL thật thấp hơn model 4 điểm thì ROI còn ~7%; thấp hơn 5 điểm thì âm (mục 7).

**Việc đội cần làm:**
1. Chạy prompt Claude in Chrome ở mục 3 **trước khi nhập**. Mục đích: đo CI đúng bộ điều khoản, xem có phí hủy hợp đồng NCC không, xem dây chuyền có nút Select không.
2. Nhập theo bảng mục 1, theo checklist mục 2. Ghi CI game hiện ra vào web. ROI web phải ≈ 18,6%.
3. Muốn họp so sánh thì xem mục 5: 15 phương án khác, mỗi cái đánh đổi gì.

## 1. Bảng điền game 4 phòng

Số nhập trong game dùng **dấu chấm thập phân** (2.5, không phải 2,5). Không có dấu phân cách hàng nghìn (1450, không phải 1.450). Thứ tự dòng = thứ tự trên màn hình game. "(giữ)" = không đổi. CI là kỳ vọng của model, cộng dồn từ bảng Negotiate [game].

Hai SKU dễ nhầm:
- *Fressie Orange/Mango 1 liter*: giữ 15 ngày / 2 tuần.
- *Fressie Orange/Mango+C 1L*: đổi 6 ngày / 2.5 tuần.

**Operations**

| Màn hình | Ô | Nhập |
|---|---|---|
| inbound > Per supplier | Raw materials inspection — Tight (Pack 1L) | No (không tick) |
| inbound > Per supplier | Raw materials inspection — L'astique (PET) | No (không tick) |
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
| outbound > Finished goods warehouse | Number of pallet locations | 1200 → **1450** |
| outbound > Finished goods warehouse | Number of permanent employees (FTE) | 5 → **3** |

**Supply Chain**

| Màn hình | Safety stock (weeks) | Lot size (weeks) |
|---|---|---|
| component > Pack 1L | 3 → **2.4** | 4 → **1.5** |
| component > PET | 3 → **1.4** | 4 → **0.3** |
| component > Orange | 3 → **3.8** | 4 → **0.5** |
| component > Mango | 3 → **4.5** | 4 → **3** |
| component > Vitamin C | 3 → **4.2** | 4 → **2** |

| Màn hình (thứ tự như game) | Production interval (days) | Safety stock (weeks) |
|---|---|---|
| product > Fressie Orange 1 liter | 15 → **4** | 2 → **2.8** |
| product > Fressie Orange/Mango 1 liter | 15 (giữ) | 2 (giữ) |
| product > Fressie Orange/Mango+C 1L | 15 → **6** | 2 → **2.5** |
| product > Fressie Orange PET | 15 → **8** | 2 (giữ) |
| product > Fressie Orange/C-power PET | 15 → **10** | 2 → **2.5** |
| product > Fressie Orange/Mango PET | 15 → **10** | 2 → **2.3** |
| production > Frozen period of production (weeks) | 3 (giữ) | |

**Purchasing** (agreements > nguyên liệu > Negotiate)

| Nguyên liệu | Supplier | Quality | Transport | Trade unit | Delivery window | Payment term (weeks) | Agreed reliability (%) | CI kỳ vọng (R0 → mới) |
|---|---|---|---|---|---|---|---|---|
| Pack 1L | Tight (giữ) | High (giữ) | Truck (giữ) | Pallet → **FTL** | 2 days (giữ) | 4 → **8** | 92 → **87** | 0.9804 → **0.9692** |
| PET | L'astique (giữ) | High (giữ) | Truck (giữ) | Pallet → **FTL** | 1 day (giữ) | 4 → **8** | 94 (giữ) | 0.9520 → **0.9548** |
| Orange | Laranja Grande → **Squeeze** (đổi NCC) | High (giữ) | Boat (giữ) | IBC → **Tank** | 1 day → **2 days** | 4 → **8** | 98 → **90** | 1.0260 → **0.9601** |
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
- [ ] Phí hủy hợp đồng NCC (Laranja Grande, Dose): kỳ vọng = 0. Có phí thì so mức hòa vốn ở mục 9.
- [ ] Mỗi VP nhập phần của phòng mình trên web (bản chung). ROI web ≈ 18,6%, thận trọng ≈ 17,0%.

**Purchasing** (làm trước, vì đổi NCC làm đổi danh sách inspection của Ops)
- [ ] **Squeeze** và **C Plus Plus**: supplier market → chọn NCC → Negotiate → sửa đủ 6 ô như bảng → Calculate → CI ≈ kỳ vọng → Deal.
  - Squeeze: trade unit **Tank**, cam kết **90**.
- [ ] Nếu game bắt Terminate hợp đồng cũ (Laranja Grande, Dose): đọc cửa sổ xác nhận. Có số phí thì dừng, so mục 9.
- [ ] **L'astique (PET), Tight (Pack), Bio Mango (Mango):** KHÔNG đổi NCC. Negotiate ngay trên hợp đồng đang có → sửa → Calculate → Deal.
- [ ] Trang agreements còn **đúng 5 hợp đồng, mỗi nguyên liệu 1 NCC**: Tight, L'astique, Squeeze, Bio Mango, C Plus Plus. Thiếu NCC cho nguyên liệu nào thì nguyên liệu đó không được giao (Inbox trial).

**Sales**
- [ ] Super, Convi, SAVE: Negotiate → SL 92, shelf life 68, payment 1 → Calculate → CI ≈ kỳ vọng → Deal. Không đổi order deadline, trade unit.

**Supply Chain**
- [ ] 5 nguyên liệu, 6 sản phẩm theo bảng (dò đúng tên SKU). Frozen 3. Save → thấy **thanh xanh**.

**Operations**
- [ ] Inspection: tick **Bio Mango** và **C Plus Plus**; Tight, L'astique, Squeeze không tick.
- [ ] Kho NL **500**, FTE 2, intake 3. Kho TP 1450, FTE 3. PM A little, training, 4 ca, SMED, speed. Save → thanh xanh.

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
   2. PET — L'astique (đang dùng): High, Truck, FTL, 1 day, payment 8, reliability 94 (0.9548)
   3. Orange — Squeeze (supplier market): High, Boat, Tank, 2 days, payment 8, reliability 90 (0.9601)
   4. Mango — Bio Mango: High, Boat, IBC, 1 week, payment 8, reliability 98 (0.9891)
   5. Vitamin C — C Plus Plus (supplier market): Middle, Boat, IBC, 2 days, payment 8, reliability 90 (0.7410)
   Dự phòng (đo thêm nếu còn thời gian):
   6. Orange — Squeeze: High, Boat, IBC, 2 days, payment 8, reliability 88 (0.9561)
   7. PET — Transparant (supplier market): High, Truck, FTL, 1 day, payment 8, reliability 93 (0.9998)
   8. Orange — Laranja Grande: High, Boat, Tank, 2 days, payment 8, reliability 94 (1.0121)
   9. Vitamin C — Dose: Middle, Truck, IBC, 2 days, payment 8, reliability 93 (1.2034)
   Thêm: ở trang agreements, xem cạnh nút Terminate của Laranja Grande và Dose (tooltip, chữ nhỏ)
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
| ROI | -24,1% | **18,6%** | thận trọng 17,0%; SL trượt 1 / 2 điểm 17,8% / 16,7%; bi quan kết hợp 13,7% |
| Operating profit | −€1.034.494 | €674.789 | thận trọng €618.168 |
| Investment | €4.284.753 | €3.626.338 |  |
| Realized revenue | €2.664.022 | €3.868.441 | thận trọng €3.811.819 |
| Super: SL order lines (hứa) | 87,4% (90,0%) | 95,8% (92,0%) | thận trọng 93,8% |
| Super: CI hợp đồng | 0.9442 | 0.9318 | bảng Negotiate [game], cộng dồn |
| Super: phạt (−) / thưởng (+) | −€158.819 | +€27.945 | thận trọng +€15.611 |
| Convi: SL order lines (hứa) | 88,6% (90,0%) | 95,7% (92,0%) | thận trọng 93,6% |
| Convi: CI hợp đồng | 0.9010 | 0.9479 | bảng Negotiate [game], cộng dồn |
| Convi: phạt (−) / thưởng (+) | −€114.943 | +€34.953 | thận trọng +€19.154 |
| SAVE: SL order lines (hứa) | 85,9% (90,0%) | 95,8% (92,0%) | thận trọng 93,7% |
| SAVE: CI hợp đồng | 0.8878 | 0.9253 | bảng Negotiate [game], cộng dồn |
| SAVE: phạt (−) / thưởng (+) | −€681.982 | +€66.178 | thận trọng +€37.690 |
| Production plan adherence | 74,0% | 90,1% |  |
| Dây chuyền: run / changeover / breakdown / unused (giờ/tuần) | 112,1 / 7,3 / 16,8 / 7,9 | 97,6 / 10,3 / 6,1 / 31,7 | báo cáo game gộp giờ PM vào breakdown → ≈ 7,1 |
| Overtime / thuê ngoài (giờ/tuần) | 19,3 / 4,7 | 2,0 / 0,6 |  |
| Start-up productivity loss | €5.603 | €10.316 |  |
| Fressie Orange 1 liter: obsolete / SL pieces | 12,5% / 90,4% | 8,4% / 96,2% | tuổi tồn tối đa 3,6 / cho phép 6,4 tuần |
| Fressie Orange/Mango+C 1L: obsolete / SL pieces | 11,4% / 87,8% | 7,1% / 95,5% | tuổi tồn tối đa 3,7 / cho phép 6,4 tuần |
| Fressie Orange/Mango 1 liter: obsolete / SL pieces | 10,1% / 83,2% | 7,1% / 92,2% | tuổi tồn tối đa 5,0 / cho phép 6,4 tuần |
| Fressie Orange PET: obsolete / SL pieces | 9,7% / 90,4% | 4,1% / 94,9% | tuổi tồn tối đa 3,6 / cho phép 6,4 tuần |
| Fressie Orange/C-power PET: obsolete / SL pieces | 7,8% / 88,3% | 3,9% / 94,2% | tuổi tồn tối đa 4,5 / cho phép 6,4 tuần |
| Fressie Orange/Mango PET: obsolete / SL pieces | 9,9% / 89,2% | 6,0% / 95,8% | tuổi tồn tối đa 4,3 / cho phép 6,4 tuần |
| Obsolete products (%) (KPI) | 11,0% | 6,4% |  |
| Pack: availability / reliability thực tế | 100,0% / 91,8% | 100,0% / 81,8% | Tight, FTL, cam kết 87,0%; reliability ước lượng |
| PET: availability / reliability thực tế | 100,0% / 90,3% | 99,9% / 90,3% | L'astique, FTL, cam kết 94,0%; reliability [game] |
| Orange: availability / reliability thực tế | 99,1% / 98,6% | 99,9% / 86,8% | Squeeze, Tank, cam kết 90,0%; reliability ước lượng |
| Mango: availability / reliability thực tế | 95,3% / 93,5% | 100,0% / 93,5% | Bio Mango, IBC, cam kết 98,0%; reliability ước lượng |
| Vitamin C: availability / reliability thực tế | 99,7% / 98,0% | 99,6% / 84,8% | C Plus Plus, IBC, cam kết 90,0%; reliability ước lượng |
| Pack: phí vận chuyển / số chuyến | €8.059 / 5,5 | €7.015 / 8,6 | Tight; gồm 10,5% phí hành chính |
| PET: phí vận chuyển / số chuyến | €183.507 / 5,5 | €149.972 / 26,0 | L'astique; gồm 10,5% phí hành chính |
| Orange: phí vận chuyển / số chuyến | €112.584 / 5,6 | €66.027 / 21,3 | Squeeze; gồm 10,5% phí hành chính |
| Mango: phí vận chuyển / số chuyến | €9.428 / 5,6 | €9.517 / 7,1 | Bio Mango; gồm 10,5% phí hành chính |
| Vitamin C: phí vận chuyển / số chuyến | €3.941 / 5,5 | €3.069 / 8,9 | C Plus Plus; gồm 10,5% phí hành chính |
| Kho NL: tồn TB / overflow / phí | 1351 / 0,9% / €4.826 | 413 / 1,8% / €3.030 | 500 chỗ; đỉnh (model) 1057 |
| Kho NL: giờ công / tuần; thời vụ | 72; €18.051 | 61; €8.843 | 2 FTE |
| Tank yard thuê ngoài (bồn TB / phí) | 0,0 / €0 | 7,1 / €27.867 | Squeeze giao bằng Tank |
| Kho TP: tồn TB / overflow / phí | 1119 / 12,2% / €53.212 | 1210 / 0,6% / €2.668 | 1450 chỗ |
| Kho TP: giờ công / tuần; thời vụ | 144; €37.026 | 118; €32.317 | 3 FTE; giả định dao động R0 (Antigravity) → cao hơn ~€27k |

**Dòng P&L / Investment đổi nhiều (model; R0 = sheet):**

| Dòng | R0 [game] | Kỳ vọng |
|---|---|---|
| Contracted sales – Super | €751.932 | €742.057 |
| Contracted sales – Convi | €849.623 | €893.849 |
| Contracted sales – SAVE | €2.018.211 | €2.103.459 |
| Penalty service level – Super | −€158.819 | €27.945 |
| Penalty service level – Convi | −€114.943 | €34.953 |
| Penalty service level – SAVE | −€681.982 | €66.178 |
| Tight (Pack) | €140.517 | €132.555 |
| L'astique (PET) | €386.096 | €342.747 |
| Laranja Grande (Orange) | €731.238 | €0 |
| Bio Mango (Mango) | €131.319 | €132.480 |
| Dose (Vitamin C) | €95.160 | €0 |
| Permanent employees (bottling) | €300.000 | €400.000 |
| Flexible manpower (bottling) | €137.000 | €14.017 |
| Outsourcing (bottling) | €66.950 | €8.034 |
| Mixer variable costs | €185.023 | €188.536 |
| Energy | €218.537 | €218.537 |
| Other | €176.343 | €176.343 |
| Interest on components | €22.166 | €13.950 |
| Pallet locations raw materials warehouse | €170.000 | €50.000 |
| Outsourcing tank yard | €0 | €27.867 |
| Pallet locations finished goods warehouse | €120.000 | €145.000 |
| Overflow finished goods warehouse | €53.212 | €2.668 |
| Costs of scrap | €60.384 | €42.168 |
| Inbound permanent employees | €60.000 | €40.000 |
| Inbound flexible manpower | €18.051 | €8.843 |
| Outbound permanent employees | €100.000 | €60.000 |
| Distribution costs | €223.076 | €223.076 |
| SMED action (dòng mới) | €0 | €10.000 |
| Increase speed (dòng mới) | €0 | €15.000 |
| Solve breakdowns training (dòng mới) | €0 | €8.000 |
| Interest | €31.896 | −€9.512 |
| Fixed | €2.500.000 | €2.500.000 |
| Stock | €546.970 | €440.661 |
| Machines | €812.500 | €812.500 |
| Payment terms | €425.283 | −€126.823 |
| Squeeze (Orange) — thay Laranja Grande | €0 | €619.222 |
| C Plus Plus (Vitamin C) — thay Dose | €0 | €56.173 |

## 5. Các phương án khác để đội họp so sánh

Mọi số là ROI model (%), đo trên **cùng model đã sửa 07/12**. "Tệ nhất" = thấp nhất trong ROI thận trọng và 20 lần lật từng giả định chưa kiểm (mục 6). Mỗi phương án chỉ khác phương án chốt ở đúng điểm ghi trong cột 2.

| # | Phương án | Khác phương án chốt ở đâu | Chính | Thận trọng | SL trượt 2 | Tệ nhất | Bi quan kết hợp |
|---|---|---|---|---|---|---|---|
| ★ | **CHỐT 07/12** | — | **18,61** | **17,05** | **16,74** | **14,57** | **13,69** |
| 1 | Bỏ 2 thí nghiệm Mango | Mango cam kết 96, quality Poor (như R0) | 18,76 | 17,19 | 16,89 | 14,71 | 13,84 |
| 2 | Thêm thí nghiệm Convi | Convi shelf life 65 | 18,38 | 16,81 | 16,51 | 14,33 | 13,46 |
| 3 | Squeeze cam kết 88 | Agreed reliability Squeeze 88 thay 90 | 18,73 | 17,14 | 16,84 | 14,40 | 13,74 |
| 4 | Hứa SL 91% cả 3 khách | SL hứa 91 | 17,04 | 15,48 | 15,17 | 12,55 | 12,67 |
| 5 | Chỉ SAVE hứa 91% | SAVE 91, Super / Convi 92 | 17,76 | 16,20 | 15,89 | 13,85 | 13,57 |
| 6 | Giữ Laranja Grande (Orange) | Không đổi NCC Orange (Tank, 2 days, pay 8, 94%; SS 4.2) | 16,30 | 14,75 | 14,46 | 12,09 | 11,44 |
| 7 | Giữ Dose (Vitamin C) | Không đổi NCC Vitamin C (IBC, Truck, 2 days, pay 8, 93%; SS 2.2, lot 2.2) | 17,77 | 16,20 | 15,90 | 13,71 | 12,84 |
| 8 | PET đổi sang Transparant | Transparant FTL, 1 day, pay 8, 93% (phương án 03/12) | 18,48 | 16,95 | 16,63 | 14,60 | 13,61 |
| 9 | Squeeze giao IBC | IBC, cam kết 88, lot 0.3, SS 3.9; kho NL 750 | 18,24 | 16,68 | 16,38 | 14,22 | 13,33 |
| 10 | Kho TP 4 FTE | FTE kho TP 4 thay 3 | 18,46 | 16,90 | 16,59 | 14,41 | 13,54 |
| 11 | 3 ca | 3 ca thay 4 | 19,71 | 18,01 | 16,50 | 14,09 | 11,07 |
| 12 | 5 ca | 5 ca thay 4 | 16,21 | 14,69 | 14,55 | 12,48 | 12,09 |
| 13 | Không inspection | Bỏ inspection Bio Mango, C Plus Plus | 18,63 | 17,07 | 16,76 | 14,59 | 13,71 |
| 14 | Kho rộng hơn | Kho NL 600, kho TP 1550 | 18,24 | 16,68 | 16,37 | 14,20 | 13,32 |
| 15 | Phương án 03/12 | Bảng điền cũ (Transparant, Squeeze IBC, kho NL 750, đủ 3 thí nghiệm) | 17,98 | 16,42 | 16,09 | 13,87 | 12,92 |

**Đánh đổi từng phương án (so với phương án chốt):**

1. **Bỏ 2 thí nghiệm Mango (+0,15 mọi kịch bản).** Được thêm khoảng €5.000 lợi nhuận. Mất 2 thông tin cho Round 2:
   - Nâng cam kết reliability có làm NCC giao đúng hạn hơn không. Info Center nói không; model đang giả định là không.
   - Nước trái cây chất lượng High có giảm hàng lỗi không. Mango đang lỗi 8,9% [game R0].
   Model không tính phần hàng lỗi giảm. Nếu High kéo tỷ lệ lỗi Mango về mức của Orange (1,2%), thí nghiệm này tự hoàn vốn (ước lượng thô ~€9k). **Khuyến nghị giữ.**
2. **Thêm thí nghiệm Convi shelf life 65 (−0,23).** Kiểm game có giao hàng "già" hơn cho khách đòi shelf life thấp không (Convi chỉ mua PET). Thông tin hữu ích cho cách đặt shelf life các round sau, nhưng là chi phí thật ngay R1.
3. **Squeeze cam kết 88 thay 90.** ROI chính +0,12 (giá rẻ hơn, CI 0.9521 thay 0.9601), nhưng ROI tệ nhất −0,17. Hạ cam kết 5 điểm làm NCC giao thực tế tệ hơn khoảng 10 điểm. Khi SL đã sát mức hứa, Orange (dùng cho cả 6 SKU) thiếu một chút cũng bị phạt.
4. **Hứa SL 91% (−1,57).** Bảo hiểm cho trường hợp SL thật thấp hơn model nhiều: hụt 4 điểm thì ROI 9,7% (chốt: 7,4%), hụt 5 điểm thì −0,5% (chốt: −2,9%). Nếu hụt ≤ 3 điểm (mức lệch từng thấy ở trial) thì luôn thua 92%.
5. **Chỉ SAVE hứa 91% (−0,85).** Bảo hiểm riêng khách lớn nhất (58% doanh thu, phạt R0 €682k). Rẻ hơn phương án 4, nhưng vẫn mất gần 1 điểm nếu model đúng.
6. **Giữ Laranja Grande (−2,31).** Hết rủi ro NCC mới cho nguyên liệu dùng ở cả 6 SKU (Laranja giao đúng hạn 98,6% [game R0]) và không phải hủy hợp đồng. Chỉ nên chọn nếu game hiện **phí hủy > €83.800**.
7. **Giữ Dose (−0,84).** Tương tự, chỉ khi **phí hủy > €30.400**. Dose giao đúng hạn 98% [game R0] nhưng giá CI 1.2034 rất cao.
8. **PET Transparant thay L'astique.** ROI chính −0,13, thận trọng −0,10, tệ nhất +0,03: gần như hòa.
   - Transparant: certified, free capacity 10%, lead time 5 ngày; nhưng phải hủy hợp đồng L'astique và đoán độ tin cậy NCC mới.
   - L'astique: đã biết giao đúng hạn 90,3% [game R0]; nhưng free capacity chỉ 2%, không certified.
   - Chốt L'astique vì ít ẩn số hơn.
9. **Squeeze giao IBC (−0,37).** Không phụ thuộc kho bồn thuê ngoài PulpStore (Tank tốn €27.900 thuê bồn mỗi round, model đã tính), ít ô phải đổi hơn. Nhưng IBC chiếm thêm ~190 pallet kho NL, nên phải thuê 750 chỗ thay vì 500.
10. **Kho TP 4 FTE (−0,15).** Ít phụ thuộc lao động thời vụ hơn. Tính theo cả giả định của Antigravity (dao động giờ kho TP không giảm), 3 FTE vẫn rẻ hơn 4 FTE.
11. **3 ca (+1,10 chính, nhưng bi quan kết hợp −2,62).** Đặt cược model đúng về năng lực dây chuyền. Nếu SL phản ứng yếu hơn model nghĩ, 3 ca thiếu đệm, rơi nhanh hơn 4 ca (tệ nhất 14,09 so với 14,57).
12. **5 ca (−2,40).** Chỉ hợp lý nếu dây chuyền thực tế tệ hơn model rất nhiều (changeover / hỏng máy gấp đôi). Lương ca 5 +€100k.
13. **Không inspection (+0,02).** Tiết kiệm €850. Lợi ích của inspection (loại hàng lỗi trước khi vào sản xuất, Info Center) model chưa tính. Rẻ nên giữ.
14. **Kho rộng hơn (−0,37).** Đệm nếu ngày cao điểm nhiều pallet hơn model nghĩ. Model đã giữ số chỗ ≥ 1,2 × tồn trung bình.
15. **Phương án 03/12 (−0,63 chính, −0,70 tệ nhất).** Không còn lý do chọn: sau khi model tính đủ 10,5% phí vận chuyển, đổi sang Transparant không còn lời, và Squeeze giao bằng Tank rẻ hơn IBC.

**Không có trong bảng:**
- Đổi dây chuyền: khóa, xem phụ lục A6.
- Đổi máy trộn, SL type, promotion: khóa.
- Order deadline, frozen period, shortage rule: model chưa tính đủ, giữ R0.

## 6. Độ ổn định: 20 giả định chưa kiểm (ROI chính của phương án chốt, %)

| Lật giả định (model đang dùng → thử) | ROI |
|---|---|
| (không lật) | 18,61 |
| Thưởng phẳng 0,675% (thay ½ độ tăng CI) | 15,74 |
| Thưởng ⅓ độ tăng CI (mentor) | 17,42 |
| Phạt cách cũ (mũ 1,25, thưởng phẳng) | 15,74 |
| Phạt ×2 không neo R0 | 18,61 |
| **Độ dốc SL theo năng lực 0,1 (thay 0,5)** | **14,57** |
| Overtime không tính vào gián đoạn adherence | 17,78 |
| Overtime tính ½ | 18,42 |
| Dao động giờ kho TP giữ như R0 (giả định Antigravity) | 17,88 |
| Changeover mỗi lần +20% | 18,52 |
| SMED −23% (thay −30%) | 18,52 |
| Hạ cam kết → thực tế giảm ×3 (thay ×2) | 18,59 |
| PM / training giảm hỏng ½ mức luật | 18,17 |
| Hệ số phân tán tuổi tồn 2 (đang 4): obsolete ít hơn | 21,44 |
| Hệ số phân tán tuổi tồn 8 (đang 4): obsolete nhiều hơn | 16,04 |
| SL khách theo SL SKU mũ 1,0 (thay 1,4) | 17,53 |
| Độ dốc SL theo availability NL × 0,33 (thay 0,65) | 18,38 |
| Delivery window không ảnh hưởng availability | 18,62 |
| Delivery window ảnh hưởng ×2 | 18,56 |
| "Payment terms" (Investment) và Interest không được âm | 17,73 |
| NCC mới: reliability thực tế thấp hơn đoán 10 điểm | 18,52 |
| **Bi quan kết hợp** | **13,69** |

Không giả định đơn lẻ nào kéo ROI xuống dưới 14,5%. Nặng nhất: độ dốc SL theo năng lực, thưởng ½, obsolete theo tuổi tồn.

Kiểm thêm NCC mới:
- Squeeze chỉ giao đúng hạn 60%: Orange vẫn đủ hàng ~99%, ROI chính giảm ~0,2 điểm, thận trọng ~0,6 điểm, nhờ safety stock 3.8 tuần và giao dày.
- Model đã hiệu chỉnh trên trial R2: biết Tampa giao đúng hạn 76% thì model ra Mango đủ hàng 94,9%, game ra 94,2%.

## 7. Biên SL: SL hứa × SL thật thấp hơn model (ROI chính, %)

"Trượt k" = SL từng SKU thấp hơn model k điểm, chi phí giữ nguyên. SL khách kỳ vọng 95,7–95,9% (thận trọng 93,6–93,8%).

| SL hứa | Trượt 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| 90 | 15,18 | 14,42 | 13,31 | 11,64 | 9,33 | 2,21 | −10,68 |
| 91 | 17,04 | 16,27 | 15,17 | 13,50 | 9,67 | −0,53 | −13,40 |
| **92 (chốt)** | **18,61** | **17,84** | **16,74** | **14,78** | **7,40** | **−2,86** | **−15,72** |
| 93 | 19,89 | 19,12 | 18,02 | 13,33 | 5,47 | −4,77 | −17,62 |

92% tốt nhất khi SL thật hụt ≤ 3 điểm (mức lệch đã từng thấy ở trial). Muốn bảo hiểm cho trường hợp hụt ≥ 4 điểm thì xem phương án 4 và 5 ở mục 5.

## 8. Thí nghiệm kèm theo

| # | Thí nghiệm | Kiểm giả định gì | Tốn (ROI chính) | Đọc kết quả ở đâu |
|---|---|---|---|---|
| E3b | Mango agreed reliability 96 → 98% | Nâng cam kết không tăng thực tế (Info Center; model = 0) | ~0,01 | Reliability Bio Mango (R0 [game] 93,5%). Vẫn ~93,5% → giữ giả định |
| E6 | Mango quality Poor → High | Quality nước trái cây có giảm hàng lỗi không (model: không) | ~0,14 (có thể tự hoàn vốn) | Rejection Mango (R0 [game] 8,9%) |
| — | ~~E5 Convi shelf life 65%~~ | Bỏ (07/12): tốn 0,23, thông tin không dùng ngay | — | — |

**Phép thử miễn phí có sẵn trong phương án:**
- Hạ cam kết ×2: Pack Tight 92 → 87%.
- Độ tin cậy 2 NCC mới (Squeeze, C Plus Plus).
- Interval khác nhau giữa các SKU → obsolete theo tuổi tồn.
- Chuỗi năng lực (adherence kỳ vọng 90,1%).
- Thưởng ½ (cả 3 khách kỳ vọng vượt mức hứa).
- Phí vận chuyển + 10,5% (vừa thêm vào model).
- Giao bằng Tank + tank yard thuê ngoài.
- Thời vụ kho TP 3 FTE (giả định Antigravity).

## 9. Đổi NCC: phí hủy hợp đồng

Chỉ còn **2** hợp đồng phải hủy: Laranja Grande (Orange) và Dose (Vitamin C). PET giữ L'astique.

**Bằng chứng phí = 0 (chưa chắc 100%):**
- Info Center official: phí hủy chỉ có với hợp đồng ký **nhiều round**.
- Form Negotiate official không có ô contract duration.
- Inbox trial: không có contract duration thì hủy không tốn phí.
- Trial R2: đội đổi 2 NCC, Finance không có dòng Contract costs.
- Ngược lại: buổi Q&A nói có phí nặng nếu ký dài hạn; form supplier market có trường ẩn TerminationCosts. → Kiểm trên màn hình (prompt mục 3).

| Giữ NCC cũ cho | Điều khoản dự phòng | ROI chính / thận trọng | Phí hòa vốn |
|---|---|---|---|
| Orange: Laranja Grande | Tank, 2 days, pay 8, 94%, High, Boat; SS 4.2, lot 0.5 | 16,30 / 14,75 | €83.800 |
| Vitamin C: Dose | IBC, Truck, 2 days, pay 8, 93%, Middle; SS 2.2, lot 2.2 | 17,77 / 16,20 | €30.400 |

Phí hủy 1 hợp đồng lớn hơn mức hòa vốn của nó → giữ NCC cũ đó với điều khoản dự phòng, nhớ Calculate lại CI.

## 10. Rủi ro chính và nhìn vào đâu trong kết quả R1

| Giả định (model đang dùng) | Nếu sai: ROI phương án chốt | Nhìn vào đâu |
|---|---|---|
| Năng lực → plan adherence → SL (độ dốc 0,5) | 0,1: 14,6% | Adherence (kỳ vọng 90,1%), SL SKU |
| SL model nói chung | Trượt 1 / 2 / 3 / 4 / 5: 17,8 / 16,7 / 14,8 / 7,4 / −2,9% | SL order lines 3 khách (kỳ vọng 95,7–95,9%) |
| Thưởng ½ độ tăng CI | Phẳng 0,675%: 15,7%; ⅓: 17,4% | Bonus từng khách (+€27.945 / +€34.953 / +€66.178) |
| Obsolete theo tuổi tồn | Hệ số 8: 16,0%; hệ số 2: 21,4% | Obsolete từng SKU, KPI 6,4% |
| Dao động giờ kho TP | Giữ như R0: 17,9% | Outbound flexible manpower (kỳ vọng €32.317) |
| Phí vận chuyển + 10,5% | Đã tính | Transport costs từng NCC (mục 4) |
| "Payment terms" được âm | Sàn 0: 17,7% | Dòng Payment terms (kỳ vọng −€126.823), Interest (−€9.512) |
| Phí hủy hợp đồng = 0 | Phí F → ROI giảm F ÷ €3,63M (€36.000 ≈ 1 điểm) | Dòng Contract costs |
| Chưa mô hình | — | Frozen period; order deadline → changeover; free capacity NCC (Squeeze 5%); obsolete làm thiếu hàng thêm |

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
| **Phí hủy hợp đồng NCC = 0** | Phí F → ROI giảm F ÷ €3,64M (€36.000 ≈ 1 điểm) | Dòng Contract costs (mục 10) |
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

