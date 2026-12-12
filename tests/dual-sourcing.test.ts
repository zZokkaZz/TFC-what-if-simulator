// Round 2 chính thức: dual sourcing (Purchasing). Luật đọc từ data/official/TFC_Official_R2.xlsx (R2_Pur_moi);
// độ lớn availability / số đơn NCC phụ là ƯỚC LƯỢNG (COEFFS.dualSourcingCoverage, ASSUMPTIONS mục 49).
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import off from '../src/data/official/round0.json';
import trial from '../src/data/round0.json';
import r2j from '../src/data/official/round2.json';
import r1j from '../src/data/official/round1_results.json';
import type { ComponentKey, Round0Data } from '../src/data/types';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Inputs } from '../src/model/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { officialR2StartInputs } from '../src/model/officialR2';
import { secondarySupplier } from '../src/model/purchasing';
import { crossWarnings } from '../src/model/warnings';
import { merge } from '../src/sync/sanitize';
import { PUR_DUAL_COMPONENTS, validateDept } from '../src/sync/limits';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const wb = XLSX.readFile('data/official/TFC_Official_R2.xlsx');
type Cell = string | number | boolean | null;
const rows = (n: string) => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[n], { header: 1, raw: true, defval: null, blankrows: false });
const d = off as unknown as Round0Data;
const start = officialR2StartInputs(d, r2j as unknown as OfficialR2Data, r1j as unknown as OfficialR1Results);
const base = simulate(start, d);
const withSec = (sec: Partial<Record<ComponentKey, string>>, patch?: (x: Inputs) => void) => {
  const x = structuredClone(start); x.purchasing.secondary = sec; patch?.(x); return x;
};
const lowVitC = (x: Inputs) => { x.sc.components['Vitamin C'].safetyStockWeeks = 0.5; };
const finite = (o: unknown): boolean => typeof o === 'number' ? Number.isFinite(o) : o && typeof o === 'object' ? Object.values(o).every(finite) : true;

describe('Dual sourcing — luật đọc từ file R2', () => {
  it('NL, số NCC phụ tối đa, phí / năm = dòng "Dual sourcing" tab R2_Pur_moi', () => {
    const t = rows('R2_Pur_moi');
    const h = t.findIndex((r) => /^Mục$/.test(String(r[0] ?? '')));
    const head = t[h].map((x) => String(x ?? ''));
    const row = t.slice(h + 1).find((r) => /^Dual sourcing/i.test(String(r[0] ?? '')))!;
    const choice = String(row[head.indexOf('Lựa chọn')]), cost = String(row[head.indexOf('Chi phí')]);
    const ds = d.purchasing.dualSourcing!;
    expect(choice.startsWith(`${ds.components.join(', ')}: mỗi nguyên liệu tối đa ${ds.maxPerComponent} NCC phụ`)).toBe(true);
    expect(cost.replace(/[,.]/g, '')).toContain(`€${ds.feePerYear}`);
    expect([...PUR_DUAL_COMPONENTS]).toEqual(ds.components);
  });
  it('dữ liệu trial (chưa có R2) → không có dual sourcing, chọn NCC phụ không đổi gì', () => {
    const t = trial as unknown as Round0Data;
    expect(t.purchasing.dualSourcing).toBeUndefined();
    const x = baselineInputs(t); x.purchasing.secondary = { 'Vitamin C': t.purchasing.market.find((m) => m.component === 'Vitamin C' && m.supplier !== x.purchasing.suppliers['Vitamin C'])!.supplier };
    expect(simulate(x, t).finance.roi).toBeCloseTo(simulate(baselineInputs(t), t).finance.roi, 12);
  });
});

describe('Dual sourcing — model', () => {
  it('không có NCC phụ: ROI bộ R2 giữ nguyên, baseline R0 giữ nguyên', () => {
    expect(base.finance.roi * 100).toBeCloseTo(22.39, 1);
    expect(simulate(baselineInputs(d), d).finance.roi * 100).toBeCloseTo(-24.14, 1);
    expect(base.purchasing.dualSourcingFee).toBe(0);
    expect(base.finance.rows.some((r) => r.id === 'dualSourcing')).toBe(false);
  });
  it('phí = €/năm [game] × ½ cho mỗi NCC phụ, là dòng Indirect mới; trả cả khi không đặt đơn', () => {
    const fee = d.purchasing.dualSourcing!.feePerYear / 2;
    const r1 = simulate(withSec({ Mango: 'Fruta del Sol' }), d);
    expect(r1.purchasing.dualSourcingFee).toBe(fee);
    const row = r1.finance.rows.find((r) => r.id === 'dualSourcing')!;
    expect(row.value).toBe(fee);
    expect(row.isNew).toBe(true);
    expect(/^Indirect/.test(row.group)).toBe(true);
    const r3 = simulate(withSec({ Orange: 'Laranja Grande', Mango: 'Fruta del Sol', 'Vitamin C': 'Caro' }), d);
    expect(r3.purchasing.dualSourcingFee).toBe(3 * fee);
  });
  it('NCC phụ không hợp lệ bị bỏ qua: trùng NCC chính, NL bao bì, tên lạ', () => {
    expect(secondarySupplier(withSec({ 'Vitamin C': start.purchasing.suppliers['Vitamin C'] }), d, 'Vitamin C')).toBeNull();
    expect(secondarySupplier(withSec({ PET: d.purchasing.market.find((m) => m.component === 'PET')!.supplier }), d, 'PET')).toBeNull();
    expect(secondarySupplier(withSec({ Orange: 'Không có NCC này' }), d, 'Orange')).toBeNull();
    expect(simulate(withSec({ PET: 'x' } as never), d).finance.roi).toBeCloseTo(base.finance.roi, 12);
  });
  it('NCC phụ dùng điều kiện niêm yết (Dose: niêm yết R2)', () => {
    const s = secondarySupplier(withSec({ 'Vitamin C': 'Dose' }), d, 'Vitamin C')!;
    const r2 = d.purchasing.listingRound2!.find((x) => x.supplier === 'Dose')!;
    expect(s.quality).toBe(r2.quality);
    expect(s.tradeUnit).toBe(r2.tradeUnit);
    expect(s.contractIndex).toBeCloseTo(r2.contractIndex, 4);
  });
  it('Vitamin C SS thấp: NCC phụ NHANH (Caro, 5 ngày) nâng availability, NCC phụ chậm không nâng', () => {
    const one = simulate(withSec({}, lowVitC), d);
    const fast = simulate(withSec({ 'Vitamin C': 'Caro' }, lowVitC), d);
    const slow = simulate(withSec({ 'Vitamin C': 'Pop C' }, lowVitC), d);
    const av = (r: typeof one) => r.sc.components.find((x) => x.key === 'Vitamin C')!.availability;
    expect(av(fast)).toBeGreaterThan(av(one) + 0.02);
    expect(av(slow)).toBeCloseTo(av(one), 6);
    // availability "nếu 1 NCC" ≈ kịch bản không có NCC phụ (lệch nhỏ do vòng sản xuất bù hàng hủy đổi sản lượng)
    expect(fast.ops.scLink.availabilitySingle['Vitamin C']).toBeCloseTo(av(one), 3);
    // SL TP C-power ↑ khi availability ↑
    const sl = (r: typeof one) => r.sc.products.find((x) => x.sku === 'C-power 1L')!.slPiecesEst;
    expect(sl(fast)).toBeGreaterThan(sl(one));
  });
  it('đơn NCC phụ: vào Purchase value của NL, vào Inbound order lines; tổng lượng mua không đổi', () => {
    const one = simulate(withSec({}, lowVitC), d);
    const r = simulate(withSec({ 'Vitamin C': 'Caro' }, lowVitC), d);
    const pc = r.purchasing.components.find((x) => x.key === 'Vitamin C')!, pc1 = one.purchasing.components.find((x) => x.key === 'Vitamin C')!;
    const s2 = pc.secondary!;
    expect(s2.ordersPerRound).toBeGreaterThan(0.5);
    expect(s2.share).toBeCloseTo(s2.ordersPerRound / 26, 9);
    expect(s2.purchaseValue).toBeCloseTo(s2.goodsValue + s2.transportCost, 6);
    // tổng lượng mua ≈ không đổi (đơn phụ thay một phần đơn chính; lệch < 0,5% do sản lượng đổi theo SL / hàng hủy)
    expect(Math.abs(pc.amountPurchased / pc1.amountPurchased - 1)).toBeLessThan(0.005);
    expect(r.purchasing.inboundOrderLines).toBeGreaterThan(one.purchasing.inboundOrderLines);
    expect(finite(r)).toBe(true);
  });
  it('bộ R2 hiện tại (SS Vitamin C 4,4 tuần): NCC phụ gần như không tăng availability → ROI giảm ≈ phí', () => {
    const r = simulate(withSec({ 'Vitamin C': 'Caro' }), d);
    const dRoi = r.finance.roi - base.finance.roi;
    expect(dRoi).toBeLessThan(0);
    expect(Math.abs(r.finance.operatingProfit - base.finance.operatingProfit + 20000)).toBeLessThan(2000);
    const w = crossWarnings(d, start, withSec({ 'Vitamin C': 'Caro' }), r, base).find((x) => x.id === 'r2-dual')!;
    expect(w.severity).toBe('warn');
    expect(w.title).toContain('gần như không tăng');
  });
});

describe('Dual sourcing — đồng bộ', () => {
  it('merge giữ NCC phụ; validateDept chặn NL bao bì, trùng NCC chính', () => {
    const x = withSec({ 'Vitamin C': 'Caro' });
    const m = merge(baselineInputs(d).purchasing, JSON.parse(JSON.stringify(x.purchasing)));
    expect(m.secondary).toEqual({ 'Vitamin C': 'Caro' });
    expect(validateDept('purchasing', x.purchasing)).toEqual([]);
    expect(validateDept('purchasing', { ...x.purchasing, secondary: { PET: 'Caro' } }).length).toBeGreaterThan(0);
    expect(validateDept('purchasing', { ...x.purchasing, secondary: { 'Vitamin C': x.purchasing.suppliers['Vitamin C'] } }).length).toBeGreaterThan(0);
    // bản cũ (không có trường secondary) vẫn hợp lệ, merge ra {}
    const { secondary: _drop, ...old } = x.purchasing;
    expect(validateDept('purchasing', old)).toEqual([]);
    expect(merge(baselineInputs(d).purchasing, JSON.parse(JSON.stringify(old))).secondary).toEqual({});
  });
});
