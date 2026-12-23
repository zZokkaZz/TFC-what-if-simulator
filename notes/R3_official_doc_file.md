# Round 3 CHÍNH THỨC — đọc file `data/official/TFC_Official_R3.xlsx` (22/12/2026)

> File đội trích từ game 19–22/12/2026, **chưa nộp round**, mọi ô thử đã trả về như cũ. 53 tab (1 tab trống).
> **Đã nối vào model ngày 23/12** (ASSUMPTIONS 66). Số ROI ở file này là ước tính tay trước khi nối; số mới ở `notes/R3_do_phuong_an.md`.
> Nhãn: **[game]** chép từ file · **[model]** simulator tính · **[suy luận]** phép tính trên số game R2 · **[luật]** chữ trong game.
> Kiểm lại: so R3 với R2 `npx tsx scripts/so-r3-r2.ts`; ước tính ROI `npx tsx scripts/uoc-tinh-r3.ts`; test `tests/official-r3-data.test.ts`.

## 1. So với R2: cái gì đổi, cái gì không

| Hạng mục | Đã so | Kết quả |
|---|---|---|
| Quyết định đang nhập so với bộ đã nộp R2 | 29 ô Ops, 30 ô hợp đồng NCC, 108 dòng bảng so round | Trùng hết, trừ forecast |
| **Forecast 6 SKU** | 6 | **R2 nộp +5%, R3 đang 0%.** Weekly demand gốc đã tăng 6,6–7,3% |
| Bảng CI khách | 132 mức | **Không đổi mức nào** (lệch 0,00000) |
| Bảng CI NCC | 181 mức, đủ 22 NCC | **Không đổi mức nào** (lệch 0,00000) |
| Thị trường NCC | 484 ô | Không NCC mới, không ai biến mất. Khác duy nhất: 4 NCC của đội, do đội tự hạ cam kết ở R2 |
| **Dây chuyền** | 4 | **Swiss Fill 2 không còn; có TopSpeed 2**, thông số y hệt TopSpeed 1 (3.000 L/giờ, €115.000/năm, vốn €575.000). File ghi chép của đội không nhắc chỗ này |
| Máy trộn | 3 | Không đổi |
| Khách, SKU | | Không khách mới, không SKU mới |
| Số tài chính R2 chép lại trong file | 65 dòng | Khớp kết quả R2 đã lưu |

Weekly demand R3 [game]: Orange 1L 134.200 · Mango 1L 11.800 · C-power 1L 44.800 · Orange PET 177.100 · C-power PET 19.300 · Mango PET 54.900.
Đây là nhu cầu thật của R2 làm tròn trăm, tức là **đã gồm khuyến mãi Heavy của Convi và SAVE**.

## 2. Lựa chọn mới, đều đang tắt

| Phòng | Ô mới | Phí, vốn [game] | Luật |
|---|---|---|---|
| Ops | Tự thổi chai PET (Inflate PET bottles) | €140.000/năm + vốn €700.000 | Phôi bằng 1/2 giá chai, chiếm 1/10 chỗ, mua của chính NCC PET đang dùng |
| Ops | Thuê ngoài kho thành phẩm: Conventional | €1,30/pallet/ngày · nhận €1,25/pallet · xuất €3/order line · hủy €2,50/lô | Hết phí chỗ và nhân viên kho thành phẩm |
| Ops | Thuê ngoài: Automated | €1,50 · €1,00 · €2,50 | Như trên |
| Ops | Thuê ngoài: MCC, chọn 1 trong 3 đối tác | €10.000/năm + biểu phí Automated + phí chuẩn bị pallet | Phân phối giảm tối đa 5%; khách chịu tăng giá tối đa 0,5% |
| Sales | VMI với khách | €5.000/năm một dự án | Khóa Order deadline 14.00 và Pallet. CI: Super −0,0050, Convi +0,0030, SAVE −0,0060 |
| Purchasing | VMI với NCC | €5.000/năm mỗi NCC | NCC giữ tồn, giảm giá: Squeeze −0,0075; Tight, Transparant −0,0037; Bio Mango −0,0045; C Plus Plus −0,0150 |
| Purchasing | Supplier development | €60.000/năm mỗi NCC | Reliability tăng, hàng loại giảm. NCC có quyền từ chối. CI không đổi |
| Sales | Promotion horizon (mở khóa) | 0 | Convi, SAVE: Long thấp hơn Short/Middle 0,0015. Super: không đổi khi không khuyến mãi |

- Supply Chain không có ô mới. Service level type vẫn khóa. Frozen period vẫn mở, đang 3 tuần.
- Dual sourcing có từ R2, vẫn dùng được: 11 NCC, €40.000/năm mỗi NCC phụ.
- **Volume factor [luật]:** thị phần từng khách ở round sau tăng hoặc giảm tối đa 10% theo kết quả so với các đội. Phải xem lại forecast.

## 3. Đáng bao nhiêu ROI (gộp, đặt lên đúng bộ đã nộp R2)

Nền R2 [game]: Operating profit €1.089.255, Investment €3.707.169, ROI 29,38%. **1 điểm ROI = €37.072.**

| Lựa chọn | ROI | Tiền một round | Chắc tới đâu |
|---|---|---|---|
| **Thuê ngoài kho TP: Conventional** | **+0,76** | +€28.207, không cần vốn | [suy luận] Tự làm R2 €258.013; thuê ngoài €229.806. Tính theo 130 ngày làm việc như phí tràn kho của game. Nếu game tính 182 ngày lịch thì **−1,55** |
| Thuê ngoài: Automated | −0,04 | −€1.493 | [suy luận] như trên |
| Thuê ngoài: MCC | −0,18 đến +0,72 | −€6.493 đến +€26.639 | Chưa trừ phí chuẩn bị pallet (thiếu). Đầu cao cần đủ cả −5% và +0,5% |
| **Tự thổi chai PET** | **−0,09 đến +0,22** | +€217.883 đến +€231.805, nhưng Investment +€755.175 | [suy luận] Hòa vốn cần +€221.889. Lãi nhiều tiền nhưng vốn nuốt hết |
| Tự thổi chai PET mà không giảm chỗ, người kho NL | −0,59 | +€195.488 | [suy luận] Bật mà quên chỉnh kho là lỗ ROI |
| Cả Conventional và tự thổi chai | +0,54 đến +0,85 | | Không hơn Conventional đứng một mình |
| VMI Super | −0,13 đến −0,04 | | [model] |
| VMI Convi | −0,57 đến −0,16 | | [model] Deadline lùi 12.00 → 14.00 làm mức giao giảm |
| VMI SAVE | +0,79 đến khoảng +1,0 | | [model], chặn trần ở dưới. Lợi do deadline sớm hơn, **không cần VMI vẫn có** |
| VMI NCC: Squeeze | +0,05 | +€2.006 | [suy luận] chỉ phần giảm giá |
| VMI NCC: 4 NCC còn lại | −0,05 mỗi NCC | −€1.353 đến −€1.988 | [suy luận] |
| Supplier development | −0,81 đến −0,28 mỗi NCC | | [suy luận] Hết sạch hàng loại vẫn không bù nổi phí. Chưa tính lợi của giao đúng hẹn |
| Promotion horizon SAVE: Long → Middle | +0,10 | +€3.704 | [suy luận] chỉ phần giá |

**Ô cũ, nay đã đủ giá để tính:**

| Ô | ROI | Ghi chú |
|---|---|---|
| Hứa đúng mức (Super 97, Convi 98, SAVE 95) | khoảng +1,0 | [suy luận] nếu giao y như R2. Bảng CI không đổi nên số cũ vẫn dùng được |
| SAVE deadline 20.00 → 17.00 | +0,46 đến khoảng +1,2 | [model] CI −0,0030 nay đã đo [game] |
| SAVE deadline 20.00 → 14.00 | +0,86 đến khoảng +1,05 | [model] CI −0,0060 [game]. Rẻ hơn VMI €2.500 |
| Cam kết Squeeze 85 → 83 hoặc 84 | khoảng +0,1 | [model] CI −0,0140 hoặc −0,0090 |
| Orange PET interval 6 → 10 ngày | −0,24 đến −0,07 | [model] Tool của game nói rẻ hơn €5.425/năm, nhưng tool không tính hàng hủy |

- **Trần của deadline SAVE:** model có thể ra tới +1,9 hoặc +2,6, nhưng tiền phạt SAVE R2 chỉ €53.581 [game]. Trừ phần giảm giá, tối đa khoảng €46 nghìn (17.00) hoặc €39 nghìn (14.00) [suy luận]; chưa kể thưởng nếu vượt mức hứa.
- **Không cộng dồn** deadline SAVE với "hứa SAVE 95": cả hai cùng gỡ một khoản phạt.
- **Forecast, coi chừng:** để 0% ở R3 gần bằng cách nộp R2: −0,28 (model mới) hoặc −1,66 (model trước 22/12). Gõ lại +5% theo thói quen: khoảng **−1,9 điểm** ở cả hai đời model.

## 4. Cách tính hai lựa chọn lớn

**Conventional [suy luận]:** 1.268 pallet trung bình × €1,30 × 130 ngày = €214.292; nhận €13.683; xuất €1.560; hủy tối đa €271. So với R2: chỗ, tràn, người cố định, thời vụ kho thành phẩm.
Kiểm "ngày": phí tràn kho R2 tính theo 130 ngày ra €18.792, game ghi €18.656. Theo 182 ngày ra €26.308. Nên 130 ngày có cơ sở, nhưng đó là phí tràn, chưa phải phí thuê ngoài.

**Tự thổi chai PET [suy luận]:** tiền chai −€104.310; vận chuyển €154.396 → €17.699 (công thức tính lại R2 lệch €7); chỗ và tràn kho NL −€30.421 nếu 400 → 160 chỗ; nhân công −€19.249 đến −€33.170; phí module +€70.000. Investment: module €700.000, phải trả NCC giảm €64.886, tồn kho giảm một ít.
Giả định của tôi, chưa có số game: chừa 45% chỗ cho lúc kho đầy; mỗi lần nhận một xe phôi; phí vận chuyển một pallet phôi bằng một pallet chai.

## 5. Thiếu dữ liệu

**Đổi được quyết định, nên xin trước:**

1. Thuê ngoài kho: "mỗi ngày" là 130 hay 182 ngày; tính theo pallet trung bình hay lúc đầy nhất.
2. MCC: phí chuẩn bị pallet; mức giảm của từng đối tác.
3. Module thổi chai: có tốn thêm người, điện, giờ hỏng máy không; phôi có đổi phí vận chuyển một pallet không.

**Thiếu nhưng ít đổi quyết định:**

- VMI khách: dự báo, mức giao, hàng hủy tốt lên bao nhiêu.
- VMI NCC: không có ô lower / upper limit trên màn hình.
- Supplier development: reliability tăng bao nhiêu, NCC nào nhận.
- Interval tool mới chạy cho TopSpeed 1; chưa thử tách SKU sang máy thứ hai.
- Trần forecast (dò tới +195% chưa gặp). 65 KPI chỉ có tên. Video trong thư chưa xem.
- Terminate hợp đồng: thư nói không mất phí, Info Center nói hợp đồng nhiều round thì mất.

Danh sách đã xin trong file bắt đầu thì đủ, trừ công suất và nhân công của module.

## 6. Dữ liệu trong repo

- `src/data/official/round3.json` sinh bằng `scripts/build-data-official-r3.ts` (nằm trong `npm run data`), không đọc tab inbox.
- File R3 đã soát: không có tên người thật, không có mã đội, không có ảnh.
- **`TFC_Official_R2.xlsx` (đã có trên `main` từ trước) còn tên thật thành viên** trong tab inbox và README. Repo công khai. Chờ CEO quyết có xóa không.

## 7. Đề nghị làm trước

1. Nối kho thuê ngoài và tự thổi chai PET vào model, để tính cùng lúc với tồn kho, safety stock, mức giao.
2. Tìm phương án quanh ba đòn: Conventional, mức hứa, deadline SAVE. Chạy cả hai đời model.
3. Bỏ qua supplier development, Automated, VMI Super, VMI Convi và VMI của 4 NCC nhỏ, trừ khi có số mới.
