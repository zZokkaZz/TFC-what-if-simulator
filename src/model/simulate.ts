// Điểm vào duy nhất của model: simulate(inputs, data, est?) → results. Hàm thuần.
import type { Round0Data } from '../data/types';
import type { Inputs, Results } from './types';
import { calibrate, type Calibration } from './calibration';
import { EST, type Est } from './assumptions';
import { simulateOps } from './ops';
import { simulateFinance } from './finance';
import { repriceStock, simulateSupplyChain } from './supplyChain';
import { simulateSales, unitCostBySku } from './sales';
import { baselineInputs } from './baseline';
import { anchorOps } from './anchor';
import { activeSupplier, COMPONENTS, simulatePurchasing, type ActiveSupplier } from './purchasing';
import type { ComponentKey, SkuKey } from '../data/types';

export { baselineInputs } from './baseline';

const calCache = new WeakMap<Round0Data, Calibration>();
export function getCalibration(data: Round0Data): Calibration {
  let c = calCache.get(data);
  if (!c) { c = calibrate(data); calCache.set(data, c); }
  return c;
}

/** `est`: bộ giả định ước lượng (mặc định EST). Truyền cùng một object để dùng cache baseline. */
const baseOpsCache = new WeakMap<Round0Data, Map<Est, ReturnType<typeof simulateOps>>>();
function baseOps(data: Round0Data, est: Est) {
  let m = baseOpsCache.get(data);
  if (!m) { m = new Map(); baseOpsCache.set(data, m); }
  let b = m.get(est);
  if (!b) { b = simulateOps(baselineInputs(data), data, getCalibration(data), est); m.set(est, b); }
  return b;
}

const basePurCache = new WeakMap<Round0Data, Map<Est, ReturnType<typeof simulatePurchasing>>>();
function basePurchasing(data: Round0Data, est: Est) {
  let m = basePurCache.get(data);
  if (!m) { m = new Map(); basePurCache.set(data, m); }
  let b = m.get(est);
  if (!b) {
    const bi = baselineInputs(data), bo = baseOps(data, est);
    const sup = Object.fromEntries(COMPONENTS.map((c) => [c, activeSupplier(bi, data, c)])) as Record<ComponentKey, ActiveSupplier>;
    b = simulatePurchasing(data, sup, bo.components, sup, bo.components, data.finance.totals.realizedRevenue, data.finance.totals.realizedRevenue);
    m.set(est, b);
  }
  return b;
}

export function simulate(inputs: Inputs, data: Round0Data, est: Est = EST): Results {
  const cal = getCalibration(data);
  const base = baseOps(data, est);
  let opsRaw = simulateOps(inputs, data, cal, est);
  let scQty = simulateSupplyChain(inputs, data, opsRaw, base);
  // Sản xuất bù hàng hủy (luật: hàng hết hạn → hủy + sản xuất lại). Obsolete (% nhu cầu) khác R0 → sản lượng × (1 + Δobsolete);
  // R0 đã nằm trong hệ số sản lượng/nhu cầu (prodFactor). Một vòng lặp điểm bất động; baseline: Δ = 0 → không đổi.
  const prodMult: Partial<Record<SkuKey, number>> = {};
  for (const p of scQty.products) prodMult[p.sku] = Math.max(0.5, 1 + (p.obsoleteEst - p.obsoleteR0));
  if (Object.values(prodMult).some((m) => Math.abs((m ?? 1) - 1) > 1e-9)) {
    opsRaw = simulateOps(inputs, data, cal, est, prodMult);
    scQty = simulateSupplyChain(inputs, data, opsRaw, base);
  }
  // Số hiển thị neo vào số đề bài: R0 + (mô hình − mô hình baseline)
  const ops = anchorOps(opsRaw, base, data);
  // M3 Sales: service level TP → penalty → realized revenue
  const sales = simulateSales(data, scQty, inputs);
  const rev = sales.realizedRevenue;
  const rev0 = data.finance.totals.realizedRevenue;
  const supOf = (i: Inputs) => Object.fromEntries(COMPONENTS.map((c) => [c, activeSupplier(i, data, c)])) as Record<ComponentKey, ActiveSupplier>;
  const purchasing = simulatePurchasing(data, supOf(inputs), opsRaw.components, supOf(baselineInputs(data)), base.components, rev, rev0);
  // Định giá lại tồn theo giá mua mới (R1: PET Philyp rẻ hơn Trio → tồn NL, Interest components, tồn TP, start-up loss giảm)
  const priceOf = (p: typeof purchasing) => Object.fromEntries(p.components.map((c) => [c.key, c.pricePaid])) as Record<ComponentKey, number>;
  const { sc, materialRatio } = repriceStock(scQty, data, priceOf(purchasing), priceOf(basePurchasing(data, est)), unitCostBySku(data));
  const skuLoss = (o: typeof ops) => o.production.reduce((s, p) => s + p.startupLossEur * (materialRatio[p.sku] ?? 1), 0);
  if (Object.values(materialRatio).some((r) => Math.abs(r - 1) > 1e-12)) ops.line = { ...ops.line, startupLossEur: ops.line.startupLossEur * (skuLoss(opsRaw) / Math.max(1e-9, opsRaw.line.startupLossEur)) };
  const finance = simulateFinance(data, ops, sc, purchasing, sales);
  // V1 "thận trọng": SL = min(phương án B, C) từng SKU → doanh thu thấp hơn hoặc bằng; chỉ doanh thu đổi (Investment giữ nguyên)
  const salesCons = simulateSales(data, { ...sc, products: sc.products.map((p) => ({ ...p, slPiecesEst: p.slPiecesEstCons, sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: p.slOrderLinesEstCons } } })) }, inputs);
  const opCons = finance.operatingProfit - (sales.realizedRevenue - salesCons.realizedRevenue);
  const conservative = { sales: salesCons, realizedRevenue: salesCons.realizedRevenue, operatingProfit: opCons, roi: opCons / finance.investment };
  return { ops, opsRaw, sc, purchasing, sales, finance, conservative };
}
