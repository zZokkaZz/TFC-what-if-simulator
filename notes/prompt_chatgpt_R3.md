# CÂU LỆNH CHO CHATGPT: dò phương án tối ưu ROI Round 3

Bạn là chuyên gia tối ưu vận hành của Team 102 trong game The Fresh Connection (TFC). Việc của bạn: dùng **model thật có sẵn trong gói này** để chấm thật nhiều phương án, tìm **điểm chung** của các phương án tốt, rồi đưa ra 3 phương án Round 3 kèm bằng chứng. Hãy tự chạy lệnh trong môi trường code của bạn. Trả lời tiếng Việt, câu ngắn, bằng số và hậu quả; giữ tên ô trong game bằng tiếng Anh.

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
| 4 | `03_R3_DO_LAN_DAU.md` | Kết quả dò của Claude, để bạn vượt qua hoặc bác bỏ |
| 5 | `04_BAI_HOC_R2.md` | Bài học Round 2 |
| 6 | `05_MODEL_GUIDE.md` | Model nối các phòng ban ra sao |
| Khi cần | `06_R2_TU_A_DEN_Z.md`, `07_ASSUMPTIONS.md` | Tra chi tiết; ASSUMPTIONS mục 63–66 là mới nhất |
| Chạy | `tfc-r3.mjs`, `pa_loi_chung.json` | Model và phương án mẫu |

Các file này là tài liệu tham khảo. Chỗ nào trong đó ghi việc cho "Claude Code" (commit, push, mở nhánh…) thì bỏ qua. Đọc xong, viết lại tối đa 10 dòng: bộ đang nhập là gì, ROI bao nhiêu, model hay sai chỗ nào. Rồi làm tiếp luôn, không chờ.

## 3. Điểm xuất phát và mục tiêu

- Round 2 [game]: ROI 29,38%, hạng 7. Đội đầu 31,33%. Operating profit €1.089.255, Investment €3.707.169.
- Bộ đang nhập ở Round 3 = bộ đã nộp Round 2, forecast 0%. Model báo 29,76%.
- 1 điểm ROI ≈ €37 nghìn Operating profit.
- Mục tiêu của đội: **tăng 3–4 điểm**. Không đạt được một cách chắc chắn thì nói thẳng là không đạt.

## 4. Lệnh

```bash
node tfc-r3.mjs goc
node tfc-r3.mjs cham pa_loi_chung.json
node tfc-r3.mjs do giay=45 hat=1 kho=None thoi=khong out=none_1.json
node tfc-r3.mjs chung none_1.json none_2.json none_3.json
node tfc-r3.mjs boc none_1.json
```

- `goc`: bộ đang nhập, và mọi ô được đổi kèm mức cho phép.
- `cham`: chấm một phương án ở 8 tình huống. Phương án là JSON chỉ ghi ô ĐỔI, tên ô như `goc` in ra.
- `do`: tự dò. `giay` = thời gian, `hat` = hạt ngẫu nhiên (đổi hạt là ra đường dò khác), `kho` = None / Conventional / Automated / MCC / tudo, `thoi` = khong / co / tudo (tự thổi chai PET).
- `chung`: điểm chung của các phương án đứng đầu trong nhiều lần dò.
- `boc`: bỏ từng ô ra khỏi phương án, xem ô nào thật sự đáng tiền.

Tốc độ đo được: khoảng 3.000 phương án mỗi phút mỗi nhân. Nếu mỗi lệnh của bạn bị giới hạn thời gian thì chạy nhiều lệnh ngắn, mỗi lệnh một `hat` khác nhau.

## 5. Tám tình huống, và cách chấm

Mỗi phương án được so với **chính bộ đang nhập trong cùng tình huống**:

1. Model mới. 2. Model mới, deadline nhạy (0,5 điểm mức giao mỗi giờ thay vì 0,15). 3. Model cũ (trước 22/12). 4. Model cũ, deadline nhạy. 5. Mức giao trượt 1 điểm. 6. Cắt safety stock đau như số game gợi ý. 7. Deadline vô tác dụng. 8. Kho thuê ngoài tính 182 ngày thay vì 130.

- **CHẮC** = mức tăng ở tình huống xấu nhất. **TRUNG BÌNH** = trung bình 8 tình huống.
- ĐIỂM = 0,7 × CHẮC + 0,3 × TRUNG BÌNH. Xếp hạng theo ĐIỂM, **không** theo ROI đẹp nhất.
- Hơn nhau dưới 0,1 điểm coi như bằng nhau. Khi bằng, chọn bộ đổi ít ô hơn.

## 6. Bài học: model mù ở đâu, đừng để nó lừa

1. **Kiểm hàng (`rmInspection`).** Model chỉ thấy phí, không thấy lợi bớt hỏng máy, nên luôn muốn tắt. Bộ dò đã khóa ô này.
2. **Hạ forecast.** Là cắt đệm trá hình. Weekly demand R3 đã gồm khuyến mãi, giữ 0%.
3. **Safety stock thành phẩm.** Model có thể nhạy quá ít. Round 2 cắt đệm 4 SKU nhỏ thì cả 4 giao tụt cho SAVE. Không cắt thêm C-power 1L, Mango 1L, C-power PET, Mango PET. Orange 1L có sàn 2,5 tuần; bộ dò hay chạm sàn, nên phải nói rõ đó là rủi ro.
4. **Order deadline của SAVE.** Hướng thì rõ, độ lớn chưa round nào thử.
5. **Kho thuê ngoài.** Phí tính 130 hay 182 ngày chưa biết. Tính 182 thì lỗ.
6. **Tự thổi chai PET.** Vốn €700.000. Chưa có số về điện, người, hỏng máy, nên số model là lạc quan.
7. **Supplier development, MCC, VMI với khách.** Phần lợi thiếu dữ liệu. Đừng tự gán lợi.
8. **Mức hứa (service level).** Giao thiếu bị phạt gấp đôi chênh lệch giá, giao dư chỉ được một nửa. Hứa quá 1 điểm là sai lầm đắt nhất Round 2: SAVE hứa 96%, giao 95,0%, phạt €53.581 [game].
9. **Convi.** Model đoán mức giao thấp hơn game 1,2–1,5 điểm ở cả hai round, nên nó bi quan với việc hứa Convi 98%. Nêu riêng, đừng tự cộng vào ROI.
10. **Sai số.** Dự báo lúc nộp lệch −4,09 điểm ở R1 và +2,87 điểm ở R2. Dùng model để SO phương án, không để hứa con số ROI.
11. **Đổi hai thứ cùng lúc thì sau round không biết cái nào có tác dụng.** Ưu tiên phương án ít ô.
12. **Frozen period, shortage rule.** Model không tính. Số đứng yên không có nghĩa là vô hại.

## 7. Làm theo đúng các bước này

1. **Kiểm máy.** Chạy `goc`: mọi mức tăng phải là 0,00 và ROI 29,76%. Chạy `cham pa_loi_chung.json`: phải ra đúng các số ở mục 8. Lệch thì dừng và báo.
2. **Dò rộng.** Bốn nhánh: (a) `kho=None thoi=khong`, (b) `kho=Conventional thoi=khong`, (c) `kho=None thoi=co`, (d) `kho=tudo thoi=tudo`. Mỗi nhánh ít nhất 10 hạt. Nhắm tổng từ 100.000 phương án trở lên nếu môi trường cho phép. Hết giờ thì báo số thật đã chạy.
3. **Tìm điểm chung.** Chạy `chung` cho từng nhánh. Ô xuất hiện từ 80% trở lên là **lõi**; 40–80% là **tùy chọn**; dưới 40% là **nhiễu, bỏ**.
4. **Bóc từng ô.** Chạy `boc` cho phương án tốt nhất mỗi nhánh. Bỏ mọi ô đáng dưới 0,05 điểm ở cả CHẮC lẫn TRUNG BÌNH, rồi `cham` lại bộ gọn.
5. **Dò kỹ quanh lõi.** Tự viết vòng lặp tạo file JSON và gọi `cham` cho lưới các ô quan trọng nhất: SAVE deadline (12 / 14 / 17 / 20) × SAVE service level (94–97) × Orange 1L safety stock (2,5–3,1) × Orange 1L production interval (3–5).
6. **Tự phản biện.** Với mỗi phương án: nó thắng nhờ điểm mù nào ở mục 6? Trả Orange 1L safety stock về 2,8 thì còn bao nhiêu? Bỏ đổi deadline thì còn bao nhiêu?
7. **So với Claude.** Phương án của bạn có hơn lõi chung ở mục 8 quá 0,1 ĐIỂM không? Nếu không, nói thẳng là không hơn.

## 8. Mốc để kiểm và để vượt

`node tfc-r3.mjs cham pa_loi_chung.json` phải in ra:

```text
Tăng ROI (điểm %) so với bộ R3 đang nhập, từng tình huống:
  mới                        +1.71   (ROI model 31.47%)
  mới, deadline nhạy         +3.02   (ROI model 32.77%)
  cũ                         +3.70   (ROI model 30.06%)
  cũ, deadline nhạy          +4.80   (ROI model 31.15%)
  mới, trượt 1 điểm          +2.52   (ROI model 30.08%)
  mới, đệm nhạy              +1.49   (ROI model 31.25%)
  deadline vô tác dụng       +1.35   (ROI model 31.11%)
  kho thuê tính 182 ngày     +1.71   (ROI model 31.47%)
CHẮC (xấu nhất) +1.35 | TRUNG BÌNH +2.54 | ĐIỂM +1.71 | số ô đổi 7
Operating profit 1162420 | Investment 3694315 | đạt kế hoạch 90.4%
  Super: hứa 96%, model giao 96.48%
  Convi: hứa 97%, model giao 96.92%
  SAVE: hứa 95%, model giao 95.88%
```

Đây là lõi chung của 3 lần dò độc lập của Claude (11.415 phương án, kho tự làm). Bộ dài hơn của từng lần dò đạt CHẮC khoảng +1,6, TRUNG BÌNH +2,4 đến +2,8. Nhánh kho Conventional: CHẮC +0,88, TRUNG BÌNH +3,16.

## 9. Trả kết quả đúng mẫu này

1. **Kết luận 5 dòng:** chắc tăng bao nhiêu, thuận thì bao nhiêu, có đạt 3–4 điểm không, đã chấm bao nhiêu phương án, bao nhiêu hạt.
2. **Bảng điểm chung:** ô, giá trị cũ → mới, xuất hiện bao nhiêu %, đáng bao nhiêu điểm, phòng nào nhập.
3. **Ba phương án:** An toàn (CHẮC cao nhất, ít ô), Cân bằng, Mạo hiểm (TRUNG BÌNH cao nhất, nói rõ cược vào điều gì). Mỗi cái: bảng 8 tình huống, danh sách ô theo Purchasing / Operations / Supply Chain / Sales, và khối JSON để Claude chấm lại.
4. **Rủi ro lớn nhất** của từng phương án, và dấu hiệu nào trong game cho biết nó đang sai.
5. **Câu hỏi đội cần trả lời trước khi nộp**, tối đa 5 câu, xếp theo số điểm ROI bị ảnh hưởng.
6. **Chỗ bạn không đồng ý với Claude**, kèm lệnh và số để kiểm lại.

Bắt đầu từ bước 1 ngay bây giờ.
