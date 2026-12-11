/**
 * Kết quả THẬT của Round 1 vòng CHÍNH THỨC (game đã tính), đọc từ data/official/TFC_Official_R1_KQ.xlsx
 * bằng scripts/build-data-official-r1.ts → src/data/official/round1_results.json.
 * Mọi số chép nguyên từ file (tỷ lệ dạng 0–1 như file ghi). Khóa SKU / nguyên liệu nội bộ như round0.json (meta.skuNames).
 * Dùng để backtest model (tests/backtest-official-r1.test.ts) — KHÔNG đưa vào simulate làm đầu vào.
 */
import type { ComponentKey, SkuKey } from './types';

export interface OfficialFinanceRow {
  label: string;
  level: number; // cột "Cấp": 1 = tổng lớn nhất
  parent: string | null; // nhãn dòng cha gần nhất (cấp nhỏ hơn)
  r1: number;
  r0: number;
  diff: number;
}

export interface OfficialR1Customer {
  attainedCi: number;
  slPieces: number;
  slOrderLines: number;
  slOrders: number;
  osa: number;
  revenue: number;
  grossMarginPerWeek: number;
  shipmentsPerWeek: number;
  orderLinesPerWeek: number;
  palletsPerWeek: number;
  daysInWarehouse: number;
  attainedShelfLife: number;
  distributionCosts: number;
  contracted: number; // dòng Contracted sales revenue / khách (R1_Finance)
  bonus: number; // dòng Bonus or penalties / khách (R1_Finance), dương = thưởng
}

export interface OfficialR1CustomerProduct {
  customer: string;
  sku: SkuKey;
  demandPerWeek: number;
  salesPrice: number;
  attainedShelfLife: number;
  slPieces: number;
  slOrderLines: number;
  osa: number;
  promoExtra: number; // Additional sales as a result of promotions (%)
}

export interface OfficialR1Product {
  name: string;
  demandPerWeek: number;
  unitPrice: number;
  slPieces: number;
  slOrderLines: number;
  osa: number;
  obsolete: number; // R1_SC_product (3 số lẻ)
  obsoleteAnalysis: number; // AN_Product (có thể lệch làm tròn với R1_SC_product)
  obsoleteValuePerWeek: number;
  stockWeeks: number;
  stockValue: number;
  batches: number; // R1_SC_product "Production batches"
  startupLoss: number; // R1_SC_product "Start up productivity loss per batch (value)" — thực ra là tổng theo SKU (cộng 6 SKU = số dây chuyền)
  rejectsValue: number;
  adherence: number;
  mape: number;
  bias: number;
}

export interface OfficialR1Component {
  supplier: string;
  reliability: number;
  rejection: number;
  deliveries: number;
  orderLines: number;
  purchaseValue: number;
  transport: number;
  demandPerWeek: number;
  amountPurchased: number;
  price: number;
  orderSize: number;
  stockUnits: number;
  stockWeeks: number;
  stockValue: number;
  availability: number;
}

export interface OfficialR1Warehouse {
  capacity: number;
  usage: number;
  cubeUtilization: number;
  overflow: number;
  orderLinesPerWeek: number;
  palletsPerWeek: number;
  hoursPerWeek: number;
  flexFte: number;
}

export interface OfficialR1Kpi {
  department: string;
  kpi: string;
  rounds: Record<string, number | null>; // "-2" | "-1" | "0" | "1"
  rangeStart: number | null;
  rangeEnd: number | null;
}

export interface OfficialR1Results {
  meta: { source: string; sheets: string[]; note: string };
  finance: OfficialFinanceRow[];
  customers: Record<string, OfficialR1Customer>;
  customerProducts: OfficialR1CustomerProduct[];
  products: Record<SkuKey, OfficialR1Product>;
  components: Record<ComponentKey, OfficialR1Component>;
  line: {
    name: string;
    run: number; changeover: number; breakdown: number; unused: number; overtime: number; // giờ/tuần
    startupLoss: number;
    adherence: number;
    outsourcedHours: number; // AN_Bottling_line
  };
  mixer: { name: string; cleaning: number; avgLot: number };
  warehouses: { rm: OfficialR1Warehouse; fg: OfficialR1Warehouse; tankYardTankDaysPerWeek: number };
  /** Nhu cầu thật 26 tuần (Sales > product > Demand pattern). */
  weeklyDemand: Record<SkuKey, number[]>;
  /** Giờ công / ngày, ngày 0…130 (Operations > warehousing). */
  dailyHours: { rm: number[]; fg: number[] };
  /** Tồn (tuần) theo ngày 0…130 (Supply Chain > Inventory development). */
  dailyStockWeeks: { components: Record<ComponentKey, number[]>; products: Record<SkuKey, number[]> };
  kpis: OfficialR1Kpi[];
  ranking: { roi: number; position: number; topRoi: number };
  /** Decision log nguyên văn (nhãn → giá trị) để đối chiếu với notes/round1_official_patch.json. */
  decisions: {
    ops: Record<string, string | number | boolean>;
    sc: { components: Record<ComponentKey, { safetyStockWeeks: number; lotSizeWeeks: number }>; products: Record<SkuKey, { productionIntervalDays: number; safetyStockWeeks: number }>; frozenPeriodWeeks: number };
    purchasing: Record<ComponentKey, Record<string, string | number | boolean>>;
    sales: Record<string, Record<string, string | number | boolean>>;
  };
}
