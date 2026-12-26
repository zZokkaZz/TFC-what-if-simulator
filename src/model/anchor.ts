// NEO SỐ HIỂN THỊ VÀO SỐ ĐỀ BÀI (CLAUDE.md mục 0):
//   số hiển thị = số R0 trong sheet × (mô hình kịch bản ÷ mô hình baseline)  [plan adherence: R0 + chênh lệch]
// → không đổi quyết định nào thì mọi chỉ số = ĐÚNG số sheet (ROI −7,68%…);
//   mô hình chỉ quyết định PHẦN THAY ĐỔI. Số mô hình thô vẫn giữ trong `opsRaw` để đo độ chính xác.
import type { Round0Data } from '../data/types';
import type { OpsResults, WarehouseResult } from './types';
import { fgOutsourceCosts, outsourcedWarehouse } from './ops';
import { BOTTLING, OUTSOURCED_ALERT_H, ROUND, WAREHOUSE } from './rules';

const cl = (x: number, lo = 0, hi = Infinity) => Math.min(hi, Math.max(lo, x));
/** Neo theo TỶ LỆ: R0 × (mô hình mới ÷ mô hình baseline) — giữ đúng các luật dạng % (SMED −30%, PM −50%…).
 *  Baseline mô hình = 0 thì dùng cộng thêm. */
const a = (raw: number, base: number, r0: number, lo = 0, hi = Infinity) => cl(Math.abs(base) > 1e-9 ? r0 * (raw / base) : r0 + (raw - base), lo, hi);
/** Neo CỘNG THÊM cho chỉ số tỷ lệ có trần (plan adherence): R0 + (mới − baseline) */
const add = (raw: number, base: number, r0: number, lo = 0, hi = 1) => cl(r0 + (raw - base), lo, hi);

/** id chi phí Ops ↔ dòng P&L R0 (tab 2) để neo */
const COST_R0: Record<string, RegExp> = {
  lineFixed: /^Bottling line fixed/i,
  linePerm: /^Permanent employees \(bottling\)/i,
  lineFlex: /^Flexible manpower \(bottling\)/i,
  mixerFixed: /^Mixer fixed/i,
  mixerVar: /^Mixer variable/i,
  rmPallets: /^Pallet locations raw/i,
  rmOverflow: /^Overflow raw/i,
  tankYard: /tank yard/i,
  fgPallets: /^Pallet locations finished/i,
  fgOverflow: /^Overflow finished/i,
  inPerm: /^Inbound permanent/i,
  inFlex: /^Inbound flexible/i,
  outPerm: /^Outbound permanent/i,
  outFlex: /^Outbound flexible/i,
};

export function anchorOps(raw: OpsResults, base: OpsResults, data: Round0Data, flexProductivity = 1): OpsResults {
  const r0 = data.ops.results;
  const fin = (re: RegExp) => data.finance.lines.find((l) => re.test(l.label))?.value;
  const days = data.daily.filter((x) => x.day >= 1);

  const wh = (w: WarehouseResult, wb: WarehouseResult, o: { util: number; usage: number; overflow: number; ovfEur: number; hours: number; flexEur: number; peak: number; daysAbove: number }): WarehouseResult => {
    // Cận dưới vật lý thời vụ (phản biện lần 2 I1, 09/12; cùng cách cận overflow): tổng giờ vượt theo ngày ≥ (giờ công cần − giờ cố định)
    // cả round (Σ max(0, x) ≥ max(0, Σ x)); giờ cần = số đã neo R0, giờ cố định = FTE × 40 (luật). Neo tỷ lệ (official kho NL 0,86,
    // kho TP 1,31) có thể kéo xuống dưới mức này khi giảm FTE mạnh. R0 (giờ cần < giờ cố định) → cận = 0, baseline không đổi.
    const hoursPerWeek = a(w.hoursPerWeek, wb.hoursPerWeek, o.hours);
    const floorFlexHours = Math.max(0, hoursPerWeek - w.fixedHoursPerWeek) * ROUND.weeks;
    // Trần: giờ thời vụ không vượt tổng giờ công cần (0 FTE: neo tỷ lệ kho TP official 1,31 từng cho €219k > €168k mọi giờ đều thời vụ)
    const capFlexHours = hoursPerWeek * ROUND.weeks;
    const flexCost = Math.min(Math.max(a(w.flexCost, wb.flexCost, o.flexEur), floorFlexHours * flexProductivity * WAREHOUSE.flexPerHour), capFlexHours * flexProductivity * WAREHOUSE.flexPerHour);
    // Sửa 03/12 (lỗi ngoại suy): neo tỷ lệ chia overflow theo (sheet R0 ÷ model R0) — official kho NL: 4.826 ÷ 24.888 ≈ 0,19 —
    // nên khi số chỗ < tồn trung bình, chi phí hiển thị THẤP HƠN mức tối thiểu vật lý. Cận dưới (luật €3/pallet/ngày):
    // pallet-ngày overflow ≥ 130 × max(0, tồn trung bình − số chỗ). R0 (tồn < số chỗ) → cận dưới = 0, baseline không đổi.
    const avgPallets = a(w.avgPallets, wb.avgPallets, o.usage);
    const floorOverflowPallets = Math.max(0, avgPallets - w.capacity);
    const avgOverflowPallets = Math.max(a(w.avgOverflowPallets, wb.avgOverflowPallets, (o.ovfEur / WAREHOUSE.overflowPerPalletDay) / 130), floorOverflowPallets);
    return {
      ...w,
      utilization: a(w.utilization, wb.utilization, o.util),
      avgPallets,
      overflowShare: Math.max(a(w.overflowShare, wb.overflowShare, o.overflow, 0, 1), avgPallets > 0 ? floorOverflowPallets / avgPallets : 0),
      overflowCost: Math.max(a(w.overflowCost, wb.overflowCost, o.ovfEur), floorOverflowPallets * WAREHOUSE.overflowPerPalletDay * 130),
      avgOverflowPallets,
      hoursPerWeek,
      flexCost,
      flexHours: flexCost / WAREHOUSE.flexPerHour,
      peakDayHours: a(w.peakDayHours, wb.peakDayHours, o.peak),
      // 0 FTE: mọi ngày có việc đều vượt giờ cố định (= số ngày mô hình thô), không co theo tỷ lệ R0 (phản biện lần 2 I1)
      daysAboveFixed: w.fixedHoursPerWeek <= 1e-9 ? w.daysAboveFixed : Math.round(a(w.daysAboveFixed, wb.daysAboveFixed, o.daysAbove, 0, 130)),
    };
  };

  const rm = wh(raw.rm, base.rm, {
    util: r0.rm.utilization, usage: r0.rm.usage, overflow: r0.rm.overflow, ovfEur: fin(COST_R0.rmOverflow) ?? 0,
    hours: r0.rm.hoursPerWeek, flexEur: fin(COST_R0.inFlex) ?? 0, peak: Math.max(...days.map((x) => x.rmHours)), daysAbove: data.dailyStats.rmDaysAboveFixed,
  });
  // R3 thuê ngoài kho TP: neo số pallet như thường, rồi bỏ mọi khoản của kho tự làm (cận tràn / cận thời vụ không áp)
  const fgA = wh(raw.fg, base.fg, {
    util: r0.fg.utilization, usage: r0.fg.usage, overflow: r0.fg.overflow, ovfEur: fin(COST_R0.fgOverflow) ?? 0,
    hours: r0.fg.hoursPerWeek, flexEur: fin(COST_R0.outFlex) ?? 0, peak: Math.max(...days.map((x) => x.fgHours)), daysAbove: data.dailyStats.fgDaysAboveFixed,
  });
  const fg = raw.fgOutsource ? outsourcedWarehouse(fgA) : fgA;
  const x = raw.fgOutsource, kS = x && x.avgPallets > 1e-9 ? fg.avgPallets / x.avgPallets : 1;
  const fgOutsource = x && { ...x, avgPallets: fg.avgPallets, storage: x.storage * kS, total: x.total + x.storage * (kS - 1) };

  const L = raw.line, LB = base.line;
  const run = a(L.run, LB.run, r0.line.run);
  const changeover = a(L.changeover, LB.changeover, r0.line.changeover);
  const breakdown = a(L.breakdown, LB.breakdown, r0.line.breakdown);
  const unused = a(L.unused, LB.unused, r0.line.unused);
  const overtime = a(L.overtime, LB.overtime, r0.line.overtime);
  const needHours = run + changeover + breakdown + L.maintenance;
  const line = {
    ...L, run, changeover, breakdown, unused, overtime, needHours,
    // Giờ thuê ngoài: neo R0 khi game có thuê ngoài ở R0 (vòng chính thức 4,7 giờ/tuần, Analysis > Bottling line); trial R0 = 0 → giữ số mô hình
    outsourced: (r0.line.outsourcedH ?? 0) > 0 ? a(L.outsourced, LB.outsourced, r0.line.outsourcedH) : L.outsourced,
    planAdherence: add(L.planAdherence, LB.planAdherence, r0.line.planAdherence),
    startupLossEur: a(L.startupLossEur, LB.startupLossEur, r0.line.startupLossEur),
    // ≥ 2 dây chuyền: trần 168 giờ MỖI dây chuyền; quá tải khi BẤT KỲ dây chuyền nào quá tải (Antigravity R2 #8: trước viết cứng 168 −
    // tổng giờ → SF1 + MF1 báo −39,7 giờ trống; cờ quá tải xét tổng overtime nên bỏ sót SF1 đang quá tải). 1 dây chuyền: như cũ.
    freeHours: BOTTLING.maxHoursPerWeek * Math.max(1, raw.lines.length) - needHours,
    bottleneck: L.outsourced > OUTSOURCED_ALERT_H || overtime > 0.1 * L.regularHours || (raw.lines.length > 1 && raw.lines.some((l) => l.bottleneck)),
  };
  // Từng dây chuyền (R2): cùng tỷ lệ neo của tổng; plan adherence cộng cùng độ lệch. 1 dây chuyền → đúng số tổng.
  const k = (anch: number, r: number) => (Math.abs(r) > 1e-9 ? anch / r : 1);
  const lines = raw.lines.map((l) => raw.lines.length === 1
    ? { ...l, run, changeover, breakdown, unused, overtime, outsourced: line.outsourced, needHours, planAdherence: line.planAdherence, startupLossEur: line.startupLossEur, bottleneck: line.bottleneck }
    : {
      ...l,
      run: l.run * k(run, L.run), changeover: l.changeover * k(changeover, L.changeover), breakdown: l.breakdown * k(breakdown, L.breakdown),
      unused: l.unused * k(unused, L.unused), overtime: l.overtime * k(overtime, L.overtime), outsourced: l.outsourced * k(line.outsourced, L.outsourced),
      needHours: l.run * k(run, L.run) + l.changeover * k(changeover, L.changeover) + l.breakdown * k(breakdown, L.breakdown) + l.maintenance,
      planAdherence: cl(l.planAdherence + (line.planAdherence - L.planAdherence), 0, 1),
      startupLossEur: l.startupLossEur * k(line.startupLossEur, L.startupLossEur),
    });
  const mixer = {
    ...raw.mixer,
    cleaningShare: a(raw.mixer.cleaningShare, base.mixer.cleaningShare, r0.mixer.cleaningShare, 0, 1),
    avgLotL: a(raw.mixer.avgLotL, base.mixer.avgLotL, r0.mixer.avgLotL),
  };
  const production = raw.production.map((p) => {
    const pb = base.production.find((x) => x.sku === p.sku)!;
    const st = data.supplyChain.productStock.find((x) => x.sku === p.sku)!;
    return { ...p, adherence: add(p.adherence, pb.adherence, st.planAdherence), startupLossEur: a(p.startupLossEur, pb.startupLossEur, st.startupLossEur) };
  });
  const tankYard = {
    ...raw.tankYard,
    cost: a(raw.tankYard.cost, base.tankYard.cost, fin(COST_R0.tankYard) ?? raw.tankYard.cost),
    avgTanks: a(raw.tankYard.avgTanks, base.tankYard.avgTanks, r0.tankYard.usage ?? base.tankYard.avgTanks),
  };
  const anchored: Record<string, number> = { rmOverflow: rm.overflowCost, fgOverflow: fg.overflowCost, inFlex: rm.flexCost, outFlex: fg.flexCost, tankYard: tankYard.cost, ...Object.fromEntries(fgOutsourceCosts(fgOutsource).map((c) => [c.id, c.value])) };
  const costs = raw.costs.map((c) => {
    if (anchored[c.id] !== undefined) return { ...c, value: anchored[c.id] };
    // Thuê ngoài: trial R0 = 0 giờ → chỉ tính phần tăng thêm so với baseline mô hình.
    // Vòng chính thức: P&L có dòng "Outsourcing (bottling)" (R0 €66.950) → neo tỷ lệ như các dòng khác.
    if (c.id === 'lineOutsource') {
      const r0Out = fin(/^Outsourcing \(bottling\)/i);
      const bOut = base.costs.find((x) => x.id === c.id)!.value;
      return { ...c, value: r0Out === undefined ? cl(c.value - bOut) : a(c.value, bOut, r0Out) };
    }
    const re = COST_R0[c.id];
    const r0v = re ? fin(re) : undefined;
    if (r0v === undefined) return c; // dòng không có trong P&L R0 (SMED, speed, training, thuê ngoài) = đúng số mô hình (R0 = 0)
    const b = base.costs.find((x) => x.id === c.id)!.value;
    // Dòng tính theo luật đã khớp đúng R0 (phí chỗ, lương cố định, phí máy) → giữ nguyên số luật
    if (Math.abs(b - r0v) < 0.5) return c;
    return { ...c, value: a(c.value, b, r0v) };
  });
  const mixers = raw.mixers.map((m) => ({ ...m, avgLotL: m.avgLotL * k(mixer.avgLotL, raw.mixer.avgLotL) }));
  return {
    ...raw, fgOutsource, line, lines, mixer, mixers, rm, fg, production, tankYard, costs,
    productionCost: costs.filter((c) => c.group === 'production').reduce((s, c) => s + c.value, 0),
    warehouseCost: costs.filter((c) => c.group === 'warehouse').reduce((s, c) => s + c.value, 0),
  };
}
