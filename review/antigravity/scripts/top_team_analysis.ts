/**
 * Phần 3: Truy tìm đội hạng 1 (Team 13 — ROI 28,40% vs Team 102 — 22,53%).
 * (1) Tách khoảng cách 22,53% → 28,40% và quy đổi đủ 15 KPI benchmark ra € / điểm ROI.
 * (2) Kiểm ≥ 10 giả thuyết bằng 2 cách:
 *     (a) Neo số game thật, KHÔNG dùng model (bảng CI + luật ½ thưởng / 2× phạt / trần 0,30 + AR/lãi).
 *     (b) Tìm kiếm toàn diện trên model fffc843 (vá mọi điểm mù của hindsight-official-r1.mts: đồng bộ shelfLife,
 *         Purchasing, SC NL, tradeUnit, orderDeadline, 3/4/5 ca, kho/FTE, intake) + kiểm độ nhạy obsolete thực tế (mũ 0,75).
 * (3) Ráp 3 phương án "đội top 28,4%" khả dĩ nhất + đối chiếu đủ KPI đầu dải 80% đội.
 *
 * Chạy: $env:OFFICIAL='1'; npx tsx review/antigravity/scripts/top_team_analysis.ts
 */
import { readFileSync } from 'node:fs';
import off from '../../../src/data/official/round0.json';
import gj from '../../../src/data/official/round1_results.json';
import type { ComponentKey, Round0Data, SkuKey } from '../../../src/data/types';
import type { OfficialR1Results } from '../../../src/data/officialR1Types';
import type { Inputs, Results } from '../../../src/model/types';
import { baselineInputs, simulate } from '../../../src/model/simulate';
import { buildKpis, roleScores } from '../../../src/model/kpi';
import { salesCiFromTable, salesSlCurve } from '../../../src/model/ciLookup';
import { SKUS } from '../../../src/model/sales';
import { COMPONENTS } from '../../../src/model/purchasing';
import { COEFFS } from '../../../src/model/assumptions';

process.env.OFFICIAL = '1';
const { apply, slipRoi } = await import('../../../scripts/eval');

const d = off as unknown as Round0Data;
const g = gj as unknown as OfficialR1Results;
const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;

const actualPatch = structuredClone(patch);
for (const c of Object.keys(actualPatch.purchasing.terms)) {
  const t = actualPatch.purchasing.terms[c], comp = (g.components as any)[c];
  t.ciGame = (g.decisions.purchasing as any)[c]['Contract index'];
  t.reliabilityActual = comp.reliability;
  t.rejectionActual = comp.rejection;
}
const r0 = simulate(baselineInputs(d), d);
const inpAct = apply(actualPatch);
const rAct = simulate(inpAct, d);

const pct = (x: number) => `${(x * 100).toFixed(2)}%`;
const eur = (x: number) => `${x >= 0 ? '' : '-'}€${Math.abs(Math.round(x)).toLocaleString('en-US')}`;
const sgnEur = (x: number) => `${x >= 0 ? '+' : '-'}€${Math.abs(Math.round(x)).toLocaleString('en-US')}`;
const sgnPts = (x: number) => `${x >= 0 ? '+' : ''}${(x * 100).toFixed(2)}`;

// ==================== 1. GAP DECOMPOSITION 22.53% -> 28.40% ====================
console.log('=== 1. TÁCH KHOẢNG CÁCH 22,53% → 28,40% ===');
const op102 = 814120, inv102 = 3613122, roi102 = op102 / inv102;
const roiTop = 0.2840;
console.log(`  Team 102: OP=${eur(op102)}, Inv=${eur(inv102)}, ROI=${pct(roi102)}`);
console.log(`  Nếu cùng Inv (€3,613M): cần OP = ${eur(roiTop * inv102)} → thêm ${sgnEur(roiTop * inv102 - op102)}`);
console.log(`  Nếu cùng OP (€814k)   : cần Inv = ${eur(op102 / roiTop)} → giảm ${eur(inv102 - op102 / roiTop)} (BẤT KHẢ THI vì Fixed+Machines khóa R1 đã là €3,312,500!)`);
console.log(`  Sàn Investment khả dĩ R1: Fixed €2.5M + Machines €812.5k + Stock ~€290k (tồn 2.14w TP + 2.89w NL) + PT ~-€105k = €3.498M`);
console.log(`  Nếu Inv ≈ €3.50M: cần OP = ${eur(roiTop * 3500000)} → vẫn phải tăng OP thêm ${sgnEur(roiTop * 3500000 - op102)}!`);
console.log(`  So với Gross margin đầu dải 80% (€2,237,960 vs Team 102 €2,014,237): chênh +€${(2237960 - 2014237).toLocaleString('en-US')} (+${((2237960 - 2014237) / inv102 * 100).toFixed(2)}đ ROI)!`);

// ==================== 2. METHOD (A): ANCHORED ON GAME ACTUALS (NO MODEL!) ====================
console.log('\n=== 2. CÁCH (A) — NEO SỐ GAME THẬT, KHÔNG DÙNG MODEL (ĐỔI ĐIỀU KHOẢN HỢP ĐỒNG SALES) ===');
const actualSL: Record<string, number> = { Super: 0.978, Convi: 0.991, SAVE: 0.964 };
const gameContracted: Record<string, number> = { Super: 742137, Convi: 893849, SAVE: 2103459 };
const gameCiProm: Record<string, number> = { Super: 0.9319, Convi: 0.9479, SAVE: 0.9253 };
const baseRevAtCi1: Record<string, number> = {
  Super: gameContracted.Super / gameCiProm.Super,
  Convi: gameContracted.Convi / gameCiProm.Convi,
  SAVE: gameContracted.SAVE / gameCiProm.SAVE,
};
console.log(`  Doanh thu quy đổi tại CI=1,00: Super=${eur(baseRevAtCi1.Super)}, Convi=${eur(baseRevAtCi1.Convi)}, SAVE=${eur(baseRevAtCi1.SAVE)}, TỔNG=${eur(baseRevAtCi1.Super + baseRevAtCi1.Convi + baseRevAtCi1.SAVE)}`);

interface SalesTermSpec { sl: number; shelf: number; pay: number; deadline?: string; tu?: string }
function anchoredSales(spec: Record<string, SalesTermSpec>, slOverride?: Record<string, number>, extraCostOp = 0, extraInv = 0) {
  let totRev = 0, totCont = 0, dAr = 0;
  for (const cu of ['Super', 'Convi', 'SAVE']) {
    const k = d.sales.contracts.find((x) => x.customer === cu)!;
    const t0 = {
      serviceLevelType: k.serviceLevelType, serviceLevel: k.serviceLevel, shelfLife: k.shelfLife,
      paymentTermWeeks: k.paymentTermWeeks, promotionalPressure: k.promotionalPressure, promotionHorizon: k.promotionHorizon,
      tradeUnit: k.tradeUnit, orderDeadline: k.orderDeadline, ciGame: null,
    };
    const s = spec[cu];
    const tNew = { ...t0, serviceLevel: s.sl, shelfLife: s.shelf, paymentTermWeeks: s.pay, orderDeadline: s.deadline ?? t0.orderDeadline, tradeUnit: s.tu ?? t0.tradeUnit };
    const ciNew = salesCiFromTable(cu, tNew, t0, k.contractIndex, d)!;
    const f = salesSlCurve(cu, k.serviceLevel, k.contractIndex, d)!;
    const slAch = (slOverride ?? actualSL)[cu];
    const dCi = f(slAch)! - f(s.sl)!;
    const attCi = dCi >= 0 ? ciNew + 0.5 * dCi : ciNew - Math.min(0.30, 2 * (-dCi));
    const contracted = baseRevAtCi1[cu] * ciNew;
    const rev = baseRevAtCi1[cu] * attCi;
    totCont += contracted;
    totRev += rev;
    dAr += (contracted / 26) * s.pay - (gameContracted[cu] / 26) * 1;
  }
  const dRev = totRev - 3910431;
  const dInt = 0.075 * dAr;
  const op = op102 + dRev - dInt - extraCostOp;
  const inv = inv102 + dAr + extraInv;
  return { totCont, totRev, dRev, dAr, op, inv, roi: op / inv };
}

const baseSpec = (sl: number, shelf: number, pay = 1, deadline?: Record<string, string>, tu?: Record<string, string>): Record<string, SalesTermSpec> => ({
  Super: { sl, shelf, pay, deadline: deadline?.Super, tu: tu?.Super },
  Convi: { sl, shelf, pay, deadline: deadline?.Convi, tu: tu?.Convi },
  SAVE: { sl, shelf, pay, deadline: deadline?.SAVE, tu: tu?.SAVE },
});

const anchoredCases: [string, Record<string, SalesTermSpec>, Record<string, number>?, number?, number?][] = [
  ['Mốc đã nộp (92/92/92, sh 68%, pay 1w)', baseSpec(0.92, 0.68, 1)],
  ['H1a: Chỉ đổi SL → 96/96/96 (sh 68%)', baseSpec(0.96, 0.68, 1)],
  ['H1b: Chỉ đổi SL → 97/98/96 (sát SL thật 0 phạt)', { Super: { sl: 0.97, shelf: 0.68, pay: 1 }, Convi: { sl: 0.98, shelf: 0.68, pay: 1 }, SAVE: { sl: 0.96, shelf: 0.68, pay: 1 } }],
  ['H1c: Chỉ đổi SL → 98/99/96 (tối ưu hậu nghiệm)', { Super: { sl: 0.98, shelf: 0.68, pay: 1 }, Convi: { sl: 0.99, shelf: 0.68, pay: 1 }, SAVE: { sl: 0.96, shelf: 0.68, pay: 1 } }],
  ['H1d: Nếu đạt SL top 99,36% & hứa 99/99/99', baseSpec(0.99, 0.68, 1), { Super: 0.9936, Convi: 0.9936, SAVE: 0.9936 }],
  ['H2a: Chỉ tăng Shelf life → 75% (giả sử obs không đổi)', baseSpec(0.92, 0.75, 1)],
  ['H2b: Chỉ tăng Shelf life → 80% (giả sử obs không đổi)', baseSpec(0.92, 0.80, 1)],
  ['H2c: Chỉ tăng Shelf life → 85% (giả sử obs không đổi)', baseSpec(0.92, 0.85, 1)],
  ['H3a: Ghép SL 97/98/96 + Shelf life 75% (0 thêm obs)', { Super: { sl: 0.97, shelf: 0.75, pay: 1 }, Convi: { sl: 0.98, shelf: 0.75, pay: 1 }, SAVE: { sl: 0.96, shelf: 0.75, pay: 1 } }],
  ['H3b: Ghép SL 97/98/96 + Shelf life 80% (0 thêm obs)', { Super: { sl: 0.97, shelf: 0.80, pay: 1 }, Convi: { sl: 0.98, shelf: 0.80, pay: 1 }, SAVE: { sl: 0.96, shelf: 0.80, pay: 1 } }],
  ['H3c: Ghép SL 97/98/96 + Shelf 75% + tồn TP 2,14w (-€40k OP, -€90k Inv)', { Super: { sl: 0.97, shelf: 0.75, pay: 1 }, Convi: { sl: 0.98, shelf: 0.75, pay: 1 }, SAVE: { sl: 0.96, shelf: 0.75, pay: 1 } }, undefined, -40000, -90000],
  ['H4: Tăng payment term khách 1w → 4w', baseSpec(0.92, 0.68, 4)],
  ['H5: Order deadline 20.00 cả 3 khách (chưa tính tác động SL/kho)', baseSpec(0.92, 0.68, 1, { Super: '20.00', Convi: '20.00', SAVE: '20.00' })],
  ['H6: Trade unit Pallet cả 3 khách (chỉ phần CI, chưa tính giảm giờ kho)', baseSpec(0.92, 0.68, 1, undefined, { Super: 'Pallet', Convi: 'Pallet', SAVE: 'Pallet' })],
];

for (const [label, spec, slOv, exOp, exInv] of anchoredCases) {
  const r = anchoredSales(spec, slOv, exOp ?? 0, exInv ?? 0);
  console.log(`  ${label.padEnd(64)} | Cont=${eur(r.totCont)} | ΔRev=${sgnEur(r.dRev).padStart(9)} | ROI=${pct(r.roi)} (${sgnPts(r.roi - roi102)}đ)`);
}

// Print exact shelfLife CI slope per customer from round0.json ciTables!
console.log('\n  Độ dốc CI theo Shelf life (+1% shelf life) từ bảng Negotiate [game]:');
let revPer1PctShelf = 0;
for (const cu of ['Super', 'Convi', 'SAVE']) {
  const k = d.sales.contracts.find((x) => x.customer === cu)!;
  const t0 = {
    serviceLevelType: k.serviceLevelType, serviceLevel: k.serviceLevel, shelfLife: k.shelfLife,
    paymentTermWeeks: k.paymentTermWeeks, promotionalPressure: k.promotionalPressure, promotionHorizon: k.promotionHorizon,
    tradeUnit: k.tradeUnit, orderDeadline: k.orderDeadline, ciGame: null,
  };
  const ci68 = salesCiFromTable(cu, { ...t0, shelfLife: 0.68 }, t0, k.contractIndex, d)!;
  const ci75 = salesCiFromTable(cu, { ...t0, shelfLife: 0.75 }, t0, k.contractIndex, d)!;
  const ci80 = salesCiFromTable(cu, { ...t0, shelfLife: 0.80 }, t0, k.contractIndex, d)!;
  const slope = (ci80 - ci68) / 12;
  const rev1 = baseRevAtCi1[cu] * slope;
  revPer1PctShelf += rev1;
  console.log(`    ${cu.padEnd(6)}: CI(68%)=${ci68.toFixed(4)}, CI(75%)=${ci75.toFixed(4)}, CI(80%)=${ci80.toFixed(4)} → +${slope.toFixed(4)} CI / +1% shelf life = +${eur(rev1)}/1%`);
}
console.log(`  [Suy luận hòa vốn Shelf life] +1% shelf life cả 3 khách = +${eur(revPer1PctShelf)} doanh thu (+${(revPer1PctShelf / inv102 * 100).toFixed(2)}đ ROI).`);
console.log(`  Mỗi +1% obsolete tốn ≈ 1% × (€1,221k NL + €189k mixer + €6k scrap/điểm) ≈ €20k → HÒA VỐN nếu +1% shelf life tăng < ${(revPer1PctShelf / 20000).toFixed(2)}% obsolete!`);

// ==================== 3. METHOD (B): COMPREHENSIVE MODEL SEARCH (FIXING ALL BLIND SPOTS OF HINDSIGHT) ====================
console.log('\n=== 3. CÁCH (B) — TÌM KIẾM TOÀN DIỆN TRÊN MODEL fffc843 (SỐ NCC THẬT + QUÉT CẢ CÁC Ô BỊ BỎ SÓT) ===');

// Test individual levers on fffc843 that hindsight-official-r1.mts missed
function evalDelta(label: string, base: Inputs, mut: (x: Inputs) => void) {
  const rB = simulate(base, d);
  const alt = structuredClone(base);
  mut(alt);
  const rA = simulate(alt, d);
  const sB = slipRoi(base, rB, 0.015), sA = slipRoi(alt, rA, 0.015);
  console.log(`  ${label.padEnd(54)} | Main=${pct(rA.finance.roi)} (${sgnPts(rA.finance.roi - rB.finance.roi)}đ) | Slip1.5=${pct(sA)} (${sgnPts(sA - sB)}đ) | OP=${eur(rA.finance.operatingProfit)} | Inv=${eur(rA.finance.investment)}`);
}
console.log('--- Quét các đòn bẩy hindsight-official-r1.mts BỎ SÓT (trên nền đã nộp, số NCC thật) ---');
for (const sh of [0.70, 0.72, 0.75, 0.78, 0.80, 0.85]) {
  evalDelta(`Đồng bộ Shelf life 3 khách = ${Math.round(sh * 100)}%`, inpAct, (x) => {
    for (const cu of ['Super', 'Convi', 'SAVE']) { x.sales.customers[cu].shelfLife = sh; x.sales.customers[cu].ciGame = null; }
  });
}
evalDelta('Order deadline 20.00 cả 3 khách (model chưa mô hình rủi ro SL)', inpAct, (x) => {
  for (const cu of ['Super', 'Convi', 'SAVE']) { x.sales.customers[cu].orderDeadline = '20.00'; x.sales.customers[cu].ciGame = null; }
});
evalDelta('Trade unit Pallet cả 3 khách (Super Box→Pallet, Convi Layer→Pallet)', inpAct, (x) => {
  for (const cu of ['Super', 'Convi', 'SAVE']) { x.sales.customers[cu].tradeUnit = 'Pallet'; x.sales.customers[cu].ciGame = null; }
});
evalDelta('Trade unit Pallet + FG FTE 3 → 2 FTE', inpAct, (x) => {
  for (const cu of ['Super', 'Convi', 'SAVE']) { x.sales.customers[cu].tradeUnit = 'Pallet'; x.sales.customers[cu].ciGame = null; }
  x.ops.fgFte = 2;
});
evalDelta('Shortage rule = Customer priority (SAVE > Convi > Super)', inpAct, (x) => {
  x.sales.shortageRule = 'Customer priority';
  x.sales.customerPriority = ['SAVE', 'Convi', 'Super'];
});
evalDelta('Intake time 3 → 1 ngày', inpAct, (x) => { x.ops.intakeDays = 1; });
evalDelta('Kho NL 500 → 400 chỗ', inpAct, (x) => { x.ops.rmPalletLocations = 400; });
evalDelta('Kho NL 500 → 400 + RM FTE 2 → 1', inpAct, (x) => { x.ops.rmPalletLocations = 400; x.ops.rmFte = 1; });

// Full coordinate + joint-move optimizer on fffc843 (actual suppliers, optional tradeUnit/deadline, optional 3 vs 4 shifts)
interface OptOpts {
  name: string;
  objMode: 'main' | 'slip15' | 'mix';
  allowShifts: number[];
  allowTuDeadline: boolean;
  allowRmSc: boolean;
  obsExp?: number; // temporary COEFFS.obsoleteSpreadIntervalExp override (restored after!)
}

function runRichSearch(opts: OptOpts) {
  const savedObsExp = COEFFS.obsoleteSpreadIntervalExp.value;
  if (opts.obsExp !== undefined) COEFFS.obsoleteSpreadIntervalExp.value = opts.obsExp;
  try {
    const start = structuredClone(inpAct);
    if (!opts.allowShifts.includes(start.ops.shifts)) start.ops.shifts = opts.allowShifts[0];
    const scoreOf = (inp: Inputs) => {
      const r = simulate(inp, d);
      const slp = slipRoi(inp, r, 0.015);
      const val = opts.objMode === 'main' ? r.finance.roi : opts.objMode === 'slip15' ? slp : 0.5 * (r.finance.roi + slp);
      return { r, main: r.finance.roi, slip: slp, val };
    };
    let cur = start;
    let best = scoreOf(cur);

    for (let pass = 0; pass < 8; pass++) {
      let improved = false;
      const tryMove = (mut: (x: Inputs) => void) => {
        const cand = structuredClone(cur);
        mut(cand);
        const s = scoreOf(cand);
        if (s.val > best.val + 1e-6) { cur = cand; best = s; improved = true; }
      };
      // 1. Joint shelfLife sweep (ALL 3 customers together, + Convi separate)
      for (const sh of [0.65, 0.68, 0.70, 0.72, 0.73, 0.75, 0.77, 0.80, 0.85]) {
        tryMove((x) => { for (const cu of ['Super', 'Convi', 'SAVE']) { x.sales.customers[cu].shelfLife = sh; x.sales.customers[cu].ciGame = null; } });
      }
      for (const shC of [0.68, 0.72, 0.75, 0.77, 0.80, 0.85]) {
        tryMove((x) => { x.sales.customers.Convi.shelfLife = shC; x.sales.customers.Convi.ciGame = null; });
      }
      // 2. Customer SL (each customer 92..99% + joint)
      for (const cu of ['Super', 'Convi', 'SAVE']) {
        for (const sl of [0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99]) {
          tryMove((x) => { x.sales.customers[cu].serviceLevel = sl; x.sales.customers[cu].ciGame = null; });
        }
      }
      // 3. Payment terms customers
      for (const cu of ['Super', 'Convi', 'SAVE']) {
        for (const pay of [1, 2, 3, 4]) {
          tryMove((x) => { x.sales.customers[cu].paymentTermWeeks = pay; x.sales.customers[cu].ciGame = null; });
        }
      }
      // 4. Optional tradeUnit & orderDeadline
      if (opts.allowTuDeadline) {
        for (const cu of ['Super', 'Convi', 'SAVE']) {
          for (const tu of ['Box', 'Pallet layer', 'Pallet']) tryMove((x) => { x.sales.customers[cu].tradeUnit = tu; x.sales.customers[cu].ciGame = null; });
          for (const dl of ['12.00', '14.00', '17.00', '20.00']) tryMove((x) => { x.sales.customers[cu].orderDeadline = dl; x.sales.customers[cu].ciGame = null; });
        }
      }
      // 5. SC FG interval & SS (including coupled FG warehouse resize)
      for (const sku of SKUS) {
        for (const iv of [2, 3, 4, 5, 6, 7, 8, 10, 12, 15]) tryMove((x) => { x.sc.products[sku].productionIntervalDays = iv; });
        for (const ss of [0.5, 0.8, 1.0, 1.2, 1.5, 1.8, 2.0, 2.2, 2.5, 2.8, 3.0, 3.5]) tryMove((x) => { x.sc.products[sku].safetyStockWeeks = ss; });
      }
      // 6. Ops: shifts (coupled with SL re-opt!), SMED, speed, PM, training, FG/RM pallets & FTE, intake
      for (const sh of opts.allowShifts) {
        if (sh === cur.ops.shifts) continue;
        // Try shifting shifts + adjusting all 3 SLs together so 3 vs 4 shift jump doesn't get trapped by high SL
        for (const slDelta of [0, -0.01, -0.02, 0.01, 0.02]) {
          tryMove((x) => {
            x.ops.shifts = sh;
            for (const cu of ['Super', 'Convi', 'SAVE']) {
              x.sales.customers[cu].serviceLevel = Math.min(0.99, Math.max(0.90, Math.round((x.sales.customers[cu].serviceLevel + slDelta) * 100) / 100));
              x.sales.customers[cu].ciGame = null;
            }
          });
        }
      }
      for (const smed of [true, false]) tryMove((x) => { x.ops.smed = smed; });
      for (const spd of [true, false]) tryMove((x) => { x.ops.increaseSpeed = spd; });
      for (const pm of ['None', 'Minimal', 'Extensive'] as const) tryMove((x) => { x.ops.preventiveMaintenance = pm; });
      for (const tr of [true, false]) tryMove((x) => { x.ops.breakdownTraining = tr; });
      for (const fgP of [600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1465, 1600]) tryMove((x) => { x.ops.fgPalletLocations = fgP; });
      for (const fgF of [2, 3, 4]) tryMove((x) => { x.ops.fgFte = fgF; });
      for (const rmP of [250, 300, 350, 400, 450, 500, 600]) tryMove((x) => { x.ops.rmPalletLocations = rmP; });
      for (const rmF of [1, 2, 3]) tryMove((x) => { x.ops.rmFte = rmF; });
      for (const intk of [1, 2, 3, 4, 5]) tryMove((x) => { x.ops.intakeDays = intk; });
      // 7. Optional RM SC SS & lot
      if (opts.allowRmSc) {
        for (const c of COMPONENTS) {
          for (const ss of [0.8, 1.0, 1.2, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0]) tryMove((x) => { x.sc.components[c].safetyStockWeeks = ss; });
          for (const lot of [0.2, 0.3, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0]) tryMove((x) => { x.sc.components[c].lotSizeWeeks = lot; });
        }
      }
      if (!improved) break;
    }

    const r = best.r;
    const kpis = buildKpis(d, r, r0);
    const k = (l: string) => kpis.find((x) => x.label === l)?.scenario ?? NaN;
    const rs = roleScores(d, r, r0);
    console.log(`\n>>> [${opts.name}] Main=${pct(best.main)} | Slip1.5=${pct(best.slip)} | OP=${eur(r.finance.operatingProfit)} | Inv=${eur(r.finance.investment)} | GM=${eur(r.finance.grossMargin)}`);
    console.log(`    Sales: ${['Super', 'Convi', 'SAVE'].map((c) => `${c}(SL ${Math.round(cur.sales.customers[c].serviceLevel * 100)}%, sh ${Math.round(cur.sales.customers[c].shelfLife * 100)}%, pay ${cur.sales.customers[c].paymentTermWeeks}w, dl ${cur.sales.customers[c].orderDeadline}, tu ${cur.sales.customers[c].tradeUnit})`).join(' | ')}`);
    console.log(`    Ops  : ${cur.ops.shifts}ca, SMED=${cur.ops.smed}, spd=${cur.ops.increaseSpeed}, PM=${cur.ops.preventiveMaintenance}, tr=${cur.ops.breakdownTraining}, RM=${cur.ops.rmPalletLocations}/${cur.ops.rmFte}FTE/intk${cur.ops.intakeDays}, FG=${cur.ops.fgPalletLocations}/${cur.ops.fgFte}FTE`);
    console.log(`    SC FG: ${SKUS.map((s) => `${s}:${cur.sc.products[s].productionIntervalDays}d/${cur.sc.products[s].safetyStockWeeks}w`).join(', ')}`);
    if (opts.allowRmSc) console.log(`    SC RM: ${COMPONENTS.map((c) => `${c}:${cur.sc.components[c].safetyStockWeeks}/${cur.sc.components[c].lotSizeWeeks}`).join(', ')}`);
    console.log(`    KPIs : SL_OL=${pct(k('Service level outbound order lines'))} (${r.sales.customers.map((c) => `${c.customer} ${(c.slOrderLines * 100).toFixed(1)}%`).join('/')}) | Obs=${pct(k('Obsolete products (%)'))} | StkTP=${k('Stock products (weeks)').toFixed(2)}w (est shelf ${(100 - k('Stock products (weeks)') / 20 * 100).toFixed(1)}%) | StkNL=${k('Stock components (weeks)').toFixed(2)}w | Adh=${pct(r.ops.line.planAdherence)} | OT=${r.ops.line.overtime.toFixed(1)}h | FlexFG=${(r.ops.fg.flexHours / 1040).toFixed(2)}FTE | OvfRM=${pct(r.ops.rm.overflowShare)}`);
    console.log(`    Scores: Pur=${rs[0].scenario.toFixed(4)} | Ops=${pct(rs[1].scenario)} | Sales=${eur(rs[2].scenario)} | SC=${eur(rs[3].scenario)}`);
    return { cur, best };
  } finally {
    COEFFS.obsoleteSpreadIntervalExp.value = savedObsExp;
  }
}

runRichSearch({ name: 'P1: 4 ca, giữ TU/DL R0, obj=slip1.5 (fffc843 chuẩn)', objMode: 'slip15', allowShifts: [4], allowTuDeadline: false, allowRmSc: true });
runRichSearch({ name: 'P2: 3 hoặc 4 ca, giữ TU/DL R0, obj=slip1.5 (fffc843 chuẩn)', objMode: 'slip15', allowShifts: [3, 4, 5], allowTuDeadline: false, allowRmSc: true });
runRichSearch({ name: 'P3: 3 hoặc 4 ca, mở TU/DL, obj=slip1.5 (fffc843 chuẩn)', objMode: 'slip15', allowShifts: [3, 4, 5], allowTuDeadline: true, allowRmSc: true });
runRichSearch({ name: 'P4: 3 hoặc 4 ca, giữ TU/DL R0, obj=main (fffc843 chuẩn)', objMode: 'main', allowShifts: [3, 4, 5], allowTuDeadline: false, allowRmSc: true });
runRichSearch({ name: 'P5: 4 ca, giữ TU/DL R0, obj=slip1.5 + thử obsExp=0.75 (khớp obs 1.9% game)', objMode: 'slip15', allowShifts: [4], allowTuDeadline: false, allowRmSc: true, obsExp: 0.75 });
runRichSearch({ name: 'P6: 3 hoặc 4 ca, giữ TU/DL R0, obj=slip1.5 + thử obsExp=0.75', objMode: 'slip15', allowShifts: [3, 4, 5], allowTuDeadline: false, allowRmSc: true, obsExp: 0.75 });
runRichSearch({ name: 'P7: 4 ca, mở TU/DL, obj=main + thử obsExp=0.75 (trần lý thuyết)', objMode: 'main', allowShifts: [3, 4, 5], allowTuDeadline: true, allowRmSc: true, obsExp: 0.75 });

// Also test what happens if a Top Team had HIGHER supplier reliability (pool 92.5%-98.7%, like keeping R0 reliability or higher agreedRel)
console.log('\n=== 4. KIỂM GIẢ THUYẾT H9: NẾU ĐỘI TOP KHÔNG HẠ RELIABILITY NCC (GIỮ CAM KẾT CAO HƠN → POOL 92,5–98,7%) ===');
const hiRel = structuredClone(inpAct);
for (const c of COMPONENTS) {
  const listed = d.purchasing.market.find((x) => x.component === c && x.supplier === hiRel.purchasing.suppliers[c])
    ?? d.purchasing.contracts.find((x) => x.component === c)!;
  hiRel.purchasing.terms[c].agreedReliability = listed.agreedReliability;
  hiRel.purchasing.terms[c].ciGame = null;
  hiRel.purchasing.terms[c].reliabilityActual = Math.min(0.99, (hiRel.purchasing.terms[c].reliabilityActual ?? 0.90) + Math.max(0, (listed.agreedReliability - inpAct.purchasing.terms[c].agreedReliability) * 1.5));
}
const rHiRel = simulate(hiRel, d);
console.log(`  Nâng cam kết 5 NCC lên mức niêm yết (pay 8w): ROI=${pct(rHiRel.finance.roi)} (${sgnPts(rHiRel.finance.roi - rAct.finance.roi)}đ) | PurCI=${rHiRel.purchasing.kpi.avgContractIndex.toFixed(4)} vs 102=${rAct.purchasing.kpi.avgContractIndex.toFixed(4)} | Rel=${pct(rHiRel.purchasing.kpi.reliability)} vs 102=${pct(rAct.purchasing.kpi.reliability)} | OP=${eur(rHiRel.finance.operatingProfit)} (${sgnEur(rHiRel.finance.operatingProfit - rAct.finance.operatingProfit)})`);
