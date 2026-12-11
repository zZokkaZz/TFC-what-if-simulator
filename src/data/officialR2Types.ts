// Kiểu dữ liệu ROUND 2 CHÍNH THỨC (data/official/TFC_Official_R2.xlsx → src/data/official/round2.json, scripts/build-data-official-r2.ts).
// Mọi số chép từ file (đội trích từ game trước khi nộp Round 2). Chuỗi giữ nguyên như file (đã gộp khoảng trắng).
import type { ComponentKey, SkuKey } from './types';

/** Một ô quyết định Operations (tab R2_Ops_decisions), dạng dòng của file. */
export interface OfficialR2OpsCell {
  screen: string; object: string; field: string;
  /** Giá trị đang nhập Round 2 (số, chuỗi; True/False của file → boolean) */
  r2: number | string | boolean | null;
  r1: number | string | boolean | null;
  allowed: string; status: string; effect: string;
}

export interface OfficialR2Line {
  name: string; status: string; capacityLph: number; operators: number; operatorCostPerYear: number; flexPerHour: number;
  costsPerYear: number; investment: number; formulaChangeoverH: number; sizeChangeoverH: number; tolerances: string;
  startupLoss: number; switchFee: string; description: string;
}
export interface OfficialR2Mixer {
  name: string; status: string; batchMinL: number; batchMaxL: number; costsPerYear: number; costPerHour: number; investment: number;
  runHoursPerBatch: number; cleaningHours: number; switchFee: string; description: string;
}

/** Kết quả Production interval tool (số game, Costs / year và Capacity / week). */
export interface OfficialR2ToolResult {
  stockCosts: number; startupLoss: number; changeoverCosts: number; totalCosts: number;
  runH: number; formulaChangeoverH: number; sizeChangeoverH: number; totalH: number; utilization: number;
}

/** Một lần tính thử Production interval tool (tab R2_Ops_interval_thu): Swiss Fill 1, 4 ca, SMED + speed. */
export interface OfficialR2IntervalTry extends OfficialR2ToolResult {
  scenario: string;
  intervals: Record<SkuKey, number>;
}

/** Một lần đổi dây chuyền / ca / SMED / speed rồi đọc tool (tab R2_Ops_day_chuyen_thu). */
export interface OfficialR2LineTry extends OfficialR2ToolResult {
  scenario: string; line: string; shifts: number; smed: boolean; increaseSpeed: boolean;
  /** Chuỗi interval của file, vd "4 | 15 | 6 | 8 | 15 | 10" hoặc "1L: 4 | 15 | 6" */
  intervals: string;
  note: string;
}

export interface OfficialR2SalesContract {
  customer: string; contractIndex: number; serviceLevelType: string; serviceLevel: number; shelfLife: number;
  orderDeadline: string; tradeUnit: string; paymentTermWeeks: number; promotionalPressure: string; promotionHorizon: string;
  stores: number | null; marketShare: number | null; valueForMoney: string; note: string;
}

/** Một dòng bảng Negotiate Sales R2 (Calculate, không Deal). ci = null khi ô khóa. */
export interface OfficialR2SalesNegotiateRow {
  customer: string; item: string; base: string; tried: string; ci: number | null; delta: number | null; note: string;
}
export interface OfficialR2PurNegotiateRow {
  component: ComponentKey; supplier: string; change: string; ci: number | null; delta: number | null; leadTimeDays: number | null; note: string; level: number | null;
}

export interface OfficialR2PurContract {
  component: ComponentKey; supplier: string; contractIndex: number; quality: string; leadTimeDays: number; certification: boolean;
  country: string; transport: string; freeCapacity: number; paymentTermWeeks: number; tradeUnit: string; agreedReliability: number; deliveryWindow: string;
}
export interface OfficialR2MarketRow {
  component: ComponentKey; supplier: string; current: boolean; contractIndex: number; quality: string; leadTimeDays: number;
  transport: string; paymentTermWeeks: number; tradeUnit: string; agreedReliability: number; deliveryWindow: string;
  /** Cột "Khác Round 1?" của file */
  changeNote: string;
  changed: boolean;
}

/** Một mục "mới / mở khóa" (tab R2_*_moi), giữ chữ của file để hiện trên web. */
export interface OfficialR2NewItem { dept: 'Ops' | 'Purchasing' | 'Sales' | 'Supply Chain'; item: string; status: string; detail: string; cost: string; effect: string; infocenter: string }

export interface OfficialR2Data {
  meta: { source: string; sheets: string[]; notes: string[] };
  ops: {
    cells: OfficialR2OpsCell[];
    /** Gọn: quyết định Ops đang nhập Round 2 (đọc từ cells) */
    decisions: {
      inspectionBySupplier: Record<string, boolean>;
      rmPalletLocations: number; rmFte: number; intakeDays: number;
      mixers: string[]; mixerOf: Record<SkuKey, string>;
      preventiveMaintenance: string; breakdownTraining: boolean;
      lines: string[]; lineOf: Record<SkuKey, string>;
      lineSettings: Record<string, { shifts: number; smed: boolean; increaseSpeed: boolean }>;
      fgPalletLocations: number; fgFte: number;
    };
    lines: OfficialR2Line[];
    mixers: OfficialR2Mixer[];
    /** Production interval tool lúc mở (interval đang nhập ở Supply Chain) */
    tool: { line: string; products: { sku: SkuKey; demand: number; interval: number }[]; result: OfficialR2ToolResult };
    intervalTries: OfficialR2IntervalTry[];
    lineTries: OfficialR2LineTry[];
  };
  sc: {
    components: Record<ComponentKey, { safetyStockWeeks: number; lotSizeWeeks: number }>;
    products: Record<SkuKey, { productionIntervalDays: number; safetyStockWeeks: number }>;
    frozenPeriodWeeks: number;
  };
  purchasing: {
    contracts: OfficialR2PurContract[];
    market: OfficialR2MarketRow[];
    negotiate: OfficialR2PurNegotiateRow[];
    dualSourcing: { components: ComponentKey[]; maxPerComponent: number; feePerYear: number; text: string };
  };
  sales: {
    contracts: OfficialR2SalesContract[];
    negotiate: OfficialR2SalesNegotiateRow[];
    shortageRule: { value: string; choices: string[] };
    catMgmt: { sku: SkuKey; on: Record<string, boolean>; locked: string[]; note: string }[];
    forecasting: { sku: SkuKey; weeklyDemand: number; pct: number; forecast: number }[];
    /** Ô Sales mở / khóa ở Round 2 (tab R2_Sales_options) */
    options: { screen: string; field: string; choices: string; state: string; vsR1: string; note: string }[];
  };
  newItems: OfficialR2NewItem[];
}
