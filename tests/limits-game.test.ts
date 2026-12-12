// Khoảng nhập của web = khoảng GAME (Antigravity R2 #14, 12/12). Đọc thẳng bảng đội bấm thử trong game:
// R2_Ops_o_nhap_thu (ô Ops: nhận / chặn từng giá trị) và R2_Pur_options (payment term NCC "Số nguyên từ 1 đến 8").
// Trước 12/12: pallet ≤ 100.000, FTE ≤ 200 cho số lẻ, intake ≤ 60, payment NCC 0–52 → web tính ROI cho bộ không nhập được vào game.
// CI game: phải CHỨA mọi số game đã đo (R2_Pur_negotiate tới 3,2735; R2_Sales_negotiate thấp tới 0,123).
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import off from '../src/data/official/round0.json';
import type { Round0Data } from '../src/data/types';
import { checkNumber, OPS_LIMITS, PUR_LIMITS, SALES_LIMITS, type NumLimit } from '../src/sync/limits';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const wb = XLSX.readFile('data/official/TFC_Official_R2.xlsx');
type Cell = string | number | null;
const rows = (n: string) => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[n], { header: 1, raw: true, defval: null, blankrows: false });
const d = off as unknown as Round0Data;

/** Các lần thử của một ô: [giá trị đã thử, game nhận?] */
const tries = (screen: string, field: RegExp) => rows('R2_Ops_o_nhap_thu').filter((r) => r[0] === screen && field.test(String(r[1] ?? '')))
  .map((r) => ({ v: Number(String(r[2]).replace(',', '.')), ok: r[3] === 'Nhận' }));
const accepts = (lim: NumLimit, v: number) => checkNumber(v, lim) === null;

describe('Ô Ops: web nhận đúng những giá trị game nhận, chặn những giá trị game chặn', () => {
  const cases: [string, RegExp, NumLimit][] = [
    ['inbound', /^Number of pallet locations/, OPS_LIMITS.rmPalletLocations],
    ['inbound', /^Number of permanent employees/, OPS_LIMITS.rmFte],
    ['inbound', /^Intake time/, OPS_LIMITS.intakeDays],
    ['outbound', /^Number of pallet locations/, OPS_LIMITS.fgPalletLocations],
    ['outbound', /^Number of permanent employees/, OPS_LIMITS.fgFte],
  ];
  it.each(cases)('%s / %s', (screen, field, lim) => {
    const t = tries(screen, field);
    expect(t.length).toBeGreaterThanOrEqual(3);
    for (const x of t) expect(accepts(lim, x.v), `${screen} ${field} = ${x.v}: game ${x.ok ? 'nhận' : 'chặn'}`).toBe(x.ok);
    // trần web = giá trị lớn nhất game đã nhận (intake: game nhận 20, chặn ở đâu đó giữa 21 và 31 → web không đoán phần chưa dò)
    expect(lim.max).toBe(Math.max(...t.filter((x) => x.ok).map((x) => x.v)));
  });
});

describe('Purchasing / Sales', () => {
  it('payment term NCC: "Số nguyên từ 1 đến 8" ở cả 5 nguyên liệu (R2_Pur_options)', () => {
    const r = rows('R2_Pur_options').filter((x) => x[1] === 'Payment term (weeks)');
    expect(r).toHaveLength(5);
    for (const x of r) expect(x[2]).toBe('Số nguyên từ 1 đến 8');
    expect([PUR_LIMITS.paymentTermWeeks.min, PUR_LIMITS.paymentTermWeeks.max, PUR_LIMITS.paymentTermWeeks.int]).toEqual([1, 8, true]);
  });
  it('CI game: khoảng web chứa mọi CI game đã đo (bảng Negotiate R1 + R2)', () => {
    const pur = (d.ciTables?.purchasing ?? []).map((x) => x.ci).concat((d.ciTables?.combos ?? []).map((x) => x.ci));
    const sal = (d.ciTables?.sales ?? []).map((x) => x.ci);
    for (const ci of pur) expect(accepts(PUR_LIMITS.ciGame, ci), `CI NCC ${ci}`).toBe(true);
    for (const ci of sal) expect(accepts(SALES_LIMITS.ciGame, ci), `CI khách ${ci}`).toBe(true);
    expect(Math.max(...pur)).toBeGreaterThan(3); // reliability 100% → CI nhảy (trước 12/12 web chặn > 2)
    expect(Math.min(...sal)).toBeLessThan(0.5); // SL hứa 75% (trước 12/12 web chặn < 0,5)
  });
});
