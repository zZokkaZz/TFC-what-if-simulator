// Finance (M4): P&L R0 → kịch bản. Dòng Ops (M1), Stock / Interest on components & products / Costs of scrap (M2, C2), mua NL /
// Inbound orders / Payment terms (M3 Purchasing), Contracted sales / Penalty / Payment terms AR (M3 Sales), Distribution costs (M4)
// bằng số model; Interest = 7,5% × Payment terms (kiểm chứng R0/R1/R2, 01/12). GIỮ SỐ R0 (người dùng chốt, có lý do trong LINE_BASIS):
// Other, Contracted suppliers, Outbound order lines/orders, Fixed. Water theo số lô sản xuất, Energy theo giờ run (13/12). ROI = Operating profit / Investment.
// 18/12 (kết quả official R2): 3 luật suy từ số game đã viết sau công tắc, BẬT từ 19/12 (CEO giao Claude chọn, ASSUMPTIONS 62) — Energy theo lít đóng chai (COEFFS.energyLitersRule),
// Other = R0 + 3% × Δ contracted (COEFFS.otherContractedRule), dòng Raw materials inspection (COEFFS.rmInspectionCostLine).
import type { Round0Data } from '../data/types';
import { COEFFS } from './assumptions';
import { BOTTLING, ROUND } from './rules';
import type { FinanceBasis, FinanceResults, FinanceRow, OpsResults, PurchasingResults, RoiNode, SalesResults, ScResults } from './types';

/**
 * M4: nguồn của từng dòng P&L (hiện trên tab Finance; test kiểm mọi dòng của tab 2 đều có nguồn).
 * r0 = giữ đúng số Round 0 vì sheet/luật không cho cách tính hoặc không có ô quyết định nào làm đổi dòng đó (người dùng chốt 25/11).
 */
export const LINE_BASIS: { re: RegExp; basis: FinanceBasis; why: string }[] = [
  { re: /^Contracted sales/i, basis: 'estimate', why: 'R0 (tab 2) × (lượng × giá sau promotion ÷ R0) × (CI ÷ CI R0) — CI game nhập tay hoặc hệ số COEFFS (= 0)' },
  { re: /^Penalty service level/i, basis: 'estimate', why: 'Penalty R0 từng khách × (mức thiếu SL mới ÷ R0) — game không công bố công thức' },
  { re: /^Bottling line fixed|^Mixer fixed|^Permanent employees \(bottling\)|^Pallet locations|^Inbound permanent|^Outbound permanent/i, basis: 'rule', why: 'Định mức luật (€/năm × 0,5 round) × quyết định Ops' },
  { re: /^(SMED|Increase speed)/i, basis: 'rule', why: 'Phí theo luật (€/năm × 0,5)' },
  // Khớp nhãn "ước lượng" của ops.ts / tab Ops (review 26/11)
  { re: /^Solve breakdowns training/i, basis: 'estimate', why: '€400/người theo luật × số người = công nhân/ca × số ca (giả định — luật không nói bao nhiêu người)' },
  { re: /tank yard/i, basis: 'estimate', why: '€25/tank/ngày + €10/lần nhận + €100/lần giao (luật) × số tank theo ngày mô hình (quy đổi chứa, replay tab 11 — ước lượng)' },
  // Vòng chính thức có thêm dòng "Outsourcing (bottling)" (thuê ngoài > 168 giờ/tuần, P&L tách riêng) — cùng cách tính, cùng nhãn nguồn
  { re: /^(Flexible manpower|Outsourcing) \(bottling\)/i, basis: 'estimate', why: 'Overtime dây chuyền × €42/giờ × hệ số năng suất thời vụ hiệu chỉnh R0; thuê ngoài > 168 giờ = 2 × (công nhân/ca × €42) (giả định "gấp 2")' },
  { re: /^Mixer variable|^Overflow|^Inbound flexible|^Outbound flexible/i, basis: 'model', why: 'Định mức luật × giờ/pallet mô hình, neo R0 (hiệu chỉnh R0)' },
  { re: /^Interest on (components|products)$/i, basis: 'model', why: 'R0 × (giá trị tồn NL/TP mô hình ÷ baseline)' },
  { re: /^Stock$/i, basis: 'model', why: 'Giá trị tồn R0 (tab 7) × (tồn mô hình ÷ baseline)' },
  { re: /^Machines$/i, basis: 'rule', why: 'Giá máy trộn + dây chuyền đang chọn (tab 5)' },
  { re: /^Payment terms$/i, basis: 'model', why: 'R0 (tab 2) + Δ phải thu khách (contracted/tuần × payment term) − Δ phải trả NCC (purchase value/tuần × (payment term − lead time ÷ 5 nếu "When ordering", được âm)) — khớp KPI DSO/DPO của game R1, R2' },
  { re: /^Costs of scrap$/i, basis: 'estimate', why: 'Vòng chính thức: R0 + €48,7 × (số pallet hủy − R0), hồi quy 7 vòng, sai số €1.100; bộ trial: R0 × (giá trị obsolete/tuần mới ÷ R0)^mũ. % hủy theo tuổi tồn (C2)' },
  { re: /^Inbound order(s| lines)$/i, basis: 'estimate', why: 'R0 × (số chuyến giao NL mới ÷ baseline)' },
  { re: /^Distribution costs$/i, basis: 'estimate', why: 'R0 (tab 2) × (Σ phí phân phối khách tab 6 × pallet giao mới ÷ baseline) — theo €/pallet thực tế R0 (≈ €22,09), KHÔNG theo luật €31' },
  { re: /^Water$/i, basis: 'model', why: 'R0 × (số lô sản xuất/round mới ÷ R0) — game ≈ €343–349 mỗi lô ở cả 5 round đã có (trial R0, R1, R2; official R0, R1), không hệ số hiệu chỉnh (13/12)' },
  { re: /^Energy$/i, basis: 'estimate', why: 'R0 × (1 + COEFFS.energyPerRunHourShare × Δ giờ run dây chuyền/tuần) — khớp trial R2 và official R1 ±1,3k; số ca / sản lượng không làm đổi (13/12). Luật game "€0,030 × lít đóng chai" (18/12, khớp 6 round) đang TẮT chờ CEO duyệt: bật thì official R2 khớp hơn €26k nhưng official R1, trial R2 lệch thêm €1,4k / €0,7k (ASSUMPTIONS 57)' },
  { re: /^Other$/i, basis: 'r0', why: 'Sheet và luật không cho cách tính → giữ số R0 (người dùng chốt 25/11). Game đổi ≤ €3,6k/round, chưa thấy theo quyết định nào. 18/12: số game 6 round cho Other = €67.750 + 3% × contracted (±€0,3) — công thức đã viết, TẮT chờ CEO duyệt (COEFFS.otherContractedRule)' },
  { re: /^Interest$/i, basis: 'model', why: 'R0 × (Payment terms mới ÷ R0) = 7,5% × Payment terms (15%/năm ÷ 2) — khớp R0, R1, R2 (sai < 0,03%)' },
  { re: /^Contracted suppliers$/i, basis: 'r0', why: 'Luôn 5 NCC (1 NCC/nguyên liệu) → không đổi theo quyết định' },
  { re: /^Outbound order(s| lines)$/i, basis: 'r0', why: 'Số dòng đơn / đơn hàng khách giữ R0 trong mô hình (không ô quyết định nào làm đổi)' },
  { re: /^Fixed$/i, basis: 'r0', why: 'Tài sản cố định (nhà xưởng…), không có ô quyết định' },
];

/** 18/12: nguồn của dòng Raw materials inspection (dòng mới, chỉ có khi bật COEFFS.rmInspectionCostLine). */
const INSPECT_BASIS: { basis: FinanceBasis; why: string } = {
  basis: 'rule',
  why: '2 giờ × €42 × dòng nhận hàng/round của NL bật RM inspection (số dòng = số chuyến giao mô hình). Game official R1 1.362, R2 5.403: khớp ±€2 với số dòng đơn game — 18/12',
};
/** 18/12: nguồn của dòng Other khi bật COEFFS.otherContractedRule. */
const OTHER_RULE_BASIS: { basis: FinanceBasis; why: string } = {
  basis: 'model',
  why: 'R0 + COEFFS.otherContractedShare (3%) × Δ Contracted sales revenue. Game: Other = €67.750 + 3% × contracted, lệch ≤ €0,3 ở 6 round (trial R0–R2, official R0–R2) — 18/12',
};
/** 18/12: nguồn của dòng Energy khi bật luật lít (COEFFS.energyLitersRule = 1 — bật từ 19/12). */
const ENERGY_LITERS_BASIS: { basis: FinanceBasis; why: string } = {
  basis: 'rule',
  why: 'R0 × (lít đóng chai mới ÷ R0); lít = Σ dây chuyền giờ run/tuần × tốc độ (L/giờ, gồm increase speed). Game: Energy ÷ lít = €0,030 ±0,3% ở 6 round (trial R0–R2, official R0–R2; Swiss Fill 1, Swiss Fill 2, TopSpeed 1) — 18/12',
};
/** R3: tự thổi chai PET (dòng mới, chỉ có khi bật). */
const INFLATE_WHY = 'Phí module thổi chai theo game R3 (€/năm × 0,5); vốn module nằm ở dòng Machines. Game chưa cho thấy dòng này xếp vào nhóm nào';
const mua = { basis: 'model' as FinanceBasis, why: 'Giá cơ bản × CI × lượng mua (đã kiểm chứng R0, lệch ≤ €1) + phí vận chuyển (ước lượng)' };
export function lineBasis(group: string, label: string): { basis: FinanceBasis; why: string } | null {
  if (/mua NL/i.test(group)) return mua;
  const hit = LINE_BASIS.find((x) => x.re.test(label));
  return hit ? { basis: hit.basis, why: hit.why } : null;
}

/** Dòng P&L trong tab 2_Finance ↔ id chi phí trong model Ops */
const OPS_LINE_MAP: { re: RegExp; ids: string[] }[] = [
  { re: /^Bottling line fixed/i, ids: ['lineFixed'] },
  { re: /^Permanent employees \(bottling\)/i, ids: ['linePerm'] },
  // Vòng chính thức có dòng "Outsourcing" riêng (R0 €66.950) → tách khỏi Flexible manpower; trial không có dòng này → gộp như cũ
  { re: /^Outsourcing \(bottling\)/i, ids: ['lineOutsource'] },
  { re: /^Flexible manpower \(bottling\)/i, ids: ['lineFlex', 'lineOutsource'] },
  { re: /^Mixer fixed/i, ids: ['mixerFixed'] },
  { re: /^Mixer variable/i, ids: ['mixerVar'] },
  { re: /^Pallet locations raw/i, ids: ['rmPallets'] },
  { re: /^Overflow raw/i, ids: ['rmOverflow'] },
  { re: /tank yard/i, ids: ['tankYard'] },
  { re: /^Pallet locations finished/i, ids: ['fgPallets'] },
  { re: /^Overflow finished/i, ids: ['fgOverflow'] },
  { re: /^Inbound permanent/i, ids: ['inPerm'] },
  { re: /^Inbound flexible/i, ids: ['inFlex'] },
  { re: /^Raw materials inspection/i, ids: ['rmInspect'] },
  { re: /^Outbound permanent/i, ids: ['outPerm'] },
  { re: /^Outbound flexible/i, ids: ['outFlex'] },
];

/** Dòng chi phí kho trong P&L (cùng định nghĩa cho điểm phòng Ops ở finance và kpi). */
export const OPS_WAREHOUSE_ROW = /^(Pallet locations|Overflow|Outsourcing tank yard|Inbound permanent|Inbound flexible|Outbound permanent|Outbound flexible|Outsourcing finished goods warehouse|Outsourcing pallet locations|Outsourcing handling|MCC \(phí năm\))/i;

export function simulateFinance(data: Round0Data, ops: OpsResults, sc?: ScResults, pur?: PurchasingResults, sales?: SalesResults): FinanceResults {
  const cost = (id: string) => ops.costs.find((c) => c.id === id)?.value ?? 0;
  const used = new Set<string>();
  const rows: FinanceRow[] = [];
  let i = 0;
  // Payment terms mới (AR − AP) tính trước: dòng Interest (Indirect) đứng trước dòng Payment terms (Investment) trong P&L
  const ptLine = data.finance.lines.find((l) => /^Payment terms$/i.test(l.label));
  const ptR0 = ptLine?.value ?? 0;
  const ptNew = ptR0 + (pur?.paymentTermsDelta ?? 0) + (sales?.arDelta ?? 0);

  const hasOutsourceLine = data.finance.lines.some((l) => /^Outsourcing \(bottling\)/i.test(l.label));
  const hasInspectLine = data.finance.lines.some((l) => /^Raw materials inspection/i.test(l.label));
  for (const l of data.finance.lines) {
    const map = OPS_LINE_MAP.find((m) => m.re.test(l.label));
    let value = l.value;
    let modeled = false;
    if (map) {
      const ids = hasOutsourceLine && /^Flexible manpower \(bottling\)/i.test(l.label) ? map.ids.filter((id) => id !== 'lineOutsource') : map.ids;
      value = ids.reduce((s, id) => s + cost(id), 0);
      ids.forEach((id) => used.add(id));
      modeled = true;
    }
    if (/^Machines$/i.test(l.label)) { value = ops.machinesInvestment; modeled = true; }
    // M2: tồn kho & lãi tồn kho theo quyết định SC (giá trị tồn R0 × tỷ lệ tồn mô hình/baseline)
    if (sc && /^Stock$/i.test(l.label)) { value = sc.stockValue.total + (l.value - sc.stockValue.componentsR0 - sc.stockValue.productsR0); modeled = true; }
    if (sc && /^Interest on components$/i.test(l.label) && sc.stockValue.componentsR0 > 0) { value = l.value * (sc.stockValue.components / sc.stockValue.componentsR0); modeled = true; }
    if (sc && /^Interest on products$/i.test(l.label) && sc.stockValue.productsR0 > 0) { value = l.value * (sc.stockValue.products / sc.stockValue.productsR0); modeled = true; }
    // M3 Purchasing: mua NL theo NCC/điều kiện; phí đơn hàng nhập theo số chuyến; payment terms theo payment term NCC
    let label = l.label;
    if (pur && /mua NL/i.test(l.group)) {
      const key = l.label.match(/\(([^)]+)\)\s*$/)?.[1];
      const pc = pur.components.find((x) => x.key === key);
      if (pc) { value = pc.purchaseValue; modeled = true; if (!pc.isR0Supplier) label = `${pc.supplier} (${pc.key}) — thay ${pc.supplierR0}`; }
    }
    if (pur && /^Inbound order lines$/i.test(l.label)) { value = pur.inboundOrderLines; modeled = true; }
    if (pur && /^Inbound orders$/i.test(l.label)) { value = pur.inboundOrders; modeled = true; }
    // Payment terms = AR − AP (R0 365.589): Δ AP theo NCC (Purchasing), Δ AR = revenue khách/tuần × payment term khách (Sales) — ước lượng
    if ((pur || sales) && /^Payment terms$/i.test(l.label)) { value = ptNew; modeled = true; }
    // Interest (chi phí tài chính) = R0 × (Payment terms mới ÷ R0): game tính 7,5%/round (15%/năm ÷ 2) trên Payment terms —
    // kiểm chứng R0 27.419/365.589, R1 28.658/382.112, R2 1.290/17.204 (đều 0,0750; tests/backtest-r2.test.ts)
    if ((pur || sales) && /^Interest$/i.test(l.label) && Math.abs(ptR0) > 1e-9) { value = Math.abs(ptNew - ptR0) < 1e-9 ? l.value : l.value * (ptNew / ptR0); modeled = true; }
    // C2: Costs of scrap = R0 × (giá trị obsolete/tuần mới ÷ R0)^mũ (COEFFS) — ước lượng
    if (sc && /^Costs of scrap$/i.test(l.label) && sc.obsoleteValuePerWeekR0 > 0) {
      const per = data.slAnchorR2 ? COEFFS.scrapPerPallet.value : 0;
      if (per > 0) {
        // 26/12 (vòng chính thức, ASSUMPTIONS 73): đi theo số pallet hủy, 7 vòng: €5.404 + €48,7 × pallet. Neo Round 0 nên bộ Round 0 vẫn đúng số sheet
        const upp = (sku: string) => data.products.find((p) => p.key === sku)!.unitsPerPallet;
        const pal = sc.products.reduce((n, p) => n + ((ops.production.find((x) => x.sku === p.sku)?.demandUnits ?? 0) * p.obsoleteEst) / upp(p.sku), 0) * ROUND.weeks;
        const pal0 = sc.products.reduce((n, p) => n + (data.products.find((x) => x.key === p.sku)!.demandPerWeek * p.obsoleteR0) / upp(p.sku), 0) * ROUND.weeks;
        value = Math.abs(pal - pal0) < 1e-9 ? l.value : Math.max(0, l.value + per * (pal - pal0));
      } else {
        const k = sc.obsoleteValuePerWeek / sc.obsoleteValuePerWeekR0;
        value = Math.abs(k - 1) < 1e-12 ? l.value : l.value * Math.pow(k, COEFFS.scrapObsoleteElasticity.value);
      }
      modeled = true;
    }
    // 13/12: Water = R0 × (số lô sản xuất/round ÷ R0) — game ≈ €344/lô ở trial R0–R2 và official R0–R1 (lệch ≤ 1,7%)
    if (sc && /^Water$/i.test(l.label)) {
      const nR0 = data.supplyChain.products.reduce((s, p) => s + (p.productionIntervalDays > 0 ? ROUND.days / p.productionIntervalDays : 0), 0);
      const n = sc.products.reduce((s, p) => s + p.batchesPerRound, 0);
      if (nR0 > 0) { value = Math.abs(n - nR0) < 1e-9 ? l.value : l.value * (n / nR0); modeled = true; }
    }
    // Energy. Mặc định (13/12): R0 × (1 + hệ số × Δ giờ run dây chuyền/tuần) — ước lượng (COEFFS.energyPerRunHourShare).
    // 18/12 — luật game, BẬT từ 19/12 (COEFFS.energyLitersRule = 0 để quay về cách theo giờ run): Energy = R0 × (lít đóng chai ÷ R0); lít/tuần = Σ dây chuyền
    // giờ run × tốc độ (giờ run đã neo R0; tốc độ gồm increase speed). Game: Energy ÷ (giờ run × tốc độ × 26) = €0,030 ±0,3% ở 6 round,
    // 3 loại dây chuyền (ASSUMPTIONS 57). Official R2 đổi sang TopSpeed 1 nhanh hơn → giờ run giảm nhưng lít tăng → game Energy TĂNG
    // (cách theo giờ run báo giảm, lệch €26,6k). Chưa bật vì official R1 / trial R2 lệch thêm (giờ run model lệch +1,6% / −0,6%).
    if (/^Energy$/i.test(l.label)) {
      if (COEFFS.energyLitersRule.value >= 0.5) {
        const lr0 = data.ops.lines.find((x) => x.name === data.ops.decisions.bottlingLine) ?? data.ops.lines[0];
        const litersR0 = data.ops.results.line.run * lr0.speedLph * (data.ops.decisions.increaseSpeed ? 1 + BOTTLING.speedIncrease : 1);
        const liters = ops.lines.reduce((s, x) => s + x.run * x.speedLph, 0);
        if (litersR0 > 0) { value = Math.abs(liters / litersR0 - 1) < 1e-9 ? l.value : l.value * (liters / litersR0); modeled = true; }
      } else {
        const dRun = ops.line.run - data.ops.results.line.run;
        value = Math.abs(dRun) < 1e-9 ? l.value : Math.max(0, l.value * (1 + COEFFS.energyPerRunHourShare.value * dRun));
        modeled = true;
      }
    }
    // M3 Sales: penalty service level từng khách (ước lượng theo mức thiếu SL); contracted sales = R0 × CI ÷ CI R0
    if (sales && /^(Penalty service level|Contracted sales)/i.test(l.label)) {
      const cu = sales.customers.find((x) => l.label.normalize('NFC').endsWith(x.customer.normalize('NFC')));
      if (cu) { value = /^Penalty/i.test(l.label) ? cu.penalty : cu.contracted; modeled = true; }
    }
    // M4: Distribution costs = R0 (tab 2) × (Σ phí khách tab 6 mới ÷ R0) — tab 6 cộng 192.114,41, tab 2 ghi 192.114 → neo tab 2
    if (sales && /^Distribution costs$/i.test(l.label) && sales.distributionR0 > 0) {
      const k = sales.distribution / sales.distributionR0;
      value = Math.abs(k - 1) < 1e-12 ? l.value : l.value * k;
      modeled = true;
    }
    const lb = /^Energy$/i.test(l.label) && COEFFS.energyLitersRule.value >= 0.5 ? ENERGY_LITERS_BASIS : lineBasis(l.group, l.label);
    rows.push({ id: `r${i++}`, group: l.group, label, r0: l.value, value, modeled, basis: lb?.basis, why: lb?.why });
    // 18/12: P&L R0 không có dòng "Raw materials inspection" (R0 không bật kiểm) → thêm dòng mới ngay sau Inbound flexible manpower,
    // đúng chỗ game đặt (Handling costs → Inbound handling). Chỉ hiện khi có kiểm (baseline không đổi).
    if (/^Inbound flexible/i.test(l.label) && !hasInspectLine && cost('rmInspect') > 0) {
      rows.push({ id: 'rmInspect', group: l.group, label: 'Raw materials inspection (dòng mới)', r0: 0, value: cost('rmInspect'), modeled: true, isNew: true, basis: INSPECT_BASIS.basis, why: INSPECT_BASIS.why });
      used.add('rmInspect');
    }
    // Dòng mới (SMED, Increase speed, Solve breakdowns training — không có trong P&L R0): game R1 xếp vào INDIRECT
    // (nhóm riêng ngay sau Distribution costs: "Solve breakdowns training 4.000, SMED 10.000"), không vào Production costs.
    if (/^Distribution costs$/i.test(l.label)) {
      for (const c of ops.costs.filter((c) => c.group === 'production' && !OPS_LINE_MAP.some((m) => m.ids.includes(c.id)))) {
        const lbn = lineBasis(l.group, c.label);
        rows.push({ id: c.id, group: l.group, label: `${c.label} (dòng mới)`, r0: 0, value: c.value, modeled: true, isNew: true, basis: lbn?.basis ?? 'rule', why: c.id === 'inflatePet' ? INFLATE_WHY : lbn?.why });
        used.add(c.id);
      }
      // R3: kho TP thuê ngoài + phí dự án hợp tác — dòng mới; game chưa cho thấy xếp vào nhóm nào
      const r3 = (id: string, label: string, value: number, basis: FinanceBasis, why: string) => { if (value > 0) rows.push({ id, group: l.group, label: `${label} (dòng mới)`, r0: 0, value, modeled: true, isNew: true, basis, why }); };
      if (ops.fgOutsource && !ops.fgOutsource.split) {
        r3('fgOutsource', `Outsourcing finished goods warehouse (${ops.fgOutsource.type})`, cost('fgOutsource'), 'estimate',
          `Biểu phí game R3 × pallet TB × ${COEFFS.outsourceFgDays.value} ngày + nhận + xuất${ops.fgOutsource.type === 'MCC' ? ' + phí năm MCC; CHƯA gồm phí chuẩn bị pallet (thiếu dữ liệu)' : ''}. "Mỗi ngày" là 130 ngày làm việc hay 182 ngày lịch: chưa xác nhận`);
        used.add('fgOutsource');
      } else if (ops.fgOutsource) {
        // 26/12: hai dòng đúng như P&L Round 3 của game
        const x = ops.fgOutsource, eu = (v: number) => v.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
        r3('fgOutPallets', 'Outsourcing pallet locations', cost('fgOutPallets'), 'rule', `Biểu phí ${x.type} × pallet TB × ${COEFFS.outsourceFgDays.value} ngày làm việc. Round 3 thật: 1.195 pallet × €1,30 × 130 = €202.038, khớp`);
        r3('fgOutHandling', 'Outsourcing handling', cost('fgOutHandling'), 'model', `Pallet từ xưởng × (phí nhận + €${eu(x.prepPerPallet)} công chuẩn bị) + dòng đơn × phí xuất + pallet hủy × phí hủy. Round 3 thật €61.356: công thức ra lệch 0,1%`);
        r3('fgOutFee', 'MCC (phí năm)', cost('fgOutFee'), 'rule', 'Phí hợp tác MCC / năm × ½ round');
        for (const id of ['fgOutPallets', 'fgOutHandling', 'fgOutFee']) used.add(id);
      }
      r3('vmiCustomer', 'VMI với khách', sales?.vmiFee ?? 0, 'rule', 'Phí game R3 mỗi khách / năm × ½ round');
      r3('vmiSupplier', 'VMI với NCC', pur?.vmiFee ?? 0, 'rule', 'Phí game R3 mỗi NCC / năm × ½ round');
      r3('supplierDevelopment', 'Supplier development', pur?.supplierDevelopmentFee ?? 0, 'rule', 'Phí game R3 mỗi NCC / năm × ½ round; lợi ích (reliability, hàng loại) thiếu dữ liệu nên CHƯA tính');
      // R2 dual sourcing: phí NCC phụ = số NCC phụ × €/năm [game R2_Pur_moi] × ½ — dòng mới; game chưa cho thấy xếp vào nhóm nào (đặt cạnh các dòng mới khác)
      if (pur && pur.dualSourcingFee > 0) {
        const n = pur.components.filter((x) => x.secondary).map((x) => `${x.secondary!.supplier} (${x.key})`);
        rows.push({ id: 'dualSourcing', group: l.group, label: `Dual sourcing — phí NCC phụ${n.length ? `: ${n.join(', ')}` : ''} (dòng mới)`, r0: 0, value: pur.dualSourcingFee, modeled: true, isNew: true, basis: 'rule', why: 'Luật game R2 (R2_Pur_moi): phí / năm mỗi NCC phụ × ½ round. Nhóm P&L: ước lượng' });
      }
    }
  }

  // 18/12: Other = R0 + 3% × Δ Contracted sales revenue (game: €67.750 + 3% × contracted, ≤ €0,3 ở 6 round; ASSUMPTIONS 56).
  // Tính sau vòng lặp vì dòng Contracted sales đã có số model. Không đổi contracted → đúng số R0.
  // Công tắc COEFFS.otherContractedRule (mặc định TẮT: giữ R0 như người dùng chốt 25/11).
  const other = rows.find((r) => /^Other$/i.test(r.label));
  if (other && sales && COEFFS.otherContractedRule.value >= 0.5) {
    const dC = rows.filter((r) => /^Contracted sales/i.test(r.label)).reduce((s, r) => s + r.value - (r.r0 ?? 0), 0);
    if (Math.abs(dC) > 1e-6) other.value = (other.r0 ?? other.value) + COEFFS.otherContractedShare.value * dC;
    other.modeled = true;
    other.basis = OTHER_RULE_BASIS.basis;
    other.why = OTHER_RULE_BASIS.why;
  }

  const sum = (pred: (r: FinanceRow) => boolean) => rows.filter(pred).reduce((s, r) => s + r.value, 0);
  const realizedRevenue = sum((r) => /^Doanh thu/i.test(r.group));
  const purchase = sum((r) => /mua NL/i.test(r.group));
  const production = sum((r) => /sản xuất/i.test(r.group));
  const cogs = purchase + production;
  const grossMargin = realizedRevenue - cogs;
  const indirectCost = sum((r) => /^Indirect/i.test(r.group));
  const operatingProfit = grossMargin - indirectCost;
  const investment = sum((r) => /^Investment/i.test(r.group));

  const totals: FinanceRow[] = [
    { id: 't-rev', group: 'TỔNG', label: 'Realized revenue', r0: data.finance.totals.realizedRevenue, value: realizedRevenue, modeled: !!sales, isTotal: true },
    { id: 't-pur', group: 'TỔNG', label: 'Purchase value', r0: data.finance.totals.purchaseValue, value: purchase, modeled: !!pur, isTotal: true },
    { id: 't-prod', group: 'TỔNG', label: 'Production costs', r0: data.finance.totals.productionCosts, value: production, modeled: true, isTotal: true },
    { id: 't-cogs', group: 'TỔNG', label: 'Cost of goods sold (COGS)', r0: data.finance.totals.cogs, value: cogs, modeled: true, isTotal: true },
    { id: 't-gm', group: 'TỔNG', label: 'Gross margin', r0: data.finance.totals.grossMargin, value: grossMargin, modeled: true, isTotal: true },
    { id: 't-ind', group: 'TỔNG', label: 'Indirect cost', r0: data.finance.totals.indirectCost, value: indirectCost, modeled: true, isTotal: true },
    { id: 't-op', group: 'TỔNG', label: 'Operating profit', r0: data.finance.totals.operatingProfit, value: operatingProfit, modeled: true, isTotal: true },
    { id: 't-inv', group: 'TỔNG', label: 'Investment', r0: data.finance.totals.investment, value: investment, modeled: true, isTotal: true },
  ];

  return {
    rows: [...rows, ...totals],
    realizedRevenue, cogs, grossMargin, indirectCost, operatingProfit, investment,
    roi: operatingProfit / investment,
    // Điểm Ops (ước lượng) = (Production costs P&L + dòng kho) ÷ realized revenue — tính từ CÙNG các dòng P&L như bảng điểm phòng
    // (kpi.roleScores); SMED/speed/training game xếp vào Indirect nên không tính (phản biện lần 2 C5: 2 nơi từng lệch €33k)
    opsScore: realizedRevenue !== 0 ? (production + sum((r) => !r.isTotal && OPS_WAREHOUSE_ROW.test(r.label))) / realizedRevenue : 0,
    breakdown: buildBreakdown(rows, operatingProfit, investment, data),
  };
}

/** Gom các dòng P&L thành cây: nút cha "mixed" nếu có cả dòng mô hình và dòng giữ R0. */
function node(id: string, label: string, rows: FinanceRow[], note?: string, sign = 1): RoiNode {
  const value = sign * rows.reduce((s, r) => s + r.value, 0);
  const r0 = sign * rows.reduce((s, r) => s + (r.r0 ?? 0), 0);
  const m = rows.filter((r) => r.modeled).length;
  return { id, label, value, r0, status: m === 0 ? 'r0' : m === rows.length ? 'modeled' : 'mixed', note, children: rows.length > 1 ? rows.map((r) => ({ id: r.id, label: r.label, value: sign * r.value, r0: r.r0 === null ? null : sign * r.r0, status: r.modeled ? 'modeled' : 'r0' })) : undefined };
}
const parent = (id: string, label: string, children: RoiNode[], note?: string): RoiNode => {
  const st = new Set(children.map((c) => c.status));
  return {
    id, label, note, children,
    value: children.reduce((s, c) => s + (c.value ?? 0), 0),
    r0: children.reduce((s, c) => s + (c.r0 ?? 0), 0),
    status: st.size === 1 ? [...st][0] : 'mixed',
  };
};

function buildBreakdown(rows: FinanceRow[], operatingProfit: number, investment: number, data: Round0Data) {
  const g = (re: RegExp) => rows.filter((r) => re.test(r.group));
  const lab = (re: RegExp) => rows.filter((r) => re.test(r.label));
  const revenue = node('rev', 'Realized revenue (doanh thu thực nhận)', g(/^Doanh thu/), 'Hợp đồng trừ penalty service level');
  const purchase = node('pur', 'Purchase value (mua NL)', g(/mua NL/), undefined, -1);
  const production = node('prod', 'Production costs (sản xuất)', g(/sản xuất/), undefined, -1);
  const cogs = parent('cogs', 'COGS (giá vốn)', [purchase, production]);
  const gm = parent('gm', 'Gross margin (lãi gộp)', [revenue, cogs]);
  const indirectGroups = [...new Set(g(/^Indirect/).map((r) => r.group))];
  const opex = parent('opex', 'Operating expense = Indirect cost', indirectGroups.map((grp) => node(`ind-${grp}`, grp, rows.filter((r) => r.group === grp), undefined, -1)));
  const op: RoiNode = { ...parent('op', 'Operating profit', [gm, opex]), value: operatingProfit };
  const fixed = node('fixed', 'Fixed assets', [...lab(/^Fixed$/), ...lab(/^Machines$/)], 'Fixed (tòa nhà…) + Machines (máy trộn + dây chuyền)');
  const stock = node('stock', 'Tồn kho (Stock)', lab(/^Stock$/), 'NL + TP, theo quyết định SC (safety stock, lot size, production interval)');
  const pt = node('pt', 'Payment terms = Phải thu (AR) − Phải trả (AP)', lab(/^Payment terms$/), 'Game chỉ in số ròng');
  const ar: RoiNode = { id: 'ar', label: 'Phải thu khách (AR)', value: null, r0: null, status: 'missing', note: 'Thiếu dữ liệu: file chỉ có số ròng AR − AP' };
  const ap: RoiNode = { id: 'ap', label: 'Phải trả NCC (AP)', value: null, r0: null, status: 'missing', note: 'Thiếu dữ liệu: file chỉ có số ròng AR − AP' };
  const wc = parent('wc', 'Working capital', [stock, { ...pt, children: [ar, ap] }]);
  const inv: RoiNode = { ...parent('inv', 'Investment', [fixed, wc]), value: investment, r0: data.finance.totals.investment };
  return { roi: operatingProfit / investment, operatingProfit: op, investment: inv };
}
