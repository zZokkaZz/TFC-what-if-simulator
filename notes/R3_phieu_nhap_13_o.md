# PHIẾU NHẬP ROUND 3, BẢN 13 Ô (ĐỀ NGHỊ, CHỜ CEO CHỐT)

> **Chưa ai nhập theo phiếu này khi CEO chưa nói "chốt".** Phiếu đã chốt trước đó là bản 9 ô (`R3_phieu_nhap.md`).
> ROI kỳ vọng [model]: bộ 13 ô **khoảng 35%**, tình huống xấu nhất đã tính trước là 33,75%. Bộ 9 ô 32,2%, xấu 30,3%. Để nguyên như đang nhập 29,6%.
> **Đây là số đoán, không phải lời hứa.** Lúc nộp Round 2 web đoán 32,25% mà thật ra 29,38%. Web đã sửa và neo lại vào số thật Round 2, nhưng nếu lần này vẫn đoán cao như thế thì bộ 13 ô ra khoảng 32%. Tin thứ tự các bộ hơn là tin con số.
> Cột "Đang là" và chỉ số giá là số [game] đọc ngày 19–22/12. ROI là [model].
> **Không ai bấm Calculate chung của round: đó là nộp bài.** Nút Calculate trong form Negotiate chỉ tính lại giá, bấm được.
> **Không bấm Terminate** ở trang hợp đồng: bấm là hủy hợp đồng.

## Đổi gì so với phiếu 9 ô

| Ô | Đang là | Phiếu 9 ô | **Phiếu 13 ô** | Vì sao |
|---|---|---|---|---|
| **Số ca dây chuyền** | 4 | 4 | **3** | Máy đang chạy không 40 giờ mỗi tuần. Bớt €80.000 lương, thêm khoảng €22.000 làm thêm giờ |
| SAVE: Order deadline | 20.00 pm | 17.00 pm | **12.00 pm** | Khách chốt 20.00 bị giao kém nhất ở cả 5 vòng |
| SAVE: Service level | 96% | 95% | **giữ 96%** | Chốt 12.00 thì giao khoảng 97,7%, không cần hạ hứa |
| SAVE: Promotion horizon | Long | Middle | **giữ Long** | Middle mất 0,3 điểm ROI, xấu thì mất 0,8 |
| Convi: Service level | 97% | 97% | **98%** | Hai vòng qua giao 99,1% và 98,4% |
| Convi: Promotion horizon | Middle | Middle | **Long** | Biết trước khuyến mãi 7 tuần thay vì 4 tuần |
| Shortage rule | Proportional | Proportional | **Customer priority** | Thiếu hàng thì giao đủ cho SAVE trước |
| Mango 1 liter | 1.8 tuần / 14 ngày | 2.1 / 14 | **3.0 / 10** | Mã nhỏ, tính dòng đơn bằng mã lớn, thêm đệm rất rẻ |
| C-power PET | 2.0 tuần / 15 ngày | 2.5 / 15 | **3.0 / 10** | Như trên |

Bốn ô còn lại **giống phiếu 9 ô**: Squeeze 83%, Orange 1 liter 2.5, Orange PET 1.7, kho Conventional.

## 1. Operations

### 1a. bottling > TopSpeed 1 > Line settings > Edit

| Ô | Đang là | Đổi thành |
|---|---|---|
| Number of shifts | 4 | **3** |

- **SMED, Increase speed, Solve breakdowns training phải còn bật**, Preventive maintenance vẫn "A little". Ở 3 ca mà lỡ tắt Increase speed thì mất 1,1 điểm ROI, xấu thì mất 2,6.
- Lưu xong mở **Production interval tool**: Utilization rate phải từ 67% lên **80%** [game, đội đã bấm thử]. Khi Supply Chain nhập xong phần của mình thì khoảng 81%.
- Dây chuyền, máy trộn, kho nguyên liệu (400 chỗ, 2 FTE, intake 3 ngày), bốn ô kiểm hàng đang bật: **giữ nguyên**.

### 1b. outbound > DC Netherlands

| Ô | Đang là | Đổi thành |
|---|---|---|
| Outsource finished goods warehouse | None | **Conventional** |

- Ô pallet locations (1.425) và FTE (3) sẽ biến mất: đúng, vì không còn kho thành phẩm riêng.
- Biểu phí game: €1,30 mỗi pallet mỗi ngày, nhận €1,25 mỗi pallet, xuất €3,00 mỗi dòng đơn, hủy €2,50 mỗi lô.
- **Thấy thêm loại phí nào khác thì dừng, chụp màn hình, báo lại trước khi Save.** Thuê chỉ lợi khoảng €25.000 mỗi round, nên thêm một loại phí lạ là có thể hết lời. Cũng xem phí tính theo **ngày làm việc (130)** hay ngày lịch: tính từ 147 ngày trở lên là hết lời, khi đó chọn None.
- Nếu màn hình ghi rõ thuê kho thì đơn chốt muộn **không còn bị trễ**, báo lại: khi đó SAVE giữ 20.00 được thêm khoảng 0,6 điểm. Không thấy ghi thì vẫn đổi SAVE sang 12.00.

## 2. Sales

### 2a. agreements > SAVE > Negotiate

| Ô | Đang là | Đổi thành |
|---|---|---|
| Order deadline | 20.00 pm | **12.00 pm** |
| Service level | 96% | **để 96%** |
| Promotion horizon | Long | **để Long** |

Bấm Calculate trong form. Contract index phải ra **0,9843** (đang 0,9933). Lệch hơn 0,001 thì Cancel và báo lại. Đúng thì Deal.

> Ai đã nhập theo phiếu 9 ô (95%, Middle, 17.00) thì trả 95% về 96% và Middle về Long.

### 2b. agreements > Convi > Negotiate

| Ô | Đang là | Đổi thành |
|---|---|---|
| Service level | 97% | **98%** |
| Promotion horizon | Middle | **Long** |

Contract index phải ra **1,0582** (đang 1,0432). Order deadline của Convi vẫn 12.00 pm. Promotional pressure vẫn Heavy.

### 2c. Sales > ord.mgmt. > Edit

1. Shortage rule: đổi Proportional thành **Customer priority**.
2. Ô xếp thứ tự khách chỉ hiện ra sau khi chọn Customer priority. Xếp **SAVE 1, Convi 2, Super 3**.
3. Không thấy chỗ xếp thứ tự thì **Cancel, chụp màn hình, báo lại**. Đừng để thứ tự mặc định.

Super giữ nguyên mọi ô (96%, 17.00 pm, chỉ số giá 1,0492).
**Forecasting: để 0% cả 6 sản phẩm.** Weekly demand của Round 3 đã gồm phần khuyến mãi. (Round 2 mình để +5% trong khi nhu cầu thật +6,6 đến +7,2%, nên forecast thiếu 1,5–2,1% ở cả 6 mã [game].)

## 3. Purchasing: agreements > Squeeze (Orange) > Negotiate

| Ô | Đang là | Đổi thành |
|---|---|---|
| Agreed delivery reliability | 85% | **83%** |
| VMI with suppliers | tắt | **để tắt** |

Contract index phải ra **0,9171** (đang 0,9311). Đúng thì Deal. Bốn nhà cung cấp còn lại giữ nguyên.

## 4. Supply Chain: product

| Sản phẩm | Safety stock (weeks): đang là | Đổi thành | Production interval (days): đang là | Đổi thành |
|---|---|---|---|---|
| Fressie Orange 1 liter | 3.1 | **2.5** | 3 | giữ 3 |
| Fressie Orange PET | 2.1 | **1.7** | 6 | giữ 6 |
| Fressie Orange/Mango 1 liter | 1.8 | **3.0** | 14 | **10** |
| Fressie Orange/C-power PET | 2.0 | **3.0** | 15 | **10** |

Hai sản phẩm còn lại giữ nguyên: Orange/C-power 1 liter 2.1 tuần / 6 ngày, Orange/Mango PET 2.0 tuần / 10 ngày.
Frozen period giữ **3**. Nguyên liệu giữ nguyên; kiểm Orange vẫn 4.8 và 0.5.

**Tự kiểm bằng Production interval tool của game** (nhập 3 / 10 / 6 / 6 / 10 / 10 theo thứ tự Orange 1L, Mango 1L, C-power 1L, Orange PET, C-power PET, Mango PET): Total time phải khoảng **97,0 giờ** (đang 96,2). Lệch hơn 1 giờ thì báo lại.

## 5. Nhập vào web thì ROI chạy thế nào

Số bấm thật trên web bản mới, từng ô một. Bộ này **không có bước nào làm ROI tụt giữa chừng**.

| Bước | Ô | ROI trên web |
|---|---|---:|
| 0 | Nạp "R3 đang nhập" | 29,81% |
| 1 | SAVE chốt 12.00 | 30,94% |
| 2 | Convi hứa 98% | 31,15% |
| 3 | Convi horizon Long | 31,32% |
| 4 | Customer priority | 31,52% |
| 5 | Thứ tự SAVE, Convi, Super | 31,66% |
| 6 | Squeeze 83% | 31,86% |
| 7 | Orange 1 liter 2.5 | 32,78% |
| 8 | Orange PET 1.7 | 32,97% |
| 9 | Mango 1 liter đệm 3.0 | 33,05% |
| 10 | Mango 1 liter 10 ngày | 33,19% |
| 11 | C-power PET đệm 3.0 | 33,22% |
| 12 | C-power PET 10 ngày | 33,34% |
| 13 | Kho Conventional | 33,90% |
| 14 | 3 ca | **35,42%** |

(14 bước vì luật ưu tiên trên web gồm hai thao tác: bật luật, rồi xếp thứ tự.)

**Web bản chung hiện còn là bản cũ.** Nhập đủ bộ này nó chỉ hiện 28,69%, vì nó tính sai số ca và chưa hiểu giờ chốt đơn. Chỉ đối chiếu con số 35,42% sau khi bản mới đã gộp vào bản chung.

## 6. Kiểm lần cuối trước khi nộp

1. Mở lại từng trang, đối chiếu đủ 13 ô, cộng hai ô "giữ" của SAVE (96%, Long).
2. Ba chỉ số giá: SAVE **0,9843** · Convi **1,0582** · Squeeze **0,9171**.
3. Production interval tool: khoảng **97,0 giờ, 81%**. **Từ 104 giờ (87%) trở lên thì quay về 4 ca** (mục 7).
4. Sales mở menu Reports, tìm **Market forces sales** hoặc chữ **volume factor**. Hai vòng trước không có. **Nếu có và ghi thị phần tăng thì dừng, chụp màn hình, báo lại:** phải nâng forecast trước, không thì 3 ca lỗ nặng.
5. SMED, Increase speed, training vẫn bật.
6. CEO tự quyết giờ nộp.

## 7. Nếu phải quay về 4 ca

Đổi **hai** ô so với phiếu này, còn lại y nguyên:

| Ô | Phiếu 13 ô | Quay về 4 ca |
|---|---|---|
| Number of shifts | 3 | **4** |
| SAVE: Service level | 96% | **97%** (4 ca giao SAVE khoảng 98,2%, giữ được lời hứa). Contract index phải ra **1,0008** |

Web khi đó hiện 34,39%.

| [model] | 3 ca (đề nghị) | 4 ca, SAVE 97% |
|---|---:|---:|
| ROI trung bình 10 tình huống | **35,0%** | 34,1% |
| Xấu nhất trong 10 tình huống | **33,75%** | 32,68% |
| Bốc ngẫu nhiên, các cú sốc đi cùng nhau: trung bình | **35,5%** | 34,4% |
| Bốc ngẫu nhiên, các cú sốc đi cùng nhau: mốc 5% xấu nhất | 32,2% | 32,0% |
| Bốc ngẫu nhiên, các cú sốc đi cùng nhau: 3 ca hơn | **95% số lần** | |

- Ba dòng cuối: 2.800 lần bốc, cỡ cú sốc đo từ Round 1 và Round 2. Cho cú sốc to hơn hẳn mức đã thấy (giờ máy cao hơn dự tính 2% ± 4%) thì 3 ca vẫn hơn 85% số lần, nhưng khi thua thì thua trung bình 1,8 điểm.
- **Cái giá của 3 ca:** máy phải chạy nhiều hơn dự tính từ khoảng 9%, hoặc nhu cầu tăng thật từ 5% mà forecast không tăng theo, thì 4 ca mới đúng. Hai vòng qua model đoán dư giờ máy 0,3% và 1,3%, và nhu cầu nền không đổi qua ba vòng [game].

## 8. Một ô hai bên còn khác nhau: Convi 98% hay 97%

ChatGPT muốn giữ 97% cho chắc. Tôi đề nghị 98%. **Hai mức chỉ chênh 0,10–0,17 điểm, dưới ngưỡng hòa 0,2.** 98% hơn ở 81–94% số lần; khi thua thì thua nhiều nhất 0,44 điểm. Convi được giao trên 97,67% là 98% có lời; Round 1, 2 thật giao 99,1% và 98,4% [game].
