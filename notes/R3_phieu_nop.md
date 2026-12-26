# PHIẾU NHẬP CUỐI ROUND 3 (CEO chốt 25/12/2026)

> **ĐÃ NỘP ĐÚNG 15 Ô. KẾT QUẢ THẬT [game]: ROI 34,68%, hạng 1 vòng này, hạng 2 tổng (30,89%, đội đầu 30,90%).** Mổ xẻ: `OFFICIAL_R3_ANALYSIS.md`.
> **14 ô đúng, 1 ô sai: Outsource finished goods warehouse.** Câu "không có phí riêng" bên dưới là đọc sai: game tính thêm €61.356 xử lý hàng. Đáng lẽ để None, khoảng 1.300 chỗ, 3 người; ROI khi đó 35,3–35,6% [suy luận].
> KPI thật: Raw material 29,41% · Rejection 2,85% · Availability 99,89% · Production costs 12,51% · Plan adherence 91,54% · Capacity loss 0,17 · Revenue €4.419.703 · Profit 28,97% · Shelf life 84,88% · Stock components €182.604 · Stock products €216.623 · Stock costs 7,52% (có gồm phí chỗ của kho thuê, không gồm phí xử lý hàng).
> Phần dưới giữ nguyên như lúc nộp.

> Bộ máy đọc: `notes/R3_chot_nop.json`. Đúng bộ 15 ô ở `R3_phieu_nhap_15_o.md`, chỉ thay ô "SAVE chốt đơn 12.00" bằng "bật VMI cho SAVE" (mục 10 file đó).
> ROI [model]: web 36,25% · trung bình 10 tình huống 35,87% · xấu nhất 34,53%. Để nguyên như đang nhập: 29,62% | 28,54%. Round 2 web đoán cao hơn thật 2,9 điểm; lặp lại thì còn khoảng 33%.
> **Không ai bấm Calculate chung của round: đó là nộp bài, chỉ CEO bấm.** Calculate trong form Negotiate chỉ tính giá; đúng số thì bấm Deal để lưu. **Không bấm Terminate.**

**Tình trạng 25/12/2026, chiều: ĐÃ NHẬP ĐỦ 15/15 Ô**, soát theo ảnh màn hình CEO gửi (lần đầu sai hai ô: Convi promotion horizon và safety stock Orange/C-power PET, đã sửa). Các ô khác giữ đúng số Round 2. Production interval tool ra **96,9 giờ, 81%** (chạy 80,7 · đổi vị 11,2 · đổi cỡ 5,1) [game]. **Chưa biết CEO đã bấm nộp chưa.** **Mục Outsourcing đã đọc 25/12: Conventional không có phí riêng nào ngoài biểu phí đã tính, giữ Conventional** (chỉ MCC mới có thêm phí chuẩn bị pallet). Game không ghi "mỗi ngày" có tính cuối tuần không: tính ngày làm việc thì thuê kho hơn không thuê 0,69 điểm (35,87 so với 35,18), tính cả cuối tuần thì thua 1,35 điểm (33,83) [model]; bằng chứng nghiêng hẳn về ngày làm việc (11 trên 12 số phí tràn kho khớp 130 ngày, bãi tank thuê ngoài 5 ngày mỗi tuần).

**Xem trên web:** bấm nút **"Nạp phiếu nộp R3"** ở thanh trên, ROI phải hiện 36,25%. Trong chế độ nhóm nút này mở kịch bản riêng trên máy người bấm, không đổi bản chung của nhóm.

**"Đang là" = số Round 2.** Game bê nguyên quyết định Round 2 sang Round 3 (đội đã đối chiếu từng ô ngày 19–22/12), chỉ thêm vài ô mới đang tắt. Vì vậy chỉ sửa 15 ô dưới đây. Khác duy nhất là forecast: Round 2 để +5%, Round 3 game đang để 0%, **cứ để 0%**.

| Phòng | Ô trong game | Đang là | Đổi thành |
|---|---|---|---|
| Operations | bottling > TopSpeed 1 > Number of shifts | 4 | **3** |
| Operations | outbound > Outsource finished goods warehouse | None | **Conventional** (đã đọc mục Outsourcing 25/12: không có phí riêng) |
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

**Contract index phải ra:** Super 1,0852 · Convi 1,0582 · SAVE 0,9753 · Squeeze 0,9171. Cả bốn đã hiện đúng y như vậy trên game sau khi nhập, chiều 25/12 [game].

**Giữ nguyên:** mọi ô khác. Hay lỡ tay nhất: SMED, Increase speed, training phải còn bật; SAVE 96% và horizon Long; Convi hạn dùng 72%; frozen period 3; forecast 0% cả 6 sản phẩm; đệm nguyên liệu Pack 3.1, PET 1.4, Orange 4.8, Mango 4.0, Vitamin C 5.0.

## KPI của 4 phòng (tab `kpis` > Edit, tối đa 4 mỗi phòng, ROI khóa sẵn)

KPI không làm đổi ROI. Nó chỉ quyết định sau Round 3 mình được xem dải điểm của các đội khác ở chỉ số nào.

**Chỉ Operations phải bấm:** bỏ tick Breakdown capacity loss, tick **Capacity loss production**. Ba phòng kia giữ nguyên.

| KPI cần tick (cùng ROI) | Phòng | Round 2 thật [game] | Mong đợi Round 3 [model] |
|---|---|---:|---:|
| Raw material costs (%) | Purchasing | 30,49% | khoảng 29% |
| Rejection components (%) | Purchasing | 2,94% | khoảng 3% |
| Availability components (%) | Purchasing | 99,89% | khoảng 99,8% |
| Production costs (%) | Operations | 14,33% | khoảng 13% |
| Production plan adherence | Operations | 94,31% | khoảng 91%; thấp đi là đúng dự tính vì bỏ một ca |
| Capacity loss production | Operations | Round 2 không tick nên game không hiện; tự tính 0,14 (đổi sản phẩm 10,3% + hỏng 3,7%). Round 1 game hiện 0,11, các đội 0,2264–0,1059 | khoảng 0,18; cao lên là đúng dự tính vì bỏ một ca (đổi sản phẩm 16,3 + hỏng 5,3 giờ trên 120 giờ) |
| Revenue (customer) | Sales | €4.311.516 | khoảng €4,4 triệu |
| Profit (%) | Sales | 25,26% | khoảng 30%; lệch như Round 2 thì khoảng 28% |
| Shelf life customer (%) | Sales | 85,84% | model không tính |
| Stock components (value) | Supply Chain | €186.529 | khoảng €188 nghìn |
| Stock products (value) | Supply Chain | €230.234 | khoảng €193 nghìn |
| Stock costs (%) | Supply Chain | 6,96% | không đoán được: chưa biết game ghi phí kho thuê vào dòng nào |

Vì sao đổi ô đó: Breakdown capacity loss hiện 0 cả 5 vòng và không có dải so sánh, dù Round 2 máy hỏng thật 5,3 giờ mỗi tuần. Game để trống ô này.

Vì sao chọn Capacity loss production: CEO nhắc đừng để lại một KPI trống như Round 2. Ô này Round 1 đã hiện đủ số đội mình và dải các đội, và gồm luôn phần hỏng máy. Lúc đầu phiếu ghi Utilization rate bottling lines, nhưng đội chưa tick ô đó lần nào nên không biết nó có hiện số không; mức dùng máy của mình tự tính được từ báo cáo dây chuyền. Lỡ tick Utilization rồi thì để cũng được.

Cả 12 ô trên đều đã từng hiện số trong game chính thức. Service level và Obsolete products có sẵn ở trang My Company nên không tốn ô.

**CEO kiểm trước khi nộp:** đủ 15 ô · bốn contract index · Production interval tool khoảng 97 giờ, 81%.

| Thấy gì | Thì làm gì | ROI còn (TB \| xấu nhất) |
|---|---|---|
| Mục Outsourcing có phí riêng trên €2,26 mỗi pallet, hoặc phí tính theo ngày lịch | Outsource để None, 1.250 chỗ, 3 FTE | 35,18 \| 33,89 |
| Production interval tool từ 104 giờ trở lên | Về 4 ca, SAVE service level 97% (contract index SAVE 0,9918) | 34,82 \| 33,27 |
| Không bật được VMI cho SAVE | SAVE chốt đơn 12.00 (contract index 0,9723) | 35,93 \| 34,68 |
