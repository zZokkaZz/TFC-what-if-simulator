# Round 3: soi lại model, dò lại từ đầu, 3 phương án để đối đầu (24/12/2026)

> Thay cho mục 4 của `R3_do_phuong_an.md`: lõi 7 ô hôm trước ghi CHẮC +1,35, chấm lại bằng số thật chỉ còn khoảng −0,1. Đừng dùng nữa.
> Chấm lại: `npx tsx scripts/bo-cong-cu-r3.ts cham notes/R3_pa2_can_bang.json`.

## 1. Soi model bằng số thật Round 1 và 2

| Chỗ soi | Số thật [game] | Model | Đã xử lý |
|---|---|---|---|
| Cắt đệm Orange 1L 0,6 tuần | Đường tồn thật chìm xuống: mức giao tụt khoảng 2–4 điểm ở R2, khoảng 2 điểm ở R1 [suy luận] | Tụt 1,1 điểm: khen quá tay | Bộ chấm dùng đường tồn thật |
| Đệm Orange PET | Tồn chưa từng dưới 0,93 tuần ở cả hai vòng | Phạt quá tay khi cắt | Như trên |
| Chỗ kho thành phẩm | Rẻ nhất khoảng 1.500 chỗ với tồn hiện tại | Khuyên giữ 1.425 hoặc giảm | Dựng lại pallet từng ngày |
| Cỡ đơn Squeeze | 51.164 và 56.955 L, không phải bội số bồn 30.000 | Nhảy bậc 2 → 3 bồn, mất gần 1 điểm giả | Bộ chấm bỏ làm tròn; web giữ nguyên |
| Cam kết NCC dưới mức đã đo (Squeeze < 83%…) | Chưa ai bấm Negotiate | Rơi về giá niêm yết, lỗ giả 29 nghìn | Cấm dò ngoài mức đã đo |
| Vitamin C | Sẵn hàng 98,1% và 98,4% | 99,6–99,7%: lạc quan | Chưa sửa; C-power bị đoán cao khoảng 1 điểm |
| Mức giao Convi | 99,1% và 98,4% | R2 đoán 96,9%: bi quan | Khóa mức hứa không dưới 97% |
| Khuyến mãi Super | Chưa thử Heavy | Thấy lợi nhỏ, nhưng không tính biến động thêm | Khóa |
| Phí theo ngày | Bãi bồn 31 và 40 bồn-ngày/tuần, khớp 5 ngày/tuần (dựng lại 29,5 và 41,7; nếu 7 ngày: 41 và 58) | 130 ngày | Kho thuê tính 130 ngày; bỏ tình huống 182 [suy luận] |
| Ô không có tác dụng trong model | | Promotion horizon của Super (đúng, vì Super không khuyến mãi), Frozen period, Shortage rule | Không đụng |

Tổng: model đoán R1 21,37% (game 22,53%), R2 30,04% (game 29,38%).
Đã thử bật "không làm tròn cỡ đơn" cho cả web: R1 21,42%, R2 30,19%, tổng lệch các dòng tiền gần như không đổi, 4 test cũ đỏ. Vì vậy **không đổi web**.

## 2. Bài học lớn nhất

- **Mức giao tính theo dòng đơn, nên mã nhỏ nặng ngang mã to.** SAVE R2 giao 95,0%; trung bình đều 6 mã 94,8%. Giảm đệm hai mã cam (nhiều tiền, nhiều chỗ), tăng đệm mã nhỏ (rẻ).
- **Hứa SAVE 95% thay vì 96% là ô chắc nhất.** Tính thẳng trên số game R2, không qua model: +€27.165, khoảng +0,73 điểm.
- **Kho Conventional.** Đặt biểu phí R3 lên số pallet thật: R2 lợi €28.718, R1 lợi €15.762.
- **SAVE chốt 20.00 giao kém hơn khách khác ở 26/27 cặp cùng mã, 3 vòng.** Hướng rõ; nguyên nhân chưa chắc, vì SAVE cũng là khách lớn nhất.

## 3. Ba phương án (model và số thật, so với bộ đang nhập)

| | 1. An toàn | 2. Cân bằng | 3. Tấn công |
|---|---|---|---|
| Xấu nhất trong 9 tình huống | +1,53 | +2,35 | +2,39 |
| Trung bình | +1,93 | +2,69 | +3,38 |
| Chơi lại R2 (thật 29,38%) | 30,8% | 31,8% | 32,3% |
| Chơi lại R2, deadline vô tác dụng | 30,8% | 31,8% | 31,7% |
| Web sẽ hiện | 31,61% | 32,24% | 32,35% |
| Số ô đổi | 9 | 9 | 11 |

Đội đầu Round 2 [game]: 31,33%.

| Phòng | Ô | Đang nhập | 1 | 2 | 3 |
|---|---|---|---|---|---|
| Sales | SAVE service level | 96% | 95% | 95% | 95% |
| Sales | SAVE promotion horizon | Long | Middle | Middle | Middle |
| Sales | SAVE order deadline | 20.00 | 20.00 | 20.00 | **14.00** |
| Purchasing | Squeeze agreed reliability | 85% | 83% | 83% | 83% |
| Purchasing | Squeeze VMI | tắt | bật | bật | bật |
| Supply Chain | Safety stock Orange 1L | 3,1 | 2,5 | 2,5 | **2,4** |
| Supply Chain | Safety stock Orange PET | 2,1 | 1,7 | 1,7 | **1,5** |
| Supply Chain | Safety stock C-power PET | 2,0 | 2,5 | 2,5 | 2,5 |
| Supply Chain | Safety stock Mango 1L | 1,8 | 2,1 | 2,1 | 2,1 |
| Supply Chain | Lot size Squeeze | 0,5 | 0,5 | 0,5 | **0,2** |
| Operations | Kho thành phẩm | 1.425 chỗ, 3 FTE | 1.350 chỗ, 3 FTE | **Conventional** | **Conventional** |

## 4. Rủi ro còn lại

- Đường tồn thật chỉ có 2 vòng. "Dời cả đường tồn khi đổi safety stock" là suy luận.
- Conventional chưa đội nào của mình dùng. Game ghi hết phí chỗ và nhân viên; chưa thấy phí ẩn, cũng chưa có bằng chứng là không có.
- Dự báo lúc nộp từng lệch −4,09 điểm (R1) và +2,87 điểm (R2). Dùng số này để SO phương án, đừng hứa ROI.
- "Chơi lại R2" dùng đúng nhu cầu đã biết của R2. Nhu cầu R3 sẽ khác.

Số lần chấm: 541.564 trong 36 lượt. 315 nghìn lần đầu dùng thước chưa sửa xong, chỉ để tìm hướng; 202 nghìn dùng thước gần cuối; 24.525 lần vét cuối dùng đúng thước này. Các lượt có thể chấm trùng nhau.

## 5. Sau vòng 1 với ChatGPT: bộ thống nhất 9 ô

ChatGPT chấm bằng gói cũ, nên hai bên mỗi bên thắng trên thước của mình. Bộ ghép `R3_pa4_thong_nhat.json` có mức xấu nhất cao hơn cả ba bộ của ChatGPT trên **cả hai** thước: +1,86 (mới), +2,05 (cũ, bỏ dòng 182 ngày). Web hiện 32,03%. Chi tiết và số chứng minh: `R3_vong2_tra_loi_chatgpt.md`.

- Theo ChatGPT: SAVE 17.00, trả đệm Orange PET về 2,1.
- Giữ ý mình: Conventional, đệm C-power PET 2,5 và Mango 1L 2,1, không máy thổi, Super None.
- Còn mở: Orange PET 2,1 / 1,9 / 1,7; phí ẩn của Conventional.

## 6. Sau vòng 2: bộ chốt 10 ô (`R3_pa5_chot.json`)

- Sửa hai lỗi của bộ chấm: bộ nhớ chung của bản nhanh (ChatGPT tìm ra) và hàm đếm hụt hàng bị bậc ngược (Claude tìm ra). Phương án 3 vì vậy từ +2,59 xuống +2,39; bảng mục 3 đã sửa.
- Bộ chốt = phương án 2 + SAVE 17.00. Web 32,21%. Xấu nhất +2,16, trung bình +2,90, chơi lại R2 +2,68 (deadline vô tác dụng +2,25).
- Phép thử mới `bien=`: tồn vòng tới thấp hơn cả R1 và R2. Orange PET 1,5 (ChatGPT B, Claude 3) gãy ở −0,7 tuần; 1,7 còn giữ +1,66.
- Rút câu "đã vượt đội đầu": chơi lại R2 chỉ là ngoại suy.

## 7. Kết thúc sau ba vòng: 9 ô, CEO đã chốt 24/12/2026 (`R3_chot_cuoi.json`, phiếu nhập ở `R3_phieu_nhap.md`)

- ChatGPT nhận cả ba mức đệm 1,7 / 2,5 / 2,5; JSON chung trùng bộ 10 ô.
- ChatGPT tìm ra hàm đếm hụt còn đảo chiều ở bước 0,01 tuần. Đã sửa cho đúng ở mọi mức, có test. Bộ chốt không đổi điểm; Claude 3 và ChatGPT B giảm nhẹ.
- **Bỏ ô VMI Squeeze** (cả hai bên từng nhận, chưa ai soi): bật thì mất quyền đặt đệm và lot cam, lời chỉ 0,06 điểm. Theo luật "dưới 0,1 thì chọn ít thứ mới". Việc bỏ này ChatGPT chưa xem.
- 9 ô: web 32,15%. Xấu nhất +2,10, trung bình +2,84. Tồn thấp hơn 0,7 tuần: +1,60. Chơi lại R2 +2,62 (deadline vô tác dụng +2,19).
- Còn chưa biết: promotion horizon Long → Middle làm khách báo trước 4 tuần thay vì 7. Giá lời 0,1 điểm; tác hại lên kế hoạch: thiếu dữ liệu (4 tuần vẫn dài hơn frozen period 3 tuần, và Convi đang chạy Middle).
