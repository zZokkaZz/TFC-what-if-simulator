// Operations — hàm thuần: kho NL, tank yard, máy trộn, dây chuyền đóng chai, kho TP, chi phí Ops.
// Không đụng DOM. Định mức từ rules.ts (luật game), giả định từ assumptions.ts,
// hệ số hiệu chỉnh từ calibration.ts (tự tính từ R0).
//
// Hai lớp:
//  1. opsCore: số trung bình tuần (dây chuyền, máy trộn, dòng NL, giờ công TB theo định mức).
//  2. replay theo ngày: dao động 130 ngày lấy từ tab 11 của R0, co giãn theo cỡ lô mới,
//     cộng quanh mức trung bình của mô hình → đỉnh, số ngày vượt, overflow, thời vụ.
import type { ComponentKey, Round0Data, SkuKey } from '../data/types';
import { inflateOn, outsourceFgCost, outsourceTariff, storageData } from './round3';
import type { CostLine, Inputs, LineResult, LineSetting, MixerResult, OpsResults, SkuProduction, WarehouseResult, ComponentFlow } from './types';
import { startupUnits, type Calibration } from './calibration';
import type { Est } from './assumptions';
import { BOTTLING, FG_NORMS, OUTSOURCED_ALERT_H, RM_NORMS, ROUND, TANK_YARD, WAREHOUSE } from './rules';
import { expectedAbove, expectedBelow, Phi } from './stats';
import { activeSupplier, COMPONENTS, dualShare, secondarySuppliers, type ActiveSupplier } from './purchasing';
import { COEFFS, drumsPerPalletOf } from './assumptions';
import { componentFlows, componentRisk, fgTheoryUnits, type ComponentRisk } from './supplyChain';
import { customerPicking, demandBySku, obsoleteBySku, SKUS, unitCostBySku } from './sales';
import { baselineInputs } from './baseline';
import { lineOfSku, lineSettings, mixerNames, mixerOfSku } from './machines';

const D = ROUND.days;
const mean = (a: number[]) => a.reduce((s, x) => s + x, 0) / (a.length || 1);

/** Hệ số hỏng máy theo chất lượng bao bì (trung bình theo lít đóng trên từng loại bao bì). */
function qualityFactor(data: Round0Data, production: SkuProduction[], quality: Record<'Pack' | 'PET', string>, inspection: Record<'Pack' | 'PET', boolean>, est: Est): number {
  const liters = { Pack: 0, PET: 0 };
  for (const p of production) liters[data.products.find((x) => x.key === p.sku)!.packaging] += p.prodLiters;
  const total = liters.Pack + liters.PET || 1;
  let f = 0;
  for (const k of ['Pack', 'PET'] as const) {
    const m = est.qualityBreakdownMult[quality[k]] ?? 1;
    const eff = inspection[k] ? 1 + (m - 1) * (1 - est.inspectionQualityRelief) : m;
    f += (liters[k] / total) * eff;
  }
  return f;
}

/** Trung bình có trọng số theo chính nó (cỡ lô "điển hình" theo pallet). */
const selfWeighted = (items: { size: number; perWeek: number }[]) => {
  const w = items.reduce((s, x) => s + x.size * x.perWeek, 0);
  return w > 0 ? items.reduce((s, x) => s + x.size * x.size * x.perWeek, 0) / w : 0;
};

/**
 * Số mẻ trộn TRUNG BÌNH cho một lô (24/12, vòng chính thức): cỡ lô mỗi lần chạy dao động theo nhu cầu nên số mẻ = TB của "làm tròn lên" theo từng lần,
 * không phải làm tròn lên một lần ở cỡ lô trung bình. Kiểm bằng tiền máy trộn THẬT của 6 vòng (thử R0–R2, chính thức R0–R2):
 * lệch −0,05 đến +0,23% (chia đều: −0,5 đến +2,5%). Chia đều còn tạo lợi giả ở mép: 80.000 L ÷ 20.000 = đúng 4 mẻ, thật ra TB 4,5.
 */
export function expectedLots(batchL: number, maxL: number, cv: number): number {
  if (batchL <= 0) return 0;
  const sd = cv * batchL;
  if (sd <= 0) return Math.max(1, Math.ceil(batchL / maxL - 1e-9));
  let n = 1;
  for (let k = 1; k * maxL < batchL + 5 * sd; k++) n += 1 - Phi((k * maxL - batchL) / sd);
  return n;
}

/**
 * Phần số mẻ theo lịch mà game làm thật (26/12, vòng chính thức, ASSUMPTIONS 71): 1 − e^(−a × (chu kỳ tuần)^b). Chu kỳ 3 ngày làm 87%, 6 ngày 96%, từ 10 ngày
 * gần đủ. Game bỏ mẻ khi tồn còn trên mức cần. Chia cho phần của chu kỳ Round 0 để bộ Round 0 giữ đúng số mẻ của sheet.
 */
export function batchMadeShare(days: number, daysR0: number): number {
  const a = COEFFS.batchMadeRate.value, f = (d: number) => 1 - Math.exp(-a * (d / ROUND.daysPerWeek) ** COEFFS.batchMadeExp.value);
  return a > 0 ? f(days) / f(daysR0) : 1;
}

interface Core {
  lines: LineResult[];
  mixers: MixerResult[];
  risk: Record<ComponentKey, ComponentRisk>;
  componentAvailability: Record<ComponentKey, number>;
  availabilitySingle: Partial<Record<ComponentKey, number>>;
  production: SkuProduction[];
  line: OpsResults['line'];
  mixer: OpsResults['mixer'];
  flows: ComponentFlow[];
  sup: Record<ComponentKey, ActiveSupplier>;
  rmMeanHours: { receiving: number; inspection: number; issuing: number }; // giờ/tuần
  fgMeanHours: { inbound: number; picking: number; scrap: number };
  rmTheory: Record<ComponentKey, number>; // tồn TB lý thuyết (đv)
  fgTheory: Record<SkuKey, number>;
  rmLot: Record<ComponentKey, number>; // cỡ đơn (đv)
  fgBatch: Record<SkuKey, number>; // cỡ mẻ (đv)
  rmLotPallets: number; // cỡ lô nhận hàng điển hình (pallet)
  fgBatchPallets: number; // cỡ mẻ nhập kho TP điển hình (pallet)
  tankIssuesPerRound: number;
  rmLinesPerWeek: number;
  rmPalletsInPerWeek: number;
  /** Nhận hàng từng NL: chuyến NCC chính / tuần (sau phần NCC phụ), đơn NCC phụ / tuần, đv và pallet mỗi đơn NCC phụ */
  rmIn: { f: ComponentFlow; perWeek: number; secPerWeek: number; secUnits: number; secPallets: number }[];
  fgPalletsInPerWeek: number;
  /** pallet hủy / tuần = nhu cầu × tỷ lệ hủy ÷ số cái mỗi pallet */
  fgScrapPalletsPerWeek: number;
  fgLinesPerWeek: number;
}

/** Tổng các dây chuyền (giờ cộng dồn). 1 dây chuyền → đúng số của dây chuyền đó (baseline không đổi). */
function aggregateLine(lines: LineResult[], extra: { sigmaHours: number; avgChangeoverH: number }[], planAdherence: number): OpsResults['line'] {
  const sum = (f: (l: LineResult) => number) => lines.reduce((s, l) => s + f(l), 0);
  const one = lines.length === 1;
  const co = sum((l) => l.changeoversPerWeek);
  const needHours = sum((l) => l.needHours);
  // Phần năng lực chung: gia quyền theo giờ chạy; không dây chuyền nào chạy → dây chuyền chính
  const w = sum((l) => l.run);
  return {
    name: lines.map((l) => l.name).join(' + '),
    speedLph: lines[0].speedLph,
    regularHours: sum((l) => l.regularHours),
    run: sum((l) => l.run), changeover: sum((l) => l.changeover), breakdown: sum((l) => l.breakdown), maintenance: sum((l) => l.maintenance),
    unused: sum((l) => l.unused), overtime: sum((l) => l.overtime), outsourced: sum((l) => l.outsourced),
    needHours,
    sigmaHours: one ? extra[0].sigmaHours : Math.sqrt(extra.reduce((s, x) => s + x.sigmaHours ** 2, 0)),
    changeoversPerWeek: co,
    avgChangeoverH: one ? extra[0].avgChangeoverH : co > 0 ? sum((l) => l.changeover) / co : 0,
    capacityAdherence: one ? lines[0].capacityAdherence : w > 0 ? sum((l) => l.capacityAdherence * l.run) / w : lines[0].capacityAdherence,
    planAdherence,
    startupLossEur: sum((l) => l.startupLossEur),
    freeHours: sum((l) => BOTTLING.maxHoursPerWeek - l.needHours),
    bottleneck: lines.some((l) => l.bottleneck),
  };
}

/** Tổng các máy trộn. 1 máy → đúng số của máy đó. */
function aggregateMixer(mixers: MixerResult[]): OpsResults['mixer'] {
  const sum = (f: (m: MixerResult) => number) => mixers.reduce((s, m) => s + f(m), 0);
  const lots = sum((m) => m.lotsPerWeek), mix = sum((m) => m.mixHours), clean = sum((m) => m.cleanHours);
  return {
    name: mixers.map((m) => m.name).join(' + '),
    lotsPerWeek: lots,
    avgLotL: lots > 0 ? sum((m) => m.avgLotL * m.lotsPerWeek) / lots : 0,
    mixHours: mix, cleanHours: clean,
    cleaningShare: mix + clean > 0 ? clean / (mix + clean) : 0,
    utilization: Math.max(...mixers.map((m) => m.utilization)),
    excessLitersPerWeek: sum((m) => m.excessLitersPerWeek),
    bottleneck: mixers.some((m) => m.bottleneck),
  };
}

/** `baseShort`: tỷ lệ thiếu NL của baseline (bỏ trống khi đang tính chính baseline → availability = số R0). */
function opsCore(inputs: Inputs, data: Round0Data, cal: Calibration, est: Est, baseShort?: Record<ComponentKey, number>, prodMult?: Partial<Record<SkuKey, number>>, obsoleteRatio?: Partial<Record<SkuKey, number>>, fcRatio?: Partial<Record<ComponentKey, number>>): Core {
  const o = inputs.ops;
  const lineR0 = data.ops.lines.find((l) => l.name === data.ops.decisions.bottlingLine)!;
  const demand = demandBySku(data, inputs); // R0 × promotion × category management (ô Sales)
  const unitCost = unitCostBySku(data);
  // Tỷ lệ hủy hàng (giờ soạn hủy hàng kho TP): R0, hoặc R0 × (obsolete ước lượng ÷ R0) ở vòng 2 của simulate.ts
  // (phản biện Antigravity B6: trước đây giữ obsolete R0 dù obsolete kịch bản đã đổi).
  const obsoleteR0 = obsoleteBySku(data);
  const obsolete = Object.fromEntries(SKUS.map((s) => [s, obsoleteR0[s] * (obsoleteRatio?.[s] ?? 1)])) as Record<SkuKey, number>;
  const prodOf = (s: SkuKey) => data.products.find((p) => p.key === s)!;
  // Round 2: tới 3 dây chuyền + 3 máy trộn, mỗi SKU gán 1 máy (src/model/machines.ts). R0, R1: 1 dây chuyền + 1 máy → đúng cách cũ.
  const settings = lineSettings(o, data);
  const lineSpec = (name: string) => data.ops.lines.find((l) => l.name === name) ?? data.ops.lines[0];
  const mixerSpec = (name: string) => data.ops.mixers.find((m) => m.name === name) ?? data.ops.mixers[0];
  const speedOf = (ls: LineSetting) => lineSpec(ls.name).speedLph * (ls.increaseSpeed ? 1 + BOTTLING.speedIncrease : 1);
  const settingOf = (sku: SkuKey) => settings.find((x) => x.name === lineOfSku(o, sku, data)) ?? settings[0];
  // Vòng chính thức (26/12, ASSUMPTIONS 71): sản lượng từng mã = nhu cầu × (1 + hủy của chính mã + phần dùng thêm) + hao khởi động; hủy đã nằm trong công thức nên không dùng prodMult
  const law = cal.extraUse;
  const prodUnitsOf = (sku: SkuKey) => (law ? demand[sku] * (1 + obsolete[sku] + law[prodOf(sku).packaging]) : demand[sku] * cal.prodFactor * (prodMult?.[sku] ?? 1));
  // SKU chạy một mình trên dây chuyền → không changeover, không start-up loss [ước lượng: luật game tính start-up loss "sau mỗi changeover"]
  const activeOn = (name: string) => SKUS.filter((s) => settingOf(s).name === name && prodUnitsOf(s) > 0).length;

  // ---------- Kế hoạch sản xuất & máy trộn ----------
  const lotsVary = !!data.slAnchorR2 && COEFFS.mixerLotsVary.value > 0;
  const production: SkuProduction[] = SKUS.map((sku) => {
    const p = prodOf(sku);
    const ls = settingOf(sku), line = lineSpec(ls.name), speed = speedOf(ls);
    const mixer = mixerSpec(mixerOfSku(o, sku, data));
    const P = Math.max(1, Math.round(inputs.sc.products[sku].productionIntervalDays));
    // prodMult: sản xuất bù hàng hủy (obsolete khác R0) — tính ở simulate.ts sau vòng SC đầu
    let prodUnits = prodUnitsOf(sku);
    // Category management bỏ SKU với mọi khách → nhu cầu 0 → không sản xuất (game: "dòng SKU biến mất")
    const active = prodUnits > 0;
    let batchesPerWeek = active ? (ROUND.daysPerWeek / P) * (data.slAnchorR2 ? batchMadeShare(P, data.supplyChain.products.find((x) => x.sku === sku)!.productionIntervalDays) : 1) : 0;
    const goodUnits = prodUnits, lostUnitsPerChangeover = activeOn(ls.name) > 1 ? startupUnits(line, speed, p.litersPerUnit) : 0;
    if (law) prodUnits += batchesPerWeek * lostUnitsPerChangeover;
    let prodLiters = prodUnits * p.litersPerUnit;
    let batchLiters = active ? prodLiters / batchesPerWeek : 0;
    const lots = active ? Math.max(1, Math.ceil(batchLiters / mixer.maxBatchL - 1e-9)) : 0;
    const lotL = active ? Math.max(mixer.minBatchL, batchLiters / lots) : 0;
    let excess = lots * lotL - batchLiters;
    // Vòng chính thức (24/12, ASSUMPTIONS 68): lít dư vì mẻ tối thiểu nằm lại trong tồn và lần sau làm ít đi (mentor: "interval thực tế ≥ chọn"),
    // không phải tiêu thụ thêm nguyên liệu mỗi mẻ → chu kỳ thật dài ra, sản lượng không đổi
    const stretched = !!data.slAnchorR2 && COEFFS.mixerSurplusToStock.value >= 0.5 && excess > 1e-6;
    if (stretched) {
      batchLiters = lots * lotL; excess = 0;
      if (law) { // ít mẻ hơn thì hao khởi động cũng ít hơn: giải thẳng số mẻ
        batchesPerWeek = (goodUnits * p.litersPerUnit) / Math.max(1e-9, batchLiters - lostUnitsPerChangeover * p.litersPerUnit);
        prodUnits = goodUnits + batchesPerWeek * lostUnitsPerChangeover; prodLiters = prodUnits * p.litersPerUnit;
      } else batchesPerWeek = prodLiters / batchLiters;
    }
    return {
      sku, demandUnits: demand[sku], prodUnits, prodLiters, intervalDays: P, batchesPerWeek, batchLiters,
      mixerLotsPerBatch: lots, mixerLotL: lotL, excessLitersPerBatch: excess,
      mixerLotsAvg: active && lotsVary ? expectedLots(batchLiters, mixer.maxBatchL, COEFFS.mixerLotsVary.value) : lots,
      availability: cal.skuAvailability[sku], adherence: 0,
      startupLossEur: active ? (stretched || law || batchesPerWeek !== ROUND.daysPerWeek / P ? batchesPerWeek * ROUND.weeks : ROUND.days / P) * lostUnitsPerChangeover * unitCost[sku] : 0,
      line: ls.name, mixer: mixer.name, capacityAdherence: 0,
    };
  });

  // ---------- Dây chuyền (từng dây chuyền) ----------
  const sup = Object.fromEntries(COMPONENTS.map((c) => [c, activeSupplier(inputs, data, c)])) as Record<ComponentKey, ActiveSupplier>;
  const r0Quality = (c: ComponentKey) => data.purchasing.contracts.find((s) => s.component === c)!.quality;
  const qR0 = qualityFactor(data, production, { Pack: r0Quality('Pack'), PET: r0Quality('PET') }, { Pack: data.ops.decisions.rmInspection.Pack, PET: data.ops.decisions.rmInspection.PET }, est);
  const pm = BOTTLING.pm[o.preventiveMaintenance];
  const lineExtra: { sigmaHours: number; avgChangeoverH: number }[] = [];
  const lines: LineResult[] = settings.map((ls) => {
    const line = lineSpec(ls.name), speed = speedOf(ls);
    const prods = production.filter((p) => p.line === ls.name);
    const act = prods.filter((p) => p.batchesPerWeek > 0);
    const changeoversPerWeek = act.length > 1 ? act.reduce((s, p) => s + p.batchesPerWeek, 0) : 0;
    // Size changeover chỉ có khi dây chuyền chạy cả 1L và PET (tool game: chia 1L / PET ra 2 dây chuyền → size changeover = 0)
    const twoSizes = new Set(act.map((p) => prodOf(p.sku).packaging)).size > 1, sizeShare = twoSizes ? cal.sizeShare : 0;
    const avgChangeoverH = (twoSizes && cal.changeoverShare !== null ? cal.changeoverShare * (line.formulaChangeoverH + line.sizeChangeoverH) : sizeShare * line.sizeChangeoverH + (1 - sizeShare) * line.formulaChangeoverH) * (ls.smed ? 1 - BOTTLING.smedChangeoverReduction : 1);
    const litersPerWeek = prods.reduce((s, p) => s + p.prodLiters + p.excessLitersPerBatch * p.batchesPerWeek, 0);
    // Theo luật sản lượng mới, hao khởi động đã nằm trong lít sản xuất nên không cộng giờ lần nữa (đúng giờ chạy của game ở cả 7 vòng)
    const run = litersPerWeek / speed + (law ? 0 : changeoversPerWeek * line.startupLoss * BOTTLING.startupLossHours);
    const changeover = changeoversPerWeek * avgChangeoverH;
    const qNow = qualityFactor(data, prods, { Pack: sup.Pack.quality, PET: sup.PET.quality }, { Pack: o.rmInspection.Pack, PET: o.rmInspection.PET }, est);
    const tol = est.toleranceMult[line.tolerance] ?? 1, tol0 = est.toleranceMult[lineR0.tolerance] ?? 1;
    // 26/12 (vòng chính thức, ASSUMPTIONS 71): dây chuyền Narrow chỉ kén bao bì KÉM; bao bì High (hệ số 1) thì không hỏng thêm
    const qTol = data.slAnchorR2 && COEFFS.toleranceQualityOnly.value >= 0.5 ? (1 + Math.max(0, qNow - 1) * tol) / (1 + Math.max(0, qR0 - 1) * tol0) : (qR0 > 0 ? qNow / qR0 : 1) * (tol / tol0);
    const breakdown = run * cal.breakdownPerRunHour * qTol * (1 - pm.breakdownReduction) * (o.breakdownTraining ? 1 - BOTTLING.trainingRepairReduction : 1) * (cal.played?.breakdownK ?? 1);
    const maintenance = pm.hoursPerWeek; // luật: giờ PM / tuần / dây chuyền
    const needHours = run + changeover + breakdown + maintenance;
    const C = BOTTLING.shiftHours[ls.shifts] ?? BOTTLING.shiftHours[2];
    const sigmaHours = cal.loadCv * needHours;
    const unused = expectedBelow(needHours, sigmaHours, C);
    const outsourced = expectedAbove(needHours, sigmaHours, BOTTLING.maxHoursPerWeek);
    const overtime = Math.max(0, expectedAbove(needHours, sigmaHours, C) - outsourced);
    // Giờ PM đã nằm trong needHours (→ overtime). Có tính PM như "gián đoạn" giống hỏng đột xuất không: COEFFS (mặc định 0)
    const pmDisruption = COEFFS.maintenanceDisruptionWeight.value * maintenance;
    const otDisruption = COEFFS.overtimeDisruptionWeight.value * (overtime + outsourced);
    // Vòng chính thức (24/12, ASSUMPTIONS 69.12): chỉ overtime + thuê ngoài làm lỡ kế hoạch, đúng lời Info Center; hỏng máy và đổi mã chỉ hại khi làm thiếu giờ
    const otLaw = !!data.slAnchorR2 && COEFFS.adherenceOvertimeLaw.value >= 0.5;
    const capacityAdherence = Math.min(1, Math.max(0, otLaw ? cal.adherenceCap * (1 - (overtime + outsourced) / C) : 1 - cal.adherenceK * (breakdown + COEFFS.changeoverDisruptionWeight.value * changeover + pmDisruption + otDisruption) / (C + overtime)));
    lineExtra.push({ sigmaHours, avgChangeoverH });
    return {
      name: ls.name, skus: prods.map((p) => p.sku), shifts: ls.shifts, smed: ls.smed, increaseSpeed: ls.increaseSpeed, workersPerShift: line.workersPerShift,
      speedLph: speed, regularHours: C, run, changeover, breakdown, maintenance, unused, overtime, outsourced, needHours, changeoversPerWeek,
      capacityAdherence, planAdherence: capacityAdherence, startupLossEur: prods.reduce((s, p) => s + p.startupLossEur, 0),
      bottleneck: outsourced > OUTSOURCED_ALERT_H || overtime > 0.1 * C,
    };
  });
  // Availability NL theo quyết định SC (safety stock, lot size), NCC (lead time, reliability), intake time. Baseline = đúng số game (Vitamin C 84,3%…).
  // Neo LAI (người dùng chọn 26/11):
  //  - thiếu GIẢM (tốt lên): thiếu mới = thiếu R0 × (tỷ lệ thiếu mô hình mới ÷ baseline) → không còn trần cứng (bản cũ cộng r0 − Δ nên Vitamin C kẹt 89,0%);
  //  - thiếu TĂNG (xấu đi): thiếu mới = thiếu R0 + (mô hình mới − baseline) → không "nổ" khi baseline mô hình gần như không thiếu
  //    (Orange: thiếu mô hình 0,005% vs R0 0,7% → tỷ lệ ×97 cho availability 32%), và NL có R0 = 100% (Mango) vẫn giảm được.
  const flows = componentFlows(inputs, data, cal, production, est);
  const risk = componentRisk(inputs, data, cal, production, flows, sup, secondarySuppliers(inputs, data));
  const componentAvailability = {} as Record<ComponentKey, number>;
  // R2 dual sourcing: availability nếu CHỈ 1 NCC (cùng cách neo) — để so trên web
  const availabilitySingle: Partial<Record<ComponentKey, number>> = {};
  for (const c of COMPONENTS) {
    const r0 = data.supplyChain.componentStock.find((x) => x.component === c)!.availability;
    const anchorAvail = (sr: number) => {
      let a = r0;
      if (baseShort) {
        const bs = baseShort[c];
        if (Math.abs(sr - bs) <= 1e-15) a = r0;
        else if (sr < bs && bs > 1e-12) a = 1 - (1 - r0) * (sr / bs); // tốt lên: tỷ lệ
        else a = r0 - (sr - bs); // xấu đi: cộng thêm
      }
      return Math.min(1, Math.max(0, a));
    };
    componentAvailability[c] = anchorAvail(risk[c].shortRate);
    const dual = risk[c].dual;
    if (dual) availabilitySingle[c] = anchorAvail(dual.shortRateSingle);
  }
  for (const p of production) {
    const prod = data.products.find((x) => x.key === p.sku)!;
    p.availability = COMPONENTS.filter((c) => prod.bom[c] > 0).reduce((acc, c) => acc * componentAvailability[c], 1);
    p.capacityAdherence = lines.find((l) => l.name === p.line)!.capacityAdherence;
    p.adherence = p.capacityAdherence * p.availability;
  }
  const weighted = (ps: SkuProduction[], dflt: number) => {
    const w = ps.reduce((s, p) => s + p.batchesPerWeek, 0);
    return w > 0 ? ps.reduce((s, p) => s + p.adherence * p.batchesPerWeek, 0) / w : dflt;
  };
  for (const l of lines) l.planAdherence = weighted(production.filter((p) => p.line === l.name), l.capacityAdherence);
  const planAdherence = weighted(production, lines[0].capacityAdherence);

  // ---------- Máy trộn (từng máy) ----------
  const mixers: MixerResult[] = mixerNames(o, data).map((name) => {
    const mixer = mixerSpec(name);
    const act = production.filter((p) => p.mixer === name && p.batchesPerWeek > 0);
    const lotsPerWeek = act.reduce((s, p) => s + p.mixerLotsAvg * p.batchesPerWeek, 0);
    const avgLotL = lotsPerWeek > 0 ? act.reduce((s, p) => s + p.mixerLotsPerBatch * p.batchesPerWeek * p.mixerLotL, 0) / lotsPerWeek : 0;
    const mixHours = lotsPerWeek * mixer.mixHoursPerBatch;
    // Rửa máy mỗi lần đổi SKU trên máy trộn (1 SKU một mình → không rửa) [ước lượng như dây chuyền]
    const cleanHours = (act.length > 1 ? act.reduce((s, p) => s + p.batchesPerWeek, 0) : 0) * mixer.cleanHours;
    // Giờ máy trộn chạy được = giờ ca + overtime của dây chuyền nó cấp (nhiều dây chuyền → lớn nhất) [ước lượng]
    const served = lines.filter((l) => act.some((p) => p.line === l.name));
    const hours = Math.max(...(served.length ? served : [lines[0]]).map((l) => l.regularHours + l.overtime));
    const utilization = hours > 0 ? (mixHours + cleanHours) / hours : 0;
    return {
      name, skus: production.filter((p) => p.mixer === name).map((p) => p.sku), lotsPerWeek, avgLotL, mixHours, cleanHours, utilization,
      excessLitersPerWeek: act.reduce((s, p) => s + p.excessLitersPerBatch * p.batchesPerWeek, 0), bottleneck: utilization > 1,
    };
  });

  // ---------- Dòng NL & giờ công TB theo định mức ----------
  const rmMeanHours = { receiving: 0, inspection: 0, issuing: 0 };
  const rmTheory = {} as Record<ComponentKey, number>;
  const rmLot = {} as Record<ComponentKey, number>;
  // R2 dual sourcing [ước lượng]: đơn NCC phụ (1 tuần nhu cầu kế hoạch) là 1 dòng nhận hàng nữa; NCC chính giao ít chuyến hơn theo
  // phần lượng NCC phụ (dualShare, cùng số với Purchasing). Pallet nhận tổng gần như không đổi (cùng lượng mua). Antigravity R2 #6.
  const rmIn = flows.map((f) => {
    const sec = risk[f.key].dual?.ordersPerRound ?? 0;
    const share = dualShare(sec, fcRatio?.[f.key] ?? 1);
    const secUnits = sec > 0 ? (f.purchasedPerWeek * ROUND.weeks * share) / sec : 0; // đv mỗi đơn NCC phụ
    const secPallets = f.orderUnits > 0 ? f.palletsPerDelivery * (secUnits / f.orderUnits) : 0;
    return { f, perWeek: (f.deliveriesPerRound * (1 - share)) / ROUND.weeks, secPerWeek: sec / ROUND.weeks, secUnits, secPallets };
  });
  for (const { f, perWeek, secPerWeek, secPallets } of rmIn) {
    rmMeanHours.receiving += perWeek * (RM_NORMS.receiveHoursPerLine + f.palletsPerDelivery * RM_NORMS.receiveHoursPerPallet)
      + secPerWeek * (RM_NORMS.receiveHoursPerLine + secPallets * RM_NORMS.receiveHoursPerPallet);
    rmMeanHours.inspection += o.rmInspection[f.key] ? (perWeek + secPerWeek) * RM_NORMS.inspectionHoursPerLine : 0;
    // 22/12: NCC giao trễ → tồn TB thấp hơn SS + ½ lô: × (1 − k × (1 − reliability thực)). 20 điểm (4 round × 5 NL): sai số 0,58 → 0,29 tuần (ASSUMPTIONS 63)
    rmTheory[f.key] = f.avgStockUnits * Math.max(0, 1 - COEFFS.rmStockLateShortfall.value * (1 - risk[f.key].reliability)) * (cal.played?.rmStockK[f.key] ?? 1);
    rmLot[f.key] = f.orderUnits;
  }
  let tankIssuesPerRound = 0;
  const fgMeanHours = { inbound: 0, picking: 0, scrap: 0 };
  const fgTheory = {} as Record<SkuKey, number>;
  const fgBatch = {} as Record<SkuKey, number>;
  const batchItems: { size: number; perWeek: number }[] = [];
  for (const p of production) {
    const prod = prodOf(p.sku);
    const batchUnits = p.batchesPerWeek > 0 ? p.prodUnits / p.batchesPerWeek + p.excessLitersPerBatch / prod.litersPerUnit : 0;
    for (const c of COMPONENTS) {
      if (prod.bom[c] <= 0) continue;
      const comp = data.components.find((x) => x.key === c)!;
      const units = prod.bom[c] * batchUnits * p.batchesPerWeek; // /tuần
      const tu = sup[c].tradeUnit.toLowerCase();
      if (comp.unitsPerPallet) rmMeanHours.issuing += (units / comp.unitsPerPallet) * RM_NORMS.issueHoursPerPallet;
      else if (tu.includes('tank')) { const t = units / comp.liquidUnits!.tank; rmMeanHours.issuing += t * RM_NORMS.issueHoursPerTank; tankIssuesPerRound += t * ROUND.weeks; }
      else if (tu.includes('ibc')) rmMeanHours.issuing += (units / comp.liquidUnits!.ibc / est.ibcPerPallet) * RM_NORMS.issueHoursPerPallet;
      else rmMeanHours.issuing += (units / comp.liquidUnits!.drum / drumsPerPalletOf(data, est)) * RM_NORMS.issueHoursPerPallet;
    }
    const batchPallets = batchUnits / prod.unitsPerPallet;
    batchItems.push({ size: batchPallets, perWeek: p.batchesPerWeek });
    fgMeanHours.inbound += batchPallets * FG_NORMS.inboundHoursPerPallet * p.batchesPerWeek;
    fgMeanHours.scrap += ((obsolete[p.sku] * p.prodUnits) / prod.unitsPerPallet) * FG_NORMS.overflowOrScrapHoursPerPallet;
    // Tồn TP thực tế ≈ lý thuyết × k_SKU × plan adherence SKU (R0 + R1: (thực ÷ lý thuyết) ÷ adherence gần như không đổi từng SKU — ROUND1_BACKTEST.md 5.1)
    fgTheory[p.sku] = fgTheoryUnits(inputs, p.sku, p.demandUnits) * p.adherence;
    fgBatch[p.sku] = batchUnits;
  }
  const picking = customerPicking(data, inputs);
  for (const cu of picking) {
    const L = cu.orderLinesPerWeek;
    let h = L * FG_NORMS.pickHoursPerLine;
    if (cu.pickUnit === 'pallet') h += cu.palletsPerWeek * FG_NORMS.pickHoursPerPalletOrLayer;
    else {
      h += Math.max(0, cu.palletsPerWeek - est.pickRemainderPallet * L) * FG_NORMS.pickHoursPerPalletOrLayer;
      h += cu.pickUnit === 'layer'
        ? L * est.pickRemainderPallet * cu.layersPerPallet * FG_NORMS.pickHoursPerPalletOrLayer
        // 26/12 (vòng chính thức): nửa pallet lẻ soạn theo LỚP trước, chỉ phần lẻ dưới một lớp (TB nửa lớp) mới soạn từng thùng
        : data.slAnchorR2 && COEFFS.pickLayersFirst.value >= 0.5 && cu.layersPerPallet > 0
          ? L * (Math.max(0, est.pickRemainderPallet * cu.layersPerPallet - 0.5) * FG_NORMS.pickHoursPerPalletOrLayer + (0.5 * cu.casesPerPallet / cu.layersPerPallet) * FG_NORMS.pickHoursPerCase)
          : L * est.pickRemainderPallet * cu.casesPerPallet * FG_NORMS.pickHoursPerCase;
    }
    fgMeanHours.picking += h;
  }

  return {
    risk,
    componentAvailability,
    availabilitySingle,
    production,
    line: aggregateLine(lines, lineExtra, planAdherence),
    mixer: aggregateMixer(mixers),
    lines,
    mixers,
    flows,
    sup,
    rmMeanHours,
    fgMeanHours,
    rmTheory,
    fgTheory,
    rmLot,
    fgBatch,
    rmLotPallets: selfWeighted(rmIn.flatMap((x) => [{ size: x.f.palletsPerDelivery, perWeek: x.perWeek }, { size: x.secPallets, perWeek: x.secPerWeek }]).filter((x) => x.size > 0 && x.perWeek > 0)),
    fgBatchPallets: selfWeighted(batchItems),
    tankIssuesPerRound,
    rmLinesPerWeek: rmIn.reduce((s, x) => s + x.perWeek + x.secPerWeek, 0),
    rmPalletsInPerWeek: rmIn.reduce((s, x) => s + x.f.palletsPerDelivery * x.perWeek + x.secPallets * x.secPerWeek, 0),
    rmIn,
    fgPalletsInPerWeek: production.reduce((s, p) => s + p.prodUnits / prodOf(p.sku).unitsPerPallet, 0),
    fgScrapPalletsPerWeek: production.reduce((s, p) => s + (p.demandUnits * obsolete[p.sku]) / prodOf(p.sku).unitsPerPallet, 0),
    fgLinesPerWeek: picking.reduce((s, c) => s + c.orderLinesPerWeek, 0),
  };
}

// ======================= Lớp theo ngày (replay tab 11) =======================

interface Daily {
  rmPallets: number[];
  tanks: number[];
  fgPallets: number[];
  rmOverflowMoves: number; // giờ/tuần
  fgOverflowMoves: number;
}

/** Tồn theo ngày: mức TB mô hình + dao động R0 × (cỡ lô mới / cỡ lô baseline). */
function stockDaily(inputs: Inputs, data: Round0Data, cal: Calibration, est: Est, core: Core, base: Core | null): Daily {
  const rmPallets = new Array<number>(D).fill(0);
  const tanks = new Array<number>(D).fill(0);
  const fgPallets = new Array<number>(D).fill(0);
  const kRm = cal.played?.rmPalletK ?? 1, kFg = cal.played?.fgPalletK ?? 1;
  for (const c of COMPONENTS) {
    const series = cal.replay.rmUnits[c];
    const m0 = mean(series);
    const M = base ? (base.rmTheory[c] > 0 ? core.rmTheory[c] * (m0 / base.rmTheory[c]) : 0) : m0;
    const s = (base && base.rmLot[c] > 0 ? Math.pow(core.rmLot[c] / base.rmLot[c], COEFFS.rmLotDispersionExp.value) : 1) * (cal.played?.rmPalletAmp ?? 1);
    const comp = data.components.find((x) => x.key === c)!;
    const tu = core.sup[c].tradeUnit.toLowerCase();
    for (let d = 0; d < D; d++) {
      const level = Math.max(0, M + (series[d] - m0) * s);
      if (comp.unitsPerPallet) rmPallets[d] += (level / comp.unitsPerPallet) * kRm;
      else if (tu.includes('tank')) tanks[d] += Math.ceil(level / comp.liquidUnits!.tank - 1e-9);
      else if (tu.includes('ibc')) rmPallets[d] += (Math.ceil(level / comp.liquidUnits!.ibc - 1e-9) / est.ibcPerPallet) * kRm;
      else rmPallets[d] += (Math.ceil(level / comp.liquidUnits!.drum - 1e-9) / drumsPerPalletOf(data, est)) * kRm;
    }
  }
  for (const sku of SKUS) {
    const series = cal.replay.fgUnits[sku];
    const m0 = mean(series);
    const M = base ? core.fgTheory[sku] * (m0 / base.fgTheory[sku]) : m0;
    const s = (base ? Math.pow(core.fgBatch[sku] / base.fgBatch[sku], COEFFS.fgBatchDispersionExp.value) : 1) * (cal.played?.fgPalletAmp ?? 1);
    const upp = data.products.find((p) => p.key === sku)!.unitsPerPallet;
    for (let d = 0; d < D; d++) fgPallets[d] += (Math.max(0, M + (series[d] - m0) * s) / upp) * kFg;
  }
  const moves = (pallets: number[], cap: number, back = false) => {
    let h = 0;
    for (let d = 1; d < D; d++) { const x = Math.max(0, pallets[d] - cap) - Math.max(0, pallets[d - 1] - cap); h += back ? Math.abs(x) : Math.max(0, x); }
    return (h * est.overflowMovesPerPallet * RM_NORMS.overflowMoveHoursPerPallet / D) * ROUND.daysPerWeek;
  };
  // 26/12 (vòng chính thức, ASSUMPTIONS 74): pallet thành phẩm tràn phải chuyển ra chỗ thuê RỒI chuyển về, mỗi lượt 6 phút. Đếm trên đường tồn thật từng ngày thì
  // giờ kho đúng cả ba vòng tự làm: 133,9 / 113,5 / 124,7 so với game 144 / 115 / 124 (chưa kể soạn lẻ Box, Layer ở Round 0 và Round 1)
  const back = !!data.slAnchorR2 && COEFFS.fgOverflowReturnMove.value >= 0.5;
  return {
    rmPallets, tanks, fgPallets,
    rmOverflowMoves: moves(rmPallets, inputs.ops.rmPalletLocations) * (cal.played?.rmMovesK ?? 1),
    fgOverflowMoves: moves(fgPallets, inputs.ops.fgPalletLocations, back) * (cal.played?.fgMovesK ?? 1),
  };
}

/**
 * Giờ công theo ngày: 4 giờ cố định + [giờ biến đổi TB mô hình + dao động R0 × a].
 * a = Σ phần giờ (mô hình) × hệ số hình dạng / Σ phần giờ (baseline). Hệ số hình dạng:
 * nhận hàng ∝ cỡ lô NL × (intake R0 / intake)^mũ; nhập/cấp theo mẻ ∝ cỡ mẻ; còn lại = 1.
 */
/**
 * Giờ công theo ngày = giờ cố định + max(0, TB mới + dao động ngày R0 × a). a = Σ(giờ mới phần i × độ co dao động i) ÷ Σ giờ R0:
 * giả định dao động R0 chia cho các phần theo tỷ lệ giờ TB. `amplitudeWeight` w: a_dùng = 1 − w × (1 − a) — w = 1 cách hiện tại,
 * w = 0 dao động giữ nguyên R0 (biến thể kiểm "giờ kho TP", phản biện Antigravity B2; COEFFS.fgDailyAmplitudeWeight).
 */
function hoursDaily(r0Hours: number[], fixedPerDay: number, parts: { now: number; base: number; shape: number }[], amplitudeWeight = 1, amp = 1): number[] {
  const v0 = r0Hours.map((h) => h - fixedPerDay);
  const m0 = mean(v0);
  const vNow = parts.reduce((s, p) => s + p.now, 0) / ROUND.daysPerWeek;
  const baseSum = parts.reduce((s, p) => s + p.base, 0);
  const aModel = baseSum > 0 ? parts.reduce((s, p) => s + p.now * p.shape, 0) / baseSum : 1;
  const a = (1 - amplitudeWeight * (1 - aModel)) * amp;
  return v0.map((v) => fixedPerDay + Math.max(0, vNow + (v - m0) * a));
}

function warehouse(capacity: number, fte: number, pallets: number[], hours: number[], breakdown: Record<string, number>, palletsInPerWeek: number, orderLinesPerWeek: number, cal: Calibration, est: Est): WarehouseResult {
  const overflow = pallets.map((p) => Math.max(0, p - capacity));
  const avgPallets = mean(pallets);
  const avgOverflow = mean(overflow);
  const fixedPerDay = (fte * WAREHOUSE.fteHoursPerWeek) / ROUND.daysPerWeek;
  const excessHours = hours.reduce((s, h) => s + Math.max(0, h - fixedPerDay), 0);
  const flexHours = excessHours * cal.flexProductivity;
  const totalHours = hours.reduce((s, h) => s + h, 0);
  const peakPallets = Math.max(...pallets);
  // Số chỗ tối ưu theo chi phí: €100/chỗ/round so với €3/pallet/ngày overflow (bước 10 chỗ)
  const locCost = (cap: number) => cap * WAREHOUSE.palletLocationPerYear * ROUND.annualToRound + pallets.reduce((s, p) => s + Math.max(0, p - cap), 0) * WAREHOUSE.overflowPerPalletDay;
  const top = Math.ceil(peakPallets / 10) * 10;
  let best = top, bestCost = locCost(top);
  for (let cap = 0; cap <= top; cap += 10) { const c = locCost(cap); if (c < bestCost - 1e-9) { best = cap; bestCost = c; } }
  return {
    capacity,
    avgPallets,
    peakPallets,
    // 0 pallet location (game cho 0–10.000): mọi pallet là overflow (overflowShare = 100%) → utilization 0, không Infinity (Antigravity R2 #7)
    utilization: capacity > 0 ? avgPallets / capacity : 0,
    avgOverflowPallets: avgOverflow,
    overflowShare: avgPallets > 0 ? avgOverflow / avgPallets : 0,
    overflowCost: overflow.reduce((s, x) => s + x, 0) * WAREHOUSE.overflowPerPalletDay,
    hoursPerWeek: (totalHours / D) * ROUND.daysPerWeek,
    hoursBreakdown: breakdown,
    fixedHoursPerWeek: fte * WAREHOUSE.fteHoursPerWeek,
    excessHours,
    flexHours,
    flexCost: flexHours * WAREHOUSE.flexPerHour,
    flexShare: totalHours > 0 ? excessHours / totalHours : 0,
    flexWarn: totalHours > 0 && excessHours / totalHours > est.flexWarnShare,
    peakDayHours: Math.max(...hours),
    daysAboveFixed: hours.filter((h) => h > fixedPerDay + 1e-9).length,
    daysOverCapacity: pallets.filter((p) => p > capacity + 1e-9).length,
    recommendedCapacity: Math.ceil(peakPallets * (1 + est.capacityMargin) / 10) * 10,
    costOptimalCapacity: best,
    costAtOptimal: bestCost,
    palletsInPerWeek,
    orderLinesPerWeek,
    daily: { pallets, overflow, hours },
  };
}

/** Dòng chi phí thuê ngoài kho TP: hai dòng đúng như P&L Round 3 (chỗ chứa, xử lý) + phí năm MCC; cách cũ (outsourceFgPrepMinutes = 0) gộp một dòng. */
export function fgOutsourceCosts(x: OpsResults['fgOutsource']): CostLine[] {
  if (!x) return [];
  if (!x.split) return [{ id: 'fgOutsource', label: `Outsourcing finished goods warehouse (${x.type})`, group: 'warehouse', value: x.total, basis: 'estimate' }];
  return [
    { id: 'fgOutPallets', label: 'Outsourcing pallet locations', group: 'warehouse', value: x.storage, basis: 'rule' },
    { id: 'fgOutHandling', label: 'Outsourcing handling', group: 'warehouse', value: x.inbound + x.outbound + x.obsolete, basis: 'calibrated' },
    ...(x.fixedFee > 0 ? [{ id: 'fgOutFee', label: 'MCC (phí năm)', group: 'warehouse' as const, value: x.fixedFee, basis: 'rule' as const }] : []),
  ];
}

/** R3: kho TP thuê ngoài — giữ số pallet (để trả phí lưu), bỏ chỗ, tràn, giờ công của mình. */
export function outsourcedWarehouse(w: WarehouseResult): WarehouseResult {
  const D0 = w.daily.pallets.map(() => 0);
  return {
    ...w, capacity: 0, utilization: 0, avgOverflowPallets: 0, overflowShare: 0, overflowCost: 0, hoursPerWeek: 0,
    hoursBreakdown: Object.fromEntries(Object.keys(w.hoursBreakdown).map((k) => [k, 0])), fixedHoursPerWeek: 0, excessHours: 0, flexHours: 0,
    flexCost: 0, flexShare: 0, flexWarn: false, peakDayHours: 0, daysAboveFixed: 0, daysOverCapacity: 0, recommendedCapacity: 0, costOptimalCapacity: 0,
    costAtOptimal: 0, daily: { pallets: w.daily.pallets, overflow: D0, hours: D0 },
  };
}

// Baseline core được cache theo (data, cal, est) để co giãn dao động theo ngày
const baseCache = new WeakMap<Calibration, Map<Est, { core: Core; daily: Daily }>>();
function baselineCore(data: Round0Data, cal: Calibration, est: Est) {
  let m = baseCache.get(cal);
  if (!m) { m = new Map(); baseCache.set(cal, m); }
  let b = m.get(est);
  if (!b) {
    const bi = baselineInputs(data);
    const core = opsCore(bi, data, cal, est);
    b = { core, daily: stockDaily(bi, data, cal, est, core, null) };
    m.set(est, b);
  }
  return b;
}

/** fcRatio: forecast NL ÷ nhu cầu thật từng NL (results.forecast.components) — cỡ đơn NCC phụ = 1 tuần nhu cầu kế hoạch. Trống = 1. */
export function simulateOps(inputs: Inputs, data: Round0Data, cal: Calibration, est: Est, prodMult?: Partial<Record<SkuKey, number>>, obsoleteRatio?: Partial<Record<SkuKey, number>>, fcRatio?: Partial<Record<ComponentKey, number>>): OpsResults {
  const o = inputs.ops;
  const base = baselineCore(data, cal.played?.r0 ?? cal, est);
  const baseShort = Object.fromEntries(COMPONENTS.map((c) => [c, base.core.risk[c].shortRate])) as Record<ComponentKey, number>;
  // R3 tự thổi chai PET: 1 pallet / FTL chở nhiều preform hơn → kho NL, trade unit, chuyến hàng dùng dataW (tắt → = data)
  const dataW = storageData(inputs, data), inflate = inflateOn(inputs, data);
  const core = opsCore(inputs, dataW, cal, est, baseShort, prodMult, obsoleteRatio, fcRatio);
  // Bản hiệu chỉnh Round 1–3: tuần tồn = safety stock + ½ chu kỳ + phần cộng thêm của mã; quy về thang của bộ Round 0 (tuần tồn sheet) để mọi tỷ lệ phía sau dùng như cũ
  if (cal.played) for (const p of core.production) {
    const st = data.supplyChain.productStock.find((x) => x.sku === p.sku)!, d0 = base.core.production.find((x) => x.sku === p.sku)!.demandUnits;
    const weeks = Math.max(0, fgTheoryUnits(inputs, p.sku, 1) + cal.played.fgWeeksAdd[p.sku]);
    core.fgTheory[p.sku] = (base.core.fgTheory[p.sku] * weeks * p.demandUnits) / (st.stockWeeks * d0);
  }
  const daily = stockDaily(inputs, dataW, cal, est, core, base.core);

  const intakeShape = Math.pow(data.ops.decisions.intakeDays / Math.max(1, o.intakeDays), est.intakeSmoothingExp);
  const lotShape = base.core.rmLotPallets > 0 ? Math.pow(core.rmLotPallets / base.core.rmLotPallets, COEFFS.rmLotDispersionExp.value) : 1;
  const batchShape = base.core.fgBatchPallets > 0 ? core.fgBatchPallets / base.core.fgBatchPallets : 1;
  const rmH = core.rmMeanHours, rmB = base.core.rmMeanHours;
  const rmHours = hoursDaily(cal.replay.rmHours, RM_NORMS.fixedHoursPerDay, [
    { now: rmH.receiving + rmH.inspection, base: rmB.receiving + rmB.inspection, shape: lotShape * intakeShape },
    { now: rmH.issuing, base: rmB.issuing, shape: batchShape },
    { now: daily.rmOverflowMoves, base: base.daily.rmOverflowMoves, shape: 1 },
  ], 1, cal.played?.rmHoursAmp);
  const fgH = core.fgMeanHours, fgB = base.core.fgMeanHours;
  const fgHours = hoursDaily(cal.replay.fgHours, FG_NORMS.fixedHoursPerDay, [
    { now: fgH.inbound, base: fgB.inbound, shape: batchShape },
    { now: fgH.picking, base: fgB.picking, shape: 1 },
    { now: fgH.scrap, base: fgB.scrap, shape: 1 },
    { now: daily.fgOverflowMoves, base: base.daily.fgOverflowMoves, shape: 1 },
  ], COEFFS.fgDailyAmplitudeWeight.value, cal.played?.fgHoursAmp);

  const rm = warehouse(o.rmPalletLocations, o.rmFte, daily.rmPallets, rmHours,
    { fixed: RM_NORMS.fixedHoursPerDay * ROUND.daysPerWeek, receiving: rmH.receiving, inspection: rmH.inspection, issuing: rmH.issuing, overflowMoves: daily.rmOverflowMoves },
    core.rmPalletsInPerWeek, core.rmLinesPerWeek, cal, est);
  // R3 thuê ngoài kho TP: không có chỗ, người, tràn của mình; số pallet vẫn tính để trả phí lưu
  const out = outsourceTariff(inputs, data);
  const fgOwn = warehouse(o.fgPalletLocations, o.fgFte, daily.fgPallets, fgHours,
    { fixed: FG_NORMS.fixedHoursPerDay * ROUND.daysPerWeek, inbound: fgH.inbound, picking: fgH.picking, scrap: fgH.scrap, overflowMoves: daily.fgOverflowMoves },
    core.fgPalletsInPerWeek, core.fgLinesPerWeek, cal, est);
  const fg = out ? outsourcedWarehouse(fgOwn) : fgOwn;
  const fgOutsource = out ? outsourceFgCost(out, {
    avgPallets: fg.avgPallets, palletsIn: core.fgPalletsInPerWeek * ROUND.weeks, orderLines: core.fgLinesPerWeek * ROUND.weeks,
    lots: core.production.reduce((s, p) => s + p.batchesPerWeek, 0) * ROUND.weeks, palletsScrapped: core.fgScrapPalletsPerWeek * ROUND.weeks,
  }) : null;

  const tankDays = daily.tanks.reduce((s, x) => s + x, 0);
  const tankReceipts = core.rmIn.filter((x) => x.f.storage === 'tank').reduce((s, { f, perWeek, secPerWeek, secUnits }) => {
    const tank = data.components.find((x) => x.key === f.key)!.liquidUnits!.tank;
    return s + (perWeek * Math.ceil(f.orderUnits / tank - 1e-9) + secPerWeek * Math.ceil(secUnits / tank - 1e-9)) * ROUND.weeks;
  }, 0);
  const tankYard = {
    avgTanks: tankDays / D,
    peakTanks: Math.max(...daily.tanks),
    tankDays,
    receipts: tankReceipts,
    deliveries: core.tankIssuesPerRound,
    cost: tankDays * TANK_YARD.perTankDay + tankReceipts * TANK_YARD.perReceipt + core.tankIssuesPerRound * TANK_YARD.perDelivery,
  };

  // ---------- Chi phí (cả round) ----------
  // Nhiều dây chuyền / máy trộn (R2): phí năm, lương ca, SMED, speed theo TỪNG dây chuyền; phí máy trộn theo từng máy (luật game,
  // R2_Ops_decisions: ô số ca / SMED / speed nằm dưới từng dây chuyền). Training €400 / nhân viên cố định của mọi dây chuyền.
  const half = ROUND.annualToRound;
  const spec = (n: string) => data.ops.lines.find((l) => l.name === n) ?? data.ops.lines[0];
  const mspec = (n: string) => data.ops.mixers.find((m) => m.name === n) ?? data.ops.mixers[0];
  const sumL = (f: (l: (typeof core.lines)[number]) => number) => core.lines.reduce((s, l) => s + f(l), 0);
  const crewShifts = sumL((l) => l.workersPerShift * l.shifts);
  const flexRate = ROUND.weeks * WAREHOUSE.flexPerHour * cal.flexProductivity;
  const costs: CostLine[] = [
    { id: 'lineFixed', label: 'Bottling line fixed costs', group: 'production', value: sumL((l) => spec(l.name).annualFee) * half, basis: 'rule' },
    { id: 'linePerm', label: 'Permanent employees (bottling)', group: 'production', value: crewShifts * WAREHOUSE.ftePerYear * half, basis: 'rule' },
    { id: 'lineFlex', label: 'Flexible manpower (bottling)', group: 'production', value: sumL((l) => l.overtime * l.workersPerShift) * flexRate, basis: 'calibrated' },
    // Thuê ngoài = 2 × giá 1 giờ thời vụ dây chuyền (official R0: €547,87/giờ = 2 × €273 = 2 × 5 người × €42 × 1,30). Thiếu hệ số
    // năng suất thời vụ 1,30 (phản biện Antigravity B7d) — official được neo R0 nên không đổi; trial (R0 = 0 giờ) trước đây thiếu 1,3×.
    { id: 'lineOutsource', label: 'Thuê ngoài (> 168 giờ/tuần)', group: 'production', value: sumL((l) => l.outsourced * l.workersPerShift) * flexRate * BOTTLING.outsourcingCostMultiplier, basis: 'estimate' },
    { id: 'mixerFixed', label: 'Mixer fixed costs', group: 'production', value: core.mixers.reduce((s, m) => s + mspec(m.name).annualFee, 0) * half, basis: 'rule' },
    { id: 'mixerVar', label: 'Mixer variable costs', group: 'production', value: core.mixers.reduce((s, m) => s + (m.mixHours + m.cleanHours) * mspec(m.name).costPerRunHour, 0) * ROUND.weeks, basis: 'rule' },
    { id: 'smed', label: 'SMED action', group: 'production', value: core.lines.filter((l) => l.smed).length * BOTTLING.smedAnnual * half, basis: 'rule' },
    { id: 'speed', label: 'Increase speed', group: 'production', value: core.lines.filter((l) => l.increaseSpeed).length * BOTTLING.speedAnnual * half, basis: 'rule' },
    { id: 'training', label: 'Solve breakdowns training', group: 'production', value: o.breakdownTraining ? BOTTLING.trainingPerPerson * crewShifts : 0, basis: 'estimate' },
    ...(inflate ? [{ id: 'inflatePet', label: 'Inflate PET bottles', group: 'production' as const, value: inflate.feePerYear * half, basis: 'rule' as const }] : []),
    { id: 'rmPallets', label: 'Pallet locations raw materials warehouse', group: 'warehouse', value: o.rmPalletLocations * WAREHOUSE.palletLocationPerYear * half, basis: 'rule' },
    { id: 'rmOverflow', label: 'Overflow raw materials warehouse', group: 'warehouse', value: rm.overflowCost, basis: 'calibrated' },
    { id: 'tankYard', label: 'Outsourcing tank yard', group: 'warehouse', value: tankYard.cost, basis: 'estimate' },
    { id: 'fgPallets', label: 'Pallet locations finished goods warehouse', group: 'warehouse', value: out ? 0 : o.fgPalletLocations * WAREHOUSE.palletLocationPerYear * half, basis: 'rule' },
    { id: 'fgOverflow', label: 'Overflow finished goods warehouse', group: 'warehouse', value: fg.overflowCost, basis: 'calibrated' },
    { id: 'inPerm', label: 'Inbound permanent employees', group: 'warehouse', value: o.rmFte * WAREHOUSE.ftePerYear * half, basis: 'rule' },
    { id: 'inFlex', label: 'Inbound flexible manpower', group: 'warehouse', value: rm.flexCost, basis: 'calibrated' },
    // 18/12: dòng P&L riêng "Raw materials inspection" (Inbound handling) = 2 giờ × €42 × dòng nhận hàng/round của NL bật inspection.
    // Game official R1 1.362 và R2 5.403 khớp ±€2 khi nhân với số dòng đơn của game (ASSUMPTIONS 56). Giờ kiểm VẪN nằm trong giờ công
    // kho NL (luật Info Center "+2 giờ/dòng đơn"): giờ kho NL game R2 69 ≈ model 63,5 + kiểm 4,9 — bỏ ra thì model thiếu giờ hơn.
    // Công tắc COEFFS.rmInspectionCostLine (BẬT từ 19/12): tắt → không có dòng (như trước 18/12).
    ...(COEFFS.rmInspectionCostLine.value >= 0.5 ? [{ id: 'rmInspect', label: 'Raw materials inspection', group: 'warehouse' as const, value: rmH.inspection * ROUND.weeks * WAREHOUSE.flexPerHour, basis: 'rule' as const }] : []),
    { id: 'outPerm', label: 'Outbound permanent employees', group: 'warehouse', value: out ? 0 : o.fgFte * WAREHOUSE.ftePerYear * half, basis: 'rule' },
    { id: 'outFlex', label: 'Outbound flexible manpower', group: 'warehouse', value: fg.flexCost, basis: 'calibrated' },
    ...fgOutsourceCosts(fgOutsource),
  ];
  const productionCost = costs.filter((c) => c.group === 'production').reduce((s, c) => s + c.value, 0);
  const warehouseCost = costs.filter((c) => c.group === 'warehouse').reduce((s, c) => s + c.value, 0);

  return {
    production: core.production,
    prodFactor: cal.prodFactor,
    line: core.line,
    mixer: core.mixer,
    rm,
    fg,
    components: core.flows,
    tankYard,
    costs,
    productionCost,
    warehouseCost,
    machinesInvestment: core.mixers.reduce((s, m) => s + mspec(m.name).investment, 0) + sumL((l) => spec(l.name).investment) + (inflate?.investment ?? 0),
    fgOutsource,
    lines: core.lines,
    mixers: core.mixers,
    scLink: {
      risk: core.risk,
      componentAvailability: core.componentAvailability,
      availabilitySingle: core.availabilitySingle,
      // tồn TB mô hình / tồn TB baseline (cùng cách tính) → dùng để co giãn giá trị tồn R0
      rmStockRatio: Object.fromEntries(COMPONENTS.map((c) => [c, base.core.rmTheory[c] > 0 ? core.rmTheory[c] / base.core.rmTheory[c] : 1])) as Record<ComponentKey, number>,
      fgStockRatio: Object.fromEntries(SKUS.map((k) => [k, base.core.fgTheory[k] > 0 ? core.fgTheory[k] / base.core.fgTheory[k] : 1])) as Record<SkuKey, number>,
    },
  };
}

/** Pallet/tank theo ngày của R0 dựng lại từ tab 11 (dùng cho bảng đối chiếu). */
export function r0DailyStock(data: Round0Data, cal: Calibration, est: Est) {
  const b = baselineCore(data, cal, est).daily;
  return { rmPallets: b.rmPallets, fgPallets: b.fgPallets, tanks: b.tanks };
}
