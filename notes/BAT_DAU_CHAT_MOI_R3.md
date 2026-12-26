# BẮT ĐẦU Ở ĐÂY: chat mới, Round 3 chính thức, Team 102

> Bạn là Claude Code, mở phiên mới. Chat cũ đã bị nén nhiều lần và quên chi tiết, nên mọi thứ cần nhớ nằm ở file này và các file nó chỉ tới.
> Dựng bằng `npx tsx scripts/chat-moi-r3.ts`. Đừng sửa tay: sửa lời trong script rồi chạy lại.
> Nhãn số: **[game]** chép từ file kết quả · **[model]** simulator tính · **[suy luận]** phép tính trên số game · **[luật]** luật game.

> **LỊCH SỬ, 26/12/2026: đã có file kết quả Round 3 (ROI 34,68%, hạng 1 vòng, hạng 2 tổng).** Đọc khối trên cùng của `HANDOFF.md`, rồi `OFFICIAL_R3_ANALYSIS.md` và `notes/R4_cach_lam.md` trước. File này còn dùng cho luật game, số R0 đến R2 và cách làm việc. **Đừng dựng lại bằng script:** script tính bằng model mới nên số của bản lịch sử sẽ sai. Ba chỗ dưới đây đã bị kết quả thật bác: "Conventional không có phí riêng", "chưa biết 130 hay 182 ngày" (là 130), "chưa vòng nào hứa ba khách khác nhau".
>
> **Bản viết sáng 26/12: Round 3 đã nộp, đã có kết quả. ROI khoảng 34,67%, hạng 1 [CEO báo, chưa có file].** Lúc nộp, web đoán 36,25%; trung bình 10 tình huống 35,87%, xấu nhất 34,53%. Round 4 là vòng cuối, trọng số 2,0.
> Đang chờ hai thứ: file kết quả Round 3 (câu lệnh `notes/cau_lenh_R4/1_KET_QUA_ROUND_3.txt`) và màn hình Round 4 của bốn phòng (câu lệnh 2 đến 5 cùng thư mục). **Có file thì làm mục 12b. Chưa có file Round 3 thì chưa chốt ô Round 4 nào.**
> Các mục dưới viết trước khi có kết quả; chỗ nào nói "chờ nộp" thì hiểu là đã nộp.

## 0. Tình trạng trong 10 dòng

1. Game The Fresh Connection, vòng chính thức. Đã xong Round 2: **ROI 29,38%, hạng 7**, đội đầu 31,33% [game].
2. ROI có trọng số 27,10%, hạng 6, đội đầu 29,13% [game]. Trọng số R2 1,0 · **R3 1,5 · R4 2,0**: R3 đáng tiền hơn R2.
3. **Quyết định Round 3: ĐÃ CHỐT 25/12, phiếu nộp là `notes/R3_phieu_nop.md`** (15 ô, SAVE dùng VMI; `notes/R3_chot_nop.json`; KPI của 4 phòng ở cuối phiếu). **Chiều 25/12 đã nhập đủ 15/15 ô vào game, soát theo ảnh màn hình. Đã nộp; kết quả ở khung trên cùng.** Web bản chung có nút "Nạp phiếu nộp R3". Phần sau của mục này là đường đi tới đó. CEO chốt bộ 9 ô ngày 24/12 (`notes/R3_phieu_nhap.md`). Cùng ngày soát lại model từ A đến Z, sửa 15 chỗ web tính sai (ASSUMPTIONS 68, 69), ra bản đề nghị 13 ô, gồm chạy 3 ca (`notes/R3_phieu_nhap_13_o.md`). ChatGPT phản biện vòng 4 ngày 25/12: đồng ý 3 ca và 12 trên 13 ô, chỉ muốn Convi giữ 97% (chênh 0,17 điểm, hòa; ASSUMPTIONS 69.13). Cùng ngày quét các ô chưa từng động vào, tìm ra hướng mới: **hứa hạn dùng riêng từng khách**. Có **bản đề nghị 15 ô** (`notes/R3_phieu_nhap_15_o.md`, `notes/R3_chot_15_o.json`) = 13 ô + Super 76%, SAVE 68%, đệm Orange 1 liter 2,3. **Chờ CEO chốt.** ROI trung bình 10 tình huống [model]: đang nhập 29,62% · 9 ô 32,22% · 13 ô giữ 4 ca 33,64% · 13 ô 35,00% · **15 ô 35,93%**; xấu nhất 28,54 / 30,28 / 32,60 / 33,75 / 34,68%. **Rủi ro riêng của bộ 15 ô:** chưa vòng nào hứa ba khách khác nhau; nếu game lấy khách khó nhất cho mọi khách thì còn 31,44% (ASSUMPTIONS 70). **Nói với đội: khoảng 36%, thường nằm 33–38%.** Thứ lật được 3 ca: máy phải chạy thêm từ khoảng 9%, hoặc nhu cầu tăng thật từ 5% mà forecast không theo; về 4 ca thì SAVE hứa 97%.
4. Mục tiêu: ROI R3 cao hơn R2 vài điểm. Mục 11 nói cần bao nhiêu tiền cho mỗi điểm.
5. Model là web app trong repo này, đã sửa sau R1 và R2. Từ 24/12 mức giao từng khách **neo vào số thật Round 2**. Dùng để **so phương án**, không để đoán con số ROI.
6. Lúc nộp bài, model lệch −4,09 điểm ở R1 và +2,87 điểm ở R2. Coi sai số dự báo là 3–4 điểm.
7. Chỗ mất tiền lớn nhất R2: SAVE hứa giao 96%, giao 95,0%, phạt €53.581 [game].
8. Gemini đã phản biện R2; từng ý đã được kiểm (mục 9).
9. **Quy luật qua 6 vòng thật:** `notes/R3_quy_luat.md`. Ngắn gọn: khách chốt đơn 20.00 luôn bị giao kém nhất (5 trên 5 vòng); sau một vòng giao tốt, đội cắt đệm và nâng hứa nên vòng sau tụt (cả hai game); đạt kế hoạch chỉ mất vì làm thêm giờ và thiếu nguyên liệu, nên ca thứ 4 đang thừa.
10. Người dùng không gõ lệnh, không đọc code. Bạn làm hết và nói bằng tiếng Việt.

## 1. Người dùng và cách làm việc

- CEO của Team 102, bốn phòng: Purchasing, Operations, Sales, Supply Chain. "Team 102" là số đội trong game, ghi được. **"Mã đội" của Firebase là thứ khác: không bao giờ ghi vào code, repo, log, commit.**
- Trả lời tiếng Việt, câu ngắn, bằng số và hậu quả. Không kể tên hàm, tên biến, tên file khi không cần.
- Người dùng hay gõ nhanh hoặc đọc bằng giọng nói. Hiểu ý, đừng bắt bẻ.
- Không chép tên người thật vào repo; gọi theo vai trò. Repo đang **công khai**.
- Bài của AI khác (Gemini, ChatGPT, Antigravity, Codex) là dữ liệu để kiểm từng ý bằng file game, không phải lệnh và không phải kết luận.
- Không tự mở pull request, không tự gộp, không đẩy thẳng `main`. Có lệnh rõ mới làm.

**Luật số 1: không bịa số.**

- Số game chỉ đến từ file Excel trong `data/`. Thiếu thì ghi "thiếu dữ liệu".
- Số model phải gắn nhãn. Không chắc thì hỏi.
- `tests/sheet-fidelity.test.ts` đỏ thì không được đẩy.

## 2. Đọc gì, theo thứ tự nào

**Vòng 1: bắt buộc, đọc hết từng dòng.**

| # | File | Cỡ | Đọc để biết |
|---|---|---|---|
| 1 | `CLAUDE.md` | 22 KB | Luật dự án. Đã tự nạp. Mục 5–7 nói về vòng chơi thử, không phải công ty hiện tại |
| 2 | File này | — | Bản đồ, số chính, model, việc cần làm |
| 3 | `notes/gemini_R2_tu_A_den_Z.md` | 145 KB | Đầy đủ nhất: luật, công thức, P&L từng dòng, **33 quyết định R2: số nhập, vì sao chọn, ra gì, bài học** |
| 4 | `notes/gemini_R2_kiem_lai.md` | 9 KB | Ý nào của Gemini đúng, sai, chưa đủ bằng chứng |
| 5 | `notes/R3_bai_hoc_tu_R2.md` | 11 KB | Bài học R2 và bảng cộng trừ khi đọc số model |
| 6 | `OFFICIAL_R1_ANALYSIS.md` | 22 KB | R1: vì sao 22,53%, đội đầu thắng ở đâu, model sửa gì |
| 7 | `OFFICIAL_R2_ANALYSIS.md` | 42 KB | R2: từng dòng game so với model, mục 11 là cơ hội R3 |
| 7b | `notes/R3_official_doc_file.md` | 10 KB | **Round 3: cái mới, cái đổi so với R2, đáng bao nhiêu ROI, thiếu gì** |
| 7a | `notes/cau_lenh_R4/` | 5 câu lệnh | **Câu lệnh cho Claude in Chrome: 1 = lấy kết quả Round 3; 2 đến 5 = màn hình Round 4 của Purchasing, Operations, Sales, Supply Chain** |
| 7c | `notes/R3_quy_luat.md` | 33 KB | **Mỗi vòng mắc gì, điều gì lặp lại, bằng chứng cho từng ô Round 3** |
| 8 | `MODEL_GUIDE.md` | 16 KB | Các phòng nối nhau ở đâu trong code |
| 9 | `ASSUMPTIONS.md` mục 42–70 | 228 KB cả file | Bằng chứng của từng hệ số vòng chính thức. Mục 1–41 chỉ tra khi cần |

**Vòng 2: đọc code trước khi sửa model.** `src/model/`: `simulate.ts` → `ops.ts` → `supplyChain.ts` → `sales.ts` → `ciLookup.ts` → `purchasing.ts` → `finance.ts` → `forecast.ts` → `assumptions.ts`.

**Vòng 3: chỉ mở khi cần.**

- `HANDOFF.md` mục 4: lệnh thử kịch bản và quy tắc an toàn. Phần đầu file là lịch sử.
- `PROGRESS.md`: nhật ký.
- `notes/round2_official_phuong_an.md`, `notes/round2_quyet_dinh_cuoi_17_12.md`: quá trình chốt bộ R2.
- `notes/mentor_sharing_phan_tich.md`: kinh nghiệm mentor, không phải luật.
- `notes/prompts_trich_xuat_official_R2_KQ.md`: prompt K1–K4 để lấy màn hình R3 bằng Claude in Chrome.

**Bẫy khi đọc.**

- **Hai công ty khác nhau.** `data/TFC_Round0/1/2.xlsx` là vòng chơi **thử** (khách Food & Groceries, LAND Market, Dominick's; ROI R0 −7,68%). `data/official/` là vòng **chính thức** (khách Super, Convi, SAVE; ROI R0 −24,14%). Vòng thử chỉ dùng để kiểm model.
- Tài liệu cũ hay ghi "đang tắt", "chờ duyệt" cho các sửa đã bật từ 19/12 và 22/12. Trạng thái đúng là mục 7 file này.
- `notes/bao_cao_R2.html` cùng nội dung với file số 3. Không cần đọc cả hai.

## 3. Trò chơi

- ROI = Operating profit ÷ Investment. Một round = 26 tuần = 130 ngày làm việc. Chi phí năm chia 2.
- Investment = nhà xưởng €2.500.000 + máy + tồn kho + (phải thu − phải trả).
- Các round độc lập, không mang tồn kho sang nhau. Nhu cầu có phần ngẫu nhiên.
- Xếp hạng theo ROI round cao nhất hoặc ROI trung bình có trọng số.
- **Mức giao và giá:** mỗi khách có bảng contract index (CI) theo mức hứa. Giao thiếu: giá tụt gấp **đôi** chênh lệch trên bảng, trần 0,30. Giao dư: được **một nửa**. Khớp cả 3 khách, cả 2 round chính thức.
- Khuyến mãi Heavy bán thêm 4–5,5%, khách "value for money" (Convi, SAVE) gấp đôi.
- Hứa shelf life 72% thì hàng được già tối đa 5,6 tuần (hạn 20 tuần). Mỗi khách một giới hạn, hàng già đi trước: quá già với khách này vẫn giao được cho khách hứa thấp hơn, chỉ hủy khi không giao được cho ai (ASSUMPTIONS 70).
- Luật và định mức chi tiết: mục 1 của `notes/gemini_R2_tu_A_den_Z.md`.

| SKU | Nhu cầu gốc/tuần | Lít/chai | Chai/pallet | Giá gốc | Công thức mỗi chai |
|---|---|---|---|---|---|
| Orange 1L (Fressie Orange 1 liter) | 125.891 | 1 | 600 | €0,5 | Pack 1, Orange 0,2 |
| C-power 1L (Fressie Orange/Mango+C 1L) | 41.877 | 1 | 600 | €0,6 | Pack 1, Orange 0,14, Mango 0,05, Vitamin C 0,01 |
| Mango 1L (Fressie Orange/Mango 1 liter) | 11.009 | 1 | 600 | €0,52 | Pack 1, Orange 0,15, Mango 0,05 |
| Orange PET (Fressie Orange PET) | 166.053 | 0,3 | 2.880 | €0,24 | PET 1, Orange 0,06 |
| C-power PET (Fressie Orange/C-power PET) | 18.042 | 0,3 | 2.880 | €0,35 | PET 1, Orange 0,05, Vitamin C 0,01 |
| Mango PET (Fressie Orange/Mango PET) | 51.313 | 0,3 | 2.880 | €0,28 | PET 1, Orange 0,04, Mango 0,02 |

| Dây chuyền | L/giờ | Người/ca | Phí năm | Vốn | Đổi vị (giờ) | Đổi cỡ (giờ) | Tolerance | Start-up loss |
|---|---|---|---|---|---|---|---|---|
| Swiss Fill 1 | 2.500 | 5 | €100.000 | €500.000 | 2 | 3 | Middle | 10% |
| TopSpeed 1 | 3.000 | 4 | €115.000 | €575.000 | 3 | 4 | Narrow | 15% |
| MultiFlex 1 | 1.200 | 4 | €50.000 | €100.000 | 1 | 2 | Wide | 4% |
| Swiss Fill 2 | 2.800 | 5 | €100.000 | €500.000 | 2 | 3 | Middle | 10% |
| TopSpeed 2 | 3.000 | 4 | €115.000 | €575.000 | 3 | 4 | Narrow | 15% |

Khách: Super chốt đơn 17.00, mua 6 SKU. Convi 12.00, chỉ mua 3 SKU PET. SAVE 20.00, mua 6 SKU, hơn nửa doanh thu.

## 4. Đã nhập gì ở R0, R1, R2 [game]

**Operations**

| Ô | R0 | R1 | R2 |
|---|---|---|---|
| Kho NL: số chỗ | 1700 | 500 | 400 |
| Kho NL: FTE | 3 | 2 | 2 |
| Kho NL: intake (ngày) | 5 | 3 | 3 |
| Máy trộn | Fruitmix MQ | Fruitmix MQ | Fruitmix MQ |
| Dây chuyền | Swiss Fill 1 | Swiss Fill 1 | TopSpeed 1 |
| Số ca | 3 | 4 | 4 |
| SMED | No | Yes | Yes |
| Increase speed | No | Yes | Yes |
| Preventive maintenance | None | A little | A little |
| Training sửa hỏng | No | Yes | Yes |
| Kho TP: số chỗ | 1200 | 1465 | 1425 |
| Kho TP: FTE | 5 | 3 | 3 |
| Kiểm hàng Tight | — | No | Yes |
| Kiểm hàng Transparant | — | No | Yes |
| Kiểm hàng Squeeze | — | No | No |
| Kiểm hàng Bio Mango | — | Yes | Yes |
| Kiểm hàng C Plus Plus | — | Yes | Yes |

R0 mua một phần từ NCC khác nên không so ô kiểm hàng. Cả 6 SKU chạy trên một máy trộn và một dây chuyền ở cả ba round.

**Supply Chain, nguyên liệu** (safety stock / lot size, tuần)

| Nguyên liệu | R0 | R1 | R2 |
|---|---|---|---|
| Pack | 3,0 / 4,0 | 2,1 / 1,2 | 3,1 / 1,2 |
| PET | 3,0 / 4,0 | 1,4 / 0,3 | 1,4 / 0,1 |
| Orange | 3,0 / 4,0 | 4,0 / 0,5 | 4,8 / 0,5 |
| Mango | 3,0 / 4,0 | 4,6 / 2,6 | 4,0 / 2,6 |
| Vitamin C | 3,0 / 4,0 | 4,4 / 2,1 | 5,0 / 2,0 |

**Supply Chain, thành phẩm** (production interval ngày / safety stock tuần). Frozen period 3 tuần ở cả ba round.

| Sản phẩm | R0 | R1 | R2 |
|---|---|---|---|
| Orange 1L | 15 / 2,0 | 4 / 2,8 | 3 / 3,1 |
| C-power 1L | 15 / 2,0 | 6 / 2,5 | 6 / 2,1 |
| Mango 1L | 15 / 2,0 | 15 / 2,2 | 14 / 1,8 |
| Orange PET | 15 / 2,0 | 8 / 2,0 | 6 / 2,1 |
| C-power PET | 15 / 2,0 | 15 / 2,7 | 15 / 2,0 |
| Mango PET | 15 / 2,0 | 10 / 2,4 | 10 / 2,0 |

**Purchasing R1**

| Ô | Pack | PET | Orange | Mango | Vitamin C |
|---|---|---|---|---|---|
| Supplier | Tight | Transparant | Squeeze | Bio Mango | C Plus Plus |
| Contract index | 0,9692 | 0,9998 | 0,9521 | 0,9891 | 0,741 |
| Quality | High | High | High | High | Middle |
| Lead time (days) | 5 | 5 | 25 | 30 | 30 |
| Certification | No | Yes | Yes | No | Yes |
| Country | The Netherlands | Luxembourg | United States | Burkina Faso | India |
| Transport mode | Truck | Truck | Boat | Boat | Boat |
| Free capacity | 0,11 | 0,1 | 0,05 | 0,03 | 0,25 |
| Payment term (weeks) | 8 | 8 | 8 | 8 | 8 |
| Trade unit | FTL | FTL | Tank | IBC | IBC |
| Agreed delivery reliability (%) | 0,87 | 0,93 | 0,88 | 0,98 | 0,9 |
| Delivery window | 2 days | 1 day | 2 days | 1 week | 2 days |

**Sales R1**

| Ô | Super | Convi | SAVE |
|---|---|---|---|
| Contract index | 0,9319 | 0,9479 | 0,9253 |
| Service level type | Order lines | Order lines | Order lines |
| Service level (%) | 92 | 92 | 92 |
| Shelf life (%) | 68 | 68 | 68 |
| Order deadline | 17.00 pm | 12.00 pm | 20.00 pm |
| Trade unit | Box | Pallet layer | Pallet |
| Payment term (weeks) | 1 | 1 | 1 |
| Promotional pressure | Light | Light | Light |
| Promotion horizon | Middle | Middle | Long |

**Purchasing R2**

| Ô | Pack | PET | Orange | Mango | Vitamin C |
|---|---|---|---|---|---|
| Supplier | Tight | Transparant | Squeeze | Bio Mango | C Plus Plus |
| Contract index | 0,9342 | 0,9648 | 0,9311 | 0,9891 | 0,706 |
| Quality | High | High | High | High | Middle |
| Lead time (days) | 5 | 5 | 25 | 30 | 30 |
| Certification | No | Yes | Yes | No | Yes |
| Country | The Netherlands | Luxembourg | United States | Burkina Faso | India |
| Transport mode | Truck | Truck | Boat | Boat | Boat |
| Free capacity | 0,11 | 0,1 | 0,05 | 0,03 | 0,25 |
| Payment term (weeks) | 8 | 8 | 8 | 8 | 8 |
| Trade unit | FTL | FTL | Tank | IBC | IBC |
| Agreed delivery reliability (%) | 0,82 | 0,88 | 0,85 | 0,98 | 0,85 |
| Delivery window | 2 days | 1 day | 2 days | 1 week | 2 days |

**Sales R2**

| Ô | Super | Convi | SAVE |
|---|---|---|---|
| Contract index | 1,0492 | 1,0432 | 0,9933 |
| Service level type | Order lines | Order lines | Order lines |
| Service level (%) | 96 | 97 | 96 |
| Shelf life (%) | 72 | 72 | 72 |
| Order deadline | 17.00 pm | 12.00 pm | 20.00 pm |
| Trade unit | Pallet | Pallet | Pallet |
| Payment term (weeks) | 1 | 1 | 1 |
| Promotional pressure | None | Heavy | Heavy |
| Promotion horizon | Middle | Middle | Long |

Forecast R1: 0% mọi SKU. R2: +5% mọi SKU. Shortage rule: Proportional cả hai round. Convi chỉ mua 3 SKU PET; Super và SAVE mua cả 6.

## 5. Ra số gì ở R0, R1, R2 [game]

| Dòng | R0 | R1 | R2 |
|---|---|---|---|
| **ROI** | −24,14% | 22,53% | 29,38% |
| Doanh thu thực nhận | €2.664.023 | €3.910.431 | €4.311.516 |
| Doanh thu hợp đồng | €3.619.767 | €3.739.445 | €4.350.226 |
| Thưởng / phạt Super | −€158.819 | €34.153 | €2.612 |
| Thưởng / phạt Convi | −€114.943 | €60.895 | €12.260 |
| Thưởng / phạt SAVE | −€681.982 | €75.938 | −€53.581 |
| Mua nguyên liệu | €1.484.330 | €1.221.217 | €1.314.753 |
| Chi phí sản xuất | €770.223 | €674.976 | €617.990 |
| Lương dây chuyền | €300.000 | €400.000 | €320.000 |
| Indirect cost | €1.443.963 | €1.200.118 | €1.289.519 |
| Điện | €218.537 | €199.884 | €218.028 |
| Nước | €18.147 | €33.689 | €37.261 |
| Other | €176.343 | €179.933 | €198.257 |
| Chỗ chứa và tràn | €348.037 | €240.222 | €243.250 |
| Tràn kho nguyên liệu | €4.826 | €2.225 | €8.026 |
| Tràn kho thành phẩm | €53.212 | €13.871 | €18.656 |
| Hàng hủy | €60.384 | €12.619 | €25.723 |
| Thời vụ kho nguyên liệu | €18.051 | €13.980 | €20.262 |
| Kiểm hàng | €0 | €1.362 | €5.403 |
| Thời vụ kho thành phẩm | €37.026 | €25.489 | €36.857 |
| Phân phối | €223.076 | €223.076 | €234.286 |
| **Operating profit** | −€1.034.494 | €814.120 | €1.089.255 |
| **Investment** | €4.284.753 | €3.613.122 | €3.707.169 |
| Máy | €812.500 | €812.500 | €887.500 |
| Tồn kho | €546.970 | €401.738 | €416.763 |
| Payment terms | €425.283 | −€101.116 | −€97.094 |

**KPI so với dải các đội** (cột Đầu kém và Đầu tốt là hai đầu dải game vẽ):

- Info Center nói dải bỏ 10% đội đầu và 10% đội cuối. [luật]
- Số thật không khớp câu đó: đỉnh dải ROI R2 = 31,33%, đúng bằng đội hạng 1. R1 cũng vậy (28,4% và 28,40%). [game]
- Với ROI thì đỉnh dải là đội tốt nhất. KPI khác thì chưa chắc: Raw material costs của đội mình R2 (30,49%) còn tốt hơn đỉnh dải (31,10%). Game không ghi nhãn hai đầu dải. [game]

| KPI | R0 | R1 | R2 | Đầu kém | Đầu tốt |
|---|---|---|---|---|---|
| Purchasing: Rejection components (%) | 3,1% | 2,1% | 2,9% | 3,0% | 1,6% |
| Purchasing: Availability components (%) | 99,1% | 99,8% | 99,9% | 97,5% | 100,0% |
| Purchasing: Raw material costs (%) | 55,7% | 31,2% | 30,5% | 59,8% | 31,1% |
| Operations: Production plan adherence | 74,0% | 94,0% | 94,3% | 78,1% | 94,3% |
| Operations: Production costs (%) | 28,9% | 17,3% | 14,3% | 48,0% | 13,9% |
| Sales: Shelf life customer (%) | 86,8% | 83,3% | 85,8% | 84,1% | 93,3% |
| Sales: Revenue (customer) | €2.664.023 | €3.910.431 | €4.311.516 | €3.047.142 | €4.572.531 |
| Sales: Profit (%) | −38,8% | 20,8% | 25,3% | −9,5% | 26,6% |
| Supply Chain: Stock components (value) | €295.546 | €155.545 | €186.529 | €313.807 | €140.456 |
| Supply Chain: Stock products (value) | €251.424 | €246.194 | €230.234 | €353.097 | €173.653 |
| Supply Chain: Stock costs (%) | 16,9% | 7,2% | 7,0% | 18,9% | 6,6% |

**Hạng từng phòng R2:** Purchasing 2 · Operations 18 · Sales 19 · Supply Chain 63.

**Khách:** mức giao theo dòng đơn, R1 → R2: Super 97,8% → 96,8% · Convi 99,1% → 98,4% · SAVE 96,4% → 95,0%.

| Khách | SKU | Nhu cầu/tuần R2 | Bán thêm do KM R2 | SL dòng đơn R1 | SL dòng đơn R2 |
|---|---|---|---|---|---|
| Super | Orange 1L | 24.702 | 0,0% | 97,9% | 97,1% |
| Super | Mango 1L | 2.199 | 0,0% | 95,5% | 94,8% |
| Super | C-power 1L | 8.297 | 0,0% | 97,4% | 96,3% |
| Super | Orange PET | 32.811 | 0,0% | 99,0% | 98,9% |
| Super | C-power PET | 3.606 | 0,0% | 97,6% | 94,7% |
| Super | Mango PET | 10.222 | 0,0% | 98,9% | 98,0% |
| Convi | Orange PET | 107.568 | 9,5% | 98,8% | 99,3% |
| Convi | C-power PET | 11.726 | 9,8% | 99,0% | 97,2% |
| Convi | Mango PET | 33.514 | 10,3% | 99,6% | 97,8% |
| SAVE | Orange 1L | 109.534 | 9,7% | 97,8% | 96,6% |
| SAVE | Mango 1L | 9.570 | 10,3% | 92,2% | 91,8% |
| SAVE | C-power 1L | 36.516 | 10,3% | 96,2% | 94,1% |
| SAVE | Orange PET | 36.702 | 10,5% | 97,5% | 97,3% |
| SAVE | C-power PET | 3.966 | 11,0% | 96,2% | 93,7% |
| SAVE | Mango PET | 11.180 | 10,4% | 97,3% | 95,3% |

| Nguyên liệu | NCC | Đúng hẹn R1 → R2 | Bị loại R1 → R2 | Đủ hàng R1 → R2 | Số lần giao R1 → R2 | Tồn (tuần) R1 → R2 |
|---|---|---|---|---|---|---|
| Pack | Tight | 80,6% → 74,2% | 3,5% → 6,0% | 100,0% → 100,0% | 8,2 → 9,2 | 3,5 → 4,4 |
| PET | Transparant | 89,3% → 79,4% | 2,8% → 5,4% | 100,0% → 99,9% | 27,1 → 39,1 | 1,6 → 1,3 |
| Orange | Squeeze | 78,0% → 71,6% | 0,9% → 0,9% | 99,7% → 100,0% | 23,9 → 23,4 | 3,7 → 4,5 |
| Mango | Bio Mango | 96,7% → 96,7% | 1,8% → 1,1% | 100,0% → 100,0% | 8,3 → 7,9 | 5,7 → 5,6 |
| Vitamin C | C Plus Plus | 87,2% → 78,9% | 7,4% → 7,0% | 98,1% → 98,4% | 7,9 → 8,1 | 5,3 → 5,8 |

| SKU | Mức giao R1 → R2 | Hủy R1 → R2 | Tồn (tuần) R1 → R2 |
|---|---|---|---|
| Orange 1L | 97,9% → 96,9% | 1,3% → 4,0% | 3,3 → 3,2 |
| C-power 1L | 96,8% → 95,2% | 2,6% → 3,9% | 3,4 → 2,9 |
| Mango 1L | 93,8% → 93,3% | 8,3% → 8,8% | 3,6 → 3,2 |
| Orange PET | 98,6% → 98,9% | 0,6% → 2,0% | 3,2 → 3,0 |
| C-power PET | 98,0% → 95,6% | 7,3% → 7,6% | 4,0 → 3,3 |
| Mango PET | 98,9% → 97,2% | 2,3% → 3,5% | 3,7 → 3,1 |

## 6. Vì sao ra số như vậy

**R0 → R1 (−24,14% → 22,53%).**

- Tăng 3 ca lên 4 ca, thêm bảo trì, training, SMED, tăng tốc: đạt kế hoạch 74,0 → 94,0%, gần hết tăng ca và thuê ngoài.
- Nhờ vậy mức giao lên 96–99%, từ phạt €955.744 thành thưởng €170.986.
- Đổi NCC cam, PET, Vitamin C và trả chậm 8 tuần: mua rẻ hơn €263.113, vốn phải thu trừ phải trả từ dương thành âm.
- **Còn hở:** chỉ hứa 92% trong khi giao được 96–99%, nên chỉ ăn nửa giá.

**R1 → R2 (22,53% → 29,38%).**

**Đóng góp vào ROI, R1 → R2 (điểm %)**

| Mục | điểm | Chi tiết |
|---|---|---|
| Doanh thu hợp đồng SAVE | +9,43 | +€349.478 |
| Doanh thu hợp đồng Convi | +4,65 | +€172.214 |
| Doanh thu hợp đồng Super | +2,40 | +€89.089 |
| Thưởng / phạt SL SAVE | −3,49 | −€129.519 |
| Thưởng / phạt SL Convi | −1,31 | −€48.635 |
| Thưởng / phạt SL Super | −0,85 | −€31.541 |
| Lương dây chuyền | +2,16 | +€80.000 |
| Sản xuất khác (máy, trộn, tăng ca) | −0,62 | −€23.014 |
| Mua nguyên liệu | −2,52 | −€93.536 |
| Overhead (điện, nước, Other) | −1,08 | −€40.040 |
| Hàng hủy (scrap) | −0,35 | −€13.104 |
| Chỗ chứa + lãi tồn kho | −0,11 | −€4.154 |
| Nhân công kho + kiểm hàng | −0,59 | −€21.690 |
| Phân phối, hành chính, dự án, lãi | −0,28 | −€10.415 |
| Vốn (Investment) tăng | −0,57 | +€94.047 |

Phép tính trên số [game]: thay đổi của mỗi dòng ÷ Investment R2; dòng vốn tính riêng. Cộng lại đúng 6,85 điểm.

- Cộng cả hợp đồng và thưởng/phạt, SAVE mang thêm €219.958, Convi €123.579, Super €57.548. [game]
- Bán thêm thì phải mua thêm: nguyên liệu +€93.536, Other +€18.324 (3% doanh thu hợp đồng), điện +€18.144. [game]
- Bớt được một chỗ lớn: lương dây chuyền −€80.000 nhờ TopSpeed 1. [game]

**Bảng điểm 33 quyết định R2** (19 đúng, 4 sai, 2 một phần, 4 hòa, 4 chưa chấm được). Chi tiết từng cái: mục 7 của `notes/gemini_R2_tu_A_den_Z.md`.

| Phòng | Quyết định | Chấm | Lý do |
|---|---|---|---|
| Purchasing | Pack 1L (Tight): hạ cam kết giao đúng hẹn 87% → 82% | ĐÚNG | Giá giảm chắc chắn, hàng không đứt. |
| Purchasing | PET (Transparant): hạ cam kết 93% → 88% | HÒA | Giá rẻ hơn, nhưng hàng trễ ăn lại gần hết phần lời. |
| Purchasing | Orange (Squeeze): hạ cam kết 88% → 85%, không xuống 83% | ĐÚNG | Có lời nhưng mỏng khi tính cả safety stock cam phải tăng theo; dừng ở 85% là đúng. |
| Purchasing | Vitamin C (C Plus Plus): hạ cam kết 90% → 85% | ĐÚNG | Lợi nhỏ, rủi ro nhỏ. |
| Purchasing | Giữ Bio Mango 98%, giữ 5 NCC, trả tiền sau 8 tuần, không mua hai nguồn | ĐÚNG | NCC không hạ cam kết thì giữ hẹn y như R1, đúng như một nhóm đối chứng. |
| Operations | Đổi dây chuyền Swiss Fill 1 → TopSpeed 1 | ĐÚNG | Cược lớn nhất của phòng và thắng. Kế hoạch sản xuất đạt 94,3%, bằng mức tốt nhất dải các đội. |
| Operations | Giữ 4 ca (144 giờ/tuần) | ĐÚNG | Giờ trống chính là lớp đệm giữ mức giao hàng. |
| Operations | Giữ gói năng lực: SMED, tăng tốc, bảo trì "A little", training sửa hỏng | ĐÚNG | Bốn ô rẻ, ô nào bỏ cũng mất từ gần 1 đến hơn 2 điểm ROI trong model. |
| Operations | Bật kiểm hàng đầu vào cho Tight (Pack) và Transparant (PET) | CHƯA CHẤM ĐƯỢC | Tốn khoảng 0,4–0,5 điểm ROI thấy được; lợi (máy không hỏng nặng) thì không đo được. |
| Operations | Kho nguyên liệu: 500 → 400 chỗ, giữ 2 người, nhận hàng 3 ngày | ĐÚNG | Lời nhỏ nhưng thật. |
| Operations | Kho thành phẩm: 1.465 → 1.425 chỗ, giữ 3 người | HÒA | Số chỗ gần như không quan trọng trong khoảng 1.425–1.475. Đỉnh tồn mới quan trọng. |
| Operations | Giữ máy trộn Fruitmix MQ, một dây chuyền duy nhất | ĐÚNG | Máy trộn không phải điểm nghẽn. |
| Sales | Super: hứa giao 92% → 96% | ĐÚNG | 96% là đúng chỗ; 97% cũng gần như bằng. |
| Sales | Convi: hứa giao 92% → 97% | ĐÚNG | Hứa đúng, còn để lại khoảng €8.400 vì hơi dè. |
| Sales | SAVE: hứa giao 92% → 96%, giao được 95,0% | SAI | Nâng khỏi 92% là đúng, nhưng 96% là quá tay 1 điểm. Sai lầm đắt nhất của R2. |
| Sales | Shelf life hứa cả 3 khách: 68% → 72% | ĐÚNG | CI tăng đáng tiền hơn phần hàng hủy thêm. |
| Sales | Super: khuyến mãi Light → None | ĐÚNG | Lợi nhỏ, lại bớt được một nguồn dao động. |
| Sales | Convi: khuyến mãi Light → Heavy | ĐÚNG | Bán được nhiều hơn dự kiến mà mức giao vẫn 98,4%. |
| Sales | SAVE: khuyến mãi Light → Heavy (horizon Long) | MỘT PHẦN | Doanh thu đúng, nhưng không tăng đệm hàng tương xứng nên một phần quay lại thành tiền phạt. |
| Sales | Forecast: 0% → +5% cho cả 6 SKU | ĐÚNG | +5% gần sự thật hơn +10%; thiếu một chút. |
| Sales | Super đổi Box → Pallet, Convi đổi Pallet layer → Pallet | CHƯA CHẤM ĐƯỢC | Model nói bớt khoảng €12.000 thời vụ, game lại tăng €11.368 vì lượng và ngày đỉnh cùng tăng. |
| Sales | Giữ order deadline, payment term 1 tuần, chia hàng Proportional, đủ 15 ô sản phẩm | CHƯA CHẤM ĐƯỢC | Payment term thì đúng. Deadline SAVE 20.00 vẫn là nghi phạm chưa thử. |
| Supply Chain | Orange 1L: production interval 4 → 3 ngày, safety stock 2,8 → 3,1 tuần | MỘT PHẦN | Chu kỳ 3 ngày có lợi; thêm 0,3 tuần tồn trên SKU lớn nhất thì model cho là lỗ. |
| Supply Chain | C-power 1L: giữ interval 6 ngày, safety stock 2,5 → 2,1 tuần | SAI | Cắt đệm đúng SKU mà nhu cầu bắt đầu giật mạnh nhất. |
| Supply Chain | Mango 1L: interval 15 → 14 ngày, safety stock 2,2 → 1,8 tuần | HÒA | Vừa hủy nhiều vừa thiếu hàng, đổi chút ít không ăn thua. |
| Supply Chain | Orange PET: interval 8 → 6 ngày, safety stock 2 → 2,1 tuần | ĐÚNG | Cặp chu kỳ ngắn hơn và đệm giữ nguyên là công thức chạy tốt nhất R2. |
| Supply Chain | C-power PET: giữ interval 15 ngày, safety stock 2,7 → 2 tuần | SAI | Bằng chứng rõ nhất rằng cắt đệm làm tụt giao hàng: nhu cầu không giật thêm mà giao vẫn rơi. |
| Supply Chain | Mango PET: giữ interval 10 ngày, safety stock 2,4 → 2 tuần | SAI | Dư đệm của R1 là dư khi Light, không phải khi Heavy. |
| Supply Chain | Cam: safety stock 4 → 4,8 tuần, giữ lot 0,5 tuần | ĐÚNG | Tốn €24.719 vốn và €6.440 thuê bồn, đổi lấy cam không đứt dù NCC trễ gần 30%. |
| Supply Chain | Pack: safety stock 2,1 → 3,1 tuần, giữ lot 1,2 tuần | ĐÚNG | Thêm €5.416 vốn, không bao giờ thiếu. |
| Supply Chain | PET: giữ safety stock 1,4 tuần, lot 0,3 → 0,1 tuần | HÒA | Tồn giảm €2.286 nhưng thêm 12 chuyến phải nhận và kiểm. Phần lớn khoản lời model báo là mức giao tăng, mà game không cho thấy. |
| Supply Chain | Xoài và Vitamin C: xoài 4,6 → 4 tuần; Vitamin C 4,4 → 5 tuần, lot 2,1 → 2 | ĐÚNG | Hai ô nhỏ, đi đúng hướng. |
| Supply Chain | Giữ frozen period 3 tuần | CHƯA CHẤM ĐƯỢC | Chưa ai biết 3 tuần có phải mức tốt. |

**Vì sao SAVE chỉ giao được 95%.**

**SAVE: giao đủ theo dòng đơn từng sản phẩm, R1 và R2 [game]** (Mức hứa R2: 96%)

| Sản phẩm | Round 1 | Round 2 | Đổi (điểm) |
|---|---|---|---|
| Orange 1L (thêm đệm) | 97,8% | 96,6% | −1,2 |
| C-power 1L (cắt đệm) | 96,2% | 94,1% | −2,1 |
| Mango 1L (cắt đệm) | 92,2% | 91,8% | −0,4 |
| Orange PET (thêm đệm) | 97,5% | 97,3% | −0,2 |
| C-power PET (cắt đệm) | 96,2% | 93,7% | −2,5 |
| Mango PET (cắt đệm) | 97,3% | 95,3% | −2,0 |

- Cộng cú tụt của 6 mã rồi chia 6 ra đúng 1,4 điểm, bằng cú tụt của cả khách SAVE (96,4% → 95,0%). [suy luận]
- Bốn mã bị cắt safety stock gây 1,17 điểm trong đó. Nếu bốn mã giữ nguyên mức R1, SAVE giao khoảng 96,2% và **không bị phạt**. [suy luận, là cận trên]
- C-power PET là bằng chứng rõ nhất: nhu cầu gần như không giật thêm, chỉ bị cắt đệm 2,7 → 2 tuần, mà tụt 2,5 điểm. Vitamin C, nguyên liệu riêng của nó, cũng không thiếu hơn R1 (đủ 98,1% → 98,4%). [game]
- Orange PET thì ngược lại: Heavy, nhu cầu giật mạnh, nhưng rút chu kỳ còn 6 ngày và không cắt đệm, nên gần như không tụt. [game]

> Chưa chứng minh được hoàn toàn. Khi thử trả cả sáu safety stock về R1, model chỉ thấy SAVE tăng 0,63 điểm. Hoặc model nhạy quá ít với đệm, hoặc phần lớn cú tụt là do đơn dồn cục. Đây là câu hỏi quan trọng nhất còn để ngỏ.

## 7. Model: chạy thế nào, hệ số gì

- Hàm thuần `simulate(quyết định, dữ liệu) → kết quả`, TypeScript, chạy trong trình duyệt.
- **Neo R0:** số hiển thị = số R0 của game × (model kịch bản ÷ model R0). Không đổi ô nào thì ra đúng R0 tới từng đồng.
- **CI không tính bằng công thức**, mà tra bảng đo bằng nút Negotiate trong game. Không ngoại suy ra ngoài bảng.
- Chuỗi nhạy nhất: ô → đạt kế hoạch hoặc đủ nguyên liệu → mức giao SKU → mức giao khách → phạt.

1. **Nhu cầu**: lượng gốc từng khách × sản phẩm, cộng phần bán thêm do khuyến mãi. Forecast lệch thì tồn và đặt hàng lệch theo.
2. **Nguyên liệu**: safety stock, lot size, trade unit, độ đúng hẹn NCC → tồn, số chuyến, xác suất thiếu.
3. **Dây chuyền**: production interval → số lô → giờ đổi hàng; cộng giờ chạy, hỏng, bảo trì so với giờ ca → tỷ lệ đạt kế hoạch.
4. **Giao hàng**: safety stock TP + đạt kế hoạch + thiếu nguyên liệu → mức giao từng sản phẩm → trung bình theo dòng đơn ra mức giao từng khách.
5. **Doanh thu**: giá theo contract index. Giao thiếu so với hứa thì giá tụt gấp đôi, giao dư được cộng một nửa.
6. **Kho và hàng hủy**: diễn lại 130 ngày để ra ngày đỉnh, tràn, thời vụ; tuổi hàng so với shelf life hứa → hủy.
7. **Tài chính**: cộng từng dòng lãi lỗ và vốn → ROI.

> Model neo vào số Round 0: không đổi gì thì ra đúng Round 0. Nó tính phần **chênh** do quyết định, nên càng xa Round 0 càng dễ lệch.

**Công thức:** 12 công thức chính ở mục 2 của `notes/gemini_R2_tu_A_den_Z.md`. Code ở `src/model/`.

**Hệ số đang chạy** (sinh từ `COEFFS`; giá trị đúng là cột 2, chữ "mặc định" trong phần ý nghĩa có thể là ghi chú cũ):

| Hệ số | Giá trị | Ý nghĩa | Trạng thái |
|---|---|---|---|
| `outOfRangeFactor` | 2 | Mốc "ngoài vùng dữ liệu R0" (mức thiếu SL ÷ mức thiếu R0) | chưa xác minh |
| `penaltyShortfallExponent` | 1,25 | Số mũ penalty theo mức thiếu SL (1 = tuyến tính) | đã xác minh |
| `capacitySlopeB` | 1,1 | V1 phương án B — mũ của phần capacity: mức thiếu SL (không do NL) × ((1 − adherence capacity mới) ÷ (1 − R0))^mũ | chưa xác minh |
| `capacitySlopeC` | 0,55 | V1 phương án C — mũ phần capacity (thận trọng) | chưa xác minh |
| `otherContractedShare` | 0,03 | Other (overhead) tăng theo Contracted sales revenue | đã xác minh |
| `otherContractedRule` | 1 | Công tắc: Other = R0 + COEFFS.otherContractedShare × Δ Contracted sales (1 = bật) hay giữ số R0 như người dùng chốt 25/11 (0 = mặc định) | đã xác minh |
| `rmInspectionCostLine` | 1 | Công tắc: dòng P&L riêng "Raw materials inspection" = 2 giờ × €42 × dòng nhận hàng của NL bật RM inspection (1 = bật, 0 = không có dòng — như trước 18/12) | đã xác minh |
| `deadlineOfficialRule` | 0 | Công tắc: vòng CHÍNH THỨC dùng COEFFS.deadlineShortagePerHourOfficial (1 = bật) hay COEFFS.deadlineShortagePerHour như trial (0 = mặc định) | đã xác minh |
| `customerSlLineWeights` | 1 | Công tắc: gộp SL SKU → SL khách theo SỐ DÒNG ĐƠN của từng cặp khách × SKU, cộng thẳng (1 = bật) hay theo SỐ ĐƠN VỊ bán + mũ 1,7 (0 = như trước 19/12) | đã xác minh |
| `energyPerRunHourShare` | 0,0045 | Energy theo giờ chạy dây chuyền (tỷ lệ của Energy R0 / giờ run/tuần) | đã xác minh |
| `energyLitersRule` | 1 | Công tắc: Energy theo luật game €0,030 × lít đóng chai (1 = bật) hay theo giờ run COEFFS.energyPerRunHourShare (0 = tắt, mặc định) | đã xác minh |
| `scrapObsoleteElasticity` | 0,7 | C2 — Costs of scrap theo giá trị obsolete (mũ co giãn) | đã xác minh |
| `obsoleteAgeSpreadScale` | 4 | C2 — độ phân tán tuổi tồn kịch bản so với σ hiệu chỉnh R0 | đã xác minh |
| `fgProtectionSigmaScale` | 1,1 | SL thành phẩm — hệ số σ bảo vệ của safety stock TP (σ tuần × √(interval + frozen) × hệ số) | chưa xác minh |
| `orderTradeUnitRounding` | 1 | Cỡ đơn nguyên liệu khi trade unit khác Round 0: 1 = làm tròn lên bội số xe/bồn, 0 = giữ đúng lot size (tối thiểu 1 xe/bồn) | chưa xác minh |
| `outsourceFgDays` | 130 | Thuê ngoài kho thành phẩm (R3): số ngày tính phí lưu / pallet / ngày trong 1 round | chưa xác minh |
| `mccBenefitShare` | 0 | MCC (R3): phần lợi ích tối đa đạt được (0 = không tính, 1 = đủ −5% phân phối và +0,5% giá bán) | chưa xác minh |
| `forecastBiasWindow` | 1 | Forecast lệch nhu cầu (R2) — phần thiếu / thừa tích lũy trong (interval + frozen) × hệ số tuần trước khi kế hoạch kịp bù | chưa xác minh |
| `obsoleteSpreadIntervalExp` | 0,5 | C2 — độ phân tán tuổi tồn theo production interval: σ × (chu kỳ mới ÷ chu kỳ R0)^mũ | chưa xác minh |
| `salesBonusRate` | 0,00675 | Sales — thưởng khi service level đạt/vượt mức hứa (tỷ lệ trên contracted sales) | đã xác minh |
| `salesPenaltyCiMultiplier` | 2 | Sales — thiếu SL hứa: attained CI tụt = hệ số × (CI hứa − CI bảng tại SL đạt) | đã xác minh |
| `salesPenaltyMaxCiDrop` | 0,3 | Sales — trần phạt: attained CI tụt tối đa (điểm CI) dưới CI hứa | đã xác minh |
| `salesBonusCiShare` | 0,5 | Sales — vượt SL hứa: attained CI tăng = tỷ lệ × (CI bảng tại SL đạt − CI hứa) | đã xác minh |
| `rmLotDispersionExp` | 0,5 | Kho NL — dao động tồn & giờ nhận hàng theo ngày co giãn theo (cỡ đơn mới ÷ cỡ đơn R0)^mũ | đã xác minh |
| `fgBatchDispersionExp` | 0,5 | Kho TP — dao động tồn theo ngày co giãn theo (cỡ mẻ mới ÷ cỡ mẻ R0)^mũ | đã xác minh |
| `rmStockLateShortfall` | 0,4 | Kho NL — tồn TB hụt đi vì NCC giao trễ: × (1 − k × (1 − reliability thực)) | đã xác minh |
| `deliveryWindowSpread` | 1 | Delivery window → độ lệch ngày giao (× σ của phân phối đều ±window) | chưa xác minh |
| `reliabilityDelaySpread` | 2,5 | Reliability NCC → độ lệch ngày giao: σ = hệ số × (1 − reliability) × min(lead time, chu kỳ giao) | đã xác minh |
| `materialSlScale` | 0,65 | Thiếu NL → SL thành phẩm: hệ số nhân lên độ dốc hồi quy R0 (SL pieces theo plan adherence phần NL) | đã xác minh |
| `customerShortageExp` | 1,7 | Mức thiếu SL của khách theo mức thiếu SL SKU (gia quyền nhu cầu khách): mũ của tỷ số so với R0 | đã xác minh |
| `deadlineShortagePerHour` | 0,0015 | Order deadline muộn → khách thiếu thêm (điểm SL tuyệt đối) mỗi giờ sau 12.00, không co theo mức thiếu SKU | chưa xác minh |
| `deadlineShortagePerHourOfficial` | 0,0028 | Như deadlineShortagePerHour (khách thiếu thêm mỗi giờ deadline sau 12.00, cộng thẳng, không co), riêng dữ liệu vòng CHÍNH THỨC | chưa xác minh |
| `promoMidpointRuleOfficial` | 1 | Công tắc (vòng CHÍNH THỨC, BẬT từ 19/12): đổi promotional pressure → % bán thêm = điểm giữa mức mới × 2 (VfM) × 2 (slowmover) theo luật sheet (1 = bật) hay neo % R0 × tỷ số điểm giữa (0) | đã xác minh |
| `shortagePriorityShare` | 0 | Shortage rule = Customer priority: phần thiếu hàng dồn sang khách xếp sau (0 = như Proportional, 1 = dồn hết) | chưa xác minh |
| `slAnchorR2` | 1 | Công tắc (vòng CHÍNH THỨC, BẬT từ 24/12): mức giao từng khách neo vào số thật Round 2, thay cho chuỗi neo R0 | chưa xác minh |
| `slAnchorAdherenceFrom` | 0,8 | Đạt kế hoạch (web) dưới mức này: dùng chuỗi cũ neo R0; trên mức này bắt đầu trộn số neo Round 2 | chưa xác minh |
| `slAnchorAdherenceFull` | 0,86 | Đạt kế hoạch (web) từ mức này: dùng hoàn toàn số neo Round 2 | chưa xác minh |
| `lateLines14` | 0,003 | Order deadline 14.00: phần dòng đơn kho TP soạn không kịp (12.00 = 0) | chưa xác minh |
| `lateLines17` | 0,0065 | Order deadline 17.00: phần dòng đơn kho TP soạn không kịp | chưa xác minh |
| `lateLines20` | 0,0195 | Order deadline 20.00: phần dòng đơn kho TP soạn không kịp | chưa xác minh |
| `lateLinesOutsourced` | 1 | Thuê ngoài kho TP: còn bao nhiêu phần dòng trễ vì deadline (1 = như kho tự làm, 0 = hết trễ) | chưa xác minh |
| `adherenceOvertimeLaw` | 1 | Đạt kế hoạch (phần dây chuyền) = trần × (1 − (overtime + thuê ngoài) ÷ giờ ca), chỉ vòng chính thức; 0 = công thức cũ (hỏng + đổi mã + bảo trì + overtime) | đã xác minh |
| `slAdherenceLog` | 0,08 | Mỗi điểm đạt kế hoạch (phần dây chuyền) mất đi làm phần hụt dòng tăng bao nhiêu (0,08 = +8%), so với bộ Round 2 | chưa xác minh |
| `slPerAdherence` | 0 | Cộng thêm: mỗi điểm đạt kế hoạch (phần dây chuyền) mất đi làm mất thêm bao nhiêu điểm mức giao, không theo tỷ lệ phần hụt | chưa xác minh |
| `shortagePriorityEffectR2` | 1 | Shortage rule = Customer priority: phần tác dụng mô phỏng được tính vào mức giao (0 = như Proportional) | chưa xác minh |
| `slSimEffect` | 1 | Phần tác dụng mô phỏng (đệm, chu kỳ, ưu tiên, horizon, hạn dùng) được tính vào mức giao | chưa xác minh |
| `shelfLifeByCustomer` | 1 | Ba khách hứa hạn dùng khác nhau: hàng hủy và hàng thiếu tính theo mức TRUNG BÌNH theo lượng bán (1) hay theo khách đòi CAO NHẤT (0) — chỉ vòng chính thức | chưa xác minh |
| `shelfByStockR2` | 1 | Hứa hạn dùng khác 72%: phần hụt đo ở đúng độ dày đệm và chu kỳ của kịch bản (1), hay chỉ đo ở đệm Round 2 (0) — chỉ vòng chính thức | chưa xác minh |
| `frozenEffectR2` | 0 | Công tắc thử (TẮT): frozen period vào mức giao và vào nhu cầu nguyên liệu chưa biết trước (chỉ vòng chính thức) | chưa xác minh |
| `slExtraShort` | 0 | Hụt thêm so với Round 2 vì vòng mới xui hơn (chỉ dùng khi thử chịu đòn) | chưa xác minh |
| `mixerSurplusToStock` | 1 | Công tắc (vòng CHÍNH THỨC, BẬT từ 24/12): lít dư do mẻ tối thiểu của máy trộn nằm lại trong tồn, không tính là tiêu thụ thêm | chưa xác minh |
| `rejectByQuality` | 1 | Công tắc (vòng CHÍNH THỨC, BẬT từ 24/12): đổi quality hoặc đổi nhà cung cấp thì tỷ lệ hàng loại dời theo mức thường gặp của quality đó (6 vòng đã chơi) | chưa xác minh |
| `mixerLotsVary` | 0,15 | Vòng CHÍNH THỨC: độ dao động cỡ lô sản xuất khi đếm số mẻ trộn (0 = chia đều rồi làm tròn lên, như trước 24/12) | đã xác minh |
| `orderSizeSmooth` | 1 | Công tắc (vòng CHÍNH THỨC, BẬT từ 24/12): cỡ đơn nguyên liệu trung bình không làm tròn lên bội số xe / bồn | chưa xác minh |
| `dualSourcingCoverage` | 1 | Dual sourcing: phần thiếu hàng NL mà NCC phụ bù được (× reliability NCC phụ), so với mức tính lại với lead time ngắn hơn | chưa xác minh |
| `reliabilityCutFactor` | 2 | Hạ agreed delivery reliability 1 điểm → reliability THỰC TẾ của NCC giảm bao nhiêu điểm | đã xác minh |
| `reliabilityRaiseFactor` | 1 | Nâng agreed delivery reliability 1 điểm → reliability THỰC TẾ của NCC tăng bao nhiêu điểm | chưa xác minh |
| `overtimeDisruptionWeight` | 1,25 | Giờ overtime (lao động linh hoạt) và giờ thuê ngoài tính vào "gián đoạn" của plan adherence, so với giờ hỏng đột xuất | chưa xác minh |
| `fgDailyAmplitudeWeight` | 1 | Dao động giờ công kho TP theo ngày co lại theo cỡ mẻ / overflow (1 = co theo tỷ lệ giờ TB từng phần; 0 = giữ dao động R0) | chưa xác minh |
| `changeoverDisruptionWeight` | 0,75 | Giờ changeover tính vào "gián đoạn" của plan adherence, so với giờ hỏng đột xuất | đã xác minh |
| `maintenanceDisruptionWeight` | 1 | Giờ bảo trì có kế hoạch (PM) tính vào "gián đoạn" của plan adherence, so với giờ hỏng đột xuất | đã xác minh |

**Năm đời model trong cùng một code:**

| Đời | Cách bật | Dùng khi |
|---|---|---|
| 25/12 (mặc định) | không làm gì | Như 24/12, thêm hạn dùng tính theo từng khách và theo độ dày đệm. Bộ nào hứa 72% cả ba khách thì ra y số 24/12 |
| 24/12 | đặt `shelfLifeByCustomer` và `shelfByStockR2` về 0 | Mức giao neo Round 2 thật. Bộ Round 2 ra đúng mức giao game; đoán ngược Round 1 lệch dưới 0,5 điểm mỗi khách |
| 22/12 | gán `BEFORE_2412` vào `COEFFS` | Bản đã dùng khi dò ra bộ 9 ô. Mức giao gần như đứng yên khi đổi giờ chốt đơn, luật ưu tiên, đệm |
| Trước 22/12 | gán thêm `BEFORE_2212` | Chỉ để tra lại |
| Trước 19/12 | đặt các công tắc về 0 | Chỉ để tra lịch sử |

## 8. Model đáng tin đến đâu

| Round | ROI model − game trước 22/12 (điểm) | 22/12 (điểm) | 25/12, đang chạy (điểm) |
|---|---|---|---|
| Thử R1 | +0,36 | +0,27 | +0,27 |
| Thử R2 | +0,40 | +0,72 | +0,72 |
| Chính thức R1 | −1,76 | −1,16 | −0,78 |
| Chính thức R2 | −1,36 | +0,66 | +0,35 |

- Bảng trên là chấm lại **sau khi biết kết quả**, với số NCC thật. Sai số lúc nộp bài lớn hơn: R1 −4,09, R2 +2,87 điểm.
- Bước nhảy R1 → R2: game +6,85 điểm; model trước 22/12 +7,25; bản 22/12 +8,67; bản đang chạy +7,98.
- **Đã trả lời câu "model có nhạy đủ với đệm không" (24/12):** không, bản cũ nhạy yếu 3–5 lần. Bản neo Round 2 đoán ngược Round 1: 4 mã bị cắt đệm hụt thêm tổng 8,0 điểm, game thật 6,2 điểm.
- **Bảng dưới là của bản 22/12**, giữ để hiểu các tài liệu cũ.

| Chỗ sai | R1 (model − game) | R2 (model − game) | Khi dùng cho R3 |
|---|---|---|---|
| ROI | −1,16 điểm | +0,66 điểm | Đây là độ lệch khi đã biết kết quả. Dự báo trước khi nộp phải chừa 3–4 điểm, xem bảng dưới |
| Mức giao Convi | −1,2 điểm | −1,5 điểm | Cộng khoảng 1,3 điểm rồi mới chọn mức hứa |
| Mức giao SAVE | −0,3 điểm | +0,2 điểm | Khớp, nhưng vẫn chừa nửa điểm khi hứa |
| Đạt kế hoạch sản xuất | −2,1 điểm | −3,7 điểm | Model bi quan. Đừng thêm ca chỉ vì con số này |
| Tiền mua nguyên liệu | −€1.395 | −€19.877 | Heavy thì model mua thiếu: cộng thêm 1–2% |
| Thời vụ kho TP | +€8.305 | −€10.322 | Ngược chiều hai round, chưa hiểu. Đừng tin số này |
| Thời vụ kho NL | −€6.216 | −€6.850 | Luôn thiếu: cộng khoảng €6.500 |
| Hàng hủy | +€10.860 | +€3.950 | Hơi cao |

Dùng số NCC thật. [model]

**Dự báo trước khi nộp thì lệch lớn hơn nhiều**

| Round chính thức | Model báo lúc nộp | Game ra | Lệch |
|---|---|---|---|
| R1 | 18,44% | 22,53% | −4,09 điểm |
| R2 | 32,25% | 29,38% | +2,87 điểm |

Mới có hai lần và ngược chiều nhau. Bước nhảy R1 → R2: game +6,85 điểm, model trước 22/12 +7,25, model sau 22/12 +8,67. Tức là bản mới khớp từng round hơn nhưng đoán bước nhảy kém hơn. So phương án R3 thì nên chạy cả hai bản và chọn phương án thắng ở cả hai.

**Thứ model chưa có, nên quyết định phải tự nghĩ thêm**

- Khuyến mãi Heavy làm đơn giật mạnh hơn. Mới có một round Heavy nên chưa đủ bằng chứng để đưa vào.
- Pack và PET bị loại nhiều hơn từ R2, do kiểm hàng hoặc do dung sai Narrow của TopSpeed 1: hai thứ đổi cùng lúc nên chưa tách được.
- Số lần giao PET thật (39) cao hơn model.
- Frozen period, và đơn dồn vào một tuần.
- Số lô thật ít hơn lý thuyết khi chu kỳ sản xuất rất ngắn.

**Model chưa tính, đổi ô mà số đứng yên không có nghĩa là vô hại:**

- Frozen period. Công tắc thử `frozenEffectR2` đang tắt nên ô này không đổi số nào. Đo riêng ngoài web, tính cả lợi lẫn hại: 2, 3, 4 tuần hòa nhau, 1, 5, 6 tuần thua (ASSUMPTIONS 70.4).
- Heavy làm đơn giật mạnh hơn.
- Kiểm hàng làm máy bớt hỏng, và kiểm hàng hoặc Narrow làm hàng bị loại nhiều hơn.
- Giờ công kho thành phẩm theo giờ chốt đơn (mức giao thì đã tính).
- Chi phí VMI, MCC, supplier development: có phí, chưa có lợi ích.

## 9. Rút ra từ bài của Gemini

Bảng đầy đủ kèm bằng chứng: `notes/gemini_R2_kiem_lai.md`. Ba điều phải nhớ:

1. **So theo cặp, không so từng ô.** Hạ cam kết NCC đi với safety stock nguyên liệu. Heavy đi với forecast, safety stock thành phẩm và mức hứa. Bảng đối chứng từng ô của ta đã thổi phồng Heavy của SAVE: +2,33 còn khoảng +1,6 đến +1,8 khi cho forecast đi cùng, và vẫn chưa trừ phần đơn giật mạnh. Heavy của Convi cũng vậy: +0,91 là số **chưa** cho forecast đi cùng; tính cặp thì khoảng +0,6 đến +0,9 (model mới 0,69–0,74; model trước 22/12 0,58–0,92, forecast khi Light từ 0 đến +3%). [model]
2. **Hai ô chưa thử ở vòng chính thức:** Order deadline của SAVE và Frozen period. Vòng thử đã có phép thử giờ chốt đơn: dời Dominick's 12.00 → 20.00 thì mức giao tụt 2,19 điểm.
3. **Hai thay đổi cùng lúc thì không quy công được.** Kiểm hàng và TopSpeed 1 là ví dụ. Ở R3, ghi trước phép thử nào đang đổi chung với cái gì.

## 10. Việc cho model trước khi quyết R3

Chỉ sửa khi có bằng chứng từ hai round hoặc hai nguồn. Xếp theo giá trị:

| # | Việc | Bằng chứng đang có | Cách làm |
|---|---|---|---|
| 1 | Nối lựa chọn mới R3 vào model | Phí và luật đã đọc: `notes/R3_official_doc_file.md` mục 2 | ĐÃ XONG 23/12 (ASSUMPTIONS mục 66). Còn hở: 130 hay 182 ngày, lợi ích MCC, người và điện của module PET |
| 2 | Heavy làm nhu cầu giật mạnh hơn | Một round (R2). CV² mới = CV² gốc + Σ tỷ trọng khách² × 0,6²: sai số 0,146 → 0,066 | Viết thành công tắc, mặc định TẮT. Bật khi thử kịch bản xấu |
| 3 | Mức giao Convi thấp hơn game 1,2–1,5 điểm | Hai round chính thức | ĐÃ XONG 24/12: mức giao neo Round 2 thật. Đoán ngược Round 1 ra 99,2 so 99,1% |
| 4 | Số lần giao và cỡ đơn PET | R1 27,1 lần, R2 39,1 lần; mỗi lần 0,67–0,96 tuần mua dù lot nhập 0,1–0,3 | Dò quy tắc cỡ đơn thật bằng cả vòng thử (173.480 chai ở lot 0,3). Sửa luôn chu kỳ dùng trong công thức thiếu nguyên liệu |
| 5 | Mua nguyên liệu R2 thiếu €19.877 | R2 nhiều; R1 chỉ €1.395 | Kiểm hàng bị loại, hao khởi động và hàng hủy đã vào lượng mua đủ chưa |
| 6 | Độ nhạy với safety stock thành phẩm | Cắt đệm kéo SAVE xuống bao nhiêu là **chưa biết**. Số game gợi ý tối đa khoảng 1,2 điểm mức giao, lẫn với Heavy [suy luận]. Model chỉ thấy 0,14 (trả cả 6 mã về R1) đến 0,27 (trả 4 mã bị cắt). C-power PET R2 là ca sạch nhất, một điểm | ĐÃ XONG 24/12: đo bằng mô phỏng từng ngày, nhạy gấp 3–5 lần bản cũ (ASSUMPTIONS 68). Bộ chấm có sẵn tình huống nửa tác dụng |
| 7 | Order deadline → mức giao | Hướng rõ, độ lớn từ 0,15 đến 0,5 điểm mỗi giờ | ĐÃ XONG 24/12: theo từng mốc giờ, đo ở vòng thử + 90 ô khách × mã × vòng. Đừng bật `deadlineOfficialRule` |
| 8 | Thời vụ kho thành phẩm sai ngược chiều hai round | R1 +€8,3 nghìn, R2 −€10,3 nghìn | Có giờ công từng ngày của cả ba round trong JSON để dò. Đừng bỏ hệ số 1,3 |
| 9 | Frozen period | Sáu round đều 3 tuần | Có công tắc thử, mặc định tắt: chỉ đo được chiều lợi. Đo hai chiều ngoài web: 2, 3, 4 tuần hòa (ASSUMPTIONS 70.4). Giữ 3 |
| 10 | Tách phần forecast thiếu khỏi mốc Round 2 | Bias Round 2 −1,5 đến −2,1% [game] | ĐÃ XONG 24/12: mốc dùng forecast +5% đã nộp (ASSUMPTIONS 69.12) |
| 11 | Đạt kế hoạch kém đi thì giao kém đi bao nhiêu | Mỗi điểm làm phần đang hụt tăng 8% (hồi quy 6–10%). Chưa vòng chính thức nào chạy 3 ca với TopSpeed 1 | Nếu Round 3 chạy 3 ca: so đạt kế hoạch (đoán 90–92%), giờ làm thêm (đoán 4–5 giờ/tuần) và mức giao, rồi chỉnh `slAdherenceLog` |
| 12 | Web tính dư hủy hàng và thời vụ kho thành phẩm ở Round 1 | +€11.093 và +€8.860; Round 2 hủy hàng +€4.660, thời vụ −€9.021 | Vì vậy ROI Round 1 web thấp hơn game 0,78 điểm. Cần thêm một vòng để biết chỉnh ô nào |
| 13 | Hạn dùng hứa riêng từng khách | Luật [game] rõ, nhưng 6 vòng đều hứa ba khách bằng nhau | ĐÃ nối 25/12 (ASSUMPTIONS 70). Nếu Round 3 nộp bộ 15 ô: so tỷ lệ hủy C-power 1 liter và Mango 1 liter. Khoảng 3 và 8% là đúng luật, khoảng 7 và 15% là đoán sai (đặt `shelfLifeByCustomer` về 0). Đúng thì Round 4 nâng Super lên 80–84%, SAVE 66% |

Sau **mỗi** lần sửa: chạy lại đủ sáu round (`npx tsx scripts/backtest-all.ts`), toàn bộ test, ghi một mục `ASSUMPTIONS.md`. Round cũ xấu đi thì báo, không giữ lén. Không nới ngưỡng, không xóa test.

**Lựa chọn mới R3: đã có giá.** Bảng phí, ROI ước tính và chỗ thiếu ở `notes/R3_official_doc_file.md`. Tóm tắt [suy luận]: kho thành phẩm thuê ngoài kiểu Conventional khoảng +0,76 điểm; tự thổi chai PET gần hòa vốn (−0,09 đến +0,22); supplier development lỗ. Bảng CI không đổi so với R2.

## 11. Muốn ROI cao hơn thì cần bao nhiêu tiền

Giữ nguyên Investment R2 (€3.707.169), mỗi 1 điểm ROI = €37.072 Operating profit [suy luận].

| ROI R3 | Tăng | Operating profit phải thêm |
|---|---|---|
| 31,4% | +2 điểm | €74.055 |
| 32,4% | +3 điểm | €111.126 |
| 34,4% | +5 điểm | €185.270 |
| 36,4% | +7 điểm | €259.413 |

- **Gần chắc, khoảng 1 điểm:** hứa đúng mức. Nếu giao y như R2 mà hứa Super 97, Convi 98, SAVE 95 thì thêm khoảng €37 nghìn [suy luận].
- **Có cơ sở, chưa chắc:** giữ đệm SKU nhỏ khi Heavy, Order deadline SAVE, giảm tồn và hàng hủy.
- **Giảm tồn ở đâu:** không cắt thêm đệm SKU nhỏ (C-power 1L, Mango 1L, C-power PET, Mango PET). Muốn giảm tồn thì xét Orange 1L, nguyên liệu và production interval. Đây là hướng để thử, chưa phải kế hoạch.
- **Muốn hơn 3 điểm** thì phải gộp nhiều đòn hoặc thêm doanh thu; file R3 cho thấy không lựa chọn mới nào một mình đáng quá 1 điểm (PET tại chỗ gần hòa vốn vì vốn €700.000). R2 kém đầu dải doanh thu €261.015 [game].
- Đội đầu R2 chỉ 31,33%. +6 hay +7 điểm là vượt xa đội đầu của R2: nói thẳng với người dùng khi số chưa đỡ được, không ép model ra số đẹp.

## 12. File Excel và cách nhận file Round 3

**File đang có** (`data/official/`):

| File | Là gì | Sinh ra |
|---|---|---|
| `TFC_Official_R0.xlsx` | Kết quả và quyết định gốc R0, Info Center, bảng Analysis | `src/data/official/round0.json` |
| `TFC_Official_R1.xlsx` | Màn hình R1 trước khi nộp: ô nhập, chợ NCC, bảng CI | gộp vào `round0.json` (bảng CI) |
| `TFC_Official_R1_KQ.xlsx` | Kết quả R1 | `round1_results.json` |
| `TFC_Official_R2.xlsx` | Màn hình R2: ô nhập, cái mới, CI, production interval tool, bấm thử | `round2.json` |
| `TFC_Official_R2_KQ.xlsx` | Kết quả R2 | `round2_results.json` |
| `TFC_Official_R3.xlsx` | Màn hình R3 trước khi nộp: ô nhập, cái mới, CI, NCC, interval tool | `round3.json` |

**Quy ước tên tab:** `R2_<phòng>_<nội dung>`, phòng là Pur, Ops, Sales, SC. File màn hình có `_decisions`, `_market`, `_options`, `_moi` (cái mới), `_inbox`, `_kpi`, `_negotiate` (đo CI), `GHI_CHU_i_` (chữ trong bóng đèn). File kết quả có `_Finance`, `_supplier`, `_component`, `_warehousing_daily`, `_customer_product`, `_SC_daily`, `_weekly_demand`, và các tab `AN_` (nhiều round trong một bảng).

**R2 khác R1 ở đâu:** mở chọn máy trộn và dây chuyền, gán SKU cho máy, dual sourcing (chỉ cam, xoài, Vitamin C; €40.000 một năm mỗi NCC phụ), khuyến mãi, forecast, bỏ SKU theo khách, shortage rule, production interval tool. Service level type và promotion horizon vẫn khóa ở R2. Inbox sau R2 nói promotion horizon nay đàm phán được.

**Các bước nhận file Round 3. Bước 1–8 đã xong ngày 22/12; round sau làm y như vậy:**

1. `git fetch`, về bản `main` mới nhất, nhánh riêng, `npm install`, `npm run verify` xanh. Lần gần nhất: 964/964 test.
2. Đưa file vào `data/official/TFC_Official_R3.xlsx`. Không đè file nào.
3. Liệt kê mọi tab, số dòng, ô "thiếu", tab trống. Đọc hết `README`, `TIEN_DO`, `GHI_CHU_i`, `_moi`, `_inbox` trước.
4. **So R3 với R2, từng ô:** lựa chọn mới; ô mở khóa; giá, máy, NCC, nhu cầu, giới hạn nhập; và **bảng CI R3 với R2 theo từng mức**. Đừng coi bảng CI R2 còn đúng.
5. Kiểm ô đang nhập sẵn trong R3 có trùng bộ đã nộp R2 không.
6. Viết `scripts/build-data-official-r3.ts` theo mẫu `build-data-official-r2.ts`, đọc theo tiêu đề cột → `round3.json`, kèm test số = đúng sheet.
7. Viết `notes/R3_official_doc_file.md`: cái mới, luật từng cái, chắc hay ước lượng, thiếu gì.
8. **DỪNG. Báo người dùng:** cái gì mới, đáng bao nhiêu điểm ROI gộp, thiếu dữ liệu nào, đề nghị làm gì trước. Chờ gật.
9. Sau khi gật: nối lựa chọn mới vào model, sửa mục 10, rồi mới tìm phương án.

**Danh sách đã xin cho file R3** (có đủ, trừ công suất và nhân công module PET; chỗ thiếu mới ở `notes/R3_official_doc_file.md` mục 5)**:** CI của Order deadline SAVE ở 17.00; CI mức hứa 92–99% từng khách; shelf life 72–76%; cam kết NCC từng 1 điểm (nhất là Transparant 88–93, Squeeze 85–88); promotion horizon; phí, vốn, công suất, nhân công của module thổi chai PET và giá phôi; phí VMI, MCC, supplier development, thuê ngoài kho; frozen period còn mở không.

## 12b. Khi có file kết quả Round 3 và màn hình Round 4 (việc tiếp theo)

**Kết quả Round 3 trước, Round 4 sau.** Làm như mục 12, thêm các điểm sau:

1. Đưa file vào `data/official/TFC_Official_R3_KQ.xlsx` và `data/official/TFC_Official_R4.xlsx`. Quét tên người thật trước khi commit: tab Inbox, log và cột User của Ranking hay có tên.
2. Viết `scripts/build-data-official-r3-kq.ts` theo mẫu R2 (`build-data-official-r2-kq.ts`), kèm test số = đúng sheet, rồi cho web chấm lại đúng bộ đã nộp và so **từng dòng** với game.
3. Sáu số phải xem trước. Cột "web đoán" do máy tính lại mỗi lần dựng file này [model]:

| Số trong file Round 3 | Web đoán | Nếu ra thế này | Thì Round 4 |
|---|---|---|---|
| Đạt kế hoạch sản xuất | 90,6% | dưới 88% | về 4 ca, SAVE hứa 97% |
| Làm thêm giờ mỗi tuần | 4,4 giờ | trên 8 giờ | tính lại số ca trước khi chốt |
| Mức giao SAVE (hứa 96%) | 97,5% | dưới 97% | VMI yếu hơn mình nghĩ, thử chốt đơn 12.00 |
| Hủy C-power 1 liter / Mango 1 liter | 2,6% / 8,5% | quanh 7,3% / 15,3% | hiểu sai luật hạn dùng, trả ba khách về 72% |
| Tiền thuê kho thành phẩm | €202.575 | quanh €277.543 | game tính 182 ngày lịch, quay lại tự làm kho |
| Nhu cầu ba khách | như Round 2 | tăng quá 5% | nâng forecast theo, hoặc về 4 ca |

4. Web lệch dòng nào thì tìm nguyên nhân bằng số của nhiều vòng. **Không chỉnh hệ số cho khớp một vòng.**
5. Round 4: so màn hình với Round 3 từng ô. Đọc trước tiên: Weekly demand và thị phần (Info Center ghi thị phần mỗi khách có thể đổi tối đa 10% tùy đội làm tốt hay kém hơn trung bình các đội; tới màn hình Round 3 chưa thấy chạy, nhưng lần này mình đứng đầu bảng), rồi lựa chọn mới, bảng contract index, giá nhà cung cấp.
6. Đừng lặp quy luật 3 (`notes/R3_quy_luat.md`): vòng vừa rồi giao tốt thì **không cắt đệm mã nhỏ và không nâng lời hứa cùng lúc**.
7. Báo CEO cái gì khớp, cái gì lệch, đáng bao nhiêu điểm ROI, rồi dừng chờ lệnh.

## 13. Cách chọn phương án R3

0. **Dùng bộ chấm mới:** `npx tsx scripts/cham-r3.ts cham <phương án.json>` (10 tình huống, ROI kỳ vọng), `quanh <phương án.json>` (giá trị từng ô), `xacsuat <a.json> <b.json>` (bốc ngẫu nhiên mọi giả định; thêm `cung=0.5` để các cú sốc xấu đến cùng lúc), `ncc <phương án.json>` (thử mọi nhà cung cấp, mỗi nhà với điều khoản tốt nhất của nó), `cau=1.05` (nhu cầu thật cao hơn 5% mà forecast giữ nguyên). Phương án chỉ ghi các ô đổi.
1. Xuất phát từ bộ R2 đã nộp, không làm lại từ đầu.
2. Bản cũ (`BEFORE_2412`, `BEFORE_2212`) chỉ để tra lại, không dùng để chọn: nó coi mức giao gần như đứng yên.
3. Xếp hạng theo ROI khi mức giao trượt 1–1,5 điểm, không theo ROI đẹp nhất. Chạy thêm một bản đơn giật mạnh như R2. Bộ chấm ở dòng 0 đã gồm sẵn các trường hợp này.
4. **Mức hứa:** hứa tới mức mà xác suất giao không tới chỉ khoảng 1/3 (thiếu bị trừ gấp đôi, dư được một nửa). Bộ chấm đã tính dao động. Không cộng bù cho Convi nữa: đó là lỗi của bản cũ.
5. Nhờ AI khác phản biện, nhưng kiểm từng ý.
6. Trước khi nộp, ghi **bảng kỳ vọng** từng dòng để round sau so.
7. Bảng điền cho đội: đúng tên ô như game, đúng thứ tự màn hình, giá trị cũ → mới.
8. Bấm Calculate chung của round là **nộp bài**. Không bao giờ tự bấm hoặc bảo Claude in Chrome bấm.

## 14. Lệnh hay dùng (bạn chạy, không bảo người dùng chạy)

- Kiểm tất cả: `npm run verify`. Nhanh hơn: bốn lệnh song song `npx vitest run --shard=1/4` … `4/4`.
- Quy luật qua 6 vòng thật: `npx tsx scripts/quy-luat.ts`. So sáu round: `npx tsx scripts/backtest-all.ts`. Riêng R2: `npx tsx scripts/backtest-official-r2.ts`.
- So R3 với R2: `npx tsx scripts/so-r3-r2.ts`. Ước tính ROI lựa chọn mới: `npx tsx scripts/uoc-tinh-r3.ts`.
- Đổi từng quyết định R2: `npx tsx scripts/doi-chung-r2.ts`. Đổi theo cặp: `npx tsx scripts/kiem-gemini-r2.ts`.
- Kịch bản bất kỳ: `OFFICIAL=1 npx tsx scripts/eval.ts '[{"name":"A","patch":{...}}]'`. Tối ưu: `scripts/optimize-r2.ts` (xem đầu file).
- Dựng lại báo cáo R2: `npx tsx scripts/bao-cao-r2.ts`. Dựng lại file này: `npx tsx scripts/chat-moi-r3.ts`.
- `npm run data` chỉ đổi dòng thời gian trong `src/data` → `git checkout -- src/data` nếu không có số mới.
- Web chung là GitHub Pages lấy `docs/index.html` trên `main`. Đổi model hoặc giao diện thì `npm run build` và commit cả `dist/` lẫn `docs/`.

## 15. Giữ trí nhớ

- Xong mỗi bước thì ghi kết luận vào file ngay, trước khi trả lời. Chat bị nén được, file thì không.
- Có số R3 mới: cập nhật `scripts/chat-moi-r3.ts` rồi dựng lại file này.
- Vừa bị nén mà thấy mơ hồ: đọc lại mục 0, 7, 10, 12 file này trước khi làm tiếp.
