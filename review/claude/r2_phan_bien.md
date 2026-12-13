# Round 2 chính thức — Phản biện chéo (Claude Code, vòng 2) · 13/12/2026

> **Luật số 1.** Mọi số là **[model]**: trọng tài chung `OFFICIAL_R2=1 npx tsx scripts/eval.ts`, cùng model, cùng gốc (bộ R2 đang nhập = quyết định R1, ROI 22,39%). Số **[game]** chép từ `data/`. Không sửa model.
> **Bên kia:** nhánh `review/antigravity-r2` (7b02fe4) và `review/Codex-r2` (66f9396). Cả hai **chỉ có phương án vòng 1** (`r2_phuong_an.md` + `.json`), chưa có file phản biện vòng 2. Vì vậy bảng dưới so với phương án vòng 1 của họ.
> **Script** (thư mục `scripts/`):
> - `cross-r2.ts`: chấm chéo mọi bộ, cùng phép thử.
> - `swap-r2.ts`: đổi từng ô theo 2 chiều, rồi GHÉP tham lam.
> - `chot-r2.ts`: số kỳ vọng chi tiết của 1 bộ.
> - `optimize-r2.ts`: tối ưu lại, thêm 4 tùy chọn `lockInspect`, `maxP`, `maxOut`, `adjR1`.
>
> **Kết quả cuối:**
> - Bộ CHỐT: `notes/round2_official_patch.json` (#0 CHỐT, #1 DỰ PHÒNG).
> - Bảng điền game: `notes/round2_official_phuong_an.md`.

## Tóm tắt

- **Khớp số:** cả 7 bộ hai bên tự báo đều khớp trọng tài, ROI chính và ROBUST đúng đến 0,01 điểm (mục 1).
- **Bộ GHÉP = CHỐT.** ROI web **31,24%**, ROBUST **29,74%**. Hiệu chỉnh theo game R1: 31,57% / 30,07%.
  - Mọi ô của bên kia làm CHỐT tốt hơn rõ rệt đều là đòn bẩy bị loại: đổi order deadline SAVE, TopSpeed 1, tắt kiểm NL, interval > 15 ngày.
  - Các ô còn lại chỉ lệch ≤ 0,01 điểm (kho TP 1410 của Antigravity). Coi như bằng, giữ nguyên.
- **Sửa bộ của tôi trong vòng này.** Bộ chốt đầu ngày (shelf life 71%, Orange PET 7 ngày) đổi thành **shelf life 72% + Orange PET 6 ngày**.
  - Tốt hơn ở cả 2 giả định obsolete: +0,15 ROBUST theo model; +0,33 ROI nếu obsolete như game R1.
  - SS TP làm tròn 1 chữ số thập phân (3.1 / 1.8). Lệch ≤ 0,01 điểm hedge.
- **Bất đồng chính với Antigravity: hạ cam kết NCC lần 2.**
  - Model: hạ được +0,41 ROBUST / +0,34 ROI.
  - Hòa vốn ROBUST khi NCC giao kém hơn model khoảng 3,8 điểm. Nghĩa là hạ 5 điểm làm giao đúng hạn tụt ~×2,8 thay vì ×2.
  - Hòa vốn ROI chính khi giao kém hơn khoảng 6,4 điểm.
  - Bằng chứng game R1 cho lần hạ đầu: ×1,3–×2,7, trung bình ~×1,9 (mục 3.2).
  - CI của 4 mức hạ đã đo sẵn trong game R2 (tab `R2_Pur_negotiate`) và đúng số model dùng. Ẩn số còn lại là NCC giao thật kém đi bao nhiêu.
  - → Giữ hạ cam kết. Calculate trước khi Deal để xác nhận CI. Có bộ DỰ PHÒNG.
- **Bất đồng chính với Codex** (đổi riêng ô đó sang của Codex, ROBUST hiệu chỉnh):

  | Ô | Codex chọn | ROBUST hiệu chỉnh |
  |---|---|---|
  | Interval Orange 1L | 6 ngày | −1,95 |
  | Convi promotion | không | −0,79 |
  | Shelf life | 69% | −0,24 đến −0,59 mỗi khách |
  | NCC Pack | AA Packs hạ 8–9 điểm | ngoài vùng có bằng chứng |
  | Kho TP | 1324 | dựa vào chỗ model đoán thấp tràn kho TP |

- **Tự sửa vòng 1:** bộ TẤN CÔNG 32,59% / CÂN BẰNG 32,18% của tôi dựa vào 4 chỗ lợi ảo hoặc chưa kiểm được (mục 4.3). Bỏ 4 chỗ đó thì còn bộ CHỐT.

## 1. Bảng khớp số (họ báo / trọng tài chung, %)

| Bộ | Họ báo ROI / ROBUST | Trọng tài: ROI / thận trọng / trượt 1 / trượt 2 / **ROBUST** | Khớp |
|---|---|---|---|
| Antigravity AN TOÀN | 28,35 / 26,87 | 28,35 / 26,24 / 27,56 / 26,81 / **26,87** | ✓ |
| Antigravity CÂN BẰNG (họ khuyên) | 30,75 / 29,04 | 30,75 / 28,20 / 29,92 / 29,00 / **29,04** | ✓ |
| Antigravity TẤN CÔNG | 31,94 / 30,17 | 31,94 / 29,57 / 30,98 / 29,97 / **30,17** | ✓ |
| Codex AN TOÀN | 30,33 / 28,51 | 30,33 / 27,50 / 29,44 / 28,59 / **28,51** | ✓ |
| Codex CÂN BẰNG (họ khuyên) | 31,58 / 29,76 | 31,58 / 28,85 / 30,66 / 29,76 / **29,76** | ✓ |
| Codex TẤN CÔNG | 32,02 / 29,36 | 32,02 / 28,05 / 30,87 / 29,17 / **29,36** | ✓ |
| Codex "Heavy cả 3, TopSpeed" (họ tự loại, 32,44%) | 32,44 / 30,65 | 32,44 / 29,81 / 31,51 / 30,64 / **30,65** | ✓ |

**Chỗ cách tính khác nhau (không phải sai):**
- Antigravity trừ "Water ẩn" theo giờ rửa máy trộn. Ví dụ CÂN BẰNG 30,58%.
- Tôi dùng "ROI hiệu chỉnh R1": neo 4 dòng chi phí model lệch game R1 với cùng quyết định, gồm tràn kho TP, Water, Energy, scrap. Ví dụ CÂN BẰNG của họ ra 31,07%.
- Cả hai cách đều là ước lượng, ghi rõ ở cột riêng.

## 2. Chấm chéo cùng phép thử (ROBUST %, trừ cột ghi ROI)

**Cột:**
- ROI hc / ROB hc: hiệu chỉnh R1 (như trên).
- TS ×2 / ×3: TopSpeed 1 (tolerance Narrow) hỏng ×2 / ×3. Model đang dùng ×1,25, là ước lượng.
- NCC −5: mọi NCC giao đúng hạn thấp hơn model 5 điểm.
- σ ×1,25: promotion làm nhu cầu biến động hơn. Model chưa tính, giữ CV R0.
- KM thấp: nhu cầu promotion ở biên thấp của khoảng game (Heavy +4,0%).
- SAVE −1,7: SAVE giao thấp hơn model 1,7 điểm (bài học R1). Cột này là ROI.
- DL vô hiệu: đổi order deadline mà SL không tăng.
- obs R1: obsolete theo mũ 0,75 (khớp từng SKU game R1 hơn). Cột này là ROI.

| Bộ | ROI web | ROBUST | ROI hc | ROB hc | TS ×2 | TS ×3 | NCC −5 | σ ×1,25 | KM thấp | SAVE −1,7 (ROI) | DL vô hiệu | obs R1 (ROI) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **CHỐT** | **31,24** | **29,74** | **31,57** | **30,07** | — | — | 29,10 | 25,98 | 28,07 | 30,36 | — | 33,24 |
| DỰ PHÒNG (giữ cam kết NCC R1) | 30,90 | 29,33 | 31,21 | 29,64 | — | — | 28,74 | 25,27 | 27,72 | 30,01 | — | 32,93 |
| CHỐT bản đầu ngày (71%, Orange PET 7) | 31,05 | 29,59 | 31,37 | 29,91 | — | — | 28,98 | 26,27 | 27,91 | 30,17 | — | 32,91 |
| CHỐT + đổi deadline (tối ưu riêng) | 32,08 | 30,29 | 32,40 | 30,61 | — | — | 29,65 | 26,75 | 28,67 | 30,92 | 28,41 | 33,94 |
| CHỐT + TopSpeed 1 (tối ưu riêng) | 31,39 | 29,92 | 31,95 | 30,48 | 28,70 | 26,17 | 29,30 | 27,01 | 28,28 | 30,52 | — | 32,80 |
| Claude vòng 1 TẤN CÔNG | 32,59 | 30,96 | 33,09 | 31,46 | 29,47 | 26,53 | 30,20 | 27,15 | 29,28 | 31,43 | 28,99 | 34,02 |
| Claude vòng 1 CÂN BẰNG | 32,18 | 30,29 | 32,46 | 30,58 | — | — | 29,66 | 26,69 | 28,77 | 31,01 | 28,38 | 33,39 |
| Antigravity TẤN CÔNG | 31,94 | 30,17 | 32,35 | 30,58 | 28,54 | 25,51 | 29,54 | 25,32 | 28,73 | 30,77 | 28,23 | 33,26 |
| Antigravity CÂN BẰNG | 30,75 | 29,04 | 31,07 | 29,36 | — | — | 28,56 | 23,37 | 27,38 | 29,86 | — | 32,69 |
| Antigravity AN TOÀN | 28,35 | 26,87 | 28,93 | 27,45 | — | — | 26,40 | 23,13 | 26,33 | 27,50 | — | 30,20 |
| Codex "32,44" (tự loại) | 32,44 | 30,65 | 32,98 | 31,20 | 29,17 | 25,68 | 30,11 | 25,05 | 28,93 | 31,36 | 29,74 | 33,80 |
| Codex TẤN CÔNG | 32,02 | 29,36 | 32,51 | 29,86 | 27,86 | 24,78 | 28,66 | 24,84 | 28,38 | 30,84 | 28,49 | 33,08 |
| Codex CÂN BẰNG | 31,58 | 29,76 | 32,07 | 30,25 | 28,45 | 25,55 | 29,15 | 25,55 | 28,68 | 30,46 | 28,91 | 32,65 |
| Codex AN TOÀN | 30,33 | 28,51 | 30,78 | 28,96 | — | — | 27,93 | 21,90 | 28,08 | 29,29 | 27,99 | 31,60 |
| Gốc (bộ đang nhập) | 22,39 | 21,05 | 22,62 | 21,28 | — | — | 20,87 | 20,02 | 21,05 | 21,56 | — | 23,79 |

**Đọc bảng:**
- Các bộ có ROBUST cao hơn CHỐT đều dựa vào TopSpeed 1 và/hoặc đổi deadline.
  - TopSpeed hỏng ×3: tụt về 24,8–26,5.
  - Deadline vô hiệu: tụt về 28,0–29,7.
  - CHỐT không có hai điểm sập này.
- σ ×1,25 là kịch bản xấu chung của mọi bộ có Heavy promotion.
  - Bộ của Antigravity / Codex có SS TP mỏng hơn nên tụt sâu hơn: 21,9–25,6.
  - CHỐT: 25,98.
- Điểm 4 phòng (gốc → CHỐT): Purchasing CI TB 0,9302 → 0,9022 (tốt hơn), Ops 26,79% → 24,25% (tốt hơn), Sales 3.937.263 → 4.338.940 (tốt hơn), SC giá trị tồn 424.128 → 448.525 (kém hơn). Theo yêu cầu CEO, bỏ qua xếp hạng phòng, chỉ tối đa ROI.

## 3. Ô khác nhau và phán quyết

Cột "CHỐT lấy ô bên kia" = đổi riêng ô đó trong CHỐT sang giá trị của họ, giữ mọi ô khác: Δ hedge / Δ ROBUST hiệu chỉnh / Δ ROI hiệu chỉnh.
- hedge = TB ROBUST hiệu chỉnh ở 3 kịch bản: thường, σ ×1,25, KM thấp. Đây là mục tiêu tối ưu.
- Số âm = ô của họ kém hơn.

### 3.1 Bảng theo chủ đề

| # | Chủ đề | CHỐT | Antigravity | Codex | CHỐT lấy ô bên kia | Phán quyết |
|---|---|---|---|---|---|---|
| 1 | Dây chuyền | Swiss Fill 2 | SF2 (AT, CB); TopSpeed 1 (TC) | TopSpeed 1 (CB, TC) | TS1: +0,09 / +0,77 / +1,33 | **Không lấy TopSpeed 1.** Lợi nhỏ, rủi ro lớn (mục 3.3) |
| 2 | Order deadline SAVE | 20.00 (giữ) | 12.00 (TC) | 14.00 (CB), 12.00 (TC) | 12.00: +0,53 / +0,19 / +0,45; 14.00: +0,44 / +0,17 / +0,37 | **Không đổi.** Cần tin > 71% là deadline thật sự tăng SL (mục 3.4) |
| 3 | Promotion Super | None | Heavy (CB) | None | Heavy: −0,39 / −0,20 / −0,06 | **None.** Super không phải khách "value for money" nên Heavy chỉ +4–5,5% (×1). CI Heavy Super −0,0105 [game] |
| 4 | Promotion Convi | Heavy | Heavy | None (CB, TC) | None: −0,63 / −0,79 / −0,80 | **Heavy.** Convi là khách "value for money": nhu cầu ×2. CI chỉ −0,0045 [game] |
| 5 | Promotion SAVE | Heavy | Heavy (CB, TC), Middle (AT) | Heavy | Middle: −1,04 / −1,30 / −1,33 | **Heavy** |
| 6 | Hạ cam kết NCC lần 2 (Tight 82, Transparant 88, Squeeze 83, C Plus Plus 85) | hạ | giữ R1 (87 / 93 / 88 / 90) | hạ (+ AA Packs 81–82) | Orange giữ 88: −0,49 / −0,54 / −0,58; PET 93: −0,09 / −0,12 / −0,15; Pack 87: −0,10 / −0,11 / −0,12; Vitamin C 90: −0,06 / −0,06 / −0,07 | **Hạ.** CI đã đo trong game R2; Calculate trước Deal để xác nhận, vượt hòa vốn thì trả về R1 (mục 3.2) |
| 7 | NCC Pack | Tight | Tight | AA Packs 81% (CB), 82% (TC) | loại: hạ 8–9 điểm so với niêm yết 90% | **Giữ Tight.** Ngoài vùng có bằng chứng (mục 4.2) |
| 8 | Shelf life (3 khách) | 72% | 72% (AT, CB), 68% (TC) | 69% (CB, TC), 71% (AT) | 68%: −0,77 mỗi khách Super / SAVE; 69%: −0,57 / −0,58; 71%: −0,19 | **72%** (mục 3.5) |
| 9 | Interval Orange 1L | 3 ngày | 3 (CB), 4 (AT, TC) | 6 (CB, TC) | 4: −0,11 / −0,43 / −0,49; 6: −1,59 / −1,95 / −1,85 | **3 ngày** |
| 10 | Interval Orange PET | 6 ngày | 7 | 8 | 7: −0,18 / −0,29 / −0,29; 8: −0,23 / −0,38 / −0,39 | **6 ngày** |
| 11 | Interval C-power 1L / Mango PET | 6 / 10 | 5 / 10 (CB) | 9 / 14 | C1L 9: −0,18 / −0,35; MPET 14: −0,27 / −0,39; C1L 5: −0,09 / +0,02 | **6 / 10** |
| 12 | Interval Mango 1L / C-power PET | 14 / 15 | 13–14 / 15 | 18 / 19 | M1L 18: +0,01 / −0,03 (nhưng > frozen 15 ngày); CPET 19: **đỏ** (tuổi tồn > shelf life 72%) | **14 / 15.** Interval ≤ frozen period |
| 13 | SS TP Orange 1L | 3.1 | 2.9 (CB), 2.8 (TC), 2.7 (AT) | 2.4 | 2.9: −0,21 / +0,12 / +0,26; 2.4: −2,39 / −0,34 / +0,61 | **3.1.** SS mỏng chỉ lợi khi nhu cầu không biến động hơn |
| 14 | SS NL Orange | 4.8 | 4.2 | 4.9 | 4.2: −0,64 / −0,49 / −0,07 | **4.8.** Đi kèm Squeeze 83% (giao kém hơn → cần đệm) |
| 15 | Lot size PET | 0.1 | 0.4 (CB), 0.3 | 0.3 | 0.4: −0,57 / −0,52 / −0,44 | **0.1.** Đi kèm kho NL 400 chỗ |
| 16 | Kho NL | 400 chỗ | 470–510 | 385–406 | 510: −0,14 / −0,14 / −0,14 | **400.** Game R1 kho NL chỉ đầy 66,4% so với model 80,6% → model đang dư đệm |
| 17 | Kho TP | 1425 chỗ | 1390–1430 | 1115–1324 | 1410: +0,01; 1324: −0,04 / −0,02 | **1425.** Model đoán thấp tràn kho TP (R1: game €13.871, model €2.456) → không cắt sâu |
| 18 | SL hứa | 96 / 97 / 96 | 96 / 97 / 96 (AT, CB), 96 / 96 / 97 (TC) | 96 / 97 / 96 (CB), 97 / 98 / 96 (TC) | Convi 98: −0,25 / −0,23 / +0,22; SAVE 97: −0,64 / −0,56 / +0,53 | **96 / 97 / 96.** Dư SL model 2,1 / 1,6 / 1,7 điểm |
| 19 | Kiểm NL Mango, Vitamin C | Yes (giữ) | Yes | Yes (Codex 32,44 tắt) | tắt: +0,01 mỗi NL | **Giữ Yes.** Lợi ảo (mục 4) |
| 20 | Trade unit khách | Pallet cả 3 | Pallet | Pallet | — | Đồng ý |
| 21 | Forecast | +5% cả 6 SKU | +5% (CB, TC) | +5% một phần | (theo gợi ý model khi có Heavy) | Đồng ý: Heavy thì tăng forecast. Luật game: forecast không tự tăng |
| 22 | Máy trộn, nhiều dây chuyền, cat. mgmt, dual sourcing, payment term, frozen, shortage rule | giữ | giữ | giữ | — | Đồng ý giữ |

### 3.2 Hạ cam kết NCC lần 2 — kiểm thêm vì Antigravity gọi là "bẫy"

Antigravity viết: hạ tiếp 5 điểm thì Squeeze "ngoại suy tụt về ~68%, rất nguy hiểm". Tôi đo bằng số.

**Tổng 4 hợp đồng:**
- CHỐT (hạ): ROBUST 29,74, ROI 31,24.
- DỰ PHÒNG (giữ R1, đã tối ưu lại tồn / kho): ROBUST 29,33, ROI 30,90.
- Hạ được **+0,41 ROBUST / +0,34 ROI**.
- Availability NL vẫn 99,6–99,9%: SS NL đã nâng bù (Pack 3.1, Orange 4.8, Vitamin C 5).

**Nếu hạ lần 2 làm NCC giao tệ hơn model** (chỉ 4 NCC bị hạ; model đang dùng ×2):

| Giao đúng hạn thêm | ×tương đương | ROI | ROBUST | So với DỰ PHÒNG (ROBUST 29,33) |
|---|---|---|---|---|
| 0 | ×2 | 31,24 | 29,74 | +0,41 |
| −5 điểm | ×3 | 31,01 | 29,20 | −0,13 |
| −10 điểm | ×4 | 30,63 | 28,17 | −1,16 |
| −15 điểm | ×5 | 30,34 | 27,07 | −2,26 |

Hòa vốn ROBUST ≈ −3,8 điểm (×2,8). Hòa vốn ROI chính ≈ −6,4 điểm.

**Từng NCC** (thêm −5 / −10 điểm chỉ ở NCC đó, so với trả riêng NCC đó về cam kết R1, ROBUST):

| NCC | Thêm −5 | Thêm −10 | Trả về R1 | Hòa vốn |
|---|---|---|---|---|
| Tight (Pack) | −0,03 | −0,11 | −0,11 | ~×4 |
| Transparant (PET) | −0,13 | −0,42 | −0,12 | ~×3 |
| Squeeze (Orange) | −0,29 | −0,76 | −0,54 | ~×3,5 |
| C Plus Plus (Vitamin C) | −0,02 | −0,08 | −0,06 | ~×3,7 |

**Bằng chứng game R1 cho lần hạ đầu** (−5 điểm so với niêm yết):
- Giao thật [game]: Tight 80,6%, Transparant 89,3%, Squeeze 78,0%, C Plus Plus 87,2%.
- Lấy mốc "không hạ" = niêm yết − 1,3. Đây là mức Bio Mango giao thiếu khi không hạ: cam kết 98, giao 96,7.
- Hệ số tương ứng: Tight ×2,0, Transparant ×1,5, Squeeze ×2,7, C Plus Plus ×1,3. Trung bình ×1,9.
- Squeeze là NCC đáng lo nhất, nhưng ×2,7 vẫn dưới hòa vốn riêng của nó (×3,5).

**Phán quyết:** giữ hạ cả 4. Đây là điểm **cần đo trong game**:
1. CI của 4 mức hạ đã đo trong game R2 (tab `R2_Pur_negotiate`): Tight 82% 0.9342, Transparant 88% 0.9648, Squeeze 83% 0.9171, C Plus Plus 85% 0.7060 [game]. Đúng số model dùng.
   - Khi nhập: Negotiate → Calculate phải ra đúng số này rồi mới Deal. CI cao hơn mức hòa vốn thì trả hợp đồng đó về cam kết R1.
   - Mức hòa vốn: Tight 0.9612, Transparant 0.9816, Squeeze 0.9455, C Plus Plus 0.7342.
2. Sau round: xem KPI Delivery reliability suppliers. Kỳ vọng 74,65% [model].
   - Thấp hơn ~71% nghĩa là hệ số > ×2,8 (model: ×2,8 → KPI 71,2%; ×3 → 70,2%). Khi đó round sau trả về R1.

### 3.3 TopSpeed 1 — vì sao không lấy dù model cho +1,33 ROI

- Model cho TopSpeed hỏng theo tolerance Narrow ×1,25. Đây là ước lượng; chưa round nào có dữ liệu thật.
- Trong ROBUST (thuần), so với CHỐT: hỏng như model +0,18; ×2 −1,04 (28,70); ×3 −3,57 (26,17).
- Muốn có lợi phải tin > 85% là tolerance Narrow chỉ làm hỏng ≤ ×1,25 (so với kịch bản ×2). Tính theo số hiệu chỉnh R1 (lợi +0,41) vẫn cần > 72%.
- Không đo được trong game trước khi nộp: tool Production interval không tính breakdown / hàng lỗi.
- **Không lấy.** Antigravity cùng kết luận cho bộ CÂN BẰNG của họ.

### 3.4 Order deadline SAVE — vì sao không đổi

- Model cho deadline sớm hơn làm SL SAVE tăng (ước lượng). Đổi lại CI SAVE giảm [game].
- Nếu SL thật tăng như model: +0,55 ROBUST (CHỐT + deadline tối ưu riêng: 30,29).
- Nếu SL không tăng: −1,33 (28,41).
- Muốn có lợi phải tin > 71%.
- Bằng chứng trực tiếp duy nhất (trial, LAND deadline 17 → 20): SL không đổi. Thêm bài học R1: model đoán SAVE cao hơn game 1,7 điểm.
- **Không đổi.** Antigravity cũng gạt khỏi bộ CÂN BẰNG ("cú đấm kép SAVE").

### 3.5 Shelf life 71% hay 72% — phụ thuộc obsolete

Đổi shelf life 3 khách cùng lúc, giữ mọi ô khác của CHỐT (ROI / ROBUST):

| Shelf life | Model (mũ 0,35) | Obsolete như game R1 (mũ 0,75) |
|---|---|---|
| 68% | 30,84 / 29,34 | 32,15 / 30,65 |
| 70% | 31,11 / 29,62 | 32,78 / 31,28 |
| 71% | 31,20 / 29,70 | 33,03 / 31,54 |
| **72%** | **31,24 / 29,74** | **33,24 / 31,75** |
| 73% | 30,64 / 29,06 | 33,38 / 31,89 |

- 72% tốt nhất theo model, và gần tốt nhất nếu obsolete như R1.
- 73% thua 0,68 ROBUST nếu model đúng → không lấy.
- Bản chốt đầu ngày (71%, Orange PET 7) thua ở cả hai: đổi 2 ô này cùng lúc mới có lợi. Đổi riêng 72% với Orange PET 7 thì lỗ.

## 4. Lợi ảo

### 4.1 Antigravity
- **AN TOÀN / CÂN BẰNG:** không vi phạm luật chống lợi ảo. Không có cảnh báo đỏ của trọng tài (đỏ web "dây chuyền quá tải" có ở cả bộ gốc). CI đều 'table' / 'game'.
- **CÂN BẰNG:** Super Heavy là quyết định kém, không phải lợi ảo (−0,39 hedge).
  - SS NL Orange 4.2 với Squeeze 88% hợp lý trong bộ của họ.
  - Bộ này chịu σ ×1,25 kém (23,37) vì SS TP mỏng ở SKU nhỏ cộng Heavy cả 3.
- **TẤN CÔNG:** dựa vào 2 chỗ chưa kiểm: TopSpeed 1 (Narrow ×1,25) và deadline SAVE 12.00. Họ đã tự ghi rủi ro này.
- **Nhận định "hạ reliability là bẫy":** đúng một nửa. Đây là ngoại suy thật. Nhưng theo số, hạ vẫn lợi tới ×2,8, và bằng chứng R1 trung bình ×1,9 (mục 3.2).
- **Đúng và tôi đã áp dụng:** khóa kiểm NL Mango / Vitamin C. Model không nối việc tắt kiểm với hàng lỗi, nên tắt là lợi ảo.

### 4.2 Codex
- **AA Packs (CÂN BẰNG, TẤN CÔNG):** NCC Pack mới, cam kết 81–82% so với niêm yết 90% [game], tức hạ 8–9 điểm. AA Packs còn 10% free capacity, không chứng nhận [game, theo Codex].
  - Model chưa có số giao thật của NCC mới. Hệ số ×2 chỉ có bằng chứng cho lần hạ 5 điểm.
  - Luật tôi dùng: hạ tối đa 5 điểm so với hợp đồng / niêm yết.
  - → Loại. Codex tự ghi đường lui (Tight 82%): ROBUST 29,71.
- **TopSpeed 1 + đổi deadline** (SAVE 14.00 / 12.00; TẤN CÔNG còn đổi Super 17.00 → 20.00): như mục 3.3–3.4.
- **Interval > 15 ngày:** Mango 1L 18, C-power PET 19.
  - Vượt frozen period 3 tuần (15 ngày làm việc). Model chưa mô hình frozen; web cảnh báo.
  - C-power PET 19 cộng shelf life ≥ 71% ra đỏ: tuổi tồn > hạn khách.
- **Kho TP 1115–1324:** cắt sâu nhờ model đoán tràn kho TP thấp.
  - Game R1: €13.871, model €2.456 với cùng quyết định.
  - Hiệu chỉnh R1 trừ bộ Codex CÂN BẰNG €25.224, trừ CHỐT €11.718.
- **SL hứa sát (TẤN CÔNG Super 97 / Convi 98):** dư SL model chỉ 0,5 / 0,6 điểm. SL thật thấp hơn model 1 điểm là bị phạt.
- **Bộ 32,44% họ tự loại:** đúng khi loại. Bộ này có tắt kiểm NL, TopSpeed, deadline, và σ ×1,25 tụt 25,05.

### 4.3 Tự kiểm: Claude vòng 1
- **TẤN CÔNG 32,59%:** dựa vào TopSpeed 1, deadline (SAVE 12.00), tắt kiểm Mango / Vitamin C, interval 18–19 ngày.
  - Bỏ 4 chỗ này, tối ưu lại → CHỐT.
- **CÂN BẰNG 32,18%:** dựa vào deadline (Super 14.00, SAVE 12.00), tắt kiểm NL, interval 19.
- **Ngưỡng thuê ngoài:** vòng 1 không giới hạn. Vòng này giới hạn ≤ 0,34 giờ/tuần, bằng bộ gốc.
  - Đặt ngưỡng 0,05 (ngưỡng đỏ web) thì mọi bộ hợp lệ đều phải dùng nhiều dây chuyền, là đòn bẩy chưa kiểm. Bộ gốc đã thuê ngoài 0,33 giờ [model].
  - Game R1 với cùng quyết định: thuê ngoài 0,1 giờ/tuần [game] → model đang thận trọng.
- **Vòng 1 báo đổi "Swiss Fill 2 → TopSpeed 1" là sai.** Dây chuyền đang nhập là **Swiss Fill 1** (R1). CHỐT đổi Swiss Fill 1 → Swiss Fill 2.

### 4.4 CHỐT còn dựa vào giả định nào

| Giả định [ước lượng] | Nếu sai | ROI / ROBUST CHỐT |
|---|---|---|
| Nhu cầu promotion = điểm giữa khoảng game | Biên thấp (Heavy +4,0%) | ROBUST 28,07 |
| Promotion không làm nhu cầu biến động hơn | σ ×1,25 | ROBUST 25,98 |
| | σ ×1,5 (khó xảy ra: +5% TB chỉ làm σ ×1,02–1,07) | ROI −4,3 điểm, ROBUST −16 điểm (từ `plans-r2.ts`, đã trừ Water ước lượng) |
| Hạ cam kết lần 2 = ×2 | ×3 | ROBUST 29,20 (< DỰ PHÒNG 29,33) |
| SL SAVE như model | Thấp hơn 1,7 điểm (như R1) | ROI 30,36 |
| Tràn kho TP như model | Như game R1 (dao động ×2,03) | ROI −0,32 |
| Obsolete như model | Như game R1 (mũ 0,75) | ROI 33,24 (tốt hơn) |

## 5. Bộ GHÉP và tối ưu lại

**GHÉP tham lam** (`swap-r2.ts`, ref = CHỐT, mục tiêu hedge): lấy lần lượt ô của bên kia nếu hedge tăng.

| Nguồn | Ô GHÉP nhận | hedge sau GHÉP |
|---|---|---|
| Antigravity AN TOÀN | SS TP Mango 1L | 28,26 (= CHỐT) |
| Antigravity CÂN BẰNG | kho TP 1410 | 28,26 (+0,01 ROI hc) |
| Antigravity TẤN CÔNG | **deadline SAVE + TopSpeed 1** + 2 ô nhỏ | 29,28 |
| Codex AN TOÀN | **deadline SAVE** | 28,70 |
| Codex CÂN BẰNG / TẤN CÔNG | **deadline SAVE + TopSpeed 1** + Mango 1L 18 ngày | 29,18 / 29,29 |
| Claude vòng 1 CÂN BẰNG / TẤN CÔNG | **deadline SAVE, tắt kiểm NL** (+ TopSpeed 1, Mango 1L 18) | 28,81 / 29,31 |

Ô in đậm là đòn bẩy bị loại (mục 3.3, 3.4, 4). Bỏ chúng thì GHÉP không thêm gì → **bộ GHÉP = CHỐT**.

**Tối ưu lại** (`optimize-r2.ts`, mục tiêu hedge hiệu chỉnh R1, khóa kiểm NL, thuê ngoài ≤ 0,34, nhiều seed + đánh bóng):

| Lần chạy | Cho phép thêm | hedge | Ghi chú |
|---|---|---|---|
| N1 + đánh bóng P1, P2 | đổi dây chuyền / máy trộn, hạ SL hứa, promotion, trade unit, hạ / nâng cam kết, payment khách; interval ≤ 15 | 28,24 | hội tụ (P1, P2 không tăng) |
| N2 | như N1, bỏ giới hạn interval 15 | 28,26 | +0,02: interval ≤ 15 gần như không tốn gì |
| N4 | như N1, **không** hạ cam kết NCC | 27,79 | → DỰ PHÒNG. Lấy shelf life 72%, Orange PET 6 ngày như CHỐT, làm tròn SS 1 chữ số thập phân → 27,75 |
| N3 | + TopSpeed 1 | 28,97 | không lấy |
| DL | + đổi deadline | 28,90 | không lấy |
| Tìm cục bộ "2 thế giới obsolete" | shelf life, interval, SS TP | 28,27 (model) / 30,22 (mũ 0,75) | → shelf life 72% + Orange PET 6 ngày |
| Làm tròn SS TP 1 chữ số thập phân | Orange 1L 3.15 → 3.1, Mango 1L 1.75 → 1.8 | **28,26** | **= CHỐT cuối** |

**Patch CHỐT** (= `notes/round2_official_patch.json` #0):

```json
{"ops":{"rmPalletLocations":400,"bottlingLine":"Swiss Fill 2","fgPalletLocations":1425},
 "sc":{"components":{"Pack":{"safetyStockWeeks":3.1},"PET":{"lotSizeWeeks":0.1},"Orange":{"safetyStockWeeks":4.8},"Mango":{"safetyStockWeeks":4},"Vitamin C":{"safetyStockWeeks":5,"lotSizeWeeks":2}},
       "products":{"Orange 1L":{"productionIntervalDays":3,"safetyStockWeeks":3.1},"C-power 1L":{"safetyStockWeeks":2.1},"Mango 1L":{"productionIntervalDays":14,"safetyStockWeeks":1.8},"Orange PET":{"productionIntervalDays":6,"safetyStockWeeks":2.1},"C-power PET":{"safetyStockWeeks":2},"Mango PET":{"safetyStockWeeks":2}}},
 "purchasing":{"terms":{"Pack":{"agreedReliability":0.82},"PET":{"agreedReliability":0.88},"Orange":{"agreedReliability":0.83},"Vitamin C":{"agreedReliability":0.85}}},
 "sales":{"customers":{"Super":{"serviceLevel":0.96,"shelfLife":0.72,"promotionalPressure":"None","tradeUnit":"Pallet"},"Convi":{"serviceLevel":0.97,"shelfLife":0.72,"promotionalPressure":"Heavy","tradeUnit":"Pallet"},"SAVE":{"serviceLevel":0.96,"shelfLife":0.72,"promotionalPressure":"Heavy"}},
          "forecastPct":{"Orange 1L":0.05,"C-power 1L":0.05,"Mango 1L":0.05,"Orange PET":0.05,"C-power PET":0.05,"Mango PET":0.05}}}
```

## 6. Bất đồng không phân xử được bằng model → cần đo / theo dõi trong game

| Điểm | Đo thế nào | Khi nào |
|---|---|---|
| CI 4 hợp đồng hạ cam kết, 3 khách | Đã đo sẵn trong game R2 (tab `R2_Pur_negotiate`, `R2_Sales_negotiate`; cộng dồn lệch 0.0000). Khi nhập: Calculate phải ra đúng số ở `notes/round2_official_phuong_an.md` mục 1 rồi mới Deal | Khi nhập |
| Giờ dây chuyền Swiss Fill 2 | Tool Production interval: Swiss Fill 2, 4 ca, SMED, speed, interval CHỐT, forecast +5% → kỳ vọng tổng 95,8 giờ/tuần. Công thức tool trong model khớp 158 dòng tool game (`tests/production-tool.test.ts`); bộ đang nhập ra đúng 99,5 giờ (Swiss Fill 1) / 89,8 giờ (Swiss Fill 2) như game | Trước khi nộp |
| Hạ cam kết ×2 hay hơn | KPI Delivery reliability suppliers (kỳ vọng 74,65%) | Sau round |
| Obsolete theo model hay theo R1 | KPI Obsolete products: model 5,50%. Cùng quyết định R1, game 1,9% còn model 4,0% → nếu game vẫn thấp hơn model nhiều thì obsolete theo R1 đúng | Sau round |
| TopSpeed 1 tolerance Narrow | Không đo được trước. Chỉ biết nếu dùng → không dùng | — |
| Deadline → SL | Không đo được trước → không đổi | — |
