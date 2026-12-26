import type { SlNeo } from './neoR2';
import type { ComponentKey, SkuKey } from '../data/types';
import type { ForecastEffect } from './forecast';

export type PM = 'None' | 'Minimal' | 'Extensive';

export interface OpsInputs {
  rmInspection: Record<ComponentKey, boolean>;
  rmPalletLocations: number;
  rmFte: number;
  intakeDays: number;
  mixer: string;
  preventiveMaintenance: PM;
  breakdownTraining: boolean;
  bottlingLine: string;
  shifts: number;
  smed: boolean;
  increaseSpeed: boolean;
  fgPalletLocations: number;
  fgFte: number;
  /** Round 2 chính thức: dây chuyền THÊM (tối đa 2, tổng ≤ 3). Dây chuyền chính = bottlingLine / shifts / smed / increaseSpeed.
   *  Số ca, SMED, increase speed là ô của từng dây chuyền (R2_Ops_decisions). Thiếu / rỗng = 1 dây chuyền như R0, R1. */
  extraLines?: LineSetting[];
  /** Round 2: máy trộn THÊM (tối đa 2, tổng ≤ 3). Máy chính = mixer. */
  extraMixers?: string[];
  /** Round 2: Allocate products to bottling lines. Thiếu / tên không có trong danh sách máy = dây chuyền chính. */
  skuLine?: Partial<Record<SkuKey, string>>;
  /** Round 2: Allocate products to mixers. Thiếu / tên không có = máy trộn chính. */
  skuMixer?: Partial<Record<SkuKey, string>>;
  /** Round 3: tự thổi chai PET từ preform (Inflate PET bottles) */
  inflatePet?: boolean;
  /** Round 3: thuê ngoài kho thành phẩm — None / Conventional / Automated / MCC */
  outsourceFg?: string;
  /** Round 3: đối tác MCC (chỉ dùng khi outsourceFg = MCC) */
  mccPartner?: string;
}

/** Ô của một dây chuyền (game: Line settings từng dây chuyền). */
export interface LineSetting { name: string; shifts: number; smed: boolean; increaseSpeed: boolean }

export interface ScInputs {
  components: Record<ComponentKey, { safetyStockWeeks: number; lotSizeWeeks: number }>;
  products: Record<SkuKey, { productionIntervalDays: number; safetyStockWeeks: number }>;
  frozenPeriodWeeks: number;
}

/** Điều kiện hợp đồng của một nguyên liệu (ô đàm phán trong game, tab 4 "Lựa chọn khi đàm phán"). */
export interface PurchasingTerms {
  transport: string; // Truck / Boat (chỉ đổi được với NCC có cả hai)
  tradeUnit: string;
  quality: string;
  deliveryWindow: string;
  paymentTermWeeks: number;
  agreedReliability: number; // 0–1
  /** Số đội nhập từ game (sau đàm phán/Calculate). null = bỏ trống → dùng số trước đàm phán / ước lượng. */
  ciGame: number | null;
  reliabilityActual: number | null; // 0–1
  rejectionActual: number | null; // 0–1
}

export interface PurchasingInputs {
  /** NCC đang chọn cho từng nguyên liệu (tên như trong bảng thị trường). */
  suppliers: Record<ComponentKey, string>;
  /** Điều kiện hợp đồng từng nguyên liệu. Đổi NCC → giao diện đặt lại về điều kiện mặc định của NCC mới. */
  terms: Record<ComponentKey, PurchasingTerms>;
  /** R2 dual sourcing: NCC phụ cho từng NL (chỉ NL game cho phép — data.purchasing.dualSourcing; tối đa 1 / NL). Thiếu / rỗng = không có.
   *  NCC phụ dùng điều kiện niêm yết (listingTerms), chưa đàm phán. */
  secondary?: Partial<Record<ComponentKey, string>>;
  /** Round 3: dự án VMI với NCC của NL đó */
  vmi?: Partial<Record<ComponentKey, boolean>>;
  /** Round 3: supplier development với NCC của NL đó (chỉ tính phí; lợi ích thiếu dữ liệu) */
  supplierDevelopment?: Partial<Record<ComponentKey, boolean>>;
}

/** Điều khoản hợp đồng một khách (ô Negotiate trong game; lựa chọn / khoảng đọc từ tab 6 "LỰA CHỌN HỢP ĐỒNG SALES"). */
export interface SalesCustomerTerms {
  /** "Units" / "Order lines" / "Orders" (chuỗi của sheet) */
  serviceLevelType: string;
  /** Service level hứa, 0–1 (sheet ghi 75–100) */
  serviceLevel: number;
  /** Shelf life yêu cầu, 0–1 (sheet ghi 40–85) */
  shelfLife: number;
  /** Payment term khách (tuần, số nguyên) */
  paymentTermWeeks: number;
  /** None / Light / Middle / Heavy (chuỗi của sheet) */
  promotionalPressure: string;
  /** Short / Middle / Long (chuỗi của sheet) */
  promotionHorizon: string;
  /** Đúng chuỗi lựa chọn của sheet, vd "Box (outer box)" / "Pallet layer" / "Pallet" */
  tradeUnit: string;
  /** Đúng chuỗi lựa chọn của sheet, vd "12.00" … "20.00" */
  orderDeadline: string;
  /** Contract index game hiển thị sau đàm phán. null = bỏ trống → CI R0 × hệ số ước lượng (COEFFS). */
  ciGame: number | null;
  /** Round 3: dự án VMI với khách → deadline 14.00 + Pallet (game tự đặt) */
  vmi?: boolean;
}

export interface SalesInputs {
  /** Theo tên khách (tab 6) */
  customers: Record<string, SalesCustomerTerms>;
  /** Màn hình ord.mgmt (chung 3 khách): Proportional / First come, first served / Customer priority — CHƯA MÔ HÌNH (không đổi số) */
  shortageRule: string;
  /** Thứ tự ưu tiên khách khi Customer priority (đầu = ưu tiên nhất) — CHƯA MÔ HÌNH */
  customerPriority: string[];
  /** Round 2 chính thức — Sales > forecasting, ô "Increase or decrease (%)" từng SKU, dạng tỷ lệ (0,05 = +5%), bước 5%.
   *  Forecast = Weekly demand × (1 + %). Chỉ có tác dụng khi bộ dữ liệu có màn hình forecasting (`data.forecasting`);
   *  trước đó game tự forecast theo nhu cầu. Mô hình: src/model/forecast.ts (ước lượng). */
  forecastPct: Record<SkuKey, number>;
  /** Round 2 chính thức — Sales > cat.mgmt: cặp khách × SKU đã BỎ TICK ("Khách|SKU"). Khách đó không được giao SKU đó.
   *  Game không tự giảm forecast. Rỗng / thiếu = bán như R0. Mô hình: src/model/sales.ts soldTo. */
  catMgmtOff?: string[];
}

export interface Inputs {
  ops: OpsInputs;
  sc: ScInputs;
  purchasing: PurchasingInputs;
  sales: SalesInputs;
}

/** Một con số kết quả có thể kèm nhãn nguồn gốc để UI gắn badge. */
export type Basis = 'rule' | 'calibrated' | 'estimate' | 'r0';

export interface SkuProduction {
  sku: SkuKey;
  demandUnits: number; // đv/tuần
  prodUnits: number; // đv/tuần (gồm phần dư cho obsolete/reject)
  prodLiters: number;
  intervalDays: number;
  batchesPerWeek: number;
  batchLiters: number;
  mixerLotsPerBatch: number;
  mixerLotL: number;
  /** Số mẻ trộn trung bình mỗi lô khi cỡ lô dao động (ops.ts expectedLots); trial = mixerLotsPerBatch */
  mixerLotsAvg: number;
  excessLitersPerBatch: number; // do làm tròn lên mẻ tối thiểu
  availability: number; // tích availability NL (R0)
  adherence: number;
  startupLossEur: number; // cả round
  /** Dây chuyền / máy trộn được gán (R2; R0, R1 = máy chính) */
  line: string;
  mixer: string;
  /** Phần năng lực của dây chuyền SKU đang chạy (adherence = capacityAdherence × availability) */
  capacityAdherence: number;
}

/** Giờ/tuần và chi phí của MỘT dây chuyền (Round 2: tới 3 dây chuyền). */
export interface LineResult {
  name: string;
  skus: SkuKey[];
  shifts: number;
  smed: boolean;
  increaseSpeed: boolean;
  workersPerShift: number;
  speedLph: number;
  regularHours: number;
  run: number;
  changeover: number;
  breakdown: number;
  maintenance: number;
  unused: number;
  overtime: number;
  outsourced: number;
  needHours: number;
  changeoversPerWeek: number;
  capacityAdherence: number;
  planAdherence: number;
  startupLossEur: number;
  bottleneck: boolean;
}

export interface MixerResult {
  name: string;
  skus: SkuKey[];
  lotsPerWeek: number;
  avgLotL: number;
  mixHours: number;
  cleanHours: number;
  utilization: number;
  excessLitersPerWeek: number;
  bottleneck: boolean;
}

export interface DailySeries {
  pallets: number[];
  overflow: number[];
  hours: number[];
}

export interface WarehouseResult {
  capacity: number;
  avgPallets: number;
  peakPallets: number;
  utilization: number;
  avgOverflowPallets: number;
  overflowShare: number;
  overflowCost: number;
  hoursPerWeek: number;
  hoursBreakdown: Record<string, number>; // giờ/tuần theo hạng mục
  fixedHoursPerWeek: number;
  excessHours: number; // giờ vượt giờ cố định, cộng theo ngày (cả round)
  flexHours: number; // giờ thời vụ trả tiền = giờ vượt × hệ số năng suất thời vụ
  flexCost: number;
  flexShare: number; // giờ vượt / tổng giờ công cần
  flexWarn: boolean;
  daysOverCapacity: number;
  recommendedCapacity: number; // đỉnh pallet × (1 + biên an toàn)
  costOptimalCapacity: number; // số chỗ làm (phí chỗ + phí overflow) nhỏ nhất, với chuỗi pallet hiện tại
  costAtOptimal: number; // phí chỗ + overflow tại số chỗ tối ưu (cả round)
  peakDayHours: number;
  daysAboveFixed: number;
  palletsInPerWeek: number;
  orderLinesPerWeek: number;
  daily: DailySeries;
}

export interface ComponentFlow {
  key: ComponentKey;
  supplier: string;
  tradeUnit: string;
  usagePerWeek: number;
  purchasedPerWeek: number;
  orderUnits: number;
  deliveriesPerRound: number;
  avgStockUnits: number;
  avgStockWeeks: number;
  storage: 'pallet' | 'tank';
  avgLocations: number; // pallet hoặc tank
  palletsPerDelivery: number;
}

export interface CostLine {
  id: string;
  label: string;
  group: 'production' | 'warehouse';
  value: number;
  basis: Basis;
}

/** R3: phí thuê ngoài kho thành phẩm cả round (€) */
export interface FgOutsource {
  type: string; partner: string | null;
  /** pallet TB × €/pallet/ngày × số ngày */
  storage: number; inbound: number; outbound: number; obsolete: number; fixedFee: number; total: number;
  avgPallets: number; palletsIn: number; orderLines: number; lots: number; palletsScrapped: number;
  /** true = hai dòng P&L riêng như game Round 3 (chỗ chứa, xử lý); `prepPerPallet` = tiền công chuẩn bị mỗi pallet từ xưởng, đã nằm trong `inbound` */
  split: boolean; prepPerPallet: number;
}

export interface OpsResults {
  production: SkuProduction[];
  prodFactor: number;
  line: {
    name: string;
    speedLph: number;
    regularHours: number;
    run: number;
    changeover: number;
    breakdown: number;
    maintenance: number;
    unused: number;
    overtime: number;
    outsourced: number;
    needHours: number;
    sigmaHours: number;
    changeoversPerWeek: number;
    avgChangeoverH: number;
    capacityAdherence: number;
    planAdherence: number;
    startupLossEur: number;
    freeHours: number; // 168 − nhu cầu trung bình: còn bao nhiêu giờ có thể thêm (kể cả overtime)
    bottleneck: boolean;
  };
  mixer: {
    name: string;
    lotsPerWeek: number;
    avgLotL: number;
    mixHours: number;
    cleanHours: number;
    cleaningShare: number;
    utilization: number;
    excessLitersPerWeek: number;
    bottleneck: boolean;
  };
  /** Từng dây chuyền / máy trộn (1 phần tử khi chỉ có máy chính; `line` / `mixer` = tổng) */
  lines: LineResult[];
  mixers: MixerResult[];
  rm: WarehouseResult;
  fg: WarehouseResult;
  components: ComponentFlow[];
  tankYard: { avgTanks: number; peakTanks: number; tankDays: number; receipts: number; deliveries: number; cost: number };
  costs: CostLine[];
  productionCost: number;
  warehouseCost: number;
  machinesInvestment: number;
  /** R3: thuê ngoài kho TP — phí tính lại theo tồn đã neo (anchor.ts). null = kho tự làm */
  fgOutsource: FgOutsource | null;
  scLink: {
    risk: Record<ComponentKey, import('./supplyChain').ComponentRisk>;
    componentAvailability: Record<ComponentKey, number>;
    /** R2 dual sourcing: availability NL nếu chỉ 1 NCC (chỉ NL có NCC phụ) — mô hình */
    availabilitySingle: Partial<Record<ComponentKey, number>>;
    rmStockRatio: Record<ComponentKey, number>;
    fgStockRatio: Record<SkuKey, number>;
  };
}

export interface FinanceRow {
  id: string;
  group: string;
  label: string;
  r0: number | null;
  value: number;
  modeled: boolean; // true: tính từ model; false: giữ số R0
  /** M4: nguồn của dòng — rule (luật/định mức), model (mô hình hiệu chỉnh R0), estimate (ước lượng), r0 (giữ số R0) */
  basis?: FinanceBasis;
  /** Vì sao dòng có nguồn này (hiện trên tab Finance) */
  why?: string;
  isTotal?: boolean;
  isNew?: boolean;
}

export type FinanceBasis = 'rule' | 'model' | 'estimate' | 'r0';

export interface FinanceResults {
  rows: FinanceRow[];
  realizedRevenue: number;
  cogs: number;
  grossMargin: number;
  indirectCost: number;
  operatingProfit: number;
  investment: number;
  roi: number;
  opsScore: number; // (chi phí sản xuất + kho) / doanh thu
  breakdown: RoiBreakdown;
}

/** Một nút trong cây phân rã ROI. `status`: modeled = tính từ model; r0 = giữ số Round 0; missing = file không có số tách riêng. */
export interface RoiNode {
  id: string;
  label: string;
  value: number | null;
  r0: number | null;
  status: 'modeled' | 'r0' | 'mixed' | 'missing';
  note?: string;
  children?: RoiNode[];
}

export interface RoiBreakdown {
  roi: number;
  operatingProfit: RoiNode;
  investment: RoiNode;
}

export interface Results {
  /** Số hiển thị: neo vào số đề bài (R0 + thay đổi do quyết định) */
  ops: OpsResults;
  /** Số mô hình thô (dùng đo độ chính xác của mô hình so với R0) */
  opsRaw: OpsResults;
  sc: ScResults;
  purchasing: PurchasingResults;
  sales: SalesResults;
  finance: FinanceResults;
  /** V1: ROI "thận trọng" — SL dự kiến dùng min(phương án B, C) (COEFFS.capacitySlopeB/C); luôn ≤ ROI chính */
  conservative: { sales: SalesResults; realizedRevenue: number; operatingProfit: number; roi: number };
  /** R2: ô forecast → SS / lot size hiệu dụng (ước lượng, src/model/forecast.ts) */
  forecast: ForecastEffect;
  /** Vòng chính thức: mức giao neo Round 2 thật (null = đang dùng chuỗi neo R0) — src/model/neoR2.ts */
  neo: SlNeo | null;
}

/** Bậc thay đổi điều khoản (dương = CI tăng theo hướng Info Center). SL & shelf life tính theo điểm %, payment term theo tuần. */
export interface SalesCiSteps {
  tradeUnit: number;
  orderDeadline: number;
  serviceLevel: number;
  serviceLevelType: number;
  shelfLife: number;
  paymentTerm: number;
  promotionalPressure: number;
  promotionHorizon: number;
}

/** Nguồn của contract index khách: sheet (= R0, chưa đổi điều khoản), game (đội nhập), estimate (R0 × hệ số COEFFS). */
/** table = tính từ bảng CI game R2 (Negotiate → Calculate từng ô, cộng dồn) */
export type SalesCiBasis = 'sheet' | 'game' | 'table' | 'estimate';

export interface SalesCustomerResult {
  customer: string;
  /** Contract index đang dùng (kịch bản) */
  contractIndex: number;
  contractIndexR0: number;
  ciBasis: SalesCiBasis;
  /** Đã đổi điều khoản hợp đồng mà chưa nhập CI game → CI là ước lượng */
  ciStale: boolean;
  /** Số bậc thay đổi so với R0 (dương = hướng làm CI tăng theo Info Center; 0 = không đổi) */
  ciSteps: SalesCiSteps;
  terms: SalesCustomerTerms;
  termsR0: SalesCustomerTerms;
  tradeUnit: string;
  tradeUnitR0: string;
  orderDeadline: string;
  orderDeadlineR0: string;
  /** Nhu cầu (đv/tuần) theo promotion: R0 tab 6 và kịch bản */
  demandR0: number;
  demand: number;
  /** SL theo loại đo đang hứa (kịch bản) và R0 theo loại đo R0 */
  slMeasured: number;
  slMeasuredR0: number;
  slOrdersR0: number;
  slOrders: number;
  /** Phải thu (AR) ước lượng = revenue/tuần × payment term */
  arR0: number;
  ar: number;
  /** M4: phí phân phối theo khách — tab 6 R0 × (pallet giao/tuần mới ÷ baseline) */
  distributionR0: number;
  distribution: number;
  serviceLevelType: string;
  promised: number; // SL hứa (tab 6)
  slOrderLinesR0: number;
  slOrderLines: number; // ước lượng kịch bản (= R0 khi không đổi gì)
  slPiecesR0: number;
  slPieces: number;
  shortfallR0: number; // max(0, hứa − SL R0)
  shortfall: number;
  contractedR0: number; // tab 2
  contracted: number; // = contracted R0 × (CI ÷ CI R0) — ước lượng khi CI đổi; nhu cầu giữ R0
  penaltyR0: number; // âm, tab 2
  penalty: number; // âm
  revenueR0: number;
  revenue: number;
  /** Penalty đã bị chặn ở −contracted (doanh thu khách = 0) */
  capped: boolean;
  /** Mức thiếu SL > COEFFS.outOfRangeFactor × mức thiếu R0 (hoặc bị chặn): ngoại suy xa điểm R0 duy nhất → số kém tin cậy */
  outOfRange: boolean;
  /** Cách tính phạt/thưởng: 'sheet' = đúng R0; 'table' = luật bảng CI (×2 / ×½, neo R0); 'r0scale' = cách cũ (SL ngoài bảng / đổi SL type / không có bảng) */
  penaltyRule: 'sheet' | 'table' | 'r0scale';
  /** Hệ số neo R0 của phần phạt theo luật bảng (phạt sheet ÷ phạt luật ở R0); null nếu không dùng luật bảng */
  penaltyAnchor: number | null;
  attainedCiR0: number;
  attainedCi: number; // = attained CI R0 × (revenue ÷ revenue R0)
}

export interface SalesResults {
  customers: SalesCustomerResult[];
  realizedRevenue: number;
  penaltyTotal: number;
  /** Service level outbound order lines (dashboard) = R0 + (TB gia quyền order lines mới − baseline) */
  slOutbound: number | null;
  /** Độ dốc SL theo plan adherence (hồi quy 6 SKU R0) */
  adherenceSlope: { slope: number; r2: number };
  /** Thay đổi phải thu (AR) so với baseline → dòng Investment "Payment terms" (ước lượng, neo R0) */
  arDelta: number;
  /** M4: Σ phí phân phối theo khách (tab 6) — R0 và kịch bản; P&L dùng 192.114 (tab 2) × tỷ lệ */
  distributionR0: number;
  distribution: number;
  /** R3: phí dự án VMI với khách cả round [game] */
  vmiFee: number;
}

/** Nguồn của một số Purchasing: sheet (= R0), game (đội nhập), estimate (ước lượng), scaled (R0 × tỷ lệ mô hình). */
export type PurBasis = 'sheet' | 'game' | 'table' | 'estimate' | 'scaled';

export interface PurchasingComponentResult {
  key: ComponentKey;
  supplier: string;
  supplierR0: string;
  isR0Supplier: boolean;
  transport: string;
  tradeUnit: string;
  quality: string;
  deliveryWindow: string;
  paymentTermWeeks: number;
  leadTimeDays: number;
  basePrice: number;
  contractIndex: number;
  ciBasis: PurBasis;
  /** Điều kiện đã đổi so với mặc định của NCC nhưng chưa nhập CI game → giá đang dùng CI trước đàm phán */
  ciStale: boolean;
  /** CI bảng game cho điều khoản hiện tại khi CI game đã nhập lệch bảng > 0,005 (nghi nhập cho điều khoản cũ); null = khớp */
  ciGameVsTable: number | null;
  /** Số game đang giữ là số của hợp đồng Round 2, điều khoản đã đổi → model tra bảng / dời theo cam kết thay vì dùng thẳng; null = còn đúng */
  gameStale: { ci: number | null; reliability: number | null; rejection: number | null; agreedReliability: number } | null;
  /** Reliability cam kết ngoài khoảng đã đo → CI giữ ở mức đo gần nhất này (ước lượng) */
  ciNearestReliability: number | null;
  /** CI ở mức reliability này suy từ đường giá chung của game (NCC chưa đo riêng mức này) → ước lượng */
  ciCurve: boolean;
  reliability: number;
  reliabilityBasis: PurBasis;
  rejection: number;
  rejectionBasis: PurBasis;
  amountPurchased: number; // cả round (hiển thị: R0 × tỷ lệ mô hình)
  goodsValue: number; // giá × lượng mua
  transportCost: number;
  purchaseValue: number;
  purchaseValueR0: number;
  transportCostR0: number;
  /** Purchase value ÷ lượng mua (gồm phí vận chuyển) — như cột "Giá thực trả" tab 4 */
  pricePaid: number;
  deliveriesPerRound: number;
  /** Phải trả NCC ước lượng = purchase value/tuần × payment term (dùng cho thay đổi Investment) */
  payables: number;
  /** R2 dual sourcing: phần mua ở NCC phụ (ĐÃ gộp vào goodsValue / transportCost / purchaseValue ở trên). null = không có NCC phụ. */
  secondary: SecondaryPurchase | null;
}

/** Mua ở NCC phụ (ước lượng): NCC phụ chỉ nhận đơn khi NL sắp hết [game], mỗi đơn = 1 tuần nhu cầu kế hoạch [game].
 *  Số đơn / round = số chu kỳ giao × xác suất chu kỳ có nguy cơ hết hàng (mô hình). */
export interface SecondaryPurchase {
  supplier: string;
  leadTimeDays: number;
  reliability: number;
  contractIndex: number;
  ciBasis: PurBasis;
  ordersPerRound: number;
  /** phần lượng mua chuyển sang NCC phụ (0–1) */
  share: number;
  goodsValue: number;
  transportCost: number;
  purchaseValue: number;
}

export interface PurchasingResults {
  components: PurchasingComponentResult[];
  purchaseValue: number;
  transportCost: number;
  inboundOrderLines: number; // € (P&L)
  inboundOrders: number; // € (P&L)
  deliveriesPerRound: number;
  /** Thay đổi dòng Investment: Payment terms (AR − AP) do payment term NCC — ước lượng */
  paymentTermsDelta: number;
  /** R2 dual sourcing: phí cố định NCC phụ cả round = số NCC phụ × phí / năm [game] × ½ (dòng Indirect mới) */
  dualSourcingFee: number;
  /** R3: phí dự án VMI / supplier development với NCC cả round [game] */
  vmiFee: number;
  supplierDevelopmentFee: number;
  /** KPI dashboard (đã neo R0 + chênh lệch) */
  kpi: { rejection: number; reliability: number; rawMaterialCosts: number; avgContractIndex: number };
}

/** Một ô hiển thị: số sheet R0, số kịch bản (= R0 khi không đổi gì), và cách ra số kịch bản. */
export interface SheetCell {
  r0: number | null;
  value: number | null;
  basis: 'sheet' | 'scaled' | 'model' | 'notModeled';
}

export interface ScComponentResult {
  key: ComponentKey;
  /** Các cột tab 7 theo đúng thứ tự sheet */
  sheet: {
    reliability: SheetCell; stockUnits: SheetCell; stockWeeks: SheetCell; stockValue: SheetCell; economicWeeks: SheetCell;
    demandPerWeek: SheetCell; obsoletes: SheetCell; availability: SheetCell; bias: SheetCell; amountPurchased: SheetCell; orderSize: SheetCell;
  };
  deliveries: SheetCell;
  supplier: string;
  safetyStockWeeks: number;
  lotSizeWeeks: number;
  orderUnits: number;
  deliveriesPerRound: number;
  avgStockWeeks: number;
  avgLocations: number;
  storage: 'pallet' | 'tank';
  stockValue: number;
  stockValueR0: number;
  availability: number;
  availabilityR0: number;
  leadTimeWeeks: number;
  reliability: number;
  recommendedSsWeeks: number;
  stockoutDaysR0: number | null;
}

export interface ScProductResult {
  sku: SkuKey;
  sheet: {
    demandPerWeek: SheetCell; slPieces: SheetCell; slOrderLines: SheetCell; stockWeeks: SheetCell; stockValue: SheetCell; economicWeeks: SheetCell;
    floatingStock: SheetCell; obsoletes: SheetCell; obsoleteValuePerWeek: SheetCell; mape: SheetCell; bias: SheetCell; batches: SheetCell;
    startupLoss: SheetCell; rejects: SheetCell; planAdherence: SheetCell;
  };
  intervalDays: number;
  safetyStockWeeks: number;
  batchesPerRound: number;
  avgStockWeeks: number;
  theoryStockWeeks: number;
  stockValue: number;
  stockValueR0: number;
  slPiecesR0: number;
  slPiecesEst: number;
  /** V1: SL thận trọng = min(phương án B, phương án C) — luôn ≤ slPiecesEst */
  slPiecesEstCons: number;
  /** SL order lines theo phương án thận trọng (COEFFS.capacitySlopeC) */
  slOrderLinesEstCons: number;
  /** C2: obsolete kịch bản theo tuổi tồn (= R0 khi không đổi SS/interval) */
  obsoleteEst: number;
  obsoleteValuePerWeek: number;
  obsoleteValuePerWeekR0: number;
  targetServiceLevel: number;
  recommendedSsWeeks: number;
  maxAgeWeeks: number;
  allowedAgeWeeks: number | null;
  obsoleteR0: number;
  stockoutDaysR0: number | null;
  componentAvailability: number;
}

export interface ScResults {
  components: ScComponentResult[];
  products: ScProductResult[];
  /** components/products: giá trị theo giá mua mới; *AtR0Price: cùng lượng tồn nhưng giá R0 (dùng cho KPI số tuần tồn — theo LƯỢNG) */
  stockValue: { components: number; products: number; total: number; componentsR0: number; productsR0: number; componentsAtR0Price: number; productsAtR0Price: number };
  /** C2: tổng giá trị obsolete/tuần (6 SKU) kịch bản và R0 (tab 7) */
  obsoleteValuePerWeek: number;
  obsoleteValuePerWeekR0: number;
}
