# Team 102 · Vòng chính thức và điểm xuất phát Round 2

**VSCC 2027 · 12/12/2026 · [main tại 9a40523](https://github.com/zZokkaZz/TFC-what-if-simulator/tree/9a40523f8940c66d5c7829d8e879491e59da175d)**

**R1 đạt 22,53%, hạng 6. R2 đang nhập cho 22,39% trên model và 21,05% theo ROBUST.** Cơ hội rõ nhất là thu được nhiều tiền hơn từ mức phục vụ đã giao. Điểm dễ đánh giá sai nhất là mức phục vụ của SAVE. Khách này chiếm 56,25% doanh thu hợp đồng R1.

Đã đọc lại [01](01_boi_canh.md) và [02](02_model.md). Bản làm việc tại máy ở `766239d`. Tôi dùng bản sao tạm của `origin/main` tại `9a40523` trong `review/codex/` để giữ nguyên repo. Cả 4 file Excel ở máy trùng SHA-256 với bản đã đọc. Tôi đọc `src/ui/Round2Tab.tsx`, chỉ chạy lại bộ gốc. **Chưa tối ưu, chưa lập phương án nộp.**

| Nguồn trong `data/official/` | Số tab | Cách dùng |
|---|---:|---|
| [TFC_Official_R0.xlsx](../../data/official/TFC_Official_R0.xlsx) | 62 | [Game] Kết quả gốc và số neo của mô hình. |
| [TFC_Official_R1.xlsx](../../data/official/TFC_Official_R1.xlsx) | 45 | [Game] Màn hình trước khi đội đổi quyết định. Ví dụ `R1_Ops_decisions!D16` còn 3 ca. |
| [TFC_Official_R1_KQ.xlsx](../../data/official/TFC_Official_R1_KQ.xlsx) | 47 | [Game] 4 tab `R1_*_decisionlog` xác định bộ đã nộp. Finance, báo cáo phòng và xếp hạng xác định kết quả. |
| [TFC_Official_R2.xlsx](../../data/official/TFC_Official_R2.xlsx) | 49 | [Game] Màn hình đã trả về gốc và các lần thử. Chưa có kết quả kinh doanh R2. |

[Game] là số hoặc luật ghi trong file. [Tool] là phép tính thử trong game. [Tính] là phép tính từ số đã ghi. [Model] là kết quả simulator. [Giả thuyết] cần kiểm tra thêm. Tiền tính bằng euro cho 26 tuần, trừ khi ghi theo năm. Chênh ROI và SL tính bằng điểm phần trăm. SL là tỷ lệ đáp ứng theo dòng đơn. CI là chỉ số hợp đồng. SS là tồn an toàn. NL là nguyên liệu, TP là thành phẩm, NCC là nhà cung cấp.

## A. R0 chính thức · Mất €955.744 do giao thiếu

[Game] **ROI −24,14%**. Lợi nhuận hoạt động (OP) −€1.034.494 trên vốn €4.284.753. Lãi gộp €409.469 không đủ bù €1.443.963 chi phí gián tiếp. Nguồn `R0_Finance!B3:B16,B29,B62:B67`.

| Vấn đề | Căn cứ R0 | Hậu quả |
|---|---|---|
| Công suất thiếu | Swiss Fill 1 có 3 ca, 120 giờ/tuần. Chạy 112,1 giờ, đổi mã 7,3 giờ, hỏng 16,8 giờ. Bám kế hoạch 74%. | Tăng ca 19,3 giờ và thuê ngoài 4,7 giờ/tuần. Chi phí tương ứng €137.000 và €66.950. |
| Giao dưới cam kết 90% | Super 87,4%, Convi 88,6%, SAVE 85,9%. SL chung 87,37%. | Phạt €158.819, €114.943 và €681.982. SAVE chiếm 71,36% tiền phạt [tính]. Tổng phạt bằng 26,40% doanh thu hợp đồng €3.619.767. Thực thu €2.664.023. |
| Hàng cũ và kho TP chật | Cả 6 SKU có chu kỳ 15 ngày và SS 2 tuần. [Tính] 2 + 15/5 = 5 tuần, bằng giới hạn tuổi khi hạn dùng 20 tuần và khách đòi còn 75%. | Hủy 11%, phế phẩm €60.384. Kho TP dùng 93,3% của 1.200 chỗ, tràn 12,2%, mất €53.212. |
| Vốn bị giữ trong hàng và thanh toán | Kho NL 1.700 chỗ, sử dụng 79,5%. NL đều có SS 3 tuần, lô 4 tuần. Mango vẫn chỉ sẵn có 95,3%. | Giá trị tồn €546.970. Phải thu trừ phải trả €425.283. Riêng lãi trên tồn €41.023. |

Đối chiếu `R0_Ops_mixing_bottling!B4:M4`, `R0_Ops_warehousing!B3:E6`, `R0_Sales_customer!D3:D5`, `R0_Sales_dashboard!D12,D16`, `R0_SC_component!I3:I7`, `R0_Finance!B22:B44` và `AN_Bottling_line!O5` trong file KQ. Dùng số tổng game khi cộng các dòng đã làm tròn lệch €1.

## B. R1 chính thức · Những gì đội làm và những gì đã kiểm được

### B1. Bộ đã nộp theo bản chốt 09/12

Bản chốt trong `notes/round1_official_phuong_an.md` mục 0–1 khớp các quyết định sau. Đội giữ dự phòng cho PET và Orange. Ví dụ, hạ SS PET còn 1,2 tuần chỉ tăng 0,08 điểm trong gói thử, nhưng nếu Transparant chỉ giao đúng 60%, ROI thận trọng giảm từ 13,4% xuống 9,0% [model lúc chọn]. Nhật ký KQ xác nhận đội giữ 1,4 tuần. Tôi xác định Team 102 theo `R1_Ranking!A1` và xác nhận ở mục 8 của `OFFICIAL_R1_ANALYSIS.md`. Tên Team 48 trong `notes/BRIEFING_R1_official.md` đã lỗi thời.

**Operations [game].** Giữ Fruitmix MQ và Swiss Fill 1. Tăng 3 → 4 ca. Bật bảo trì A little, huấn luyện sửa sự cố, SMED và tăng tốc. Kiểm đầu vào Bio Mango và C Plus Plus. Kho NL từ 1.700 → 500 chỗ, 3 → 2 nhân viên, tiếp nhận 5 → 3 ngày. Kho TP từ 1.200 → 1.465 chỗ, 5 → 3 nhân viên. Nguồn `R1_Ops_decisionlog!B4:C21`.

**Purchasing và SC nguyên liệu [game].** Đổi 3/5 NCC. Trả cả 5 sau 8 tuần. Kỳ hạn cũ là 4 tuần cho 4 NCC đầu, 6 tuần cho Dose. Cột đúng hạn ghi cam kết → thực tế. Cột cuối là SS / lô, tính bằng tuần.

| NL | NCC cũ → nộp | Vận chuyển · đơn vị · chất lượng · cửa sổ | CI | Đúng hạn | Lỗi | Sẵn có | SS / lô |
|---|---|---|---:|---:|---:|---:|---:|
| Pack | Giữ Tight | Truck · FTL · High · 2 ngày | 0,9692 | 87 → 80,6% | 3,5% | 100% | 2,1 / 1,2 |
| PET | L'astique → Transparant | Truck · FTL · High · 1 ngày | 0,9998 | 93 → 89,3% | 2,8% | 100% | 1,4 / 0,3 |
| Orange | Laranja Grande → Squeeze | Boat · Tank · High · 2 ngày | 0,9521 | 88 → 78,0% | 0,9% | 99,7% | 4,0 / 0,5 |
| Mango | Giữ Bio Mango, Poor → High | Boat · IBC · High · 1 tuần | 0,9891 | 98 → 96,7% | 1,8% | 100% | 4,6 / 2,6 |
| Vitamin C | Dose → C Plus Plus | Boat · IBC · Middle · 2 ngày | 0,7410 | 90 → 87,2% | 7,4% | 98,1% | 4,4 / 2,1 |

Nguồn `R1_Pur_decisionlog!A3:C62`, `R1_Pur_supplier!A3:K12`, `R1_SC_component!A3:L7` và `R1_SC_decisionlog!B4:D8`. Giao đúng hạn toàn phòng 83,56% nhưng độ sẵn có 99,75%. Tồn đệm giúp duy trì sản xuất. Riêng Vitamin C là 98,1%, thấp hơn mức 99,4–100% ghi ở mục 5 của phân tích R1.

**SC thành phẩm [game].** Giữ lịch đóng băng 3 tuần. Bảng dùng cùng thứ tự SKU với 12 ô phân máy, 6 ô dự báo và 15 ô danh mục R2 ở mục D. Tên C-power 1L trong code là Orange/Mango+C 1L.

| SKU | Chu kỳ R1, ngày | SS R1, tuần | Hủy R0 → R1 | Cầu tuần trên màn hình R2 | Khách có ô mở R2 |
|---|---:|---:|---:|---:|---|
| Orange 1L | 4 | 2,8 | 12,5 → 1,3% | 125.900 | Super, SAVE |
| Orange/Mango 1L | 15 | 2,2 | 10,1 → 8,3% | 11.000 | Super, SAVE |
| Orange/Mango+C 1L | 6 | 2,5 | 11,4 → 2,6% | 41.900 | Super, SAVE |
| Orange PET | 8 | 2,0 | 9,7 → 0,6% | 166.100 | Super, Convi, SAVE |
| Orange/C-power PET | 15 | 2,7 | 7,8 → 7,3% | 18.000 | Super, Convi, SAVE |
| Orange/Mango PET | 10 | 2,4 | 9,9 → 2,3% | 51.300 | Super, Convi, SAVE |

Nguồn `R1_SC_decisionlog!B9:D17`, `R0_SC_product!J4:J9`, `R1_SC_product!J4:J9`, `R2_Sales_forecasting!B3:E9` và `R2_Sales_catmgmt!A3:E8`. Mỗi SKU có 2 ô phân máy riêng ở R2, một ô cho máy trộn và một ô cho dây chuyền.

**Sales [game].** Cả 3 khách giữ Order lines. SL 90 → 92%, hạn dùng còn lại 75 → 68%. Khách trả sau 1 tuần thay cho 5 / 4 / 2 tuần. Giữ Light, phân hàng Proportional và đủ 15 cặp khách × SKU đang bán.

| Khách | Chốt đơn · đơn vị · thời gian báo khuyến mãi | CI nộp | SL đạt | Hạn còn khi giao | Hợp đồng | Thưởng |
|---|---|---:|---:|---:|---:|---:|
| Super | 17 giờ · Box · Middle | 0,9319 | 97,8% | 82,2% | €742.137 | €34.153 |
| Convi | 12 giờ · Pallet layer · Middle | 0,9479 | 99,1% | 83,4% | €893.849 | €60.895 |
| SAVE | 20 giờ · Pallet · Long | 0,9253 | 96,4% | 83,7% | €2.103.459 | €75.938 |

Nguồn `R1_Sales_decisionlog!A3:E38`, `R1_Sales_customer!B3:M5`, `R1_Finance!B5:B13`. Bảng CI dự báo của Super thấp hơn game 0,0001. Hai khách kia khớp.

### B2. Vì sao ROI tăng 46,67 điểm

[Game] **ROI 22,53%**. OP €814.120. Vốn €3.613.122. Trong `R1_Finance!B3:D76`, cột D cho phép đối chiếu cả phần tăng OP và giảm vốn.

| Khoản | R0 → R1 [game] | Đóng góp [tính] |
|---|---|---|
| Doanh thu hợp đồng | €3.619.767 → €3.739.445 | +€119.678 |
| Thưởng trừ phạt | −€955.744 → +€170.986 | **+€1.126.730**, bằng 60,95% mức tăng OP |
| Giá vốn | €2.254.553 → €1.896.193 | +€358.360 cho OP. Mua NL giảm €263.113, sản xuất giảm €95.247. |
| Gián tiếp | €1.443.963 → €1.200.118 | +€243.846 theo cột D. Chi phí tồn giảm €166.472. |
| Tổng tăng OP | −€1.034.494 → +€814.120 | +€1.848.614. Bốn dòng trên cộng đúng theo cột D. |
| Vốn đầu tư | €4.284.753 → €3.613.122 | Giảm €671.631, gồm tồn giảm €145.232 và thanh toán giảm €526.399. Vốn máy giữ €812.500. |

Bám kế hoạch tăng 74 → 93,98%. SL chung tăng 87,37 → 97,81%. Hủy giảm 11 → 1,90%. Hỏng giảm 16,8 → 6,3 giờ/tuần. Tăng ca còn 0,4 giờ, thời gian trống 35,8 giờ. Lương vận hành tăng €100.000, nhưng chi phí nhân công linh hoạt và thuê ngoài dây chuyền giảm tổng cộng €199.253. Đây là kết quả của cả gói thay đổi. Nguồn `R1_Ops_mixing_bottling!B3:M3`, `R1_Results_benchmark!D9:D14`, `R1_Finance!B25:D31`.

### B3. Dự báo lúc nộp và các lần tính lại

| Thời điểm [model] | Dữ liệu NCC | ROI | Lệch game | OP | Vốn |
|---|---|---:|---:|---:|---:|
| 09/12, dự báo lúc nộp | Ước lượng | 18,44% | −4,09 | €672.152 | €3.645.351 |
| Bản lúc nộp, tính lại sau khi biết kết quả | Thực tế R1 | 18,78% | −3,75 | €685.423 | €3.649.222 |
| Hiệu chỉnh 10–11/12, bảng đầu phân tích R1 | Ước lượng | 22,16% | −0,37 | €808.681 | €3.650.097 |
| Cùng bản trên | Thực tế R1 | 22,38% | −0,15 | €817.747 | €3.653.686 |
| `9a40523`, đối chiếu báo cáo 02 | Ước lượng | 22,11% | −0,42 | €802.248 | €3.629.215 |
| `9a40523`, tái hiện tại mục E | Thực tế R1 | **22,39%** | **−0,14** | **€813.233** | **€3.632.840** |

Chỉ dòng 1 của bảng là dự báo trước khi biết kết quả. Bản đó cho ROI thận trọng khoảng 16,9%. Lúc nộp, model dự báo hủy 6,5% thay vì 1,9%. Mua NL cao €62.127, phế phẩm cao €30.321, sản xuất cao €16.332, doanh thu thấp €40.316. OP thấp €141.968. Nguồn `notes/round1_official_phuong_an.md` dòng 203–217 và `OFFICIAL_R1_ANALYSIS.md` mục 1–4.

**Đã hiệu chỉnh trong repo.** Độ phân tán tuổi tồn phụ thuộc chu kỳ với số mũ 0,35. Tách thiếu do NL khỏi thiếu do công suất. Số mũ công suất 1,1 và 0,55 cho nhánh thận trọng. Trọng số tăng ca 1,25. Hệ số bảo vệ của SS TP 1,1. Hệ số tăng độ tin cậy theo cam kết từ 0 → 1. Sau đó đội tính lại giá vốn TP, thêm 0,15 điểm thiếu mỗi giờ chốt đơn sau 12 giờ và đổi số mũ thiếu theo khách lên 1,7. Những hệ số này là **ước lượng**, dùng chung với trial. Nguồn `ASSUMPTIONS.md` mục 42–45 và phân tích R1 mục 6–9.6.

### B4. Mức độ kiểm chứng

| Đã đối chiếu được | Bằng chứng và giới hạn |
|---|---|
| Thưởng khi vượt SL | [Tính] Thưởng ≈ ½ × (CI tại SL đạt − CI tại SL hứa) × doanh thu hợp đồng / CI hứa. Suy ngược trên 3 khách được 0,496 / 0,500 / 0,498. Cả 3 đều vượt cam kết. |
| Thanh toán và lãi có thể âm | [Game] Phải thu trừ phải trả −€101.116. Nhân 7,5% cho −€7.584 sau làm tròn. Lãi tồn €30.130 cũng khớp 7,5% × €401.738. Game chỉ hiện số ròng của khoản thanh toán. |
| Phí trực tiếp của các quyết định đã dùng | [Game] Huấn luyện €8.000, SMED €10.000, tăng tốc €15.000, tổng €33.000. Kho NL €50.000 và TP €146.500 khớp €100/chỗ/round. Đổi 3 NCC không phát sinh phí hủy riêng. Phí hợp đồng 5 NCC giữ €100.000. |
| Cước NCC sau cộng phí hành chính 10,5% | [Model / game] PET €138.967 / €137.249, Orange €63.603 / €63.924, Mango €8.888 / €8.894. Ba sai số trong 1,3%. Chưa suy rộng cho mọi phương thức và cỡ đơn. |
| Thời gian máy và hủy theo SKU | [Model / game] Đổi mã 9,9 / 9,5 giờ mỗi tuần. Mất lúc khởi động €9.667 / €8.924. [Game] 4 SKU rút chu kỳ đều giảm hủy mạnh hơn 2 SKU giữ 15 ngày. SS, hạn dùng và công suất cùng đổi nên chưa tách nhân quả từng ô. |
| Độ tin cậy và chất lượng | [Game] Tight cam kết 92 → 87%, thực tế 91,8 → 80,6%. Bio Mango cam kết 96 → 98%, thực tế 93,5 → 96,7%, lỗi 8,9 → 1,8%. Đội đồng thời nâng chất lượng và kiểm đầu vào. Chưa suy ra được tác dụng riêng của mỗi việc. |

Căn cứ `R1_Finance!B37:B76`, `R1_Pur_supplier!B3:K12`, `OFFICIAL_R1_ANALYSIS.md` mục 3–5 và `notes/phan_bien_antigravity_ketqua.md` dòng 10–21. Phí hành chính đã được sửa **trước** lúc nộp R1.

**Chưa kiểm chứng bằng R1.** Hệ số phạt ×2 và trần giảm 0,30 CI dựa vào dữ liệu trước đó. R1 không có khách bị phạt để thử lại. R0 SAVE cho 0,8878 × 681.982 / 2.018.211 ≈ 0,3000 [tính]. Chưa tách được tác động của hạn dùng cao nhất theo SKU, đơn vị giao, giờ chốt tới tải kho, thời gian tiếp nhận Tank, tăng ca, lỗi bao bì hoặc một cú thiếu NL lớn. Squeeze từng được dự báo đúng hạn 82,8%, game chỉ đạt 78,0%. Một vòng hiệu chỉnh chưa chứng minh khả năng dự báo vòng mới.

**Sai số còn lại trên cùng bộ [model − game].** Doanh thu cao €26.832, giá vốn cao €23.603, gián tiếp cao €4.116. Ba sai số bù nhau, OP chỉ thấp €887. Vốn vẫn cao €19.718. Dưới đây là các chỗ có thể làm lệch lựa chọn R2.

| Chỉ tiêu | Model hiện tại | Game R1 | Hướng sai |
|---|---:|---:|---|
| SL Super / Convi / SAVE | 98,13 / 98,78 / 97,69% | 97,8 / 99,1 / 96,4% | +0,33 / −0,32 / **+1,29 điểm** |
| Thưởng SAVE | €104.899 | €75.938 | +€28.961 |
| Bám kế hoạch | 91,10% | 93,98% | −2,88 điểm |
| Hủy và chi phí phế phẩm | 4,00% · €29.153 | 1,90% · €12.619 | +2,10 điểm · +€16.534 |
| Tồn trong vốn | €424.128 | €401.738 | +5,57%. Lô Orange 60.000 L so với 51.164 L, PET 259.200 so với 238.895. |
| Tràn kho TP · nhân công linh hoạt kho NL | €2.456 · €8.176 | €13.871 · €13.980 | Thấp €11.415 và €5.804 |
| Điện năng · nước | €218.537 · €18.147 | €199.884 · €33.689 | Giữ R0. Cao €18.653 và thấp €15.542. |

## C. Vì sao 28,40% khả thi

**[Game] Team 13 đứng đầu 28,40%. Team 102 hạng 6 với 22,53%, cách hạng 5 đúng 0,28 điểm và hạng 1 là 5,87 điểm.** Hạng phòng của đội là Purchasing 5, SC 48, Ops 50, Sales 53. Game xếp Sales theo doanh thu hợp đồng. Nguồn `R1_Ranking!B10:D15,B22,B29,B35,B42,C45:C49`.

**Giới hạn suy luận.** Game không công bố quyết định, vốn hay báo cáo lãi lỗ của Team 13. Dải tham chiếu bao phủ 80% đội. Các đầu dải KPI có thể thuộc nhiều đội. Bốn phép đối chiếu dưới đây giải thích cách thu hẹp cách biệt từ phía Team 102. Không cộng chồng chúng.

1. **Quy mô lãi gộp đủ giải thích cả khoảng cách.** [Tính] Giữ vốn €3.613.122, muốn đạt 28,40% cần tăng OP khoảng **€212.007**. Lãi gộp của đội €2.014.237,36, đầu dải €2.237.960,40, chênh €223.723. Cộng khoản chênh này vào OP và giữ chi phí gián tiếp, ROI đạt **28,72%**. Lãi gộp chịu cả doanh thu lẫn giá vốn. Hạng Sales 53 và Purchasing 5 khiến giá bán theo hợp đồng đáng xem trước. Nguồn `R1_Results_benchmark!D20:F20`.
2. **SL hứa 92% thấp hơn thực tế 4,4–7,1 điểm.** [Tính hồi cứu] Nếu giữ nguyên mức giao R1, cả 3 đều đạt 96%. Từ `R2_Sales_negotiate!F15,F64,F113`, CI tăng 0,072 / 0,077 / 0,0605. Dùng mức tăng đã đo ở R2 vì các điều khoản gốc trùng R1. Một nửa tiền tăng theo hợp đồng bị bù bởi thưởng giảm. Lấy ½ × ΔCI × doanh thu hợp đồng / CI cũ cho từng khách được **€28.669 + €36.305 + €68.766 ≈ €133.740**. Vốn cố định cho ROI 26,23%. Mục 9.2 ghi **26,20%**, lệch 0,03 điểm so với phép tính vốn cố định. Tài liệu không cho đủ bước để quy chênh lệch cho một nguyên nhân. Ví dụ, nếu tính cả phải thu theo doanh thu hợp đồng như `src/model/sales.ts:449`, vốn tăng khoảng €267.481 / 26 = €10.288. Với lãi 7,5% và các khoản khác giữ nguyên, ROI khoảng 26,14% [tính minh họa]. Chỉ riêng thay đổi giả định này giải thích khoảng **3,67/5,87 điểm**. Nếu hứa 97% cả 3, SAVE chỉ giao 96,4% và bắt đầu bị phạt.
3. **Tồn và kho.** [Game] TP 3,37 tuần so với đầu dải 2,14. Hạn dùng còn lại khi giao 83,33%, dưới cả dải 84,67–92,62%. SL 97,81% so với 99,36%. Bám kế hoạch 93,98% so với 97,06%. [Model lịch sử, mục 9.3] Giữ hứa 92% và đổi SS/chu kỳ chỉ lên 23,13%. Hứa 96/97/96%, SS 1,5–2,5 tuần cho 26,74%. Điều chỉnh kho NL/TP về 400/1.200 cho 27,30%. Giảm tiếp còn 3 ca lại xuống 26,25%. Chỗ trống 35,8 giờ là số trung bình, vẫn có tuần cao điểm.
4. **Hạn dùng cam kết và độ tươi.** [Game] Theo `R2_Sales_negotiate!F28,F77,F126`, 68 → 72% tăng CI của Super 0,036, Convi và SAVE mỗi khách 0,012. [Model lịch sử, mục 9.6] Khi tồn đã gọn, nâng đồng bộ thêm 0,57 điểm. Chỉ nâng Super lên 73% mất 1,31 điểm nếu mọi SKU phải theo yêu cầu cao nhất. Gói P1 cũ gồm SL 96%, hạn 72%, SS 1,2–2,5 tuần, 4 ca, kho 350/1.100. Phân tích R1 ghi **28,08%**, còn **26,55%** khi SL hụt 1,5 điểm. `notes/R2_official_khoi_dong.md` ghi cặp **28,24% / 26,91%** ở mốc khác. Giữ riêng 2 kết quả. Chưa chạy lại P1 ở bước này.

| Hứa chung [tính hồi cứu theo mục 9.2] | 92% đã nộp | 94% | 95% | 96% | 97% | 98% | Biết trước, hứa riêng 97/99/96% |
|---|---:|---:|---:|---:|---:|---:|---:|
| ROI | 22,53% | 24,85% | 25,58% | **26,20%** | 26,02% | 24,89% | 26,92% |

[Tính] Có thể giải thích tới 4,39 điểm bằng SL khi đã biết trước mức giao. Dự báo R2 thiếu thông tin này. Ngưỡng xác suất trượt 1/3 là điểm hòa vốn lý thuyết khi đạt thì được ½ và trượt thì mất 1 lần chênh lệch ròng. Chưa có phân phối xác suất thực nghiệm cho SAVE. Xem `OFFICIAL_R1_ANALYSIS.md` mục 7–9.6.

## D. R2 · Toàn bộ ô mới và phần mô hình còn thiếu

Đọc `notes/R2_official_doc_file.md` cùng `notes/R2_official_khoi_dong.md`. Bản khởi động ghi tình trạng trước khi đọc file R2. Các mục 47–50 của `ASSUMPTIONS.md` và code tại `9a40523` đã cập nhật mục 46. Ví dụ, web hiện chạy được nhiều máy. Tab Round 2 tổng hợp ở `src/ui/Round2Tab.tsx:66–83,86–115,117–175`. Ô chỉnh nằm ở các tab phòng.

### D1. Operations

[Game] Hai nhóm Select / Discard mới mở. Tối đa 3 máy trộn và 3 dây chuyền. Đổi không có phụ phí. Vốn tăng hoặc giảm ngay khi thêm hoặc bỏ. Vẫn phải tính phí năm, giờ máy và lương. Chưa thấy số thời gian ngừng để đổi máy.

| Ô hoặc thao tác | Mở trong game | Web và model |
|---|---|---|
| Chọn, thay, thêm, bỏ máy trộn | Fruitmix MQ, MegaChurn 20, FMM 4000. Mỗi loại 1 máy trong lần thử. | Có `mixer` và tối đa 2 `extraMixers`. Tính mẻ, giờ rửa, phí, vốn. Tác động lên nước và lịch chạy đồng thời còn thiếu. |
| Allocate products to mixers | **6 ô**, mỗi SKU ở B1 chọn 1 máy. Gốc cả 6 trên Fruitmix MQ. | Có `skuMixer`. Cỡ mẻ tối thiểu có thể làm sản xuất dư, tăng tồn và hủy. |
| Chọn, thay, thêm, bỏ dây chuyền | Swiss Fill 1, Swiss Fill 2, TopSpeed 1, MultiFlex 1. Danh sách còn hiện TopSpeed 2 khi đã có TopSpeed 1. | Có `bottlingLine` và tối đa 2 `extraLines`. Chưa có thông số TopSpeed 2. Đội chỉ nhìn thấy tên, chưa mua thử. |
| Allocate products to bottling lines | **6 ô**, mỗi SKU chọn 1 dây chuyền. Gốc cả 6 trên Swiss Fill 1. | Có `skuLine`. Tính công suất từng dây chuyền và mức phục vụ của SKU theo dây chuyền được gán. |
| Cài riêng dây chuyền bổ sung | Mỗi dây chuyền có **3 ô**. Ca 1–5, SMED bật/tắt, tăng tốc bật/tắt. Tương ứng 40/80/120/144/168 giờ mỗi tuần. | Có. Tối đa 6 ô cấu hình thêm cho 2 dây chuyền phụ. Bảo trì và huấn luyện vẫn chung. Mỗi máy chịu phí dù để trống. |

Phải chuyển hết SKU trước khi Discard. SKU chưa gán đủ máy sẽ không sản xuất trong game. Trong code, thiếu khóa gán nghĩa là dùng máy chính. Cần đối chiếu đủ **12 ô** khi đổi máy. Chưa mô phỏng đầy đủ nhân sự, kho lúc chạy song song và tương tác sự cố. Nguồn `R2_Ops_decisions!B12:H30`, `R2_Ops_o_nhap_thu!A17:F32`, `R2_Ops_moi!A3:F7`, `src/model/machines.ts`, `ops.ts` và mục 49.

| Dây chuyền [game] | Lít/giờ | Người/ca | Dung sai | Phí/năm · vốn | [Tool] giờ/tuần cho 6 SKU |
|---|---:|---:|---|---:|---:|
| Swiss Fill 1 | 2.500 | 5 | Middle | €100.000 · €500.000 | 99,5 |
| Swiss Fill 2 | 2.800 | 5 | Middle | €100.000 · €500.000 | 89,8 |
| TopSpeed 1 | 3.000 | 4 | Narrow | €115.000 · €575.000 | 88,4 |
| MultiFlex 1 | 1.200 | 4 | Wide | €50.000 · €100.000 | 193,9 |

| Máy trộn [game] | Mẻ, lít | Giờ chạy / rửa | Phí năm · phí giờ · vốn |
|---|---:|---:|---:|
| Fruitmix MQ | 8.000–12.000 | 2 / 2 | €62.500 · €135 · €312.500 |
| MegaChurn 20 | 15.000–20.000 | 2 / 3 | €75.000 · €160 · €375.000 |
| FMM 4000 | 1.500–4.200 | 2 / 1 | €30.000 · €100 · €100.000 |

Gốc so máy là 4 ca, SMED và tăng tốc bật, chu kỳ như B1. Nguồn `R2_Ops_machines!A3:O19`, `R2_Ops_day_chuyen_thu!A3:O3` và dòng 19, 29, 39. [Ước lượng] Dung sai Narrow/Middle/Wide dùng hệ số 1,25/1/0,8. Model xét hạng chất lượng bao bì. Chưa có hàm riêng từ tỷ lệ lỗi thực tế tới sự cố TopSpeed. Xem `src/model/assumptions.ts:381`.

### D2. Sales

[Game] **25 ô mở trực tiếp** gồm 3 khuyến mãi, 6 dự báo, 15 danh mục, 1 quy tắc thiếu hàng. Thêm 5 dòng ưu tiên có điều kiện.

| Ô | Lựa chọn và giá trị gốc | Mức mô hình hóa |
|---|---|---|
| Promotional pressure × 3 khách | Mỗi khách chọn None / Light / Middle / Heavy. Gốc Light. | Có CI theo bảng và cầu theo từng cặp. Điểm giữa khoảng tăng cầu là ước lượng. Hệ số biến thiên giữ R0 nên có thể đánh giá thấp rủi ro Heavy. |
| Forecasting × 6 SKU | 6 ô tại B1, gốc 0%. Mỗi lần bấm 5 điểm, lưu ngay. Thấp nhất −100%. Đã thử +305% vẫn chưa chạm trần. | Web hỗ trợ −100 đến +305%. Có `forecastPct`. 0% dùng cầu gốc model, chênh cầu game do làm tròn tối đa 0,25%. Cơ chế thiếu và dư hàng là ước lượng. |
| Category management | Super 6, Convi 3 PET, SAVE 6. Đang bán đủ **15/18**. Cả 3 ô 1L của Convi khóa tắt. | Có `catMgmtOff`. Bỏ cặp làm mất cầu và doanh thu tương ứng. Ước lượng số dòng đơn theo phần SKU còn bán. CI khi cắt SKU chưa đo. Hai phí hành chính đơn xuất vẫn giữ R0. |
| Shortage rule | Proportional đang chọn. Hai lựa chọn còn lại là First come, first served và Customer priority. | Chọn được. Chỉ cảnh báo. Hệ số `shortagePriorityShare` bằng 0 nên ROI giữ nguyên. |
| Customer priority 1, 2, 3, 4, 5 | Chỉ hiện khi chọn Customer priority. Mỗi bậc có Super, Convi, SAVE. Cấm trùng, cho lưu trống. Đội dùng tối đa 3 bậc. | Web xếp lại danh sách 3 khách. Chưa định lượng tác động phân bổ khi thiếu. |

| Mức | Bán thêm theo luật game | CI Super | CI Convi | CI SAVE |
|---|---:|---:|---:|---:|
| None | 0% | 0,9424 | 0,9524 | 0,9313 |
| Light | 0,5–1,0% | 0,9319 | 0,9479 | 0,9253 |
| Middle | 1,5–2,0% | 0,9249 | 0,9449 | 0,9223 |
| Heavy | 4,0–5,5% | 0,9214 | 0,9434 | 0,9208 |

[Game] Convi và SAVE thuộc Value for money, tỷ lệ gấp 2. Luật cũng nêu hệ số 2 cho cặp bán chậm. Không lấy cả phần tăng Heavy cộng thẳng vào nền đã có Light. Bảng CI giữ các điều khoản khác như gốc. Nguồn `R2_Sales_negotiate!A4:F6` và dòng 47–49, 96–98, 145–147.

**Cần phối hợp khi đổi ô.** Forecast = cầu tuần trước làm tròn × (1 + %). Tổng 414.200 đơn vị/tuần lúc mở. Game không tự sửa forecast khi đổi khuyến mãi hoặc bỏ một cặp. Bỏ hẳn SKU làm dòng đó biến mất ở Sales, SC, Ops và tool. Nếu không còn dùng NL, hợp đồng NCC vẫn tồn tại đến khi Purchasing bấm Terminate. Cầu lịch sử 1L chia khoảng 20/80 cho Super/SAVE. PET chia 20/60/20 cho Super/Convi/SAVE [tính].

[Model] Với r = forecast / cầu model, SS hiệu dụng TP ≈ SS × r − (1 − r) × (chu kỳ theo tuần + frozen R0). Hệ số cửa sổ bằng 1 là giả định. SS và lô NL nhân với tỷ lệ dự báo NL theo định mức. Sản lượng model vẫn bám cầu. [Tool] Tăng dự báo 10% cả 6 SKU làm tổng giờ 99,5 → 108,6. Chưa có kết quả R2 để kiểm mức thiếu thực tế.

Nguồn `R2_Sales_options!B3:F15`, `R2_Sales_ordmgmt!A3:E8`, `R2_Sales_moi!A3:F14`, `R2_Sales_ket_luan_thu!A3:D21`, `src/ui/SalesTab.tsx:50–57,82–108,146–151`, `src/model/forecast.ts` và `sales.ts:493–497`.

### D3. Purchasing

[Game] **3 lựa chọn NCC phụ độc lập.** Với từng NL dưới đây, phải có NCC chính trước. Sau Calculate, nút Deal principal thay Deal để chốt chính. Deal dual source cho phép chọn tối đa 1 NCC phụ khác NCC chính. Gốc cả 3 đều trống. Danh sách dưới đây ứng với NCC chính đang dùng.

| NL | Chính | NCC khác trên thị trường R2 |
|---|---|---|
| Orange | Squeeze | Laranja Grande |
| Mango | Bio Mango | Sabrosa Fresca, Mr. Mango, Home Grown, Fruta del Sol, Domanga |
| Vitamin C | C Plus Plus | L'asco, Pop C, Novarcis, Dose, Caro |

- [Game] Pack và PET không có nút phụ. Mô tả chung trong Info Center rộng hơn thư và màn hình. Phí €40.000/NCC/năm, tương đương €20.000/round kể cả khi không mua. Chỉ đặt khi sắp hết, mỗi đơn 1 tuần nhu cầu kế hoạch.
- [Model] Có `purchasing.secondary`. Dùng điều kiện niêm yết cho NCC phụ, chưa có đàm phán riêng trên web. Đã tính phí cố định, giá, vận chuyển theo phần lượng, thanh toán, tiếp nhận, kiểm hàng và đơn phụ theo forecast. Hệ số độ phủ bằng 1, xác suất gọi, lượng mua phụ tối đa 90% và tác động lên sẵn có là ước lượng. Chưa tính hết tồn phát sinh khi 2 nguồn cùng về. Việc xếp khoản phí vào chi phí gián tiếp cần kiểm bằng Finance R2.
- [Game] Vẫn 22 NCC. Hai thay đổi niêm yết đã có trong `listingTerms`. Laranja Grande từ 1,0260 / High / IBC → **0,9820 / Poor / Tank**. Dose từ 1,2192 / Middle / Drum → **1,1902 / Poor / Tank**. Đây là dữ liệu thị trường khi chọn lại NCC. Không có thêm ô hợp đồng ngoài cách chọn chính/phụ.

Nguồn `R2_Pur_market!A3:Z24`, `R2_Pur_moi!A3:G11`, `R2_Pur_options!A17:F43`, `src/model/purchasing.ts`, `supplyChain.ts` và mục 48–50.

### D4. Supply Chain và công cụ dùng chung với Ops

**[Game] SC có 0 ô quyết định mới.** 23 ô cũ gồm SS và lô của 5 NL, 1 frozen, chu kỳ và SS của 6 TP. SS 0–8 tuần, lô 0–26 tuần, chu kỳ 1–25 ngày nguyên, frozen 1–6 tuần nguyên. Game nhận lô 0, lượng thực còn phụ thuộc đơn vị mua. Hiển thị SS và lô làm tròn 1 chữ số. Model giữ frozen R0 ở các phép tính liên quan.

**Công cụ mới miễn phí.** Chọn 1 dây chuyền đang có, nhập chu kỳ cho từng SKU được gán, tối đa 6 ô. Demand khóa theo forecast. Bấm Calculate chỉ tính thử. Muốn đổi thật phải lưu bên SC. Tool có thể cho nhập chu kỳ trên 25, ô quyết định thật chặn ở 25.

| Swiss Fill 1, cấu hình ban đầu | Chạy | Đổi mã / cỡ | Hỏng | Tổng giờ/tuần |
|---|---:|---:|---:|---:|
| [Tool] R2 | 90,7 | 6,0 + 2,9 | Bỏ qua | 99,5 theo game, tải 69% trên 144 giờ |
| [Model] `productionTool` tính lại | 90,698 | 5,962 + 2,885 | Bỏ qua | 99,544, tải 69,13% |
| [Model] Vận hành `simulate` | 94,47 | 9,90 | 5,95 | 110,32 khi cộng 3 nhóm giờ |
| [Game] R1 thật | 93,0 | 9,5 | 6,3 | 108,8 khi cộng 3 nhóm giờ |

[Tool] Tồn €57.706, mất khi khởi động €18.204, đổi mã €44.232, tổng hiển thị **€120.141/năm**. Cộng các số đã làm tròn lệch €1 và 0,1 giờ. Dùng dòng 3–17 trong `R2_Ops_production_interval_tool`. Từ dòng 19 là bảng tính thử của đội. Công cụ bỏ qua hỏng máy, hủy, lương ca, phí máy, dự án và vốn.

[Model] `productionTool.ts` tái tạo giờ của 103 + 55 = **158/158** dòng thử theo `tests/production-tool.test.ts` và mục 50. Tool tính SMED bằng chia 1,3. Mô hình vận hành nhân 0,7 và neo R0, có giờ khởi động và sản xuất bù. Với 2 dây chuyền chia 1L/PET, tỷ lệ giờ chạy model/tool 0,98–1,08. Chưa có vòng thật để xác minh chạy song song hay chu kỳ 1 ngày. Nguồn `R2_SC_moi!A3:G11`, `R2_SC_decisions!C3:H29`, `R2_SC_thu_o_nhap` và `notes/phan_bien_antigravity_r2.md` mục 1.

### D5. Ô giữ nguyên, khóa và giới hạn dễ nhầm

- **Sales** vẫn khóa loại SL ở Order lines và thời gian báo khuyến mãi ở Middle / Middle / Long. 3 ô Convi × 1L khóa. SL hứa 75–100%, hạn còn lại 40–85%, chốt đơn 12/14/17/20 giờ, đơn vị giao và thanh toán 1–8 tuần đã mở từ R1.
- **Ops** đã mở sẵn kho 0–10.000 chỗ, 0–50 nhân viên nguyên, kiểm NL, bảo trì và huấn luyện. Tiếp nhận ghi 1–15 ngày, thử lưu được 16 và 20, chặn 31. Web giới hạn 1–20. Chưa biết trần chính xác. Không có ô thuê ngoài sản xuất hay công suất bồn.
- **Purchasing** vẫn đàm phán chất lượng, phương tiện khi được phép, đơn vị mua, cửa sổ, trả 1–8 tuần và độ tin cậy. Không thấy ô thời hạn hợp đồng, VMI hoặc phát triển NCC. Ngày bắt đầu tính hạn trả do NCC quy định. **SC** không có ô Strategy hoặc VMI. Chưa thấy bằng chứng bật Market forces ±10% ở Sales.
- **KPI** có 69 lựa chọn, mỗi phòng tối đa 4 gồm ROI bắt buộc. Có nút Edit, chưa đủ bằng chứng để gọi đây là lần đầu mở. Chọn KPI ảnh hưởng báo cáo vòng sau. Không đưa vào phép tính ROI. Nguồn `R2_Ops_decisions!A33:I33`, `R2_Sales_options!A15:F15` và các tab `R2_*_kpi`.

## E. Chạy lại bộ R2 đang nhập

**Đối chiếu độc lập.** Tôi so nhật ký đã nộp trong KQ với các tab quyết định R2, ghép kiểm đầu vào theo tên NCC. Khớp **146/146 giá trị chung**. Có 60 trường Purchasing gồm tên và đặc tính hợp đồng, 17 Ops, 23 SC, 27 hợp đồng Sales, 18 trạng thái danh mục, 1 quy tắc thiếu hàng. Đây là số trường so khớp, gồm cả trường cố định. Các ô mới dùng 1 máy trộn, 1 dây chuyền, 6 forecast bằng 0%, không NCC phụ. `R2_Sales_ket_luan_thu!A21:D21` ghi đội đã kiểm lại 12 màn hình.

**Cách chạy.** Trong bản sao tạm ở `review/codex/`, file `base.json` chứa `[]`. Tôi bật `OFFICIAL_R2=1` và chạy `npx.cmd tsx scripts/eval.ts <đường_dẫn_base.json>` trên PowerShell. Danh sách rỗng cho phép in đúng bộ gốc, không chạy phương án thay thế. Đã đối chiếu thêm bằng `simulate(BASE, d)` và `slipRoi` trước khi làm tròn.

| Số chạy lại [model] | Kết quả |
|---|---:|
| Thực thu · giá vốn · gián tiếp | €3.937.263 · €1.919.796 · €1.204.234 |
| OP / vốn | €813.232,86 / €3.632.840,32 |
| **ROI chính** | **22,385593% → 22,39%** |
| Thận trọng | 20,6987% |
| SL trượt 1 / 2 điểm | 21,5918% / 20,8505% |
| **ROBUST** | **21,0470% → 21,05%** |
| CI khách · NCC | 3 bảng `table` · 5 số game |
| Sử dụng kho NL / TP | 81,29% / 84,05% |
| Cảnh báo đỏ | 0 |

[Tính] ROBUST lấy trung bình 3 số chưa làm tròn gồm thận trọng và 2 lần trượt SL. Không đưa ROI chính vào trung bình. Phép trượt trong `scripts/eval.ts` hạ SL cấp SKU, tính lại Sales, giữ chi phí và vốn. Đây là kiểm tra sức chịu đựng, chưa phải xác suất hay mức lỗ xấu nhất.

**Điểm xuất phát thực sự.** `src/model/officialR2.ts` lấy các ô R2, dùng CI NCC hiện trên game và quan sát đúng hạn/lỗi R1 nếu trùng NCC. CI khách tra bảng. `scripts/eval.ts` vẫn có chỗ in nhãn “gốc R0-model” vì `BASE_ROUND` của official bằng 0. Nhánh `OFFICIAL_R2` đã nạp đúng bộ R2. Số 22,39% đồng thời là backtest R1 với NCC thật. Chưa có quan sát NCC hay ROI game R2.

**Lưu ý khi so điểm phòng.** Eval in Purchasing 0,9302, Ops 26,79%, Sales €3.937.263, SC €424.128. `src/model/kpi.ts:187` dùng doanh thu sau thưởng phạt. `R1_Ranking!C48` ghi Sales xếp theo hợp đồng. Ba dòng hợp đồng model cộng €3.739.364,38. Chênh €197.898,29 trước khi làm tròn là thưởng dự kiến. Cần tách hai cột khi đánh giá VP Sales.

## F. Xếp đòn bẩy R2 theo kỳ vọng trước khi tối ưu

[Giả thuyết] Mục tiêu trong `notes/R2_official_khoi_dong.md` là vượt 28%, hướng tới 30% trở lên. Tôi ưu tiên khả năng tăng ROBUST và độ tin cậy của bằng chứng. Thứ tự này dùng kết quả R1, số tool và phép thử đã có trong repo. Chưa đo độ nhạy R2 mới. Mỗi mốc chỉ có nghĩa trong điều kiện đi kèm.

| Ưu tiên | Đòn bẩy và quy mô tham chiếu | Rủi ro “lợi ảo” và cách kiểm sau này |
|---:|---|---|
| 1 | **Hứa SL theo khách, cùng giờ chốt và đơn vị giao.** Hồi cứu R1 cho thấy dư địa 3,67–4,39 điểm. | SAVE chiếm 56,25% hợp đồng. Sai số hiện tại +1,29 điểm, bản cũ +1,74. Khi nhận Prompt B, cần thử hụt riêng SAVE ngoài phép trượt chung. Chốt muộn chưa phản ánh đủ tải kho. |
| 2 | **Dây chuyền × số ca × bảo trì, tốc độ, SMED.** Swiss Fill 2 bớt 9,7 giờ/tuần với phí năm và vốn như Swiss Fill 1. Bớt 1 ca 5 người tiết kiệm trực tiếp €100.000/round, tương đương 2,75 điểm nếu mọi thứ khác đứng yên. | Cắt ca có thể làm mất SL và thưởng. TopSpeed 1 chỉ cần 4 người/ca nhưng thêm €75.000 vốn, nhạy bao bì. So với phương án không dựa vào dung sai Narrow. Kiểm giờ cao điểm và thuê ngoài. |
| 3 | **Khuyến mãi × dự báo từng SKU × công suất.** Mục 47 ghi Heavy cả 3, forecast +5% cho 24,42% chính và 22,68% thận trọng [model lịch sử]. | Để dự báo 0% cho 25,13% chính trong cùng tài liệu. Chênh 0,71 điểm có thể do giảm tồn hiệu dụng. Cần thử cả 2 biên cầu, trừ mất CI và phần Light đã có. |
| 4 | **Chu kỳ, SS TP và hạn dùng cam kết đồng bộ.** 4 SKU rút chu kỳ ở R1 giảm hủy 7,6–11,2 điểm. Khi SS gọn, hạn dùng đồng bộ từng cho thêm 0,57 điểm. | Model tính hủy 4,0% so với 1,9%. Chưa biết quy tắc cấp hàng theo hạn dùng từng khách. Chu kỳ 1 ngày đặc biệt rủi ro. Kiểm tuổi lô lớn nhất, mẻ tối thiểu, giờ đổi mã và SL. |
| 5 | **Chỗ kho, nhân sự, tiếp nhận và kiểm đầu vào.** R1 dùng trung bình 332/500 chỗ NL và 1.277/1.465 TP. Mỗi 100 chỗ giảm được €10.000/round trước tràn kho. | Tràn TP đang bị tính thiếu €11.415. Kiểm theo ngày và theo từng kho. Game loại Tank khỏi intake. `supplyChain.ts:170` vẫn cộng intake. Tránh dựa vào lợi do rút intake cho Tank hoặc utilization bằng 0 khi kho 0 chỗ. |
| 6 | **NCC chính × chất lượng × vận chuyển × SS/lô NL × thanh toán.** Mua NL R1 giảm €263.113 trong cả gói. Xem 2 niêm yết mới và dư địa giảm vốn. Khách đã trả sau 1 tuần, NCC nhận sau 8 tuần. | Squeeze chỉ giao đúng 78%. Tránh suy rẻ từ CI khi cước, lô, tỷ lệ lỗi và vốn đổi. Tight cam kết 100% cho CI **3,0202** ở `R2_Pur_negotiate!D23`. CI cũ ghim có thể tạo chênh gần 7 điểm theo báo cáo 02. |
| 7 | **Tách 1L/PET, phối máy trộn theo mẻ.** Tool chia Swiss Fill 1 và MultiFlex 1 ghi €91.572 so với €120.141/năm. Giảm €28.569/năm trên tool và hết đổi cỡ. | Tính riêng phí năm, vốn, ca, SMED, tăng tốc. Phép tính của đội tại `R2_Ops_ket_luan_thu!A16:D18` chỉ còn khoảng €8.569/năm với giả định mỗi máy 2 ca. Nước, điện và nhân sự song song còn thiếu. |
| 8 | **Danh mục theo từng cặp.** Có 15 ô. Xem phần biên lợi nhuận mất so với số giờ và tồn giải phóng. | Bỏ cả Orange/Mango 1L tiết kiệm €9.568/năm trong tool nhưng mất khoảng €117.520 lãi gộp/năm theo R1 [tính của đội, `R2_Sales_ket_luan_thu!A13:D13`]. CI chưa đo, phí đơn xuất giữ R0. Phải chỉnh forecast cùng lúc. |
| 9 | **NCC phụ khi thiếu NL đắt hơn phí.** Vitamin C có độ sẵn có thấp nhất 98,1%. Mỗi nguồn phụ cần bù ít nhất €20.000/round, khoảng 0,55 điểm ở vốn gốc. | Hệ số phủ 1 chưa kiểm. Mục 49 ghi Vitamin C thêm Caro ở SS gốc cho 21,84% [model]. Cần đối chứng không có NCC phụ và tính rủi ro tồn về trùng. |

**Hai ô giữ nguyên theo luật chung** là frozen 3 tuần và Proportional. Không nhận lợi nhờ model bỏ qua tác động. Với CI, chỉ xếp chắc khi có `table` hoặc `game` đúng điều khoản. Bảng nội suy vẫn nên đo lại khi gần ngưỡng phạt. CLI bỏ CI ghim cũ khi đổi điều khoản mà không truyền `ciGame`. Web cần kiểm tra riêng sau Calculate. Cảnh báo đỏ phải có giải thích bằng số.

## G. Câu hỏi dành cho CEO trước khi tối ưu

Không có câu nào bắt buộc để bắt đầu Prompt B. Câu trả lời chỉ cần thiết khi có thông tin ngoài repo hoặc ràng buộc của đội.

1. Từ lúc chụp file R2, game có thay đổi nào về cầu, hợp đồng, máy hoặc quy định tính điểm không? Nếu có, số mới nào thay thế mốc 414.200 đơn vị/tuần và 5 hợp đồng hiện tại?
2. Đội có đặt sàn ROI khi SL hụt 2 điểm hoặc giới hạn rủi ro riêng cho SAVE không? Nếu chưa, tôi giữ cách xếp theo ROBUST và tách riêng cú hụt SAVE.
3. Có điều kiện bắt buộc giữ khách, SKU, NCC hoặc giới hạn số máy ngoài các ô game cho phép không? Nếu không, cả 4 phòng vẫn nằm trong phạm vi xem xét.
4. Đội đã đo thêm CI sau khi cắt danh mục, thông số TopSpeed 2 hay điều kiện đàm phán NCC phụ chưa? Khi thiếu số, tôi đánh dấu cần đo và không xếp lợi ích chưa kiểm vào nhóm chắc.

**Điểm dừng.** Theo `notes/prompts_toi_uu_R2.md` dòng 25–87 và 117–153, Codex là bên thứ 3 độc lập. Khi CEO dán Prompt B, các đầu ra và script của Codex thuộc `review/codex/`. Chưa đọc thư mục review của hai bên còn lại. Đã đọc 2 ghi chú phản biện trong `notes/` theo yêu cầu. Chưa tạo file phương án, chưa thay model, chưa commit hoặc push.
