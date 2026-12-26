// Hiệu chỉnh theo kết quả thật Round 3 (26/12/2026, ASSUMPTIONS 71–77): luật mới, bộ hiệu chỉnh Round 1–3 (src/model/neoVong.ts), kho thuê, công cụ chấm.
// Số game đọc từ JSON (đã so từng ô với Excel ở official-r1/r2/r3kq-data.test.ts), không gõ tay số nào.
import { describe, expect, it } from 'vitest';
import o1 from '../src/data/official/round1_results.json';
import o2 from '../src/data/official/round2_results.json';
import o3 from '../src/data/official/round3_results.json';
import t0 from '../src/data/round0.json';
import plan from '../notes/R3_chot_nop.json';
import type { Round0Data, SkuKey } from '../src/data/types';
import type { Inputs, Results } from '../src/model/types';
import { COEFFS } from '../src/model/assumptions';
import { startupUnits } from '../src/model/calibration';
import { batchMadeShare } from '../src/model/ops';
import { SL_ONLY_COEFFS } from '../src/model/neoR2';
import { inputsOf, playedSure } from '../src/model/neoVong';
import { outsourceFgCost, outsourceTariff } from '../src/model/round3';
import { SKUS } from '../src/model/sales';
import { baselineInputs, playedRef, simulate } from '../src/model/simulate';
import { bestOwnWarehouse, crossWarnings } from '../src/model/warnings';
import { BOTTLING, ROUND, WAREHOUSE } from '../src/model/rules';
import { build } from '../scripts/bo-cong-cu-r3';
import { cham, datCau, ganhNang } from '../scripts/cham-r3';
import { d, START, withC } from '../scripts/do-phuong-an-r3';
import { truocR3KQ } from './truoc2212';

const G = { 1: o1, 2: o2, 3: o3 } as unknown as Record<1 | 2 | 3, any>, V = [1, 2, 3] as const;
const tien = (v: 1 | 2 | 3, nhan: string, cha?: string): number => G[v].finance.find((x: any) => x.label === nhan && (!cha || x.parent === cha))?.[`r${v}`] ?? 0;
const vong = (data: Round0Data, v: number) => simulate(inputsOf(data, d.roundsPlayed!.find((r) => r.round === v)!), data);
const dong = (r: Results, re: RegExp) => r.finance.rows.filter((x) => !x.isTotal && x.group !== 'Investment' && re.test(x.label)).reduce((s, x) => s + x.value, 0);
const nop = build(plan), lech = (a: number, b: number) => Math.abs(a / b - 1);

describe('đoán lại các vòng đã chơi', () => {
  it('ROI: Round 1 lệch < 1 điểm, Round 2 < 0,2, Round 3 < 0,3 (web lúc nộp đoán Round 3 cao hơn thật 1,6 điểm); Round 0 đúng sheet', () => {
    const roi = V.map((v) => (vong(d, v).finance.roi - tien(v, 'ROI')) * 100);
    expect(Math.abs(roi[0])).toBeLessThan(1); expect(Math.abs(roi[1])).toBeLessThan(0.2); expect(Math.abs(roi[2])).toBeLessThan(0.3);
    expect(truocR3KQ(() => vong(d, 3)).finance.roi - tien(3, 'ROI')).toBeGreaterThan(0.015);
    expect(simulate(baselineInputs(d), d).finance.roi).toBeCloseTo(d.finance.totals.roi, 4);
  });
  it('GIẤU từng vòng: dựng bộ hiệu chỉnh từ hai vòng kia rồi đoán vòng bị giấu vẫn tốt hơn web cũ (tổng lệch ROI 2,75 → dưới 1,8 điểm)', () => {
    let moi = 0, cu = 0;
    for (const v of V) {
      const giau = { ...d, roundsPlayed: d.roundsPlayed!.filter((r) => r.round !== v) } as Round0Data;
      moi += Math.abs(vong(giau, v).finance.roi - tien(v, 'ROI')) * 100; cu += Math.abs(truocR3KQ(() => vong(d, v)).finance.roi - tien(v, 'ROI')) * 100;
    }
    expect(cu).toBeGreaterThan(2.5); expect(moi).toBeLessThan(1.8);
  });
  it('các dòng web cũ lệch cùng dấu ở cả ba vòng: tổng ba vòng nay đúng số game', () => {
    const r = V.map((v) => vong(d, v)), S = (f: (x: Results) => number) => r.reduce((s, x) => s + f(x), 0), T = (n: string) => V.reduce((s, v) => s + tien(v, n), 0);
    expect(lech(S((x) => dong(x, /^Inbound flexible/)), T('Inbound flexible manpower'))).toBeLessThan(0.02);
    expect(lech(S((x) => dong(x, /^Overflow raw/)), T('Overflow raw materials warehouse'))).toBeLessThan(0.02);
    expect(lech(S((x) => dong(x, /^Outsourcing tank yard/)), T('Outsourcing tank yard'))).toBeLessThan(0.02);
    expect(lech(S((x) => dong(x, /^Distribution costs/)), T('Distribution costs'))).toBeLessThan(0.01);
    expect(lech(S((x) => dong(x, /^Water$/)), T('Water'))).toBeLessThan(0.05);
  });
  it('sản lượng: năm nguyên liệu dùng mỗi tuần lệch game dưới 2,5% ở cả ba vòng (web cũ Round 3 thiếu tới 3,8%)', () => {
    for (const v of V) for (const c of vong(d, v).ops.components) expect(lech(c.usagePerWeek, d.roundsPlayed!.find((r) => r.round === v)!.game.components[c.key].usage), `R${v} ${c.key}`).toBeLessThan(0.025);
  });
  it('dây chuyền: giờ chạy, đổi mã lệch < 1 giờ/tuần; đạt kế hoạch lệch < 1 điểm; tuần tồn từng mã lệch < 0,45 tuần', () => {
    for (const v of V) {
      const r = vong(d, v), l = r.ops.line, g = d.roundsPlayed!.find((x) => x.round === v)!.game;
      expect(Math.abs(l.run - g.line.run), `R${v} chạy`).toBeLessThan(1); expect(Math.abs(l.changeover - g.line.changeover), `R${v} đổi mã`).toBeLessThan(1);
      expect(Math.abs(l.planAdherence - g.line.adherence), `R${v} đạt kế hoạch`).toBeLessThan(0.01);
      for (const p of r.sc.products) expect(Math.abs(p.avgStockWeeks - g.products[p.sku].stockWeeks), `R${v} ${p.sku}`).toBeLessThan(0.45);
    }
  });
});

describe('luật mới, kiểm thẳng trên số game', () => {
  const line = (v: number) => { const o = inputsOf(d, d.roundsPlayed!.find((r) => r.round === v)!).ops, l = d.ops.lines.find((x) => x.name === o.bottlingLine)!; return { o, l, speed: l.speedLph * (o.increaseSpeed ? 1 + BOTTLING.speedIncrease : 1) }; };
  const lit = (k: SkuKey) => d.products.find((p) => p.key === k)!.litersPerUnit, upp = (k: SkuKey) => d.products.find((p) => p.key === k)!.unitsPerPallet;
  it('giờ chạy = lít đóng ÷ tốc độ (Pack + PET dùng), lệch < 1%; giờ đổi mã mỗi mẻ cùng một hệ số ở cả ba vòng', () => {
    const he: number[] = [];
    for (const v of V) {
      const g = d.roundsPlayed!.find((r) => r.round === v)!.game, { o, l, speed } = line(v);
      expect(lech((g.components.Pack.usage * lit('Orange 1L') + g.components.PET.usage * lit('Orange PET')) / speed, g.line.run), `R${v}`).toBeLessThan(0.01);
      he.push(g.line.changeover / ((SKUS.reduce((s, k) => s + g.products[k].batches, 0) / ROUND.weeks) * (l.formulaChangeoverH + l.sizeChangeoverH) * (o.smed ? 1 - BOTTLING.smedChangeoverReduction : 1)));
    }
    expect(Math.max(...he) - Math.min(...he)).toBeLessThan(0.02);
  });
  it('số mẻ làm thật ít hơn lịch: luật 1 − e^(−2,8 × tuần^0,6) sát hơn "đủ mẻ" ở cả ba vòng', () => {
    for (const v of V) {
      const r = d.roundsPlayed!.find((x) => x.round === v)!, P = inputsOf(d, r).sc.products;
      const luat = SKUS.reduce((s, k) => s + (ROUND.days / P[k].productionIntervalDays) * batchMadeShare(P[k].productionIntervalDays, 1e9), 0), lich = SKUS.reduce((s, k) => s + ROUND.days / P[k].productionIntervalDays, 0), game = SKUS.reduce((s, k) => s + r.game.products[k].batches, 0);
      expect(Math.abs(luat - game), `R${v}`).toBeLessThan(Math.abs(lich - game));
    }
  });
  it('phí hủy hàng đi theo số PALLET hủy, €48,7 mỗi pallet: Round 1 → 2 → 3 lệch dưới €2.500', () => {
    const pal = (v: 1 | 2 | 3) => { const g = d.roundsPlayed!.find((r) => r.round === v)!.game; return SKUS.reduce((s, k) => s + (g.products[k].demandPerWeek * g.products[k].obsolete * ROUND.weeks) / upp(k), 0); };
    for (const [a, b] of [[1, 2], [2, 3], [1, 3]] as const) expect(Math.abs(tien(b, 'Costs of scrap') - tien(a, 'Costs of scrap') - COEFFS.scrapPerPallet.value * (pal(b) - pal(a))), `R${a} → R${b}`).toBeLessThan(2500);
  });
  it('khuyến mãi: cùng mức thì các vòng ra cùng nhu cầu; model lấy đúng số đó', () => {
    const r = simulate(nop, d), g3 = d.roundsPlayed!.find((x) => x.round === 3)!.game, g2 = d.roundsPlayed!.find((x) => x.round === 2)!.game;
    for (const c of Object.keys(g3.demand)) for (const k of Object.keys(g3.demand[c]) as SkuKey[]) expect(lech(g3.demand[c][k]!, g2.demand[c][k]!), `${c} ${k}`).toBeLessThan(0.004);
    for (const p of r.ops.production) expect(lech(p.demandUnits, g3.products[p.sku].demandPerWeek), p.sku).toBeLessThan(0.003);
  });
  it('hạn dùng tính riêng từng khách [game xác nhận]: giá trị hủy Round 3 gần luật từng khách, xa luật "khách khó nhất" hơn 2 lần', () => {
    const huy = (r: Results) => r.sc.products.reduce((s, p) => s + p.obsoleteValuePerWeek, 0), that = SKUS.reduce((s, k) => s + d.roundsPlayed!.find((x) => x.round === 3)!.game.products[k].obsoleteValuePerWeek, 0);
    const rieng = truocR3KQ(() => huy(vong(d, 3))), khoNhat = truocR3KQ(() => { let x = 0; withC({ shelfLifeByCustomer: 0 }, () => { x = huy(vong(d, 3)); }); return x; });
    expect(lech(rieng, that)).toBeLessThan(0.2); expect(khoNhat / that).toBeGreaterThan(2);
  });
});

describe('kho thành phẩm thuê ngoài (hóa đơn thật Round 3)', () => {
  const g = d.roundsPlayed!.find((r) => r.round === 3)!.game, x = simulate(nop, d);
  it('công thức trên số game: phí chỗ đúng 130 ngày; phí xử lý = pallet từ xưởng × (phí nhận + 6 phút × €42/giờ) + dòng đơn + pallet hủy, lệch dưới 0,5%', () => {
    const { l, speed } = (() => { const o = inputsOf(d, d.roundsPlayed!.find((r) => r.round === 3)!).ops, l = d.ops.lines.find((y) => y.name === o.bottlingLine)!; return { l, speed: l.speedLph * (o.increaseSpeed ? 1 + BOTTLING.speedIncrease : 1) }; })();
    const cal = playedRef(d)!.cal.extraUse!, prod = (k: SkuKey) => d.products.find((p) => p.key === k)!;
    const palletsIn = SKUS.reduce((s, k) => { const p = g.products[k]; return s + ((p.demandPerWeek * (1 + p.obsolete + cal[prod(k).packaging]) * ROUND.weeks + p.batches * startupUnits(l, speed, prod(k).litersPerUnit)) / prod(k).unitsPerPallet); }, 0);
    const palletsScrapped = SKUS.reduce((s, k) => s + (g.products[k].demandPerWeek * g.products[k].obsolete * ROUND.weeks) / prod(k).unitsPerPallet, 0);
    const orderLines = Object.values(g.customers).reduce((s, c) => s + c.orderLinesPerWeek, 0) * ROUND.weeks;
    const phi = outsourceFgCost(outsourceTariff(nop, d)!, { avgPallets: g.fgUsage, palletsIn, orderLines, lots: 0, palletsScrapped });
    expect(lech(phi.storage, g.fgOutsourced!.locations)).toBeLessThan(0.001); expect(lech(phi.total - phi.storage, g.fgOutsourced!.handling)).toBeLessThan(0.005);
    expect(phi.prepPerPallet).toBeCloseTo((6 / 60) * WAREHOUSE.flexPerHour, 9);
  });
  it('trên bộ đã nộp: hai dòng P&L đúng tên game, mỗi dòng lệch dưới 3,5%; không còn phí kho tự làm; tổng khớp', () => {
    for (const [re, that] of [[/^Outsourcing pallet locations/, g.fgOutsourced!.locations], [/^Outsourcing handling/, g.fgOutsourced!.handling]] as const) expect(lech(dong(x, re), that), String(re)).toBeLessThan(0.035);
    expect(dong(x, /^Outsourcing finished goods/)).toBe(0); expect(dong(x, /^(Pallet locations finished|Overflow finished|Outbound permanent|Outbound flexible)/)).toBe(0);
    expect(dong(x, /^Outsourcing (pallet locations|handling)/)).toBeCloseTo(x.ops.fgOutsource!.total, 6);
  });
  it('Automated, MCC: cùng cách tính, đắt hơn Conventional; MCC thêm nửa năm phí', () => {
    const phi = (t: string) => simulate({ ...nop, ops: { ...nop.ops, outsourceFg: t } }, d).ops.fgOutsource!, c = phi('Conventional'), a = phi('Automated'), m = phi('MCC'), o = d.newOptionsR3!.outsourceFg;
    expect(a.total).toBeGreaterThan(c.total); expect(m.fixedFee).toBeCloseTo(o.MCC.feePerYear / 2, 6); expect(m.total - m.fixedFee).toBeCloseTo(a.total, 6);
    for (const [y, f] of [[c, o.Conventional], [a, o.Automated]] as const) { expect(y.inbound).toBeCloseTo(y.palletsIn * (f.perPalletIn + y.prepPerPallet), 6); expect(y.outbound).toBeCloseTo(y.orderLines * f.perOrderLineOut, 6); expect(y.storage).toBeCloseTo(y.avgPallets * f.perPalletDay * 130, 6); }
  });
  it('tự làm kho rẻ hơn thuê ở Round 3; web cảnh báo thẳng số tiền và số chỗ', () => {
    const nha = bestOwnWarehouse(nop, d); expect(nha.fte).toBe(3); expect(nha.places).toBeGreaterThan(1200); expect(nha.places).toBeLessThan(1450);
    expect(nha.operatingProfit - x.finance.operatingProfit).toBeGreaterThan(15_000); expect(nha.roi).toBeGreaterThan(x.finance.roi + 0.004);
    const w = crossWarnings(d, START, nop, x, simulate(START, d)).find((y) => y.id === 'r3-outsource')!;
    expect(w.title).toContain('đắt hơn tự làm kho'); expect(w.detail).toContain(`${nha.places.toLocaleString('vi-VN')} chỗ + 3 người`);
  });
});

describe('máy móc của bộ hiệu chỉnh', () => {
  it('vòng thử không có bộ hiệu chỉnh Round 1–3; bộ Round 0 chính thức vẫn đúng từng số của sheet', () => {
    expect(playedRef(t0 as unknown as Round0Data)).toBeNull();
    const b = simulate(baselineInputs(d), d); expect(b.ops.line.planAdherence).toBeCloseTo(d.ops.results.line.planAdherence, 9);
  });
  it('lối tắt "khỏi chạy chuỗi Round 0" an toàn: chuỗi Round 1–3 đạt ≥ 91% thì chuỗi Round 0 luôn trên 86% (240 bộ ngẫu nhiên)', () => {
    let s = 20261226; const u = () => (s = (Math.imul(s, 1103515245) + 12345) >>> 0) / 4294967296, bo: Inputs[] = [];
    for (let k = 0; k < 240; k++) {
      const i = structuredClone(inputsOf(d, d.roundsPlayed![k % 3])); i.ops.shifts = 2 + Math.floor(u() * 4); i.ops.smed = u() < 0.7; i.ops.increaseSpeed = u() < 0.7; i.ops.breakdownTraining = u() < 0.7; if (u() < 0.4) i.ops.bottlingLine = d.ops.lines[Math.floor(u() * d.ops.lines.length)].name;
      for (const p of SKUS) if (u() < 0.6) i.sc.products[p] = { productionIntervalDays: 2 + Math.floor(u() * 19), safetyStockWeeks: 0.5 + Math.floor(u() * 41) / 10 };
      bo.push(i);
    }
    let a: number[] = []; withC({ neoVong: 0 }, () => { a = bo.map((i) => simulate(i, d).ops.line.planAdherence); });
    let b: number[] = []; const w = { slAnchorAdherenceFrom: -2, slAnchorAdherenceFull: -1 }; withC(w, () => { b = bo.map((i) => simulate(i, d).ops.line.planAdherence); });
    const dung = b.map((x, k) => [x, a[k]]).filter(([x]) => playedSure(x)); expect(dung.length).toBeGreaterThan(40);
    for (const [, y] of dung) expect(y).toBeGreaterThan(COEFFS.slAnchorAdherenceFull.value);
  }, 60_000);
  it('hệ số chỉ dành cho mức giao không đụng tới bộ hiệu chỉnh: dựng lại từ dữ liệu chép riêng vẫn ra cùng số', () => {
    const so = (data: Round0Data) => JSON.stringify(playedRef(data), (k, v) => (k === 'r0' || k === 'replay' || k === 'notes' ? undefined : v)), goc = so(structuredClone(d));
    const doi = Object.fromEntries(SL_ONLY_COEFFS.map((k) => [k, (COEFFS[k] as { value: number }).value * 0.5 + 0.01])); let x = ''; withC(doi, () => { x = so(structuredClone(d)); }); expect(x).toBe(goc);
  });
  it('bộ chấm: dao động tải và nhu cầu đặt tạm thì tác động thật, hoàn lại thì đúng số cũ', () => {
    const g = cham(plan).roi, thu = (dat: () => () => void) => { const tra = dat(); try { return simulate(nop, d); } finally { tra(); } }, r0 = simulate(nop, d);
    expect(thu(() => ganhNang(1, 0.35)).ops.line.overtime).toBeGreaterThan(r0.ops.line.overtime + 1);
    const c = thu(() => datCau(1.05)); expect(c.ops.production.reduce((s, p) => s + p.demandUnits, 0) / r0.ops.production.reduce((s, p) => s + p.demandUnits, 0)).toBeCloseTo(1.05, 6);
    expect(cham(plan).roi).toEqual(g);
  });
});
