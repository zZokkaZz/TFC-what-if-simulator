# Prompt Antigravity: kiểm tra toàn bộ cập nhật Round 2 chính thức (12/12/2026)

Mục tiêu: một AI khác (Antigravity) kiểm độc lập.
- Mọi cái mới / mở khóa của Round 2 đã có trên web chưa.
- Model có nối các phòng đúng như game không.
- Còn lỗi ở đâu.

Antigravity **chỉ đọc và chạy thử**, không sửa code. Kết quả là 1 file báo cáo để đưa lại cho Claude Code.

## Cách dùng (3 bước)

1. **Merge hết PR đang mở trên GitHub trước** (hiện là PR #58). Prompt tự lấy bản mới nhất của `main`. Nếu còn nhánh Claude chưa merge, prompt tự lấy nhánh đó.
2. Mở Antigravity → **New Conversation** (góc trên bên trái). Thư mục nào đang mở cũng được; prompt tự tìm, hoặc tự tải repo nếu chưa có.
   - Chọn model mạnh nhất, mức **High**.
   - Khi nó xin chạy lệnh thì bấm **Allow** (hoặc để chế độ Auto).
3. Copy prompt bên dưới → dán → Enter.
   - Xong, nó báo đường dẫn file `review/antigravity/r2_kiem_tra.md`. Kéo file đó (cả thư mục `review/antigravity/` nếu được) vào chat Claude Code.

Đứt giữa chừng: mở New Conversation, dán lại prompt, thêm câu **"TIẾP TỤC: đọc review/antigravity/r2_kiem_tra.md, làm tiếp phần còn dở"**.

## Prompt (dán 1 lần)

```text
Bạn là người kiểm tra độc lập cho repo TFC-what-if-simulator: web app mô phỏng game The Fresh Connection (TFC), vòng thi CHÍNH THỨC, đang chuẩn bị nộp Round 2.
Round 2 mở khóa nhiều thứ mới (nhiều dây chuyền / máy trộn + gán SKU, category management, dual sourcing, forecasting, promotion, Production interval tool, NCC đổi niêm yết, shortage rule).
Một AI khác (Claude Code) vừa đưa tất cả vào web.
Nhiệm vụ của bạn:
(1) có SÓT cái mới nào không;
(2) model có nối các phòng ĐÚNG như game không (hướng + độ lớn);
(3) có lỗi code / lỗi số / lỗi giao diện / lỗi đồng bộ không.
Trả lời tiếng Việt, câu ngắn, có số.

========== 0. TỰ TÌM REPO + LẤY BẢN MỚI NHẤT (tự chạy, không hỏi tôi) ==========
Đặt biến môi trường GIT_TERMINAL_PROMPT=0 trước mọi lệnh git (PowerShell: $env:GIT_TERMINAL_PROMPT=0).
Tìm repo: thư mục đang mở (hoặc thư mục con) có HANDOFF.md và package.json tên tfc-* là đúng. Không thấy thì tải:
  git clone https://github.com/zZokkaZz/TFC-what-if-simulator.git
  rồi cd vào thư mục đó. Mọi lệnh sau chạy trong thư mục repo.
Đồng bộ:
  git fetch origin --prune
  git switch main
  git pull --ff-only origin main
  (bị chặn vì file sửa cục bộ → git stash, rồi pull lại)
Kiểm còn nhánh Claude chưa merge, mới hơn main:
  git branch -r --sort=-committerdate | head -5
  git log --oneline origin/main..origin/claude/wonderful-brahmagupta-ijgzga
  Nếu lệnh thứ hai in ra commit → kiểm trên nhánh đó: git switch --detach origin/claude/wonderful-brahmagupta-ijgzga
Ghi vào báo cáo: đang kiểm commit nào (git log --oneline -3), nhánh nào.
Rồi: npm install, npm run verify. Báo số test pass / tổng.
Sau verify: git restore dist/ docs/ src/data/ (file tự sinh, chỉ đổi giờ).
Tùy chọn (có Java 11+): kiểm firestore.rules bằng emulator:
  npm install --no-save @firebase/rules-unit-testing@4 firebase-tools
  npx firebase emulators:exec --only firestore --project demo-tfc "node scripts/test-rules.mjs"
  Không có Java → ghi "bỏ qua, thiếu Java", làm tiếp.

========== LUẬT ==========
- CHỐNG TREO:
  - Lệnh nào cũng tối đa 10 phút. Script dài phải in tiến độ mỗi 30 giây.
  - Lệnh 2 phút không in gì → coi như treo: dừng, giảm khối lượng, chạy lại.
  - Không lệnh nào được chờ người nhập (dùng --yes / -y / --no-edit).
  - Không chạy nền trừ khi bắt buộc.
- CHỈ ĐỌC code và dữ liệu. Chỉ tạo file trong review/antigravity/ (script, CSV, ảnh, báo cáo).
  - Không sửa src/, tests/, data/, notes/, scripts/, firestore.rules.
  - Không commit, không push.
  - Không mở trang game.
- Mỗi số ghi nguồn:
  - [game] = file Excel + tab + dòng/cột;
  - [model] = lệnh / script đã chạy + kết quả;
  - [suy luận] = bạn tự tính.
  Thiếu số → "thiếu dữ liệu". Không đoán, không lấy từ trí nhớ.
- Mỗi lỗi phải có:
  - file:dòng;
  - cách tái hiện (input cụ thể);
  - kỳ vọng vs thực tế;
  - mức độ: P0 = sai số ROI / sai luật game; P1 = sai hướng hoặc lệch lớn; P2 = hiển thị / văn bản.
  Thấy nghi ngờ mà chưa chứng minh được → ghi "nghi ngờ", không ghi "lỗi".
- Không ghi mã đội ở đâu cả.
- Không chép tên người trong các tab *_inbox.
- 1 round = 26 tuần = 130 ngày. Chi phí năm × ½.

========== 1. ĐỌC TRƯỚC ==========
HANDOFF.md, CLAUDE.md (mục 0, 2, 3, 6), MODEL_GUIDE.md, notes/R2_official_doc_file.md, ASSUMPTIONS.md mục 46–49, src/model/types.ts (Inputs).
CHƯA đọc tests/multi-machine.test.ts, tests/catmgmt.test.ts, tests/dual-sourcing.test.ts (tự kiểm trước, đọc test sau để so).

========== 2. KIỂM KÊ: CÁI MỚI CỦA GAME vs WEB (tự trích, không tin sẵn số của repo) ==========
Tự viết script (Node xlsx hoặc Python openpyxl) trong review/antigravity/scripts/. Đọc thẳng data/official/TFC_Official_R2.xlsx (49 tab), liệt kê MỌI ô quyết định / tính năng mới hoặc mở khóa ở Round 2. Nguồn: các tab
  R2_Ops_decisions, R2_Ops_machines, R2_Ops_moi, GHI_CHU_i_OPS,
  R2_Pur_decisions, R2_Pur_market, R2_Pur_options, R2_Pur_moi, GHI_CHU_i_PUR,
  R2_Sales_decisions, R2_Sales_options, R2_Sales_ordmgmt, R2_Sales_catmgmt, R2_Sales_forecasting, R2_Sales_moi, GHI_CHU_i_SALES,
  R2_SC_decisions, R2_SC_moi, GHI_CHU_i_SC, R2_SC_thu_o_nhap.
Bảng: mục | tab nguồn | lựa chọn / khoảng [game] | luật / chi phí [game] | ô trên web (file:dòng trong src/ui/) | đường đi trong model (src/model/…) | trạng thái (đủ / thiếu / sai khoảng / chỉ cảnh báo).
Phải kiểm thêm:
- Ô nào game còn KHÓA (SL type, promotion horizon…) → web có khóa đúng không.
- Khoảng nhập trên web (src/sync/limits.ts, ô nhập) = khoảng game.
  - SC: interval 1–25 số nguyên, SS 0–8, lot 0–26, frozen 1–6.
  - Forecast −100% … +305%, bước 5%.
  - Số ca 1–5; tối đa 3 dây chuyền / 3 máy trộn; 15 ô cat.mgmt; dual sourcing chỉ Orange / Mango / Vitamin C, 1 NCC phụ.
- firestore.rules khớp limits.ts cho mọi trường mới:
  - ops: extraLines, extraMixers, skuLine, skuMixer;
  - sales: forecastPct, catMgmtOff;
  - purchasing: secondary.
- Bản quyết định cũ (không có trường mới) vẫn hợp lệ.
- Nút "Nạp R2 đang nhập" (src/model/officialR2.ts) nạp ĐÚNG mọi ô đang nhập trong game R2. So từng ô với R2_*_decisions; CI NCC / khách = số game.

========== 3. LIÊN KẾT GIỮA CÁC PHÒNG: so model với SỐ CỦA GAME ==========
Viết script tsx trong review/antigravity/scripts/, gốc là bộ R2 đang nhập:
  import off from '../../../src/data/official/round0.json';
  import r2j from '../../../src/data/official/round2.json';
  import r1j from '../../../src/data/official/round1_results.json';
  import { simulate } from '../../../src/model/simulate';
  import { officialR2StartInputs } from '../../../src/model/officialR2';
  const start = officialR2StartInputs(off as any, r2j as any, r1j as any);   // ROI model kỳ vọng ≈ 22,39%
Chạy: npx tsx review/antigravity/scripts/<tên>.ts
Mỗi kịch bản: đổi 1 thứ → in ROI, OP, Investment và các số trung gian. Ghi hướng + độ lớn, so với số game nếu file có.

3a. Production interval tool:
- So model với MỌI dòng thử của game:
  - R2_Ops_interval_thu (103 lần tính): run, changeover formula / size, tổng giờ, utilization; stock cost, start-up loss, changeover cost.
  - R2_Ops_day_chuyen_thu: đổi dây chuyền, chia SKU lên 2 dây chuyền.
  - R2_Ops_production_interval_tool.
- Bảng lệch % từng dòng; chỉ ra dòng lệch > 10% và vì sao (file:dòng).
- Kiểm luật: SMED −30% changeover, speed +10% L/giờ, đổi số ca / PM / training không đổi giờ tool.

3b. Nhiều dây chuyền / máy trộn + gán SKU (src/model/machines.ts, src/model/ops.ts):
- Mỗi dây chuyền:
  - phí năm × ½;
  - operator × ca × €40.000 × ½;
  - investment;
  - SMED / speed / PM theo dây chuyền;
  - training €400 × người.
  Đối chiếu R2_Ops_machines, R2_Ops_costs, GHI_CHU_i_OPS.
- Máy trộn: mẻ min / max, cleaning, phí giờ.
- SKU chạy một mình trên 1 dây chuyền: không changeover, không start-up loss? Game nói gì?
- Size changeover = 0 khi chỉ 1 loại bao bì.
- Dây chuyền vượt 168 giờ → thuê ngoài ×2.
- QUAN TRỌNG: game ghi "SKU không gán thì không sản xuất". Web / model xử lý SKU chưa gán thế nào (mặc định về dây chuyền chính?). Có lệch luật game không? Có làm sai số khi đội quên gán không?
- Bỏ một máy đang được gán SKU: gán có tự dọn không, model có NaN không.
- Plan adherence từng SKU theo dây chuyền của nó → SL từng SKU (SC) → penalty khách (Sales) → ROI. In chuỗi số cho 2 kịch bản:
  (a) 1L Swiss Fill 1 + PET MultiFlex 1;
  (b) Swiss Fill 2 một mình.

3c. Category management (src/model/sales.ts soldTo, promoFactor):
- So với R2_Sales_catmgmt_thu (bỏ từng SKU / từng ô): giờ chạy, changeover.
- Bỏ 1 ô:
  - nhu cầu SKU giảm đúng phần khách đó (tab 6 khách × SKU);
  - doanh thu khách;
  - số dòng đơn;
  - SL hứa / shelf life chỉ tính khách còn mua.
- Game: forecast KHÔNG tự giảm. Web có nhắc giảm forecast đúng % không (so cột "% forecast phải tự giảm" của đội)?
- Bỏ hết SKU dùng 1 NL: model có còn mua NL không? Hợp đồng NCC (Terminate) xử lý ra sao?
- Ô bị khóa (Convi × 3 SKU 1L): web có chặn không?

3d. Dual sourcing (src/model/purchasing.ts secondarySupplier, src/model/supplyChain.ts componentRisk.dual):
- Phí €40.000/năm × ½ mỗi NCC phụ [game R2_Pur_moi], kể cả khi không đặt đơn.
- NCC phụ nhanh (Caro, 5 ngày) vs chậm (Pop C) với SS Vitamin C thấp (0,5 tuần) và SS hiện tại (4,4 tuần).
- Availability NL → plan adherence → SL → penalty: chuỗi có liền không?
- Số đơn phụ, phần lượng mua, giá × CI NCC phụ, vận chuyển, Inbound order lines, payables.
- Trường hợp biên:
  - NCC phụ = NCC chính;
  - đổi NCC chính sang đúng NCC phụ;
  - NCC phụ cho PET / Pack (game không cho).
- Mô hình là ƯỚC LƯỢNG (COEFFS.dualSourcingCoverage). Đánh giá: hợp lý không, có làm ROI lạc quan / bi quan quá không.

3e. Forecasting (src/model/forecast.ts):
- So với R2_Sales_forecast_thu, R2_Sales_ket_luan_thu, R2_SC_moi:
  - SS / lot theo tuần FORECAST;
  - bias dương → tồn, hủy;
  - bias âm → thiếu hàng.
- Weekly demand [game] R2_Sales_forecasting = số web dùng.

3f. Promotional pressure: khoảng % bán thêm [game], khách Value for money và slowmover ×2, CI theo bảng R2_Sales_negotiate. Web có dùng đúng CI bảng không? Forecast có bị bắt tự chỉnh không?

3g. NCC đổi niêm yết R2 (Laranja Grande, Dose): chọn lại NCC → điều kiện + CI = niêm yết R2 (R2_Pur_market, R2_Pur_negotiate).

3h. Shortage rule: model hệ số 0 (ASSUMPTIONS 32). Có bằng chứng nào trong file R2 nói khác không?

3i. Chéo nhiều thứ cùng lúc (quan trọng nhất). Ít nhất 6 tổ hợp, vd:
- chia 2 dây chuyền + bỏ 1 SKU (cat.mgmt) + forecast chỉnh;
- dual sourcing + hạ SS NL;
- promotion Heavy + không chỉnh forecast + 1 dây chuyền 3 ca;
- bỏ hết SKU PET + vẫn giữ dây chuyền PET.
Kiểm: không NaN / Infinity; P&L cộng đúng (Gross margin = Revenue − COGS; OP = GM − Indirect; ROI = OP / Investment); cảnh báo chéo phòng (src/model/warnings.ts) có bật đúng và nói đúng không.

========== 4. BẤT BIẾN + FUZZ ==========
- Baseline R0 official: mọi ô = đúng sheet (ROI −24,14%). Bộ R2 đang nhập: ROI model 22,39%.
- Thêm các trường mới với giá trị "không đổi gì" (extraLines [], catMgmtOff [], secondary {}): số phải y hệt.
- Fuzz 500 bộ ngẫu nhiên HỢP LỆ (trong khoảng limits.ts) trên mọi trường mới + cũ. In tiến độ.
  Ghi mọi bộ ra NaN / Infinity / ROI ngoài [−200%, 200%] / P&L không cộng đúng / validateDept báo lỗi với bộ hợp lệ.
  Lưu bộ lỗi vào review/antigravity/fuzz_loi.json.
- Đồng bộ: merge (src/sync/sanitize.ts) + validateDept (src/sync/limits.ts) giữ đủ trường mới khi JSON đi qua Firestore.
  Kiểm thêm: link chia sẻ / xuất nhập JSON; nhật ký thay đổi (src/ui/trace.ts describePath) có nhãn đúng cho trường mới.

========== 5. GIAO DIỆN ==========
npm run build. Mở dist/index.html?mock=1 bằng Playwright (hoặc trình duyệt có sẵn):
- bấm "Dùng một mình (không đồng bộ)" → "Nạp R2 đang nhập";
- đi từng tab Ops / Supply Chain / Purchasing / Sales / Finance / Round 2 mới.
Thử trên web:
- thêm dây chuyền + gán PET;
- bỏ 1 ô cat.mgmt;
- chọn NCC phụ;
- đổi forecast.
Ghi:
- lỗi console;
- ô nào không đổi số khi lẽ ra phải đổi;
- nhãn sai ("chưa mô hình" mà đã có);
- số mang tên cột game mà không bằng sheet khi chưa đổi gì.
Chụp ảnh vào review/antigravity/ui/.

========== 6. BÁO CÁO: review/antigravity/r2_kiem_tra.md ==========
1. Commit / nhánh đã kiểm; số test pass / tổng; rules emulator (nếu chạy).
2. Bảng kiểm kê mục 2 (game vs web): ĐỦ / THIẾU / SAI.
3. Bảng lỗi: # | mức P0/P1/P2 | file:dòng | tái hiện | kỳ vọng | thực tế | ảnh hưởng ROI [model] | gợi ý sửa.
4. Bảng model vs game (3a, 3c, 3e…): dòng | game | model | lệch %.
5. Giả định đáng ngờ (ước lượng có thể sai nhiều nhất), xếp theo ảnh hưởng ROI. Mỗi cái: cách kiểm khi có số round thật.
6. Những thứ đã kiểm và ĐÚNG (để đội yên tâm).
7. 5 việc nên sửa trước khi nộp R2, xếp theo ảnh hưởng ROI.
Cuối: in đường dẫn đầy đủ của file báo cáo.
```
