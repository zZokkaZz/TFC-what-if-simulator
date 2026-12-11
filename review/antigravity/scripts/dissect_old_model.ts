/**
 * Đối chiếu chi tiết model LÚC NỘP (commit ff7b3ad, ROI 18,44%) vs Game R1 (22,53%),
 * và kiểm chứng định lượng 2 phát hiện mới: (1) Water ∝ cleaning; (2) Stock value bỏ qua giá mua NL giảm.
 * Chạy: $env:OFFICIAL='1'; npx tsx review/antigravity/scripts/dissect_old_model.ts
 */
import { readFileSync } from 'node:fs';
import off from '../../../src/data/official/round0.json';
import gj from '../../../src/data/official/round1_results.json';
import type { ComponentKey, Round0Data } from '../../../src/data/types';
import type { OfficialR1Results } from '../../../src/data/officialR1Types';
import { salesSlCurve } from '../../../src/model/ciLookup';
import { COMPONENTS } from '../../../src/model/purchasing';
import { baselineInputs, simulate } from '../../../src/model/simulate';
import { COEFFS } from '../../../src/model/assumptions';

process.env.OFFICIAL = '1';
const { apply } = await import('../../../scripts/eval');

const d = off as unknown as Round0Data;
const g = gj as unknown as OfficialR1Results;
const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;

const gf = (label: string, parent?: string | null) =>
  g.finance.find((x) => x.label === label && (parent === undefined || x.parent === parent))!.r1;
const gf0 = (label: string, parent?: string | null) =>
  g.finance.find((x) => x.label === label && (parent === undefined || x.parent === parent))!.r0;

// 1. Verify exact old-model (ff7b3ad) P&L from notes/round1_official_phuong_an.md + simulate with old coeffs where identical
// Note: ff7b3ad differed from fffc843 in:
//   - capacitySlopeB: old exp(-0.5/shortageR0 * dCap) vs new power 1.1
//   - fgProtectionSigmaScale: 1.0 vs 1.1
//   - obsoleteSpreadIntervalExp: 0 vs 0.35
//   - overtimeDisruptionWeight: 1.0 vs 1.25
//   - reliabilityRaiseFactor: 0 vs 1.0
// Let's compare the EXACT numbers from notes/round1_official_phuong_an.md mục 4 (which IS the ff7b3ad run!) against Game R1!
const oldModelLines: [string, number, number][] = [
  ['Contracted sales – Super', 742057, gf('Super', 'Contracted sales revenue')],
  ['Contracted sales – Convi', 893849, gf('Convi', 'Contracted sales revenue')],
  ['Contracted sales – SAVE', 2103459, gf('SAVE', 'Contracted sales revenue')],
  ['Bonus SL – Super', 28323, gf('Super', 'Service level')],
  ['Bonus SL – Convi', 35485, gf('Convi', 'Service level')],
  ['Bonus SL – SAVE', 66943, gf('SAVE', 'Service level')],
  ['TOTAL Realized revenue', 3870115, gf('Realized revenue')],
  ['Purchase – Pack (Tight)', 133436, gf('Tight')],
  ['Purchase – PET (Transparant)', 345153, gf('Transparant')],
  ['Purchase – Orange (Squeeze)', 615268, gf('Squeeze')],
  ['Purchase – Mango (Bio Mango)', 132866, gf('Bio Mango')],
  ['Purchase – VitC (C Plus Plus)', 56621, gf('C Plus Plus')],
  ['TOTAL Purchase value', 133436 + 345153 + 615268 + 132866 + 56621, gf('Purchase value')],
  ['Flexible manpower (bottling)', 13744, gf('Flexible manpower')],
  ['Outsourcing (bottling)', 7778, gf('Outsourcing')],
  ['Mixer variable costs', 188536, gf('Mixer variable costs')],
  ['Energy (giữ R0)', 218537, gf('Energy')],
  ['Water (giữ R0)', 18147, gf('Water')],
  ['Other (giữ R0)', 176343, gf('Other')],
  ['Interest on components', 14170, gf('Interest components')],
  ['Overflow RM warehouse', 2962, gf('Overflow raw materials warehouse')],
  ['Outsourcing tank yard', 28872, gf('Outsourcing tank yard')],
  ['Overflow FG warehouse', 2550, gf('Overflow finished goods warehouse')],
  ['Costs of scrap', 42940, gf('Costs of scrap')],
  ['Inbound flexible manpower', 8895, gf('Inbound flexible manpower')],
  ['Raw materials inspection', 0, gf('Raw materials inspection')],
  ['Outbound flexible manpower', 32362, gf('Outbound flexible manpower')],
  ['Interest (Payment terms)', -8574, gf('Interest')],
  ['OPERATING PROFIT', 672152, gf('Operating profit')],
  ['Inv – Stock', 447176, gf('Stock')],
  ['Inv – Payment terms', -114325, gf('Payment terms')],
  ['TOTAL Investment', 3645351, gf('Investment')],
];

console.log('=== 1. MODEL LÚC NỘP (ff7b3ad, ROI 18.44%) VS GAME THẬT (ROI 22.53%) ===');
console.log(`  OP: Old €672,152 vs Game €814,120 → Lệch OP = ${672152 - 814120} (Old thấp hơn Game €${814120 - 672152})`);
console.log(`  Inv: Old €3,645,351 vs Game €3,613,122 → Lệch Inv = +€${3645351 - 3613122}`);
console.log(`  ROI: Old ${(672152 / 3645351 * 100).toFixed(2)}% vs Game 22.53% → Lệch = -4.09 điểm`);
console.log(`  Tách 4.09 điểm: phần do OP (€141,968 / €3.613M) = +${(141968 / 3613122 * 100).toFixed(2)}đ; phần do Inv (€32,229) = +${((672152 / 3613122 - 672152 / 3645351) * 100).toFixed(2)}đ`);
console.log('');
for (const [name, oldV, gameV] of oldModelLines) {
  const diff = oldV - gameV;
  // Sign in OP: revenue positive, cost negative (for display just show old - game)
  console.log(`  ${name.padEnd(34)} | Old=€${String(oldV).padStart(9)} | Game=€${String(gameV).padStart(9)} | Old−Game=${(diff >= 0 ? '+' : '-') + '€' + Math.abs(diff).toLocaleString('en-US')}`);
}

// Group top 5 € errors of OLD model (impact on OP = Game OP - Old OP, positive = Old was too pessimistic!)
console.log('\n=== 2. TOP NGUỒN SAI SỐ € LỚN NHẤT CỦA MODEL LÚC NỘP (ĐỔI RA TÁC ĐỘNG LÊN OP & ROI) ===');
const opGaps: [string, number, string][] = [
  ['1. Purchase value (+€62.127 cao hơn game)', 1283344 - gf('Purchase value'), 'Obsolete cũ đoán 6,53% (vs game 1,90%) → mua bù thừa ~4,6% NL + bỏ qua Mango High giảm lỗi 8,9%→1,8% (~€9,5k) + PET/Orange lỗi thấp hơn'],
  ['2. Thưởng SL khách (−€40.235 thấp hơn game)', gf('Bonus or penalties') - (28323 + 35485 + 66943), 'capacitySlopeB dạng cũ (0,5) chỉ đoán SL 95,8–95,9% vs game 96,4 / 97,8 / 99,1% → mất €40,2k thưởng (và đẩy đội chỉ dám hứa 92%!)'],
  ['3. Costs of scrap (+€30.321 cao hơn game)', 42940 - gf('Costs of scrap'), 'obsoleteSpreadIntervalExp = 0 → obsolete cũ 6,53% vs 1,90% + mũ 0,7 → scrap €42,9k vs €12,6k'],
  ['4. Bottling Flex + Outsourcing (+€16.825 cao hơn game)', (13744 + 7778) - (gf('Flexible manpower') + gf('Outsourcing')), 'Đoán run 97,7h (do bù obsolete) & loadCv quá cao → OT 1,9h + outsource 0,5h (€21,5k) vs game 0,4h + 0,1h (€4,7k)'],
  ['5. Energy vs Water (Energy +€18,7k; Water −€15,5k; Other −€3,6k)', (218537 - gf('Energy')) + (18147 - gf('Water')) + (176343 - gf('Other')), 'Cả 3 giữ R0: Energy giảm €18,7k nhưng Water tăng €15,5k (tỷ lệ thuận cleaning!) → bù gần hết trong Overhead (−€480 ròng)'],
  ['6. Outbound flex (+€6,873) vs Inbound flex (−€5,085) vs Overflow FG (−€11,321)', (32362 - gf('Outbound flexible manpower')) + (8895 - gf('Inbound flexible manpower')) + (2550 - gf('Overflow finished goods warehouse')), 'Kho TP overflow thấp hơn game €11,3k (cắt bớt biên), bù phần nào thời vụ kho TP cao hơn €6,9k'],
  ['7. Inv Stock (+€45,438) vs Payment terms (−€13,209) → Inv +€32,229', 0, 'Vốn tồn kho đoán €447k vs €402k (+€45,4k vì không cập nhật đơn giá NL/TP giảm + Orange làm tròn 60kL); làm ROI tụt ~0,20đ'],
];
for (const [k, v, why] of opGaps) {
  console.log(`  ${k}: OP impact = ${v >= 0 ? '+' : '-'}€${Math.abs(v).toLocaleString('en-US')} (${(v / 3613122 * 100).toFixed(2)}đ ROI) | ${why}`);
}

// 3. Verify Water ∝ cleaning & Energy vs run hours & Stock value unit price bug!
console.log('\n=== 3. KIỂM CHỨNG ĐỊNH LƯỢNG: WATER/ENERGY & LỖI ĐƠN GIÁ TỒN KHO ===');
console.log(`  Water R0=€${gf0('Water')} → R1=€${gf('Water')} (tỷ số ${(gf('Water') / gf0('Water')).toFixed(3)}) vs Mixer cleaning share R0=7.5% → R1=13.8% (tỷ số ${(13.8 / 7.5).toFixed(3)}) vs Batches R0≈52 → R1=97.9 (tỷ số ${(97.9 / 52).toFixed(3)})!`);
console.log(`  Energy R0=€${gf0('Energy')} → R1=€${gf('Energy')} (tỷ số ${(gf('Energy') / gf0('Energy')).toFixed(3)}) vs Line run R0=112.1h → R1=93.0h (tỷ số ${(93.0 / 112.1).toFixed(3)})`);

// Check RM stock value unit price bug: compare R0 unit value vs R1 unit value
const rAct = simulate(apply((() => {
  const ap = structuredClone(patch);
  for (const c of Object.keys(ap.purchasing.terms)) {
    const t = ap.purchasing.terms[c], comp = (g.components as any)[c];
    t.ciGame = (g.decisions.purchasing as any)[c]['Contract index'];
    t.reliabilityActual = comp.reliability;
    t.rejectionActual = comp.rejection;
  }
  return ap;
})()), d);
console.log('\n  Kiểm tra đơn giá tồn kho NL (R0 vs R1 game vs Model):');
let rmPriceGapSum = 0;
for (const c of COMPONENTS) {
  const st0 = d.supplyChain.componentStock.find((x) => x.component === c)!;
  const gc = g.components[c];
  const scM = rAct.sc.components.find((x) => x.key === c)!;
  const unitValR0 = st0.stockValue / st0.stockUnits;
  const unitValR1 = gc.stockValue / gc.stockUnits;
  const unitValMod = scM.stockValue / scM.sheet.stockUnits.value!;
  const stockValIfR1Price = scM.sheet.stockUnits.value! * unitValR1;
  const gapPrice = scM.stockValue - stockValIfR1Price;
  const gapQty = stockValIfR1Price - gc.stockValue;
  rmPriceGapSum += gapPrice;
  console.log(`    ${c.padEnd(10)}: unitVal R0=${unitValR0.toFixed(4)} → R1 game=${unitValR1.toFixed(4)} (pricePaid=${gc.price}) | mod=${unitValMod.toFixed(4)} | lệch tổng=${Math.round(scM.stockValue - gc.stockValue)} = do ĐƠN GIÁ ${Math.round(gapPrice)} + do LƯỢNG ${Math.round(gapQty)}`);
}
console.log(`  Tổng lệch tồn NL do model giữ đơn giá R0 = €${Math.round(rmPriceGapSum)}`);

console.log('\n  Kiểm tra đơn giá tồn kho TP (R0 vs R1 game vs Model):');
let fgPriceGapSum = 0;
for (const p of rAct.sc.products) {
  const st0 = d.supplyChain.productStock.find((x) => x.sku === p.sku)!;
  const gp = g.products[p.sku];
  const unitsR0 = st0.stockWeeks * st0.demandPerWeek!;
  const unitsR1 = gp.stockWeeks * gp.demandPerWeek;
  const unitsMod = p.avgStockWeeks * gp.demandPerWeek;
  const uR0 = st0.stockValue / unitsR0;
  const uR1 = gp.stockValue / unitsR1;
  const uMod = p.stockValue / unitsMod;
  const stockValIfR1Price = unitsMod * uR1;
  const gapPrice = p.stockValue - stockValIfR1Price;
  const gapQty = stockValIfR1Price - gp.stockValue;
  fgPriceGapSum += gapPrice;
  console.log(`    ${p.sku.padEnd(12)}: unitVal R0=${uR0.toFixed(4)} → R1 game=${uR1.toFixed(4)} | mod=${uMod.toFixed(4)} | lệch tổng=${Math.round(p.stockValue - gp.stockValue)} = do ĐƠN GIÁ ${Math.round(gapPrice)} + do LƯỢNG ${Math.round(gapQty)}`);
}
console.log(`  Tổng lệch tồn TP do model giữ đơn giá R0 = €${Math.round(fgPriceGapSum)}`);

// 4. Exact cost of our cautious SL 92% and Shelf life 68% decisions (ANCHORED ON GAME ACTUALS, NO MODEL!)
console.log('\n=== 4. TỔN THẤT TIỀN TỪ QUYẾT ĐỊNH SL 92% (NEO SỐ GAME THẬT 97.8% / 99.1% / 96.4%, KHÔNG DÙNG MODEL) ===');
const actualSL: Record<string, number> = { Super: 0.978, Convi: 0.991, SAVE: 0.964 };
const gameContracted: Record<string, number> = { Super: 742137, Convi: 893849, SAVE: 2103459 };
const gameCiProm: Record<string, number> = { Super: 0.9319, Convi: 0.9479, SAVE: 0.9253 };
const gameRealized: Record<string, number> = { Super: 776290, Convi: 954744, SAVE: 2179397 };

function evalSlAnchored(prom: Record<string, number>) {
  let totRev = 0;
  const details: string[] = [];
  for (const cu of ['Super', 'Convi', 'SAVE']) {
    const k = d.sales.contracts.find((x) => x.customer === cu)!;
    const f = salesSlCurve(cu, k.serviceLevel, k.contractIndex, d)!;
    const baseRev = gameContracted[cu] / gameCiProm[cu]; // revenue at CI=1.0
    const ciNew = gameCiProm[cu] + (f(prom[cu])! - f(0.92)!);
    const dCi = f(actualSL[cu])! - f(prom[cu])!;
    const attCi = dCi >= 0 ? ciNew + 0.5 * dCi : ciNew - Math.min(0.30, 2 * (-dCi));
    const rev = baseRev * attCi;
    totRev += rev;
    details.push(`${cu}(hứa ${Math.round(prom[cu] * 100)}%→CI ${ciNew.toFixed(4)}→att ${attCi.toFixed(4)}: +€${Math.round(rev - gameRealized[cu])})`);
  }
  const dRev = totRev - 3910431;
  // AR changes slightly: 1 week of dRev / 26, Interest = 7.5% * dAR
  const dAr = dRev / 26;
  const dInt = 0.075 * dAr;
  const dOp = dRev - dInt;
  const newRoi = (814120 + dOp) / (3613122 + dAr);
  return { dRev, dOp, newRoi, dRoi: newRoi - 0.225323, details };
}

for (const [label, prom] of [
  ['Giữ 92/92/92 (đã nộp — kiểm gốc)', { Super: 0.92, Convi: 0.92, SAVE: 0.92 }],
  ['Hứa 95/95/95', { Super: 0.95, Convi: 0.95, SAVE: 0.95 }],
  ['Hứa 96/96/96', { Super: 0.96, Convi: 0.96, SAVE: 0.96 }],
  ['Hứa 97/98/96 (sát SL thật không phạt)', { Super: 0.97, Convi: 0.98, SAVE: 0.96 }],
  ['Hứa 98/99/96 (tối ưu biết trước)', { Super: 0.98, Convi: 0.99, SAVE: 0.96 }],
] as [string, Record<string, number>][]) {
  const r = evalSlAnchored(prom);
  console.log(`  ${label.padEnd(38)}: ΔRev=+€${Math.round(r.dRev).toLocaleString('en-US').padStart(7)} | ROI=${(r.newRoi * 100).toFixed(2)}% (${r.dRoi >= 0 ? '+' : ''}${(r.dRoi * 100).toFixed(2)}đ) | ${r.details.join('; ')}`);
}
