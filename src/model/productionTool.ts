// Production interval tool của game (Round 2, miễn phí, chỉ tính thử): TÁI TẠO đúng công thức của tool [game tool].
// Kiểm: khớp 103 dòng R2_Ops_interval_thu + 55 dòng R2_Ops_day_chuyen_thu (tests/production-tool.test.ts):
//   chạy            = Σ forecast (lít / tuần) ÷ tốc độ dây chuyền (× 1,1 nếu Increase speed)
//   formula changeover = Σ (5 ÷ interval ngày) × giờ formula changeover
//   size changeover    = 2 × 5 ÷ max(interval nhỏ nhất của 1L, interval nhỏ nhất của PET) × giờ size changeover
//                        (= 0 khi dây chuyền chỉ chạy 1 loại bao bì)
//   SMED: giờ changeover ÷ 1,3 (tool: tắt SMED 6,0 + 2,9 → 7,7 + 3,8); PM / training: tool không đổi.
//   utilization = (chạy + formula + size) ÷ giờ ca.
// LƯU Ý: đây là SỐ TOOL, không phải số game thật. Kết quả thật 5 round (trial R0 / R1 / R2, chính thức R0 / R1) cho thấy
// changeover thật ≈ 0,96–1,22 × tool, và khớp model (neo R0) hơn tool → model KHÔNG đổi theo tool (ASSUMPTIONS mục 50).
// SKU chạy một mình trên dây chuyền: tool chưa có dòng nào để kiểm → tính 0 changeover (như model).
import type { Round0Data, SkuKey } from '../data/types';
import { lineOfSku, lineSettings } from './machines';
import { BOTTLING } from './rules';
import { SKUS } from './sales';
import type { Inputs } from './types';

/** Tool: SMED làm giờ changeover ÷ 1,3 [game tool]. Model dùng hệ số khác (×0,7, hiệu chỉnh theo kết quả thật). */
export const TOOL_SMED_DIVISOR = 1.3;
const DAYS_PER_WEEK = 5;

export interface ToolItem { sku: SkuKey; packaging: 'Pack' | 'PET'; litersPerWeek: number; intervalDays: number }
export interface ToolLineSpec { speedLph: number; formulaChangeoverH: number; sizeChangeoverH: number }
export interface ToolLineResult {
  name: string; skus: SkuKey[]; shifts: number;
  runH: number; formulaChangeoverH: number; sizeChangeoverH: number; totalH: number; utilization: number;
}

/** Số tool của 1 dây chuyền. */
export function productionToolLine(items: ToolItem[], line: ToolLineSpec, s: { smed: boolean; increaseSpeed: boolean; shifts: number }): Omit<ToolLineResult, 'name' | 'skus' | 'shifts'> {
  const act = items.filter((i) => i.litersPerWeek > 0 && i.intervalDays > 0);
  const speed = line.speedLph * (s.increaseSpeed ? 1 + BOTTLING.speedIncrease : 1);
  const runH = speed > 0 ? act.reduce((t, i) => t + i.litersPerWeek, 0) / speed : 0;
  const div = s.smed ? TOOL_SMED_DIVISOR : 1;
  const formulaChangeoverH = act.length > 1 ? (act.reduce((t, i) => t + DAYS_PER_WEEK / i.intervalDays, 0) * line.formulaChangeoverH) / div : 0;
  const minP = (pk: 'Pack' | 'PET') => Math.min(...act.filter((i) => i.packaging === pk).map((i) => i.intervalDays));
  const both = act.some((i) => i.packaging === 'Pack') && act.some((i) => i.packaging === 'PET');
  const sizeChangeoverH = both ? (2 * (DAYS_PER_WEEK / Math.max(minP('Pack'), minP('PET'))) * line.sizeChangeoverH) / div : 0;
  const totalH = runH + formulaChangeoverH + sizeChangeoverH;
  const C = BOTTLING.shiftHours[s.shifts] ?? 0;
  return { runH, formulaChangeoverH, sizeChangeoverH, totalH, utilization: C > 0 ? totalH / C : 0 };
}

/** Số tool cho bộ quyết định đang xem, từng dây chuyền. `units` = forecast (đv / tuần) từng SKU; SKU không sản xuất (cat.mgmt bỏ hẳn) = 0. */
export function productionTool(inputs: Inputs, data: Round0Data, units: Partial<Record<SkuKey, number>>): ToolLineResult[] {
  return lineSettings(inputs.ops, data).map((ls) => {
    const spec = data.ops.lines.find((l) => l.name === ls.name);
    const items: ToolItem[] = SKUS.filter((s) => lineOfSku(inputs.ops, s, data) === ls.name).map((s) => {
      const p = data.products.find((x) => x.key === s)!;
      return { sku: s, packaging: p.packaging, litersPerWeek: Math.max(0, units[s] ?? 0) * p.litersPerUnit, intervalDays: Math.max(1, Math.round(inputs.sc.products[s].productionIntervalDays)) };
    });
    const r = spec
      ? productionToolLine(items, spec, ls)
      : { runH: NaN, formulaChangeoverH: NaN, sizeChangeoverH: NaN, totalH: NaN, utilization: NaN };
    return { name: ls.name, skus: items.filter((i) => i.litersPerWeek > 0).map((i) => i.sku), shifts: ls.shifts, ...r };
  });
}
