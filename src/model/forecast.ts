// Round 2 chính thức — ô Forecasting (Sales > forecasting).
//
// Luật game [R2_Sales_forecasting, R2_SC_moi, R2_Sales_ket_luan_thu, R2_Sales_forecast_thu]:
//  - Forecast = Weekly demand (TB round trước, làm tròn trăm) × (1 + %), bước 5%, thấp nhất −100%.
//  - Safety stock và lot size của SC tính theo TUẦN FORECAST. Production interval tool lấy Demand = forecast
//    (đội thử: forecast +10% cả 6 SKU → run time tool 90,7 → 99,8 giờ, stock costs 57.706 → 63.476).
//  - Game KHÔNG tự đổi forecast khi promotion / category management đổi nhu cầu.
//  - Info Center: bias dương → tồn thừa, hủy; bias âm → thiếu hàng.
//
// Mô hình [ƯỚC LƯỢNG — game không công bố cách lập kế hoạch]:
//  - r = forecast ÷ nhu cầu model. 0% = đúng nhu cầu baseline của model (Weekly demand game lệch nhu cầu R0 của model ≤ 0,25%,
//    do làm tròn trăm). 0% và nhu cầu không đổi → r = 1 → không đổi số nào (baseline giữ đúng sheet).
//  - TP: kế hoạch "đưa tồn lên mức" SS × F + F × (interval + frozen). Nhu cầu thật D ≠ F → tồn lúc thấp nhất
//    = SS × F − (D − F) × (interval + frozen). Quy ra tuần nhu cầu thật:
//        SS hiệu dụng = SS × r − (1 − r) × (interval + frozen R0) × COEFFS.forecastBiasWindow (= 1),  chặn dưới −½ interval.
//    Sản lượng vẫn theo nhu cầu thật (kế hoạch tự bù tồn) → giờ dây chuyền KHÔNG đổi theo forecast
//    (khác tool: tool coi Demand = forecast).
//  - NL: forecast NL = Σ BOM × forecast SKU; SS và lot size NL tính theo tuần forecast NL → × r_NL.
//  - Frozen: ô frozen period chưa mô hình (luôn R0, như productRisk) → dùng frozen R0.
// Bộ dữ liệu không có màn hình forecasting (trial, official trước R2) → game tự forecast theo nhu cầu → r = 1.
import type { ComponentKey, Round0Data, SkuKey } from '../data/types';
import type { Inputs } from './types';
import { demandBySku, SKUS } from './sales';
import { COMPONENTS } from './purchasing';
import { ROUND } from './rules';
import { COEFFS } from './assumptions';

export const FORECAST_STEP = 0.05;
/** Chặn dưới lot size NL hiệu dụng (forecast −100% → lot 0 → số lần giao vô hạn). */
const MIN_LOT_WEEKS = 0.1;

export interface ForecastSku {
  sku: SkuKey;
  /** Ô game, tỷ lệ (0,05 = +5%) */
  pct: number;
  /** Weekly demand [game, R2_Sales_forecasting]; null = bộ dữ liệu không có */
  weeklyDemand: number | null;
  /** Forecast = Weekly demand × (1 + %) [tính theo luật game] */
  forecast: number | null;
  /** Nhu cầu/tuần model (sau promotion) */
  demand: number;
  /** Nhu cầu/tuần baseline của model (0% forecast) */
  demandBase: number;
  /** forecast ÷ nhu cầu model */
  ratio: number;
  ssDecision: number;
  ssEffective: number;
  /** % forecast (bước 5%) gần nhất để forecast ≈ nhu cầu model */
  suggestPct: number;
}

export interface ForecastComponent { key: ComponentKey; ratio: number; ssDecision: number; ssEffective: number; lotDecision: number; lotEffective: number }

export interface ForecastEffect {
  /** true = bộ dữ liệu có ô forecast (official R2) */
  enabled: boolean;
  /** true = có SKU / NL lệch (r ≠ 1) → số SC / Ops tính với SS, lot hiệu dụng */
  active: boolean;
  products: ForecastSku[];
  components: ForecastComponent[];
}

const EPS = 1e-12;
const roundStep = (x: number) => Math.round(x / FORECAST_STEP) * FORECAST_STEP;

/** Ảnh hưởng của ô forecast + bộ quyết định dùng cho model SC / Ops (SS, lot size hiệu dụng). Không lệch → trả đúng `inputs`. */
export function forecastEffect(inputs: Inputs, data: Round0Data): ForecastEffect & { modelInputs: Inputs } {
  const enabled = !!data.forecasting?.length;
  const d0 = demandBySku(data), d = demandBySku(data, inputs);
  const frozen = data.supplyChain.frozenPeriodWeeks;
  const products: ForecastSku[] = SKUS.filter((s) => s in inputs.sc.products).map((sku) => {
    const pct = enabled ? inputs.sales.forecastPct?.[sku] ?? 0 : 0;
    const wd = data.forecasting?.find((f) => f.sku === sku)?.weeklyDemand ?? null;
    const ratio = enabled && d[sku] > 0 ? ((1 + pct) * d0[sku]) / d[sku] : 1;
    const dec = inputs.sc.products[sku];
    const P = dec.productionIntervalDays / ROUND.daysPerWeek;
    const ssEffective = Math.abs(ratio - 1) < EPS ? dec.safetyStockWeeks : Math.max(-P / 2, dec.safetyStockWeeks * ratio - (1 - ratio) * (P + frozen) * COEFFS.forecastBiasWindow.value);
    return {
      sku, pct, weeklyDemand: wd, forecast: wd === null ? null : wd * (1 + pct), demand: d[sku], demandBase: d0[sku], ratio,
      ssDecision: dec.safetyStockWeeks, ssEffective, suggestPct: d0[sku] > 0 ? roundStep(d[sku] / d0[sku] - 1) : 0,
    };
  });
  const rOf = Object.fromEntries(products.map((p) => [p.sku, p])) as Record<SkuKey, ForecastSku>;
  const components: ForecastComponent[] = COMPONENTS.map((c) => {
    let f = 0, u = 0;
    for (const p of data.products) {
      const x = rOf[p.key];
      // SKU bị bỏ với mọi khách (cat.mgmt): dòng SKU biến mất ở SC / Ops → forecast của nó không còn kéo NL (R2_Sales_catmgmt_thu)
      if (!x || x.demand <= 0) continue;
      f += p.bom[c] * x.demandBase * (1 + x.pct);
      u += p.bom[c] * x.demand;
    }
    const ratio = enabled && u > 0 ? f / u : 1;
    const dec = inputs.sc.components[c];
    const same = Math.abs(ratio - 1) < EPS;
    return { key: c, ratio, ssDecision: dec.safetyStockWeeks, ssEffective: same ? dec.safetyStockWeeks : dec.safetyStockWeeks * ratio, lotDecision: dec.lotSizeWeeks, lotEffective: same ? dec.lotSizeWeeks : Math.max(MIN_LOT_WEEKS, dec.lotSizeWeeks * ratio) };
  });
  const active = products.some((p) => Math.abs(p.ratio - 1) >= EPS) || components.some((c) => Math.abs(c.ratio - 1) >= EPS);
  if (!active) return { enabled, active, products, components, modelInputs: inputs };
  const modelInputs: Inputs = {
    ...inputs,
    sc: {
      ...inputs.sc,
      products: Object.fromEntries(Object.entries(inputs.sc.products).map(([k, v]) => [k, { ...v, safetyStockWeeks: rOf[k as SkuKey]?.ssEffective ?? v.safetyStockWeeks }])) as Inputs['sc']['products'],
      components: Object.fromEntries(components.map((c) => [c.key, { safetyStockWeeks: c.ssEffective, lotSizeWeeks: c.lotEffective }])) as Inputs['sc']['components'],
    },
  };
  return { enabled, active, products, components, modelInputs };
}
