import fs from 'fs';
import off from '../../../src/data/official/round0.json';
import r2j from '../../../src/data/official/round2.json';
import r1j from '../../../src/data/official/round1_results.json';
import { simulate } from '../../../src/model/simulate';
import { baselineInputs } from '../../../src/model/baseline';
import { officialR2StartInputs } from '../../../src/model/officialR2';
import { validateDept } from '../../../src/sync/limits';
import { merge } from '../../../src/sync/sanitize';
import { diffDept } from '../../../src/sync/diff';
import { changedPaths, describePath } from '../../../src/ui/trace';
import { catMgmtCells } from '../../../src/model/sales';
import type { ComponentKey, Round0Data, SkuKey } from '../../../src/data/types';
import type { Inputs, PM } from '../../../src/model/types';

const data = off as unknown as Round0Data;
const SKUS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const COMPONENTS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];
const DUAL_COMPS: ComponentKey[] = ['Orange', 'Mango', 'Vitamin C'];

// ==================== 1. BASELINE & R2 START & NO-OP INVARIANCE ====================
console.log('=== 1. BASELINE R0 & R2 START & NO-OP INVARIANCE ===');
const base0 = baselineInputs(data);
const res0 = simulate(base0, data);
const t0 = data.finance.totals;
console.log('Official R0 baseline vs sheet:');
console.log(`  ROI:  model=${(res0.finance.roi * 100).toFixed(4)}% vs sheet=${(t0.roi * 100).toFixed(4)}% (diff=${((res0.finance.roi - t0.roi) * 100).toFixed(6)} pt)`);
console.log(`  Rev:  model=${res0.finance.realizedRevenue.toFixed(2)} vs sheet=${t0.realizedRevenue.toFixed(2)}`);
console.log(`  COGS: model=${res0.finance.cogs.toFixed(2)} vs sheet=${t0.cogs.toFixed(2)}`);
console.log(`  GM:   model=${res0.finance.grossMargin.toFixed(2)} vs sheet=${t0.grossMargin.toFixed(2)}`);
console.log(`  Ind:  model=${res0.finance.indirectCost.toFixed(2)} vs sheet=${t0.indirectCost.toFixed(2)}`);
console.log(`  OP:   model=${res0.finance.operatingProfit.toFixed(2)} vs sheet=${t0.operatingProfit.toFixed(2)}`);
console.log(`  Inv:  model=${res0.finance.investment.toFixed(2)} vs sheet=${t0.investment.toFixed(2)}`);

const startR2 = officialR2StartInputs(data, r2j as any, r1j as any);
const resR2 = simulate(startR2, data);
console.log(`R2 start: ROI=${(resR2.finance.roi * 100).toFixed(4)}% (expected ≈22.39%) | OP=${Math.round(resR2.finance.operatingProfit)} | Inv=${Math.round(resR2.finance.investment)}`);

// No-op new fields invariance
const checkIdentical = (label: string, a: Inputs, b: Inputs) => {
  const ra = JSON.stringify(simulate(a, data));
  const rb = JSON.stringify(simulate(b, data));
  console.log(`  No-op invariance [${label}]: identical=${ra === rb}`);
};
const baseNoOp = structuredClone(base0);
baseNoOp.ops.extraLines = [];
baseNoOp.ops.extraMixers = [];
baseNoOp.ops.skuLine = {};
baseNoOp.ops.skuMixer = {};
baseNoOp.sales.catMgmtOff = [];
baseNoOp.purchasing.secondary = {};
checkIdentical('R0 baseline + empty R2 fields', base0, baseNoOp);

const baseStripped = structuredClone(base0) as any;
delete baseStripped.ops.extraLines;
delete baseStripped.ops.extraMixers;
delete baseStripped.ops.skuLine;
delete baseStripped.ops.skuMixer;
delete baseStripped.sales.catMgmtOff;
delete baseStripped.sales.forecastPct;
delete baseStripped.purchasing.secondary;
checkIdentical('R0 baseline stripped (old doc) vs baseline', base0, merge(base0, baseStripped));
console.log('  Old doc validateDept:', {
  ops: validateDept('ops', baseStripped.ops),
  sc: validateDept('sc', baseStripped.sc),
  purchasing: validateDept('purchasing', baseStripped.purchasing),
  sales: validateDept('sales', baseStripped.sales),
});

// ==================== 2. SYNC / LIMITS / SANITIZE / DIFF / TRACE CHECKS ====================
console.log('\n=== 2. SYNC / LIMITS / SANITIZE / TRACE AUDIT ===');
// Test limits.ts:146-157 bug!
console.log('  [BUG TEST limits.ts:146-157]:');
const badSalesA: any = { ...startR2.sales, catMgmtOff: ['BAD_NO_PIPE', 12345, ...Array(25).fill('x|y')] };
delete badSalesA.forecastPct;
console.log('    Case A (invalid catMgmtOff, forecastPct undefined): errors =', validateDept('sales', badSalesA));

const badSalesB: any = { ...startR2.sales, forecastPct: null, catMgmtOff: [] };
try {
  const eB = validateDept('sales', badSalesB);
  console.log('    Case B (forecastPct: null, catMgmtOff: []): errors =', eB);
} catch (err: any) {
  console.log('    Case B (forecastPct: null, catMgmtOff: []): THREW CRASH =', err.name + ': ' + err.message);
}

const badSalesC: any = { ...startR2.sales, forecastPct: { 'Orange 1L': 999 }, catMgmtOff: 'not_an_array' };
console.log('    Case C (invalid forecastPct=999 AND invalid catMgmtOff="str"): errors =', validateDept('sales', badSalesC));

// Test merge() round-trip with ALL new fields populated
const rich = structuredClone(startR2);
rich.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 2, smed: true, increaseSpeed: false }];
rich.ops.extraMixers = ['FMM 4000'];
rich.ops.skuLine = { 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' };
rich.ops.skuMixer = { 'Mango 1L': 'FMM 4000' };
rich.sales.forecastPct = { 'Orange 1L': -0.2, 'C-power 1L': 0.05, 'Mango 1L': 0, 'Orange PET': 0.1, 'C-power PET': 0, 'Mango PET': -0.05 };
rich.sales.catMgmtOff = ['Super|Orange 1L', 'Convi|Mango PET'];
rich.purchasing.secondary = { 'Vitamin C': 'Caro', Mango: 'Sabrosa Fresca' };

const roundTripped = merge(base0, JSON.parse(JSON.stringify(rich)));
console.log('  merge() JSON round-trip preserves all new fields:', {
  extraLines: JSON.stringify(roundTripped.ops.extraLines) === JSON.stringify(rich.ops.extraLines),
  extraMixers: JSON.stringify(roundTripped.ops.extraMixers) === JSON.stringify(rich.ops.extraMixers),
  skuLine: JSON.stringify(roundTripped.ops.skuLine) === JSON.stringify(rich.ops.skuLine),
  skuMixer: JSON.stringify(roundTripped.ops.skuMixer) === JSON.stringify(rich.ops.skuMixer),
  forecastPct: JSON.stringify(roundTripped.sales.forecastPct) === JSON.stringify(rich.sales.forecastPct),
  catMgmtOff: JSON.stringify(roundTripped.sales.catMgmtOff) === JSON.stringify(rich.sales.catMgmtOff),
  secondary: JSON.stringify(roundTripped.purchasing.secondary) === JSON.stringify(rich.purchasing.secondary),
});

// Test trace.ts describePath & changedPaths & diffDept!
const pathsForward = changedPaths(startR2, rich);
const pathsBackward = changedPaths(rich, startR2); // reverting rich -> startR2 (keys deleted!)
console.log('  changedPaths(start -> rich) count =', pathsForward.length);
for (const p of pathsForward) {
  console.log(`    ${p.padEnd(36)} -> ${JSON.stringify(describePath(p))}`);
}
console.log('  changedPaths(rich -> start) [REVERT TEST — keys removed from skuLine/skuMixer/secondary]: count =', pathsBackward.length);
const missingRevert = pathsForward.filter((p) => !pathsBackward.includes(p));
console.log('    Paths MISSED on revert (changedPaths bug!):', missingRevert);
const diffRevertOps = diffDept('ops', rich.ops, startR2.ops);
const diffRevertPur = diffDept('purchasing', rich.purchasing, startR2.purchasing);
console.log('    diffDept revert ops:', diffRevertOps.map((d) => d.path));
console.log('    diffDept revert pur:', diffRevertPur.map((d) => d.path));

// Also check promoUplift table for Section 3f verification
console.log('\n  R0 customerProduct promoUplift:', data.sales.customerProduct.map((r) => `${r.customer}|${r.sku}=${(r.promoUplift * 100).toFixed(2)}%`).join(', '));

// ==================== 3. FUZZ 500 VALID RANDOM SCENARIOS ====================
console.log('\n=== 3. FUZZ 500 VALID RANDOM SCENARIOS (within limits.ts) ===');
// Deterministic Mulberry32 PRNG
let seed = 20261212;
const rand = () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = <T>(arr: readonly T[]): T => arr[Math.floor(rand() * arr.length)];
const randInt = (min: number, max: number) => min + Math.floor(rand() * (max - min + 1));
const randFloat = (min: number, max: number, dec = 1) => Number((min + rand() * (max - min)).toFixed(dec));

const lineNames = data.ops.lines.map((l) => l.name);
const mixerNamesList = data.ops.mixers.map((m) => m.name);
const pms: PM[] = ['None', 'Minimal', 'Extensive'];
const openCatCells = catMgmtCells(data).map((c) => `${c.customer}|${c.sku}`);
const promoChoices = data.sales.options.find((o) => o.key === 'promotionalPressure')?.choices ?? ['None', 'Light', 'Middle', 'Heavy'];
const tuChoices = data.sales.options.find((o) => o.key === 'tradeUnit')?.choices ?? ['Box (outer box)', 'Pallet layer', 'Pallet'];
const dlChoices = data.sales.options.find((o) => o.key === 'orderDeadline')?.choices ?? ['12.00', '14.00', '17.00', '20.00'];
const srChoices = data.sales.options.find((o) => o.key === 'shortageRule')?.choices ?? ['Proportional', 'First come, first served', 'Customer priority'];
const qualities = ['High', 'Middle', 'Poor'];
const windows = ['4 hours', '1 day', '2 days', '1 week'];

const N = 500;
const failures: any[] = [];
const counts = {
  total: 0,
  threw: 0,
  nanOrInf: 0,
  roiOutOfRange: 0,
  pnlErr: 0,
  validateErr: 0,
  consAboveMain: 0,
};
const nanPaths = new Map<string, number>();

const tStart = Date.now();
for (let k = 0; k < N; k++) {
  const inp = structuredClone(startR2);

  // Ops: realistic-to-extreme valid ranges within limits.ts (including 1–3 lines, 1–3 mixers, SKU allocations)
  const nLines = pick([1, 1, 2, 2, 3]);
  const shuffledLines = [...lineNames].sort(() => rand() - 0.5).slice(0, nLines);
  inp.ops.bottlingLine = shuffledLines[0];
  inp.ops.shifts = randInt(1, 5);
  inp.ops.smed = rand() < 0.5;
  inp.ops.increaseSpeed = rand() < 0.5;
  inp.ops.extraLines = shuffledLines.slice(1).map((name) => ({
    name,
    shifts: randInt(1, 5),
    smed: rand() < 0.5,
    increaseSpeed: rand() < 0.5,
  }));

  const nMixers = pick([1, 1, 2, 3]);
  const shuffledMixers = [...mixerNamesList].sort(() => rand() - 0.5).slice(0, nMixers);
  inp.ops.mixer = shuffledMixers[0];
  inp.ops.extraMixers = shuffledMixers.slice(1);

  inp.ops.skuLine = {};
  inp.ops.skuMixer = {};
  for (const sku of SKUS) {
    if (nLines > 1 && rand() < 0.85) inp.ops.skuLine[sku] = pick(shuffledLines);
    if (nMixers > 1 && rand() < 0.85) inp.ops.skuMixer[sku] = pick(shuffledMixers);
  }
  inp.ops.preventiveMaintenance = pick(pms);
  inp.ops.breakdownTraining = rand() < 0.5;
  inp.ops.rmPalletLocations = rand() < 0.1 ? 0 : randInt(100, 3000);
  inp.ops.fgPalletLocations = rand() < 0.1 ? 0 : randInt(200, 4000);
  inp.ops.rmFte = randInt(0, 15);
  inp.ops.fgFte = randInt(0, 15);
  inp.ops.intakeDays = randInt(1, 15);
  for (const c of COMPONENTS) inp.ops.rmInspection[c] = rand() < 0.5;

  // SC: within exact game/limits.ts ranges
  inp.sc.frozenPeriodWeeks = randInt(1, 6);
  for (const c of COMPONENTS) {
    inp.sc.components[c] = {
      safetyStockWeeks: randFloat(0, 8, 1),
      lotSizeWeeks: rand() < 0.05 ? 0 : randFloat(0.2, 12, 1),
    };
  }
  for (const s of SKUS) {
    inp.sc.products[s] = {
      productionIntervalDays: randInt(1, 25),
      safetyStockWeeks: randFloat(0, 8, 1),
    };
  }

  // Purchasing: valid suppliers, valid terms, dual sourcing on pulp only
  inp.purchasing.secondary = {};
  for (const c of COMPONENTS) {
    const sups = data.purchasing.market.filter((m) => m.component === c);
    const chosen = pick(sups);
    inp.purchasing.suppliers[c] = chosen.supplier;
    const spec = data.purchasing.specs.find((x) => x.component === c && x.supplier === chosen.supplier);
    const validTus = c === 'Pack' ? ['Pallet', 'FTL'] : c === 'PET' ? ['Pallet layer', 'Pallet', 'FTL'] : ['Drum', 'IBC', 'Tank'];
    inp.purchasing.terms[c] = {
      transport: pick(spec?.transportModes ?? [chosen.transport]),
      tradeUnit: pick(validTus),
      quality: pick(qualities),
      deliveryWindow: pick(windows),
      paymentTermWeeks: randInt(1, 8),
      agreedReliability: randFloat(0.70, 0.99, 2),
      ciGame: null,
      reliabilityActual: null,
      rejectionActual: null,
    };
    if (DUAL_COMPS.includes(c) && rand() < 0.4) {
      const others = sups.map((x) => x.supplier).filter((n) => n !== chosen.supplier);
      if (others.length) inp.purchasing.secondary[c] = pick(others);
    }
  }

  // Sales: valid terms, forecast (-100%..+305% step 5%, biased toward realistic -50%..+100% plus extreme tail), catMgmtOff (0..15 cells)
  inp.sales.shortageRule = pick(srChoices);
  for (const cust of ['Super', 'Convi', 'SAVE']) {
    inp.sales.customers[cust] = {
      ...inp.sales.customers[cust],
      serviceLevel: randInt(75, 100) / 100,
      shelfLife: randInt(40, 85) / 100,
      paymentTermWeeks: randInt(1, 8),
      promotionalPressure: pick(promoChoices),
      tradeUnit: pick(tuChoices),
      orderDeadline: pick(dlChoices),
      ciGame: null,
    };
  }
  for (const s of SKUS) {
    // Include full game range -100% .. +305% step 5%
    const stepIdx = rand() < 0.15 ? randInt(-20, 61) : randInt(-8, 12);
    inp.sales.forecastPct[s] = Number((stepIdx * 0.05).toFixed(2));
  }
  if (rand() < 0.5) {
    const nOff = rand() < 0.1 ? randInt(8, 15) : randInt(1, 5);
    inp.sales.catMgmtOff = [...openCatCells].sort(() => rand() - 0.5).slice(0, nOff);
  } else {
    inp.sales.catMgmtOff = [];
  }

  counts.total++;
  const reasons: string[] = [];

  // Validate against limits.ts
  for (const dept of ['ops', 'sc', 'purchasing', 'sales'] as const) {
    const errs = validateDept(dept, inp[dept]);
    if (errs.length) {
      reasons.push(`validateDept(${dept}): ${errs.join('; ')}`);
    }
  }
  if (reasons.length) counts.validateErr++;

  try {
    const res = simulate(inp, data);
    const bad: string[] = [];
    const walk = (o: any, p: string) => {
      if (typeof o === 'number') {
        if (!Number.isFinite(o)) {
          bad.push(`${p}=${o}`);
          const norm = p.replace(/\[\d+\]/g, '[*]');
          nanPaths.set(norm, (nanPaths.get(norm) ?? 0) + 1);
        }
      } else if (Array.isArray(o)) o.forEach((v, i) => walk(v, `${p}[${i}]`));
      else if (o && typeof o === 'object') Object.entries(o).forEach(([kk, v]) => walk(v, `${p}.${kk}`));
    };
    walk(res, 'res');
    if (bad.length) {
      counts.nanOrInf++;
      reasons.push(`NaN/Inf(${bad.length}): ${bad.slice(0, 6).join(', ')}`);
    }
    const f = res.finance;
    const gmErr = Math.abs(f.grossMargin - (f.realizedRevenue - f.cogs));
    const opErr = Math.abs(f.operatingProfit - (f.grossMargin - f.indirectCost));
    const roiErr = Math.abs(f.roi - (f.operatingProfit / f.investment));
    if (gmErr > 1e-3 || opErr > 1e-3 || roiErr > 1e-7 || isNaN(gmErr) || isNaN(opErr) || isNaN(roiErr)) {
      counts.pnlErr++;
      reasons.push(`P&L err: gm=${gmErr}, op=${opErr}, roi=${roiErr}`);
    }
    if (f.roi < -2 || f.roi > 2) {
      counts.roiOutOfRange++;
      reasons.push(`ROI out of [-200%, 200%]: ${(f.roi * 100).toFixed(2)}% (OP=${Math.round(f.operatingProfit)}, Inv=${Math.round(f.investment)})`);
    }
    if (res.conservative.roi > f.roi + 1e-7) {
      counts.consAboveMain++;
      reasons.push(`conservative ROI ${(res.conservative.roi * 100).toFixed(2)}% > main ${(f.roi * 100).toFixed(2)}%`);
    }
    if (reasons.length) {
      failures.push({ index: k, roi: Number((f.roi * 100).toFixed(2)), op: Math.round(f.operatingProfit), inv: Math.round(f.investment), reasons, inputs: inp });
    }
  } catch (err: any) {
    counts.threw++;
    reasons.push(`THREW: ${err.name}: ${err.message}`);
    failures.push({ index: k, reasons, inputs: inp });
  }

  if ((k + 1) % 100 === 0) {
    console.log(`  Progress: ${k + 1}/${N} (${((Date.now() - tStart) / 1000).toFixed(1)}s) | failures so far=${failures.length}`);
  }
}

console.log('\n=== FUZZ SUMMARY (500 valid random scenarios) ===');
console.log('Counts:', counts);
console.log('Non-finite field paths distribution:', Object.fromEntries([...nanPaths.entries()].sort((a, b) => b[1] - a[1])));
fs.writeFileSync('review/antigravity/fuzz_loi.json', JSON.stringify({ seed: 20261212, total: N, counts, nanPaths: Object.fromEntries(nanPaths), sampleCount: failures.length, failures }, null, 2));
console.log(`Saved ${failures.length} failing cases to review/antigravity/fuzz_loi.json`);
