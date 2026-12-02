# Prompt trích dữ liệu VÒNG CHÍNH THỨC (01/12/2026)

5 prompt, mỗi prompt tự đủ (dán 1 lần):

| Prompt | Tài khoản | Ghi vào Sheet | Upload lên repo (thư mục gốc) |
|---|---|---|---|
| **P0 — Round 0 toàn bộ** | 1 tài khoản bất kỳ | **"TFC Official R0"** | `TFC Official R0.xlsx` |
| **P1 — Purchasing R1** (+ đo CI) | VP Purchasing | **"TFC Official R1"** (chung, share 4 tài khoản) | `TFC Official R1.xlsx` (tải 1 lần sau khi cả 4 xong) |
| **P2 — Operations R1** | VP Operations | "TFC Official R1" | |
| **P3 — Sales R1** (+ đo CI) | VP Sales | "TFC Official R1" | |
| **P4 — Supply Chain R1** | VP Supply Chain | "TFC Official R1" | |

- **Model:** Claude chat có trình duyệt, **Opus 5.5, effort High** cho cả 5. Không dùng Max / xhigh (tốn ngữ cảnh, phiên dài dễ đứt), không dùng Medium / Low (bỏ sót dòng).
- **KPI:** mỗi prompt P1–P4 chép TOÀN BỘ danh sách KPI chọn được của phòng (không chỉ KPI đang tick) + định nghĩa + luật chấm điểm. Bài học trial R2: đội tick nhiều KPI ít giá trị (ROI lặp ở cả 4 phòng, Utilization tank yard, Make cycle time…). Có danh sách đầy đủ thì Claude Code mới đề xuất bộ KPI có ích: không trùng giữa 4 phòng, đo đúng chỗ model còn mù, và nếu KPI tính vào điểm phòng thì chọn KPI đội làm tốt được.
- **Đứt phiên:** mở phiên mới, dán lại đúng prompt đó + câu **"TIẾP TỤC từ tab TIEN_DO"**.
- **Nút được bấm:** chỉ Purchasing và Sales được bấm **Negotiate → Calculate → Cancel** để đo contract index (CI). Calculate trong cửa sổ Negotiate chỉ tính CI, không đổi hợp đồng. **Cấm Deal, cấm Terminate (có phí hủy)**, cấm nút Calculate / Submit chung của round (= nộp bài).
- Claude Code nhận file: `git mv` vào `data/official/`, KHÔNG đè file trial.

---

## P0 — Toàn bộ Round 0 (Sheet "TFC Official R0")

```text
Bạn là người nhập liệu cực kỳ cẩn thận. Đây là vòng thi CHÍNH THỨC của The Fresh Connection (TFC), DỮ LIỆU MỚI HOÀN TOÀN (NCC, khách, SKU, máy, giá, nhu cầu có thể khác hết vòng trước). Một số sai là cả phân tích sai. Nhiệm vụ: tài khoản đã đăng nhập sẵn, CHỈ ĐỌC, chép TOÀN BỘ dữ liệu ROUND 0 (kèm lịch sử round −2, −1 nếu game hiện) của Finance, 4 phòng (Purchasing, Operations, Sales, Supply Chain), thị trường NCC, bảng máy, sản phẩm, Info Center và mọi mục mới vào Google Sheet: <DÁN LINK "TFC Official R0">.

==================== LUẬT BẮT BUỘC ====================
1. CHỈ ĐỌC. Không bấm Save, Calculate, Negotiate, Deal, Terminate, Submit, không sửa rồi lưu ô nào. Mở dropdown / bóng đèn / (i) để xem thì được, đóng lại không chọn. Nút nào có thể đổi quyết định → không bấm, ghi README.
2. Thanh "Round" bên trái chọn 0. Mỗi lần đổi màn hình kiểm lại vẫn Round 0. Ô A1 mỗi tab: "Round 0 — <Phòng> > <màn hình / tab con>".
3. Chép NGUYÊN VĂN số: không làm tròn, không tính, không đổi đơn vị. Game: dấu phẩy ngăn nghìn, dấu chấm thập phân (67,394 / 0.2231) → nhập số 67394 / 0.2231. % nhập dạng % (96.1%). € bỏ ký hiệu. Số âm giữ dấu trừ.
4. Ô trống → để trống. Không đọc được → "thiếu" + lý do ở README. TUYỆT ĐỐI không đoán, không suy ra, không lấy từ trí nhớ hay từ vòng trial.
5. Tên cột / dòng tiếng Anh như game, đúng thứ tự, đúng chính tả tên NCC / khách / SKU / máy. Dòng 2 mỗi tab là tiêu đề cột.
6. Nhãn bắt đầu bằng "=", "+", "-" (vd "- Penalty") phải gõ ' ở đầu, tránh lỗi #ERROR!.
7. Dòng tổng / dòng nhóm chép thành dòng riêng; cột cuối "Cấp": 1 = tổng lớn nhất, 2, 3… = chi tiết hơn.
8. Mở HẾT nút mở rộng (+, Expand all, mũi tên), cuộn hết bảng dài, lật hết trang.
9. Mọi (i) cạnh tên cột / chỉ số và mọi bóng đèn 💡 (NCC, SKU, khách, máy): mở, chép nguyên văn vào tab GHI_CHU_i (màn hình | tên ô | nội dung).
10. Biểu đồ: chép MỌI điểm. Dashboard: giá trị round −2, −1, 0 của MỌI đường (đội + benchmark) + nguyên văn nhận xét / alert. Biểu đồ theo ngày / tuần: mỗi dòng 1 ngày / tuần, mỗi cột 1 đường. Đọc được dữ liệu biểu đồ từ trang thì dùng; không thì rê chuột từng điểm. Ghi phương pháp ở A1.
11. Sau MỖI tab: đếm dòng / cột so với màn hình; bảng có dòng tổng thì cộng dòng con so với tổng (lệch làm tròn → ghi chú, KHÔNG sửa số).
12. Tab TIEN_DO tạo đầu tiên: tab | trạng thái (chưa / đang / xong) | số dòng | ghi chú. Cập nhật sau mỗi tab. Phiên sau đọc TIEN_DO để làm tiếp.
13. Màn hình / tab con nào của game KHÔNG có trong danh sách: vẫn chép, tên R0_<Phòng>_<tên>, ghi README. Thà thừa còn hơn thiếu.

==================== DANH SÁCH TAB ====================

A. FINANCE (làm trước, quan trọng nhất)
- R0_Finance: Finance report, Expand all, MỌI dòng: Realized revenue, Contracted sales từng khách, Penalty / Bonus từng khách, Gross margin, Purchase value từng NCC, Production costs từng dòng, Indirect costs từng dòng (overhead, energy, water, interest, pallet locations, overflow, tank yard, personnel, flexible manpower, distribution, inbound / outbound order lines, SMED, speed, training, CO2, VMI, outsourcing, dòng MỚI…), Operating profit, Investment từng dòng (Fixed, Stock, Machines, Payment terms…), ROI. Đủ mọi cột game hiện (Round 0, −1, Difference…).
- R0_Finance_khac: mọi bảng / biểu đồ khác trong Finance.

B. CÔNG TY, XẾP HẠNG, THƯ
- R0_MyCompany: mọi số, thông báo, alert, mô tả công ty / chiến lược.
- R0_Ranking: bảng xếp hạng (nếu có) + nguyên văn trang giải thích xếp hạng / điểm phòng.
- R0_KPI: tab kpis của CẢ 4 phòng (chỉ đọc, không tick): MỌI KPI chọn được | phòng | đang tick? | đơn vị | định nghĩa nguyên văn | giá trị round −2, −1, 0 nếu hiện. Kèm giới hạn số KPI được chọn và nguyên văn Info Center: KPI có tính vào điểm phòng / xếp hạng không.
- R0_Inbox: MỌI thư: ngày | người gửi | tiêu đề | NGUYÊN VĂN nội dung.

C. SẢN PHẨM & NGUYÊN LIỆU (Info Center, Sales > product, cat.mgmt, Purchasing > component, bóng đèn…)
- R0_San_pham: mỗi SKU 1 dòng: tên, bao bì, lít / đơn vị, đơn vị / thùng, / layer, / pallet, hạn dùng (tuần), giá cơ bản, CÔNG THỨC (BOM: lượng từng nguyên liệu / đơn vị), mọi thông số khác.
- R0_Nguyen_lieu: mỗi nguyên liệu 1 dòng: đơn vị, giá cơ bản, quy cách (cái / pallet, cái / layer, L / Drum, L / IBC, L / Tank, pallet / FTL…), hạn dùng, mọi thông số khác.

D. PURCHASING
- R0_Pur_dashboard: mọi biểu đồ KPI.
- R0_Pur_supplier: bảng theo NCC đang dùng, MỌI cột (supplier, component, contract index, quality, lead time, transport, trade unit, delivery window, payment term, start payment term, agreed reliability, reliability thực tế, rejection, purchase value, transport costs, costs per shipment, số lần giao, order size, free capacity, certification…).
- R0_Pur_component: theo nguyên liệu, MỌI cột.
- R0_Pur_analysis: MỌI bảng / biểu đồ.
- R0_Pur_decisions: hợp đồng Round 0 từng nguyên liệu (đọc agreement).
- R0_Pur_market: THỊ TRƯỜNG NCC — MỌI NCC của MỌI nguyên liệu (cả NCC chưa dùng): component, supplier, đang dùng?, basic contract index, CI niêm yết, quality, lead time (theo từng phương tiện nếu có Truck / Boat…), transport, trade unit, giá / bảng phí vận chuyển, certification, quốc gia, free capacity, reliability niêm yết, CO2, mọi thông số khác + nội dung bóng đèn. Mỗi NCC 1 dòng. Đếm tổng số NCC từng nguyên liệu, ghi README.
- R0_Pur_options: lựa chọn / khoảng cho phép khi đàm phán của từng nguyên liệu (trade unit, quality, window, payment term, agreed reliability, transport, start payment term, ô mới). Chỉ xem được khi phải bấm Calculate → ghi "thiếu".
- R0_Pur_decisionlog: nguyên văn.

E. OPERATIONS
- R0_Ops_dashboard: biểu đồ KPI.
- R0_Ops_warehousing: kho NL, tank yard, kho TP: capacity, usage, cube utilization, overflow % và €, order lines / tuần, pallets / tanks / tuần, hours / tuần, FTE, flexible manpower, tank-days / tuần, inspection… MỌI cột.
- R0_Ops_warehousing_daily: MỌI biểu đồ theo ngày (giờ công / ngày kho NL, kho TP, pallet / ngày, tank yard…), ngày 1…130.
- R0_Ops_mixing_bottling: máy trộn (lô TB, cleaning %, giờ chạy, utilization…) và TỪNG dây chuyền (Run, Changeover, Breakdown, Unused, Overtime: giờ / tuần và %; Production plan adherence; Start-up productivity loss €; outsourced; PM…) + số trên biểu đồ cột.
- R0_Ops_machines: MỌI máy trộn (mẻ min / max, phí / năm, phí / giờ, đầu tư, giờ trộn, vệ sinh, phí đổi…) và MỌI dây chuyền (tốc độ L / giờ, công nhân / ca, phí / năm, đầu tư, formula / size changeover, start-up loss %, hỏng, độ nhạy chất lượng bao bì, phí đổi…) + bóng đèn.
- R0_Ops_analysis: MỌI bảng / biểu đồ.
- R0_Ops_decisions: mọi ô quyết định Round 0 (RM inspection từng NCC, pallet locations / FTE / intake time kho NL, mixer, line, số ca, PM, training, SMED, increase speed, pallet locations / FTE kho TP, ô MỚI) + lựa chọn / chi phí ghi cạnh ô.
- R0_Ops_decisionlog: nguyên văn.

F. SALES
- R0_Sales_dashboard: biểu đồ KPI (mọi đường).
- R0_Sales_customer: theo khách, MỌI cột (số cửa hàng, thị phần, value for money, revenue, CI, attained CI, SL pieces / order lines / orders, OSA, gross margin, distribution costs, attained shelf life, order lines, shipments, pallets…).
- R0_Sales_product: theo SKU, MỌI cột (demand, price, revenue, gross margin, SL, obsolete, MAPE, bias…).
- R0_Sales_customer_product và R0_Sales_product_customer: đủ cả 2 bảng.
- R0_Sales_distributor: nhà phân phối / distribution (chi phí, pallet theo cỡ chuyến…).
- R0_Sales_analysis: MỌI bảng / biểu đồ.
- R0_Sales_decisions: điều khoản từng khách (CI, SL type, SL, shelf life, order deadline, trade unit, payment term, promotional pressure, promotion horizon, ô MỚI), ord.mgmt (shortage rule, thứ tự), cat.mgmt (SKU × khách).
- R0_Sales_options: lựa chọn / khoảng cho phép của từng ô hợp đồng.
- R0_Sales_decisionlog: nguyên văn.

G. SUPPLY CHAIN
- R0_SC_dashboard: biểu đồ KPI.
- R0_SC_component: theo nguyên liệu, MỌI cột (reliability, stock pieces / liters, stock weeks, stock value, economic inventory, demand / tuần, OBSOLETES, availability, bias, amount purchased, số lần giao, order size…).
- R0_SC_product: theo SKU, MỌI cột (stock weeks, stock value, economic inventory, demand, obsoletes % và € / tuần, SL pieces / order lines, MAPE, bias, plan adherence, batches, start-up loss, rejects…).
- R0_SC_daily: "inventory development": cột A = ngày 0…130, rồi từng nguyên liệu, 1 cột trống, rồi từng SKU (đơn vị như biểu đồ).
- R0_SC_weekly_demand: nhu cầu theo tuần nếu có (Sales hoặc SC): dòng = tuần 1…26, cột = SKU. Không có → README "không thấy".
- R0_SC_analysis: MỌI bảng / biểu đồ khác.
- R0_SC_decisions: safety stock + lot size từng nguyên liệu; production interval + safety stock từng SKU; frozen period; strategy; ô MỚI.
- R0_SC_decisionlog: nguyên văn.

H. BẢNG ANALYSIS TỔNG (nếu có mục Analysis theo đối tượng: Component, Supplier, Supplier - Component, Bottling line, Mixers, Customer, Customer - Product, Product, Warehouse, Distributor, Product - Warehouse…)
- Mỗi bảng 1 tab AN_<tên>. Mọi cột, mọi round chọn được (−2, −1, 0), round ở cột A.

I. INFO CENTER — NGUYÊN VĂN, ĐỌC HẾT
- R0_InfoCenter: mỗi mục 1 dòng: chương | mục | NGUYÊN VĂN. Đọc HẾT mọi chương, không tóm tắt. Đặc biệt: kho (định mức giờ, pallet, overflow, FTE, thời vụ, tank yard), dây chuyền (số ca, changeover, start-up loss, SMED, speed, PM, training, outsourcing), máy trộn, NCC (CI, reliability, window, trade unit, payment term, lead time), khách (SL, penalty / bonus, shelf life, deadline, promotion), SC (safety stock, lot size, interval, frozen period, strategy), Finance (ROI, investment, interest, payment terms), xếp hạng.
- R0_Luat_moi: so với nội dung một game TFC thông thường, liệt kê MỌI luật / định mức / chi phí trông MỚI hoặc LẠ (ghi chương + nguyên văn).

J. MỤC MỚI CỦA VÒNG CHÍNH THỨC (rất quan trọng)
- R0_moi: với MỖI mục, có thì chép đủ (màn hình, ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center); không thấy → "không thấy":
  · Strategy (responsive / efficient / … và ràng buộc với frozen period)
  · VMI (Vendor Managed Inventory)
  · Supplier Development
  · Outsourcing (sản xuất, kho, tank yard)
  · External Collaboration
  · CO2 / sustainability
  · NCC / khách / SKU / máy / màn hình / ô mới khác.

==================== KẾT THÚC ====================
- Tab README (đầu file): tab | số dòng | ô "thiếu" + lý do | màn hình không vào được | phương pháp đọc biểu đồ | nút cố ý không bấm.
- Tự kiểm: mở lại R0_Finance, R0_Pur_market và 2 tab nhiều số nhất, so ngẫu nhiên 10 ô với game, ghi kết quả vào README.
- Báo lại: ROI, Operating profit, Investment, Realized revenue Round 0; NCC đang dùng từng nguyên liệu và số NCC trên thị trường; tên khách, SKU, máy trộn, dây chuyền; danh sách mục mới / luật mới.
```

---

## Phần dùng chung cho P1–P4

Mỗi prompt P1–P4 dưới đây **đã chứa sẵn** phần luật chung, chỉ cần copy nguyên khối của phòng mình.

## P1 — Purchasing Round 1 + đo CI (Sheet "TFC Official R1")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, vòng thi CHÍNH THỨC của The Fresh Connection, DỮ LIỆU MỚI HOÀN TOÀN. Tài khoản đã đăng nhập là VP PURCHASING. Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R1">. Sheet này 4 người cùng ghi: CHỈ tạo / sửa tab bắt đầu bằng R1_Pur_ (và TIEN_DO_PUR, README_PUR, GHI_CHU_i_PUR), không đụng tab khác.
Nhiệm vụ: (1) chép toàn bộ màn hình Purchasing Round 1 (hợp đồng đang áp dụng, mọi lựa chọn, thị trường NCC đầy đủ, mục mới); (2) ĐO CONTRACT INDEX (CI) bằng Negotiate → Calculate để làm bảng CI.

==================== LUẬT BẮT BUỘC ====================
1. ĐƯỢC bấm: Negotiate, Calculate (trong cửa sổ Negotiate), Cancel / đóng, mở dropdown / bóng đèn / (i), xem NCC trong supplier market.
   KHÔNG BAO GIỜ bấm: Deal, Terminate (có phí hủy), Save, Submit, nút Calculate chung của round. Không chắc một nút làm gì → không bấm, hỏi tôi.
2. Thanh "Round" chọn 1. Ô A1 mỗi tab: "Round 1 — Purchasing > <màn hình>".
3. Chép NGUYÊN VĂN, không làm tròn, không tính. Game: dấu phẩy ngăn nghìn, dấu chấm thập phân (67,394 → 67394; 0.2231). CI đủ 4 chữ số. % dạng %. € bỏ ký hiệu.
4. Ô trống → để trống. Không đọc được → "thiếu" + lý do ở README_PUR. KHÔNG đoán, không lấy từ vòng trial.
5. Tên tiếng Anh như game, đúng thứ tự, đúng chính tả. Dòng 2 là tiêu đề cột. Nhãn bắt đầu bằng "=", "+", "-" → gõ ' ở đầu (trial bị #ERROR!). ΔCI dương ghi dạng số, không gõ "+".
6. Mở hết nút mở rộng, cuộn hết, lật hết trang. Mọi (i) và bóng đèn → GHI_CHU_i_PUR (màn hình | tên ô | nội dung).
7. Tab TIEN_DO_PUR tạo đầu tiên (tab / NCC | trạng thái | số dòng | ghi chú), cập nhật sau mỗi tab / mỗi NCC. Phiên sau đọc tab này làm tiếp.
8. Màn hình nào không có trong danh sách: vẫn chép, tên R1_Pur_<tên>. Thà thừa còn hơn thiếu.
9. Nếu Round 1 ĐÃ có kết quả (đã tính xong): chép thêm R1_Pur_dashboard (mọi KPI, round −2…1, nhận xét), R1_Pur_supplier, R1_Pur_component, R1_Pur_analysis (mọi cột), và R1_Finance nếu xem được (Expand all, mọi dòng, cột cuối "Cấp"). Chưa có → ghi "chưa có kết quả" ở README_PUR.

==================== PHẦN 1: CHÉP (chỉ đọc) ====================
- R1_Pur_decisions: TỪNG nguyên liệu: NCC đang chọn, CI trên màn hình, quality, lead time, transport, trade unit, delivery window, payment term, start payment term, agreed delivery reliability, free capacity, certification, quốc gia, đã Deal hay chỉ đang nhập. Đây là GỐC, chép TRƯỚC khi bấm bất cứ gì.
- R1_Pur_market: MỌI NCC của MỌI nguyên liệu (kể cả chưa dùng): supplier, đang dùng?, basic CI, CI niêm yết, quality, lead time theo từng phương tiện, transport, trade unit, giá / bảng phí vận chuyển, certification, quốc gia, free capacity, reliability niêm yết, CO2, mọi thông số khác + bóng đèn. Đếm số NCC từng nguyên liệu, ghi README_PUR. NCC nào trông MỚI / khác thường → ghi chú.
- R1_Pur_options: TỪNG nguyên liệu: mọi lựa chọn mỗi dropdown (trade unit, quality, window, transport, start payment term, ô mới) và khoảng cho phép (payment term, agreed reliability: min – max, bước).
- R1_Pur_rm_inspection: ô RM inspection / quality check nếu nằm ở Purchasing.
- R1_Pur_moi: Supplier Development, VMI, External Collaboration, CO2, mọi màn hình / ô mới ở Purchasing: ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center. Không thấy → "không thấy".
- R1_Pur_luat: nguyên văn mọi mục Info Center về Purchasing (CI, reliability, window, trade unit, payment term, lead time, rejection, free capacity, certification, mục mới).
- R1_Pur_kpi: TOÀN BỘ tab kpis của phòng (KHÔNG tick / bỏ tick ô nào):
  · MỌI KPI có thể chọn, kể cả KPI CHƯA tick: tên KPI | đang tick? | đơn vị | định nghĩa / cách tính (nguyên văn (i) hoặc Info Center) | giá trị round −2, −1, 0, 1 nếu màn hình hiện | benchmark / mục tiêu nếu có.
  · Giới hạn chọn: được tick tối đa mấy KPI, có KPI bắt buộc không (vd ROI), có hạn chót đổi không.
  · Nguyên văn Info Center về KPI: KPI dùng để làm gì, có tính vào điểm phòng / xếp hạng không, tính thế nào.
  · Với MỖI KPI đang tick: chép biểu đồ dashboard tương ứng (mọi điểm, mọi đường, nhận xét).
- R1_Pur_decisionlog: nguyên văn (mọi dòng, thời gian, người sửa).

==================== PHẦN 2: ĐO CI (tab R1_Pur_negotiate) ====================
CỘT (dòng 2): Nguyên liệu | NCC | Tổ hợp (MỌI ô đã đổi so với niêm yết) | CI sau Calculate | ΔCI so với niêm yết | Lead time hiển thị | Ghi chú

Cách đo: Negotiate với NCC → đổi ĐÚNG 1 ô so với điều kiện niêm yết của NCC đó (ô khác giữ niêm yết) → Calculate → chép CI + lead time → Cancel. Lần sau Negotiate lại từ đầu; nếu cửa sổ giữ giá trị lần trước thì đặt lại về niêm yết trước. Popup / cảnh báo → chép nguyên văn vào Ghi chú. Ô khóa → 1 dòng "khóa". CI bất thường (vd > 2) → vẫn chép, ghi "bất thường" (trial: reliability 100% ra 3.02 là lỗi game).

Dòng đầu tiên của mỗi NCC: "niêm yết" (Negotiate → Calculate không đổi gì).

NCC nào (làm hết mức trước rồi sang mức sau, cập nhật TIEN_DO_PUR):
- Mức 1: NCC đang dùng của từng nguyên liệu.
- Mức 2: mỗi nguyên liệu 2–3 NCC đáng cân nhắc nhất: CI niêm yết thấp nhất, lead time ngắn nhất, quality High / reliability cao nhất.
- Mức 3: MỌI NCC còn lại (ít nhất: niêm yết, payment term min / max, agreed reliability −5 / +2).

Ô nào (mỗi NCC mức 1–2):
- Quality: MỌI lựa chọn.
- Trade unit: MỌI lựa chọn.
- Delivery window: MỌI lựa chọn.
- Transport (nếu chọn được Truck / Boat / …): MỌI lựa chọn, ghi cả lead time.
- Payment term: MỌI giá trị nguyên trong khoảng cho phép.
- Agreed reliability: niêm yết −10, −5, −2, +2, +4 và mức tối đa (trừ 100%).
- Start payment term và ô mới (VMI, supplier development, CO2… nếu nằm trong Negotiate): MỌI lựa chọn.

Kiểm tra cộng dồn: với NCC đang dùng của 2 nguyên liệu, đo 3 tổ hợp đổi 2–3 ô cùng lúc. Ghi CI thực tế + Ghi chú "tổng từng mục = … (lệch …)".

==================== KẾT THÚC ====================
- Đọc lại trang agreements: dòng "ĐÃ KIỂM TRA: không đổi" cuối R1_Pur_negotiate kèm hợp đồng từng nguyên liệu. Ô nào KHÁC gốc ở R1_Pur_decisions → báo tôi ngay, không tự sửa.
- README_PUR: tab | số dòng | ô thiếu | ô khóa | CI bất thường | nút cố ý không bấm.
- Tự kiểm 10 ô ngẫu nhiên so với game.
- Báo lại: hợp đồng hiện tại từng nguyên liệu, số NCC thị trường, số dòng CI đã đo theo mức, kết quả kiểm tra cộng dồn, mục mới / luật mới.
```

## P2 — Operations Round 1 (Sheet "TFC Official R1")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, vòng thi CHÍNH THỨC của The Fresh Connection, DỮ LIỆU MỚI HOÀN TOÀN. Tài khoản đã đăng nhập là VP OPERATIONS. Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R1">. CHỈ tạo / sửa tab bắt đầu bằng R1_Ops_ (và TIEN_DO_OPS, README_OPS, GHI_CHU_i_OPS), không đụng tab khác.
Nhiệm vụ: chép TOÀN BỘ màn hình Operations Round 1: mọi ô quyết định đang nhập, mọi lựa chọn, chi phí, bảng máy, mục mới, luật.

==================== LUẬT BẮT BUỘC ====================
1. CHỈ ĐỌC. Operations không có Negotiate. KHÔNG bấm Save, Submit, nút Calculate chung của round (= nộp bài), không đổi máy, không sửa rồi lưu. Mở dropdown / bóng đèn / (i) xem rồi đóng, KHÔNG chọn. Lỡ đổi ô → rời trang không lưu, ghi README_OPS.
   Ngoại lệ: nếu màn hình có nút chỉ để XEM trước chi phí / tác dụng (preview, simulate, "show costs"…) và chắc chắn không lưu → được bấm, ghi rõ ở README_OPS.
2. Thanh "Round" chọn 1. Ô A1 mỗi tab: "Round 1 — Operations > <màn hình>".
3. Chép NGUYÊN VĂN, không làm tròn. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. % dạng %. € bỏ ký hiệu.
4. Ô trống → để trống. Không đọc được → "thiếu" + lý do. KHÔNG đoán, không lấy từ vòng trial.
5. Tên tiếng Anh như game, đúng thứ tự. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu.
6. Mỗi ô quyết định 1 dòng, cột: Màn hình | Đối tượng | Tên ô | Giá trị đang nhập Round 1 | Giá trị Round 0 (nếu hiện) | Mọi lựa chọn / khoảng cho phép (min – max, bước) | Chi phí / tác dụng ghi trên màn hình | Nội dung (i) / bóng đèn.
7. Mở hết, cuộn hết, lật hết trang. Mọi (i) / bóng đèn → GHI_CHU_i_OPS.
8. TIEN_DO_OPS tạo đầu tiên, cập nhật sau mỗi tab.
9. Màn hình không có trong danh sách: vẫn chép, tên R1_Ops_<tên>.
10. Nếu Round 1 ĐÃ có kết quả: chép thêm R1_Ops_dashboard, R1_Ops_warehousing, R1_Ops_warehousing_daily (biểu đồ theo ngày, từng điểm), R1_Ops_mixing_bottling (Run / Changeover / Breakdown / Unused / Overtime, plan adherence, start-up loss), R1_Ops_analysis, R1_Finance nếu xem được. Chưa có → "chưa có kết quả".

==================== DANH SÁCH TAB ====================
- R1_Ops_decisions: MỌI ô theo thứ tự màn hình:
  · Inbound: RM inspection từng NCC, pallet locations kho NL, FTE kho NL, intake time.
  · Tank yard / outsourcing tank yard.
  · Mixing: máy trộn đang chọn.
  · Bottling: dây chuyền, số ca, preventive maintenance, solve breakdowns training, SMED, increase speed.
  · Outbound: pallet locations kho TP, FTE kho TP.
  · Ô MỚI (outsourcing sản xuất, CO2, …).
- R1_Ops_machines: MỌI máy trộn (mẻ min / max, phí / năm, phí / giờ, đầu tư, giờ trộn, vệ sinh, phí đổi máy) và MỌI dây chuyền (tốc độ L / giờ, công nhân / ca, phí / năm, đầu tư, formula / size changeover, start-up loss %, hỏng, độ nhạy chất lượng bao bì, phí đổi). Ghi máy nào CHỌN ĐƯỢC, máy nào KHÓA / xám ở Round 1. Bóng đèn từng máy.
- R1_Ops_costs: mọi bảng chi phí / định mức hiện trên màn hình Operations (€ / pallet location, € / FTE, thời vụ € / giờ, overflow € / pallet / ngày, tank yard, số giờ / ca…).
- R1_Ops_moi: Outsourcing (sản xuất / kho / tank yard), CO2, strategy, mọi màn hình / ô mới: ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center. Không thấy → "không thấy".
- R1_Ops_luat: nguyên văn MỌI mục Info Center về Operations (kho NL, tank yard, kho TP: định mức giờ nhận / cấp / soạn hàng, overflow, FTE, thời vụ; máy trộn; dây chuyền: số ca, changeover, start-up loss, SMED, speed, PM, training, hỏng, outsourcing; RM inspection; mục mới).
- R1_Ops_kpi: TOÀN BỘ tab kpis của phòng (KHÔNG tick / bỏ tick ô nào):
  · MỌI KPI có thể chọn, kể cả KPI CHƯA tick: tên KPI | đang tick? | đơn vị | định nghĩa / cách tính (nguyên văn (i) hoặc Info Center) | giá trị round −2, −1, 0, 1 nếu màn hình hiện | benchmark / mục tiêu nếu có.
  · Giới hạn chọn: được tick tối đa mấy KPI, có KPI bắt buộc không (vd ROI), có hạn chót đổi không.
  · Nguyên văn Info Center về KPI: KPI dùng để làm gì, có tính vào điểm phòng / xếp hạng không, tính thế nào.
  · Với MỖI KPI đang tick: chép biểu đồ dashboard tương ứng (mọi điểm, mọi đường, nhận xét).
- R1_Ops_decisionlog: nguyên văn.

==================== KẾT THÚC ====================
- README_OPS: tab | số dòng | ô thiếu | ô khóa | nút cố ý không bấm | lỡ đổi gì không.
- Tự kiểm 10 ô ngẫu nhiên so với game.
- Báo lại: tóm tắt giá trị đang nhập từng ô, máy chọn được / bị khóa, mục mới / luật mới.
```

## P3 — Sales Round 1 + đo CI (Sheet "TFC Official R1")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, vòng thi CHÍNH THỨC của The Fresh Connection, DỮ LIỆU MỚI HOÀN TOÀN. Tài khoản đã đăng nhập là VP SALES. Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R1">. CHỈ tạo / sửa tab bắt đầu bằng R1_Sales_ (và TIEN_DO_SALES, README_SALES, GHI_CHU_i_SALES), không đụng tab khác.
Nhiệm vụ: (1) chép toàn bộ màn hình Sales Round 1 (hợp đồng khách, lựa chọn, ord.mgmt, cat.mgmt, mục mới); (2) ĐO CONTRACT INDEX (CI) bằng Negotiate → Calculate để làm bảng CI.

==================== LUẬT BẮT BUỘC ====================
1. ĐƯỢC bấm: Negotiate, Calculate (trong cửa sổ Negotiate), Cancel / đóng, mở dropdown / bóng đèn / (i).
   KHÔNG BAO GIỜ bấm: Deal, Terminate (có phí hủy), Save, Submit, nút Calculate chung của round. Không đổi ord.mgmt / cat.mgmt. Không chắc → không bấm, hỏi tôi.
2. Thanh "Round" chọn 1. Ô A1 mỗi tab: "Round 1 — Sales > <màn hình>".
3. Chép NGUYÊN VĂN. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. CI đủ 4 chữ số. % dạng %.
4. Ô trống → để trống. Không đọc được → "thiếu" + lý do. KHÔNG đoán, không lấy từ vòng trial.
5. Tên tiếng Anh như game, đúng thứ tự. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu. Chênh CI dương ghi dạng số.
6. Mở hết, cuộn hết, lật hết trang. Mọi (i) / bóng đèn → GHI_CHU_i_SALES.
7. TIEN_DO_SALES tạo đầu tiên, cập nhật sau mỗi tab / mỗi khách.
8. Màn hình không có trong danh sách: vẫn chép, tên R1_Sales_<tên>.
9. Nếu Round 1 ĐÃ có kết quả: chép thêm R1_Sales_dashboard, R1_Sales_customer, R1_Sales_product, R1_Sales_customer_product, R1_Sales_product_customer, R1_Sales_analysis (mọi cột), R1_Finance nếu xem được. Chưa có → "chưa có kết quả".

==================== PHẦN 1: CHÉP (chỉ đọc) ====================
- R1_Sales_decisions: TỪNG khách: CI trên màn hình, SL type, SL hứa, shelf life, order deadline, trade unit, payment term, promotional pressure, promotion horizon, ô MỚI; đã Deal hay đang nhập; thông tin khách (số cửa hàng, thị phần, value for money, bóng đèn). Đây là GỐC, chép TRƯỚC khi bấm gì.
- R1_Sales_options: mọi lựa chọn / khoảng cho phép (min – max, bước) của từng ô hợp đồng.
- R1_Sales_ordmgmt: shortage rule, thứ tự ưu tiên khách, mọi ô khác.
- R1_Sales_catmgmt: bảng SKU × khách (bật / tắt), mọi ô khác.
- R1_Sales_moi: External Collaboration, webshop, strategy, CO2, khách / SKU mới, mọi màn hình / ô mới: ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center. Không thấy → "không thấy".
- R1_Sales_luat: nguyên văn mọi mục Info Center về Sales (CI, SL type, SL, penalty / bonus, shelf life, deadline, trade unit, payment term, promotion, shortage rule, mục mới).
- R1_Sales_kpi: TOÀN BỘ tab kpis của phòng (KHÔNG tick / bỏ tick ô nào):
  · MỌI KPI có thể chọn, kể cả KPI CHƯA tick: tên KPI | đang tick? | đơn vị | định nghĩa / cách tính (nguyên văn (i) hoặc Info Center) | giá trị round −2, −1, 0, 1 nếu màn hình hiện | benchmark / mục tiêu nếu có.
  · Giới hạn chọn: được tick tối đa mấy KPI, có KPI bắt buộc không (vd ROI), có hạn chót đổi không.
  · Nguyên văn Info Center về KPI: KPI dùng để làm gì, có tính vào điểm phòng / xếp hạng không, tính thế nào.
  · Với MỖI KPI đang tick: chép biểu đồ dashboard tương ứng (mọi điểm, mọi đường, nhận xét).
- R1_Sales_decisionlog: nguyên văn.

==================== PHẦN 2: ĐO CI (tab R1_Sales_negotiate) ====================
Dòng đầu tab: "HỢP ĐỒNG HIỆN TẠI TRƯỚC KHI BẮT ĐẦU" + hợp đồng từng khách (copy từ R1_Sales_decisions).
CỘT (dòng 2): Khách | Mục đổi (mỗi lần 1 mục) | Giá trị gốc | Thử | CI sau Calculate | Chênh CI so với CI gốc (tuyệt đối) | Ghi chú

Cách đo: Negotiate → đổi ĐÚNG 1 ô so với gốc (ô khác giữ gốc) → Calculate → chép CI → Cancel. Lần sau Negotiate lại; cửa sổ giữ giá trị cũ thì đặt về gốc trước. Popup / cảnh báo → nguyên văn vào Ghi chú. Ô khóa → 1 dòng "khóa" (trial: SL type, promotion, horizon bị khóa).

Với TỪNG khách đo:
- Payment term (tuần): MỌI giá trị nguyên trong khoảng cho phép, trừ gốc.
- Service level (%): gốc −5, −3, −2, −1, +1, +2, +3, +4, và mức tối đa.
- Shelf life (%): gốc −10, −5, −2, +2, +5, +10, và mức tối đa.
- Order deadline: MỌI lựa chọn.
- Trade unit: MỌI lựa chọn.
- Service level type, promotional pressure, promotion horizon: MỌI lựa chọn (khóa thì ghi "khóa").
- Ô mới (nếu có): MỌI lựa chọn.

Kiểm tra cộng dồn: với 2 khách lớn nhất, mỗi khách 2 tổ hợp đổi 2–3 ô cùng lúc (vd SL +1 & payment term +2; shelf life +2 & deadline muộn nhất & trade unit nhỏ nhất). Ghi CI thực tế + "tổng từng mục = … (lệch …)".

==================== KẾT THÚC ====================
- Đọc lại trang agreements + ord.mgmt + cat.mgmt: dòng "ĐÃ KIỂM TRA: không đổi" cuối R1_Sales_negotiate kèm hợp đồng từng khách. Ô nào KHÁC gốc → báo tôi ngay, không tự sửa.
- README_SALES: tab | số dòng | ô thiếu | ô khóa | nút cố ý không bấm.
- Tự kiểm 10 ô ngẫu nhiên.
- Báo lại: hợp đồng hiện tại từng khách, số dòng CI đã đo, ô khóa, kết quả kiểm tra cộng dồn, mục mới / luật mới.
```

## P4 — Supply Chain Round 1 (Sheet "TFC Official R1")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, vòng thi CHÍNH THỨC của The Fresh Connection, DỮ LIỆU MỚI HOÀN TOÀN. Tài khoản đã đăng nhập là VP SUPPLY CHAIN. Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R1">. CHỈ tạo / sửa tab bắt đầu bằng R1_SC_ (và TIEN_DO_SC, README_SC, GHI_CHU_i_SC), không đụng tab khác.
Nhiệm vụ: chép TOÀN BỘ màn hình Supply Chain Round 1: mọi ô quyết định đang nhập, khoảng cho phép, strategy, mục mới, luật.

==================== LUẬT BẮT BUỘC ====================
1. CHỈ ĐỌC. Supply Chain không có Negotiate. KHÔNG bấm Save, Submit, nút Calculate chung của round (= nộp bài), không sửa rồi lưu. Mở dropdown / bóng đèn / (i) xem rồi đóng, KHÔNG chọn. Lỡ đổi ô → rời trang không lưu, ghi README_SC.
   Ngoại lệ: nút chỉ để XEM trước (preview / simulate / "show") và chắc chắn không lưu → được bấm, ghi rõ ở README_SC.
2. Thanh "Round" chọn 1. Ô A1 mỗi tab: "Round 1 — Supply Chain > <màn hình>".
3. Chép NGUYÊN VĂN. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. % dạng %.
4. Ô trống → để trống. Không đọc được → "thiếu" + lý do. KHÔNG đoán, không lấy từ vòng trial.
5. Tên tiếng Anh như game, đúng thứ tự. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu.
6. Mỗi ô quyết định 1 dòng, cột: Màn hình | Đối tượng (nguyên liệu / SKU) | Tên ô | Giá trị đang nhập Round 1 | Giá trị Round 0 (nếu hiện) | Khoảng cho phép (min – max, bước) / lựa chọn | Câu giải thích cạnh ô | Nội dung (i).
7. Mở hết, cuộn hết. Mọi (i) / bóng đèn → GHI_CHU_i_SC.
8. TIEN_DO_SC tạo đầu tiên, cập nhật sau mỗi tab.
9. Màn hình không có trong danh sách: vẫn chép, tên R1_SC_<tên>.
10. Nếu Round 1 ĐÃ có kết quả: chép thêm R1_SC_dashboard, R1_SC_component, R1_SC_product (mọi cột, kể cả obsoletes), R1_SC_daily (inventory development: cột A ngày 0…130, từng nguyên liệu, 1 cột trống, từng SKU), R1_SC_analysis, R1_Finance nếu xem được. Chưa có → "chưa có kết quả".

==================== DANH SÁCH TAB ====================
- R1_SC_decisions: safety stock + lot size TỪNG nguyên liệu; production interval + safety stock TỪNG SKU; frozen period; mọi ô khác trên màn hình planning. Kèm đơn vị (tuần / ngày) và khoảng cho phép.
- R1_SC_strategy: STRATEGY (responsive / efficient / …): mọi lựa chọn, giá trị đang chọn, ràng buộc với frozen period (strategy nào cần frozen bao nhiêu), tác dụng / chi phí, nguyên văn Info Center. Không có → "không thấy".
- R1_SC_forecast: mọi bảng / biểu đồ dự báo hoặc nhu cầu hiện ở màn hình SC Round 1 (nhu cầu / tuần từng SKU, nhu cầu nguyên liệu…), từng điểm.
- R1_SC_moi: VMI, External Collaboration, Outsourcing, CO2, mọi màn hình / ô mới: ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center. Không thấy → "không thấy".
- R1_SC_luat: nguyên văn MỌI mục Info Center về Supply Chain (safety stock, lot size, production interval, frozen period, strategy, availability, obsolete / hạn dùng, VMI, mục mới).
- R1_SC_kpi: TOÀN BỘ tab kpis của phòng (KHÔNG tick / bỏ tick ô nào):
  · MỌI KPI có thể chọn, kể cả KPI CHƯA tick: tên KPI | đang tick? | đơn vị | định nghĩa / cách tính (nguyên văn (i) hoặc Info Center) | giá trị round −2, −1, 0, 1 nếu màn hình hiện | benchmark / mục tiêu nếu có.
  · Giới hạn chọn: được tick tối đa mấy KPI, có KPI bắt buộc không (vd ROI), có hạn chót đổi không.
  · Nguyên văn Info Center về KPI: KPI dùng để làm gì, có tính vào điểm phòng / xếp hạng không, tính thế nào.
  · Với MỖI KPI đang tick: chép biểu đồ dashboard tương ứng (mọi điểm, mọi đường, nhận xét).
- R1_SC_decisionlog: nguyên văn.

==================== KẾT THÚC ====================
- README_SC: tab | số dòng | ô thiếu | ô khóa | nút cố ý không bấm | lỡ đổi gì không.
- Tự kiểm 10 ô ngẫu nhiên.
- Báo lại: tóm tắt giá trị đang nhập từng ô, strategy, mục mới / luật mới.
```

---

## Sau khi có file (việc của Claude Code, chờ người dùng ra lệnh)

1. `git mv` vào `data/official/TFC_Official_R0.xlsx` và `data/official/TFC_Official_R1.xlsx`. File trial giữ nguyên.
2. `scripts/build-data-official.ts`: tab `R0_*` → `src/data/official/round0.json` (cùng cấu trúc `round0.json` trial); `R1_*_negotiate` → bảng CI cho `ciLookup.ts`.
3. `tests/official-fidelity.test.ts`: không đổi quyết định → mọi số = đúng sheet chính thức.
4. Báo người dùng chỗ khớp, hệ số trial cần kiểm lại, mục mới chưa mô hình. **Hỏi trước** khi đổi web sang dữ liệu chính thức.
