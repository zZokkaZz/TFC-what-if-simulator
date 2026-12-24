/**
 * SO ROUND 3 (trước khi nộp) VỚI ROUND 2, từng ô và từng mức giá — cho notes/R3_official_doc_file.md. Không dùng model.
 *   1. ô đang nhập R3 = bộ đã nộp R2 (decision log kết quả R2)?   2. máy   3. 22 NCC   4. bảng CI khách   5. bảng CI NCC
 *   6. số báo cáo R0–R2 chép trong file R3 = kết quả R2 đã lưu?
 * Bảng CI đo từ hợp đồng khác nhau ở mỗi round (R1, R2, R3) nên so MỨC CHÊNH giữa hai mức của cùng một ô, không so CI tuyệt đối.
 *   npx tsx scripts/so-r3-r2.ts            → liệt kê ô khác + số ô đã so
 */
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import r0j from '../src/data/official/round0.json';
import r2j from '../src/data/official/round2.json';
import r3j from '../src/data/official/round3.json';
import kqj from '../src/data/official/round2_results.json';
import type { OfficialR2Data } from '../src/data/officialR2Types';
import type { OfficialR3Data } from '../src/data/officialR3Types';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const r2 = r2j as unknown as OfficialR2Data, r3 = r3j as unknown as OfficialR3Data, kq = kqj as any, r0 = r0j as any;
type Cell = string | number | boolean | null;
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const read = (file: string) => { const wb = XLSX.readFile(file); return (tab: string) => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[tab], { header: 1, raw: true, defval: null, blankrows: false }); };
const f2 = read('data/official/TFC_Official_R2.xlsx'), f3 = read('data/official/TFC_Official_R3.xlsx');
export interface Diff { nhom: string; o: string; r2: unknown; r3: unknown }
export const diffs: Diff[] = [];
export const soO: Record<string, number> = {};
const yn = (v: unknown) => (v === true || /^(✓|yes|true)$/i.test(str(v)) ? 'yes' : v === false || /^(✗|no|false)$/i.test(str(v)) ? 'no' : v);
const same = (a0: unknown, b0: unknown, a = yn(a0), b = yn(b0)) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 1e-9 : str(a).toLowerCase() === str(b).toLowerCase());
function cmp(nhom: string, o: string, a: unknown, b: unknown) { soO[nhom] = (soO[nhom] ?? 0) + 1; if (!same(a, b)) diffs.push({ nhom, o, r2: a, r3: b }); }

// 1. Quyết định: R3 đang nhập ↔ decision log Round 2 (bộ đã nộp)
{
  const D = kq.decisions, o = r3.ops.decisions, N = 'Quyết định';
  for (const [s, on] of Object.entries(o.inspectionBySupplier)) cmp(N, `Kiểm hàng ${s}`, D.ops[`Raw materials inspection: ${s}`], on);
  cmp(N, 'Kho NL chỗ', D.ops['Raw materials warehouse: Number of pallet locations'], o.rmPalletLocations);
  cmp(N, 'Kho NL FTE', D.ops['Raw materials warehouse: Number of permanent employees (FTE)'], o.rmFte);
  cmp(N, 'Intake', D.ops['Raw materials warehouse: Intake time (days)'], o.intakeDays);
  cmp(N, 'Máy trộn', D.ops.Mixer, o.mixers[0]);
  const find = (re: RegExp) => { const k = Object.keys(D.ops).filter((x) => re.test(x)); if (k.length !== 1) throw new Error(`decision log R2: ${re} → ${k.join(' | ')}`); return D.ops[k[0]]; };
  const L = o.lineSettings[o.lines[0]];
  cmp(N, 'Dây chuyền', find(/^(Line settings: )?Bottling line$/), o.lines[0]);
  cmp(N, 'Số ca', find(/Number of shifts/), L.shifts); cmp(N, 'SMED', find(/SMED/), L.smed); cmp(N, 'Increase speed', find(/Increase speed/), L.increaseSpeed);
  cmp(N, 'Preventive maintenance', find(/Preventive maintenance/), o.preventiveMaintenance); cmp(N, 'Training', find(/Solve breakdowns/), o.breakdownTraining);
  const fg = Object.keys(D.ops).filter((k) => /Number of (pallet locations|permanent employees)/.test(k) && !/Raw materials/.test(k));
  cmp(N, 'Kho TP chỗ', D.ops[fg.find((k) => /pallet locations/.test(k))!], o.fgPalletLocations); cmp(N, 'Kho TP FTE', D.ops[fg.find((k) => /employees/.test(k))!], o.fgFte);
  for (const [k, v] of Object.entries(D.ops)) if (/^Allocate products/.test(k)) cmp(N, k, v, true);
}
{
  // Purchasing, Sales, Supply Chain: tab R3_*_decisions ↔ tab R3_SoSanh_round cột Round 2 ↔ bộ B+ đã nộp
  const t = f3('R3_SoSanh_round'), h = t.find((r) => str(r[0]) === 'Phòng')!.map(str);
  const c2 = h.indexOf('Round 2'), c3 = h.findIndex((x) => /^Round 3/.test(x));
  for (const r of t) if (['Purchasing', 'Operations', 'Sales', 'Supply Chain'].includes(str(r[0]))) {
    const o = `${str(r[1])} · ${str(r[2])}`;
    if (/^\(không có ô\)$/.test(str(r[c2]))) { soO['Ô mới (R2 không có)'] = (soO['Ô mới (R2 không có)'] ?? 0) + 1; diffs.push({ nhom: 'Ô mới', o: `${str(r[0])}: ${o}`, r2: 'không có ô', r3: r[c3] }); } else cmp('Bảng so round trong file', o, r[c2], r[c3]);
  }
  const P = kq.decisions.purchasing;
  for (const k of r3.purchasing.contracts) {
    const g = P[k.component];
    for (const [f, v] of [['Contract index', k.contractIndex], ['Quality', k.quality], ['Trade unit', k.tradeUnit], ['Delivery window', k.deliveryWindow]] as const) cmp('Hợp đồng NCC', `${k.supplier} · ${f}`, g[f], v);
    const pt = Object.keys(g).find((x) => /^Payment term/.test(x))!, rel = Object.keys(g).find((x) => /reliability/i.test(x))!;
    cmp('Hợp đồng NCC', `${k.supplier} · Payment term`, g[pt], k.paymentTermWeeks);
    cmp('Hợp đồng NCC', `${k.supplier} · Reliability`, g[rel] > 1 ? g[rel] / 100 : g[rel], k.agreedReliability);
  }
}
// 2. Máy
for (const l of r3.ops.lines) {
  const a = r2.ops.lines.find((x) => x.name === l.name);
  if (!a) { diffs.push({ nhom: 'Máy', o: l.name, r2: 'không có trong danh sách', r3: 'có trong danh sách' }); continue; }
  for (const k of ['capacityLph', 'operators', 'operatorCostPerYear', 'flexPerHour', 'costsPerYear', 'investment', 'formulaChangeoverH', 'sizeChangeoverH', 'tolerances', 'startupLoss'] as const) cmp('Máy', `${l.name} · ${k}`, a[k], l[k]);
}
for (const a of r2.ops.lines) if (!r3.ops.lines.some((x) => x.name === a.name)) diffs.push({ nhom: 'Máy', o: a.name, r2: 'có trong danh sách', r3: 'KHÔNG còn trong danh sách' });
for (const m of r3.ops.mixers) { const a = r2.ops.mixers.find((x) => x.name === m.name)!; for (const k of ['batchMinL', 'batchMaxL', 'costsPerYear', 'costPerHour', 'investment', 'runHoursPerBatch', 'cleaningHours'] as const) cmp('Máy', `${m.name} · ${k}`, a?.[k], m[k]); }

// 3. Thị trường NCC: đọc thẳng 2 tab, mọi cột chung
{
  const H2 = f2('R2_Pur_market').find((r) => str(r[0]) === 'Nguyên liệu')!.map(str), H3 = f3('R3_Pur_market').find((r) => str(r[0]) === 'Component')!.map(str);
  const norm = (x: string) => x.replace(/^(Bóng đèn|popup): /, '@').replace(/ \(niêm yết\)$/, '');
  const m2 = new Map(f2('R2_Pur_market').slice(2).map((r) => [`${str(r[0])}|${str(r[1])}`, r])), m3 = new Map(f3('R3_Pur_market').slice(2).map((r) => [`${str(r[0])}|${str(r[1])}`, r]));
  for (const [k, r] of m3) {
    const a = m2.get(k);
    if (!a) { diffs.push({ nhom: 'Thị trường NCC', o: k, r2: 'không có', r3: 'NCC mới' }); continue; }
    H3.forEach((h, j) => { const i = H2.findIndex((x) => norm(x) === norm(h)); if (j > 2 && i > 2) cmp('Thị trường NCC', `${k} · ${h}`, a[i], r[j]); });
  }
  for (const k of m2.keys()) if (k !== '|' && !m3.has(k) && str(m2.get(k)![1])) diffs.push({ nhom: 'Thị trường NCC', o: k, r2: 'có', r3: 'biến mất' });
}
// 4. CI khách: mức chênh giữa hai mức cùng ô (R3 ↔ bảng R1+R2 trong round0.json)
export const ciMax = { sales: 0, pur: 0, salesN: 0, purN: 0 };
{
  const F: Record<string, string> = { 'Service level (%)': 'serviceLevel', 'Shelf life (%)': 'shelfLife', 'Payment term (weeks)': 'paymentTermWeeks', 'Order deadline': 'orderDeadline', 'Trade unit': 'tradeUnit', 'Promotional pressure': 'promotionalPressure' };
  const key = (f: string, v: unknown) => (f === 'orderDeadline' ? str(v).slice(0, 2) : typeof v === 'number' ? v.toFixed(3) : str(v).toLowerCase());
  for (const c of ['Super', 'Convi', 'SAVE']) for (const [item, f] of Object.entries(F)) {
    const old = new Map<string, number>(r0.ciTables.sales.filter((x: any) => x.round !== 3 && x.customer === c && (x.field === f || x.field === `${f}Low`)).map((x: any) => [key(f, x.value), x.ci]));
    // mức gốc của bảng R1 không có dòng riêng → thêm từ salesBase + điều khoản hợp đồng R0
    const base = r0.sales.contracts.find((k: any) => k.customer === c);
    const bv: Record<string, unknown> = { serviceLevel: base.serviceLevel, shelfLife: base.shelfLife, paymentTermWeeks: base.paymentTermWeeks, orderDeadline: base.orderDeadline, tradeUnit: base.tradeUnit, promotionalPressure: base.promotionalPressure };
    if (!old.has(key(f, bv[f]))) old.set(key(f, bv[f]), r0.ciTables.salesBase[c]);
    const now = r3.sales.negotiate.filter((x) => x.customer === c && x.item === item && x.ci !== null && x.ci > 0.1001 && old.has(key(f, x.tried)) && old.get(key(f, x.tried))! > 0.1001);
    if (now.length < 2) { console.log(`ℹ ${c} ${item}: chỉ ${now.length} mức chung, không so được`); continue; }
    const p = now[now.length - 1], p2 = old.get(key(f, p.tried))!;
    for (const x of now) {
      const a = old.get(key(f, x.tried))! - p2, b = x.ci! - p.ci!;
      ciMax.sales = Math.max(ciMax.sales, Math.abs(a - b)); ciMax.salesN++;
      soO['CI khách'] = (soO['CI khách'] ?? 0) + 1;
      if (Math.abs(a - b) > 0.00035) diffs.push({ nhom: 'CI khách', o: `${c} · ${item} ${x.tried} (so với mức ${p.tried})`, r2: a.toFixed(4), r3: b.toFixed(4) });
    }
  }
}
// 5. CI NCC: 5 NCC đang dùng + 17 NCC khác (R3 ↔ R2_Pur_negotiate và bảng R1)
{
  const PF: Record<string, string> = { Quality: 'quality', 'Trade unit': 'tradeUnit', 'Delivery window': 'deliveryWindow', 'Payment term': 'paymentTermWeeks', 'Agreed delivery reliability': 'agreedReliability', 'Transport mode': 'transport' };
  const k = (v: unknown) => (typeof v === 'number' ? v.toFixed(3) : str(v).toLowerCase());
  const old: { s: string; f: string; v: string; ci: number; src: string }[] = [];
  const base2 = new Map<string, number>();
  for (const x of r2.purchasing.negotiate) {
    if (x.ci === null) continue;
    if (/^gốc/.test(x.change)) { if (!base2.has(x.supplier)) base2.set(x.supplier, x.ci); continue; }
    if (/ \+ |TỔ HỢP/.test(x.change)) continue;
    const m = x.change.replace(/^\(thêm\) /, '').match(/^([^:]+): (.+)$/); if (!m || !PF[m[1]]) continue;
    const raw = m[2].replace(/\s*\(.*\)$/, '').trim(), pc = raw.match(/^([\d.]+)%$/);
    old.push({ s: x.supplier, f: PF[m[1]], v: k(pc ? Number(pc[1]) / 100 : Number.isFinite(Number(raw)) ? Number(raw) : raw), ci: x.ci, src: 'R2' });
  }
  for (const c of r2.purchasing.contracts) for (const f of ['quality', 'tradeUnit', 'deliveryWindow', 'paymentTermWeeks', 'agreedReliability'] as const) old.push({ s: c.supplier, f, v: k(c[f]), ci: c.contractIndex, src: 'R2' });
  for (const c of r2.purchasing.market) if (!c.current) for (const f of ['quality', 'tradeUnit', 'deliveryWindow', 'paymentTermWeeks', 'agreedReliability'] as const) old.push({ s: c.supplier, f, v: k(c[f]), ci: c.contractIndex, src: 'R2' });
  const bySup = new Map<string, number>();
  for (const s of new Set(r3.purchasing.negotiate.map((x) => x.supplier))) {
    const g = r3.purchasing.market.find((x) => x.supplier === s)!, con = r3.purchasing.contracts.find((x) => x.supplier === s);
    for (const f of ['quality', 'tradeUnit', 'deliveryWindow', 'paymentTermWeeks', 'agreedReliability'] as const) {
      const pts = [{ v: k((con ?? g)[f]), ci: (con ?? g).contractIndex }, ...r3.purchasing.negotiate.filter((x) => x.supplier === s && x.field === f && x.ci !== null).map((x) => ({ v: k(x.value), ci: x.ci! }))];
      const now = pts.map((p) => ({ ...p, o: old.find((y) => y.s === s && y.f === f && y.v === p.v) })).filter((p) => p.o);
      if (now.length < 2) continue;
      for (const p of now.slice(1)) {
        const a = p.o!.ci - now[0].o!.ci, b = p.ci - now[0].ci;
        bySup.set(s, (bySup.get(s) ?? 0) + 1); ciMax.purN++; ciMax.pur = Math.max(ciMax.pur, Math.abs(a - b)); soO['CI NCC'] = (soO['CI NCC'] ?? 0) + 1;
        if (Math.abs(a - b) > 0.00025) diffs.push({ nhom: 'CI NCC', o: `${s} · ${f} ${p.v} (so với ${now[0].v})`, r2: a.toFixed(4), r3: b.toFixed(4) });
      }
    }
  }
  soO['CI NCC: số NCC có mức chung'] = bySup.size;
}
// 6. Tài chính R0–R2 chép trong file R3 ↔ kết quả R2 đã lưu
{
  const t = f3('R3_TaiChinh_R0_R2'); let parent = '';
  const fin = kq.finance as { label: string; parent: string | null; r2: number; r1: number }[];
  const alias: Record<string, string> = { 'ROI (%)': 'ROI', 'Bonus or penalties (service level)': 'Bonus or penalties', 'Risk (costs of scrap)': 'Risk', 'Interest (payment terms)': 'Interest' };
  for (const r of t.slice(2)) {
    const raw = String(r[0] ?? ''), l = str(raw), lab = alias[l] ?? l.replace(/^(Pack|PET|Orange|Mango|Vitamin C): /, '').replace(/^.*Transparant.*$/, 'Transparant').replace(/^.*Squeeze.*$/, 'Squeeze').replace(/^.*C Plus Plus.*$/, 'C Plus Plus');
    if (/^Đơn giá/.test(l)) break;
    if (!/^\s/.test(raw)) parent = l;
    if (typeof r[3] !== 'number') continue;
    const hit = fin.filter((x) => x.label.toLowerCase() === lab.toLowerCase() || x.label.toLowerCase().startsWith(lab.toLowerCase()));
    const v = lab === 'ROI' ? r[3] / 100 : r[3];
    if (hit.some((x) => Math.abs(x.r2 - v) <= (lab === 'ROI' ? 1e-6 : 1))) { soO['Tài chính R2'] = (soO['Tài chính R2'] ?? 0) + 1; continue; }
    diffs.push({ nhom: 'Tài chính R2', o: `${parent} / ${l}`, r2: hit.map((x) => x.r2).join(' ; ') || 'không thấy dòng cùng tên', r3: v });
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('Số ô đã so:', soO);
  console.log(`Lệch lớn nhất của mức chênh CI: khách ${ciMax.sales.toFixed(5)} (${ciMax.salesN} mức), NCC ${ciMax.pur.toFixed(5)} (${ciMax.purN} mức)`);
  for (const x of diffs) console.log(`${x.nhom} | ${x.o} | R2: ${x.r2} | R3: ${x.r3}`);
}
