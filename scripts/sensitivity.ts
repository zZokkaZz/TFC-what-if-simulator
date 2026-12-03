/**
 * Độ nhạy TỪNG Ô (đổi một ô, giữ mọi ô khác như gốc) — công cụ kiểm định model (lệnh 1, 03/12/2026).
 * Chạy: OFFICIAL=1 npx tsx scripts/sensitivity.ts [ngưỡng_điểm=2] [--md]
 * In: ΔROI chính, ΔROI thận trọng (điểm %), cờ (CI không có bảng → CI giữ R0 = "ci?"; ngoài vùng R0; phạt theo cách cũ),
 * và với ô nào |ΔROI| > ngưỡng: phân rã các dòng P&L đổi > €5.000.
 * Gốc = official R0 (OFFICIAL=1) hoặc quyết định trial R2 (mặc định, như eval.ts).
 */
import type { ComponentKey, SkuKey } from '../src/data/types';
import type { Results } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { BASE, OFFICIAL, apply } from './eval';
import officialData from '../src/data/official/round0.json';
import trialData from '../src/data/round0.json';
import type { Round0Data } from '../src/data/types';

const d = (OFFICIAL ? officialData : trialData) as unknown as Round0Data;
const THRESH = Number(process.argv.find((a) => /^\d+(\.\d+)?$/.test(a)) ?? 2) / 100;
const base = simulate(BASE, d);
const COMPS = Object.keys(BASE.sc.components) as ComponentKey[];
const SKUS = Object.keys(BASE.sc.products) as SkuKey[];
const CUSTS = Object.keys(BASE.sales.customers);
const skuName = (s: string) => d.meta.skuNames?.[s as SkuKey]?.replace(/^Fressie\s+/i, '') ?? s;

type Case = { dept: string; name: string; patch: any };
const cases: Case[] = [];
const add = (dept: string, name: string, patch: any) => cases.push({ dept, name, patch });

// ---------- Ops ----------
const o = BASE.ops;
for (const s of [1, 2, 3, 4, 5].filter((x) => x !== o.shifts)) add('Ops', `Số ca ${o.shifts} → ${s}`, { ops: { shifts: s } });
for (const pm of ['Minimal', 'Extensive'].filter((x) => x !== o.preventiveMaintenance)) add('Ops', `PM → ${pm}`, { ops: { preventiveMaintenance: pm } });
add('Ops', `Training ${o.breakdownTraining ? 'Yes → No' : 'No → Yes'}`, { ops: { breakdownTraining: !o.breakdownTraining } });
add('Ops', `SMED ${o.smed ? 'Yes → No' : 'No → Yes'}`, { ops: { smed: !o.smed } });
add('Ops', `Increase speed ${o.increaseSpeed ? 'Yes → No' : 'No → Yes'}`, { ops: { increaseSpeed: !o.increaseSpeed } });
for (const f of [0.7, 1.3]) add('Ops', `Pallet kho NL ${o.rmPalletLocations} → ${Math.round(o.rmPalletLocations * f)}`, { ops: { rmPalletLocations: Math.round(o.rmPalletLocations * f) } });
for (const f of [0.75, 1.25, 1.5]) add('Ops', `Pallet kho TP ${o.fgPalletLocations} → ${Math.round(o.fgPalletLocations * f)}`, { ops: { fgPalletLocations: Math.round(o.fgPalletLocations * f) } });
for (const v of [o.rmFte - 1, o.rmFte + 1].filter((x) => x >= 0)) add('Ops', `FTE kho NL ${o.rmFte} → ${v}`, { ops: { rmFte: v } });
for (const v of [o.fgFte - 1, o.fgFte + 1].filter((x) => x >= 0)) add('Ops', `FTE kho TP ${o.fgFte} → ${v}`, { ops: { fgFte: v } });
for (const v of [1, 3].filter((x) => x !== o.intakeDays)) add('Ops', `Intake ${o.intakeDays} → ${v} ngày`, { ops: { intakeDays: v } });
for (const c of COMPS) if (!o.rmInspection[c]) add('Ops', `RM inspection ${c} → Yes`, { ops: { rmInspection: { [c]: true } } });

// ---------- Supply Chain ----------
for (const c of COMPS) {
  const x = BASE.sc.components[c];
  for (const v of [x.safetyStockWeeks - 1, x.safetyStockWeeks + 1].filter((v) => v >= 0)) add('SC', `SS NL ${c} ${x.safetyStockWeeks} → ${v}`, { sc: { components: { [c]: { safetyStockWeeks: v } } } });
  for (const v of [x.lotSizeWeeks / 2, x.lotSizeWeeks * 1.5]) add('SC', `Lot NL ${c} ${x.lotSizeWeeks} → ${v}`, { sc: { components: { [c]: { lotSizeWeeks: v } } } });
}
for (const s of SKUS) {
  const x = BASE.sc.products[s];
  for (const v of [x.safetyStockWeeks - 0.5, x.safetyStockWeeks + 1].filter((v) => v >= 0)) add('SC', `SS TP ${skuName(s)} ${x.safetyStockWeeks} → ${v}`, { sc: { products: { [s]: { safetyStockWeeks: v } } } });
  for (const v of [x.productionIntervalDays - 5, x.productionIntervalDays + 5].filter((v) => v >= 1)) add('SC', `Interval ${skuName(s)} ${x.productionIntervalDays} → ${v}`, { sc: { products: { [s]: { productionIntervalDays: v } } } });
}
add('SC', 'SS TP cả 6 SKU −0,5 tuần', { sc: { products: Object.fromEntries(SKUS.map((s) => [s, { safetyStockWeeks: BASE.sc.products[s].safetyStockWeeks - 0.5 }])) } });
add('SC', 'SS TP cả 6 SKU +1 tuần', { sc: { products: Object.fromEntries(SKUS.map((s) => [s, { safetyStockWeeks: BASE.sc.products[s].safetyStockWeeks + 1 }])) } });
add('SC', 'Interval cả 6 SKU −5 ngày', { sc: { products: Object.fromEntries(SKUS.map((s) => [s, { productionIntervalDays: BASE.sc.products[s].productionIntervalDays - 5 }])) } });
for (const v of [1, BASE.sc.frozenPeriodWeeks + 2]) add('SC', `Frozen ${BASE.sc.frozenPeriodWeeks} → ${v} tuần`, { sc: { frozenPeriodWeeks: v } });

// ---------- Purchasing ----------
const market = (d.purchasing as any).market as { component: ComponentKey; supplier: string }[];
const nego = (d.purchasing as any).negotiation as { component: ComponentKey; tradeUnits: string[]; qualities: string[]; deliveryWindows: string[] }[];
for (const c of COMPS) {
  const cur = BASE.purchasing.suppliers[c];
  for (const m of market.filter((x) => x.component === c && x.supplier !== cur)) add('Purchasing', `NCC ${c}: ${cur} → ${m.supplier}`, { purchasing: { suppliers: { [c]: m.supplier } } });
  const t = BASE.purchasing.terms[c], n = nego.find((x) => x.component === c);
  for (const q of (n?.qualities ?? []).filter((q) => q !== t.quality)) add('Purchasing', `${c} quality ${t.quality} → ${q}`, { purchasing: { terms: { [c]: { quality: q } } } });
  for (const w of (n?.deliveryWindows ?? []).filter((w) => w !== t.deliveryWindow)) add('Purchasing', `${c} window ${t.deliveryWindow} → ${w}`, { purchasing: { terms: { [c]: { deliveryWindow: w } } } });
  for (const tu of (n?.tradeUnits ?? []).filter((u) => u !== t.tradeUnit)) add('Purchasing', `${c} trade unit ${t.tradeUnit} → ${tu}`, { purchasing: { terms: { [c]: { tradeUnit: tu } } } });
  for (const p of [1, 8].filter((p) => p !== t.paymentTermWeeks)) add('Purchasing', `${c} payment term ${t.paymentTermWeeks} → ${p} tuần`, { purchasing: { terms: { [c]: { paymentTermWeeks: p } } } });
  for (const dr of [-0.05, 0.03]) {
    const v = Math.round((t.agreedReliability + dr) * 100) / 100;
    if (v > 0.5 && v < 1) add('Purchasing', `${c} agreed reliability ${Math.round(t.agreedReliability * 100)} → ${Math.round(v * 100)}%`, { purchasing: { terms: { [c]: { agreedReliability: v } } } });
  }
}

// ---------- Sales ----------
const opt = (k: string) => (d.sales as any).options.find((x: any) => x.key === k);
for (const cu of CUSTS) {
  const t = BASE.sales.customers[cu];
  for (const v of [0.85, 0.88, 0.92, 0.95].filter((v) => Math.abs(v - t.serviceLevel) > 1e-9)) add('Sales', `${cu} SL hứa ${Math.round(t.serviceLevel * 100)} → ${Math.round(v * 100)}%`, { sales: { customers: { [cu]: { serviceLevel: v } } } });
  for (const v of [t.shelfLife - 0.1, t.shelfLife + 0.1].filter((v) => v >= 0.4 && v <= 0.85)) add('Sales', `${cu} shelf life ${Math.round(t.shelfLife * 100)} → ${Math.round(v * 100)}%`, { sales: { customers: { [cu]: { shelfLife: Math.round(v * 100) / 100 } } } });
  for (const v of [1, 8].filter((v) => v !== t.paymentTermWeeks)) add('Sales', `${cu} payment term ${t.paymentTermWeeks} → ${v} tuần`, { sales: { customers: { [cu]: { paymentTermWeeks: v } } } });
  for (const v of (opt('tradeUnit')?.choices ?? []).filter((v: string) => v !== t.tradeUnit)) add('Sales', `${cu} trade unit ${t.tradeUnit} → ${v}`, { sales: { customers: { [cu]: { tradeUnit: v } } } });
  for (const v of (opt('orderDeadline')?.choices ?? []).filter((v: string) => v !== t.orderDeadline)) add('Sales', `${cu} deadline ${t.orderDeadline} → ${v}`, { sales: { customers: { [cu]: { orderDeadline: v } } } });
}
for (const r of ['Customer priority', 'First come, first served'].filter((r) => r !== BASE.sales.shortageRule)) add('Sales', `Shortage rule → ${r}`, { sales: { shortageRule: r } });

// ---------- Chạy ----------
const rows = (r: Results) => Object.fromEntries(r.finance.rows.filter((x) => !x.isTotal).map((x) => [x.label, x.value]));
const B = rows(base);
const pt = (x: number) => (x >= 0 ? '+' : '') + (x * 100).toFixed(2);
const out: string[] = [];
out.push(`| Phòng | Ô đổi | ΔROI chính | ΔROI thận trọng | Cờ |`, `|---|---|---|---|---|`);
const big: { c: Case; r: Results }[] = [];
for (const c of cases) {
  let r: Results;
  try { r = simulate(apply(c.patch), d); } catch (e) { out.push(`| ${c.dept} | ${c.name} | LỖI | ${(e as Error).message} | |`); continue; }
  const dR = r.finance.roi - base.finance.roi, dC = r.conservative.roi - base.conservative.roi;
  const flags: string[] = [];
  if (r.sales.customers.some((x) => x.ciBasis === 'estimate')) flags.push('ci? (CI không có bảng → hệ số = 0)');
  if (r.sales.customers.some((x) => x.outOfRange)) flags.push('ngoài vùng R0');
  if (r.sales.customers.some((x) => x.penaltyRule === 'r0scale' && x.shortfall > 0)) flags.push('phạt cách cũ');
  if (r.purchasing.components?.some((x: any) => x.ciBasis === 'estimate' || x.ciStale)) flags.push('CI NCC ước lượng');
  out.push(`| ${c.dept} | ${c.name} | ${pt(dR)} | ${pt(dC)} | ${flags.join('; ')} |`);
  if (Math.abs(dR) > THRESH || Math.abs(dC) > THRESH) big.push({ c, r });
}
console.log(`Gốc: ROI ${(base.finance.roi * 100).toFixed(2)}% (thận trọng ${(base.conservative.roi * 100).toFixed(2)}%), ${cases.length} ô thử\n`);
console.log(out.join('\n'));
console.log(`\n### Phân rã ô đổi ROI > ${(THRESH * 100).toFixed(0)} điểm (dòng P&L đổi > €5.000)\n`);
for (const { c, r } of big) {
  const R = rows(r);
  const lines = Object.keys(R).filter((k) => Math.abs(R[k] - (B[k] ?? 0)) > 5000).map((k) => `${k} ${Math.round(B[k] ?? 0).toLocaleString('vi-VN')} → ${Math.round(R[k]).toLocaleString('vi-VN')}`);
  const sl = r.sales.customers.map((x) => `${x.customer} ${(x.slOrderLinesR0 * 100).toFixed(1)}→${(x.slOrderLines * 100).toFixed(1)}% (thận trọng ${((r.conservative.sales.customers.find((y) => y.customer === x.customer)?.slOrderLines ?? NaN) * 100).toFixed(1)}%)`).join(', ');
  console.log(`- **${c.name}** (ΔROI ${pt(r.finance.roi - base.finance.roi)} / thận trọng ${pt(r.conservative.roi - base.conservative.roi)}): adherence ${(base.ops.line.planAdherence * 100).toFixed(1)}→${(r.ops.line.planAdherence * 100).toFixed(1)}%, OT ${base.ops.line.overtime.toFixed(1)}→${r.ops.line.overtime.toFixed(1)} giờ, thuê ngoài ${base.ops.line.outsourced.toFixed(1)}→${r.ops.line.outsourced.toFixed(1)} giờ. SL: ${sl}.\n  Dòng P&L: ${lines.join('; ')}`);
}
