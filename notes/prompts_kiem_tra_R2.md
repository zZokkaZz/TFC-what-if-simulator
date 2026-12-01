# Prompt kiểm tra Round 2 trên trang game (bản chốt cuối M1-MQ)

Mỗi phòng một prompt, dán cho Claude (bản có quyền dùng trình duyệt) **khi đang đăng nhập đúng vai trò phòng đó**. Số lấy từ `notes/round2_bang_dien.md` (cột M1), biên bản mục 11.

---

## Phần chung (đã có sẵn trong cả 4 prompt)

- CHỈ ĐỌC. Không bấm Calculate, Deal, Terminate, Negotiate, Save. Nếu phải bấm Edit mới thấy số thì xem xong bấm Cancel / đóng, không lưu.
- Game hiển thị số kiểu Anh (dấu chấm thập phân): 0.9621 = 0,9621; 96.0% = 96%.
- Trả về bảng: Ô | Mong đợi | Game đang hiện | ĐÚNG / SAI. Cuối cùng liệt kê riêng các ô SAI.

---

## 1. Purchasing

```text
Bạn đang ở trang game The Fresh Connection, vai trò Purchasing, Round 2 (CURRENT). Nhiệm vụ: CHỈ ĐỐI CHIẾU, không sửa gì.
Luật: không bấm Calculate, Deal, Terminate, Negotiate, Save. Nếu phải bấm Edit mới thấy số thì xem xong bấm Cancel. Số trong game dùng dấu chấm thập phân.

Vào Purchasing → tab "agreements". Với 5 nguyên liệu, đọc các ô đang hiện và so với bảng mong đợi:

| Nguyên liệu | Nhà cung cấp | Contract index | Quality | Transport | Payment term (weeks) | Trade unit | Agreed delivery reliability | Delivery window |
|---|---|---|---|---|---|---|---|---|
| Pack 1 liter | Mono Packaging Materials | 0.9828 | High | Truck | 8 | FTL | 90.0% | 4 hours |
| PET | Philyp Jones Plastics | 1.0118 | Middle | Truck | 8 | FTL | 93.0% | 1 day |
| Orange | Medina Portogal | 1.0201 | Middle | Truck | 8 | Tank | 91.0% | 4 hours |
| Mango | Tampa Fruits | 0.9621 | Middle | Boat | 8 | IBC | 91.0% | 1 week |
| Vitamin C | SYI | 1.0408 | High | Truck | 8 | IBC | 93.0% | 4 hours |

Contract index lệch quá 0.001 thì ghi SAI. Kiểm thêm: không còn hợp đồng cũ nào (Miami Oranges, NO8DO Mango) đang hoạt động song song.

Sau đó vào tab "kpis". Ô ROI (%) phải được tick (bắt buộc). Ngoài ROI phải tick ĐÚNG 3 ô sau và không tick ô nào khác:
- Days payable outstanding
- Utilization rate tank yard
- Make cycle time (weeks)
Liệt kê mọi ô đang tick.

Trả về bảng: Ô | Mong đợi | Game đang hiện | ĐÚNG / SAI. Cuối cùng liệt kê riêng các ô SAI.
```

---

## 2. Sales

```text
Bạn đang ở trang game The Fresh Connection, vai trò Sales, Round 2 (CURRENT). Nhiệm vụ: CHỈ ĐỐI CHIẾU, không sửa gì.
Luật: không bấm Calculate, Deal, Terminate, Negotiate, Save. Nếu phải bấm Edit mới thấy số thì xem xong bấm Cancel. Số trong game dùng dấu chấm thập phân.

Vào Sales, mở hợp đồng từng khách hàng, đọc các ô đang hiện và so với bảng mong đợi:

| Khách | Contract index | Service level type | Service level | Shelf life | Order deadline | Trade unit | Payment term (weeks) | Promotional pressure | Promotion horizon |
|---|---|---|---|---|---|---|---|---|---|
| Food & Groceries | 1.0199 | Order lines | 96% | 75% | 20.00 | Pallet | 2 | Middle | Short |
| LAND Market | 0.9668 | Order lines | 96% | 75% | 20.00 | Pallet | 2 | Middle | Short |
| Dominick's | 1.0448 | Order lines | 97% | 75% | 20.00 | Pallet layer | 2 | Middle | Short |

Contract index lệch quá 0.001 thì ghi SAI.
Kiểm thêm: Shortage rule = Customer priority, thứ tự Food & Groceries > LAND Market > Dominick's.

Sau đó vào tab "kpis". Ô ROI (%) phải được tick (bắt buộc). Ngoài ROI phải tick ĐÚNG 3 ô sau và không tick ô nào khác:
- Service level outbound order lines
- Days sales outstanding
- Shelf life customer (%)
Liệt kê mọi ô đang tick.

Trả về bảng: Ô | Mong đợi | Game đang hiện | ĐÚNG / SAI. Cuối cùng liệt kê riêng các ô SAI.
```

---

## 3. Supply Chain

```text
Bạn đang ở trang game The Fresh Connection, vai trò Supply Chain, Round 2 (CURRENT). Nhiệm vụ: CHỈ ĐỐI CHIẾU, không sửa gì.
Luật: không bấm Calculate, Save. Nếu phải bấm Edit mới thấy số thì xem xong bấm Cancel. Số trong game dùng dấu chấm thập phân.

Tab "component" (đơn vị: tuần):

| Nguyên liệu | Safety stock | Lot size |
|---|---|---|
| Pack 1 liter | 2.5 | 3 |
| PET | 1.5 | 0.3 |
| Orange | 2 | 0.5 |
| Mango | 2.5 | 3 |
| Vitamin C | 1 | 4 |

Chú ý PET lot size phải đúng 0.3 (không phải 0.25 hay 0.2).

Tab "production": Frozen period = 3 tuần.
Tab "product" (production interval tính bằng ngày, safety stock tính bằng tuần):

| Sản phẩm | Production interval | Safety stock |
|---|---|---|
| Fressie Orange 1 liter | 7 | 2.5 |
| Fressie C-power 1 liter | 13 | 2 |
| Fressie Mango 1 liter | 10 | 2 |
| Fressie Orange PET | 7 | 2 |
| Fressie C-power PET | 15 | 2.5 |
| Fressie Mango PET | 10 | 2.5 |

(Tên sản phẩm trong game có thể khác chút, ví dụ "Orange 1L", so theo vị và loại bao bì.)

Sau đó vào tab "kpis". Ô ROI (%) phải được tick (bắt buộc). Ngoài ROI phải tick ĐÚNG 3 ô sau và không tick ô nào khác:
- Availability components (%)
- Stock components (weeks)
- Stock products (weeks)
Liệt kê mọi ô đang tick.

Trả về bảng: Ô | Mong đợi | Game đang hiện | ĐÚNG / SAI. Cuối cùng liệt kê riêng các ô SAI.
```

---

## 4. Operations

```text
Bạn đang ở trang game The Fresh Connection, vai trò Operations, Round 2 (CURRENT). Nhiệm vụ: CHỈ ĐỐI CHIẾU, không sửa gì.
Luật: không bấm Calculate, Save. Nếu phải bấm Edit mới thấy số thì xem xong bấm Cancel.

Tab "inbound":
- Raw materials warehouse: pallet locations 500, permanent employees (FTE) 2, intake time 1 ngày.
- RM inspection: TẮT cho cả 5 nhà cung cấp (Mono Packaging Materials, Philyp Jones Plastics, Medina Portogal, Tampa Fruits, SYI).

Tab "mixing": mixer = Fruitmix MQ.

Tab "bottling": bottling line Swiss Fill 2; number of shifts 2; preventive maintenance = A little; breakdown training = Yes; SMED = Yes; Increase speed = Yes.

Tab "outbound": Finished goods warehouse pallet locations 1100, permanent employees (FTE) 3.

Sau đó vào tab "kpis". Ô ROI (%) phải được tick (bắt buộc). Ngoài ROI phải tick ĐÚNG 3 ô sau và không tick ô nào khác:
- Source cycle time (weeks)
- Tanks overflow (%)
- Obsolete products (%)
Liệt kê mọi ô đang tick.

Trả về bảng: Ô | Mong đợi | Game đang hiện | ĐÚNG / SAI. Cuối cùng liệt kê riêng các ô SAI.
```
