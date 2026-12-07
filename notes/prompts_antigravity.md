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
