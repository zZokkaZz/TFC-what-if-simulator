# Prompt cho Claude Code (phiên mới hoặc tài khoản khác): Round 2 an toàn hay mạo hiểm? (17/12/2026)

> Cách dùng: mở phiên Claude Code trên repo `zZokkaZz/TFC-what-if-simulator`, dán khối dưới đây. Phiên đó tự chạy model, không cần copy số.

---

```text
Mình là CEO Team 102 (VSCC 2027, The Fresh Connection, vòng chính thức). Còn khoảng 1 giờ trước khi nộp Round 2. Trả lời tiếng Việt, ngắn, có số.

ĐỌC TRƯỚC (theo thứ tự, chỉ đọc phần cần):
1. CLAUDE.md mục 0 (LUẬT SỐ 1: không bịa số; số model gắn [model]; số game gắn [game]).
2. notes/round2_hai_phuong_an_day_chuyen.md (A Swiss Fill 2 vs B TopSpeed 1: quyết định đầy đủ, chênh chi phí, bảng mức hỏng).
3. notes/round2_official_patch.json: #0 = A (CHỐT, đội đã nhập trong game), #2 = B (TopSpeed 1), #3 = B+ (TopSpeed 1 + bật kiểm đầu vào Tight + Transparant).
4. Mentor: notes/mentor-sharing/"TFC Public Sharing 88191b7fd9f383c9891d01266400f24f.md" — dòng 60–140 (câu chuyện bét bảng → vô địch, Global Final mất ngôi vì nhập nhầm), 712–757 (Strategy, Agile = risk hedging), 940–970 (chọn NCC: "If the ROI are very close … choose the safer one"; "Best ROI … involves risk … you're simply doomed"), 2006–2026 (order deadline "safe options"; bảng 3 máy: TopSpeed 1 "packaging material must meet the specifications exactly, otherwise … break down irrevocably"; ghi chú "nên set quality high + inspection"), 2481–2490 (breakdown phụ thuộc rejection, inspection, tolerance, improvement), 2845–2860 (Tricks: inbox R1 đoán variant, độ khó lộ ở R2–R3), 2910–2980 (Advices, Triple Death). Kèm notes/mentor_sharing_phan_tich.md và notes/mentor_buoi_trao_doi_phan_tich.md.
5. Bảng xếp hạng R1 + cách tính điểm: tab R1_Ranking trong data/official/TFC_Official_R1_KQ.xlsx (top 5: 28,40 / 26,91 / 26,21 / 24,70 / 22,81; mình hạng 6 với 22,53). Luật: src/data/official/round0.json, rules "Instruction > Score" ("either the highest ROI achieved in the individual rounds or the highest weighted average ROI across all rounds").
6. Inbox R2: tab R2_Ops_inbox, R2_Pur_inbox, R2_Sales_inbox trong data/official/TFC_Official_R2.xlsx. KHÔNG chép tên người vào repo / câu trả lời.
Nếu mình gửi kèm ảnh "cách tính điểm": đọc, chép nguyên văn luật + trọng số.

CHẠY (không sửa model, không sửa data/, không đổi hệ số):
- npm install && npm run verify (phải xanh), xong: git checkout -- src/data/ dist docs
- OFFICIAL_R2=1 npx tsx scripts/chot-r2.ts notes/round2_official_patch.json#0   (và #2, #3)
- Quét mức hỏng TopSpeed: đổi TẠM EST.toleranceMult.Narrow (src/model/assumptions.ts) = 1.0 / 1.25 / 1.5 / 2 / 3 trong một script nháp scripts/_*.ts (xóa sau), in ROI web, thận trọng, ROBUST (= TB thận trọng, SL trượt 1, 2 điểm), giờ breakdown, SL từng khách. Số đã có (13/12, 17/12): A 30,98 / ROBUST 29,51; B ×1,25 32,31 / 30,32; ×2 31,73 / 28,69; ×3 30,19 / 25,17; B+ thấp hơn B 0,06 (model không nối inspection với hỏng Narrow).

TRẢ LỜI:
A. Luật điểm: 2 cách xếp hạng (round cao nhất / trung bình có trọng số). Mỗi cách: mạo hiểm ở R2 lợi hay hại cho mục tiêu top 5?
B. Mentor nói gì về rủi ro và về TopSpeed 1 (trích dòng). Đối chiếu: bao bì mình quality High nhưng rejection R1 Pack 3,5%, PET 2,8% [game], chưa kiểm đầu vào 2 NCC này; inbox R2 [game]: "Inspection giảm breakdown nhưng không giảm tỷ lệ rejection".
C. Xác suất (ghi rõ là ước đoán, nêu lý do) TopSpeed hỏng ≤ ×1,6 cho B và B+. ROI kỳ vọng, xác suất thua A, đuôi xấu.
D. Giá trị thông tin cho R3+ (không carryover, đổi máy free).
E. Kết luận A / B / B+, một câu lý do. Nếu B/B+: bước sửa trong game + số tool TopSpeed 1 phải thấy (~94,9 giờ/tuần, forecast +5% đã lưu) + web phải ra (B 32,31%, B+ 32,25%).
F. 3 chỉ số xem sau round.

Ghi kết quả vào notes/round2_quyet_dinh_rui_ro.md, commit + push nhánh claude/... của phiên (không push main). Commit không ghi tên model, không ghi mã đội.
```
