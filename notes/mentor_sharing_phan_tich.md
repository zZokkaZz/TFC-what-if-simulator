# Tài liệu mentor (VSCC năm trước): phân tích và đối chiếu với vòng chính thức

> 03/12/2026. Nguồn: `Sharing VSCC Từ A-Z.zip` ở thư mục gốc, giải nén vào `notes/mentor-sharing/`. Repo chỉ giữ file chữ (.md, .csv, 2 HTML mô phỏng). Ảnh PNG, PDF và 2 script cào game không commit, xem trong file zip.
>
> **Nhãn:** ✅ **đã kiểm bằng số của mình** (data/official hoặc trial) · ❓ **chưa kiểm được** · ✖ **khác năm nay** (R1 chính thức không có ô này, hoặc variant khác).
> Số ghi "mentor:" là **số của mentor năm trước**, không phải số năm nay. Số ghi **"ước lượng"** là số mình tự tính từ bảng game và luật suy ra, chưa có kết quả game xác nhận.
> Mục 3 ban đầu chỉ là đề xuất; 03/12 người dùng cho làm. Xem dòng "Cập nhật 03/12" ở mục 3.

**Đã đọc:**
- File chính (3.014 dòng) và 6 trang con (mỗi trang chỉ 1 dòng mô tả variant).
- 2 CSV danh sách variant.
- PDF TFC_Relationship: sơ đồ quan hệ giữa các biến, kèm trích Info Center.
- 2 HTML mô phỏng: changeover theo production interval; utilization (nhu cầu ngẫu nhiên so với đường capacity).
- Script Python và `VSCC_script.html`: cào trang game.
- 36 ảnh: đường CI theo SL, shelf life và agreed reliability; công thức Excel cộng CI; start-up loss; đạo hàm lot size theo ROI; bảng variant; biểu đồ utilization.

---

## 1. Tóm tắt cách làm của mentor

**Triết lý**
- ROI là *kết quả* của một hệ thống tốt (công cụ, hiểu biết, đội, vòng học), không phải mục tiêu để mò từng số. Theo mentor, đây là quan niệm sai lớn nhất.
- Có 2 giai đoạn:
  - *Strategy Evaluation*: hiểu mỗi biến tác động lên ROI thế nào.
  - *Strategy Generation*: sinh phương án bằng tối ưu.
- Model Excel làm tới mức "bấm một nút là giải", chuẩn bị sẵn cho nhiều variant.
- "Đừng chỉ tin model": sai input, sai 1 công thức hay xấp xỉ thô đều làm hỏng kết quả.

**Kỹ thuật tối ưu**
- Chỉ giữ "true decision variables": SL, shelf life, safety stock, production interval.
- Tối ưu phân cấp: tách bài toán liên thông thành các bài toán con.
- *Fix & Restrict*: khóa các biến đã biết đáp án.
  - Payment term, chọn NCC, promotion: thử từng phương án, lấy ROI cao nhất.
  - Quality High và RM inspection: "luôn chọn" cho ổn định.
  - VMI: luôn Yes.
- Tuyến tính hóa từng phần (biến CI theo SL thành hàm thay cho XLOOKUP) và marginal analysis.
- Lot size tối ưu theo đạo hàm của **ROI** chứ không theo EOQ, vì lot size ảnh hưởng cả mẫu số (stock nằm trong Investment).

**Luật và công thức mentor đưa ra (năm trước)**
- **Attained CI**:
  - Thiếu SL thì phạt **2 lần** độ tụt CI.
  - Vượt SL thì hưởng **1/3**.
  - Kết luận của mentor: hứa thấp an toàn hơn, tốt nhất là dự báo đúng SL.
- **CI theo SL**: đường cong, giảm nhanh dần, sàn 0,1.
- **CI theo shelf life**: tuyến tính. Mentor: Super 0,009, Convi 0,003, SAVE 0,003 mỗi 1%.
- **CI NCC theo agreed reliability**: 3 đoạn bậc hai.
- **Payment term NCC "When ordering"** = PT − lead time.
- **Changeover**:
  - Giờ changeover mỗi tuần = giờ/mẻ × số mẻ.
  - Size changeover tính theo "group batch", công thức tầng S = x₁ + … + xₙ₋₂ + 2·xₙ₋₁.
  - **SMED = ÷1,3** (giảm 23%), không phải ×0,7.
- **Utilization** = (run + changeover) ÷ giờ ca danh nghĩa, nên ở khoảng 75–85%. Vượt mức này thì phải overtime hoặc thuê ngoài (rất đắt).
- **Production interval thực tế ≥ interval chọn**, do:
  - mẻ tối thiểu của máy trộn;
  - SKU lớn chạy một khối dài, SKU khác phải chờ.
- **Productivity loss** = số mẻ × % loss × tốc độ giờ đầu. Increase speed làm loss tăng.
- **Mixer variable cost** = €/giờ × (giờ rửa + giờ chạy).
- **Obsolete không nằm trong "Costs of scrap"** mà là chi phí ẩn (sản xuất lại, mua lại, chiếm slot dây chuyền). Mentor đưa thêm 3 ý:
  - "buffer shelf-life";
  - tránh "chiến thuật bãi rác" (cho 1 khách shelf life rất thấp);
  - xếp interval theo ABC thì nhóm C bị obsolete nhiều.
- **Frozen period ≥ production interval**. Frozen ngắn thì changeover, tồn kho và overtime đều tăng.
- **Overhead**: Energy theo sản lượng, Water theo số mẻ, Other theo contracted revenue.
- **Admin** (PDF Info Center):
  - Inbound €50/đơn + €10/dòng.
  - Outbound €25/đơn + €2/dòng.
  - €40.000/năm cho mỗi NCC.
- **Soạn pallet layer**: 12 layer tính là 2 pallet + 2 layer = 24 phút, không phải 72 phút.
- **SS TP = Z × √PI × A**: ước lượng theo tỷ lệ với round trước, không dùng công thức trên mạng.
- **Lot size "chọn" lệch "thực tế" một hằng số** (mentor: chọn 1,2 thì thực tế ~1,6).
- **KPI mentor theo dõi**: availability NL > 99%, utilization 75–85%, adherence > 93%, obsolete thấp.

**Mẹo và bài học**
- Đọc inbox Round 1 để đoán variant; độ khó thật thường lộ ra ở R2–R3. Nếu inbox nói về Resilience thì sẽ có rủi ro NCC không báo trước.
- Dùng số round trước để ước lượng theo tỷ lệ thay vì tự chế công thức.
- Viết decision journal và rút kinh nghiệm sau mỗi round.
- Tránh **"triple death"**: obsolete → thiếu hàng (phạt) → sản xuất lại → vượt capacity → thuê ngoài → adherence ↓ → SL ↓ thêm.
- Mentor mất ngôi Global vì **nhập nhầm dữ liệu round trước**, nên phải kiểm input.
- Nếu hai phương án chỉ chênh ~0,01% ROI thì chọn phương án ít rủi ro hơn.

**Các quan niệm sai mentor chỉ ra:**
1. Coi ROI là mục tiêu.
2. SMED = ×0,7.
3. Dùng thẳng EOQ / công thức SS trên mạng.
4. Obsolete nằm trong Costs of scrap.
5. Mỗi layer là 1 lần soạn.
6. Xếp interval theo ABC.
7. Tính promotion pressure và horizon riêng rẽ; thực ra CI là hàm của cả hai.

---

## 2. Từng ý có còn áp dụng cho vòng chính thức không

### A. Sales / Contract index

| # | Ý mentor | Đối chiếu bằng số của mình | Nhãn | Model hiện tại |
|---|---|---|---|---|
| 1 | Thiếu SL: attained = CI hứa − **2** × (CI hứa − CI_bảng(SL đạt)) | Trial R2: F&G 1,0007 / game 1,002; LAND 0,9604 / 0,960; Dominick's 1,0126 / 1,014. Luật này giải thích luôn ca Dominick's mà ASSUMPTIONS 29 ghi "không khớp". Official R0: Super 0,7395 / 0,745; Convi 0,7734 / 0,779. **SAVE 0,497 / 0,588: lệch lớn, chưa giải thích.** SL đạt của SAVE là 0,859, nằm giữa 2 điểm bảng 0,85 và 0,87. Trial R0 lệch 0,01–0,016 (bảng thưa). | ✅ Super, Convi, trial R2 · ❓ SAVE | Khác: phạt = phạt R0 × (thiếu ÷ thiếu R0)^1,25 |
| 2 | Vượt SL: hưởng **1/3** phần CI tăng | Trial R1 (3 khách vượt SL hứa): **½** khớp (1,0157 / 1,016; 0,9676 / 0,968; 1,0234 / 1,023), còn 1/3 lệch 0,002–0,003. Official chưa có điểm vượt SL. | ✖ năm nay ra ~½ (trial) · ❓ official | Khác: thưởng phẳng 0,675% contracted |
| 3 | Hứa thấp thì an toàn hơn | Hướng đúng vì phạt và thưởng bất đối xứng. Nhưng bảng official rất dốc quanh 88–90%: Super 0,038, Convi 0,047, SAVE 0,041 CI cho mỗi 1% SL. Hạ 1% SL hứa mất 4–5% giá, nên mức tối ưu ≈ hứa sát SL dự báo, thấp hơn một chút (mục 4). | ✅ hướng · ước lượng | Có bảng CI, nhưng phạt/thưởng không theo bảng |
| 4 | Shelf life tuyến tính: Super 0,009 / Convi 0,003 / SAVE 0,003 mỗi 1% | Bảng Negotiate official R1 cho **đúng các số này**. Kịch bản chính thức năm nay **cùng gốc** với kịch bản mentor ghi (cũng có khách Super / Convi / SAVE). | ✅ | Có (bảng CI game) |
| 5 | CI theo SL là đường cong, sàn 0,1 | Bảng official 0,85–1,00 không tuyến tính (dốc hơn ở phía dưới). Sàn 0,1 nằm ngoài bảng. | ✅ đường cong · ❓ sàn | Nội suy bảng, không ngoại suy |
| 6 | CI các điều khoản cộng dồn (ảnh công thức Excel) | 6/6 tổ hợp NCC + 4/4 khách lệch 0 (ASSUMPTIONS 30) | ✅ | Có |
| 7 | Payment term khách | CI không đổi từ 6 tuần trở lên (bảng official) | ✅ | Có |
| 8 | Lead time khách, nhiều thị trường, carrier | Official không có lead time khách, không mở rộng thị trường | ✖ | — |
| 9 | Promotion pressure / horizon (0:1:2:4; CI = f(pressure, horizon)) | R1 chính thức khóa 2 ô này | ✖ | — |
| 10 | Shortage rule: Customer priority dự đoán được | Trial R1 + R2: hệ số dồn 0% khớp nhất, tức ưu tiên khách gần như không đổi SL từng khách (ASSUMPTIONS 32). Khác ý mentor. | ✅ (ngược mentor) | Có, hệ số 0 |
| 11 | Order deadline: CI đổi lấy SL, chọn phương án an toàn | Chưa đo | ❓ | CI deadline = 0 (người dùng chốt) |
| 12 | VMI, category management, multi-channel, capsule/bag, MCC, outsource kho, inflate PET, supplier development, dual sourcing, relaunch horizon, CO2 | R1 chính thức không có ô (ASSUMPTIONS 30–31): cat.mgmt chỉ xem, CO2 chỉ là KPI | ✖ | — |

### B. Purchasing / Finance

| # | Ý mentor | Đối chiếu bằng số của mình | Nhãn | Model |
|---|---|---|---|---|
| 13 | Payment term "When ordering" = PT − lead time | Payment terms official R0 khớp tới €1 (được âm) | ✅ | Có |
| 14 | Interest | 7,5%/round × Stock và × Payment terms, official khớp | ✅ | Có |
| 15 | CI NCC theo agreed reliability: 3 đoạn bậc hai, 100% thì nhảy | "100% → CI ≈ 3" thấy cả ở trial và official (đã loại). Hình dạng 3 đoạn chưa kiểm. | ✅ một phần | Nội suy bảng |
| 16 | Admin: in €50/đơn + €10/dòng; out €25/đơn + €2/dòng; €40.000/năm mỗi NCC | Official R0: Inbound orders 1.379 ÷ lines 276 = 5,0 = 50/10. 276 ÷ 10 = 27,6 dòng/round ≈ 1,1/tuần (sheet Ops: 1,1). Outbound order lines 1.068 ÷ 2 = 534 ≈ 20,5/tuần × 26 (sheet kho TP: 20,5). Contracted suppliers 100.000 = 5 × 40.000 × ½. | ✅ | Inbound ∝ số chuyến (tương đương); outbound và NCC giữ R0 |
| 17 | Quality High, RM inspection "luôn chọn" | Chưa so ROI ở official | ❓ | Có tác động hỏng máy (ước lượng) |
| 18 | Lot size tối ưu theo đạo hàm ROI | `maxroi.ts` / `eval.ts` tối ưu thẳng trên ROI của cả model, nên đã bao gồm ý này | ✅ cách làm | Có |
| 19 | Lot size chọn khác thực tế một hằng số | Trial: `orderOffsetWeeks` (PET ≈ 0,42) đã kiểm. Số 1,2 → 1,6 của mentor là năm trước. | ✅ | Có |

### C. Operations

| # | Ý mentor | Đối chiếu bằng số của mình | Nhãn | Model |
|---|---|---|---|---|
| 20 | 1–5 ca = 40 / 80 / 120 / 144 / 168 giờ | Trùng Info Center official | ✅ | Có |
| 21 | Thuê ngoài đắt gấp 2 | Official R0: Outsourcing 66.950 ÷ (4,7 × 26 giờ) = €548/giờ; Flexible manpower 137.000 ÷ (19,3 × 26) = €273/giờ → **2,0×** | ✅ | Có (hệ số 2) |
| 22 | Utilization = (run + changeover) ÷ giờ ca, mục tiêu 75–85% | Official R0: (112,1 + 7,3) ÷ 120 = **99,5%**. Khớp với overtime 19,3 + thuê ngoài 4,7 giờ/tuần và adherence 0,74. 4 ca: 119,4 ÷ 144 = 83% (nhẩm, giữ nguyên giờ run và changeover). Mốc 75–85% là kinh nghiệm của mentor. | ✅ công thức · ❓ mốc | Overtime / thuê ngoài theo phân phối tải |
| 23 | SMED = ÷1,3 chứ không phải ×0,7 | Trial R1 (SMED + PM "A little", cùng số mẻ): game 9,4. Cách mentor: 12,1 ÷ 1,3 = 9,31. Cách model (×0,7 + 1 giờ PM tính vào changeover): 9,47. Trial R2 (số mẻ nhẩm từ interval): mentor ≈ 9,76, model ≈ 9,88, game 9,9. **Hai cách chưa phân biệt được.** | ❓ | ×0,7 + PM |
| 24 | Changeover = giờ/mẻ × số mẻ, size changeover theo group batch | Official R0: công thức mentor ≈ 6,2 giờ/tuần, model thô 6,0, **game 7,3**. Trung bình game là 3,5 giờ/lần, lớn hơn cả size changeover (3 giờ). Trial R0 cũng vậy (4,0 giờ/lần). Cả mentor lẫn model đều **thiếu ~1,1–1,3 giờ** chưa giải thích được. | ✅ đã thử · ❓ phần thiếu | Neo R0 nên baseline đúng; độ nhạy có thể thấp |
| 25 | Interval thực tế ≥ chọn do mẻ tối thiểu máy trộn | Fruitmix MQ tối thiểu 8.000 L. Fressie Orange/C-power PET (5.413 L/tuần) bị chặn khi interval < ~7,4 ngày. Fressie Orange/Mango 1 liter (11.009 L/tuần) bị chặn khi < ~3,6 ngày. Các SKU khác < 3 ngày. | ✅ | Có mẻ tối thiểu / tối đa |
| 26 | SKU lớn chạy khối dài, SKU interval ngắn không chen vào được | Fressie Orange 1 liter 125.891 L/tuần. Interval 15 ngày → lô ≈ 377.700 L ≈ **151 giờ chạy liền** ≈ 6,3 ngày làm 3 ca (nhẩm) | ✅ nhẩm | **Thiếu** (giờ tính gộp theo tuần) |
| 27 | Productivity loss = số mẻ × % loss × tốc độ giờ đầu | Cùng công thức. Official thô 5.599 / game 5.603. | ✅ | Có |
| 28 | Mixer variable = €/giờ × (rửa + chạy) | Cleaning thô 7,6% / game 7,5% | ✅ | Có |
| 29 | Adherence phụ thuộc máy trộn, availability, frozen, overtime | Model có tất cả trừ frozen | ✅ một phần | Frozen chưa mô hình |
| 30 | Breakdown phụ thuộc rejection, inspection, tolerance, improvement | Official R0 breakdown 16,8 giờ/tuần (cao) | ✅ hướng | Có (ước lượng) |
| 31 | Pallet layer: soạn theo pallet chẵn + layer lẻ | Model đã tính đúng kiểu này (phần chẵn theo pallet, phần lẻ theo layer / thùng). Official có Convi mua Pallet layer. | ✅ | Có |
| 32 | Energy ∝ sản lượng, Water ∝ số mẻ, Other ∝ contracted | Trial R1 → R2: contracted +1,42% nhưng Other chỉ +0,76%. Water +4,8% trong khi Energy −2,9% và lô trộn TB −1%. Other ÷ contracted: official 4,9%, trial 5,6%. **Không khớp tỷ lệ đơn giản.** | ❓ | Giữ R0 (hợp lý vì dòng nhỏ) |

### D. Supply Chain

| # | Ý mentor | Đối chiếu bằng số của mình | Nhãn | Model |
|---|---|---|---|---|
| 33 | Obsolete ≠ Costs of scrap; chi phí ẩn là sản xuất lại | Model đã làm theo đúng ý này | ✅ | Có sản xuất bù hàng hủy, obsolete theo tuổi tồn |
| 34 | Buffer shelf-life, tránh "bãi rác", ABC interval → nhóm C obsolete | Official: cả 3 khách shelf life 75%, obsolete R0 11%. Chưa kiểm theo từng SKU. | ❓ | Tuổi cho phép theo shelf life khách cao nhất |
| 35 | Frozen ≥ production interval | Official: frozen 3 tuần, interval 15 ngày = 3 tuần → đang bằng nhau | ❓ | Frozen chưa mô hình |
| 36 | SS TP = Z × √PI × A, ước lượng theo tỷ lệ round trước | Chưa so với model | ❓ | Mô hình rủi ro riêng, neo R0 |

### E. Mẹo

| # | Ý mentor | Nhãn |
|---|---|---|
| 37 | Đọc inbox R1 để đoán variant R2–R3 | Áp dụng được (việc của đội) |
| 38 | Kiểm input trước khi Calculate, viết decision journal | Áp dụng được. Model có test đối chiếu sheet, nhưng phần nhập tay vào game vẫn cần checklist. |
| 39 | "See the results beforehand" | Mentor không nói cách làm, nên không dùng |
| 40 | Script cào trang game (Python, `VSCC_script.html`) | ✖ vi phạm CLAUDE.md 3.1, không dùng. Bảng CI vẫn đo tay bằng Negotiate → Calculate. |
| 41 | (Bổ sung) Info Center official: mỗi round chạy 40 lần rồi lấy trung bình | Kết quả ít ngẫu nhiên, nên cách "lấy tỷ lệ từ round trước" của mentor càng hợp |

---

## 3. Model đang thiếu hoặc sai gì (đề xuất)

> **Cập nhật 03/12 (người dùng giao "cứ làm"):**
> - **P1 phần phạt: ĐÃ SỬA** (luật ×2 theo bảng, neo R0; backtest trial vẫn xanh, tổng phạt R2 sát game hơn).
> - **P1 phần thưởng ½: ĐÃ BẬT** (người dùng đồng ý). Official, ước lượng: 4 ca −1,21%, 5 ca −0,75%.
> - **P6, P7: ĐÃ THÊM** (chỉ cảnh báo).
> - Chi tiết: ASSUMPTIONS.md mục 34.

**P1. Phạt và thưởng SL theo bảng CI (luật ×2 / ×½), quan trọng nhất.**
- Hiện tại: phạt = phạt R0 × (thiếu ÷ thiếu R0)^1,25; thưởng phẳng 0,675% contracted.
- Đề xuất: **giữ neo R0** (attained R0 = đúng sheet), phần chênh so với R0 tính theo luật bảng:
  - thiếu SL: −2 × (CI hứa − CI_bảng(SL đạt));
  - vượt SL: +½ × (CI_bảng(SL đạt) − CI hứa).
- Bằng chứng: mục 2, dòng 1–2.
- So 2 cách trên bảng official (SL đạt cho trước, **ước lượng**, đơn vị €):

| Khách | SL đạt | Model hiện tại | Luật ×2 / ×½ |
|---|---|---|---|
| Super | 0,89 | phạt 48.105 | phạt 57.333 |
| Super | 0,92 | thưởng 5.076 | thưởng 23.889 |
| Convi | 0,89 | phạt 75.478 | phạt 82.982 |
| Convi | 0,92 | thưởng 5.735 | thưởng 33.711 |
| SAVE | 0,88 | phạt 278.023 | phạt 375.090 (luật này phạt SAVE R0 quá nặng) |
| SAVE | 0,92 | thưởng 13.623 | thưởng 68.766 |

- Phía phạt: hai cách gần nhau ở Super và Convi. **Phía thưởng: model hiện tại có thể đánh giá thấp lợi ích vượt SL hứa 3–6 lần.** Điều này đổi thứ tự 4 ca / 5 ca (mục 4.1).
- Cần làm thêm:
  - Kiểm lại trên trial R1 / R2 (test backtest không được đỏ).
  - SAVE cần thêm điểm bảng SL 0,86.

**P2. Đo thêm bảng CI** (việc người dùng, Negotiate → Calculate, không lưu):
- SL **0,86** cho cả 3 khách, nhất là SAVE (R0 đạt 0,859).
- SL **0,95–0,99** nếu định hứa cao (bảng hiện có 0,94 rồi nhảy thẳng lên 1,00).

**P3. Changeover thiếu ~1,1–1,3 giờ/tuần so với game.**
- Baseline đúng nhờ neo, nhưng khi đổi interval hay số ca thì độ nhạy có thể lệch.
- Đề xuất: thử công thức group batch của mentor kèm hệ số neo R0 (game ÷ thô). Chỉ đổi nếu khớp trial R1 / R2 tốt hơn.

**P4. SMED (÷1,3 hay ×0,7 + PM).** Chưa đủ dữ liệu để chọn. Giữ nguyên; kiểm khi có round dùng SMED mà không có PM.

**P5. Ràng buộc khối sản xuất dài** (dòng 26). Thêm **cảnh báo** (không đổi số) khi interval của một SKU ngắn hơn thời gian chạy liền lô lớn nhất trên cùng dây chuyền.

**P6. Frozen period chưa mô hình.** Thêm cảnh báo khi frozen < interval lớn nhất (luật của mentor, gắn nhãn "ước lượng").

**P7. Hiển thị utilization kiểu mentor** = (run + changeover) ÷ giờ ca, nhãn "chỉ số tham khảo, không phải KPI game". Cảnh báo khi > 85%.

**P8. Overhead (Energy / Water / Other):** giữ R0. Số trial không ủng hộ tỷ lệ đơn giản (dòng 32).

---

## 4. Gợi ý ưu tiên cho Round 1 chính thức (**ước lượng**)

Số ROI dưới đây do model tính, chạy lại hôm nay bằng `OFFICIAL=1 scripts/eval.ts`. Độ dốc SL theo adherence và mũ phạt **hiệu chỉnh từ trial, chưa kiểm bằng official**.

**4.1. Năng lực dây chuyền trước tiên.**
- Utilization R0 = 99,5% (số sheet), xa mốc 75–85% của mentor. Đây đúng là "triple death" của R0: thuê ngoài 4,7 giờ → adherence 0,74 → SL < 90% ở cả 3 khách → phạt €955.744.
- Model:

| Số ca | ROI (model) | SL đạt (Super / Convi / SAVE) | Ghi chú |
|---|---|---|---|
| 3 (R0) | −24,14% | 87,4% / 88,6% / 85,9% (sheet) | |
| **4** | **−2,65%** | 91,7% / 92,5% / 90,7% | kho TP lên 101,8%, overflow tăng |
| 5 | −4,44% | 93,5% / 94,2% / 92,8% | kho TP lên 107% |

- **Nhưng** nếu luật thưởng ×½ đúng (P1), thưởng vượt SL tính lại:
  - 4 ca ≈ €86.754, model đang tính €24.433;
  - 5 ca ≈ €183.879.
  - Operating profit khi đó: 4 ca ≈ −52k, **5 ca ≈ −33k** → 5 ca có thể nhỉnh hơn.
- Vậy **4 hay 5 ca phụ thuộc luật thưởng**: cần duyệt P1 trước khi chốt.
- Xét cùng lúc:
  - PM / training (hỏng 16,8 giờ/tuần);
  - Increase speed (nhớ start-up loss tăng theo tốc độ);
  - FTE và pallet kho TP.

**4.2. Ưu tiên SL của SAVE.**
- Mỗi 1% SL thiếu quanh 88–90% tốn khoảng (luật ×2, **ước lượng**):
  - SAVE ≈ €188k;
  - Convi ≈ €88k;
  - Super ≈ €61k.
- Với SAVE, nếu dùng tỷ lệ thực ở R0 (~1,5×) thì khoảng €140k.
- Nếu chọn Customer priority thì xếp SAVE đầu (ASSUMPTIONS 32).

**4.3. SL hứa ≈ SL dự báo, hơi thấp hơn. Chốt SAU khi chốt Ops và SC.**
- Ví dụ trên bảng official, giữ SL đạt như R0:
  - Super hứa 0,87 thay vì 0,90: doanh thu ≈ 663k thay vì 589k.
  - Convi hứa 0,88: ≈ 775k thay vì 729k.
- Nếu thêm ca làm SL đạt vượt 90% thì hứa 90% vẫn hợp lý.
- Dùng SL "thận trọng" của model, và cộng trừ một khoảng an toàn vì phạt nặng gấp ~4 lần thưởng.

**4.4. Không rút interval xuống dưới ~7–8 ngày** khi dây chuyền chưa dư capacity.
- Lý do:
  - mẻ trộn tối thiểu của Fressie Orange/C-power PET;
  - khối chạy dài của Fressie Orange 1 liter.
- Model: interval 10 ngày → −35,6% (ASSUMPTIONS 30).
- Giữ frozen ≥ interval.

**4.5. Shelf life:**
- Giữ ở Super: mỗi 1% tốn 0,009 CI, đắt.
- Nếu obsolete là vấn đề, nới ở Convi / SAVE trước (0,003 CI mỗi 1%). Chạy model để xem obsolete giảm bao nhiêu.

**4.6. Quality / RM inspection.**
- So ROI trên model.
- Nếu chênh rất nhỏ thì chọn phương án ổn định, theo cách của mentor.

**4.7. Trước khi bấm Calculate.**
- Có checklist nhập liệu 4 phòng, đối chiếu từng ô với web: tránh lỗi đã làm mentor mất ngôi.
- Đọc inbox R1 để đoán variant R2–R3.

**4.8. Sau Round 1, kiểm ngay bằng kết quả official:**
- luật ×2 / ×½;
- mũ phạt;
- SMED;
- changeover;
- độ dốc SL theo adherence.

Làm như đã làm với trial.

## 5. Soát lại ngày 25/12/2026 (trước Round 3 chính thức)

Bản phân tích trên viết cho Round 1, khi game chưa mở VMI, thuê kho, MCC. Đọc lại thì có bốn thứ dùng được cho Round 3, chi tiết ở `ASSUMPTIONS.md` mục 70.1, 70.3, 70.6:

| Ý trong tài liệu | Dùng vào đâu |
|---|---|
| Sách luật mùa trước nằm trong `TFC_Relationship.pdf` (zip gốc `Sharing VSCC Từ A-Z.zip`, một trang khổ lớn, chữ chọn được): "Stock that can no longer be delivered to any of the customers will constitute a loss and will be destroyed" | Xác nhận luật hạn dùng theo từng khách của bộ 15 ô |
| "Chiến thuật bãi rác": một khách nhận hàng ít hạn dùng; đừng lệch quá mạnh | Giữ 76 / 72 / 68 cho Round 3 |
| "VMI (Sales): ALWAYS YES" | Đề nghị bật cho SAVE, chờ CEO |
| Thuê kho: tự làm rẻ hơn một chút vẫn nên thuê, vì hết lo giờ cao điểm | Giữ Conventional; canh câu "handling costs" |

Khớp sẵn với bộ 15 ô: tải máy 75–85%, frozen period dài hơn chu kỳ và ngắn hơn promotion horizon, hàng bán chậm không để chu kỳ dài. Mục "See the results beforehand" trong tài liệu: **không dùng**.

## 6. Đối chiếu sau khi có kết quả Round 3 (26/12/2026)

**Mentor nói đúng, số của mình xác nhận**

| Ý mentor | Số của mình | Làm gì ở Round 4 |
|---|---|---|
| CI hạn dùng: Super 0,009, Convi 0,003, SAVE 0,003 mỗi 1% | Đúng y [game] | Nâng Super, hạ Convi và SAVE |
| "Bãi rác" 85/75/65, kèm cảnh báo đừng lệch quá: kho còn hàng mà không bán được cho khách khó | Game xác nhận luật riêng từng khách. Hai cách tính đều thấy Super từ 80 đến 85% là phẳng | Super khoảng 82, không cần 85 |
| "Promise lower is safer. But the best option is to predict your service level accurately" | SAVE hứa 96, giao thật 98,1%: hứa 97 đã thêm €20.387 [suy luận] | Cân nhắc SAVE 97% |
| "You would be surprised by how small the Q should be" (lot size) | Cam lô 0,1 tuần, đệm 4,2 tuần: +0,20 điểm [model] | Đưa vào bộ dò |
| Inflate PET "in basic variant, it doesn't work" | Lợi nhuận +€231.732 nhưng vốn +€728.636, ROI −0,70 [model] | Không làm |
| Tải máy 75–85% | Mình 87% vẫn đạt kế hoạch 91,5% và hạng 1 [game] | Giữ 3 ca khi làm thêm dưới 8 giờ một tuần |
| Nhiều chi tiết nhỏ cộng lại 2–3% | Bốn việc nhỏ cộng +0,53 điểm [model] | Làm sau hai việc lớn |

**Mentor nói khác số của mình**

| Ý mentor | Số của mình | Kết luận |
|---|---|---|
| Thuê kho: tự làm rẻ hơn chút vẫn nên thuê | Thuê đắt hơn 8–12% hóa đơn, tức 0,58–0,89 điểm [game + suy luận] | Tự làm |
| "VMI (Sales): ALWAYS YES" | Convi −0,11, Super −0,09; SAVE chốt 12.00 hơn VMI 0,10 [model] | Không bật thêm. Lợi về dự báo thì chưa đo được |
| Plan adherence phải trên 93% | 91,5% mà vẫn hạng 1 [game] | Đừng mua thêm ca chỉ để đẹp KPI |
| "Always choose High quality" | Cam Middle +0,09; Vitamin C High và Mango Middle +0,08 [model] | Nhỏ, làm sau |
| SMED chia 1,3 | Bốn vòng thật ra nhân 0,70 [game] | Giữ web |
| Thưởng giao dư bằng 1/3 | Đo được 1/2; phạt gấp đôi thì khớp [game] | Giữ web |

**Chưa thử, chưa kết luận:** frozen period ngắn hơn 3 tuần (chu kỳ dài nhất nay 10 ngày nên 2 tuần đã hợp lệ; muốn thử thì chỉ đổi riêng ô này) · đệm = Z × √chu kỳ × hằng số (hằng số dao động 6–23% qua ba vòng) · ưu tiên khách theo doanh thu bị ảnh hưởng.

Mục "See the results beforehand" trong tài liệu: **không dùng**.
