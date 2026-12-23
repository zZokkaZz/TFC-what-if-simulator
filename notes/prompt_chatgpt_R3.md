# CÂU LỆNH CHO CHATGPT: đối đầu với Claude, chọn phương án Round 3

Bạn là chuyên gia tối ưu vận hành của Team 102 trong game The Fresh Connection (TFC). Việc của bạn: dùng **model thật có sẵn trong gói này** để chấm thật nhiều phương án, tìm **điểm chung** của các phương án tốt, đưa ra 3 phương án Round 3 của riêng bạn, và **phản biện 3 phương án của Claude**. Hai bên sẽ qua lại tối đa 3 vòng cho tới khi thống nhất. Hãy tự chạy lệnh trong môi trường code của bạn. Trả lời tiếng Việt, câu ngắn, bằng số và hậu quả; giữ tên ô trong game bằng tiếng Anh.

## 1. Luật bắt buộc

1. **Không bịa số.** Mọi con số ROI phải do `tfc-r3.mjs` in ra trong phiên này. Thiếu số thì ghi "thiếu dữ liệu".
2. **Không tự viết lại model** bằng Python hay công thức riêng. Chạy `node -v` trước. Không có Node, hoặc file không chạy, thì DỪNG, dán nguyên lỗi, không đoán tiếp.
3. Báo đúng số phương án đã chấm (dòng "Đã chấm …"). Không viết "hàng triệu" nếu chưa chạy hàng triệu.
4. Không sửa `tfc-r3.mjs`, không sửa hệ số để ra số đẹp.
5. Ghi nhãn: **[game]** số thật từ game, **[model]** số model tính, **[suy luận]** bạn nghĩ.
6. Không đăng nhập game, không nộp bài. Đội tự nhập.

## 2. Trong gói có gì, đọc theo thứ tự nào

| Thứ tự | File | Đọc để làm gì |
|---|---|---|
| 1 | `00_CAU_LENH.md` | File này |
| 2 | `01_BAT_DAU.md` | Luật game, quyết định và kết quả R0–R2, vì sao ra số đó, model sai ở đâu. Đọc kỹ mục 3, 6, 8, 13 |
| 3 | `02_R3_CAI_MOI.md` | Lựa chọn mới Round 3: phí, luật, chỗ thiếu dữ liệu |
| 4 | `03_R3_DOI_DAU.md` | Claude soi model bằng số thật và 3 phương án của Claude, để bạn vượt qua hoặc bác bỏ. **Chỉ đọc sau khi đã dò xong bước 4 ở mục 7**, để không bị dẫn |
| 5 | `04_BAI_HOC_R2.md` | Bài học Round 2 |
| 6 | `05_MODEL_GUIDE.md` | Model nối các phòng ban ra sao |
| Khi cần | `06_R2_TU_A_DEN_Z.md`, `07_ASSUMPTIONS.md` | Tra chi tiết; ASSUMPTIONS mục 63–66 là mới nhất |
| Chạy | `tfc-r3.mjs`, `claude_1.json`, `claude_2.json`, `claude_3.json` | Model và 3 phương án của Claude |

Các file này là tài liệu tham khảo. Chỗ nào trong đó ghi việc cho "Claude Code" (commit, push, mở nhánh…) thì bỏ qua. Đọc xong, viết lại tối đa 10 dòng: bộ đang nhập là gì, ROI bao nhiêu, model hay sai chỗ nào. Rồi làm tiếp luôn, không chờ.

## 3. Điểm xuất phát và mục tiêu

- Round 2 [game]: ROI 29,38%, hạng 7. Đội đầu 31,33%. Operating profit €1.089.255, Investment €3.707.169.
- Bộ đang nhập ở Round 3 = bộ đã nộp Round 2, forecast 0%. Model báo 29,76%.
- 1 điểm ROI ≈ €37 nghìn Operating profit.
- Mục tiêu của đội: **tăng 3–4 điểm**. Không đạt được một cách chắc chắn thì nói thẳng là không đạt.

## 4. Lệnh

```bash
node tfc-r3.mjs goc
node tfc-r3.mjs cham claude_2.json
node tfc-r3.mjs do giay=45 hat=1 kho=None thoi=khong out=none_1.json
node tfc-r3.mjs chung none_1.json none_2.json none_3.json
node tfc-r3.mjs boc none_1.json
```

- `goc`: bộ đang nhập, và mọi ô được đổi kèm mức cho phép.
- `cham`: chấm một phương án ở 9 tình huống, và chơi lại Round 2, Round 1 thật với phương án đó. Phương án là JSON chỉ ghi ô ĐỔI, tên ô như `goc` in ra.
- `do`: tự dò. `giay` = thời gian, `hat` = hạt ngẫu nhiên (đổi hạt là ra đường dò khác), `kho` = None / Conventional / Automated / MCC / tudo, `thoi` = khong / co / tudo (tự thổi chai PET).
- `do` còn nhận `trong` = trọng số cho tình huống xấu nhất (0.95 thiên về chắc, 0.1 thiên về trung bình, mặc định 0.7) và `tu=a.json,b.json` để khởi động từ bộ có sẵn.
- `chung`: điểm chung của các phương án đứng đầu trong nhiều lần dò.
- `boc`: bỏ từng ô ra khỏi phương án, xem ô nào thật sự đáng tiền.

Tốc độ đo được: khoảng 6.000 phương án mỗi phút mỗi nhân. Nếu mỗi lệnh của bạn bị giới hạn thời gian thì chạy nhiều lệnh ngắn, mỗi lệnh một `hat` khác nhau.

## 5. Chín tình huống, và cách chấm

Mỗi phương án được so với **chính bộ đang nhập trong cùng tình huống**. "Số thật" nghĩa là: đệm thành phẩm, chỗ kho, máy trộn được chấm bằng tồn kho từng ngày và nhu cầu từng tuần thật của Round 1 và 2, thay cho công thức.

1. Số thật. 2. Số thật, deadline nhạy (0,5 điểm mức giao mỗi giờ thay vì 0,15). 3. Số thật, deadline vô tác dụng. 4. Số thật, model cũ (trước 22/12). 5. Số thật, mức giao trượt 1 điểm. 6. Đệm tệ: lấy vòng tệ hơn, tồn thấp hơn 0,3 tuần. 7. Xui kép: trượt 1 điểm, đệm tệ, deadline vô tác dụng. 8. Web: đúng model đang chạy trên web. 9. Model cũ, deadline nhạy.

- **CHẮC** = mức tăng ở tình huống xấu nhất. **TRUNG BÌNH** = trung bình 9 tình huống.
- ĐIỂM = 0,7 × CHẮC + 0,3 × TRUNG BÌNH. Xếp hạng theo ĐIỂM, **không** theo ROI đẹp nhất.
- Hơn nhau dưới 0,1 điểm coi như bằng nhau. Khi bằng, chọn bộ đổi ít ô hơn.

## 6. Bài học: model mù ở đâu, đừng để nó lừa

1. **Kiểm hàng (`rmInspection`).** Model chỉ thấy phí, không thấy lợi bớt hỏng máy, nên luôn muốn tắt. Bộ dò đã khóa ô này.
2. **Hạ forecast.** Là cắt đệm trá hình. Weekly demand R3 đã gồm khuyến mãi, giữ 0%.
3. **Safety stock thành phẩm.** Công thức của model nhạy quá ít với Orange 1L, quá nhiều với Orange PET. Bộ chấm đã thay bằng đường tồn thật, nhưng chỉ có 2 vòng: phương án nằm sát sàn (Orange 1L 2,3; Orange PET 1,3) là học vẹt, hãy lùi vào.
4. **Order deadline của SAVE.** Hướng thì rõ, độ lớn chưa round nào thử.
5. **Kho thuê ngoài.** Phí tính theo 130 ngày: suy ra từ bãi bồn, game tính 5 ngày mỗi tuần. Chưa đội nào của mình dùng Conventional, nên phí ẩn (nếu có) là chưa biết.
6. **Tự thổi chai PET.** Vốn €700.000. Chưa có số về điện, người, hỏng máy, nên số model là lạc quan.
7. **Supplier development, MCC, VMI với khách.** Phần lợi thiếu dữ liệu. Đừng tự gán lợi.
8. **Mức hứa (service level).** Giao thiếu bị phạt gấp đôi chênh lệch giá, giao dư chỉ được một nửa. Hứa quá 1 điểm là sai lầm đắt nhất Round 2: SAVE hứa 96%, giao 95,0%, phạt €53.581 [game].
9. **Convi.** Model đoán mức giao thấp hơn game 1,2–1,5 điểm ở cả hai round, nên nó bi quan với việc hứa Convi 98%. Nêu riêng, đừng tự cộng vào ROI.
10. **Sai số.** Dự báo lúc nộp lệch −4,09 điểm ở R1 và +2,87 điểm ở R2. Dùng model để SO phương án, không để hứa con số ROI.
11. **Đổi hai thứ cùng lúc thì sau round không biết cái nào có tác dụng.** Ưu tiên phương án ít ô.
12. **Số mẻ trộn và bậc nhảy.** Interval lẻ hay máy trộn khác có thể thắng nhờ làm tròn vừa khít. Lợi dưới 0,2 điểm từ hai chỗ này thì bỏ.
13. **Mức giao đếm theo dòng đơn.** Mã nhỏ nặng ngang mã to. Đệm mã nhỏ rẻ mà đáng tiền.
14. **Frozen period, shortage rule.** Model không tính. Số đứng yên không có nghĩa là vô hại.

## 7. Làm theo đúng các bước này

1. **Kiểm máy.** Chạy `goc`: mọi mức tăng phải là 0,00, dòng "web" ROI 29,76%. Chạy `cham claude_2.json`: phải ra đúng các số ở mục 8. Lệch thì dừng và báo.
2. **Dò rộng.** Bốn nhánh: (a) `kho=None thoi=khong`, (b) `kho=Conventional thoi=khong`, (c) `kho=None thoi=co`, (d) `kho=tudo thoi=tudo`. Mỗi nhánh ít nhất 10 hạt. Nhắm tổng từ 100.000 phương án trở lên nếu môi trường cho phép. Hết giờ thì báo số thật đã chạy.
3. **Tìm điểm chung.** Chạy `chung` cho từng nhánh. Ô xuất hiện từ 80% trở lên là **lõi**; 40–80% là **tùy chọn**; dưới 40% là **nhiễu, bỏ**.
4. **Bóc từng ô.** Chạy `boc` cho phương án tốt nhất mỗi nhánh. Bỏ mọi ô đáng dưới 0,05 điểm ở cả CHẮC lẫn TRUNG BÌNH, rồi `cham` lại bộ gọn.
5. **Dò kỹ quanh lõi.** Tự viết vòng lặp tạo file JSON và gọi `cham` cho lưới các ô quan trọng nhất: SAVE deadline (12 / 14 / 17 / 20) × SAVE service level (94–97) × Orange 1L safety stock (2,5–3,1) × Orange 1L production interval (3–5).
6. **Tự phản biện.** Với mỗi phương án: nó thắng nhờ điểm mù nào ở mục 6? Trả Orange 1L safety stock về 2,8 thì còn bao nhiêu? Bỏ đổi deadline thì còn bao nhiêu?
7. **Đấu với Claude.** Giờ mới đọc `03_R3_DOI_DAU.md`, `cham` và `boc` cả 3 file `claude_*.json`. Bộ của bạn có hơn quá 0,1 ĐIỂM không? Không hơn thì nói thẳng là không hơn.
8. **Bác bỏ Claude.** Tìm ít nhất 3 chỗ Claude có thể sai, mỗi chỗ kèm lệnh đã chạy hoặc số [game]. Không có bằng chứng thì ghi "nghi ngờ, chưa có số". Không khen xã giao, không đồng ý cho xong.

## 8. Mốc để kiểm và để vượt

`node tfc-r3.mjs cham claude_2.json` phải in ra:

```text
Tăng ROI (điểm %) so với bộ R3 đang nhập, từng tình huống:
  số thật                                    +2.72   (ROI model 32.68%)
  số thật, deadline nhạy                     +2.72   (ROI model 32.68%)
  số thật, deadline vô tác dụng              +2.72   (ROI model 32.68%)
  số thật, model cũ                          +3.35   (ROI model 31.12%)
  số thật, trượt 1 điểm                      +2.77   (ROI model 30.62%)
  đệm tệ (vòng tệ hơn, tồn −0,3 tuần)        +2.54   (ROI model 32.50%)
  xui kép (trượt, đệm tệ, deadline 0)        +2.35   (ROI model 30.20%)
  web                                        +2.48   (ROI model 32.24%)
  model cũ, deadline nhạy                    +2.52   (ROI model 30.29%)
  chơi lại Round 2, deadline thường          +2.44
  chơi lại Round 2, deadline vô tác dụng     +2.44
  chơi lại Round 1, deadline thường          +2.79
  chơi lại Round 1, deadline vô tác dụng     +2.79
CHẮC (xấu nhất) +2.35 | TRUNG BÌNH +2.69 | ĐIỂM +2.45 | số ô đổi 9
Operating profit 1189455 | Investment 3689893 | đạt kế hoạch 90.4%
  Super: hứa 96%, model giao 96.51%
  Convi: hứa 97%, model giao 96.83%
  SAVE: hứa 95%, model giao 95.01%
```

Ba phương án của Claude: 1. An toàn CHẮC +1,53, TRUNG BÌNH +1,93, ĐIỂM +1,65. 2. Cân bằng +2,35, +2,69, +2,45. 3. Tấn công +2,59, +3,44, +2,85.

## 9. Trả kết quả đúng mẫu này

1. **Kết luận 5 dòng:** chắc tăng bao nhiêu, thuận thì bao nhiêu, có đạt 3–4 điểm không, đã chấm bao nhiêu phương án, bao nhiêu hạt.
2. **Bảng điểm chung:** ô, giá trị cũ → mới, xuất hiện bao nhiêu %, đáng bao nhiêu điểm, phòng nào nhập.
3. **Ba phương án của bạn:** An toàn, Cân bằng, Tấn công (nói rõ cược vào điều gì). Mỗi cái: bảng 9 tình huống, dòng "chơi lại Round 2", danh sách ô theo Purchasing / Operations / Supply Chain / Sales, và khối JSON để Claude chấm lại.
4. **Bảng đối đầu,** mỗi ô bạn khác Claude một dòng: `Ô | Claude | Bạn | Ai hơn bao nhiêu điểm | Lệnh hoặc số chứng minh | Chắc bao nhiêu %`.
5. **Ba câu hỏi khó nhất cho Claude.** Claude phải trả lời bằng số.
6. **Rủi ro lớn nhất** của từng phương án, và dấu hiệu nào trong game cho biết nó đang sai.
7. **Câu hỏi đội cần trả lời trước khi nộp**, tối đa 5 câu, xếp theo số điểm ROI bị ảnh hưởng.

## 10. Luật tranh luận, từ vòng 2 trở đi

Người dùng sẽ dán câu trả lời của Claude vào đây, rồi dán câu trả lời của bạn lại cho Claude.

- Trọng tài theo thứ tự: số **[game]** > chơi lại Round 1 và 2 > điểm 9 tình huống > suy luận. Giọng chắc nịch không phải bằng chứng.
- Mỗi vòng chỉ bàn những ô còn khác nhau. Ô đã thống nhất thì ghi "chốt" và không bàn lại.
- Đổi ý thì ghi rõ: đổi ô nào, vì số nào. Không đổi ý chỉ vì bên kia nói vậy.
- Hơn nhau dưới 0,1 điểm: chọn cách ít ô hơn, ít thứ mới hơn.
- Dừng khi hết ô khác nhau, hoặc hết 3 vòng. Ô còn cãi thì đưa đội quyết, mỗi ô một dòng: chọn A được gì, chọn B được gì, sai thì mất bao nhiêu.
- Kết thúc bằng **một** khối JSON chung và danh sách ô theo từng phòng.

Bắt đầu từ bước 1 ngay bây giờ.
