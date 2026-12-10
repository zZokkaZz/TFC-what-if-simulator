# Cho Antigravity (Gemini) kiểm định model + phương án R1 — hướng dẫn A–Z và 5 prompt

> Viết 07/12/2026. Antigravity đọc `REVIEW_BRIEF.md` (thư mục gốc repo) trước tiên. Mọi prompt yêu cầu CHỈ ĐỌC, ghi kết quả vào `review/antigravity/`.

## A. Chuẩn bị (làm 1 lần, ~15 phút)

1. **GitHub:** merge các PR đang mở của nhánh `claude/beautiful-fermat-amd1n1` (PR lệnh 2 + PR hướng dẫn này) vào `main`. Nhờ vậy bản mới nhất nằm ở `main`.
2. **Máy tính:** cài Git và Node.js bản LTS (20 trở lên), cài Antigravity, đăng nhập Google.
3. **Lấy repo:** trong Antigravity mở Terminal, chạy:
   ```bash
   git clone https://github.com/zZokkaZz/TFC-what-if-simulator.git
   ```
   - Repo private: Git sẽ hỏi đăng nhập GitHub. Chọn đăng nhập qua trình duyệt.
   - Đã clone từ trước: vào thư mục repo, chạy `git checkout main && git pull`.
   - Sau đó File → Open Folder → chọn thư mục `TFC-what-if-simulator`.
4. **Đặt file không nằm trong repo** (đã chặn commit, không lên GitHub):
   - Tạo thư mục `review_inputs/` trong thư mục repo.
   - Giải nén file zip mentor "Sharing VSCC Từ A-Z" vào `review_inputs/mentor_zip/`. File chữ đã có sẵn trong `notes/mentor-sharing/`; zip thêm ảnh PNG và PDF.
   - File Excel của đội `TFC_Model_R0_-_R1.xlsx` đã có sẵn trong repo (`notes/team_excel/`), không cần copy. Mọi file Excel dữ liệu game (`data/`, `data/official/`) cũng về cùng `git pull`.
5. **Cài đặt agent:**
   - Model: Gemini mạnh nhất có, mức suy nghĩ cao nhất.
   - Chế độ: Planning (lập kế hoạch trước khi làm).
   - Terminal: để chế độ hỏi trước khi chạy lệnh (không auto). Khi nó xin chạy `npm install`, `npm run verify`, `npx tsx scripts/...` thì cho phép.
   - **Từ chối** mọi lệnh sửa file ngoài `review/`, lệnh `git commit` / `git push`, mở trang game, chạy file `.py` trong zip.
6. **Cách chạy prompt:**
   - Dán lần lượt 5 prompt dưới đây trong **cùng một cuộc trò chuyện**. Xong prompt này mới dán prompt sau.
   - Mỗi prompt bắt nó ghi file. Kiểm file đó có trong `review/antigravity/` và không trống.
   - Nó trả lời quá ngắn, hoặc ghi "đã kiểm" mà không có số / file:dòng → dán prompt phụ ở mục C.
   - Cuộc trò chuyện quá dài, nó bắt đầu quên → mở cuộc mới, dán câu mở đầu ở mục C rồi dán prompt tiếp theo.
7. **Xong 5 prompt:** gửi Claude Code cả thư mục `review/antigravity/` (upload các file .md). Claude sẽ trả lời từng phát hiện: đồng ý và sửa (có test), hoặc phản bác bằng số.

**Vì sao 5 lần:** mỗi lần một phạm vi hẹp, có danh sách việc cụ thể và file đầu ra, để model không lướt qua. Thứ tự đi từ "hiểu hiện tại" → "lịch sử trial" → "mentor" → "soi code" → "phản biện quyết định". Lần 5 dùng kết quả 4 lần trước nên không được đảo.

## B. Năm prompt

### Prompt 1 — Hiểu bản mới nhất + kiểm dữ liệu official

```text
Bạn là người phản biện độc lập cho repo này (web app mô phỏng game The Fresh Connection, vòng thi chính thức). Trả lời tiếng Việt.

LUẬT: CHỈ ĐỌC. Không sửa bất kỳ file nào ngoài thư mục review/. Không git commit/push. Không mở trang game. Không chạy file .py trong review_inputs/. Mọi số phải ghi nguồn [game] (file Excel + tab + dòng), [model] (lệnh đã chạy), [suy luận]. Không đoán số.

Bước 1. Đọc hết, theo thứ tự: REVIEW_BRIEF.md, HANDOFF.md, CLAUDE.md, ASSUMPTIONS.md mục 30–37, MODEL_GUIDE.md, notes/round1_official_phuong_an.md, notes/kiem_dinh_doc_lap.md.

Bước 2. Chạy: npm install, rồi npm run verify. Báo số test pass/tổng. Rồi chạy:
OFFICIAL=1 npx tsx scripts/eval.ts "$(cat notes/round1_official_patch.json)"
Chép nguyên kết quả.

Bước 3. Kiểm dữ liệu official, tự đọc file Excel bằng script của bạn trong review/ (Python openpyxl hoặc Node xlsx):
- data/official/TFC_Official_R0.xlsx và TFC_Official_R1.xlsx.
- So ít nhất 30 số quan trọng với src/data/official/round0.json: P&L R0 (Finance), SL / CI / penalty 3 khách, kết quả 5 NCC (reliability, rejection, purchase value), dây chuyền (run, changeover, breakdown, overtime, adherence), kho NL/TP, obsolete 6 SKU, bảng CI Negotiate (SL, shelf life, payment term) cho khách và NCC.
- Ghi mọi chỗ lệch, kể cả lệch làm tròn.

Bước 4. Kiểm bảng điền game (mục 8 của file phương án) so với patch notes/round1_official_patch.json và tên SKU trong round0.json (meta.skuNames). Ghi mọi chỗ tên SKU / ô dễ nhập nhầm.

Bước 5. Tóm tắt bằng lời của bạn (không chép): model tính ROI qua những mắt xích nào, phương án R1 đổi gì, ROI kỳ vọng dựa vào giả định nào nhiều nhất.

Ghi tất cả vào review/antigravity/01_hien_trang_va_du_lieu.md, gồm: kết quả verify, bảng đối chiếu số (giá trị Excel | giá trị json | khớp?), lỗi bảng điền, tóm tắt, danh sách câu hỏi bạn muốn kiểm ở các bước sau. Cuối trả lời: liệt kê file đã đọc và file đã tạo.
```

### Prompt 2 — Học từ 2 round trial: model đã sai ở đâu

```text
Tiếp tục vai người phản biện, cùng LUẬT như trước (chỉ đọc, chỉ ghi vào review/, số phải có nguồn).

Mục tiêu: rút bài học từ 2 round trial để biết model hay sai kiểu gì, rồi xem vòng chính thức có lặp lại không.

Bước 1. Đọc: ROUND1_ANALYSIS.md, ROUND1_BACKTEST.md (nhất là mục 6, 7, 9), ROUND2_BACKTEST.md, notes/round2_bien_ban.md, ASSUMPTIONS.md mục 18–29, tests/backtest-r1.test.ts, tests/backtest-r2.test.ts.

Bước 2. Tự đọc số game thật trong data/TFC_Round0.xlsx, data/TFC_Round1.xlsx (tab R1_*), data/TFC_Round2.xlsx (tab R2_*), data/TFC_Analysis_R-2_R2.xlsx. Lập bảng R0 → R1 → R2 trial cho: ROI, OP, Investment, SL từng khách và từng SKU, phạt/thưởng từng khách, plan adherence, overtime, breakdown, changeover, obsolete, availability NL, reliability NCC (hứa vs thực), tồn kho, giờ công kho.

Bước 3. Từ bảng đó, tự ước lượng (không dùng số trong file .md của đội, tự tính từ Excel):
a) SL khách tăng bao nhiêu điểm khi plan adherence tăng 1 điểm (R0→R1, R1→R2). Có những thay đổi nào khác cùng lúc làm nhiễu?
b) Luật phạt: penalty thật vs "2 × hụt CI theo bảng" và vs "1 × hụt". Thưởng khi vượt SL hứa: phẳng hay ½ độ tăng CI?
c) Reliability thực tế so với cam kết khi hạ / nâng cam kết, khi đổi NCC mới.
d) Obsolete theo tuổi tồn / production interval.
e) Mỗi lần model dự báo (lúc nộp) lệch game bao nhiêu, lệch về phía lạc quan hay bi quan, vì mắt xích nào.

Bước 4. So các hệ số model đang dùng ở src/model/assumptions.ts (capacitySlopeB/C, customerShortageExp, salesPenaltyCiMultiplier, salesBonusCiShare, reliabilityRaiseFactor, obsolete...) với ước lượng của bạn. Chỗ nào hệ số được "chỉnh cho khớp" với quá ít điểm dữ liệu (overfit)?

Ghi vào review/antigravity/02_bai_hoc_trial.md: bảng số trial (có nguồn tab/dòng), ước lượng của bạn, bảng "hệ số model | giá trị | bằng chứng trial | bạn đánh giá: hợp lý / yếu / sai", và 5 bài học quan trọng nhất cho vòng chính thức.
```

### Prompt 3 — File zip mentor: họ nói gì, đội đã bỏ sót gì

```text
Tiếp tục, cùng LUẬT (chỉ đọc; không chạy file .py, không mở trang game).

Đây là tài liệu của mentor VSCC NĂM TRƯỚC (kịch bản có thể khác năm nay). Mục tiêu: hiểu thật kỹ họ nói gì, đối chiếu với model và phương án R1 của đội.

Bước 1. Đọc toàn bộ:
- notes/mentor-sharing/*.md, file .csv, file .html. File chính: "TFC Public Sharing ...md", "Basic", "Constrained Capacity", "Supply Chain Risk Management", "Strategy Segmentation", "Multi-channel", "Logistics Footprint".
- Ảnh PNG và PDF trong review_inputs/mentor_zip/. Xem từng ảnh, mô tả ảnh chứa bảng/công thức/số gì.
- Đọc file .py chỉ để hiểu họ lấy dữ liệu gì, TUYỆT ĐỐI không chạy.

Bước 2. Đọc phân tích của đội: notes/mentor_sharing_phan_tich.md, notes/mentor_buoi_trao_doi_phan_tich.md.

Bước 3. Lập bảng "ý mentor": mỗi dòng gồm
- Ý mentor (trích nguyên văn ngắn + file/ảnh).
- Áp dụng năm nay không (vì sao).
- Model đang làm gì ở chỗ đó (file:dòng).
- Đội đã kiểm bằng số chưa.
- Bạn đánh giá: đội hiểu đúng / hiểu sai / bỏ sót.
Đặc biệt soi: luật phạt/thưởng SL theo CI, chiến lược SL hứa, production interval và mẻ trộn, frozen period, safety stock theo CV nhu cầu, lot size NL, chọn NCC (free capacity, certification), số ca và utilization dây chuyền, kho (+20%), payment terms.

Bước 4. Mentor có khuyên gì mà phương án R1 (notes/round1_official_phuong_an.md mục 8) đang làm ngược lại không? Mỗi chỗ: lý do của đội có đứng vững không.

Ghi vào review/antigravity/03_mentor.md: bảng ý mentor, danh sách "đội bỏ sót / hiểu sai", danh sách "phương án làm ngược mentor" kèm đánh giá.
```

### Prompt 4 — Soi model: lỗi code, công thức, mắt xích yếu

```text
Tiếp tục, cùng LUẬT. Được viết và chạy script riêng trong review/ (import từ src/ và scripts/), KHÔNG sửa code gốc.

Dùng kết quả 3 file review/antigravity/01–03 làm đầu vào.

Bước 1. Đọc code model đầy đủ: src/model/simulate.ts, ops.ts, supplyChain.ts, sales.ts, purchasing.ts, finance.ts, anchor.ts, calibration.ts, assumptions.ts, rules.ts, ciLookup.ts. Vẽ (bằng chữ) chuỗi từ quyết định → SL → phạt/thưởng → ROI và chuỗi chi phí.

Bước 2. Tìm lỗi code: sai đơn vị (tuần/ngày/năm/round, chia 2 chi phí năm), sai dấu, cộng trùng, cache sai, làm tròn, nội suy/ngoại suy bảng CI, neo R0 tạo kết quả phi vật lý khi quyết định đi xa R0 (lỗi kiểu "overflow kho" đã sửa ở ASSUMPTIONS 37 — tìm thêm chỗ tương tự). Mỗi lỗi: file:dòng, script tái hiện trong review/, số đúng vs số model.

Bước 3. Kiểm 13 chỗ yếu ở REVIEW_BRIEF.md mục 5, nhất là:
- #1 độ dốc SL theo adherence: chạy lại phương án với capacitySlopeB 0,1 / 0,25 / 0,5 (dùng scripts/robustness.ts hoặc script của bạn đổi COEFFS tạm thời TRONG BỘ NHỚ).
- #6 offset cỡ đơn với lot 0,3 tuần.
- #7 thời vụ kho TP khi FTE 5 → 3.
- #11 giờ PM nằm ở breakdown hay changeover.
Mỗi chỗ: model đang tính gì, bằng chứng nào, ROI đổi bao nhiêu nếu giả định khác.

Bước 4. Đối chiếu bảng tính notes/team_excel/TFC_Model_R0_-_R1.xlsx (model Excel của đội, cùng bộ quyết định, ra ROI −19,4%) với web (18,5%). Tự lập cầu nối chênh lệch từng bước. Với mỗi giả định khác nhau, bên nào có bằng chứng tốt hơn (dữ liệu trial / Info Center trong data/official/*.xlsx tab *_luat, *_InfoCenter).

Bước 5. Chạy OFFICIAL=1 npx tsx scripts/sensitivity.ts 2 và scripts/robustness.ts trên patch R1. Có ô nào ROI nhạy bất thường, hoặc "lợi mà không có chi phí" không?

Ghi vào review/antigravity/04_model.md: danh sách lỗi (chắc chắn / nghi ngờ), bảng 13 chỗ yếu với kết luận, cầu nối Excel ↔ web, các script đã viết.
```

### Prompt 5 — Phản biện quyết định R1 + kết luận

```text
Bước cuối, cùng LUẬT. Dùng toàn bộ review/antigravity/01–04.

Bước 1. Với từng quyết định trong notes/round1_official_phuong_an.md mục 8 (4 phòng), trả lời:
- Lợi ích đến từ mắt xích nào.
- Mắt xích đó đã kiểm hay chưa.
- Nếu giả định sai thì thiệt bao nhiêu.
Đặc biệt:
- 4 ca vs 3 ca vs 5 ca.
- SL hứa 92 vs 91 vs 90 (vách khi SL thật thấp hơn model).
- Đổi 3 NCC (Transparant, Squeeze, C Plus Plus) và hạ cam kết reliability 5 điểm.
- Lot NL 0,3 tuần, kho NL 750 chỗ, FTE kho 2 / 3.
- Shelf life 68/65, payment term khách 1 tuần, NCC 8 tuần.
- Production interval 4–15 ngày, SS TP.
- 3 thí nghiệm E3b, E5, E6.

Bước 2. Đề xuất phương án thay thế nếu bạn tin có cái tốt hơn: chạy bằng OFFICIAL=1 npx tsx scripts/eval.ts (patch JSON) và scripts/robustness.ts. Báo ROI chính / thận trọng / SL trượt 2 / tệ nhất / bi quan kết hợp, so với phương án chốt. Không đề xuất gì chưa chạy số.

Bước 3. Theo bạn, ROI thật của phương án nằm trong khoảng nào, xác suất SL thật thấp hơn model ≥ 4 điểm là bao nhiêu và vì sao.

Bước 4. Liệt kê việc cần kiểm trong game trước khi nộp (chỉ đọc / Calculate trong Negotiate) để giảm rủi ro.

Ghi vào review/antigravity/05_ket_luan.md:
- 10 phát hiện quan trọng nhất, xếp theo điểm ROI ảnh hưởng, mỗi cái có nhãn: lỗi chắc chắn / bằng chứng ngược / chưa kiểm được / ý kiến.
- Bảng quyết định: giữ / đổi (kèm số).
- Khoảng ROI tin cậy.
- Checklist trước khi nộp.
Viết sao cho người không đọc code hiểu được.
```

## C. Prompt phụ khi cần

Nó trả lời hời hợt:

```text
Câu trả lời trên thiếu bằng chứng. Với mỗi kết luận, thêm: file:dòng hoặc tab:dòng Excel, lệnh đã chạy và kết quả. Kết luận nào chưa có bằng chứng thì ghi rõ "chưa kiểm". Làm lại phần còn thiếu và cập nhật file review tương ứng.
```

Mở cuộc trò chuyện mới giữa chừng:

```text
Bạn đang làm phản biện độc lập cho repo này theo REVIEW_BRIEF.md và notes/prompts_antigravity.md. Đọc 2 file đó và mọi file đã có trong review/antigravity/ trước, rồi làm prompt tiếp theo dưới đây. LUẬT giữ nguyên: chỉ đọc, chỉ ghi vào review/.
```

## D. Gửi lại cho Claude Code

Upload các file `review/antigravity/*.md` (và script trong `review/` nếu có) vào phiên Claude Code, kèm câu:

```text
Đây là phản biện độc lập của Antigravity. Đọc REVIEW_BRIEF.md rồi các file này. Với từng phát hiện: kiểm lại bằng số, nói rõ đồng ý hay không và vì sao. Lỗi chắc chắn thì sửa kèm test, giả định thì hỏi tôi trước. Báo ngắn gọn ROI phương án thay đổi thế nào.
```

## E. Lần 2 (09/12) — 2 prompt kiểm sâu, chạy ở 2 cuộc trò chuyện riêng

Lần 1 và Prompt 1 lần 2 đã kiểm xong (`notes/phan_bien_antigravity_ketqua.md`); phương án chốt hiện hành **09/12** (PET Transparant): `notes/round1_official_patch.json`. Lần 2 không lặp lại việc cũ. Các prompt độc lập: mỗi prompt **1 cuộc trò chuyện mới** (chạy song song được). Kết quả ghi vào `review/antigravity2/`.

- Prompt 1 (logic model + test): đã chạy 09/12, đã kiểm.
- Prompt 2 (chuỗi logic + bài học round trước): kiểm phương án chốt 09/12 theo chuỗi nhân quả.
- **Prompt 3 (tự tối ưu, cố đánh bại phương án chốt):** chạy song song với Prompt 2.

**Chuẩn bị (dán trước, ở 1 cuộc bất kỳ):**

```text
Chỉ làm đúng các việc sau: (1) git restore dist/index.html docs/index.html src/data (bỏ file tự sinh lần trước; KHÔNG đụng review/ và review_inputs/); (2) git checkout main && git pull; (3) npm install && npm run verify; (4) báo: git log --oneline -3 (phải thấy commit "Sửa phí vận chuyển FTL"), số test pass/tổng (phải 557/557 hoặc hơn), có file notes/round1_official_patch_0712.json không, và dòng "name" đầu tiên trong notes/round1_official_patch.json (phải có "09/12"). Không sửa gì khác.
```

### Prompt 1 — Logic model và chất lượng test

```text
Bạn là người kiểm định độc lập lần 2 cho repo này (web app mô phỏng game The Fresh Connection, vòng chính thức). Trả lời tiếng Việt.

LUẬT: CHỈ ĐỌC repo. Chỉ tạo file trong review/antigravity2/. Không git commit/push, không mở trang game, không chạy file .py trong review_inputs/. Muốn thử sửa code để kiểm thì làm trong bản sao riêng: git worktree add ../tfc-mutants (xong việc: git worktree remove ../tfc-mutants), KHÔNG sửa thư mục chính. Mọi số ghi nguồn [game] (file + tab + dòng), [model] (lệnh đã chạy), [suy luận]. Mỗi kết luận phải có lệnh tái hiện.

Đọc trước: REVIEW_BRIEF.md, notes/phan_bien_antigravity_ketqua.md (phát hiện nào đã sửa / đã bị dữ liệu bác bỏ — không nêu lại trừ khi có bằng chứng MỚI), MODEL_GUIDE.md, ASSUMPTIONS.md mục 30–38, rồi toàn bộ src/model/*.ts và tests/*.ts.

Phần A — Logic từng công thức (src/model/):
1. Đơn vị: ngày lịch / ngày làm việc (FAQ: 1 tuần = 5 ngày làm việc), tuần, năm → round (× 0,5), giờ/tuần. Dấu (+/−), cộng trùng, bỏ sót dòng P&L.
2. Bất biến phải đúng — viết script kiểm trong review/antigravity2/:
   - Baseline official và trial: mọi số = đúng sheet.
   - P&L: Realized revenue − COGS − Indirect = OP; ROI = OP / Investment, ở ≥ 20 kịch bản ngẫu nhiên hợp lệ.
   - Phương án chốt (notes/round1_official_patch.json): tính tay lại (không gọi simulate) các dòng theo luật: lương ca, phí chỗ kho, SMED / speed / training, phí vận chuyển từng NCC (có 10,5% phí hành chính), tank yard, Payment terms (phải thu − phải trả), CI cộng dồn từ bảng Negotiate. Lệch > 2% so với model thì báo.
3. Quét liên tục / đơn điệu: với phương án chốt, quét từng ô quyết định trên toàn khoảng game cho phép. Báo mọi chỗ:
   - Nhảy bậc bất thường (ROI đổi > 1 điểm giữa 2 giá trị liền kề).
   - Đổi chiều vô lý (ví dụ thêm chỗ kho mà overflow tăng, thêm FTE mà thời vụ tăng, SS cao hơn mà availability giảm, lead time dài hơn mà rủi ro giảm).
   - "Lợi không có chi phí" mới.
4. Neo R0 (anchor.ts, các cell/ratio): tìm chỗ neo tỷ lệ cho kết quả phi vật lý khi quyết định đi xa R0 (giống lỗi overflow đã sửa 03/12).

Phần B — Chất lượng bộ test (tests/):
1. Mỗi file test: kiểm cái gì, ngưỡng bao nhiêu, ngưỡng có quá rộng không, test nào gần như luôn xanh.
2. Kiểm đột biến (trong worktree ../tfc-mutants): làm ít nhất 15 đột biến, mỗi lần 1 thay đổi, chạy npx vitest run, ghi test nào bắt được. Ví dụ:
   - bỏ × 1,105 phí vận chuyển; đổi /7 thành /5 trong componentRisk; đảo dấu thưởng;
   - bỏ cận dưới overflow; capacitySlopeB 0,5 → 0,4; customerShortageExp 1,4 → 1,2;
   - salesPenaltyCiMultiplier 2 → 1,8; bỏ neo SAVE; obsoleteAgeSpreadScale 4 → 5;
   - bỏ fgDailyAmplitudeWeight; bỏ chi phí training; payment term NCC tính theo ngày lịch;
   - bỏ hệ số flexProductivity; đổi thứ tự ưu tiên ciGame / bảng CI; bỏ vòng sản xuất bù hàng hủy.
   Đột biến nào KHÔNG test nào bắt → lỗ hổng. Đề xuất test mới: viết mã trong review/antigravity2/ đề xuất, không chép vào tests/.

Phần C — Kết luận:
- Danh sách lỗi theo nhãn: lỗi code chắc chắn / bất biến sai / lỗ hổng test / ý kiến.
- Mỗi lỗi: file:dòng, lệnh tái hiện, số đúng vs số model, ảnh hưởng ROI phương án chốt (chạy OFFICIAL=1 npx tsx scripts/eval.ts "$(cat notes/round1_official_patch.json)" trên worktree đã sửa).
- Ghi vào review/antigravity2/A_model_va_test.md. Không đọc lướt: nếu chưa đủ thời gian cho phần nào, ghi rõ "chưa làm" thay vì đoán.
```

### Prompt 2 — Chuỗi logic (logic chain) và bài học các round trước

```text
Bạn là người kiểm định độc lập lần 2 cho repo này (web app mô phỏng game The Fresh Connection, vòng chính thức). Trả lời tiếng Việt.

LUẬT: CHỈ ĐỌC repo. Chỉ tạo file trong review/antigravity2/. Không git commit/push, không mở trang game, không chạy file .py trong review_inputs/. Mọi số ghi nguồn [game] (file + tab + dòng), [model] (lệnh đã chạy), [suy luận]. Không đề xuất gì mà chưa chạy số.

Đọc trước: REVIEW_BRIEF.md, notes/phan_bien_antigravity_ketqua.md (cả lần 1 và lần 2; đừng lặp lại phát hiện đã sửa / đã bị bác bỏ trừ khi có bằng chứng MỚI), notes/round1_official_phuong_an.md (mục 0–10: phương án chốt 09/12 và 15 phương án so sánh), notes/round1_official_patch.json, ASSUMPTIONS.md mục 18–39, ROUND1_BACKTEST.md, ROUND2_BACKTEST.md, notes/round2_bien_ban.md, notes/mentor_sharing_phan_tich.md.

Phần A — Bản đồ chuỗi nhân quả:
Với MỖI ô quyết định của 4 phòng, vẽ (bằng chữ) chuỗi tới từng dòng P&L / Investment / ROI. Mỗi mắt xích gắn 1 nhãn:
- [luật]: trích nguyên văn Info Center / Inbox trong data/official/*.xlsx (tab *_luat, R0_InfoCenter, GHI_CHU_*).
- [hiệu chỉnh]: hệ số nào trong src/model/assumptions.ts, hiệu chỉnh trên round nào.
- [giả định]: chưa có bằng chứng.
Tìm luật trong Info Center / Inbox official mà model CHƯA dùng (liệt kê kèm trích dẫn, đánh giá ảnh hưởng).

Phần B — Kiểm chuỗi bằng 3 round trial + official R0 (tự đọc Excel trong data/, không chép số từ file .md):
1. Bảng "hướng tác động": mỗi quyết định đội đã đổi giữa trial R0 → R1 → R2. Game di chuyển KPI theo hướng nào, model dự đoán hướng nào, độ lớn lệch bao nhiêu.
2. Chạy lại dự báo "lúc nộp" (không biết số NCC thật: round1Inputs / round2Inputs với gameSupplierActuals false) và "biết số thật" (true) cho trial R1, R2. Tách sai số ROI theo từng chuỗi: SL / phạt-thưởng, mua NL, dây chuyền, kho, tồn, Payment terms.
3. Thử ngoài mẫu: hệ số nào chỉ hiệu chỉnh trên đúng round dùng để kiểm (khớp vì đã chỉnh cho khớp)? Ước lượng sai số thật nếu dự báo round sau.
4. Official R0: luật phạt ×2 khớp Super / Convi nhưng SAVE cần neo 0,77. Thử tìm giải thích khác cho SAVE (theo đơn hàng / dòng đơn, trần phạt, cơ cấu SKU…) bằng số thật.

Phần C — Áp vào phương án chốt (notes/round1_official_patch.json):
1. Với 6 chuỗi nặng nhất: năng lực → SL; thưởng ½; obsolete theo tuổi tồn; phí vận chuyển + Tank / tank yard; giờ kho TP 3 FTE; Payment terms âm. Mỗi chuỗi: khoảng giá trị hợp lý theo bằng chứng, ROI tương ứng (chạy scripts/robustness.ts hoặc script riêng đổi COEFFS tạm thời trên structuredClone dữ liệu).
2. Xác suất SL thật thấp hơn model ≥ 3 và ≥ 4 điểm, kèm lập luận định lượng từ sai số trial.
3. So với 15 phương án ở mục 5 file phương án: theo chuỗi logic và bằng chứng trial, phương án nào đáng tin hơn bản chốt, phương án nào model đang đánh giá quá cao? Chạy OFFICIAL=1 npx tsx scripts/eval.ts và scripts/robustness.ts cho mọi đề xuất. (Việc tự tìm phương án mới bằng tối ưu do Prompt 3 làm; ở đây chỉ đề xuất nếu chuỗi logic chỉ ra rõ.)

Phần D — Kết luận: 10 phát hiện quan trọng nhất xếp theo điểm ROI ảnh hưởng, nhãn (bằng chứng ngược / chưa kiểm được / luật bị bỏ sót / ý kiến), khoảng ROI tin cậy cho phương án chốt, và việc cần kiểm trong game trước khi nộp. Ghi vào review/antigravity2/B_logic_chain_va_round_truoc.md. Viết sao cho người không đọc code hiểu được. Phần nào chưa làm kịp: ghi rõ "chưa làm".
```

### Prompt 3 — Tự tối ưu, cố đánh bại phương án chốt 09/12

```text
Bạn là người kiểm định độc lập lần 2. Nhiệm vụ: TỰ TÌM phương án Round 1 chính thức tốt nhất trên model hiện tại và cố đánh bại phương án chốt 09/12. Trả lời tiếng Việt.

LUẬT: CHỈ ĐỌC repo; KHÔNG sửa src/, tests/, scripts/, notes/. Script của bạn đặt trong review/antigravity2/ (import từ ../../src và ../../scripts). Không git commit/push, không mở trang game, không chạy file .py trong review_inputs/. Mọi số ghi nguồn [game] (file + tab + dòng), [model] (lệnh đã chạy), [suy luận]. Lệnh dưới viết kiểu bash; PowerShell thì đặt $env:OFFICIAL='1' trước npx.

Đọc trước: REVIEW_BRIEF.md; notes/round1_official_phuong_an.md (mục 0–10: phương án chốt, 15 phương án so sánh, 20 giả định chưa kiểm); notes/round1_official_patch.json; notes/phan_bien_antigravity_ketqua.md (lần 1 và lần 2); scripts/eval.ts; scripts/optimize-official.ts (đọc kỹ phần ràng buộc đầu file); scripts/robustness.ts; ASSUMPTIONS.md mục 30–39.

Phần A — Ràng buộc. Dùng đúng ràng buộc chế độ an toàn (safe=1, margin=1.5) của scripts/optimize-official.ts, gọi lại hàm evaluate trong file đó để kiểm:
- Ô khóa giữ R0: máy trộn, dây chuyền, SL type, promotional pressure, promotion horizon. Giữ R0: order deadline, frozen period, shortage rule, trade unit khách (model chưa tính đủ tác động).
- Giới hạn game: production interval số nguyên 1–15 ngày, SS TP 0–8 tuần, lot NL ≥ 0,2 tuần.
- Quality NL không thấp hơn R0; hạ agreed reliability tối đa 5 điểm so với gốc của NCC.
- CI mọi hợp đồng phải lấy từ bảng Negotiate (kết quả không được có ciBasis "estimate" hay ciStale).
- Số chỗ kho NL / TP ≥ 1,2 × tồn trung bình; SL hứa ≤ SL thận trọng − 1,5 điểm.
Muốn nới ràng buộc nào thì đề xuất RIÊNG, kèm lý do và số, không trộn vào kết quả chính.
Cách gọi: import { evaluate, patchOf } from '../../scripts/optimize-official' (import không tự chạy tìm kiếm) và chạy script của bạn kèm tham số dòng lệnh safe=1 margin=1.5 obj=robust (evaluate đọc tham số từ dòng lệnh). Lưu ý: bản chốt nằm sát biên kho TP (1450 chỗ, 1,2 × tồn TB = 1452) nên evaluate loại nó chỉ vì thiếu 2 chỗ — khi lấy bản chốt làm mốc, dùng số của robustness() (bản 1460 chỗ: ROI 18,45%, gần như bằng).

Phần B — Tìm kiếm thật kỹ (không chỉ chạy lại bộ tối ưu có sẵn):
1. Bộ tối ưu có sẵn, nhiều seed, nhiều mục tiêu: OFFICIAL=1 npx tsx scripts/optimize-official.ts obj=robust safe=1 margin=1.5 seed=<n> restarts=30 out=review/antigravity2/opt_<n>.json. Ít nhất 8 seed với obj=robust, 4 seed obj=cons, 4 seed obj=main; thêm vài lượt start=notes/round1_official_patch.json.
2. Tự viết cách tìm khác trong review/antigravity2/ (ví dụ simulated annealing, quét lưới tổ hợp, tối ưu từng khối rồi ghép). Mục đích: tìm vùng leo đồi bỏ sót, nơi phải đổi 2–3 ô CÙNG LÚC mới thấy lời (đã từng có: Squeeze giao Tank + hạ kho NL 750 → 500).
3. Quét có hệ thống các lựa chọn rời rạc: mọi NCC của từng nguyên liệu × trade unit × transport × window × payment × reliability có trong bảng CI; số ca 3/4/5 × PM × training × SMED × speed; SL hứa 90–93 từng khách; shelf life; payment term khách. Mỗi tổ hợp NCC phải chỉnh lại SS / lot của nguyên liệu đó rồi mới so.

Phần C — Chống lạc quan, bắt buộc cho top 5:
1. Chạy robustness: ROI chính, thận trọng, SL trượt 1 / 2 / 3 điểm, tệ nhất trong 20 giả định, bi quan kết hợp (import robustness() từ scripts/robustness.ts).
2. Phân rã: trả từng ô (và từng nhóm ô) về giá trị của phương án chốt, đo ô nào mang lời. Ô nào mang > 0,3 điểm: chỉ ra chuỗi nhân quả, nhãn [luật] / [hiệu chỉnh] / [giả định], và nói rõ có phải "lợi ảo" không (do neo R0, hoặc do chỗ model chưa mô hình: order deadline, frozen period, quality nước ép → hàng lỗi, hạn dùng NL, free capacity NCC).
3. NCC mới phải đoán reliability: thử thực tế thấp hơn model đoán 10 và 20 điểm (đặt terms[c].reliabilityActual).
4. Mỗi hợp đồng NCC phải hủy: phí hủy hòa vốn so với giữ NCC cũ.

Phần D — Kết luận:
- Bảng top 5, thêm phương án chốt 09/12 làm mốc: ROI chính / thận trọng / trượt 2 / tệ nhất / bi quan kết hợp / số ô khác chốt / danh sách ô khác.
- Trả lời thẳng: có phương án nào hơn chốt ở CẢ ROI chính LẪN ROI tệ nhất không? Nếu chỉ hơn một mặt, nói rõ đánh đổi.
- Ghi patch từng đề xuất vào review/antigravity2/C_phuong_an_de_xuat.json, đúng định dạng notes/round1_official_patch.json: [{"name": "...", "patch": {...}}], để Claude Code chạy lại bằng scripts/eval.ts.
- Báo cáo ở review/antigravity2/C_toi_uu.md, viết cho người không đọc code. Phần nào chưa làm kịp: ghi "chưa làm", không đoán.
```

### Prompt 3 bản gộp (09/12, chạy 1 lần duy nhất: tự kiểm bản code rồi tối ưu 4 phòng)

Dùng bản này thay Prompt 3 ở trên nếu chạy ở cuộc trò chuyện mới, không cần dán bước chuẩn bị riêng.

```text
Bạn là người kiểm định độc lập. Nhiệm vụ: TỰ TÍNH phương án Round 1 chính thức tối ưu nhất cho cả 4 phòng (Purchasing, Operations, Supply Chain, Sales) trên model hiện tại, và cố đánh bại phương án chốt 09/12 của Claude Code. Trả lời tiếng Việt.

BƯỚC 0 — KIỂM BẢN CODE (bắt buộc, làm trước mọi việc; sai thì DỪNG và báo):
(1) git restore dist/index.html docs/index.html src/data (KHÔNG đụng review/ và review_inputs/); (2) git checkout main && git pull; (3) npm install && npm run verify.
Phải thấy: git log --oneline -5 có commit "Trần phạt 0,30 điểm CI" và "Sửa phí vận chuyển FTL"; test 557/557 (hoặc hơn) xanh; dòng "name" đầu tiên của notes/round1_official_patch.json có "09/12". Ghi kết quả bước này lên đầu báo cáo. Lần trước bạn chạy trên commit cũ ef7245c — lần này không được.

LUẬT: CHỈ ĐỌC repo; KHÔNG sửa src/, tests/, scripts/, notes/. Script của bạn đặt trong review/antigravity2/ (import từ ../../src và ../../scripts). Không git commit/push, không mở trang game, không chạy file .py trong review_inputs/. Mọi số ghi nguồn [game] (file + tab + dòng), [model] (lệnh đã chạy), [suy luận]. PowerShell: đặt $env:OFFICIAL='1' trước npx.

ĐỌC: REVIEW_BRIEF.md; notes/round1_official_phuong_an.md (mục 0–10: phương án chốt, 15 phương án so sánh, 20 giả định, bảng SL hụt); notes/round1_official_patch.json; notes/phan_bien_antigravity_ketqua.md (lần 1, lần 2 Prompt 1 và Prompt 2 — đừng nêu lại cái đã sửa); scripts/eval.ts; scripts/optimize-official.ts (đọc kỹ ràng buộc đầu file); scripts/robustness.ts; ASSUMPTIONS.md mục 30–40.

PHẦN A — RÀNG BUỘC (chế độ an toàn safe=1, margin=1.5 của scripts/optimize-official.ts):
- Ô khóa giữ R0: máy trộn, dây chuyền, SL type, promotional pressure, promotion horizon. Giữ R0: order deadline, frozen period, shortage rule, trade unit khách.
- Production interval số nguyên 1–15 ngày; SS TP 0–8 tuần; lot NL ≥ 0,2 tuần.
- Quality NL không thấp hơn R0; hạ agreed reliability tối đa 5 điểm so với gốc của NCC.
- CI mọi hợp đồng lấy từ bảng Negotiate (kết quả không có ciBasis "estimate" hay ciStale).
- Kho NL / TP ≥ 1,2 × tồn trung bình; SL hứa ≤ SL thận trọng − 1,5 điểm.
Gọi: import { evaluate, patchOf } from '../../scripts/optimize-official' (import không tự chạy tìm kiếm), chạy script của bạn kèm tham số dòng lệnh safe=1 margin=1.5 obj=robust. Bản chốt nằm sát biên kho TP (1450 chỗ, 1,2 × tồn = 1452) nên evaluate loại nó vì thiếu 2 chỗ — khi lấy bản chốt làm mốc, dùng số của robustness().
Muốn nới ràng buộc nào: đề xuất RIÊNG, có lý do và số.

PHẦN B — TÌM KIẾM THẬT KỸ, TỪNG PHÒNG VÀ CẢ 4 PHÒNG CÙNG LÚC:
1. Bộ tối ưu có sẵn: OFFICIAL=1 npx tsx scripts/optimize-official.ts obj=<mục tiêu> safe=1 margin=1.5 seed=<n> restarts=30 out=review/antigravity2/opt_<mục tiêu>_<n>.json — ít nhất 8 seed obj=robust, 4 seed obj=cons, 4 seed obj=main; thêm vài lượt start=notes/round1_official_patch.json.
2. Tối ưu từng phòng khi giữ 3 phòng kia như bản chốt (Purchasing riêng, Ops riêng, SC riêng, Sales riêng), rồi ghép các bản tốt nhất và tối ưu lại cả 4 phòng.
3. Tự viết thêm cách tìm khác (simulated annealing, quét lưới tổ hợp) để bắt chỗ phải đổi 2–3 ô CÙNG LÚC mới thấy lời (đã từng có: Squeeze giao Tank + hạ kho NL 750 → 500; PET đổi NCC + trade unit).
4. Quét có hệ thống: mọi NCC từng nguyên liệu × trade unit × transport × window × payment × reliability có trong bảng CI (đổi NCC thì chỉnh lại SS / lot nguyên liệu đó rồi mới so); số ca 3/4/5 × PM × training × SMED × speed × FTE kho; SL hứa 90–93 TỪNG khách (gồm "chỉ SAVE 91%"); shelf life; payment term khách.

PHẦN C — CHỐNG LẠC QUAN, BẮT BUỘC CHO TOP 5:
1. robustness() (scripts/robustness.ts): ROI chính, thận trọng, SL trượt 1 / 2 / 3 / 4 điểm (slipRoi trong scripts/eval.ts), tệ nhất trong 20 giả định, bi quan kết hợp.
2. ROI kỳ vọng khi SL hụt trung bình 1 / 2,3 / 3,7 điểm (như bảng mục 7 file phương án) — so với chốt.
3. Phân rã: trả từng ô (và từng nhóm ô) về giá trị bản chốt, đo ô nào mang lời. Ô nào > 0,3 điểm: chuỗi nhân quả, nhãn [luật] / [hiệu chỉnh] / [giả định], và có phải "lợi ảo" không (do neo R0 — ví dụ overflow kho NL thu nhỏ ×0,19 —, hoặc chỗ model chưa mô hình: order deadline, frozen, quality nước ép, thiếu người kho, free capacity NCC).
4. NCC mới: thử reliability thực tế thấp hơn model đoán 10 và 20 điểm (terms[c].reliabilityActual). Mỗi hợp đồng NCC phải hủy: phí hủy hòa vốn.

PHẦN D — KẾT LUẬN:
- Bảng top 5 + bản chốt 09/12 làm mốc: chính / thận trọng / trượt 2 / trượt 4 / tệ nhất / bi quan kết hợp / số ô khác chốt / danh sách ô khác (theo từng phòng).
- Trả lời thẳng: có phương án nào hơn chốt ở CẢ ROI chính LẪN ROI tệ nhất không? Nếu chỉ hơn một mặt, nói rõ đánh đổi. Riêng câu hỏi SAVE hứa 92% hay 91%: kết luận của bạn kèm số.
- Ghi patch từng đề xuất vào review/antigravity2/C_phuong_an_de_xuat.json, đúng định dạng notes/round1_official_patch.json: [{"name": "...", "patch": {...}}].
- Báo cáo ở review/antigravity2/C_toi_uu.md, viết cho người không đọc code. Phần nào chưa làm kịp: ghi "chưa làm", không đoán.
```

**Gửi lại cho Claude Code:** nén thư mục `review/antigravity2` (chuột phải → Compress to ZIP), kéo thả vào chat kèm câu "Antigravity lần 2 xong (Prompt 2 + 3), kiểm từng phát hiện như lần 1, chạy lại các phương án đề xuất" (effort xhigh).

## F. Từ lần 3: Antigravity đẩy kết quả lên GitHub (không gửi zip)

Antigravity chỉ đẩy **thư mục `review/`** lên **nhánh riêng** `review/antigravity-<ngày>`. Không bao giờ đụng `main` hay code. Claude Code đọc thẳng nhánh đó (`git fetch origin review/antigravity-<ngày>`), không cần tải về hay nén zip.

**Cài 1 lần (người dùng, trên GitHub):** Settings → Branches → Add branch protection rule → Branch name pattern `main` → tick "Require a pull request before merging" → Save. Từ đó không ai (kể cả Antigravity) đẩy thẳng lên `main` được.

**Câu dán vào CUỐI mọi prompt Antigravity:**

```text
KHI XONG — nộp kết quả lên GitHub, KHÔNG sửa gì khác:
1. git status: ngoài review/ ra KHÔNG được có file nào bị sửa. Có thì git restore file đó (dist/, docs/, src/data/ là file tự sinh khi chạy verify).
2. git switch -c review/antigravity-<YYYY-MM-DD>   (nếu nhánh đã có: git switch review/antigravity-<YYYY-MM-DD>)
3. git add review/   (CHỈ thư mục review/; tuyệt đối không git add . hay git add -A; không add review_inputs/)
4. git commit -m "Antigravity: <tên việc>"
5. git push -u origin review/antigravity-<YYYY-MM-DD>
6. git switch main
Không push lên main, không mở / merge pull request, không xóa nhánh nào. Báo lại tên nhánh và danh sách file đã đẩy.
```

Gửi Claude Code: "Antigravity xong, kết quả ở nhánh review/antigravity-<ngày>, kiểm như mọi lần".
