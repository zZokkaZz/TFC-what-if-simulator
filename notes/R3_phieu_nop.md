# PHIẾU NHẬP CUỐI ROUND 3 (CEO chốt 25/12/2026)

> Bộ máy đọc: `notes/R3_chot_nop.json`. Đúng bộ 15 ô ở `R3_phieu_nhap_15_o.md`, chỉ thay ô "SAVE chốt đơn 12.00" bằng "bật VMI cho SAVE" (mục 10 file đó).
> ROI [model]: web 36,25% · trung bình 10 tình huống 35,87% · xấu nhất 34,53%. Để nguyên như đang nhập: 29,62% | 28,54%. Round 2 web đoán cao hơn thật 2,9 điểm; lặp lại thì còn khoảng 33%.
> **Không ai bấm Calculate chung của round: đó là nộp bài, chỉ CEO bấm.** Calculate trong form Negotiate chỉ tính giá; đúng số thì bấm Deal để lưu. **Không bấm Terminate.**

**Xem trên web:** bấm nút **"Nạp phiếu nộp R3"** ở thanh trên, ROI phải hiện 36,25%. Trong chế độ nhóm nút này mở kịch bản riêng trên máy người bấm, không đổi bản chung của nhóm.

**"Đang là" = số Round 2.** Game bê nguyên quyết định Round 2 sang Round 3 (đội đã đối chiếu từng ô ngày 19–22/12), chỉ thêm vài ô mới đang tắt. Vì vậy chỉ sửa 15 ô dưới đây. Khác duy nhất là forecast: Round 2 để +5%, Round 3 game đang để 0%, **cứ để 0%**.

| Phòng | Ô trong game | Đang là | Đổi thành |
|---|---|---|---|
| Operations | bottling > TopSpeed 1 > Number of shifts | 4 | **3** |
| Operations | outbound > Outsource finished goods warehouse | None | **Conventional** (đọc mục Outsourcing trong Info Center trước) |
| Supply Chain | Orange 1 liter: safety stock | 3.1 | **2.3** |
| Supply Chain | Orange/Mango 1 liter: safety stock | 1.8 | **3.0** |
| Supply Chain | Orange/Mango 1 liter: production interval | 14 | **10** |
| Supply Chain | Orange PET: safety stock | 2.1 | **1.7** |
| Supply Chain | Orange/C-power PET: safety stock | 2.0 | **3.0** |
| Supply Chain | Orange/C-power PET: production interval | 15 | **10** |
| Sales | Super > Shelf life | 72% | **76%** |
| Sales | Convi > Service level | 97% | **98%** |
| Sales | Convi > Promotion horizon | Middle | **Long** |
| Sales | SAVE > Shelf life | 72% | **68%** |
| Sales | SAVE > Collaboration projects > VMI | tắt | **bật** (game tự đặt chốt đơn 14.00) |
| Sales | ord.mgmt. > Shortage rule | Proportional | **Customer priority: SAVE 1, Convi 2, Super 3** |
| Purchasing | Squeeze (Orange) > Agreed delivery reliability | 85% | **83%** |

**Contract index phải ra:** Super 1,0852 · Convi 1,0582 · SAVE 0,9753 · Squeeze 0,9171. Super và Squeeze là số đội đã đo [game]; Convi và SAVE là cộng từng mục đã đo [game], chưa đo cả cụm.

**Giữ nguyên:** mọi ô khác. Hay lỡ tay nhất: SMED, Increase speed, training phải còn bật; SAVE 96% và horizon Long; Convi hạn dùng 72%; frozen period 3; forecast 0% cả 6 sản phẩm; đệm nguyên liệu Pack 3.1, PET 1.4, Orange 4.8, Mango 4.0, Vitamin C 5.0.

## KPI của 4 phòng (tab `kpis` > Edit, tối đa 4 mỗi phòng, ROI khóa sẵn)

KPI không làm đổi ROI. Nó chỉ quyết định sau Round 3 mình được xem dải điểm của các đội khác ở chỉ số nào.

**Chỉ Operations phải bấm:** bỏ tick Breakdown capacity loss, tick **Utilization rate bottling lines**. Ba phòng kia giữ nguyên.

| KPI cần tick (cùng ROI) | Phòng | Round 2 thật [game] | Mong đợi Round 3 [model] |
|---|---|---:|---:|
| Raw material costs (%) | Purchasing | 30,49% | khoảng 29% |
| Rejection components (%) | Purchasing | 2,94% | khoảng 3% |
| Availability components (%) | Purchasing | 99,89% | khoảng 99,8% |
| Production costs (%) | Operations | 14,33% | khoảng 13% |
| Production plan adherence | Operations | 94,31% | khoảng 91%; thấp đi là đúng dự tính vì bỏ một ca |
| Utilization rate bottling lines | Operations | chưa tick nên game chưa hiện; tự tính 69% (chạy 84,6 + đổi sản phẩm 14,9 trên 144 giờ) | khoảng 82% |
| Revenue (customer) | Sales | €4.311.516 | khoảng €4,4 triệu |
| Profit (%) | Sales | 25,26% | khoảng 30%; lệch như Round 2 thì khoảng 28% |
| Shelf life customer (%) | Sales | 85,84% | model không tính |
| Stock components (value) | Supply Chain | €186.529 | khoảng €188 nghìn |
| Stock products (value) | Supply Chain | €230.234 | khoảng €193 nghìn |
| Stock costs (%) | Supply Chain | 6,96% | không đoán được: chưa biết game ghi phí kho thuê vào dòng nào |

Vì sao chỉ đổi một KPI: Breakdown capacity loss hiện 0 cả 5 vòng, xem không biết thêm gì. Utilization cho biết các đội đầu bảng chạy máy căng tới đâu, đúng câu hỏi 3 ca hay 4 ca của Round 4. Service level và Obsolete products đã có sẵn ở trang My Company nên không tốn ô. Bộ này đủ cả 5 chỉ số người từng vô địch dặn theo dõi: có đủ nguyên liệu, mức dùng máy, hủy hàng, service level, đạt kế hoạch. Các KPI còn lại giữ để so được với Round 2.

**CEO kiểm trước khi nộp:** đủ 15 ô · bốn contract index · Production interval tool khoảng 97 giờ, 81%.

| Thấy gì | Thì làm gì | ROI còn (TB \| xấu nhất) |
|---|---|---|
| Mục Outsourcing có phí riêng trên €2,26 mỗi pallet, hoặc phí tính theo ngày lịch | Outsource để None, 1.250 chỗ, 3 FTE | 35,18 \| 33,89 |
| Production interval tool từ 104 giờ trở lên | Về 4 ca, SAVE service level 97% (contract index SAVE 0,9918) | 34,82 \| 33,27 |
| Không bật được VMI cho SAVE | SAVE chốt đơn 12.00 (contract index 0,9723) | 35,93 \| 34,68 |
