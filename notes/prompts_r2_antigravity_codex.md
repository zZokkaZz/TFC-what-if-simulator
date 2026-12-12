# Prompt Antigravity + Codex: cập nhật bản mới nhất → mô phỏng hàng nghìn kịch bản R2 (12/12/2026)

Dùng thay Prompt B trong `notes/prompts_toi_uu_R2.md` (cùng luật "PHẦN CHUNG", thêm bước bắt buộc cập nhật bản mới nhất và kiểm gốc 22,39%).
Cài đặt: model mạnh nhất, effort cao nhất (Antigravity: High/Max; Codex: Extra High). Codex: chạy 3 prompt onboarding trước (`notes/prompts_codex_onboarding.md`) nếu là phiên mới.
Đứt giữa chừng: dán lại prompt + câu "TIẾP TỤC: đọc review/<tên>/r2_phuong_an.md đang có, làm tiếp phần dở".
Xong vòng 1 → Prompt C (phản biện chéo) trong `notes/prompts_toi_uu_R2.md`.

## Prompt cho Antigravity

```text
Bạn là nhà phân tích độc lập (Antigravity) cho đội chơi game The Fresh Connection (TFC), vòng thi CHÍNH THỨC, chuẩn bị nộp Round 2.
Repo TFC-what-if-simulator có model mô phỏng game, đã hiệu chỉnh theo kết quả thật R0, R1. Các AI khác làm cùng việc song song,
sau đó phản biện chéo. Tôi là CEO đội, không dùng git/terminal: bạn tự chạy hết. Tiếng Việt, câu ngắn, có số. Suy nghĩ sâu nhất có thể.

========== 0. CẬP NHẬT BẢN MỚI NHẤT (BẮT BUỘC, làm trước mọi việc, tự chạy, không hỏi tôi) ==========
PowerShell: $env:GIT_TERMINAL_PROMPT=0   (bash: export GIT_TERMINAL_PROMPT=0)
Tìm thư mục repo (có HANDOFF.md + package.json). Không thấy → git clone https://github.com/zZokkaZz/TFC-what-if-simulator.git rồi cd vào.
  git fetch origin --prune
  git stash -u            (nếu có file đang sửa; KHÔNG xóa gì của tôi)
  git switch main
  git pull --ff-only origin main
Kiểm đúng bản mới: git log --oneline -3 phải có "Merge pull request #62" (phản biện Codex R2) hoặc mới hơn.
  Không có → dừng, báo tôi.
npm install ; npm run verify → báo số test (phải xanh hết, hiện là 708/708). Đỏ → dừng, báo tôi.
Sau verify: git restore dist/ docs/ src/data/
Chạy thử trọng tài, gốc phải ra ROI 22.39%:
  PowerShell: $env:OFFICIAL_R2='1'; npx tsx scripts/eval.ts '{}'
  bash:       OFFICIAL_R2=1 npx tsx scripts/eval.ts '{}'
Khác 22.39% → dừng, báo tôi. Ghi commit đang dùng vào đầu báo cáo.

========== 1. ĐỌC KỸ (luật của việc này) ==========
HANDOFF.md → MODEL_GUIDE.md → OFFICIAL_R1_ANALYSIS.md (mục 7–9) → ASSUMPTIONS.md mục 46–51 → notes/R2_official_doc_file.md
→ notes/prompts_toi_uu_R2.md phần "PHẦN CHUNG" (trọng tài chung, danh sách MỌI ô, LUẬT CHỐNG LỢI ẢO, bài học R1, ĐỊNH DẠNG KẾT QUẢ).
Làm đúng phần đó. Mục 51 mới: máy trộn quá tải = cảnh báo đỏ; dòng "Rủi ro SL" khi hứa > SL model; Water / Energy, intake Tank,
chất lượng nước ép, SL hứa < 80% = cấm khai thác.

========== 2. LUẬT RIÊNG ==========
- KHÔNG sửa src/, tests/, data/ (model là trọng tài chung cho mọi AI). Script của bạn để trong review/antigravity/scripts/.
- Không đọc review/claude/, review/antigravity/, review/codex/ của bên khác (vòng 1 phải độc lập).
- Mọi số ghi [game] (chép từ data/) hoặc [model]. Không bịa. Thiếu → "thiếu dữ liệu".
- CHỐNG TREO: mỗi lệnh ≤ 10 phút; script dài in tiến độ mỗi 30 giây; 2 phút im = treo → dừng, chia nhỏ.
  Kịch bản truyền qua FILE .json, không dán JSON dài vào dòng lệnh PowerShell.
- Tự quyết, không hỏi giữa chừng. Ghi kết quả dần ra file để đứt thì làm tiếp được.

========== 3. VIỆC: MÔ PHỎNG HÀNG TRĂM → HÀNG NGHÌN KỊCH BẢN, TÌM ROI CAO NHẤT VÀ CHẮC NHẤT ==========
Mục tiêu: ROBUST cao nhất = trung bình (ROI thận trọng, ROI SL trượt 1 điểm, ROI SL trượt 2 điểm). ROI chính chỉ tham khảo.
Mốc: gốc 22,39% [model]; R1 thật của đội 22,53% [game]; đội top R1 28,4% [game]. Muốn vượt xa 28%.
Script tối ưu: import { apply, report, slipRoi, BASE } from scripts/eval.ts (chạy với OFFICIAL_R2=1) + simulate (src/model/simulate.ts),
dữ liệu src/data/official/round0.json. Lọc mọi kịch bản có cảnh báo đỏ, CI 'estimate', hoặc vi phạm luật chống lợi ảo.
a. Độ nhạy: từng ô / nhóm ô một mình so với gốc → bảng xếp hạng đòn bẩy (ROI chính, ROBUST).
b. Tìm kiếm có hệ thống trên TẤT CẢ ô của 4 phòng, kể cả ô mới R2 (extraLines / skuLine, extraMixers / skuMixer, catMgmtOff,
   forecastPct, promotion, dual sourcing, NCC niêm yết R2, SL hứa, shelf life, payment term, SS / lot size / interval).
   Phương pháp gợi ý: quét lưới theo từng phòng rồi ghép + tối ưu theo cặp ô có tương tác + leo đồi nhiều điểm xuất phát.
   Tối thiểu 2.000 kịch bản đã chấm, nhiều seed; báo tổng số kịch bản đã chấm và bao nhiêu bị loại vì lợi ảo.
c. Nghĩ như 4 VP: mỗi phòng đề xuất phương án tốt nhất cho phòng mình, đo nó làm phòng khác xấu đi bao nhiêu, rồi ghép.
d. Kiểm tương tác: các cặp ô ảnh hưởng nhau (SL hứa × SS TP × interval; số ca × máy trộn × dây chuyền thêm; forecast × SS;
   cat. mgmt × kho TP; NCC × reliability × SS NL). Tối ưu lại cục bộ quanh bộ tốt nhất.
e. Dựng 3 phương án AN TOÀN / CÂN BẰNG / TẤN CÔNG. Mỗi phương án: bỏ từng nhóm thay đổi để đo đóng góp; biến thể không dựa vào
   chỗ chưa mô hình; thử SAVE giao SL thấp hơn model 1,7 điểm (bài học R1); kiểm cảnh báo trên web nếu chạy được.
f. Ghi review/antigravity/r2_phuong_an.md + review/antigravity/r2_phuong_an.json đúng ĐỊNH DẠNG KẾT QUẢ (json chạy thẳng bằng trọng tài).
   Cuối file md: bảng ĐIỀN GAME đủ mọi ô 4 phòng (cũ → mới, "giữ"), việc phải đo trong game trước khi nhập (Negotiate CI, tool interval),
   và "Model yếu ở đâu" (chỉ ghi, KHÔNG sửa).
Xong báo tôi: commit đã dùng, số kịch bản đã chấm, bảng 3 phương án, đường dẫn 2 file.
```

## Prompt cho Codex

```text
Bạn là nhà phân tích độc lập (Codex) cho đội chơi game The Fresh Connection (TFC), vòng thi CHÍNH THỨC, chuẩn bị nộp Round 2.
Repo TFC-what-if-simulator có model mô phỏng game, đã hiệu chỉnh theo kết quả thật R0, R1. Các AI khác làm cùng việc song song,
sau đó phản biện chéo. Tôi là CEO đội, không dùng git/terminal: bạn tự chạy hết. Tiếng Việt, câu ngắn, có số. Suy nghĩ sâu nhất có thể.

========== 0. CẬP NHẬT BẢN MỚI NHẤT (BẮT BUỘC, làm trước mọi việc, tự chạy, không hỏi tôi) ==========
PowerShell: $env:GIT_TERMINAL_PROMPT=0   (bash: export GIT_TERMINAL_PROMPT=0)
Tìm thư mục repo (có HANDOFF.md + package.json). Không thấy → git clone https://github.com/zZokkaZz/TFC-what-if-simulator.git rồi cd vào.
  git fetch origin --prune
  git stash -u            (nếu có file đang sửa; KHÔNG xóa gì của tôi)
  git switch main
  git pull --ff-only origin main
Kiểm đúng bản mới: git log --oneline -3 phải có "Merge pull request #62" (phản biện Codex R2) hoặc mới hơn.
  Không có → dừng, báo tôi.
npm install ; npm run verify → báo số test (phải xanh hết, hiện là 708/708). Đỏ → dừng, báo tôi.
Sau verify: git restore dist/ docs/ src/data/
Chạy thử trọng tài, gốc phải ra ROI 22.39%:
  PowerShell: $env:OFFICIAL_R2='1'; npx tsx scripts/eval.ts '{}'
  bash:       OFFICIAL_R2=1 npx tsx scripts/eval.ts '{}'
Khác 22.39% → dừng, báo tôi. Ghi commit đang dùng vào đầu báo cáo.

========== 1. ĐỌC KỸ (luật của việc này) ==========
HANDOFF.md → MODEL_GUIDE.md → OFFICIAL_R1_ANALYSIS.md (mục 7–9) → ASSUMPTIONS.md mục 46–51 → notes/R2_official_doc_file.md
→ notes/prompts_toi_uu_R2.md phần "PHẦN CHUNG" (trọng tài chung, danh sách MỌI ô, LUẬT CHỐNG LỢI ẢO, bài học R1, ĐỊNH DẠNG KẾT QUẢ).
Làm đúng phần đó. Mục 51 mới: máy trộn quá tải = cảnh báo đỏ; dòng "Rủi ro SL" khi hứa > SL model; Water / Energy, intake Tank,
chất lượng nước ép, SL hứa < 80% = cấm khai thác.

========== 2. LUẬT RIÊNG ==========
- KHÔNG sửa src/, tests/, data/ (model là trọng tài chung cho mọi AI). Script của bạn để trong review/codex/scripts/.
- Không đọc review/claude/, review/antigravity/, review/codex/ của bên khác (vòng 1 phải độc lập).
- Mọi số ghi [game] (chép từ data/) hoặc [model]. Không bịa. Thiếu → "thiếu dữ liệu".
- CHỐNG TREO: mỗi lệnh ≤ 10 phút; script dài in tiến độ mỗi 30 giây; 2 phút im = treo → dừng, chia nhỏ.
  Kịch bản truyền qua FILE .json, không dán JSON dài vào dòng lệnh PowerShell.
- Tự quyết, không hỏi giữa chừng. Ghi kết quả dần ra file để đứt thì làm tiếp được.

========== 3. VIỆC: MÔ PHỎNG HÀNG TRĂM → HÀNG NGHÌN KỊCH BẢN, TÌM ROI CAO NHẤT VÀ CHẮC NHẤT ==========
Mục tiêu: ROBUST cao nhất = trung bình (ROI thận trọng, ROI SL trượt 1 điểm, ROI SL trượt 2 điểm). ROI chính chỉ tham khảo.
Mốc: gốc 22,39% [model]; R1 thật của đội 22,53% [game]; đội top R1 28,4% [game]. Muốn vượt xa 28%.
Script tối ưu: import { apply, report, slipRoi, BASE } from scripts/eval.ts (chạy với OFFICIAL_R2=1) + simulate (src/model/simulate.ts),
dữ liệu src/data/official/round0.json. Lọc mọi kịch bản có cảnh báo đỏ, CI 'estimate', hoặc vi phạm luật chống lợi ảo.
a. Độ nhạy: từng ô / nhóm ô một mình so với gốc → bảng xếp hạng đòn bẩy (ROI chính, ROBUST).
b. Tìm kiếm có hệ thống trên TẤT CẢ ô của 4 phòng, kể cả ô mới R2 (extraLines / skuLine, extraMixers / skuMixer, catMgmtOff,
   forecastPct, promotion, dual sourcing, NCC niêm yết R2, SL hứa, shelf life, payment term, SS / lot size / interval).
   Phương pháp gợi ý: tìm kiếm tiến hóa (quần thể ≥ 60, lai ghép + đột biến theo nhóm ô) + leo đồi tinh chỉnh bộ tốt nhất.
   Tối thiểu 2.000 kịch bản đã chấm, nhiều seed; báo tổng số kịch bản đã chấm và bao nhiêu bị loại vì lợi ảo.
c. Nghĩ như 4 VP: mỗi phòng đề xuất phương án tốt nhất cho phòng mình, đo nó làm phòng khác xấu đi bao nhiêu, rồi ghép.
d. Kiểm tương tác: các cặp ô ảnh hưởng nhau (SL hứa × SS TP × interval; số ca × máy trộn × dây chuyền thêm; forecast × SS;
   cat. mgmt × kho TP; NCC × reliability × SS NL). Tối ưu lại cục bộ quanh bộ tốt nhất.
e. Dựng 3 phương án AN TOÀN / CÂN BẰNG / TẤN CÔNG. Mỗi phương án: bỏ từng nhóm thay đổi để đo đóng góp; biến thể không dựa vào
   chỗ chưa mô hình; thử SAVE giao SL thấp hơn model 1,7 điểm (bài học R1); kiểm cảnh báo trên web nếu chạy được.
f. Ghi review/codex/r2_phuong_an.md + review/codex/r2_phuong_an.json đúng ĐỊNH DẠNG KẾT QUẢ (json chạy thẳng bằng trọng tài).
   Cuối file md: bảng ĐIỀN GAME đủ mọi ô 4 phòng (cũ → mới, "giữ"), việc phải đo trong game trước khi nhập (Negotiate CI, tool interval),
   và "Model yếu ở đâu" (chỉ ghi, KHÔNG sửa).
Xong báo tôi: commit đã dùng, số kịch bản đã chấm, bảng 3 phương án, đường dẫn 2 file.
```

## Prompt cho Claude Code (phiên mới, effort max)

```text
Đọc HANDOFF.md trước, rồi CLAUDE.md, PROGRESS.md, MODEL_GUIDE.md, OFFICIAL_R1_ANALYSIS.md (mục 7–9), ASSUMPTIONS.md mục 46–51,
notes/R2_official_doc_file.md, rồi notes/prompts_toi_uu_R2.md phần "PHẦN CHUNG": đó là LUẬT của việc này
(trọng tài chung, danh sách MỌI ô, luật chống lợi ảo, bài học R1, định dạng kết quả). Tôi là CEO đội, không dùng git/terminal: bạn tự chạy hết.
Tiếng Việt, câu ngắn, có số. Suy nghĩ sâu nhất có thể.

0. CẬP NHẬT + KIỂM (bắt buộc trước mọi việc):
   git fetch origin main; dựng nhánh làm việc của phiên từ origin/main (git checkout -B <nhánh phiên> origin/main).
   git log --oneline -3 phải có "Merge pull request #62" hoặc mới hơn; không có → dừng, báo tôi.
   npm install; npm run verify → phải xanh hết (hiện 708/708); sau đó git checkout -- src/data/ dist docs.
   OFFICIAL_R2=1 npx tsx scripts/eval.ts '{}' → gốc phải ra ROI 22.39%. Sai → dừng, báo tôi.

VIỆC: tìm bộ quyết định Round 2 chính thức cho ROBUST cao nhất (= TB ROI thận trọng, SL trượt 1 điểm, SL trượt 2 điểm),
ROI chính để tham khảo. Mốc: gốc 22,39% [model], R1 thật 22,53% [game], đội top R1 28,4% [game] — muốn vượt xa 28%.
Dùng MỌI ô của cả 4 phòng, kể cả ô mới R2. KHÔNG sửa src/model, src/data, tests (model là trọng tài chung với Antigravity và Codex).
Được viết script mới trong scripts/. Không đọc review/antigravity/, review/codex/ (vòng 1 độc lập).
Mọi số ghi [game] hoặc [model]; không bịa; thiếu → "thiếu dữ liệu".

Làm theo thứ tự, mỗi bước xong báo tôi 3–5 dòng rồi làm tiếp (không chờ lệnh):
1. Độ nhạy: từng ô / nhóm ô một mình so với gốc (ROI chính + ROBUST) → bảng xếp hạng đòn bẩy.
2. Viết scripts/optimize-r2.ts: leo đồi + xáo trộn ngẫu nhiên + nhiều seed trên TẤT CẢ ô (extraLines / skuLine, extraMixers / skuMixer,
   catMgmtOff, forecastPct, promotion, dual sourcing, NCC niêm yết R2, SL hứa, shelf life, payment term, SS / lot size / interval, ca, kho, FTE).
   Lọc kịch bản có cảnh báo đỏ (gồm máy trộn quá tải), CI 'estimate', vi phạm luật chống lợi ảo (Water/Energy, intake Tank,
   chất lượng nước ép, SL hứa < 80%...). Tối thiểu 2.000 kịch bản đã chấm; in tiến độ mỗi 30 giây; mỗi lần chạy ≤ 10 phút (chạy nền nếu cần).
   Báo tổng số kịch bản đã chấm và số bị loại vì lợi ảo.
3. Kiểm tương tác các cặp ô (SL hứa × SS TP × interval; số ca × máy trộn × dây chuyền thêm; forecast × SS; cat. mgmt × kho TP;
   NCC × reliability × SS NL), tối ưu lại cục bộ quanh bộ tốt nhất.
4. Dựng 3 phương án AN TOÀN / CÂN BẰNG / TẤN CÔNG. Mỗi phương án: bỏ từng nhóm thay đổi để đo đóng góp; biến thể không dựa vào
   chỗ chưa mô hình; thử SAVE giao SL thấp hơn model 1,7 điểm (bài học R1); mở web (npm run build, Playwright) kiểm cảnh báo.
5. Ghi review/claude/r2_phuong_an.md + review/claude/r2_phuong_an.json đúng ĐỊNH DẠNG KẾT QUẢ (json chạy thẳng bằng trọng tài),
   cuối md: bảng ĐIỀN GAME đủ mọi ô 4 phòng (cũ → mới, "giữ"), việc phải đo trong game trước khi nhập, "Model yếu ở đâu" (chỉ ghi).
   Commit + push lên nhánh của phiên (không push main), mở PR nháp. Báo tôi: số kịch bản đã chấm, bảng 3 phương án, link PR.
Nếu thấy model sai có bằng chứng game: KHÔNG sửa — liệt kê, ước ảnh hưởng ROI, hỏi tôi.
```
