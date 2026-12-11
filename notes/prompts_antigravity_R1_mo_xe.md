# Cho Antigravity mổ xẻ Round 1 chính thức + tìm cách đội hạng 1 đạt 28,4% (11/12/2026)

Mình: ROI R1 **22,53%**, hạng 6. Đội hạng 1 (Team 13): **28,4%** [game, tab `R1_Ranking`].

Gồm 2 phần:
- **5 prompt cho Antigravity**: P0–P4, chạy trên repo. Antigravity chỉ đọc code và dữ liệu, ghi kết quả vào `review/`.
- **1 prompt K5 cho Claude in Chrome**: chép thêm từ game những luật còn là ẩn số. K5 không bắt buộc, nhưng nên chạy trước P3.

| Prompt | Chạy ở đâu | Làm gì | File kết quả |
|---|---|---|---|
| **K5** (nên chạy trước P3) | Claude in Chrome, 1 tài khoản bất kỳ | Chép Info Center về shelf life, service level, CI, score, ranking | Sheet "TFC Official R1 Luat" → `TFC Official R1 Luat.xlsx` |
| **P0** | Antigravity | Tự trích lại toàn bộ dữ liệu R1 từ Excel, đối chiếu với JSON của repo | `review/antigravity/r1_00_trich_du_lieu.md` |
| **P1** | Antigravity | Mổ xẻ R1: game vs model từng dòng, quyết định đúng / sai | `r1_01_mo_xe.md` |
| **P2** | Antigravity | Đội top đạt 28,4% bằng cách nào: tách khoảng cách, kiểm từng giả thuyết | `r1_02_doi_top.md` |
| **P3** | Antigravity | Phản biện phân tích của Claude Code (`OFFICIAL_R1_ANALYSIS.md` mục 9) và quy tắc hứa SL | `r1_03_phan_bien.md` |
| **P4** | Antigravity | Rút kinh nghiệm + luật cho R2 + dữ liệu còn thiếu | `r1_04_bai_hoc_R2.md` |

---

## A. Chuẩn bị (~10 phút)

1. **GitHub:** mọi PR đã merge (đến #47). Bản mới nhất nằm ở `main`.
2. **Antigravity:** mở thư mục repo, chạy ở Terminal:
   ```bash
   git checkout main
   ```
   ```bash
   git pull
   ```
   Chưa có repo thì clone như `notes/prompts_antigravity.md` mục A.3.
3. **Cài agent:**
   - Gemini mạnh nhất, mức suy nghĩ cao nhất, chế độ Planning.
   - Terminal để chế độ **hỏi trước khi chạy**.
   - Cho phép: `npm install`, `npm run verify`, `npx tsx ...`, script đọc Excel nó tự viết trong `review/`, và lệnh git ở câu nộp bài.
   - **Từ chối:** sửa file ngoài `review/`, `git push` lên `main`, mở trang game.
4. **Cách chạy:**
   - Dán P0 → P4 lần lượt, **trong cùng một cuộc trò chuyện**. Xong prompt này mới dán prompt sau.
   - Mỗi prompt phải ra 1 file trong `review/antigravity/`. Kiểm file có và không trống.
   - Cuộc trò chuyện dài quá, nó bắt đầu quên → mở cuộc mới, dán **câu mở lại** (mục C), rồi dán prompt tiếp theo.
5. **Có file K5** (`TFC Official R1 Luat.xlsx`): đặt vào `review_inputs/` (không commit) **trước khi dán P3**. Chưa có thì P3 vẫn chạy, nhưng ghi "thiếu dữ liệu" ở phần luật.
6. **Cuối mỗi prompt** đã gắn sẵn câu nộp bài. Antigravity đẩy `review/` lên nhánh `review/antigravity-r1-mo-xe`, không đụng `main` (mục F của `notes/prompts_antigravity.md`).

---

## B. Năm prompt Antigravity

### P0 — Trích lại dữ liệu R1 từ đầu, không tin JSON của repo

```text
Bạn là người phản biện độc lập cho repo này (web app mô phỏng game The Fresh Connection — TFC, vòng thi chính thức, Round 1 đã có kết quả). Trả lời tiếng Việt, câu ngắn, có số.

LUẬT (áp dụng cho mọi prompt sau):
- CHỈ ĐỌC. Chỉ tạo / sửa file trong review/. Không sửa src/, tests/, data/, notes/, scripts/. Không mở trang game.
- Mỗi số ghi nguồn: [game] = file Excel + tab + dòng/cột; [model] = lệnh đã chạy + kết quả; [suy luận] = bạn tự tính (ghi công thức). Thiếu số → ghi "thiếu dữ liệu". Không đoán, không lấy từ trí nhớ.
- Đơn vị: 1 round = 26 tuần. Số trong Excel đã là số thật (dấu chấm thập phân).

Bước 1. Đọc: HANDOFF.md, CLAUDE.md (mục 0, 2, 6), REVIEW_BRIEF.md, MODEL_GUIDE.md. Chưa đọc OFFICIAL_R1_ANALYSIS.md: tôi muốn bạn tự nhìn số trước, không bị neo theo kết luận của Claude Code.

Bước 2. npm install, rồi npm run verify. Báo số test pass / tổng. Sau đó git status. Nếu dist/, docs/, src/data/ bị đổi do verify thì git restore các file đó.

Bước 3. TỰ VIẾT script (Python openpyxl hoặc Node xlsx) trong review/antigravity/scripts/, đọc thẳng data/official/TFC_Official_R1_KQ.xlsx (47 tab). Trích ra review/antigravity/r1_data/ thành CSV gọn, mỗi nhóm 1 file:
  a. finance.csv: P&L R1 đủ dòng (R1_Finance), kèm R0 (R1_Finance_khac) để so.
  b. ranking.csv: R1_Ranking (top 5 ROI, hạng 4 phòng của mình) + R1_Results_benchmark (dải 80% đội cho 15 KPI) + R1_KPI (rangeStart / rangeEnd).
  c. customers.csv: 3 khách: CI hứa, CI đạt, SL pieces / order lines / orders, attained shelf life, doanh thu, thưởng; khách × SKU (R1_Sales_*, AN_Customer*, AN_Customer_Product).
  d. products.csv: 6 SKU: obsolete, stock weeks / value, SL, adherence, batches, start-up loss, MAPE (R1_SC_product, AN_Product).
  e. components.csv + suppliers.csv: 5 NL: NCC, CI, agreed vs thực tế reliability, rejection, purchase value, stock (R1_Pur_*, R1_SC_component, AN_Supplier*).
  f. ops.csv: dây chuyền (run / changeover / breakdown / unused / overtime), máy trộn, kho NL / TP / tank yard (R1_Ops_*).
  g. daily.csv + weekly.csv: R1_SC_daily, R1_Ops_warehousing_daily, R1_SC_weekly_demand.
  h. decisions.csv: mọi quyết định đã nộp từ 4 decision log.
  i. inbox_notes.txt: R1_Inbox + GHI_CHU_i nguyên văn.

Bước 4. Đối chiếu với src/data/official/round1_results.json (repo đã trích sẵn) và notes/round1_official_patch.json (bộ quyết định đã nộp). Ghi MỌI chỗ lệch, kể cả lệch làm tròn. Ghi các tab trong Excel mà JSON bỏ sót (có ích cho phân tích không?).

Bước 5. Kiểm nhanh tính nhất quán của số game:
  - Tổng con = dòng tổng (P&L, Investment, purchase value theo NCC, thưởng theo khách).
  - ROI = Operating profit / Investment.
  - Contracted revenue khách ÷ CI hứa = doanh thu gốc. Thưởng khách = ½ × (CI bảng tại SL đạt − CI bảng tại SL hứa) × doanh thu gốc? Bảng CI SL lấy ở src/data/official/round0.json → ciTables.sales.

Ghi review/antigravity/r1_00_trich_du_lieu.md:
- Kết quả verify.
- Danh sách CSV đã tạo (số dòng mỗi file).
- Bảng lệch Excel vs JSON.
- Kết quả kiểm nhất quán.
- 10 câu hỏi bạn muốn trả lời ở các bước sau.
Cuối trả lời: liệt kê file đã đọc / đã tạo.

<DÁN CÂU NỘP BÀI Ở MỤC D>
```

### P1 — Mổ xẻ Round 1: cái gì đúng, cái gì sai, sai bao nhiêu tiền

```text
Tiếp tục, cùng LUẬT như P0. Dùng CSV đã trích trong review/antigravity/r1_data/.

Bước 1. Đọc notes/round1_official_phuong_an.md (phương án R1 và lý do từng quyết định), ASSUMPTIONS.md mục 36–43, ROUND1_ANALYSIS.md + ROUND2_BACKTEST.md (bài học trial).

Bước 2. Chạy model với bộ quyết định đã nộp, 2 kiểu:
  (a) Số NCC ước lượng (đúng thứ đội thấy khi nộp):
      OFFICIAL=1 npx tsx scripts/eval.ts "$(cat notes/round1_official_patch.json)"
  (b) Số NCC thật: xem cách tests/backtest-official-r1.test.ts gán ciGame / reliabilityActual / rejectionActual từ round1_results.json. Viết script trong review/ làm giống vậy và in P&L.
  Chép nguyên kết quả. Model hiện đã hiệu chỉnh theo R1 (22,16% / 22,38% vs game 22,53%). Kết quả đội thấy KHI NỘP là 18,44% (model cũ).

Bước 3. Bảng P&L từng dòng: game R1 | model (b) | lệch | dòng nào lệch > €10k và vì sao (mắt xích nào trong src/model/).

Bước 4. Chấm TỪNG quyết định đã nộp (4 phòng, mọi ô khác R0). Mỗi quyết định ghi:
  - Lúc nộp đội kỳ vọng gì (trích file phương án).
  - Game cho thấy gì [game].
  - Đúng / sai / chưa rõ.
  - Ảnh hưởng ước tính bằng € và điểm ROI: chạy model đổi riêng ô đó về R0 hoặc về mức khác, dùng số NCC thật.
  Ít nhất phải có: 4 ca + SMED + speed + PM + training; số chỗ kho NL / TP + FTE; RM inspection; production interval + SS TP từng SKU; SS + lot size NL; đổi NCC PET / Orange / Vitamin C và agreed reliability, payment term NCC; SL hứa 92%, shelf life hứa 68%, payment term khách 1 tuần cho 3 khách.

Bước 5. Model lúc nộp (18,44%) bi quan hơn game 4 điểm. Liệt kê 5 chỗ model cũ sai nhiều tiền nhất. Với mỗi chỗ: lỗi đó làm đội ra quyết định khác đi thế nào (vd sợ obsolete → hạ shelf life; sợ SL trượt → hứa SL thấp).

Ghi review/antigravity/r1_01_mo_xe.md:
- Bảng P&L.
- Bảng chấm quyết định, xếp theo € ảnh hưởng.
- 5 lỗi model cũ → quyết định sai.
- Top 5 bài học, mỗi bài có số.

<DÁN CÂU NỘP BÀI Ở MỤC D>
```

### P2 — Đội hạng 1 đạt 28,4% bằng cách nào

```text
Tiếp tục, cùng LUẬT. Game KHÔNG cho xem quyết định của đội khác. Bạn chỉ có:
  - top 5 ROI;
  - hạng 4 phòng của mình (Sales 53, Ops 50, Purchasing 5, SC 48);
  - cách tính điểm từng phòng (cuối tab R1_Ranking);
  - dải 80% đội cho 15 KPI (R1_Results_benchmark: "start" = đầu kém, "end" = đầu tốt).
Mọi kết luận về đội top là [suy luận]. Phải ghi rõ độ chắc chắn (cao / vừa / thấp) và bằng chứng.

Bước 1. Tách khoảng cách 22,53% → 28,4%:
  - ROI = OP / Investment. Đội top cần thêm bao nhiêu OP nếu Investment như mình? Hoặc giảm bao nhiêu Investment nếu OP như mình?
  - So từng KPI với đầu dải: Gross margin (customer), SL order lines, shelf life customer, obsolete, stock products / components (tuần), delivery reliability NCC, rejection, flexible labor kho TP, plan adherence, capacity loss, overflow kho NL.
  - Đổi mỗi khoảng cách KPI thành € và điểm ROI, ghi công thức.
  - Lưu ý: đầu dải có thể là các đội khác nhau cho từng KPI. Đầu dải ROI = đúng ROI hạng 1.

Bước 2. Lập ít nhất 8 giả thuyết đội top làm khác mình. Gợi ý (tự thêm):
  - Hứa SL cao hơn.
  - Hứa shelf life cao hơn.
  - Payment term khách / NCC khác.
  - Tồn TP thấp hơn (SS, interval).
  - NCC khác (tin cậy hơn hay rẻ hơn).
  - Số ca / SMED / speed khác.
  - Kho NL / TP khác.
  - Trade unit / order deadline khác.
  - Promotion.
  - Bỏ bớt SKU ở category management.

Bước 3. Kiểm TỪNG giả thuyết bằng 2 cách:
  (a) Neo số game, không dùng model: giữ nguyên kết quả vận hành của mình, chỉ đổi phần hợp đồng theo bảng CI game (round0.json → ciTables.sales, ciTables.purchasing) và luật thưởng ½ / phạt 2× / trần phạt 0,30 CI (ASSUMPTIONS mục 34, 40).
      Ví dụ: hứa SL 93–99% từng khách với SL đạt thật [game] → doanh thu, ROI?
      Ví dụ: shelf life 68 → 70 / 73 / 75 / 80% → CI tăng bao nhiêu €?
  (b) Model: scripts/hindsight-official-r1.mts (leo đồi trên bộ quyết định đã nộp, số NCC thật; đọc đầu file để biết cách chạy). Chạy ít nhất:
      - slip 0.015
      - slip 0.015 x lockSL
      - slip 0.015 x ops
      - main 0.015 x ops
      Tự viết thêm script trong review/ cho các ô script không quét (NCC, payment term NCC, trade unit, deadline, category management).
  Mỗi giả thuyết ghi: điểm ROI có thể lấy được (game-neo / model), rủi ro, độ chắc chắn, bằng chứng từ dải KPI có ủng hộ không.

Bước 4. Ráp 2–3 "phương án đội top" khả dĩ nhất. Mỗi phương án:
  - bộ quyết định cụ thể;
  - ROI theo model;
  - ROI khi SL trượt 1,5 điểm (slipRoi trong scripts/eval.ts);
  - KPI dự kiến so với dải.
  Phương án nào khớp NHIỀU KPI đầu dải nhất (SL 99,36%, shelf life 92,62%, stock TP 2,14 tuần, obsolete 1,57%)?

Bước 5. Chỉ ra chỗ model KHÔNG đủ để trả lời (vd hủy hàng khi hứa shelf life cao; game có đẩy hàng già cho khách đòi shelf life thấp hơn không) và dữ liệu nào sẽ trả lời được.

Ghi review/antigravity/r1_02_doi_top.md:
- Bảng tách khoảng cách.
- Bảng giả thuyết, xếp theo điểm ROI.
- 2–3 phương án đội top.
- Chỗ model không trả lời được.

<DÁN CÂU NỘP BÀI Ở MỤC D>
```

### P3 — Phản biện phân tích của Claude Code

```text
Tiếp tục, cùng LUẬT. Giờ mới đọc OFFICIAL_R1_ANALYSIS.md (toàn bộ, nhất là mục 9: "Vì sao đội hạng 1 đạt 28,4%").
Nếu có file review_inputs/TFC Official R1 Luat.xlsx (chép Info Center từ game) thì đọc luôn.

Bước 1. So kết luận của Claude Code với P1–P2 của bạn. Chỗ nào giống, chỗ nào khác. Khác thì ai đúng, dùng số chứng minh.

Bước 2. Kiểm lại bằng script riêng của bạn từng con số trong mục 9:
  - bảng "SL hứa → ROI" (22,53 / 24,85 / 25,58 / 26,20 / 26,02 / 24,89; biết trước 26,92%);
  - +224k Gross margin ≈ 28,7%;
  - 118k CI mất do shelf life 75 → 68%;
  - bảng model 22,38 / 23,13 / 26,74 / 27,30 / 26,25%.
  Số nào không tái tạo được → ghi rõ.

Bước 3. Kiểm "quy tắc hứa SL": thưởng ½, phạt 2× → hứa ở mức xác suất trượt 1/3.
  - Chứng minh lại hoặc bác bỏ.
  - Trần phạt 0,30 CI và bảng CI không tuyến tính (dốc khác nhau theo đoạn) làm quy tắc đổi thế nào?
  - Mô phỏng: SL đạt ~ Normal(dự báo, σ) với σ = 1, 1,5, 2 điểm. Mức hứa tối ưu từng khách theo bảng CI thật là bao nhiêu? Hơn / kém "dự báo − 0,5 đến 1 điểm" bao nhiêu €?
  - Sai số dự báo SL khách của model là bao nhiêu? Lấy từ backtest: R1 official (tests/backtest-official-r1.test.ts), trial R1, R2 (ROUND1_BACKTEST.md, ROUND2_BACKTEST.md). Có lệch hệ thống theo khách không (SAVE luôn thấp hơn?).

Bước 4. Shelf life — ẩn số lớn nhất:
  - Info Center (nếu có file K5) nói gì về cách game xử lý hàng không đủ shelf life (hủy, hay giao cho khách khác)?
  - Dữ liệu R1 có manh mối không: attained shelf life từng khách × SKU, obsolete từng SKU, tuổi tồn theo ngày.
  - Model đang dùng shelf life CAO NHẤT trong các khách mua SKU (src/model/supplyChain.ts → allowedAge, sales.ts → requiredShelfLife). Đúng hay quá bi quan?
  - Đề xuất thí nghiệm R2 an toàn để đo.

Bước 5. Liệt kê mọi lỗi / thiếu sót bạn thấy trong mục 9 và trong scripts/hindsight-official-r1.mts.

Ghi review/antigravity/r1_03_phan_bien.md:
- Bảng đối chiếu kết luận.
- Bảng tái tạo số.
- Quy tắc hứa SL (đã kiểm).
- Shelf life.
- Lỗi phát hiện.

<DÁN CÂU NỘP BÀI Ở MỤC D>
```

### P4 — Rút kinh nghiệm và luật cho Round 2

```text
Tiếp tục, cùng LUẬT. Tổng hợp P0–P3.

Bước 1. Viết 10 bài học R1, xếp theo € ảnh hưởng. Mỗi bài: điều đã xảy ra [game] → vì sao (model cũ / cách đội ra quyết định) → luật áp dụng cho R2 (cụ thể, có ngưỡng số).

Bước 2. Checklist ra quyết định R2 cho từng VP (Purchasing / Operations / Sales / Supply Chain): 5–8 dòng mỗi VP. Mỗi dòng ghi ô game, cách chọn, ngưỡng. Riêng Sales: cách chọn SL hứa và shelf life từng khách.

Bước 3. Danh sách dữ liệu còn thiếu để lập phương án R2 tốt hơn, chia 3 nhóm:
  - đã có prompt trích: notes/prompts_trich_xuat_official_R1_KQ.md K1–K4, notes/prompts_antigravity_R1_mo_xe.md K5;
  - cần prompt mới: viết luôn nội dung cần chép, màn hình nào, nút nào được bấm;
  - không lấy được.

Bước 4. Những chỗ trong model nên sửa trước R2, xếp theo ưu tiên. Mỗi chỗ: bằng chứng, file:dòng, test cần thêm. KHÔNG tự sửa code: chỉ đề xuất, Claude Code sẽ làm.

Ghi review/antigravity/r1_04_bai_hoc_R2.md. Cuối trả lời: tóm tắt 10 dòng cho cả đội đọc.

<DÁN CÂU NỘP BÀI Ở MỤC D>
```

---

## C. Câu mở lại (khi phải mở cuộc trò chuyện mới)

```text
Bạn đang làm chuỗi phân tích Round 1 chính thức theo notes/prompts_antigravity_R1_mo_xe.md. LUẬT: chỉ đọc, chỉ ghi trong review/, mọi số có nguồn [game] / [model] / [suy luận], thiếu thì ghi "thiếu dữ liệu". Đọc lại các file đã làm trong review/antigravity/ (r1_00 … ) và CSV trong review/antigravity/r1_data/, rồi chờ prompt tiếp theo.
```

**Prompt phụ khi nó trả lời hời hợt:**

```text
Chưa đạt. Mỗi kết luận phải có số kèm nguồn ([game] tab+dòng, [model] lệnh+kết quả, [suy luận] công thức). Làm lại các mục thiếu số, rồi ghi đè file kết quả.
```

---

## D. Câu nộp bài (dán vào CUỐI mọi prompt P0–P4)

```text
KHI XONG — nộp kết quả lên GitHub, KHÔNG sửa gì khác:
1. git status: ngoài review/ ra KHÔNG được có file nào bị sửa. Có thì git restore file đó (dist/, docs/, src/data/ là file tự sinh khi chạy verify).
2. git switch review/antigravity-r1-mo-xe   (lần đầu chưa có nhánh: git switch -c review/antigravity-r1-mo-xe)
3. git add review/   (CHỈ thư mục review/; không git add . hay git add -A; không add review_inputs/)
4. git commit -m "Antigravity R1 mổ xẻ: <tên prompt>"
5. git push -u origin review/antigravity-r1-mo-xe
6. git switch main
Không push lên main, không mở / merge pull request, không xóa nhánh nào. Báo lại tên nhánh và danh sách file đã đẩy.
```

---

## E. K5 — Claude in Chrome chép luật còn là ẩn số (Sheet "TFC Official R1 Luat")

Chạy bằng Claude chat có trình duyệt (Claude in Chrome), **Opus 5.5, effort High**, 1 tài khoản bất kỳ. Tạo Google Sheet trống tên **"TFC Official R1 Luat"**, dán link vào chỗ `<DÁN LINK>`. Xong thì tải về `.xlsx`. Đặt vào `review_inputs/` cho Antigravity, và upload lên thư mục gốc repo cho Claude Code.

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

## F. Gửi lại Claude Code

Antigravity xong P4 thì nhắn Claude Code:
- *"Antigravity mổ xẻ R1 xong, kết quả ở nhánh review/antigravity-r1-mo-xe, kiểm như mọi lần"*.
- Có file K5 thì upload `TFC Official R1 Luat.xlsx` lên thư mục gốc repo và nói kèm.

Claude Code sẽ:
1. Đọc nhánh review.
2. Trả lời từng phát hiện: đồng ý thì sửa (có test), không đồng ý thì phản bác bằng số.
3. Đưa luật mới (nếu K5 có) vào `ASSUMPTIONS.md`.
