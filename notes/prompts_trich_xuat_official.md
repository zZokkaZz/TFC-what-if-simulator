# Prompt trích dữ liệu VÒNG CHÍNH THỨC (01/12/2026)

7 prompt: **P0** = toàn bộ Round 0 (1 tài khoản) · **P1–P4** = quyết định Round 1 của từng phòng (mỗi người mở tài khoản của mình, CHỈ ĐỌC) · **P1b, P3b** = đo bảng CI bằng Negotiate → Calculate (Purchasing, Sales; không Deal, không Terminate).

Thứ tự: P0 → P1–P4 → P1b, P3b. Có bảng CI thì web mới tính được CI cho mọi điều khoản mới.

## Cách dùng

| | P0 — Round 0 | P1–P4 — quyết định Round 1 |
|---|---|---|
| Ai chạy | 1 người, 1 tài khoản (Round 0 đã khóa, xem được cả 4 phòng + Finance) | Mỗi VP chạy trên tài khoản của mình |
| Model (Claude chat có trình duyệt) | **Opus 5.5, effort High** | **Opus 5.5, effort High**; thiếu quota thì Sonnet 5.5 High cho Sales / SC |
| Không dùng | effort Max / xhigh (tốn ngữ cảnh, phiên dài dễ đứt); Medium / Low (bảng dài dễ bỏ sót) | như P0 |
| Google Sheet | Sheet riêng **"TFC Official R0"** | 1 Sheet chung **"TFC Official R1"**, share cho 4 tài khoản, mỗi phòng thêm tab của mình |
| Upload lên repo (thư mục gốc) | `TFC Official R0.xlsx` | `TFC Official R1.xlsx` |
| Claude Code làm | `git mv` vào `data/official/`, KHÔNG đè file trial | như P0 |

Nếu phiên bị đứt giữa chừng: mở phiên mới, dán lại đúng prompt đó và thêm câu **"TIẾP TỤC từ tab TIEN_DO"**.

Tên tab theo đúng mẫu game (`R0_Finance`, `R0_Pur_supplier`… giống `R2_*` của trial). Script đọc trial dùng lại được, không phải sửa nhiều.

---

## P0 — Toàn bộ dữ liệu Round 0 (1 tài khoản)

```text
Bạn là người nhập liệu cực kỳ cẩn thận. Đây là dữ liệu thi thật (vòng CHÍNH THỨC, dữ liệu mới hoàn toàn), chỉ một số sai là cả phân tích sai. Nhiệm vụ: vào game The Fresh Connection (tài khoản đã đăng nhập sẵn), CHỈ ĐỌC, chép TOÀN BỘ dữ liệu ROUND 0 (và lịch sử round −2, −1 nếu game hiện) của cả 4 phòng (Purchasing, Operations, Sales, Supply Chain), Finance, Info Center và thị trường NCC vào Google Sheet này: <DÁN LINK GOOGLE SHEET "TFC Official R0">.

==================== LUẬT BẮT BUỘC ====================
1. CHỈ ĐỌC. Không bấm Save, Calculate, Negotiate, Deal, Terminate, Submit, không sửa rồi lưu bất kỳ ô nào. Nếu một nút có thể thay đổi quyết định → KHÔNG bấm, ghi vào README.
2. Ở thanh "Round" bên trái chọn 0 trước khi chép. Mỗi lần đổi màn hình, kiểm lại vẫn đang ở Round 0. Ô A1 mỗi tab: "Round 0 — <Phòng> > <tên màn hình/tab con>".
3. Chép NGUYÊN VĂN số trên màn hình: không làm tròn, không tính, không đổi đơn vị. Game dùng dấu phẩy ngăn nghìn, dấu chấm thập phân (67,394 / 0.2231) → nhập vào Sheet thành số 67394 / 0.2231. % nhập dạng % (96.1%). € bỏ ký hiệu, ghi số. Số âm giữ dấu trừ.
4. Ô trống trên game → để trống. Không đọc được → ghi "thiếu" và lý do vào README. TUYỆT ĐỐI không đoán, không suy ra, không lấy số từ trí nhớ hay từ vòng trial.
5. Giữ đúng tên cột/dòng tiếng Anh như game, đúng thứ tự. Dòng 2 mỗi tab là tiêu đề cột. Tên NCC, khách, SKU, máy chép đúng chính tả (dữ liệu mới, tên có thể khác hoàn toàn trước đây).
6. Nhãn bắt đầu bằng "=", "+", "-" (vd "- Penalty") phải gõ thêm dấu nháy ' ở đầu để Google Sheets không hiểu là công thức.
7. Dòng tổng / dòng nhóm (in đậm, in nghiêng, có nút mở rộng) chép thành dòng riêng; thêm cột cuối "Cấp": 1 = tổng lớn nhất, 2, 3… = càng chi tiết.
8. Bảng có nút mở rộng (+, Expand all, mũi tên) → MỞ HẾT trước khi chép. Bảng dài → cuộn hết. Bảng nhiều trang → lật hết các trang.
9. Mọi biểu tượng (i) cạnh tên cột/chỉ số: bấm/rê chuột đọc, chép nguyên văn vào tab GHI_CHU_i (màn hình | tên ô | nội dung). Bóng đèn (💡) cạnh NCC/SKU/khách/máy: mở ra, chép hết nội dung.
10. Biểu đồ: với MỖI biểu đồ, chép số của MỌI điểm.
   - Biểu đồ dashboard (theo round): giá trị từng round −2, −1, 0 của TẤT CẢ đường (đội và benchmark nếu có), rê chuột từng điểm. Chép nguyên văn câu nhận xét/alert bên phải.
   - Biểu đồ theo ngày/tuần: mỗi dòng 1 ngày/tuần, mỗi cột 1 đường. Đọc được dữ liệu biểu đồ trực tiếp từ trang thì dùng cách đó; không thì rê chuột từng điểm. Ghi phương pháp vào A1. Không đọc được điểm nào → "thiếu".
11. Sau MỖI tab: đếm số dòng/cột đã chép, so với màn hình; bảng có dòng tổng thì cộng dòng con so với dòng tổng (lệch do làm tròn thì ghi chú, KHÔNG sửa số).
12. Tạo tab TIEN_DO ngay đầu tiên: mỗi dòng = 1 tab cần chép | trạng thái (chưa / đang / xong) | số dòng | ghi chú. Cập nhật sau mỗi tab. Phiên sau đọc TIEN_DO để làm tiếp, không chép lại tab đã "xong".
13. Màn hình/tab con nào của game KHÔNG có trong danh sách dưới: vẫn chép, đặt tên R0_<Phòng>_<tên>, ghi vào README. Thà thừa còn hơn thiếu.

==================== DANH SÁCH TAB ====================

A. FINANCE — QUAN TRỌNG NHẤT, làm trước
- R0_Finance: Finance report, Expand all, chép MỌI dòng: Realized revenue, Contracted sales từng khách, Penalty/Bonus service level từng khách, Gross margin, Purchase value từng NCC, Production costs từng dòng, Indirect costs từng dòng (overhead, energy, water, interest, pallet locations, overflow, tank yard, personnel, flexible manpower, distribution, inbound/outbound order lines, SMED, speed, training, CO2 nếu có, dòng MỚI nếu có…), Operating profit, Investment từng dòng (Fixed, Stock, Machines, Payment terms…), ROI. Chép đủ các cột game hiện (Round 0, Round −1, Difference…). Cột cuối "Cấp".
- R0_Finance_khac: mọi bảng/biểu đồ khác trong Finance.

B. CÔNG TY, XẾP HẠNG, THƯ
- R0_MyCompany: mọi số, thông báo, alert, mô tả công ty / chiến lược trên màn hình My Company.
- R0_Ranking: bảng xếp hạng nếu có (đội, số) + nguyên văn trang giải thích cách xếp hạng.
- R0_Inbox: mọi thư: ngày | người gửi | tiêu đề | NGUYÊN VĂN nội dung.

C. SẢN PHẨM & NGUYÊN LIỆU (tìm ở Info Center, Sales > product, cat.mgmt, Purchasing > component, bóng đèn…)
- R0_San_pham: mỗi SKU 1 dòng: tên, bao bì, lít/đơn vị, đơn vị/thùng, đơn vị/layer, đơn vị/pallet, hạn dùng (tuần), giá cơ bản, CÔNG THỨC (BOM: % hoặc lít từng nguyên liệu/đơn vị), mọi thông số khác.
- R0_Nguyen_lieu: mỗi nguyên liệu 1 dòng: đơn vị, giá cơ bản, quy cách (cái/pallet, cái/layer, L/Drum, L/IBC, L/Tank, pallet/FTL…), hạn dùng, mọi thông số khác.

D. PURCHASING
- R0_Pur_dashboard: mọi biểu đồ KPI (từng round + nhận xét).
- R0_Pur_supplier: bảng theo NCC đang dùng, MỌI cột (supplier, component, contract index, quality, lead time, transport, trade unit, delivery window, payment term, start payment term, agreed reliability, delivery reliability thực tế, rejection, purchase value, transport costs, costs per shipment, số lần giao, order size, free capacity, certification…). Mở bóng đèn từng NCC.
- R0_Pur_component: bảng theo nguyên liệu, MỌI cột.
- R0_Pur_analysis: MỌI bảng/biểu đồ.
- R0_Pur_decisions: điều khoản đang áp dụng Round 0 cho từng nguyên liệu (đọc agreement, không Negotiate).
- R0_Pur_market: THỊ TRƯỜNG NCC — MỌI NCC của MỌI nguyên liệu (kể cả chưa dùng): component, supplier, đang dùng?, basic contract index, contract index niêm yết, quality, lead time (theo từng phương tiện nếu có Truck/Boat…), transport, trade unit, giá vận chuyển (theo đơn vị/xe/chuyến — chép cả bảng giá nếu có), certification, quốc gia, free capacity, reliability niêm yết, CO2 nếu có, mọi thông số khác + nội dung bóng đèn. Mỗi NCC 1 dòng.
- R0_Pur_options: danh sách lựa chọn khi đàm phán cho từng nguyên liệu (trade unit, quality, delivery window, payment term khoảng cho phép, agreed reliability khoảng cho phép, transport, start payment term…). CHỈ đọc danh sách lựa chọn, KHÔNG bấm Calculate/Deal. Không xem được mà không bấm nút → ghi "thiếu".
- R0_Pur_decisionlog: nguyên văn.

E. OPERATIONS
- R0_Ops_dashboard: biểu đồ KPI (từng round + nhận xét).
- R0_Ops_warehousing: kho NL, tank yard, kho TP: capacity, usage, cube utilization, overflow % và €, order lines/tuần, pallets/tanks/tuần, hours/tuần, FTE, flexible manpower, tank-days/tuần, inspection… MỌI cột.
- R0_Ops_warehousing_daily: MỌI biểu đồ theo ngày (giờ công/ngày kho NL, kho TP, pallet/ngày, tank yard…), từng điểm, ngày 1…130.
- R0_Ops_mixing_bottling: máy trộn (lô trung bình, cleaning %, giờ chạy, utilization…) và TỪNG dây chuyền (Run, Changeover, Breakdown, Unused, Overtime: giờ/tuần và %; Production plan adherence; Start-up productivity loss €; outsourced; PM…). Chép cả số trên biểu đồ cột.
- R0_Ops_machines: BẢNG MÁY CÓ THỂ CHỌN — mọi máy trộn (mẻ min/max, phí/năm, phí/giờ, đầu tư, giờ trộn/mẻ, giờ vệ sinh, phí đổi máy…) và mọi dây chuyền (tốc độ L/giờ, công nhân/ca, phí/năm, đầu tư, formula changeover, size changeover, start-up loss %, tỷ lệ hỏng, độ nhạy chất lượng bao bì, phí đổi…). Mở bóng đèn từng máy.
- R0_Ops_analysis: MỌI bảng/biểu đồ.
- R0_Ops_decisions: mọi ô quyết định Round 0 (RM inspection từng NCC, pallet locations + FTE + intake time kho NL, mixer, bottling line, số ca, PM, training, SMED, increase speed, pallet locations + FTE kho TP, ô MỚI nếu có) + danh sách lựa chọn / chi phí ghi trên màn hình cạnh mỗi ô.
- R0_Ops_decisionlog: nguyên văn.

F. SALES
- R0_Sales_dashboard: biểu đồ KPI (từng round, mọi đường + nhận xét).
- R0_Sales_customer: theo khách, MỌI cột (số cửa hàng, thị phần, value for money, revenue, contract index, attained contract index, SL pieces / order lines / orders, OSA, gross margin, distribution costs, attained shelf life, order lines, shipments, pallets…).
- R0_Sales_product: theo SKU, MỌI cột (demand, price, revenue, gross margin, SL, obsolete, MAPE, bias…).
- R0_Sales_customer_product và R0_Sales_product_customer: chép đủ cả 2 bảng.
- R0_Sales_distributor: bảng nhà phân phối / distribution (chi phí, pallet theo cỡ chuyến…).
- R0_Sales_analysis: MỌI bảng/biểu đồ.
- R0_Sales_decisions: điều khoản từng khách (contract index, SL type, SL, shelf life, order deadline, trade unit, payment term, promotional pressure, promotion horizon, ô MỚI nếu có), ord.mgmt (shortage rule, thứ tự), cat.mgmt (SKU bán cho từng khách).
- R0_Sales_options: danh sách lựa chọn / khoảng cho phép của từng ô hợp đồng khách (chỉ đọc).
- R0_Sales_decisionlog: nguyên văn.

G. SUPPLY CHAIN
- R0_SC_dashboard: biểu đồ KPI (từng round + nhận xét).
- R0_SC_component: theo nguyên liệu, MỌI cột (delivery reliability, stock pieces/liters, stock weeks, stock value, economic inventory, demand per week, OBSOLETES, availability, bias, amount purchased, số lần giao, order size…).
- R0_SC_product: theo SKU, MỌI cột (stock weeks, stock value, economic inventory, demand, obsoletes % và €/tuần, SL pieces / order lines, MAPE, bias, plan adherence, số batches, start-up loss, rejects…).
- R0_SC_daily: biểu đồ "inventory development": cột A = ngày 0…130, B… = từng nguyên liệu, rồi 1 cột trống, rồi từng SKU (đơn vị như biểu đồ, tuần).
- R0_SC_weekly_demand: nếu có biểu đồ/bảng nhu cầu theo tuần (Sales hoặc SC, forecast/demand): mỗi dòng 1 tuần (1…26), mỗi cột 1 SKU. Không có → ghi "không thấy" ở README.
- R0_SC_analysis: MỌI bảng/biểu đồ khác.
- R0_SC_decisions: safety stock + lot size từng nguyên liệu; production interval + safety stock từng SKU; frozen period; ô MỚI nếu có (strategy, VMI…).
- R0_SC_decisionlog: nguyên văn.

H. BẢNG ANALYSIS TỔNG (nếu game có mục Analysis dạng bảng theo đối tượng: Component, Supplier, Supplier - Component, Bottling line, Mixers, Customer, Customer - Product, Product, Warehouse, Distributor, Product - Warehouse…)
- Mỗi bảng 1 tab tên AN_<tên bảng>. Chép mọi cột, mọi round game cho chọn (−2, −1, 0), ghi round ở cột A. Có nút Export / Download thì ghi vào README, KHÔNG cần bấm.

I. INFO CENTER (luật game) — nguyên văn
- R0_InfoCenter: mỗi mục 1 dòng: chương | mục | NGUYÊN VĂN nội dung. Ưu tiên: kho (định mức giờ, chi phí pallet, overflow, FTE, thời vụ, tank yard), dây chuyền (số ca, changeover, start-up loss, SMED, speed, PM, training, outsourcing), máy trộn, NCC (contract index, reliability, delivery window, trade unit, payment term), khách (SL, penalty/bonus, shelf life, deadline, promotion), Supply Chain (safety stock, lot size, interval, frozen period), Finance (ROI, investment, interest, payment terms), xếp hạng.

J. MỤC MỚI CỦA VÒNG CHÍNH THỨC — rất quan trọng
- R0_moi: với MỖI mục sau, có thì chép đủ (màn hình nào, ô nào, lựa chọn, chi phí, tác dụng, nguyên văn Info Center); không thấy thì ghi "không thấy":
  · Strategy (responsive / efficient / … và liên quan frozen period)
  · VMI (Vendor Managed Inventory)
  · Supplier Development
  · Outsourcing (sản xuất / kho / tank yard)
  · External Collaboration
  · CO2 / sustainability
  · Bất kỳ màn hình, ô, NCC, khách, SKU, máy, luật nào khác lạ.

==================== KẾT THÚC ====================
- Tab README (đầu file): danh sách tab | số dòng | ô "thiếu" và lý do | màn hình không vào được | phương pháp đọc biểu đồ | nút nào đã cố ý không bấm.
- Tự kiểm: mở lại R0_Finance, R0_Pur_market và 2 tab nhiều số nhất, so ngẫu nhiên 10 ô với game. Ghi "10/10 khớp" hoặc ô lệch vào README.
- Báo lại cho tôi: ROI Round 0, Operating profit, Investment, Realized revenue; tên NCC đang dùng từng nguyên liệu; tên khách, SKU, máy trộn, dây chuyền; danh sách mục mới ở R0_moi.
```

---

## P1–P4 — Quyết định Round 1 (mỗi phòng 1 tài khoản)

Mỗi lần dán: **Phần chung** + **phần của phòng đó**. Cả 4 người ghi vào CÙNG Sheet "TFC Official R1".

### Phần chung (dán trước mọi phần riêng)

```text
Bạn là người nhập liệu cực kỳ cẩn thận. Đây là vòng thi CHÍNH THỨC. Nhiệm vụ: vào game The Fresh Connection (tài khoản đã đăng nhập sẵn, đây là tài khoản của VP <PHÒNG>), CHỈ ĐỌC, chép TOÀN BỘ màn hình quyết định ROUND 1 của phòng <PHÒNG>: giá trị đang nhập, MỌI lựa chọn có thể chọn, chi phí / thông tin hiện cạnh mỗi ô, và các màn hình mới. Ghi vào Google Sheet: <DÁN LINK GOOGLE SHEET "TFC Official R1">. Sheet này 4 người cùng ghi: CHỈ tạo/sửa tab có tiền tố của phòng mình, không đụng tab của phòng khác.

LUẬT BẮT BUỘC
1. CHỈ ĐỌC. Không bấm Save, Calculate, Negotiate, Deal, Terminate, Submit, không sửa rồi lưu bất kỳ ô nào. Mở dropdown để xem lựa chọn thì được, nhưng đóng lại mà KHÔNG chọn (bấm Esc / ra ngoài). Nếu lỡ đổi một ô: KHÔNG lưu, rời trang không lưu, ghi lại vào README.
2. Thanh "Round" bên trái chọn 1. Ô A1 mỗi tab: "Round 1 — <Phòng> > <màn hình>".
3. Chép NGUYÊN VĂN, không làm tròn, không tính. Game: dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số (67,394 → 67394; 0.2231). % dạng %. € bỏ ký hiệu.
4. Ô trống → để trống. Không đọc được → "thiếu" + lý do ở README. KHÔNG đoán, không lấy từ vòng trial.
5. Giữ tên tiếng Anh như game, đúng thứ tự. Dòng 2 là tiêu đề cột. Nhãn bắt đầu bằng "=", "+", "-" thì gõ thêm ' ở đầu.
6. Mỗi ô quyết định 1 dòng, cột: Màn hình | Đối tượng (NCC / khách / SKU / kho / máy) | Tên ô | Giá trị đang nhập Round 1 | Giá trị Round 0 (nếu màn hình hiện) | Mọi lựa chọn hoặc khoảng cho phép (min – max, bước) | Chi phí / tác dụng ghi trên màn hình | Nội dung (i) / bóng đèn.
7. Mở hết mọi nút mở rộng, cuộn hết, lật hết trang. Mọi (i) và bóng đèn: chép nguyên văn vào tab GHI_CHU_i_<PHÒNG>.
8. Nếu Round 1 ĐÃ có kết quả (đã tính xong, màn hình kết quả có số Round 1): chép thêm kết quả như mục "Nếu có kết quả" bên dưới. Chưa có thì ghi "Round 1 chưa có kết quả" vào README và bỏ qua.
9. Tạo tab TIEN_DO_<PHÒNG> đầu tiên (tab | trạng thái | số dòng | ghi chú), cập nhật sau mỗi tab. Bị đứt phiên thì phiên sau đọc tab này làm tiếp.
10. Màn hình nào của phòng mình không có trong danh sách: vẫn chép, đặt tên R1_<PHÒNG>_<tên>. Thà thừa còn hơn thiếu.
11. Kết thúc: tab README_<PHÒNG> (tab | số dòng | ô thiếu | nút cố ý không bấm | lỡ đổi gì không). Tự kiểm 10 ô ngẫu nhiên so với game. Báo lại cho tôi: tóm tắt giá trị đang nhập từng ô, và mọi mục mới / lạ.

Nếu có kết quả Round 1: thêm R1_<PHÒNG>_dashboard (mọi biểu đồ KPI, từng round −2…1, nhận xét), các bảng kết quả của phòng (mọi cột), R1_<PHÒNG>_analysis (mọi bảng), và nếu xem được Finance thì R1_Finance (Expand all, mọi dòng P&L + Investment + ROI, cột cuối "Cấp").
```

### P1 — Purchasing (tiền tố `R1_Pur_`)

```text
PHÒNG: PURCHASING. Tiền tố tab: R1_Pur_.
- R1_Pur_decisions: với TỪNG nguyên liệu: NCC đang chọn và MỌI điều khoản đang áp dụng / đang nhập (contract index hiện trên màn hình, quality, lead time, transport, trade unit, delivery window, payment term, start payment term, agreed delivery reliability, free capacity, certification). Ghi rõ là hợp đồng đã Deal hay chỉ đang nhập chưa Deal (nếu màn hình phân biệt).
- R1_Pur_options: với TỪNG nguyên liệu: mọi lựa chọn trong từng dropdown (trade unit, quality, window, transport, start payment term…) và khoảng cho phép của payment term, agreed reliability. Mở dropdown xem rồi đóng, KHÔNG Calculate.
- R1_Pur_market: MỌI NCC của MỌI nguyên liệu như màn hình Round 1 hiện (supplier, đang dùng?, contract index niêm yết, quality, lead time theo phương tiện, transport, trade unit, giá vận chuyển, certification, quốc gia, free capacity, reliability niêm yết, CO2 nếu có, bóng đèn). Nếu giống hệt Round 0 thì vẫn chép (để đối chiếu).
- R1_Pur_rm_inspection: nếu ô RM inspection / quality check của NCC nằm ở màn hình Purchasing thì chép ở đây.
- R1_Pur_moi: Supplier Development, VMI, External Collaboration, CO2, bất kỳ màn hình / ô mới nào ở Purchasing: chép đủ ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center. Không thấy → "không thấy".
- R1_Pur_kpi: KPI đang tick ở tab kpis.
- R1_Pur_decisionlog: nguyên văn decision log (mọi dòng, thời gian, người sửa).
```

### P2 — Operations (tiền tố `R1_Ops_`)

```text
PHÒNG: OPERATIONS. Tiền tố tab: R1_Ops_.
- R1_Ops_decisions: MỌI ô quyết định đang nhập Round 1, theo đúng thứ tự màn hình: Inbound (RM inspection từng NCC, pallet locations kho NL, FTE kho NL, intake time), tank yard, Mixing (máy trộn), Bottling (dây chuyền, số ca, preventive maintenance, solve breakdowns training, SMED, increase speed), Outbound (pallet locations kho TP, FTE kho TP), và ô MỚI nếu có. Kèm lựa chọn / khoảng cho phép và chi phí ghi cạnh ô.
- R1_Ops_machines: bảng máy trộn và dây chuyền có thể chọn ở Round 1 (mọi thông số như mẻ min/max, tốc độ, công nhân/ca, phí/năm, phí/giờ, đầu tư, changeover, start-up loss, hỏng, phí đổi máy). Ghi rõ máy nào chọn được, máy nào bị khóa / xám.
- R1_Ops_moi: Outsourcing (sản xuất, kho, tank yard), CO2, strategy, bất kỳ màn hình / ô mới nào ở Operations: chép đủ ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center. Không thấy → "không thấy".
- R1_Ops_kpi: KPI đang tick.
- R1_Ops_decisionlog: nguyên văn.
```

### P3 — Sales (tiền tố `R1_Sales_`)

```text
PHÒNG: SALES. Tiền tố tab: R1_Sales_.
- R1_Sales_decisions: với TỪNG khách: contract index hiện trên màn hình, SL type, SL hứa, shelf life, order deadline, trade unit, payment term, promotional pressure, promotion horizon, ô MỚI nếu có. Ghi rõ đã Deal hay chỉ đang nhập (nếu màn hình phân biệt). Kèm thông tin khách (số cửa hàng, thị phần, value for money, bóng đèn).
- R1_Sales_options: mọi lựa chọn / khoảng cho phép của từng ô hợp đồng (mở dropdown xem rồi đóng, KHÔNG Calculate).
- R1_Sales_ordmgmt: shortage rule, thứ tự ưu tiên khách, mọi ô khác ở ord.mgmt.
- R1_Sales_catmgmt: bảng SKU × khách (bật/tắt), mọi ô khác ở cat.mgmt.
- R1_Sales_moi: External Collaboration, webshop, strategy, CO2, khách / SKU mới, bất kỳ màn hình / ô mới nào ở Sales: chép đủ. Không thấy → "không thấy".
- R1_Sales_kpi: KPI đang tick.
- R1_Sales_decisionlog: nguyên văn.
```

### P4 — Supply Chain (tiền tố `R1_SC_`)

```text
PHÒNG: SUPPLY CHAIN. Tiền tố tab: R1_SC_.
- R1_SC_decisions: safety stock + lot size từng nguyên liệu; production interval + safety stock từng SKU; frozen period; mọi ô khác trên màn hình planning. Kèm khoảng cho phép (min – max, bước) và câu giải thích cạnh ô.
- R1_SC_strategy: lựa chọn STRATEGY (responsive / efficient / …) nếu có: mọi lựa chọn, giá trị đang chọn, ràng buộc với frozen period (vd strategy X yêu cầu frozen ≤ / ≥ bao nhiêu), nguyên văn Info Center.
- R1_SC_moi: VMI, External Collaboration, Outsourcing, CO2, bất kỳ màn hình / ô mới nào ở Supply Chain: chép đủ. Không thấy → "không thấy".
- R1_SC_kpi: KPI đang tick.
- R1_SC_decisionlog: nguyên văn.
```

---

## Sau khi có file (việc của Claude Code, chờ người dùng ra lệnh)

1. `git mv` file vào `data/official/TFC_Official_R0.xlsx` và `data/official/TFC_Official_R1.xlsx`. File trial giữ nguyên.
2. Viết `scripts/build-data-official.ts`: đọc tab `R0_*` (dạng game) → `src/data/official/round0.json`, cùng cấu trúc với `round0.json` trial để `simulate()` dùng chung.
3. Thêm `tests/official-fidelity.test.ts`: không đổi quyết định → mọi số = đúng sheet chính thức.
4. Báo người dùng: chỗ nào khớp, hệ số trial nào cần kiểm lại, mục mới nào chưa mô hình. **Hỏi trước** khi đổi web sang dữ liệu chính thức.

---

## P1b, P3b — Đo bảng CI bằng Negotiate → Calculate (KHÔNG Deal)

**Vì sao cần:** contract index (CI) chỉ hiện ra sau khi bấm Calculate trong cửa sổ Negotiate. Model không tự đoán CI: nó tra bảng CI do đội đo (`src/model/ciLookup.ts`). Trial đã chứng minh CI **cộng dồn tuyến tính** (CI tổ hợp = CI gốc + tổng Δ từng ô, lệch ≤ 0,0002), nên chỉ cần đo **từng ô một** và vài tổ hợp để kiểm.

**An toàn (bài học trial):**
- **Calculate trong cửa sổ Negotiate chỉ tính CI**, không đổi hợp đồng. Hợp đồng chỉ đổi khi bấm **Deal**.
- **KHÔNG BAO GIỜ bấm Terminate**, vì có phí hủy.
- Trial: các ô SL type, promotional pressure, promotion horizon bị khóa → ghi "khóa", không cố.
- Cuối phiên phải đọc lại trang agreements để xác nhận hợp đồng không đổi.

**Ai chạy:** P1b trên tài khoản Purchasing (chạy sau P1), P3b trên tài khoản Sales (chạy sau P3). Ghi vào cùng Sheet "TFC Official R1". Model: **Opus 5.5, effort High**. Phiên dài (trial: 130 + 241 dòng) → dùng tab TIEN_DO, đứt phiên thì "TIẾP TỤC từ tab TIEN_DO".

**Cột của bảng giữ đúng như trial** để script đọc dùng lại được.

### P3b — Bảng CI Sales (tab `R1_Sales_negotiate`)

```text
Bạn là người nhập liệu cực kỳ cẩn thận, vòng thi CHÍNH THỨC. Tài khoản đã đăng nhập là VP Sales. Nhiệm vụ: đo contract index (CI) của từng điều khoản hợp đồng khách bằng nút Negotiate → Calculate, KHÔNG nhận hợp đồng. Ghi vào Google Sheet: <DÁN LINK "TFC Official R1">, tab R1_Sales_negotiate (chỉ tạo tab này + TIEN_DO_SALES_CI, không đụng tab khác).

LUẬT BẮT BUỘC
1. ĐƯỢC bấm: Negotiate, Calculate, Cancel / đóng cửa sổ. KHÔNG BAO GIỜ bấm: Deal, Terminate, Save, Submit. Terminate có phí hủy. Nếu không chắc một nút làm gì → không bấm, hỏi tôi.
2. Thanh "Round" chọn 1 (round đang chơi).
3. TRƯỚC KHI BẮT ĐẦU: chép hợp đồng hiện tại của từng khách (CI, SL type, SL, shelf life, order deadline, trade unit, payment term, promotional pressure, promotion horizon) vào đầu tab, dòng "HỢP ĐỒNG HIỆN TẠI TRƯỚC KHI BẮT ĐẦU". Đây là GỐC.
4. Mỗi lần đo: Negotiate → đổi ĐÚNG 1 ô so với gốc (các ô khác giữ gốc) → Calculate → chép CI hiện ra → Cancel. Lần sau Negotiate lại từ gốc. Nếu cửa sổ giữ giá trị lần trước thì đặt lại các ô khác về gốc trước khi đổi ô mới.
5. Chép CI NGUYÊN VĂN đủ 4 chữ số (1.0245). Có popup / cảnh báo / thông báo khi Calculate → chép nguyên văn vào cột Ghi chú.
6. Ô bị khóa (xám, không chọn được) → ghi 1 dòng "khóa" kèm mô tả, không cố mở.
7. Nhãn bắt đầu bằng "=", "+", "-" phải gõ thêm ' ở đầu (trial bị #ERROR! vì chuyện này). Chênh CI dương ghi dạng số, không gõ dấu + ở đầu.
8. Cập nhật TIEN_DO_SALES_CI sau mỗi khách / mỗi ô. Đứt phiên → phiên sau đọc tab này làm tiếp.

CỘT (dòng 2): Khách | Mục đổi (mỗi lần 1 mục) | Giá trị gốc | Thử | CI sau Calculate | Chênh CI so với CI gốc (tuyệt đối) | Ghi chú

ĐO GÌ (với TỪNG khách; nếu khoảng cho phép khác bên dưới thì theo đúng game):
- Payment term (tuần): MỌI giá trị nguyên trong khoảng cho phép (vd 1, 2, 3, … 8), trừ giá trị gốc.
- Service level (%): gốc −5, −2, −1, +1, +2, +3, +4, và mức tối đa cho phép.
- Shelf life (%): gốc −10, −5, −2, +2, +5, +10, và mức tối đa cho phép.
- Order deadline: MỌI lựa chọn trong dropdown.
- Trade unit: MỌI lựa chọn.
- Service level type, promotional pressure, promotion horizon: MỌI lựa chọn (nếu khóa thì ghi "khóa").
- Ô mới của vòng chính thức (nếu có): MỌI lựa chọn.

KIỂM TRA CỘNG DỒN (sau khi đo xong từng ô, với 1 khách lớn nhất): đo 3 tổ hợp, mỗi tổ hợp đổi 2–3 ô cùng lúc (vd SL +1 & payment term +2; shelf life +2 & deadline muộn nhất & trade unit nhỏ nhất). Ghi CI thực tế và cột Ghi chú: "tổng từng mục = … (lệch …)".

KẾT THÚC
- Đọc lại trang agreements + ord.mgmt: chép dòng "ĐÃ KIỂM TRA: không đổi" kèm hợp đồng từng khách. Nếu bất kỳ ô nào KHÁC gốc → báo tôi ngay, không tự sửa.
- Báo lại: số dòng đã đo, ô bị khóa, kết quả 3 tổ hợp kiểm tra cộng dồn.
```

### P1b — Bảng CI Purchasing (tab `R1_Pur_negotiate`)

```text
Bạn là người nhập liệu cực kỳ cẩn thận, vòng thi CHÍNH THỨC. Tài khoản đã đăng nhập là VP Purchasing. Nhiệm vụ: đo contract index (CI) của NCC bằng nút Negotiate → Calculate, KHÔNG nhận hợp đồng. Ghi vào Google Sheet: <DÁN LINK "TFC Official R1">, tab R1_Pur_negotiate (chỉ tạo tab này + TIEN_DO_PUR_CI, không đụng tab khác).

LUẬT BẮT BUỘC
1. ĐƯỢC bấm: Negotiate, Calculate, Cancel / đóng cửa sổ, chọn xem NCC trong supplier market. KHÔNG BAO GIỜ bấm: Deal, Terminate, Save, Submit. Terminate có phí hủy. Không chắc → không bấm, hỏi tôi.
2. Thanh "Round" chọn 1.
3. TRƯỚC KHI BẮT ĐẦU: chép hợp đồng hiện tại của từng nguyên liệu, dòng bắt đầu bằng "HIỆN TẠI:" (NCC, CI, quality, trade unit, delivery window, payment term, agreed reliability, transport, country, free capacity, certification, lead time).
4. Mỗi lần đo: Negotiate với NCC → đổi ĐÚNG 1 ô so với điều kiện niêm yết của NCC đó → Calculate → chép CI và lead time hiện ra → Cancel.
5. CI NGUYÊN VĂN 4 chữ số. Popup / cảnh báo → chép nguyên văn vào Ghi chú. Ô khóa → "khóa". CI bất thường (vd > 2) → vẫn chép, ghi "bất thường" (trial: reliability 100% ra CI 3.02 là lỗi game).
6. Nhãn bắt đầu bằng "=", "+", "-" phải gõ thêm ' ở đầu. ΔCI dương ghi dạng số.
7. Cập nhật TIEN_DO_PUR_CI sau mỗi NCC.

CỘT (dòng 2): Nguyên liệu | NCC | Tổ hợp (MỌI ô đã đổi so với điều kiện niêm yết) | CI sau Calculate | ΔCI so với niêm yết | Lead time hiển thị | Ghi chú

ĐO NCC NÀO (theo thứ tự ưu tiên, làm hết mức 1 rồi mới sang mức 2):
- Mức 1: NCC đang dùng của từng nguyên liệu.
- Mức 2: với mỗi nguyên liệu, 2 NCC khác có CI niêm yết thấp nhất HOẶC lead time ngắn nhất / chất lượng High.
- Mức 3: các NCC còn lại (chỉ cần dòng niêm yết + payment term + agreed reliability).
Mỗi NCC: 1 dòng "niêm yết" (Calculate không đổi gì) trước.

ĐO Ô NÀO (với mỗi NCC):
- Quality: MỌI lựa chọn.
- Trade unit: MỌI lựa chọn.
- Delivery window: MỌI lựa chọn.
- Transport (nếu chọn được Truck / Boat): MỌI lựa chọn, ghi cả lead time.
- Payment term: MỌI giá trị nguyên trong khoảng cho phép.
- Agreed reliability: niêm yết −5, −2, +2, và mức tối đa trừ 100%.
- Start payment term và ô mới của vòng chính thức (VMI, supplier development, CO2… nếu nằm trong Negotiate): MỌI lựa chọn.

KIỂM TRA CỘNG DỒN: với NCC đang dùng của 2 nguyên liệu, đo 3 tổ hợp đổi 2–3 ô cùng lúc. Ghi CI thực tế và "tổng từng mục = … (lệch …)".

KẾT THÚC
- Đọc lại trang agreements: dòng "ĐÃ KIỂM TRA: không đổi" kèm hợp đồng hiện tại từng nguyên liệu. Ô nào KHÁC lúc đầu → báo tôi ngay.
- Báo lại: số dòng, NCC đã đo theo mức, ô khóa, CI bất thường, kết quả kiểm tra cộng dồn.
```
