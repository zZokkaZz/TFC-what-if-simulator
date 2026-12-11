# PHẢN BIỆN ĐỘC LẬP ROUND 1 VÒNG CHÍNH THỨC (TFC) — MỔ XẺ 22,53% & TRUY TÌM ĐỘI HẠNG 1 (28,40%)

> **Trạng thái repo khi kiểm định:** nhánh `main`, commit `fffc843` (*Merge pull request #49*). `npm run verify` xanh **576/576 test** (33/33 file test), `tsc` và `vite build` đều sạch.
> **Nguồn dữ liệu:** trích độc lập từ `data/official/TFC_Official_R1_KQ.xlsx` (47 tab) bằng script [extract_r1.ts](file:///g:/code/TFC-check/review/antigravity/scripts/extract_r1.ts) → 21 file CSV trong `review/antigravity/r1_data/`.
> **Quy ước gắn nguồn:** `[game]` = file Excel + tab + dòng/cột; `[model]` = lệnh đã chạy + kết quả; `[suy luận]` = công thức tự tính / suy luận có ghi mức chắc chắn. `1 round = 26 tuần`.

---

## TÓM TẮT 10 DÒNG CHO CẢ ĐỘI

1. **Kết quả thật Round 1 (`[game]`):** Đội mình (`Team 102`) đạt **ROI 22,53% (hạng #6)**, OP €814.120, Investment €3.613.122 — vượt dự đoán lúc nộp (`18,44%`) tới **+4,09 điểm ROI**; hạng 4 phòng: **Purchasing #5**, Supply Chain #48, Operations #50, **Sales #53**.
2. **Vì sao model lúc nộp bi quan −4,09 điểm:** Chủ yếu do đánh giá quá cao **obsolete** (`6,53%` vs game **1,90%** → mua bù & scrap dư **+€92,4k**), đánh giá quá thấp **SL đầu ra** (`95,8%` vs **96,4–99,1%** → thiếu **€40,2k** thưởng), và thổi phồng tăng ca (+€16,8k).
3. **Thắng lớn ở Purchasing & Ops nền:** Đổi 3 NCC (`Squeeze` +4,23đ, `Transparant` +1,25đ, `C Plus Plus` +0,98đ), rút interval SKU lớn (+4,46đ), cắt kho NL 1700→500 (+3,11đ), Payment terms âm −€101k (+3,16đ), và thí nghiệm **`Bio Mango High`** tự lãi ròng **+€4.231** (lỗi giảm 8,9%→1,8%) — rất may đội đã giữ lại!
4. **Thua lớn nhất ở Sales (đã bỏ rơi hạng #2–#3):** Do tin model bi quan + khóa biên `margin=1,5` trên SL thận trọng, ta chỉ dám hứa **SL 92%** trong khi giao thực **97,8% / 99,1% / 96,4%** → mất trắng nửa phần chênh CI: **−€134k đến −€162k (−3,6 đến −4,4 điểm ROI)**!
5. **Đội hạng 1 (`Team 13`, 28,40%) đạt bằng cách nào `[suy luận — CAO]`:** Không phải nhờ mua rẻ hơn ta (ta đã #5 Purchasing!), mà nhờ **Gross margin cao hơn +€224k**: giữ **4 ca + SMED + Speed + PM + Training**, dám hứa **SL 96–98%**, giữ **Shelf life 72–75%** (riêng `Super` trả gấp 3×!), và giữ **tồn TP gọn 2,2–2,6 tuần** (vs ta 3,37w).
6. **Bẫy 4 ca vs 3 ca:** Ở SL 92% thì 3 ca tưởng lời hơn (+0,52đ), nhưng khi mở SL lên 96–98% thì **4 ca thắng tuyệt đối (+1,05đ)** vì tạo thêm ~1,7đ SL giúp tăng doanh thu €130k–€150k > €100k lương ca 4.
7. **Phản biện Claude Code (`OFFICIAL_R1_ANALYSIS.md` mục 9):** Đồng ý cốt lõi (GM, SL, 4 ca, tồn TP), nhưng phát hiện 3 điểm lệch quan trọng: (a) script `hindsight` bị kẹt 1 ô `shelfLife` (phá bẫy là `fffc843` đạt ngay **28,08–28,77%**), và dòng `23,13% / 21,89%` không tái tạo được; (b) `5/5` khách deadline `20.00 pm` qua 3 backtest đều bị model đoán lạc quan `+0,76..+2,61đ` (SAVE `+1,74đ`); (c) thí nghiệm `chỉ Super 73%` rủi ro lỗ tới −1,31đ nếu luật `max()` đúng.
8. **Luật Sales cho Round 2:** Hứa SL theo công thức **khử lệch từng khách trước** (`Super −0,4đ`, `Convi 0đ`, **`SAVE −1,7đ`**) rồi trừ thêm **1,0–1,5đ** (mục tiêu trượt 15–25% thay vì 33%); nâng Shelf life lên **`Super 74% / Convi 72% / SAVE 72%`** (hoặc `72/72/72%` không thể lỗ); giữ Payment term **1 tuần**.
9. **Việc ngay cho Ops / SC / Pur ở R2:** Tăng **`SS Vitamin C` lên 5,0w** (R1 hết hàng 7 ngày, avail 98,1%), kiểm nâng `Squeeze` cam kết (`rel` thật chỉ 78%) & `C Plus Plus` lên `High` (lỗi 7,4%), cắt tồn TP về `2,4–2,7w`, thu kho NL về `400–430` chỗ, và cẩn trọng 4 tính năng **mới mở R2** (`Forecasting`, `Promotion`, `Category management`, `Mixers & Lines`).
10. **Model `fffc843` khớp tổng nhưng lệch dòng (cần sửa P0–P1):** Thưởng SAVE `+€40,9k` bù cho Scrap `+€16,5k` & COGS `+€23,6k`; Energy `+€18,7k` bù cho Water `−€15,5k` (Water tỷ lệ 1-1 với rửa máy trộn!); `Inv–Stock` cao `+€43,2k` do `repriceStock` bỏ qua giảm chi phí sản xuất TP (+€29,8k) và Orange làm tròn 60kL (+€23k).

---

## 0b. TỰ CHẤM BÀI CŨ (ĐỐI CHIẾU DỰ ĐOÁN LÚC NỘP VỚI KẾT QUẢ THẬT ROUND 1)

> **Nguyên tắc:** Mọi con số và khuyến nghị tôi đưa ra ở các lượt kiểm định trước (`review/antigravity2/C_toi_uu.md`, `D_kpi.md`, commit `616c08a`/`ff7b3ad`) chỉ là **DỰ ĐOÁN LÚC NỘP**. Bảng dưới chấm thẳng tay từng dự đoán bằng kết quả thật `[game]` (`data/official/TFC_Official_R1_KQ.xlsx`).

### 0b.1. Bảng chấm toàn bộ dự đoán & khuyến nghị cũ

| Hạng mục / Khuyến nghị cũ | Dự đoán của tôi lúc nộp | Kết quả thật `[game]` | Đúng / Sai | Lệch bao nhiêu |
|---|---|---|---|---|
| **ROI phương án chốt** | **18,44%** *(thận trọng 16,92%)* | **22,53%** (`R1_Finance` R3) | **Sai (quá bi quan)** | **−4,09 điểm** (−€142k OP) |
| **Operating profit / Investment** | €672.152 / €3.645.351 | **€814.120 / €3.613.122** (`R1_Finance` R71–72) | **Sai** | OP **−€141.968**; Inv **+€32.229** |
| **SL outbound order lines (tổng)** | **95,90%** | **97,81%** (`R1_Results_benchmark` R12) | **Sai (bi quan)** | **−1,91 điểm** |
| **SL từng khách (Super / Convi / SAVE)** | 95,9% / 95,8% / 95,9% | **97,8% / 99,1% / 96,4%** (`R1_Sales_customer`) | **Sai (bi quan mạnh ở Convi/Super)** | −1,9 / **−3,3** / −0,5 điểm |
| **Obsolete products (%)** | **6,53%** *(4,1%–8,4% tùy SKU)* | **1,90%** *(0,6%–8,3%)* (`R1_Results_benchmark` R10) | **Sai nặng** | **+4,63 điểm** (gấp **3,4 lần** thật!) |
| **Production plan adherence** | **90,28%** | **93,98%** (`R1_Results_benchmark` R7) | **Sai (bi quan)** | **−3,70 điểm** |
| **Capacity loss production** | **11,84%** *(chg 6,9% + brk+PM 5,0%)* | **11,00%** *(chg 6,6% + brk 4,4%)* (`R1_Ops_mixing_bottling`) | **Gần đúng** | +0,84 điểm |
| **Flex labor kho TP (`fgNoShrink` cảnh báo)** | **0,74 FTE** (€32,4k); cảnh báo `w=0` có thể >1,2 FTE / €59k | **0,58 FTE** / **€25.489** (`R1_Results_benchmark` R6, `R1_Finance` R56) | **Sai (cảnh báo quá lo)** | +0,16 FTE (+€6,9k); cảnh báo `fgNoShrink` lệch +€33,5k |
| **Overflow kho NL (cảnh báo bỏ `×0,19`)** | **1,82%** (€2.962); cảnh báo bỏ `×0,19` tăng 5× (~€13k) | **1,72%** / **€2.225** (`R1_Results_benchmark` R14, `R1_Finance` R43) | **Số chính ĐÚNG; cảnh báo SAI** | +0,10 điểm (+€737); hệ số `×0,19` khớp sát thật |
| **Delivery reliability NCC (tổng)** | **85,25%** *(Tight 81,8 / Trans 87,8 / Squeeze 82,8 / Bio 93,5 / C++ 84,8)* | **83,56%** *(Tight **80,6** / Trans **89,3** / Squeeze **78,0** / Bio **96,7** / C++ **87,2**)* | **Sai lệch chiều từng NCC** | Tổng +1,69đ; **Squeeze lệch +4,8đ** (do free cap 5%), **Bio Mango lệch −3,2đ** |
| **Rejection components (%)** | **3,19%** *(suy luận nếu E6 tác dụng sẽ ~2,2–2,4%)* | **2,05%** *(Mango **1,8%** vs R0 8,9%!)* (`R1_Pur_supplier`) | **Model sai; suy luận ĐÚNG** | Model +1,14đ; suy luận gần đúng (+0,2đ) |
| **Availability components (%)** | **99,9%** *(VitC 99,7%)* | **99,75%** *(VitC **98,1%**, 7 ngày hết tồn; Orange 99,7%)* | **Gần đúng** *(bỏ sót VitC)* | +0,15đ (VitC lệch +1,6đ) |
| **Stock TP / Stock NL (tuần)** | **3,14w** / **3,99w** | **3,37w** / **3,37w** (`R1_Results_benchmark` R15–16) | **Lệch vừa** | TP −0,23w; NL **+0,62w** (Orange 4,6w vs 3,7w) |
| **Shelf life customer (%)** | Suy luận **82–86%** | **83,33%** *(82,2 / 83,4 / 83,7%)* (`R1_Results_benchmark` R11) | **Đúng** | Trong khoảng dự đoán |
| **Phát hiện trần phạt 0,30 CI & sửa FTL (`C1`)** | Trần phạt 0,30; đổi PET sang `Transparant` | Transparant tiết kiệm **€31k–€38k** (`+0,75–1,25đ ROI`), vận chuyển lệch chỉ 1,2% | **ĐÚNG XUẤT SẮC** | Khớp sát |
| **Khuyến nghị hứa SL 92/92/92% (lo 93%, bàn SAVE 91%)** | Giữ 92% cả 3 khách; loại 93% vì vi phạm `margin=1,5` | Game đạt **97,8 / 99,1 / 96,4%** → mất trắng nửa chênh CI | **SAI NẶNG NHẤT** | Mất **€112k–€162k** (**+3,06 đến +4,43đ ROI**) |
| **Kết luận shelf life 68% là đỉnh thật** | 68/68/68% tối ưu, nâng lên 72–75% lỗ obsolete | Obsolete thực tế chỉ **1,9%**, hàng giao tươi **83,3%** | **SAI (bị model obsolete đánh lừa)** | Bỏ lỡ cơ hội thử 72–75% (+€25k–€50k CI tiềm năng) |
| **Khuyến nghị `PA1` bỏ thí nghiệm E3b + E6 (`Bio Mango`)** | Bỏ Mango `High` + `98%` lời +0,17đ ROI; tin `reliabilityRaiseFactor = 0` | Mango `High` giảm lỗi `8,9%→1,8%` **LÃI RÒNG +€4.231 (+0,10đ)**; `98%` nâng rel `93,5→96,7%` **bác bỏ `raiseFactor = 0`** | **SAI CẢ HAI** | Rất may đội đã **từ chối** bỏ E3b+E6! |
| **Khuyến nghị `Squeeze 88% + Orange SS 4,0`** | Lời +0,08đ mọi kịch bản | Orange avail **99,7%**, tiết kiệm CI | **ĐÚNG** | Đội áp dụng, lãi ròng +€1,2k (+0,05đ) |
| **Khuyến nghị `PET Transparant 95% + SS 1,2 + rm 449`** | Lãi +0,10đ, an toàn nếu Trans ≥ 70% | Trans giao **89,3%**, PET avail **100%**, kho NL TB **332/500** | **ĐÚNG HƯỚNG** | Đội bỏ do lo Trans 60% → giữ 500 chỗ hơi dư (~€5k) |
| **Cảnh báo Payment terms sàn 0 & Thưởng phẳng** | Lo Payment terms bị kẹt 0 (−0,8đ); giữ thưởng `½` | Game Payment terms **−€101.116**, Interest **−€7.584**; thưởng thật **`0,498 × ΔCI`** | **Thưởng ½ ĐÚNG; sàn 0 SAI** | Xác nhận tiền lãi âm & thưởng ½ |
| **Đề xuất 12 KPI (đổi `MAPE` → `Overflow RM`, bỏ `Bias`)** | 12 KPI khác 0, phủ giả định nặng nhất | Đội chọn đúng 12/12 KPI; cả 12 đều cho benchmark hữu ích (0 KPI vô dụng) | **ĐÚNG** | 12/12 có ích cho R2 |

### 0b.2. Phân tích từng chỗ sai: vì sao sai & đã đẩy đội mất bao nhiêu tiền

1. **Sai lầm đắt giá nhất — Khuyên hứa SL 92/92/92% (thậm chí cân nhắc SAVE 91%):**
   - *Vì sao sai:* Tin tuyệt đối vào **2 mắt xích bi quan chồng nhau** của model cũ (`ff7b3ad`): (a) `capacitySlopeB` dạng cũ (`0,5`) chỉ cho SL đạt `95,8–95,9%` khi adherence lên 90,3% (trong khi thực tế game vọt lên `96,4% / 97,8% / 99,1%`), và (b) đặt cứng bộ lọc `safe=1 margin=1.5` tính từ **SL thận trọng `93,7%`** (tức `capacitySlopeC = 0,25` — quá bi quan thêm 1 lớp nữa!). Kết quả là bộ tối ưu tự khóa cứng trần hứa ở `92%`!
   - *Đẩy đội tới quyết định sai:* Hứa `92/92/92%` thay vì `95–97%`. Theo luật game (`thưởng = ½ ΔCI`), hứa thấp hơn thực tế khiến đội bị **cắt mất 50% phần giá bán tăng thêm**.
   - *Thiệt hại định lượng (neo số game thật, không dùng model `[suy luận]`):* So với mức hứa an toàn không bị phạt **`95/95/95%`**, đội mất **€111.898 doanh thu (+3,06 điểm ROI → 25,59%)**; so với **`96/96/96%`** mất **€134.366 (+3,67 điểm → 26,20%)**; so với **`97/98/96%`** (cả 3 khách vẫn không phạt) mất **€150.517 (+4,11 điểm → 26,64%, vượt lên hạng 2–3 toàn giải!)**.

2. **Sai lầm thứ hai — Khẳng định `shelf life 68%` là tối ưu thật:**
   - *Vì sao sai:* Model cũ giữ `obsoleteSpreadIntervalExp = 0` nên dù đã rút `production interval` từ 15 ngày xuống `4 / 6 / 8 / 10` ngày, model vẫn báo obsolete **6,53%** (so với game thật chỉ **1,90%**!). Với obsolete bị thổi phồng gấp 3,4 lần, mỗi khi quét tăng `shelf life` lên 72–75%, model báo hủy hàng tăng vọt nên "chứng minh" 68% là đỉnh!
   - *Đẩy đội tới quyết định sai:* Hạ `shelf life` từ 75% (R0) xuống tận **68%** cả 3 khách (hy sinh ~2–4% CI), trong khi hàng giao thực tế đạt độ tươi **82,2%–83,7%** (`R1_Sales_customer`) — thừa biên tới **14–16 điểm**!
   - *Thiệt hại định lượng:* Khó tách chính xác hoàn toàn (cần biết độ cong obsolete thật khi tăng shelf life — xem Phần 3 & 4), ước lượng sơ bộ nếu giữ 72–75% có thể thu thêm **+€30k–€70k** (+0,8 đến +1,9 điểm ROI `[suy luận]`).

3. **Sai lầm thứ ba — Khuyên bỏ thí nghiệm E6 (`Mango High`) & E3b (`Bio Mango 98%`) ở `PA1`:**
   - *Vì sao sai:* Quá tin vào số `model` ở những chỗ **model chưa mô hình** (`rejection` không đổi khi đổi `quality`, và `reliabilityRaiseFactor = 0` không có dữ liệu). Trong báo cáo cũ, thấy `PA1` tăng `+0,17 điểm` trên giấy liền xếp `PA1` lên #1!
   - *Thiệt hại tiềm ẩn nếu đội nghe theo `PA1`:* Mất **+€4.231 lợi nhuận thật** (`+0,10 điểm ROI` vì Mango `High` giảm lỗi từ 8,9% xuống 1,8%, tiết kiệm ~€9k tiền mua NL bù lỗi so với ~€4,8k tiền CI tăng thêm) VÀ mất luôn bằng chứng bác bỏ `reliabilityRaiseFactor = 0` cho Round 2!

4. **Sai lầm thứ tư — Quá lo cho các kịch bản phòng thủ giả định (`fgNoShrink`, `overflow NL thô ×0,19`, `Payment terms sàn 0`, `slope01`):**
   - *Vì sao sai:* Dùng `worst` trong 20 giả định lật (mà biến thể xấu nhất `slope01` có độ dốc SL gần như bằng 0!) làm hàm mục tiêu chính (`obj=robust`), vô tình **đặt trọng số tuyệt đối lên kịch bản cực đoan không có cơ sở thực nghiệm**.
   - *Hậu quả:* Hy sinh cơ hội tăng giá bán (SL, shelf life) và phải ôm 4 ca dư tới **35,8 giờ nhàn rỗi/tuần** (`24,9%` công suất dây chuyền!) cộng tồn TP dày `3,37 tuần` (đội top chỉ `2,14 tuần`).

### 0b.3. Ba thói quen phân tích CẦN BỎ và ba thói quen CẦN GIỮ

**3 thói quen CẦN BỎ:**
1. **Lấy kịch bản cực đoan nhất (`worst` / `slope01` / `margin 1,5 trên SL thận trọng`) làm tường cứng chặn quyết định:** Ghép hai lớp thận trọng nối tiếp (`capacitySlopeC` × `margin 1,5`) làm đội mất tới **3–4 điểm ROI** ở ô SL hứa. Thay vào đó phải tối ưu theo **kỳ vọng có xác suất** (tính rõ rủi ro đuôi thay vì cấm tuyệt đối).
2. **Tối ưu "chấm điểm" trên các ô mà model chưa mô hình:** Khuyên bỏ `Mango High` vì model không mô hình tác dụng giảm lỗi của `quality`, hoặc tin `reliabilityRaiseFactor = 0` chỉ từ câu chữ Info Center. Mọi ô model để hệ số = 0 phải gắn nhãn **"chưa mô hình — không được tối ưu bằng model"**.
3. **Tin vào xu hướng tối ưu cục bộ khi 1 sai số gốc (obsolete 6,5% vs 1,9%) chưa được kiểm chứng ngoài mẫu:** Quét đồng bộ 3 khách `shelf life` vẫn cho kết quả sai nếu hàm mục tiêu `obsolete` bên dưới bị lệch 3,4 lần.

**3 thói quen CẦN GIỮ:**
1. **Tự kiểm tra toán học bằng số game gốc trước khi tin model:** Cách kiểm này đã phát hiện đúng **trần phạt 0,30 CI** (từ 6 chữ số của SAVE R0) và **lỗi phí vận chuyển FTL (`C1`)**, giúp đội đổi PET sang `Transparant` lãi ngay **+€31k–€38k**.
2. **Chủ động thiết kế thí nghiệm rẻ và chọn 12 KPI đo đúng mắt xích mù của model:** Bộ 12 KPI giữ lại đã cho đủ dữ liệu benchmark 80% các đội ở mọi chỉ số quan trọng (obsolete, shelf life, SL, adherence, flex kho TP, overflow kho NL) mà không lãng phí 1 ô nào.
3. **Tìm nước đi ghép đa ô & kiểm chứng lợi ảo (`intakeDays`, `Squeeze 88% + SS 4,0`):** Không chạy mù bộ tối ưu có sẵn; tách riêng phần lợi thật và phần nghi lợi ảo để đội ra quyết định sáng suốt.

---

## 1. TỰ TRÍCH DỮ LIỆU & KIỂM NHẤT QUÁN

### 1.1. Dữ liệu đã xuất từ Excel gốc
Chạy lệnh `OFFICIAL=1 npx tsx review/antigravity/scripts/extract_r1.ts` đọc trực tiếp `data/official/TFC_Official_R1_KQ.xlsx` và xuất 21 file CSV vào `review/antigravity/r1_data/`:
- Tài chính & xếp hạng: `pnl_r1_r0.csv` (`R1_Finance`), `ranking.csv` (`R1_Ranking`), `benchmark_kpis.csv` (`R1_Results_benchmark`), `kpis_history.csv` (`R1_KPI`).
- Khách hàng & thành phẩm: `customers.csv` (`R1_Sales_customer`), `customer_product.csv` (`R1_Sales_customer_product`), `products_sc.csv` (`R1_SC_product`), `products_sales.csv` (`R1_Sales_product`).
- Mua hàng & nguyên liệu: `suppliers.csv` (`R1_Pur_supplier`), `components_pur.csv` (`R1_Pur_component`), `components_sc.csv` (`R1_SC_component`).
- Vận hành & chuỗi ngày/tuần: `ops_mixing_bottling.csv` (`R1_Ops_mixing_bottling`), `ops_warehousing.csv` (`R1_Ops_warehousing`), `ops_warehousing_daily.csv` (`R1_Ops_warehousing_daily`), `sc_daily.csv` (`R1_SC_daily`), `sc_weekly_demand.csv` (`R1_SC_weekly_demand`).
- Quyết định đã nộp & Inbox: `decisions_pur.csv`, `decisions_ops.csv`, `decisions_sales.csv`, `decisions_sc.csv`, `inbox.csv`.

### 1.2. Tóm tắt số thực tế Round 1 `[game]`
- **Xếp hạng (`TFC_Official_R1_KQ.xlsx`, tab `R1_Ranking`, dòng 3–39):** Đội mình (`Team 102`) đạt **ROI 22,53%**, đứng **hạng 6**. Top 5: #1 `Team 13` **28,40%**, #2 `Team 69` **26,91%**, #3 `Team 113` **26,21%**, #4 `11 Percent` **24,70%**, #5 `Team 59` **22,81%**. Hạng 4 phòng của đội: **Purchasing #5**, **Supply Chain #48**, **Operations #50**, **Sales #53**.
- **Tài chính chính (`R1_Finance`, dòng 3–76):**
  - `Realized revenue`: **€3.910.431** (R0: €2.664.023) = `Contracted sales` **€3.739.445** (`Super €742.137`, `Convi €893.849`, `SAVE €2.103.459`) + `Bonus SL` **+€170.986** (`Super +€34.153`, `Convi +€60.895`, `SAVE +€75.938`).
  - `COGS`: **€1.896.193** = `Purchase value` **€1.221.217** (`Tight €126.935`, `Transparant €331.408`, `Squeeze €588.585`, `Bio Mango €119.150`, `C Plus Plus €55.139`) + `Production costs` **€674.976** (`Permanent €400.000`, `Flex €3.070`, `Outsourcing €1.627`, `Line fixed €50.000`, `Mixer fixed €31.250`, `Mixer variable €189.029`).
  - `Gross margin`: **€2.014.237** (R0: €409.469).
  - `Indirect cost`: **€1.200.118** (`Overhead €413.506`, `Stock costs €282.972`, `Handling €140.831`, `Admin €114.315`, `Distribution €223.076`, `Project €33.000`, `Interest −€7.584`).
  - `Operating profit`: **€814.120** (R0: −€1.034.494).
  - `Investment`: **€3.613.122** (`Fixed €2.500.000`, `Stock €401.738`, `Machines €812.500`, `Payment terms −€101.116`).
- **3 khách hàng (`R1_Sales_customer`, dòng 3–5):**
  - `Super`: hứa SL `92%` (CI `0,9319`) → đạt **97,8%** (attained CI `0,975`), attained shelf life **82,2%**, doanh thu **€776.290**.
  - `Convi`: hứa SL `92%` (CI `0,9479`) → đạt **99,1%** (attained CI `1,012`), attained shelf life **83,4%**, doanh thu **€954.744**.
  - `SAVE`: hứa SL `92%` (CI `0,9253`) → đạt **96,4%** (attained CI `0,959`), attained shelf life **83,7%**, doanh thu **€2.179.397**.
- **6 SKU (`R1_SC_product`, dòng 4–9):** SL order lines / Obsolete / Stock (tuần) / Adherence:
  - `Orange 1L`: 97,9% / 1,3% / 3,3w / 94,3%; `Mango 1L`: 93,8% / 8,3% / 3,6w / 94,2%; `C-power 1L`: 96,8% / 2,6% / 3,4w / 93,3%; `Orange PET`: 98,6% / 0,6% / 3,2w / 94,3%; `C-power PET`: 98,0% / 7,3% / 4,0w / 93,4%; `Mango PET`: 98,9% / 2,3% / 3,7w / 94,2%.
- **5 NL / NCC (`R1_Pur_supplier` + `R1_SC_component`):**
  - `Pack (Tight)`: hứa 87% → giao **80,6%**, rejection **3,5%**, transport **€7.575**, availability **100,0%**, tồn **3,5w**.
  - `PET (Transparant)`: hứa 93% → giao **89,3%**, rejection **2,8%**, transport **€137.249**, availability **100,0%**, tồn **1,6w**.
  - `Orange (Squeeze)`: hứa 88% → giao **78,0%**, rejection **0,9%**, transport **€63.924**, availability **99,7%**, tồn **3,7w**.
  - `Mango (Bio Mango)`: hứa 98% → giao **96,7%**, rejection **1,8%**, transport **€8.894**, availability **100,0%**, tồn **5,7w**.
  - `Vitamin C (C Plus Plus)`: hứa 90% → giao **87,2%**, rejection **7,4%**, transport **€2.857**, availability **98,1%** (7/131 ngày hết tồn trên `R1_SC_daily`), tồn **5,3w**.
- **Dây chuyền & Kho (`R1_Ops_mixing_bottling` + `R1_Ops_warehousing`):**
  - `Swiss Fill 1` (4 ca = 144 h/tuần khả dụng): chạy **93,0 h** (64,6%), changeover **9,5 h** (6,6%), breakdown **6,3 h** (4,4%), nhàn rỗi **35,8 h** (24,9%), tăng ca **0,4 h** (0,3%), adherence **94,0%**. `Fruitmix MQ`: cleaning **13,8%**, cỡ mẻ TB **11.022 L**.
  - Kho NL (500 chỗ, 2 FTE): dùng TB **332** (66,4%), overflow **1,7%**, giờ làm **59 h/tuần** (đỉnh ngày 47,0 h trên `R1_Ops_warehousing_daily`), flex **0,3 FTE**; Tank yard thuê ngoài **31 tank-days/tuần** (€27.627).
  - Kho TP (1.465 chỗ, 3 FTE): dùng TB **1.277** (87,1%), overflow **2,8%**, giờ làm **115 h/tuần** (đỉnh ngày 61,6 h), flex **0,6 FTE** (chính xác 0,58 FTE ở `R1_Results_benchmark`).
- **Inbox mới mở cho Round 2 (`R1_Inbox`, dòng 3–17):** 15 thư mới — mở các chức năng mới cho R2: **Forecasting** (phải tự nhập dự báo), **Mixers & Bottling lines** (thêm/bỏ máy, không phí mua bán), **Dual sourcing** (chỉ áp cho pulp, phí €40k/năm, lượng đặt = 1 tuần cầu), **Promotion pressure** (None/Light/Middle/Heavy), **Category management** (chọn SKU bán cho từng khách), và công cụ tính thử production interval. Lưu ý quan trọng: ở R1 các chức năng này chưa mở hoặc cố định, nên khi truy tìm đội top R1 ở Phần 3 cần kiểm tra phạm vi ô thật sự mở ở R1.

### 1.3. Đối chiếu Excel vs `src/data/official/round1_results.json` & `notes/round1_official_patch.json`
| Hạng mục đối chiếu | Kết quả | Chi tiết |
|---|---|---|
| 74 dòng `R1_Finance` (gồm quan hệ cha–con, R1, R0) | **Khớp 74/74 (0 lệch)** | Khớp tuyệt đối cả nhãn, cấp, cha và giá trị. |
| `customers`, `products`, `components`, `line`, `warehouses`, `ranking` | **Khớp 100% (0 lệch)** | Mọi KPI bảng báo cáo trùng khớp Excel gốc. |
| Tab `R1_KPI` vs `round1_results.json → kpis` | **PHÁT HIỆN LỆCH PARSE (70 dòng rác)** | Excel `R1_KPI` gồm 2 bảng xếp dọc: 16 dòng KPI đang tick + 69 dòng danh sách toàn bộ KPI (`True/False`). Script dựng JSON ghép chung 2 bảng → mảng `kpis` (86 phần tử) chứa **70 phần tử rác** kiểu `{"department":"Cash to cash cycle (days)","kpi":"False"}`. Không làm hỏng 16 dòng đầu nhưng là lỗi bẩn dữ liệu nên sửa. |
| 4 tab `R1_*_decisionlog` vs `apply(notes/round1_official_patch.json)` | **Khớp 100% (0 lệch)** | Kiểm đủ mọi ô Ops (gồm 5 cờ inspection), Purchasing (5 NCC × 6 điều khoản), Sales (shortage rule + 3 khách × 7 điều khoản), SC (frozen + 5 NL × 2 + 6 SKU × 2). |

### 1.4. Kiểm nhất quán toán học & công thức thưởng SL `[game]` + `[suy luận]`
1. **Tổng con = tổng (`R1_Finance`):**
   - `Contracted` = `742.137 + 893.849 + 2.103.459 = €3.739.445` (lệch `€0`); `Bonus SL` = `34.153 + 60.895 + 75.938 = €170.986` (lệch `€0`); `Realized revenue` = `€3.910.431` (lệch `€0`).
   - `COGS` = `1.221.217 + 674.976 = €1.896.193` (lệch `€0`); tổng dòng con Purchase (`€1.221.217`) và Production (`€674.976`) đều lệch `€0`.
   - `Gross margin` = `3.910.431 − 1.896.193 = €2.014.238` vs game `€2.014.237` (lệch `€1` làm tròn).
   - `Indirect cost` = tổng 7 mục cấp 2 (`€1.200.116`) vs game `€1.200.118` (lệch `−€2` làm tròn).
   - `Operating profit` = `2.014.237 − 1.200.118 = €814.119` vs game `€814.120` (lệch `−€1` làm tròn).
   - `Investment` = `2.500.000 + 401.738 + 812.500 − 101.116 = €3.613.122` (lệch `€0`).
   - `ROI` = `814.120 / 3.613.122 = 22,5323%` vs game `22,53%` (lệch `0,0023` điểm do làm tròn 2 chữ số thập phân).
2. **Kiểm công thức thưởng SL khách** (`½ × (CI_bảng(SL đạt) − CI_bảng(SL hứa)) × Contracted ÷ CI hứa`, dùng `ciTables` trong `src/data/official/round0.json`):

| Khách | SL hứa → đạt `[game]` | CI hứa `[game]` | `ΔCI_bảng` `[suy luận]` | Thưởng công thức ½ | Thưởng game `[game]` | Lệch | Tỷ lệ thưởng thật | `Attained CI` tính vs game |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Super | 92% → 97,80% | 0,9319 | +0,08640 | €34.403 | **€34.153** | +€250 | **0,4964** | 0,9751 vs 0,975 |
| Convi | 92% → 99,10% | 0,9479 | +0,12925 | €60.940 | **€60.895** | +€45 | **0,4996** | 1,0125 vs 1,012 |
| SAVE | 92% → 96,40% | 0,9253 | +0,06710 | €76.268 | **€75.938** | +€330 | **0,4978** | 0,9588 vs 0,959 |
| **Tổng** | — | — | — | **€171.611** | **€170.986** | **+€625 (0,37%)** | **0,498** | Khớp 3 chữ số |

**Kết luận Phần 1:** Dữ liệu game nhất quán tuyệt đối (lệch làm tròn ≤ €2); luật thưởng **½ × ΔCI_bảng** được xác minh với độ chính xác **99,6%** trên cả 3 khách; `notes/round1_official_patch.json` khớp 100% quyết định đã nộp. Lệch duy nhất của JSON repo là 70 phần tử rác ở mảng `kpis` trong `src/data/official/round1_results.json`.

---

## 2. MỔ XẺ ROUND 1

### 2.1. Chạy model hiện tại (`fffc843`) với bộ quyết định đã nộp
Lệnh tái hiện `[model]`:
- Số NCC ước lượng: `OFFICIAL=1 npx tsx scripts/eval.ts notes/round1_official_patch.json`
- Số NCC thật (nhập `ciGame`, `reliabilityActual`, `rejectionActual` từ Excel R1 như `tests/backtest-official-r1.test.ts`): `OFFICIAL=1 npx tsx review/antigravity/scripts/dissect_r1.ts`

| Kịch bản | ROI | Lệch ROI vs Game | Operating profit | Investment | Realized revenue | COGS | Indirect |
|---|---:|---:|---:|---:|---:|---:|---:|
| **Game thật R1 `[game]`** | **22,53%** | — | **€814.120** | **€3.613.122** | **€3.910.431** | **€1.896.193** | **€1.200.118** |
| Model mới — **NCC thật** `[model]` | **22,38%** | −0,15 điểm | €817.747 (+€3.627) | €3.653.686 (+€40.564) | €3.943.340 (+€32.909) | €1.919.796 (+€23.603) | €1.205.797 (+€5.679) |
| Model mới — **NCC ước lượng** `[model]` | **22,16%** | −0,37 điểm | €808.681 (−€5.439) | €3.650.097 (+€36.975) | €3.948.577 (+€38.146) | €1.934.091 (+€37.898) | €1.205.805 (+€5.687) |
| *Model lúc nộp (`ff7b3ad`, ước lượng)* | *18,44%* | *−4,09 điểm* | *€672.152 (−€141.968)* | *€3.645.351 (+€32.229)* | *€3.870.115 (−€40.316)* | *€1.981.337 (+€85.144)* | *€1.216.626 (+€16.508)* |

> **Cảnh báo về "khớp bù trừ":** Nhìn tổng ROI model mới (`22,38%` vs `22,53%`) tưởng rất sát (−0,15 điểm), nhưng bên dưới vẫn có nhiều dòng lớn **lệch ngược chiều tự bù nhau**: doanh thu SAVE cao hơn thật **+€40,9k**, bị bù bởi COGS cao hơn **+€23,6k** và Scrap cao hơn **+€16,5k**; Energy cao hơn **+€18,7k** bù cho Water thấp hơn **−€15,5k**!

### 2.2. Bảng P&L & Investment từng dòng: Game vs Model (số NCC thật)
Nguồn: `TFC_Official_R1_KQ.xlsx` tab `R1_Finance` `[game]` vs `dissect_r1.ts` `[model]`. Dòng **in đậm** lệch `> €10.000`.

| Dòng P&L / Investment | Game R1 `[game]` | Model (NCC thật) `[model]` | Lệch (Model − Game) | Nguyên nhân (với dòng lệch > €10k, kèm `file:dòng`) |
|---|---:|---:|---:|---|
| Contracted sales – Super | €742.137 | €742.057 | −€80 | Khớp (CI bảng 0,9318 vs game 0,9319) |
| Contracted sales – Convi | €893.849 | €893.849 | €0 | Khớp tuyệt đối |
| Contracted sales – SAVE | €2.103.459 | €2.103.459 | €0 | Khớp tuyệt đối |
| Bonus SL – Super | €34.153 | €35.972 | +€1.819 | SL Super model 98,19% vs game 97,80% (+0,39đ) |
| Bonus SL – Convi | €60.895 | €51.211 | −€9.684 | SL Convi model 98,19% vs game 99,10% (−0,91đ; Convi chỉ mua PET) |
| **Bonus SL – SAVE** | **€75.938** | **€116.793** | **+€40.855** | **`sales.ts:358–361` (`customerShortageExp = 1,4`) + `supplyChain.ts:358–366`:** model đoán SAVE `98,14%` vs game `96,40%` (+1,74đ); model không mô hình tác động trade unit **Pallet** (giao nguyên pallet dễ hụt dòng đơn hơn Box/Layer) và đoán `Mango 1L` cao hơn thật (+1,72đ OL). |
| **Realized revenue** | **€3.910.431** | **€3.943.340** | **+€32.909** | Tổng 3 khách: SAVE +€40,9k bù phần lớn bởi Convi −€9,7k. |
| Purchase – Pack (Tight) | €126.935 | €127.968 | +€1.033 | Obsolete model cao hơn → mua bù thêm ~1–2% NL |
| Purchase – PET (Transparant) | €331.408 | €336.089 | +€4.681 | Obsolete model cao hơn + phí vận chuyển model €139,0k vs €137,2k |
| Purchase – Orange (Squeeze) | €588.585 | €592.056 | +€3.471 | Obsolete model cao hơn (vận chuyển khớp sát €63,6k vs €63,9k) |
| Purchase – Mango (Bio Mango) | €119.150 | €120.701 | +€1.551 | Obsolete model cao hơn |
| Purchase – Vitamin C (C++) | €55.139 | €55.960 | +€821 | Obsolete model cao hơn |
| **Purchase value (tổng)** | **€1.221.217** | **€1.232.775** | **+€11.558** | **`simulate.ts:65–72` + `ops.ts:87` + `supplyChain.ts:378–386`:** model vẫn đoán obsolete **4,00%** vs game **1,90%** → vòng lặp bù hàng hủy bắt sản xuất & mua thừa ~2,1% lượng NL. |
| Bottling line fixed / Perm / Mixer fixed | €481.250 | €481.250 | €0 | Định mức luật cứng (`ops.ts:429–435`), khớp tuyệt đối |
| Flexible manpower (bottling) | €3.070 | €10.149 | +€7.079 | Model OT 1,4h vs game 0,4h (`ops.ts:121–124` `loadCv` đuôi chuẩn dày) |
| Outsourcing (bottling) | €1.627 | €4.744 | +€3.117 | Model outsource 0,34h vs game 0,1h (cùng nguyên nhân `ops.ts:123`) |
| Mixer variable costs | €189.029 | €190.878 | +€1.849 | Sản lượng model cao hơn ~1,6% do bù obsolete |
| **Production costs (tổng)** | **€674.976** | **€687.022** | **+€12.046** | **`ops.ts:107, 121–124, 431–436`:** tổng của Flex (+€7,1k) + Outsource (+€3,1k) + Mixer var (+€1,8k) do sản xuất bù obsolete và độ biến động `loadCv` thổi phồng đuôi tăng ca ở 4 ca. |
| **COGS (tổng)** | **€1.896.193** | **€1.919.796** | **+€23.603** | Purchase (+€11,6k) + Production (+€12,0k). |
| Gross margin | €2.014.237 | €2.023.544 | +€9.307 | Doanh thu (+€32,9k) − COGS (+€23,6k). |
| **Overhead – Energy** | **€199.884** | **€218.537** | **+€18.653** | **`finance.ts:31, 78–80`:** model giữ cứng số R0. Thực tế Energy giảm **−8,5%** khi giờ chạy dây chuyền giảm `112,1h → 93,0h` (−17%). |
| **Overhead – Water** | **€33.689** | **€18.147** | **−€15.542** | **`finance.ts:31, 78–80`:** model giữ cứng số R0. **Phát hiện mới:** Water tăng **+85,6%** (`1,856×`), khớp gần như 1-1 với tỷ lệ thời gian rửa máy trộn (`7,5% → 13,8%` = **`1,840×`**) và số mẻ (`52 → 97,9` = **`1,883×`**)! |
| Overhead – Other | €179.933 | €176.343 | −€3.590 | Giữ R0 (`finance.ts:31`); tăng nhẹ +2% (có thể do 4 ca) |
| Interest on components / products | €30.131 | €33.373 | +€3.242 | Tỷ lệ với tồn kho model cao hơn game |
| Pallet locations RM / FG | €196.500 | €196.500 | €0 | Định mức luật cứng (`ops.ts:440, 443`) |
| Overflow RM warehouse | €2.225 | €2.878 | +€653 | Khớp rất sát (1,70% game vs 1,78% model) |
| Outsourcing tank yard | €27.627 | €28.384 | +€757 | Khớp sát (31 tank-days/tuần vs 36,8 model) |
| **Overflow FG warehouse** | **€13.871** | **€2.456** | **−€11.415** | **`ops.ts:197, 283–286` (`stockDaily`):** (1) model co giãn dao động tồn TP ngày tuyến tính theo tỷ lệ cỡ mẻ `fgBatch/base` (ép dao động `Orange 1L` còn `4/15 = 0,27×` → đỉnh quá phẳng), và (2) tồn TB TP model `1.231` thấp hơn game `1.277` (do adherence model `91,1%` < game `94,0%`). |
| **Costs of scrap** | **€12.619** | **€29.153** | **+€16.534** | **`supplyChain.ts:378–386` + `finance.ts:108–111`:** obsolete model còn cao hơn gấp đôi game (`4,00%` vs `1,90%`, `obsoleteSpreadIntervalExp = 0,35` vẫn quá thấp so với `0,75`) cộng thêm mũ co giãn `scrapObsoleteElasticity = 0,7` kìm tốc độ giảm (game scrap giảm −79,1% gần khớp mức giảm obsolete −82,7% → mũ thật gần `0,9–1,0`). |
| Inbound perm / flex / RM inspection | €55.342 | €48.176 | −€7.166 | Inbound flex thấp hơn −€5,8k; **lỗi cấu trúc nhỏ:** `finance.ts` không có dòng `Raw materials inspection` (€1.362 game; model gộp giờ inspection vào `rmHours` ở `ops.ts:170` thay vì dòng chi phí riêng). |
| Outbound perm / flex | €85.489 | €89.518 | +€4.029 | Outbound flex model €29,5k vs game €25,5k (gần khớp, xác nhận `fgDailyAmplitudeWeight = 1`). |
| Admin / Distribution / Projects / Interest | €362.807 | €362.331 | −€476 | Khớp cực sát (cả `Interest` âm −€7.784 vs −€7.584!). |
| **Indirect cost (tổng)** | **€1.200.118** | **€1.205.797** | **+€5.679** | Scrap (+€16,5k) & Energy (+€18,7k) bị bù gần hết bởi Water (−€15,5k), Overflow FG (−€11,4k), Inbound (−€7,2k). |
| **OPERATING PROFIT** | **€814.120** | **€817.747** | **+€3.627** | Khớp tổng rất sát (+0,45%) nhưng do các dòng >€10k bù trừ. |
| Inv – Fixed / Machines | €3.312.500 | €3.312.500 | €0 | Khớp tuyệt đối |
| **Inv – Stock** | **€401.738** | **€444.974** | **+€43.236** | **2 lỗi rõ ràng:** (1) **`supplyChain.ts:68`** làm tròn cỡ đơn Orange Tank lên `60.000 L` (2 bồn) vs game `51.164 L` → tồn Orange model `4,60w` vs game `3,7w` (**+€23,0k**); (2) **`supplyChain.ts:471–475` (`repriceStock`)** chỉ trừ phần giảm giá vật tư BOM khỏi đơn giá tồn TP, **bỏ qua chi phí sản xuất/đơn vị giảm mạnh** (OT/outsource giảm €200k) → định giá tồn TP cao hơn thật **+€29,8k** (chỉ tính riêng `Orange 1L`: cùng 3,3w tồn mà model €106,9k vs game €93,4k!). |
| Inv – Payment terms | −€101.116 | −€103.788 | −€2.672 | Khớp rất sát! (Xác nhận công thức AR−AP và payment terms được âm). |
| **TOTAL Investment** | **€3.613.122** | **€3.653.686** | **+€40.564** | 100% do `Inv – Stock` (+€43,2k). |

### 2.3. Chấm TỪNG quyết định khác R0 của 4 phòng
Phương pháp `[model]`: chạy `dissect_r1.ts` trên model `fffc843` với **số NCC thật**, trả riêng từng ô (hoặc nhóm) về giá trị R0. `Δ = Đã nộp − Khi trả ô đó về R0` (dấu **+** = quyết định đã nộp có lợi so với R0; dấu **−** = kém hơn R0).

#### (A) Operations
| Quyết định (R0 → R1) | Lúc nộp kỳ vọng | Game cho thấy `[game]` | Chấm | ΔOP `[model]` | ΔInv `[model]` | ΔROI `[model]` |
|---|---|---|---|---:|---:|---:|
| **Shifts: 3 → 4 ca** | Cứu adherence & SL khỏi vách phạt; tốn €100k lương | Dư tới **35,8h nhàn rỗi/tuần** (24,9%), OT chỉ 0,4h | **Đúng về an toàn, nhưng HƠI THỪA ở SL 92%** *(chỉ lãi nếu hứa SL cao hơn!)* | **−€16.395** | +€11.493 | **−0,52đ** *(3 ca: 22,90%)* |
| **SMED: No → Yes** | −30% giờ đổi mã, phí €10k | Changeover chỉ 9,5h dù gần gấp đôi số mẻ (97,9 mẻ) | **ĐÚNG** | **+€16.910** | +€4.841 | **+0,43đ** |
| **Increase speed: No → Yes** | +10% tốc độ, phí €15k | Run time giảm 112,1 → 93,0h | **ĐÚNG** | **+€23.681** | +€3.642 | **+0,63đ** |
| **PM: None → A little** | Giảm 35% breakdown, chỉ tốn 1h/tuần | Breakdown (+PM) giảm mạnh 16,8 → **6,3h** | **ĐÚNG** | **+€10.772** | +€2.105 | **+0,28đ** |
| **Training: No → Yes** | Giảm 35% thời gian sửa hỏng, phí €8k | Breakdown chỉ còn 4,4% công suất | **ĐÚNG** | **+€22.737** | +€5.471 | **+0,59đ** |
| **Kho NL: 1700 → 500 chỗ** | Cắt €120k tiền thuê, overflow < 2% | Dùng TB 332 (66,4%), overflow **1,7% (€2.225)** | **ĐÚNG XUẤT SẮC** *(còn hạ thêm được ~420–450)* | **+€113.665** | €0 | **+3,11đ** |
| **Kho NL FTE: 3 → 2** | Cắt €20k lương, flex ~€8,9k | Giờ công 59h/tuần, flex 0,3 FTE (€13.980) | **ĐÚNG** | **+€14.473** | €0 | **+0,40đ** |
| **Intake time: 5 → 3 ngày** | Rút LT hiệu dụng, tăng avail NL | Avail NL 99,75%, flex kho NL ổn (€14k) | **ĐÚNG** | **+€4.647** | +€1.048 | **+0,12đ** |
| **Kho TP: 1200 → 1465 chỗ** | Giảm overflow TP từ €53k về ~€2,5k | Dùng TB 1.277 (87,1%), overflow giảm €53,2k → **€13,9k** | **ĐÚNG** *(thực tế còn giá trị hơn model báo vì game overflow €13,9k > €2,5k!)* | +€138 *(model)* / **~+€12k thật** `[suy luận]` | €0 | **+0,00đ** *(~+0,3đ thật)* |
| **Kho TP FTE: 5 → 3** | Cắt €40k lương, flex ~€32k | Giờ công 115h/tuần, flex **0,58 FTE (€25.489)** | **ĐÚNG XUẤT SẮC** | **+€17.068** | €0 | **+0,47đ** |
| **RM Inspection: Mango + VitC** | Tốn ~€730, kiểm giảm breakdown/lỗi | Phí **€1.362** (`R1_Finance` R53); VitC lỗi 7,4%, breakdown thấp | **CHƯA RÕ** *(rẻ, tác dụng chặn breakdown không tách riêng được)* | −€731 *(model chưa tính lợi)* | €0 | −0,02đ |

#### (B) Supply Chain — Thành phẩm (6 SKU) & Nguyên liệu (5 NL)
| Quyết định (R0 → R1) | Lúc nộp kỳ vọng | Game cho thấy `[game]` | Chấm | ΔOP `[model]` | ΔInv `[model]` | ΔROI `[model]` |
|---|---|---|---|---:|---:|---:|
| **Orange 1L: int 15→4d / SS 2→2,8w** | Cắt obsolete, nâng SL SKU lớn nhất | Obs `12,5% → 1,3%`, SL OL **97,9%**, tồn 3,3w | **ĐÚNG XUẤT SẮC** *(int +4,44đ, SS +0,11đ)* | **+€113.257** *(int +€155,4k; SS +€9,8k)* | −€11.829 | **+3,16đ** |
| **C-power 1L: int 15→6d / SS 2→2,5w** | Cắt obsolete, đệm SL | Obs `11,4% → 2,6%`, SL OL **96,8%**, tồn 3,4w | **Int ĐÚNG (+0,84đ); SS HƠI DÀY (−0,13đ)** | **+€19.527** *(int +€27,3k; SS −€3,0k)* | −€7.951 | **+0,58đ** |
| **Mango 1L: int 15 (giữ) / SS 2→2,2w** | Đệm nhẹ SL cho SKU bán chậm | Obs **8,3%**, SL OL **93,8%** (thấp nhất 6 SKU!), tồn 3,6w | **CHƯA TỐI ƯU** *(SS +0,2w không cứu được SL mà tăng obs)* | −€2.793 | +€643 | −0,08đ |
| **Orange PET: int 15→8d / SS 2 (giữ)** | Cắt obsolete SKU lớn #2 | Obs `9,7% → 0,6%`, SL OL **98,6%**, tồn 3,2w | **ĐÚNG XUẤT SẮC** | **+€24.525** | −€14.145 | **+0,75đ** |
| **C-power PET: int 15 (giữ) / SS 2→2,7w** | Ít đổi mã, tăng đệm SL | Obs **7,3%**, SL OL **98,0%**, tồn **4,0w** (dày nhất!) | **SS HƠI DÀY** *(4,0w tồn làm obs 7,3%)* | −€1.547 | +€1.771 | −0,05đ |
| **Mango PET: int 15→10d / SS 2→2,4w** | Cắt obsolete, tăng đệm SL | Obs `9,9% → 2,3%`, SL OL **98,9%**, tồn 3,7w | **Int ĐÚNG (+0,14đ); SS HƠI DÀY (−0,07đ)** | **+€1.800** *(int +€4,4k; SS −€1,9k)* | −€869 | **+0,05đ** |
| **RM Pack: SS 3→2,1w / lot 4→1,2w** | Giảm tồn & pallet, vẫn đủ 1 xe FTL | Avail **100%**, tồn 3,5w, 8,2 chuyến (cỡ đơn 600k = 1 FTL) | **ĐÚNG** | −€902 | −€12.271 | **+0,05đ** |
| **RM PET: SS 3→1,4w / lot 4→0,3w** | Giảm mạnh pallet PET cồng kềnh để cắt kho NL xuống 500 | Avail **100%**, tồn **1,6w**, 27,1 chuyến | **ĐÚNG XUẤT SẮC** *(chìa khóa mở kho NL 500!)* | **+€227.342** *(SS +€79k; lot +€111k)* | −€44.131 | **+6,42đ** |
| **RM Orange: SS 3→4w / lot 4→0,5w** | Bù rel Squeeze 88%, cắt bồn thuê ngoài | Avail **99,7%**, tồn 3,7w, 23,9 chuyến, tank yard €27,6k | **ĐÚNG XUẤT SẮC** *(lot +1,29đ, SS +0,02đ)* | **+€59.683** | −€11.303 | **+1,70đ** |
| **RM Mango: SS 3→4,6w / lot 4→2,6w** | Cứu avail Mango từ 95,3% (R0) lên 100% | Avail **100%** (tăng +4,7đ!), tồn 5,7w | **ĐÚNG** *(nhưng Bio Mango rel 96,7% → R2 giảm được SS)* | **+€5.631** | +€4.948 | **+0,12đ** |
| **RM Vitamin C: SS 3→4,4w / lot 4→2,1w** | Bù LT 30d của C Plus Plus | Avail **98,1%** (7 ngày hết tồn!), tồn 5,3w | **ĐÚNG NHƯNG HƠI MỎNG** *(C++ giao 87,2% + lỗi 7,4% → cần SS ~5w)* | **+€1.765** | +€356 | **+0,05đ** |

#### (C) Purchasing (Hạng #5 toàn giải!)
| Quyết định (R0 → R1) | Lúc nộp kỳ vọng | Game cho thấy `[game]` | Chấm | ΔOP `[model]` | ΔInv `[model]` | ΔROI `[model]` |
|---|---|---|---|---:|---:|---:|
| **Pack (Tight): Pallet→FTL, 92→87%, pay 4→8w** | Rẻ CI (0,9692), tiết kiệm vận chuyển & vốn | Rel 80,6% (avail 100%), mua €126,9k (R0 €140,5k) | **ĐÚNG** | **+€3.482** *(FTL +€3,6k)* | −€17.399 | **+0,20đ** |
| **PET: đổi L'astique → Transparant** *(FTL, 1d, 93%, pay 8w)* | Tiết kiệm €37k vận chuyển (nhờ sửa lỗi `C1`) | Rel **89,3%** (tốt hơn đoán 87,8%!), lỗi 2,8%, mua €331,4k (R0 €386,1k) | **ĐÚNG XUẤT SẮC** | **+€37.589** *(riêng đổi NCC: +€31,1k)* | −€38.526 | **+1,25đ** *(đổi NCC +0,75đ)* |
| **Orange: đổi Laranja → Squeeze** *(Tank, 2d, 88%, pay 8w)* | Tiết kiệm lớn nhất Purchasing (~€119k) | Rel **78,0%** (thấp hơn đoán 82,8% vì free cap 5%!), lỗi **0,9%**, mua €588,6k (R0 €731,2k) | **ĐÚNG XUẤT SẮC** *(nhưng lưu ý rel 78% cho R2!)* | **+€118.928** *(đổi NCC +€71,5k; Tank +€30,5k)* | −€197.215 | **+4,23đ** *(đổi NCC +2,42đ)* |
| **Mango (Bio Mango): Poor→High (E6), 96→98% (E3b), pay 4→8w** | Tốn ~€5,4k để làm 2 thí nghiệm | **Bất ngờ cực lớn:** lỗi giảm `8,9%→1,8%` (lãi ròng!), rel nhảy `93,5%→96,7%`, mua €119,2k (R0 €131,3k) | **ĐÚNG XUẤT SẮC** *(E6 tự lãi +€4,2k!)* | **+€4.810** *(E6 +€4,2k; E3b −€0,2k)* | −€16.113 | **+0,23đ** *(E6 +0,10đ)* |
| **Vitamin C: đổi Dose → C Plus Plus** *(Boat/IBC, 2d, 90%, pay 8w)* | CI rơi 1,219 → **0,741**, tiết kiệm ~€34k | Rel **87,2%** (tốt hơn đoán 84,8%), lỗi 7,4%, mua €55,1k (R0 €95,2k) | **ĐÚNG XUẤT SẮC** | **+€33.999** *(đổi NCC +€30,4k)* | −€7.996 | **+0,98đ** *(đổi NCC +0,84đ)* |
| **Agreed reliability (hạ 5đ ở Tight/Trans/Squeeze/C++)** | Giảm CI, chấp nhận tăng SS bù | Tight 80,6%, Trans 89,3%, Squeeze 78,0%, C++ 87,2% | **ĐÚNG** *(trừ Squeeze 78% cần cảnh giác)* | **+€4.906** *(tổng 4 NL)* | −€2.284 | **+0,16đ** |
| **Payment term NCC: R0 (4/4/4/4/6w) → 8 tuần cả 5 NCC** | Kéo Payment terms xuống âm, giảm Investment & lãi | Payment terms đạt **−€101.116**, Interest âm **−€7.584** | **ĐÚNG XUẤT SẮC** | **+€7.927** | **−€184.073** | **+1,28đ** |

#### (D) Sales (Hạng #53 toàn giải — điểm yếu lớn nhất!)
| Quyết định (R0 → R1) | Lúc nộp kỳ vọng | Game cho thấy `[game]` | Chấm | ΔOP `[model]` | ΔInv `[model]` | ΔROI `[model]` |
|---|---|---|---|---:|---:|---:|
| **SL hứa: 90% → 92% cả 3 khách** | Hứa an toàn dưới SL thận trọng 93,7%, ăn thưởng | Đạt **97,8% / 99,1% / 96,4%** → đúng hướng so với R0 (+3,39đ), nhưng **QUÁ THẤP** so với năng lực thật! | **ĐÚNG SO VỚI R0, SAI VỀ MỨC** *(mất **+3,1 đến +4,4đ ROI** so với hứa 95–98%!)* | +€125.640 *(vs R0 90%)* | +€9.721 | +3,39đ *(vs R0)* / **−3,06 đến −4,43đ** *(vs 95–98%)* |
| **Shelf life hứa: 75% → 68% cả 3 khách** | Hạ mạnh để tránh obsolete 6,5%+ | Obsolete chỉ **1,9%**, hàng giao đạt **82,2–83,7%** (dư 14–16đ!); điểm Sales tụt hạng 53 | **CHƯA RÕ / CÓ THỂ QUÁ THẤP** *(trên model hiện tại 72% đã nhỉnh hơn 68%, còn thực tế game obsolete thấp hơn model >2×!)* | +€18.159 *(model)* | −€572 | +0,50đ *(model; nhưng có nguy cơ lỗ thật nếu obs thực không tăng mạnh)* |
| **Payment term khách: 5/4/2w → 1 tuần cả 3** | Giảm mạnh AR (~€300k), kéo Investment xuống | Payment terms âm −€101k; giảm nhẹ CI nhưng lợi vốn áp đảo | **ĐÚNG XUẤT SẮC** | **+€7.111** | **−€300.513** | **+1,88đ** |

### 2.4. Năm chỗ model lúc nộp (18,44%) sai nhiều tiền nhất & quyết định sai tương ứng
Tổng chênh lệch model lúc nộp (`ff7b3ad`, ROI **18,44%**, OP €672.152, Inv €3.645.351) so với game thật (ROI **22,53%**, OP €814.120, Inv €3.613.122) là **−4,09 điểm ROI** (**−€141.968 OP** = −3,93đ; **+€32.229 Investment** = −0,16đ `[suy luận]`):

| Hạng | Dòng / Cơ chế sai ở model lúc nộp (`ff7b3ad`) | Sai số € (tác động OP/Inv) | Tác động ROI | Vì sao model cũ sai | Đẩy đội tới quyết định sai nào |
|---:|---|---:|---:|---|---|
| **1** | **Purchase value quá cao** *(€1.283,3k vs €1.221,2k)* | **+€62.127** *(OP bị kéo xuống)* | **−1,72đ** | (a) Obsolete cũ đoán **6,53%** (vs 1,90%) → ép mua bù thừa ~4,6% NL (~€49k); (b) không mô hình `Mango High` giảm lỗi `8,9→1,8%` (~€9,5k) & lỗi PET/Orange thấp hơn. | Đẩy đội **hạ shelf life xuống 68%** để sợ mua bù obsolete, và suýt **bỏ Mango High** (`PA1`). |
| **2** | **Thưởng SL khách quá thấp** *(€130,8k vs €171,0k)* | **−€40.235** *(OP bị kéo xuống)* | **−1,11đ** | `capacitySlopeB` cũ (`0,5` bão hòa mũ) chỉ đoán SL **95,8–95,9%** (thận trọng 93,7%) thay vì game **96,4 / 97,8 / 99,1%**. | **Hậu quả nặng nhất giải:** khóa trần **SL hứa ở 92%**, bỏ rơi **€112k–€162k (+3,1 đến +4,4đ ROI)**! Đồng thời ép ôm **4 ca** dư 35,8h/tuần và **tồn TP dày 3,37w**. |
| **3** | **Costs of scrap quá cao** *(€42.940 vs €12.619)* | **+€30.321** *(OP bị kéo xuống)* | **−0,84đ** | `obsoleteSpreadIntervalExp = 0` thổi phồng obsolete gấp 3,4 lần (`6,53%` vs `1,90%`) + mũ `0,7` làm scrap giảm chậm. | Cùng lỗi #1 làm đội **sợ obsolete quá mức** → hạ shelf life tận 68% và ép interval quá ngắn (tăng gấp đôi rửa máy trộn → Water tăng +€15,5k). |
| **4** | **Bottling Flex + Outsourcing quá cao** *(€21.522 vs €4.697)* | **+€16.825** *(OP bị kéo xuống)* | **−0,47đ** | Run time model 97,7h (do bù obsolete) + `loadCv` quá lớn → đoán 1,9h OT + 0,5h thuê ngoài vs game chỉ 0,4h + 0,1h. | Làm đội **không dám chọn 3 ca** (model cũ đánh tụt bi quan kết hợp của 3 ca xuống 10,43%) và tin 4 ca gần như cần thiết. |
| **5** | **Vốn tồn kho (`Inv – Stock`) quá cao** *(€447,2k vs €401,7k)* | **+€45.438 Inv** *(bù phần nào bởi PT −€13,2k)* | **−0,20đ** *(chưa kể +€3,2k lãi tồn)* | `repriceStock` bỏ qua chi phí sản xuất/đv giảm khi định giá tồn TP (+€29,8k) + làm tròn Orange lên 60.000 L (+€23k). | Ít gây quyết định sai trực tiếp hơn 4 lỗi trên, nhưng làm model **đánh giá thấp lợi ích của cắt giá vốn sản xuất** lên tồn kho TP. |

*(Lưu ý thêm: ở Overhead, `Energy` sai +€18,7k và `Water` sai −€15,5k tự bù nhau thành −€0,5k ròng nên không kéo tổng ROI, nhưng lại che giấu chi phí nước rửa máy khi rút ngắn `production interval` quá nhiều; còn `Overflow kho TP` model cũ đoán quá lạc quan €2.550 vs game €13.871 — lệch −€11,3k — làm đội đặt kho TP 1.465 hơi chật so với đỉnh ngày thực tế.)*

---

## 3. ĐỘI HẠNG 1 (`TEAM 13`) ĐẠT 28,40% BẰNG CÁCH NÀO?

> **Lưu ý nguồn & độ chắc chắn:** Game không công bố quyết định đội khác. Mọi suy diễn về `Team 13` đều là `[suy luận]`, ghi rõ độ chắc chắn (**cao / vừa / thấp**) dựa trên 3 nguồn dữ liệu thật `[game]` (`TFC_Official_R1_KQ.xlsx`): (1) Top 5 ROI & hạng 4 phòng (`R1_Ranking`), (2) dải 80% các đội của 15 KPI (`R1_Results_benchmark`), và (3) bảng CI Negotiate (`round0.json`).

### 3.1. Tách khoảng cách 22,53% → 28,40% (+5,87 điểm ROI)
- **Định lượng khoảng cách `[suy luận]` (`top_team_analysis.ts`):**
  - Nếu giữ nguyên Investment của Team 102 (€3.613.122): đạt 28,40% cần **OP = €1.026.127** → phải tăng thêm **+€212.007 OP**.
  - Không thể đạt bằng cách chỉ giảm Investment: cần giảm tới €746.502 (về €2,87M), **bất khả thi** vì `Fixed` (€2,50M) + `Machines` (€812,5k, khóa ở R1) đã là **€3.312.500**!
  - Ngay cả ở sàn Investment khả dĩ nhất R1 (~**€3,50M**: Stock giảm xuống mức tồn top `2,14w` TP + `2,89w` NL ≈ €290k; Payment terms ≈ −€105k), đội hạng 1 vẫn **BẮT BUỘC phải có OP ≈ €994k–€1.026k** (cao hơn Team 102 **+€180k đến +€212k**).
- **Manh mối quyết định từ bảng hạng phòng (`R1_Ranking` `[game]`):**
  - **Purchasing:** Team 102 đứng **hạng #5 toàn giải** (và `Delivery reliability` của ta là `83,56%`, **thấp hơn đáy dải 80% là `92,46%`**). Không có đội nào trong Top 5 ROI (`Team 13, 69, 113, 11 Percent, 59`) lọt Top 5 Purchasing! → **Độ chắc chắn CAO:** `Team 13` **không thắng ta nhờ ép CI mua hàng rẻ hơn**, mà nhiều khả năng giữ reliability cao hơn ta một chút (~92–95%) để đỡ thiếu NL.
  - **Sales:** Team 102 đứng **hạng #53** (`Contracted sales` chỉ €3,739M). Không đội Top 5 ROI nào lọt Top 5 Sales (những đội Top 5 Sales có thể đã hứa SL/shelf life quá đà hoặc payment term dài nên bị phạt/vốn đè ROI), nhưng `Team 13` chắc chắn có `Contracted sales` cao hơn ta rất nhiều (xấp xỉ €4,05M–€4,18M).
  - **Operations:** Team 102 đứng **hạng #50** (`Ops cost / Revenue = 26,7%`), trong khi `Team 113` (hạng **#3 chung cuộc 26,21%**) đứng **#1 Operations**! Ta tụt hạng Ops do mẫu số doanh thu thấp + kho TP/NL rộng.
  - **Supply Chain:** Team 102 đứng **hạng #48** (tồn TP `3,37w` vs đầu dải `2,14w`).

### 3.2. Quy đổi đủ 15 KPI đầu dải 80% đội (`R1_Results_benchmark`) ra € và điểm ROI
*(Đầu dải 80% = phân vị 90% của toàn bộ các đội trong giải; đội #1 `Team 13` thường ở sát hoặc vượt đầu dải ở các KPI chủ lực.)*

| # | KPI (`R1_Results_benchmark` `[game]`) | Team 102 | Dải 80% (đáy → **đầu tốt**) | Chênh lệch | Quy đổi ước lượng € & điểm ROI `[suy luận]` |
|---:|---|---:|---|---:|---|
| 1 | `ROI (%)` | 22,53% | −15,38% → **28,40%** | +5,87đ | Tổng khoảng cách cần giải thích (+€180k–€212k OP) |
| 2 | **`Gross margin (customer)`** | **€2.014.237** | €716.045 → **€2.237.960** | **+€223.723** | **+6,19đ ROI** — **khớp gần như 100% khoảng cách 22,53 → 28,40%!** Chứng minh khoảng cách nằm ở **Doanh thu / Lãi gộp** là chủ yếu. |
| 3 | **`Service level outbound order lines`** | 97,81% | 87,32% → **99,36%** | +1,55đ | Nếu chỉ hưởng thưởng ½ trên nền hứa 92%: +€65k (+1,8đ). Nhưng nếu **hứa sát 96–98%** để ăn đủ 100% CI thay vì ½: **+€134k–€162k (+3,6 đến +4,4đ)** ngay cả ở SL của ta, và tới **+€260k–€335k** nếu đạt 99%! |
| 4 | **`Shelf life customer (%)`** | **83,33%** *(dưới đáy dải!)* | 84,67% → **92,62%** | **+9,29đ** | Vật lý game (`R1_Sales_customer`): hạn dùng = 20 tuần (`100 ngày`) → `attained shelf life ≈ 1 − tồn TP(w)/20`. Đầu dải 92,62% tương ứng tuổi tồn ~1,5w! Cho phép hứa shelf life **72–78%** (mỗi +1% cả 3 khách = **+€16.816 = +0,47đ ROI**, riêng **Super +0,0090 CI/% gấp 3× Convi/SAVE!**). |
| 5 | **`Stock products (weeks)`** | 3,37w | 3,96w → **2,14w** | **−1,23w** | Giảm ~36,5% tồn TP → giảm ~€90k vốn tồn (−€6,8k lãi) + giảm ~400 chỗ kho TP (+€40k tiền thuê) = **+€47k OP, −€90k Inv (+1,9đ ROI)** VÀ tăng độ tươi hàng giao lên ~89%! |
| 6 | `Stock components (weeks)` | 3,37w | 5,86w → **2,89w** | −0,48w | Giảm ~€22k vốn tồn (−€1,7k lãi) + ~50 chỗ kho NL (+€5k) ≈ **+0,32đ ROI**. |
| 7 | `Flexible labor FG warehouse` | 0,58 FTE (€25,5k) | 2,90 → **0,095 FTE** (~€4,2k) | −0,48 FTE | Tối đa **+€21k (+0,59đ)** nếu giảm được đỉnh (trade unit Pallet / mẻ nhỏ) mà không thêm 1 FTE (€20k). |
| 8 | `Production plan adherence` | 93,98% | 75,40% → **97,06%** | +3,08đ | Tạo ra SL cao hơn (98,5–99,4%) → nguồn gốc của mục #3. |
| 9 | `Obsolete products (%)` | 1,90% | 42,20% → **1,57%** | −0,33đ | Rất sát top rồi! Chỉ chênh ~€2k scrap + €4k NL (**+0,17đ**). |
| 10 | `Rejection components (%)` | 2,05% | 3,49% → **1,64%** | −0,41đ | Tiết kiệm ~€4,2k tiền mua bù lỗi (**+0,12đ**). |
| 11 | `Overflow RM warehouse (%)` | 1,72% (€2,2k) | 22,04% → **0,00%** | −1,72đ | Tối đa €2,2k (**+0,06đ**), đổi lại phải thuê thêm chỗ kho → ròng ≈ 0. |
| 12 | `Capacity loss production` | 0,110 | 0,226 → **0,1059** | −0,41đ | Ta đã ở sát ngưỡng top 10% (4 ca + SMED + PM + training). |
| 13 | `Availability components (%)` | 99,75% | 97,36% → **100,00%** | +0,25đ | Chủ yếu bù 7 ngày hết Vitamin C (98,1% → 100%) → tăng nhẹ SL C-power. |
| 14 | `Delivery reliability suppliers (%)` | **83,56%** *(dưới đáy dải!)* | 92,46% → **98,66%** | −8,9đ dưới đáy | **Bằng chứng quan trọng:** ta ép giá/hạ cam kết NCC mạnh hơn 90% các đội → lợi thế của đội top KHÔNG đến từ mua rẻ hơn ta. |
| 15 | *(Khác — Overhead / Distribution)* | €413,5k / €223,1k | — | — | Phân phối cố định R1; Energy/Water chênh ít (tối đa ±€10k). |

### 3.3. Kiểm 10 giả thuyết đội top làm khác mình bằng 2 cách độc lập
Lệnh tái hiện `[model]`:
- Cách (a) neo số game (không dùng model) & Cách (b) mở rộng: `OFFICIAL=1 npx tsx review/antigravity/scripts/top_team_analysis.ts`
- Chạy `scripts/hindsight-official-r1.mts` *(bản Windows tương đương `review/antigravity/scripts/hindsight_win.mts` do file gốc bị lỗi ESM path trên Windows)*: `slip 0.015`, `slip 0.015 lockSL`, `slip 0.015 x ops`, `slip 0.015 x ops s3`.

#### (1) Kết quả 4 lượt chạy `hindsight-official-r1.mts` `[model]`
| Chế độ chạy | Main ROI | Slip 1,5đ ROI | OP / Inv | Sales (SL / Shelf life) | Ops chính | Ghi chú kỹ thuật |
|---|---:|---:|---:|---|---|---|
| Mốc đã nộp (NCC thật) | 22,38% | 20,95% | €817,7k / €3,654M | 92/92/92%, sh 68% | 4ca, RM 500, FG 1465 | — |
| `slip 0.015` | **26,74%** | **25,30%** | €972,0k / €3,635M | **96/97/96%**, sh 68% *(bị kẹt!)* | Giữ Ops nộp | Bỏ khóa SL nhảy ngay **+4,36đ**! |
| `slip 0.015 lockSL` | **23,41%** | **22,32%** | €838,8k / €3,582M | Khóa 92%, sh 70% | Giữ Ops nộp | Khóa SL ở 92% thì **kẹt trần ~23,4%** — không bao giờ tới 28,4%! |
| `slip 0.015 x ops` | **27,30%** | **25,78%** | €992,2k / €3,634M | **96/97/96%**, sh 68% *(bị kẹt!)* | **4ca**, RM 400, FG 1200 | Thu gọn kho NL/TP thêm +0,56đ |
| `slip 0.015 x ops s3` | **26,25%** | **25,12%** | €953,5k / €3,633M | **94/95/94%**, sh 68% | **3ca**, RM 400, FG 1200 | **3 ca THUA 4 ca −1,05đ** khi mở khóa SL! *(Nhưng khớp sát hạng #3 Team 113: 26,21% & Ops #1!)* |

> **Phát hiện điểm mù của `scripts/hindsight-official-r1.mts`:** Script leo đồi từng ô một nên bị **kẹt cứng `shelfLife = 68%`** (do `supplyChain.ts` lấy `max(shelfLife)` của các khách mua SKU: nâng 1 khách bị ăn hết obsolete nhưng chỉ hưởng 1/3 tiền CI!). Khi phá bẫy này bằng nước đi **đồng bộ 3 khách** trong `top_team_analysis.ts`, ROI vọt lên **28,08%–28,77%** ngay trên model `fffc843` chuẩn!

#### (2) Bảng kiểm định 10 giả thuyết (Cách a: neo game không dùng model vs Cách b: model)

| # | Giả thuyết đội top làm khác mình | Kiểm Cách (a): Neo số game, KHÔNG dùng model `[suy luận]` | Kiểm Cách (b): Model `fffc843` `[model]` | Độ chắc chắn đội #1 có làm |
|---:|---|---|---|---|
| **H1** | **Hứa SL cao hơn nhiều (96–98% thay vì 92%)** | Giữ nguyên SL thật của ta (`97,8 / 99,1 / 96,4%`): hứa `96/96/96%` → **26,15% (+3,62đ, +€134k)**; hứa `97/98/96%` → **26,59% (+4,05đ, +€150k)**; hứa `98/99/96%` → **26,90% (+4,37đ, +€162k)**. Nếu đạt SL top `99,36%` & hứa `99%`: **31,63%**! | Mở khóa SL (`hindsight slip 0.015`) vọt **+4,36đ** (`22,38 → 26,74%`); khóa SL 92% kẹt ở `23,41%`. **Đòn bẩy #1 lớn nhất!** | **RẤT CAO (gần như chắc chắn 100%)** |
| **H2** | **Hứa Shelf life cao hơn (72–78% thay vì hạ xuống 68%)** | Bảng CI game: **Super +0,0090 CI/% (+€7.167/1%, gấp 3× Convi/SAVE!)**, Convi `+0,0030` (+€2.829), SAVE `+0,0030` (+€6.820) → tổng **+€16.816 / +1% (+0,47đ ROI)**. Giữ `75%` (R0) thêm **+€118,3k (+3,23đ)** trước obsolete; hòa vốn nếu +1% shelf life tăng < **0,84% obsolete**. | Trên `fffc843` chuẩn (vẫn thổi phồng obsolete 4,0% vs 1,9%), nâng đồng bộ lên `72%` đã lãi +0,05–0,2đ (`P1`: **28,08%**). Khi chỉnh `obsExp = 0,75` cho khớp obsolete 1,9% của game, đỉnh nhảy lên **75%** (`P5`: **29,99%**, slip 1,5 vẫn **28,62%**)!! | **CAO** (đặc biệt với Super, nơi CI/shelf life gấp 3×!) |
| **H3** | **Ghép đồng thời SL cao (96–98%) + Shelf life cao (72–75%)** | SL `97/98/96%` + Shelf `75%` (nếu giữ obsolete thấp) = **+€268k → 29,79% (+7,26đ)** — thừa sức đạt 28,4% kể cả khi mua hàng kém ta một chút! | `P1` (4 ca, SL 96%, sh 72%, giữ TU/DL): **28,08%**; `P4` (SL 98%, sh 70%): **28,77%** (GM €2,241M khớp đầu dải €2,238M!); `P5` (`obsExp=0,75`, SL 96%, sh 75%): **29,99% / slip 28,62%**. | **RẤT CAO** |
| **H4** | **Payment term khách dài hơn 1 tuần để lấy CI** | Đổi 1w → 4w chỉ thêm +€23,3k doanh thu nhưng phình AR +€433k và lãi +€32,5k → **ROI tụt −2,65đ còn 19,88%**. | Tối ưu luôn khóa ở **1 tuần** cho cả 3 khách (`P1–P7`). | **THẤP (loại)** — đội top cũng đặt 1 tuần |
| **H5** | **Kéo Order deadline lên `20.00 pm` (Super/Convi)** | Thêm CI thuần **+€13.014 (+0,36đ → 22,89%)** (chưa tính rủi ro SL/giờ kho muộn do game không công bố độ lớn). | `top_team_analysis.ts`: **+0,34đ** (model chưa mô hình chi phí/rủi ro của deadline muộn → có phần lợi ảo!). | **VỪA** (tối đa đóng góp +0,2–0,3đ, không phải yếu tố chính) |
| **H6** | **Đổi Trade unit khách sang `Pallet` (Super Box→Pallet, Convi Layer→Pallet)** | Mất CI cực nhỏ **−€598 (−0,02đ)**, nhưng cắt mạnh giờ soạn hàng lẻ kho TP (giải thích 1 phần vì sao đầu dải `Flex FG` chỉ `0,095 FTE` vs ta `0,58 FTE`!). | Model cho **+0,24đ** (+€8,9k tiết kiệm thời vụ kho TP; `P3`: **28,64%**, Flex FG tụt từ 0,80 → 0,54 FTE). *(Lưu ý: tác động cỡ đơn khách lên SL chưa mô hình — cần cẩn trọng!)* | **VỪA** |
| **H7** | **Tồn TP gọn hơn (~2,1–2,6w thay vì 3,37w) + kho TP nhỏ hơn (`1100–1200`) + kho NL `350–400`** | Giảm tồn TP `3,37 → 2,14w` giảm ~€90k vốn tồn + ~€40k tiền kho/lãi ≈ **+1,8 đến +2,0đ ROI**, đồng thời nâng độ tươi hàng giao lên **89%** (khớp dải `92,62%`!). | `P1` hạ SS các SKU phụ (`1,2–1,5w`), thu kho TP `1465 → 1100`, kho NL `500 → 350` → đóng góp **+0,7 đến +1,3đ ROI**, hạ tồn TP còn `2,61w`. | **CAO** (khớp trực tiếp benchmark `Stock TP 2,14w` & `Shelf life 92,62%`) |
| **H8** | **Số ca dây chuyền: 3 ca vs 4 ca vs 5 ca** | 3 ca tiết kiệm €100k lương cố định nhưng giảm adherence/SL ~1,5–2đ; 5 ca tốn thêm €100k chỉ thêm ~0,5đ SL. | **Phát hiện then chốt:** Khi mở khóa SL, **4 ca thắng tuyệt đối** (`P1` **28,08%** vs trần 3 ca `PA Top 3` **26,95%** và 5 ca **27,32%**)! 4 ca tạo thêm ~1,7đ SL giúp hứa SL cao hơn 2 điểm (+€130k–€150k > €100k lương ca 4). | **CAO cho 4 ca** (`Team 13` 28,4%); **VỪA cho 3 ca** với `Team 113` (#3, 26,21%, Ops #1!) |
| **H9** | **Purchasing khác mình (NCC hoặc cam kết reliability cao hơn)** | Ta đã hạng **#5 Purchasing**; `reliability` cả giải ở `92,5–98,7%` (ta `83,6%`). Nếu `Team 13` cũng đổi sang Squeeze/C++/Transparant nhưng ít hạ cam kết hơn ta → chịu đắt hơn ta một chút ở Purchasing nhưng avail NL đạt **100%**. | Giữ cam kết niêm yết (không hạ 5đ) chỉ tốn **−0,18đ (−€6k)** trong model, đổi lại reliability tăng 83,6% → 90,4% và avail VitC/Orange lên 100%. | **CAO** (đội top đổi đúng các NCC rẻ nhưng không hạ reliability sâu như ta) |
| **H10** | **Promotion, Category management, đổi máy, Shortage rule** | `R0_Sales_options` & `R1_Inbox` xác nhận **Promotion, Mixers/Lines, Dual sourcing, Forecasting đều KHÓA ở R1** (chỉ mở từ R2!). `Category management` cũng là thư mới mở cho R2 (`R1_Inbox` #7). | `Shortage rule = Customer priority` cho **ΔROI = 0,00đ** (đã xác minh ở trial R1/R2). | **LOẠI (khóa ở R1)** |

### 3.4. Ráp 3 phương án "Đội hạng 1 (28,40%)" khả dĩ nhất & đối chiếu KPI đầu dải
Lệnh tái hiện `[model]`: `OFFICIAL=1 npx tsx review/antigravity/scripts/top_team_archetypes.ts` và `top_team_analysis.ts`.

| Chỉ tiêu | **Đội mình (`Team 102`) `[game]`** | **Đầu dải 80% `[game]`** | **Kịch bản A (Khả dĩ nhất — CAO): "4 ca + SL 96–98% + Shelf 72–75%" (`P1 / PA Top 1 / P5`)** | **Kịch bản B (VỪA): "4 ca + Tinh gọn TP ~2,2w + Shelf 75% + Pallet" (`P3 / PA Top 2`)** | **Kịch bản C (THẤP cho #1, CAO cho #3 Team 113): "3 ca tối ưu" (`PA Top 3`)** |
|---|---:|---:|---|---|---|
| **Quyết định lõi khác Team 102** | — | — | Giữ 4 ca & 5 NCC; **SL 96/96/96 đến 97/98/96%**, **Shelf 72–75%**, giữ TU/DL R0, kho NL 350–400 / TP 1100–1200, hạ SS SKU phụ (1,2–1,8w) | 4 ca; **SL 96/97/96%**, **Shelf 75%**, **TU Pallet** cả 3 khách, rút mạnh interval 3–12d & SS 1,2–2,2w, kho TP 1050–1100 | **3 ca**; SL 95/96/95%, Shelf 72%, giữ TU/DL R0, kho NL 400 / TP 1200 |
| **ROI model `fffc843` (chính)** | 22,53% *(game)* / 22,38% *(mod)* | **28,40%** | **27,83% – 28,08%** (`P1` 28,08%; `P4` SL 98%: **28,77%**) | **27,23% – 28,64%** (`P3`: **28,64%**) | **26,95%** *(hindsight s3: 26,25%)* |
| **ROI khi SL trượt 1,5 điểm** | 20,95% | — | **25,44% – 26,55%** (`P1`: **26,55%**) | **22,01% – 27,15%** (`P3`: **27,15%**) | **23,65%** *(s3: 25,12%)* |
| **ROI độ nhạy `obsExp=0,75`** *(khớp obs 1,9% game)* | — | — | **29,85% – 29,99%** *(slip 1,5: **27,54% – 28,62%**!)* | **29,59%** *(obs chỉ **1,40%**!)* | **29,11%** *(slip 1,5: 26,71%)* |
| **Gross margin** | €2.014k | **€2.238k** | **€2.194k – €2.257k** *(khớp cực sát €2.238k!)* | €2.123k – €2.207k | €2.172k |
| **SL order lines** | 97,81% | **99,36%** | **97,6% – 98,0%** *(game thật cao hơn model ~1–1,5đ → ~98,5–99,2%!)* | 95,9% – 97,6% | 96,1% *(thấp hơn đầu dải)* |
| **Stock TP (tuần)** | 3,37w | **2,14w** | **2,61 – 2,75w** | **2,21 – 2,58w** *(khớp sát 2,14w!)* | 2,82w |
| **Shelf life ước tính (`1−stk/20`)** | 83,33% | **92,62%** | **~86,3% – 87,0%** | **~87,1% – 88,9%** | ~85,9% |
| **Obsolete (%)** (`fffc843` / `obs0,75`) | 1,90% | **1,57%** | 4,7–5,0% / **2,5–2,9%** | 4,3–4,6% / **1,40%** *(khớp 1,57%!)* | 5,5% / 3,0% |
| **Flex kho TP (FTE)** | 0,58 | **0,095** | 0,75–0,80 *(game thật thấp hơn model ~0,15 → ~0,6)* | **0,42 – 0,54** *(nhờ Pallet)* | 0,79 |

**Kết luận Phần 3 `[suy luận — độ chắc chắn CAO]`:**
`Team 13` (28,40%) **không cần bất kỳ "mẹo ẩn" hay gian lận nào** — họ đạt **28,40%** hoàn toàn trong luật R1 bằng công thức 4 bước khớp đồng bộ với bảng benchmark:
1. **4 ca + SMED + Increase speed + PM + Training** (như ta) để kéo SL thực tế lên **98–99%**.
2. **Dám hứa SL `96–98%`** (thay vì 92% như ta) → thu thêm **+€135k–€165k** (+3,7 đến +4,5 điểm ROI).
3. **Giữ hoặc nâng nhẹ Shelf life lên `72–75%`** (đặc biệt ở `Super` với độ dốc CI gấp 3×) + **rút tồn TP gọn hơn (`2,2–2,6w`) & thu kho NL/TP** → thu thêm **+€50k–€90k** (+1,5 đến +2,5 điểm ROI) trong khi giữ obsolete ~1,5–2,5%.
4. **Purchasing đủ tốt** (chuyển sang NCC rẻ hơn + payment 8w, không nhất thiết ép reliability xuống đáy 83,6% như ta — chấp nhận hạng Purchasing thấp hơn #5 một chút để giữ availability 100%).

---

## 4. PHẢN BIỆN CLAUDE CODE (`OFFICIAL_R1_ANALYSIS.md`)

Lệnh tái hiện toàn bộ phần phản biện `[model]`: `OFFICIAL=1 npx tsx review/antigravity/scripts/critique_claude.ts`.

### 4.1. So sánh kết luận: chỗ giống, chỗ khác và ai đúng

| Chủ đề | Claude Code (`OFFICIAL_R1_ANALYSIS.md`) | Kiểm định độc lập (Antigravity) | Ai đúng & bằng chứng số |
|---|---|---|---|
| **Nguồn khoảng cách 22,53 → 28,40%** | Thắng ở **Gross margin (+€224k)** và **hứa SL quá thấp (−3,7 đến −4,4đ)**; không phải do Purchasing. | **GIỐNG HOÀN TOÀN.** | **Cả hai đúng** (`R1_Results_benchmark` GM +€223,7k; Purchasing #5, Sales #53). |
| **4 ca vs 3 ca; Payment term khách 1w** | 4 ca thắng 3 ca (~+1,05đ) khi mở SL; payment 1w tối ưu; cần cắt tồn TP. | **GIỐNG HOÀN TOÀN.** | **Cả hai đúng** (`P1` 4 ca 28,08% vs trần 3 ca 26,95%). |
| **Khả năng model hiện tại đạt 28,40% (`mục 9.3`)** | Dừng ở **27,30%** (`hindsight x ops`), phải dựa vào ẩn số `shelf life` (~1đ ngoài model) mới đủ 28,40%. | **KHÁC:** Phá bẫy leo đồi 1 ô `shelfLife` của `hindsight` → ngay `fffc843` chuẩn đạt **28,08% (`P1`, giữ TU/DL)** và **28,77% (`P4`, GM €2,241M khớp đầu dải €2,238M!)**; nếu chỉnh `obsExp=0,75` đạt **29,99% (slip 28,62%)**. | **Antigravity đúng hơn:** `scripts/hindsight-official-r1.mts` bị kẹt cục bộ 1 ô ở `shelfLife 68%`, nên Claude đánh giá thiếu ~0,8–1,4đ từ nước đi đồng bộ `shelfLife 72–75%` + gọn kho/SS NL. |
| **Số mục 9.2 (neo game) & mục 9.3 (`lockSL`)** | Mục 9.2: `96% → +134k / 26,20%`, tối ưu `97/99/96 → +160k / 26,92%`. Mục 9.3: `Giữ 92%, tối ưu SS/int → 23,13% / 21,89%`. | **PHÁT HIỆN LỆCH:** (a) Mục 9.2 dùng `ΔAR = ΔRealized/26` thay vì `ΔContracted/26` (luật `sales.ts:394`), lệch nhẹ +0,05–0,11đ (`96%` chuẩn = `26,14%`; `98%` = `24,78%` vs `24,89%`); tối ưu thật là `98/99/96` (+€161,5k). (b) Dòng **`23,13% / 21,89%` KHÔNG TÁI TẠO ĐƯỢC**: chạy đúng `hindsight lockSL` ra **`23,41% / 22,32%`** (vì script vẫn đổi `shelfLife → 70%`), còn khóa cứng `shelfLife=68%` ra **`23,08% / 21,93%`**. | **Antigravity đúng** (tái hiện bằng `critique_claude.ts`; đồng thời phát hiện `scripts/hindsight-official-r1.mts` crash trên Windows do `import(process.cwd() + '/...')`). |
| **Thí nghiệm Shelf life R2 (`mục 9.5 #3`)** | Đề xuất **chỉ nâng Super `68 → 73%`** (`73/68/68`). | **PHẢN BIỆN:** Nếu luật `max()` đúng, `73/68/68` **lỗ −€48k (−1,31đ)** trên `fffc843` và vẫn **lỗ −€21k (−0,56đ)** kể cả ở `obsExp=0,75`! Đề xuất thay bằng **`74/72/72` (`TN-H`)** hoặc **`72/72/72` (`TN-E`)**. | **Antigravity an toàn & lợi hơn** (+€26k = +0,70đ ở kịch bản xấu `obs0,75` và +€46k ở kịch bản FEFO!). |
| **Nguyên nhân dòng lệch `Water` & `Inv–Stock`** | Ghi `Energy/Water` chưa mô hình; ghi `Stock` TP cao hơn chưa rõ nguyên nhân chi tiết. | **BỔ SUNG QUAN TRỌNG:** (1) `Water` tăng `1,856×` khớp chính xác tỷ lệ rửa máy trộn (`1,840×`); (2) `Inv–Stock` TP cao hơn **+€29,8k** là lỗi trực tiếp của `repriceStock` (`supplyChain.ts:471–475`) chỉ trừ giảm giá BOM mà quên giảm chi phí sản xuất/đv; (3) `round1_results.json.kpis` dính 70 dòng rác. | **Bổ sung chứng minh bằng số.** |

### 4.2. Bảng tái tạo các con số trong `OFFICIAL_R1_ANALYSIS.md` mục 9
| Mục / Chỉ số trong bài Claude | Số Claude ghi | Số tự tính lại (`critique_claude.ts`) | Kết luận tái tạo |
|---|---:|---:|---|
| 9.1: Chênh Gross margin & ROI cộng thẳng | +224k / ~28,7% | **+€223.723 / 28,72%** | **Khớp** |
| 9.2: Neo game SL 94 / 95 / 96 / 97 / 98% | 24,85 / 25,58 / 26,20 / 26,02 / 24,89% | Theo `arReal`: **24,85 / 25,57 / 26,19 / 26,00 / 24,89%**; theo `arCont` (đúng luật `sales.ts:394`): **24,82 / 25,53 / 26,14 / 25,94 / 24,78%** | **Khớp theo `arReal`; hơi lệch `arCont` (+0,05–0,11đ)** |
| 9.2: Biết trước `97/99/96` | +160k / 26,92% | `97/99/96`: +€159,8k / 26,91% (`arReal`), 26,85% (`arCont`). Đỉnh thật **`98/99/96`**: +€161,1k / 26,94% | **Gần khớp** (bỏ sót Super 98% nhỉnh thêm +€1,3k) |
| 9.3: Đã nộp / `slip 0.015` / `x ops` / `x ops s3` | 22,38 / 26,74 / 27,30 / 26,25% *(slip: 20,95 / 25,30 / 25,78 / 25,12%)* | **22,38 / 26,74 / 27,30 / 26,25%** *(slip: **20,95 / 25,30 / 25,78 / 25,12%**)* | **Khớp tuyệt đối 4/5 dòng** |
| 9.3: **Giữ 92%, tối ưu SS TP / interval** | **23,13% / 21,89%** | `hindsight lockSL`: **23,41% / 22,32%**; khóa cả shelf 68%: **23,08% / 21,93%** | **KHÔNG TÁI TẠO ĐƯỢC** (lệch 0,05–0,43đ; có thể chạy trước commit `78f9bae` hoặc phiên bản script khác) |
| 9.4: Hạ shelf life 75→68% / Super 68→80% | −118k / +86k | **−€117.713 / +€86.008** | **Khớp tuyệt đối** |

### 4.3. Kiểm toán "quy tắc hứa SL = mức có xác suất trượt 1/3"
1. **Kiểm toán công thức liên tục (`[suy luận]`):**
   Gọi $X$ là SL đạt, $f(\cdot)$ là đường CI theo SL, $x_{\text{cap}}(p)$ là ngưỡng chạm trần phạt $0,30$ CI ($f(x_{\text{cap}}) = f(p) - 0,15$). Lấy đạo hàm kỳ vọng $\frac{d}{dp} E[\text{attCI}(p, X)]$:
   $$\frac{d}{dp} E[\text{attCI}(p)] = f'(p) \cdot \left[ +1 \cdot P(X < x_{\text{cap}}) - 1 \cdot P(x_{\text{cap}} \le X < p) + \frac{1}{2} \cdot P(X \ge p) \right]$$
   - **Độ phi tuyến $f'(p)$ tự triệt tiêu ở nghiệm liên tục!** Khi không chạm trần ($P(X < x_{\text{cap}}) = 0$) và bỏ qua AR drag: nghiệm đúng là $P(X < p^*) = 1/3$, tức $p^* = \mu - 0,431\sigma$. **Phép suy luận đại số của Claude Code ĐÚNG ở điểm này.**
   - **Tác động của trần phạt `0,30 CI`:** Khi chạm trần, nâng $p$ lại được $+1 \Delta c$ (nâng sàn $f(p) - 0,30$), đẩy xác suất trượt tối ưu tăng nhẹ lên $1/3 + \frac{4}{3}P(X < x_{\text{cap}})$. Nhưng tích phân số (`critique_claude.ts`) chứng minh ở vùng thực tế ($\mu = 96\text{–}98\%$, $\sigma = 1\text{–}2$đ), $P(X < x_{\text{cap}}) \le 0,08\%$ → **trần phạt gần như không đổi nghiệm** (chỉ tác động +0,2đ khi $\mu \le 94\%, \sigma \ge 2,5$đ).
   - **Tác động AR / Interest (Claude bỏ sót):** Hứa cao làm tăng `Contracted sales` → tăng phải thu AR và lãi 7,5% **kể cả khi bị phạt**, tạo lực cản $\approx 1,25\%$ trên $\Delta\text{Contracted}$ (ở pay 1w) → kéo $P(\text{trượt})^*$ từ $33,3\%$ xuống **$32,1\%$** (hạ $p^*$ nhẹ ~0,05–0,1đ).
2. **Mô phỏng tích phân chính xác $X \sim \mathcal{N}(\mu, \sigma^2)$ trên lưới số nguyên 1% của game (`critique_claude.ts` `[suy luận]`):**

| Khách (ở $\mu$ thật R1) | $\sigma = 1,0$đ: Tối ưu `E[€]` / `E−0,5σ` | $\sigma = 1,5$đ: Tối ưu `E[€]` / `E−0,5σ` | $\sigma = 2,0$đ: Tối ưu `E[€]` / `E−0,5σ` | Đường cong `E[ΔNet €]` (vs 92%) & rủi ro tại $\sigma = 1,5$đ |
|---|---|---|---|---|
| **Super** ($\mu = 97,8\%$) | **97% / 97%** | **97% / 96%** | **97% / 96%** | 96%: +€27k ($\sigma$ €10k, trượt 11%) · **97%: +€28k** ($\sigma$ €13k, trượt 30%) · 98%: +€27k (trượt 55%) |
| **Convi** ($\mu = 99,1\%$) | **99% / 98%** | **98% / 98%** | **98% / 97%** | 97%: +€40k ($\sigma$ €14k, trượt 8%) · **98%: +€44k** ($\sigma$ €20k, trượt 23%) · 99%: +€43k ($\sigma$ €33k, trượt 47%) |
| **SAVE** ($\mu = 96,4\%$) | **96% / 95%** | **96% / 95%** | **95% / 94%** | **95%: +€49k** ($\sigma$ €44k, trượt 17%) · **96%: +€51k** ($\sigma$ €56k, trượt 40%) · **97%: +€39k** ($\sigma$ €77k, trượt 65%!) |

**Kết luận kiểm toán quy tắc 1/3:** Đỉnh kỳ vọng **rất phẳng** quanh $\mu - 1$đ nhưng **phương sai rủi ro tăng vọt** nếu nhích thêm 1 điểm (ví dụ SAVE 95% vs 96%: chỉ kém €2k kỳ vọng nhưng giảm xác suất trượt từ 40% xuống 17% và giảm $\sigma$ từ €56k xuống €44k!). Do đó với khách chiếm 56% doanh thu như SAVE, **nên chọn vùng trượt 15–25% ($\mu_{\text{đã khử lệch}} - 1,0\text{ đến }1,5$đ)** thay vì 33%!

### 4.4. Kiểm tra lệch hệ thống SL theo khách trên CẢ 3 backtest (cùng model `fffc843`, số NCC thật)
Lệnh tái hiện `[model]`: `critique_claude.ts` mục 3 (chạy `fffc843` thống nhất cho Trial R1, Trial R2, Official R1).

| Vòng backtest | Khách | Trade unit | Order deadline | Số SKU | SL Game `[game]` | SL Model `fffc843` `[model]` | Lệch (`Model − Game`) |
|---|---|---|---|---:|---:|---:|---:|
| Trial R1 | Food & Groceries | Pallet layer | **20.00 pm** | 6 | 95,90% | 96,89% | **+0,99đ** |
| Trial R1 | LAND Market | Pallet layer | 17.00 pm | 6 | 96,70% | 97,20% | +0,50đ |
| Trial R1 | Dominick's | Pallet | 12.00 pm | 3 (PET) | 97,40% | 97,66% | +0,26đ |
| Trial R2 | Food & Groceries | **Pallet** | **20.00 pm** | 6 | 95,40% | 96,16% | **+0,76đ** |
| Trial R2 | LAND Market | **Pallet** | **20.00 pm** | 6 | 95,60% | 96,51% | **+0,91đ** |
| Trial R2 | Dominick's | Pallet layer | **20.00 pm** | 3 (PET) | 94,70% | 97,31% | **+2,61đ** *(thiếu Mango + ưu tiên cuối)* |
| Official R1 | Super | Box | 17.00 pm | 6 | 97,80% | 98,19% | +0,39đ |
| Official R1 | Convi | Pallet layer | **12.00 pm** | 3 (PET) | **99,10%** | 98,19% | **−0,91đ** |
| Official R1 | SAVE | **Pallet** | **20.00 pm** | 6 | **96,40%** | 98,14% | **+1,74đ** |

**Phát hiện lệch hệ thống RẤT RÕ RÀNG (`[suy luận — độ chắc chắn CAO]`):**
1. **Lệch theo Order deadline (`20.00 pm`):** Cả **5/5 lần** khách có deadline `20.00 pm` (F&G R1, F&G R2, LAND R2, Dom R2, SAVE R1), model đều **lạc quan hơn game từ +0,76 đến +2,61 điểm** (trung vị **+0,99đ**, trung bình **+1,40đ**)! Ngược lại, deadline `12.00 pm` luôn tốt nhất so với model (`+0,26đ` và `−0,91đ`), còn `17.00 pm` nằm đúng ở giữa (`+0,39đ` và `+0,50đ`).
2. **Lệch dương chung của `fffc843`:** **8/9 cặp khách–round** có `Model > Game` (trung bình **+0,81đ**). Vì vậy ở Round 2, **TUYỆT ĐỐI KHÔNG** áp thẳng `SL model − 0,5đ` cho SAVE! Phải trừ lệch hệ thống riêng từng khách (`SAVE −1,5 đến −1,7đ`, `Super −0,4đ`, `Convi 0đ`) **TRƯỚC** khi áp biên an toàn!

### 4.5. Mổ xẻ Shelf life & thiết kế thí nghiệm R2 an toàn
1. **Dữ liệu R0 và R1 nói gì (`R1_Sales_customer_product` vs `R0_Sales_customer_product` `[game]`):**
   - Ngay cả khi **cả 3 khách hứa CÙNG 1 mức shelf life** (`75%` ở R0; `68%` ở R1), **`Super` LUÔN nhận hàng "già" hơn `SAVE` và `Convi` trên 6/6 SKU**: ví dụ R1 `Orange 1L` Super `82,5%` vs SAVE `84,7%` (−2,2đ); `C-power 1L` Super `82,1%` vs SAVE `84,6%` (−2,5đ); `C-power PET` Super `81,1%` vs Convi `82,9%` (−1,8đ). Do `Super` đặt theo `Box` (lưu kho TB `17,4 ngày` vs SAVE `15,6 ngày`), không phải do hợp đồng shelf life khác nhau!
   - R1 không tách được luật `max(khách)` (`sales.ts:226–230`, `supplyChain.ts:192`) với luật `FEFO riêng từng khách`, vì cả 3 khách cùng hạ về 68%.
2. **Ma trận lợi/lỗ các thí nghiệm R2 (`critique_claude.ts` `[model]` + `[suy luận]`):**

| Phương án thí nghiệm R2 (so với giữ 68/68/68%) | Thế giới 1: Luật `max()` đúng (`fffc843`) | Thế giới 1b: Luật `max()` đúng (`obsExp=0,75`) | Thế giới 2: `FEFO` riêng từng khách (thuần CI) | Tách được `max()` vs `FEFO`? |
|---|---:|---:|---:|---|
| **TN-A (Claude đề xuất): `Super 73 / Convi 68 / SAVE 68`** | **−€48.013 (−1,31đ)** | **−€20.892 (−0,56đ)** | +€35.837 (+0,99đ) | Có, nhưng **rủi ro lỗ nặng** nếu `max()` đúng |
| **TN-C: `Super 68 / Convi 75 / SAVE 68`** *(chỉ 3 SKU PET)* | −€29.954 (−0,81đ) | −€26.399 (−0,71đ) | +€19.803 (+0,55đ) | Có (chỉ trên 3 SKU PET), lỗ vừa |
| **TN-E: `72 / 72 / 72%`** *(an toàn tuyệt đối)* | **+€2.120 (+0,05đ)** | **+€25.930 (+0,71đ)** | **+€67.264 (+1,86đ)** | Không tách `max/FEFO`, nhưng **KHÔNG THỂ LỖ** và đo được dốc obsolete! |
| **TN-H (KHUYẾN NGHỊ TỐT NHẤT): `Super 74 / Convi 72 / SAVE 72%`** | −€22.903 (−0,63đ) | **+€5.245 (+0,14đ)** | **+€81.599 (+2,26đ)** | **CÓ!** So chênh `attainedShelfLife(SAVE − Super)` R2 vs R1 (+2,2đ) và obsolete 1L/PET; ở `obs0,75` **vẫn lãi ròng +0,14đ**! |

**Đề xuất cho Round 2:** Chọn **`TN-H` (`Super 74% / Convi 72% / SAVE 72%`)** nếu đội muốn vừa thu tiền ngay vừa kiểm chứng `max()` vs `FEFO` (nhưng phải giữ SS TP các SKU phụ gọn `1,5–2,0w` và interval `Orange 1L 3–4d` để giữ obsolete thấp!); hoặc chọn **`TN-E` (`72/72/72%`)** nếu muốn chắc chắn không lỗ ở mọi giả định. **Không nên** chọn `TN-A` (`73/68/68`) của Claude vì rủi ro lỗ lớn hơn `TN-H` tới **+€26k (+0,70đ)** ở mọi kịch bản xấu.

---

## 5. BÀI HỌC CHO ROUND 2

### 5.1. Mười bài học lớn nhất xếp theo giá trị €

| # | Bài học | Giá trị € (điểm ROI) | Chuyện gì xảy ra ở R1 `[game]` | Vì sao | Luật hành động cho R2 (có ngưỡng số) |
|---:|---|---:|---|---|---|
| **1** | **Không hứa SL thấp hơn năng lực thực > 1,5đ** | **€135k–€165k** (+3,7–4,5đ) | Hứa 92% nhưng giao 97,8 / 99,1 / 96,4% → chỉ hưởng ½ ΔCI. | Sợ SL trượt 3–5đ do dùng `SL thận trọng − 1,5đ` (2 lớp bi quan chồng nhau). | Hứa theo công thức **khử lệch riêng từng khách**: `Super = mod − 1,0đ`, `Convi = mod − 0,5đ`, **`SAVE = mod − 2,5đ`** (làm tròn nguyên, xác suất trượt mục tiêu 15–25%). |
| **2** | **Đổi 3 NCC rẻ + chuyển FTL/Tank/IBC là trụ cột sống còn** | **€190k+** (+5,2–6,5đ) | `Squeeze` (+€119k), `Transparant` (+€38k), `C Plus Plus` (+€34k) kéo Purchasing lên #5. | CI & vận chuyển giảm mạnh; phí hủy NCC = €0 (`R1_Finance`). | Giữ 3 NCC mới nếu bảng CI R2 không đổi; với **Squeeze (rel 78%, free cap 5%)**, cân nhắc **nâng cam kết 88→90–92%** hoặc kiểm **Dual sourcing** (nhưng chỉ dùng Dual source nếu lãi > phí quản lý €40k/năm = €20k/round!). |
| **3** | **Shelf life hứa cần tương xứng độ tươi thực tế (đặc biệt Super!)** | **€65k–€118k** (+1,8–3,3đ) | Hạ 75→68% mất €118k CI, trong khi hàng giao tươi 83,3% và obsolete chỉ 1,9%. | Model cũ thổi phồng obsolete 6,5% (gấp 3,4× thật); `Super` trả +0,0090 CI/% (gấp 3×). | Nâng lên **`72/72/72%`** hoặc **`74/72/72%`** (chỉ tăng thêm khi `Stock TP ≤ 2,6w` và `obsolete < 3%`). |
| **4** | **Rút ngắn Production interval SKU lớn là "mỏ vàng" cắt obsolete** | **€150k+** (+4,4đ) | Rút `Orange 1L` 15→4d, `C-power 1L` 15→6d, `Orange PET` 15→8d giảm obsolete từ 11,0% → **1,9%**. | Chu kỳ ngắn giảm mạnh cả tuổi tồn TB lẫn độ phân tán tuổi tồn (mũ thực ~0,75). | Giữ interval ngắn **3–5 ngày** cho SKU lớn (`Orange 1L`, `Orange PET`, `C-power 1L`); kiểm **Production interval tool** R2 mới mở để căn cân bằng với chi phí nước rửa máy (+€15,5k Water!). |
| **5** | **4 ca + SMED + Speed + PM + Training là bộ đôi bắt buộc để bán SL 96–98%** | **€100k–€150k** (+3–4đ vs 3 ca khi mở SL) | Dư 35,8h/tuần nên tưởng 4 ca lãng phí, nhưng 4 ca tạo ra SL 96,4–99,1%. | Bỏ ca 4 tiết kiệm €100k nhưng tụt SL ~1,7đ → phải hạ SL hứa mất €130k–€150k doanh thu! | **Giữ 4 ca + SMED + Speed + PM A little + Training** (trừ khi R2 mở đổi sang dây chuyền nhanh hơn như `TopSpeed 1` / `Swiss Fill 2` mà tính toán 3 ca vẫn đạt adherence ≥ 93%!). |
| **6** | **Cắt tồn TP gọn (`3,37w → 2,2–2,6w`) & thu gọn kho TP/NL** | **€45k–€75k** (+1,3–2,1đ) | Tồn TP 3,37w (đầu dải 2,14w), kho NL dùng 332/500 (66,4%). | Ôm SS dày `2,2–2,8w` cho các SKU phụ (Mango 1L, C-power PET, Mango PET) làm phình kho TP & giảm độ tươi. | Hạ SS TP SKU phụ về **1,5–2,0w**, giữ `Orange 1L` **2,2–2,5w**; thu kho NL về **400–430 chỗ** (vẫn giữ biên > 1,2× 332), căn lại kho TP theo tồn mới **1.150–1.250 chỗ** (lưu ý overflow TP thật cao hơn model ~€11k nên chừa biên **1,25×**!). |
| **7** | **Payment term: Khách 1 tuần & NCC 8 tuần tạo vốn lưu động âm** | **€485k vốn** (+3,16đ ROI) | Payment terms đạt **−€101.116**, Interest âm **−€7.584** (hưởng lãi ròng!). | Game cho phép Payment terms âm và tính lãi 7,5% hai chiều. | **Khóa cứng luật vàng R2:** khách luôn **1 tuần**, NCC luôn **8 tuần** (chỉ kiểm xem NCC mới có `When ordering` bị trừ lead time không). |
| **8** | **Khách `Order deadline 20.00` & `Trade unit Pallet` bị trượt SL thật nặng hơn model** | **€30k–€50k** (tránh phạt) | `SAVE` (Pallet, 20.00) chỉ đạt **96,4%** vs model 98,1% (−1,74đ); 5/5 khách `20.00` đều trượt dưới model ở 3 backtest. | Model chưa mô hình deadline & trade unit vào SL. | Khi lập kế hoạch R2, **luôn trừ lệch −1,5 đến −1,7đ** cho SAVE (và mọi khách `20.00`), và **không vội đổi Trade unit khách sang Pallet** hay kéo deadline lên `20.00` khi chưa có bằng chứng tác động lên SL. |
| **9** | **Quality `High` ở pulp (Mango) TỰ LÃI ròng & nâng cam kết CÓ tăng reliability thật** | **€10k–€20k** (+0,3–0,5đ) | `Bio Mango High` hạ lỗi `8,9% → 1,8%` (lãi ròng **+€4.231**); nâng `96→98%` tăng rel `93,5→96,7%`. | Model bỏ qua tác động của `quality` lên `rejection` và từng giả định `raiseFactor = 0`. | Giữ `Bio Mango High` (có thể hạ cam kết về 96% nếu vẫn giữ rel ~93,5% & đủ SS); **kiểm tra `C Plus Plus` (Vitamin C) đang `Middle` lỗi 7,4% + 7 ngày hết hàng (avail 98,1%)** → nâng `SS Vitamin C` lên **5,0w** và kiểm CI nâng Vitamin C lên `High`! |
| **10** | **Kiểm soát các đòn bẩy MỚI mở ở R2 (Forecasting, Promotion, Cat.mgmt, Machines)** | **Biến động cực lớn (±5đ+)** | R1 khóa toàn bộ 4 mục này; R2 mở đồng loạt (`R1_Inbox` #1, #2, #4, #6, #7). | Nhập sai Forecast (nhất là **Bias**) làm tồn/obsolete nổ tung hoặc hụt SL nặng; bỏ/đổi máy đổi ngay Investment. | **Forecasting:** lấy trung bình lịch sử 26 tuần R0+R1 không cộng bias ảo, chỉ điều chỉnh đúng tỷ lệ nếu đổi Promotion; **Category management:** tính lãi ròng từng SKU (đặc biệt `Mango 1L` obsolete 8,3%, SL 93,8%!) trước khi quyết giữ hay bỏ; **Machines:** mô phỏng đổi `Swiss Fill 1` ↔ `Swiss Fill 2` / `TopSpeed 1` ngay khi có dữ liệu màn hình R2. |

### 5.2. Checklist Round 2 cho từng VP (5–8 dòng / VP)

#### VP Purchasing
1. **Nhập ngay số thật R1 của 5 NCC** (`Tight 80,6% / 3,5%`, `Transparant 89,3% / 2,8%`, `Squeeze 78,0% / 0,9%`, `Bio Mango 96,7% / 1,8%`, `C Plus Plus 87,2% / 7,4%`) làm gốc tính R2.
2. **Xử lý 2 điểm yếu R1:** `Squeeze` giao chỉ **78,0%** (free cap 5%) → đo CI nâng cam kết `88 → 90–92%`; `C Plus Plus` lỗi **7,4%** → đo CI nâng `Quality Middle → High` (so xem tiết kiệm ~5% lỗi có vượt tiền CI như `Bio Mango` không).
3. **Kiểm chức năng mới `Dual sourcing` (pulp):** chỉ cân nhắc cho `Orange` nếu rủi ro thiếu hàng > **€20.000/round** (€40k/năm phí quản lý NCC thứ 2 — khả năng cao nâng cam kết + SS Orange vẫn rẻ hơn nhiều!).
4. **Giữ cứng Payment term = 8 tuần** cho mọi NCC (ưu tiên NCC trả `At delivery`, tránh `When ordering` LT dài).
5. **Đo lại bảng CI Negotiate R2** cho mọi ô định đổi trước khi chốt Deal; kiểm tra có NCC mới nào xuất hiện ở R2 không.
6. **Cập nhật KPI nếu cần:** giữ `Delivery reliability`, `Rejection`, `Availability` (3 KPI rất hiệu quả).

#### VP Operations
1. **Khảo sát ngay màn hình `Mixers & Bottling lines` mới mở ở R2:** ghi toàn bộ thông số máy (`speed`, `changeover`, `fixed cost`, `investment`, `crew`, `SKU compatibility` — nhớ bỏ/thêm máy không mất phí giao dịch, đổi ngay Investment!).
2. **Nếu giữ `Swiss Fill 1`:** giữ **4 ca + SMED + Increase speed + PM A little + Training** (tuyệt đối không hạ 3 ca vì làm Sales mất nhiều doanh thu SL hơn €100k tiết kiệm được!).
3. **Thu gọn kho NL:** dùng TB R1 chỉ **332/500** (`66,4%`, overflow 1,7%) → hạ xuống **400–430 chỗ** (tiết kiệm €7k–€10k), giữ **2 FTE** và `intake = 3` (hoặc thử `2` nếu không đẩy flex kho NL tăng mạnh).
4. **Cân chỉnh kho TP thận trọng hơn model:** model đoán thiếu overflow kho TP (€2,5k vs game €13,9k) → khi SC giảm SS TP xuống `2,3–2,6w`, đặt kho TP **≥ 1,25 × tồn TB mới** (~**1.150–1.250 chỗ**), giữ **3 FTE** (R1 flex chỉ 0,58 FTE = €25,5k, tối ưu tuyệt đối).
5. **Kiểm `RM inspection`:** R1 tốn €1.362 cho Bio Mango + C Plus Plus; nếu `Bio Mango` đã chỉ còn 1,8% lỗi thì có thể **tắt inspection Bio Mango**, chỉ giữ cho `C Plus Plus` (7,4% lỗi).
6. **Theo dõi `Water`:** lưu ý rút ngắn interval tăng mạnh nước rửa máy (`€18,1k → €33,7k`), không rút interval quá nhỏ (1–2 ngày) nếu lợi obsolete không bù tiền nước + changeover.

#### VP Supply Chain
1. **Tăng `SS Vitamin C` lên `5,0–5,2 tuần`** ngay lập tức (R1 bị 7 ngày hết hàng, avail **98,1%** — nguồn thiếu NL duy nhất kéo SL dòng C-power xuống!).
2. **Giảm nhẹ `SS Mango` (`4,6 → 3,8–4,0w`)** vì `Bio Mango` giao rất tốt (96,7%, avail 100%, tồn 5,7w hơi dày); giữ `Orange SS 4,0–4,2w` (bù Squeeze 78%), `PET SS 1,2–1,4w / lot 0,3w`.
3. **Tinh gọn tồn TP từ `3,37w` về `~2,4–2,7w`:** hạ SS các SKU phụ (`C-power 1L 2,5→1,8–2,0w`, `C-power PET 2,7→1,8–2,0w`, `Mango PET 2,4→1,8–2,0w`, `Orange 1L 2,8→2,3–2,5w`).
4. **Xử lý `Mango 1L` (SL tệ nhất 93,8%, obsolete cao nhất 8,3%):** phối hợp Sales kiểm tra xem có rút interval `15 → 10d` (kiểm lô tối thiểu mixer `Fruitmix MQ` 5.000 L!) hoặc cân nhắc loại ở `Category management` nếu biên lãi ròng thấp.
5. **Dùng `Production interval tool` mới mở ở R2** để kiểm tra số lần changeover và giờ máy dự kiến; luôn đối chiếu chéo với `Water` & `obsolete`.
6. **Phối hợp sát Sales về `Forecasting` (ô mới R2):** đảm bảo forecast nhập không có **Bias** dương (thừa tồn/obsolete) hay âm (hụt SL phạt 2×).

#### VP Sales *(chi tiết quy trình chọn SL hứa & Shelf life)*
1. **Quy trình chọn SL hứa từng khách (3 bước bắt buộc):**
   - *Bước 1 (Chạy dự báo):* Lấy `SL order lines` dự kiến từ model `fffc843` (đã nhập số NCC thật R1 & quyết định R2).
   - *Bước 2 (Khử lệch hệ thống theo khách/deadline `[suy luận từ 3 backtest]`):* `Super`: lấy `SL_mod − 0,4đ`; `Convi`: lấy `SL_mod + 0,5đ` (hoặc giữ nguyên `SL_mod` cho an toàn); **`SAVE` (Pallet, 20.00): BẮT BUỘC trừ `1,5 đến 1,7đ` (`SL_SAVE_thật ≈ SL_mod − 1,7đ`)**.
   - *Bước 3 (Chọn mức hứa nguyên % theo vùng tối ưu `E − 0,5σ`, trượt 15–25%):* Trừ thêm **1,0 điểm** (với `Super`, `Convi`) và **1,0–1,5 điểm** (với `SAVE`) từ mức đã khử lệch ở Bước 2. *Ví dụ trên nền vận hành tương đương R1 (thật ~97,8 / 99,1 / 96,4%):* hứa **`Super 96–97%`**, **`Convi 98%`**, **`SAVE 95%`** (hoặc `96%` nếu đội chấp nhận 40% xác suất trượt nhẹ ở SAVE). **Tuyệt đối không hứa tụt xuống 92% lần nữa!**
2. **Quy trình chọn `Shelf life` từng khách:**
   - Giữ độ tươi giao ước tính `1 − Stock_TP(w)/20 ≥ Shelf_life_hứa + 10đ` (ví dụ tồn TP `2,5w` → tươi ~87,5% → an toàn để hứa **72–75%**).
   - **Đề xuất R2:** Đặt **`Super 74% / Convi 72% / SAVE 72%`** (`TN-H` — vừa thu thêm ~€65k–€82k nếu FEFO đúng / vẫn lãi +€5k nếu `max()` đúng với `obs0,75`, vừa tách được quy luật `max()` vs `FEFO` cho R3–R6!), hoặc **`72/72/72%`** nếu muốn an toàn tuyệt đối 0 rủi ro.
3. **Giữ cứng `Payment term = 1 tuần`** cho cả 3 khách (lợi vốn áp đảo CI).
4. **Thận trọng với `Trade unit` & `Order deadline`:** không đổi lên `20.00 pm` (làm trượt SL mạnh qua cả 3 backtest); chỉ thử đổi `Super Box → Pallet layer` hoặc `Convi → Pallet` nếu đã tính kỹ rủi ro SL (phần lợi chỉ ~+0,24đ, không đáng đánh đổi rủi ro phạt 2× ở R2).
5. **Đánh giá 3 ô MỚI mở ở R2 (`Forecasting`, `Promotion pressure`, `Category management`):**
   - `Forecasting`: dùng đúng nhu cầu TB lịch sử (tránh Bias!), cập nhật nếu đổi Promotion;
   - `Promotion pressure`: đọc bảng CI giảm bao nhiêu cho `None / Light / Middle / Heavy` so với `%` bán thêm (`0% / 0,75% / 1,75% / 4,75%`, nhân đôi ở SAVE & slowmover) — nhiều khả năng **tắt Promotion (`None`)** tăng CI và giảm mạnh biến động cầu CV (0,44–0,72 → kéo SL lên & giảm SS)!
   - `Category management`: tính đóng góp ròng của `Mango 1L` (chỉ 11k sp/tuần, SL 93,8%, obs 8,3%, kéo tụt SL SAVE!).
6. **Cập nhật KPI Sales (nếu muốn):** giữ `SL outbound order lines`, `Obsolete products (%)`, `Shelf life customer (%)` (nếu đổi Promotion ở R2 thì có thể cân nhắc theo dõi `MAPE` trong báo cáo thường `SC > product`).

### 5.3. Dữ liệu còn thiếu cho Round 2 & cách lấy
1. **Toàn bộ màn hình quyết định R2 mới mở** (`Forecasting`, `Promotion pressure` CI table cho `None/Light/Middle/Heavy`, `Category management` danh sách SKU–khách & tác động phân phối/CI, `Mixers & Bottling lines` danh sách máy + giá + tốc độ + đầu tư, `Dual sourcing` NCC pulp & điều khoản): *Cách lấy:* xuất Excel màn hình R2 trước khi nộp (tương tự `TFC_Official_R1.xlsx`), chạy đo CI từng ô đơn lẻ (`Negotiate → Calculate → Cancel`) cho các ô mới mở.
2. **Công cụ `Production interval tool` (mới mở R2):** *Cách lấy:* chụp/trích bảng công suất & changeover theo interval từ game để đối chiếu trực tiếp với `ops.ts`.
3. **Quy luật `Shelf life` (`max()` vs `FEFO` từng khách):** *Cách lấy:* chạy thí nghiệm **`74/72/72%`** ở R2 rồi đọc `attainedShelfLife` 15 cặp khách×SKU và `obsolete` 6 SKU ở kết quả R2.
4. **Xác minh tài khoản đội (`Team 102` vs `Team 48`):** *Cách lấy:* kiểm tra lại mã đội hiển thị trên header game và `Ranking` trước khi chốt nộp R2 để tránh nhầm báo cáo.

### 5.4. Các chỗ model nên sửa, xếp theo ưu tiên *(CHỈ ĐỀ XUẤT — KHÔNG TỰ SỬA CODE)*

| Ưu tiên | Hạng mục sửa | Bằng chứng số | Vị trí code (`file:dòng`) | Test cần thêm |
|---:|---|---|---|---|
| **P0 (Cao nhất)** | **Phân biệt SL theo khách (Order deadline `20.00` / Trade unit `Pallet`)** | 5/5 khách `20.00 pm` trên 3 backtest đều bị model đoán cao `+0,76..+2,61đ` (SAVE R1 `+1,74đ` → lệch thưởng **+€40,9k**!); Convi `12.00` ngược lại `−0,91đ`. | `src/model/sales.ts:352–363` | Test hồi quy SL từng khách trên cả Trial R1/R2 + Official R1: `SAVE < Super < Convi`, sai số từng khách `< 1,0đ`. |
| **P0** | **Cập nhật giá trị tồn kho TP trong `repriceStock` theo cả chi phí sản xuất/đv** | Đơn giá tồn TP game R1 giảm **−17,4%**, model chỉ giảm −5% vì chỉ trừ giảm giá BOM → `Inv–Stock` TP bị thổi cao **+€29,8k** (`Orange 1L` +€13,5k cùng 3,3w tồn). | `src/model/supplyChain.ts:471–475` | Test `repriceStock`: giảm overtime/production cost 12% phải làm giảm `stockValue` TP tương ứng; `Inv–Stock` official R1 lệch `< 5%`. |
| **P1** | **Tách cỡ đơn NL làm tròn trade unit & tồn NL Orange** | Model làm tròn Orange Tank lên `60.000 L` (game `51.164 L`) → tồn Orange `4,60w` vs `3,7w` (**+€23,0k**); PET `259.200` vs `238.895`. | `src/model/supplyChain.ts:64–70` | Test kiểm `orderSize` và `stockWeeks` Orange/PET official R1 lệch `< 10%` và không phá Trial R1/R2. |
| **P1** | **Sửa `stockDaily` kho TP (overflow FG bị đánh giá quá thấp)** | Game overflow TP **€13.871 (2,8%)** vs model **€2.456 (0,5%)** — lệch **−€11,4k** vì `s = fgBatch/base` ép dao động `Orange 1L` còn `0,27×` (nên dùng mũ `0,5` như kho NL `rmLotDispersionExp`!). | `src/model/ops.ts:283–286` | Test overflow FG official R1 trong khoảng `€8k–€18k` (không tụt sát €2k khi rút interval). |
| **P1** | **Mô hình hóa `Water` theo số mẻ / giờ rửa máy trộn (và `Energy` theo giờ chạy)** | `Water` R1 tăng **`1,856×`** (€18,1k → €33,7k), khớp tỷ lệ mixer cleaning **`1,840×`**; `Energy` giảm −€18,7k khi run time giảm −17%. Giữ R0 làm model ẩn chi phí nước khi rút interval cực ngắn. | `src/model/finance.ts:31, 78–80` | Test `Water` tăng tỷ lệ thuận với `mixer.cleanHours` (khớp Trial R1/R2 & Official R1 ±10%). |
| **P2** | **Mô hình tác dụng của `Quality` lên `Rejection` (pulp) & thêm dòng `Raw materials inspection` vào Finance** | `Bio Mango Poor → High` kéo lỗi `8,9% → 1,8%` (lãi +€4,2k, model đoán lỗ −€5k); `Raw materials inspection` €1.362 vắng bóng trong `finance.rows` của model. | `src/model/purchasing.ts:135–140`, `src/model/finance.ts:45–62, 128–134` | Test kiểm dòng `Raw materials inspection` xuất hiện trong `finance.rows` khi bật inspection; kiểm cảnh báo "quality chưa mô hình". |
| **P2** | **Mở khóa các ô R2 mới (`Promotion`, `Category management`, `Dual sourcing`, `Forecasting`)** | R2 mở đồng loạt các đòn bẩy này (`R1_Inbox` #1–#7); hiện `Category management` & `Dual sourcing` chưa có ô, `Promotion` có `promoFactor` nhưng chưa có bảng CI R2 & tác động lên CV cầu. | `src/model/sales.ts:178–202`, `src/model/purchasing.ts` | Test từng tính năng sau khi có dữ liệu màn hình R2. |
| **P2** | **Sửa 2 lỗi kỹ thuật ở script dữ liệu & tối ưu** | (1) `scripts/hindsight-official-r1.mts` lỗi crash Windows (`ERR_UNSUPPORTED_ESM_URL_SCHEME`) + bị kẹt 1 ô `shelfLife`; (2) `scripts/build-data-official-r1.ts` ghép nhầm bảng 2 tab `R1_KPI` tạo **70 phần tử rác** trong `round1_results.json.kpis`. | `scripts/hindsight-official-r1.mts:5–7, 24–27`, `scripts/build-data-official-r1.ts` | Test `round1_results.json.kpis.every(k => k.kpi !== 'False' && k.kpi !== 'True')`; chạy `hindsight-official-r1.mts` qua Windows `pathToFileURL` + thêm bước đồng bộ `shelfLife`. |
| **P3** | **Đánh giá lại `obsoleteSpreadIntervalExp` (0,35 → 0,6–0,75) & `scrapObsoleteElasticity` (0,7 → 0,9) sau khi có Official R2** | Model hiện vẫn đoán obsolete gấp đôi game (`4,0%` vs `1,9%`) → lệch Scrap `+€16,5k`, Purchase `+€11,6k`, Production `+€12,0k`. Chờ điểm dữ liệu Official R2 để tránh overfit 1 điểm như mục 6 `OFFICIAL_R1_ANALYSIS.md`. | `src/model/assumptions.ts:62–68, 88–95` | Bổ sung `tests/backtest-official-r2.test.ts` sau R2 để cân lại giữa trial và official. |
