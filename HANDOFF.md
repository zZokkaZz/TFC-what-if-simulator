# HANDOFF — Đọc file này TRƯỚC TIÊN (phiên Claude mới)

> Cập nhật 30/11/2026. Viết cho phiên chat mới (có thể khác tài khoản) để biết: dự án đang ở đâu, model chạy thế nào, việc đang dở, và **những điều cấm làm để không phá model**.
> Người dùng: VP Operations, Team 48 (VSCC 2027). Trao đổi tiếng Việt, câu ngắn, không hàn lâm.

## 1. Thứ tự đọc (bắt buộc, đừng bỏ bước)

1. `HANDOFF.md` (file này).
2. `CLAUDE.md`: luật số 1 KHÔNG BỊA SỐ, luật game, kiến trúc.
3. `PROGRESS.md`: nhật ký phiên, quyết định đã chốt.
4. `MODEL_GUIDE.md`: luồng tính, file nào làm gì.
5. `ROUND1_BACKTEST.md`: model so với game R1 từng dòng; **mục 9** là các sửa theo R1.
6. `notes/round2_bien_ban.md`: Round 2. Mục 1–7: K1. Mục 8: K2 (bảng CI game). Mục 9: M1 (ROI cao nhất).
7. `notes/round2_bang_dien.md`: bảng điền game K2 / M1 (mọi ô, CI phải thấy khi Calculate).
8. `ASSUMPTIONS.md`: mục 19–27 là phần mới nhất.
9. Chạy `npm install` rồi `npm run verify`. **Phải xanh hết (432 test) trước khi sửa gì.**

## 2. Đang ở đâu (30/11/2026)

- **Round 1 đã nộp:** game ROI 5,04% (hạng 14). Model chạy lại R1: **5,19%** (`tests/backtest-r1.test.ts`).
- **Round 2 chưa nộp.** Các phương án (số model):

| Phương án | ROI model | Đặc điểm | Ở đâu |
|---|---|---|---|
| K1 | 6,94% | An toàn, chưa dùng CI khách | biên bản mục 5 |
| K2 | 8,6% | Dùng bảng CI game, còn biên SL ~0,8 điểm | `notes/round2_K2_patch.json`, bảng điền |
| M1 gốc | 10,71% (web để trống số thực tế: 10,29%) | Window NCC rộng, PET lot 0,25, KHÔNG còn biên SL | biên bản mục 9 |
| M1 window hẹp (30/11) | 10,61% (web trống 10,44%) | Dùng MegaChurn 20 → **game R2 không cho đổi máy trộn**, bỏ | biên bản mục 10 |
| **M1-MQ CHỐT CUỐI (30/11 tối)** | **10,54%** (web để trống: 10,37%; hệ số window ×2: 10,55%) | Như mục 10 nhưng máy trộn **Fruitmix MQ**; SC: Pack SS 2,5, Mango SS 2,5, Vitamin C SS 1, C-power 1L 13 / 2. Purchasing = 5 hợp đồng đã Deal | `notes/round2_M1_patch.json`, `notes/round2_bang_dien.md`, biên bản **mục 11** |

- **Chốt cuối = M1-MQ (biên bản mục 11).** Game R2 chỉ có máy trộn Fruitmix MQ; Purchasing đã Deal theo mục 10 nên giữ nguyên. Lịch sử: người dùng chốt M1 window hẹp + PET lot 0,3 ("ROI cao và sát game nhất"). Patch và bảng điền đã sửa; `notes/chien-luoc-M1.html` có khung cập nhật ở đầu trang.
  - Vì sao: nếu hệ số window thật gấp đôi giả định, bản chốt vẫn 10,20% (M1 gốc 7,48%). Biên SL F&G / LAND / Dom: 0,31 / 0,58 / 0,80 điểm.
  - CI bản chốt: Pack 0,9828, PET 1,0118, **Orange 1,0201** (bản HANDOFF trước ghi nhầm 1,0171, đó là CI của 1 day), Vitamin C 1,0408, Mango 0,9621.
  - PET lot 0,3: bằng hoặc hơn 0,25 và 0,5 ở cả 4 giả định (biên bản 10.3). Lot size bị trade unit làm tròn lên bội số (luật game, model đã có): 1 xe FTL PET ≈ 0,15 tuần; 1 xe FTL Pack ≈ 4,05 tuần.
- **Trên web, để M1-MQ ra đúng 10,54%** phải nhập ở tab Purchasing:
  - PET: reliability thực tế 91,4%, rejection thực tế 3,8%.
  - SYI: reliability thực tế 93,2%, rejection thực tế 0%.
  - Hai ô này chỉ có trên web, không có trong game (giải thích ở PROGRESS).
- Obsolete: người dùng chọn không tối ưu riêng; bản chốt cuối tự giảm C-power 1L còn ~5% (tổng 5,3%).
- **Sau khi game chạy Round 2:**
  1. Trích dữ liệu R2 bằng `notes/prompts_trich_xuat_R1.md` (đổi R1 → R2).
  2. Upload, viết `build-data-r2` (hoặc mở rộng `build-data-r1.ts`), viết `tests/backtest-r2.test.ts`, hiệu chỉnh lại như đã làm với R1 (`ROUND1_BACKTEST.md` mục 9).
  3. Hệ số cần kiểm bằng R2: `deliveryWindowSpread`, tác dụng của intake, phần cộng thêm cỡ đơn NL ở lot < 1 tuần (PET lot 0,3: so cỡ đơn / số lần giao PET của game), `capacitySlopeB/C`, thưởng SL khi vượt ít, giờ kho TP khi deadline muộn.
- **PR:** #20 đã merge. Bản chốt M1 (30/11) nằm ở PR nháp nhánh `claude/stoic-lovelace-fw9x17`. Kiểm bằng `git fetch` và `git log origin/main`.

## 3. Logic model trong 1 trang (đọc kỹ trước khi sửa)

```
inputs (4 phòng) + data/TFC_Round0.xlsx → src/data/round0.json   (+ data/TFC_Round1.xlsx → src/data/round1.json)
simulate()  [src/model/simulate.ts]
  1. ops.ts  (sản xuất, dây chuyền, máy trộn, kho NL/TP theo ngày, chi phí)
  2. supplyChain.ts (tồn, availability NL, SL từng SKU, obsolete)
  3. → nếu obsolete ≠ R0: chạy lại ops + SC với sản lượng × (1 + Δobsolete)   ← "sản xuất bù hàng hủy"
  4. sales.ts (SL khách, phạt/thưởng, contracted × CI, phải thu)
  5. purchasing.ts (giá NL × CI + vận chuyển, phải trả)
  6. repriceStock (tồn định giá theo giá mua mới)
  7. finance.ts (P&L, Investment, ROI)
```

Nguyên tắc **không được phá**:

1. **Neo R0:** không đổi quyết định nào thì mọi số = đúng sheet R0, ROI **−7,68%** (`tests/sheet-fidelity.test.ts`). Mọi công thức mới phải cho kết quả **y hệt** ở baseline. Thường làm bằng cách tính tỷ lệ so với baseline mô hình.
2. **Backtest R1:** chạy lại bộ quyết định R1 phải ra gần game: ROI ±0,5 điểm, SL ±1, tồn, obsolete… (`tests/backtest-r1.test.ts`). Sửa model mà test này đỏ thì phải dừng lại tìm lý do. **Không nới ngưỡng.**
3. **CI chỉ từ dữ liệu game:**
   - `src/model/ciLookup.ts` đọc bảng Negotiate (tab `R2_Sales_negotiate`, `R2_Pur_negotiate`). CI cộng dồn tuyến tính, nội suy, **không ngoại suy**.
   - Ô chưa đo → CI = estimate (nhãn "ước lượng"). Khi tối ưu, **loại** mọi phương án có CI estimate (tránh lợi ảo).
   - Reliability 100% → CI ≈ 3,0 là lỗi game: đã bị loại, có test.
4. **Hệ số ước lượng chỉ ở `src/model/assumptions.ts` (COEFFS / EST):**
   - Mỗi hệ số có nguồn, trạng thái, nơi dùng. `tests/coeffs.test.ts` kiểm.
   - Hệ số "đã xác minh" phải ghi nguồn R1 (hoặc R2…), và có test suy lại từ file trong `tests/backtest-r1.test.ts`.
5. **Không gõ tay số game vào code.** Số mới chỉ vào qua file Excel trong `data/` → `scripts/build-data*.ts` → JSON.
6. **Chưa có chi phí trong model** (đừng để tối ưu khai thác): quality nước ép thấp (hủy vì sai vị), giờ kho TP khi deadline muộn, phí đổi máy trộn hoặc dây chuyền, frozen period, promotion (game khóa).

## 4. Quy tắc làm việc AN TOÀN (để không viết đè / phá model)

- **Luôn làm trên nhánh riêng** (`claude/...`). Mở PR nháp. **Không push thẳng `main`.** Người dùng tự merge.
- **Trước khi sửa:** `git fetch`, rồi `git merge origin/main` (người dùng hay upload `.xlsx` thẳng lên main), rồi `npm run verify` xanh.
- **File Excel người dùng upload:**
  - `TFC Round Trial 1.xlsx` ở thư mục gốc → copy đè `data/TFC_Round1.xlsx`, rồi `git rm` file gốc.
  - `TFC Round Trial.xlsx` → `data/TFC_Round0.xlsx` (sheet R0, rất hiếm).
  - **Không bao giờ đè R0 bằng R1.**
- **Muốn thử kịch bản: KHÔNG sửa model.** Dùng script:
  - `npx tsx scripts/eval.ts '[{"name":"A","patch":{...}}]'`: ROI, điểm 4 phòng, SL, cảnh báo. Gốc = quyết định R1.
  - `npx tsx scripts/plan-table.ts TÊN=notes/xxx_patch.json`: bảng điền game.
  - `npx tsx scripts/maxroi.ts restarts=10 seed=7`: tìm ROI cao nhất (thêm `full` = cho hạ quality nước ép).
  - `npx tsx scripts/sweep-terms.ts noRelCut`: quét có ràng buộc an toàn (biên SL…).
  - Script tạm thì đặt tên `scripts/zz-*.ts` hoặc `tests/zz-*.test.ts` và **xóa trước khi commit**.
- **Muốn thêm tính năng hoặc sửa model:**
  1. Đọc file liên quan trước.
  2. Sửa nhỏ, giữ baseline R0.
  3. Thêm test cho hành vi mới.
  4. `npm run verify`.
  5. Ghi `ASSUMPTIONS.md` (mục mới, đánh số tiếp) và `PROGRESS.md` (nhật ký).
- **Test cũ đỏ vì hành vi đổi có chủ đích:** chỉ sửa kỳ vọng khi có bằng chứng (số R1/R2), và ghi chú ngay trong test *vì sao đổi*. Không xóa test, không nới ngưỡng backtest.
- **Hỏi người dùng** khi: đổi số sheet, đổi hệ số người dùng đã chốt, có lựa chọn ảnh hưởng ROI mà dữ liệu không quyết được.
- **Firebase:**
  - Không ghi mã đội vào repo.
  - Đổi `firestore.rules` thì chạy `scripts/test-rules.mjs` trên emulator và nhắc người dùng Publish.
- `npm run verify` làm đổi `generatedAt` trong `src/data/*.json`, `dist/`, `docs/`. Nếu không đổi model / UI thì trả lại bằng `git checkout --`. Nếu có đổi model / UI thì **commit cả `dist/` và `docs/`** (GitHub Pages phục vụ `docs/index.html`).

## 5. Câu mở đầu gợi ý cho phiên mới (người dùng dán vào)

```text
Đọc HANDOFF.md trước, rồi các file nó liệt kê theo đúng thứ tự. Chạy npm install và npm run verify, báo test bao nhiêu/bao nhiêu và đang ở mốc nào. Không sửa gì, chờ lệnh. Mọi thử nghiệm dùng scripts/eval.ts, không sửa model nếu tôi chưa đồng ý.
```
