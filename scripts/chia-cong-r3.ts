/**
 * CHIA CÔNG ROUND 3 (26/12/2026). 15 ô đã nộp gom thành 9 việc; chạy đủ 512 cách bật / tắt từng việc rồi chia đều phần công (giá trị Shapley),
 * và bốc ngẫu nhiên mọi giả định 800 lần cho bốn bộ: đang nhập đầu vòng, 9 ô, đã nộp, chơi lại.
 * Kết quả ghi vào notes/R3_so_lieu_phu.json cho OFFICIAL_R3_ANALYSIS.md và notes/BAT_DAU_CHAT_MOI_R4.md đọc. Mọi số ở đây là [model].
 * Chạy: npx tsx scripts/chia-cong-r3.ts     (dưới 1 phút, tối đa 4 tiến trình con)
 */
import { execFile } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import type { Plan } from './bo-cong-cu-r3';
import { cham, datDoRong, tomTat, xacSuat } from './cham-r3';

const J = (f: string) => JSON.parse(readFileSync(f, 'utf8')) as Plan;
export const FILE = 'notes/R3_so_lieu_phu.json';
export const VIEC: [string, string[]][] = [
  ['Ba ca', ['ops.shifts']],
  ['Hạn dùng riêng từng khách', ['sales.customers.Super.shelfLife', 'sales.customers.SAVE.shelfLife']],
  ['Bớt đệm mã lớn', ['sc.products.Orange 1L.safetyStockWeeks', 'sc.products.Orange PET.safetyStockWeeks']],
  ['Dồn đệm, làm dày hơn cho mã nhỏ', ['sc.products.Mango 1L.safetyStockWeeks', 'sc.products.Mango 1L.productionIntervalDays', 'sc.products.C-power PET.safetyStockWeeks', 'sc.products.C-power PET.productionIntervalDays']],
  ['SAVE chốt đơn sớm (VMI)', ['sales.customers.SAVE.vmi']],
  ['Ưu tiên khách', ['sales.uuTien']],
  ['Convi hứa 98%, horizon Long', ['sales.customers.Convi.serviceLevel', 'sales.customers.Convi.promotionHorizon']],
  ['Thuê kho Conventional', ['ops.outsourceFg']],
  ['Cam cam kết 83%', ['purchasing.agreedReliability.Orange']],
];
export interface SoPhu {
  /** 512 cách: TB và xấu nhất lúc đầu, lúc nộp, và cách cao nhất */
  chiaCong: { dau: [number, number]; nop: [number, number]; caoNhat: { tb: number; bo: string[] }; viec: { ten: string; tb: number; xau: number; themRieng: [number, number]; boRieng: [number, number] }[] };
  xacSuat: Record<'rieng' | 'cung', { bo: { ten: string; tb: number; p5: number; p50: number; p95: number; min: number; duoiThat: number }[]; hon: { tb: number; p5: number; phan: number } }>;
}
const BO: [string, () => Plan][] = [['đang nhập đầu vòng', () => ({})], ['9 ô', () => J('notes/R3_chot_cuoi.json')], ['đã nộp', () => J('notes/R3_chot_nop.json')], ['chơi lại', () => J('notes/R3_choi_lai.json')]];
const r3 = (x: number) => Math.round(x * 1000) / 1000, n = VIEC.length, TONG = 1 << n, HET = TONG - 1, bits = (m: number) => { let c = 0; for (; m; m >>= 1) c += m & 1; return c; };

if (/chia-cong-r3/.test(process.argv[1] ?? '')) {
  const [lenh, x] = process.argv.slice(2);
  if (lenh === '--cach') {
    const nop = J('notes/R3_chot_nop.json'), o = VIEC.flatMap(([, k]) => k); if (o.length !== Object.keys(nop).length || o.some((k) => !(k in nop))) throw new Error('9 việc không phủ đúng 15 ô');
    const out: [number, number, number][] = [];
    for (let m = Number(x); m < TONG; m += 4) { const c = cham(Object.fromEntries(VIEC.flatMap(([, ks], k) => ((m >> k) & 1 ? ks.map((y) => [y, nop[y]]) : []))) as Plan); out.push([m, c.tb, c.xau]); }
    process.stdout.write(JSON.stringify(out));
  } else if (lenh === '--boc') {
    datDoRong('taiDaoDong:0.22:0.02');
    const kq = xacSuat(BO.map(([, f]) => f()), 800, 1, x === 'cung' ? 0.5 : 0), hon = kq.map((r) => r[3] - r[2]).sort((a, b) => a - b), that = 100 * (JSON.parse(readFileSync('src/data/official/round3_results.json', 'utf8')) as { ranking: { roi: number } }).ranking.roi;
    process.stdout.write(JSON.stringify({ bo: BO.map(([ten], k) => { const t = tomTat(kq.map((r) => r[k])); return { ten, tb: r3(t.tb), p5: r3(t.p5), p50: r3(t.p50), p95: r3(t.p95), min: r3(t.min), duoiThat: r3(1 - t.tren(that)) }; }), hon: { tb: r3(hon.reduce((a, b) => a + b, 0) / hon.length), p5: r3(hon[Math.floor(0.05 * hon.length)]), phan: r3(hon.filter((y) => y > 0).length / hon.length) } }));
  } else {
    const con = (...a: string[]) => new Promise<string>((ok, loi) => execFile('npx', ['tsx', process.argv[1], ...a], { maxBuffer: 1e8 }, (e, so, se) => (e ? loi(new Error(se || String(e))) : ok(so))));
    // hai lượt, mỗi lượt không quá 4 tiến trình: máy 4 nhân
    const T: [number, number][] = []; for (const s of await Promise.all(['0', '1', '2', '3'].map((k) => con('--cach', k)))) for (const [m, tb, xau] of JSON.parse(s) as [number, number, number][]) T[m] = [tb, xau];
    const [rieng, cung] = (await Promise.all(['rieng', 'cung'].map((k) => con('--boc', k)))).map((s) => JSON.parse(s) as SoPhu['xacSuat']['rieng']);
    const gt = [1]; for (let i = 1; i <= n; i++) gt.push(gt[i - 1] * i);
    const chia = (k: number, c: 0 | 1) => { let s = 0; for (let m = 0; m < TONG; m++) if (!((m >> k) & 1)) { const b = bits(m); s += ((gt[b] * gt[n - b - 1]) / gt[n]) * (T[m | (1 << k)][c] - T[m][c]); } return r3(s); };
    const cao = T.reduce((a, t, m) => (t[0] > T[a][0] ? m : a), 0), hai = (a: number, b: number): [number, number] => [r3(T[a][0] - T[b][0]), r3(T[a][1] - T[b][1])];
    const out: SoPhu = { chiaCong: { dau: [r3(T[0][0]), r3(T[0][1])], nop: [r3(T[HET][0]), r3(T[HET][1])], caoNhat: { tb: r3(T[cao][0]), bo: VIEC.flatMap(([t], k) => ((cao >> k) & 1 ? [] : [t])) }, viec: VIEC.map(([ten], k) => ({ ten, tb: chia(k, 0), xau: chia(k, 1), themRieng: hai(1 << k, 0), boRieng: hai(HET, HET ^ (1 << k)) })) }, xacSuat: { rieng, cung } };
    writeFileSync(FILE, `${JSON.stringify(out, null, 1)}\n`);
    console.log(`${FILE}: cao nhất ${out.chiaCong.caoNhat.tb} (bỏ ${out.chiaCong.caoNhat.bo.join(', ')})`); for (const v of out.chiaCong.viec) console.log(v.ten.padEnd(34), v.tb.toFixed(2), v.xau.toFixed(2));
    for (const [k, v] of Object.entries(out.xacSuat)) console.log(k, v.bo.map((b) => `${b.ten} ${b.tb.toFixed(2)} (${b.p5.toFixed(2)}–${b.p95.toFixed(2)}; dưới thật ${(100 * b.duoiThat).toFixed(0)}%)`).join(' · '), '| chơi lại hơn nộp', v.hon.phan);
  }
}
