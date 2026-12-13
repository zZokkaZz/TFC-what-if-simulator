import fs from 'node:fs';
import off from '../../../src/data/official/round0.json';
import { apply, BASE, OFFICIAL_R2, slipRoi } from '../../../scripts/eval';
import { simulate } from '../../../src/model/simulate';
import { simulateSales } from '../../../src/model/sales';
import { crossWarnings } from '../../../src/model/warnings';

if (!OFFICIAL_R2) throw new Error('Run with OFFICIAL_R2=1');
const d = off as any;
const baseRes = simulate(BASE, d);
const s4 = JSON.parse(fs.readFileSync('review/antigravity/r2_data/opt_stage4_final_cands.json', 'utf8')).out;

function saveSlipRoi(i: any, r: any, slip = 0.017) {
  const clip = (x: number) => Math.max(0, Math.min(1, x));
  const sc = { ...r.sc, products: r.sc.products.map((p: any) => ({ ...p, slPiecesEst: clip(p.slPiecesEst - slip), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip((p.sheet.slOrderLines.value ?? p.slPiecesEst) - slip) } } })) };
  const s2 = simulateSales(d, sc, i);
  const n = r.sales.customers.find((c: any) => c.customer === 'SAVE')!;
  const b = s2.customers.find((c: any) => c.customer === 'SAVE')!;
  return (r.finance.operatingProfit - (n.revenue - b.revenue)) / r.finance.investment;
}

function show(label: string, patch: any) {
  const i = apply(patch);
  const r = simulate(i, d);
  const s1 = slipRoi(i, r, 0.01), s2 = slipRoi(i, r, 0.02);
  const rob = (r.conservative.roi + s1 + s2) / 3;
  const sv17 = saveSlipRoi(i, r, 0.017);
  const sv25 = saveSlipRoi(i, r, 0.025);
  const wAdj = (r.finance.operatingProfit - 33689 * (r.ops.mixer.cleanHours / baseRes.ops.mixer.cleanHours - 1)) / r.finance.investment;
  const reds = crossWarnings(d, BASE, i, r, baseRes).filter((w) => w.severity === 'critical').map((w) => w.id);
  const sls = r.sales.customers.map((c: any) => `${c.customer}:${(c.slOrderLines * 100).toFixed(2)}/${Math.round(c.promised * 100)}`).join(' ');
  const obs = r.sc.products.reduce((s: number, p: any) => s + p.obsoleteEst, 0) / 6;
  console.log(`${label.padEnd(36)} | main=${(r.finance.roi * 100).toFixed(2)}% ROB=${(rob * 100).toFixed(2)}% (c=${(r.conservative.roi * 100).toFixed(2)} s1=${(s1 * 100).toFixed(2)} s2=${(s2 * 100).toFixed(2)}) | SV1.7=${(sv17 * 100).toFixed(2)}% SV2.5=${(sv25 * 100).toFixed(2)}% | wAdj=${(wAdj * 100).toFixed(2)}% cl=${r.ops.mixer.cleanHours.toFixed(1)}h | obs=${(obs * 100).toFixed(2)}% | ${sls} | red=[${reds.join(',')}]`);
}

console.log('=== AN TOAN variants ===');
const at = s4.AN_TOAN_ZERO_RED.patch;
show('AT base (72%, SAVE 96%)', at);
const at70 = structuredClone(at);
for (const c of ['Super', 'Convi', 'SAVE']) at70.sales.customers[c].shelfLife = 0.70;
show('AT shelf 70%, SAVE 96%', at70);
const at95 = structuredClone(at); at95.sales.customers.SAVE.serviceLevel = 0.95;
show('AT shelf 72%, SAVE 95%', at95);
const at70_95 = structuredClone(at70); at70_95.sales.customers.SAVE.serviceLevel = 0.95;
show('AT shelf 70%, SAVE 95%', at70_95);
const atNoTu = structuredClone(at); delete atNoTu.sales.customers.Super.tradeUnit; delete atNoTu.sales.customers.Convi.tradeUnit;
show('AT no tradeUnit change', atNoTu);

console.log('\n=== CAN BANG variants ===');
const cb = s4.CAN_BANG_ZERO_RED.patch;
show('CB base (H/H/H, 72%, cl=9.2h)', cb);
const cbN = structuredClone(cb); cbN.sales.customers.Super.promotionalPressure = 'None';
show('CB Super=None (N/H/H, 72%)', cbN);
const cb70 = structuredClone(cb);
for (const c of ['Super', 'Convi', 'SAVE']) cb70.sales.customers[c].shelfLife = 0.70;
cb70.sc.products['Orange 1L'].productionIntervalDays = 4;
cb70.sc.products['C-power 1L'].productionIntervalDays = 6;
cb70.sc.products['Mango 1L'].productionIntervalDays = 14;
cb70.sc.products['Orange PET'].productionIntervalDays = 7;
show('CB H/H/H, 70%, cl~7.9h', cb70);
const cbN70 = structuredClone(cb70); cbN70.sales.customers.Super.promotionalPressure = 'None';
show('CB N/H/H, 70%, cl~7.9h', cbN70);
const cbN72clean = structuredClone(cbN);
cbN72clean.sc.products['Orange 1L'].productionIntervalDays = 4;
cbN72clean.sc.products['C-power 1L'].productionIntervalDays = 6;
cbN72clean.sc.products['Mango 1L'].productionIntervalDays = 14;
cbN72clean.sc.products['Orange PET'].productionIntervalDays = 8;
show('CB N/H/H, 72%, cl=7.8h', cbN72clean);
const cbH72clean = structuredClone(cbN72clean); cbH72clean.sales.customers.Super.promotionalPressure = 'Heavy';
show('CB H/H/H, 72%, cl=7.8h', cbH72clean);
const cb95 = structuredClone(cbN72clean); cb95.sales.customers.SAVE.serviceLevel = 0.95;
show('CB N/H/H, 72%, cl=7.8h, SAVE 95%', cb95);

console.log('\n=== TAN CONG variants ===');
const tc = s4.TAN_CONG_ZERO_RED_BASE5.patch;
show('TC base (TS1 4ca, 68%, N/H/H)', tc);
for (const sh of [0.70, 0.72]) {
  for (const sp of ['None', 'Heavy']) {
    for (const sDl of ['17.00', '20.00']) {
      for (const cDl of ['12.00', '14.00']) {
        const p = structuredClone(tc);
        for (const c of ['Super', 'Convi', 'SAVE']) p.sales.customers[c].shelfLife = sh;
        p.sales.customers.Super.promotionalPressure = sp;
        p.sales.customers.Super.orderDeadline = sDl;
        p.sales.customers.Convi.orderDeadline = cDl;
        if (sh === 0.72) {
          p.sc.products['Orange 1L'] = { productionIntervalDays: 3, safetyStockWeeks: 2.9 };
          p.sc.products['C-power 1L'] = { productionIntervalDays: 5, safetyStockWeeks: 2.3 };
          p.sc.products['Mango 1L'] = { productionIntervalDays: 13, safetyStockWeeks: 2.0 };
          p.sc.products['Orange PET'] = { productionIntervalDays: 7, safetyStockWeeks: 1.9 };
          p.sc.products['C-power PET'] = { safetyStockWeeks: 2.2 };
          p.sc.products['Mango PET'] = { safetyStockWeeks: 2.0 };
        }
        const i = apply(p);
        const r = simulate(i, d);
        const reds = crossWarnings(d, BASE, i, r, baseRes).filter((w) => w.severity === 'critical').map((w) => w.id);
        if (reds.length === 0) {
          // Optimize Convi SL to 97 if allowed
          const cc = r.sales.customers.find((x: any) => x.customer === 'Convi')!;
          if (cc.slOrderLines >= 0.974) p.sales.customers.Convi.serviceLevel = 0.97;
          show(`TC sh=${Math.round(sh * 100)} ${sp[0]}/H/H sDL=${sDl} cDL=${cDl}`, p);
        }
      }
    }
  }
}
