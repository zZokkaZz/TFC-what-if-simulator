# HANDOFF — Nhật ký trạng thái (đọc khối trên cùng, rồi `OFFICIAL_R3_ANALYSIS.md` và `notes/R4_cach_lam.md`)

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

> Cập nhật 22/12/2026 (3): **File Round 3 đã đọc vào repo, so xong với R2, chờ CEO gật.** Đọc `notes/R3_official_doc_file.md`. Không đổi model, không đổi hệ số.

> Cập nhật 22/12/2026 (2): **Kiểm xong bài của Gemini, viết file bắt đầu cho chat mới.** Không đổi hệ số nào.
> - `notes/BAT_DAU_CHAT_MOI_R3.md` (sinh bằng `npx tsx scripts/chat-moi-r3.ts`): đọc đầu tiên. `notes/gemini_R2_kiem_lai.md`: ý nào đúng, sai. Kiểm lại bằng `npx tsx scripts/kiem-gemini-r2.ts`.
> - Prompt K1–K4 (lấy màn hình R3) đã thêm các lựa chọn mới báo trong Inbox sau R2.

> Cập nhật 22/12/2026: **Sửa thêm 4 lỗi model + báo cáo R2 đầy đủ.** Model: tồn kho TP theo ngày, hàng hủy, tồn NL khi NCC trễ, giờ changeover (ASSUMPTIONS 63; giá trị cũ ở `BEFORE_2212`).
> - ROI model − game: official R1 −1,76 → −1,16, R2 −1,36 → +0,66; trial R1 +0,27; trial R2 +0,40 → +0,72 (xấu hơn chút). Tổng lệch các dòng tiền −26%.
> - **Báo cáo:** `notes/bao_cao_R2.html` (slide, 33 quyết định) và `notes/gemini_R2_tu_A_den_Z.md` (đưa cho Gemini). Sinh bằng `npx tsx scripts/bao-cao-r2.ts`; sửa lời ở `scripts/bao-cao-r2/`, không sửa tay hai file kia. Đối chứng từng quyết định: `scripts/doi-chung-r2.ts`.
> - Việc mở: model có thể nhạy quá ít với safety stock TP; chưa có biến động nhu cầu khi Heavy. Chờ phản biện của Gemini và file R3.
> Cập nhật 19/12/2026 (2): **CEO giao Claude chọn → đã BẬT 5 sửa có bằng chứng** (Other 3% contracted, Energy theo lít, dòng RM inspection, promotion theo luật sheet, SL khách gộp theo dòng đơn); deadline official 0,0028 TẮT (phần bù).
> - Model mới thấp hơn game khoảng 1,4–1,8 điểm ROI ở cả official R1 (20,77 vs 22,53) và R2 (28,02 vs 29,38). Bộ R2 đang nhập: 20,77% (cách cũ 22,39%).
> - **Đọc trước khi quyết R3: `notes/R3_bai_hoc_tu_R2.md`** (bài học R2 kèm số + bảng đọc lệch model). ASSUMPTIONS 62: test nào đổi và vì sao (cách cũ vẫn có test, công tắc = 0 là quay lại).
> Cập nhật 19/12/2026 (1): **Kiểm báo cáo ChatGPT R2 xong; tìm ra lỗi gộp SL khách: model gộp SL SKU theo ĐƠN VỊ bán, game gộp theo DÒNG ĐƠN.**
> - Đã viết cách gộp đúng sau công tắc `COEFFS.customerSlLineWeights` (`CALIBRATION_SWITCHES_1912`), đang TẮT → model, web, test cũ không đổi.
> - Bằng chứng số game 6 round: dự báo SL khách từ SL SKU thật RMSE 1,22 → 0,27 điểm; SAVE R2 lệch +2,37 → +0,20.
> - Mũ `customerShortageExp` 1,7 và deadline official 0,0028 là **phần bù** cho lỗi này (không dùng khi bật).
> - Bật cả chuỗi: SAVE khớp (R2 97,31 → 94,81, game 95,00) nhưng lộ lỗi SL SKU PET official (model thấp 1–3 điểm) → Convi lệch; ROI official R1 lệch 0,13 → 1,58, R2 2,42 → 0,68 điểm; 10 test khóa số cũ đỏ.
> - Đọc: ASSUMPTIONS 61, `OFFICIAL_R2_ANALYSIS.md` mục 12 (bảng 16 ý ChatGPT). Test mới `tests/customer-sl-lines.test.ts`. Chờ CEO: bật hay giữ tắt; bước sửa tiếp: SL SKU PET official.
> Cập nhật 18/12/2026 (tối): **Bước 3 hiệu chỉnh theo R2 xong: 5 sửa có bằng chứng, ĐANG TẮT chờ CEO duyệt.**
> - Các sửa: luật Other = €67.750 + 3% contracted; Energy = €0,030 / lít đóng chai; dòng Raw materials inspection = 2 giờ × €42 × dòng nhận hàng; SL khách theo order deadline riêng official (0,0028 điểm / giờ); bán thêm khi đổi mức promotion theo luật sheet.
> - Mỗi sửa là một công tắc `COEFFS` trong `CALIBRATION_SWITCHES_1812` (`src/model/assumptions.ts`), value 0 → model, web và mọi test cũ y như trước (backtest 6 round khác 0 dòng).
> - Bật cả 5: ROI lệch official R1 −0,13 → −0,97, R2 +2,42 → +1,49 điểm (R1 trước khớp nhờ lỗi bù nhau); 34 dòng khá lên / 14 tệ đi.
> - Bật thử, không sửa code: `BACKTEST_ON=all npx tsx scripts/backtest-all.ts`.
> - Bật thật chỉ khi CEO duyệt: đặt value 1 và cập nhật đúng các test liệt kê trong ASSUMPTIONS 56 (bảng "bật làm đỏ test nào").
> - Đọc thêm: kết quả, độ vênh, chỗ model còn lệch, tiềm năng R3 (chưa phải kế hoạch) ở `OFFICIAL_R2_ANALYSIS.md` mục 10–11; ASSUMPTIONS 56–60.
> - Chưa có file R3 → chưa lập kế hoạch R3. Test mới: `tests/rules-r2-official.test.ts`, `tests/calibration-switches-r1.test.ts`.
> Cập nhật 18/12/2026 (chiều): **Kết quả R2 đã đọc: ROI 29,38% [game] (hạng 7 round 2; weighted 27,10% hạng 6), model lúc nộp 32,25%.** File `data/official/TFC_Official_R2_KQ.xlsx` → `src/data/official/round2_results.json` (22 test đúng sheet). Phân tích từng dòng: **`OFFICIAL_R2_ANALYSIS.md`** (lệch 2,87 điểm = 0,45 đoán NCC + 2,20 SAVE bị phạt + 1,46 ba luật game model chưa có (Energy, Other, inspection) + 0,79 kho TP; Heavy promotion bù +1,95). Backtest: `npx tsx scripts/backtest-official-r2.ts`. Đang làm Bước 3 (hiệu chỉnh) theo prompt C.
> Cập nhật 18/12/2026: **Round 2 đã nộp B+ và có kết quả.** Bộ prompt sau R2: `notes/prompts_trich_xuat_official_R2_KQ.md` (K0 kết quả R2, K1–K4 màn hình R3 + đo CI + bấm thử, C cho Claude Code, G cho ChatGPT, bảng kỳ vọng B+ [model]). Phiên mới: làm theo prompt C trong file đó.
> Cập nhật 13/12/2026 (khuya, 2 phương án dây chuyền): CEO cân nhắc A (Swiss Fill 2, CHỐT, web 30,98%) và B (TopSpeed 1, web 32,31%; lời chính là bớt 4 operator = €80.000/round, rủi ro là hỏng máy Narrow chưa đo). Chi tiết `notes/round2_hai_phuong_an_day_chuyen.md`, patch #2. Chờ CEO chọn.
> Cập nhật 13/12/2026 (khuya, sau phản biện ChatGPT): **CHỐT đổi 1 ô: Squeeze cam kết 85 (không phải 83), CI 0.9311** — Squeeze ở R1 giao kém ×2,7 khi hạ cam kết (cao nhất 4 NCC), còn trống 5% công suất. ROI web **30,98%** / thận trọng 29,01% / ROBUST 29,51% / hiệu chỉnh R1 31,26% [model]. 30 đề xuất khác của ChatGPT đều kém hơn → không lấy (mục 10 `notes/round2_official_phuong_an.md`, ASSUMPTIONS 55, `scripts/gpt-check-r2.ts`). Model không đổi.
> Cập nhật 13/12/2026 (khuya): **Model sửa 2 dòng có bằng chứng nhiều round** — Water theo số lô sản xuất (≈ €344/lô ở 5 round), Energy theo giờ run dây chuyền (`COEFFS.energyPerRunHourShare` 0,45%). Giữ nguyên tràn kho TP, scrap, obsolete, tồn NL (lệch ngược chiều / phá trial). ASSUMPTIONS 54, `tests/water-energy.test.ts`. CHỐT giữ nguyên ô, ROI web 31,20% / hiệu chỉnh R1 31,48%; bộ đang nhập 22,40% (hc 22,54% vs game 22,53%).
> Cập nhật 13/12/2026 (tối): **CHỐT R2 xong** — `notes/round2_official_phuong_an.md` (bảng điền game, checklist, kỳ vọng, 12 KPI) + `notes/round2_official_patch.json` (#0 CHỐT, #1 DỰ PHÒNG). CHỐT ROI web 31,24% / ROBUST 29,74% / hiệu chỉnh R1 31,57% [model]; phản biện chéo `review/claude/r2_phan_bien.md`; ASSUMPTIONS 53. Model không đổi, 708 test. Chờ CEO: có sửa 6 chỗ model lệch game R1 không.
> Cập nhật 13/12/2026: **Vòng 1a tối ưu R2 xong** — `review/claude/r2_phuong_an.md` (+ `.json` chạy bằng trọng tài `OFFICIAL_R2=1 npx tsx scripts/eval.ts`): TẤN CÔNG (khuyên dùng) ROBUST 30,96% / ROI 32,59% [model], CÂN BẰNG 30,29%, AN TOÀN 26,64%; gốc 21,05% / 22,39%. Script mới `scripts/*-r2.ts`, ASSUMPTIONS 52. Model không đổi, 708 test. Tiếp: Prompt B / C / D trong `notes/prompts_toi_uu_R2.md` (chờ lệnh).
> Cập nhật 12/12/2026: **Bộ quyết định R2 đã đủ** — nhiều dây chuyền / máy trộn + gán SKU (Ops), category management (Sales), dual sourcing (Purchasing), ASSUMPTIONS 49. Rules thêm trường mới → người dùng Publish. 667 test, rules 94 đạt. Tiếp: lập phương án R2 (chờ lệnh).
> Cập nhật 11/12/2026 (khuya): **File ROUND 2 chính thức đã đọc** (`notes/R2_official_doc_file.md`, ASSUMPTIONS 46). Web có tab "Round 2 mới", nút "Nạp R2 đang nhập" (ROI model 22,39%), máy trộn + dây chuyền đã mở khóa, promotion đổi được (CI bảng Negotiate R2). **Ô Forecast đã thêm** (tab Sales, `src/model/forecast.ts`, ASSUMPTIONS 47; rules `forecastPct` → người dùng Publish). Chưa mô hình: nhiều dây chuyền, cat.mgmt, dual sourcing. 623 test. Chờ người dùng chọn làm tiếp phần nào.
> (Trước đó) Cập nhật 11/12/2026 (tối): **Round 1 chính thức xong (ROI 22,53% [game], hạng 6; đội top 28,4%). Model đã hiệu chỉnh theo R1 + sửa 2 mục P0 (backtest 22,39%, 582 test). Bước tiếp: người dùng upload file ROUND 2 (nhiều tính năng mới mở khóa). ĐỌC NGAY `notes/R2_official_khoi_dong.md`** — tóm tắt kết quả R1, bài học, model, hướng R2, thứ tự việc khi có file R2.
> Người dùng: **CEO, Team 102** (VSCC 2027; xác nhận 11/12 — tài liệu cũ ghi "VP Operations, Team 48" là cũ). Trao đổi tiếng Việt, câu ngắn. Người dùng không đọc code: giải thích bằng số và hậu quả, không bằng tên hàm.

## 1. Thứ tự đọc

1. `HANDOFF.md` (file này), rồi **`notes/R2_official_khoi_dong.md`** (khởi động Round 2 chính thức).
   - **Phiên mới sau Round 1 chính thức: đọc ngay `OFFICIAL_R1_ANALYSIS.md`** (kết quả thật R1, model lệch ở đâu, đã sửa gì, rút kinh nghiệm), rồi `notes/BRIEFING_R1_official.md` (model + quyết định R1 lúc nộp).
2. `CLAUDE.md`: luật số 1 KHÔNG BỊA SỐ, kiến trúc.
3. `ASSUMPTIONS.md` **mục 30–42** (vòng chính thức; 42 = hiệu chỉnh official R1). Mục 1–29 là lịch sử trial, chỉ đọc khi cần.
4. **`notes/round1_official_phuong_an.md`**: phương án R1 đã chốt, bảng kỳ vọng (mục 7), thí nghiệm (mục 5), rủi ro (mục 6). Patch: `notes/round1_official_patch.json`.
5. `notes/kiem_dinh_doc_lap.md`: kiểm định model 03/12. Độ nhạy 184 ô, chuỗi nguyên nhân, top 10 rủi ro lạc quan, mục 9 là đối chiếu Info Center.
6. `notes/mentor_sharing_phan_tich.md` và `notes/mentor_buoi_trao_doi_phan_tich.md`: tài liệu mentor, ý nào đã kiểm.
7. `PROGRESS.md` (nhật ký, mới nhất ở trên) và `MODEL_GUIDE.md` (luồng tính).
8. Chạy `npm install`, rồi `npm run verify`. **Phải xanh hết (779 test, 19/12) trước khi sửa gì.**

**Kiểm định ngoài (Antigravity / AI khác):** `REVIEW_BRIEF.md` + `notes/prompts_antigravity.md` (5 prompt). Lần 1 (07/12) và lần 2 Prompt 1 (09/12) đã kiểm xong: `notes/phan_bien_antigravity_ketqua.md` (cái gì đúng / sai, kèm số; lần 2 tìm ra lỗi phí vận chuyển FTL thật). Lần sau: kiểm từng phát hiện bằng số trước khi sửa; nhiều phát hiện nghe hợp lý nhưng bị dữ liệu trial bác bỏ.

## 2. Đang ở đâu (03/12/2026)

- **Dữ liệu chính thức:** `data/official/TFC_Official_R0.xlsx`, `TFC_Official_R1.xlsx` (quyết định R1 đang nhập + bảng CI Negotiate) và `data/official/R1_Sales_negotiate_them.csv` (18 điểm CI SL đo thêm 03/12). Tất cả qua `scripts/build-data-official.ts` vào `src/data/official/round0.json`. Baseline **ROI −24,14%** đúng sheet (`tests/official-fidelity.test.ts`).
- **Dữ liệu trial** (`data/TFC_Round*.xlsx`, `src/data/*.json`) giữ nguyên để backtest. **Không đè, không xóa.**
- **R2 chính thức (11/12 khuya):** máy trộn + dây chuyền MỞ (LOCKS = {}), promotion mở; SL type + promotion horizon vẫn khóa. Dữ liệu `data/official/TFC_Official_R2.xlsx` → `src/data/official/round2.json` (`scripts/build-data-official-r2.ts`). 12/12: model chạy tối đa 3 dây chuyền + 3 máy trộn, gán SKU (`src/model/machines.ts`, ASSUMPTIONS 49). 12/12 chiều: sửa theo phản biện Antigravity R2 (ASSUMPTIONS 50, `notes/phan_bien_antigravity_r2.md`): bảng CI R2 đủ dòng, trần phạt 0,30 ở mọi nhánh, CI ≥ 0, dual sourcing, khoảng nhập = game, fuzz bất biến. **Ô CI game Purchasing của bộ R2 được ghim** → đổi điều khoản phải xóa ô (web cảnh báo khi lệch bảng).
- *(R1)* **Ô game khóa ở R1 chính thức** (web đã khóa, `src/ui/dataset.ts` LOCKS): máy trộn (Fruitmix MQ), **dây chuyền (Swiss Fill 1)**, SL type, promotional pressure, promotion horizon. cat.mgmt chỉ để xem. Shortage rule đổi được nhưng không đổi số (hệ số trial = 0).
- **R0 thua chủ yếu vì phạt SL:** €955.744 = 26% contracted [game]. Dây chuyền quá tải: (run + changeover) ÷ giờ ca = 99,5%, overtime 19,3 giờ + thuê ngoài 4,7 giờ, plan adherence 74%. Mọi SKU chạm hạn tuổi tồn 5/5 tuần, obsolete 7,8–12,5%.
- **10/12 chiều — ĐÃ HIỆU CHỈNH THEO KẾT QUẢ OFFICIAL R1** (`OFFICIAL_R1_ANALYSIS.md`, ASSUMPTIONS 42). File `data/official/TFC_Official_R1_KQ.xlsx` → `src/data/official/round1_results.json`. Lệch ROI 4,09 → 0,37 điểm (đoán NCC) / 3,75 → 0,15 (số NCC thật). Sửa: obsolete theo interval (mũ 0,35), SL phần capacity dạng lũy thừa mũ 1,1 chỉ trên phần thiếu không do NL, overtime 1,25, σ SS TP × 1,1. Không nới ngưỡng test trial nào; 3 test `sales.test.ts` sửa kỳ vọng (lý do trong test). Còn lệch: SL theo khách (SAVE), obsolete, adherence, Stock +43k. **11/12 (người dùng giao "làm tối ưu"):** `reliabilityRaiseFactor` 0 → 1 (Bio Mango nâng cam kết → thực tế tăng; ASSUMPTIONS 43); **giữ ngưỡng trial**, không nâng 2 hệ số bị kẹt (tránh khớp đuổi 1 điểm dữ liệu; `OFFICIAL_R1_ANALYSIS.md` mục 6). **11/12 — vì sao đội top 28,4%:** `OFFICIAL_R1_ANALYSIS.md` mục 9: hứa SL quá thấp (92% vs đạt 96–99%) mất ~4 điểm ROI; quy tắc hứa SL = dự báo − 0,5–1 điểm. Tài khoản game ghi **Team 102** (repo ghi Team 48). **11/12 — sửa 2 mục P0 Antigravity** (ASSUMPTIONS 45): giá vốn TP trong tồn tính cả chi phí sản xuất + hàng hủy (Stock official +10,8 → +5,6%); SL khách có phần thiếu do order deadline (0,15 điểm/giờ sau 12.00, `customerShortageExp` 1,7) — model giờ thấy deadline 20.00 làm giảm SL. SAVE model vẫn cao hơn game ~1,3 điểm: khi hứa SL SAVE trừ thêm ~1 điểm.
- **10/12 — ROUND 1 CHÍNH THỨC ĐÃ NỘP VÀ CÓ KẾT QUẢ.** Dashboard SC thấy ngay [game]: ROI R1 **22,5%** (model dự kiến 18,44%), Overflow kho NL 1,7%, Stock components 3,4 tuần, Stock products 3,4 tuần. Game đã sang Round 2; có công cụ mới **Production interval tool** (menu trái, Supply Chain — cho chi phí tồn / start-up loss / changeover và giờ dây chuyền theo interval; số của chính game, dùng để hiệu chỉnh). Đội đã kiểm từng ô game khớp bảng điền và 12 KPI (file phương án mục 11). **Việc tiếp theo:** đội chạy 5 prompt trích dữ liệu `notes/prompts_trich_xuat_official_R1_KQ.md` (K0 kết quả R1; K1–K4 màn hình R2 + đo CI + Production interval tool), upload 2 file .xlsx, rồi Claude Code làm theo mục "Sau khi có file" của file đó (backtest official R1 → hiệu chỉnh → phương án R2).
- **09/12 tối — PHƯƠNG ÁN R1 CHỐT CUỐI (đã nộp)** sau Antigravity lần 2 Prompt 3: bản sáng + Squeeze 88% / SS Orange 4.0 + C-power PET giữ 15 ngày + SS TP, kho TP 1465 + SS / lot NL tinh chỉnh (11 ô). ROI 18,44% / tệ nhất 14,71% / trượt 4 điểm 6,56% / bi quan kết hợp 13,44%. Patch `notes/round1_official_patch.json` (bản sáng: `_0912a.json`). KPI 12 cái: file phương án mục 11. ASSUMPTIONS mục 41.
- *(Lịch sử)* **09/12 sáng — phương án R1** sau phản biện Antigravity lần 2: sửa công thức phí vận chuyển (Pallet > 1 xe = xe đầy giá FTL + phần dư; không làm tròn lên số xe/IBC/drum mỗi chuyến; khớp sheet R0 10 NCC ±1,4%). Bảng 07/12 nay chỉ 17,82%. **Chỉ đổi 1 dòng: PET L'astique → Transparant** (FTL, 1 day, pay 8, 93%): ROI 18,46% / thận trọng 16,93% / tệ nhất 14,58% / bi quan kết hợp 13,59%. Patch `notes/round1_official_patch_0912a.json` (bản 07/12: `_0712.json`). Chờ đội chọn 3 giả định (phan_bien L2.3: drum/pallet, overflow kho NL, ô ngoài bảng CI). **Prompt 2 (09/12):** thêm trần phạt 0,30 điểm CI (ASSUMPTIONS mục 40): ROI chính không đổi, trượt 4 điểm 6,1%, bi quan kết hợp 13,2%; đội cân nhắc hứa SAVE 91% làm bảo hiểm. Prompt 3 (tự tối ưu) chưa chạy.
- *(Lịch sử)* **07/12 — phương án chốt lại** sau phản biện Antigravity (model sửa 6 chỗ, lớn nhất là phí vận chuyển +10,5%): `notes/round1_official_patch_0712.json`. ROI (model trước sửa 09/12) 18,61% / thận trọng 17,05% / tệ nhất 14,57% / bi quan kết hợp 13,69%. Khác 03/12: PET giữ L'astique (FTL, pay 8), Squeeze giao Tank (90%), kho NL 500, inspection Bio Mango + C Plus Plus, interval C-power 1L 6 ngày, bỏ thí nghiệm Convi. 15 phương án thay thế + đánh đổi: file phương án mục 5.
- *(Lịch sử)* **Phương án lệnh 2 (03/12)**, đã thay bằng bản 07/12: model cũ ROI 18,52%, thận trọng 16,95%, tệ nhất khi lật 1 giả định 14,40%, bi quan kết hợp 13,46%. 4 ca + PM + training + SMED + speed; đổi 3 NCC (Transparant, Squeeze, C Plus Plus); SL hứa 92%; thí nghiệm E3b / E5 / E6. Rủi ro lớn nhất: SL thật thấp hơn model ≥ 4 điểm (ROI ~7% → âm). Đội nhập theo bảng mục 8 + checklist mục 9; trước đó chạy prompt Chrome mục 12.
- **Nhánh:** `claude/wonderful-brahmagupta-ijgzga` (11/12 khuya, đọc file R2); trước: `claude/relaxed-brahmagupta-unhgv8` (10/12; trước: `claude/beautiful-fermat-amd1n1`). Người dùng merge PR thường xuyên. Mỗi việc xong: commit, push, mở PR nháp mới (xem mục 4).

## 3. Logic model (đọc trước khi sửa)

```
simulate(inputs, data)  [src/model/simulate.ts]
  1. ops.ts        sản xuất, dây chuyền (giờ, overtime, thuê ngoài, plan adherence), máy trộn, kho NL/TP theo ngày, chi phí
  2. supplyChain.ts availability NL, SL từng SKU (phần nguyên liệu + phần năng lực), obsolete theo tuổi tồn
  3. obsolete ≠ R0 → chạy lại 1–2 với sản lượng bù hàng hủy
  4. sales.ts      SL khách → phạt/thưởng theo BẢNG CI (tableRuleRate), contracted × CI, phải thu
  5. purchasing.ts giá NL × CI (bảng Negotiate) + vận chuyển, phải trả
  6. finance.ts    P&L, Investment, ROI. Kèm ROI "thận trọng" (độ dốc SL theo năng lực ½)
```

**Chỗ nhạy nhất:** mọi ô chạm SL đi qua chuỗi *ô → plan adherence / availability NL → SL SKU → SL khách → phạt*. Ở official, 1 điểm SL SKU ≈ 14 điểm ROI. Hai đầu chuỗi đã kiểm (luật Info Center, luật phạt bảng CI, thưởng ½ đã xác minh official R1). **Mắt xích giữa** (adherence → SL SKU → SL khách) đã hiệu chỉnh thêm 1 điểm official (R1, 10/12); SL theo khách game còn khác nhau mà model chưa phân biệt (SAVE thấp nhất).

## 4. Quy tắc làm việc an toàn

- **Nhánh riêng** `claude/...`, mở **PR nháp**, không push thẳng `main`. Trước khi sửa: `git fetch`, `git merge origin/main`, `npm run verify` xanh.
- **Neo R0:** không đổi quyết định thì mọi số = đúng sheet (official −24,14%, trial −7,68%). Công thức mới phải cho kết quả y hệt ở baseline.
- **Backtest trial R1/R2** (`tests/backtest-r1.test.ts`, `backtest-r2.test.ts`) phải xanh. **Không nới ngưỡng.** Test đỏ vì hành vi đổi có chủ đích: chỉ sửa kỳ vọng khi có bằng chứng (số game hoặc Info Center), ghi lý do ngay trong test, và **nói với người dùng**.
- **Hệ số chỉ ở `src/model/assumptions.ts` (COEFFS / EST)**, có nguồn, trạng thái, nơi dùng (`tests/coeffs.test.ts`). "Đã xác minh" chỉ khi có số round thật.
- **Không gõ tay số game vào code.** Số mới vào qua file trong `data/` rồi build script.
- **CI chỉ từ bảng Negotiate**, cộng dồn, nội suy, không ngoại suy. Reliability 100% → CI ≈ 3 là lỗi game, đã loại.
- **Thử kịch bản: KHÔNG sửa model.** Dùng:
  - `OFFICIAL=1 npx tsx scripts/eval.ts '[{"name":"A","patch":{...}}]'`: in ROI, ROI thận trọng, ROI khi **SL trượt 1 / 2 điểm**, SL khách, KPI.
  - `OFFICIAL=1 npx tsx scripts/sensitivity.ts 2`: đổi từng ô một (184 ô), phân rã các ô đổi ROI > 2 điểm.
  - `OFFICIAL=1 npx tsx scripts/optimize-official.ts obj=robust safe=1 margin=1.5 seed=1 restarts=30 out=…`: tối ưu toàn bộ ô (775 nước đi), ràng buộc an toàn (xem đầu file).
  - `OFFICIAL=1 npx tsx scripts/robustness.ts file.json`: chạy lại phương án dưới 19 biến thể giả định + bi quan kết hợp, xếp theo ROI tệ nhất.
  - `maxroi.ts`, `plan-table.ts`, `sweep-terms.ts` (xem đầu file). Script tạm đặt `scripts/zz-*` / `tests/zz-*`, **xóa trước khi commit**.
- **Khi tối ưu:** xếp hạng theo **ROI khi SL trượt / ROI thận trọng**, không theo ROI chính. Giữ biên SL vượt mức hứa ≥ 2 điểm (vượt thì chỉ mất thưởng ½, thiếu thì bị phạt ×2). Ô nào một mình đổi ROI > 2 điểm thì phân rã và nêu mắt xích chưa kiểm. Không dựa vào lợi từ hệ số "chưa xác minh".
- **Chưa có trong model** (đừng để tối ưu khai thác): frozen period, phí đổi máy, deadline → changeover, hàng hủy làm thiếu hàng thêm, promotion (khóa). Changeover model thấp hơn game ~20% (6,0 so với 7,3 giờ/tuần).
- **Hỏi người dùng** khi: đổi số sheet, đổi hệ số người dùng đã chốt, lựa chọn ảnh hưởng ROI mà dữ liệu không quyết được.
- **Đo thêm trong game:** viết prompt cho Claude in Chrome (chỉ đọc, chỉ bấm Calculate trong form Negotiate, không Save / Deal / nộp round). Mẫu: `notes/prompt_chrome_do_CI.md`, `notes/kiem_dinh_doc_lap.md` mục 8.
- **Firebase:** không ghi mã đội vào repo. Đổi `firestore.rules` thì chạy `scripts/test-rules.mjs` và nhắc Publish.
- **Web:** đổi model / UI thì commit cả `dist/` và `docs/` (GitHub Pages phục vụ `docs/index.html` từ `main`). Người dùng thấy số cũ thì nhắc tải lại bỏ cache (Cmd/Ctrl + Shift + R).

## 5. Model đã đổi gì (02–11/12) và vì sao

| Thay đổi | Lý do / bằng chứng | Ghi ở |
|---|---|---|
| R2 phản biện Antigravity (12/12): trần phạt 0,30 cả nhánh dự phòng; CI ước lượng âm → 0; dual sourcing: vận chuyển NCC chính × (1 − phần phụ), đơn phụ vào giờ kho NL, cỡ đơn theo forecast; bảng CI R2 +49 / +33 điểm. Changeover **giữ** model (không theo tool) | Luật trần đã xác minh (mục 40); R2_Pur_moi; R2_Pur_negotiate / R2_Sales_negotiate; changeover thật 5 round (`tests/production-tool.test.ts`) | ASSUMPTIONS 50, `tests/fuzz-invariants`, `r2-pur-ci`, `dual-sourcing` |
| R2: nhiều dây chuyền / máy trộn + gán SKU; category management; dual sourcing (phí [game], availability ước lượng `dualSourcingCoverage`) | R2_Ops_day_chuyen_thu (run 0,98–1,08), R2_Sales_catmgmt(_thu), R2_Pur_moi | ASSUMPTIONS 49, `tests/multi-machine`, `catmgmt`, `dual-sourcing` |
| Niêm yết R2 Laranja Grande / Dose (`listingRound2`, `listingTerms`); giới hạn ô SC = khoảng game (interval 1–25, SS 0–8, lot 0–26, frozen 1–6) | R2_Pur_market, GHI_CHU_i_SC, R2_SC_thu_o_nhap; CI khớp bảng R1 tuyệt đối | ASSUMPTIONS 48, `tests/r2-sc-limits-listing.test.ts` |
| Phạt SL theo bảng CI: thiếu SL → attained CI = CI − 2 × (CI − CI bảng tại SL đạt), **neo R0 từng khách** (Super 0,97 · Convi 0,96 · SAVE 0,77). SL ngoài bảng (< 85%) dùng cách cũ | Tài liệu mentor; kiểm bằng SL thật: trial R2 ±0,002 CI, official R0 Super / Convi ±0,006. SAVE lệch (tỷ lệ thật ≈ 1,55) kể cả khi có điểm 86% → neo | ASSUMPTIONS 34, `sales.ts` tableRuleRate, `tests/sales-table-rule.test.ts` |
| Thưởng khi vượt SL = ½ độ tăng CI bảng (trước: phẳng 0,675%) | Khớp 3/3 khách trial R1; Info Center: thưởng nhỏ hơn lợi khi hứa cao từ đầu. **Chưa kiểm official** | ASSUMPTIONS 34 |
| Bảng CI SL official thêm 86%, 95–99% | Đội đo bằng Negotiate 03/12; điểm 90% khớp CI gốc | `data/official/R1_Sales_negotiate_them.csv` |
| ROI thận trọng hạ cả SL **order lines** (trước luôn bằng ROI chính, **lỗi code**) | Khách official và trial đều hứa theo Order lines | ASSUMPTIONS 35, `tests/conservative.test.ts` |
| ~~Nâng agreed reliability → reliability thực tế không tăng (`reliabilityRaiseFactor` = 0)~~ → **11/12: = 1** (nâng x điểm → thực tế +x). Hạ vẫn × 2 | Cũ: Info Center (free capacity, certification). Mới: official R1 Bio Mango 96 → 98% → thực tế 93,5 → 96,7% [game] | ASSUMPTIONS 36, 43 |
| Safety stock TP làm tuổi tồn (SS + chu kỳ) vượt tuổi cho phép **không còn chống thiếu hàng** | Inbox "Shelf life explanation": safety stock quá cao chỉ tốn chi phí, không nâng service level | ASSUMPTIONS 36, `supplyChain.ts` productRisk |
| Khóa dây chuyền ở dữ liệu chính thức | Màn hình Operations R1 không có ô chọn dây chuyền | ASSUMPTIONS 34 (cập nhật), `dataset.ts` |
| Cảnh báo mới: utilization dây chuyền > 85%, frozen < interval | Mốc của mentor, chỉ cảnh báo, không đổi số | `issues.ts`, `warnings.ts` |
| Overflow kho có **cận dưới vật lý** (tồn TB vượt số chỗ × €3 × 130 ngày) — **lỗi code** | Neo tỷ lệ làm 50 chỗ kho NL chỉ €102.786 (tối thiểu €507.390); bộ tối ưu đã khai thác. Baseline không đổi | ASSUMPTIONS 37, `anchor.ts`, `tests/warehouse-floor.test.ts` |
| Trọng số overtime trong plan adherence → `COEFFS.overtimeDisruptionWeight` (= 1) | Chỉ để chạy biến thể; số không đổi | ASSUMPTIONS 37 |
| Phí vận chuyển NL + **10,5% phí hành chính** (NCC mới; NCC R0 neo tỷ lệ nên không đổi) | Info Center official Reports > Supplier; trial R2 Medina / Tampa −10,6% → −1,2% | ASSUMPTIONS 38, `rules.ts` TRANSPORT, `tests/transport-admin.test.ts` |
| 5 lỗi code nhỏ: cache theo COEFFS, thưởng khi rate = 0, attained CI khi đổi promotion, giờ hủy hàng kho TP theo obsolete mới, giá giờ thuê ngoài × 1,30 | Phản biện Antigravity, chạy lại bằng số | ASSUMPTIONS 38, `tests/review-antigravity.test.ts` |
| Hook `COEFFS.fgDailyAmplitudeWeight` (= 1), biến thể `fgNoShrink` | Giả định dao động giờ kho TP; số không đổi | ASSUMPTIONS 38 |
| **10/12** Obsolete: σ tuổi tồn × (chu kỳ ÷ R0)^0,35 | Official R1: rút interval 15 → 4–10 ngày làm obsolete 10–12% → 0,6–2,6%; model cũ không thấy. Từng SKU muốn 0,75, trial R2 chặn ở 0,35 | ASSUMPTIONS 42 |
| **10/12** SL phần capacity: lũy thừa mũ 1,1, chỉ trên phần thiếu KHÔNG do NL | Official R1: adherence 72–76 → 93–94% kéo SL lên 95–99%; SL tăng 0,40–0,55 điểm/điểm adherence | ASSUMPTIONS 42, `tests/backtest-official-r1.test.ts` |
| **10/12** `overtimeDisruptionWeight` 1 → 1,25; `fgProtectionSigmaScale` 1,1 (mới) | Adherence official 90,6 → 91,3 (game 94,0); trial R1 chặn trên ~1,3 | ASSUMPTIONS 42 |

**Đã kiểm bằng Info Center, không đổi số:** intake time (cộng vào lead time + dàn đỉnh giờ nhận), delivery window (→ σ ngày giao), overtime → plan adherence, nhu cầu dự kiến giữ nguyên qua các round (R-2 = R0 official; R0 = R1 = R2 trial).

## 6. CHECKLIST khi có kết quả Round 1 chính thức (bắt buộc, theo thứ tự)

> **ĐÃ LÀM 10/12** — kết quả từng mục: `OFFICIAL_R1_ANALYSIS.md` mục 5. Giữ checklist làm mẫu cho Round 2 (thay R1 → R2, thêm `tests/backtest-official-r2.test.ts`).

1. **Đưa dữ liệu vào đúng chỗ:** file mới vào `data/official/TFC_Official_R1_ketqua.xlsx` (hoặc tên người dùng đặt), đọc bằng script riêng theo tiêu đề cột. Không đè R0 official, không đụng trial. Thêm `tests/backtest-official-r1.test.ts` theo mẫu `backtest-r2.test.ts`.
2. **So với bảng kỳ vọng đã ghi lúc nộp** (`notes/round1_official_phuong_an.md` mục 7; nếu đội nộp khác bảng điền mục 8 thì chạy lại `scripts/eval.ts` với quyết định thật trước): ROI, OP, Investment, SL từng khách, phạt/thưởng, plan adherence, overtime, thuê ngoài, obsolete từng SKU, availability NL, overflow, chi phí chính. Ghi lệch và **dấu của lệch** (model lạc quan hay bi quan). Lưu ý: báo cáo game gộp giờ PM vào breakdown.
3. **Kiểm từng giả định chưa xác minh**, mỗi cái ghi "giữ / sửa / chưa đủ dữ liệu":
   - Overtime → plan adherence (trọng số, hệ số k), và **độ dốc SL theo năng lực** (`capacitySlopeB`; ROI thận trọng dùng ½).
   - Khuếch đại SL khách theo SL SKU (`customerShortageExp` 1,4) ở mức thiếu lớn của official.
   - Độ dốc SL theo availability NL (official hồi quy R² 0,37 × `materialSlScale` 0,65).
   - Thưởng ½ (khách nào vượt SL hứa), luật phạt ×2 và neo SAVE.
   - Reliability NCC thực tế so với cam kết (hạ × 2; nâng × 0); NCC mới so với đoán.
   - SMED (0,7 hay 0,77), changeover (model thấp ~20%), obsolete theo tuổi tồn, thí nghiệm interval khác nhau giữa SKU.
4. **Sửa model chỉ khi bằng chứng rõ** và backtest trial vẫn xanh. Mỗi sửa: test mới, ASSUMPTIONS mục mới, báo người dùng cái gì khớp, cái gì là ước lượng.
5. **Kiểm 2 giả định phản biện Antigravity nêu:** Outbound flexible manpower (giả định dao động giờ kho TP, `fgDailyAmplitudeWeight`); phí vận chuyển từng NCC (đã cộng 10,5%) và số chuyến giao với lot nhỏ.
6. **Đọc kết quả thí nghiệm** người dùng đã cài trong R1 (`notes/round1_official_phuong_an.md` mục 5: Mango cam kết 98%, Mango quality High, Convi shelf life 65%, cùng các phép thử miễn phí) trước khi kết luận. Kiểm thêm: dòng Contract costs (phí hủy NCC, model = 0), cỡ đơn NL (làm tròn trade unit).
7. Cập nhật HANDOFF.md (mục 2, 5) và PROGRESS.md.

## 7. Lịch sử trial (chỉ đọc khi cần)

Round 1 trial: game 5,04%. Round 2 trial: game 9,17% (model lúc nộp 10,54%, lạc quan vì đoán reliability NCC mới cao). Chi tiết: `ROUND1_BACKTEST.md`, `ROUND2_BACKTEST.md`, `notes/round2_bien_ban.md`, ASSUMPTIONS 19–29.

## 8. Câu mở đầu gợi ý cho phiên mới

```text
Đọc HANDOFF.md trước, rồi các file nó liệt kê theo thứ tự. Chạy npm install và npm run verify, báo test bao nhiêu/bao nhiêu và đang ở đâu. Không sửa gì, chờ lệnh. Không đè hay xóa dữ liệu trial. Thử kịch bản bằng scripts/eval.ts (OFFICIAL=1); không sửa model khi tôi chưa đồng ý.
```

Effort gợi ý: xhigh cho dựng dữ liệu / hiệu chỉnh; max cho tối ưu chốt phương án.
