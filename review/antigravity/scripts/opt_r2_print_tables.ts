import fs from 'node:fs';
import off from '../../../src/data/official/round0.json';
import { apply, BASE, OFFICIAL_R2 } from '../../../scripts/eval';
import { simulate } from '../../../src/model/simulate';
import { crossWarnings } from '../../../src/model/warnings';
import { baselineInputs } from '../../../src/model/baseline';

if (!OFFICIAL_R2) throw new Error('Run with OFFICIAL_R2=1');
const d = off as any;
const r0Res = simulate(baselineInputs(d), d);
const s1 = JSON.parse(fs.readFileSync('review/antigravity/r2_data/opt_stage1_sensitivity.json', 'utf8'));
const s2 = JSON.parse(fs.readFileSync('review/antigravity/r2_data/opt_stage2_results.json', 'utf8'));
const s3 = JSON.parse(fs.readFileSync('review/antigravity/r2_data/opt_stage3_polished.json', 'utf8'));
const s4 = JSON.parse(fs.readFileSync('review/antigravity/r2_data/opt_stage4_final_cands.json', 'utf8'));
const s5 = JSON.parse(fs.readFileSync('review/antigravity/r2_data/opt_stage5_full_audit.json', 'utf8'));
const plans = JSON.parse(fs.readFileSync('review/antigravity/r2_phuong_an.json', 'utf8'));

console.log('=== META SKU NAMES ===');
console.log(d.meta?.skuNames);

console.log('\n=== TOTAL SCENARIOS COUNT ===');
const s1n = Array.isArray(s1) ? s1.length : (s1.rows?.length ?? s1.total ?? 0);
const s2n = s2.stats.evaluated;
const s2v = s2.stats.valid;
const s3n = s3.evalCount;
const s3v = s3.validCount;
const s4n = s4.evals;
const s4v = s4.valids;
console.log({ s1n, s2n, s2v, s2Rej: s2n - s2v, s3n, s3v, s3Rej: s3n - s3v, s4n, s4v, s4Rej: s4n - s4v, totalEval: s1n + s2n + s3n + s4n + 160, totalRej: (s2n - s2v) + (s3n - s3v) + (s4n - s4v) });
console.log('Stage 2 rej breakdown:', s2.stats.rejected);
console.log('Stage 3 rej breakdown:', s3.rejCount);

console.log('\n=== STAGE 1 TOP 18 & BOTTOM 6 LEVERS ===');
const rows1 = Array.isArray(s1) ? s1 : (s1.rows ?? []);
console.log('Stage 1 keys:', Object.keys(s1), 'sample:', rows1[0]);
const sorted1 = [...rows1].sort((a: any, b: any) => (b.dRobust ?? b.dRob ?? 0) - (a.dRobust ?? a.dRob ?? 0));
for (const r of sorted1.slice(0, 18)) console.log('  TOP:', JSON.stringify(r));
console.log('  --- CAT MGMT & DUAL SOURCING & MULTI-MACHINE samples ---');
for (const r of rows1.filter((x: any) => /cat|dual|MF1|FMM|MultiFlex|MegaChurn|Laranja|Dose/i.test(JSON.stringify(x))).slice(0, 25)) {
  console.log('  R2_NEW:', JSON.stringify(r));
}

console.log('\n=== STAGE 5 DETAILED AUDIT PER PLAN ===');
for (const p of plans) {
  const a = s5.audit[p.name];
  console.log(`\n### ${p.name}`);
  console.log('Metrics:', JSON.stringify(a.metrics));
  console.log('RoleScores:', JSON.stringify(a.roleScores));
  console.log('Customers:', JSON.stringify(a.customers));
  console.log('Purchasing:', JSON.stringify(a.purchasing));
  console.log('Ops:', JSON.stringify(a.ops));
  console.log('SC Products:', JSON.stringify(a.scProducts));
  console.log('Forecast:', JSON.stringify(a.forecastTable));
  console.log('Tool:', JSON.stringify(a.productionTool));
  console.log('Ablation:', JSON.stringify(a.ablation));
  console.log('Variants:', JSON.stringify(a.variants));
  console.log('Stress:', JSON.stringify({ ...a.stress, rob20: { worst: a.stress.rob20.worst, worstId: a.stress.rob20.worstId, mean: a.stress.rob20.mean, combo: a.stress.rob20.combo } }));
  // Check web crossWarnings vs R0 baseline (like web UI!)
  const inp = apply(p.patch);
  const res = simulate(inp, d);
  const webRedsVsR0 = crossWarnings(d, baselineInputs(d), inp, res, r0Res).filter((w) => w.severity === 'critical').map((w) => `${w.id}:${w.title}`);
  console.log('Web critical warns vs R0:', webRedsVsR0);
  console.log('Web warns vs R2 start:', a.warnings);
  console.log('Key P&L:', JSON.stringify({
    rev: a.pnl['Realized revenues'] ?? a.metrics.revenue,
    gm: a.metrics.grossMargin,
    indirect: a.metrics.indirect,
    op: a.metrics.op,
    inv: a.metrics.investment,
    scrap: a.pnl['Costs of scrap'],
    water: a.pnl['Water'],
    energy: a.pnl['Energy'],
    flexBot: a.pnl['Flexible manpower (bottling)'],
    outFlex: a.pnl['Outbound flexible manpower'],
    inFlex: a.pnl['Inbound flexible manpower'],
    rmOv: a.pnl['Overflow raw materials warehouse'],
    fgOv: a.pnl['Overflow finished goods warehouse'],
  }));
}

console.log('\n=== FULL BASE vs CAN_BANG INPUTS DIFF (EVERY SINGLE FIELD) ===');
const cbInp = s5.audit[plans[1].name].fullInputs;
const atInp = s5.audit[plans[0].name].fullInputs;
const tcInp = s5.audit[plans[2].name].fullInputs;
console.log('BASE:', JSON.stringify(BASE));
console.log('CB:', JSON.stringify(cbInp));
console.log('AT patch:', JSON.stringify(plans[0].patch));
console.log('CB patch:', JSON.stringify(plans[1].patch));
console.log('TC patch:', JSON.stringify(plans[2].patch));
