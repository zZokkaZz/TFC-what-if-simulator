// Bộ công cụ đưa cho AI khác (scripts/bo-cong-cu-r3.ts) phải chấm giống bộ dò trong repo và chặn ô ngoài mức.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { build, CASES, cham, chamNhanh, choiLai, datBien } from '../scripts/bo-cong-cu-r3';
import { d, gains, SKUS, START } from '../scripts/do-phuong-an-r3';
import { khoTP, lost, nguoiKhoTP, overflowScale, tronTP } from '../scripts/so-that-r3';
import { simulate } from '../src/model/simulate';
import r1 from '../src/data/official/round1_results.json';
import r2 from '../src/data/official/round2_results.json';
import { validateDept } from '../src/sync/limits';
import { before2412 } from './truoc2212';

const A = { 'sales.customers.SAVE.orderDeadline': '12.00', 'sc.products.Orange 1L.safetyStockWeeks': 2.8, 'purchasing.vmi.Orange': true, 'ops.outsourceFg': 'Conventional' };
describe('bộ công cụ R3', () => {
  it('không đổi ô nào = 0 ở mọi tình huống', () => { for (const g of cham({}).g) expect(g).toBeCloseTo(0, 9); });
  it('tình huống "web" = đúng model trên web (cùng số với bộ dò cũ); bản nhanh = bản đủ', () => {
    const i = structuredClone(START);
    for (const t of Object.values(i.sales.customers)) t.ciGame = null;
    i.sales.customers.SAVE.orderDeadline = '12.00'; i.sc.products['Orange 1L'].safetyStockWeeks = 2.8; i.purchasing.vmi = { Orange: true }; i.ops.outsourceFg = 'Conventional';
    const a = cham(A);
    expect(a.g[CASES.findIndex((c) => c.name === 'web')]).toBeCloseTo(gains(i)[0], 9);
    chamNhanh(A).g.forEach((g, n) => expect(g, CASES[n].name).toBeCloseTo(a.g[n], 6));
  });
  it('hạ cam kết NCC kéo reliability thực tế xuống, bỏ CI đã ghim; forecast 0% ở game = bộ gốc', () => {
    const t = build({ 'purchasing.agreedReliability.Orange': 0.83 }).purchasing.terms.Orange, t0 = START.purchasing.terms.Orange;
    expect(t.ciGame).toBeNull(); expect(t.reliabilityActual!).toBeLessThan(t0.reliabilityActual!);
    expect(build({ 'sales.forecastGame.Orange 1L': 0 }).sales.forecastPct).toEqual(START.sales.forecastPct);
  });
  it('chặn ô lạ, ô số thật (CI, reliability) và giá trị ngoài mức', () => {
    for (const p of [{ 'sales.customers.SAVE.ciGame': 1.2 }, { 'purchasing.terms.PET.reliabilityActual': 1 }, { 'ops.shifts': 9 }, { 'ops.mixer': 'x' }, { 'sc.products.C-power PET.safetyStockWeeks': 1 }, { 'purchasing.agreedReliability.Orange': 0.82 }]) expect(() => build(p as never), JSON.stringify(p)).toThrow();
  });
  it('cắt đệm Squeeze: bản nhanh = bản đủ, chạy trước hay sau cũng cùng số (lỗi bộ nhớ chung ChatGPT tìm ra)', () => {
    const p = { 'sc.components.Orange.safetyStockWeeks': 4.7, 'sales.customers.SAVE.orderDeadline': '12.00', 'sales.customers.SAVE.serviceLevel': 0.95, 'ops.outsourceFg': 'Conventional' };
    datBien(0.3); const nhanh = chamNhanh(p).g; datBien(0.3); const du = cham(p).g, nhanhSau = chamNhanh(p).g; // datBien xóa bộ nhớ
    du.forEach((g, n) => { expect(nhanh[n], CASES[n].name).toBeCloseTo(g, 6); expect(nhanhSau[n], CASES[n].name).toBeCloseTo(g, 6); });
  });
  it('thử khắc nghiệt: bộ đang nhập vẫn 0; tồn thấp hơn thì đệm Orange PET 1,5 gãy trước 1,7', () => {
    const chot = JSON.parse(readFileSync('notes/R3_pa5_chot.json', 'utf8')), mep = { ...chot, 'sc.products.Orange PET.safetyStockWeeks': 1.5 };
    datBien(0.7);
    try { cham({}).g.forEach((g) => expect(g).toBeCloseTo(0, 9)); expect(cham(chot).chac).toBeGreaterThan(cham(mep).chac + 1); } finally { datBien(0.3); }
  });
  it('bản cuối 9 ô = bộ hai bên chốt trừ VMI; web 32,15%', () => {
    const cuoi = JSON.parse(readFileSync('notes/R3_chot_cuoi.json', 'utf8')), chung = JSON.parse(readFileSync('notes/R3_pa5_chot.json', 'utf8'));
    expect({ ...cuoi, 'purchasing.vmi.Orange': true }).toEqual(chung);
    const inp = build(cuoi), r = before2412(() => simulate(inp, d)); // số web lúc chốt bộ 9 ô; web từ 24/12: tests/neo-r2.test.ts
    expect(inp.purchasing.vmi?.Orange ?? false).toBe(false);
    expect(r.finance.roi * 100).toBeCloseTo(32.15, 2);
  });
  it('3 phương án: không vi phạm giới hạn ô nhập, tăng ở cả hai vòng khi chơi lại', () => {
    for (const n of ['1_an_toan', '2_can_bang', '3_tan_cong', '4_thong_nhat', '5_chot']) {
      const p = JSON.parse(readFileSync(`notes/R3_pa${n}.json`, 'utf8')), i = build(p);
      expect((['ops', 'sc', 'purchasing', 'sales'] as const).flatMap((k) => validateDept(k, i[k])), n).toEqual([]);
      for (const x of choiLai(p)) expect(x.g, `${n} ${x.name}`).toBeGreaterThan(0);
    }
  });
});

describe('lớp số thật dựng lại đúng game R1, R2', () => {
  const G = { 1: r1, 2: r2 } as const, dong = (n: 1 | 2, label: string) => (G[n].finance as any[]).find((x) => x.label === label)[`r${n}`] as number;
  it('chính quyết định của vòng đó: không mất thêm hàng; cắt nhiều hơn thì mất nhiều hơn', () => {
    for (const n of [1, 2] as const) for (const s of SKUS) {
      const ss = (G[n].decisions.sc.products as any)[s].safetyStockWeeks;
      expect(lost(n, s, ss)).toBe(0); expect(lost(n, s, ss - 1.2)).toBeGreaterThanOrEqual(lost(n, s, ss - 0.6));
    }
  });
  it('cắt đệm sâu hơn không bao giờ hụt ít hơn (mọi mã, mọi bước 0,01 tuần)', () => {
    for (const n of [1, 2] as const) for (const s of SKUS) for (let k = 320, truoc = 0; k >= 20; k--) { const v = k / 100; const x = lost(n, s, v); expect(x, `R${n} ${s} ${v}`).toBeGreaterThanOrEqual(truoc - 1e-12); truoc = x; }
  });
  it('tiền kho thành phẩm = game; hệ số chỉnh tràn gần 1; tiền máy trộn lệch dưới 2%', () => {
    const mq = d.ops.mixers.find((m) => m.name === 'Fruitmix MQ')!;
    for (const n of [1, 2] as const) {
      const dec = G[n].decisions.sc.products as any, cap = G[n].warehouses.fg.capacity;
      expect(khoTP(n, dec, cap)).toBeCloseTo(dong(n, 'Pallet locations finished goods warehouse') + dong(n, 'Overflow finished goods warehouse'), 4);
      expect(overflowScale[n]).toBeGreaterThan(0.8); expect(overflowScale[n]).toBeLessThan(1.1);
      expect(Math.abs(tronTP(n, dec, mq) / dong(n, 'Mixer variable costs') - 1)).toBeLessThan(0.02);
      expect(nguoiKhoTP(n)).toBe(dong(n, 'Outbound permanent employees') + dong(n, 'Outbound flexible manpower'));
    }
  });
  it('phí tràn kho game thu ÷ (€3 × pallet tràn) = khoảng 130 ngày ở cả bốn kho R1, R2, không phải 182', () => {
    for (const n of [1, 2] as const) for (const [w, ten] of [['rm', 'raw materials'], ['fg', 'finished goods']] as const) {
      const x = G[n].warehouses[w], ngay = dong(n, `Overflow ${ten} warehouse`) / (3 * x.overflow * x.usage);
      expect(Math.abs(ngay - 130), `R${n} ${w}`).toBeLessThan(4);
    }
  });
  it('phí theo ngày: tank yard khớp 5 ngày / tuần (130 ngày / round), không khớp 7', () => {
    for (const n of [1, 2] as const) {
      const x = G[n].dailyStockWeeks.components.Orange.slice(1), dem = G[n].components.Orange.demandPerWeek;
      const tb = x.reduce((a: number, v: number) => a + Math.ceil((v * dem) / 30000), 0) / x.length, game = G[n].warehouses.tankYardTankDaysPerWeek;
      expect(Math.abs(tb * 5 - game)).toBeLessThan(2); expect(tb * 7 - game).toBeGreaterThan(9);
    }
  });
});
