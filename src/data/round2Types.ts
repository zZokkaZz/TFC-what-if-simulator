// Kiểu dữ liệu Round 2 (sinh từ data/TFC_Round2.xlsx bởi scripts/build-data-r2.ts) và lịch sử nhiều round
// (data/TFC_Analysis_R-2_R2.xlsx → src/data/history.json). Mọi số chép từ file, không tính lại.
import type { ComponentKey } from './types';
import type { Round1Data } from './round1Types';

/** Một dòng Finance report Round 2: cột Round 2 và cột Round 1 như game hiện. */
export interface R2FinanceRow { label: string; r2: number; r1: number; level: number }

export interface Round2Data extends Omit<Round1Data, 'finance' | 'ciTables' | 'components' | 'suppliers' | 'customers'> {
  finance: {
    rows: R2FinanceRow[];
    roi: number;
    realizedRevenue: number;
    contracted: Record<string, number>;
    /** Penalty (âm) hoặc thưởng (dương) service level theo khách, Finance R2 */
    penaltyBonus: Record<string, number>;
    operatingProfit: number;
    investment: number;
    paymentTerms: { r2: number; r1: number };
    stock: number;
    /** Dòng "Interest" (cấp 2, chi phí tài chính) — R2 và R1 */
    interest: { r2: number; r1: number };
  };
  components: Record<ComponentKey, Round1Data['components'][ComponentKey] & { obsoletes: number; economicWeeks: number }>;
  suppliers: Record<ComponentKey, Round1Data['suppliers'][ComponentKey] & { orderLines: number }>;
  customers: Record<string, Round1Data['customers'][string] & { attainedShelfLife: number; daysInWarehouse: number }>;
  /** Lịch sử KPI dashboard đã tick ở R2 (đơn vị như biểu đồ game: % là số phần trăm). Chỉ số 0..4 = round −2, −1, 0, 1, 2. */
  kpiHistory: Record<string, { team: (number | null)[]; bandLow: (number | null)[]; bandHigh: (number | null)[] }>;
}

/** Bảng Analysis của game, mỗi tab = danh sách dòng (tiêu đề cột → giá trị), round −2 … 2. */
export interface HistoryData {
  meta: { source: string; generatedAt: string; sheets: string[] };
  tables: Record<string, Record<string, number | string | null>[]>;
}
