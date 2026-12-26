// Kiểu dữ liệu Round 0 (sinh bởi scripts/build-data.ts từ data/TFC_Round0.xlsx).
// Mọi số đều lấy từ file Excel, không gõ tay.
import type { Inputs } from '../model/types';

export type SkuKey = 'Orange 1L' | 'C-power 1L' | 'Mango 1L' | 'Orange PET' | 'C-power PET' | 'Mango PET';
export type ComponentKey = 'Pack' | 'PET' | 'Orange' | 'Mango' | 'Vitamin C';
export type Quality = 'High' | 'Middle' | 'Poor';
export type TradeUnit = 'Pallet' | 'Tank' | 'IBC' | 'Drum' | string;

export interface FinanceLine {
  group: string;
  label: string;
  value: number;
  note: string | null;
}

export interface Product {
  key: SkuKey;
  name: string;
  packaging: 'Pack' | 'PET';
  litersPerUnit: number;
  unitsPerCase: number;
  unitsPerLayer: number;
  unitsPerPallet: number;
  basePrice: number;
  bom: Record<ComponentKey, number>; // số đơn vị component / 1 đơn vị sản phẩm
  demandPerWeek: number; // đơn vị/tuần R0
}

export interface Component {
  key: ComponentKey;
  name: string;
  unit: string; // 'cái' | 'lít'
  basePrice: number;
  spec: string;
  unitsPerPallet: number | null; // bao bì: cái/pallet
  unitsPerLayer: number | null;
  liquidUnits: { drum: number; ibc: number; tank: number } | null; // lít/đơn vị chứa
  shelfLifeWeeks: number | null;
}

export interface SupplierTerms {
  component: ComponentKey;
  supplier: string;
  inUse: boolean;
  contractIndex: number;
  quality: Quality;
  leadTimeDays: number;
  certified: boolean;
  country: string;
  transport: string;
  freeCapacity: number;
  paymentTermWeeks: number;
  tradeUnit: TradeUnit;
  agreedReliability: number;
  deliveryWindow: string;
}

export interface SupplierResult {
  supplier: string;
  component: ComponentKey;
  reliability: number;
  rejection: number;
  purchaseValue: number;
  transportCost: number;
  demandPerWeek: number;
  pricePaid: number;
  orderSize: number;
  deliveriesCol: number | null;
  orderLinesCol: number | null;
  purchasedInRound: number | null;
}

export interface SupplierSpec {
  component: ComponentKey;
  supplier: string;
  inUse: boolean;
  basicContractIndex: number;
  marketContractIndex: number;
  basePrice: number;
  transportModes: string[];
  leadTimeDays: Record<string, number>;
  costPerShipment: Record<string, number>;
  costPerSmallUnit: Record<string, number>; // € / pallet, drum hoặc IBC
  costPerFull: Record<string, number>; // € / FTL hoặc tank
  freeCapacityExclTfc: number;
  freeCapacityInclTfc: number;
  startPaymentTerm: string;
  worldShare: number;
  certified: boolean;
}

export interface NegotiationOption {
  component: ComponentKey;
  tradeUnits: string[];
  qualities: string[];
  deliveryWindows: string[];
  paymentTerm: string;
  reliability: string;
  transport: string;
}

export interface Mixer {
  name: string;
  inUse: boolean;
  minBatchL: number;
  maxBatchL: number;
  annualFee: number;
  costPerRunHour: number;
  investment: number;
  mixHoursPerBatch: number;
  cleanHours: number;
}

export interface BottlingLine {
  name: string;
  inUse: boolean;
  speedLph: number;
  workersPerShift: number;
  annualFee: number;
  investment: number;
  formulaChangeoverH: number;
  sizeChangeoverH: number;
  tolerance: 'Narrow' | 'Middle' | 'Wide' | string;
  startupLoss: number;
}

export interface OpsDecisionsR0 {
  rmInspection: Record<ComponentKey, boolean>;
  rmPalletLocations: number;
  rmFte: number;
  intakeDays: number;
  mixer: string;
  preventiveMaintenance: 'None' | 'Minimal' | 'Extensive';
  breakdownTraining: boolean;
  bottlingLine: string;
  shifts: number;
  smed: boolean;
  increaseSpeed: boolean;
  fgPalletLocations: number;
  fgFte: number;
}

export interface OpsResultsR0 {
  rm: { capacity: number; usage: number; utilization: number; overflow: number; orderLinesPerWeek: number; palletsPerWeek: number; hoursPerWeek: number; flexFte: number };
  tankYard: { tankDaysPerWeek: number; capacity: number | null; usage: number | null; tanksPerWeek: number | null; /** usage TB trong ghi chú tab 5 (5,85); null = thiếu */ usageNoteTab5: number | null };
  fg: { capacity: number; usage: number; utilization: number; overflow: number; orderLinesPerWeek: number; palletsPerWeek: number; hoursPerWeek: number; flexFte: number };
  line: { name: string; run: number; changeover: number; breakdown: number; unused: number; overtime: number; planAdherence: number; startupLossEur: number; outsourcedH: number };
  mixer: { name: string; cleaningShare: number; avgLotL: number };
}

export interface CustomerContract {
  customer: string;
  stores: number;
  marketShare: number;
  valueForMoney: boolean;
  contractIndex: number;
  serviceLevelType: string;
  serviceLevel: number;
  shelfLife: number;
  orderDeadline: string;
  tradeUnit: string;
  paymentTermWeeks: number;
  promotionalPressure: string;
  promotionHorizon: string;
  skus: string;
}

/** Khóa ô hợp đồng Sales (khối "LỰA CHỌN HỢP ĐỒNG SALES", tab 6). */
export type SalesOptionKey = 'serviceLevelType' | 'serviceLevel' | 'shelfLife' | 'orderDeadline' | 'tradeUnit' | 'paymentTermWeeks'
  | 'promotionalPressure' | 'promotionHorizon' | 'shortageRule' | 'skus';

/** Một ô hợp đồng Sales: lựa chọn của game (dropdown) hoặc khoảng cho phép, giá trị R0 từng khách, tác động (Info Center). Chép nguyên văn tab 6. */
export interface SalesOption {
  key: SalesOptionKey;
  /** Tên ô như sheet ghi (cột "Ô quyết định") */
  field: string;
  /** Nguyên văn cột "Lựa chọn / khoảng cho phép" */
  choicesText: string;
  /** Danh sách lựa chọn (tách theo "|"), null nếu là khoảng số */
  choices: string[] | null;
  /** Khoảng số (đơn vị như sheet ghi, vd 75–100 cho %), null nếu là danh sách */
  range: { min: number; max: number } | null;
  /** Giá trị R0 từng khách, nguyên văn (null = ô trống) */
  r0: Record<string, string | number | null>;
  impact: string;
  /** Chỉ Promotional pressure: % nhu cầu thêm theo từng lựa chọn, đọc từ câu tác động (vd "Light 0,5–1,0%"), dạng 0–1 */
  levels?: Record<string, { min: number; max: number }>;
}

export interface CustomerResult {
  customer: string;
  attainedContractIndex: number;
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
  distributionCost: number;
}

export interface ProductResult {
  sku: SkuKey;
  demandPerWeek: number;
  demandValuePerWeek: number;
  avgPrice: number;
  gmPerUnit: number;
  slPieces: number;
  slOrderLines: number;
  osa: number;
  orderLinesPerWeek: number;
  obsolete: number;
  obsoletePerWeekEur: number;
}

export interface CustomerProduct {
  customer: string;
  sku: SkuKey;
  demandPerWeek: number;
  price: number;
  attainedShelfLife: number;
  slPieces: number;
  slOrderLines: number;
  osa: number;
  promoUplift: number;
}

export interface ComponentStock {
  component: ComponentKey;
  supplierReliability: number;
  stockUnits: number;
  stockWeeks: number;
  stockValue: number;
  economicWeeks: number;
  demandPerWeek: number;
  availability: number;
  purchasedInRound: number;
  orderSize: number;
  obsoletes: number | null;
  bias: number | null;
}

export interface ProductStock {
  sku: SkuKey;
  slPieces: number;
  slOrderLines: number;
  stockWeeks: number;
  stockValue: number;
  obsolete: number;
  mape: number;
  batches: number;
  startupLossEur: number; // tổng cả round của SKU (cột ghi "per batch" nhưng cộng lại = tổng 8.435)
  planAdherence: number;
  demandPerWeek: number | null;
  economicWeeks: number | null;
  floatingStockValue: number | null;
  obsoleteValuePerWeek: number | null;
  bias: number | null;
  rejectsEur: number | null;
}

export interface DailyRow {
  day: number;
  rmWeeks: Record<ComponentKey, number>;
  fgWeeks: Record<SkuKey, number>;
  rmHours: number;
  fgHours: number;
}

/** Bảng CI game của VÒNG CHÍNH THỨC (Negotiate → Calculate, mỗi lần đổi 1 ô; tab R1_Sales_negotiate / R1_Pur_negotiate). */
export interface OfficialCiTables {
  /** serviceLevelLow: SL hứa 75–84% (đo ở R2, R3). Từ 24/12 dùng cho cả CI hợp đồng lẫn đường thưởng / phạt, để không gãy ở 85% */
  sales: { customer: string; field: 'paymentTermWeeks' | 'serviceLevel' | 'serviceLevelLow' | 'shelfLife' | 'orderDeadline' | 'tradeUnit' | 'promotionalPressure'; value: number | string; ci: number; round?: 3 }[];
  purchasing: { component: ComponentKey; supplier: string; field: 'base' | 'tradeUnit' | 'quality' | 'deliveryWindow' | 'paymentTermWeeks' | 'agreedReliability' | 'transport'; value: number | string; ci: number; leadTimeDays: number | null }[];
  /** Mức reliability cam kết bổ sung từ R3_Pur_negotiate (cùng gốc với `purchasing`). `curve: true` = NCC chưa đo mức này, suy từ ĐƯỜNG GIÁ CHUNG
   *  của game (dựng từ 5 NCC đo dày, khớp mọi mức đã đo của 22 NCC) → web gắn nhãn ước lượng. Tra bằng purCiR3, không lẫn vào purCiFromTable. */
  purchasingR3?: { supplier: string; value: number; ci: number; curve?: true }[];
  /** CI khi Calculate lại hợp đồng gốc (không đổi gì), theo khách — điểm gốc của bảng (có thể lệch 0,0001 với số màn hình) */
  salesBase: Record<string, number>;
  /** Các tổ hợp kiểm tra cộng dồn (nhiều ô cùng lúc) — chỉ để test */
  combos: { kind: 'sales' | 'purchasing'; who: string; what: string; ci: number; note: string }[];
}

export interface Round0Data {
  meta: {
    source: string; generatedAt: string; sheets: string[];
    /** 'official' = vòng chính thức (scripts/build-data-official.ts); không có = dữ liệu trial */
    dataset?: 'official';
    /** Tên SKU thật theo khóa nội bộ (vòng chính thức) */
    skuNames?: Record<SkuKey, string>;
    /** Ghi chú nguồn / chỗ lệch giữa các màn hình (luật 4) */
    notes?: string[];
  };
  /** Bảng CI của chính bộ dữ liệu này (official). Không có → model dùng bảng CI trial (src/data/round1.json). */
  ciTables?: OfficialCiTables;
  /** Round 2 chính thức: màn hình Sales > forecasting (R2_Sales_forecasting). Có → ô forecast có tác dụng (forecast cố định, game
   *  KHÔNG tự chỉnh theo nhu cầu). Weekly demand = số game (TB round trước, làm tròn trăm). Không có (trial, file R2 chưa có) → forecast theo nhu cầu. */
  forecasting?: { sku: SkuKey; weeklyDemand: number }[];
  /** Official R3: lựa chọn mới + phí [game], do scripts/build-data-official-r3.ts ghép từ TFC_Official_R3.xlsx. Không có = bộ dữ liệu chưa mở. */
  newOptionsR3?: Round3Options;
  /** Hàng bị loại (rejection) trung bình theo quality, đọc từ 6 vòng đã chơi (vòng thử + chính thức). Chỉ có ở bộ chính thức. */
  rejectionByQuality?: Record<ComponentKey, Partial<Record<'High' | 'Middle' | 'Poor', { avg: number; n: number; rounds: string[] }>>>;
  /** Vòng chính thức: mức giao THẬT Round 2 + bộ đã nộp + bảng độ nhạy [ước lượng] → src/model/neoR2.ts */
  slAnchorR2?: SlAnchorR2;
  /** Vòng chính thức đã chơi (Round 1–3): bộ đã nộp + số THẬT của game, để tính hệ số hiệu chỉnh (src/model/neoVong.ts). Do scripts/build-data-official-r3-kq.ts ghi. */
  roundsPlayed?: RoundPlayed[];
  /** Dashboard Sales / Ops / SC (official, Highcharts) */
  dashboards?: Record<string, { kpi: string; rMinus2: number | null; rMinus1: number | null; r0: number | null; comment: string | null }[]>;
  issues: { no: number; issue: string; evidence: string; owner: string; opsLink: string | null }[];
  finance: {
    lines: FinanceLine[];
    totals: { roi: number; realizedRevenue: number; purchaseValue: number; productionCosts: number; cogs: number; grossMargin: number; indirectCost: number; operatingProfit: number; investment: number };
    /** Số game in ra (cột Ghi chú tab 2, "Game: …"); khác tổng dòng sheet 1–2 € do game làm tròn từng dòng. null = thiếu dữ liệu */
    gamePrinted: { operatingProfit: number | null; indirectCost: number | null };
  };
  products: Product[];
  /** Số pallet / 1 xe tải FTL (ghi chú tab 3); null = thiếu dữ liệu */
  palletsPerFtl: number | null;
  /** Hạn dùng sản phẩm (tuần), đọc từ tiêu đề bảng tab 3; null = thiếu dữ liệu */
  productShelfLifeWeeks: number | null;
  components: Component[];
  purchasing: {
    contracts: SupplierTerms[]; results: SupplierResult[]; market: SupplierTerms[]; specs: SupplierSpec[]; negotiation: NegotiationOption[]; contractTransportChoice: Record<string, string | null>;
    /** Official R2: NCC có điều khoản niêm yết khác R0 (R2_Pur_market, "Khác Round 1?" = CÓ). Chọn NCC này → điều kiện mặc định = dòng này.
     *  Market / hợp đồng R0 giữ nguyên (baseline). CI = bảng Negotiate R1 (đã kiểm khớp khi build). */
    listingRound2?: (SupplierTerms & { note: string })[];
    /** Official R2: dual sourcing (R2_Pur_moi) — NL được chọn NCC phụ, tối đa / NL, phí / năm [game]. Không có = round chưa mở. */
    dualSourcing?: { components: ComponentKey[]; maxPerComponent: number; feePerYear: number };
  };
  ops: { decisions: OpsDecisionsR0; results: OpsResultsR0; mixers: Mixer[]; lines: BottlingLine[]; norms: { area: string; task: string; norm: string }[] };
  sales: {
    contracts: CustomerContract[]; customerResults: CustomerResult[]; productResults: ProductResult[]; customerProduct: CustomerProduct[]; notes: string[];
    /** Khối "LỰA CHỌN HỢP ĐỒNG SALES" tab 6 (rỗng nếu sheet chưa có) */
    options: SalesOption[];
    /** Ghi chú dưới khối lựa chọn (Kiểm chứng, Chưa có công thức, Tên gọi, Nguồn) */
    optionNotes: { label: string; text: string }[];
  };
  supplyChain: {
    components: { component: ComponentKey; safetyStockWeeks: number; lotSizeWeeks: number }[];
    products: { sku: SkuKey; productionIntervalDays: number; safetyStockWeeks: number }[];
    frozenPeriodWeeks: number;
    componentStock: ComponentStock[];
    productStock: ProductStock[];
    totalStockValue: number;
    dashboard: { kpi: string; rMinus2: number | null; rMinus1: number | null; r0: number | null; comment: string | null }[];
  };
  history: { group: string; object: string; metric: string; rMinus2: number | null; r0: number | null }[];
  /** Bảng nguyên văn từ sheet (để hiển thị đúng như file) */
  kpiQuick: { label: string; value: number | null; source: string }[];
  purchasingDashboard: { sourceText: string | null; rejection: number | null; reliability: number | null; rmCostShare: number | null };
  rawTables: { id: string; sheet: string; title: string; headers: string[]; rows: (string | number | null)[][]; pct?: boolean[][] }[];
  analysis: {
    components: { component: ComponentKey; orderLinesPerRound: number; obsoletes: number }[];
    products: { sku: SkuKey; rejectsEur: number; gmPerWeek: number }[];
    distributor: { name: string; cost: number; serviceLevel: number; smallPallets: number; mediumPallets: number; largePallets: number } | null;
  };
  daily: DailyRow[];
  dailyStats: { rmFixedHoursPerDay: number; fgFixedHoursPerDay: number; rmDaysAboveFixed: number; fgDaysAboveFixed: number; stockoutDays: Record<string, number> };
  weekly: { weeks: { week: number; demand: Record<SkuKey, number> }[]; mean: Record<SkuKey, number>; std: Record<SkuKey, number>; cv: Record<SkuKey, number> };
  rules: { topic: string; rule: string; opsImpact: string | null }[];
  glossary: { term: string; full: string; explain: string }[];
}

/** Mốc mức giao Round 2 chính thức (scripts/build-data-official-r3.ts ghép từ TFC_Official_R2_KQ.xlsx + do_nhay_r2.json). */
export interface SlAnchorR2 {
  source: string;
  /** [game] R2_Sales_customer */
  customers: Record<string, { orderLines: number; pieces: number; orders: number }>;
  /** [game] R2_Sales_customer_product (khách có mua SKU) */
  cells: { customer: string; sku: SkuKey; orderLines: number; pieces: number }[];
  /** [game] R2_Sales_product */
  products: Record<SkuKey, { orderLines: number; pieces: number }>;
  /** Bộ đã nộp Round 2, viết bằng ô của web */
  inputs: Inputs;
  /** [ước lượng] tỷ lệ hụt dòng so với bộ Round 2: mô phỏng từng ngày (scripts/do-nhay-r2.ts) */
  sens: { note: string; runs: number; ss: number[]; sku: Record<SkuKey, { base: number; interval: number[]; grid: number[][]; priority: Record<string, Record<string, number>>; horizon: Record<string, Record<string, number>>; shelf: Record<string, number>; /** khách → mức hứa → phần hụt RIÊNG khi chỉ khách đó đòi tươi hơn mức trung bình */ shelfOwn?: Record<string, Record<string, number>>; /** bảng hạn dùng đo lại ở từng (đệm, chu kỳ); mức Round 2 = 1 */ shelfBy?: { ss: number[]; interval: number[]; level: number[]; ratio: number[][][] }; /** hụt THÊM khi chỉ khách đó đòi tươi hơn, đo ở từng (đệm, chu kỳ): khách → [đệm][chu kỳ][mức hứa], đơn vị = mức hụt của khách đó ở bộ Round 2; hứa 72% = 0 */ shelfOwnBy?: { ss: number[]; interval: number[]; level: number[]; them: Record<string, number[][][]> }; /** frozen period (tuần) khác mức Round 2 */ frozen?: Record<string, number> }> };
}

/** Một vòng chính thức đã chơi. Mọi số trong `game` chép từ file kết quả của vòng đó (roundN_results.json, có test so từng ô với Excel). */
export interface RoundPlayed {
  round: number;
  source: string;
  /** Bộ đã nộp + CI / reliability / rejection thật; null = dùng slAnchorR2.inputs (Round 2) */
  inputs: Inputs | null;
  game: {
    /** Giờ/tuần dây chuyền; breakdown gồm cả giờ bảo trì (run + changeover + breakdown + unused = giờ ca + overtime) */
    line: { run: number; changeover: number; breakdown: number; unused: number; overtime: number; adherence: number; outsourcedHours: number; startupLoss: number };
    mixer: { cleaningShare: number; avgLotL: number; variableCost: number };
    /** Flexible manpower + Outsourcing của dây chuyền (€/vòng) */
    bottlingFlexCost: number;
    rm: { usage: number; hoursPerWeek: number; overflowCost: number; flexCost: number };
    /** Pallet TB trong kho thành phẩm, tự làm hay thuê đều có */
    fgUsage: number;
    /** null = vòng thuê ngoài kho thành phẩm */
    fg: { hoursPerWeek: number; overflowCost: number; flexCost: number } | null;
    /** Tiền thuê kho thành phẩm theo hai dòng của game; null = vòng tự làm */
    fgOutsourced: { locations: number; handling: number } | null;
    tankYardCost: number;
    scrapCost: number;
    /** cái / lít mỗi tuần dùng cho sản xuất, tồn TB (cái / lít), sẵn hàng */
    components: Record<ComponentKey, { usage: number; stockUnits: number; stockValue: number; availability: number }>;
    products: Record<SkuKey, { demandPerWeek: number; obsolete: number; obsoleteValuePerWeek: number; stockWeeks: number; batches: number }>;
    /** khách → mã → cái/tuần */
    demand: Record<string, Partial<Record<SkuKey, number>>>;
    customers: Record<string, { orderLinesPerWeek: number; slOrderLines: number; distributionCost: number }>;
  };
}

/** Biểu phí thuê ngoài kho thành phẩm (€): lưu / pallet / ngày, nhận / pallet, xuất / order line, hủy / lô (chỉ Conventional). */
export interface OutsourceTariff { perPalletDay: number; perPalletIn: number; perOrderLineOut: number; perObsoleteLot?: number }
/** Lựa chọn mới Round 3 chính thức dùng trong model (src/model/round3.ts). Mọi số chép từ file R3. */
export interface Round3Options {
  /** Tự thổi chai PET: preform giá × priceFactor, chỗ × spaceFactor */
  inflatePet: { feePerYear: number; investment: number; priceFactor: number; spaceFactor: number };
  outsourceFg: {
    Conventional: OutsourceTariff; Automated: OutsourceTariff;
    MCC: { feePerYear: number; partners: string[]; maxDistributionSaving: number; maxCiIncrease: number };
  };
  /** €60.000 / năm / NCC — mức tăng reliability, giảm rejection: thiếu dữ liệu */
  supplierDevelopment: { feePerYear: number };
  /** ciDelta theo tên NCC (Negotiate > Calculate); NCC không có = chưa đo */
  vmiSupplier: { feePerYear: number; ciDelta: Record<string, number> };
  /** Bật VMI khách = game tự đặt deadline + trade unit này */
  vmiCustomer: { feePerYear: number; orderDeadline: string; tradeUnit: string };
  /** CI đo ở từng mức horizon, với promotion đang nhập lúc đo */
  promotionHorizon: Record<string, { pressure: string; ci: Record<string, number> }>;
  /** CI đo ở ĐỦ 12 cặp Promotional pressure × Promotion horizon (hai ô phụ thuộc nhau, không cộng dồn): khách → pressure → horizon → CI */
  promotionCi: Record<string, Record<string, Record<string, number>>>;
  /** Weekly demand R3 (nền của ô forecast khi nộp R3) */
  weeklyDemand: Record<SkuKey, number>;
}
