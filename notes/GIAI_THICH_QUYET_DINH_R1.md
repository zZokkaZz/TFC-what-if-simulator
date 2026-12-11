# Giải thích TOÀN BỘ quyết định Round 1 chính thức — vì sao chọn, từ đâu ra, ảnh hưởng phòng nào, kết quả thật ra sao

> Viết 11/12/2026 cho VP Operations. Đọc từ trên xuống: phần 1–3 là bức tranh lớn, phần 4–7 là từng quyết định của từng phòng, phần 8–10 là nhìn lại sau khi có kết quả.
>
> **Ký hiệu số:**
> - **[game]**: chép từ file game: `src/data/official/round0.json` (R0), `src/data/official/round1_results.json` (kết quả R1).
> - **[model lúc nộp]**: số simulator dự báo ngày 09/12, trước khi có kết quả (`notes/round1_official_phuong_an.md`).
> - **[tính từ số game]**: phép cộng / trừ / chia đơn giản trên số [game], tự kiểm lại được.
>
> Nguồn gốc mọi lập luận: `notes/round1_official_phuong_an.md` (phương án đã nộp), `notes/BRIEFING_R1_official.md`, `OFFICIAL_R1_ANALYSIS.md` (kết quả thật và bài học), `ASSUMPTIONS.md` mục 30–45.

---

## Mục lục

1. Kết quả trong 1 trang: từ −24,1% lên 22,5%
2. Round 0 hỏng ở đâu: 5 "bệnh" phải chữa
3. Chuỗi domino: vì sao mọi quyết định xoay quanh **service level**
4. Operations: từng quyết định
5. Supply Chain: từng quyết định
6. Purchasing: từng quyết định
7. Sales: từng quyết định
8. Bản đồ ảnh hưởng chéo giữa 4 phòng
9. Cách đội đã ra quyết định: công cụ, phản biện, bảo hiểm rủi ro
10. Nhìn lại: cái gì đúng, cái gì sai, vì sao 22,5% mà không phải 28,4%
11. Từ điển thuật ngữ

---

## 1. Kết quả trong 1 trang: từ −24,1% lên 22,5%

### 1.1 Con số tổng

| Dòng | Round 0 [game] | Round 1 [game] | Thay đổi [tính từ số game] |
|---|---|---|---|
| **ROI** | **−24,14%** | **22,53%** | **+46,7 điểm** |
| Realized revenue (doanh thu thực nhận) | 2.664.023 | 3.910.431 | +1.246.408 |
| — Contracted sales (doanh thu theo hợp đồng) | 3.619.767 | 3.739.445 | +119.678 |
| — Bonus / penalty service level (thưởng / phạt) | −955.744 | +170.986 | **+1.126.730** |
| Cost of goods sold (giá vốn) | 2.254.553 | 1.896.193 | −358.360 |
| — Purchase value (mua nguyên liệu) | 1.484.330 | 1.221.217 | −263.113 |
| — Production costs (chi phí sản xuất) | 770.223 | 674.976 | −95.247 |
| Gross margin | 409.469 | 2.014.237 | +1.604.768 |
| Indirect cost (chi phí gián tiếp) | 1.443.963 | 1.200.118 | −243.845 |
| **Operating profit** | **−1.034.494** | **814.120** | **+1.848.614** |
| **Investment** (vốn) | **4.284.753** | **3.613.122** | **−671.631** |

ROI = Operating profit ÷ Investment. Muốn ROI cao thì phải làm 2 việc cùng lúc: **lời nhiều hơn** (tử số) và **chôn ít vốn hơn** (mẫu số).

### 1.2 46,7 điểm ROI đến từ đâu

Operating profit tăng **€1.848.614** [tính từ số game], chia thành 3 nguồn:

| Nguồn | € | Tỷ trọng | Phòng tạo ra |
|---|---|---|---|
| Hết bị phạt service level, chuyển sang được thưởng | +1.126.730 | **61%** | Ops (đủ năng lực) + SC (tồn an toàn, interval) + Sales (mức hứa) |
| Giá vốn giảm (mua rẻ hơn, sản xuất rẻ hơn) | +358.360 | 19% | Purchasing (đổi NCC) + SC (ít hàng hủy → ít sản xuất bù) + Ops (hết thuê ngoài, hết tăng ca) |
| Chi phí gián tiếp giảm (kho, nhân công kho, hàng hủy, lãi) | +243.845 | 13% | Ops (kho nhỏ lại) + SC (ít hủy) + Finance (payment terms) |
| Contracted sales tăng (CI khách cao hơn) | +119.678 | 6% | Sales |

**Mẫu số (Investment) giảm €671.631:**
- Dòng "Payment terms" (phải thu − phải trả) giảm từ +425.283 xuống −101.116 [game], tức −526.399. Lý do: Sales cho khách trả sau 1 tuần, Purchasing trả NCC sau 8 tuần.
- Tồn kho (Stock) giảm từ 546.970 xuống 401.738 [game], tức −145.232.

Nếu Investment vẫn ở mức R0 (4.284.753), ROI chỉ còn 814.120 ÷ 4.284.753 ≈ **19,0%** [tính từ số game]. Nghĩa là riêng việc chôn ít vốn hơn đã cho thêm **~3,5 điểm ROI**.

### 1.3 Câu ngắn nhất

> R0 lỗ vì **giao hàng không đủ** nên bị khách phạt €955.744 (26% doanh thu hợp đồng). R1 thắng vì **mua thêm năng lực dây chuyền** (4 ca, SMED, speed, bảo trì, training) để giao đủ: hết phạt, được thưởng. Rồi các phòng khác tận dụng năng lực đó để làm hàng tươi hơn (ít hủy), mua rẻ hơn, và chôn ít vốn hơn.

---

## 2. Round 0 hỏng ở đâu: 5 "bệnh" phải chữa

Mọi quyết định R1 đều bắt nguồn từ việc mổ xẻ R0. Đây là 5 bệnh, xếp theo mức gây hại.

### Bệnh 1 — Bị phạt service level rất nặng (gây hại lớn nhất)

| Khách | SL hứa | SL đạt (order lines) [game] | Phạt [game] |
|---|---|---|---|
| Super | 90% | 87,4% | −158.819 |
| Convi | 90% | 88,6% | −114.943 |
| SAVE | 90% | 85,9% | −681.982 |
| **Tổng** | | | **−955.744** (= 26,4% contracted [tính từ số game]) |

- Luật game (đã kiểm bằng số): giao **dưới** mức hứa → contract index (CI) bị trừ **2 lần** phần CI tụt theo bảng, trần 0,30 điểm CI.
- SAVE bị chạm trần: phạt gần 1/3 doanh thu khách lớn nhất.
- Đây là bệnh gốc. Chữa được bệnh này là có ~€1 triệu.

### Bệnh 2 — Dây chuyền quá tải

Swiss Fill 1, 3 ca (120 giờ/tuần) [game R0]:

| Giờ/tuần | R0 [game] |
|---|---|
| Run (chạy) | 112,1 |
| Changeover (đổi mã) | 7,3 |
| Breakdown (hỏng) | 16,8 |
| Unused (trống) | 7,9 |
| Overtime (tăng ca) | 19,3 |
| Outsourced (thuê ngoài) | 4,7 |
| **Plan adherence** (làm đúng kế hoạch) | **74,0%** |

- Run + changeover chiếm 99,5% giờ ca, gần như không còn chỗ thở.
- Hỏng máy 16,8 giờ/tuần là quá nhiều.
- Hệ quả: plan adherence chỉ 74%. Gần 1/4 lô sản xuất không xong đúng hạn, nên hàng không có để giao. **Bệnh 2 là nguyên nhân trực tiếp của bệnh 1.**
- Tiền: tăng ca €137.000, thuê ngoài €66.950 [game R0].

### Bệnh 3 — Hàng hết hạn, phải hủy nhiều

- Mọi SKU dùng production interval 15 ngày: mỗi mã chỉ sản xuất 2 tuần/lần, mỗi lô to, bán lâu.
- Obsolete (hàng hủy vì quá tuổi) [game R0]: Orange 1L 12,5%; C-power 1L 11,4%; Mango 1L 10,1%; Orange PET 9,7%; C-power PET 7,8%; Mango PET 9,9%.
- Costs of scrap €60.384 [game R0]. Đắt hơn nữa là **phải sản xuất bù** số hàng đã hủy: thêm giờ dây chuyền (làm nặng bệnh 2), thêm nguyên liệu (purchase value cao).

### Bệnh 4 — Mua đắt, vận chuyển đắt

| NL | NCC R0 | CI R0 [game] | Phí vận chuyển R0 [game] | Vấn đề |
|---|---|---|---|---|
| Orange | Laranja Grande | 1,0260 | 112.584 | NL đắt nhất (€731.238), CI > 1 |
| Vitamin C | Dose | 1,2192 | 3.941 | CI rất cao |
| PET | L'astique | 0,9520 | 183.507 | phí vận chuyển ≈ ½ giá trị mua |
| Pack | Tight | 0,9804 | 8.059 | ổn |
| Mango | Bio Mango (Poor) | 0,9410 | 9.428 | hàng lỗi 8,9% |

### Bệnh 5 — Vốn bị chôn

- Kho NL thuê 1.700 chỗ, trong khi tồn trung bình chỉ 1.351 pallet [game R0]. Tiền thuê chỗ €170.000.
- Payment terms (phải thu − phải trả) +425.283 [game R0]: khách trả chậm (2–5 tuần), mình trả NCC nhanh (4–6 tuần), nên mình đang "cho vay" vốn.
- Tồn kho €546.970 [game R0].

---

## 3. Chuỗi domino: vì sao mọi quyết định xoay quanh service level

Đây là phần quan trọng nhất để hiểu tại sao các phòng lại quyết như vậy.

```
Năng lực dây chuyền (Ops: ca, SMED, speed, bảo trì, training)
      │  nhiều giờ trống hơn, ít hỏng hơn, đổi mã nhanh hơn
      ▼
Plan adherence (lô xong đúng hạn)          ← SC: interval ngắn thì nhiều lần đổi mã hơn, cần nhiều giờ hơn
      │
      ▼
Service level từng SKU (có hàng để giao)    ← SC: safety stock TP che lúc thiếu
      │                                     ← Purchasing: NL về đủ (availability) mới sản xuất được
      ▼
Service level từng khách                    ← Sales: order deadline, trade unit
      │
      ▼
Phạt (giao < hứa, ×2) hoặc thưởng (giao > hứa, ×½)   ← Sales: chọn MỨC HỨA
      │
      ▼
Realized revenue → Operating profit → ROI
```

**Model lúc nộp nói gì về chuỗi này** (bảng A4.2, `round1_official_phuong_an.md`):
- Nếu trả **cả gói năng lực dây chuyền** về R0 (giữ mọi thứ khác), ROI rơi từ 18,5% xuống **−5,85%**: mất 24 điểm [model lúc nộp]. SL khách tụt về ~89%, dưới mức hứa 92%, nên bị phạt lại.
- Không gói nào khác mất quá 8 điểm.

**Vì vậy Ops là đòn bẩy chính.** Các phòng khác chỉ có lời **khi** dây chuyền đủ năng lực. Briefing đo theo kiểu "chỉ đổi riêng 1 phòng, các phòng khác giữ R0" [model lúc nộp]:

| Phòng | Chỉ đổi phòng này | Trả riêng phòng này về R0 (các phòng khác giữ R1) |
|---|---|---|
| Operations | −2,72% | −9,52% (mất 28 điểm) |
| Supply Chain | −15,87% | 7,74% (mất 10,7 điểm) |
| Purchasing | −38,98% | 12,19% (mất 6,3 điểm) |
| Sales | −19,76% | 13,42% (mất 5,0 điểm) |

Đọc bảng:
- **Purchasing đổi một mình thì ROI tệ hơn cả R0 (−39%).** Đổi NCC và đặt lô nhỏ mà dây chuyền vẫn quá tải thì nguyên liệu về nhiều lần, sản xuất vẫn không kịp, nên thiếu hàng.
- Nhưng khi đã có năng lực, Purchasing đóng góp 6,3 điểm.
- **4 phòng phải đổi CÙNG LÚC theo cùng một hướng.**

---

## 4. Operations: từng quyết định

### 4.1 Số ca: 3 → 4

| | R0 | R1 |
|---|---|---|
| Ô game | Number of shifts | 3 → **4** |
| Giờ ca/tuần (luật) | 120 | 144 |

**Vì sao:**
- Chữa bệnh 2. R0 thiếu giờ nên phải tăng ca 19,3 giờ/tuần và thuê ngoài 4,7 giờ/tuần.
- Luật Info Center: 4 ca = 144 giờ/tuần; vượt 168 giờ thì thuê ngoài, chi phí gấp 2.
- Thêm 1 ca tốn **€100.000/round** (Permanent employees €300.000 → €400.000 [game]). Đổi lại gần như hết tăng ca (€137.000 → €3.070) và hết thuê ngoài (€66.950 → €1.627) [game]. Riêng phần lương đã **lời ~€99k** [tính từ số game].

**Nguồn ý tưởng:**
- Phân tích R0 (tab vấn đề R0): dây chuyền quá tải.
- Bộ tối ưu (`scripts/optimize-official.ts`, ~2 triệu lần chạy model) đề xuất 3 hoặc 4 ca.

**Vì sao 4 mà không phải 3 — quyết định "bảo hiểm"** (mục A2.2 file phương án):
- Model lúc nộp: 3 ca cho ROI **cao hơn ~1 điểm** nếu model đúng (19,59% so với 18,44%).
- Nhưng nếu mắt xích "năng lực → SL" yếu hơn model nghĩ, 3 ca sụp mạnh: bi quan kết hợp **10,43%** so với 13,44% của 4 ca.
- Đội chọn 4 ca, chấp nhận phí bảo hiểm ~1 điểm ROI (~€37.000) đổi lấy an toàn.
- 5 ca bị loại: chỉ 15,98%, vì lương ca thứ 5 không đáng.

**Ảnh hưởng các phòng khác:**
- **SC:** có thêm giờ trống thì mới dám rút production interval (nhiều lần đổi mã hơn). Không có ca 4 thì interval 4–8 ngày không chạy nổi.
- **Sales:** SL tăng thì dám hứa cao hơn R0 (92 thay vì 90) và được thưởng.
- **Finance:** +€100k lương, nhưng −€199k tăng ca + thuê ngoài.

**Kết quả thật R1 [game]:**

| Giờ/tuần | R0 | R1 |
|---|---|---|
| Run | 112,1 | 93,0 |
| Changeover | 7,3 | 9,5 |
| Breakdown | 16,8 | 6,3 |
| **Unused** | 7,9 | **35,8** |
| Overtime | 19,3 | 0,4 |
| Outsourced | 4,7 | 0,1 |
| **Plan adherence** | 74,0% | **94,0%** |

Model lúc nộp đoán adherence 90,3%; game ra 94,0%, tốt hơn dự báo. Có 35,8 giờ/tuần trống: dây chuyền giờ **thừa** năng lực (xem mục 10.3: có nên về 3 ca không).

### 4.2 SMED: No → Yes

- Luật: €20.000/năm (= €10.000/round), giảm **30%** thời gian changeover.
- **Vì sao:** SC muốn rút interval từ 15 ngày xuống 4–10 ngày, nên số lần đổi mã tăng mạnh (Orange 1L: 8,7 → 30,5 lô/round [game]). Không có SMED thì giờ đổi mã ăn hết phần giờ ca 4 vừa mua.
- **Ảnh hưởng:**
  - SC rút interval mà không làm dây chuyền nghẹt.
  - Ít changeover hơn thì ít start-up loss (hao hụt giờ đầu sau mỗi lần đổi).
- **Kết quả [game]:** 9,5 giờ/tuần changeover dù số lô tăng ~3 lần. Model đoán 9,9, khớp. Start-up loss €5.603 → €8.924 (tăng vì nhiều lô hơn, model đoán €9.665).

### 4.3 Increase speed: No → Yes

- Luật: €30.000/năm (= €15.000/round), **+10%** lít/giờ.
- **Vì sao:** cùng lượng hàng mà ít giờ chạy hơn, nên còn giờ cho đổi mã và để trống phòng khi nhu cầu nhảy.
- **Kết quả [game]:** giờ run 112,1 → 93,0 (giảm nhờ speed + ít sản xuất bù hàng hủy).
- Chi phí: dòng "Increase speed" €15.000 [game].

### 4.4 Preventive maintenance: None → A little

- Luật Info Center: bảo trì nhẹ mất 1 giờ/tuần, giảm 30% hỏng máy; bảo trì nhiều 3 giờ/tuần, giảm 50%.
- **Vì sao:** R0 hỏng 16,8 giờ/tuần, đây là phần mất giờ lớn nhất sau run. Giảm 30% số lần hỏng ≈ 5 giờ/tuần, chỉ tốn 1 giờ/tuần.
- **Kết quả [game]:** breakdown 16,8 → **6,3** giờ/tuần. Cùng với training (4.5), mất giờ vì hỏng giảm ~10 giờ/tuần.

### 4.5 Solve breakdowns training: No → Yes

- Luật: €400/người, thời gian sửa hỏng giảm 40%.
- Chi phí [game]: €8.000 (dòng Solve breakdowns training).
- **Vì sao:** PM giảm **số lần** hỏng, training giảm **thời gian** mỗi lần hỏng. Hai cái nhân nhau. Chỉ €8k cho cả round.

### 4.6 Kho nguyên liệu: 1.700 → 500 chỗ; FTE 3 → 2; intake 5 → 3 ngày

| Ô game | R0 | R1 |
|---|---|---|
| Number of pallet locations | 1.700 | **500** |
| Permanent employees (FTE) | 3 | **2** |
| Intake time (days) | 5 | **3** |
| Raw materials inspection | không ai | **Bio Mango, C Plus Plus** |

**Vì sao kho NL nhỏ lại được:**
- Đây là hệ quả của quyết định **SC + Purchasing**:
  - Lot size NL giảm mạnh (PET 4 → 0,3 tuần, Orange 4 → 0,5 tuần).
  - Orange chuyển sang giao bằng **Tank** (bồn, không chiếm pallet).
- Tồn NL trung bình rơi từ 1.351 pallet (R0) xuống ~411 pallet [model lúc nộp]. Thuê 1.700 chỗ là phí.
- Luật: €200/chỗ/năm = €100/round. 1.700 → 500 chỗ tiết kiệm **€120.000** (dòng Pallet locations RM €170.000 → €50.000 [game]).
- **Vì sao 500 mà không ít hơn:** mentor khuyên chừa **+20%** trên tồn trung bình; đội đặt ràng buộc "số chỗ ≥ 1,2 × tồn TB". Bộ tối ưu từng tìm ra "kho NL 50 chỗ, ROI 22%". Đó là **lỗi model** (overflow bị tính quá rẻ), đã sửa và chặn bằng test `warehouse-floor.test.ts`.
- **FTE 3 → 2:** tồn ít hơn nên giờ xếp dỡ ít hơn; lô nhỏ thì việc nhận hàng rải đều hơn, không dồn cục như lot 4 tuần ở R0. 2 FTE = 80 giờ/tuần, phần thiếu thuê thời vụ €42/giờ.
- **Intake 3 ngày:** giữ 3, không xuống 2. Antigravity đề xuất 2, nhưng một phần lợi là ảo (model đang tính intake cho cả hàng Tank, sai luật).
- **Inspection Bio Mango + C Plus Plus:** chi phí nhỏ (€1.362 [game]). Lý do:
  - Mango R0 lỗi 8,9%.
  - C Plus Plus là NCC mới, chất lượng Middle.
  - Inspection loại hàng lỗi trước khi vào dây chuyền, giảm hỏng máy và hàng lỗi.

**Ảnh hưởng chéo:**
- **Purchasing** chọn FTL / Tank / lô nhỏ thì mới có kho nhỏ.
- Đổi lại Ops chịu **nhiều lần nhận hàng hơn**: PET 27,1 chuyến/round [game] so với ~5,5 ở R0. Thêm giờ công nhận hàng và phí đơn hàng: Inbound order lines €276 → €755, Inbound orders €1.379 → €3.773 [game].
- Orange giao bằng Tank, nên Ops phải thuê **tank yard** ngoài: €27.627 [game] (R0 €0). Model lúc nộp đoán €28.872.

**Kết quả thật kho NL [game]:**

| | R1 |
|---|---|
| Sức chứa / dùng trung bình | 500 / 332 pallet (66,4%) |
| Overflow | 1,7% (phí €2.225) |
| Giờ công | 59 giờ/tuần (R0: 72) |
| Thời vụ | 0,3 FTE (€13.980) |

### 4.7 Kho thành phẩm: 1.200 → 1.465 chỗ; FTE 5 → 3

**Vì sao tăng chỗ kho TP:**
- SC tăng safety stock thành phẩm (2 → 2,2–2,8 tuần), nên tồn TP cao hơn.
- R0 kho TP **đã tràn**: overflow 12,2%, phí €53.212 [game R0].
- Overflow €3/pallet/ngày, đắt hơn nhiều so với thuê chỗ (€100/chỗ/round ≈ €0,77/ngày). Tràn thường xuyên thì thuê thêm chỗ rẻ hơn.
- 1.465 = khoảng 1,2 × tồn TB dự kiến ~1.220 [model lúc nộp].

**Vì sao FTE 5 → 3:**
- R0 kho TP có 5 FTE (200 giờ/tuần), trong khi giờ công trung bình chỉ 144 giờ/tuần [game R0]. Phần đỉnh theo ngày thì thời vụ lo.
- 3 FTE = 120 giờ/tuần, phần đỉnh thuê thời vụ. Lương €100.000 → €60.000 [game].
- Đội đã thử 4 FTE: kém hơn 0,15 điểm [model lúc nộp].

**Kết quả thật kho TP [game]:**

| | R1 |
|---|---|
| Sức chứa / dùng trung bình | 1.465 / 1.277 pallet (87,1%) |
| Overflow | 2,8% (phí €13.871, R0 €53.212) |
| Giờ công | 115 giờ/tuần, thời vụ 0,6 FTE (€25.489) |
| Phí thuê chỗ | €120.000 → €146.500 |

Model đoán overflow 0,5% (€2.550) nhưng game ra 2,8%: model "ép phẳng" dao động tồn theo ngày (lệch đã biết, chưa sửa).

### 4.8 Máy trộn, dây chuyền: không đổi được

Round 1 chính thức khóa máy trộn (Fruitmix MQ) và dây chuyền (Swiss Fill 1). Đội đã kiểm màn hình bằng Claude in Chrome ngày 03/12. Máy trộn không phải điểm nghẽn: model đoán dùng 36,8%; game R1 vệ sinh 13,8%, lô trung bình 11.022 L [game].

---

## 5. Supply Chain: từng quyết định

### 5.1 Production interval (chu kỳ sản xuất từng mã)

| SKU (tên game) | R0 | R1 | Vì sao |
|---|---|---|---|
| Fressie Orange 1 liter | 15 | **4** | Mã to nhất (125.891 chai/tuần). Hàng hủy 12,5% là mất nhiều tiền nhất |
| Fressie Orange/Mango+C 1L | 15 | **6** | Hủy 11,4% |
| Fressie Orange PET | 15 | **8** | Mã to nhất về số chai (166.053/tuần) |
| Fressie Orange/Mango PET | 15 | **10** | Hủy 9,9% |
| Fressie Orange/Mango 1 liter | 15 | **15 (giữ)** | Mã nhỏ (11.009/tuần): rút ngắn thì tốn đổi mã nhiều hơn lợi |
| Fressie Orange/C-power PET | 15 | **15 (giữ)** | Mã nhỏ; máy trộn có mẻ tối thiểu, interval < ~7,4 ngày bị chặn. Giữ 15 làm "nhóm đối chứng" |

**Vì sao rút interval:**
- Interval ngắn → mỗi lô nhỏ hơn → bán hết nhanh hơn → hàng **trẻ** hơn khi giao → ít bị quá tuổi → ít hủy.
- Ít hủy thì ít phải sản xuất bù, nên tiết kiệm cả nguyên liệu lẫn giờ dây chuyền.
- **Cái giá:** nhiều lần đổi mã (mất giờ, start-up loss). Vì vậy **chỉ làm được nhờ Ops có ca 4 + SMED.**

**Nguồn:**
- Luật game ("production interval ↓ → nhiều changeover hơn; hàng tươi hơn").
- Bảng tuổi tồn R0: mọi SKU chạm hạn tuổi 5/5 tuần.
- Bộ tối ưu: riêng ô "Orange 1L 15 → 4" đóng góp +3,7 điểm [model lúc nộp].

**Kết quả thật — đây là chỗ thắng LỚN HƠN dự báo** [game]:

| SKU | Hủy R0 | Hủy R1 | Model lúc nộp đoán | Interval |
|---|---|---|---|---|
| Orange 1L | 12,5% | **1,3%** | 8,4% | 4 ngày |
| C-power 1L | 11,4% | **2,6%** | 7,2% | 6 |
| Orange PET | 9,7% | **0,6%** | 4,1% | 8 |
| Mango PET | 9,9% | **2,3%** | 6,3% | 10 |
| Mango 1L | 10,1% | 8,3% | 7,8% | 15 (giữ) |
| C-power PET | 7,8% | 7,3% | 6,4% | 15 (giữ) |

- Hai mã giữ 15 ngày gần như đứng yên. Đây là bằng chứng rõ: **interval quyết định hàng hủy.** Giữ 2 mã làm "đối chứng" hóa ra rất đáng.
- Costs of scrap €60.384 → **€12.619** [game]. Model lúc nộp đoán €42.940, quá bi quan.
- Đây là lý do chính khiến ROI thật (22,5%) **cao hơn** model lúc nộp (18,4%).

### 5.2 Safety stock thành phẩm (tuần)

| SKU | R0 | R1 |
|---|---|---|
| Orange 1L | 2 | **2.8** |
| Orange/Mango 1L | 2 | **2.2** |
| Orange/Mango+C 1L | 2 | **2.5** |
| Orange PET | 2 | 2 (giữ) |
| Orange/C-power PET | 2 | **2.7** |
| Orange/Mango PET | 2 | **2.4** |

**Vì sao tăng:**
- SS TP là **lớp đệm** khi dây chuyền trễ hoặc nhu cầu nhảy (CV nhu cầu 39–75%). Hết hàng thì SL tụt, mà SL tụt bị phạt ×2.
- Đây là "bảo hiểm" thứ hai, sau 4 ca.
- Model lúc nộp chỉ ra rằng SS TP gần như **không đổi ROI chính** (+0,07) nhưng cứu ROI **thận trọng** rất nhiều (+6,24 điểm, bảng A4.2). Tức nó chỉ có lợi khi mọi thứ xấu đi.

**Giới hạn:**
- Luật Inbox "Shelf life explanation": SS quá cao làm tuổi tồn vượt mức cho phép, khi đó **không còn chống thiếu hàng**, chỉ tốn tiền.
- Model kiểm: tuổi tồn tối đa 3,6–5,7 tuần, vẫn dưới mức cho phép 6,4 tuần [model lúc nộp], nên SS vẫn còn tác dụng.

**Ảnh hưởng chéo:**
- **Ops:** tồn TP tăng, nên kho TP 1.200 → 1.465 chỗ.
- **Finance:** tồn TP là vốn (Investment) + lãi tồn kho (Interest products €18.465 [game]).
- **Sales:** SL cao hơn, có thưởng.

**Kết quả thật [game]:**
- Tồn TP 3,2–4,0 tuần từng SKU; KPI Stock products 3,37 tuần.
- **Đầu dải các đội chỉ 2,14 tuần.** Mình để **dày quá**: đây là 1 phần khoảng cách với đội top (mục 10).

### 5.3 Safety stock và lot size nguyên liệu (tuần)

| NL | SS R0 → R1 | Lot R0 → R1 | Cỡ đơn thật [game] | Vì sao |
|---|---|---|---|---|
| Pack 1L | 3 → **2.1** | 4 → **1.2** | 600.000 | Tight giao FTL; NL rẻ, nhẹ |
| PET | 3 → **1.4** | 4 → **0.3** | 238.895 | **Cồng kềnh**: lô nhỏ để kho NL nhỏ; FTL xe đầy |
| Orange | 3 → **4** | 4 → **0.5** | 51.164 L | NCC mới Squeeze (cam kết chỉ 88%) → SS cao; giao Tank |
| Mango | 3 → **4.6** | 4 → **2.6** | 12.171 | R0 hết hàng (availability 95,3%); giao Boat 1 tuần |
| Vitamin C | 3 → **4.4** | 4 → **2.1** | 2.235 | NCC mới C Plus Plus (90%); lượng dùng nhỏ nên SS cao rẻ |

**Hai nguyên tắc:**
1. **Lot size nhỏ** (đặt thường xuyên) cho NL cồng kềnh hoặc đắt: tồn ít, kho nhỏ. Cái giá là nhiều chuyến hơn (giờ nhận hàng, phí đơn hàng, phí vận chuyển). Luật: "lot size lớn = ít lần nhận nhưng đỉnh pallet cao, kho NL đầy hơn".
2. **Safety stock cao** cho NL có NCC **không đáng tin** hoặc **giao xa**. Thiếu NL thì dây chuyền dừng, rồi thiếu hàng, rồi bị phạt.

**Lot size bị trade unit làm tròn lên** (luật game): đặt 0,3 tuần PET nhưng FTL phải đủ xe, nên cỡ đơn thật ~1 tuần. Model đã tính sẵn để các phòng khác không phải chỉnh.

**Ảnh hưởng chéo:**
- **Ops:** kho NL nhỏ (500), nhưng nhiều chuyến nhận hàng.
- **Purchasing:** số chuyến quyết định phí vận chuyển và phí đơn hàng; trade unit FTL / Tank quyết định cỡ đơn.
- **Finance:** tồn NL giảm, nên vốn giảm (Interest components €22.166 → €11.666 [game]).

**Kết quả thật [game]:**

| NL | Availability | Tồn (tuần) |
|---|---|---|
| Pack | 100% | 3,5 |
| PET | 100% | 1,6 |
| Orange | 99,7% | 3,7 |
| Mango | 100% | 5,7 |
| Vitamin C | 98,1% | 5,3 |

Không NL nào làm dừng dây chuyền đáng kể.

### 5.4 Frozen period: giữ 3 tuần

- Model **chưa mô hình** frozen period, nên giữ R0, không cược vào thứ không đo được.
- Luật kiểm: interval ≤ frozen (mọi interval ≤ 15 ngày ≤ 3 tuần).

---

## 6. Purchasing: từng quyết định

### 6.1 Đổi 3 nhà cung cấp

| NL | R0 → R1 | Trade unit | Cam kết | CI R0 → R1 [game] | Mua (gồm vận chuyển) R0 → R1 [game] | Trong đó vận chuyển R0 → R1 [game] |
|---|---|---|---|---|---|---|
| **Orange** | Laranja Grande → **Squeeze** | IBC → **Tank** | 98 → **88%** | 1,0260 → 0,9521 | 731.238 → **588.585** | 112.584 → **63.924** |
| **Vitamin C** | Dose → **C Plus Plus** | Drum → **IBC** | 98 → **90%** | 1,2192 → 0,7410 | 95.160 → **55.139** | 3.941 → 2.857 |
| **PET** | L'astique → **Transparant** | Pallet → **FTL** | 94 → **93%** | 0,9520 → 0,9998 | 386.096 → **331.408** | 183.507 → **137.249** |

**Vì sao Orange (lợi lớn nhất):**
- Orange là NL đắt nhất. Laranja Grande CI 1,026 (> 1 = đắt hơn giá chuẩn).
- Squeeze rẻ hơn nhiều, giao Tank (bồn, không chiếm pallet), vận chuyển rẻ hơn.
- Model lúc nộp: riêng việc đổi Orange đóng góp **+3,55 điểm**. Giữ Laranja Grande chỉ đúng khi phí hủy hợp đồng > €86.700.

**Vì sao Vitamin C:** Dose CI 1,2192 quá đắt. C Plus Plus rẻ hơn ~40% (+0,85 điểm).

**Vì sao PET:** L'astique trả phí vận chuyển gần ½ giá trị mua. Transparant giao FTL (xe đầy) nên phí/chai thấp (+0,26 điểm).
- Phát hiện quan trọng từ Antigravity lần 2: model cũ tính sai phí vận chuyển FTL. Sửa xong mới thấy chỉ PET đáng đổi theo kiểu này.

**Rủi ro đã cân:**
- Phí hủy hợp đồng cũ. Bằng chứng = 0: Info Center chỉ phạt hợp đồng nhiều round; trial đổi NCC không có dòng Contract costs. Có tính sẵn mức hòa vốn từng NCC.
- **Kết quả [game]: Contract costs = 0.** Đúng.
- NCC mới chưa biết giao đúng hạn bao nhiêu, nên SC bù bằng SS NL cao (5.3).

**Kết quả reliability thật [game]:**

| NCC | Model lúc nộp đoán | Thật R1 | R0 (NCC cũ) |
|---|---|---|---|
| Squeeze | 82,8% | **78,0%** (kém hơn đoán) | 98,6% |
| Transparant | 87,8% | 89,3% | 90,3% |
| C Plus Plus | 84,8% | 87,2% | 98,0% |

Squeeze giao kém, nhưng SS Orange 4 tuần che được: availability Orange 99,7%. **Đây là ví dụ đẹp của việc Purchasing và SC phối hợp:** Purchasing nhận NCC rẻ mà kém tin cậy, SC trả bằng tồn an toàn.

### 6.2 Trade unit NCC: Pallet / Drum / IBC → FTL / Tank / IBC

- **FTL (Full Truck Load)** cho Pack, PET: trả theo xe đầy nên giá/đơn vị thấp hơn, đổi lại mỗi lần giao nhiều hàng hơn. Lot nhỏ + FTL vẫn hợp lý vì PET dùng rất nhiều (241.530/tuần [game]).
- **Tank** cho Orange: không chiếm pallet kho NL, nhưng tốn tank yard thuê ngoài (€27.627 [game]).
- Phòng chịu: **Ops** (kho NL, giờ nhận hàng, tank yard).

### 6.3 Payment term với NCC: 4–6 tuần → 8 tuần (cả 5 NCC)

- Mình trả tiền NCC **chậm hơn**, nên tiền ở lại công ty lâu hơn: phải trả (payables) tăng, Investment giảm.
- Cái giá: CI NCC nhích lên một chút (NCC đòi giá cao hơn khi bị trả chậm).
- Kết hợp với 7.3 (khách trả nhanh), dòng **Payment terms** trong Investment từ +425.283 → **−101.116** [game]; dòng Interest €31.896 → **−€7.584** (thành tiền lãi được nhận).
- Phòng hưởng: **Finance** (mẫu số ROI). Không ảnh hưởng hàng hóa.

### 6.4 Hạ cam kết reliability: Tight 92 → 87%, Squeeze 88%

- Cam kết thấp hơn thì CI thấp hơn (rẻ hơn).
- Luật đo ở trial: hạ cam kết x điểm thì thực tế giảm ~2x điểm. Đội đặt giới hạn **hạ tối đa 5 điểm** để không ngoại suy quá vùng đã đo.
- **Kết quả [game]:** Tight thực tế 80,6% (model đoán 81,8%). Luật ×2 gần đúng. Availability Pack vẫn 100%: Pack rẻ, tồn 3,5 tuần che được.

### 6.5 Hai thí nghiệm Mango (cố tình trả tiền để học)

| Thí nghiệm | Đổi | Hỏi game điều gì | Kết quả [game] |
|---|---|---|---|
| E3b | Bio Mango cam kết 96 → **98%** | Nâng cam kết có làm NCC giao đúng hạn hơn không? Info Center nói "tùy free capacity"; model lúc đó giả định = không | **Có:** 93,5% → **96,7%** |
| E6 | Mango quality Poor → **High** | Chất lượng cao có giảm hàng lỗi không? | **Có, mạnh:** rejection 8,9% → **1,8%** |

- Chi phí: ~0,15 điểm ROI [model lúc nộp].
- Giá trị: 2 luật mới cho R2. Model đã sửa `reliabilityRaiseFactor` 0 → 1 nhờ E3b (ASSUMPTIONS 43).

### 6.6 Giữ Pack (Tight) và Mango (Bio Mango)

Không có NCC rẻ hơn đáng đổi. Chỉ đàm phán lại điều khoản: Pack sang FTL + 8 tuần; Mango theo 6.5.

---

## 7. Sales: từng quyết định

### 7.1 Service level hứa: 90 → 92% (cả 3 khách)

**Luật (đã kiểm):**
- Giao **dưới** mức hứa: CI bị trừ **2 lần** phần tụt theo bảng (trần 0,30 CI).
- Giao **trên** mức hứa: chỉ được thưởng **½** phần CI tăng theo bảng.
- Hứa **cao hơn từ đầu** thì CI hợp đồng cao hơn ngay (bảng Negotiate).

**Vì sao hứa 92% mà không cao hơn — quyết định quá thận trọng:**
- Model lúc nộp đoán SL đạt 95,8–95,9%; thận trọng 93,7%.
- Nhưng ở vòng **trial**, lúc nộp, model đã đoán SL **cao hơn game 2,4–3,5 điểm**. Đội sợ lặp lại.
- Bảng mục 7 file phương án: hứa 92% tốt nhất nếu SL thật hụt ≤ 3 điểm. Hụt 4 điểm còn 6,6%; hụt 5 điểm thì ROI âm.
- 92% là lựa chọn "không chết" nếu model lạc quan như trial.

**Kết quả thật [game]:**

| Khách | Hứa | Đạt | Thưởng |
|---|---|---|---|
| Super | 92% | **97,8%** | +34.153 |
| Convi | 92% | **99,1%** | +60.895 |
| SAVE | 92% | **96,4%** | +75.938 |

- Model lần này lại **bi quan** (95,8% < thật).
- Vì giao vượt chỉ được ½, mình **bỏ lỡ** phần lớn giá trị. Tính bằng số game: hứa 96% cả 3 khách thì OP thêm +134k, ROI **26,20%** thay vì 22,53% (`OFFICIAL_R1_ANALYSIS.md` 9.2).
- **Đây là sai lầm đắt nhất R1** (mục 10).

**Ảnh hưởng chéo:**
- SL hứa quyết định SC phải giữ bao nhiêu SS TP và Ops cần bao nhiêu năng lực.
- Hứa thấp thì "an toàn" cho SC / Ops nhưng mất doanh thu của Sales.

### 7.2 Shelf life hứa: 75 → 68% (cả 3 khách)

- Shelf life = % tuổi thọ còn lại khi giao. Hứa 75% nghĩa là hàng chỉ được giao khi còn ≥ 75% đời sống.
- Đời sản phẩm 20 tuần, nên tuổi tồn cho phép = 20 × (1 − shelf life):
  - 75% → **5 tuần**;
  - 68% → **6,4 tuần**.
- **Vì sao hạ:** R0 mọi SKU chạm hạn tuổi 5/5 tuần, hủy 8–12%. Nới lên 6,4 tuần thì hàng có thêm thời gian bán trước khi phải hủy.
- Model lúc nộp:
  - Trả **1 khách** về 75% làm mất ~2,7 điểm. Model lấy shelf life cao nhất trong các khách mua SKU, nên 1 khách đòi 75% là cả 6 SKU phải tươi lại.
  - Trả **cả 3 khách** về 75% chỉ mất 0,6 điểm, vì lấy lại CI của cả 3.
- **Cái giá:** CI khách giảm (khách trả ít hơn cho hàng "già" hơn).

**Kết quả thật [game]:**
- Hàng giao thực tế vẫn còn **82–84%** shelf life (Super 82,2%, Convi 83,4%, SAVE 83,7%), cao hơn xa mức hứa 68%.
- Tức mình **giảm giá vô ích**: hạ 75 → 68% mất ~**118k CI** mà hàng vẫn tươi, vì interval ngắn đã tự giải quyết chuyện hàng già.
- Đầu dải các đội giao 92,6% shelf life.
- **Sai lầm đắt thứ hai** (mục 10).

### 7.3 Payment term khách: 2–5 tuần → 1 tuần (cả 3 khách)

- Khách trả tiền **nhanh hơn**, nên phải thu (receivables) giảm và Investment giảm.
- CI khách giảm một chút (khách thích trả chậm).
- Cùng với 6.3, dòng Payment terms chuyển từ +425k sang −101k [game].
- Phân tích sau R1 (9.3): kéo dài payment term khách cho CI tăng ít nhưng phải thu tăng nhiều. **1 tuần vẫn là tốt nhất.**

### 7.4 Order deadline, trade unit khách: giữ nguyên

- Model lúc đó chưa mô hình tác động lên giờ kho TP và SL. Đội đặt luật "trade unit khách giữ R0" vì lợi nhỏ (~0,3 điểm) mà rủi ro chưa đo.
- Kết quả R1 cho thấy SAVE (deadline 20.00, giao Pallet) nhận SL thấp nhất (96,4%), Convi (12.00) cao nhất (99,1%).
- Model đã thêm phần "deadline muộn → thiếu thêm" ngày 11/12 (ASSUMPTIONS 45).

### 7.5 CI khách thật [game]

| Khách | CI R0 | CI R1 (đo bằng Negotiate) | Contracted R0 → R1 |
|---|---|---|---|
| Super | 0,9442 | 0,9319 | 751.932 → 742.137 |
| Convi | 0,9010 | 0,9479 | 849.623 → 893.849 |
| SAVE | 0,8878 | 0,9253 | 2.018.211 → 2.103.459 |

CI = SL 92 (tăng) + shelf life 68 (giảm) + payment 1 tuần (giảm), cộng dồn theo bảng Negotiate. Super giảm vì Super trả cao nhất cho shelf life (0,009 CI mỗi điểm %, gấp 3 khách khác).

---

## 8. Bản đồ ảnh hưởng chéo giữa 4 phòng

### 8.1 Ai quyết → ai chịu / ai hưởng

| Quyết định | Phòng quyết | Phòng chịu chi phí | Phòng hưởng lợi | Đường ảnh hưởng |
|---|---|---|---|---|
| 4 ca, SMED, speed, PM, training | Ops | Ops (+€133k lương / dự án) | Sales (hết phạt), SC (rút interval được) | năng lực → adherence → SL → thưởng |
| Rút interval 4–10 ngày | SC | Ops (đổi mã nhiều, start-up loss) | Sales, Finance (ít hủy, ít sản xuất bù) | hàng trẻ → hủy 12% → 1% |
| SS TP 2,2–2,8 tuần | SC | Ops (kho TP 1.465), Finance (vốn tồn) | Sales (SL đệm) | tồn đệm → ít hết hàng |
| Lot NL nhỏ + FTL / Tank | SC + Purchasing | Ops (nhiều chuyến, tank yard €27,6k) | Ops (kho NL 1.700 → 500, −€120k) | tồn NL thấp → ít chỗ |
| SS NL cao (Orange 4, Mango 4,6, Vit C 4,4) | SC | Finance (vốn tồn NL) | Purchasing (dám chọn NCC rẻ kém tin) | che NCC giao trễ → NL không thiếu |
| Đổi 3 NCC (+ đàm phán lại Pack, Mango) | Purchasing | SC (phải tăng SS NL), Ops (inspection, nhận Tank) | Finance (mua NL −€263k, trong đó vận chuyển −€97k) | giá × CI, phí vận chuyển |
| Payment NCC 8 tuần | Purchasing | (CI NCC nhích lên) | Finance (Investment ↓) | phải trả ↑ |
| Payment khách 1 tuần | Sales | (CI khách giảm nhẹ) | Finance (Investment ↓) | phải thu ↓ |
| SL hứa 92% | Sales | (mất phần thưởng tiềm năng) | — (bảo hiểm phạt) | mức hứa → phạt / thưởng |
| Shelf life 68% | Sales | Sales (CI −118k) | SC (dư tuổi tồn) | tuổi cho phép 5 → 6,4 tuần |
| Kho NL 500, kho TP 1.465 | Ops | — | Finance (−€93,5k thuê chỗ ròng; overflow TP −€39k) | thuê đúng nhu cầu |

### 8.2 Vì sao các phòng "đồng ý" với nhau

- **Ops chấp nhận tốn thêm €100k lương ca 4** vì Sales hết phạt ~€1 triệu. Đó là giao dịch lời nhất cả round.
- **SC chấp nhận nhiều lần đổi mã** vì Ops có SMED + ca 4 để trả giá đó.
- **Purchasing chọn NCC rẻ mà kém tin** vì SC chịu giữ SS NL cao. Tiền tồn thêm vài nghìn €, rẻ hơn nhiều so với tiền mua rẻ được hàng trăm nghìn €.
- **Ops chấp nhận nhiều chuyến nhận hàng và tank yard** vì đổi lại kho NL nhỏ đi 1.200 chỗ.
- **Sales chấp nhận CI thấp hơn** (shelf life 68, payment 1 tuần) vì tin là bù được bằng ít hủy + vốn thấp. Về sau phần shelf life hóa ra là **không cần** (mục 10).

### 8.3 Điểm của từng phòng (game xếp hạng riêng) [game]

| Phòng | Điểm tính bằng | Hạng R1 | Giải thích |
|---|---|---|---|
| Purchasing | CI trung bình NCC (thấp = tốt) | **5** | Đổi NCC rẻ đúng hướng |
| Operations | (chi phí sản xuất + kho) ÷ doanh thu | 50 | 4 ca + kho TP lớn là chi phí; doanh thu chưa đủ cao |
| Sales | Doanh thu hợp đồng | 53 | Hứa SL 92%, shelf life 68% làm CI thấp |
| Supply Chain | Giá trị tồn kho (thấp = tốt) | 48 | Tồn TP 3,37 tuần, dày hơn các đội tốt |

Hạng phòng **không** tính vào ROI. Nhưng nó cho biết: Purchasing đã tối ưu tốt; Sales và SC còn dư địa lớn.

---

## 9. Cách đội đã ra quyết định: công cụ, phản biện, bảo hiểm rủi ro

### 9.1 Quy trình (02–09/12)

1. **Mổ R0** (tab vấn đề R0, Analysis R0): tìm 5 bệnh (mục 2).
2. **Đọc luật** (Info Center, Inbox, tài liệu mentor): SMED −30%, speed +10%, PM, training −40%, phạt ×2 theo bảng CI, thưởng ½, overflow €3/pallet/ngày, thời vụ €42/giờ, €200/chỗ/năm…
3. **Simulator** (repo này): đã hiệu chỉnh trên trial R0–R2 (Team 48 chơi thử trước). Mọi quyết định chạy qua `simulate()`.
4. **Đo CI thật** bằng Claude in Chrome: bấm Negotiate → Calculate → Cancel trong game, không lưu. Bảng CI các mức SL / shelf life / payment / reliability vào `data/official/`.
5. **Bộ tối ưu** `scripts/optimize-official.ts`: 11 lượt, ~2 triệu lần chạy model, 775 nước đi.
6. **Kiểm độ ổn định** `scripts/robustness.ts`: lật từng 1 trong 20 giả định chưa kiểm; kịch bản "bi quan kết hợp" (4 giả định xấu cùng lúc).
7. **Phản biện ngoài** (Antigravity / Gemini, 2 lần): tìm ra lỗi phí vận chuyển FTL (+10,5% hành chính), trần phạt 0,30 CI, vài lỗi code. Mọi phát hiện được chạy lại bằng số trước khi nhận.
8. **Chốt** 09/12 tối, đội nhập từng ô, kiểm lại bằng Chrome, nộp.

### 9.2 Chặn "lợi ảo" (chỗ model có thể tự lừa mình)

Bộ tối ưu không ràng buộc ra ROI 22,08% [model lúc nộp], nhưng ăn 5 lợi ảo. Đội đã chặn:

| Lợi ảo | Cách chặn |
|---|---|
| Kho NL 50 chỗ (lỗi tính overflow) | Sửa model + test |
| Hạ cam kết NCC 10–12 điểm | Tối đa 5 điểm (chỉ đã đo ở mức ~5) |
| Hứa SL sát dự báo | Biên ≥ 1,5 điểm so với SL thận trọng |
| Kho = đúng tồn trung bình | ≥ 1,2 × tồn TB |
| Đổi trade unit khách sang Pallet | Giữ R0 (chưa mô hình) |
| Đổi NCC để hạ quality | Quality ≥ R0 |

### 9.3 Triết lý: "đừng chết" trước, "tối đa" sau

Mọi lựa chọn khó đều nghiêng về phía an toàn:
- 4 ca thay 3 ca: bỏ ~1 điểm nếu model đúng.
- SL hứa 92% thay 93–96%.
- SS TP dày.
- Giữ 2 thí nghiệm Mango (tốn 0,15).

Kết quả model lúc nộp:

| Kịch bản | ROI [model lúc nộp] |
|---|---|
| Chính | 18,44% |
| Thận trọng | 16,92% |
| Tệ nhất khi lật 1 giả định | 14,71% |
| Bi quan kết hợp | 13,44% |

**Game thật ra 22,53%**, cao hơn cả kịch bản chính. Lý do: model bi quan ở hàng hủy (6,5% so với thật 1,9%) và SL (95,8% so với thật 96,4–99,1%).

---

## 10. Nhìn lại: cái gì đúng, cái gì sai, vì sao 22,5% mà không phải 28,4%

### 10.1 ĐÚNG (giữ cho R2)

| Quyết định | Bằng chứng [game] |
|---|---|
| 4 ca + SMED + speed + PM + training | Adherence 74 → 94%; overtime 19,3 → 0,4 giờ; breakdown 16,8 → 6,3 |
| Rút interval mã lớn | Hủy 12,5 → 1,3% (Orange 1L); scrap €60k → €12,6k |
| Đổi Orange, Vitamin C, PET | Mua −€263k; vận chuyển giảm; Contract costs = 0; hạng Purchasing 5 |
| SS NL cao cho NCC kém tin | Squeeze chỉ 78% nhưng availability Orange 99,7% |
| Kho NL 500 | Dùng 66%, overflow 1,7% |
| Payment NCC 8 / khách 1 tuần | Payment terms −101k; Interest −7,6k |
| Thí nghiệm Mango | Học được 2 luật: nâng cam kết → giao tốt hơn; High → lỗi 1,8% |
| Giữ 2 mã 15 ngày làm đối chứng | Chứng minh interval quyết định hàng hủy |

### 10.2 SAI hoặc CHƯA TỐI ƯU (khoảng cách với đội top 28,4%)

Đội top hơn mình gần như chỉ ở **Gross margin**: đầu dải €2.237.960 so với mình €2.014.237 (+224k) [game]. Thêm đúng 224k vào OP thì ROI ≈ 28,7%, gần 28,4% (`OFFICIAL_R1_ANALYSIS.md` 9.1).

| # | Sai ở đâu | Mất bao nhiêu | Vì sao lúc đó quyết vậy |
|---|---|---|---|
| 1 | **Hứa SL 92% trong khi đạt 96–99%** | ~3,7–4,4 điểm ROI (hứa 96% → 26,2%, tính bằng số game) | Sợ model lạc quan như trial (2,4–3,5 điểm). Thực tế model lại bi quan |
| 2 | **Shelf life 68%** | ~118k CI (~1 điểm) | Model nghĩ hạ shelf life giảm hủy mạnh. Thực tế interval ngắn đã đủ; hàng giao vẫn 82–84% |
| 3 | **SS TP dày** (3,37 tuần so với 2,14 đầu dải) | ~0,5–1 điểm | Bảo hiểm SL; SS cao chỉ lợi khi SL tụt |
| 4 | Model bi quan về hàng hủy | — | Model đoán 6,5%, thật 1,9%: nếu biết sớm đã dám hứa cao hơn |

**Bộ "biết trước" trên model đã hiệu chỉnh** ("P1", 11/12): hứa SL 96% cả 3 khách, shelf life 72% cả 3, 4 ca, kho NL 350, kho TP 1.100, SS TP 1,2–2,5 tuần. Kết quả ROI **28,24%**; nếu SL trượt 1,5 điểm còn 26,91%. Tức **model giải thích được gần trọn 28,4% của đội top**: họ không làm phép thần nào, chỉ hứa đúng mức và giữ tồn gọn.

### 10.3 Có nên về 3 ca không? (dây chuyền trống 35,8 giờ/tuần)

Không. Model đã hiệu chỉnh (9.3): bỏ 1 ca làm SL tụt ~2 điểm. Khi đó phải hứa thấp lại, mất nhiều hơn €100k tiết kiệm được (3 ca 26,25% so với 4 ca 27,30% trong cùng bộ phương án). Giờ trống là **dư địa** để rút interval thêm hoặc chịu được nhu cầu nhảy.

### 10.4 Một câu cho R2

> R1 đã chữa xong "bệnh" vận hành (năng lực, hủy hàng, NCC, vốn). R2 phải **thu tiền đúng giá trị**: hứa SL sát mức giao được (trừ ~1–1,5 điểm, SAVE trừ thêm), shelf life đồng bộ ~72%, tồn TP gọn hơn. Rồi mới tới các tính năng mới mở khóa.

---

## 11. Từ điển thuật ngữ

| Thuật ngữ | Nghĩa | Đơn vị trong game |
|---|---|---|
| **ROI** | Operating profit ÷ Investment. Chỉ số xếp hạng chung | % |
| **Operating profit** | Gross margin − Indirect cost | € |
| **Gross margin** | Realized revenue − COGS (mua NL + sản xuất) | € |
| **Investment** | Fixed assets + Stock + Payment terms (phải thu − phải trả) | € |
| **Service level (SL)** | % đơn / dòng đơn / chai giao đủ và đúng hạn. Hợp đồng R1 đo theo **order lines** | % |
| **Contract index (CI)** | Hệ số giá hợp đồng. Khách: CI cao = bán giá cao. NCC: CI thấp = mua rẻ | số ~1 |
| **Penalty / bonus SL** | Giao dưới mức hứa: trừ 2 × CI tụt (trần 0,30). Giao trên: cộng ½ × CI tăng | € |
| **Shelf life** | % đời sống còn lại tối thiểu khi giao. Đời 20 tuần; 68% → được tồn tối đa 6,4 tuần | % |
| **Obsolete** | Hàng hủy vì quá tuổi | % nhu cầu |
| **Production interval** | Bao nhiêu ngày sản xuất 1 lần mỗi mã | ngày |
| **Safety stock (SS)** | Tồn an toàn, tính bằng số tuần nhu cầu | tuần |
| **Lot size** | Cỡ đơn đặt NL, bằng số tuần nhu cầu (bị trade unit làm tròn lên) | tuần |
| **Trade unit** | Đơn vị giao: Pallet, FTL (xe đầy), Tank (bồn 30.000 L), IBC, Drum, Box, Pallet layer | — |
| **Plan adherence** | % lô sản xuất xong đúng kế hoạch | % |
| **Changeover** | Đổi mã trên dây chuyền (mất giờ + start-up loss) | giờ/tuần |
| **SMED** | Dự án rút ngắn changeover 30% | €20k/năm |
| **PM** | Preventive maintenance: bảo trì phòng ngừa | None / A little / … |
| **Overflow** | Hàng vượt số chỗ thuê, €3/pallet/ngày | % |
| **FTE** | Nhân viên cố định (40 giờ/tuần, €40k/năm). Thiếu giờ thì thuê thời vụ €42/giờ | người |
| **Reliability (NCC)** | % lần giao đúng hạn | % |
| **Availability (NL)** | % thời gian NL đủ cho sản xuất | % |
| **Rejection** | % NL bị loại vì lỗi | % |
| **Payment term** | Số tuần trả / nhận tiền | tuần |
| **Frozen period** | Số tuần kế hoạch sản xuất bị "đóng băng" | tuần |
| **Tank yard** | Bãi bồn chứa nước ép giao Tank; thuê ngoài €25/bồn/ngày | € |
| **[model lúc nộp] / thận trọng / bi quan kết hợp** | ROI do simulator dự báo trước khi nộp, ở kịch bản chính / độ dốc SL thấp / 4 giả định xấu cùng lúc | % |
