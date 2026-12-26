/**
 * BACKTEST ROUND 3 VÒNG CHÍNH THỨC (26/12/2026): chạy lại đúng bộ 15 ô đã nộp (notes/R3_chot_nop.json) và so TỪNG DÒNG với kết quả thật
 * (data/official/TFC_Official_R3_KQ.xlsx → src/data/official/round3_results.json).
 *  - "NCC thật": nhập CI / reliability / rejection THẬT của 5 NCC → đo lỗi CẤU TRÚC của model;
 *  - "lúc nộp": đúng thứ đội thấy trên web lúc nộp.
 * Số game đọc từ JSON (đã có test so từng ô với Excel), không gõ tay. Số model là [model] — KHÔNG phải số game.
 * Chạy: npx tsx scripts/backtest-official-r3.ts            → bảng markdown (dùng cho OFFICIAL_R3_ANALYSIS.md)
 *       npx tsx scripts/backtest-official-r3.ts --json     → JSON
 */
import { readFileSync } from 'node:fs';
import gj from '../src/data/official/round3_results.json';
import type { ComponentKey, SkuKey } from '../src/data/types';
import type { OfficialR3Results } from '../src/data/officialR3ResultsTypes';
import type { Inputs, Results } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { build } from './bo-cong-cu-r3';
import { d } from './do-phuong-an-r3';

export { d };
export const g = gj as unknown as OfficialR3Results;
export const NOP = JSON.parse(readFileSync('notes/R3_chot_nop.json', 'utf8'));
export const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
export const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
/** Bộ đã nộp + số NCC thật của game (CI decision log, reliability / rejection thực tế). */
export function withActualSuppliers(i: Inputs): Inputs {
  const o = structuredClone(i);
  for (const c of COMPS) Object.assign(o.purchasing.terms[c], { ciGame: g.decisions.purchasing[c]['Contract index'], reliabilityActual: g.components[c].reliability, rejectionActual: g.components[c].rejection });
  return o;
}
export const inputsEst: Inputs = build(NOP);
export const inputsAct: Inputs = withActualSuppliers(inputsEst);
export const chay = () => ({ est: simulate(inputsEst, d), act: simulate(inputsAct, d) });

type Sign = 1 | -1;
export const P: { game: string; parent?: string; model: RegExp; sign: Sign; group: string }[] = [
  ...['Super', 'Convi', 'SAVE'].map((c) => ({ game: c, parent: 'Contracted sales revenue', model: new RegExp(`^Contracted sales – ${c}$`), sign: 1 as Sign, group: 'Hợp đồng' })),
  ...['Super', 'Convi', 'SAVE'].map((c) => ({ game: c, parent: 'Service level', model: new RegExp(`^Penalty service level – ${c}$`), sign: 1 as Sign, group: 'Thưởng / phạt' })),
  ...['Tight', 'Transparant', 'Squeeze', 'Bio Mango', 'C Plus Plus'].map((s) => ({ game: s, parent: 'Purchase value', model: new RegExp(`^${s} \\(`), sign: -1 as Sign, group: 'Mua nguyên liệu' })),
  ...([['Bottling lines fixed costs', /^Bottling line fixed costs$/], ['Permanent employees', /^Permanent employees \(bottling\)$/], ['Flexible manpower', /^Flexible manpower \(bottling\)$/],
    ['Outsourcing', /^Outsourcing \(bottling\)$/], ['Mixer fixed costs', /^Mixer fixed costs$/], ['Mixer variable costs', /^Mixer variable costs$/]] as [string, RegExp][]).map(([game, model]) => ({ game, parent: 'Production costs', model, sign: -1 as Sign, group: 'Sản xuất' })),
  ...([['Energy', /^Energy$/], ['Water', /^Water$/], ['Other', /^Other$/]] as [string, RegExp][]).map(([game, model]) => ({ game, model, sign: -1 as Sign, group: 'Overhead' })),
  { game: 'Interest components', model: /^Interest on components$/, sign: -1, group: 'Lãi tồn kho' },
  { game: 'Interest products', model: /^Interest on products$/, sign: -1, group: 'Lãi tồn kho' },
  ...([['Pallet locations raw materials warehouse', /^Pallet locations raw/], ['Overflow raw materials warehouse', /^Overflow raw/], ['Outsourcing tank yard', /^Outsourcing tank yard$/],
    ['Inbound permanent employees', /^Inbound permanent/], ['Inbound flexible manpower', /^Inbound flexible/], ['Raw materials inspection', /^Raw materials inspection/]] as [string, RegExp][]).map(([game, model]) => ({ game, model, sign: -1 as Sign, group: 'Kho nguyên liệu' })),
  ...([['Pallet locations finished goods warehouse', /^Pallet locations finished/], ['Overflow finished goods warehouse', /^Overflow finished/], ['Outbound permanent employees', /^Outbound permanent/],
    ['Outbound flexible manpower', /^Outbound flexible/], ['Outsourcing pallet locations', /^Outsourcing pallet locations/], ['Outsourcing handling', /^Outsourcing handling/]] as [string, RegExp][]).map(([game, model]) => ({ game, model, sign: -1 as Sign, group: 'Kho thành phẩm' })),
  { game: 'Costs of scrap', model: /^Costs of scrap$/, sign: -1, group: 'Hủy hàng' },
  ...([['Inbound order lines', /^Inbound order lines$/], ['Inbound orders', /^Inbound orders$/], ['Contracted suppliers', /^Contracted suppliers$/], ['Outbound order lines', /^Outbound order lines$/], ['Outbound orders', /^Outbound orders$/]] as [string, RegExp][]).map(([game, model]) => ({ game, model, sign: -1 as Sign, group: 'Hành chính' })),
  { game: 'Distribution costs', model: /^Distribution costs$/, sign: -1, group: 'Giao hàng' },
  ...([['Solve breakdowns training', /^Solve breakdowns training/], ['SMED', /^SMED action/], ['Increase speed', /^Increase speed/], ['VMI with customers', /^VMI với khách/]] as [string, RegExp][]).map(([game, model]) => ({ game, model, sign: -1 as Sign, group: 'Dự án' })),
  { game: 'Interest', parent: 'Indirect cost', model: /^Interest$/, sign: -1, group: 'Lãi' },
];
export const gfin = (label: string, parent?: string, key: 'r3' | 'r2' = 'r3') => {
  const r = g.finance.find((x) => x.label === label && (parent === undefined || x.parent === parent));
  if (!r) throw new Error(`thiếu dòng game ${label} (${parent})`);
  return r[key];
};
export const mrow = (res: Results, re: RegExp) => res.finance.rows.filter((x) => !x.isTotal && x.group !== 'Investment' && re.test(x.label)).reduce((s, x) => s + x.value, 0);
export const minv = (res: Results, label: string) => res.finance.rows.find((x) => x.group === 'Investment' && x.label === label)?.value ?? NaN;
export interface PnlLine { group: string; label: string; game: number; gameR2: number; model: number; modelEst: number; /** tác động lên OP khi thay số model bằng số game */ op: number; roiPts: number }
export function pnlLines(res: Results, resE: Results): PnlLine[] {
  const inv = gfin('Investment');
  return P.map((m) => {
    const game = gfin(m.game, m.parent), model = mrow(res, m.model), op = m.sign * (game - model);
    return { group: m.group, label: m.game, game, gameR2: gfin(m.game, m.parent, 'r2'), model, modelEst: mrow(resE, m.model), op, roiPts: (op / inv) * 100 };
  });
}
/** Tách chênh ROI game − model = Σ dòng P&L + hiệu ứng Investment; `du` phải ≈ 0 (đủ dòng). */
export function roiBridge(res: Results) {
  const lines = pnlLines(res, res), invG = gfin('Investment'), opG = gfin('Operating profit'), opM = res.finance.operatingProfit, invM = res.finance.investment;
  const sumLines = lines.reduce((s, l) => s + l.roiPts, 0), invEffect = opM * (1 / invG - 1 / invM) * 100;
  return { roiGame: gfin('ROI') * 100, roiModel: res.finance.roi * 100, opG, opM, invG, invM, sumLines, invEffect, du: (opG / invG - opM / invM) * 100 - sumLines - invEffect };
}

const fx = (x: number, k = 1) => x.toFixed(k).replace('.', ',');
const pct = (x: number, k = 1) => `${fx(x * 100, k)}%`;
const vn = (x: number) => String(x).replace('.', ',');
const eur = (x: number) => Math.round(x).toLocaleString('vi-VN');
const sg = (x: number, f: (v: number) => string) => (x > 0 ? '+' : x < 0 ? '−' : '±') + f(Math.abs(x));

export function bang(res: Results, resE: Results): string {
  const o: string[] = [], br = roiBridge(res), be = roiBridge(resE);
  o.push('### A. Tổng', '', '| | Game Round 3 | Model, số nhà cung cấp thật | Model lúc nộp |', '|---|---:|---:|---:|');
  o.push(`| ROI | ${pct(gfin('ROI'), 2)} | ${pct(res.finance.roi, 2)} | ${pct(resE.finance.roi, 2)} |`);
  for (const [l, a, b] of [['Realized revenue', res.finance.realizedRevenue, resE.finance.realizedRevenue], ['Operating profit', res.finance.operatingProfit, resE.finance.operatingProfit], ['Investment', res.finance.investment, resE.finance.investment]] as [string, number, number][]) o.push(`| ${l} | ${eur(gfin(l))} | ${eur(a)} | ${eur(b)} |`);
  o.push('', `Cầu nối ROI, game trừ model lúc nộp = ${sg(be.roiGame - be.roiModel, (v) => fx(v, 2))} điểm: các dòng tiền ${sg(be.sumLines, (v) => fx(v, 2))} · Investment ${sg(be.invEffect, (v) => fx(v, 2))} · dư ${fx(be.du, 3)}. Với số nhà cung cấp thật: ${sg(br.roiGame - br.roiModel, (v) => fx(v, 2))}.`);
  o.push('', '### B. Từng dòng tiền (xếp theo tác động, so với model lúc nộp)', '', '| Nhóm | Dòng | Game R2 | Game R3 | Model lúc nộp | Tác động lên lợi nhuận | Điểm ROI |', '|---|---|---:|---:|---:|---:|---:|');
  for (const l of pnlLines(resE, resE).sort((a, b) => Math.abs(b.op) - Math.abs(a.op))) o.push(`| ${l.group} | ${l.label} | ${eur(l.gameR2)} | ${eur(l.game)} | ${eur(l.modelEst)} | ${sg(l.op, eur)} | ${sg(l.roiPts, (v) => fx(v, 2))} |`);
  for (const l of ['Fixed', 'Stock', 'Machines', 'Payment terms']) o.push(`| Investment | ${l} | ${eur(gfin(l, 'Investment', 'r2'))} | ${eur(gfin(l, 'Investment'))} | ${eur(minv(resE, l))} | (vào mẫu số) | |`);
  o.push('', '### C. Khách', '', '| Khách | Hứa | Giao dòng đơn game / model | Giao cái game / model | CI đạt game / model | Thưởng phạt game / model | Hợp đồng game / model |', '|---|---:|---|---|---|---|---|');
  for (const c of resE.sales.customers) { const q = g.customers[c.customer]; o.push(`| ${c.customer} | ${pct(c.promised, 0)} | ${pct(q.slOrderLines)} / ${pct(c.slOrderLines)} | ${pct(q.slPieces)} / ${pct(c.slPieces)} | ${fx(q.attainedCi, 3)} / ${fx(c.attainedCi ?? NaN, 3)} | ${eur(q.bonus)} / ${eur(c.penalty)} | ${eur(q.contracted)} / ${eur(c.contracted)} |`); }
  o.push('', '### D. Mã hàng', '', '| Mã | Nhu cầu/tuần game / model | Giao dòng game / model | Hủy game / model | Tồn tuần game / model | Giá trị tồn game / model | Số mẻ game / model | Đạt kế hoạch game / model |', '|---|---|---|---|---|---|---|---|');
  for (const s of SKUS) { const q = g.products[s], p = resE.sc.products.find((x) => x.sku === s)!, pr = resE.ops.production.find((x) => x.sku === s)!; o.push(`| ${s} | ${eur(q.demandPerWeek)} / ${eur(pr.demandUnits)} | ${pct(q.slOrderLines)} / ${pct(p.slOrderLinesEstCons)} | ${pct(q.obsolete)} / ${pct(p.obsoleteEst)} | ${vn(q.stockWeeks)} / ${fx(p.avgStockWeeks, 1)} | ${eur(q.stockValue)} / ${eur(p.stockValue)} | ${vn(q.batches)} / ${fx(pr.batchesPerWeek * 26, 1)} | ${pct(q.adherence)} / ${pct(pr.adherence)} |`); }
  o.push('', '### E. Nguyên liệu', '', '| Nguyên liệu (nhà cung cấp) | Đúng hẹn game / model | Hàng loại game / model | Lượng mua game / model | Số chuyến game / model | Vận chuyển game / model | Sẵn hàng game / model | Giá trị tồn game / model |', '|---|---|---|---|---|---|---|---|');
  for (const c of COMPS) { const q = g.components[c], p = resE.purchasing.components.find((x) => x.key === c)!, s = resE.sc.components.find((x) => x.key === c)!; o.push(`| ${c} (${q.supplier}) | ${pct(q.reliability)} / ${pct(p.reliability)} | ${pct(q.rejection)} / ${pct(p.rejection)} | ${eur(q.amountPurchased)} / ${eur(p.amountPurchased)} | ${vn(q.deliveries)} / ${fx(p.deliveriesPerRound, 1)} | ${eur(q.transport)} / ${eur(p.transportCost)} | ${pct(q.availability)} / ${pct(s.availability)} | ${eur(q.stockValue)} / ${eur(s.stockValue)} |`); }
  const L = resE.ops.lines[0], M = resE.ops.mixers[0], rm = resE.ops.rm, w = g.warehouses;
  o.push('', '### F. Máy và kho', '', '| | Game | Model lúc nộp |', '|---|---:|---:|', `| Chạy (giờ/tuần) | ${vn(g.line.run)} | ${fx(L.run)} |`, `| Đổi mã | ${vn(g.line.changeover)} | ${fx(L.changeover)} |`, `| Hỏng (gồm bảo trì) | ${vn(g.line.breakdown)} | ${fx(L.breakdown + L.maintenance)} |`,
    `| Trống | ${vn(g.line.unused)} | ${fx(L.unused)} |`, `| Làm thêm | ${vn(g.line.overtime)} | ${fx(L.overtime)} |`, `| Đạt kế hoạch | ${pct(g.line.adherence)} | ${pct(resE.ops.line.planAdherence)} |`, `| Máy trộn: rửa / lô (lít) | ${pct(g.mixer.cleaning)} / ${eur(g.mixer.avgLot)} | ${pct(M.cleanHours / (M.mixHours + M.cleanHours))} / ${eur(M.avgLotL)} |`,
    `| Kho nguyên liệu: pallet TB / tràn / giờ mỗi tuần | ${vn(w.rm.usage)} / ${pct(w.rm.overflow)} / ${vn(w.rm.hoursPerWeek)} | ${fx(rm.avgPallets, 0)} / ${pct(rm.overflowShare)} / ${fx(rm.hoursPerWeek)} |`, `| Bồn thuê (bồn-ngày/tuần) | ${vn(w.tankYardTankDaysPerWeek)} | ${fx(resE.ops.tankYard.tankDays / 26)} |`,
    `| Kho thành phẩm thuê: pallet TB | ${vn(w.fgOutsourced.usage)} | ${fx(resE.ops.fgOutsource?.avgPallets ?? NaN, 0)} |`);
  return o.join('\n');
}

if (process.argv[1] && /backtest-official-r3\.ts$/.test(process.argv[1])) {
  const { est, act } = chay();
  if (process.argv.includes('--json')) console.log(JSON.stringify({ bridge: roiBridge(act), est: roiBridge(est), pnl: pnlLines(act, est) }, null, 1));
  else console.log(`# Backtest Round 3 chính thức — bộ 15 ô đã nộp (model = [model], game = số file)\n\n${bang(act, est)}`);
}
