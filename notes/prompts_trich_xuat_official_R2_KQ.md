# Bộ prompt sau ROUND 2 chính thức · 18/12/2026

Round 2 đã có kết quả. Bài nộp là **B+**: TopSpeed 1, 4 ca, SMED, speed, kiểm đầu vào Tight + Transparant + Bio Mango + C Plus Plus. Model dự kiến **ROI 32,25%** [model].

File này có 7 prompt:

| Prompt | Ai chạy | Việc | Ghi vào |
|---|---|---|---|
| **K0 — Kết quả Round 2** | Claude in Chrome, 1 tài khoản bất kỳ | chép toàn bộ kết quả R2 | Google Sheet **"TFC Official R2 KQ"** |
| **K1 — Purchasing R3** | Claude in Chrome, tài khoản VP Purchasing | chép màn hình R3, Negotiate thoải mái để đo CI | Sheet chung **"TFC Official R3"** |
| **K2 — Operations R3** | tài khoản VP Operations | chép màn hình R3, bấm thử ô xem số đổi | "TFC Official R3" |
| **K3 — Sales R3** | tài khoản VP Sales | chép màn hình R3, Negotiate thoải mái để đo CI | "TFC Official R3" |
| **K4 — Supply Chain R3** | tài khoản VP Supply Chain | chép màn hình R3, chạy Production interval tool | "TFC Official R3" |
| **C — Claude Code** | chat Claude Code mới | đọc 2 file, vì sao thua, hiệu chỉnh model | repo |
| **G — ChatGPT** | ChatGPT (gửi 2 file .xlsx) | phân tích độc lập, chỉ ra cần sửa gì | dán kết quả vào chat Claude |

**Cách chạy:**
- Model cho K0–K4: Claude in Chrome, **Opus 5.5, effort High**, như các lần trước. Không dùng Max / xhigh vì phiên dài dễ đứt. Không dùng Medium / Low vì hay bỏ sót dòng.
- Chạy K0 trước, vì nó quan trọng nhất. K1–K4 chạy song song được: 4 tài khoản, 4 phiên.
- Nếu đứt phiên: mở phiên mới, dán lại đúng prompt đó, thêm câu **"TIẾP TỤC từ tab TIEN_DO"**.
- Xong: tải 2 Sheet về dạng .xlsx (File → Download → .xlsx). Upload `TFC Official R2 KQ.xlsx` và `TFC Official R3.xlsx` vào thư mục gốc repo trên GitHub. Sau đó dán **prompt C** vào chat Claude Code mới. Gửi 2 file đó kèm **prompt G** cho ChatGPT.
- Nút **Calculate chung của round** (= nộp bài) thì **tuyệt đối không bấm**, ở mọi prompt.

### Chat mới: 1 triệu hay 400.000 token?

- **Nên mở chat mới, chọn 1 triệu**, nếu gói của anh có lựa chọn đó.
- Việc lượt này đọc rất nhiều số: 2 file Excel lớn, bảng CI và bảng kết quả từng khách, từng SKU, từng NCC. Ngữ cảnh 1 triệu ít phải nén hơn. Mỗi lần nén là mất chi tiết.
- **Không dùng tiếp chat này.** Chat này đã nén 6–7 lần, bản tóm tắt đã mất nhiều chi tiết. Chat mới đọc lại HANDOFF và file ghi chú trong repo, nên nhớ đủ hơn.
- Trí nhớ thật nằm trong file repo, không nằm trong chat. Vì vậy prompt C bắt Claude ghi kết luận vào file sau mỗi bước.

---

## K0 — Kết quả Round 2 toàn bộ (Sheet "TFC Official R2 KQ")

```text
Bạn là người nhập liệu cực kỳ cẩn thận. Game The Fresh Connection (TFC), vòng thi CHÍNH THỨC, Team 102. Round 2 ĐÃ TÍNH XONG. Nhiệm vụ: CHỈ ĐỌC, chép TOÀN BỘ KẾT QUẢ ROUND 2 vào Google Sheet: <DÁN LINK "TFC Official R2 KQ">. Phạm vi: Finance, 4 phòng, Analysis, KPI + benchmark, xếp hạng, thư, kèm lịch sử round −2, −1, 0, 1 nếu màn hình hiện. Một số sai là cả phân tích sai.

==================== LUẬT BẮT BUỘC ====================
1. CHỈ ĐỌC. Không bấm Save, Calculate, Negotiate, Deal, Terminate, Select, Submit, Edit-rồi-lưu. Mở dropdown / bóng đèn / (i) để xem thì được, xem xong đóng lại, không chọn gì. Không chắc một nút làm gì → không bấm, ghi README.
2. Thanh "Round" bên trái chọn 2 (kết quả Round 2; game đang ở Round 3 nên Round 2 là "history"). Mỗi lần đổi màn hình, kiểm lại vẫn đang ở Round 2. Ô A1 mỗi tab ghi: "Round 2 KQ — <Phòng> > <màn hình / tab con>".
3. Chép NGUYÊN VĂN số: không làm tròn, không tính, không đổi đơn vị. Game dùng dấu phẩy ngăn nghìn, dấu chấm thập phân (67,394 / 0.2231) → nhập số 67394 / 0.2231. % nhập dạng %. Bỏ ký hiệu €. Số âm giữ dấu trừ. CI chép đủ 4 chữ số.
4. Ô trống → để trống. Không đọc được → ghi "thiếu" + lý do ở README. TUYỆT ĐỐI không đoán, không suy ra, không lấy từ trí nhớ hay từ round khác.
5. Tên cột / dòng giữ tiếng Anh như game, đúng thứ tự, đúng chính tả tên NCC / khách / SKU / máy. Dòng 2 mỗi tab là tiêu đề cột.
6. Nhãn bắt đầu bằng "=", "+", "-" (vd "- Penalty") phải gõ ' ở đầu, tránh lỗi #ERROR!.
7. Dòng tổng / dòng nhóm chép thành dòng riêng. Thêm cột cuối "Cấp": 1 = tổng lớn nhất, 2, 3… = chi tiết dần.
8. Mở HẾT nút mở rộng (+, Expand all, mũi tên), cuộn hết bảng dài, lật hết trang.
9. Mọi (i) và bóng đèn có chữ MỚI hoặc có số Round 2: chép nguyên văn vào tab GHI_CHU_i (màn hình | tên ô | nội dung).
10. Biểu đồ: chép MỌI điểm. Dashboard: giá trị round −2, −1, 0, 1, 2 của MỌI đường (đội + dải các đội / benchmark / best score nếu có) + nguyên văn nhận xét / alert. Biểu đồ theo ngày / tuần: mỗi dòng 1 ngày / tuần, mỗi cột 1 đường. Đọc được dữ liệu biểu đồ từ trang thì dùng; không thì rê chuột từng điểm. Ghi cách đọc ở A1.
11. Sau MỖI tab: đếm dòng / cột so với màn hình. Bảng có dòng tổng: cộng các dòng con, so với tổng. Lệch do làm tròn → ghi chú, KHÔNG sửa số.
12. Tạo tab TIEN_DO đầu tiên, cột: tab | trạng thái (chưa / đang / xong) | số dòng | ghi chú. Cập nhật sau mỗi tab. Phiên sau đọc TIEN_DO để làm tiếp.
13. Màn hình / tab con KHÔNG có trong danh sách: vẫn chép, đặt tên R2_<Phòng>_<tên>, ghi README. Thà thừa còn hơn thiếu.
14. Không chép tên người (thành viên đội khác, người gửi thư cá nhân). Chỉ chép tên đội / số đội và vai trò.

==================== DANH SÁCH TAB ====================

A. FINANCE (làm trước, quan trọng nhất)
- R2_Finance: Finance report Round 2, bấm Expand all, chép MỌI dòng:
  · Realized revenue; Contracted sales từng khách; Penalty / Bonus từng khách; Gross margin.
  · Purchase value từng NCC; Production costs từng dòng.
  · Indirect costs từng dòng: overhead, energy, water, interest, pallet locations, overflow, outsourcing, personnel, flexible manpower, distribution, order lines, SMED, increase speed, training, inspection, preventive maintenance, forecasting, category management, phí hợp đồng / hủy hợp đồng, phí đổi máy, mọi dòng MỚI.
  · Operating profit.
  · Investment từng dòng: Fixed, Stock, Machines, Payment terms…; ROI.
  Đủ mọi cột game hiện (Round 2, Round 1, Difference…).
  Ghi rõ dòng phí đổi dây chuyền / máy (TopSpeed 1 thay Swiss Fill): "có, số …" hoặc "không có dòng".
- R2_Finance_khac: mọi bảng / biểu đồ khác trong Finance.

B. CÔNG TY, XẾP HẠNG, ĐIỂM PHÒNG, THƯ
- R2_MyCompany: mọi số, thông báo, ALERT (nguyên văn; alert là so sánh với các đội), dải 80% các đội và best score của MỌI KPI hiện ở đây.
- R2_Ranking: bảng xếp hạng (vị trí đội, ROI các đội nếu hiện, ROI từng round, ROI trung bình có trọng số nếu hiện) + điểm 4 phòng + nguyên văn cách tính điểm.
- R2_Results_benchmark: trang kết quả từng phòng. Với MỖI KPI đang tick của MỖI phòng, chép: giá trị của đội, dải các đội (min / max / trung bình / 80% / phân vị nếu có), giá trị đội giỏi nhất ("Best score"), đơn vị. ĐÂY LÀ SỐ QUAN TRỌNG NHẤT, chỉ có ở đây.
- R2_KPI: tab kpis của CẢ 4 phòng (chỉ đọc, không tick): KPI đang tick | phòng | giá trị round −2…2 | benchmark nếu hiện.
- R2_Inbox: MỌI thư: ngày | người gửi (vai trò) | tiêu đề | NGUYÊN VĂN. Đánh dấu thư MỚI sau Round 2.

C. PURCHASING (Round 2)
- R2_Pur_dashboard: mọi biểu đồ KPI (−2…2).
- R2_Pur_supplier: bảng theo NCC, MỌI cột: contract index, quality, lead time, transport, trade unit, delivery window, payment term, agreed reliability, DELIVERY RELIABILITY THỰC TẾ, rejection, purchase value, transport costs, costs per shipment, số lần giao, order size, free capacity, inspection…
- R2_Pur_component: theo nguyên liệu, MỌI cột.
- R2_Pur_analysis: MỌI bảng / biểu đồ.
- R2_Pur_decisionlog: nguyên văn.

D. OPERATIONS (Round 2) — rất quan trọng vì Round 2 chạy dây chuyền MỚI TopSpeed 1
- R2_Ops_dashboard: biểu đồ KPI.
- R2_Ops_warehousing: kho NL, tank yard, kho TP, MỌI cột: capacity, usage, cube utilization, overflow % và €, order lines / tuần, pallets / tanks / tuần, hours / tuần, FTE, flexible manpower, outsourcing tank yard…
- R2_Ops_warehousing_daily: MỌI biểu đồ theo ngày (giờ công / ngày kho NL và kho TP, pallet / ngày, tank yard…), ngày 1…130.
- R2_Ops_mixing_bottling:
  · Máy trộn: lô TB, cleaning %, giờ chạy, utilization…
  · Dây chuyền TopSpeed 1: Run, Changeover (formula và size nếu tách), Breakdown, Preventive maintenance, Unused, Overtime, Outsourced — giờ / tuần VÀ %; Production plan adherence; Start-up productivity loss €; số lần hỏng; thời gian sửa.
  · Chép số trên biểu đồ cột.
  · Chép NGUYÊN VĂN mọi chữ nói về hỏng máy, tolerance, chất lượng bao bì.
- R2_Ops_analysis: MỌI bảng / biểu đồ (Bottling line, Mixers…).
- R2_Ops_decisionlog: nguyên văn.

E. SALES (Round 2)
- R2_Sales_dashboard: biểu đồ KPI.
- R2_Sales_customer: theo khách, MỌI cột: revenue, CI, ATTAINED CI, SL pieces / order lines / orders, OSA, gross margin, distribution costs, attained shelf life, order lines, shipments, pallets, days in warehouse, penalty / bonus…
- R2_Sales_product: theo SKU, MỌI cột.
- R2_Sales_customer_product và R2_Sales_product_customer: đủ cả 2 bảng.
- R2_Sales_distributor: distribution (chi phí, pallet theo cỡ chuyến…).
- R2_Sales_forecast: mọi số về forecast (forecast vs demand thật, forecast error, bias) nếu có.
- R2_Sales_analysis: MỌI bảng / biểu đồ.
- R2_Sales_decisionlog: nguyên văn.

F. SUPPLY CHAIN (Round 2)
- R2_SC_dashboard: biểu đồ KPI.
- R2_SC_component: theo nguyên liệu, MỌI cột: reliability, stock, stock weeks, stock value, economic inventory, obsoletes, AVAILABILITY, amount purchased, số lần giao, order size…
- R2_SC_product: theo SKU, MỌI cột: stock weeks, stock value, economic inventory, demand, OBSOLETES % và €, SL pieces / order lines, forecast error (MAPE), bias, production batches, start-up loss, rejects, plan adherence…
- R2_SC_daily: "inventory development". Cột A = ngày 0…130, rồi từng nguyên liệu, 1 cột trống, rồi từng SKU.
- R2_SC_weekly_demand: nhu cầu theo tuần nếu có. Dòng = tuần 1…26, cột = SKU. Không có → "không thấy".
- R2_SC_analysis: MỌI bảng / biểu đồ khác.
- R2_SC_decisionlog: nguyên văn.

G. ANALYSIS TỔNG (mục Analysis theo đối tượng: Component, Supplier, Supplier - Component, Bottling line, Mixers, Customer, Customer fresh, Customer - Product, Product, Warehouse - Salesarea, Carrier - Warehouse, Salesarea - Customer - Product, Distributor, Product - Warehouse…)
- Mỗi bảng 1 tab, đặt tên AN_<tên>. Chép MỌI cột, MỌI round chọn được (−2…2). Round ghi ở cột A.

==================== KẾT THÚC ====================
- Tạo tab README (đầu file), cột: tab | số dòng | ô "thiếu" + lý do | màn hình không vào được | cách đọc biểu đồ | nút cố ý không bấm.
- Tự kiểm: mở lại R2_Finance và 2 tab nhiều số nhất, so ngẫu nhiên 10 ô với game, ghi kết quả vào README.
- Báo lại các số sau của Round 2:
  · ROI, Operating profit, Investment, Realized revenue.
  · Penalty / bonus và SL order lines từng khách.
  · Giờ Breakdown và Unused của TopSpeed 1; plan adherence.
  · Delivery reliability thực tế 5 NCC.
  · Vị trí xếp hạng; ROI đội nhất.
```

---

## Phần chung cho K1–K4 (đã chép sẵn trong từng prompt)

Mỗi prompt ghi vào Sheet chung "TFC Official R3" và chỉ tạo / sửa tab có tiền tố của phòng mình.

Mục tiêu:
1. Chép màn hình quyết định ROUND 3: ô nào MỚI, ô nào mở khóa / khóa so với Round 2, lựa chọn mới, giá / thị trường đổi.
2. Bấm thử nhiều để đo số game: CI cho Purchasing và Sales; chi phí / tác dụng cho Ops; Production interval tool cho SC.
3. Cuối cùng trả mọi ô về đúng như lúc đầu.

**Luật nút (CEO cho phép 18/12):**
- **Negotiate** thoải mái.
- **Deal** được, nhưng phải chép hợp đồng gốc TRƯỚC, mỗi lần Deal xong phải Deal trả lại về gốc, và kiểm lại.
- **Terminate** cấm, vì có thể mất phí hủy hợp đồng thật.
- **Calculate chung của round** cấm, vì bấm là nộp bài.

## K1 — Purchasing Round 3 + đo CI (Sheet "TFC Official R3")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, game The Fresh Connection, vòng CHÍNH THỨC, Team 102. Tài khoản đã đăng nhập là VP PURCHASING. Game đang ở ROUND 3 (chưa nộp). Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R3">. Sheet có 4 người cùng ghi: CHỈ tạo / sửa tab bắt đầu bằng R3_Pur_ (và TIEN_DO_PUR, README_PUR, GHI_CHU_i_PUR). Không đụng tab khác.

Nhiệm vụ:
(1) Chép màn hình Purchasing ROUND 3: hợp đồng hiện tại, thị trường NCC, lựa chọn, mọi thứ MỚI / KHÁC so với Round 2.
(2) ĐO CONTRACT INDEX (CI) thật nhiều bằng Negotiate → Calculate (trong cửa sổ Negotiate) → Cancel.
(3) Cuối cùng trả mọi thứ về đúng gốc.

==================== LUẬT BẮT BUỘC ====================
1. ĐƯỢC bấm: Negotiate, Calculate TRONG cửa sổ Negotiate, Cancel / đóng, dropdown / bóng đèn / (i), xem NCC trong supplier market.
   ĐƯỢC bấm Deal, với 3 điều kiện:
   (a) Đã chép tab R3_Pur_decisions (gốc) xong.
   (b) Ngay sau đó Negotiate lại và Deal trả về ĐÚNG điều kiện gốc.
   (c) Ghi mỗi lần Deal vào tab R3_Pur_deal_log: giờ | NCC | đổi gì | đã trả về gốc chưa | màn hình hiện gì sau Deal (phí, cảnh báo, số đổi).
   Chỉ Deal khi Negotiate → Calculate không đủ thông tin (vd muốn xem phí / cảnh báo chỉ hiện khi Deal).
   KHÔNG BAO GIỜ bấm: Terminate, Submit, nút Calculate CHUNG của round (= nộp bài). Không chắc → không bấm, hỏi tôi.
2. Thanh "Round" chọn 3 (current). Ô A1 mỗi tab: "Round 3 — Purchasing > <màn hình>".
3. Chép NGUYÊN VĂN, không làm tròn. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. CI đủ 4 chữ số. % dạng %. Bỏ ký hiệu €.
4. Ô trống → để trống. Không đọc được → ghi "thiếu" + lý do ở README_PUR. KHÔNG đoán, không lấy từ round khác.
5. Tên tiếng Anh như game, đúng chính tả. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu.
6. Mở hết, cuộn hết, lật hết trang. Mọi (i) / bóng đèn → GHI_CHU_i_PUR.
7. Tạo TIEN_DO_PUR đầu tiên, cập nhật sau mỗi tab / mỗi NCC.
8. Màn hình không có trong danh sách: vẫn chép, tên R3_Pur_<tên>. Thà thừa còn hơn thiếu.

==================== PHẦN 1: CHÉP (chỉ đọc, làm TRƯỚC khi bấm gì) ====================
- R3_Pur_decisions: TỪNG nguyên liệu: NCC đang chọn (kể cả NCC thứ 2 nếu dual sourcing), CI trên màn hình, quality, lead time, transport, trade unit, delivery window, payment term, agreed reliability, free capacity, inspection, quốc gia. Đây là GỐC.
- R3_Pur_market: MỌI NCC của MỌI nguyên liệu (kể cả chưa dùng). Cột:
  · supplier, đang dùng?, CI niêm yết, quality, lead time theo từng phương tiện, transport, trade unit;
  · bảng phí vận chuyển (per shipment / per pallet-drum-IBC / per FTL-tank), quốc gia, FREE CAPACITY, reliability niêm yết, mọi thông số khác + bóng đèn;
  · cột cuối "Khác Round 2?": NCC mới, NCC biến mất, giá / free capacity / lead time đổi — ghi rõ ô nào.
- R3_Pur_options: TỪNG nguyên liệu: mọi lựa chọn mỗi dropdown và khoảng cho phép; ô nào MỞ KHÓA / BỊ KHÓA so với Round 2; ô MỚI.
- R3_Pur_moi: mọi màn hình / ô / tính năng MỚI ở Round 3: ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center + thư Inbox liên quan. Không thấy → "không thấy".
  BẮT BUỘC tìm và chép đủ phí, điều kiện, tác dụng (thư Inbox 17/12 báo mở): supplier development (chứng nhận NCC), VMI với NCC, giá và quy cách phôi PET (preform) của NCC chai PET. Không thấy cái nào thì ghi "không thấy".
- R3_Pur_kpi: tab kpis: KPI đang tick + giá trị round −2…2 + benchmark nếu hiện.
- R3_Pur_inbox: thư MỚI từ đầu Round 3 (nguyên văn).

==================== PHẦN 2: ĐO CI (tab R3_Pur_negotiate) ====================
CỘT: Nguyên liệu | NCC | Tổ hợp (ô đã đổi so với gốc) | CI sau Calculate | ΔCI so với gốc | Lead time hiển thị | Ghi chú
Gốc = hợp đồng hiện tại (NCC đang dùng) hoặc điều kiện niêm yết (NCC khác).

Cách đo:
- Negotiate → đổi ĐÚNG 1 ô so với gốc → Calculate → chép CI + lead time → Cancel. Lần sau đặt lại về gốc trước.
- Dòng đầu mỗi NCC là "gốc" (Calculate không đổi gì).
- Popup / cảnh báo → chép nguyên văn vào Ghi chú. Ô khóa → ghi "khóa". CI bất thường → vẫn chép, ghi "bất thường".

Mức 1 (làm trước), 5 NCC đang dùng (Tight, Transparant, Squeeze, Bio Mango, C Plus Plus):
- quality, trade unit, delivery window, transport, inspection (nếu nằm ở đây): MỌI lựa chọn.
- payment term: MỌI giá trị nguyên.
- agreed reliability: MỌI giá trị từ thấp nhất cho phép đến tối đa, bước 1 điểm.
- ô mới: MỌI lựa chọn.

Mức 2: MỌI NCC khác của MỌI nguyên liệu. Đo: niêm yết; payment term thấp nhất / cao nhất; agreed reliability thấp nhất / niêm yết / cao nhất; quality mọi mức; trade unit và window như hợp đồng hiện tại.

Kiểm cộng dồn: 3 NCC đang dùng, mỗi NCC 3 tổ hợp đổi 2–3 ô cùng lúc. Ghi CI thực tế + "tổng từng mục = … (lệch …)".

==================== KẾT THÚC ====================
- Đọc lại trang agreements, so TỪNG ô với R3_Pur_decisions. Ghi dòng "ĐÃ KIỂM TRA: khớp gốc" cuối R3_Pur_negotiate. Ô nào khác gốc → trả về gốc, rồi báo tôi ngay.
- README_PUR: tab | số dòng | ô thiếu | ô khóa | CI bất thường | số lần Deal (đã trả gốc hết chưa) | nút cố ý không bấm.
- Báo lại: hợp đồng hiện tại, NCC mới / thay đổi trên thị trường, ô mở khóa / mới, số dòng CI đã đo, kết quả cộng dồn.
```

## K2 — Operations Round 3 + bấm thử (Sheet "TFC Official R3")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, game The Fresh Connection, vòng CHÍNH THỨC, Team 102. Tài khoản đã đăng nhập là VP OPERATIONS. Game đang ở ROUND 3 (chưa nộp). Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R3">. CHỈ tạo / sửa tab bắt đầu bằng R3_Ops_ (và TIEN_DO_OPS, README_OPS, GHI_CHU_i_OPS).

Nhiệm vụ:
(1) Chép màn hình Operations ROUND 3: mọi ô quyết định, lựa chọn, chi phí, máy, và MỌI thứ MỚI / KHÁC so với Round 2.
(2) Bấm thử từng ô để xem số nào trên màn hình đổi (chi phí, công suất, giờ, cảnh báo).
(3) Cuối cùng trả mọi ô về đúng gốc.

==================== LUẬT BẮT BUỘC ====================
1. TRƯỚC KHI ĐỔI GÌ: chép xong R3_Ops_decisions (gốc).
2. ĐƯỢC đổi ô quyết định để XEM số trên màn hình đổi ra sao. Mỗi lần đổi 1 ô → chép số hiện ra → trả ô về gốc ngay.
   - Trang không có Save: đổi xong rời trang không lưu là đủ.
   - Trang bắt Save mới hiện số: được Save, nhưng phải Save lại giá trị gốc ngay sau đó.
   - Ghi mọi lần Save vào R3_Ops_save_log: giờ | ô | giá trị thử | đã trả gốc chưa.
3. KHÔNG bấm:
   - Nút Calculate CHUNG của round (= nộp bài).
   - Submit.
   - Nút có chữ mua / order report / tốn tiền ngay / "cannot be reversed" → không bấm, chép nguyên văn, báo tôi.
   Không chắc → không bấm, hỏi tôi.
4. Thanh "Round" chọn 3. Ô A1 mỗi tab: "Round 3 — Operations > <màn hình>".
5. Chép NGUYÊN VĂN. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. % dạng %. Bỏ ký hiệu €.
6. Ô trống → để trống. Không đọc được → ghi "thiếu" + lý do. KHÔNG đoán.
7. Tên tiếng Anh như game. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu.
8. Mở hết, cuộn hết. Mọi (i) / bóng đèn → GHI_CHU_i_OPS. Tạo TIEN_DO_OPS đầu tiên.
9. Màn hình không có trong danh sách: vẫn chép, tên R3_Ops_<tên>.

==================== PHẦN 1: CHÉP GỐC ====================
- R3_Ops_decisions: MỌI ô theo thứ tự màn hình:
  · inbound: RM inspection từng NCC, pallet locations, FTE, intake time; tank yard;
  · mixing: máy trộn, gán SKU;
  · bottling: dây chuyền, gán SKU, số ca, PM, training, SMED, increase speed;
  · outbound: pallet locations, FTE;
  · ô MỚI.
  Cột: Màn hình | Đối tượng | Tên ô | Giá trị Round 3 đang nhập | Giá trị Round 2 | Mọi lựa chọn / khoảng cho phép | KHÓA hay MỞ (so với Round 2) | Chi phí / tác dụng ghi trên màn hình | (i) / bóng đèn.
- R3_Ops_machines: MỌI máy trộn và MỌI dây chuyền, mọi thông số: tốc độ, công nhân / ca, phí / năm, đầu tư, changeover formula / size, start-up loss %, hỏng, TOLERANCE / độ nhạy chất lượng bao bì, mẻ min / max, phí đổi máy. Ghi rõ nút Select từng máy BẬT hay XÁM, và mọi chữ về phí / thời gian đổi máy (nguyên văn).
- R3_Ops_moi: mọi màn hình / ô / công cụ MỚI ở Round 3: ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center + thư Inbox liên quan. Không thấy → "không thấy".
  BẮT BUỘC tìm và chép đủ phí, vốn, công suất, nhân công, điều kiện (thư Inbox 17/12 báo mở): module tự thổi chai PET gắn vào dây chuyền, MCC, thuê ngoài kho thành phẩm. Không thấy cái nào thì ghi "không thấy".
- R3_Ops_kpi: tab kpis: KPI đang tick + giá trị round −2…2 + benchmark nếu hiện.
- R3_Ops_inbox: thư MỚI từ đầu Round 3 (nguyên văn).

==================== PHẦN 2: BẤM THỬ (tab R3_Ops_thu) ====================
CỘT: Màn hình | Ô | Gốc | Thử | Số nào trên màn hình đổi (tên số: trước → sau) | Popup / cảnh báo nguyên văn | Đã trả gốc?
Thử lần lượt, mỗi lần 1 ô:
- Số ca dây chuyền: mọi lựa chọn.
- SMED, increase speed, PM (mọi mức), training: bật / tắt.
- Dây chuyền: chọn từng dây chuyền khác, chỉ XEM màn hình đổi gì (phí, công suất, cảnh báo). KHÔNG giữ.
- Máy trộn: như dây chuyền.
- RM inspection: bật / tắt từng NCC.
- Pallet locations và FTE kho NL / kho TP: gốc −100, +100 chỗ; FTE −1, +1.
- Intake time: mọi lựa chọn.
- Ô MỚI: mọi lựa chọn.
Màn hình không đổi số nào → ghi "không đổi số trên màn hình".

==================== KẾT THÚC ====================
- Mở lại MỌI trang Operations, so TỪNG ô với R3_Ops_decisions. Ghi dòng "ĐÃ KIỂM TRA: khớp gốc". Ô nào khác → trả về gốc, báo tôi ngay.
- README_OPS: tab | số dòng | ô thiếu | ô khóa | số lần Save (đã trả gốc hết chưa) | nút cố ý không bấm.
- Báo lại: ô mở khóa / mới so với Round 2, phí đổi máy nếu có, ô nào làm số trên màn hình đổi nhiều nhất.
```

## K3 — Sales Round 3 + đo CI (Sheet "TFC Official R3")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, game The Fresh Connection, vòng CHÍNH THỨC, Team 102. Tài khoản đã đăng nhập là VP SALES. Game đang ở ROUND 3 (chưa nộp). Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R3">. CHỈ tạo / sửa tab bắt đầu bằng R3_Sales_ (và TIEN_DO_SALES, README_SALES, GHI_CHU_i_SALES).

Nhiệm vụ:
(1) Chép màn hình Sales ROUND 3: hợp đồng, lựa chọn, forecast, ord.mgmt, cat.mgmt; MỌI thứ MỚI / KHÁC so với Round 2 (đặc biệt: SL type, promotion horizon đã mở khóa chưa; thị trường / nhu cầu đổi).
(2) ĐO CI thật nhiều bằng Negotiate → Calculate (trong cửa sổ Negotiate) → Cancel.
(3) Cuối cùng trả mọi thứ về đúng gốc.

==================== LUẬT BẮT BUỘC ====================
1. ĐƯỢC bấm: Negotiate, Calculate TRONG cửa sổ Negotiate, Cancel / đóng, dropdown / bóng đèn / (i).
   ĐƯỢC bấm Deal, với 3 điều kiện:
   (a) Đã chép R3_Sales_decisions (gốc) xong.
   (b) Ngay sau đó Negotiate lại và Deal trả về ĐÚNG gốc.
   (c) Ghi mỗi lần Deal vào R3_Sales_deal_log: giờ | khách | đổi gì | đã trả gốc chưa | màn hình hiện gì sau Deal.
   Được đổi forecast / ord.mgmt / cat.mgmt để XEM màn hình đổi gì, nhưng phải trả gốc ngay và ghi vào deal_log.
   KHÔNG BAO GIỜ bấm: Terminate, Submit, nút Calculate CHUNG của round (= nộp bài). Không chắc → không bấm, hỏi tôi.
2. Thanh "Round" chọn 3. Ô A1 mỗi tab: "Round 3 — Sales > <màn hình>".
3. Chép NGUYÊN VĂN. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. CI đủ 4 chữ số. % dạng %.
4. Ô trống → để trống. Không đọc được → ghi "thiếu" + lý do. KHÔNG đoán.
5. Tên tiếng Anh như game. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu.
6. Mở hết, cuộn hết. Mọi (i) / bóng đèn → GHI_CHU_i_SALES. Tạo TIEN_DO_SALES đầu tiên.
7. Màn hình không có trong danh sách: vẫn chép, tên R3_Sales_<tên>.

==================== PHẦN 1: CHÉP (chỉ đọc, làm TRƯỚC khi bấm gì) ====================
- R3_Sales_decisions: TỪNG khách: CI trên màn hình, SL type, SL hứa, shelf life, order deadline, trade unit, payment term, promotional pressure, promotion horizon, ô MỚI; thông tin khách (số cửa hàng, thị phần, value for money, bóng đèn). Cột "Khác Round 2?". Đây là GỐC.
- R3_Sales_options: mọi lựa chọn / khoảng cho phép từng ô; ô nào MỞ KHÓA / BỊ KHÓA so với Round 2.
- R3_Sales_forecast: ô forecast từng SKU (giá trị, đơn vị, khoảng cho phép), mọi chữ về forecast.
- R3_Sales_ordmgmt, R3_Sales_catmgmt: mọi ô (shortage rule, thứ tự khách, bảng SKU × khách).
- R3_Sales_moi: mọi màn hình / ô / khách / SKU MỚI, thay đổi thị trường (market share, nhu cầu, "market forces"): nguyên văn Info Center + thư Inbox liên quan. Không thấy → "không thấy".
  BẮT BUỘC tìm và chép đủ (thư Inbox 17/12 báo mở): VMI với từng khách, promotion horizon. Khi đo CI, ưu tiên: Order deadline của SAVE ở MỌI giờ (đặc biệt 17.00), mức hứa 92–99% từng khách, shelf life 72–76%.
- R3_Sales_kpi: tab kpis: KPI đang tick + giá trị round −2…2 + benchmark nếu hiện.
- R3_Sales_inbox: thư MỚI từ đầu Round 3 (nguyên văn).

==================== PHẦN 2: ĐO CI (tab R3_Sales_negotiate) ====================
Dòng đầu: "HỢP ĐỒNG HIỆN TẠI TRƯỚC KHI BẮT ĐẦU" + hợp đồng từng khách.
CỘT: Khách | Mục đổi (mỗi lần 1 mục) | Giá trị gốc | Thử | CI sau Calculate | Chênh CI so với gốc | Ghi chú
Cách đo: Negotiate → đổi ĐÚNG 1 ô → Calculate → chép CI → Cancel. Đặt lại về gốc trước lần sau. Ô khóa → ghi "khóa".
Với TỪNG khách (Super, Convi, SAVE, và khách MỚI nếu có):
- Service level (%): MỌI giá trị nguyên từ thấp nhất cho phép đến 99.
- Shelf life (%): MỌI giá trị trong khoảng, bước 2 điểm (thêm đúng gốc).
- Payment term (tuần): MỌI giá trị nguyên trong khoảng cho phép.
- Order deadline, trade unit: MỌI lựa chọn.
- SL type, promotional pressure, promotion horizon: MỌI lựa chọn (đã mở khóa thì đo; khóa thì 1 dòng "khóa").
- Ô mới: MỌI lựa chọn.
Kiểm cộng dồn: mỗi khách 3 tổ hợp đổi 2–3 ô cùng lúc. Ghi CI thực tế + "tổng từng mục = … (lệch …)".

==================== KẾT THÚC ====================
- Đọc lại agreements + forecast + ord.mgmt + cat.mgmt, so TỪNG ô với gốc. Ghi dòng "ĐÃ KIỂM TRA: khớp gốc". Ô nào khác → trả về gốc, báo tôi ngay.
- README_SALES: tab | số dòng | ô thiếu | ô khóa | số lần Deal (đã trả gốc hết chưa) | nút cố ý không bấm.
- Báo lại: ô mở khóa / mới, thay đổi thị trường, số dòng CI đã đo, kết quả cộng dồn.
```

## K4 — Supply Chain Round 3 + Production interval tool (Sheet "TFC Official R3")

```text
Bạn là người nhập liệu cực kỳ cẩn thận, game The Fresh Connection, vòng CHÍNH THỨC, Team 102. Tài khoản đã đăng nhập là VP SUPPLY CHAIN. Game đang ở ROUND 3 (chưa nộp). Ghi vào Google Sheet chung: <DÁN LINK "TFC Official R3">. CHỈ tạo / sửa tab bắt đầu bằng R3_SC_ (và TIEN_DO_SC, README_SC, GHI_CHU_i_SC).

Nhiệm vụ:
(1) Chép màn hình Supply Chain ROUND 3 và MỌI thứ MỚI / KHÁC so với Round 2.
(2) Chạy "Production interval tool" (menu trái) thật nhiều lần để lấy số của CHÍNH GAME về chi phí và giờ dây chuyền.
(3) Cuối cùng trả mọi ô về đúng gốc.

==================== LUẬT BẮT BUỘC ====================
1. TRƯỚC KHI ĐỔI GÌ: chép xong R3_SC_decisions (gốc).
2. Màn hình quyết định SC: được đổi thử 1 ô để xem số trên màn hình đổi gì, rồi trả gốc ngay. Nếu phải Save thì Save lại gốc ngay. Ghi vào R3_SC_save_log: giờ | ô | thử | đã trả gốc chưa.
3. Production interval tool: đọc kỹ cửa sổ và Info Center trước. Nếu có chữ về PHÍ / mua / "cannot be reversed" → DỪNG, báo tôi nguyên văn. Nếu công cụ chỉ tính toán: đổi ô trong CỬA SỔ CÔNG CỤ và bấm Calculate CỦA CÔNG CỤ thoải mái.
4. KHÔNG bấm: Submit, nút Calculate CHUNG của round (= nộp bài). Không chắc → không bấm, hỏi tôi.
5. Thanh "Round" chọn 3. Ô A1 mỗi tab: "Round 3 — Supply Chain > <màn hình>".
6. Chép NGUYÊN VĂN. Dấu phẩy ngăn nghìn, dấu chấm thập phân → nhập số. % dạng %. Bỏ ký hiệu €.
7. Ô trống → để trống. Không đọc được → ghi "thiếu" + lý do. KHÔNG đoán.
8. Tên tiếng Anh như game, đúng tên SKU. Dòng 2 là tiêu đề cột. Nhãn bắt đầu "=", "+", "-" → gõ ' ở đầu.
9. Mở hết, cuộn hết. Mọi (i) / bóng đèn → GHI_CHU_i_SC. Tạo TIEN_DO_SC đầu tiên, cập nhật sau mỗi tab / mỗi lần chạy công cụ.
10. Màn hình không có trong danh sách: vẫn chép, tên R3_SC_<tên>.

==================== PHẦN 1: CHÉP GỐC ====================
- R3_SC_decisions: safety stock + lot size TỪNG nguyên liệu; production interval + safety stock TỪNG SKU (đúng tên SKU như game); frozen period; ô MỚI. Cột: giá trị Round 3 | giá trị Round 2 | khoảng cho phép | KHÓA hay MỞ.
- R3_SC_moi: mọi màn hình / ô / công cụ MỚI: ô, lựa chọn, chi phí, tác dụng, nguyên văn Info Center + thư Inbox liên quan.
  BẮT BUỘC chép nguyên văn mọi chữ về Frozen period (còn mở không, giới hạn, tác dụng) và VMI với NCC (ai quản tồn, giới hạn dưới / trên).
- R3_SC_kpi: tab kpis: KPI đang tick + giá trị round −2…2 + benchmark nếu hiện.
- R3_SC_inbox: thư MỚI từ đầu Round 3 (nguyên văn).

==================== PHẦN 2: PRODUCTION INTERVAL TOOL (tab R3_SC_interval_tool) ====================
Chép trước: mọi chữ trong cửa sổ, (i) từng ô, danh sách dây chuyền trong ô "Select bottling line", cột Demand từng SKU (ghi đơn vị nguyên văn nếu có).
Mỗi lần chạy = 1 dòng. CỘT: Lần | Bottling line | Interval Fressie Orange 1 liter | Orange/Mango 1 liter | Orange/Mango+C 1L | Orange PET | Orange/C-power PET | Orange/Mango PET | Stock costs / year | Start up productivity loss | Changeover costs | Total costs | Run time (hours) | Changeover time formula (hours) | Changeover time size (hours) | Total time (hours) | Utilization rate (%) | Ghi chú
Thứ tự 6 số interval: Orange 1L / Orange-Mango 1L / Orange-Mango+C 1L / Orange PET / Orange-C-power PET / Orange-Mango PET.
Chạy theo thứ tự:
1. TopSpeed 1, interval đang hiện khi mở công cụ (chép đúng như hiện, KHÔNG sửa) → Calculate.
2. TopSpeed 1: 3 / 14 / 6 / 6 / 15 / 10 (Round 2 đã nộp).
3. TopSpeed 1: 15 / 15 / 15 / 15 / 15 / 15.
4. TopSpeed 1: 10 / 10 / 10 / 10 / 10 / 10.
5. TopSpeed 1: 7 / 7 / 7 / 7 / 7 / 7.
6. TopSpeed 1: 5 / 5 / 5 / 5 / 5 / 5.
7. TopSpeed 1: 3 / 3 / 3 / 3 / 3 / 3.
8. TopSpeed 1: 2 / 2 / 2 / 2 / 2 / 2.
9. TopSpeed 1: 1 / 1 / 1 / 1 / 1 / 1.
10. TopSpeed 1, đổi TỪNG SKU một (các SKU khác giữ 3 / 14 / 6 / 6 / 15 / 10): SKU đó lần lượt 1, 2, 5, 10, 20, và giá trị lớn nhất cho phép.
11. MỌI dây chuyền khác trong ô "Select bottling line": chạy lại lần 2, 3, 4, 6, 7.
Popup / cảnh báo → chép nguyên văn vào Ghi chú. Không đổi gì ngoài ô trong cửa sổ công cụ.

==================== KẾT THÚC ====================
- Mở lại SC > component, product, production, so TỪNG ô với R3_SC_decisions. Ghi dòng "ĐÃ KIỂM TRA: khớp gốc". Ô nào khác → trả về gốc, báo tôi ngay.
- README_SC: tab | số dòng | ô thiếu | ô khóa | số lần Save (đã trả gốc hết chưa) | công cụ có phí không.
- Báo lại: số lần chạy công cụ, danh sách dây chuyền, ô mở khóa / mới so với Round 2.
```

---

## C — Prompt cho Claude Code (chat mới, Opus 5.5, effort xhigh, ngữ cảnh 1 triệu nếu có)

```text
Mình là CEO Team 102, game The Fresh Connection, vòng CHÍNH THỨC. Round 2 đã có kết quả. Mình đã upload "TFC Official R2 KQ.xlsx" (kết quả R2) và "TFC Official R3.xlsx" (màn hình R3, bảng CI, Production interval tool, bấm thử) vào thư mục gốc repo.
Trả lời tiếng Việt, câu ngắn, giải thích bằng số và hậu quả. Mình không tự gõ git / terminal: bạn tự làm. LUẬT SỐ 1 trong CLAUDE.md: KHÔNG BỊA SỐ.

BƯỚC 0 — Khởi động
- git fetch + pull main. Đọc theo thứ tự: HANDOFF.md → CLAUDE.md → notes/prompts_trich_xuat_official_R2_KQ.md (file này, nhất là bảng kỳ vọng B+ ở cuối) → notes/round2_quyet_dinh_cuoi_17_12.md → notes/round2_official_phuong_an.md → OFFICIAL_R1_ANALYSIS.md → ASSUMPTIONS.md (mục 42 trở đi) → MODEL_GUIDE.md.
- npm install, npm run verify. Phải xanh hết. Đỏ thì báo, không tự sửa.
- git mv 2 file vào data/official/TFC_Official_R2_KQ.xlsx và data/official/TFC_Official_R3.xlsx. Không đè file khác.

BƯỚC 1 — Đọc kết quả R2 vào repo
- Script đọc theo tiêu đề cột (mở rộng scripts/build-data-official*.ts) → src/data/official/round2_results.json. Test "số = đúng sheet".
- Kiểm file trích có thiếu gì không (README, ô "thiếu", tab trống). Thiếu chỗ quan trọng → viết prompt Claude in Chrome bổ sung, báo mình.

BƯỚC 2 — Vì sao thua (viết OFFICIAL_R2_ANALYSIS.md, kiểu OFFICIAL_R1_ANALYSIS.md)
- Chạy bài đã nộp (notes/round2_official_patch.json #3 = B+) bằng trọng tài: OFFICIAL_R2=1 npx tsx scripts/chot-r2.ts 'notes/round2_official_patch.json#3'.
- So TỪNG dòng với game: ROI, P&L từng dòng, Investment từng dòng; SL / phạt / thưởng / attained CI từng khách; plan adherence; giờ TopSpeed 1 (run, changeover, breakdown, PM, unused, overtime, outsourced); start-up loss; obsolete từng SKU; availability + delivery reliability thật 5 NCC; phí vận chuyển; kho NL / TP (overflow, thời vụ); forecast error / bias; 12 KPI.
- Bảng: dòng | game | model | lệch € | lệch điểm ROI | nguyên nhân. Xếp theo lệch điểm ROI lớn nhất.
- So với đội nhất và dải 80% các đội (R2_Results_benchmark, R2_MyCompany): mình kém ở đâu, mỗi chỗ mất bao nhiêu điểm ROI.
- Chấm các cược của B+: TopSpeed 1 hỏng thật bao nhiêu giờ / tuần (ngưỡng ≤ 8 tốt, 8–14 tạm, > 14 bỏ); inspection có giảm hỏng không; hạ cam kết NCC lần 2 làm reliability thật rơi bao nhiêu; promotion Heavy + forecast +5% có đúng không; SL hứa 96 / 97 / 96 so với đạt.
- Tách rõ: lệch do model sai, do may rủi (nhu cầu ngẫu nhiên), hay do quyết định sai. Lệch do may rủi thì KHÔNG sửa model.
- Viết xong phần này: commit, push, báo mình 15 dòng. Rồi làm tiếp bước 3, không cần chờ.

BƯỚC 3 — Hiệu chỉnh model
- Dữ liệu mới quan trọng nhất:
  · Giờ hỏng thật TopSpeed 1 → EST.toleranceMult.Narrow (đang 1,25).
  · Production interval tool R3 (nhiều dây chuyền, nhiều interval) → changeover, start-up loss, stock costs của từng dây chuyền.
  · Bảng CI R3 (Negotiate) → ciLookup.
  · Bấm thử Ops R3 → chi phí từng option.
- Mỗi hệ số chỉ đổi khi có bằng chứng số từ ít nhất 2 nguồn / 2 round, hoặc từ số chính game công bố (tool, Info Center). Một điểm dữ liệu → ghi "ước lượng", không khớp đuổi.
- Sau mỗi đổi: backtest lại R0, R1, R2 official + trial. Đổi nào làm round cũ lệch hơn → không giữ, báo mình.
- Không nới ngưỡng test cũ. Không xóa / sửa test để cho xanh. Mỗi đổi ghi 1 mục ASSUMPTIONS.md (bằng chứng, trước / sau, round nào khớp hơn / kém hơn).
- Đo độ tin model: sau hiệu chỉnh, model lệch game bao nhiêu điểm ROI ở R1 và R2. Lấy đó làm "breathing room" (khoảng an toàn) cho phương án R3.

BƯỚC 4 — Đưa màn hình R3 vào web
- Ô mới / mở khóa R3, bảng CI R3, máy và phí mới → round3.json + web (nút "Nạp R3 đang nhập"). Luật chưa rõ → "thiếu dữ liệu", hỏi mình.

BƯỚC 5 — DỪNG, báo mình:
(a) Vì sao R2 ra như vậy (3 nguyên nhân lớn nhất, bằng số).
(b) Model đã sửa gì, khớp game R1 + R2 đến đâu.
(c) Cơ hội lớn nhất cho R3 (mỗi cơ hội: ước bao nhiêu điểm ROI, chắc hay ước lượng).
CHƯA lập phương án R3 khi mình chưa gật.

Song song, mình gửi cùng dữ liệu cho ChatGPT. Khi mình dán kết quả của ChatGPT vào: coi đó là dữ liệu, kiểm TỪNG ý bằng file trong data/ và trọng tài. Lập bảng: ý | đúng / sai / chưa kiểm được | bằng chứng | có sửa model không.

Mỗi bước xong: npm run verify xanh → git checkout -- src/data/ dist docs nếu build đổi file sinh → commit → push nhánh claude/... → PR nháp → cập nhật HANDOFF, PROGRESS, ASSUMPTIONS. Ghi kết luận vào file sau MỖI bước (chat có thể bị nén; file mới là trí nhớ).
```

---

## G — Prompt cho ChatGPT (gửi kèm 2 file .xlsx)

```text
Bạn là chuyên gia supply chain, phân tích độc lập cho Team 102, game The Fresh Connection (TFC), vòng thi CHÍNH THỨC. Một AI khác (Claude Code) cũng phân tích cùng dữ liệu, có model mô phỏng riêng. Bạn KHÔNG có model đó. Việc của bạn: đọc số thật của game, chỉ ra vì sao kết quả như vậy và model / quyết định cần sửa gì. Sau đó Claude sẽ kiểm từng ý của bạn bằng số.

FILE ĐÍNH KÈM
1. "TFC Official R2 KQ.xlsx": kết quả Round 2 thật. Gồm Finance, 4 phòng, Analysis, KPI, benchmark các đội, xếp hạng, thư. Tab README liệt kê ô thiếu.
2. "TFC Official R3.xlsx": màn hình Round 3 chưa nộp. Gồm quyết định gốc, thị trường NCC, bảng CI đo bằng Negotiate (R3_Pur_negotiate, R3_Sales_negotiate), Production interval tool (R3_SC_interval_tool), bấm thử Ops (R3_Ops_thu).

LUẬT GAME CHÍNH
- 1 round = 26 tuần. Các round không mang tồn kho sang nhau.
- ROI = Operating profit / Investment.
- Điểm đội = ROI theo round, trọng số [CEO]: R2 1,0 · R3 1,5 · R4 2,0. KPI không tính điểm.
- Điểm phòng:
  · Purchasing: CI trung bình NCC (thấp tốt).
  · Operations: chi phí sản xuất + kho / doanh thu (thấp tốt).
  · Sales: contracted sales (cao tốt).
  · SC: tổng giá trị tồn (thấp tốt).

QUYẾT ĐỊNH ĐÃ NỘP ROUND 2 (B+)
- Ops:
  · Dây chuyền TopSpeed 1 (mới, tolerance Narrow), 4 ca, SMED, increase speed, PM "A little", training Yes; máy trộn Fruitmix MQ.
  · Kiểm đầu vào: Tight, Transparant, Bio Mango, C Plus Plus (không kiểm Squeeze).
  · Kho NL 400 chỗ / 2 FTE / intake 3 ngày. Kho TP 1425 chỗ / 3 FTE.
- Purchasing (CI / cam kết reliability / quality):
  · Pack Tight 0.9342 / 82 / High.
  · PET Transparant 0.9648 / 88 / High.
  · Orange Squeeze 0.9311 / 85.
  · Mango Bio Mango 0.9891 / 98.
  · Vitamin C C Plus Plus 0.7060 / 85 / Middle.
- Sales (SL hứa / shelf life / trade unit / promotion / CI):
  · Super 96 / 72 / Pallet / None / 1.0492.
  · Convi 97 / 72 / Pallet / Heavy / 1.0432.
  · SAVE 96 / 72 / Pallet / Heavy / 0.9933.
  · Forecast +5%. Shortage rule Proportional.
- SC:
  · NL (SS / lot, tuần): Pack 3.1 / 1.2, PET 1.4 / 0.1, Orange 4.8 / 0.5, Mango 4.0 / 2.6, Vitamin C 5.0 / 2.0.
  · TP (interval ngày / SS tuần): Orange 1L 3 / 3.1; O/Mango 1L 14 / 1.8; O/Mango+C 1L 6 / 2.1; Orange PET 6 / 2.1; C-power PET 15 / 2.0; O/Mango PET 10 / 2.0.
  · Frozen period 3.

MODEL CỦA CLAUDE ĐÃ DỰ KIẾN CHO B+ [model, không phải số game]
- ROI 32,25%. Operating profit 1.202.924. Investment 3.730.049. Realized revenue 4.321.070.
- TopSpeed 1 (giờ / tuần): run 84,55; changeover 15,41; breakdown 6,65; PM 1; unused 38,33. Plan adherence 89,45%. Start-up loss €19.501.
- SL order lines: Super 97,65; Convi 98,13; SAVE 97,31.
- Obsolete 5,42%. Kho NL overflow 3,7%, kho TP util 88%. Delivery reliability NCC TB 76,5%.

VIỆC CỦA BẠN
1. Kết quả thật R2: ROI, hạng, khoảng cách với đội nhất và dải 80% các đội. Kém nhất ở đâu?
2. So "model dự kiến" với game, từng dòng trên. Lệch lớn nhất ở đâu, theo bạn vì sao: model sai, may rủi nhu cầu, hay quyết định sai?
3. Chấm các cược của B+:
   - TopSpeed 1 hỏng bao nhiêu giờ / tuần, có đáng giữ không.
   - Inspection có tác dụng không.
   - Hạ cam kết NCC làm reliability thật rơi bao nhiêu.
   - Promotion Heavy + forecast +5% đúng hay sai.
   - Hứa SL 96 / 97 / 96 so với đạt.
4. Từ R3_SC_interval_tool: rút ra quy luật chi phí và giờ theo interval cho từng dây chuyền (changeover, start-up loss, stock costs).
5. Từ R3_Pur_negotiate, R3_Sales_negotiate: CI đổi bao nhiêu theo từng ô (SL, shelf life, payment term, reliability, quality…); có cộng dồn không.
6. Cơ hội lớn nhất cho R3 (tối đa 5), mỗi cơ hội ước bao nhiêu điểm ROI và chắc đến đâu.
7. Model cần sửa gì: liệt kê tối đa 10 điểm, xếp theo ảnh hưởng ROI.

LUẬT TRẢ LỜI
- Mỗi số ghi nguồn: [game: tên tab, dòng / cột] hoặc [suy luận] hoặc [model Claude]. Không có trong file → ghi "thiếu dữ liệu". KHÔNG bịa số, không lấy từ trí nhớ về game TFC nói chung rồi trình bày như số của đội.
- Không chép tên người.
- Tiếng Việt, câu ngắn, nhiều bảng. Cuối bài: bảng "Đề xuất cho Claude kiểm" — ý | số chứng minh (tab / ô) | ước ảnh hưởng ROI | mức chắc (cao / vừa / thấp).
```

---

## Bảng kỳ vọng B+ (để so với game) [model]

Nguồn: `OFFICIAL_R2=1 npx tsx scripts/chot-r2.ts 'notes/round2_official_patch.json#3'`, model ở commit 5a484b6.

| Chỉ số | Model dự kiến |
|---|---|
| ROI web / ROBUST / hiệu chỉnh R1 | 32,25% / 30,26% / 32,53% |
| Operating profit / Investment | 1.202.924 / 3.730.049 |
| Realized revenue / Gross margin / Indirect | 4.321.070 / 2.416.156 / 1.213.232 |
| Purchase value / Production costs / Stock | 1.288.400 / 616.514 / 436.413 |
| SL order lines Super / Convi / SAVE (hứa 96 / 97 / 96) | 97,65 / 98,13 / 97,31 |
| Phạt SL Super / Convi / SAVE | 5.219 / 9.714 / 28.204 |
| TopSpeed 1 run / changeover / breakdown / PM / unused / OT / thuê ngoài (giờ/tuần) | 84,55 / 15,41 / 6,65 / 1,00 / 38,33 / 0,89 / 0,16 |
| Plan adherence / start-up loss | 89,45% / €19.501 |
| Máy trộn Fruitmix MQ lô TB / tải | 11.505 L / 39,47% |
| Kho NL util / overflow / giờ / tuần | 103,7% / 3,7% (€6.069) / 67 |
| Kho TP util / overflow / giờ / tuần | 88,0% / 0,7% (€3.329) / 110 |
| Reliability thực tế Tight / Transparant / Squeeze / Bio Mango / C Plus Plus | 70,6 / 79,3 / 72,0 / 96,7 / 77,2 |
| Obsolete / stock components / stock products (tuần) | 5,42% / 4,44 / 3,02 |
