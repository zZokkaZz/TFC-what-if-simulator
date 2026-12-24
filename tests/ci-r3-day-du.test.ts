// 24/12: MỌI dòng CI đội đo ở Round 3 (R3_Sales_negotiate, R3_Pur_negotiate) phải ra đúng khi gõ ô đó trên web, và đường giá chung theo
// reliability phải khớp cả số Round 2 chưa từng dùng để dựng nó. Trước đó web thiếu 24 mức hứa (75–84%) và 106 mức reliability:
// NCC khác ở cam kết 100% ra giá rẻ giả (0,96–1,27 thay vì 2,8–3,3), mức lẻ của 5 NCC đang dùng lệch tới 0,0034.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import off from '../src/data/official/round0.json';
import r3j from '../src/data/official/round3.json';
import type { ComponentKey, Round0Data } from '../src/data/types';
import type { OfficialR3Data } from '../src/data/officialR3Types';
import type { PurchasingTerms, SalesCustomerTerms } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { activeSupplier, defaultTerms, editTerms, listingTerms, termsForSupplier } from '../src/model/purchasing';
import { editCustomer } from '../src/model/sales';
import { purCiFromTable, purCiR3 } from '../src/model/ciLookup';
import { START } from '../scripts/do-phuong-an-r3';

const d = off as unknown as Round0Data, r3 = r3j as unknown as OfficialR3Data;
const pc = (v: string) => (+v > 1.001 ? +v / 100 : +v), gio = (s: string) => `${s.match(/\d{1,2}/)![0]}.00`;
const F: [string, (v: string) => Partial<SalesCustomerTerms>][] = [
  ['Service level (%)', (v) => ({ serviceLevel: pc(v) })], ['SL', (v) => ({ serviceLevel: pc(v) })], ['Shelf life (%)', (v) => ({ shelfLife: pc(v) })], ['Shelf life', (v) => ({ shelfLife: pc(v) })],
  ['Payment term (weeks)', (v) => ({ paymentTermWeeks: +v })], ['Payment term', (v) => ({ paymentTermWeeks: +v })], ['Trade unit', (v) => ({ tradeUnit: v })],
  ['Promotional pressure', (v) => ({ promotionalPressure: v })], ['Promotion horizon', (v) => ({ promotionHorizon: v })], ['Order deadline', (v) => ({ orderDeadline: gio(v) })], ['VMI', (v) => ({ vmi: v === 'bật' })],
];
const salPatch = (item: string, tried: string): Partial<SalesCustomerTerms> => {
  if (item !== 'Tổ hợp') return F.find(([k]) => k === item)![1](tried);
  return Object.assign({}, ...tried.split(' + ').map((y) => { const [k, f] = F.find(([q]) => y.startsWith(`${q} `))!; return f(y.slice(k.length + 1).replace(/ pm$/, '')); }));
};

describe('mọi dòng CI đo ở Round 3 = web', () => {
  it('Sales: 255 dòng (từng ô + tổ hợp), lệch ≤ 0,0002, không dòng nào mất bảng giá', () => {
    let n = 0;
    for (const x of r3.sales.negotiate) {
      if (x.ci === null || x.item === 'gốc') continue;
      const i = structuredClone(START); i.sales.customers[x.customer] = editCustomer(i.sales.customers[x.customer], salPatch(x.item, String(x.tried)));
      const r = simulate(i, d).sales.customers.find((y) => y.customer === x.customer)!;
      expect(Math.abs(r.contractIndex - x.ci), `${x.customer} ${x.item} ${x.tried}: game ${x.ci}, web ${r.contractIndex}`).toBeLessThan(2.05e-4); expect(r.ciStale, `${x.customer} ${x.item} ${x.tried}`).toBe(false); n++;
    }
    expect(n).toBe(255);
  }, 60_000);
  it('Purchasing: 401 dòng của 22 NCC, kể cả cam kết 1% và 100%, lệch ≤ 0,0002', () => {
    const K: Record<string, keyof PurchasingTerms> = { Quality: 'quality', 'Agreed reliability': 'agreedReliability', 'Payment term': 'paymentTermWeeks', 'Delivery window': 'deliveryWindow', 'Trade unit': 'tradeUnit' };
    const val = (k: string, v: unknown) => (typeof v === 'string' && /^[\d.]+$/.test(v) ? (k === 'agreedReliability' ? pc(v) : Number(v)) : v);
    let n = 0;
    for (const x of r3.purchasing.negotiate) {
      if (x.ci === null || x.field === 'supplierDevelopment') continue;
      const c = x.component, i = structuredClone(START), p: Record<string, unknown> = {}; let vmi = x.field === 'vmi';
      if (i.purchasing.suppliers[c] !== x.supplier) { i.purchasing.suppliers[c] = x.supplier; i.purchasing.terms[c] = termsForSupplier(d, c, x.supplier); }
      if (/^CỘNG DỒN: /.test(x.change)) for (const y of x.change.replace('CỘNG DỒN: ', '').split(' + ')) { const [a, v] = y.split('='); if (a === 'VMI') vmi = v === 'bật'; else p[K[a]] = val(K[a], v); }
      else if (x.field && x.field !== 'vmi') p[x.field] = x.value;
      i.purchasing.terms[c] = editTerms(d, c, x.supplier, i.purchasing.terms[c], p as Partial<PurchasingTerms>); if (vmi) i.purchasing.vmi = { [c]: true };
      const a = activeSupplier(i, d, c);
      expect(Math.abs(a.contractIndex - x.ci), `${x.supplier} ${x.change}: game ${x.ci}, web ${a.contractIndex}`).toBeLessThan(2.05e-4); expect(a.ciStale, `${x.supplier} ${x.change}`).toBe(false); n++;
    }
    expect(n).toBe(401);
  }, 60_000);
});

describe('đường giá chung theo reliability cam kết', () => {
  const T = d.ciTables!, R = T.purchasingR3!, all = d.purchasing.market.map((m) => m.supplier);
  it('đủ mức nguyên từ sàn (niêm yết − 10 điểm) tới 99% cho 22 NCC; dưới sàn đứng giá; 100% nhảy ≈ +2 [game]', () => {
    expect(all.length).toBe(22);
    for (const m of d.purchasing.market) {
      const t = listingTerms(d, m.component, m.supplier), at = (v: number) => purCiR3(m.component, m.supplier, { ...t, agreedReliability: v }, defaultTerms(d, m.component, m.supplier), d)!.ci, san = m.agreedReliability - 0.1;
      expect(at(0.01), m.supplier).toBeCloseTo(at(Math.round(san * 100) / 100), 4); expect(at(0.5), m.supplier).toBeCloseTo(at(0.01), 4);
      expect(at(m.agreedReliability) - at(0.01), m.supplier).toBeCloseTo(0.05, 3);
      expect(at(1) - at(0.99), m.supplier).toBeGreaterThan(1.9);
      for (let v = Math.round(san * 100); v < 99; v++) expect(at((v + 1) / 100), `${m.supplier} ${v}`).toBeGreaterThanOrEqual(at(v / 100) - 1e-9);
    }
  });
  it('đối chứng: 7 tổ hợp đo ở ROUND 2 (không dùng để dựng đường) khớp ≤ 0,0005; bảng cũ thiếu 5, lệch 2 tới 0,0010', () => {
    const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
    const wb = XLSX.readFile('data/official/TFC_Official_R2.xlsx'), str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
    const rows = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets.R2_Pur_negotiate, { header: 1, raw: true, defval: null, blankrows: false });
    const RE = /mọi điều khoản như hợp đồng hiện tại \((\w+), payment (\d+), (\w+), (\d+)%, (.+)\)$/, thieu: string[] = [], lech: string[] = [];
    let n = 0;
    for (const r of rows) {
      const m = str(r[2]).match(RE), s = str(r[1]), mk = d.purchasing.market.find((x) => x.supplier === s);
      if (!m || !mk || typeof r[3] !== 'number') continue;
      const c = mk.component as ComponentKey, t: PurchasingTerms = { ...listingTerms(d, c, s), quality: m[1], paymentTermWeeks: Number(m[2]), tradeUnit: m[3], agreedReliability: Number(m[4]) / 100, deliveryWindow: m[5] };
      const moi = purCiR3(c, s, t, defaultTerms(d, c, s), d)!, cu = purCiFromTable(c, s, t, defaultTerms(d, c, s), d);
      expect(Math.abs(moi.ci - r[3]), `${s}: game ${r[3]}, web ${moi.ci}`).toBeLessThan(5.05e-4); n++;
      if (cu === null) thieu.push(s); else if (Math.abs(cu - r[3]) > 6e-4) lech.push(s);
    }
    expect(n).toBeGreaterThanOrEqual(7); expect(thieu.sort()).toEqual(['Domanga', "L'asco", 'Merk Pak', 'Mr. Mango', 'Rapid Pack']); expect(lech.sort()).toEqual(['AA Packs', 'Pété']);
  });
  it('mức chưa đo riêng thì ghi rõ là ước lượng; mức đã đo thì không', () => {
    const at = (c: ComponentKey, s: string, v: number) => { const i = structuredClone(START); i.purchasing.suppliers[c] = s; i.purchasing.terms[c] = editTerms(d, c, s, termsForSupplier(d, c, s), { agreedReliability: v }); return activeSupplier(i, d, c); };
    expect([at('Vitamin C', "L'asco", 0.9).ciCurve, at('Vitamin C', "L'asco", 0.9).ciBasis]).toEqual([true, 'estimate']);
    expect([at('Vitamin C', "L'asco", 0.99).ciCurve, at('Vitamin C', "L'asco", 0.99).ciBasis]).toEqual([false, 'table']);
    expect([at('Orange', 'Squeeze', 0.83).ciCurve, at('Orange', 'Squeeze', 0.84).ciCurve]).toEqual([false, false]);
    expect(R.filter((x) => !x.curve).length).toBeGreaterThan(100); expect(T.purchasing.some((x) => 'curve' in x)).toBe(false);
  });
});
