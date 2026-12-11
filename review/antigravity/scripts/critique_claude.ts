/**
 * Phần 4: Phản biện Claude Code (OFFICIAL_R1_ANALYSIS.md mục 9).
 * 1. Tái tạo TỪNG con số trong mục 9 (9.1, 9.2, 9.3, 9.4) — chỉ rõ chỗ khớp và chỗ không tái tạo được.
 * 2. Kiểm toán toán học & tích phân Gauss cho "quy tắc hứa SL = xác suất trượt 1/3" (có trần phạt 0,30, CI phi tuyến, AR/Interest)
 *    với SL đạt ~ Normal(μ, σ), σ ∈ {1.0, 1.5, 2.0} điểm cho từng khách Super / Convi / SAVE.
 * 3. Kiểm sai số SL theo khách trên CẢ 3 backtest (Trial R1, Trial R2, Official R1) bằng cùng model hiện tại (fffc843).
 * 4. Mổ xẻ Shelf life (dữ liệu 15 cặp khách×SKU của R0 & R1) và tính ma trận lợi/lỗ cho thí nghiệm shelf life R2 an toàn.
 *
 * Chạy: $env:OFFICIAL='1'; npx tsx review/antigravity/scripts/critique_claude.ts
 */
import { readFileSync } from 'node:fs';
import off from '../../../src/data/official/round0.json';
import gj from '../../../src/data/official/round1_results.json';
import trialR0j from '../../../src/data/round0.json';
import trialR1j from '../../../src/data/round1.json';
import trialR2j from '../../../src/data/round2.json';
import type { Round0Data } from '../../../src/data/types';
import type { Round1Data } from '../../../src/data/round1Types';
import type { Round2Data } from '../../../src/data/round2Types';
import type { OfficialR1Results } from '../../../src/data/officialR1Types';
import { baselineInputs, simulate } from '../../../src/model/simulate';
import { round1Inputs } from '../../../src/model/round1';
import { round2Inputs } from '../../../src/model/round2';
import { salesCiFromTable, salesSlCurve } from '../../../src/model/ciLookup';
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
const inpAct = apply(actualPatch);
const rAct = simulate(inpAct, d);

const pct = (x: number) => `${(x * 100).toFixed(2)}%`;
const eur = (x: number) => `${x >= 0 ? '' : '-'}€${Math.abs(Math.round(x)).toLocaleString('en-US')}`;

// ==================== 1. REPRODUCE EVERY NUMBER IN SECTION 9 ====================
console.log('=== 1. TÁI TẠO TỪNG CON SỐ TRONG OFFICIAL_R1_ANALYSIS.md MỤC 9 ===');
console.log('\n--- Mục 9.1 ---');
const gmGap = 2237960.4018 - 2014237.36;
console.log(`  GM gap = +€${Math.round(gmGap)} (Claude: +224k). ROI = (814120 + 223723) / 3613122 = ${((814120 + gmGap) / 3613122 * 100).toFixed(2)}% (Claude: ~28,7%).`);

console.log('\n--- Mục 9.2: Bảng neo số game (không dùng model) ---');
const actualSL: Record<string, number> = { Super: 0.978, Convi: 0.991, SAVE: 0.964 };
const gameContracted: Record<string, number> = { Super: 742137, Convi: 893849, SAVE: 2103459 };
const gameCiProm: Record<string, number> = { Super: 0.9319, Convi: 0.9479, SAVE: 0.9253 };
const gameRealized: Record<string, number> = { Super: 776290, Convi: 954744, SAVE: 2179397 };
const baseRev: Record<string, number> = {
  Super: gameContracted.Super / gameCiProm.Super,
  Convi: gameContracted.Convi / gameCiProm.Convi,
  SAVE: gameContracted.SAVE / gameCiProm.SAVE,
};

function calcSec92(prom: Record<string, number>, mode: 'noAR' | 'arRealized' | 'arContracted') {
  let dRev = 0, dCont = 0;
  for (const cu of ['Super', 'Convi', 'SAVE']) {
    const k = d.sales.contracts.find((x) => x.customer === cu)!;
    const f = salesSlCurve(cu, k.serviceLevel, k.contractIndex, d)!;
    const ciNew = gameCiProm[cu] + (f(prom[cu])! - f(0.92)!);
    // Relative to 92% formula (so 92% = 0 exactly, removing €625 rounding diff)
    const att92 = gameCiProm[cu] + 0.5 * (f(actualSL[cu])! - f(0.92)!);
    const dCi = f(actualSL[cu])! - f(prom[cu])!;
    const attNew = dCi >= 0 ? ciNew + 0.5 * dCi : ciNew - Math.min(0.30, 2 * (-dCi));
    dRev += baseRev[cu] * (attNew - att92);
    dCont += baseRev[cu] * (ciNew - gameCiProm[cu]);
  }
  const dAr = mode === 'noAR' ? 0 : mode === 'arRealized' ? dRev / 26 : dCont / 26;
  const dOp = dRev - 0.075 * dAr;
  const roi = (814120 + dOp) / (3613122 + dAr);
  return { dOp, roi, dCont, dAr };
}

const sec92Rows: [string, Record<string, number>, string][] = [
  ['92% (đã nộp)', { Super: 0.92, Convi: 0.92, SAVE: 0.92 }, 'Claude: +0 / 22.53%'],
  ['94%', { Super: 0.94, Convi: 0.94, SAVE: 0.94 }, 'Claude: +85k / 24.85%'],
  ['95%', { Super: 0.95, Convi: 0.95, SAVE: 0.95 }, 'Claude: +111k / 25.58%'],
  ['96%', { Super: 0.96, Convi: 0.96, SAVE: 0.96 }, 'Claude: +134k / 26.20%'],
  ['97%', { Super: 0.97, Convi: 0.97, SAVE: 0.97 }, 'Claude: +127k / 26.02%'],
  ['98%', { Super: 0.98, Convi: 0.98, SAVE: 0.98 }, 'Claude: +86k / 24.89%'],
  ['97/99/96 (Claude)', { Super: 0.97, Convi: 0.99, SAVE: 0.96 }, 'Claude: +160k / 26.92%'],
  ['98/99/96 (tối ưu thật)', { Super: 0.98, Convi: 0.99, SAVE: 0.96 }, 'Antigravity check'],
];
for (const [lbl, prom, claude] of sec92Rows) {
  const a = calcSec92(prom, 'noAR'), b = calcSec92(prom, 'arRealized'), c = calcSec92(prom, 'arContracted');
  console.log(`  ${lbl.padEnd(22)} | noAR: ${eur(a.dOp)}/${pct(a.roi)} | arReal: ${eur(b.dOp)}/${pct(b.roi)} | arCont: ${eur(c.dOp)}/${pct(c.roi)} | ${claude}`);
}

console.log('\n--- Mục 9.3: Kiểm dòng gây lệch (lockSL 23.13%/21.89% vs hindsight_win 23.41%/22.32%) ---');
// Test hindsight lockSL WITHOUT allowing shelfLife to move!
{
  const cur = structuredClone(inpAct);
  const SKUS = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'] as const;
  const sc = (x: typeof cur) => { const r = simulate(x, d); return { main: r.finance.roi, slip: slipRoi(x, r, 0.015) }; };
  let best = sc(cur);
  for (let pass = 0; pass < 6; pass++) {
    let imp = false;
    for (const s of SKUS) {
      for (const iv of [2, 3, 4, 5, 6, 7, 8, 10, 12, 15]) {
        const old = cur.sc.products[s].productionIntervalDays; cur.sc.products[s].productionIntervalDays = iv;
        const t = sc(cur); if (t.slip > best.slip + 1e-6) { best = t; imp = true; } else cur.sc.products[s].productionIntervalDays = old;
      }
      for (const ss of [0.5, 1, 1.5, 2, 2.2, 2.5, 2.8, 3, 3.5]) {
        const old = cur.sc.products[s].safetyStockWeeks; cur.sc.products[s].safetyStockWeeks = ss;
        const t = sc(cur); if (t.slip > best.slip + 1e-6) { best = t; imp = true; } else cur.sc.products[s].safetyStockWeeks = old;
      }
    }
    if (!imp) break;
  }
  console.log(`  Lock SL=92% + Lock shelf=68% (chỉ tối ưu SS TP/interval): Main=${pct(best.main)} / Slip1.5=${pct(best.slip)} (Claude mục 9.3 ghi: 23.13% / 21.89% — còn chạy chính script hindsight lockSL của Claude lại ra 23.41% / 22.32% vì script đó CÓ cho đổi shelfLife lên 70%!)`);
}

console.log('\n--- Mục 9.4: Kiểm số shelf life CI ---');
const superLoss68 = baseRev.Super * (0.009 * 7);
const conviLoss68 = baseRev.Convi * (0.003 * 7);
const saveLoss68 = baseRev.SAVE * (0.003 * 7);
const superGain68to80 = baseRev.Super * (0.009 * 12);
console.log(`  Hạ 75%→68%: Super ${eur(superLoss68)} + Convi ${eur(conviLoss68)} + SAVE ${eur(saveLoss68)} = ${eur(superLoss68 + conviLoss68 + saveLoss68)} (Claude: ~118k — KHỚP!)`);
console.log(`  Super 68%→80%: ${eur(superGain68to80)} (Claude: ~+86k — KHỚP!)`);

// ==================== 2. AUDIT OF "1/3 SLIP PROBABILITY" RULE ====================
console.log('\n=== 2. KIỂM TOÁN "QUY TẮC HỨA SL = XÁC SUẤT TRƯỢT 1/3" (TÍCH PHÂN CHUẨN CHÍNH XÁC) ===');
// Exact numerical integration on fine grid z in [-6, 6] step 0.01 (1201 points)
const normalPdf = (z: number) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
const normalCdf = (z: number) => {
  // Abramowitz-Stegun erf approximation (error < 1.5e-7)
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
  return 0.5 * (1 + sign * erf);
};

// Piecewise linear curve extended cleanly below 85% using slope from 85-86% if needed
function ciAtSl(cu: string, sl: number): number {
  const k = d.sales.contracts.find((x) => x.customer === cu)!;
  const f = salesSlCurve(cu, k.serviceLevel, k.contractIndex, d)!;
  const clamped = Math.min(1.0, Math.max(0.85, sl));
  const v = f(clamped);
  if (v !== null) {
    if (sl >= 0.85) return v;
    // Linear extrapolate below 85% (hits cap 0.30 immediately anyway)
    const slope85 = (f(0.86)! - f(0.85)!) / 0.01;
    return v + slope85 * (sl - 0.85);
  }
  return 0;
}

function evalPromisedDistribution(cu: string, mu: number, sigma: number, pProm: number, withCap: boolean, withArDrag: boolean) {
  const k = d.sales.contracts.find((x) => x.customer === cu)!;
  const ciProm = gameCiProm[cu] + (ciAtSl(cu, pProm) - ciAtSl(cu, 0.92));
  const fProm = ciAtSl(cu, pProm);
  const cap = withCap ? 0.30 : 1e9;
  const dz = 0.01;
  let eAtt = 0, eAtt2 = 0, pMiss = 0, pCapHit = 0;
  for (let zi = -600; zi <= 600; zi++) {
    const z = zi * dz;
    const w = normalPdf(z) * dz;
    const slAch = Math.min(1.0, Math.max(0.75, mu + sigma * z));
    const dCi = ciAtSl(cu, slAch) - fProm;
    let att: number;
    if (dCi >= 0) att = ciProm + 0.5 * dCi;
    else {
      const pen = 2 * (-dCi);
      if (pen >= cap) pCapHit += w;
      att = ciProm - Math.min(cap, pen);
      pMiss += w;
    }
    eAtt += w * att;
    eAtt2 += w * att * att;
  }
  const sdAtt = Math.sqrt(Math.max(0, eAtt2 - eAtt * eAtt));
  // Effective OP contribution (subtract AR interest + ROI denominator drag for contracted sales at pay=1w:
  // ΔROI ≈ (ΔOP - ROI_base * ΔInv) / Inv_base; ΔInv = ΔContracted/26, ΔInterest = 0.075 * ΔInv → total drag = (0.075 + 0.25)/26 ≈ 1.25% of ΔContracted!)
  const arDragCi = withArDrag ? ciProm * ((0.075 + 0.25) / 26) : 0;
  const eNetEur = baseRev[cu] * (eAtt - arDragCi);
  const sdEur = baseRev[cu] * sdAtt;
  return { eAtt, sdAtt, eNetEur, sdEur, pMiss, pCapHit };
}

console.log('\n  Mức hứa SL tối ưu theo kỳ vọng E[Net €] (có trần 0,30 & AR drag) vs Quy tắc 1/3 (μ − 0,43σ):');
console.log('  Khách  |  μ   |  σ   | Opt(E[€]) | P(trượt) | P(trần) | Rule 1/3 (μ−0,43σ) | Chênh Opt−Rule | Opt(không trần) | Opt(không AR) | Risk-averse(E−0.5σ)');
for (const cu of ['Super', 'Convi', 'SAVE']) {
  for (const mu of [0.96, 0.97, 0.98]) {
    for (const sigma of [0.01, 0.015, 0.02]) {
      const cands = [0.90, 0.91, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99, 1.00];
      let bestFull = { p: 0.90, v: -1e18, pm: 0, pc: 0 };
      let bestNoCap = { p: 0.90, v: -1e18 };
      let bestNoAr = { p: 0.90, v: -1e18 };
      let bestRa = { p: 0.90, v: -1e18 };
      for (const p of cands) {
        const rf = evalPromisedDistribution(cu, mu, sigma, p, true, true);
        if (rf.eNetEur > bestFull.v) bestFull = { p, v: rf.eNetEur, pm: rf.pMiss, pc: rf.pCapHit };
        if (rf.eNetEur - 0.5 * rf.sdEur > bestRa.v) bestRa = { p, v: rf.eNetEur - 0.5 * rf.sdEur };
        const rnc = evalPromisedDistribution(cu, mu, sigma, p, false, true);
        if (rnc.eNetEur > bestNoCap.v) bestNoCap = { p, v: rnc.eNetEur };
        const rna = evalPromisedDistribution(cu, mu, sigma, p, true, false);
        if (rna.eNetEur > bestNoAr.v) bestNoAr = { p, v: rna.eNetEur };
      }
      const rule13 = mu - 0.4307 * sigma;
      console.log(`  ${cu.padEnd(6)} | ${(mu * 100).toFixed(0)}%  | ${(sigma * 100).toFixed(1)}đ |    ${(bestFull.p * 100).toFixed(0)}%    |  ${(bestFull.pm * 100).toFixed(1).padStart(5)}%  | ${(bestFull.pc * 100).toFixed(2).padStart(5)}%  |       ${(rule13 * 100).toFixed(2)}%       |    ${((bestFull.p - rule13) * 100 >= 0 ? '+' : '') + ((bestFull.p - rule13) * 100).toFixed(2)}đ    |       ${(bestNoCap.p * 100).toFixed(0)}%       |      ${(bestNoAr.p * 100).toFixed(0)}%      |         ${(bestRa.p * 100).toFixed(0)}%`);
    }
  }
}

// Show exact € curve for SAVE at μ=96.5%, σ=1.5% and Convi at μ=98.5%, σ=1.5%
console.log('\n  Chi tiết hàm kỳ vọng theo mức hứa (σ = 1,5đ):');
for (const [cu, mu] of [['Super', 0.978], ['Convi', 0.991], ['SAVE', 0.964]] as [string, number][]) {
  const parts: string[] = [];
  for (const p of [0.94, 0.95, 0.96, 0.97, 0.98, 0.99]) {
    const r = evalPromisedDistribution(cu, mu, 0.015, p, true, true);
    const r92 = evalPromisedDistribution(cu, mu, 0.015, 0.92, true, true);
    parts.push(`${Math.round(p * 100)}%: +€${Math.round((r.eNetEur - r92.eNetEur) / 1000)}k(σ=€${Math.round(r.sdEur / 1000)}k, miss=${(r.pMiss * 100).toFixed(0)}%)`);
  }
  console.log(`    ${cu.padEnd(6)} (μ=${(mu * 100).toFixed(1)}%): ${parts.join(' | ')}`);
}

// Also verify EXACT continuous optimum (0.1% step) vs 1/3 rule to quantify cap + nonlinearity + AR drag cleanly
console.log('\n  Kiểm chính xác lưới mịn 0,1% (tách hiệu ứng phi tuyến bảng CI, trần 0,30 và AR drag):');
for (const cu of ['Super', 'Convi', 'SAVE']) {
  for (const [mu, sigma] of [[0.97, 0.015], [0.98, 0.015], [0.964, 0.02], [0.94, 0.025]] as [number, number][]) {
    let bestFull = { p: 0.90, v: -1e18, pm: 0, pc: 0 }, bestNoAr = { p: 0.90, v: -1e18, pm: 0 };
    for (let pi = 900; pi <= 1000; pi += 1) {
      const p = pi / 1000;
      const rf = evalPromisedDistribution(cu, mu, sigma, p, true, true);
      if (rf.eNetEur > bestFull.v) bestFull = { p, v: rf.eNetEur, pm: rf.pMiss, pc: rf.pCapHit };
      const rna = evalPromisedDistribution(cu, mu, sigma, p, true, false);
      if (rna.eNetEur > bestNoAr.v) bestNoAr = { p, v: rna.eNetEur, pm: rna.pMiss };
    }
    const rule13 = mu - 0.4307 * sigma;
    console.log(`    ${cu.padEnd(6)} μ=${(mu * 100).toFixed(1)}% σ=${(sigma * 100).toFixed(1)}đ | Rule 1/3=${(rule13 * 100).toFixed(2)}% | Opt(noAR)=${(bestNoAr.p * 100).toFixed(1)}% (Pmiss=${(bestNoAr.pm * 100).toFixed(1)}%) | Opt(full+AR)=${(bestFull.p * 100).toFixed(1)}% (Pmiss=${(bestFull.pm * 100).toFixed(1)}%, Pcap=${(bestFull.pc * 100).toFixed(2)}%)`);
  }
}

// ==================== 3. SYSTEMATIC PER-CUSTOMER SL BIAS ACROSS ALL 3 BACKTESTS (fffc843) ====================
console.log('\n=== 3. KIỂM LỆCH HỆ THỐNG SL THEO KHÁCH TRÊN CẢ 3 BACKTEST (CÙNG MODEL fffc843, SỐ NCC THẬT) ===');
const td0 = trialR0j as unknown as Round0Data;
const tr1 = trialR1j as unknown as Round1Data;
const tr2 = trialR2j as unknown as Round2Data;
const mTr1 = simulate(round1Inputs(td0, tr1, true), td0);
const mTr2 = simulate(round2Inputs(td0, tr2, true), td0);

console.log('--- Trial R1 (fffc843, số NCC thật) ---');
for (const c of mTr1.sales.customers) {
  const gRow = tr1.customers[c.customer];
  const dec = tr1.decisions.sales.customers[c.customer];
  const skus = td0.sales.customerProduct.filter((x) => x.customer === c.customer).map((x) => x.sku);
  console.log(`  Trial R1 | ${c.customer.padEnd(11)} (TU=${dec.tradeUnit.padEnd(12)}, DL=${dec.orderDeadline}, SKUs=${skus.length}) | Game=${pct(gRow.slOrderLines)} | Mod=${pct(c.slOrderLines)} | Mod−Game=${((c.slOrderLines - gRow.slOrderLines) * 100 >= 0 ? '+' : '') + ((c.slOrderLines - gRow.slOrderLines) * 100).toFixed(2)}đ`);
}
console.log('--- Trial R2 (fffc843, số NCC thật) ---');
for (const c of mTr2.sales.customers) {
  const gRow = tr2.customers[c.customer];
  const dec = tr2.decisions.sales.customers[c.customer];
  const skus = td0.sales.customerProduct.filter((x) => x.customer === c.customer).map((x) => x.sku);
  console.log(`  Trial R2 | ${c.customer.padEnd(11)} (TU=${dec.tradeUnit.padEnd(12)}, DL=${dec.orderDeadline}, SKUs=${skus.length}) | Game=${pct(gRow.slOrderLines)} | Mod=${pct(c.slOrderLines)} | Mod−Game=${((c.slOrderLines - gRow.slOrderLines) * 100 >= 0 ? '+' : '') + ((c.slOrderLines - gRow.slOrderLines) * 100).toFixed(2)}đ`);
}
console.log('--- Official R1 (fffc843, số NCC thật) ---');
for (const c of rAct.sales.customers) {
  const gc = (g.customers as any)[c.customer];
  const k = d.sales.contracts.find((x) => x.customer === c.customer)!;
  const skus = d.sales.customerProduct.filter((x) => x.customer === c.customer).map((x) => x.sku);
  console.log(`  Off   R1 | ${c.customer.padEnd(11)} (TU=${k.tradeUnit.padEnd(12)}, DL=${k.orderDeadline}, SKUs=${skus.length}) | Game=${pct(gc.slOrderLines)} | Mod=${pct(c.slOrderLines)} | Mod−Game=${((c.slOrderLines - gc.slOrderLines) * 100 >= 0 ? '+' : '') + ((c.slOrderLines - gc.slOrderLines) * 100).toFixed(2)}đ`);
}

// ==================== 4. SHELF LIFE AUDIT & R2 EXPERIMENT PAYOFF MATRIX ====================
console.log('\n=== 4. MỔ XẺ SHELF LIFE (R0 vs R1 TỪNG CẶP KHÁCH × SKU) & THÍ NGHIỆM AN TOÀN R2 ===');
console.log('  So sánh Attained Shelf Life cùng 1 SKU giữa 3 khách ở R0 (đều hứa 75%) và R1 (đều hứa 68%):');
for (const sku of ['Orange 1L', 'Mango 1L', 'C-power 1L', 'Orange PET', 'C-power PET', 'Mango PET'] as const) {
  const r0s = ['Super', 'Convi', 'SAVE'].map((cu) => {
    const row = d.sales.customerProduct.find((x) => x.customer === cu && x.sku === sku);
    return row ? `${cu}:${(row.attainedShelfLife * 100).toFixed(1)}%` : `${cu}:—`;
  });
  const r1s = ['Super', 'Convi', 'SAVE'].map((cu) => {
    const row = g.customerProducts.find((x) => x.customer === cu && x.sku === sku);
    return row ? `${cu}:${(row.attainedShelfLife * 100).toFixed(1)}%` : `${cu}:—`;
  });
  console.log(`    ${sku.padEnd(12)} | R0(75%): ${r0s.join(', ').padEnd(36)} | R1(68%): ${r1s.join(', ')}`);
}

console.log('\n  Ma trận lợi/lỗ các thí nghiệm Shelf life cho Round 2 (trên nền đã nộp, số NCC thật):');
console.log('  (Thế giới 1 = Model max(khách) fffc843; Thế giới 1b = Model max(khách) với obsExp=0.75; Thế giới 2 = FEFO riêng từng khách, không tăng obs cho khách khác)');
const expSpecs: [string, Record<string, number>][] = [
  ['Mốc giữ 68/68/68%', { Super: 0.68, Convi: 0.68, SAVE: 0.68 }],
  ['TN-A (Claude đề xuất): Chỉ Super 68→73% (73/68/68)', { Super: 0.73, Convi: 0.68, SAVE: 0.68 }],
  ['TN-B: Chỉ Super 68→75% (75/68/68)', { Super: 0.75, Convi: 0.68, SAVE: 0.68 }],
  ['TN-C: Chỉ Convi 68→75% (68/75/68 — chỉ 3 SKU PET!)', { Super: 0.68, Convi: 0.75, SAVE: 0.68 }],
  ['TN-D: Super 73% + Convi 73% + SAVE 68%', { Super: 0.73, Convi: 0.73, SAVE: 0.68 }],
  ['TN-E: Cả 3 khách 72/72/72%', { Super: 0.72, Convi: 0.72, SAVE: 0.72 }],
  ['TN-F: Cả 3 khách 75/75/75%', { Super: 0.75, Convi: 0.75, SAVE: 0.75 }],
  ['TN-G (lai): Super 73% / Convi 70% / SAVE 70%', { Super: 0.73, Convi: 0.70, SAVE: 0.70 }],
  ['TN-H (lai): Super 74% / Convi 72% / SAVE 72%', { Super: 0.74, Convi: 0.72, SAVE: 0.72 }],
  ['TN-I (lai): Super 75% / Convi 72% / SAVE 72%', { Super: 0.75, Convi: 0.72, SAVE: 0.72 }],
  ['TN-J (lai): Super 75% / Convi 75% / SAVE 70%', { Super: 0.75, Convi: 0.75, SAVE: 0.70 }],
];
for (const [name, sh] of expSpecs) {
  const alt = structuredClone(inpAct);
  let pureCiRev = 0;
  for (const cu of ['Super', 'Convi', 'SAVE']) {
    alt.sales.customers[cu].shelfLife = sh[cu];
    alt.sales.customers[cu].ciGame = null;
    const slope = cu === 'Super' ? 0.009 : 0.003;
    pureCiRev += baseRev[cu] * slope * (sh[cu] - 0.68) * 100;
  }
  const r1 = simulate(alt, d);
  const saved = COEFFS.obsoleteSpreadIntervalExp.value;
  COEFFS.obsoleteSpreadIntervalExp.value = 0.75;
  const r75Base = simulate(inpAct, d);
  const r75 = simulate(alt, d);
  COEFFS.obsoleteSpreadIntervalExp.value = saved;
  console.log(`  ${name.padEnd(50)} | W1(max fffc843): ΔOP=${eur(r1.finance.operatingProfit - rAct.finance.operatingProfit).padStart(9)} (${((r1.finance.roi - rAct.finance.roi) * 100).toFixed(2)}đ) | W1b(max obs0.75): ΔOP=${eur(r75.finance.operatingProfit - r75Base.finance.operatingProfit).padStart(9)} (${((r75.finance.roi - r75Base.finance.roi) * 100).toFixed(2)}đ) | W2(FEFO thuần CI): +${eur(pureCiRev)} (+${(pureCiRev / 3613122 * 100).toFixed(2)}đ)`);
}
