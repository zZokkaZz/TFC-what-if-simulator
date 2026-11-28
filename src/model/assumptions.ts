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
    value: 1,
    label: 'Số mũ penalty theo mức thiếu SL (1 = tuyến tính)',
    source: 'Giả định khi làm M3 Sales: penalty = penalty R0 × (mức thiếu mới ÷ mức thiếu R0)^mũ. R0 3 khách cho tỷ lệ penalty/điểm thiếu khác nhau (5,12% / 2,53% / 1,88%) nên không ước lượng được mũ chung.',
    status: 'chưa xác minh',
    usedIn: 'src/model/sales.ts (penalty)',
    verifyWith: 'Ít nhất 2 điểm (SL, penalty) cho cùng một khách từ các vòng trial → ước lượng mũ.',
  },
  capacitySlopeB: {
    value: 0.5,
    label: 'V1 phương án B — độ dốc SL theo plan adherence phần capacity, tại R0',
    unit: 'điểm SL / điểm adherence',
    source: 'Đề xuất (rà soát 25/11): R0 KHÔNG có điểm dữ liệu cho phần capacity (mọi SKU cùng capacity); chọn ≈ ½ độ dốc phần thiếu NL (0,974, hồi quy 6 SKU R0). Dạng bão hòa mũ: tỷ lệ thiếu × e^(−dốc/thiếu TB R0 × Δadherence).',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (SL dự kiến — SỐ CHÍNH, người dùng chọn 25/11)',
    verifyWith: 'Vòng trial có đổi số ca / SMED / PM: so plan adherence và SL pieces trước–sau.',
  },
  capacitySlopeC: {
    value: 0.25,
    label: 'V1 phương án C — độ dốc SL theo plan adherence phần capacity, tại R0 (thận trọng)',
    unit: 'điểm SL / điểm adherence',
    source: 'Như phương án B nhưng giảm một nửa (≈ ¼ độ dốc phần thiếu NL), cùng dạng bão hòa mũ.',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (SL thận trọng = min(B, C) — hiện kèm "thận trọng")',
    verifyWith: 'Như phương án B.',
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
  salesBonusRate: {
    value: 0.00675,
    label: 'Sales — thưởng khi service level đạt/vượt mức hứa (tỷ lệ trên contracted sales)',
    unit: '× contracted',
    source: 'Hiệu chỉnh R1 (27/11): Info Center Sales "if service levels exceed expectations, the customer may offer a small bonus". Finance R1: F&G +9.200 / 1.297.902 = 0,709%; LAND +4.075 / 632.821 = 0,644%; Dominick\'s +4.702 / 698.240 = 0,673% khi SL order lines vượt 0,9 / 1,7 / 2,4 điểm → gần như phẳng, lấy trung bình 0,675%. Chưa có dữ liệu khi vượt < 0,9 điểm hay > 2,4 điểm (có thể có trần). tests/backtest-r1.test.ts kiểm số này = TB 3 khách từ file R1.',
    status: 'đã xác minh',
    usedIn: 'src/model/sales.ts (thưởng SL)',
    verifyWith: 'Thưởng ở round sau với mức vượt SL khác (vd vượt < 0,5 điểm hoặc > 3 điểm).',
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
  deliveryWindowSpread: {
    value: 1,
    label: 'Delivery window → độ lệch ngày giao (× σ của phân phối đều ±window)',
    unit: 'lần',
    source: 'Ước lượng (28/11): thư game "Delivery window": window 1 tuần thì NCC được giao sớm hoặc trễ tới 1 tuần → lệch ngày ~ Đều[−W, W], σ = W/√3, cộng (bình phương) vào độ lệch lead time do reliability → cần safety stock NL nhiều hơn. Game KHÔNG cho độ lớn; CI theo window lấy từ bảng Negotiate R2. R0/R1 dùng window 4 hours / 1 day (σ nhỏ) và nằm trong baseline nên R0 vẫn đúng từng ô.',
    status: 'chưa xác minh',
    usedIn: 'src/model/supplyChain.ts (componentRisk — availability NL)',
    verifyWith: 'Availability / hết hàng NL ở round có NCC dùng window 2 days hoặc 1 week.',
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
} satisfies Record<string, Coeff>;

export type CoeffId = keyof typeof COEFFS;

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
  { id: 'picking', label: 'Cách tính soạn hàng', value: 'Phần chẵn soạn theo pallet; mỗi dòng đơn lẻ trung bình nửa pallet, soạn theo layer/thùng', why: 'Nếu tính mọi layer là 1 lần soạn thì giờ kho TP ≈ 200 giờ/tuần, gấp đôi R0 (100).' },
  { id: 'outsourcing', label: 'Chi phí thuê ngoài > 168 giờ', value: '2 × (công nhân/ca × €42) mỗi giờ', why: 'Luật ghi "chi phí gấp 2" nhưng không nói gấp 2 của gì.' },
  { id: 'training', label: 'Số người được training', value: 'Công nhân/ca × số ca, trả 1 lần/round', why: 'Luật ghi €400/người, không rõ bao nhiêu người.' },
  { id: 'mixerHours', label: 'Giờ máy trộn sẵn có', value: 'Bằng giờ dây chuyền (giờ ca + overtime)', why: 'Không có số ca riêng cho máy trộn trong dữ liệu.' },
  { id: 'lineChange', label: 'Chi phí đổi máy trộn/dây chuyền', value: 'Chưa tính (0 €); chỉ đổi phí năm, đầu tư, thông số', why: 'Dữ liệu không có chi phí chuyển đổi.' },
  { id: 'availability', label: 'Availability nguyên liệu (cho plan adherence)', value: 'R0 (Vitamin C 84,3%…) theo safety stock/lot size (M2) và NCC: lead time, reliability (M3 Purchasing)', why: 'Neo lai (26/11): thiếu giảm → tỷ lệ trên phần thiếu R0 (không có trần); thiếu tăng → cộng Δ mô hình. Baseline = đúng số game; độ lớn là ước lượng (ASSUMPTIONS.md mục 11, 15, 22).' },
  { id: 'demand', label: 'Nhu cầu, order lines', value: 'Nhu cầu: R0 × promotion (điểm giữa khoảng % tab 6, neo % bán thêm R0 từng cặp khách × SKU); σ co giãn cùng nhu cầu (CV giữ R0); order lines giữ R0', why: 'Luật cho khoảng %, không cho cách game chọn trong khoảng; biến động thêm do khuyến mãi chưa có độ lớn. Chưa có ô SKU khách.' },
  { id: 'salesShelf', label: 'Shelf life khách → tuổi tồn cho phép', value: 'Hạn dùng × (1 − shelf life CAO NHẤT của các khách mua SKU) → obsolete (C2)', why: 'Game có thể phân hàng già cho khách đòi thấp hơn — chưa rõ.' },
  { id: 'salesSl', label: 'SL hứa / SL type → penalty', value: 'Mức thiếu theo loại đo đang hứa (Units = SL pieces); penalty neo từng khách như cũ; đổi loại đo → "ngoài vùng dữ liệu R0"', why: 'R0 chỉ có penalty cho Order lines.' },
  { id: 'salesAr', label: 'Payment term khách → phải thu', value: 'AR = revenue khách ÷ 26 × payment term; Payment terms = R0 + Δ AR − Δ AP', why: 'Tab 2 chỉ có số ròng 365.589; cách game tính chưa công bố.' },
  { id: 'salesTradeUnit', label: 'Trade unit khách → giờ soạn hàng kho TP', value: 'Định mức luật (10 phút/dòng + 6 phút/pallet hoặc layer + 3 phút/thùng); phần lẻ mỗi dòng soạn theo đơn vị mới; neo R0 qua replay tab 11', why: 'Luật cho định mức; cách game chia phần lẻ chưa rõ (giả định "soạn hàng" ở trên). Trade unit là "mức đặt tối thiểu và bội số" — ảnh hưởng cỡ đơn/phí phân phối CHƯA mô hình.' },
  { id: 'salesDeadline', label: 'Order deadline khách', value: 'CHƯA MÔ HÌNH vào số: chỉ cảnh báo (và CI theo COEFFS, đang = 0)', why: 'Info Center: "quá muộn → kho TP không kịp xử lý dòng đơn, ảnh hưởng giao hàng" — không có độ lớn, không có mốc giờ.' },
  { id: 'salesCi', label: 'Contract index khách khi đổi điều khoản', value: 'Nhập "CI game hiển thị"; bỏ trống → CI R0 × (1 + Σ hệ số × bậc), 8 hệ số trong COEFFS (đều = 0, người dùng chốt). Contracted sales = R0 × (lượng × giá promotion) × CI ÷ CI R0; penalty co giãn cùng tỷ lệ', why: 'Game không công bố công thức CI (tab 6 B70).' },
  { id: 'shortageRule', label: 'Shortage rule + thứ tự ưu tiên khách (ord.mgmt)', value: 'CHƯA MÔ HÌNH: có ô để ghi nhận & đồng bộ, đổi KHÔNG đổi số nào; cảnh báo hiện SL và penalty €/điểm thiếu từng khách để cân nhắc', why: 'Sheet không có dữ liệu game chia phần thiếu thế nào theo từng rule.' },
  { id: 'salesHorizon', label: 'Promotion horizon', value: 'CHƯA MÔ HÌNH vào số: chỉ cảnh báo', why: 'Info Center chỉ nói "khách thích Short", dài hơn dễ lên kế hoạch — không có độ lớn.' },
  { id: 'obsolete', label: 'Obsolete & Costs of scrap (C2)', value: 'Theo tuổi tồn: tuổi lúc xuất ≈ Đều[SS, SS + chu kỳ] + phân tán σ (hiệu chỉnh R0 × 2); vượt hạn dùng × (1 − shelf life khách đòi) thì hủy; scrap = €40.203 × tỷ lệ giá trị obsolete', why: 'Game không công bố công thức (ASSUMPTIONS.md mục 18).' },
  { id: 'obsoleteRework', label: 'CHƯA MÔ HÌNH: sản xuất bù hàng hủy', value: 'Hàng obsolete bị hủy KHÔNG kéo theo sản xuất bù (không thêm giờ dây chuyền, máy trộn, nguyên liệu) và KHÔNG làm giảm hàng bán / service level; giờ hủy hàng kho TP vẫn theo obsolete R0', why: 'Luật: "hàng hết hạn → hủy + sản xuất lại" nhưng không có độ lớn. Hệ quả: khi obsolete tăng (interval dài, safety stock TP cao) ROI vẫn còn lạc quan hơn thực tế.' },
  { id: 'daily', label: 'Dao động theo ngày', value: 'Replay 130 ngày tab 11 (tồn tuần × nhu cầu dự báo ≈ TB tuần này + tuần sau), co giãn biên độ theo cỡ lô mới', why: 'Nhịp dao động giữ theo lịch R0 khi đổi interval/lot size; proxy dự báo là ước lượng.' },
  { id: 'intake', label: 'Intake time', value: 'Cộng vào lead time NL (intake ÷ 5 tuần) → component availability; dàn đỉnh giờ nhận hàng (dao động × (intake R0/intake)^0,5)', why: 'Độ lớn tác động lên availability theo công thức safety stock chuẩn (mục 11) — ước lượng; mũ dàn đỉnh là giả định.' },
  { id: 'flexLimit', label: 'Giới hạn thời vụ', value: 'Không giới hạn; cảnh báo khi giờ vượt > 50% tổng giờ công kho', why: 'Info Center không nêu giới hạn — 0 FTE có thể trông rẻ một cách không thực tế.' },
  { id: 'utilization', label: 'Utilization', value: 'Pallet TB theo ngày ÷ pallet location; overflow tính theo từng ngày', why: '"Cube utilization" không được định nghĩa; usage game in ra cao hơn TB dựng từ tab 11 ~5% (chưa rõ vì sao, không hiệu chỉnh).' },
  { id: 'capacity', label: 'Gợi ý số pallet location', value: 'Đỉnh + 10% biên; và số chỗ tối ưu chi phí (chỗ vs overflow)', why: 'Đỉnh thật phụ thuộc nhu cầu ngẫu nhiên — có thể quá lạc quan.' },
];
