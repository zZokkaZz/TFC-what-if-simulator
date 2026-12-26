# ROUND 4: có file thì làm gì (viết 26/12/2026)

> Vòng cuối. Trọng số 2,0 trên tổng 5,0, tức 40% điểm tổng. CEO gửi file Round 4 vào chat đang làm và giao Claude tự so cho chắc.
> Nhãn: [game] số thật · [model] web tính · [suy luận].

## 1. Đang đứng ở đâu, và ai đang đuổi

Số [game] chép từ tab `R2_Ranking` và `R3_Ranking`; số có dấu * là tính ngược từ điểm có trọng số [suy luận].

| Đội | Round 1 | Round 2 | Round 3 | Tổng sau Round 3 | Round 4 mình cần |
|---|---:|---:|---:|---:|---|
| **Team 27** (đầu bảng) | 21,28* | 30,70 | **34,23** | **30,90** | hơn họ 0,02 điểm |
| **Mình (Team 102)** | 22,53 | 29,38 | **34,68** | **30,89** | |
| **11 Percent** | 24,70 | 28,47* | **33,90** | **30,55** | không kém họ quá 0,50 điểm |
| Team 99 | 21,01* | 31,33 | 32,66 | 30,28 | không kém họ quá 0,9 điểm |
| Team 13 | 28,40 | 29,50* | 31,29* | 30,21 | không kém họ quá 1,0 điểm |

- **Hai đối thủ thật là Team 27 và 11 Percent, và cả hai đang lên nhanh.** Từ Round 2 sang Round 3: Team 27 thêm 3,5 điểm, 11 Percent thêm 5,4, mình thêm 5,3.
- Round 3 mình chỉ hơn họ 0,45 và 0,78 điểm. Nếu mình đứng yên ở 34,68% thì Team 27 chỉ cần thêm 0,5 điểm, 11 Percent chỉ cần thêm 1,3 điểm là vô địch thay mình.
- **Vì vậy không được đứng yên.** Bỏ kho thuê mới được khoảng 0,5 đến 0,9 điểm; phải lấy cả phần hạn dùng riêng từng khách.
- Cũng không cần liều kiểu được ăn cả. Chọn bộ có **trung bình cao nhất** trong các bộ mà tình huống xấu nhất vẫn trên mức Round 3 của mình tính bằng web (34,49 | 33,23).

## 2. Điểm xuất phát: bộ chơi lại (`notes/R3_choi_lai.json`)

Bộ đã nộp Round 3 cộng bảy việc [model, trung bình 10 tình huống]:

| Phòng | Việc | Thêm (điểm) | Độ chắc |
|---|---|---:|---|
| Operations | Outsource finished goods warehouse về None, 1.300 chỗ, 3 FTE | +0,52 | Rất chắc: có hóa đơn thật |
| Sales | Shelf life Super 82%, Convi 68%, SAVE 66% | +0,65 | Chắc: game xác nhận luật, hai cách tính đồng ý |
| Supply Chain | Cam: lot size 0,1 tuần, safety stock 4,2 tuần | +0,20 | Khá |
| Purchasing | Cam: bật VMI | +0,06 | Nhỏ |
| Purchasing | Cam: quality Middle | +0,09 | Nhỏ |
| Purchasing | Vitamin C quality High, Mango quality Middle | +0,08 | Nhỏ |
| Sales | SAVE chốt đơn 12.00, bỏ VMI | +0,10 | Nhỏ |
| | **Từ 34,49% lên 36,18%, xấu nhất 34,99%** | **+1,69** | |

Thử thêm SAVE hứa 97%: +0,34 trung bình, −0,40 lúc xấu nhất. Giữ nguyên: 3 ca, TopSpeed 1, SMED, tăng tốc, training, bảo trì A little, Convi 98% và Long, đệm và chu kỳ sáu mã, frozen 3 tuần, forecast 0%.

**Đây chưa phải kế hoạch Round 4.** Nhu cầu, giá, luật vòng 4 có thể khác.

## 3. Các bước khi nhận file

1. Chép nguyên vào `data/official/TFC_Official_R4.xlsx`. Quét tên người thật; tab Inbox, log, Ranking không chép ra ngoài.
2. **So với Round 3 theo thứ tự này, báo CEO ngay cái gì đổi:** Weekly demand và thị phần từng khách → luật mới, thư mới, Info Center → bảng contract index khách và nhà cung cấp → phí chỗ, tràn, lương, phí thuê → ô đang nhập có đúng bộ đã nộp Round 3 không.
3. Đọc bằng máy: `scripts/build-data-official-r4.ts` theo mẫu `build-data-official-r3.ts` → `src/data/official/round4.json`, thêm vào chuỗi `data` của `package.json`, test so từng ô với Excel.
4. Bộ đang nhập: hàm Round 4 cạnh `officialR3StartInputs` (`src/model/officialR2.ts`), gốc là bộ đã nộp Round 3, số nhà cung cấp thật lấy từ `round3_results.json`. Bộ chấm dùng `START` ở `scripts/do-phuong-an-r3.ts`. Web: thêm nút ở `src/ui/App.tsx`. Lựa chọn mới: `src/model/round3.ts`.
5. Dò từ ít nhất ba điểm xuất phát: bộ đã nộp, bộ chơi lại, bộ 4 ca. Tham số tải máy dùng `rong=taiDaoDong:0.22:0.02`.
6. Ba bộ tốt nhất phải qua ba cửa: 10 tình huống · mô phỏng từng ngày (`scripts/kiem-thang.ts … lan=100`) · 800 lần bốc, cả riêng lẻ lẫn cùng lúc.
7. Lật từng ô của bộ cuối về như Round 3. Ô nào đáng dưới 0,1 điểm mà có rủi ro lạ thì bỏ.
8. Viết phiếu nộp như `notes/R3_phieu_nop.md`: từng phòng, ô nào, từ số nào sang số nào, contract index phải hiện ra bao nhiêu.
9. Nói con số với CEO thì trừ khoảng 1 điểm so với web [suy luận].

## 4. Nếu thấy thế này thì làm thế kia [model, trừ khi ghi khác]

| Thấy trong file Round 4 | Làm gì |
|---|---|
| Nhu cầu như Round 3 (lệch dưới 3%) | Đi từ bộ chơi lại |
| Nhu cầu tăng từ 5% | Xem Weekly demand đã gồm phần tăng chưa. Chưa thì nâng forecast theo trước. Số ca tính lại sau |
| Nhu cầu giảm từ 5% | Giữ 3 ca (hơn 4 ca 1,8 đến 2,0 điểm), hạ forecast theo, dò lại đệm |
| Production interval tool báo trên 104 giờ một tuần (3 ca) | Tính lại 4 ca. Dấu hiệu nguy là làm thêm trên 8 giờ một tuần |
| Phí kho thuê đổi | Tính cả €5,45 xử lý mỗi pallet. Tự làm Round 3 là €230.500 đến €241.900 |
| Có lựa chọn mới chưa từng dùng | Tìm **mọi** dòng phí trong Info Center. Phí nào chưa rõ thì không chọn: lần trước mất 0,6–0,9 điểm vì vậy |
| Volume factor chạy (thị phần đổi tới ±10%) | Dò lại từ đầu với nhu cầu mới |
| Bảng contract index hạn dùng đổi | Tính lại đáng bao nhiêu mỗi 1%: Round 3 Super €7.131, Convi €3.066, SAVE €7.418 |

## 5. Bẫy phải tránh

- **Vòng sau vòng tốt hay tụt:** Round 3 giao 98,3%, cao nhất từ trước tới nay. Đừng vừa cắt đệm mã nhỏ vừa nâng hứa trong cùng một vòng.
- Khoản nào chưa thấy hóa đơn thì coi như chưa biết giá.
- Hơn nhau dưới 0,2 điểm là hòa: chọn bộ an toàn hơn.
- **Không ai bấm Calculate chung của round ngoài CEO: đó là nộp bài.** Không bấm Terminate.
