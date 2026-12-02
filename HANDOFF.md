# HANDOFF — Đọc file này TRƯỚC TIÊN (phiên Claude mới)

> Cập nhật 01/12/2026 (Round 2 đã có kết quả, model đã hiệu chỉnh theo R2). Viết cho phiên chat mới (có thể khác tài khoản) để biết: dự án đang ở đâu, model chạy thế nào, việc đang dở, và **những điều cấm làm để không phá model**.
> Người dùng: VP Operations, Team 48 (VSCC 2027). Trao đổi tiếng Việt, câu ngắn, không hàn lâm.

## 1. Thứ tự đọc (bắt buộc, đừng bỏ bước)

1. `HANDOFF.md` (file này).
2. `CLAUDE.md`: luật số 1 KHÔNG BỊA SỐ, luật game, kiến trúc.
3. `PROGRESS.md`: nhật ký phiên, quyết định đã chốt.
4. `MODEL_GUIDE.md`: luồng tính, file nào làm gì.
5. `ROUND1_BACKTEST.md`: model so với game R1 từng dòng; **mục 9** là các sửa theo R1.
6. **`ROUND2_BACKTEST.md`**: kết quả thật R2, model lệch ở đâu, **chấm giả định (ổn / đã sửa / chưa kiểm)**, 7 sửa theo R2, KPI tốt nhất pool.
7. `notes/round2_bien_ban.md`: Round 2. Mục 1–7: K1. Mục 8: K2. Mục 9: M1. Mục 10–11: bản chốt đã nộp (M1-MQ).
8. `notes/round2_bang_dien.md`: bảng điền game R2 (bản đã nộp).
9. `ASSUMPTIONS.md`: mục 19–29 là phần mới nhất (**29 = hiệu chỉnh R2**).
10. Chạy `npm install` rồi `npm run verify`. **Phải xanh hết (456 test) trước khi sửa gì.**

## 2. Đang ở đâu (01/12/2026)

- **Round 1:** game ROI 5,04% (hạng 14). Model chạy lại R1 sau hiệu chỉnh R2: **5,16%** (biết NCC), 5,01% (đoán NCC).
- **Round 2 đã nộp** bản M1-MQ (biên bản mục 11; model lúc nộp 10,54%). **Game: ROI 9,17%, hạng 5 nhóm** (top 1: 11,81%).
  - Lệch dự báo chủ yếu ở **phạt SL −€47,7k** (model đoán thưởng +€18k): reliability NCC thật thấp hơn đoán nhiều (Tampa 76,2%, Mono 79,1%) → thiếu Mango; SL SKU model quá lạc quan; nhu cầu R2 ngẫu nhiên khó hơn kế hoạch ở C-power / Mango PET / Orange PET.
  - Dữ liệu: `data/TFC_Round2.xlsx`, `data/TFC_Analysis_R-2_R2.xlsx` → `src/data/round2.json`, `src/data/history.json`.
- **Model đã hiệu chỉnh theo R2 (01/12, `ROUND2_BACKTEST.md`, ASSUMPTIONS mục 29):** backtest R2 (biết NCC) **9,03% vs game 9,17%** (trước 10,31%); R1 vẫn khớp; R0 đúng từng ô.
  - Đã xác minh mới: Interest = 7,5% × Payment terms; phải trả NCC theo ngày làm việc (được âm, khớp KPI DPO); mũ phạt SL 1,25; hạ cam kết reliability → thực tế giảm 2×; reliability → availability (k 2,5, chặn chu kỳ giao); thiếu NL → SL × 0,65; thiếu khách theo thiếu SKU mũ 1,4.
  - Còn lệch: Dominick's (ưu tiên cuối) bị phạt nhiều hơn model; Energy giữ R0; kho TP thời vụ / overflow model thấp ~€8k.
- **Công cụ lập phương án R3** (`scripts/eval.ts`, `maxroi.ts`, `plan-table.ts`): gốc = quyết định R2 với số NCC thật; tự điền reliability thực tế theo lịch sử NCC (`src/model/supplierHistory.ts`); `maxroi.ts lock=mixer` nếu game khóa máy. `BASE_ROUND=1` để dựng lại bảng R2 cũ.
- **PR #22, #23 đã merge** (hiệu chỉnh R2; nút web "Nạp R2 đã nộp").
- **Vòng thi CHÍNH THỨC sắp bắt đầu với DATASET MỚI** (BTC báo 01/12: cấu trúc value chain giữ nguyên, số liệu mới) → xem **mục 5** trước khi làm gì.
- (Cũ, trial) Việc tiếp theo từng là: lập phương án Round 3. Trước khi tối ưu phải hỏi: ô nào bị khóa ở R3 (máy trộn, dây chuyền, NCC), có luật / mục mới (CO2?). Nên tối ưu "bền": giữ biên SL ≥ 1 điểm (nhu cầu ngẫu nhiên), không hạ reliability NCC nhiều (thực tế giảm 2×), ưu tiên lời từ phần đã kiểm chứng.
- **PR:** nhánh `claude/stoic-lovelace-fw9x17` (PR nháp mới). Kiểm bằng `git fetch` và `git log origin/main`.

## 3. Logic model trong 1 trang (đọc kỹ trước khi sửa)

```
inputs (4 phòng) + data/TFC_Round0.xlsx → src/data/round0.json   (+ TFC_Round1.xlsx → round1.json, TFC_Round2.xlsx → round2.json, TFC_Analysis_R-2_R2.xlsx → history.json)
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
2. **Backtest R1 và R2:** chạy lại bộ quyết định R1, R2 phải ra gần game: ROI ±0,5 điểm, SL ±1, tồn, obsolete… (`tests/backtest-r1.test.ts`, `tests/backtest-r2.test.ts`). Sửa model mà test này đỏ thì phải dừng lại tìm lý do. **Không nới ngưỡng.**
3. **CI chỉ từ dữ liệu game:**
   - `src/model/ciLookup.ts` đọc bảng Negotiate (tab `R2_Sales_negotiate`, `R2_Pur_negotiate`). CI cộng dồn tuyến tính, nội suy, **không ngoại suy**.
   - Ô chưa đo → CI = estimate (nhãn "ước lượng"). Khi tối ưu, **loại** mọi phương án có CI estimate (tránh lợi ảo).
   - Reliability 100% → CI ≈ 3,0 là lỗi game: đã bị loại, có test.
4. **Hệ số ước lượng chỉ ở `src/model/assumptions.ts` (COEFFS / EST):**
   - Mỗi hệ số có nguồn, trạng thái, nơi dùng. `tests/coeffs.test.ts` kiểm.
   - Hệ số "đã xác minh" phải ghi nguồn R1 (hoặc R2…), và có test suy lại từ file trong `tests/backtest-r1.test.ts`.
5. **Không gõ tay số game vào code.** Số mới chỉ vào qua file Excel trong `data/` → `scripts/build-data*.ts` → JSON.
6. **Chưa có chi phí trong model** (đừng để tối ưu khai thác): quality nước ép thấp (hủy vì sai vị), giờ kho TP khi deadline muộn, phí đổi máy trộn hoặc dây chuyền, frozen period, promotion (game khóa).
7. **Nhu cầu mỗi round là ngẫu nhiên** (R2 khác R0 dù cùng kế hoạch): model tính theo kỳ vọng → SL từng SKU lệch ±2 điểm là bình thường. Đừng hiệu chỉnh hệ số để khớp một SKU đơn lẻ.

## 4. Quy tắc làm việc AN TOÀN (để không viết đè / phá model)

- **Luôn làm trên nhánh riêng** (`claude/...`). Mở PR nháp. **Không push thẳng `main`.** Người dùng tự merge.
- **Trước khi sửa:** `git fetch`, rồi `git merge origin/main` (người dùng hay upload `.xlsx` thẳng lên main), rồi `npm run verify` xanh.
- **File Excel người dùng upload:**
  - `TFC Round Trial 1.xlsx` ở thư mục gốc → copy đè `data/TFC_Round1.xlsx`, rồi `git rm` file gốc.
  - `TFC Round Trial 2.xlsx` → `data/TFC_Round2.xlsx`; file Analysis nhiều round → `data/TFC_Analysis_R-2_R2.xlsx` (đã làm 01/12). Round 3: `data/TFC_Round3.xlsx`, viết `build-data-r3.ts` theo mẫu `build-data-r2.ts`.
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

## 5. VÒNG CHÍNH THỨC — dataset mới (đọc kỹ, 01/12/2026)

**Tình hình:** toàn bộ dữ liệu hiện có (`data/TFC_Round0.xlsx`, `TFC_Round1.xlsx`, `TFC_Round2.xlsx`, `TFC_Analysis_R-2_R2.xlsx`) là **vòng TRIAL**. Vòng chính thức có số mới (nhu cầu, NCC, giá, tồn, có thể cả máy), nhưng cấu trúc value chain không đổi. BTC còn nói sẽ mở thêm: **VMI, Supplier Development, Outsourcing, External Collaboration**, và lựa chọn **strategy (responsive…)** phải nhất quán với **frozen period**.

**Cái gì dùng lại được, cái gì không:**
- KHÔNG dùng được: mọi số neo R0 (ROI −7,68%, P&L, giá / CI NCC, bảng CI Negotiate, demand / σ, giờ kho), quyết định R1/R2, patch trong `notes/`.
- Nhiều khả năng còn đúng (cấu trúc), nhưng PHẢI kiểm lại bằng số vòng chính thức: Interest = 7,5% × Payment terms; DSO/DPO (phải trả theo ngày làm việc, được âm); lot size làm tròn theo trade unit; hạ reliability → thực tế giảm ~2×; mũ phạt 1,25; reliability → availability (k 2,5, chặn chu kỳ giao); thiếu NL → SL × 0,65; thiếu khách mũ 1,4; sản xuất bù hàng hủy.
- Model CHƯA có: frozen period, strategy, VMI, supplier development, outsourcing, collaboration, CO2.

**Quy tắc khi có dữ liệu vòng chính thức (KHÔNG được làm khác):**
1. **KHÔNG đè, KHÔNG xóa** file trial trong `data/` và `src/data/*.json`. Test trial (sheet-fidelity, backtest R1/R2) phải tiếp tục xanh.
2. Dữ liệu chính thức để riêng: `data/official/TFC_Official_R0.xlsx` (rồi `..._R1.xlsx`, …) → `src/data/official/*.json`, script `scripts/build-data-official.ts`.
3. **HỎI NGƯỜI DÙNG trước** khi đổi web sang dataset chính thức. Cách đề xuất: cho `simulate()` nhận data chính thức (hàm đã thuần `simulate(inputs, data)`), thêm chọn bộ dữ liệu (Trial / Chính thức) trên web; mặc định chuyển sang Chính thức khi người dùng đồng ý. Firestore: dùng nhánh dữ liệu khác (vd `teams/{mã}/official/...`) hoặc hỏi người dùng — đổi rules thì chạy `scripts/test-rules.mjs` + nhắc Publish.
4. Sheet R0 chính thức phải có ĐỦ các tab như R0 trial (mục 5 CLAUDE.md) vì `build-data.ts` đọc theo tiêu đề; thiếu cột → script báo lỗi, KHÔNG đoán. Thêm `tests/official-fidelity.test.ts` (baseline = đúng sheet chính thức, như `sheet-fidelity.test.ts`).
5. Tính năng mới (VMI, outsourcing, strategy…) chỉ thêm khi có dữ liệu game (chi phí, tác dụng); trước đó hiện "chưa mô hình", không bịa.
6. Mỗi hệ số giữ nguyên hay đổi đều ghi `ASSUMPTIONS.md` mục mới (30, 31…) kèm bằng chứng.

**Bài học KPI (người dùng nhắc 01/12):** ở trial R2 đội tick nhiều KPI vô dụng (ROI lặp ở cả 4 phòng, Utilization tank yard, Make cycle time…). Vòng chính thức: khi có danh sách KPI đầy đủ (tab `R0_KPI`, `R1_*_kpi`), Claude đề xuất bộ KPI có ích: không trùng giữa 4 phòng, đo đúng chỗ model còn mù (SL, obsolete, availability, plan adherence, reliability NCC…), và nếu KPI tính vào điểm phòng thì chọn KPI đội làm tốt được. Đọc luật KPI trong Info Center trước khi đề xuất, không đoán.

**Prompt trích dữ liệu vòng chính thức đã viết:** `notes/prompts_trich_xuat_official.md` (P0 Round 0; P1–P4 từng phòng Round 1, Purchasing / Sales kèm đo CI bằng Negotiate → Calculate, cấm Deal / Terminate).

**02/12 — ĐÃ CÓ DỮ LIỆU CHÍNH THỨC:** `data/official/TFC_Official_R0.xlsx`, `TFC_Official_R1.xlsx` → `scripts/build-data-official.ts` → `src/data/official/round0.json`. Baseline đúng sheet (ROI −24,14%), `tests/official-fidelity.test.ts`. Thử kịch bản: `OFFICIAL=1 npx tsx scripts/eval.ts '[...]'`. Chi tiết, luật đã kiểm, chỗ model thô lệch: ASSUMPTIONS mục 30. Khóa SKU nội bộ: 'C-power 1L' = Fressie Orange/Mango+C 1L, 'Mango 1L' = Fressie Orange/Mango 1 liter. **Web đã đổi sang dữ liệu chính thức (02/12, mặc định; ô chọn Trial vẫn còn) — ASSUMPTIONS mục 31. Bản chung chính thức trên Firestore ở mã đội + "-official". Máy trộn khóa Fruitmix MQ.**

(Cũ, đã xong) **Việc đang chờ người dùng:** xem game vòng chính thức (tab / mục mới, round nào xem được, inbox) → Claude viết **prompt trích dữ liệu R0 chính thức** cho Claude chat (mẫu: `notes/prompts_trich_xuat_R2.md` — 1 tài khoản, chỉ đọc, đủ mọi bảng + biểu đồ, tab TIEN_DO, cấm Calculate/Deal; thêm mục cho màn hình mới: strategy, VMI, supplier development, outsourcing, collaboration, CO2 nếu có).

## 6. Câu mở đầu gợi ý cho phiên mới (người dùng dán vào)

```text
Đọc HANDOFF.md trước (nhất là mục 5: vòng chính thức dùng dataset mới), rồi các file nó liệt kê theo đúng thứ tự. Chạy npm install và npm run verify, báo test bao nhiêu/bao nhiêu và đang ở đâu. Không sửa gì, chờ lệnh. Không đè hay xóa dữ liệu trial. Thử nghiệm dùng scripts/eval.ts; không sửa model khi tôi chưa đồng ý.
```

Model gợi ý cho phiên mới: Opus 5.5, effort xhigh (việc dựng dữ liệu và hiệu chỉnh cần suy luận); chép dữ liệu từ game bằng Claude chat: Opus 5.5 effort High.
