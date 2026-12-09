/**
 * ĐỘ ỔN ĐỊNH của phương án vòng chính thức (lệnh 2, 03/12/2026): chạy lại mỗi phương án khi LẦN LƯỢT lật từng giả định
 * chưa kiểm bằng official. KHÔNG đổi model: mỗi biến thể đổi tạm hệ số (COEFFS / hằng số luật / bản sao dữ liệu), dùng
 * bản sao dữ liệu riêng để phần neo baseline cũng tính lại theo giả định đó, rồi trả về như cũ.
 * Chạy: OFFICIAL=1 npx tsx scripts/robustness.ts file1.json [file2.json …] [top=15]
 *   (file = danh sách {patch} — vd đầu ra của scripts/optimize-official.ts)
 */
import { readFileSync } from 'node:fs';
import officialData from '../src/data/official/round0.json';
import type { ComponentKey, Round0Data } from '../src/data/types';
import type { Inputs, Results } from '../src/model/types';
import { simulate } from '../src/model/simulate';
import { COEFFS } from '../src/model/assumptions';
import { BOTTLING } from '../src/model/rules';
import { setSalesBonusTableRule, setSalesTableRule } from '../src/model/sales';
import { apply, BASE, OFFICIAL, slipRoi } from './eval';

if (!OFFICIAL) throw new Error('Chạy với OFFICIAL=1');
const D0 = officialData as unknown as Round0Data;
const C = Object.keys(BASE.sc.components) as ComponentKey[];

export interface Variant { id: string; label: string; run: (i: Inputs) => number }
/** Chạy `f` với dữ liệu bản sao mới (cache neo tính lại theo giả định đang đặt), rồi khôi phục mọi thứ `set` đã đổi. */
function withSetting(set: () => () => void, f: (d: Round0Data) => number, mutateData?: (d: Round0Data) => void): number {
  const undo = set();
  try { const d = structuredClone(D0); mutateData?.(d); return f(d); } finally { undo(); }
}
const coef = (k: keyof typeof COEFFS, v: number) => () => { const old = COEFFS[k].value; (COEFFS[k] as { value: number }).value = v; return () => { (COEFFS[k] as { value: number }).value = old; }; };
const roiOf = (i: Inputs) => (d: Round0Data) => simulate(i, d).finance.roi;

export const VARIANTS: Variant[] = [
  { id: 'bonusFlat', label: 'Thưởng phẳng 0,675% (không phải ½ độ tăng CI)', run: (i) => withSetting(() => { setSalesBonusTableRule(false); return () => setSalesBonusTableRule(true); }, roiOf(i)) },
  { id: 'bonusThird', label: 'Thưởng ⅓ độ tăng CI (như mentor)', run: (i) => withSetting(coef('salesBonusCiShare', 1 / 3), roiOf(i)) },
  { id: 'penaltyOld', label: 'Phạt cách cũ (mũ 1,25, thưởng phẳng)', run: (i) => withSetting(() => { setSalesTableRule(false); return () => setSalesTableRule(true); }, roiOf(i)) },
  {
    id: 'noAnchor', label: 'Phạt theo luật ×2 không neo R0 (Super / Convi nặng hơn ~1,03×; SAVE neo 1,00 nhờ trần 0,30)', run: (i) => {
      const r = simulate(i, structuredClone(D0));
      let dPen = 0;
      for (const c of r.sales.customers) if (c.penaltyRule === 'table' && c.penalty < 0 && c.penaltyAnchor && c.penaltyAnchor > 0) dPen += c.penalty / c.penaltyAnchor - c.penalty;
      return (r.finance.operatingProfit + dPen) / r.finance.investment;
    },
  },
  { id: 'slope01', label: 'Độ dốc SL theo năng lực 0,1 (B = 0,5; thận trọng 0,25)', run: (i) => withSetting(coef('capacitySlopeB', 0.1), roiOf(i)) },
  { id: 'otOff', label: 'Overtime KHÔNG tính vào gián đoạn adherence', run: (i) => withSetting(coef('overtimeDisruptionWeight', 0), roiOf(i)) },
  { id: 'fgNoShrink', label: 'Dao động giờ kho TP giữ như R0 (không co theo mẻ nhỏ — Antigravity B2)', run: (i) => withSetting(coef('fgDailyAmplitudeWeight', 0), roiOf(i)) },
  { id: 'otHalf', label: 'Overtime tính ½ vào gián đoạn adherence', run: (i) => withSetting(coef('overtimeDisruptionWeight', 0.5), roiOf(i)) },
  { id: 'changeover120', label: 'Changeover mỗi lần +20% (game cao hơn model ~20%)', run: (i) => withSetting(() => () => {}, roiOf(i), (d) => { for (const l of d.ops.lines) { l.formulaChangeoverH *= 1.2; l.sizeChangeoverH *= 1.2; } }) },
  { id: 'smed077', label: 'SMED ÷1,3 (−23%) thay vì −30%', run: (i) => withSetting(() => { const o = BOTTLING.smedChangeoverReduction; (BOTTLING as { smedChangeoverReduction: number }).smedChangeoverReduction = 1 - 1 / 1.3; return () => { (BOTTLING as { smedChangeoverReduction: number }).smedChangeoverReduction = o; }; }, roiOf(i)) },
  { id: 'relCut3', label: 'Hạ agreed reliability → thực tế giảm ×3 (không phải ×2)', run: (i) => withSetting(coef('reliabilityCutFactor', 3), roiOf(i)) },
  {
    id: 'pmHalf', label: 'PM / training giảm hỏng chỉ ½ mức luật', run: (i) => withSetting(() => {
      const pm = BOTTLING.pm as Record<string, { breakdownReduction: number }>, o1 = pm.Minimal.breakdownReduction, o2 = pm.Extensive.breakdownReduction, o3 = BOTTLING.trainingRepairReduction;
      pm.Minimal.breakdownReduction = o1 / 2; pm.Extensive.breakdownReduction = o2 / 2; (BOTTLING as { trainingRepairReduction: number }).trainingRepairReduction = o3 / 2;
      return () => { pm.Minimal.breakdownReduction = o1; pm.Extensive.breakdownReduction = o2; (BOTTLING as { trainingRepairReduction: number }).trainingRepairReduction = o3; };
    }, roiOf(i)),
  },
  { id: 'obs2', label: 'Hệ số phân tán tuổi tồn 2 (đang 4) — obsolete phương án ít hơn', run: (i) => withSetting(coef('obsoleteAgeSpreadScale', 2), roiOf(i)) },
  { id: 'obs8', label: 'Hệ số phân tán tuổi tồn 8 (đang 4) — obsolete phương án nhiều hơn', run: (i) => withSetting(coef('obsoleteAgeSpreadScale', 8), roiOf(i)) },
  { id: 'custExp1', label: 'SL khách theo SL SKU mũ 1,0 (không khuếch đại 1,4)', run: (i) => withSetting(coef('customerShortageExp', 1.0), roiOf(i)) },
  { id: 'mat033', label: 'Độ dốc SL theo availability NL × 0,33 (không phải 0,65)', run: (i) => withSetting(coef('materialSlScale', 0.33), roiOf(i)) },
  { id: 'window0', label: 'Delivery window không ảnh hưởng availability', run: (i) => withSetting(coef('deliveryWindowSpread', 0), roiOf(i)) },
  { id: 'window2', label: 'Delivery window ảnh hưởng ×2', run: (i) => withSetting(coef('deliveryWindowSpread', 2), roiOf(i)) },
  {
    id: 'ptFloor0', label: 'Khoản "Payment terms" (Investment) và Interest không được âm (game chưa từng thấy tổng âm)', run: (i) => {
      const r = simulate(i, structuredClone(D0));
      const row = (re: RegExp) => r.finance.rows.filter((x) => !x.isTotal && re.test(x.label)).reduce((s, x) => s + x.value, 0);
      const pt = row(/^Payment terms$/), it = row(/^Interest$/);
      const inv = r.finance.investment - Math.min(0, pt), op = r.finance.operatingProfit + Math.min(0, it);
      return op / inv;
    },
  },
  {
    id: 'newSupp10', label: 'NCC mới: reliability thực tế thấp hơn model đoán 10 điểm (như Tampa trial R2)', run: (i) => {
      const changed = C.filter((c) => i.purchasing.suppliers[c] !== BASE.purchasing.suppliers[c]);
      if (!changed.length) return simulate(i, structuredClone(D0)).finance.roi;
      const r = simulate(i, structuredClone(D0));
      const j = structuredClone(i);
      for (const c of changed) j.purchasing.terms[c].reliabilityActual = Math.max(0, (r.purchasing.components.find((x) => x.key === c)?.reliability ?? 0.9) - 0.1);
      return simulate(j, structuredClone(D0)).finance.roi;
    },
  },
];

/** "Thế giới bi quan kết hợp" (không thuộc danh sách lật từng cái): CÙNG LÚC độ dốc năng lực 0,25, độ dốc NL × 0,33,
 *  không khuếch đại SL khách (mũ 1,0), thưởng ⅓ — tức SL tăng khoảng một nửa so với model nghĩ. */
export function pessimisticCombo(i: Inputs): number {
  const undo = [coef('capacitySlopeB', 0.25)(), coef('materialSlScale', 0.33)(), coef('customerShortageExp', 1.0)(), coef('salesBonusCiShare', 1 / 3)()];
  try { return simulate(i, structuredClone(D0)).finance.roi; } finally { for (const u of undo.reverse()) u(); }
}
export interface Robust { main: number; cons: number; slip1: number; slip2: number; v: Record<string, number>; worst: number; worstId: string; mean: number; combo: number; r: Results }
export function robustness(i: Inputs): Robust {
  const r = simulate(i, structuredClone(D0));
  const v: Record<string, number> = {};
  for (const x of VARIANTS) v[x.id] = x.run(i);
  const vals = Object.entries(v);
  const [worstId, worst] = vals.reduce((m, e) => (e[1] < m[1] ? e : m), ['', Infinity] as [string, number]);
  const all = [r.conservative.roi, ...vals.map((e) => e[1])];
  return { main: r.finance.roi, cons: r.conservative.roi, slip1: slipRoi(i, r, 0.01), slip2: slipRoi(i, r, 0.02), v, worst: Math.min(worst, r.conservative.roi), worstId: worst < r.conservative.roi ? worstId : 'cons', mean: all.reduce((s, x) => s + x, 0) / all.length, combo: pessimisticCombo(i), r };
}

if (process.argv[1]?.endsWith('robustness.ts')) {
  const files = process.argv.slice(2).filter((a) => a.endsWith('.json'));
  const TOP = Number((process.argv.find((a) => a.startsWith('top=')) ?? 'top=15').slice(4));
  const seen = new Set<string>();
  const cands: { src: string; patch: any }[] = [];
  for (const f of files) for (const x of JSON.parse(readFileSync(f, 'utf8')) as any[]) { const k = JSON.stringify(x.patch); if (!seen.has(k)) { seen.add(k); cands.push({ src: `${x.obj}/${x.seed}`, patch: x.patch }); } }
  const pct = (x: number) => (x * 100).toFixed(2);
  const rows = cands.map((c) => ({ c, rb: robustness(apply(c.patch)) })).sort((a, b) => b.rb.worst - a.rb.worst);
  console.log(`${cands.length} phương án, ${VARIANTS.length} biến thể giả định. Xếp theo ROI TỆ NHẤT (min của thận trọng và các biến thể).`);
  console.log('| # | nguồn | chính | thận trọng | trượt 1 | trượt 2 | TB biến thể | tệ nhất (lật 1) | biến thể tệ nhất | bi quan kết hợp |');
  rows.slice(0, TOP).forEach((x, k) => console.log(`| ${k + 1} | ${x.c.src} | ${pct(x.rb.main)} | ${pct(x.rb.cons)} | ${pct(x.rb.slip1)} | ${pct(x.rb.slip2)} | ${pct(x.rb.mean)} | ${pct(x.rb.worst)} | ${x.rb.worstId} | ${pct(x.rb.combo)} |`));
  console.log('\nChi tiết biến thể (top 5):');
  console.log('| biến thể | ' + rows.slice(0, 5).map((_, k) => `#${k + 1}`).join(' | ') + ' |');
  for (const vv of VARIANTS) console.log(`| ${vv.label} | ` + rows.slice(0, 5).map((x) => pct(x.rb.v[vv.id])).join(' | ') + ' |');
  for (const [k, x] of rows.slice(0, 5).entries()) console.log(`PATCH#${k + 1}=` + JSON.stringify(x.c.patch));
}
