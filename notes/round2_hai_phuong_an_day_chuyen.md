# Round 2 chính thức — 2 phương án dây chuyền: A (Swiss Fill 2) và B (TopSpeed 1)

> **Luật số 1.** [game] = chép từ `data/official/TFC_Official_R2.xlsx` / `TFC_Official_R1_KQ.xlsx`. [luật] = Info Center. **Mọi số khác là [model] (ước lượng)**, chưa kiểm bằng kết quả R2.
> - Bộ máy đọc: `notes/round2_official_patch.json` (#0 = A CHỐT, #2 = B TopSpeed 1). Web đã kiểm: A **30,98%** (thận trọng 29,01%), B **32,31%** (thận trọng 29,52%).
> - Cả hai đều **bỏ Swiss Fill 1**. Giữ Swiss Fill 1 (không đổi máy gì) kém A khoảng 1 điểm ROI (phương án mục 0).

## 1. So nhanh

| | **A — Swiss Fill 2 (CHỐT, an toàn)** | **B — TopSpeed 1 (cược)** |
|---|---|---|
| ROI web | 30,98% | **32,31%** (+1,33) |
| ROI hiệu chỉnh theo game R1 | 31,26% | 32,59% |
| Thận trọng | 29,01% | 29,52% |
| ROBUST (TB thận trọng, SL trượt 1, 2 điểm) | 29,51% | 30,32% |
| Nếu TopSpeed hỏng gấp 2 lần dây chuyền thường | không ảnh hưởng | ROI 31,73%, **ROBUST 28,69%** (kém A 0,82) |
| Nếu TopSpeed hỏng gấp 3 lần | không ảnh hưởng | ROI 30,19%, **ROBUST 25,17%** (kém A 4,34) |
| Ẩn số riêng | không có | TopSpeed 1 tolerance Narrow hỏng bao nhiêu |

**Khác nhau duy nhất là dây chuyền.** Purchasing, Sales, Supply Chain, kho, máy trộn: giống hệt nhau (mục 2).

## 2. Quyết định đầy đủ

Số nhập trong game dùng dấu chấm thập phân (3.1). "(giữ)" = không đổi so với R1.

### 2.1 Purchasing (A và B giống nhau)

Negotiate trên hợp đồng đang có, chỉ đổi Agreed delivery reliability. Calculate → CI đúng bảng → Deal.

| Nguyên liệu | NCC | Reliability | CI phải thấy |
|---|---|---|---|
| Pack 1L | Tight | 87 → **82** | **0.9342** |
| PET | Transparant | 93 → **88** | **0.9648** |
| Orange | Squeeze | 88 → **85** | **0.9311** |
| Mango | Bio Mango | 98 (giữ, không Negotiate) | 0.9891 |
| Vitamin C | C Plus Plus | 90 → **85** | **0.7060** |

### 2.2 Sales (A và B giống nhau)

| Khách | Service level | Shelf life | Trade unit | Promotional pressure | CI phải thấy |
|---|---|---|---|---|---|
| Super | 92 → **96** | 68 → **72** | Box → **Pallet** | Light → **None** | **1.0492** |
| Convi | 92 → **97** | 68 → **72** | Pallet layer → **Pallet** | Light → **Heavy** | **1.0432** |
| SAVE | 92 → **96** | 68 → **72** | Pallet (giữ) | Light → **Heavy** | **0.9933** |

- Order deadline, payment term giữ. Shortage rule Proportional (giữ). Cat. mgmt giữ cả 15 ô.
- Forecasting cả 6 SKU **+5%**: Orange 1L 132195 · O/Mango 1L 11550 · O/Mango+C 1L 43995 · Orange PET 174405 · C-power PET 18900 · O/Mango PET 53865.

### 2.3 Supply Chain (A và B giống nhau)

| Nguyên liệu | Safety stock (tuần) | Lot size (tuần) |
|---|---|---|
| Pack 1L | 2.1 → **3.1** | 1.2 (giữ) |
| PET | 1.4 (giữ) | 0.3 → **0.1** |
| Orange | 4 → **4.8** | 0.5 (giữ) |
| Mango | 4.6 → **4** | 2.6 (giữ) |
| Vitamin C | 4.4 → **5** | 2.1 → **2** |

| Thành phẩm | Production interval (ngày) | Safety stock (tuần) |
|---|---|---|
| Fressie Orange 1 liter | 4 → **3** | 2.8 → **3.1** |
| Fressie Orange/Mango 1 liter | 15 → **14** | 2.2 → **1.8** |
| Fressie Orange/Mango+C 1L | 6 (giữ) | 2.5 → **2.1** |
| Fressie Orange PET | 8 → **6** | 2 → **2.1** |
| Fressie Orange/C-power PET | 15 (giữ) | 2.7 → **2** |
| Fressie Orange/Mango PET | 10 (giữ) | 2.4 → **2** |

Frozen period 3 tuần (giữ).

### 2.4 Operations — phần chung A và B

| Ô | Nhập |
|---|---|
| RM inspection | Bio Mango Yes, C Plus Plus Yes, Tight No, Squeeze No, Transparant No (giữ cả 5) |
| Kho NL: pallet locations | 500 → **400** |
| Kho NL: FTE / intake time | 2 / 3 ngày (giữ) |
| Máy trộn | Fruitmix MQ, 6 SKU (giữ) |
| Preventive maintenance / Solve breakdowns training | A little / Yes (giữ) |
| Kho TP (DC Netherlands): pallet locations | 1465 → **1425** |
| Kho TP: FTE | 3 (giữ) |

### 2.5 Operations — dây chuyền: A khác B

| Bước | **A — Swiss Fill 2** | **B — TopSpeed 1** |
|---|---|---|
| 1. bottling > Line settings | **Select Swiss Fill 2** | **Select TopSpeed 1** |
| 2. Số ca | **4** | **4** |
| 3. SMED action | **Yes (tick)** | **Yes (tick)** |
| 4. Increase speed | **Yes (tick)** | **Yes (tick)** |
| 5. Allocate products (cả 6 SKU) | Swiss Fill 1 → **Swiss Fill 2** | Swiss Fill 1 → **TopSpeed 1** |
| 6. Swiss Fill 1 | **Discard** | **Discard** |
| 7. Tool Production interval, Total (giờ/tuần), forecast +5% đã lưu | **95,8** (run 85,0 / formula 7,0 / size 3,8) | **94,9** (run 79,4 / formula 10,4 / size 5,1) |
| (nếu forecast còn 0%) | 91,8 | 91,1 |

- Máy mới thêm mặc định **2 ca, không SMED, không speed** [game: tool R2 "Mặc định khi thêm máy"]. Phải sửa bước 2–4.
- Số tool B tính bằng công thức tool đã khớp 158 dòng tool game; TopSpeed 1 với interval R1 ra run 75,6 giờ như tool game [game].
- Kiểm trên web: A = 30,98%, B = 32,31%.

## 3. Vì sao B lên được +1,33 điểm

Thông số máy [game]:

| | Swiss Fill 2 | TopSpeed 1 |
|---|---|---|
| Tốc độ (L/giờ) | 2800 | **3000** |
| Operator / ca | 5 | **4** |
| Phí năm | €100.000 | €115.000 |
| Investment | €500.000 | €575.000 |
| Formula / size changeover (giờ) | 2 / 3 | 3 / 4 |
| Start-up loss | 10% | 15% |
| Tolerances | Middle | **Narrow** |
| Mô tả máy (file R2) | "Mô tả giống Swiss Fill 1" | "Rất nhanh, ít hỏng, nhưng bao bì phải đúng chuẩn, nếu không sẽ hỏng nặng" |

Chênh lệch tiền mỗi round (B trừ A) [model, cùng mọi ô khác]:

| Dòng | A | B | B − A | Chắc đến đâu |
|---|---|---|---|---|
| Permanent employees (bottling) | €400.000 | €320.000 | **−€80.000** | Chắc: 4 ca × (5 → 4 người) × €40.000/năm ÷ 2 [game + luật] |
| Bottling line fixed costs | €50.000 | €57.500 | +€7.500 | Chắc [game] |
| Flexible manpower + outsourcing (bottling) | €10.586 | €6.848 | −€3.738 | Model |
| Energy | €197.204 | €191.445 | −€5.759 | Ước lượng (ít giờ chạy hơn) |
| Realized revenue | €4.340.612 | €4.321.070 | **−€19.542** | Model: SL giao thấp hơn 0,3–0,5 điểm → thưởng SL ít hơn |
| **Operating profit** | €1.137.020 | €1.205.079 | **+€68.059** | |
| Machines (Investment) | €812.500 | €887.500 | +€75.000 | Chắc [game] |
| Stock (Investment) | €451.505 | €436.413 | −€15.092 | Model |
| **Investment** | €3.669.896 | €3.730.049 | +€60.153 | |

- Start-up productivity loss (chỉ số game, không phải dòng P&L riêng): €12.134 → €19.501 [model], vì changeover dài hơn và loss 15%. Cái giá này nằm ở giờ máy và sản lượng, đã tính vào SL / doanh thu.
- Production costs: −€76.238 = −80.000 + 7.500 − 3.738.

**Tóm lại:** B lời chủ yếu vì **bớt 4 operator** (€80.000/round), là số chắc. Trừ phí máy và doanh thu hụt chút ít, còn lời khoảng €68.000 OP → +1,33 điểm ROI.

## 4. Vì sao B mạo hiểm

- **Ẩn số:** TopSpeed 1 hỏng bao nhiêu. Chưa round nào của đội dùng máy Narrow. Tool game không tính hỏng [game]. Model đang đặt Narrow hỏng ×1,25 so với Middle [ước lượng, ASSUMPTIONS].
- Mô tả trong file nói 2 chiều: "ít hỏng" **nếu** bao bì đúng chuẩn, "hỏng nặng" nếu không. Bao bì của ta chất lượng High, nhưng R1 vẫn có hàng lỗi: **Pack 3,5%, PET 2,8%** [game R1], không kiểm đầu vào Tight / Transparant. Game không nói bao nhiêu % lỗi thì tính là "không đúng chuẩn".
- **Hỏng làm hại thế nào:** mất giờ dây chuyền → kế hoạch sản xuất trễ → thiếu hàng → SL giao tụt dưới mức hứa 96 / 97 / 96 → mất thưởng, có thể bị phạt.

| TopSpeed hỏng (× Middle) | Giờ hỏng/tuần | Còn trống (giờ/tuần) | Plan adherence | SL giao Super / Convi / SAVE (hứa 96 / 97 / 96) | ROI web | ROBUST |
|---|---|---|---|---|---|---|
| A — Swiss Fill 2 | 5,7 | 36,9 | 91,1% | 98,1 / 98,7 / 97,8 | 30,98 | 29,51 |
| ×1,0 | 5,3 | 39,4 | 90,1% | 97,8 / 98,4 / 97,5 | 32,50 | 30,75 |
| ×1,25 (model) | 6,7 | 38,3 | 89,5% | 97,7 / 98,1 / 97,3 | 32,31 | 30,32 |
| ×1,5 | — | — | — | — | 32,11 | 29,85 |
| ×1,75 | — | — | — | — | 31,91 | 29,32 |
| ×2,0 | 10,6 | 35,2 | 87,6% | 97,0 / 97,4 / 96,7 | 31,73 | 28,69 |
| ×3,0 | 15,9 | 31,3 | 84,9% | **95,9 / 96,1 / 95,7** (dưới mức hứa) | 30,19 | 25,17 |

- **Hòa vốn:** theo ROBUST, TopSpeed phải hỏng không quá **khoảng ×1,6–1,7**. Theo ROI web (không biến cố) thì đến khoảng ×2,6.
- Vì sao ROBUST tụt nhanh hơn ROI: máy hỏng nhiều làm SL dư so với mức hứa mỏng đi (×2: dư còn 0,4–1,0 điểm). Gặp thêm biến cố (SL trượt 1–2 điểm) là rơi xuống dưới mức hứa.
- Thử giảm rủi ro cho B [model]:
  - Hạ SL Convi 97 → 96: ROBUST ×1,25 30,41 (+0,09), ×2 28,91 (+0,22); ROI web −0,15. Nhỏ, không đổi kết luận.
  - Hạ SL 95 / 96 / 95: ×2 ROBUST 29,50 (+0,81) nhưng ROI web ×1,25 chỉ 31,69. Mất phần lớn cái lợi.
  - Bật kiểm đầu vào Tight + Transparant: −0,06. Model **không** nối kiểm đầu vào với hỏng máy Narrow, nên không biết có đỡ không.
  - 3 ca: ROI web 32,81 nhưng ROBUST 28,18 → không.

## 5. Vì sao A an toàn hơn

- Swiss Fill 2 cùng loại với Swiss Fill 1 đã chạy R1: cùng tolerance Middle, cùng changeover, start-up loss, 5 operator / ca, cùng phí năm, investment [game]. Chỉ nhanh hơn (2800 so với 2500 L/giờ).
- Model đã khớp Swiss Fill 1 ở R1: hỏng 6,0 giờ/tuần so với game 6,3; ROI 22,54% so với game 22,53%.
- Không thêm ẩn số mới. Rủi ro còn lại (promotion, NCC giao kém, nhu cầu biến động) **B cũng chịu y hệt**.
- Đổi lại A bỏ qua €80.000 tiết kiệm lương operator.

## 6. Nếu chọn B: theo dõi sau round

- Breakdown TopSpeed 1 (giờ/tuần) trên báo cáo: ≤ khoảng 8 giờ (≈ ×1,5) là thắng cược; > 10 giờ (×2) là thua.
- KPI Capacity loss production và Production plan adherence: adherence < 87% là dấu hiệu hỏng nhiều.
- SL order lines từng khách: dưới 96 / 97 / 96 là bị phạt.
- Round sau: nếu hỏng nặng → quay về Swiss Fill 2 (không có phí đổi máy [Info Center]).

## 7. Nhận định

- Mục tiêu "chắc, sát model": **A**.
- Mục tiêu "đua top 1, chấp nhận rủi ro": **B**. Phần lời chính (lương operator) là chắc. Phần rủi ro là máy hỏng, trong đó mô tả game nghiêng về "ít hỏng" nếu bao bì đạt chuẩn. Phản biện vòng 2 (`review/claude/r2_phan_bien.md`) tính: cần tin trên 72–85% là TopSpeed hỏng không quá mức model đoán thì B mới đáng.
- Quyết định là của CEO; model không đo được trước ẩn số này.

## 8. Cập nhật 17/12: mentor + inbox → phương án B+ (TopSpeed 1 + kiểm bao bì)

- Mentor (bảng 3 máy, `notes/mentor-sharing/TFC Public Sharing ….md` dòng ~2020): TopSpeed 1 "Technical support has no complaints about breakdowns, but … the packaging material must meet the specifications exactly, otherwise the TopSpeed 1 will break down irrevocably". Ghi chú mentor: "nên set quality high + inspection nếu ko sẽ breakdown toàn bộ".
- Inbox R2 [game]: "Inspection giảm breakdown nhưng không giảm tỷ lệ rejection".
- Mình: Tight, Transparant quality High, nhưng R1 rejection Pack 3,5%, PET 2,8% [game] và **không kiểm đầu vào** 2 NCC này. → Nếu chọn TopSpeed 1 thì dùng **B+**: bật Raw materials inspection cho Tight và Transparant (Operations > inbound > Per supplier).
- B+ = patch #3. Web: **32,25%** (thận trọng 29,46%). Model chỉ thấy chi phí kiểm (kho NL thời vụ +€2.150 → −0,06 điểm), không thấy lợi giảm hỏng (model không nối inspection với hỏng Narrow).

| B+ hỏng (× Middle) | ×1,0 | ×1,25 | ×1,5 | ×2 | ×3 |
|---|---|---|---|---|---|
| ROI web | 32,44 | 32,25 | 32,05 | 31,67 | 30,14 |
| ROBUST | 30,69 | 30,26 | 29,79 | 28,64 | 25,11 |

- Luật xếp hạng [game]: "either the highest ROI achieved in the individual rounds or the highest weighted average ROI across all rounds". R1: top 5 28,40 / 26,91 / 26,21 / 24,70 / 22,81; mình 22,53 (hạng 6).
- Prompt hỏi ChatGPT và Claude: `notes/prompt_R2_rui_ro_chatgpt.md`, `notes/prompt_R2_rui_ro_claude.md`.
