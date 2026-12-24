// Purchasing — M3. Điều kiện NCC đang chọn (NCC + ô đàm phán) cho Ops/SC dùng, và mô hình chi phí mua.
//
// ĐÃ KIỂM CHỨNG bằng số R0 (tab 4, cả 5 NCC, lệch ≤ €1):
//   Purchase value = giá cơ bản × contract index × lượng mua + phí vận chuyển.
//   KPI rejection TB / reliability TB = trung bình gia quyền theo purchase value (2,9% / 92,1%).
// ƯỚC LƯỢNG (game không công bố — ASSUMPTIONS.md mục 15):
//   - phí vận chuyển: phí mỗi chuyến × số chuyến + phí đơn vị × số đơn vị/chuyến (lệch −7% … +8% so với R0)
//     → số hiển thị = phí R0 × (mô hình mới ÷ mô hình baseline);
//   - phí đơn hàng nhập (Inbound order lines / orders) = số R0 × (số chuyến giao mới ÷ baseline);
//   - payment term NCC → phải trả ≈ purchase value/tuần × số tuần (→ Investment: Payment terms);
//   - NCC mới: reliability thực tế = cam kết − chênh lệch TB R0; rejection = mức thường gặp của quality đó (rejectionAt; trial: mức R0 của nguyên liệu).
//   Contract index sau đàm phán: game chỉ hiện sau Calculate → đội nhập ô "CI game hiển thị".
import { palletsPerFtlR1, purCiNearest, purCiR3, purLeadTimeFromTable } from './ciLookup';
import type { ComponentKey, Round0Data, SupplierSpec, SupplierTerms } from '../data/types';
import type { ComponentFlow, Inputs, PurBasis, PurchasingComponentResult, PurchasingResults, PurchasingTerms } from './types';
import { ROUND, TRANSPORT } from './rules';
import { COEFFS } from './assumptions';
import { inflateOn } from './round3';

export const COMPONENTS: ComponentKey[] = ['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'];

export interface ActiveSupplier extends SupplierTerms {
  supplierR0: string;
  isR0Supplier: boolean;
  spec: SupplierSpec | null;
  basePrice: number;
  ciBasis: PurBasis;
  ciStale: boolean;
  /** CI bảng game cho ĐIỀU KHOẢN HIỆN TẠI khi đội đã nhập CI game mà hai số lệch nhau (> 0,005) — dấu hiệu
   *  ô CI game được nhập cho điều khoản cũ (vd bộ R2 ghim CI hợp đồng, rồi đổi reliability). null = khớp / không có bảng. */
  ciGameVsTable: number | null;
  /** Số game đang giữ (CI / reliability / rejection) đọc ở điều khoản CŨ; đã đổi điều khoản nên model không dùng thẳng. null = còn đúng */
  gameStale: PurchasingComponentResult['gameStale'];
  /** Reliability cam kết nằm ngoài khoảng đã đo → CI giữ ở mức đo gần nhất này (ước lượng). null = trong khoảng / không áp dụng */
  ciNearestReliability: number | null;
  /** CI ở mức reliability này suy từ đường giá chung của game (NCC chưa đo riêng mức này) → ước lượng */
  ciCurve: boolean;
  /** Reliability thực tế dùng cho rủi ro thiếu hàng */
  reliability: number;
  reliabilityBasis: PurBasis;
  rejection: number;
  rejectionBasis: PurBasis;
}

const contractOf = (data: Round0Data, c: ComponentKey) => data.purchasing.contracts.find((s) => s.component === c)!;
const r0ResultOf = (data: Round0Data, c: ComponentKey) => {
  const k = contractOf(data, c);
  return data.purchasing.results.find((r) => r.supplier === k.supplier && r.component === c) ?? null;
};
/**
 * Thời gian nợ NCC thực (tuần) theo "Start payment term" (tab 4): "When ordering" → tính từ lúc đặt hàng nên
 * nợ thực = payment term − lead time, lead time tính theo NGÀY LÀM VIỆC (÷ 5) và ĐƯỢC ÂM (trả trước khi nhận hàng);
 * "At delivery" → = payment term.
 * Kiểm chứng bằng KPI "Days payable outstanding" của game (= Σ purchase value × (5 × payment term − lead time) ÷ Σ purchase value):
 * R1 3,38 ngày (Miami 20 − 30 = −10 ngày), R2 29,09 ngày — tính lại khớp cả hai (tests/backtest-r2.test.ts).
 */
export function effectivePayWeeks(data: Round0Data, c: ComponentKey, supplier: string, paymentTermWeeks: number, leadTimeDays: number): number {
  const start = (specOf(data, c, supplier)?.startPaymentTerm ?? '').toLowerCase();
  return start.includes('order') ? paymentTermWeeks - leadTimeDays / ROUND.daysPerWeek : paymentTermWeeks;
}

export const specOf = (data: Round0Data, c: ComponentKey, supplier: string) =>
  data.purchasing.specs.find((s) => s.component === c && s.supplier === supplier) ?? null;
/** Điều kiện niêm yết của NCC: hợp đồng R0 (nếu là NCC đang dùng) hoặc bảng thị trường (trước đàm phán). */
export function listedTerms(data: Round0Data, c: ComponentKey, supplier: string): SupplierTerms | null {
  const k = contractOf(data, c);
  if (k.supplier === supplier) return k;
  return data.purchasing.market.find((s) => s.component === c && s.supplier === supplier) ?? null;
}

/** Chênh lệch (reliability cam kết − thực tế) của 5 NCC R0 — lấy TRUNG VỊ (không phải trung bình) để ước lượng reliability NCC mới.
 *  R1: trung bình 4,7 điểm (bị Trio 9,9 và Seitan 8,5 kéo lên) đoán Philyp/SYI 93,3% trong khi game 96,4% / 98,2%; trung vị 2,7 → 95,3%. */
export function avgReliabilityGap(data: Round0Data): number {
  const gaps = data.purchasing.contracts.map((k) => {
    const r = data.purchasing.results.find((x) => x.supplier === k.supplier && x.component === k.component);
    return r ? k.agreedReliability - r.reliability : null;
  }).filter((x): x is number => x !== null);
  if (!gaps.length) return 0;
  const g = [...gaps].sort((a, b) => a - b), m = Math.floor(g.length / 2);
  return g.length % 2 ? g[m] : (g[m - 1] + g[m]) / 2;
}

/** Thay đổi reliability THỰC TẾ khi đổi cam kết một lượng `shift` (âm = hạ): hạ → × COEFFS.reliabilityCutFactor; nâng → 1× (chưa có dữ liệu). */
export function reliabilityShift(shift: number): number {
  return shift < 0 ? shift * COEFFS.reliabilityCutFactor.value : shift * COEFFS.reliabilityRaiseFactor.value;
}

/** Ô đàm phán mặc định khi chọn một NCC (điều kiện niêm yết, chưa đàm phán; các ô "số game" bỏ trống). */
export function defaultTerms(data: Round0Data, c: ComponentKey, supplier: string): PurchasingTerms {
  const t = listedTerms(data, c, supplier) ?? contractOf(data, c);
  const spec = specOf(data, c, supplier);
  const modes = spec?.transportModes ?? [t.transport];
  // Phương tiện mặc định: phương tiện có lead time = lead time niêm yết (NCC chỉ có 1 phương tiện → phương tiện đó)
  const transport = modes.find((m) => spec?.leadTimeDays[m] === t.leadTimeDays) ?? (modes.includes(t.transport) ? t.transport : modes[0]);
  return {
    transport, tradeUnit: t.tradeUnit, quality: t.quality, deliveryWindow: t.deliveryWindow,
    paymentTermWeeks: t.paymentTermWeeks, agreedReliability: t.agreedReliability,
    ciGame: null, reliabilityActual: null, rejectionActual: null,
  };
}

/** Điều kiện khi ĐỔI sang NCC này trên web / script: official R2 có niêm yết mới (Laranja Grande, Dose — `data.purchasing.listingRound2`)
 *  → dùng niêm yết R2; còn lại = defaultTerms. Không dùng cho baseline (hợp đồng R0 giữ nguyên). CI tính từ bảng Negotiate (khớp niêm yết R2). */
export function listingTerms(data: Round0Data, c: ComponentKey, supplier: string): PurchasingTerms {
  const r2 = data.purchasing.listingRound2?.find((x) => x.component === c && x.supplier === supplier);
  const d = defaultTerms(data, c, supplier);
  if (!r2) return d;
  const modes = specOf(data, c, supplier)?.transportModes ?? [r2.transport];
  return { ...d, transport: modes.includes(r2.transport) ? r2.transport : d.transport, tradeUnit: r2.tradeUnit, quality: r2.quality, deliveryWindow: r2.deliveryWindow, paymentTermWeeks: r2.paymentTermWeeks, agreedReliability: r2.agreedReliability };
}

/** Các ô đàm phán (bỏ qua 3 ô số game) có khác điều kiện niêm yết không → CI niêm yết không còn đúng. */
export function termsNegotiated(data: Round0Data, c: ComponentKey, supplier: string, t: PurchasingTerms): boolean {
  const d = defaultTerms(data, c, supplier);
  return t.transport !== d.transport || t.tradeUnit !== d.tradeUnit || t.quality !== d.quality || t.deliveryWindow !== d.deliveryWindow
    || Math.abs(t.paymentTermWeeks - d.paymentTermWeeks) > 1e-9 || Math.abs(t.agreedReliability - d.agreedReliability) > 1e-9;
}

type Quality = 'High' | 'Middle' | 'Poor';
const QUALITIES: Quality[] = ['High', 'Middle', 'Poor'];
/**
 * Tỷ lệ hàng loại thường gặp ở một mức quality (TB 6 vòng đã chơi). Mức chưa ai dùng → suy từ bậc chênh của nguyên liệu có đủ 3 mức:
 * bao bì theo PET, trái cây và vitamin theo Mango. ƯỚC LƯỢNG. null = bộ dữ liệu không có bảng (trial).
 * Vì sao cần: hàng loại vẫn phải trả tiền [game: lượng mua = nhu cầu ÷ (1 − loại), đúng 15/15 dòng], nên quality rẻ hơn không phải là lời.
 */
export function rejectionAt(data: Round0Data, c: ComponentKey, quality: string): number | null {
  const T = data.rejectionByQuality, q = QUALITIES.find((x) => x.toLowerCase() === quality.toLowerCase());
  if (!T || !q || COEFFS.rejectByQuality.value < 0.5) return null;
  const own = T[c], ref = T[c === 'Pack' ? 'PET' : c === 'PET' ? 'PET' : 'Mango'];
  if (own[q]) return own[q]!.avg;
  const i = QUALITIES.indexOf(q), q0 = QUALITIES.filter((x) => own[x]).sort((a, b) => Math.abs(QUALITIES.indexOf(a) - i) - Math.abs(QUALITIES.indexOf(b) - i))[0];
  return q0 && ref[q] && ref[q0] ? own[q0]!.avg + ref[q]!.avg - ref[q0]!.avg : null;
}

/** Các ô đàm phán trong form Negotiate của game: đổi một ô là game tính lại contract index. */
export const NEGO_KEYS = ['transport', 'tradeUnit', 'quality', 'deliveryWindow', 'paymentTermWeeks', 'agreedReliability'] as const;
const sameTerms = (a: PurchasingTerms, b: PurchasingTerms) => NEGO_KEYS.every((k) => (typeof a[k] === 'number' ? Math.abs((a[k] as number) - (b[k] as number)) < 1e-9 : String(a[k]).toLowerCase() === String(b[k]).toLowerCase()));

/** Lần quan sát gần nhất của NCC này trong game: hợp đồng đã nộp Round 2 + CI, reliability, rejection thật. null = chưa có. */
export function observedTerms(data: Round0Data, c: ComponentKey, supplier: string): PurchasingTerms | null {
  const p = data.slAnchorR2?.inputs.purchasing;
  return p && p.suppliers[c] === supplier ? p.terms[c] ?? null : null;
}

/** Điều khoản khi chọn NCC trên web: NCC đang có hợp đồng → đúng hợp đồng đang nhập (như game); NCC khác → niêm yết, chưa đàm phán.
 *  Trước 24/12 thử NCC khác rồi chọn lại NCC cũ thì rơi về niêm yết (Tight: ROI 29,67% → 29,32%), muốn về phải nạp lại cả bộ. */
export const termsForSupplier = (data: Round0Data, c: ComponentKey, supplier: string): PurchasingTerms =>
  structuredClone(observedTerms(data, c, supplier) ?? listingTerms(data, c, supplier));

/**
 * Sửa ô điều khoản trên web: CI game đội TỰ GÕ là số của điều khoản cũ → bỏ, để tra bảng Negotiate. (Số nạp sẵn từ Round 2 thì giữ lại,
 * activeSupplier tự biết nó là số cũ; đổi về đúng điều khoản cũ thì lại dùng số game.)
 */
export function editTerms(data: Round0Data, c: ComponentKey, supplier: string, t: PurchasingTerms, patch: Partial<PurchasingTerms>): PurchasingTerms {
  const n = { ...t, ...patch };
  if (!('ciGame' in patch) && t.ciGame !== null && !sameTerms(n, t) && t.ciGame !== observedTerms(data, c, supplier)?.ciGame) n.ciGame = null;
  return n;
}

export function activeSupplier(inputs: Inputs, data: Round0Data, c: ComponentKey): ActiveSupplier {
  const k = contractOf(data, c);
  const name = inputs.purchasing.suppliers[c] ?? k.supplier;
  const listed = listedTerms(data, c, name) ?? k;
  const supplier = listed.supplier;
  const isR0 = supplier === k.supplier;
  const t: PurchasingTerms = inputs.purchasing.terms?.[c] ?? defaultTerms(data, c, supplier);
  const spec = specOf(data, c, supplier);
  const modes = spec?.transportModes ?? [listed.transport];
  const transport = modes.includes(t.transport) ? t.transport : defaultTerms(data, c, supplier).transport;
  const leadTimeDays = spec?.leadTimeDays[transport] ?? purLeadTimeFromTable(supplier, transport, data) ?? listed.leadTimeDays;
  // R3 tự thổi chai: preform giá bằng 1/2 chai, mua của chính NCC PET, cùng hợp đồng [game]
  const basePrice = (spec?.basePrice ?? data.components.find((x) => x.key === c)!.basePrice) * (c === 'PET' ? inflateOn(inputs, data)?.priceFactor ?? 1 : 1);

  const negotiated = termsNegotiated(data, c, supplier, { ...t, transport });
  // Số nạp sẵn từ Round 2 (nút "Nạp R3 đang nhập") là số của hợp đồng Round 2. Đổi điều khoản mà ô số game còn nguyên → KHÔNG dùng thẳng:
  // CI tra bảng Negotiate, reliability dời theo cam kết. Trước 24/12 số cũ đè lên → đổi reliability / payment term / quality mà ROI đứng im.
  const obs = observedTerms(data, c, supplier);
  const moved = obs !== null && !sameTerms({ ...t, transport }, obs);
  const oldCi = moved && t.ciGame !== null && t.ciGame === obs.ciGame;
  const oldRel = moved && t.reliabilityActual !== null && t.reliabilityActual === obs.reliabilityActual && Math.abs(t.agreedReliability - obs.agreedReliability) > 1e-9;
  const oldRej = moved && t.rejectionActual !== null && t.rejectionActual === obs.rejectionActual && t.quality !== obs.quality;
  const ciGame = oldCi ? null : t.ciGame;
  // CI: số game đội nhập > bảng CI game R2 (Negotiate từng ô, cộng dồn) > CI hợp đồng/niêm yết
  // R3 VMI NCC: CI giảm theo số đo Negotiate; NCC chưa đo → 0. CI game nhập tay được coi là số TRƯỚC VMI (bộ đang nhập), vẫn cộng phần VMI
  const vmi = inputs.purchasing.vmi?.[c] ? data.newOptionsR3?.vmiSupplier.ciDelta[supplier] ?? 0 : 0;
  const now = purCiR3(c, supplier, { ...t, transport }, defaultTerms(data, c, supplier), data), ciTableNow = now?.ci ?? null;
  const ciTable = ciGame === null ? ciTableNow : null;
  const ciGameVsTable = ciGame !== null && ciTableNow !== null && Math.abs(ciGame - ciTableNow) > 0.005 ? ciTableNow : null;
  // Bảng không có mức reliability đó → CI ở mức đo gần nhất (ước lượng); NCC chưa đo gì → số game cũ, rồi tới niêm yết
  const near = ciGame === null && ciTable === null ? purCiNearest(c, supplier, { ...t, transport }, defaultTerms(data, c, supplier), data) : null;
  const contractIndex = (ciGame ?? ciTable ?? near?.ci ?? (oldCi ? t.ciGame : null) ?? listed.contractIndex) + vmi;
  const ciCurve = ciTable !== null && now!.curve;
  const ciBasis: PurBasis = ciGame !== null ? 'game' : ciCurve ? 'estimate' : ciTable !== null && (negotiated || !isR0) ? 'table' : isR0 && !negotiated ? 'sheet' : 'estimate';

  const r0 = isR0 ? r0ResultOf(data, c) : null;
  let reliability: number, reliabilityBasis: PurBasis;
  if (oldRel) {
    reliability = Math.min(1, Math.max(0, obs.reliabilityActual! + reliabilityShift(t.agreedReliability - obs.agreedReliability)));
    reliabilityBasis = 'estimate';
  } else if (t.reliabilityActual !== null) { reliability = t.reliabilityActual; reliabilityBasis = 'game'; }
  else if (r0) {
    // NCC R0: thực tế R0 + Δ cam kết; HẠ cam kết thì thực tế giảm × COEFFS.reliabilityCutFactor (R2: Philyp, SYI, Mono ≈ 2×);
    // không đổi cam kết → đúng số sheet
    const shift = t.agreedReliability - k.agreedReliability;
    reliability = Math.min(1, Math.max(0, r0.reliability + reliabilityShift(shift)));
    reliabilityBasis = Math.abs(shift) < 1e-9 ? 'sheet' : 'estimate';
  } else {
    // NCC mới: cam kết niêm yết − trung vị chênh lệch R0, rồi Δ cam kết so với niêm yết (hạ → × COEFFS.reliabilityCutFactor)
    const listedRel = listedTerms(data, c, supplier)?.agreedReliability ?? t.agreedReliability;
    reliability = Math.min(1, Math.max(0, listedRel - avgReliabilityGap(data) + reliabilityShift(t.agreedReliability - listedRel)));
    reliabilityBasis = 'estimate';
  }

  let rejection: number, rejectionBasis: PurBasis;
  const rejR0 = r0ResultOf(data, c)?.rejection ?? 0;
  // Đổi quality → dời số đã đo theo chênh lệch thường gặp giữa hai mức quality (rejectionAt); NCC chưa từng dùng → mức thường gặp của quality đó
  const typ = (q: string) => rejectionAt(data, c, q), dich = (from: string) => (typ(t.quality) ?? 0) - (typ(from) ?? 0);
  if (t.rejectionActual !== null) { rejection = oldRej ? Math.min(0.5, Math.max(0, t.rejectionActual + dich(obs.quality))) : t.rejectionActual; rejectionBasis = oldRej ? 'estimate' : 'game'; }
  else if (r0 && t.quality === k.quality) { rejection = r0.rejection; rejectionBasis = 'sheet'; }
  else { rejection = r0 ? Math.min(0.5, Math.max(0, rejR0 + dich(k.quality))) : typ(t.quality) ?? rejR0; rejectionBasis = 'estimate'; }

  return {
    ...listed,
    supplier, transport, leadTimeDays, contractIndex,
    tradeUnit: t.tradeUnit as SupplierTerms['tradeUnit'], quality: t.quality as SupplierTerms['quality'],
    deliveryWindow: t.deliveryWindow, paymentTermWeeks: t.paymentTermWeeks, agreedReliability: t.agreedReliability,
    supplierR0: k.supplier, isR0Supplier: isR0, spec, basePrice,
    ciBasis, ciStale: negotiated && ciGame === null && ciTable === null, ciGameVsTable,
    gameStale: oldCi || oldRel || oldRej ? { ci: oldCi ? t.ciGame : null, reliability: oldRel ? t.reliabilityActual : null, rejection: oldRej ? t.rejectionActual : null, agreedReliability: obs.agreedReliability } : null,
    ciNearestReliability: near && Math.abs(near.agreedReliability - t.agreedReliability) > 1e-9 ? near.agreedReliability : null, ciCurve,
    reliability, reliabilityBasis, rejection, rejectionBasis,
  };
}

/**
 * R2 dual sourcing: NCC phụ của NL `c` (null = không có / round không cho / trùng NCC chính / tên lạ).
 * Điều kiện = niêm yết (listingTerms, chưa đàm phán); CI theo bảng Negotiate như NCC chính; reliability NCC mới = ước lượng như activeSupplier.
 */
export function secondarySupplier(inputs: Inputs, data: Round0Data, c: ComponentKey): ActiveSupplier | null {
  const ds = data.purchasing.dualSourcing;
  const name = inputs.purchasing.secondary?.[c];
  if (!ds || !name || !ds.components.includes(c)) return null;
  const primary = inputs.purchasing.suppliers[c] ?? contractOf(data, c).supplier;
  if (name === primary || !listedTerms(data, c, name)) return null;
  const alt: Inputs = { ...inputs, purchasing: { ...inputs.purchasing, suppliers: { ...inputs.purchasing.suppliers, [c]: name }, terms: { ...inputs.purchasing.terms, [c]: listingTerms(data, c, name) } } };
  return activeSupplier(alt, data, c);
}

/** NCC phụ của mọi NL (chỉ NL có NCC phụ hợp lệ). */
export function secondarySuppliers(inputs: Inputs, data: Round0Data): Partial<Record<ComponentKey, ActiveSupplier>> {
  const out: Partial<Record<ComponentKey, ActiveSupplier>> = {};
  for (const c of COMPONENTS) { const s = secondarySupplier(inputs, data, c); if (s) out[c] = s; }
  return out;
}

/**
 * Phí vận chuyển MÔ HÌNH cả round (ước lượng): mỗi chuyến = phí mỗi chuyến + phí theo đơn vị giao.
 * Số đơn vị mỗi chuyến KHÔNG làm tròn lên: cỡ đơn trong báo cáo game là trung bình các chuyến, làm tròn lên số trung bình lệch xa game
 * (trial R2 Mono FTL +69,9%, Philyp +11,7%; trial R0 Seitan Drum +14%; tính liên tục: trong ±0,8%; kiểm 09/12, phản biện lần 2 C1).
 * Pallet: xe đầy giá FTL + phần dư giá pallet (tối đa giá 1 xe); FTL: phần xe đã dùng × giá FTL; Tank/IBC/Drum: số đơn vị × giá,
 * cộng phí hành chính 10,5% (luật Info Center, TRANSPORT.adminShare). NCC R0 dùng dạng tỷ lệ so với baseline (hệ số 1,105 triệt
 * tiêu); NCC mới dùng số tuyệt đối. Pallet layer (PET) tính như pallet tương đương (ước lượng).
 */
export function transportModel(data: Round0Data, sup: ActiveSupplier, flow: ComponentFlow): number {
  const spec = sup.spec;
  if (!spec || flow.deliveriesPerRound <= 0) return 0;
  const mode = sup.transport;
  const first = (r: Record<string, number>) => r[mode] ?? Object.values(r)[0] ?? 0;
  const ship = first(spec.costPerShipment), small = first(spec.costPerSmallUnit), full = first(spec.costPerFull);
  const comp = data.components.find((x) => x.key === sup.component)!;
  const perDelivery = (flow.purchasedPerWeek * ROUND.weeks) / flow.deliveriesPerRound;
  const tu = sup.tradeUnit.toLowerCase();
  let unitCost: number;
  if (comp.unitsPerPallet) {
    const pallets = perDelivery / comp.unitsPerPallet;
    const perFtl = ftlPallets(data, sup.component);
    if (tu.includes('ftl') && perFtl) unitCost = (pallets / perFtl) * full;
    else if (perFtl) {
      // Giao theo Pallet nhưng mỗi chuyến > 1 xe: game tính xe đầy giá FTL + phần dư giá pallet (phần dư không quá giá 1 xe).
      // Khớp game: official R0 L'astique −0,6%, trial R0 Trio −0,3%, Mono −0,8%; tính toàn bộ theo pallet lệch +18,6–19,3% (09/12).
      const fullTrucks = Math.floor(pallets / perFtl + 1e-9);
      const rest = Math.max(0, pallets - fullTrucks * perFtl);
      unitCost = fullTrucks * full + Math.min(full, rest * small);
    } else unitCost = pallets * small;
  } else {
    const lu = comp.liquidUnits!;
    // Tank: phí theo phần xe bồn đã dùng (không làm tròn lên): R1 game Miami lot 4 → 2 tuần, phí vận chuyển gần như không đổi (35.046 → 35.282)
    if (tu.includes('tank')) unitCost = (perDelivery / lu.tank) * full;
    else if (tu.includes('ibc')) unitCost = (perDelivery / lu.ibc) * small;
    else unitCost = (perDelivery / lu.drum) * small;
  }
  return flow.deliveriesPerRound * (ship + unitCost) * (1 + TRANSPORT.adminShare);
}

const ratio = (x: number, b: number) => (Math.abs(b) > 1e-12 ? x / b : 1);

/**
 * Kết quả Purchasing, NEO vào số R0 (tab 4): không đổi gì → mọi số = đúng sheet.
 *  - lượng mua = lượng mua R0 × (lượng mua mô hình ÷ baseline)
 *  - tiền hàng = (Purchase value R0 − phí vận chuyển R0) × tỷ lệ lượng × (giá cơ bản × CI ÷ giá × CI của R0)
 *  - phí vận chuyển = NCC R0: phí R0 × (mô hình ÷ mô hình baseline); NCC mới: tính thẳng theo bảng giá NCC  [ước lượng]
 */
/**
 * R2 dual sourcing [game, R2_Pur_moi]: NCC phụ chỉ nhận đơn khi NL sắp hết, mỗi đơn = 1 tuần nhu cầu KẾ HOẠCH (forecast).
 * Phần lượng mua chuyển sang NCC phụ = số đơn × (forecast NL ÷ nhu cầu thật) ÷ 26 tuần, chặn 0,9 [ước lượng].
 * Dùng chung cho Purchasing (tiền hàng, vận chuyển) và Ops (giờ nhận hàng kho NL) để hai phòng cùng một số.
 */
export function dualShare(ordersPerRound: number, forecastRatio = 1): number {
  return ordersPerRound > 0 ? Math.min(0.9, (ordersPerRound * Math.max(0, forecastRatio)) / ROUND.weeks) : 0;
}

export function simulatePurchasing(
  data: Round0Data,
  sup: Record<ComponentKey, ActiveSupplier>, flows: ComponentFlow[],
  baseSup: Record<ComponentKey, ActiveSupplier>, baseFlows: ComponentFlow[],
  realizedRevenue: number, baseRealizedRevenue: number,
  dual: Partial<Record<ComponentKey, { sup: ActiveSupplier; ordersPerRound: number; forecastRatio?: number }>> = {},
  dataNow: Round0Data = data, // R3 tự thổi chai: pallet PET chứa nhiều hơn (round3.storageData)
): PurchasingResults {
  const components: PurchasingComponentResult[] = COMPONENTS.map((c) => {
    const s = sup[c], sb = baseSup[c];
    const f = flows.find((x) => x.key === c)!, fb = baseFlows.find((x) => x.key === c)!;
    const r0 = r0ResultOf(data, c)!;
    const kQty = ratio(f.purchasedPerWeek, fb.purchasedPerWeek);
    const kPrice = ratio(s.basePrice * s.contractIndex, sb.basePrice * sb.contractIndex);
    const goodsR0 = r0.purchaseValue - r0.transportCost;
    // NCC R0: neo phí R0 × (mô hình ÷ baseline). NCC MỚI: tính thẳng theo bảng giá NCC (phí/chuyến + phí/đơn vị hoặc/xe) × số chuyến,
    // quy theo lượng mua đã neo — neo vào phí của NCC cũ làm lệch (R1: Philyp neo theo Trio thiếu €7,6k; tính thẳng ≈ €93,7k vs game €94.074)
    const qtyAdj = fb.purchasedPerWeek > 0 ? (r0.purchasedInRound ?? fb.purchasedPerWeek * ROUND.weeks) / (fb.purchasedPerWeek * ROUND.weeks) : 1;
    const transportMain = s.isR0Supplier ? r0.transportCost * ratio(transportModel(dataNow, s, f), transportModel(data, sb, fb)) : transportModel(dataNow, s, f) * qtyAdj;
    // R2 dual sourcing (ước lượng): mỗi đơn NCC phụ = 1 tuần nhu cầu kế hoạch [game] → phần lượng = dualShare(), mua theo giá × CI NCC phụ.
    // Tổng lượng mua cả round vẫn theo nhu cầu: hàng NCC phụ về thì NCC chính đặt muộn hơn → NCC chính giao ÍT chuyến hơn (cỡ lot giữ nguyên)
    // → tiền hàng VÀ phí vận chuyển NCC chính cùng × (1 − phần NCC phụ). Trước 12/12 phí vận chuyển NCC chính giữ 100% → tính trùng
    // (Antigravity R2 #6: Orange SS 0,5 + Laranja Grande, phần 26,2% → thừa €16.529). Vận chuyển NCC phụ tính thẳng theo bảng giá của nó.
    // Có NCC phụ mà model ra 0 đơn → vẫn giữ dòng NCC phụ (0 đơn, €0 hàng) để cảnh báo / bảng / Finance còn thấy phí €20.000 (Antigravity R2 #13).
    let secondary: PurchasingComponentResult['secondary'] = null;
    let goodsValue = goodsR0 * kQty * kPrice;
    let transportCost = transportMain;
    const d2 = dual[c];
    if (d2) {
      const s2 = d2.sup;
      const share = dualShare(d2.ordersPerRound, d2.forecastRatio);
      const goods2 = goodsR0 * kQty * share * ratio(s2.basePrice * s2.contractIndex, sb.basePrice * sb.contractIndex);
      const trans2 = share > 0 ? transportModel(data, s2, { ...f, purchasedPerWeek: f.purchasedPerWeek * share, deliveriesPerRound: d2.ordersPerRound }) * qtyAdj : 0;
      goodsValue = goodsValue * (1 - share) + goods2;
      transportCost = transportMain * (1 - share) + trans2;
      secondary = {
        supplier: s2.supplier, leadTimeDays: s2.leadTimeDays, reliability: s2.reliability, contractIndex: s2.contractIndex, ciBasis: s2.ciBasis,
        ordersPerRound: d2.ordersPerRound, share, goodsValue: goods2, transportCost: trans2, purchaseValue: goods2 + trans2,
      };
    }
    const purchaseValue = goodsValue + transportCost;
    const amountPurchased = (r0.purchasedInRound ?? fb.purchasedPerWeek * ROUND.weeks) * kQty;
    const pvMain = purchaseValue - (secondary?.purchaseValue ?? 0);
    return {
      key: c, supplier: s.supplier, supplierR0: s.supplierR0, isR0Supplier: s.isR0Supplier,
      transport: s.transport, tradeUnit: s.tradeUnit, quality: s.quality, deliveryWindow: s.deliveryWindow,
      paymentTermWeeks: s.paymentTermWeeks, leadTimeDays: s.leadTimeDays, basePrice: s.basePrice,
      contractIndex: s.contractIndex, ciBasis: s.ciBasis, ciStale: s.ciStale, ciGameVsTable: s.ciGameVsTable, gameStale: s.gameStale, ciNearestReliability: s.ciNearestReliability, ciCurve: s.ciCurve,
      reliability: s.reliability, reliabilityBasis: s.reliabilityBasis, rejection: s.rejection, rejectionBasis: s.rejectionBasis,
      amountPurchased, goodsValue, transportCost, purchaseValue,
      purchaseValueR0: r0.purchaseValue, transportCostR0: r0.transportCost,
      // Neo cột "Giá thực trả" tab 4: số sheet × (giá/đv mới ÷ giá/đv R0) → không đổi gì = đúng sheet
      pricePaid: r0.pricePaid * ratio(amountPurchased > 0 ? purchaseValue / amountPurchased : 0, r0.purchaseValue / (r0.purchasedInRound ?? amountPurchased)),
      deliveriesPerRound: f.deliveriesPerRound * (1 - (secondary?.share ?? 0)), // chuyến NCC chính (NCC phụ: secondary.ordersPerRound)
      payables: (pvMain / ROUND.weeks) * effectivePayWeeks(data, c, s.supplier, s.paymentTermWeeks, s.leadTimeDays)
        + (secondary && d2 ? (secondary.purchaseValue / ROUND.weeks) * effectivePayWeeks(data, c, d2.sup.supplier, d2.sup.paymentTermWeeks, d2.sup.leadTimeDays) : 0),
      secondary,
    };
  });

  const finRow = (re: RegExp) => data.finance.lines.find((l) => re.test(l.label))?.value ?? 0;
  // Đơn NCC phụ cũng là chuyến nhận hàng; NCC chính giao ít chuyến hơn theo phần NCC phụ → phí Inbound order lines / orders theo tổng số chuyến (ước lượng)
  const del = flows.reduce((s, f) => {
    const x = components.find((y) => y.key === f.key)?.secondary;
    return s + f.deliveriesPerRound * (1 - (x?.share ?? 0)) + (x?.ordersPerRound ?? 0);
  }, 0);
  const delBase = baseFlows.reduce((s, f) => s + f.deliveriesPerRound, 0);
  const kDel = ratio(del, delBase);
  // Payables baseline theo cùng công thức với số R0 → baseline chênh lệch = 0
  const payablesBase = COMPONENTS.reduce((s, c) => s + (r0ResultOf(data, c)!.purchaseValue / ROUND.weeks) * effectivePayWeeks(data, c, baseSup[c].supplier, baseSup[c].paymentTermWeeks, baseSup[c].leadTimeDays), 0);
  const payables = components.reduce((s, x) => s + x.payables, 0);

  const pv = components.reduce((s, x) => s + x.purchaseValue, 0);
  const wAvg = (get: (x: PurchasingComponentResult) => number, pvOf: (x: PurchasingComponentResult) => number, list: PurchasingComponentResult[]) => {
    const tot = list.reduce((s, x) => s + pvOf(x), 0);
    return tot > 0 ? list.reduce((s, x) => s + get(x) * pvOf(x), 0) / tot : 0;
  };
  // Baseline của KPI: cùng công thức trên số sheet R0
  const baseList = COMPONENTS.map((c) => ({ rel: baseSup[c].reliability, rej: baseSup[c].rejection, pv: r0ResultOf(data, c)!.purchaseValue }));
  const baseRel = baseList.reduce((s, x) => s + x.rel * x.pv, 0) / baseList.reduce((s, x) => s + x.pv, 0);
  const baseRej = baseList.reduce((s, x) => s + x.rej * x.pv, 0) / baseList.reduce((s, x) => s + x.pv, 0);
  const basePv = baseList.reduce((s, x) => s + x.pv, 0);
  const pd = data.purchasingDashboard;
  const rel = wAvg((x) => x.reliability, (x) => x.purchaseValue, components);
  const rej = wAvg((x) => x.rejection, (x) => x.purchaseValue, components);

  return {
    components,
    purchaseValue: pv,
    transportCost: components.reduce((s, x) => s + x.transportCost, 0),
    inboundOrderLines: finRow(/^Inbound order lines$/i) * kDel,
    inboundOrders: finRow(/^Inbound orders$/i) * kDel,
    deliveriesPerRound: del,
    paymentTermsDelta: -(payables - payablesBase),
    vmiFee: 0, supplierDevelopmentFee: 0, // R3: tính ở simulate.ts (cần ô quyết định)
    dualSourcingFee: Object.values(dual).filter(Boolean).length * (data.purchasing.dualSourcing?.feePerYear ?? 0) * ROUND.annualToRound,
    kpi: {
      rejection: (pd.rejection ?? baseRej) + (rej - baseRej),
      reliability: (pd.reliability ?? baseRel) + (rel - baseRel),
      // Doanh thu 0 (bỏ hết SKU / forecast −100%) → 0 (trước 12/12 chia 0 ra Infinity / NaN — Antigravity R2 #4)
      rawMaterialCosts: realizedRevenue > 1e-9 ? (pd.rmCostShare ?? basePv / baseRealizedRevenue) * ratio(pv / realizedRevenue, basePv / baseRealizedRevenue) : 0,
      avgContractIndex: components.reduce((s, x) => s + x.contractIndex, 0) / components.length,
    },
  };
}

/** Pallet / xe FTL: PET dùng số suy ra từ phí vận chuyển thật R1 (người dùng chốt 28/11); nguyên liệu khác = số sheet (tab 3). */
export function ftlPallets(data: Round0Data, c: ComponentKey): number | null {
  // Chỉ dữ liệu TRIAL (Philyp Jones R1). Vòng chính thức: chưa có phí vận chuyển thật để suy → dùng số game (Pallets per FTL)
  if (c === 'PET' && data.meta.dataset !== 'official') {
    const spec = data.purchasing.specs.find((x) => x.component === 'PET' && x.supplier === 'Philyp Jones Plastics');
    const first = (r?: Record<string, number>) => (r ? Object.values(r)[0] : undefined);
    const comp = data.components.find((x) => x.key === 'PET');
    const v = palletsPerFtlR1('PET', first(spec?.costPerShipment), first(spec?.costPerFull), comp?.unitsPerPallet ?? undefined);
    if (v) return v;
  }
  return data.palletsPerFtl;
}
