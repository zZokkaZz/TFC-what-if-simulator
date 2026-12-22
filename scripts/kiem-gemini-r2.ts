/**
 * KIỂM PHẢN BIỆN CỦA GEMINI (22/12) BẰNG MODEL — các CẶP ô Gemini nói phải tính cùng nhau, và Order deadline của SAVE.
 * Số in ra là số MODEL (gốc = bộ R2 đã nộp, số NCC thật). Kết quả đã ghi ở notes/gemini_R2_kiem_lai.md.
 *   npx tsx scripts/kiem-gemini-r2.ts
 */
import { simulate } from '../src/model/simulate';
import { BEFORE_2212, COEFFS } from '../src/model/assumptions';
process.env.OFFICIAL_R2 = '1';
const { r1Inputs: B, r2Inputs: A } = (await import('./doi-chung-r2')) as any;
const { d } = await import('./backtest-official-r2');
const run = (f: (x: any) => void) => { const x = structuredClone(A); f(x); return simulate(x, d); };
const eur = (x: number) => Math.round(x).toLocaleString('en-US');
/** In: bộ B so với bộ A cùng một lần đổi. */
function so(ten: string, f0: (x: any) => void, f1: (x: any) => void) {
  const a = run(f0).finance, b = run(f1), c = b.finance;
  console.log(`${ten} | ROI ${(100 * (c.roi - a.roi)).toFixed(2)} | OP ${eur(c.operatingProfit - a.operatingProfit)} | Inv ${eur(c.investment - a.investment)} | SL ${b.sales.customers.map((k) => `${k.customer} ${(100 * k.slOrderLines).toFixed(2)}`).join(' ')}`);
}
const ncc = (x: any, c: string) => { const rej = x.purchasing.terms[c].rejectionActual; x.purchasing.terms[c] = { ...B.purchasing.terms[c], rejectionActual: rej }; };
console.log('— Cặp cam kết NCC + safety stock NL (mức R1 → mức R2) —');
for (const c of ['Pack', 'PET', 'Orange', 'Vitamin C']) {
  so(`${c}: chỉ cam kết`, (x) => ncc(x, c), () => {});
  so(`${c}: cam kết + safety stock`, (x) => { ncc(x, c); x.sc.components[c].safetyStockWeeks = B.sc.components[c].safetyStockWeeks; }, () => {});
}
so('PET: lot 0,3 → 0,1', (x) => { x.sc.components.PET.lotSizeWeeks = 0.3; }, () => {});
console.log('— Safety stock 4 SKU về mức R1 —');
so('4 SKU', () => {}, (x) => { for (const s of ['C-power 1L', 'Mango 1L', 'C-power PET', 'Mango PET']) x.sc.products[s].safetyStockWeeks = B.sc.products[s].safetyStockWeeks; });
console.log('— Mức hứa —');
for (const [k, v] of [['SAVE', 0.95], ['Convi', 0.98], ['Super', 0.97]] as const) so(`${k} hứa ${v}`, () => {}, (x) => { x.sales.customers[k].serviceLevel = v; });
console.log('— Order deadline SAVE 20.00 → 17.00 (độ dốc điểm SL/giờ: model 0,15; Gemini 0,5) —');
const dl0 = COEFFS.deadlineShortagePerHour.value, key = Object.values(A.sales.customers as any).map((c: any) => c.orderDeadline);
const d17 = key.find((x: any) => String(x).startsWith('17')) as string;
for (const k of [dl0, 0.005]) for (const sl of [0.95, 0.96]) {
  COEFFS.deadlineShortagePerHour.value = k;
  so(`dốc ${k * 100}, hứa ${sl}`, (x) => { x.sales.customers.SAVE.serviceLevel = sl; }, (x) => { x.sales.customers.SAVE.serviceLevel = sl; x.sales.customers.SAVE.orderDeadline = d17; });
}
COEFFS.deadlineShortagePerHour.value = dl0;
console.log('— Kho TP số chỗ, kho NL số chỗ, Frozen period —');
for (const v of [1425, 1465, 1500, 1550]) so(`TP ${v}`, () => {}, (x) => { x.ops.fgPalletLocations = v; });
for (const v of [400, 425, 450, 500]) so(`NL ${v}`, () => {}, (x) => { x.ops.rmPalletLocations = v; });
for (const v of [1, 2]) so(`Frozen ${v}`, () => {}, (x) => { x.sc.frozenPeriodWeeks = v; });
console.log('— Heavy so với Light, cho forecast đi cùng (Light thì bán ít hơn nên forecast phải thấp hơn) —');
const C = COEFFS as any;
for (const cu of [false, true]) {
  const keep = Object.fromEntries(Object.keys(BEFORE_2212).map((k) => [k, C[k].value]));
  if (cu) for (const [k, v] of Object.entries(BEFORE_2212)) C[k].value = v;
  for (const k of ['SAVE', 'Convi']) for (const fc of [null, 0, 0.01, 0.02, 0.03]) so(`${cu ? 'model trước 22/12' : 'model mới'} · ${k} Light, forecast ${fc ?? 'giữ +5%'} → Heavy`, (x) => {
    x.sales.customers[k].promotionalPressure = 'Light';
    if (fc !== null) for (const s of Object.keys(x.sales.forecastPct)) x.sales.forecastPct[s] = fc;
  }, () => {});
  for (const [k, v] of Object.entries(keep)) C[k].value = v;
}
