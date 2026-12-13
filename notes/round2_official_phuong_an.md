# Round 2 CHÍNH THỨC — phương án CHỐT (13/12/2026, sau phản biện chéo vòng 2)

> **Luật số 1.** Số **[game]** chép từ `data/official/TFC_Official_R2.xlsx` (bộ đang nhập R2 = quyết định R1) và `TFC_Official_R1_KQ.xlsx` (kết quả R1). **Mọi số khác là [model] (ước lượng)**, chưa kiểm bằng kết quả R2.
> - Bộ quyết định máy đọc: `notes/round2_official_patch.json` (#0 CHỐT, #1 DỰ PHÒNG).
> - Chạy lại: `OFFICIAL_R2=1 npx tsx scripts/chot-r2.ts notes/round2_official_patch.json#0` (số chi tiết) và `scripts/plans-r2.ts notes/round2_official_patch.json` (đóng góp nhóm + bảng điền).
> - Lý do từng ô và so với Antigravity / Codex: `review/claude/r2_phan_bien.md`. Vòng 1 (3 phương án): `review/claude/r2_phuong_an.md`.
> - Web (`?data=official`, chế độ một mình): CHỐT hiện **30,98% (thận trọng 29,01%)**, DỰ PHÒNG 30,86% (28,65%), bộ đang nhập 22,40% (20,71%).
> - **Cập nhật 13/12 (khuya), sau phản biện ChatGPT:** Squeeze hạ cam kết 88 → **85** (không phải 83). Lý do và 30 bộ thử: mục 10. Mọi ô khác giữ.
> - **Cập nhật 13/12 (tối):** model sửa 2 dòng có bằng chứng nhiều round: Water theo số lô sản xuất, Energy theo giờ chạy dây chuyền (mục 9, ASSUMPTIONS 54). Số ROI dưới đây đã chấm lại. Tối ưu lại từ CHỐT (3 seed): **bộ CHỐT giữ nguyên**, không ô nào cần đổi.

## 0. Tóm tắt (đọc 1 phút)

**Mục tiêu theo lệnh CEO:** ROI cao nhất, bỏ qua xếp hạng từng phòng; ROI phải sát game nhất. Vì vậy bộ CHỐT là bộ có **ROBUST cao nhất mà không dựa vào lợi ảo**, chứ không phải bộ có ROI chính cao nhất.
- ROBUST = trung bình 3 cách tính: ROI thận trọng, SL trượt 1 điểm, SL trượt 2 điểm.
- Các bộ có ROI chính cao hơn (đến 32,6%) đều dựa vào chỗ model chưa kiểm: TopSpeed 1, đổi order deadline, 3 ca, tắt kiểm NL (mục 7).

| ROI [model] | **CHỐT** | DỰ PHÒNG | Bộ đang nhập (= R1) |
|---|---|---|---|
| ROI web (số web hiện) | **30,98%** | 30,86% | 22,40% |
| ROI hiệu chỉnh theo game R1 (sát game nhất) | **31,26%** | 31,11% | 22,54% (game R1 thật: **22,53%** [game]) |
| Thận trọng | 29,01% | 28,65% | 20,71% |
| SL thật thấp hơn model 1 / 2 điểm | 30,15% / 29,38% | 30,03% / 29,20% | 21,61% / 20,87% |
| **ROBUST** | **29,51%** | 29,29% | 21,06% |
| ROBUST hiệu chỉnh R1 | 29,79% | 29,55% | 21,20% |

- "Hiệu chỉnh theo game R1": neo 2 dòng chi phí model còn lệch game R1 với cùng quyết định (tràn kho TP, scrap; mục 9). Water và Energy đã vào model từ 13/12 tối. Bộ đang nhập ra 22,54% so với game R1 thật 22,53%.
- So sánh: đội hạng 1 R1 đạt 28,4% [game]; đội ta R1 22,53% [game].
- **Khoảng rủi ro** (mục 4): ROI nhiều khả năng **29,4–33,5%**. Xấu nhất có lý (promotion làm nhu cầu biến động hơn ×1,25): ROBUST ~26%.

**5 thay đổi lớn nhất** (bỏ riêng nhóm đó thì mất bao nhiêu điểm, ROBUST / ROI):

| # | Thay đổi | ROBUST | ROI |
|---|---|---|---|
| 1 | SL hứa 92 → **96 / 97 / 96** (Super / Convi / SAVE) | +3,76 | +3,87 |
| 2 | Promotion Super **None**, Convi **Heavy**, SAVE **Heavy** + forecast **+5%** cả 6 SKU | +2,77 | +2,88 |
| 3 | Dây chuyền **Swiss Fill 1 → Swiss Fill 2** (giữ 4 ca, SMED, speed) | +1,49 | +1,01 |
| 4 | Production interval: Orange 1L 4 → **3**, O/Mango 1L 15 → **14**, Orange PET 8 → **6** ngày | +1,41 | +1,37 |
| 5 | Safety stock + lot size NL (Pack, PET, Orange, Mango, Vitamin C) | +1,01 | +1,17 |

Các thay đổi nhỏ hơn:
- Squeeze cam kết 88 → 83: +0,54 / +0,58 (đo với hệ số giao kém chung ×2). Đã đổi thành 88 → **85**: xem mục 10.
- SS thành phẩm: +0,51 / +0,36.
- Shelf life 68 → 72: +0,39 / +0,40.
- Trade unit khách → Pallet: +0,29 / +0,29.
- Kho NL 500 → 400: +0,12 / +0,12.
- Transparant 93 → 88: +0,12 / +0,15. Tight 87 → 82: +0,11 / +0,12. C Plus Plus 90 → 85: +0,06 / +0,07.
- Kho TP 1465 → 1425: +0,06 / +0,06.

Tổng: ROI 22,39 → 31,24 (+8,85 điểm) — đo trước bản sửa Water / Energy 13/12 tối; sau sửa: 22,40 → 31,20 (+8,80).

**Không lấy** (mục 7):
- TopSpeed 1.
- Đổi order deadline.
- 3 ca hoặc 5 ca.
- Tắt kiểm NL Mango / Vitamin C.
- Interval > 15 ngày.
- NCC mới (AA Packs).
- Dual sourcing.
- Bỏ SKU.
- Promotion Super Heavy.
- Shelf life 73%.

**Việc đội phải làm:**
1. Nhập theo bảng mục 1, đúng thứ tự checklist mục 2: Purchasing → Sales → Supply Chain → Operations.
2. Mỗi Negotiate: bấm **Calculate**, CI phải ra **đúng** cột "CI phải thấy". CI này đã đo sẵn trong game R2, mục 3. Đúng thì mới Deal.
3. Ops: Select Swiss Fill 2 → 4 ca, SMED, speed → gán cả 6 SKU sang Swiss Fill 2 → **Discard Swiss Fill 1**.
   - Sau đó chạy tool Production interval. Kỳ vọng tổng **95,8 giờ/tuần** (forecast +5% đã lưu) hoặc **91,8** (forecast còn 0%).
4. Nhập cùng bộ vào web (bản chung). ROI web phải ≈ **30,98%**, thận trọng ≈ 29,01%. Chụp snapshot "R2 – CHỐT".
5. Giữ 12 KPI đang chọn (mục 5.1). Cả 12 đo đúng chỗ bộ CHỐT còn chưa chắc.

## 1. Bảng điền game 4 phòng (CHỐT)

Số nhập trong game dùng **dấu chấm thập phân** (3.1, không phải 3,1). Không có dấu phân cách hàng nghìn (1425, không phải 1.425).
- Thứ tự dòng = thứ tự trên màn hình game.
- "(giữ)" = không đổi so với bộ đang nhập R2 (= quyết định R1). Ô in đậm = đổi.
- Cột "Đang nhập" chép từ tab `R2_*_decisions` [game].

Hai SKU dễ nhầm:
- **Fressie Orange/Mango 1 liter** (model: "Mango 1L"): interval 15 → **14**, SS 2.2 → **1.8**.
- **Fressie Orange/Mango+C 1L** (model: "C-power 1L"): interval **6 (giữ)**, SS 2.5 → **2.1**.

### Operations

| Màn hình | Ô | Đang nhập → Nhập |
|---|---|---|
| inbound > Per supplier | Raw materials inspection — Bio Mango (Mango) | Yes (giữ) |
| inbound > Per supplier | Raw materials inspection — Tight (Pack 1L) | No (giữ) |
| inbound > Per supplier | Raw materials inspection — C Plus Plus (Vitamin C) | Yes (giữ) |
| inbound > Per supplier | Raw materials inspection — Squeeze (Orange) | No (giữ) |
| inbound > Per supplier | Raw materials inspection — Transparant (PET) | No (giữ) |
| inbound > Raw materials warehouse | Number of pallet locations | 500 → **400** |
| inbound > Raw materials warehouse | Number of permanent employees (FTE) | 2 (giữ) |
| inbound > Raw materials warehouse | Intake time (days) | 3 (giữ) |
| mixing > Mixers available | Mixer | Fruitmix MQ (giữ; không Select thêm mixer) |
| mixing | Allocate products to mixers (6 SKU) | Fruitmix MQ (giữ) |
| bottling > General settings | Preventive maintenance | A little (giữ) |
| bottling > General settings | Solve breakdowns training | Yes (giữ) |
| bottling > Line settings | Bottling line | **Select Swiss Fill 2** (thêm dây chuyền) |
| bottling > Swiss Fill 2 | Number of shifts | **4** (máy mới thêm có thể mặc định 2 ca, như TopSpeed 1 khi đội thử) |
| bottling > Swiss Fill 2 | SMED action | **Yes (tick)** (mặc định có thể tắt) |
| bottling > Swiss Fill 2 | Increase speed | **Yes (tick)** (mặc định có thể tắt) |
| bottling | Allocate products to bottling lines (cả 6 SKU) | Swiss Fill 1 → **Swiss Fill 2** |
| bottling > Line settings | Swiss Fill 1 | **Discard** (chỉ bấm được sau khi đã gán hết 6 SKU sang Swiss Fill 2) |
| outbound > DC Netherlands | Number of pallet locations | 1465 → **1425** |
| outbound > DC Netherlands | Number of permanent employees (FTE) | 3 (giữ) |

Vì sao Swiss Fill 2:
- Cùng phí năm €100.000, cùng 5 operator / ca, cùng investment €500.000 với Swiss Fill 1 [game]. "There are no additional costs for switching bottling lines" [Info Center].
- Nhanh hơn: tool game ra 89,8 so với 99,5 giờ / tuần với cùng interval [game].
- **Bắt buộc Discard Swiss Fill 1.** Để lại Swiss Fill 1 (kể cả không gán SKU) thì nhiều khả năng vẫn trả lương ca + phí năm [ước lượng]. Model tính 1 dây chuyền duy nhất là Swiss Fill 2.

### Supply Chain

| Màn hình | Safety stock (weeks) | Lot size (weeks) |
|---|---|---|
| component > Pack 1L | 2.1 → **3.1** | 1.2 (giữ) |
| component > PET | 1.4 (giữ) | 0.3 → **0.1** |
| component > Orange | 4 → **4.8** | 0.5 (giữ) |
| component > Mango | 4.6 → **4** | 2.6 (giữ) |
| component > Vitamin C | 4.4 → **5** | 2.1 → **2** |
| production > Frozen period of production (weeks) | 3 (giữ) | |

| Màn hình (thứ tự như game) | Production interval (days) | Safety stock (weeks), DC Netherlands |
|---|---|---|
| product > Fressie Orange 1 liter | 4 → **3** | 2.8 → **3.1** |
| product > Fressie Orange/Mango 1 liter | 15 → **14** | 2.2 → **1.8** |
| product > Fressie Orange/Mango+C 1L | 6 (giữ) | 2.5 → **2.1** |
| product > Fressie Orange PET | 8 → **6** | 2 → **2.1** |
| product > Fressie Orange/C-power PET | 15 (giữ) | 2.7 → **2** |
| product > Fressie Orange/Mango PET | 10 (giữ) | 2.4 → **2** |

- SS và lot size tính theo **tuần forecast** (luật R2), nên forecast +5% làm số đơn vị tăng theo. Model đã tính.
- PET lot 0.1: 1 xe FTL ≈ 0,15 tuần, nên mỗi lần đặt vẫn là 1 xe đầy. Số chuyến PET 27,1 → 32,3 / round [model].
- Mọi interval ≤ 15 ngày = frozen period 3 tuần.

### Purchasing (agreements > nguyên liệu > Negotiate trên hợp đồng ĐANG CÓ)

Chỉ đổi **Agreed delivery reliability**. Mọi ô khác giữ, không đổi NCC, không Deal dual source.

| Nguyên liệu | Supplier | Quality | Transport | Trade unit | Delivery window | Payment term (weeks) | Agreed reliability (%) | CI phải thấy khi Calculate |
|---|---|---|---|---|---|---|---|---|
| Pack 1L | Tight (giữ) | High | Truck | FTL | 2 days | 8 | 87 → **82** | 0.9692 → **0.9342** |
| PET | Transparant (giữ) | High | Truck | FTL | 1 day | 8 | 93 → **88** | 0.9998 → **0.9648** |
| Orange | Squeeze (giữ) | High | Boat | Tank | 2 days | 8 | 88 → **85** | 0.9521 → **0.9311** |
| Mango | Bio Mango (giữ) | High | Boat | IBC | 1 week | 8 | 98 (giữ) | 0.9891 (không Negotiate) |
| Vitamin C | C Plus Plus (giữ) | Middle | Boat | IBC | 2 days | 8 | 90 → **85** | 0.7410 → **0.7060** |

### Sales (agreements > khách > Negotiate)

| Khách | Service level (%) (Order lines, khóa) | Shelf life (%) | Order deadline | Trade unit | Payment term (weeks) | Promotional pressure | Promotion horizon (khóa) | CI phải thấy khi Calculate |
|---|---|---|---|---|---|---|---|---|
| Super | 92 → **96** | 68 → **72** | 17.00 (giữ) | Box → **Pallet** | 1 (giữ) | Light → **None** | Middle | 0.9319 → **1.0492** |
| Convi | 92 → **97** | 68 → **72** | 12.00 (giữ) | Pallet layer → **Pallet** | 1 (giữ) | Light → **Heavy** | Middle | 0.9479 → **1.0432** |
| SAVE | 92 → **96** | 68 → **72** | 20.00 (giữ) | Pallet (giữ) | 1 (giữ) | Light → **Heavy** | Long | 0.9253 → **0.9933** |

| Màn hình | Ô | Nhập |
|---|---|---|
| ord.mgmt | Shortage rule | Proportional (giữ) |
| forecasting | Increase or decrease (%), cả 6 SKU | 0 → **+5** (1 lần bấm mỗi SKU, game lưu ngay) |
| cat.mgmt | 15 ô đang tick | giữ cả 15 (không bỏ SKU nào) |

Forecast phải thấy sau khi bấm (= Weekly demand [game] × 1,05):

| SKU | Weekly demand | Forecast |
|---|---|---|
| Fressie Orange 1 liter | 125900 | 132195 |
| Fressie Orange/Mango 1 liter | 11000 | 11550 |
| Fressie Orange/Mango+C 1L | 41900 | 43995 |
| Fressie Orange PET | 166100 | 174405 |
| Fressie Orange/C-power PET | 18000 | 18900 |
| Fressie Orange/Mango PET | 51300 | 53865 |

- Luật R2: promotion **không** tự tăng forecast. Heavy bán thêm 4,0–5,5%, khách "value for money" (Convi, SAVE) ×2 [game].
- Không tăng forecast thì thiếu hàng.

## 2. Checklist nhập liệu

**Trước khi nhập**
- [ ] Mở game, kiểm mọi ô đang nhập = cột "Đang nhập" ở mục 1 (bộ R1). Khác thì dừng, báo lại: bộ CHỐT tính từ gốc này.
- [ ] (Tùy chọn) chạy prompt chỉ đọc ở mục 3 để xác nhận CI và chữ trên nút Select / Discard.

**Purchasing**
- [ ] Tight, Transparant, Squeeze, C Plus Plus: Negotiate trên hợp đồng đang có → chỉ sửa reliability (82 / 88 / 85 / 85) → Calculate → CI đúng cột "CI phải thấy" → Deal.
  - CI lệch > 0.0005: **chưa Deal**. Xem luật DỰ PHÒNG ở mục 6.
- [ ] Bio Mango: không đụng.
- [ ] Không bấm Deal dual source, Terminate.
- [ ] Trang agreements còn đúng 5 hợp đồng: Tight 82, Transparant 88, Squeeze 85, Bio Mango 98, C Plus Plus 85.

**Sales**
- [ ] Super, Convi, SAVE: Negotiate → SL, shelf life, trade unit, promotional pressure như bảng → Calculate → CI đúng (1.0492 / 1.0432 / 0.9933) → Deal.
  - Không đổi order deadline, payment term.
- [ ] forecasting: +5% cả 6 SKU. Forecast hiện đúng bảng mục 1.
- [ ] ord.mgmt Proportional, cat.mgmt 15 ô tick: không đổi.

**Supply Chain**
- [ ] 5 nguyên liệu, 6 sản phẩm theo bảng: dò đúng tên SKU, Fressie Orange/Mango+C 1L interval **giữ 6**. Frozen 3.
- [ ] Save → thấy thanh xanh. Ô lot PET phải hiện đúng 0.1.

**Operations**
- [ ] Kho NL **400**, FTE 2, intake 3. Kho TP **1425**, FTE 3. Inspection: chỉ Bio Mango và C Plus Plus. PM A little, training Yes.
- [ ] bottling: Select **Swiss Fill 2** → sửa ngay 4 ca, SMED Yes, Increase speed Yes.
- [ ] Allocate products to bottling lines: cả 6 SKU → Swiss Fill 2.
  - **SKU không gán dây chuyền thì không được sản xuất** [luật R2].
- [ ] **Discard Swiss Fill 1.** Line settings chỉ còn Swiss Fill 2 (4 ca, SMED, speed). Mixing: 6 SKU vẫn ở Fruitmix MQ.
- [ ] Tool Production interval: chọn Swiss Fill 2, interval 3 / 14 / 6 / 6 / 15 / 10 (thứ tự game) → Calculate.
  - Kỳ vọng mục 3: tổng 95,8 giờ/tuần, utilization 0.67.
  - Tổng > 100 giờ hoặc utilization > 0.70: dừng, báo lại.

**Sau khi nhập**
- [ ] Tải lại từng trang (không thấy thanh xanh là chưa lưu). Đọc lại từng ô so với mục 1.
- [ ] Nhập cùng bộ vào web (bản chung). ROI web ≈ 30,98%, thận trọng ≈ 29,01%.
  - Ô CI: web đang dùng đúng số bảng game. Super nhập 1.0492 thì ROI đổi < 0,01 điểm.
- [ ] Chụp snapshot "R2 – CHỐT". Đội thống nhất rồi mới bấm Calculate chung của round (= nộp).

## 3. Việc đo / kiểm trước khi nhập

**CI: đã đo sẵn trong game R2, khớp model.**
- Nguồn: tab `R2_Pur_negotiate` và `R2_Sales_negotiate` [game]. Mỗi ô đo riêng; các dòng TỔ HỢP cộng dồn đúng (lệch 0.0000).

| Hợp đồng | CI đang có [game] | CI sau khi đổi [game] | CI model dùng | Hòa vốn (cao hơn thì trả về R1) |
|---|---|---|---|---|
| Tight 87 → 82 | 0.9692 | 0.9342 (đo trực tiếp ô 82%) | 0.9342 | 0.9612 |
| Transparant 93 → 88 | 0.9998 | 0.9648 (đo trực tiếp ô 88%) | 0.9648 | 0.9816 |
| Squeeze 88 → 85 | 0.9521 | 0.9311 (đo trực tiếp ô 85%) | 0.9311 | 0.9504 |
| C Plus Plus 90 → 85 | 0.7410 | 0.7060 (đo trực tiếp ô 85%) | 0.7060 | 0.7342 |
| Super | 0.9319 | 1.0492 = 0.9319 + 0.072 (SL 96) + 0.036 (shelf 72) − 0.0012 (Pallet) + 0.0105 (None) | 1.0491 (gốc model 0.9318 = CI R1) | — |
| Convi | 0.9479 | 1.0432 = 0.9479 + 0.088 + 0.012 − 0.0002 − 0.0045 (Heavy) | 1.0432 | — |
| SAVE | 0.9253 | 0.9933 = 0.9253 + 0.0605 + 0.012 + 0 − 0.0045 (Heavy) | 0.9933 | — |

- Super: tab R2 ghi CI gốc 0.9319, model lấy CI hợp đồng R1 0.9318. Hiện cả hai; chênh 0.0001 không đổi ROI quá 0,01 điểm.
- **Ẩn số thật sự** của việc hạ cam kết không phải CI mà là **NCC giao kém đi bao nhiêu**. Model dùng "hạ 5 điểm → giao kém 10 điểm" (×2). Game R1 lần hạ đầu: ×1,3–×2,7, trung bình ×1,9.
  - Hạ lần 2 vẫn lợi tới ×2,8 (ROBUST). Không đo được trước khi nộp. Xem KPI Delivery reliability sau round (mục 5.1).

**Tool Production interval** (miễn phí, chỉ tính thử): làm **sau** khi đã Select Swiss Fill 2 và sửa 4 ca / SMED / speed, vì tool đọc cài đặt thật của dây chuyền.
- Công thức tool trong model khớp 158 dòng tool game (`tests/production-tool.test.ts`).
- Bộ đang nhập ra đúng 99,5 giờ (Swiss Fill 1) / 89,8 giờ (Swiss Fill 2) như game.

| Khi chạy tool | Run time | Changeover formula | Changeover size | Total (giờ/tuần) | Utilization (4 ca = 144 giờ) |
|---|---|---|---|---|---|
| Forecast +5% đã lưu (đúng thứ tự checklist) | 85,0 | 7,0 | 3,8 | **95,8** | 0.67 |
| Forecast còn 0% | 81,0 | 7,0 | 3,8 | **91,8** | 0.64 |

- Tool không tính breakdown, obsolete, lương, phí máy [game].
- Giờ thật model cho Swiss Fill 2: run 90,4 + changeover 11,6 + hỏng 5,7 + bảo trì 1,0 giờ/tuần. Còn trống 37,0 giờ/tuần; overtime 1,1, thuê ngoài 0,2 giờ/tuần.

**Prompt Claude in Chrome (tùy chọn, CHỈ ĐỌC)**

```text
Vào game TFC, Round 2 chính thức, Team 102. CHỈ ĐỌC.
ĐƯỢC bấm: Negotiate → Calculate → Cancel (chỉ tính contract index, không lưu). Mở tooltip (i), bóng đèn, rê chuột.
KHÔNG BAO GIỜ bấm: Deal, Deal dual source, Terminate, Select, Discard, Save, nút +/− ở forecasting (bấm là lưu),
Edit-rồi-lưu, nút Calculate chung của round. Số trong game dùng dấu chấm thập phân.

A. Purchasing > agreements. Mỗi dòng: Negotiate trên hợp đồng đang có, CHỈ sửa Agreed delivery reliability,
   Calculate, ghi CI, Cancel. Trong ngoặc là CI phải thấy.
   1. Pack 1L — Tight: reliability 82 (0.9342)
   2. PET — Transparant: reliability 88 (0.9648)
   3. Orange — Squeeze: reliability 85 (0.9311)
   4. Vitamin C — C Plus Plus: reliability 85 (0.7060)

B. Sales > agreements. Negotiate từng khách, nhập các ô dưới, Calculate, ghi CI, Cancel. Không đổi order deadline, payment term.
   1. Super: SL 96, shelf life 72, trade unit Pallet, promotional pressure None (1.0492)
   2. Convi: SL 97, shelf life 72, trade unit Pallet, promotional pressure Heavy (1.0432)
   3. SAVE: SL 96, shelf life 72, promotional pressure Heavy (0.9933)

C. Operations > bottling. Đọc tooltip / bóng đèn cạnh nút Select của Swiss Fill 2 và nút Discard của Swiss Fill 1:
   có chữ nào về chi phí đổi máy, mất cài đặt, cài đặt mặc định (số ca, SMED, speed) của máy mới không. KHÔNG bấm.

D. Sales > forecasting. Ghi Weekly demand 6 SKU (kỳ vọng 125900 / 11000 / 41900 / 166100 / 18000 / 51300). KHÔNG bấm.

Trả về 1 bảng: mục | ô đã nhập | contract index / kết quả | ghi chú. Cuối cùng xác nhận đã Cancel mọi cửa sổ, không lưu gì.
```

## 4. ROI kỳ vọng và khoảng rủi ro

Mỗi dòng lật 1 giả định chưa kiểm. Δ đo trên bản CHỐT Squeeze 83 (ROI web 31,20 / ROBUST 29,70), trước khi đổi Squeeze 85. Bản Squeeze 85 thấp hơn 0,22 ROI ở kịch bản thường nhưng đỡ hơn ở dòng "hạ cam kết tệ" (mục 10).

| Nếu (giả định chưa kiểm) | Δ ROI | Δ ROBUST | ROI | Nguồn |
|---|---|---|---|---|
| Promotion bán thêm ở biên cao (Heavy +5,5%) | +2,22 | +0,54 | ~33,5 | `plans-r2.ts` |
| Obsolete như game R1 (mũ 0,75, khớp từng SKU R1 hơn) | +2,00 | +2,01 | 33,20 | `cross-r2.ts` |
| Tồn NL thật thấp như R1 (3,37 thay 4,00 tuần) | +0,29 | — | ~31,5 | ước lượng thô |
| **Kỳ vọng** | 0 | 0 | **31,20** (hiệu chỉnh R1: 31,48); bản Squeeze 85: **30,98** (31,26) | |
| Hạ cam kết lần 2 làm NCC giao tệ ×3 (thay ×2) | −0,23 | −0,54 | 30,97 | `relstress` |
| Tràn kho TP như game R1 (dao động ×2,03) | −0,32 | −0,32 | ~30,9 | `plans-r2.ts` |
| Mọi NCC giao kém hơn model 5 điểm | — | −0,64 | — | `cross-r2.ts` |
| SAVE giao thấp hơn model 1,7 điểm (bài học R1) | −0,88 | — | 30,32 | `cross-r2.ts` |
| Promotion làm nhu cầu biến động hơn: σ ×1,25 | −0,94 | −3,76 | ~30,3 | `plans-r2.ts` |
| Hạ cam kết lần 2 tệ ×4 | −0,61 | −1,57 | 30,59 | `relstress` |
| Promotion bán thêm ở biên thấp (Heavy +4,0%) | −1,81 | −1,67 | ~29,4 | `plans-r2.ts` |
| σ ×1,5 (khó xảy ra: +5% trung bình chỉ làm σ ×1,02–1,07) | −4,27 | −16,12 | ~27,0 | `plans-r2.ts` |

- Cột ROI có dấu "~" = 31,20 + Δ (làm tròn). Δ của `plans-r2.ts` tính trên ROI đã trừ thêm Water ước lượng cũ (€5.887, như nhau ở mọi kịch bản; nay Water đã trong model).
- **Khoảng rủi ro:** ROI nhiều khả năng **29,4–33,5%**. Kịch bản xấu có lý (σ ×1,25 + SL trượt): ROBUST ~26%. Rất xấu (σ ×1,5): ROBUST ~13,6%.
- Mọi bộ có Heavy promotion đều chịu chung rủi ro σ. Bộ của Antigravity / Codex tụt sâu hơn ở σ ×1,25 (21,9–25,6 so với 25,98) vì SS thành phẩm mỏng hơn.

## 5. Bảng kỳ vọng (đối chiếu khi có kết quả R2)

### 5.1 12 KPI (đang chọn trong game; giữ nguyên)

KPI không ảnh hưởng điểm. Cả 12 đo đúng chỗ CHỐT còn chưa chắc → giữ.

| Phòng | KPI | R1 [game] | Dải các đội R1 [game] | Bộ đang nhập [model] | **CHỐT [model]** | Đọc thế nào |
|---|---|---|---|---|---|---|
| Purchasing | Rejection components (%) | 2,05 | 3,49 → 1,64 | 2,07 | **2,05** | |
| Purchasing | Availability components (%) | 99,75 | 97,36 → 100 | 100,00 | **100,00** | < 99 → SS NL thiếu cho mức giao kém |
| Purchasing | Delivery reliability suppliers (%) | 83,56 | 92,46 → 98,66 | 83,61 | **76,53** (Squeeze 85) | < ~73,7 → hạ cam kết tệ hơn ×2,8 (×3 → 73,0%; ×3,5 → 71,2%) → round sau trả về cam kết R1. |
| Operations | Flexible labor finished goods warehouse (FTE) | 0,58 | 2,9042 → 0,0953 | 0,68 | **0,52** | |
| Operations | Production plan adherence | 93,98 | 75,4 → 97,06 | 91,10 | **91,06** | Swiss Fill 2 mới |
| Operations | Capacity loss production | 0,110 | 0,2264 → 0,1059 | 0,117 | **0,127** | cách đọc của model: (changeover + hỏng + bảo trì) ÷ giờ ca |
| Sales | Obsolete products (%) | 1,90 | 42,2 → 1,57 | 4,00 | **5,51** | game thấp hơn model nhiều như R1 → obsolete theo R1 đúng (mục 9) |
| Sales | Shelf life customer (%) | 83,33 | 84,67 → 92,62 | chưa mô hình | chưa mô hình | hứa 72% |
| Sales | Service level outbound order lines | 97,81 | 87,32 → 99,36 | 98,25 | **98,23** | hứa 96 / 97 / 96 |
| Supply Chain | Overflow raw materials warehouse (%) | 1,72 | 22,04 → 0 | 1,74 | **3,69** | kho NL 400 chỗ |
| Supply Chain | Stock components (weeks) | 3,37 | 5,8597 → 2,8939 | 4,00 | **4,43** | model đoán tồn NL cao hơn game R1 |
| Supply Chain | Stock products (weeks) | 3,37 | 3,962 → 2,1416 | 3,17 | **3,07** | |

"Dải các đội" = 2 đầu dải cam trên dashboard (80% số đội) [game]; đầu cuối của ROI = đội hạng 1 (28,4%).

### 5.2 Khách

| Khách | SL order lines R1 [game] | Bộ đang nhập [model] | CHỐT [model] (hứa) | CI | Contracted sales: đang nhập → CHỐT | Thưởng (+) SL: đang nhập → CHỐT |
|---|---|---|---|---|---|---|
| Super | 97,80% | 98,13% | **98,12%** (96) | 1.0492 | €742.057 → €830.332 | +€35.664 → +€6.915 |
| Convi | 99,10% | 98,78% | **98,68%** (97) | 1.0432 | €893.849 → €1.043.225 | +€57.335 → +€15.774 |
| SAVE | 96,40% | 97,69% | **97,75%** (96) | 0.9933 | €2.103.459 → €2.404.375 | +€104.899 → +€39.991 |

- SL dư so với mức hứa: 2,12 / 1,68 / 1,75 điểm.
- Với quyết định R1, model hiện tại vẫn đoán SAVE cao hơn game 1,3 điểm (97,7% so với 96,4% [game]); trước bản sửa 11/12 là 1,7 điểm.
- Phép thử dùng mức xấu hơn 1,7 điểm: SAVE giao 96,33%, vẫn ≥ 96% hứa. ROI 30,36%.

### 5.3 Thành phẩm (thứ tự game)

| SKU | Interval / SS | Obsolete R1 [game] / đang nhập / CHỐT (%) | SL pieces R1 [game] / đang nhập / CHỐT (%) | Tuổi tồn tối đa / cho phép (tuần) |
|---|---|---|---|---|
| Fressie Orange 1 liter | 3 / 3.1 | 1,3 / 3,8 / 6,6 | 98,0 / 97,8 / 98,2 | 3,7 / 5,6 |
| Fressie Orange/Mango 1 liter | 14 / 1.8 | 8,3 / 7,9 / 8,6 | 95,0 / 96,0 / 95,5 | 4,6 / 5,6 |
| Fressie Orange/Mango+C 1L | 6 / 2.1 | 2,6 / 4,0 / 5,3 | 97,1 / 97,4 / 96,9 | 3,3 / 5,6 |
| Fressie Orange PET | 6 / 2.1 | 0,6 / 2,5 / 3,3 | 98,7 / 97,2 / 97,1 | 3,3 / 5,6 |
| Fressie Orange/C-power PET | 15 / 2 | 7,3 / 6,5 / 6,9 | 98,4 / 96,9 / 96,3 | 5,0 / 5,6 |
| Fressie Orange/Mango PET | 10 / 2 | 2,3 / 5,1 / 6,4 | 98,9 / 97,8 / 97,5 | 4,0 / 5,6 |

### 5.4 Nguyên liệu

| NL — NCC | Cam kết | Giao đúng hạn thật R1 [game] / đang nhập / CHỐT (%) | Availability R1 [game] / đang nhập / CHỐT (%) | Số chuyến / round: đang nhập → CHỐT | Phí vận chuyển: đang nhập → CHỐT |
|---|---|---|---|---|---|
| Pack 1L — Tight | 87 → 82 | 80,6 / 80,6 / 70,6 | 100,0 / 99,9 / 99,9 | 8,2 → 8,9 | €7.575 → €8.068 |
| PET — Transparant | 93 → 88 | 89,3 / 89,3 / 79,3 | 100,0 / 100,0 / 99,8 | 27,1 → 32,3 | €137.249 → €148.205 |
| Orange — Squeeze | 88 → 85 | 78,0 / 78,0 / 72,0 | 99,7 / 99,7 / 99,9 | 23,9 → 22,0 | €63.924 → €68.156 |
| Mango — Bio Mango | 98 | 96,7 / 96,7 / 96,7 | 100,0 / 100,0 / 99,9 | 8,3 → 7,8 | €8.894 → €9.348 |
| Vitamin C — C Plus Plus | 90 → 85 | 87,2 / 87,2 / 77,2 | 98,1 / 99,7 / 99,6 | 7,9 → 9,4 | €2.857 → €3.240 |

Giao đúng hạn CHỐT = luật model "hạ 5 điểm → giao kém 10 điểm" [ước lượng]. Availability giữ 99,6–99,9% nhờ SS NL nâng (Pack 3.1, Orange 4.8, Vitamin C 5).

### 5.5 Dây chuyền, máy trộn, kho

| Mục | R1 [game] (Swiss Fill 1) | Bộ đang nhập [model] (Swiss Fill 1) | **CHỐT [model] (Swiss Fill 2)** |
|---|---|---|---|
| Run / changeover / hỏng / bảo trì / unused (giờ/tuần) | 93 / 9,5 / 6,3 / — / 35,8 | 94,5 / 9,9 / 6,0 / 1,0 / 34,6 | **90,4 / 11,6 / 5,7 / 1,0 / 37,0** |
| Overtime / thuê ngoài (giờ/tuần) | 0,4 / 0,1 | 1,4 / 0,3 | **1,1 / 0,2** |
| Production plan adherence | 94,0% | 91,1% | **91,1%** (91,06%) |
| Start-up productivity loss | €8.924 | €9.667 | **€12.134** |
| Fruitmix MQ: lô TB / giờ rửa | 11.022 L / cleaning 13,8% | — / 7,75 giờ/tuần | **11.517 L / 9,05 giờ/tuần** |
| Kho NL: chỗ / util / overflow / phí overflow | 500 / 66,4% / 1,7% / €2.225 | 500 / 80,6% / 1,7% / €2.784 | **400 / 103,7% / 3,7% / €6.081** |
| Kho NL: giờ công/tuần / thời vụ | 59 / — | 60 / €8.020 | **64 / €10.250** |
| Kho TP: chỗ / util / overflow / phí overflow | 1465 / 87,1% / 2,8% / €13.871 | 1465 / 84,0% / 0,5% / €2.456 | **1425 / 89,5% / 0,8% / €4.146** |
| Kho TP: giờ công/tuần / thời vụ | 115 / €25.489 | 116 / €29.518 | **110 / €22.913** |

- Kho NL 400: tồn TB 415, đỉnh 1007 pallet [model]. Model đoán tồn NL cao hơn game R1 (util 80,6% so với 66,4% với cùng 500 chỗ), nên thật có thể ít tràn hơn.
- Kho TP 1375–1425 chênh ≤ 0,05 điểm. Chọn 1425 vì chịu được σ ×1,25.

### 5.6 Dòng P&L / Investment đổi ≥ €3.000 (bộ đang nhập → CHỐT, model)

| Dòng | R1 [game] | Bộ đang nhập [model] | **CHỐT [model]** |
|---|---|---|---|
| Realized revenue | €3.910.431 | €3.937.263 | **€4.340.612** (+403.350) |
| Gross margin | €2.014.237 | €2.017.466 | **€2.358.211** (+340.744) |
| Indirect cost | €1.200.118 | €1.203.657 | **€1.221.191** (+17.534) |
| Operating profit | €814.120 | €813.809 | **€1.137.020** (+323.210) |
| Investment | €3.613.122 | €3.632.840 | **€3.669.896** (+37.055) |
| Contracted sales – SAVE | — | €2.103.459 | €2.404.375 |
| Contracted sales – Convi | — | €893.849 | €1.043.225 |
| Contracted sales – Super | — | €742.057 | €830.332 |
| Penalty service level – SAVE (+ = thưởng) | — | €104.899 | €39.991 |
| Penalty service level – Convi | — | €57.335 | €15.774 |
| Penalty service level – Super | — | €35.664 | €6.915 |
| Purchase value | €1.221.217 | €1.232.775 | €1.289.650 |
| Squeeze (Orange) | — | €592.056 | €621.943 |
| Transparant (PET) | — | €336.089 | €349.772 |
| Bio Mango (Mango) | — | €120.701 | €128.331 |
| Tight (Pack) | — | €127.968 | €132.938 |
| Production costs | €674.976 | €687.022 | €692.752 |
| Mixer variable costs | €189.029 | €190.878 | €200.916 |
| Stock (Investment) | €401.738 | €424.128 | €451.505 |
| Payment terms (Investment) | −€101.116 | −€103.788 | −€94.109 |
| Distribution costs | €223.076 | €223.076 | €233.977 |
| Water | €33.689 | €35.160 | €41.047 |
| Energy | €199.884 | €201.198 | €197.204 |
| Pallet locations raw materials warehouse | €50.000 | €50.000 | €40.000 |
| Pallet locations finished goods warehouse | €146.500 | €146.500 | €142.500 |
| Overflow raw materials warehouse | €2.225 | €2.784 | €6.081 |
| Costs of scrap | €12.619 | €29.153 | €38.784 |
| Outsourcing tank yard | €27.627 | €28.384 | €33.530 |
| Outbound flexible manpower | €25.489 | €29.518 | €22.913 |

Điểm 4 phòng (bộ đang nhập → CHỐT, model): Purchasing CI TB 0,9302 → 0,9050 (thấp là tốt); Ops 26,79% → 24,25% (thấp là tốt; đo trên bản Squeeze 83); Sales doanh thu €3.937.263 → €4.340.612; SC giá trị tồn €424.128 → €451.505 (kém hơn). Theo lệnh CEO: bỏ qua xếp hạng phòng.

## 6. Bộ DỰ PHÒNG và luật đổi

**Khi nào dùng:** CI game khi Calculate khác bảng mục 3, hoặc đội quyết định không hạ cam kết NCC lần 2.

**Luật từng hợp đồng:** CI Calculate ≤ mức hòa vốn thì giữ hạ. Cao hơn thì trả **riêng hợp đồng đó** về cam kết R1, giữ mọi ô khác của CHỐT.

| Hợp đồng | Hòa vốn | hedge khi trả riêng hợp đồng đó về R1 (đo trên bản Squeeze 83, CHỐT: 28,26) |
|---|---|---|
| Tight 82 | 0.9612 | 28,16 |
| Transparant 88 | 0.9816 | 28,17 |
| Squeeze 85 | 0.9504 | 27,69 (CHỐT Squeeze 85: 28,02) |
| C Plus Plus 85 | 0.7342 | 28,20 |

- hedge = TB ROBUST hiệu chỉnh R1 ở 3 kịch bản: thường, σ ×1,25, promotion biên thấp. Đây là mục tiêu tối ưu.
- Cả 4 hợp đồng trả về R1 → dùng nguyên bộ **DỰ PHÒNG** (#1 trong patch; SS / kho tối ưu lại cho cam kết R1).
  - ROI web 30,86%, thận trọng 28,65%, ROBUST 29,29%, hiệu chỉnh R1 31,11% / 29,55%.

DỰ PHÒNG khác CHỐT ở các ô sau (mọi ô khác như mục 1):

| Ô | CHỐT | DỰ PHÒNG |
|---|---|---|
| Agreed reliability Tight / Transparant / Squeeze / C Plus Plus | 82 / 88 / 85 / 85 | **87 / 93 / 88 / 90 (giữ R1, không Negotiate)** |
| Kho NL pallet locations | 400 | **350** |
| Kho TP pallet locations | 1425 | **1400** |
| SS Pack 1L | 3.1 | **2.4** |
| SS PET | 1.4 (giữ) | **1.1** |
| SS Orange | 4.8 | **4.1** |
| SS / lot Vitamin C | 5 / 2 | **4.4 / 2.1 (giữ)** |
| SS Fressie Orange PET | 2.1 | **2 (giữ)** |
| SS Fressie Orange/C-power PET | 2 | **1.5** |

## 7. Phương án không lấy (có số)

| Phương án | ROI / ROBUST [model] | Vì sao không lấy |
|---|---|---|
| TopSpeed 1 thay Swiss Fill 2 | Đổi riêng ô này: ROI hiệu chỉnh +1,33. Bộ tối ưu riêng cho TopSpeed: 31,39 / 29,92 | Hỏng theo tolerance Narrow chưa round nào đo (model ×1,25, ước lượng). Hỏng ×2: ROBUST 28,70 (−1,04); ×3: 26,17 (−3,57). Cần tin > 72–85% là hỏng ≤ ×1,25 |
| Đổi order deadline SAVE (bộ tối ưu riêng) | 32,08 / 30,29 | Chỉ lợi nếu deadline thật sự tăng SL [ước lượng]. Không tăng: 28,41 (−1,33). Cần tin > 71%. Trial: đổi deadline LAND, SL không đổi |
| 3 ca | 32,33 / 28,86 | ROI chính +1,09 nhưng ROBUST −0,88. SL chỉ dư 0,2–0,8 điểm. σ ×1,25: ROBUST 17,22 |
| 5 ca | 28,85 / 27,48 | Thua mọi kịch bản |
| Tắt kiểm NL Mango / Vitamin C | +0,01 mỗi NL | Lợi ảo: model không nối tắt kiểm với hàng lỗi |
| Interval > 15 ngày (Mango 1L 18, C-power PET 19) | ≈ 0 | Vượt frozen 3 tuần. C-power PET 19: tuổi tồn > hạn khách (đỏ) |
| NCC Pack mới AA Packs (cam kết 81–82, niêm yết 90) | — | Hạ 8–9 điểm so với niêm yết: ngoài vùng có bằng chứng |
| Promotion Super Heavy | hedge −0,39 | Super không phải khách "value for money": chỉ +4–5,5%, CI −0,0105 [game] |
| Shelf life 73% | 30,64 / 29,06 | −0,68 ROBUST nếu model đúng |
| Dual sourcing | −€20.000 / round ≈ −0,55 điểm | Availability NL đã 99,6–99,9% |
| Bỏ SKU (cat. mgmt) | — | Đội tính: bỏ O/Mango 1L tiết kiệm €9.568/năm (tool), mất €117.520/năm gross margin |
| Bộ vòng 1 của tôi (TẤN CÔNG 32,59 / CÂN BẰNG 32,18) | 32,59 / 30,96 | Dựa vào TopSpeed, deadline, tắt kiểm NL, interval 18–19 |

**Không có bộ nào lên 35% mà không dựa vào đòn bẩy chưa kiểm.** Cao nhất có cơ sở là ~33–34%, nếu obsolete thật thấp như R1 (mục 9).

## 8. Cảnh báo đỏ: giải thích

- **Web "Dây chuyền quá tải: tăng ca / thuê ngoài"** (tab Ops).
  - Có ở cả bộ đang nhập (thuê ngoài 0,33 giờ/tuần). CHỐT thấp hơn: 0,21 giờ/tuần.
  - Game R1 với cùng quyết định: thuê ngoài 0,1 giờ/tuần [game] → model đang thận trọng.
- **Trọng tài "SL TP dự kiến giảm ở 3 SKU → penalty tăng €136.891".** Không phải lỗ.
  - Dòng penalty (thực chất là thưởng) giảm €145.717 vì hứa SL cao hơn: SL thật vượt mức hứa ít hơn → thưởng ít hơn.
  - Đổi lại contracted sales +€291.434 (CI cao hơn). Realized revenue +€401.677.
  - SL từng SKU giảm nhẹ (≤ 0,6 điểm) vì SS thành phẩm mỏng hơn ở 4 SKU. SL khách vẫn dư 1,6–2,1 điểm.

## 9. Model lệch game R1 — đã kiểm từng chỗ, SỬA 2 / GIỮ 4 (13/12 tối, CEO: "thật sự hợp lý thì mới sửa")

Tiêu chí sửa: lệch cùng chiều ở ≥ 2 round thật (trial R0–R2, official R0–R1), có cơ chế rõ, không phá test của round khác, baseline vẫn đúng sheet. Chi tiết: ASSUMPTIONS 54, test `tests/water-energy.test.ts`.

| Chỗ lệch | Bằng chứng các round [game] | Quyết định | Ảnh hưởng ROI CHỐT |
|---|---|---|---|
| **Water** | Water ÷ số lô sản xuất ≈ €343–349 ở cả 5 round | **ĐÃ SỬA**: theo số lô, không hệ số tự chọn. Official R1: model 35.160 vs game 33.689 (trước: 18.147) | Water CHỐT €41.047 (nhiều lô vì interval 3–6 ngày) |
| **Energy** | Giảm theo giờ chạy dây chuyền ở trial R2 và official R1, cùng tỷ lệ (0,42–0,48%/giờ) | **ĐÃ SỬA** [ước lượng]: 0,45% Energy R0 mỗi giờ run/tuần. Official R1: model 201.198 vs game 199.884 (trước: 218.537) | Energy CHỐT €197.178 |
| Tràn kho TP | model − game: trial R1 +2,6k, trial R2 −4,3k, official R1 −11,4k | GIỮ: lệch ngược chiều giữa các round | vẫn trong "hiệu chỉnh R1": −0,32 |
| Costs of scrap | trial R1, R2 khớp; official R1 model gấp 2,3 | GIỮ: đi theo obsolete | vẫn trong "hiệu chỉnh R1": +0,60 |
| Obsolete | trial R2 khớp (4,33 vs 4,18%); official R1 4,0 vs 1,9% | GIỮ: tăng mũ sẽ phá trial R2 | nếu như R1: +2,00 |
| Tồn NL | official R1 4,00 vs 3,37 tuần; trial R1 khớp | GIỮ: chưa rõ luật cỡ đơn NL | ~+0,29 [thô] |

- Sau sửa: CHỐT web 31,24 → **31,20%**, bộ đang nhập 22,39 → 22,40%; "hiệu chỉnh R1" 31,57 → **31,48%** (bộ đang nhập 22,54% vs game R1 22,53%).
- Tối ưu lại từ CHỐT với model mới (3 seed × 7 phút): 2 seed trả về đúng CHỐT. 1 seed hơn ≤ 0,2 điểm nhưng phải đổi máy trộn sang MegaChurn 20 + 10 ô khác → **không lấy**. Thử từng ô: Orange 1L interval 4 / 5 ngày, Orange PET 7, shelf life 71 đều thấp hơn CHỐT.

Chi tiết obsolete:
- Mũ `obsoleteSpreadIntervalExp` hiện 0,35, là mức thỏa hiệp. Mũ 0,75 khớp từng SKU game R1 hơn: tổng bình phương sai 5,3 so với 20,5. Nhưng trial R2 chặn ở ≤ 0,35 (ASSUMPTIONS mục 42).
- Tối ưu lại theo mũ 0,75: shelf life 75%, interval C-power 1L 5 / Mango 1L 13 / Orange PET 5, SS mỏng hơn.
  - Nếu obsolete như R1: +0,82 ROI / +0,44 ROBUST so với CHỐT.
  - Nếu model đúng: −0,64 ROI / −1,79 ROBUST.
  - → **Chưa lấy.** Bộ CHỐT đã gần tốt nhất ở cả hai giả định (shelf life 72%, mục 3.5 phản biện).

Với tràn kho TP như R1, kho TP tốt nhất vẫn trong 1375–1425 (phép thử `plans-r2.ts`).

## 10. Phản biện ChatGPT (13/12 khuya) — kiểm từng đề xuất bằng model

Phản biện độc lập do CEO gửi (`notes/prompt_chatgpt_R2_check.md` → câu trả lời). Mọi số dưới là [model]; script `scripts/gpt-check-r2.ts` (30 bộ: CHỐT + 12 bộ thử T01–T12 + 17 ô lẻ, mỗi bộ chấm thêm 6 cú sốc ghép).

**Số liệu ChatGPT trích từ file: đều đúng.** SAVE giao Orange/Mango 1L 92,2% order lines; Squeeze giao 78%, còn trống 5% công suất; Vitamin C availability 98,1%, hàng lỗi 7,4%; kho TP 47/130 ngày cần trên 24 giờ công [game]. CI mọi mức đề xuất đều có trong bảng Negotiate R2 [game].

**Kết quả (Δ ROBUST hiệu chỉnh so với CHỐT Squeeze 83; dương = tốt hơn):**

| Đề xuất | Thường | Cú sốc ghép tệ nhất | Quyết định |
|---|---|---|---|
| T03 Squeeze 85 | −0,19 (hệ số chung ×2) · **−0,05** (hệ số riêng Squeeze R1 ×2,7) | +0,52 (×3 + σ ×1,25) · +1,17 (lần hạ 2 tệ hơn lần 1 ×1,6, σ ×1,25) | **LẤY** |
| T04 nâng cả 4 NCC (84/90/85/88) | −0,31 | +0,87 / +1,39 | Không: phần thêm ngoài Squeeze gần như không đỡ khi dùng hệ số riêng từng NCC |
| T01 Vitamin C 88 · T02 Vitamin C 90 + SS 4,5 | −0,04 / −0,05 | chỉ đỡ khi hàng lỗi 10% + ×4 | Không |
| Transparant 90 | −0,03 | +0,28–0,43 với hệ số chung; ≈ 0 với hệ số riêng (Transparant R1 ×1,5) | Không |
| T05 Mango 1L 12 ngày SS 2,0 · biến thể Mango 1L 10–12 ngày SS 2,1 | −0,06 đến −0,15 | −0,16 đến −0,69 | Không |
| T06 C-power PET 10–11 ngày | −0,75 đến −1,04 | −1,4 đến −2,0 | Không: model cần 2 mẻ trộn < 8.000 L (sản lượng thật gồm promotion + sản xuất bù, cao hơn phép tính tay của ChatGPT). 9 ngày vừa 1 mẻ nhưng vẫn −0,11 |
| T07 (T05 + T06) · T09 (T04 + T07 + kho TP 1500) · T11 (T09 + T10) | −1,10 · −1,37 · −1,74 | chỉ T09 dương ở 1 cú sốc (+0,22) | Không |
| T08 kho TP 1500 / 1550 / 4 FTE | −0,07 / −0,13 / −0,22 | âm ở mọi cú sốc | Không |
| T10 SAVE 95 + Super 97; SAVE 95 riêng | −0,36 / −0,33 | +0,50 khi σ ×1,25 + SAVE −1,7 | Không: 96 hơn 95 0,35 điểm khi SAVE thật ≥ ~95,5% (model 97,7%; R1 model lạc quan 1,3 điểm → ~96,4%). Khớp ngưỡng 95,67% ChatGPT tính |
| T12 (T07 + forecast Orange 1L / Mango 1L +10%) | −2,75 | âm mọi cú sốc | Không |
| PM A lot · Vitamin C quality High · PET window 2 days · Mango SS 4,5 | −0,10 · −0,03 · −0,04 · −0,02 | ≤ +0,05 | Không |
| Swiss Fill 2 tốn điện hơn / giờ 12% | −0,29 (mọi bộ như nhau) | | Giữ Swiss Fill 2 (vẫn lợi +1,2) |

**Vì sao đổi Squeeze 83 → 85:**
- Model dùng một hệ số giao kém chung ×2 khi hạ cam kết. Ở R1, từng NCC khác nhau: Tight ×2,0, Transparant ×1,5, **Squeeze ×2,7**, C Plus Plus ×1,3. Squeeze còn trống ít công suất nhất (5%) [game].
- Chấm theo hệ số riêng: lần hạ 2 giống lần đầu → Squeeze 85 kém 83 **0,05**; lần hạ 2 tệ hơn ×1,3 / ×1,6 → hơn **0,37 / 0,42** (σ ×1,25: +0,24 / +1,06 / +1,17). Gần như chỉ có lợi.
- Giữ SS Orange 4,8 (giảm xuống 4,4–4,6 làm mất phần bảo vệ).
- Giá phải trả: ROI web 31,20 → **30,98%** (web vẫn dùng hệ số chung ×2, nên thấy Squeeze 85 thiệt 0,22).

**Chưa kiểm được bằng model:** 2 khách cùng đỉnh promotion một tuần (σ ×1,25 và promo high là phép thử thay thế); luật chia hàng khi nhiều khách cùng thiếu.


## 11. Muốn vượt 31%: đòn bẩy còn lại và mức cược (13/12 khuya)

Mọi tính năng R2 mở khóa đã chấm (mục 7, 10). Đòn bẩy lớn duy nhất còn lại là **TopSpeed 1 thay Swiss Fill 2** (giữ mọi ô khác của CHỐT). Ẩn số: TopSpeed 1 tolerance Narrow hỏng gấp bao nhiêu lần dây chuyền Middle. Model đang dùng ×1,25 [ước lượng]; chưa round nào đo; tool game không tính breakdown.

| Hỏng (× so với Middle) | ROI web | ROI hiệu chỉnh R1 | ROBUST | ROBUST hiệu chỉnh R1 |
|---|---|---|---|---|
| CHỐT (Swiss Fill 2) | 30,98 | 31,26 | 29,51 | 29,79 |
| TopSpeed 1, ×1,0 | 32,50 | 32,78 | 30,75 | 31,03 |
| TopSpeed 1, ×1,25 (model) | 32,31 | 32,59 | 30,32 | 30,60 |
| TopSpeed 1, ×1,5 | 32,11 | 32,40 | 29,85 | 30,14 |
| TopSpeed 1, ×1,75 | 31,91 | 32,21 | 29,32 | 29,61 |
| TopSpeed 1, ×2,0 | 31,73 | 32,02 | 28,69 | 28,99 |
| TopSpeed 1, ×2,5 | 31,22 | 31,53 | 27,14 | 27,44 |
| TopSpeed 1, ×3,0 | 30,19 | 30,50 | 25,17 | 25,48 |

- Hòa vốn: theo ROBUST khoảng ×1,6–1,7; theo ROI web khoảng ×2,6. Hỏng nhiều làm SL tụt khi có biến cố, nên ROBUST rơi nhanh hơn ROI web.
- Bộ TẤN CÔNG vòng 1 (TopSpeed + SAVE order deadline 12.00, bỏ phần lợi ảo: bật lại kiểm Mango / Vitamin C, interval ≤ 15, Squeeze 85): ROI web 32,60%, ROBUST 30,98%. Bỏ đổi deadline: 31,67% / 30,24%. Thêm hỏng ×2,5: 31,49% / 28,21%. Phần deadline dựa trên bằng chứng yếu (mục 7).
- Không có bộ nào lên 35% trong model.

So sánh đầy đủ A (Swiss Fill 2, CHỐT) với B (TopSpeed 1): `notes/round2_hai_phuong_an_day_chuyen.md`; bộ B = #2 trong `notes/round2_official_patch.json` (web 32,31%, thận trọng 29,52%).
