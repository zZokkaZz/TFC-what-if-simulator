import fs from 'fs';
import path from 'path';
import off from '../../../src/data/official/round0.json';
import r2j from '../../../src/data/official/round2.json';
import r1j from '../../../src/data/official/round1_results.json';
import { simulate } from '../../../src/model/simulate';
import { officialR2StartInputs } from '../../../src/model/officialR2';
import { calibrate } from '../../../src/model/calibration';
import type { Round0Data, SkuKey } from '../../../src/data/types';
import type { Inputs } from '../../../src/model/types';

const data = off as unknown as Round0Data;
const cal = calibrate(data);
const start = officialR2StartInputs(data, r2j as any, r1j as any);

const parseCsv = (file: string): string[][] => {
  const text = fs.readFileSync(path.join('review/antigravity/r2_data', file), 'utf8');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cell += ch;
    } else {
      if (ch === '"') inQ = true;
      else if (ch === ',') { row.push(cell); cell = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += ch;
    }
  }
  if (cell.length || row.length) { row.push(cell); rows.push(row); }
  return rows;
};

const pct = (m: number, g: number) => (g === 0 ? (m === 0 ? 0 : Infinity) : ((m - g) / g) * 100);
const fmtPct = (v: number) => (isFinite(v) ? (v >= 0 ? '+' : '') + v.toFixed(1) + '%' : 'INF');
const SKU_ORDER: SkuKey[] = ['Orange 1L', 'Mango 1L', 'C-power 1L', 'Orange PET', 'C-power PET', 'Mango PET'];

console.log('Calibration constants:', { sizeShare: cal.sizeShare, prodFactor: cal.prodFactor, breakdownPerRunHour: cal.breakdownPerRunHour, loadCv: cal.loadCv, adherenceK: cal.adherenceK });

// ==================== 3a. PRODUCTION INTERVAL TOOL ====================
console.log('\n==================== 3a-1. R2_Ops_interval_thu.csv (103 rows) ====================');
const intRows = parseCsv('R2_Ops_interval_thu.csv');
let nInt = 0;
let over10Run = 0, over10Chg = 0, over10Tot = 0, over10Start = 0;
let maxChgDiff = { row: 0, label: '', g: 0, m: 0, mRaw: 0, p: 0, pRaw: 0 };
let maxStartDiff = { row: 0, label: '', g: 0, m: 0, p: 0 };
let maxTotDiff = { row: 0, label: '', g: 0, m: 0, p: 0 };
const intOutCsv: string[] = ['row,label,P_str,game_run,mod_run,diff_run%,game_chg,mod_chg,modRaw_chg,diff_chg%,diff_chgRaw%,game_tot,mod_tot,diff_tot%,game_util%,mod_util%,game_startup_yr,mod_startup_yr,diff_startup%,game_stock_yr,mod_fgStockCost_yr'];

for (let r = 2; r < intRows.length; r++) {
  const row = intRows[r];
  if (!row[0] || !row[1]) continue;
  const Ps = row.slice(1, 7).map((x) => parseFloat(x));
  if (Ps.some(isNaN)) continue;
  const gStock = parseFloat(row[7].replace(/,/g, ''));
  const gStart = parseFloat(row[8].replace(/,/g, ''));
  const gChgCost = parseFloat(row[9].replace(/,/g, ''));
  const gRun = parseFloat(row[11]);
  const gChgF = parseFloat(row[12]);
  const gChgS = parseFloat(row[13]);
  const gChg = gChgF + gChgS;
  const gTot = parseFloat(row[14]);
  const gUtil = parseFloat(row[15]);

  const inp = structuredClone(start);
  SKU_ORDER.forEach((sku, idx) => { inp.sc.products[sku].productionIntervalDays = Ps[idx]; });
  const res = simulate(inp, data);
  const L = res.ops.line;
  const Lraw = res.opsRaw.line;
  const mTot = L.run + L.changeover;
  const mUtil = (mTot / L.regularHours) * 100;
  const mStartYr = L.startupLossEur * 2; // round -> year

  const dRun = pct(L.run, gRun);
  const dChg = pct(L.changeover, gChg);
  const dChgRaw = pct(Lraw.changeover, gChg);
  const dTot = pct(mTot, gTot);
  const dStart = pct(mStartYr, gStart);

  nInt++;
  if (Math.abs(dRun) > 10) over10Run++;
  if (Math.abs(dChg) > 10) over10Chg++;
  if (Math.abs(dTot) > 10) over10Tot++;
  if (Math.abs(dStart) > 10) over10Start++;
  if (Math.abs(dChg) > Math.abs(maxChgDiff.p)) maxChgDiff = { row: r + 1, label: row[0], g: gChg, m: L.changeover, mRaw: Lraw.changeover, p: dChg, pRaw: dChgRaw };
  if (Math.abs(dStart) > Math.abs(maxStartDiff.p)) maxStartDiff = { row: r + 1, label: row[0], g: gStart, m: mStartYr, p: dStart };
  if (Math.abs(dTot) > Math.abs(maxTotDiff.p)) maxTotDiff = { row: r + 1, label: row[0], g: gTot, m: mTot, p: dTot };

  intOutCsv.push([
    r + 1, `"${row[0]}"`, `"${Ps.join('|')}"`,
    gRun.toFixed(1), L.run.toFixed(1), dRun.toFixed(1),
    gChg.toFixed(1), L.changeover.toFixed(1), Lraw.changeover.toFixed(1), dChg.toFixed(1), dChgRaw.toFixed(1),
    gTot.toFixed(1), mTot.toFixed(1), dTot.toFixed(1),
    gUtil.toFixed(0), mUtil.toFixed(0),
    gStart.toFixed(0), mStartYr.toFixed(0), dStart.toFixed(1),
    gStock.toFixed(0), (res.ops.fg.spaceCost * 2).toFixed(0),
  ].join(','));
}
fs.writeFileSync('review/antigravity/r2_data/cmp_3a_interval_thu.csv', intOutCsv.join('\n'));
console.log(`Checked ${nInt} rows of R2_Ops_interval_thu.csv:`);
console.log(`  |diff| > 10%: run=${over10Run}/${nInt}, changeover(anchored)=${over10Chg}/${nInt}, run+chg=${over10Tot}/${nInt}, startupLoss=${over10Start}/${nInt}`);
console.log(`  Max chg diff: R${maxChgDiff.row} (${maxChgDiff.label}) game=${maxChgDiff.g.toFixed(2)}h vs anchored=${maxChgDiff.m.toFixed(2)}h (${fmtPct(maxChgDiff.p)}), raw=${maxChgDiff.mRaw.toFixed(2)}h (${fmtPct(maxChgDiff.pRaw)})`);
console.log(`  Max startup diff: R${maxStartDiff.row} (${maxStartDiff.label}) game=${maxStartDiff.g} vs model*2=${maxStartDiff.m.toFixed(0)} (${fmtPct(maxStartDiff.p)})`);
console.log(`  Max run+chg diff: R${maxTotDiff.row} (${maxTotDiff.label}) game=${maxTotDiff.g.toFixed(1)}h vs model=${maxTotDiff.m.toFixed(1)}h (${fmtPct(maxTotDiff.p)})`);

// Print sample key rows from R2_Ops_interval_thu
console.log('\nSample rows from R2_Ops_interval_thu (anchored vs raw vs game):');
for (const targetRow of [3, 4, 8, 11, 14, 17, 25, 45, 70, 95]) {
  if (intOutCsv[targetRow - 2]) console.log(' ', intOutCsv[targetRow - 2]);
}

console.log('\n==================== 3a-2. R2_Ops_day_chuyen_thu.csv (55 rows) ====================');
const dcRows = parseCsv('R2_Ops_day_chuyen_thu.csv');
const dcOutCsv: string[] = ['row,scenario,line,shifts,smed,speed,game_run,mod_run,diff_run%,game_chg,mod_chg,modRaw_chg,diff_chg%,diff_chgRaw%,game_tot,mod_tot,diff_tot%,game_start_yr,mod_start_yr,diff_start%,roi%'];

const parseIntervalsForLine = (inp: Inputs, lineName: string, pStr: string, scenario: string) => {
  // Handle single line 6 SKU: "4 | 15 | 6 | 8 | 15 | 10"
  if (!pStr.includes(':')) {
    const Ps = pStr.split('|').map((s) => parseInt(s.trim(), 10));
    SKU_ORDER.forEach((sku, i) => { inp.sc.products[sku].productionIntervalDays = Ps[i]; });
    return;
  }
  // Multi-line Chia 1..7 handled below
};

// First test single-line rows (R3..R43)
let dcChecked = 0, dcOver10Chg = 0, dcOver10Run = 0, dcOver10Start = 0;
for (let r = 2; r <= 42; r++) {
  const row = dcRows[r];
  const [scen, lineName, shStr, smedStr, spdStr, pStr, gStockS, gStartS, , , gRunS, gChgFS, gChgSS, gTotS] = row;
  const inp = structuredClone(start);
  inp.ops.bottlingLine = lineName;
  inp.ops.shifts = parseInt(shStr, 10);
  inp.ops.smed = smedStr === 'Có';
  inp.ops.increaseSpeed = spdStr === 'Có';
  if (scen === 'Preventive maintenance None') inp.ops.preventiveMaintenance = 'None';
  else if (scen === 'Preventive maintenance A lot') inp.ops.preventiveMaintenance = 'Extensive';
  else if (scen === 'Solve breakdowns training No') inp.ops.breakdownTraining = false;
  parseIntervalsForLine(inp, lineName, pStr, scen);

  const res = simulate(inp, data);
  const L = res.ops.lines[0];
  const Lraw = res.opsRaw.lines[0];
  const gRun = parseFloat(gRunS), gChg = parseFloat(gChgFS) + parseFloat(gChgSS), gTot = parseFloat(gTotS), gStart = parseFloat(gStartS);
  const mTot = L.run + L.changeover;
  const mStartYr = L.startupLossEur * 2;
  const dRun = pct(L.run, gRun), dChg = pct(L.changeover, gChg), dChgRaw = pct(Lraw.changeover, gChg), dTot = pct(mTot, gTot), dStart = pct(mStartYr, gStart);

  dcChecked++;
  if (Math.abs(dRun) > 10) dcOver10Run++;
  if (Math.abs(dChg) > 10) dcOver10Chg++;
  if (Math.abs(dStart) > 10) dcOver10Start++;
  dcOutCsv.push([r + 1, `"${scen}"`, lineName, shStr, smedStr, spdStr, gRun.toFixed(1), L.run.toFixed(1), dRun.toFixed(1), gChg.toFixed(1), L.changeover.toFixed(1), Lraw.changeover.toFixed(1), dChg.toFixed(1), dChgRaw.toFixed(1), gTot.toFixed(1), mTot.toFixed(1), dTot.toFixed(1), gStart.toFixed(0), mStartYr.toFixed(0), dStart.toFixed(1), (res.finance.roi * 100).toFixed(2)].join(','));
  if ([2, 5, 7, 8, 9, 10, 11, 12, 13, 18, 23, 28, 33, 38].includes(r)) {
    console.log(`  R${r + 1} ${scen} | ${lineName} ${shStr}ca SMED=${smedStr} Spd=${spdStr} | Run g=${gRun} m=${L.run.toFixed(1)} (${fmtPct(dRun)}) | Chg g=${gChg.toFixed(1)} m=${L.changeover.toFixed(1)} raw=${Lraw.changeover.toFixed(1)} (${fmtPct(dChg)}/${fmtPct(dChgRaw)}) | Start g=${gStart} m=${mStartYr.toFixed(0)} (${fmtPct(dStart)}) | ROI=${(res.finance.roi * 100).toFixed(2)}%`);
  }
}

// Now test Chia 1..7 (pairs of rows R44..R57)
const chiaConfigs: { rows: [number, number]; name: string; line1: string; line2: string; skuLine: Record<SkuKey, string> }[] = [
  { rows: [43, 44], name: 'Chia 1: 1L SF1 + PET TS1', line1: 'Swiss Fill 1', line2: 'TopSpeed 1', skuLine: { 'Orange 1L': 'Swiss Fill 1', 'Mango 1L': 'Swiss Fill 1', 'C-power 1L': 'Swiss Fill 1', 'Orange PET': 'TopSpeed 1', 'C-power PET': 'TopSpeed 1', 'Mango PET': 'TopSpeed 1' } },
  { rows: [45, 46], name: 'Chia 2: PET SF1 + 1L TS1', line1: 'Swiss Fill 1', line2: 'TopSpeed 1', skuLine: { 'Orange 1L': 'TopSpeed 1', 'Mango 1L': 'TopSpeed 1', 'C-power 1L': 'TopSpeed 1', 'Orange PET': 'Swiss Fill 1', 'C-power PET': 'Swiss Fill 1', 'Mango PET': 'Swiss Fill 1' } },
  { rows: [47, 48], name: 'Chia 3: 4SKU SF1 + 2SKU MF1', line1: 'Swiss Fill 1', line2: 'MultiFlex 1', skuLine: { 'Orange 1L': 'Swiss Fill 1', 'Mango 1L': 'MultiFlex 1', 'C-power 1L': 'Swiss Fill 1', 'Orange PET': 'Swiss Fill 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'Swiss Fill 1' } },
  { rows: [49, 50], name: 'Chia 4: 3SKU SF1 + 3SKU MF1', line1: 'Swiss Fill 1', line2: 'MultiFlex 1', skuLine: { 'Orange 1L': 'Swiss Fill 1', 'Mango 1L': 'MultiFlex 1', 'C-power 1L': 'Swiss Fill 1', 'Orange PET': 'Swiss Fill 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' } },
  { rows: [51, 52], name: 'Chia 5: 1L SF1 + PET MF1', line1: 'Swiss Fill 1', line2: 'MultiFlex 1', skuLine: { 'Orange 1L': 'Swiss Fill 1', 'Mango 1L': 'Swiss Fill 1', 'C-power 1L': 'Swiss Fill 1', 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' } },
  { rows: [53, 54], name: 'Chia 6: 1L TS1 + PET MF1', line1: 'TopSpeed 1', line2: 'MultiFlex 1', skuLine: { 'Orange 1L': 'TopSpeed 1', 'Mango 1L': 'TopSpeed 1', 'C-power 1L': 'TopSpeed 1', 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' } },
  { rows: [55, 56], name: 'Chia 7: 1L SF1 + PET SF2', line1: 'Swiss Fill 1', line2: 'Swiss Fill 2', skuLine: { 'Orange 1L': 'Swiss Fill 1', 'Mango 1L': 'Swiss Fill 1', 'C-power 1L': 'Swiss Fill 1', 'Orange PET': 'Swiss Fill 2', 'C-power PET': 'Swiss Fill 2', 'Mango PET': 'Swiss Fill 2' } },
];

console.log('\n--- Chia 1..7 (2-line comparisons vs R2_Ops_day_chuyen_thu) ---');
for (const cfg of chiaConfigs) {
  const inp = structuredClone(start);
  inp.ops.bottlingLine = cfg.line1;
  inp.ops.shifts = 4; inp.ops.smed = true; inp.ops.increaseSpeed = true;
  inp.ops.extraLines = [{ name: cfg.line2, shifts: 4, smed: true, increaseSpeed: true }];
  inp.ops.skuLine = { ...cfg.skuLine };
  const res = simulate(inp, data);
  for (const rIdx of cfg.rows) {
    const row = dcRows[rIdx];
    const lineName = row[1];
    const L = res.ops.lines.find((x) => x.name === lineName)!;
    const Lraw = res.opsRaw.lines.find((x) => x.name === lineName)!;
    const gRun = parseFloat(row[10]), gChgF = parseFloat(row[11]), gChgS = parseFloat(row[12]), gChg = gChgF + gChgS, gTot = parseFloat(row[13]), gStart = parseFloat(row[7]);
    const mTot = L.run + L.changeover;
    const mStartYr = L.startupLossEur * 2;
    const dRun = pct(L.run, gRun), dChg = pct(L.changeover, gChg), dChgRaw = pct(Lraw.changeover, gChg), dTot = pct(mTot, gTot), dStart = pct(mStartYr, gStart);
    dcChecked++;
    if (Math.abs(dRun) > 10) dcOver10Run++;
    if (Math.abs(dChg) > 10) dcOver10Chg++;
    if (Math.abs(dStart) > 10) dcOver10Start++;
    dcOutCsv.push([rIdx + 1, `"${cfg.name}"`, lineName, '4', 'Có', 'Có', gRun.toFixed(1), L.run.toFixed(1), dRun.toFixed(1), gChg.toFixed(1), L.changeover.toFixed(1), Lraw.changeover.toFixed(1), dChg.toFixed(1), dChgRaw.toFixed(1), gTot.toFixed(1), mTot.toFixed(1), dTot.toFixed(1), gStart.toFixed(0), mStartYr.toFixed(0), dStart.toFixed(1), (res.finance.roi * 100).toFixed(2)].join(','));
    console.log(`  R${rIdx + 1} ${cfg.name} [${lineName}] | Run g=${gRun} m=${L.run.toFixed(1)} (${fmtPct(dRun)}) | Chg g=${gChg.toFixed(1)} (F${gChgF}+S${gChgS}) m=${L.changeover.toFixed(1)} raw=${Lraw.changeover.toFixed(1)} (${fmtPct(dChg)}/${fmtPct(dChgRaw)}) | Start g=${gStart} m=${mStartYr.toFixed(0)} (${fmtPct(dStart)}) | ROI=${(res.finance.roi * 100).toFixed(2)}%`);
  }
}
fs.writeFileSync('review/antigravity/r2_data/cmp_3a_day_chuyen_thu.csv', dcOutCsv.join('\n'));
console.log(`Total R2_Ops_day_chuyen_thu checked=${dcChecked}: |diff|>10% run=${dcOver10Run}, chg=${dcOver10Chg}, startup=${dcOver10Start}`);

// Check SMED, speed, shifts, PM, training effects in model
console.log('\n--- 3a-3. Luật SMED / Speed / Shifts / PM / Training ---');
const baseRes = simulate(start, data);
const testToggle = (label: string, fn: (i: Inputs) => void) => {
  const inp = structuredClone(start); fn(inp);
  const r = simulate(inp, data);
  console.log(`  ${label.padEnd(22)} | run=${r.ops.line.run.toFixed(2)} (raw ${r.opsRaw.line.run.toFixed(2)}) | chg=${r.ops.line.changeover.toFixed(2)} (raw ${r.opsRaw.line.changeover.toFixed(2)}) | brk=${r.ops.line.breakdown.toFixed(2)} | pm=${r.ops.line.maintenance.toFixed(1)} | startYr=${(r.ops.line.startupLossEur * 2).toFixed(0)} | ROI=${(r.finance.roi * 100).toFixed(2)}%`);
};
testToggle('Start (4ca SMED+Spd)', () => {});
testToggle('SMED OFF', (i) => { i.ops.smed = false; });
testToggle('Speed OFF', (i) => { i.ops.increaseSpeed = false; });
testToggle('Shifts = 3', (i) => { i.ops.shifts = 3; });
testToggle('PM = None', (i) => { i.ops.preventiveMaintenance = 'None'; });
testToggle('PM = Extensive', (i) => { i.ops.preventiveMaintenance = 'Extensive'; });
testToggle('Training = false', (i) => { i.ops.breakdownTraining = false; });

// ==================== 3b. MULTI-LINE / MULTI-MIXER + SKU ALLOCATION ====================
console.log('\n==================== 3b. MULTI-LINE / MIXER / SKU ALLOCATION ====================');

// 1) Cost & investment verification for each line and mixer
console.log('\n--- 3b-1. Phí năm × 0.5, operator × ca × €40k × 0.5, investment, training, SMED/Speed/PM ---');
for (const lSpec of data.ops.lines) {
  const inp = structuredClone(start);
  inp.ops.bottlingLine = lSpec.name;
  inp.ops.shifts = 3; inp.ops.smed = true; inp.ops.increaseSpeed = true; inp.ops.breakdownTraining = true;
  const r = simulate(inp, data);
  const cMap = Object.fromEntries(r.ops.costs.map((c) => [c.label, c.value]));
  const expFee = lSpec.annualFee * 0.5;
  const expOp = lSpec.workersPerShift * 3 * 40000 * 0.5;
  const expTrain = lSpec.workersPerShift * 3 * 400; // check if training is per round or annual × 0.5!
  console.log(`  LINE ${lSpec.name.padEnd(12)} | fee=${cMap['Bottling line'] ?? cMap['Fixed bottling line'] ?? JSON.stringify(r.ops.costs.filter(c=>c.group==='Production').map(c=>`${c.label}:${Math.round(c.value)}`))}`);
  console.log(`    expected: annualFee/2=${expFee}, permOp=${expOp}, train(${lSpec.workersPerShift}*3*400)=${expTrain}, inv=${lSpec.investment} | model machinesInv=${r.ops.machinesInvestment}`);
}

// 2) Two lines: check training, SMED, speed, PM per line, freeHours bug, idle line unused bug!
console.log('\n--- 3b-2. Hai dây chuyền: kiểm tra chi phí, PM, training, freeHours & unused anchor bug ---');
{
  const inp = structuredClone(start);
  inp.ops.bottlingLine = 'Swiss Fill 1'; inp.ops.shifts = 2; inp.ops.smed = true; inp.ops.increaseSpeed = false;
  inp.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 2, smed: false, increaseSpeed: true }];
  inp.ops.skuLine = {
    'Orange 1L': 'Swiss Fill 1', 'Mango 1L': 'Swiss Fill 1', 'C-power 1L': 'Swiss Fill 1',
    'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1',
  };
  const r = simulate(inp, data);
  console.log('  [SF1 2ca SMED=T Spd=F (1L) + MF1 2ca SMED=F Spd=T (PET)]:');
  console.log('    Production costs:', r.ops.costs.filter((c) => c.group === 'Production').map((c) => `${c.label}=${Math.round(c.value)}`).join(' | '));
  console.log('    Expected: lineFee=(100k+50k)/2=75000, perm=(5*2+4*2)*20000=360000, train=(10+8)*400=7200, SMED=10000, Speed=15000, inv=500k+100k+312.5k=912500');
  console.log('    machinesInvestment:', r.ops.machinesInvestment, 'total Inv:', Math.round(r.finance.investment));
  console.log('    Lines detail:', r.ops.lines.map((l) => ({ name: l.name, reg: l.regularHours, run: +l.run.toFixed(2), chg: +l.changeover.toFixed(2), brk: +l.breakdown.toFixed(2), pm: l.maintenance, need: +l.needHours.toFixed(2), unused: +l.unused.toFixed(2), ot: +l.overtime.toFixed(2), out: +l.outsourced.toFixed(2), capAdh: +(l.capacityAdherence * 100).toFixed(2) })));
  console.log('    Aggregated ops.line:', { reg: r.ops.line.regularHours, need: +r.ops.line.needHours.toFixed(2), freeHours: +r.ops.line.freeHours.toFixed(2), rawFreeHours: +r.opsRaw.line.freeHours.toFixed(2), bottleneck: r.ops.line.bottleneck, anyLineBottleneck: r.ops.lines.some(l => l.bottleneck) });
}

// Test anchor.ts:92 freeHours bug (2 lines with combined needHours > 168h!)
{
  const inp = structuredClone(start);
  inp.ops.bottlingLine = 'Swiss Fill 1'; inp.ops.shifts = 4; inp.ops.smed = false; inp.ops.increaseSpeed = false;
  inp.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 4, smed: false, increaseSpeed: false }];
  inp.ops.skuLine = {
    'Orange 1L': 'Swiss Fill 1', 'Mango 1L': 'MultiFlex 1', 'C-power 1L': 'Swiss Fill 1',
    'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1',
  };
  // Force high demand or short intervals so sum(needHours) > 168 while each line < 168
  SKU_ORDER.forEach((s) => { inp.sc.products[s].productionIntervalDays = 2; });
  const r = simulate(inp, data);
  console.log('\n  [TEST anchor.ts:92 freeHours bug — 2 lines, each < 168h, sum > 168h]:');
  console.log('    Per line needHours:', r.ops.lines.map((l) => `${l.name}: ${l.needHours.toFixed(1)}h (free ${(168 - l.needHours).toFixed(1)}h)`).join(', '));
  console.log('    opsRaw.line.freeHours =', r.opsRaw.line.freeHours.toFixed(1), 'vs anchored ops.line.freeHours =', r.ops.line.freeHours.toFixed(1), '(BUG if negative when each line < 168h!)');
}

// Test idle 2nd line (0 SKUs assigned) -> check unused anchor bug!
{
  const inp = structuredClone(start);
  inp.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 2, smed: false, increaseSpeed: false }];
  // All SKUs stay on Swiss Fill 1
  const r = simulate(inp, data);
  console.log('\n  [TEST idle 2nd line (0 SKUs on MultiFlex 1, 2 shifts = 80h)]:');
  console.log('    Raw MF1:', { reg: r.opsRaw.lines[1].regularHours, need: +r.opsRaw.lines[1].needHours.toFixed(2), unused: +r.opsRaw.lines[1].unused.toFixed(2), pm: r.opsRaw.lines[1].maintenance });
  console.log('    Anchored MF1:', { reg: r.ops.lines[1].regularHours, need: +r.ops.lines[1].needHours.toFixed(2), unused: +r.ops.lines[1].unused.toFixed(2), pm: r.ops.lines[1].maintenance });
}

// 3) Single SKU alone on a line -> changeover = 0, startupLoss = 0?
console.log('\n--- 3b-3. 1 SKU chạy riêng 1 dây chuyền & size changeover = 0 & >168h outsourcing ---');
{
  const inp = structuredClone(start);
  inp.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 1, smed: false, increaseSpeed: false }];
  inp.ops.skuLine = { 'Mango 1L': 'MultiFlex 1' }; // only Mango 1L on MF1
  const r = simulate(inp, data);
  const mf = r.ops.lines.find((l) => l.name === 'MultiFlex 1')!;
  const pMango = r.ops.production.find((p) => p.sku === 'Mango 1L')!;
  console.log('  1 SKU alone (Mango 1L on MF1):', { chgPerWk: mf.changeoversPerWeek, chgH: mf.changeover, startupEur: mf.startupLossEur, skuStartup: pMango.startupLossEur, runH: +mf.run.toFixed(2) });
}

// Test > 168h outsourcing (MultiFlex 1 alone with 6 SKUs, 5 shifts)
{
  const inp = structuredClone(start);
  inp.ops.bottlingLine = 'MultiFlex 1'; inp.ops.shifts = 5; inp.ops.smed = true; inp.ops.increaseSpeed = true;
  const r = simulate(inp, data);
  const L = r.ops.lines[0];
  const outCost = r.ops.costs.find((c) => /outsourc/i.test(c.label));
  console.log('  >168h (MultiFlex 1 alone 6 SKUs 5ca):', { needH: +L.needHours.toFixed(1), regH: L.regularHours, ot: +L.overtime.toFixed(1), outsourced: +L.outsourced.toFixed(1), outCost: Math.round(outCost?.value ?? 0), bottleneck: L.bottleneck, ROI: (r.finance.roi * 100).toFixed(2) + '%' });
}

// 4) Mixers: min/max batch, cleaning, hourly cost, 2 mixers
console.log('\n--- 3b-4. Máy trộn: Fruitmix MQ vs MegaChurn 20 vs FMM 4000 + chia 2 máy trộn ---');
for (const mName of ['Fruitmix MQ', 'MegaChurn 20', 'FMM 4000']) {
  const inp = structuredClone(start);
  inp.ops.mixer = mName;
  const r = simulate(inp, data);
  const mx = r.ops.mixers[0];
  const mxCost = r.ops.costs.filter((c) => /mix/i.test(c.label)).map((c) => `${c.label}=${Math.round(c.value)}`);
  console.log(`  MIXER ${mName.padEnd(13)} | lots=${mx.lotsPerWeek.toFixed(1)} avgLot=${mx.avgLotL.toFixed(0)}L excess=${mx.excessLitersPerWeek.toFixed(0)}L/wk mixH=${mx.mixHours.toFixed(1)} cleanH=${mx.cleanHours.toFixed(1)} util=${(mx.utilization * 100).toFixed(1)}% | ${mxCost.join(', ')} | ROI=${(r.finance.roi * 100).toFixed(2)}%`);
}
{
  // Split small SKUs to FMM 4000, big SKUs to Fruitmix MQ
  const inp = structuredClone(start);
  inp.ops.extraMixers = ['FMM 4000'];
  inp.ops.skuMixer = { 'Mango 1L': 'FMM 4000', 'C-power PET': 'FMM 4000', 'Mango PET': 'FMM 4000' };
  const r = simulate(inp, data);
  console.log('  2 Mixers (FMQ big + FMM 4000 small):', r.ops.mixers.map((m) => `${m.name}: lots=${m.lotsPerWeek.toFixed(1)} excess=${m.excessLitersPerWeek.toFixed(0)}L mixH=${m.mixHours.toFixed(1)} cleanH=${m.cleanHours.toFixed(1)}`).join(' | '), '| ROI=' + (r.finance.roi * 100).toFixed(2) + '%');
}

// 5) Unassigned SKU & Discard assigned machine
console.log('\n--- 3b-5. SKU chưa gán & Bỏ máy đang được gán SKU ---');
{
  const inp1 = structuredClone(start);
  inp1.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 2, smed: false, increaseSpeed: false }];
  inp1.ops.skuLine = {}; // unassigned
  const r1 = simulate(inp1, data);
  console.log('  Unassigned SKUs with 2 lines -> sku lines:', r1.ops.production.map((p) => `${p.sku}->${p.line}`).join(', '));

  // Discard MultiFlex 1 while skuLine still points to MultiFlex 1!
  const inp2 = structuredClone(start);
  inp2.ops.extraLines = [];
  inp2.ops.skuLine = { 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' };
  const r2 = simulate(inp2, data);
  console.log('  Dangling skuLine pointing to removed MF1 -> sku lines:', r2.ops.production.map((p) => `${p.sku}->${p.line}`).join(', '), '| ROI NaN?', isNaN(r2.finance.roi), 'ROI=', (r2.finance.roi * 100).toFixed(2) + '%');
}

// 6) Full chain for (a) 1L Swiss Fill 1 + PET MultiFlex 1 (2ca each & 4ca each) and (b) Swiss Fill 2 alone (3ca & 4ca)
console.log('\n--- 3b-6. Chuỗi đầy đủ (Plan Adherence -> SL SKU -> Penalty -> ROI) ---');
const printChain = (title: string, inp: Inputs) => {
  const r = simulate(inp, data);
  console.log(`\n  [${title}] ROI=${(r.finance.roi * 100).toFixed(2)}% (cons ${(r.conservative.roi * 100).toFixed(2)}%) | OP=${Math.round(r.finance.operatingProfit)} | Inv=${Math.round(r.finance.investment)}`);
  console.log('    Lines:', r.ops.lines.map((l) => `${l.name}(${l.shifts}ca): need=${l.needHours.toFixed(1)}h/${l.regularHours}h ot=${l.overtime.toFixed(1)}h capAdh=${(l.capacityAdherence * 100).toFixed(2)}%`).join(' | '));
  console.log('    SKUs (line | adh | SL_ol):', r.ops.production.map((p) => {
    const sp = r.sc.products.find((x) => x.sku === p.sku)!;
    return `${p.sku}[${p.line.slice(0, 3)}]: adh=${(p.adherence * 100).toFixed(1)}% SL=${(sp.slOrderLines * 100).toFixed(1)}%`;
  }).join(' ; '));
  console.log('    Customers (SL | pen | rev):', r.sales.customers.map((c) => `${c.customer}: SL=${(c.slMeasured * 100).toFixed(2)}% pen=${Math.round(c.penalty)} rev=${Math.round(c.revenue)}`).join(' | '));
};
printChain('Start: SF1 4ca', start);
{
  const inp = structuredClone(start);
  inp.ops.shifts = 2;
  inp.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 2, smed: true, increaseSpeed: true }];
  inp.ops.skuLine = { 'Orange 1L': 'Swiss Fill 1', 'Mango 1L': 'Swiss Fill 1', 'C-power 1L': 'Swiss Fill 1', 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' };
  printChain('(a1) 1L SF1 2ca + PET MF1 2ca (SMED+Spd)', inp);
}
{
  const inp = structuredClone(start);
  inp.ops.shifts = 3;
  inp.ops.extraLines = [{ name: 'MultiFlex 1', shifts: 2, smed: false, increaseSpeed: false }];
  inp.ops.skuLine = { 'Orange 1L': 'Swiss Fill 1', 'Mango 1L': 'Swiss Fill 1', 'C-power 1L': 'Swiss Fill 1', 'Orange PET': 'MultiFlex 1', 'C-power PET': 'MultiFlex 1', 'Mango PET': 'MultiFlex 1' };
  printChain('(a2) 1L SF1 3ca + PET MF1 2ca (no SMED/Spd on MF1)', inp);
}
{
  const inp = structuredClone(start);
  inp.ops.bottlingLine = 'Swiss Fill 2'; inp.ops.shifts = 4;
  printChain('(b1) Swiss Fill 2 alone 4ca (SMED+Spd)', inp);
}
{
  const inp = structuredClone(start);
  inp.ops.bottlingLine = 'Swiss Fill 2'; inp.ops.shifts = 3;
  printChain('(b2) Swiss Fill 2 alone 3ca (SMED+Spd)', inp);
}
