# Kiểm lại bài phân tích của Gemini về Round 2 (22/12/2026)

Gemini đọc `notes/gemini_R2_tu_A_den_Z.md` rồi phản biện. Bài của Gemini là **dữ liệu để kiểm**, không phải kết luận. Từng ý dưới đây đã so với file game trong `data/official/` và chạy lại bằng model.

- Phép thử model: `npx tsx scripts/kiem-gemini-r2.ts` (gốc = bộ R2 đã nộp, số NCC thật).
- Nhãn: **[game]** chép từ file; **[model]** simulator tính; **[suy luận]** phép tính trên số game.
- Lần này **không đổi hệ số model nào**. Chưa ý nào đủ bằng chứng từ hai round.

## 1. Tóm tắt

- Gemini đúng ở cách nghĩ: phải tính **cặp quyết định**, không tính từng ô riêng. Bảng đối chứng của ta có ba chỗ đọc sai vì lỗi này.
- Ý đáng giá nhất cho R3: **Order deadline của SAVE** và **Frozen period**. Cả hai chưa từng được thử.
- Gemini sai khi giải thích nhân công kho thành phẩm, khi nói công thức biến động "không khớp tham số nào", và khi coi vài công thức hai round là luật.

## 2. Ý đúng, đã nhận

| Ý của Gemini | Kiểm bằng gì | Kết quả | Hậu quả cho R3 |
|---|---|---|---|
| Kiểm hàng và TopSpeed 1 (Narrow) đổi cùng lúc, trên đúng Pack và PET, nên không biết cái nào làm hàng bị loại tăng | Quyết định R1, R2 [game] | **Đúng.** Trước đó ta quy hết cho kiểm hàng. Info Center nói hàng lỗi bị loại trước khi vào sản xuất; Inbox R2 nói kiểm hàng không giảm tỷ lệ loại. Hai câu này chưa tách được Narrow | Muốn biết thì chỉ tắt kiểm **một** NCC. Tight rẻ hơn để thử: 9,2 chuyến so với 39,1 của PET. Nhưng thư mô tả TopSpeed 1 nói bao bì không đúng chuẩn thì máy hỏng nặng: đây là thử có rủi ro |
| PET lot 0,1 không phải "mỗi lần một xe" | Cỡ đơn R2 184.442 chai, một xe 29.160 chai [game] | **Đúng.** Mỗi lần khoảng 6,3 xe = 0,67 tuần mua. Đủ hàng PET 100 → 99,9% | Model báo +0,20 điểm (OP +€7.289), trong đó €6.212 là mức giao tăng mà game không cho thấy. Chấm lại: hòa |
| Đối chứng Heavy của SAVE bị thổi phồng | Chạy lại, cho forecast đi cùng [model] | **Đúng hướng.** Trả về Light mà giữ forecast +5% là sản xuất thừa. Forecast 0–2%: +1,75 đến +1,84 (model mới), +1,59 đến +1,61 (model cũ), không phải +2,33. Phần biến động tăng vẫn chưa trừ | Heavy SAVE vẫn lời, nhưng ít hơn bảng cũ nhiều. Gemini ước +0,7 đến +0,9 khi hứa đúng: chưa kiểm được |
| Hạ cam kết NCC phải tính cùng safety stock | Trả cả cặp về R1 [model] | **Đúng cách làm.** Cam: OP +€18.284, vốn +€12.400, ROI +0,39. Bỏ phần mức giao (model đoán) thì chỉ còn khoảng +0,1 điểm | Từ nay so cặp. Kết luận "cam hòa vốn" của Gemini hơi nặng tay, nhưng "lời lớn nhất phòng Purchasing" của ta cũng quá lời |
| Ngưỡng hứa SAVE 96% phải cao hơn 95,67% vì mức giao không chắc | Tích phân trên bảng CI, có Other 3% [suy luận] | **Đúng.** Biết chắc: 95,69%. Sai số 0,8 điểm: 95,9%. Sai số 1 điểm: 96,0%. Sai số 1,5 điểm: 96,2% | Chỉ hứa 96% khi dự báo SAVE đã khử lệch ≥ 96% |
| Đổi mức hứa kéo theo Other 3% và phải thu | Luật Other [game] | **Đúng, nhỏ.** SAVE hứa 95: OP +€28.057 thay cho +€27.164. Cộng ba khách vẫn khoảng €37 nghìn, gần 1 điểm | Bảng "nên hứa bao nhiêu" không đổi kết luận |
| Model quá trơ với safety stock thành phẩm | Trả 4 SKU về mức R1 [model] | **Nghi vấn hợp lý.** Model: SAVE +0,27 điểm. C-power PET: biến động gần như đứng (0,57 → 0,60) mà SAVE tụt 2,5 điểm sau khi cắt 2,7 → 2,0 tuần [game] | Khi quyết R3 không cắt đệm C-power PET, Mango PET, C-power 1L chỉ vì model nói rẻ |
| Một tuần đệm Orange 1L đắt hơn nhiều lần SKU nhỏ, trong khi mỗi SKU nặng gần như nhau trong mức giao của SAVE | Model gộp theo dòng đơn, khớp 6 round | **Đúng.** | Tiền đệm nên đổ vào SKU nhỏ trước |

## 3. Ý hay nhưng mới có một round, để ở mức thử nghiệm

**Biến động nhu cầu khi Heavy.** Gemini đề nghị: CV² mới = CV² gốc + Σ (tỷ trọng khách)² × σ².

| Cách tính CV R2 từ CV R1 | Sai số trung bình 6 SKU |
|---|---|
| Giữ nguyên CV (model đang làm) | 0,146 |
| Nhân tất cả × 1,27 | 0,084 |
| Công thức Gemini, σ = 0,59 | **0,066** |
| Công thức Gemini, σ tính đúng theo định nghĩa của nó (bán thêm 8,4–10%) | 0,107–0,116 |

- Dạng công thức hợp lý: giải thích được vì sao SKU 1L (SAVE chiếm hơn 80%) giật mạnh hơn PET.
- Nhưng con số 0,59 **không** phải "0 tham số" như Gemini nói. Theo chính công thức của nó, σ chỉ ra 0,26–0,31. 0,59 là số chọn cho khớp R2.
- Giữa R0 và R1, cùng mức khuyến mãi, CV từng SKU đã tự lệch tới 0,05.
- Dùng làm phép thử xấu (stress) khi quyết R3. Có thêm một round Heavy mới đưa vào mặc định.

**Order deadline của SAVE 20.00 → 17.00.** Gemini nghĩ thiếu bảng CI. Thật ra đã có, đo ở R2: mất **0,003** [game].

| Mức giao tăng mỗi giờ sớm hơn | SAVE hứa 95% | SAVE hứa 96% |
|---|---|---|
| 0,15 điểm (model) | −0,03 điểm ROI | +0,47 |
| 0,5 điểm (Gemini) | +0,48 | +1,38 |

- Ủng hộ mức lớn: cùng SKU, SAVE thấp hơn Super trung bình 1,52 điểm ở R1 và 1,83 điểm ở R2 [game]; Inbox R2 liệt kê deadline muộn là nguyên nhân mức giao thấp.
- Chống lại: vòng thử R2, LAND đổi 17.00 → 20.00 mà mức giao gần như không giảm; Dominick's đổi 12.00 → 20.00 thì tụt khoảng 2,2 điểm so với khách không đổi.
- Kết luận: mất rất ít, được có thể nhiều. **Ứng viên số một để thử ở R3**, sau khi đo lại CI R3.

**Frozen period.** Sáu round đều 3 tuần, model không tính. Info Center: dài thì mua và sản xuất ổn định, ngắn thì phản ứng nhanh khi cầu tăng đột ngột; khoảng 1–6 tuần. Gemini thấy tồn mất 2–3 tuần mới hồi sau tuần đơn lớn: hợp lý nhưng chưa chứng minh được. Đổi ô này là mua thông tin, không phải ăn chắc.

**Đổi sang nguyên pallet làm đơn dồn cục.** Đúng là R2 mọi tuần đều tròn pallet, R1 thì không [game]; Inbox R2 cũng nói trade unit lớn làm cầu biến động. Nhưng riêng phần làm tròn rất nhỏ: C-power PET, SKU ít pallet nhất, CV chỉ tăng cỡ 0,004 [suy luận]. Không đủ để đổi lại Box.

## 4. Ý sai hoặc không dùng

| Ý của Gemini | Vì sao không nhận |
|---|---|
| Ngày kho sụt 474–660 pallet là ngày tốn 66 giờ công, giải thích nhân công xuất tăng | Game có giờ công từng ngày. Ngày 70 sụt mạnh nhưng chỉ 16,1 giờ; ngày 21 là 31,5 giờ. Đỉnh 91,8 giờ rơi vào ngày 104. Cơ chế thật vẫn chưa rõ |
| Hệ số × 1,3 của giờ thời vụ là vô căn cứ, nên bỏ | Tiền thời vụ ÷ giờ vượt theo ngày ra €45,5 (R1) và €51,2 (R2) mỗi giờ ở kho thành phẩm, €74 và €61 ở kho nguyên liệu [suy luận]. Đều cao hơn €42: bỏ hệ số thì lệch thêm |
| Kho thành phẩm 1.550 chỗ rẻ hơn 1.425 khoảng €4.144 | Trên đường tồn thật chỉ tính chỗ và tràn, 1.425 rẻ nhất. Cộng công xử lý tràn 49% thì 1.500–1.550 rẻ hơn khoảng €2 nghìn, chừng 0,06 điểm. Model: 1.550 kém 0,11 điểm. Coi như hòa |
| Phí trộn = €0,02837 × lít là luật | R0 chỉ ra €0,0254 mỗi lít. Trượt |
| Tiền nước = a × lít + b × số lô | R0 nhiều lô hơn R1 mà tiền nước chỉ bằng 54%. Trượt |
| Lãi 7,5% mỗi round, €50 mỗi đơn, €10 mỗi dòng, €20.000 mỗi NCC là "luật ẩn" | Đúng số, nhưng là luật công khai trong Info Center và đã có trong model |
| Công thức mức giao trừ deadline từ mốc 12.00 làm Convi tự hụt 0,6–1,2 điểm | Model tính theo phần **thay đổi so với R0**; deadline Convi không đổi nên phần này bằng 0. Convi thấp là do mức giao SKU PET đoán thấp |

## 5. Đã sửa gì sau bài này

- Báo cáo R2: chấm lại ô PET lot (ĐÚNG → HÒA); nói lại cặp cam; thêm chỗ trùng thời điểm kiểm hàng và TopSpeed 1; ngưỡng hứa SAVE; ghi chú Heavy của SAVE.
- `notes/R3_bai_hoc_tu_R2.md` mục 8.
- Danh sách việc cho model trước R3: `notes/BAT_DAU_CHAT_MOI_R3.md` mục 10.
