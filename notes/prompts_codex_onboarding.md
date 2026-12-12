# 3 prompt cho Codex (ChatGPT) hiểu sâu dự án TFC — 12/12/2026

Mục đích: cho Codex đọc từ đầu để hiểu dự án. Sau 3 prompt, nó có thể làm AI tối ưu thứ ba, chạy song song với Claude Code và Antigravity (xem `notes/prompts_toi_uu_R2.md`).

Ba prompt đều **chỉ đọc và chạy thử**. Codex không sửa code, không push. Mỗi prompt ghi lại những gì nó hiểu vào `review/codex/`, để nếu mất chat thì vẫn làm tiếp được.

## Cài đặt (làm 1 lần)
1. Ở ô chat, bấm **Choose project** rồi chọn thư mục repo `TFC-what-if-simulator` trên máy. Có thể dùng chính thư mục Antigravity đang dùng.
   - Chưa có thư mục repo thì để **This computer**. Prompt 1 sẽ tự tải repo về.
2. Chọn model **GPT-6.3 Astra**, mức **Extra High**.
3. Giữ quyền ở mức **Ask for approval**. Khi nó xin chạy lệnh đọc / `npm` / `npx` / `git fetch` thì bấm cho phép. Nếu nó xin `git push`, `git commit` hoặc xóa file thì **từ chối**.
4. Dán từng prompt một. Prompt sau chỉ dán khi prompt trước đã xong và nó đã báo tên file đã ghi.

---

## Prompt 1 — Dự án là gì, game là gì, vòng trial

```text
Bạn sẽ làm việc với repo TFC-what-if-simulator: web app mô phỏng "what-if" cho game quản trị chuỗi cung ứng The Fresh Connection (TFC),
do một đội 4 người (VSCC 2027) dùng để thử quyết định trước khi nộp vào game thật. Tôi là CEO đội. Trả lời tiếng Việt, câu ngắn, có số.
Ở cả 3 prompt: CHỈ ĐỌC và chạy thử. Không sửa file trong src/, tests/, data/, scripts/; không commit, không push.
Chỉ được ghi vào thư mục review/codex/.

0. Tìm repo: thư mục đang mở (hoặc thư mục con) có HANDOFF.md. Không có thì:
   git clone https://github.com/zZokkaZz/TFC-what-if-simulator.git
   Rồi: git fetch origin ; git switch main ; git pull --ff-only. Ghi commit đang đọc (git log --oneline -1).
   npm install ; npm run verify → báo số test đạt / tổng. Sau đó: git restore dist/ docs/ src/data/

1. Đọc kỹ theo thứ tự: CLAUDE.md (LUẬT SỐ 1: không bịa số — bạn cũng phải theo), HANDOFF.md, PROGRESS.md, README (nếu có).
2. Đọc vòng TRIAL (luyện tập, dữ liệu data/TFC_Round0.xlsx, TFC_Round1.xlsx, TFC_Round2.xlsx):
   ROUND1_ANALYSIS.md, ROUND1_BACKTEST.md, ROUND2_BACKTEST.md, notes/round2_bien_ban.md.
   Mở thẳng các file .xlsx trong data/ (đọc tên tab, tiêu đề cột) để biết dữ liệu gốc trông thế nào.
3. Ghi review/codex/01_boi_canh.md gồm:
   a. Game TFC: 4 VP, 1 round = 26 tuần, ROI = Operating profit / Investment, các chuỗi tác động chính giữa phòng ban.
   b. Mục tiêu và ràng buộc của app (1 file HTML, Firebase chỉ để đồng bộ, không bịa số, neo số theo sheet).
   c. Vòng trial: từng round đội quyết định gì, ROI game bao nhiêu, model dự báo bao nhiêu, lệch ở đâu, đã sửa gì.
   d. 10 bài học lớn nhất từ trial (có số).
   e. Những gì bạn CHƯA hiểu hoặc thấy mâu thuẫn giữa các file.
Báo tôi bản tóm tắt 10–15 dòng + đường dẫn file.
```

---

## Prompt 2 — Model đang có gì, chạy thế nào, tin được tới đâu

```text
Tiếp tục (vẫn chỉ đọc, chỉ ghi review/codex/). Đọc review/codex/01_boi_canh.md của bạn trước.
1. Đọc MODEL_GUIDE.md, rồi ASSUMPTIONS.md (toàn bộ; ghi chú mục nào là luật game đã xác minh, mục nào là ước lượng).
2. Đọc code model theo luồng simulate(): src/model/simulate.ts → forecast.ts → ops.ts, machines.ts → supplyChain.ts → purchasing.ts →
   sales.ts, ciLookup.ts → finance.ts → anchor.ts (neo số theo sheet) → kpi.ts, warnings.ts. Hệ số: src/model/assumptions.ts (COEFFS).
3. Đọc các test quan trọng: tests/sheet-fidelity, official-fidelity, calibration, backtest-r1, backtest-r2, backtest-official-r1,
   fuzz-invariants, production-tool. Hiểu mỗi test chứng minh điều gì.
4. Tự kiểm bằng tay: chạy
     bash:       OFFICIAL_R2=1 npx tsx scripts/eval.ts '[{"name":"4 ca","patch":{"ops":{"shifts":3}}}]'
     PowerShell: $env:OFFICIAL_R2='1'; npx tsx scripts/eval.ts <file.json>   (ghi JSON ra file trước)
   Thử 5 thay đổi ở 4 phòng khác nhau, giải thích vì sao ROI đổi như vậy bằng chính code.
5. Ghi review/codex/02_model.md:
   a. Sơ đồ luồng tính (mỗi phòng: input → output → nối sang phòng nào, file:dòng).
   b. Bảng hệ số / giả định: tên, giá trị, nguồn, trạng thái (đã xác minh / ước lượng), ảnh hưởng ROI nếu sai.
   c. Những chỗ model CHƯA mô hình (giữ số R0 / bỏ qua) — đây là nơi dễ sinh "lợi ảo" khi tối ưu.
   d. Độ tin cậy: model khớp game ở đâu (số backtest), lệch ở đâu.
   e. Nghi ngờ / lỗi bạn thấy (chỉ ghi, không sửa).
Báo tôi tóm tắt 10–15 dòng + đường dẫn file.
```

---

## Prompt 3 — Vòng chính thức R0, R1 (kết quả thật), Round 2 mới, mục tiêu

```text
Tiếp tục (vẫn chỉ đọc, chỉ ghi review/codex/). Đọc lại 01_boi_canh.md và 02_model.md của bạn.
1. Vòng CHÍNH THỨC: data/official/*.xlsx (R0, R1 quyết định, R1 kết quả, R2), notes/BRIEFING_R1_official.md,
   notes/round1_official_phuong_an.md (phương án R1 đã nộp), OFFICIAL_R1_ANALYSIS.md (toàn bộ, nhất là mục 7–9: kết quả R1,
   vì sao đội top đạt 28,4%), notes/phan_bien_antigravity_ketqua.md, notes/phan_bien_antigravity_r2.md.
2. Round 2: notes/R2_official_doc_file.md, notes/R2_official_khoi_dong.md, ASSUMPTIONS.md mục 46–50, tab Round 2 trên web
   (npm run build rồi mở dist/index.html, hoặc đọc src/ui/Round2Tab.tsx). Liệt kê MỌI ô quyết định mới / mở khóa của R2.
3. Mục tiêu sắp tới: notes/prompts_toi_uu_R2.md (Claude Code + Antigravity tối ưu song song rồi phản biện chéo; bạn sẽ là bên thứ 3).
4. Ghi review/codex/03_chinh_thuc_R2.md:
   a. Official R0: vấn đề chính, ROI game.
   b. Official R1: đội quyết định gì, ROI game 22,53%, model dự báo bao nhiêu trước / sau hiệu chỉnh; cái gì đã KIỂM CHỨNG bằng số game
      (liệt kê), cái gì chưa.
   c. Vì sao đội top 28,4%: các nguyên nhân + số.
   d. Round 2: mọi ô mới, model đã có chưa, phần nào là ước lượng.
   e. Bộ R2 đang nhập: ROI model 22,39% — tự chạy lại để xác nhận.
   f. Danh sách đòn bẩy bạn nghĩ có thể đẩy ROI R2 lên cao nhất, xếp theo kỳ vọng, kèm rủi ro "lợi ảo" của từng cái.
      CHƯA tối ưu — chỉ lập danh sách.
   g. Câu hỏi bạn cần tôi trả lời trước khi tối ưu.
Báo tôi tóm tắt 15 dòng + đường dẫn file. Sau đó chờ: tôi sẽ dán Prompt B trong notes/prompts_toi_uu_R2.md
(bạn thay mọi chỗ "antigravity" bằng "codex": thư mục review/codex/, không đọc review/claude/ và review/antigravity/).
```
