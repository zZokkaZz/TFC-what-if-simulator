/** Số dùng chung cho báo cáo R2: đọc từ JSON game (đã có test so từng ô với Excel) và từ model. Không gõ tay số game. */
import r1j from '../../src/data/official/round1_results.json';
import r2j from '../../src/data/official/round2_results.json';
import { COEFFS } from '../../src/model/assumptions';
import { salesSlCurve } from '../../src/model/ciLookup';
import bt from './backtest_2212.json';
const dcm = await import('../doi-chung-r2');
export const { d, g } = await import('../backtest-official-r2');
export const g1 = r1j as any, g2 = r2j as any, BT = bt as any, coeffs = COEFFS as any;
export const dcRows = dcm.rows, roiModelR2 = dcm.roiR2, roiModelR1 = dcm.roiR1, baseRes = dcm.baseRes;
export const nf = (x: number, k = 0) => { const s = Math.abs(x).toFixed(k).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return s.join(','); };
export const eur = (x: number) => `${x < -0.5 ? '−' : ''}€${nf(x)}`;
export const deur = (x: number) => `${x < -0.5 ? '−' : '+'}€${nf(x)}`;
export const pc = (x: number, k = 1) => `${x < 0 ? '−' : ''}${nf(100 * x, k)}%`;
export const dd = (x: number, k = 2) => `${x < 0 ? '−' : '+'}${nf(x, k)}`;
export const v = (x: number, k = 1) => `${x < 0 ? '−' : ''}${nf(x, k)}`;
const row = (label: string, parent?: string) => { const x = g2.finance.filter((r: any) => r.label === label && (!parent || r.parent === parent)); if (x.length !== 1) throw new Error(`finance ${label}/${parent}: ${x.length}`); return x[0]; };
export const f2 = (l: string, p?: string) => row(l, p).r2 as number, f1 = (l: string, p?: string) => row(l, p).r1 as number;
export const fd = (l: string, p?: string) => f2(l, p) - f1(l, p);
/** "€a → €b" của một dòng P&L, R1 → R2 */
export const f12 = (l: string, p?: string) => `${eur(f1(l, p))} → ${eur(f2(l, p))}`;
export const p1 = (s: string) => g1.products[s], p2 = (s: string) => g2.products[s], c1 = (s: string) => g1.components[s], c2 = (s: string) => g2.components[s];
export const k1 = (s: string) => g1.customers[s], k2 = (s: string) => g2.customers[s];
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / a.length;
export const cv = (o: any, s: string) => { const w = o.weeklyDemand[s], m = mean(w); return Math.sqrt(w.reduce((a: number, x: number) => a + (x - m) ** 2, 0) / (w.length - 1)) / m; }; // độ lệch chuẩn mẫu, như bảng CV của đội
export const cp = (o: any, c: string, s: string) => o.customerProducts.find((x: any) => x.customer === c && x.sku === s);
export const SKUS = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
/** Pallet kho TP theo ngày [suy luận]: tồn (tuần) × nhu cầu/tuần ÷ đơn vị/pallet, cộng 6 SKU */
export const fgPallets: number[] = (() => { const t = new Array(130).fill(0); for (const s of SKUS) { const u = (d as any).products.find((p: any) => p.key === s).unitsPerPallet; g2.dailyStockWeeks.products[s].slice(-130).forEach((x: number, i: number) => { t[i] += (x * g2.products[s].demandPerWeek) / u; }); } return t; })();
/** Phí thời vụ ước từ giờ công ngày nếu có n FTE (8 giờ/ngày/người) [suy luận] */
export const flexAt = (kho: 'rm' | 'fg', n: number) => g2.dailyHours[kho].slice(-130).reduce((s: number, x: number) => s + Math.max(0, x - 8 * n), 0) * 42;
/** Doanh thu nếu hứa mức khác mà SL giao vẫn như thật [suy luận: luật phạt ×2 / thưởng ×½ trên bảng CI] */
export function huaKhac(c: string, o: any = g2) {
  const k = (d as any).sales.contracts.find((x: any) => x.customer === c), f = salesSlCurve(c, k.serviceLevel, k.contractIndex, d as any)!;
  const D = o.decisions.sales[c], p0 = D['Service level (%)'] / 100, ci0 = D['Contract index'], a = o.customers[c].slOrderLines;
  const CI = (s: number) => ci0 + f(s)! - f(p0)!, att = (p: number) => { const x = CI(a) - CI(p); return CI(p) + (x < 0 ? 2 : 0.5) * x; };
  const M = o.customers[c].contracted / ci0;
  return { p0, a, luat: M * (att(p0) - ci0), game: o.customers[c].bonus, muc: [0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99].map((p) => ({ p, d: M * (att(p) - att(p0)) })) };
}
/** Tách ROI R1 → R2 theo dòng P&L [phép tính trên số game]: Δ dòng ÷ Investment R2; phần vốn = OP R1 × (1/Inv2 − 1/Inv1) */
export const roiCau = (() => {
  const I2 = f2('Investment'), I1 = f1('Investment'), OP1 = f1('Operating profit');
  const it: [string, number][] = [
    ['Doanh thu hợp đồng SAVE', fd('SAVE', 'Contracted sales revenue')], ['Doanh thu hợp đồng Convi', fd('Convi', 'Contracted sales revenue')], ['Doanh thu hợp đồng Super', fd('Super', 'Contracted sales revenue')],
    ['Thưởng / phạt SL SAVE', fd('SAVE', 'Service level')], ['Thưởng / phạt SL Convi', fd('Convi', 'Service level')], ['Thưởng / phạt SL Super', fd('Super', 'Service level')],
    ['Lương dây chuyền', -fd('Permanent employees', 'Production costs')], ['Sản xuất khác (máy, trộn, tăng ca)', -(fd('Production costs') - fd('Permanent employees', 'Production costs'))],
    ['Mua nguyên liệu', -fd('Purchase value')], ['Overhead (điện, nước, Other)', -fd('Overhead costs')], ['Hàng hủy (scrap)', -fd('Risk')], ['Chỗ chứa + lãi tồn kho', -(fd('Stock costs') - fd('Risk'))],
    ['Nhân công kho + kiểm hàng', -fd('Handling costs')], ['Phân phối, hành chính, dự án, lãi', -(fd('Distribution costs') + fd('Administration costs') + fd('Project costs') + fd('Interest'))]];
  const out = it.map(([ten, e]) => ({ ten, eur: e, roi: e / I2 }));
  out.push({ ten: 'Vốn (Investment) tăng', eur: f2('Investment') - I1, roi: OP1 * (1 / I2 - 1 / I1) });
  return out;
})();
