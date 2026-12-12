# Prompt tối ưu ROI Round 2 chính thức: Claude Code + Antigravity, rồi đối chiếu chéo (12/12/2026)

Mục tiêu: hai AI **độc lập** tìm bộ quyết định Round 2 cho ROI cao nhất (cả 4 phòng, mọi ô mới của R2). Sau đó mỗi bên phản biện phương án của bên kia. Cuối cùng chốt một bộ để nhập vào game.

Mốc so sánh:
- ROI R1 thật của đội: **22,53%** [game]. Đội hạng 1 R1: **28,4%** [game].
- Bộ R2 đang nhập (= quyết định R1): model ra **22,39%**.
- Thử nhanh bài học R1 (hứa SL 96%, shelf life 72%, giảm SS TP SKU nhỏ): model ra **26–27%**. Chưa đụng tới đòn bẩy mới của R2 (nhiều dây chuyền, cat. mgmt, promotion, forecast, máy trộn).

## Cách dùng: 4 vòng, dán đúng thứ tự

| Vòng | Ai | Dán prompt | Ra file |
|---|---|---|---|
| 1a | Claude Code, **phiên mới** (model mạnh nhất, effort cao nhất) | Prompt A | `review/claude/r2_phuong_an.md` + `.json`, push lên nhánh `claude/...` |
| 1b | Antigravity, **New Conversation** (model mạnh nhất, High) | Prompt B | `review/antigravity/r2_phuong_an.md` + `.json` |
| 2 | Cả hai | Prompt C (kéo file của bên kia vào) | `review/<tên>/r2_phan_bien.md` |
| 3 | Claude Code (phiên vòng 1a) | Prompt D (kéo 2 file phản biện vào) | `notes/round2_official_phuong_an.md` + bảng điền game |

Vòng 1a và 1b chạy **song song**. Có thể thêm Codex (ChatGPT) làm bên thứ 3: trước tiên chạy 3 prompt trong `notes/prompts_codex_onboarding.md`, sau đó dán Prompt B, thay "antigravity" bằng "codex". Hai bên không được xem bài của nhau trước vòng 2.

Đứt giữa chừng: dán lại prompt, thêm câu **"TIẾP TỤC: đọc file r2_phuong_an.md đang có, làm tiếp phần dở"**.

---

## PHẦN CHUNG (đã nằm sẵn trong Prompt A và B, không cần dán riêng)

```text
========== TRỌNG TÀI CHUNG ==========
Cả hai bên chấm phương án bằng CÙNG một trọng tài (KHÔNG sửa model ở vòng 1):
  bash:       OFFICIAL_R2=1 npx tsx scripts/eval.ts <file.json>
  PowerShell: $env:OFFICIAL_R2='1'; npx tsx scripts/eval.ts <file.json>
- Gốc = bộ Round 2 đang nhập trong game (= quyết định R1 đã nộp), ROI model 22,39%.
- file.json = [{"name": "...", "patch": {...}}, ...]; patch ghi đè lên gốc (merge sâu; MẢNG như extraLines, extraMixers, catMgmtOff bị thay cả mảng).
- In ra: ROI chính, ROI thận trọng, ROI khi SL trượt 1 / 2 điểm, điểm 4 phòng, SL từng khách, KPI, cảnh báo đỏ.
- Đổi điều khoản NCC / khách mà không ghi ciGame → trọng tài tự bỏ CI ghim cũ, dùng bảng CI game.
  KHÔNG tự ghi ciGame (trừ khi là số game thật đã đo).
- Muốn quét hàng nghìn kịch bản: viết script riêng import { apply, report, slipRoi, BASE } from scripts/eval.ts
  (chạy với OFFICIAL_R2=1) + simulate từ src/model/simulate.ts, dữ liệu src/data/official/round0.json.
  Tham khảo scripts/optimize-official.ts (leo đồi + xáo trộn) — nó viết cho R1, CHƯA có ô mới R2, phải mở rộng.

========== MỌI Ô QUYẾT ĐỊNH ĐƯỢC THỬ (giới hạn = game, src/sync/limits.ts) ==========
Ops: kho NL / TP (pallet 0–10.000, FTE 0–50 nguyên), intake 1–20, RM inspection từng NL, PM, training,
     máy trộn chính + tối đa 2 máy trộn thêm, dây chuyền chính + tối đa 2 dây chuyền thêm (ca 1–5, SMED, speed từng dây chuyền),
     gán từng SKU vào dây chuyền / máy trộn (ops.skuLine, ops.skuMixer). Đổi máy 0 € (game R2).
SC: SS / lot size 5 NL; production interval 1–25 ngày + SS TP 0–8 tuần 6 SKU; frozen 1–6 tuần.
Purchasing: NCC 5 NL (thị trường + niêm yết R2), transport, trade unit, quality, delivery window, payment 1–8, agreed reliability;
     NCC phụ (dual sourcing) cho Orange / Mango / Vitamin C (€40.000/năm mỗi NCC).
Sales: 3 khách × (SL hứa, shelf life, payment term, trade unit, order deadline, promotional pressure);
     category management 15 ô mở (sales.catMgmtOff); forecast % 6 SKU (sales.forecastPct); shortage rule.
Ô game còn khóa ở R2: SL type, promotion horizon (giữ nguyên).

========== LUẬT CHỐNG "LỢI ẢO" (bắt buộc) ==========
1. Không chọn phương án nhờ chỗ model CHƯA mô hình / ước lượng thô. Một phương án dựa vào chỗ đó phải gắn cờ và có bản "không dựa" để so:
   - frozen period, shortage rule: chưa mô hình → giữ nguyên;
   - phí Outbound order lines / orders giữ R0 khi bỏ SKU;
   - TopSpeed 1 (tolerance hẹp) × rejection bao bì: model chỉ nhìn hạng quality;
   - interval = 1 ngày: giờ chạy model khác tool game;
   - nhu cầu promotion = điểm giữa khoảng [ước lượng] → thử cả biên thấp / cao;
   - dual sourcing: độ phủ COEFFS.dualSourcingCoverage = 1 [ước lượng];
   - cat. mgmt: CI khách khi bỏ SKU chưa đo;
   - máy thứ 2 cùng loại ("TopSpeed 2"…): web chưa có;
   - Water / Energy giữ R0 (thực tế theo giờ rửa máy trộn / giờ chạy): phương án tăng số lần rửa máy trộn
     (interval ngắn, nhiều mẻ nhỏ) có thêm chi phí Water mà model không tính (R1 thật: Water ×1,86 khi giờ rửa ×1,84);
   - intake (ngày nhận hàng) model không áp cho NL giao bằng Tank (luật game có áp) → không chọn phương án nhờ intake + Tank;
   - không hạ chất lượng nước ép (Orange / Mango) để lấy giá rẻ: model chưa nối hạng chất lượng nước ép với CI khách;
   - SL hứa dưới 80%: CI khách đã sụp, đường thưởng / phạt không dùng mức thấp → không xếp hạng phương án hứa < 80%;
   - máy trộn quá tải (> 100% giờ chạy được): model CHƯA giảm adherence / SL theo máy trộn → eval có cảnh báo đỏ "Máy trộn … quá tải".
2. CI phải có trong bảng game: kết quả eval ciBasis 'table' hoặc 'game'. Phương án cần CI 'estimate' → ghi "phải đo Negotiate trước", không xếp hạng như phương án chắc.
3. Không có cảnh báo đỏ (tuổi tồn > shelf life khách, mẻ trộn dưới tối thiểu, quá tải dây chuyền > 168 giờ, máy trộn quá tải…), trừ khi giải thích được bằng số.
4. Xếp hạng theo ROBUST = trung bình (ROI thận trọng, ROI SL trượt 1 điểm, ROI SL trượt 2 điểm). ROI chính chỉ để tham khảo.
   Bài học R1: SAVE (deadline 20.00) bị model đoán SL cao hơn game ~1,7 điểm → khi hứa SL SAVE phải trừ thêm.
5. Mọi số ghi rõ [game] (chép từ data/) hay [model]. Không bịa. Thiếu → "thiếu dữ liệu".

========== BÀI HỌC R1 PHẢI DÙNG (OFFICIAL_R1_ANALYSIS.md mục 7, 9) ==========
- Đội top thắng ở gross margin: hứa SL cao sát mức giao được (R1 hứa 92% mà giao 96–99% → mất ~4 điểm ROI).
  Quy tắc: hứa = SL model từng khách − (0,5…1 điểm), SAVE trừ thêm ~1,7.
- Rút interval làm obsolete giảm mạnh (12,5% → 1,3% ở R1) miễn dây chuyền còn giờ.
- SS TP dày → hạ ~1,2–2,5 tuần cho SKU nhỏ. Shelf life nâng đồng bộ 3 khách (72/72/72), không nâng lẻ 1 khách.
- ROI khớp ≠ từng dòng khớp: soi từng dòng P&L, không chỉ ROI.

========== ĐỊNH DẠNG KẾT QUẢ (giống nhau để đối chiếu) ==========
<thư mục>/r2_phuong_an.json: 3 phương án [{"name":"AN TOÀN ...","patch":{...}}, {"name":"CÂN BẰNG ..."}, {"name":"TẤN CÔNG ..."}],
  chạy được thẳng bằng trọng tài.
<thư mục>/r2_phuong_an.md, tiếng Việt, câu ngắn, có số:
  1. Bảng 3 phương án: ROI chính / thận trọng / trượt 1 / trượt 2 / ROBUST / OP / Investment / Revenue / điểm 4 phòng.
  2. Bảng ĐIỀN GAME đầy đủ cho phương án khuyên dùng: mọi ô của 4 phòng, giá trị cũ → mới, ô nào giữ nguyên ghi "giữ".
  3. Đóng góp từng nhóm thay đổi: bỏ từng nhóm khỏi phương án → mất bao nhiêu điểm ROI (xếp giảm dần).
  4. Đòn bẩy mới của R2 đã thử: nhiều dây chuyền, máy trộn, cat. mgmt, promotion, forecast, dual sourcing, NCC niêm yết R2
     — mỗi cái: thử gì, kết quả, chọn / bỏ, vì sao.
  5. Rủi ro: phương án dựa vào giả định nào (luật chống lợi ảo mục 1), ROI khi giả định đó sai.
  6. Việc đội phải làm trong game TRƯỚC khi nhập: đo CI nào bằng Negotiate, xem tool Production interval cho bộ interval nào.
  7. Model yếu ở đâu (nếu phát hiện) — chỉ ghi, KHÔNG sửa.
```

---

## Prompt A — Claude Code, phiên mới (vòng 1a)

```text
Đọc HANDOFF.md trước, rồi các file nó liệt kê theo đúng thứ tự (CLAUDE.md, PROGRESS.md, MODEL_GUIDE.md, OFFICIAL_R1_ANALYSIS.md mục 7–9,
ASSUMPTIONS.md mục 46–50, notes/phan_bien_antigravity_r2.md, notes/R2_official_doc_file.md). Rồi đọc notes/prompts_toi_uu_R2.md
phần "PHẦN CHUNG": đó là luật của việc này. npm install, npm run verify, báo số test.

VIỆC: tìm bộ quyết định Round 2 chính thức cho ROI cao nhất có thể (vượt xa 28,4% của đội top R1 nếu model cho phép),
dùng MỌI ô của cả 4 phòng, kể cả ô mới R2. Tôi là CEO đội, không dùng git/terminal; bạn tự chạy hết.
KHÔNG sửa model ở việc này (src/model, src/data, tests): model là trọng tài chung với Antigravity. Được viết script mới trong scripts/.

Làm theo thứ tự, mỗi bước xong báo tôi 3–5 dòng rồi làm tiếp (không chờ lệnh):
1. Độ nhạy: từng ô / từng nhóm ô một mình so với gốc (ROI chính + ROBUST). Bảng xếp hạng đòn bẩy.
2. Viết scripts/optimize-r2.ts: leo đồi + xáo trộn ngẫu nhiên trên TẤT CẢ ô (kể cả extraLines / skuLine / extraMixers / skuMixer,
   catMgmtOff, forecastPct, promotion, dual sourcing, NCC niêm yết R2), mục tiêu ROBUST, áp luật chống lợi ảo
   (lọc CI 'estimate', cảnh báo đỏ). Nhiều seed. In tiến độ mỗi 30 giây; mỗi lần chạy ≤ 10 phút.
3. Dựng 3 phương án AN TOÀN / CÂN BẰNG / TẤN CÔNG. Với mỗi phương án: bỏ từng nhóm thay đổi để đo đóng góp; thử biến thể
   không dựa vào chỗ chưa mô hình; thử SL trượt riêng SAVE.
4. Ghi review/claude/r2_phuong_an.md + review/claude/r2_phuong_an.json theo đúng ĐỊNH DẠNG KẾT QUẢ.
   Commit + push lên nhánh claude/... của phiên này (không push main). Báo tôi tên nhánh + bảng 3 phương án.
Không đọc thư mục review/antigravity/ (vòng 1 phải độc lập).
```

---

## Prompt B — Antigravity (vòng 1b)

```text
Bạn là nhà phân tích độc lập cho đội chơi game The Fresh Connection (TFC), vòng thi CHÍNH THỨC, chuẩn bị nộp Round 2.
Repo TFC-what-if-simulator có model mô phỏng game (đã hiệu chỉnh theo kết quả thật R0, R1). Việc của bạn: tìm bộ quyết định
Round 2 cho ROI cao nhất có thể, dùng MỌI ô của cả 4 phòng (Purchasing, Operations, Sales, Supply Chain), kể cả ô mới R2.
Một AI khác (Claude Code) làm cùng việc này song song; sau đó hai bên phản biện nhau. Tiếng Việt, câu ngắn, có số.

========== 0. TỰ TÌM REPO + LẤY BẢN MỚI NHẤT (tự chạy, không hỏi tôi) ==========
Đặt GIT_TERMINAL_PROMPT=0 trước mọi lệnh git (PowerShell: $env:GIT_TERMINAL_PROMPT=0).
Tìm thư mục có HANDOFF.md và package.json tên tfc-*. Không thấy thì:
  git clone https://github.com/zZokkaZz/TFC-what-if-simulator.git ; cd vào đó.
  git fetch origin --prune ; git switch main ; git pull --ff-only origin main   (bị chặn → git stash rồi pull lại)
Ghi vào báo cáo commit đang dùng (git log --oneline -1). npm install ; npm run verify ; báo số test.
Sau verify: git restore dist/ docs/ src/data/

========== 1. ĐỌC ==========
HANDOFF.md, MODEL_GUIDE.md, OFFICIAL_R1_ANALYSIS.md (mục 7–9), ASSUMPTIONS.md (mục 46–50), notes/R2_official_doc_file.md,
notes/phan_bien_antigravity_r2.md, và notes/prompts_toi_uu_R2.md phần "PHẦN CHUNG" — đó là LUẬT của việc này
(trọng tài chung, danh sách ô, luật chống lợi ảo, bài học R1, định dạng kết quả). Làm đúng luật đó.

========== 2. LUẬT RIÊNG ==========
- KHÔNG sửa code trong src/, tests/, data/ (model là trọng tài chung). Script của bạn để trong review/antigravity/scripts/.
- Không đọc review/claude/ (vòng 1 phải độc lập).
- CHỐNG TREO: mỗi lệnh ≤ 10 phút; script dài in tiến độ mỗi 30 giây; 2 phút không in gì = treo → dừng, giảm khối lượng.
  Truyền kịch bản qua FILE .json (không dán JSON vào dòng lệnh PowerShell).
- Tự quyết, không hỏi tôi giữa chừng. Ghi file kết quả dần dần (để đứt thì làm tiếp được).

========== 3. VIỆC ==========
a. Độ nhạy từng ô / nhóm ô so với gốc (ROI chính + ROBUST) → bảng xếp hạng đòn bẩy.
b. Tìm kiếm có hệ thống: tự viết bộ tối ưu (khác cách của Claude càng tốt: ví dụ quét lưới theo phòng rồi ghép,
   tìm kiếm tiến hóa, hoặc tối ưu theo cặp ô có tương tác), mục tiêu ROBUST, áp luật chống lợi ảo.
c. Suy nghĩ như 4 VP: mỗi phòng đề xuất phương án tốt nhất cho phòng mình, rồi xem nó làm phòng khác xấu đi bao nhiêu; ghép lại.
d. Dựng 3 phương án AN TOÀN / CÂN BẰNG / TẤN CÔNG; đo đóng góp từng nhóm; biến thể không dựa vào chỗ chưa mô hình.
e. Ghi review/antigravity/r2_phuong_an.md + review/antigravity/r2_phuong_an.json đúng ĐỊNH DẠNG KẾT QUẢ.
   Xong báo đường dẫn file. (Tôi sẽ kéo file cho Claude Code.)
```

---

## Prompt C — Đối chiếu chéo (vòng 2, dán cho CẢ HAI bên)

Dán cho Claude Code (phiên vòng 1a) kèm file `review/antigravity/r2_phuong_an.md` + `.json` của Antigravity.
Dán cho Antigravity kèm `review/claude/r2_phuong_an.md` + `.json` (hoặc bảo nó `git fetch` nhánh claude của phiên 1a).

```text
VÒNG 2 — PHẢN BIỆN CHÉO. Đính kèm là phương án Round 2 của AI kia (file .md + .json). Giữ nguyên luật notes/prompts_toi_uu_R2.md "PHẦN CHUNG".
1. Chạy lại 3 phương án của bên kia bằng trọng tài chung (OFFICIAL_R2=1 scripts/eval.ts <file.json>). Số có khớp số họ báo không? Lệch → chỉ rõ.
2. Đặt 2 bộ khuyên dùng cạnh nhau: bảng từng ô khác nhau (mình / họ), mỗi ô: ROI khi đổi riêng ô đó từ của mình sang của họ.
3. Với mỗi ô khác: ai đúng hơn, vì sao, bằng số (ROI chính, ROBUST, rủi ro chỗ chưa mô hình).
4. Tìm lợi ảo trong phương án của họ (vi phạm luật chống lợi ảo, CI 'estimate', cảnh báo đỏ, dựa vào giả định yếu) — và tự kiểm lại phương án của mình theo đúng tiêu chí đó.
5. Thử bộ GHÉP: lấy ô tốt nhất của cả hai (theo bước 2–3), tối ưu lại cục bộ. Báo ROI chính / ROBUST.
6. Ghi review/<claude|antigravity>/r2_phan_bien.md: bảng khớp số, bảng ô khác nhau + phán quyết, lợi ảo tìm thấy, bộ GHÉP (kèm patch JSON).
Không sửa model. Không bỏ ý kiến của mình chỉ vì bên kia nói khác — phải có số.
```

---

## Prompt D — Chốt (vòng 3, Claude Code phiên 1a)

```text
VÒNG 3 — CHỐT. Đính kèm review/antigravity/r2_phan_bien.md; review/claude/r2_phan_bien.md đã có trong repo.
1. Bảng các điểm hai bên đồng ý / bất đồng. Mỗi bất đồng: phán quyết bằng số, hoặc ghi "cần đo trong game" + cách đo.
2. Bộ CHỐT (ROBUST cao nhất, không lợi ảo) + 1 bộ dự phòng nếu CI đo trong game khác bảng.
3. Ghi notes/round2_official_phuong_an.md (giống notes/round1_official_phuong_an.md): bảng điền game đầy đủ 4 phòng theo
   thứ tự màn hình game, checklist nhập, việc đo trước khi nhập, ROI kỳ vọng [model] + khoảng rủi ro, 12 KPI dự kiến.
   Patch: notes/round2_official_patch.json.
4. Nếu trong lúc làm thấy model sai có bằng chứng game: KHÔNG sửa ngay — liệt kê, ước ảnh hưởng ROI, hỏi tôi.
5. npm run verify, commit, push, mở PR nháp. Báo tôi bằng tiếng Việt ngắn: ROI chốt, top 5 thay đổi lớn nhất, việc tôi phải làm trong game.
```
