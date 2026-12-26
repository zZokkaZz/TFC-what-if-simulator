/**
 * Kết quả THẬT của Round 3 vòng CHÍNH THỨC (Team 102 nộp bộ 15 ô = notes/R3_chot_nop.json), đọc từ data/official/TFC_Official_R3_KQ.xlsx
 * bằng scripts/build-data-official-r3-kq.ts → src/data/official/round3_results.json. Mọi số chép nguyên từ file.
 * Dùng để chấm model (tests/official-r3kq-data.test.ts, OFFICIAL_R3_ANALYSIS.md) — KHÔNG đưa vào simulate làm đầu vào.
 */
import type { ComponentKey, SkuKey } from './types';
import type { OfficialR2Component, OfficialR2Customer, OfficialR2CustomerProduct, OfficialR2Product, OfficialR2Warehouse } from './officialR2ResultsTypes';

export interface OfficialR3FinanceRow {
  label: string;
  level: number; // cột "Cấp": 1 = tổng lớn nhất
  parent: string | null;
  r3: number;
  r2: number;
  diff: number;
}

export interface OfficialR3Kpi {
  department: string; // 4 phòng + "My Company"
  kpi: string;
  rounds: Record<string, number | null>; // "-2" … "3", đơn vị như game ghi (KPI có % ghi 34.68 = 34,68%)
  /** Dải các đội của từng round: low = đầu kém, high = đầu tốt (80% số đội nằm trong). Round −2…0 game chưa có so sánh thật. */
  low: Record<string, number | null>;
  high: Record<string, number | null>;
}

export interface OfficialR3Results {
  meta: { source: string; sheets: string[]; note: string };
  finance: OfficialR3FinanceRow[];
  customers: Record<string, OfficialR2Customer>;
  customerProducts: (OfficialR2CustomerProduct & { demandValuePerWeek: number; grossMarginPerWeek: number; grossMarginPerPiece: number })[];
  products: Record<SkuKey, OfficialR2Product>;
  components: Record<ComponentKey, OfficialR2Component>;
  line: {
    name: string;
    run: number; changeover: number; breakdown: number; unused: number; overtime: number; // giờ/tuần
    breakdownAnalysis: number;
    startupLoss: number;
    adherence: number;
    outsourcedHours: number;
  };
  mixer: { name: string; cleaning: number; avgLot: number };
  /** Kho thành phẩm R3 thuê ngoài: game chỉ hiện Usage, Order lines, Pallets. */
  warehouses: { rm: OfficialR2Warehouse; fgOutsourced: { usage: number; orderLinesPerWeek: number; palletsPerWeek: number }; tankYardTankDaysPerWeek: number };
  weeklyDemand: Record<SkuKey, number[]>; // tuần 1…26
  weeklyDemandWeek0: Record<SkuKey, number>;
  forecast: Record<SkuKey, { weeklyDemand: number; pct: number; forecast: number; actualDemand: number; bias: number }>;
  dailyHours: { rm: number[] }; // ngày 0…130; kho TP thuê ngoài: game không còn biểu đồ
  dailyStockWeeks: { components: Record<ComponentKey, number[]>; products: Record<SkuKey, number[]> };
  kpis: OfficialR3Kpi[];
  ranking: {
    roi: number; position: number; topRoi: number; secondRoi: number;
    weightedRoi: number; weightedPosition: number; topWeightedRoi: number;
    /** 5 đội đầu mỗi bảng ROI (chỉ hạng và số, không tên đội). */
    topRound3: number[]; topWeighted: number[];
    departments: Record<string, { ofRound3: number | null; untilRound3: number | null }>;
  };
  decisions: {
    ops: Record<string, string | number | boolean>;
    sc: { components: Record<ComponentKey, { safetyStockWeeks: number; lotSizeWeeks: number }>; products: Record<SkuKey, { productionIntervalDays: number; safetyStockWeeks: number }>; frozenPeriodWeeks: number };
    purchasing: Record<ComponentKey, Record<string, string | number | boolean>>;
    sales: Record<string, Record<string, string | number | boolean>>;
    catMgmt: Record<string, Record<SkuKey, boolean>>;
  };
}
