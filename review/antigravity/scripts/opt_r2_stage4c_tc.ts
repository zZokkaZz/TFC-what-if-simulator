import fs from 'node:fs';
import off from '../../../src/data/official/round0.json';
import { apply, BASE, OFFICIAL_R2, report, slipRoi } from '../../../scripts/eval';
import { simulate } from '../../../src/model/simulate';
import { simulateSales } from '../../../src/model/sales';
import { crossWarnings } from '../../../src/model/warnings';

if (!OFFICIAL_R2) throw new Error('Run with OFFICIAL_R2=1');
const d = off as any;
const baseRes = simulate(BASE, d);
const s4 = JSON.parse(fs.readFileSync('review/antigravity/r2_data/opt_stage4_final_cands.json', 'utf8')).out;
const cb = s4.TAN_CONG_ZERO_RED_BASE5.patch;

function saveSlipRoi(i: any, r: any, slip = 0.017) {
  const clip = (x: number) => Math.max(0, Math.min(1, x));
  const sc = { ...r.sc, products: r.sc.products.map((p: any) => ({ ...p, slPiecesEst: clip(p.slPiecesEst - slip), sheet: { ...p.sheet, slOrderLines: { ...p.sheet.slOrderLines, value: clip((p.sheet.slOrderLines.value ?? p.slPiecesEst) - slip) } } })) };
  const s2 = simulateSales(d, sc, i);
  const n = r.sales.customers.find((c: any) => c.customer === 'SAVE')!;
  const b = s2.customers.find((c: any) => c.customer === 'SAVE')!;
  return (r.finance.operatingProfit - (n.revenue - b.revenue)) / r.finance.investment;
}

const found: any[] = [];
for (const sp of ['None', 'Heavy']) {
  for (const sh of [0.68, 0.70, 0.72]) {
    for (const sDl of ['17.00', '20.00']) {
      for (const cDl of ['12.00', '14.00']) {
        for (const vDl of ['12.00', '14.00']) {
          for (const slV of [0.96, 0.97]) {
            for (const slC of [0.96, 0.97]) {
              const p = structuredClone(cb);
              p.ops.bottlingLine = 'TopSpeed 1';
              p.sales.customers.Super.promotionalPressure = sp;
              p.sales.customers.Super.orderDeadline = sDl;
              p.sales.customers.Convi.orderDeadline = cDl;
              p.sales.customers.SAVE.orderDeadline = vDl;
              p.sales.customers.Convi.serviceLevel = slC;
              p.sales.customers.SAVE.serviceLevel = slV;
              for (const c of ['Super', 'Convi', 'SAVE']) p.sales.customers[c].shelfLife = sh;
              // Auto-repair any SKU below baseRes - 0.0049 up to allowedAge
              for (let pass = 0; pass < 3; pass++) {
                const it = apply(p); const rt = simulate(it, d);
                let bumped = false;
                for (const pr of rt.sc.products) {
                  const bp = baseRes.sc.products.find((x: any) => x.sku === pr.sku)!;
                  if (pr.slPiecesEst < bp.slPiecesEst - 0.0049) {
                    const dec = p.sc.products[pr.sku] ?? {};
                    const curP = dec.productionIntervalDays ?? BASE.sc.products[pr.sku as keyof typeof BASE.sc.products].productionIntervalDays;
                    const curSs = dec.safetyStockWeeks ?? BASE.sc.products[pr.sku as keyof typeof BASE.sc.products].safetyStockWeeks;
                    const maxSs = pr.allowedAgeWeeks !== null ? Math.floor((pr.allowedAgeWeeks - curP / 5 - 0.05) * 10) / 10 : 5.0;
                    const nxt = Math.min(maxSs, Math.round((curSs + 0.2) * 10) / 10);
                    if (nxt > curSs + 0.05) { p.sc.products[pr.sku] = { ...dec, safetyStockWeeks: nxt }; bumped = true; }
                  }
                }
                if (!bumped) break;
              }
              const i2 = apply(p); const r2 = simulate(i2, d);
              const reds = crossWarnings(d, BASE, i2, r2, baseRes).filter((w) => w.severity === 'critical').map((w) => w.id);
              if (reds.length > 0) continue;
              const sv = r2.sales.customers.find((x: any) => x.customer === 'SAVE')!;
              const cv = r2.sales.customers.find((x: any) => x.customer === 'Convi')!;
              const suv = r2.sales.customers.find((x: any) => x.customer === 'Super')!;
              if (sv.promised > sv.slOrderLines - 0.012 || cv.promised > cv.slOrderLines - 0.005 || suv.promised > suv.slOrderLines - 0.005) continue;
              // Optimize WH capacities
              for (const [k, avg] of [['rmPalletLocations', r2.ops.rm.avgPallets], ['fgPalletLocations', r2.ops.fg.avgPallets]] as const) {
                const fl = Math.ceil((1.12 * avg) / 10) * 10;
                p.ops[k] = fl;
              }
              const i3 = apply(p); const r3 = simulate(i3, d);
              const rob = (r3.conservative.roi + slipRoi(i3, r3, 0.01) + slipRoi(i3, r3, 0.02)) / 3;
              const wAdj = (r3.finance.operatingProfit - 33689 * (r3.ops.mixer.cleanHours / baseRes.ops.mixer.cleanHours - 1)) / r3.finance.investment;
              found.push({
                label: `${sp[0]}/H/H sh=${Math.round(sh * 100)} sDL=${sDl} cDL=${cDl} vDL=${vDl} SL=96/${Math.round(slC * 100)}/${Math.round(slV * 100)}`,
                main: +(r3.finance.roi * 100).toFixed(2),
                rob: +(rob * 100).toFixed(2),
                sv17: +(saveSlipRoi(i3, r3, 0.017) * 100).toFixed(2),
                wAdj: +(wAdj * 100).toFixed(2),
                cl: +r3.ops.mixer.cleanHours.toFixed(1),
                patch: p,
              });
            }
          }
        }
      }
    }
  }
}
found.sort((a, b) => b.rob - a.rob);
console.log(`Found ${found.length} zero-red TopSpeed 1 candidates. Top 10:`);
for (const x of found.slice(0, 10)) {
  console.log(`  ${x.label.padEnd(50)} | main=${x.main}% ROB=${x.rob}% SV1.7=${x.sv17}% wAdj=${x.wAdj}% cl=${x.cl}h`);
}
if (found[0]) {
  const bestI = apply(found[0].patch);
  console.log('\n--- TOP TAN_CONG REPORT ---');
  console.log(report('TOP_TAN_CONG', bestI, simulate(bestI, d)));
  fs.writeFileSync('review/antigravity/r2_data/opt_stage4c_top_tc.json', JSON.stringify(found[0], null, 2));
}
