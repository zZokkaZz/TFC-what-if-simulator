import type { ComponentKey, Round0Data, SkuKey } from '../data/types';
import type { Inputs } from './types';
import { defaultTerms } from './purchasing';
import { baselineOrderMgmt, baselineSalesTerms } from './sales';

/** Bộ quyết định Round 0 (baseline) đọc từ dữ liệu. */
export function baselineInputs(data: Round0Data): Inputs {
  const d = data.ops.decisions;
  return {
    ops: {
      rmInspection: { ...d.rmInspection },
      rmPalletLocations: d.rmPalletLocations,
      rmFte: d.rmFte,
      intakeDays: d.intakeDays,
      mixer: d.mixer,
      preventiveMaintenance: d.preventiveMaintenance,
      breakdownTraining: d.breakdownTraining,
      bottlingLine: d.bottlingLine,
      shifts: d.shifts,
      smed: d.smed,
      increaseSpeed: d.increaseSpeed,
      fgPalletLocations: d.fgPalletLocations,
      fgFte: d.fgFte,
      // Round 2: máy thêm + gán SKU (rỗng = 1 dây chuyền + 1 máy trộn cho cả 6 SKU, như R0 / R1)
      extraLines: [],
      extraMixers: [],
      skuLine: {},
      skuMixer: {},
      // Round 3 chính thức: mặc định tắt hết (bộ dữ liệu không mở → không có ô)
      ...(data.newOptionsR3 ? { inflatePet: false, outsourceFg: 'None', mccPartner: '' } : {}),
    },
    sc: {
      components: Object.fromEntries(data.supplyChain.components.map((c) => [c.component, { safetyStockWeeks: c.safetyStockWeeks, lotSizeWeeks: c.lotSizeWeeks }])) as Inputs['sc']['components'],
      products: Object.fromEntries(data.supplyChain.products.map((p) => [p.sku, { productionIntervalDays: p.productionIntervalDays, safetyStockWeeks: p.safetyStockWeeks }])) as Record<SkuKey, { productionIntervalDays: number; safetyStockWeeks: number }>,
      frozenPeriodWeeks: data.supplyChain.frozenPeriodWeeks,
    },
    purchasing: {
      suppliers: Object.fromEntries(data.purchasing.contracts.map((c) => [c.component, c.supplier])) as Record<ComponentKey, string>,
      terms: Object.fromEntries(data.purchasing.contracts.map((c) => [c.component, defaultTerms(data, c.component, c.supplier)])) as Inputs['purchasing']['terms'],
      secondary: {},
      ...(data.newOptionsR3 ? { vmi: {}, supplierDevelopment: {} } : {}),
    },
    // forecastPct: 0% = forecast đúng nhu cầu baseline (R0, R1: game tự forecast; R2: ô Sales > forecasting, R2_Sales_forecasting)
    sales: { customers: baselineSalesTerms(data), ...baselineOrderMgmt(data), forecastPct: Object.fromEntries(data.products.map((p) => [p.key, 0])) as Record<SkuKey, number>, catMgmtOff: [] },
  };
}
