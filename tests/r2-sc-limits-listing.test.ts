// Round 2 chính thức: (1) giới hạn ô SC = khoảng game cho phép (GHI_CHU_i_SC + R2_SC_thu_o_nhap);
// (2) niêm yết R2 của NCC đội đã bỏ (Laranja Grande, Dose) = R2_Pur_market, chọn lại NCC → điều kiện + CI đúng niêm yết R2.
// Đọc thẳng Excel rồi so — LUẬT SỐ 1.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import off from '../src/data/official/round0.json';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import type { Round0Data } from '../src/data/types';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import { SC_LIMITS, checkNumber, validateDept } from '../src/sync/limits';
import { activeSupplier, defaultTerms, listingTerms } from '../src/model/purchasing';
import { officialR2StartInputs } from '../src/model/officialR2';
import { baselineInputs, simulate } from '../src/model/simulate';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const wb = XLSX.readFile('data/official/TFC_Official_R2.xlsx');
type Cell = string | number | boolean | null;
const rows = (name: string): Cell[][] => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[name], { header: 1, raw: true, defval: null, blankrows: false });
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const d = off as unknown as Round0Data;
const start = officialR2StartInputs(d, r2j as unknown as OfficialR2Data, r1j as unknown as OfficialR1Results);

describe('Giới hạn ô SC = khoảng game (Round 2)', () => {
  const note = rows('GHI_CHU_i_SC');
  const range = (screen: string, field: string) => {
    const r = note.find((x) => str(x[0]) === screen && str(x[1]) === field);
    const m = /Tối thiểu (\d+(?:\.\d+)?), tối đa (\d+(?:\.\d+)?)/i.exec(str(r?.[2]));
    if (!m) throw new Error(`thiếu khoảng ${screen} / ${field}`);
    return [Number(m[1]), Number(m[2])];
  };
  it.each([
    ['component', 'Safety stock (weeks)', 'safetyStockWeeks'],
    ['component', 'Lot size (weeks)', 'lotSizeWeeks'],
    ['production', 'Frozen period of production (weeks)', 'frozenPeriodWeeks'],
    ['product', 'Production interval (days)', 'productionIntervalDays'],
    ['product', 'Safety stock (weeks)', 'safetyStockWeeks'],
  ] as const)('%s · %s', (screen, field, key) => {
    const [lo, hi] = range(screen, field);
    expect([SC_LIMITS[key].min, SC_LIMITS[key].max]).toEqual([lo, hi]);
  });

  it('thử nhập trên game: chặn / lưu được đúng như web', () => {
    const lim = { 'Production interval': SC_LIMITS.productionIntervalDays, 'Safety stock': SC_LIMITS.safetyStockWeeks, 'Lot size': SC_LIMITS.lotSizeWeeks, 'Frozen period': SC_LIMITS.frozenPeriodWeeks };
    let n = 0;
    for (const r of rows('R2_SC_thu_o_nhap')) {
      const field = str(r[1]), kq = str(r[4]);
      const key = (Object.keys(lim) as (keyof typeof lim)[]).find((k) => field.startsWith(k));
      if (!key || typeof r[3] !== 'number' || !/^(Lưu được|Bị chặn)/.test(kq)) continue;
      expect(checkNumber(r[3], lim[key]) === null, `${field} = ${r[3]}: game "${kq}"`).toBe(/^Lưu được/.test(kq));
      n++;
    }
    expect(n).toBeGreaterThanOrEqual(15);
  });

  it('bộ R2 đang nhập và baseline R0 nằm trong khoảng game', () => {
    expect(validateDept('sc', start.sc)).toEqual([]);
    expect(validateDept('sc', baselineInputs(d).sc)).toEqual([]);
  });
});

describe('Niêm yết R2: Laranja Grande, Dose (NCC R0 đội đã bỏ ở R1)', () => {
  const market = rows('R2_Pur_market');
  const h = market.findIndex((x) => str(x[0]) === 'Nguyên liệu');
  const col = (re: RegExp) => market[h].findIndex((x) => re.test(str(x)));
  const changed = market.slice(h + 1).filter((x) => /^CÓ/.test(str(x[col(/^Khác Round 1\?$/)])) && !/^Có(\s|$)/i.test(str(x[col(/^Đang dùng\?$/)])));

  it('listingRound2 = đúng các dòng R2_Pur_market đổi so với R1 mà đội không dùng', () => {
    const L = d.purchasing.listingRound2!;
    expect(L.map((x) => x.supplier)).toEqual(changed.map((x) => str(x[col(/^NCC$/)])));
    expect(L.map((x) => x.supplier).sort()).toEqual(['Dose', 'Laranja Grande']);
    for (const r of changed) {
      const x = L.find((y) => y.supplier === str(r[col(/^NCC$/)]))!;
      expect(x.contractIndex).toBe(r[col(/^Contract index$/)]);
      expect(x.quality).toBe(str(r[col(/^Quality$/)]));
      expect(x.tradeUnit).toBe(str(r[col(/^Trade unit$/)]));
      expect(x.transport).toBe(str(r[col(/^Transport mode$/)]));
      expect(x.paymentTermWeeks).toBe(r[col(/^Payment term/)]);
      expect(x.deliveryWindow).toBe(str(r[col(/^Delivery window$/)]));
      expect(x.agreedReliability).toBe(r[col(/^Agreed delivery reliability/)]);
      expect(x.inUse).toBe(false);
    }
  });

  it.each([['Orange', 'Laranja Grande', 0.982], ['Vitamin C', 'Dose', 1.1902]] as const)('chọn lại %s · %s → CI bảng = CI niêm yết R2', (c, sup, ci) => {
    const i = structuredClone(start);
    i.purchasing.suppliers[c] = sup;
    i.purchasing.terms[c] = listingTerms(d, c, sup);
    const a = activeSupplier(i, d, c);
    expect(a.quality).toBe('Poor');
    expect(a.tradeUnit).toBe('Tank');
    expect(a.contractIndex).toBeCloseTo(ci, 4);
    expect(Number.isFinite(simulate(i, d).finance.roi)).toBe(true);
  });

  it('hợp đồng R0 (baseline) không đổi: defaultTerms vẫn là điều kiện R0', () => {
    expect(defaultTerms(d, 'Orange', 'Laranja Grande').quality).toBe('High');
    expect(defaultTerms(d, 'Vitamin C', 'Dose').quality).toBe('Middle');
    expect(simulate(baselineInputs(d), d).finance.roi).toBeCloseTo(-0.2414, 4);
  });
});
