/**
 * ƯỚC TÍNH LỰA CHỌN MỚI ROUND 3 ĐÁNG BAO NHIÊU ĐIỂM ROI — cho notes/R3_official_doc_file.md. KHÔNG phải số game, CHƯA nối vào model.
 * Cách tính: đặt lựa chọn mới lên đúng bộ đã nộp R2 và số báo cáo R2 của game (round2_results.json), phí đọc từ file R3 (round3.json).
 *   ROI mới = (OP R2 + ΔOP) ÷ (Investment R2 + ΔInv). Không gõ tay số game nào; giả định ghi ngay cạnh dòng tính.
 *   npx tsx scripts/uoc-tinh-r3.ts
 */
import { pathToFileURL } from 'node:url';
import r3j from '../src/data/official/round3.json';
import kqj from '../src/data/official/round2_results.json';
import type { OfficialR3Data } from '../src/data/officialR3Types';
import { ROUND, RM_NORMS, TRANSPORT, WAREHOUSE } from '../src/model/rules';
import { COEFFS } from '../src/model/assumptions';
import { effectivePayWeeks } from '../src/model/purchasing';
import { simulate } from '../src/model/simulate';
import { before2212 } from '../tests/truoc2212';

process.env.OFFICIAL_R2 = '1';
const { d } = await import('./backtest-official-r2');
const { r2Inputs } = (await import('./doi-chung-r2')) as any;
const r3 = r3j as unknown as OfficialR3Data, g = kqj as any, O = r3.newOptions;
const W = ROUND.weeks, D = ROUND.days;
const fin = (label: string, parent?: string) => { const h = g.finance.filter((x: any) => x.label === label && (!parent || x.parent === parent)); if (h.length !== 1) throw new Error(`finance "${label}": ${h.length} dòng`); return h[0].r2 as number; };
const OP = fin('Operating profit'), INV = fin('Investment'), ROI0 = OP / INV;
const wh = g.warehouses, LAI = 0.15 / 2; // lãi 15%/năm [game, R3_TaiChinh_R0_R2]
export interface Est { ten: string; low: number; high: number; dOpLow: number; dOpHigh: number; dInv: number; ghi: string }
export const out: Est[] = [];
const roi = (dOp: number, dInv = 0) => 100 * ((OP + dOp) / (INV + dInv) - ROI0);
function add(ten: string, dOpLow: number, dOpHigh: number, dInv: number, ghi: string) { out.push({ ten, low: roi(dOpLow, dInv), high: roi(dOpHigh, dInv), dOpLow, dOpHigh, dInv, ghi }); }
export const e = (x: number) => Math.round(x).toLocaleString('en-US');
const log: string[] = [];

// ---------- Kho thành phẩm thuê ngoài ----------
const fg = wh.fg;
// "mỗi ngày" = ngày làm việc? Kiểm bằng phí tràn €3/pallet/ngày của 3 round: tràn% × pallet TB × 3 × 130 so với phí game
const ofGame = fin('Overflow finished goods warehouse'), ofCalc = fg.overflow * fg.usage * WAREHOUSE.overflowPerPalletDay * D;
log.push(`Kiểm số ngày: phí tràn kho TP R2 tính với ${D} ngày = €${e(ofCalc)}, game €${e(ofGame)} (182 ngày lịch: €${e((ofCalc / D) * W * 7)})`);
const owned = fin('Pallet locations finished goods warehouse') + ofGame + fin('Outbound permanent employees') + fin('Outbound flexible manpower');
const outPallets = fg.palletsPerWeek * W, scrap = g.kpis.find((k: any) => /^Obsolete products \(%\)$/.test(k.kpi))?.rounds['2'] ?? g.benchmark.find((k: any) => k.kpi === 'Obsolete products (%)').value;
const inPallets = outPallets / (1 - scrap), lines = fg.orderLinesPerWeek * W;
const batches = Object.values<any>(g.products).reduce((s, p) => s + p.batches, 0);
const fee = (t: { perPalletDay: number; perPalletIn: number; perOrderLineOut: number }, days = D) => fg.usage * t.perPalletDay * days + inPallets * t.perPalletIn + lines * t.perOrderLineOut;
const C = O.outsourceFg.Conventional, A = O.outsourceFg.Automated, M = O.outsourceFg.MCC;
const conv = fee(C) + batches * C.perObsoleteLot, auto = fee(A);
log.push(`Kho TP tự làm R2 = €${e(owned)}; Conventional = €${e(conv)} (lưu ${e(fg.usage * C.perPalletDay * D)}, nhận ${e(inPallets * C.perPalletIn)}, xuất ${e(lines * C.perOrderLineOut)}, hủy tối đa ${e(batches * C.perObsoleteLot)}); Automated = €${e(auto)}`);
add('Thuê ngoài kho TP: Conventional', owned - conv, owned - conv, 0, 'tồn TP giữ như R2; phí tính theo ngày làm việc');
add('   (nếu game tính 182 ngày lịch)', owned - (conv + fg.usage * C.perPalletDay * (W * 7 - D)), owned - (conv + fg.usage * C.perPalletDay * (W * 7 - D)), 0, 'trường hợp xấu, ít khả năng');
add('Thuê ngoài kho TP: Automated', owned - auto, owned - auto, 0, 'như trên');
const baseRev = r3.sales.contracts.reduce((s, c) => s + g.customers[c.customer].contracted / c.contractIndex, 0);
const mccMin = owned - auto - M.feePerYear / 2, mccMax = mccMin + M.maxDistributionSaving * fin('Distribution costs') + M.maxCiIncrease * baseRev;
add('Thuê ngoài kho TP: MCC', mccMin, mccMax, 0, 'chưa trừ phí chuẩn bị pallet (thiếu); đầu cao cần đủ cả −5% phân phối và +0,5% CI ở cả 3 khách');

// ---------- Tự thổi chai PET ----------
const pet = g.components.PET, spec = r3.purchasing.market.find((m) => m.supplier === pet.supplier)!, con = r3.purchasing.contracts.find((c) => c.component === 'PET')!;
const comp = d.components.find((c) => c.key === 'PET')!, upp = comp.unitsPerPallet!, ftl = d.palletsPerFtl!;
const trans = (qty: number, perPallet: number, deliveries: number) => (deliveries * Number(spec.costsPerShipment) + (qty / perPallet / ftl) * Number(spec.costPerFull)) * (1 + TRANSPORT.adminShare);
const tNow = trans(pet.amountPurchased, upp, pet.deliveries);
log.push(`Kiểm công thức vận chuyển PET R2: tính €${e(tNow)}, game €${e(pet.transport)}`);
const upp2 = upp / O.inflatePet.spaceFactor, deliveries2 = pet.amountPurchased / (upp2 * ftl);
const goods = pet.purchaseValue - pet.transport, saveGoods = goods * (1 - O.inflatePet.priceFactor), saveTrans = pet.transport - trans(pet.amountPurchased, upp2, deliveries2);
const wkPal = pet.amountPurchased / W / upp;
const hoursSave = wkPal * (1 - O.inflatePet.spaceFactor) * (RM_NORMS.receiveHoursPerPallet + RM_NORMS.issueHoursPerPallet) + ((pet.deliveries - deliveries2) / W) * (RM_NORMS.receiveHoursPerLine + RM_NORMS.inspectionHoursPerLine);
const hours2 = wh.rm.hoursPerWeek - hoursSave;
const stock2 = pet.stockUnits + (upp2 * ftl - pet.orderSize) / 2; // lô tối thiểu 1 FTL phôi
const petPal = pet.stockUnits / upp, rmPal2 = wh.rm.usage - petPal + stock2 / upp2;
const locNew = Math.ceil((rmPal2 * 1.45) / 10) * 10; // chừa ~45% cho đỉnh [giả định]
const saveSpace = ((wh.rm.capacity - locNew) * WAREHOUSE.palletLocationPerYear) / 2 + fin('Overflow raw materials warehouse') * 0.8; // 80% phí tràn biến mất [giả định]
const flexIn = fin('Inbound flexible manpower'), handLow = flexIn * 0.95, handHigh = flexIn + WAREHOUSE.ftePerYear / 2 - flexIn * 0.35; // thấp: giữ 2 FTE; cao: còn 1 FTE, vẫn 35% giờ thời vụ [giả định]
const pv2 = pet.purchaseValue - saveGoods - saveTrans, wks = effectivePayWeeks(d, 'PET', pet.supplier, con.paymentTermWeeks, con.leadTimeDays);
const dPay = ((pet.purchaseValue - pv2) / W) * wks, dStock = stock2 * (pv2 / pet.amountPurchased) - pet.stockValue;
const orders = (pet.deliveries - deliveries2) * 60; // €50/đơn + €10/dòng [game, R3_TaiChinh_R0_R2]
const petOp = saveGoods + saveTrans - O.inflatePet.feePerYear / 2 + saveSpace + orders - (dPay + dStock) * LAI, petInv = O.inflatePet.investment + dPay + dStock;
log.push(`Phôi PET: tiền hàng −€${e(saveGoods)}, vận chuyển €${e(pet.transport)} → €${e(pet.transport - saveTrans)}, ${deliveries2.toFixed(1)} chuyến; giờ kho NL ${wh.rm.hoursPerWeek} → ${hours2.toFixed(0)}/tuần; pallet kho NL ${wh.rm.usage} → ${rmPal2.toFixed(0)}, chỗ ${wh.rm.capacity} → ${locNew} (tiết kiệm €${e(saveSpace)}); nhân công −€${e(handLow)} đến −€${e(handHigh)}; phải trả giảm €${e(dPay)}; Investment +€${e(petInv)}`);
log.push(`Phôi PET hòa vốn khi ΔOP = €${e(ROI0 * petInv)} (ROI R2) hoặc €${e(0.32 * petInv)} (nếu ROI nền lên 32%)`);
add('Tự thổi chai PET (Inflate PET)', petOp + handLow, petOp + handHigh, petInv, 'đã hạ số chỗ + người kho NL đi kèm; chưa có dữ liệu điện, hỏng máy của module');
add('   (chỉ bật, không hạ chỗ kho NL)', petOp - saveSpace + fin('Overflow raw materials warehouse') + handLow, petOp - saveSpace + fin('Overflow raw materials warehouse') + handLow, petInv, 'giữ 400 chỗ, 2 người');

add('Cả hai: Conventional + tự thổi chai PET', petOp + handLow + owned - conv, petOp + handHigh + owned - conv, petInv, 'cộng hai dòng trên, coi như không ảnh hưởng nhau');

// ---------- VMI khách ----------
// Bật VMI = khóa deadline 14.00 + Pallet (CI đúng bằng CI deadline 14.00) + phí. Deadline đổi thì mức giao đổi → chạy MODEL ở 2 độ dốc
// (0,15 và 0,5 điểm mức giao mỗi giờ — chưa biết số nào đúng, notes/BAT_DAU_CHAT_MOI_R3.md mục 10 dòng 7) × 2 đời model. Phần game không nói số
// (dự báo tốt hơn, hủy hàng ít hơn) KHÔNG tính.
const deadline = (cu: string, hh: string): [number, number] => {
  const cf = COEFFS.deadlineShortagePerHour as { value: number }, keep = cf.value, r: number[] = [];
  const f = () => { const x = structuredClone(r2Inputs); x.sales.customers[cu].orderDeadline = hh; r.push(simulate(x, d).finance.operatingProfit - simulate(r2Inputs, d).finance.operatingProfit); };
  try { for (const k of [0.0015, 0.005]) { cf.value = k; f(); before2212(f); } } finally { cf.value = keep; }
  return [Math.min(...r), Math.max(...r)];
};
for (const c of r3.sales.contracts) {
  const v = O.vmiCustomer.ci[c.customer], base = g.customers[c.customer].contracted / c.contractIndex, phi = O.vmiCustomer.feePerYear / 2;
  const [lo, hi] = deadline(c.customer, O.vmiCustomer.orderDeadline);
  add(`VMI khách ${c.customer}`, lo - phi, hi - phi, 0, `[model] deadline ${c.orderDeadline} → ${O.vmiCustomer.orderDeadline}; riêng CI ${e((v.on - v.off) * base)}, phí ${e(-phi)}`);
}
{ const [lo, hi] = deadline('SAVE', '17.00 pm'); add('Đối chiếu: SAVE deadline 20.00 → 17.00, không VMI', lo, hi, 0, '[model] ô cũ, CI 17.00 nay đã đo'); }
{ const [lo, hi] = deadline('SAVE', '14.00 pm'); add('Đối chiếu: SAVE deadline 20.00 → 14.00, không VMI', lo, hi, 0, '[model] cùng deadline và giá như VMI, không mất phí'); }
// ---------- VMI NCC, supplier development ----------
for (const c of r3.purchasing.contracts) {
  const x = r3.purchasing.negotiate.find((y) => y.supplier === c.supplier && y.field === 'vmi')!, q = g.components[c.component].amountPurchased, bp = d.components.find((y) => y.key === c.component)!.basePrice;
  const op = -(x.delta ?? 0) * q * bp - O.vmiSupplier.feePerYear / 2;
  add(`VMI NCC ${c.supplier}`, op, op, 0, `giá giảm ${(-(x.delta ?? 0)).toFixed(4)}; chưa tính tồn kho (không có ô lower/upper limit)`);
}
for (const c of r3.purchasing.contracts) {
  const k = g.components[c.component], cost = O.supplierDevelopment.feePerYear / 2;
  add(`Supplier development ${c.supplier}`, -cost, -cost + k.rejection * k.purchaseValue, 0, `đầu cao: hết sạch hàng loại (€${e(k.rejection * k.purchaseValue)}/round)${c.certification ? '; đã có certification' : ''}`);
}
// ---------- Promotion horizon ----------
{
  const row = (cu: string, h: string) => r3.sales.negotiate.find((x) => x.customer === cu && x.item === 'Promotion horizon' && x.tried === h)!;
  for (const [cu, h] of [['SAVE', 'Middle'], ['Convi', 'Long']] as const) { const c = r3.sales.contracts.find((x) => x.customer === cu)!, op = row(cu, h).delta! * (g.customers[cu].contracted / c.contractIndex); add(`Promotion horizon ${cu}: ${c.promotionHorizon} → ${h}`, op, op, 0, 'chỉ CI; tác động dự báo thiếu số'); }
}
// ---------- Forecast: 0% hay +5% trên Weekly demand R3 [model] ----------
{
  const real = Object.fromEntries(r3.sales.forecasting.map((f) => [f.sku, f.weeklyDemand / g.forecast[f.sku].weeklyDemand - 1]));
  const run = (extra: number) => { const x = structuredClone(r2Inputs); for (const f of r3.sales.forecasting) x.sales.forecastPct[f.sku] = (1 + real[f.sku]) * (1 + extra) - 1; return simulate(x, d).finance.roi; };
  const f = () => [run(0), run(0.05), simulate(r2Inputs, d).finance.roi];
  const a = f(), b = before2212(f);
  log.push(`Forecast [model]: so với bộ R2 đã nộp, để 0% trên Weekly demand R3 = ${(100 * (a[0] - a[2])).toFixed(2)} / ${(100 * (b[0] - b[2])).toFixed(2)} điểm (model mới / trước 22/12); gõ lại +5% như R2 = ${(100 * (a[1] - a[2])).toFixed(2)} / ${(100 * (b[1] - b[2])).toFixed(2)} điểm`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(`Nền R2 [game]: OP €${e(OP)}, Investment €${e(INV)}, ROI ${(100 * ROI0).toFixed(2)}%; 1 điểm ROI = €${e(INV / 100)} OP`);
  for (const l of log) console.log('· ' + l);
  for (const x of out) console.log(`${x.ten} | ROI ${x.low.toFixed(2)}${Math.abs(x.high - x.low) > 0.005 ? ` đến ${x.high.toFixed(2)}` : ''} | ΔOP ${e(x.dOpLow)}${x.dOpHigh !== x.dOpLow ? ` đến ${e(x.dOpHigh)}` : ''}${x.dInv ? ` | ΔInv ${e(x.dInv)}` : ''} | ${x.ghi}`);
}
