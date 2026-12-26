/**
 * BỘ CHẤM PHƯƠNG ÁN ROUND 3 (24/12/2026) — model web đang chạy (mức giao neo Round 2 thật) + 10 tình huống có trọng số.
 * Mỗi tình huống tính ROI KỲ VỌNG khi mức giao còn lệch ngẫu nhiên ±0,7 điểm (sai số đoán chéo R1 ↔ R2), vì phạt gấp đôi mà thưởng chỉ một nửa.
 * Đóng gói một file cho AI khác: npx tsx scripts/dong-goi-chatgpt.ts <thư mục>.
 *   goc                         các ô được đổi và mức cho phép
 *   cham <pa.json> [<pa2.json>] bảng 10 tình huống
 *   chitiet <pa.json> [<pa2.json>] giờ dây chuyền và các dòng tiền đổi từ €1.000
 *   quanh <pa.json>             bỏ từng ô, và thử mức kế bên của MỌI ô
 *   ncc <pa.json> [nl=Orange] [nha="AA Packs"]  mọi nhà cung cấp (hoặc một nhà), mỗi nhà với điều khoản tốt nhất của chính nhà đó
 *   do [tu=pa.json] [chac=0.3] [khoa=ops.shifts,…]  leo dốc từ bộ đang nhập hoặc từ một phương án; điểm = (1 − chac) × TB + chac × xấu nhất; ô trong khoa giữ nguyên
 *   xacsuat <pa.json> [<pa2.json> …] [lan=200] [hat=1]  bốc ngẫu nhiên MỌI giả định cùng lúc: phân phối ROI, và bộ đầu hơn các bộ sau bao nhiêu phần số lần
 *           thêm cung=0.5 để các cú sốc xấu xảy ra CÙNG LÚC (tương quan 0,5) · rong=gioChay:0.05:0.03 để đổi giữa và độ lệch của một giả định
 *   hs=lateLines20:0.0219,…     (mọi lệnh) thử với hệ số của mình mà không sửa file; tình huống nào đổi hệ số đó thì đổi theo cùng tỷ lệ
 *   gio=1.1 cv=0.32 ngay=182    (cham, chitiet, quanh, do) dây chuyền phải chạy thêm 10% giờ · tải tuần dao động 32% · phí Conventional tính 182 ngày
 *   cau=1.05                    (cham, chitiet, quanh) nhu cầu thật cao hơn Weekly demand 5%, forecast giữ nguyên: doanh thu, giờ máy, đệm cùng đổi
 * Phương án = CHỈ các ô đổi so với bộ R3 đang nhập, vd {"sales.customers.SAVE.orderDeadline":"12.00","sales.uuTien":"SAVE>Convi>Super"}.
 */
import { COEFFS } from '../src/model/assumptions';
import { readFileSync } from 'node:fs';
import { build, current, DIEU_KHOAN, DOM, EXTRA, giaTri, mien, type Plan, type V } from './bo-cong-cu-r3';
import { d, START as S0, withC } from './do-phuong-an-r3';
import type { ComponentKey } from '../src/data/types';
import type { Inputs, Results } from '../src/model/types';
import { forecastEffect } from '../src/model/forecast';
import { slNeo, type SlNeo } from '../src/model/neoR2';
import { applyVmi } from '../src/model/round3';
import { salesOption, simulateSales } from '../src/model/sales';
import { getCalibration, neoRef, playedRef, simulate } from '../src/model/simulate';
import { validateDept } from '../src/sync/limits';

const START = structuredClone(S0);
for (const t of Object.values(START.sales.customers)) t.ciGame = null;
const LATE = (a: number, b: number, c: number) => ({ lateLines14: a, lateLines17: b, lateLines20: c });
/** Tình huống: trọng số (Σ = 1) và hệ số đổi tạm. Trọng số là đánh giá chủ quan, không phải số đo. */
export const SCEN: { name: string; w: number; c: Record<string, number> }[] = [
  { name: 'cơ sở (như web)', w: 0.14, c: {} },
  { name: 'làm thêm giờ hại gấp đôi', w: 0.08, c: { slAdherenceLog: 0.16 } },
  { name: 'thuê kho thì hết trễ', w: 0.18, c: { lateLinesOutsourced: 0 } },
  { name: 'trễ mạnh như thí nghiệm vòng thử', w: 0.1, c: LATE(0.005, 0.0105, 0.021) },
  { name: 'trễ yếu', w: 0.1, c: LATE(0.002, 0.004, 0.015) },
  { name: 'luật ưu tiên vô tác dụng', w: 0.1, c: { shortagePriorityEffectR2: 0 } },
  { name: 'đệm, chu kỳ chỉ được nửa tác dụng', w: 0.12, c: { slSimEffect: 0.5 } },
  { name: 'vòng xui: hụt thêm 0,5 điểm', w: 0.08, c: { slExtraShort: 0.005 } },
  { name: 'nửa tác dụng và hụt thêm 0,5', w: 0.05, c: { slSimEffect: 0.5, slExtraShort: 0.005 } },
  { name: 'deadline không có tác dụng', w: 0.05, c: LATE(0, 0, 0) },
];
/** Hệ số người kiểm chéo được thử đổi từ dòng lệnh (hs=tên:giá trị). */
export const HE_SO = ['lateLines14', 'lateLines17', 'lateLines20', 'lateLinesOutsourced', 'shortagePriorityEffectR2', 'slSimEffect', 'slAdherenceLog', 'slPerAdherence', 'slExtraShort', 'frozenEffectR2', 'shelfLifeByCustomer'] as const;
/** Đặt hệ số nền; tình huống đang đổi cùng hệ số đó thì giữ nguyên tỷ lệ so với nền cũ (0 vẫn là 0). Trả hàm hoàn lại. */
export function datHeSo(hs: string): () => void {
  const cu = SCEN.map((s) => ({ ...s.c })), nen: [string, number][] = [];
  for (const x of hs.split(',').filter(Boolean)) {
    const [k, v] = x.split(':'), y = Number(v);
    if (!(HE_SO as readonly string[]).includes(k) || !Number.isFinite(y)) throw new Error(`Không hiểu "${x}". Hệ số thử được: ${HE_SO.join(', ')}; viết như lateLines20:0.0219`);
    const c = COEFFS[k as (typeof HE_SO)[number]], truoc = c.value; nen.push([k, truoc]); c.value = y;
    for (const s of SCEN) if (k in s.c && truoc) s.c[k] *= y / truoc;
  }
  return () => { for (const [k, v] of nen) COEFFS[k as (typeof HE_SO)[number]].value = v; SCEN.forEach((s, i) => { s.c = cu[i]; }); };
}
export const SD = 0.007;
const Z = [-1.5341, -0.8871, -0.4888, -0.1573, 0.1573, 0.4888, 0.8871, 1.5341]; // 8 điểm phân vị chuẩn
const shift = (n: SlNeo, x: number): SlNeo => ({ ...n, customers: Object.fromEntries(Object.entries(n.customers).map(([c, v]) => {
  const ol = Math.min(1, v.orderLines + x), q = v.orderLines < 1 ? (1 - ol) / (1 - v.orderLines) : 1;
  return [c, { ...v, orderLines: ol, pieces: 1 - Math.min(1, (1 - v.pieces) * q), orders: 1 - Math.min(1, (1 - v.orders) * q) }];
})) });
export interface Diem { roi: number[]; tb: number; xau: number; giao: Record<string, number>[]; r: Results }
/** ROI kỳ vọng (%) ở từng tình huống. Tình huống chỉ chạm mức giao nên chạy cả model một lần, tính lại riêng doanh thu. */
export const cham = (p: Plan, sd = SD): Diem => chamInputs(build(p), sd);
/** Như `cham` nhưng nhận thẳng bộ quyết định đầy đủ: dùng cho ô mà phương án JSON chưa có (bỏ mã, dual sourcing, thêm dây chuyền / máy trộn…). */
export function chamInputs(i: Inputs, sd = SD): Diem {
  const r = simulate(i, d), ii = applyVmi(i, d), mi = forecastEffect(ii, d).modelInputs, ref = neoRef(d), f = r.finance, giao: Diem['giao'] = [];
  const roi = SCEN.map((s) => withC(s.c, () => {
    const n = slNeo(d, ii, mi, r.ops, ref);
    if (!n) { giao.push(Object.fromEntries(r.sales.customers.map((c) => [c.customer, c.slOrderLines]))); return f.roi * 100; } // xa Round 2: chuỗi cũ
    giao.push(Object.fromEntries(Object.entries(n.customers).map(([c, v]) => [c, v.orderLines])));
    const rev = Z.reduce((a, z) => a + simulateSales(d, r.sc, ii, undefined, shift(n, sd * z)).realizedRevenue, 0) / Z.length;
    return ((f.operatingProfit + rev - r.sales.realizedRevenue) / f.investment) * 100;
  }));
  return { roi, tb: SCEN.reduce((a, s, k) => a + s.w * roi[k], 0), xau: Math.min(...roi), giao, r };
}
/**
 * Dây chuyền Round 3 phải chạy nhiều giờ hơn dự tính `gio` lần (nhu cầu cao hơn, máy chậm hơn), tải tuần dao động `cv`. Trả hàm hoàn lại.
 * Mốc Round 2 phải tính XONG ở tốc độ thật rồi mới làm chậm máy: tính mốc bằng máy đã chậm thì Round 2 cũng xấu theo, 3 ca trông bền hơn thật.
 * Từ 26/12 giờ làm thêm tính bằng bộ hiệu chỉnh Round 1–3 (playedRef) nên độ dao động phải đặt vào cả bộ đó, xong thì trả lại.
 */
export function ganhNang(gio = 1, cv?: number): () => void {
  const L = d.ops.lines, v0 = L.map((l) => l.speedLph), c = COEFFS.slExtraShort, c0 = c.value, da = playedRef(d)?.cal, cv0 = da?.loadCv ?? 0;
  c.value = c0 + (gio + (cv ?? 0) * 7) * 1e-12; // đổi chữ ký hệ số để hiệu chỉnh và mốc được dựng riêng, không đè lên bản chuẩn
  if (cv !== undefined) { getCalibration(d).loadCv = cv; if (da) da.loadCv = cv; }
  neoRef(d); L.forEach((l, j) => { l.speedLph = v0[j] / gio; });
  return () => { L.forEach((l, j) => { l.speedLph = v0[j]; }); c.value = c0; if (da) da.loadCv = cv0; };
}
/**
 * Nhu cầu thật gấp `k` lần Weekly demand mà forecast vẫn để như cũ (Info Center có "volume factor" tối đa ±10%; chưa vòng nào thấy nó chạy).
 * Khác `gio`: doanh thu, mua hàng, đệm và giờ máy CÙNG đổi. Đi qua đúng đường khuyến mãi của model, nên mọi khách phải đang ở mức khuyến mãi khác Round 0
 * (đúng với bộ đang nhập và mọi bộ đang xét). Mức khuyến mãi đã chơi thì model lấy thẳng nhu cầu thật của Round 1–3, nên nhân `k` vào cả bảng đó.
 * Mốc Round 2 và bộ hiệu chỉnh Round 1–3 tính xong trước nên không đổi. Trả hàm hoàn lại.
 */
export function datCau(k = 1): () => void {
  neoRef(d); playedRef(d);
  const da = d.roundsPlayed, nhan = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).map(([a, b]) => [a, typeof b === 'number' ? b * k : nhan(b as object)])) as T;
  if (da) d.roundsPlayed = da.map((r) => ({ ...r, game: { ...r.game, demand: nhan(r.game.demand) } }));
  const rows = d.sales.customerProduct, u0 = rows.map((r) => r.promoUplift), lv = salesOption(d, 'promotionalPressure')!.levels!, light = lv[Object.keys(lv).find((x) => /^light$/i.test(x))!], max0 = light.max;
  light.max = 9; rows.forEach((r, j) => { r.promoUplift = (1 + u0[j]) / k - 1; }); // max: để phép chia này không bị hiểu nhầm là mã bán chậm
  return () => { light.max = max0; rows.forEach((r, j) => { r.promoUplift = u0[j]; }); d.roundsPlayed = da; };
}
/** Độ rộng khi bốc ngẫu nhiên: [giữa, độ lệch, thấp nhất, cao nhất]. Giữa và độ lệch lấy theo số đo (ghi bên phải), nới thêm một chút [suy luận]. */
export const DO_RONG = {
  tre20: [1.95, 0.5, 0, 4], // điểm; hồi quy 1,75 ± 0,32 và 2,19 ± 0,37, thí nghiệm vòng thử 2,12
  tre17: [0.65, 0.4, 0, 2], // điểm; hồi quy 0,39 ± 0,32 và 1,31 ± 0,52
  uuTien: [0.8, 0.4, -0.3, 1.4], // phần của mô phỏng; vòng thử t = −3,2
  dem: [0.9, 0.3, 0.1, 1.6], // phần của mô phỏng (đệm, chu kỳ, horizon); đoán ngược Round 1 khớp nhất ở 1
  xui: [0, 0.7, -2.5, 2.5], // điểm, chung cả ba khách; sai số đoán chéo R1 ↔ R2
  lamThem: [0.08, 0.03, 0, 0.25], // mất 1 điểm đạt kế hoạch thì hụt tăng; hồi quy 0,06–0,10 ± 0,02
  gioChay: [0.02, 0.04, -0.08, 0.15], // nhu cầu Round 3 cao hơn dự tính → giờ chạy tăng; Round 2 thật tăng 1,6–2,1% so với forecast
  taiDaoDong: [0.25, 0.03, 0.17, 0.36], // Round 1, 2 suy ra 0,21–0,23; web hiệu chỉnh từ R0 0,27
} as const satisfies Record<string, readonly [number, number, number, number]>;
/** Chiều XẤU của từng giả định: +1 = càng cao càng hại, −1 = càng thấp càng hại. */
const CHIEU_XAU: Record<keyof typeof DO_RONG, 1 | -1> = { tre20: 1, tre17: 1, uuTien: -1, dem: -1, xui: 1, lamThem: 1, gioChay: 1, taiDaoDong: 1 };
/** Đổi giữa và độ lệch của vài giả định: "gioChay:-0.008:0.02,taiDaoDong:0.23:0.03". Trả hàm hoàn lại. */
export function datDoRong(rong: string): () => void {
  const D = DO_RONG as unknown as Record<string, number[]>, cu = Object.fromEntries(Object.entries(D).map(([k, v]) => [k, [...v]]));
  for (const x of rong.split(',').filter(Boolean)) { const [k, m, s] = x.split(':'); if (!D[k] || !Number.isFinite(Number(m)) || !Number.isFinite(Number(s))) throw new Error(`Không hiểu "${x}". Viết như gioChay:0.05:0.03; tên được dùng: ${Object.keys(D).join(', ')}`); D[k][0] = Number(m); D[k][1] = Number(s); }
  return () => { for (const [k, v] of Object.entries(cu)) D[k].splice(0, 4, ...v); };
}
/**
 * Bốc `lan` bộ giả định ngẫu nhiên cùng lúc (có hạt giống nên chạy lại ra đúng số cũ). Thêm: 35% khả năng thuê kho thì hết trễ (`het` = 0), 15% khả năng Conventional tốn thêm tới 15% (`phi`).
 * `cung` (0–1): phần chung của các cú sốc. 0 = từng giả định bốc riêng. 0,5 = gặp vòng xấu thì mọi thứ CÙNG ngả về phía xấu (hệ số tương quan từng cặp 0,5). Độ rộng từng giả định không đổi.
 */
export function bocSo(lan = 200, hat = 1, cung = 0) {
  const may = (h: number) => { const u = () => (h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296; return { u, g: () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u()) }; };
  const { u, g } = may(hat * 7919 + 17), chung = may(hat * 104729 + 91), a1 = Math.sqrt(cung), a2 = Math.sqrt(1 - cung); let vong = 0; // `chung` dùng dãy số riêng nên cung = 0 ra đúng số cũ
  const boc = (k: keyof typeof DO_RONG) => { const [m, s, a, b] = DO_RONG[k]; return Math.min(b, Math.max(a, m + s * (a2 * g() + a1 * CHIEU_XAU[k] * vong))); };
  return Array.from({ length: lan }, (_, k) => {
    vong = chung.g();
    const t20 = boc('tre20') / 100, t17 = Math.min(t20, boc('tre17') / 100), uu = boc('uuTien'), dem = boc('dem'), xui = boc('xui') / 100, lt = boc('lamThem'), gio = 1 + boc('gioChay'), cv = boc('taiDaoDong'), het = u() < 0.35 ? 0 : 1, phi = u() < 0.15 ? u() * 0.15 : 0;
    return { k, t20, t17, uu, dem, xui, lt, gio, cv, het, phi, vong };
  });
}
/** ROI (%) của từng bộ quyết định nếu thế giới đúng như một lần bốc. Mọi hệ số phải đặt xong TRƯỚC khi làm chậm máy, không thì mốc Round 2 bị tính lại bằng máy chậm. */
export function roiKhi(is: Inputs[], b: ReturnType<typeof bocSo>[number]): number[] {
  const ngay = COEFFS.outsourceFgDays as { value: number }, ngay0 = ngay.value, tra = datHeSo(`lateLines14:${b.t17 * 0.46},lateLines17:${b.t17},lateLines20:${b.t20},shortagePriorityEffectR2:${b.uu},slSimEffect:${b.dem},slExtraShort:${b.xui + (b.k + 1) * 1e-12},slAdherenceLog:${b.lt},lateLinesOutsourced:${b.het}`);
  ngay.value = ngay0 * (1 + b.phi); const boNang = ganhNang(b.gio, b.cv);
  try { return is.map((i) => simulate(i, d).finance.roi * 100); } finally { boNang(); ngay.value = ngay0; tra(); }
}
/** Bốc ngẫu nhiên MỌI giả định cùng lúc. Trả ROI (%) [lần bốc][phương án]. */
export const xacSuat = (ps: Plan[], lan = 200, hat = 1, cung = 0): number[][] => { const is = ps.map(build); return bocSo(lan, hat, cung).map((b) => roiKhi(is, b)); };
/** Tóm tắt một lần bốc: trung bình, các mức 5 / 25 / 50 / 75 / 95%, thấp nhất, và phần số lần vượt một mốc ROI. */
export function tomTat(x: number[]) { const a = [...x].sort((p, q) => p - q), q = (p: number) => a[Math.min(a.length - 1, Math.floor(p * a.length))]; return { tb: x.reduce((s, v) => s + v, 0) / x.length, p5: q(0.05), p25: q(0.25), p50: q(0.5), p75: q(0.75), p95: q(0.95), min: a[0], tren: (m: number) => x.filter((v) => v > m).length / x.length }; }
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
/** Vì sao ROI ra như vậy: giờ dây chuyền và các dòng tiền lệch từ €1.000 so với bộ đang nhập. */
export function chiTiet(ten: string[], ps: Plan[]) {
  const r = ps.map((p) => simulate(build(p), d)), e = (x: number) => Math.round(x).toLocaleString('vi-VN'), dong = (t: string, f: (x: Results) => string) => console.log(t.slice(0, 44).padEnd(46) + r.map((x) => f(x).padStart(15)).join(''));
  console.log(`${'[model], tình huống như web, không nhiễu'.padEnd(46)}${ten.map((t) => t.padStart(15)).join('')}`);
  dong('ROI %', (x) => n2(x.finance.roi * 100)); dong('Operating profit €', (x) => e(x.finance.operatingProfit)); dong('Investment €', (x) => e(x.finance.investment));
  for (const [t, f] of [['Giờ ca / tuần', (l) => l.regularHours], ['Giờ chạy', (l) => l.run], ['Giờ đổi mã', (l) => l.changeover], ['Giờ hỏng máy', (l) => l.breakdown], ['Tổng giờ cần', (l) => l.needHours], ['Làm thêm giờ', (l) => l.overtime], ['Thuê ngoài', (l) => l.outsourced]] as [string, (l: Results['ops']['line']) => number][]) dong(`Dây chuyền: ${t}`, (x) => f(x.ops.line).toFixed(1));
  dong('Dây chuyền: đạt kế hoạch %', (x) => n2(x.ops.line.planAdherence * 100));
  for (const c of r[0].sales.customers) dong(`Giao ${c.customer} %`, (x) => n2(x.sales.customers.find((y) => y.customer === c.customer)!.slOrderLines * 100));
  const tien = (x: Results, t: string) => x.finance.rows.filter((y) => !y.isTotal && y.label === t).reduce((s, y) => s + y.value, 0); // dò theo tên: bộ thuê kho có thêm dòng
  for (const t of new Set(r.flatMap((x) => x.finance.rows.filter((y) => !y.isTotal).map((y) => y.label)))) { const v = r.map((x) => tien(x, t)); if (Math.max(...v.map((x) => Math.abs(x - v[0]))) >= 1000) dong(`€ ${t}`, (x) => e(tien(x, t))); }
}
const UU = ['Proportional', 'SAVE>Convi>Super', 'SAVE>Super>Convi', 'Convi>SAVE>Super', 'Super>SAVE>Convi'];
const MOI_O = { ...DOM, ...DIEU_KHOAN };
/** Các mức kế bên của mọi ô, kể cả điều khoản hợp đồng (ô bậc: ±1, ±2, ±4 bậc; ô chọn: mọi lựa chọn). */
export function keBen(p: Plan, buoc = [1, 2, 4]): [string, V][] {
  const out: [string, V][] = UU.map((v) => ['sales.uuTien', v]);
  for (const k of Object.keys(MOI_O)) {
    const cur = giaTri(p, k), D = mien(p, k)!;
    if (!D.ord) { for (const v of D.v) out.push([k, v]); continue; }
    const j = D.v.findIndex((x) => Math.abs(Number(x) - Number(cur)) < 1e-9);
    for (const b of buoc) for (const m of [j - b, j + b]) if (j >= 0 && D.v[m] !== undefined) out.push([k, D.v[m]]);
  }
  return out.filter(([k, v]) => v !== giaTri(p, k));
}
/** Đặt một ô; ô về đúng mức nền (của nhà cung cấp đang chọn) thì bỏ khỏi phương án. */
const dat = (p: Plan, k: string, v: V): Plan => { const q = { ...p }; delete q[k]; return v === giaTri(q, k) ? q : { ...q, [k]: v }; };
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
/**
 * Mọi nhà cung cấp của một nguyên liệu, mỗi nhà với điều khoản TỐT NHẤT của chính nhà đó: bắt đầu từ niêm yết rồi leo từng ô, thử hết mọi mức
 * (reliability cam kết, quality, trade unit, delivery window, thời hạn trả, transport, VMI, đệm và cỡ lô của nguyên liệu đó) cho tới khi không hơn được nữa.
 * Nhà đang dùng cũng được leo y như vậy, nên so hai dòng là so hai nhà, không lẫn phần lời do chỉnh đệm.
 */
export function quetNha(p: Plan, c: ComponentKey, chac = 0.3, chi?: string): { nha: string; dangDung: boolean; q: Plan; tb: number; xau: number }[] {
  const o = [`purchasing.agreedReliability.${c}`, ...Object.keys(DIEU_KHOAN).filter((k) => k.startsWith(`purchasing.terms.${c}.`)), `purchasing.vmi.${c}`, `sc.components.${c}.safetyStockWeeks`, `sc.components.${c}.lotSizeWeeks`];
  const val = (q: Plan) => { try { return diem(cham(q), chac); } catch { return -99; } }, kNha = `purchasing.suppliers.${c}`, dang = current(kNha);
  return DOM[kNha].v.filter((nha) => !chi || nha === chi).map((nha) => {
    let q: Plan = nha === dang ? { ...p } : { ...Object.fromEntries(Object.entries(p).filter(([k]) => !o.includes(k))), [kNha]: nha }, best = val(q), truoc = -99;
    while (best > truoc + 1e-6) { truoc = best; for (const k of o) for (const v of mien(q, k)!.v) { const q1 = dat(q, k, v), s = val(q1); if (s > best + 1e-6) { best = s; q = q1; } } }
    const x = cham(q); return { nha: String(nha), dangDung: nha === dang, q, tb: x.tb, xau: x.xau };
  }).sort((a, b) => b.tb - a.tb);
}
if (/cham-r3|tfc-r3/.test(process.argv[1] ?? '')) {
  const [cmd, ...rest] = process.argv.slice(2), files = rest.filter((x) => !x.includes('=')), opt = Object.fromEntries(rest.filter((x) => x.includes('=')).map((x) => x.split('=')));
  const doc = (f: string): Plan => { const j = JSON.parse(readFileSync(f, 'utf8')); return j.phuongAn ?? j; };
  if (opt.frozen) COEFFS.frozenEffectR2.value = Number(opt.frozen); // mặc định tắt: chỉ đo được chiều lợi của frozen ngắn, chưa có số cho chiều hại (đạt kế hoạch)
  if (opt.hs) { datHeSo(opt.hs); console.log(`ĐANG THỬ HỆ SỐ RIÊNG: ${opt.hs}`); }
  if (opt.ngay) { COEFFS.outsourceFgDays.value = Number(opt.ngay); console.log(`ĐANG THỬ: phí Conventional tính ${opt.ngay} ngày`); }
  if (cmd !== 'xacsuat' && (opt.gio || opt.cv)) { ganhNang(Number(opt.gio ?? 1), opt.cv === undefined ? undefined : Number(opt.cv)); console.log(`ĐANG THỬ: dây chuyền chạy ${opt.gio ?? 1} lần số giờ, tải tuần dao động ${opt.cv ?? 'như web'}`); }
  if (opt.cau) { if (!['cham', 'chitiet', 'quanh'].includes(cmd)) throw new Error('cau= chỉ dùng với cham, chitiet, quanh'); for (const p of files.map(doc)) for (const [c, t] of Object.entries(build(p).sales.customers)) if (/^light$/i.test(t.promotionalPressure)) throw new Error(`cau= không tính được khi ${c} khuyến mãi Light (bằng Round 0)`); datCau(Number(opt.cau)); console.log(`ĐANG THỬ: nhu cầu thật gấp ${opt.cau} lần Weekly demand, forecast giữ nguyên`); }
  if (cmd === 'goc') { bang(['đang nhập'], [{}]); console.log(`\nHệ số thử được bằng hs=…: ${HE_SO.map((k) => `${k} ${COEFFS[k].value}`).join(' · ')}`); const in_ = (o: typeof DOM) => { for (const [k, D] of Object.entries(o)) console.log(`${k} = ${current(k)} → ${D.ord ? `${D.v[0]} … ${D.v.at(-1)}, bước ${n2(Number(D.v[1]) - Number(D.v[0]))}` : D.v.join(' / ')}`); };
    console.log('\nÔ được đổi (đang nhập → mức cho phép), `quanh` và `do` tự thử hết:'); in_(MOI_O); console.log('\nChấm được bằng `cham` nhưng `quanh` và `do` không tự đổi (trừ sales.uuTien), vì model chỉ thấy một nửa: khuyến mãi (chưa tính nhu cầu giật mạnh hơn), kiểm hàng (chỉ thấy phí), forecast (hạ xuống là cắt đệm trá hình), frozen (cần thêm frozen=1):'); in_(EXTRA); }
  else if (cmd === 'cham') bang(['đang nhập', ...files.map((f) => f.replace(/^.*\//, '').replace('.json', '').slice(0, 13))], [{}, ...files.map(doc)]);
  else if (cmd === 'chitiet') chiTiet(['đang nhập', ...files.map((f) => f.replace(/^.*\//, '').replace('.json', '').slice(0, 13))], [{}, ...files.map(doc)]);
  else if (cmd === 'quanh') {
    const p = doc(files[0]), g = cham(p), in_ = (k: string, v: V) => { const c = cham(dat(p, k, v)); return { k, v, tb: c.tb - g.tb, xau: c.xau - g.xau, cs: c.roi[0] - g.roi[0] }; };
    console.log(`Gốc: TB ${n2(g.tb)} · xấu nhất ${n2(g.xau)} · cơ sở ${n2(g.roi[0])}\nTRẢ TỪNG Ô VỀ NHƯ ĐANG NHẬP (âm = ô đó đáng giữ): TB | xấu nhất | cơ sở`);
    for (const x of Object.keys(p).map((k) => { const q = { ...p }; delete q[k]; return in_(k, giaTri(q, k)); }).sort((a, b) => a.tb - b.tb)) console.log(`  ${x.k}: ${p[x.k]} → ${x.v}`.padEnd(66), `${sg(x.tb)} | ${sg(x.xau)} | ${sg(x.cs)}`);
    console.log('ĐỔI THÊM MỘT Ô (20 nước tốt nhất theo TB):');
    for (const x of keBen(p).flatMap(([k, v]) => { try { return [in_(k, v)]; } catch { return []; } }).sort((a, b) => b.tb - a.tb).slice(0, 20)) console.log(`  ${x.k}: ${giaTri(p, x.k)} → ${x.v}`.padEnd(66), `${sg(x.tb)} | ${sg(x.xau)} | ${sg(x.cs)}`);
  } else if (cmd === 'xacsuat') {
    const ten = ['đang nhập', ...files.map((f) => f.replace(/^.*\//, '').replace('.json', ''))], traRong = datDoRong(opt.rong ?? ''), x = xacSuat([{}, ...files.map(doc)], Number(opt.lan ?? 200), Number(opt.hat ?? 1), Number(opt.cung ?? 0)), cot = (k: number) => x.map((r) => r[k]), pc = (v: number) => `${Math.round(v * 100)}%`;
    traRong(); console.log(`${x.length} lần bốc ngẫu nhiên mọi giả định cùng lúc, hạt giống ${opt.hat ?? 1}${opt.cung ? `, cú sốc đi cùng nhau ${opt.cung}` : ''}${opt.rong ? `, độ rộng đổi ${opt.rong}` : ''} [model; độ rộng: suy luận]\n${'ROI %'.padEnd(18)}${['TB', '5%', '25%', 'giữa', '75%', '95%', 'thấp nhất', 'trên 31,33', 'trên 34'].map((s) => s.padStart(11)).join('')}`);
    ten.forEach((t, k) => { const s = tomTat(cot(k)); console.log(t.padEnd(18) + [n2(s.tb), n2(s.p5), n2(s.p25), n2(s.p50), n2(s.p75), n2(s.p95), n2(s.min), pc(s.tren(31.33)), pc(s.tren(34))].map((v) => v.padStart(11)).join('')); });
    for (let a = 1; a < ten.length; a++) for (let b = 0; b < a; b++) { const v = x.map((r) => r[a] - r[b]), s = tomTat(v); console.log(`${ten[a]} hơn ${ten[b]}: ${pc(s.tren(0))} số lần · TB ${sg(s.tb)} · 5% xấu ${sg(s.p5)} · xấu nhất ${sg(s.min)}`); }
  } else if (cmd === 'ncc') {
    const p = doc(files[0]), g = cham(p); console.log(`Gốc: TB ${n2(g.tb)} · xấu nhất ${n2(g.xau)}. Mỗi nhà với điều khoản tốt nhất của chính nhà đó: TB | xấu nhất so với gốc`);
    for (const c of (opt.nl ? [opt.nl] : Object.keys(START.sc.components)) as ComponentKey[]) for (const x of quetNha(p, c, 0.3, opt.nha)) console.log(`  ${c}: ${x.nha}${x.dangDung ? ' (đang dùng)' : ''}`.padEnd(48), `${sg(x.tb - g.tb)} | ${sg(x.xau - g.xau)}`.padEnd(18), Object.entries(x.q).filter(([k, v]) => p[k] !== v && !k.includes('suppliers')).map(([k, v]) => `${k.replace(/^(purchasing\.(terms\.)?|sc\.components\.)/, '').replace(`.${c}`, '').replace(`${c}.`, '')} ${v}`).join(' · '));
  } else if (cmd === 'do') { const q = leo(opt.tu ? doc(opt.tu) : {}, Number(opt.chac ?? 0.3), 0.03, Number(opt.giay ?? 50), (opt.khoa ?? '').split(',')); bang(['tìm được'], [q]); console.log(JSON.stringify(q)); }
  else console.log('Lệnh: goc | cham <pa.json> [<pa2.json> …] | chitiet <pa.json> [<pa2.json> …] | quanh <pa.json> | ncc <pa.json> [nl=Orange] | xacsuat <pa.json> [<pa2.json> …] [lan=200] [hat=1] [cung=0.5] [rong=gioChay:0.05:0.03] | do [tu=pa.json] [chac=0.3] [giay=50] [khoa=ô,ô]   (mọi lệnh: thêm frozen=1 để tính ô sc.frozenPeriodWeeks, chỉ thấy chiều lợi; thêm hs=lateLines20:0.0219,slSimEffect:0.65 để thử hệ số của mình; gio=1.1 dây chuyền phải chạy thêm 10% giờ; cv=0.32 tải tuần dao động 32%; ngay=182 số ngày tính phí Conventional; cau=1.05 nhu cầu thật cao hơn Weekly demand 5%, có cả doanh thu)');
}
