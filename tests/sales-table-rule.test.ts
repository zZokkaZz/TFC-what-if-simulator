// Luật attained CI theo BẢNG CI SL (03/12): thiếu SL → CI tụt 2 × độ tụt trên bảng; vượt SL → CI tăng ½ độ tăng trên bảng.
// Nguồn: tài liệu mentor VSCC (notes/mentor_sharing_phan_tich.md) — mentor ghi thưởng 1/3, số của đội ra ½.
// Kiểm luật bằng SL THẬT của game (không qua model SL), rồi kiểm model dùng đúng luật + neo R0.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import trialJ from '../src/data/round0.json';
import officialJ from '../src/data/official/round0.json';
import r1j from '../src/data/round1.json';
import r2j from '../src/data/round2.json';
import type { Round0Data } from '../src/data/types';
import type { Round1Data } from '../src/data/round1Types';
import type { Round2Data } from '../src/data/round2Types';
import { before2412 } from './truoc2212';
import type { Inputs } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { round1Inputs } from '../src/model/round1';
import { salesSlCurve } from '../src/model/ciLookup';
import { setSalesBonusTableRule, setSalesTableRule } from '../src/model/sales';
import { COEFFS } from '../src/model/assumptions';

const trial = trialJ as unknown as Round0Data;
const off = officialJ as unknown as Round0Data;
const r1 = r1j as unknown as Round1Data;
const r2 = r2j as unknown as Round2Data;
const M = COEFFS.salesPenaltyCiMultiplier.value, B = COEFFS.salesBonusCiShare.value;

/** CI bảng tại SL `sl` cho hợp đồng có SL hứa `prom`, CI hứa `ci` (đường bảng dịch theo CI hợp đồng). */
function ciAt(data: Round0Data, customer: string, prom: number, ci: number, sl: number): number {
  const k = data.sales.contracts.find((x) => x.customer === customer)!;
  const f = salesSlCurve(customer, k.serviceLevel, k.contractIndex, data)!;
  return ci + f(sl)! - f(prom)!;
}
const ruleAttained = (ci: number, ciSl: number) => (ciSl < ci ? ci - M * (ci - ciSl) : ci + B * (ciSl - ci));
// 09/12 (phản biện Antigravity lần 2): game có TRẦN phạt — attained CI tụt tối đa CAP điểm (official R0 SAVE đúng 0,300000)
const CAP = COEFFS.salesPenaltyMaxCiDrop.value;
const ruleAttainedCapped = (ci: number, ciSl: number) => (ciSl < ci ? ci - Math.min(CAP, M * (ci - ciSl)) : ci + B * (ciSl - ci));

describe('Luật bảng CI khớp game khi dùng SL THẬT (không qua model)', () => {
  it('trial R1 (3 khách VƯỢT SL hứa): thưởng theo ½ độ tăng CI ±€1.500 mỗi khách (contracted × (attained − CI) ÷ CI)', () => {
    const bMod = simulate(round1Inputs(trial, r1), trial);
    for (const [c, dec] of Object.entries(r1.decisions.sales.customers)) {
      const sl = r1.customers[c].slOrderLines;
      const att = ruleAttained(dec.contractIndex, ciAt(trial, c, dec.serviceLevel, dec.contractIndex, sl));
      const contracted = bMod.sales.customers.find((x) => x.customer === c)!.contracted;
      expect(sl).toBeGreaterThan(dec.serviceLevel);
      expect(Math.abs(contracted * (att / dec.contractIndex - 1) - r1.finance.penaltyBonus[c]), c).toBeLessThan(1500);
    }
  });
  it('trial R2 (3 khách THIẾU SL hứa): attained CI theo 2 × độ tụt CI ±0,002', () => {
    for (const [c, dec] of Object.entries(r2.decisions.sales.customers)) {
      const att = ruleAttained(dec.contractIndex, ciAt(trial, c, dec.serviceLevel, dec.contractIndex, r2.customers[c].slOrderLines));
      expect(Math.abs(att - r2.customers[c].attainedContractIndex), c).toBeLessThan(0.002);
    }
  });
  it('official R0: Super, Convi ±0,006; SAVE lệch > 0,05 (SL 85,9% giữa 2 điểm bảng 85–87%) → model neo R0 từng khách', () => {
    const base = off.ciTables!.salesBase!;
    for (const k of off.sales.contracts) {
      const r = off.sales.customerResults.find((x) => x.customer === k.customer)!;
      const ci = base[k.customer];
      const att = ruleAttained(ci, ciAt(off, k.customer, k.serviceLevel, ci, r.slOrderLines));
      if (k.customer === 'SAVE') expect(Math.abs(att - r.attainedContractIndex)).toBeGreaterThan(0.05);
      else expect(Math.abs(att - r.attainedContractIndex), k.customer).toBeLessThan(0.006);
      // Có trần 0,30: cả 3 khách ±0,006 (SAVE: 0,8878 − 0,30 = 0,5878 vs game 0,588)
      expect(Math.abs(ruleAttainedCapped(ci, ciAt(off, k.customer, k.serviceLevel, ci, r.slOrderLines)) - r.attainedContractIndex), `${k.customer} có trần`).toBeLessThan(0.006);
    }
  });
  it('trần phạt 0,30: SAVE R0 phạt ÷ contracted × CI = 0,3000 (sheet); R−2 → R−1 SL SAVE giảm mà attained CI và doanh thu tuần không đổi (AN_Customer)', () => {
    const k = off.sales.contracts.find((x) => x.customer === 'SAVE')!;
    const line = (l: string) => off.finance.lines.find((x) => x.label.normalize('NFC') === l.normalize('NFC'))!.value;
    expect(k.contractIndex * -line('Penalty service level – SAVE') / line('Contracted sales – SAVE')).toBeCloseTo(CAP, 5);
    const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
    const rows = XLSX.utils.sheet_to_json<unknown[]>(XLSX.readFile('data/official/TFC_Official_R0.xlsx').Sheets.AN_Customer, { header: 1, defval: null });
    const hdr = rows[1] as string[];
    const col = (n: string) => hdr.indexOf(n);
    const get = (round: number, cu: string) => rows.find((x) => x[0] === round && x[1] === cu)!;
    const sv2 = get(-2, 'SAVE'), sv1 = get(-1, 'SAVE'), su2 = get(-2, 'Super'), su1 = get(-1, 'Super');
    expect(sv1[col('Service level (order lines)')] as number).toBeLessThan(sv2[col('Service level (order lines)')] as number);
    expect(sv1[col('Attained contract index')]).toBe(sv2[col('Attained contract index')]);
    expect(sv1[col('Revenue per week')]).toBe(sv2[col('Revenue per week')]);
    // đối chứng: Super (dưới trần) SL đổi thì attained CI đổi
    expect(su1[col('Attained contract index')]).not.toBe(su2[col('Attained contract index')]);
  });
  it('trial R0–R2 không khách nào bị trừ quá 0,30 điểm CI (trần không mâu thuẫn dữ liệu cũ)', () => {
    const line = (l: string) => trial.finance.lines.find((x) => x.label.normalize('NFC') === l.normalize('NFC'))?.value;
    for (const k of trial.sales.contracts) {
      const c = line(`Contracted sales – ${k.customer}`), p = line(`Penalty service level – ${k.customer}`);
      if (c && p) expect(k.contractIndex * -p / c, k.customer).toBeLessThan(CAP);
    }
    for (const cu of Object.values(r1.customers)) expect(cu.attainedContractIndex).toBeGreaterThan(0.9);
    for (const cu of Object.values(r2.customers)) expect(cu.attainedContractIndex).toBeGreaterThan(0.9);
  });
});

describe('Model dùng luật bảng, baseline vẫn đúng sheet', () => {
  for (const [name, data] of [['trial', trial], ['official', off]] as const) {
    it(`${name}: baseline penalty = đúng sheet, penaltyRule = 'sheet'`, () => {
      const r = simulate(baselineInputs(data), data);
      for (const c of r.sales.customers) {
        expect(c.penaltyRule).toBe('sheet');
        expect(c.penalty).toBe(c.penaltyR0);
      }
    });
  }
  const runOff = (f: (i: Inputs) => void) => { const i = structuredClone(baselineInputs(off)); f(i); return simulate(i, off); };
  /** Ba test thưởng cần SL vượt mức hứa: chạy chuỗi neo R0 (bản trước 24/12 cho 3 khách > 90% khi 4 ca). Luật thưởng / phạt là một, không đổi. */
  const runOff4 = () => before2412(() => runOff((i) => { i.ops.shifts = 4; }));
  it('official 4 ca, TẮT thưởng ½: thưởng phẳng contracted × COEFFS.salesBonusRate (cách cũ)', () => {
    setSalesBonusTableRule(false);
    try {
      const r = runOff4();
      for (const c of r.sales.customers) {
        expect(c.slMeasured).toBeGreaterThan(c.promised);
        expect(c.penaltyRule, c.customer).toBe('r0scale');
        expect(c.penalty).toBeCloseTo(c.contracted * COEFFS.salesBonusRate.value, 6);
      }
    } finally { setSalesBonusTableRule(true); }
  });
  it('official 4 ca, MẶC ĐỊNH (bật thưởng ½ từ 03/12): thưởng = contracted × ½ × (CI bảng(SL) − CI) ÷ CI; vượt SL hứa ≥ 1 điểm thì lớn hơn thưởng phẳng', () => {
    // 19/12 (gộp SL khách theo dòng đơn): SAVE 4 ca chỉ còn 90,09% vs hứa 90% → thưởng ½ bảng nhỏ hơn thưởng phẳng 0,675% (đúng luật: vượt ít thì thưởng ít)
    {
      const r = runOff4();
      let checkedAbove = 0;
      for (const c of r.sales.customers) {
        expect(c.penaltyRule, c.customer).toBe('table');
        const ciSl = ciAt(off, c.customer, c.promised, c.contractIndex, c.slMeasured);
        expect(c.penalty).toBeCloseTo(c.contracted * B * (ciSl - c.contractIndex) / c.contractIndex, 6);
        expect(c.penalty, c.customer).toBeGreaterThanOrEqual(0);
        if (c.slMeasured - c.promised >= 0.01) { expect(c.penalty, c.customer).toBeGreaterThan(c.contracted * COEFFS.salesBonusRate.value); checkedAbove++; }
      }
      expect(checkedAbove).toBeGreaterThanOrEqual(2);
    }
  });
  it('official: phạt theo luật có neo R0 — SL đổi rất ít thì phạt gần R0 (liên tục, không nhảy)', () => {
    const r = runOff((i) => { for (const s of Object.keys(i.sc.products)) (i.sc.products as Record<string, { safetyStockWeeks: number }>)[s].safetyStockWeeks += 0.02; });
    for (const c of r.sales.customers) {
      expect(c.penaltyRule, c.customer).toBe('table');
      expect(Math.abs(c.penalty / c.penaltyR0 - 1), c.customer).toBeLessThan(0.06);
      const ciSl = ciAt(off, c.customer, c.promised, c.contractIndex, c.slMeasured);
      // 09/12: có trần CAP (SAVE R0 chạm trần → phạt đứng ở trần; neo SAVE ≈ 1 thay vì 0,77)
      expect(c.penalty).toBeCloseTo(-c.contracted * Math.min(CAP, M * (c.contractIndex - ciSl)) * c.penaltyAnchor! / c.contractIndex, 6);
      if (c.customer === 'SAVE') expect(c.penaltyAnchor!).toBeCloseTo(1, 3);
    }
  });
  it('tắt luật bảng → về cách cũ (penaltyRule r0scale, thưởng phẳng)', () => {
    setSalesTableRule(false);
    try {
      const r = runOff4();
      for (const c of r.sales.customers) {
        expect(c.penaltyRule).toBe('r0scale');
        expect(c.penalty).toBeCloseTo(c.contracted * COEFFS.salesBonusRate.value, 6);
      }
    } finally { setSalesTableRule(true); }
  });
});

// 03/12: 18 điểm SL đo thêm (data/official/R1_Sales_negotiate_them.csv, Claude in Chrome — Negotiate → Calculate, không lưu).
describe('Bảng CI SL official có điểm đo thêm 86%, 95–99%', () => {
  it('mỗi khách có đủ 85, 86, 87, 88, 89, 91…99, 100% (bảng liền mạch từng 1%)', () => {
    for (const cu of ['Super', 'Convi', 'SAVE']) {
      const v = off.ciTables!.sales.filter((x) => x.customer === cu && x.field === 'serviceLevel').map((x) => Math.round((x.value as number) * 100));
      for (const p of [85, 86, 87, 88, 89, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100]) expect(v, `${cu} ${p}%`).toContain(p);
    }
  });
  it('SAVE vẫn lệch luật ×2 KHÔNG trần cả khi có điểm 86% (tỷ lệ thật ≈ 1,55) — giải thích 09/12: chạm trần 0,30', () => {
    const k = off.sales.contracts.find((x) => x.customer === 'SAVE')!, r = off.sales.customerResults.find((x) => x.customer === 'SAVE')!;
    const ci = off.ciTables!.salesBase!.SAVE;
    const drop = ci - ciAt(off, 'SAVE', k.serviceLevel, ci, r.slOrderLines);
    expect((ci - r.attainedContractIndex) / drop).toBeGreaterThan(1.4);
    expect((ci - r.attainedContractIndex) / drop).toBeLessThan(1.7);
  });
});
