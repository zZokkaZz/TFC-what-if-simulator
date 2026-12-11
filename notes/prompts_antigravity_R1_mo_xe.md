# Prompt Antigravity: mổ xẻ Round 1 chính thức + cách đội hạng 1 đạt 28,4% (11/12/2026)

Mình: ROI R1 **22,53%**, hạng 6. Đội hạng 1 (Team 13): **28,4%** [game, tab `R1_Ranking`].

## Cách dùng (chỉ 3 bước)

1. Mở Antigravity → bấm **New Conversation** (góc trên bên trái). Thư mục nào đang mở cũng được; prompt tự tìm, hoặc tự tải repo nếu chưa có.
2. Chọn model mạnh nhất, mức High. Khi nó xin chạy lệnh thì bấm **Allow** (hoặc để chế độ Auto).
3. Copy prompt bên dưới → dán → Enter. Xong thì kéo file `review/antigravity/r1_mo_xe.md` (nó báo đường dẫn) vào chat Claude Code. Không cần GitHub.

Đứt giữa chừng: mở New Conversation, dán lại prompt, thêm câu **"TIẾP TỤC: đọc review/antigravity/r1_mo_xe.md, làm tiếp phần còn dở"**.

## Prompt (dán 1 lần)

```text
Bạn là người phản biện độc lập cho repo này: web app mô phỏng game The Fresh Connection (TFC), vòng thi chính thức. Round 1 đã có kết quả thật: đội mình ROI 22,53% (hạng 6), đội hạng 1 đạt 28,4%. Nhiệm vụ: mổ xẻ Round 1 để rút kinh nghiệm, và tìm ra đội hạng 1 đã làm gì để đạt 28,4%. Trả lời tiếng Việt, câu ngắn, có số.

========== 0. TỰ TÌM REPO + ĐỒNG BỘ (tự chạy, không hỏi tôi) ==========
Tìm repo TFC-what-if-simulator: thư mục đang mở (hoặc thư mục con của nó) có file HANDOFF.md và package.json tên tfc-* là đúng. Không thấy thì tự tải:
  git clone https://github.com/zZokkaZz/TFC-what-if-simulator.git
rồi cd vào thư mục đó. (Repo private: nếu git hỏi đăng nhập thì mở trình duyệt đăng nhập GitHub.) Mọi lệnh sau chạy trong thư mục repo.
git fetch origin
git switch main
git pull --ff-only origin main
Nếu git báo có file bị sửa cục bộ chặn pull: git stash, rồi pull lại. Báo commit mới nhất của main (git log --oneline -1).
Rồi: npm install, npm run verify. Báo số test pass / tổng. Sau verify: git restore dist/ docs/ src/data/ (file tự sinh).

========== LUẬT ==========
- CHỐNG TREO (bắt buộc):
  - Trước mọi lệnh git: đặt biến môi trường GIT_TERMINAL_PROMPT=0 (PowerShell: $env:GIT_TERMINAL_PROMPT=0) để git báo lỗi ngay thay vì chờ đăng nhập. Git lỗi đăng nhập → bỏ qua bước đó, ghi vào báo cáo, làm tiếp.
  - KHÔNG chạy lệnh ở chế độ nền (background) trừ khi bắt buộc. Lệnh nào cũng có giới hạn: tối đa 10 phút; script tìm kiếm / tối ưu phải in tiến độ ít nhất mỗi 30 giây và tự dừng sau 10 phút, ghi kết quả tốt nhất đến lúc đó.
  - Lệnh 2 phút không in gì → coi như treo: dừng nó, giảm khối lượng (ít vòng lặp / ít phương án hơn), chạy lại.
  - Không lệnh nào được chờ người nhập (không mở trình soạn thảo, không hỏi y/n; dùng cờ --yes / -y / --no-edit).
- CHỈ ĐỌC code và dữ liệu. Chỉ tạo file trong review/antigravity/ (script, CSV, báo cáo). Không sửa src/, tests/, data/, notes/, scripts/. Không mở trang game.
- Mỗi số ghi nguồn: [game] = file Excel + tab + dòng/cột; [model] = lệnh đã chạy + kết quả; [suy luận] = công thức bạn tự tính. Thiếu số → "thiếu dữ liệu". Không đoán, không lấy từ trí nhớ.
- Kết luận về đội khác luôn là [suy luận], ghi độ chắc chắn (cao / vừa / thấp) + bằng chứng.
- 1 round = 26 tuần.

========== 1. TỰ TRÍCH DỮ LIỆU (không tin sẵn số của repo) ==========
Đọc: HANDOFF.md, CLAUDE.md (mục 0, 2, 6), MODEL_GUIDE.md, notes/round1_official_phuong_an.md, ASSUMPTIONS.md mục 34–43. CHƯA đọc OFFICIAL_R1_ANALYSIS.md (tự nhìn số trước để không bị neo).
Tự viết script (Python openpyxl hoặc Node xlsx) trong review/antigravity/scripts/, đọc thẳng data/official/TFC_Official_R1_KQ.xlsx (47 tab) → CSV trong review/antigravity/r1_data/:
- P&L R1 + R0.
- Ranking + dải 80% đội cho 15 KPI (R1_Ranking, R1_Results_benchmark, R1_KPI).
- 3 khách (CI hứa / đạt, SL, attained shelf life, doanh thu, thưởng) + khách × SKU.
- 6 SKU (obsolete, stock, SL, adherence).
- 5 NL / NCC (CI, agreed vs thực tế reliability, rejection, purchase value).
- Dây chuyền, máy trộn, kho.
- Số theo ngày / tuần.
- Quyết định đã nộp.
- Inbox.
Đối chiếu với src/data/official/round1_results.json và notes/round1_official_patch.json; ghi mọi chỗ lệch. Kiểm nhất quán: tổng con = tổng, ROI = OP / Investment, thưởng khách = ½ × (CI bảng tại SL đạt − CI bảng tại SL hứa) × contracted ÷ CI hứa (bảng CI: src/data/official/round0.json → ciTables).

========== 2. MỔ XẺ ROUND 1 ==========
- Chạy model với bộ đã nộp:
  OFFICIAL=1 npx tsx scripts/eval.ts "$(cat notes/round1_official_patch.json)"
  Chạy thêm 1 lần với số NCC thật: gán ciGame / reliabilityActual / rejectionActual như tests/backtest-official-r1.test.ts.
- Bảng P&L từng dòng: game | model | lệch. Dòng lệch > €10k: vì sao (file:dòng trong src/model/).
- Chấm TỪNG quyết định khác R0 của 4 phòng. Mỗi quyết định: lúc nộp kỳ vọng gì → game cho thấy gì → đúng / sai / chưa rõ → ảnh hưởng € và điểm ROI (chạy model đổi riêng ô đó, số NCC thật).
  Phải có: số ca, SMED, speed, PM, training; kho NL / TP + FTE; RM inspection; interval + SS TP từng SKU; SS + lot NL; đổi NCC + agreed reliability + payment term NCC; SL hứa 92%; shelf life hứa 68%; payment term khách 1 tuần.
- Model lúc nộp đoán 18,44%, bi quan hơn game 4 điểm. 5 chỗ model cũ sai nhiều tiền nhất, và mỗi chỗ đã đẩy đội tới quyết định sai nào.

========== 3. ĐỘI HẠNG 1 ĐẠT 28,4% BẰNG CÁCH NÀO ==========
Game không cho xem quyết định đội khác. Chỉ có: top 5 ROI, hạng 4 phòng của mình (Sales 53, Ops 50, Purchasing 5, SC 48), cách tính điểm (cuối tab R1_Ranking), dải 80% đội của 15 KPI.
- Tách khoảng cách 22,53 → 28,4%: cần thêm bao nhiêu OP (hoặc bớt bao nhiêu Investment)? So từng KPI với đầu dải, đổi ra € và điểm ROI.
- Lập ≥ 8 giả thuyết đội top làm khác mình. Ví dụ: SL hứa, shelf life hứa, payment term, tồn TP, NCC, số ca, kho, trade unit / deadline, promotion, category management.
- Kiểm từng giả thuyết bằng 2 cách:
  (a) Neo số game, không dùng model: giữ kết quả vận hành thật, chỉ đổi điều khoản hợp đồng theo bảng CI game + luật thưởng ½ / phạt 2× / trần phạt 0,30 CI.
  (b) Model: scripts/hindsight-official-r1.mts (đọc đầu file để biết cách chạy). Chạy "slip 0.015", "slip 0.015 x lockSL", "slip 0.015 x ops". Tự viết thêm script cho các ô script không quét.
- Ráp 2–3 phương án "đội top" khả dĩ nhất: bộ quyết định, ROI model, ROI khi SL trượt 1,5 điểm, KPI dự kiến so với đầu dải (SL 99,36%, shelf life 92,62%, stock TP 2,14 tuần, obsolete 1,57%).

========== 4. PHẢN BIỆN CLAUDE CODE ==========
Giờ mới đọc OFFICIAL_R1_ANALYSIS.md (nhất là mục 9).
- Kết luận nào giống / khác bạn? Ai đúng? Dùng số chứng minh.
- Tự tính lại các số trong mục 9. Số nào không tái tạo được thì ghi rõ.
- Kiểm "quy tắc hứa SL = mức có xác suất trượt 1/3".
  - Có tính đúng trần phạt và bảng CI không tuyến tính không?
  - Mô phỏng SL đạt ~ Normal(dự báo, σ = 1 / 1,5 / 2 điểm) → mức hứa tối ưu từng khách.
  - Sai số SL khách của model trong các backtest (ROUND1_BACKTEST.md, ROUND2_BACKTEST.md, tests/backtest-official-r1.test.ts) có lệch hệ thống theo khách không?
- Shelf life (ẩn số lớn nhất): model lấy shelf life CAO NHẤT trong các khách mua SKU (supplyChain.ts allowedAge, sales.ts requiredShelfLife). Dữ liệu R1 nói gì? Đề xuất thí nghiệm R2 an toàn để đo.

========== 5. BÀI HỌC CHO ROUND 2 ==========
- 10 bài học xếp theo €. Mỗi bài: chuyện gì xảy ra [game] → vì sao → luật cho R2, có ngưỡng số.
- Checklist R2 cho từng VP, 5–8 dòng mỗi VP. Riêng Sales: cách chọn SL hứa và shelf life từng khách.
- Dữ liệu còn thiếu + cách lấy.
- Chỗ model nên sửa, xếp theo ưu tiên: bằng chứng, file:dòng, test cần thêm. KHÔNG tự sửa code.

========== KẾT QUẢ ==========
Ghi 1 file review/antigravity/r1_mo_xe.md, đủ 5 phần trên, mở đầu bằng tóm tắt 10 dòng cho cả đội. Ghi dần sau mỗi phần (để đứt phiên không mất).

========== KHI XONG ==========
KHÔNG git commit, KHÔNG git push (push cần đăng nhập GitHub → treo). Chỉ: git status, git restore mọi file ngoài review/ bị sửa, rồi báo đường dẫn đầy đủ của file review/antigravity/r1_mo_xe.md để tôi gửi cho Claude Code.
```

---

## Phụ lục (tùy chọn) — K5: Claude in Chrome chép luật shelf life / SL / CI từ Info Center

Chạy bằng Claude chat có trình duyệt (Claude in Chrome), **Opus 5.5, effort High**, 1 tài khoản bất kỳ. Tạo Google Sheet trống tên **"TFC Official R1 Luat"**, dán link vào chỗ `<DÁN LINK>`. Xong thì tải về `.xlsx` và upload lên thư mục gốc repo (Claude Code sẽ đưa vào `data/`). Không chạy cũng được; Antigravity sẽ ghi "thiếu dữ liệu" ở phần luật.

```text
Bạn là người nhập liệu cực kỳ cẩn thận. Game The Fresh Connection (TFC), vòng thi CHÍNH THỨC. Nhiệm vụ: CHỈ ĐỌC Info Center và vài màn hình. Chép NGUYÊN VĂN vào Google Sheet: <DÁN LINK "TFC Official R1 Luat">.

LUẬT:
1. CHỈ ĐỌC. Không bấm Save, Calculate, Negotiate, Deal, Terminate, Select, Submit, không đổi ô nào. Không chắc nút làm gì → không bấm, ghi vào tab README.
2. Chép nguyên văn (tiếng Anh như game), không tóm tắt, không dịch, không đoán. Không tìm thấy → ghi "không thấy" + đã tìm ở đâu.
3. Tab TIEN_DO tạo đầu tiên: tab | trạng thái | ghi chú. Phiên sau đọc TIEN_DO để làm tiếp.
4. Mỗi tab, ô A1: "R1 Luat — <đường dẫn menu>". Dòng 2: tiêu đề cột: Chủ đề | Đường dẫn | Nguyên văn.

CẦN CHÉP (mỗi nhóm 1 tab):
- SHELF_LIFE: mọi đoạn Info Center / (i) / bóng đèn nói về shelf life:
  - định nghĩa "shelf life (%)" trong hợp đồng khách và "attained shelf life";
  - game làm gì với sản phẩm không đủ shelf life khách đòi: hủy (obsolete), hay giao cho khách khác đòi thấp hơn, hay giao trễ;
  - obsolete được tính khi nào;
  - FIFO hay cách phân bổ hàng giữa các khách.
  Kèm thư "Shelf life explanation" ở Inbox nếu có.
- SERVICE_LEVEL: cách tính bonus / penalty khi SL đạt cao / thấp hơn mức hứa, có trần không. SL order lines / orders / pieces đo thế nào. Shortage rule (Proportional / Customer priority …) hoạt động thế nào.
- CONTRACT_INDEX: CI khách và CI NCC được tính thế nào; attained contract index; contract costs.
- SCORE_RANKING: Info Center > Score: cách tính điểm Team / 4 phòng; Weighted ROI; hạng cuối lấy thế nào. Trang Rankings: chép lại mọi bảng hiện được, mọi round có (top 5 + dòng đội mình), kể cả mục "Round score" từng phòng.
- CATEGORY_MANAGEMENT: bỏ / thêm SKU cho khách ảnh hưởng gì (doanh thu, CI, nhu cầu).
- PRODUCTION_PLANNING: production interval, frozen period, safety stock TP: Info Center nói gì về cách game lập kế hoạch và tuổi tồn.
- KHAC: mọi đoạn Info Center có số hoặc luật mà bạn thấy liên quan doanh thu / obsolete / tồn kho, chưa nằm ở các tab trên.

Sau mỗi tab: đếm số đoạn đã chép, cập nhật TIEN_DO. Cuối: tab README liệt kê đã xem những trang nào, trang nào không mở được.
```

---
