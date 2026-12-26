// Điểm vào duy nhất của model: simulate(inputs, data, est?) → results. Hàm thuần.
import type { Round0Data } from '../data/types';
import type { Inputs, OpsResults, Results, ScResults } from './types';
import { calibrate, type Calibration } from './calibration';
import { COEFFS, coeffsSignature, EST, type Est } from './assumptions';
import { mixerOfSku } from './machines';
import { simulateOps } from './ops';
import { simulateFinance } from './finance';
import { repriceStock, simulateSupplyChain } from './supplyChain';
import { simulateSales, unitCostBySku } from './sales';
import { baselineInputs } from './baseline';
import { anchorOps } from './anchor';
import { activeSupplier, COMPONENTS, secondarySuppliers, simulatePurchasing, type ActiveSupplier } from './purchasing';
import { forecastEffect } from './forecast';
import { applyVmi, storageData } from './round3';
import { ROUND } from './rules';
import { scWithNeo, SL_ONLY_COEFFS, slNeo, slNeoOn, type NeoRef } from './neoR2';
import { anchorPlayed, blend, buildPlayedRef, neoVongOn, playedSure, playedWeight, type PlayedRef } from './neoVong';
import type { ComponentKey, SkuKey } from '../data/types';

export { baselineInputs } from './baseline';

// Cache theo (dữ liệu, chữ ký COEFFS[, est]): đổi tạm một hệ số (script biến thể) thì hiệu chỉnh + baseline tính lại.
const calCache = new WeakMap<Round0Data, Map<string, Calibration>>();
export function getCalibration(data: Round0Data): Calibration {
  const sig = coeffsSignature();
  let m = calCache.get(data);
  if (!m) { m = new Map(); calCache.set(data, m); }
  let c = m.get(sig);
  if (!c) { c = calibrate(data); m.set(sig, c); }
  return c;
}

/** `est`: bộ giả định ước lượng (mặc định EST). Truyền cùng một object để dùng cache baseline. */
const baseOpsCache = new WeakMap<Round0Data, Map<Est, Map<string, ReturnType<typeof simulateOps>>>>();
function baseOps(data: Round0Data, est: Est) {
  const sig = coeffsSignature();
  let m = baseOpsCache.get(data);
  if (!m) { m = new Map(); baseOpsCache.set(data, m); }
  let ms = m.get(est);
  if (!ms) { ms = new Map(); m.set(est, ms); }
  let b = ms.get(sig);
  if (!b) { b = simulateOps(baselineInputs(data), data, getCalibration(data), est); ms.set(sig, b); }
  return b;
}

const basePurCache = new WeakMap<Round0Data, Map<Est, Map<string, ReturnType<typeof simulatePurchasing>>>>();
function basePurchasing(data: Round0Data, est: Est) {
  const sig = coeffsSignature();
  let m = basePurCache.get(data);
  if (!m) { m = new Map(); basePurCache.set(data, m); }
  let ms = m.get(est);
  if (!ms) { ms = new Map(); m.set(est, ms); }
  let b = ms.get(sig);
  if (!b) {
    const bi = baselineInputs(data), bo = baseOps(data, est);
    const sup = Object.fromEntries(COMPONENTS.map((c) => [c, activeSupplier(bi, data, c)])) as Record<ComponentKey, ActiveSupplier>;
    b = simulatePurchasing(data, sup, bo.components, sup, bo.components, data.finance.totals.realizedRevenue, data.finance.totals.realizedRevenue);
    ms.set(sig, b);
  }
  return b;
}

/** Mốc neo Round 2: chạy chính bộ Round 2 bằng chuỗi cũ một lần, nhớ theo chữ ký hệ số. */
const neoRefCache = new WeakMap<Round0Data, Map<Est, Map<string, NeoRef>>>();
export function neoRef(data: Round0Data, est: Est = EST): NeoRef {
  const sig = coeffsSignature();
  let m = neoRefCache.get(data);
  if (!m) { m = new Map(); neoRefCache.set(data, m); }
  let ms = m.get(est);
  if (!ms) { ms = new Map(); m.set(est, ms); }
  let b = ms.get(sig);
  if (!b) {
    const p = run(data.slAnchorR2!.inputs, data, est, false).ops.production;
    b = { capacity: Object.fromEntries(p.map((x) => [x.sku, x.capacityAdherence])), availability: Object.fromEntries(p.map((x) => [x.sku, x.availability])), products: forecastEffect(data.slAnchorR2!.inputs, data).modelInputs.sc.products };
    ms.set(sig, b);
  }
  return b;
}

export function simulate(decisions: Inputs, data: Round0Data, est: Est = EST): Results {
  return run(decisions, data, est, slNeoOn(data));
}

/**
 * Chu kỳ sản xuất THẬT khi SKU chạy trên máy trộn KHÁC máy của Round 2 (24/12, vòng chính thức): mẻ tối thiểu lớn hơn nhu cầu một chu kỳ thì phải
 * chờ tới khi đủ một mẻ (mentor: "interval thực tế ≥ interval chọn"). Bảng độ nhạy mức giao (neoR2.ts) dựng với máy của Round 2 nên chỉ đúng cho
 * máy đó. Không có bước này: MegaChurn (mẻ ≥ 15.000 L) với C-power PET 5 ngày (6.000 L) được hưởng mức giao của chu kỳ 5 ngày dù thật ra 12 ngày
 * mới làm một mẻ → ROI lợi giả ~0,6 điểm. Cùng máy Round 2 → trả đúng `mi`.
 */
function realIntervals(mi: Inputs, data: Round0Data, ops: OpsResults): Inputs {
  const a = data.slAnchorR2;
  if (!a || COEFFS.mixerSurplusToStock.value < 0.5) return mi;
  const doi: Partial<Record<SkuKey, number>> = {};
  for (const p of ops.production) {
    if (p.batchesPerWeek <= 0 || p.mixer === mixerOfSku(a.inputs.ops, p.sku, data)) continue;
    const that = Math.ceil(ROUND.daysPerWeek / p.batchesPerWeek - 1e-6);
    if (that > Math.max(1, Math.round(mi.sc.products[p.sku].productionIntervalDays))) doi[p.sku] = that;
  }
  if (!Object.keys(doi).length) return mi;
  return { ...mi, sc: { ...mi.sc, products: Object.fromEntries(Object.entries(mi.sc.products).map(([k, v]) => [k, { ...v, productionIntervalDays: doi[k as SkuKey] ?? v.productionIntervalDays }])) as Inputs['sc']['products'] } };
}

type FcRatio = Partial<Record<ComponentKey, number>>;
/** Chuỗi số lượng Ops ↔ Supply Chain với MỘT bộ hiệu chỉnh: sản lượng, giờ, tồn, hủy hàng. Trả số thô của model (chưa neo). */
function quantities(modelInputs: Inputs, data: Round0Data, cal: Calibration, est: Est, base: OpsResults, fcRatio: FcRatio): { mi: Inputs; opsRaw: OpsResults; scQty: ScResults } {
  let mi = modelInputs;
  let opsRaw = simulateOps(mi, data, cal, est, undefined, undefined, fcRatio);
  mi = realIntervals(mi, data, opsRaw);
  if (mi !== modelInputs) opsRaw = simulateOps(mi, data, cal, est, undefined, undefined, fcRatio);
  let scQty = simulateSupplyChain(mi, data, opsRaw, base);
  // Sản xuất bù hàng hủy (luật: hàng hết hạn → hủy + sản xuất lại). Obsolete (% nhu cầu) khác R0 → sản lượng × (1 + Δobsolete);
  // R0 đã nằm trong hệ số sản lượng/nhu cầu (prodFactor). Một vòng lặp điểm bất động; baseline: Δ = 0 → không đổi.
  // Luật sản lượng 26/12 (cal.extraUse) đọc thẳng % hủy mới (obsRatio), không dùng prodMult.
  const prodMult: Partial<Record<SkuKey, number>> = {};
  for (const p of scQty.products) prodMult[p.sku] = Math.max(0.5, 1 + (p.obsoleteEst - p.obsoleteR0));
  if (Object.values(prodMult).some((m) => Math.abs((m ?? 1) - 1) > 1e-9)) {
    const obsRatio: Partial<Record<SkuKey, number>> = {};
    for (const p of scQty.products) obsRatio[p.sku] = p.obsoleteR0 > 0 ? p.obsoleteEst / p.obsoleteR0 : 1;
    opsRaw = simulateOps(mi, data, cal, est, prodMult, obsRatio, fcRatio);
    scQty = simulateSupplyChain(mi, data, opsRaw, base);
  }
  return { mi, opsRaw, scQty };
}
/** Dual sourcing: mỗi đơn NCC phụ = 1 tuần nhu cầu KẾ HOẠCH [game] → cỡ đơn theo forecast NL (Antigravity R2 #6) */
const forecastRatios = (f: Results['forecast']): FcRatio => Object.fromEntries(f.components.map((c) => [c.key, c.ratio]));

const PLAYED_FREE = [...SL_ONLY_COEFFS, 'shelfLifeByCustomer'];
/** Bộ hiệu chỉnh theo số thật Round 1–3 (neoVong.ts), nhớ theo chữ ký hệ số; null = vòng thử hoặc đang tắt. */
const playedCache = new WeakMap<Round0Data, Map<Est, Map<string, PlayedRef>>>();
export function playedRef(data: Round0Data, est: Est = EST): PlayedRef | null {
  if (!neoVongOn(data)) return null;
  // Ba vòng đã chơi dưới luật THẬT của game (hạn dùng tính riêng từng khách, Round 3 xác nhận): công tắc shelfLifeByCustomer chỉ đổi dự đoán cho bộ mới, không đổi bộ hiệu chỉnh
  const sig = coeffsSignature(PLAYED_FREE), law = COEFFS.shelfLifeByCustomer as { value: number }, keep = law.value;
  let m = playedCache.get(data);
  if (!m) { m = new Map(); playedCache.set(data, m); }
  let ms = m.get(est);
  if (!ms) { ms = new Map(); m.set(est, ms); }
  let b = ms.get(sig);
  if (!b) {
    law.value = 1;
    try {
      const base = baseOps(data, est);
      b = buildPlayedRef(data, getCalibration(data), (decisions, cal) => {
        const inputs = applyVmi(decisions, data), { modelInputs, ...forecast } = forecastEffect(inputs, data);
        const q = quantities(modelInputs, data, cal, est, base, forecastRatios(forecast));
        return { opsRaw: q.opsRaw, sc: q.scQty, sales: simulateSales(data, q.scQty, inputs) };
      });
    } finally { law.value = keep; }
    ms.set(sig, b);
  }
  return b;
}

/** `neoOn` = mức giao theo mốc Round 2 (neoRef); tắt khi đang dựng chính mốc đó. */
function run(decisions: Inputs, data: Round0Data, est: Est, neoOn: boolean): Results {
  // R3 VMI khách: game tự đặt deadline 14.00 + Pallet → mọi phòng dùng điều khoản đó. Không bật → đúng `decisions`.
  const inputs = applyVmi(decisions, data);
  const cal = getCalibration(data);
  const base = baseOps(data, est);
  // R2: ô forecast (Sales) → SS / lot size hiệu dụng cho SC + Ops (SS, lot tính theo tuần FORECAST). Không lệch → mi = inputs.
  const { modelInputs, ...forecast } = forecastEffect(inputs, data);
  const fcRatio = forecastRatios(forecast);
  // 26/12 (vòng chính thức, ASSUMPTIONS 71–77): bộ quyết định gần cách chơi Round 1–3 → chuỗi hiệu chỉnh theo số thật ba vòng đó (w = 1); bộ Round 0 (đạt kế hoạch 74%) → chuỗi
  // neo Round 0 (w = 0), đúng từng số của sheet; ở giữa thì trộn
  const played = playedRef(data, est), qB = played && quantities(modelInputs, data, played.cal, est, base, fcRatio);
  const opsB = played && qB && anchorPlayed(qB.opsRaw, played.out, cal.flexProductivity);
  let w = opsB && playedSure(opsB.line.planAdherence) ? 1 : 0;
  let q = qB!, ops = opsB!;
  if (w < 1) {
    q = quantities(modelInputs, data, cal, est, base, fcRatio);
    // Số hiển thị neo vào số đề bài: R0 + (mô hình − mô hình baseline)
    ops = anchorOps(q.opsRaw, base, data, cal.flexProductivity);
    w = opsB ? playedWeight(ops.line.planAdherence) : 0;
    if (qB && opsB && w > 0) { q = { mi: w >= 0.5 ? qB.mi : q.mi, opsRaw: blend(q.opsRaw, qB.opsRaw, w), scQty: blend(q.scQty, qB.scQty, w) }; ops = blend(ops, opsB, w); }
  }
  const { mi, opsRaw } = q;
  let scQty = q.scQty;
  const distK = played && w > 0 ? Object.fromEntries(Object.entries(played.out.distribution).map(([c, k]) => [c, 1 + w * ((k[inputs.sales.customers[c]?.tradeUnit] ?? 1) - 1)])) : undefined;
  // Bảng SC hiện ô QUYẾT ĐỊNH (tuần forecast), không phải SS / lot hiệu dụng (xem results.forecast)
  if (forecast.active) scQty = {
    ...scQty,
    products: scQty.products.map((p) => ({ ...p, safetyStockWeeks: inputs.sc.products[p.sku].safetyStockWeeks })),
    components: scQty.components.map((c) => ({ ...c, safetyStockWeeks: inputs.sc.components[c.key].safetyStockWeeks, lotSizeWeeks: inputs.sc.components[c.key].lotSizeWeeks })),
  };
  // M3 Sales: service level TP → penalty → realized revenue. Vòng chính thức: mức giao neo Round 2 (neoR2.ts), bản thận trọng nhận nửa phần cải thiện
  const ref = neoOn ? neoRef(data, est) : null;
  const neo = ref ? slNeo(data, inputs, mi, ops, ref) : null, neoCons = ref ? slNeo(data, inputs, mi, ops, ref, true) : null;
  const sales = simulateSales(data, scQty, inputs, undefined, neo, distK);
  const rev = sales.realizedRevenue;
  const rev0 = data.finance.totals.realizedRevenue;
  const supOf = (i: Inputs) => Object.fromEntries(COMPONENTS.map((c) => [c, activeSupplier(i, data, c)])) as Record<ComponentKey, ActiveSupplier>;
  // R2 dual sourcing: NCC phụ + số đơn của nó (từ rủi ro thiếu NL trong model Ops/SC)
  const sec = secondarySuppliers(inputs, data);
  const dual = Object.fromEntries(Object.entries(sec).map(([c, s2]) => [c, { sup: s2!, ordersPerRound: opsRaw.scLink.risk[c as ComponentKey].dual?.ordersPerRound ?? 0, forecastRatio: fcRatio[c as ComponentKey] ?? 1 }]));
  const purchasing = simulatePurchasing(data, supOf(inputs), opsRaw.components, supOf(baselineInputs(data)), base.components, rev, rev0, dual, storageData(inputs, data));
  const r3 = data.newOptionsR3, nOn = (m?: Partial<Record<ComponentKey, boolean>>) => COMPONENTS.filter((c) => m?.[c]).length;
  purchasing.vmiFee = nOn(inputs.purchasing.vmi) * (r3?.vmiSupplier.feePerYear ?? 0) * ROUND.annualToRound;
  purchasing.supplierDevelopmentFee = nOn(inputs.purchasing.supplierDevelopment) * (r3?.supplierDevelopment.feePerYear ?? 0) * ROUND.annualToRound;
  // Định giá lại tồn theo giá mua mới (R1: PET Philyp rẻ hơn Trio → tồn NL, Interest components, tồn TP, start-up loss giảm)
  const priceOf = (p: typeof purchasing) => Object.fromEntries(p.components.map((c) => [c.key, c.pricePaid])) as Record<ComponentKey, number>;
  // Giá vốn TP còn theo chi phí sản xuất / đv nhu cầu (ca, tăng ca, thuê ngoài, máy trộn…) so với R0 — game định giá tồn TP theo giá vốn
  const prodCost = simulateFinance(data, ops).rows.find((r) => r.id === 't-prod')!.value;
  const demandUnits = (o: typeof opsRaw) => o.production.reduce((s, p) => s + p.demandUnits, 0);
  const prodR0 = data.finance.totals.productionCosts, dBase = demandUnits(base), dNow = demandUnits(opsRaw);
  const pcr = prodR0 > 0 && dNow > 0 && dBase > 0 ? (prodCost / dNow) / (prodR0 / dBase) : 1;
  const prodCostRatio = Math.abs(pcr - 1) < 1e-9 ? 1 : pcr;
  const { sc: scOld, lossRatio } = repriceStock(scQty, data, priceOf(purchasing), priceOf(basePurchasing(data, est)), unitCostBySku(data), prodCostRatio);
  const skuLoss = (o: typeof ops) => o.production.reduce((s, p) => s + p.startupLossEur * (lossRatio[p.sku] ?? 1), 0);
  if (Object.values(lossRatio).some((r) => Math.abs(r - 1) > 1e-12)) {
    ops.line = { ...ops.line, startupLossEur: ops.line.startupLossEur * (skuLoss(opsRaw) / Math.max(1e-9, opsRaw.line.startupLossEur)) };
    // Từng dây chuyền cùng định giá lại theo SKU của nó (Antigravity R2 #9: trước chỉ sửa tổng → lines[0] lệch +11,5% so với tổng)
    const lineRatio = (skus: SkuKey[]) => {
      const ps = opsRaw.production.filter((p) => skus.includes(p.sku));
      const raw = ps.reduce((s, p) => s + p.startupLossEur, 0);
      return raw > 1e-9 ? ps.reduce((s, p) => s + p.startupLossEur * (lossRatio[p.sku] ?? 1), 0) / raw : 1;
    };
    ops.lines = ops.lines.length === 1 ? [{ ...ops.lines[0], startupLossEur: ops.line.startupLossEur }]
      : ops.lines.map((l) => ({ ...l, startupLossEur: l.startupLossEur * lineRatio(l.skus) }));
  }
  const sc = scWithNeo(scOld, neo, neoCons);
  const finance = simulateFinance(data, ops, sc, purchasing, sales);
  // V1 "thận trọng": SL = min(phương án B, C) từng SKU → doanh thu thấp hơn hoặc bằng; chỉ doanh thu đổi (Investment giữ nguyên)
  const salesCons = simulateSales(data, { ...scOld, products: scOld.products.map((p) => ({ ...p, slPiecesEst: p.slPiecesEstCons, sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: p.slOrderLinesEstCons } } })) }, inputs, undefined, neoCons, distK);
  const opCons = finance.operatingProfit - (sales.realizedRevenue - salesCons.realizedRevenue);
  const conservative = { sales: salesCons, realizedRevenue: salesCons.realizedRevenue, operatingProfit: opCons, roi: opCons / finance.investment };
  return { ops, opsRaw, sc, purchasing, sales, finance, conservative, forecast, neo };
}
