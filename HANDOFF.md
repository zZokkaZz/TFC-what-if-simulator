# HANDOFF — Đọc file này TRƯỚC TIÊN (phiên Claude mới)

> Cập nhật 03/12/2026: **vòng CHÍNH THỨC, chưa nộp Round 1**. Web mặc định dùng dữ liệu chính thức. Mục 5 liệt kê mọi thay đổi model 02–03/12 và lý do. Mục 6 là checklist bắt buộc khi có kết quả Round 1 chính thức.
> Người dùng: VP Operations, Team 48 (VSCC 2027). Trao đổi tiếng Việt, câu ngắn. Người dùng không đọc code: giải thích bằng số và hậu quả, không bằng tên hàm.

## 1. Thứ tự đọc

1. `HANDOFF.md` (file này).
2. `CLAUDE.md`: luật số 1 KHÔNG BỊA SỐ, kiến trúc.
3. `ASSUMPTIONS.md` **mục 30–36** (vòng chính thức). Mục 1–29 là lịch sử trial, chỉ đọc khi cần.
4. `notes/kiem_dinh_doc_lap.md`: kiểm định model 03/12. Độ nhạy 184 ô, chuỗi nguyên nhân, top 10 rủi ro lạc quan, mục 9 là đối chiếu Info Center.
5. `notes/mentor_sharing_phan_tich.md` và `notes/mentor_buoi_trao_doi_phan_tich.md`: tài liệu mentor, ý nào đã kiểm.
6. `PROGRESS.md` (nhật ký, mới nhất ở trên) và `MODEL_GUIDE.md` (luồng tính).
7. Chạy `npm install`, rồi `npm run verify`. **Phải xanh hết (514 test ngày 03/12) trước khi sửa gì.**

## 2. Đang ở đâu (03/12/2026)

- **Dữ liệu chính thức:** `data/official/TFC_Official_R0.xlsx`, `TFC_Official_R1.xlsx` (quyết định R1 đang nhập + bảng CI Negotiate) và `data/official/R1_Sales_negotiate_them.csv` (18 điểm CI SL đo thêm 03/12). Tất cả qua `scripts/build-data-official.ts` vào `src/data/official/round0.json`. Baseline **ROI −24,14%** đúng sheet (`tests/official-fidelity.test.ts`).
- **Dữ liệu trial** (`data/TFC_Round*.xlsx`, `src/data/*.json`) giữ nguyên để backtest. **Không đè, không xóa.**
- **Ô game khóa ở R1 chính thức** (web đã khóa, `src/ui/dataset.ts` LOCKS): máy trộn (Fruitmix MQ), **dây chuyền (Swiss Fill 1)**, SL type, promotional pressure, promotion horizon. cat.mgmt chỉ để xem. Shortage rule đổi được nhưng không đổi số (hệ số trial = 0).
- **R0 thua chủ yếu vì phạt SL:** €955.744 = 26% contracted [game]. Dây chuyền quá tải: (run + changeover) ÷ giờ ca = 99,5%, overtime 19,3 giờ + thuê ngoài 4,7 giờ, plan adherence 74%. Mọi SKU chạm hạn tuổi tồn 5/5 tuần, obsolete 7,8–12,5%.
- **Chưa lập bộ quyết định R1.** Người dùng sẽ gửi "lệnh 2" (tối ưu ROI, chọn theo ROI thận trọng / SL trượt, kèm thí nghiệm). Phương án mạnh nhất đã thấy (ước lượng): 4 ca + PM Minimal + training + speed + interval 10 ngày: ROI 4,71%, thận trọng 1,23%, SL trượt 2 điểm 1,54%.
- **Nhánh:** `claude/beautiful-fermat-amd1n1`. Người dùng merge PR thường xuyên. Mỗi việc xong: commit, push, mở PR nháp mới (xem mục 4).

## 3. Logic model (đọc trước khi sửa)

```
simulate(inputs, data)  [src/model/simulate.ts]
  1. ops.ts        sản xuất, dây chuyền (giờ, overtime, thuê ngoài, plan adherence), máy trộn, kho NL/TP theo ngày, chi phí
  2. supplyChain.ts availability NL, SL từng SKU (phần nguyên liệu + phần năng lực), obsolete theo tuổi tồn
  3. obsolete ≠ R0 → chạy lại 1–2 với sản lượng bù hàng hủy
  4. sales.ts      SL khách → phạt/thưởng theo BẢNG CI (tableRuleRate), contracted × CI, phải thu
  5. purchasing.ts giá NL × CI (bảng Negotiate) + vận chuyển, phải trả
  6. finance.ts    P&L, Investment, ROI. Kèm ROI "thận trọng" (độ dốc SL theo năng lực ½)
```

**Chỗ nhạy nhất:** mọi ô chạm SL đi qua chuỗi *ô → plan adherence / availability NL → SL SKU → SL khách → phạt*. Ở official, 1 điểm SL SKU ≈ 14 điểm ROI. Hai đầu chuỗi đã kiểm (luật Info Center, luật phạt bảng CI). **Mắt xích giữa mới hiệu chỉnh trên trial**, chưa kiểm bằng official.

## 4. Quy tắc làm việc an toàn

- **Nhánh riêng** `claude/...`, mở **PR nháp**, không push thẳng `main`. Trước khi sửa: `git fetch`, `git merge origin/main`, `npm run verify` xanh.
- **Neo R0:** không đổi quyết định thì mọi số = đúng sheet (official −24,14%, trial −7,68%). Công thức mới phải cho kết quả y hệt ở baseline.
- **Backtest trial R1/R2** (`tests/backtest-r1.test.ts`, `backtest-r2.test.ts`) phải xanh. **Không nới ngưỡng.** Test đỏ vì hành vi đổi có chủ đích: chỉ sửa kỳ vọng khi có bằng chứng (số game hoặc Info Center), ghi lý do ngay trong test, và **nói với người dùng**.
- **Hệ số chỉ ở `src/model/assumptions.ts` (COEFFS / EST)**, có nguồn, trạng thái, nơi dùng (`tests/coeffs.test.ts`). "Đã xác minh" chỉ khi có số round thật.
- **Không gõ tay số game vào code.** Số mới vào qua file trong `data/` rồi build script.
- **CI chỉ từ bảng Negotiate**, cộng dồn, nội suy, không ngoại suy. Reliability 100% → CI ≈ 3 là lỗi game, đã loại.
- **Thử kịch bản: KHÔNG sửa model.** Dùng:
  - `OFFICIAL=1 npx tsx scripts/eval.ts '[{"name":"A","patch":{...}}]'`: in ROI, ROI thận trọng, ROI khi **SL trượt 1 / 2 điểm**, SL khách, KPI.
  - `OFFICIAL=1 npx tsx scripts/sensitivity.ts 2`: đổi từng ô một (184 ô), phân rã các ô đổi ROI > 2 điểm.
  - `maxroi.ts`, `plan-table.ts`, `sweep-terms.ts` (xem đầu file). Script tạm đặt `scripts/zz-*` / `tests/zz-*`, **xóa trước khi commit**.
- **Khi tối ưu:** xếp hạng theo **ROI khi SL trượt / ROI thận trọng**, không theo ROI chính. Giữ biên SL vượt mức hứa ≥ 2 điểm (vượt thì chỉ mất thưởng ½, thiếu thì bị phạt ×2). Ô nào một mình đổi ROI > 2 điểm thì phân rã và nêu mắt xích chưa kiểm. Không dựa vào lợi từ hệ số "chưa xác minh".
- **Chưa có trong model** (đừng để tối ưu khai thác): frozen period, phí đổi máy, deadline → changeover, hàng hủy làm thiếu hàng thêm, promotion (khóa). Changeover model thấp hơn game ~20% (6,0 so với 7,3 giờ/tuần).
- **Hỏi người dùng** khi: đổi số sheet, đổi hệ số người dùng đã chốt, lựa chọn ảnh hưởng ROI mà dữ liệu không quyết được.
- **Đo thêm trong game:** viết prompt cho Claude in Chrome (chỉ đọc, chỉ bấm Calculate trong form Negotiate, không Save / Deal / nộp round). Mẫu: `notes/prompt_chrome_do_CI.md`, `notes/kiem_dinh_doc_lap.md` mục 8.
- **Firebase:** không ghi mã đội vào repo. Đổi `firestore.rules` thì chạy `scripts/test-rules.mjs` và nhắc Publish.
- **Web:** đổi model / UI thì commit cả `dist/` và `docs/` (GitHub Pages phục vụ `docs/index.html` từ `main`). Người dùng thấy số cũ thì nhắc tải lại bỏ cache (Cmd/Ctrl + Shift + R).

## 5. Model đã đổi gì (02–03/12) và vì sao

| Thay đổi | Lý do / bằng chứng | Ghi ở |
|---|---|---|
| Phạt SL theo bảng CI: thiếu SL → attained CI = CI − 2 × (CI − CI bảng tại SL đạt), **neo R0 từng khách** (Super 0,97 · Convi 0,96 · SAVE 0,77). SL ngoài bảng (< 85%) dùng cách cũ | Tài liệu mentor; kiểm bằng SL thật: trial R2 ±0,002 CI, official R0 Super / Convi ±0,006. SAVE lệch (tỷ lệ thật ≈ 1,55) kể cả khi có điểm 86% → neo | ASSUMPTIONS 34, `sales.ts` tableRuleRate, `tests/sales-table-rule.test.ts` |
| Thưởng khi vượt SL = ½ độ tăng CI bảng (trước: phẳng 0,675%) | Khớp 3/3 khách trial R1; Info Center: thưởng nhỏ hơn lợi khi hứa cao từ đầu. **Chưa kiểm official** | ASSUMPTIONS 34 |
| Bảng CI SL official thêm 86%, 95–99% | Đội đo bằng Negotiate 03/12; điểm 90% khớp CI gốc | `data/official/R1_Sales_negotiate_them.csv` |
| ROI thận trọng hạ cả SL **order lines** (trước luôn bằng ROI chính, **lỗi code**) | Khách official và trial đều hứa theo Order lines | ASSUMPTIONS 35, `tests/conservative.test.ts` |
| Nâng agreed reliability → reliability thực tế **không tăng** (`reliabilityRaiseFactor` = 0). Hạ vẫn × 2 | Info Center: NCC giữ cam kết hay không do free capacity và certification; trial: thực tế luôn thấp hơn cam kết | ASSUMPTIONS 36 |
| Safety stock TP làm tuổi tồn (SS + chu kỳ) vượt tuổi cho phép **không còn chống thiếu hàng** | Inbox "Shelf life explanation": safety stock quá cao chỉ tốn chi phí, không nâng service level | ASSUMPTIONS 36, `supplyChain.ts` productRisk |
| Khóa dây chuyền ở dữ liệu chính thức | Màn hình Operations R1 không có ô chọn dây chuyền | ASSUMPTIONS 34 (cập nhật), `dataset.ts` |
| Cảnh báo mới: utilization dây chuyền > 85%, frozen < interval | Mốc của mentor, chỉ cảnh báo, không đổi số | `issues.ts`, `warnings.ts` |

**Đã kiểm bằng Info Center, không đổi số:** intake time (cộng vào lead time + dàn đỉnh giờ nhận), delivery window (→ σ ngày giao), overtime → plan adherence, nhu cầu dự kiến giữ nguyên qua các round (R-2 = R0 official; R0 = R1 = R2 trial).

## 6. CHECKLIST khi có kết quả Round 1 chính thức (bắt buộc, theo thứ tự)

1. **Đưa dữ liệu vào đúng chỗ:** file mới vào `data/official/TFC_Official_R1_ketqua.xlsx` (hoặc tên người dùng đặt), đọc bằng script riêng theo tiêu đề cột. Không đè R0 official, không đụng trial. Thêm `tests/backtest-official-r1.test.ts` theo mẫu `backtest-r2.test.ts`.
2. **So với bảng kỳ vọng đã ghi lúc nộp** (lệnh 2 lưu ở `notes/`): ROI, OP, Investment, SL từng khách, phạt/thưởng, plan adherence, overtime, thuê ngoài, obsolete từng SKU, availability NL, overflow, chi phí chính. Ghi lệch và **dấu của lệch** (model lạc quan hay bi quan).
3. **Kiểm từng giả định chưa xác minh**, mỗi cái ghi "giữ / sửa / chưa đủ dữ liệu":
   - Overtime → plan adherence (trọng số, hệ số k), và **độ dốc SL theo năng lực** (`capacitySlopeB`; ROI thận trọng dùng ½).
   - Khuếch đại SL khách theo SL SKU (`customerShortageExp` 1,4) ở mức thiếu lớn của official.
   - Độ dốc SL theo availability NL (official hồi quy R² 0,37 × `materialSlScale` 0,65).
   - Thưởng ½ (khách nào vượt SL hứa), luật phạt ×2 và neo SAVE.
   - Reliability NCC thực tế so với cam kết (hạ × 2; nâng × 0); NCC mới so với đoán.
   - SMED (0,7 hay 0,77), changeover (model thấp ~20%), obsolete theo tuổi tồn, thí nghiệm interval khác nhau giữa SKU.
4. **Sửa model chỉ khi bằng chứng rõ** và backtest trial vẫn xanh. Mỗi sửa: test mới, ASSUMPTIONS mục mới, báo người dùng cái gì khớp, cái gì là ước lượng.
5. **Đọc kết quả thí nghiệm** người dùng đã cài trong R1 (xem bản chốt của lệnh 2) trước khi kết luận.
6. Cập nhật HANDOFF.md (mục 2, 5) và PROGRESS.md.

## 7. Lịch sử trial (chỉ đọc khi cần)

Round 1 trial: game 5,04%. Round 2 trial: game 9,17% (model lúc nộp 10,54%, lạc quan vì đoán reliability NCC mới cao). Chi tiết: `ROUND1_BACKTEST.md`, `ROUND2_BACKTEST.md`, `notes/round2_bien_ban.md`, ASSUMPTIONS 19–29.

## 8. Câu mở đầu gợi ý cho phiên mới

```text
Đọc HANDOFF.md trước, rồi các file nó liệt kê theo thứ tự. Chạy npm install và npm run verify, báo test bao nhiêu/bao nhiêu và đang ở đâu. Không sửa gì, chờ lệnh. Không đè hay xóa dữ liệu trial. Thử kịch bản bằng scripts/eval.ts (OFFICIAL=1); không sửa model khi tôi chưa đồng ý.
```

Model gợi ý: Opus 5.5. Effort xhigh cho dựng dữ liệu / hiệu chỉnh; max cho tối ưu chốt phương án.
