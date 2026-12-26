/**
 * BACKTEST 7 ROUND (18/12/2026, hiệu chỉnh theo kết quả official R2; 26/12 thêm official R3): trial R0 / R1 / R2 + official R0 / R1 / R2 / R3.
 * Mỗi round chạy lại đúng bộ quyết định đã nộp, với số NCC thật của game (CI, reliability, rejection — như đội nhập ô "số game"),
 * rồi so ROI / OP / Investment, các dòng P&L chung, SL từng khách và plan adherence với game.
 * R0 = baseline: model phải bằng đúng sheet (neo số đề bài) — in ra để thấy thay đổi nào phá neo.
 *
 * Dùng để kiểm mỗi thay đổi hệ số / công thức: chạy trước và sau, so bằng --diff. Thay đổi nào làm round cũ lệch hơn → không giữ.
 *   npx tsx scripts/backtest-all.ts                     → bảng tóm tắt (markdown)
 *   npx tsx scripts/backtest-all.ts --json > a.json     → lưu số
 *   npx tsx scripts/backtest-all.ts --diff a.json b.json → từng dòng: |lệch| trước → sau, round nào khá lên / tệ đi
 * Số game đọc từ JSON (đã có test so từng ô với Excel). Số model là [model], không phải số game.
 * Mỗi vòng dữ liệu chạy trong tiến trình con riêng: scripts/eval.ts đọc biến môi trường OFFICIAL / OFFICIAL_R2 lúc nạp.
 * Công tắc hiệu chỉnh 18/12 (mặc định TẮT, chờ CEO duyệt — src/model/assumptions.ts CALIBRATION_SWITCHES_1812):
 *   BACKTEST_ON=all npx tsx scripts/backtest-all.ts --json > on.json          → bật cả 5
 *   BACKTEST_ON=energyLitersRule,otherContractedRule npx tsx scripts/backtest-all.ts …   → bật từng cái
 *   BACKTEST_ON=customerSlLineWeights …  → công tắc 19/12 (gộp SL khách theo dòng đơn); BACKTEST_ON=all19 → 5 công tắc 18/12 + công tắc này
 */
import { execFile } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';

const execFileP = promisify(execFile);

export interface RoundOut {
  round: string;
  lines: Record<string, { game: number | null; model: number }>;
  roi: { game: number; model: number };
  op: { game: number; model: number };
  inv: { game: number; model: number };
  sl: Record<string, { game: number; model: number }>;
  adherence: { game: number; model: number };
  /** KPI Obsolete products (%) — game: KPI / benchmark của round; model: buildKpis */
  obsolete: { game: number; model: number };
}

/** Dòng P&L so sánh: khóa chung ↔ nhãn model (regex) ↔ nhãn game (official: [label, parent?]; trial: label). */
const LINES: { key: string; model: RegExp; game: string; parent?: string }[] = [
  { key: 'Bottling line fixed costs', model: /^Bottling line fixed costs$/, game: 'Bottling lines fixed costs' },
  { key: 'Permanent employees (bottling)', model: /^Permanent employees \(bottling\)$/, game: 'Permanent employees' },
  { key: 'Flexible manpower + Outsourcing (bottling)', model: /^(Flexible manpower|Outsourcing) \(bottling\)$/, game: 'Flexible manpower|Outsourcing' },
  { key: 'Mixer fixed costs', model: /^Mixer fixed costs$/, game: 'Mixer fixed costs' },
  { key: 'Mixer variable costs', model: /^Mixer variable costs$/, game: 'Mixer variable costs' },
  { key: 'Energy', model: /^Energy$/, game: 'Energy' },
  { key: 'Water', model: /^Water$/, game: 'Water' },
  { key: 'Other', model: /^Other$/, game: 'Other' },
  { key: 'Interest components', model: /^Interest on components$/, game: 'Interest components' },
  { key: 'Interest products', model: /^Interest on products$/, game: 'Interest products' },
  { key: 'Pallet locations RM', model: /^Pallet locations raw/, game: 'Pallet locations raw materials warehouse' },
  { key: 'Overflow RM', model: /^Overflow raw/, game: 'Overflow raw materials warehouse' },
  { key: 'Outsourcing tank yard', model: /tank yard/i, game: 'Outsourcing tank yard' },
  { key: 'Pallet locations FG', model: /^Pallet locations finished/, game: 'Pallet locations finished goods warehouse' },
  { key: 'Overflow FG', model: /^Overflow finished/, game: 'Overflow finished goods warehouse' },
  { key: 'Outsourcing pallet locations', model: /^Outsourcing pallet locations/, game: 'Outsourcing pallet locations' },
  { key: 'Outsourcing handling', model: /^Outsourcing handling/, game: 'Outsourcing handling' },
  { key: 'Costs of scrap', model: /^Costs of scrap$/, game: 'Costs of scrap' },
  { key: 'Inbound permanent', model: /^Inbound permanent/, game: 'Inbound permanent employees' },
  { key: 'Inbound flexible', model: /^Inbound flexible/, game: 'Inbound flexible manpower' },
  { key: 'Raw materials inspection', model: /^Raw materials inspection/, game: 'Raw materials inspection' },
  { key: 'Outbound permanent', model: /^Outbound permanent/, game: 'Outbound permanent employees' },
  { key: 'Outbound flexible', model: /^Outbound flexible/, game: 'Outbound flexible manpower' },
  { key: 'Inbound order lines', model: /^Inbound order lines$/, game: 'Inbound order lines' },
  { key: 'Inbound orders', model: /^Inbound orders$/, game: 'Inbound orders' },
  { key: 'Outbound order lines', model: /^Outbound order lines$/, game: 'Outbound order lines' },
  { key: 'Outbound orders', model: /^Outbound orders$/, game: 'Outbound orders' },
  { key: 'Distribution costs', model: /^Distribution costs$/, game: 'Distribution costs' },
  { key: 'Interest', model: /^Interest$/, game: 'Interest' },
  { key: 'Stock', model: /^Stock$/, game: 'Stock' },
  { key: 'Payment terms', model: /^Payment terms$/, game: 'Payment terms' },
];

// ---------------------------------------------------------------- tiến trình con
async function child(mode: string): Promise<RoundOut[]> {
  if (mode === 'off1') process.env.OFFICIAL = '1';
  if (mode === 'off2') process.env.OFFICIAL_R2 = '1';
  const { COEFFS, CALIBRATION_SWITCHES_1812, CALIBRATION_SWITCHES_1912 } = await import('../src/model/assumptions');
  const on = (process.env.BACKTEST_ON ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  const ids = on.includes('all19') ? [...CALIBRATION_SWITCHES_1812, ...CALIBRATION_SWITCHES_1912] : on.includes('all') ? [...CALIBRATION_SWITCHES_1812] : on;
  for (const id of ids) {
    if (!(id in COEFFS)) throw new Error(`Không có công tắc COEFFS.${id}`);
    (COEFFS as Record<string, { value: number }>)[id].value = 1;
  }
  // BACKTEST_SET=fgBatchDispersionExp:0.5,… → đặt giá trị hệ số bất kỳ (chỉ để thử, không đổi mặc định)
  for (const kv of (process.env.BACKTEST_SET ?? '').split(',').filter(Boolean)) {
    const [id, v] = kv.split(':');
    if (!(id in COEFFS) || !Number.isFinite(Number(v))) throw new Error(`BACKTEST_SET sai: ${kv}`);
    (COEFFS as Record<string, { value: number }>)[id].value = Number(v);
  }
  const { simulate, baselineInputs } = await import('../src/model/simulate');
  const { buildKpis } = await import('../src/model/kpi');
  type Res = ReturnType<typeof simulate>;
  const sumModel = (res: Res, re: RegExp) => res.finance.rows.filter((x) => !x.isTotal && re.test(x.label)).reduce((s, x) => s + x.value, 0);
  const has = (res: Res, re: RegExp) => res.finance.rows.some((x) => !x.isTotal && re.test(x.label));
  const out = (round: string, res: Res, gameLine: (label: string) => number | null, roi: number, op: number, inv: number,
    sl: Record<string, number>, adh: number, obsGame = NaN, dd?: any, base?: Res): RoundOut => {
    const lines: RoundOut['lines'] = {};
    for (const L of LINES) {
      const g = L.game.split('|').map(gameLine);
      const game = g.every((x) => x === null) ? null : g.reduce<number>((s, x) => s + (x ?? 0), 0);
      if (game === null && !has(res, L.model)) continue;
      lines[L.key] = { game, model: sumModel(res, L.model) };
    }
    // Doanh thu / thưởng-phạt / mua NL theo khách và tổng
    return {
      round, lines,
      roi: { game: roi, model: res.finance.roi },
      op: { game: op, model: res.finance.operatingProfit },
      inv: { game: inv, model: res.finance.investment },
      sl: Object.fromEntries(Object.entries(sl).map(([c, v]) => [c, { game: v, model: res.sales.customers.find((x) => x.customer === c)?.slOrderLines ?? NaN }])),
      adherence: { game: adh, model: res.ops.line.planAdherence },
      obsolete: { game: obsGame, model: dd && base ? (buildKpis(dd, res, base).find((k) => k.label === 'Obsolete products (%)')?.scenario ?? NaN) : NaN },
    };
  };
  const addCust = (o: RoundOut, res: Res, contracted: Record<string, number>, pb: Record<string, number>) => {
    for (const c of Object.keys(contracted)) {
      o.lines[`Contracted – ${c}`] = { game: contracted[c], model: sumModel(res, new RegExp(`^Contracted sales – ${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)) };
      o.lines[`Thưởng/phạt – ${c}`] = { game: pb[c], model: sumModel(res, new RegExp(`^Penalty service level – ${c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)) };
    }
  };
  const addPurchase = (o: RoundOut, res: Res, game: number) => {
    o.lines['Purchase value (Σ NCC)'] = { game, model: res.finance.rows.filter((x) => !x.isTotal && /mua NL/i.test(x.group)).reduce((s, x) => s + x.value, 0) };
  };

  if (mode === 'trial') {
    const d = (await import('../src/data/round0.json')).default as any;
    const r1 = (await import('../src/data/round1.json')).default as any;
    const r2 = (await import('../src/data/round2.json')).default as any;
    const { round1Inputs } = await import('../src/model/round1');
    const { round2Inputs } = await import('../src/model/round2');
    const tab2 = (l: string) => d.finance.lines.find((x: any) => x.label.replace(/ \(bottling\)$/, '') === l || x.label === l)?.value ?? null;
    const b = simulate(baselineInputs(d), d);
    const r0 = out('trial R0', b, (l) => (l === 'Interest components' ? tab2('Interest on components') : l === 'Interest products' ? tab2('Interest on products') : l === 'Bottling lines fixed costs' ? tab2('Bottling line fixed costs') : tab2(l)),
      d.finance.totals.roi ?? b.finance.roi, d.finance.totals.operatingProfit, d.finance.totals.investment, {}, d.ops.results.line.planAdherence ?? NaN);
    const res: RoundOut[] = [r0];
    for (const [name, rr, inputs, key] of [['trial R1', r1, round1Inputs(d, r1), 'r1'], ['trial R2', r2, round2Inputs(d, r2), 'r2']] as const) {
      const m = simulate(inputs, d);
      const row = (l: string) => { const x = (rr.finance.rows as any[]).find((y) => y.label === l); return x ? x[key] : null; };
      const o = out(name, m, row, rr.finance.roi, rr.finance.operatingProfit, rr.finance.investment,
        Object.fromEntries(Object.entries(rr.customers).map(([c, v]: [string, any]) => [c, v.slOrderLines])), rr.line.planAdherence, rr.kpi['Obsolete products (%)'], d, b);
      addCust(o, m, rr.finance.contracted, rr.finance.penaltyBonus);
      const realized = rr.finance.realizedRevenue, gm = rr.kpi['Gross margin (customer)'];
      const prod = ['Bottling lines fixed costs', 'Permanent employees', 'Flexible manpower', 'Mixer fixed costs', 'Mixer variable costs'].reduce((s, l) => s + (row(l) ?? 0), 0);
      addPurchase(o, m, realized - gm - prod);
      res.push(o);
    }
    return res;
  }
  if (mode === 'off1') {
    const d = (await import('../src/data/official/round0.json')).default as any;
    const g = (await import('../src/data/official/round1_results.json')).default as any;
    const { apply } = await import('./eval');
    const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
    for (const c of Object.keys(patch.purchasing.terms)) {
      const t = patch.purchasing.terms[c], comp = g.components[c];
      t.ciGame = g.decisions.purchasing[c]['Contract index'];
      t.reliabilityActual = comp.reliability;
      t.rejectionActual = comp.rejection;
    }
    const b = simulate(baselineInputs(d), d);
    const tab2 = (l: string) => d.finance.lines.find((x: any) => x.label === l)?.value ?? null;
    const r0 = out('official R0', b, (l) => (l === 'Interest components' ? tab2('Interest on components') : l === 'Interest products' ? tab2('Interest on products')
      : l === 'Bottling lines fixed costs' ? tab2('Bottling line fixed costs') : l === 'Permanent employees' ? tab2('Permanent employees (bottling)')
        : l === 'Flexible manpower' ? tab2('Flexible manpower (bottling)') : l === 'Outsourcing' ? tab2('Outsourcing (bottling)') : tab2(l)),
    d.finance.totals.roi ?? b.finance.roi, d.finance.totals.operatingProfit, d.finance.totals.investment, {}, d.ops.results.line.planAdherence ?? NaN);
    const m = simulate(apply(patch), d);
    return [r0, official('official R1', m, g, 'r1', g.kpis.find((k: any) => k.kpi === 'Obsolete products (%)').rounds['1'] / 100, d, b)];
  }
  if (mode === 'off2') {
    const bt = await import('./backtest-official-r2');
    const b = simulate(baselineInputs(bt.d), bt.d);
    return [official('official R2', bt.resAct, bt.g, 'r2', (bt.g.benchmark.find((k: any) => k.kpi === 'Obsolete products (%)')?.value ?? NaN), bt.d, b)];
  }
  if (mode === 'off3') {
    const bt = await import('./backtest-official-r3');
    const b = simulate(baselineInputs(bt.d), bt.d);
    return [official('official R3', bt.chay().act, bt.g, 'r3', (bt.g.kpis.find((k: any) => k.kpi === 'Obsolete products (%)')?.rounds['3'] ?? NaN) / 100, bt.d, b)];
  }
  throw new Error(`mode? ${mode}`);

  function official(name: string, m: Res, g: any, key: 'r1' | 'r2' | 'r3', obsGame: number, dd: any, base: Res): RoundOut {
    const row = (l: string, parent?: string) => { const x = (g.finance as any[]).find((y) => y.label === l && (!parent || y.parent === parent)); return x ? x[key] : null; };
    const o = out(name, m, (l) => row(l), row('ROI')!, row('Operating profit')!, row('Investment')!,
      Object.fromEntries(Object.entries(g.customers).map(([c, v]: [string, any]) => [c, v.slOrderLines])), g.line.adherence, obsGame, dd, base);
    const cust = Object.keys(g.customers);
    addCust(o, m, Object.fromEntries(cust.map((c) => [c, row(c, 'Contracted sales revenue')!])), Object.fromEntries(cust.map((c) => [c, row(c, 'Service level')!])));
    addPurchase(o, m, row('Purchase value')!);
    return o;
  }
}

// ---------------------------------------------------------------- tiến trình chính
const fmt = (x: number) => Math.round(x).toLocaleString('vi-VN');
const pp = (x: number) => (x * 100).toFixed(2).replace('.', ',');
async function runAll(): Promise<RoundOut[]> {
  // bốn tiến trình con chạy song song; ghép theo đúng thứ tự vòng
  const parts = await Promise.all(['trial', 'off1', 'off2', 'off3'].map(async (mode) => {
    const { stdout } = await execFileP('npx', ['tsx', 'scripts/backtest-all.ts', '--child', mode], { encoding: 'utf8', maxBuffer: 64 << 20 });
    return JSON.parse(stdout.slice(stdout.indexOf('@@JSON@@') + 8)) as RoundOut[];
  }));
  return parts.flat();
}
function table(rs: RoundOut[]) {
  const o: string[] = [];
  o.push('| Round | ROI game | ROI model | Lệch (điểm) | OP game | OP model | Inv game | Inv model | Adherence game / model | Obsolete game / model |');
  o.push('|---|---:|---:|---:|---:|---:|---:|---:|---|---|');
  for (const r of rs) o.push(`| ${r.round} | ${pp(r.roi.game)}% | ${pp(r.roi.model)}% | ${pp(r.roi.model - r.roi.game)} | ${fmt(r.op.game)} | ${fmt(r.op.model)} | ${fmt(r.inv.game)} | ${fmt(r.inv.model)} | ${pp(r.adherence.game)}% / ${pp(r.adherence.model)}% | ${Number.isFinite(r.obsolete?.game) ? pp(r.obsolete.game) + '% / ' + pp(r.obsolete.model) + '%' : ''} |`);
  o.push('');
  const keys = [...new Set(rs.flatMap((r) => Object.keys(r.lines)))];
  o.push(`| Dòng (game / model) | ${rs.map((r) => r.round).join(' | ')} |`);
  o.push(`|---|${rs.map(() => '---').join('|')}|`);
  for (const k of keys) o.push(`| ${k} | ${rs.map((r) => { const x = r.lines[k]; return !x ? '' : x.game === null ? `— / ${fmt(x.model)}` : `${fmt(x.game)} / ${fmt(x.model)}`; }).join(' | ')} |`);
  o.push('');
  o.push('SL order lines (game / model):');
  for (const r of rs) if (Object.keys(r.sl).length) o.push(`- ${r.round}: ${Object.entries(r.sl).map(([c, v]) => `${c} ${pp(v.game)} / ${pp(v.model)}`).join(' · ')}`);
  return o.join('\n');
}
function diff(a: RoundOut[], b: RoundOut[]) {
  const o: string[] = ['| Dòng | Round | game | model trước | model sau | |lệch| trước → sau | |', '|---|---|---:|---:|---:|---|---|'];
  let better = 0, worse = 0;
  for (const rb of b) {
    const ra = a.find((x) => x.round === rb.round)!;
    const row = (k: string, g: number | null, m0: number, m1: number, f: (x: number) => string) => {
      if (Math.abs(m1 - m0) < 1e-6 * Math.max(1, Math.abs(m0))) return;
      if (g === null) { o.push(`| ${k} | ${rb.round} | — | ${f(m0)} | ${f(m1)} | (game không có dòng) | |`); return; }
      const e0 = Math.abs(m0 - g), e1 = Math.abs(m1 - g);
      const tag = e1 < e0 - 1e-9 ? 'khá lên' : e1 > e0 + 1e-9 ? '**TỆ ĐI**' : '=';
      if (tag === 'khá lên') better++; else if (tag !== '=') worse++;
      o.push(`| ${k} | ${rb.round} | ${f(g)} | ${f(m0)} | ${f(m1)} | ${f(e0)} → ${f(e1)} | ${tag} |`);
    };
    row('ROI (điểm %)', rb.roi.game, ra.roi.model, rb.roi.model, (x) => pp(x));
    row('Operating profit', rb.op.game, ra.op.model, rb.op.model, fmt);
    row('Investment', rb.inv.game, ra.inv.model, rb.inv.model, fmt);
    row('Plan adherence (điểm %)', rb.adherence.game, ra.adherence.model, rb.adherence.model, (x) => pp(x));
    if (rb.obsolete && Number.isFinite(rb.obsolete.game)) row('Obsolete KPI (điểm %)', rb.obsolete.game, ra.obsolete?.model ?? NaN, rb.obsolete.model, (x) => pp(x));
    for (const [c, v] of Object.entries(rb.sl)) row(`SL ${c} (điểm %)`, v.game, ra.sl[c]?.model ?? NaN, v.model, (x) => pp(x));
    for (const [k, v] of Object.entries(rb.lines)) row(k, v.game, ra.lines[k]?.model ?? 0, v.model, fmt);
  }
  o.push('', `Khá lên: ${better} · Tệ đi: ${worse}`);
  return o.join('\n');
}

const argv = process.argv.slice(2);
if (argv[0] === '--child') {
  const r = await child(argv[1]);
  process.stdout.write('@@JSON@@' + JSON.stringify(r));
} else if (argv[0] === '--diff') {
  console.log(diff(JSON.parse(readFileSync(argv[1], 'utf8')), JSON.parse(readFileSync(argv[2], 'utf8'))));
} else if (argv[0] === '--json') {
  process.stdout.write(JSON.stringify(await runAll(), null, 1));
} else {
  console.log(table(await runAll()));
}
