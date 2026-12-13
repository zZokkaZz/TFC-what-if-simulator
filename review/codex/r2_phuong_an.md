# 35ff79c · TFC chính thức R2 · Phương án độc lập của Codex

Commit `35ff79ccb588da1222d2a2ce5e6c0e384eb660fb` · main · PR #62 · 13/12/2026. Đã cập nhật origin/main, cài phụ thuộc, chạy verify, đạt **708/708** test trong 44 tệp [model]. Đã khôi phục dist, docs và src/data.

**Chọn CÂN BẰNG nếu 8 CI và tool sản xuất khớp.** ROI 31,58%, ROBUST 29,76% [model]. So với mốc 28,5% của CEO, còn dư 1,26 điểm ROBUST và 0,35 điểm ở cột thận trọng. Chênh lệch so với gốc là +9,18 điểm ROI, +8,70 điểm ROBUST [model].

**TẤN CÔNG** đạt 32,02% [model]. Đổi lại, biên giao Super chỉ 0,50 điểm. Nếu độ tin cậy của bao bì chưa rõ, xem bản giữ Tight ở mục 4. Nếu ngại máy hẹp, dùng trọn bộ **AN TOÀN** với Swiss Fill 2. Nhãn an toàn nói về máy và đệm giao hàng. Cân bằng vẫn đứng đầu khi xét ROBUST và ROI thận trọng.

**Nguồn số.** [game] là dữ liệu official chép từ game. [model] gồm mô phỏng, điểm, chênh lệch, thống kê tìm kiếm và giả định thử sức chịu đựng. Nhãn trên bảng áp dụng cho mọi ô. Gốc là bộ đã nhập đầu R2, tức quyết định R1. Số R2 thực tế còn thiếu dữ liệu. Mọi giá trị tiền là euro. “Điểm” là điểm phần trăm nếu so 2 tỷ lệ.

[game] R1 đội đạt **22,53%**, đội đầu **28,4%** theo OFFICIAL_R1_ANALYSIS.md §9. Tôi dùng thêm 28,5% làm mốc CEO muốn vượt. Chưa có kết quả đối thủ vòng này. Không thể suy hạng R2 từ điểm R1.

[Tệp nạp trọng tài](r2_phuong_an.json) · [Độ nhạy từng phép thử](do_nhay.csv) · [54 dòng tài chính](tai_chinh.csv) · [Bảng nhập game](#nhap) · [Điều cần đo](#do)

## 1. Ba bộ quyết định và xếp hạng

[model] ROBUST = (thận trọng + trượt 1 + trượt 2) / 3, tính trước làm tròn. Trọng tài lấy SL thấp hơn giữa 2 cách dự báo theo SKU cho cột thận trọng. Hai cột trượt dùng slipRoi trên cả 6 SKU. Chỉ thay doanh thu, giữ vốn. Chúng là phép thử độc lập, không cộng dồn.

| Bộ | ROI chính | Thận trọng | Trượt 1 | Trượt 2 | ROBUST | Δ ROBUST với gốc | Xếp |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gốc | 22,39% | 20,71% | 21,60% | 20,86% | **21,05%** | — | — |
| AN TOÀN | 30,33% | 27,50% | 29,44% | 28,59% | **28,51%** | +7,46 | 3 |
| CÂN BẰNG | 31,58% | 28,85% | 30,66% | 29,76% | **29,76%** | +8,70 | 1 |
| TẤN CÔNG | 32,02% | 28,05% | 30,87% | 29,17% | **29,36%** | +8,31 | 2 |

[model] Sales dùng doanh thu thực thu như eval. Purchasing dùng CI trung bình. Ops là chi phí sản xuất và kho chia doanh thu. SC là vốn tồn kho. Cách tính điểm Purchasing và Ops còn là xấp xỉ.

| Bộ | OP € | Investment € | Revenue € = Sales ↑ | Pur ↓ | Ops ↓ | SC € ↓ | Hợp đồng € |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gốc | 813.483 | 3.632.840 | 3.937.263 | 0,9302 | 26,79% | 424.128 | 3.739.364 |
| AN TOÀN | 1.097.098 | 3.617.140 | 4.154.894 | 0,9078 | 24,08% | 394.872 | 4.064.704 |
| CÂN BẰNG | 1.171.830 | 3.711.157 | 4.230.735 | 0,9036 | 22,68% | 420.271 | 4.149.585 |
| TẤN CÔNG | 1.187.742 | 3.709.600 | 4.245.814 | 0,9050 | 22,59% | 418.137 | 4.167.995 |

**Giới hạn 32%** [model]. Tấn công hơn Cân bằng +0,44 điểm ROI chính nhưng mất 0,39 điểm ROBUST. Khi cả 6 SKU trượt khoảng 1,3 điểm, 2 bộ cùng còn 30,39%. Ở mức trượt 2,5 điểm, Tấn công chỉ còn 28,36%, Cân bằng còn 29,09%.

![ROI của ba bộ theo độ trượt SL](roi_theo_sl.svg)

| [model] Giảm SL toàn bộ | 0,5 đ | 1,3 đ | 1,7 đ | 2,5 đ | 3 đ |
| --- | --- | --- | --- | --- | --- |
| AN TOÀN | 29,87% | 29,17% | 28,82% | 28,11% | 27,48% |
| CÂN BẰNG | 31,10% | 30,39% | 30,01% | 29,09% | 27,84% |
| TẤN CÔNG | 31,54% | 30,39% | 29,70% | 28,36% | 27,33% |

### Từ hợp đồng đến lợi nhuận

[model] Khoản tăng lớn đến từ giá trị hợp đồng. Thưởng giảm vì đội hứa cao hơn. SAVE đóng góp +264.607 € hợp đồng. Chi phí lao động cố định đóng chai giảm 80.000 €. Vốn máy tăng 75.000 €. Vì thế cần xem riêng lợi nhuận và vốn.

| [model] € | Gốc | An toàn | Cân bằng | Tấn công | Δ CB với gốc |
| --- | --- | --- | --- | --- | --- |
| Giá trị hợp đồng | 3.739.364 | 4.064.704 | 4.149.585 | 4.167.995 | +410.221 |
| Thưởng ròng | 197.898 | 90.190 | 81.150 | 77.819 | -116.748 |
| Thực thu | 3.937.263 | 4.154.894 | 4.230.735 | 4.245.814 | +293.472 |
| Mua hàng | 1.232.775 | 1.219.443 | 1.249.738 | 1.249.952 | +16.964 |
| Sản xuất | 687.022 | 671.889 | 593.503 | 593.489 | -93.518 |
| Giá vốn | 1.919.796 | 1.891.332 | 1.843.242 | 1.843.441 | -76.554 |
| Lãi gộp | 2.017.466 | 2.263.562 | 2.387.493 | 2.402.373 | +370.027 |
| Chi phí gián tiếp | 1.203.983 | 1.166.464 | 1.215.663 | 1.214.631 | +11.680 |
| Trong đó tràn kho NL | 2.784 | 4.695 | 4.931 | 4.913 | +2.147 |
| Tràn kho TP | 2.456 | 9.841 | 14.626 | 14.628 | +12.169 |
| Hủy hàng | 29.153 | 31.149 | 34.791 | 34.556 | +5.638 |
| Bồn ngoài | 28.384 | 32.532 | 33.354 | 33.352 | +4.970 |
| Phân phối | 223.076 | 223.223 | 231.444 | 231.444 | +8.368 |
| Lợi nhuận hoạt động | 813.483 | 1.097.098 | 1.171.830 | 1.187.742 | +358.347 |
| Vốn tồn kho | 424.128 | 394.872 | 420.271 | 418.137 | -3.857 |
| Vốn máy | 812.500 | 812.500 | 887.500 | 887.500 | +75.000 |
| Vốn thanh toán | -103.788 | -90.232 | -96.614 | -96.038 | +7.174 |
| Tổng vốn | 3.632.840 | 3.617.140 | 3.711.157 | 3.709.600 | +78.317 |

Các dòng con đã nằm trong tổng. Chi phí dương là khoản phải trả. Với Cân bằng, tăng lãi gộp 370.027 € trừ chi phí gián tiếp tăng 11.680 € cho ra OP tăng 358.347 € [model]. Sai khác 1 € có thể do làm tròn.

## 2. Cách tìm và lý do loại

[model] Chấm **171.333** cấu hình JSON khác nhau sau khi bỏ 4.701 lượt trùng. 84.172 bộ qua lọc sơ bộ, 87.161 bộ bị loại. Có **13.597 bộ** vướng ít nhất 1 điều kiện chống lợi ảo hoặc giới hạn kỹ thuật dưới đây, có thể đồng thời đỏ hoặc thiếu CI. Chỉ số này chưa tính các rủi ro định tính như mất thưởng khi đổi NCC.

Ưu tiên phân loại một lần theo thứ tự dưới đây. Cột cuối cho biết tổng số có cờ kể cả khi còn cờ khác [model].

| Nhóm | Bị loại lần đầu | Có cờ, kể cả trùng |
| --- | --- | --- |
| Đỏ eval | 75.059 | 75.059 |
| CI ngoài table/game | 2.807 | 10.858 |
| Chống lợi ảo và kỹ thuật | 3.229 | 13.597 |
| Đệm SL mỏng | 6.066 | 27.296 |

[model] Trong số có thể trùng, 11.346 tăng giờ rửa hoặc chạy máy, 1.683 quá tải, 756 hạ chất lượng Orange/Mango, 478 đổi intake cùng Tank, 270 chủ động lệch forecast, 153 hạ chất lượng bao bì với TopSpeed, 34 đổi frozen, shortage, hứa dưới 80% hoặc interval 1. Riêng cảnh báo đỏ ghi nhận 71.066 lần giảm SL SKU và 12.102 lần vượt tuổi cho phép.

**Phương pháp [model].** Dùng OFFICIAL_R2=1, apply, report, slipRoi và BASE của scripts/eval.ts, simulate với src/data/official/round0.json. Không gán ciGame. Một cấu hình được nhận diện bằng 96 bit đầu của SHA-256 trên patch. Chỉ tính các lượt có trong nhật ký tìm kiếm. Các phép đo lại, tháo nhóm và thay giả định không cộng thêm vào cỡ mẫu.

Quét từng nhóm. Chạy tiến hóa với 4 seed 371, 142, 721, 250. Mỗi lượt tạo 160 cá thể đầu, giữ 25 cá thể tốt, sinh 90 con mỗi thế hệ, giữ tối đa 84 cá thể khác nhau. Lai điều khoản, tồn kho, máy và danh mục. Đột biến 1–4 lần. Sau 56–65 thế hệ, leo đồi và quét lưới cục bộ. Có nhánh giữ Swiss Fill, nhánh tối đa ROBUST, nhánh tìm ROI chính lớn trong vùng ROBUST cao. Đây là kết quả tốt nhất tìm được theo từng tiêu chí, chưa có chứng minh tối ưu toàn cục.

| [model] Chặng | Bộ mới |
| --- | --- |
| Độ nhạy, gồm gốc | 1.105 |
| Tiến hóa | 21.945 |
| Tinh chỉnh và thử biên | 45.858 |
| Kiểm ngưỡng web và chọn ứng viên | 69.581 |
| 4 VP và ghép | 2.001 |
| Tương tác theo nhóm | 6.184 |
| Lưới cuối quanh các bộ mạnh | 24.659 |

**Điều kiện tự thêm [model].** Không tăng giờ rửa so với 7,75 giờ/tuần hoặc giờ chạy so với 94,47 giờ/tuần. Giữ forecast sát nhu cầu dự báo, làm tròn bước 5%. Giữ bao bì High khi dùng TopSpeed. Đệm SL trung tâm tối thiểu 0,5 điểm cho Super/Convi, 2,2 điểm cho SAVE. Bộ cuối dùng kho không quá 97% ở trung tâm và từng NL sẵn có ít nhất 99%. Không bỏ cặp bán, không dual, không cắt kiểm tra Mango và Vitamin C. Đây là các lựa chọn thận trọng của tôi. Tôi vẫn chạy các đối chứng phá điều kiện để đo hệ quả.

Kiểm sâu trên ứng viên dẫn đầu. Ba bộ cuối đều qua 2 biên khuyến mãi, không hứa vượt SL, không đỏ eval lẫn web ở trung tâm và 2 biên. Với Tấn công, ở biên cao Super chỉ còn dư 0,44 điểm [model]. Các thử nghiệm hỏng máy và giao NL xấu ở mục 4 là tình huống giả định để đo thiệt hại. Không xếp chúng như bộ đủ điều kiện.

### Các số cao hơn đã gạt ra

[model] Web có thêm bảng vấn đề từng phòng. src/model/issues.ts gắn đỏ khi thuê ngoài kỳ vọng vượt **0,05 giờ/tuần** hoặc tăng ca trên 10% giờ ca. Ngưỡng này do ứng dụng đặt. Gốc thuê 0,333 giờ, dù eval báo không đỏ. Tôi áp dụng cả hai kiểm tra. Sai khác giữa 0,048 và 0,055 giờ quá nhỏ để coi là ranh giới an toàn vật lý.

| Thử riêng, không nộp | ROI | ROBUST | Thuê ngoài trung tâm → KM cao, giờ/tuần | Vì sao loại |
| --- | --- | --- | --- | --- |
| Heavy cả 3 khách, TopSpeed 1 | 32,44% | 30,65% | 0,0881 → 0,1010 | Đỏ web ở trung tâm |
| Swiss Fill 2, Heavy Convi và SAVE | 32,51% | 30,45% | 0,1103 → 0,1253 | Đỏ web ở trung tâm |
| TopSpeed 1, hạn 70% | 31,44% | 29,71% | 0,0490 → 0,0546 | Đỏ web khi KM cao |

Cấu hình có ROBUST 30,65% [model] cao nhất qua lọc đầu. Tôi giữ kiểm tra Mango và Vitamin C vì phần lợi khi tắt chỉ đến từ giảm công kiểm tra trong model. Đổi 2 ô này cho Cân bằng ra **31,60 / 29,78** và Tấn công **32,04 / 29,38** (ROI / ROBUST, %). Model chưa tính đầy đủ rủi ro hàng lỗi. Không lấy khoản đó để nâng điểm.

## 3. Giao hàng, sản xuất và tồn kho

[model] Cột khách ghi SL hứa → SL order lines dự báo. Số trong ngoặc là biên còn lại, theo điểm. Thử riêng SAVE trừ 1,7 điểm giao thực hiện. Giữ nguyên sản lượng, vốn, 2 khách khác. Tính lại thưởng/phạt bằng đường CI SAVE trong ciLookup.ts. Kiểm lại trường hợp trừ 0 cho kết quả trùng model.

| Bộ | Super | Convi | SAVE | SAVE sau trượt | Dư SAVE | Mất thưởng € | ROI riêng SAVE −1,7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gốc | 92 → 98,13 (+6,13) | 92 → 98,78 (+6,78) | 92 → 97,69 (+5,69) | 95,99% | +3,99 | 36.196 | 21,40% |
| AN TOÀN | 96 → 97,97 (+1,97) | 96 → 98,45 (+2,45) | 95 → 98,31 (+3,31) | 96,61% | +1,61 | 41.552 | 29,18% |
| CÂN BẰNG | 96 → 97,98 (+1,98) | 97 → 98,65 (+1,65) | 96 → 98,42 (+2,42) | 96,72% | +0,72 | 46.170 | 30,33% |
| TẤN CÔNG | 97 → 97,50 (+0,50) | 98 → 98,60 (+0,60) | 96 → 98,71 (+2,71) | 97,01% | +1,01 | 49.967 | 30,67% |

R1 [game] hứa 92% cả 3 khách. SAVE chốt 20.00, SL game thấp hơn dự báo khoảng 1,7 điểm [model so game]. Cân bằng chốt 14.00 và hứa 96%. Sau cú trượt đó SAVE vẫn dư 0,72 điểm [model]. Giữ thêm đệm cho Super/Convi giúp cột thận trọng. Nếu ép hứa sát hơn theo ngưỡng 0,5 và 2,2 điểm, Cân bằng đổi thành 97 / 98 / 96%, ROI / ROBUST là 31,86 / 29,49% [model].

| [model] Vận hành | Gốc | An toàn | Cân bằng | Tấn công |
| --- | --- | --- | --- | --- |
| Giờ chạy / tuần | 94,47 | 84,80 | 82,68 | 82,65 |
| Giờ rửa trộn / tuần | 7,75 | 7,19 | 5,82 | 5,82 |
| Tải máy trộn | 37,36% | 36,87% | 35,89% | 35,89% |
| Tổng giờ cần / 144 giờ ca | 111,32 | 100,33 | 100,11 | 100,08 |
| OT giờ/tuần | 1,43 | 0,41 | 0,39 | 0,39 |
| Thuê ngoài giờ/tuần | 0,3330 | 0,0465 | 0,0431 | 0,0428 |
| Đúng kế hoạch | 91,10% | 92,20% | 91,49% | 91,50% |
| NL sẵn có thấp nhất | 99,68% | 99,55% | 99,54% | 99,54% |
| Kho NL | 80,63% | 95,53% | 96,99% | 96,89% |
| Kho TP | 84,05% | 92,29% | 90,88% | 90,85% |
| Tỷ lệ lỗi thời | 4,00% | 4,31% | 4,75% | 4,68% |
| Dư tuổi nhỏ nhất, tuần | 0,70 | 0,45 | 0,46 | 0,46 |
| Cảnh báo vàng liên phòng / trong phòng | 6 / 11 | 10 / 13 | 10 / 15 | 11 / 15 |

Đã chạy Chrome ẩn trên bản sao cục bộ dist/index.html, chế độ solo, mock. Kiểm các tab Ops, Supply Chain, Purchasing, Sales, Finance và Round 2 mới. **0 cảnh báo đỏ trong 18 lượt mở** cho 3 bộ [model]. Đồng thời kiểm crossWarnings và buildIssues trực tiếp. Cờ vàng còn ở tràn kho và thời vụ, lỗi thời SKU, giao nguyên liệu, vận chuyển PET, loại Vitamin C, lot, frozen, đổi promotion và NCC. Xem [kết quả web](scripts/ui-check.json).

Tồn kho là điểm yếu. Cân bằng dùng 96,99% kho NL, dự kiến mất 14.626 € tràn kho TP [model]. Tỷ lệ lỗi thời 4,75% cao hơn gốc 4,00% [model]. Kết quả R1 đã chênh riêng khoản tràn TP tới 11.415 € giữa game và model. Không nên cắt thêm kho chỉ vì ROI chính.

## 4. Nếu giả định sai

[game] Heavy tăng 4,0–5,5%, Middle 1,5–2,0%, Light 0,5–1,0%, có hệ số theo khách và SKU. [model] Thử hai đầu Heavy và Middle, giữ nền Light như lúc hiệu chỉnh, giữ nguyên forecast đã nhập. Chỉ Heavy có trong 3 quyết định mới. Thử riêng hệ số hỏng máy Narrow từ 1,25 lên 2,00. Thử riêng cả 5 NCC giao đúng hạn thấp hơn dự báo 5 điểm. Các mức trên là phép thử, chưa có xác suất game.

[model] Mỗi ô ghi **ROI / ROI nếu thêm SAVE trượt 1,7 điểm**, đơn vị %. Dấu † có đỏ khi chịu cú sốc. Cột cuối mô tả cờ của phép thử trước khi trừ SAVE.

| Kịch bản | An toàn | Cân bằng | Tấn công | Báo động |
| --- | --- | --- | --- | --- |
| KM thấp | 30,12 / 28,97 | 31,07 / 29,81 | 31,51 / 30,17 | Không |
| KM cao | 30,53 / 29,39 | 32,07 / 30,84 | 32,51 / 31,18 | Không |
| Narrow ×2 | 30,33 / 29,18 | 30,91 / 29,85 † | 31,22 / 30,10 † | CB, TC vượt ngưỡng thuê ngoài và giảm SL. TC hụt Super, Convi |
| Giao NL −5 đ | 29,95 / 28,91 † | 31,25 / 30,11 † | 31,69 / 30,44 † | Cả 3 giảm SL SKU |
| Gộp | 29,75 / 28,71 † | 30,15 / 29,05 † | 30,18 / 29,12 † | Kết hợp các cờ trên |

Gộp = KM thấp + giao NL kém 5 điểm + hỏng Narrow ×2 [model]. Với Cân bằng, giờ hỏng từ 6,51 lên 10,40 giờ/tuần. Nếu còn trượt SAVE, ROI gộp còn 29,05%. Đây là phép thử bất lợi, chưa phải mức sàn. Nếu hụt thêm khoản tràn TP 11.415 € và Water 15.542 € như sai số R1, không bù chênh Energy, ROI gộp còn khoảng **28,32%** [model, quy đổi hai khoản theo vốn trung tâm].

**Bản ít phụ thuộc giả định** [model]. Đổi về Swiss Fill 2 để tránh tolerance hẹp. Đưa 3 mức promotion về Light và forecast về 0% để bỏ phần tăng cầu ước tính. “Mua R1” khôi phục 5 hợp đồng, giữ SS và lot của bộ đang thử. Dấu † là biến thể không qua một hay nhiều bộ lọc. Số trong ô là ROI / ROBUST, đơn vị %.

| Bỏ phụ thuộc | An toàn | Cân bằng | Tấn công |
| --- | --- | --- | --- |
| Swiss Fill 2 | 30,33 / 28,51 | 30,38 / 28,64 † | 30,83 / 28,53 † |
| Light ×3 | 29,64 / 27,66 † | 29,61 / 27,88 | 30,05 / 27,55 |
| Swiss Fill 2 + Light | 29,64 / 27,66 † | 28,39 / 26,75 | 28,85 / 26,69 |
| Khôi phục mua R1 | 29,61 / 27,82 | 30,73 / 28,97 | 31,19 / 28,72 |
| Swiss Fill 2 + Light + mua R1 | 28,98 / 27,10 | 27,58 / 25,96 | 28,07 / 26,05 |
| Tight tối ưu | Đã dùng Tight | 31,53 / 29,71 | 31,99 / 29,34 |
| Kho gốc | 29,55 / 27,73 | 31,35 / 29,53 | 31,78 / 29,12 |

Đổi riêng máy sang Swiss Fill 2 ở CB và TC làm đỏ web do thuê ngoài. Đổi riêng KM về Light ở AT làm đỏ SL SKU. Bản kết hợp **Swiss Fill 2 + Light + mua R1** qua lọc cho cả 3. Nó vẫn chịu sai số chung của dự báo SL và chi phí. Không có căn cứ gọi đây là ROI bảo đảm.

**Đường lui nếu AA Packs chưa chắc** [model]. Lấy Cân bằng, dùng Tight High, Truck, FTL, 2 days, 8 tuần, 82%, CI 0,9342. Kho NL / TP là 415 / 1.320. Pack SS / lot là 2,9 / 1,9 tuần. Lô Mango 2,5 tuần. Giữ mọi ô khác của Cân bằng. ROI 31,53%, ROBUST 29,71%. Chênh ROBUST chỉ 0,04 điểm tính trên số chưa làm tròn. Nếu mỗi phép thử ROBUST của AA Packs mất thêm khoảng 1.615 € chi phí so với Tight, giữ mọi yếu tố khác và vốn, lợi thế này biến mất. Chọn bản Tight nếu chưa kiểm được chất lượng và khả năng giao của AA Packs. [Tệp so sánh bản Tight](scripts/du_phong_tight.json).

**Nếu lo 5 NCC cùng giao kém** [model]. Một đối chứng riêng với Swiss Fill 2 đạt 29,66% / 27,89% và qua kiểm SL khi giảm 5 điểm độ tin cậy. Bộ này đổi thêm kho, tồn, hợp đồng và hạn dùng. Giá phải trả so với AT là 0,62 điểm ROBUST. [Chi tiết phép thử](scripts/fine5-result.json).

## 5. Độ nhạy và xung đột giữa 4 VP

[model] Thử từng nhóm trên gốc. Khi đổi khuyến mãi hoặc danh mục, tự đặt lại dự báo gần cầu nhất. Xếp theo chênh ROBUST. Lấy biến thể tốt nhất qua lọc sơ bộ của từng nhóm. Nếu không có, giữ 1 số đối chứng ở cuối và ghi lý do. Bảng này đo độ nhạy. Chưa áp kiểm tra web sâu vì ngay gốc cũng đỏ ops-line.

| Phòng | Nhóm | Lượt | Thay đổi trên gốc | ROI % | Δ chính | ROBUST % | Δ ROBUST | Lý do loại |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Sales | SL chung | 7 | 95% | 25,38 | +2,99 | 24,04 | +2,99 | — |
| Ops | Dây chuyền | 3 | TopSpeed 1 | 24,23 | +1,84 | 22,94 | +1,89 | — |
| Sales | SL | 33 | SAVE 95% | 23,90 | +1,51 | 22,57 | +1,51 | — |
| Pur | Đúng hạn | 95 | Orange 84% | 22,67 | +0,28 | 21,37 | +0,32 | — |
| Sales | Đơn vị bán | 6 | Super Pallet | 22,61 | +0,22 | 21,27 | +0,22 | — |
| Sales | Khuyến mãi | 9 | Super None | 22,60 | +0,21 | 21,27 | +0,21 | — |
| SC | SS NL | 89 | Orange 2,8 tuần | 22,50 | +0,11 | 21,22 | +0,16 | — |
| Ops | Ô kho TP | 12 | 1300 | 22,54 | +0,15 | 21,20 | +0,15 | — |
| Sales | Chốt đơn | 9 | SAVE 12.00 | 22,82 | +0,42 | 21,20 | +0,15 | — |
| Ops | Ô kho NL | 11 | 400 | 22,53 | +0,13 | 21,19 | +0,13 | — |
| SC | SS TP | 128 | Orange 1L 2,6 tuần | 22,52 | +0,13 | 21,17 | +0,12 | — |
| Sales | KM chung | 3 | None | 22,42 | +0,03 | 21,12 | +0,06 | — |
| Pur | Chất lượng | 10 | Vitamin C Poor | 22,45 | +0,05 | 21,11 | +0,05 | — |
| Ops | Kiểm NL | 5 | Tắt Vitamin C | 22,40 | +0,01 | 21,06 | +0,01 | — |
| SC | Lô NL | 92 | Vitamin C 2,5 tuần | 22,40 | +0,01 | 21,06 | +0,01 | — |
| Pur | Cửa sổ | 15 | PET 2 days | 22,40 | +0,00 | 21,06 | +0,00 | — |
| Pur | Hạn trả | 35 | Vitamin C 7 | 22,38 | -0,01 | 21,04 | -0,01 | — |
| Ops | Bảo trì | 2 | Extensive | 22,34 | -0,05 | 21,01 | -0,05 | — |
| Pur | Đơn vị mua | 9 | Pack Pallet | 22,33 | -0,07 | 20,99 | -0,07 | — |
| Sales | Hạn dùng | 39 | Convi 67% | 22,32 | -0,08 | 20,98 | -0,08 | — |
| Ops | FTE kho NL | 4 | 1 | 22,28 | -0,11 | 20,94 | -0,11 | — |
| Sales | Hạn thu | 21 | Super 2 | 22,21 | -0,18 | 20,88 | -0,17 | — |
| Ops | FTE kho TP | 6 | 4 | 22,21 | -0,18 | 20,87 | -0,18 | — |
| Pur | Niêm yết | 17 | AA Packs | 22,18 | -0,22 | 20,84 | -0,21 | — |
| Sales | Bỏ cặp | 15 | Super · Mango 1L | 22,16 | -0,24 | 20,82 | -0,23 | — |
| Pur | Đổi NCC | 20 | Domanga Boat | 22,10 | -0,29 | 20,76 | -0,29 | — |
| Sales | Hạn chung | 8 | 65% | 21,94 | -0,45 | 20,60 | -0,45 | — |
| Pur | NCC phụ | 11 | Novarcis | 21,84 | -0,55 | 20,50 | -0,55 | — |
| Ops | Chia trộn | 42 | Fruitmix MQ + FMM 4000 | 21,17 | -1,22 | 19,87 | -1,18 | — |
| Sales | Bỏ SKU | 6 | Mango 1L | 20,98 | -1,41 | 19,68 | -1,38 | — |
| Ops | Máy trộn | 2 | FMM 4000 | 19,77 | -2,62 | 18,36 | -2,70 | — |
| Ops | Chia dây chuyền | 144 | Swiss Fill 2 + MultiFlex 1, 3+2 ca | 18,97 | -3,42 | 17,68 | -3,37 | — |
| Ops | Số ca | 4 | 3 | 23,27 | +0,88 | 22,14 | +1,09 | đỏ |
| Sales | Forecast | 30 | C-power 1L -10% | 22,60 | +0,21 | 21,26 | +0,21 | đỏ, lệch dự báo |
| SC | Chu kỳ | 144 | C-power 1L 4 | 22,56 | +0,17 | 21,24 | +0,19 | điện/nước |
| Sales | Thiếu hàng | 2 | First come, first served | 22,39 | 0,00 | 21,05 | 0,00 | ô cấm |
| SC | Frozen | 5 | 1 | 22,39 | 0,00 | 21,05 | 0,00 | ô cấm |
| Ops | Intake | 8 | 2 | 22,39 | +0,00 | 21,05 | -0,00 | Tank, điện/nước |
| Ops | SMED | 1 | Tắt | 22,10 | -0,29 | 20,87 | -0,19 | đỏ |
| Ops | Đào tạo | 1 | Tắt | 21,95 | -0,44 | 20,74 | -0,32 | đỏ |
| Ops | Tăng tốc | 1 | Tắt | 21,86 | -0,53 | 20,60 | -0,45 | đỏ, điện/nước |

Trong 1.105 lượt, 339 qua lọc đầu [model]. Mức hứa chung 95% là thay đổi đơn lẻ mạnh nhất. Tăng hứa riêng SAVE lên 95% có giá trị lớn vì hợp đồng này chiếm 56,25% doanh số hợp đồng gốc. Hạ Vitamin C xuống Poor, bỏ kiểm hàng hoặc bẻ dự báo đều bị gạt ở vòng quyết định. Model chưa phản ánh đầy đủ cái giá về chất lượng.

Đã thử 4 dây chuyền, 3 máy trộn, 1–5 ca, cả 5 ô kiểm NL, bảo trì, huấn luyện và các tùy chọn theo máy. Đã quét 1–25 ngày cho từng SKU, SS và lô theo NL, SS TP, frozen 1–6 tuần. Đã thử 22 NCC gồm 5 NCC gốc, các tuyến vận chuyển khả dụng, đơn vị, hạng chất lượng, cửa sổ, thanh toán 1–8 và độ tin cậy. Sales thử đủ 6 điều khoản mở mỗi khách, 15 ô danh mục, forecast, shortage. Chưa thử mọi tổ hợp có thể có.

### Từng VP tự tối ưu rồi ghép

[model] Mỗi VP đổi riêng phòng mình. Pur giảm CI. Ops giảm tỷ lệ chi phí. Sales tăng giá trị hợp đồng theo bài học R1. SC giảm vốn tồn. Tách riêng doanh thu thực thu đúng điểm Sales của trọng tài. Bảng ghi biến động so với gốc. Tỷ lệ Ops tính bằng điểm, CI là chênh chỉ số.

| Đề xuất | Δ CI ↓ | Δ Ops ↓ | Δ hợp đồng € ↑ | Δ thu € ↑ | Δ tồn € ↓ | Δ vốn € | ROI % | ROBUST % | Cờ sơ bộ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Purchasing | -0,0301 | +0,22 | 0 | -12.607 | +42.490 | +388.377 | 18,62 | 17,46 | — |
| Operations | 0,0000 | -2,43 | 0 | -6.777 | -13.691 | +61.313 | 24,55 | 23,27 | — |
| Sales | 0,0000 | -0,68 | +320.806 | +181.687 | +62 | +793.103 | 20,67 | 19,08 | — |
| Supply Chain | 0,0000 | -0,13 | 0 | -14.977 | -37.715 | -39.691 | 22,34 | 21,05 | — |
| Ghép 4 bộ riêng | -0,0301 | -2,95 | +320.806 | +140.593 | -3.528 | +1.210.278 | 19,30 | 17,14 | đỏ, đệm, bao bì |
| Cân bằng | -0,0266 | -4,10 | +410.221 | +293.472 | -3.857 | +78.317 | 31,58 | 29,76 | — |

1. **Pur** trả sau 1 tuần cả 5 hợp đồng để giảm CI. Chuyển PET sang L’astique, Mango sang Home Grown. Vốn tăng 388.377 €. Điều này giải thích vì sao CB vẫn trả sau 8 tuần [model].
2. **Ops** chọn TopSpeed 1, kho 390 / 1.310, tắt kiểm Mango và Vitamin C. Tỷ lệ chi phí giảm 2,43 điểm. Doanh thu giảm 6.777 €. CB giữ kiểm hàng [model].
3. **Sales** chọn 97 / 98 / 95%, thu tiền sau 6 tuần, bán Box. Tăng hợp đồng 320.806 € nhưng tăng vốn 793.103 €. CB thu sau 1 tuần [model].
4. **SC** đưa SS Orange về 2,8 tuần, lô Mango còn 0,2 tuần. Giảm vốn tồn 37.715 €, mất 14.977 € thực thu [model].

Ghép cơ học làm Super và Convi hụt 0,23 và 0,22 điểm so với hứa. Cờ sc-sl đỏ, dùng Pack Middle với TopSpeed. Loại. CB cải thiện cả 4 điểm phòng so với gốc [model].

## 6. Đòn bẩy mới, tương tác và đóng góp

[model] Nhóm thử ghép có lặp giữa các điểm xuất phát. Lượt dưới đây là lượt đưa vào nhóm, đã tính khử trùng riêng trong tổng 171.333. Dòng nhiều máy, danh mục, dual lấy đại diện tốt theo ROBUST với lọc đầu và ngưỡng thuê ngoài trung tâm. Chưa tính chúng là đủ điều kiện nộp.

| Nhóm | Lượt | Qua lọc đầu | Còn sau kiểm thuê ngoài | ROI / ROBUST, % | Quyết định |
| --- | --- | --- | --- | --- | --- |
| 2 dây chuyền | 2.016 | 234 | 234 | 27,25 / 25,70 | Bỏ. Chi phí máy và vốn cao. |
| 3 dây chuyền | 560 | 60 | 60 | 24,33 / 22,87 | Bỏ. Chia tiếp làm mất thêm lợi nhuận. |
| 2 máy trộn | 432 | 150 | 76 | 30,03 / 28,34 | Bỏ. Máy chính còn dư công suất. |
| 3 máy trộn | 432 | 170 | 84 | 26,89 / 25,35 | Bỏ. Đầu tư dư. |
| Bỏ cặp hoặc SKU | 1.260 | 815 | 625 | 31,05 / 29,32 | Bỏ. Tốt nhất nhóm bỏ Super × O/Mango 1L. CI chưa đo. |
| NCC phụ | 672 | 246 | 121 | 30,84 / 29,10 | Bỏ. Đại diện dùng Fruta del Sol cho Mango. Độ phủ còn giả định. |
| Forecast × SS | 360 | 66 | 35 | 31,33 / 29,60 | Chọn % gần cầu. Điểm tốt nhất nhóm là trường hợp không bẻ dự báo. |

Chia thêm máy đã thử extraLines, extraMixers, skuLine và skuMixer cho nhiều nhóm 1L, PET, cặp nhỏ và SKU riêng. Thử bật/tắt tăng tốc và SMED, thêm tối đa 2 dây chuyền và 2 máy trộn. Không suy diễn dây chuyền trùng loại chưa có trên web. Mỗi NCC phụ tốn 40.000 €/năm [game]. Hệ số bao phủ 1 [model] chưa được xác nhận.

| [game] Niêm yết R2 | CI niêm yết [game] | ROI / ROBUST % [model] | Lý do bỏ |
| --- | --- | --- | --- |
| Laranja Grande | 0,9820 | 19,82 / 18,54 | Orange Poor, Tank, vi phạm chất lượng |
| Dose | 1,1902 | 21,00 / 19,68 | Poor, Tank, giờ máy vượt gốc |

**Promotion và forecast** [model]. CB dùng None / None / Heavy. So với trả lại Light ở cả 3 và forecast 0%, tăng 1,97 điểm chính và 1,87 điểm ROBUST. Tăng forecast 5% cho 3 SKU 1L. Khách SAVE mua nhiều 1L. PET tăng ít, giữ 0%. Web game cần nhập forecast riêng. Dùng cả 6 SKU cho mọi khách được mở.

### Tương tác quanh Cân bằng

[model] Mỗi hàng là một thí nghiệm. Số 0 giữ CB. A, B, C là các thao tác dưới đây, AB là làm cả hai. Mỗi ô ghi ROI / ROBUST theo %. Dấu † là có cờ loại. Gạch ngang là không có yếu tố thứ ba.

1. A hứa lại 92% cả 3. B trả SS TP về gốc. C trả interval về gốc.
2. A giảm máy chính còn 3 ca. B thêm FMM 4000. C thêm MultiFlex 1 chạy 1 ca có SMED và speed. Cả hai máy phụ nhận O/Mango 1L và O/C-power PET ở công đoạn tương ứng.
3. A đặt forecast 0% cả 6. B trả SS TP về gốc.
4. A bỏ Super × O/Mango 1L và chỉnh dự báo. B mở kho TP về 1.465.
5. A đổi PET sang L’astique. B đổi cam kết PET lên 93%. C tăng SS PET từ 1,4 lên 1,9 tuần.

| Nhóm | 0 | A | B | AB | C | AC | BC | ABC |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SL, SS TP, chu kỳ | 31,58 / 29,76 | 27,83 / 26,15 | 30,13 / 28,51 † | 26,41 / 24,84 † | 32,19 / 29,70 † | 28,43 / 26,81 † | 31,26 / 29,56 † | 27,53 / 25,98 † |
| Ca, trộn, dây chuyền | 31,58 / 29,76 | 32,58 / 29,52 † | 30,05 / 28,28 | 31,02 / 28,05 † | 27,57 / 25,92 | 29,14 / 27,28 † | 26,20 / 24,59 | 27,72 / 25,91 † |
| Forecast, SS TP | 31,58 / 29,76 | 31,93 / 29,54 † | 30,13 / 28,51 † | 31,11 / 29,44 † | — | — | — | — |
| Danh mục, kho TP | 31,58 / 29,76 | 31,18 / 29,36 | 31,48 / 29,66 | 31,06 / 29,25 | — | — | — | — |
| NCC PET, độ tin cậy, SS NL | 31,58 / 29,76 | 30,74 / 28,83 † | 31,45 / 29,67 | 30,75 / 28,94 | 30,84 / 29,06 | 30,09 / 28,29 | 30,67 / 28,89 | 30,00 / 28,21 |

3 ca đẩy ROI chính lên 32,58% nhưng giảm SL và đỏ. Thêm máy trộn lẫn dây chuyền không cứu được ROBUST. Tăng SS PET giúp L’astique hết đỏ, song chiếm thêm vốn. Bỏ một cặp của Super vẫn kém CB khi trả kho về gốc. Hạ forecast về 0% trong khi vẫn chạy Heavy tạo số đẹp ở cột chính, làm hỏng đệm SL [model].

### Bỏ từng nhóm khỏi từng phương án

[model] Đặt riêng nhóm về giá trị gốc, giữ nguyên phần còn lại. Xếp giảm dần theo số điểm ROI chính mất đi. Số dương là đóng góp. Số âm nghĩa là bỏ nhóm sẽ tăng ROI chính. Phải xem cùng cờ và ROBUST. Không cộng các hàng. Dòng “NCC + cam kết” đã bao gồm 2 dòng kiểm riêng tên NCC và cam kết. Các ô giữ nguyên tạo chênh 0 nên lược khỏi bảng.

“Đỏ” là cảnh báo eval. “Đỏ web” là vấn đề trên giao diện. “Đệm” là thấp hơn ngưỡng dự phòng. “CI” cần đo Negotiate trước, điểm chỉ dùng chẩn đoán. “Điện/nước” là vượt giờ gốc. Chi tiết từng ID ở [nhật ký kiểm](scripts/audit.json).

#### AN TOÀN

| Bỏ nhóm | ROI còn % | Mất chính | ROBUST còn % | Mất ROBUST | Cờ khi bỏ |
| --- | --- | --- | --- | --- | --- |
| Hứa SL | 27,03 | +3,30 | 25,32 | +3,19 | — |
| SS TP | 27,16 | +3,17 | 25,68 | +2,83 | đỏ, đỏ web |
| NCC + cam kết | 29,61 | +0,72 | 27,82 | +0,69 | — |
| Cam kết NCC | 29,61 | +0,72 | 27,82 | +0,69 | — |
| KM + forecast | 29,64 | +0,69 | 27,66 | +0,85 | đỏ |
| Dây chuyền | 29,67 | +0,66 | 27,68 | +0,83 | đỏ, điện/nước, đỏ web |
| Kho TP | 29,74 | +0,59 | 27,92 | +0,59 | — |
| Hạn dùng | 29,78 | +0,55 | 27,96 | +0,55 | — |
| Giờ chốt | 30,04 | +0,29 | 28,27 | +0,24 | — |
| Đơn vị bán | 30,06 | +0,27 | 28,24 | +0,27 | — |
| SS NL | 30,12 | +0,21 | 28,05 | +0,46 | đỏ |
| Kho NL | 30,15 | +0,18 | 28,33 | +0,18 | — |
| Lô NL | 30,16 | +0,17 | 28,30 | +0,21 | đỏ |
| Chu kỳ | 30,36 | -0,03 | 28,50 | +0,01 | đỏ |

#### CÂN BẰNG

| Bỏ nhóm | ROI còn % | Mất chính | ROBUST còn % | Mất ROBUST | Cờ khi bỏ |
| --- | --- | --- | --- | --- | --- |
| Hứa SL | 27,83 | +3,74 | 26,15 | +3,60 | — |
| KM + forecast | 29,61 | +1,97 | 27,88 | +1,87 | — |
| Dây chuyền | 29,64 | +1,93 | 27,80 | +1,95 | điện/nước, đỏ web |
| SS TP | 30,13 | +1,45 | 28,51 | +1,24 | đỏ, đỏ web |
| NCC + cam kết | 30,73 | +0,85 | 28,97 | +0,78 | — |
| Cam kết NCC | 30,75 | +0,83 | 28,99 | +0,77 | — |
| Giờ chốt | 31,24 | +0,34 | 29,30 | +0,46 | đệm |
| Đơn vị bán | 31,27 | +0,30 | 29,45 | +0,30 | — |
| Chỉ đổi NCC | 31,34 | +0,24 | 29,50 | +0,25 | CI |
| Hạn dùng | 31,42 | +0,15 | 29,60 | +0,15 | — |
| Lô NL | 31,44 | +0,13 | 29,56 | +0,20 | đỏ |
| Kho NL | 31,44 | +0,13 | 29,62 | +0,13 | — |
| Kho TP | 31,48 | +0,10 | 29,66 | +0,10 | — |
| SS NL | 31,48 | +0,10 | 29,28 | +0,48 | đỏ, đệm |
| Chu kỳ | 32,19 | -0,61 | 29,70 | +0,06 | đỏ, đệm, đỏ web |

#### TẤN CÔNG

| Bỏ nhóm | ROI còn % | Mất chính | ROBUST còn % | Mất ROBUST | Cờ khi bỏ |
| --- | --- | --- | --- | --- | --- |
| Hứa SL | 27,99 | +4,03 | 26,20 | +3,16 | — |
| KM + forecast | 30,05 | +1,97 | 27,55 | +1,81 | — |
| Dây chuyền | 30,09 | +1,92 | 27,43 | +1,93 | điện/nước, đỏ web |
| SS TP | 30,52 | +1,50 | 28,36 | +1,00 | đỏ, đỏ web |
| NCC + cam kết | 31,19 | +0,83 | 28,72 | +0,64 | — |
| Cam kết NCC | 31,21 | +0,81 | 28,74 | +0,62 | — |
| Giờ chốt | 31,54 | +0,48 | 28,97 | +0,39 | đệm |
| Đơn vị bán | 31,71 | +0,30 | 29,06 | +0,30 | — |
| Hạn dùng | 31,86 | +0,16 | 29,20 | +0,16 | — |
| Kho NL | 31,88 | +0,13 | 29,23 | +0,13 | — |
| Lô NL | 31,88 | +0,13 | 29,12 | +0,24 | đỏ, đệm |
| Kho TP | 31,91 | +0,11 | 29,26 | +0,11 | — |
| SS NL | 31,93 | +0,09 | 28,79 | +0,57 | đỏ, đệm |
| Chỉ đổi NCC | 31,97 | +0,04 | 29,30 | +0,06 | đệm |
| Chu kỳ | 32,58 | -0,56 | 29,17 | +0,19 | đỏ, đệm, đỏ web |

Điểm mấu chốt [model] là hứa SL và chọn khuyến mãi. Riêng CB, đảo interval về gốc đẩy ROI chính lên 32,19% nhưng làm đỏ. Không áp dụng rút chu kỳ đồng loạt của R1 cho bộ máy và mức hứa mới. Thử đồng bộ hạn 72% cho CB cũng đỏ tuổi tồn và thuê ngoài. Chốt 69% cho cả 3.

<a id="nhap"></a>

## 7. ĐIỀN GAME · CÂN BẰNG

Bảng nhập dưới đây dùng giá trị đang nhập [game] → đề xuất [model]. “Giữ” là để nguyên giá trị ghi bên cạnh. NL là nguyên liệu. TP là thành phẩm. SS là tồn kho an toàn. Thực hiện theo tên SKU, vì thứ tự 2 SKU 1L có thể khác giữa bảng và ứng dụng. Kiểm mục 8 trước khi xác nhận hợp đồng.

### Purchasing · 5 hợp đồng

| NL | NCC | Quality | Transport | Trade unit | Delivery window | Trả sau, tuần | Đúng hạn |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Pack | Tight → AA Packs | giữ High | giữ Truck | giữ FTL | giữ 2 days | giữ 8 | 87% → 81% |
| PET | giữ Transparant | giữ High | giữ Truck | giữ FTL | giữ 1 day | giữ 8 | 93% → 88% |
| Orange | giữ Squeeze | giữ High | giữ Boat | giữ Tank | giữ 2 days | giữ 8 | 88% → 83% |
| Mango | giữ Bio Mango | giữ High | giữ Boat | giữ IBC | giữ 1 week | giữ 8 | giữ 98% |
| Vitamin C | giữ C Plus Plus | giữ Middle | giữ Boat | giữ IBC | giữ 2 days | giữ 8 | 90% → 85% |

| NL | Nguồn phụ | Kiểm hàng của Ops | Đúng hạn dự báo [model] | Loại [model] | Sẵn có [model] |
| --- | --- | --- | --- | --- | --- |
| Pack | Giữ khóa | giữ No | 71,80% | 3,50% | 99,889% |
| PET | Giữ khóa | giữ No | 79,30% | 2,80% | 99,702% |
| Orange | Giữ không chọn | giữ No | 68,00% | 0,90% | 99,844% |
| Mango | Giữ không chọn | giữ Yes | 96,70% | 1,80% | 99,966% |
| Vitamin C | Giữ không chọn | giữ Yes | 77,20% | 7,40% | 99,539% |

Chỉ thay nhà cung cấp Pack. Đối chiếu AA Packs trước khi kết thúc Tight. Không mở hợp đồng thứ 6. Đúng hạn **cam kết** nhập 81 / 88 / 83 / 98 / 85%. Tỷ lệ dự báo ở bảng thứ hai là đầu ra. Riêng AA Packs, CI do bảng game cung cấp. Tỷ lệ giao 71,80% và loại 3,50% đều do model ước tính. Chênh lệch này đặc biệt lớn với Squeeze. Chú ý lại ô kiểm hàng sau khi thay NCC.

### Sales · 3 khách

| Khách | SL type khóa | SL hứa | Shelf life | Chốt đơn | Đơn vị | Thu sau, tuần | Pressure | Horizon khóa |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Super | giữ Order lines | 92% → 96% | 68% → 69% | giữ 17.00 | Box → Pallet | giữ 1 | Light → None | giữ Middle |
| Convi | giữ Order lines | 92% → 97% | 68% → 69% | giữ 12.00 | Pallet layer → Pallet | giữ 1 | Light → None | giữ Middle |
| SAVE | giữ Order lines | 92% → 96% | 68% → 69% | 20.00 → 14.00 | giữ Pallet | giữ 1 | Light → Heavy | giữ Long |

Shortage rule giữ **Proportional**. Customer priority giữ Super → Convi → SAVE trong dữ liệu, không kích hoạt khi dùng Proportional. Không đổi loại SL hoặc horizon.

| SKU | Super | Convi | SAVE | Forecast % | Nhu cầu tuần [game] | Forecast tuần [model] | Cầu dự báo [model] |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Orange 1L | giữ bán | giữ khóa | giữ bán | 0% → +5% | 125.900 | 132.195 | 132.133 |
| Orange/Mango 1L | giữ bán | giữ khóa | giữ bán | 0% → +5% | 11.000 | 11.550 | 11.586 |
| Orange/Mango+C 1L | giữ bán | giữ khóa | giữ bán | 0% → +5% | 41.900 | 43.995 | 43.949 |
| Orange PET | giữ bán | giữ bán | giữ bán | giữ 0% | 166.100 | 166.100 | 167.253 |
| Orange/C-power PET | giữ bán | giữ bán | giữ bán | giữ 0% | 18.000 | 18.000 | 18.170 |
| Orange/Mango PET | giữ bán | giữ bán | giữ bán | giữ 0% | 51.300 | 51.300 | 51.559 |

Category management giữ 15 ô bán và 3 ô khóa. Nhập forecast bằng % theo hàng. Không gõ cột dự báo nhu cầu vào ô phần trăm.

### Operations · kho, máy và gán SKU

| Màn hình | Ô | Giá trị |
| --- | --- | --- |
| Inbound | Pallet locations NL | 500 → 406 |
| Inbound | Permanent FTE NL | giữ 2 |
| Inbound | Intake | giữ 3 ngày |
| Inbound | Inspection 5 NCC | giữ No / No / No / Yes / Yes theo bảng Purchasing |
| Mixing | Máy chính | giữ Fruitmix MQ |
| Mixing | Máy thêm 1 và 2 | giữ trống cả 2 |
| Bottling | Dây chuyền chính | Swiss Fill 1 → TopSpeed 1 |
| Bottling | Shifts | giữ 4 |
| Bottling | SMED | giữ Yes |
| Bottling | Increase speed | giữ Yes |
| Bottling | Preventive maintenance | giữ A little (Minimal) |
| Bottling | Solve breakdowns training | giữ Yes |
| Bottling | Dây thêm 1 và 2 | giữ trống cả 2. Ca, SMED, speed của cả 2 không áp dụng |
| Outbound | Pallet locations TP | 1465 → 1324 |
| Outbound | Permanent FTE TP | giữ 3 |

Nếu đổi máy làm reset các ô, đặt lại 4 ca, SMED và tăng tốc. Gán đủ từng SKU theo bảng tiếp theo. Trong JSON, skuLine và skuMixer rỗng nghĩa là dùng máy chính cho cả 6.

### Supply Chain · 5 NL và 6 TP

Frozen period giữ **3 tuần**. Bảng đầu tính theo tuần. Interval ở bảng sau tính theo ngày. Cột cuối dùng để kiểm tuổi, không phải ô nhập.

| NL | SS tuần | Lot size tuần |
| --- | --- | --- |
| Pack | 2,1 → 2,5 | 1,2 → 1,9 |
| PET | giữ 1,4 | 0,3 → 0,1 |
| Orange | 4 → 4,9 | giữ 0,5 |
| Mango | 4,6 → 4,2 | 2,6 → 2,4 |
| Vitamin C | 4,4 → 4,8 | 2,1 → 2 |

| SKU | Interval ngày | SS TP tuần | Máy trộn | Dây chuyền | Tuổi lớn nhất / trần, tuần [model] |
| --- | --- | --- | --- | --- | --- |
| Orange 1L | 4 → 6 | 2,8 → 2,4 | giữ Fruitmix MQ | Swiss Fill 1 → TopSpeed 1 | 3,60 / 6,20 |
| Orange/Mango 1L | 15 → 18 | 2,2 → 1,6 | giữ Fruitmix MQ | Swiss Fill 1 → TopSpeed 1 | 5,18 / 6,20 |
| Orange/Mango+C 1L | 6 → 9 | 2,5 → 2 | giữ Fruitmix MQ | Swiss Fill 1 → TopSpeed 1 | 3,80 / 6,20 |
| Orange PET | giữ 8 | 2 → 1,8 | giữ Fruitmix MQ | Swiss Fill 1 → TopSpeed 1 | 3,35 / 6,20 |
| Orange/C-power PET | 15 → 19 | 2,7 → 2 | giữ Fruitmix MQ | Swiss Fill 1 → TopSpeed 1 | 5,74 / 6,20 |
| Orange/Mango PET | 10 → 14 | 2,4 → 1,8 | giữ Fruitmix MQ | Swiss Fill 1 → TopSpeed 1 | 4,56 / 6,20 |

### Nếu đội chọn bộ khác

[model] Bảng này ghi số cuối cùng cần nhập. Các ô không liệt kê giữ y như Cân bằng. Đọc lần lượt theo thứ tự các hàng trong từng bảng trên. Không trộn riêng một cột của hai phương án.

| Ô | An toàn | Cân bằng | Tấn công |
| --- | --- | --- | --- |
| Dây cho cả 6 SKU | Swiss Fill 2 | TopSpeed 1 | TopSpeed 1 |
| Kho NL / TP | 385 / 1115 | 406 / 1324 | 405 / 1319 |
| NCC Pack | Tight | AA Packs | AA Packs |
| Đúng hạn 5 NL, % | 82 / 90 / 83 / 98 / 87 | 81 / 88 / 83 / 98 / 85 | 82 / 88 / 83 / 98 / 85 |
| SS 5 NL, tuần | 2,8 / 1,2 / 4,9 / 3,8 / 4,2 | 2,5 / 1,4 / 4,9 / 4,2 / 4,8 | 2,4 / 1,4 / 4,9 / 4,2 / 4,8 |
| Lô 5 NL, tuần | 1,1 / 0,1 / 0,5 / 2,4 / 2,1 | 1,9 / 0,1 / 0,5 / 2,4 / 2 | 1,6 / 0,1 / 0,5 / 2,4 / 2 |
| SL hứa 3 khách, % | 96 / 96 / 95 | 96 / 97 / 96 | 97 / 98 / 96 |
| Hạn dùng 3 khách, % | 71 / 71 / 71 | 69 / 69 / 69 | 69 / 69 / 69 |
| Giờ chốt | 17.00 / 14.00 / 14.00 | 17.00 / 12.00 / 14.00 | 20.00 / 12.00 / 12.00 |
| Khuyến mãi | None / Heavy / None | None / None / Heavy | None / None / Heavy |
| Forecast 6 SKU, % | 0 / 0 / 0 / 5 / 5 / 5 | 5 / 5 / 5 / 0 / 0 / 0 | 5 / 5 / 5 / 0 / 0 / 0 |
| Interval 6 SKU, ngày | 4 / 15 / 8 / 8 / 19 / 10 | 6 / 18 / 9 / 8 / 19 / 14 | 6 / 18 / 9 / 8 / 19 / 14 |
| SS 6 TP, tuần | 2,2 / 1,2 / 1,7 / 1,5 / 1,4 / 1,5 | 2,4 / 1,6 / 2 / 1,8 / 2 / 1,8 | 2,4 / 1,6 / 2 / 1,7 / 2 / 1,8 |

<a id="do"></a>

## 8. Đo trong game trước khi xác nhận

**1. Negotiate.** Xem trước cả 5 hợp đồng mua và 3 hợp đồng bán, có đủ điều khoản mới. So CI sau khi tính với bảng. Các số dưới đây là CI trọng tài [model], chưa phải kết quả đàm phán mới. Mỗi bộ có 7 CI table, 1 CI game giữ nguyên của Bio Mango, 0 estimate. Nếu CI hiển thị khác, lưu số đo và chấm lại trước khi chốt. Không tự điền CI giả định.

| CI cần so | Gốc [model] | An toàn | Cân bằng | Tấn công | Cơ sở 3 bộ |
| --- | --- | --- | --- | --- | --- |
| Pack | 0,9692 | 0,9342 | 0,9412 | 0,9482 | table |
| PET | 0,9998 | 0,9788 | 0,9648 | 0,9648 | table |
| Orange | 0,9521 | 0,9171 | 0,9171 | 0,9171 | table |
| Mango | 0,9891 | 0,9891 | 0,9891 | 0,9891 | game |
| Vitamin C | 0,7410 | 0,7200 | 0,7060 | 0,7060 | table |
| Super | 0,9318 | 1,0401 | 1,0221 | 1,0351 | table |
| Convi | 0,9479 | 1,0322 | 1,0432 | 1,0597 | table |
| SAVE | 0,9253 | 0,9838 | 0,9783 | 0,9753 | table |

**2. Kiểm NCC và bao bì.** AA Packs niêm yết 90% đúng hạn, còn 10% công suất, không chứng nhận [game]. Đề xuất trả sau 8 tuần, giao FTL, High, cửa sổ 2 ngày, cam kết 81%. Xác nhận đủ điều kiện chọn. Cần đặc biệt kiểm giá, thông báo chất lượng và từ chối hàng của Pack, PET. Số thực tế R2 còn thiếu dữ liệu. Nếu có tín hiệu xấu về AA Packs, ưu tiên bản Tight ở mục 4. Nếu rủi ro ở chính TopSpeed, ưu tiên An toàn.

**3. Production interval tool.** [game] Mốc Swiss Fill 1 gốc là 99,5 giờ/tuần. [model] Nhập đúng forecast, máy, 4 ca, SMED và speed. Chọn lần lượt interval dưới đây. Đối chiếu giờ chạy, đổi công thức, đổi cỡ, tổng, tải và ghi chi phí tool hiển thị. Chênh vì làm tròn có thể xuất hiện. Nếu lệch đáng kể, kiểm lại thứ tự 1L, gán SKU và các công tắc trước khi dùng số ROI.

| [model] Bộ | Interval theo tên ở mục 7 | Run h | Formula h | Size h | Tổng tool h | Tải tool | Tổng model h |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Gốc | 4/15/6/8/15/10 | 90,70 | 5,96 | 2,88 | 99,54 | 69,13% | 111,32 |
| AN TOÀN | 4/15/8/8/19/10 | 82,13 | 5,53 | 2,88 | 90,54 | 62,88% | 100,33 |
| CÂN BẰNG | 6/18/9/8/19/14 | 78,29 | 6,72 | 3,85 | 88,86 | 61,71% | 100,11 |
| TẤN CÔNG | 6/18/9/8/19/14 | 78,29 | 6,72 | 3,85 | 88,86 | 61,71% | 100,08 |

Tool dùng forecast, bỏ giờ hỏng và bảo trì. Model dùng sản lượng cần chạy và hệ số đổi công thức đã hiệu chỉnh. Tại Cân bằng, model dùng 82,68 giờ chạy + 9,92 giờ đổi + 6,51 giờ hỏng + 1,00 giờ bảo trì. Số tool và số model có mục đích khác nhau [model].

**4. Đọc lại trước khi nộp.** Một người đối chiếu 5 NCC và 3 khách. Một người kiểm 15 ô bán, 6 forecast và 12 gán máy. Hai VP còn lại kiểm kho, tồn, chu kỳ và dấu cảnh báo. Đối chiếu hứa SAVE với mức đã trừ 1,7 điểm. Tránh thay riêng 1 ô theo cột ROI chính.

## 9. Model yếu ở đâu

1. **Dự báo SL.** Neo theo R0 và hiệu chỉnh R1. R1 đạt 22,53% [game] so với 22,39% [model], lệch 0,14 điểm. Sai số giữa các dòng có thể bù nhau. Mức hụt riêng SAVE chưa chắc lặp lại ở deadline mới. ROBUST là trung bình 3 phép thử, không phải xác suất thắng.
2. **Khuyến mãi, forecast, danh mục.** Dùng điểm giữa khoảng cầu. Chưa đo CI khi bỏ cặp khách và SKU. Phí outbound order lines và orders giữ 1.068 € và 8.719 € [model]. Frozen và shortage chưa thay kết quả. Không nhận lợi từ các chỗ này.
3. **Máy.** Tolerance hẹp của TopSpeed chỉ phản ánh một phần rủi ro. Hạng High chưa cho biết cụ thể bao nhiêu bao bì sẽ bị loại. Chưa có dữ liệu thực về AA Packs với TopSpeed. Kiểm hàng nguyên liệu ngoài bao bì có chi phí, chưa lượng hóa đủ lợi ích. Máy trộn vượt 100% chưa kéo SL xuống đúng mức. Interval 1 ngày và máy trùng loại không đủ cơ sở.
4. **Mua và kho.** CI có bảng không bảo đảm giao đúng hạn. Ví dụ Squeeze hứa 83%, giao ước tính 68% [model]. Tồn NL đệm rất quan trọng. Dual có hệ số bao phủ 1. Intake với Tank chưa được nối đủ. Chất lượng nước ép chưa nối đủ sang CI khách. Cam kết SL dưới 80% không dùng để tối ưu.
5. **Điện, nước và tràn kho.** Water / Energy giữ 18.147 / 218.537 € [model]. R1 là 33.689 / 199.884 € [game]. Giờ rửa và chạy chỉ dùng để sàng lọc. Không ghi nhận tiết kiệm tự suy ra. Kết quả R2, CI đàm phán mới, sản lượng khuyến mãi thực và mức thuê ngoài thực đều còn thiếu dữ liệu.

Nguồn đối chiếu gồm data/official/TFC_Official_R2.xlsx, dữ liệu official do repo trích xuất, OFFICIAL_R1_ANALYSIS.md §7–9, ASSUMPTIONS.md §46–51 và notes/R2_official_doc_file.md. [Thống kê](scripts/stats.json) · [Kết quả trọng tài](scripts/judge.txt) · [Kiểm chéo](scripts/audit.mts). Chỉ thử mô phỏng. Chưa thay đổi quyết định trên game thật.
