# Biên bản thương lượng Round 2: 4 agent phòng ban + chủ tọa (27/11/2026)

> Trọng tài là simulator đã hiệu chỉnh R0 + R1 (`scripts/eval.ts`). Mọi số ở đây là **số model, tức ước lượng**. Riêng số game R1 được ghi rõ là "game".
> Gốc so sánh là bộ quyết định R1 đã nộp, model cho ROI 5,36% (game thật R1: 5,04%).
> Mục tiêu đội: **ROI trước**, chỉ nhường tối đa ~0,2 điểm ROI để nâng phòng yếu nhất (Purchasing, hạng 91 ở R1).
> Ràng buộc: không dùng Vitamin C Tank, không promotion Heavy, tuổi tồn TP ≤ mức cho phép, mẻ trộn C-power PET ≥ 8.000 L.

## 1. Cách làm

1. **Quét tự động** (`scripts/sweep.ts`, leo đồi có ràng buộc). Bước này giúp không bỏ sót phương án mà agent không nghĩ ra. Kết quả ROI 7,04%, nhưng SL Food & Groceries chỉ 95,01%, sát mức hứa 95%.
2. **Vòng 1:** mỗi agent chỉ được sửa ô của phòng mình, thử 10–75 kịch bản rồi đề xuất phương án và phản biện phương án quét.
3. **Vòng 2:** chủ tọa ghép bản nháp C3. Mỗi phòng được giao đúng điểm vướng: SL F&G 95,68% < 96,0% mà Sales yêu cầu.
4. **Chủ tọa chốt** bằng phép thử "trượt": giả sử game giao SL thấp hơn model 0 / 0,5 / 1,0 / 1,5 điểm, rồi chọn phương án có ROI trung bình cao nhất.

## 2. Vòng 1: mỗi phòng đòi gì

| Phòng | Đề xuất chính | Lập luận có số (model) | Không nhường |
|---|---|---|---|
| **Sales** | Bác phương án quét | F&G 95,01% chỉ dư 0,01 điểm. Mỗi điểm thiếu: F&G ≈ €67k, LAND ≈ €16k, Dominick's ≈ €13k. Vượt mức hứa chỉ được thưởng 0,675% | SL model F&G ≥ 96,0%, LAND/Dom ≥ 95,8%; SL hứa giữ 95% |
| **Supply Chain** | Lot NL Pack 2 / PET 0,5 / Orange 0,5 / Mango 2; interval 7 cho Orange 1L & Mango 1L; SS C-power 2,5 | Lot nhỏ cho +0,53 ROI mà SL gần như không đổi. Cắt SS NL như phương án quét làm F&G −0,74 điểm | Vitamin C SS ≥ 3, Pack SS ≥ 2 |
| **Purchasing** | Pack → Swenska, Mango → Tampa, Vitamin C → AIL; giữ Orange Miami | CI TB 1,0256 → 0,9987 (điểm phòng yếu nhất cải thiện mạnh), ROI cao hơn quét | Phản đối Orange → Medina (CI 1,03, quality Middle cho nước chính) |
| **Operations** | Increase speed; kho NL 600–650 / 2 FTE; kho TP 1.200–1.250 | Speed: điểm Ops 32,40 → 31,83%, tăng ca 4,2 → 1,8 h/tuần, +0,36 điểm SL, ROI −0,02…−0,06. Không đổi SMED/PM/ca/dây chuyền (đổi đều xấu hơn) | Kho TP giữ 3 FTE (2 FTE thì thời vụ TP lên €40k) |

## 3. Vòng 2: giải điểm vướng (nền C3, ROI 7,08%, F&G 95,68%)

| Phòng | Cách đưa F&G ≥ 96% | ROI | F&G |
|---|---|---|---|
| Ops | Intake 5 → 4 ngày (không đủ một mình) | 7,05% | 95,80% |
| Supply Chain | SS NL Orange 2,5 + Mango 2,5 (che rủi ro Tampa) | 6,97% | 96,28% |
| Purchasing | Pack SS 2,5 + Orange SS 2,3; giữ cả 3 NCC mới | 6,99% | 96,12% |
| Sales | Orange SS 2,5; không hạ yêu cầu 96,0% vì dư 0,89 điểm đã mất 0,41 ROI khi game trượt 1 điểm | 6,98% | 96,22% |

Nguyên nhân gốc mà cả 4 phòng cùng tìm ra: **Orange (Miami, lead time 5,3 tuần) và Pack là nút thắt SL của F&G**, vì F&G mua cả 3 SKU 1 lít. Swenska và AIL gần như không ảnh hưởng SL; Tampa làm F&G giảm khoảng 0,08 điểm.

## 4. Chủ tọa chốt: phép thử trượt

| Phương án | ROI khi game trượt 0 / 0,5 / 1,0 / 1,5 điểm SL | TB | F&G model | CI TB | Ops | Tồn (SC) |
|---|---|---|---|---|---|---|
| C3 (nháp) | 7,08 / 7,08 / 6,32 / 5,18 | 6,41 | 95,68 | 0,9987 | 29,67% | 249.204 |
| C3O (Sales) | 6,98 / 6,98 / 6,98 / 6,17 | 6,78 | 96,22 | 0,9987 | 29,77% | 258.178 |
| E3 (SC) | 6,97 / 6,97 / 6,97 / 6,38 | 6,82 | 96,28 | 0,9987 | 29,77% | 259.752 |
| Y2 (Purchasing) | 6,99 / 6,99 / 6,99 / 6,00 | 6,74 | 96,12 | 0,9987 | 29,75% | 256.842 |
| **K1 = Pack 2,5 + Orange 2,5 + Mango 2,5 (CHỐT)** | **6,94 / 6,94 / 6,94 / 6,70** | **6,88** | **96,49** | 0,9987 | 29,79% | 262.169 |
| E3 + intake 4 | 6,93 / 6,93 / 6,93 / 6,58 | 6,84 | 96,43 | 0,9987 | 29,82% | 260.003 |

**Vì sao chọn K1:**
- ROI trung bình cao nhất qua các mức trượt.
- Khi game trượt 1,5 điểm vẫn giữ 6,70%. C3 chỉ còn 5,18%.
- Chỉ nhường 0,14 điểm ROI so với C3, nằm trong ngân sách 0,2 điểm.
- Đáp ứng mức không-nhường của mọi phòng: Pack SS ≥ 2, Vitamin C SS ≥ 3, F&G ≥ 96%, giữ 3 NCC rẻ.
- **Cả 4 điểm phòng đều tốt hơn R1:**
  - Purchasing: CI 1,0256 → 0,9987.
  - Ops: 32,40% → 29,79%.
  - SC: tồn 289.258 → 262.169.
  - Sales: doanh thu bằng R1, có thưởng ở cả 3 khách.

**Phải trả giá gì:**
- Tồn tăng khoảng €13k so với C3.
- Số lần nhận PET và Orange tăng mạnh vì lot 0,5 tuần.
- Rủi ro NCC mới (mục 6).

## 5. Bộ quyết định Round 2 để nhập game (★ = đổi so với R1)

| Phòng | Ô | R1 | **R2** |
|---|---|---|---|
| Purchasing | Pack | Mono Packaging Materials | ★ **Swenska Cartons**: điều kiện niêm yết (Pallet, High, window 1 week, payment 4, agreed 90%) |
| | PET | Philyp Jones Plastics (FTL) | giữ |
| | Orange | Miami Oranges | giữ |
| | Mango | NO8DO Mango | ★ **Tampa Fruits**: niêm yết (IBC, Boat, Middle, window 1 week, payment 2, agreed 93%) |
| | Vitamin C | SYI | ★ **AIL Vitamins**: niêm yết (Drum, Truck, Middle, window 1 day, payment 4, agreed 96%) |
| Supply Chain | NL Pack: SS / lot (tuần) | 3 / 4 | ★ **2,5 / 2** |
| | NL PET | 2 / 2 | ★ 2 / **0,5** |
| | NL Orange | 2 / 2 | ★ **2,5 / 0,5** |
| | NL Mango | 2 / 4 | ★ **2,5 / 2** |
| | NL Vitamin C | 4 / 4 | giữ |
| | Frozen period | 3 | giữ |
| | TP Orange 1L: interval / SS | 10 / 3 | ★ **7** / 3 |
| | TP C-power 1L | 10 / 3 | ★ 10 / **2,5** |
| | TP Mango 1L | 10 / 2,5 | ★ **7** / 2,5 |
| | TP Orange PET, Mango PET | 10 / 2,5 | giữ |
| | TP C-power PET | 10 / 3 | ★ 10 / **2,5** |
| Operations | Kho NL: chỗ / FTE / intake | 800 / 3 / 5 | ★ **650 / 2** / 5 |
| | Increase speed | No | ★ **Yes** |
| | Kho TP: chỗ / FTE | 1.350 / 3 | ★ **1.200** / 3 |
| | Training, PM (A little), SMED, 2 ca, Swiss Fill 2, Fruitmix MQ, inspection tắt | | giữ |
| Sales | Điều khoản 3 khách | SL 95% order lines, shelf life 75%, payment 4, promotion Middle/Short | giữ (xem mục 7) |
| | Shortage rule | Customer priority: F&G > LAND > Dominick's | giữ |

Model cho bộ này: **ROI 6,94%** (R1 model 5,36%). SL F&G / LAND / Dom 96,49 / 96,75 / 97,84%; adherence 91,0%; obsolete 6,1%; cube NL 77,7%, TP 85,5%; không cảnh báo đỏ; tuổi tồn TP ≤ 4,5/5 tuần; mẻ C-power PET 11.640 L.

## 6. Rủi ro còn lại (phải biết khi trình bày)

- **Reliability của NCC mới là ước lượng** (cam kết − 2,7 điểm): Swenska ≈ 87,3%, Tampa ≈ 90,3%, AIL ≈ 93,3%. R1 cho thấy cách ước lượng cũ đã quá bi quan, nhưng mới chỉ có 2 NCC làm bằng chứng.
- **Tampa:** free capacity chỉ 2%, không certified. Model không mô hình free capacity, chỉ có safety stock Mango 2,5 tuần che. Nếu đội lo, dùng phương án dự phòng: **giữ NO8DO Mango** (vẫn SS 2,5): ROI 6,80% (−0,14), CI TB 1,0186, SL F&G 96,51%.
- **Quality Middle cho Mango và Vitamin C:** game có thể hủy thành phẩm không đạt vị (thư "Component quality"). Model chưa đo riêng việc này.
- **Lot 0,5 tuần:** nằm ngoài vùng dữ liệu đã hiệu chỉnh (R0 lot 4, R1 lot 2). Số lần nhận tăng mạnh nên giờ nhận hàng kho NL có thể cao hơn model. Ops đã stress: 2 FTE vẫn rẻ hơn 3 FTE cho tới khi đỉnh giờ cao hơn model khoảng 30%.
- **Nhiễu game:** cùng quyết định, ROI R-2 so với R0 lệch khoảng 1 điểm. Phép thử trượt chính là để chịu được nhiễu này.

## 7. Việc làm TRONG game trước khi Calculate

1. **Purchasing:** chọn Swenska, Tampa, AIL, rồi ghi CI game hiện ra vào ô "CI game hiển thị" trên web (CI niêm yết: Swenska 0,988, Tampa 0,9587, AIL 1,023). Kiểm ROI trên web lần cuối.
2. **Sales (đòn bẩy chưa đo, không tính vào ROI ở trên):** bấm thử Negotiate. Chỉ nhận điều khoản nếu CI game vượt ngưỡng hòa vốn, theo thứ tự:
   - Dominick's trade unit Pallet → Pallet layer: cần CI +0,09%.
   - Payment term 4 → 6 tuần: cần CI +0,54% mỗi khách.
   - Deadline Dominick's 12 → 14 giờ: model chưa tính chi phí.
   - KHÔNG đổi shelf life (tuổi tồn sẽ vượt), KHÔNG đổi SL type sang Orders, KHÔNG hứa SL > 95% cho F&G và LAND.
3. **Supply Chain:** kiểm tra game có nhận safety stock 2,5 và lot 0,5 tuần không. Ô cho phép 0–8 / 0–26 tuần, R1 đã nhập được 2,5.
4. **Cả nhóm:** chụp bản chung trên web (snapshot "R2 – K1"), rồi bấm Calculate một lần.

---

## 8. Cập nhật 28/11: có bảng CI game → phương án K2 (thay K1)

Đội đã bấm Negotiate → Calculate trong game cho từng điều khoản. Bảng nằm ở tab `R2_Sales_negotiate` (Sales) và `R2_Pur_negotiate` (Purchasing), trong `data/TFC_Round1.xlsx`.

**Phát hiện then chốt:** CI của game **cộng dồn tuyến tính**. CI của một tổ hợp bằng CI gốc cộng tổng thay đổi của từng ô, lệch ≤ 0,0002. Đã kiểm 7 tổ hợp Sales và 6 tổ hợp Purchasing, có test `tests/ci-table.test.ts`.

Model giờ tính CI trực tiếp từ bảng này (`src/model/ciLookup.ts`), không còn để hệ số = 0. Ô số được nội suy giữa các mức đã đo, không ngoại suy; ô nào chưa đo thì giữ cách cũ và gắn nhãn ước lượng.

Quét lại bằng `scripts/sweep-terms.ts`. Điều kiện:
- SL F&G ≥ mức hứa + 1,0 điểm; LAND và Dominick's ≥ mức hứa + 0,8 điểm.
- Không nới delivery window, không hạ quality nước ép (model chưa có chi phí cho 2 việc này).
- Không hạ agreed reliability của NCC (vừa an toàn hơn, vừa ra ROI cao hơn).
- CI phải có trong bảng game.
- Giữ mức không nhường của SC: Pack SS ≥ 2, Vitamin C SS ≥ 3.

| | K1 | **K2** | K2-an toàn (không đổi deadline) |
|---|---|---|---|
| ROI model | 6,94% | **8,81%** | 8,49% |
| Trượt SL 0 / 0,5 / 1,0 / 1,5 điểm (CI giữ nguyên) | 6,94 / 6,94 / 6,94 / 6,70 | 8,81 / 8,81 / 8,64 / 7,11 | 8,49 / 8,49 / 8,32 / 6,80 |
| CI F&G / LAND / Dominick's | 1,0085 / 0,9615 / 1,0166 | **1,0185 / 0,9720 / 1,0525** | 1,0185 / 0,9695 / 1,0374 |
| SL F&G / LAND / Dom (hứa) | 96,49 / 96,75 / 97,84 (95/95/95) | 96,01 / 96,25 / 97,87 (95/95/**97**) | như K2 |
| Điểm phòng: Purchasing CI / Ops / Sales doanh thu / SC tồn | 0,9987 / 29,79% / 2.646.709 / 262.169 | 1,0026 / 28,81% / 2.691.446 / 253.682 | |

K2 có ROI cao hơn K1 khoảng 1,9 điểm ở mọi mức trượt ≤ 1 điểm. Khi trượt 1,5 điểm, K2 vẫn hơn K1 (7,11 so với 6,70).

### 8.1 Bộ quyết định K2: phần đổi so với K1

| Phòng | Ô | K1 | **K2** | CI game (bảng) |
|---|---|---|---|---|
| Sales F&G | Shelf life / payment term / trade unit | 75% / 4 / Pallet layer | **77% / 3 / Pallet** | 1,0185 |
| Sales LAND | Shelf life / payment / trade unit / deadline | 75% / 4 / Pallet layer / 17.00 | **77% / 3 / Pallet / 20.00** | 0,9720 |
| Sales Dominick's | SL hứa / shelf / payment / trade unit / deadline | 95% / 75% / 4 / Pallet / 12.00 | **97% / 77% / 3 / Pallet layer / 20.00** | 1,0525 |
| Purchasing Pack (Swenska) | Trade unit / payment term | Pallet / 4 | **FTL / 8** (window 1 week, reliability 90% như niêm yết) | 0,9918 |
| Purchasing PET (Philyp) | Payment term | 4 | **8** (giữ FTL, Middle, 1 day, 98%) | 1,0268 |
| Purchasing Orange (Miami) | Payment term | 4 | **8** (giữ Tank, High, 1 day, 98%) | 1,0091 |
| Purchasing Mango (Tampa) | Payment term | 2 | **8** (giữ IBC, Middle, 1 week, 93%) | 0,9651 |
| Purchasing Vitamin C (AIL) | | niêm yết | giữ niêm yết (Drum, Middle, 1 day, 4, 96%) | 1,0200 |
| SC NL | Pack SS / Mango lot | 2,5 / 2 | **2 / 4** (Orange 2,5/0,5; PET 2/0,5; Vitamin C 4/4 giữ) | |
| SC TP | Orange 1L / C-power 1L / Mango 1L (interval, SS) | 7, 3 / 10, 2,5 / 7, 2,5 | **7, 2,5 / 13, 2 / 7, 2** (3 SKU PET: 10, 2,5) | |
| Ops | Kho TP | 1.200 | **1.100** (3 FTE); kho NL 650 / 2 FTE, speed bật như K1 | |

Vì sao K2 lời hơn:
- **Shelf life 75 → 77% cho cả 3 khách:** CI +1,3% F&G, +1,1% LAND, +0,6% Dom. Đổi lại phải giảm SS và đổi interval thành phẩm để tuổi tồn ≤ 4,6 tuần (cho phép = 20 × (1 − 0,77)). Việc này cũng làm giảm tồn kho.
- **Dominick's hứa SL 97%:** CI +1,23%. Dominick's đang giao 97,9%, đủ biên 0,87 điểm.
- **Deadline 20.00 cho LAND và Dominick's:** CI +0,25% và +1,51%. **Chi phí CHƯA mô hình.** Info Center cảnh báo deadline quá muộn thì kho TP không kịp xử lý. F&G đã dùng 20.00 từ R1 mà vẫn giao 95,9%, nên khả năng chịu được là có, nhưng chưa chắc. Nếu đội không muốn rủi ro thì dùng **K2-an toàn, 8,49%**.
- **Payment term:** khách 4 → 3 tuần (CI −0,2% nhưng tiền khách nợ giảm nhiều hơn). NCC 4 → 8 tuần (CI tăng 0,5–0,6% nhưng tiền nợ NCC tăng nhiều hơn). Model đã tính cả hai chiều.
- **Swenska FTL:** CI −0,3%, phí vận chuyển giảm.

### 8.2 Rủi ro riêng của K2 (thêm vào mục 6)

- **Biên SL F&G chỉ 1,01 điểm, đúng bằng mức sàn.** Nếu game giao thấp hơn model trên 1 điểm thì bị phạt (trượt 1,5 điểm: ROI còn 7,11%).
- **Tuổi tồn sát trần:** C-power 1L 4,6 trên mức cho phép 4,6 tuần (interval 13 ngày). Shelf life 77% làm mức cho phép giảm từ 5,0 xuống 4,6 tuần, game có thể hủy hàng nhiều hơn model tính.
- **Deadline muộn:** chi phí chưa có trong model (xem trên).
- **CI bảng đo trên hợp đồng đang có (R1/R2).** Nếu game tính CI phụ thuộc lẫn nhau giữa khách hay NCC thì có thể lệch. Các tổ hợp đã thử thì lệch ≤ 0,0002.

### 8.3 Việc làm trong game cho K2

1. **Sales:** với từng khách, nhập đúng tổ hợp ở 8.1 → Calculate. **CI hiện ra phải ≈ số trong bảng ở cột "CI game (bảng)"**. Lệch quá 0,001 thì dừng lại, báo để tính lại. Đúng thì bấm Deal.
2. **Purchasing:** làm tương tự cho 5 NCC. Swenska, Tampa và AIL phải chọn NCC mới trong supplier market trước.
3. Nhập toàn bộ ô SC và Ops theo 8.1, kết hợp với bảng mục 5 cho các ô không đổi.
4. Mở web simulator và kiểm ROI. Nhãn CI phải hiện "bảng CI game"; nếu đã nhập CI game thật thì hiện "số game".

### 8.4 Cập nhật: CI 3 NCC Orange (Arancia, Medina, Esferico)

Đội đã đo CI 3 NCC Orange (tab `R2_Pur_negotiate`). CI niêm yết: Arancia 1,070, Esferico 1,0515, Medina 1,030, đều cao hơn Miami 1,004. Lead time ngắn hơn hẳn: 10–15 ngày đi Truck, so với Miami 30 ngày.

Đã đưa phép đổi NCC Orange vào bước quét. Phương án tốt nhất là **Medina (Tank, payment 8)**, nhưng chỉ thêm **+0,02 điểm ROI** (8,83% so với 8,81%). Đổi lại phải chịu thêm rủi ro:
- Quality Middle cho nước cam chính, game có thể hủy hàng không đạt vị.
- Reliability chỉ là ước lượng.

**Kết luận: giữ Miami, K2 không đổi.**

---

## 9. Phương án M1: ROI CAO NHẤT (28/11, người dùng yêu cầu "cao nhất, không cần an toàn")

### 9.1 Model sửa trước khi tối ưu (để con số không ảo)

| Sửa | Vì sao | Kiểm chứng R1 |
|---|---|---|
| **Sản xuất bù hàng hủy**: sản lượng × (1 + obsolete mới − obsolete R0) | Luật game: hàng hết hạn → hủy và sản xuất lại. Bản quét đầu ra 11,72% nhờ đẩy shelf life 85%, obsolete 18,5% mà không phải sản xuất bù, tức lợi ảo | Lượng mua NL khớp game ≤ 0,7% (Pack 3.555.484 so với 3.556.340) |
| **PET: 27 pallet/xe FTL**, suy ra từ phí vận chuyển thật R1. Nguyên liệu khác giữ 30 (người dùng chốt) | Cỡ đơn và số chuyến khớp độc lập | PET 10,3 chuyến (game 10,3); cỡ đơn 524.551 (game 527.683); overflow kho NL 5,5% (game 5,8%) |
| **NCC mới: phí vận chuyển tính thẳng theo bảng giá NCC**, không neo vào NCC cũ | Neo theo Trio làm Philyp thiếu €7,6k | Philyp €93.706 (game €94.074); 4/5 NCC lệch < 2% |
| **Delivery window → độ lệch ngày giao** (`COEFFS.deliveryWindowSpread`, ước lượng) | Có CI theo window (bảng R2) thì cũng phải có cái giá: window rộng → cần nhiều safety stock hơn | Chưa kiểm được (R0/R1 chỉ dùng 4 giờ / 1 ngày) |
| `scrapObsoleteElasticity` 0,7 | R1 | Costs of scrap €37.197 (game €37.242) |

**Backtest R1 sau khi sửa: ROI 5,19% so với game 5,04%**, sát nhất từ trước tới nay (bản trước 5,36%). 427/427 test xanh.

Quét `scripts/maxroi.ts`: 506 nước đi, leo đồi kết hợp xáo trộn ngẫu nhiên, 3 điểm xuất phát (seed 7 / 21 / 99), 10 lần xáo trộn mỗi điểm. Kết quả 10,58 / 10,69 / **10,71%**. Bỏ mọi ràng buộc an toàn của đội. Chỉ giữ 2 điều kiện: CI phải có trong bảng game, và không đổi các ô bị khóa (promotion, horizon, SL type).

### 9.2 Bộ quyết định M1 (model ROI 10,71%; patch: `notes/round2_M1_patch.json`)

| Phòng | Ô | R1 | **M1** |
|---|---|---|---|
| Sales | F&G | SL 95, shelf 75, 20.00, Pallet layer, pay 4 | **SL 96**, shelf 75, 20.00, **Pallet, pay 2** → CI **1,0199** |
| | LAND | SL 95, 75, 17.00, Pallet layer, 4 | **SL 96**, 75, **20.00, Pallet, pay 2** → CI **0,9668** |
| | Dominick's | SL 95, 75, 12.00, Pallet, 4 | **SL 97**, 75, **20.00, Pallet layer, pay 2** → CI **1,0448** |
| | Shortage rule | Customer priority F&G > LAND > Dom | giữ |
| Purchasing | Pack: Mono | Pallet, High, 4 hours, pay 4, rel 95% | **FTL, 1 week, pay 8, rel 90%** → CI **0,9768** |
| | PET: Philyp | FTL, Middle, 1 day, pay 4, rel 98% | FTL, Middle, **2 days, pay 8, rel 93%** → CI **1,0094** |
| | Orange | Miami (Tank, High, 1 day, 4, 98%) | **Medina Portogal**: Tank, **Truck**, Middle, **2 days, pay 8, rel 91%** → CI **1,0147** |
| | Mango | NO8DO | **Tampa Fruits**: IBC, Boat, Middle, 1 week, **pay 8, rel 91%** → CI **0,9621** |
| | Vitamin C: SYI | IBC, High, 4 hours, pay 6, rel 98% | IBC, High, **1 week, pay 8, rel 93%** → CI **1,0378** |
| Supply Chain | NL SS / lot (tuần) | Pack 3/4, PET 2/2, Orange 2/2, Mango 2/4, VitC 4/4 | **Pack 3/3, PET 1,5/0,25, Orange 2/0,5, Mango 2/3, VitC 2/4** |
| | TP interval / SS | 10 / 3, 3, 2,5, 2,5, 3, 2,5 | **Orange 1L 7/2,5; C-power 1L 15/2,5; Mango 1L 10/2; Orange PET 7/2; C-power PET 15/2,5; Mango PET 10/2,5**; frozen 3 |
| Operations | Kho NL / FTE / intake | 800 / 3 / 5 | **500 / 2 / 1 ngày** |
| | Máy trộn | Fruitmix MQ | **MegaChurn 20** |
| | Dây chuyền | Swiss Fill 2, 2 ca, PM A little, training, SMED, speed No | giữ; **Increase speed Yes** |
| | Kho TP / FTE | 1.350 / 3 | **1.100** / 3 |

Kết quả model: SL F&G / LAND / Dom 96,00 / 96,32 / 97,43% (hứa 96 / 96 / 97); adherence 91,6%; obsolete 4,6%; tồn €234k; điểm cả 4 phòng đều tốt hơn R1.

### 9.3 Lợi ROI đến từ đâu (bỏ từng cụm ra khỏi M1)

| Bỏ cụm này | ROI | Mất |
|---|---|---|
| Intake 1 → 5 ngày | 9,01% | −1,70 |
| Orange Medina → Miami | 9,46% | −1,25 |
| SL hứa → 95% | 9,77% | −0,94 |
| Increase speed | 10,09% | −0,62 |
| Deadline → R1 | 10,38% | −0,33 |
| Payment term khách → 4 | 10,41% | −0,30 |
| Reliability NCC → R1 | 10,43% | −0,28 |
| Payment term NCC → R1 | 10,46% | −0,25 |
| Máy trộn → Fruitmix MQ | 10,48% | −0,23 |
| Window NCC → R1 | 10,61% | −0,10 |
| Trade unit khách → R1 | 10,63% | −0,08 |

Các cụm này **gắn chặt với nhau**. Intake 1 ngày và Orange Medina (Truck 15 ngày) rút ngắn lead time NL, nhờ đó SL đủ để hứa 96/96/97% và lấy CI cao. Bỏ một cụm thì SL tụt dưới mức hứa và bị phạt.

### 9.4 Cái giá của "cao nhất" (biết trước, không phải để chặn)

- **Không còn biên SL.** F&G giao 96,00% đúng bằng mức hứa. Nếu game giao thấp hơn model: trượt 0,5 điểm → 9,19%; 1 điểm → 7,86%; 1,5 điểm → 6,53%.
- **Dựa vào ước lượng:**
  - Tác dụng của intake 1 ngày lên availability (cộng vào lead time).
  - Reliability của NCC khi hạ cam kết (cam kết − 2,7 điểm, hoặc R1 thật − mức hạ).
  - Độ lệch ngày giao theo window.
- **Chưa có chi phí trong model:**
  - Chi phí đổi máy trộn (model = €0).
  - Deadline muộn (giờ kho TP).
  - Orange quality Middle (game hủy thành phẩm không đạt vị).
- **Bản `full` (cho hạ quality nước ép xuống Poor) ra 11,26%** (+0,55), nhưng phần thêm nằm hoàn toàn ở chỗ model không có số. Hạ quality Orange 1 bậc chỉ bớt ~0,8% CI (~€3k trên ~€370k tiền cam). Chỉ cần game hủy hơn ~0,3% thành phẩm vì sai vị là đã lỗ. Không khuyến nghị.

### 9.5 Nhập game

1. Từng khách / NCC: nhập đúng tổ hợp, bấm Calculate, so CI với bảng 9.2. **Lệch > 0,001 thì dừng.** Khớp thì bấm Deal.
2. Đổi NCC: Orange → Medina, Mango → Tampa (chọn trong supplier market).
3. Nhập SC + Ops theo 9.2 (máy trộn MegaChurn 20, intake 1 ngày).
4. Mở web simulator để kiểm ROI: dán patch hoặc đồng bộ nhóm.

---

## 10. Bản CHỐT 30/11: M1 window hẹp + PET lot 0,3 (người dùng chốt "ROI cao và sát game nhất")

Patch: `notes/round2_M1_patch.json` (đã sửa). Bảng điền: `notes/round2_bang_dien.md` (cột M1). Bộ M1 gốc ở mục 9.2 vẫn giữ để tham khảo.

### 10.1 Đổi so với M1 mục 9.2

| Ô | M1 gốc | **Chốt** | CI bảng game |
|---|---|---|---|
| Pack (Mono) window | 1 week | **4 hours** | 0,9768 → **0,9828** |
| PET (Philyp) window | 2 days | **1 day** | 1,0094 → **1,0118** |
| Orange (Medina) window | 2 days | **4 hours** | 1,0147 → **1,0201** (= CI niêm yết Medina; HANDOFF cũ ghi nhầm 1,0171 — đó là CI của 1 day) |
| Vitamin C (SYI) window | 1 week | **4 hours** | 1,0378 → **1,0408** |
| Mango (Tampa) window | 1 week | 1 week (giữ: 4 hours đắt, CI 0,9887) | 0,9621 |
| SC: PET lot size | 0,25 | **0,3** | |

Mọi CI ở trên đều đã đo trong game (4 hours / 1 day ở đây là điều kiện gốc của hợp đồng R1 hoặc niêm yết), không có ô ước lượng.

### 10.2 Vì sao chọn bản này (số model, `scripts/eval.ts`)

| Hệ số window (`COEFFS.deliveryWindowSpread`, chưa xác minh) | M1 gốc (có số thực tế / để trống) | **Chốt** (có / trống) |
|---|---|---|
| ×0 (window không ảnh hưởng) | 10,69 / 10,52% | 10,61 / 10,44% |
| ×1 (đang dùng) | 10,71 / 10,29% | **10,61 / 10,44%** |
| ×1,5 | 8,43 / 8,26% | 10,62 / 10,45% |
| ×2 | 7,48 / 7,30% | 10,20 / 10,02% |
| ×3 | 2,52 / 2,30% | 7,76 / 7,59% |

- Biên SL (×1): F&G 96,31 / LAND 96,58 / Dom 97,80 so với hứa 96 / 96 / 97, tức là biên 0,31 / 0,58 / 0,80 điểm (M1 gốc: 0,00 / 0,32 / 0,43).
- Đổi khoảng 0,1 điểm lấy việc không sụp nếu game làm lệch ngày giao mạnh hơn giả định. Biên SL bằng window hẹp rẻ hơn bằng SL hứa số lẻ: F&G hứa 95,7 cho biên 0,3 điểm nhưng mất 0,17 điểm ROI.

### 10.3 PET lot size 0,3 (kiểm sau buổi mentor 30/11)

- **Luật game:** "Lot size NL tính bằng tuần và có thể bị trade unit làm vượt"; trade unit = đơn vị đặt nhỏ nhất, đặt theo bội số. Số R1 xác nhận: cỡ đơn PET trung bình 527.683 = 18,07 xe FTL (27 pallet × 1.080). Model R1: 18,00 xe, 2,62 tuần, khớp game.
- 1 xe FTL PET = 29.160 chai ≈ **0,15 tuần** nhu cầu, nên lot 0,25 hay 0,3 vẫn là khoảng 5 xe/lần, không bị đẩy lên 4 tuần. (Mentor nói "làm tròn lên khoảng 4 tuần": đúng với **Pack**, vì 1 xe FTL Pack = 518.400 ≈ 4,05 tuần, nên Pack lot 3 thực tế là 4,05 tuần. Model đã tính.)
- Rủi ro thật: model cộng vào mỗi đơn một phần cố định (PET ≈ 0,42 tuần, hiệu chỉnh R0, kiểm ở lot 4 và lot 2). Ở lot < 1 chưa kiểm được. So 4 trường hợp (phần cộng thêm có / không × window ×1 / ×2):

| PET lot | có, ×1 | có, ×2 | không, ×1 | không, ×2 |
|---|---|---|---|---|
| 0,25 | 10,61 | 10,20 | 10,66 | 10,09 |
| **0,3** | **10,61** | **10,20** | **10,73** | **10,25** |
| 0,5 | 10,38 | 10,00 | 10,69 | 10,25 |
| 1 | 9,98 | 9,61 | 10,25 | 9,88 |

  → 0,3 bằng hoặc hơn cả 0,25 lẫn 0,5 ở cả 4 trường hợp. Ngoài ra 0,3 chỉ có 1 chữ số thập phân, ít rủi ro nhập sai hơn 0,25. Khi nhập phải kiểm ô hiện đúng 0,3.

### 10.4 Kết quả model bản chốt (×1, có số thực tế NCC)

ROI **10,61%** (web để trống số thực tế: 10,44%); OP €385.674; Investment €3.634.261; doanh thu €2.684.490; adherence 91,9%; availability NL ≥ 99,6%; không có cảnh báo đỏ.

### 10.5 Rủi ro còn lại (không đổi so với M1 gốc)

- Tác dụng của intake 1 ngày; reliability NCC khi hạ cam kết (ước lượng); phí đổi máy trộn = 0 trong model; deadline 20.00 chưa có giờ kho TP; Orange quality Middle.
- **Obsolete C-power cao:** C-power 1L khoảng 10%, C-power PET khoảng 8% (interval 15 ngày, tuổi tồn tối đa 5,5 tuần, vượt mức cho phép 5,0). Mentor khuyên tổng obsolete 3–4%. Chưa đổi, chờ người dùng quyết.
- Model lệch nhỏ ở Vitamin C: model đặt 2 IBC/lần, game R1 trung bình 1,13 IBC (phần cộng thêm hiệu chỉnh từ Drum R0). Tiền rất nhỏ, chưa sửa.

---

## 11. Bản CHỐT CUỐI 30/11 (tối): "M1-MQ" — máy trộn khóa Fruitmix MQ

**Phát hiện trong game:** tab Operations → mixing ở Round 2 chỉ có **Fruitmix MQ** (không chọn được MegaChurn 20). Intake và bottling chỉnh được (người dùng xác nhận). Purchasing đã Deal 5 hợp đồng theo mục 10 (ảnh game: Tampa CI 0,9621 / 91% / 1 week; SYI CI 1,0408 / 93% / 4 hours).

### 11.1 Tính lại

- Mục 10 + Fruitmix MQ: **10,38%** (−0,23). MQ không nghẽn: dùng 51% công suất, mẻ TB 10.653 L, không mẻ nào dưới mẻ tối thiểu 8.000 L.
- Tối ưu lại với máy trộn khóa (script tạm, giống `scripts/maxroi.ts` nhưng bỏ nước đi đổi máy trộn): bản ROI tối đa 11,11% nhưng không bền (hệ số window ×2 còn 9,03%; F&G không còn biên SL; PET quality Poor). Bản tối ưu theo **ROI thấp nhất giữa hệ số window ×1 và ×2** cho B = 10,55%.
- Đổi Purchasing của B (Pack 2 days, PET High 4 hours, AIL thay SYI, Tampa 88%) chỉ đáng ±0,02 điểm → **giữ nguyên 5 hợp đồng đã Deal**. Tối ưu lại SC + Ops với Purchasing và máy trộn khóa → bản chốt.

### 11.2 Đổi so với mục 10 (chỉ 5 ô)

| Phòng | Ô | Mục 10 | **Chốt cuối** |
|---|---|---|---|
| Operations | Máy trộn | MegaChurn 20 | **Fruitmix MQ** (giữ như R1) |
| Supply Chain | Pack safety stock | 3 | **2,5** |
| | Mango safety stock | 2 | **2,5** |
| | Vitamin C safety stock | 2 | **1** |
| | C-power 1L interval / safety stock | 15 / 2,5 | **13 / 2** |

Sales, Purchasing, phần Ops còn lại, các ô SC khác (kể cả PET lot 0,3): giữ như mục 10.

### 11.3 Kết quả model (ROI có nhập số thực tế NCC / để trống)

| Hệ số window | ×0 | ×1 | ×1,5 | ×2 | PET không có phần cộng thêm |
|---|---|---|---|---|---|
| Mục 10 + MQ | 10,38 / 10,21 | 10,38 / 10,21 | 10,39 / 10,22 | 9,96 / 9,78 | 10,51 |
| **Chốt cuối** | 10,54 / 10,37 | **10,54 / 10,37** | 10,54 / 10,37 | 10,55 / 10,38 | 10,66 |

- Biên SL F&G / LAND / Dom: 0,27 / 0,52 / 0,85 điểm. Obsolete 5,3% (C-power 1L giảm 10% → 5% nhờ interval 13 ngày). Adherence 91,9%. OP €376.192; Investment €3.569.743.
- Rủi ro còn lại như mục 10.5 (intake 1 ngày, reliability NCC ước lượng, deadline 20.00, Orange quality Middle). Phí đổi máy trộn: không còn (giữ MQ).
