import off from '../../../src/data/official/round0.json';
import { BASE, apply, OFFICIAL_R2, slipRoi } from '../../../scripts/eval';
import { simulate } from '../../../src/model/simulate';
import { crossWarnings } from '../../../src/model/warnings';
import { listingTerms } from '../../../src/model/purchasing';

if (!OFFICIAL_R2) throw new Error('Run with OFFICIAL_R2=1');
const d = off as any;
const bR = simulate(BASE, d);
const rob = (i: any, r: any) => (r.conservative.roi + slipRoi(i, r, 0.01) + slipRoi(i, r, 0.02)) / 3;
const bRob = rob(BASE, bR);

console.log('=== BASE OPS ===');
console.log({
  line: BASE.ops.bottlingLine, shifts: BASE.ops.shifts, pm: BASE.ops.preventiveMaintenance,
  smed: BASE.ops.smed, spd: BASE.ops.increaseSpeed, tr: BASE.ops.breakdownTraining,
  insp: BASE.ops.rmInspection, intake: BASE.ops.intakeDays, rmFte: BASE.ops.rmFte, fgFte: BASE.ops.fgFte,
});

console.log('\n=== 1. SALES PROMO per customer (with suggestPct forecast) ===');
for (const cu of ['Super', 'Convi', 'SAVE'] as const) {
  for (const pr of ['None', 'Light', 'Middle', 'Heavy']) {
    const i = apply({ sales: { customers: { [cu]: { promotionalPressure: pr } } } });
    const rt = simulate(i, d);
    for (const f of rt.forecast.products) i.sales.forecastPct[f.sku] = f.suggestPct;
    const r = simulate(i, d);
    const c = r.sales.customers.find((x: any) => x.customer === cu)!;
    console.log(`  ${cu.padEnd(6)} ${pr.padEnd(7)} | CI=${c.contractIndex.toFixed(4)} (${c.ciBasis}) | rev=${Math.round(c.revenue)} | dMain=${((r.finance.roi - bR.finance.roi) * 100).toFixed(2)}pt | dRob=${((rob(i, r) - bRob) * 100).toFixed(2)}pt | fc=${JSON.stringify(i.sales.forecastPct)}`);
  }
}

console.log('\n=== 2. ALL 64 PROMO COMBOS (on SF2 4ca, SL 96/97/96, matched forecast) ===');
const promoRows: any[] = [];
for (const pS of ['None', 'Light', 'Middle', 'Heavy']) {
  for (const pC of ['None', 'Light', 'Middle', 'Heavy']) {
    for (const pV of ['None', 'Light', 'Middle', 'Heavy']) {
      const i = apply({
        ops: { bottlingLine: 'Swiss Fill 2', shifts: 4 },
        sales: {
          customers: {
            Super: { serviceLevel: 0.96, promotionalPressure: pS },
            Convi: { serviceLevel: 0.97, promotionalPressure: pC },
            SAVE: { serviceLevel: 0.95, promotionalPressure: pV },
          },
        },
      });
      const rt = simulate(i, d);
      for (const f of rt.forecast.products) i.sales.forecastPct[f.sku] = f.suggestPct;
      const r = simulate(i, d);
      const reds = crossWarnings(d, BASE, i, r, bR).filter((w) => w.severity === 'critical').map((w) => w.id);
      promoRows.push({
        combo: `${pS}/${pC}/${pV}`,
        main: +(r.finance.roi * 100).toFixed(2),
        rob: +(rob(i, r) * 100).toFixed(2),
        rev: Math.round(r.finance.realizedRevenue),
        ot: +r.ops.line.overtime.toFixed(1),
        reds,
        fc: Object.values(i.sales.forecastPct).map((v) => Math.round(v * 100)).join(','),
      });
    }
  }
}
promoRows.sort((a, b) => b.rob - a.rob);
for (const row of promoRows.slice(0, 12)) {
  console.log(`  ${row.combo.padEnd(22)} | main=${row.main}% | ROB=${row.rob}% | rev=${row.rev} | OT=${row.ot}h | fc=[${row.fc}] | red=[${row.reds.join(',')}]`);
}
console.log('  --- Top 6 WITHOUT Heavy ---');
for (const row of promoRows.filter((x) => !x.combo.includes('Heavy')).slice(0, 6)) {
  console.log(`  ${row.combo.padEnd(22)} | main=${row.main}% | ROB=${row.rob}% | rev=${row.rev} | OT=${row.ot}h | fc=[${row.fc}] | red=[${row.reds.join(',')}]`);
}

console.log('\n=== 3. SALES PAYMENT TERM (per customer 1..8w) ===');
for (const cu of ['Super', 'Convi', 'SAVE'] as const) {
  const parts: string[] = [];
  for (const pt of [1, 2, 3, 4, 5, 6, 8]) {
    const i = apply({ sales: { customers: { [cu]: { paymentTermWeeks: pt } } } });
    const r = simulate(i, d);
    const c = r.sales.customers.find((x: any) => x.customer === cu)!;
    parts.push(`${pt}w:CI=${c.contractIndex.toFixed(3)}(${c.ciBasis[0]}),dR=${((rob(i, r) - bRob) * 100).toFixed(2)}`);
  }
  console.log(`  ${cu.padEnd(6)} | ${parts.join(' | ')}`);
}

console.log('\n=== 4. SALES SHELF LIFE (64..82%, with valid zero-excess intervals) ===');
for (const sh of [0.64, 0.66, 0.68, 0.70, 0.72, 0.74, 0.76, 0.78, 0.80, 0.82]) {
  const allowed = 20 * (1 - sh);
  const prods: any = {};
  const candsP: Record<string, number[]> = {
    'Orange 1L': [4, 3, 2], 'C-power 1L': [6, 5, 4, 3, 2], 'Mango 1L': [15, 10, 8, 7, 5, 4],
    'Orange PET': [8, 6, 5, 4, 3, 2], 'C-power PET': [15, 14, 10, 9, 8, 7], 'Mango PET': [10, 8, 7, 6, 5, 3],
  };
  for (const [sku, ps] of Object.entries(candsP)) {
    const P = ps.find((x) => x / 5 + 1.4 <= allowed - 0.05) ?? ps[ps.length - 1];
    const ss = Math.max(0.8, Math.min(BASE.sc.products[sku as keyof typeof BASE.sc.products].safetyStockWeeks, Math.floor((allowed - P / 5 - 0.05) * 10) / 10));
    prods[sku] = { productionIntervalDays: P, safetyStockWeeks: ss };
  }
  const i = apply({
    ops: { bottlingLine: 'Swiss Fill 2', shifts: 4 },
    sc: { products: prods },
    sales: { customers: { Super: { shelfLife: sh, serviceLevel: 0.96 }, Convi: { shelfLife: sh, serviceLevel: 0.97 }, SAVE: { shelfLife: sh, serviceLevel: 0.95 } } },
  });
  const r = simulate(i, d);
  const cis = r.sales.customers.map((x: any) => `${x.contractIndex.toFixed(3)}(${x.ciBasis[0]})`).join('/');
  const reds = crossWarnings(d, BASE, i, r, bR).filter((w) => w.severity === 'critical').map((w) => w.id);
  console.log(`  sh=${Math.round(sh * 100)}% (alw=${allowed.toFixed(1)}w) | CI=${cis} | obs=${(r.sc.obsoletePct * 100).toFixed(2)}% | cleanH=${r.ops.mixer.cleanHours.toFixed(1)}h | exc=${r.ops.mixer.excessLitersPerWeek.toFixed(0)}L | main=${(r.finance.roi * 100).toFixed(2)}% | ROB=${(rob(i, r) * 100).toFixed(2)}% | red=[${reds.join(',')}]`);
}

console.log('\n=== 5. SALES TRADE UNIT & DEADLINE (on SF2 4ca, SL 96/97/95) ===');
const baseSf2 = apply({ ops: { bottlingLine: 'Swiss Fill 2', shifts: 4 }, sales: { customers: { Super: { serviceLevel: 0.96 }, Convi: { serviceLevel: 0.97 }, SAVE: { serviceLevel: 0.95 } } } });
const rSf2 = simulate(baseSf2, d);
const robSf2 = rob(baseSf2, rSf2);
for (const cu of ['Super', 'Convi', 'SAVE'] as const) {
  for (const tu of ['Box', 'Pallet layer', 'Pallet']) {
    const i = structuredClone(baseSf2); i.sales.customers[cu].tradeUnit = tu; i.sales.customers[cu].ciGame = null;
    const r = simulate(i, d);
    const c = r.sales.customers.find((x: any) => x.customer === cu)!;
    console.log(`  ${cu.padEnd(6)} TU=${tu.padEnd(13)} | CI=${c.contractIndex.toFixed(4)}(${c.ciBasis}) | fgFlex=${Math.round(r.ops.fg.flexCost)} | dRob=${((rob(i, r) - robSf2) * 100).toFixed(2)}pt`);
  }
  for (const dl of ['12.00', '14.00', '17.00', '20.00']) {
    const i = structuredClone(baseSf2); i.sales.customers[cu].orderDeadline = dl; i.sales.customers[cu].ciGame = null;
    const r = simulate(i, d);
    const c = r.sales.customers.find((x: any) => x.customer === cu)!;
    console.log(`  ${cu.padEnd(6)} DL=${dl.padEnd(13)} | CI=${c.contractIndex.toFixed(4)}(${c.ciBasis}) | SL=${(c.slOrderLines * 100).toFixed(2)}% | dRob=${((rob(i, r) - robSf2) * 100).toFixed(2)}pt`);
  }
}

console.log('\n=== 6. CAN SF2 3ca / TS1 3ca ACHIEVE ZERO RED WARNINGS (no sc-sl)? ===');
for (const line of ['Swiss Fill 2', 'TopSpeed 1']) {
  for (const pm of ['None', 'Minimal', 'Extensive']) {
    for (const ssAdd of [0, 0.3, 0.6, 1.0, 1.5]) {
      const scP: any = {};
      for (const [k, v] of Object.entries(BASE.sc.products)) scP[k] = { safetyStockWeeks: Math.round((v.safetyStockWeeks + ssAdd) * 10) / 10 };
      const i = apply({ ops: { bottlingLine: line, shifts: 3, preventiveMaintenance: pm }, sc: { products: scP } });
      const r = simulate(i, d);
      const reds = crossWarnings(d, BASE, i, r, bR).filter((w) => w.severity === 'critical').map((w) => w.id);
      if (!reds.length) {
        console.log(`  ZERO RED! ${line} 3ca PM=${pm} ssAdd=+${ssAdd}w | adh=${(r.ops.line.planAdherence * 100).toFixed(2)}% | OT=${r.ops.line.overtime.toFixed(1)}h | main=${(r.finance.roi * 100).toFixed(2)}% | ROB=${(rob(i, r) * 100).toFixed(2)}%`);
        break;
      }
    }
  }
}

console.log('\n=== 7. PURCHASING R2 NEW LISTINGS (Laranja Grande, Dose) & MAX PAYMENT ===');
for (const [comp, sup] of [['Orange', 'Laranja Grande'], ['Orange', 'Squeeze'], ['Vitamin C', 'Dose'], ['Vitamin C', 'C Plus Plus'], ['Pack', 'AA Packs'], ['Pack', 'Tight'], ['Mango', 'Bio Mango'], ['PET', 'Transparant']] as const) {
  const lt = listingTerms(d, comp, sup);
  console.log(`  ${comp.padEnd(10)} ${sup.padEnd(16)} listing:`, lt.transport, lt.tradeUnit, lt.quality, lt.deliveryWindow, `pay=${lt.paymentTermWeeks}w`, `rel=${(lt.agreedReliability * 100).toFixed(0)}%`);
}
