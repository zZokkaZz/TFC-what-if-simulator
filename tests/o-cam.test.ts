// 24/12: soát mọi ô trên web sau khi "Nạp R3 đang nhập". Ba loại lỗi làm ROI "tụt oan" hoặc đứng im, khóa lại bằng test:
//  1. mất bảng giá (khuyến mãi đổi cùng horizon; hứa giao < 85%; reliability ngoài khoảng đo) → rơi về CI Round 0 / niêm yết;
//  2. ô câm: số Round 2 nạp sẵn (CI, reliability) đè lên → đổi điều khoản mà ROI không nhúc nhích;
//  3. không quay lại được: đổi NCC / forecast rồi chọn lại mức cũ mà ROI khác lúc đầu.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import r3j from '../src/data/official/round3.json';
import type { ComponentKey, Round0Data, SkuKey } from '../src/data/types';
import type { OfficialR3Data } from '../src/data/officialR3Types';
import type { Inputs, PurchasingTerms, SalesCustomerTerms } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { COMPONENTS, editTerms, NEGO_KEYS, observedTerms, reliabilityShift, termsForSupplier } from '../src/model/purchasing';
import { editCustomer } from '../src/model/sales';
import { forecastLevels, gameForecastPctR3 } from '../src/model/officialR2';
import { purCiFromTable, purCiR3 } from '../src/model/ciLookup';
import { defaultTerms } from '../src/model/purchasing';
import { expectedLots } from '../src/model/ops';
import { COEFFS } from '../src/model/assumptions';
import { SALES_FORECAST } from '../src/sync/limits';
import { START } from '../scripts/do-phuong-an-r3';
import { build } from '../scripts/bo-cong-cu-r3';

const d = off as unknown as Round0Data, r3 = r3j as unknown as OfficialR3Data;
const CUST = ['Super', 'Convi', 'SAVE'] as const;
const run = (f: (i: Inputs) => void = () => {}) => { const i = structuredClone(START); f(i); return simulate(i, d); };
const base = run(), roi = (r: typeof base) => r.finance.roi * 100;
const cu = (r: typeof base, c: string) => r.sales.customers.find((x) => x.customer === c)!;
const co = (r: typeof base, c: string) => r.purchasing.components.find((x) => x.key === c)!;
/** Sửa ô như web làm */
const pur = (i: Inputs, c: ComponentKey, patch: Partial<PurchasingTerms>) => { i.purchasing.terms[c] = editTerms(d, c, i.purchasing.suppliers[c], i.purchasing.terms[c], patch); };
const sal = (i: Inputs, c: string, patch: Partial<SalesCustomerTerms>) => { i.sales.customers[c] = editCustomer(i.sales.customers[c], patch); };

describe('không mất bảng giá', () => {
  const grid = d.newOptionsR3!.promotionCi;
  it('đủ 12 cặp khuyến mãi × horizon mỗi khách, mỗi số = đúng một dòng game đã đo', () => {
    for (const c of CUST) {
      const k = r3.sales.contracts.find((x) => x.customer === c)!, rows = r3.sales.negotiate.filter((x) => x.customer === c);
      let n = 0;
      for (const [pr, hs] of Object.entries(grid[c])) for (const [hz, ci] of Object.entries(hs)) {
        const hit = rows.find((x) => x.item === 'Tổ hợp' && x.tried === `Promotional pressure ${pr} + Promotion horizon ${hz}`)
          ?? (hz === k.promotionHorizon ? rows.find((x) => x.item === 'Promotional pressure' && x.tried === pr) : undefined)
          ?? (pr === k.promotionalPressure ? rows.find((x) => x.item === 'Promotion horizon' && x.tried === hz) : undefined);
        expect(ci, `${c} ${pr} ${hz}`).toBe(hit!.ci); n++;
      }
      expect(n).toBe(12);
    }
  });
  it('web ra đúng CI game ở cả 36 cặp, không cặp nào rơi về CI Round 0', () => {
    for (const c of CUST) for (const [pr, hs] of Object.entries(grid[c])) for (const [hz, ci] of Object.entries(hs)) {
      const x = cu(run((i) => sal(i, c, { promotionalPressure: pr, promotionHorizon: hz })), c);
      expect(x.ciStale, `${c} ${pr} ${hz}`).toBe(false); expect(Math.abs(x.contractIndex - ci), `${c} ${pr} ${hz}`).toBeLessThan(2.5e-4);
    }
  });
  it('hứa giao 75–100%: không còn bậc nhảy ở 84 → 85% (trước: 5–18 điểm ROI)', () => {
    for (const c of CUST) {
      const y = Array.from({ length: 26 }, (_, k) => roi(run((i) => sal(i, c, { serviceLevel: 0.75 + k / 100 }))));
      const buoc = y.slice(1).map((v, k) => v - y[k]); // buoc[9] = 84 → 85
      expect(Math.abs(buoc[9] - (buoc[8] + buoc[10]) / 2), c).toBeLessThan(1.5);
    }
  });
  it('reliability cam kết 50–98%: hạ cam kết không bao giờ làm giá ĐẮT hơn, không bậc nhảy, không rơi về niêm yết', () => {
    for (const c of COMPONENTS) {
      const s = START.purchasing.suppliers[c], t0 = START.purchasing.terms[c];
      let truoc = Infinity;
      for (let v = 98; v >= 50; v--) {
        const x = co(run((i) => pur(i, c, { agreedReliability: v / 100 })), c), bang = purCiR3(c, s, { ...t0, agreedReliability: v / 100 }, defaultTerms(d, c, s), d)!;
        expect(x.contractIndex, `${c} ${v}%`).toBeLessThanOrEqual(truoc + 1e-9);
        if (truoc < Infinity) expect(truoc - x.contractIndex, `${c} ${v}%`).toBeLessThan(0.0105); // game: bước lớn nhất 0,009 (niêm yết − 9 → − 8 điểm)
        truoc = x.contractIndex;
        expect(x.contractIndex, `${c} ${v}%`).toBeCloseTo(bang.ci, 9); expect(x.ciStale || x.ciNearestReliability !== null, `${c} ${v}%`).toBe(false);
      }
    }
  });
});

describe('không còn ô câm sau khi nạp R3', () => {
  it('CI bảng = CI game đang hiện ở cả 5 NCC (nên bỏ CI đã nạp là không mất gì)', () => {
    for (const c of COMPONENTS) expect(purCiFromTable(c, START.purchasing.suppliers[c], START.purchasing.terms[c], defaultTerms(d, c, START.purchasing.suppliers[c]), d)).toBeCloseTo(START.purchasing.terms[c].ciGame!, 9);
  });
  it('đổi một ô đàm phán → CI đi đúng bảng Negotiate; số game cũ không đè lên', () => {
    for (const n of d.purchasing.negotiation) {
      const c = n.component as ComponentKey, s = START.purchasing.suppliers[c], t0 = START.purchasing.terms[c];
      const thu: Partial<PurchasingTerms>[] = [{ paymentTermWeeks: 4 }, ...(n.qualities ?? []).map((quality) => ({ quality })), ...(n.deliveryWindows ?? []).map((deliveryWindow) => ({ deliveryWindow })), ...(n.tradeUnits ?? []).map((tradeUnit) => ({ tradeUnit }))];
      for (const p of thu) {
        const x = co(run((i) => pur(i, c, p)), c), bang = purCiFromTable(c, s, { ...t0, ...p }, defaultTerms(d, c, s), d);
        expect(bang, `${c} ${JSON.stringify(p)}`).not.toBeNull(); expect(x.contractIndex, `${c} ${JSON.stringify(p)}`).toBeCloseTo(bang!, 9);
      }
    }
  });
  it('Orange 85 → 83: CI 0,9171 đúng số game đo, reliability dời theo cam kết và ghi rõ là ước lượng', () => {
    const o = observedTerms(d, 'Orange', 'Squeeze')!, x = co(run((i) => pur(i, 'Orange', { agreedReliability: 0.83 })), 'Orange');
    expect(x.contractIndex).toBeCloseTo(0.9171, 4);
    expect(x.reliability).toBeCloseTo(o.reliabilityActual! + reliabilityShift(0.83 - o.agreedReliability), 9);
    expect([x.reliabilityBasis, x.gameStale?.ci, x.gameStale?.reliability]).toEqual(['estimate', o.ciGame, o.reliabilityActual]);
  });
  it('đổi quality: hàng loại dời theo mức thường gặp của 6 vòng; quality thấp hơn không bao giờ ÍT hàng loại hơn (hàng loại vẫn phải trả tiền)', () => {
    for (const c of COMPONENTS) {
      const t0 = START.purchasing.terms[c], q = ['High', 'Middle', 'Poor'], x = q.map((quality) => co(run((i) => pur(i, c, { quality })), c)), j = q.indexOf(t0.quality);
      expect(x[j].rejection, c).toBe(t0.rejectionActual); expect(x[j].rejectionBasis, c).toBe('game');
      for (const k of [0, 1]) expect(x[k + 1].rejection, `${c} ${q[k]} → ${q[k + 1]}`).toBeGreaterThan(x[k].rejection);
      x.forEach((y, k) => { if (k !== j) expect(y.rejectionBasis, `${c} ${q[k]}`).toBe('estimate'); });
    }
    // Trước khi có bảng này web báo Orange Poor LỢI 0,68 điểm: giá rẻ 4,4% mà hàng loại đứng yên 0,9%
    expect(roi(run((i) => pur(i, 'Orange', { quality: 'Poor' }))) - roi(base)).toBeLessThan(-0.3);
  });
  it('nhiều lần sửa: 85 → 80 → 83 = 85 → 83; sửa về đúng hợp đồng cũ → đúng kết quả cũ', () => {
    const a = run((i) => { pur(i, 'Orange', { agreedReliability: 0.8 }); pur(i, 'Orange', { agreedReliability: 0.83 }); }), b = run((i) => pur(i, 'Orange', { agreedReliability: 0.83 }));
    expect(a.finance.roi).toBe(b.finance.roi);
    for (const c of COMPONENTS) for (const k of NEGO_KEYS) {
      const cu0 = START.purchasing.terms[c][k], khac = k === 'agreedReliability' ? 0.93 : k === 'paymentTermWeeks' ? 3 : 'x';
      if (khac === 'x') continue;
      const r = run((i) => { pur(i, c, { [k]: khac }); pur(i, c, { [k]: cu0 }); });
      expect(r.finance.roi, `${c} ${k}`).toBe(base.finance.roi); expect(co(r, c).gameStale).toBeNull();
    }
  });
  it('CI đội tự gõ là số của điều khoản cũ: đổi điều khoản thì bỏ, NCC lẫn khách', () => {
    const t = editTerms(d, 'Orange', 'Squeeze', { ...START.purchasing.terms.Orange, ciGame: 0.95 }, { agreedReliability: 0.83 });
    expect(t.ciGame).toBeNull();
    expect(editTerms(d, 'Orange', 'Squeeze', START.purchasing.terms.Orange, { ciGame: 0.9 }).ciGame).toBe(0.9);
    const s = { ...START.sales.customers.SAVE, ciGame: 1.01 };
    expect(editCustomer(s, { serviceLevel: 0.97 }).ciGame).toBeNull(); expect(editCustomer(s, { serviceLevel: s.serviceLevel }).ciGame).toBe(1.01); expect(editCustomer(s, { ciGame: 1.02 }).ciGame).toBe(1.02);
  });
});

describe('đổi rồi trả về thì ROI về đúng số cũ', () => {
  it('thử NCC khác rồi chọn lại NCC đang có hợp đồng', () => {
    for (const c of COMPONENTS) for (const m of d.purchasing.market.filter((x) => x.component === c && x.supplier !== START.purchasing.suppliers[c])) {
      const r = run((i) => { for (const s of [m.supplier, START.purchasing.suppliers[c]]) { i.purchasing.suppliers[c] = s; i.purchasing.terms[c] = termsForSupplier(d, c, s); } });
      expect(r.finance.roi, `${c} ${m.supplier}`).toBe(base.finance.roi);
    }
  });
  it('forecast: đúng bước 5% của game Round 3, mức đang nhập (0%) luôn có trong danh sách', () => {
    for (const sku of Object.keys(START.sales.forecastPct) as SkuKey[]) {
      const ls = forecastLevels(d, sku, SALES_FORECAST);
      for (const l of ls) { expect(Math.abs(l.game * 20 - Math.round(l.game * 20))).toBeLessThan(1e-9); expect(gameForecastPctR3(d, sku, l.web)!).toBeCloseTo(l.game, 9); expect(Number(String(l.web))).toBe(l.web); }
      expect(ls.find((l) => l.game === 0)!.web, sku).toBe(START.sales.forecastPct[sku]);
      expect(ls[0].game).toBe(-1);
    }
  });
});

it('gõ bộ 13 ô và 9 ô như người dùng trên web = đúng số của bộ công cụ chấm', () => {
  for (const f of ['R3_chot_moi', 'R3_chot_cuoi']) {
    const p = JSON.parse(readFileSync(`notes/${f}.json`, 'utf8')) as Record<string, any>;
    const r = run((i) => {
      for (const [k, v] of Object.entries(p)) {
        const s = k.split('.');
        if (k === 'sales.uuTien') { i.sales.shortageRule = 'Customer priority'; i.sales.customerPriority = v.split('>'); }
        else if (s[0] === 'sales') sal(i, s[2], { [s[3]]: v });
        else if (s[0] === 'purchasing') pur(i, s[2] as ComponentKey, { agreedReliability: v });
        else if (s[0] === 'sc') (i.sc.products[s[2] as SkuKey] as any)[s[3]] = v;
        else (i.ops as any)[s[1]] = v;
      }
    });
    expect(roi(r), f).toBeCloseTo(simulate(build(p), d).finance.roi * 100, 6);
  }
});

describe('đổi máy trộn: không còn lợi giả', () => {
  const mix = (m: string, days: number) => run((i) => { i.ops.mixer = m; i.sc.products['C-power PET'].productionIntervalDays = days; });
  it('số mẻ trung bình: cỡ lô dao động thì đứng đúng mép 4 mẻ vẫn tốn hơn 4 mẻ; không dao động = làm tròn lên; không bao giờ dưới 1 mẻ', () => {
    expect(expectedLots(80000, 20000, 0)).toBe(4); expect(expectedLots(80000, 20000, 0.15)).toBeGreaterThan(4.4); expect(expectedLots(80000, 20000, 0.15)).toBeLessThan(4.6);
    expect(expectedLots(5000, 12000, 0.15)).toBeCloseTo(1, 6); expect(expectedLots(0, 12000, 0.15)).toBe(0);
    let truoc = 0; for (let x = 1000; x <= 120000; x += 500) { const n = expectedLots(x, 12000, 0.15); expect(n).toBeGreaterThanOrEqual(truoc - 1e-9); expect(n).toBeGreaterThanOrEqual(1); expect(n - truoc).toBeLessThan(x > 1000 ? 0.4 : 2); truoc = n; }
  });
  it('MegaChurn (mẻ ≥ 15.000 L) với C-power PET 3–10 ngày: chờ đủ một mẻ nên ra cùng một kết quả; giao không hơn chu kỳ thật', () => {
    const x = [3, 5, 8, 10].map((n) => mix('MegaChurn 20', n)), that = x[0].ops.production.find((p) => p.sku === 'C-power PET')!;
    expect(that.intervalDays).toBeGreaterThan(10);
    for (const r of x) { expect(r.ops.production.find((p) => p.sku === 'C-power PET')!.intervalDays).toBe(that.intervalDays); expect(Math.abs(roi(r) - roi(x[0]))).toBeLessThan(0.1); }
    const cu = mix(START.ops.mixer, that.intervalDays).neo!.products['C-power PET']!.orderLines; expect(Math.abs(x[0].neo!.products['C-power PET']!.orderLines - cu)).toBeLessThan(0.01);
  });
  it('máy trộn đang dùng: chu kỳ giữ đúng ô đã nhập (không đụng vào bộ đang nhập)', () => {
    for (const p of base.ops.production) expect(p.intervalDays).toBe(START.sc.products[p.sku].productionIntervalDays);
  });
});

describe('frozen period: công tắc thử, mặc định tắt', () => {
  const chay = (f: number, bat: number) => { const cu = COEFFS.frozenEffectR2.value; (COEFFS.frozenEffectR2 as { value: number }).value = bat; try { return run((i) => { i.sc.frozenPeriodWeeks = f; }); } finally { (COEFFS.frozenEffectR2 as { value: number }).value = cu; } };
  it('tắt: đổi ô không đổi số nào (web ghi rõ "chưa mô hình"); bật mà để 3 tuần cũng không đổi số nào', () => {
    expect(COEFFS.frozenEffectR2.value).toBe(0);
    for (const f of [1, 2, 4, 6]) expect(roi(chay(f, 0))).toBe(roi(base));
    expect(roi(chay(3, 1))).toBe(roi(base));
  });
  it('bật: ngắn hơn → giao tốt hơn nhưng nguyên liệu nhập xa thiếu nhiều hơn; dài hơn → ngược lại; bao bì (lead time 1 tuần) không đổi', () => {
    const r2 = chay(2, 1), r4 = chay(4, 1), ng = (r: typeof base, c: string) => r.sc.components.find((x) => x.key === c)!.availability;
    for (const c of CUST) { expect(cu(r2, c).slOrderLines, c).toBeGreaterThan(cu(base, c).slOrderLines); expect(cu(r4, c).slOrderLines, c).toBeLessThan(cu(base, c).slOrderLines); }
    for (const c of ['Orange', 'Mango', 'Vitamin C']) { expect(ng(r2, c), c).toBeLessThan(ng(base, c)); expect(ng(r4, c), c).toBeGreaterThan(ng(base, c)); }
    for (const c of ['Pack', 'PET']) expect(Math.abs(ng(r2, c) - ng(base, c)), c).toBeLessThan(1e-5);
  });
});
