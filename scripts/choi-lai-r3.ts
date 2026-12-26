/**
 * CHƠI LẠI ROUND 3 bằng model đã hiệu chỉnh theo kết quả thật (26/12/2026). In bốn bảng:
 *  1. từ bộ đã nộp (notes/R3_chot_nop.json) đổi dần tới notes/R3_choi_lai.json: mỗi việc thêm bao nhiêu điểm ROI;
 *  2. thử riêng từng hướng lớn trên bộ kho nhà + hạn dùng lệch: 4 ca, thổi PET, VMI, thuê kho…;
 *  3. kho thành phẩm tự làm hết bao nhiêu nếu đi đúng đường tồn THẬT của Round 3;
 *  4. với mức giao THẬT Round 3, hứa bao nhiêu thì thu nhiều tiền nhất (nhìn lại, không phải thứ biết trước).
 * Chạy: npx tsx scripts/choi-lai-r3.ts        (số model là [model]; số game đọc từ round3_results.json)
 */
import { readFileSync } from 'node:fs';
import type { Inputs } from '../src/model/types';
import type { SlNeo } from '../src/model/neoR2';
import { applyVmi } from '../src/model/round3';
import { simulateSales } from '../src/model/sales';
import { simulate } from '../src/model/simulate';
import { build, type Plan } from './bo-cong-cu-r3';
import { cham } from './cham-r3';
import { d } from './do-phuong-an-r3';
import { overflowScale } from './so-that-r3';

type Them = Record<string, Plan[string] | undefined>;
const J = <T,>(p: string) => JSON.parse(readFileSync(p, 'utf8')) as T;
export const NOP = J<Plan>('notes/R3_chot_nop.json'), LAI = J<Plan>('notes/R3_choi_lai.json');
const G = J<{ customers: Record<string, { slOrderLines: number; slPieces: number; slOrders: number }>; finance: unknown }>('src/data/official/round3_results.json');
const HAN = { 'sales.customers.Super.shelfLife': 0.82, 'sales.customers.Convi.shelfLife': 0.68, 'sales.customers.SAVE.shelfLife': 0.66 };
export const BUOC: [string, Them][] = [
  ['giữ kho nhà: 1.300 chỗ, 3 người', { 'ops.outsourceFg': undefined, 'ops.fgPalletLocations': 1300, 'ops.fgFte': 3 }],
  ['hạn dùng Super 82 / Convi 68 / SAVE 66', HAN],
  ['cam: lô 0,1 tuần, đệm 4,2 tuần', { 'sc.components.Orange.lotSizeWeeks': 0.1, 'sc.components.Orange.safetyStockWeeks': 4.2 }],
  ['cam: VMI', { 'purchasing.vmi.Orange': true }],
  ['cam: quality Middle', { 'purchasing.terms.Orange.quality': 'Middle' }],
  ['Vitamin C quality High, Mango quality Middle', { 'purchasing.terms.Vitamin C.quality': 'High', 'purchasing.terms.Mango.quality': 'Middle' }],
  ['SAVE chốt đơn 12.00, bỏ VMI', { 'sales.customers.SAVE.vmi': undefined, 'sales.customers.SAVE.orderDeadline': '12.00' }],
];
const gop = (p: Plan, them: Them): Plan => Object.fromEntries(Object.entries({ ...p, ...them }).filter(([, v]) => v !== undefined)) as Plan;
const f2 = (x: number) => x.toFixed(2), cd = (x: number, n = 2) => `${x >= 0 ? '+' : '−'}${Math.abs(x).toFixed(n)}`, e = (x: number) => Math.round(x).toLocaleString('vi-VN'), ce = (x: number) => `${x >= 0 ? '+' : '−'}${e(Math.abs(x))}`;
/** Các bộ trung gian: [tên, bộ]. Phần tử cuối phải đúng bằng notes/R3_choi_lai.json (có test). */
export function chuoi(): [string, Plan][] { let p = NOP; return [['bộ đã nộp', p], ...BUOC.map(([t, them]): [string, Plan] => [t, (p = gop(p, them))])]; }

/** Mức giao thật Round 3 đặt vào công thức doanh thu của web (đã khớp game trong €450), đổi mức hứa của một khách. */
export function hua(c: string, muc: number): { hopDong: number; thuongPhat: number } {
  const i: Inputs = structuredClone(applyVmi(build(NOP), d)), r = simulate(build(NOP), d); i.sales.customers[c].serviceLevel = muc;
  const neo: SlNeo = { weight: 1, products: {}, customers: Object.fromEntries(Object.entries(G.customers).map(([k, x]) => [k, { orderLines: x.slOrderLines, pieces: x.slPieces, orders: x.slOrders, late: 0 }])) };
  const x = simulateSales(d, r.sc, i, undefined, neo).customers.find((y) => y.customer === c)!; return { hopDong: x.contracted, thuongPhat: x.penalty };
}

interface KetQuaVong { dailyStockWeeks: { products: Record<string, number[]> }; dailyHours: { fg?: number[] }; products: Record<string, { demandPerWeek: number }>; warehouses: { fgOutsourced?: { usage: number } }; finance: { label: string; r1?: number; r2?: number; r3?: number }[] }
/** Chỗ + tràn của kho nhà nếu Round 3 giữ kho nhà, đi đúng đường tồn THẬT từng ngày của Round 3 (tràn €3/pallet/ngày, chỉnh theo phí tràn thật R1, R2). */
export function khoNhaR3(cho: number): number {
  const g = J<KetQuaVong>('src/data/official/round3_results.json'), upp = Object.fromEntries(d.products.map((p) => [p.key, p.unitsPerPallet])), ds = g.dailyStockWeeks.products;
  const raw = Array.from({ length: 130 }, (_, t) => Object.keys(ds).reduce((s, k) => s + (ds[k][t + 1] * g.products[k].demandPerWeek) / upp[k as keyof typeof upp], 0)), ty = g.warehouses.fgOutsourced!.usage / (raw.reduce((a, b) => a + b, 0) / 130);
  return cho * 100 + 3 * ((overflowScale[1] + overflowScale[2]) / 2) * raw.reduce((s, p) => s + Math.max(0, p * ty - cho), 0);
}
/** Người kho nhà (cố định + thời vụ) theo giờ công thật từng ngày của vòng `v` (kho nhà còn mở: R1, R2, đều 3 người); chỉnh về đúng tiền thời vụ game ghi. */
export function nguoiKhoNha(v: 1 | 2, nguoi: number): number {
  const g = J<KetQuaVong>(`src/data/official/round${v}_results.json`), thoiVu = (n: number) => 42 * g.dailyHours.fg!.slice(1).reduce((s, h) => s + Math.max(0, h - 8 * n), 0);
  const that = g.finance.find((x) => x.label === 'Outbound flexible manpower')!; return nguoi * 20000 + thoiVu(nguoi) * ((that[v === 1 ? 'r1' : 'r2'] ?? 0) / thoiVu(3));
}

if (/choi-lai-r3/.test(process.argv[1] ?? '')) {
  console.log('1. TỪ BỘ ĐÃ NỘP TỚI BỘ CHƠI LẠI (cộng dồn) [model]\n| Việc | ROI TB 10 tình huống | Xấu nhất | Web | Bước này: TB / xấu | OP | Investment |\n|---|---:|---:|---:|---:|---:|---:|');
  let t: ReturnType<typeof cham> | null = null;
  for (const [ten, p] of chuoi()) { const x = cham(p), f = x.r.finance; console.log(`| ${t ? '+ ' : ''}${ten} | ${f2(x.tb)}% | ${f2(x.xau)}% | ${f2(f.roi * 100)}% | ${t ? `${cd(x.tb - t.tb)} / ${cd(x.xau - t.xau)}` : ''} | ${e(f.operatingProfit)} | ${e(f.investment)} |`); t = x; }
  const x97 = cham(gop(LAI, { 'sales.customers.SAVE.serviceLevel': 0.97 })); console.log(`| (thử thêm) SAVE hứa 97% | ${f2(x97.tb)}% | ${f2(x97.xau)}% | ${f2(x97.r.finance.roi * 100)}% | ${cd(x97.tb - t!.tb)} / ${cd(x97.xau - t!.xau)} | ${e(x97.r.finance.operatingProfit)} | ${e(x97.r.finance.investment)} |`);

  const nen = gop(gop(NOP, BUOC[0][1]), HAN), n0 = cham(nen);
  console.log(`\n2. THỬ RIÊNG TỪNG HƯỚNG trên bộ kho nhà + hạn dùng 82/68/66 (TB ${f2(n0.tb)}%, xấu ${f2(n0.xau)}%) [model]\n| Hướng | TB | Xấu nhất | OP | Investment |\n|---|---:|---:|---:|---:|`);
  const RM = { 'ops.rmPalletLocations': 150, 'ops.rmFte': 1 };
  for (const [ten, them] of [['về 4 ca', { 'ops.shifts': 4 }], ['thổi chai PET, kho nguyên liệu thu còn 150 chỗ / 1 người', { 'ops.inflatePet': true, ...RM }], ['thổi chai PET, kho nguyên liệu giữ 400 chỗ', { 'ops.inflatePet': true }], ['Super hứa 80%', { 'sales.customers.Super.shelfLife': 0.8 }], ['Super hứa 85%', { 'sales.customers.Super.shelfLife': 0.85 }], ['SAVE hứa giao 97%', { 'sales.customers.SAVE.serviceLevel': 0.97 }], ['VMI cho Convi', { 'sales.customers.Convi.vmi': true }], ['VMI cho Super', { 'sales.customers.Super.vmi': true }], ['Thuê kho Conventional', { 'ops.outsourceFg': 'Conventional' }], ['Thuê kho Automated', { 'ops.outsourceFg': 'Automated' }], ['Thuê kho MCC', { 'ops.outsourceFg': 'MCC' }], ['kho nhà 2 người', { 'ops.fgFte': 2 }], ['kho nhà 4 người', { 'ops.fgFte': 4 }], ['kho nhà 1.200 chỗ', { 'ops.fgPalletLocations': 1200 }], ['kho nhà 1.400 chỗ', { 'ops.fgPalletLocations': 1400 }]] as [string, Plan][]) {
    const x = cham(gop(nen, them)), f = x.r.finance, g = n0.r.finance; console.log(`| ${ten} | ${cd(x.tb - n0.tb)} | ${cd(x.xau - n0.xau)} | ${ce(f.operatingProfit - g.operatingProfit)} | ${ce(f.investment - g.investment)} |`);
  }

  const thue = J<KetQuaVong>('src/data/official/round3_results.json').finance.filter((x) => /^Outsourcing (pallet locations|handling)$/.test(x.label)).reduce((s, x) => s + (x.r3 ?? 0), 0);
  console.log(`\n3. KHO THÀNH PHẨM ROUND 3 NẾU TỰ LÀM, đường tồn thật từng ngày (hóa đơn thuê thật ${e(thue)})\n| Chỗ | Chỗ + tràn | Với 3 người, giờ công như R1 | như R2 | Rẻ hơn thuê |\n|---:|---:|---:|---:|---:|`);
  for (const c of [1200, 1250, 1300, 1350, 1400, 1425]) { const k = khoNhaR3(c), a = k + nguoiKhoNha(1, 3), b = k + nguoiKhoNha(2, 3); console.log(`| ${e(c)} | ${e(k)} | ${e(a)} | ${e(b)} | ${e(thue - b)} – ${e(thue - a)} |`); }
  console.log(`Người kho: ${[2, 3, 4].map((n) => `${n} người ${e(nguoiKhoNha(1, n))} (R1) / ${e(nguoiKhoNha(2, n))} (R2)`).join(' · ')}`);

  console.log('\n4. NHÌN LẠI: với mức giao THẬT Round 3, đổi mức hứa thì tiền đổi bao nhiêu (€ mỗi vòng, so với mức đã hứa)\n| Khách | Giao thật (dòng) | Đã hứa | 95% | 96% | 97% | 98% | 99% |\n|---|---:|---:|---:|---:|---:|---:|---:|');
  for (const c of ['Super', 'Convi', 'SAVE']) { const h0 = applyVmi(build(NOP), d).sales.customers[c].serviceLevel, a = hua(c, h0), g = a.hopDong + a.thuongPhat; console.log(`| ${c} | ${(G.customers[c].slOrderLines * 100).toFixed(1)}% | ${(h0 * 100).toFixed(0)}% | ${[0.95, 0.96, 0.97, 0.98, 0.99].map((m) => { const x = hua(c, m); return ce(x.hopDong + x.thuongPhat - g); }).join(' | ')} |`); }
}
