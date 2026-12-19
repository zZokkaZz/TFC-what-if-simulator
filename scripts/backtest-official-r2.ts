/**
 * BACKTEST ROUND 2 VÒNG CHÍNH THỨC: chạy lại đúng bộ B+ đã nộp (notes/round2_official_patch.json #3, ghi đè bộ R2 đang nhập)
 * và so TỪNG DÒNG với kết quả thật (data/official/TFC_Official_R2_KQ.xlsx → src/data/official/round2_results.json).
 *
 * Hai phép đo (như backtest official R1):
 *  - "NCC thật": nhập CI / reliability / rejection THẬT của 5 NCC (như đội nhập ô "số game" sau round) → đo lỗi CẤU TRÚC của model;
 *  - "NCC ước lượng": đúng thứ đội thấy trên web lúc nộp (ROI model 32,25%).
 * Số game đọc từ JSON (đã có test so từng ô với Excel), không gõ tay. Số model là [model] — KHÔNG phải số game.
 *
 * Chạy: npx tsx scripts/backtest-official-r2.ts            → bảng markdown (dán vào OFFICIAL_R2_ANALYSIS.md)
 *       npx tsx scripts/backtest-official-r2.ts --json     → JSON để script khác dùng
 */
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import gj from '../src/data/official/round2_results.json';
import type { ComponentKey, Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR2Results } from '../src/data/officialR2ResultsTypes';
import type { Inputs, Results } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { buildKpis } from '../src/model/kpi';
import { promoFactor } from '../src/model/sales';

process.env.OFFICIAL_R2 = '1'; // scripts/eval.ts đọc biến này lúc nạp: gốc = bộ R2 đang nhập (= quyết định R1 đã nộp)
const { apply } = await import('./eval');

export const d = off as unknown as Round0Data;
export const g = gj as unknown as OfficialR2Results;
const plans = JSON.parse(readFileSync('notes/round2_official_patch.json', 'utf8'));
export const BPLUS_PATCH = plans[3].patch;
if (!/B\+/.test(plans[3].name)) throw new Error('notes/round2_official_patch.json #3 không phải B+');

/** Patch B+ + số NCC thật của game (CI decision log, reliability / rejection thực tế). */
export function actualSupplierPatch(patch: any) {
  const p = structuredClone(patch);
  p.purchasing ??= {}; p.purchasing.terms ??= {};
  for (const c of Object.keys(g.components) as ComponentKey[]) {
    const t = (p.purchasing.terms[c] ??= {});
    t.ciGame = g.decisions.purchasing[c]['Contract index'];
    t.reliabilityActual = g.components[c].reliability;
    t.rejectionActual = g.components[c].rejection;
  }
  return p;
}
export const inputsEst: Inputs = apply(BPLUS_PATCH);
export const inputsAct: Inputs = apply(actualSupplierPatch(BPLUS_PATCH));
export const resEst = simulate(inputsEst, d);
export const resAct = simulate(inputsAct, d);
const resR0 = simulate(baselineInputs(d), d);

// ---------------- P&L: dòng game ↔ dòng model ----------------
type Sign = 1 | -1; // +1: doanh thu (game cao hơn → ROI cao hơn); −1: chi phí
interface PnlMap { game: string; parent?: string; model: RegExp | null; sign: Sign; group: string }
const P: PnlMap[] = [
  ...['Super', 'Convi', 'SAVE'].map((c) => ({ game: c, parent: 'Contracted sales revenue', model: new RegExp(`^Contracted sales – ${c}$`), sign: 1 as Sign, group: 'Doanh thu' })),
  ...['Super', 'Convi', 'SAVE'].map((c) => ({ game: c, parent: 'Service level', model: new RegExp(`^Penalty service level – ${c}$`), sign: 1 as Sign, group: 'Thưởng / phạt SL' })),
  ...['Tight', 'Transparant', 'Squeeze', 'Bio Mango', 'C Plus Plus'].map((s) => ({ game: s, parent: 'Purchase value', model: new RegExp(`^${s} \\(`), sign: -1 as Sign, group: 'Mua NL' })),
  { game: 'Bottling lines fixed costs', model: /^Bottling line fixed costs$/, sign: -1, group: 'Sản xuất' },
  { game: 'Permanent employees', parent: 'Production costs', model: /^Permanent employees \(bottling\)$/, sign: -1, group: 'Sản xuất' },
  { game: 'Flexible manpower', parent: 'Production costs', model: /^Flexible manpower \(bottling\)$/, sign: -1, group: 'Sản xuất' },
  { game: 'Outsourcing', parent: 'Production costs', model: /^Outsourcing \(bottling\)$/, sign: -1, group: 'Sản xuất' },
  { game: 'Mixer fixed costs', model: /^Mixer fixed costs$/, sign: -1, group: 'Sản xuất' },
  { game: 'Mixer variable costs', model: /^Mixer variable costs$/, sign: -1, group: 'Sản xuất' },
  { game: 'Energy', model: /^Energy$/, sign: -1, group: 'Overhead' },
  { game: 'Water', model: /^Water$/, sign: -1, group: 'Overhead' },
  { game: 'Other', model: /^Other$/, sign: -1, group: 'Overhead' },
  { game: 'Interest components', model: /^Interest on components$/, sign: -1, group: 'Lãi tồn kho' },
  { game: 'Interest products', model: /^Interest on products$/, sign: -1, group: 'Lãi tồn kho' },
  { game: 'Pallet locations raw materials warehouse', model: /^Pallet locations raw materials warehouse$/, sign: -1, group: 'Kho' },
  { game: 'Overflow raw materials warehouse', model: /^Overflow raw materials warehouse$/, sign: -1, group: 'Kho' },
  { game: 'Outsourcing tank yard', model: /^Outsourcing tank yard$/, sign: -1, group: 'Kho' },
  { game: 'Pallet locations finished goods warehouse', model: /^Pallet locations finished goods warehouse$/, sign: -1, group: 'Kho' },
  { game: 'Overflow finished goods warehouse', model: /^Overflow finished goods warehouse$/, sign: -1, group: 'Kho' },
  { game: 'Costs of scrap', model: /^Costs of scrap$/, sign: -1, group: 'Rủi ro' },
  { game: 'Inbound permanent employees', model: /^Inbound permanent employees$/, sign: -1, group: 'Handling' },
  { game: 'Inbound flexible manpower', model: /^Inbound flexible manpower$/, sign: -1, group: 'Handling' },
  { game: 'Raw materials inspection', model: /^Raw materials inspection$/, sign: -1, group: 'Handling' },
  { game: 'Outbound permanent employees', model: /^Outbound permanent employees$/, sign: -1, group: 'Handling' },
  { game: 'Outbound flexible manpower', model: /^Outbound flexible manpower$/, sign: -1, group: 'Handling' },
  { game: 'Inbound order lines', model: /^Inbound order lines$/, sign: -1, group: 'Admin' },
  { game: 'Inbound orders', model: /^Inbound orders$/, sign: -1, group: 'Admin' },
  { game: 'Contracted suppliers', model: /^Contracted suppliers$/, sign: -1, group: 'Admin' },
  { game: 'Outbound order lines', model: /^Outbound order lines$/, sign: -1, group: 'Admin' },
  { game: 'Outbound orders', model: /^Outbound orders$/, sign: -1, group: 'Admin' },
  { game: 'Distribution costs', model: /^Distribution costs$/, sign: -1, group: 'Phân phối' },
  { game: 'Solve breakdowns training', model: /^Solve breakdowns training/, sign: -1, group: 'Dự án' },
  { game: 'SMED', model: /^SMED action/, sign: -1, group: 'Dự án' },
  { game: 'Increase speed', model: /^Increase speed/, sign: -1, group: 'Dự án' },
  { game: 'Interest', parent: 'Indirect cost', model: /^Interest$/, sign: -1, group: 'Lãi' },
];
const gfin = (label: string, parent?: string) => {
  const r = g.finance.find((x) => x.label === label && (parent === undefined || x.parent === parent));
  if (!r) throw new Error(`thiếu dòng game ${label} (${parent})`);
  return r.r2;
};
const mrow = (res: Results, re: RegExp | null) => (re ? res.finance.rows.find((x) => re.test(x.label) && x.group !== 'TỔNG' && x.group !== 'Investment')?.value ?? 0 : 0);
const minv = (res: Results, label: string) => res.finance.rows.find((x) => x.group === 'Investment' && x.label === label)?.value ?? NaN;

export interface PnlLine { group: string; label: string; game: number; model: number; diff: number; roiPts: number; modelEst: number }
export function pnlLines(res: Results = resAct, resE: Results = resEst): PnlLine[] {
  const invG = gfin('Investment');
  return P.map((m) => {
    const game = gfin(m.game, m.parent), model = mrow(res, m.model);
    return { group: m.group, label: m.parent && m.group !== 'Sản xuất' ? `${m.game}` : m.game, game, model, diff: game - model, roiPts: (m.sign * (game - model)) / invG * 100, modelEst: mrow(resE, m.model) };
  });
}
/** Tách chênh ROI game − model = Σ dòng P&L (ΔOP ÷ Investment game) + hiệu ứng Investment (OP model × (1/Inv game − 1/Inv model)). */
export function roiBridge(res: Results = resAct) {
  const lines = pnlLines(res, res);
  const invG = gfin('Investment'), opG = gfin('Operating profit');
  const opM = res.finance.operatingProfit, invM = res.finance.investment;
  const sumLines = lines.reduce((s, l) => s + l.roiPts, 0);
  const invEffect = opM * (1 / invG - 1 / invM) * 100;
  return { roiGame: gfin('ROI') * 100, roiModel: res.finance.roi * 100, opG, opM, invG, invM, sumLines, invEffect, residual: (opG / invG - opM / invM) * 100 - sumLines - invEffect };
}

// ---------------- chi tiết vận hành ----------------
const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
/** Số kiểu Việt Nam: phẩy thập phân, chấm hàng nghìn (như các file phân tích khác). */
const fx = (x: number, k = 1) => x.toFixed(k).replace('.', ',');
const pct = (x: number, k = 1) => `${fx(x * 100, k)}%`;
const vn = (x: number) => String(x).replace('.', ','); // số game chép nguyên, chỉ đổi dấu thập phân
const eur = (x: number) => Math.round(x).toLocaleString('vi-VN');
const sgn = (x: number, f: (v: number) => string) => (x > 0 ? '+' : x < 0 ? '−' : '±') + f(Math.abs(x));

export function kpiCompare(res: Results = resAct) {
  const k = buildKpis(d, res, resR0);
  const kv = (l: string) => k.find((x) => x.label === l)?.scenario ?? NaN;
  const rev = res.finance.realizedRevenue;
  const tot = (l: string) => res.finance.rows.find((x) => x.group === 'TỔNG' && x.label === l)?.value ?? NaN;
  const stockCosts = ['Interest on components', 'Interest on products', 'Pallet locations raw materials warehouse', 'Overflow raw materials warehouse',
    'Outsourcing tank yard', 'Pallet locations finished goods warehouse', 'Overflow finished goods warehouse', 'Costs of scrap']
    .reduce((s, l) => s + (res.finance.rows.find((x) => x.label === l)?.value ?? 0), 0);
  const stockComp = res.sc.components ? res.sc.components.reduce((s: number, c: any) => s + (c.stockValue ?? 0), 0) : NaN;
  const stockProd = res.sc.products.reduce((s, p) => s + p.stockValue, 0);
  const custW = res.sales.customers.reduce((s, c) => s + c.revenue, 0);
  const shelf = res.sales.customers.reduce((s, c: any) => s + (c.attainedShelfLife ?? NaN) * c.revenue, 0) / custW;
  const gk = (l: string) => g.kpis.find((x) => x.kpi === l)?.rounds['2'] ?? NaN;
  const gb = (l: string) => g.benchmark.find((x) => x.kpi === l);
  const rows: [string, number, number][] = [
    ['ROI (%)', gk('ROI (%)'), res.finance.roi],
    ['Rejection components (%)', gk('Rejection components (%)'), kv('Rejection components (%)')],
    ['Availability components (%)', gk('Availability components (%)'), kv('Availability components (%)')],
    ['Raw material costs (%)', gk('Raw material costs (%)'), kv('Raw material costs (%)')],
    ['Production plan adherence', gk('Production plan adherence'), res.ops.line.planAdherence],
    ['Production costs (%)', gk('Production costs (%)'), tot('Production costs') / rev],
    ['Shelf life customer (%)', gk('Shelf life customer (%)'), shelf],
    ['Revenue (customer)', gk('Revenue (customer)'), rev],
    ['Profit (%)', gk('Profit (%)'), res.finance.operatingProfit / rev],
    ['Stock components (value)', gk('Stock components (value)'), stockComp],
    ['Stock products (value)', gk('Stock products (value)'), stockProd],
    ['Stock costs (%)', gk('Stock costs (%)'), stockCosts / rev],
    ['Gross margin (customer)', gb('Gross margin (customer)')?.value ?? NaN, kv('Gross margin (customer)')],
    ['Obsolete products (%)', gb('Obsolete products (%)')?.value ?? NaN, kv('Obsolete products (%)')],
    ['Service level outbound order lines', gb('Service level outbound order lines')?.value ?? NaN, kv('Service level outbound order lines')],
  ];
  return rows.map(([label, game, model]) => {
    const b = g.benchmark.find((x) => x.kpi === label);
    return { label, game, model, bandLow: b?.bandLow ?? null, bandHigh: b?.bandHigh ?? null };
  });
}

function md(res: Results, resE: Results) {
  const out: string[] = [];
  const br = roiBridge(res);
  out.push('### A. Tổng', '', '| | Game R2 | Model, NCC thật | Model, NCC ước lượng (lúc nộp) |', '|---|---:|---:|---:|');
  out.push(`| ROI | ${pct(gfin('ROI'), 2)} | ${pct(res.finance.roi, 2)} | ${pct(resE.finance.roi, 2)} |`);
  for (const [l, a, b] of [['Realized revenue', res.finance.realizedRevenue, resE.finance.realizedRevenue], ['Operating profit', res.finance.operatingProfit, resE.finance.operatingProfit],
    ['Investment', res.finance.investment, resE.finance.investment]] as [string, number, number][]) out.push(`| ${l} | ${eur(gfin(l))} | ${eur(a)} | ${eur(b)} |`);
  out.push('', `Cầu nối ROI (game − model NCC thật = ${sgn(br.roiGame - br.roiModel, (v) => fx(v, 2))} điểm): Σ dòng P&L ${sgn(br.sumLines, (v) => fx(v, 2))} · hiệu ứng Investment ${sgn(br.invEffect, (v) => fx(v, 2))} · dư (làm tròn) ${fx(br.residual, 3)}.`);

  const lines = pnlLines(res, resE);
  out.push('', '### B. P&L từng dòng (sắp theo tác động ROI, |điểm| giảm dần)', '',
    '| Nhóm | Dòng | Game | Model (NCC thật) | Lệch € (game − model) | Lệch điểm ROI | Model (NCC ước lượng) |', '|---|---|---:|---:|---:|---:|---:|');
  for (const l of [...lines].sort((a, b) => Math.abs(b.roiPts) - Math.abs(a.roiPts))) {
    out.push(`| ${l.group} | ${l.label} | ${eur(l.game)} | ${eur(l.model)} | ${sgn(l.diff, eur)} | ${sgn(l.roiPts, (v) => fx(v, 2))} | ${eur(l.modelEst)} |`);
  }
  for (const l of ['Fixed', 'Stock', 'Machines', 'Payment terms']) out.push(`| Investment | ${l} | ${eur(gfin(l, 'Investment'))} | ${eur(minv(res, l))} | ${sgn(gfin(l, 'Investment') - minv(res, l), eur)} | (trong hiệu ứng Investment) | ${eur(minv(resE, l))} |`);

  out.push('', '### C. Khách hàng', '', '| Khách | SL order lines game / model (hứa) | SL pieces game / model | Attained CI game / model | Thưởng/phạt game / model | Contracted game / model | Nhu cầu/tuần game / model | Phân phối game / model |', '|---|---|---|---|---|---|---|---|');
  for (const c of res.sales.customers) {
    const q = g.customers[c.customer];
    const dem = g.customerProducts.filter((x) => x.customer === c.customer).reduce((s, x) => s + x.demandPerWeek, 0);
    out.push(`| ${c.customer} | ${pct(q.slOrderLines)} / ${pct(c.slOrderLines)} (${pct(c.promised, 0)}) | ${pct(q.slPieces)} / ${pct(c.slPieces)} | ${fx(q.attainedCi, 3)} / ${fx(c.attainedCi ?? NaN, 3)} | ${eur(q.bonus)} / ${eur(c.penalty)} | ${eur(q.contracted)} / ${eur(c.contracted)} | ${eur(dem)} / ${eur(c.demand)} | ${eur(q.distributionCosts)} / ${eur(c.distribution)} |`);
  }

  out.push('', '### D. Promotion: "Additional sales" của game vs bán thêm model (khách × SKU)', '', '| Khách | SKU | Game: bán thêm | Model: bán thêm | Nhu cầu/tuần game / model |', '|---|---|---:|---:|---|');
  for (const cp of g.customerProducts) {
    const row = d.sales.customerProduct.find((r) => r.customer === cp.customer && r.sku === cp.sku)!;
    const f = promoFactor(d, inputsAct, cp.customer, cp.sku);
    const uModel = f * (1 + row.promoUplift) - 1;
    out.push(`| ${cp.customer} | ${cp.sku} | ${pct(cp.promoExtra)} | ${pct(uModel)} | ${eur(cp.demandPerWeek)} / ${eur(row.demandPerWeek * f)} |`);
  }

  out.push('', '### E. SKU', '', '| SKU | Nhu cầu/tuần game / model | SL pieces game / model | Obsolete game / model | Tồn (tuần) game / model | Giá trị tồn game / model | Batch/round game / model | Start-up loss game / model | Adherence game / model |', '|---|---|---|---|---|---|---|---|---|');
  for (const s of SKUS) {
    const q = g.products[s], p = res.sc.products.find((x) => x.sku === s)!, pr = res.ops.production.find((x) => x.sku === s)!;
    out.push(`| ${s} | ${eur(q.demandPerWeek)} / ${eur(pr.demandUnits)} | ${pct(q.slPieces)} / ${pct(p.slPiecesEst)} | ${pct(q.obsolete)} / ${pct(p.obsoleteEst)} | ${vn(q.stockWeeks)} / ${fx(p.avgStockWeeks, 1)} | ${eur(q.stockValue)} / ${eur(p.stockValue)} | ${vn(q.batches)} / ${fx(pr.batchesPerWeek * 26, 1)} | ${eur(q.startupLoss)} / ${eur(pr.startupLossEur)} | ${pct(q.adherence)} / ${pct(pr.adherence)} |`);
  }

  out.push('', '### F. NCC / nguyên liệu', '', '| NL (NCC) | Reliability game / model ước lượng | Rejection game / model ước lượng | Lượng mua game / model | Giao hàng/round game / model | Vận chuyển game / model | Availability game / model | Giá trị tồn game / model |', '|---|---|---|---|---|---|---|---|');
  for (const c of COMPS) {
    const q = g.components[c];
    const pe = resE.purchasing.components.find((x) => x.key === c)!, pa = res.purchasing.components.find((x) => x.key === c)!;
    const sc: any = (res.sc.components as any[]).find((x: any) => x.key === c) ?? {};
    out.push(`| ${c} (${q.supplier}) | ${pct(q.reliability)} / ${pct(pe.reliability)} | ${pct(q.rejection)} / ${pct(pe.rejection)} | ${eur(q.amountPurchased)} / ${eur(pa.amountPurchased)} | ${vn(q.deliveries)} / ${fx(pa.deliveriesPerRound, 1)} | ${eur(q.transport)} / ${eur(pa.transportCost)} | ${pct(q.availability)} / ${pct(sc.availability ?? NaN)} | ${eur(q.stockValue)} / ${eur(sc.stockValue ?? NaN)} |`);
  }

  const L = res.ops.lines[0], M = res.ops.mixers[0];
  out.push('', '### G. Dây chuyền + máy trộn', '', '| | Game | Model |', '|---|---:|---:|');
  out.push(`| Run (giờ/tuần) | ${vn(g.line.run)} | ${fx(L.run, 1)} |`, `| Changeover | ${vn(g.line.changeover)} | ${fx(L.changeover, 1)} |`,
    `| Breakdown (game gồm PM; Analysis ghi ${vn(g.line.breakdownAnalysis)}) | ${vn(g.line.breakdown)} | ${fx(L.breakdown, 1)} + PM ${vn(L.maintenance)} = ${fx(L.breakdown + L.maintenance, 1)} |`,
    `| Unused | ${vn(g.line.unused)} | ${fx(L.unused, 1)} |`, `| Overtime | ${vn(g.line.overtime)} | ${fx(L.overtime, 1)} |`, `| Outsourced (giờ/tuần) | ${vn(g.line.outsourcedHours)} | ${fx(L.outsourced, 2)} |`,
    `| Production plan adherence | ${pct(g.line.adherence)} | ${pct(res.ops.line.planAdherence)} |`, `| Start-up loss (€) | ${eur(g.line.startupLoss)} | ${eur(L.startupLossEur)} |`,
    `| Batch / round (Σ 6 SKU) | ${fx(SKUS.reduce((s, k) => s + g.products[k].batches, 0), 1)} | ${fx(res.ops.production.reduce((s, p) => s + p.batchesPerWeek * 26, 0), 1)} |`,
    `| Máy trộn: cleaning / lô TB (L) | ${pct(g.mixer.cleaning)} / ${eur(g.mixer.avgLot)} | ${pct(M.cleanHours / (M.mixHours + M.cleanHours))} / ${eur(M.avgLotL)} |`);

  out.push('', '### H. Kho', '', '| | Game NL | Model NL | Game TP | Model TP |', '|---|---:|---:|---:|---:|');
  const rm = res.ops.rm, fg = res.ops.fg;
  out.push(`| Chỗ / dùng TB (pallet) | ${vn(g.warehouses.rm.capacity)} / ${vn(g.warehouses.rm.usage)} | ${rm.capacity} / ${fx(rm.avgPallets, 0)} | ${vn(g.warehouses.fg.capacity)} / ${vn(g.warehouses.fg.usage)} | ${fg.capacity} / ${fx(fg.avgPallets, 0)} |`,
    `| Cube utilization | ${pct(g.warehouses.rm.cubeUtilization)} | ${pct(rm.utilization)} | ${pct(g.warehouses.fg.cubeUtilization)} | ${pct(fg.utilization)} |`,
    `| Overflow | ${pct(g.warehouses.rm.overflow)} | ${pct(rm.overflowShare)} | ${pct(g.warehouses.fg.overflow)} | ${pct(fg.overflowShare)} |`,
    `| Giờ công / tuần | ${vn(g.warehouses.rm.hoursPerWeek)} | ${fx(rm.hoursPerWeek, 1)} | ${vn(g.warehouses.fg.hoursPerWeek)} | ${fx(fg.hoursPerWeek, 1)} |`,
    `| FTE thời vụ | ${vn(g.warehouses.rm.flexFte)} | ${fx(rm.flexHours / 26 / 40, 2)} | ${vn(g.warehouses.fg.flexFte)} | ${fx(fg.flexHours / 26 / 40, 2)} |`,
    `| Pallet vào / tuần | ${vn(g.warehouses.rm.palletsPerWeek)} | ${fx(rm.palletsInPerWeek, 1)} | ${vn(g.warehouses.fg.palletsPerWeek)} | ${fx(fg.palletsInPerWeek, 1)} |`,
    `| Tank yard (tank-ngày/tuần) | ${vn(g.warehouses.tankYardTankDaysPerWeek)} | ${fx(res.ops.tankYard.tankDays / 26, 1)} | | |`);
  out.push('', `Giờ kho TP model theo hạng mục (giờ/tuần): ${Object.entries(fg.hoursBreakdown).map(([k, v]) => `${k} ${fx(v as number, 1)}`).join(' · ')}`);
  out.push(`Giờ kho NL model theo hạng mục (giờ/tuần): ${Object.entries(rm.hoursBreakdown).map(([k, v]) => `${k} ${fx(v as number, 1)}`).join(' · ')}`);

  out.push('', '### I. KPI (game Round 2 + dải KPI của game) vs model', '', '| KPI | Game | Model | Dải game (low – high) |', '|---|---:|---:|---|');
  for (const k of kpiCompare(res)) {
    const f = (x: number) => (Number.isNaN(x) ? 'chưa mô hình' : Math.abs(x) > 50 ? eur(x) : pct(x, 2));
    out.push(`| ${k.label} | ${f(k.game)} | ${f(k.model)} | ${k.bandLow === null ? '—' : f(k.bandLow)} – ${k.bandHigh === null ? '—' : f(k.bandHigh)} |`);
  }
  return out.join('\n');
}

if (process.argv[1] && /backtest-official-r2\.ts$/.test(process.argv[1])) {
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify({ bridge: roiBridge(), est: roiBridge(resEst), pnl: pnlLines(), kpi: kpiCompare() }, null, 1));
  } else {
    console.log(`# Backtest official R2 — bộ B+ (model = [model], game = số file)\n`);
    console.log(md(resAct, resEst));
  }
}
