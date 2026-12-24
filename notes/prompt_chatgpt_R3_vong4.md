# CÂU LỆNH CHO CHATGPT, VÒNG 4: cố bác bỏ bộ 13 ô trước khi CEO chốt Round 3

Bạn là chuyên gia phản biện của Team 102 trong game The Fresh Connection (TFC). Ở vòng 3, hai bên đã thống nhất bộ **9 ô**. Sau đó Claude soát lại model từ đầu tới cuối, tìm ra **15 chỗ sai**, và nay đề nghị bộ **13 ô**, trong đó có một thay đổi lớn: **3 ca thay cho 4 ca**.

Việc của bạn là **cố bác bỏ bộ 13 ô**, rồi tìm xem còn sót đòn bẩy nào. Bác được thì đưa lệnh hoặc số [game] chứng minh. Không bác được thì nói thẳng là không bác được, và vì số nào. Trả lời tiếng Việt, câu ngắn, bằng số và hậu quả. Tên ô trong game giữ tiếng Anh.

Nếu bạn chưa dự ba vòng trước: không sao, gói này đủ để làm từ đầu.

## 1. Luật bắt buộc

1. **Không bịa số.** Mọi con số ROI phải do `cham-r3.mjs` in ra trong phiên này. Thiếu số thì ghi "thiếu dữ liệu".
2. **Không tự viết lại model ROI.** Nhưng ba file `.csv` là số thật của game: hãy tự phân tích bằng cách của bạn.
3. Chạy `node -v` trước, cần Node 20 trở lên. Không có Node, hoặc file không chạy, thì **DỪNG**, dán nguyên lỗi, không đoán tiếp.
4. **Không sửa file `.mjs`.** Nghi hệ số nào thì thử bằng tham số ở mục 4, và nói rõ đã đổi gì.
5. Gắn nhãn cho từng số: **[game]** số thật · **[model]** máy tính ra · **[suy luận]** bạn nghĩ.
6. Báo đúng số phương án và số lần bốc đã chạy. Không viết "hàng nghìn" nếu chưa chạy hàng nghìn.
7. Không đăng nhập game, không nộp bài. Đội tự nhập.
8. Vài tài liệu trong gói có đoạn ghi việc cho "Claude Code" (commit, mở nhánh, cập nhật file). Đó không phải việc của bạn, bỏ qua.

## 2. Trong gói có gì

| Đọc theo thứ tự | File | Để làm gì |
|---|---|---|
| 1 | `00_CAU_LENH.md` | File này |
| 2 | `dat_ke_hoach.csv`, `o_khach_ma_vong.csv`, `tuan_ma_vong.csv` | Số thô [game]. Tự phân tích theo mục 6 **trước khi** mở file 01, để không bị dẫn |
| 3 | `01_QUY_LUAT.md` | 13 quy luật kèm bằng chứng, chỗ web từng sai, kiểm ngược sáu vòng, điều đã rút lại, cửa đã đóng |
| 4 | `02_PHIEU_13_O.md`, `03_PHIEU_9_O.md` | Phiếu đang đề nghị, và phiếu đã chốt ở vòng 3 |
| 5 | `04_BAT_DAU.md` | Luật game, quyết định và kết quả R0–R2, giới hạn của từng ô |
| Khi cần | `05_R3_CAI_MOI.md` · `06_ASSUMPTIONS.md` (mục 67–69 là mới nhất) · `07_MODEL_GUIDE.md` · `08_R2_TU_A_DEN_Z.md` | Tra lựa chọn mới của Round 3, giả định, cách model nối các phòng, chi tiết Round 2 |
| Chạy | `cham-r3.mjs`, `quy-luat.mjs`, `mo-phong.mjs`, `bo_9_o.json`, `bo_4_ca.json`, `bo_13_o.json` | Bộ chấm, bộ in bằng chứng, mô phỏng từng ngày, ba phương án |

`bo_4_ca.json` là bộ 13 ô nhưng giữ 4 ca: lựa chọn an toàn hơn.

**Cột của ba file số thô** (tỷ lệ viết dạng 0–1):
- `dat_ke_hoach.csv`, 42 dòng: mỗi dòng một mã ở một vòng. `san_hang_nguyen_lieu` = tích Component availability của các nguyên liệu trong mã.
- `o_khach_ma_vong.csv`, 90 dòng: mỗi dòng một khách × một mã × một vòng. `hut_dong` = phần dòng đơn không giao đủ, `hut_thung` = phần thùng không giao đủ, `chot_don_gio` = order deadline, `bat_uu_tien` = 1 khi vòng đó bật Customer priority.
- `tuan_ma_vong.csv`, 624 dòng: nhu cầu và tồn cuối tuần của từng mã, 26 tuần × 4 vòng có số từng ngày.

## 3. Đang ở đâu

- Round 2 [game]: ROI 29,38%, hạng 7. Đội đầu 31,33%. Operating profit €1.089.255, Investment €3.707.169.
- 91,4% của Investment là nhà xưởng và máy, gần như không đổi được. **1 điểm ROI ≈ €37.000 lợi nhuận.**
- Trọng số khi xếp hạng: Round 2 là 1,0 · **Round 3 là 1,5** · Round 4 là 2,0.
- Lúc nộp bài, web từng đoán lệch: Round 1 đoán 18,44%, thật 22,53%; Round 2 đoán 32,25%, thật 29,38%. Vì vậy hãy tin **thứ tự** các bộ hơn con số tuyệt đối, và tìm thứ gì làm **đổi thứ tự**.

| ROI kỳ vọng [model] | Đang nhập | 9 ô (đã chốt) | 13 ô, giữ 4 ca | **13 ô (đề nghị)** |
|---|---:|---:|---:|---:|
| Trung bình 10 tình huống | 29,62% | 32,22% | 33,64% | **35,00%** |
| Tình huống xấu nhất | 28,54% | 30,28% | 32,60% | **33,75%** |

**Khác gì so với bộ 9 ô đã chốt:**

| Ô | Đang nhập | 9 ô | **13 ô** | Vì sao đổi |
|---|---|---|---|---|
| Number of shifts | 4 | 4 | **3** | [game] Round 2 máy đứng không 39,7 giờ/tuần (28%). Đạt kế hoạch chỉ mất vì làm thêm giờ và thiếu nguyên liệu, không phải vì chạy sát |
| SAVE Order deadline | 20.00 | 17.00 | **12.00** | [game] Khách chốt 20.00 bị giao kém nhất ở 5/5 vòng |
| SAVE Service level | 96% | 95% | **96%** | Chốt 12.00 thì giao khoảng 97,7% [model], không cần hạ hứa |
| SAVE Promotion horizon | Long | Middle | **Long** | Middle mất 0,3 điểm, xấu thì mất 0,8 |
| Convi Service level | 97% | 97% | **98%** | [game] Hai vòng qua giao 99,1% và 98,4% |
| Convi Promotion horizon | Middle | Middle | **Long** | Biết trước khuyến mãi 7 tuần thay vì 4 |
| Shortage rule | Proportional | Proportional | **Customer priority**, SAVE > Convi > Super | [game] Khách đứng đầu hụt ít dòng hơn |
| Mango 1L (đệm / chu kỳ) | 1,8 / 14 | 2,1 / 14 | **3,0 / 10** | Mức giao đếm theo dòng đơn: mã nhỏ nặng bằng mã lớn, mà đệm rẻ |
| C-power PET (đệm / chu kỳ) | 2,0 / 15 | 2,5 / 15 | **3,0 / 10** | Như trên |

Giống nhau ở cả hai bộ: Squeeze reliability 83%, Orange 1L đệm 2,5, Orange PET đệm 1,7, kho Conventional. Mọi ô khác giữ như đang nhập.

**Điều Claude đã nói sai ở các vòng trước, nay rút lại:**
1. "3 ca chỉ lời trên giấy." Sai. Hệ số cũ (mất 1 điểm đạt kế hoạch thì mất 0,3 điểm mức giao) không lặp lại được ở vòng nào.
2. "Luật ưu tiên khách không có tác dụng." Sai. Giờ chốt đơn muộn đã che mất nó.
3. "SAVE đổi Long sang Middle chỉ mất 0,1–0,25 điểm." Tính lại là 0,3, xấu thì 0,8.
4. Mọi số ROI từ `tfc-r3.mjs` của ba vòng trước: bỏ, dùng `cham-r3.mjs`.

## 4. Lệnh

```bash
node cham-r3.mjs goc
node cham-r3.mjs cham bo_9_o.json bo_4_ca.json bo_13_o.json
node cham-r3.mjs chitiet bo_9_o.json bo_4_ca.json bo_13_o.json
node cham-r3.mjs quanh bo_13_o.json
node cham-r3.mjs xacsuat bo_9_o.json bo_4_ca.json bo_13_o.json lan=400 hat=1
node cham-r3.mjs do tu=bo_13_o.json chac=0.3 giay=40 khoa=ops.shifts
node quy-luat.mjs
node mo-phong.mjs "Mango 1L" ss=3 ngay=10 uuTien=SAVE,Convi,Super horizon.Convi=Long
```

- `goc`: bộ đang nhập, hệ số thử được, và mọi ô được đổi kèm mức cho phép.
- `cham`: bảng 10 tình huống cho một hoặc nhiều phương án.
- `chitiet`: giờ dây chuyền và từng dòng tiền thay đổi, để biết ROI tới từ đâu.
- `quanh`: bỏ từng ô khỏi phương án, rồi thử mức kế bên của **mọi** ô, gồm cả điều khoản hợp đồng (khách: trade unit, payment term · nhà cung cấp: quality, trade unit, delivery window, payment term, transport).
- `xacsuat`: bốc ngẫu nhiên mọi giả định cùng lúc. `hat` = hạt giống, đổi hạt là ra loạt khác.
- `do`: tự dò tiếp từ một phương án. `chac` = trọng số cho tình huống xấu nhất, `khoa` = các ô giữ nguyên, cách nhau dấu phẩy.
- `mo-phong`: chạy từng ngày cho một mã, in tỷ lệ hụt so với Round 2. Chỉ đọc tỷ lệ, đừng đọc số tuyệt đối.

**Phương án** là một file JSON chỉ ghi ô ĐỔI so với bộ đang nhập, tên ô như `goc` in ra.

**Tham số để thử giả định của bạn** (thêm vào cuối `goc`, `cham`, `chitiet`, `quanh`, `do`):

| Tham số | Nghĩa | Đang dùng |
|---|---|---|
| `hs=lateLines14:a,lateLines17:b,lateLines20:c` | Chốt đơn 14.00 / 17.00 / 20.00 làm trễ thêm bao nhiêu phần dòng đơn | 0,003 / 0,0065 / 0,0195 |
| `hs=lateLinesOutsourced:x` | Thuê kho rồi thì còn bao nhiêu phần trễ | 1 |
| `hs=shortagePriorityEffectR2:x` | Luật ưu tiên đúng mấy phần của mô phỏng | 1 |
| `hs=slSimEffect:x` | Đệm, chu kỳ, horizon đúng mấy phần của mô phỏng | 1 |
| `hs=slAdherenceLog:x` | Mất 1 điểm đạt kế hoạch thì phần hụt tăng bao nhiêu | 0,08 |
| `hs=slPerAdherence:x` | Mất 1 điểm đạt kế hoạch thì trừ thẳng bao nhiêu điểm mức giao | 0 |
| `hs=slExtraShort:x` | Cả ba khách hụt thêm bao nhiêu (0,005 = 0,5 điểm) | 0 |
| `gio=1.1` | Máy phải chạy thêm 10% số giờ | 1 |
| `cv=0.32` | Tải từng tuần dao động 32% | 0,27 |
| `ngay=182` | Phí Conventional tính 182 ngày | 130 |

Nhiều hệ số thì viết một `hs=` cách nhau dấu phẩy. Mỗi lệnh chạy từ dưới một giây tới khoảng 40 giây.

**Mười tình huống** và trọng số là [suy luận] của Claude, không phải số game. Bạn được quyền không đồng ý với trọng số, miễn nói vì sao.

## 5. Bước 1: kiểm máy

Chạy lệnh `cham` ở trên. Phải ra đúng bảng này, lệch thì dừng và báo:

```text
ROI kỳ vọng (%) [model]                    đang nhập        bo_9_o       bo_4_ca       bo_13_o
cơ sở (như web) (14%)                          29.77         32.33         33.94         35.43
làm thêm giờ hại gấp đôi (8%)                  29.76         32.34         33.95         34.65
thuê kho thì hết trễ (18%)                     29.77         32.78         34.01         35.51
trễ mạnh như thí nghiệm vòng thử (10%)         29.75         32.23         34.04         35.56
trễ yếu (10%)                                  29.84         32.10         33.66         35.11
luật ưu tiên vô tác dụng (10%)                 29.77         32.33         33.57         34.99
đệm, chu kỳ chỉ được nửa tác dụng (12%)         29.50         32.43         33.26         34.55
vòng xui: hụt thêm 0,5 điểm (8%)               28.86         31.74         33.29         34.76
nửa tác dụng và hụt thêm 0,5 (5%)              28.54         31.88         32.60         33.75
deadline không có tác dụng (5%)                30.06         30.28         32.82         33.82
TRUNG BÌNH có trọng số                         29.62         32.22         33.64         35.00
XẤU NHẤT                                       28.54         30.28         32.60         33.75
giao Super (cơ sở)                             97.10         96.34         97.29         96.70
giao Convi (cơ sở)                             98.65         98.42         99.12         98.87
giao SAVE (cơ sở)                              95.36         96.01         98.19         97.67
CI Super / Convi / SAVE               1.0491 1.0432 0.9933   1.0491 1.0432 0.9808   1.0491 1.0582 0.9843   1.0491 1.0582 0.9843
```

`xacsuat … lan=400 hat=1` phải ra:

```text
400 lần bốc ngẫu nhiên mọi giả định cùng lúc, hạt giống 1 [model; độ rộng: suy luận]
ROI %                      TB         5%        25%       giữa        75%        95%  thấp nhất trên 31,33    trên 34
đang nhập               29.62      27.47      28.87      29.70      30.49      31.44      25.23         6%         0%
bo_9_o                  32.35      30.93      31.82      32.31      32.89      34.01      26.46        87%         5%
bo_4_ca                 33.60      31.94      32.90      33.60      34.32      35.28      30.20        98%        37%
bo_13_o                 34.92      32.09      34.23      35.08      35.89      37.00      24.40        98%        81%
bo_9_o hơn đang nhập: 100% số lần · TB +2.73 · 5% xấu +1.41 · xấu nhất -0.23
bo_4_ca hơn đang nhập: 100% số lần · TB +3.99 · 5% xấu +2.96 · xấu nhất +2.06
bo_4_ca hơn bo_9_o: 99% số lần · TB +1.25 · 5% xấu +0.40 · xấu nhất -0.36
bo_13_o hơn đang nhập: 100% số lần · TB +5.31 · 5% xấu +3.74 · xấu nhất -3.48
bo_13_o hơn bo_9_o: 98% số lần · TB +2.57 · 5% xấu +0.84 · xấu nhất -6.09
bo_13_o hơn bo_4_ca: 95% số lần · TB +1.32 · 5% xấu +0.07 · xấu nhất -7.41
```

## 6. Bước 2: tự phân tích số thô, trước khi đọc 01_QUY_LUAT

Trả lời bốn câu này bằng số của chính bạn, ghi cách tính và độ sai:

1. `dat_ke_hoach.csv`: đạt kế hoạch phụ thuộc vào cái gì? Tìm công thức đơn giản nhất khớp cả 42 dòng. Khi không phải làm thêm giờ thì đạt kế hoạch là bao nhiêu? Từ đó đoán cho 3 ca với 4,9 giờ làm thêm và thuê ngoài mỗi tuần (120 giờ ca).
2. `o_khach_ma_vong.csv`: giờ chốt đơn 20.00 làm hụt thêm bao nhiêu điểm so với 12.00 và 17.00, khi so trong cùng một mã, cùng một vòng? Còn đứng vững không khi bạn tính thêm phần mua của khách? Thử riêng ba mã PET ở vòng chính thức, nơi SAVE chỉ mua 20%.
3. Cũng file đó: khi `bat_uu_tien` = 1, tỷ lệ `hut_dong ÷ hut_thung` của khách đứng đầu có thấp hơn không? Vòng thử có thứ tự ưu tiên Food & Groceries, LAND Market, Dominick's.
4. `tuan_ma_vong.csv`: sau một tuần nhu cầu cao hơn trung bình, mấy tuần sau tồn mới được bù lại?

**Viết đáp án ra trước.** Rồi mới mở `01_QUY_LUAT.md` và chạy `node quy-luat.mjs`. Chỗ nào bạn khác Claude thì đó là thứ đáng nói nhất.

## 7. Bước 3: đánh vào từng điểm yếu

Đây là những chỗ Claude tự thấy yếu nhất, kèm mức mà bộ 13 ô hết hơn. Với mỗi dòng, trả lời: **theo số thật, khả năng chạm mức đó là bao nhiêu?**

| # | Điểm yếu | Hết lời khi (đã đo, bạn chạy lại) | Số thật đang có |
|---|---|---|---|
| 1 | **3 ca: làm thêm giờ hại hơn mình nghĩ** | `hs=slAdherenceLog:0.165` → 33,65 so với 33,64 của 4 ca. Hoặc `hs=slPerAdherence:0.27` | Hồi quy cho 0,06–0,10 |
| 2 | **3 ca: máy phải chạy nhiều giờ hơn** | `gio=1.11` → 32,61 so 32,56. Riêng tình huống xấu nhất thì thua từ `gio=1.08` | Round 2 nhu cầu cao hơn forecast 1,5–2,1% |
| 3 | **3 ca: tải từng tuần dao động mạnh** | `cv=0.45` vẫn còn hơn 0,4 trung bình, nhưng lúc xấu kém 0,75 | Round 1, 2 suy ra 0,21–0,23 |
| 4 | **3 ca: ba thứ trên cùng xấu vừa phải** | `gio=1.05 cv=0.32 hs=slAdherenceLog:0.12` → 13 ô **31,45** (xấu 23,48), 4 ca **32,73** (xấu 31,65) | Đây là đòn mạnh nhất Claude tự tìm được. Hãy ước lượng khả năng xảy ra |
| 5 | **Chưa vòng chính thức nào chạy 3 ca với TopSpeed 1** | | [game] Production interval tool báo Utilization 80% ở 3 ca, 67% ở 4 ca. Thử R1 tải 96,6%, đạt kế hoạch 89,6%, vẫn giao 95,9 / 96,7 / 97,4% |
| 6 | **SAVE chốt 12.00 mất €22.131 tiền hợp đồng** | Khi chốt 20.00 thật ra chỉ làm mất dưới 0,6 điểm mức giao | Đo được 1,75 ± 0,32 và 2,19 ± 0,37 |
| 7 | **SAVE hứa 96% hay 97%** | 97% hơn 0,17 trung bình, nhưng kém 0,82 lúc xấu | Sai số đoán mức giao cỡ 0,7 điểm |
| 8 | **Super đứng cuối thứ tự ưu tiên:** đoán giao 96,70%, hứa 96% | Bỏ hẳn luật ưu tiên: `hs=shortagePriorityEffectR2:0` → vẫn 34,54, xấu 32,29 | Phạt gấp đôi nếu Super xuống dưới 96% |
| 9 | **Orange 1L đệm 2,5** là mã lớn nhất, cắt sâu nhất | Trả về 3,1 thì mất 1,08 điểm. Mô phỏng: hụt gấp 1,7–2,0 lần Round 2, tức từ 3,1% lên quanh 5–6% | R1 để 2,8 tuần / 4 ngày hụt 2,1%; R2 để 3,1 / 3 hụt 3,1% |
| 10 | **Đệm mã nhỏ 3 tuần:** hàng hủy tăng | Web: Mango 1L hủy 9,2 → 10,9%. Mô phỏng: gấp 1,48 lần. Nếu mô phỏng đúng thì mất thêm khoảng €2.600, tức 0,07 điểm | R1, R2 hủy 8,3% và 8,8% |
| 11 | **Conventional có phí lạ, hoặc tính nhiều ngày hơn** | `ngay=147` là hết lời | [game] 11/12 dòng tràn kho cho 129–132 ngày. Chưa đội nào của mình dùng Conventional |
| 12 | **Forecast để 0%** | Nếu Weekly demand Round 3 chưa gồm hết khuyến mãi thì thiếu đệm ngầm | R2 nhập +5%, nhu cầu thật +6,6 đến +7,2%, hụt ở cả 6 mã |

Hai thứ bộ chấm **chỉ thấy một nửa**, đừng đề nghị đổi chỉ vì số đẹp:
- **Kiểm hàng (RM inspection).** Tắt kiểm Transparant hiện +0,12 điểm vì model chỉ thấy phí. [game] TopSpeed 1 cần bao bì đúng chuẩn tuyệt đối, sai là "break down irrevocably".
- **Frozen period.** Thêm `frozen=1` chỉ thấy chiều lợi của frozen ngắn, chưa có số cho chiều hại.

Khuyến mãi (`promotionalPressure`) và forecast (`sales.forecastGame…`) chấm được bằng `cham`, nhưng máy không tự đổi khi `quanh` và `do`: model chưa tính nhu cầu giật mạnh hơn khi khuyến mãi, và hạ forecast là cắt đệm trá hình.

## 8. Bước 4: tìm đòn bẩy còn sót

1. Chạy `do tu=bo_13_o.json` vài lần với `chac` 0.1, 0.3, 0.6. Claude chạy ra cao nhất 35,69 (xấu 34,37) ở `chac=0.3` và 35,92 (xấu 33,66) ở `chac=0.1`. Phần hơn ở `chac=0.3` là **gộp 11 thay đổi nhỏ**: Orange 1L 2,3 · lô cam 0,1 · đệm cam 4,3 · VMI cam · cam Middle · xoài Middle · Vitamin C High · Mango PET 8 ngày · SAVE 14.00 · C-power PET 2,9 · Mango 1L 3,1. Từng cái đều dưới 0,25 điểm. Claude **không lấy**, vì Orange 1L 2,3 nằm đúng mép giới hạn, lô cam chưa chắc điều khiển được cỡ đơn thật (R2 đặt 0,5 tuần, khoảng 25.000 L, mà đơn thật trung bình 56.955 L [game]), và tỷ lệ loại của cam Middle chỉ có một lần đo. Cái nào bạn thấy **có luật game hoặc số thật** chống lưng thì đề nghị nhận.
2. Đọc mục 8 của `01_QUY_LUAT.md` trước khi đề nghị: các cửa ở đó đã thử và đóng. Muốn mở lại thì phải chỉ ra số nào sai.
3. Đòn bẩy mới chỉ đáng nói khi có đủ ba thứ: **chữ luật [game]**, **số tiền**, và **từ 0,3 điểm trở lên**. Gợi ý chỗ có thể còn sót: tiền chưa ai đụng trong `chitiet`, cách hai phòng khóa nhau, quy luật bạn thấy ở mục 6 mà Claude không ghi.
4. Đội đầu bảng Round 2 có 31,33%. Từ bảng "chỗ còn tiền" ở mục 2 của `01_QUY_LUAT.md`, họ hơn mình ở đâu, và bộ 13 ô đã lấy lại phần đó chưa?

## 9. Bước 5: thử phá model

CEO sợ nhất chuyện "điền một tí là ROI tụt 1–2%". Tìm giúp:
- **Bậc nhảy vô lý:** đổi một ô đúng một bậc mà ROI nhảy quá 0,5 điểm, không giải thích được bằng luật game.
- **Đi ngược:** đổi một ô theo hướng tốt lên mà mức giao lại xấu đi, hoặc tiền chạy sai chiều trong `chitiet`.
- **Không cộng được:** hai ô độc lập, làm A rồi B ra khác B rồi A.

Mỗi lỗi ghi: hai file JSON, lệnh, số in ra, và luật game nó vi phạm. Không tìm được thì ghi đã thử bao nhiêu cặp.

## 10. Trả kết quả đúng mẫu này

1. **Kết luận 5 dòng:** bộ nào nên nộp (9 ô / 13 ô giữ 4 ca / 13 ô / bộ của bạn), ROI trung bình và xấu nhất, bạn chắc bao nhiêu phần trăm, đã chạy bao nhiêu phương án và bao nhiêu lần bốc.
2. **Đáp án bốn câu ở mục 6**, cạnh số của Claude. Khớp hay lệch, lệch vì sao.
3. **Bảng 12 điểm yếu:** `# | Khả năng xảy ra (%) | Bằng chứng | Kết luận: giữ / sửa / bỏ ô đó`.
4. **3 ca hay 4 ca**, một đoạn riêng. Đây là ô đáng tiền nhất và rủi ro nhất. Nói rõ điều gì khiến bạn đổi ý.
5. **Đòn bẩy còn sót**, nếu có: ô, giá trị, chữ luật [game], số tiền, lệnh, điểm trung bình và xấu nhất.
6. **Lỗi model tìm được**, nếu có.
7. **Một khối JSON** là bộ bạn đề nghị nộp, và bảng chỉ ghi những ô **khác** Claude: `Ô | Claude | Bạn | Hơn bao nhiêu (trung bình / xấu nhất) | Chứng minh`.
8. **Tối đa ba câu hỏi cho đội**, câu nào trả lời xong cũng phải đổi được một ô.

## 11. Luật tranh luận

- Trọng tài theo thứ tự: số **[game]** > kiểm ngược các vòng đã chơi > điểm 10 tình huống > suy luận. Giọng chắc nịch không phải bằng chứng.
- **Hơn nhau dưới 0,2 điểm là hòa** (sai số của model cỡ 0,4–0,9 điểm). Khi hòa thì chọn cách ít thứ mới hơn.
- Ô đã thống nhất thì ghi "chốt", không bàn lại. Đổi ý thì ghi: đổi ô nào, vì số nào.
- Không khen xã giao, không đồng ý cho xong.
- Tối đa hai lượt qua lại. Ô nào còn cãi thì viết một dòng cho CEO quyết: chọn A được gì, chọn B được gì, sai thì mất bao nhiêu.

Bắt đầu từ bước 1 ngay bây giờ.
