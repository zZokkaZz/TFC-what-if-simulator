/**
 * Kết quả THẬT của Round 2 vòng CHÍNH THỨC (game đã tính, Team 102 nộp bộ B+), đọc từ data/official/TFC_Official_R2_KQ.xlsx
 * bằng scripts/build-data-official-r2-kq.ts → src/data/official/round2_results.json.
 * Mọi số chép nguyên từ file (tỷ lệ dạng 0–1 như file ghi). Khóa SKU / nguyên liệu nội bộ như round0.json (meta.skuNames).
 * Dùng để backtest model (tests/backtest-official-r2.test.ts, OFFICIAL_R2_ANALYSIS.md) — KHÔNG đưa vào simulate làm đầu vào.
 */
import type { ComponentKey, SkuKey } from './types';

export interface OfficialR2FinanceRow {
  label: string;
  level: number; // cột "Cấp": 1 = tổng lớn nhất
  parent: string | null; // nhãn dòng cha gần nhất (cấp nhỏ hơn)
  r2: number;
  r1: number;
  diff: number;
}

export interface OfficialR2Customer {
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
  contracted: number; // R2_Finance: Contracted sales revenue / khách
  bonus: number; // R2_Finance: Bonus or penalties > Service level / khách (dương = thưởng, âm = phạt)
}

export interface OfficialR2CustomerProduct {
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

export interface OfficialR2Product {
  name: string;
  demandPerWeek: number;
  unitPrice: number;
  grossMarginPerPiece: number;
  slPieces: number;
  slOrderLines: number;
  osa: number;
  obsolete: number; // R2_SC_product
  obsoleteAnalysis: number; // AN_Product round 2
  obsoleteValuePerWeek: number;
  stockWeeks: number;
  stockValue: number;
  batches: number; // "Production batches"
  startupLoss: number; // cột "Start up productivity loss per batch (value)" — thực ra là tổng theo SKU (cộng 6 SKU = số dây chuyền)
  rejectsValue: number;
  adherence: number;
  mape: number;
  bias: number;
}

export interface OfficialR2Component {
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

export interface OfficialR2Warehouse {
  capacity: number;
  usage: number;
  cubeUtilization: number;
  overflow: number;
  orderLinesPerWeek: number;
  palletsPerWeek: number;
  hoursPerWeek: number;
  flexFte: number;
}

export interface OfficialR2Kpi {
  department: string;
  kpi: string;
  rounds: Record<string, number | null>; // "-2" … "2"
  bandLow: number | null;
  bandHigh: number | null;
}

export interface OfficialR2Results {
  meta: { source: string; sheets: string[]; note: string };
  finance: OfficialR2FinanceRow[];
  customers: Record<string, OfficialR2Customer>;
  customerProducts: OfficialR2CustomerProduct[];
  products: Record<SkuKey, OfficialR2Product>;
  components: Record<ComponentKey, OfficialR2Component>;
  line: {
    name: string;
    run: number; changeover: number; breakdown: number; unused: number; overtime: number; // giờ/tuần (Operations > mixing and bottling)
    breakdownAnalysis: number; // AN_Bottling_line (game làm tròn khác màn hình mixing: 5 vs 5,3)
    startupLoss: number;
    adherence: number;
    outsourcedHours: number; // AN_Bottling_line
  };
  mixer: { name: string; cleaning: number; avgLot: number };
  warehouses: { rm: OfficialR2Warehouse; fg: OfficialR2Warehouse; tankYardTankDaysPerWeek: number };
  /** Nhu cầu theo tuần (Sales > product > Demand pattern): tuần 1…26; tuần 0 của biểu đồ để riêng. */
  weeklyDemand: Record<SkuKey, number[]>;
  weeklyDemandWeek0: Record<SkuKey, number>;
  /** Forecast đã nhập (decision log) và nhu cầu thật (Product report). */
  forecast: Record<SkuKey, { weeklyDemand: number; pct: number; forecast: number; actualDemand: number; bias: number }>;
  /** Giờ công / ngày, ngày 0…130 (Operations > warehousing). */
  dailyHours: { rm: number[]; fg: number[] };
  /** Tồn (tuần) theo ngày 0…130 (Supply Chain > Inventory development). */
  dailyStockWeeks: { components: Record<ComponentKey, number[]>; products: Record<SkuKey, number[]> };
  kpis: OfficialR2Kpi[];
  /** My Company + 4 dashboard: giá trị Round 2 + dải "KPI" (low – high) của game. Game không hiện best score / phân vị. */
  benchmark: { department: string; kpi: string; value: number | null; bandLow: number | null; bandHigh: number | null }[];
  ranking: {
    roi: number; position: number; topRoi: number; // ROI Round 2 (bảng "of Round #2, ROI")
    weightedRoi: number; weightedPosition: number; topWeightedRoi: number; // bảng chính "Weighted ROI" (until Round #2)
    roiR1Position: number; topRoiR1: number;
    departments: Record<string, { ofRound2: number | null; untilRound2: number | null }>; // thứ hạng điểm phòng của Team 102
  };
  /** Decision log nguyên văn (nhãn → giá trị) để đối chiếu với notes/round2_official_patch.json #3 (B+). */
  decisions: {
    ops: Record<string, string | number | boolean>;
    sc: { components: Record<ComponentKey, { safetyStockWeeks: number; lotSizeWeeks: number }>; products: Record<SkuKey, { productionIntervalDays: number; safetyStockWeeks: number }>; frozenPeriodWeeks: number };
    purchasing: Record<ComponentKey, Record<string, string | number | boolean>>;
    sales: Record<string, Record<string, string | number | boolean>>;
    catMgmt: Record<string, Record<SkuKey, boolean>>;
  };
}
