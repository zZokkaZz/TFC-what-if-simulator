import fs from 'node:fs';
import officialData from '../../../src/data/official/round0.json';
import type { ComponentKey, Round0Data, SkuKey } from '../../../src/data/types';
import type { Inputs, Results } from '../../../src/model/types';
import { simulate } from '../../../src/model/simulate';
import { apply, BASE, OFFICIAL_R2, slipRoi } from '../../../scripts/eval';
import { crossWarnings } from '../../../src/model/warnings';
import { catMgmtCells } from '../../../src/model/sales';

if (!OFFICIAL_R2) throw new Error('Must run with OFFICIAL_R2=1');
const d = officialData as unknown as Round0Data;
const baseRes = simulate(BASE, d);

const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const COMPS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const CUSTS = ['Super', 'Convi', 'SAVE'] as const;

interface EvalRow {
  group: string;
  name: string;
  main: number;
  cons: number;
  slip1: number;
  slip2: number;
  robust: number;
  dRobust: number;
  dMain: number;
  ciOk: boolean;
  redWarns: string[];
  cleanH: number;
  waterAdjPt: number;
  flag: string;
}

const baseRobust = (baseRes.conservative.roi + slipRoi(BASE, baseRes, 0.01) + slipRoi(BASE, baseRes, 0.02)) / 3;
const baseCleanH = baseRes.ops.mixer.cleanHours;

function score(group: string, name: string, patch: any, flag = ''): EvalRow {
  const i = apply(patch);
  const r = simulate(i, d);
  const s1 = slipRoi(i, r, 0.01);
  const s2 = slipRoi(i, r, 0.02);
  const robust = (r.conservative.roi + s1 + s2) / 3;
  const ciOk = !r.sales.customers.some((c) => c.ciStale || c.ciBasis === 'estimate')
    && !r.purchasing.components.some((c) => c.ciStale || c.ciBasis === 'estimate');
  const redWarns = crossWarnings(d, BASE, i, r, baseRes).filter((w) => w.severity === 'critical').map((w) => w.id);
  const cleanH = r.ops.mixer.cleanHours;
  // R1 game Water = 33689 at cleanH = 7.8 -> ~4319 €/hr extra cleaning
  const dWaterEur = 33689 * (cleanH / baseCleanH - 1);
  const waterAdjPt = (-dWaterEur / r.finance.investment) * 100;
  return {
    group, name,
    main: r.finance.roi * 100,
    cons: r.conservative.roi * 100,
    slip1: s1 * 100,
    slip2: s2 * 100,
    robust: robust * 100,
    dRobust: (robust - baseRobust) * 100,
    dMain: (r.finance.roi - baseRes.finance.roi) * 100,
    ciOk, redWarns, cleanH, waterAdjPt, flag,
  };
}

const rows: EvalRow[] = [];
const run = (group: string, name: string, patch: any, flag = '') => rows.push(score(group, name, patch, flag));

console.log(`BASE R2: main=${(baseRes.finance.roi * 100).toFixed(2)}% | cons=${(baseRes.conservative.roi * 100).toFixed(2)}% | s1=${(slipRoi(BASE, baseRes, 0.01) * 100).toFixed(2)}% | s2=${(slipRoi(BASE, baseRes, 0.02) * 100).toFixed(2)}% | ROBUST=${(baseRobust * 100).toFixed(2)}% | cleanH=${baseCleanH.toFixed(2)}h`);

// === 1. OPS: Bottling lines, shifts, multi-line, mixers, warehouses, intake, inspection ===
for (const line of ['Swiss Fill 1', 'Swiss Fill 2', 'TopSpeed 1']) {
  for (const sh of [3, 4, 5]) {
    if (line === 'Swiss Fill 1' && sh === 4) continue;
    run('Ops-Line', `${line} ${sh}ca`, { ops: { bottlingLine: line, shifts: sh } }, line === 'TopSpeed 1' ? 'Narrow-est' : '');
  }
}
run('Ops-Line', 'SF1 4ca SMED OFF', { ops: { smed: false } });
run('Ops-Line', 'SF1 4ca Speed OFF', { ops: { increaseSpeed: false } });
run('Ops-Line', 'SF1 4ca PM None', { ops: { preventiveMaintenance: 'None' } });
run('Ops-Line', 'SF1 4ca PM Extensive', { ops: { preventiveMaintenance: 'Extensive' } });
run('Ops-Line', 'SF1 4ca Training OFF', { ops: { breakdownTraining: false } });

// Multi-line splits (1L vs PET)
const petSplit = (primary: string, sh1: number, extra: string, sh2: number, smed2 = false, spd2 = false) => ({
  ops: {
    bottlingLine: primary, shifts: sh1,
    extraLines: [{ name: extra, shifts: sh2, smed: smed2, increaseSpeed: spd2 }],
    skuLine: { 'Orange 1L': primary, 'C-power 1L': primary, 'Mango 1L': primary, 'Orange PET': extra, 'C-power PET': extra, 'Mango PET': extra },
  },
});
run('Ops-MultiLine', '2-line: 1L SF1 2ca + PET MF1 2ca (no SMED/Spd MF1)', petSplit('Swiss Fill 1', 2, 'MultiFlex 1', 2, false, false));
run('Ops-MultiLine', '2-line: 1L SF1 2ca + PET MF1 2ca (SMED+Spd MF1)', petSplit('Swiss Fill 1', 2, 'MultiFlex 1', 2, true, true));
run('Ops-MultiLine', '2-line: 1L SF2 2ca + PET MF1 2ca (no SMED/Spd MF1)', petSplit('Swiss Fill 2', 2, 'MultiFlex 1', 2, false, false));
run('Ops-MultiLine', '2-line: 1L SF2 2ca + PET MF1 2ca (SMED+Spd MF1)', petSplit('Swiss Fill 2', 2, 'MultiFlex 1', 2, true, true));
run('Ops-MultiLine', '2-line: 1L TS1 2ca + PET MF1 2ca', petSplit('TopSpeed 1', 2, 'MultiFlex 1', 2, false, false), 'Narrow-est');
run('Ops-MultiLine', '2-line: 1L SF2 3ca + PET MF1 2ca', petSplit('Swiss Fill 2', 3, 'MultiFlex 1', 2, false, false));

// Mixers & multi-mixer
run('Ops-Mixer', 'Mixer MegaChurn 20 (all 6)', { ops: { mixer: 'MegaChurn 20' } });
run('Ops-Mixer', 'Mixer FMM 4000 (all 6)', { ops: { mixer: 'FMM 4000' } });
run('Ops-Mixer', '2 Mixers: FMQ + FMM 4000 (3 small SKUs)', {
  ops: { extraMixers: ['FMM 4000'], skuMixer: { 'Mango 1L': 'FMM 4000', 'C-power PET': 'FMM 4000', 'Mango PET': 'FMM 4000' } },
});
run('Ops-Mixer', '2 Mixers: MegaChurn 20 + FMM 4000 (3 small SKUs)', {
  ops: { mixer: 'MegaChurn 20', extraMixers: ['FMM 4000'], skuMixer: { 'Mango 1L': 'FMM 4000', 'C-power PET': 'FMM 4000', 'Mango PET': 'FMM 4000' } },
});

// Warehouses, FTE, Intake, Inspection
for (const p of [350, 400, 450, 550, 600]) run('Ops-WH', `RM pallets ${p}`, { ops: { rmPalletLocations: p } });
for (const p of [1000, 1100, 1200, 1300, 1600]) run('Ops-WH', `FG pallets ${p}`, { ops: { fgPalletLocations: p } });
for (const f of [1, 3]) run('Ops-WH', `RM FTE ${f}`, { ops: { rmFte: f } });
for (const f of [2, 4, 5]) run('Ops-WH', `FG FTE ${f}`, { ops: { fgFte: f } });
for (const d0 of [1, 2, 5, 10, 15]) run('Ops-Intake', `Intake ${d0} days`, { ops: { intakeDays: d0 } }, d0 !== 3 ? 'Tank-intake-unmodeled' : '');
for (const c of COMPS) run('Ops-Insp', `Toggle RM insp ${c}`, { ops: { rmInspection: { [c]: !BASE.ops.rmInspection[c] } } });

// === 2. SALES: SL promised, Shelf life, Payment, Deadline, Trade unit, Promotion, Cat.mgmt, Forecast ===
for (const sl of [0.94, 0.95, 0.96, 0.97, 0.98, 0.99]) {
  run('Sales-SL', `SL all 3 = ${Math.round(sl * 100)}%`, { sales: { customers: { Super: { serviceLevel: sl }, Convi: { serviceLevel: sl }, SAVE: { serviceLevel: sl } } } });
}
for (const c of CUSTS) {
  for (const sl of [0.95, 0.96, 0.97, 0.98, 0.99]) {
    run('Sales-SL-1', `${c} SL = ${Math.round(sl * 100)}%`, { sales: { customers: { [c]: { serviceLevel: sl } } } });
  }
}
for (const sh of [0.70, 0.72, 0.75, 0.78, 0.80]) {
  run('Sales-Shelf', `Shelf life all 3 = ${Math.round(sh * 100)}%`, { sales: { customers: { Super: { shelfLife: sh }, Convi: { shelfLife: sh }, SAVE: { shelfLife: sh } } } });
}
for (const c of CUSTS) run('Sales-Shelf-1', `${c} shelf life = 72%`, { sales: { customers: { [c]: { shelfLife: 0.72 } } } });
for (const c of CUSTS) run('Sales-Pay', `${c} pay = 2w`, { sales: { customers: { [c]: { paymentTermWeeks: 2 } } } });
for (const c of CUSTS) {
  for (const dl of ['12.00', '14.00', '17.00', '20.00']) {
    if (dl === BASE.sales.customers[c].orderDeadline) continue;
    run('Sales-Deadline', `${c} deadline = ${dl}`, { sales: { customers: { [c]: { orderDeadline: dl } } } }, 'deadline-est');
  }
}
for (const c of CUSTS) {
  for (const tu of ['Box (outer box)', 'Pallet layer', 'Pallet']) {
    if (tu === BASE.sales.customers[c].tradeUnit) continue;
    run('Sales-TU', `${c} tradeUnit = ${tu}`, { sales: { customers: { [c]: { tradeUnit: tu } } } }, 'tu-ordersize-unmodeled');
  }
}
// Promotion (with auto-matched forecast AND raw)
for (const pr of ['None', 'Middle', 'Heavy']) {
  const pObj = { Super: { promotionalPressure: pr }, Convi: { promotionalPressure: pr }, SAVE: { promotionalPressure: pr } };
  const fcMatch = pr === 'Heavy' ? Object.fromEntries(SKUS.map((s) => [s, 0.05])) : Object.fromEntries(SKUS.map((s) => [s, 0]));
  run('Sales-Promo', `Promo all 3 = ${pr} (fc matched)`, { sales: { customers: pObj, forecastPct: fcMatch } }, pr === 'Heavy' ? 'promo-mid-CV-unmodeled' : '');
  if (pr === 'Heavy') {
    run('Sales-Promo', `Promo all 3 = Heavy (fc 0% unadjusted)`, { sales: { customers: pObj } }, 'forecast-bias-exploit');
  }
}
for (const c of CUSTS) {
  for (const pr of ['None', 'Middle', 'Heavy']) {
    run('Sales-Promo-1', `${c} Promo = ${pr} (fc 0%)`, { sales: { customers: { [c]: { promotionalPressure: pr } } } }, pr === 'Heavy' ? 'promo-mid-CV-unmodeled' : '');
  }
}
// Forecast (all 6)
for (const f of [-0.15, -0.10, -0.05, 0.05, 0.10]) {
  run('Sales-FC', `Forecast all 6 = ${(f * 100).toFixed(0)}%`, { sales: { forecastPct: Object.fromEntries(SKUS.map((s) => [s, f])) } }, f < 0 ? 'forecast-bias-exploit' : '');
}
// Category management: all 15 single cells (with matched forecast!) + all 6 full SKUs
for (const cell of catMgmtCells(d)) {
  const key = `${cell.customer}|${cell.sku}`;
  // Compute approx matched forecast drop
  const tmp = apply({ sales: { catMgmtOff: [key] } });
  const rTmp = simulate(tmp, d);
  const sug = rTmp.forecast.products.find((p) => p.sku === cell.sku)!.suggestPct;
  run('Sales-CatMgmt', `Drop ${key} (fc ${(sug * 100).toFixed(0)}%)`, { sales: { catMgmtOff: [key], forecastPct: { [cell.sku]: sug } } }, 'catmgmt-CI-unmeasured');
}
for (const sku of SKUS) {
  const offs = catMgmtCells(d).filter((c) => c.sku === sku).map((c) => `${c.customer}|${c.sku}`);
  run('Sales-CatMgmt', `Drop FULL SKU ${sku}`, { sales: { catMgmtOff: offs } }, 'catmgmt-CI-unmeasured');
}

// === 3. SUPPLY CHAIN: Intervals, SS TP, SS NL, Lot NL ===
run('SC-Int', 'Intervals short (4/8/5/6/8/6)', { sc: { products: { 'Orange 1L': { productionIntervalDays: 4 }, 'Mango 1L': { productionIntervalDays: 8 }, 'C-power 1L': { productionIntervalDays: 5 }, 'Orange PET': { productionIntervalDays: 6 }, 'C-power PET': { productionIntervalDays: 8 }, 'Mango PET': { productionIntervalDays: 6 } } } }, 'watch-Water');
run('SC-Int', 'Intervals medium (5/10/6/7/10/8)', { sc: { products: { 'Orange 1L': { productionIntervalDays: 5 }, 'Mango 1L': { productionIntervalDays: 10 }, 'C-power 1L': { productionIntervalDays: 6 }, 'Orange PET': { productionIntervalDays: 7 }, 'C-power PET': { productionIntervalDays: 10 }, 'Mango PET': { productionIntervalDays: 8 } } } });
for (const s of SKUS) {
  for (const p of [3, 5, 8, 10, 12, 15]) {
    if (p === BASE.sc.products[s].productionIntervalDays) continue;
    run('SC-Int-1', `${s} interval=${p}d`, { sc: { products: { [s]: { productionIntervalDays: p } } } });
  }
  for (const ss of [1.2, 1.5, 2.0, 2.5, 3.0]) {
    if (Math.abs(ss - BASE.sc.products[s].safetyStockWeeks) < 0.05) continue;
    run('SC-SSTp-1', `${s} SS TP=${ss}w`, { sc: { products: { [s]: { safetyStockWeeks: ss } } } });
  }
}
for (const c of COMPS) {
  for (const ss of [1.0, 1.5, 2.5, 3.5, 5.0]) {
    run('SC-SSNl-1', `${c} SS NL=${ss}w`, { sc: { components: { [c]: { safetyStockWeeks: ss } } } });
  }
  for (const lot of [0.3, 0.5, 1.0, 2.0, 3.5]) {
    run('SC-Lot-1', `${c} Lot NL=${lot}w`, { sc: { components: { [c]: { lotSizeWeeks: lot } } } });
  }
}

// === 4. PURCHASING: Switch suppliers (all 17 others at listing & R1-like terms), reliability, window, dual sourcing ===
for (const c of COMPS) {
  const curSup = BASE.purchasing.suppliers[c];
  const curTerm = BASE.purchasing.terms[c];
  // Reliability shifts on current supplier
  for (const dRel of [-0.03, -0.02, +0.02, +0.04]) {
    const nr = Math.round((curTerm.agreedReliability + dRel) * 100) / 100;
    if (nr >= 0.70 && nr <= 0.99) run('Pur-Rel', `${c} (${curSup}) rel=${Math.round(nr * 100)}%`, { purchasing: { terms: { [c]: { agreedReliability: nr } } } });
  }
  // Delivery windows on current supplier
  for (const w of ['4 hours', '1 day', '2 days', '1 week']) {
    if (w === curTerm.deliveryWindow) continue;
    run('Pur-Win', `${c} (${curSup}) win=${w}`, { purchasing: { terms: { [c]: { deliveryWindow: w } } } });
  }
  // Trade unit on current supplier
  const tus = c === 'Pack' ? ['Pallet', 'FTL'] : c === 'PET' ? ['Pallet layer', 'Pallet', 'FTL'] : ['Drum', 'IBC', 'Tank'];
  for (const tu of tus) {
    if (tu === curTerm.tradeUnit) continue;
    run('Pur-TU', `${c} (${curSup}) TU=${tu}`, { purchasing: { terms: { [c]: { tradeUnit: tu } } } });
  }
  // Switch to every other supplier in market (listing terms, AND keeping quality >= BASE + pay 8!)
  for (const m of d.purchasing.market.filter((x) => x.component === c && x.supplier !== curSup)) {
    const isJuice = c === 'Orange' || c === 'Mango';
    const qFlag = isJuice && m.quality !== 'High' ? 'juice-quality-drop-BAN' : '';
    run('Pur-Sup', `${c} -> ${m.supplier} (listing)`, { purchasing: { suppliers: { [c]: m.supplier } } }, qFlag);
    // Also test with same terms as current contract (quality >= BASE, pay 8, cur TU, cur win)
    run('Pur-Sup-Match', `${c} -> ${m.supplier} (pay 8, q=${curTerm.quality}, tu=${curTerm.tradeUnit})`, {
      purchasing: {
        suppliers: { [c]: m.supplier },
        terms: { [c]: { quality: curTerm.quality, paymentTermWeeks: 8, tradeUnit: curTerm.tradeUnit, deliveryWindow: curTerm.deliveryWindow, agreedReliability: curTerm.agreedReliability } },
      },
    });
  }
}
// Dual sourcing (at current SS and at low SS = 1.0w)
for (const [c, sec] of [['Orange', 'Laranja Grande'], ['Mango', 'Sabrosa Fresca'], ['Mango', 'Fruta del Sol'], ['Vitamin C', 'Caro'], ['Vitamin C', 'L\'asco'], ['Vitamin C', 'Dose']] as [ComponentKey, string][]) {
  run('Pur-Dual', `Dual ${c} + ${sec} (SS hiện tại)`, { purchasing: { secondary: { [c]: sec } } }, 'dual-cov-est');
  run('Pur-Dual', `Dual ${c} + ${sec} (SS=1.0w)`, { purchasing: { secondary: { [c]: sec } }, sc: { components: { [c]: { safetyStockWeeks: 1.0 } } } }, 'dual-cov-est');
}

// Sort by dRobust descending and print top 40 + bottom 15 + per-group best!
const sorted = [...rows].sort((a, b) => b.dRobust - a.dRobust);
console.log(`\n=== SENSITIVITY TOTAL: ${rows.length} single/group scenarios evaluated ===`);
console.log('\n--- TOP 35 SINGLE/GROUP LEVERS BY ΔROBUST ---');
for (const x of sorted.slice(0, 35)) {
  console.log(`  [${x.group.padEnd(13)}] ${x.name.padEnd(46)} | main=${x.main.toFixed(2)}% | ROBUST=${x.robust.toFixed(2)}% (${x.dRobust >= 0 ? '+' : ''}${x.dRobust.toFixed(2)}pt) | ciOk=${x.ciOk} red=${x.redWarns.length} | dWater=${x.waterAdjPt.toFixed(2)}pt | ${x.flag}`);
}

console.log('\n--- BEST CLEAN LEVER PER GROUP (ciOk=true, red=0, no BAN/exploit) ---');
const groups = [...new Set(rows.map((x) => x.group))];
for (const g of groups) {
  const best = sorted.filter((x) => x.group === g && x.ciOk && x.redWarns.length === 0 && !x.flag.includes('BAN') && !x.flag.includes('exploit'))[0];
  if (best) {
    console.log(`  ${g.padEnd(14)} | ${best.name.padEnd(46)} | main=${best.main.toFixed(2)}% | ROBUST=${best.robust.toFixed(2)}% (${best.dRobust >= 0 ? '+' : ''}${best.dRobust.toFixed(2)}pt) | ${best.flag}`);
  } else {
    const anyBest = sorted.filter((x) => x.group === g)[0];
    console.log(`  ${g.padEnd(14)} | (no clean) best=${anyBest.name.padEnd(36)} | ROBUST=${anyBest.robust.toFixed(2)}% (${anyBest.dRobust >= 0 ? '+' : ''}${anyBest.dRobust.toFixed(2)}pt) red=${anyBest.redWarns.join(',')} ciOk=${anyBest.ciOk} ${anyBest.flag}`);
  }
}

console.log('\n--- ALL CAT.MGMT RESULTS (top 8 by ROBUST) ---');
for (const x of sorted.filter((r) => r.group === 'Sales-CatMgmt').slice(0, 8)) {
  console.log(`  ${x.name.padEnd(44)} | main=${x.main.toFixed(2)}% | ROBUST=${x.robust.toFixed(2)}% (${x.dRobust.toFixed(2)}pt) | red=${x.redWarns.join(',')}`);
}

console.log('\n--- ALL DUAL SOURCING RESULTS ---');
for (const x of sorted.filter((r) => r.group === 'Pur-Dual')) {
  console.log(`  ${x.name.padEnd(44)} | main=${x.main.toFixed(2)}% | ROBUST=${x.robust.toFixed(2)}% (${x.dRobust.toFixed(2)}pt) | red=${x.redWarns.join(',')}`);
}

fs.writeFileSync('review/antigravity/r2_data/opt_stage1_sensitivity.json', JSON.stringify({ baseRobust: baseRobust * 100, count: rows.length, rows: sorted }, null, 2));
console.log('\nSaved full sensitivity table to review/antigravity/r2_data/opt_stage1_sensitivity.json');
