# The Fresh Connection, Team 102: mổ xẻ Round 2 và model, từ A đến Z

Tài liệu này để Gemini đọc và **cùng phân tích**. Nó tự đủ: không cần file nào khác. Viết ngày 22/12/2026, sau khi có kết quả Round 2 và sau khi sửa model lần ba.

## 0. Việc cần Gemini làm

Bạn là người phản biện độc lập. Hãy đọc hết, rồi trả lời theo mục 9 và mục 10. Yêu cầu chính:

1. Giải thích **vì sao từng quyết định Round 2 của từng phòng dẫn tới kết quả như vậy**, và chỗ nào sai.
2. Chỉ ra **model của đội sai ở đâu**, sửa thế nào, bằng chứng gì.
3. **Đừng đồng ý cho xong.** Phần phân tích ở mục 6 và 7 là ý kiến của Claude. Chỗ nào suy luận yếu, nhầm tương quan với nhân quả, hoặc tính sai thì nói thẳng.

Luật bắt buộc khi trả lời:

- **Không bịa số.** Chỉ dùng số trong file này, hoặc phép tính ghi rõ công thức. Không có thì viết "thiếu dữ liệu".
- Mỗi con số ghi nguồn: **[game]** số kết quả game, **[model]** số model của đội, **[suy luận]** phép tính trên số game, **[luật]** luật game.
- Không trình bày số model như sự thật. Game chỉ chạy một lần mỗi round, không có đối chứng.
- Đây là bài thi thật. Chưa có dữ liệu Round 3, nên **không đưa bộ quyết định R3 hoàn chỉnh**; chỉ nêu bài học, phép thử và thứ cần đo.
- Trả lời bằng tiếng Việt, giữ nguyên thuật ngữ game tiếng Anh. Số kiểu Việt Nam: dấu chấm ngăn nghìn, dấu phẩy thập phân.

## 1. Trò chơi

The Fresh Connection là game chuỗi cung ứng: một công ty nước ép, bốn phòng (Purchasing, Operations, Sales, Supply Chain), xếp hạng bằng ROI. Một round là 6 tháng = 26 tuần = 130 ngày làm việc. Chi phí ghi theo năm thì chia 2 cho một round. Tồn kho đầu mỗi round do game đặt lại, không mang từ round trước.

- ROI = Operating profit ÷ Investment.
- Operating profit = Realized revenue − mua nguyên liệu − sản xuất − indirect cost (overhead, kho, nhân công kho, hành chính, phân phối, dự án, lãi).
- Investment = Fixed + Machines + Stock + Payment terms (phải thu − phải trả, có thể âm).
- Đội xếp hạng bằng ROI round cao nhất hoặc ROI trung bình có trọng số. Trọng số: R2 1,0 · R3 1,5 · R4 2,0.

Diễn biến ROI vòng chính thức [game]: R0 −24,14% → R1 22,53% → R2 29,38%. "Thử nghiệm R1, R2" ở phần model là vòng chơi thử trước đó, công ty và số liệu khác, chỉ dùng để kiểm model.

### Luật và định mức [luật]

- Kho: €200 mỗi chỗ pallet một năm. Tràn: €3 mỗi pallet mỗi ngày. Nhân viên cố định €40.000 một năm, 40 giờ một tuần. Thời vụ €42 một giờ.
- Kho nguyên liệu: nhận hàng 1 giờ mỗi dòng đơn + 6 phút mỗi pallet; kiểm hàng thêm 2 giờ mỗi dòng đơn; việc cố định 4 giờ mỗi ngày.
- Kho thành phẩm: nhập 6 phút mỗi pallet; soạn 10 phút mỗi dòng đơn + 6 phút mỗi pallet hoặc layer + 3 phút mỗi thùng; cố định 4 giờ mỗi ngày. Phân phối €31 mỗi pallet.
- Ca: 1/2/3/4/5 ca = 40/80/120/144/168 giờ một tuần. Quá 168 giờ thì thuê ngoài, đắt gấp đôi.
- SMED €20.000 một năm, giảm 30% giờ đổi hàng. Increase speed €30.000 một năm, +10% lít/giờ. Bảo trì "A little" 1 giờ một tuần, giảm 30% số lần hỏng; "A lot" 3 giờ, giảm 50%. Training €400 mỗi người, giảm 40% thời gian sửa.
- **Mức giao và giá:** mỗi khách có bảng contract index theo mức service level hứa. Giao **thiếu** so với hứa: giá tụt **gấp đôi** chênh lệch trên bảng, trần 0,30 điểm CI. Giao **dư**: được cộng **một nửa**. Đã kiểm lại khớp ở cả 3 khách, cả 2 round chính thức.
- Khuyến mãi: Heavy bán thêm khoảng 4–5,5%, khách "value for money" (Convi, SAVE) nhân đôi. Không tự đổi forecast.
- Hạn dùng sản phẩm 20 tuần. Hứa shelf life 72% thì hàng xuất kho được già tối đa 20 × 28% = 5,6 tuần; quá là hủy.
- Safety stock và lot size nhập theo tuần nhu cầu; production interval nhập theo ngày làm việc.

### Sản phẩm, khách, máy [game]

| SKU | Nhu cầu gốc/tuần | Lít/chai | Chai/pallet | Giá gốc | Công thức mỗi chai |
|---|---|---|---|---|---|
| Orange 1L (Fressie Orange 1 liter) | 125.891 | 1 | 600 | €0,5 | Pack 1, Orange 0,2 |
| C-power 1L (Fressie Orange/Mango+C 1L) | 41.877 | 1 | 600 | €0,6 | Pack 1, Orange 0,14, Mango 0,05, Vitamin C 0,01 |
| Mango 1L (Fressie Orange/Mango 1 liter) | 11.009 | 1 | 600 | €0,52 | Pack 1, Orange 0,15, Mango 0,05 |
| Orange PET (Fressie Orange PET) | 166.053 | 0,3 | 2.880 | €0,24 | PET 1, Orange 0,06 |
| C-power PET (Fressie Orange/C-power PET) | 18.042 | 0,3 | 2.880 | €0,35 | PET 1, Orange 0,05, Vitamin C 0,01 |
| Mango PET (Fressie Orange/Mango PET) | 51.313 | 0,3 | 2.880 | €0,28 | PET 1, Orange 0,04, Mango 0,02 |

| Dây chuyền | L/giờ | Người/ca | Phí năm | Vốn | Đổi vị (giờ) | Đổi cỡ (giờ) | Tolerance | Start-up loss |
|---|---|---|---|---|---|---|---|---|
| Swiss Fill 1 | 2.500 | 5 | €100.000 | €500.000 | 2 | 3 | Middle | 10% |
| TopSpeed 1 | 3.000 | 4 | €115.000 | €575.000 | 3 | 4 | Narrow | 15% |
| MultiFlex 1 | 1.200 | 4 | €50.000 | €100.000 | 1 | 2 | Wide | 4% |
| Swiss Fill 2 | 2.800 | 5 | €100.000 | €500.000 | 2 | 3 | Middle | 10% |

Khách: Super (chốt đơn 17.00, không "value for money", mua 6 SKU), Convi (12.00, "value for money", 3 SKU PET), SAVE (20.00, "value for money", 6 SKU, hơn nửa doanh thu).

## 2. Model hoạt động như thế nào

Model là hàm thuần `simulate(quyết định, dữ liệu) → kết quả`, viết bằng TypeScript, chạy trong trình duyệt. Có hai nguyên tắc nền:

- **Neo Round 0.** Mỗi số hiển thị = số R0 của game × (model kịch bản ÷ model R0). Không đổi quyết định nào thì ra đúng R0.
- **Mỗi hệ số phải có bằng chứng** từ ít nhất hai round hoặc hai nguồn; một điểm dữ liệu thì chỉ ghi "ước lượng". Sửa hệ số thì phải chạy lại mọi round cũ.

### Chuỗi tính

1. **Nhu cầu**: lượng gốc từng khách × sản phẩm, cộng phần bán thêm do khuyến mãi. Forecast lệch thì tồn và đặt hàng lệch theo.
2. **Nguyên liệu**: safety stock, lot size, trade unit, độ đúng hẹn NCC → tồn, số chuyến, xác suất thiếu.
3. **Dây chuyền**: production interval → số lô → giờ đổi hàng; cộng giờ chạy, hỏng, bảo trì so với giờ ca → tỷ lệ đạt kế hoạch.
4. **Giao hàng**: safety stock TP + đạt kế hoạch + thiếu nguyên liệu → mức giao từng sản phẩm → trung bình theo dòng đơn ra mức giao từng khách.
5. **Doanh thu**: giá theo contract index. Giao thiếu so với hứa thì giá tụt gấp đôi, giao dư được cộng một nửa.
6. **Kho và hàng hủy**: diễn lại 130 ngày để ra ngày đỉnh, tràn, thời vụ; tuổi hàng so với shelf life hứa → hủy.
7. **Tài chính**: cộng từng dòng lãi lỗ và vốn → ROI.

> Model neo vào số Round 0: không đổi gì thì ra đúng Round 0. Nó tính phần **chênh** do quyết định, nên càng xa Round 0 càng dễ lệch.

### Công thức chính

Ký hiệu: d = nhu cầu tuần, σ = độ lệch chuẩn nhu cầu tuần, SS = safety stock (đơn vị), G(z) = hàm mất mát chuẩn.

1. **Nhu cầu** = nhu cầu R0 × (1 + bán thêm mới) ÷ (1 + bán thêm R0), cộng trên các khách mua SKU đó. σ co theo d, tức **giữ hệ số biến động CV của R0 kể cả khi Heavy** (điểm yếu đã biết).
2. **Reliability thật** khi hạ cam kết: giảm 2 điểm cho mỗi 1 điểm hạ (khi chưa có số thật). Có số game thì nhập số game.
3. **Thiếu nguyên liệu**: σ_giao = √[((1 − reliability) × min(lead time, chu kỳ giao) × 2,5)² + (cửa giao ÷ √3)²]; σ_bv = √(L·σ² + d²·σ_giao²); tỷ lệ thiếu = số chuyến × σ_bv × G(SS ÷ σ_bv) ÷ (26·d).
4. **Tồn nguyên liệu trung bình** = SS + ½ cỡ đơn, neo R0, nhân thêm [1 − 0,4 × (1 − reliability)] (mới 22/12).
5. **Đạt kế hoạch do năng lực** = 1 − k × (hỏng + 0,75 × đổi hàng + bảo trì + 1,25 × tăng ca và thuê ngoài) ÷ (giờ ca + tăng ca). k hiệu chỉnh ở R0. Trọng số 0,75 là mới (trước là 1).
6. **Đạt kế hoạch của SKU** = năng lực × tỷ lệ đủ nguyên liệu của SKU đó.
7. **Thiếu thành phẩm**: σ_bv = σ × √(production interval ÷ 5 + frozen period) × 1,1; tỷ lệ thiếu = số chu kỳ × σ_bv × G(SS ÷ σ_bv) ÷ (26·d). SS chỉ tính phần không làm hàng quá tuổi.
8. **SL khách** = trung bình **theo dòng đơn** của SL các SKU khách mua (mỗi SKU nặng gần như nhau), trừ 0,0015 cho mỗi giờ deadline sau 12.00.
9. **Doanh thu khách** = lượng × giá gốc × attained CI. attained CI = CI hứa − 2 × (thiếu trên bảng) hoặc + ½ × (dư trên bảng).
10. **Tồn thành phẩm theo ngày** = mức trung bình mới + (dao động ngày của R0) × (cỡ lô mới ÷ cỡ lô R0)^0,5 (trước là mũ 1). Tràn = Σ max(0, tồn − chỗ) × €3. Thời vụ = Σ max(0, giờ cần − FTE × 8) × €42 × 1,3.
11. **Hàng hủy**: tuổi lúc xuất ~ đều trên [SS, SS + chu kỳ] cộng nhiễu σ_tuổi; hủy phần vượt tuổi cho phép. σ_tuổi ∝ (chu kỳ ÷ chu kỳ R0)^0,5 (trước là 0,35).
12. **Other** = €67.750 + 3% × doanh thu hợp đồng. **Điện** = €0,030 × lít. **Kiểm hàng** = 2 giờ × €42 × số lần giao.

### Toàn bộ hệ số đang dùng [model]

| Hệ số | Giá trị | Ý nghĩa | Trạng thái |
|---|---|---|---|
| `outOfRangeFactor` | 2 | Mốc "ngoài vùng dữ liệu R0" (mức thiếu SL ÷ mức thiếu R0) | chưa xác minh |
| `penaltyShortfallExponent` | 1,25 | Số mũ penalty theo mức thiếu SL (1 = tuyến tính) | đã xác minh |
| `capacitySlopeB` | 1,1 | V1 phương án B — mũ của phần capacity: mức thiếu SL (không do NL) × ((1 − adherence capacity mới) ÷ (1 − R0))^mũ | chưa xác minh |
| `capacitySlopeC` | 0,55 | V1 phương án C — mũ phần capacity (thận trọng) | chưa xác minh |
| `otherContractedShare` | 0,03 | Other (overhead) tăng theo Contracted sales revenue | đã xác minh |
| `otherContractedRule` | 1 | Công tắc: Other = R0 + COEFFS.otherContractedShare × Δ Contracted sales (1 = bật) hay giữ số R0 như người dùng chốt 25/11 (0 = mặc định) | đã xác minh |
| `rmInspectionCostLine` | 1 | Công tắc: dòng P&L riêng "Raw materials inspection" = 2 giờ × €42 × dòng nhận hàng của NL bật RM inspection (1 = bật, 0 = không có dòng — như trước 18/12) | đã xác minh |
| `deadlineOfficialRule` | 0 | Công tắc: vòng CHÍNH THỨC dùng COEFFS.deadlineShortagePerHourOfficial (1 = bật) hay COEFFS.deadlineShortagePerHour như trial (0 = mặc định) | đã xác minh |
| `customerSlLineWeights` | 1 | Công tắc: gộp SL SKU → SL khách theo SỐ DÒNG ĐƠN của từng cặp khách × SKU, cộng thẳng (1 = bật) hay theo SỐ ĐƠN VỊ bán + mũ 1,7 (0 = như trước 19/12) | đã xác minh |
| `energyPerRunHourShare` | 0,0045 | Energy theo giờ chạy dây chuyền (tỷ lệ của Energy R0 / giờ run/tuần) | đã xác minh |
| `energyLitersRule` | 1 | Công tắc: Energy theo luật game €0,030 × lít đóng chai (1 = bật) hay theo giờ run COEFFS.energyPerRunHourShare (0 = tắt, mặc định) | đã xác minh |
| `scrapObsoleteElasticity` | 0,7 | C2 — Costs of scrap theo giá trị obsolete (mũ co giãn) | đã xác minh |
| `obsoleteAgeSpreadScale` | 4 | C2 — độ phân tán tuổi tồn kịch bản so với σ hiệu chỉnh R0 | đã xác minh |
| `fgProtectionSigmaScale` | 1,1 | SL thành phẩm — hệ số σ bảo vệ của safety stock TP (σ tuần × √(interval + frozen) × hệ số) | chưa xác minh |
| `forecastBiasWindow` | 1 | Forecast lệch nhu cầu (R2) — phần thiếu / thừa tích lũy trong (interval + frozen) × hệ số tuần trước khi kế hoạch kịp bù | chưa xác minh |
| `obsoleteSpreadIntervalExp` | 0,5 | C2 — độ phân tán tuổi tồn theo production interval: σ × (chu kỳ mới ÷ chu kỳ R0)^mũ | chưa xác minh |
| `salesBonusRate` | 0,00675 | Sales — thưởng khi service level đạt/vượt mức hứa (tỷ lệ trên contracted sales) | đã xác minh |
| `salesPenaltyCiMultiplier` | 2 | Sales — thiếu SL hứa: attained CI tụt = hệ số × (CI hứa − CI bảng tại SL đạt) | đã xác minh |
| `salesPenaltyMaxCiDrop` | 0,3 | Sales — trần phạt: attained CI tụt tối đa (điểm CI) dưới CI hứa | đã xác minh |
| `salesBonusCiShare` | 0,5 | Sales — vượt SL hứa: attained CI tăng = tỷ lệ × (CI bảng tại SL đạt − CI hứa) | đã xác minh |
| `rmLotDispersionExp` | 0,5 | Kho NL — dao động tồn & giờ nhận hàng theo ngày co giãn theo (cỡ đơn mới ÷ cỡ đơn R0)^mũ | đã xác minh |
| `fgBatchDispersionExp` | 0,5 | Kho TP — dao động tồn theo ngày co giãn theo (cỡ mẻ mới ÷ cỡ mẻ R0)^mũ | đã xác minh |
| `rmStockLateShortfall` | 0,4 | Kho NL — tồn TB hụt đi vì NCC giao trễ: × (1 − k × (1 − reliability thực)) | đã xác minh |
| `deliveryWindowSpread` | 1 | Delivery window → độ lệch ngày giao (× σ của phân phối đều ±window) | chưa xác minh |
| `reliabilityDelaySpread` | 2,5 | Reliability NCC → độ lệch ngày giao: σ = hệ số × (1 − reliability) × min(lead time, chu kỳ giao) | đã xác minh |
| `materialSlScale` | 0,65 | Thiếu NL → SL thành phẩm: hệ số nhân lên độ dốc hồi quy R0 (SL pieces theo plan adherence phần NL) | đã xác minh |
| `customerShortageExp` | 1,7 | Mức thiếu SL của khách theo mức thiếu SL SKU (gia quyền nhu cầu khách): mũ của tỷ số so với R0 | đã xác minh |
| `deadlineShortagePerHour` | 0,0015 | Order deadline muộn → khách thiếu thêm (điểm SL tuyệt đối) mỗi giờ sau 12.00, không co theo mức thiếu SKU | chưa xác minh |
| `deadlineShortagePerHourOfficial` | 0,0028 | Như deadlineShortagePerHour (khách thiếu thêm mỗi giờ deadline sau 12.00, cộng thẳng, không co), riêng dữ liệu vòng CHÍNH THỨC | chưa xác minh |
| `promoMidpointRuleOfficial` | 1 | Công tắc (vòng CHÍNH THỨC, BẬT từ 19/12): đổi promotional pressure → % bán thêm = điểm giữa mức mới × 2 (VfM) × 2 (slowmover) theo luật sheet (1 = bật) hay neo % R0 × tỷ số điểm giữa (0) | đã xác minh |
| `shortagePriorityShare` | 0 | Shortage rule = Customer priority: phần thiếu hàng dồn sang khách xếp sau (0 = như Proportional, 1 = dồn hết) | đã xác minh |
| `dualSourcingCoverage` | 1 | Dual sourcing: phần thiếu hàng NL mà NCC phụ bù được (× reliability NCC phụ), so với mức tính lại với lead time ngắn hơn | chưa xác minh |
| `reliabilityCutFactor` | 2 | Hạ agreed delivery reliability 1 điểm → reliability THỰC TẾ của NCC giảm bao nhiêu điểm | đã xác minh |
| `reliabilityRaiseFactor` | 1 | Nâng agreed delivery reliability 1 điểm → reliability THỰC TẾ của NCC tăng bao nhiêu điểm | chưa xác minh |
| `overtimeDisruptionWeight` | 1,25 | Giờ overtime (lao động linh hoạt) và giờ thuê ngoài tính vào "gián đoạn" của plan adherence, so với giờ hỏng đột xuất | chưa xác minh |
| `fgDailyAmplitudeWeight` | 1 | Dao động giờ công kho TP theo ngày co lại theo cỡ mẻ / overflow (1 = co theo tỷ lệ giờ TB từng phần; 0 = giữ dao động R0) | chưa xác minh |
| `changeoverDisruptionWeight` | 0,75 | Giờ changeover tính vào "gián đoạn" của plan adherence, so với giờ hỏng đột xuất | đã xác minh |
| `maintenanceDisruptionWeight` | 1 | Giờ bảo trì có kế hoạch (PM) tính vào "gián đoạn" của plan adherence, so với giờ hỏng đột xuất | đã xác minh |

Giá trị đang chạy là cột 2; chữ "mặc định" trong cột ý nghĩa là ghi chú cũ. Bỏ qua các hệ số CI khách bằng 0, vì CI đọc thẳng từ bảng Negotiate của game.

## 3. Quyết định đã nộp, R0 → R1 → R2 [game]

**Operations**

| Ô | R0 | R1 | R2 |
|---|---|---|---|
| Kho NL: số chỗ | 1700 | 500 | 400 |
| Kho NL: FTE | 3 | 2 | 2 |
| Kho NL: intake (ngày) | 5 | 3 | 3 |
| Máy trộn | Fruitmix MQ | Fruitmix MQ | Fruitmix MQ |
| Dây chuyền | Swiss Fill 1 | Swiss Fill 1 | TopSpeed 1 |
| Số ca | 3 | 4 | 4 |
| SMED | No | Yes | Yes |
| Increase speed | No | Yes | Yes |
| Preventive maintenance | None | A little | A little |
| Training sửa hỏng | No | Yes | Yes |
| Kho TP: số chỗ | 1200 | 1465 | 1425 |
| Kho TP: FTE | 5 | 3 | 3 |
| Kiểm hàng Tight | — | No | Yes |
| Kiểm hàng Transparant | — | No | Yes |
| Kiểm hàng Squeeze | — | No | No |
| Kiểm hàng Bio Mango | — | Yes | Yes |
| Kiểm hàng C Plus Plus | — | Yes | Yes |

R0 mua một phần từ NCC khác nên không so ô kiểm hàng. Cả 6 SKU chạy trên một máy trộn và một dây chuyền ở cả ba round.

**Supply Chain, nguyên liệu** (safety stock / lot size, tuần)

| Nguyên liệu | R0 | R1 | R2 |
|---|---|---|---|
| Pack | 3,0 / 4,0 | 2,1 / 1,2 | 3,1 / 1,2 |
| PET | 3,0 / 4,0 | 1,4 / 0,3 | 1,4 / 0,1 |
| Orange | 3,0 / 4,0 | 4,0 / 0,5 | 4,8 / 0,5 |
| Mango | 3,0 / 4,0 | 4,6 / 2,6 | 4,0 / 2,6 |
| Vitamin C | 3,0 / 4,0 | 4,4 / 2,1 | 5,0 / 2,0 |

**Supply Chain, thành phẩm** (production interval ngày / safety stock tuần). Frozen period 3 tuần ở cả ba round.

| Sản phẩm | R0 | R1 | R2 |
|---|---|---|---|
| Orange 1L | 15 / 2,0 | 4 / 2,8 | 3 / 3,1 |
| C-power 1L | 15 / 2,0 | 6 / 2,5 | 6 / 2,1 |
| Mango 1L | 15 / 2,0 | 15 / 2,2 | 14 / 1,8 |
| Orange PET | 15 / 2,0 | 8 / 2,0 | 6 / 2,1 |
| C-power PET | 15 / 2,0 | 15 / 2,7 | 15 / 2,0 |
| Mango PET | 15 / 2,0 | 10 / 2,4 | 10 / 2,0 |

**Purchasing R1**

| Ô | Pack | PET | Orange | Mango | Vitamin C |
|---|---|---|---|---|---|
| Supplier | Tight | Transparant | Squeeze | Bio Mango | C Plus Plus |
| Contract index | 0,9692 | 0,9998 | 0,9521 | 0,9891 | 0,741 |
| Quality | High | High | High | High | Middle |
| Lead time (days) | 5 | 5 | 25 | 30 | 30 |
| Certification | No | Yes | Yes | No | Yes |
| Country | The Netherlands | Luxembourg | United States | Burkina Faso | India |
| Transport mode | Truck | Truck | Boat | Boat | Boat |
| Free capacity | 0,11 | 0,1 | 0,05 | 0,03 | 0,25 |
| Payment term (weeks) | 8 | 8 | 8 | 8 | 8 |
| Trade unit | FTL | FTL | Tank | IBC | IBC |
| Agreed delivery reliability (%) | 0,87 | 0,93 | 0,88 | 0,98 | 0,9 |
| Delivery window | 2 days | 1 day | 2 days | 1 week | 2 days |

**Sales R1**

| Ô | Super | Convi | SAVE |
|---|---|---|---|
| Contract index | 0,9319 | 0,9479 | 0,9253 |
| Service level type | Order lines | Order lines | Order lines |
| Service level (%) | 92 | 92 | 92 |
| Shelf life (%) | 68 | 68 | 68 |
| Order deadline | 17.00 pm | 12.00 pm | 20.00 pm |
| Trade unit | Box | Pallet layer | Pallet |
| Payment term (weeks) | 1 | 1 | 1 |
| Promotional pressure | Light | Light | Light |
| Promotion horizon | Middle | Middle | Long |

**Purchasing R2**

| Ô | Pack | PET | Orange | Mango | Vitamin C |
|---|---|---|---|---|---|
| Supplier | Tight | Transparant | Squeeze | Bio Mango | C Plus Plus |
| Contract index | 0,9342 | 0,9648 | 0,9311 | 0,9891 | 0,706 |
| Quality | High | High | High | High | Middle |
| Lead time (days) | 5 | 5 | 25 | 30 | 30 |
| Certification | No | Yes | Yes | No | Yes |
| Country | The Netherlands | Luxembourg | United States | Burkina Faso | India |
| Transport mode | Truck | Truck | Boat | Boat | Boat |
| Free capacity | 0,11 | 0,1 | 0,05 | 0,03 | 0,25 |
| Payment term (weeks) | 8 | 8 | 8 | 8 | 8 |
| Trade unit | FTL | FTL | Tank | IBC | IBC |
| Agreed delivery reliability (%) | 0,82 | 0,88 | 0,85 | 0,98 | 0,85 |
| Delivery window | 2 days | 1 day | 2 days | 1 week | 2 days |

**Sales R2**

| Ô | Super | Convi | SAVE |
|---|---|---|---|
| Contract index | 1,0492 | 1,0432 | 0,9933 |
| Service level type | Order lines | Order lines | Order lines |
| Service level (%) | 96 | 97 | 96 |
| Shelf life (%) | 72 | 72 | 72 |
| Order deadline | 17.00 pm | 12.00 pm | 20.00 pm |
| Trade unit | Pallet | Pallet | Pallet |
| Payment term (weeks) | 1 | 1 | 1 |
| Promotional pressure | None | Heavy | Heavy |
| Promotion horizon | Middle | Middle | Long |

Forecast R1: 0% mọi SKU. R2: +5% mọi SKU. Shortage rule: Proportional cả hai round. Convi chỉ mua 3 SKU PET; Super và SAVE mua cả 6.

## 4. Kết quả game

### Lãi lỗ và vốn, từng dòng

| Dòng | R1 [game] | R2 [game] | Thay đổi |
|---|---|---|---|
| ROI | 22,53% | 29,38% | +6,85 điểm |
| Realized revenue | €3.910.431 | €4.311.516 | +€401.085 |
| · · Contracted sales revenue (Realized revenue) | €3.739.445 | €4.350.226 | +€610.781 |
| · · · · Super (Contracted sales revenue) | €742.137 | €831.226 | +€89.089 |
| · · · · Convi (Contracted sales revenue) | €893.849 | €1.066.063 | +€172.214 |
| · · · · SAVE (Contracted sales revenue) | €2.103.459 | €2.452.937 | +€349.478 |
| · · Bonus or penalties (Realized revenue) | €170.986 | −€38.710 | −€209.696 |
| · · · · Service level (Bonus or penalties) | €170.986 | −€38.710 | −€209.696 |
| · · · · · · Super (Service level) | €34.153 | €2.612 | −€31.541 |
| · · · · · · Convi (Service level) | €60.895 | €12.260 | −€48.635 |
| · · · · · · SAVE (Service level) | €75.938 | −€53.581 | −€129.519 |
| Gross margin | €2.014.237 | €2.378.774 | +€364.537 |
| · · Cost of goods sold (Gross margin) | €1.896.193 | €1.932.742 | +€36.549 |
| · · · · Purchase value (Cost of goods sold) | €1.221.217 | €1.314.753 | +€93.536 |
| · · · · · · Tight (Purchase value) | €126.935 | €137.786 | +€10.851 |
| · · · · · · Transparant (Purchase value) | €331.408 | €363.015 | +€31.607 |
| · · · · · · Squeeze (Purchase value) | €588.585 | €628.510 | +€39.925 |
| · · · · · · Bio Mango (Purchase value) | €119.150 | €128.437 | +€9.287 |
| · · · · · · C Plus Plus (Purchase value) | €55.139 | €57.006 | +€1.867 |
| · · · · Production costs (Cost of goods sold) | €674.976 | €617.990 | −€56.986 |
| · · · · · · Bottling lines fixed costs (Production costs) | €50.000 | €57.500 | +€7.500 |
| · · · · · · Permanent employees (Production costs) | €400.000 | €320.000 | −€80.000 |
| · · · · · · Flexible manpower (Production costs) | €3.070 | €2.431 | −€639 |
| · · · · · · Outsourcing (Production costs) | €1.627 | €637 | −€990 |
| · · · · · · Mixer fixed costs (Production costs) | €31.250 | €31.250 | +€0 |
| · · · · · · Mixer variable costs (Production costs) | €189.029 | €206.172 | +€17.143 |
| Indirect cost | €1.200.118 | €1.289.519 | +€89.401 |
| · · Overhead costs (Indirect cost) | €413.506 | €453.546 | +€40.040 |
| · · · · Energy (Overhead costs) | €199.884 | €218.028 | +€18.144 |
| · · · · Water (Overhead costs) | €33.689 | €37.261 | +€3.572 |
| · · · · Other (Overhead costs) | €179.933 | €198.257 | +€18.324 |
| · · Stock costs (Indirect cost) | €282.972 | €300.230 | +€17.258 |
| · · · · Interest on stock value (Stock costs) | €30.130 | €31.257 | +€1.127 |
| · · · · · · Interest components (Interest on stock value) | €11.666 | €13.990 | +€2.324 |
| · · · · · · Interest products (Interest on stock value) | €18.465 | €17.268 | −€1.197 |
| · · · · Space (Stock costs) | €240.222 | €243.250 | +€3.028 |
| · · · · · · Pallet locations raw materials warehouse (Space) | €50.000 | €40.000 | −€10.000 |
| · · · · · · Overflow raw materials warehouse (Space) | €2.225 | €8.026 | +€5.801 |
| · · · · · · Outsourcing tank yard (Space) | €27.627 | €34.067 | +€6.440 |
| · · · · · · Pallet locations finished goods warehouse (Space) | €146.500 | €142.500 | −€4.000 |
| · · · · · · Overflow finished goods warehouse (Space) | €13.871 | €18.656 | +€4.785 |
| · · · · Risk (Stock costs) | €12.619 | €25.723 | +€13.104 |
| · · · · · · Costs of scrap (Risk) | €12.619 | €25.723 | +€13.104 |
| · · Handling costs (Indirect cost) | €140.831 | €162.521 | +€21.690 |
| · · · · Inbound handling (Handling costs) | €55.343 | €65.664 | +€10.321 |
| · · · · · · Inbound permanent employees (Inbound handling) | €40.000 | €40.000 | +€0 |
| · · · · · · Inbound flexible manpower (Inbound handling) | €13.980 | €20.262 | +€6.282 |
| · · · · · · Raw materials inspection (Inbound handling) | €1.362 | €5.403 | +€4.041 |
| · · · · Outbound handling (Handling costs) | €85.489 | €96.857 | +€11.368 |
| · · · · · · Outbound permanent employees (Outbound handling) | €60.000 | €60.000 | +€0 |
| · · · · · · Outbound flexible manpower (Outbound handling) | €25.489 | €36.857 | +€11.368 |
| · · Administration costs (Indirect cost) | €114.315 | €114.818 | +€503 |
| · · · · Inbound (Administration costs) | €104.528 | €105.266 | +€738 |
| · · · · · · Inbound order lines (Inbound) | €755 | €878 | +€123 |
| · · · · · · Inbound orders (Inbound) | €3.773 | €4.388 | +€615 |
| · · · · · · Contracted suppliers (Inbound) | €100.000 | €100.000 | +€0 |
| · · · · Outbound (Administration costs) | €9.788 | €9.553 | −€235 |
| · · · · · · Outbound order lines (Outbound) | €1.068 | €1.040 | −€28 |
| · · · · · · Outbound orders (Outbound) | €8.719 | €8.513 | −€206 |
| · · Distribution costs (Indirect cost) | €223.076 | €234.286 | +€11.210 |
| · · Project costs (Indirect cost) | €33.000 | €31.400 | −€1.600 |
| · · · · Solve breakdowns training (Project costs) | €8.000 | €6.400 | −€1.600 |
| · · · · SMED (Project costs) | €10.000 | €10.000 | +€0 |
| · · · · Increase speed (Project costs) | €15.000 | €15.000 | +€0 |
| · · Interest (Indirect cost) | −€7.584 | −€7.282 | +€302 |
| Operating profit | €814.120 | €1.089.255 | +€275.135 |
| Investment | €3.613.122 | €3.707.169 | +€94.047 |
| · · Fixed (Investment) | €2.500.000 | €2.500.000 | +€0 |
| · · Stock (Investment) | €401.738 | €416.763 | +€15.025 |
| · · Machines (Investment) | €812.500 | €887.500 | +€75.000 |
| · · Payment terms (Investment) | −€101.116 | −€97.094 | +€4.022 |

### Khách × sản phẩm [game]

| Khách | SKU | Nhu cầu/tuần R2 | Bán thêm do KM R2 | SL dòng đơn R1 | SL dòng đơn R2 |
|---|---|---|---|---|---|
| Super | Orange 1L | 24.702 | 0,0% | 97,9% | 97,1% |
| Super | Mango 1L | 2.199 | 0,0% | 95,5% | 94,8% |
| Super | C-power 1L | 8.297 | 0,0% | 97,4% | 96,3% |
| Super | Orange PET | 32.811 | 0,0% | 99,0% | 98,9% |
| Super | C-power PET | 3.606 | 0,0% | 97,6% | 94,7% |
| Super | Mango PET | 10.222 | 0,0% | 98,9% | 98,0% |
| Convi | Orange PET | 107.568 | 9,5% | 98,8% | 99,3% |
| Convi | C-power PET | 11.726 | 9,8% | 99,0% | 97,2% |
| Convi | Mango PET | 33.514 | 10,3% | 99,6% | 97,8% |
| SAVE | Orange 1L | 109.534 | 9,7% | 97,8% | 96,6% |
| SAVE | Mango 1L | 9.570 | 10,3% | 92,2% | 91,8% |
| SAVE | C-power 1L | 36.516 | 10,3% | 96,2% | 94,1% |
| SAVE | Orange PET | 36.702 | 10,5% | 97,5% | 97,3% |
| SAVE | C-power PET | 3.966 | 11,0% | 96,2% | 93,7% |
| SAVE | Mango PET | 11.180 | 10,4% | 97,3% | 95,3% |

### Sản phẩm [game]

| SKU | Nhu cầu/tuần | SL pieces R1 → R2 | SL dòng đơn R1 → R2 | Hủy R1 → R2 | Tồn tuần R1 → R2 | Adherence R1 → R2 | MAPE R2 | Bias R2 |
|---|---|---|---|---|---|---|---|---|
| Orange 1L | 125.891 → 134.235 | 98,0% → 96,5% | 97,9% → 96,9% | 1,3% → 4,0% | 3,3 → 3,2 | 94,3% → 94,6% | 61,4% | −1,5% |
| C-power 1L | 41.877 → 44.813 | 97,1% → 95,3% | 96,8% → 95,2% | 2,6% → 3,9% | 3,4 → 2,9 | 93,3% → 93,6% | 64,6% | −1,8% |
| Mango 1L | 11.009 → 11.769 | 95,0% → 95,0% | 93,8% → 93,3% | 8,3% → 8,8% | 3,6 → 3,2 | 94,2% → 94,6% | 71,2% | −1,9% |
| Orange PET | 166.053 → 177.080 | 98,7% → 98,9% | 98,6% → 98,9% | 0,6% → 2,0% | 3,2 → 3,0 | 94,3% → 94,5% | 53,8% | −1,5% |
| C-power PET | 18.042 → 19.297 | 98,4% → 96,5% | 98,0% → 95,6% | 7,3% → 7,6% | 4,0 → 3,3 | 93,4% → 93,6% | 61,7% | −2,1% |
| Mango PET | 51.313 → 54.917 | 98,9% → 97,4% | 98,9% → 97,2% | 2,3% → 3,5% | 3,7 → 3,1 | 94,2% → 94,5% | 57,3% | −1,9% |

### Nhu cầu từng tuần, 26 tuần [game]

- Orange 1L R1: 92720, 113700, 59820, 156450, 160540, 65400, 468880, 102330, 152280, 85900, 119490, 130530, 250080, 79480, 130660, 58970, 117810, 115660, 90420, 78680, 166110, 153960, 330120, 129680, 64550, 86220
- Orange 1L R2: 60000, 127200, 71400, 31200, 447000, 104400, 61800, 78000, 171600, 185400, 78000, 55200, 88200, 289200, 58800, 72000, 97800, 63600, 144000, 97800, 465000, 99000, 60600, 123000, 128400, 101400
- C-power 1L R1: 54880, 49540, 87000, 28030, 26710, 42240, 56840, 36520, 24390, 35860, 60540, 59480, 4590, 49310, 21760, 5390, 37660, 52780, 80060, 36260, 39870, 8120, 19680, 22800, 100200, 40020
- C-power 1L R2: 13200, 39600, 6000, 34800, 36600, 18000, 126000, 4800, 31800, 33600, 36000, 46800, 145800, 12600, 27000, 30000, 50400, 27000, 48000, 61200, 35400, 156000, 28800, 39600, 19200, 39600
- Mango 1L R1: 10780, 26400, 5750, 13800, 11280, 2900, 19340, 8490, 0, 16940, 5400, 18070, 1190, 9600, 11650, 9870, 12800, 32740, 3510, 9600, 10450, 7810, 2720, 15130, 2200, 7800
- Mango 1L R2: 3000, 13800, 12000, 39000, 6600, 5400, 12000, 6600, 13200, 30600, 13200, 6000, 1800, 9600, 3600, 10800, 12600, 2400, 18000, 30000, 0, 10800, 11400, 13200, 11400, 13200
- Orange PET R1: 276720, 158256, 64512, 167280, 145824, 104832, 203568, 272736, 235872, 157344, 227712, 150480, 99504, 83808, 114624, 122928, 203040, 252336, 146832, 49536, 257184, 37536, 159696, 137472, 292800, 153072
- Orange PET R2: 72000, 253440, 146880, 285120, 103680, 132480, 28800, 167040, 31680, 319680, 83520, 348480, 129600, 172800, 144000, 106560, 385920, 270720, 120960, 63360, 178560, 457920, 152640, 123840, 187200, 181440
- C-power PET R1: 37440, 13200, 6912, 13440, 27648, 22800, 17808, 0, 22656, 3216, 19584, 27936, 2880, 17184, 8448, 24288, 25536, 16128, 12912, 13152, 4368, 33408, 14832, 11520, 12192, 21648
- C-power PET R2: 0, 23040, 5760, 40320, 8640, 17280, 17280, 25920, 34560, 17280, 14400, 40320, 14400, 14400, 28800, 0, 31680, 43200, 14400, 25920, 8640, 5760, 14400, 28800, 23040, 31680
- Mango PET R1: 36672, 41856, 108864, 45888, 26688, 38400, 52368, 43776, 48816, 28224, 72624, 36864, 46080, 117456, 22464, 40368, 52080, 36192, 79584, 37440, 41280, 78720, 8640, 75696, 25536, 44928
- Mango PET R2: 89280, 120960, 46080, 20160, 54720, 25920, 77760, 54720, 83520, 129600, 25920, 17280, 28800, 48960, 8640, 72000, 57600, 69120, 8640, 106560, 46080, 23040, 51840, 37440, 155520, 100800

### Tồn thành phẩm R2 theo ngày, cứ 5 ngày lấy một (đơn vị: tuần nhu cầu) [game]

- Orange 1L: 3,8 3,8 3,7 3,5 3,4 3,8 3,6 2,9 2,5 1,9 3,0 3,3 5,3 4,6 5,6 5,3 4,7 3,9 3,5 2,3 3,1 0,9 1,1 2,3 1,9 1,7
- C-power 1L: 4,5 4,3 2,4 4,4 2,2 2,8 5,1 4,2 4,3 4,1 3,2 4,6 2,3 1,6 2,4 1,8 1,0 2,4 3,4 3,6 4,3 4,0 1,9 1,4 0,8 1,8
- Mango 1L: 0,8 5,9 4,8 0,6 0,1 2,9 1,7 5,2 5,2 1,6 2,6 1,9 2,7 2,5 1,4 6,0 5,0 4,0 6,0 5,8 3,2 4,2 3,4 5,2 4,1 3,1
- Orange PET: 2,0 1,5 1,8 0,9 2,0 3,5 4,5 5,1 4,0 3,9 4,3 2,7 2,7 2,3 2,6 3,1 1,3 1,1 1,0 1,8 3,4 4,8 1,7 3,3 2,5 2,2
- C-power PET: 3,2 2,4 5,1 3,1 2,7 5,0 4,5 4,5 3,0 1,2 2,9 2,3 0,0 4,2 3,3 2,3 1,7 2,4 0,5 3,5 2,7 2,3 3,4 3,1 1,8 4,6
- Mango PET: 5,1 3,5 0,5 3,0 3,0 2,3 2,8 2,3 2,7 1,9 2,5 2,3 4,9 4,4 5,2 5,0 4,3 2,7 3,4 2,2 3,5 2,7 4,3 3,4 4,6 1,6

Tổng pallet kho TP [suy luận]: trung bình 1.259, đỉnh 1.985.

## 5. Bảng đối chứng đầy đủ [model]

Gốc là bộ R2 đã nộp với số NCC thật. Mỗi dòng đổi đúng một thứ rồi chạy lại. Dấu + nghĩa là mức đã chọn ở R2 tốt hơn phương án kia. Các dòng không cộng lại được.

| Phòng | Đổi | Từ (phương án kia) | Đã chọn | Loại | ROI (điểm) | OP | Vốn |
|---|---|---|---|---|---|---|---|
| Purchasing | Pack (Tight) cam kết giao đúng hẹn | 87% | 82% | trả về R1 | +0,12 | +€4.391 | −€655 |
| Purchasing | PET (Transparant) cam kết giao đúng hẹn | 93% | 88% | trả về R1 | +0,01 | +€100 | −€471 |
| Purchasing | Orange (Squeeze) cam kết giao đúng hẹn | 88% | 85% | trả về R1 | +0,32 | +€10.293 | −€5.727 |
| Purchasing | Vitamin C (C Plus Plus) cam kết giao đúng hẹn | 90% | 85% | trả về R1 | +0,05 | +€1.722 | −€478 |
| Purchasing | Cả 4 cam kết cùng lúc | mức R1 | mức R2 | trả về R1 | +0,54 | +€17.807 | −€7.334 |
| Operations | Dây chuyền | Swiss Fill 1 | TopSpeed 1 | trả về R1 | +2,25 | +€100.699 | +€61.869 |
| Operations | Dây chuyền (so với phương án an toàn) | Swiss Fill 2 | TopSpeed 1 | thử mức khác | +0,51 | +€36.936 | +€61.452 |
| Operations | Kiểm NL Tight + Transparant (kèm rejection về mức R1) | Tắt | Bật | trả về R1 | −0,44 | −€17.300 | −€3.845 |
| Operations | Kiểm NL Tight + Transparant (chỉ tính phí + giờ, rejection giữ R2) | Tắt | Bật | trả về R1 | −0,14 | −€5.096 | +€0 |
| Operations | Kho NL, số chỗ pallet | 500 | 400 | trả về R1 | +0,12 | +€4.600 | +€0 |
| Operations | Kho TP, số chỗ pallet | 1465 | 1425 | trả về R1 | +0,02 | +€829 | +€0 |
| Operations | Số ca | 2 | 4 | thử mức khác | +31,15 | +€1.154.039 | +€53.407 |
| Operations | Số ca | 3 | 4 | thử mức khác | +2,83 | +€109.256 | +€16.203 |
| Operations | Số ca | 5 | 4 | thử mức khác | +1,01 | +€33.557 | −€13.772 |
| Operations | SMED | Tắt | Bật | thử mức khác | +2,07 | +€77.919 | +€4.290 |
| Operations | Increase speed | Tắt | Bật | thử mức khác | +0,83 | +€31.090 | +€833 |
| Operations | Bảo trì phòng ngừa | None | A little | thử mức khác | +0,89 | +€33.434 | +€1.898 |
| Operations | Training sửa hỏng | No | Yes | thử mức khác | +2,18 | +€82.194 | +€4.577 |
| Operations | Kho NL, FTE | 1 | 2 | thử mức khác | +0,23 | +€8.682 | +€0 |
| Operations | Kho NL, FTE | 3 | 2 | thử mức khác | +0,30 | +€11.094 | +€0 |
| Operations | Kho TP, FTE | 2 | 3 | thử mức khác | +0,49 | +€18.040 | +€0 |
| Operations | Kho TP, FTE | 4 | 3 | thử mức khác | +0,19 | +€7.216 | +€0 |
| Sales | Super: SL hứa | 92% | 96% | trả về R1 | +0,70 | +€26.619 | +€2.192 |
| Sales | Convi: SL hứa | 92% | 97% | trả về R1 | +1,05 | +€39.876 | +€3.455 |
| Sales | SAVE: SL hứa | 92% | 96% | trả về R1 | +0,93 | +€35.977 | +€5.722 |
| Sales | SL hứa cả 3 khách | 92 / 92 / 92% | 96 / 97 / 96% | trả về R1 | +2,68 | +€102.472 | +€11.369 |
| Sales | SAVE: SL hứa | 94% | 96% | thử mức khác | −0,24 | −€8.245 | +€2.081 |
| Sales | SAVE: SL hứa | 95% | 96% | thử mức khác | −0,57 | −€20.880 | +€1.040 |
| Sales | SAVE: SL hứa | 97% | 96% | thử mức khác | +1,14 | +€41.908 | −€1.561 |
| Sales | Convi: SL hứa | 96% | 97% | thử mức khác | +0,08 | +€3.158 | +€432 |
| Sales | Convi: SL hứa | 98% | 97% | thử mức khác | +0,43 | +€15.891 | −€648 |
| Sales | Super: SL hứa | 95% | 96% | thử mức khác | +0,12 | +€4.437 | +€365 |
| Sales | Super: SL hứa | 97% | 96% | thử mức khác | +0,00 | +€31 | −€244 |
| Sales | Shelf life hứa cả 3 khách | 68% | 72% | trả về R1 | +0,28 | +€11.535 | +€3.621 |
| Sales | Super: promotion | Light | None | trả về R1 | +0,15 | +€5.945 | +€840 |
| Sales | Convi: promotion | Light | Heavy | trả về R1 | +0,91 | +€31.121 | −€9.237 |
| Sales | SAVE: promotion | Light | Heavy | trả về R1 | +2,33 | +€81.233 | −€18.305 |
| Sales | Promotion 3 khách + forecast | Light ×3, forecast 0% | None / Heavy / Heavy, +5% | trả về R1 | +2,81 | +€105.240 | +€4.250 |
| Sales | Trade unit Super, Convi | Box / Pallet layer | Pallet | trả về R1 | +0,31 | +€11.338 | −€44 |
| Sales | Forecast cả 6 SKU | 0% | +5% | trả về R1 | +0,10 | +€13.255 | +€32.131 |
| Sales | Forecast cả 6 SKU | +10% | +5% | thử mức khác | +1,61 | +€49.144 | −€37.334 |
| Supply Chain | Orange 1L: production interval (ngày) | 4 | 3 | trả về R1 | +0,30 | +€9.481 | −€4.988 |
| Supply Chain | Orange 1L: safety stock TP (tuần) | 2,8 | 3,1 | trả về R1 | −0,33 | −€9.487 | +€9.023 |
| Supply Chain | C-power 1L: safety stock TP (tuần) | 2,5 | 2,1 | trả về R1 | +0,08 | +€1.371 | −€5.318 |
| Supply Chain | Mango 1L: production interval (ngày) | 15 | 14 | trả về R1 | +0,04 | +€1.204 | −€587 |
| Supply Chain | Mango 1L: safety stock TP (tuần) | 2,2 | 1,8 | trả về R1 | +0,00 | −€360 | −€1.572 |
| Supply Chain | Orange PET: production interval (ngày) | 8 | 6 | trả về R1 | +0,04 | +€540 | −€3.319 |
| Supply Chain | Orange PET: safety stock TP (tuần) | 2 | 2,1 | trả về R1 | −0,02 | −€239 | +€1.767 |
| Supply Chain | C-power PET: safety stock TP (tuần) | 2,7 | 2 | trả về R1 | −0,08 | −€3.612 | −€1.677 |
| Supply Chain | Mango PET: safety stock TP (tuần) | 2,4 | 2 | trả về R1 | +0,01 | −€545 | −€2.614 |
| Supply Chain | Cả 3 production interval | mức R1 | mức R2 | trả về R1 | +0,44 | +€13.663 | −€8.930 |
| Supply Chain | Cả 6 safety stock TP | mức R1 | mức R2 | trả về R1 | −0,24 | −€9.390 | −€1.470 |
| Supply Chain | Pack: safety stock NL (tuần) | 2,1 | 3,1 | trả về R1 | +0,14 | +€6.652 | +€5.190 |
| Supply Chain | PET: lot size (tuần) | 0,3 | 0,1 | trả về R1 | +0,20 | +€7.289 | −€887 |
| Supply Chain | Orange: safety stock NL (tuần) | 4 | 4,8 | trả về R1 | +0,72 | +€31.937 | +€18.440 |
| Supply Chain | Mango: safety stock NL (tuần) | 4,6 | 4 | trả về R1 | −0,01 | −€1.204 | −€2.596 |
| Supply Chain | Vitamin C: safety stock NL (tuần) | 4,4 | 5 | trả về R1 | +0,04 | +€1.661 | +€1.171 |
| Supply Chain | Vitamin C: lot size (tuần) | 2,1 | 2 | trả về R1 | +0,14 | +€4.684 | −€1.101 |
| Supply Chain | Cả safety stock + lot size NL | mức R1 | mức R2 | trả về R1 | +1,38 | +€57.142 | +€20.327 |
| Purchasing | CẢ PHÒNG Purchasing | R1 | R2 | trả về R1 | +0,54 | +€17.807 | −€7.334 |
| Operations | CẢ PHÒNG Operations | R1 | R2 | trả về R1 | +1,79 | +€83.178 | +€58.997 |
| Sales | CẢ PHÒNG Sales | R1 | R2 | trả về R1 | +6,45 | +€243.043 | +€17.695 |
| Supply Chain | CẢ PHÒNG Supply Chain | R1 | R2 | trả về R1 | +1,13 | +€45.362 | +€11.884 |

## 6. Tổng quan Round 2 (phân tích của Claude)

### Round 2: ROI 29,38%, hạng 7, và vì sao không phải 31%

Team 102 · vòng chính thức. Mổ từng quyết định của bốn phòng.

| Chỉ số | Round 2 [game] | So sánh |
|---|---|---|
| ROI | 29,38% | R1 22,53% · hạng 7, đội đầu 31,33% |
| Operating profit | €1.089.255 | R1 €814.120 |
| Investment | €3.707.169 | R1 €3.613.122 |
| ROI có trọng số | 27,10% | hạng 6, đội đầu 29,13% |

Round 2 tốt hơn Round 1 **6,85 điểm ROI**. Phần lớn đến từ Sales: hứa giao cao hơn để bán được giá, và khuyến mãi mạnh cho hai khách nhạy khuyến mãi. Operations góp thêm nhờ đổi dây chuyền, bớt €80.000 lương.

Chỗ mất nhiều nhất là **SAVE: hứa giao 96%, giao được 95,0%, bị phạt €53.581**. Nguyên nhân nằm ở ba phòng: Sales hứa sát quá, Supply Chain cắt tồn đệm bốn sản phẩm đúng lúc khuyến mãi làm đơn giật mạnh hơn, và model báo SAVE sẽ giao 97,3%.

**Cả Round 2 trong một bảng**

| Phòng | Đã làm gì | Ra kết quả gì | Sai hoặc hở ở đâu | Đáng bao nhiêu ROI [model] |
|---|---|---|---|---|
| **Purchasing** | Hạ cam kết đúng hẹn của 4 NCC (Pack 82, PET 88, cam 85, Vitamin C 85%) để mua rẻ | Giá giảm, hàng vẫn đủ 99,9%; hạng 2 [game] | NCC giao trễ nhiều hơn; PET trễ mạnh nên gần như không lời | +0,54 điểm |
| **Operations** | Đổi Swiss Fill 1 sang TopSpeed 1, giữ 4 ca và gói năng lực, kiểm hàng thêm 2 NCC | Bớt €80.000 lương, đạt kế hoạch 94,3%, tốt nhất dải [game] | Kho TP tràn và thời vụ tăng; kiểm hàng đi kèm hàng bị loại nhiều hơn | +1,79 điểm |
| **Sales** | Hứa giao 96 / 97 / 96%, hứa shelf life 72%, Heavy cho Convi và SAVE | Thực thu tăng €401.085 [game] | SAVE giao 95,0%, bị phạt €53.581 [game] | +6,45 điểm |
| **Supply Chain** | Rút chu kỳ Orange 1L, Mango 1L, Orange PET; tăng đệm cam, Pack, Vitamin C; cắt đệm 4 thành phẩm | Nguyên liệu không đứt; Orange PET giao tốt lên [game] | Bốn mã bị cắt đệm đều giao tụt, kéo SAVE xuống | +1,13 điểm |

**Cách đọc nhãn sau mỗi con số**

- [game] chép từ kết quả game.
- [model] do model của đội tính ra. Là ước lượng, không phải số game.
- [suy luận] phép tính cộng trừ trên số game.
- "Vì sao chọn" lấy từ ghi chép lúc nộp bài. Chỗ nào ghi chép không có lý do thì ghi rõ là không có.

### Tiền đi như thế nào: bán €4,31 triệu, giữ lại €1,09 triệu

| Dòng | Round 1 | Round 2 | Thay đổi | Trên 100 đồng doanh thu R2 |
|---|---|---|---|---|
| Contracted sales revenue (bán theo hợp đồng) | €3.739.445 | €4.350.226 | +€610.781 | 100,9 |
| Thưởng / phạt giao hàng | €170.986 | −€38.710 | −€209.696 | −0,9 |
| **Realized revenue (thực thu)** | €3.910.431 | €4.311.516 | +€401.085 | 100,0 |
| Mua nguyên liệu | €1.221.217 | €1.314.753 | +€93.536 | 30,5 |
| Sản xuất | €674.976 | €617.990 | −€56.986 | 14,3 |
| **Gross margin (lãi gộp)** | €2.014.237 | €2.378.774 | +€364.537 | 55,2 |
| Overhead: điện, nước, Other | €413.506 | €453.546 | +€40.040 | 10,5 |
| Kho, lãi tồn, hàng hủy | €282.972 | €300.230 | +€17.258 | 7,0 |
| Nhân công kho, kiểm hàng | €140.831 | €162.521 | +€21.690 | 3,8 |
| Hành chính | €114.315 | €114.818 | +€503 | 2,7 |
| Phân phối tới khách | €223.076 | €234.286 | +€11.210 | 5,4 |
| Dự án: SMED, tăng tốc, training | €33.000 | €31.400 | −€1.600 | 0,7 |
| Lãi payment term | −€7.584 | −€7.282 | +€302 | −0,2 |
| **Operating profit** | €814.120 | €1.089.255 | +€275.135 | 25,3 |
| **Investment (vốn)** | €3.613.122 | €3.707.169 | +€94.047 | — |
| **ROI = Operating profit ÷ Investment** | 22,53% | 29,38% | +6,85 điểm | — |

Mọi số là [game]. Cột cuối là phép chia.

Bán theo hợp đồng tăng €610.781, nhưng tiền thưởng €170.986 của R1 biến thành phạt €38.710. Đổi thưởng lấy giá cao là chủ ý, vì hứa cao thì giá hợp đồng cao. Phần không chủ ý chỉ là khoản phạt SAVE.

### 6,85 điểm ROI tăng thêm đến từ đâu

Tách từng dòng lãi lỗ R1 → R2, quy ra điểm ROI.

**Đóng góp vào ROI, R1 → R2 (điểm %)**

| Mục | điểm | Chi tiết |
|---|---|---|
| Doanh thu hợp đồng SAVE | +9,43 | +€349.478 |
| Doanh thu hợp đồng Convi | +4,65 | +€172.214 |
| Doanh thu hợp đồng Super | +2,40 | +€89.089 |
| Thưởng / phạt SL SAVE | −3,49 | −€129.519 |
| Thưởng / phạt SL Convi | −1,31 | −€48.635 |
| Thưởng / phạt SL Super | −0,85 | −€31.541 |
| Lương dây chuyền | +2,16 | +€80.000 |
| Sản xuất khác (máy, trộn, tăng ca) | −0,62 | −€23.014 |
| Mua nguyên liệu | −2,52 | −€93.536 |
| Overhead (điện, nước, Other) | −1,08 | −€40.040 |
| Hàng hủy (scrap) | −0,35 | −€13.104 |
| Chỗ chứa + lãi tồn kho | −0,11 | −€4.154 |
| Nhân công kho + kiểm hàng | −0,59 | −€21.690 |
| Phân phối, hành chính, dự án, lãi | −0,28 | −€10.415 |
| Vốn (Investment) tăng | −0,57 | +€94.047 |

Phép tính trên số [game]: thay đổi của mỗi dòng ÷ Investment R2; dòng vốn tính riêng. Cộng lại đúng 6,85 điểm.

- Cộng cả hợp đồng và thưởng/phạt, SAVE mang thêm €219.958, Convi €123.579, Super €57.548. [game]
- Bán thêm thì phải mua thêm: nguyên liệu +€93.536, Other +€18.324 (3% doanh thu hợp đồng), điện +€18.144. [game]
- Bớt được một chỗ lớn: lương dây chuyền −€80.000 nhờ TopSpeed 1. [game]

### Phòng nào kéo ROI lên: Sales nhiều nhất, Purchasing ít nhất

Trả nguyên một phòng về quyết định R1, giữ ba phòng kia ở R2, rồi tính lại.

**Bộ quyết định R2 của mỗi phòng đáng bao nhiêu điểm ROI [model]**

| Mục | điểm | Chi tiết |
|---|---|---|
| Sales | +6,45 | Operating profit +€243.043, vốn +€17.695 |
| Operations | +1,79 | Operating profit +€83.178, vốn +€58.997 |
| Supply Chain | +1,13 | Operating profit +€45.362, vốn +€11.884 |
| Purchasing | +0,54 | Operating profit +€17.807, vốn −€7.334 |

Model tính R1 21,37% → R2 30,04%, tức +8,67 điểm; game chỉ +6,85. Model đang nói quá phần tăng khoảng 1,8 điểm, nên đọc các cột này như thứ tự, đừng đọc như số tiền chính xác.

| Phòng | Hạng riêng R2 | Game chấm phòng bằng gì | Đọc thế nào |
|---|---|---|---|
| Purchasing | 2 | Contract index NCC, thấp là tốt | Hạng cao vì mua rẻ. Không nói gì về NCC giao đúng hẹn hay không. |
| Operations | 18 | Chi phí sản xuất + kho so với doanh thu, thấp là tốt | Dây chuyền tốt nhất dải; kho đỉnh và thời vụ kéo lại. |
| Sales | 19 | Contracted sales revenue, cao là tốt | Còn thiếu doanh thu so với nhóm đầu. Tiền phạt không tính vào hạng này. |
| Supply Chain | 63 | Tổng giá trị tồn NL + TP, thấp là tốt | Hạng thấp vì giữ nhiều đệm. Một phần là cố ý: đệm nguyên liệu nuôi mức giao hàng. |

Hạng và cách chấm: [game]. Xếp hạng đội chỉ dùng ROI.

### Quyết định nào đáng tiền nhất

Đổi riêng từng quyết định về mức R1, giữ mọi thứ khác ở R2.

**Tác động lên ROI của từng quyết định (điểm %) [model]**

| Mục | điểm | Chi tiết |
|---|---|---|
| SAVE: Heavy | +2,33 | Operating profit +€81.233, vốn −€18.305 |
| Dây chuyền TopSpeed 1 | +2,25 | Operating profit +€100.699, vốn +€61.869 |
| Convi: hứa giao 97% | +1,05 | Operating profit +€39.876, vốn +€3.455 |
| SAVE: hứa giao 96% thay 92% | +0,93 | Operating profit +€35.977, vốn +€5.722 |
| Convi: Heavy | +0,91 | Operating profit +€31.121, vốn −€9.237 |
| Cam: safety stock 4,8 tuần | +0,72 | Operating profit +€31.937, vốn +€18.440 |
| Super: hứa giao 96% | +0,70 | Operating profit +€26.619, vốn +€2.192 |
| Cam: cam kết NCC 85% | +0,32 | Operating profit +€10.293, vốn −€5.727 |
| Khách nhận nguyên pallet | +0,31 | Operating profit +€11.338, vốn −€44 |
| Orange 1L: chu kỳ 3 ngày | +0,30 | Operating profit +€9.481, vốn −€4.988 |
| Shelf life hứa 72% | +0,28 | Operating profit +€11.535, vốn +€3.621 |
| PET: lot 0,1 tuần | +0,20 | Operating profit +€7.289, vốn −€887 |
| Kho NL 400 chỗ | +0,12 | Operating profit +€4.600, vốn +€0 |
| Sáu safety stock TP | −0,24 | Operating profit −€9.390, vốn −€1.470 |
| Orange 1L: safety stock 3,1 tuần | −0,33 | Operating profit −€9.487, vốn +€9.023 |
| Kiểm Pack + PET | −0,44 | Operating profit −€17.300, vốn −€3.845 |

Các cột không cộng lại thành tổng được, vì quyết định này làm thay đổi giá trị của quyết định kia. Hai cột Heavy là cận trên: model chưa tính nhu cầu giật mạnh hơn khi khuyến mãi.

### Bảng điểm 33 quyết định

19 đúng · 2 một phần · 4 hòa · 4 sai · 4 chưa chấm được

Chấm theo số thật của game trước, model sau. "Đúng" nghĩa là hướng đi đúng và có lợi, không phải là mức tốt nhất có thể.

| Phòng | Quyết định | Chấm | Lý do chấm | ROI so với mức R1 [model] |
|---|---|---|---|---|
| Purchasing | Pack 1L (Tight): hạ cam kết giao đúng hẹn 87% → 82% | ĐÚNG | Giá giảm chắc chắn, hàng không đứt. | +0,12 điểm |
| Purchasing | PET (Transparant): hạ cam kết 93% → 88% | HÒA | Giá rẻ hơn, nhưng hàng trễ ăn lại gần hết phần lời. | gần 0 |
| Purchasing | Orange (Squeeze): hạ cam kết 88% → 85%, không xuống 83% | ĐÚNG | Có lời nhưng mỏng khi tính cả safety stock cam phải tăng theo; dừng ở 85% là đúng. | +0,32 điểm |
| Purchasing | Vitamin C (C Plus Plus): hạ cam kết 90% → 85% | ĐÚNG | Lợi nhỏ, rủi ro nhỏ. | +0,05 điểm |
| Purchasing | Giữ Bio Mango 98%, giữ 5 NCC, trả tiền sau 8 tuần, không mua hai nguồn | ĐÚNG | NCC không hạ cam kết thì giữ hẹn y như R1, đúng như một nhóm đối chứng. | ô giữ nguyên |
| Operations | Đổi dây chuyền Swiss Fill 1 → TopSpeed 1 | ĐÚNG | Cược lớn nhất của phòng và thắng. Kế hoạch sản xuất đạt 94,3%, bằng mức tốt nhất dải các đội. | +2,25 điểm |
| Operations | Giữ 4 ca (144 giờ/tuần) | ĐÚNG | Giờ trống chính là lớp đệm giữ mức giao hàng. | ô giữ nguyên |
| Operations | Giữ gói năng lực: SMED, tăng tốc, bảo trì "A little", training sửa hỏng | ĐÚNG | Bốn ô rẻ, ô nào bỏ cũng mất từ gần 1 đến hơn 2 điểm ROI trong model. | ô giữ nguyên |
| Operations | Bật kiểm hàng đầu vào cho Tight (Pack) và Transparant (PET) | CHƯA CHẤM ĐƯỢC | Tốn khoảng 0,4–0,5 điểm ROI thấy được; lợi (máy không hỏng nặng) thì không đo được. | Kiểm NL Tight + Transparant (kèm rejection về mức R1) −0,44 điểm; Kiểm NL Tight + Transparant (chỉ tính phí + giờ, rejection giữ R2) −0,14 điểm |
| Operations | Kho nguyên liệu: 500 → 400 chỗ, giữ 2 người, nhận hàng 3 ngày | ĐÚNG | Lời nhỏ nhưng thật. | +0,12 điểm |
| Operations | Kho thành phẩm: 1.465 → 1.425 chỗ, giữ 3 người | HÒA | Số chỗ gần như không quan trọng trong khoảng 1.425–1.475. Đỉnh tồn mới quan trọng. | gần 0 |
| Operations | Giữ máy trộn Fruitmix MQ, một dây chuyền duy nhất | ĐÚNG | Máy trộn không phải điểm nghẽn. | ô giữ nguyên |
| Sales | Super: hứa giao 92% → 96% | ĐÚNG | 96% là đúng chỗ; 97% cũng gần như bằng. | +0,70 điểm |
| Sales | Convi: hứa giao 92% → 97% | ĐÚNG | Hứa đúng, còn để lại khoảng €8.400 vì hơi dè. | +1,05 điểm |
| Sales | SAVE: hứa giao 92% → 96%, giao được 95,0% | SAI | Nâng khỏi 92% là đúng, nhưng 96% là quá tay 1 điểm. Sai lầm đắt nhất của R2. | +0,93 điểm |
| Sales | Shelf life hứa cả 3 khách: 68% → 72% | ĐÚNG | CI tăng đáng tiền hơn phần hàng hủy thêm. | +0,28 điểm |
| Sales | Super: khuyến mãi Light → None | ĐÚNG | Lợi nhỏ, lại bớt được một nguồn dao động. | +0,15 điểm |
| Sales | Convi: khuyến mãi Light → Heavy | ĐÚNG | Bán được nhiều hơn dự kiến mà mức giao vẫn 98,4%. | +0,91 điểm |
| Sales | SAVE: khuyến mãi Light → Heavy (horizon Long) | MỘT PHẦN | Doanh thu đúng, nhưng không tăng đệm hàng tương xứng nên một phần quay lại thành tiền phạt. | +2,33 điểm |
| Sales | Forecast: 0% → +5% cho cả 6 SKU | ĐÚNG | +5% gần sự thật hơn +10%; thiếu một chút. | +0,10 điểm |
| Sales | Super đổi Box → Pallet, Convi đổi Pallet layer → Pallet | CHƯA CHẤM ĐƯỢC | Model nói bớt khoảng €12.000 thời vụ, game lại tăng €11.368 vì lượng và ngày đỉnh cùng tăng. | +0,31 điểm |
| Sales | Giữ order deadline, payment term 1 tuần, chia hàng Proportional, đủ 15 ô sản phẩm | CHƯA CHẤM ĐƯỢC | Payment term thì đúng. Deadline SAVE 20.00 vẫn là nghi phạm chưa thử. | ô giữ nguyên |
| Supply Chain | Orange 1L: production interval 4 → 3 ngày, safety stock 2,8 → 3,1 tuần | MỘT PHẦN | Chu kỳ 3 ngày có lợi; thêm 0,3 tuần tồn trên SKU lớn nhất thì model cho là lỗ. | Orange 1L: production interval (ngày) +0,30 điểm; Orange 1L: safety stock TP (tuần) −0,33 điểm |
| Supply Chain | C-power 1L: giữ interval 6 ngày, safety stock 2,5 → 2,1 tuần | SAI | Cắt đệm đúng SKU mà nhu cầu bắt đầu giật mạnh nhất. | +0,08 điểm |
| Supply Chain | Mango 1L: interval 15 → 14 ngày, safety stock 2,2 → 1,8 tuần | HÒA | Vừa hủy nhiều vừa thiếu hàng, đổi chút ít không ăn thua. | Mango 1L: production interval (ngày) gần 0; Mango 1L: safety stock TP (tuần) gần 0 |
| Supply Chain | Orange PET: interval 8 → 6 ngày, safety stock 2 → 2,1 tuần | ĐÚNG | Cặp chu kỳ ngắn hơn và đệm giữ nguyên là công thức chạy tốt nhất R2. | Orange PET: production interval (ngày) gần 0; Orange PET: safety stock TP (tuần) gần 0 |
| Supply Chain | C-power PET: giữ interval 15 ngày, safety stock 2,7 → 2 tuần | SAI | Bằng chứng rõ nhất rằng cắt đệm làm tụt giao hàng: nhu cầu không giật thêm mà giao vẫn rơi. | −0,08 điểm |
| Supply Chain | Mango PET: giữ interval 10 ngày, safety stock 2,4 → 2 tuần | SAI | Dư đệm của R1 là dư khi Light, không phải khi Heavy. | gần 0 |
| Supply Chain | Cam: safety stock 4 → 4,8 tuần, giữ lot 0,5 tuần | ĐÚNG | Tốn €24.719 vốn và €6.440 thuê bồn, đổi lấy cam không đứt dù NCC trễ gần 30%. | +0,72 điểm |
| Supply Chain | Pack: safety stock 2,1 → 3,1 tuần, giữ lot 1,2 tuần | ĐÚNG | Thêm €5.416 vốn, không bao giờ thiếu. | +0,14 điểm |
| Supply Chain | PET: giữ safety stock 1,4 tuần, lot 0,3 → 0,1 tuần | HÒA | Tồn giảm €2.286 nhưng thêm 12 chuyến phải nhận và kiểm. Phần lớn khoản lời model báo là mức giao tăng, mà game không cho thấy. | +0,20 điểm |
| Supply Chain | Xoài và Vitamin C: xoài 4,6 → 4 tuần; Vitamin C 4,4 → 5 tuần, lot 2,1 → 2 | ĐÚNG | Hai ô nhỏ, đi đúng hướng. | Mango: safety stock NL (tuần) gần 0; Vitamin C: safety stock NL (tuần) gần 0; Vitamin C: lot size (tuần) +0,14 điểm |
| Supply Chain | Giữ frozen period 3 tuần | CHƯA CHẤM ĐƯỢC | Chưa ai biết 3 tuần có phải mức tốt. | ô giữ nguyên |

### Bốn chỗ làm sai, xếp theo tiền

| Lỗi | Phòng | Mất bao nhiêu | Đáng lẽ |
|---|---|---|---|
| Hứa SAVE 96% khi chỉ giao nổi 95,0% | Sales | Phạt €53.581 [game]. So với hứa 95%: mất €27.164, khoảng 0,7 điểm ROI [suy luận] | Hứa 95%. Chỉ hứa 96 khi chắc giao trên 95,7%. |
| Cắt tồn đệm C-power 1L, C-power PET, Mango PET, Mango 1L cùng lúc bật Heavy | Supply Chain | Bốn mã này gây 83% cú tụt giao hàng của SAVE [suy luận] | Giữ mức R1 (C-power PET tối đa 2,6 tuần vì vướng shelf life). Chỉ tốn khoảng €12.800 vốn tồn [suy luận]. |
| Tin số giao hàng của model dù R1 đã thấy nó đoán SAVE cao hơn 1,3 điểm | Cả đội, model | Là gốc của lỗi đầu tiên | Lệch lặp lại thì trừ thẳng vào mức hứa. |
| Không tính trước phần tăng của điện, Other, phí kiểm hàng | Model | ROI báo cao hơn thật 1,46 điểm [suy luận]. Không làm mất tiền, chỉ làm kỳ vọng sai | Đã sửa thành luật trong model. |

Nếu biết trước mức giao thật, hứa Super 97 / Convi 98 / SAVE 95 sẽ thêm khoảng **€36.863**, gần 1 điểm ROI. [suy luận] Nghĩa là chỉ riêng việc chọn số hứa, không cần giao tốt hơn, đã đáng khoảng một nửa khoảng cách tới đội đầu (31,33%).

### Vì sao SAVE chỉ giao được 95%

Mức giao của khách tính theo dòng đơn, nên mã nhỏ nặng bằng mã lớn.

**SAVE: giao đủ theo dòng đơn từng sản phẩm, R1 và R2 [game]** (Mức hứa R2: 96%)

| Sản phẩm | Round 1 | Round 2 | Đổi (điểm) |
|---|---|---|---|
| Orange 1L (thêm đệm) | 97,8% | 96,6% | −1,2 |
| C-power 1L (cắt đệm) | 96,2% | 94,1% | −2,1 |
| Mango 1L (cắt đệm) | 92,2% | 91,8% | −0,4 |
| Orange PET (thêm đệm) | 97,5% | 97,3% | −0,2 |
| C-power PET (cắt đệm) | 96,2% | 93,7% | −2,5 |
| Mango PET (cắt đệm) | 97,3% | 95,3% | −2,0 |

- Cộng cú tụt của 6 mã rồi chia 6 ra đúng 1,4 điểm, bằng cú tụt của cả khách SAVE (96,4% → 95,0%). [suy luận]
- Bốn mã bị cắt safety stock gây 1,17 điểm trong đó. Nếu bốn mã giữ nguyên mức R1, SAVE giao khoảng 96,2% và **không bị phạt**. [suy luận, là cận trên]
- C-power PET là bằng chứng rõ nhất: nhu cầu gần như không giật thêm, chỉ bị cắt đệm 2,7 → 2 tuần, mà tụt 2,5 điểm. Vitamin C, nguyên liệu riêng của nó, cũng không thiếu hơn R1 (đủ 98,1% → 98,4%). [game]
- Orange PET thì ngược lại: Heavy, nhu cầu giật mạnh, nhưng rút chu kỳ còn 6 ngày và không cắt đệm, nên gần như không tụt. [game]

> Chưa chứng minh được hoàn toàn. Khi thử trả cả sáu safety stock về R1, model chỉ thấy SAVE tăng 0,14 điểm. Hoặc model nhạy quá ít với đệm, hoặc phần lớn cú tụt là do đơn dồn cục. Đây là câu hỏi quan trọng nhất còn để ngỏ.

### Nếu giao y như R2, mỗi khách nên hứa bao nhiêu

| Hứa | Super (giao 96,8%) | Convi (giao 98,4%) | SAVE (giao 95,0%) |
|---|---|---|---|
| 92% | −€28.521 | −€44.964 | −€33.955 |
| 93% | −€19.014 | −€30.913 | −€6.791 |
| 94% | −€11.091 | −€19.672 | +€13.582 |
| 95% | −€4.753 | −€11.241 | **+€27.164** |
| 96% | 0 (đã hứa) | −€5.621 | 0 (đã hứa) |
| 97% | **+€1.268** | 0 (đã hứa) | −€40.746 |
| 98% | −€5.070 | **+€8.431** | −€95.075 |
| 99% | −€14.577 | −€562 | −€162.986 |

Tiền thu thêm hoặc mất đi so với mức đã hứa. [suy luận] từ bảng giá của game và luật: giao thiếu thì giá tụt gấp đôi, giao dư chỉ được cộng một nửa. In đậm là mức tốt nhất.

- Luật này tính lại đúng thưởng/phạt game của cả 3 khách, cả 2 round. SAVE R2: luật −€54.329, game −€53.581.
- Hứa 97% cho SAVE mất nhiều hơn hẳn hứa 95%: phía hứa cao dốc hơn phía hứa thấp.
- R1 thì ngược lại: đội hứa 92% cho cả ba trong khi giao 96–99%, để lại hơn €160.000. R2 đã lấy phần lớn chỗ đó.

### Lúc nộp model báo 32,25%, game ra 29,38%: 2,87 điểm lệch đi đâu

**Từ dự báo xuống kết quả (điểm ROI)**

| Mục | điểm | Chi tiết |
|---|---|---|
| SAVE bị phạt thay vì được thưởng | −2,20 |  |
| Thiếu 3 luật: điện, Other, phí kiểm hàng | −1,46 |  |
| Kho TP: tràn và thời vụ cao hơn | −0,79 |  |
| Đoán sai tỷ lệ hàng loại, độ đúng hẹn NCC | −0,45 |  |
| Kho NL và các dòng nhỏ | +0,13 |  |
| Vốn tồn thấp hơn model | +0,18 |  |
| Hủy hàng ít hơn model | +0,34 |  |
| Heavy bán được nhiều hơn | +1,40 |  |

Tính bằng model bản lúc nộp (OFFICIAL_R2_ANALYSIS.md mục 9). Cộng lại −2,85, lệch 0,02 do làm tròn. [suy luận]

Trong 2,20 điểm của SAVE: khoảng 0,76 là model đoán lạc quan như đã làm ở R1, 0,73 là lỗi quyết định (hứa 96 thay vì 95), 0,72 là giao thấp hơn mức hợp lý có thể kỳ vọng, gồm may rủi và đơn dồn cục mà model chưa có.

### So với các đội: dẫn đầu chi phí, còn thiếu doanh thu và dư tồn kho

| Chỉ số | R0 | R1 | R2 | Dải các đội (kém → tốt) |
|---|---|---|---|---|
| Production plan adherence | 74,0% | 94,0% | 94,3% | 78,1% → 94,3% |
| Production costs (%) | 28,9% | 17,3% | 14,3% | 48,0% → 13,9% |
| Raw material costs (%) | 55,7% | 31,2% | 30,5% | 59,8% → 31,1% |
| Rejection components (%) | 3,13% | 2,05% | 2,94% | 3,05% → 1,62% |
| Availability components (%) | 99,14% | 99,75% | 99,89% | 97,47% → 100,00% |
| Revenue (customer) | €2.664.023 | €3.910.431 | €4.311.516 | €3.047.142 → €4.572.531 |
| Profit (%) | −38,8% | 20,8% | 25,3% | −9,5% → 26,6% |
| Shelf life customer (%) | 86,8% | 83,3% | 85,8% | 84,1% → 93,3% |
| Stock components (value) | €295.546 | €155.545 | €186.529 | €313.807 → €140.456 |
| Stock products (value) | €251.424 | €246.194 | €230.234 | €353.097 → €173.653 |
| Stock costs (%) | 16,9% | 7,2% | 7,0% | 18,9% → 6,6% |

[game]

- Tốt nhất dải: đạt kế hoạch sản xuất 94,3%. Chi phí nguyên liệu trên doanh thu còn tốt hơn cả đầu dải.
- Thiếu doanh thu: kém đầu dải €261.015.
- Dư tồn kho: thành phẩm hơn đầu dải €56.581, nguyên liệu €46.074.
- Hàng tới tay khách già hơn phần lớn các đội (85,8% trong dải 84,1–93,3%), và hàng nguyên liệu bị loại gần cuối dải.

## 7. Từng phòng, từng quyết định (phân tích của Claude)

### 7.1 Purchasing

#### Purchasing: tổng quan

Hạng riêng R2: 2

Purchasing làm một việc chính: **hạ cam kết giao hàng của bốn NCC để mua rẻ hơn**. Cả bốn giao trễ hơn trước, nhưng nhờ Supply Chain tăng đệm nên hàng vẫn đủ 99,9%. Đáng khoảng +0,54 điểm ROI [model].

| Nguyên liệu (NCC) | Cam kết | Đúng hẹn thật R1 → R2 | Bị loại R1 → R2 | Đủ hàng R2 | Tiền mua R1 → R2 | Trong đó vận chuyển R2 |
|---|---|---|---|---|---|---|
| Pack (Tight) | 87 → 82% | 80,6% → 74,2% | 3,5% → 6,0% | 100,0% | €126.935 → €137.786 | €8.507 |
| PET (Transparant) | 93 → 88% | 89,3% → 79,4% | 2,8% → 5,4% | 99,9% | €331.408 → €363.015 | €154.396 |
| Orange (Squeeze) | 88 → 85% | 78,0% → 71,6% | 0,9% → 0,9% | 100,0% | €588.585 → €628.510 | €69.108 |
| Mango (Bio Mango) | 98% giữ | 96,7% → 96,7% | 1,8% → 1,1% | 100,0% | €119.150 → €128.437 | €9.375 |
| Vitamin C (C Plus Plus) | 90 → 85% | 87,2% → 78,9% | 7,4% → 7,0% | 98,4% | €55.139 → €57.006 | €3.015 |

[game]

- Bốn NCC hạ tổng 18 điểm cam kết, đúng hẹn thật mất tổng 31 điểm: hạ 1 mất khoảng 1,7. [suy luận]
- Tiền mua tăng €93.536 vì bán nhiều hơn, nhưng tính trên doanh thu thì giảm 31,2% → 30,5%. [game]
- Hạng 2 của phòng đo bằng giá mua, nên đừng coi đó là bằng chứng nên hạ tiếp.

**Các quyết định của phòng**

| Quyết định | Chấm | Lý do chấm | ROI so với mức R1 [model] |
|---|---|---|---|
| Pack 1L (Tight): hạ cam kết giao đúng hẹn 87% → 82% | ĐÚNG | Giá giảm chắc chắn, hàng không đứt. | +0,12 điểm |
| PET (Transparant): hạ cam kết 93% → 88% | HÒA | Giá rẻ hơn, nhưng hàng trễ ăn lại gần hết phần lời. | gần 0 |
| Orange (Squeeze): hạ cam kết 88% → 85%, không xuống 83% | ĐÚNG | Có lời nhưng mỏng khi tính cả safety stock cam phải tăng theo; dừng ở 85% là đúng. | +0,32 điểm |
| Vitamin C (C Plus Plus): hạ cam kết 90% → 85% | ĐÚNG | Lợi nhỏ, rủi ro nhỏ. | +0,05 điểm |
| Giữ Bio Mango 98%, giữ 5 NCC, trả tiền sau 8 tuần, không mua hai nguồn | ĐÚNG | NCC không hạ cam kết thì giữ hẹn y như R1, đúng như một nhóm đối chứng. | ô giữ nguyên |

#### Pack 1L (Tight): hạ cam kết giao đúng hẹn 87% → 82%

**Chấm: ĐÚNG.** Giá giảm chắc chắn, hàng không đứt.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Agreed delivery reliability | 87% | 82% |
| Contract index (giá) | 0,9692 | 0,9342 |
| Điều khoản khác | High · Truck · FTL · 2 days · trả sau 8 tuần | giữ nguyên |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Hạ cam kết thì NCC bán rẻ hơn: 5 điểm cam kết đổi 0,035 điểm CI, đã đo bằng nút Calculate trong game trước khi Deal.
- R1 đã hạ một lần mà không đứt hàng, nên R2 hạ tiếp. Supply Chain nâng safety stock Pack 2,1 → 3,1 tuần để đỡ phần giao trễ.
- Ghi chép lúc nộp ước lợi riêng ô này khoảng +0,11 ROBUST / +0,12 ROI; hòa vốn nếu NCC giao kém gấp khoảng 4 lần mức hạ.

**Kết quả:**

- Giao đúng hẹn thật 80,6% → 74,2%: hạ 5 điểm cam kết thì mất 6,4 điểm thật (×1,3), nhẹ hơn mức ×2 model giả định. [game]
- Pack vẫn đủ hàng 100,0%. [game]
- Tỷ lệ bị loại 3,5% → 6,0%. Tăng đúng lúc bật kiểm hàng Tight, xem mục Operations. [game]
- Tiền mua Pack €126.935 → €137.786, vì bán nhiều hơn và bị loại nhiều hơn. Đơn giá giảm 0,0258 → 0,0249. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Pack (Tight) cam kết giao đúng hẹn: 87% thay vì 82% | +0,12 | +€4.391 | −0,01 / +0,00 / −0,01 | Tight (Pack) −€4.748; Tồn kho (vốn) −€1.934; Payment terms (vốn) +€1.279; Thưởng/phạt SAVE −€500 |

**Rút kinh nghiệm:**

- Pack rẻ, nhẹ, dễ đệm bằng tồn kho: hạ cam kết là đúng chỗ.
- Đúng hẹn thật đã xuống 74%. Đừng hạ thêm chỉ vì lần này ổn.

#### PET (Transparant): hạ cam kết 93% → 88%

**Chấm: HÒA.** Giá rẻ hơn, nhưng hàng trễ ăn lại gần hết phần lời.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Agreed delivery reliability | 93% | 88% |
| Contract index (giá) | 0,9998 | 0,9648 |
| Điều khoản khác | High · Truck · FTL · 1 day · trả sau 8 tuần | giữ nguyên |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Cùng lý do với Pack: đổi 5 điểm cam kết lấy 0,035 điểm CI trên dòng mua lớn thứ hai.
- Ở R1 Transparant là NCC giữ hẹn tốt nhất trong nhóm bị hạ (89,3%), nên được coi là còn chỗ để hạ.
- Ghi chép ước lợi +0,12 ROBUST / +0,15 ROI, hòa vốn nếu giao kém khoảng ×3.

**Kết quả:**

- Giao đúng hẹn thật 89,3% → 79,4%: mất 9,9 điểm cho 5 điểm cam kết (×2,0). [game]
- Số lần giao 27,1 → 39,1 lần/round. Model lúc nộp chỉ đoán 32,3 lần. [game / model]
- Tỷ lệ bị loại 2,8% → 5,4%. [game]
- Tiền mua PET €331.408 → €363.015, trong đó vận chuyển €137.249 → €154.396, tức 43% tiền mua. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| PET (Transparant) cam kết giao đúng hẹn: 93% thay vì 88% | +0,01 | +€100 | −0,09 / −0,23 / −0,09 | Transparant (PET) −€7.563; Thưởng/phạt SAVE −€5.130; Thưởng/phạt Convi −€3.632; Tồn kho (vốn) −€2.512; Payment terms (vốn) +€2.040 |

**Rút kinh nghiệm:**

- PET là NCC phản ứng mạnh khi hạ cam kết. Lần sau thử trả về 90–93% và tính lại với bảng CI mới.
- Gần nửa tiền PET là cước xe. Chỗ đáng đào là cước và số chuyến, không phải cam kết.

#### Orange (Squeeze): hạ cam kết 88% → 85%, không xuống 83%

**Chấm: ĐÚNG.** Có lời nhưng mỏng khi tính cả safety stock cam phải tăng theo; dừng ở 85% là đúng.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Agreed delivery reliability | 88% | 85% |
| Contract index (giá) | 0,9521 | 0,9311 |
| Điều khoản khác | High · Boat · Tank · 2 days · trả sau 8 tuần | giữ nguyên |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Cam đắt nhất trong nguyên liệu, gần nửa tiền mua. Mỗi 0,01 CI ở đây đáng tiền hơn mọi chỗ khác.
- Bản đầu của phương án đặt 83%. ChatGPT phản biện: R1 Squeeze giao kém gấp 2,7 lần mức hạ, nặng nhất trong các NCC, và chỉ còn 5% công suất trống.
- Chạy lại bằng hệ số riêng: 85% chỉ kém 83% khoảng 0,05 điểm nếu mọi thứ như cũ, nhưng hơn 0,37–1,17 điểm nếu lần hạ thứ hai tệ hơn. Đội trả giá nhỏ để mua bảo hiểm.

**Kết quả:**

- Giao đúng hẹn thật 78,0% → 71,6%: mất 6,4 điểm cho 3 điểm cam kết (×2,1). [game]
- Cam vẫn đủ 100,0%, không dừng máy. [game]
- Tiền mua cam €588.585 → €628.510; đơn giá 0,4806 → 0,4708. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Orange (Squeeze) cam kết giao đúng hẹn: 88% thay vì 85% | +0,32 | +€10.293 | −0,05 / −0,05 / −0,05 | Squeeze (Orange) −€12.498; Tồn kho (vốn) −€7.204; Thưởng/phạt SAVE −€2.600; Payment terms (vốn) +€1.476; Thưởng/phạt Convi −€1.061 |

**Rút kinh nghiệm:**

- Với NCC cứ hạ 1 là mất 2, đừng hạ tới đáy. Dừng sớm vài điểm tốn rất ít.
- Đúng hẹn 71,6% là vùng mỏng. Safety stock cam 4,8 tuần đang gánh thay NCC.

#### Vitamin C (C Plus Plus): hạ cam kết 90% → 85%

**Chấm: ĐÚNG.** Lợi nhỏ, rủi ro nhỏ.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Agreed delivery reliability | 90% | 85% |
| Contract index (giá) | 0,7410 | 0,7060 |
| Điều khoản khác | Middle · Boat · IBC · 2 days · trả sau 8 tuần | giữ nguyên |

**Vì sao chọn (theo ghi chép lúc nộp):**

- CI thấp nhất trong 5 NCC, hạ thêm vẫn được bớt 0,035.
- Lượng dùng nhỏ nên đệm tồn kho rẻ: safety stock nâng 4,4 → 5 tuần.
- Ghi chép ước lợi nhỏ, +0,06 ROBUST / +0,07 ROI.

**Kết quả:**

- Giao đúng hẹn thật 87,2% → 78,9% (×1,7). [game]
- Đủ hàng 98,1% → 98,4%: thấp nhất trong 5 nguyên liệu nhưng không tệ hơn R1. [game]
- Tiền mua €55.139 → €57.006. Tỷ lệ bị loại 7,4% → 7,0%. [game]
- Hai vị C-power (1L và PET) là hai SKU duy nhất dùng Vitamin C, và cũng là hai SKU giao tụt nhiều trong R2. Game không cho biết bao nhiêu phần là do thiếu Vitamin C.

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Vitamin C (C Plus Plus) cam kết giao đúng hẹn: 90% thay vì 85% | +0,05 | +€1.722 | −0,01 / −0,01 / −0,01 | C Plus Plus (Vitamin C) −€2.650; Tồn kho (vốn) −€1.301; Payment terms (vốn) +€823; Thưởng/phạt SAVE −€759 |

**Rút kinh nghiệm:**

- Nguyên liệu nhỏ mà chặn được 2 SKU thì ưu tiên đủ hàng trước, giá sau.

#### Giữ Bio Mango 98%, giữ 5 NCC, trả tiền sau 8 tuần, không mua hai nguồn

**Chấm: ĐÚNG.** NCC không hạ cam kết thì giữ hẹn y như R1, đúng như một nhóm đối chứng.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Bio Mango, cam kết | 98% (CI 0,9891) | 98% (giữ) |
| Payment term 5 NCC | 8 tuần | 8 tuần (giữ) |
| Trade unit | FTL / FTL / Tank / IBC / IBC | giữ |
| Dual sourcing | không | không |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Bio Mango giao xa, cửa giao 1 tuần. Giữ cam kết cao để khỏi thiếu xoài.
- Đã thử 17 cách đổi NCC chính và 11 cách mua hai nguồn trong model: không cách nào hơn. Mua hai nguồn lỗ đúng phí hợp đồng.
- Trả NCC sau 8 tuần trong khi khách trả sau 1 tuần: NCC đang cho mình vay vốn, vốn nhỏ thì ROI cao.

**Kết quả:**

- Bio Mango giao đúng hẹn 96,7% → 96,7%, đủ hàng 100,0%. [game]
- Dòng Payment terms trong vốn là −€97.094, tức vốn được bớt ngần ấy. [game]
- Lãi được hưởng €7.282. [game]
- Phòng Purchasing đứng hạng 2 ở R2. Game chấm phòng này bằng contract index NCC trung bình: càng thấp càng tốt. [game]

**Rút kinh nghiệm:**

- Bio Mango giữ 98% và giao đúng 96,7% cả hai round: bằng chứng rằng NCC khác giao kém đi là do mình hạ cam kết.
- Hạng 2 của phòng đo giá, không đo độ tin cậy. Đừng hạ tiếp chỉ để giữ hạng.

### 7.2 Operations

#### Operations: tổng quan

Hạng riêng R2: 18

Operations đổi một thứ lớn, **dây chuyền TopSpeed 1**, và giữ nguyên gói năng lực của R1. Cược này thắng: bớt €80.000 lương mà máy không hỏng nặng. Phòng đáng khoảng +1,79 điểm [model].

| Chỉ số | R1 (Swiss Fill 1) | R2 (TopSpeed 1) |
|---|---|---|
| Chạy, giờ/tuần | 93,0 | 84,6 |
| Đổi hàng, giờ/tuần | 9,5 | 14,9 |
| Hỏng (gồm bảo trì), giờ/tuần | 6,3 | 5,3 |
| Trống, giờ/tuần | 35,8 | 39,7 |
| Tăng ca, giờ/tuần | 0,4 | 0,4 |
| Đạt kế hoạch sản xuất | 94,0% | 94,3% |
| Hao đầu mẻ | €8.924 | €16.752 |
| Chi phí sản xuất | €674.976 | €617.990 |
| Kho NL: đầy / tràn | 66,4% / 1,7% | 79,8% / 6,5% |
| Kho TP: đầy / tràn | 87,1% / 2,8% | 89,0% / 3,8% |
| Nhân công kho + kiểm hàng | €140.831 | €162.521 |

[game]

**Kho thành phẩm R2: số pallet mỗi ngày so với sức chứa** (Sức chứa 1.425). [suy luận] từ tồn theo ngày của game × nhu cầu ÷ số chai mỗi pallet. Trung bình 1.259, sát số game 1.268.

Theo ngày 1 → 130: 1448, 1496, 1471, 1527, 1516, 1460, 1458, 1273, 1422, 1257, 1252, 1283, 1256, 1388, 1233, 1256, 1343, 1332, 1674, 1796, 1136, 1193, 1154, 1034, 1177, 1412, 1342, 1728, 1604, 1608, 1576, 1516, 1444, 1385, 1370, 1437, 1372, 1313, 1334, 1371, 1294, 1161, 1120, 1145, 1140, 1047, 1170, 1305, 1196, 1153, 1284, 1429, 1279, 1435, 1406, 1342, 1249, 1472, 1418, 1683, 1661, 1599, 1546, 1575, 1474, 1454, 1724, 1985, 1975, 1501, 1750, 1660, 1627, 1728, 1689, 1738, 1695, 1587, 1564, 1541, 1411, 1380, 1298, 1205, 1334, 1264, 1318, 1333, 1408, 1339, 1278, 1177, 1240, 1102, 1223, 1074, 1001, 981, 760, 1257, 1361, 703, 666, 775, 750, 952, 925, 391, 703, 655, 657, 670, 692, 907, 874, 1006, 1001, 996, 936, 853, 814, 899, 877, 724, 772, 763, 962, 858, 843, 849

Kho không chật quanh năm. Nó chật trong vài đợt, và €3 mỗi pallet mỗi ngày tính đúng vào những đợt đó. Nhân công kho cũng vậy.

**Các quyết định của phòng**

| Quyết định | Chấm | Lý do chấm | ROI so với mức R1 [model] |
|---|---|---|---|
| Đổi dây chuyền Swiss Fill 1 → TopSpeed 1 | ĐÚNG | Cược lớn nhất của phòng và thắng. Kế hoạch sản xuất đạt 94,3%, bằng mức tốt nhất dải các đội. | +2,25 điểm |
| Giữ 4 ca (144 giờ/tuần) | ĐÚNG | Giờ trống chính là lớp đệm giữ mức giao hàng. | ô giữ nguyên |
| Giữ gói năng lực: SMED, tăng tốc, bảo trì "A little", training sửa hỏng | ĐÚNG | Bốn ô rẻ, ô nào bỏ cũng mất từ gần 1 đến hơn 2 điểm ROI trong model. | ô giữ nguyên |
| Bật kiểm hàng đầu vào cho Tight (Pack) và Transparant (PET) | CHƯA CHẤM ĐƯỢC | Tốn khoảng 0,4–0,5 điểm ROI thấy được; lợi (máy không hỏng nặng) thì không đo được. | Kiểm NL Tight + Transparant (kèm rejection về mức R1) −0,44 điểm; Kiểm NL Tight + Transparant (chỉ tính phí + giờ, rejection giữ R2) −0,14 điểm |
| Kho nguyên liệu: 500 → 400 chỗ, giữ 2 người, nhận hàng 3 ngày | ĐÚNG | Lời nhỏ nhưng thật. | +0,12 điểm |
| Kho thành phẩm: 1.465 → 1.425 chỗ, giữ 3 người | HÒA | Số chỗ gần như không quan trọng trong khoảng 1.425–1.475. Đỉnh tồn mới quan trọng. | gần 0 |
| Giữ máy trộn Fruitmix MQ, một dây chuyền duy nhất | ĐÚNG | Máy trộn không phải điểm nghẽn. | ô giữ nguyên |

#### Đổi dây chuyền Swiss Fill 1 → TopSpeed 1

**Chấm: ĐÚNG.** Cược lớn nhất của phòng và thắng. Kế hoạch sản xuất đạt 94,3%, bằng mức tốt nhất dải các đội.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Dây chuyền | Swiss Fill 1 | TopSpeed 1 |
| Tốc độ gốc | 2.500 L/giờ | 3.000 L/giờ |
| Người mỗi ca | 5 | 4 |
| Phí năm / vốn máy | €100.000 / €500.000 | €115.000 / €575.000 |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Bớt 1 người mỗi ca × 4 ca = tiết kiệm €80.000 một round. Đây là tiền chắc, không cần model.
- Bản CHỐT đầu tiên chọn Swiss Fill 2 vì an toàn: TopSpeed 1 dung sai Narrow, game mô tả "bao bì phải đúng chuẩn, nếu không sẽ hỏng nặng". Chưa round nào có số hỏng thật.
- CEO chọn TopSpeed 1 ngày 17/12: model cho +1,33 điểm so với Swiss Fill 2, và R2 trọng số thấp nhất (R2 1,0 · R3 1,5 · R4 2,0) nên là round rẻ nhất để thử. Kèm điều kiện: bao bì High và bật kiểm hàng.

**Kết quả:**

- Máy hỏng 6,3 → 5,3 giờ/tuần, đã gồm 1 giờ bảo trì. Lo hỏng nặng đã không xảy ra. [game]
- Lương dây chuyền €400.000 → €320.000; phí máy €50.000 → €57.500. [game]
- Giờ chạy 93,0 → 84,6 giờ/tuần dù làm nhiều hàng hơn. [game]
- Giá phải trả: đổi hàng 9,5 → 14,9 giờ/tuần, hao đầu mẻ €8.924 → €16.752. [game]
- Vốn máy tăng €75.000. Điện vẫn tăng €199.884 → €218.028, vì điện tính theo lít chứ không theo giờ. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Dây chuyền: Swiss Fill 1 thay vì TopSpeed 1 | +2,25 | +€100.699 | +0,02 / +0,02 / +0,02 | Permanent employees (bottling) −€80.000; Máy (vốn) +€75.000; Flexible manpower (bottling) −€14.117; Tồn kho (vốn) −€13.032; Outsourcing (bottling) −€11.555 |
| Dây chuyền (so với phương án an toàn): Swiss Fill 2 thay vì TopSpeed 1 | +0,51 | +€36.936 | −0,64 / −0,64 / −0,64 | Permanent employees (bottling) −€80.000; Máy (vốn) +€75.000; Thưởng/phạt SAVE −€34.641; Tồn kho (vốn) −€13.691; Bottling line fixed costs +€7.500 |

**Rút kinh nghiệm:**

- Máy dung sai hẹp chạy được với bao bì High. Giữ TopSpeed 1 làm gốc cho R3.
- Máy nhanh không tiết kiệm điện: điện là €0,030 mỗi lít.
- Đổi hàng trên máy này lâu hơn (3–4 giờ gốc), nên mỗi lần rút ngắn chu kỳ sản xuất tốn hơn trước.

#### Giữ 4 ca (144 giờ/tuần)

**Chấm: ĐÚNG.** Giờ trống chính là lớp đệm giữ mức giao hàng.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Số ca | 4 | 4 (giữ) |

**Vì sao chọn (theo ghi chép lúc nộp):**

- 3 ca có ROI đẹp hơn trong model cũ (32,81%) nhưng điểm an toàn chỉ 28,18%, vì mất biên giao hàng.
- Khuyến mãi Heavy làm đơn dồn cục, cần giờ trống để chạy bù.

**Kết quả:**

- Còn trống 39,7 giờ/tuần; tăng ca 0,4 giờ, thuê ngoài 0,1 giờ. [game]
- Tiền tăng ca €2.431, thuê ngoài €637. [game]
- Kế hoạch sản xuất đạt 94,3%. [game]
- Tổng giờ bận trung bình 104,8 giờ/tuần. 3 ca là 120 giờ, chỉ dư khoảng 15 giờ. [suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Số ca: 3 thay vì 4 | +2,83 | +€109.256 | +1,81 / +1,81 / +1,81 | Thưởng/phạt SAVE +€115.445; Permanent employees (bottling) +€80.000; Thưởng/phạt Convi +€38.923; Thưởng/phạt Super +€24.084; Flexible manpower (bottling) −€21.967 |
| Số ca: 5 thay vì 4 | +1,01 | +€33.557 | −0,70 / −0,70 / −0,70 | Permanent employees (bottling) −€80.000; Thưởng/phạt SAVE −€38.042; Tồn kho (vốn) −€13.994; Thưởng/phạt Convi −€7.641; Flexible manpower (bottling) +€4.740 |
| Số ca: 2 thay vì 4 | +31,15 | +€1.154.039 | +11,13 / +11,07 / +11,13 | Thưởng/phạt SAVE +€693.010; Thưởng/phạt Convi +€289.731; Thưởng/phạt Super +€233.348; Permanent employees (bottling) +€160.000; Flexible manpower (bottling) −€143.112 |

**Rút kinh nghiệm:**

- 39,7 giờ trống nhìn như phí nhưng đang mua mức giao hàng. Model nói bỏ ca 4 mất khoảng 2,8 điểm ROI.
- 3 ca bớt €80.000 lương. Chỉ tính lại nếu R3 bỏ Heavy và tuần cao điểm thấp xuống.

#### Giữ gói năng lực: SMED, tăng tốc, bảo trì "A little", training sửa hỏng

**Chấm: ĐÚNG.** Bốn ô rẻ, ô nào bỏ cũng mất từ gần 1 đến hơn 2 điểm ROI trong model.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| SMED | Yes | Yes |
| Increase speed | Yes | Yes |
| Preventive maintenance | A little | A little |
| Solve breakdowns training | Yes | Yes |

**Vì sao chọn (theo ghi chép lúc nộp):**

- SMED cắt 30% giờ đổi hàng, cần hơn nữa khi rút chu kỳ sản xuất.
- Tăng tốc +10% lít/giờ. Bảo trì nhẹ mất 1 giờ để giảm 30% hỏng. Training rút 40% thời gian sửa.
- Bảo trì "A lot" đã thử: kém 0,10 điểm.

**Kết quả:**

- Tiền: SMED €10.000, tăng tốc €15.000, training €8.000 → €6.400 (ít người hơn). Bảo trì không có dòng tiền riêng, chỉ tốn 1 giờ máy mỗi tuần. [game]
- Giờ hỏng 5,3 giờ/tuần, thấp nhất trong 3 round chính thức. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| SMED: Tắt thay vì Bật | +2,07 | +€77.919 | +1,04 / +1,04 / +1,04 | Thưởng/phạt SAVE +€56.008; Thưởng/phạt Convi +€22.213; SMED action +€10.000; Thưởng/phạt Super +€8.817; Tồn kho (vốn) +€4.557 |
| Increase speed: Tắt thay vì Bật | +0,83 | +€31.090 | +0,48 / +0,48 / +0,48 | Thưởng/phạt SAVE +€25.804; Increase speed +€15.000; Thưởng/phạt Convi +€10.236; Flexible manpower (bottling) −€6.418; Outsourcing (bottling) −€4.770 |
| Bảo trì phòng ngừa: None thay vì A little | +0,89 | +€33.434 | +0,43 / +0,43 / +0,43 | Thưởng/phạt SAVE +€23.344; Thưởng/phạt Convi +€9.259; Tồn kho (vốn) +€2.022; Thưởng/phạt Super +€1.366; Flexible manpower (bottling) −€1.019 |
| Training sửa hỏng: No thay vì Yes | +2,18 | +€82.194 | +1,06 / +1,06 / +1,06 | Thưởng/phạt SAVE +€57.306; Thưởng/phạt Convi +€22.728; Thưởng/phạt Super +€9.261; Solve breakdowns training +€6.400; Tồn kho (vốn) +€4.867 |

**Rút kinh nghiệm:**

- Giữ cả bốn. Đây là tiền rẻ nhất trong toàn công ty.
- Các con số model này đi qua mức giao hàng, nên nếu R3 hứa thấp hơn thì chúng nhỏ lại.

#### Bật kiểm hàng đầu vào cho Tight (Pack) và Transparant (PET)

**Chấm: CHƯA CHẤM ĐƯỢC.** Tốn khoảng 0,4–0,5 điểm ROI thấy được; lợi (máy không hỏng nặng) thì không đo được.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Kiểm Tight | No | Yes |
| Kiểm Transparant | No | Yes |
| Kiểm Bio Mango, C Plus Plus | Yes | Yes (giữ) |
| Kiểm Squeeze | No | No |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Là điều kiện đi kèm TopSpeed 1. Mentor: "nên set quality high + inspection". Inbox R2: kiểm hàng giảm hỏng máy nhưng không giảm tỷ lệ bị loại.
- Model chỉ thấy chi phí, không thấy lợi giảm hỏng trên máy Narrow. Đội biết trước và vẫn trả, coi như bảo hiểm.

**Kết quả:**

- Dòng kiểm hàng €1.362 → €5.403. Riêng Pack và PET khoảng €4.057. [game / suy luận]
- Tỷ lệ bị loại tăng đúng ở hai NCC vừa bật kiểm: Pack 3,5% → 6,0%, PET 2,8% → 5,4%. Ba nguyên liệu kia không tăng (cam 0,9% → 0,9%, xoài 1,8% → 1,1%, Vitamin C 7,4% → 7,0%). [game]
- Riêng phần bị loại thêm làm tiền mua tăng €12.168, model tính là −0,48 điểm ROI. [model]
- Chưa quy được cho kiểm hàng: cùng round đó đội đổi sang TopSpeed 1 (dung sai Narrow), và Pack với PET là hai thứ duy nhất chạm dây chuyền. Hai thay đổi trùng nhau. [suy luận, Gemini chỉ ra]
- Máy hỏng ít, nhưng không có round nào chạy TopSpeed 1 mà tắt kiểm để so.

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Kiểm NL Tight + Transparant (kèm rejection về mức R1): Tắt thay vì Bật | −0,44 | −€17.300 | +0,01 / +0,02 / +0,01 | Transparant (PET) +€9.614; Payment terms (vốn) −€3.530; Tight (Pack) +€3.495; Raw materials inspection +€3.085; Inbound flexible manpower +€2.355 |
| Kiểm NL Tight + Transparant (chỉ tính phí + giờ, rejection giữ R2): Tắt thay vì Bật | −0,14 | −€5.096 | +0,00 / +0,00 / +0,00 | Raw materials inspection +€3.085; Inbound flexible manpower +€2.011 |

**Rút kinh nghiệm:**

- Phí nhìn thấy không chỉ là giờ kiểm, mà còn là hàng bị loại phải mua thêm.
- Có thể thử tắt kiểm một trong hai ở R3, nhưng R3 trọng số 1,5 nên thử sai sẽ đắt hơn R2.

#### Kho nguyên liệu: 500 → 400 chỗ, giữ 2 người, nhận hàng 3 ngày

**Chấm: ĐÚNG.** Lời nhỏ nhưng thật.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Pallet locations | 500 | 400 |
| FTE cố định | 2 | 2 (giữ) |
| Intake time | 3 ngày | 3 ngày (giữ) |

**Vì sao chọn (theo ghi chép lúc nộp):**

- R1 kho chỉ đầy 66,4%, trong khi model đoán 80,6%: đang thuê thừa.
- Lô PET hạ còn 0,1 tuần (mỗi lần một xe đầy) nên đỉnh tồn thấp hơn.
- Ghi chép ước lợi +0,12 điểm.

**Kết quả:**

- Độ đầy 66,4% → 79,8%; tràn 1,7% → 6,5%. [game]
- Thuê chỗ €50.000 → €40.000; phí tràn €2.225 → €8.026. Cộng hai dòng vẫn lời €4.199. [game]
- Thời vụ kho NL €13.980 → €20.262: giờ công 59 → 69 giờ/tuần, do PET về nhiều chuyến hơn và kiểm thêm hai NCC. [game]
- Nếu thuê người thứ 3 (€20.000/round), thời vụ chỉ bớt khoảng €7.557: không đáng. [suy luận, từ giờ công từng ngày]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Kho NL, số chỗ pallet: 500 thay vì 400 | +0,12 | +€4.600 | +0,00 / +0,00 / +0,00 | Pallet locations raw materials warehouse −€10.000; Overflow raw materials warehouse +€3.217; Inbound flexible manpower +€2.183 |
| Kho NL, FTE: 3 thay vì 2 | +0,30 | +€11.094 | +0,00 / +0,00 / +0,00 | Inbound permanent employees −€20.000; Inbound flexible manpower +€8.906 |
| Kho NL, FTE: 1 thay vì 2 | +0,23 | +€8.682 | +0,00 / +0,00 / +0,00 | Inbound flexible manpower −€28.682; Inbound permanent employees +€20.000 |

**Rút kinh nghiệm:**

- 400 chỗ là vừa. Đừng cắt tiếp: tràn đã từ 1,7% lên 6,5%.
- Giữ 2 người cộng thời vụ.

#### Kho thành phẩm: 1.465 → 1.425 chỗ, giữ 3 người

**Chấm: HÒA.** Số chỗ gần như không quan trọng trong khoảng 1.425–1.475. Đỉnh tồn mới quan trọng.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Pallet locations | 1.465 | 1.425 |
| FTE cố định | 3 | 3 (giữ) |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Model lúc nộp nói 1.375–1.425 như nhau, chọn đầu trên cho an toàn vì biết model đoán tràn kho thấp hơn thật ở R1.
- Safety stock vài SKU giảm nên tồn bình quân thấp đi một chút.

**Kết quả:**

- Độ đầy 87,1% → 89,0%; tràn 2,8% → 3,8%. [game]
- Bớt €4.000 tiền chỗ nhưng tràn tăng +€4.785 (€13.871 → €18.656): hai dòng cộng lại lỗ €786. [game]
- Tồn ngày trung bình 1.259 pallet nhưng đỉnh 1.985 (ngày 68); 40 trên 130 ngày vượt sức chứa. [suy luận]
- Thời vụ xuất hàng €25.489 → €36.857; ngày nặng nhất cần 91,8 giờ công trong khi 3 người có 24 giờ. [game]
- Thuê người thứ 4 (€20.000) chỉ bớt khoảng €10.771 thời vụ: giữ 3 là đúng. [suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Kho TP, số chỗ pallet: 1465 thay vì 1425 | +0,02 | +€829 | +0,00 / +0,00 / +0,00 | Pallet locations finished goods warehouse −€4.000; Overflow finished goods warehouse +€2.129; Outbound flexible manpower +€1.042 |
| Kho TP, FTE: 4 thay vì 3 | +0,19 | +€7.216 | +0,00 / +0,00 / +0,00 | Outbound permanent employees −€20.000; Outbound flexible manpower +€12.784 |
| Kho TP, FTE: 2 thay vì 3 | +0,49 | +€18.040 | +0,00 / +0,00 / +0,00 | Outbound flexible manpower −€38.040; Outbound permanent employees +€20.000 |

**Rút kinh nghiệm:**

- Muốn giảm tiền kho TP phải hạ ngày đỉnh (đơn đỡ dồn, lô nhỏ hơn), không phải thêm bớt 40 chỗ.
- Model lúc nộp đoán tràn €3.332, thật €18.656. Lỗi này nay đã sửa phần lớn.

#### Giữ máy trộn Fruitmix MQ, một dây chuyền duy nhất

**Chấm: ĐÚNG.** Máy trộn không phải điểm nghẽn.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Máy trộn | Fruitmix MQ | Fruitmix MQ (giữ) |
| Số dây chuyền | 1 | 1 |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Đã thử 255 cách thêm dây chuyền và 36 cách đổi hoặc thêm máy trộn: tất cả đều kém, vì thêm lương ca và vốn máy trong khi một dây chuyền đã đủ giờ.

**Kết quả:**

- Mẻ trung bình 11.022 → 11.027 L; rửa máy 13,8% → 13,7% thời gian. [game]
- Chi phí trộn biến đổi €189.029 → €206.172, tăng theo sản lượng. [game]

**Rút kinh nghiệm:**

- Không cần động vào trừ khi R3 có máy mới.

### 7.3 Sales

#### Sales: tổng quan

Hạng riêng R2: 19

Sales đóng góp lớn nhất, khoảng +6,45 điểm [model]. Hai đòn chính: **hứa giao và hứa tươi cao hơn để được giá tốt**, và **khuyến mãi Heavy cho hai khách "value for money"**. Một lỗi đắt: hứa SAVE quá tay 1 điểm.

| Khách | Hứa giao | Giao thật R1 → R2 | Contract index | Hợp đồng R1 → R2 | Thưởng/phạt R1 → R2 | Thực thu tăng |
|---|---|---|---|---|---|---|
| Super | 92 → 96% | 97,8% → 96,8% | 0,9319 → 1,0492 | €742.137 → €831.226 | €34.153 → €2.612 | €57.548 |
| Convi | 92 → 97% | 99,1% → 98,4% | 0,9479 → 1,0432 | €893.849 → €1.066.063 | €60.895 → €12.260 | €123.579 |
| SAVE | 92 → 96% | 96,4% → 95,0% | 0,9253 → 0,9933 | €2.103.459 → €2.452.937 | €75.938 → −€53.581 | €219.958 |

[game]

**Khách đặt Orange 1L theo tuần trong R2 (nghìn chai) [game]**

T1: 60,0 · T2: 127,2 · T3: 71,4 · T4: 31,2 · T5: 447,0 · T6: 104,4 · T7: 61,8 · T8: 78,0 · T9: 171,6 · T10: 185,4 · T11: 78,0 · T12: 55,2 · T13: 88,2 · T14: 289,2 · T15: 58,8 · T16: 72,0 · T17: 97,8 · T18: 63,6 · T19: 144,0 · T20: 97,8 · T21: 465,0 · T22: 99,0 · T23: 60,6 · T24: 123,0 · T25: 128,4 · T26: 101,4

Tuần 5 và tuần 21 gấp hơn 3 lần bình thường. Tồn đệm 3,1 tuần không đủ cho kiểu đơn này, và kế hoạch sản xuất bị khóa 3 tuần.

**Các quyết định của phòng**

| Quyết định | Chấm | Lý do chấm | ROI so với mức R1 [model] |
|---|---|---|---|
| Super: hứa giao 92% → 96% | ĐÚNG | 96% là đúng chỗ; 97% cũng gần như bằng. | +0,70 điểm |
| Convi: hứa giao 92% → 97% | ĐÚNG | Hứa đúng, còn để lại khoảng €8.400 vì hơi dè. | +1,05 điểm |
| SAVE: hứa giao 92% → 96%, giao được 95,0% | SAI | Nâng khỏi 92% là đúng, nhưng 96% là quá tay 1 điểm. Sai lầm đắt nhất của R2. | +0,93 điểm |
| Shelf life hứa cả 3 khách: 68% → 72% | ĐÚNG | CI tăng đáng tiền hơn phần hàng hủy thêm. | +0,28 điểm |
| Super: khuyến mãi Light → None | ĐÚNG | Lợi nhỏ, lại bớt được một nguồn dao động. | +0,15 điểm |
| Convi: khuyến mãi Light → Heavy | ĐÚNG | Bán được nhiều hơn dự kiến mà mức giao vẫn 98,4%. | +0,91 điểm |
| SAVE: khuyến mãi Light → Heavy (horizon Long) | MỘT PHẦN | Doanh thu đúng, nhưng không tăng đệm hàng tương xứng nên một phần quay lại thành tiền phạt. | +2,33 điểm |
| Forecast: 0% → +5% cho cả 6 SKU | ĐÚNG | +5% gần sự thật hơn +10%; thiếu một chút. | +0,10 điểm |
| Super đổi Box → Pallet, Convi đổi Pallet layer → Pallet | CHƯA CHẤM ĐƯỢC | Model nói bớt khoảng €12.000 thời vụ, game lại tăng €11.368 vì lượng và ngày đỉnh cùng tăng. | +0,31 điểm |
| Giữ order deadline, payment term 1 tuần, chia hàng Proportional, đủ 15 ô sản phẩm | CHƯA CHẤM ĐƯỢC | Payment term thì đúng. Deadline SAVE 20.00 vẫn là nghi phạm chưa thử. | ô giữ nguyên |

#### Super: hứa giao 92% → 96%

**Chấm: ĐÚNG.** 96% là đúng chỗ; 97% cũng gần như bằng.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Service level hứa | 92% | 96% |
| Contract index | 0,9319 | 1,0492 (cả gói điều khoản) |

**Vì sao chọn (theo ghi chép lúc nộp):**

- R1 giao Super 97,8% mà chỉ hứa 92%. Vượt hứa chỉ được thưởng nửa giá trị; hứa cao thì ăn trọn giá.
- Đổi SL hứa cho cả ba khách là đòn bẩy lớn nhất của bộ R2: ghi chép ước +3,76 ROBUST / +3,87 ROI.

**Kết quả:**

- Giao thật 97,8% → 96,8%, trên mức hứa. [game]
- Doanh thu hợp đồng €742.137 → €831.226; thưởng €34.153 → €2.612. Cộng lại hơn €57.548. [game]
- Nếu hứa 97% mà vẫn giao 96,8%: +€1.268. Hứa 95%: −€4.753. [suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Super: SL hứa: 92% thay vì 96% | +0,70 | +€26.619 | +0,00 / +0,00 / +0,00 | Hợp đồng Super +€56.986; Thưởng/phạt Super −€28.493; Payment terms (vốn) +€2.192; Other +€1.710 |

**Rút kinh nghiệm:**

- Hứa sát mức giao thật, đừng để vượt hứa 5–6 điểm như R1.

#### Convi: hứa giao 92% → 97%

**Chấm: ĐÚNG.** Hứa đúng, còn để lại khoảng €8.400 vì hơi dè.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Service level hứa | 92% | 97% |
| Contract index | 0,9479 | 1,0432 (cả gói điều khoản) |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Convi chỉ mua 3 SKU PET và chốt đơn sớm nhất (12.00), nên giao tốt nhất: R1 đạt 99,1%.
- Model lúc nộp đoán R2 giao khoảng 98,1%, còn biên hơn 1 điểm. Hứa 98% bị loại vì dư quá mỏng.

**Kết quả:**

- Giao thật 99,1% → 98,4%. [game]
- Doanh thu hợp đồng €893.849 → €1.066.063; thưởng €60.895 → €12.260. Cộng lại hơn €123.579. [game]
- Nếu hứa 98% mà vẫn giao 98,4%: +€8.431. [suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Convi: SL hứa: 92% thay vì 97% | +1,05 | +€39.876 | +0,00 / +0,00 / +0,00 | Hợp đồng Convi +€89.835; Thưởng/phạt Convi −€47.005; Payment terms (vốn) +€3.455; Other +€2.695 |
| Convi: SL hứa: 98% thay vì 97% | +0,43 | +€15.891 | +0,00 / +0,00 / +0,00 | Thưởng/phạt Convi +€32.181; Hợp đồng Convi −€16.844; Payment terms (vốn) −€648; Other −€505 |

**Rút kinh nghiệm:**

- Model đang đoán Convi thấp hơn thật 1,2–1,5 điểm ở cả hai round. Đừng hạ mức hứa Convi chỉ vì model.
- Bảng đối chứng model nói 98% là lỗ, chính vì nó đoán Convi thấp. Tin số giao thật hơn.

#### SAVE: hứa giao 92% → 96%, giao được 95,0%

**Chấm: SAI.** Nâng khỏi 92% là đúng, nhưng 96% là quá tay 1 điểm. Sai lầm đắt nhất của R2.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Service level hứa | 92% | 96% |
| Contract index | 0,9253 | 0,9933 (cả gói điều khoản) |

**Vì sao chọn (theo ghi chép lúc nộp):**

- SAVE chiếm hơn nửa doanh thu, nên mỗi điểm hứa ở đây to nhất.
- Model lúc nộp đoán giao 97,3%, dư 1,3 điểm. R1 giao thật 96,4%.
- ChatGPT đã đề xuất 95%. Đội tính: 96 hơn 95 miễn là giao thật trên khoảng 95,5–95,7%, và kỳ vọng thật khoảng 96,4% nên vẫn chọn 96. Biên thật chỉ còn khoảng nửa điểm.

**Kết quả:**

- Giao thật 96,4% → 95,0%, thiếu đúng 1 điểm so với hứa. [game]
- Thưởng/phạt €75.938 → −€53.581. Luật phạt gấp đôi độ tụt CI tính ra −€54.329, sát số game. [game / suy luận]
- Cả gói SAVE vẫn hơn R1 €219.958 doanh thu. [game]
- Nếu hứa 95% mà vẫn giao 95,0%: +€27.164, ROI khoảng 30,1%. Hứa 94%: +€13.582. Giữ 92% như R1: −€33.955. [suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| SAVE: SL hứa: 92% thay vì 96% | +0,93 | +€35.977 | +0,00 / +0,00 / +0,00 | Hợp đồng SAVE +€148.769; Thưởng/phạt SAVE −€107.899; Payment terms (vốn) +€5.722; Other +€4.463 |
| SAVE: SL hứa: 95% thay vì 96% | −0,57 | −€20.880 | +0,00 / +0,00 / +0,00 | Thưởng/phạt SAVE −€47.039; Hợp đồng SAVE +€27.049; Payment terms (vốn) +€1.040; Other +€811 |
| SAVE: SL hứa: 94% thay vì 96% | −0,24 | −€8.245 | +0,00 / +0,00 / +0,00 | Thưởng/phạt SAVE −€60.564; Hợp đồng SAVE +€54.098; Payment terms (vốn) +€2.081; Other +€1.623 |

**Rút kinh nghiệm:**

- Phạt nặng gấp 4 thưởng: lúc phân vân thì hứa thấp hơn một nấc.
- Ngưỡng SAVE 95 hay 96 nằm ở mức giao 95,7% nếu biết chắc. Vì mức giao còn lệch khoảng 1 điểm, chỉ hứa 96 khi dự báo đã khử lệch từ 96,0% trở lên.
- R1 model đã đoán SAVE cao hơn thật 1,3 điểm. Lỗi lặp lại thì phải trừ thẳng vào mức hứa, không ghi chú rồi bỏ qua.

#### Shelf life hứa cả 3 khách: 68% → 72%

**Chấm: ĐÚNG.** CI tăng đáng tiền hơn phần hàng hủy thêm.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Shelf life hứa | 68% | 72% |
| Đổi lấy CI | — | Super +0,036 · Convi +0,012 · SAVE +0,012 |

**Vì sao chọn (theo ghi chép lúc nộp):**

- R1 giao hàng còn 82–84% hạn trong khi chỉ hứa 68%: đang cho không.
- 72% là mức tốt nhất trong model. 73% rơi 0,68 điểm vì bắt đầu phải hủy nhiều.

**Kết quả:**

- Hàng giao còn hạn: Super 82,2% → 84,0%, Convi 83,4% → 86,5%, SAVE 83,7% → 86,2%. [game]
- Hàng hủy €12.619 → €25.723, KPI obsolete 1,9% → 3,7%. Một phần do hứa tươi hơn, một phần do đơn dồn cục; game không tách. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Shelf life hứa cả 3 khách: 68% thay vì 72% | +0,28 | +€11.535 | −0,08 / −0,13 / −0,08 | Hợp đồng SAVE +€29.508; Hợp đồng Super +€28.493; Squeeze (Orange) +€13.494; Hợp đồng Convi +€12.250; Costs of scrap +€12.126 |

**Rút kinh nghiệm:**

- Số này là trung bình nên không có nghĩa là hứa 80% được: hàng già nhất mới quyết định hủy hay không.
- R3 thử lại 73–75% với bảng CI mới. Model từng đoán hủy cao hơn thật, nên có thể còn chỗ.

#### Super: khuyến mãi Light → None

**Chấm: ĐÚNG.** Lợi nhỏ, lại bớt được một nguồn dao động.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Promotional pressure | Light | None |
| Đổi CI | — | +0,0105 |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Super không phải khách "value for money", nên khuyến mãi chỉ đẩy lượng ít, trong khi giá bị trừ.
- Heavy cho Super đã thử: kém None 0,20 ROBUST.

**Kết quả:**

- Bán thêm nhờ khuyến mãi: 0% ở cả 6 SKU, đúng như chọn. [game]
- Lãi gộp Super €15.379 → €18.319 mỗi tuần (gồm cả các thay đổi khác). [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Super: promotion: Light thay vì None | +0,15 | +€5.945 | +0,02 / +0,01 / +0,02 | Hợp đồng Super +€3.223; Thưởng/phạt SAVE +€1.018; Squeeze (Orange) −€529 |

**Rút kinh nghiệm:**

- Khách không nhạy khuyến mãi thì bán đúng giá.

#### Convi: khuyến mãi Light → Heavy

**Chấm: ĐÚNG.** Bán được nhiều hơn dự kiến mà mức giao vẫn 98,4%.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Promotional pressure | Light | Heavy |
| Đổi CI | — | −0,0045 |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Convi là khách "value for money": cùng mức khuyến mãi mà bán thêm gấp đôi.
- CI chỉ mất 0,0045. Ghi chép ước None kém Heavy khoảng 0,8 điểm.

**Kết quả:**

- Bán thêm 9,5–10,3% tùy SKU. Model lúc nộp chỉ đoán 7,0–8,2%. [game / model]
- Doanh thu hợp đồng +€172.214 so với R1 (gồm cả CI tăng). [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Convi: promotion: Light thay vì Heavy | +0,91 | +€31.121 | −0,22 / −0,45 / −0,22 | Hợp đồng Convi +€76.991; Transparant (PET) +€12.369; Thưởng/phạt SAVE −€11.662; Tồn kho (vốn) −€7.568; Squeeze (Orange) +€6.584 |

**Rút kinh nghiệm:**

- Giữ Heavy cho Convi. Chỉ 3 SKU PET, chạy trên dây chuyền còn trống giờ.

#### SAVE: khuyến mãi Light → Heavy (horizon Long)

**Chấm: MỘT PHẦN.** Doanh thu đúng, nhưng không tăng đệm hàng tương xứng nên một phần quay lại thành tiền phạt.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Promotional pressure | Light | Heavy |
| Promotion horizon | Long | Long (khóa) |
| Đổi CI | — | −0,0045 |

**Vì sao chọn (theo ghi chép lúc nộp):**

- SAVE cũng là khách "value for money" và mua cả 6 SKU, nên đây là khoản tăng lượng lớn nhất.
- Ghi chép có cảnh báo: nếu biến động nhu cầu tăng ×1,25 thì điểm an toàn mất 3,76. Đội chấp nhận.

**Kết quả:**

- Bán thêm 9,7–11,0% tùy SKU, doanh thu hợp đồng +€349.478 so với R1 (gồm cả CI tăng). [game]
- Cái giá: nhu cầu giật mạnh hơn. Hệ số biến động (CV) R1 → R2: Orange 1L 0,66 → 0,85, C-power 1L 0,57 → 0,88, Orange PET 0,44 → 0,61, Mango PET 0,51 → 0,65. [game]
- Tuần 21 khách đặt 465.000 chai Orange 1L, gấp khoảng 3,5 lần tuần thường. [game]
- SAVE giao tụt 1,4 điểm và bị phạt €53.581. [game / suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| SAVE: promotion: Light thay vì Heavy | +2,33 | +€81.233 | −0,61 / −0,38 / −0,61 | Hợp đồng SAVE +€174.240; Thưởng/phạt SAVE −€33.987; Squeeze (Orange) +€20.480; Tồn kho (vốn) −€18.180; Distribution costs +€11.555 |

**Rút kinh nghiệm:**

- Heavy là quyết định của ba phòng: Sales bán, Supply Chain tăng đệm, Operations chừa giờ. R2 chỉ làm hai trong ba.
- Model chưa có phần biến động tăng khi Heavy, nên số +ROI trong bảng đối chứng là cận trên.
- Bảng đối chứng còn giữ forecast +5% khi trả về Light, nên thổi phồng thêm. Cho forecast đi cùng (0–2%) thì model chỉ còn khoảng +1,6 đến +1,8 điểm.

#### Forecast: 0% → +5% cho cả 6 SKU

**Chấm: ĐÚNG.** +5% gần sự thật hơn +10%; thiếu một chút.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Increase forecast | 0% | +5% (cả 6 SKU) |
| Tổng nhu cầu dự báo | — | 434.910 đơn vị/tuần |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Luật R2: khuyến mãi không tự nâng forecast. Không bấm tay thì mua và sản xuất thiếu.
- Game chỉ cho nhảy bước 5%. Model gợi ý +5% cho cả 6 SKU.

**Kết quả:**

- Nhu cầu thật 442.111 đơn vị/tuần, cao hơn mức gốc 6,7%, vượt forecast 1,6%. [game]
- Sai lệch forecast từng SKU −1,5% đến −2,1%: thấp đều cả 6 mã. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Forecast cả 6 SKU: 0% thay vì +5% | +0,10 | +€13.255 | +0,68 / +0,48 / +0,68 | Thưởng/phạt SAVE +€36.549; Tồn kho (vốn) +€34.360; Thưởng/phạt Convi +€10.328; Squeeze (Orange) +€6.471; Overflow finished goods warehouse +€5.874 |
| Forecast cả 6 SKU: +10% thay vì +5% | +1,61 | +€49.144 | −0,02 / +0,08 / −0,02 | Tồn kho (vốn) −€40.026; Overflow finished goods warehouse −€9.992; Squeeze (Orange) −€6.489; Costs of scrap −€5.970; Outbound flexible manpower −€5.089 |

**Rút kinh nghiệm:**

- Heavy cho khách "value for money" bán thêm khoảng 10%, không phải 7–8%. R3 dùng số thật này để tính forecast.
- SKU nào phần lớn bán cho khách Heavy thì cân nhắc +10% riêng cho nó.

#### Super đổi Box → Pallet, Convi đổi Pallet layer → Pallet

**Chấm: CHƯA CHẤM ĐƯỢC.** Model nói bớt khoảng €12.000 thời vụ, game lại tăng €11.368 vì lượng và ngày đỉnh cùng tăng.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Super, trade unit | Box | Pallet |
| Convi, trade unit | Pallet layer | Pallet |
| SAVE | Pallet | Pallet |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Soạn nguyên pallet nhanh hơn soạn thùng. CI chỉ mất 0,0012 và 0,0002.
- Ghi chép ước +0,29 điểm.

**Kết quả:**

- Giờ công kho TP lại tăng 115 → 124 giờ/tuần, thời vụ €25.489 → €36.857. [game]
- Pallet qua kho 382,8 → 405,3 mỗi tuần (+5,9%), giờ công +7,8%. Phần tiết kiệm nhờ pallet không lộ ra trong số tổng. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Trade unit Super, Convi: Box / Pallet layer thay vì Pallet | +0,31 | +€11.338 | +0,00 / +0,00 / +0,00 | Outbound flexible manpower −€12.454; Hợp đồng Super −€950 |

**Rút kinh nghiệm:**

- Giữ Pallet vì gần như không mất giá, nhưng đừng ghi khoản tiết kiệm này vào kế hoạch.
- Đây là chỗ model lệch ngược chiều giữa hai round, chưa rõ nguyên nhân.

#### Giữ order deadline, payment term 1 tuần, chia hàng Proportional, đủ 15 ô sản phẩm

**Chấm: CHƯA CHẤM ĐƯỢC.** Payment term thì đúng. Deadline SAVE 20.00 vẫn là nghi phạm chưa thử.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Order deadline | 17.00 / 12.00 / 20.00 | giữ |
| Payment term khách | 1 tuần | giữ |
| Shortage rule | Proportional | giữ |
| Category management | 15 ô | giữ |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Đưa deadline SAVE sớm lên có thể giúp giao tốt hơn, nhưng mất CI, và bằng chứng yếu: phải tin trên 71% mới đáng.
- Bỏ SKU nào cũng mất doanh thu nhiều hơn chi phí tiết kiệm được (−1,42 đến −24,07 ROBUST).

**Kết quả:**

- SAVE vẫn thấp hơn Super trên cùng SKU ở cả 6 mã, cả hai round: trung bình 1,5 điểm (R1) và 1,8 điểm (R2). [game]
- Khách trả sau 1 tuần góp phần làm Payment terms âm €97.094. [game]

**Rút kinh nghiệm:**

- SAVE chốt đơn 20.00 và luôn giao kém hơn Super chốt 17.00. R3 đo CI khi đổi deadline về 17.00 trước khi quyết.

### 7.4 Supply Chain

#### Supply Chain: tổng quan

Hạng riêng R2: 63

Supply Chain làm hai việc ngược hướng. **Tăng đệm nguyên liệu là đúng**, đáng +1,38 điểm vì che cho NCC giao trễ. **Bớt đệm thành phẩm là sai**, −0,24 điểm và nhiều khả năng còn tệ hơn model thấy. Rút chu kỳ sản xuất đáng +0,44 điểm. Cả phòng khoảng +1,13 điểm. [model]

| Sản phẩm | Production interval (ngày) | Safety stock (tuần) | Giao đủ R1 → R2 | Hủy R1 → R2 | Tồn (tuần) R1 → R2 | Số lô R1 → R2 |
|---|---|---|---|---|---|---|
| Orange 1L | 4 → 3 | 2,8 → 3,1 | 97,9% → 96,9% | 1,3% → 4,0% | 3,3 → 3,2 | 30,5 → 37,3 |
| C-power 1L | 6 | 2,5 → 2,1 | 96,8% → 95,2% | 2,6% → 3,9% | 3,4 → 2,9 | 21,0 → 19,9 |
| Mango 1L | 15 → 14 | 2,2 → 1,8 | 93,8% → 93,3% | 8,3% → 8,8% | 3,6 → 3,2 | 8,6 → 9,0 |
| Orange PET | 8 → 6 | 2 → 2,1 | 98,6% → 98,9% | 0,6% → 2,0% | 3,2 → 3,0 | 16,2 → 20,7 |
| C-power PET | 15 | 2,7 → 2 | 98,0% → 95,6% | 7,3% → 7,6% | 4,0 → 3,3 | 8,6 → 8,7 |
| Mango PET | 10 | 2,4 → 2 | 98,9% → 97,2% | 2,3% → 3,5% | 3,7 → 3,1 | 13,0 → 12,9 |

[game]. Giao đủ tính theo dòng đơn.

| Nguyên liệu | Safety stock (tuần) | Lot size (tuần) | Tồn (tuần) R1 → R2 | Giá trị tồn R1 → R2 | Đủ hàng R1 → R2 | Số lần giao R1 → R2 |
|---|---|---|---|---|---|---|
| Pack | 2,1 → 3,1 | 1,2 | 3,5 → 4,4 | €16.698 → €22.114 | 100,0% → 100,0% | 8,2 → 9,2 |
| PET | 1,4 | 0,3 → 0,1 | 1,6 → 1,3 | €20.069 → €17.783 | 100,0% → 99,9% | 27,1 → 39,1 |
| Orange | 4 → 4,8 | 0,5 | 3,7 → 4,5 | €82.361 → €107.080 | 99,7% → 100,0% | 23,9 → 23,4 |
| Mango | 4,6 → 4 | 2,6 | 5,7 → 5,6 | €25.956 → €27.622 | 100,0% → 100,0% | 8,3 → 7,9 |
| Vitamin C | 4,4 → 5 | 2,1 → 2 | 5,3 → 5,8 | €10.461 → €11.930 | 98,1% → 98,4% | 7,9 → 8,1 |

[game]

- Bốn mã bị cắt đệm đều giao tụt. Hai mã được thêm đệm: Orange PET tăng, Orange 1L vẫn tụt vì tuần 21 gấp 3,5 lần.
- Hạng 63 của phòng đo bằng giá trị tồn kho. Đua hạng này bằng cách cắt đệm sẽ kéo ROI cả đội xuống.

**Các quyết định của phòng**

| Quyết định | Chấm | Lý do chấm | ROI so với mức R1 [model] |
|---|---|---|---|
| Orange 1L: production interval 4 → 3 ngày, safety stock 2,8 → 3,1 tuần | MỘT PHẦN | Chu kỳ 3 ngày có lợi; thêm 0,3 tuần tồn trên SKU lớn nhất thì model cho là lỗ. | Orange 1L: production interval (ngày) +0,30 điểm; Orange 1L: safety stock TP (tuần) −0,33 điểm |
| C-power 1L: giữ interval 6 ngày, safety stock 2,5 → 2,1 tuần | SAI | Cắt đệm đúng SKU mà nhu cầu bắt đầu giật mạnh nhất. | +0,08 điểm |
| Mango 1L: interval 15 → 14 ngày, safety stock 2,2 → 1,8 tuần | HÒA | Vừa hủy nhiều vừa thiếu hàng, đổi chút ít không ăn thua. | Mango 1L: production interval (ngày) gần 0; Mango 1L: safety stock TP (tuần) gần 0 |
| Orange PET: interval 8 → 6 ngày, safety stock 2 → 2,1 tuần | ĐÚNG | Cặp chu kỳ ngắn hơn và đệm giữ nguyên là công thức chạy tốt nhất R2. | Orange PET: production interval (ngày) gần 0; Orange PET: safety stock TP (tuần) gần 0 |
| C-power PET: giữ interval 15 ngày, safety stock 2,7 → 2 tuần | SAI | Bằng chứng rõ nhất rằng cắt đệm làm tụt giao hàng: nhu cầu không giật thêm mà giao vẫn rơi. | −0,08 điểm |
| Mango PET: giữ interval 10 ngày, safety stock 2,4 → 2 tuần | SAI | Dư đệm của R1 là dư khi Light, không phải khi Heavy. | gần 0 |
| Cam: safety stock 4 → 4,8 tuần, giữ lot 0,5 tuần | ĐÚNG | Tốn €24.719 vốn và €6.440 thuê bồn, đổi lấy cam không đứt dù NCC trễ gần 30%. | +0,72 điểm |
| Pack: safety stock 2,1 → 3,1 tuần, giữ lot 1,2 tuần | ĐÚNG | Thêm €5.416 vốn, không bao giờ thiếu. | +0,14 điểm |
| PET: giữ safety stock 1,4 tuần, lot 0,3 → 0,1 tuần | HÒA | Tồn giảm €2.286 nhưng thêm 12 chuyến phải nhận và kiểm. Phần lớn khoản lời model báo là mức giao tăng, mà game không cho thấy. | +0,20 điểm |
| Xoài và Vitamin C: xoài 4,6 → 4 tuần; Vitamin C 4,4 → 5 tuần, lot 2,1 → 2 | ĐÚNG | Hai ô nhỏ, đi đúng hướng. | Mango: safety stock NL (tuần) gần 0; Vitamin C: safety stock NL (tuần) gần 0; Vitamin C: lot size (tuần) +0,14 điểm |
| Giữ frozen period 3 tuần | CHƯA CHẤM ĐƯỢC | Chưa ai biết 3 tuần có phải mức tốt. | ô giữ nguyên |

#### Orange 1L: production interval 4 → 3 ngày, safety stock 2,8 → 3,1 tuần

**Chấm: MỘT PHẦN.** Chu kỳ 3 ngày có lợi; thêm 0,3 tuần tồn trên SKU lớn nhất thì model cho là lỗ.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Production interval | 4 ngày | 3 ngày |
| Safety stock TP | 2,8 tuần | 3,1 tuần |

**Vì sao chọn (theo ghi chép lúc nộp):**

- SKU 1L lớn nhất. R1 cho thấy rút chu kỳ làm hàng hủy giảm mạnh, nên rút tiếp.
- Tăng safety stock vì có Heavy ở SAVE. Phép thử: 2,4 tuần cho ROI thường cao hơn 0,61 nhưng gãy khi nhu cầu biến động.
- Nhóm production interval được ước +1,41 ROBUST / +1,37 ROI.

**Kết quả:**

- Giao theo dòng đơn 97,9% → 96,9%: vẫn tụt dù nhiều đệm hơn. Riêng SAVE 97,8% → 96,6%. [game]
- Biến động nhu cầu 0,66 → 0,85; tuần 21 đặt 465.000 chai. [game]
- Hàng hủy 1,3% → 4,0%; tồn 3,3 → 3,2 tuần (€93.379 → €91.209). [game]
- Số mẻ 30,5 → 37,3 lô/round; model lúc nộp đoán 43,3. Hao đầu mẻ €1.889 → €3.910. [game / suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Orange 1L: production interval (ngày): 4 thay vì 3 | +0,30 | +€9.481 | −0,21 / −0,19 / −0,21 | Thưởng/phạt SAVE −€11.214; Squeeze (Orange) −€6.919; Tồn kho (vốn) −€6.339; Overflow finished goods warehouse −€5.135; Outbound flexible manpower −€4.168 |
| Orange 1L: safety stock TP (tuần): 2,8 thay vì 3,1 | −0,33 | −€9.487 | +0,11 / −0,02 / +0,11 | Tồn kho (vốn) +€9.757; Thưởng/phạt SAVE +€5.752; Squeeze (Orange) +€3.851; Overflow finished goods warehouse +€3.408; Costs of scrap +€2.318 |

**Rút kinh nghiệm:**

- Đỉnh 3,5 lần tuần thường thì 0,3 tuần đệm không cứu nổi. Đệm nên để ở SKU nhỏ, rẻ hơn nhiều.
- Dưới 4 ngày, game gộp bớt mẻ (37 thay vì 43), nên lợi thật của việc rút tiếp nhỏ dần.

#### C-power 1L: giữ interval 6 ngày, safety stock 2,5 → 2,1 tuần

**Chấm: SAI.** Cắt đệm đúng SKU mà nhu cầu bắt đầu giật mạnh nhất.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Production interval | 6 ngày | 6 ngày (giữ) |
| Safety stock TP | 2,5 tuần | 2,1 tuần |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Nằm trong nhóm giảm tồn thành phẩm để bớt vốn và bớt hàng hủy: cả nhóm ước +0,51 ROBUST / +0,36 ROI.
- Ghi chép lúc nộp không có lý do riêng cho con số 2,1; đó là mức máy dò chọn.

**Kết quả:**

- Giao theo dòng đơn 96,8% → 95,2%. Riêng SAVE 96,2% → 94,1%, tụt 2,1 điểm. [game]
- Biến động nhu cầu 0,57 → 0,88: tăng mạnh nhất trong 6 SKU. [game]
- Tồn 3,4 → 2,9 tuần (€43.523 → €37.538); hàng hủy 2,6% → 3,9%. [game / suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| C-power 1L: safety stock TP (tuần): 2,5 thay vì 2,1 | +0,08 | +€1.371 | −0,14 / +0,01 / −0,14 | Thưởng/phạt SAVE −€7.796; Tồn kho (vốn) −€6.063; Overflow finished goods warehouse −€2.549; Costs of scrap −€1.306; Outbound flexible manpower −€1.251 |

**Rút kinh nghiệm:**

- Bật Heavy thì không cắt safety stock của SKU đi kèm. Tiết kiệm €5.985 vốn tồn, đổi lại SAVE tụt 2,1 điểm trên mã này.
- Model nói cắt là có lời nhẹ vì nó giữ biến động nhu cầu của R0. Đây là chỗ không nên nghe model.

#### Mango 1L: interval 15 → 14 ngày, safety stock 2,2 → 1,8 tuần

**Chấm: HÒA.** Vừa hủy nhiều vừa thiếu hàng, đổi chút ít không ăn thua.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Production interval | 15 ngày | 14 ngày |
| Safety stock TP | 2,2 tuần | 1,8 tuần |

**Vì sao chọn (theo ghi chép lúc nộp):**

- SKU nhỏ nhất, hủy nhiều nhất. Rút 1 ngày và bớt đệm để hàng trẻ hơn khi khách đòi shelf life 72%.
- ChatGPT đề nghị 12 ngày với 2,0 tuần: thử thì kém.

**Kết quả:**

- Giao theo dòng đơn 93,8% → 93,3%, thấp nhất trong 6 SKU ở cả hai round. [game]
- Hàng hủy 8,3% → 8,8%: vẫn cao nhất. Tồn 3,6 → 3,2 tuần (€11.830 → €10.505). [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Mango 1L: production interval (ngày): 15 thay vì 14 | +0,04 | +€1.204 | −0,02 / −0,01 / −0,02 | Mixer variable costs −€1.673; Thưởng/phạt SAVE −€818; Tồn kho (vốn) −€669 |
| Mango 1L: safety stock TP (tuần): 2,2 thay vì 1,8 | +0,00 | −€360 | −0,09 / +0,00 / −0,09 | Thưởng/phạt SAVE −€4.752; Mixer variable costs −€2.509; Tồn kho (vốn) −€1.746 |

**Rút kinh nghiệm:**

- SL của khách tính theo dòng đơn: mã nhỏ nhất kéo SAVE xuống y như mã lớn nhất. Đừng coi thường Mango 1L.
- Rút chu kỳ xuống 10–12 ngày đã thử trong model trước khi nộp: vẫn kém chút ít. Mã này chưa có lời giải tốt, cần nghĩ thêm.

#### Orange PET: interval 8 → 6 ngày, safety stock 2 → 2,1 tuần

**Chấm: ĐÚNG.** Cặp chu kỳ ngắn hơn và đệm giữ nguyên là công thức chạy tốt nhất R2.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Production interval | 8 ngày | 6 ngày |
| Safety stock TP | 2 tuần | 2,1 tuần |

**Vì sao chọn (theo ghi chép lúc nộp):**

- SKU nhiều chai nhất, Convi và SAVE đều Heavy. Chu kỳ ngắn phản ứng nhanh hơn với đơn dồn.
- Đổi về 7 hoặc 8 ngày kém 0,2–0,4 điểm trong phép thử.

**Kết quả:**

- Giao theo dòng đơn 98,6% → 98,9%: SKU duy nhất giao tốt lên, dù nhu cầu tăng 6,6%. [game]
- Biến động nhu cầu 0,44 → 0,61. Hàng hủy 0,6% → 2,0%; tồn 3,2 → 3,0 tuần (€59.951 → €58.961). [game]
- Số mẻ 16,2 → 20,7 lô/round. [game / suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Orange PET: production interval (ngày): 8 thay vì 6 | +0,04 | +€540 | −0,10 / −0,12 / −0,10 | Thưởng/phạt SAVE −€5.679; Tồn kho (vốn) −€4.811; Transparant (PET) −€4.447; Thưởng/phạt Convi −€2.470; Squeeze (Orange) −€2.447 |
| Orange PET: safety stock TP (tuần): 2 thay vì 2,1 | −0,02 | −€239 | +0,02 / +0,04 / +0,02 | Tồn kho (vốn) +€1.953; Thưởng/phạt SAVE +€845; Thưởng/phạt Convi +€841; Transparant (PET) +€563 |

**Rút kinh nghiệm:**

- Lấy đây làm mẫu cho các SKU Heavy: rút chu kỳ, không cắt đệm.
- Model đang đoán mã này thấp hơn thật 2,6 điểm. Đừng tăng đệm thêm vì model lo hộ.

#### C-power PET: giữ interval 15 ngày, safety stock 2,7 → 2 tuần

**Chấm: SAI.** Bằng chứng rõ nhất rằng cắt đệm làm tụt giao hàng: nhu cầu không giật thêm mà giao vẫn rơi.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Production interval | 15 ngày | 15 ngày (giữ) |
| Safety stock TP | 2,7 tuần | 2 tuần |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Hứa shelf life 72% thì hàng chỉ được già tối đa 5,6 tuần. Đệm 2,7 cộng chu kỳ 3 tuần là 5,7: phải hạ, nhưng chỉ cần xuống 2,6. Đội hạ hẳn về 2.
- Rút chu kỳ xuống 10–11 ngày bị loại vì cần 2 mẻ trộn dưới mức tối thiểu 8.000 L.

**Kết quả:**

- Giao theo dòng đơn 98,0% → 95,6%. Riêng SAVE 96,2% → 93,7%, tụt 2,5 điểm, nhiều nhất trong 6 SKU. [game]
- Biến động nhu cầu gần như không đổi (0,57 → 0,60). Vậy thủ phạm chính nhiều khả năng là phần đệm bị cắt. [suy luận]
- Hàng hủy 7,3% → 7,6%: cắt đệm cũng không giảm được hủy. Tồn 4,0 → 3,3 tuần (€11.827 → €10.046). [game / suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| C-power PET: safety stock TP (tuần): 2,7 thay vì 2 | −0,08 | −€3.612 | −0,06 / −0,16 / −0,06 | Thưởng/phạt SAVE −€3.487; Thưởng/phạt Convi −€3.027; Tồn kho (vốn) −€2.093; Transparant (PET) −€816; Costs of scrap −€644 |

**Rút kinh nghiệm:**

- Tiết kiệm €1.781 vốn tồn, đổi lấy cú tụt lớn nhất của SAVE. Nếu còn hứa 72% và chạy 15 ngày thì đặt được tối đa 2,6 tuần.
- Model mới cũng cho ô này là lỗ, dù nhẹ.

#### Mango PET: giữ interval 10 ngày, safety stock 2,4 → 2 tuần

**Chấm: SAI.** Dư đệm của R1 là dư khi Light, không phải khi Heavy.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Production interval | 10 ngày | 10 ngày (giữ) |
| Safety stock TP | 2,4 tuần | 2 tuần |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Cùng nhóm giảm tồn thành phẩm. R1 mã này giao 98,9%, nên được coi là dư đệm.
- Ghi chép không có lý do riêng cho con số 2,0.

**Kết quả:**

- Giao theo dòng đơn 98,9% → 97,2%. Riêng SAVE 97,3% → 95,3%, tụt 2,0 điểm. [game]
- Biến động nhu cầu 0,51 → 0,65. Hàng hủy 2,3% → 3,5%; tồn 3,7 → 3,1 tuần (€25.684 → €21.976). [game / suy luận]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Mango PET: safety stock TP (tuần): 2,4 thay vì 2 | +0,01 | −€545 | −0,04 / −0,11 / −0,04 | Tồn kho (vốn) −€3.172; Thưởng/phạt SAVE −€2.405; Thưởng/phạt Convi −€2.338; Transparant (PET) −€1.246; Costs of scrap −€751 |

**Rút kinh nghiệm:**

- Tiết kiệm €3.708 vốn tồn. Trả về khoảng 2,4 tuần nếu R3 còn Heavy.

#### Cam: safety stock 4 → 4,8 tuần, giữ lot 0,5 tuần

**Chấm: ĐÚNG.** Tốn €24.719 vốn và €6.440 thuê bồn, đổi lấy cam không đứt dù NCC trễ gần 30%.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Safety stock NL | 4 tuần | 4,8 tuần |
| Lot size | 0,5 tuần | 0,5 tuần (giữ) |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Đi kèm việc hạ cam kết Squeeze: NCC giao kém hơn thì mình giữ nhiều hơn.
- 6 SKU đều dùng cam, thiếu là dừng cả nhà máy. Hạ xuống 4,2 kém 0,49 ROBUST.

**Kết quả:**

- Tồn cam 3,7 → 4,5 tuần, giá trị €82.361 → €107.080. [game]
- Đủ hàng 99,7% → 100,0%. [game]
- Thuê bồn ngoài €27.627 → €34.067. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Orange: safety stock NL (tuần): 4 thay vì 4,8 | +0,72 | +€31.937 | +0,48 / +0,50 / +0,48 | Thưởng/phạt SAVE +€26.084; Tồn kho (vốn) +€18.489; Thưởng/phạt Convi +€10.621; Outsourcing tank yard +€3.576; Thưởng/phạt Super +€1.526 |

**Rút kinh nghiệm:**

- Khoản này kéo hạng phòng SC xuống (hạng chấm bằng giá trị tồn) nhưng ROI cả đội cần nó.
- Cam đặt kiểu lot 0,5 tuần, bồn nhỏ, vẫn hợp lý.

#### Pack: safety stock 2,1 → 3,1 tuần, giữ lot 1,2 tuần

**Chấm: ĐÚNG.** Thêm €5.416 vốn, không bao giờ thiếu.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Safety stock NL | 2,1 tuần | 3,1 tuần |
| Lot size | 1,2 tuần | 1,2 tuần (giữ) |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Bù cho Tight hạ cam kết 82%. Bao bì 1L rẻ và gọn nên đệm thêm gần như không tốn.

**Kết quả:**

- Tồn 3,5 → 4,4 tuần, giá trị €16.698 → €22.114. [game]
- Đủ hàng 100,0%. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Pack: safety stock NL (tuần): 2,1 thay vì 3,1 | +0,14 | +€6.652 | +0,15 / −0,00 / +0,15 | Thưởng/phạt SAVE +€7.845; Tồn kho (vốn) +€5.211 |

**Rút kinh nghiệm:**

- Đủ 100% hai round liền: có thể hạ nhẹ về 2,6–2,8 để thử, nếu không hạ cam kết thêm.

#### PET: giữ safety stock 1,4 tuần, lot 0,3 → 0,1 tuần

**Chấm: HÒA.** Tồn giảm €2.286 nhưng thêm 12 chuyến phải nhận và kiểm. Phần lớn khoản lời model báo là mức giao tăng, mà game không cho thấy.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Safety stock NL | 1,4 tuần | 1,4 tuần (giữ) |
| Lot size | 0,3 tuần | 0,1 tuần |

**Vì sao chọn (theo ghi chép lúc nộp):**

- PET cồng kềnh nhất. Một xe đầy khoảng 0,15 tuần, nên lúc nộp đội nghĩ đặt 0,1 là mỗi lần đúng một xe: vẫn được giá xe đầy, tồn ít nhất.
- Đi kèm kho NL 400 chỗ. Lot 0,4 kém 0,52 ROBUST.

**Kết quả:**

- Tồn 1,6 → 1,3 tuần (€20.069 → €17.783); đủ hàng 99,9%. [game]
- Số lần giao 27,1 → 39,1; cỡ đơn 238.895 → 184.442 chai. [game]
- Đội đoán sai cỡ đơn: mỗi lần giao thật khoảng 6 xe, bằng hai phần ba lượng mua một tuần, không phải một xe. [suy luận]
- Mỗi lần giao thêm là 1 giờ nhận hàng, cộng 2 giờ kiểm vì R2 bật kiểm Transparant. [luật]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| PET: lot size (tuần): 0,3 thay vì 0,1 | +0,20 | +€7.289 | +0,06 / +0,14 / +0,06 | Thưởng/phạt SAVE +€3.184; Thưởng/phạt Convi +€3.028; Inbound flexible manpower −€1.186; Overflow raw materials warehouse −€1.007; Transparant (PET) +€720 |

**Rút kinh nghiệm:**

- Lot nhỏ và bật kiểm cộng dồn: 39 chuyến × 3 giờ. Nếu R3 còn kiểm PET, thử lot 0,2.

#### Xoài và Vitamin C: xoài 4,6 → 4 tuần; Vitamin C 4,4 → 5 tuần, lot 2,1 → 2

**Chấm: ĐÚNG.** Hai ô nhỏ, đi đúng hướng.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Mango: safety stock / lot | 4,6 / 2,6 tuần | 4 / 2,6 tuần |
| Vitamin C: safety stock / lot | 4,4 / 2,1 tuần | 5 / 2 tuần |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Xoài: Bio Mango giữ hẹn 96,7% và R1 đủ 100%, nên bớt đệm.
- Vitamin C: R1 chỉ đủ 98,1%, lại hạ cam kết, nên thêm đệm và rút lot cho về đều hơn.

**Kết quả:**

- Xoài: đủ 100,0%, tồn €25.956 → €27.622: tiền tồn không giảm vì tiêu thụ và cỡ lô tăng. [game]
- Vitamin C: đủ 98,1% → 98,4%, tồn €10.461 → €11.930. [game]

**Đổi riêng ô này thì sao [model]** (dấu + = mức đã chọn ở R2 tốt hơn):

| Phương án kia | ROI (điểm) | Operating profit | SL khách đổi (Super / Convi / SAVE, điểm) | Dòng tiền đổi nhiều nhất |
|---|---|---|---|---|
| Mango: safety stock NL (tuần): 4,6 thay vì 4 | −0,01 | −€1.204 | −0,02 / −0,01 / −0,02 | Tồn kho (vốn) −€2.598; Thưởng/phạt SAVE −€1.218 |
| Vitamin C: safety stock NL (tuần): 4,4 thay vì 5 | +0,04 | +€1.661 | +0,03 / +0,02 / +0,03 | Thưởng/phạt SAVE +€1.360; Tồn kho (vốn) +€1.181 |
| Vitamin C: lot size (tuần): 2,1 thay vì 2 | +0,14 | +€4.684 | +0,08 / +0,06 / +0,08 | Thưởng/phạt SAVE +€4.343; Thưởng/phạt Convi +€1.357; Tồn kho (vốn) −€930; C Plus Plus (Vitamin C) +€556 |

**Rút kinh nghiệm:**

- Vitamin C vẫn là nguyên liệu hở nhất. Thêm nửa tuần đệm chỉ tốn khoảng €1.000 vốn [model].

#### Giữ frozen period 3 tuần

**Chấm: CHƯA CHẤM ĐƯỢC.** Chưa ai biết 3 tuần có phải mức tốt.

| Ô trong game | Round 1 | Round 2 |
|---|---|---|
| Frozen period | 3 tuần | 3 tuần (giữ) |

**Vì sao chọn (theo ghi chép lúc nộp):**

- Model chưa mô hình ô này đủ tốt để dám đổi. Mọi chu kỳ sản xuất đều dưới 15 ngày nên không vướng.

**Kết quả:**

- Không có đối chứng: ba round liền đều 3 tuần. [game]
- Kế hoạch bị khóa 3 tuần trong khi đơn có tuần gấp 3,5 lần bình thường: nhiều khả năng sản xuất không kịp phản ứng. [suy luận, chưa kiểm]

**Rút kinh nghiệm:**

- Đọc Info Center R3 về frozen period trước khi quyết. Đây là ô ít hiểu nhất của phòng SC.

## 8. Model: đã sửa gì, còn sai gì

### Model tính ROI như thế nào

Mỗi lần sửa một ô, cả chuỗi này chạy lại.

1. **Nhu cầu**: lượng gốc từng khách × sản phẩm, cộng phần bán thêm do khuyến mãi. Forecast lệch thì tồn và đặt hàng lệch theo.
2. **Nguyên liệu**: safety stock, lot size, trade unit, độ đúng hẹn NCC → tồn, số chuyến, xác suất thiếu.
3. **Dây chuyền**: production interval → số lô → giờ đổi hàng; cộng giờ chạy, hỏng, bảo trì so với giờ ca → tỷ lệ đạt kế hoạch.
4. **Giao hàng**: safety stock TP + đạt kế hoạch + thiếu nguyên liệu → mức giao từng sản phẩm → trung bình theo dòng đơn ra mức giao từng khách.
5. **Doanh thu**: giá theo contract index. Giao thiếu so với hứa thì giá tụt gấp đôi, giao dư được cộng một nửa.
6. **Kho và hàng hủy**: diễn lại 130 ngày để ra ngày đỉnh, tràn, thời vụ; tuổi hàng so với shelf life hứa → hủy.
7. **Tài chính**: cộng từng dòng lãi lỗ và vốn → ROI.

> Model neo vào số Round 0: không đổi gì thì ra đúng Round 0. Nó tính phần **chênh** do quyết định, nên càng xa Round 0 càng dễ lệch.

### Lần này sửa thêm 4 lỗi, tổng sai số giảm một phần tư

Cộng 5 luật đã bật hôm 19/12.

**Tổng độ lệch tuyệt đối mọi dòng tiền so với game (nghìn €) [model]**

|  | Trước 22/12 | Sau 22/12 |
|---|---|---|
| Thử nghiệm R1 | 21,8 | 21,3 |
| Thử nghiệm R2 | 56,9 | 49,9 |
| Chính thức R1 | 121,2 | 74,4 |
| Chính thức R2 | 153,1 | 117,3 |

Cộng 4 round: €353.124 → €262.877.

| Round | ROI game | ROI model trước | ROI model sau | Lệch trước → sau (điểm) |
|---|---|---|---|---|
| Thử nghiệm R1 | 5,04% | 5,40% | 5,31% | +0,36 → +0,27 |
| Thử nghiệm R2 | 9,17% | 9,57% | 9,89% | +0,40 → +0,72 |
| Chính thức R1 | 22,53% | 20,77% | 21,37% | −1,76 → −1,16 |
| Chính thức R2 | 29,38% | 28,02% | 30,04% | −1,36 → +0,66 |

Dùng số NCC thật. Thử nghiệm R2 lệch hơn trước một chút (0,40 → 0,72): cái giá phải trả, ghi ra để biết.

| Lỗi | Sai thế nào | Bằng chứng | Sửa |
|---|---|---|---|
| Tồn kho TP theo ngày quá phẳng | Đoán trung bình đúng nhưng không có ngày đỉnh, nên báo tràn kho thấp 4–6 lần | Dao động ngày: game 261 và 312 pallet, model 159 và 142 (R1, R2) | Hệ số lô: mũ 1 → 0,5. Lệch tràn kho R2 −€15.913 → −€5.326 |
| Hàng hủy đoán quá cao | Rút chu kỳ sản xuất làm hàng tươi hơn mức model tin | Từng sản phẩm, 4 round | Mũ 0,35 → 0,5. Lệch scrap R2 +€11.235 → +€3.950 |
| Tồn nguyên liệu không hụt khi NCC trễ | NCC trễ thì đệm bị ăn bớt, model vẫn tính đủ | 20 điểm đo: 5 nguyên liệu × 4 round | Thêm hệ số 0,4. Dữ liệu gợi ý 0,75 nhưng mức đó làm round khác xấu đi |
| Giờ đổi hàng bị coi như máy hỏng | Đổi hàng nằm trong kế hoạch, không phá kế hoạch như hỏng máy | R1 → R2 đổi hàng tăng 9,5 → 14,9 giờ mà đạt kế hoạch vẫn 94,0 → 94,3% | Trọng số 1 → 0,75 |

### Năm luật tìm ra từ số Round 2, đã bật từ 19/12

| Luật | Bằng chứng | Trước đây model làm gì | Lệch ở R2 |
|---|---|---|---|
| Mức giao của khách = trung bình theo **dòng đơn** | 6 round, sai số 1,22 → 0,27 điểm | Tính theo số chai, nên mã lớn che mã nhỏ | Báo SAVE 97,3% thay vì 95,0% |
| Other = €67.750 + 3% × doanh thu hợp đồng | 6 round, lệch không quá €0,3 | Giữ nguyên số R0 | €21.914 |
| Điện = €0,030 × số lít | 6 round, 3 dây chuyền, lệch không quá 0,3% | Tính theo giờ chạy | €26.583 |
| Kiểm hàng = 2 giờ × €42 × số lần giao | 2 round, lệch không quá €2 | Không có dòng này | €5.403 |
| Heavy cho khách "value for money" bán thêm 8–11% | 9 cặp khách × sản phẩm | Đoán 7,0–8,9% | Doanh thu thiếu khoảng €71.000 |

### Model còn sai ở đâu, và khi đọc số phải cộng trừ thế nào

| Chỗ sai | R1 (model − game) | R2 (model − game) | Khi dùng cho R3 |
|---|---|---|---|
| ROI | −1,16 điểm | +0,66 điểm | Đây là độ lệch khi đã biết kết quả. Dự báo trước khi nộp phải chừa 3–4 điểm, xem bảng dưới |
| Mức giao Convi | −1,2 điểm | −1,5 điểm | Cộng khoảng 1,3 điểm rồi mới chọn mức hứa |
| Mức giao SAVE | −0,3 điểm | +0,2 điểm | Khớp, nhưng vẫn chừa nửa điểm khi hứa |
| Đạt kế hoạch sản xuất | −2,1 điểm | −3,7 điểm | Model bi quan. Đừng thêm ca chỉ vì con số này |
| Tiền mua nguyên liệu | −€1.395 | −€19.877 | Heavy thì model mua thiếu: cộng thêm 1–2% |
| Thời vụ kho TP | +€8.305 | −€10.322 | Ngược chiều hai round, chưa hiểu. Đừng tin số này |
| Thời vụ kho NL | −€6.216 | −€6.850 | Luôn thiếu: cộng khoảng €6.500 |
| Hàng hủy | +€10.860 | +€3.950 | Hơi cao |

Dùng số NCC thật. [model]

**Dự báo trước khi nộp thì lệch lớn hơn nhiều**

| Round chính thức | Model báo lúc nộp | Game ra | Lệch |
|---|---|---|---|
| R1 | 18,44% | 22,53% | −4,09 điểm |
| R2 | 32,25% | 29,38% | +2,87 điểm |

Mới có hai lần và ngược chiều nhau. Bước nhảy R1 → R2: game +6,85 điểm, model trước 22/12 +7,25, model sau 22/12 +8,67. Tức là bản mới khớp từng round hơn nhưng đoán bước nhảy kém hơn. So phương án R3 thì nên chạy cả hai bản và chọn phương án thắng ở cả hai.

**Thứ model chưa có, nên quyết định phải tự nghĩ thêm**

- Khuyến mãi Heavy làm đơn giật mạnh hơn. Mới có một round Heavy nên chưa đủ bằng chứng để đưa vào.
- Pack và PET bị loại nhiều hơn từ R2, do kiểm hàng hoặc do dung sai Narrow của TopSpeed 1: hai thứ đổi cùng lúc nên chưa tách được.
- Số lần giao PET thật (39) cao hơn model.
- Frozen period, và đơn dồn vào một tuần.
- Số lô thật ít hơn lý thuyết khi chu kỳ sản xuất rất ngắn.

### Đã thử nhưng không giữ

- Hệ số tồn nguyên liệu 0,75 (khớp dữ liệu nhất): làm tràn kho NL thử nghiệm R1 và vốn tồn chính thức R2 lệch hơn, nên lấy 0,4.
- Trọng số đổi hàng 0,5 hoặc 0,25: đạt kế hoạch khớp hơn nữa nhưng SL khách vọt cao hơn thật.
- Trọng số bảo trì 0,75: không cải thiện gì. Trọng số tăng ca 2: SL và ROI lệch xa hơn.
- Dao động giờ công kho theo mũ như tồn kho: thời vụ xuất hàng chính thức R1 tệ hơn.
- Hệ số deadline 0,0028 cho vòng chính thức: hóa ra chỉ bù cho lỗi gộp SL theo số chai.
- CV nhu cầu ×1,27 khi Heavy: mới có một round Heavy, chưa đủ bằng chứng.

### Bài học và cơ hội (ý kiến của Claude)

#### Mười điều rút ra cho Round 3

Đây là bài học, chưa phải kế hoạch: chưa có file dữ liệu R3.

1. **Mức hứa giao là ô nhạy nhất.** Phạt nặng gấp 4 thưởng, nên phân vân thì hứa thấp một nấc. SAVE hứa 96 chỉ khi chắc giao trên 95,7%.
2. **Bật Heavy thì không cắt tồn đệm.** Sales bấm khuyến mãi thì Supply Chain phải được báo trước khi chốt safety stock.
3. **Mã nhỏ quan trọng ngang mã lớn** trong mức giao của khách. Thêm đệm cho mã nhỏ rẻ nhất.
4. **Mẫu chạy tốt là Orange PET**: rút chu kỳ, giữ đệm.
5. **Giữ TopSpeed 1, 4 ca, SMED, tăng tốc, bảo trì nhẹ, training.** Gói này đã đứng đầu dải.
6. **NCC đã xuống 72–79% đúng hẹn.** Đừng hạ cam kết tiếp; PET đáng thử nâng lại.
7. **Kho tính tiền theo ngày đỉnh.** Muốn giảm tiền kho thì giảm đỉnh, đừng chỉnh vài chục chỗ.
8. **Bán thêm €100 thì mất €3 vào Other** và €0,03 tiền điện mỗi lít. Tính lãi khuyến mãi phải trừ hai khoản này.
9. **Hạng từng phòng không phải ROI.** Purchasing hạng 2 và Supply Chain hạng 63 cùng nằm trong một bộ quyết định ăn khớp nhau.
10. **Sai lệch model lặp lại hai round thì phải trừ vào quyết định**, không chỉ ghi chú.

#### Cơ hội còn lại, và thứ chưa biết

| Cơ hội | Cỡ khoảng | Chắc tới đâu |
|---|---|---|
| Chọn đúng mức hứa ba khách | €36.863, gần 1 điểm ROI | Luật chắc; mức giao thật thì phải đoán |
| Trả đệm bốn mã về mức R1 | SAVE có thể giao khoảng 96,2%, tránh phạt €53.581 | Cận trên. Model thấy ít hơn nhiều |
| Tự thổi chai PET (lựa chọn mới trong Inbox) | Nửa tiền vật tư PET là €104.310, khoảng 2,8 điểm ROI trước chi phí | Thiếu dữ liệu: chưa có phí máy, vốn, công suất |
| Doanh thu kém đầu dải | €261.015 | Chưa biết các đội kia làm cách nào |
| Deadline SAVE 20.00 → 17.00 | thiếu dữ liệu | Chưa từng thử ở vòng chính thức |
| Frozen period khác 3 tuần | thiếu dữ liệu | Chưa từng thử |

Các lựa chọn khác Inbox nhắc tới mà chưa có số: VMI cho khách, MCC, supplier development, VMI với NCC, promotion horizon, thuê ngoài kho thành phẩm. Chờ file R3.

## 9. Câu hỏi cho Gemini

**Chung**

1. Vì sao ROI R2 là 29,38% mà không phải 31% trở lên? Xếp hạng nguyên nhân bằng điểm ROI, kèm phép tính.
2. Trong bảng điểm ở mục 6, quyết định nào Claude chấm sai? Nêu bằng chứng ngược.

**Purchasing**

3. Hạ cam kết NCC có thật sự lời không, khi tính cả safety stock phải tăng, bồn chứa thuê thêm và số lần giao? Tính cho từng NCC.
4. Tỷ lệ bị loại Pack và PET tăng là do bật kiểm hàng, do hạ cam kết, hay do cả hai? Dữ liệu ở mục 4 và 7 phân biệt được tới đâu?

**Operations**

5. TopSpeed 1 thắng nhờ bao bì High, nhờ kiểm hàng, hay chỉ nhờ may? Phép thử rẻ nhất để tách hai cái là gì?
6. Thời vụ kho thành phẩm tăng €11.368 dù khách đã nhận nguyên pallet. Dùng nhu cầu tuần và tồn theo ngày để giải thích.

**Sales**

7. Kiểm lại ngưỡng hòa vốn 95,67% giữa hứa 95 và 96 cho SAVE. Với độ bất định của SL thật (bạn ước bao nhiêu, dựa vào đâu), mức hứa nào có kỳ vọng tốt nhất?
8. Heavy cho SAVE có còn lời khi tính cả biến động nhu cầu tăng, tiền phạt, hàng hủy và kho đỉnh?

**Supply Chain**

9. Bốn SKU bị cắt safety stock đều giao tụt. Bao nhiêu phần do cắt đệm, bao nhiêu do nhu cầu giật mạnh hơn? C-power PET (CV gần như không đổi) nói lên điều gì? Vì sao model chỉ thấy tác động nhỏ?
10. Orange 1L được thêm đệm và rút chu kỳ mà vẫn tụt. Đệm bao nhiêu mới chịu được tuần 21, và có đáng tiền không?
11. Frozen period 3 tuần có phải thủ phạm giấu mặt không?

**Model**

12. Công thức 7 (thiếu thành phẩm) giữ CV của R0. Đề xuất cách đưa biến động do Heavy vào mà không khớp đuổi một điểm dữ liệu.
13. Vì sao thời vụ kho TP lệch ngược chiều giữa R1 và R2? Đề xuất cơ chế và cách kiểm bằng số có sẵn.
14. SL ba SKU PET của model thấp hơn game. Công thức nào ở mục 2 đáng nghi nhất?
15. Còn luật ẩn nào có thể rút ra từ số R0, R1, R2 như Other và Điện không? Nếu có, nêu công thức và sai số từng round.

## 10. Cách trả lời

1. **Tóm tắt**: 5 dòng, kết luận trước.
2. **Từng phòng một**, theo thứ tự Purchasing, Operations, Sales, Supply Chain. Mỗi quyết định một dòng trong bảng: ô và giá trị | vì sao ra kết quả đó | € và điểm ROI, ghi nguồn | đúng / sai / chưa rõ | độ chắc (cao, vừa, thấp) | bài học.
3. **Chỗ không đồng ý với Claude**: trích câu gốc, nêu lý do và số.
4. **Lỗi model**: triệu chứng | cơ chế | sửa đề xuất | kiểm bằng số nào | rủi ro làm hỏng round khác.
5. **Thứ cần đo ở Round 3**, xếp theo giá trị thông tin.
6. **Danh sách "thiếu dữ liệu"**.
