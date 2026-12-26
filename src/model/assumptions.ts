// GIẢ ĐỊNH ƯỚC LƯỢNG — không có trong luật game, cũng không suy ra được từ số R0.
// Mỗi mục đều hiện trên giao diện (badge "ước lượng") và được ghi trong ASSUMPTIONS.md.
// Đổi số ở đây thì baseline R0 KHÔNG đổi (các hệ số đều tính tương đối so với điều kiện R0),
// chỉ đổi độ nhạy khi thử kịch bản.

// ======================= HỆ SỐ ƯỚC LƯỢNG CHƯA XÁC MINH — MỘT CHỖ DUY NHẤT =======================
// Mỗi hệ số: giá trị, nguồn (vì sao chọn số này), trạng thái, dùng ở đâu, kiểm chứng bằng dữ liệu gì.
// Khi có dữ liệu vòng trial: sửa `value` (và `status` → 'đã xác minh', ghi nguồn mới) TẠI ĐÂY rồi chạy `npm run verify`.
// Không gõ lại các số này ở file khác — code và test đều đọc từ COEFFS.

export type CoeffStatus = 'chưa xác minh' | 'đã xác minh';

export interface Coeff {
  value: number;
  label: string;
  unit?: string;
  /** Vì sao chọn số này (luật, dữ liệu, hay đề xuất) */
  source: string;
  status: CoeffStatus;
  /** Code nào dùng; "chưa dùng" = đã đăng ký nhưng chờ người dùng chọn phương án */
  usedIn: string;
  /** Dữ liệu cần có để xác minh / thay số */
  verifyWith: string;
}

export const COEFFS = {
  outOfRangeFactor: {
    value: 2,
    label: 'Mốc "ngoài vùng dữ liệu R0" (mức thiếu SL ÷ mức thiếu R0)',
    unit: 'lần',
    source: 'Quy ước hiển thị do Claude đề xuất khi rà soát 25/11 — không phải luật game. Penalty mỗi khách chỉ có 1 điểm R0, ngoại suy tuyến tính quá 2 lần mức thiếu R0 bị coi là kém tin cậy.',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (cờ outOfRange)',
    verifyWith: 'Penalty và SL order lines từng khách ở các vòng trial: nếu quan hệ penalty–mức thiếu vẫn tuyến tính ở mức thiếu lớn hơn thì nới mốc.',
  },
  penaltyShortfallExponent: {
    value: 1.25,
    label: 'Số mũ penalty theo mức thiếu SL (1 = tuyến tính)',
    source: 'Hiệu chỉnh R2 (01/12): penalty = penalty R0 × (mức thiếu mới ÷ mức thiếu R0)^mũ. Tỷ lệ phạt = 1 − attained CI ÷ CI (game, khớp Finance). F&G: R0 thiếu 3,83 điểm → 19,48%, R2 thiếu 0,58 → 1,73% ⇒ mũ 1,28; LAND: 2,95 → 7,32%, 0,44 → 0,68% ⇒ mũ 1,25. Bảng Analysis round −2 (CI giả định = R0) cho cùng kết quả: F&G 1,27, LAND 1,22. Dominick\'s KHÔNG khớp (R2 thiếu 2,35 điểm mà phạt 2,89% < R0 3,37% ở 1,81 điểm) → mũ 1,25 phạt Dominick\'s cao hơn game ~€12,7k ở R2; ghi ROUND2_BACKTEST.md. Mũ cũ 1 (tuyến tính) phạt quá tay khi thiếu ít (F&G R2: 2,95% thay vì 1,73%).',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (penalty)',
    verifyWith: 'Round có khách thiếu SL ở mức khác (≥ 1,5 điểm khi hứa > 95%); kiểm lại Dominick\'s.',
  },
  capacitySlopeB: {
    value: 1.1,
    label: 'V1 phương án B — mũ của phần capacity: mức thiếu SL (không do NL) × ((1 − adherence capacity mới) ÷ (1 − R0))^mũ',
    unit: 'mũ',
    source: 'Hiệu chỉnh official R1 + trial R1, R2 (10/12), thay dạng bão hòa mũ (dốc 0,5 "tại R0", chưa xác minh): official R0 → R1 adherence 72–76% → 93–94%, SL pieces 83–90% → 95–99%, model cũ chỉ cho ~96% (SL SKU lệch TB −2,8 điểm, thiếu ~€40k thưởng). Phần capacity chỉ tác động phần thiếu KHÔNG do NL (phần do NL = độ dốc R0 × materialSlScale × adherence capacity × (1 − availability)), nếu không trial R0 thêm 1 ca làm C-power (Vitamin C) tăng SL 1,3 điểm/điểm adherence trong khi official R1 chỉ 0,40–0,55. Quét cùng fgProtectionSigmaScale, overtimeDisruptionWeight, obsoleteSpreadIntervalExp giữ MỌI test trial xanh: mũ 1,0–1,1 khả thi, 1,1 gần ROI official nhất. RMSE SL (SKU / khách, điểm): official 2,91 / 2,19 → 1,03 / 1,21; trial R1 0,83 / 0,30 → 0,57 / 0,66; trial R2 1,25 / 1,08 → 1,20 / 0,98. OFFICIAL_R1_ANALYSIS.md mục 3.',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (SL dự kiến — SỐ CHÍNH, người dùng chọn 25/11)',
    verifyWith: 'Official R2: so SL pieces từng SKU và plan adherence game với model (tests/backtest-official-r1.test.ts làm mẫu).',
  },
  capacitySlopeC: {
    value: 0.55,
    label: 'V1 phương án C — mũ phần capacity (thận trọng)',
    unit: 'mũ',
    source: 'Như phương án B (10/12, dạng lũy thừa, chỉ phần thiếu không do NL) nhưng bằng một nửa mũ B — giữ quan hệ C = ½ B đã chốt 25/11.',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (SL thận trọng = min(B, C) — hiện kèm "thận trọng")',
    verifyWith: 'Như phương án B.',
  },
  otherContractedShare: {
    value: 0.03,
    label: 'Other (overhead) tăng theo Contracted sales revenue',
    unit: '× Δ contracted',
    source: 'Hiệu chỉnh 18/12/2026 theo kết quả official R2: Other game = €67.750 + 3% × Contracted sales revenue, lệch ≤ €0,3 ở cả 6 round đã có (trial R0 146.619 / contracted 2.628.963, trial R1 = R0, trial R2 147.739 / 2.666.285, official R0 176.343 / 3.619.766, R1 179.933 / 3.739.445, R2 198.257 / 4.350.226). Model: Other = R0 tab 2 + hệ số × Δ contracted (baseline = sheet). Kiểm trong tests/rules-r2-official.test.ts (đọc file, không gõ số).',
    status: 'đã xác minh',
    usedIn: 'src/model/finance.ts (Other)',
    verifyWith: 'Mỗi round mới: Other game − 3% × contracted game phải còn ≈ 67.750.',
  },
  otherContractedRule: {
    value: 1,
    label: 'Công tắc: Other = R0 + COEFFS.otherContractedShare × Δ Contracted sales (1 = bật) hay giữ số R0 như người dùng chốt 25/11 (0 = mặc định)',
    unit: '0 / 1',
    source: 'Luật suy từ số game 18/12/2026 (kết quả official R2): Other = €67.750 + 3% × Contracted sales revenue, lệch ≤ €0,3 ở 6 round. Bật: Other lệch official R2 €21.914 → €2.169 (phần còn lại do contracted model lệch), R1 €3.590 → €2, trial R2 €1.120 → €0; NHƯNG ROI official R1 model 22,40% → 22,30% (game 22,53%: R1 đang khớp nhờ lỗi bù nhau, ASSUMPTIONS 60). TẮT vì tests/finance-m4.test.ts khóa quyết định của người dùng 25/11 "Other giữ R0" (lúc đó chưa biết công thức) và 3 test khóa ROI bộ R2 đang nhập 22,39% (tests/dual-sourcing, multi-machine, official-r2-data; bật → 22,30%) — chờ CEO duyệt (ASSUMPTIONS 56).',
    status: 'đã xác minh',
    usedIn: 'src/model/finance.ts (Other)',
    verifyWith: 'CEO duyệt → đặt 1; cập nhật tests/finance-m4.test.ts (bỏ Other khỏi danh sách giữ R0), số ROI khóa của bộ R2 đang nhập (dual-sourcing, multi-machine, official-r2-data) và test "mọi công tắc = 0" (tests/rules-r2-official.test.ts); chạy npm run verify.',
  },
  rmInspectionCostLine: {
    value: 1,
    label: 'Công tắc: dòng P&L riêng "Raw materials inspection" = 2 giờ × €42 × dòng nhận hàng của NL bật RM inspection (1 = bật, 0 = không có dòng — như trước 18/12)',
    unit: '0 / 1',
    source: 'Số game 18/12/2026: P&L official R1 có dòng Raw materials inspection €1.362, R2 €5.403 (nhóm Inbound handling) = 2 giờ × €42 × số dòng nhận hàng game của NL bật kiểm (±€2) — luật Info Center "+2 giờ/dòng đơn", giá giờ thời vụ €42. Model trước 18/12 chỉ cộng giờ kiểm vào giờ công kho NL, KHÔNG có dòng chi phí này. Bật: dòng lệch R1 €1.362 → €40, R2 €5.403 → €875 (R2: model ít dòng nhận PET hơn game, 27,6 vs 39,1 dòng/round); ROI official R1 22,40% → 22,36% (game 22,53%). TẮT vì tests/multi-machine.test.ts khóa ROI bộ R2 đang nhập (quyết định R1 đã nộp, dữ liệu R2) ở 0,2240 ±0,00005 (bật → 0,2236) — chờ CEO duyệt (ASSUMPTIONS 56).',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (chi phí kho NL), src/model/finance.ts (dòng mới sau Inbound flexible manpower)',
    verifyWith: 'CEO duyệt → đặt 1; cập nhật số khóa trong tests/multi-machine.test.ts và test "mọi công tắc = 0" (tests/rules-r2-official.test.ts); chạy npm run verify.',
  },
  deadlineOfficialRule: {
    value: 0,
    label: 'Công tắc: vòng CHÍNH THỨC dùng COEFFS.deadlineShortagePerHourOfficial (1 = bật) hay COEFFS.deadlineShortagePerHour như trial (0 = mặc định)',
    unit: '0 / 1',
    source: 'Hiệu chỉnh 18/12/2026 (fit official R1, kiểm R2; xem deadlineShortagePerHourOfficial). Chỉ bật công tắc này: SL SAVE lệch R1 1,29 → 0,34, R2 2,31 → 1,39 điểm; Super R1 0,33 → 0,26, R2 0,82 → 0,26 (bật cả 5: R2 SAVE 1,24, Super 0,13); thưởng SAVE R1 lệch €29,0k → €6,8k, R2 €81,7k → €61,3k. NHƯNG ROI official R1 model 22,40% → 21,73% (game 22,53%) — vượt ngưỡng ±0,5 điểm của tests/backtest-official-r1.test.ts (và ±0,6 với NCC ước lượng: lệch 1,10): R1 trước đây khớp nhờ 2 lỗi bù nhau (thưởng SAVE model cao +€29k bù chi phí obsolete / scrap / thời vụ model cao ≈ +€38k). ROI bộ R2 đang nhập 22,39% → 21,73% (3 test khóa số). Luật người dùng: không nới ngưỡng test cũ → TẮT, chờ CEO duyệt (ASSUMPTIONS 58).',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (deadlinePerHour)',
    verifyWith: 'CEO duyệt → đặt 1; ngưỡng ROI official R1 ±0,5 / ±0,6 (tests/backtest-official-r1.test.ts) phải được CEO đồng ý đổi (hoặc sửa xong lỗi obsolete official trước); cập nhật số ROI khóa của bộ R2 đang nhập (dual-sourcing, multi-machine, official-r2-data) và test "mọi công tắc = 0".',
  },
  customerSlLineWeights: {
    value: 1,
    label: 'Công tắc: gộp SL SKU → SL khách theo SỐ DÒNG ĐƠN của từng cặp khách × SKU, cộng thẳng (1 = bật) hay theo SỐ ĐƠN VỊ bán + mũ 1,7 (0 = như trước 19/12)',
    unit: '0 / 1',
    source: 'Kiểm 19/12/2026 trên 6 round số game (trial R0–R2, official R0–R2; ChatGPT nêu, Claude kiểm lại): số dòng đơn/tuần của từng SKU gần như bằng nhau bất kể lượng bán (trial R0: 3 / 2 / 3 / 4 / 3 / 3; official R0: 3 / 2 / 3 / 6 / 3 / 4 dòng) → SL order lines của khách là trung bình theo DÒNG, không theo đơn vị. Model trước 19/12 gia quyền theo đơn vị → dồn trọng số vào SKU bán chạy (SL cao), bỏ nhẹ SKU bán chậm (SL thấp) → rồi phải thêm mũ 1,7 (11/12) và hệ số deadline vòng chính thức 0,0028 (18/12) để bù. Dự báo SL order lines của 12 khách × round (ngoài R0) từ SL SKU THẬT, neo R0: cách cũ RMSE 1,22 điểm (official 1,47; SAVE R1 +1,59, R2 +2,37); trọng số dòng (IPF khớp tổng dòng R0 theo khách và SKU), cộng thẳng, deadline 0,0015 như trial: RMSE 0,27 (trial 0,36, official 0,14; SAVE −0,17 / +0,20) — official KHÔNG có tham số nào được dò. Pieces (trọng số đơn vị là đúng định nghĩa): cộng thẳng RMSE 0,35–0,40 vs mũ 1,7 1,15. Orders: thiếu orders ∝ thiếu order lines của khách, RMSE 0,17 (cộng thẳng 3,84). Khi bật: deadline vòng chính thức dùng lại COEFFS.deadlineShortagePerHour (0,0028 là bù), COEFFS.customerShortageExp không dùng (ASSUMPTIONS 61).',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (SL khách → penalty / thưởng), deadlinePerHour',
    verifyWith: 'CEO duyệt → đặt 1; cập nhật số khóa của các test bị đổi (ASSUMPTIONS 61) và test "mọi công tắc = 0"; round sau: SL order lines từng khách so với SL SKU (tests/customer-sl-lines.test.ts).',
  },
  energyPerRunHourShare: {
    value: 0.0045,
    label: 'Energy theo giờ chạy dây chuyền (tỷ lệ của Energy R0 / giờ run/tuần)',
    unit: '/giờ/tuần',
    source: 'Hiệu chỉnh 13/12/2026 (người dùng cho sửa "nếu thật sự hợp lý"): Energy = R0 tab 2 × (1 + hệ số × Δ giờ run/tuần của model). Game: trial R2 giờ run model −8,02 → Energy −5.127 (hệ số 0,00424); official R1 −17,63 → −18.653 (0,00484) — 2 game khác nhau, cùng độ lớn. Kiểm thêm trial R1 (−0,38 giờ: model −258, game −726). Số ca, máy trộn, sản lượng KHÔNG giải thích được (official R1: 3 → 4 ca, +47% doanh thu mà Energy −8,5%). Chưa có round nào đổi dây chuyền để biết Energy/giờ có theo loại dây chuyền không.',
    status: 'đã xác minh',
    usedIn: 'src/model/finance.ts (Energy, khi COEFFS.energyLitersRule = 0 — mặc định đến khi CEO duyệt luật lít)',
    verifyWith: 'Official R2 (18/12) đã bác bỏ ngoài mẫu: đổi sang TopSpeed 1 (nhanh hơn) → giờ run giảm mà Energy game TĂNG → hệ số này báo sai chiều, lệch €26,6k. Thay bằng luật lít khi CEO duyệt (COEFFS.energyLitersRule, ASSUMPTIONS 57).',
  },
  energyLitersRule: {
    value: 1,
    label: 'Công tắc: Energy theo luật game €0,030 × lít đóng chai (1 = bật) hay theo giờ run COEFFS.energyPerRunHourShare (0 = tắt, mặc định)',
    unit: '0 / 1',
    source: 'Luật suy từ số game 18/12/2026 (kết quả official R2): Energy ÷ (giờ run/tuần × tốc độ L/giờ × 26) = €0,02991 / 0,02996 / 0,02995 (trial R0, R1, R2) và 0,02999 / 0,03006 / 0,03004 (official R0, R1, R2) — 6 round, 3 dây chuyền (Swiss Fill 1, Swiss Fill 2, TopSpeed 1, có / không increase speed). Model bật luật: official R2 lệch €26.583 → €450; trial R1 €468 → €191; NHƯNG official R1 €1.314 → €2.697 và trial R2 €320 → €1.051 (lít đóng chai model lệch +1,6% / −0,6% so với game; cách theo giờ run được fit đúng trên 2 round này). Luật người dùng: "đổi nào làm round cũ lệch hơn → không giữ, báo mình" → TẮT, chờ CEO duyệt (ASSUMPTIONS 57). Bật làm đỏ: tests/water-energy.test.ts (2 test khóa cách theo giờ run: official R1 ±1%, "thêm ca chỉ đổi theo giờ run"), tests/multi-machine.test.ts (ROI bộ R2 đang nhập 0,2240 → 0,2236).',
    status: 'đã xác minh',
    usedIn: 'src/model/finance.ts (Energy)',
    verifyWith: 'CEO duyệt → đặt 1; cập nhật 2 test giờ run trong tests/water-energy.test.ts, số khóa tests/multi-machine.test.ts và test "mọi công tắc = 0"; chạy npm run verify (tests/rules-r2-official.test.ts đã kiểm luật khi bật). Mỗi round mới: Energy game ÷ lít game ≈ €0,030.',
  },
  scrapObsoleteElasticity: {
    value: 0.7,
    label: 'C2 — Costs of scrap theo giá trị obsolete (mũ co giãn)',
    source: 'Hiệu chỉnh R1 (28/11), thay giá trị 1: Costs of scrap = số R0 tab 2 (€40.203) × (giá trị obsolete/tuần mới ÷ R0)^mũ. Backtest R1 (game €37.242): mũ 1 → €35.979; 0,7 → €37.197; 0,5 → €38.032. Game-với-game (R1 ÷ R0: scrap 0,926, obsolete/tuần 0,848) cho mũ ≈ 0,47 — scrap còn gồm phần không theo obsolete (rejects…). tests/backtest-r1.test.ts kiểm lại.',
    status: 'đã xác minh',
    usedIn: 'src/model/finance.ts (Costs of scrap)',
    verifyWith: 'Costs of scrap ở round obsolete thay đổi nhiều (vd đổi shelf life khách, interval).',
  },
  obsoleteAgeSpreadScale: {
    value: 4,
    label: 'C2 — độ phân tán tuổi tồn kịch bản so với σ hiệu chỉnh R0',
    unit: 'lần',
    source: 'Hiệu chỉnh R1 (27/11), thay giá trị 2 chốt ngày 25/11: tuổi lúc xuất ~ Đều[SS, SS + chu kỳ] + Chuẩn(0, σ); σ từng SKU hiệu chỉnh để khớp obsolete R0 tab 7. R1 game: SS TP 3 → 2,5 (Mango 1L, Orange PET, Mango PET) chỉ giảm obsolete 20–26% (8,8 → 7,0; 8,2 → 6,2; 8,0 → 5,9%), hệ số 2 cho giảm 55–59%. Quét 1…10 (sau khi nhân obsolete theo plan adherence): 4 cho sai số 6 SKU nhỏ nhất (RMSE 0,43 điểm; 3 → 0,83; 5 → 0,55). tests/backtest-r1.test.ts kiểm lại.',
    status: 'đã xác minh',
    usedIn: 'src/model/supplyChain.ts (obsolete theo tuổi tồn)',
    verifyWith: 'Obsolete từng SKU ở round có production interval khác 10 ngày (R1 chỉ đổi safety stock).',
  },
  fgProtectionSigmaScale: {
    value: 1.1,
    label: 'SL thành phẩm — hệ số σ bảo vệ của safety stock TP (σ tuần × √(interval + frozen) × hệ số)',
    unit: 'lần',
    source: 'Hiệu chỉnh official R1 + trial R1, R2 (10/12), thay 1 (viết cứng): SS TP đổi SL mạnh hơn model cũ — official R1 tăng SS 2 → 2,2–2,8 tuần, trial R2 giảm 3 → 2–2,5 tuần. Quét chung với capacitySlopeB: 1,0–1,15 giữ mọi test trial xanh; 1,1 cho RMSE SL SKU thấp hơn 1,0 (official 1,03 vs 1,05; trial R1 0,57 vs 0,60; trial R2 1,20 vs 1,29 điểm). Ảnh hưởng nhỏ (ROI official +0,03 điểm); trên 1,2 thì trial R2 ROI lệch > 0,5 điểm.',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (productRisk: mức thiếu TP theo safety stock / interval)',
    verifyWith: 'SL pieces từng SKU khi đổi safety stock TP mà adherence ít đổi (official R2).',
  },
  orderTradeUnitRounding: {
    value: 1,
    label: 'Cỡ đơn nguyên liệu khi trade unit khác Round 0: 1 = làm tròn lên bội số xe/bồn, 0 = giữ đúng lot size (tối thiểu 1 xe/bồn)',
    unit: 'công tắc 0/1',
    source: 'Kiểm 24/12/2026 trên official R1 + R2 (10 dòng NCC): cỡ đơn TB của game KHÔNG phải bội số trade unit (Squeeze 51.164 và 56.955 L, bồn 30.000 L; Transparant 238.895 và 184.442, xe 43.200). Không tròn sát hơn ở 5 dòng, bằng 1, kém hơn 4 dòng (Vitamin C ≤ 3 điểm %).',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (componentFlows)',
    verifyWith: 'Official R3: cỡ đơn TB Squeeze / Transparant ở tab Analysis.',
  },
  outsourceFgDays: {
    value: 130,
    label: 'Thuê ngoài kho thành phẩm (R3): số ngày tính phí lưu / pallet / ngày trong 1 round',
    unit: 'ngày',
    source: 'Game chỉ ghi "mỗi pallet mỗi ngày". Kiểm 24/12/2026 bằng phí tràn kho cùng kiểu "€3/pallet/ngày" của 6 vòng × 2 kho: 11 / 12 số cho 129–132 ngày, số còn lại tràn 0,1% nên làm tròn quá rộng (127–381); không số nào chỉ khớp 182 ngày lịch. Bãi tank THUÊ NGOÀI vòng thử R0 cũng vậy: 29 tank-ngày / tuần ÷ 5,85 tank = 5 ngày / tuần. HÓA ĐƠN THẬT Round 3 (26/12/2026): 1.195,49 pallet × €1,30 × 130 ngày = €202.038, đúng dòng Outsourcing pallet locations. (R1, R2 tự làm kho.)',
    status: 'đã xác minh',
    usedIn: 'src/model/round3.ts (outsourceFgCost)',
    verifyWith: 'Đã xong bằng P&L official R3. Vòng khác có thuê kho thì kiểm lại: phí lưu ÷ (pallet TB × €/pallet/ngày).',
  },
  mccBenefitShare: {
    value: 0,
    label: 'MCC (R3): phần lợi ích tối đa đạt được (0 = không tính, 1 = đủ −5% phân phối và +0,5% giá bán)',
    unit: '0–1',
    source: 'Thiếu dữ liệu (R3_Ops_moi): game chỉ ghi mức TỐI ĐA, tùy đối tác, và còn phí chuẩn bị pallet chưa có số → để 0, không ghi lợi ích chưa chứng minh. Đặt 1 (đủ lợi ích tối đa) thì trên bộ 15 ô MCC cũng chỉ hòa Conventional (ASSUMPTIONS mục 70.6).',
    status: 'chưa xác minh',
    usedIn: 'src/model/round3.ts (mccBenefit)',
    verifyWith: 'P&L official R3 nếu chọn MCC: Distribution costs và contract index khách so với không MCC.',
  },
  forecastBiasWindow: {
    value: 1,
    label: 'Forecast lệch nhu cầu (R2) — phần thiếu / thừa tích lũy trong (interval + frozen) × hệ số tuần trước khi kế hoạch kịp bù',
    unit: 'lần',
    source: 'Ước lượng 11/12/2026 (chưa có round thật có bias): luật game chỉ nói SS và lot size tính theo tuần forecast, bias dương → tồn, bias âm → thiếu hàng (R2_SC_moi). Giả định kế hoạch "đưa tồn lên mức" SS × F + F × (interval + frozen) → SS hiệu dụng = SS × r − (1 − r) × (interval + frozen) × hệ số. 0 = chỉ phần SS co theo forecast; 1 = cả cửa sổ lập kế hoạch.',
    status: 'chưa xác minh',
    usedIn: 'src/model/forecast.ts (SS TP hiệu dụng khi forecast ≠ nhu cầu)',
    verifyWith: 'Official R2: SKU có forecast lệch nhu cầu thật (cột Bias tab SC) — so tồn TP và SL pieces với model.',
  },
  obsoleteSpreadIntervalExp: {
    value: 0.5,
    label: 'C2 — độ phân tán tuổi tồn theo production interval: σ × (chu kỳ mới ÷ chu kỳ R0)^mũ',
    unit: 'mũ',
    source: '22/12 (official R2): 0,35 → 0,5. RMSE hủy hàng 6 SKU theo mũ 0,35 / 0,5 / 0,75 (điểm): trial R1 0,45 / 0,45 / 0,45; trial R2 1,46 / 1,36 / 1,29; official R1 1,94 / 1,22 / 0,92; official R2 1,96 / 1,11 / 1,57. Giá phải trả: Payment terms trial R2 lệch 9,7 → 11,6% (≈ €2,0k) — test cũ giữ nguyên ngưỡng, chạy với mũ 0,35 (ASSUMPTIONS mục 63). Trước đó: Hiệu chỉnh official R1 + trial R2 (10/12), thay 0 (σ không đổi theo chu kỳ): official R1 rút interval 15 → 4 / 6 / 8 / 10 ngày làm obsolete 12,5 / 11,4 / 9,7 / 9,9% → 1,3 / 2,6 / 0,6 / 2,3% (2 SKU giữ 15 ngày gần như không đổi), model cũ chỉ ra 8,5 / 7,2 / 4,2 / 6,4%. Chu kỳ dài = lô lớn bán lâu → tuổi tồn phân tán rộng. RMSE obsolete 6 SKU (điểm) theo mũ 0 / 0,35 / 0,75: official R1 4,14 / 1,86 / 0,94; trial R2 1,87 / 1,53 / 1,35; trial R1 0,42 (không đổi interval). Bằng chứng từng SKU nghiêng về 0,75, NHƯNG tổng trial R2 thì không: mũ > ~0,4 làm obsolete KPI trial R2 thấp hơn game > 0,6 điểm và Payment terms R2 lệch > 10% (C-power PET 15 ngày game 12,4%, model 8,9–9,6%) → chọn 0,35 (ngưỡng test giữ nguyên). Official R1 obsolete KPI: model 6,53 → 4,01%, game 1,90%.',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (obsolete theo tuổi tồn)',
    verifyWith: 'Đã thử 18/12/2026 (official R2): mũ riêng official 0,75 → obsolete KPI R1 4,00 → 1,98% (game 1,90), R2 5,42 → 2,40% (game 3,73) nhưng lít đóng chai và Purchase value lệch xa (R2 −4,1%, €58k), ROI R1 / R2 lệch 1,24 / 3,40 điểm → KHÔNG giữ (ASSUMPTIONS 60). Obsolete game thấp mà sản lượng game vẫn cao → thiếu một nguồn sản lượng khác (nghi tồn TP đầu round); kiểm lại khi có R3.',
  },
  salesBonusRate: {
    value: 0.00675,
    label: 'Sales — thưởng khi service level đạt/vượt mức hứa (tỷ lệ trên contracted sales)',
    unit: '× contracted',
    source: 'Hiệu chỉnh R1 (27/11): Info Center Sales "if service levels exceed expectations, the customer may offer a small bonus". Finance R1: F&G +9.200 / 1.297.902 = 0,709%; LAND +4.075 / 632.821 = 0,644%; Dominick\'s +4.702 / 698.240 = 0,673% khi SL order lines vượt 0,9 / 1,7 / 2,4 điểm → gần như phẳng, lấy trung bình 0,675%. Chưa có dữ liệu khi vượt < 0,9 điểm hay > 2,4 điểm (có thể có trần). tests/backtest-r1.test.ts kiểm số này = TB 3 khách từ file R1.',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (thưởng SL)',
    verifyWith: 'Thưởng ở round sau với mức vượt SL khác (vd vượt < 0,5 điểm hoặc > 3 điểm).',
  },
  salesPenaltyCiMultiplier: {
    value: 2,
    label: 'Sales — thiếu SL hứa: attained CI tụt = hệ số × (CI hứa − CI bảng tại SL đạt)',
    unit: 'lần',
    source: 'Tài liệu mentor VSCC ("làm tệ 1 bị phạt 2"), kiểm bằng số của đội 03/12: trial R2 (SL game, bảng Negotiate R2) F&G 1,0007 vs game 1,002; LAND 0,9604 vs 0,960; Dominick\'s 1,0126 vs 1,014. Official R0: Super 0,7395 vs 0,745; Convi 0,7734 vs 0,779; SAVE 0,497 vs 0,588 (lệch — neo R0 từng khách bù phần này). Xem notes/mentor_sharing_phan_tich.md mục 2.',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (luật attained CI theo bảng)',
    verifyWith: 'Kết quả Round 1 chính thức: attained CI từng khách so với CI bảng tại SL đạt.',
  },
  salesPenaltyMaxCiDrop: {
    value: 0.3,
    label: 'Sales — trần phạt: attained CI tụt tối đa (điểm CI) dưới CI hứa',
    unit: 'điểm CI',
    source: 'Suy từ số game (phản biện Antigravity lần 2, 09/12): official R0 SAVE CI 0,8878 × phạt 681.982 ÷ contracted 2.018.211 = 0,300000 (đúng tới 6 chữ số); AN_Customer R−2 → R−1: SL SAVE 86,0 → 85,9% mà attained CI giữ 0,588, doanh thu tuần giữ €51.393 (Super cùng lúc đổi theo SL). Trial R0–R2 không khách nào vượt (cao nhất F&G R0 0,196). Trước 09/12 SAVE cần neo 0,77 vì chưa có trần.',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (luật attained CI theo bảng)',
    verifyWith: 'Kết quả Round 1 chính thức: khách nào thiếu SL nặng, attained CI có dừng ở CI hứa − 0,30 không.',
  },
  salesBonusCiShare: {
    value: 0.5,
    label: 'Sales — vượt SL hứa: attained CI tăng = tỷ lệ × (CI bảng tại SL đạt − CI hứa)',
    unit: '× độ tăng CI',
    source: 'Mentor ghi 1/3 (năm trước); số của đội (trial R1, SL game, bảng Negotiate R2): ½ cho F&G 1,0157 vs game 1,016; LAND 0,9676 vs 0,968; Dominick\'s 1,0234 vs 1,023 — 1/3 lệch 0,002–0,003 → chọn ½. Official chưa có điểm vượt SL.',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (luật attained CI theo bảng — phần thưởng, bật 03/12 theo đồng ý của người dùng)',
    verifyWith: 'Round chính thức có khách vượt SL hứa.',
  },
  rmLotDispersionExp: {
    value: 0.5,
    label: 'Kho NL — dao động tồn & giờ nhận hàng theo ngày co giãn theo (cỡ đơn mới ÷ cỡ đơn R0)^mũ',
    unit: 'mũ',
    source: 'Hiệu chỉnh R1 (27/11), thay mũ 1 (tỷ lệ thuận) dùng từ M1: R1 game PET + Orange lot 4 → 2 tuần, kho NL 800 chỗ: overflow 5,8%, phí overflow €15.694. Mũ 1 cho 2,7% / €7.002; mũ 0,5 cho 5,7% / €14.827; mũ 0 cho 10,0% / €26.177. Giải thích: tồn NL theo ngày là tổng 5 NL giao lệch pha, giảm lô 1 NL không thu nhỏ toàn bộ dao động. 1 điểm dữ liệu — chỉ là hệ số khớp, chưa phải luật.',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (tồn & giờ công kho NL theo ngày)',
    verifyWith: 'Overflow kho NL ở round đổi lot size NL khác (vd tăng lot size, hoặc đổi nhiều NL cùng lúc).',
  },
  fgBatchDispersionExp: {
    value: 0.5,
    label: 'Kho TP — dao động tồn theo ngày co giãn theo (cỡ mẻ mới ÷ cỡ mẻ R0)^mũ',
    unit: 'mũ',
    source: 'Hiệu chỉnh official R1 + R2 (22/12), thay mũ 1 (tỷ lệ thuận) dùng từ M1. Tồn TP theo ngày (game, tab Theo ngày): TB model đúng (R1 1.236 vs 1.229 pallet; R2 1.238 vs 1.259) nhưng độ lệch chuẩn model 159 / 142 vs game 261 / 312 → overflow kho TP thiếu €11–16k. Mũ 0,5: overflow TP lệch R1 −11,4k → −1,6k, R2 −15,9k → −6,1k, trial R2 −4,3k → −1,6k, trial R1 +2,6k không đổi. Cùng dạng, cùng số mũ với kho NL (rmLotDispersionExp). Mũ 0,3 làm R1 vượt sang +6,1k. ASSUMPTIONS mục 63.',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (stockDaily — tồn kho TP theo ngày, overflow)',
    verifyWith: 'Tồn TP theo ngày của round 3.',
  },
  rmStockLateShortfall: {
    value: 0.4,
    label: 'Kho NL — tồn TB hụt đi vì NCC giao trễ: × (1 − k × (1 − reliability thực))',
    unit: 'lần',
    source: 'Hiệu chỉnh trial R1, R2 + official R1, R2 (22/12), trước = 0 (không có). NCC giao trễ thì tồn TB thấp hơn safety stock + ½ lô: official Orange reliability 78 / 72% → hụt 0,85 / 0,86 tuần; NCC ≥ 92% hụt ~0. 20 điểm (5 NL × 4 round): khớp tốt nhất 0,75, sai số 0,58 → 0,29 tuần, bỏ từng round vẫn 0,70–0,95. Chọn 0,4: 0,75 làm overflow kho NL trial R1 và dòng Stock official R2 lệch thêm; 0,4 thì tổng lệch P&L không round nào tệ đi đáng kể. ASSUMPTIONS mục 63.',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (tồn NL lý thuyết → tồn, giá trị tồn, kho NL)',
    verifyWith: 'Tồn NL (tuần) và reliability từng NCC ở round 3.',
  },
  deliveryWindowSpread: {
    value: 1,
    label: 'Delivery window → độ lệch ngày giao (× σ của phân phối đều ±window)',
    unit: 'lần',
    source: 'Ước lượng (28/11): thư game "Delivery window": window 1 tuần thì NCC được giao sớm hoặc trễ tới 1 tuần → lệch ngày ~ Đều[−W, W], σ = W/√3, cộng (bình phương) vào độ lệch lead time do reliability → cần safety stock NL nhiều hơn. Game KHÔNG cho độ lớn; CI theo window lấy từ bảng Negotiate R2. R0/R1 dùng window 4 hours / 1 day (σ nhỏ) và nằm trong baseline nên R0 vẫn đúng từng ô.',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (componentRisk — availability NL)',
    verifyWith: 'Availability / hết hàng NL ở round có NCC dùng window 2 days hoặc 1 week.',
  },
  reliabilityDelaySpread: {
    value: 2.5,
    label: 'Reliability NCC → độ lệch ngày giao: σ = hệ số × (1 − reliability) × min(lead time, chu kỳ giao)',
    unit: 'lần',
    source: 'Hiệu chỉnh R2 (01/12), cùng lúc thêm "chặn theo chu kỳ giao" (giao dày thì chuyến sau bù chuyến trễ). R2 game (reliability thực tế → availability): Mono 79,1% → Pack 99,05% (model 99,14%); Tampa 76,2% + window 1 week → Mango 94,15% (model 94,88%); Medina 87,5%, 22,5 chuyến → Orange 99,93% (model 99,58%); PET, Vitamin C 100%. Hệ số 1 (cũ) cho Mango 99,6% dù đã biết reliability 76,2%. R0 vẫn đúng từng ô (neo baseline), R1 không đổi (≤ 0,02 điểm).',
    status: 'đã xác minh',
    usedIn: 'src/model/supplyChain.ts (componentRisk — availability NL)',
    verifyWith: 'Availability NL ở round có NCC reliability thấp và lot / số chuyến khác R2.',
  },

  materialSlScale: {
    value: 0.65,
    label: 'Thiếu NL → SL thành phẩm: hệ số nhân lên độ dốc hồi quy R0 (SL pieces theo plan adherence phần NL)',
    unit: 'lần',
    source: 'Hiệu chỉnh R1 + R2 (01/12): độ dốc hồi quy 6 SKU R0 (≈ 0,97) phóng đại phần SL lấy lại khi hết thiếu NL. Tồn thành phẩm (SS 2–3 tuần) đệm được thiếu NL ngắn. Sai số SL order lines 6 SKU (RMSE): hệ số 1 → R1 1,57 / R2 2,83 điểm; 0,65 → R1 0,89 / R2 1,33 (cùng k = 2,5, mũ khách 1,4). C-power R1: model 94,0 / 94,0 vs game 95,7 / 94,4; Mango R2: 95,5 / 95,3 vs 95,2 / 94,4.',
    status: 'đã xác minh',
    usedIn: 'src/model/supplyChain.ts (SL TP dự kiến)',
    verifyWith: 'SKU bị thiếu NL ở mức khác (vd availability 97–99%).',
  },

  customerShortageExp: {
    value: 1.7,
    label: 'Mức thiếu SL của khách theo mức thiếu SL SKU (gia quyền nhu cầu khách): mũ của tỷ số so với R0',
    unit: 'mũ',
    source: '11/12: 1,4 → 1,7 khi tách phần thiếu do order deadline (COEFFS.deadlineShortagePerHour, cộng thẳng, không co): mũ suy từ bảng Analysis trên phần còn lại = 1,53 / 2,06 (F&G), 1,63 / 1,72 (LAND), 1,62 (Dom R1) → TB 1,71; dò trên 3 round (gồm official R1) cũng ra 1,7. Trước đó — Hiệu chỉnh R1 + R2 (01/12) từ bảng Analysis của game (Customer, Product): thiếu khách ÷ thiếu SKU gia quyền = 1,45 / 1,23 / 1,53 (R0) nhưng 1,27 / 0,97 / 1,07 (R1), 1,12 / 1,09 / 1,26 (R2) → tỷ lệ thuận neo R0 phóng đại thiếu khách. Thiếu khách = thiếu R0 × (thiếu SKU mới ÷ R0)^mũ; mũ từng điểm: F&G 1,21 / 1,66, LAND 1,38 / 1,26, Dom R1 1,63 (Dom R2 = 5,2 bất thường: Dom ưu tiên cuối khi thiếu Mango) → trung bình 1,43, lấy 1,4.',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (SL khách → penalty)',
    verifyWith: 'Round sau: tỷ số thiếu khách ÷ thiếu SKU; Dominick\'s khi có thiếu NL (ưu tiên cuối). 19/12: mũ này bù cho lỗi gộp theo ĐƠN VỊ bán (SL order lines của khách gộp theo DÒNG đơn: dự báo từ SL SKU thật RMSE 1,22 → 0,27 điểm, ASSUMPTIONS 61); khi bật COEFFS.customerSlLineWeights thì không dùng.',
  },

  deadlineShortagePerHour: {
    value: 0.0015,
    label: 'Order deadline muộn → khách thiếu thêm (điểm SL tuyệt đối) mỗi giờ sau 12.00, không co theo mức thiếu SKU',
    unit: 'điểm SL / giờ',
    source: 'Hiệu chỉnh 11/12 trên 3 round (trial R1, trial R2, official R1; 9 cặp khách × round, số NCC thật). R0 cả 2 bộ dữ liệu: khách deadline muộn thiếu nhiều hơn (12.00 < 17.00 < 20.00: trial 6,8 / 7,9 / 8,8%; official 11,4 / 12,6 / 14,1%) và khoảng chênh KHÔNG co khi SL tăng (official R1: SAVE 20.00 vẫn thấp hơn Convi 12.00 2,7 điểm như R0). Model cũ co tỷ lệ cả phần này → 5/5 khách 20.00 bị đoán cao +0,76…+2,61 điểm (phản biện Antigravity). 0,0015 (12.00 → 0; 17.00 → 0,75; 20.00 → 1,2 điểm) cùng customerShortageExp 1,7: RMSE SL order lines 9 khách 0,95 → 0,70 điểm, RMSE doanh thu khách €16,3k → €12,3k, |ΔROI| TB 0,22 → 0,17 điểm. Mũ suy thẳng từ bảng Analysis với phần deadline này = 1,71 (khớp). Chưa tách được trade unit (Pallet) khỏi deadline; LAND trial R2 đổi 17.00 → 20.00 nhưng game SL gần như không giảm — bằng chứng về THAY ĐỔI deadline còn yếu.',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (SL khách → penalty / thưởng)',
    verifyWith: 'Round sau: khách đổi order deadline; chênh SL giữa khách deadline 12.00 / 17.00 / 20.00.',
  },
  deadlineShortagePerHourOfficial: {
    value: 0.0028,
    label: 'Như deadlineShortagePerHour (khách thiếu thêm mỗi giờ deadline sau 12.00, cộng thẳng, không co), riêng dữ liệu vòng CHÍNH THỨC',
    unit: 'điểm SL / giờ',
    source: 'Hiệu chỉnh 18/12/2026 theo kết quả official R2. Bằng chứng game (bảng khách × sản phẩm, CÙNG SKU): SAVE (20.00) thấp hơn Convi (12.00) 2,07 / 2,13 / 2,67 điểm SL order lines ở official R0 / R1 / R2, thấp hơn Super (17.00) 1,50 / 1,52 / 1,83 — khoảng chênh KHÔNG co khi mức thiếu của khách giảm từ 11–14% (R0) xuống 1–4% (R1). Model với 0,0015 (12.00 → 20.00 = 1,2 điểm) đoán SAVE cao +1,29 (R1) / +2,31 (R2), Super +0,33 / +0,82. Fit trên official R1 (SAVE + Super; Convi 12.00 không đổi): bình phương nhỏ nhất ≈ 0,003; chọn 0,0028 = mức cao nhất mà không khách R1 nào lệch hơn trước (Super còn tốt hơn khi ≤ 0,00295): R1 SAVE +1,29 → +0,34, Super +0,33 → −0,26. Kiểm ngoài mẫu R2 (chỉ bật công tắc deadline): SAVE +2,31 → +1,39, Super +0,82 → +0,26 (bật cả 5 công tắc: +1,24 / +0,13). Quét RMSE SL khách (điểm) 0,0015 / 0,002 / 0,0025 / 0,0028 / 0,003 / 0,0035: official R1 0,79 / 0,57 / 0,38 / 0,31 / 0,30 / 0,39; official R2 1,43 / 1,20 / 0,97 / 0,84 / 0,75 / 0,55. Thử chung 1 hệ số cho cả trial: 0,002 làm trial R2 lệch thêm (F&G 0,43 → 0,63, LAND 0,43 → 0,70 điểm; penalty F&G €17,7k → €30,8k) → không dùng chung; trial giữ 0,0015. Trial R2 cũng cho thấy 12.00 → 20.00 ≈ 2,2 điểm (Dom đổi deadline: Dom − F&G từ +1,5 (R1) xuống −0,7 (R2)) — cùng độ lớn 0,0028 × 8 giờ = 2,24. Chưa tách được deadline khỏi cỡ dòng đơn (SAVE 39–43 pallet/dòng đơn, Super 11, Convi 7–8).',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (deadlinePerHour → SL khách, dữ liệu official)',
    verifyWith: 'Official R3: SL order lines từng khách game vs model; nếu đổi deadline SAVE thì so chênh SL trước / sau. 19/12: hệ số này dò trên official R0 → R1, lúc deadline KHÔNG đổi → thực chất bù cho lỗi gộp SL SKU theo đơn vị (ASSUMPTIONS 61); khi bật COEFFS.customerSlLineWeights thì không dùng.',
  },
  promoMidpointRuleOfficial: {
    value: 1,
    label: 'Công tắc (vòng CHÍNH THỨC, BẬT từ 19/12): đổi promotional pressure → % bán thêm = điểm giữa mức mới × 2 (VfM) × 2 (slowmover) theo luật sheet (1 = bật) hay neo % R0 × tỷ số điểm giữa (0)',
    unit: '0 / 1',
    source: 'Luật sheet (tab 6, số game công bố): None 0% · Light 0,5–1% · Middle 1,5–2% · Heavy 4–5,5%; VfM ×2; slowmover ×2. Kết quả official R2 (18/12/2026, bảng khách × sản phẩm, cột promo): Light → Heavy cho Convi 9,5 / 9,8 / 10,3%, SAVE 9,7 / 10,3 / 10,3 / 10,5 / 11,0 / 10,4% — đều trong khoảng Heavy × 2 = 8–11%, TB 10,2%; điểm giữa × 2 = 9,5%. Cách neo cũ (% R0 × 4,75 ÷ 0,75) cho 7,0–8,9% → contracted Convi −2,1%, SAVE −2,0% so với game. Giả thuyết "giữ vị trí trong khoảng" (Light R0 → Heavy) cho 8,3–9,2% — bác bỏ. Trial chưa đổi mức lần nào (luôn Middle), official R0 / R1 = Light → backtest round cũ không đổi. Bật: contracted official R2 Convi lệch €22,8k → €1,1k, SAVE €48,6k → €10,4k, Purchase value €15,3k → €1,8k; nhưng ROI R2 model lệch xa hơn (model lạc quan hơn: phần game có mà model thiếu — phạt SAVE, overflow TP… — không đổi) và test cũ tests/forecast.test.ts (Heavy official: gợi ý forecast +5% cả 6 SKU; bật → Mango 1L gợi ý +10% vì slowmover) khóa cách neo → TẮT, chờ CEO duyệt (ASSUMPTIONS 59). ROI official R2 model 31,80% → 32,88% (game 29,38%).',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (promoFactor, dữ liệu official)',
    verifyWith: 'Official R3: % bán thêm từng cặp khách × SKU (cột promo bảng khách × sản phẩm) khi đổi mức khác (vd Heavy → Middle, None → Light).',
  },

  shortagePriorityShare: {
    value: 0,
    label: 'Shortage rule = Customer priority: phần thiếu hàng dồn sang khách xếp sau (0 = như Proportional, 1 = dồn hết)',
    unit: 'tỷ lệ',
    source: 'Hiệu chỉnh trial R1 + R2 (03/12): đội dùng Customer priority F&G > LAND > Dominick\'s ở cả 2 round. Game R1: SL order lines F&G 95,9 < LAND 96,7 < Dom 97,4 (khách ưu tiên 1 lại thấp nhất); R2: 95,4 / 95,6 / 94,7. Model 0% khớp tốt nhất; 10% / 20% / 100% lệch xa dần (100%: R1 F&G 100 vs 95,9, LAND 90,1 vs 96,7; R2 LAND 85,9 vs 95,6). Kết luận 03/12 (ưu tiên gần như không tác dụng) nay KHÔNG còn chắc: khách ưu tiên 1 chốt đơn 20.00, khách ưu tiên 3 chốt 12.00 nên phần trễ che mất tác dụng (24/12, ASSUMPTIONS 68). Vòng chính thức gần Round 2 dùng COEFFS.shortagePriorityEffectR2; hệ số này chỉ còn cho bộ trial và bộ xa Round 2.',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (shortageAllocation); src/model/warnings.ts (trường hợp xấu nhất)',
    verifyWith: 'Round chính thức đổi Proportional → Customer priority: so SL từng khách trước / sau.',
  },

  // ---- 24/12/2026: neo mức giao vào Round 2 thật (src/model/neoR2.ts, ASSUMPTIONS mục 68) ----
  slAnchorR2: {
    value: 1,
    label: 'Công tắc (vòng CHÍNH THỨC, BẬT từ 24/12): mức giao từng khách neo vào số thật Round 2, thay cho chuỗi neo R0',
    unit: '0 / 1',
    source: 'Chuỗi neo R0 (mức giao 86–89%) coi mức giao gần như cố định ở 95–98%: deadline 0,15 điểm/giờ, luật ưu tiên 0, safety stock yếu 3–5 lần. Neo R2: đúng bộ Round 2 ra đúng số game 96,8 / 98,4 / 95,0; đoán ngược R1 lệch dưới 1 điểm mỗi khách (tests/neo-r2.test.ts). 0 = model trước 24/12.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts (SL khách + SKU khi đạt kế hoạch cao)',
    verifyWith: 'Kết quả Round 3: SL order lines từng khách so với web.',
  },
  slAnchorAdherenceFrom: {
    value: 0.8,
    label: 'Đạt kế hoạch (web) dưới mức này: dùng chuỗi cũ neo R0; trên mức này bắt đầu trộn số neo Round 2',
    unit: 'tỷ lệ',
    source: 'Web tính đạt kế hoạch bộ R0 74%, bộ R1 93,2%, bộ R2 93,7%, bộ Round 3 đang nhập mà bớt còn 3 ca 90,4%, 2 ca 63,5%. Chọn 80–86% để R0 giữ đúng sheet và mọi bộ gần R1 / R2 dùng số neo — ước lượng, không có số game vòng chính thức ở giữa (vòng thử có 82,7% và 89,6%).',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts',
    verifyWith: 'Một round có đạt kế hoạch 80–88%.',
  },
  slAnchorAdherenceFull: {
    value: 0.86,
    label: 'Đạt kế hoạch (web) từ mức này: dùng hoàn toàn số neo Round 2',
    unit: 'tỷ lệ',
    source: 'Như slAnchorAdherenceFrom.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts',
    verifyWith: 'Một round có đạt kế hoạch 80–88%.',
  },
  lateLines14: {
    value: 0.003,
    label: 'Order deadline 14.00: phần dòng đơn kho TP soạn không kịp (12.00 = 0)',
    unit: 'tỷ lệ dòng đơn',
    source: 'Suy từ hai mốc 12.00 và 17.00 (chưa khách nào từng đặt 14.00): thiếu dữ liệu trực tiếp.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts (lateLines)',
    verifyWith: 'Round có khách đặt 14.00 hoặc bật VMI khách.',
  },
  lateLines17: {
    value: 0.0065,
    label: 'Order deadline 17.00: phần dòng đơn kho TP soạn không kịp',
    unit: 'tỷ lệ dòng đơn',
    source: 'Hồi quy 90 ô khách × mã × vòng của 6 vòng (đã bỏ khác biệt mã × vòng): 17.00 kém 12.00 0,41 ± 0,32 điểm; riêng 4 vòng bình thường 0,54 ± 0,39; vòng chính thức R1 + R2 0,75 ± 0,37. Lấy 0,65.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts (lateLines)',
    verifyWith: 'Round 3: SAVE đổi 20.00 → 12.00, Super giữ 17.00.',
  },
  lateLines20: {
    value: 0.0195,
    label: 'Order deadline 20.00: phần dòng đơn kho TP soạn không kịp',
    unit: 'tỷ lệ dòng đơn',
    source: 'Thí nghiệm có sẵn ở vòng thử R1 → R2: Dominick\'s đổi 12.00 → 20.00 mất 2,12 điểm so với F&G giữ nguyên. Hồi quy 90 ô: 20.00 kém 12.00 1,75 ± 0,32 điểm; vòng chính thức R1 + R2 2,42 ± 0,37. Lấy 1,95. Thư của game và Info Center cùng nêu: chốt muộn thì kho TP soạn không kịp.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts (lateLines)',
    verifyWith: 'Round 3: SAVE đổi 20.00 → 12.00.',
  },
  lateLinesOutsourced: {
    value: 1,
    label: 'Thuê ngoài kho TP: còn bao nhiêu phần dòng trễ vì deadline (1 = như kho tự làm, 0 = hết trễ)',
    unit: 'tỷ lệ',
    source: 'Thiếu dữ liệu: chưa vòng nào thuê ngoài. Tài liệu mentor nói thuê ngoài hết đỉnh việc nên mức giao cao hơn; giữ 1 để không tính lợi chưa thấy.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts (lateLines)',
    verifyWith: 'Round 3 nếu chọn Conventional: mức giao Super (17.00) so với Round 2.',
  },
  adherenceOvertimeLaw: {
    value: 1,
    label: 'Đạt kế hoạch (phần dây chuyền) = trần × (1 − (overtime + thuê ngoài) ÷ giờ ca), chỉ vòng chính thức; 0 = công thức cũ (hỏng + đổi mã + bảo trì + overtime)',
    unit: 'công tắc',
    source: 'Info Center: "Adherence is impacted by overtime (as it may disrupt planning) and the availability of components", không nhắc hỏng máy hay đổi mã. 42 ô mã × vòng của cả hai game: 95% × (1 − (overtime + thuê ngoài) ÷ giờ ca) × sẵn hàng nguyên liệu, sai số trung bình 0,37 điểm, lớn nhất 2,2 (scripts/quy-luat.ts QL14). Trần tính từ riêng R0 chính thức là 95,7%; sáu vòng kia ra 94,3–95,3%. Đạt kế hoạch cả dây, web so game: R1 93,2 | 94,0; R2 93,7 | 94,3 (công thức cũ 92,0 và 90,6).',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts, src/model/calibration.ts (adherenceCap)',
    verifyWith: 'Đạt kế hoạch Round 3 theo giờ overtime thật.',
  },
  slAdherenceLog: {
    value: 0.08,
    label: 'Mỗi điểm đạt kế hoạch (phần dây chuyền) mất đi làm phần hụt dòng tăng bao nhiêu (0,08 = +8%), so với bộ Round 2',
    unit: '/ điểm',
    source: 'Hồi quy 28–36 ô mã × vòng, đã trừ tác dụng đệm, chu kỳ (mô phỏng) và phần thiếu nguyên liệu: +10% ± 2 (vòng thử), +6% ± 2 (chính thức), +7% ± 1 (mọi ô). Dạng nhân sát hơn dạng cộng (sai số log 0,24 so 0,29). Lấy 8%. Thay số 0,3 điểm / điểm trước đó: số đó không lặp lại được, cùng mô phỏng chỉ ra 0,07 (lô trễ 5 ngày) đến 0,20 (trễ 10 ngày).',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts',
    verifyWith: 'Round đổi số ca hoặc dây chuyền.',
  },
  slPerAdherence: {
    value: 0,
    label: 'Cộng thêm: mỗi điểm đạt kế hoạch (phần dây chuyền) mất đi làm mất thêm bao nhiêu điểm mức giao, không theo tỷ lệ phần hụt',
    unit: 'điểm / điểm',
    source: 'Chỉ dùng khi thử chịu đòn (scripts/cham-r3.ts). Trước 24/12 chiều là 0,3 và là số chính; đã thay bằng slAdherenceLog.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts',
    verifyWith: 'Round đổi số ca hoặc dây chuyền.',
  },
  shortagePriorityEffectR2: {
    value: 1,
    label: 'Shortage rule = Customer priority: phần tác dụng mô phỏng được tính vào mức giao (0 = như Proportional)',
    unit: 'tỷ lệ',
    source: 'Info Center: Proportional chia đều cho mọi đơn trong ngày (thiếu một ít thì cả ba khách đều hụt dòng); Customer priority giao đủ khách xếp trước. Vòng thử R1 + R2 đã bật F&G > LAND > Dominick\'s: bỏ phần trễ deadline thì hụt 2,05 < 2,3 < 2,6 điểm ở R1 (đúng thứ tự), R2 2,55 / 2,35 / 3,25. Kết luận 03/12 "ưu tiên không tác dụng" (shortagePriorityShare = 0) là do F&G chốt đơn 20.00 còn Dominick\'s 12.00 che mất. Dấu vết thứ hai (scripts/quy-luat.ts): khi bật ưu tiên, tỷ lệ hụt dòng ÷ hụt thùng của F&G giảm còn × 0,87 so với R0; hai khách lớn ưu tiên so chia đều t = −3,2 (hoán vị p = 0,004); mô phỏng đoán × 0,86–0,90 cho khách số 1.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts',
    verifyWith: 'Round 3 nếu bật: SAVE so với Super và Convi trên cùng mã.',
  },
  slSimEffect: {
    value: 1,
    label: 'Phần tác dụng mô phỏng (đệm, chu kỳ, ưu tiên, horizon, hạn dùng) được tính vào mức giao',
    unit: 'tỷ lệ',
    source: 'Mô phỏng từng ngày (scripts/mo-phong-ngay.ts), 10 bộ tham số đã so 24 điểm mã × vòng. Kiểm ngoài mẫu 24/12: đoán ngược Round 1 theo từng mã, 4 mã bị cắt đệm hụt thêm tổng 8,0 điểm (mô phỏng) so 6,2 điểm (thật); sai số nhỏ nhất ở mức 0,6–0,9, mức 0 tệ hơn hẳn. Giữ 1 (không chỉnh cho khớp), bảng thử chịu đòn của phương án chạy cả mức 0,5.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts',
    verifyWith: 'Round 3: hụt dòng từng mã trước / sau khi đổi đệm.',
  },
  shelfLifeByCustomer: {
    value: 1,
    label: 'Ba khách hứa hạn dùng khác nhau: hàng hủy và hàng thiếu tính theo mức TRUNG BÌNH theo lượng bán (1) hay theo khách đòi CAO NHẤT (0) — chỉ vòng chính thức',
    unit: 'tỷ lệ',
    source: 'Info Center, mục Requested shelf life: hàng 20 tuần mà hợp đồng đòi 70% thì "only products with at least 14 weeks of remaining shelf life will be delivered" (mỗi khách một hợp đồng); mục Calculation model: "products nearing expiry are prioritized for delivery. Stock that exceeds shelf life and cannot be sold is written off". Thư ban tổ chức "Shelf life explanation": quá tuổi thì "this customer will not accept it", "once a product can no longer be delivered it must be destroyed". Tức mỗi khách một giới hạn, hàng già hơn vẫn bán cho khách dễ hơn. Sách luật mùa trước (sơ đồ của mentor) viết thẳng: "Stock that can no longer be delivered to any of the customers will constitute a loss and will be destroyed". Hai nguồn ngoài nói cùng ý (chỉ đọc qua trích đoạn tìm kiếm): bài tình huống MITx CTL.SC4x dùng chính game này ("before they fall below the smallest shelf life agreement") và một tài liệu mẹo chơi (giữ ít nhất một khách nhận hàng ít hạn dùng). Mô phỏng từng ngày theo đúng luật đó, 1.000 ô khách × mã × mức: hủy và hụt đi theo trung bình theo lượng bán, không theo mức cao nhất; lệch dưới 0,2 điểm mỗi khách khi hứa tới 80%, ở 85% khách đó lệch 0,7. Bằng nhau thì hai cách ra cùng một số (mọi vòng tới R2). ROUND 3 CHÍNH THỨC là vòng đầu tiên hứa khác nhau (76 / 72 / 68), game xác nhận bằng hai số độc lập: (1) hủy hàng thật €2.137 mỗi tuần, luật từng khách ra €2.192, luật khách khó nhất ra €5.327; (2) độ tươi hàng PET giao cho Super so với SAVE đổi từ −1,5 / −0,3 / −1,1 điểm (R2, hứa bằng nhau) thành +0,6 / +2,4 / +2,0 (R3). ASSUMPTIONS mục 70, 78.',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (requiredShelfLife → hủy hàng), src/model/neoR2.ts (mức giao)',
    verifyWith: 'Vòng sau hứa lệch mạnh hơn: hủy từng mã và mức giao của khách đòi tươi nhất. Đặt 0 = trường hợp xấu (game lấy khách khó nhất cho mọi khách).',
  },
  shelfOwnByStock: {
    value: 1,
    label: 'Khách đòi hàng tươi hơn các khách khác: phần hụt riêng đo ở đúng độ dày đệm và chu kỳ của kịch bản (1), hay chỉ đo ở đệm Round 2 (0) — chỉ vòng chính thức',
    unit: 'tỷ lệ',
    source: 'Mô phỏng từng ngày (scripts/do-nhay-r2.ts, bảng shelfOwnBy: 4 mức đệm × 3 chu kỳ × 4 mức hứa mỗi mã, cho Super). Mã để đệm 3 tuần thì Super hứa 85% hụt gấp 1,4–2,7 lần, đệm 1,4 tuần chỉ 1,1–1,5 lần. Bảng cũ đo ở đệm Round 2 nên khen quá tay khi hứa trên 80%: so với mô phỏng thẳng cả bộ, Super 85% lệch thêm 0,7 điểm mức giao.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts',
    verifyWith: 'Vòng Super hứa từ 80% trở lên: mức giao dòng đơn của Super ở hai mã đệm dày (Mango 1 liter, C-power PET).',
  },
  shelfByStockR2: {
    value: 1,
    label: 'Hứa hạn dùng khác 72%: phần hụt đo ở đúng độ dày đệm và chu kỳ của kịch bản (1), hay chỉ đo ở đệm Round 2 (0) — chỉ vòng chính thức',
    unit: 'tỷ lệ',
    source: 'Mô phỏng từng ngày (scripts/do-nhay-r2.ts, bảng shelfBy: 4 mức đệm × 2 chu kỳ × 6 mức hạn dùng mỗi mã): đệm mỏng thì hàng quay nhanh, hứa hạn dùng cao hay thấp ít ảnh hưởng; đệm dày thì ngược lại. Kiểm ngoài mẫu ở Round 1 (hứa 68%, đệm khác Round 2): mức giao ba khách lệch trung bình 0,17 điểm thay vì 0,21; ROI 21,75% thay vì 21,65% (game 22,53%); theo từng mã thì ngang nhau (0,69 và 0,66). Hứa 72% như Round 2 thì hệ số này không đổi số nào.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts',
    verifyWith: 'Sau Round 3: mức giao và hủy của mã 1 lít khi hứa hạn dùng khác 72%.',
  },
  frozenEffectR2: {
    value: 0,
    label: 'Công tắc thử (TẮT): frozen period vào mức giao và vào nhu cầu nguyên liệu chưa biết trước (chỉ vòng chính thức)',
    unit: 'tỷ lệ',
    source: 'Info Center: lịch bị khóa thì "production cannot be adjusted quickly" khi cầu tăng; đổi lại "component requirements are precisely known". Số từng ngày của 4 vòng (24 chuỗi mã × vòng, scripts/quy-luat.ts QL12): sau một tuần đơn cao, tuần 1–3 xưởng gần như không bù, tuần 4–6 mới bù khoảng 0,6 phần, đúng với frozen 3 tuần. VÌ SAO TẮT: hộp thư game ghi frozen period cũng làm đổi đạt kế hoạch sản xuất, mà cả 6 vòng đều để 3 tuần nên chiều hại này không có số. Bật lên (= 1) chỉ thấy chiều lợi: 3 → 2 tuần được +0,2 đến +0,9 điểm ROI; đạt kế hoạch chỉ cần giảm 0,5 điểm là hết lời. Để bật mặc định là tạo lợi giả.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts, src/model/supplyChain.ts',
    verifyWith: 'Vòng nào đặt frozen khác 3 tuần: so hụt dòng từng mã, mức có hàng của nguyên liệu nhập xa, đạt kế hoạch.',
  },
  slExtraShort: {
    value: 0,
    label: 'Hụt thêm so với Round 2 vì vòng mới xui hơn (chỉ dùng khi thử chịu đòn)',
    unit: 'tỷ lệ dòng đơn',
    source: 'Không phải số đo: 0 = như Round 2. Bảng thử chịu đòn đặt 0,005.',
    status: 'chưa xác minh',
    usedIn: 'src/model/neoR2.ts',
    verifyWith: 'So hụt dòng Round 3 với Round 2 ở mã không đổi quyết định.',
  },

  mixerSurplusToStock: {
    value: 1,
    label: 'Công tắc (vòng CHÍNH THỨC, BẬT từ 24/12): lít dư do mẻ tối thiểu của máy trộn nằm lại trong tồn, không tính là tiêu thụ thêm',
    unit: '0 / 1',
    source: 'Tài liệu mentor: "interval thực tế ≥ interval chọn do mẻ tối thiểu" → làm dư thì lần sau làm ít đi. Bản cũ cộng lít dư vào lượng mua mỗi mẻ: C-power PET chu kỳ 10 ngày (12.150 L → 2 mẻ 8.000 L) bị tính oan khoảng €13.500 / round. Mô phỏng từng ngày có làm tròn mẻ: chỉ thêm khoảng 0,1 tuần tồn và 1 điểm hủy của mã đó. Chưa vòng nào rơi vào vùng này nên chưa có số game.',
    status: 'chưa xác minh',
    usedIn: 'src/model/ops.ts (kế hoạch sản xuất)',
    verifyWith: 'Round 3: số mẻ và giá trị mua nguyên liệu nếu C-power PET hoặc Mango PET đổi chu kỳ.',
  },

  rejectByQuality: {
    value: 1,
    label: 'Công tắc (vòng CHÍNH THỨC, BẬT từ 24/12): đổi quality hoặc đổi nhà cung cấp thì tỷ lệ hàng loại dời theo mức thường gặp của quality đó (6 vòng đã chơi)',
    unit: '0 / 1',
    source: 'Hàng loại vẫn phải trả tiền [game: lượng mua = nhu cầu ÷ (1 − loại), đúng 15/15 dòng chính thức R0–R2]. TB 6 vòng: Orange High 1,0% · Middle 2,6%; Mango High 1,0% · Middle 2,1% · Poor 8,9%; Vitamin C High 0,6% · Middle 6,9%; PET High 3,4% · Middle 3,9% · Poor 5,9%. Trước đó web giữ nguyên số cũ nên báo cam Poor LỢI 0,68 điểm ROI (giá rẻ hơn 4,4% mà hàng loại đứng yên).',
    status: 'chưa xác minh',
    usedIn: 'src/model/purchasing.ts (rejectionAt)',
    verifyWith: 'Round 3 chính thức: nguyên liệu nào đổi quality thì so tỷ lệ loại thật với bảng này.',
  },
  mixerLotsVary: {
    value: 0.15,
    label: 'Vòng CHÍNH THỨC: độ dao động cỡ lô sản xuất khi đếm số mẻ trộn (0 = chia đều rồi làm tròn lên, như trước 24/12)',
    unit: 'tỷ lệ cỡ lô',
    source: 'Số mẻ thật rút từ tiền máy trộn (Mixer variable costs ÷ €135/giờ, trừ 2 giờ rửa mỗi lô, chia 2 giờ mỗi mẻ) của 6 vòng: thử R0 457, R1 456, R2 447; chính thức R0 633, R1 602, R2 655. Dao động 15% lệch −0,05 đến +0,23%; chia đều lệch −0,5 đến +2,5%. 10–30% đều khớp dưới 0,35%.',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (expectedLots)',
    verifyWith: 'Round 3 chính thức: Mixer variable costs ÷ 135 so số lô (Batches) và số mẻ web đếm; đổi máy trộn thì xem Average lot size.',
  },
  orderSizeSmooth: {
    value: 1,
    label: 'Công tắc (vòng CHÍNH THỨC, BẬT từ 24/12): cỡ đơn nguyên liệu trung bình không làm tròn lên bội số xe / bồn',
    unit: '0 / 1',
    source: 'Cỡ đơn TB của game không phải bội số trade unit (Squeeze 51.164 và 56.955 L, bồn 30.000 L; Transparant 238.895 và 184.442, xe 43.200): có đơn 1 bồn, có đơn 2 bồn. Làm tròn cứng tạo bậc nhảy khoảng 0,2 điểm ROI khi lượng dùng nhích 0,1%. Không tròn: Inbound orders sát game hơn ở cả R1 (3.660 so 3.773) và R2 (4.078 so 4.388).',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (componentFlows)',
    verifyWith: 'Round 3: cỡ đơn TB từng nguyên liệu ở tab Analysis.',
  },

  dualSourcingCoverage: {
    value: 1,
    label: 'Dual sourcing: phần thiếu hàng NL mà NCC phụ bù được (× reliability NCC phụ), so với mức tính lại với lead time ngắn hơn',
    unit: 'tỷ lệ',
    source: 'Ước lượng R2 (12/12): luật game chỉ nói NCC phụ nhận đơn khi NL sắp hết, mỗi đơn 1 tuần nhu cầu kế hoạch, €40.000/năm [game R2_Pur_moi]. Chưa có round nào đội dùng dual sourcing → chưa hiệu chỉnh. 1 = bù hết phần tính được.',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (componentRisk — dual); src/model/purchasing.ts (mua ở NCC phụ)',
    verifyWith: 'Round đội chọn NCC phụ: availability NL và lượng mua ở NCC phụ (tab NCC) so với model.',
  },

  reliabilityCutFactor: {
    value: 2,
    label: 'Hạ agreed delivery reliability 1 điểm → reliability THỰC TẾ của NCC giảm bao nhiêu điểm',
    unit: 'điểm / điểm',
    source: 'Hiệu chỉnh R2 (01/12): cùng NCC, R1 → R2 hạ cam kết 5 điểm: Philyp 96,36 → 86,62 (1,95×), SYI 98,22 → 88,10 (2,02×), Mono 92,44 → 79,13 (2,66×); NCC mới so với niêm yết: Medina 1,16×, Tampa ~7× (Tampa vốn kém tin cậy theo mô tả game). Lấy trung vị ≈ 2 (trước đây giả định 1×). Nâng cam kết: giữ 1× (chưa có dữ liệu).',
    status: 'đã xác minh',
    usedIn: 'src/model/purchasing.ts (reliability NCC khi đổi cam kết)',
    verifyWith: 'Round có NCC nâng cam kết, hoặc hạ cam kết ở mức khác 5 điểm.',
  },
  reliabilityRaiseFactor: {
    value: 1,
    label: 'Nâng agreed delivery reliability 1 điểm → reliability THỰC TẾ của NCC tăng bao nhiêu điểm',
    unit: 'lần',
    source: 'Official R1 (11/12), 0 → 1: Bio Mango cùng NCC, nâng cam kết 96 → 98% → reliability thực tế 93,5 → 96,7% [game] (tăng 3,2 điểm cho 2 điểm cam kết = 1,6 lần). Lấy 1 (thấp hơn mức đo, = giá trị trước 03/12) vì mới có 1 điểm dữ liệu và thực tế vẫn dưới cam kết. Bản 03/12 đặt 0 theo Info Center ("delivery reliability is only a promise", giữ hay không tùy free capacity / certification) khi chưa có số; trial chưa lần nào nâng cam kết cùng NCC nên backtest trial không đổi. Hạ cam kết vẫn × reliabilityCutFactor (đã kiểm trial; official R1 Tight 92 → 87%: model 81,8% vs game 80,6%).',
    status: 'chưa xác minh',
    usedIn: 'src/model/purchasing.ts (reliabilityShift)',
    verifyWith: 'Official R2: NCC giữ nguyên mà đổi agreed reliability (lên hoặc xuống) — so reliability thực tế trước–sau.',
  },
  overtimeDisruptionWeight: {
    value: 1.25,
    label: 'Giờ overtime (lao động linh hoạt) và giờ thuê ngoài tính vào "gián đoạn" của plan adherence, so với giờ hỏng đột xuất',
    unit: '× giờ hỏng',
    source: 'Trước 03/12 viết cứng = 1 trong ops.ts / calibration.ts. Info Center official (Reports > Bottling "Production plan adherence"; Roles > Operations > Bottling lines "Overtime"): overtime làm rối kế hoạch → adherence giảm. Hiệu chỉnh official R1 (10/12), 1 → 1,25: plan adherence (model / game) theo trọng số 1 / 1,25 / 2: official R1 90,6 / 91,3 / 92,7 vs 94,0; trial R1 90,2 / 90,4 / 90,8 vs 89,6; trial R2 89,8 / 90,1 / 91,0 vs 91,1. Official + trial R2 muốn ≥ 2, nhưng trial R1 (adherence model đã cao hơn game) → tồn kho trial R1 lệch > 2% khi trọng số > ~1,3 → chọn 1,25 (ngưỡng test giữ nguyên). Trial R0, R1, R2: k ổn định nhất khi trọng số ≥ 1 (notes/kiem_dinh_doc_lap.md).',
    status: 'chưa xác minh',
    usedIn: 'src/model/ops.ts (plan adherence), src/model/calibration.ts (k plan adherence)',
    verifyWith: 'Đã thử 18/12/2026 (official R2): trọng số 2 riêng official → adherence R1 91,2 → 92,6% (game 94,0), R2 89,7 → 91,7% (game 94,3) nhưng SL khách (vốn đã cao) tăng thêm, ROI R1 / R2 lệch thêm 0,33 / 0,52 điểm → KHÔNG giữ (ASSUMPTIONS 60). Adherence model thấp hơn game 3–5 điểm ở cả 2 round official — chưa rõ cơ chế.',
  },
  fgDailyAmplitudeWeight: {
    value: 1,
    label: 'Dao động giờ công kho TP theo ngày co lại theo cỡ mẻ / overflow (1 = co theo tỷ lệ giờ TB từng phần; 0 = giữ dao động R0)',
    unit: 'trọng số',
    source: 'Trước 07/12 viết cứng (= 1) trong ops.ts hoursDaily; đưa ra COEFFS để thử phản biện Antigravity B2, giá trị KHÔNG đổi. Trial R1 (FTE kho TP 4 → 3): thời vụ kho TP model €14.953 vs game €14.836 (w = 1) — w = 0 ra €14.375; trial R2: model €10.188 vs game €14.369 (w = 1), w = 0 ra €12.954 (R2 có đổi order deadline 20.00, chưa mô hình). Official phương án R1: w = 0 làm ROI −0,7 điểm; số FTE kho TP tốt nhất vẫn là 3.',
    status: 'chưa xác minh',
    usedIn: 'src/model/ops.ts (hoursDaily kho TP)',
    verifyWith: 'Round chính thức R1: Outbound flexible manpower game so với model (FTE kho TP 3, mẻ nhỏ hơn R0 nhiều).',
  },
  changeoverDisruptionWeight: {
    value: 0.75,
    label: 'Giờ changeover tính vào "gián đoạn" của plan adherence, so với giờ hỏng đột xuất',
    unit: '× giờ hỏng',
    source: 'Hiệu chỉnh official R1 + R2 (22/12), thay giá trị 1 (viết cứng). Changeover là giờ dừng CÓ KẾ HOẠCH: official R1 → R2 changeover 9,5 → 14,9 giờ mà adherence game đứng ở 94,0 → 94,3%. Với giờ dây chuyền của game, RMSE adherence 4 round theo trọng số 1 / 0,75 / 0,5: 2,15 / 1,36 / 0,79 điểm. Chọn 0,75 (không phải 0,5): 0,5 làm SL khách trial R2 và official R2 vượt game, tổng lệch các dòng P&L tăng lại. ASSUMPTIONS mục 63.',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (plan adherence), src/model/calibration.ts (k plan adherence)',
    verifyWith: 'Plan adherence round 3 khi giờ changeover đổi nhiều.',
  },
  maintenanceDisruptionWeight: {
    value: 1,
    label: 'Giờ bảo trì có kế hoạch (PM) tính vào "gián đoạn" của plan adherence, so với giờ hỏng đột xuất',
    unit: '× giờ hỏng',
    source: 'Hiệu chỉnh R1 (27/11), thay giá trị 0 chốt ngày 25/11: game không có ô "bảo trì" riêng trên biểu đồ dây chuyền (R1: run 62,2 + changeover 9,4 + hỏng 4,7 + unused 7,7 = 84 = 80 + overtime 4) và changeover R1 9,4 ≈ 12,1 × 0,7 (SMED) + 1 giờ PM → giờ PM nằm trong "changeover", tức là giờ mất như changeover. Plan adherence = 1 − k × (hỏng + changeover + PM × hệ số + overtime + thuê ngoài) ÷ (giờ ca + overtime); k hiệu chỉnh R0. Với hệ số 1: R1 model 90,7% vs game 89,6%; với 0: 91,3%.',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (plan adherence)',
    verifyWith: 'Plan adherence vòng trial có bật PM Minimal hoặc Extensive (so với R0 None).',
  },
  salesCiPerStepTradeUnit: {
    value: 0,
    label: 'Sales — contract index khách đổi theo mỗi bậc trade unit nhỏ hơn (Pallet → Pallet layer → Box)',
    unit: '× CI R0 mỗi bậc',
    source: 'Info Center (tab 6 F61): trade unit nhỏ → contract index cao — chỉ cho HƯỚNG, không cho độ lớn; game không công bố công thức (tab 6 B70). R0 chỉ có 1 tổ hợp mỗi khách, CI 3 khách khác nhau còn do value for money, thị phần, SKU → không tách được phần do trade unit. Đặt 0 = KHÔNG tự cộng CI khi đổi trade unit (chỉ có chi phí soạn hàng); doanh thu chỉ đổi khi đội nhập "CI game hiển thị".',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (CHỈ khi mức đổi nằm NGOÀI bảng CI game R2 — trong bảng thì CI lấy từ src/model/ciLookup.ts, đã kiểm chứng cộng dồn ≤ 0,0002)',
    verifyWith: 'CI game hiển thị sau đàm phán khi chỉ đổi trade unit của 1 khách (vòng trial): hệ số = CI mới ÷ CI R0 − 1 trên mỗi bậc.',
  },
  salesCiPerStepOrderDeadline: {
    value: 0,
    label: 'Sales — contract index khách đổi theo mỗi bậc order deadline muộn hơn (12.00 → 14.00 → 17.00 → 20.00)',
    unit: '× CI R0 mỗi bậc',
    source: 'Info Center (tab 6 F60): deadline muộn → contract index cao — chỉ cho HƯỚNG, không cho độ lớn; game không công bố công thức (tab 6 B70). Đặt 0 = KHÔNG tự cộng CI khi đổi deadline; doanh thu chỉ đổi khi đội nhập "CI game hiển thị".',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (CHỈ khi mức đổi nằm NGOÀI bảng CI game R2 — trong bảng thì CI lấy từ src/model/ciLookup.ts, đã kiểm chứng cộng dồn ≤ 0,0002)',
    verifyWith: 'CI game hiển thị sau đàm phán khi chỉ đổi order deadline của 1 khách (vòng trial).',
  },
  salesCiPerPointServiceLevel: {
    value: 0,
    label: 'Sales — contract index khách đổi theo mỗi điểm % service level hứa cao hơn',
    unit: '× CI R0 mỗi điểm %',
    source: 'Info Center (tab 6 F58): hứa cao → contract index cao — chỉ cho HƯỚNG; game không công bố công thức (tab 6 B70). Người dùng chốt (25/11): hệ số CI của các ô hợp đồng Sales = 0, web ghi "chưa tính phần giá", đội nhập "CI game hiển thị".',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (CHỈ khi mức đổi nằm NGOÀI bảng CI game R2 — trong bảng thì CI lấy từ src/model/ciLookup.ts, đã kiểm chứng cộng dồn ≤ 0,0002)',
    verifyWith: 'CI game hiển thị khi chỉ đổi SL hứa của 1 khách (vòng trial).',
  },
  salesCiPerStepSlType: {
    value: 0,
    label: 'Sales — contract index khách theo mỗi bậc SL type khó đo hơn (Units → Order lines → Orders)',
    unit: '× CI R0 mỗi bậc',
    source: 'Info Center (tab 6 F57) chỉ nói Units dễ đạt nhất, Orders khó nhất — KHÔNG nói CI đổi thế nào; hướng "khó hơn → CI cao hơn" là giả định. Người dùng chốt hệ số CI Sales = 0.',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (contract index ước lượng khi chưa nhập CI game)',
    verifyWith: 'Ô này BỊ KHÓA trong màn Negotiate R2 (không đo được CI). Chờ round mở khóa ô, hoặc CI game sau khi đổi',
  },
  salesCiPerPointShelfLife: {
    value: 0,
    label: 'Sales — contract index khách theo mỗi điểm % shelf life yêu cầu cao hơn',
    unit: '× CI R0 mỗi điểm %',
    source: 'Info Center (tab 6 F59): shelf life cao → contract index cao — chỉ cho HƯỚNG. Người dùng chốt hệ số CI Sales = 0.',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (CHỈ khi mức đổi nằm NGOÀI bảng CI game R2 — trong bảng thì CI lấy từ src/model/ciLookup.ts, đã kiểm chứng cộng dồn ≤ 0,0002)',
    verifyWith: 'CI game hiển thị khi chỉ đổi shelf life của 1 khách.',
  },
  salesCiPerWeekPaymentTerm: {
    value: 0,
    label: 'Sales — contract index khách theo mỗi tuần payment term dài hơn',
    unit: '× CI R0 mỗi tuần',
    source: 'Info Center (tab 6 F62): payment term dài → contract index cao — chỉ cho HƯỚNG. Người dùng chốt hệ số CI Sales = 0.',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (CHỈ khi mức đổi nằm NGOÀI bảng CI game R2 — trong bảng thì CI lấy từ src/model/ciLookup.ts, đã kiểm chứng cộng dồn ≤ 0,0002)',
    verifyWith: 'CI game hiển thị khi chỉ đổi payment term của 1 khách.',
  },
  salesCiPerStepPromotion: {
    value: 0,
    label: 'Sales — contract index khách theo mỗi bậc promotional pressure THẤP hơn (Heavy → Middle → Light → None)',
    unit: '× CI R0 mỗi bậc',
    source: 'Info Center (tab 6 F63): promotion tăng → contract index giảm (TFC gánh một phần giảm giá) — chỉ cho HƯỚNG. Người dùng chốt hệ số CI Sales = 0.',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (contract index ước lượng khi chưa nhập CI game)',
    verifyWith: 'Ô này BỊ KHÓA trong màn Negotiate R2 (không đo được CI). Chờ round mở khóa ô, hoặc CI game sau khi đổi',
  },
  salesCiPerStepPromotionHorizon: {
    value: 0,
    label: 'Sales — contract index khách theo mỗi bậc promotion horizon ngắn hơn (Long → Middle → Short)',
    unit: '× CI R0 mỗi bậc',
    source: 'Info Center (tab 6 F64): "khách thích Short" — hướng "ngắn hơn → CI cao hơn" là suy diễn từ câu này, không có độ lớn. Người dùng chốt hệ số CI Sales = 0.',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (contract index ước lượng khi chưa nhập CI game)',
    verifyWith: 'Ô này BỊ KHÓA trong màn Negotiate R2 (không đo được CI). Chờ round mở khóa ô, hoặc CI game sau khi đổi',
  },
  // ======================= Hiệu chỉnh theo kết quả thật Round 3 (26/12/2026, ASSUMPTIONS 71–77) — chỉ vòng chính thức =======================
  prodByObsolete: {
    value: 1,
    label: 'Sản lượng từng mã = nhu cầu × (1 + hủy của chính mã đó + phần dùng thêm) + hao khởi động của số mẻ thật; 0 = một hệ số chung cho mọi mã',
    unit: 'công tắc',
    source: 'R0, R1, R2, R3 chính thức + 3 vòng thử, 2 loại bao bì: lượng Pack / PET dùng trừ hủy hàng, trừ hao khởi động, trừ hàng lỗi còn dư −0,15% đến +0,32% nhu cầu. Hao khởi động mỗi mẻ = start-up loss × tốc độ × 1 giờ, đúng ±3% ở 17 / 18 ô mã × vòng chính thức. Cách cũ nhân một hệ số 1,116 cho mọi mã → Round 3 thiếu 1,5–3,8% nguyên liệu, tức €31.000 tiền mua.',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts, src/model/calibration.ts (extraUse)',
    verifyWith: 'Lượng 5 nguyên liệu dùng mỗi tuần ở Round 4.',
  },
  batchMadeRate: {
    value: 2.8,
    label: 'Số mẻ làm thật ÷ số mẻ theo lịch = 1 − e^(−a × (chu kỳ tuần)^b): a (0 = đủ mẻ theo lịch)',
    unit: 'a',
    source: '42 ô mã × vòng (vòng thử + R0–R3 chính thức, tức cả R1, R2): chu kỳ 3 ngày làm 86–87% số mẻ, 4 ngày 94%, 6 ngày 92–97%, từ 7 ngày gần đủ. Game bỏ mẻ khi tồn còn trên mức cần. Sai số 0,6 mẻ. Ba mã 10 ngày của Round 3 chỉ làm 80–86% (thấp hơn luật, có thể do nhu cầu thật vòng đó).',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (batchMadeShare)',
    verifyWith: 'Cột số mẻ từng mã ở Round 4.',
  },
  batchMadeExp: {
    value: 0.6,
    label: 'Số mẻ làm thật ÷ số mẻ theo lịch: mũ b của chu kỳ',
    unit: 'b',
    source: 'Khớp cùng lúc với batchMadeRate trên 42 ô mã × vòng (có R1, R2, R3 chính thức).',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (batchMadeShare)',
    verifyWith: 'Như batchMadeRate.',
  },
  changeoverSumRule: {
    value: 1,
    label: 'Giờ đổi mã mỗi mẻ = hệ số × (formula changeover + size changeover) của dây chuyền; 0 = luôn tính như size changeover, neo R0',
    unit: 'công tắc',
    source: 'Bốn vòng chính thức R0, R1, R2, R3, hai loại dây chuyền: giờ đổi mã ÷ số mẻ thật ÷ (formula + size), bỏ phần SMED = 0,730 / 0,721 / 0,729 / 0,722. Tính như size changeover thì 1,217 / 1,201 / 1,275 / 1,264.',
    status: 'đã xác minh',
    usedIn: 'src/model/calibration.ts (changeoverShare), src/model/ops.ts',
    verifyWith: 'Giờ đổi mã Round 4.',
  },
  toleranceQualityOnly: {
    value: 1,
    label: 'Tolerance của dây chuyền chỉ làm hỏng máy nhiều hơn khi bao bì KÉM; bao bì High thì không; 0 = luôn nhân (Narrow × 1,25)',
    unit: 'công tắc',
    source: 'R1, R2, R3: TopSpeed 1 (Narrow) với Pack và PET chất lượng High hỏng 0,051 giờ mỗi giờ chạy, thấp hơn Swiss Fill 1 (Middle) ở Round 1 là 0,057. Info Center: dây chuyền Narrow kén bao bì kém.',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (breakdown)',
    verifyWith: 'Giờ hỏng máy khi chạy TopSpeed 1 với bao bì Middle hoặc Poor.',
  },
  fgOverflowReturnMove: {
    value: 1,
    label: 'Pallet thành phẩm tràn tốn 6 phút lúc chuyển đi VÀ 6 phút lúc chuyển về; 0 = chỉ tính lượt đi',
    unit: 'công tắc',
    source: 'R1, R2: đếm lượt tràn trên đường tồn thật từng ngày thì giờ kho thành phẩm ra 113,5 (Round 1) và 124,7 (Round 2) so với game 115 và 124; chỉ tính lượt đi thì 107 và 116.',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (giờ công kho thành phẩm)',
    verifyWith: 'Hours per week của kho thành phẩm Round 4 nếu tự làm kho.',
  },
  pickLayersFirst: {
    value: 1,
    label: 'Đơn đóng theo Box: phần lẻ soạn theo lớp trước, chỉ phần dưới một lớp mới soạn từng thùng; 0 = cả nửa pallet lẻ soạn từng thùng',
    unit: 'công tắc',
    source: 'Info Center: 6 phút mỗi pallet hoặc lớp, 3 phút mỗi thùng. Kiểm bằng R1, R2: Round 1 (Super Box, Convi Layer) game 115 giờ/tuần, thấp hơn Round 2 (cả ba khách Pallet) 124 giờ; soạn cả nửa pallet từng thùng thì Round 1 lại cao hơn Round 2.',
    status: 'đã xác minh',
    usedIn: 'src/model/ops.ts (giờ soạn hàng)',
    verifyWith: 'Giờ kho thành phẩm ở vòng có khách đặt Box.',
  },
  scrapPerPallet: {
    value: 48.7,
    label: 'Costs of scrap đổi theo số pallet hủy; 0 = cách cũ (mũ co giãn theo giá trị hủy)',
    unit: '€ / pallet hủy',
    source: 'Hồi quy 7 vòng (thử R0–R2, chính thức R0, R1, R2, R3): scrap = €5.404 + €48,7 × pallet hủy, sai số €1.100. Cách cũ theo giá trị hủy, với giá trị hủy THẬT, vẫn cao hơn game €3.341 (Round 1) và €4.356 (Round 3).',
    status: 'đã xác minh',
    usedIn: 'src/model/finance.ts (Costs of scrap)',
    verifyWith: 'Costs of scrap và % hủy từng mã Round 4.',
  },
  outsourceFgPrepMinutes: {
    value: 6,
    label: 'Thuê ngoài kho thành phẩm: phút công chuẩn bị mỗi pallet từ xưởng, trả giá thời vụ',
    unit: 'phút / pallet',
    source: 'Round 3 thật: Outsourcing handling €61.356. Pallet sản xuất 10.877 × (€1,25 + 6 phút × €42/giờ) + 517 dòng đơn × €3 + 231 pallet hủy × €2,50 = €61.409 (lệch 0,1%); suy ngược ra 5,99 phút. R1, R2 tự làm kho nên không có số để kiểm. 6 phút là định mức cất pallet từ xưởng của Info Center, €42 là giá thời vụ của Info Center; biểu phí Conventional không hề nhắc khoản này. Một điểm đo.',
    status: 'đã xác minh',
    usedIn: 'src/model/round3.ts (outsourceFgCost)',
    verifyWith: 'Một vòng khác có thuê kho (Conventional, Automated hoặc MCC).',
  },
  promoActualRule: {
    value: 1,
    label: 'Nhu cầu theo mức khuyến mãi: mức đã chơi ở Round 1–3 lấy đúng số game từng khách × mã; mức chưa chơi dùng điểm giữa khoảng của Info Center',
    unit: 'công tắc',
    source: 'R1, R2, R3. Super None, Convi Heavy, SAVE Heavy: nhu cầu 15 ô khách × mã của Round 2 và Round 3 bằng nhau (lệch ≤ 0,3%). Điểm giữa khoảng cho SAVE thấp hơn game 0,2–1,4%, tức hụt €10.000–13.000 doanh thu hợp đồng mỗi vòng.',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (promoFactor)',
    verifyWith: 'Nhu cầu Round 4 nếu đổi mức khuyến mãi.',
  },
  neoVong: {
    value: 1,
    label: 'Neo phần lệch còn lại theo số thật Round 1–3 (tồn, hỏng máy, tràn và thời vụ kho nguyên liệu, bồn, phân phối, hủy hàng); 0 = chỉ neo Round 0',
    unit: 'công tắc',
    source: 'Các dòng này web lệch CÙNG DẤU ở cả ba vòng chính thức R1, R2, R3 (thời vụ kho nguyên liệu thấp 38–46%, bồn thấp 7–13%, hỏng máy cao 11–54%), tức sai có hệ thống chứ không phải may rủi. Hệ số = Σ game ÷ Σ web của ba vòng, tính lúc chạy từ dữ liệu, không gõ tay. Kiểm giấu một vòng: ASSUMPTIONS 75.',
    status: 'đã xác minh',
    usedIn: 'src/model/neoVong.ts',
    verifyWith: 'Từng dòng P&L Round 4.',
  },
} satisfies Record<string, Coeff>;

/**
 * Chữ ký giá trị COEFFS hiện tại — khóa phụ cho cache trong simulate.ts (hiệu chỉnh, baseline). COEFFS là hằng trong app, nhưng
 * script biến thể (robustness, kiểm định) đổi tạm .value trên cùng bộ dữ liệu: thiếu khóa này thì cache trả số của hệ số cũ
 * (phản biện Antigravity B1: overtimeDisruptionWeight 0 trên cùng data ra 18,47% thay vì 17,56%).
 */
export function coeffsSignature(skip?: readonly string[]): string {
  return JSON.stringify(skip ? Object.entries(COEFFS).filter(([k]) => !skip.includes(k)).map(([, c]) => (c as { value: unknown }).value) : Object.values(COEFFS).map((c) => (c as { value: unknown }).value));
}

export type CoeffId = keyof typeof COEFFS;

/**
 * 19/12/2026: CEO giao Claude chọn → BẬT Other, Energy lít, RM inspection, promotion theo sheet; deadline official TẮT (phần bù, ASSUMPTIONS 61–62).
 * 18/12/2026 — 5 sửa theo kết quả official R2, đã có bằng chứng số; lúc đó TẮT (value 0) chờ CEO duyệt, vì mỗi cái làm một dòng / ngưỡng của
 * round cũ lệch hơn hoặc chạm test khóa quyết định cũ (luật người dùng: "đổi nào làm round cũ lệch hơn → không giữ, báo mình"; không sửa test cho xanh).
 * Bật thử: BACKTEST_ON=all npx tsx scripts/backtest-all.ts. Số bật / tắt: OFFICIAL_R2_ANALYSIS.md mục 10, ASSUMPTIONS 56–59.
 */
export const CALIBRATION_SWITCHES_1812 = ['energyLitersRule', 'otherContractedRule', 'rmInspectionCostLine', 'deadlineOfficialRule', 'promoMidpointRuleOfficial'] as const satisfies readonly CoeffId[];
/**
 * 19/12/2026 — gộp SL khách theo dòng đơn (ChatGPT nêu, Claude kiểm 6 round). BẬT từ 19/12 (ASSUMPTIONS 61–62).
 * Bật thử: BACKTEST_ON=customerSlLineWeights npx tsx scripts/backtest-all.ts (all19 = 5 công tắc 18/12 + công tắc này).
 */
/** Hiệu chỉnh 22/12/2026 (ASSUMPTIONS 63): giá trị TRƯỚC khi sửa của 4 hệ số — test cũ chạy lại bản cũ, script so trước / sau. */
export const BEFORE_2212 = { fgBatchDispersionExp: 1, obsoleteSpreadIntervalExp: 0.35, rmStockLateShortfall: 0, changeoverDisruptionWeight: 1 } as const satisfies Partial<Record<CoeffId, number>>;
/** 24/12/2026: neo mức giao vào Round 2, lít dư của máy trộn vào tồn (ASSUMPTIONS 68). Đặt 0 = chạy lại model trước 24/12. */
export const BEFORE_2412 = { slAnchorR2: 0, mixerSurplusToStock: 0, orderSizeSmooth: 0, mixerLotsVary: 0, rejectByQuality: 0, adherenceOvertimeLaw: 0, shelfLifeByCustomer: 0, shelfByStockR2: 0 } as const satisfies Partial<Record<CoeffId, number>>;
/** 26/12/2026: hiệu chỉnh theo kết quả thật Round 3 (ASSUMPTIONS 71–77). Đặt về các số này = chạy lại đúng model lúc nộp Round 3. */
export const BEFORE_R3KQ = { prodByObsolete: 0, batchMadeRate: 0, changeoverSumRule: 0, toleranceQualityOnly: 0, fgOverflowReturnMove: 0, pickLayersFirst: 0, scrapPerPallet: 0, outsourceFgPrepMinutes: 0, promoActualRule: 0, neoVong: 0, shelfOwnByStock: 0 } as const satisfies Partial<Record<CoeffId, number>>;
export const CALIBRATION_SWITCHES_1912 = ['customerSlLineWeights'] as const satisfies readonly CoeffId[];


export interface Assumption {
  id: string;
  label: string;
  value: string;
  why: string;
}

export interface Est {
  /** Hệ số hỏng máy theo chất lượng bao bì (High = 1). */
  qualityBreakdownMult: Record<string, number>;
  /** RM inspection trên NCC bao bì giảm phần hỏng máy do chất lượng kém đi tỷ lệ này. */
  inspectionQualityRelief: number;
  /** Hệ số hỏng máy theo tolerance của dây chuyền (Middle = 1). */
  toleranceMult: Record<string, number>;
  drumsPerPallet: number;
  ibcPerPallet: number;
  /** Một pallet đi qua overflow tính bao nhiêu lần di chuyển (6 phút/lần). */
  overflowMovesPerPallet: number;
  /** Soạn hàng: phần lẻ TB mỗi dòng đơn (tính bằng pallet), soạn theo layer/thùng. */
  pickRemainderPallet: number;
  /** Độ dàn đỉnh giờ nhận hàng theo intake time: dao động × (intake R0 / intake)^mũ. */
  intakeSmoothingExp: number;
  /** Cảnh báo khi giờ thời vụ vượt tỷ lệ này của tổng giờ công kho. */
  flexWarnShare: number;
  /** Biên an toàn khi gợi ý giảm pallet location (trên đỉnh pallet mô hình). */
  capacityMargin: number;
}

/** Drum mỗi chỗ pallet. Official: "Each IBC or drum requires one pallet location" (R0_Inbox) = 1 [game]. Trial: không có luật
 *  trong file, giữ EST.drumsPerPallet (4, hiệu chỉnh backtest trial R1). Phát hiện Codex 12/12 (ASSUMPTIONS 39, 51). */
export function drumsPerPalletOf(data: { meta?: { dataset?: string } }, est: Est): number {
  return data.meta?.dataset === 'official' ? 1 : est.drumsPerPallet;
}

export const EST: Est = {
  qualityBreakdownMult: { High: 1, Middle: 1.25, Poor: 1.6 },
  inspectionQualityRelief: 0.5,
  toleranceMult: { Narrow: 1.25, Middle: 1, Wide: 0.8 },
  drumsPerPallet: 4,
  ibcPerPallet: 1,
  overflowMovesPerPallet: 1,
  pickRemainderPallet: 0.5,
  intakeSmoothingExp: 0.5,
  flexWarnShare: 0.5,
  capacityMargin: 0.1,
};

/** Các giả định cho phép chỉnh trên giao diện (tab Giả định), lưu trên máy từng người. */
export const EDITABLE_EST: { path: string; label: string; min: number; max: number; step: number }[] = [
  { path: 'qualityBreakdownMult.Poor', label: 'Hỏng máy khi bao bì Poor (× so với High)', min: 1, max: 3, step: 0.05 },
  { path: 'qualityBreakdownMult.Middle', label: 'Hỏng máy khi bao bì Middle (× so với High)', min: 1, max: 3, step: 0.05 },
  { path: 'inspectionQualityRelief', label: 'RM inspection giảm phần hỏng do bao bì kém (0–1)', min: 0, max: 1, step: 0.05 },
  { path: 'toleranceMult.Narrow', label: 'Hỏng máy dây chuyền tolerance Narrow (× so với Middle)', min: 0.5, max: 2, step: 0.05 },
  { path: 'toleranceMult.Wide', label: 'Hỏng máy dây chuyền tolerance Wide (× so với Middle)', min: 0.5, max: 2, step: 0.05 },
  { path: 'intakeSmoothingExp', label: 'Mũ dàn đỉnh theo intake time', min: 0, max: 1, step: 0.1 },
  { path: 'capacityMargin', label: 'Biên an toàn khi gợi ý giảm pallet location (0–1)', min: 0, max: 0.5, step: 0.05 },
];

export function withEst(over: Record<string, number> | undefined): Est {
  const e: Est = structuredClone(EST);
  for (const [path, v] of Object.entries(over ?? {})) {
    if (!EDITABLE_EST.some((x) => x.path === path) || !Number.isFinite(v)) continue;
    const [a, b] = path.split('.');
    if (b) (e as unknown as Record<string, Record<string, number>>)[a][b] = v;
    else (e as unknown as Record<string, number>)[a] = v;
  }
  return e;
}

export const ASSUMPTIONS: Assumption[] = [
  { id: 'qualityBreakdown', label: 'Hỏng máy theo chất lượng bao bì', value: 'High ×1 · Middle ×1,25 · Poor ×1,6', why: 'Luật chỉ nói "Quality Poor gây hỏng dây chuyền", không cho độ lớn.' },
  { id: 'inspectionRelief', label: 'Hiệu quả RM inspection lên hỏng máy', value: 'Giảm 50% phần hỏng máy do bao bì kém (chỉ áp cho Pack/PET)', why: 'Luật chỉ nói "giảm hỏng dây chuyền và hàng lỗi", không cho độ lớn.' },
  { id: 'tolerance', label: 'Hỏng máy theo tolerance dây chuyền', value: 'Narrow ×1,25 · Middle ×1 · Wide ×0,8', why: 'Luật chỉ gợi ý "tolerance rộng" chịu bao bì kém tốt hơn.' },
  { id: 'drums', label: 'Quy đổi drum/IBC ra pallet location', value: '4 drum = 1 pallet · 1 IBC = 1 pallet · tank → tank yard', why: 'Không có quy đổi trong Info Center.' },
  { id: 'overflowMoves', label: 'Giờ chuyển overflow', value: '6 phút cho mỗi pallet đi vào overflow (không tính lần ra)', why: 'Định mức ghi "chuyển ra/vào overflow 6 phút/pallet", chưa rõ tính 1 hay 2 lần.' },
  { id: 'picking', label: 'Cách tính soạn hàng', value: 'Phần chẵn soạn theo pallet; mỗi dòng đơn lẻ trung bình nửa pallet, soạn theo layer/thùng', why: 'Nếu tính mọi layer là 1 lần soạn thì giờ kho TP ≈ 200 giờ/tuần, gấp đôi R0 (100). Tài liệu mentor VSCC (năm trước) mô tả đúng cách này: 12 layer = 2 pallet + 2 layer (24 phút, không phải 72). Official R0: giờ kho TP thô 143 vs game 144.' },
  { id: 'outsourcing', label: 'Chi phí thuê ngoài > 168 giờ', value: '2 × (công nhân/ca × €42) mỗi giờ', why: 'Luật ghi "chi phí gấp 2" nhưng không nói gấp 2 của gì. ĐÃ KIỂM bằng official R0 (03/12): thuê ngoài 66.950 ÷ (4,7 giờ × 26) = €548/giờ = 2,0 × giờ thời vụ dây chuyền 137.000 ÷ (19,3 × 26) = €273/giờ → "gấp 2" là gấp 2 giá giờ thời vụ (khớp tài liệu mentor VSCC). Số hiển thị neo R0 nên đúng tỷ lệ.' },
  { id: 'training', label: 'Số người được training', value: 'Công nhân/ca × số ca, trả 1 lần/round', why: 'Luật ghi €400/người, không rõ bao nhiêu người.' },
  { id: 'mixerHours', label: 'Giờ máy trộn sẵn có', value: 'Bằng giờ dây chuyền (giờ ca + overtime)', why: 'Không có số ca riêng cho máy trộn trong dữ liệu.' },
  { id: 'lineChange', label: 'Chi phí đổi máy trộn/dây chuyền', value: '0 € (luật); chỉ đổi phí năm, đầu tư, số người/ca, thông số. Model (12/12): tối đa 3 dây chuyền + 3 máy trộn, gán từng SKU; mỗi dây chuyền tính giờ, ca, plan adherence riêng; máy để không vẫn trả phí năm + lương ca', why: 'Official Round 2 (11/12): Info Center "There are no additional costs for switching bottling lines"; thư Mixers and bottling lines: không phí mua / bán, investment cộng / trừ ngay. Kiểm tool game chia 1L / PET: run 0,98–1,08 (ASSUMPTIONS 49). Breakdown theo tolerances của dây chuyền mới vẫn là ước lượng; nhân sự / kho khi chạy song song chưa mô hình.' },
  { id: 'catMgmt', label: 'Category management (bỏ SKU với 1 khách)', value: 'Nhu cầu cặp khách × SKU = 0 → sản lượng, giờ dây chuyền, NL, tồn, doanh thu; số dòng đơn khách × phần SKU còn bán (ước lượng); CI khách khi bỏ SKU CHƯA mô hình', why: 'Luật game R2 (R2_Sales_catmgmt): khách không được giao SKU đó, forecast không tự giảm. Bỏ hẳn SKU: Δ giờ run khớp tool game (ASSUMPTIONS 49).' },
  { id: 'dualSourcing', label: 'Dual sourcing (NCC phụ)', value: 'Phí €/năm [game] × ½ = dòng Indirect mới; availability NL, số đơn và phần lượng mua ở NCC phụ = ước lượng (COEFFS.dualSourcingCoverage = 1); NCC phụ dùng điều kiện niêm yết', why: 'Luật game R2 (R2_Pur_moi): NCC phụ chỉ nhận đơn khi NL sắp hết, đơn = 1 tuần nhu cầu kế hoạch. Chưa round nào đội dùng → chưa hiệu chỉnh (ASSUMPTIONS 49).' },
  { id: 'availability', label: 'Availability nguyên liệu (cho plan adherence)', value: 'R0 (Vitamin C 84,3%…) theo safety stock/lot size (M2) và NCC: lead time, reliability (M3 Purchasing)', why: 'Neo lai (26/11): thiếu giảm → tỷ lệ trên phần thiếu R0 (không có trần); thiếu tăng → cộng Δ mô hình. Baseline = đúng số game; độ lớn là ước lượng (ASSUMPTIONS.md mục 11, 15, 22).' },
  { id: 'demand', label: 'Nhu cầu, order lines', value: 'Nhu cầu: R0 × promotion (điểm giữa khoảng % tab 6, neo % bán thêm R0 từng cặp khách × SKU); σ co giãn cùng nhu cầu (CV giữ R0); order lines giữ R0. Sản lượng theo nhu cầu thật (kế hoạch tự bù tồn), không theo forecast', why: 'Luật cho khoảng %, không cho cách game chọn trong khoảng; biến động thêm do khuyến mãi chưa có độ lớn. Trial, official R0–R1: game tự forecast theo nhu cầu. Official R2: forecast là ô của Sales (xem mục Forecast).' },
  { id: 'forecast', label: 'Forecast (Sales > forecasting, Round 2)', value: 'r = forecast ÷ nhu cầu model; SS TP hiệu dụng = SS × r − (1 − r) × (interval + frozen R0) × COEFFS.forecastBiasWindow; SS và lot size NL × r_NL (forecast NL = Σ BOM × forecast SKU). 0% = nhu cầu baseline model (Weekly demand game lệch ≤ 0,25% do làm tròn)', why: 'Luật game: Forecast = Weekly demand × (1 + %), SS / lot size tính theo tuần forecast, game không tự chỉnh khi promotion đổi; bias dương → tồn, hủy; âm → thiếu hàng (R2_SC_moi, R2_Sales_ket_luan_thu). Cách game lập kế hoạch và độ lớn: ƯỚC LƯỢNG, chưa có round thật có bias (ASSUMPTIONS.md mục 47).' },
  { id: 'salesShelf', label: 'Shelf life khách → tuổi tồn cho phép', value: 'Bộ trial: hạn dùng × (1 − shelf life CAO NHẤT của các khách mua SKU) → obsolete (C2). Vòng chính thức (từ 25/12): shelf life TRUNG BÌNH theo lượng bán của các khách mua SKU; khách đòi cao hơn trung bình chịu thêm phần hụt riêng (COEFFS.shelfLifeByCustomer)', why: 'Luật game: mỗi khách một giới hạn, hàng gần hết hạn đi trước, chỉ hủy khi không giao được cho ai. Ba khách luôn hứa bằng nhau nên chưa có số game khi hứa khác nhau (ASSUMPTIONS mục 70).' },
  { id: 'salesSl', label: 'SL hứa / SL type → penalty', value: 'Mức thiếu theo loại đo đang hứa (Units = SL pieces). Thiếu SL → luật bảng CI: attained CI = CI − 2 × (CI − CI bảng tại SL đạt), neo R0 từng khách. Vượt SL → thưởng ½ độ tăng CI trên bảng (trial R1 khớp 3/3 khách; official chưa kiểm). SL ngoài bảng / đổi loại đo → cách cũ (phạt R0 × tỷ lệ thiếu^mũ)', why: 'Luật ×2 từ tài liệu mentor VSCC, kiểm bằng số của đội: trial R2 ±0,002 CI, official R0 Super / Convi ±0,006 (SAVE lệch → neo R0). R0 chỉ có penalty cho Order lines. Chi tiết notes/mentor_sharing_phan_tich.md, tests/sales-table-rule.test.ts.' },
  { id: 'salesAr', label: 'Payment term khách → phải thu', value: 'AR = revenue khách ÷ 26 × payment term; Payment terms = R0 + Δ AR − Δ AP', why: 'Tab 2 chỉ có số ròng Payment terms (không tách AR / AP); cách game tính chưa công bố.' },
  { id: 'salesTradeUnit', label: 'Trade unit khách → giờ soạn hàng kho TP', value: 'Định mức luật (10 phút/dòng + 6 phút/pallet hoặc layer + 3 phút/thùng); phần lẻ mỗi dòng soạn theo đơn vị mới; neo R0 qua replay tab 11', why: 'Luật cho định mức; cách game chia phần lẻ chưa rõ (giả định "soạn hàng" ở trên). Trade unit là "mức đặt tối thiểu và bội số" — ảnh hưởng cỡ đơn/phí phân phối CHƯA mô hình.' },
  { id: 'salesDeadline', label: 'Order deadline khách', value: 'SL khách: mỗi giờ sau 12.00 trừ COEFFS.deadlineShortagePerHour điểm SL (trial; cộng thẳng, hiệu chỉnh 11/12 trên 3 round) — vòng chính thức dùng COEFFS.deadlineShortagePerHourOfficial (hiệu chỉnh 18/12: fit official R1, kiểm R2). Gần Round 2 (từ 24/12): dòng trễ theo giờ chốt = COEFFS.lateLines14 / 17 / 20, xem "Mức giao neo Round 2". Giờ công kho TP: CHƯA mô hình. CI theo COEFFS (= 0) hoặc bảng CI game', why: 'Info Center: "quá muộn → kho TP không kịp xử lý dòng đơn, ảnh hưởng giao hàng" — không có độ lớn; độ lớn SL suy từ chênh SL giữa khách deadline 12.00 / 17.00 / 20.00 (ASSUMPTIONS mục 45).' },
  { id: 'salesCi', label: 'Contract index khách khi đổi điều khoản', value: 'Nhập "CI game hiển thị" > bảng CI Negotiate của game (official: R1 + promotion / shelf life thấp R2, cộng dồn, nội suy, không ngoại suy) > CI R0 × (1 + Σ hệ số × bậc), 8 hệ số COEFFS (đều = 0, người dùng chốt). Contracted sales = R0 × (lượng × giá promotion) × CI ÷ CI R0', why: 'Game không công bố công thức CI (tab 6 B70). Official R2: bảng R2 trùng bảng R1 (≥ 90 điểm, lệch ≤ 0,0003, tests/official-r2-data.test.ts).' },
  { id: 'shortageRule', label: 'Shortage rule + thứ tự ưu tiên khách (ord.mgmt)', value: 'Đã mô hình (Customer priority dồn phần thiếu sang khách xếp sau theo COEFFS.shortagePriorityShare) nhưng hệ số hiệu chỉnh trial = 0 → đổi rule KHÔNG đổi số; cảnh báo hiện trường hợp xấu nhất (dồn hết). Vòng chính thức gần Round 2 (từ 24/12): theo mô phỏng × COEFFS.shortagePriorityEffectR2', why: 'Trial R1 + R2: hệ số 0% khớp nhất, nhưng khách ưu tiên 1 lại chốt đơn muộn nhất nên phần trễ che mất tác dụng (ASSUMPTIONS mục 32, 68). Kiểm lại khi round chính thức đổi rule.' },
  { id: 'neoR2', label: 'Mức giao neo Round 2 (từ 24/12, chỉ vòng chính thức)', value: 'Hụt dòng thật Round 2 từng khách × mã × tỷ lệ mô phỏng từng ngày (đệm, chu kỳ, thứ tự ưu tiên, horizon, hạn dùng) + phần nguyên liệu và năng lực đổi so với Round 2 + dòng trễ theo order deadline. Đạt kế hoạch dưới 80% → chuỗi cũ neo R0', why: 'Đúng bộ Round 2 thì ra đúng số game; đoán ngược Round 1 lệch dưới 0,4 điểm mỗi khách. Độ mạnh của đệm và luật ưu tiên là mô phỏng, chưa có vòng nào xác nhận (ASSUMPTIONS.md mục 68).' },
  { id: 'salesHorizon', label: 'Promotion horizon', value: 'Bộ trial: CHƯA MÔ HÌNH vào số, chỉ cảnh báo. Bộ chính thức: CI theo số đo Round 3 (chỉ khi mức khuyến mãi đúng lúc đo); gần Round 2 thì mức giao đổi theo mô phỏng (Short 1, Middle 4, Long 7 tuần báo trước)', why: 'Info Center chỉ nói "khách thích Short", dài hơn dễ lên kế hoạch — không có độ lớn.' },
  { id: 'round3', label: 'Lựa chọn mới Round 3', value: 'Tự thổi chai PET, thuê ngoài kho TP, VMI khách / NCC, supplier development: phí và hệ số [game]; mọi ô mặc định tắt. Thuê kho: phí lưu theo 130 ngày làm việc và pallet trung bình, cộng 6 phút công thời vụ (€4,20) mỗi pallet từ xưởng, đúng hóa đơn thật Round 3; MCC chưa tính lợi ích; VMI khách chưa tính phần dự báo tốt lên; supplier development chỉ trừ phí', why: 'Game không ghi rõ mức lợi của từng đối tác MCC, người / điện của module thổi chai. Khoản €4,20 mỗi pallet không có trong biểu phí; Round 3 đã nộp mà chưa tính nó nên lỗ thêm €46.000 so với dự tính (ASSUMPTIONS.md mục 74).' },
  { id: 'obsolete', label: 'Obsolete & Costs of scrap (C2)', value: 'Theo tuổi tồn: tuổi lúc xuất ≈ Đều[SS, SS + chu kỳ] + phân tán σ (hiệu chỉnh R0 × 2); vượt hạn dùng × (1 − shelf life khách đòi) thì hủy; scrap = €40.203 × tỷ lệ giá trị obsolete', why: 'Game không công bố công thức (ASSUMPTIONS.md mục 18).' },
  { id: 'obsoleteRework', label: 'Sản xuất bù hàng hủy', value: 'ĐÃ MÔ HÌNH: obsolete tăng so với R0 → sản xuất thêm đúng phần đó (thêm giờ dây chuyền, máy trộn, nguyên liệu; simulate.ts). CHƯA MÔ HÌNH: hàng hủy làm giảm hàng bán / service level; giờ hủy hàng kho TP vẫn theo obsolete R0', why: 'Luật: "hàng hết hạn → hủy + sản xuất lại". Tài liệu mentor VSCC: obsolete không nằm trong Costs of scrap mà là chi phí ẩn (sản xuất lại, chiếm slot dây chuyền) — đúng cách model đang làm. Hệ quả còn lại: khi obsolete tăng, SL có thể còn lạc quan.' },
  { id: 'daily', label: 'Dao động theo ngày', value: 'Replay 130 ngày tab 11 (tồn tuần × nhu cầu dự báo ≈ TB tuần này + tuần sau), co giãn biên độ theo cỡ lô mới', why: 'Nhịp dao động giữ theo lịch R0 khi đổi interval/lot size; proxy dự báo là ước lượng.' },
  { id: 'intake', label: 'Intake time', value: 'Cộng vào lead time NL (intake ÷ 5 tuần) → component availability; dàn đỉnh giờ nhận hàng (dao động × (intake R0/intake)^0,5)', why: 'Độ lớn tác động lên availability theo công thức safety stock chuẩn (mục 11) — ước lượng; mũ dàn đỉnh là giả định.' },
  { id: 'flexLimit', label: 'Giới hạn thời vụ', value: 'Không giới hạn; cảnh báo khi giờ vượt > 50% tổng giờ công kho', why: 'Info Center không nêu giới hạn — 0 FTE có thể trông rẻ một cách không thực tế.' },
  { id: 'utilization', label: 'Utilization', value: 'Pallet TB theo ngày ÷ pallet location; overflow tính theo từng ngày', why: '"Cube utilization" không được định nghĩa; usage game in ra cao hơn TB dựng từ tab 11 ~5% (chưa rõ vì sao, không hiệu chỉnh).' },
  { id: 'capacity', label: 'Gợi ý số pallet location', value: 'Đỉnh + 10% biên; và số chỗ tối ưu chi phí (chỗ vs overflow)', why: 'Đỉnh thật phụ thuộc nhu cầu ngẫu nhiên — có thể quá lạc quan.' },
];
