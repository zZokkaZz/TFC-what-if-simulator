# Prompt trích xuất dữ liệu Round 2 (1 tài khoản, 1 prompt)

Dùng với Claude chat có trình duyệt, đăng nhập 1 tài khoản (Round 2 đã "Read-only", xem được cả 4 phòng + Finance).
Model gợi ý: **Opus 5.5, effort High** (Medium dễ bỏ sót khi bảng dài). Phiên rất dài: nếu Claude báo hết ngữ cảnh / dừng giữa chừng, mở phiên mới, dán lại đúng prompt này kèm câu "TIẾP TỤC từ tab TIEN_DO", nó sẽ đọc tab TIEN_DO trong Sheet và làm tiếp.
Xong: Google Sheet → File → Download → .xlsx → upload lên repo tên `TFC Round 2.xlsx` ở thư mục gốc, báo Claude Code.

Tên tab giữ đúng mẫu `R1_*` của Round 1 (đổi thành `R2_*`) để script đọc dữ liệu dùng lại được.

```text
Bạn là người nhập liệu cực kỳ cẩn thận. Đây là dữ liệu thi thật, chỉ một số sai là cả phân tích sai. Nhiệm vụ: vào game The Fresh Connection (tài khoản đã đăng nhập sẵn), CHỈ ĐỌC, chép TOÀN BỘ kết quả ROUND 2 của cả 4 phòng (Purchasing, Operations, Sales, Supply Chain) và Finance vào Google Sheet này: <DÁN LINK GOOGLE SHEET>. Sau đó đối chiếu quyết định thực tế với bảng quyết định mong đợi ở cuối prompt.

==================== LUẬT BẮT BUỘC ====================
1. CHỈ ĐỌC. Không bấm Save, Calculate, Negotiate, Deal, Terminate, Submit, Edit-rồi-lưu. Không đổi bất kỳ ô nào. Round 2 đang "Read-only".
2. Ở thanh "Round" bên trái chọn 2 trước khi chép (KHÔNG chọn 3). Mỗi lần đổi màn hình, kiểm lại vẫn đang ở Round 2. Ô A1 mỗi tab: "Round 2 — <Phòng> > <tên màn hình/tab con>".
3. Chép NGUYÊN VĂN số trên màn hình: không làm tròn, không tính, không đổi đơn vị. Game dùng dấu phẩy ngăn nghìn, dấu chấm thập phân (67,394 / 0.2231) → nhập vào Sheet thành số 67394 / 0.2231. % nhập dạng % (96.1%). € bỏ ký hiệu, ghi số. Số âm giữ dấu trừ.
4. Ô trống trên game → để trống. Không đọc được → ghi "thiếu" và ghi lý do vào README. TUYỆT ĐỐI không đoán, không suy ra.
5. Giữ đúng tên cột/dòng tiếng Anh như game, đúng thứ tự. Dòng 2 mỗi tab là tiêu đề cột.
6. Nhãn bắt đầu bằng "=", "+", "-" (vd "- Penalty") phải gõ thêm dấu nháy ' ở đầu để Google Sheets không hiểu là công thức (Round 1 bị lỗi #ERROR! vì chuyện này).
7. Dòng tổng / dòng nhóm (in đậm, in nghiêng, có nút mở rộng) chép thành dòng riêng; thêm cột cuối "Cấp" ghi 1 = tổng lớn nhất, 2, 3… = càng chi tiết.
8. Bảng có nút mở rộng (+, Expand all, mũi tên) → MỞ HẾT trước khi chép. Bảng dài → cuộn hết. Bảng nhiều trang → lật hết các trang.
9. Mọi biểu tượng (i) cạnh tên cột/chỉ số: bấm/rê chuột đọc, chép nguyên văn giải thích vào tab GHI_CHU_i (màn hình | tên ô | nội dung). Bóng đèn (💡) cạnh NCC/SKU/khách: mở ra, chép hết nội dung.
10. Biểu đồ: với MỖI biểu đồ, chép số của MỌI điểm.
   - Biểu đồ dashboard (theo round): chép giá trị từng round −2, −1, 0, 1, 2 của TẤT CẢ đường (đường của đội và đường so sánh/benchmark nếu có), rê chuột từng điểm. Chép nguyên văn các câu nhận xét/alert bên phải.
   - Biểu đồ theo ngày/tuần (inventory development, giờ công theo ngày…): chép từng điểm (mỗi dòng 1 ngày/tuần, mỗi cột 1 đường). Nếu đọc được dữ liệu biểu đồ trực tiếp từ trang thì dùng cách đó; nếu không, rê chuột từng điểm. Ghi phương pháp vào A1. Không đọc được điểm nào → "thiếu".
11. Sau MỖI tab: đếm số dòng/cột đã chép, so với màn hình; nếu bảng có dòng tổng thì cộng các dòng con so với dòng tổng (lệch do làm tròn thì ghi chú, không sửa số).
12. Tạo tab TIEN_DO ngay đầu tiên: mỗi dòng = 1 tab cần chép | trạng thái (chưa / đang / xong) | số dòng | ghi chú. Cập nhật sau mỗi tab. Nếu phiên bị ngắt, phiên sau đọc TIEN_DO để làm tiếp, không chép lại tab đã "xong".

==================== DANH SÁCH TAB CẦN CHÉP ====================
(Mỗi màn hình/tab con của game = 1 tab Sheet. Nếu game có màn hình/tab con nào KHÔNG có trong danh sách này: vẫn chép, đặt tên R2_<Phòng>_<tên>, và ghi vào README.)

A. FINANCE (menu trái "Finance") — QUAN TRỌNG NHẤT, làm trước
- R2_Finance: Finance report, bấm Expand all, chép MỌI dòng: Realized revenue, Contracted sales từng khách, Penalty/Bonus service level từng khách, Gross margin, Purchase value từng NCC, Production costs từng dòng, Indirect costs từng dòng (overhead, energy, water, interest components/products, pallet locations, overflow, outsourcing tank yard, personnel, flexible manpower, distribution, inbound/outbound order lines, SMED, speed, training…), Operating profit, Investment từng dòng (Fixed, Stock, Machines, Payment terms / receivables / payables…), ROI. Chép đủ các cột game hiện (Round 2, Round 1, Difference… nếu có). Cột cuối "Cấp".
- R2_Finance_khac: mọi bảng/biểu đồ khác trong mục Finance (nếu có).
- Ghi riêng 1 dòng ở đầu R2_Finance: "ROI Round 2 riêng" = số trong Finance report; và nếu thấy "Weighted ROI" ở bảng xếp hạng thì ghi số đó ở dòng dưới, ghi rõ nguồn.

B. MY COMPANY / RANKING
- R2_MyCompany: mọi số, thông báo, alert, tin nhắn trên màn hình My Company.
- R2_Ranking: bảng xếp hạng (Weighted ROI) nhóm của đội + bảng điểm Round 2 từng phòng (Purchasing, Operations, Sales, Supply Chain): 5 đội đầu + dòng của Team 48 (hạng, tên, số nếu hiện). Ghi nguyên văn trang "For information about ranking" (click here).

C. PURCHASING (chọn Round 2)
- R2_Pur_dashboard: mọi biểu đồ KPI đang tick (ROI, Days payable outstanding, Utilization rate tank yard, Make cycle time (weeks)…) — giá trị từng round + nhận xét.
- R2_Pur_supplier: bảng theo NCC, MỌI cột (supplier, component, contract index, quality, lead time, transport, trade unit, delivery window, payment term, agreed delivery reliability, delivery reliability thực tế, rejection, purchase value, transport costs, costs per shipment, số lần giao/deliveries, order size, free capacity, certification, start payment term…). Mở bóng đèn từng NCC.
- R2_Pur_component: bảng theo nguyên liệu, MỌI cột.
- R2_Pur_analysis: MỌI bảng/biểu đồ trên màn hình analysis.
- R2_Pur_decisions: điều khoản đang áp dụng Round 2 của 5 nguyên liệu (supplier, contract index, quality, lead time, transport, trade unit, payment term, agreed reliability, delivery window, free capacity, certification). Chỉ đọc agreements, không bấm Negotiate.
- R2_Pur_decisionlog: nguyên văn decision log (mọi dòng, mọi cột, kể cả thời gian/người sửa).

D. OPERATIONS (chọn Round 2)
- R2_Ops_dashboard: biểu đồ KPI đang tick (ROI, Source cycle time (weeks), Tanks overflow (%), Obsolete products (%)…) — từng round + nhận xét.
- R2_Ops_warehousing: kho NL (Raw materials warehouse), tank yard (Outsourcing tank yard), kho TP (Finished goods warehouse): capacity, usage, cube utilization, overflow %, order lines/tuần, pallets/tanks/tuần, hours/tuần, flexible manpower (FTE), tank-days/tuần, inspection… MỌI cột.
- R2_Ops_warehousing_daily: MỌI biểu đồ theo ngày trong warehousing (giờ công/ngày kho NL, kho TP, số pallet/ngày, tank yard…), từng điểm.
- R2_Ops_mixing_bottling: máy trộn (average lot size, cleaning time %, giờ chạy, utilization…) và dây chuyền Swiss Fill 2 (Run, Changeover, Breakdown, Unused, Overtime: giờ/tuần và %; Production plan adherence; Start-up productivity loss (€); outsourced; preventive maintenance…). Chép cả số trên biểu đồ cột giờ dây chuyền.
- R2_Ops_analysis: MỌI bảng/biểu đồ.
- R2_Ops_decisions: mọi ô quyết định Round 2 (RM inspection từng NCC, pallet locations kho NL, FTE kho NL, intake time, mixer, bottling line, số ca, preventive maintenance, breakdown training, SMED, increase speed, pallet locations kho TP, FTE kho TP).
- R2_Ops_decisionlog: nguyên văn.

E. SALES (chọn Round 2)
- R2_Sales_dashboard: biểu đồ KPI đang tick (ROI, Service level outbound order lines, Days sales outstanding, Shelf life customer (%)…) — từng round, mọi đường + nhận xét.
- R2_Sales_customer: theo khách, MỌI cột (revenue, contract index, attained contract index, service level pieces / order lines / orders, OSA, gross margin, distribution costs, attained shelf life, order lines, shipments, pallets…).
- R2_Sales_product: theo SKU, MỌI cột (demand, price, revenue, gross margin, service level, obsolete, forecast error/MAPE, bias…).
- R2_Sales_customer_product và R2_Sales_product_customer: chép đủ cả 2 bảng.
- R2_Sales_analysis: MỌI bảng/biểu đồ.
- R2_Sales_decisions: điều khoản từng khách (contract index, service level type, service level, shelf life, order deadline, trade unit, payment term, promotional pressure, promotion horizon), ord.mgmt (shortage rule, thứ tự customer priority), cat.mgmt (SKU bán cho từng khách).
- R2_Sales_decisionlog: nguyên văn.

F. SUPPLY CHAIN (chọn Round 2)
- R2_SC_dashboard: biểu đồ KPI đang tick (ROI, Availability components (%), Stock components (weeks), Stock products (weeks)) — từng round + nhận xét.
- R2_SC_component: theo nguyên liệu, MỌI cột (delivery reliability, stock pieces/liters, stock weeks, stock value, economic inventory, demand per week, OBSOLETES, component availability, bias, amount purchased, số lần giao, order size…). Cột Obsoletes của nguyên liệu RẤT quan trọng, không được bỏ.
- R2_SC_product: theo SKU, MỌI cột (stock weeks, stock value, economic inventory, demand, obsoletes (% và €/tuần), service level pieces / order lines, MAPE, bias, production plan adherence, số batches, start-up loss, rejects…).
- R2_SC_daily: biểu đồ "inventory development" của 5 nguyên liệu (tab component) và 6 SKU (tab product): mỗi dòng 1 ngày (x = 0…130), mỗi cột 1 nguyên liệu/SKU, đơn vị như biểu đồ (tuần). Bố cục giống R1_SC_daily: cột A = ngày, B–F = 5 nguyên liệu, H–M = 6 SKU.
- R2_SC_analysis: MỌI bảng/biểu đồ khác.
- R2_SC_decisions: safety stock + lot size 5 nguyên liệu; production interval + safety stock 6 SKU; frozen period.
- R2_SC_decisionlog: nguyên văn.

G. KPI ĐÃ CHỌN (tab "kpis" của 4 phòng)
- R2_KPI_chon: mỗi phòng liệt kê các ô đang tick.
- Với mỗi KPI đang tick, nếu dashboard có cột lịch sử (round −2…2) thì đảm bảo đã chép đủ ở tab dashboard tương ứng.

H. THÔNG TIN MỚI
- R2_Inbox: mọi thư trong hộp thư (biểu tượng phong bì) có ngày sau 26/11/2026: ngày | người gửi | tiêu đề | nguyên văn nội dung.
- R2_moi: bất kỳ màn hình, ô, thông báo, NCC/khách/máy mới, luật mới nào ở Round 2 hoặc Round 3 (chỉ xem, không chép số Round 3) mà Round 1 không có. Không có thì ghi "không thấy mục mới".

==================== ĐỐI CHIẾU QUYẾT ĐỊNH (tab R2_DOICHIEU) ====================
So decision log + các tab R2_*_decisions với bảng mong đợi dưới đây. Mỗi dòng: Phòng | Ô | Mong đợi | Game (decisions) | Game (decision log, giá trị cuối cùng) | ĐÚNG / SAI. CI lệch > 0.001 là SAI. Cuối tab liệt kê riêng mọi ô SAI và mọi thay đổi trong decision log sau lần chốt cuối.

Purchasing (5 hợp đồng):
| NL | NCC | CI | Quality | Transport | Payment | Trade unit | Agreed reliability | Window |
| Pack 1 liter | Mono Packaging Materials | 0.9828 | High | Truck | 8 | FTL | 90.0% | 4 hours |
| PET | Philyp Jones Plastics | 1.0118 | Middle | Truck | 8 | FTL | 93.0% | 1 day |
| Orange | Medina Portogal | 1.0201 | Middle | Truck | 8 | Tank | 91.0% | 4 hours |
| Mango | Tampa Fruits | 0.9621 | Middle | Boat | 8 | IBC | 91.0% | 1 week |
| Vitamin C | SYI | 1.0408 | High | Truck | 8 | IBC | 93.0% | 4 hours |

Sales:
| Khách | CI | SL type | SL | Shelf life | Deadline | Trade unit | Payment | Promotion | Horizon |
| Food & Groceries | 1.0199 | Order lines | 96% | 75% | 20.00 | Pallet | 2 | Middle | Short |
| LAND Market | 0.9668 | Order lines | 96% | 75% | 20.00 | Pallet | 2 | Middle | Short |
| Dominick's | 1.0448 (đã thấy 1.0445, chấp nhận) | Order lines | 97% | 75% | 20.00 | Pallet layer | 2 | Middle | Short |
Shortage rule: Customer priority, Food & Groceries > LAND Market > Dominick's.

Supply Chain:
NL (safety stock / lot size, tuần): Pack 2.5 / 3; PET 1.5 / 0.3; Orange 2 / 0.5; Mango 2.5 / 3; Vitamin C 1 / 4. Frozen period 3.
TP (interval ngày / safety stock tuần): Orange 1L 7 / 2.5; C-power 1L 13 / 2; Mango 1L 10 / 2; Orange PET 7 / 2; C-power PET 15 / 2.5; Mango PET 10 / 2.5.

Operations:
RM inspection tắt cả 5; kho NL 500 pallet, 2 FTE, intake 1 ngày; mixer Fruitmix MQ; Swiss Fill 2, 2 ca; PM A little; training Yes; SMED Yes; Increase speed Yes; kho TP 1100 pallet, 3 FTE.

KPI đã tick: Purchasing = ROI, Days payable outstanding, Utilization rate tank yard, Make cycle time (weeks). Operations = ROI, Source cycle time (weeks), Tanks overflow (%), Obsolete products (%). Sales = ROI, Service level outbound order lines, Days sales outstanding, Shelf life customer (%). Supply Chain = ROI, Availability components (%), Stock components (weeks), Stock products (weeks).

==================== KẾT THÚC ====================
- Tab README (đặt đầu file): danh sách mọi tab đã chép | số dòng | ô "thiếu" và lý do | màn hình không vào được | phương pháp đọc biểu đồ.
- Tự kiểm lần cuối: mở lại R2_Finance và 3 tab có nhiều số nhất, so ngẫu nhiên 10 ô với màn hình game. Ghi kết quả vào README ("10/10 khớp" hoặc ô nào lệch).
- Báo lại cho tôi: ROI Round 2 trong Finance, Operating profit, Investment, Realized revenue, penalty/bonus 3 khách, và danh sách ô SAI ở R2_DOICHIEU.
```
