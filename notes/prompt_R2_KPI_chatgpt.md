# Prompt cho ChatGPT — chọn KPI Round 2 cho phương án B+ (17/12/2026)

> Dán nguyên phần dưới vào ChatGPT. ChatGPT có bản repo `TFC-what-if-simulator` (commit mới nhất trên nhánh `claude/wonderful-brahmagupta-ijgzga`).

---

Bạn là cố vấn của Team 102 (TFC, VSCC 2027). Đội **đã chốt phương án B+** cho Round 2 và đã nhập vào game:
- TopSpeed 1 (4 ca, SMED, Increase speed). Đây là dây chuyền duy nhất, chạy cả 6 SKU.
- Kiểm đầu vào Tight, Transparant, Bio Mango, C Plus Plus.
- Các quyết định còn lại theo `notes/round2_official_patch.json#3`.

**Nhiệm vụ:** chọn 3 KPI cho mỗi phòng (ROI bắt buộc, tối đa 4 KPI/phòng, tổng 12 ô tự chọn). Mục tiêu là **sau Round 2 có dữ liệu dùng được thật** để quyết định R3 (trọng số 1,5) và R4 (trọng số 2,0, chỉ có 2–3 ngày):
1. TopSpeed 1 có đáng giữ không: hỏng bao nhiêu, mất bao nhiêu giờ, có kéo service level xuống không.
2. Đội top làm gì mà ROI cao hơn mình.

Round 1 đội chọn KPI kém: "Capacity loss production" ra 0,11 không có đơn vị, "Flexible labor finished goods warehouse" ra 0,58 FTE, gần như không dùng được. **Đừng lặp lại.**

## Sự thật đã kiểm (đọc lại file để xác nhận, đừng tin suông)

1. **KPI không tính điểm.** Điểm đội tính theo ROI. Điểm từng phòng có công thức cố định (`data/official/TFC_Official_R1_KQ.xlsx`, tab `R1_Ranking`, dòng 44–52):
   - Purchasing: contract index NCC có trọng số (thấp tốt).
   - Operations: chi phí sản xuất + kho so với doanh thu (thấp tốt).
   - Sales: contracted sales revenue (cao tốt).
   - SC: tổng giá trị tồn NL + TP (thấp tốt).
2. **Giá trị thật của việc tick KPI là thông tin so với đối thủ.**
   - Info Center (`TFC_Official_R1.xlsx`, tab `R1_Ops_kpi`, dòng 79–98): mỗi KPI được tick hiện số của mình, dải 80% số đội (bỏ 10% trên và 10% dưới), và **điểm của đội tốt nhất**. Alert trên My Company cũng gắn với KPI đã tick.
   - Ngoài KPI, game không cho xem số của đội khác.
   - Đa số giá trị của chính mình (giờ hỏng, changeover, tồn kho, SL từng khách, overflow…) **đã có sẵn trong báo cáo chi tiết** (tab `R1_Ops_mixing_bottling`, `R1_Ops_warehousing`, `R1_Sales_customer`, `R1_SC_product`, `R1_Pur_component`…), không cần tick KPI.
3. **My Company** đã tự hiện ROI, Gross margin (customer), Obsolete products, Service level outbound order lines kèm dải các đội (`R1_Results_benchmark`, dòng 19–22). Cần kiểm ở R2 các ô này còn hiện không. Nếu còn thì phòng nào tick lại các KPI này là trùng.
4. Danh sách đủ 69 KPI kèm định nghĩa nguyên văn: `TFC_Official_R1.xlsx`, tab `R1_Ops_kpi`, dòng 3–71.
5. KPI đang tick R2 và số R1 kèm dải đội: tab `R2_Pur_kpi`, `R2_Ops_kpi`, `R2_Sales_kpi`, `R2_SC_kpi` (`TFC_Official_R2.xlsx`), và `R1_KPI` (`TFC_Official_R1_KQ.xlsx`). Đổi KPI thì round sau mới thấy.
6. Model B+ [model]:
   - Adherence 89,45%, hỏng 6,65 giờ/tuần, changeover 15,41 giờ/tuần, unused 38,3 giờ/tuần.
   - SL order lines Super / Convi / SAVE: 97,65 / 98,13 / 97,31 (hứa 96 / 97 / 96).
   - Overflow kho NL 3,7%, obsolete 5,42%.

## Đề xuất của Claude (hãy phản biện, sửa nếu có lý do từ file)

| Phòng | 3 KPI | Bỏ so với hiện tại | Lý do |
|---|---|---|---|
| Purchasing | Rejection components (%) · Availability components (%) · **Raw material costs (%)** | Delivery reliability suppliers | Rejection: bao bì lỗi là nguyên nhân làm TopSpeed hỏng. Availability: đo NL có thiếu không (mentor yêu cầu > 99%). Raw material costs: cho thấy đội tốt nhất mua rẻ hơn mình bao nhiêu so với doanh thu. Reliability đã xem được theo từng NCC trong báo cáo; đội cố ý hạ cam kết nên so dải các đội không có ý nghĩa |
| Operations | **Breakdown capacity loss** · Production plan adherence · **Production costs (%)** | Flexible labor FG warehouse, Capacity loss production | Breakdown: rủi ro số 1 của TopSpeed, so với mức hỏng của các đội. Adherence: TopSpeed có làm trễ lịch không. Production costs: bám điểm phòng Ops, xem tiết kiệm lương có đưa mình gần đội tốt nhất không |
| Sales | Service level outbound order lines · Shelf life customer (%) · **Profit (%)** | Obsolete products (nếu My Company đã hiện) | SL order lines: đúng thước đo của hợp đồng và phạt. Shelf life: so độ tươi với đội tốt nhất. Profit %: biết đội top thắng nhờ biên lợi nhuận hay nhờ vốn ít |
| Supply Chain | Stock components (weeks) · Stock products (weeks) · **Return on working capital (%)** hoặc giữ Overflow raw materials warehouse | (cân nhắc) Overflow RM | Stock: bám điểm phòng SC. Overflow RM: đã có trong báo cáo kho của Ops |

Điểm Claude chưa chắc, cần bạn kiểm:
- Thứ nhất: "Breakdown capacity loss" có hiện số dễ đọc không (R1 "Capacity loss production" ra 0,11 không đơn vị). Nếu cũng không đơn vị thì có nên đổi sang OEE hoặc Utilization rate bottling lines không.
- Thứ hai: "Change over capacity loss" có đáng hơn "Production costs (%)" không, khi giờ changeover đã có trong báo cáo Mixing and bottling.
- Thứ ba: các ô của My Company R2 có trùng không.

## Yêu cầu trả lời

1. Bảng 4 phòng × 3 KPI, đúng **tên nguyên văn trong game** (copy từ tab `R1_Ops_kpi`). Mỗi KPI ghi:
   - (a) trả lời câu hỏi gì cho R3/R4;
   - (b) số này đã có trong báo cáo chi tiết chưa (tên tab);
   - (c) dải các đội và đội tốt nhất cho mình biết thêm gì;
   - (d) đơn vị hiển thị dự kiến.
2. Chỗ nào bạn khác Claude: nêu lý do và dẫn ô/tab.
3. Không tick trùng KPI giữa các phòng, trừ khi có lý do rõ.
4. Danh sách sau R2: với mỗi KPI, đọc số ở đâu và ngưỡng nào thì đổi quyết định R3.
5. Không bịa số. Không có trong file thì ghi "thiếu dữ liệu". Số của model ghi [model].

Kết thúc bằng 1 dòng: **"KPI CHỐT: Purchasing … / Operations … / Sales … / Supply Chain …"**
