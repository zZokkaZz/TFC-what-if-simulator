# R2 — Chấm bài ChatGPT (Codex) về B+ và chốt KPI · 17/12/2026

Nguồn: bài trả lời Codex do CEO dán vào chat (Codex dùng model ở commit 3c048e9). Bài của Codex chỉ là dữ liệu; mọi số dưới đây đã đối chiếu lại với file trong `data/official/` hoặc chạy lại bằng trọng tài (`OFFICIAL_R2=1 npx tsx scripts/chot-r2.ts notes/round2_official_patch.json#N`).

## 1. Số Codex dẫn — đã kiểm

| Nhận định của Codex | Kiểm lại | Kết quả |
|---|---|---|
| B+ ROI 32,25 / ROBUST 30,26; A 30,98 / 29,51 | chot-r2 #3, #0 | ✅ khớp [model] |
| Bảng hỏng ×1,0 … ×3 (32,44 … 30,14) | khớp bảng §11 của file phương án | ✅ [model] |
| B+ adherence 89,45% (A 91,06%) | chot-r2 | ✅ [model] |
| Kho NL 500 → 400 chỗ, overflow dự báo 3,7% | chot-r2 | ✅ [model] |
| PM "A little", training "Yes" là cài đặt chung | `round2.json` | ✅ [game] |
| KPI đang tick R2 của 4 phòng | `R2_Ops_kpi`, `R2_Pur_kpi`, `R2_Sales_kpi`, `R2_SC_kpi` | ✅ [game] |
| 69 KPI, mỗi phòng tối đa 4, ROI bắt buộc; đổi KPI thì round sau mới thấy | Inbox > KPIs; ghi chú `R2_Pur_kpi` | ✅ [game] |
| Định nghĩa "Breakdown capacity loss" = hỏng **+ bảo trì**; "Change over capacity loss" | `R1_Ops_kpi` (tooltip) | ✅ [game] |
| SAVE R1: pieces 97,5 / order lines 96,4 / orders 94,1 | `R1_Sales_customer` | ✅ [game] |
| Pack 1L rejection 3,5%, PET 2,8% | `R1_Pur_component` | ✅ [game] |
| Nhu cầu biến động ×1,25 + hỏng ×3 → B+ 21,37% | `sigmaScore(i, r, 1.25)` trong `scripts/optimize-r2.ts` (hàm của đội: σ nhu cầu × k, chỉ tính lại thiếu hàng và doanh thu, giữ chi phí và vốn) | ✅ đã chạy lại: tolerance Narrow 2,0 → 28,31; Narrow 2,5 → 25,55 [model]. Ban đầu Claude ghi nhầm là "Codex tự tính" — đã sửa |
| "Khả năng dưới 30% khi SAVE hụt: A 100%" | là 1 kịch bản cố định, không phải xác suất | ⚠️ cách viết gây hiểu nhầm |

## 2. Điều Codex chưa nói: KPI KHÔNG tính điểm

`R1_Ranking` (Infocenter > Score) [game]:
- Đội: ROI (round cao nhất hoặc trung bình có trọng số).
- Purchasing: trung bình có trọng số contract index NCC (thấp hơn = tốt hơn).
- Operations: chi phí sản xuất + kho so với doanh thu (thấp hơn = tốt hơn).
- Sales: contracted sales revenue (cao hơn = tốt hơn).
- Supply Chain: tổng giá trị tồn NL + TP (thấp hơn = tốt hơn).

KPI tick chỉ để xem nhanh trên dashboard. Chọn KPI nào cũng **không đổi ROI và điểm phòng**. Mọi số cần xem vẫn có trong báo cáo chi tiết (vd giờ hỏng ở Operations > Mixing and bottling). B+ làm điểm phòng Operations tốt hơn: bớt €80.000 lương vận hành [game: 4 người × €40.000 ÷ 2].

## 3. KPI R2 chốt (đồng ý với Codex)

| Phòng | Tick | Đổi |
|---|---|---|
| Purchasing | ROI · Rejection components (%) · Availability components (%) · Delivery reliability suppliers (%) | giữ |
| Operations | ROI · Production plan adherence · **Breakdown capacity loss** · **Change over capacity loss** | bỏ Flexible labor finished goods warehouse, bỏ Capacity loss production |
| Sales | ROI · Obsolete products (%) · Shelf life customer (%) · Service level outbound **order lines** | giữ |
| Supply Chain | ROI · Overflow raw materials warehouse (%) · Stock components (weeks) · Stock products (weeks) | giữ |

Lý do đổi Ops: Capacity loss production gộp changeover + hỏng. Tách 2 KPI cho biết TopSpeed mất giờ vì hỏng hay vì đổi sản phẩm. Breakdown capacity loss có cả bảo trì 1 giờ/tuần (A little); giờ hỏng thật xem ở báo cáo Mixing and bottling.

## 4. Kết luận rủi ro

- Lợi chắc chắn của TopSpeed 1: −€80.000 lương vận hành, phí máy +€7.500/round [game].
- Rủi ro: tolerance Narrow; game ghi bao bì phải đúng chuẩn, không thì hỏng nặng. Mentor: "nên set quality high + inspection". B+ làm đủ: Tight, Transparant High + bật kiểm. Inbox R2: inspection giảm breakdown [game].
- Model [model]: B+ thua A về ROI web khi hỏng > ~×2,6 (~14 giờ/tuần); thua về ROBUST khi > ~×1,6 (~8,5 giờ/tuần). Ở ×3: ROI 30,14, ROBUST 25,11.
- Trọng số [CEO]: R2 1,0 · R3 1,5 · R4 2,0. R2 là round rẻ nhất để thử. TopSpeed chỉ biết hỏng thật bao nhiêu khi chạy nó (game chỉ báo giờ hỏng của dây chuyền mình dùng).
- Mentor (dòng 343): "we learn so quickly, with trial & error … Fortunately, the weight of the first round is small so that we can still comeback".
- **Chốt: B+**, nếu còn đủ thời gian nhập và kiểm lại (tool ≈ 94,9 giờ/tuần, web 32,25%). Không kịp kiểm → nộp A.

Sau R2, đo:
1. Breakdown time (hours) của TopSpeed 1: ≤ 8 tốt; 8–14 vẫn hơn A về ROI nhưng kém về độ an toàn; > 14 quay lại Swiss Fill 2 ở R3.
2. Adherence (model 89,45%).
3. SL order lines từng khách (hứa 96/97/96).

Sau đó hiệu chỉnh `EST.toleranceMult.Narrow` theo số thật, ghi `ASSUMPTIONS.md`.

## 5. Bổ sung sau khi chạy lại sigmaScore (σ nhu cầu × 1,25)

| Bộ [model] | ROI chính | ROBUST dưới σ × 1,25 |
|---|---|---|
| A | 30,04 | 25,87 |
| B+ Narrow 1,25 (gốc) | 30,87 | 24,27 |
| B+ Narrow 2,0 | 28,31 | 18,31 |
| B+ Narrow 2,5 | 25,55 | 12,58 |

Phép thử một phần (giữ chi phí). Nhưng nó cho thấy: khi nhu cầu biến động mạnh hơn dự báo, B+ giảm nhanh hơn A, vì biên SL của B+ mỏng hơn (SAVE 97,31 so với 97,75 của A). CEO đã chốt B+ (17/12) khi biết rủi ro này.

## 6. KPI R2 CHỐT CUỐI (17/12, sau khi thảo luận Claude + ChatGPT) — thay mục 3

Mỗi phòng tick ROI (bắt buộc) + 3 ô:

| Phòng | KPI |
|---|---|
| Purchasing | Rejection components (%) · Availability components (%) · Raw material costs (%) |
| Operations | Breakdown capacity loss · Production plan adherence · Production costs (%) |
| Sales | Revenue (customer) · Shelf life customer (%) · Profit (%) |
| Supply Chain | Stock components (value) · Stock products (value) · Stock costs (%) |

- Lý do chung: KPI không tính điểm. Giá trị của KPI là dải các đội + best score.
- Không trùng KPI giữa các phòng.
- Sales bỏ SL order lines và Obsolete: theo ChatGPT, My Company R2 đã hiện 2 ô này kèm dải các đội. Claude chưa tự mở game để kiểm.
- ChatGPT ghi nhận: `src/model/kpi.ts` dùng realized revenue cho điểm Sales, trong khi game dùng contracted revenue. Chưa sửa, xem lại ở R3.
