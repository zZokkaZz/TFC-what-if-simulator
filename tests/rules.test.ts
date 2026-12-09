// Đối chiếu định mức trong code (rules.ts) với chuỗi định mức trong Excel (tab 5_Operations).
import { describe, expect, it } from 'vitest';
import data from '../src/data/round0.json';
import type { Round0Data } from '../src/data/types';
import { parseVN } from '../scripts/lib/parse';
import { BOTTLING, FG_NORMS, RM_NORMS, TANK_YARD, WAREHOUSE } from '../src/model/rules';

const d = data as unknown as Round0Data;
const norm = (task: RegExp) => d.ops.norms.find((n) => task.test(n.task))?.norm ?? '';

describe('Định mức Excel ↔ rules.ts', () => {
  it.each([
    [/Nhận hàng/, ['1 giờ/dòng đơn', '6 phút/pallet']],
    [/Cấp cho sản xuất/, ['6 phút/pallet', '12 phút/tank']],
    [/Raw materials inspection/, ['2 giờ/dòng đơn']],
    [/Nhập hàng từ sản xuất/, ['6 phút/pallet']],
    [/Soạn hàng/, ['10 phút/dòng đơn', '6 phút/pallet', '3 phút/thùng']],
    [/Phân phối/, ['€31/pallet']],
    [/Vượt 168/, ['gấp 2']],
    [/Thời vụ/, ['€42/giờ']],
    [/^Overflow$/, ['€3/pallet/ngày']],
    [/Pallet location/, ['€200/năm']],
  ])('%s', (task, parts) => {
    for (const p of parts) expect(norm(task)).toContain(p);
  });
  it('tank yard', () => {
    expect(d.ops.norms.find((n) => /Tank yard/i.test(n.area))?.norm).toMatch(/€25\/tank\/ngày.*€10\/lần nhận.*€100\/lần giao/);
  });
});

// Trước 09/12 file này chỉ so chuỗi Excel với chuỗi gõ trong test, KHÔNG đọc rules.ts — đổi số trong rules.ts (vd €200 → €250/chỗ,
// €25 → €35/tank/ngày) không test nào bắt (phản biện Antigravity lần 2, T2). Nay đọc SỐ trong chuỗi Excel và so với hằng số code.
describe('Số trong chuỗi định mức Excel = hằng số rules.ts', () => {
  /** Số đứng trước `unit` trong chuỗi định mức (vd "6 phút/pallet" → 6); hỗ trợ "€25/tank/ngày", "€40.000/năm". */
  const num = (task: RegExp, unit: RegExp, area?: RegExp) => {
    const n = d.ops.norms.find((x) => task.test(x.task) && (!area || area.test(x.area)));
    const m = n?.norm.match(new RegExp(`€?([\\d.,]+)\\s*${unit.source}`));
    return m ? parseVN(m[1]) : null;
  };
  it('kho NL', () => {
    expect(num(/Nhận hàng/, /giờ\/dòng đơn/)).toBe(RM_NORMS.receiveHoursPerLine);
    expect(num(/Nhận hàng/, /phút\/pallet/)! / 60).toBeCloseTo(RM_NORMS.receiveHoursPerPallet, 12);
    expect(num(/Cấp cho sản xuất/, /phút\/pallet/)! / 60).toBeCloseTo(RM_NORMS.issueHoursPerPallet, 12);
    expect(num(/Cấp cho sản xuất/, /phút\/tank/)! / 60).toBeCloseTo(RM_NORMS.issueHoursPerTank, 12);
    expect(num(/Việc cố định/, /giờ\/ngày/, /Kho NL/)).toBe(RM_NORMS.fixedHoursPerDay);
    expect(num(/overflow/i, /phút\/pallet/, /Kho NL/)! / 60).toBeCloseTo(RM_NORMS.overflowMoveHoursPerPallet, 12);
    expect(num(/Raw materials inspection/, /giờ\/dòng đơn/)).toBe(RM_NORMS.inspectionHoursPerLine);
  });
  it('tank yard', () => {
    expect(num(/Chi phí/, /\/tank\/ngày/, /Tank yard/)).toBe(TANK_YARD.perTankDay);
    expect(num(/Chi phí/, /\/lần nhận/, /Tank yard/)).toBe(TANK_YARD.perReceipt);
    expect(num(/Chi phí/, /\/lần giao/, /Tank yard/)).toBe(TANK_YARD.perDelivery);
  });
  it('kho TP', () => {
    expect(num(/Nhập hàng từ sản xuất/, /phút\/pallet/)! / 60).toBeCloseTo(FG_NORMS.inboundHoursPerPallet, 12);
    expect(num(/Soạn hàng/, /phút\/dòng đơn/)! / 60).toBeCloseTo(FG_NORMS.pickHoursPerLine, 12);
    expect(num(/Soạn hàng/, /phút\/pallet/)! / 60).toBeCloseTo(FG_NORMS.pickHoursPerPalletOrLayer, 12);
    expect(num(/Soạn hàng/, /phút\/thùng/)! / 60).toBeCloseTo(FG_NORMS.pickHoursPerCase, 12);
    expect(num(/overflow/i, /phút\/pallet/, /Kho TP/)! / 60).toBeCloseTo(FG_NORMS.overflowOrScrapHoursPerPallet, 12);
    expect(num(/Việc cố định/, /giờ\/ngày/, /Kho TP/)).toBe(FG_NORMS.fixedHoursPerDay);
    expect(num(/Phân phối/, /\/pallet/)).toBe(FG_NORMS.distributionPerPallet);
  });
  it('chung: FTE, thời vụ, pallet location, overflow; dây chuyền thuê ngoài ×2', () => {
    expect(num(/Nhân viên cố định/, /giờ\/tuần/)).toBe(WAREHOUSE.fteHoursPerWeek);
    expect(num(/Nhân viên cố định/, /\/năm/)).toBe(WAREHOUSE.ftePerYear);
    expect(num(/Thời vụ/, /\/giờ/)).toBe(WAREHOUSE.flexPerHour);
    expect(num(/Pallet location/, /\/năm/)).toBe(WAREHOUSE.palletLocationPerYear);
    expect(num(/^Overflow$/, /\/pallet\/ngày/)).toBe(WAREHOUSE.overflowPerPalletDay);
    expect(norm(/Vượt 168/)).toContain(`gấp ${BOTTLING.outsourcingCostMultiplier}`);
    expect(norm(/Vượt 168/) && BOTTLING.maxHoursPerWeek).toBe(168);
  });
});

describe('parseVN (số kiểu Việt Nam)', () => {
  it.each([
    ['17.280', 17280], ['0,95', 0.95], ['93,4%', 0.934], ['3.989.513', 3989513], ['-7,68%', -0.0768], ['1.234,5', 1234.5], [42, 42], ['', null],
  ])('%s → %s', (s, v) => expect(parseVN(s)).toBe(v));
});
