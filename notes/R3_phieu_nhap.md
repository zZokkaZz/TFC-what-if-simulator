# PHIẾU NHẬP ROUND 3 (bản nháp, chờ CEO chốt)

> 9 ô. Hai mô hình đã phản biện nhau ba vòng, sau đó bỏ thêm ô VMI (lý do ở cuối).
> Cột "Đang là" và chỉ số giá từng ô là số [game] đọc ngày 19–22/12. ROI là [model].
> **Không ai bấm Calculate chung của round: đó là nộp bài.** Nút Calculate nằm trong form Negotiate chỉ tính lại giá, bấm được.
> **Không bấm Terminate** ở trang hợp đồng: bấm là hủy hợp đồng.

## 1. Sales: agreements > SAVE > Negotiate

| Ô | Đang là | Đổi thành |
|---|---|---|
| Service level | 96% | **95%** |
| Order deadline | 20.00 pm | **17.00 pm** |
| Promotion horizon | Long | **Middle** |

Bấm Calculate trong form. Contract index phải ra **0,9808** (đang 0,9933). Lệch hơn 0,001 thì Cancel và báo lại. Đúng thì Deal. Super và Convi giữ nguyên.

## 2. Purchasing: agreements > Squeeze (Orange) > Negotiate

| Ô | Đang là | Đổi thành |
|---|---|---|
| Agreed delivery reliability | 85% | **83%** |
| VMI with suppliers | tắt | **để tắt** |

Bấm Calculate trong form. Contract index phải ra **0,9171** (đang 0,9311). Đúng thì Deal. Bốn nhà cung cấp còn lại giữ nguyên.

## 3. Supply Chain: product, ô Safety stock (weeks)

| Sản phẩm | Đang là | Đổi thành |
|---|---|---|
| Fressie Orange 1 liter | 3.1 | **2.5** |
| Fressie Orange PET | 2.1 | **1.7** |
| Fressie Orange/C-power PET | 2.0 | **2.5** |
| Fressie Orange/Mango 1 liter | 1.8 | **2.1** |

Production interval, frozen period, nguyên liệu: giữ nguyên. Kiểm Orange (nguyên liệu) vẫn là 4.8 và 0.5.

## 4. Operations: outbound > DC Netherlands

| Ô | Đang là | Đổi thành |
|---|---|---|
| Outsource finished goods warehouse | None | **Conventional** |

Ô pallet locations (1.425) và FTE (3) sẽ biến mất khỏi màn hình: đúng, vì không còn kho thành phẩm riêng. Biểu phí game: €1,30 mỗi pallet mỗi ngày, nhận €1,25 mỗi pallet, xuất €3,00 mỗi dòng đơn, hủy €2,50 mỗi lô.
**Thấy thêm loại phí nào khác thì dừng, báo lại trước khi Save.** Thuê chỉ lợi khoảng €27.000–39.000 mỗi round. Inflate PET bottles vẫn tắt.

## 5. Kiểm lần cuối trước khi nộp

1. Mở lại từng trang, đối chiếu đủ 9 ô.
2. Nhập 9 ô này vào web: ROI phải hiện **32,15%** (bộ cũ 29,76%).
3. CEO tự quyết giờ nộp.

## Vì sao không bật VMI với Squeeze

- [game] Bật VMI thì nhà cung cấp giữ tồn giữa lower limit và upper limit, **thay cho** safety stock và lot size mình đặt. Đội chưa thấy ô nhập hai giới hạn này trên màn hình.
- [model] Lời 0,06 điểm. Chỉ lời khi họ giữ đúng khoảng 4,8 tuần như mình đang đặt. Từ 3,5 đến 4,4 tuần thì hòa hoặc lỗ dưới 0,1; 2,5 tuần mất 1,7 điểm; 2 tuần mất 6,3 điểm. Cả 6 sản phẩm đều dùng cam.
- Được ít, mất nhiều, lại không tự điều khiển được: để tắt.
