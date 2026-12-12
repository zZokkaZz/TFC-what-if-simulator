// Tab "Round 2" (vòng chính thức): cái MỚI / MỞ KHÓA ở Round 2, model đã có hay chưa, chuỗi tác động giữa các phòng,
// và số Production interval tool CỦA GAME (data/official/TFC_Official_R2.xlsx) đặt cạnh số model.
// Số mang nhãn [game] chép từ file; số model ghi rõ "model". Không bịa luật: chỗ chưa có độ lớn ghi "chưa mô hình".
import { useMemo } from 'preact/hooks';
import type { ComponentKey, Round0Data, SkuKey } from '../data/types';
import type { OfficialR2Data, OfficialR2ToolResult } from '../data/officialR2Types';
import type { OfficialR1Results } from '../data/officialR1Types';
import type { Inputs, Results } from '../model/types';
import type { Est } from '../model/assumptions';
import { simulate } from '../model/simulate';
import { productionTool } from '../model/productionTool';
import { Badge, Card, Table } from './components';
import { eur, num, pct } from './format';
import { skuLabel } from './dataset';

/** Thứ tự SKU trong các tab tool của file (Orange 1L | O/Mango 1L | O/Mango+C 1L | Orange PET | C-power PET | O/Mango PET). */
const FILE_ORDER: SkuKey[] = ['Orange 1L', 'Mango 1L', 'C-power 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const CUSTOMERS = ['Super', 'Convi', 'SAVE'];
const intervalKey = (p: Inputs['sc']['products']) => FILE_ORDER.map((k) => num(p[k].productionIntervalDays)).join(' | ');

type Status = 'model' | 'part' | 'warn' | 'no';
const STATUS: Record<Status, [string, string]> = {
  model: ['có trong model', 'ok'],
  part: ['có một phần', 'warn-text'],
  warn: ['chỉ cảnh báo', 'warn-text'],
  no: ['chưa mô hình', 'ko'],
};
const St = ({ s }: { s: Status }) => <span class={STATUS[s][1]}>{STATUS[s][0]}</span>;

interface Props {
  data: Round0Data; r2: OfficialR2Data; r1: OfficialR1Results; start: Inputs; inputs: Inputs; res: Results; est: Est;
}

export function Round2Tab({ data, r2, r1, start, inputs, res, est }: Props) {
  const startRes = useMemo(() => simulate(start, data, est), [start, est]);
  const startKey = intervalKey(start.sc.products);
  // Mỗi dây chuyền gánh cả 6 SKU, các ô khác = bộ R2 đang nhập (cùng điều kiện với các dòng tool "6 SKU trên 1 dây chuyền")
  const perLine = useMemo(() => data.ops.lines.map((l) => ({ l, r: simulate({ ...start, ops: { ...start.ops, bottlingLine: l.name } }, data, est) })), [start, est]);
  const gameRow = (line: string, smed: boolean, speed: boolean, key: string): OfficialR2ToolResult | null => {
    if (line === r2.ops.tool.line && smed && speed) {
      const hit = r2.ops.intervalTries.find((t) => FILE_ORDER.map((k) => num(t.intervals[k])).join(' | ') === key);
      if (hit) return hit;
    }
    return r2.ops.lineTries.find((t) => t.line === line && t.smed === smed && t.increaseSpeed === speed && t.intervals === key) ?? null;
  };
  const curKey = intervalKey(inputs.sc.products);
  // Dòng tool game là 1 dây chuyền gánh cả 6 SKU → chỉ so khi bộ đang xem cũng chạy 1 dây chuyền (không so tổng 2 dây chuyền với tool 1 dây chuyền)
  const oneLine = res.ops.lines.length === 1;
  const curGame = oneLine ? gameRow(inputs.ops.bottlingLine, inputs.ops.smed, inputs.ops.increaseSpeed, curKey) : null;
  const L = res.ops.line;
  // Tool game tính lại cho bộ đang xem (công thức tool, tests/production-tool.test.ts): forecast từng SKU; SKU không sản xuất = 0
  const toolUnits = Object.fromEntries(res.forecast.products.map((p) => {
    const on = (res.opsRaw.production.find((q) => q.sku === p.sku)?.batchesPerWeek ?? 0) > 0;
    return [p.sku, on ? p.forecast ?? p.demand : 0];
  })) as Partial<Record<SkuKey, number>>;
  const toolLines = productionTool(inputs, data, toolUnits);
  const promoOpt = data.sales.options.find((o) => o.key === 'promotionalPressure');
  const promoRows = r2.sales.negotiate.filter((x) => x.item === 'Promotional pressure');
  const ds = r2.purchasing.dualSourcing;
  const fee = eur(ds.feePerYear);
  const changedListing = r2.purchasing.market.filter((m) => m.changed && !m.current);
  const r1Roi = r1.finance.find((x) => x.label === 'ROI')?.r1 ?? null;

  return (
    <div class="single">
      <Card title="Round 2 chính thức — đọc trước">
        <p>Mọi ô đang nhập trong game Round 2 = <b>bộ đã nộp Round 1</b> (file R2, đội kiểm 12 màn hình). Nút <b>"Nạp R2 đang nhập"</b> ở thanh trên nạp đúng bộ này (CI NCC = số game R2; reliability / rejection thực tế = quan sát Round 1).
          Model chạy bộ này: ROI <b>{pct(startRes.finance.roi, 2)}</b> (model){r1Roi !== null && <> — game Round 1 đạt <b>{pct(r1Roi, 2)}</b> [game] với cùng quyết định</>}.</p>
        <p class="muted">Ký hiệu: <b>[game]</b> = số chép từ data/official/TFC_Official_R2.xlsx. "Model" = số simulator. Trạng thái: <St s="model" /> = đổi ô trên web là ROI đổi; <St s="warn" /> = chỉ có cảnh báo, ROI không đổi; <St s="no" /> = chưa có trên web.</p>
      </Card>

      <Card title="1. Quyết định mới / mở khóa ở Round 2 và model đã có chưa">
        <Table head={['Phòng', 'Quyết định', 'Luật / chi phí [game]', 'Trên web', 'Tác động sang phòng khác']} rows={[
          ['Ops', 'Đổi dây chuyền chính', `${data.ops.lines.map((l) => `${l.name} ${num(l.speedLph)} L/giờ, ${l.workersPerShift} người/ca, phí năm ${eur(l.annualFee)}`).join('; ')}. Không phí đổi (Info Center)`, <St s="model" />, 'Giờ chạy, changeover, breakdown → số ca cần → plan adherence → SL từng SKU (SC) → phạt / thưởng (Sales). Lương ca, phí năm, investment (Finance)'],
          ['Ops', 'Đổi máy trộn chính', `${data.ops.mixers.map((m) => `${m.name} mẻ ${num(m.minBatchL)}–${num(m.maxBatchL)} L, phí năm ${eur(m.annualFee)}`).join('; ')}. Không phí đổi`, <St s="model" />, 'Mẻ tối thiểu × production interval (SC) → sản xuất thừa, tồn, hủy. Phí năm + phí giờ, investment'],
          ['Ops', 'Chạy 2–3 dây chuyền / máy trộn, gán SKU', 'Tối đa 3 mỗi loại; mỗi SKU gán 1 dây chuyền + 1 máy trộn; ca / SMED / speed theo từng dây chuyền; PM 1 hoặc 3 giờ / tuần mỗi dây chuyền', <St s="model" />, 'Ô ở tab Ops (thêm dây chuyền / máy trộn, gán SKU). Tách 1L / PET: size changeover = 0 [game tool]; thêm phí năm, operator, investment; máy để không vẫn trả phí. Bảng "Từng dây chuyền / máy trộn" ở tab Ops'],
          ['Sales', 'Promotional pressure', `Bán thêm: ${(['Light', 'Middle', 'Heavy'] as const).map((k) => { const lv = promoOpt?.levels?.[k]; return lv ? `${k} ${num(lv.min * 100, 1)}–${num(lv.max * 100, 1)}%` : k; }).join(', ')}; khách Value for money và cặp slowmover ×2. CI đo ở bảng 4`, <St s="model" />, 'Nhu cầu (ước lượng: điểm giữa khoảng) → giờ dây chuyền, NL, tồn, kho. CI (số game). Game KHÔNG tự tăng forecast → xem dòng Forecasting'],
          ['Sales', 'Forecasting (% từng SKU, bước 5%)', 'Forecast = Weekly demand × (1 + %). Safety stock và lot size tính theo tuần FORECAST. Game KHÔNG tự chỉnh khi đổi promotion', <St s="model" />, 'Ô ở tab Sales. Forecast ≠ nhu cầu → SS hiệu dụng (ước lượng) → tồn, hủy (bias dương) hoặc thiếu hàng, phạt (bias âm); SS / lot NL theo forecast NL. Sản lượng vẫn theo nhu cầu thật. Dùng trong Production interval tool'],
          ['Sales', 'Category management (bỏ SKU với 1 khách)', `${r2.sales.catMgmt.reduce((s, c) => s + CUSTOMERS.length - c.locked.length, 0)} / ${r2.sales.catMgmt.length * CUSTOMERS.length} ô mở. Forecast KHÔNG tự giảm`, <St s="model" />, 'Ô ở tab Sales. Mất doanh thu cặp đó → nhu cầu, giờ dây chuyền, NL, tồn (model); phải tự giảm forecast (cảnh báo gợi ý %); bỏ hết SKU dùng 1 NL → Purchasing phải Terminate. CI khách khi bỏ SKU: chưa đo'],
          ['Sales', 'Shortage rule', r2.sales.shortageRule.choices.join(' / '), <St s="warn" />, 'Chỉ có tác dụng khi thiếu hàng: ai được giao trước. Model: hệ số = 0'],
          ['Purchasing', 'Dual sourcing (NCC phụ)', `${ds.components.join(', ')}; tối đa ${ds.maxPerComponent} NCC phụ / NL; ${fee} / năm mỗi NCC phụ`, <St s="model" />, 'Ô ở tab Purchasing. Availability NL ↑ khi sắp hết (đơn = 1 tuần forecast; độ lớn ước lượng) → plan adherence, SL. Phí cố định = dòng Indirect mới; mua ở NCC phụ vào Purchase value'],
          ['SC', 'Production interval tool', `Miễn phí; chỉ tính thử, lúc mở chọn được ${r2.ops.tool.line}`, <St s="part" />, 'Số của game để chọn interval; so với model ở bảng 2'],
        ]} />
      </Card>

      <Card title="2. Production interval tool CỦA GAME so với model">
        <p class="muted">Tool game không tính breakdown, hàng hủy, lương, phí máy. Model "chạy" gồm giờ start-up loss và phần sản xuất bù hàng hủy / phế phẩm, nên thường cao hơn tool vài %.</p>
        <p><b>Tool game tính lại cho bộ đang xem</b> (từng dây chuyền). Công thức của tool: chạy = forecast lít ÷ tốc độ; formula = Σ(5 ÷ interval) × giờ formula; size = 2 × 5 ÷ max(interval nhỏ nhất 1L, PET) × giờ size; SMED ÷ 1,3. Khớp <b>158/158</b> lần game đã tính thử [công thức tool game].
          Changeover <b>thật</b> của game ≈ 0,96–1,22 × số tool (5 round đã nộp); model hiệu chỉnh theo số thật nên khác tool — xem ASSUMPTIONS mục 50.</p>
        <Table head={['Dây chuyền', 'SKU', 'Ca', 'Tool: chạy', 'Tool: formula + size', 'Tool: tổng', 'Tool: utilization', 'Model: chạy', 'Model: changeover', 'Model: breakdown']}
          rows={toolLines.map((t) => {
            const m = res.ops.lines.find((l) => l.name === t.name);
            return [t.name, t.skus.map((k) => skuLabel(k, data)).join(', ') || '—', t.shifts, num(t.runH, 1), `${num(t.formulaChangeoverH, 1)} + ${num(t.sizeChangeoverH, 1)}`, <b>{num(t.totalH, 1)}</b>,
              <span class={t.utilization > 0.85 ? 'warn-text' : ''}>{pct(t.utilization)}</span>,
              m ? num(m.run, 1) : '—', m ? num(m.changeover, 1) : '—', m ? num(m.breakdown, 1) : '—'];
          })} />
        <p>Quyết định đang xem trên web: <b>{inputs.ops.bottlingLine}</b>, {inputs.ops.shifts} ca, SMED {inputs.ops.smed ? 'có' : 'không'}, speed {inputs.ops.increaseSpeed ? 'có' : 'không'}, interval {curKey}.{' '}
          {curGame
            ? <>Game đã tính thử đúng tổ hợp này: chạy <b>{num(curGame.runH, 1)}</b>, changeover <b>{num(curGame.formulaChangeoverH + curGame.sizeChangeoverH, 1)}</b> giờ/tuần [game] · model chạy {num(L.run, 1)}, changeover {num(L.changeover, 1)}, breakdown {num(L.breakdown, 1)} giờ/tuần.</>
            : oneLine
              ? <span class="warn-text">Game chưa tính thử tổ hợp này — số tool ở bảng trên là công thức tool tính lại; SC bấm Production interval tool trong game để kiểm.</span>
              : <span class="muted">Đang chạy {res.ops.lines.length} dây chuyền: so từng dây chuyền ở bảng trên.</span>}</p>
        <Table head={['Dây chuyền (cả 6 SKU, 4 ca, SMED + speed, interval R2)', 'Tool: chạy [game]', 'Tool: changeover [game]', 'Tool: tổng giờ [game]', 'Model: chạy', 'Model: changeover', 'Model: breakdown', 'Model: plan adherence', 'Model: ROI']}
          rows={perLine.map(({ l, r }) => {
            const g = gameRow(l.name, true, true, startKey);
            const over = r.ops.line.outsourced > 0.5;
            return [l.name,
              g ? num(g.runH, 1) : 'thiếu dữ liệu', g ? num(g.formulaChangeoverH + g.sizeChangeoverH, 1) : 'thiếu dữ liệu', g ? <b>{num(g.totalH, 1)}</b> : 'thiếu dữ liệu',
              num(r.ops.line.run, 1), num(r.ops.line.changeover, 1), num(r.ops.line.breakdown, 1), pct(r.ops.line.planAdherence),
              <span class={over ? 'ko' : ''}>{pct(r.finance.roi, 2)}{over ? ' (thuê ngoài)' : ''}</span>];
          })} />
        <p class="muted">Cách chia 2 dây chuyền game đã tính thử (tool, giờ/tuần [game]). Muốn so với model: thêm dây chuyền + gán SKU ở tab Ops, rồi xem bảng "Tool game tính lại" ở trên.</p>
        <Table head={['Cách chia', 'Dây chuyền', 'SKU / interval', 'Chạy', 'Changeover (formula + size)', 'Tổng', 'Chi phí tool / năm']}
          rows={r2.ops.lineTries.filter((t) => /^Chia/.test(t.scenario)).map((t) => [t.scenario.replace(/:.*/, ''), t.line, t.intervals, num(t.runH, 1), `${num(t.formulaChangeoverH, 1)} + ${num(t.sizeChangeoverH, 1)}`, num(t.totalH, 1), eur(t.totalCosts)])} />
      </Card>

      <Card title="3. Forecasting và nhu cầu">
        <p class="muted">Weekly demand [game] = nhu cầu TB round trước, làm tròn trăm (R1 = R0 ở cả 6 SKU). Model: 0% = nhu cầu baseline (lệch Weekly demand ≤ 0,25%); promotion đổi nhu cầu model nhưng <b>không</b> đổi forecast. Ô % ở tab Sales. Lệch = forecast ÷ nhu cầu − 1; SS hiệu dụng = SS × r − (1 − r) × (interval + frozen) <Badge basis="estimate" />.</p>
        <Table head={['SKU', 'Weekly demand [game]', '% R2 đang nhập [game]', '% đang xem', 'Forecast (đang xem)', 'Nhu cầu model (đang xem)', 'Lệch', 'SS quyết định → hiệu dụng (tuần)', 'Gợi ý % (bước 5%)']}
          rows={FILE_ORDER.map((k) => {
            const f = r2.sales.forecasting.find((x) => x.sku === k)!;
            const p = res.forecast.products.find((x) => x.sku === k);
            if (!p) return [skuLabel(k, data), num(f.weeklyDemand), `${num(f.pct * 100)}%`, '—', '—', '—', '—', '—', '—'];
            const sg = (x: number) => `${x >= 0 ? '+' : '−'}${num(Math.abs(x) * 100, 1)}%`;
            return [skuLabel(k, data), num(f.weeklyDemand), `${num(f.pct * 100)}%`, `${num(p.pct * 100)}%`, num(p.forecast ?? NaN), num(p.demand), Math.abs(p.ratio - 1) > 0.005 ? <b>{sg(p.ratio - 1)}</b> : sg(p.ratio - 1), `${num(p.ssDecision, 1)} → ${num(p.ssEffective, 2)}`, `${p.suggestPct >= 0 ? '+' : ''}${Math.round(p.suggestPct * 100)}%`];
          })} />
      </Card>

      <Card title="4. Promotional pressure: CI theo bảng Negotiate R2 [game]">
        <Table head={['Khách', ...['None', 'Light', 'Middle', 'Heavy'].map((x) => `${x}${x === 'Light' ? ' (đang nhập)' : ''}`), 'Promotion đang xem → CI model']}
          rows={CUSTOMERS.map((cu) => {
            const base = r2.sales.contracts.find((k) => k.customer === cu)!;
            const cell = (lv: string) => {
              if (lv === base.promotionalPressure) return `${num(base.contractIndex, 4)}`;
              const row = promoRows.find((x) => x.customer === cu && x.tried === lv);
              return row && row.ci !== null ? `${num(row.ci, 4)} (${row.delta !== null && row.delta >= 0 ? '+' : ''}${num(row.delta ?? NaN, 4)})` : 'thiếu dữ liệu';
            };
            const c = res.sales.customers.find((x) => x.customer === cu);
            return [cu, cell('None'), cell('Light'), cell('Middle'), cell('Heavy'), c ? `${c.terms.promotionalPressure}: ${num(c.contractIndex, 4)}` : ''];
          })} />
        <p class="muted">CI cộng dồn: game kiểm tổ hợp "SL 98 + Pallet layer + Heavy" lệch 0,0000 so với tổng từng ô. Bảng CI SL / shelf life / payment R2 trùng bảng R1 (đã kiểm trong test) nên model dùng chung một bảng.</p>
      </Card>

      <Card title="5. Category management [game] (✓ đang bán, ✗ không, 🔒 game khóa)">
        <Table head={['SKU', ...CUSTOMERS, 'Nhu cầu R0 theo khách (đv/tuần)']}
          rows={r2.sales.catMgmt.map((c) => [skuLabel(c.sku, data), ...CUSTOMERS.map((cu) => `${c.on[cu] ? '✓' : '✗'}${c.locked.includes(cu) ? ' 🔒' : ''}`),
            CUSTOMERS.map((cu) => { const x = data.sales.customerProduct.find((r) => r.customer === cu && r.sku === c.sku); return x ? `${cu} ${num(x.demandPerWeek)}` : null; }).filter(Boolean).join(' · ')])} />
        <p class="muted">Đã mô hình (ô ở tab Sales): bỏ 1 cặp → nhu cầu SKU giảm đúng phần khách đó → giờ dây chuyền, NL, tồn, doanh thu đổi; bỏ hẳn SKU → không sản xuất, bớt changeover (khớp tool game, tests/catmgmt.test.ts). Forecast KHÔNG tự giảm (phải giảm tay — cảnh báo gợi ý %); ảnh hưởng CI khách chưa đo.</p>
      </Card>

      <Card title="6. Purchasing: dual sourcing và NCC đổi điều khoản niêm yết">
        <p>Dual sourcing [game]: {ds.text}</p>
        <Table head={['Nguyên liệu', 'NCC đang dùng', 'Availability R1 [game]', 'Reliability thực tế R1 [game]', 'Dual sourcing']}
          rows={(['Pack', 'PET', 'Orange', 'Mango', 'Vitamin C'] as ComponentKey[]).map((c) => {
            const o = r1.components[c];
            return [c, o?.supplier ?? '', o ? pct(o.availability) : 'thiếu dữ liệu', o ? pct(o.reliability) : 'thiếu dữ liệu', ds.components.includes(c) ? (inputs.purchasing.secondary?.[c] ? `NCC phụ: ${inputs.purchasing.secondary[c]}` : `được phép (${fee}/năm) — chọn ở tab Purchasing`) : 'không cho'];
          })} />
        {changedListing.length > 0 && <p class="warn-text">Điều khoản niêm yết đổi ở Round 2 (model dùng điều khoản + CI niêm yết Round 2 của các NCC này, R2_Pur_market; đàm phán lại thì tra bảng CI R2 hoặc nhập "CI game hiển thị"): {changedListing.map((m) => `${m.supplier}: ${m.changeNote.replace(/^CÓ \([^)]*\):\s*/, '')}`).join(' · ')}</p>}
      </Card>

      <Card title="7. Chuỗi tác động cần thống nhất giữa 4 phòng">
        <ul>
          <li><b>Promotion ↑</b> (Sales) → nhu cầu ↑ → Sales phải tăng <b>forecast</b> → SC: SS / lot theo tuần forecast → Ops: giờ dây chuyền ↑, có thể cần thêm ca → plan adherence ↓ → SL ↓. CI giảm (bảng 4). Model: có nhu cầu + CI + forecast — forecast KHÔNG tự tăng theo promotion (giống game): không chỉnh thì SS hiệu dụng mỏng đi, xem bảng Forecast.</li>
          <li><b>Đổi dây chuyền</b> (Ops) → giờ / tuần (bảng 2) → số ca tối thiểu → lương ca; dây chuyền kén bao bì (Narrow) + NL chất lượng kém (Purchasing) → hỏng nhiều. Interval (SC) quyết định số lần changeover.</li>
          <li><b>Forecast</b> (Sales) → cả SC (SS, lot), Ops (tool, ca), Purchasing (đơn NCC phụ = 1 tuần forecast). Lệch dương: tồn + hủy; lệch âm: thiếu hàng + phạt.</li>
          <li><b>Bỏ SKU</b> (Sales cat.mgmt) → SC giảm forecast / SS; Ops bớt changeover; Purchasing Terminate NCC nếu NL không còn dùng.</li>
          <li><b>Dual sourcing</b> (Purchasing) → availability NL khi NCC chính trễ → SL (SC, Sales). Chỉ đáng với NL hay thiếu.</li>
          <li><b>Hứa SL</b> (Sales): bài học R1 — hứa = SL model dự kiến − 1 đến 1,5 điểm (SAVE trừ thêm ~1). Mọi đổi máy / ca / promotion làm SL đổi → xem lại mức hứa.</li>
        </ul>
      </Card>

      <details class="card">
        <summary><b>Toàn bộ mục mới / đã kiểm ở Round 2 [game, chữ của file]</b> ({r2.newItems.length} mục)</summary>
        <Table head={['Phòng', 'Mục', 'Trạng thái / ở đâu', 'Chi tiết', 'Chi phí', 'Tác dụng', 'Info Center']}
          rows={r2.newItems.map((x) => [x.dept, x.item, x.status, x.detail, x.cost, x.effect, x.infocenter])} />
      </details>
    </div>
  );
}
