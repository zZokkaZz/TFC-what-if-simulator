/**
 * Tối ưu ROI ROUND 2 CHÍNH THỨC (12/12/2026) — leo đồi + xáo trộn ngẫu nhiên (iterated local search), nhiều seed, trên MỌI ô game
 * của 4 phòng kể cả ô mới R2 (nhiều dây chuyền / máy trộn + gán SKU, cat. mgmt, promotion, forecast, dual sourcing, NCC niêm yết R2).
 * KHÔNG đổi model: trọng tài chung = scripts/eval.ts (OFFICIAL_R2=1, gốc = bộ R2 đang nhập, ROI 22,39% [model]).
 *
 * Mục tiêu (obj=): robust (mặc định) = TB(ROI thận trọng, ROI SL trượt 1 điểm, ROI SL trượt 2 điểm) | main = ROI chính |
 *   hedge = khi có khách TĂNG promotion: TB ROBUST của 3 tình huống (bình thường; σ nhu cầu ×1,25 vì promotion làm nhu cầu biến động
 *   hơn — model giữ CV R0; promotion biên thấp của khoảng luật game), SL hứa chọn chung cho cả 3; không tăng promotion → = robust.
 *   hedgeAll = như hedge nhưng LUÔN tính 3 tình huống cho MỌI phương án (MỤC TIÊU CUỐI của 3 phương án, 13/12): bộ không tăng promotion
 *   tối ưu theo hedge / robust có SS mỏng, SL hứa sát → σ ×1,25 rơi 7 điểm (29,27 → 22,17), còn bộ có promotion đã chống σ chỉ rơi 4 điểm;
 *   nhu cầu R2 có thể biến động hơn vì lý do khác promotion → chấm công bằng: mọi bộ cùng 3 tình huống.
 *   hedge4 = như hedge nhưng thêm σ ×1,5 (TB ROBUST 4 tình huống khi có khách TĂNG promotion; không tăng → = robust)
 *   (luật game: promotion ↑ → nhu cầu biến động ↑; model chưa tính) để kết quả thật ít rơi khi σ tăng mạnh.
 *   σ × k: CHỈ thiếu hàng TP của phương án tăng, mốc R0 của model giữ nguyên (sigmaSc) — nhân σ trong dữ liệu làm tăng cả thiếu hàng
 *   của bộ R0 làm mốc → SS dày "được" SL cao hơn khi σ tăng (sai chiều, bản đầu 12/12 dính).
 * SL hứa từng khách được TỐI ƯU TRONG (không phải nước đi): SL hứa không đổi vận hành trong model (chỉ đổi CI + phạt/thưởng), nên với
 * mỗi bộ vận hành, chọn SL hứa nguyên % (85–100, đều có trong bảng CI game) cho mục tiêu cao nhất — tính lại doanh thu bằng simulateSales
 * (giữ Investment, như slipRoi của trọng tài). Số cuối cùng chấm lại bằng simulate đầy đủ.
 *
 * LUẬT CHỐNG LỢI ẢO (notes/prompts_toi_uu_R2.md "PHẦN CHUNG" + ASSUMPTIONS 51) — loại kịch bản:
 *  - CI 'estimate' / ciStale (khách còn bán, NCC chính): ô ngoài bảng Negotiate → "phải đo trước", không xếp hạng.
 *  - Cảnh báo đỏ: tuổi tồn > tuổi cho phép (sc-age), máy trộn quá tải (mixer-over), availability NL < 95% (avail),
 *    mẻ trộn dưới tối thiểu (lít dư > 1 L/tuần), dây chuyền cần > 168 giờ hoặc thuê ngoài > 1 giờ/tuần.
 *  - Giữ nguyên (chưa mô hình): frozen period, shortage rule, SL type, promotion horizon; forecast = % gợi ý (≈ nhu cầu, bước 5%):
 *    forecast lệch nhu cầu chỉ là SS hiệu dụng ước lượng (ASSUMPTIONS 47) — muốn bớt tồn thì giảm SS ở SC.
 *  - Production interval ≥ 2 ngày (interval 1 ngày: giờ chạy model khác tool). SL hứa ≥ 85% (< 80% cấm; 80–84% ngoài đường thưởng/phạt).
 *  - Quality NL không thấp hơn gốc (kể cả khi đổi NCC: nước ép Orange / Mango chưa nối với CI khách; bao bì → hỏng máy ước lượng).
 *  - Intake không GIẢM dưới gốc khi còn NL giao bằng Tank (game không áp intake cho Tank, model có áp → giảm intake = lợi ảo cho Tank).
 *  - Hạ agreed reliability ≤ 5 điểm so với gốc / niêm yết (hệ số ×2 mới kiểm ở mức ~5 điểm).
 *  - NCC đang dùng phải giữ reliability / rejection thực tế R1 (đổi NCC rồi quay lại không được xóa số thực tế → model dùng số cam kết).
 *  - Water: model giữ Water R0; game R1 Water ∝ giờ rửa máy trộn (×1,86 khi giờ rửa ×1,84) → TRỪ thêm Water ước lượng
 *    = Water R0 × (giờ rửa − giờ rửa gốc) ÷ giờ rửa R0 khi giờ rửa TĂNG (một phía, thận trọng; giảm thì không cộng lời).
 * Cờ (được phép hay không theo hồ sơ allow=): TopSpeed (tolerance × rejection chưa mô hình), catmgmt (CI khi bỏ SKU chưa đo),
 *  dual (độ phủ ước lượng), promo (nhu cầu = điểm giữa khoảng), deadline (SL theo deadline ước lượng), tuKhach (trade unit khách),
 *  nccMoi (reliability thực tế NCC mới chưa biết → model dùng cam kết, lạc quan), relUp (nâng cam kết dựa trên 1 điểm Bio Mango),
 *  relDown (hạ thêm agreed reliability dưới hợp đồng R1 — R1 đã hạ 5 điểm so với niêm yết; thực tế R1 tụt 2,8–10 điểm),
 *  multiLine / multiMixer (kho / nhân sự song song chưa mô hình), lineSwap / mixerSwap, slDrop (SL SKU giảm > 0,5 điểm = cảnh báo đỏ
 *  sc-sl của web; đã tính vào phạt, ROBUST có trượt), water (giờ rửa tăng → đã trừ Water ước lượng).
 * Hồ sơ allow=: safe | bal | all | danh sách cờ cách nhau bởi dấu phẩy.
 *
 * Chạy: OFFICIAL_R2=1 npx tsx scripts/optimize-r2.ts obj=robust allow=all seed=1 minutes=9 out=/tmp/x.json [start=file.json] [nobase=1] [tag=...] [needPromoUp=1]
 * needPromoUp=1: chỉ nhận kịch bản TĂNG promotion ≥ 1 khách (dựng TẤN CÔNG có promotion, tối ưu theo obj=hedge).
 * Vòng chốt (13/12, sau phản biện chéo Antigravity / Codex): lockInspect=1 (giữ kiểm NL lỏng như gốc), maxP=15 (interval ≤ frozen period),
 * maxOut=0.05 (thuê ngoài ≤ ngưỡng đỏ bảng vấn đề web), adjR1=1 (mục tiêu = ROI hiệu chỉnh R1: tràn kho TP, Water, Energy, scrap — r1Adj).
 * Kết quả ghi thêm robustPure / mainPure (số thuần của trọng tài, không trừ Water / hiệu chỉnh).
 * In tiến độ mỗi 30 giây. Ghi file: top phương án (patch so với gốc R2) + thống kê số kịch bản đã chấm / bị loại theo lý do.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import officialData from '../src/data/official/round0.json';
import type { ComponentKey, Round0Data, SkuKey } from '../src/data/types';
import type { Inputs, LineSetting, Results, ScResults } from '../src/model/types';
import { simulate, baselineInputs } from '../src/model/simulate';
import { simulateSales, activeShare, catMgmtCells, catKey } from '../src/model/sales';
import { forecastEffect } from '../src/model/forecast';
import { productRisk, adherenceSlSlope } from '../src/model/supplyChain';
import { COEFFS } from '../src/model/assumptions';
import { lineSettings, mixerNames, cleanSkuMap } from '../src/model/machines';
import { BASE, OFFICIAL_R2, apply, retune, termsFor } from './eval';
import gR1 from '../src/data/official/round1_results.json';

if (!OFFICIAL_R2) throw new Error('Chạy với OFFICIAL_R2=1');
export const d = officialData as unknown as Round0Data;
export const SKUS = Object.keys(BASE.sc.products) as SkuKey[];
export const COMPS = Object.keys(BASE.sc.components) as ComponentKey[];
export const CUSTS = Object.keys(BASE.sales.customers);
const QRANK: Record<string, number> = { Poor: 0, Middle: 1, High: 2 };
const r2 = (x: number) => Math.round(x * 100) / 100;
const clip01 = (x: number) => Math.max(0, Math.min(1, x));

export const baseRes = simulate(BASE, d);
const r0Res = simulate(baselineInputs(d), d);
const cleanOf = (r: Results) => r.ops.mixers.reduce((s, m) => s + m.cleanHours, 0);
export const CLEAN_R0 = cleanOf(r0Res);
export const CLEAN_BASE = cleanOf(baseRes);
export const WATER_R0 = d.finance.lines.find((l) => /^Water$/i.test(l.label))!.value;
// ---------- Hiệu chỉnh R1 (vòng chốt 13/12, adjR1=1): 4 dòng chi phí model lệch game R1 với CÙNG quyết định (bộ gốc R2 = quyết định R1) ----------
// Overflow kho TP (game 13.871 vs model 2.456): giãn dao động pallet/ngày ×f để bộ gốc khớp game, áp cùng f; Water (33.689 vs 18.147):
// Water game R1 × giờ rửa máy trộn ÷ giờ rửa bộ gốc; Energy (199.884 vs 218.537): Energy game R1 + (R0 − R1) ÷ (giờ chạy R0 − R1) × Δ giờ chạy;
// Costs of scrap (12.619 vs 29.153): scrap game R1 × scrap model ÷ scrap model bộ gốc. Mỗi dòng 1 điểm dữ liệu → ước lượng, không phải luật game.
// Bộ gốc sau hiệu chỉnh: 22,62% (game R1 22,53%). 13/12 (tối): Water, Energy chuyển vào model → r1Adj chỉ còn tràn kho TP + scrap.
const gFin = (label: string) => (gR1 as any).finance.find((x: any) => x.label === label) as { r1: number; r0: number };
const finRow = (r: Results, re: RegExp) => r.finance.rows.filter((x) => !x.isTotal && re.test(x.label)).reduce((a, x) => a + x.value, 0);
const runHours = (r: Results) => r.ops.lines.reduce((s, l) => s + l.run, 0);
const ADJ = (() => {
  const fgGame = gFin('Overflow finished goods warehouse').r1, water = gFin('Water'), energy = gFin('Energy'), scrapGame = gFin('Costs of scrap').r1;
  const ppd = baseRes.ops.fg.overflowCost / Math.max(1e-9, baseRes.ops.fg.daily.overflow.reduce((a, x) => a + x, 0));
  const spread = (r: Results, f: number) => { const p = r.ops.fg.daily.pallets, m = p.reduce((a, x) => a + x, 0) / p.length, cap = r.ops.fg.capacity; return p.reduce((a, x) => a + Math.max(0, m + f * (x - m) - cap), 0) * ppd; };
  let lo = 1, hi = 20; for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (spread(baseRes, mid) < fgGame) lo = mid; else hi = mid; }
  const runB = runHours(baseRes);
  return { f: (lo + hi) / 2, spread, water, energy, scrapGame, cleanB: cleanOf(baseRes), runB, slope: (energy.r0 - energy.r1) / (runHours(r0Res) - runB), scrapB: finRow(baseRes, /^Costs of scrap$/) };
})();
/** Hiệu chỉnh R1 (€, cộng vào Operating profit model): tràn kho TP, Water, Energy, scrap — xem trên. */
export function r1Adj(r: Results) {
  const fg = -(ADJ.spread(r, ADJ.f) - r.ops.fg.overflowCost);
  // 13/12 (tối): Water (theo số lô) và Energy (theo giờ run) đã vào MODEL (src/model/finance.ts, ASSUMPTIONS 54) → không cộng lần nữa ở đây
  const water = 0, energy = 0;
  const sm = finRow(r, /^Costs of scrap$/), scrap = -(ADJ.scrapGame * sm / ADJ.scrapB - sm);
  return { fg, water, energy, scrap, total: fg + water + energy + scrap, fgF: ADJ.f, energySlope: ADJ.slope };
}
const baseSl = Object.fromEntries(baseRes.sc.products.map((p) => [p.sku, p.slPiecesEst])) as Record<SkuKey, number>;

// ---------- Cờ + hồ sơ cho phép ----------
export const ALL_FLAGS = ['TopSpeed', 'catmgmt', 'dual', 'promo', 'deadline', 'tuKhach', 'nccMoi', 'relUp', 'relDown', 'multiLine', 'multiMixer', 'lineSwap', 'mixerSwap', 'slDrop', 'water', 'payKhach'] as const;
export type Flag = typeof ALL_FLAGS[number];
export const PROFILES: Record<string, Flag[]> = {
  // AN TOÀN: chỉ đòn bẩy model nắm chắc, KHÔNG cảnh báo đỏ nào (kể cả sc-sl: SL SKU không giảm > 0,5 điểm), không đổi agreed reliability
  // (hạ: R1 thực tế tụt 2,8–10 điểm; nâng: chỉ 1 điểm dữ liệu Bio Mango)
  safe: ['lineSwap', 'mixerSwap', 'water', 'payKhach'],
  // CÂN BẰNG: + promotion, nhiều dây chuyền / máy trộn, trade unit khách, deadline (ước lượng có số R1), SL SKU giảm (đã tính phạt), hạ reliability ≤ 5 điểm
  bal: ['lineSwap', 'mixerSwap', 'slDrop', 'water', 'relUp', 'relDown', 'payKhach', 'promo', 'multiLine', 'multiMixer', 'tuKhach', 'deadline'],
  all: [...ALL_FLAGS],
};
export function parseAllow(s: string): Set<Flag> { return new Set((PROFILES[s] ?? s.split(',').filter(Boolean)) as Flag[]); }

export interface Opts { obj: 'robust' | 'main' | 'hedge' | 'hedgeAll' | 'hedge4'; allow: Set<Flag>; optPromise: boolean; /** chỉ để KIỂM tương tác forecast × SS (bước 3): giữ forecast của kịch bản, không chuẩn hóa về % gợi ý */ keepForecast?: boolean; /** bắt buộc TĂNG promotion ≥ 1 khách (dựng phương án TẤN CÔNG có promotion chịu được phép thử σ) */ needPromoUp?: boolean;
  /** vòng chốt 13/12: khóa kiểm NL lỏng (Orange / Mango / Vitamin C) như gốc — tắt chỉ bớt giờ kho trong model, rủi ro hàng lỗi chưa mô hình */ lockInspect?: boolean;
  /** interval tối đa (ngày): 15 = frozen period 3 tuần (mentor: frozen ≥ interval; frozen chưa mô hình) */ maxP?: number;
  /** thuê ngoài kỳ vọng tối đa (giờ/tuần): 0,05 = ngưỡng đỏ bảng vấn đề của web (issues.ts) */ maxOut?: number;
  /** mục tiêu dùng ROI hiệu chỉnh R1 (r1Adj) thay cho Water một phía */ adjR1?: boolean }
export interface Scored {
  ok: boolean; why?: string; obj: number; robust: number; main: number; cons: number; slip1: number; slip2: number;
  water: number; flags: Flag[]; promises?: Record<string, number>;
  /** obj=hedge: TB ROBUST của (bình thường, σ nhu cầu ×1,25, promotion biên thấp) khi có khách TĂNG promotion; không thì = robust */
  hedge?: number;
}
const BAD = (why: string): Scored => ({ ok: false, why, obj: -9, robust: -9, main: -9, cons: -9, slip1: -9, slip2: -9, water: 0, flags: [] });

// ---------- Chuẩn hóa: ô khóa / chưa mô hình giữ gốc; forecast = % gợi ý; máy gọn ----------
export function normalize(i: Inputs, keepForecast = false) {
  i.sc.frozenPeriodWeeks = BASE.sc.frozenPeriodWeeks;
  i.sales.shortageRule = BASE.sales.shortageRule;
  i.sales.customerPriority = [...BASE.sales.customerPriority];
  for (const c of CUSTS) {
    i.sales.customers[c].serviceLevelType = BASE.sales.customers[c].serviceLevelType;
    i.sales.customers[c].promotionHorizon = BASE.sales.customers[c].promotionHorizon;
    i.sales.customers[c].ciGame = null;
  }
  canonOps(i);
  if (keepForecast) return;
  const fe = forecastEffect({ ...i, sales: { ...i.sales, forecastPct: { ...BASE.sales.forecastPct } } }, d);
  for (const p of fe.products) i.sales.forecastPct[p.sku] = p.suggestPct;
}
/** Bỏ máy thêm trùng / không có SKU (máy để không chỉ tốn phí), ô gán trỏ tới máy không còn, ô gán = máy chính. */
export function canonOps(i: Inputs) {
  const o = i.ops;
  const ls = lineSettings({ ...o, extraLines: (o.extraLines ?? []).filter((l) => l.name !== o.bottlingLine) }, d);
  let extra = ls.slice(1);
  let map = cleanSkuMap(o.skuLine, ls.map((l) => l.name));
  for (const s of Object.keys(map) as SkuKey[]) if (map[s] === o.bottlingLine) delete map[s];
  extra = extra.filter((l) => Object.values(map).includes(l.name));
  map = cleanSkuMap(map, [o.bottlingLine, ...extra.map((l) => l.name)]);
  o.extraLines = extra.map((l) => ({ name: l.name, shifts: l.shifts, smed: l.smed, increaseSpeed: l.increaseSpeed }));
  o.skuLine = map;
  const ms = mixerNames({ ...o, extraMixers: (o.extraMixers ?? []).filter((m) => m !== o.mixer) }, d);
  let mm = cleanSkuMap(o.skuMixer, ms);
  for (const s of Object.keys(mm) as SkuKey[]) if (mm[s] === o.mixer) delete mm[s];
  const em = ms.slice(1).filter((m) => Object.values(mm).includes(m));
  mm = cleanSkuMap(mm, [o.mixer, ...em]);
  o.extraMixers = em;
  o.skuMixer = mm;
}

// ---------- Kiểm trước khi chạy model ----------
const refAgreed = (i: Inputs, c: ComponentKey) => i.purchasing.suppliers[c] === BASE.purchasing.suppliers[c] ? BASE.purchasing.terms[c].agreedReliability : termsFor(c, i.purchasing.suppliers[c]).agreedReliability;
function precheck(i: Inputs): string | null {
  for (const s of SKUS) {
    const p = i.sc.products[s];
    if (!Number.isInteger(p.productionIntervalDays) || p.productionIntervalDays < 2 || p.productionIntervalDays > 25) return 'interval ngoài 2–25';
    if (p.safetyStockWeeks < 0 || p.safetyStockWeeks > 8) return 'SS TP ngoài 0–8';
  }
  for (const c of COMPS) {
    const x = i.sc.components[c], t = i.purchasing.terms[c];
    if (x.safetyStockWeeks < 0 || x.safetyStockWeeks > 8 || x.lotSizeWeeks < 0 || x.lotSizeWeeks > 26) return 'SS / lot NL ngoài khoảng game';
    if (QRANK[t.quality] < QRANK[BASE.purchasing.terms[c].quality]) return 'hạ quality NL';
    if (t.paymentTermWeeks < 1 || t.paymentTermWeeks > 8 || !Number.isInteger(t.paymentTermWeeks)) return 'payment NCC ngoài 1–8';
    if (t.agreedReliability < refAgreed(i, c) - 0.05 - 1e-9) return 'hạ agreed reliability > 5 điểm';
    if (t.agreedReliability > 0.9999) return 'agreed reliability 100% (CI nhảy ≈ 3)';
    const sec = i.purchasing.secondary?.[c];
    if (sec && sec === i.purchasing.suppliers[c]) return 'NCC phụ trùng NCC chính';
    // cùng NCC với gốc mà mất số thực tế R1 (model sẽ dùng số cam kết = lạc quan) → lợi ảo
    const t0 = BASE.purchasing.terms[c];
    if (i.purchasing.suppliers[c] === BASE.purchasing.suppliers[c] && ((t0.reliabilityActual !== null && t.reliabilityActual === null) || (t0.rejectionActual !== null && t.rejectionActual === null && t.quality === t0.quality)))
      return 'mất reliability / rejection thực tế R1 của NCC đang dùng';
  }
  const o = i.ops;
  for (const [k, lo, hi] of [['rmPalletLocations', 0, 10000], ['fgPalletLocations', 0, 10000], ['rmFte', 0, 50], ['fgFte', 0, 50], ['intakeDays', 1, 20]] as const) {
    const v = o[k] as number;
    if (!Number.isInteger(v) || v < lo || v > hi) return `${k} ngoài khoảng game`;
  }
  // Luật game (Inbox): intake time chỉ áp cho hàng giao pallet, KHÔNG áp cho Tank; model cộng intake vào lead time mọi NL (ASSUMPTIONS 39)
  // → GIẢM intake làm model tưởng NL giao Tank về nhanh hơn = lợi ảo; tăng intake thì model chỉ thận trọng hơn game.
  const tank = COMPS.some((c) => /tank/i.test(i.purchasing.terms[c].tradeUnit) || (!!i.purchasing.secondary?.[c] && /tank/i.test(termsFor(c, i.purchasing.secondary[c]!).tradeUnit)));
  if (o.intakeDays < BASE.ops.intakeDays && tank) return 'intake giảm khi có NL giao Tank';
  for (const l of lineSettings(o, d)) if (!Number.isInteger(l.shifts) || l.shifts < 1 || l.shifts > 5) return 'số ca ngoài 1–5';
  for (const c of CUSTS) {
    const t = i.sales.customers[c];
    if (t.serviceLevel < 0.85 - 1e-9 || t.serviceLevel > 1 + 1e-9) return 'SL hứa ngoài 85–100%';
    if (t.shelfLife < 0.4 - 1e-9 || t.shelfLife > 0.85 + 1e-9) return 'shelf life ngoài 40–85%';
    if (t.paymentTermWeeks < 1 || t.paymentTermWeeks > 8 || !Number.isInteger(t.paymentTermWeeks)) return 'payment khách ngoài 1–8';
  }
  return null;
}

// ---------- Cờ ----------
export function flagsOf(i: Inputs, r: Results): Flag[] {
  const f = new Set<Flag>();
  const ls = lineSettings(i.ops, d), ms = mixerNames(i.ops, d);
  if (ls.some((l) => /TopSpeed/i.test(l.name))) f.add('TopSpeed');
  if (ls.length > 1) f.add('multiLine');
  if (ms.length > 1) f.add('multiMixer');
  if (i.ops.bottlingLine !== BASE.ops.bottlingLine) f.add('lineSwap');
  if (i.ops.mixer !== BASE.ops.mixer) f.add('mixerSwap');
  if ((i.sales.catMgmtOff ?? []).length) f.add('catmgmt');
  if (Object.values(i.purchasing.secondary ?? {}).some(Boolean)) f.add('dual');
  for (const c of CUSTS) {
    const t = i.sales.customers[c], t0 = BASE.sales.customers[c];
    if (t.promotionalPressure !== t0.promotionalPressure) f.add('promo');
    if (t.orderDeadline !== t0.orderDeadline) f.add('deadline');
    if (t.tradeUnit !== t0.tradeUnit) f.add('tuKhach');
    if (t.paymentTermWeeks !== t0.paymentTermWeeks) f.add('payKhach');
  }
  for (const c of COMPS) {
    if (i.purchasing.suppliers[c] !== BASE.purchasing.suppliers[c]) f.add('nccMoi');
    else if (i.purchasing.terms[c].agreedReliability > BASE.purchasing.terms[c].agreedReliability + 1e-9) f.add('relUp');
    else if (i.purchasing.terms[c].agreedReliability < BASE.purchasing.terms[c].agreedReliability - 1e-9) f.add('relDown');
  }
  if (r.sc.products.some((p) => p.slPiecesEst < baseSl[p.sku] - 0.005)) f.add('slDrop');
  if (cleanOf(r) > CLEAN_BASE + 1e-6) f.add('water');
  return [...f];
}

// ---------- Kiểm sau khi chạy model (cảnh báo đỏ, CI) ----------
function postcheck(i: Inputs, r: Results): string | null {
  for (const c of r.sales.customers) if (activeShare(d, i, c.customer) > 0 && (c.ciStale || c.ciBasis === 'estimate')) return 'CI khách ước lượng (ngoài bảng)';
  for (const c of r.purchasing.components) if (c.ciStale || c.ciBasis === 'estimate') return 'CI NCC ước lượng (ngoài bảng)';
  for (const p of r.sc.products) if (p.allowedAgeWeeks !== null && p.maxAgeWeeks > p.allowedAgeWeeks + 1e-9) return 'tuổi tồn > shelf life (đỏ)';
  if (r.ops.mixers.some((m) => m.utilization > 1)) return 'máy trộn quá tải (đỏ)';
  if (r.ops.mixer.excessLitersPerWeek > 1) return 'mẻ trộn dưới tối thiểu';
  if (r.sc.components.some((c) => c.availability < 0.95)) return 'availability NL < 95% (đỏ)';
  for (const l of r.ops.lines) if (l.needHours > 168 || l.outsourced > 1) return 'dây chuyền quá tải / thuê ngoài';
  return null;
}

// ---------- Kịch bản SL + tối ưu SL hứa ----------
const slipSc = (sc: ScResults, slip: number): ScResults => ({ ...sc, products: sc.products.map((p) => ({ ...p, slPiecesEst: clip01(p.slPiecesEst - slip), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip01((p.sheet.slOrderLines.value ?? p.slPiecesEst) - slip) } } })) });
const consSc = (sc: ScResults): ScResults => ({ ...sc, products: sc.products.map((p) => ({ ...p, slPiecesEst: p.slPiecesEstCons, sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: p.slOrderLinesEstCons } } })) });
// ---------- Tình huống căng cho obj=hedge (KHÔNG đổi model: chỉ bản sao dữ liệu) ----------
/** Promotion biên thấp của khoảng nhu cầu luật game: mức mới ở min, Light (mức R0) ở max (bán thêm nhỏ nhất). */
export function promoBoundData(kind: 'low' | 'high'): Round0Data {
  const data = structuredClone(d);
  const lv = data.sales.options.find((x) => x.key === 'promotionalPressure')!.levels as Record<string, { min: number; max: number }>;
  for (const k of Object.keys(lv)) { const { min, max } = lv[k]; const v = k === 'Light' ? (kind === 'low' ? max : min) : (kind === 'low' ? min : max); lv[k] = { min: v, max: v }; }
  return data;
}
/** σ nhu cầu tuần cả 6 SKU × k (promotion làm nhu cầu biến động hơn — model giữ CV R0, CHƯA mô hình). */
export function sigmaData(k: number): Round0Data {
  const data = structuredClone(d);
  for (const s of Object.keys(data.weekly.std) as SkuKey[]) data.weekly.std[s] *= k;
  return data;
}
const SIGMA_CACHE = new Map<number, Round0Data>();
const sigmaDataC = (k: number) => { let x = SIGMA_CACHE.get(k); if (!x) { x = sigmaData(k); SIGMA_CACHE.set(k, x); } return x; };
const R0RES = simulate(baselineInputs(d), d);
const SLOPE_MAT = adherenceSlSlope(d).slope * COEFFS.materialSlScale.value;
const olOfSt = (st: { slPieces: number; slOrderLines: number }, sl: number) => (st.slPieces < 1 - 1e-9 ? clip01(1 - (1 - st.slOrderLines) * ((1 - sl) / (1 - st.slPieces))) : clip01(st.slOrderLines + (sl - st.slPieces)));
/**
 * σ nhu cầu tuần × k CHỈ cho phương án (mốc R0 của model giữ nguyên). Model: SL SKU = SL R0 (sheet) − (thiếu hàng phương án − thiếu hàng
 * bộ R0) [+ phần NL], rồi phần thiếu không do NL × ((1 − năng lực mới) ÷ (1 − năng lực R0))^mũ (supplyChain.ts). Ở đây: thiếu hàng phương án
 * (productRisk) với σ × k trừ σ gốc → cộng vào phần thiếu, đi lại đúng công thức đó (mũ capacitySlopeB cho số chính, min với mũ C cho thận
 * trọng, quy đổi order lines như olOf). σ NL không đổi. checkSigmaReplica() kiểm công thức chép lại khớp model.
 */
export function sigmaSc(i: Inputs, r: Results, k: number): ScResults {
  const mi = forecastEffect(i, d).modelInputs;
  const r1 = productRisk(mi, d, r.ops.production), rk = productRisk(mi, sigmaDataC(k), r.ops.production);
  return { ...r.sc, products: r.sc.products.map((p) => {
    const t = sigmaParts(p, r);
    const dS = Math.max(0, rk[p.sku].shortRate - r1[p.sku].shortRate);
    const slE = t.g(t.short + dS, COEFFS.capacitySlopeB.value);
    const slC = Math.min(slE, t.g(t.short + dS, COEFFS.capacitySlopeC.value));
    return { ...p, slPiecesEst: slE, slPiecesEstCons: slC, slOrderLinesEstCons: olOfSt(t.st, slC), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: olOfSt(t.st, slE) } } };
  }) };
}
function sigmaParts(p: ScResults['products'][number], r: Results) {
  const st = d.supplyChain.productStock.find((x) => x.sku === p.sku)! as { slPieces: number; slOrderLines: number };
  const pr = r.ops.production.find((x) => x.sku === p.sku)!, pb = R0RES.ops.production.find((x) => x.sku === p.sku)!;
  const capNew = pr.capacityAdherence, capB = pb.capacityAdherence;
  const dCap = pr.availability * (capNew - capB);
  const matShort = Math.max(0, SLOPE_MAT * capB * (1 - pr.availability));
  const fac = (e: number) => (Math.max(1e-6, 1 - capNew) / Math.max(1e-6, 1 - capB)) ** e;
  const g = (short: number, e: number) => { if (Math.abs(dCap) < 1e-12) return clip01(1 - short); const m = Math.min(short, matShort); return clip01(1 - m - (short - m) * fac(e)); };
  // phần thiếu trước hệ số năng lực (= 1 − sl0 của model), đảo từ SL số chính
  const s0 = 1 - p.slPiecesEst;
  const short = Math.abs(dCap) < 1e-12 || s0 <= matShort ? s0 : matShort + (s0 - matShort) / fac(COEFFS.capacitySlopeB.value);
  return { st, g, short };
}
/** Kiểm công thức chép lại: dựng lại SL thận trọng + SL order lines từ SL số chính, so với model. Trả sai lệch lớn nhất. */
export function checkSigmaReplica(i: Inputs): number {
  const r = simulate(i, d);
  let err = 0;
  for (const p of r.sc.products) {
    const t = sigmaParts(p, r);
    const slE = t.g(t.short, COEFFS.capacitySlopeB.value), slC = Math.min(slE, t.g(t.short, COEFFS.capacitySlopeC.value));
    err = Math.max(err, Math.abs(slE - p.slPiecesEst), Math.abs(slC - p.slPiecesEstCons), Math.abs(olOfSt(t.st, slE) - (p.sheet.slOrderLines.value ?? NaN)), Math.abs(olOfSt(t.st, slC) - p.slOrderLinesEstCons));
  }
  return err;
}
type Stress = { data: Round0Data } | { sigma: number };
const STRESS: Stress[] = [{ sigma: 1.25 }, { data: promoBoundData('low') }];
const STRESS4: Stress[] = [...STRESS, { sigma: 1.5 }];
const PROMO_RANK: Record<string, number> = { None: 0, Light: 1, Middle: 2, Heavy: 3 };
export const promoUp = (i: Inputs) => CUSTS.some((c) => (PROMO_RANK[i.sales.customers[c].promotionalPressure] ?? 0) > (PROMO_RANK[BASE.sales.customers[c].promotionalPressure] ?? 0));

type Run = { data: Round0Data; r: Results; sc?: ScResults };
const runOf = (i: Inputs, r: Results, s: Stress): Run => ('sigma' in s ? { data: d, r, sc: sigmaSc(i, r, s.sigma) } : { data: s.data, r: simulate(i, s.data) });
type Rev = { main: number; cons: number; s1: number; s2: number };
/**
 * SL hứa nguyên % trong [85, 100] cho mục tiêu cao nhất, từng khách (độc lập: doanh thu khách chỉ phụ thuộc SL hứa của chính nó).
 * Nhiều tình huống (obj=hedge): chọn SL hứa cho tổng (thận trọng + trượt 1 + trượt 2) ÷ Investment của mọi tình huống.
 */
function promiseScan(i: Inputs, runs: Run[], obj: Opts['obj']) {
  const keys = ['main', 'cons', 's1', 's2'] as const;
  const per = runs.map(({ data, r, sc }, k) => { const s0 = sc ?? r.sc; return { data, inv: r.finance.investment, scs: { main: s0, cons: consSc(s0), s1: slipSc(s0, 0.01), s2: slipSc(s0, 0.02) }, keys: k === 0 ? keys : (['cons', 's1', 's2'] as const) }; });
  const r = runs[0].r;
  const sl: Record<string, Record<string, number>> = { main: {}, cons: {}, s1: {}, s2: {} };
  const s1 = simulateSales(d, per[0].scs.s1, i), s2 = simulateSales(d, per[0].scs.s2, i);
  for (const [k, sales] of [['main', r.sales], ['cons', r.conservative.sales], ['s1', s1], ['s2', s2]] as const) for (const c of sales.customers) sl[k][c.customer] = c.slMeasured;
  const active = CUSTS.filter((c) => activeShare(d, i, c) > 0);
  const guess: Record<string, number> = {};
  for (const c of active) {
    const v = obj === 'main' ? sl.main[c] : [sl.cons[c], sl.s1[c], sl.s2[c]].sort((a, b) => a - b)[1];
    guess[c] = Math.floor(v * 100 + 1e-9);
  }
  const offsets = runs.length > 1 ? [-3, -2, -1, 0, 1] : [-1, 0, 1];
  // rev[j][run][kịch bản][khách]
  const rev: Record<number, Record<string, Record<string, number>>[]> = {};
  for (const j of offsets) {
    const t = structuredClone(i.sales.customers);
    for (const c of active) t[c].serviceLevel = Math.max(85, Math.min(100, guess[c] + j)) / 100;
    const ii = { ...i, sales: { ...i.sales, customers: t } };
    rev[j] = per.map((p) => {
      const o: Record<string, Record<string, number>> = {};
      for (const k of p.keys) { const s = simulateSales(p.data, p.scs[k], ii); o[k] = Object.fromEntries(s.customers.map((x) => [x.customer, x.revenue])); }
      return o;
    });
  }
  const best: Record<string, number> = {};
  const pick: Record<string, number> = {};
  for (const c of CUSTS) {
    if (!active.includes(c)) { pick[c] = 0; best[c] = i.sales.customers[c].serviceLevel; continue; }
    let bj = 0, bv = -Infinity;
    for (const j of offsets) {
      const v = obj === 'main' ? rev[j][0].main[c] : per.reduce((acc, p, k) => acc + (rev[j][k].cons[c] + rev[j][k].s1[c] + rev[j][k].s2[c]) / p.inv, 0);
      // hòa: lấy SL hứa thấp hơn (an toàn hơn)
      if (v > bv + 1e-9) { bv = v; bj = j; }
    }
    pick[c] = bj; best[c] = Math.max(85, Math.min(100, guess[c] + bj)) / 100;
  }
  const tot = (run: number, k: typeof keys[number]) => CUSTS.reduce((s, c) => s + (rev[pick[c]]?.[run]?.[k]?.[c] ?? 0), 0);
  const revs: Rev[] = per.map((_, run) => ({ main: run === 0 ? tot(0, 'main') : NaN, cons: tot(run, 'cons'), s1: tot(run, 's1'), s2: tot(run, 's2') }));
  return { best, revs };
}

/** Phép thử σ × k cho phương án đã chốt (SL hứa giữ nguyên): ROI chính / thận trọng / trượt 1, 2 / ROBUST. */
export function sigmaScore(i: Inputs, r: Results, k: number, water: number) {
  const sc = sigmaSc(i, r, k), inv = r.finance.investment, opNoRev = r.finance.operatingProfit - r.sales.realizedRevenue - water;
  const f = (x: ScResults) => (opNoRev + simulateSales(d, x, i).realizedRevenue) / inv;
  const main = f(sc), cons = f(consSc(sc)), slip1 = f(slipSc(sc, 0.01)), slip2 = f(slipSc(sc, 0.02));
  return { main, cons, slip1, slip2, robust: (cons + slip1 + slip2) / 3 };
}
/** Chấm 1 bộ quyết định. Sửa i tại chỗ (chuẩn hóa + SL hứa tối ưu). */
export function evaluate(i: Inputs, o: Opts): Scored {
  normalize(i, o.keepForecast);
  const why = precheck(i);
  if (why) return BAD(why);
  if (o.lockInspect) for (const c of ['Orange', 'Mango', 'Vitamin C'] as ComponentKey[]) if (BASE.ops.rmInspection[c] && !i.ops.rmInspection[c]) return BAD('tắt kiểm NL lỏng (khóa)');
  if (o.maxP !== undefined && SKUS.some((s) => i.sc.products[s].productionIntervalDays > o.maxP!)) return BAD('interval > frozen period (khóa)');
  const r = simulate(i, d);
  const why2 = postcheck(i, r);
  if (why2) return BAD(why2);
  const flags = flagsOf(i, r);
  const bad = flags.find((f) => !o.allow.has(f));
  if (bad) return BAD(`cờ không cho phép: ${bad}`);
  if (o.needPromoUp && !promoUp(i)) return BAD('không tăng promotion (lượt này bắt buộc tăng)');
  if (o.maxOut !== undefined && r.ops.line.outsourced > o.maxOut) return BAD('thuê ngoài > ngưỡng đỏ web');
  const water = o.adjR1 ? -r1Adj(r).total : 0; // 13/12 (tối): Water đã theo số lô trong model → bỏ phần trừ Water một phía
  const runs: Run[] = [{ data: d, r }];
  if (o.obj === 'hedge4') { if (promoUp(i)) for (const st of STRESS4) runs.push(runOf(i, r, st)); }
  else if ((o.obj === 'hedge' && promoUp(i)) || o.obj === 'hedgeAll') for (const st of STRESS) runs.push(runOf(i, r, st));
  let revs: Rev[];
  let promises: Record<string, number> | undefined;
  if (o.optPromise) {
    const ps = promiseScan(i, runs, o.obj);
    for (const c of CUSTS) i.sales.customers[c].serviceLevel = ps.best[c];
    revs = ps.revs; promises = ps.best;
  } else {
    revs = runs.map(({ data, r: rr, sc }) => (sc
      ? { main: simulateSales(data, sc, i).realizedRevenue, cons: simulateSales(data, consSc(sc), i).realizedRevenue, s1: simulateSales(data, slipSc(sc, 0.01), i).realizedRevenue, s2: simulateSales(data, slipSc(sc, 0.02), i).realizedRevenue }
      : { main: rr.sales.realizedRevenue, cons: rr.conservative.realizedRevenue, s1: simulateSales(data, slipSc(rr.sc, 0.01), i).realizedRevenue, s2: simulateSales(data, slipSc(rr.sc, 0.02), i).realizedRevenue }));
  }
  const robs = runs.map(({ r: rr }, k) => {
    const inv = rr.finance.investment, opNoRev = rr.finance.operatingProfit - rr.sales.realizedRevenue - water, rv = revs[k];
    return { main: (opNoRev + rv.main) / inv, cons: (opNoRev + rv.cons) / inv, slip1: (opNoRev + rv.s1) / inv, slip2: (opNoRev + rv.s2) / inv };
  });
  const { main, cons, slip1, slip2 } = robs[0];
  const robust = (cons + slip1 + slip2) / 3;
  const hedge = robs.reduce((acc, x) => acc + (x.cons + x.slip1 + x.slip2) / 3, 0) / robs.length;
  return { ok: true, obj: o.obj === 'main' ? main : o.obj.startsWith('hedge') ? hedge : robust, robust, main, cons, slip1, slip2, water, flags, promises, hedge };
}

/** Chấm CHÍNH XÁC (simulate đầy đủ với SL hứa đã chọn; Investment theo doanh thu mới) — dùng cho kết quả cuối. */
export function exact(i: Inputs, adjR1 = false) {
  const r = simulate(i, d);
  const water = adjR1 ? -r1Adj(r).total : 0; // 13/12 (tối): Water đã theo số lô trong model → bỏ phần trừ Water một phía
  const inv = r.finance.investment;
  const s1 = simulateSales(d, slipSc(r.sc, 0.01), i), s2 = simulateSales(d, slipSc(r.sc, 0.02), i);
  const op = r.finance.operatingProfit - water;
  const main = op / inv, cons = (r.conservative.operatingProfit - water) / inv;
  const slip1 = (op - (r.sales.realizedRevenue - s1.realizedRevenue)) / inv, slip2 = (op - (r.sales.realizedRevenue - s2.realizedRevenue)) / inv;
  return { r, main, cons, slip1, slip2, robust: (cons + slip1 + slip2) / 3, water, mainNoWater: r.finance.roi };
}

// ---------- Nước đi ----------
export type Move = { name: string; g: string; f: (i: Inputs) => void; fine?: boolean };
export const moves: Move[] = [];
const add = (g: string, name: string, f: (i: Inputs) => void, fine = false) => moves.push({ name, g, f, fine });
/** Ô game của hợp đồng NCC (như scripts/eval.ts). */
export const PUR_KEYS = ['transport', 'tradeUnit', 'quality', 'deliveryWindow', 'paymentTermWeeks', 'agreedReliability'] as const;
/** Hợp đồng gốc để so: NCC đang dùng R1 → hợp đồng R1 (CI game, reliability / rejection thực tế R1); NCC khác → niêm yết. */
export const termsRef = (i: Inputs, c: ComponentKey) => (i.purchasing.suppliers[c] === BASE.purchasing.suppliers[c] ? BASE.purchasing.terms[c] : termsFor(c, i.purchasing.suppliers[c]));
/** Đổi ô hợp đồng NCC — KHÔNG phụ thuộc đường đi (sửa 12/12): CI ghim, reliability / rejection thực tế suy lại từ hợp đồng gốc
 *  đúng như eval.ts apply() (retune so với gốc). Bản cũ retune so với trạng thái trước → hạ rồi nâng lại agreed reliability
 *  làm reliability thực tế thấp hơn gốc dù ô game như cũ (chỉ bi quan, không lợi ảo; vd Mango 0,98 → thực tế 0,947 thay vì 0,967). */
const setTerm = (i: Inputs, c: ComponentKey, patch: Record<string, unknown>) => {
  const ref = termsRef(i, c), t: any = structuredClone(ref);
  for (const k of PUR_KEYS) t[k] = (i.purchasing.terms[c] as any)[k];
  Object.assign(t, patch);
  retune(t, ref, {});
  i.purchasing.terms[c] = t;
};
const LINES = d.ops.lines.map((l) => l.name);
const MIXERS = d.ops.mixers.map((m) => m.name);
const GROUPS: [string, SkuKey[]][] = [
  ...SKUS.map((s) => [s, [s]] as [string, SkuKey[]]),
  ['1L', ['Orange 1L', 'C-power 1L', 'Mango 1L']], ['PET', ['Orange PET', 'C-power PET', 'Mango PET']],
  ['Orange', ['Orange 1L', 'Orange PET']], ['C-power', ['C-power 1L', 'C-power PET']], ['Mango', ['Mango 1L', 'Mango PET']],
  ['nhỏ 3', ['Mango 1L', 'C-power 1L', 'C-power PET']], ['nhỏ 2', ['Mango 1L', 'C-power PET']], ['lớn 3', ['Orange 1L', 'Orange PET', 'Mango PET']],
  ['1L phụ', ['C-power 1L', 'Mango 1L']], ['PET phụ', ['C-power PET', 'Mango PET']], ['PET + Mango 1L', ['Orange PET', 'C-power PET', 'Mango PET', 'Mango 1L']],
];
function setPrimaryLine(i: Inputs, name: string) {
  const o = i.ops, ex = o.extraLines ?? [];
  const me = ex.find((l) => l.name === name);
  if (!me) { o.bottlingLine = name; return; }
  // máy thêm thành máy chính: máy chính cũ thành máy thêm (giữ SKU của nó)
  const oldP: LineSetting = { name: o.bottlingLine, shifts: o.shifts, smed: o.smed, increaseSpeed: o.increaseSpeed };
  const map = { ...(o.skuLine ?? {}) };
  for (const s of SKUS) { const cur = map[s] ?? o.bottlingLine; map[s] = cur === name ? name : cur === oldP.name ? oldP.name : cur; }
  Object.assign(o, { bottlingLine: name, shifts: me.shifts, smed: me.smed, increaseSpeed: me.increaseSpeed });
  o.extraLines = [...ex.filter((l) => l.name !== name), oldP];
  o.skuLine = map;
}
function setPrimaryMixer(i: Inputs, name: string) {
  const o = i.ops, ex = o.extraMixers ?? [];
  if (!ex.includes(name)) { o.mixer = name; return; }
  const old = o.mixer, map = { ...(o.skuMixer ?? {}) };
  for (const s of SKUS) map[s] = map[s] ?? old;
  o.mixer = name; o.extraMixers = [...ex.filter((m) => m !== name), old]; o.skuMixer = map;
}

// Ops
for (const v of ['None', 'Minimal', 'Extensive'] as const) add('Ops: PM', `PM ${v}`, (i) => { i.ops.preventiveMaintenance = v; });
add('Ops: training', 'training đổi', (i) => { i.ops.breakdownTraining = !i.ops.breakdownTraining; });
for (const c of COMPS) add('Ops: RM inspection', `inspection ${c} đổi`, (i) => { i.ops.rmInspection[c] = !i.ops.rmInspection[c]; });
for (const v of [0, 100, 200, 250, 300, 350, 400, 450, 500, 600, 700, 800, 1000]) add('Ops: kho NL pallet', `kho NL ${v}`, (i) => { i.ops.rmPalletLocations = v; });
for (const v of [-50, -25, 25, 50]) add('Ops: kho NL pallet', `kho NL ${v > 0 ? '+' : ''}${v}`, (i) => { i.ops.rmPalletLocations = Math.max(0, i.ops.rmPalletLocations + v); }, true);
for (let v = 0; v <= 6; v++) add('Ops: FTE kho NL', `FTE NL ${v}`, (i) => { i.ops.rmFte = v; });
for (let v = 1; v <= 7; v++) add('Ops: intake', `intake ${v}`, (i) => { i.ops.intakeDays = v; });
for (let v = 600; v <= 2400; v += 100) add('Ops: kho TP pallet', `kho TP ${v}`, (i) => { i.ops.fgPalletLocations = v; });
for (const v of [-50, -25, 25, 50]) add('Ops: kho TP pallet', `kho TP ${v > 0 ? '+' : ''}${v}`, (i) => { i.ops.fgPalletLocations = Math.max(0, i.ops.fgPalletLocations + v); }, true);
for (let v = 0; v <= 8; v++) add('Ops: FTE kho TP', `FTE TP ${v}`, (i) => { i.ops.fgFte = v; });
for (const n of LINES) add('Ops: dây chuyền chính', `dây chuyền chính ${n}`, (i) => setPrimaryLine(i, n));
for (let v = 1; v <= 5; v++) add('Ops: ca dây chuyền chính', `ca chính ${v}`, (i) => { i.ops.shifts = v; });
add('Ops: SMED / speed', 'SMED chính đổi', (i) => { i.ops.smed = !i.ops.smed; });
add('Ops: SMED / speed', 'speed chính đổi', (i) => { i.ops.increaseSpeed = !i.ops.increaseSpeed; });
for (const n of LINES) for (let sh = 1; sh <= 5; sh++) for (const [gn, g] of GROUPS)
  add('Ops: thêm dây chuyền', `thêm ${n} ${sh} ca ← ${gn}`, (i) => {
    const o = i.ops;
    if (n === o.bottlingLine) return;
    const ex = (o.extraLines ?? []).filter((l) => l.name !== n);
    if (ex.length >= 2) ex.shift();
    o.extraLines = [...ex, { name: n, shifts: sh, smed: true, increaseSpeed: true }];
    o.skuLine = { ...(o.skuLine ?? {}) };
    for (const s of g) o.skuLine[s] = n;
  });
for (let k = 0; k < 2; k++) {
  add('Ops: thêm dây chuyền', `bỏ dây chuyền thêm ${k + 1}`, (i) => { const ex = i.ops.extraLines ?? []; if (ex[k]) i.ops.extraLines = ex.filter((_, j) => j !== k); });
  for (let v = 1; v <= 5; v++) add('Ops: ca dây chuyền thêm', `ca dây chuyền thêm ${k + 1} = ${v}`, (i) => { const l = i.ops.extraLines?.[k]; if (l) l.shifts = v; });
  add('Ops: SMED / speed', `SMED thêm ${k + 1} đổi`, (i) => { const l = i.ops.extraLines?.[k]; if (l) l.smed = !l.smed; });
  add('Ops: SMED / speed', `speed thêm ${k + 1} đổi`, (i) => { const l = i.ops.extraLines?.[k]; if (l) l.increaseSpeed = !l.increaseSpeed; });
}
for (const s of SKUS) for (const n of LINES) add('Ops: gán SKU dây chuyền', `${s} → ${n}`, (i) => {
  const names = lineSettings(i.ops, d).map((l) => l.name);
  if (names.includes(n)) i.ops.skuLine = { ...(i.ops.skuLine ?? {}), [s]: n };
});
for (const m of MIXERS) add('Ops: máy trộn chính', `máy trộn chính ${m}`, (i) => setPrimaryMixer(i, m));
for (const m of MIXERS) for (const [gn, g] of GROUPS) add('Ops: thêm máy trộn', `thêm máy trộn ${m} ← ${gn}`, (i) => {
  const o = i.ops;
  if (m === o.mixer) return;
  const ex = (o.extraMixers ?? []).filter((x) => x !== m);
  if (ex.length >= 2) ex.shift();
  o.extraMixers = [...ex, m];
  o.skuMixer = { ...(o.skuMixer ?? {}) };
  for (const s of g) o.skuMixer[s] = m;
});
add('Ops: thêm máy trộn', 'bỏ hết máy trộn thêm', (i) => { i.ops.extraMixers = []; i.ops.skuMixer = {}; });
for (const s of SKUS) for (const m of MIXERS) add('Ops: gán SKU máy trộn', `${s} trộn ${m}`, (i) => {
  if (mixerNames(i.ops, d).includes(m)) i.ops.skuMixer = { ...(i.ops.skuMixer ?? {}), [s]: m };
});
// Supply Chain
for (const c of COMPS) {
  for (const v of [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 6]) add(`SC: SS NL ${c}`, `SS NL ${c}=${v}`, (i) => { i.sc.components[c].safetyStockWeeks = v; });
  for (const v of [0, 0.1, 0.2, 0.3, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4]) add(`SC: lot NL ${c}`, `lot NL ${c}=${v}`, (i) => { i.sc.components[c].lotSizeWeeks = v; });
  for (const dv of [-0.1, 0.1]) {
    add(`SC: SS NL ${c}`, `SS NL ${c} ${dv > 0 ? '+' : ''}${dv}`, (i) => { i.sc.components[c].safetyStockWeeks = r2(Math.max(0, i.sc.components[c].safetyStockWeeks + dv)); }, true);
    add(`SC: lot NL ${c}`, `lot NL ${c} ${dv > 0 ? '+' : ''}${dv}`, (i) => { i.sc.components[c].lotSizeWeeks = r2(Math.max(0, i.sc.components[c].lotSizeWeeks + dv)); }, true);
  }
}
for (const s of SKUS) {
  for (let v = 0; v <= 4; v += 0.25) add(`SC: SS TP ${s}`, `SS TP ${s}=${v}`, (i) => { i.sc.products[s].safetyStockWeeks = v; });
  for (let v = 2; v <= 20; v++) add(`SC: interval ${s}`, `interval ${s}=${v}`, (i) => { i.sc.products[s].productionIntervalDays = v; });
  for (const dv of [-0.1, 0.1]) add(`SC: SS TP ${s}`, `SS TP ${s} ${dv > 0 ? '+' : ''}${dv}`, (i) => { i.sc.products[s].safetyStockWeeks = r2(Math.max(0, i.sc.products[s].safetyStockWeeks + dv)); }, true);
  for (const dv of [-1, 1]) add(`SC: interval ${s}`, `interval ${s} ${dv > 0 ? '+' : ''}${dv}`, (i) => { i.sc.products[s].productionIntervalDays += dv; }, true);
}
for (let v = 3; v <= 15; v++) add('SC: interval (cả 6)', `interval cả 6=${v}`, (i) => { for (const s of SKUS) i.sc.products[s].productionIntervalDays = v; });
for (let v = 0.5; v <= 3; v += 0.25) add('SC: SS TP (cả 6)', `SS TP cả 6=${v}`, (i) => { for (const s of SKUS) i.sc.products[s].safetyStockWeeks = v; });
for (const dv of [-0.25, 0.25]) add('SC: SS TP (cả 6)', `SS TP cả 6 ${dv > 0 ? '+' : ''}${dv}`, (i) => { for (const s of SKUS) i.sc.products[s].safetyStockWeeks = r2(Math.max(0, i.sc.products[s].safetyStockWeeks + dv)); });
// Purchasing
const market = (c: ComponentKey) => [...new Set([...d.purchasing.market.filter((x) => x.component === c).map((x) => x.supplier), ...(d.purchasing.listingRound2 ?? []).filter((x) => x.component === c).map((x) => x.supplier)])];
const nego = (c: ComponentKey) => d.purchasing.negotiation.find((x) => x.component === c)!;
for (const c of COMPS) {
  for (const s of market(c)) add(`Pur: NCC ${c}`, `NCC ${c} → ${s}`, (i) => {
    if (i.purchasing.suppliers[c] === s) return;
    i.purchasing.suppliers[c] = s;
    // quay về NCC đang dùng: lấy lại hợp đồng gốc (CI game, reliability / rejection thực tế R1), không phải điều kiện niêm yết
    i.purchasing.terms[c] = s === BASE.purchasing.suppliers[c] ? structuredClone(BASE.purchasing.terms[c]) : termsFor(c, s);
    if (QRANK[i.purchasing.terms[c].quality] < QRANK[BASE.purchasing.terms[c].quality]) setTerm(i, c, { quality: BASE.purchasing.terms[c].quality });
    if (i.purchasing.secondary?.[c] === s) delete i.purchasing.secondary[c];
  });
  const n = nego(c);
  for (const v of n.tradeUnits) add(`Pur: trade unit ${c}`, `${c} trade unit ${v}`, (i) => setTerm(i, c, { tradeUnit: v }));
  for (const v of n.deliveryWindows) add(`Pur: window ${c}`, `${c} window ${v}`, (i) => setTerm(i, c, { deliveryWindow: v }));
  for (const v of n.qualities) add(`Pur: quality ${c}`, `${c} quality ${v}`, (i) => setTerm(i, c, { quality: v }));
  for (let v = 1; v <= 8; v++) add(`Pur: payment ${c}`, `${c} payment ${v}`, (i) => setTerm(i, c, { paymentTermWeeks: v }));
  for (const dv of [-5, -3, -2, -1, 1, 2, 3, 5]) add(`Pur: agreed reliability ${c}`, `${c} agreed rel ${dv > 0 ? '+' : ''}${dv}`, (i) => setTerm(i, c, { agreedReliability: r2(i.purchasing.terms[c].agreedReliability + dv / 100) }), Math.abs(dv) === 1);
  if (/Truck \/ Boat/.test(d.purchasing.contractTransportChoice[c] ?? '')) for (const v of ['Truck', 'Boat']) add(`Pur: transport ${c}`, `${c} transport ${v}`, (i) => setTerm(i, c, { transport: v }));
}
for (const c of d.purchasing.dualSourcing?.components ?? []) {
  for (const s of market(c)) add(`Pur: dual sourcing ${c}`, `NCC phụ ${c} = ${s}`, (i) => { if (i.purchasing.suppliers[c] !== s) i.purchasing.secondary = { ...(i.purchasing.secondary ?? {}), [c]: s }; });
  add(`Pur: dual sourcing ${c}`, `bỏ NCC phụ ${c}`, (i) => { const x = { ...(i.purchasing.secondary ?? {}) }; delete x[c]; i.purchasing.secondary = x; });
}
// Sales (SL hứa: tối ưu trong — xem promiseScan)
const salesOpt = (k: string) => d.sales.options.find((x) => x.key === k)?.choices ?? [];
for (const cu of CUSTS) {
  for (let v = 60; v <= 85; v++) add(`Sales: shelf life ${cu}`, `${cu} shelf ${v}`, (i) => { i.sales.customers[cu].shelfLife = v / 100; });
  for (let v = 1; v <= 8; v++) add(`Sales: payment ${cu}`, `${cu} payment ${v}`, (i) => { i.sales.customers[cu].paymentTermWeeks = v; });
  for (const v of salesOpt('tradeUnit')) add(`Sales: trade unit ${cu}`, `${cu} trade unit ${v}`, (i) => { i.sales.customers[cu].tradeUnit = v; });
  for (const v of salesOpt('orderDeadline')) add(`Sales: deadline ${cu}`, `${cu} deadline ${v}`, (i) => { i.sales.customers[cu].orderDeadline = v; });
  for (const v of salesOpt('promotionalPressure')) add(`Sales: promotion ${cu}`, `${cu} promotion ${v}`, (i) => { i.sales.customers[cu].promotionalPressure = v; });
}
for (let v = 60; v <= 85; v++) add('Sales: shelf life (cả 3)', `shelf cả 3=${v}`, (i) => { for (const cu of CUSTS) i.sales.customers[cu].shelfLife = v / 100; });
for (const v of salesOpt('promotionalPressure')) add('Sales: promotion (cả 3)', `promotion cả 3=${v}`, (i) => { for (const cu of CUSTS) i.sales.customers[cu].promotionalPressure = v; });
for (const { customer, sku } of catMgmtCells(d)) add('Sales: cat. mgmt', `cat.mgmt ${customer}×${sku} đổi`, (i) => {
  const k = catKey(customer, sku), cur = i.sales.catMgmtOff ?? [];
  i.sales.catMgmtOff = cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k];
});
for (const s of SKUS) add('Sales: cat. mgmt', `cat.mgmt bỏ hẳn ${s}`, (i) => {
  const ks = catMgmtCells(d).filter((x) => x.sku === s).map((x) => catKey(x.customer, x.sku));
  i.sales.catMgmtOff = [...new Set([...(i.sales.catMgmtOff ?? []), ...ks])];
});
add('Sales: cat. mgmt', 'cat.mgmt bán lại tất cả', (i) => { i.sales.catMgmtOff = []; });

/** Nước đi dùng được theo hồ sơ cờ (bỏ nước đi chắc chắn bị loại vì cờ không cho phép → tìm nhanh hơn; kết quả không đổi). */
export function movesFor(allow: Set<Flag>): Move[] {
  const base = BASE.purchasing.suppliers;
  return moves.filter((m) => {
    const g = m.g, n = m.name;
    if ((g === 'Ops: thêm dây chuyền' && n.startsWith('thêm ')) || g === 'Ops: gán SKU dây chuyền') return allow.has('multiLine');
    if ((g === 'Ops: thêm máy trộn' && n.startsWith('thêm ')) || g === 'Ops: gán SKU máy trộn') return allow.has('multiMixer');
    if (g === 'Ops: dây chuyền chính') return allow.has('lineSwap') && (allow.has('TopSpeed') || !/TopSpeed/i.test(n));
    if (g === 'Ops: máy trộn chính') return allow.has('mixerSwap');
    if (g.startsWith('Sales: promotion')) return allow.has('promo');
    if (g.startsWith('Sales: deadline')) return allow.has('deadline');
    if (g.startsWith('Sales: trade unit')) return allow.has('tuKhach');
    if (g.startsWith('Sales: payment')) return allow.has('payKhach');
    if (g === 'Sales: cat. mgmt') return allow.has('catmgmt');
    if (g.startsWith('Pur: dual sourcing')) return allow.has('dual') || n.startsWith('bỏ');
    if (g.startsWith('Pur: NCC ')) { const c = g.slice('Pur: NCC '.length) as ComponentKey; return allow.has('nccMoi') || n.endsWith(`→ ${base[c]}`); }
    if (g.startsWith('Pur: agreed reliability')) return allow.has('nccMoi') || (n.includes('+') ? allow.has('relUp') : allow.has('relDown')) || (allow.has('relUp') && allow.has('relDown'));
    return true;
  });
}

// ---------- Patch so với gốc ----------
const diff = (a: any, b: any): any => { if (typeof b !== 'object' || b === null || Array.isArray(b)) return JSON.stringify(a) === JSON.stringify(b) ? undefined : b; const o: any = {}; for (const k of Object.keys(b)) { const v = diff(a?.[k], b[k]); if (v !== undefined) o[k] = v; } return Object.keys(o).length ? o : undefined; };
export function patchOf(i: Inputs): any {
  const pp: any = diff(BASE, i) ?? {};
  // hợp đồng NCC: chỉ ghi ô game khác hợp đồng gốc / niêm yết; CI, reliability / rejection thực tế để eval.ts apply() suy lại (cùng cách setTerm)
  if (pp.purchasing?.terms) delete pp.purchasing.terms;
  for (const c of COMPS) {
    const ref: any = termsRef(i, c), t: any = i.purchasing.terms[c], o: any = {};
    for (const k of PUR_KEYS) if (String(t[k]) !== String(ref[k])) o[k] = t[k];
    if (Object.keys(o).length || i.purchasing.suppliers[c] !== BASE.purchasing.suppliers[c]) ((pp.purchasing ??= {}).terms ??= {})[c] = o;
  }
  if (pp.purchasing && !Object.keys(pp.purchasing).length) delete pp.purchasing;
  if (pp.sales?.customers) for (const cu of Object.keys(pp.sales.customers)) delete pp.sales.customers[cu].ciGame;
  // ô map / mảng: ghi đủ (eval merge sâu object, thay cả mảng)
  if (pp.ops?.skuLine || pp.ops?.extraLines) { pp.ops.skuLine = { ...(i.ops.skuLine ?? {}) }; pp.ops.extraLines = structuredClone(i.ops.extraLines ?? []); }
  if (pp.ops?.skuMixer || pp.ops?.extraMixers) { pp.ops.skuMixer = { ...(i.ops.skuMixer ?? {}) }; pp.ops.extraMixers = [...(i.ops.extraMixers ?? [])]; }
  if (pp.purchasing?.secondary) pp.purchasing.secondary = { ...(i.purchasing.secondary ?? {}) };
  return pp;
}
export const keyOf = (i: Inputs) => JSON.stringify([i.ops, i.sc, i.purchasing, CUSTS.map((c) => { const t = i.sales.customers[c]; return [t.serviceLevel, t.shelfLife, t.paymentTermWeeks, t.tradeUnit, t.orderDeadline, t.promotionalPressure]; }), i.sales.catMgmtOff ?? []]);

// ---------- Tìm kiếm ----------
/** Băm 53 bit (cyrb53) — nhớ trạng thái đã chấm, không chấm lại. */
export function hash53(str: string): number {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let k = 0; k < str.length; k++) { const ch = str.charCodeAt(k); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}
export function mergeDeep(a: any, b: any): any { if (Array.isArray(b) || typeof b !== 'object' || b === null) return b; const o = { ...(a ?? {}) }; for (const k of Object.keys(b)) o[k] = mergeDeep(a?.[k], b[k]); return o; }
if (process.argv[1]?.endsWith('optimize-r2.ts')) {
  const arg = (k: string, dflt: string) => (process.argv.find((a) => a.startsWith(k + '=')) ?? `${k}=${dflt}`).slice(k.length + 1);
  const opts: Opts = { obj: arg('obj', 'robust') as Opts['obj'], allow: parseAllow(arg('allow', 'all')), optPromise: arg('promise', '1') === '1', needPromoUp: arg('needPromoUp', '0') === '1',
    lockInspect: arg('lockInspect', '0') === '1', maxP: arg('maxP', '') ? Number(arg('maxP', '')) : undefined, maxOut: arg('maxOut', '') ? Number(arg('maxOut', '')) : undefined, adjR1: arg('adjR1', '0') === '1' };
  const MINUTES = Number(arg('minutes', '9'));
  const OUT = arg('out', '');
  const START = arg('start', '');
  const TAG = arg('tag', `${opts.obj}-${arg('allow', 'all')}-s${arg('seed', '1')}`);
  let seed = Number(arg('seed', '1'));
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const shuffle = <T,>(a: T[]): T[] => { const b = a.slice(); for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return b; };
  const ACTIVE = movesFor(opts.allow);
  const t0 = Date.now();
  const finalDeadline = t0 + MINUTES * 60_000;
  const ilsDeadline = t0 + Math.max(0.5, MINUTES - Math.min(1.5, MINUTES * 0.2)) * 60_000; // chừa thời gian tinh chỉnh bước nhỏ
  let deadline = ilsDeadline;
  let evals = 0, okCount = 0, skipped = 0, lastPrint = t0;
  const rejects: Record<string, number> = {};
  const pool = new Map<number, { i: Inputs; s: Scored }>();
  const seen = new Map<number, number>();
  let gBest: { i: Inputs; s: Scored } | null = null;
  const progress = (force = false) => {
    const now = Date.now();
    if (!force && now - lastPrint < 30_000) return;
    lastPrint = now;
    const b = gBest?.s;
    process.stderr.write(`[${TAG}] ${((now - t0) / 1000).toFixed(0)}s · đã chấm ${evals} · hợp lệ ${okCount} · loại ${evals - okCount} · bỏ qua trùng ${skipped} · tốt nhất ROBUST ${b ? (b.robust * 100).toFixed(2) : '-'}% (chính ${b ? (b.main * 100).toFixed(2) : '-'}%${b && opts.obj.startsWith('hedge') ? `, hedge ${(b.obj * 100).toFixed(2)}%` : ''})\n`);
  };
  function score(i: Inputs): Scored {
    evals++;
    const s = evaluate(i, opts);
    if (s.ok) {
      okCount++;
      const k = hash53(keyOf(i));
      if (!pool.has(k)) pool.set(k, { i: structuredClone(i), s });
      if (!gBest || s.obj > gBest.s.obj + 1e-9) gBest = { i: structuredClone(i), s };
    } else rejects[s.why!] = (rejects[s.why!] ?? 0) + 1;
    progress();
    return s;
  }
  function climb(start: Inputs, s0: Scored, fineToo: boolean): { i: Inputs; s: Scored } {
    let cur = start, best = s0;
    for (let pass = 0; pass < 40 && Date.now() < deadline; pass++) {
      let improved = false;
      const curKey = hash53(keyOf(cur));
      for (const m of shuffle(ACTIVE.filter((x) => fineToo || !x.fine))) {
        if (Date.now() > deadline) break;
        const t = structuredClone(cur); m.f(t);
        const k = hash53(keyOf(t));
        if (k === curKey) continue;
        const sv = seen.get(k);
        if (sv !== undefined && sv <= best.obj + 1e-7) { skipped++; continue; }
        const s = score(t);
        seen.set(k, s.ok ? s.obj : -9);
        if (s.ok && s.obj > best.obj + 1e-7) { cur = t; best = s; improved = true; }
      }
      if (!improved) break;
    }
    return { i: cur, s: best };
  }
  const starts: Inputs[] = arg('nobase', '0') === '1' && START ? [] : [structuredClone(BASE)]; // nobase=1: chỉ chạy từ start= (biến thể, đánh bóng)
  if (START && existsSync(START)) {
    const js = JSON.parse(readFileSync(START, 'utf8'));
    for (const p of (Array.isArray(js) ? js : js.top) as any[]) starts.push(apply(p.patch ?? p)); // như trọng tài (retune hợp đồng NCC)
  }
  const slice = (ilsDeadline - t0) / starts.length;
  starts.forEach((st, si) => {
    deadline = Math.min(ilsDeadline, t0 + slice * (si + 1));
    if (Date.now() > deadline) return;
    const s0 = score(st);
    let { i: cur, s: best } = climb(structuredClone(st), s0.ok ? s0 : { ...s0, obj: -9 }, false);
    let stall = 0;
    const coarse = ACTIVE.filter((x) => !x.fine);
    while (Date.now() < deadline) {
      const t = structuredClone(cur);
      const n = 2 + Math.floor(rnd() * 6);
      for (let j = 0; j < n; j++) coarse[Math.floor(rnd() * coarse.length)].f(t);
      const s1 = score(t);
      const res = climb(t, s1.ok ? s1 : { ...s1, obj: -9 }, false);
      if (res.s.obj > best.obj + 1e-7) { cur = res.i; best = res.s; stall = 0; process.stderr.write(`  [${TAG}] cải thiện: ROBUST ${(best.robust * 100).toFixed(2)}% (chính ${(best.main * 100).toFixed(2)}, thận trọng ${(best.cons * 100).toFixed(2)}, trượt 1/2 ${(best.slip1 * 100).toFixed(2)}/${(best.slip2 * 100).toFixed(2)}${opts.obj.startsWith('hedge') ? `, hedge ${(best.obj * 100).toFixed(2)}` : ''}) — ${((Date.now() - t0) / 1000).toFixed(0)}s, ${evals} lần chấm\n`); }
      else if (++stall % 4 === 0 && gBest && gBest.s.obj > best.obj) { cur = structuredClone(gBest.i); best = gBest.s; }
    }
  });
  // Tinh chỉnh bước nhỏ quanh tốt nhất toàn cục
  deadline = finalDeadline;
  if (gBest) { const g = gBest as { i: Inputs; s: Scored }; const fine = climb(structuredClone(g.i), g.s, true); if (fine.s.obj > g.s.obj) gBest = fine; }
  progress(true);
  // Top khác nhau, chấm chính xác
  const top = [...pool.values()].sort((a, b) => b.s.obj - a.s.obj);
  const distinct: { i: Inputs; s: Scored }[] = [];
  for (const x of top) { if (distinct.length >= 30) break; if (!distinct.some((y) => Math.abs(y.s.obj - x.s.obj) < 2e-5)) distinct.push(x); }
  const outList = distinct.map((x) => { const e = exact(x.i, opts.adjR1); return { tag: TAG, obj: x.s.obj, robust: e.robust, main: e.main, robustPure: e.robust + e.water / e.r.finance.investment, mainPure: e.mainNoWater, cons: e.cons, slip1: e.slip1, slip2: e.slip2, hedge: x.s.hedge, water: e.water, flags: x.s.flags, patch: patchOf(x.i) }; });
  const stats = { tag: TAG, evals, ok: okCount, rejected: evals - okCount, skipped, rejects, seconds: Math.round((Date.now() - t0) / 1000), moves: ACTIVE.length };
  console.log(JSON.stringify(stats));
  for (const o of outList.slice(0, 5)) console.log(`ROBUST ${(o.robust * 100).toFixed(2)}% | chính ${(o.main * 100).toFixed(2)}% | thận trọng ${(o.cons * 100).toFixed(2)}% | trượt 1/2 ${(o.slip1 * 100).toFixed(2)}/${(o.slip2 * 100).toFixed(2)}%${opts.obj.startsWith('hedge') ? ` | hedge ${((o.hedge ?? NaN) * 100).toFixed(2)}%` : ''} | cờ ${o.flags.join(',')}`);
  if (OUT) writeFileSync(OUT, JSON.stringify({ stats, top: outList }, null, 1));
}
