# Round 2 chính thức — 3 phương án tối ưu (Claude Code, vòng 1 độc lập)

Ngày 13/12/2026. Trọng tài chung: `OFFICIAL_R2=1 npx tsx scripts/eval.ts review/claude/r2_phuong_an.json` (model, dữ liệu, test **không đổi**). Mọi số là **[model]** trừ khi ghi [game].
Gốc = bộ R2 đang nhập (= quyết định R1): ROI 22,39%, ROBUST 21,05% [model]. R1 thật: ROI 22,53% [game], hạng 6; đội hạng 1 R1: 28,4% [game].

- **ROBUST** = TB(ROI thận trọng, ROI khi SL trượt 1 điểm, ROI khi SL trượt 2 điểm) — luật xếp hạng của đề. ROI chính chỉ để tham khảo.
- **TB 3 tình huống** = TB ROBUST của 3 tình huống, **mọi phương án như nhau**: bình thường; σ nhu cầu tuần ×1,25; nhu cầu promotion ở biên thấp khoảng luật game. Đây là **mục tiêu tối ưu cuối của cả 3 phương án**. 3 phương án khác nhau ở bộ đòn bẩy được dùng (AN TOÀN ít nhất, TẤN CÔNG mọi đòn bẩy; Phụ lục C).
- Vì sao không chỉ tối đa ROBUST: luật game ghi promotion ↑ → nhu cầu biến động ↑, model giữ CV R0 (chưa tính); nhu cầu R2 cũng có thể biến động hơn R1. Bộ tối đa ROBUST hứa SL sát, SS TP mỏng: σ ×1,25 là mất 7,8 điểm (bộ có promotion) / 11,7 điểm (bộ không tăng promotion). TẤN CÔNG chỉ mất 3,8 điểm, đổi lại ROBUST thấp hơn trần 0,33 điểm.

**Đã chấm 2.000.994 kịch bản**: Bước 2: tối ưu ILS (đợt 1–2) 789.505; Bước 3–4: tối ưu lại cục bộ (ROBUST / TB nhiều tình huống) 640.562; Bước 3: lưới tương tác 10.473; Bước 4: biến thể "không dựa" 544.209; Bước 1: độ nhạy 2.194; Bước 2: chạy thử 90 giây 14.051.
Loại **561.485** vì luật chống lợi ảo / cảnh báo đỏ; 288.036 vì đòn bẩy không cho phép trong hồ sơ (AN TOÀN, CÂN BẰNG). Hợp lệ: 1.151.473.

Bước 3 (tương tác cặp ô): 16 lưới × 3 hồ sơ (SL hứa × SS TP × interval, số ca × máy trộn × dây chuyền / máy trộn thêm, NCC × reliability × SS NL, cat. mgmt × kho TP, forecast × SS TP). Tương tác (cả lưới − từng ô một) lớn nhất 0,008 điểm ở lưới được dùng; 0,055 điểm ở lưới chỉ kiểm (forecast × SS TP (chỉ kiểm, không dùng)). → các ô gần như cộng dồn, tối ưu từng ô rồi ghép là đủ.

## Tóm tắt

- **Khuyên dùng: TẤN CÔNG** — ROBUST **30,96%**, ROI chính 32,59%, TB 3 tình huống **29,13%**; σ nhu cầu ×1,25 còn 27,15%; thấp nhất qua 5 tình huống 27,15% [model]. Đòn bẩy chưa chắc dùng: TopSpeed, promo, tuKhach, deadline, relDown, slDrop.
- So với đội hạng 1 R1 (28,4% [game]): TẤN CÔNG cao hơn 2,56 điểm ROBUST, 4,19 điểm ROI chính [model]. Trần model: ROBUST cao nhất trong các bộ hợp lệ tìm được là 31,29% [model] (bộ 31,36% của đợt đầu vi phạm luật intake + Tank, đã loại).
- **AN TOÀN**: ROBUST 26,64%, ROI chính 28,03%, TB 3 tình huống 25,68%, σ ×1,25 còn 23,77%. Đòn bẩy chưa chắc: không.
- **CÂN BẰNG**: ROBUST 30,29%, ROI chính 32,18%, TB 3 tình huống 28,58%, σ ×1,25 còn 26,69%. Đòn bẩy chưa chắc: promo, deadline, tuKhach, relDown, slDrop.
- Bộ tối đa ROBUST (tham khảo, có promotion): ROBUST 31,29%, nhưng chỉ hơn TẤN CÔNG khi σ nhu cầu tăng dưới 7%; σ ×1,25 còn 23,53%.
- Bộ tối đa ROBUST không tăng promotion (tham khảo): ROBUST 29,56%; σ ×1,25 còn 17,89% (SS TP mỏng, hứa SL sát) → không chọn.
- 4 đòn bẩy lớn nhất của TẤN CÔNG (bỏ ra thì mất, điểm ROBUST): Sales: SL hứa (về 92% như bộ đang nhập) +4,17; Sales: promotion +2,77; Ops: dây chuyền (chính, ca, SMED, speed, dây chuyền thêm, gán SKU) +2,12; SC: SS + lot size NL +1,35.
- Trước khi nhập: **đo CI bằng Negotiate** cho mọi điều khoản đổi (mục 6) và xem **tool Production interval** cho bộ interval mới.

## 1. Bảng 3 phương án

| Phương án | ROI chính | thận trọng | trượt 1 | trượt 2 | **ROBUST** | TB 3 tình huống¹ | OP (€) | Investment (€) | Revenue (€) | Purchasing: CI TB (thấp tốt) | Operations: chi phí SX + kho ÷ doanh thu (thấp tốt) | Sales: Realized revenue (€) | Supply Chain: Stock (€, thấp tốt) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **AN TOÀN** | 28,03% | 26,13% | 27,27% | 26,51% | **26,64%** | 25,68% | 1.017.842 | 3.631.445 | 4.135.260 | 0,9302 | 24,63% | 4.135.260 | 414.170 |
| **CÂN BẰNG** | 32,18% | 29,46% | 31,20% | 30,22% | **30,29%** | 28,58% | 1.177.308 | 3.658.846 | 4.313.043 | 0,9050 | 23,85% | 4.313.043 | 437.074 |
| **TẤN CÔNG** ★ | 32,59% | 30,58% | 31,62% | 30,68% | **30,96%** | 29,13% | 1.218.725 | 3.739.512 | 4.327.175 | 0,9022 | 22,50% | 4.327.175 | 445.938 |
| Tối đa ROBUST, có promotion (tham khảo) | 33,09% | 30,48% | 32,13% | 31,25% | **31,29%** | 28,20% | 1.226.938 | 3.707.670 | 4.331.847 | 0,9098 | 22,02% | 4.331.847 | 416.602 |
| Tối đa ROBUST, không tăng promotion (tham khảo) | 31,04% | 29,06% | 30,19% | 29,44% | **29,56%** | 25,67% | 1.145.061 | 3.689.104 | 4.059.642 | 0,9022 | 21,28% | 4.059.642 | 392.352 |
| GỐC R2 (bộ đang nhập, hứa 92%) | 22,39% | 20,71% | 21,60% | 20,86% | **21,05%** | 20,71% | 813.483 | 3.632.840 | 3.937.263 | 0,9302 | 26,79% | 3.937.263 | 424.128 |

★ khuyên dùng. ¹ TB ROBUST của: bình thường, σ nhu cầu ×1,25, promotion biên thấp (mục 5.1). Điểm 4 phòng theo luật tab luật, như trên web (`roleScores`).
ROI chính đã trừ Water ước lượng khi giờ rửa máy trộn tăng (một phía): AN TOÀN €0, CÂN BẰNG €0, TẤN CÔNG €0, Tối đa ROBUST, có promotion (tham khảo) €4.530, Tối đa ROBUST, không tăng promotion (tham khảo) €0.

**Đối chiếu 27 kịch bản đã dựng — cùng trọng tài, cùng phép thử** (xếp theo TB 3 tình huống; ★ = 3 phương án trong JSON)

| Kịch bản | Đòn bẩy chưa chắc dùng | ROI chính | **ROBUST** | TB 3 tình huống | σ ×1,1 | σ ×1,25 | σ ×1,5 | Kho TP tràn như R1 | SAVE −1,7 điểm (ROI chính) | Thấp nhất (5 tình huống) |
|---|---|---|---|---|---|---|---|---|---|---|
| ★ **TẤN CÔNG** | TopSpeed, promo, tuKhach, deadline, relDown, slDrop (tăng promotion) | 32,59% | **30,96%** | 29,13% | 29,79% | 27,15% | 15,58% | 30,52% | 31,43% | **27,15%** |
| Nháp TCH (σ bản đầu, mục tiêu hedge) | TopSpeed, promo, tuKhach, deadline, relDown, slDrop (tăng promotion) | 32,64% | **31,00%** | 29,03% | 29,68% | 26,77% | 14,24% | 30,56% | 31,48% | **26,77%** |
| TẤN CÔNG – biến thể không dựa tuKhach | TopSpeed, promo, deadline, relDown, slDrop (tăng promotion) | 32,31% | **30,67%** | 28,84% | 29,49% | 26,84% | 15,27% | 30,23% | 31,15% | **26,84%** |
| Nháp TCN (σ bản đầu, 4 tình huống) | TopSpeed, promo, deadline, tuKhach, relDown, slDrop (tăng promotion) | 32,08% | **30,48%** | 28,75% | 29,58% | 26,69% | 11,69% | 30,01% | 30,97% | **26,69%** |
| TẤN CÔNG – biến thể không dựa relDown | TopSpeed, promo, tuKhach, deadline, slDrop (tăng promotion) | 32,17% | **30,52%** | 28,69% | 29,36% | 26,71% | 15,07% | 30,08% | 31,00% | **26,71%** |
| ★ **CÂN BẰNG** | promo, deadline, tuKhach, relDown, slDrop (tăng promotion) | 32,18% | **30,29%** | 28,58% | 29,15% | 26,69% | 17,11% | 29,81% | 31,01% | **26,69%** |
| TẤN CÔNG – biến thể không dựa TopSpeed | promo, deadline, tuKhach, relDown, slDrop (tăng promotion) | 32,17% | **30,34%** | 28,57% | 29,22% | 26,64% | 16,19% | 29,89% | 31,01% | **26,64%** |
| TẤN CÔNG – biến thể không dựa deadline | TopSpeed, promo, tuKhach, relDown, slDrop (tăng promotion) | 31,62% | **30,21%** | 28,51% | 29,34% | 26,77% | 14,52% | 29,76% | 30,76% | **26,77%** |
| Nháp CBN (σ bản đầu, 4 tình huống) | promo, tuKhach, deadline, relDown, slDrop (tăng promotion) | 31,73% | **30,04%** | 28,32% | 28,88% | 26,33% | 14,87% | 29,54% | 30,54% | **26,33%** |
| CÂN BẰNG – biến thể không dựa tuKhach | promo, deadline, relDown, slDrop (tăng promotion) | 31,88% | **30,00%** | 28,29% | 28,86% | 26,39% | 16,81% | 29,52% | 30,72% | **26,39%** |
| Tối đa ROBUST, có promotion (tham khảo) | TopSpeed, promo, deadline, tuKhach, relDown, slDrop (tăng promotion) | 33,09% | **31,29%** | 28,20% | 29,60% | 23,53% | 5,26% | 30,91% | 31,96% | **23,53%** |
| CÂN BẰNG – biến thể không dựa relDown | promo, deadline, tuKhach, slDrop (tăng promotion) | 31,70% | **29,90%** | 28,15% | 28,76% | 26,23% | 16,37% | 29,41% | 30,53% | **26,23%** |
| Nháp CBH (σ bản đầu, mục tiêu hedge) | promo, deadline, tuKhach, relDown, slDrop (tăng promotion) | 32,29% | **30,60%** | 28,11% | 29,18% | 24,46% | 6,73% | 30,15% | 31,15% | **24,46%** |
| CÂN BẰNG – biến thể không dựa deadline | promo, tuKhach, relDown (tăng promotion) | 30,98% | **29,47%** | 27,95% | 28,65% | 26,30% | 16,37% | 28,96% | 30,10% | **26,30%** |
| TẤN CÔNG – biến thể không dựa promo | TopSpeed, tuKhach, deadline, relDown, slDrop | 30,32% | **28,68%** | 27,55% | 27,65% | 25,28% | 15,33% | 28,21% | 29,24% | **25,28%** |
| CÂN BẰNG – biến thể không dựa promo | tuKhach, deadline, relDown, slDrop | 30,14% | **28,56%** | 27,35% | 27,38% | 24,93% | 14,24% | 27,99% | 29,02% | **24,93%** |
| TẤN CÔNG – biến thể không dựa slDrop | TopSpeed, multiLine, promo, deadline, tuKhach, relDown (tăng promotion) | 30,65% | **28,99%** | 27,28% | 28,02% | 25,44% | 14,98% | 28,64% | 29,54% | **25,44%** |
| Không tăng promotion, không TopSpeed (chỉ phạt σ bộ tăng promotion) | promo, deadline, tuKhach, relDown, slDrop | 31,06% | **29,27%** | 26,91% | 27,69% | 22,17% | 6,20% | 28,81% | 29,99% | **22,17%** |
| CÂN BẰNG – biến thể không dựa slDrop | multiLine, promo, deadline, tuKhach, relDown (tăng promotion) | 30,24% | **28,49%** | 26,84% | 27,46% | 25,13% | 15,30% | 28,07% | 29,10% | **25,13%** |
| Hồ sơ CÂN BẰNG tối đa ROBUST (bước 2) | promo, deadline, tuKhach, relDown, slDrop (tăng promotion) | 32,32% | **30,76%** | 26,26% | 28,57% | 18,67% | 1,32% | 30,30% | 31,26% | **18,67%** |
| ★ **AN TOÀN** | — | 28,03% | **26,64%** | 25,68% | 25,91% | 23,77% | 14,63% | 26,16% | 27,20% | **23,77%** |
| Tối đa ROBUST, không tăng promotion (tham khảo) | TopSpeed, promo, deadline, tuKhach, relDown, slDrop | 31,04% | **29,56%** | 25,67% | 27,40% | 17,89% | 1,53% | 29,08% | 30,10% | **17,89%** |
| TẤN CÔNG – biến thể bỏ hết cờ chưa chắc | — | 28,00% | **26,62%** | 25,61% | 25,86% | 23,61% | 14,15% | 26,14% | 27,17% | **23,61%** |
| Nháp ANN (σ bản đầu, 3 tình huống) | — | 28,51% | **26,91%** | 25,51% | 25,89% | 22,72% | 12,88% | 26,43% | 27,68% | **22,72%** |
| AN TOÀN tối đa ROBUST (mục tiêu ROBUST) | — | 28,60% | **27,02%** | 25,04% | 25,77% | 21,08% | 11,10% | 26,54% | 27,76% | **21,08%** |
| CÂN BẰNG – biến thể bỏ hết cờ chưa chắc | multiLine | 25,83% | **24,41%** | 23,53% | 23,70% | 21,77% | 13,28% | 23,95% | 25,03% | **21,77%** |
| GỐC R2 (bộ đang nhập, hứa 92%) | — | 22,39% | **21,05%** | 20,71% | 20,75% | 20,02% | 11,46% | 20,74% | 21,56% | **20,02%** |

Số ở các cột phép thử là ROBUST. Tên cờ: promo = đổi promotion (ghi "tăng promotion" nếu ≥ 1 khách tăng); deadline = đổi order deadline; tuKhach = trade unit khách; relDown = hạ agreed reliability NCC; slDrop = SL SKU giảm (bù bằng SL order lines); TopSpeed = dây chuyền TopSpeed 1; multiLine = thêm dây chuyền; nccMoi = đổi NCC. "biến thể" = bỏ hẳn một đòn bẩy rồi tối ưu lại (mục 5.2).

**SL hứa so với SL model (order lines) — bài học R1: hứa sát mức giao, SAVE trừ thêm ~1,7 điểm**

| Phương án | Super hứa / model | Convi hứa / model | SAVE hứa / model | SAVE giao thấp hơn model 1,7 điểm → ROI chính |
|---|---|---|---|---|
| AN TOÀN | 96% / 98,34% | 97% / 99,01% | 96% / 97,90% | 27,20% (SAVE 96,60% ≥ hứa 96%) |
| CÂN BẰNG | 97% / 98,69% | 97% / 98,94% | 97% / 98,98% | 31,01% (SAVE 97,62% ≥ hứa 97%) |
| TẤN CÔNG | 96% / 97,91% | 96% / 98,40% | 97% / 98,78% | 31,43% (SAVE 97,35% ≥ hứa 97%) |

**Kiểm luật chống lợi ảo / cảnh báo**

- AN TOÀN: đạt luật chống lợi ảo. Đòn bẩy chưa chắc dùng: không. Cảnh báo đỏ trên web (gốc R0): không. Cảnh báo đỏ trọng tài (gốc R2): không.
  - Tuổi tồn tối đa / cho phép (tuần): Orange 1L 3,7/5,8 · C-power 1L 3,4/5,8 · Mango 1L 4,5/5,8 · Orange PET 3,6/5,8 · C-power PET 5,5/5,8 · Mango PET 3,9/5,8. Obsolete: Orange 1L 6,2% · C-power 1L 5,3% · Mango 1L 7,6% · Orange PET 3,9% · C-power PET 7,6% · Mango PET 5,5%.
- CÂN BẰNG: đạt luật chống lợi ảo. Đòn bẩy chưa chắc dùng: promo, deadline, tuKhach, relDown, slDrop. Cảnh báo đỏ trên web (gốc R0): không. Cảnh báo đỏ trọng tài (gốc R2): Service level TP dự kiến giảm ở 1 SKU → penalty tăng €113.776.
  - Giải thích bằng số: penalty SL −113.776 = do SL SKU đổi (giữ hứa 92%) +55.077 + do hứa 92% → 97/97/97% −168.853; hứa cao hơn làm Contracted sales +337.705 (CI khách tăng) → Realized revenue +375.780. SL SKU giảm nhưng SL order lines khách vẫn ≥ hứa + 1,69 điểm.
  - Tuổi tồn tối đa / cho phép (tuần): Orange 1L 3,7/6,4 · C-power 1L 3,1/6,4 · Mango 1L 5,3/6,4 · Orange PET 3,5/6,4 · C-power PET 5,6/6,4 · Mango PET 4,0/6,4. Obsolete: Orange 1L 4,0% · C-power 1L 3,1% · Mango 1L 7,8% · Orange PET 2,1% · C-power PET 5,6% · Mango PET 3,9%.
- TẤN CÔNG: đạt luật chống lợi ảo. Đòn bẩy chưa chắc dùng: TopSpeed, promo, tuKhach, deadline, relDown, slDrop. Cảnh báo đỏ trên web (gốc R0): không. Cảnh báo đỏ trọng tài (gốc R2): Service level TP dự kiến giảm ở 4 SKU → penalty tăng €121.040.
  - Giải thích bằng số: penalty SL −121.040 = do SL SKU đổi (giữ hứa 92%) +39.147 + do hứa 92% → 96/96/97% −160.187; hứa cao hơn làm Contracted sales +320.373 (CI khách tăng) → Realized revenue +389.912. SL SKU giảm nhưng SL order lines khách vẫn ≥ hứa + 1,78 điểm.
  - Tuổi tồn tối đa / cho phép (tuần): Orange 1L 3,9/6,0 · C-power 1L 3,8/6,0 · Mango 1L 5,3/6,0 · Orange PET 3,5/6,0 · C-power PET 5,8/6,0 · Mango PET 4,6/6,0. Obsolete: Orange 1L 5,4% · C-power 1L 6,1% · Mango 1L 9,1% · Orange PET 3,0% · C-power PET 7,5% · Mango PET 6,9%.

## 2. Bảng ĐIỀN GAME — TẤN CÔNG (khuyên dùng)

Mọi ô 4 phòng. "giữ" = không đổi so với bộ R2 đang nhập. Đổi 53/141 ô. Bảng của 2 phương án còn lại: Phụ lục A. Ô khóa ở R2 (SL type, promotion horizon) và ô chưa mô hình (frozen period, shortage rule, customer priority) giữ nguyên.

| Phòng | Ô (tên game) | Cũ (R2 đang nhập) | Mới |
|---|---|---|---|
| Ops | RM inspection Pack 1L | Tắt | giữ |
| Ops | RM inspection PET | Tắt | giữ |
| Ops | RM inspection Orange | Tắt | giữ |
| Ops | RM inspection Mango | Bật | **Tắt** |
| Ops | RM inspection Vitamin C | Bật | **Tắt** |
| Ops | Kho NL: pallet locations | 500 | **400** |
| Ops | Kho NL: FTE | 2 | giữ |
| Ops | Kho NL: intake (ngày/tuần nhận hàng) | 3 | giữ |
| Ops | Máy trộn chính | Fruitmix MQ | giữ |
| Ops | Máy trộn thêm 1 | — (không) | giữ |
| Ops | Máy trộn thêm 2 | — (không) | giữ |
| Ops | Gán máy trộn: Fressie Orange 1 liter | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/Mango+C 1L | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/Mango 1 liter | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange PET | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/C-power PET | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/Mango PET | Fruitmix MQ | giữ |
| Ops | Preventive maintenance | Minimal | giữ |
| Ops | Breakdown training | Có | giữ |
| Ops | Dây chuyền chính | Swiss Fill 1 | **TopSpeed 1** |
| Ops | Dây chuyền chính: số ca | 4 | giữ |
| Ops | Dây chuyền chính: SMED | Có | giữ |
| Ops | Dây chuyền chính: increase speed | Có | giữ |
| Ops | Dây chuyền thêm 1 | — (không) | giữ |
| Ops | Dây chuyền thêm 2 | — (không) | giữ |
| Ops | Gán dây chuyền: Fressie Orange 1 liter | Swiss Fill 1 | **TopSpeed 1** |
| Ops | Gán dây chuyền: Fressie Orange/Mango+C 1L | Swiss Fill 1 | **TopSpeed 1** |
| Ops | Gán dây chuyền: Fressie Orange/Mango 1 liter | Swiss Fill 1 | **TopSpeed 1** |
| Ops | Gán dây chuyền: Fressie Orange PET | Swiss Fill 1 | **TopSpeed 1** |
| Ops | Gán dây chuyền: Fressie Orange/C-power PET | Swiss Fill 1 | **TopSpeed 1** |
| Ops | Gán dây chuyền: Fressie Orange/Mango PET | Swiss Fill 1 | **TopSpeed 1** |
| Ops | Kho TP: pallet locations | 1465 | **1425** |
| Ops | Kho TP: FTE | 3 | giữ |
| SC | SS NL Pack 1L (tuần) | 2,1 | **3,1** |
| SC | Lot size NL Pack 1L (tuần) | 1,2 | **0** |
| SC | SS NL PET (tuần) | 1,4 | giữ |
| SC | Lot size NL PET (tuần) | 0,3 | **0** |
| SC | SS NL Orange (tuần) | 4 | **4,8** |
| SC | Lot size NL Orange (tuần) | 0,5 | giữ |
| SC | SS NL Mango (tuần) | 4,6 | **4** |
| SC | Lot size NL Mango (tuần) | 2,6 | **2,2** |
| SC | SS NL Vitamin C (tuần) | 4,4 | **5,1** |
| SC | Lot size NL Vitamin C (tuần) | 2,1 | **1,5** |
| SC | Frozen period (tuần) | 3 | giữ |
| SC | Production interval Fressie Orange 1 liter (ngày) | 4 | **3** |
| SC | SS TP Fressie Orange 1 liter (tuần) | 2,8 | **3,25** |
| SC | Production interval Fressie Orange/Mango+C 1L (ngày) | 6 | **9** |
| SC | SS TP Fressie Orange/Mango+C 1L (tuần) | 2,5 | **2** |
| SC | Production interval Fressie Orange/Mango 1 liter (ngày) | 15 | **18** |
| SC | SS TP Fressie Orange/Mango 1 liter (tuần) | 2,2 | **1,7** |
| SC | Production interval Fressie Orange PET (ngày) | 8 | **7** |
| SC | SS TP Fressie Orange PET (tuần) | 2 | **2,1** |
| SC | Production interval Fressie Orange/C-power PET (ngày) | 15 | **19** |
| SC | SS TP Fressie Orange/C-power PET (tuần) | 2,7 | **1,95** |
| SC | Production interval Fressie Orange/Mango PET (ngày) | 10 | **13** |
| SC | SS TP Fressie Orange/Mango PET (tuần) | 2,4 | **2** |
| Purchasing | Pack 1L: NCC | Tight | giữ |
| Purchasing | Pack 1L: transport | Truck | giữ |
| Purchasing | Pack 1L: trade unit | FTL | giữ |
| Purchasing | Pack 1L: quality | High | giữ |
| Purchasing | Pack 1L: delivery window | 2 days | giữ |
| Purchasing | Pack 1L: payment term (tuần) | 8 | giữ |
| Purchasing | Pack 1L: agreed reliability | 87% | **82%** |
| Purchasing | PET: NCC | Transparant | giữ |
| Purchasing | PET: transport | Truck | giữ |
| Purchasing | PET: trade unit | FTL | giữ |
| Purchasing | PET: quality | High | giữ |
| Purchasing | PET: delivery window | 1 day | giữ |
| Purchasing | PET: payment term (tuần) | 8 | giữ |
| Purchasing | PET: agreed reliability | 93% | **88%** |
| Purchasing | Orange: NCC | Squeeze | giữ |
| Purchasing | Orange: transport | Boat | giữ |
| Purchasing | Orange: trade unit | Tank | giữ |
| Purchasing | Orange: quality | High | giữ |
| Purchasing | Orange: delivery window | 2 days | giữ |
| Purchasing | Orange: payment term (tuần) | 8 | giữ |
| Purchasing | Orange: agreed reliability | 88% | **83%** |
| Purchasing | Orange: NCC phụ (dual sourcing) | — (không) | giữ |
| Purchasing | Mango: NCC | Bio Mango | giữ |
| Purchasing | Mango: transport | Boat | giữ |
| Purchasing | Mango: trade unit | IBC | giữ |
| Purchasing | Mango: quality | High | giữ |
| Purchasing | Mango: delivery window | 1 week | giữ |
| Purchasing | Mango: payment term (tuần) | 8 | giữ |
| Purchasing | Mango: agreed reliability | 98% | giữ |
| Purchasing | Mango: NCC phụ (dual sourcing) | — (không) | giữ |
| Purchasing | Vitamin C: NCC | C Plus Plus | giữ |
| Purchasing | Vitamin C: transport | Boat | giữ |
| Purchasing | Vitamin C: trade unit | IBC | giữ |
| Purchasing | Vitamin C: quality | Middle | giữ |
| Purchasing | Vitamin C: delivery window | 2 days | giữ |
| Purchasing | Vitamin C: payment term (tuần) | 8 | giữ |
| Purchasing | Vitamin C: agreed reliability | 90% | **85%** |
| Purchasing | Vitamin C: NCC phụ (dual sourcing) | — (không) | giữ |
| Sales | Super: SL type | Order lines | giữ |
| Sales | Super: service level hứa | 92% | **96%** |
| Sales | Super: shelf life | 68% | **70%** |
| Sales | Super: payment term (tuần) | 1 | giữ |
| Sales | Super: trade unit | Box | **Pallet** |
| Sales | Super: order deadline | 17.00 | giữ |
| Sales | Super: promotional pressure | Light | **None** |
| Sales | Super: promotion horizon | Middle | giữ |
| Sales | Convi: SL type | Order lines | giữ |
| Sales | Convi: service level hứa | 92% | **96%** |
| Sales | Convi: shelf life | 68% | **70%** |
| Sales | Convi: payment term (tuần) | 1 | giữ |
| Sales | Convi: trade unit | Pallet layer | **Pallet** |
| Sales | Convi: order deadline | 12.00 | giữ |
| Sales | Convi: promotional pressure | Light | **Heavy** |
| Sales | Convi: promotion horizon | Middle | giữ |
| Sales | SAVE: SL type | Order lines | giữ |
| Sales | SAVE: service level hứa | 92% | **97%** |
| Sales | SAVE: shelf life | 68% | **70%** |
| Sales | SAVE: payment term (tuần) | 1 | giữ |
| Sales | SAVE: trade unit | Pallet | giữ |
| Sales | SAVE: order deadline | 20.00 | **12.00** |
| Sales | SAVE: promotional pressure | Light | **Heavy** |
| Sales | SAVE: promotion horizon | Long | giữ |
| Sales | Shortage rule | Proportional | giữ |
| Sales | Customer priority | Super > Convi > SAVE | giữ |
| Sales | Forecast Fressie Orange 1 liter (tăng/giảm %) | 0% | **5%** |
| Sales | Forecast Fressie Orange/Mango+C 1L (tăng/giảm %) | 0% | **5%** |
| Sales | Forecast Fressie Orange/Mango 1 liter (tăng/giảm %) | 0% | **5%** |
| Sales | Forecast Fressie Orange PET (tăng/giảm %) | 0% | **5%** |
| Sales | Forecast Fressie Orange/C-power PET (tăng/giảm %) | 0% | **5%** |
| Sales | Forecast Fressie Orange/Mango PET (tăng/giảm %) | 0% | **5%** |
| Sales | Cat. mgmt Super × Fressie Orange 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/Mango 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/Mango+C 1L | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/C-power PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/Mango PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Convi × Fressie Orange PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Convi × Fressie Orange/C-power PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Convi × Fressie Orange/Mango PET | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/Mango 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/Mango+C 1L | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange PET | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/C-power PET | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/Mango PET | Tick (bán) | giữ |

## 3. Đóng góp từng nhóm thay đổi

Bỏ một nhóm = trả nhóm ô đó về bộ R2 đang nhập, SL hứa tối ưu lại (trừ nhóm SL hứa). Số = điểm ROBUST / ROI chính mất đi. "vi phạm" = bỏ nhóm đó thì phương án phạm luật (vẫn chấm để biết độ lớn).

**AN TOÀN** (ROBUST 26,64%)

| Nhóm | mất ROBUST | mất ROI chính | ghi chú |
|---|---|---|---|
| Sales: SL hứa (về 92% như bộ đang nhập) | +3,72 | +3,73 |  |
| SC: SS TP | +0,95 | +1,03 | vi phạm: tuổi tồn > shelf life (đỏ) |
| Ops: dây chuyền (chính, ca, SMED, speed, dây chuyền thêm, gán SKU) | +0,76 | +0,56 |  |
| SC: SS + lot size NL | +0,54 | +0,43 |  |
| Sales: shelf life | +0,31 | +0,25 |  |
| Ops: kho NL (pallet, FTE, intake) | +0,22 | +0,16 |  |
| Ops: kho TP (pallet, FTE) | +0,19 | +0,13 |  |
| Ops: RM inspection | −0,00 | −0,07 |  |
| SC: production interval | −0,01 | −0,18 |  |

**CÂN BẰNG** (ROBUST 30,29%)

| Nhóm | mất ROBUST | mất ROI chính | ghi chú |
|---|---|---|---|
| Sales: SL hứa (về 92% như bộ đang nhập) | +4,39 | +4,49 |  |
| Sales: promotion | +2,62 | +2,77 |  |
| SC: SS + lot size NL | +1,42 | +1,40 |  |
| Ops: dây chuyền (chính, ca, SMED, speed, dây chuyền thêm, gán SKU) | +1,30 | +0,91 |  |
| SC: SS TP | +0,81 | +1,00 | vi phạm: tuổi tồn > shelf life (đỏ) |
| Sales: order deadline | +0,75 | +1,05 |  |
| Pur: Orange (NCC, điều khoản, NCC phụ) | +0,47 | +0,54 |  |
| Sales: trade unit khách | +0,29 | +0,29 |  |
| SC: production interval | +0,28 | +0,09 |  |
| Ops: kho NL (pallet, FTE, intake) | +0,18 | +0,18 |  |
| Ops: kho TP (pallet, FTE) | +0,16 | +0,16 |  |
| Pur: Pack (NCC, điều khoản, NCC phụ) | +0,10 | +0,12 |  |
| Pur: Vitamin C (NCC, điều khoản, NCC phụ) | +0,06 | +0,07 |  |
| Pur: PET (NCC, điều khoản, NCC phụ) | +0,04 | +0,07 |  |
| Ops: RM inspection | +0,02 | +0,02 |  |

**TẤN CÔNG** (ROBUST 30,96%)

| Nhóm | mất ROBUST | mất ROI chính | ghi chú |
|---|---|---|---|
| Sales: SL hứa (về 92% như bộ đang nhập) | +4,17 | +4,17 |  |
| Sales: promotion | +2,77 | +2,85 |  |
| Ops: dây chuyền (chính, ca, SMED, speed, dây chuyền thêm, gán SKU) | +2,12 | +2,09 |  |
| SC: SS + lot size NL | +1,35 | +1,28 |  |
| Sales: order deadline | +0,76 | +0,95 |  |
| SC: SS TP | +0,73 | +0,39 | vi phạm: tuổi tồn > shelf life (đỏ) |
| Pur: Orange (NCC, điều khoản, NCC phụ) | +0,53 | +0,40 |  |
| Sales: trade unit khách | +0,29 | +0,29 |  |
| SC: production interval | +0,26 | +0,26 |  |
| Sales: shelf life | +0,22 | +0,22 |  |
| Pur: PET (NCC, điều khoản, NCC phụ) | +0,13 | −0,01 |  |
| Ops: kho NL (pallet, FTE, intake) | +0,12 | +0,12 |  |
| Pur: Pack (NCC, điều khoản, NCC phụ) | +0,11 | +0,11 |  |
| Pur: Vitamin C (NCC, điều khoản, NCC phụ) | +0,07 | +0,07 |  |
| Ops: kho TP (pallet, FTE) | +0,03 | +0,03 |  |
| Ops: RM inspection | +0,02 | +0,02 |  |

Tổng các nhóm lớn hơn tổng tăng vì các nhóm bù nhau (vd SS TP thấp chỉ hợp lệ khi shelf life / interval đổi cùng).

## 4. Đòn bẩy mới của R2 đã thử

Bước 1 (độ nhạy): từng đòn bẩy đứng riêng trên nền "gốc R2 + SL hứa tối ưu" (ROBUST 24,79%). Bước 2–4: bộ tối ưu được dùng mọi đòn bẩy (hồ sơ TẤN CÔNG) và tự chọn. ΔROBUST theo điểm %.

| Đòn bẩy | Đã thử | Tốt nhất khi đứng riêng | Trong phương án | Chọn / bỏ — vì sao |
|---|---|---|---|---|
| Nhiều dây chuyền | 255 cách (thêm TopSpeed 1 / Swiss Fill 2 / MultiFlex 1, 1–3 ca, gán từng SKU / nhóm SKU), 15 bị loại (quá tải) | thêm MultiFlex 1 1 ca ← PET phụ: −3,27; thêm TopSpeed 1 tốt nhất −5,95; thêm Swiss Fill 2 tốt nhất −5,88 | không dùng | **Bỏ.** Dây chuyền chính (TopSpeed 1 hoặc Swiss Fill 2) đã đủ giờ; dây chuyền thêm cộng chi phí ca + fixed assets. Chỉ biến thể TẤN CÔNG "không dựa slDrop" (ROBUST 28,99%), CÂN BẰNG "không dựa slDrop" (ROBUST 28,49%), CÂN BẰNG "bỏ hết cờ chưa chắc" (ROBUST 24,41%) dùng — thấp hơn phương án (mục 5.2). |
| Máy trộn | đổi máy chính 2 cách; thêm máy 34 cách (MegaChurn 20 / FMM 4000 × gán SKU) | đổi chính: máy trộn chính MegaChurn 20 −0,60; thêm: thêm máy trộn FMM 4000 ← C-power PET −1,13 | giữ Fruitmix MQ | **Bỏ.** Máy thêm / máy khác tốn hơn phần giờ trộn, rửa tiết kiệm; mẻ tối thiểu lớn hơn làm hỏng interval ngắn. |
| Category management | 21 cách (15 ô từng ô + bỏ hẳn 6 SKU), 5 bị loại (mẻ trộn dưới tối thiểu) | cat.mgmt Super×Mango 1L đổi: −0,25; bỏ hẳn 1 SKU: −1,42 đến −24,07 | không dùng | **Bỏ.** Mất doanh thu > phần chi phí tiết kiệm; thêm nữa CI khách khi bỏ SKU chưa đo, phí outbound giữ R0 (luật chống lợi ảo). |
| Promotion | 12 mức (None / Light / Middle / Heavy × 3 khách + cả 3) | cả 3 Heavy +1,88; SAVE Heavy +1,55; Convi Heavy +0,60; Super None +0,22 (Super Heavy +0,15) | AN TOÀN: Super Light, Convi Light, SAVE Light; CÂN BẰNG: Super None, Convi Heavy, SAVE Heavy; TẤN CÔNG: Super None, Convi Heavy, SAVE Heavy | **Chọn** (CÂN BẰNG, TẤN CÔNG; AN TOÀN giữ Light). Đóng góp thứ 2 ở TẤN CÔNG (+2,77 điểm ROBUST). Rủi ro: nhu cầu = điểm giữa khoảng luật game; σ tăng chưa mô hình → σ ×1,25 và biên thấp đã nằm trong mục tiêu TB 3 tình huống (mục 5). Super None: lợi khi đứng riêng (cột 3). |
| Forecast | % gợi ý theo nhu cầu sau promotion (bước 5%); lưới forecast ±5–10% × SS TP ở bước 3 | Heavy cho 2 khách → nhu cầu mỗi SKU tăng → gợi ý +5% cả 6 SKU | AN TOÀN: 0%; CÂN BẰNG: 5% cả 6 SKU; TẤN CÔNG: 5% cả 6 SKU | **Chọn = gợi ý.** Game không tự đổi forecast khi promotion đổi → phải nhập tay. Lệch khỏi gợi ý chỉ là SS hiệu dụng ước lượng (lưới forecast ±5–10% × SS TP ở bước 3, phép thử σ bản đầu: lợi nhất +0,055 điểm — không dùng). |
| Dual sourcing | 11 cách (Orange 1, Mango 5, Vitamin C 5 NCC phụ) | mọi cách −0,55 (= đúng phí €40.000/năm ÷ 2) | không dùng | **Bỏ.** Availability NL đã ≥ 95% nhờ SS NL; độ phủ của NCC phụ là ước lượng (COEFFS.dualSourcingCoverage = 1). |
| NCC thị trường + niêm yết R2 | 17 lần đổi NCC chính (5 NL) | niêm yết R2: Laranja Grande (Orange) −3,33, Dose (Vitamin C) −1,48; tốt nhất mọi NCC: −0,22 (NCC Vitamin C → Novarcis) | giữ 5 NCC R1 | **Bỏ.** Đứng riêng: NCC khác kém hơn (giá / CI cao hơn hoặc chất lượng thấp hơn); tối ưu đầy đủ (hồ sơ TẤN CÔNG, được đổi NCC) cũng không chọn.  NCC mới: reliability thực tế chưa biết (phép thử giao thấp hơn cam kết 10 điểm). Không hạ chất lượng nước ép (luật chống lợi ảo). |
| Dây chuyền chính (đổi máy 0 € ở R2) | TopSpeed 1 / Swiss Fill 2 / MultiFlex 1; số ca 1–5 | TopSpeed 1 +1,63; Swiss Fill 2 +0,64; MultiFlex 1 quá tải | AN TOÀN: Swiss Fill 2 (4 ca); CÂN BẰNG: Swiss Fill 2 (4 ca); TẤN CÔNG: TopSpeed 1 (4 ca) | **Chọn.** TopSpeed 1 nhanh hơn nhưng tolerance hẹp × chất lượng bao bì chưa mô hình → chỉ TẤN CÔNG; bỏ TopSpeed (về Swiss Fill 2, tối ưu lại) thì TẤN CÔNG mất 0,56 điểm mục tiêu (biến thể, mục 5.2). |

## 5. Rủi ro

### 5.1 Phép thử (ROI chính / **ROBUST**) — bản sao dữ liệu, không đổi model

| Phương án | Bình thường | Promotion biên thấp | Promotion biên cao | σ nhu cầu ×1,25 | σ nhu cầu ×1,5 | Kho TP tràn như game R1 | TB 3 tình huống | Thấp nhất (5 tình huống) |
|---|---|---|---|---|---|---|---|---|
| AN TOÀN | 28,03% / **26,64%** | 28,03% / **26,64%** | 28,03% / **26,64%** | 27,25% / **23,77%** | 25,57% / **14,63%** | 27,55% / **26,16%** (overflow €10.046 → €27.561) | 25,68% | **23,77%** |
| CÂN BẰNG | 32,18% / **30,29%** | 30,45% / **28,77%** | 34,77% / **31,61%** | 31,11% / **26,69%** | 28,29% / **17,11%** | 31,70% / **29,81%** (overflow €10.102 → €27.719) | 28,58% | **26,69%** |
| TẤN CÔNG ★ | 32,59% / **30,96%** | 30,81% / **29,28%** | 35,16% / **32,25%** | 31,46% / **27,15%** | 27,37% / **15,58%** | 32,15% / **30,52%** (overflow €9.503 → €26.140) | 29,13% | **27,15%** |
| Tối đa ROBUST, có promotion (tham khảo) | 33,09% / **31,29%** | 31,42% / **29,80%** | 34,89% / **30,31%** | 31,42% / **23,53%** | 21,71% / **5,26%** | 32,71% / **30,91%** (overflow €8.666 → €22.774) | 28,20% | **23,53%** |
| Tối đa ROBUST, không tăng promotion (tham khảo) | 31,04% / **29,56%** | 31,04% / **29,56%** | 31,04% / **29,56%** | 29,15% / **17,89%** | 11,60% / **1,53%** | 30,56% / **29,08%** (overflow €11.213 → €28.912) | 25,67% | **17,89%** |
| GỐC R2 (bộ đang nhập, hứa 92%) | 22,39% / **21,05%** | 22,39% / **21,05%** | 22,39% / **21,05%** | 21,55% / **20,02%** | 20,43% / **11,46%** | 22,08% / **20,74%** (overflow €2.456 → €13.871) | 20,71% | **20,02%** |

**Đường cong σ — ROBUST khi σ nhu cầu tuần × k** (cùng phép thử, SL hứa giữ nguyên)

| Phương án | ×1,00 | ×1,05 | ×1,10 | ×1,15 | ×1,20 | ×1,25 | ×1,30 | ×1,40 | ×1,50 |
|---|---|---|---|---|---|---|---|---|---|
| AN TOÀN | 26,64% | 26,32% | 25,91% | 25,36% | 24,70% | 23,77% | 22,45% | 18,44% | 14,63% |
| CÂN BẰNG | 30,29% | 29,79% | 29,15% | 28,46% | 27,66% | 26,69% | 25,33% | 21,03% | 17,11% |
| TẤN CÔNG ★ | 30,96% | 30,47% | 29,79% | 29,04% | 28,20% | 27,15% | 25,68% | 21,28% | 15,58% |
| Tối đa ROBUST, có promotion (tham khảo) | 31,29% | 30,58% | 29,60% | 28,34% | 26,39% | 23,53% | 19,48% | 13,02% | 5,26% |
| Tối đa ROBUST, không tăng promotion (tham khảo) | 29,56% | 28,73% | 27,40% | 25,40% | 22,28% | 17,89% | 14,36% | 6,68% | 1,53% |
| GỐC R2 (bộ đang nhập, hứa 92%) | 21,05% | 20,92% | 20,75% | 20,56% | 20,32% | 20,02% | 19,63% | 16,30% | 11,46% |

- Điểm hòa: Tối đa ROBUST, có promotion (tham khảo) chỉ hơn TẤN CÔNG khi σ tăng dưới 7%; Tối đa ROBUST, không tăng promotion (tham khảo) không lúc nào hơn TẤN CÔNG; AN TOÀN không lúc nào hơn TẤN CÔNG; CÂN BẰNG không lúc nào hơn TẤN CÔNG.
- **σ nhu cầu × k**: chỉ tăng thiếu hàng TP của phương án (theo CV, SS, interval); mốc R0 của model giữ nguyên; SL hứa giữ nguyên. k áp cho cả 6 SKU (đơn giản hóa: khi chỉ 1–2 khách tăng promotion thì bi quan). Phương án hứa SL sát dễ rơi dưới mức hứa → phạt 2× (trần 0,30 CI).
- **Promotion biên thấp / cao**: nhu cầu promotion lấy ở biên khoảng luật game (Heavy 4% / 5,5%, Light ở biên ngược lại) thay vì điểm giữa [ước lượng].
- **Kho TP tràn như game R1**: R1 game tính overflow kho TP €13.871 [game], model €2.456 với cùng quyết định. Giãn dao động pallet theo ngày ×2,03 cho khớp, rồi áp cho từng phương án. Số chỗ tốt nhất khi tràn như R1: AN TOÀN 1.325 (đang 1.275), CÂN BẰNG 1.350 (đang 1.325), TẤN CÔNG 1.450 (đang 1.425).
- **SAVE giao thấp hơn model 1,7 điểm** (bài học R1): ROI chính AN TOÀN 27,20%, CÂN BẰNG 31,01%, TẤN CÔNG 31,43% — SAVE vẫn ≥ mức hứa (mục 1).
- **Energy theo giờ chạy**: giờ chạy dây chuyền AN TOÀN 85,9, CÂN BẰNG 88,3, TẤN CÔNG 84,1 giờ/tuần (gốc 94,5). Đều không tăng → không trừ (model giữ Energy R0; R1 [game] Energy giảm 218.537 → 199.884).
- **NCC mới giao thấp hơn cam kết 10 điểm**: không áp dụng (cả 3 phương án giữ 5 NCC R1).

### 5.2 Biến thể "không dựa" — bỏ từng đòn bẩy chưa chắc, tối ưu lại 3,5 phút (luật chống lợi ảo 1)

**TẤN CÔNG (mục tiêu TB 3 tình huống)** (vào: ROBUST 30,96%, mục tiêu 29,13%)

| Biến thể | ROBUST | ROI chính | mục tiêu | Δ mục tiêu | kịch bản đã chấm |
|---|---|---|---|---|---|
| không dựa TopSpeed | 30,34% | 32,17% | 28,57% | −0,56 | 4.672 |
| không dựa promo | 28,68% | 30,32% | 27,55% | −1,58 | 4.781 |
| không dựa deadline | 30,21% | 31,62% | 28,51% | −0,62 | 5.395 |
| không dựa tuKhach | 30,67% | 32,31% | 28,84% | −0,29 | 4.322 |
| không dựa relDown | 30,52% | 32,17% | 28,69% | −0,44 | 7.960 |
| không dựa slDrop | 28,99% | 30,65% | 27,28% | −1,85 | 9.743 |
| bỏ hết cờ chưa chắc | 26,62% | 28,00% | 25,61% | −3,51 | 12.946 |

**CÂN BẰNG (mục tiêu TB 3 tình huống)** (vào: ROBUST 30,29%, mục tiêu 28,58%)

| Biến thể | ROBUST | ROI chính | mục tiêu | Δ mục tiêu | kịch bản đã chấm |
|---|---|---|---|---|---|
| không dựa promo | 28,56% | 30,14% | 27,35% | −1,24 | 5.405 |
| không dựa deadline | 29,47% | 30,98% | 27,95% | −0,63 | 5.171 |
| không dựa tuKhach | 30,00% | 31,88% | 28,29% | −0,29 | 4.789 |
| không dựa relDown | 29,90% | 31,70% | 28,15% | −0,43 | 4.875 |
| không dựa slDrop | 28,49% | 30,24% | 26,84% | −1,75 | 10.530 |
| bỏ hết cờ chưa chắc | 24,41% | 25,83% | 23,53% | −5,05 | 11.966 |

- Lượt đầu (mục tiêu ROBUST): "không dựa relUp" **cao hơn** (31,29%) → đã bỏ nâng agreed reliability PET (relUp chỉ có 1 điểm dữ liệu).
- "bỏ hết cờ chưa chắc" (tối ưu lại): TẤN CÔNG → ROBUST 26,62%, CÂN BẰNG → 24,41%; AN TOÀN (hồ sơ gần như vậy, chạy lâu hơn): ROBUST 26,64% → AN TOÀN là mốc "không dựa gì".
- Đòn bẩy phụ thuộc nhiều nhất: TẤN CÔNG "không dựa slDrop" −1,85; CÂN BẰNG "không dựa slDrop" −1,75 điểm mục tiêu (slDrop = cho phép SL SKU giảm > 0,5 điểm so với gốc; cấm thì bộ tối ưu phải nâng SS TP / thêm dây chuyền, tốn hơn).

### 5.3 Phương án dựa vào giả định nào (luật chống lợi ảo mục 1)

| Giả định | AN TOÀN | CÂN BẰNG | TẤN CÔNG | Nếu sai (Δ mục tiêu khi bỏ đòn bẩy, tối ưu lại: CÂN BẰNG / TẤN CÔNG) |
|---|---|---|---|---|
| Nhu cầu promotion = điểm giữa; promotion không làm σ tăng | — | có (tăng) | có (tăng) | biên thấp, σ: bảng 5.1 (đã nằm trong mục tiêu); bỏ đổi promotion: −1,24 / −1,58 |
| TopSpeed 1: tolerance hẹp × bao bì (model chỉ nhìn hạng quality; bao bì đang High) | — | — | có | bỏ TopSpeed (Swiss Fill 2, tối ưu lại): không dùng / −0,56 |
| Order deadline → SL (0,15 điểm/giờ, 9 điểm dữ liệu) | — | có | có | −0,63 / −0,62 |
| Trade unit khách → SL / giờ kho | — | có | có | −0,29 / −0,29 |
| Hạ agreed reliability: thực tế tụt ×2 | — | có | có | −0,43 / −0,44; nếu tụt ×3: availability NL có thể < 95% (SS NL đã nâng bù) |
| SL SKU giảm được bù bởi SL order lines khách (deadline, trade unit) | — | có | có | cấm SL SKU giảm: −1,75 / −1,85 |
| Water theo giờ rửa máy trộn (đã trừ một phía) | — | — | — | không áp dụng: giờ rửa máy trộn của cả 3 phương án không tăng so với gốc R2 |
| Overflow kho TP (model thấp hơn game) | có | có | có | bảng 5.1: −0,48 / −0,48 / −0,44 điểm |
| SL SAVE model cao hơn game ~1,7 điểm (R1) | có | có | có | ROI chính 27,20% / 31,01% / 31,43% (mục 1) |

## 6. Việc đội phải làm trong game TRƯỚC khi nhập

1. **Negotiate (đo CI) cho mọi điều khoản đổi** — model dùng CI trong bảng game ("table"). Nếu CI đo khác bảng > 0,005: nhập CI đo được vào ô "CI game" trên web rồi chạy lại (hoặc báo để chạy lại trọng tài).

| Hợp đồng | CI R2 đang nhập | AN TOÀN | CÂN BẰNG | TẤN CÔNG |
|---|---|---|---|---|
| Khách Super | 0,9318 | **1,0308** (bảng — đo Negotiate) | **1,0161** (bảng — đo Negotiate) | **1,0311** (bảng — đo Negotiate) |
| Khách Convi | 0,9479 | **1,0449** (bảng — đo Negotiate) | **1,0312** (bảng — đo Negotiate) | **1,0262** (bảng — đo Negotiate) |
| Khách SAVE | 0,9253 | **0,9948** (bảng — đo Negotiate) | **0,9888** (bảng — đo Negotiate) | **0,9948** (bảng — đo Negotiate) |
| NCC Pack (Tight) | 0,9692 | giữ | **0,9342** (bảng — đo Negotiate) | **0,9342** (bảng — đo Negotiate) |
| NCC PET (Transparant) | 0,9998 | giữ | **0,9788** (bảng — đo Negotiate) | **0,9648** (bảng — đo Negotiate) |
| NCC Orange (Squeeze) | 0,9521 | giữ | **0,9171** (bảng — đo Negotiate) | **0,9171** (bảng — đo Negotiate) |
| NCC Mango (Bio Mango) | 0,9891 | giữ | giữ | giữ |
| NCC Vitamin C (C Plus Plus) | 0,7410 | giữ | **0,7060** (bảng — đo Negotiate) | **0,7060** (bảng — đo Negotiate) |

2. **Tool Production interval** (Supply Chain) — nhập đúng bộ interval + dây chuyền của phương án, xem giờ chạy / changeover / tồn so với model:

| Phương án | Dây chuyền chính | Interval (ngày): Orange 1L · C-power 1L · Mango 1L · Orange PET · C-power PET · Mango PET | Giờ chạy model (giờ/tuần) |
|---|---|---|---|
| AN TOÀN | Swiss Fill 2, 4 ca, SMED Có, speed Có | 4 · 8 · 15 · 8 · 19 · 10 | 85,9 |
| CÂN BẰNG | Swiss Fill 2, 4 ca, SMED Có, speed Có | 4 · 8 · 19 · 7 · 19 · 10 | 88,3 |
| TẤN CÔNG | TopSpeed 1, 4 ca, SMED Có, speed Có | 3 · 9 · 18 · 7 · 19 · 13 | 84,1 |

   Tool coi Demand = forecast (AN TOÀN 0%, CÂN BẰNG 5% cả 6 SKU, TẤN CÔNG 5% cả 6 SKU) nên giờ chạy tool có thể cao hơn model một chút; nếu tool báo quá giờ dây chuyền → tăng ca hoặc nới interval SKU nhỏ.
3. **Forecast** (game không tự đổi forecast khi đổi promotion → nhập tay): AN TOÀN 0%; CÂN BẰNG 5% cả 6 SKU; TẤN CÔNG 5% cả 6 SKU.
4. **Dây chuyền**: xác nhận đổi máy 0 € (R2). TẤN CÔNG dùng TopSpeed 1 (tolerance hẹp): đọc mô tả tolerance trong Info Center; nếu game nói bao bì cần chất lượng cao hơn mức High đang có → dùng CÂN BẰNG.
5. **Nhập xong trên web** (nút "Nạp R2 đang nhập" rồi sửa theo bảng mục 2) → ROI trên thanh trên cùng phải bằng ROI trọng tài (Phụ lục B); không có cảnh báo đỏ.

## 7. Model yếu ở đâu (chỉ ghi, KHÔNG sửa)

Không sửa model (model là trọng tài chung). Chỗ nào ảnh hưởng phương án thì đã có luật loại / phép thử / biến thể ở mục 5.

| # | Chỗ yếu | Bằng chứng | Phương án bị ảnh hưởng | Đã xử lý trong tối ưu |
|---|---|---|---|---|
| 1 | Intake time: model cộng intake vào lead time của mọi NL, kể cả Orange giao Tank. Luật game (Inbox): intake chỉ áp cho hàng giao pallet | ASSUMPTIONS mục 39; `supplyChain.ts` | Phương án GIẢM intake | Luật trong `optimize-r2.ts`: không giảm intake dưới mức R1 (3) khi còn NL giao Tank. Cả 3 phương án giữ intake 3 |
| 2 | Promotion làm nhu cầu biến động hơn: model giữ CV R0 (`supplyChain.ts`, ASSUMPTIONS "biến động thêm do khuyến mãi chưa có độ lớn") | Luật game: promotion ↑ → biến động ↑ (CLAUDE.md mục 2); không có round thật dùng Heavy | CÂN BẰNG, TẤN CÔNG (Convi, SAVE Heavy; Super None) | Phép thử σ ×1,1 / ×1,25 / ×1,5 + đường cong σ (mục 5.1); cả 3 phương án tối ưu theo TB 3 tình huống (bình thường, σ ×1,25, promotion biên thấp) |
| 3 | Nhu cầu promotion = điểm giữa khoảng luật game (Heavy 4–5,5%) | Luật tab 6 [game]; R0, R1 chỉ có Light | Như trên | Phép thử biên thấp / cao; mục tiêu tối ưu có biên thấp |
| 4 | Energy, Water, Other giữ R0 | R1 [game]: Energy 218.537 → 199.884, Water 18.147 → 33.689 | Phương án đổi giờ chạy / giờ rửa | Water trừ một phía theo giờ rửa máy trộn; Energy chỉ thử (giờ chạy cả 3 phương án đều giảm → không trừ) |
| 5 | SL theo order deadline: 0,15 điểm/giờ sau 12.00, ước từ 9 điểm dữ liệu; trade unit chưa tách khỏi SL | OFFICIAL_R1_ANALYSIS mục 9; SAVE (Pallet, 20.00) SL thấp nhất R1 | CÂN BẰNG, TẤN CÔNG (deadline sớm hơn, trade unit → Pallet) | Biến thể "không dựa deadline / tuKhach" (mục 5.2) |
| 6 | Hạ agreed reliability: thực tế tụt ×2 (hệ số); nâng: +1:1 chỉ từ 1 điểm Bio Mango | R1: cam kết −5 → thực tế −2,8…−10 điểm | CÂN BẰNG, TẤN CÔNG (hạ một số NL, xem bảng điền game) | Biến thể "không dựa relDown"; nâng (relUp) đã bỏ vì không lợi |
| 7 | TopSpeed 1 (tolerance Narrow) × chất lượng bao bì: model chỉ nhìn hạng quality | Bảng máy [game] | TẤN CÔNG | Chỉ TẤN CÔNG dùng; CÂN BẰNG là phương án thay bằng Swiss Fill 2 |
| 8 | Overflow kho TP: model ép phẳng dao động tồn theo ngày | R1: game €13.871 vs model €2.456 (cùng quyết định) | Mọi phương án giảm pallet kho TP | Phép thử "kho TP tràn như game R1" (mục 5.1): mất 0,4–0,5 điểm ROBUST, số chỗ tốt nhất gần như không đổi |
| 9 | Obsolete: model bi quan (R1: KPI model 4,0% vs game 1,9%); tuổi tồn tối đa là ước lượng | OFFICIAL_R1_ANALYSIS mục 3 | SKU interval dài (Mango 1L, C-power PET) sát tuổi cho phép | Cảnh báo đỏ tuổi tồn là luật loại; dư tuổi in ở mục 1 |
| 10 | Cỡ đơn Orange Tank (model 60.000 L vs game 51.164 L) | R1 [game] | Stock NL Orange (model bi quan) | Chỉ ghi |
| 11 | Nhiều dây chuyền / máy trộn: kho, nhân sự chạy song song chưa mô hình đủ | — | Không phương án nào dùng | Chỉ xuất hiện ở biến thể "không dựa slDrop" (cả 2) và "bỏ hết" của CÂN BẰNG — đều thấp hơn phương án |
| 12 | Cat. mgmt: CI khách khi bỏ SKU chưa đo; phí outbound giữ R0 | — | Không phương án nào dùng | Mọi cách bỏ SKU đều âm |
| 13 | SL hứa thay đổi không đổi vận hành trong model (chỉ CI + thưởng / phạt) | Luật tab 6 [game] | Mọi phương án | SL hứa tối ưu riêng cho từng bộ vận hành, chấm ROBUST (trượt 1–2 điểm) |
| 14 | σ nhu cầu tăng CHUNG bị triệt tiêu: SL SKU = SL R0 [game] − (rủi ro thiếu hàng phương án − rủi ro bộ R0) trên CÙNG dữ liệu (`supplyChain.ts`) → nếu nhu cầu R2 biến động hơn R0 với mọi bộ, model coi như SL không đổi | Phép thử đầu (nhân σ trong dữ liệu): bộ SS dày có SL TĂNG khi σ ×1,25 (sai chiều), bộ TẤN CÔNG nháp 12/12 (mục tiêu 4 tình huống) ROI 32,08 → 32,21% [model] | Mọi phương án (phép thử σ) | Phép thử σ viết lại: chỉ tăng thiếu hàng TP của phương án, mốc R0 giữ nguyên (`optimize-r2.ts` sigmaSc; khớp model đến 2e-16 khi σ không đổi). 3 phương án cuối tối ưu lại bằng phép thử đã sửa (13/12) |


**Chỗ yếu có bằng chứng game — ước ảnh hưởng ROI (thô, chưa sửa model, cần CEO quyết)**

| Chỗ yếu | Bằng chứng [game] | Ảnh hưởng lên ROI model của 3 phương án (ước lượng thô) |
|---|---|---|
| Overflow kho TP thấp hơn game (#8) | R1: game €13.871 vs model €2.456, cùng quyết định | model LẠC QUAN: −0,48 / −0,48 / −0,44 điểm ROBUST (phép thử 5.1) |
| Energy giữ R0 (#4) | R1: Energy €218.537 → €199.884 khi giờ chạy model 112,1 → 94,5 giờ/tuần (≈ €1.060 mỗi giờ/tuần, 1 điểm dữ liệu) | model BI QUAN: mọi bộ ≈ +0,50 điểm (Energy R2 ≈ R1 thay vì R0); thêm vì giờ chạy thấp hơn gốc: AN TOÀN +0,25 / CÂN BẰNG +0,18 / TẤN CÔNG +0,29 điểm |
| Obsolete bi quan (#9) | R1: KPI obsolete model 4,0% vs game 1,9% | model BI QUAN — chưa ước độ lớn (cần tách chi phí hủy theo SKU) |

Ba chỗ gần như bù nhau (−0,4…−0,5 điểm vs +0,5…+0,8 điểm), không đổi thứ hạng 3 phương án. **Không sửa** (model là trọng tài chung với Antigravity / Codex). Cần CEO quyết: có sửa model cho các chỗ này trước vòng phản biện không.

## Phụ lục A. Bảng ĐIỀN GAME 2 phương án còn lại

### AN TOÀN

Đổi 32/141 ô.

| Phòng | Ô (tên game) | Cũ (R2 đang nhập) | Mới |
|---|---|---|---|
| Ops | RM inspection Pack 1L | Tắt | giữ |
| Ops | RM inspection PET | Tắt | giữ |
| Ops | RM inspection Orange | Tắt | giữ |
| Ops | RM inspection Mango | Bật | **Tắt** |
| Ops | RM inspection Vitamin C | Bật | **Tắt** |
| Ops | Kho NL: pallet locations | 500 | **350** |
| Ops | Kho NL: FTE | 2 | giữ |
| Ops | Kho NL: intake (ngày/tuần nhận hàng) | 3 | giữ |
| Ops | Máy trộn chính | Fruitmix MQ | giữ |
| Ops | Máy trộn thêm 1 | — (không) | giữ |
| Ops | Máy trộn thêm 2 | — (không) | giữ |
| Ops | Gán máy trộn: Fressie Orange 1 liter | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/Mango+C 1L | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/Mango 1 liter | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange PET | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/C-power PET | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/Mango PET | Fruitmix MQ | giữ |
| Ops | Preventive maintenance | Minimal | giữ |
| Ops | Breakdown training | Có | giữ |
| Ops | Dây chuyền chính | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Dây chuyền chính: số ca | 4 | giữ |
| Ops | Dây chuyền chính: SMED | Có | giữ |
| Ops | Dây chuyền chính: increase speed | Có | giữ |
| Ops | Dây chuyền thêm 1 | — (không) | giữ |
| Ops | Dây chuyền thêm 2 | — (không) | giữ |
| Ops | Gán dây chuyền: Fressie Orange 1 liter | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Gán dây chuyền: Fressie Orange/Mango+C 1L | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Gán dây chuyền: Fressie Orange/Mango 1 liter | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Gán dây chuyền: Fressie Orange PET | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Gán dây chuyền: Fressie Orange/C-power PET | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Gán dây chuyền: Fressie Orange/Mango PET | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Kho TP: pallet locations | 1465 | **1275** |
| Ops | Kho TP: FTE | 3 | giữ |
| SC | SS NL Pack 1L (tuần) | 2,1 | **2,5** |
| SC | Lot size NL Pack 1L (tuần) | 1,2 | **0,2** |
| SC | SS NL PET (tuần) | 1,4 | **1,15** |
| SC | Lot size NL PET (tuần) | 0,3 | **0,1** |
| SC | SS NL Orange (tuần) | 4 | **4,2** |
| SC | Lot size NL Orange (tuần) | 0,5 | giữ |
| SC | SS NL Mango (tuần) | 4,6 | **4,1** |
| SC | Lot size NL Mango (tuần) | 2,6 | **2,5** |
| SC | SS NL Vitamin C (tuần) | 4,4 | **3,7** |
| SC | Lot size NL Vitamin C (tuần) | 2,1 | giữ |
| SC | Frozen period (tuần) | 3 | giữ |
| SC | Production interval Fressie Orange 1 liter (ngày) | 4 | giữ |
| SC | SS TP Fressie Orange 1 liter (tuần) | 2,8 | **2,85** |
| SC | Production interval Fressie Orange/Mango+C 1L (ngày) | 6 | **8** |
| SC | SS TP Fressie Orange/Mango+C 1L (tuần) | 2,5 | **1,75** |
| SC | Production interval Fressie Orange/Mango 1 liter (ngày) | 15 | giữ |
| SC | SS TP Fressie Orange/Mango 1 liter (tuần) | 2,2 | **1,5** |
| SC | Production interval Fressie Orange PET (ngày) | 8 | giữ |
| SC | SS TP Fressie Orange PET (tuần) | 2 | giữ |
| SC | Production interval Fressie Orange/C-power PET (ngày) | 15 | **19** |
| SC | SS TP Fressie Orange/C-power PET (tuần) | 2,7 | **1,75** |
| SC | Production interval Fressie Orange/Mango PET (ngày) | 10 | giữ |
| SC | SS TP Fressie Orange/Mango PET (tuần) | 2,4 | **1,9** |
| Purchasing | Pack 1L: NCC | Tight | giữ |
| Purchasing | Pack 1L: transport | Truck | giữ |
| Purchasing | Pack 1L: trade unit | FTL | giữ |
| Purchasing | Pack 1L: quality | High | giữ |
| Purchasing | Pack 1L: delivery window | 2 days | giữ |
| Purchasing | Pack 1L: payment term (tuần) | 8 | giữ |
| Purchasing | Pack 1L: agreed reliability | 87% | giữ |
| Purchasing | PET: NCC | Transparant | giữ |
| Purchasing | PET: transport | Truck | giữ |
| Purchasing | PET: trade unit | FTL | giữ |
| Purchasing | PET: quality | High | giữ |
| Purchasing | PET: delivery window | 1 day | giữ |
| Purchasing | PET: payment term (tuần) | 8 | giữ |
| Purchasing | PET: agreed reliability | 93% | giữ |
| Purchasing | Orange: NCC | Squeeze | giữ |
| Purchasing | Orange: transport | Boat | giữ |
| Purchasing | Orange: trade unit | Tank | giữ |
| Purchasing | Orange: quality | High | giữ |
| Purchasing | Orange: delivery window | 2 days | giữ |
| Purchasing | Orange: payment term (tuần) | 8 | giữ |
| Purchasing | Orange: agreed reliability | 88% | giữ |
| Purchasing | Orange: NCC phụ (dual sourcing) | — (không) | giữ |
| Purchasing | Mango: NCC | Bio Mango | giữ |
| Purchasing | Mango: transport | Boat | giữ |
| Purchasing | Mango: trade unit | IBC | giữ |
| Purchasing | Mango: quality | High | giữ |
| Purchasing | Mango: delivery window | 1 week | giữ |
| Purchasing | Mango: payment term (tuần) | 8 | giữ |
| Purchasing | Mango: agreed reliability | 98% | giữ |
| Purchasing | Mango: NCC phụ (dual sourcing) | — (không) | giữ |
| Purchasing | Vitamin C: NCC | C Plus Plus | giữ |
| Purchasing | Vitamin C: transport | Boat | giữ |
| Purchasing | Vitamin C: trade unit | IBC | giữ |
| Purchasing | Vitamin C: quality | Middle | giữ |
| Purchasing | Vitamin C: delivery window | 2 days | giữ |
| Purchasing | Vitamin C: payment term (tuần) | 8 | giữ |
| Purchasing | Vitamin C: agreed reliability | 90% | giữ |
| Purchasing | Vitamin C: NCC phụ (dual sourcing) | — (không) | giữ |
| Sales | Super: SL type | Order lines | giữ |
| Sales | Super: service level hứa | 92% | **96%** |
| Sales | Super: shelf life | 68% | **71%** |
| Sales | Super: payment term (tuần) | 1 | giữ |
| Sales | Super: trade unit | Box | giữ |
| Sales | Super: order deadline | 17.00 | giữ |
| Sales | Super: promotional pressure | Light | giữ |
| Sales | Super: promotion horizon | Middle | giữ |
| Sales | Convi: SL type | Order lines | giữ |
| Sales | Convi: service level hứa | 92% | **97%** |
| Sales | Convi: shelf life | 68% | **71%** |
| Sales | Convi: payment term (tuần) | 1 | giữ |
| Sales | Convi: trade unit | Pallet layer | giữ |
| Sales | Convi: order deadline | 12.00 | giữ |
| Sales | Convi: promotional pressure | Light | giữ |
| Sales | Convi: promotion horizon | Middle | giữ |
| Sales | SAVE: SL type | Order lines | giữ |
| Sales | SAVE: service level hứa | 92% | **96%** |
| Sales | SAVE: shelf life | 68% | **71%** |
| Sales | SAVE: payment term (tuần) | 1 | giữ |
| Sales | SAVE: trade unit | Pallet | giữ |
| Sales | SAVE: order deadline | 20.00 | giữ |
| Sales | SAVE: promotional pressure | Light | giữ |
| Sales | SAVE: promotion horizon | Long | giữ |
| Sales | Shortage rule | Proportional | giữ |
| Sales | Customer priority | Super > Convi > SAVE | giữ |
| Sales | Forecast Fressie Orange 1 liter (tăng/giảm %) | 0% | giữ |
| Sales | Forecast Fressie Orange/Mango+C 1L (tăng/giảm %) | 0% | giữ |
| Sales | Forecast Fressie Orange/Mango 1 liter (tăng/giảm %) | 0% | giữ |
| Sales | Forecast Fressie Orange PET (tăng/giảm %) | 0% | giữ |
| Sales | Forecast Fressie Orange/C-power PET (tăng/giảm %) | 0% | giữ |
| Sales | Forecast Fressie Orange/Mango PET (tăng/giảm %) | 0% | giữ |
| Sales | Cat. mgmt Super × Fressie Orange 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/Mango 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/Mango+C 1L | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/C-power PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/Mango PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Convi × Fressie Orange PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Convi × Fressie Orange/C-power PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Convi × Fressie Orange/Mango PET | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/Mango 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/Mango+C 1L | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange PET | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/C-power PET | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/Mango PET | Tick (bán) | giữ |

### CÂN BẰNG

Đổi 50/141 ô.

| Phòng | Ô (tên game) | Cũ (R2 đang nhập) | Mới |
|---|---|---|---|
| Ops | RM inspection Pack 1L | Tắt | giữ |
| Ops | RM inspection PET | Tắt | giữ |
| Ops | RM inspection Orange | Tắt | giữ |
| Ops | RM inspection Mango | Bật | **Tắt** |
| Ops | RM inspection Vitamin C | Bật | **Tắt** |
| Ops | Kho NL: pallet locations | 500 | **375** |
| Ops | Kho NL: FTE | 2 | giữ |
| Ops | Kho NL: intake (ngày/tuần nhận hàng) | 3 | giữ |
| Ops | Máy trộn chính | Fruitmix MQ | giữ |
| Ops | Máy trộn thêm 1 | — (không) | giữ |
| Ops | Máy trộn thêm 2 | — (không) | giữ |
| Ops | Gán máy trộn: Fressie Orange 1 liter | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/Mango+C 1L | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/Mango 1 liter | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange PET | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/C-power PET | Fruitmix MQ | giữ |
| Ops | Gán máy trộn: Fressie Orange/Mango PET | Fruitmix MQ | giữ |
| Ops | Preventive maintenance | Minimal | giữ |
| Ops | Breakdown training | Có | giữ |
| Ops | Dây chuyền chính | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Dây chuyền chính: số ca | 4 | giữ |
| Ops | Dây chuyền chính: SMED | Có | giữ |
| Ops | Dây chuyền chính: increase speed | Có | giữ |
| Ops | Dây chuyền thêm 1 | — (không) | giữ |
| Ops | Dây chuyền thêm 2 | — (không) | giữ |
| Ops | Gán dây chuyền: Fressie Orange 1 liter | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Gán dây chuyền: Fressie Orange/Mango+C 1L | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Gán dây chuyền: Fressie Orange/Mango 1 liter | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Gán dây chuyền: Fressie Orange PET | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Gán dây chuyền: Fressie Orange/C-power PET | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Gán dây chuyền: Fressie Orange/Mango PET | Swiss Fill 1 | **Swiss Fill 2** |
| Ops | Kho TP: pallet locations | 1465 | **1325** |
| Ops | Kho TP: FTE | 3 | giữ |
| SC | SS NL Pack 1L (tuần) | 2,1 | **3,2** |
| SC | Lot size NL Pack 1L (tuần) | 1,2 | **0** |
| SC | SS NL PET (tuần) | 1,4 | **1,25** |
| SC | Lot size NL PET (tuần) | 0,3 | **0** |
| SC | SS NL Orange (tuần) | 4 | **4,9** |
| SC | Lot size NL Orange (tuần) | 0,5 | giữ |
| SC | SS NL Mango (tuần) | 4,6 | **4,1** |
| SC | Lot size NL Mango (tuần) | 2,6 | **2,3** |
| SC | SS NL Vitamin C (tuần) | 4,4 | **5,2** |
| SC | Lot size NL Vitamin C (tuần) | 2,1 | **2** |
| SC | Frozen period (tuần) | 3 | giữ |
| SC | Production interval Fressie Orange 1 liter (ngày) | 4 | giữ |
| SC | SS TP Fressie Orange 1 liter (tuần) | 2,8 | **2,85** |
| SC | Production interval Fressie Orange/Mango+C 1L (ngày) | 6 | **8** |
| SC | SS TP Fressie Orange/Mango+C 1L (tuần) | 2,5 | **1,5** |
| SC | Production interval Fressie Orange/Mango 1 liter (ngày) | 15 | **19** |
| SC | SS TP Fressie Orange/Mango 1 liter (tuần) | 2,2 | **1,5** |
| SC | Production interval Fressie Orange PET (ngày) | 8 | **7** |
| SC | SS TP Fressie Orange PET (tuần) | 2 | **2,1** |
| SC | Production interval Fressie Orange/C-power PET (ngày) | 15 | **19** |
| SC | SS TP Fressie Orange/C-power PET (tuần) | 2,7 | **1,75** |
| SC | Production interval Fressie Orange/Mango PET (ngày) | 10 | giữ |
| SC | SS TP Fressie Orange/Mango PET (tuần) | 2,4 | **2** |
| Purchasing | Pack 1L: NCC | Tight | giữ |
| Purchasing | Pack 1L: transport | Truck | giữ |
| Purchasing | Pack 1L: trade unit | FTL | giữ |
| Purchasing | Pack 1L: quality | High | giữ |
| Purchasing | Pack 1L: delivery window | 2 days | giữ |
| Purchasing | Pack 1L: payment term (tuần) | 8 | giữ |
| Purchasing | Pack 1L: agreed reliability | 87% | **82%** |
| Purchasing | PET: NCC | Transparant | giữ |
| Purchasing | PET: transport | Truck | giữ |
| Purchasing | PET: trade unit | FTL | giữ |
| Purchasing | PET: quality | High | giữ |
| Purchasing | PET: delivery window | 1 day | giữ |
| Purchasing | PET: payment term (tuần) | 8 | giữ |
| Purchasing | PET: agreed reliability | 93% | **90%** |
| Purchasing | Orange: NCC | Squeeze | giữ |
| Purchasing | Orange: transport | Boat | giữ |
| Purchasing | Orange: trade unit | Tank | giữ |
| Purchasing | Orange: quality | High | giữ |
| Purchasing | Orange: delivery window | 2 days | giữ |
| Purchasing | Orange: payment term (tuần) | 8 | giữ |
| Purchasing | Orange: agreed reliability | 88% | **83%** |
| Purchasing | Orange: NCC phụ (dual sourcing) | — (không) | giữ |
| Purchasing | Mango: NCC | Bio Mango | giữ |
| Purchasing | Mango: transport | Boat | giữ |
| Purchasing | Mango: trade unit | IBC | giữ |
| Purchasing | Mango: quality | High | giữ |
| Purchasing | Mango: delivery window | 1 week | giữ |
| Purchasing | Mango: payment term (tuần) | 8 | giữ |
| Purchasing | Mango: agreed reliability | 98% | giữ |
| Purchasing | Mango: NCC phụ (dual sourcing) | — (không) | giữ |
| Purchasing | Vitamin C: NCC | C Plus Plus | giữ |
| Purchasing | Vitamin C: transport | Boat | giữ |
| Purchasing | Vitamin C: trade unit | IBC | giữ |
| Purchasing | Vitamin C: quality | Middle | giữ |
| Purchasing | Vitamin C: delivery window | 2 days | giữ |
| Purchasing | Vitamin C: payment term (tuần) | 8 | giữ |
| Purchasing | Vitamin C: agreed reliability | 90% | **85%** |
| Purchasing | Vitamin C: NCC phụ (dual sourcing) | — (không) | giữ |
| Sales | Super: SL type | Order lines | giữ |
| Sales | Super: service level hứa | 92% | **97%** |
| Sales | Super: shelf life | 68% | giữ |
| Sales | Super: payment term (tuần) | 1 | giữ |
| Sales | Super: trade unit | Box | **Pallet** |
| Sales | Super: order deadline | 17.00 | **14.00** |
| Sales | Super: promotional pressure | Light | **None** |
| Sales | Super: promotion horizon | Middle | giữ |
| Sales | Convi: SL type | Order lines | giữ |
| Sales | Convi: service level hứa | 92% | **97%** |
| Sales | Convi: shelf life | 68% | giữ |
| Sales | Convi: payment term (tuần) | 1 | giữ |
| Sales | Convi: trade unit | Pallet layer | **Pallet** |
| Sales | Convi: order deadline | 12.00 | giữ |
| Sales | Convi: promotional pressure | Light | **Heavy** |
| Sales | Convi: promotion horizon | Middle | giữ |
| Sales | SAVE: SL type | Order lines | giữ |
| Sales | SAVE: service level hứa | 92% | **97%** |
| Sales | SAVE: shelf life | 68% | giữ |
| Sales | SAVE: payment term (tuần) | 1 | giữ |
| Sales | SAVE: trade unit | Pallet | giữ |
| Sales | SAVE: order deadline | 20.00 | **12.00** |
| Sales | SAVE: promotional pressure | Light | **Heavy** |
| Sales | SAVE: promotion horizon | Long | giữ |
| Sales | Shortage rule | Proportional | giữ |
| Sales | Customer priority | Super > Convi > SAVE | giữ |
| Sales | Forecast Fressie Orange 1 liter (tăng/giảm %) | 0% | **5%** |
| Sales | Forecast Fressie Orange/Mango+C 1L (tăng/giảm %) | 0% | **5%** |
| Sales | Forecast Fressie Orange/Mango 1 liter (tăng/giảm %) | 0% | **5%** |
| Sales | Forecast Fressie Orange PET (tăng/giảm %) | 0% | **5%** |
| Sales | Forecast Fressie Orange/C-power PET (tăng/giảm %) | 0% | **5%** |
| Sales | Forecast Fressie Orange/Mango PET (tăng/giảm %) | 0% | **5%** |
| Sales | Cat. mgmt Super × Fressie Orange 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/Mango 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/Mango+C 1L | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/C-power PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Super × Fressie Orange/Mango PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Convi × Fressie Orange PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Convi × Fressie Orange/C-power PET | Tick (bán) | giữ |
| Sales | Cat. mgmt Convi × Fressie Orange/Mango PET | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/Mango 1 liter | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/Mango+C 1L | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange PET | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/C-power PET | Tick (bán) | giữ |
| Sales | Cat. mgmt SAVE × Fressie Orange/Mango PET | Tick (bán) | giữ |

## Phụ lục B. Kiểm trên web (npm run build + Playwright, `dist/index.html?data=official`, chế độ một mình)

| Phương án | ROI trọng tài (chưa trừ Water) | ROI trên web | Cảnh báo đỏ trên web | Tổng cảnh báo | Lỗi console |
|---|---|---|---|---|---|
| AN TOÀN | 28,03% | 28,03% (thận trọng: 26,13%) +52,17 điểm % | không | 39 | không |
| CÂN BẰNG | 32,18% | 32,18% (thận trọng: 29,46%) +56,32 điểm % | không | 46 | không |
| TẤN CÔNG | 32,59% | 32,59% (thận trọng: 30,58%) +56,73 điểm % | không | 45 | không |
| Tối đa ROBUST, có promotion (tham khảo) | 33,21% | 33,21% (thận trọng: 30,60%) +57,36 điểm % | không | 47 | không |
| Tối đa ROBUST, không tăng promotion (tham khảo) | 31,04% | 31,04% (thận trọng: 29,06%) +55,18 điểm % | không | 46 | không |
| GỐC R2 (bộ đang nhập, hứa 92%) | 22,39% | 22,39% (thận trọng: 20,71%) +46,54 điểm % | không | 37 | không |

Web so cảnh báo với gốc R0 (như app); trọng tài so với gốc R2 đang nhập — vì vậy cảnh báo "SL TP giảm" chỉ hiện ở trọng tài (giải thích bằng số ở mục 1).

## Phụ lục C. Chạy lại

```bash
OFFICIAL_R2=1 npx tsx scripts/eval.ts review/claude/r2_phuong_an.json
```

```bash
OFFICIAL_R2=1 npx tsx scripts/plans-r2.ts review/claude/r2_phuong_an.json
```

- `scripts/sensitivity-r2.ts` (bước 1), `scripts/optimize-r2.ts` (bước 2–4: `obj=robust|hedge|hedgeAll|hedge4 allow=all|bal|safe seed= minutes= start= nobase=1 out= [needPromoUp=1]`; 3 phương án cuối: `obj=hedgeAll`), `scripts/interact-r2.ts` (bước 3), `scripts/variants-r2.ts` (bước 4: biến thể "không dựa"), `scripts/plans-r2.ts` (bước 4: đóng góp nhóm, phép thử, bảng điền game).
- Hồ sơ đòn bẩy: AN TOÀN = đổi dây chuyền / máy trộn chính, Water, payment khách; CÂN BẰNG = thêm promotion, deadline, trade unit khách, hạ agreed reliability, SL SKU giảm, nhiều dây chuyền / máy trộn; TẤN CÔNG = mọi đòn bẩy (thêm TopSpeed 1, nâng reliability, NCC mới, dual sourcing, cat. mgmt).
- `review/claude/r2_bien_the.json`: các bộ tham khảo trong bảng đối chiếu mục 1 (tối đa ROBUST có / không tăng promotion, bộ nháp, biến thể "không dựa") — chạy được bằng trọng tài.
