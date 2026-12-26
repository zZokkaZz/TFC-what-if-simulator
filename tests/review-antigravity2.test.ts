// Phản biện Antigravity LẦN 2 (09/12/2026, review/antigravity2/A_model_va_test.md): lỗi đã kiểm bằng số và sửa, mỗi lỗi một nhóm test.
// Test neo vào SỐ GAME khi có (sheet R0 official/trial, P&L trial R1/R2); chỗ chỉ là bất biến vật lý thì ghi rõ.
// Giả định chưa chắc KHÔNG sửa ở đây — xem ASSUMPTIONS mục 39.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import trial from '../src/data/round0.json';
import r1j from '../src/data/round1.json';
import r2j from '../src/data/round2.json';
import type { ComponentKey, Round0Data } from '../src/data/types';
import type { Round1Data } from '../src/data/round1Types';
import type { Round2Data } from '../src/data/round2Types';
import type { Inputs } from '../src/model/types';
import { baselineInputs, getCalibration, simulate } from '../src/model/simulate';
import { round1Inputs } from '../src/model/round1';
import { round2Inputs } from '../src/model/round2';
import { COEFFS } from '../src/model/assumptions';
import { COMPONENTS, activeSupplier, defaultTerms, transportModel } from '../src/model/purchasing';
import { roleScores } from '../src/model/kpi';
import { ROUND, TANK_YARD, TRANSPORT, WAREHOUSE } from '../src/model/rules';
import { truocR3KQ } from './truoc2212';

const o = off as unknown as Round0Data;
const t = trial as unknown as Round0Data;
const r1 = r1j as unknown as Round1Data;
const r2 = r2j as unknown as Round2Data;

/** Phương án R1 chính thức (mặc định notes/round1_official_patch.json) áp lên baseline official; NCC đổi → điều kiện mặc định của NCC mới + ô đã sửa. */
function planInputs(file = 'notes/round1_official_patch.json'): Inputs {
  const patch = JSON.parse(readFileSync(file, 'utf8'))[0].patch;
  const merge = (a: any, b: any): any => {
    if (b === null || typeof b !== 'object' || Array.isArray(b)) return b;
    const out = { ...(a ?? {}) };
    for (const k of Object.keys(b)) out[k] = merge(a?.[k], b[k]);
    return out;
  };
  const base = baselineInputs(o);
  const i = merge(structuredClone(base), patch) as Inputs;
  for (const c of COMPONENTS) {
    if (i.purchasing.suppliers[c] !== base.purchasing.suppliers[c]) i.purchasing.terms[c] = { ...defaultTerms(o, c, i.purchasing.suppliers[c]), ...(patch.purchasing?.terms?.[c] ?? {}) };
  }
  return i;
}
function withCoeff<T>(key: keyof typeof COEFFS, v: number, f: () => T): T {
  const c = COEFFS[key] as { value: number };
  const old = c.value;
  c.value = v;
  try { return f(); } finally { c.value = old; }
}
const finRow = (r: ReturnType<typeof simulate>, re: RegExp) => r.finance.rows.find((x) => !x.isTotal && re.test(x.label))?.value ?? 0;

describe('C1 — phí vận chuyển: Pallet > 1 xe = xe đầy giá FTL + phần dư; số đơn vị mỗi chuyến không làm tròn lên', () => {
  it('mô hình THÔ ở baseline khớp phí vận chuyển sheet R0 ±2% cả 10 NCC (official + trial) — trước khi sửa PET +18,6% / +19,3%, Pack +13%', () => {
    for (const data of [o, t]) {
      const bi = baselineInputs(data);
      const phi = (r: ReturnType<typeof simulate>, c: ComponentKey) => transportModel(data, activeSupplier(bi, data, c), r.opsRaw.components.find((x) => x.key === c)!);
      const gia = (c: ComponentKey) => data.purchasing.results.find((x) => x.component === c)!.transportCost;
      const r = truocR3KQ(() => simulate(bi, data));
      for (const c of COMPONENTS) {
        const model = phi(r, c), sheet = gia(c);
        expect(Math.abs(model / sheet - 1), `${data.meta.dataset} ${c}: ${model.toFixed(0)} vs sheet ${sheet}`).toBeLessThan(0.02);
      }
      // 26/12 (ASSUMPTIONS 71): lượng Pack, PET dùng ở Round 0 nay đúng bằng sheet nên tổng phí thô sát hơn (lệch 0,02% thay vì 0,22%); riêng Pack lên 2,18% (€176)
      const m = simulate(bi, data), tong = COMPONENTS.reduce((s, c) => s + phi(m, c), 0) / COMPONENTS.reduce((s, c) => s + gia(c), 0);
      expect(Math.abs(tong - 1), data.meta.dataset).toBeLessThan(0.01);
    }
  });

  it('trial R2: NCC R0 Mono (Pack) đổi Pallet → FTL — phí vận chuyển mô hình ±3% game €4.363 (trước khi sửa −11,9%)', () => {
    const r = simulate(round2Inputs(t, r2), t);
    const m = r.purchasing.components.find((c) => c.key === 'Pack')!;
    expect(m.isR0Supplier).toBe(true);
    expect(m.tradeUnit).toBe('FTL');
    expect(Math.abs(m.transportCost / r2.suppliers.Pack.transportCosts - 1)).toBeLessThan(0.03);
  });

  it('phương án 07/12 (PET giữ L\'astique, đổi Pallet → FTL): phí không bị giảm 2 lần (±2% so với tính thẳng số xe × giá FTL × 1,105)', () => {
    const r = simulate(planInputs('notes/round1_official_patch_0712.json'), o);
    const pet = r.purchasing.components.find((c) => c.key === 'PET')!;
    const f = r.opsRaw.components.find((x) => x.key === 'PET')!;
    const spec = o.purchasing.specs.find((s) => s.component === 'PET' && s.supplier === "L'astique")!;
    const unitsPerPallet = o.components.find((x) => x.key === 'PET')!.unitsPerPallet!;
    const base = simulate(baselineInputs(o), o).opsRaw.components.find((x) => x.key === 'PET')!;
    const qtyAdj = o.purchasing.results.find((x) => x.component === 'PET')!.purchasedInRound! / (base.purchasedPerWeek * ROUND.weeks);
    const trucksPerDelivery = (f.purchasedPerWeek * ROUND.weeks) / f.deliveriesPerRound / unitsPerPallet / o.palletsPerFtl!;
    const direct = f.deliveriesPerRound * (spec.costPerShipment.Truck + trucksPerDelivery * spec.costPerFull.Truck) * (1 + TRANSPORT.adminShare) * qtyAdj;
    expect(pet.tradeUnit).toBe('FTL');
    expect(Math.abs(pet.transportCost / direct - 1)).toBeLessThan(0.02);
  });
});

describe('C2 — sales.ts đọc COEFFS lúc gọi (không chụp lúc import)', () => {
  it('đổi tạm salesCiPerStepSlType và penaltyShortfallExponent → CI và penalty đổi theo; trả lại → về số cũ', () => {
    const i = structuredClone(baselineInputs(o));
    // 12/12: trước dùng SL 0,99 — nay phạt ở đó chạm trần game (COEFFS.salesPenaltyMaxCiDrop) nên mũ không còn tác dụng;
    // 0,92 Units: cách dự phòng, phạt −136.253 € dưới trần −238.911 € → mũ vẫn đổi penalty
    i.sales.customers.Super.serviceLevel = 0.92;
    i.sales.customers.Super.serviceLevelType = 'Units';
    const pick = (r: ReturnType<typeof simulate>) => r.sales.customers.find((c) => c.customer === 'Super')!;
    const c0 = pick(simulate(i, o));
    const c1 = withCoeff('penaltyShortfallExponent', 2, () => withCoeff('salesCiPerStepSlType', 0.05, () => pick(simulate(i, structuredClone(o)))));
    expect(Math.abs(c1.contractIndex - c0.contractIndex)).toBeGreaterThan(0.01); // 1 bậc SL type × 0,05 (chiều do thứ tự lựa chọn)
    expect(Math.abs(c1.penalty - c0.penalty)).toBeGreaterThan(1);
    expect(pick(simulate(i, o)).contractIndex).toBeCloseTo(c0.contractIndex, 12);
  });
});

describe('C5 — điểm phòng Ops một định nghĩa (Production costs P&L + dòng kho, không gồm SMED/speed/training ở Indirect)', () => {
  it('finance.opsScore = điểm Ops trong bảng điểm phòng, ở baseline và phương án chốt', () => {
    const b = simulate(baselineInputs(o), o);
    const r = simulate(planInputs(), o);
    const s = roleScores(o, r, b).find((x) => x.dept === 'Operations')!;
    expect(s.scenario).toBeCloseTo(r.finance.opsScore, 12);
    expect(s.r0).toBeCloseTo(b.finance.opsScore, 12);
    const ind = finRow(r, /^SMED/) + finRow(r, /^Increase speed/) + finRow(r, /^Solve breakdowns training/);
    expect(ind).toBeGreaterThan(0);
    const prod = r.finance.rows.find((x) => x.isTotal && x.label === 'Production costs')!.value;
    expect(r.finance.opsScore * r.finance.realizedRevenue).toBeLessThan(prod + 1e6); // sanity: cùng thang €
    expect(r.finance.opsScore * r.finance.realizedRevenue - prod).toBeGreaterThan(0); // + dòng kho
  });
});

describe('I1 — thời vụ kho: cận dưới và trần vật lý sau khi neo tỷ lệ R0', () => {
  const fp = getCalibration(o).flexProductivity;
  it('0 FTE kho NL: thời vụ ≥ (giờ cần − 0) × 26 × €42 × hệ số năng suất; ngày vượt giờ cố định = 130', () => {
    const i = planInputs(); i.ops.rmFte = 0;
    const r = simulate(i, o);
    expect(r.ops.rm.flexCost).toBeGreaterThanOrEqual(r.ops.rm.hoursPerWeek * ROUND.weeks * WAREHOUSE.flexPerHour * fp - 1e-6);
    expect(r.ops.rm.daysAboveFixed).toBe(130);
  });
  it('0 FTE kho TP: thời vụ ≤ mọi giờ cần đều thời vụ (neo tỷ lệ 1,31 từng cho cao hơn 30%); ngày vượt = 130', () => {
    const i = planInputs(); i.ops.fgFte = 0;
    const r = simulate(i, o);
    expect(r.ops.fg.flexCost).toBeLessThanOrEqual(r.ops.fg.hoursPerWeek * ROUND.weeks * WAREHOUSE.flexPerHour * fp + 1e-6);
    expect(r.ops.fg.daysAboveFixed).toBe(130);
  });
  it('mọi mức FTE 0–6 hai kho: thời vụ nằm giữa cận dưới và trần', () => {
    for (const fte of [0, 1, 2, 3, 4, 6]) {
      const i = planInputs(); i.ops.rmFte = fte; i.ops.fgFte = fte;
      const r = simulate(i, o);
      for (const w of [r.ops.rm, r.ops.fg]) {
        expect(w.flexCost).toBeGreaterThanOrEqual(Math.max(0, w.hoursPerWeek - w.fixedHoursPerWeek) * ROUND.weeks * WAREHOUSE.flexPerHour * fp - 1e-6);
        expect(w.flexCost).toBeLessThanOrEqual(w.hoursPerWeek * ROUND.weeks * WAREHOUSE.flexPerHour * fp + 1e-6);
      }
    }
  });
});

describe('T1 — chặn các đột biến từng sống sót (M10, M11, M14, M15, M18, M19, M21, M22)', () => {
  it('[M11, M18, M21] P&L trial R1/R2 = số game: Solve breakdowns training €4.000, SMED €10.000, Increase speed €15.000 (R2)', () => {
    const a = simulate(round1Inputs(t, r1), t);
    const b = simulate(round2Inputs(t, r2), t);
    const g1 = (re: RegExp) => r1.finance.rows.find((x) => re.test(x.label))!.r1!;
    const g2 = (re: RegExp) => r2.finance.rows.find((x) => re.test(x.label))!.r2!;
    for (const re of [/^Solve breakdowns training/, /^SMED/]) expect(finRow(a, re)).toBe(g1(re));
    for (const re of [/^Solve breakdowns training/, /^SMED/, /^Increase speed/]) expect(finRow(b, re)).toBe(g2(re));
    expect(finRow(a, /^Increase speed/)).toBe(0);
  });

  it('[M10] fgDailyAmplitudeWeight có tác động: giữ dao động R0 (0) làm thời vụ kho TP phương án chốt cao hơn', () => {
    const i = planInputs();
    // Bản 26/12 dò lại độ dao động theo tiền thời vụ thật của Round 1, 2 nên hệ số này bị bù mất: đo trên bản 25/12
    const w1 = truocR3KQ(() => simulate(i, o).ops.fg.flexCost);
    const w0 = truocR3KQ(() => withCoeff('fgDailyAmplitudeWeight', 0, () => simulate(i, o).ops.fg.flexCost));
    expect(w0 - w1).toBeGreaterThan(5_000);
  });

  it('[M14] Sales: CI game đội nhập thắng bảng Negotiate dù ô đổi nằm trong bảng', () => {
    const i = structuredClone(baselineInputs(o));
    i.sales.customers.Super.serviceLevel = 0.92;
    const tbl = simulate(i, o).sales.customers.find((c) => c.customer === 'Super')!;
    expect(tbl.ciBasis).toBe('table');
    i.sales.customers.Super.ciGame = 1.1111;
    const g = simulate(i, o).sales.customers.find((c) => c.customer === 'Super')!;
    expect(g.ciBasis).toBe('game');
    expect(g.contractIndex).toBeCloseTo(1.1111, 12);
  });

  it('[M15] Purchasing: CI game đội nhập thắng bảng Negotiate dù NCC và ô đổi nằm trong bảng', () => {
    const i = structuredClone(baselineInputs(o));
    i.purchasing.terms.Pack.paymentTermWeeks = 8;
    const tbl = simulate(i, o).purchasing.components.find((c) => c.key === 'Pack')!;
    expect(tbl.ciBasis).toBe('table');
    i.purchasing.terms.Pack.ciGame = 1.0777;
    const g = simulate(i, o).purchasing.components.find((c) => c.key === 'Pack')!;
    expect(g.ciBasis).toBe('game');
    expect(g.contractIndex).toBeCloseTo(1.0777, 12);
  });

  // Sửa 11/12: official R1 Bio Mango nâng cam kết 96 → 98% → thực tế 93,5 → 96,7% [game] → reliabilityRaiseFactor 0 → 1 (ASSUMPTIONS 43).
  // Kiểm: nâng cam kết 3 điểm → thực tế tăng đúng 3 × hệ số (không vượt 100%); hạ cam kết vẫn giảm mạnh hơn (× reliabilityCutFactor).
  it('[M19] nâng agreed reliability → reliability thực tế tăng × COEFFS.reliabilityRaiseFactor (official R1 Bio Mango); hạ thì × reliabilityCutFactor', () => {
    const b = simulate(baselineInputs(o), o).purchasing.components.find((c) => c.key === 'Mango')!;
    const i = structuredClone(baselineInputs(o));
    const up = Math.min(1, i.purchasing.terms.Mango.agreedReliability + 0.03) - i.purchasing.terms.Mango.agreedReliability;
    i.purchasing.terms.Mango.agreedReliability += up;
    const m = simulate(i, o).purchasing.components.find((c) => c.key === 'Mango')!;
    expect(m.reliability).toBeCloseTo(Math.min(1, b.reliability + up * COEFFS.reliabilityRaiseFactor.value), 12);
    // ngược lại: hạ cam kết thì thực tế giảm (reliabilityCutFactor) — hai chiều không đối xứng là chủ ý
    const j = structuredClone(baselineInputs(o));
    j.purchasing.terms.Mango.agreedReliability -= 0.05;
    expect(simulate(j, o).purchasing.components.find((c) => c.key === 'Mango')!.reliability).toBeLessThan(b.reliability);
  });

  it('[M22] tank yard thô = ngày-tank × €25 + lần nhận × €10 + lần giao × €100 (luật tab 5 / Info Center)', () => {
    const r = simulate(round1Inputs(t, r1), t);
    const ty = r.opsRaw.tankYard;
    expect(ty.tankDays).toBeGreaterThan(0);
    expect(ty.cost).toBeCloseTo(ty.tankDays * 25 + ty.receipts * 10 + ty.deliveries * 100, 6);
    expect(TANK_YARD).toEqual({ perTankDay: 25, perReceipt: 10, perDelivery: 100 });
  });
});

describe('C3 — CI ngoài khoảng bảng Negotiate: gắn cờ ước lượng (không âm thầm trình bày như số bảng)', () => {
  it('SL Super ngoài bảng → ciBasis "estimate" (bộ tối ưu chế độ an toàn loại các kịch bản này)', () => {
    const i = structuredClone(baselineInputs(o));
    // 12/12: bảng có thêm điểm SL 75/80% (field 'serviceLevelLow', R2_Sales_negotiate) → mốc dưới lấy cả hai field
    const lo = Math.min(...(o.ciTables?.sales ?? []).filter((x) => x.customer === 'Super' && (x.field === 'serviceLevel' || x.field === 'serviceLevelLow')).map((x) => Number(x.value)));
    i.sales.customers.Super.serviceLevel = lo - 0.01;
    const c = simulate(i, o).sales.customers.find((x) => x.customer === 'Super')!;
    expect(c.ciBasis).toBe('estimate');
  });
  it('payment term NCC ngoài bảng → ciStale (CI chưa cập nhật, cần nhập số game)', () => {
    const i = structuredClone(baselineInputs(o));
    const c: ComponentKey = 'Pack';
    const sup = i.purchasing.suppliers[c];
    const hi = Math.max(...(o.ciTables?.purchasing ?? []).filter((x) => x.supplier === sup && x.field === 'paymentTermWeeks').map((x) => Number(x.value)));
    i.purchasing.terms[c].paymentTermWeeks = hi + 1;
    const p = simulate(i, o).purchasing.components.find((x) => x.key === c)!;
    expect(p.ciStale).toBe(true);
  });
});
