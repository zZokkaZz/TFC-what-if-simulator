import fs from 'fs';
import path from 'path';
import off from '../../../src/data/official/round0.json';
import r2j from '../../../src/data/official/round2.json';
import r1j from '../../../src/data/official/round1_results.json';
import { simulate } from '../../../src/model/simulate';
import { officialR2StartInputs } from '../../../src/model/officialR2';
import { salesCiFromTable, purCiFromTable, purTableBase } from '../../../src/model/ciLookup';
import { listingTerms } from '../../../src/model/purchasing';
import { baselineInputs } from '../../../src/model/baseline';
import type { ComponentKey, Round0Data } from '../../../src/data/types';
import type { PurchasingTerms, SalesCustomerTerms } from '../../../src/model/types';

const data = off as unknown as Round0Data;
const base0 = baselineInputs(data);
const start = officialR2StartInputs(data, r2j as any, r1j as any);
const resStart = simulate(start, data);

console.log('=== 1. OFFICIAL R2 START INPUTS CHECK ===');
console.log('ROI:', (resStart.finance.roi * 100).toFixed(4) + '%', 'OP:', Math.round(resStart.finance.operatingProfit), 'Inv:', Math.round(resStart.finance.investment));
console.log('Conservative ROI:', (resStart.conservative.roi * 100).toFixed(4) + '%');

console.log('\n--- 1b. CI NCC & CI KHÁCH (Model vs R2_*_decisions) ---');
const gamePurCi: Record<ComponentKey, { sup: string; ci: number; q: string; pay: number; tu: string; rel: number; win: string }> = {
  Pack: { sup: 'Tight', ci: 0.9692, q: 'High', pay: 8, tu: 'FTL', rel: 0.87, win: '2 days' },
  PET: { sup: 'Transparant', ci: 0.9998, q: 'High', pay: 8, tu: 'FTL', rel: 0.93, win: '1 day' },
  Orange: { sup: 'Squeeze', ci: 0.9521, q: 'High', pay: 8, tu: 'Tank', rel: 0.88, win: '2 days' },
  Mango: { sup: 'Bio Mango', ci: 0.9891, q: 'High', pay: 8, tu: 'IBC', rel: 0.98, win: '1 week' },
  'Vitamin C': { sup: 'C Plus Plus', ci: 0.7410, q: 'Middle', pay: 8, tu: 'IBC', rel: 0.90, win: '2 days' },
};
const compNameToKey: Record<string, ComponentKey> = {
  Pack: 'Pack', PET: 'PET', Orange: 'Orange', Mango: 'Mango', 'Vitamin C': 'Vitamin C',
};

for (const [comp, g] of Object.entries(gamePurCi) as [ComponentKey, (typeof gamePurCi)['Pack']][]) {
  const pc = resStart.purchasing.components.find((x) => x.key === comp)!;
  const st = start.purchasing.terms[comp];
  const supName = start.purchasing.suppliers[comp];
  const listed = listingTerms(data, comp, supName);
  const calcCi = purCiFromTable(comp, supName, st, listed, data);
  console.log(
    `PUR ${comp.padEnd(6)} | game=${g.sup} CI=${g.ci.toFixed(4)} | start.sup=${supName} ciGame=${st.ciGame} model.ci=${pc.contractIndex.toFixed(4)} (${pc.ciBasis}) table=${calcCi?.toFixed(4)} | diff=${(pc.contractIndex - g.ci).toFixed(4)}`,
  );
  const diffs: string[] = [];
  if (supName !== g.sup) diffs.push(`sup ${supName}!=${g.sup}`);
  if (st.quality !== g.q) diffs.push(`q ${st.quality}!=${g.q}`);
  if (st.paymentTermWeeks !== g.pay) diffs.push(`pay ${st.paymentTermWeeks}!=${g.pay}`);
  if (st.tradeUnit !== g.tu) diffs.push(`tu ${st.tradeUnit}!=${g.tu}`);
  if (Math.abs(st.agreedReliability - g.rel) > 1e-6) diffs.push(`rel ${st.agreedReliability}!=${g.rel}`);
  if (st.deliveryWindow !== g.win) diffs.push(`win ${st.deliveryWindow}!=${g.win}`);
  if (diffs.length) console.log('   MISMATCH:', diffs.join(', '));
}

const gameSalesCi: Record<string, { ci: number; sl: number; shelf: number; deadline: string; tu: string; pay: number; promo: string }> = {
  Super: { ci: 0.9319, sl: 0.92, shelf: 0.68, deadline: '17.00', tu: 'Box', pay: 1, promo: 'Light' },
  Convi: { ci: 0.9479, sl: 0.92, shelf: 0.68, deadline: '12.00', tu: 'Pallet layer', pay: 1, promo: 'Light' },
  SAVE: { ci: 0.9253, sl: 0.92, shelf: 0.68, deadline: '20.00', tu: 'Pallet', pay: 1, promo: 'Light' },
};
for (const [cust, g] of Object.entries(gameSalesCi)) {
  const cu = resStart.sales.customers.find((x) => x.customer === cust)!;
  const st = start.sales.customers[cust];
  const t0 = base0.sales.customers[cust];
  const baseCi = data.sales.contracts.find((x) => x.customer === cust)!.contractIndex;
  const calcCi = salesCiFromTable(cust, st, t0, baseCi, data);
  console.log(
    `SAL ${cust.padEnd(6)} | game CI=${g.ci.toFixed(4)} | start.ciGame=${st.ciGame} model.ci=${cu.contractIndex.toFixed(4)} (${cu.ciBasis}) table=${calcCi?.toFixed(4)} | diff=${(cu.contractIndex - g.ci).toFixed(4)}`,
  );
  const diffs: string[] = [];
  if (Math.abs(st.serviceLevel - g.sl) > 1e-6) diffs.push(`sl ${st.serviceLevel}!=${g.sl}`);
  if (Math.abs(st.shelfLife - g.shelf) > 1e-6) diffs.push(`shelf ${st.shelfLife}!=${g.shelf}`);
  if (!st.orderDeadline.includes(g.deadline)) diffs.push(`dl ${st.orderDeadline}!=${g.deadline}`);
  if (!st.tradeUnit.toLowerCase().includes(g.tu.toLowerCase())) diffs.push(`tu ${st.tradeUnit}!=${g.tu}`);
  if (st.paymentTermWeeks !== g.pay) diffs.push(`pay ${st.paymentTermWeeks}!=${g.pay}`);
  if (st.promotionalPressure !== g.promo) diffs.push(`promo ${st.promotionalPressure}!=${g.promo}`);
  if (diffs.length) console.log('   MISMATCH:', diffs.join(', '));
}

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

console.log('\n=== 2. CHECK ALL R2_Sales_negotiate.csv ROWS vs salesCiFromTable ===');
const salesNeg = parseCsv('R2_Sales_negotiate.csv');
const tuChoices = data.sales.options.find((o) => o.key === 'tradeUnit')?.choices ?? [];
const dlChoices = data.sales.options.find((o) => o.key === 'orderDeadline')?.choices ?? [];
const normTu = (s: string) => tuChoices.find((x) => x.toLowerCase().startsWith(s.toLowerCase())) ?? s;
const normDl = (s: string) => {
  const h = Number((s.match(/\d{1,2}/) ?? ['NaN'])[0]);
  return dlChoices.find((x) => Number((x.match(/\d{1,2}/) ?? ['NaN'])[0]) === h) ?? s;
};

let sChecked = 0, sDiff = 0;
for (let r = 6; r < salesNeg.length; r++) {
  const [cust, item, , tried, ciStr] = salesNeg[r];
  if (!cust || !['Super', 'Convi', 'SAVE'].includes(cust)) continue;
  const gameCi = parseFloat(ciStr);
  if (isNaN(gameCi)) continue;
  const t0 = base0.sales.customers[cust];
  const baseCi = data.sales.contracts.find((x) => x.customer === cust)!.contractIndex;
  const term: SalesCustomerTerms = { ...start.sales.customers[cust], ciGame: null };
  if (item === 'gốc' || item.startsWith('Đo lại')) {
    // base
  } else if (item.includes('Service level')) {
    term.serviceLevel = parseFloat(tried) / 100;
  } else if (item.includes('Shelf life')) {
    term.shelfLife = parseFloat(tried) / 100;
  } else if (item.includes('Payment term')) {
    term.paymentTermWeeks = parseInt(tried, 10);
  } else if (item.includes('Order deadline')) {
    term.orderDeadline = normDl(tried);
  } else if (item.includes('Trade unit')) {
    term.tradeUnit = normTu(tried);
  } else if (item.includes('Promotional pressure')) {
    term.promotionalPressure = tried;
  } else if (item === 'TỔ HỢP') {
    for (const part of tried.split('+').map((s) => s.trim())) {
      if (part.startsWith('Service level')) term.serviceLevel = parseFloat(part.split(' ').pop()!) / 100;
      else if (part.startsWith('Shelf life')) term.shelfLife = parseFloat(part.split(' ').pop()!) / 100;
      else if (part.startsWith('Payment term')) term.paymentTermWeeks = parseInt(part.split(' ').pop()!, 10);
      else if (part.startsWith('Order deadline')) term.orderDeadline = normDl(part.replace('Order deadline ', ''));
      else if (part.startsWith('Trade unit')) term.tradeUnit = normTu(part.replace('Trade unit ', ''));
      else if (part.startsWith('Promotional pressure')) term.promotionalPressure = part.replace('Promotional pressure ', '');
    }
  } else {
    continue;
  }
  const modelCi = salesCiFromTable(cust, term, t0, baseCi, data);
  sChecked++;
  const diff = modelCi === null ? NaN : modelCi - gameCi;
  if (modelCi === null || Math.abs(diff) > 0.0005) {
    sDiff++;
    console.log(`  SALES NEG DIFF R${r + 1}: ${cust} | ${item} = ${tried} | game=${gameCi.toFixed(4)} | model=${modelCi?.toFixed(4) ?? 'null'} | diff=${isNaN(diff) ? 'null' : diff.toFixed(4)}`);
  }
}
console.log(`Sales negotiate checked=${sChecked}, diffs(>0.0005 or null)=${sDiff}`);

console.log('\n=== 3. CHECK R2_Pur_market & R2_Pur_negotiate vs simulate() ===');
const marketRows = parseCsv('R2_Pur_market.csv');
const r2Market: Record<string, any> = {};
for (let r = 2; r < marketRows.length; r++) {
  const row = marketRows[r];
  if (!row[1]) continue;
  const ck = compNameToKey[row[0]];
  r2Market[`${ck}|${row[1]}`] = {
    comp: ck, sup: row[1], ci: parseFloat(row[3]), quality: row[4], leadTime: parseFloat(row[5]),
    transport: row[8], payment: parseInt(row[10], 10), tradeUnit: row[11], rel: parseFloat(row[12]) / 100, window: row[13],
    costShip: row[18], costUnit: row[19], costFtl: row[20], startPay: row[15], mode: row[16] || row[8],
    isCurrent: row[2].startsWith('Có'),
  };
}

console.log('\n--- 3a. Market specs (listingRound2 vs R2_Pur_market) + switch-to-listing simulate() ---');
for (const [key, m] of Object.entries(r2Market)) {
  const spec = data.purchasing.market.find((x) => x.component === m.comp && x.supplier === m.sup);
  if (!spec) { console.log(`  MISSING SPEC in round0.json: ${key}`); continue; }
  const listed = listingTerms(data, m.comp, m.sup);
  const tb = purTableBase(m.comp, m.sup, listed, data);
  const r2Spec = data.purchasing.listingRound2?.find((x) => x.component === m.comp && x.supplier === m.sup);
  if (!m.isCurrent) {
    const diffs: string[] = [];
    if (listed.quality !== m.quality) diffs.push(`q ${listed.quality}!=${m.quality}`);
    if (listed.paymentTermWeeks !== m.payment) diffs.push(`pay ${listed.paymentTermWeeks}!=${m.payment}`);
    if (listed.tradeUnit !== m.tradeUnit) diffs.push(`tu ${listed.tradeUnit}!=${m.tradeUnit}`);
    if (Math.abs(listed.agreedReliability - m.rel) > 1e-6) diffs.push(`rel ${listed.agreedReliability}!=${m.rel}`);
    if (listed.deliveryWindow !== m.window) diffs.push(`win ${listed.deliveryWindow}!=${m.window}`);
    const effCi = r2Spec?.contractIndex ?? spec.contractIndex;
    if (Math.abs(effCi - m.ci) > 0.0005) diffs.push(`effCi ${effCi}!=${m.ci}`);
    if (spec.leadTimeDays !== m.leadTime) diffs.push(`lt ${spec.leadTimeDays}!=${m.leadTime}`);
    if (diffs.length) console.log(`  MARKET LISTING MISMATCH ${key}: ${diffs.join(', ')}`);
    const testIn = structuredClone(start);
    testIn.purchasing.suppliers[m.comp as ComponentKey] = m.sup;
    testIn.purchasing.terms[m.comp as ComponentKey] = { ...listed, ciGame: null };
    const testRes = simulate(testIn, data);
    const modPc = testRes.purchasing.components.find((x) => x.key === m.comp)!;
    if (Math.abs(modPc.contractIndex - m.ci) > 0.0005) {
      console.log(`  SWITCH-TO-LISTING CI MISMATCH ${key}: game=${m.ci.toFixed(4)} vs simulate=${modPc.contractIndex.toFixed(4)} (${modPc.ciBasis}) | purTableBase=${tb ? `${tb.ci} (${tb.terms.quality}/${tb.terms.tradeUnit}/${tb.terms.paymentTermWeeks}/${tb.terms.agreedReliability}/${tb.terms.deliveryWindow})` : 'null'}`);
    } else {
      console.log(`  OK switch ${key}: game=${m.ci.toFixed(4)} vs simulate=${modPc.contractIndex.toFixed(4)} (${modPc.ciBasis})`);
    }
  }
}

console.log('\n--- 3b. All R2_Pur_negotiate rows vs simulate() ---');
const purNeg = parseCsv('R2_Pur_negotiate.csv');
let pChecked = 0, pDiff = 0;
for (let r = 2; r < purNeg.length; r++) {
  const [compName, sup, combo, ciStr] = purNeg[r];
  if (!compName || !sup || !ciStr) continue;
  const gameCi = parseFloat(ciStr);
  if (isNaN(gameCi)) continue;
  const c = compNameToKey[compName];
  if (!c) continue;
  const m = r2Market[`${c}|${sup}`];
  const spec = data.purchasing.market.find((x) => x.component === c && x.supplier === sup);
  if (!spec || !m) continue;
  const listed = listingTerms(data, c, sup);

  const term: PurchasingTerms = {
    transport: m.transport,
    quality: m.quality,
    paymentTermWeeks: m.payment,
    tradeUnit: m.tradeUnit,
    agreedReliability: m.rel,
    deliveryWindow: m.window,
    ciGame: null,
  };
  if (combo.includes('gốc') && !combo.includes('gốc -') && !combo.includes('gốc +')) {
    // base
  } else if (combo.includes('TỔ HỢP: mọi điều khoản như hợp đồng hiện tại')) {
    Object.assign(term, start.purchasing.terms[c], { ciGame: null, transport: m.transport });
  } else if (combo.includes('Transport mode:')) {
    if (combo.includes('Boat')) term.transport = 'Boat';
    else continue;
  } else if (combo.startsWith('TỔ HỢP:')) {
    const rest = combo.replace('TỔ HỢP:', '').trim();
    for (const part of rest.split('+').map((s) => s.trim())) {
      if (part.startsWith('Quality')) term.quality = part.replace('Quality ', '') as any;
      else if (part.startsWith('Delivery window')) term.deliveryWindow = part.replace('Delivery window ', '');
      else if (part.startsWith('Payment term')) term.paymentTermWeeks = parseInt(part.replace('Payment term ', ''), 10);
      else if (part.startsWith('Trade unit')) term.tradeUnit = part.replace('Trade unit ', '');
      else if (part.startsWith('Agreed delivery reliability')) term.agreedReliability = parseFloat(part.match(/([\d.]+)%/)![1]) / 100;
    }
  } else if (combo.includes('Quality:')) {
    term.quality = combo.split('Quality:')[1].trim() as any;
  } else if (combo.includes('Trade unit')) {
    const val = combo.includes(':') ? combo.split(':')[1].replace(/\(.*\)/, '').trim() : '';
    if (val) term.tradeUnit = val;
  } else if (combo.includes('Delivery window')) {
    const val = combo.includes(':') ? combo.split(':')[1].replace(/\(.*\)/, '').trim() : '';
    if (val) term.deliveryWindow = val;
  } else if (combo.includes('Payment term:')) {
    term.paymentTermWeeks = parseInt(combo.split('Payment term:')[1].trim(), 10);
  } else if (combo.includes('Agreed delivery reliability:')) {
    term.agreedReliability = parseFloat(combo.match(/([\d.]+)%/)![1]) / 100;
  } else {
    continue;
  }

  const testIn = structuredClone(start);
  testIn.purchasing.suppliers[c] = sup;
  testIn.purchasing.terms[c] = term;
  const pc = simulate(testIn, data).purchasing.components.find((x) => x.key === c)!;
  const tbl = purCiFromTable(c, sup, term, listed, data);
  pChecked++;
  const diff = pc.contractIndex - gameCi;
  if (Math.abs(diff) > 0.002) {
    pDiff++;
    console.log(`  PUR NEG DIFF R${r + 1}: ${c}|${sup} | ${combo} | game=${gameCi.toFixed(4)} | model=${pc.contractIndex.toFixed(4)} (${pc.ciBasis}) | tbl=${tbl?.toFixed(4) ?? 'null'} | diff=${diff.toFixed(4)}`);
  }
}
console.log(`Pur negotiate checked=${pChecked}, diffs(>0.002)=${pDiff}`);

console.log('\n=== 4. CHECK MACHINES SPECS vs R2_Ops_machines.csv ===');
const machRows = parseCsv('R2_Ops_machines.csv');
for (let r = 2; r <= 5; r++) {
  const [name, , , cap, ops, opCost, flex, yrCost, inv, fChg, sChg, tol, startLoss] = machRows[r];
  const m = data.ops.lines.find((x) => x.name === name);
  console.log(`LINE ${name}:`, m ? {
    cap: `${m.capacityLph} vs ${cap}`,
    ops: `${m.operators} vs ${ops}`,
    opCost: `${m.operatorCostYear} vs ${opCost}`,
    flex: `${m.flexHourly} vs ${flex}`,
    yrCost: `${m.annualCost} vs ${yrCost}`,
    inv: `${m.investment} vs ${inv}`,
    fChg: `${m.formulaChangeoverHours} vs ${fChg}`,
    sChg: `${m.sizeChangeoverHours} vs ${sChg}`,
    tol: `${m.tolerances} vs ${tol}`,
    startLoss: `${(m.startupLoss * 100).toFixed(2)}% vs ${startLoss}`,
  } : 'MISSING');
}
for (let r = 8; r <= 10; r++) {
  const [name, , , minB, maxB, yrCost, hrCost, inv, runH, cleanH] = machRows[r];
  const m = data.ops.mixers.find((x) => x.name === name);
  console.log(`MIXER ${name}:`, m ? {
    minB: `${m.minBatchL} vs ${minB}`,
    maxB: `${m.maxBatchL} vs ${maxB}`,
    yrCost: `${m.annualCost} vs ${yrCost}`,
    hrCost: `${m.costPerHour} vs ${hrCost}`,
    inv: `${m.investment} vs ${inv}`,
    runH: `${m.runHours} vs ${runH}`,
    cleanH: `${m.cleaningHours} vs ${cleanH}`,
  } : 'MISSING');
}
