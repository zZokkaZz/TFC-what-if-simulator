# Bảng điền game Round 2: K2 và M1 (so với R1)

> Tạo bằng `npx tsx scripts/plan-table.ts K2=notes/round2_K2_patch.json M1=notes/round2_M1_patch.json`, model ngày 28/11 (sau các sửa ở biên bản mục 9.1).
> **In đậm** = khác R1. Số "CI phải thấy khi Calculate" lấy từ bảng CI game R2 (cộng dồn). Bấm Calculate mà CI lệch > 0,001 thì DỪNG, chưa Deal.
> Model mới tính K2 ra 8,6% (biên bản mục 8 ghi 8,81% theo model cũ). AIL đúng là 1,0230 (niêm yết); 1,0200 ghi ở mục 8.1 là số cũ.
> 30/11 (bản trước, đã thay): "M1 window hẹp + PET lot 0,3" (biên bản mục 10). So với M1 cũ: window Pack 4 hours, PET 1 day, Orange 4 hours, Vitamin C 4 hours (Mango giữ 1 week); PET lot 0,25 → 0,3. Bản M1 cũ (10,71%) vẫn ghi ở biên bản mục 9.2.
> **30/11 (tối): cột M1 = bản CHỐT CUỐI "M1-MQ"** (biên bản mục 11). Game R2 chỉ cho máy trộn **Fruitmix MQ**. Purchasing giữ đúng 5 hợp đồng đã Deal; so với bản trước chỉ đổi máy trộn và 4 ô Supply Chain (Pack SS 2,5; Mango SS 2,5; Vitamin C SS 1; C-power 1L interval 13 / SS 2).

| Phòng | Ô | R1 | K2 | M1 |
|---|---|---|---|---|
| Sales | Food & Groceries: Service level hứa (%) / type | 95 / Order lines | 95 / Order lines | **96 / Order lines** |
| Sales | Food & Groceries: Shelf life (%) | 75 | **77** | 75 |
| Sales | Food & Groceries: Order deadline | 20.00 | 20.00 | 20.00 |
| Sales | Food & Groceries: Trade unit | Pallet layer | **Pallet** | **Pallet** |
| Sales | Food & Groceries: Payment term (tuần) | 4 | **3** | **2** |
| Sales | Food & Groceries: Promotion / horizon | Middle / Short | Middle / Short | Middle / Short |
| Sales | Food & Groceries: → CI phải thấy khi Calculate | 1,0085 | **1,0185** | **1,0199** |
| Sales | LAND Market: Service level hứa (%) / type | 95 / Order lines | 95 / Order lines | **96 / Order lines** |
| Sales | LAND Market: Shelf life (%) | 75 | **77** | 75 |
| Sales | LAND Market: Order deadline | 17.00 | **20.00** | **20.00** |
| Sales | LAND Market: Trade unit | Pallet layer | **Pallet** | **Pallet** |
| Sales | LAND Market: Payment term (tuần) | 4 | **3** | **2** |
| Sales | LAND Market: Promotion / horizon | Middle / Short | Middle / Short | Middle / Short |
| Sales | LAND Market: → CI phải thấy khi Calculate | 0,9615 | **0,9720** | **0,9668** |
| Sales | Dominick's: Service level hứa (%) / type | 95 / Order lines | **97 / Order lines** | **97 / Order lines** |
| Sales | Dominick's: Shelf life (%) | 75 | **77** | 75 |
| Sales | Dominick's: Order deadline | 12.00 | **20.00** | **20.00** |
| Sales | Dominick's: Trade unit | Pallet | **Pallet layer** | **Pallet layer** |
| Sales | Dominick's: Payment term (tuần) | 4 | **3** | **2** |
| Sales | Dominick's: Promotion / horizon | Middle / Short | Middle / Short | Middle / Short |
| Sales | Dominick's: → CI phải thấy khi Calculate | 1,0166 | **1,0525** | **1,0448** |
| Sales | Shortage rule / thứ tự | Customer priority: Food & Groceries > LAND Market > Dominick's | Customer priority: Food & Groceries > LAND Market > Dominick's | Customer priority: Food & Groceries > LAND Market > Dominick's |
| Purchasing | Pack: NCC | Mono Packaging Materials | **Swenska Cartons** | Mono Packaging Materials |
| Purchasing | Pack: Trade unit / transport | Pallet / Truck | **FTL / Truck** | **FTL / Truck** |
| Purchasing | Pack: Quality / delivery window | High / 4 hours | **High / 1 week** | High / 4 hours |
| Purchasing | Pack: Payment term / agreed reliability | 4 / 95% | **8 / 90%** | **8 / 90%** |
| Purchasing | Pack: → CI phải thấy khi Calculate | 0,9940 | **0,9918** | **0,9828** |
| Purchasing | PET: NCC | Philyp Jones Plastics | Philyp Jones Plastics | Philyp Jones Plastics |
| Purchasing | PET: Trade unit / transport | FTL / Truck | FTL / Truck | FTL / Truck |
| Purchasing | PET: Quality / delivery window | Middle / 1 day | Middle / 1 day | Middle / 1 day |
| Purchasing | PET: Payment term / agreed reliability | 4 / 98% | **8 / 98%** | **8 / 93%** |
| Purchasing | PET: → CI phải thấy khi Calculate | 1,0200 | **1,0268** | **1,0118** |
| Purchasing | Orange: NCC | Miami Oranges | Miami Oranges | **Medina Portogal** |
| Purchasing | Orange: Trade unit / transport | Tank / Boat | Tank / Boat | **Tank / Truck** |
| Purchasing | Orange: Quality / delivery window | High / 1 day | High / 1 day | **Middle / 4 hours** |
| Purchasing | Orange: Payment term / agreed reliability | 4 / 98% | **8 / 98%** | **8 / 91%** |
| Purchasing | Orange: → CI phải thấy khi Calculate | 1,0040 | **1,0091** | **1,0201** |
| Purchasing | Mango: NCC | NO8DO Mango | **Tampa Fruits** | **Tampa Fruits** |
| Purchasing | Mango: Trade unit / transport | IBC / Truck | **IBC / Boat** | **IBC / Boat** |
| Purchasing | Mango: Quality / delivery window | High / 1 day | **Middle / 1 week** | **Middle / 1 week** |
| Purchasing | Mango: Payment term / agreed reliability | 4 / 96% | **8 / 93%** | **8 / 91%** |
| Purchasing | Mango: → CI phải thấy khi Calculate | 1,0580 | **0,9651** | **0,9621** |
| Purchasing | Vitamin C: NCC | SYI | **AIL Vitamins** | SYI |
| Purchasing | Vitamin C: Trade unit / transport | IBC / Truck | **Drum / Truck** | IBC / Truck |
| Purchasing | Vitamin C: Quality / delivery window | High / 4 hours | **Middle / 1 day** | High / 4 hours |
| Purchasing | Vitamin C: Payment term / agreed reliability | 6 / 98% | **4 / 96%** | **8 / 93%** |
| Purchasing | Vitamin C: → CI phải thấy khi Calculate | 1,0518 | **1,0230** | **1,0408** |
| Supply Chain | NL Pack: safety stock / lot size (tuần) | 3 / 4 | **2 / 2** | **2,5 / 3** |
| Supply Chain | NL PET: safety stock / lot size (tuần) | 2 / 2 | **2 / 0,5** | **1,5 / 0,3** |
| Supply Chain | NL Orange: safety stock / lot size (tuần) | 2 / 2 | **2,5 / 0,5** | **2 / 0,5** |
| Supply Chain | NL Mango: safety stock / lot size (tuần) | 2 / 4 | **2,5 / 4** | **2,5 / 3** |
| Supply Chain | NL Vitamin C: safety stock / lot size (tuần) | 4 / 4 | 4 / 4 | **1 / 4** |
| Supply Chain | Frozen period (tuần) | 3 | 3 | 3 |
| Supply Chain | TP Orange 1L: interval (ngày) / safety stock (tuần) | 10 / 3 | **7 / 2,5** | **7 / 2,5** |
| Supply Chain | TP C-power 1L: interval (ngày) / safety stock (tuần) | 10 / 3 | **13 / 2** | **13 / 2** |
| Supply Chain | TP Mango 1L: interval (ngày) / safety stock (tuần) | 10 / 2,5 | **7 / 2** | **10 / 2** |
| Supply Chain | TP Orange PET: interval (ngày) / safety stock (tuần) | 10 / 2,5 | 10 / 2,5 | **7 / 2** |
| Supply Chain | TP C-power PET: interval (ngày) / safety stock (tuần) | 10 / 3 | **10 / 2,5** | **15 / 2,5** |
| Supply Chain | TP Mango PET: interval (ngày) / safety stock (tuần) | 10 / 2,5 | 10 / 2,5 | 10 / 2,5 |
| Operations | RM inspection | tắt cả 5 | tắt cả 5 | tắt cả 5 |
| Operations | Kho NL: pallet locations / FTE / intake (ngày) | 800 / 3 / 5 | **650 / 2 / 5** | **500 / 2 / 1** |
| Operations | Máy trộn | Fruitmix MQ | Fruitmix MQ | Fruitmix MQ |
| Operations | Preventive maintenance / training | A little / Yes | A little / Yes | A little / Yes |
| Operations | Dây chuyền / số ca | Swiss Fill 2 / 2 | Swiss Fill 2 / 2 | Swiss Fill 2 / 2 |
| Operations | SMED / Increase speed | Yes / No | **Yes / Yes** | **Yes / Yes** |
| Operations | Kho TP: pallet locations / FTE | 1350 / 3 | **1100 / 3** | **1100 / 3** |

| Kết quả model | R1 | K2 | M1 |
|---|---|---|---|
| ROI | 5,2% | 8,6% | 10,5% |
| SL order lines F&G / LAND / Dom (%) | 96 / 96,3 / 97,3 | 95,8 / 96,1 / 97,8 | 96,3 / 96,5 / 97,9 |
| Phạt (−) / thưởng (+) 3 khách (€) | 8.761 / 4.272 / 4.713 | 8.848 / 4.318 / 4.880 | 8.860 / 4.295 / 4.844 |
| Plan adherence / obsolete (%) | 90,2 / 7,4 | 91 / 7 | 91,9 / 5,3 |
| Doanh thu / OP / Investment (€) | 2.646.709 / 206.348 / 3.974.904 | 2.691.446 / 321.438 / 3.721.573 | 2.684.490 / 376.192 / 3.569.743 |

## Thứ tự nhập (từng phòng tự nhập phần mình, 1 người đọc bảng để đối chiếu)

1. **Purchasing**
   - Đổi NCC trong supplier market trước. K2: Swenska, Tampa, AIL. M1: Medina, Tampa.
   - Với từng NCC: nhập trade unit, transport, quality, window, payment, reliability → bấm Calculate → so CI → Deal.
   - M1: Pack, PET, Orange, Vitamin C để window **hẹp** (4 hours / 1 day / 4 hours / 4 hours) — đừng chép nhầm window "1 week / 2 days" của bản M1 cũ.
2. **Sales**
   - Với từng khách: nhập SL hứa, shelf life, deadline, trade unit, payment → bấm Calculate → so CI → Deal.
   - Shortage rule giữ nguyên.
3. **Supply Chain:** nhập safety stock / lot size NL, interval / safety stock TP. Frozen period giữ 3.
   - M1: PET lot **0,3** (không phải 0,25). Ô lot size phải hiện đúng 0,3 sau khi nhập; nếu game tự đổi số thì báo lại.
   - Lot size bị trade unit làm vượt (luật game): PET FTL 1 xe ≈ 0,15 tuần nên lot 0,3 vẫn là vài xe/lần; Pack FTL 1 xe ≈ 4 tuần nên lot 3 thực tế là ~4 tuần. Model đã tính việc này.
4. **Operations:** nhập kho NL (chỗ, FTE, intake), Increase speed, kho TP. Máy trộn giữ **Fruitmix MQ** (R2 không đổi được).
5. **Cả nhóm:**
   - Nhập đúng bộ đã chọn vào web simulator (bản chung), xem ROI có khớp bảng kết quả ở trên không.
   - Web: M1 ra **10,54%** khi đã nhập ở tab Purchasing reliability thực tế PET 91,4% / SYI 93,2% và rejection thực tế PET 3,8% / SYI 0%; để trống các ô này thì **10,37%**.
   - Chụp snapshot "R2 – K2" hoặc "R2 – M1".
