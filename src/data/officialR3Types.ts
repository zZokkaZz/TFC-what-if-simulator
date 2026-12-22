// Kiểu dữ liệu ROUND 3 CHÍNH THỨC (data/official/TFC_Official_R3.xlsx → src/data/official/round3.json, scripts/build-data-official-r3.ts).
// Mọi số chép từ file (đội trích từ game trước khi nộp Round 3). CHƯA nối vào model: chờ người dùng duyệt (notes/R3_official_doc_file.md).
import type { ComponentKey, SkuKey } from './types';
import type { OfficialR2Data, OfficialR2IntervalTry, OfficialR2Line, OfficialR2MarketRow, OfficialR2Mixer, OfficialR2PurContract, OfficialR2SalesContract, OfficialR2ToolResult } from './officialR2Types';

export interface OfficialR3OpsCell {
  screen: string; object: string; field: string;
  r3: number | string | boolean | null;
  /** Cột "Giá trị Round 2" của file; "không có ô" = ô mới */
  r2: number | string | boolean | null;
  allowed: string; status: string; effect: string;
}
/** Một lần bấm thử ở Operations (tab R3_Ops_thu) */
export interface OfficialR3OpsTry { screen: string; field: string; base: string; tried: string; seen: string; popup: string; restored: string }

/** Một dòng Negotiate → Calculate. field / value = null với dòng gốc, tổ hợp nhiều ô, dòng lỗi. */
export interface OfficialR3SalesNegotiateRow { customer: string; item: string; base: number | string | null; tried: number | string | null; ci: number | null; delta: number | null; note: string }
export interface OfficialR3PurNegotiateRow {
  component: ComponentKey; supplier: string; change: string; field: string | null; value: number | string | null;
  ci: number | null; delta: number | null; leadTimeDays: number | null; note: string;
}
export interface OfficialR3MarketRow extends Omit<OfficialR2MarketRow, 'changeNote' | 'changed'> {
  certification: boolean; country: string; freeCapacity: number; marketShare: number; startPaymentTerm: string; basicContractIndex: number;
  /** Phí vận chuyển ở bóng đèn; NCC có 2 phương tiện → chuỗi "Truck / Boat" như file */
  costsPerShipment: number | string; costPerPallet: number | string; costPerFull: number | string;
  freeCapacityExclTfc: number; dualSourceButton: boolean; note: string;
}
/** Biểu phí thuê ngoài kho thành phẩm (đọc từ chữ của tab R3_Ops_moi) */
export interface OfficialR3WarehouseTariff { perPalletDay: number; perPalletIn: number; perOrderLineOut: number }
export interface OfficialR3NewOptions {
  inflatePet: { feePerYear: number; investment: number; priceFactor: number; spaceFactor: number; text: string };
  outsourceFg: {
    Conventional: OfficialR3WarehouseTariff & { perObsoleteLot: number };
    Automated: OfficialR3WarehouseTariff;
    MCC: { feePerYear: number; partners: string[]; maxDistributionSaving: number; maxCiIncrease: number; text: string };
  };
  supplierDevelopment: { feePerYear: number; text: string };
  vmiSupplier: { feePerYear: number; text: string };
  vmiCustomer: { feePerYear: number; orderDeadline: string; tradeUnit: string; ci: Record<string, { off: number; on: number }>; text: string };
  dualSourcing: { feePerYear: number; suppliers: { component: ComponentKey; supplier: string }[] };
}
export interface OfficialR3NewItem { dept: 'Ops' | 'Purchasing' | 'Sales' | 'Supply Chain'; item: string; where: string; detail: string; cost: string; effect: string }

export interface OfficialR3Data {
  meta: { source: string; sheets: string[]; notes: string[] };
  ops: {
    cells: OfficialR3OpsCell[];
    decisions: OfficialR2Data['ops']['decisions'] & { inflatePet: boolean; outsourceFg: string; mccPartner: string | null };
    lines: OfficialR2Line[]; mixers: OfficialR2Mixer[];
    tool: { line: string; products: { sku: SkuKey; demand: number; interval: number }[]; result: OfficialR2ToolResult };
    tries: OfficialR3OpsTry[];
  };
  sc: OfficialR2Data['sc'] & { intervalTries: (OfficialR2IntervalTry & { line: string; no: number })[] };
  purchasing: {
    contracts: (OfficialR2PurContract & { supplierDevelopment: boolean; vmi: boolean; dualSource: string })[];
    market: OfficialR3MarketRow[];
    negotiate: OfficialR3PurNegotiateRow[];
  };
  sales: {
    contracts: (Omit<OfficialR2SalesContract, 'note'> & { vmi: boolean; attainedCiR2: number; note: string })[];
    negotiate: OfficialR3SalesNegotiateRow[];
    shortageRule: { value: string; choices: string[] };
    catMgmt: { sku: SkuKey; on: Record<string, boolean> }[];
    forecasting: { sku: SkuKey; weeklyDemand: number; pct: number; forecast: number }[];
    options: { screen: string; field: string; choices: string; state: string; vsR2: string }[];
  };
  newOptions: OfficialR3NewOptions;
  newItems: OfficialR3NewItem[];
}
