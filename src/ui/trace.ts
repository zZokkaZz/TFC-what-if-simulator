// Truy vết nguyên nhân: chỉ số nào phụ thuộc quyết định nào. Khi một quyết định khác baseline,
// ô kết quả liên quan hiện nhãn "← do Ops đổi số ca".
import type { Inputs } from '../model/types';

export type Dept = 'Ops' | 'SC' | 'Purchasing' | 'Sales';

const LABELS: [RegExp, Dept, string][] = [
  [/^ops\.shifts$/, 'Ops', 'số ca'],
  [/^ops\.smed$/, 'Ops', 'SMED'],
  [/^ops\.increaseSpeed$/, 'Ops', 'increase speed'],
  [/^ops\.preventiveMaintenance$/, 'Ops', 'bảo trì'],
  [/^ops\.breakdownTraining$/, 'Ops', 'training'],
  [/^ops\.bottlingLine$/, 'Ops', 'dây chuyền'],
  [/^ops\.mixer$/, 'Ops', 'máy trộn'],
  [/^ops\.rmInspection\./, 'Ops', 'RM inspection'],
  [/^ops\.rmPalletLocations$/, 'Ops', 'pallet kho NL'],
  [/^ops\.rmFte$/, 'Ops', 'FTE kho NL'],
  [/^ops\.intakeDays$/, 'Ops', 'intake time'],
  [/^ops\.fgPalletLocations$/, 'Ops', 'pallet kho TP'],
  [/^ops\.fgFte$/, 'Ops', 'FTE kho TP'],
  [/^sc\.components\..*\.lotSizeWeeks$/, 'SC', 'lot size NL'],
  [/^sc\.components\..*\.safetyStockWeeks$/, 'SC', 'safety stock NL'],
  [/^sc\.products\..*\.productionIntervalDays$/, 'SC', 'production interval'],
  [/^sc\.products\..*\.safetyStockWeeks$/, 'SC', 'safety stock TP'],
  [/^sc\.frozenPeriodWeeks$/, 'SC', 'frozen period'],
  [/^purchasing\.suppliers\./, 'Purchasing', 'NCC'],
  [/^purchasing\.terms\..*\.transport$/, 'Purchasing', 'vận chuyển'],
  [/^purchasing\.terms\..*\.tradeUnit$/, 'Purchasing', 'trade unit NL'],
  [/^purchasing\.terms\..*\.quality$/, 'Purchasing', 'quality NL'],
  [/^purchasing\.terms\..*\.deliveryWindow$/, 'Purchasing', 'delivery window'],
  [/^purchasing\.terms\..*\.paymentTermWeeks$/, 'Purchasing', 'payment term NCC'],
  [/^purchasing\.terms\..*\.agreedReliability$/, 'Purchasing', 'reliability cam kết'],
  [/^purchasing\.terms\..*\.ciGame$/, 'Purchasing', 'CI game'],
  [/^purchasing\.terms\..*\.reliabilityActual$/, 'Purchasing', 'reliability thực tế'],
  [/^purchasing\.terms\..*\.rejectionActual$/, 'Purchasing', 'rejection thực tế'],
  [/^sales\.customers\..*\.tradeUnit$/, 'Sales', 'trade unit khách'],
  [/^sales\.customers\..*\.orderDeadline$/, 'Sales', 'order deadline'],
  [/^sales\.customers\..*\.ciGame$/, 'Sales', 'CI game khách'],
  [/^sales\.customers\..*\.serviceLevelType$/, 'Sales', 'SL type'],
  [/^sales\.customers\..*\.serviceLevel$/, 'Sales', 'SL hứa'],
  [/^sales\.customers\..*\.shelfLife$/, 'Sales', 'shelf life'],
  [/^sales\.customers\..*\.paymentTermWeeks$/, 'Sales', 'payment term khách'],
  [/^sales\.customers\..*\.promotionalPressure$/, 'Sales', 'promotion'],
  [/^sales\.customers\..*\.promotionHorizon$/, 'Sales', 'promotion horizon'],
  [/^sales\.shortageRule$/, 'Sales', 'shortage rule'],
  [/^sales\.customerPriority\./, 'Sales', 'thứ tự ưu tiên khách'],
  [/^sales\.forecastPct\./, 'Sales', 'forecast'],
  // Round 2
  [/^ops\.extraLines\./, 'Ops', 'dây chuyền thêm'],
  [/^ops\.extraMixers\./, 'Ops', 'máy trộn thêm'],
  [/^ops\.skuLine\./, 'Ops', 'gán SKU → dây chuyền'],
  [/^ops\.skuMixer\./, 'Ops', 'gán SKU → máy trộn'],
  [/^sales\.catMgmtOff\./, 'Sales', 'category management'],
  [/^purchasing\.secondary\./, 'Purchasing', 'NCC phụ (dual sourcing)'],
  // Round 3
  [/^ops\.inflatePet$/, 'Ops', 'tự thổi chai PET'],
  [/^ops\.(outsourceFg|mccPartner)$/, 'Ops', 'thuê ngoài kho TP'],
  [/^purchasing\.vmi\./, 'Purchasing', 'VMI với NCC'],
  [/^purchasing\.supplierDevelopment\./, 'Purchasing', 'supplier development'],
  [/^sales\.customers\..*\.vmi$/, 'Sales', 'VMI với khách'],
];

const INTERVAL = /^sc\.products\..*\.productionIntervalDays$/;
/** R2: nhiều dây chuyền / máy trộn + gán SKU (Ops), category management (Sales — nhu cầu như promotion) */
const MULTI = /^ops\.(extraLines|extraMixers|skuLine|skuMixer)\./;
const CAT = /^sales\.catMgmtOff\./;
const LINE_BASE = [/^ops\.bottlingLine$/, /^ops\.increaseSpeed$/, /^ops\.mixer$/, INTERVAL, /^sales\.customers\..*\.promotionalPressure$/, MULTI, CAT];
const PUR = /^purchasing\./;
const PUR_QUALITY = /^purchasing\.(suppliers\.(Pack|PET)|terms\.(Pack|PET)\.quality)$/;
const BREAKDOWN = [...LINE_BASE, /^ops\.preventiveMaintenance$/, /^ops\.breakdownTraining$/, /^ops\.rmInspection\.(Pack|PET)$/, PUR_QUALITY];
const LINE_ALL = [...BREAKDOWN, /^ops\.smed$/, /^ops\.shifts$/];
const INFLATE = /^ops\.inflatePet$/, OUTFG = /^ops\.(outsourceFg|mccPartner)$/;
const RM_STOCK = [INFLATE, /^ops\.rmPalletLocations$/, /^sc\.components\./, PUR, /^ops\.mixer$/, /^sales\.customers\..*\.promotionalPressure$/, /^sales\.forecastPct\./, MULTI, CAT];
const RM_HOURS = [...RM_STOCK, /^ops\.rmInspection\./, /^ops\.intakeDays$/, INTERVAL];
const FG_STOCK = [OUTFG, /^ops\.fgPalletLocations$/, /^sc\.products\./, /^ops\.mixer$/, /^sales\.customers\..*\.(promotionalPressure|shelfLife)$/, /^sales\.forecastPct\./, MULTI, CAT];
const SALES_TU = /^sales\.customers\..*\.(tradeUnit|vmi)$/;
const SALES_CI = /^sales\.customers\./;
const SALES_PROMO = /^sales\.customers\..*\.promotionalPressure$/;
const SALES_SHELF = /^sales\.customers\..*\.shelfLife$/;
/** R2: forecast → SS / lot size hiệu dụng (SC) → tồn, availability NL, SL */
const FORECAST = /^sales\.forecastPct\./;

export const DRIVERS: Record<string, RegExp[]> = {
  run: LINE_BASE,
  changeover: [/^ops\.bottlingLine$/, /^ops\.smed$/, INTERVAL, MULTI, CAT],
  breakdown: BREAKDOWN,
  maintenance: [/^ops\.preventiveMaintenance$/],
  lineLoad: LINE_ALL,
  adherence: [...LINE_ALL, /^sc\.components\./, /^ops\.intakeDays$/, PUR, FORECAST],
  avail: [/^sc\.components\./, /^ops\.intakeDays$/, PUR, FORECAST],
  scStock: [/^sc\.(components|products)\./, /^ops\.mixer$/, PUR, SALES_PROMO, SALES_SHELF, FORECAST, MULTI, CAT],
  startup: [/^ops\.bottlingLine$/, /^ops\.increaseSpeed$/, INTERVAL, MULTI, CAT],
  mixer: [/^ops\.mixer$/, INTERVAL, MULTI, CAT],
  rmStock: RM_STOCK,
  rmHours: RM_HOURS,
  rmFlex: [...RM_HOURS, /^ops\.rmFte$/],
  fgStock: FG_STOCK,
  fgHours: [...FG_STOCK, INTERVAL, SALES_TU],
  fgFlex: [...FG_STOCK, INTERVAL, /^ops\.fgFte$/, SALES_TU],
  tank: [/^sc\.components\.(Orange|Mango|Vitamin C)/, /^purchasing\.(suppliers|terms)\.(Orange|Mango|Vitamin C)/, INTERVAL],
  // M3 Purchasing
  purchase: [PUR, INFLATE, /^sc\.components\./, /^ops\.mixer$/, INTERVAL, SALES_PROMO, MULTI, CAT],
  trips: [INFLATE, /^sc\.components\..*\.lotSizeWeeks$/, PUR, /^ops\.mixer$/, INTERVAL, CAT],
  // M3 Sales: SL dự kiến ← safety stock TP, interval (SC) + plan adherence (Ops, NL, NCC); frozen period chưa mô hình
  sales: [/^sc\.(components|products)\./, ...LINE_ALL, /^ops\.intakeDays$/, PUR, SALES_CI, FORECAST, CAT],
  // Sales mục 1: contract index khách ← điều khoản hợp đồng (ước lượng) hoặc CI game
  salesCi: [SALES_CI],
  payterm: [/^purchasing\.terms\..*\.paymentTermWeeks$/, PUR, /^sc\.components\./, /^sales\.customers\./],
};

function flatten(o: unknown, prefix = '', out: Record<string, unknown> = {}): Record<string, unknown> {
  if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
  else out[prefix] = o;
  return out;
}

export function changedPaths(base: Inputs, cur: Inputs): string[] {
  const a = flatten(base), b = flatten(cur);
  // Hợp khóa 2 phía: khóa có ở baseline mà bản hiện tại đã XÓA (bỏ dây chuyền thêm, bỏ NCC phụ, tick lại cat.mgmt…) cũng là thay đổi
  // (Antigravity R2 #16: trước chỉ duyệt khóa của bản hiện tại → sót 13/17 đường dẫn khi xóa khóa)
  return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]);
}

export interface Cause { dept: Dept; label: string }

export function causesFor(driverKey: string, changed: string[]): Cause[] {
  const pats = DRIVERS[driverKey] ?? [];
  const seen = new Set<string>();
  const out: Cause[] = [];
  for (const p of changed) {
    if (!pats.some((re) => re.test(p))) continue;
    const l = LABELS.find(([re]) => re.test(p));
    if (!l) continue;
    const key = `${l[1]}:${l[2]}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ dept: l[1], label: l[2] });
  }
  return out;
}

/** Nhãn dễ đọc cho một đường dẫn quyết định, vd "sc.components.PET.lotSizeWeeks" → "lot size NL (PET)". */
const LINE_FIELD: Record<string, string> = { name: 'tên máy', shifts: 'số ca', smed: 'SMED', increaseSpeed: 'increase speed' };

export function describePath(path: string): { dept: Dept; label: string } {
  const l = LABELS.find(([re]) => re.test(path));
  const parts = path.split('.');
  const detail = parts[0] === 'sales' && parts[1] === 'customerPriority' ? `hạng ${Number(parts[2]) + 1}`
    : parts[0] === 'ops' && parts[1] === 'extraLines' ? `thứ ${Number(parts[2]) + 2}${parts[3] ? `, ${LINE_FIELD[parts[3]] ?? parts[3]}` : ''}`
    : parts[0] === 'sales' && parts[1] === 'forecastPct' ? parts.slice(2).join('.')
    : parts[0] === 'ops' && /^(skuLine|skuMixer)$/.test(parts[1]) ? parts.slice(2).join('.')
    : parts[0] === 'sales' && parts[1] === 'catMgmtOff' ? ''
    : parts.length >= 4 ? parts[2] : parts[0] === 'ops' && parts[1] === 'rmInspection' ? parts[2] : parts[0] === 'purchasing' ? parts[2] : '';
  if (!l) return { dept: 'Ops', label: path };
  return { dept: l[1], label: detail ? `${l[2]} (${detail})` : l[2] };
}

export { flatten };
