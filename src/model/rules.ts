// Luật & định mức ĐÃ BIẾT từ Info Center (CLAUDE.md mục 6, tab 5_Operations "ĐỊNH MỨC").
// tests/rules.test.ts đối chiếu các số này với chuỗi định mức trong file Excel.

export const ROUND = { weeks: 26, days: 130, daysPerWeek: 5, annualToRound: 0.5 } as const;

export const WAREHOUSE = {
  palletLocationPerYear: 200, // €/chỗ/năm
  overflowPerPalletDay: 3, // €/pallet/ngày
  ftePerYear: 40_000, // €/FTE/năm
  fteHoursPerWeek: 40,
  flexPerHour: 42, // €/giờ thời vụ
} as const;

export const RM_NORMS = {
  receiveHoursPerLine: 1, // 1 giờ/dòng đơn
  receiveHoursPerPallet: 6 / 60, // 6 phút/pallet
  issueHoursPerPallet: 6 / 60,
  issueHoursPerTank: 12 / 60,
  fixedHoursPerDay: 4,
  overflowMoveHoursPerPallet: 6 / 60,
  ibcPourHours: 1, // đổ IBC khi tank yard thiếu chỗ (chưa dùng: tank yard ngoài, không giới hạn)
  inspectionHoursPerLine: 2,
} as const;

export const TANK_YARD = { perTankDay: 25, perReceipt: 10, perDelivery: 100 } as const;

/**
 * Phí vận chuyển NL (Info Center official, Reports > Supplier: "This includes the cost for shipments, FTLs or pallets and an
 * administrative cost of 10.5%"). Kiểm bằng game trial R2 (NCC mới, không neo R0): Medina (Orange, tank) và Tampa (Mango, IBC)
 * = (phí chuyến + phí đơn vị) × 1,105 sai lệch ≤ 0,3% (ASSUMPTIONS mục 38).
 */
export const TRANSPORT = { adminShare: 0.105 } as const;

export const FG_NORMS = {
  inboundHoursPerPallet: 6 / 60,
  pickHoursPerLine: 10 / 60,
  pickHoursPerPalletOrLayer: 6 / 60,
  pickHoursPerCase: 3 / 60,
  overflowOrScrapHoursPerPallet: 6 / 60,
  fixedHoursPerDay: 4,
  distributionPerPallet: 31,
} as const;

export const BOTTLING = {
  shiftHours: { 1: 40, 2: 80, 3: 120, 4: 144, 5: 168 } as Record<number, number>,
  maxHoursPerWeek: 168,
  outsourcingCostMultiplier: 2,
  smedAnnual: 20_000,
  smedChangeoverReduction: 0.3,
  speedAnnual: 30_000,
  speedIncrease: 0.1,
  pm: {
    None: { hoursPerWeek: 0, breakdownReduction: 0 },
    Minimal: { hoursPerWeek: 1, breakdownReduction: 0.3 },
    Extensive: { hoursPerWeek: 3, breakdownReduction: 0.5 },
  },
  trainingPerPerson: 400,
  trainingRepairReduction: 0.4,
  startupLossHours: 1, // "giờ đầu tiên" sau mỗi changeover
} as const;

/** CI khách không bao giờ dưới 0,1 [game: R2, R3_Sales_negotiate — hứa giao 75–79% ra đúng 0,1000 ở cả 3 khách, đổi thêm cũng đứng yên]. */
export const CUSTOMER_CI_FLOOR = 0.1;

/** Ngưỡng CỦA APP (không phải luật game): thuê ngoài đóng chai từ nửa giờ mỗi tuần mới coi là quá tải. Dưới mức đó chỉ là đuôi của phân phối tải tuần (3 ca, tải 89%: 0,1 giờ), không phải dây chuyền thiếu giờ. */
export const OUTSOURCED_ALERT_H = 0.5;
