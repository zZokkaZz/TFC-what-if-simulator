# PROGRESS — Dự án đang ở đâu

> **26/12/2026 (14): ĐÃ CÓ KẾT QUẢ THẬT ROUND 3, ĐÃ MỔ XẺ, ĐÃ SỬA MODEL. ĐANG CHỜ FILE ROUND 4.** ROI **34,68%, hạng 1 vòng này**. ROI có trọng số **30,89%, hạng 2 tổng**; đầu bảng là Team 27, 30,90%, riêng Round 3 họ được 34,23% [game]. Round 4 là vòng cuối, trọng số 2,0 trên tổng 5,0.
>
> - **Mất tiền ở đâu:** thuê kho Conventional là ô sai duy nhất trong 15 ô. Hóa đơn €263.394, tự làm hết €230.545 đến €241.913, mất 0,58 đến 0,89 điểm. Không sai ô này thì đã đứng đầu tổng.
> - **Chưa đi hết đường:** hạn dùng riêng từng khách được game xác nhận, nhưng Super mới hứa 76%, đáng lẽ khoảng 82%.
> - **Model:** web lúc nộp đoán 36,25%, cao 1,57 điểm, gần hết vì sót phí xử lý hàng của kho thuê. Đã sửa (ASSUMPTIONS 71 đến 78): nay ra 34,81%; giấu Round 3 đi rồi đoán thì 35,05%.
> - **Chơi lại Round 3 bằng model mới:** 34,49 → 36,18% (`notes/R3_choi_lai.json`).
> - **Đọc:** `OFFICIAL_R3_ANALYSIS.md` (toàn bộ phân tích), rồi `notes/R4_cach_lam.md` (có file Round 4 thì làm gì).
> - **CEO dặn 26/12:** không mở chat mới; file Round 4 gửi vào chính chat đang làm; vòng cuối, tự so cho chắc.
> - **Chờ CEO:** có gộp nhánh vào `main` không; có chuyển repo sang riêng tư không.

> **26/12/2026 (13): ROUND 3 XONG, KHOẢNG 34,67%, HẠNG 1 [CEO báo, chưa có file kết quả].** Bộ nộp là đúng 15 ô trong `notes/R3_phieu_nop.md`. Web lúc nộp đoán 36,25%, trung bình 10 tình huống 35,87%, xấu nhất 34,53% [model]; Round 2 thật 29,38%, hạng 7 [game]. Đã viết **5 câu lệnh** ở `notes/cau_lenh_R4/`: câu 1 lấy toàn bộ kết quả Round 3, câu 2 đến 5 cho bốn phòng chép màn hình Round 4. Đã gửi CEO bài kể có tương tác giải thích chín nhóm quyết định (file gửi trong chat, **không để trong repo**). Không đổi model, không đổi hệ số. **Việc tiếp theo:** nhận file, làm mục 12b của `notes/BAT_DAU_CHAT_MOI_R3.md`. Chưa có file Round 3 thì chưa chốt ô Round 4 nào. **Chờ CEO:** có chuyển repo sang riêng tư không (đang công khai, vòng cuối nặng nhất).

> **25/12/2026 (12): ĐÃ NHẬP ĐỦ 15/15 Ô VÀO GAME, chờ CEO bấm nộp.** Soát từng ô theo ảnh màn hình; bốn contract index ra đúng số đã tính (Super 1,0852 · Convi 1,0582 · SAVE 0,9753 · Squeeze 0,9171), Production interval tool 96,9 giờ, 81% [game]. KPI Operations: bỏ Breakdown capacity loss, tick Capacity loss production (chưa thấy ảnh, không ảnh hưởng ROI). Mục Outsourcing đã đọc: Conventional không có phí riêng, giữ (ASSUMPTIONS 70.6c). Còn mở: "mỗi ngày" là 130 hay 182 ngày, chỉ biết khi có lãi lỗ Round 3. **Có kết quả Round 3 thì làm theo mục 12 của `notes/BAT_DAU_CHAT_MOI_R3.md`.**

> **25/12/2026 (11): ĐÃ GỘP VÀO `main` theo lệnh CEO** ("tất cả gộp vào bản chung"). Gemini dừng ở lượt 1, không có lượt sau. Web bản chung giờ là model mới (15 chỗ sửa ở mục 68, 69 và luật hạn dùng riêng từng khách ở mục 70), thêm nút **"Nạp phiếu nộp R3"** đọc thẳng `notes/R3_chot_nop.json` (ROI 36,25%), test `tests/phieu-nop-r3.test.ts` so phiếu chữ, phiếu máy đọc và web từng ô. **KPI bốn phòng** cũng ghi trong phiếu (không đổi ROI): chỉ Operations đổi một, bỏ Breakdown capacity loss (game để trống ô này), tick Capacity loss production (Round 1 đã hiện số); tên và số Round 2 có test so với file game. **Việc tiếp theo:** 4 phòng nhập 15 ô và KPI; Operations đọc mục Outsourcing trước khi lưu kho thuê; CEO tự nộp; có kết quả thì làm theo mục 12 của `notes/BAT_DAU_CHAT_MOI_R3.md`.

> **25/12/2026 (10): CEO ĐÃ CHỐT, ĐANG NHẬP.** CEO giao Claude chọn bộ cuối. Bộ nộp là **15 ô, SAVE dùng VMI thay ô chốt đơn 12.00**: phiếu `notes/R3_phieu_nop.md`, bộ máy đọc `notes/R3_chot_nop.json` (web 36,25% · trung bình 35,87 · xấu nhất 34,53). Nhận lượt 1 của Gemini, chấm từng ý (ASSUMPTIONS 70.7): không đổi ô nào; ba hướng lớn của nó trùng bộ mình, trong đó hạn dùng riêng từng khách là nó tự tìm ra. Cắt đệm nguyên liệu và máy trộn nhỏ thì loại. **Chờ:** Operations đọc mục Outsourcing; các lượt sau của Gemini; CEO tự nộp; CEO cho phép gộp web vào `main` (đã gộp, xem khối 11).

> **25/12/2026 (9):** CEO hỏi có nên cho AI tải cả GitHub không: **không, tới lượt 6 mới được**, vì trong repo có sẵn kết luận. Đối chiếu gói khảo sát với repo thì thấy gói thiếu **tài liệu mentor** (và chính tôi đã bỏ sót tài liệu này khi quét ngày 25/12). Đọc lại, ra bốn điều (ASSUMPTIONS 70.1, 70.3, 70.6): (a) sách luật mùa trước, chép trong `TFC_Relationship.pdf` của zip mentor, viết thẳng hàng chỉ bị hủy khi không giao được cho "**any of the customers**" → khả năng đoán sai luật hạn dùng còn khoảng 2–3%, vẫn giữ 76/72/68 cho Round 3, để dành 80/68/66 cho Round 4; (b) **VMI cho SAVE** thay ô chốt đơn 12.00: vô dụng thì −0,06 điểm, đơn bớt giật 10% thì +0,28 → đề nghị bật, **chờ CEO**; (c) MCC tính đủ lợi ích tối đa cũng chỉ hòa Conventional; (d) luật cũ có câu về "handling costs" khi thuê kho: phí thêm trên €2,26 mỗi pallet thì Conventional hết lời, cần đội chép nguyên văn đoạn Outsourcing trong Info Center. Số trên web không đổi, chỉ đổi chữ giải thích và cảnh báo; 954/954 test xanh. Hai gói khảo sát và hai file câu lệnh (`notes/prompt_chatgpt_R3_khao_sat.md`, `notes/prompt_antigravity_R3_khao_sat.md`) đã cập nhật. **Vẫn chờ CEO:** chốt bộ 15 / 13 / 12 ô, có bật VMI cho SAVE không, cho phép gộp web vào `main`.

> **25/12/2026 (8):** Quét các ô **chưa từng động vào** theo lệnh CEO (ASSUMPTIONS 70). Một hướng mới đáng tiền: **hứa hạn dùng riêng từng khách**. Luật game viết theo từng khách, hàng già đi trước, chỉ hủy khi không giao được cho ai; web cũ lấy khách khó nhất cho mọi khách nên giấu mất lợi này. Đã sửa web (hai công tắc `shelfLifeByCustomer`, `shelfByStockR2`), thêm cảnh báo rủi ro. Có **bộ đề nghị 15 ô** `notes/R3_chot_15_o.json` = 13 ô + Super 76%, SAVE 68%, đệm Orange 1 liter 2,3: web 36,34%, trung bình 10 tình huống **35,93%**, xấu nhất 34,68% (bộ 13 ô 35,42 / 35,00 / 33,75). Phiếu: `notes/R3_phieu_nhap_15_o.md`. **Rủi ro:** 6 vòng đều hứa ba khách bằng nhau nên chưa có số thật; nếu game lấy khách khó nhất thì còn 31,44%. Frozen period đo cả lợi lẫn hại: 2, 3, 4 tuần hòa nhau → giữ 3. 480 cụm máy, 64 tổ hợp khuyến mãi, bỏ mã hàng, đệm và lô nguyên liệu đủ dải: không gì hơn được 0,2 điểm. Đoán ngược Round 1: mức giao ba khách lệch 0,17 điểm (trước 0,21), ROI 21,75% (trước 21,65; game 22,53). Đã gửi CEO hai gói để ChatGPT và Antigravity tự khảo sát độc lập, mỗi bên 6 lượt (`notes/prompt_chatgpt_R3_khao_sat.md`, `notes/prompt_antigravity_R3_khao_sat.md`); kết luận của Claude khóa tới lượt 6. Nhận bài về thì kiểm từng ý, không tin sẵn. 954/954 test. **Chờ CEO:** chốt bộ 15, 13 hay 12 ô; cho gộp web vào bản chung.

> **25/12/2026 (7):** ChatGPT đã phản biện vòng 4, từng ý đã kiểm (ASSUMPTIONS 69.13). Hai bên **cùng chọn 3 ca, giống nhau 12 trên 13 ô**; ô còn khác là Convi hứa 98% hay 97%, chênh 0,17 điểm, coi là hòa. ChatGPT đúng ba chỗ: bộ chấm bỏ qua điều khoản khi đổi nhà cung cấp (đã sửa, quét lại 22 nhà vẫn không nhà nào đáng đổi); cú sốc đến cùng lúc làm đuôi xấu của 3 ca dày hơn (3 ca còn hơn 88–96% số lần); nếu về 4 ca thì SAVE nên hứa 97%. Thứ lật được 3 ca là nhu cầu thật tăng từ 5% mà forecast không theo; ba vòng qua nhu cầu nền không đổi. **Model web không đổi số**, chỉ sửa một dòng chữ ghi nhầm loại sai số. Bộ chấm có thêm `ncc`, `cung=`, `rong=`, `cau=`. Phiếu 13 ô thêm mục kiểm trước khi nộp và mục quay về 4 ca. Thư trả lời: `notes/R3_vong4_tra_loi_chatgpt.md`. Test 940/940. **CEO CHƯA chốt bộ 13 ô và CHƯA cho gộp web vào bản chung.**

> **24/12/2026 (6):** Soát model lần ba theo lệnh CEO ("check lại thật kỹ từ A tới Z, tìm quy luật"). Tổng cộng **15 chỗ web tính sai** đã sửa, có test (ASSUMPTIONS 68, 69; mới nhất là 69.12). Chỗ lớn nhất: đạt kế hoạch chỉ mất vì **làm thêm giờ và thiếu nguyên liệu**, không phải vì hỏng máy hay đổi mã, nên ca thứ 4 đang thừa. Có **bộ đề nghị 13 ô, 3 ca** `notes/R3_chot_moi.json`: web 35,42%, trung bình 10 tình huống 35,00%, xấu nhất 33,75% (bộ 9 ô 32,33 / 32,22 / 30,28). Phiếu: `notes/R3_phieu_nhap_13_o.md`; bằng chứng: `notes/R3_quy_luat.md`; câu lệnh cho ChatGPT: `notes/prompt_chatgpt_R3_vong4.md`. Bộ chấm `scripts/cham-r3.ts` nay quét đủ mọi ô, gồm cả điều khoản hợp đồng với khách và nhà cung cấp; thêm lệnh `chitiet` và tham số `gio=`, `cv=`, `ngay=` để thử chịu đòn. Test 935/935. **CEO CHƯA chốt bộ này; bản đang chốt vẫn là 9 ô.** Web trên `main` vẫn là bản cũ, chờ CEO cho gộp.

> **24/12/2026 (5):** Đối đầu với ChatGPT xong, không còn ô bất đồng. Bản cuối **9 ô** `notes/R3_chot_cuoi.json` (web 32,15%), phiếu nhập `notes/R3_phieu_nhap.md`. Đã bỏ VMI Squeeze. **CEO đã chốt bộ này 24/12.** Việc tiếp theo: 4 phòng nhập, đối chiếu lại 9 ô trên màn hình, CEO tự nộp. Không dò lại trừ khi game hiện số khác phiếu.

> **24/12/2026 (4):** ChatGPT đã phản biện vòng 2. Bộ chốt đề nghị 10 ô: `notes/R3_pa5_chot.json` (web 32,21%); thư vòng cuối: `notes/R3_vong3_tra_loi_chatgpt.md`. Còn cãi 3 mức đệm. Chưa nộp gì, chờ CEO chốt.

> **24/12/2026 (3):** ChatGPT đã phản biện vòng 1. Bộ thống nhất 9 ô: `notes/R3_pa4_thong_nhat.json`; thư vòng 2: `notes/R3_vong2_tra_loi_chatgpt.md`. Chờ ChatGPT trả lời vòng 2; chưa nộp gì.

> **24/12/2026 (2):** đã soi model bằng tồn kho thật R1, R2 và dò lại; có 3 phương án: `notes/R3_doi_dau.md`, `notes/R3_pa1_an_toan.json`, `R3_pa2_can_bang.json`, `R3_pa3_tan_cong.json`. Web không đổi số. Đang chờ ChatGPT phản biện theo `notes/prompt_chatgpt_R3.md`; nhận bài thì chấm JSON của nó bằng `scripts/bo-cong-cu-r3.ts cham`.

> **24/12/2026:** bản R3 đã gộp vào `main`. Có bộ công cụ và câu lệnh cho ChatGPT dò phương án (`notes/prompt_chatgpt_R3.md`); lõi chung lần dò đầu: `notes/R3_do_phuong_an.md` mục 4. Chờ kết quả ChatGPT, rồi chấm lại bằng `scripts/bo-cong-cu-r3.ts cham` và viết phiếu nhập.

> **23/12/2026 — CEO đã gật: lựa chọn mới R3 ĐÃ nối vào model và web.** ASSUMPTIONS 66, `src/model/round3.ts`, `scripts/do-phuong-an-r3.ts`. Kết quả dò lần đầu: `notes/R3_do_phuong_an.md`. 830/830 test. Cần người dùng Publish `firestore.rules` mới trước khi nhóm bật ô R3. Chưa chốt phương án nộp.

> **22/12/2026 (3) — File Round 3 đã đọc vào repo, đã báo, CHỜ CEO gật.** Cái mới, cái đổi, ROI ước tính, chỗ thiếu: `notes/R3_official_doc_file.md`. Bảng CI và NCC không đổi so với R2; 5 ô mới đều đang tắt; forecast về 0%; dây chuyền Swiss Fill 2 đổi thành TopSpeed 2. Có `round3.json`, 14 test mới. Model CHƯA đổi. Việc tiếp theo (khi được gật): nối kho thuê ngoài và tự thổi chai PET vào model, rồi tìm phương án R3.

> **22/12/2026:** xong Round 2 chính thức (29,38%, hạng 7 [game]). Model đã sửa theo R2, bài Gemini đã kiểm, file bắt đầu cho chat mới là `notes/BAT_DAU_CHAT_MOI_R3.md`. Việc tiếp theo: chờ file Round 3, đọc vào repo, so với R2, báo rồi dừng. Phần dưới là lịch sử tới 11/12.

> Cập nhật: 11/12/2026 (vòng CHÍNH THỨC, **Team 102**: file Round 2 đã đọc → tab web "Round 2 mới" + ô Forecast (ASSUMPTIONS 47), mở khóa máy trộn/dây chuyền, CI promotion R2 — ASSUMPTIONS 46, `notes/R2_official_doc_file.md`). 10/12: Round 1 có kết quả 22,53% [game], model đã hiệu chỉnh — `OFFICIAL_R1_ANALYSIS.md`. 03/12: chốt phương án Round 1 — `notes/round1_official_phuong_an.md`. Trước đó 01/12: R2 trial có kết quả (game 9,17%, hạng 5; `ROUND2_BACKTEST.md`). **Đọc `HANDOFF.md` trước file này** (trạng thái hiện tại, quy tắc không phá model). Trial: Round 1 ROI thật 5,04%, hạng 14. **Phiên nào làm xong việc gì cũng phải sửa file này** (mục "Đã xong", "Việc tiếp theo", "Nhật ký phiên").

## 0. Đọc theo thứ tự này trước khi làm bất cứ gì

0. `HANDOFF.md` — đọc đầu tiên.
1. `CLAUDE.md` — brief, **mục 0 LUẬT SỐ 1: KHÔNG BỊA SỐ**, luật game, kiến trúc.
2. `PROGRESS.md` (file này) — trạng thái, quyết định đã chốt, việc làm tay.
3. `MODEL_GUIDE.md` — model chạy thế nào, các phòng nối với nhau ở đâu trong code, test nào kiểm gì.
4. `ROUND1_ANALYSIS.md` — quyết định đã nộp Round 1, kết quả thật, model lệch ở đâu, kế hoạch sửa (đọc kỹ trước khi làm Round 2).
5. `ROADMAP_M3_M4_M5.md` — cách làm các mốc (đã xong M3, M4; M5 bỏ).
6. `ASSUMPTIONS.md` — mọi giả định, hệ số, chỗ lệch giữa các tab.
7. Chạy `npm install` rồi `npm run verify` (đọc Excel → test → build). Phải xanh hết rồi mới sửa.

## 1. Đã xong

| Mốc | Nội dung | Ở đâu |
|---|---|---|
| M0 | Đọc `data/TFC_Round0.xlsx` theo tên cột → `src/data/round0.json`; bảng nguyên văn từng tab | `scripts/build-data.ts` |
| M1 Ops | Kho NL/TP (dao động theo ngày từ tab 11), dây chuyền, máy trộn, tank yard, chi phí Ops | `src/model/ops.ts`, `src/ui/OpsTab.tsx` |
| M1.5 Nhóm | Firebase realtime: mã đội, 5 vai trò, mỗi phòng 1 document, nhật ký, kịch bản riêng, snapshot, báo lỗi rõ | `src/sync/*`, `firestore.rules` |
| M2 SC | Ô quyết định SC, tồn kho/availability/SL dự kiến, nối Ops & Finance, cảnh báo liên phòng ban | `src/model/supplyChain.ts`, `src/model/warnings.ts`, `src/ui/SupplyChainTab.tsx` |
| Neo số đề bài | **Số hiển thị = số R0 sheet × (mô hình mới ÷ mô hình baseline)** → không đổi gì thì mọi số = đúng sheet (ROI −7,68%) | `src/model/anchor.ts` |
| Dashboard KPI | KPI 4 phòng như dashboard game + điểm phòng theo luật + danh sách số còn thiếu | `src/model/kpi.ts`, `src/ui/DashboardTab.tsx` |
| Sửa sau tự kiểm tra | Câu Investment→ROI theo dấu OP; cảnh báo lot size ↓ → phí vận chuyển/đơn hàng (chưa tính, M3); giải thích interval ngắn ↔ mẻ tối thiểu máy trộn; hiện cả số game in & tổng dòng sheet (OP, Indirect); ±0,00; lockfile | `src/model/warnings.ts`, `src/ui/r0Sources.ts`, `ASSUMPTIONS.md` mục 14 |
| M3 Purchasing | Ô quyết định NCC + ô đàm phán + 3 ô số game (CI, reliability, rejection) cho 5 NL; purchase value (công thức đã kiểm chứng), phí vận chuyển & phí đơn hàng (ước lượng), payment term → Investment, reliability/lead time → availability, quality bao bì → hỏng máy; KPI Purchasing; cảnh báo; rules Firestore | `src/model/purchasing.ts`, `src/ui/PurchasingTab.tsx`, `firestore.rules`, `ASSUMPTIONS.md` mục 15 |
| M3 Sales (SL) | Service level TP ← safety stock TP, interval, plan adherence (gồm availability NL, capacity); SL khách → penalty service level (neo từng khách, ước lượng) → realized revenue; KPI SL outbound; frozen period = chưa mô hình | `src/model/sales.ts`, `src/model/supplyChain.ts`, `src/ui/SalesTab.tsx`, `ASSUMPTIONS.md` mục 16 |
| Sửa sau rà soát | Dữ liệu mới (tab 5 D29, tab 6 cột mới); tiêu đề mơ hồ → lỗi; penalty có trần + cờ "ngoài vùng dữ liệu R0"; màu Investment theo ROI; tank yard 2 nguồn; bảng nguyên văn tab 6 | `scripts/build-data.ts`, `src/model/sales.ts`, `ASSUMPTIONS.md` mục 17 |
| C2 + V1 | Obsolete & Costs of scrap theo tuổi tồn (hiệu chỉnh R0, cảnh báo đỏ); plan adherence tách phần thiếu NL / capacity, số chính B (0,5) + thận trọng min(B, C) | `src/model/supplyChain.ts`, `finance.ts`, `ui/conservative.ts`, `ASSUMPTIONS.md` mục 18 |
| M3 Sales mục 1 | Đọc khối "LỰA CHỌN HỢP ĐỒNG SALES" (tab 6) → dropdown; ô trade unit (→ giờ soạn hàng kho TP), order deadline (chỉ cảnh báo), CI game khách (→ contracted sales); hệ số CI trong COEFFS (= 0); rules Firestore | `src/model/sales.ts`, `src/ui/SalesTab.tsx`, `firestore.rules`, `ASSUMPTIONS.md` mục 19 |
| M3 Sales 4 mục cuối | Shelf life (→ tuổi tồn → obsolete/scrap), promotion (→ nhu cầu → sản xuất/tồn/SL/doanh thu) + horizon (cảnh báo), SL hứa + SL type (→ mốc penalty), payment term khách (→ AR → Investment); 6 hệ số CI = 0; ghi chú "giá tăng/giảm"; rules | `src/model/sales.ts`, `supplyChain.ts`, `finance.ts`, `src/ui/SalesTab.tsx`, `firestore.rules`, `ASSUMPTIONS.md` mục 20 |
| M4 Finance | Mọi dòng P&L có nhãn nguồn + lý do (tab Finance); Distribution costs theo pallet giao (neo tab 2, €22,09/pallet R0 — không dùng luật €31); Energy/Water/Other/Interest/Contracted suppliers/Outbound orders/Fixed giữ R0 (người dùng chốt); test đẳng thức P&L/ROI ở 6 kịch bản | `src/model/finance.ts`, `src/ui/OtherTabs.tsx`, `tests/finance-m4.test.ts`, `ASSUMPTIONS.md` mục 21 |
| Sửa review 26/11 | Availability NL neo lai (hết trần 89%, không nổ khi xấu đi); số tuần tồn ÷ nhu cầu mới; cỡ đơn ≥ 1 trade unit + bội số khi đổi; phải trả theo start payment term; sửa chữ cũ; nhãn P&L khớp ops.ts | `src/model/ops.ts`, `supplyChain.ts`, `purchasing.ts`, `kpi.ts`, `tests/review-fixes.test.ts`, `ASSUMPTIONS.md` mục 22 |
| Phần chung | Phân rã ROI, bảng kiểm tra dữ liệu Excel (16 phép), bảng nguyên văn Ops & SC từ tab 2/3/5/7/10/11/12/13 | `src/model/finance.ts`, `src/model/dataChecks.ts`, `src/ui/RawTable.tsx` |
| Ô Forecast R2 (11/12) | % forecast 6 SKU (tab Sales); SS / lot size theo tuần forecast → SS hiệu dụng khi lệch nhu cầu (ước lượng); cảnh báo + gợi ý %; rules `forecastPct` | `src/model/forecast.ts`, `tests/forecast.test.ts`, ASSUMPTIONS 47 |
| R2 chính thức (11/12) | Đọc `TFC_Official_R2.xlsx` (tool, 103 lần thử interval, NCC, bảng CI Negotiate R2, forecasting, cat.mgmt, dual sourcing); bộ R2 đang nhập (= R1, ROI 22,39%); mở khóa máy trộn + dây chuyền; CI promotion / shelf life thấp từ bảng R2; cảnh báo đổi máy, forecast; tab "Round 2 mới" | `scripts/build-data-official-r2.ts`, `src/model/officialR2.ts`, `src/ui/Round2Tab.tsx`, ASSUMPTIONS 46 |
| Phản biện Antigravity R2 (12/12) | Bảng CI R2 đủ dòng; trần phạt cả nhánh dự phòng; dual sourcing (vận chuyển, giờ kho NL, forecast); hết NaN/Infinity (fuzz); khoảng nhập = game; tái tạo tool production interval; rules chặt | `notes/phan_bien_antigravity_r2.md`, `tests/fuzz-invariants.test.ts`, `production-tool`, `r2-pur-ci`, `limits-game`, `review-antigravity-r2`, ASSUMPTIONS 50 |
| Tối ưu + CHỐT R2 (13/12) | Vòng 1a (3 phương án) → phản biện chéo Antigravity / Codex (`review/claude/r2_phan_bien.md`) → bộ CHỐT ROI web 31,24% / ROBUST 29,74% [model] + DỰ PHÒNG; bảng điền game, checklist, kỳ vọng, 12 KPI | `notes/round2_official_phuong_an.md`, `notes/round2_official_patch.json`, `scripts/*-r2.ts` |
| Hiệu chỉnh R2 (01/12) | Đọc R2 + bảng Analysis −2…2; backtest R2 (9,03% vs 9,17%); Interest = 7,5% × Payment terms; phải trả theo ngày làm việc (được âm); mũ phạt 1,25; hạ reliability → thực tế giảm 2×; reliability → availability (k 2,5, chặn chu kỳ giao); thiếu NL → SL × 0,65; thiếu khách mũ 1,4; công cụ lập phương án gốc R2 + lịch sử NCC | `scripts/build-data-r2.ts`, `src/model/round2.ts`, `supplierHistory.ts`, `tests/backtest-r2.test.ts`, `ROUND2_BACKTEST.md` |

Test: xem số mới nhất ở nhật ký phiên (12/12: 705 test + 110 test rules trên emulator). Bản cũ: 394 test (`npm test`) + 59 test rules trên emulator (`scripts/test-rules.mjs`), trong đó quan trọng nhất:
- `tests/sheet-fidelity.test.ts` — đọc thẳng file Excel so **từng ô**; baseline hiển thị = đúng sheet (ROI = ô tab 2).
- `tests/calibration.test.ts` — độ chính xác mô hình thô so với R0 (mục 7 CLAUDE.md).
- `tests/kpi.test.ts`, `tests/supplychain.test.ts`, `tests/directions.test.ts`, `tests/sync.test.ts`.
- `tests/sales.test.ts` — M3 Sales: **bắt buộc** giảm safety stock TP 3 → 1 làm ROI (và Operating profit) xấu đi; frozen period không đổi số.
- `tests/purchasing.test.ts` — M3 Purchasing: hướng tác động, ô số game, cảnh báo, đồng bộ.
- `tests/finance-m4.test.ts` — M4: mọi dòng P&L có nguồn; dòng giữ R0 không đổi; đẳng thức P&L/ROI ở 6 kịch bản; Distribution costs.
- `tests/sales-terms.test.ts` — M3 Sales 4 mục cuối: mỗi ô 1+ test đúng hướng, baseline = sheet, giới hạn = khoảng sheet = rules.
- `tests/sales-contract.test.ts` — M3 Sales mục 1: lựa chọn đọc từ sheet, hướng trade unit → giờ kho TP, deadline chưa mô hình, CI game → contracted, đồng bộ & rules.
- `tests/fixes-review.test.ts` — các chỗ sửa sau phiên tự kiểm tra (câu ROI khi lỗ, cảnh báo lot size, mẻ tối thiểu máy trộn, số game in, định dạng ±0).

## 2. Việc tiếp theo (CHỜ người dùng ra lệnh — không tự làm)

**23/12 — Việc tiếp theo:** CEO chọn hướng trong `notes/R3_do_phuong_an.md`; hỏi game phí lưu kho tính 130 hay 182 ngày; rồi viết phiếu nhập và bảng kỳ vọng.

**22/12 (3) — (đã gật) báo cáo file R3** (`notes/R3_official_doc_file.md` mục 7).

**19/12 (2) — Đã bật 5 sửa (CEO giao chọn).**
- Có file R3 → làm theo `notes/R3_bai_hoc_tu_R2.md` mục 7.
- Sửa model còn mở (cần lệnh): SL SKU PET vòng chính thức; đỉnh tồn TP theo ngày → overflow / thời vụ xuất; scrap, vốn tồn model cao.

**19/12 — Kiểm ChatGPT R2 + lỗi gộp SL khách (đã giải quyết ở 19/12 (2)).**
- Công tắc mới `customerSlLineWeights` (đang = 0): gộp SL SKU → SL khách theo dòng đơn, cộng thẳng (ASSUMPTIONS 61).
- CEO chọn: (a) bật (ROI official R1 lệch 1,6 điểm do lỗi bù nhau lộ ra; cập nhật 10 test liệt kê ở ASSUMPTIONS 61) hoặc (b) giữ tắt, khi quyết SL hứa SAVE / Super thì xem số "bật".
- Nếu bật cùng 5 công tắc 18/12: `deadlineOfficialRule` không còn tác dụng (0,0028 là phần bù).
- Sửa tiếp theo (cần lệnh): SL SKU PET vòng chính thức (model thấp 1–3 điểm ở R1 + R2); đỉnh tồn TP theo ngày → overflow (model thấp 4–6 lần).

**18/12 (tối) — Hiệu chỉnh theo R2 xong, CHỜ CEO duyệt 5 công tắc.**
- Các công tắc: `otherContractedRule`, `energyLitersRule`, `rmInspectionCostLine`, `deadlineOfficialRule`, `promoMidpointRuleOfficial` (đang = 0).
- CEO duyệt bật → đặt value 1 và cập nhật đúng các test ở bảng ASSUMPTIONS 56. Chỉ các test đó; không nới ngưỡng nào khác.
- Sau đó: kế hoạch R3 khi có file R3 (prompt K1–K4 trong `notes/prompts_trich_xuat_official_R2_KQ.md`).
- Kiểm kết quả ChatGPT (nếu CEO dán) theo bảng: ý | đúng / sai / chưa kiểm được | bằng chứng | có sửa model không.

**13/12 (11) — 2 phương án dây chuyền.** Viết `notes/round2_hai_phuong_an_day_chuyen.md`: quyết định đầy đủ A (Swiss Fill 2) và B (TopSpeed 1, patch #2), vì sao B +1,33 (bớt 4 operator €80.000, chắc theo game), rủi ro B (Narrow hỏng ×2 → ROBUST −0,82, ×3 → −4,34; hòa vốn ~×1,6–1,7). Web: A 30,98%, B 32,31%. Model không đổi.

**13/12 (10) — Kiểm phản biện ChatGPT.** Số ChatGPT trích từ file đều đúng. Chạy 30 bộ (T01–T12 + 17 ô lẻ) × 6 cú sốc ghép bằng `scripts/gpt-check-r2.ts`. Chỉ lấy Squeeze 83 → 85 (bảo hiểm khi lần hạ cam kết thứ 2 giao kém hơn lần 1; gần như không mất nếu giống lần 1). Không lấy: Vitamin C 88/90, nâng cả 4 NCC, Mango 1L / C-power PET interval khác, kho TP 1500/1550, 4 FTE TP, PM A lot, SAVE 95, forecast +10%. CHỐT ROI web 31,20 → **30,98%**. ASSUMPTIONS 55. Model và test không đổi.

**13/12 (9) — Sửa model theo bằng chứng (CEO: "thật sự hợp lý mới sửa").** Kiểm 6 chỗ model lệch game R1 trên cả 5 round thật. SỬA: Water theo số lô sản xuất (không hệ số tự chọn), Energy theo giờ run (0,45%/giờ, khớp trial R2 + official R1 ±1%). GIỮ: tràn kho TP (lệch ngược chiều giữa round), scrap / obsolete (sửa sẽ phá trial R2), tồn NL (chưa rõ luật). Bộ CHỐT không đổi ô: ROI web 31,24 → **31,20%**, hiệu chỉnh R1 31,48%. ASSUMPTIONS 54; 3 test giả định cũ "Energy/Water giữ R0" đổi theo, thêm `tests/water-energy.test.ts`.

**13/12 (8) — CHỐT R2 XONG (vòng 2 phản biện chéo + vòng 3 chốt).** Đọc `notes/round2_official_phuong_an.md` (bảng điền game 4 phòng theo thứ tự màn hình, checklist, kỳ vọng, 12 KPI). [model]: **CHỐT ROI web 31,24%** (thận trọng 29,18%, ROBUST 29,74%, hiệu chỉnh theo game R1 31,57%); DỰ PHÒNG 30,90%; bộ đang nhập 22,39%. Đã kiểm trên web. Việc đội: nhập theo checklist (Purchasing → Sales → SC → Ops); Calculate phải ra đúng CI bảng (đã đo sẵn trong game R2) rồi mới Deal; Select Swiss Fill 2 → 4 ca, SMED, speed → gán 6 SKU → Discard Swiss Fill 1 → tool kỳ vọng 95,8 giờ/tuần. **Chờ CEO quyết** có sửa 6 chỗ model lệch game R1 không (tràn kho TP, Water, Energy, scrap, obsolete, tồn NL — mục 9 file phương án, ASSUMPTIONS 53).

**13/12 (7) — VÒNG 1a TỐI ƯU R2 (Claude Code, Prompt A) XONG** (`review/claude/r2_phuong_an.md` + `r2_phuong_an.json`, ASSUMPTIONS 52). [model]: **TẤN CÔNG (khuyên dùng)** ROBUST 30,96% / ROI chính 32,59% / σ nhu cầu ×1,25 còn 27,15%; CÂN BẰNG 30,29% / 32,18% / 26,69%; AN TOÀN 26,64% / 28,03% / 23,77%; gốc R2 21,05% / 22,39%. Đã chấm 2.000.994 kịch bản. Tiếp (chờ lệnh): Prompt B (Antigravity, độc lập) → C (phản biện chéo) → D (chốt `notes/round2_official_phuong_an.md`). Trước khi nhập game: đo CI bằng Negotiate + xem tool Production interval (mục 6 file kết quả). **Chờ CEO quyết** có sửa 3 chỗ model yếu có bằng chứng game R1 không (overflow kho TP, Energy, obsolete — mục 7 file kết quả, có ước ảnh hưởng ROI).

**12/12 (5) — TỐI ƯU R2:** chạy 4 vòng trong `notes/prompts_toi_uu_R2.md` (Claude Code phiên mới + Antigravity song song → phản biện chéo → chốt `notes/round2_official_phuong_an.md`). Trọng tài: `OFFICIAL_R2=1 npx tsx scripts/eval.ts`. Model sửa còn chờ (OFFICIAL_R1_ANALYSIS 9.6, P1–P3): cỡ đơn Orange Tank, overflow kho TP, Water/Energy, quality → rejection, mũ obsolete.

**12/12 (2) — ĐÃ ĐỦ CÁC QUYẾT ĐỊNH MỚI R2** (ASSUMPTIONS 49): nhiều dây chuyền / máy trộn + gán SKU (tab Ops), category management (tab Sales), dual sourcing (tab Purchasing). Người dùng phải **Publish `firestore.rules`** (ops `extraLines/extraMixers/skuLine/skuMixer`, sales `catMgmtOff`, purchasing `secondary`). Tiếp theo (chờ lệnh): lập phương án R2 bằng model.

**11/12 khuya — ĐÃ THÊM Ô FORECAST** (ASSUMPTIONS 47). Người dùng phải **Publish `firestore.rules`** (sales thêm `forecastPct`). Còn: nhiều dây chuyền / máy trộn, cat.mgmt, dual sourcing.

**11/12 — FILE ROUND 2 CHÍNH THỨC ĐÃ ĐỌC** (`notes/R2_official_doc_file.md`, ASSUMPTIONS 46). Chờ người dùng chọn làm tiếp: (a) ô Forecasting trên web; (b) nhiều dây chuyền / máy trộn + gán SKU; (c) category management; (d) dual sourcing. Mỗi ô mới phải sửa `firestore.rules` → người dùng Publish. Sau đó lập phương án R2 (SL hứa, shelf life, dây chuyền, promotion) bằng `OFFICIAL=1 npx tsx scripts/eval.ts`.

**10/12 — ĐÃ HIỆU CHỈNH THEO KẾT QUẢ OFFICIAL R1** (`OFFICIAL_R1_ANALYSIS.md`): backtest ROI 22,38% (số NCC thật) / 22,16% (đoán NCC) vs game 22,53% (trước 18,44%). 11/12: `reliabilityRaiseFactor` 0 → 1 (ASSUMPTIONS 43); giữ ngưỡng trial (không ưu tiên official). 11/12 (5): sửa 2 mục P0 Antigravity — giá vốn TP trong tồn, SL khách theo order deadline (ASSUMPTIONS 45); backtest ROI 22,39%. Chờ người dùng: (1) upload màn hình R2 + Production interval tool (K1–K4) để lập phương án R2.

**ROUND 1 CHÍNH THỨC ĐÃ NỘP, CÓ KẾT QUẢ (ROI 22,5% [game]).** Việc tiếp theo: đội chạy 5 prompt `notes/prompts_trich_xuat_official_R1_KQ.md`, upload `TFC Official R1 KQ.xlsx` + `TFC Official R2.xlsx`; Claude Code làm mục "Sau khi có file" (backtest official R1, hiệu chỉnh, phương án R2). Phương án R1 đã nộp: `notes/round1_official_patch.json`, `notes/round1_official_phuong_an.md`.

**VÒNG CHÍNH THỨC (02/12):** dữ liệu R0 + bảng CI R1 đã đọc (`scripts/build-data-official.ts` → `src/data/official/round0.json`), model chạy baseline đúng sheet (ROI −24,14%), `tests/official-fidelity.test.ts` 20 test. ASSUMPTIONS mục 30. **Chờ người dùng:**
1. ~~Đổi web sang dữ liệu chính thức~~ — XONG 02/12 (ASSUMPTIONS mục 31). **Người dùng cần Publish lại `firestore.rules`** (khách Super / Convi / SAVE).
2. Máy trộn khóa Fruitmix MQ (người dùng báo). Còn: các ô khác có bị khóa không, hạn nộp → lập phương án R1 bằng `OFFICIAL=1 npx tsx scripts/eval.ts`.
3. Chọn bộ KPI 4 phòng (xem đề xuất trong báo cáo phiên 02/12).


**Lộ trình M0–M4 đã xong; M5 người dùng bỏ.** Đã nộp Round 1 (game: ROI 5,04%, model dự báo 4,29%) — chi tiết `ROUND1_ANALYSIS.md`.

1. ~~Chờ người dùng upload sheet Round 1~~ — XONG 27/11 (xem nhật ký). Còn: lập phương án R2 bằng model đã hiệu chỉnh.
   (cũ) **Chờ người dùng upload sheet Round 1** (`TFC Round 1.xlsx`, trích bằng `notes/prompts_trich_xuat_R1.md`, các tab `R1_*`). Khi có: đọc tab R1_* trong `build-data.ts` (theo tiêu đề), thêm `tests/backtest-r1.test.ts`, rồi sửa model theo `ROUND1_ANALYSIS.md` mục 5 (A: tồn thực tế theo plan adherence là ưu tiên 1). Hỏi người dùng trước khi bắt đầu.
2. **Round 2:** game có mục **KPI** mới — chưa biết nội dung, chờ ảnh chụp. Lập phương án R2 từ `ROUND1_ANALYSIS.md` mục 6.
3. Ý tưởng chờ quyết định: mục 7.

## 3. Đang chờ dữ liệu từ người dùng

- **Bản sheet có tiêu đề song ngữ** (bạn Thư sửa trên Google Sheet) — CHƯA upload vào repo. Khi upload: `npm run data`; nếu script báo không nhận ra cột → sửa regex trong `build-data.ts` (nhận cả tên cũ và mới), KHÔNG đoán cột.
- **Dashboard KPI có 2 loại "thiếu" — đừng nhầm:**
  - Nhãn **"chưa mô hình"** (số đứng yên = R0): Sales obsolete. (SL outbound, điểm phòng Sales đã nối ở M3 Sales — ước lượng.) (Purchasing đã nối ở M3 Purchasing: rejection/reliability "ước lượng", raw material costs "mô hình".) (trong `src/model/kpi.ts` đổi `scenarioBasis` + công thức kịch bản). Rejection/reliability NCC mới chỉ có số cam kết → "ước lượng" trừ khi đội nhập số game.
  - **"R-2: thiếu"** (dấu ? đỏ): số lịch sử game KHÔNG có trong sheet → M3/M4 KHÔNG tạo ra được, **cấm tự điền**; chỉ người dùng bổ sung vào sheet (số có trong game: tab dashboard từng phòng, rê chuột điểm Round -2).
- **Số dashboard còn thiếu trong sheet** (app đang ghi "thiếu"): R-2 của Purchasing (rejection, raw material costs, delivery reliability), Sales (gross margin tổng, obsolete, SL outbound order lines); nhận xét game của Purchasing/Operations/Sales. Gợi ý người dùng thêm bảng "DASHBOARD" mỗi tab như tab 7 dòng 48–53.
- ~~Lỗi tab 1 ô "Availability Vitamin C" = 0~~ — đã sửa trong bản upload 25/11 (C29 = 0,843).
- Tab 6 B69 (khối lựa chọn, ghi chú "Kiểm chứng") viết "F&G và LAND 2,9–3,7% nằm trong 3,0–4,0%": 2,9% thực ra hơi dưới 3,0% — app chỉ hiện nguyên văn, không dùng ô này.

## 4. Quyết định đã chốt (không tự đổi)

- Chỉ đọc dữ liệu từ `data/TFC_Round0.xlsx` (bản upload GitHub). Người dùng upload bản mới lên `main` ở thư mục gốc với tên "TFC Round Trial.xlsx" → copy đè vào `data/TFC_Round0.xlsx`, `git rm` file ở thư mục gốc, rồi `npm run verify`. Code KHÔNG đọc file ở thư mục gốc.
- Tab luật trong file tên `Luật for ops and others phòng b` (= `8_Luật game`).
- Firebase: project `tfc-group`, Firestore + Anonymous Auth, gói Spark. **Mã đội KHÔNG bao giờ ghi vào code/repo/commit/log.** Rules ở `firestore.rules`; đổi rules → nhắc người dùng Publish lại trong Console (Firestore → Rules) và chạy `scripts/test-rules.mjs` trên emulator.
- Giới hạn ô nhập (`src/sync/limits.ts`) phải khớp `firestore.rules` (có test).
- **Neo số**: mọi số mang tên cột/KPI của game phải = đúng sheet khi chưa đổi quyết định. Số mô hình thô chỉ hiện ở bảng "Độ chính xác của mô hình".
- Chưa mô hình → giữ số R0 và gắn nhãn "chưa mô hình"; giả định → badge "ước lượng" + ghi `ASSUMPTIONS.md`.
- Deploy: GitHub Pages phục vụ `docs/index.html` (`npm run build` tự chép từ `dist/`). `dist/index.html` được commit có chủ đích.
- Làm việc trên nhánh riêng, mở PR nháp; không push thẳng `main` khi chưa được phép.

## 5. Việc người dùng phải làm tay (Claude không làm được)

- ~~11/12: ô Forecast đổi `firestore.rules` (sales thêm `forecastPct`) → Publish lại rules.~~ — người dùng ĐÃ Publish 12/12 (PR #55 đã merge).
- **M3 Sales 4 mục cuối đổi `firestore.rules` (validCust thêm 6 trường) → Publish lại rules** (bản mục 1 đã Publish 25/11 lúc 22:16 — đã đối chiếu khớp repo). Chưa Publish bản mới thì ghi SL hứa / shelf life / payment term / promotion lên bản chung bị chặn.
- Hệ số CI Sales (`COEFFS.salesCiPerStepTradeUnit`, `salesCiPerStepOrderDeadline`) **người dùng chốt giữ = 0**; web ghi rõ "Chưa tính phần giá tăng (CI)…" cạnh ô. Có CI game thì nhập ô "CI game hiển thị".
- **M3 Purchasing đổi `firestore.rules` → Publish lại rules** trong Firebase Console (Firestore → Rules). Chưa Publish thì ghi phần Purchasing có `terms` sẽ bị chặn (báo lỗi rõ trên app).

- Upload file .xlsx mới khi sửa Google Sheet.
- Publish `firestore.rules` trong Firebase Console khi rules đổi.
- Merge PR và (nếu đổi nhánh) chỉnh Settings → Pages.
- Giữ và gửi mã đội cho đồng đội qua kênh riêng.

## 6. Nhật ký phiên (thêm dòng mới ở trên cùng)

- 22/12/2026 — Sửa 4 lỗi model còn lại (ASSUMPTIONS 63), viết `scripts/doi-chung-r2.ts` (đổi riêng từng quyết định R2), báo cáo slide `notes/bao_cao_R2.html` và file `notes/gemini_R2_tu_A_den_Z.md`. Tiếp theo: chờ CEO chuyển phản biện của Gemini và file R3.

- 19/12/2026 (2) — **CEO: "m thấy như nào hợp lí nhất thì làm" → bật 5 sửa + viết bài học R2 → R3.**
  - Bật Other, Energy lít, RM inspection, promotion sheet, SL theo dòng đơn; deadline official tắt. ROI official R1 / R2 model 20,77 / 28,02 (game 22,53 / 29,38). Bộ R2 đang nhập 20,77%.
  - 17 test đổi theo (ASSUMPTIONS 62): ngưỡng cũ giữ nguyên cho cách cũ (công tắc = 0), thêm test ghi giá phải trả cho mặc định mới. 779 test.
  - `notes/R3_bai_hoc_tu_R2.md`: SL hứa (hòa vốn 95,67%, phạt ≈ 4× thưởng), Heavy (+6,7% nhu cầu, CV tăng), NCC (hạ cam kết 18 điểm → đúng hẹn −31), kho TP theo ngày đỉnh (1.425–1.475 chỗ gần tối ưu), PET tự thổi (thiếu dữ liệu), bảng đọc lệch model.
- 19/12/2026 — **Kiểm báo cáo ChatGPT R2 + sửa gộp SL khách (sau công tắc).**
  - 16 ý ChatGPT kiểm từng ý (OFFICIAL_R2_ANALYSIS mục 12): 13 đúng số (3 trùng công tắc 18/12; PET tự thổi đúng số học nhưng chưa kiểm được lợi ròng vì thiếu phí module), Other có luật tốt hơn, 1 chưa tái lập, 1 là hậu kiểm. Tái lập khớp: SAVE 97,37% khi đưa SL SKU thật; Pack + PET rejection → ROI 31,77%; tràn kho TP theo ngày €20.562; giờ kho TP đỉnh 91,78 ngày 104.
  - Lỗi chính: SL order lines khách gộp theo đơn vị bán thay vì dòng đơn → mũ 1,7 (11/12) và deadline official 0,0028 (18/12) là phần bù. Cách đúng: RMSE 1,22 → 0,27 điểm trên 12 khách × round (official 0,14, không dò tham số).
  - Công tắc `customerSlLineWeights` TẮT: bật làm ROI official R1 lệch 0,13 → 1,58 (lộ lỗi SL SKU PET official), trial R2 0,11 → 0,41; R2 2,42 → 0,68; Σ lệch thưởng/phạt €162k → €97k.
  - Test mới `tests/customer-sl-lines.test.ts` (10). `scripts/backtest-all.ts` nhận `BACKTEST_ON=customerSlLineWeights` / `all19`.
- 18/12/2026 (3) — **Hiệu chỉnh theo official R2 (prompt C, Bước 3 + 5).**
  - 5 sửa có bằng chứng, mỗi sửa một công tắc `COEFFS` (mặc định tắt; bảng test bị chặn ở ASSUMPTIONS 56):
    - Other 3% contracted (6 round);
    - Energy €0,030 / lít (6 round, 3 dây chuyền);
    - dòng Raw materials inspection (R1 + R2 ±€2);
    - deadline official 0,0028 (cùng SKU 3 round; fit R1, kiểm R2);
    - promotion theo luật sheet (9/9 cặp R2).
  - Vì sao tắt: official R1 khớp nhờ lỗi bù nhau → bật làm ROI R1 lệch 0,13 → 0,97 điểm, phá ngưỡng cũ ±0,5. R2 lệch 2,42 → 1,49 điểm.
  - Thử, không giữ: mũ obsolete official 0,75; overtime 2; deadline chung 0,002; CV Heavy ×1,27 (chỉ phép thử) — ASSUMPTIONS 60.
  - Công cụ mới: `scripts/backtest-all.ts` (6 round × từng dòng, `--json`, `--diff`, `BACKTEST_ON`).
  - Test mới: `tests/rules-r2-official.test.ts` (10), `tests/calibration-switches-r1.test.ts` (3).
  - Docs: ASSUMPTIONS 56–60; `OFFICIAL_R2_ANALYSIS.md` mục 10 (kết quả, độ vênh, lệch còn lại, chỗ cần sửa) và mục 11 (tiềm năng R3, chưa phải kế hoạch).
  - Bước 4 bỏ qua: chưa có file R3. Model mặc định không đổi.
- 18/12/2026 (2) — **Kết quả official R2 (prompt C, Bước 0–2).** File kết quả → `data/official/TFC_Official_R2_KQ.xlsx`; `scripts/build-data-official-r2-kq.ts` → `src/data/official/round2_results.json`; `tests/official-r2kq-data.test.ts` (22 test: mọi dòng Finance, khách, SKU, NCC, dây chuyền, kho, KPI, xếp hạng, decision log = B+). Backtest `scripts/backtest-official-r2.ts`. Game 29,38% vs model 32,25% (NCC thật 31,80%). Phân tích + nguyên nhân từng dòng: `OFFICIAL_R2_ANALYSIS.md`. Tìm ra 3 luật game khớp nhiều round: Other = €67.750 + 3% contracted, Energy = €0,030/lít, Raw materials inspection = 2 giờ × €42 × order lines. Model chưa đổi. Test 721 → 743.
- 13/12/2026 (9) — **Sửa model Water / Energy theo bằng chứng 5 round thật** (CEO cho sửa nếu thật sự hợp lý). Water ÷ số lô ≈ €343–349 ở trial R0–R2, official R0–R1 → Water theo số lô; Energy theo giờ run (COEFFS 0,0045). Tràn kho TP, scrap, obsolete, tồn NL giữ nguyên (lý do ASSUMPTIONS 54). Tối ưu lại 3 seed: CHỐT giữ nguyên. Test 708 → 721.
- 13/12/2026 (8) — **Phản biện chéo R2 (Prompt C) + CHỐT (Prompt D).** Antigravity (`review/antigravity-r2` 7b02fe4) và Codex (`review/Codex-r2` 66f9396) chỉ có phương án vòng 1 → chấm lại cả 7 bộ bằng trọng tài chung: khớp số họ báo đến 0,01 điểm. Script mới (không đụng model / dữ liệu / test): `cross-r2.ts`, `swap-r2.ts`, `chot-r2.ts`; `optimize-r2.ts` thêm khóa kiểm NL, interval ≤ 15, thuê ngoài ≤ 0,34, ROI hiệu chỉnh R1.
  - Bộ GHÉP = CHỐT: mọi ô của bên kia làm CHỐT tốt hơn rõ đều là đòn bẩy bị loại (TopSpeed 1, đổi deadline, tắt kiểm NL, interval > 15). Sửa bộ của tôi: shelf life 72% + Orange PET 6 ngày (tốt hơn ở cả 2 giả định obsolete); SS làm tròn 1 chữ số thập phân.
  - CHỐT [model]: ROI web 31,24% (Playwright: web hiện đúng 31,24% / thận trọng 29,18%, không lỗi console), ROBUST 29,74%, hiệu chỉnh R1 31,57%. DỰ PHÒNG (giữ cam kết NCC R1) 30,90%. CI 4 mức hạ cam kết đã đo sẵn trong game R2 (khớp model). Hạ cam kết lần 2 còn lợi tới ×2,8 (KPI Delivery reliability ≈ 71%).
  - Model lệch game R1 có bằng chứng: chỉ liệt kê + ước ảnh hưởng (ASSUMPTIONS 53), chờ CEO. Sửa báo cáo vòng 1: dây chuyền đang nhập là **Swiss Fill 1** (không phải Swiss Fill 2).
- 13/12/2026 (7) — **Tối ưu R2 vòng 1a (Prompt A, Claude Code).** Script mới (không đụng model / dữ liệu / test): `scripts/optimize-r2.ts` (tìm kiếm cục bộ lặp + luật chống lợi ảo + mục tiêu ROBUST / TB 3 tình huống), `sensitivity-r2.ts` (độ nhạy), `interact-r2.ts` (tương tác cặp ô), `variants-r2.ts` (biến thể "không dựa"), `plans-r2.ts` (phép thử rủi ro). Đã chấm 2.000.994 kịch bản (loại 561.485 vì luật chống lợi ảo / cảnh báo đỏ, 288.036 vì đòn bẩy ngoài hồ sơ; hợp lệ 1.151.473).
  - Phép thử σ nhu cầu sửa trong script (giữ mốc R0 cố định, `sigmaSc`; khớp model 2e-16 khi σ ×1). Bộ tối đa ROBUST 31,29% rơi 23,53% khi σ ×1,25 → 3 phương án tối ưu TB ROBUST 3 tình huống (bình thường / σ ×1,25 / promotion biên thấp).
  - Kết quả [model]: AN TOÀN ROBUST 26,64%, CÂN BẰNG 30,29%, TẤN CÔNG 30,96% (ROI chính 32,59%; TopSpeed 4 ca, promotion Convi + SAVE Heavy, hứa SL 96/96/97). Trọng tài `OFFICIAL_R2=1 npx tsx scripts/eval.ts review/claude/r2_phuong_an.json` chạy lại đúng số. Web (Playwright): ROI web = model cả 6 bộ, không cảnh báo đỏ, không lỗi console.
  - Chỗ model yếu có bằng chứng game: chỉ ghi + ước ảnh hưởng (mục 7 file kết quả), không sửa. 708/708 test xanh. ASSUMPTIONS 52.
- 12/12/2026 (6) — **Kiểm phản biện Codex R2** (3 file 01/02/03; ASSUMPTIONS 51). Sửa: 3 KPI NaN khi bỏ hết cat. mgmt; cảnh báo ĐỎ máy trộn quá tải; drum/pallet official = 1 (luật Inbox); eval: nhãn gốc R2, dòng "Rủi ro SL" khi hứa > SL model, khách bỏ hết SKU hiện "không bán"; luật chống lợi ảo thêm 5 mục. Không sửa (ghi rủi ro): Water/Energy giữ R0 (R1: Water +15,5k nhưng Energy −18,7k), intake Tank, SL hứa < 80%. Gốc R2 vẫn 22,39% [model].
- 12/12/2026 (5) — Người dùng đã Publish rules + merge PR #60. Chuẩn bị tối ưu R2: `scripts/eval.ts` thêm `OFFICIAL_R2=1` (gốc = bộ R2 đang nhập, 22,39%) làm trọng tài chung; viết `notes/prompts_toi_uu_R2.md` (Prompt A Claude Code, B Antigravity, C phản biện chéo, D chốt). Thử nhanh bài học R1 (SL 96%, shelf life 72%, SS TP thấp): 26,0–26,8% [model]. Model không đổi.
- 12/12/2026 (4) — **Kiểm phản biện Antigravity R2** (18 lỗi + 3 nghi ngờ + fuzz 500 bộ; người dùng giao "check, rút kinh nghiệm và sửa"). Kết luận: 16 đúng, 2 một phần, 0 sai (`notes/phan_bien_antigravity_r2.md`, ASSUMPTIONS 50).
  - Số: bảng CI R2 đủ dòng (Tight 100% 22,35 → 15,38; Super SL 80% 21,81 → 8,38); trần phạt 0,30 áp cả nhánh dự phòng + CI ≥ 0 (kịch bản cực đoan bớt sụp: 1 ca −91,6 → −19,6%); dual sourcing không tính trùng vận chuyển, đơn phụ vào giờ kho NL; không còn NaN/Infinity (277 bộ lỗi chạy lại: 0).
  - Changeover: tái tạo tool game 158/158 dòng (tab Round 2), model **không đổi** (5 round thật khớp model hơn tool trên trial; chính thức chưa phân biệt được).
  - Khoảng nhập theo game (pallet ≤ 10.000, FTE 0–50 nguyên, intake 1–20, payment NCC 1–8). Cảnh báo ô CI game Purchasing lệch bảng sau khi đổi điều khoản.
  - Rules mới (kiểu phần tử, NCC phụ ≠ chính, 36 ô cat. mgmt): emulator 110 đạt → **người dùng Publish rules**. Bộ R2 đang nhập vẫn 22,39%.
- 12/12/2026 (3) — Người dùng đã Publish rules + merge PR #57. Rà lại toàn bộ mục mới của file R2: mọi quyết định có trong game đã có trên web. Sửa nhãn còn sót ("chạy 2–3 máy CHƯA mô hình" ở tab Giả định và tab Round 2); thêm 2 dòng giả định cat.mgmt, dual sourcing. Model không đổi số.
- 12/12/2026 (2) — **Hoàn thiện bộ quyết định R2** (ASSUMPTIONS 49). Người dùng giao "làm phần còn lại, nhất quán, link với nhau".
  - Ops: tối đa 3 dây chuyền / 3 máy trộn, gán từng SKU; ca / SMED / speed theo dây chuyền; PM theo dây chuyền. Kiểm tool game chia 1L / PET: run 0,98–1,08, size changeover 0. Ví dụ model: SF2 một mình 3 ca 24,71%; chia 1L / PET 2 + 2 ca 20,59%.
  - Sales: category management 15 ô; bỏ hẳn SKU khớp tool (Δ run). Ví dụ: bỏ Super × Mango 1L 21,92%; bỏ hẳn Mango 1L 20,98%.
  - Purchasing: dual sourcing Orange / Mango / Vitamin C, phí €40.000/năm [game] = dòng Indirect mới; availability, số đơn phụ = ước lượng (`COEFFS.dualSourcingCoverage`). Bộ đang nhập + Caro (Vitamin C): 22,39% → 21,84% (không đáng).
  - Cảnh báo mới `r2-multi`, `r2-catmgmt`, `r2-dual`; truy vết nguyên nhân; tab "Round 2 mới" đổi trạng thái → "có trong model".
  - Đồng bộ: limits + rules (bản cũ vẫn hợp lệ); rules emulator 94 đạt. Test mới: `multi-machine` (11), `catmgmt` (11), `dual-sourcing` (10). `forecast.test.ts` sửa kỳ vọng danh sách trường sales (thêm `catMgmtOff`, đúng rules mới).
- 12/12/2026 (1) — **Niêm yết R2 Laranja Grande / Dose + giới hạn ô SC theo game** (ASSUMPTIONS 48).
  - Chọn lại Laranja Grande / Dose → điều kiện + CI = niêm yết R2 (0,982 / 1,1902, Poor, Tank; khớp bảng CI R1). Model: 19,81% / 20,99% (bộ đang nhập 22,39%).
  - Ô SC: interval 1–25 số nguyên, SS 0–8, lot 0–26, frozen 1–6 số nguyên (đúng chú thích game).
  - `firestore.rules` frozen 1–6 → **người dùng Publish rules lại**. Rules emulator 80 đạt. Test mới `r2-sc-limits-listing` (11).
- 11/12/2026 (9) — **Thêm ô Forecast (Round 2)** (người dùng chọn). Ô ở tab Sales (6 SKU, bước 5%), bảng ở tab "Round 2 mới".
  - Model `src/model/forecast.ts` [ước lượng]: SS TP hiệu dụng = SS × r − (1 − r) × (interval + frozen); SS / lot NL × r_NL; sản lượng theo nhu cầu thật. Trial không đổi.
  - Bộ R2: forecast +5% cả 6 SKU 21,47%, +10% 20,05%; Heavy để 0% 25,13% vs chỉnh +5% 24,42% (vì SS đang dư). Cảnh báo `r2-forecast` gợi ý % từng SKU.
  - `firestore.rules` thêm `forecastPct` → **người dùng Publish rules**. Rules emulator 78/78. Test 623/623 (+21 forecast). ASSUMPTIONS 47.
- 11/12/2026 (8) — **Đọc file Round 2 chính thức + cập nhật web** (người dùng là CEO, Team 102).
  - Dữ liệu: `data/official/TFC_Official_R2.xlsx` → `src/data/official/round2.json` (đọc theo tiêu đề, không đọc tab inbox). Bộ R2 đang nhập = bộ đã nộp R1 (test từng ô), ROI model 22,39%.
  - Web: tab "Round 2 mới" (quyết định mới, trạng thái trong model, tác động chéo; tool game vs model; forecasting; CI promotion; cat.mgmt; dual sourcing); nút "Nạp R2 đang nhập"; mở khóa máy trộn + dây chuyền (0 € đổi máy); promotion đổi được, CI từ bảng Negotiate R2 (trùng bảng R1 ≤ 0,0003).
  - Model vs tool: chạy cao hơn ~4%, cùng thứ tự máy. Swiss Fill 2 4 ca 22,89% / 3 ca 24,71% (model); promotion Heavy 24,31% (ước lượng, phải tăng forecast).
  - Chưa mô hình: forecasting (chỉ cảnh báo), nhiều dây chuyền, cat.mgmt, dual sourcing. Test 601/601 (thêm 19, sửa 2 kỳ vọng mở khóa có bằng chứng).
- 11/12/2026 (7) — **Giải thích dài toàn bộ quyết định R1** cho người dùng: `notes/GIAI_THICH_QUYET_DINH_R1.md` (5 bệnh R0, chuỗi domino SL, từng quyết định 4 phòng: vì sao / nguồn / ảnh hưởng chéo / kết quả thật, bản đồ ảnh hưởng chéo, cách ra quyết định, đúng / sai, từ điển). Số game chép từ JSON; số model ghi rõ "lúc nộp".
- 11/12/2026 (6) — **Bàn giao sang chat mới cho Round 2**: `notes/R2_official_khoi_dong.md` (kết quả R1, vì sao đội top 28,4%, model hiện tại + lệch đã biết, option R2 cần kiểm, thứ tự việc khi upload file R2) + 2 prompt mở chat (đọc hiểu → gửi file R2) `notes/prompt_chat_moi_R2.md`. HANDOFF trỏ tới file này.
- 11/12/2026 (5) — **Sửa 2 mục P0 của Antigravity** (người dùng: "làm gì tối ưu và tốt nhất thì sửa"). Kiểm trên cả 3 round.
  - (A) Giá vốn TP trong tồn: thêm chi phí sản xuất/đv và hàng hủy (trước chỉ giá vật tư). Stock: official +10,8 → +5,6%, trial R1 +2,0 → −0,3%, R2 +4,8 → +0,5%.
  - (B) SL khách theo order deadline: `deadlineShortagePerHour` 0,0015 mới; `customerShortageExp` 1,4 → 1,7. RMSE SL khách 0,95 → 0,70 điểm, doanh thu khách €16,3k → €12,3k. SAVE model 98,1 → 97,7% (game 96,4%).
  - Backtest ROI official 22,39% (game 22,53%). P1 Antigravity 28,24% / trượt 26,91%. Test siết ngưỡng Stock, thêm test giá vốn TP/đv. 582/582. ASSUMPTIONS 45.

- 11/12/2026 (4) — **Kiểm báo cáo Antigravity mổ xẻ R1** (nhánh `review/antigravity-r1-mo-xe`). Tự chạy lại script của Antigravity: P1 28,08% / trượt 26,55% tái tạo đúng; shelf life đồng bộ 72% + SS TP thấp lời +0,57 điểm (hindsight cũ kẹt 68%). Nhận: thí nghiệm 72/72/72 thay "chỉ Super", khử lệch SL theo khách (deadline 20.00). Sửa 2 lỗi: 70 dòng KPI rác (`build-data-official-r1.ts` + test), hindsight chạy Windows + nước đi shelf life đồng bộ. Đề xuất sửa model P0–P3: chờ người dùng. `OFFICIAL_R1_ANALYSIS.md` mục 9.6, ASSUMPTIONS 44.

- 11/12/2026 (3) — **Prompt Antigravity mổ xẻ R1 + tìm cách đội top đạt 28,4%**: `notes/prompts_antigravity_R1_mo_xe.md`, **1 prompt duy nhất**. Agent tự `git pull` main, tự trích dữ liệu, mổ xẻ, phân tích đội top, phản biện mục 9, rút bài học R2, rồi tự đẩy `review/` lên nhánh `review/antigravity-r1-mo-xe`. Phụ lục tùy chọn K5 (Claude in Chrome): chép Info Center về shelf life / SL / CI.

- 11/12/2026 (2) — **Phân tích vì sao đội hạng 1 R1 đạt 28,4%** (`OFFICIAL_R1_ANALYSIS.md` mục 9, `scripts/hindsight-official-r1.mts`). Đội top hơn mình gần như chỉ ở Gross margin (+224k ≈ 5,9 điểm); mình hạng Sales 53. Nguyên nhân chính: hứa SL 92% trong khi đạt 96,4–99,1% (thưởng chỉ ½). Tính bằng số game: hứa 96% → ROI 26,2%. Model: + SS TP thấp hơn → 27,3%. Quy tắc mới: hứa SL tại mức xác suất trượt 1/3 (≈ dự báo − 0,5–1 điểm). Ẩn số: shelf life hứa (68% làm mất ~118k CI). Không đổi model.

- 11/12/2026 — **Chốt 2 việc treo sau hiệu chỉnh official R1** (người dùng giao "làm tối ưu"). `reliabilityRaiseFactor` 0 → 1 theo Bio Mango (cam kết 96 → 98%, thực tế 93,5 → 96,7% [game]); test [M19] sửa kỳ vọng theo hệ số. Giữ ngưỡng trial, không nâng mũ obsolete / trọng số overtime (tránh overfit 1 điểm). Backtest official đoán NCC 22,16%, số NCC thật 22,38% (game 22,53%). Mở PR nháp. ASSUMPTIONS 43.

- 10/12/2026 chiều — **Đọc kết quả thật Round 1 chính thức + hiệu chỉnh model.** `git mv` file vào `data/official/TFC_Official_R1_KQ.xlsx`; `scripts/build-data-official-r1.ts` (đọc theo tiêu đề 20 tab R1_* / AN_*) → `src/data/official/round1_results.json`; `tests/official-r1-data.test.ts` (JSON = Excel, quyết định = patch đã nộp). Model lúc nộp bi quan 4,09 điểm: obsolete (rút interval giảm hủy mạnh hơn model nghĩ), SL / thưởng, plan adherence. Sửa: σ tuổi tồn theo interval (mũ 0,35), SL capacity dạng lũy thừa mũ 1,1 chỉ trên phần thiếu không do NL, overtime 1,25, σ SS TP × 1,1; chọn bằng quét 1.144 bộ hệ số tái hiện ngưỡng test trial (không nới ngưỡng nào). Backtest official: 22,38% / 22,15% vs 22,53% (`tests/backtest-official-r1.test.ts`). Xác minh: thưởng ½ độ tăng CI, phí hủy NCC = 0, PT âm, phí vận chuyển ±1,3%. 3 test `sales.test.ts` sửa kỳ vọng (lý do trong test). Test 576/576. `OFFICIAL_R1_ANALYSIS.md`, ASSUMPTIONS mục 42.

- 10/12/2026 — **Round 1 chính thức có kết quả** (ROI 22,5% [game, dashboard]; model dự kiến 18,44%). Viết `notes/prompts_trich_xuat_official_R1_KQ.md`: K0 trích toàn bộ kết quả R1 (Sheet "TFC Official R1 KQ"), K1–K4 trích màn hình Round 2 từng phòng (ô mới / mở khóa, đo CI Purchasing + Sales, Production interval tool của SC — 11 nhóm lần chạy), kèm prompt mở chat Claude Code mới và 8 bước sau khi có file. Trước đó (09–10/12): đội kiểm game khớp bảng điền 100%, CI game khớp CI model (Super 0,9319 vs 0,9318), KPI đã tick đúng 12 cái; thêm mục F prompts_antigravity (Antigravity đẩy kết quả lên nhánh review/).

- 09/12/2026 tối — **Kiểm Antigravity lần 2 Prompt 3 (tự tối ưu) + chốt cuối R1 + chọn KPI.** Chạy lại 5 phương án: số khớp. Lấy phần lời thật (Squeeze 88% + SS Orange 4.0; C-power PET 15 ngày + SS TP, kho TP 1465; SS / lot NL), bỏ lợi ảo (intake 2 ngày) và phần cắt mỏng tồn PET (Transparant 60% → thận trọng 9%). Chốt cuối: ROI 18,44%, tệ nhất 14,71%, trượt 4 điểm 6,56%, bi quan kết hợp 13,44%. Thử sửa luật intake không áp Tank: khớp trial R2 kém đi → không sửa. KPI: 12 KPI không trùng (file phương án mục 11). Test 557/557. ASSUMPTIONS mục 41.

- 09/12/2026 — **Kiểm kết quả Antigravity lần 2 Prompt 2 (chuỗi logic)** → `notes/phan_bien_antigravity_ketqua.md` cuối file. Đúng và đã sửa: **trần phạt 0,30 điểm CI** (official R0 SAVE đúng 0,300000; doanh thu SAVE đứng yên R−2 → R−1) → neo SAVE 0,77 → 1,00. ROI chính 18,46% không đổi; trượt 4 điểm 7,4 → 6,1%; bi quan kết hợp 13,6 → 13,2%. Chờ đội: hứa SAVE 91% làm bảo hiểm? intake time không áp Tank (vướng backtest R2). Prompt 3 chưa chạy. Test 557/557. ASSUMPTIONS mục 40.

- 09/12/2026 — **Kiểm lại phản biện Antigravity lần 2 (Prompt 1: logic model + test)** → `notes/phan_bien_antigravity_ketqua.md` phần Lần 2. Đúng và đã sửa (kèm test): **phí vận chuyển** (Pallet > 1 xe = xe đầy giá FTL + phần dư; không làm tròn lên số xe/IBC/drum mỗi chuyến — khớp sheet R0 10 NCC ±1,4%, trial R2 Mono −11,9% → +0,6%), COEFFS đọc lúc gọi trong sales.ts, điểm phòng Ops 1 định nghĩa, cận/trần vật lý thời vụ kho, eval.ts cảnh báo đỏ, chữ cảnh báo delivery window; thêm test chặn 7 đột biến sống sót, rules.test đọc rules.ts, sửa 3 test luôn xanh. Hệ quả: bảng 07/12 còn 17,82%; **chốt 09/12 chỉ đổi PET sang Transparant**: 18,46% / thận trọng 16,93% / tệ nhất 14,58% (bộ tối ưu chạy lại: chỉnh thêm ≤ 0,02). Chờ đội chọn 3 giả định (drum/pallet, overflow kho NL, ô ngoài bảng CI). Test 554/554. ASSUMPTIONS mục 39.

- 07/12/2026 — **Chốt lại phương án R1** (người dùng: "cái nào tối ưu nhất thì làm"). Chạy lại bộ tối ưu trên model đã sửa + so 16 phương án qua 20 giả định. Chốt: PET giữ L'astique (FTL, pay 8), Squeeze giao Tank 90%, C Plus Plus; kho NL 500; inspection Bio Mango + C Plus Plus; interval C-power 1L 6, SS Mango PET 2.3, SS Pack 2.4, SS Orange 3.8; giữ thí nghiệm E3b + E6, bỏ E5. ROI 18,61% / thận trọng 17,05% / tệ nhất 14,57%. File phương án viết lại: bảng điền, checklist, prompt Chrome, bảng kỳ vọng, mục 5 = 15 phương án thay thế kèm đánh đổi; phân tích 03/12 chuyển xuống phụ lục. Test 534/534.

- 07/12/2026 — **Kiểm lại phản biện Antigravity** → `notes/phan_bien_antigravity_ketqua.md`. Đúng và đã sửa (kèm test): phí vận chuyển + 10,5% phí hành chính (Info Center; trial R2 −10,6% → −1,2%), giờ hủy hàng kho TP theo obsolete mới, cache theo COEFFS, thưởng khi rate = 0, attained CI khi đổi promotion, giá giờ thuê ngoài × 1,30. Sai (dữ liệu trial bác bỏ): 4 bồn miễn phí, lot 0,3 tuần → ~80 chuyến, CI Mango null, nâng kho TP lên 4 FTE; checklist file 05 có lỗi (2 dây chuyền, Lemon). Giả định ghi lại: dao động giờ kho TP (hook `fgDailyAmplitudeWeight`), lead time ÷ 7. Bảng điền hiện tại 17,98% (trước 18,52%); đề xuất v3 chờ đội chọn 18,41% (`notes/round1_official_patch_v3.json`). Test 534/534. ASSUMPTIONS mục 38.

- 07/12/2026 — **Bộ kiểm định ngoài cho Antigravity:** `REVIEW_BRIEF.md` (luật chỉ đọc, bản đồ file, 13 chỗ yếu cần tấn công, thành tích dự báo trial) + `notes/prompts_antigravity.md` (hướng dẫn A–Z, 5 prompt: hiện trạng + dữ liệu official → bài học trial → mentor zip → soi model + Excel của đội → phản biện quyết định). `review_inputs/` bị chặn commit. Không đổi model. Test 521/521.

- 03/12/2026 — **Lệnh 2: chốt phương án Round 1 chính thức** → `notes/round1_official_phuong_an.md` (+ patch `notes/round1_official_patch.json`). Tối ưu ≈ 2,0 triệu lần chạy model (`scripts/optimize-official.ts`), kiểm 19 giả định (`scripts/robustness.ts`). Model (ước lượng): ROI 18,52%, thận trọng 16,95%, tệ nhất 14,40%, bi quan kết hợp 13,46%. Thí nghiệm E3b / E5 / E6 (tốn 0,38 điểm thận trọng). Sửa **lỗi code** overflow kho thiếu cận dưới vật lý (bộ tối ưu đã khai thác: kho NL 50 chỗ, ROI ảo ~22%); thêm hook `overtimeDisruptionWeight` (không đổi số). Test 521/521. ASSUMPTIONS mục 37.

- 03/12/2026 — **Sửa 2 giả định theo Info Center official** (đội đọc bằng Claude in Chrome): nâng agreed reliability không tăng reliability thực tế; safety stock TP vượt hạn tuổi không nâng SL. Mango 99%: +5,8 → 0; SS TP +1 tuần: +12,2 → −11,4 điểm. Phương án 4 ca + PM + training + speed + interval 10 không đổi (4,71% / thận trọng 1,23%). Test 514/514. `notes/kiem_dinh_doc_lap.md` mục 9.

- 03/12/2026 — **Lệnh 1: kiểm định độc lập** → `notes/kiem_dinh_doc_lap.md`. Độ nhạy 184 ô (`scripts/sensitivity.ts`), phép thử SL trượt trong `eval.ts`, top 10 rủi ro lạc quan, prompt Chrome đọc Info Center. Không đổi số model. ASSUMPTIONS mục 36.

- 03/12/2026 — **Sửa lỗi ROI thận trọng** (chỉ hạ SL pieces, không hạ SL order lines → luôn bằng ROI chính). Phân rã 3 → 4 ca: +€1,04M từ phạt/thưởng SL; mắt xích chưa kiểm = overtime → adherence → SL. Official 4 ca: chính −1,21%, thận trọng −7,71%. Test 512/512. ASSUMPTIONS mục 35.

- 03/12/2026 — **Khóa ô Bottling line ở dữ liệu chính thức** (Swiss Fill 1): đội kiểm màn hình Operations R1, không có ô chọn dây chuyền. `src/ui/dataset.ts` LOCKS + `App.tsx` applyLocks (model luôn dùng máy R0). Phương án đổi máy (TopSpeed 1, Swiss Fill 2) loại khỏi R1.

- 03/12/2026 — **Phân tích buổi mentor** (transcript đội gửi) → `notes/mentor_buoi_trao_doi_phan_tich.md`. Trả lời bằng số: giá bán theo CI thỏa thuận + phạt/thưởng theo performance; giá NCC theo CI thỏa thuận; CV nhu cầu official 44–68%. Hướng mới (ước lượng): đổi máy TopSpeed 1 + 4 ca ROI 3,21% (Swiss Fill 2 + 4 ca 1,86%; Swiss Fill 1 + 5 ca −0,75%) — CHỜ người dùng xác nhận R1 có cho đổi dây chuyền + phí chuyển đổi. Không đổi model.

- 03/12/2026 — **Đo thêm CI SL** (đội, Claude in Chrome): 86%, 95–99% × 3 khách → `data/official/R1_Sales_negotiate_them.csv`, đọc trong `build-data-official.ts` (kiểm điểm 90% = CI gốc). SAVE vẫn lệch luật ×2 (tỷ lệ thật ≈ 1,55) → giữ neo R0. Test 510/510. ASSUMPTIONS mục 34.

- 03/12/2026 — **Bật thưởng ½ theo bảng CI** (người dùng: đổi những gì chắc ~90%). Sửa test backtest R1 thưởng (giữ ±€1.500 cho luật, trừ phần do SL model lệch) và test sales-table-rule. Official (ước lượng): 4 ca −1,21%, 5 ca −0,75%. Viết `notes/prompt_chrome_do_CI.md` để đội đo CI SL 86% và 95–99%. Test 508/508.

- 03/12/2026 — **Sửa model theo tài liệu mentor** (người dùng: "cứ làm những gì cần làm"). Phạt SL theo bảng CI (×2, neo R0 từng khách) thay mũ phạt khi SL trong khoảng bảng; thưởng ½ đã kiểm nhưng CHƯA BẬT (bật làm đỏ test backtest R1 thưởng ±€1.500 — chặn sửa test này, cần người dùng đồng ý). Backtest trial giữ ngưỡng, tổng phạt R2 sát game hơn (−46,8k vs −47,7k; cũ −59,0k). Sửa chữ sai trên web (sản xuất bù hàng hủy, shortage rule đã mô hình); giả định thuê ngoài 2×, soạn pallet layer ghi đã kiểm; thêm vấn đề Ops utilization > 85% và cảnh báo frozen < interval. Test 508/508. ASSUMPTIONS mục 34.

- 03/12/2026 — **Đọc tài liệu mentor (VSCC năm trước)**, giải nén `Sharing VSCC Từ A-Z.zip` → `notes/mentor-sharing/` (chỉ commit file chữ; PNG / PDF / script cào game giữ trong zip). Viết `notes/mentor_sharing_phan_tich.md`: tóm tắt, đối chiếu từng ý (đã kiểm / chưa kiểm / khác năm nay), đề xuất sửa model P1–P8, ưu tiên R1 chính thức (ước lượng). Phát hiện chính: luật phạt ×2 theo bảng CI khớp trial R2 và official R0 Super / Convi (SAVE lệch, chưa giải thích); thưởng khớp ½ (trial R1), không phải 1/3; CI shelf life official = đúng số mentor (cùng kịch bản); changeover game hơn cả công thức mentor lẫn model ~1,1–1,3 giờ/tuần. **Không sửa model** — P1 (phạt / thưởng theo bảng, giữ neo R0) chờ người dùng duyệt; nếu đúng thì 5 ca có thể nhỉnh hơn 4 ca. Test 494/494.

- 02/12/2026 — **Web đổi sang dữ liệu chính thức** (người dùng chốt). `src/ui/dataset.ts` (mặc định Chính thức, ô chọn Trial); localStorage và bản chung Firestore tách theo bộ dữ liệu (mã đội + "-official"); `firestore.rules` thêm Super / Convi / SAVE (emulator 69/69, cần Publish); máy trộn khóa Fruitmix MQ (người dùng báo), ô Sales khóa theo file; tên SKU thật; Dashboard KPI round −2/−1 từ dashboard game; bỏ 4 số trial gõ tay trong giao diện. Kiểm bằng Playwright: trial −7,68%, chính thức −24,14%, 4 ca → −2,65% (ước lượng), không lỗi JS. Test 486/486. ASSUMPTIONS mục 31.

- 02/12/2026 — **Vòng chính thức: dựng dữ liệu.** Nhận `TFC Round 0 Official.xlsx`, `TFC Round 1 Official.xlsx` (git mv → `data/official/TFC_Official_R0.xlsx`, `TFC_Official_R1.xlsx`; trial không đụng). Viết `scripts/build-data-official.ts` (đọc tab game R0_*, AN_*, R1_*_negotiate; số dấu chấm thập phân, không dùng parseVN), thêm vào `npm run data`. Model: dòng P&L Outsourcing (bottling) mới, adherence tính giờ thuê ngoài, bảng CI theo bộ dữ liệu, PET 27 pallet/FTL chỉ cho trial. `scripts/eval.ts` có `OFFICIAL=1`. Kiểm luật trial bằng R0 official: Interest 7,5%, Payment terms (AR − AP) khớp tới 1 €, penalty = contracted × (1 − attained CI ÷ CI), CI cộng dồn 10/10. Test 476/476. Web CHƯA đổi (chờ người dùng). ASSUMPTIONS mục 30.

- 01/12/2026 (3) — BTC báo vòng chính thức dùng DATASET MỚI (cấu trúc giữ nguyên; thêm VMI, supplier development, outsourcing, collaboration; strategy ↔ frozen period). HANDOFF mục 5: quy tắc không đè dữ liệu trial, dữ liệu chính thức để `data/official/`, hỏi trước khi đổi web. Chờ người dùng xem game để viết prompt trích R0 chính thức.

- 01/12/2026 (2) — Web: nút **"Nạp R2 đã nộp"** (header): một mình → thay mọi quyết định bằng bộ R2 đã nộp + số NCC thật (ROI 9,03%); nhóm → nạp vào kịch bản riêng (mỗi vai trò đẩy phần phòng mình lên bản chung). Kiểm bằng Playwright trên dist. 456/456.

- 01/12/2026 — Có kết quả Round 2 (game ROI 9,17%, hạng 5 nhóm; model lúc nộp 10,54%). Đọc `data/TFC_Round2.xlsx` + `data/TFC_Analysis_R-2_R2.xlsx` (`build-data-r2.ts` → `round2.json`, `history.json`). Backtest R2: lệch dồn vào phạt SL (+€65,7k), Interest (+€26k, model giữ R0), Payment terms (+€15k). Hiệu chỉnh 7 mục có bằng chứng (ROUND2_BACKTEST.md mục 3.2, ASSUMPTIONS mục 29): R2 9,03% vs 9,17%, R1 5,16% vs 5,04%, R0 đúng từng ô. Sửa 7 test cũ có ghi chú bằng chứng (Interest, phải trả âm, SS 3 → 5 vượt hạn dùng, lot nhỏ → availability). `eval.ts`/`maxroi.ts`/`plan-table.ts` gốc = R2 + lịch sử NCC. 456/456.

- 30/11/2026 (3) — Game R2 chỉ cho máy trộn **Fruitmix MQ** (người dùng chụp màn mixing). Tối ưu lại với máy trộn khóa (tối đa / bền theo hệ số window ×1 và ×2); đổi Purchasing không đáng (±0,02) nên giữ 5 hợp đồng đã Deal. **Chốt cuối M1-MQ: 10,54%** (web trống 10,37%; ×2: 10,55%), chỉ đổi máy trộn + 4 ô SC. Patch, bảng điền, biên bản mục 11, HANDOFF. Không sửa model. 432/432.

- 30/11/2026 (2) — Người dùng chốt **M1 window hẹp + PET lot 0,3** (model 10,61%; web để trống số thực tế 10,44%; hệ số window ×2 vẫn 10,20%). Kiểm các ý mentor bằng dữ liệu: lot size bị trade unit làm tròn lên (luật game + R1 PET 18,07 xe FTL; model khớp) nhưng PET 1 xe ≈ 0,15 tuần nên lot nhỏ không thành 4 tuần (đó là Pack: 1 xe ≈ 4,05 tuần); PET lot 0,3 trội hơn 0,25 / 0,5 ở 4 giả định. Sửa patch, bảng điền, biên bản mục 10, khung cập nhật trang M1, HANDOFF (CI Orange 4 hours = 1,0201, không phải 1,0171). Không sửa model. 432/432.

- 30/11/2026 — Viết `HANDOFF.md` (bàn giao phiên). Phân tích độ nhạy M1: rủi ro lớn nhất là hệ số delivery window (chưa kiểm), biên SL = 0, tác dụng intake; đề xuất "M1 window hẹp" (10,44% web; chịu được hệ số window gấp đôi: 10,02%) — CHỜ người dùng chốt. Web M1: nhập reliability/rejection thực tế PET 91,4/3,8, SYI 93,2/0 → 10,71%.

- 28/11/2026 (tối) — Người dùng yêu cầu ROI cao nhất, bỏ an toàn. Sửa model: sản xuất bù hàng hủy; PET 27 pallet/FTL (suy ra R1, người dùng chốt chỉ PET); phí vận chuyển NCC mới tính thẳng; delivery window → lệch ngày giao (ước lượng). Backtest R1 5,19% vs 5,04%. `scripts/maxroi.ts` → phương án M1 model 10,71% (biên bản mục 9, patch `notes/round2_M1_patch.json`). 429/429.

- 28/11/2026 — Đội upload bảng CI Negotiate R2 (Sales + Purchasing). CI game cộng dồn tuyến tính (lệch ≤ 0,0002) → model tính CI từ bảng (`ciLookup.ts`, basis 'table'). Quét điều khoản + SC/Ops (`scripts/sweep-terms.ts`) → phương án K2 ROI model 8,81% (K2-an toàn không đổi deadline 8,49%; K1 6,94%). Biên bản mục 8. 425/425.
- 27/11/2026 — Thương lượng 4 agent phòng ban + chủ tọa → K1 (6,94%), `notes/round2_bien_ban.md`, `scripts/eval.ts`, `scripts/sweep.ts`.

- 27/11/2026 — Upload lại `TFC Round Trial 1.xlsx` (thêm tab R2_SC_khac, R2_Pur_khac, R2_Ops_khac, R2_Sales_khac, R2_thu; tab R1_* không đổi) → đè `data/TFC_Round1.xlsx`. Round 2 chỉ mới tab chọn KPI (không ảnh hưởng ROI); mọi quyết định/NCC/máy giống R0. 408/408.

- 27/11/2026 — Có `data/TFC_Round1.xlsx`. Backtest đầy đủ (`ROUND1_BACKTEST.md`), rồi theo yêu cầu người dùng hiệu chỉnh model theo R1: 12 sửa (thưởng SL, SL theo mức thiếu, adherence gồm changeover, tồn TP & obsolete ∝ adherence, AR theo contracted, cỡ đơn NL cộng thêm, dao động kho NL mũ 0,5, định giá tồn theo giá mới, phí Tank, reliability NCC mới theo trung vị, SMED/training vào Indirect). Backtest R1: ROI 5,12% (đoán NCC) / 5,36% (số NCC thật) vs game 5,04% (trước: 4,29%). R0 vẫn −7,68%. Test cũ kiểm hành vi bị R1 bác bỏ đã đổi kỳ vọng (ghi chú trong từng test). Người dùng chốt giữ 30 pallet/FTL (R1 suy ra ≈ 27 → model thấp phí FTL PET ~€12,8k). PR #14 đã merge.

- 26/11/2026 — Round 1 đã nộp (Phương án Chính, kho TP 1.350, Customer priority F&G > LAND > Dominick's) → game ROI 5,04% (hạng 14, top 8,01%). Đối chiếu dashboard với model, dựng ngược P&L, phát hiện tồn thực ÷ lý thuyết ≈ plan adherence; báo cáo artifact + `ROUND1_ANALYSIS.md`, `MODEL_GUIDE.md`, `notes/prompts_trich_xuat_R1.md`. Không sửa code model.

- 26/11/2026 — Thêm ô Shortage rule + thứ tự ưu tiên khách (Sales, ord.mgmt) — chưa mô hình, chỉ ghi nhận/đồng bộ + cảnh báo; rules đổi → cần Publish. 394/394 + rules 63/63.
- 26/11/2026 — Sửa lỗi đồng bộ: sau F5, chính máy vừa ghi không thấy lại quyết định đã lưu (controller bỏ qua mọi bản ghi cùng clientId; clientId lưu trên máy). Nay chỉ bỏ qua "tiếng vọng" của lần ghi trong phiên (theo rev). Dữ liệu trên Firestore không mất. Thêm 3 test (`tests/sync.test.ts`). Không đổi rules.

- 26/11/2026 — Sửa 6 mục review (Gemini). Mục 1: công thức tỷ lệ người dùng giao làm Orange 32% khi đổi Cabana → người dùng chọn neo lai. 386/386. Không đổi rules.

- 25/11/2026 — M4 Finance (người dùng chọn: overhead/Interest giữ R0; Distribution theo pallet neo R0); M5 bỏ. 369/369. Rules M3 Sales cuối đã Publish, người dùng thử chạy được. Không đổi rules ở M4.

- 25/11/2026 — M3 Sales 4 mục cuối (gộp 1 PR theo yêu cầu): shelf life, promotion + horizon, SL hứa + SL type, payment term khách; 6 hệ số CI = 0; 350/350 + rules 59/59. Rules mục 1 đã Publish (22:16, khớp repo). Cần người dùng: Publish rules mới, merge PR.

## 7. Ý tưởng phát sinh (CHƯA làm — chỉ ghi lại, chờ người dùng quyết)

**Từ tài liệu mentor (03/12, chi tiết `notes/mentor_sharing_phan_tich.md` mục 3):** P1 phạt theo bảng CI — XONG 03/12; thưởng ½ — BẬT 03/12 (5 ca nhỉnh hơn 4 ca, ước lượng); P6, P7 — XONG (cảnh báo); P2 đo thêm CI SL 0,86 và 0,95–0,99 (việc người dùng); P3 changeover thiếu ~1,1–1,3 giờ; P4 SMED ÷1,3 hay ×0,7 + PM; P5 cảnh báo khối sản xuất dài; P6 cảnh báo frozen < interval; P7 hiển thị utilization (run + changeover) ÷ giờ ca; P8 overhead giữ R0.

**Chờ dữ liệu vòng trial (review 26/11 — người dùng dặn KHÔNG làm lúc này):**
- ROI "thận trọng" chưa tính lại AR theo doanh thu thận trọng (lệch ~0,02 điểm ROI).
- Máy trộn quá tải (utilization > 100%) chưa làm giảm sản lượng / plan adherence.
- Sản xuất bù hàng obsolete bị hủy.
- Không đổi hệ số COEFFS / EST cho tới khi có số trial.
- Hạn dùng nguyên liệu (tab 3) chưa mô hình: trade unit lớn (vd Vitamin C sang Tank → đơn 30.000 L ≈ 163 tuần nhu cầu) làm tồn rất lớn và availability gần 100% mà không có hàng NL hết hạn.

- Shortage rule: đã có ô (26/11) nhưng CHƯA MÔ HÌNH. Bật/tắt SKU cho từng khách (cat.mgmt) chưa có ô.
- Promotion làm nhu cầu biến động hơn (σ) và promotion horizon → safety stock TP: luật chỉ cho hướng, chưa có độ lớn.
- Thưởng khi vượt SL hứa ("bonus nhỏ"): chưa có độ lớn.
- Shelf life: app dùng mức cao nhất của các khách mua SKU; nếu game phân hàng già cho khách đòi thấp hơn thì obsolete thấp hơn — kiểm chứng bằng vòng trial.
- AR theo realized revenue: nếu game tính AR theo contracted / theo "start payment term" thì Payment terms khác — kiểm chứng khi có số AR/AP tách riêng.
- Promotion: số dòng đơn giữ R0 (dòng to hơn) — nếu game thêm dòng đơn thì giờ soạn hàng cao hơn.
- Hàng obsolete bị hủy chưa kéo theo sản xuất bù (đã ghi từ C2).
- Energy / Water theo sản lượng (người dùng chọn giữ R0 ở M4) — xem lại nếu Info Center hoặc vòng trial cho số.
- Distribution costs theo cỡ chuyến (bảng Distributor tab 6: small / medium / large) và theo trade unit — chưa mô hình.

- 25/11/2026 — Dữ liệu mới (tab 6 khối LỰA CHỌN HỢP ĐỒNG SALES, tab 1 C29) + M3 Sales mục 1 (session_018GSfKVc6kuoV5G75kcCjSs, nhánh `claude/modest-curie-joo7me`): trade unit → giờ soạn hàng kho TP, order deadline chỉ cảnh báo, CI game khách → contracted; hệ số CI trong COEFFS = 0; 312/312 + rules 49/49. Người dùng chốt giữ hệ số CI = 0 + thêm ghi chú cạnh ô trên web (313/313). Cần người dùng: Publish rules, merge PR #7.

- 25/11/2026 — PR #6 bổ sung: `obsoleteAgeSpreadScale` = 2 (người dùng chọn); kiểm tra PM → hệ số `maintenanceDisruptionWeight` = 0 (người dùng chọn: bảo trì có lịch trước, không làm trễ kế hoạch như hỏng đột xuất); bảng kịch bản thêm tổ hợp Training; ghi "chưa mô hình: sản xuất bù hàng hủy" trên web.
- 25/11/2026 — C2 + V1 (nhánh `claude/c2-v1`): obsolete/scrap theo tuổi tồn, V1 B chính + thận trọng; 270/270. Cần người dùng xem độ dốc obsolete (SS TP 5 → ~92%) và hệ số `obsoleteAgeSpreadScale`.

- 25/11/2026 — Gom hệ số ước lượng chưa xác minh vào `COEFFS` (`src/model/assumptions.ts`): mốc ngoài vùng R0, mũ penalty, độ dốc capacity V1 phương án B/C. Có dữ liệu trial → sửa ở đó, chạy `npm run verify`.
- 25/11/2026 — Rà soát 4 phòng (chỉ đọc) + PR sửa lỗi C1, V3, T1–T4 (nhánh `claude/fix-audit`). Còn chờ người dùng chọn phương án: **C2** (obsolete/scrap theo tuổi tồn — đã duyệt hướng) và **V1** (tách adherence thiếu NL / capacity — đang chọn phương án).

- 25/11/2026 — M3 Sales phần service level (nhánh `claude/m3-sales`): SL dự kiến → penalty → realized revenue (ước lượng, neo từng khách), kiểm chứng revenue = contracted + penalty (khớp tuyệt đối), frozen period chưa mô hình, 217/217. Cần người dùng xem độ lớn (vd thêm ca → penalty = 0).

- 25/11/2026 — M3 Purchasing (session_018GSfKVhedGZtbWSVUzvR7M, nhánh `claude/m3-purchasing`): ô quyết định + mô hình + rules + 35 test mới (200/200) + 40/40 rules. Phát hiện: Purchase value = giá cơ bản × CI × lượng mua + phí vận chuyển (khớp ≤ €1). Chưa làm Sales.

- 25/11/2026 — Phiên tự kiểm tra app (session_018GSfKVhedGZtbWSVUzvR7M): vọc app bằng Playwright (một mình + `?mock=1` 2 tab), sửa 5 mục người dùng duyệt (xem `ASSUMPTIONS.md` mục 14). Câu hỏi còn mở: game có tính safety stock NL theo lượng dùng gồm phần sản xuất thừa (mẻ tối thiểu) không. Câu hỏi trước M3 (penalty, CI sau đàm phán, round khác, payment terms): người dùng sẽ trả lời sau.

- 25/11/2026 — Ghi rõ 2 loại "thiếu" trên dashboard (chưa mô hình → M3; R-2 thiếu → chỉ sheet bổ sung).

- 25/11/2026 — Phiên đầu (session_01S6eySWv8rcftxr28S1gPYY): M0, M1, M1.5, M2, neo số đề bài, dashboard KPI, bảng nguyên văn, luật "không bịa số", bộ tài liệu bàn giao.
