# 01. Bối cảnh TFC và 10 bài học từ trial

**R1 thoát lỗ nhờ phục hồi giao hàng. R2 tăng ROI nhờ giảm chi phí và vốn bị giữ trong chuỗi.** Điểm cần kiểm trước khi nộp là tỷ lệ giao đúng hạn của từng nhà cung cấp và khả năng giữ lời hứa với từng khách.

| Trial | ROI game | Model lúc nộp | Lệch, điểm % | Lợi nhuận hoạt động game | Vốn đầu tư game | Hạng nhóm |
|---|---:|---:|---:|---:|---:|---:|
| R0 mặc định | −7,68% | Neo R0 −7,68% | Không áp dụng | −€306.503 | €3.989.513 | Thiếu dữ liệu |
| R1 Phương án Chính | 5,04% | 4,29% | −0,75 | €200.194 | €3.971.406 | 14 |
| R2 M1-MQ | 9,17% | 10,54% | +1,37 | €324.727 | €3.539.750 | 5 |

Lệch = model trừ game. Dùng điểm phần trăm cho chênh lệch giữa 2 tỷ lệ. Số game lấy theo báo cáo in. Các phép tính trong bài dùng số gốc, làm tròn khi trình bày. Dự báo lấy đúng phiên bản lúc nộp. Kết quả chạy lại nằm riêng ở mục C.

Nguồn cho R0 gồm `2_Finance!D3,D48,C53` và `R1_Finance!C3,C67:C68`. R1 dùng `R1_Finance!B3,B67:B68`, `ROUND1_ANALYSIS.md` §1–2. R2 dùng `R2_Finance!B3:B5,B70:B71`, `R2_Ranking!B3:D7,B9:D13`, `notes/round2_bien_ban.md` §11.3. R2 đứng sau hạng 4 đúng **0,03 điểm** và sau hạng 1 **2,64 điểm**. ROI riêng R2 và Weighted ROI cùng là 9,17% trong lần này.

## A. Game và các quyết định liên phòng

Công ty bán nước ép. Trial có **5 nguyên liệu, 6 SKU, 3 khách hàng, 4 VP**. Mỗi round kéo dài 6 tháng, tức **26 tuần × 5 = 130 ngày làm việc**. Chi phí năm chia 2. Các round được mô phỏng độc lập. Game có thể điền sẵn quyết định cũ. Tồn kho cuối vòng trước không chuyển nguyên sang vòng sau.

**ROI = Operating profit / Investment**. Đây là chỉ số xếp hạng chung. Điểm phòng giúp tìm chỗ cần sửa.

- Lợi nhuận hoạt động = doanh thu thực nhận − giá vốn − chi phí gián tiếp.
- Doanh thu thực nhận = doanh thu hợp đồng + thưởng − phạt. Giá vốn = mua nguyên liệu + sản xuất.
- Vốn đầu tư = tài sản cố định + máy móc + tồn kho + phải thu − phải trả. Hai khoản cuối gộp thành dòng `Payment terms`.

| VP | Quyết định và tác động cần kiểm cùng nhau |
|---|---|
| Purchasing | Giá và hệ số hợp đồng (CI) quyết định tiền mua. Chất lượng bao bì ảnh hưởng hỏng máy. Thời gian giao, khung giao và độ tin cậy chi phối khả năng đủ nguyên liệu để chạy đúng lịch. |
| Supply Chain | Tăng tồn an toàn (SS) có thể giảm thiếu hàng nhưng cần thêm vốn và chỗ kho. Lô mua lớn làm hàng về dồn. Rút chu kỳ sản xuất giúp hàng tươi hơn nhưng tăng số lần đổi sản phẩm và hao hụt lúc khởi động. |
| Operations | Số ca, bảo trì, đào tạo, SMED và tốc độ ảnh hưởng giờ máy và tỷ lệ bám kế hoạch. Kế hoạch trễ có thể làm giảm mức phục vụ (SL) từng SKU và từng khách. Cắt chỗ kho hay nhân sự cố định có thể tăng phí tràn kho và thời vụ. |
| Sales | Hứa SL cao có thể tăng CI nhưng làm tăng rủi ro phạt. Hứa hạn sử dụng còn lại cao làm ngắn thời gian được giữ hàng. Hủy hàng kéo theo sản xuất bù. Hạn chốt đơn muộn và đơn vị giao nhỏ gây áp lực soạn hàng. |
| Sales cùng Purchasing | Thu tiền khách sớm hoặc trả nhà cung cấp muộn giảm vốn bị giữ và tiền lãi. Phải kiểm cả phần CI thay đổi khi đàm phán. |

Nguồn luật và đơn vị ở R0 `Luật for ops and others phòng b`, đặc biệt B3:B5, `3_Sản phẩm`, `4_Purchasing`, `6_Sales` và `CLAUDE.md` §2, §6. Độ lớn tác động trong app còn phụ thuộc giả định.

## B. App giúp đội thử gì

- 4 người thử quyết định trước khi nộp game. Sửa 1 ô, trình duyệt tính lại KPI, chi phí và ROI. Có cảnh báo chéo phòng, bản chung, kịch bản riêng và bản chụp để so sánh. Game có nhu cầu ngẫu nhiên. Mục tiêu là ước lượng hướng và độ lớn.
- Bản phát hành là **1 file HTML** chứa mã, CSS và dữ liệu. Mở trực tiếp, dùng cá nhân khi mất mạng hoặc mở trên GitHub Pages. `docs/index.html` là bản sao của `dist/index.html`.
- Firebase Spark chỉ đồng bộ nhóm qua Firestore và đăng nhập ẩn danh. Phép tính chạy trên máy. Mã đội giữ riêng. App không đăng nhập game, không lấy dữ liệu từ game qua API, không nộp bài.
- **Luật số 1**. Số game phải truy được về file trong `data/`. Đọc theo tiêu đề cột. Thiếu thì ghi “thiếu dữ liệu”. Tách số sheet, phép tính, dự báo và giả định. Hai nguồn lệch thì ghi cả hai. Không chỉnh hệ số chỉ để khớp kết quả.
- Cách neo thường dùng là **số sheet R0 × (model kịch bản / model gốc)**. Với tỷ lệ bám kế hoạch hoặc mẫu số 0, dùng chênh lệch cộng vào gốc. Có giới hạn vật lý cho tràn kho và thời vụ. Giữ nguyên quyết định thì KPI neo khớp sheet. Điều đó chưa đo được độ chính xác dự báo.
- Web mặc định dùng bộ **Chính thức** nếu chưa chọn. Khi xem các số dưới đây, chọn **Trial**. Dữ liệu và bản lưu 2 vòng tách riêng.

Nguồn ở `CLAUDE.md` §0–4, `README.md`, `PROGRESS.md` §1, `HANDOFF.md` §3–4, `src/model/anchor.ts` và `src/ui/dataset.ts`.

## C. Từ quyết định đến kết quả

### C1. R0 là mốc xuất phát

Đây là cấu hình mặc định trước khi đội đổi quyết định. Không có dự báo độc lập trước R0.

- **Purchasing** dùng Mono, Trio PET, Miami, NO8DO và Seitan. Seitan giao Vitamin C sau 60 ngày theo hợp đồng. Cam kết đúng hạn 90%, đạt 81,5%.
- **Ops** dùng Fruitmix MQ, Swiss Fill 2 và 2 ca. Chưa bật kiểm tra đầu vào, bảo trì dự phòng, đào tạo, SMED hay tăng tốc. Kho nguyên liệu (NL) có 900 chỗ, 5 nhân sự toàn thời gian (FTE), nhận hàng trong 5 ngày. Kho thành phẩm (TP) có 1.500 chỗ, 4 FTE.
- **Supply Chain** đặt SS/lot cho cả 5 NL là 2/4 tuần. Cả 6 SKU có chu kỳ 10 ngày và SS 3 tuần. Khóa lịch 3 tuần.
- **Sales** hứa 95% theo dòng đơn hàng, yêu cầu còn 75% hạn dùng và cho cả 3 khách trả sau 4 tuần. Phân bổ thiếu theo tỷ lệ.

**Kết quả.** SL chung 91,95%. Cả 3 khách đều dưới 95%. Phạt €322.708, riêng Food & Groceries (F&G) €252.766. Vitamin C có sẵn 84,3%, hết hàng 31/130 ngày. Kho NL tràn 10,8% dù dùng trung bình 93,4%. Kho TP chỉ dùng 70,7%.

**Xử lý của app.** Dùng R0 làm mốc, mô phỏng biến động kho theo ngày và kiểm từng ô với Excel. Chạy `npm run report` tại bản đang đọc cho tỷ lệ dùng kho NL thô 88,8%, thấp hơn mốc 93,4% đúng 4,6 điểm. Phí tràn thô €37.722,7 so với €35.423 trong sheet. Số neo giữ giá trị sheet.

Nguồn R0 `4_Purchasing!A3:M16`, `5_Operations!A3:C48`, `6_Sales!A3:N12`, `7_Supply Chain!A3:I29`, `11_R0 Theo ngày!F140`, `2_Finance!C7:C10,C31`. SL chung lấy từ `R2_Sales_dashboard!E9:G9`. Quy tắc phân bổ theo `ROUND1_ANALYSIS.md` §1.

### C2. R1 khôi phục giao hàng

| VP | Quyết định đã nộp so với R0 |
|---|---|
| Purchasing | Chuyển PET sang Philyp Jones Plastics, nguyên xe FTL. Chuyển Vitamin C sang SYI, bồn IBC. Cả 2 cam kết 98%. Giữ 3 nhà cung cấp (NCC) còn lại. |
| Operations | Bật đào tạo xử lý hỏng máy, bảo trì mức nhẹ và SMED. Giữ máy, 2 ca, chưa tăng tốc. Kho NL còn 800 chỗ và 3 FTE. Kho TP còn 1.350 chỗ và 3 FTE. |
| Supply Chain | SS Vitamin C lên 4 tuần, Pack lên 3. Lot PET và Orange xuống 2 tuần. Hạ SS Mango 1L, Orange PET và Mango PET xuống 2,5 tuần. Giữ chu kỳ 10 ngày và khóa lịch 3 tuần. |
| Sales | Giữ điều khoản. Khi thiếu hàng, ưu tiên F&G, rồi LAND Market, cuối cùng Dominick’s. |

**Vì sao ROI tăng 12,72 điểm.** Doanh thu hợp đồng giữ €2.628.963. SL chung tăng từ 91,95% lên 96,52%. Phạt €322.708 chuyển thành thưởng €17.977. Chênh €340.685 này bằng **67,2%** mức tăng lợi nhuận €506.697, tính từ số game. Giá vốn giảm €91.197 và chi phí gián tiếp giảm €74.815 nếu trừ trực tiếp các tổng đã in. Cộng 3 khoản được €506.697. Các cột Difference có thể lệch €1 do làm tròn.

**Model thấp hơn 0,75 điểm.** Dự báo 4,29%, thận trọng 3,01%. Khi thay bằng số NCC thật, model cũ vẫn chỉ cho 4,44%. Model báo phạt €48.369 trong khi game thưởng €17.977. Lệch doanh thu €66.346. Một phần bị bù bởi việc tính thiếu chi phí gián tiếp €35.942. Model dự báo bám kế hoạch 92,6% so với 89,59% thật, hàng lỗi thời 4,8% so với 7,44% thật.

**Repo đã sửa 12 mục ngày 27/11.** Thêm thưởng SL, đổi cách tính thiếu hàng theo khách, đưa đổi sản phẩm vào độ trễ kế hoạch. Tồn TP và hàng lỗi thời gắn với tỷ lệ bám kế hoạch từng SKU. Phải thu tính trên doanh thu hợp đồng. Các sửa khác gồm cỡ đơn, đỉnh kho NL, giá tồn, phí xe bồn, ước tính NCC và phân loại chi phí dự án. Ngày 28/11 bổ sung sản xuất bù, bảng CI và 27 pallet/xe cho PET trial.

Nguồn quyết định trong R1 `R1_Pur_decisions!A3:M7`, `R1_Ops_decisions!A4:C21`, `R1_SC_decisions!A5:C21`, `R1_Sales_decisions!A3:J9`. Kết quả ở `R1_Finance!B4:D13,B67:D68`, `R1_Ops_dashboard!C18`, `R1_Sales_dashboard!C14,C18`. Dự báo và sửa đổi theo `ROUND1_ANALYSIS.md` §1, `ROUND1_BACKTEST.md` §0–2, §9 và `ASSUMPTIONS.md` §24–27.

### C3. R2 tăng lợi nhuận dù đội bị cả 3 khách phạt

**Các phương án đội đã cân nhắc** theo `notes/round2_bien_ban.md` §4, §8–11. Tất cả ROI trong bảng này là ước lượng tại thời điểm lập phương án.

| Phương án | ROI model | Lý do chuyển bước |
|---|---:|---|
| K1 | 6,94% | Ưu tiên chịu được SL thấp hơn dự báo. Nếu hụt 1,5 điểm SL, ROI còn 6,70%. |
| K2 | 8,81% | Có bảng CI đàm phán. Thử hạn dùng 77%, thay điều khoản và nâng SL Dominick’s. |
| M1 gốc | 10,71% | Tối đa hóa ROI, dùng MegaChurn 20. F&G không còn biên SL. |
| M1 khung giao hẹp | 10,61% | Thu hẹp 4 khung giao, đặt lot PET 0,3 tuần. Khi nhân đôi hệ số biến động giao hàng, ROI còn 10,20% so với 7,48% của M1 gốc. |
| **M1-MQ đã nộp** | **10,54%** | Máy trộn bị khóa. Giữ Fruitmix MQ và 5 hợp đồng đã chốt. Chỉnh lại SS và chu kỳ. Nếu bỏ trống số NCC trên web, model lúc đó cho 10,37%. |

Mức 10,54% dùng thông tin sẵn có khi chốt, gồm lịch sử NCC và ước lượng cho R2. Đội chỉ biết kết quả giao hàng R2 sau khi nộp.

**Bộ đã nộp** theo 4 tab `R2_*_decisions`. Bảng `R2_DOICHIEU!A3:F100` ghi 98/98 mục đạt, gồm 94 mục quyết định và 4 mục KPI. Dòng 61 chấp nhận CI Dominick’s 1,0445 thay cho 1,0448 dự kiến.

- **Purchasing** giữ Mono, Philyp, SYI. Chuyển Orange sang Medina Portogal, Mango sang Tampa Fruits. Cả 5 NCC cho trả sau 8 tuần. Theo thứ tự Pack, PET, Orange, Mango, Vitamin C, cam kết đúng hạn là 90/93/91/91/93%. Khung giao lần lượt 4 giờ, 1 ngày, 4 giờ, 1 tuần, 4 giờ.
- **Operations** giữ Fruitmix MQ, Swiss Fill 2, 2 ca, bảo trì nhẹ, đào tạo và SMED. Bật tăng tốc. Kho NL còn 500 chỗ, 2 FTE, nhận hàng trong 1 ngày. Kho TP còn 1.100 chỗ, 3 FTE.
- **Supply Chain** giữ khóa lịch 3 tuần. SS/lot NL theo thứ tự trên là 2,5/3, 1,5/0,3, 2/0,5, 2,5/3 và 1/4 tuần. Chu kỳ và SS theo từng SKU ở bảng dưới.
- **Sales** hứa SL 96/96/97%. Cả 3 khách cùng hạn chốt đơn 20 giờ, trả sau 2 tuần, hạn dùng 75%. F&G và LAND nhận nguyên pallet. Dominick’s nhận theo lớp pallet. Giữ thứ tự ưu tiên R1.

| SKU | Chu kỳ, ngày | SS, tuần | Hàng lỗi thời R2 |
|---|---:|---:|---:|
| Orange 1L | 7 | 2,5 | 4,5% |
| C-power 1L | 13 | 2 | 6,2% |
| Mango 1L | 10 | 2 | 3,5% |
| Orange PET | 7 | 2 | 1,3% |
| C-power PET | 15 | 2,5 | 12,4% |
| Mango PET | 10 | 2,5 | 5,7% |

**Model đánh giá quá cao khả năng giao hàng của Tampa.** Tampa cam kết 91%. Đội dự kiến 88,3%, game ghi 76,2%. Mango có sẵn 94,2% so với dự kiến ít nhất 99,6%. Đếm ngày 1–130 thấy tồn Mango bằng 0 trong 11 ngày, gồm ngày 1–6 và 97–101. Tỷ lệ bám kế hoạch của 2 SKU Mango chỉ đạt 85,6% và 86,2%. Cả 3 khách hụt SL. Chưa tách được toàn bộ ảnh hưởng của Tampa khỏi biến động nhu cầu.

| Khách | SL hứa | SL model lúc nộp | SL thực, Analysis | Thiếu so với hứa, điểm % | Thưởng model | Phạt game |
|---|---:|---:|---:|---:|---:|---:|
| F&G | 96% | 96,27% | 95,42% | 0,58 | +€8.860 | −€22.669 |
| LAND | 96% | 96,52% | 95,56% | 0,44 | +€4.295 | −€4.317 |
| Dominick’s | 97% | 97,85% | 94,65% | 2,35 | +€4.844 | −€20.737 |

Dự báo lúc nộp cao hơn game **1,37 điểm ROI**. Lợi nhuận dự báo €376.192, cao hơn €51.465. Cộng 3 dòng thưởng dự báo được +€17.999, chênh €65.722 so với −€47.723 thật. Khi nhập số NCC thật vào model cũ, ROI vẫn là 10,31%, cao 1,14 điểm. Mức lệch thưởng/phạt €65.721 ở §2 của `ROUND2_BACKTEST.md` thuộc lần chạy này. Lúc đó model vẫn cho Mango sẵn có 99,56%. Nó cũng giữ lãi €27.419 trong khi game chỉ tính €1.290.

**Vì sao ROI thật vẫn tăng 4,13 điểm so với R1.** Tính từ `R2_Finance`, cột B và C.

- Doanh thu hợp đồng tăng €37.322. Thưởng/phạt xấu đi €65.700. Doanh thu thực nhận giảm €28.378.
- Giá vốn giảm €42.940. Lãi gộp tăng €14.562. Cộng thêm €109.971 tiết kiệm chi phí gián tiếp, lợi nhuận tăng **€124.533**.
- Vốn đầu tư giảm **€431.656**. Trong đó, công nợ ròng giảm €364.908 và tồn kho giảm €66.748. Riêng công nợ chiếm 84,5% mức giảm vốn.

**Repo đã sửa 7 mục ngày 01/12.** Lãi tài chính xấp xỉ 7,5% công nợ ròng mỗi round. Với NCC tính hạn trả từ khi đặt hàng, lấy số tuần trả chậm trừ thời gian giao chia 5, cho phép âm. Model tăng mũ phạt từ 1 lên 1,25. Khi giảm cam kết đúng hạn 1 điểm, model ước tính thực tế giảm 2 điểm. Độ trễ giao hàng được giới hạn theo chu kỳ giao, hệ số 2,5. Tác động thiếu NL lên SL nhân 0,65. Mức thiếu theo khách dùng mũ 1,4. Đây là hiệu chỉnh tại thời điểm đó.

Nguồn R2 `R2_Pur_decisions!A3:M7`, `R2_Ops_decisions!A3:C20`, `R2_SC_decisions!A3:C18`, `R2_Sales_decisions!A3:J11`, `R2_Pur_supplier!B9`, `R2_SC_component!I6`, `R2_SC_daily!A4:E133`, `R2_SC_product!I4:P9`, `R2_Finance!B6:D75`. SL dùng `Customer!E6,E11,E16` trong file Analysis. Dự báo và sửa đổi theo `ROUND2_BACKTEST.md` §1–5 và `ASSUMPTIONS.md` §29.

### C4. So sánh cùng bộ quyết định qua các phiên bản

“Ước tính NCC” để model tự tính CI mua, tỷ lệ giao đúng hạn và tỷ lệ loại hàng. “Biết NCC” dùng số của round đã kết thúc. Cột sau giúp kiểm tra phần công thức. Đội chưa thể biết đủ các số này khi nộp.

| Lần chạy | R1 ước tính NCC | R1 biết NCC | R2 ước tính NCC | R2 biết NCC |
|---|---:|---:|---:|---:|
| Sau hiệu chỉnh R1, 27/11 | 5,12% | 5,36% | — | — |
| Sau hiệu chỉnh R2, 01/12 | 5,01% | 5,16% | 10,69% | 9,03% |
| **Chạy lại tại `9a40523`** | **5,25%** | **5,40%** | **10,71%** | **9,17%** |
| Lệch hiện tại so với game, điểm % | +0,21 | +0,36 | +1,54 | ≈ 0,00 |

Dấu gạch là trường hợp không báo cáo. Hai dòng lịch sử lấy từ `ROUND1_BACKTEST.md` §9.2 và `ROUND2_BACKTEST.md` §4. R2 **10,71%** ở dòng chạy lại tình cờ trùng ROI M1 gốc. Khác phiên bản và khác bộ quyết định.

**Vì sao 9,17% vẫn có thể gây hiểu lầm.** Với số NCC thật, bản hiện tại tính lãi gộp thấp €5.058 và chi phí gián tiếp thấp €5.091. Hai sai số gần triệt tiêu. Lợi nhuận chỉ cao €33 nhưng model phạt F&G nặng hơn €17.651 và phạt Dominick’s nhẹ hơn €12.090. Phí tràn và nhân công thời vụ kho TP còn thấp lần lượt €4.282 và €5.188.

**Thử riêng Tampa trên bản hiện tại.** Từ R2 tự ước tính NCC, chỉ thay tỷ lệ giao đúng hạn Tampa từ 86,3% thành 76,2%. Mức sẵn có của Mango giảm từ 98,85% xuống 94,90%. ROI giảm từ 10,71% xuống 8,82%, tức **−1,89 điểm**. Đây là độ nhạy của model. Không thể quy toàn bộ sai lệch trong game cho 1 NCC.

Các thay đổi sau trial giải thích vì sao kết quả chạy lại khác báo cáo cũ. Ở vùng có bảng CI, model hiện tính phạt dựa trên 2 lần mức giảm CI, có neo từng khách và trần 0,30 điểm CI. Thưởng dựa trên ½ mức tăng CI. Mũ phạt 1,25 là phương án dự phòng. Mũ thiếu hàng theo khách hiện là 1,7. Hạn chốt đơn sau 12 giờ có thêm ước lượng 0,15 điểm SL mỗi giờ. Xem `ASSUMPTIONS.md` §34, §40, §45, §50.

## D. 10 bài học lớn nhất từ trial

1. **Kiểm SL theo tiền của từng khách.** F&G chịu 78,3% tổng phạt R0 (€252.766/€322.708). R1 chỉ riêng việc đổi từ phạt sang thưởng của 3 khách đã cải thiện doanh thu €340.685. Xem `R1_Finance!B9:C13`.
2. **Kiểm nguyên liệu yếu nhất trước khi nhìn số chung.** Mức sẵn có chung của NL ở R0 đạt 99,41% nhưng Vitamin C chỉ 84,3%. Sang R1, tỷ lệ riêng lên 100%, số ngày tồn bằng 0 giảm từ 31 xuống 0. Xem `7_Supply Chain!D51,I29`, `R1_SC_component!I7` và cột F của 2 bảng ngày.
3. **Thử tình huống NCC giao kém cam kết.** Tampa chỉ còn 2% công suất trống. Cam kết 91%, đạt 76,2%, hụt 14,8 điểm. Cả 2 SKU Mango bám kế hoạch dưới 87%. Xem `R2_Pur_decisions!I6,L6`, `R2_Pur_supplier!B9`, `R2_SC_product!P6,P9`.
4. **Đừng chốt sát mức SL model.** M1-MQ chỉ dư 0,27/0,52/0,85 điểm. Dominick’s thực tế thấp hơn dự báo 3,20 điểm. Nên so ROI khi SL hụt 1 và 2 điểm, thêm tình huống xấu riêng cho khách rủi ro. Đây là đề xuất kiểm tra, theo bảng C3.
5. **Tính theo đơn giao thực, kể cả khi đặt lô nhỏ.** PET R2 đặt 0,3 tuần nhưng bình quân 173.480 chai/đơn chia 197.898 chai/tuần bằng 0,88 tuần. Số lần giao tăng từ 10,3 lên 30,9. Xem `R1_Pur_supplier!D5`, `R2_Pur_supplier!D5,H6,K6`.
6. **Đo cả giờ máy và khả năng bám kế hoạch.** Với cùng Swiss Fill 2 và 2 ca, làm thêm giảm từ 9,4 xuống 4,0 rồi 0,9 giờ/tuần. Bám kế hoạch tăng từ 78,7% lên 89,6% rồi 91,1%. Nhiều biện pháp đi cùng nhau. Xem R0 `5_Operations!C43,C45` và các ô F3, M3 của `R1_Ops_mixing_bottling`, `R2_Ops_mixing_bottling`.
7. **Tính lại kho TP sau khi sản xuất ổn định hơn.** C-power 1L giữ SS 3 tuần và chu kỳ 10 ngày ở R0, R1. Tồn thực tăng từ 2,5 lên 3,2 tuần khi bám kế hoạch SKU tăng từ 69,8% lên 89,5%. Xem `7_Supply Chain!F35,Q35`, `R1_SC_product!F4,Q4`.
8. **Xem hàng hủy từng SKU.** Tỷ lệ lỗi thời chung giảm từ 7,44% xuống 4,18% ở R2. Riêng C-power PET tăng từ 8,1% lên 12,4%. Chu kỳ tăng từ 10 lên 15 ngày. Xem `R2_Ops_dashboard!F6:G6`, `R1_SC_product!J7`, `R2_SC_product!I8`.
9. **Định biên kho theo đỉnh ngày.** Với 2 FTE, kho NL R2 có 16 giờ công/ngày. Có 37/130 ngày vượt mức này, đỉnh 55,6 giờ. Phí thời vụ tăng từ €17.809 lên €24.820 dù lương cố định giảm €20.000. Tự đếm `R2_Ops_warehousing_daily!B4:B133`, đối chiếu `R2_Finance!B51:C52`.
10. **Đàm phán cả hai đầu công nợ.** R1 sang R2, ngày thu tiền giảm từ 20 xuống 10. Ngày trả tiền tăng từ 3,38 lên 29,09. Công nợ ròng từ €382.112 còn €17.204. Lãi giảm €27.368. Xem `R2_Sales_dashboard!F12:G12`, `R2_Pur_dashboard!F12:G12`, `R2_Finance!B69:C75`.

## E. Chỗ mâu thuẫn và điều chưa biết

| Vấn đề | Cách hiểu khi dùng số |
|---|---|
| R0 có 2 số lợi nhuận | `2_Finance!C47:C48` cộng ra chi phí gián tiếp €1.209.653 và lỗ €306.505. Ghi chú D47:D48 và `R1_Finance!C30,C67` ghi game €1.209.651 và lỗ €306.503. Sheet giải thích do làm tròn. Dùng số game cho bảng đầu. Model neo theo công thức C3 = C48/C53, cùng hiển thị −7,68%. |
| R0 lệch €1 ở 2 khoản | Mua NL cộng ra €911.618, game €911.617 (`2_Finance!C16:D16`). Kho NL + TP cộng ra €321.425, Finance ghi €321.424 (`7_Supply Chain!B44:B46`). Dùng €321.424 trong vốn đầu tư. |
| Nhãn R1 bị lỗi | Cột A của `R1_Finance` có 17 chuỗi `#ERROR!` và 5 chuỗi `#NAME?`. Đã đối chiếu theo thứ tự và cấp dòng. **22/22 số** ở cột B khớp cột C của `R2_Finance`. Ví dụ B4 ứng với C6, B68 ứng với C71. Ước tính ban đầu “phạt ≈ 0” trong `ROUND1_ANALYSIS.md` §3 đã được thay bằng thưởng €17.977. CI Philyp lúc dự báo 1,024, sheet quyết định R1 ghi 1,02 tại C4. |
| Ngày 0 và tuần 0 | Các chuỗi có 131 và 27 điểm vì có mốc 0 lặp lại mốc 1. Các phép đếm của báo cáo này chỉ dùng ngày 1–130, tuần 1–26. R0 `11_R0 Theo ngày!K140` ghi C-power PET hết hàng 16 ngày. Đếm K5:K134 có 15 ngày. Tính cả K4 mới ra 16. Vitamin C vẫn 31 ngày theo cả 2 cách. |
| SL có 2 độ chính xác | R2 `R2_Sales_customer!D3:D5` ghi 95,4/95,6/94,7%. Analysis ghi 95,42/95,56/94,65%. Dùng Analysis để tính mức hụt. Tương tự Mango có sẵn 94,2% ở `R2_SC_component!I6` và 94,15% ở `Component!P21`. |
| Nhu cầu “giữ nguyên” | `HANDOFF.md` §5 mô tả nhu cầu dự kiến ổn định. Orange 1L thực ra là 67.394 ở R0 và R1, 67.395 ở R2 theo các tab sản phẩm. Còn trung bình 26 tuần R2 chỉ khoảng 61.177, thấp hơn 9,23% so với 67.395. Tính từ `R2_Sales_product!B21:B46`, so với B3. |
| Máy trộn và xe FTL | `R2_Ops_khac` dòng 5–7 trong file R1 có 3 máy, chưa thử chọn. Biên bản §11 ghi chỉ dùng được MQ. `R2_Ops_decisions!C11` xác nhận MQ đã nộp. R0 `3_Sản phẩm!B22` ghi 30 pallet/xe. Từ 28/11, repo dùng 27 riêng cho PET trial, suy từ dữ liệu vận chuyển. Đây không phải quy tắc chung. |
| Giờ bảo trì | `ROUND1_BACKTEST.md` §9.1 và script backtest trial cộng giờ bảo trì vào đổi sản phẩm. `HANDOFF.md` §6 và `ASSUMPTIONS.md` §37 ghi báo cáo chính thức gộp vào giờ hỏng máy. Chưa đủ bằng chứng để áp cùng một quy ước cho cả 2 bộ. |
| Tài liệu khác phiên bản | README còn ghi thiếu hợp đồng Sales. `PROGRESS.md` đã ghi xong M4. Cuối `MODEL_GUIDE.md` vẫn ghi chưa sản xuất bù và giữ nguyên lãi R0. `ASSUMPTIONS.md` §27, §29 và mã hiện tại đã cập nhật. Các mốc 623 và 667 test ở HANDOFF cũ hơn kết quả chạy 705 test. |
| Các tác động chưa tách được | Chỉ có 1 trường hợp Tampa với khung giao 1 tuần, đồng thời đội đổi NCC và rút thời gian nhận hàng từ 5 ngày xuống 1. Chưa đo riêng được từng tác động. Cả 3 round cùng khóa lịch 3 tuần. Thứ tự ưu tiên đã có trong model nhưng hệ số trial bằng 0. Chưa thể kết luận Dominick’s hụt 2,35 điểm chỉ vì đứng cuối. |

## Đối chiếu nguồn và lần chạy

Đã mở trực tiếp các file Excel, đọc tên tab, tiêu đề và giá trị gốc. Các liên kết dưới đây trỏ về dữ liệu trong repo. Bản dùng để kiểm tra và bản gốc có cùng mã SHA-256 cho từng file trong 4 file này.

| Nguồn | Cách đọc nhanh |
|---|---|
| [TFC_Round0.xlsx](../../data/TFC_Round0.xlsx) | 14 tab. `2_Finance` có Nhóm, Dòng, Round 0 (€), Ghi chú. Tab 3–7 chứa SKU, định mức và 4 phòng. Tab 10–13 chứa Analysis, ngày, tuần, lịch sử. Tên tab luật bị cắt ở “phòng b”. |
| [TFC_Round1.xlsx](../../data/TFC_Round1.xlsx) | 44 tab. Có 32 tab R1, 7 tab chuẩn bị R2, 4 README và 1 tab trống. `R1_Finance` có Round, 1, 0, Difference, Cấp. Các tab decisions, decisionlog, dashboard tách riêng. Bảng CI thử của R2 nằm tại đây. |
| [TFC_Round2.xlsx](../../data/TFC_Round2.xlsx) | 39 tab, 36 có tiền tố R2. `R2_Finance` có Round, 2, 1, Difference, Cấp. `R2_DOICHIEU` so mong đợi với quyết định và log. Cột SL hứa chứa 96, còn SL đạt ở tab khách chứa 0,954. Phải đọc đúng đơn vị từng cột. |
| [TFC_Analysis_R-2_R2.xlsx](../../data/TFC_Analysis_R-2_R2.xlsx) | Bổ sung 13 tab, 12 có dữ liệu. Dùng cột Round để phân biệt −2 đến 2. `Customer` cột E là SL theo dòng đơn. `Component` cột C là tỷ lệ giao đúng hạn, cột P là mức sẵn có. |

**Phiên kiểm tra ngày 12/12/2026.** Repo gốc ở `766239d`. Để giới hạn ghi trong `review/codex/`, đã tạo bản sao riêng rồi chạy `git fetch origin`, `git switch main`, `git pull --ff-only`. Bản đọc mới hơn 5 commit. [Commit đã kiểm tra](https://github.com/zZokkaZz/TFC-what-if-simulator/commit/9a40523f8940c66d5c7829d8e879491e59da175d) có dòng log sau.

```text
9a40523 Merge pull request #61 from zZokkaZz/claude/wonderful-brahmagupta-ijgzga
```

- `npm install` và `npm run verify` thành công. **705/705 test, 44/44 file**. Trong đó có 68 test đối chiếu sheet R0, 14 backtest R1 và 20 backtest R2. Build 1 file HTML thành công. Bộ test riêng trên Firestore Emulator không nằm trong số này.
- Đã chạy `git restore dist/ docs/ src/data/` trong bản sao. Git báo sạch. Không sửa mã, test hay Excel gốc. Không commit, không push.
- Đã chạy `npm run report` và `scripts/backtest-r2.ts`. Đã gọi `simulate` với `baselineInputs`, `round1Inputs`, `round2Inputs` ở 2 chế độ `gameSupplierActuals`. Phép thử Tampa chỉ đổi `purchasing.terms.Mango.reliabilityActual` sang 0,762 trong bộ nhớ từ chế độ tự ước tính.
