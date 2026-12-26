// HIỆU CHỈNH THEO KẾT QUẢ THẬT ROUND 1–3 (26/12/2026, ASSUMPTIONS 71–77) — chỉ vòng chính thức, tắt bằng COEFFS.neoVong = 0.
// Vì sao: Round 0 (chu kỳ 15 ngày, đạt kế hoạch 74%, 168 giờ/tuần chạy không kịp) rất xa cách chơi từ Round 1. Hệ số neo Round 0 làm vài dòng lệch CÙNG DẤU
// ở cả ba vòng sau: thời vụ kho nguyên liệu thấp 38–46%, bồn thấp 7–13%, hỏng máy cao, tồn PET thừa 20% (kéo theo số pallet kho nguyên liệu).
// Cách làm, hai tầng, mọi hệ số TÍNH LÚC CHẠY từ số game trong data.roundsPlayed (không gõ tay số nào):
//   1. Gốc: phần dùng thêm, giờ đổi mã, dao động tải, trần đạt kế hoạch, giờ hỏng, tuần tồn thành phẩm, tồn nguyên liệu, số pallet hai kho.
//   2. Ngọn: với gốc đã đúng, dòng tiền nào còn lệch thì nhân hệ số Σ game ÷ Σ model của ba vòng (tràn, thời vụ, bồn, máy trộn, phân phối).
// Bộ quyết định xa Round 1–3 (đạt kế hoạch dưới 80%, ví dụ bộ Round 0) dùng lại chuỗi neo Round 0; 80–86% thì trộn dần, cùng mốc với neoR2.ts.
import type { ComponentKey, Round0Data, RoundPlayed, SkuKey } from '../data/types';
import type { CostLine, Inputs, OpsResults, SalesResults, ScResults, WarehouseResult } from './types';
import { startupUnits, type Calibration, type PlayedRoot } from './calibration';
import { COEFFS } from './assumptions';
import { BOTTLING, ROUND, WAREHOUSE } from './rules';
import { bisect, expectedAbove } from './stats';
import { forecastEffect } from './forecast';
import { fgOutsourceCosts } from './ops';
import { applyVmi } from './round3';
import { COMPONENTS } from './purchasing';
import { SKUS } from './sales';

/** Tầng ngọn: Σ game ÷ Σ model trên Round 1–3 của từng dòng, sau khi gốc đã chỉnh. */
export interface PlayedOut {
  rm: { hours: number; overflow: number; flex: number };
  fg: { hours: number; overflow: number; flex: number };
  tankYard: number;
  mixer: { variable: number; cleaning: number; lot: number };
  bottlingFlex: number;
  /** khách → trade unit → hệ số; chỉ có trade unit đã chơi (pallet đóng đủ thì mỗi pallet chở rẻ hơn hàng lẻ lớp, lẻ thùng) */
  distribution: Record<string, Record<string, number>>;
}
export interface PlayedRef { cal: Calibration; out: PlayedOut }
/** Kết quả thô của một vòng đã chơi (chuỗi Round 1–3), để so với số game. */
export interface PlayedRun { game: RoundPlayed['game']; inputs: Inputs; opsRaw: OpsResults; sc: ScResults; sales: SalesResults }

export const neoVongOn = (data?: Round0Data): boolean => !!data?.roundsPlayed?.length && !!data.slAnchorR2 && COEFFS.neoVong.value >= 0.5;
export const inputsOf = (data: Round0Data, r: RoundPlayed): Inputs => r.inputs ?? data.slAnchorR2!.inputs;

const sum = <T>(xs: T[], f: (x: T) => number) => xs.reduce((s, x) => s + f(x), 0);
/** Σ game ÷ Σ model; model bằng 0 → 1 (không chỉnh). */
const ratio = (g: number, m: number) => (Math.abs(m) > 1e-9 && g > 0 ? g / m : 1);

/** Tầng gốc, phần tính thẳng từ số game và quyết định của ba vòng (không cần chạy model). */
export function playedCalibration(data: Round0Data, r0: Calibration): Calibration {
  const rounds = data.roundsPlayed!, prod = (k: SkuKey) => data.products.find((p) => p.key === k)!;
  const line = (r: RoundPlayed) => {
    const o = inputsOf(data, r).ops, l = data.ops.lines.find((x) => x.name === o.bottlingLine)!;
    return { l, o, speed: l.speedLph * (o.increaseSpeed ? 1 + BOTTLING.speedIncrease : 1), C: BOTTLING.shiftHours[o.shifts] };
  };
  // Phần dùng thêm từng bao bì: lượng dùng thật − nhu cầu − hủy − hao khởi động của số mẻ thật
  const extraUse = Object.fromEntries((['Pack', 'PET'] as const).map((c) => {
    let extra = 0, dem = 0;
    for (const r of rounds) {
      const { l, speed } = line(r), ks = SKUS.filter((k) => prod(k).packaging === c);
      extra += r.game.components[c].usage - sum(ks, (k) => { const g = r.game.products[k]; return g.demandPerWeek * (1 + g.obsolete) + (g.batches / ROUND.weeks) * startupUnits(l, speed, prod(k).litersPerUnit); });
      dem += sum(ks, (k) => r.game.products[k].demandPerWeek);
    }
    return [c, extra / dem];
  })) as Record<'Pack' | 'PET', number>;
  // Giờ đổi mã mỗi mẻ ÷ (formula + size), bỏ phần SMED giảm
  const changeoverShare = ratio(sum(rounds, (r) => r.game.line.changeover), sum(rounds, (r) => { const { l, o } = line(r); return (sum(SKUS, (k) => r.game.products[k].batches) / ROUND.weeks) * (l.formulaChangeoverH + l.sizeChangeoverH) * (o.smed ? 1 - BOTTLING.smedChangeoverReduction : 1); }));
  // Dao động tải tuần: CV để tổng giờ vượt ca của ba vòng đúng bằng số thật (giờ cần lấy của game)
  const need = (r: RoundPlayed) => r.game.line.run + r.game.line.changeover + r.game.line.breakdown;
  const loadCv = bisect((cv) => sum(rounds, (r) => expectedAbove(need(r), cv * need(r), line(r).C) - r.game.line.overtime - r.game.line.outsourcedHours), 0.01, 1);
  // Trần đạt kế hoạch khi không phải làm thêm giờ
  const avail = (r: RoundPlayed) => {
    const w = sum(SKUS, (k) => r.game.products[k].batches);
    return sum(SKUS, (k) => r.game.products[k].batches * COMPONENTS.reduce((a, c) => (prod(k).bom[c] > 0 ? a * r.game.components[c].availability : a), 1)) / w;
  };
  const adherenceCap = sum(rounds, (r) => r.game.line.adherence) / sum(rounds, (r) => avail(r) * (1 - (r.game.line.overtime + r.game.line.outsourcedHours) / line(r).C));
  // Tuần tồn thành phẩm = safety stock hiệu dụng + ½ chu kỳ + phần cộng thêm của từng mã
  const mi = rounds.map((r) => forecastEffect(inputsOf(data, r), data).modelInputs.sc.products);
  const fgWeeksAdd = Object.fromEntries(SKUS.map((k) => [k, sum(rounds.map((r, i) => r.game.products[k].stockWeeks - mi[i][k].safetyStockWeeks - mi[i][k].productionIntervalDays / ROUND.daysPerWeek / 2), (x) => x) / rounds.length])) as Record<SkuKey, number>;
  return {
    ...r0, extraUse: r0.extraUse && extraUse, changeoverShare: r0.changeoverShare === null ? null : changeoverShare, loadCv, adherenceCap,
    played: { r0, breakdownK: 1, fgWeeksAdd, rmStockK: Object.fromEntries(COMPONENTS.map((c) => [c, 1])) as Record<ComponentKey, number>, rmPalletK: 1, fgPalletK: 1, rmPalletAmp: 1, fgPalletAmp: 1, rmHoursAmp: 1, fgHoursAmp: 1, rmMovesK: 1, fgMovesK: 1 },
  };
}

/**
 * Chạy ba vòng rồi chỉnh dần, bước sau dùng kết quả bước trước: hỏng máy + tồn nguyên liệu → số pallet TB → dao động số pallet (phí tràn) → lượt chuyển pallet tràn (giờ công)
 * → dao động giờ công (tiền thời vụ) → tầng ngọn. Dao động chỉnh ở GỐC chứ không nhân tiền ở ngọn, để đổi số chỗ hay số người thì phí tràn và thời vụ vẫn cong đúng.
 * `run` = một vòng với bộ hiệu chỉnh cho trước.
 */
export function buildPlayedRef(data: Round0Data, r0: Calibration, run: (i: Inputs, cal: Calibration) => Omit<PlayedRun, 'game' | 'inputs'>): PlayedRef {
  const all = (cal: Calibration): PlayedRun[] => data.roundsPlayed!.map((r) => ({ game: r.game, inputs: applyVmi(inputsOf(data, r), data), ...run(inputsOf(data, r), cal) }));
  const withRoot = (cal: Calibration, p: Partial<PlayedRoot>): Calibration => ({ ...cal, played: { ...cal.played!, ...p } });
  const own = (xs: PlayedRun[]) => xs.filter((x) => x.game.fg);
  let cal = playedCalibration(data, r0), z = all(cal);
  const step = (p: Partial<PlayedRoot>) => { cal = withRoot(cal, p); z = all(cal); };
  step({
    breakdownK: ratio(sum(z, (x) => x.game.line.breakdown - x.opsRaw.line.maintenance), sum(z, (x) => x.opsRaw.line.breakdown)),
    rmStockK: Object.fromEntries(COMPONENTS.map((c) => [c, ratio(sum(z, (x) => x.game.components[c].stockUnits), sum(z, (x) => x.sc.components.find((k) => k.key === c)!.sheet.stockUnits.value ?? 0))])) as Record<ComponentKey, number>,
  });
  step({ rmPalletK: ratio(sum(z, (x) => x.game.rm.usage), sum(z, (x) => x.opsRaw.rm.avgPallets)), fgPalletK: ratio(sum(z, (x) => x.game.fgUsage), sum(z, (x) => x.opsRaw.fg.avgPallets)) });
  // Dò độ dao động để tổng tiền (phí tràn, rồi thời vụ) của các vòng bằng số game. Tiền tăng đều theo dao động nên dò cát tuyến trên thang log: 3–5 bước là đúng 0,02%.
  // Hai kho độc lập nhau → dò cùng lúc
  type Amp = 'rmPalletAmp' | 'rmHoursAmp' | 'fgPalletAmp' | 'fgHoursAmp';
  const solve = (...jobs: { key: Amp; goal: number; got: () => number }[]) => {
    const st = jobs.filter((j) => j.goal > 0).map((j) => ({ ...j, x: 1, prev: null as { x: number; y: number } | null }));
    for (let i = 0; i < 9; i++) {
      let far = false;
      const move: Partial<Record<Amp, number>> = {};
      for (const j of st) {
        const y = j.got(), e = y > 1e-6 ? Math.log(j.goal / y) : 1;
        if (Math.abs(e) < 2e-4) continue;
        far = true;
        const slope = j.prev && j.prev.y > 1e-6 && y > 1e-6 && Math.abs(Math.log(j.x / j.prev.x)) > 1e-9 ? Math.min(12, Math.max(0.3, Math.log(y / j.prev.y) / Math.log(j.x / j.prev.x))) : 2;
        j.prev = { x: j.x, y };
        j.x = Math.min(4, Math.max(0.02, j.x * Math.exp(Math.min(1, Math.max(-1, e / slope)))));
        move[j.key] = j.x;
      }
      if (!far) break;
      step(move);
    }
  };
  solve(
    { key: 'rmPalletAmp', goal: sum(z, (x) => x.game.rm.overflowCost), got: () => sum(z, (x) => x.opsRaw.rm.overflowCost) },
    { key: 'fgPalletAmp', goal: sum(own(z), (x) => x.game.fg!.overflowCost), got: () => sum(own(z), (x) => x.opsRaw.fg.overflowCost) },
  );
  const movesK = (xs: PlayedRun[], hours: (x: PlayedRun) => number, wh: (x: PlayedRun) => WarehouseResult) => {
    const m = sum(xs, (x) => wh(x).hoursBreakdown.overflowMoves);
    return m > 1e-9 ? Math.max(0, (sum(xs, (x) => hours(x) - wh(x).hoursPerWeek) + m) / m) : 1;
  };
  step({ rmMovesK: movesK(z, (x) => x.game.rm.hoursPerWeek, (x) => x.opsRaw.rm), fgMovesK: movesK(own(z), (x) => x.game.fg!.hoursPerWeek, (x) => x.opsRaw.fg) });
  solve(
    { key: 'rmHoursAmp', goal: sum(z, (x) => x.game.rm.flexCost), got: () => sum(z, (x) => x.opsRaw.rm.flexCost) },
    { key: 'fgHoursAmp', goal: sum(own(z), (x) => x.game.fg!.flexCost), got: () => sum(own(z), (x) => x.opsRaw.fg.flexCost) },
  );
  const w = own(z), cost = (x: PlayedRun, ...ids: string[]) => sum(x.opsRaw.costs.filter((c) => ids.includes(c.id)), (c) => c.value);
  return {
    cal,
    out: {
      rm: { hours: ratio(sum(z, (x) => x.game.rm.hoursPerWeek), sum(z, (x) => x.opsRaw.rm.hoursPerWeek)), overflow: ratio(sum(z, (x) => x.game.rm.overflowCost), sum(z, (x) => x.opsRaw.rm.overflowCost)), flex: ratio(sum(z, (x) => x.game.rm.flexCost), sum(z, (x) => x.opsRaw.rm.flexCost)) },
      fg: { hours: ratio(sum(w, (x) => x.game.fg!.hoursPerWeek), sum(w, (x) => x.opsRaw.fg.hoursPerWeek)), overflow: ratio(sum(w, (x) => x.game.fg!.overflowCost), sum(w, (x) => x.opsRaw.fg.overflowCost)), flex: ratio(sum(w, (x) => x.game.fg!.flexCost), sum(w, (x) => x.opsRaw.fg.flexCost)) },
      tankYard: ratio(sum(z, (x) => x.game.tankYardCost), sum(z, (x) => x.opsRaw.tankYard.cost)),
      mixer: { variable: ratio(sum(z, (x) => x.game.mixer.variableCost), sum(z, (x) => cost(x, 'mixerVar'))), cleaning: ratio(sum(z, (x) => x.game.mixer.cleaningShare), sum(z, (x) => x.opsRaw.mixer.cleaningShare)), lot: ratio(sum(z, (x) => x.game.mixer.avgLotL), sum(z, (x) => x.opsRaw.mixer.avgLotL)) },
      bottlingFlex: ratio(sum(z, (x) => x.game.bottlingFlexCost), sum(z, (x) => cost(x, 'lineFlex', 'lineOutsource'))),
      distribution: Object.fromEntries(z[0].sales.customers.map(({ customer: c }) => {
        const tu = (x: PlayedRun) => x.inputs.sales.customers[c].tradeUnit;
        return [c, Object.fromEntries([...new Set(z.map(tu))].map((t) => { const xs = z.filter((x) => tu(x) === t); return [t, ratio(sum(xs, (x) => x.game.customers[c].distributionCost), sum(xs, (x) => x.sales.customers.find((y) => y.customer === c)!.distribution))]; }))];
      })),
    },
  };
}

/** Số hiển thị của chuỗi Round 1–3 = số model thô × hệ số tầng ngọn (thay cho anchorOps, vốn neo Round 0). */
export function anchorPlayed(raw: OpsResults, K: PlayedOut, flexProductivity: number): OpsResults {
  const wh = (w: WarehouseResult, k: PlayedOut['rm']): WarehouseResult => {
    const hoursPerWeek = w.hoursPerWeek * k.hours, eur = ROUND.weeks * flexProductivity * WAREHOUSE.flexPerHour;
    // Cận vật lý như anchorOps: thời vụ ≥ giờ cần − giờ cố định, ≤ mọi giờ cần; tràn ≥ tồn TB − số chỗ
    const flexCost = Math.min(Math.max(w.flexCost * k.flex, Math.max(0, hoursPerWeek - w.fixedHoursPerWeek) * eur), hoursPerWeek * eur);
    const avgOverflowPallets = Math.max(w.avgOverflowPallets * k.overflow, Math.max(0, w.avgPallets - w.capacity));
    return {
      ...w, hoursPerWeek, flexCost, flexHours: flexCost / WAREHOUSE.flexPerHour, avgOverflowPallets, overflowCost: avgOverflowPallets * WAREHOUSE.overflowPerPalletDay * ROUND.days,
      overflowShare: w.avgPallets > 0 ? Math.min(1, avgOverflowPallets / w.avgPallets) : 0, peakDayHours: w.peakDayHours * k.hours,
    };
  };
  const rm = wh(raw.rm, K.rm), fg = raw.fgOutsource ? raw.fg : wh(raw.fg, K.fg);
  const tankYard = { ...raw.tankYard, cost: raw.tankYard.cost * K.tankYard };
  const val: Record<string, number> = { rmOverflow: rm.overflowCost, inFlex: rm.flexCost, fgOverflow: fg.overflowCost, outFlex: fg.flexCost, tankYard: tankYard.cost, ...Object.fromEntries(fgOutsourceCosts(raw.fgOutsource).map((c) => [c.id, c.value])) };
  const mul: Record<string, number> = { mixerVar: K.mixer.variable, lineFlex: K.bottlingFlex, lineOutsource: K.bottlingFlex };
  const costs: CostLine[] = raw.costs.map((c) => ({ ...c, value: val[c.id] ?? c.value * (mul[c.id] ?? 1) }));
  return {
    ...raw, rm, fg, tankYard, costs,
    mixer: { ...raw.mixer, cleaningShare: Math.min(1, raw.mixer.cleaningShare * K.mixer.cleaning), avgLotL: raw.mixer.avgLotL * K.mixer.lot }, mixers: raw.mixers.map((m) => ({ ...m, avgLotL: m.avgLotL * K.mixer.lot })),
    productionCost: sum(costs.filter((c) => c.group === 'production'), (c) => c.value), warehouseCost: sum(costs.filter((c) => c.group === 'warehouse'), (c) => c.value),
  };
}

/** Chuỗi Round 1–3 tự nó đã đạt kế hoạch từ mức này thì chuỗi Round 0 chắc chắn trên mốc trên (thấp hơn nhiều nhất 3 điểm, kiểm trong test) → khỏi chạy chuỗi Round 0. */
export const playedSure = (planAdherence: number): boolean => planAdherence >= COEFFS.slAnchorAdherenceFull.value + 0.05;
/** Phần dùng chuỗi Round 1–3 (0–1) theo đạt kế hoạch của chuỗi Round 0, cùng hai mốc với neoR2.ts. */
export const playedWeight = (planAdherence: number): number => {
  const lo = COEFFS.slAnchorAdherenceFrom.value, hi = COEFFS.slAnchorAdherenceFull.value;
  return Math.min(1, Math.max(0, (planAdherence - lo) / (hi - lo)));
};

/** Trộn hai kết quả cùng hình dạng: số theo tỷ lệ `w`, chữ và cờ lấy bên nặng hơn. w = 0 / 1 trả nguyên một bên. */
export function blend<T>(a: T, b: T, w: number): T {
  if (w <= 0 || a === b) return a;
  if (w >= 1) return b;
  if (typeof a === 'number' && typeof b === 'number') return (a + w * (b - a)) as T;
  if (Array.isArray(a) && Array.isArray(b)) return (a.length === b.length ? a.map((x, i) => blend(x, b[i], w)) : w >= 0.5 ? b : a) as T;
  if (a && b && typeof a === 'object' && typeof b === 'object') return Object.fromEntries(Object.keys(b).map((k) => [k, k in a ? blend((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], w) : (b as Record<string, unknown>)[k]])) as T;
  return w >= 0.5 ? b : a;
}
