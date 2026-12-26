/**
 * KIỂM THẲNG một bộ quyết định bằng mô phỏng TỪNG NGÀY (26/12/2026), không đi qua bảng tỷ lệ mà web dùng (do_nhay_r2.json).
 * Web nhân nhiều bảng một chiều với nhau; khi đổi nhiều ô cùng lúc (đệm, chu kỳ, hạn dùng lệch, luật chia hàng) thì phải kiểm lại bằng cách này.
 *   npx tsx scripts/kiem-thang.ts <pa.json> [<pa2.json> …] [lan=100]   giao từng khách, hủy, ROI: web | mô phỏng thẳng
 *   npx tsx scripts/kiem-thang.ts tuoi [lan=60]                        độ tươi hàng từng khách nhận ở Round 1–3: game thật | mô phỏng
 * pa.json = các ô khác bộ đang nhập, như scripts/cham-r3.ts. Số mô phỏng là ƯỚC LƯỢNG; đọc CHÊNH giữa hai bộ, đừng đọc số tuyệt đối.
 */
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import type { SkuKey } from '../src/data/types';
import type { Inputs } from '../src/model/types';
import { applyVmi } from '../src/model/round3';
import { lateLines, type SlNeo } from '../src/model/neoR2';
import { inputsOf } from '../src/model/neoVong';
import { SKUS, customerSkuLineWeights, simulateSales } from '../src/model/sales';
import { simulate } from '../src/model/simulate';
import { COEFFS } from '../src/model/assumptions';
import { build } from './bo-cong-cu-r3';
import { cham } from './cham-r3';
import { d } from './do-phuong-an-r3';
import { kichBan, type Doi } from './do-nhay-r2';
import { MO_HINH, moPhong } from './mo-phong-ngay';

export interface Thang { hut: Record<string, number>; tuoi: Record<string, number>; huy: number; ton: number }
/** Một mã chạy thẳng, TB 10 mô hình. `promo` = promotional pressure từng khách khi khác bộ Round 2. */
export function thangSku(sku: SkuKey, o: Doi, lan: number, promo?: Record<string, string>): Thang {
  const kb = kichBan(sku, o); if (promo) for (const k of kb.khach) k.promo = promo[k.ten] ?? k.promo;
  const zero = () => Object.fromEntries(kb.khach.map((k) => [k.ten, 0])) as Record<string, number>, out: Thang = { hut: zero(), tuoi: zero(), huy: 0, ton: 0 }, n = MO_HINH.length;
  for (const m of MO_HINH) { const r = moPhong(kb, m.p, m.don, lan); for (const k of kb.khach) { out.hut[k.ten] += r.hutDong[k.ten] / n; out.tuoi[k.ten] += r.tuoi[k.ten] / n; } out.huy += r.huyNhuCau / n; out.ton += r.tonTuan / n; }
  return out;
}
/** Bộ quyết định của web → ô của mô phỏng, cho một mã. */
export const doiCua = (i: Inputs, sku: SkuKey): { o: Doi; promo: Record<string, string> } => {
  const c = Object.entries(i.sales.customers), p = i.sc.products[sku];
  return { o: { ss: p.safetyStockWeeks, ngay: p.productionIntervalDays, frozen: i.sc.frozenPeriodWeeks, uuTien: /priority/i.test(i.sales.shortageRule) && i.sales.customerPriority.length ? i.sales.customerPriority : undefined, horizon: Object.fromEntries(c.map(([k, t]) => [k, t.promotionHorizon])), shelfRieng: Object.fromEntries(c.map(([k, t]) => [k, t.shelfLife])) }, promo: Object.fromEntries(c.map(([k, t]) => [k, t.promotionalPressure])) };
};
/** Mức hụt mốc của từng khách × mã ở Round 2 thật (bỏ phần trễ giờ chốt đơn), như src/model/neoR2.ts. */
export function mocR2(): Record<string, { k: SkuKey; w: number; m: number }[]> {
  const a = d.slAnchorR2!, lw = customerSkuLineWeights(d);
  return Object.fromEntries(Object.entries(a.customers).map(([c, g]) => {
    const cells = a.cells.filter((x) => x.customer === c), late = lateLines(a.inputs.sales.customers[c].orderDeadline), w0 = cells.reduce((n, x) => n + (lw[c]?.[x.sku] ?? 1), 0), raw = cells.map((x) => Math.max(0.002, 1 - x.orderLines - late));
    const fit = Math.max(0.002, 1 - g.orderLines - late) / (cells.reduce((n, x, i) => n + (lw[c]?.[x.sku] ?? 1) * raw[i], 0) / w0);
    return [c, cells.map((x, i) => ({ k: x.sku, w: (lw[c]?.[x.sku] ?? 1) / w0, m: raw[i] * fit }))];
  }));
}
const Z = [-1.5341, -0.8871, -0.4888, -0.1573, 0.1573, 0.4888, 0.8871, 1.5341]; // 8 điểm giữa nhóm của phân phối chuẩn: mức giao thật dao động quanh mức đoán
/** ROI và mức giao của một bộ khi hụt lấy thẳng từ mô phỏng (`kq`: mã → kết quả; `goc`: bộ Round 2). */
export function ghep(i0: Inputs, kq: Record<string, Thang>, goc: Record<string, Thang>) {
  const i = applyVmi(i0, d), r = simulate(i0, d), a = d.slAnchorR2!, moc = mocR2(), out = (i.ops.outsourceFg ?? 'None') !== 'None', nang = Math.exp(COEFFS.slAdherenceLog.value * 100 * (0.943 - r.ops.line.planAdherence));
  const web = Object.fromEntries(r.sales.customers.map((c) => [c.customer, c.slOrderLines ?? 0])), thang = Object.fromEntries(Object.keys(moc).map((c) => [c, 1 - lateLines(i.sales.customers[c].orderDeadline, out) - nang * moc[c].reduce((n, x) => n + x.w * x.m * (kq[x.k].hut[c] / goc[x.k].hut[c]), 0)]));
  const neo = (sl: Record<string, number>, sh: number): SlNeo => ({ weight: 1, products: {}, customers: Object.fromEntries(Object.keys(moc).map((c) => { const g = a.customers[c], ol = Math.min(1, sl[c] + sh), q = (1 - ol) / (1 - g.orderLines); return [c, { orderLines: ol, pieces: 1 - Math.min(1, (1 - g.pieces) * q), orders: 1 - Math.min(1, (1 - g.orders) * q), late: 0 }]; })) });
  const roi = (sl: Record<string, number>) => (r.finance.operatingProfit + Z.reduce((t, z) => t + simulateSales(d, r.sc, i, undefined, neo(sl, 0.007 * z)).realizedRevenue, 0) / Z.length - r.sales.realizedRevenue) / r.finance.investment;
  return { web, thang, roiWeb: roi(web), roiThang: roi(thang), r };
}

const con = (viec: unknown): Promise<string> => new Promise((ok, loi) => { const p = execFile('npx', ['tsx', process.argv[1], '--mot'], { maxBuffer: 1e8 }, (e, so, se) => (e ? loi(new Error(se || String(e))) : ok(so))); p.stdin!.end(JSON.stringify(viec)); });
if (/kiem-thang/.test(process.argv[1] ?? '')) {
  const args = process.argv.slice(2), files = args.filter((x) => !x.includes('=') && !x.startsWith('--') && x !== 'tuoi'), opt = Object.fromEntries(args.filter((x) => x.includes('=')).map((x) => x.split('='))) as Record<string, string>, f2 = (x: number) => (x * 100).toFixed(2);
  if (args[0] === '--mot') {
    const v = JSON.parse(readFileSync(0, 'utf8')) as { sku: SkuKey; lan: number; bo: { o: Doi; promo?: Record<string, string> }[] };
    process.stdout.write(JSON.stringify(v.bo.map((b) => thangSku(v.sku, b.o, v.lan, b.promo))));
  } else {
    const lan = Number(opt.lan ?? (args[0] === 'tuoi' ? 60 : 100)), vong = d.roundsPlayed!, bo: Inputs[] = args[0] === 'tuoi' ? vong.map((v) => inputsOf(d, v)) : files.map((x) => build(JSON.parse(readFileSync(x, 'utf8'))));
    if (!bo.length) { console.log('Cách dùng: npx tsx scripts/kiem-thang.ts <pa.json> [<pa2.json> …] [lan=100]  |  npx tsx scripts/kiem-thang.ts tuoi'); process.exit(0); }
    // tối đa 3 mã cùng lúc: máy 4 nhân
    const kq: Record<string, Thang[]> = {}, cho = [...SKUS], chay = async () => { for (let s = cho.shift(); s; s = cho.shift()) kq[s] = JSON.parse(await con({ sku: s, lan, bo: [{ o: {} }, ...bo.map((i) => doiCua(applyVmi(i, d), s!))] })) as Thang[]; };
    await Promise.all([chay(), chay(), chay()]);
    if (args[0] === 'tuoi') {
      const lech: number[] = [];
      vong.forEach((v, j) => {
        const g = JSON.parse(readFileSync(`src/data/official/round${v.round}_results.json`, 'utf8')) as { customerProducts: { customer: string; sku: SkuKey; attainedShelfLife: number | null }[]; products: Record<SkuKey, { obsolete: number; stockWeeks: number }> };
        console.log(`\nROUND ${v.round} · hứa ${Object.entries(bo[j].sales.customers).map(([c, t]) => `${c} ${f2(t.shelfLife)}`).join(' · ')}   [game | mô phỏng]`);
        for (const s of SKUS) { const t = kq[s][j + 1]; console.log(`  ${s.padEnd(12)} ${Object.keys(t.tuoi).map((c) => { const x = g.customerProducts.find((y) => y.customer === c && y.sku === s)?.attainedShelfLife; if (x) lech.push(t.tuoi[c] - x); return `${c} ${x ? f2(x) : '—'} | ${f2(t.tuoi[c])}`; }).join('   ').padEnd(66)} hủy ${f2(g.products[s].obsolete)} | ${f2(t.huy)}   tồn tuần ${g.products[s].stockWeeks} | ${t.ton.toFixed(2)}`); }
      });
      console.log(`\n${lech.length} ô khách × mã: lệch TB ${f2(lech.reduce((a, b) => a + b, 0) / lech.length)} điểm, lệch tuyệt đối TB ${f2(lech.reduce((a, b) => a + Math.abs(b), 0) / lech.length)}`);
    } else {
      console.log(`Mô phỏng ${lan} lần × 10 mô hình [ước lượng]. Giao = dòng đơn Super / Convi / SAVE (%).`);
      let nen: { w: number; t: number } | null = null;
      bo.forEach((i, j) => {
        const lay = (n: number) => Object.fromEntries(SKUS.map((s) => [s, kq[s][n]])), x = ghep(i, lay(j + 1), lay(0)), c = cham(JSON.parse(readFileSync(files[j], 'utf8'))), cs = ['Super', 'Convi', 'SAVE'];
        console.log(`\n${files[j].split('/').pop()}: chấm TB ${c.tb.toFixed(2)}% · xấu nhất ${c.xau.toFixed(2)}%`);
        console.log(`  giao  web ${cs.map((k) => f2(x.web[k])).join(' / ')} | mô phỏng thẳng ${cs.map((k) => f2(x.thang[k])).join(' / ')}`);
        console.log(`  ROI cơ sở  web ${f2(x.roiWeb)}% | mô phỏng thẳng ${f2(x.roiThang)}%${nen ? `   so với bộ đầu: web ${((x.roiWeb - nen.w) * 100).toFixed(2)} | thẳng ${((x.roiThang - nen.t) * 100).toFixed(2)} điểm` : ''}`);
        console.log(`  hủy (% nhu cầu) web | thẳng: ${SKUS.map((s) => `${s} ${f2(x.r.sc.products.find((p) => p.sku === s)?.obsoleteEst ?? 0)} | ${f2(lay(j + 1)[s].huy)}`).join(' · ')}`);
        nen ??= { w: x.roiWeb, t: x.roiThang };
      });
    }
  }
}
