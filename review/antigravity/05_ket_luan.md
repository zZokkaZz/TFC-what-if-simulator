# Báo cáo kết luận & Khuyến nghị phản biện độc lập — Official Round 1

> **Đối tượng đọc:** Ban điều hành đội thi (không cần đọc code).  
> **Quy ước nguồn số liệu:** `[game]` = file Excel dữ liệu game R0/R1 chính thức hoặc R0–R2 trial; `[model]` = mô hình web `src/model/` hoặc lệnh `eval.ts` / `robustness.ts`; `[mentor]` = tài liệu & ảnh mentor VSCC năm trước; `[excel-team]` = file Excel `TFC_Model_R0_-_R1.xlsx` của đội; `[suy luận]` = ước lượng định lượng từ dữ liệu đã kiểm.  
> **Bản gốc đối chiếu:** Phương án `CHỐT` trong [round1_official_phuong_an.md](file:///g:/code/TFC-check/notes/round1_official_phuong_an.md) và [round1_official_patch.json](file:///g:/code/TFC-check/notes/round1_official_patch.json) (`ROI 18,52%`, `OP €673.634`, `Investment €3.637.769` `[model]`). Tài liệu nền kiểm định: [01_hien_trang_va_du_lieu.md](file:///g:/code/TFC-check/review/antigravity/01_hien_trang_va_du_lieu.md), [02_bai_hoc_trial.md](file:///g:/code/TFC-check/review/antigravity/02_bai_hoc_trial.md), [03_mentor.md](file:///g:/code/TFC-check/review/antigravity/03_mentor.md), [04_model.md](file:///g:/code/TFC-check/review/antigravity/04_model.md).

---

## Tóm tắt điều hành

Nếu game vận hành gần như mô hình web đang giả định, bộ quyết định `CHỐT` là một bước xoay trục mạnh từ lỗ nặng ở `R0` (`−24,14%` `[game]`) sang có lãi cao (`+18,52%` `[model]`). Tuy nhiên, đối chiếu chéo với dữ liệu `R0` chính thức, 2 vòng `trial` và các công thức bên trong mô hình cho thấy **từ 1/3 đến 1/2 phần lợi nhuận kỳ vọng của `CHỐT` đang đứng trên các mắt xích chưa kiểm chứng ở vòng thi chính thức** — lớn nhất là tốc độ chuyển hóa năng lực dây chuyền thành tỷ lệ giao hàng đúng hạn (`SL`), phần tiền thưởng vượt cam kết (`+€127.995` `[model]`), tỷ lệ hàng quá hạn (`obsolete`) khi rút chu kỳ sản xuất xuống 4–10 ngày, ẩn số phí hủy hợp đồng nhà cung cấp (NCC) cũ, và tác động của kỳ hạn thanh toán âm.

- **Khoảng ROI thực tế tin cậy cho phương án `CHỐT`:** **`14,5% – 17,5%`** (dải rộng thận trọng **`13,0% – 18,5%`**; nếu vừa trượt vách `SL`, vừa mất hết thưởng vượt cam kết hoặc dính đủ phí hủy hợp đồng thì có thể về vùng **`12% – 14%`** `[suy luận]`).
- **Xác suất rủi ro nặng (`SL` thật thấp hơn dự báo của model `>= 4 điểm`, tức dưới `~91,8%` so với mức dự báo `95,75%` và xuyên vách phạt `92%`):** ước tính khoảng **`15% – 25%`** `[suy luận]`.
- **Khuyến nghị hành động trước giờ khóa vòng:** Giữ bộ khung cốt lõi (`4 ca`, `interval 4–15 ngày`, `PT 1w/8w`, đổi 3 NCC nếu kiểm trong game xác nhận phí hủy hợp đồng dưới điểm hòa vốn), **bắt buộc sửa lỗi mù kiểm tra nguyên liệu cho `Mango` & `Vitamin C` (`ALT1`: chỉ tốn `0,024 đ` ROI)**, và cân nhắc mạnh bản nâng cấp an toàn **`ALT3` (`SafeOps + bỏ 3 thí nghiệm`: ROI chính `18,45%`, biến thể tệ nhất `14,44%` cao hơn cả `CHỐT` `14,40%` `[model]`)** hoặc **`ALT2` (`SafeOps + giữ 3 thí nghiệm`: `18,07%` `[model]`)** nếu đội muốn giữ thí nghiệm cho vòng sau.

---

## Phần 1. Top 10 phát hiện quan trọng nhất (xếp theo mức ảnh hưởng ROI)

Mỗi phát hiện chỉ gắn đúng **một** nhãn đánh giá chính thức trong bốn nhãn: `lỗi chắc chắn` / `bằng chứng ngược` / `chưa kiểm được` / `ý kiến`.

| Hạng | Phát hiện cốt lõi | Nhãn | Mức ảnh hưởng ROI | Bằng chứng chính |
|---:|---|---|---:|---|
| 1 | Mắt xích **năng lực dây chuyền → bám kế hoạch → SL khách** và **vách đá `92%`** | `chưa kiểm được` | **`−4,12 đến −24,37 đ`** *(trượt ≥4đ tụt xuống `6,99%`)* | R0 official tương quan bám kế hoạch–SL yếu (`R² = 0,37` `[game]`); trial R0→R1 sạch chỉ `0,22` (`0,5` trong model `[model]`); bỏ gói 5 hạng mục năng lực rơi xuống `−5,85%` `[model]` |
| 2 | **Tiền thưởng vượt SL hứa** chiếm tới `+€127.995` lợi nhuận | `chưa kiểm được` | **`−1,18 đến −3,52 đ`** | Model giả định thưởng bằng `½` độ tăng CI (khớp 1 vòng trial R1 `[game]`), chưa kiểm ở R0 official (`⅓` → `17,34%`; phẳng `0,675%` → `15,69%`; `= 0` → `15,00%` `[model]`); riêng `SAVE` gánh `+€65.596` dù phạt R0 của `SAVE` lệch chuẩn (`0,777×` `[game]`) |
| 3 | **Tỷ lệ hàng quá hạn (`obsolete`)** khi rút chu kỳ sản xuất `15 → 4..10 ngày` | `chưa kiểm được` | **`−2,54 đến +2,74 đ`** | Hệ số tán tuổi tồn kho mới khớp qua 1 vòng trial R1 ở mức `10 ngày` `[model]`; nếu thực tế nhạy gấp đôi (`×8`) ROI còn `15,98%`, ngược lại (`×2`) lên `21,26%` `[model]` |
| 4 | Đổi 3 NCC: **tỷ lệ hàng lỗi (`rejection`) bị đóng băng** dù chọn hạng `Middle` & `freeCap 3%` *(kèm ẩn số phí hủy hợp đồng)* | `bằng chứng ngược` | **`−1,65 đến −3,42 đ`** *(mức phạt €20k/NCC đến ngưỡng hòa vốn €124.437)* | Trial R2 khi hạ `High → Middle` & chọn NCC `freeCap 2%`, lỗi tăng **`2,7–3,8×`** và giao chỉ **`76,2%`** `[game]`, còn `model` giữ nguyên tỷ lệ lỗi của `R0` thay vì tăng theo hạng NCC; `Bio Mango` cũng chỉ có `freeCap 3%` `[game]` |
| 5 | **Kỳ hạn thanh toán tạo vốn lưu động âm** (`−€110.724` và lãi âm `−€8.304`) | `chưa kiểm được` | **`−0,77 đ`** | Chưa từng thấy tổng vốn thanh toán ròng âm ở 2 vòng trial `[game]`; nếu game kẹp sàn `0`, ROI giảm từ `18,52%` xuống `17,75%` `[model]` |
| 6 | **Lỗi co giãn giờ công kho TP** gây nghịch lý `3 FTE` tốn ít tiền thời vụ hơn `5 FTE` | `lỗi chắc chắn` | **`−0,71 đ`** | Hàm tính giờ kho trong model nhân nhầm hệ số `0,568×` vào toàn bộ kho TP (`3 FTE` ra thời vụ `€33,5k` dù số ngày vượt gấp đôi `18 → 35` ngày `[model]`); sửa chuẩn đẩy thời vụ lên `€59.369` (`−0,71 đ`), gần `€71,9k` của Excel đội `[excel-team]` |
| 7 | **Thiếu phụ phí hành chính `+10,5%`** trên chi phí vận chuyển của 3 NCC mới | `lỗi chắc chắn` | **`−0,59 đ`** | Tài liệu Info Center chính thức (`R1_Pur_luat`) và dữ liệu `R0` đều có phụ phí `~10,5%` (`1,09–1,11×` `[game]`), nhưng model bỏ quên ở NCC mới, làm hụt chi phí `€21.420` `[model]` |
| 8 | **Ngoại suy cộng thêm `+0,7 tuần`** vào cỡ đơn nguyên liệu nhỏ `0,3 tuần` (`PET`, `Orange`) | `chưa kiểm được` | **`−0,57 đ`** *(+ đội `77 → 191` chuyến nhận)* | Do khớp theo `R0` có offset `+0,7w`, cỡ đơn `0,3w` thực chất được mua như `1,0w` (`77` chuyến/round); bỏ bù này số chuyến nhảy lên `191` chuyến (sát `181` chuyến của Excel đội `[excel-team]`), ép chặt bến nhận `2 FTE` và `750` chỗ kho NL `[model]` |
| 9 | Bỏ qua quy tắc **chuyển cỡ chai theo nhóm** (`group batch`), **vùng đóng băng `3 tuần`** (`frozen`), và **4 chỗ bồn chứa** (`Tank yard`) | `bằng chứng ngược` | **`−0,30 đến −1,50 đ`** | Tài liệu Info Center & mentor xác nhận có thời gian đổi cỡ giữa chai `0,33L`–`1L` và vùng đóng băng `3 tuần` (`Orange 1L` chạy `4 ngày/lần`, biến động `73,6%` `[game]`); kho bồn chỉ có `4 chỗ` nội bộ `[mentor]` trong khi đội chuyển `Orange` sang gói nhỏ `IBC` |
| 10 | **Tắt sạch kiểm tra nguyên liệu (`RM Inspection`)** cho cả `Bio Mango` (`lỗi R0 8,9%`) và `C Plus Plus` (`Middle`) | `bằng chứng ngược` | **`−0,024 đ` để vá** *(bảo vệ `€12.753` hàng lỗi)* | Nước ép và `Vitamin C` chiếm **`95%` tiền hàng lỗi bị trả ở `R0`** `[game]`; mentor khuyên giữ kiểm tra cho nguồn `Middle`/lỗi cao `[mentor]`, bật lại đúng 2 dòng này chỉ mất **`€853` (`0,024 đ` `[model]`)** |

**Giải thích ngắn gọn từng phát hiện lớn (cho người không đọc code):**
1. **Độ dốc SL theo năng lực (`#1`):** Model giả định cứ tăng được `1 điểm %` bám kế hoạch sản xuất thì tỷ lệ giao đúng hạn (`SL`) tự động tăng `0,5 điểm` cho khách. Nhưng ở `R0` chính thức, các mặt hàng bám kế hoạch như nhau vẫn có `SL` chênh nhau rất mạnh (`R² = 0,37`), và ở vòng `trial R0→R1`, phần tăng sạch đo được chỉ quanh `0,22` `[game]`. Toàn bộ gói 5 quyết định năng lực dây chuyền (tăng ca, tăng tốc, giảm đổi khuôn SMED, bảo trì, đào tạo) đang gánh `+24,37 đ` ROI (`−5,85%` lên `18,52%`) dựa trên giả định này `[model]`. Nếu độ dốc thật chỉ còn `0,1`, ROI tụt ngay `4,12 đ` xuống `14,40%` `[model]`; nếu kéo `SL` rơi qua vách `92%` (`trượt 4 điểm`), ROI gãy xuống **`6,99%`** `[model]`.
2. **Thưởng vượt SL (`#2`) & Obsolete (`#3`):** Hai nguồn lợi nhuận lớn khác của `CHỐT` là `+€127.995` tiền thưởng khi `SL` vượt mốc `92%` và giảm mạnh hàng quá hạn nhờ hạ chu kỳ sản xuất `15 → 4..10 ngày` `[model]`. Cả hai mới đối chiếu được trên tập dữ liệu `trial` chứ chưa có vòng R1 chính thức nào để hiệu chỉnh riêng; đặc biệt nếu `bonus` không nhân theo `½` bảng chỉ số CI mà trả phẳng (`0,675%` như mô hình thận trọng hơn) hoặc trả `⅓` như lời khuyên mentor, ROI rơi ngay về **`15,69%` – `17,34%`** `[model]`.
3. **Đổi 3 NCC (`#4`) & Thiếu phụ phí 10,5% (`#7`) & Tắt kiểm tra (`#10`):** Đổi sang `Squeeze`, `Transparant`, `C Plus Plus` đem lại bước nhảy lớn nhất phía mua hàng (`+5,96 đ` nếu cộng từng phần giữ nguyên cấu hình khác: giữ `Laranja` mất `−3,55 đ`, `L'astique` `−1,38 đ`, `Dose` `−1,03 đ`; ngay cả khi tối ưu lại các ô phụ, tổng lợi ích ròng của việc đổi cả 3 vẫn đạt `€124.437` `[model]`). Tuy nhiên: (a) **không ai biết trong game phí hủy hợp đồng cũ là `0` hay có phạt** (mỗi `€20k/NCC` trừ `~0,55 đ` ROI `[suy luận]`); (b) model quên cộng `10,5%` phụ phí vận chuyển chắc chắn có trong luật chính thức (`−0,59 đ` `[game]/[model]`); (c) model không tăng tỷ lệ hàng lỗi khi hạ từ `High` xuống `Middle` (`C++`), trái ngược bài học đắt giá ở `trial R2`, và việc tắt kiểm tra đầu vào chỉ tiết kiệm `€853` nếu bật lại cho `Mango + VitC` (`0,024 đ`) nhưng mở cửa cho `€12.753` rủi ro hàng lỗi ở `R0` `[game]`.
4. **Lỗi giờ công kho TP (`#6`) & Ngoại suy cỡ đơn `0,3w` (`#8`) & Kỳ hạn thanh toán (`#5`):** Ba sai số kỹ thuật trong mô hình cộng gộp lại dễ lấy đi **`1,5 – 2,0 đ` ROI** so với con số `18,52%`: lỗi hàm giờ công khiến mô hình tin rằng giữ `3 FTE` kho TP rẻ hơn `4–5 FTE` (`−0,71 đ` khi sửa lỗi này); ngoại suy cỡ đơn `0,3 tuần` che mất áp lực `191` chuyến giao hàng lên bến `2 FTE` và kho `750` chỗ (`−0,57 đ`); còn dòng tiền kỳ hạn thanh toán âm `−€110.724` nếu game không cho hưởng lãi ngược sẽ mất `−0,77 đ` `[model]`.

---

## Phần 2. Đánh giá chi tiết từng quyết định trong bảng điền game (Mục 8)

Bảng dưới đây trả lời thẳng 3 câu hỏi bắt buộc cho toàn bộ các quyết định chính trong [round1_official_phuong_an.md](file:///g:/code/TFC-check/notes/round1_official_phuong_an.md) mục 8: **(1) Lợi ích đến từ mắt xích nào**, **(2) Mắt xích đó đã kiểm chứng chắc chắn chưa**, **(3) Nếu giả định sai thì thiệt bao nhiêu**.

### 2.1 Phòng Operations (Sản xuất & Kho)

| Quyết định trong `CHỐT` | Lợi ích đến từ mắt xích nào? | Đã kiểm chứng chưa? | Nếu giả định sai thì thiệt bao nhiêu? |
|---|---|---|---|
| **Chọn `4 ca`** *(so `3 ca` và `5 ca`)* | Tránh tăng ca (`OT` `2,0h` vs `8,3h` ở `3 ca`), đẩy bám kế hoạch lên `89,93%` (`3 ca`: `85,44%`) và giữ đệm an toàn chống vách `SL 92%` (`[model]`) | **Kiểm được một phần:** Chi phí lương theo số ca (`3 → 4 → 5 ca`) là cố định theo bảng game `[game]`; nhưng lợi ích tăng `SL` qua độ dốc `0,5` **chưa kiểm ở official** | • Nếu model đúng (`B=0,5`): `4 ca` (`18,52%`) thua `3 ca` (`19,55%`) **`−1,03 đ`**, nhưng hơn `5 ca` (`16,15%`) **`+2,37 đ`** `[model]`.<br>• Nếu độ dốc thấp (`B=0,1`): `4 ca` (`14,40%`) **thắng cả `3 ca` (`13,83%`) và `5 ca` (`12,40%`)** `[model]`.<br>• Nếu `SL` trượt `4 đ`: `4 ca` còn **`6,99%`**, còn `3 ca` vỡ trận xuống **`−2,74%`** `[model]`. → **`4 ca` thắng về quản trị rủi ro.** |
| **Gói tăng năng lực dây chuyền:** `Speed Yes`, `SMED Yes`, `Training Yes`, `PM Low` *(và đổi line `TopSpeed 1 / Swiss Fill 2`)* | Giảm thời gian ngừng máy / đổi mẻ, tăng giờ chạy hữu ích và nâng bám kế hoạch từ `~74%` lên `89,93%` `[model]` | **Chưa kiểm đủ ở official:** Giờ máy & chi phí đầu tư theo bảng game, nhưng mức cộng vào `adherence` (đặc biệt `PM/Training` hay vị trí `PM` nằm ở đâu) chỉ mới đối chiếu từ trial | • Bỏ riêng từng món làm ROI giảm nhẹ: `Speed No` **`−0,59 đ`**, `Training No` **`−0,27 đ`**, `SMED No` **`−0,18 đ`**, `PM None` **`−0,18 đ`** (PM `Extensive` lỗ nhẹ `−0,03 đ`) `[model]`.<br>• Nếu giảm ½ hiệu quả `PM + Training`: mất **`−0,46 đ`** (`18,52% → 18,06%` `[model]`).<br>• **Bỏ cả 5 món cùng lúc**: sập **`−24,37 đ`** xuống **`−5,85%`** `[model]` vì mất dư địa giờ máy. |
| **Kho NL `750` chỗ, `2 FTE`, `3 Intake FTE`** | Tiết kiệm trực tiếp tiền thuê pallet & nhân công so với `R0` (`1.700` chỗ / `5 FTE`) `[game]/[model]` | **Chưa kiểm được hai lỗ hổng:** Đội tính đệm `+20%` theo bài học cũ, trong khi tài liệu PDF mentor ghi ngưỡng chịu lỗi tối đa **`Tolerance 25%`** (`[mentor]`); và `lot 0,3w` đang che số chuyến thực (`77` vs `191` chuyến `[model]`) | • Nếu `lot 0,3w` không có offset `+0,7w` (`191` chuyến/round): ROI giảm **`−0,57 đ`** (`17,95%`), tràn kho NL nhẹ (`€586`) và công thời vụ NL vọt lên **`€9.112`** (`[model]`).<br>• Nếu nâng trước lên `800` chỗ chỉ tốn **`−0,10 đ`**, nâng `2 → 3 FTE` tốn **`−0,32 đ`** `[model]`. *(Nâng `Intake 3 → 5 FTE` trên model chỉ nhích `+0,02 đ` lên `18,54%` `[model]`, không tạo khác biệt lớn).* |
| **Kho TP `1.450` chỗ, `3 FTE`** | Cắt chi phí mặt bằng và 2 nhân sự TP (`R0`: `1.200` chỗ / `5 FTE`) `[game]/[model]` | **`3 FTE` ĐANG CÓ LỖI CHẮC CHẮN trong model** (hàm tính giờ kho co hệ số `0,568×` `[model]`), và `1.450` chỗ chưa đủ ngưỡng an toàn `Tolerance 25%` (`1.500` chỗ `[mentor]`) | • Do lỗi code, chọn `3 FTE` được model chấm lời hơn `4 FTE` (`+0,14 đ`) và `5 FTE` (`+0,41 đ`) `[model]`. Khi vá đúng công thức, riêng chi phí thời vụ ở `3 FTE` tăng lên **`€59.369` (`−0,71 đ` ROI)**, đưa `3 FTE` xuống bất lợi hơn `4 FTE` (`[model]`).<br>• Nâng kho TP `1.450 → 1.500` chỉ tốn **`−0,09 đ`** (`[model]`). |
| **Tắt `RM Inspection` (cả 5 NL = `No`)** | Tiết kiệm chi phí kiểm hàng đầu vào (`+0,12 đ` ROI khi tắt hết so với bật cả 5 NL `[model]`) | **Bằng chứng ngược:** `R0` có `8,9%` lỗi ở `Mango` và `95%` tiền hàng lỗi nằm ở nhóm nước ép + `Vitamin C` `[game]`; `C++` lại thuộc nhóm `Middle` hay dính lỗi `[game]/[mentor]` | • Bật lại kiểm hàng cho đúng **2 NL `Mango + Vitamin C`** chỉ mất **`€853` (`−0,024 đ` ROI `[model]`)**, còn bật cả 5 NL chỉ mất `−0,12 đ` `[model]`. Tiết kiệm `0,024 đ` để thả nổi `€12.753` rủi ro hàng lỗi là **đánh đổi không cân xứng**. |

### 2.2 Phòng Purchasing (Mua hàng & Nhà cung cấp)

| Quyết định trong `CHỐT` | Lợi ích đến từ mắt xích nào? | Đã kiểm chứng chưa? | Nếu giả định sai thì thiệt bao nhiêu? |
|---|---|---|---|
| **Đổi 3 NCC (`Laranja → Squeeze`, `L'astique → Transparant`, `Dose → C Plus Plus`) & giữ `Tight`** | Giảm mạnh giá mua NL đầu vào và chi phí vận chuyển (đặc biệt `Orange`: riêng giữ `Laranja` mất `−3,55 đ` ROI `[model]`) | **Chưa kiểm 3 điểm then chốt:** (1) **Phí hủy hợp đồng** ở game thật (`0` hay có phạt?); (2) **Phụ phí `10,5%`** vận chuyển bị model bỏ quên (`[game]`); (3) **Hạng `Middle` (`C++`) & `freeCap 3%` (`Bio Mango`)** có tăng tỷ lệ lỗi/giao thiếu như `trial R2` không `[game]` | • **Phí hủy hợp đồng:** Ngưỡng hòa vốn model tính sẵn là `L'astique €8.729`, `Dose €30.763`, `Laranja €78.645`, cả 3 gộp lại **`€124.437`** (`[model]`). Nếu mỗi NCC phạt tối đa `€20.000` (`€60.000` = `−1,65 đ`), **đổi vẫn lời hơn giữ**, riêng `PET L'astique` dễ lỗ nếu phí hủy `> €8.729`.<br>• **Thiếu `10,5%` admin:** chắc chắn mất thêm **`−0,59 đ`** (`€21.420` `[model]`).<br>• **Giữ `Laranja / Dose / L'astique` (chưa tối ưu lại):** thiệt **`−3,55 / −1,03 / −1,38 đ`** (nếu tối ưu lại `L'astique`: **`−0,26 đ`** `[model]`). |
| **Hạ cam kết `Reliability` `−5 điểm`** (`92→87`, `95→90`, ...) | Chiết khấu trực tiếp vào giá mua NL từ NCC `[game]/[model]` | **Bằng chứng cảnh báo từ trial:** Ở trial R1/R2, hạ `5 đ` làm tụt thực giao `1,95–2,66×` (tới `−13,3` đến `−14,8 đ`), nhưng nhờ `SS NL` trong `CHỐT` đang dày (`3,9–4,2w`), mô hình chịu được mức trượt `10–15 đ` | • Nếu hạ về mức R0/niêm yết: mất **`−0,39 đ`** (riêng giữ `Tight 92%`: **`−0,05 đ`** `[model]`).<br>• Thử nghiệm ép `reliability` thật rớt mạnh (`Squeeze 75% / Transparant 80% / C++ 75% / Tight 80%`): `CHỐT` chỉ giảm nhẹ từ `18,52%` xuống **`18,43%`** (`cons 16,71%`, độ sẵn sàng Orange `99,77%`, PET `99,60%` `[model]`). Tức **túi đệm `SS` đang bảo vệ tốt cho quyết định hạ `reliability`**. |
| **`Payment terms` NCC `8 tuần`** | Giảm vốn lưu động bị chiếm dụng (`Investment`) và tiền lãi vay `[game]/[model]` | **Chưa kiểm điểm uốn:** Phạt/chiết khấu giá mua đã phản ánh trong bảng giá NCC; phần lợi trên `Investment` giả định tỷ lệ theo tuần và cho phép tổng vốn `Payment terms` âm (`#5`) | • Đưa riêng `Payment terms` NCC về `R0` làm mất **`−1,13 đ`** ROI (`17,38%` `[model]`).<br>• Nếu tổng `Payment terms` bị kẹp sàn `0` trong game thật, mất tối đa **`−0,77 đ`** `[model]` (tức dù có bị kẹp sàn `0`, tăng kỳ hạn NCC vẫn có ích vì kéo `Investment` về sát `0`). |

### 2.3 Phòng Supply Chain (Tồn kho & Chuỗi cung ứng)

| Quyết định trong `CHỐT` | Lợi ích đến từ mắt xích nào? | Đã kiểm chứng chưa? | Nếu giả định sai thì thiệt bao nhiêu? |
|---|---|---|---|
| **Cỡ đơn NL `0,3 tuần`** (`PET`, `Orange`) & **`SS NL`** (`PET 1,4w`, `Orange 3,9w`...) | Giảm tồn kho bình quân, giảm thuê chỗ & vốn lưu động kho NL; đổi lấy phí đặt hàng theo chuyến `[model]` | **Chưa kiểm offset `0,3w`:** Model đang cộng bù `+0,7w` nên thực chất đang giả lập đơn `1,0w` (`77` chuyến); chưa kiểm ngoài đời game có cộng bù vậy không | • Bỏ offset `+0,7w` làm ROI giảm **`−0,57 đ`** (`17,95%`, `191` chuyến nhận `[model]`), gần với kịch bản Excel đội (`181` chuyến `[excel-team]`).<br>• Tăng lại `PET` & `Orange` `lot 0,3 → 1,0w` (khi giữ công thức model): mất **`−0,27 đ`** (`18,25%`); tăng thêm `PET SS 1,4 → 2,0w` & `lot 0,5w`: mất **`−0,31 đ`** (`18,21%` `[model]`). |
| **Chu kỳ sản xuất `4–15 ngày`** *(rút từ `15 ngày`)* & **`SS TP 2,5–2,8 tuần`** | Giảm tuổi tồn kho TP để cắt hàng `obsolete` (rất nặng ở `R0`), đồng thời giữ `SS TP` dày để bảo vệ `SL` khi độ dốc năng lực thấp `[model]` | **Chưa kiểm 2 mặt:** (1) Tỷ lệ giảm `obsolete` mới khớp từ 1 vòng trial R1 ở mức `10 ngày`; (2) Chưa tính thời gian **đổi cỡ chai theo nhóm** (`group batch`) & **vùng đóng băng `3 tuần`** với `Orange 1L` (`4 ngày/lần`, biến động cầu `73,6%` `[game]`) | • Nếu để `interval = 15 ngày` như R0: ROI sập **`−5,32 đ`** xuống `13,20%` `[model]`.<br>• Nếu phân tán tuổi tồn thực tế nhạy gấp đôi (`×8`): mất **`−2,54 đ`** (`15,98%` `[model]`).<br>• Nếu hạ `SS TP` về `2,0w`: ROI chính chỉ giảm `−0,07 đ`, **nhưng kịch bản thận trọng sập `16,95% → 10,72%` và kịch bản trượt 2 điểm sập xuống `12,38%` `[model]`**. |

### 2.4 Phòng Sales & 3 Thí nghiệm (`E3b`, `E5`, `E6`)

| Quyết định trong `CHỐT` | Lợi ích đến từ mắt xích nào? | Đã kiểm chứng chưa? | Nếu giả định sai thì thiệt bao nhiêu? |
|---|---|---|---|
| **`SL hứa 92%`** (cả 3 khách) | Khai thác hệ số `phạt 2×` vs `thưởng ½×` quanh điểm `92%` để tối đa `CI` và hưởng `+€127.995` tiền thưởng `[model]` | **Chưa kiểm ở official:** Độ cao của `SL` thật (`95,75%` vs thấp hơn) và công thức thưởng (`½×` vs `⅓×` vs phẳng) đều chưa được xác nhận trên vòng official | • Nếu giữ `92%`: `thận trọng 16,95% / trượt 2đ 16,63% / trượt 3đ 14,55% / trượt 4đ 6,99%` `[model]`.<br>• Nếu hạ an toàn xuống **`91/91/91`**: ROI chính giảm **`−1,56 đ`** (`16,95%`), **nhưng ở mức trượt 4 điểm vẫn giữ được `9,33%` (hơn `CHỐT` `+2,34 đ`)** `[model]`.<br>• Nếu chỉ hạ riêng **`SAVE` về `91%`** (`92/92/91`): ROI chính giảm **`−0,84 đ`** (`17,68%`), trượt 4đ được **`7,96%`** `[model]`.<br>• Nếu liều lên **`93/93/93`**: ROI chính tăng `+1,28 đ` (`19,80%`), nhưng trượt 3đ đã rơi xuống `12,99%` và trượt 4đ còn **`5,07%`** `[model]`. |
| **`Shelf life 68% / 65% / 68%`** *(so `75%` R0)* & **`PT khách 1 tuần`** | Nới tuổi tồn cho phép (`5,0 → 6,4 tuần`) để giảm `obsolete`; thu tiền khách nhanh `1 tuần` giảm `Investment` và lãi `[model]` | **Kiểm được phần bảng CI, chưa kiểm phần tương tác:** Hình dạng bảng CI `Negotiate` lấy từ dữ liệu official `[game]`, nhưng phần thưởng từ `Payment terms` âm (`#5`) và ảnh hưởng ngược lên `SL` thực tế chưa kiểm | • Đưa cả 3 `Shelf life` về `75%`: mất **`−0,59 đ`** (`17,93%` `[model]`).<br>• Đưa `Payment terms` khách về `R0`: mất **`−1,59 đ`** (`16,93%` `[model]`). *(Riêng `PT khách 1w` rất đáng giữ).* |
| **3 thí nghiệm `E3b`, `E5`, `E6`** | **Không tạo lợi nhuận ở R1**, là khoản "mua thông tin" (giá trị phục vụ R2–R3): đo độ nhạy `Mango SL 98%`, `Convi Shelf 65%`, `Mango Qual High` `[model]` | **Đã đo chính xác giá trả trên model:** Tắt cả 3 thí nghiệm cộng thẳng **`+€13.784` OP (`+0,37 đ` ROI)** `[model]` | • Tắt từng thí nghiệm giúp ROI nhích lên: `E3b (Mango 98→96)` **`+0,01 đ`**, `E6 (Qual High→Poor)` **`+0,14 đ`**, `E5 (Convi Shelf 65→68)` **`+0,23 đ`** (`[model]`).<br>• Lưu ý bài học `trial R2`: khi thử nhiều biến cùng lúc trong một vòng rất dễ nhiễu nguyên nhân; `E5` đắt nhất (`0,23 đ`) trong khi `68%` vốn đã đo được phản ứng rồi. |

---

## Phần 3. Phương án thay thế (đã chạy `eval.ts` & `robustness.ts`) & Bảng quyết định Giữ / Đổi

Toàn bộ các phương án dưới đây đã được chạy bằng hai công cụ kiểm định chính thức của repo (`OFFICIAL=1 npx tsx scripts/eval.ts` và `scripts/robustness.ts` qua 19 biến thể giả định `[model]`):

### 3.1 So sánh các phương án ứng viên

| # | Phương án | Mô tả thay đổi so với `CHỐT` | ROI chính | Thận trọng (`B=0,25`) | Trượt 2 đ | TB 19 biến thể | Tệ nhất (`lật 1`) | Biến thể tệ nhất | Bi quan kết hợp |
|---|---|---|---:|---:|---:|---:|---:|---|---:|
| 1 | **`ALT4 / Bỏ 3 TN`** | Giữ nguyên `CHỐT`, tắt `E3b, E5, E6` | **`18,89%`** | `17,33%` | `17,01%` | `18,08%` | **`14,78%`** | `slope 0,1` | **`13,83%`** |
| 2 | **`ALT3 / SafeOps − TN`** | Bật `Insp(Mango,VitC)` + `FG FTE 4` + `Kho 800/1.500` + `PET SS 1,8` + **bỏ 3 TN** | **`18,45%`** | `16,89%` | `16,57%` | `17,63%` | **`14,44%`** | `slope 0,1` | `13,41%` |
| 3 | **`CHỐT` (đội đang giữ)** | Nguyên bản mục 8 | `18,52%` | `16,95%` | `16,63%` | `17,70%` | `14,40%` | `slope 0,1` | `13,46%` |
| 4 | **`ALT1 / +Insp(M,V)`** | Giữ nguyên `CHỐT`, chỉ bật `RM Inspection` cho `Mango & VitC` | `18,49%` | `16,93%` | `16,60%` | `17,67%` | `14,38%` | `slope 0,1` | `13,43%` |
| 5 | **`ALT2 / SafeOps + TN`** | `SafeOps` như `ALT3`, **giữ nguyên 3 TN** (`E3b, E5, E6`) | `18,07%` | `16,52%` | `16,19%` | `17,26%` | `14,06%` | `slope 0,1` | `13,03%` |
| 6 | **`ALT5 / SafeOps + SAVE91`** | `SafeOps` + hạ riêng `SAVE SL 92 → 91%` (giữ `3 TN`) | `17,23%` | `15,67%` | `15,35%` | `16,32%` | `13,37%` | `slope 0,1` | `12,99%` |
| 7 | **`ALT6 / CHOT + SL91`** | Giữ nguyên `CHỐT`, hạ cả 3 khách `SL 92 → 91%` | `16,95%` | `15,39%` | `15,06%` | `15,97%` | `12,51%` | `bonus phẳng` | `12,58%` |

*(Số `OP / Investment` `[model]`: `CHOT` `€673.634 / €3.637.769`; `ALT1` `€672.781 / €3.637.769`; `ALT2` `€658.212 / €3.642.763`; `ALT3` `€671.996 / €3.643.148`; `ALT4` `€687.418 / €3.638.154`.)*

**Nhận xét lựa chọn:**
- **Nếu muốn thay đổi tối thiểu mà vá lỗ hổng nguy hiểm nhất:** Chọn **`ALT1`** — chỉ tốn **`€853` (`0,024 đ`)** để bật kiểm tra chất lượng đầu vào cho `Mango` và `Vitamin C`. Không có lý do gì chấp nhận rủi ro trên `€12.753` hàng lỗi để tiết kiệm `0,024 đ` ROI.
- **Nếu muốn phương án cân bằng nhất giữa lợi nhuận và vận hành thực tế (`Khuyến nghị ưu tiên`):** Chọn **`ALT3` (`SafeOps − bỏ 3 TN`)**. Chỉ cần bỏ 3 thí nghiệm (tốn `0,37 đ`) để lấy tiền trả cho bộ đệm an toàn thật (`FG FTE 4` tránh lỗi co giãn giờ kho, kho `800 / 1.500` đạt chuẩn `Tolerance 25%`, `PET SS 1,8w` tránh đứt nguồn khi mới đổi `Transparant`, bật `Inspection Mango + VitC`), ta thu được **`18,45%` (gần bằng `CHỐT` `18,52%`)** trong khi **kịch bản tệ nhất (`14,44%`) lại cao hơn cả `CHỐT` (`14,40%`)** `[model]`. Nếu đội vẫn kiên quyết muốn giữ 3 thí nghiệm để lấy dữ liệu cho R2, thì **`ALT2` (`18,07%`)** là bản giữ thí nghiệm nhưng đã gia cố kho bãi (trên `ALT2`, độ lấp đầy kho TP cải thiện `82,48% → 79,74%` và tiền tràn kho TP giảm `€1.892 → €896` `[model]`).
- **Về `SAVE 91%` (`ALT5`) hay `All 91%` (`ALT6`):** Chỉ chọn nếu đội ưu tiên phòng thủ cực đoan trước nguy cơ trượt `SL >= 4 điểm`. Đổi lại, các bạn phải trả ngay `−0,84 đ` (`SAVE 91%`) đến `−1,56 đ` (`All 91%`) trong mọi kịch bản bình thường `[model]`. Với lưới an toàn `4 ca` + `SS TP 2,5–2,8w`, mức giá bảo hiểm này hơi đắt so với giữ `92%`.

### 3.2 Bảng quyết định: Giữ hay Đổi (kèm số `ΔROI` `[model]`)

| Hạng mục trong `CHỐT` | Khuyến nghị | Thay đổi đề xuất (nếu đổi) | Ảnh hưởng ROI trên model | Lý do gọn |
|---|---|---|---:|---|
| Số ca `4 ca` | **GIỮ** | — | Gốc (`18,52%`) | Thắng `3 ca` ở mọi độ dốc yếu (`B ≤ 0,1`) và đỡ gãy vách `92%` (`6,99%` vs `−2,74%`) |
| Cụm năng lực (`Speed/SMED/Train/PM Low`) & line `1 / 2` | **GIỮ** | — | Bỏ hết: `−24,37 đ` | Nòng cốt nâng bám kế hoạch lên `89,9%`; `PM Low` tối ưu hơn `None` (`+0,18 đ`) và `Extensive` (`+0,03 đ`) |
| **`RM Inspection` toàn bộ `No`** | **ĐỔI** | Bật **`Yes`** cho **`Mango`** & **`Vitamin C`** | **`−0,024 đ`** (`−€853`) | Chặn `95%` nguồn tiền hàng lỗi `R0` (`€12.753`) với chi phí gần như bằng 0 |
| **`FG FTE = 3`** | **ĐỔI** *(khuyến nghị)* | Nâng lên **`4 FTE`** | `−0,14 đ` trên model *(nhưng thực tế tránh `−0,71 đ` vượt giờ kho TP)* | `3 FTE` đẹp trên web chỉ nhờ lỗi công thức `0,568×` |
| **Kho NL `750` / Kho TP `1.450`** | **ĐỔI nhẹ** *(khuyến nghị)* | Nâng lên **`800` / `1.500`** | `−0,10 đ` / `−0,09 đ` | Đạt chuẩn `Tolerance 25%` (`[mentor]`) và đỡ tràn kho TP / `191` chuyến nhận |
| `Intake FTE = 3`, `RM FTE = 2` | **GIỮ** *(cân nhắc `RM FTE 3` nếu test thấy bến quá tải)* | — | Nâng `RM FTE 3`: `−0,32 đ` | Giữ `2 FTE` trước; chỉ tăng lên `3 FTE` nếu thực tế `lot 0,3w` đội số chuyến nhận lên sát `191` chuyến |
| **Đổi 3 NCC** (`Squeeze`, `Transparant`, `C++`) & `-5đ rel` | **GIỮ** *(có điều kiện)* | Nếu **phí hủy `PET L'astique` > `€8.729`** thì giữ lại `L'astique` | Đổi cả 3: breakeven `€124.437` (`Orange` `+3,55 đ`, `Dose` `+1,03 đ`) | Phải kiểm phí hủy hợp đồng trong game trước khi chốt |
| `Payment terms` khách `1w` / NCC `8w` | **GIỮ** | — | Bỏ mất `−1,59 đ` / `−1,13 đ` | Tác động lớn, nhất quán cả chiều giảm lãi vay lẫn vốn lưu động |
| `Prod interval 4–15 ngày` & `SS TP 2,5–2,8w` | **GIỮ** | — | Interval `15d`: `−5,32 đ`; hạ `SS TP 2w`: sập `cons` `−6,23 đ` | Trục chính giảm hàng quá hạn và làm đệm chống vách `SL 92%` |
| **`PET SS 1,4 tuần`** & `lot 0,3w` | **ĐỔI nhẹ `PET SS`** | Nâng `PET SS` `1,4 → 1,8 tuần` *(giữ `lot 0,3w`)* | Cả `SS 2,0 + lot 0,5`: `−0,31 đ` | `Transparant` là NCC mới; không nên ép `SS PET` xuống đáy `1,4w` ngay vòng 1 |
| `SL hứa 92%` & `Shelf life 68/65/68%` | **GIỮ** *(tùy chọn `SAVE 91%`)* | — | Hạ `All 91%`: `−1,56 đ`; `SAVE 91%`: `−0,84 đ` | Giữ `92%` để lấy biên thưởng nếu tin bộ đệm `4 ca + SS TP`; hạ `SAVE 91%` nếu ưu tiên an toàn |
| **3 thí nghiệm (`E3b`, `E5`, `E6`)** | **CÂN NHẮC ĐỔI** | Bỏ cả 3 (như `ALT3/ALT4`) hoặc ít nhất bỏ `E5` (`+0,23 đ`) | Bỏ cả 3: **`+0,37 đ`** (`+€13.784`) | Tốn tiền thật ngay tại R1 trong khi thí nghiệm đa biến rất dễ bị nhiễu kết quả |

---

## Phần 4. Khoảng ROI thật & Xác suất SL thật thấp hơn model ≥ 4 điểm

### 4.1 Khoảng ROI thật hợp lý (`[suy luận]` từ cầu nối sai số)

Xuất phát từ con số **`18,52%`** của `CHỐT` (`[model]`):
1. **Khoản trừ gần như chắc chắn phải gánh (`~1,3 đ` với `CHỐT`, hoặc `~0,7 đ` với `ALT3`):**
   - Thiếu `10,5%` phụ phí vận chuyển NCC mới: **`−0,59 đ`** `[game]/[model]`.
   - Sửa lỗi co giãn giờ công kho TP `3 FTE`: **`−0,71 đ`** trên `CHỐT` `[model]` (nếu chuyển sang `4 FTE` như `ALT3` thì chi phí thực gần khớp và không bị sốc bất ngờ).
   → Sau bước 1, nền thực của `CHỐT` lùi về khoảng **`17,2%`**.
2. **Khoản trừ rủi ro mô hình trung bình (khả năng xảy ra cao hơn 50%):**
   - Thưởng vượt SL thực tế thấp hơn `½` (về quanh `⅓` như mentor: `−1,18 đ`, hoặc phẳng `0,675%`: `−2,83 đ` `[model]`).
   - Độ dốc năng lực thấp hơn `0,5` (quanh `0,25–0,35`: mất `~1,0 – 1,57 đ` `[model]`).
   - Có khả năng mất phần cộng bù `0,7w` ở `lot 0,3w` (`−0,57 đ` `[model]`) hoặc mất khoản lãi âm từ kỳ hạn thanh toán (`−0,77 đ` `[model]`).
   → Cộng gộp một phần hợp lý các yếu tố này đưa **khoảng ROI thật kỳ vọng nhất về `14,5% – 17,5%`**, và dải biến động thận trọng là **`13,0% – 18,5%`** `[suy luận]`.
3. **Kịch bản xấu hơn dải trên (`12,0% – 14,0%`):** xảy ra nếu đồng thời xuất hiện `phí hủy hợp đồng 3 NCC` (tối đa `−1,65 đ` ở mức €20k/NCC), `obsolete` nhạy gấp đôi (`−2,54 đ`), hoặc `SL` rơi sát ngưỡng `92%` (`trượt 3 đ` còn `14,55%`, hoặc `bi quan kết hợp 13,46%` `[model]`).

### 4.2 Xác suất `SL` thật thấp hơn dự báo model `>= 4 điểm`

Mô hình dự báo `SL` trung bình quanh **`95,75%`** (biên an toàn **`~3,75 đ`** trên mức hứa `92%` `[model]`). Để bị `SL thật <= 91,75%` (tức trượt `>= 4 đ` và gãy qua vách `92%`, kéo ROI xuống **`6,99%`** `[model]`):
- **Ước tính xác suất: khoảng `15% – 25%`** `[suy luận định lượng]`.
- **Vì sao KHÔNG thấp hơn (`< 10%`)?**
  1. Dữ liệu `R0` chính thức cho thấy độ giải thích của `adherence` lên `SL` chỉ đạt **`R² = 0,37`** `[game]` — tức hơn nửa biến động `SL` nằm ngoài đường cong bám kế hoạch.
  2. Bám kế hoạch của `CHỐT` mới đạt **`89,93%`** `[model]`, vẫn dưới mốc `>= 93%` mà mentor coi là an toàn `[mentor]`.
  3. Mô hình chưa tính thời gian **đổi cỡ chai theo nhóm** (`group batch`) và **vùng đóng băng `3 tuần`** (`frozen period`), rất dễ làm giảm hiệu quả thực của `Orange 1L` (`interval 4 ngày`, biến động `73,6%` `[game]`).
  4. Ngay giữa 2 vòng chạy giống nhau trong `TFC` luôn có dao động ngẫu nhiên khoảng `±0,5 đ` `[suy luận]`, và ở `trial R2`, sai số dự báo trước khi hiệu chỉnh từng lệch **`+2,4 đến +3,5 đ`** ở một số khách hàng `[game]`.
- **Vì sao KHÔNG cao hơn (`> 30%–40%`)?**
  1. Ngay cả khi ép cực đoan độ dốc năng lực xuống **`0,1`** (thấp gấp 5 lần model và thấp hơn cả độ dốc sạch `~0,22` đo từ `trial R0→R1` `[game]`), mô hình vẫn ra `SL = 91,8–92,0%` (`ROI 14,40%`), **chưa rơi sâu dưới `91,8%`** `[model]`.
  2. `CHỐT` giữ đệm **`SS TP` rất dày (`2,5–2,8 tuần`)** — thứ đã chứng minh giữ tới `+6,23 đ` ROI trong kịch bản thận trọng (`16,95%` vs `10,72%` nếu hạ `SS TP` xuống `2,0w` `[model]`).
  3. Nguyên nhân sập `SL` nặng nhất ở `trial R2` (`Tampa` chỉ giao `76,2%` làm `SL` tụt theo `[game]`) đã được phòng thủ chủ động ở `R1` chính thức bằng **`SS NL 3,9–4,2 tuần`** cho nhóm nguyên liệu chính, giúp mô hình giữ độ sẵn sàng trên `99,6%` ngay cả khi hạ reliability xuống `75%–80%` `[model]`.

---

## Phần 5. Checklist kiểm tra trong game trước khi nộp (Chỉ đọc & bấm `Calculate`)

Người thao tác trên giao diện game cần kiểm xong **đủ 6 bước sau** trước khi chốt phương án cuối:

1. **Kiểm tra phí hủy hợp đồng ở Purchasing (`3 NCC cũ`):**
   - Chọn thử chuyển từ `Laranja → Squeeze`, `L'astique → Transparant`, `Dose → C Plus Plus` và xem kỹ thông báo / điều khoản chấm dứt hợp đồng (popup hoặc bảng tóm tắt chi phí Purchasing).
   - Đối chiếu ngay ngưỡng hòa vốn `[model]`: **`L'astique` tối đa `€8.729`**, **`VitC Dose` tối đa `€30.763`**, **`Laranja` tối đa `€78.645`**, tổng 3 NCC **`€124.437`**. Nếu phí phạt riêng `L'astique` cao hơn `€8.729` thì hoàn nguyên giữ `L'astique` (chỉnh lại `PT/lot/SS` cho nó).
2. **Bấm `Calculate` trong `Negotiate` cho cả 8 hợp đồng (3 khách + 5 NCC):**
   - Kiểm tra xem `CI%` hiển thị trong game khớp với bảng `Negotiate` đã dùng chưa, đặc biệt 4 điểm nhạy: **cặp `Shelf life 68% / 65%`**, **`Payment terms 1w / 8w`**, **`Bio Mango rel 87%`** (vì `freeCap 3%`), **`C Plus Plus 90%`** (hạng `Middle`) và **`Squeeze 90%`**.
   - Xem có dòng cảnh báo màu đỏ / chặn điều khoản hay từ chối thẳng từ NCC/khách hàng nào không.
3. **Kiểm tra giới hạn `Tank yard` và `RM Inspection` trong Operations / Purchasing:**
   - Kiểm xem chuyển `Orange` sang `Squeeze` (bao bì `IBC`) và giữ `Mango/Lemon` ở `Tank` có vi phạm cảnh báo công suất bồn/kho không (nhớ giới hạn **`4 chỗ` bồn chứa nội bộ** trong tài liệu mentor `[mentor]`).
   - Đánh dấu bật **`RM Inspection = Yes`** cho **`Mango`** và **`Vitamin C`** (nếu đội thống nhất chọn `ALT1` / `ALT2` / `ALT3`).
4. **Kiểm tra nút `Select` chọn dây chuyền đóng chai trong Operations:**
   - Xác nhận đúng **`TopSpeed 1`** cho máy 1 và **`Swiss Fill 2`** cho máy 2 (`R0` đang bị ngược `TopSpeed 2`), và đúng **`4 ca`** làm việc (tránh trường hợp giao diện chỉ gõ ca mà quên bấm `Select` chuyển máy).
5. **Soi kỹ 3 bẫy gõ nhầm ô số trước khi lưu:**
   - **Đổi thứ tự hàng ở bảng điền:** Trong giao diện game cần nhìn đúng tên từng SKU vì cặp **`Orange/Mango 1L`** và **`Orange/Mango+C 1L`** ở `Supply Chain / Sales` rất dễ điền đảo hàng (`[game]`, xem [01_hien_trang_va_du_lieu.md](file:///g:/code/TFC-check/review/antigravity/01_hien_trang_va_du_lieu.md)).
   - **Dấu thập phân vs dấu phẩy:** Nhập đúng `1.450` (`1450`) hay `1.4` (`1,4 tuần`), `0.3` (`0,3 tuần`) đúng chuẩn dấu của trình duyệt/game.
   - **Tên mức bảo trì (`PM`):** Bảng phương án ghi `Low`, nhưng game/dữ liệu có thể hiển thị tên **`A little`** hoặc **`Minimal`** — đối chiếu đúng nhãn thực trên màn hình trước khi lưu (`[game]`).
6. **Xác nhận thanh `Saved` xanh ở tất cả 4 phòng ban:**
   - Kiểm tra cả 4 tab `Sales`, `Supply Chain`, `Operations`, `Purchasing` đều báo lưu thành công trước khi kết thúc vòng (chỉ đọc lại toàn bộ màn hình một lượt sau khi lưu, không bấm nộp sớm).
