// Nhìn lại R1 chính thức (11/12): leo đồi từng ô trên bộ quyết định đã nộp, số NCC = số game thật. KHÔNG đổi model.
// Chạy từ gốc repo: OFFICIAL=1 npx tsx scripts/hindsight-official-r1.mts <main|slip|mix> <trượt SL, vd 0.015> [lockSL] [ops] [s3]
// Kết quả và giải thích: OFFICIAL_R1_ANALYSIS.md mục 9.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const R = process.cwd() + '/';
// pathToFileURL: import() đường dẫn tuyệt đối Windows (G:\...) phải là URL file:// (lỗi ERR_UNSUPPORTED_ESM_URL_SCHEME — Antigravity 11/12).
const { apply, slipRoi } = await import(pathToFileURL(R + 'scripts/eval.ts').href);
const { simulate } = await import(pathToFileURL(R + 'src/model/simulate.ts').href);
const d = JSON.parse(readFileSync(R + 'src/data/official/round0.json', 'utf8'));
const g = JSON.parse(readFileSync(R + 'src/data/official/round1_results.json', 'utf8'));
const patch = JSON.parse(readFileSync(R + 'notes/round1_official_patch.json', 'utf8'))[0].patch;
for (const c of Object.keys(patch.purchasing.terms)) {
  const t = patch.purchasing.terms[c], comp = g.components[c];
  t.ciGame = g.decisions.purchasing[c]['Contract index']; t.reliabilityActual = comp.reliability; t.rejectionActual = comp.rejection;
}
const OBJ = process.argv[2] ?? 'main';
const SLIP = Number(process.argv[3] ?? '0.015');
const lockSL = process.argv[4] === 'lockSL';
const score = (p: any) => { const i = apply(p); const r = simulate(i, d); return { main: r.finance.roi, slip: slipRoi(i, r, SLIP), r }; };
const obj = (s: any) => OBJ === 'main' ? s.main : OBJ === 'slip' ? s.slip : (s.main + s.slip) / 2;
const CUS = ['Super', 'Convi', 'SAVE'], SKUS = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
// Ô giả '__shelfAll': đổi shelf life cả 3 khách CÙNG LÚC. Model lấy shelf life cao nhất trong các khách mua SKU, nên đổi
// từng khách một bị kẹt ở 68% (Antigravity 11/12: đồng bộ 72% + SS TP thấp lời thêm ~0,5 điểm).
const get = (o: any, path: string[]) => path[0] === '__shelfAll' ? o.sales.customers.Super.shelfLife : path.reduce((a, k) => a?.[k], o);
const set = (o: any, path: string[], v: any) => { if (path[0] === '__shelfAll') { for (const c of CUS) o.sales.customers[c].shelfLife = v; return; } let a = o; for (const k of path.slice(0, -1)) a = a[k] ??= {}; a[path[path.length - 1]] = v; };
const dims: { path: string[]; vals: any[] }[] = [];
for (const c of CUS) {
  if (!lockSL) dims.push({ path: ['sales', 'customers', c, 'serviceLevel'], vals: [0.9, 0.91, 0.92, 0.93, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99] });
  dims.push({ path: ['sales', 'customers', c, 'shelfLife'], vals: [0.65, 0.68, 0.7, 0.73, 0.75, 0.77, 0.8, 0.85] });
}
dims.push({ path: ['__shelfAll'], vals: [0.65, 0.68, 0.7, 0.72, 0.73, 0.75, 0.77, 0.8] });
for (const s of SKUS) {
  dims.push({ path: ['sc', 'products', s, 'productionIntervalDays'], vals: [2, 3, 4, 5, 6, 7, 8, 10, 12, 15] });
  dims.push({ path: ['sc', 'products', s, 'safetyStockWeeks'], vals: [0.5, 1, 1.5, 2, 2.2, 2.5, 2.8, 3, 3.5] });
}
if (process.argv.includes('ops')) {
  dims.push({ path: ['ops', 'shifts'], vals: [3, 4, 5] });
  dims.push({ path: ['ops', 'smed'], vals: [true, false] });
  dims.push({ path: ['ops', 'increaseSpeed'], vals: [true, false] });
  dims.push({ path: ['ops', 'preventiveMaintenance'], vals: ['None', 'Minimal', 'Extensive'] });
  dims.push({ path: ['ops', 'breakdownTraining'], vals: [true, false] });
  dims.push({ path: ['ops', 'fgPalletLocations'], vals: [1000, 1100, 1200, 1300, 1400, 1465, 1600] });
  dims.push({ path: ['ops', 'fgFte'], vals: [2, 3, 4] });
  dims.push({ path: ['ops', 'rmPalletLocations'], vals: [350, 400, 450, 500, 600, 700] });
  dims.push({ path: ['ops', 'rmFte'], vals: [1, 2, 3] });
  for (const c of CUS) dims.push({ path: ['sales', 'customers', c, 'paymentTermWeeks'], vals: [1, 2, 3, 4] });
}
const cur = structuredClone(patch);
if (process.argv.includes('s3')) cur.ops.shifts = 3;
// điền giá trị hiện hành
const i0 = apply(cur);
for (const s of SKUS) { set(cur, ['sc', 'products', s, 'productionIntervalDays'], i0.sc.products[s].productionIntervalDays); set(cur, ['sc', 'products', s, 'safetyStockWeeks'], i0.sc.products[s].safetyStockWeeks); }
let best = score(cur), bo = obj(best);
console.log('start', (best.main * 100).toFixed(2), (best.slip * 100).toFixed(2));
for (let pass = 0; pass < 6; pass++) {
  let improved = false;
  for (const dm of dims) {
    const old = get(cur, dm.path); let bv = old;
    for (const v of dm.vals) { if (v === old) continue; set(cur, dm.path, v); const s = score(cur); if (obj(s) > bo + 1e-6) { bo = obj(s); best = s; bv = v; improved = true; } }
    set(cur, dm.path, bv);
    // ensure cur holds best value
  }
  // recompute properly: coordinate descent with explicit tracking
  console.log('pass', pass, (best.main * 100).toFixed(2), (best.slip * 100).toFixed(2));
  if (!improved) break;
}
const r = best.r;
console.log('RESULT main', (best.main * 100).toFixed(2), 'slip', (best.slip * 100).toFixed(2));
console.log('sales', JSON.stringify(cur.sales.customers));
console.log('products', JSON.stringify(cur.sc.products)); console.log('ops', JSON.stringify(cur.ops));
console.log('SL cust', r.sales.customers.map((c: any) => c.customer + ' ' + (c.slOrderLines * 100).toFixed(1)).join(', '));
console.log('obs', r.sc.products.map((p: any) => p.sku + ' ' + (p.obsoleteEst * 100).toFixed(1)).join(', '));
console.log('OP', Math.round(r.finance.operatingProfit), 'Inv', Math.round(r.finance.investment), 'rev', Math.round(r.sales.realizedRevenue));
