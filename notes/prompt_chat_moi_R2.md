# 2 prompt cho chat Claude Code mới — Round 2 chính thức

Mở chat Claude Code mới trên repo `zZokkaZz/TFC-what-if-simulator`.
- **Prompt 1:** dán trước, chưa gửi file. Chat chỉ đọc, hiểu, kiểm model, rồi báo lại.
- **Prompt 2:** dán sau khi Prompt 1 đã báo xong. Gửi kèm file Excel Round 2 (đính kèm vào chat, hoặc upload lên thư mục gốc repo trên GitHub trước).

## Prompt 1 — Đọc hiểu, chưa làm gì

```
Mình là VP Operations, game The Fresh Connection, vòng CHÍNH THỨC. Vừa xong Round 1 (ROI 22,53%, hạng 6; đội top 28,4%). Sắp sang Round 2: nhiều tính năng mới mở khóa, mục tiêu đẩy ROI lên cao hẳn. Lượt này CHỈ ĐỌC VÀ HIỂU: không sửa code, không sửa model, không tạo file.

Trả lời tiếng Việt, câu ngắn, giải thích bằng số và hậu quả. Mình không tự gõ git hay terminal: bạn tự làm.

1. git fetch và pull main.
2. Đọc theo thứ tự:
   HANDOFF.md → notes/R2_official_khoi_dong.md → CLAUDE.md → OFFICIAL_R1_ANALYSIS.md (nhất là mục 9, 9.5, 9.6) → ASSUMPTIONS.md mục 42–45 → MODEL_GUIDE.md → PROGRESS.md (vài mục đầu).
3. Chạy npm install, rồi npm run verify. Phải xanh 582/582. Đỏ thì báo, không tự sửa.
4. Báo lại cho mình, khoảng 15 dòng:
   - Round 1: kết quả, vì sao thua đội top, bài học cho R2 (hứa SL, shelf life, tồn TP, số ca).
   - Model: khớp game R1 đến đâu; chỗ nào lạc quan, chỗ nào bi quan; cái gì chưa có trong model.
   - Hướng R2 và các tính năng nghe nói sẽ mở khóa; khi nhận file R2 bạn sẽ làm gì theo thứ tự nào.
   - Câu hỏi bạn cần mình trả lời trước Round 2 (vd Team 102 hay Team 48).
5. Dừng ở đó, chờ mình gửi file Round 2.
```

## Prompt 2 — Gửi file Round 2, bắt đầu làm

```
Đây là file Round 2 chính thức (mình gửi kèm / đã upload lên repo). Round 2 mở khóa nhiều thứ so với Round 1. Mục tiêu: vượt 28%, nhắm 30%+, nhưng KHÔNG BỊA SỐ.

Bước A — Nhận và đọc file (làm ngay):
- Pull main.
- Đưa file vào data/official/TFC_Official_R2.xlsx (đúng mục 5 notes/R2_official_khoi_dong.md). Không đè file R0 / R1.
- Đọc hết các tab, rồi lập bảng cho mình:
  (a) mọi ô quyết định R2 và các lựa chọn;
  (b) cái gì MỚI hoặc MỞ KHÓA so với R1 (máy trộn / dây chuyền, dual sourcing, forecasting, promotion, category management…);
  (c) luật Info Center của từng tính năng mới;
  (d) quyết định đang nhập sẵn và bảng CI Negotiate.
- Với mỗi tính năng mới, nói rõ:
  - model đã có hay chưa;
  - luật lấy từ đâu;
  - cái gì chắc, cái gì ước lượng;
  - ước tính có thể đẩy ROI bao nhiêu.
- Thiếu luật thì ghi "thiếu dữ liệu" và hỏi mình (hoặc viết prompt Claude in Chrome đọc Info Center). Không tự bịa công thức.
- DỪNG, chờ mình chọn làm tính năng nào trước.

Bước B — Sau khi mình gật:
- Đưa dữ liệu R2 vào model (build script + test "số = đúng sheet"), mở khóa ô trên web.
- Lập phương án R2:
  - xuất phát từ bộ P1 và bài học R1;
  - thử từng option mới;
  - xếp hạng theo ROI khi SL trượt 1,5 điểm.
- Ra bảng điền cho đội, kèm mức SL hứa từng khách đã khử lệch (SAVE trừ thêm).
- Mỗi bước xong: npm run verify xanh → commit, push nhánh claude/..., mở PR nháp (mình tự merge) → cập nhật PROGRESS / ASSUMPTIONS / HANDOFF.
```
