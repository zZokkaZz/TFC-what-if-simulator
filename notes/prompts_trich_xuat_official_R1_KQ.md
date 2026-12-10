# Prompt trích dữ liệu KẾT QUẢ ROUND 1 + màn hình ROUND 2 (vòng chính thức, 10/12/2026)

Round 1 chính thức đã có kết quả. Dashboard SC thấy ngay [game]: ROI Round 1 **22,5%** (model dự kiến 18,4%), Overflow kho NL 1,7%, Stock components 3,4 tuần, Stock products 3,4 tuần. Có công cụ mới **Production interval tool** (menu trái, Supply Chain).

5 prompt, mỗi prompt tự đủ (dán 1 lần):

| Prompt | Tài khoản | Ghi vào Google Sheet | Tải về, upload lên repo (thư mục gốc) |
|---|---|---|---|
| **K0 — Kết quả Round 1 toàn bộ** | 1 tài khoản bất kỳ | **"TFC Official R1 KQ"** | `TFC Official R1 KQ.xlsx` |
| **K1 — Purchasing Round 2** (mới + đo CI) | VP Purchasing | **"TFC Official R2"** (chung, share 4 tài khoản) | `TFC Official R2.xlsx` (tải 1 lần sau khi cả 4 xong) |
| **K2 — Operations Round 2** (mới) | VP Operations | "TFC Official R2" | |
| **K3 — Sales Round 2** (mới + đo CI) | VP Sales | "TFC Official R2" | |
| **K4 — Supply Chain Round 2** (mới + **Production interval tool**) | VP Supply Chain | "TFC Official R2" | |

- **Model:** Claude chat có trình duyệt (Claude in Chrome), **Opus 5.5, effort High** cho cả 5 (như các lần trước). Không dùng Max / xhigh (phiên dài dễ đứt), không dùng Medium / Low (bỏ sót dòng).
- **Thứ tự:** K0 trước (quan trọng nhất). K1–K4 chạy song song được (4 tài khoản, 4 phiên).
- **Đứt phiên:** mở phiên mới, dán lại đúng prompt đó + câu **"TIẾP TỤC từ tab TIEN_DO"**.
- **Nút được bấm:** K1, K3 được **Negotiate → Calculate → Cancel** (chỉ tính CI, không đổi hợp đồng). K4 được dùng Production interval tool (xem luật trong K4). **Cấm Deal, Terminate, Save, Edit-rồi-lưu, Select máy, nút Calculate chung của round (= nộp bài).**
- **Gửi Claude Code:** upload 2 file .xlsx vào thư mục gốc repo (hoặc gửi trong chat), nhắn: *"Có file kết quả R1 và màn hình R2, làm theo notes/prompts_trich_xuat_official_R1_KQ.md mục Sau khi có file"*.

---

## K0 — Kết quả Round 1 toàn bộ (Sheet "TFC Official R1 KQ")

```text
Bạn là người nhập liệu cực kỳ cẩn thận. Game The Fresh Connection (TFC), vòng thi CHÍNH THỨC, Team 48. Round 1 ĐÃ TÍNH XONG. Nhiệm vụ: CHỈ ĐỌC, chép TOÀN BỘ KẾT QUẢ ROUND 1 (kèm lịch sử round −2, −1, 0 khi màn hình hiện) của Finance, 4 phòng, Analysis, KPI, xếp hạng, thư, vào Google Sheet: <DÁN LINK "TFC Official R1 KQ">. Một số sai là cả phân tích sai.

==================== LUẬT BẮT BUỘC ====================
1. CHỈ ĐỌC. Không bấm Save, Calculate, Negotiate, Deal, Terminate, Select, Submit, Edit-rồi-lưu. Mở dropdown / bóng đèn / (i) để xem thì được, đóng lại không chọn. Không chắc một nút làm gì → không bấm, ghi README.
2. Thanh "Round" bên trái chọn **1** (kết quả Round 1; game đang ở Round 2 nên Round 1 là "history"). Mỗi lần đổi màn hình kiểm lại vẫn Round 1. Ô A1 mỗi tab: "Round 1 KQ — <Phòng> > <màn hình / tab con>".
3. Chép NGUYÊN VĂN số: không làm tròn, không tính, không đổi đơn vị. Game: dấu phẩy ngăn nghìn, dấu chấm thập phân (67,394 / 0.2231) → nhập số 67394 / 0.2231. % nhập dạng % (96.1%). € bỏ ký hiệu. Số âm giữ dấu trừ. CI đủ 4 chữ số.
4. Ô trống → để trống. Không đọc được → "thiếu" + lý do ở README. TUYỆT ĐỐI không đoán, không suy ra, không lấy từ trí nhớ hay từ round khác.
5. Tên cột / dòng tiếng Anh như game, đúng thứ tự, đúng chính tả tên NCC / khách / SKU / máy. Dòng 2 mỗi tab là tiêu đề cột.
6. Nhãn bắt đầu bằng "=", "+", "-" (vd "- Penalty") phải gõ ' ở đầu, tránh lỗi #ERROR!.
7. Dòng tổng / dòng nhóm chép thành dòng riêng; cột cuối "Cấp": 1 = tổng lớn nhất, 2, 3… = chi tiết hơn.
8. Mở HẾT nút mở rộng (+, Expand all, mũi tên), cuộn hết bảng dài, lật hết trang.
9. Mọi (i) và bóng đèn 💡 MỚI hoặc có số Round 1: chép nguyên văn vào tab GHI_CHU_i (màn hình | tên ô | nội dung).
10. Biểu đồ: chép MỌI điểm. Dashboard: giá trị round −2, −1, 0, 1 của MỌI đường (đội + dải các đội / benchmark nếu có) + nguyên văn nhận xét / alert. Biểu đồ theo ngày / tuần: mỗi dòng 1 ngày / tuần, mỗi cột 1 đường. Đọc được dữ liệu biểu đồ từ trang thì dùng; không thì rê chuột từng điểm. Ghi phương pháp ở A1.
11. Sau MỖI tab: đếm dòng / cột so với màn hình; bảng có dòng tổng thì cộng dòng con so với tổng (lệch làm tròn → ghi chú, KHÔNG sửa số).
12. Tab TIEN_DO tạo đầu tiên: tab | trạng thái (chưa / đang / xong) | số dòng | ghi chú. Cập nhật sau mỗi tab. Phiên sau đọc TIEN_DO để làm tiếp.
13. Màn hình / tab con nào KHÔNG có trong danh sách: vẫn chép, tên R1_<Phòng>_<tên>, ghi README. Thà thừa còn hơn thiếu.

==================== DANH SÁCH TAB ====================

A. FINANCE (làm trước, quan trọng nhất)
- R1_Finance: Finance report Round 1, Expand all, MỌI dòng: Realized revenue, Contracted sales từng khách, Penalty / Bonus từng khách, Gross margin, Purchase value từng NCC, Production costs từng dòng, Indirect costs từng dòng (overhead, energy, water, interest, pallet locations, overflow, outsourcing tank yard, personnel, flexible manpower, distribution, inbound / outbound order lines, SMED, increase speed, solve breakdowns training, contract / termination costs, CO2, dòng MỚI…), Operating profit, Investment từng dòng (Fixed, Stock, Machines, Payment terms…), ROI. Đủ mọi cột game hiện (Round 1, Round 0, Difference…). ĐẶC BIỆT: có dòng phí hủy hợp đồng (contract / termination / cancellation costs) không — ghi rõ "có, số …" hoặc "không có dòng".
- R1_Finance_khac: mọi bảng / biểu đồ khác trong Finance.

B. CÔNG TY, XẾP HẠNG, ĐIỂM PHÒNG, THƯ
- R1_MyCompany: mọi số, thông báo, ALERT (nguyên văn — alert là so sánh với các đội), mô tả.
- R1_Ranking: bảng xếp hạng (vị trí đội, ROI các đội nếu hiện) + điểm 4 phòng + nguyên văn giải thích.
- R1_Results_benchmark: trang kết quả từng phòng (results page): với MỖI KPI đang tick của MỖI phòng: giá trị của đội, dải các đội (min / max / trung bình / phân vị nếu có), giá trị đội giỏi nhất ("Best score" / highest-scoring team), đơn vị. Đây là số QUAN TRỌNG (chỉ có ở đây).
- R1_KPI: tab kpis của CẢ 4 phòng (chỉ đọc, không tick): KPI đang tick | phòng | giá trị round −2, −1, 0, 1 | benchmark nếu hiện.
- R1_Inbox: MỌI thư (cả thư cũ): ngày | người gửi | tiêu đề | NGUYÊN VĂN. Đánh dấu thư MỚI sau Round 1.

C. PURCHASING (Round 1)
- R1_Pur_dashboard: mọi biểu đồ KPI (−2…1).
- R1_Pur_supplier: bảng theo NCC, MỌI cột (contract index, quality, lead time, transport, trade unit, delivery window, payment term, agreed reliability, delivery reliability THỰC TẾ, rejection, purchase value, transport costs, costs per shipment, số lần giao, ORDER SIZE, free capacity, certification…).
- R1_Pur_component: theo nguyên liệu, MỌI cột.
- R1_Pur_analysis: MỌI bảng / biểu đồ.
- R1_Pur_decisionlog: nguyên văn.

D. OPERATIONS (Round 1)
- R1_Ops_dashboard: biểu đồ KPI.
- R1_Ops_warehousing: kho NL, tank yard, kho TP: capacity, usage, cube utilization, overflow % và €, order lines / tuần, pallets / tanks / tuần, hours / tuần, FTE, flexible manpower (FTE), outsourcing tank yard (tank-days / tuần)… MỌI cột.
- R1_Ops_warehousing_daily: MỌI biểu đồ theo ngày (giờ công / ngày kho NL, kho TP, pallet / ngày, tank yard…), ngày 1…130.
- R1_Ops_mixing_bottling: máy trộn (lô TB, cleaning %, giờ chạy, utilization…) và dây chuyền (Run, Changeover, Breakdown, Unused, Overtime: giờ / tuần và %; Production plan adherence; Start-up productivity loss €; outsourced; PM…) + số trên biểu đồ cột.
- R1_Ops_analysis: MỌI bảng / biểu đồ.
- R1_Ops_decisionlog: nguyên văn.

E. SALES (Round 1)
- R1_Sales_dashboard: biểu đồ KPI.
- R1_Sales_customer: theo khách, MỌI cột (revenue, CI, ATTAINED CI, SL pieces / order lines / orders, OSA, gross margin, distribution costs, ATTAINED SHELF LIFE, order lines, shipments, pallets, days in warehouse…).
- R1_Sales_product: theo SKU, MỌI cột.
- R1_Sales_customer_product và R1_Sales_product_customer: đủ cả 2 bảng.
- R1_Sales_distributor: distribution (chi phí, pallet theo cỡ chuyến…).
- R1_Sales_analysis: MỌI bảng / biểu đồ.
- R1_Sales_decisionlog: nguyên văn.

F. SUPPLY CHAIN (Round 1)
- R1_SC_dashboard: biểu đồ KPI.
- R1_SC_component: theo nguyên liệu, MỌI cột (reliability, stock, stock weeks, stock value, economic inventory, OBSOLETES, AVAILABILITY, amount purchased, số lần giao, ORDER SIZE…).
- R1_SC_product: theo SKU, MỌI cột (stock weeks, stock value, economic inventory, demand, OBSOLETES % và €, SL pieces / order lines, Forecast error (MAPE), Bias, production batches, start-up loss, rejects, plan adherence…).
- R1_SC_daily: "inventory development": cột A = ngày 0…130, rồi từng nguyên liệu, 1 cột trống, rồi từng SKU.
- R1_SC_weekly_demand: nhu cầu theo tuần nếu có: dòng = tuần 1…26, cột = SKU. Không có → "không thấy".
- R1_SC_analysis: MỌI bảng / biểu đồ khác.
- R1_SC_decisionlog: nguyên văn.

G. ANALYSIS TỔNG (mục Analysis theo đối tượng: Component, Supplier, Supplier - Component, Bottling line, Mixers, Customer, Customer fresh, Customer - Product, Product, Warehouse - Salesarea, Carrier - Warehouse, Salesarea - Customer - Product, Distributor, Product - Warehouse…)
- Mỗi bảng 1 tab AN_<tên>. MỌI cột, MỌI round chọn được (−2, −1, 0, 1), round ở cột A.

==================== KẾT THÚC ====================
- Tab README (đầu file): tab | số dòng | ô "thiếu" + lý do | màn hình không vào được | phương pháp đọc biểu đồ | nút cố ý không bấm.
- Tự kiểm: mở lại R1_Finance và 2 tab nhiều số nhất, so ngẫu nhiên 10 ô với game, ghi kết quả vào README.
- Báo lại: ROI, Operating profit, Investment, Realized revenue Round 1; penalty / bonus từng khách; SL order lines từng khách; plan adherence; delivery reliability thực tế 5 NCC; có phí hủy hợp đồng không; vị trí xếp hạng.
```

---

## Phần chung cho K1–K4 (đã chép sẵn trong từng prompt)

Mỗi prompt K1–K4 ghi vào Sheet chung "TFC Official R2", chỉ tạo / sửa tab có tiền tố của phòng mình. Mục tiêu: (1) chép màn hình quyết định ROUND 2 hiện tại (ô nào MỚI, ô nào mở khóa / khóa so với Round 1, lựa chọn mới, giá / thị trường đổi); (2) đo CI (Purchasing, Sales); (3) Production interval tool (Supply Chain).

## K1 — Purchasing Round 2 + đo CI (Sheet "TFC Official R2")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, game The Fresh Connection, vòng CHÍNH THỨC, Team 48. Tài khoản đã đăng nhập là VP PURCHASING. Game đang ở ROUND 2 (chưa nộp). Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R2">. Sheet 4 người cùng ghi: CHỈ tạo / sửa tab bắt đầu bằng R2_Pur_ (và TIEN_DO_PUR, README_PUR, GHI_CHU_i_PUR), không đụng tab khác.
Nhiệm vụ: (1) chép màn hình Purchasing ROUND 2: hợp đồng hiện tại, thị trường NCC, lựa chọn, mọi thứ MỚI / KHÁC so với Round 1; (2) ĐO CONTRACT INDEX (CI) bằng Negotiate → Calculate → Cancel.

==================== LUẬT BẮT BUỘC ====================
1. ĐƯỢC bấm: Negotiate, Calculate (trong cửa sổ Negotiate), Cancel / đóng, mở dropdown / bóng đèn / (i), xem NCC trong supplier market.
   KHÔNG BAO GIỜ bấm: Deal, Terminate, Save, Submit, nút Calculate chung của round. Không chắc → không bấm, hỏi tôi.
2. Thanh "Round" chọn 2 (current). Ô A1 mỗi tab: "Round 2 — Purchasing > <màn hình>".
3. Chép NGUYÊN VĂN, không làm tròn. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. CI đủ 4 chữ số. % dạng %. € bỏ ký hiệu.
4. Ô trống → để trống. Không đọc được → "thiếu" + lý do ở README_PUR. KHÔNG đoán, không lấy từ round khác.
5. Tên tiếng Anh như game, đúng chính tả. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu. ΔCI dương ghi dạng số.
6. Mở hết, cuộn hết, lật hết trang. Mọi (i) / bóng đèn → GHI_CHU_i_PUR.
7. TIEN_DO_PUR tạo đầu tiên, cập nhật sau mỗi tab / mỗi NCC.
8. Màn hình không có trong danh sách: vẫn chép, tên R2_Pur_<tên>. Thà thừa còn hơn thiếu.

==================== PHẦN 1: CHÉP (chỉ đọc) ====================
- R2_Pur_decisions: TỪNG nguyên liệu: NCC đang chọn, CI trên màn hình, quality, lead time, transport, trade unit, delivery window, payment term, agreed reliability, free capacity, certification, quốc gia; có nút Terminate không. Đây là GỐC, chép TRƯỚC khi bấm gì.
- R2_Pur_market: MỌI NCC của MỌI nguyên liệu (kể cả chưa dùng): supplier, đang dùng?, CI niêm yết, quality, lead time theo từng phương tiện, transport, trade unit, bảng phí vận chuyển (per shipment / per pallet-drum-IBC / per FTL-tank), certification, quốc gia, FREE CAPACITY, reliability niêm yết, mọi thông số khác + bóng đèn. Cột cuối "Khác Round 1?": so với danh sách NCC Round 1 (NCC mới, NCC biến mất, giá / free capacity / lead time đổi) — ghi rõ ô nào đổi.
- R2_Pur_options: TỪNG nguyên liệu: mọi lựa chọn mỗi dropdown và khoảng cho phép; ô nào MỞ KHÓA / BỊ KHÓA so với Round 1; ô MỚI (contract duration, start payment term, VMI, supplier development…).
- R2_Pur_moi: mọi màn hình / ô / tính năng MỚI ở Purchasing Round 2: ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center + thư Inbox liên quan. Không thấy → "không thấy".
- R2_Pur_kpi: tab kpis: KPI đang tick + giá trị round −2…1 + benchmark nếu hiện. Có cho đổi KPI không, giới hạn.
- R2_Pur_inbox: thư MỚI từ đầu Round 2 (nguyên văn).

==================== PHẦN 2: ĐO CI (tab R2_Pur_negotiate) ====================
CỘT: Nguyên liệu | NCC | Tổ hợp (ô đã đổi so với gốc) | CI sau Calculate | ΔCI so với gốc | Lead time hiển thị | Ghi chú
Gốc = hợp đồng hiện tại (NCC đang dùng) hoặc điều kiện niêm yết (NCC khác).
Cách đo: Negotiate → đổi ĐÚNG 1 ô so với gốc → Calculate → chép CI + lead time → Cancel. Lần sau đặt lại về gốc trước. Dòng đầu mỗi NCC: "gốc" (Calculate không đổi gì). Popup / cảnh báo → nguyên văn vào Ghi chú. Ô khóa → "khóa". CI bất thường → vẫn chép, ghi "bất thường".
- Mức 1 (làm trước): 5 NCC đang dùng (Tight, Transparant, Squeeze, Bio Mango, C Plus Plus): quality, trade unit, delivery window, transport: MỌI lựa chọn; payment term: MỌI giá trị nguyên; agreed reliability: gốc −5, −3, −2, +2, +4, +6, tối đa (trừ 100%); ô mới: MỌI lựa chọn.
- Mức 2: mỗi nguyên liệu 2 NCC khác đáng cân nhắc nhất (CI thấp, free capacity cao, certified): niêm yết, payment term 8, agreed reliability niêm yết −5, và trade unit / window như hợp đồng hiện tại.
- Kiểm cộng dồn: 2 NCC đang dùng, mỗi NCC 2 tổ hợp đổi 2–3 ô cùng lúc. Ghi CI thực tế + "tổng từng mục = … (lệch …)".

==================== KẾT THÚC ====================
- Đọc lại trang agreements: dòng "ĐÃ KIỂM TRA: không đổi" cuối R2_Pur_negotiate. Ô nào khác gốc → báo tôi ngay.
- README_PUR: tab | số dòng | ô thiếu | ô khóa | CI bất thường | nút cố ý không bấm.
- Báo lại: hợp đồng hiện tại, NCC mới / thay đổi trên thị trường, ô mở khóa / mới, số dòng CI đã đo, kết quả cộng dồn.
```

## K2 — Operations Round 2 (Sheet "TFC Official R2")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, game The Fresh Connection, vòng CHÍNH THỨC, Team 48. Tài khoản đã đăng nhập là VP OPERATIONS. Game đang ở ROUND 2 (chưa nộp). Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R2">. CHỈ tạo / sửa tab bắt đầu bằng R2_Ops_ (và TIEN_DO_OPS, README_OPS, GHI_CHU_i_OPS).
Nhiệm vụ: chép màn hình Operations ROUND 2: mọi ô quyết định, lựa chọn, chi phí, máy, và MỌI thứ MỚI / KHÁC so với Round 1 (đặc biệt: máy trộn / dây chuyền đã cho đổi chưa).

==================== LUẬT BẮT BUỘC ====================
1. CHỈ ĐỌC. KHÔNG bấm Save, Submit, Select máy, Edit-rồi-lưu, nút Calculate chung của round. Mở dropdown / bóng đèn / (i) xem rồi đóng, KHÔNG chọn. Lỡ đổi ô → rời trang không lưu, ghi README_OPS.
   Ngoại lệ: nút chỉ để XEM trước chi phí / tác dụng (preview, "show costs"…), chắc chắn không lưu và KHÔNG tốn tiền → được bấm, ghi README_OPS. Nút nào ghi có phí / mua / order report → KHÔNG bấm, báo tôi.
2. Thanh "Round" chọn 2. Ô A1 mỗi tab: "Round 2 — Operations > <màn hình>".
3. Chép NGUYÊN VĂN. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. % dạng %. € bỏ ký hiệu.
4. Ô trống → để trống. Không đọc được → "thiếu" + lý do. KHÔNG đoán.
5. Tên tiếng Anh như game. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu.
6. Mỗi ô quyết định 1 dòng: Màn hình | Đối tượng | Tên ô | Giá trị đang nhập Round 2 | Giá trị Round 1 | Mọi lựa chọn / khoảng cho phép | KHÓA hay MỞ (so với Round 1) | Chi phí / tác dụng ghi trên màn hình | (i) / bóng đèn.
7. Mở hết, cuộn hết. Mọi (i) / bóng đèn → GHI_CHU_i_OPS. TIEN_DO_OPS tạo đầu tiên.
8. Màn hình không có trong danh sách: vẫn chép, tên R2_Ops_<tên>.

==================== DANH SÁCH TAB ====================
- R2_Ops_decisions: MỌI ô theo thứ tự màn hình (inbound: RM inspection từng NCC, pallet locations, FTE, intake time; tank yard; mixing; bottling: dây chuyền, số ca, PM, training, SMED, increase speed; outbound: pallet locations, FTE; ô MỚI).
- R2_Ops_machines: MỌI máy trộn và MỌI dây chuyền với mọi thông số (tốc độ, công nhân / ca, phí / năm, đầu tư, changeover formula / size, start-up loss %, hỏng, độ nhạy chất lượng bao bì, mẻ min / max, phí đổi máy). GHI RÕ: nút Select của từng máy BẬT hay XÁM ở Round 2; có chữ nào về chi phí / thời gian đổi máy không (nguyên văn).
- R2_Ops_moi: mọi màn hình / ô / công cụ MỚI ở Operations Round 2 (outsourcing, tank yard capacity, CO2, công cụ tính…): ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center + thư Inbox liên quan. Không thấy → "không thấy".
- R2_Ops_kpi: tab kpis: KPI đang tick + giá trị round −2…1 + benchmark nếu hiện.
- R2_Ops_inbox: thư MỚI từ đầu Round 2 (nguyên văn).

==================== KẾT THÚC ====================
- README_OPS: tab | số dòng | ô thiếu | ô khóa | nút cố ý không bấm | lỡ đổi gì không.
- Báo lại: ô nào mở khóa / mới so với Round 1 (nhất là máy trộn, dây chuyền), chi phí đổi máy nếu có.
```

## K3 — Sales Round 2 + đo CI (Sheet "TFC Official R2")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, game The Fresh Connection, vòng CHÍNH THỨC, Team 48. Tài khoản đã đăng nhập là VP SALES. Game đang ở ROUND 2 (chưa nộp). Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R2">. CHỈ tạo / sửa tab bắt đầu bằng R2_Sales_ (và TIEN_DO_SALES, README_SALES, GHI_CHU_i_SALES).
Nhiệm vụ: (1) chép màn hình Sales ROUND 2 (hợp đồng, lựa chọn, ord.mgmt, cat.mgmt) và MỌI thứ MỚI / KHÁC so với Round 1 (đặc biệt: SL type, promotional pressure, promotion horizon đã mở khóa chưa; thị trường / nhu cầu đổi); (2) ĐO CI bằng Negotiate → Calculate → Cancel.

==================== LUẬT BẮT BUỘC ====================
1. ĐƯỢC bấm: Negotiate, Calculate (trong cửa sổ Negotiate), Cancel / đóng, mở dropdown / bóng đèn / (i).
   KHÔNG BAO GIỜ bấm: Deal, Terminate, Save, Submit, nút Calculate chung của round. Không đổi ord.mgmt / cat.mgmt. Không chắc → không bấm, hỏi tôi.
2. Thanh "Round" chọn 2. Ô A1 mỗi tab: "Round 2 — Sales > <màn hình>".
3. Chép NGUYÊN VĂN. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. CI đủ 4 chữ số. % dạng %.
4. Ô trống → để trống. Không đọc được → "thiếu" + lý do. KHÔNG đoán.
5. Tên tiếng Anh như game. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu. Chênh CI dương ghi dạng số.
6. Mở hết, cuộn hết. Mọi (i) / bóng đèn → GHI_CHU_i_SALES. TIEN_DO_SALES tạo đầu tiên.
7. Màn hình không có trong danh sách: vẫn chép, tên R2_Sales_<tên>.

==================== PHẦN 1: CHÉP (chỉ đọc) ====================
- R2_Sales_decisions: TỪNG khách: CI trên màn hình, SL type, SL hứa, shelf life, order deadline, trade unit, payment term, promotional pressure, promotion horizon, ô MỚI; thông tin khách (số cửa hàng, thị phần, value for money, bóng đèn). Cột "Khác Round 1?". Đây là GỐC, chép TRƯỚC khi bấm gì.
- R2_Sales_options: mọi lựa chọn / khoảng cho phép từng ô; ô nào MỞ KHÓA / BỊ KHÓA so với Round 1.
- R2_Sales_ordmgmt, R2_Sales_catmgmt: mọi ô (shortage rule, thứ tự khách, bảng SKU × khách).
- R2_Sales_moi: mọi màn hình / ô / khách / SKU MỚI, thay đổi thị trường (market share, nhu cầu — "market forces" ±10% theo kết quả round trước): nguyên văn Info Center + thư Inbox liên quan. Không thấy → "không thấy".
- R2_Sales_kpi: tab kpis: KPI đang tick + giá trị round −2…1 + benchmark nếu hiện.
- R2_Sales_inbox: thư MỚI từ đầu Round 2 (nguyên văn).

==================== PHẦN 2: ĐO CI (tab R2_Sales_negotiate) ====================
Dòng đầu: "HỢP ĐỒNG HIỆN TẠI TRƯỚC KHI BẮT ĐẦU" + hợp đồng từng khách.
CỘT: Khách | Mục đổi (mỗi lần 1 mục) | Giá trị gốc | Thử | CI sau Calculate | Chênh CI so với gốc | Ghi chú
Cách đo: Negotiate → đổi ĐÚNG 1 ô → Calculate → chép CI → Cancel. Đặt lại về gốc trước lần sau. Ô khóa → "khóa".
Với TỪNG khách (Super, Convi, SAVE):
- Service level (%): 88, 89, 90, 91, 93, 94, 95, 96, 97, 98, 99 (gốc 92).
- Shelf life (%): 60, 62, 64, 66, 70, 72, 75, 80 (gốc 68).
- Payment term (tuần): MỌI giá trị nguyên trong khoảng cho phép.
- Order deadline, trade unit: MỌI lựa chọn.
- SL type, promotional pressure, promotion horizon: MỌI lựa chọn (nếu đã mở khóa; khóa thì 1 dòng "khóa").
- Ô mới: MỌI lựa chọn.
Kiểm cộng dồn: 2 khách lớn nhất, mỗi khách 2 tổ hợp đổi 2–3 ô cùng lúc; ghi CI thực tế + "tổng từng mục = … (lệch …)".

==================== KẾT THÚC ====================
- Đọc lại agreements + ord.mgmt + cat.mgmt: dòng "ĐÃ KIỂM TRA: không đổi". Ô nào khác gốc → báo tôi ngay.
- README_SALES: tab | số dòng | ô thiếu | ô khóa | nút cố ý không bấm.
- Báo lại: ô mở khóa / mới, thay đổi thị trường, số dòng CI đã đo, kết quả cộng dồn.
```

## K4 — Supply Chain Round 2 + Production interval tool (Sheet "TFC Official R2")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, game The Fresh Connection, vòng CHÍNH THỨC, Team 48. Tài khoản đã đăng nhập là VP SUPPLY CHAIN. Game đang ở ROUND 2 (chưa nộp). Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R2">. CHỈ tạo / sửa tab bắt đầu bằng R2_SC_ (và TIEN_DO_SC, README_SC, GHI_CHU_i_SC).
Nhiệm vụ: (1) chép màn hình Supply Chain ROUND 2 và MỌI thứ MỚI / KHÁC so với Round 1; (2) dùng công cụ MỚI "Production interval tool" (menu trái) để lấy số của CHÍNH GAME về chi phí và giờ dây chuyền theo production interval.

==================== LUẬT BẮT BUỘC ====================
1. KHÔNG bấm Save, Submit, Edit-rồi-lưu, nút Calculate chung của round. Mở dropdown / bóng đèn / (i) xem rồi đóng, KHÔNG chọn ở màn hình quyết định.
2. Production interval tool: TRƯỚC khi dùng, đọc kỹ cửa sổ và Info Center về công cụ. Nếu có chữ về PHÍ / mua / "cannot be reversed" / xác nhận trả tiền → DỪNG, KHÔNG bấm, báo tôi nguyên văn. Nếu công cụ dùng tự do (chỉ tính toán): được đổi ô trong CỬA SỔ CÔNG CỤ và bấm Calculate CỦA CÔNG CỤ. Sau khi dùng xong, mở lại SC > product kiểm production interval Round 2 KHÔNG bị đổi; đổi → báo tôi ngay.
3. Thanh "Round" chọn 2. Ô A1 mỗi tab: "Round 2 — Supply Chain > <màn hình>".
4. Chép NGUYÊN VĂN. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. % dạng %. € bỏ ký hiệu.
5. Ô trống → để trống. Không đọc được → "thiếu" + lý do. KHÔNG đoán.
6. Tên tiếng Anh như game, đúng tên SKU. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu.
7. Mở hết, cuộn hết. Mọi (i) / bóng đèn → GHI_CHU_i_SC. TIEN_DO_SC tạo đầu tiên, cập nhật sau mỗi tab / mỗi lần chạy công cụ.
8. Màn hình không có trong danh sách: vẫn chép, tên R2_SC_<tên>.

==================== PHẦN 1: CHÉP (chỉ đọc) ====================
- R2_SC_decisions: safety stock + lot size TỪNG nguyên liệu; production interval + safety stock TỪNG SKU (đúng tên SKU như game); frozen period; strategy; ô MỚI. Cột: giá trị Round 2 | giá trị Round 1 | khoảng cho phép | KHÓA hay MỞ.
- R2_SC_moi: mọi màn hình / ô / công cụ MỚI (Production interval tool, strategy, VMI…): ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center + thư Inbox liên quan.
- R2_SC_kpi: tab kpis: KPI đang tick + giá trị round −2…1 + benchmark nếu hiện.
- R2_SC_inbox: thư MỚI từ đầu Round 2 (nguyên văn).

==================== PHẦN 2: PRODUCTION INTERVAL TOOL (tab R2_SC_interval_tool) ====================
Chép trước: mọi chữ trong cửa sổ, (i) từng ô, danh sách dây chuyền trong ô "Select bottling line", cột Demand từng SKU (đơn vị gì — ghi nguyên văn nếu có).
Mỗi lần chạy = 1 dòng. CỘT: Lần | Bottling line | Interval Fressie Orange 1 liter | Orange/Mango 1 liter | Orange/Mango+C 1L | Orange PET | Orange/C-power PET | Orange/Mango PET | Stock costs / year | Start up productivity loss | Changeover costs | Total costs | Run time (hours) | Changeover time formula (hours) | Changeover time size (hours) | Total time (hours) | Utilization rate (%) | Ghi chú
Chạy theo thứ tự (thứ tự interval: Orange 1L / Orange-Mango 1L / Orange-Mango+C 1L / Orange PET / Orange-C-power PET / Orange-Mango PET):
1. Dây chuyền Swiss Fill 1, interval đang hiện khi mở công cụ (chép đúng như hiện, KHÔNG sửa) → Calculate.
2. Swiss Fill 1: 4 / 15 / 6 / 8 / 15 / 10 (Round 1 đã nộp).
3. Swiss Fill 1: 15 / 15 / 15 / 15 / 15 / 15 (Round 0).
4. Swiss Fill 1: 10 / 10 / 10 / 10 / 10 / 10.
5. Swiss Fill 1: 5 / 5 / 5 / 5 / 5 / 5.
6. Swiss Fill 1: 3 / 3 / 3 / 3 / 3 / 3.
7. Swiss Fill 1: 1 / 1 / 1 / 1 / 1 / 1.
8. Swiss Fill 1: 4 / 15 / 6 / 8 / 10 / 10.
9. Swiss Fill 1: 4 / 10 / 5 / 5 / 10 / 8.
10. Swiss Fill 1, đổi TỪNG SKU một (các SKU khác giữ 4 / 15 / 6 / 8 / 15 / 10): SKU đó lần lượt 2, 5, 10.
11. MỌI dây chuyền khác trong ô "Select bottling line": chạy lại 2, 3, 4, 5.
Popup / cảnh báo → nguyên văn vào Ghi chú. Không đổi gì ngoài ô trong cửa sổ công cụ.

==================== KẾT THÚC ====================
- Mở lại SC > component, product, production: dòng "ĐÃ KIỂM TRA: không đổi" + giá trị Round 2 từng ô. Ô nào khác lúc đầu → báo tôi ngay.
- README_SC: tab | số dòng | ô thiếu | ô khóa | nút cố ý không bấm | công cụ có phí không.
- Báo lại: công cụ có phí không, số lần chạy, danh sách dây chuyền, ô mở khóa / mới so với Round 1.
```

---

## Sau khi có file (việc của Claude Code)

**Mở chat Claude Code mới:** model **Opus 5.5, effort xhigh**. Dán:

```text
Đọc HANDOFF.md, CLAUDE.md, rồi notes/prompts_trich_xuat_official_R1_KQ.md mục "Sau khi có file". Tôi đã upload "TFC Official R1 KQ.xlsx" (kết quả Round 1 chính thức) và "TFC Official R2.xlsx" (màn hình Round 2, bảng CI, Production interval tool) vào thư mục gốc repo. Làm theo các bước dưới, báo tôi tiếng Việt ngắn gọn, không bịa số.
```

**Các bước:**
1. `git mv` 2 file vào `data/official/TFC_Official_R1_KQ.xlsx` và `data/official/TFC_Official_R2.xlsx`. Không đè file khác. `npm run verify` vẫn xanh.
2. Đọc kết quả R1 vào `src/data/official/` (script mới hoặc mở rộng `scripts/build-data-official.ts`, đọc theo tiêu đề cột). Test: số = đúng sheet.
3. **Backtest official R1** (`tests/backtest-official-r1.test.ts`, kiểu `ROUND1_BACKTEST.md`): chạy `notes/round1_official_patch.json` (quyết định đã nộp) và so từng dòng với game: ROI, P&L, SL / phạt / thưởng từng khách, attained CI (kiểm trần 0,30 và thưởng ½), plan adherence, giờ dây chuyền, obsolete từng SKU, availability + delivery reliability thật 5 NCC (Transparant, Squeeze, C Plus Plus là NCC mới), phí vận chuyển, cỡ đơn / số chuyến (bảng ở mục 1 file phương án), kho NL / TP (overflow, thời vụ), tank yard, Payment terms, phí hủy hợp đồng. Viết `OFFICIAL_R1_ANALYSIS.md`: khớp / lệch / vì sao.
4. So **bảng kỳ vọng** (mục 4 `notes/round1_official_phuong_an.md`) với game; kiểm 2 thí nghiệm (E3b Mango cam kết 98%, E6 Mango High) và 12 KPI (mục 11) + benchmark các đội.
5. **Production interval tool**: so số game (stock costs, start-up loss, changeover costs, run / changeover hours, utilization) với model (`src/model/ops.ts`) ở mọi lần chạy → hiệu chỉnh changeover / start-up loss / tồn theo interval nếu lệch. Đây là số của chính game cho nhiều phương án interval — dữ liệu hiệu chỉnh tốt nhất từ trước tới giờ.
6. Hiệu chỉnh: chỉ đổi hệ số khi có bằng chứng số; mỗi đổi ghi ASSUMPTIONS (mục mới), không nới ngưỡng test cũ để cho xanh. Giả định chưa chắc → hỏi người dùng.
7. Màn hình R2: ô mở khóa / mới (máy trộn, dây chuyền, SL type, promotion…), bảng CI R2 → `ciLookup`. Rồi mới lập phương án Round 2 (như lệnh 2: tối ưu + chống lạc quan + so phương án + bảng điền + checklist + prompt Chrome + KPI).
8. Cập nhật HANDOFF, PROGRESS, ASSUMPTIONS; `npm run verify` xanh; commit, push, PR nháp.
