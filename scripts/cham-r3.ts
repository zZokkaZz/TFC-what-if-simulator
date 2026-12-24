/**
 * BỘ CHẤM PHƯƠNG ÁN ROUND 3 (24/12/2026) — model web đang chạy (mức giao neo Round 2 thật) + 9 tình huống có trọng số.
 * Mỗi tình huống tính ROI KỲ VỌNG khi mức giao còn lệch ngẫu nhiên ±0,7 điểm (sai số đoán chéo R1 ↔ R2), vì phạt gấp đôi mà thưởng chỉ một nửa.
 * Đóng gói một file cho AI khác: npx tsx scripts/dong-goi-chatgpt.ts <thư mục>.
 *   goc                         các ô được đổi và mức cho phép
 *   cham <pa.json> [<pa2.json>] bảng 9 tình huống
 *   quanh <pa.json>             bỏ từng ô, và thử mức kế bên của MỌI ô
 *   do [tu=pa.json] [chac=0.3] [khoa=ops.shifts,…]  leo dốc từ bộ đang nhập hoặc từ một phương án; điểm = (1 − chac) × TB + chac × xấu nhất; ô trong khoa giữ nguyên
 * Phương án = CHỈ các ô đổi so với bộ R3 đang nhập, vd {"sales.customers.SAVE.orderDeadline":"12.00","sales.uuTien":"SAVE>Convi>Super"}.
 */
import { COEFFS } from '../src/model/assumptions';
import { readFileSync } from 'node:fs';
import { build, current, DOM, type Plan, type V } from './bo-cong-cu-r3';
import { d, START as S0, withC } from './do-phuong-an-r3';
import type { Results } from '../src/model/types';
import { forecastEffect } from '../src/model/forecast';
import { slNeo, type SlNeo } from '../src/model/neoR2';
import { applyVmi } from '../src/model/round3';
import { simulateSales } from '../src/model/sales';
import { neoRef, simulate } from '../src/model/simulate';
import { validateDept } from '../src/sync/limits';

const START = structuredClone(S0);
for (const t of Object.values(START.sales.customers)) t.ciGame = null;
const LATE = (a: number, b: number, c: number) => ({ lateLines14: a, lateLines17: b, lateLines20: c });
/** Tình huống: trọng số (Σ = 1) và hệ số đổi tạm. Trọng số là đánh giá chủ quan, không phải số đo. */
export const SCEN: { name: string; w: number; c: Record<string, number> }[] = [
  { name: 'cơ sở (như web)', w: 0.22, c: {} },
  { name: 'thuê kho thì hết trễ', w: 0.18, c: { lateLinesOutsourced: 0 } },
  { name: 'trễ mạnh như thí nghiệm vòng thử', w: 0.1, c: LATE(0.005, 0.0105, 0.021) },
  { name: 'trễ yếu', w: 0.1, c: LATE(0.002, 0.004, 0.015) },
  { name: 'luật ưu tiên vô tác dụng', w: 0.1, c: { shortagePriorityEffectR2: 0 } },
  { name: 'đệm, chu kỳ chỉ được nửa tác dụng', w: 0.12, c: { slSimEffect: 0.5 } },
  { name: 'vòng xui: hụt thêm 0,5 điểm', w: 0.08, c: { slExtraShort: 0.005 } },
  { name: 'nửa tác dụng và hụt thêm 0,5', w: 0.05, c: { slSimEffect: 0.5, slExtraShort: 0.005 } },
  { name: 'deadline không có tác dụng', w: 0.05, c: LATE(0, 0, 0) },
];
export const SD = 0.007;
const Z = [-1.5341, -0.8871, -0.4888, -0.1573, 0.1573, 0.4888, 0.8871, 1.5341]; // 8 điểm phân vị chuẩn
const shift = (n: SlNeo, x: number): SlNeo => ({ ...n, customers: Object.fromEntries(Object.entries(n.customers).map(([c, v]) => {
  const ol = Math.min(1, v.orderLines + x), q = v.orderLines < 1 ? (1 - ol) / (1 - v.orderLines) : 1;
  return [c, { ...v, orderLines: ol, pieces: 1 - Math.min(1, (1 - v.pieces) * q), orders: 1 - Math.min(1, (1 - v.orders) * q) }];
})) });
export interface Diem { roi: number[]; tb: number; xau: number; giao: Record<string, number>[]; r: Results }
/** ROI kỳ vọng (%) ở từng tình huống. Tình huống chỉ chạm mức giao nên chạy cả model một lần, tính lại riêng doanh thu. */
export function cham(p: Plan, sd = SD): Diem {
  const i = build(p), r = simulate(i, d), ii = applyVmi(i, d), mi = forecastEffect(ii, d).modelInputs, ref = neoRef(d), f = r.finance, giao: Diem['giao'] = [];
  const roi = SCEN.map((s) => withC(s.c, () => {
    const n = slNeo(d, ii, mi, r.ops, ref);
    if (!n) { giao.push(Object.fromEntries(r.sales.customers.map((c) => [c.customer, c.slOrderLines]))); return f.roi * 100; } // xa Round 2: chuỗi cũ
    giao.push(Object.fromEntries(Object.entries(n.customers).map(([c, v]) => [c, v.orderLines])));
    const rev = Z.reduce((a, z) => a + simulateSales(d, r.sc, ii, undefined, shift(n, sd * z)).realizedRevenue, 0) / Z.length;
    return ((f.operatingProfit + rev - r.sales.realizedRevenue) / f.investment) * 100;
  }));
  return { roi, tb: SCEN.reduce((a, s, k) => a + s.w * roi[k], 0), xau: Math.min(...roi), giao, r };
}
/** Điểm gọn cho tài liệu. */
export const bangDiem = (p: Plan) => { const c = cham(p); return { tb: c.tb, xau: c.xau, coSo: c.roi[0], roi: c.roi, giao: c.giao[0] }; };
const n2 = (x: number) => x.toFixed(2), sg = (x: number) => `${x >= 0 ? '+' : ''}${x.toFixed(2)}`;
export function bang(ten: string[], ps: Plan[]) {
  const c = ps.map((p) => cham(p));
  console.log(`${'ROI kỳ vọng (%) [model]'.padEnd(38)}${ten.map((t) => t.padStart(14)).join('')}`);
  SCEN.forEach((s, k) => console.log(`${`${s.name} (${Math.round(s.w * 100)}%)`.padEnd(38)}${c.map((x) => n2(x.roi[k]).padStart(14)).join('')}`));
  console.log(`${'TRUNG BÌNH có trọng số'.padEnd(38)}${c.map((x) => n2(x.tb).padStart(14)).join('')}\n${'XẤU NHẤT'.padEnd(38)}${c.map((x) => n2(x.xau).padStart(14)).join('')}`);
  for (const k of Object.keys(c[0].giao[0])) console.log(`${`giao ${k} (cơ sở)`.padEnd(38)}${c.map((x) => n2(x.giao[0][k] * 100).padStart(14)).join('')}`);
  console.log(`${'CI Super / Convi / SAVE'.padEnd(38)}${c.map((x) => x.r.sales.customers.map((k) => k.contractIndex.toFixed(4)).join(' ')).join('   ')}`);
  ps.forEach((p, k) => { const i = build(p), bad = (['ops', 'sc', 'purchasing', 'sales'] as const).flatMap((q) => validateDept(q, i[q])); if (bad.length) console.log(`VI PHẠM GIỚI HẠN Ô NHẬP (${ten[k]}):`, JSON.stringify(bad)); if ('sc.frozenPeriodWeeks' in p && COEFFS.frozenEffectR2.value === 0) console.log(`LƯU Ý (${ten[k]}): sc.frozenPeriodWeeks chưa được tính; thêm frozen=1 để thử chiều lợi.`); });
}
const UU = ['Proportional', 'SAVE>Convi>Super', 'SAVE>Super>Convi', 'Convi>SAVE>Super', 'Super>SAVE>Convi'];
const at = (p: Plan, k: string): V => p[k] ?? current(k);
/** Các mức kế bên của mọi ô (ô bậc: ±1, ±2, ±4 bậc; ô chọn: mọi lựa chọn). */
export function keBen(p: Plan, buoc = [1, 2, 4]): [string, V][] {
  const out: [string, V][] = UU.map((v) => ['sales.uuTien', v]);
  for (const [k, D] of Object.entries(DOM)) {
    const cur = at(p, k);
    if (!D.ord) { for (const v of D.v) out.push([k, v]); continue; }
    const j = D.v.findIndex((x) => Math.abs(Number(x) - Number(cur)) < 1e-9);
    for (const b of buoc) for (const m of [j - b, j + b]) if (j >= 0 && D.v[m] !== undefined) out.push([k, D.v[m]]);
  }
  return out.filter(([k, v]) => v !== at(p, k));
}
const dat = (p: Plan, k: string, v: V): Plan => { const q = { ...p, [k]: v }; if (v === current(k)) delete q[k]; return q; };
export const diem = (c: Diem, chac: number) => (1 - chac) * c.tb + chac * c.xau;
/** Leo dốc: mỗi lượt thử mọi mức kế bên của mọi ô, nhận nước tốt nhất; mỗi ô đổi thêm phải đáng ít nhất `phi` điểm. */
export function leo(p: Plan, chac = 0.3, phi = 0.03, giay = 50, khoa: string[] = []): Plan {
  const val = (q: Plan) => { try { return diem(cham(q), chac) - phi * Object.keys(q).length; } catch { return -99; } }, het = Date.now() + giay * 1000;
  let cur = p, best = val(p);
  while (Date.now() < het) {
    const x = keBen(cur).filter(([k]) => !khoa.includes(k)).map(([k, v]) => { const q = dat(cur, k, v); return { q, k, v, s: Date.now() < het ? val(q) : -99 }; }).sort((a, b) => b.s - a.s);
    let ok = false;
    for (const y of x.slice(0, 8)) { const q = dat(cur, y.k, y.v), s = val(q); if (s > best + 1e-6) { cur = q; best = s; ok = true; console.log(`  ${best.toFixed(2)}  ${y.k} → ${y.v}`); } }
    if (!ok) break;
  }
  return cur;
}
if (/cham-r3|tfc-r3/.test(process.argv[1] ?? '')) {
  const [cmd, ...rest] = process.argv.slice(2), files = rest.filter((x) => !x.includes('=')), opt = Object.fromEntries(rest.filter((x) => x.includes('=')).map((x) => x.split('=')));
  const doc = (f: string): Plan => { const j = JSON.parse(readFileSync(f, 'utf8')); return j.phuongAn ?? j; };
  if (opt.frozen) COEFFS.frozenEffectR2.value = Number(opt.frozen); // mặc định tắt: chỉ đo được chiều lợi của frozen ngắn, chưa có số cho chiều hại (đạt kế hoạch)
  if (cmd === 'goc') { bang(['đang nhập'], [{}]); console.log('\nÔ được đổi: đang nhập → mức cho phép'); for (const [k, D] of Object.entries(DOM)) console.log(`${k} = ${current(k)} → ${D.ord ? `${D.v[0]} … ${D.v.at(-1)}, bước ${n2(Number(D.v[1]) - Number(D.v[0]))}` : D.v.join(' / ')}`); console.log(`sales.uuTien = ${current('sales.uuTien')} → ${UU.join(' / ')} …`); }
  else if (cmd === 'cham') bang(['đang nhập', ...files.map((f) => f.replace(/^.*\//, '').replace('.json', '').slice(0, 13))], [{}, ...files.map(doc)]);
  else if (cmd === 'quanh') {
    const p = doc(files[0]), g = cham(p), in_ = (k: string, v: V) => { const c = cham(dat(p, k, v)); return { k, v, tb: c.tb - g.tb, xau: c.xau - g.xau, cs: c.roi[0] - g.roi[0] }; };
    console.log(`Gốc: TB ${n2(g.tb)} · xấu nhất ${n2(g.xau)} · cơ sở ${n2(g.roi[0])}\nTRẢ TỪNG Ô VỀ NHƯ ĐANG NHẬP (âm = ô đó đáng giữ): TB | xấu nhất | cơ sở`);
    for (const x of Object.keys(p).map((k) => in_(k, current(k))).sort((a, b) => a.tb - b.tb)) console.log(`  ${x.k}: ${p[x.k]} → ${x.v}`.padEnd(66), `${sg(x.tb)} | ${sg(x.xau)} | ${sg(x.cs)}`);
    console.log('ĐỔI THÊM MỘT Ô (20 nước tốt nhất theo TB):');
    for (const x of keBen(p).flatMap(([k, v]) => { try { return [in_(k, v)]; } catch { return []; } }).sort((a, b) => b.tb - a.tb).slice(0, 20)) console.log(`  ${x.k}: ${at(p, x.k)} → ${x.v}`.padEnd(66), `${sg(x.tb)} | ${sg(x.xau)} | ${sg(x.cs)}`);
  } else if (cmd === 'do') { const q = leo(opt.tu ? doc(opt.tu) : {}, Number(opt.chac ?? 0.3), 0.03, Number(opt.giay ?? 50), (opt.khoa ?? '').split(',')); bang(['tìm được'], [q]); console.log(JSON.stringify(q)); }
  else console.log('Lệnh: goc | cham <pa.json> [<pa2.json> …] | quanh <pa.json> | do [tu=pa.json] [chac=0.3] [giay=50] [khoa=ô,ô]   (thêm frozen=1 ở mọi lệnh để tính ô sc.frozenPeriodWeeks: chỉ thấy chiều lợi)');
}
