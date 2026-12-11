/**
 * Phần 2: Mổ xẻ Round 1 (Model hiện tại fffc843 vs Game thật TFC_Official_R1_KQ.xlsx, chấm từng quyết định, đối chiếu model lúc nộp 18,44%).
 * Chạy: $env:OFFICIAL='1'; npx tsx review/antigravity/scripts/dissect_r1.ts
 */
import { readFileSync } from 'node:fs';
import off from '../../../src/data/official/round0.json';
import gj from '../../../src/data/official/round1_results.json';
import type { ComponentKey, Round0Data, SkuKey } from '../../../src/data/types';
import type { OfficialR1Results } from '../../../src/data/officialR1Types';
import type { Inputs, Results } from '../../../src/model/types';
import { baselineInputs, simulate } from '../../../src/model/simulate';
import { buildKpis } from '../../../src/model/kpi';
import { SKUS } from '../../../src/model/sales';
import { COMPONENTS } from '../../../src/model/purchasing';

process.env.OFFICIAL = '1';
const { apply } = await import('../../../scripts/eval');

const d = off as unknown as Round0Data;
const g = gj as unknown as OfficialR1Results;
const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;

// Build actual-supplier patch (như tests/backtest-official-r1.test.ts)
const actualPatch = structuredClone(patch);
for (const c of Object.keys(actualPatch.purchasing.terms)) {
  const t = actualPatch.purchasing.terms[c], comp = (g.components as any)[c];
  t.ciGame = (g.decisions.purchasing as any)[c]['Contract index'];
  t.reliabilityActual = comp.reliability;
  t.rejectionActual = comp.rejection;
}
// Also input actual customer CI (check if identical to ciTable)
const inpR0 = baselineInputs(d);
const inpEst = apply(patch);
const inpAct = apply(actualPatch);
const r0 = simulate(inpR0, d);
const rEst = simulate(inpEst, d);
const rAct = simulate(inpAct, d);

const pct = (x: number) => `${(x * 100).toFixed(2)}%`;
const eur = (x: number) => `${x >= 0 ? '' : '-'}€${Math.abs(Math.round(x)).toLocaleString('en-US')}`;
const sgnEur = (x: number) => `${x >= 0 ? '+' : '-'}€${Math.abs(Math.round(x)).toLocaleString('en-US')}`;
const sgnPts = (x: number) => `${x >= 0 ? '+' : ''}${(x * 100).toFixed(2)}`;

console.log('=== 1. TỔNG QUAN MODEL HIỆN TẠI (fffc843) VS GAME THẬT ===');
const gf = (label: string, parent?: string | null) =>
  g.finance.find((x) => x.label === label && (parent === undefined || x.parent === parent))!.r1;
console.log(`  Game R1       : ROI ${pct(g.ranking.roi)} | OP ${eur(gf('Operating profit'))} | Inv ${eur(gf('Investment'))} | Rev ${eur(gf('Realized revenue'))} | COGS ${eur(gf('Cost of goods sold'))} | Ind ${eur(gf('Indirect cost'))}`);
console.log(`  Model (NCC thật): ROI ${pct(rAct.finance.roi)} (lệch ${sgnPts(rAct.finance.roi - g.ranking.roi)}đ) | OP ${eur(rAct.finance.operatingProfit)} (${sgnEur(rAct.finance.operatingProfit - gf('Operating profit'))}) | Inv ${eur(rAct.finance.investment)} (${sgnEur(rAct.finance.investment - gf('Investment'))}) | Rev ${eur(rAct.finance.realizedRevenue)} (${sgnEur(rAct.finance.realizedRevenue - gf('Realized revenue'))})`);
console.log(`  Model (ước lượng): ROI ${pct(rEst.finance.roi)} (lệch ${sgnPts(rEst.finance.roi - g.ranking.roi)}đ) | OP ${eur(rEst.finance.operatingProfit)} (${sgnEur(rEst.finance.operatingProfit - gf('Operating profit'))}) | Inv ${eur(rEst.finance.investment)} (${sgnEur(rEst.finance.investment - gf('Investment'))}) | Rev ${eur(rEst.finance.realizedRevenue)} (${sgnEur(rEst.finance.realizedRevenue - gf('Realized revenue'))})`);

// ==================== 2. LINE-BY-LINE P&L COMPARISON ====================
console.log('\n=== 2. BẢNG P&L & INVESTMENT TỪNG DÒNG: GAME | MODEL(NCC THẬT) | LỆCH | MODEL(ƯỚC LƯỢNG) ===');
const finVal = (res: Results, re: RegExp) => res.finance.rows.find((x) => re.test(x.label))?.value ?? 0;

const PNL_MAP: { name: string; gameVal: number; modelRe: RegExp; modelVal?: (r: Results) => number }[] = [
  { name: 'Contracted sales – Super', gameVal: gf('Super', 'Contracted sales revenue'), modelRe: /^Contracted sales – Super/ },
  { name: 'Contracted sales – Convi', gameVal: gf('Convi', 'Contracted sales revenue'), modelRe: /^Contracted sales – Convi/ },
  { name: 'Contracted sales – SAVE', gameVal: gf('SAVE', 'Contracted sales revenue'), modelRe: /^Contracted sales – SAVE/ },
  { name: 'Bonus/Penalty SL – Super', gameVal: gf('Super', 'Service level'), modelRe: /^Penalty service level – Super/ },
  { name: 'Bonus/Penalty SL – Convi', gameVal: gf('Convi', 'Service level'), modelRe: /^Penalty service level – Convi/ },
  { name: 'Bonus/Penalty SL – SAVE', gameVal: gf('SAVE', 'Service level'), modelRe: /^Penalty service level – SAVE/ },
  { name: 'TOTAL Realized revenue', gameVal: gf('Realized revenue'), modelRe: /^Realized revenue$/, modelVal: (r) => r.finance.realizedRevenue },
  { name: 'Purchase – Pack (Tight)', gameVal: gf('Tight'), modelRe: /\(Pack\)/ },
  { name: 'Purchase – PET (Transparant)', gameVal: gf('Transparant'), modelRe: /\(PET\)/ },
  { name: 'Purchase – Orange (Squeeze)', gameVal: gf('Squeeze'), modelRe: /\(Orange\)/ },
  { name: 'Purchase – Mango (Bio Mango)', gameVal: gf('Bio Mango'), modelRe: /\(Mango\)/ },
  { name: 'Purchase – Vitamin C (C Plus Plus)', gameVal: gf('C Plus Plus'), modelRe: /\(Vitamin C\)/ },
  { name: 'TOTAL Purchase value', gameVal: gf('Purchase value'), modelRe: /^Purchase value$/ },
  { name: 'Bottling line fixed costs', gameVal: gf('Bottling lines fixed costs'), modelRe: /^Bottling line fixed/ },
  { name: 'Permanent employees (bottling)', gameVal: gf('Permanent employees'), modelRe: /^Permanent employees \(bottling\)/ },
  { name: 'Flexible manpower (bottling)', gameVal: gf('Flexible manpower'), modelRe: /^Flexible manpower \(bottling\)/ },
  { name: 'Outsourcing (bottling)', gameVal: gf('Outsourcing'), modelRe: /^Outsourcing \(bottling\)/ },
  { name: 'Mixer fixed costs', gameVal: gf('Mixer fixed costs'), modelRe: /^Mixer fixed/ },
  { name: 'Mixer variable costs', gameVal: gf('Mixer variable costs'), modelRe: /^Mixer variable/ },
  { name: 'TOTAL Production costs', gameVal: gf('Production costs'), modelRe: /^Production costs$/ },
  { name: 'TOTAL COGS', gameVal: gf('Cost of goods sold'), modelRe: /^Cost of goods sold/, modelVal: (r) => r.finance.cogs },
  { name: 'TOTAL Gross margin', gameVal: gf('Gross margin'), modelRe: /^Gross margin$/, modelVal: (r) => r.finance.grossMargin },
  { name: 'Overhead – Energy', gameVal: gf('Energy'), modelRe: /^Energy$/ },
  { name: 'Overhead – Water', gameVal: gf('Water'), modelRe: /^Water$/ },
  { name: 'Overhead – Other', gameVal: gf('Other'), modelRe: /^Other$/ },
  { name: 'Interest on components', gameVal: gf('Interest components'), modelRe: /^Interest on components$/ },
  { name: 'Interest on products', gameVal: gf('Interest products'), modelRe: /^Interest on products$/ },
  { name: 'Pallet locations RM warehouse', gameVal: gf('Pallet locations raw materials warehouse'), modelRe: /^Pallet locations raw/ },
  { name: 'Overflow RM warehouse', gameVal: gf('Overflow raw materials warehouse'), modelRe: /^Overflow raw/ },
  { name: 'Outsourcing tank yard', gameVal: gf('Outsourcing tank yard'), modelRe: /tank yard/i },
  { name: 'Pallet locations FG warehouse', gameVal: gf('Pallet locations finished goods warehouse'), modelRe: /^Pallet locations finished/ },
  { name: 'Overflow FG warehouse', gameVal: gf('Overflow finished goods warehouse'), modelRe: /^Overflow finished/ },
  { name: 'Costs of scrap', gameVal: gf('Costs of scrap'), modelRe: /^Costs of scrap$/ },
  { name: 'Inbound permanent employees', gameVal: gf('Inbound permanent employees'), modelRe: /^Inbound permanent/ },
  { name: 'Inbound flexible manpower', gameVal: gf('Inbound flexible manpower'), modelRe: /^Inbound flexible/ },
  { name: 'Raw materials inspection', gameVal: gf('Raw materials inspection'), modelRe: /^Raw materials inspection/ },
  { name: 'Outbound permanent employees', gameVal: gf('Outbound permanent employees'), modelRe: /^Outbound permanent/ },
  { name: 'Outbound flexible manpower', gameVal: gf('Outbound flexible manpower'), modelRe: /^Outbound flexible/ },
  { name: 'Inbound order lines', gameVal: gf('Inbound order lines'), modelRe: /^Inbound order lines$/ },
  { name: 'Inbound orders', gameVal: gf('Inbound orders'), modelRe: /^Inbound orders$/ },
  { name: 'Contracted suppliers', gameVal: gf('Contracted suppliers'), modelRe: /^Contracted suppliers$/ },
  { name: 'Outbound order lines', gameVal: gf('Outbound order lines'), modelRe: /^Outbound order lines$/ },
  { name: 'Outbound orders', gameVal: gf('Outbound orders'), modelRe: /^Outbound orders$/ },
  { name: 'Distribution costs', gameVal: gf('Distribution costs'), modelRe: /^Distribution costs$/ },
  { name: 'Project – SMED', gameVal: gf('SMED'), modelRe: /^SMED/ },
  { name: 'Project – Increase speed', gameVal: gf('Increase speed'), modelRe: /^Increase speed/ },
  { name: 'Project – Solve breakdowns training', gameVal: gf('Solve breakdowns training'), modelRe: /^Solve breakdowns training/ },
  { name: 'Interest (Payment terms)', gameVal: gf('Interest'), modelRe: /^Interest$/ },
  { name: 'TOTAL Indirect cost', gameVal: gf('Indirect cost'), modelRe: /^Indirect cost$/, modelVal: (r) => r.finance.indirectCost },
  { name: 'OPERATING PROFIT', gameVal: gf('Operating profit'), modelRe: /^Operating profit$/, modelVal: (r) => r.finance.operatingProfit },
  { name: 'Inv – Fixed', gameVal: gf('Fixed'), modelRe: /^Fixed$/ },
  { name: 'Inv – Stock', gameVal: gf('Stock'), modelRe: /^Stock$/ },
  { name: 'Inv – Machines', gameVal: gf('Machines'), modelRe: /^Machines$/ },
  { name: 'Inv – Payment terms', gameVal: gf('Payment terms'), modelRe: /^Payment terms$/ },
  { name: 'TOTAL Investment', gameVal: gf('Investment'), modelRe: /^Investment$/, modelVal: (r) => r.finance.investment },
];

for (const row of PNL_MAP) {
  const ma = row.modelVal ? row.modelVal(rAct) : finVal(rAct, row.modelRe);
  const me = row.modelVal ? row.modelVal(rEst) : finVal(rEst, row.modelRe);
  const da = ma - row.gameVal;
  const de = me - row.gameVal;
  const flag = Math.abs(da) > 10000 ? '  <-- >€10k!' : '';
  console.log(`  ${row.name.padEnd(36)} | Game=${eur(row.gameVal).padStart(11)} | ModAct=${eur(ma).padStart(11)} | Diff=${sgnEur(da).padStart(10)} | ModEst=${eur(me).padStart(11)} (${sgnEur(de)})${flag}`);
}

// Check if RM inspection row is missing in model!
console.log('\n  [CHECK] Dòng "Raw materials inspection" trong finance.rows của model:', rAct.finance.rows.filter((x) => /inspect/i.test(x.label)));

// ==================== 3. CHI TIẾT VẬN HÀNH: GAME VS MODEL(ACT) ====================
console.log('\n=== 3. CHI TIẾT KHÁCH / SKU / NL / DÂY CHUYỀN / KHO (GAME VS MODEL NCC THẬT) ===');
console.log('--- Khách hàng ---');
for (const cu of rAct.sales.customers) {
  const gc = (g.customers as any)[cu.customer];
  console.log(`  ${cu.customer.padEnd(6)}: SL game=${pct(gc.slOrderLines)} vs mod=${pct(cu.slOrderLines)} (${sgnPts(cu.slOrderLines - gc.slOrderLines)}đ) | CI game=${(g.decisions.sales as any)[cu.customer]['Contract index']} vs mod=${cu.contractIndex.toFixed(4)} | bonus game=${eur(gc.bonus)} vs mod=${eur(cu.penalty)} (${sgnEur(cu.penalty - gc.bonus)})`);
}
console.log('--- 6 SKU ---');
for (const p of rAct.sc.products) {
  const gp = g.products[p.sku];
  console.log(`  ${p.sku.padEnd(12)}: SLp game=${pct(gp.slPieces)} mod=${pct(p.slPiecesEst)} (${sgnPts(p.slPiecesEst - gp.slPieces)}đ) | SLol game=${pct(gp.slOrderLines)} mod=${pct(p.sheet.slOrderLines.value!)} | obs game=${pct(gp.obsolete)} mod=${pct(p.obsoleteEst!)} (${sgnPts(p.obsoleteEst! - gp.obsolete)}đ) | stkW game=${gp.stockWeeks.toFixed(1)} mod=${p.avgStockWeeks.toFixed(1)} | stkV game=${eur(gp.stockValue)} mod=${eur(p.stockValue)} (${sgnEur(p.stockValue - gp.stockValue)}) | adh game=${pct(gp.adherence)} mod=${pct(p.sheet.planAdherence.value!)}`);
}
console.log('--- 5 Nguyên liệu (Model actual vs est vs Game) ---');
for (const c of COMPONENTS) {
  const gc = g.components[c];
  const ma = rAct.purchasing.components.find((x) => x.key === c)!;
  const me = rEst.purchasing.components.find((x) => x.key === c)!;
  const sca = rAct.sc.components.find((x) => x.key === c)!;
  console.log(`  ${c.padEnd(10)} (${gc.supplier.padEnd(11)}): rel game=${pct(gc.reliability)} est=${pct(me.reliability)} | rej game=${pct(gc.rejection)} est=${pct(me.rejection)} | avail game=${pct(gc.availability)} modAct=${pct(sca.availability)} | PV game=${eur(gc.purchaseValue)} modAct=${eur(ma.purchaseValue)} (${sgnEur(ma.purchaseValue - gc.purchaseValue)}) | trans game=${eur(gc.transport)} modAct=${eur(ma.transportCost)} | deliv game=${gc.deliveries} modAct=${ma.deliveriesPerRound.toFixed(1)} | ordSz game=${gc.orderSize} modAct=${Math.round(sca.orderUnits)} | stkW game=${gc.stockWeeks} modAct=${sca.sheet.stockWeeks.value!.toFixed(2)} | stkV game=${eur(gc.stockValue)} modAct=${eur(sca.stockValue)} (${sgnEur(sca.stockValue - gc.stockValue)})`);
}
console.log('--- Dây chuyền & Kho ---');
console.log(`  Line run/chg/brk(+PM)/unused/OT/adh: game=${g.line.run}/${g.line.changeover}/${g.line.breakdown}/${g.line.unused}/${g.line.overtime}/${pct(g.line.adherence)} | modAct=${rAct.ops.line.run.toFixed(1)}/${rAct.ops.line.changeover.toFixed(1)}/${rAct.ops.line.breakdown.toFixed(1)}(+PM ${rAct.ops.line.maintenance.toFixed(1)})/${rAct.ops.line.unused.toFixed(1)}/${rAct.ops.line.overtime.toFixed(1)}/${pct(rAct.ops.line.planAdherence)}`);
console.log(`  RM wh usage/ovf%/h/flexFTE/flex€ : game=${g.warehouses.rm.usage}/${pct(g.warehouses.rm.overflow)}/${g.warehouses.rm.hoursPerWeek}/${g.warehouses.rm.flexFte}/${eur(gf('Inbound flexible manpower'))} | modAct=${rAct.ops.rm.avgPallets.toFixed(0)}/${pct(rAct.ops.rm.overflowShare)}/${rAct.ops.rm.hoursPerWeek.toFixed(1)}/${(rAct.ops.rm.flexHours / 1040).toFixed(2)}/${eur(rAct.ops.rm.flexCost)}`);
console.log(`  FG wh usage/ovf%/h/flexFTE/flex€ : game=${g.warehouses.fg.usage}/${pct(g.warehouses.fg.overflow)}/${g.warehouses.fg.hoursPerWeek}/${g.warehouses.fg.flexFte}/${eur(gf('Outbound flexible manpower'))} | modAct=${rAct.ops.fg.avgPallets.toFixed(0)}/${pct(rAct.ops.fg.overflowShare)}/${rAct.ops.fg.hoursPerWeek.toFixed(1)}/${(rAct.ops.fg.flexHours / 1040).toFixed(2)}/${eur(rAct.ops.fg.flexCost)}`);
console.log(`  Tank yard tankDays/wk & cost     : game=${g.warehouses.tankYardTankDaysPerWeek} / ${eur(gf('Outsourcing tank yard'))} | modAct=${(rAct.ops.tankYard.tankDays / 26).toFixed(1)} / ${eur(rAct.ops.tankYard.cost)}`);
const kAct = (l: string) => buildKpis(d, rAct, r0).find((x) => x.label === l)?.scenario ?? NaN;
console.log(`  KPI tổng: Obsolete game=1.90% modAct=${pct(kAct('Obsolete products (%)'))} | SL OL game=97.81% modAct=${pct(kAct('Service level outbound order lines'))} | StkCompW game=3.37 modAct=${kAct('Stock components (weeks)').toFixed(2)} | StkProdW game=3.37 modAct=${kAct('Stock products (weeks)').toFixed(2)}`);

// ==================== 4. CHẤM TỪNG QUYẾT ĐỊNH KHÁC R0 (ĐỔI RIÊNG TỪNG Ô VỀ R0 TRÊN MODEL NCC THẬT) ====================
console.log('\n=== 4. CHẤM TỪNG QUYẾT ĐỊNH KHÁC R0 (Δ = ĐÃ NỘP − KHI TRẢ Ô ĐÓ VỀ R0, SỐ NCC THẬT) ===');
function delta(label: string, mut: (inp: Inputs) => void) {
  const alt = structuredClone(inpAct);
  mut(alt);
  const res = simulate(alt, d);
  const dOp = rAct.finance.operatingProfit - res.finance.operatingProfit;
  const dInv = rAct.finance.investment - res.finance.investment;
  const dRoi = rAct.finance.roi - res.finance.roi;
  console.log(`  ${label.padEnd(46)} | AltROI=${pct(res.finance.roi).padStart(7)} | ΔOP=${sgnEur(dOp).padStart(10)} | ΔInv=${sgnEur(dInv).padStart(10)} | ΔROI=${sgnPts(dRoi).padStart(7)}đ`);
}

console.log('--- OPERATIONS ---');
delta('Shifts: 3 → 4 ca', (x) => { x.ops.shifts = inpR0.ops.shifts; });
delta('SMED: false → true', (x) => { x.ops.smed = inpR0.ops.smed; });
delta('Increase speed: false → true', (x) => { x.ops.increaseSpeed = inpR0.ops.increaseSpeed; });
delta('PM: None → Minimal (A little)', (x) => { x.ops.preventiveMaintenance = inpR0.ops.preventiveMaintenance; });
delta('Training breakdown: false → true', (x) => { x.ops.breakdownTraining = inpR0.ops.breakdownTraining; });
delta('Kho NL: 1700 → 500 chỗ', (x) => { x.ops.rmPalletLocations = inpR0.ops.rmPalletLocations; });
delta('Kho NL FTE: 3 → 2 FTE', (x) => { x.ops.rmFte = inpR0.ops.rmFte; });
delta('Intake time: 5 → 3 ngày', (x) => { x.ops.intakeDays = inpR0.ops.intakeDays; });
delta('Kho TP: 1200 → 1465 chỗ', (x) => { x.ops.fgPalletLocations = inpR0.ops.fgPalletLocations; });
delta('Kho TP FTE: 5 → 3 FTE', (x) => { x.ops.fgFte = inpR0.ops.fgFte; });
delta('RM Inspection: Mango+VitC (false → true)', (x) => { x.ops.rmInspection.Mango = false; x.ops.rmInspection['Vitamin C'] = false; });

console.log('--- SUPPLY CHAIN: THÀNH PHẨM (từng SKU) ---');
for (const sku of SKUS) {
  const cur = inpAct.sc.products[sku], b = inpR0.sc.products[sku];
  if (cur.productionIntervalDays !== b.productionIntervalDays) {
    delta(`FG ${sku}: interval ${b.productionIntervalDays} → ${cur.productionIntervalDays}d`, (x) => { x.sc.products[sku].productionIntervalDays = b.productionIntervalDays; });
  }
  if (cur.safetyStockWeeks !== b.safetyStockWeeks) {
    delta(`FG ${sku}: SS ${b.safetyStockWeeks} → ${cur.safetyStockWeeks}w`, (x) => { x.sc.products[sku].safetyStockWeeks = b.safetyStockWeeks; });
  }
  if (cur.productionIntervalDays !== b.productionIntervalDays && cur.safetyStockWeeks !== b.safetyStockWeeks) {
    delta(`FG ${sku}: CẢ interval + SS`, (x) => { x.sc.products[sku] = structuredClone(b); });
  }
}
delta('FG TẤT CẢ 6 SKU (interval + SS)', (x) => { x.sc.products = structuredClone(inpR0.sc.products); });

console.log('--- SUPPLY CHAIN: NGUYÊN LIỆU (từng NL) ---');
for (const c of COMPONENTS) {
  const cur = inpAct.sc.components[c], b = inpR0.sc.components[c];
  delta(`RM ${c}: SS ${b.safetyStockWeeks} → ${cur.safetyStockWeeks}w`, (x) => { x.sc.components[c].safetyStockWeeks = b.safetyStockWeeks; });
  delta(`RM ${c}: lot ${b.lotSizeWeeks} → ${cur.lotSizeWeeks}w`, (x) => { x.sc.components[c].lotSizeWeeks = b.lotSizeWeeks; });
  delta(`RM ${c}: CẢ SS + lot`, (x) => { x.sc.components[c] = structuredClone(b); });
}
delta('RM TẤT CẢ 5 NL (SS + lot)', (x) => { x.sc.components = structuredClone(inpR0.sc.components); });

console.log('--- PURCHASING (NCC + điều khoản) ---');
// Helper to clear ciGame when reverting a single term on same supplier
function revertPurTerm(x: Inputs, c: ComponentKey, fn: (t: any) => void) {
  fn(x.purchasing.terms[c]);
  x.purchasing.terms[c].ciGame = null;
}
delta('Pack (Tight): toàn bộ R0 (Pallet, pay4, 92%)', (x) => { x.purchasing.terms.Pack = structuredClone(inpR0.purchasing.terms.Pack); });
delta('Pack (Tight): tradeUnit Pallet → FTL', (x) => { revertPurTerm(x, 'Pack', (t) => { t.tradeUnit = inpR0.purchasing.terms.Pack.tradeUnit; }); });
delta('Pack (Tight): agreedRel 92% → 87%', (x) => { revertPurTerm(x, 'Pack', (t) => { t.agreedReliability = 0.92; t.reliabilityActual = null; }); });
delta('Pack (Tight): pay 4 → 8 tuần', (x) => { revertPurTerm(x, 'Pack', (t) => { t.paymentTermWeeks = 4; }); });

delta('PET: đổi L\'astique (R0) → Transparant', (x) => { x.purchasing.suppliers.PET = inpR0.purchasing.suppliers.PET; x.purchasing.terms.PET = structuredClone(inpR0.purchasing.terms.PET); });
delta('PET: L\'astique (FTL/1d/pay8/94%) → Transparant', (x) => {
  x.purchasing.suppliers.PET = "L'astique";
  x.purchasing.terms.PET = { transport: 'Truck', tradeUnit: 'FTL', quality: 'High', deliveryWindow: '1 day', paymentTermWeeks: 8, agreedReliability: 0.94, ciGame: null, reliabilityActual: null, rejectionActual: null };
});
delta('PET (Transparant): pay 4 → 8 tuần', (x) => { revertPurTerm(x, 'PET', (t) => { t.paymentTermWeeks = 4; }); });
delta('PET (Transparant): agreedRel 98% → 93%', (x) => { revertPurTerm(x, 'PET', (t) => { t.agreedReliability = 0.98; t.reliabilityActual = null; }); });

delta('Orange: đổi Laranja (R0) → Squeeze (Tank)', (x) => { x.purchasing.suppliers.Orange = inpR0.purchasing.suppliers.Orange; x.purchasing.terms.Orange = structuredClone(inpR0.purchasing.terms.Orange); });
delta('Orange: Laranja (Tank/2d/pay8/93%) → Squeeze', (x) => {
  x.purchasing.suppliers.Orange = 'Laranja Grande';
  x.purchasing.terms.Orange = { transport: 'Boat', tradeUnit: 'Tank', quality: 'High', deliveryWindow: '2 days', paymentTermWeeks: 8, agreedReliability: 0.93, ciGame: null, reliabilityActual: null, rejectionActual: null };
});
delta('Orange (Squeeze): tradeUnit IBC → Tank', (x) => { revertPurTerm(x, 'Orange', (t) => { t.tradeUnit = 'IBC'; }); });
delta('Orange (Squeeze): pay 4 → 8 tuần', (x) => { revertPurTerm(x, 'Orange', (t) => { t.paymentTermWeeks = 4; }); });
delta('Orange (Squeeze): agreedRel 93% → 88%', (x) => { revertPurTerm(x, 'Orange', (t) => { t.agreedReliability = 0.93; t.reliabilityActual = null; }); });

delta('Mango (Bio Mango): toàn bộ R0 (Poor/pay4/96%)', (x) => { x.purchasing.terms.Mango = structuredClone(inpR0.purchasing.terms.Mango); });
delta('Mango (Bio Mango): quality Poor → High (E6)', (x) => { revertPurTerm(x, 'Mango', (t) => { t.quality = 'Poor'; t.rejectionActual = null; }); });
delta('Mango (Bio Mango): agreedRel 96% → 98% (E3b)', (x) => { revertPurTerm(x, 'Mango', (t) => { t.agreedReliability = 0.96; t.reliabilityActual = null; }); });
delta('Mango (Bio Mango): pay 4 → 8 tuần', (x) => { revertPurTerm(x, 'Mango', (t) => { t.paymentTermWeeks = 4; }); });

delta('VitC: đổi Dose (R0) → C Plus Plus (Boat/IBC)', (x) => { x.purchasing.suppliers['Vitamin C'] = inpR0.purchasing.suppliers['Vitamin C']; x.purchasing.terms['Vitamin C'] = structuredClone(inpR0.purchasing.terms['Vitamin C']); });
delta('VitC: Dose (IBC/2d/pay8/93%) → C Plus Plus', (x) => {
  x.purchasing.suppliers['Vitamin C'] = 'Dose';
  x.purchasing.terms['Vitamin C'] = { transport: 'Truck', tradeUnit: 'IBC', quality: 'Middle', deliveryWindow: '2 days', paymentTermWeeks: 8, agreedReliability: 0.93, ciGame: null, reliabilityActual: null, rejectionActual: null };
});
delta('VitC (C Plus Plus): pay 6 → 8 tuần', (x) => { revertPurTerm(x, 'Vitamin C', (t) => { t.paymentTermWeeks = 6; }); });
delta('VitC (C Plus Plus): agreedRel 95% → 90%', (x) => { revertPurTerm(x, 'Vitamin C', (t) => { t.agreedReliability = 0.95; t.reliabilityActual = null; }); });

delta('TẤT CẢ 5 NCC: Payment term R0 (4/4/4/4/6) → 8w', (x) => {
  for (const c of COMPONENTS) revertPurTerm(x, c, (t) => { t.paymentTermWeeks = inpR0.purchasing.terms[c].paymentTermWeeks; });
});

console.log('--- SALES ---');
delta('Sales SL hứa: 90% (R0) → 92% (cả 3 khách)', (x) => { for (const cu of ['Super', 'Convi', 'SAVE']) { x.sales.customers[cu].serviceLevel = 0.90; x.sales.customers[cu].ciGame = null; } });
for (const cu of ['Super', 'Convi', 'SAVE']) {
  delta(`Sales SL hứa ${cu}: 90% → 92%`, (x) => { x.sales.customers[cu].serviceLevel = 0.90; x.sales.customers[cu].ciGame = null; });
}
delta('Sales Shelf life: 75% (R0) → 68% (cả 3 khách)', (x) => { for (const cu of ['Super', 'Convi', 'SAVE']) { x.sales.customers[cu].shelfLife = 0.75; x.sales.customers[cu].ciGame = null; } });
delta('Sales Payment term: R0 (5/4/2w) → 1w (cả 3)', (x) => { for (const cu of ['Super', 'Convi', 'SAVE']) { x.sales.customers[cu].paymentTermWeeks = inpR0.sales.customers[cu].paymentTermWeeks; x.sales.customers[cu].ciGame = null; } });
for (const cu of ['Super', 'Convi', 'SAVE']) {
  delta(`Sales Payment term ${cu}: ${inpR0.sales.customers[cu].paymentTermWeeks}w → 1w`, (x) => { x.sales.customers[cu].paymentTermWeeks = inpR0.sales.customers[cu].paymentTermWeeks; x.sales.customers[cu].ciGame = null; });
}

console.log('\n--- PHẢN CHỨNG SALES (nếu đã hứa SL cao hơn / shelf life cao hơn trên model hiện tại) ---');
for (const sl of [0.95, 0.96, 0.97, 0.98]) {
  const alt = structuredClone(inpAct);
  for (const cu of ['Super', 'Convi', 'SAVE']) { alt.sales.customers[cu].serviceLevel = sl; alt.sales.customers[cu].ciGame = null; }
  const res = simulate(alt, d);
  console.log(`  Nếu hứa SL ${(sl * 100).toFixed(0)}% cả 3 khách: ROI=${pct(res.finance.roi)} (Δ ${sgnPts(res.finance.roi - rAct.finance.roi)}đ, ΔOP ${sgnEur(res.finance.operatingProfit - rAct.finance.operatingProfit)})`);
}
for (const sh of [0.72, 0.75, 0.78, 0.80]) {
  const alt = structuredClone(inpAct);
  for (const cu of ['Super', 'Convi', 'SAVE']) { alt.sales.customers[cu].shelfLife = sh; alt.sales.customers[cu].ciGame = null; }
  const res = simulate(alt, d);
  console.log(`  Nếu hứa Shelf life ${(sh * 100).toFixed(0)}% cả 3 khách: ROI=${pct(res.finance.roi)} (Δ ${sgnPts(res.finance.roi - rAct.finance.roi)}đ, ΔOP ${sgnEur(res.finance.operatingProfit - rAct.finance.operatingProfit)}, obs=${pct(buildKpis(d, res, r0).find((k) => k.label === 'Obsolete products (%)')!.scenario!)})`);
}
