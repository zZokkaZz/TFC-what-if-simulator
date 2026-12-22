/**
 * ĐỐI CHỨNG TỪNG QUYẾT ĐỊNH ROUND 2 [model] — cho báo cáo notes/bao_cao_R2.html và notes/gemini_R2_tu_A_den_Z.md.
 * Gốc = bộ R2 đã nộp (B+) với số NCC THẬT. Mỗi dòng trả MỘT quyết định về mức R1 (hoặc thử một mức khác) rồi chạy lại model:
 *   tác động của quyết định = model(R2) − model(R2 nhưng ô đó ở mức khác).
 * Đây là số model, KHÔNG phải số game (game chỉ chạy một lần, không có đối chứng). Đổi cam kết NCC thì trả cả CI + reliability thật R1.
 *   npx tsx scripts/doi-chung-r2.ts            → bảng
 *   npx tsx scripts/doi-chung-r2.ts --json f   → JSON
 */
import { writeFileSync } from 'node:fs';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import type { Inputs, Results } from '../src/model/types';
import { officialR2StartInputs } from '../src/model/officialR2';
import { simulate } from '../src/model/simulate';

process.env.OFFICIAL_R2 = '1';
const { d, g, inputsAct } = await import('./backtest-official-r2');
export const r1Inputs = officialR2StartInputs(d, r2j as any, r1j as any) as Inputs;
export const r2Inputs = inputsAct as Inputs;
const A = r2Inputs as any, B = r1Inputs as any;
export interface Row { id: string; phong: 'Purchasing' | 'Operations' | 'Sales' | 'Supply Chain'; o: string; tu: string; den: string; kieu: 've-R1' | 'thu-khac'; dRoi: number; dOp: number; dInv: number; sl: Record<string, number>; dong: { label: string; d: number }[] }
const base = simulate(r2Inputs, d);
const rowsOf = (r: Results) => { const m = new Map<string, number>(); for (const x of r.finance.rows) if (!x.isTotal) m.set(x.label, (m.get(x.label) ?? 0) + x.value); return m; };
const br = rowsOf(base);
const out: Row[] = [];
/** f sửa bộ R2 → bộ đối chứng. Tác động ghi = R2 − đối chứng (dương = quyết định R2 tốt hơn). */
function t(id: string, phong: Row['phong'], o: string, tu: string, den: string, kieu: Row['kieu'], f: (x: any) => void) {
  const x = structuredClone(A); f(x);
  const r = simulate(x, d), rr = rowsOf(r);
  const dong = [...new Set([...br.keys(), ...rr.keys()])].map((label) => ({ label, d: (br.get(label) ?? 0) - (rr.get(label) ?? 0) })).filter((l) => Math.abs(l.d) >= 500).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 6);
  out.push({ id, phong, o, tu, den, kieu, dRoi: base.finance.roi - r.finance.roi, dOp: base.finance.operatingProfit - r.finance.operatingProfit, dInv: base.finance.investment - r.finance.investment,
    sl: Object.fromEntries(base.sales.customers.map((c) => [c.customer, c.slOrderLines - r.sales.customers.find((y) => y.customer === c.customer)!.slOrderLines])), dong });
}
const pc = (x: number) => `${Math.round(x * 100)}%`, n = (x: number) => String(x).replace('.', ',');
// Purchasing
for (const c of ['Pack', 'PET', 'Orange', 'Vitamin C']) t(`pur-${c}`, 'Purchasing', `${c} (${A.purchasing.suppliers[c]}) cam kết giao đúng hẹn`, pc(B.purchasing.terms[c].agreedReliability), pc(A.purchasing.terms[c].agreedReliability), 've-R1',
  (x) => { const rej = x.purchasing.terms[c].rejectionActual; x.purchasing.terms[c] = { ...B.purchasing.terms[c], rejectionActual: rej }; });
t('pur-4', 'Purchasing', 'Cả 4 cam kết cùng lúc', 'mức R1', 'mức R2', 've-R1', (x) => { for (const c of ['Pack', 'PET', 'Orange', 'Vitamin C']) { const rej = x.purchasing.terms[c].rejectionActual; x.purchasing.terms[c] = { ...B.purchasing.terms[c], rejectionActual: rej }; } });
// Operations
t('ops-line', 'Operations', 'Dây chuyền', 'Swiss Fill 1', 'TopSpeed 1', 've-R1', (x) => { x.ops.bottlingLine = 'Swiss Fill 1'; });
t('ops-line-sf2', 'Operations', 'Dây chuyền (so với phương án an toàn)', 'Swiss Fill 2', 'TopSpeed 1', 'thu-khac', (x) => { x.ops.bottlingLine = 'Swiss Fill 2'; });
t('ops-insp', 'Operations', 'Kiểm NL Tight + Transparant (kèm rejection về mức R1)', 'Tắt', 'Bật', 've-R1', (x) => { x.ops.rmInspection.Pack = false; x.ops.rmInspection.PET = false; x.purchasing.terms.Pack.rejectionActual = B.purchasing.terms.Pack.rejectionActual; x.purchasing.terms.PET.rejectionActual = B.purchasing.terms.PET.rejectionActual; });
t('ops-insp-phi', 'Operations', 'Kiểm NL Tight + Transparant (chỉ tính phí + giờ, rejection giữ R2)', 'Tắt', 'Bật', 've-R1', (x) => { x.ops.rmInspection.Pack = false; x.ops.rmInspection.PET = false; });
t('ops-rm', 'Operations', 'Kho NL, số chỗ pallet', '500', '400', 've-R1', (x) => { x.ops.rmPalletLocations = 500; });
t('ops-fg', 'Operations', 'Kho TP, số chỗ pallet', '1465', '1425', 've-R1', (x) => { x.ops.fgPalletLocations = 1465; });
for (const v of [2, 3, 5]) t(`ops-ca${v}`, 'Operations', 'Số ca', String(v), '4', 'thu-khac', (x) => { x.ops.shifts = v; });
t('ops-smed', 'Operations', 'SMED', 'Tắt', 'Bật', 'thu-khac', (x) => { x.ops.smed = false; });
t('ops-speed', 'Operations', 'Increase speed', 'Tắt', 'Bật', 'thu-khac', (x) => { x.ops.increaseSpeed = false; });
t('ops-pm', 'Operations', 'Bảo trì phòng ngừa', 'None', 'A little', 'thu-khac', (x) => { x.ops.preventiveMaintenance = 'None'; });
t('ops-train', 'Operations', 'Training sửa hỏng', 'No', 'Yes', 'thu-khac', (x) => { x.ops.breakdownTraining = false; });
for (const v of [1, 3]) t(`ops-rmfte${v}`, 'Operations', 'Kho NL, FTE', String(v), '2', 'thu-khac', (x) => { x.ops.rmFte = v; });
for (const v of [2, 4]) t(`ops-fgfte${v}`, 'Operations', 'Kho TP, FTE', String(v), '3', 'thu-khac', (x) => { x.ops.fgFte = v; });
// Sales
const C = ['Super', 'Convi', 'SAVE'];
for (const c of C) t(`sal-sl-${c}`, 'Sales', `${c}: SL hứa`, pc(B.sales.customers[c].serviceLevel), pc(A.sales.customers[c].serviceLevel), 've-R1', (x) => { x.sales.customers[c].serviceLevel = B.sales.customers[c].serviceLevel; });
t('sal-sl-3', 'Sales', 'SL hứa cả 3 khách', '92 / 92 / 92%', '96 / 97 / 96%', 've-R1', (x) => { for (const c of C) x.sales.customers[c].serviceLevel = B.sales.customers[c].serviceLevel; });
for (const [c, v] of [['SAVE', 0.94], ['SAVE', 0.95], ['SAVE', 0.97], ['Convi', 0.96], ['Convi', 0.98], ['Super', 0.95], ['Super', 0.97]] as const) t(`sal-sl-${c}-${v}`, 'Sales', `${c}: SL hứa`, pc(v), pc(A.sales.customers[c].serviceLevel), 'thu-khac', (x) => { x.sales.customers[c].serviceLevel = v; });
t('sal-shelf', 'Sales', 'Shelf life hứa cả 3 khách', '68%', '72%', 've-R1', (x) => { for (const c of C) x.sales.customers[c].shelfLife = 0.68; });
for (const c of C) t(`sal-promo-${c}`, 'Sales', `${c}: promotion`, 'Light', A.sales.customers[c].promotionalPressure, 've-R1', (x) => { x.sales.customers[c].promotionalPressure = 'Light'; });
t('sal-promo', 'Sales', 'Promotion 3 khách + forecast', 'Light ×3, forecast 0%', 'None / Heavy / Heavy, +5%', 've-R1', (x) => { for (const c of C) x.sales.customers[c].promotionalPressure = 'Light'; x.sales.forecastPct = structuredClone(B.sales.forecastPct); });
t('sal-tu', 'Sales', 'Trade unit Super, Convi', 'Box / Pallet layer', 'Pallet', 've-R1', (x) => { for (const c of C) x.sales.customers[c].tradeUnit = B.sales.customers[c].tradeUnit; });
for (const [v, l] of [[0, '0%'], [0.1, '+10%']] as const) t(`sal-fc${v}`, 'Sales', 'Forecast cả 6 SKU', l, '+5%', v === 0 ? 've-R1' : 'thu-khac', (x) => { for (const s of Object.keys(x.sales.forecastPct)) x.sales.forecastPct[s] = v; });
// Supply Chain
for (const s of Object.keys(A.sc.products)) {
  const a = A.sc.products[s], b = B.sc.products[s];
  if (a.productionIntervalDays !== b.productionIntervalDays) t(`sc-int-${s}`, 'Supply Chain', `${s}: production interval (ngày)`, n(b.productionIntervalDays), n(a.productionIntervalDays), 've-R1', (x) => { x.sc.products[s].productionIntervalDays = b.productionIntervalDays; });
  if (a.safetyStockWeeks !== b.safetyStockWeeks) t(`sc-ss-${s}`, 'Supply Chain', `${s}: safety stock TP (tuần)`, n(b.safetyStockWeeks), n(a.safetyStockWeeks), 've-R1', (x) => { x.sc.products[s].safetyStockWeeks = b.safetyStockWeeks; });
}
t('sc-int', 'Supply Chain', 'Cả 3 production interval', 'mức R1', 'mức R2', 've-R1', (x) => { for (const s of Object.keys(A.sc.products)) x.sc.products[s].productionIntervalDays = B.sc.products[s].productionIntervalDays; });
t('sc-ss', 'Supply Chain', 'Cả 6 safety stock TP', 'mức R1', 'mức R2', 've-R1', (x) => { for (const s of Object.keys(A.sc.products)) x.sc.products[s].safetyStockWeeks = B.sc.products[s].safetyStockWeeks; });
for (const c of Object.keys(A.sc.components)) for (const [k, l] of [['safetyStockWeeks', 'safety stock NL (tuần)'], ['lotSizeWeeks', 'lot size (tuần)']] as const) {
  const a = A.sc.components[c][k], b = B.sc.components[c][k];
  if (a !== b) t(`sc-${k === 'lotSizeWeeks' ? 'lot' : 'ssn'}-${c}`, 'Supply Chain', `${c}: ${l}`, n(b), n(a), 've-R1', (x) => { x.sc.components[c][k] = b; });
}
t('sc-nl', 'Supply Chain', 'Cả safety stock + lot size NL', 'mức R1', 'mức R2', 've-R1', (x) => { x.sc.components = structuredClone(B.sc.components); });
// Cả phòng về R1
t('all-pur', 'Purchasing', 'CẢ PHÒNG Purchasing', 'R1', 'R2', 've-R1', (x) => { const rj = Object.fromEntries(Object.entries<any>(x.purchasing.terms).map(([c, y]) => [c, y.rejectionActual])); x.purchasing = structuredClone(B.purchasing); for (const c of Object.keys(rj)) x.purchasing.terms[c].rejectionActual = rj[c]; });
t('all-ops', 'Operations', 'CẢ PHÒNG Operations', 'R1', 'R2', 've-R1', (x) => { x.ops = structuredClone(B.ops); x.purchasing.terms.Pack.rejectionActual = B.purchasing.terms.Pack.rejectionActual; x.purchasing.terms.PET.rejectionActual = B.purchasing.terms.PET.rejectionActual; });
t('all-sal', 'Sales', 'CẢ PHÒNG Sales', 'R1', 'R2', 've-R1', (x) => { x.sales = structuredClone(B.sales); });
t('all-sc', 'Supply Chain', 'CẢ PHÒNG Supply Chain', 'R1', 'R2', 've-R1', (x) => { x.sc = structuredClone(B.sc); });
export const rows = out;
export const roiR2 = base.finance.roi, roiR1 = simulate(r1Inputs, d).finance.roi, baseRes = base, game = g;
if (process.argv[1]?.endsWith('doi-chung-r2.ts')) {
  const i = process.argv.indexOf('--json');
  if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify({ roiR2, roiR1, rows }, null, 1));
  console.log(`ROI model R2 ${(100 * roiR2).toFixed(2)} | R1 ${(100 * roiR1).toFixed(2)}`);
  for (const r of rows) console.log(`${r.phong.slice(0, 4)} | ${r.o} | ${r.tu} → ${r.den} | ROI ${(100 * r.dRoi).toFixed(2)} | OP ${Math.round(r.dOp)} | Inv ${Math.round(r.dInv)} | SL ${Object.entries(r.sl).map(([c, v]) => `${c} ${(100 * v).toFixed(2)}`).join(' ')} | ${r.dong.slice(0, 4).map((x) => `${x.label} ${Math.round(x.d)}`).join('; ')}`);
}
