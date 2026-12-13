# 02 · Model TFC — ROI đến từ đâu và khi nào dễ sai

**VSCC 2027 · 12/12/2026 · Commit `9a40523f8940c66d5c7829d8e879491e59da175d`**

Đã đọc [01_boi_canh.md](01_boi_canh.md) trước. Bản chính tại máy là `766239d`, chưa có `OFFICIAL_R2`. Tôi dùng bản sao tạm trong `review/codex/` cùng commit với báo cáo 01. Mọi số dòng dưới đây thuộc [bản 9a40523](https://github.com/zZokkaZz/TFC-what-if-simulator/tree/9a40523f8940c66d5c7829d8e879491e59da175d). Tên file TypeScript mặc định thuộc `src/model/`. Ký hiệu § chỉ mục của `ASSUMPTIONS.md`.

## Đọc nhanh cho CEO

Xem mục F để kiểm 5 phương án và chạy lại JSON. Mục D tách sai số lúc nộp khỏi sai số sau hiệu chỉnh.

- **Mốc chạy thử là 22,39%.** Đây là ROI model của bộ đang nhập R2 chính thức. Nó dùng lại quyết định R1 và số nhà cung cấp (NCC) R1. Game R1 đạt **22,53%**. Repo chưa có kết quả game R2 chính thức.
- **Hứa SAVE 98% dễ làm đổi lựa chọn.** ROI chính tăng 2,39 điểm. ROI thận trọng giảm 0,71 điểm. Khi cho mức phục vụ của mọi SKU cùng trượt 2 điểm, giữ lời hứa 92% thắng 0,56 điểm ROI.
- **Giảm còn 3 ca** tăng 0,88 điểm ở model chính và 1,23 điểm ở model thận trọng. Đổi lại, tăng ca từ 1,43 lên 6,69 giờ/tuần và mức phục vụ giảm ở cả 6 SKU.
- **Hạ forecast 10% cho Orange 1L** làm ROI tăng 0,10 điểm dù lợi nhuận giảm €2.443. Vốn giảm nhanh hơn. Cần xem cả tiền lãi và vốn trước khi chốt.
- **Rủi ro lớn nhất trong kiểm tra đầu vào** là giữ CI cũ khi đàm phán lại. Với Pack 100%, riêng việc dùng CI 0,9692 thay cho 3,0202 làm chênh khoảng 7,00 điểm ROI.
- **169/169 test đạt** ở 8 bộ được yêu cầu. Trước khi hiệu chỉnh, sai số dự báo lúc nộp của 3 vòng lần lượt là −0,75, +1,37 và −4,09 điểm. Không dùng ngưỡng test ±0,5 điểm làm khoảng tin cậy cho vòng mới.

Quy ước chung là 1 điểm ROI = 1 điểm phần trăm. Số tiền làm tròn tới €1. Hiệu số tính trước khi làm tròn. OP là lợi nhuận hoạt động. CI là chỉ số hợp đồng. SL là tỷ lệ phục vụ. SS là tồn an toàn. NL và TP là nguyên liệu và thành phẩm.

## A. Luồng tính và các mối nối giữa 4 VP

```text
Bộ dữ liệu R0 cùng cuộc thi → hiệu chỉnh R0 → Ops và Purchasing gốc
Quyết định 4 VP → Sales tính nhu cầu → Forecast quy đổi SS, lot
      ↓
Ops tính mẻ, máy, ca ← điều khoản Purchasing và thông số NCC
      ↕  Supply Chain tính lượng NL theo BOM, xác suất thiếu và độ sẵn có
Ops tính bám kế hoạch, tải kho, tăng ca, chi phí
      ↓
Supply Chain tính lượng tồn, SL, quá hạn → nếu khác R0, bù sản xuất 1 lần
      ├─ Ops thô → neo Ops theo sheet → Finance tính sơ bộ giá thành
      ├─ SL → Sales tính CI, thưởng/phạt, doanh thu và phải thu
      └─ Lượng NL + doanh thu → Purchasing tính giá mua, cước, phải trả
                            ↓
Giá mua và giá thành → định giá lại tồn, hao hụt khởi động
                            ↓
Finance cộng từng dòng → OP / Investment → ROI chính
SL thận trọng → chạy lại Sales → thay chênh lệch doanh thu → ROI thận trọng
                            ↓
App / eval gọi riêng KPI, điểm phòng và cảnh báo chéo
```

| Nút và file và dòng | Đầu vào → phép tính → đầu ra | Ai dùng tiếp |
|---|---|---|
| Điểm bắt đầu · `scripts/eval.ts:43–97`, `officialR2.ts:15–71` | R0 chính thức cung cấp dữ liệu nền. Nạp máy, kho, hợp đồng, forecast R2. NCC cùng tên lấy reliability và rejection R1. Mỗi patch được ghép vào bản sao riêng của mốc R2. | Cả 4 VP. Đổi điều khoản bằng CLI có thể tự gỡ CI và tính lại reliability. |
| Hiệu chỉnh · `simulate.ts:19–66`, `calibration.ts:50–122` | Nhu cầu, bao bì, tồn, giờ máy và P&L R0 → hệ số sản lượng, cỡ đơn, chuỗi 130 ngày, độ biến động tải và năng suất thời vụ. Lưu kết quả theo dữ liệu, giả định và chữ ký hệ số. | Mẫu số để đo thay đổi của Ops, SC và Purchasing. |
| Sales → nhu cầu · `sales.ts:198–264`, `forecast.ts:67–108` | Khuyến mãi và danh mục quyết định nhu cầu. Forecast quy đổi SS và lô theo tỷ lệ dự báo/nhu cầu. NL gộp theo định mức vật tư (BOM). Khách khó nhất quyết định hạn tuổi từng SKU. | Ops nhận lượng cần làm, SC nhận SS hiệu dụng, kho nhận số pallet và dòng đơn. |
| Ops → máy · `machines.ts:8–48`, `ops.ts:116–200,241–257` | Gán SKU cho tối đa 3 dây chuyền và 3 máy trộn khác tên. Chu kỳ P ngày → 5/P mẻ/tuần khi có cầu. Chia theo dung tích tối đa và ép tối thiểu. Tính giờ chạy, đổi sản phẩm, hỏng, bảo trì, tăng ca và thuê ngoài. | SC nhận năng lực theo SKU. Finance nhận chi phí, số người và vốn máy, kể cả máy nhàn rỗi. |
| Purchasing → SC → Ops · `purchasing.ts:112–185`, `supplyChain.ts:52–87,155–203`, `ops.ts:206–238` | NCC, thời gian giao, cửa sổ giao, tỷ lệ loại, SS và lô → nhu cầu mua, số chuyến, xác suất thiếu. Mức sẵn có tốt lên theo tỷ lệ, xấu đi theo chênh lệch. Tích độ sẵn có các NL cần dùng × mức đáp ứng của dây chuyền = độ bám kế hoạch SKU. | Ops bình quân theo số mẻ. SC tính thiếu TP. Purchasing tính tiền hàng. |
| Ops → kho · `ops.ts:265–343,358–456,476–551` | Lô, đơn, kiểm hàng, picking, thời gian nhập, FTE và chỗ pallet → giờ công, tồn mỗi ngày, tràn kho, bồn, thuê người. Các đỉnh được co giãn từ 130 ngày R0. | Finance nhận chi phí trực tiếp và gián tiếp. |
| SC → Sales và Ops · `supplyChain.ts:207–282,291–302,310–474`, `simulate.ts:66–83` | Độ lệch chuẩn nhu cầu, SS, chu kỳ, tuổi tối đa và bám kế hoạch → SL theo đơn vị và dòng đơn, tồn, hàng quá hạn. Nếu tỷ lệ hủy đổi, chạy lại Ops và SC đúng 1 lượt với hệ số từng SKU bằng `max(0,5, 1 + hủy mới − hủy R0)`. | Vòng bù đổi cả mua NL, giờ máy, kho và SL. Giao diện trả lại số tuần SS do người dùng nhập. |
| Neo Ops · `simulate.ts:85`, `anchor.ts:9–14,34–67,79–147` | Số hiển thị thường bằng `sheet × thô / thô gốc`. Nếu gốc xấp xỉ 0 thì cộng chênh lệch. Bám kế hoạch cộng chênh lệch và chặn trong 0–100%. Kho có sàn cho thời vụ và tràn kho. | Finance nhận Ops đã neo. SC đã dùng Ops thô ở lượt trên. |
| Sales → Finance · `sales.ts:312–330,341–460,467–483,493–519`, `ciLookup.ts:21–90` | Tra CI theo điều khoản. SL SKU → SL từng khách theo trọng số cầu và hạn chốt đơn. Doanh thu hợp đồng nhân tỷ lệ lượng theo giá và tỷ lệ CI. Doanh thu thực nhận = hợp đồng + thưởng/phạt có dấu. | Finance nhận doanh thu, phải thu và phân phối. Purchasing dùng doanh thu cho KPI chi phí NL. |
| Purchasing → Finance · `ciLookup.ts:94–154`, `purchasing.ts:50–78,196–224,240–345` | CI × giá gốc × lượng mua, neo tiền hàng theo R0, cộng cước. Tách phần NCC phụ, phí duy trì và các chuyến mới. Phải trả theo tuần thanh toán hiệu dụng. | Giá mua vào giá vốn, tồn và phải trả. Reliability, rejection vào KPI. |
| Định giá lại · `simulate.ts:87–116`, `supplyChain.ts:493–534` | Finance chạy sơ bộ để lấy chi phí sản xuất/đơn vị. Tồn NL theo giá mới. Tồn TP tách BOM và phần chi phí còn lại, điều chỉnh sản lượng, giá thành và hao hụt. Hao hụt khởi động đổi theo giá vật tư. | Finance chạy lần cuối. Không cộng hao hụt hiển thị thêm lần nữa vào P&L. |
| Finance → CEO · `finance.ts:67–150,163–170,191–209`, `simulate.ts:116–121` | OP = doanh thu thực nhận − mua NL − sản xuất − gián tiếp. Vốn = tài sản cố định + máy + tồn + vốn thanh toán ròng. ROI = OP/vốn. Kịch bản thận trọng thay SL đơn vị và dòng đơn, tính lại doanh thu, giữ chi phí và vốn. | So thứ hạng ở cả 2 kịch bản. Giảm vốn làm ROI xấu thêm nếu OP âm. |
| KPI và cảnh báo · `kpi.ts:25–156,163–189`, `warnings.ts:38–70,166–191,232–298,387–506` | 13 KPI, điểm 4 phòng và cảnh báo liên phòng. Điểm lần lượt là CI bình quân, chi phí sản xuất và kho/doanh thu, doanh thu thực nhận, giá trị tồn. Cảnh báo tính chênh lệch dòng tiền so với mốc gọi hàm. | `src/ui/App.tsx:37–43,95–99` dùng R0 làm nền. `scripts/eval.ts:112–129` tính Δ so với bộ đang thử và chỉ in cảnh báo đỏ. Các cảnh báo không tự trừ ROI. |

**Hai mốc cần tách.** Số R0 để neo vẫn là −24,14% chính thức hoặc −7,68% trial. Mốc so phương án trong 5 lần thử là +22,385593%. R0 trùng sheet là điều được dựng vào phép tính. Ví dụ sàn tràn kho bằng `max(0, pallet trung bình − sức chứa) × €3 × 130`. Đỉnh và dao động quanh trung bình vẫn phụ thuộc mô hình.

## B. Luật, hệ số và độ nhạy ROI

### B1. Những số nào có thể dùng như định mức

| Nhóm | Giá trị và nguồn | Trạng thái và tác động nếu dùng sai |
|---|---|---|
| Kỳ tính | 26 tuần, 130 ngày làm việc, 5 ngày/tuần, 0,5 năm. `rules.ts:4`, §1 | Luật. Nhân nhầm phí năm thành phí vòng làm chi phí cố định gấp đôi. |
| Kho | €200/chỗ/năm, €3/pallet tràn/ngày. FTE €40.000/năm, 40 giờ/tuần. Thời vụ €42/giờ. `rules.ts:6–12` | Luật. Official R0 kiểm được €100/chỗ và €20.000/FTE mỗi vòng. Chưa biết trần cung thời vụ. |
| Xử lý hàng | NL 1 giờ/dòng nhập, 6 phút/pallet nhận hoặc cấp, 12 phút/bồn cấp, kiểm 2 giờ/dòng. TP 10 phút/dòng, 6 phút/pallet hoặc lớp, 3 phút/thùng. Mỗi kho 4 giờ cố định/ngày. Bồn €25/ngày, €10/nhận, €100/giao. `rules.ts:14–25,34–42` | Luật về đơn giá, ước lượng về số lần. Tác động phí kho và mua ngoài. Đổ IBC 1 giờ chưa dùng. Phân phối €31/pallet không dùng trực tiếp. |
| Dây chuyền | 1–5 ca = 40/80/120/144/168 giờ/tuần. Thuê ngoài sau 168 giờ, hệ số 2. SMED €20.000/năm, tốc độ +10% tốn €30.000/năm. `rules.ts:44–51`, §34,50 | Ca và phí theo game. Thuê ngoài đối chiếu official R0. Số giờ chịu phí là ước lượng. Tool SMED chia 1,3. Model nhân 0,7. |
| Bảo trì và huấn luyện | None/Minimal/Extensive tốn 0/1/3 giờ và giảm hỏng 0/30/50%. Huấn luyện €400/người, sửa nhanh hơn 40%. Hao hụt khởi động tính trên 1 giờ. `rules.ts:52–59` | Định mức game. Số người học = người/ca × ca là giả định. Sai giờ hỏng làm lệch tăng ca và SL. |
| Mua và thanh toán | Phí quản lý vận chuyển 10,5%. Lãi tồn và vốn thanh toán xấp xỉ 7,5%/vòng. `rules.ts:27–32`, §29–30,38–39 | Phí theo game. Lãi được xác minh trên mẫu. Code co theo dòng R0. Bỏ phí làm NCC mới trông rẻ. |
| R2 | Đổi máy €0 phí chuyển. Nguồn phụ tối đa 1/NL cho Orange, Mango, Vitamin C. €40.000/năm/nguồn, tức €20.000/vòng. Đơn phụ bằng 1 tuần kế hoạch. §46,49–50 | Luật. Mức thiếu được cứu, số đơn và trần 90% lượng mua là ước lượng. |

### B2. Đủ 34 hệ số COEFFS

`assumptions.ts:26–337` gắn nhãn **14 đã xác minh** và **20 chưa xác minh**. Trong bảng, **Mẫu** là nhãn đã xác minh ở code. Nó có thể chỉ là hệ số khớp một vòng. **Ước lượng** là chưa xác minh. Số sau tên là dòng khai báo.

Tôi giảm lần lượt từng hệ số trong 25 hệ số khác 0 đi 10% trong bộ nhớ, chạy lại cùng mốc R2 rồi trả về mặc định. Cột Δ ghi thay đổi ROI chính theo điểm. Đây là phép thử độ nhạy do tôi chọn. Nó không gán xác suất hay sai số thực tế cho hệ số. Số 0 chỉ áp dụng tại mốc này. Dấu — chỉ hệ số gốc bằng 0. 8 hệ số CI Sales cuối bảng chỉ hoạt động khi thiếu CI nhập tay và không tra được tổ hợp trong bảng.

| Hệ số · dòng | Mặc định | Trạng thái | Δ điểm | Nguồn và rủi ro |
|---|---:|---|---:|---|
| `outOfRangeFactor` · 27 | 2 | Ước lượng | 0 | §17. Cờ ngoài vùng khi thiếu SL lớn hơn 2 lần R0. Chỉ đổi cảnh báo. |
| `penaltyShortfallExponent` · 36 | 1,25 | Mẫu | 0 | §29. Suy từ F&G và LAND. Mũ phạt dự phòng. Mũ lớn phạt nặng hơn khi thiếu vượt R0. |
| `capacitySlopeB` · 44 | 1,1 | Ước lượng | −0,262 | §42. Mũ phần thiếu do năng lực. Đánh giá quá cao hiệu quả thêm ca sẽ thổi phồng thưởng. |
| `capacitySlopeC` · 53 | 0,55 | Ước lượng | 0 | §42. Dùng mức SL thấp hơn giữa B và C. Khi giảm hệ số 10%, ROI thận trọng đổi −0,186 điểm. |
| `scrapObsoleteElasticity` · 62 | 0,7 | Mẫu | −0,061 | §26. Thử 0,5 và 1 trên trial R1. Mũ lớn làm tiết kiệm phế phẩm có vẻ nhiều hơn khi hủy giảm. |
| `obsoleteAgeSpreadScale` · 70 | 4 | Mẫu | +0,491 | §24. Độ phân tán tuổi tồn R1, so với 3 và 5. Sai cả tỷ lệ hủy, mua bù và chi phí. |
| `fgProtectionSigmaScale` · 79 | 1,1 | Ước lượng | −0,026 | §42. Nhân độ lệch chuẩn trong thời gian cần bảo vệ TP. Sai mức SS có lợi. |
| `forecastBiasWindow` · 88 | 1 | Ước lượng | 0 | §47. Thời gian tích lũy sai lệch forecast. R2 gốc có tỷ lệ 1 nên chưa tác động. Sai khi khuyến mãi, bỏ SKU hoặc chỉnh forecast. |
| `obsoleteSpreadIntervalExp` · 97 | 0,35 | Ước lượng | −0,165 | §42. Độ phân tán tuổi theo chu kỳ. Mũ lớn có thể ưu ái chu kỳ ngắn. |
| `salesBonusRate` · 106 | 0,00675 | Mẫu | 0 | §24. Thưởng bình quân 3 khách trial R1, chỉ dùng khi thiếu đường CI. Có thể thưởng ngay khi vừa đạt. |
| `salesPenaltyCiMultiplier` · 115 | 2 | Mẫu | 0 | §34. Mentor và trial R2. Hệ số càng cao, hứa quá SL càng bất lợi. Mốc đang thưởng cả 3 khách. |
| `salesPenaltyMaxCiDrop` · 124 | 0,3 | Mẫu | 0 | §40. Trần giảm CI suy từ SAVE R0 chính thức. Trần quá thấp che thiệt hại khi thiếu nặng. |
| `salesBonusCiShare` · 133 | 0,5 | Mẫu | −0,545 | §34,42. Tỷ phần tăng CI dùng để thưởng. Official R1 suy ra 0,496 / 0,500 / 0,498. Sai trực tiếp doanh thu. |
| `rmLotDispersionExp` · 142 | 0,5 | Mẫu | −0,034 | §24. Độ dao động ngày theo cỡ đơn, chọn bằng overflow trial R1. Sai tiền tràn và thời vụ. |
| `deliveryWindowSpread` · 151 | 1 | Ước lượng | +0,007 | §27. Cửa sổ giao chia √3, giả sử đều. Sai xác suất thiếu NL. |
| `reliabilityDelaySpread` · 160 | 2,5 | Mẫu | +0,057 | §29. Hiệu chỉnh theo Mango và Pack R2. Hệ số thấp có thể làm NCC giao trễ trông rẻ hơn. |
| `materialSlScale` · 170 | 0,65 | Mẫu | −0,006 | §29. Nhân độ dốc thiếu NL → SL từ 6 SKU. Sai giá trị của SS và đổi NCC. |
| `customerShortageExp` · 180 | 1,7 | Mẫu | −0,331 | §45. Mũ chuyển thiếu SKU sang khách. Test suy ngược bỏ Dominick’s R2. Mũ lớn khuếch đại cải thiện gần đủ hàng. |
| `deadlineShortagePerHour` · 190 | 0,0015 | Ước lượng | +0,084 | §45. Thêm 0,15 điểm thiếu dòng đơn/giờ sau 12h. Ước lượng từ 9 cặp. Sai đánh đổi deadline và CI. |
| `shortagePriorityShare` · 200 | 0 | Mẫu | — | §32. Hiệu chỉnh theo 2 vòng trial. Mặc định 0 nên đổi ưu tiên không đổi ROI. Nên xem riêng khách chịu thiếu. |
| `dualSourcingCoverage` · 210 | 1 | Ước lượng | 0 | §49. Tỷ lệ bù thiếu của NCC phụ nhân reliability. Quá cao sẽ phóng đại lợi ích của nguồn dự phòng. |
| `reliabilityCutFactor` · 220 | 2 | Mẫu | 0 | §29. Trung vị 3 NCC trial khi hạ cam kết. Sai độ giảm giao đúng hẹn, rồi sai SL. |
| `reliabilityRaiseFactor` · 229 | 1 | Ước lượng | 0 | §43. Ước lượng tăng cam kết từ Bio Mango. Số thực nhập tay ưu tiên hơn hệ số. |
| `overtimeDisruptionWeight` · 238 | 1,25 | Ước lượng | −0,012 | §42. Trọng số tăng ca và thuê ngoài. Tác động cả khâu hiệu chỉnh R0 lẫn kịch bản. |
| `fgDailyAmplitudeWeight` · 247 | 1 | Ước lượng | −0,075 | Code dòng 247–255. Dao động ngày của giờ kho TP. Tác động tiền nhân công linh hoạt. |
| `maintenanceDisruptionWeight` · 256 | 1 | Mẫu | +0,010 | §24. Tính giờ bảo trì vào gián đoạn. Nếu quá cao sẽ đánh giá thấp lợi ích bảo trì. |
| `salesCiPerStepTradeUnit` · 265 | 0 | Ước lượng | — | §19. Đơn vị giao nhỏ hơn có thể tăng CI và tăng công soạn hàng. |
| `salesCiPerStepOrderDeadline` · 274 | 0 | Ước lượng | — | §19,45. Deadline muộn có thể tăng CI nhưng giảm SL. |
| `salesCiPerPointServiceLevel` · 283 | 0 | Ước lượng | — | §20,25. Hứa cao có thể tăng giá và phạt. |
| `salesCiPerStepSlType` · 292 | 0 | Ước lượng | — | §20. Đổi đơn vị đo SL có thể đổi mức phạt và giá. |
| `salesCiPerPointShelfLife` · 301 | 0 | Ước lượng | — | §20. Hạn còn lại cao hơn có thể tăng giá và tăng hủy. |
| `salesCiPerWeekPaymentTerm` · 310 | 0 | Ước lượng | — | §20. Kéo dài kỳ thu tiền có thể tăng CI và tăng vốn. |
| `salesCiPerStepPromotion` · 319 | 0 | Ước lượng | — | §20,46. Khuyến mãi mạnh có thể giảm CI dù tăng lượng. |
| `salesCiPerStepPromotionHorizon` · 328 | 0 | Ước lượng | — | §20. Tác động giá của thời gian báo trước chưa đo được. |

### B3. Giả định ngoài COEFFS

| Tên | Giá trị | Nguồn và trạng thái | Vì sao ảnh hưởng ROI |
|---|---|---|---|
| `qualityBreakdownMult`, `inspectionQualityRelief`, `toleranceMult` | High/Middle/Poor = 1/1,25/1,6. Kiểm giảm 50% phần hỏng tăng thêm. Narrow/Middle/Wide = 1,25/1/0,8. | `assumptions.ts:378–381`, §6. Ước lượng, chỉ áp trực tiếp cho Pack và PET. | Quyết định lợi ích của kiểm hàng, chất lượng bao bì và đổi máy. |
| `drumsPerPallet`, `ibcPerPallet` | 4 drum hoặc 1 IBC/chỗ | Dòng 382–383. Giả định 4 trái Inbox official nói 1. §6,39,41. | Có thể tính thiếu 75% số chỗ riêng phần drum trước neo. |
| `overflowMovesPerPallet`, `pickRemainderPallet`, `intakeSmoothingExp` | 1 lượt vào, 0,5 pallet lẻ/dòng, mũ dàn đỉnh 0,5 | Dòng 384–386. Ước lượng từ cách phân bổ công. | Có thể tính thiếu chuyến ra, sai công soạn và đỉnh thuê người. |
| `flexWarnShare`, `capacityMargin` | 50% và 10% | Dòng 387–388. Quy ước cảnh báo và gợi ý. | Không trực tiếp đổi ROI. Chọn sức chứa theo gợi ý vẫn có thể tràn. |
| `prodFactor`, `orderOffsetWeeks` | Official 1,11604. Phần cộng theo tuần cho Pack/PET/Orange/Mango/Vitamin C lần lượt 0,793/0,723/0,674/0,733/0,819. Trial có hệ số sản lượng 1,09348. | `calibration.ts:55–69`. Tính lại từ R0, giả định giữ được qua các vòng. | Phóng đại sản lượng hoặc lô làm tăng tiền mua, tải máy, tồn và số chỗ. |
| `sizeShare`, `breakdownPerRunHour`, `loadCv`, `adherenceK`, `flexProductivity` | Official 1 / 0,14987 / 26,85% / 0,60392 / 1,30008. Trial 1 / 0,17252 / 18,38% / 0,41148 / 1,29900. | `calibration.ts:90–122`. Khớp nội mẫu giờ đổi, hỏng, giờ dư, độ bám kế hoạch và phí linh hoạt. | Dùng nhầm bộ sẽ sai chi phí tăng ca, thiếu TP và thưởng. CV cao vẫn sinh tăng ca dù giờ bình quân dưới giờ ca. |
| Nhu cầu và cỡ đơn | Khuyến mãi None 0%, Light 0,5–1%, Middle 1,5–2%, Heavy 4–5,5%. Forecast bước 5%. Lô NL hiệu dụng có sàn 0,1 tuần khi dự báo lệch. | §20,47–48. Khoảng và bước theo game. Lấy điểm giữa, giữ CV, áp sàn là ước lượng. | Có thể bỏ sót đỉnh cầu. Công thức chỉ làm tròn lên bội số nếu đơn vị mua khác R0. |
| Rủi ro thiếu NL | Thời gian bảo vệ NL = ngày giao/7 + ngày nhập/5. Độ trễ do NCC = 2,5 × (1 − reliability) × min(thời gian bảo vệ, chu kỳ giao). SS gợi ý theo 99%. | `supplyChain.ts:155–203`, §11,27,29. Xấp xỉ chuẩn, coi biến động SKU độc lập. | Bỏ tương quan có thể đánh giá thấp rủi ro thiếu chung. 99% là mục tiêu gợi ý, không đảm bảo SL. |
| Tuổi TP và hủy | Hạn 20 tuần × (1 − yêu cầu cao nhất). Tuổi được xấp xỉ bằng phân bố đều từ SS tới SS + chu kỳ, cộng nhiễu chuẩn. | §18,20,36,42. Hạn theo dữ liệu, mô hình tuổi là ước lượng. | Nếu tuổi tối đa vượt hạn, phần SS dư không còn bảo vệ đủ. Hủy còn tác động lượng mua bù và vốn. |

### B4. Cách đọc đủ 51 mục của ASSUMPTIONS.md

Một mục có thể chứa cả luật, kết quả quan sát và giả định. Các ghi chép có ngày cũ mô tả phiên bản ở thời điểm đó.

| Mục | Phần xác minh được hoặc quyết định triển khai | Phần ước lượng, giới hạn hoặc thay đổi sau đó |
|---|---|---|
| §0–7 | §0,7 đối chiếu dữ liệu. §1 định mức game. | §2 công thức suy ra, §3 phát lại 130 ngày, §4 mức sử dụng, §5 hiệu chỉnh, §6 giả định. Ngày 0 không đưa vào chuỗi. |
| §8–10 | Đồng bộ, kiểm đầu vào và bản dữ liệu. | Quy ước app. Giới hạn mới xem §48,50. |
| §11–14 | Quyết định SC và KPI lấy từ sheet. §12 neo số, §14 dấu tác động của vốn là số học. | Xác suất thiếu, chuyển đổi tuần tồn, điểm VP và phần sản xuất dư do mẻ tối thiểu. |
| §15–17 | Giá hàng và doanh thu hợp đồng cộng thưởng/phạt được đối chiếu. | Cước, giao đúng hẹn và phạt ban đầu đã đổi. Cờ ngoài vùng là quy ước. |
| §18–23 | Định mức picking, hạn dùng, khoảng khuyến mãi và cấu trúc P&L có nguồn. | Mô hình hủy, năng lực, phân phối, quy đổi lô và ưu tiên là xấp xỉ. AR/AP và lãi xem §24,29. |
| §24–29 | R1, R2 trial có kết quả. §25 đo CI. §29 kiểm thời điểm tính phải trả và lãi. | §24,26 hiệu chỉnh nội mẫu. §27 bù 1 lượt và cửa sổ giao. §28 lô và làm tròn. §29 mũ phạt, trễ giao và SL được hiệu chỉnh. |
| §30–33 | §30 kiểm lại R0 official. §31 chọn dữ liệu. | §32 hệ số ưu tiên 0 theo trial. §33 ngưỡng cảnh báo do app chọn. |
| §34–40 | §34 kiểm thưởng/phạt, §36 đối chiếu Info Center, §38 xác nhận phí 10,5%, §40 suy trần phạt từ SAVE. | §35 kịch bản thận trọng, §37 sàn vật lý, §39 tính phần xe lẻ là cách dựng model. Hệ số tăng cam kết §36 đã đổi ở §43. |
| §41–45 | §41 số lúc chốt. §42 có kết quả official R1. §44 xem lại sau vòng. | §42 chọn bộ hệ số trên chính các vòng đã thấy. §43 tăng reliability, §45 giá TP và deadline còn cần vòng kiểm độc lập. |
| §46–50 | §46 bộ đang nhập. §47–48 bước forecast, niêm yết và giới hạn đã thử. §49 luật nguồn phụ và danh mục. §50 các điểm CI và tool giờ máy đã đo. | Sai lệch forecast, phân bổ qua nhiều máy, mất cầu, đơn phụ và khả năng giao thực tế là ước lượng. Chưa có backtest kết quả official R2. |

## C. Các khoản dễ tạo “lợi ảo”

### C1. Bảy dòng giữ nguyên R0 chính thức

Tôi lọc các dòng `!modeled` ở `finance.ts:73–125`. Có 6 chi phí tổng **€522.814** và 1 tài sản **€2.500.000**. Đây là số giữ cố định trong P&L và vốn. Chưa thể coi toàn bộ là sai số.

| Dòng | Số model | Kiểm tra và nguy cơ |
|---|---:|---|
| Energy | €218.537 | Official R1 thật €199.884. Model cao €18.653. Đổi máy, ca hay sản lượng đều không cập nhật. |
| Water | €18.147 | Thật €33.689. Model thấp €15.542 theo hai giá trị in. |
| Other | €176.343 | Thật €179.933. Model thấp €3.590. Ba dòng trên cộng lại chỉ lệch −€479 do bù trừ. |
| Contracted suppliers | €100.000 | Giữ phí nền. Nguồn phụ có dòng riêng. Không mô phỏng việc chấm dứt từng hợp đồng. |
| Outbound order lines và Outbound orders | €1.068 và €8.719 | Khi bỏ SKU, giờ picking thay đổi, 2 khoản quản trị đơn vẫn cố định. |
| Fixed | €2.500.000 | Nhà xưởng giữ nguyên theo kỳ. Vốn máy và vốn lưu động vẫn đổi. |

Đối chiếu bằng `src/data/official/round1_results.json` mục `finance`. Ở mốc vốn €3.632.840, lệch €10.000 OP tương đương khoảng **0,275 điểm ROI** nếu giữ vốn.

### C2. Mô hình còn bỏ qua những gì

| Quyết định dễ bị tối ưu quá tay | Cơ chế bị thiếu | Hậu quả khi đọc ROI |
|---|---|---|
| Thay frozen hoặc ưu tiên khách | `forecast.ts:70,77`, `supplyChain.ts:216` lấy frozen R0. `sales.ts:493–497` trả ngay khi tỷ phần ưu tiên bằng 0. `warnings.ts:280–298,387–405` chỉ báo hoặc thử trường hợp cực đoan. | Chạy riêng frozen 3 → 1 tuần hoặc Proportional → Customer priority đều cho **22,385593%**. Ảnh hưởng thật chưa biết. |
| Hạ chất lượng nước ép, đổi NCC | `ops.ts:26–36,163–181` chỉ nhân hỏng máy theo Pack/PET. `purchasing.ts:134–154` thiếu số thật thì lấy tỷ lệ loại R0 của NL. Chứng nhận và công suất rỗi chủ yếu tạo cảnh báo. | Thử phụ Squeeze High → Poor qua CLI cho CI 0,9521 → 0,9121 và ROI 23,07%. Tỷ lệ loại đổi 0,9% → 1,2% do quay về số nền. Chưa định lượng đầy đủ thiệt hại chất lượng. |
| Mua lô rất lớn, đổi sang bồn | `supplyChain.ts:328–339,427–442` giữ economic weeks, quá hạn NL, bias, floating stock, MAPE và tiền rejects ở các ô tương ứng. Chi tiết hết hàng lấy từ R0. `supplyChain.ts:170,190` vẫn cộng intake cho bồn. | Chiết khấu có thể lấn át rủi ro NL hết hạn chưa tính. Tuần tồn hiển thị không đủ để đánh giá lô. |
| Cắt người, giảm kho, đổi máy | `ops.ts:241–257,407–456` không áp trần thuê thời vụ hoặc giảm sản lượng khi máy trộn quá tải. Máy dùng chung không có lịch xếp hàng. Dao động ngày lấy lại từ R0. | Thử phụ cùng 3 ca với Fruitmix MQ rồi FMM 4000. Tải trộn 42,37% → 102,92%. Cả hai vẫn bám kế hoạch 86,94%, doanh thu €3.889.562. Phần chi phí máy có thay đổi. |
| Khuyến mãi, đổi danh mục, nới deadline | `sales.ts:192–250,389–409,467–478`. Dùng trung điểm khuyến mãi, không dựng đợt cao điểm. Horizon chưa đổi lịch. Deadline đổi SL nhưng không nén cửa sổ soạn. Bỏ cặp khách–SKU xóa cầu, chưa đo CI mới và chuyển cầu. | Có thể đánh giá cao năng lực phục vụ. KPI outbound vẫn lấy trọng số dòng đơn R0. Khi bỏ hết 6 SKU của SAVE, khách này vẫn có SL mô phỏng 98,54% dù doanh thu bằng 0. |
| Mua dự phòng, nhiều máy, forecast cực đoan | `supplyChain.ts:186–202`, `purchasing.ts:240–281,316–343`, §47,49–50. Chưa thêm tồn dư do đơn cứu. KPI NCC vẫn gán độ tin cậy chính cho giá trị mua gộp. Không mua 2 máy trùng tên. Bù hàng hủy chỉ 1 lượt. | Tránh cộng lợi ích độc lập của các thay đổi. Cần kiểm lại phương án ghép. |
| Tối ưu sát một ngưỡng | Game lấy trung bình 40 lần × 6 tháng theo §30. Model dùng kỳ vọng, lịch R0 và hệ số cố định. Chưa mô phỏng carbon hay toàn bộ biến động chi phí. | Chưa có phân phối rủi ro của ROI. Cột thận trọng chỉ thử tác động SL, không cho xác suất thắng. |

## D. Độ tin cậy qua kết quả thật

### D1. Dự báo lúc nộp và tính lại sau hiệu chỉnh

| Vòng | Game | Khi nộp | Lệch khi nộp | Code hiện tại, NCC ước lượng | Code hiện tại, biết NCC thật | Lệch khi biết NCC thật |
|---|---:|---:|---:|---:|---:|---:|
| Trial R1 | 5,04% | 4,29% | −0,75 điểm | 5,25% | 5,40% | +0,36 điểm |
| Trial R2 | 9,17% | 10,54% | +1,37 điểm | 10,71% | 9,17% | ≈0,00 điểm |
| Chính thức R1 | 22,53% | 18,44% | −4,09 điểm | 22,11% | 22,39% | −0,14 điểm |

Nguồn lịch sử là [báo cáo 01, bảng đầu](01_boi_canh.md), `ROUND1_BACKTEST.md`, `ROUND2_BACKTEST.md`, §41–42. Hai cột sau do tôi chạy lại. Trial dùng `round1.ts:16–53`, `round2.ts:12–29` với `gameSupplierActuals` tắt/bật. Khi tắt, CI bán đã thỏa thuận vẫn có thể được dùng. Chính thức dùng `OFFICIAL=1` và `notes/round1_official_patch.json` theo `tests/backtest-official-r1.test.ts:18–33`. Khi bật số thật, nạp CI mua, reliability và rejection của vòng đã kết thúc.

**Chưa có vòng kiểm độc lập cho bộ hệ số cuối.** Theo §42, đội đã quét 1.144 bộ, còn 12 bộ đạt ngưỡng trial rồi chọn theo kết quả chính thức R1. Sau đó §43 và §45 còn đổi mô hình. Sai số nhỏ sau hiệu chỉnh phản ánh khả năng giải thích lịch sử. Số khi nộp mới phản ánh thông tin của đội tại thời điểm quyết định.

### D2. Tổng gần đúng vẫn có thể che sai số lớn

| Vòng khi biết số NCC thật | Phần khớp | Phần lệch đáng lưu ý |
|---|---|---|
| Trial R1 | Stock €285.845 so với €286.794. Phế phẩm €37.268 so với €37.242. | OP €214.391 so với €200.194. Thưởng F&G €15.338 so với €9.200. Hỏng máy 4,09 so với 4,70 giờ/tuần. |
| Trial R2 | OP €324.760 so với €324.727, chỉ cao €33. Vốn cao €2.670. | Lãi gộp thấp €5.058, chi phí gián tiếp thấp €5.091. F&G bị phạt thừa €17.651, Dominick’s thiếu €12.090. Lao động linh hoạt kho TP €9.181 so với €14.369. NCC Mango ước 86,3%, thật 76,2%. |
| Chính thức R1 | OP €813.233 so với €814.120. RMSE SL 6 SKU theo đơn vị 1,064 điểm, SL 3 khách theo dòng đơn 0,794 điểm. | SL SAVE 97,69% so với 96,40%, thưởng cao €28.961. Bám kế hoạch 91,10% so với 94,00%. Hủy 4,00% so với 1,90%. Chi phí phế phẩm €29.153 so với €12.619. Tồn €424.128 so với €401.738, cao 5,57%. |

Ở official R1, riêng Orange được mô hình đặt **60.000 L** so với **51.164 L** thật, tồn 4,60 so với 3,70 tuần. Kiểm lại cỡ lô trước khi tối ưu SS. Tổng doanh thu model cao €26.832, tiền mua cao €11.558, sản xuất cao €12.046 và gián tiếp cao €4.116. Chênh lệch OP chỉ −€887 sau bù trừ và làm tròn.

### D3. Tám bộ test chứng minh được gì

Đã chạy `npx.cmd vitest run` với đúng 8 file sau trên `9a40523`. Kết quả **8/8 file, 169/169 test**, 8,48 giây. Đây là lượt chạy riêng cho báo cáo 02.

| File trong `tests/` · dòng | Đạt | Nội dung thực sự được kiểm |
|---|---:|---|
| `sheet-fidelity.test.ts:14–98,100–212,239–351` | 68 | Đọc Excel trial R0. Kiểm bảng gốc, chuỗi ngày, đầu vào, dòng P&L và số hiển thị sau neo. Giá mua với cước thật lệch ≤ €1. |
| `official-fidelity.test.ts:44–173,175–261` | 20 | Đọc Excel official. Kiểm R0, 22 NCC, BOM và 4 phòng. AP/AR khớp trong €1. Lãi 7,5%. Kiểm 6 tổ hợp CI mua và 4 bán, CI bán sai tối đa theo ngưỡng 0,00011. |
| `calibration.test.ts:8–39` | 30 | 27 chỉ tiêu Ops thô có ngưỡng riêng. 13 gắn cờ dùng để hiệu chỉnh, 4 là số dựng lại theo ngày. Thêm 3 test chi phí cố định, biến phí trộn trong 5% và nút thắt R0. Xem `acceptance.ts:22–67`. |
| `backtest-r1.test.ts:15–90,94–145` | 14 | Trial R1 với số NCC thật. ROI lệch dưới 0,5 điểm, OP dưới €20.000. Kiểm SL, kho, hủy, giá tồn và so hệ số lân cận. Test thưởng F&G có trừ phần sai do SL. |
| `backtest-r2.test.ts:37–110,112–204` | 20 | Trial R2 với NCC thật. Kiểm doanh thu, OP, lãi, ngày phải trả, phạt và RMSE SL dòng đơn 6 SKU dưới 1,6 điểm. Có test yêu cầu giữ chiều sai của Dominick’s. Không buộc R2 khi đoán NCC đạt ±0,5 điểm. |
| `backtest-official-r1.test.ts:18–102` | 10 | Official R1 có 2 cách nạp NCC. Ngưỡng ROI dưới 0,5 điểm khi biết thật, dưới 0,6 khi đoán. Kiểm tỷ lệ thưởng ½. Cho phép tồn cao 3–8% và bám kế hoạch thấp dưới 3,5 điểm. |
| `fuzz-invariants.test.ts:34–95,108–140` | 1 | 500 bộ, hạt 20261212. Kiểm số hữu hạn trong `simulate` và tool, đẳng thức P&L, trần phạt, CI và dữ liệu qua kiểm tra 4 phòng. Không gọi `buildKpis`. |
| `production-tool.test.ts:32–98,103–140` | 6 | Khớp 103 + 55 = 158 dòng tool trong dung sai, tổng giờ ±0,11 và mức sử dụng ±0,6 điểm. Mốc tool 99,5 giờ, 69%. So biến thiên tỷ số giờ thực/công thức qua 5 vòng. Không kiểm ROI R2. |

## E. Lỗi và nghi ngờ cần lưu ý, chưa sửa

| Ưu tiên | Điều tôi kiểm được | Ý nghĩa cho đội |
|---|---|---|
| Cao · CI cũ khi đổi điều khoản | UI ghép trường ở `src/ui/PurchasingTab.tsx:52`. `purchasing.ts:125–146` ưu tiên CI và reliability nhập tay. CLI `scripts/eval.ts:75–96` tự gỡ CI, điều chỉnh reliability nếu không chỉ định rõ. Với Pack cam kết 100%, giữ CI 0,9692 và reliability 80,6% cho **22,39%**. Chỉ xóa CI, bảng trả 3,0202 và ROI **15,38%**. Để CLI tính lại cả reliability lên 93,6% cho **15,41%**. | Đây là 3 lần chạy bằng model với đầu vào khác nhau. Chênh gần 7 điểm đến từ giá. Có cảnh báo nếu CI lệch bảng trên 0,005. Khi chốt nên đối chiếu CI sau Calculate và ghi rõ số NCC nào còn ghim. |
| Cao · Quá tải và chất lượng | Thử FMM 4000 vượt tải ở mục C2 không làm giảm SL. §48 dòng 916 nói nước ép Poor làm tăng hỏng và hàng lỗi. Code chỉ gắn trực tiếp hỏng với bao bì. `warnings.ts:139–145` cũng nói phần nước ép chưa mô hình. | Lợi từ máy nhỏ hay ép giá nước ép có thể bị tính cao. Cần xem công suất và chất lượng riêng. |
| Cao · Chênh quy đổi kho | Inbox official yêu cầu 1 drum/chỗ. `assumptions.ts:382`, `ops.ts:374` và `supplyChain.ts:30–31` dùng 4. | Kiểm riêng mọi phương án dùng drum. Mốc R2 hiện có Tank và IBC cho 3 NL lỏng. |
| Vừa · 3 KPI không hữu hạn | Tắt toàn bộ 15 ô bằng `catMgmtCells(d).map(x => catKey(x.customer, x.sku))` cho `sales.catMgmtOff`. Doanh thu €0. ROI −40,26% vẫn hữu hạn. `buildKpis(d, res, baseline)` trả `NaN` ở `pur-rmcost`, `sc-stc`, `sc-stp` do chia 0 tại `kpi.ts:54–60,135–154`. | `purchasing.ts:342` đã chặn chia 0 ở kết quả phòng. Dashboard tính lại. `src/ui/format.ts:4–6` có thể che bằng dấu gạch. Đây là lỗi đầu ra KPI, chưa thấy làm đổi ROI. |
| Vừa · SL thấp tra hai bảng khác nhau | `ciLookup.ts:63,85–90` nhận `serviceLevelLow` khi tính CI hợp đồng, nhưng đường thưởng/phạt chỉ đọc `serviceLevel`. Thử SAVE 80% tại mốc R2 được CI 0,2323 từ bảng, thưởng €3.565 theo `r0scale`, `outOfRange=false`. | Hứa 75–80% có thể rơi về thưởng 0,675% dù đã có giá. Chưa biết game tính thưởng ở vùng này. |
| Vừa · Một SKU có 2 số bám kế hoạch | `supplyChain.ts:442` nhân tỷ lệ. `anchor.ts:117` cộng chênh lệch. Với Orange 1L tại mốc R2, SC trả 90,43%, Ops trả 90,77%. | Chênh 0,33 điểm trước làm tròn. Cần nêu rõ nguồn khi so 2 bảng. Cả hai dùng chung dữ liệu thô, không làm phát sinh 2 khoản chi. |
| Vừa · Cờ đỏ và nhãn mốc | `scripts/eval.ts:51–55,121–135` ghi “R0-model” trong dòng Δ ngay khi dùng R2. Tên đầu báo cáo và phép trừ thực tế dùng đúng R2. `warnings.ts:232–246` có thể quy thay đổi forecast Sales về Ops và ghi contracted chưa mô hình. | Khi thấy “penalty tăng” ở 3 ca, cả 3 khách vẫn đang được thưởng. Mất €47.700 tiền thưởng. SAVE 98% thực sự bị phạt nhưng CLI không in cảnh báo đỏ. |
| Thấp · Tài liệu và tên test cũ | `MODEL_GUIDE.md:3,5,7` còn hệ số tăng cam kết 0, mũ thiếu 1,4 và PET 27 pallet/xe. Code dùng 1, 1,7 và **29,918 trial, 30 official** sau phí 10,5%. `purchasing.ts:349–358`, `ciLookup.ts:148–154`. | Cập nhật cách đọc mốc lịch sử ở báo cáo 01 dòng 76. Tên test official dòng 88 ghi 22,15% khi đoán NCC. Chạy lại ra 22,1053%. Test so ngưỡng, không khóa con số trong tên. |
| Thấp · Chú thích cũ | `assumptions.ts:431,437` ghi AR theo revenue và độ phân tán ×2. `sales.ts:448–449` tính theo contracted. `assumptions.ts:70–71` dùng ×4. `finance.ts:14–15,28` cũng mô tả thiếu nhánh CI và mũ phế phẩm. | Dùng công thức thực thi để giải thích cho đội. Không suy ngược từ nhãn mô tả. |

**Lưu ý khi đọc MODEL_GUIDE.md.** Dòng 103 liệt kê cả CI, bù hàng hủy và lãi thanh toán là phần chưa mô hình. Code hiện có cả 3 nhánh này. Khi tra CI, thứ tự ưu tiên là số game nhập tay → bảng game → giá dự phòng. Bảng cộng chênh lệch từng điều khoản và nội suy giữa các điểm. Ngoài bảng, Purchasing có thể giữ CI niêm yết. Sales có thể quay về CI R0 cho cả tổ hợp do 8 hệ số bằng 0. Xem `ciLookup.ts:21–33,50–77,110–131`, `purchasing.ts:125–132`, `sales.ts:361–381`.

Không chỉnh các lỗi trên. Đây là đánh giá code và kết quả chạy cục bộ. Chưa thao tác trên game thật hoặc Firebase.

## F. Kiểm bằng tay 5 thay đổi độc lập

Mỗi lần chỉ đổi 1 quyết định từ cùng bộ R2. Trong ví dụ, `shifts: 3` đặt **3 ca**. Tôi dùng tên “3 ca” để phân biệt với mốc 4 ca. CLI in sẵn mốc nên file JSON chỉ chứa 5 thay đổi. Đơn vị tiền là euro.

| Quyết định | ROI | Δ điểm | Thận trọng | OP | Vốn | Δ OP | Δ vốn |
|---|---:|---:|---:|---:|---:|---:|---:|
| Mốc R2 · 4 ca | 22,39% | 0,00 | 20,70% | 813.233 | 3.632.840 | 0 | 0 |
| Ops · 4 → 3 ca | 23,27% | +0,88 | 21,93% | 840.623 | 3.613.236 | +27.390 | −19.604 |
| SC · SS Orange 4 → 2 tuần | 22,10% | −0,29 | 20,51% | 791.456 | 3.581.265 | −21.777 | −51.575 |
| Mua · Tight 8 → 4 tuần | 22,25% | −0,14 | 20,57% | 812.611 | 3.652.406 | −622 | +19.565 |
| Sales · SAVE 92% → 98% | 24,78% | +2,39 | 19,99% | 902.228 | 3.641.496 | +88.995 | +8.656 |
| Sales · forecast Orange 1L 0 → −10% | 22,49% | +0,10 | 20,50% | 810.790 | 3.605.824 | −2.443 | −27.017 |

Tôi cộng lại P&L và chia OP cho vốn ở cả 6 dòng bằng số chưa làm tròn. Ví dụ mốc có €813.232,86 / €3.632.840,32 = 22,3856%. Tách hai tác động bằng `ΔROI = ΔOP / vốn gốc + OP mới × (1 / vốn mới − 1 / vốn gốc)`. Nhân 100 để đọc theo điểm.

**1. Ops giảm 1 ca trên Swiss Fill 1.** Giờ ca 144 → 120. Bớt 5 người × €20.000 = €100.000 và €2.000 huấn luyện. Tăng ca 1,43 → 6,69 giờ/tuần, tốn thêm €37.370 tiền thời vụ. Bám kế hoạch 91,10% → 86,94%. Mất €47.700 thưởng. Tổng giá vốn giảm €68.181 và gián tiếp giảm €6.910. OP tăng €27.390. Phần OP đóng góp +0,754 điểm, phần vốn +0,126. Xem `ops.ts:184–192,528–541`, `supplyChain.ts:376–400`, `sales.ts:399–440`.

**2. SC giảm SS nguyên liệu Orange.** Mức sẵn có riêng Orange 99,68% → 97,27%. Cả 6 SKU cần Orange. Bám kế hoạch xuống 88,87%. Giá trị tồn giảm €51.791. Bớt €9.579 phí bồn và €3.884 lãi tồn. Tiết kiệm giá vốn và gián tiếp khoảng €18.789 nhưng mất €40.566 doanh thu thưởng. Phần OP −0,599 điểm, phần vốn +0,314. Xem `supplyChain.ts:64–72,170–182`, `ops.ts:212–238,507–518`, `finance.ts:90–92`.

**3. Purchasing trả Tight sớm 4 tuần.** CLI bỏ CI cũ và tra lại CI Pack 0,9692 → 0,9624. Tiền mua giảm €845. Tight tính từ lúc đặt hàng, giao sau 5 ngày. Thời hạn hiệu dụng 7 → 3 tuần. Phải trả €127.967,89 × 7/26 ≈ €34.453, sau đổi là €127.122,69 × 3/26 ≈ €14.668. Vốn thanh toán tăng €19.785. Lãi tăng €1.484. Phần OP −0,017 điểm, phần vốn −0,120. Xem `scripts/eval.ts:75–91`, `purchasing.ts:50–52,295–312,336`, `finance.ts:73–75,103–106`.

**4. Sales hứa SAVE 98%.** CI 0,9253 → 1,0243. Hợp đồng tăng €225.054. SL dự kiến vẫn 97,69%. Từ thưởng €104.899 chuyển sang phạt €30.510. Chênh lệch thưởng/phạt là −€135.410. Doanh thu ròng tăng €89.644. Vốn phải thu tăng €8.656 và lãi tăng €649. Phần OP +2,450 điểm, phần vốn −0,059. Xem `ciLookup.ts:50–90`, `sales.ts:312–330,364–380,416–449`.

| Cùng giả định về SL | Hứa 92% | Hứa 98% | Lựa chọn có ROI cao hơn |
|---|---:|---:|---|
| Model chính | 22,39% | 24,78% | 98% |
| SL của mọi SKU trượt 1 điểm | 21,59% | 22,45% | 98% |
| SL của mọi SKU trượt 2 điểm | 20,85% | 20,29% | 92% |
| Model thận trọng, SAVE dự kiến 95,88% | 20,70% | 19,99% | 92% |

Tôi dùng `slipRoi` tại `scripts/eval.ts:104–108` và chia đôi khoảng từ 0 tới 2 điểm. Hai lựa chọn cho cùng ROI khoảng **21,14%** khi mọi SKU cùng giảm **1,626 điểm SL** ở cả đơn vị và dòng đơn. Phép thử giữ nguyên vốn và chi phí riêng của mỗi lựa chọn. Mức trượt này khác sai số SL của riêng SAVE. Kịch bản thận trọng cũng dùng cách giảm SL khác.

**5. Sales hạ forecast Orange 1L 10%.** Ô forecast 125.900 → 113.310 đơn vị/tuần. Nhu cầu dùng trong model giữ 125.891. Tỷ lệ dùng cho SS bằng 0,9 vì mẫu số so với cầu nền cùng nguồn. Chu kỳ 4 ngày, frozen nền 3 tuần. SS hiệu dụng = 2,8 × 0,9 − 0,1 × (4/5 + 3) = **2,14 tuần**. SL đơn vị SKU 97,82% → 96,19%. Hủy SKU 3,84% → 2,24%. Mất €23.060 doanh thu, bớt €8.560 giá vốn và €12.057 gián tiếp. OP giảm €2.443 nhưng tồn giảm €28.089. Phần OP −0,067 điểm, phần vốn +0,167. Xem `forecast.ts:67–106`, `supplyChain.ts:207–231,402–421`, `simulate.ts:70–76`.

### Tái chạy trên commit đã ghi

Nội dung file tạm `cas-02.json` dùng khi chạy PowerShell trong bản sao.

```json
[
  {"name":"3 ca","patch":{"ops":{"shifts":3}}},
  {"name":"SS Orange 2","patch":{"sc":{"components":{"Orange":{"safetyStockWeeks":2}}}}},
  {"name":"Tight 4","patch":{"purchasing":{"terms":{"Pack":{"paymentTermWeeks":4}}}}},
  {"name":"SAVE 98%","patch":{"sales":{"customers":{"SAVE":{"serviceLevel":0.98}}}}},
  {"name":"Orange 1L -10%","patch":{"sales":{"forecastPct":{"Orange 1L":-0.1}}}}
]
```

```powershell
$env:OFFICIAL_R2='1'
npx.cmd tsx scripts/eval.ts ..\cas-02.json
```

Tôi dùng đường dẫn tuyệt đối tương đương khi chạy. JSON nằm ngay trên thư mục gốc của bản sao, trong vùng review. Các phép thử phụ ở B–E chỉ thay dữ liệu trong bộ nhớ. Không có lệnh nộp quyết định, commit hay push.
