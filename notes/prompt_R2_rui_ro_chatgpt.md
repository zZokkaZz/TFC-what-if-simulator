# Prompt gửi ChatGPT: Round 2 nên chơi an toàn hay mạo hiểm? (17/12/2026)

> Cách dùng: copy toàn bộ khối dưới đây vào ChatGPT. **Đính kèm ảnh "cách tính điểm / chọn số tính điểm"** của game nếu có. Nếu ChatGPT có quyền đọc GitHub, cho nó repo `zZokkaZz/TFC-what-if-simulator` (nhánh `main` + nhánh `claude/wonderful-brahmagupta-ijgzga`). Mọi số cần thiết đã có trong prompt, không đọc được repo vẫn làm được.

---

```text
BẠN LÀ AI: cố vấn chiến lược cho Team 102, cuộc thi VSCC 2027 (game The Fresh Connection, vòng chính thức, Challenge A). Bạn trả lời bằng tiếng Việt, thẳng, có số, có kết luận. Còn khoảng 1 giờ trước khi đội phải bấm nộp Round 2.

LUẬT BẮT BUỘC
1. Không bịa số. Mỗi số bạn dùng phải ghi nguồn: [game] = số của game; [mentor] = tài liệu mentor năm trước; [model] = mô hình của đội (ước lượng); [bạn ước] = bạn tự đoán, phải nói vì sao.
2. Chỗ nào không biết thì nói "không biết" và nói nó đổi quyết định thế nào.
3. Không đề xuất thêm đòn bẩy mới chưa có trong dữ liệu dưới đây (không đủ thời gian kiểm). Chỉ chọn giữa A, B, B+ (định nghĩa ở mục 3) hoặc nói rõ một chỉnh sửa nhỏ, có lý do.
4. Nếu có ảnh cách tính điểm đính kèm: đọc kỹ, chép lại nguyên văn luật xếp hạng trước khi phân tích.

=== 1. TÌNH HÌNH XẾP HẠNG ===
- Round 1 [game], bảng "Weighted ROI" (sau 1 round nên = ROI Round 1):
  1. Team 13: 28,40% · 2. Team 69: 26,91% · 3. Team 113: 26,21% · 4. "11 Percent": 24,70% · 5. Team 59: 22,81% · 6. **Team 102 (mình): 22,53%**.
- Mình cách hạng 5 chỉ 0,28 điểm. Muốn vào vòng Global cần top 5 (theo đội).
- Luật xếp hạng (Info Center > Score) [game], nguyên văn: "The final ranking is determined based on either the highest ROI achieved in the individual rounds or the highest weighted average ROI across all rounds." Đội chưa biết BTC dùng cách nào và trọng số từng round là bao nhiêu (xem ảnh đính kèm nếu có).
- "There is no carryover effect from one round to the next" [game]: mỗi round độc lập; đổi máy không mất phí, round sau đổi lại được.
- Đội top R1 thắng chủ yếu ở doanh thu hợp đồng (Gross margin +224k so với mình), không phải ở vận hành [model + game].
- Model của đội khớp game R1 rất sát: nhập đúng quyết định R1 → model 22,54%, game 22,53% [model vs game].

=== 2. ROUND 2 MỞ KHÓA GÌ [game] ===
- Thêm / bỏ dây chuyền (tối đa 3) và máy trộn, không phí mua bán; investment cộng / trừ ngay.
- Production interval tool (không tính breakdown, không tính obsolete).
- Forecasting theo SKU (bước 5%); promotional pressure (None/Light/Middle/Heavy; Heavy bán thêm 4,0–5,5%, khách value-for-money Convi và SAVE ×2); category management; dual sourcing (€40.000/năm); shortage rule.
- Inbox R2 [game] không nhắc "resilience" hay rủi ro NCC. Thư "Rejection components": "Inspection giảm breakdown nhưng không giảm tỷ lệ rejection".
- Đội chưa biết Round 3+ sẽ mở gì. Mentor [mentor]: "the challenges doesn't show the real hard part until Round 2 or Round 3"; inbox R1 gợi ý variant; có thể là tổ hợp nhiều variant.

=== 3. BA PHƯƠNG ÁN ===
Phần CHUNG của A, B, B+ (đội đã nhập trong game và kiểm từng ô khớp):
- Purchasing: giữ 5 NCC, chỉ hạ agreed reliability: Tight 87→82 (CI 0.9342), Transparant 93→88 (0.9648), Squeeze 88→85 (0.9311), Bio Mango 98 giữ (0.9891), C Plus Plus 90→85 (0.7060).
- Sales: SL hứa Super 96 / Convi 97 / SAVE 96; shelf life 72%; trade unit Pallet; promotion Super None, Convi Heavy, SAVE Heavy; forecast +5% cả 6 SKU; giữ order deadline, payment term 1 tuần, cat.mgmt 15 ô, shortage Proportional.
- Supply Chain: SS/lot NL Pack 3.1/1.2, PET 1.4/0.1, Orange 4.8/0.5, Mango 4.0/2.6, Vitamin C 5.0/2.0; interval/SS TP 3/3.1, 14/1.8, 6/2.1, 6/2.1, 15/2.0, 10/2.0; frozen 3 tuần.
- Ops: kho NL 400 chỗ / 2 FTE / intake 3; Fruitmix MQ; PM "A little", training Yes; 4 ca, SMED, increase speed; kho TP 1425 / 3 FTE; kiểm đầu vào Bio Mango + C Plus Plus.

KHÁC NHAU:
- A (an toàn, đang nhập trong game): dây chuyền Swiss Fill 2 thay Swiss Fill 1. Không kiểm đầu vào Tight / Transparant.
- B (mạo hiểm): TopSpeed 1 thay Swiss Fill 2. Không kiểm đầu vào Tight / Transparant.
- B+ (mạo hiểm có phòng hộ): như B nhưng BẬT kiểm đầu vào Tight (Pack) và Transparant (PET).

Thông số máy [game]:
| | Swiss Fill 2 | TopSpeed 1 |
| Tốc độ L/giờ | 2800 | 3000 |
| Operator/ca | 5 | 4 |
| Phí năm | €100.000 | €115.000 |
| Investment | €500.000 | €575.000 |
| Changeover formula/size (giờ) | 2/3 | 3/4 |
| Start-up loss | 10% | 15% |
| Tolerance | Middle | Narrow |
Tool game với bộ trên: Swiss Fill 2 tổng 95,8 giờ/tuần (đội đã bấm, khớp); TopSpeed 1 94,9 giờ/tuần [model, công thức tool đã khớp 158 dòng tool game].

Vì sao B cao hơn [model, mỗi round]: bớt 4 operator × €40.000/năm ÷ 2 × 4 ca = −€80.000 (chắc: số game + luật); phí máy +€7.500; doanh thu −€19.542 (SL thấp hơn 0,3–0,5 điểm vì changeover dài, start-up loss cao); Energy −€5.759; OP +€68.059; Investment +€60.153 (máy +75.000). → +1,33 điểm ROI.

=== 4. ẨN SỐ DUY NHẤT: TOPSPEED 1 HỎNG BAO NHIÊU ===
Bằng chứng:
- Mô tả TopSpeed 1 trong game [game, bản tiếng Anh mentor chép]: "Technical support has no complaints about breakdowns, but it is a condition that the packaging material must meet the specifications exactly, otherwise the TopSpeed 1 will break down irrevocably."
- Ghi chú mentor [mentor]: "meet specification ở đây là nếu dùng thì quality của Pack và PET phải high … nếu dùng máy này đặc biệt chú ý quality of packaging (nên set quality high + inspection) nếu ko sẽ breakdown toàn bộ". TopSpeed hợp "product cần sản xuất nhanh, volume lớn"; start-up loss lớn → không hợp SKU volume nhỏ.
- Mentor [mentor]: breakdown phụ thuộc rejection nguyên liệu, inspection, tolerance, improvement project.
- Bao bì của mình: Tight quality High, Transparant quality High [game]. Nhưng R1 vẫn có rejection Pack 3,5%, PET 2,8% [game R1], và mình KHÔNG kiểm đầu vào 2 NCC này.
- Swiss Fill 1 (Middle) ở R1: hỏng 6,3 giờ/tuần [game]; model 6,0.
- Model đặt Narrow = 1,25 × Middle [ước lượng, chưa round nào đo]. Model KHÔNG nối "bật kiểm đầu vào" với hỏng máy Narrow, nên B+ trong model chỉ thấy chi phí kiểm (~€2.150), không thấy lợi.

Kết quả model theo mức hỏng (× so với dây chuyền Middle):
| Phương án | hỏng | giờ hỏng/tuần | ROI web | thận trọng | ROBUST |
| A Swiss Fill 2 | (Middle) | 5,7 | 30,98 | 29,01 | 29,51 |
| B | ×1,0 | 5,3 | 32,50 | 30,06 | 30,75 |
| B | ×1,25 | 6,7 | 32,31 | 29,52 | 30,32 |
| B | ×1,5 | 8,0 | 32,11 | 28,97 | 29,85 |
| B | ×2,0 | 10,6 | 31,73 | 27,84 | 28,69 |
| B | ×3,0 | 15,9 | 30,19 | 24,97 | 25,17 |
| B+ | ×1,0 / 1,25 / 1,5 / 2 / 3 | như B | 32,44 / 32,25 / 32,05 / 31,67 / 30,14 | 30,00 / 29,46 / 28,91 / 27,78 / 24,91 | 30,69 / 30,26 / 29,79 / 28,64 / 25,11 |
ROBUST = trung bình (ROI thận trọng, ROI khi SL giao thật thấp hơn model 1 điểm, 2 điểm). Ở ×3, SL giao rơi xuống 95,9 / 96,1 / 95,7 (dưới mức hứa 96 / 97 / 96) → bị phạt.
Hòa vốn B so với A: theo ROBUST ~×1,6–1,7; theo ROI web ~×2,6.
"Hỏng irrevocably" có thể nặng hơn ×3 rất nhiều — model không mô tả được kịch bản đó.

Rủi ro chung cả 3 phương án (không phải lý do chọn A hay B) [model]: promotion làm nhu cầu biến động hơn (σ ×1,25 → ROBUST ~26%), NCC giao kém hơn khi hạ cam kết lần 2, SAVE giao thấp hơn model 1,7 điểm (R1 model lạc quan 1,3 điểm).

=== 5. MENTOR NÓI GÌ VỀ RỦI RO [mentor, top 1 Global Qualification, hạng 3 Global Final] ===
- "If the ROI are very close (about 0.01% difference, choose the safer one)."
- "Best ROI doesn't mean it's the best choice, as sometimes the best ROI on theory involves risk. When risk happens, you're simply doomed. So avoid the risk or you will regret later." (viết trong mục chọn NCC ở variant có rủi ro)
- Order deadline: "trade-off between contract index and service level … For me, for peace of mind, I choose the safe options."
- "Avoid Triple Death": một lỗi (obsolete / hỏng) → thiếu hàng → phạt SL → sản xuất lại → vượt capacity → thuê ngoài → adherence ↓ → SL ↓ thêm. "two teams have nearly identical decisions but their ROI gap can still measured in percentages (1-10%)."
- Mentor từ đội bét bảng R1 (ROI −20%) thành vô địch VSCC 2023: vì phải "giành top 1 trong tất cả các vòng thi còn lại". Global Final: dẫn đầu suốt nhưng vòng cuối copy-paste nhầm, ROI rớt, nhờ điểm các vòng trước vẫn hạng 3 chung cuộc. Bài học: nộp sớm vài tiếng; kiểm input.
- "What is actually being measured here is the ability to produce good decisions consistently."
- Agile = Risk hedging + responsive: "khi supply chain có risk … an toàn là trên hết".

=== 6. VIỆC CỦA BẠN ===
Trả lời theo đúng thứ tự:
A. Luật điểm: chép luật (từ ảnh nếu có). Phân tích 2 cách xếp hạng:
   (i) lấy ROI round cao nhất; (ii) trung bình có trọng số các round (nếu ảnh có trọng số thì dùng; không có thì xét 2 trường hợp: trọng số đều, và trọng số tăng dần theo round).
   Với mỗi cách: mạo hiểm ở Round 2 lợi / hại thế nào cho mục tiêu "lọt top 5"?
B. Ước xác suất TopSpeed 1 (B+, có kiểm bao bì) hỏng ≤ ×1,6 dây chuyền thường. Ghi rõ lập luận từ mô tả game + mentor + rejection 3,5% / 2,8%. So với B (không kiểm).
C. Kỳ vọng và rủi ro: tính ROI kỳ vọng và xác suất tụt dưới mức A cho A, B, B+ theo xác suất ở bước B. Cho biết "đuôi xấu" (hỏng nặng irrevocably) nằm ở đâu.
D. Giá trị thông tin: thử TopSpeed ở R2 (không carryover, đổi lại free) giúp gì cho R3+? Đáng bao nhiêu nếu round sau trọng số cao hơn?
E. Đối thủ: top 1 R1 28,4%; các đội khác cũng có R2 mở khóa. Mức ROI R2 nào nhiều khả năng đủ top 5? A (~31%) có đủ không? Lập luận, không bịa số đội khác.
F. KẾT LUẬN: chọn A, B hay B+. Một câu lý do chính. Nếu chọn B/B+: các bước sửa trong game (Operations > bottling: Select TopSpeed 1 → 4 ca, tick SMED, tick Increase speed → gán 6 SKU sang TopSpeed 1 → Discard Swiss Fill 2; B+: Operations > inbound > Per supplier: bật Raw materials inspection cho Tight và Transparant) và con số tool phải thấy (TopSpeed 1 ≈ 94,9 giờ/tuần).
G. Danh sách 3 việc kiểm cuối trước khi bấm nộp, và 3 chỉ số xem sau round để biết cược đúng hay sai (gợi ý: giờ breakdown TopSpeed ≤ ~8 là thắng, > ~10 là thua; production plan adherence; SL order lines từng khách so với 96/97/96).

Định dạng: mục A–G, mỗi mục ngắn, có bảng nếu cần. Cuối cùng một dòng: "CHỌN: …".
```
