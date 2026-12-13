# Prompt gửi ChatGPT — soi bộ CHỐT Round 2 (13/12/2026)

Copy nguyên khối dưới đây. Không có mã đội, không có thông tin cá nhân.

```text
Bạn là chuyên gia supply chain và là người đã chơi nhiều game The Fresh Connection (TFC). Việc của bạn là PHẢN BIỆN, không phải khen.
Đội tôi (Team 102, VSCC 2027, vòng chính thức) sắp nộp Round 2. Hai AI (Claude Code và Antigravity) đã tối ưu xong.
Hãy tìm: (1) đòn bẩy còn bỏ sót có thể đẩy ROI lên, (2) blind spot: chỗ cả hai AI có thể hiểu sai luật game hoặc đánh giá sai rủi ro,
(3) ô nào trong bộ chốt bạn thấy nguy hiểm.

LUẬT TRẢ LỜI (bắt buộc)
- Không bịa luật hay số của game. Mỗi ý ghi rõ nguồn: [luật TFC chắc chắn] / [kinh nghiệm chơi, chưa chắc] / [suy luận].
- Bạn KHÔNG chạy được model của chúng tôi. Đừng đưa số ROI như thể đã tính; chỉ ước chiều (+/−) và độ lớn thô, kèm cơ chế.
- Mọi đề xuất phải nhập được trong game: ghi đúng màn hình, ô, giá trị. Tôi sẽ chạy từng đề xuất qua model rồi mới quyết.
- Nếu đề xuất chỉ có lợi khi một giả định chưa kiểm là đúng, nói rõ giả định đó và cách kiểm nó TRƯỚC khi nộp (tool miễn phí, Calculate CI, tooltip...).

========== BỐI CẢNH ==========
- 1 round = 26 tuần. ROI = Operating profit / Investment. Operating profit = Realized revenue − COGS − Indirect cost.
  Investment = Fixed assets + Machines + Stock + Payment terms (phải thu − phải trả). Xếp hạng bằng ROI.
- Round 1 đội ta: ROI 22,53% [game], hạng 6. Đội hạng 1 R1: 28,4% [game].
- Sản phẩm: 6 SKU nước ép: Orange 1L, Orange/Mango 1L, Orange/Mango+C 1L (C-power 1L), Orange PET, C-power PET, Orange/Mango PET.
  Nguyên liệu: Pack 1L, PET, Orange (tank), Mango (IBC), Vitamin C (IBC).
- 3 khách: Super, Convi, SAVE (Convi và SAVE là khách "value for money"). Round 2 có thêm: forecast là ô của Sales (promotion KHÔNG tự tăng forecast),
  nhiều dây chuyền / máy trộn, category management, dual sourcing.
- Frozen period 3 tuần. Shortage rule Proportional.

Model của chúng tôi (web app what-if, đã hiệu chỉnh theo 5 round thật: trial R0–R2, chính thức R0–R1):
- Bộ quyết định R1 nhập vào model ra 22,40% (game R1 thật 22,53%).
- Contract index (CI) lấy từ bảng Negotiate đo trong game. CI cộng dồn từng thay đổi, đã kiểm lệch 0.0000.
- Thiếu service level: attained CI = CI − 2 × (CI − CI bảng tại SL đạt). Vượt SL: thưởng ½ độ tăng CI trên bảng.
- Hạ agreed reliability NCC 5 điểm thì giao đúng hạn thật giảm ~10 điểm (×2). Game R1: ×1,3–×2,7, TB ×1,9.
- Obsolete theo tuổi tồn so với shelf life khách đòi. Water ≈ €344 mỗi lô sản xuất (khớp 5 round). Energy theo giờ chạy dây chuyền.
- Chưa mô hình hoặc yếu: frozen period, shortage rule / customer priority (hệ số 0), RM inspection ↔ hàng lỗi,
  hỏng máy theo tolerance của dây chuyền mới (ước lượng), order deadline (chỉ ước lượng tác động SL),
  shelf life lúc giao cho khách.
- Model đang lệch game R1 ở: obsolete (model 4,0% vs game 1,9%, model bi quan), tràn kho TP (model 2,5k vs game 13,9k),
  scrap (model 29k vs game 12,6k), tồn NL (model 4,00 vs game 3,37 tuần).

CẬP NHẬT MỚI NHẤT (13/12 tối) — mọi số trong prompt này đã tính SAU bản sửa này:
- Đã sửa 2 dòng có bằng chứng ở cả 5 round thật: Water = Water R0 × (số lô mới ÷ R0) (game ≈ €343–349/lô ở mọi round);
  Energy = Energy R0 × (1 + 0,45% × Δ giờ chạy dây chuyền/tuần) (khớp trial R2 và chính thức R1 ±1%; số ca không làm đổi Energy).
  Hệ quả: interval ngắn tốn Water hơn (CHỐT Water €41k, R1 €34k [game]); dây chuyền nhanh hơn tiết kiệm Energy (CHỐT €197k, R1 €200k [game]).
- KHÔNG sửa 4 chỗ (tràn kho TP, scrap, obsolete, tồn NL) vì lệch ngược chiều giữa các round hoặc sửa sẽ làm sai round khác.
- Sau sửa đã tối ưu lại từ bộ CHỐT (3 lần chạy): bộ CHỐT giữ nguyên. Thử riêng Orange 1L interval 4–5 ngày, Orange PET 7, shelf life 71%: đều thấp hơn.
- ROI CHỐT 31,24% → 31,20%. Nếu chỉnh thêm tràn kho TP + scrap theo game R1: 31,48% (bộ R1 nhập lại ra 22,54% vs game 22,53%).
- Câu hỏi riêng cho bạn: theo kinh nghiệm TFC, Water / Energy còn phụ thuộc gì khác (loại dây chuyền, máy trộn, sản lượng, kho lạnh)?
  Có luật nào cho thấy đổi Swiss Fill 1 → Swiss Fill 2 làm Energy mỗi giờ khác đi không?

Cách chấm: ROBUST = TB (ROI thận trọng, ROI khi SL thật thấp hơn model 1 điểm, 2 điểm). Chọn bộ có ROBUST cao nhất, không dựa vào lợi ảo.
Thử thêm: nhu cầu biến động ×1,25 và ×1,5, promotion bán thêm ở biên thấp / cao, NCC giao kém thêm 5 điểm, hạ cam kết NCC tệ ×3 / ×4.

========== BỘ CHỐT (đang nhập = quyết định R1 → nhập R2) ==========
PURCHASING (chỉ đổi Agreed delivery reliability trên hợp đồng đang có; NCC, payment term 8 tuần, quality, transport giữ)
- Pack 1L Tight: 87 → 82 (CI 0.9692 → 0.9342 [game])
- PET Transparant: 93 → 88 (0.9998 → 0.9648)
- Orange Squeeze: 88 → 83 (0.9521 → 0.9171)
- Mango Bio Mango: 98 giữ (0.9891)
- Vitamin C C Plus Plus: 90 → 85 (0.7410 → 0.7060)

SALES
- Super: SL 92 → 96, shelf life 68 → 72, trade unit Box → Pallet, promotion Light → None, deadline 17.00, payment 1 tuần (CI 0.9319 → 1.0492)
- Convi: SL 92 → 97, shelf 68 → 72, Pallet layer → Pallet, Light → Heavy, deadline 12.00, payment 1 tuần (0.9479 → 1.0432)
- SAVE: SL 92 → 96, shelf 68 → 72, Pallet, Light → Heavy, deadline 20.00, payment 1 tuần (0.9253 → 0.9933)
- Forecast: +5% cả 6 SKU. Category management: giữ 15 ô (không bỏ SKU). Shortage rule Proportional.

SUPPLY CHAIN
- NL safety stock / lot size (tuần): Pack 2.1→3.1 / 1.2; PET 1.4 / 0.3→0.1; Orange 4→4.8 / 0.5; Mango 4.6→4 / 2.6; Vitamin C 4.4→5 / 2.1→2
- TP interval (ngày) / safety stock (tuần): Orange 1L 4→3 / 2.8→3.1; O/Mango 1L 15→14 / 2.2→1.8; C-power 1L 6 / 2.5→2.1;
  Orange PET 8→6 / 2→2.1; C-power PET 15 / 2.7→2; O/Mango PET 10 / 2.4→2. Frozen 3 tuần.

OPERATIONS
- Kho NL 500 → 400 pallet, 2 FTE, intake 3 ngày. Kiểm NL: chỉ Bio Mango và C Plus Plus.
- Máy trộn Fruitmix MQ (giữ). PM "A little", training Yes.
- Dây chuyền Swiss Fill 1 → Swiss Fill 2 (cùng phí €100k/năm, cùng 5 operator/ca, nhanh hơn: tool 89,8 vs 99,5 giờ/tuần), 4 ca, SMED, increase speed; Discard Swiss Fill 1.
- Kho TP 1465 → 1425 pallet, 3 FTE.

KẾT QUẢ [model]
- CHỐT: ROI 31,20%, thận trọng 29,14%, ROBUST 29,70%. OP €1,144M, Investment €3,668M, Revenue €4,339M.
- Bộ R1 nhập lại: ROI 22,40%, OP €0,814M, Investment €3,633M.
- Đóng góp lớn nhất: SL hứa cao hơn (+3,8 điểm), promotion + forecast +5% (+2,8), Swiss Fill 2 (+1,5), interval (+1,4), NL SS/lot (+1,0).
- Khoảng rủi ro: ROI 29,4–33,5%. Nhu cầu biến động ×1,25: ROBUST ~26%.

ĐÃ THỬ VÀ KHÔNG LẤY (có số [model])
- TopSpeed 1: +1,3 ROI nhưng tolerance Narrow chưa đo; hỏng ×2 thì −1,0 ROBUST.
- Đổi order deadline SAVE: 32,08% nhưng chỉ lợi nếu deadline thật sự tăng SL (trial cũ: không tăng).
- 3 ca: ROI 32,33% nhưng ROBUST 28,86%, SL chỉ dư 0,2–0,8 điểm. 5 ca: thua mọi kịch bản.
- Tắt kiểm NL (+0,01, lợi ảo), interval > 15 ngày (vượt frozen), NCC Pack AA Packs (hạ 8–9 điểm so với niêm yết),
  Super promotion Heavy, shelf life 73%, dual sourcing (−0,55), bỏ SKU (mất margin nhiều hơn tiết kiệm).
- Bộ của Antigravity / Codex (vòng 1) tụt sâu hơn khi nhu cầu biến động ×1,25 (21,9–25,6 vs 25,98) vì SS thành phẩm mỏng.
  Codex chọn interval Orange 1L 6 ngày (−1,95 ROBUST hiệu chỉnh), Convi không promotion (−0,79), shelf life 69% (−0,24 đến −0,59 mỗi khách).

========== VIỆC CỦA BẠN ==========
1. Đòn bẩy bỏ sót: liệt kê tối đa 10, xếp theo (lợi kỳ vọng × độ chắc). Gợi ý vùng nên soi nhưng đừng giới hạn ở đây:
   payment term khách / NCC và Investment; promotion horizon; trade unit / delivery window NCC; máy trộn khác; mix SKU / customer priority;
   cách game tính obsolete và shelf life lúc giao; forecast khác +5% theo từng SKU; dùng 2 dây chuyền; frozen period.
2. Blind spot: luật game nào bạn nghĩ model (hoặc cả hai AI) đang hiểu sai? Hậu quả nếu đúng là sai?
3. Ô nguy hiểm trong bộ CHỐT: ô nào có thể làm ROI tụt mạnh nếu game khác model? Đề xuất mức an toàn hơn và cái giá phải trả.
4. Rủi ro nhập liệu: bước nào trong game dễ làm sai (Select / Discard dây chuyền, forecast, Deal CI) và cách tránh.

Trả lời bằng tiếng Việt, dạng bảng:
| # | Loại (đòn bẩy / blind spot / ô nguy hiểm / nhập liệu) | Màn hình > ô > giá trị đề xuất | Cơ chế | Chiều và độ lớn thô | Nguồn (luật / kinh nghiệm / suy luận) | Giả định cần đúng + cách kiểm trước khi nộp |
Cuối cùng: 3 việc bạn sẽ làm nếu là đội tôi, theo thứ tự ưu tiên.
```
