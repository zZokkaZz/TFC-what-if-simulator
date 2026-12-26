// Cảnh báo liên phòng ban: so kết quả kịch bản với baseline (và với giới hạn tuyệt đối),
// mỗi cảnh báo nói rõ phòng gây ra → phòng bị ảnh hưởng, và dòng nào của bảng ROI đổi bao nhiêu.
import type { Round0Data, SkuKey } from '../data/types';
import type { Inputs, Results } from './types';
import { COEFFS } from './assumptions';
import { deadlineOfficialOn, deadlinePerHour, deadlineShortage, simulateSales } from './sales';
import { simulate } from './simulate';
import { COMPONENTS } from './purchasing';
import { lateLines } from './neoR2';

export type WDept = 'Ops' | 'SC' | 'Purchasing' | 'Sales' | 'Finance';

export interface RoiImpact { label: string; delta: number | null; note?: string } // delta null = chưa mô hình
export interface Warning {
  id: string;
  severity: 'critical' | 'warn' | 'info';
  from: WDept;
  to: WDept[];
  title: string;
  detail: string;
  roi: RoiImpact[];
}

const pct = (x: number, d = 1) => `${(x * 100).toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: d })}%`;
const n0 = (x: number) => Math.round(x).toLocaleString('vi-VN');
const thuongPhat = (x: number) => (x >= 0 ? `thưởng €${n0(x)}` : `phạt €${n0(-x)}`);
const n1 = (x: number) => x.toLocaleString('vi-VN', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const n2 = (x: number) => x.toLocaleString('vi-VN', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
/** Chênh lệch điểm % có dấu, dấu theo số đã làm tròn (không ra "−0,00"). */
const pt2 = (x: number) => {
  const a = Math.abs(x * 100);
  const s = Number(a.toFixed(2)) === 0 ? '±' : x > 0 ? '+' : '−';
  return `${s}${a.toLocaleString('vi-VN', { maximumFractionDigits: 2, minimumFractionDigits: 2 })} điểm %`;
};

/**
 * Câu mô tả tác động của Investment lên ROI, ĐÚNG THEO DẤU của Operating profit.
 * ROI = OP ÷ Investment: OP > 0 thì Investment giảm → ROI tăng; OP < 0 (đang lỗ) thì Investment giảm → ROI XẤU ĐI
 * (cùng một khoản lỗ chia cho mẫu nhỏ hơn). "Phần do Investment" = OP kịch bản ÷ Inv kịch bản − OP kịch bản ÷ Inv baseline.
 */
export function investmentRoiNote(operatingProfit: number, investment: number, baseInvestment: number): string {
  const dInv = investment - baseInvestment;
  if (Math.abs(dInv) < 0.5 || investment <= 0 || baseInvestment <= 0) return '';
  const effect = operatingProfit / investment - operatingProfit / baseInvestment;
  const verb = dInv < 0 ? 'giảm' : 'tăng';
  if (Math.abs(operatingProfit) < 0.5) return `Investment ${verb} €${n0(Math.abs(dInv))}; Operating profit ≈ 0 nên phần này không đổi ROI.`;
  const opState = operatingProfit < 0 ? `đang âm (−€${n0(-operatingProfit)}, lỗ)` : `đang dương (€${n0(operatingProfit)})`;
  const dir = effect > 0 ? 'làm ROI tốt lên' : 'làm ROI xấu đi';
  return `Investment ${verb} €${n0(Math.abs(dInv))}. Operating profit ${opState} nên riêng phần Investment ${verb} ${dir} (${pt2(effect)}); ROI tổng xem ở thanh trên.`;
}

/** ROI nếu game KHÔNG tính hạn dùng theo từng khách mà lấy khách đòi cao nhất cho mọi khách (trường hợp xấu của COEFFS.shelfLifeByCustomer). */
export function roiStrictestShelf(cur: Inputs, data: Round0Data): number {
  const c = COEFFS.shelfLifeByCustomer as { value: number }, v = c.value;
  c.value = 0;
  try { return simulate(cur, data).finance.roi; } finally { c.value = v; }
}

/** Kho thành phẩm TỰ LÀM rẻ nhất cho đúng bộ quyết định này (số chỗ tối ưu theo model, 2–4 người): thước đo cho lựa chọn thuê kho. Round 3 thật thuê kho mà không đặt cạnh số này. */
export function bestOwnWarehouse(cur: Inputs, data: Round0Data): { places: number; fte: number; roi: number; operatingProfit: number } {
  const own = (places: number, fte: number) => {
    const r = simulate({ ...cur, ops: { ...cur.ops, outsourceFg: 'None', fgPalletLocations: places, fgFte: fte } }, data);
    return { places, fte, roi: r.finance.roi, operatingProfit: r.finance.operatingProfit, best: r.ops.fg.costOptimalCapacity };
  };
  const places = own(Math.max(10, cur.ops.fgPalletLocations), 3).best;
  const { best: _, ...x } = [2, 3, 4].map((f) => own(places, f)).reduce((a, b) => (b.roi > a.roi ? b : a));
  return x;
}

function changed(base: Inputs, cur: Inputs, pick: (i: Inputs) => unknown) {
  return JSON.stringify(pick(base)) !== JSON.stringify(pick(cur));
}

export function crossWarnings(data: Round0Data, base: Inputs, cur: Inputs, res: Results, baseRes: Results): Warning[] {
  const out: Warning[] = [];
  // Δ của (tổng) các dòng P&L khớp regex — vd /^Penalty service level/ cộng 3 khách
  const row = (re: RegExp) => {
    const sum = (rows: Results['finance']['rows']) => rows.filter((x) => !x.isTotal && re.test(x.label)).reduce((s, x) => s + x.value, 0);
    return sum(res.finance.rows) - sum(baseRes.finance.rows);
  };
  const PEN = /^Penalty service level/;
  // Dấu theo ROI: chi phí tăng = xấu; ở đây trả Δ của dòng (chi phí dương), UI tô màu theo loại dòng
  const imp = (label: string, re: RegExp, note?: string): RoiImpact => ({ label, delta: row(re), note });
  const notModeled = (label: string, note: string): RoiImpact => ({ label, delta: null, note });
  // ---------- Round 3: lựa chọn mới ----------
  const r3 = data.newOptionsR3;
  if (r3) {
    const co = cur.ops, x = res.ops.fgOutsource;
    if (co.inflatePet) {
      const spare = res.ops.rm.recommendedCapacity < co.rmPalletLocations;
      out.push({
        id: 'r3-inflate', severity: spare ? 'warn' : 'info', from: 'Ops', to: ['Purchasing', 'Finance'],
        title: `Tự thổi chai PET${spare ? `: kho NL đang thuê dư chỗ (${n0(co.rmPalletLocations)}, đỉnh ≈ ${n0(res.ops.rm.peakPallets)})` : ''}`,
        detail: `Phôi rẻ và gọn hơn nên tiền mua, vận chuyển và kho NL giảm, nhưng Investment tăng €${n0(r3.inflatePet.investment)}. Chỉ có lợi khi giảm luôn số chỗ và FTE kho NL. Điện, người, hỏng máy của module: thiếu dữ liệu, chưa tính.`,
        roi: [imp('Machines (Investment)', /^Machines$/), imp('Phí module', /^Inflate PET/), imp('Kho NL', /^(Pallet locations raw|Overflow raw|Inbound)/)],
      });
    }
    if (x) {
      const own = co.fgFte > 0 || co.fgPalletLocations > 0, nha = bestOwnWarehouse(cur, data), hon = nha.operatingProfit - res.finance.operatingProfit;
      out.push({
        id: 'r3-outsource', severity: 'warn', from: 'Ops', to: ['SC', 'Finance'],
        title: `Thuê ngoài kho thành phẩm (${x.type}): €${n0(x.total)} một round, ${hon > 0 ? 'đắt' : 'rẻ'} hơn tự làm kho €${n0(Math.abs(hon))}`,
        detail: `Tự làm kho rẻ nhất cho đúng bộ này: ${n0(nha.places)} chỗ + ${nha.fte} người, ROI ${pct(nha.roi, 2)}. Phí theo hóa đơn thật Round 3: lưu ${n0(COEFFS.outsourceFgDays.value)} ngày làm việc, và ${n0(COEFFS.outsourceFgPrepMinutes.value)} phút công €42/giờ cho mỗi pallet từ xưởng (không ghi trong biểu phí). SC giảm 100 pallet tồn thì bớt €${n0((x.storage / Math.max(1, x.avgPallets)) * 100)}.${x.type === 'MCC' ? ' MCC: chưa có mức giảm của từng đối tác.' : ''}${own ? ' Ô chỗ và FTE kho TP không còn tính phí; trong game nên đưa về 0 nếu game vẫn cho nhập.' : ''}`,
        roi: [imp('Thuê ngoài kho TP', /^(Outsourcing (finished goods|pallet locations|handling)|MCC \(phí năm\))/), imp('Kho TP tự làm', /^(Pallet locations finished|Overflow finished|Outbound permanent|Outbound flexible)/)],
      });
    }
    const vc = Object.entries(cur.sales.customers).filter(([, t]) => t.vmi).map(([c]) => c);
    if (vc.length) out.push({
      id: 'r3-vmi-cust', severity: 'info', from: 'Sales', to: ['SC', 'Finance'],
      title: `VMI với khách: ${vc.join(', ')}`,
      detail: `Game tự đặt deadline ${r3.vmiCustomer.orderDeadline} và ${r3.vmiCustomer.tradeUnit}. Khách đang ở deadline sớm hơn thì mức giao giảm; muộn hơn thì tăng. Tự đổi hai ô đó cho cùng CI mà không mất phí. Lợi ích dự báo, hủy hàng: game không cho số, chưa tính nên ROI thật có thể cao hơn; game ghi thành công tùy loại khách và chỗ trống ở kho khách.`,
      roi: [imp('Phí VMI khách', /^VMI với khách/), imp('Penalty service level', PEN)],
    });
    const sd = COMPONENTS.filter((c) => cur.purchasing.supplierDevelopment?.[c]);
    if (sd.length) out.push({
      id: 'r3-supdev', severity: 'warn', from: 'Purchasing', to: ['Finance'],
      title: `Supplier development: ${sd.map((c) => cur.purchasing.suppliers[c]).join(', ')}`,
      detail: 'Model chỉ trừ phí. Game không cho biết reliability tăng, hàng loại giảm bao nhiêu; NCC còn có quyền từ chối.',
      roi: [imp('Phí supplier development', /^Supplier development/), notModeled('Reliability, rejection', 'thiếu dữ liệu')],
    });
  }

  const scLot = changed(base, cur, (i) => Object.values(i.sc.components).map((c) => c.lotSizeWeeks));
  const scSsRm = changed(base, cur, (i) => Object.values(i.sc.components).map((c) => c.safetyStockWeeks));
  const scInterval = changed(base, cur, (i) => Object.values(i.sc.products).map((p) => p.productionIntervalDays));
  const scSsFg = changed(base, cur, (i) => Object.values(i.sc.products).map((p) => p.safetyStockWeeks));
  const scFrozen = cur.sc.frozenPeriodWeeks !== base.sc.frozenPeriodWeeks;
  const o = res.ops, ob = baseRes.ops;

  // --- SC → Ops: kho NL ---
  if ((scLot || scSsRm) && Math.abs(o.rm.peakPallets - ob.rm.peakPallets) > 5) {
    const up = o.rm.peakPallets > ob.rm.peakPallets;
    out.push({
      id: 'sc-rm', severity: o.rm.overflowShare > 0.05 ? 'warn' : 'info', from: 'SC', to: ['Ops', 'Finance'],
      title: `${scLot ? 'Lot size' : 'Safety stock'} NL đổi → kho NL ${up ? 'đầy hơn' : 'nhẹ hơn'}`,
      detail: `Đỉnh pallet ${n0(ob.rm.peakPallets)} → ${n0(o.rm.peakPallets)} (sức chứa ${n0(o.rm.capacity)}), số ngày tràn ${ob.rm.daysOverCapacity} → ${o.rm.daysOverCapacity}, đỉnh giờ công kho NL ${n1(ob.rm.peakDayHours)} → ${n1(o.rm.peakDayHours)} giờ/ngày. ${up ? 'Ops cân nhắc thêm pallet location / FTE kho NL.' : ''}`,
      roi: [imp('Overflow raw materials warehouse', /^Overflow raw/), imp('Inbound flexible manpower', /^Inbound flexible/), imp('Interest on components', /^Interest on components/), imp('Investment: Stock', /^Stock$/)],
    });
  }
  // --- SC → Purchasing/Finance: lot size NL giảm → nhiều chuyến giao hơn (phí vận chuyển/đơn hàng CHƯA mô hình) ---
  const lotDown = res.sc.components.filter((c) => cur.sc.components[c.key].lotSizeWeeks < base.sc.components[c.key].lotSizeWeeks);
  if (lotDown.length) {
    const trips = (c: (typeof res.sc.components)[number]) => {
      const b = baseRes.sc.components.find((x) => x.key === c.key)!;
      const v = c.deliveries.value, bv = b.deliveries.value;
      return `${c.key} ${n1(base.sc.components[c.key].lotSizeWeeks)} → ${n1(cur.sc.components[c.key].lotSizeWeeks)} tuần${v !== null && bv !== null ? ` (${n1(bv)} → ${n1(v)} lần giao/round)` : ''}`;
    };
    out.push({
      id: 'sc-lot-trips', severity: 'warn', from: 'SC', to: ['Purchasing', 'Finance'],
      title: 'Giảm lot size làm tăng số chuyến giao → phí vận chuyển & phí đơn hàng tăng (ước lượng)',
      detail: `${lotDown.map(trips).join('; ')}. Phí vận chuyển (trong Purchase value) = phí R0 × tỷ lệ mô hình "phí mỗi chuyến × số chuyến + phí đơn vị" (tab 4); phí đơn hàng nhập = số R0 × tỷ lệ số chuyến — đều là ước lượng, game không công bố công thức.`,
      roi: [
        ...lotDown.map((c) => imp(`Purchase value ${c.key} (gồm vận chuyển)`, new RegExp(`\\(${c.key}\\)`))),
        imp('Inbound order lines', /^Inbound order lines$/), imp('Inbound orders', /^Inbound orders$/),
      ],
    });
  }
  // --- Purchasing: NCC, ô đàm phán, số game ---
  const purChanged = (c: string) => changed(base, cur, (i) => [i.purchasing.suppliers[c as keyof typeof i.purchasing.suppliers], i.purchasing.terms?.[c as keyof typeof i.purchasing.terms]]);
  for (const p of res.purchasing.components) {
    const pb = baseRes.purchasing.components.find((x) => x.key === p.key)!;
    const t = cur.purchasing.terms[p.key];
    const rowRe = new RegExp(`\\(${p.key}\\)`);
    if (!purChanged(p.key)) continue;
    // Giá / purchase value
    const missing: string[] = [];
    if (p.ciBasis !== 'game' && p.ciBasis !== 'table' && !p.ciCurve && (p.ciStale || !p.isR0Supplier)) missing.push(`contract index (đang dùng ${p.contractIndex.toLocaleString('vi-VN', { maximumFractionDigits: 4 })} ${p.isR0Supplier ? 'của hợp đồng R0' : 'niêm yết thị trường'}, trước đàm phán)`);
    if (p.ciGameVsTable !== null) missing.push(`CI game đang nhập ${p.contractIndex.toLocaleString('vi-VN', { maximumFractionDigits: 4 })} khác bảng CI game cho điều khoản hiện tại (${p.ciGameVsTable.toLocaleString('vi-VN', { maximumFractionDigits: 4 })}) — nếu vừa đổi điều khoản thì ô CI game là của điều khoản cũ: xóa ô (model dùng bảng) hoặc nhập số game mới; nếu đúng là số game vừa Calculate thì bỏ qua`);
    if (!p.isR0Supplier && t.reliabilityActual === null) missing.push(`reliability thực tế (ước lượng ${pct(p.reliability)} = cam kết − chênh lệch TB R0)`);
    if (!p.isR0Supplier && t.rejectionActual === null) missing.push(`rejection (ước lượng ${pct(p.rejection)} = mức R0 của ${p.key})`);
    out.push({
      id: `pur-${p.key}`, severity: missing.length ? 'warn' : 'info', from: 'Purchasing', to: ['SC', 'Ops', 'Finance'],
      title: `${p.key}: ${p.isR0Supplier ? 'đổi điều kiện hợp đồng' : `đổi NCC ${p.supplierR0} → ${p.supplier}`} → purchase value €${n0(pb.purchaseValue)} → €${n0(p.purchaseValue)}`,
      detail: `Giá cơ bản €${p.basePrice.toLocaleString('vi-VN')} × CI ${p.contractIndex.toLocaleString('vi-VN', { maximumFractionDigits: 4 })}; lead time ${pb.leadTimeDays} → ${p.leadTimeDays} ngày (${p.transport}); reliability ${pct(pb.reliability)} → ${pct(p.reliability)}; trade unit ${pb.tradeUnit} → ${p.tradeUnit}; phí vận chuyển €${n0(pb.transportCost)} → €${n0(p.transportCost)} (ước lượng).${missing.length ? ` ⚠ Chưa nhập số game: ${missing.join('; ')}. Bấm Calculate trong game rồi nhập ở tab Purchasing.` : ''}`,
      roi: [imp(`Purchase value ${p.key}`, rowRe), imp('Investment: Payment terms', /^Payment terms$/), imp('Investment: Stock', /^Stock$/)],
    });
    if (t.deliveryWindow !== pb.deliveryWindow) {
      const order = ['4 hours', '1 day', '2 days', '1 week'];
      const wider = order.indexOf(t.deliveryWindow) > order.indexOf(pb.deliveryWindow);
      out.push({
        id: `pur-window-${p.key}`, severity: wider ? 'warn' : 'info', from: 'Purchasing', to: ['Ops', 'SC'],
        title: `${p.key}: delivery window ${pb.deliveryWindow} → ${t.deliveryWindow}`,
        detail: wider
          ? 'Luật game: window rộng thì rẻ hơn nhưng hàng về lệch ngày nhiều hơn → cần safety stock NL cao hơn, khó xếp nhân công kho NL. ĐÃ tính vào availability NL (ước lượng: lệch ngày giao theo độ rộng window, COEFFS.deliveryWindowSpread); giờ công kho theo ngày chưa tính. Giá đổi theo bảng CI hoặc CI game nhập.'
          : 'Window hẹp hơn: hàng về đúng giờ hơn (availability NL tăng — ước lượng) nhưng đắt hơn (bảng CI hoặc CI game nhập).',
        roi: [notModeled('Giờ công kho NL theo ngày', 'độ lệch ngày giao chưa đưa vào giờ công kho')],
      });
    }
    if ((p.key === 'Pack' || p.key === 'PET') && p.quality !== pb.quality) {
      out.push({
        id: `pur-quality-${p.key}`, severity: 'info', from: 'Purchasing', to: ['Ops'],
        title: `${p.key}: quality ${pb.quality} → ${p.quality} → hỏng dây chuyền ${n1(baseRes.ops.line.breakdown)} → ${n1(o.line.breakdown)} giờ/tuần`,
        detail: 'Luật game: bao bì Poor gây hỏng dây chuyền. Độ lớn là ước lượng (Poor ×1,6, Middle ×1,25 so với High — chỉnh ở tab "Giả định & R0").',
        roi: [imp('Flexible manpower (bottling)', /^Flexible manpower \(bottling\)/)],
      });
    }
    if (p.key !== 'Pack' && p.key !== 'PET' && p.quality !== 'High') {
      out.push({
        id: `pur-juice-${p.key}`, severity: 'warn', from: 'Purchasing', to: ['Ops', 'Sales'],
        title: `${p.key}: quality ${p.quality}`,
        detail: 'Luật game: thành phẩm không đạt kiểm tra bị hủy. Game không cho độ lớn → CHƯA đưa vào số (Costs of scrap, service level giữ nguyên).',
        roi: [notModeled('Costs of scrap / rejects', 'quality NL nước ép chưa mô hình')],
      });
    }
    const listed = data.purchasing.market.find((m) => m.component === p.key && m.supplier === p.supplier);
    if (!p.isR0Supplier && listed && (!listed.certified || listed.freeCapacity < 0.1)) {
      out.push({
        id: `pur-risk-${p.key}`, severity: 'info', from: 'Purchasing', to: ['SC', 'Ops'],
        title: `${p.supplier}: ${[!listed.certified ? 'không certification' : '', listed.freeCapacity < 0.1 ? `free capacity ${pct(listed.freeCapacity, 0)}` : ''].filter(Boolean).join(', ')}`,
        detail: 'Luật game: free capacity thấp hoặc không certification thì NCC hay giao trễ, chất lượng không đều. Nên nhập reliability/rejection thực tế khi có số game.',
        roi: [notModeled('Reliability / rejection thực tế', 'nhập số game')],
      });
    }
    if (Math.abs(t.paymentTermWeeks - pb.paymentTermWeeks) > 1e-9) {
      out.push({
        id: `pur-pay-${p.key}`, severity: 'info', from: 'Purchasing', to: ['Finance'],
        title: `${p.key}: payment term ${pb.paymentTermWeeks} → ${t.paymentTermWeeks} tuần`,
        detail: `Phải trả NCC ước lượng = purchase value/tuần × payment term → Investment: Payment terms đổi. Payment term dài thì NCC tăng giá (CLAUDE.md) — nhập CI game sau Calculate. ${investmentRoiNote(res.finance.operatingProfit, res.finance.investment, baseRes.finance.investment)}`,
        roi: [imp('Investment: Payment terms', /^Payment terms$/)],
      });
    }
  }
  // --- SC/Purchasing/Ops(intake) → availability NL → plan adherence ---
  for (const c of res.sc.components) {
    const b = baseRes.sc.components.find((x) => x.key === c.key)!;
    if (c.availability < b.availability - 0.005) {
      out.push({
        id: `avail-${c.key}`, severity: c.availability < 0.9 ? 'critical' : 'warn', from: purChanged(c.key) ? 'Purchasing' : 'SC', to: ['Ops', 'Sales'],
        title: `Availability ${c.key} giảm ${pct(b.availability)} → ${pct(c.availability)}`,
        detail: `Safety stock ${n1(c.safetyStockWeeks)} tuần (gợi ý ≥ ${n1(c.recommendedSsWeeks)} tuần cho 99%), lead time ${n1(c.leadTimeWeeks)} tuần, reliability NCC ${pct(c.reliability)}. Thiếu NL làm plan adherence ${pct(baseRes.ops.line.planAdherence)} → ${pct(o.line.planAdherence)} và service level TP giảm.`,
        roi: [imp('Penalty service level (tổng 3 khách, mọi nguyên nhân — ước lượng)', PEN), notModeled('Costs of scrap', 'chưa mô hình')],
      });
    }
  }
  // Vấn đề tồn tại ngay ở baseline (để "nhìn ra" R0): availability thấp
  for (const c of res.sc.components) {
    if (c.availability < 0.95 && !out.some((w) => w.id === `avail-${c.key}`)) {
      out.push({
        id: `avail-low-${c.key}`, severity: 'critical', from: 'Purchasing', to: ['SC', 'Ops', 'Sales'],
        title: `${c.key}: availability chỉ ${pct(c.availability)}${c.stockoutDaysR0 ? ` (R0 hết hàng ${c.stockoutDaysR0}/130 ngày)` : ''}`,
        detail: `NCC ${c.supplier}: lead time ${n1(c.leadTimeWeeks)} tuần, reliability ${pct(c.reliability)}. Safety stock đang ${n1(c.safetyStockWeeks)} tuần, gợi ý ≥ ${n1(c.recommendedSsWeeks)} tuần (ước lượng) — hoặc Purchasing đổi NCC nhanh/tin cậy hơn (tab Purchasing).`,
        roi: [
          // Dòng penalty chỉ khi availability NL này thực sự đổi (tránh gán penalty do nguyên nhân khác cho cảnh báo R0)
          ...(Math.abs(c.availability - c.availabilityR0) > 1e-9 ? [imp('Penalty service level (tổng 3 khách, mọi nguyên nhân — ước lượng)', PEN)] : [notModeled('Penalty service level', 'R0 đã gồm — đổi availability để thấy thay đổi')]),
          ...(cur.sc.components[c.key].safetyStockWeeks > base.sc.components[c.key].safetyStockWeeks ? [imp('Interest on components (do tăng SS)', /^Interest on components/)] : []),
        ],
      });
    }
  }
  // --- Ops → SC, Sales, Finance: đổi số ca (24/12) ---
  if (cur.ops.shifts !== base.ops.shifts && o.lines.length === 1 && ob.lines.length === 1) {
    const tai = (l: typeof o.line) => l.needHours / l.regularHours, luong = row(/^Permanent employees \(bottling\)/), them = row(/^Flexible manpower \(bottling\)/) + row(/^Outsourcing \(bottling\)/), dau = (x: number) => `${x < 0 ? '−' : '+'}€${n0(Math.abs(x))}`;
    out.push({
      id: 'ops-shifts', severity: o.line.bottleneck ? 'critical' : 'info', from: 'Ops', to: ['SC', 'Sales', 'Finance'],
      title: `Số ca ${base.ops.shifts} → ${cur.ops.shifts}: tải dây chuyền ${pct(tai(ob.line), 0)} → ${pct(tai(o.line), 0)} giờ ca, lương ca ${dau(luong)}, làm thêm giờ ${dau(them)}`,
      detail: `Overtime ${n1(ob.line.overtime)} → ${n1(o.line.overtime)} giờ/tuần, plan adherence ${pct(ob.line.planAdherence)} → ${pct(o.line.planAdherence)}.${data.slAnchorR2 ? ' Info Center: chỉ overtime và thiếu nguyên liệu làm lỡ kế hoạch; 42 ô mã × vòng của hai game cho plan adherence ≈ 95% × (1 − giờ làm thêm ÷ giờ ca) × sẵn hàng nguyên liệu. Tải dưới 75% giờ ca là trả lương cho máy đứng; từ khoảng 100% trở lên là vỡ kế hoạch (R0: 113% → 74%). Nhu cầu cao hơn dự tính thì tải lên theo, nên xem lại số ca (ước lượng).' : ''}`,
      roi: [imp('Permanent employees (bottling)', /^Permanent employees \(bottling\)/), imp('Flexible manpower + outsourcing (bottling)', /^(Flexible manpower|Outsourcing) \(bottling\)/), imp('Penalty service level (3 khách)', PEN)],
    });
  }
  // --- SC → Ops: dây chuyền ---
  if (scInterval && Math.abs(o.line.changeover - ob.line.changeover) > 0.1) {
    out.push({
      id: 'sc-line', severity: o.line.bottleneck ? 'warn' : 'info', from: 'SC', to: ['Ops'],
      title: `Production interval đổi → changeover ${n1(ob.line.changeover)} → ${n1(o.line.changeover)} giờ/tuần`,
      detail: `Overtime ${n1(ob.line.overtime)} → ${n1(o.line.overtime)} giờ/tuần, plan adherence ${pct(ob.line.planAdherence)} → ${pct(o.line.planAdherence)}, start-up loss €${n0(ob.line.startupLossEur)} → €${n0(o.line.startupLossEur)}. ${o.line.bottleneck ? 'Dây chuyền thành điểm nghẽn: Ops cân nhắc thêm ca hoặc SMED.' : ''}`,
      roi: [imp('Flexible manpower (bottling)', /^Flexible manpower \(bottling\)/), imp('Mixer variable costs', /^Mixer variable/), imp('Investment: Stock', /^Stock$/)],
    });
  }
  if (o.mixer.excessLitersPerWeek > 1) { // > 1 L/tuần: tránh cảnh báo "dư 0 L" do sai số làm tròn (Antigravity R2 #17e)
    // Lít dư vẫn phải trộn & đóng chai → tiêu thụ NL tăng → cỡ đơn (lot size tuần × lượng dùng) và tồn NL tăng.
    const rmUp = res.opsRaw.components
      .map((f) => { const fb = baseRes.opsRaw.components.find((x) => x.key === f.key)!; return { key: f.key, k: fb.usagePerWeek > 0 ? f.usagePerWeek / fb.usagePerWeek - 1 : 0 }; })
      .filter((x) => x.k > 0.005);
    const availUp = res.sc.components
      .map((c) => ({ key: c.key, a: c.availability, b: baseRes.sc.components.find((x) => x.key === c.key)!.availability }))
      .filter((x) => x.a > x.b + 0.0005);
    const rmText = rmUp.length
      ? ` Lít dư vẫn tiêu thụ nguyên liệu: lượng dùng ${rmUp.map((x) => `${x.key} +${pct(x.k, 0)}`).join(', ')} → cỡ đơn và tồn NL tăng (NL €${n0(baseRes.sc.stockValue.components)} → €${n0(res.sc.stockValue.components)}).`
      : '';
    const availText = availUp.length
      ? ` Availability NL mô hình tăng (${availUp.map((x) => `${x.key} ${pct(x.b)} → ${pct(x.a)}`).join(', ')}) CHỈ vì safety stock tính bằng tuần × lượng dùng (đã gồm phần thừa) nên nhiều đơn vị hơn — ước lượng, chưa chắc game tính như vậy; không phải cải thiện từ NCC.`
      : '';
    out.push({
      id: 'mixer-min', severity: 'warn', from: scInterval ? 'SC' : 'Ops', to: scInterval ? ['Ops', 'Finance'] : ['SC', 'Finance'],
      title: `Mẻ nhỏ hơn mẻ tối thiểu máy trộn → dư ${n0(o.mixer.excessLitersPerWeek)} L/tuần`,
      detail: `Production interval ngắn với máy ${o.mixer.name} (mẻ tối thiểu) làm lô bị làm tròn lên: sản xuất thừa, thêm giờ dây chuyền và tồn kho.${rmText}${availText}`,
      roi: [imp('Mixer variable costs', /^Mixer variable/), imp('Flexible manpower (bottling)', /^Flexible manpower \(bottling\)/), imp('Interest on components', /^Interest on components/)],
    });
  }
  // Máy trộn quá tải (> 100% giờ chạy được): model KHÔNG giảm plan adherence theo máy trộn → kết quả quá lạc quan (phát hiện Codex 12/12:
  // FMM 4000 tải 102,9% mà SL không đổi). Game xử lý ra sao: chưa có số → cảnh báo ĐỎ để phương án loại bỏ, không đoán độ lớn.
  for (const m of o.mixers.filter((x) => x.utilization > 1)) {
    const mb = ob.mixers.find((x) => x.name === m.name);
    if (mb && mb.utilization >= m.utilization - 1e-9) continue;
    out.push({
      id: `mixer-over-${m.name}`, severity: 'critical', from: 'Ops', to: ['SC', 'Sales'],
      title: `Máy trộn ${m.name} quá tải ${pct(m.utilization)} giờ chạy được`,
      detail: `Trộn ${n1(m.mixHours)} + rửa ${n1(m.cleanHours)} giờ/tuần vượt giờ ca + overtime của dây chuyền nó cấp. Model CHƯA giảm plan adherence / SL theo máy trộn nên ROI đang quá lạc quan [chưa mô hình]. Giảm số SKU trên máy, dùng máy mẻ lớn hơn, kéo dài production interval hoặc thêm ca.`,
      roi: [imp('Mixer variable costs', /^Mixer variable/)],
    });
  }
  // --- SC → Ops: kho TP ---
  if ((scSsFg || scInterval) && Math.abs(o.fg.peakPallets - ob.fg.peakPallets) > 5) {
    out.push({
      id: 'sc-fg', severity: o.fg.daysOverCapacity > 10 ? 'warn' : 'info', from: 'SC', to: ['Ops', 'Finance'],
      title: `Tồn TP đổi → đỉnh pallet kho TP ${n0(ob.fg.peakPallets)} → ${n0(o.fg.peakPallets)}`,
      detail: `Sức chứa ${n0(o.fg.capacity)}; số ngày tràn ${ob.fg.daysOverCapacity} → ${o.fg.daysOverCapacity}. Giá trị tồn TP €${n0(baseRes.sc.stockValue.products)} → €${n0(res.sc.stockValue.products)}.`,
      roi: [imp('Overflow finished goods warehouse', /^Overflow finished/), imp('Interest on products', /^Interest on products/), imp('Investment: Stock', /^Stock$/)],
    });
  }
  // --- SC → Sales: service level & hạn dùng ---
  const slFrom: WDept = changed(base, cur, (i) => i.sc) ? 'SC' : changed(base, cur, (i) => i.purchasing) ? 'Purchasing' : 'Ops';
  const slLine = (list: typeof res.sc.products) => list.map((p) => `${p.sku} ${pct(baseRes.sc.products.find((x) => x.sku === p.sku)!.slPiecesEst)} → ${pct(p.slPiecesEst)}`).join('; ');
  const custLine = res.sales.customers.map((c) => {
    const cb = baseRes.sales.customers.find((x) => x.customer === c.customer)!;
    return `${c.customer} ${pct(cb.slOrderLines)} → ${pct(c.slOrderLines)} (hứa ${pct(c.promised, 0)}), ${thuongPhat(cb.penalty)} → ${thuongPhat(c.penalty)}`;
  }).join('; ');
  const slNote = `SL dự kiến = SL R0 − thay đổi thiếu hàng (safety stock TP, interval) + ${n2(res.sales.adherenceSlope.slope)} × thay đổi plan adherence (hồi quy 6 SKU R0). `
    + 'Penalty: SL đạt trong khoảng bảng CI game → attained CI = CI − 2 × (CI − CI bảng tại SL đạt), tụt tối đa 0,30 điểm CI (đã xác minh); ngoài khoảng bảng → penalty R0 × (mức thiếu mới ÷ R0)^mũ, cũng chặn ở trần 0,30. Đạt / vượt SL hứa → hết phạt, có thưởng nhỏ — ước lượng, neo từng khách.';
  const slDrop = res.sc.products.filter((p) => { const b = baseRes.sc.products.find((x) => x.sku === p.sku)!; return p.slPiecesEst < b.slPiecesEst - 0.005; });
  if (slDrop.length) {
    out.push({
      id: 'sc-sl', severity: row(PEN) <= 0 ? 'critical' : 'info', from: slFrom, to: ['Sales', 'Finance'], // cắt đệm mã lớn, dồn sang mã nhỏ: có mã tụt mà cả ba khách vẫn lời → không báo đỏ
      title: row(PEN) <= 0 ? `Service level TP dự kiến giảm ở ${slDrop.length} SKU → penalty tăng €${n0(-row(PEN))}` : `Service level TP dự kiến giảm ở ${slDrop.length} SKU, nhưng thưởng phạt của 3 khách tốt lên €${n0(row(PEN))}`,
      detail: `${slLine(slDrop)}. Theo khách (order lines): ${custLine}. ${slNote}${res.sales.customers.some((c) => c.outOfRange) ? ` ⚠ NGOÀI VÙNG DỮ LIỆU R0 (${res.sales.customers.filter((c) => c.outOfRange).map((c) => c.customer + (c.capped ? ' — penalty đã chặn, doanh thu 0' : '')).join('; ')}): chỉ đọc chiều hướng.` : ''}`,
      roi: [imp('Penalty service level (3 khách)', PEN), notModeled('Contracted sales', 'giữ R0 — nhu cầu, giá chưa mô hình')],
    });
  }
  const slUp = res.sc.products.filter((p) => { const b = baseRes.sc.products.find((x) => x.sku === p.sku)!; return p.slPiecesEst > b.slPiecesEst + 0.005; });
  if (slUp.length && !slDrop.length) {
    out.push({
      id: 'sc-sl-up', severity: 'info', from: slFrom, to: ['Sales', 'Finance'],
      title: `Service level TP dự kiến tăng ở ${slUp.length} SKU → penalty ${row(PEN) >= 0 ? 'giảm' : 'tăng'} €${n0(Math.abs(row(PEN)))}`,
      detail: `${slLine(slUp)}. Theo khách (order lines): ${custLine}. ${slNote}`,
      roi: [imp('Penalty service level (3 khách)', PEN)],
    });
  }
  // C2: tuổi tồn vượt tuổi cho phép (shelf life khách yêu cầu) → CẢNH BÁO ĐỎ; obsolete & Costs of scrap theo tuổi tồn (ước lượng)
  const obsLine = (list: typeof res.sc.products) => list.map((p) => `${p.sku} ${pct(p.obsoleteR0)} → ${pct(p.obsoleteEst)}`).join('; ');
  const scrapNote = `Obsolete = obsolete R0 × (tỷ lệ quá tuổi mới ÷ R0); tuổi lúc xuất ≈ Đều[SS, SS + chu kỳ] + phân tán σ hiệu chỉnh R0. Costs of scrap = €${n0(data.finance.lines.find((l) => /^Costs of scrap$/i.test(l.label))?.value ?? 0)} (tab 2) × tỷ lệ giá trị obsolete — ước lượng. Hàng hủy được sản xuất bù (thêm giờ dây chuyền, NL); chưa mô hình: hàng hủy làm giảm SL.`;
  const old = res.sc.products.filter((p) => p.allowedAgeWeeks !== null && p.maxAgeWeeks > p.allowedAgeWeeks + 1e-9);
  if (old.length) {
    out.push({
      id: 'sc-age', severity: 'critical', from: 'SC', to: ['Sales', 'Ops', 'Finance'],
      title: `Tuổi tồn vượt shelf life khách yêu cầu (${old.length} SKU) → Costs of scrap ${row(/^Costs of scrap$/) >= 0 ? '+' : '−'}€${n0(Math.abs(row(/^Costs of scrap$/)))}`,
      detail: `Tuổi tồn lớn nhất ≈ safety stock + chu kỳ sản xuất = ${n1(old[0].maxAgeWeeks)} tuần > ${n1(old[0].allowedAgeWeeks!)} tuần cho phép (hạn dùng ${data.productShelfLifeWeeks ?? '?'} tuần × (1 − shelf life khách đòi ${pct(Math.max(...data.sales.contracts.map((c) => c.shelfLife)), 0)})). Obsolete: ${obsLine(old)}. ${scrapNote}`,
      roi: [imp('Costs of scrap (ước lượng)', /^Costs of scrap$/), notModeled('Doanh thu mất do hàng hủy (SL)', 'chưa mô hình')],
    });
  } else {
    const obsMoved = res.sc.products.filter((p) => Math.abs(p.obsoleteEst - p.obsoleteR0) > 0.0005);
    if (obsMoved.length) {
      out.push({
        id: 'sc-obs', severity: 'info', from: 'SC', to: ['Sales', 'Finance'],
        title: `Obsolete thay đổi theo tuổi tồn → Costs of scrap ${row(/^Costs of scrap$/) >= 0 ? '+' : '−'}€${n0(Math.abs(row(/^Costs of scrap$/)))}`,
        detail: `${obsLine(obsMoved)}. ${scrapNote}`,
        roi: [imp('Costs of scrap (ước lượng)', /^Costs of scrap$/)],
      });
    }
  }
  if (scFrozen) {
    out.push({
      id: 'sc-frozen', severity: 'info', from: 'SC', to: ['Ops', 'Purchasing', 'Sales'],
      title: `Frozen period ${base.sc.frozenPeriodWeeks} → ${cur.sc.frozenPeriodWeeks} tuần`,
      detail: `Frozen period CHƯA mô hình: đổi ô này KHÔNG đổi số nào (gợi ý SS, service level, doanh thu, giờ dây chuyền giữ như frozen R0). Luật: dài hơn thì lịch sản xuất ổn định hơn nhưng phản ứng chậm với nhu cầu → thường cần safety stock TP cao hơn.${data.slAnchorR2 ? ' Đo riêng ngoài web (25/12, ước lượng, tính cả lợi lẫn hại, trên bộ 15 ô): 2, 3, 4 tuần hòa nhau trong 0,2 điểm ROI; 1 tuần thua khoảng 1 điểm, 5 tuần 0,7, 6 tuần hơn 2 → giữ 3.' : ''}`,
      roi: [notModeled('Service level / penalty', 'frozen period chưa mô hình'), notModeled('Flexible manpower (bottling)', 'frozen period chưa mô hình')],
    });
  }
  // Tài liệu mentor VSCC (03/12): frozen period phải ≥ production interval ("PI 2 tuần thì frozen không thể 1 tuần").
  // Chỉ cảnh báo — frozen period chưa mô hình; mốc là kinh nghiệm năm trước, không phải luật Info Center.
  {
    const maxPi = Math.max(...Object.values(cur.sc.products).map((p) => p.productionIntervalDays));
    if (cur.sc.frozenPeriodWeeks * 5 < maxPi - 1e-9) {
      out.push({
        id: 'sc-frozen-pi', severity: 'warn', from: 'SC', to: ['Ops', 'Sales'],
        title: `Frozen period ${cur.sc.frozenPeriodWeeks} tuần ngắn hơn production interval dài nhất ${maxPi} ngày`,
        detail: `Tài liệu mentor VSCC (kinh nghiệm năm trước, không phải luật Info Center): frozen period nên ≥ production interval, nếu không kế hoạch bị đổi giữa chu kỳ → changeover, overtime, plan adherence xấu đi. Frozen period CHƯA mô hình nên số không phản ánh rủi ro này.`,
        roi: [notModeled('Plan adherence / service level', 'frozen period chưa mô hình')],
      });
    }
  }
  // --- Sales mục 1: trade unit / order deadline khách → kho TP (Ops), contract index (Finance) ---
  const optImpact = (key: 'tradeUnit' | 'orderDeadline') => data.sales.options.find((x) => x.key === key)?.impact ?? '';
  // Theo nguồn CI thật của khách (Antigravity R2 #17c: trước luôn in "Chưa nhập CI game: ước lượng" kể cả khi đã tra bảng CI game)
  const ciNote = (cu: Results['sales']['customers'][number]) => {
    const f = (x: number) => x.toLocaleString('vi-VN', { maximumFractionDigits: 4 });
    if (cu.ciBasis === 'game') return `Contract index dùng số game đội nhập: ${f(cu.contractIndexR0)} → ${f(cu.contractIndex)}.`;
    if (cu.ciBasis === 'table') return `Contract index tra bảng CI game (Negotiate → Calculate từng ô, cộng dồn): ${f(cu.contractIndexR0)} → ${f(cu.contractIndex)}.`;
    if (cu.ciBasis === 'sheet') return `Contract index giữ hợp đồng R0: ${f(cu.contractIndex)}.`;
    return `Chưa nhập CI game: contract index ước lượng ${f(cu.contractIndex)} (ngoài khoảng bảng CI game; = R0 × (1 + hệ số × bậc), hệ số trong COEFFS, chưa xác minh) — bấm Calculate trong game rồi nhập "CI game hiển thị".`;
  };
  // Hạn dùng theo từng khách (25/12, vòng chính thức): hứa khác nhau thì nói luôn ROI nếu game lại lấy khách khó nhất cho mọi khách
  const byCustomer = !!data.slAnchorR2 && COEFFS.shelfLifeByCustomer.value > 0, shelfs = res.sales.customers.map((c) => c.terms.shelfLife);
  if (byCustomer && Math.max(...shelfs) - Math.min(...shelfs) > 1e-9) {
    out.push({
      id: 'sales-shelf-split', severity: 'warn', from: 'Sales', to: ['SC', 'Finance'],
      title: `Ba khách hứa hạn dùng khác nhau: ROI ${pct(res.finance.roi, 2)}, nếu đoán sai luật thì còn ${pct(roiStrictestShelf(cur, data), 2)}`,
      detail: `Luật game nói theo từng khách: hàng quá già với khách này vẫn giao được cho khách đòi thấp hơn, chỉ hủy khi không khách nào nhận (sách luật mùa trước viết thẳng: "any of the customers"). Chưa vòng nào đội hứa khác nhau nên chưa có số thật để kiểm. ROI thứ hai là trường hợp xấu: game lấy mức cao nhất (${pct(Math.max(...shelfs), 0)}) cho mọi khách.`,
      roi: [imp('Contracted sales (3 khách)', /^Contracted sales/), imp('Costs of scrap (ước lượng)', /^Costs of scrap$/), imp('Penalty service level (3 khách)', PEN)],
    });
  }
  for (const cu of res.sales.customers) {
    const name = cu.customer;
    if (cu.tradeUnit !== cu.tradeUnitR0) {
      const dPick = o.fg.hoursBreakdown.picking - ob.fg.hoursBreakdown.picking;
      out.push({
        id: `sales-tu-${name}`, severity: dPick > 0 || cu.ciStale ? 'warn' : 'info', from: 'Sales', to: ['Ops', 'Finance'],
        title: `Trade unit ${name}: ${cu.tradeUnitR0} → ${cu.tradeUnit}`,
        detail: `Giờ soạn hàng kho TP ${dPick >= 0 ? '+' : '−'}${n1(Math.abs(dPick))} giờ/tuần (định mức luật: 10 phút/dòng đơn + 6 phút/pallet hoặc layer + 3 phút/thùng). Giờ công kho TP ${n1(ob.fg.hoursPerWeek)} → ${n1(o.fg.hoursPerWeek)} giờ/tuần, đỉnh ${n1(ob.fg.peakDayHours)} → ${n1(o.fg.peakDayHours)} giờ/ngày, ${o.fg.daysAboveFixed} ngày vượt giờ cố định. ${dPick > 0 ? 'Ops cân nhắc thêm FTE kho TP. ' : ''}${ciNote(cu)} Info Center: ${optImpact('tradeUnit')} Chưa mô hình: cỡ đơn / phí phân phối theo trade unit.`,
        roi: [imp('Outbound flexible manpower', /^Outbound flexible/), imp(`Contracted sales – ${name}`, new RegExp(`^Contracted sales – ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)), notModeled('Distribution costs', 'cỡ đơn theo trade unit chưa mô hình')],
      });
    }
    if (cu.orderDeadline !== cu.orderDeadlineR0) {
      out.push({
        id: `sales-dl-${name}`, severity: cu.ciSteps.orderDeadline > 0 || cu.ciStale ? 'warn' : 'info', from: 'Sales', to: ['Ops', 'Finance'],
        title: `Order deadline ${name}: ${cu.orderDeadlineR0} → ${cu.orderDeadline}`,
        detail: res.neo ? `Info Center: ${optImpact('orderDeadline')} Mức giao (ước lượng, neo Round 2): kho TP soạn không kịp ${n1(lateLines(cu.orderDeadlineR0) * 100)}% → ${n1(lateLines(cu.orderDeadline) * 100)}% số dòng đơn. Số này đo ở vòng thử (12.00 → 20.00 mất 2,1 điểm) và 90 ô khách × mã × vòng. Giờ công kho TP CHƯA MÔ HÌNH: không đổi theo deadline. ${ciNote(cu)}`
          : `Info Center: ${optImpact('orderDeadline')} Service level: model trừ ${n1(Math.abs(deadlineShortage(cu.orderDeadline, data) - deadlineShortage(cu.orderDeadlineR0, data)) * 100)} điểm SL ${deadlineShortage(cu.orderDeadline, data) > deadlineShortage(cu.orderDeadlineR0, data) ? 'thiếu thêm' : 'thiếu bớt'} (ước lượng ${n1(deadlinePerHour(data) * 100)} điểm/giờ sau 12.00${deadlineOfficialOn(data) ? ', vòng chính thức: fit official R1, kiểm R2' : ', hiệu chỉnh 3 round'}). Giờ công kho TP CHƯA MÔ HÌNH: KHÔNG đổi theo deadline (luật không cho độ lớn, không cho mốc "quá muộn"). Ops xem giờ kho TP hiện tại: đỉnh ${n1(o.fg.peakDayHours)} giờ/ngày, ${o.fg.daysAboveFixed} ngày vượt giờ cố định. ${ciNote(cu)}`,
        roi: [imp(`Contracted sales – ${name}`, new RegExp(`^Contracted sales – ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)), notModeled('Outbound flexible manpower', 'order deadline chưa mô hình vào giờ kho TP')],
      });
    }
    const t = cu.terms, t0 = cu.termsR0;
    const reContr = new RegExp(`^Contracted sales – ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
    const rePen = new RegExp(`^Penalty service level – ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
    const impact = (key: 'serviceLevel' | 'serviceLevelType' | 'shelfLife' | 'paymentTermWeeks' | 'promotionalPressure' | 'promotionHorizon') => data.sales.options.find((x) => x.key === key)?.impact ?? '';
    if (Math.abs(t.serviceLevel - t0.serviceLevel) > 1e-9 || t.serviceLevelType !== t0.serviceLevelType) {
      const up = t.serviceLevel > t0.serviceLevel;
      out.push({
        id: `sales-sl-${name}`, severity: cu.shortfall > cu.shortfallR0 || cu.outOfRange ? 'warn' : 'info', from: 'Sales', to: ['SC', 'Ops', 'Finance'],
        title: `Service level hứa ${name}: ${pct(t0.serviceLevel, 0)} ${t0.serviceLevelType} → ${pct(t.serviceLevel, 0)} ${t.serviceLevelType}`,
        detail: `SL theo loại đo đang hứa ${pct(cu.slMeasured)} (R0 ${pct(cu.slMeasuredR0)} ${t0.serviceLevelType}) → mức thiếu ${n1(cu.shortfall * 100)} điểm (R0 ${n1(cu.shortfallR0 * 100)}). Penalty: ${cu.penaltyRule === 'table' ? 'theo bảng CI game (×2 độ tụt CI tại SL đạt, trần 0,30 điểm CI)' : 'penalty R0 × (mức thiếu mới ÷ R0)^mũ, chặn ở trần game 0,30 điểm CI'}; đạt / vượt SL hứa → thưởng nhỏ — ước lượng, neo từng khách.${t.serviceLevelType !== t0.serviceLevelType ? ' Đổi SL type: R0 chỉ có penalty cho loại đo R0 → ngoài vùng dữ liệu R0 nếu còn thiếu.' : ''}${up ? ' SC xem gợi ý safety stock TP (tab Supply Chain) — app KHÔNG tự tăng safety stock.' : ''} ${ciNote(cu)} Info Center: ${impact('serviceLevel')} ${t.serviceLevelType !== t0.serviceLevelType ? impact('serviceLevelType') : ''}`,
        roi: [imp(`Penalty service level – ${name} (gồm thưởng khi vượt)`, rePen), imp(`Contracted sales – ${name}`, reContr)],
      });
    }
    if (Math.abs(t.shelfLife - t0.shelfLife) > 1e-9) {
      const skus = res.sc.products.filter((p) => data.sales.customerProduct.some((r) => r.customer === name && r.sku === p.sku));
      const worst = skus.reduce((m, p) => (p.allowedAgeWeeks !== null && (m === null || p.allowedAgeWeeks < m) ? p.allowedAgeWeeks : m), null as number | null);
      out.push({
        id: `sales-shelf-${name}`, severity: t.shelfLife > t0.shelfLife ? 'warn' : 'info', from: 'Sales', to: ['SC', 'Ops', 'Finance'],
        title: `Shelf life yêu cầu ${name}: ${pct(t0.shelfLife, 0)} → ${pct(t.shelfLife, 0)}`,
        detail: `Tuổi tồn cho phép = ${data.productShelfLifeWeeks ?? 'thiếu dữ liệu'} tuần × (1 − shelf life ${byCustomer ? 'TRUNG BÌNH theo lượng bán' : 'CAO NHẤT'} của các khách mua SKU) → ${worst === null ? 'thiếu dữ liệu' : n1(worst) + ' tuần'} cho SKU khách này mua (R0 ${data.productShelfLifeWeeks !== null ? n1(data.productShelfLifeWeeks * (1 - t0.shelfLife)) : 'thiếu dữ liệu'} tuần). Obsolete theo tuổi tồn (C2): ${skus.map((p) => `${p.sku} ${pct(p.obsoleteR0 ?? 0)} → ${pct(p.obsoleteEst)}`).join(', ')}. ${t.shelfLife < t0.shelfLife && !byCustomer ? 'Hạ shelf life một khách không đổi số nếu khách khác mua cùng SKU vẫn đòi cao hơn. ' : ''}Hàng hủy được sản xuất bù; chưa mô hình: hàng hủy làm giảm SL. ${ciNote(cu)} Info Center: ${impact('shelfLife')}`,
        roi: [imp('Costs of scrap (ước lượng)', /^Costs of scrap$/), imp(`Contracted sales – ${name}`, reContr)],
      });
    }
    if (t.promotionalPressure !== t0.promotionalPressure) {
      out.push({
        id: `sales-promo-${name}`, severity: 'warn', from: 'Sales', to: ['Ops', 'SC', 'Purchasing', 'Finance'],
        title: `Promotional pressure ${name}: ${t0.promotionalPressure} → ${t.promotionalPressure}`,
        detail: `Nhu cầu khách ${n0(cu.demandR0)} → ${n0(cu.demand)} đv/tuần (${cu.demand >= cu.demandR0 ? '+' : '−'}${pct(Math.abs(cu.demand / cu.demandR0 - 1))}; ước lượng: điểm giữa khoảng % của sheet, neo % bán thêm R0 từng cặp khách × SKU — đã gồm ×2 Value for money / slowmover). Kéo theo sản xuất, mua NL, tồn kho, giờ kho; plan adherence ${pct(ob.line.planAdherence)} → ${pct(o.line.planAdherence)}. Chưa mô hình: nhu cầu biến động hơn khi khuyến mãi (σ giữ CV R0). ${ciNote(cu)} Info Center: ${impact('promotionalPressure')}`,
        roi: [imp(`Contracted sales – ${name}`, reContr), imp('Penalty service level (3 khách)', PEN), imp('Flexible manpower (bottling)', /^Flexible manpower \(bottling\)/), imp('Distribution costs (ước lượng)', /^Distribution costs$/), imp('Investment: Stock', /^Stock$/)],
      });
    }
    if (t.promotionHorizon !== t0.promotionHorizon) {
      out.push({
        id: `sales-horizon-${name}`, severity: 'info', from: 'Sales', to: ['SC', 'Ops'],
        title: `Promotion horizon ${name}: ${t0.promotionHorizon} → ${t.promotionHorizon}`,
        detail: `${res.neo ? 'Round 3: CI theo số đo game; mức giao đổi theo mô phỏng từng ngày (Short 1, Middle 4, Long 7 tuần báo trước)' : data.newOptionsR3 ? 'Round 3: CI theo số đo game đã vào model; tác động lên kế hoạch CHƯA MÔ HÌNH' : 'CHƯA MÔ HÌNH vào số'} (ước lượng chiều hướng): horizon dài hơn → biết trước đợt khuyến mãi, dễ lên kế hoạch (có thể cần ít safety stock TP hơn); ngắn hơn → ngược lại. ${ciNote(cu)} Info Center: ${impact('promotionHorizon')}`,
        roi: [res.neo ? imp('Penalty service level (3 khách)', PEN) : notModeled('Service level / safety stock TP', 'promotion horizon chưa mô hình')],
      });
    }
    if (t.paymentTermWeeks !== t0.paymentTermWeeks) {
      out.push({
        id: `sales-pay-${name}`, severity: 'info', from: 'Sales', to: ['Finance'],
        title: `Payment term ${name}: ${t0.paymentTermWeeks} → ${t.paymentTermWeeks} tuần`,
        detail: `Phải thu (AR) ước lượng = revenue khách/tuần × payment term: €${n0(cu.arR0)} → €${n0(cu.ar)}; Investment "Payment terms" = R0 ${((v) => (v === undefined ? 'thiếu dữ liệu' : n0(v)))(data.finance.lines.find((l) => /^Payment terms$/i.test(l.label))?.value)} + Δ AR − Δ AP (ước lượng, game không công bố cách tính). ${investmentRoiNote(res.finance.operatingProfit, res.finance.investment, baseRes.finance.investment)} ${ciNote(cu)} Info Center: ${impact('paymentTermWeeks')}`,
        roi: [imp('Investment: Payment terms', /^Payment terms$/), imp(`Contracted sales – ${name}`, reContr)],
      });
    }
    if (cu.ciBasis === 'game' && cu.tradeUnit === cu.tradeUnitR0 && cu.orderDeadline === cu.orderDeadlineR0 && Math.abs(cu.contractIndex - cu.contractIndexR0) > 1e-9) {
      out.push({
        id: `sales-ci-${name}`, severity: 'info', from: 'Sales', to: ['Finance'],
        title: `Contract index ${name} (số game): ${cu.contractIndexR0.toLocaleString('vi-VN', { maximumFractionDigits: 4 })} → ${cu.contractIndex.toLocaleString('vi-VN', { maximumFractionDigits: 4 })}`,
        detail: 'Contracted sales = R0 × CI ÷ CI R0 (ước lượng: nhu cầu giữ R0); penalty service level co giãn cùng tỷ lệ.',
        roi: [imp(`Contracted sales – ${name}`, new RegExp(`^Contracted sales – ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)), imp('Penalty service level (3 khách)', PEN)],
      });
    }
  }
  // --- Sales ord.mgmt: shortage rule / thứ tự ưu tiên khách — CHƯA MÔ HÌNH, chỉ cảnh báo + số để cân nhắc ---
  const prioChanged = JSON.stringify(cur.sales.customerPriority) !== JSON.stringify(base.sales.customerPriority);
  if (cur.sales.shortageRule !== base.sales.shortageRule || (prioChanged && /priority/i.test(cur.sales.shortageRule))) {
    const perPt = res.sales.customers.map((c) => {
      const k = c.contractedR0 > 0 ? c.contracted / c.contractedR0 : 1;
      const eur = c.shortfallR0 > 0 ? (-c.penaltyR0 * k) / (c.shortfallR0 * 100) : null;
      return `${c.customer}: SL ${pct(c.slMeasured)} / hứa ${pct(c.promised, 0)}${eur !== null ? `, penalty ≈ €${n0(eur)}/điểm thiếu` : ''}`;
    }).join('; ');
    const impact = data.sales.options.find((x) => x.key === 'shortageRule')?.impact ?? '';
    // Trường hợp xấu nhất: dồn HẾT phần thiếu sang khách xếp sau (cận trên, không phải dự báo)
    const worst = /priority/i.test(cur.sales.shortageRule) ? (() => {
      const w = simulateSales(data, res.sc, cur, 1);
      return `Trường hợp xấu nhất — CHỈ để thấy rủi ro, trial cho thấy game KHÔNG làm vậy (dồn hết phần thiếu sang khách xếp sau): ${w.customers.map((c) => `${c.customer} SL ${pct(c.slMeasured)}`).join(', ')}; penalty 3 khách ${n0(w.penaltyTotal)} (so với ${n0(res.sales.penaltyTotal)}).`;
    })() : 'First come, first served: chưa có dữ liệu → tính như Proportional.';
    out.push({
      id: 'sales-shortage', severity: 'warn', from: 'Sales', to: ['SC', 'Finance'],
      title: `Shortage rule: ${base.sales.shortageRule} → ${cur.sales.shortageRule}${/priority/i.test(cur.sales.shortageRule) ? ` (ưu tiên: ${cur.sales.customerPriority.join(' > ')})` : ''}`,
      detail: res.neo && /priority/i.test(cur.sales.shortageRule) ? `Đã mô hình từ 24/12 (ước lượng, neo Round 2): khi thiếu hàng, khách xếp trước được giao đủ dòng, khách xếp sau nhận phần còn lại. Mức giao dự kiến: ${res.sales.customers.map((c) => `${c.customer} ${pct(c.slOrderLines)}`).join(', ')}. Vòng thử R1 đúng thứ tự này sau khi bỏ phần trễ do order deadline; độ lớn chưa đủ số liệu xác nhận. ${perPt}. Info Center: ${impact}`
        : `Đã mô hình (ước lượng): phần thiếu dồn sang khách xếp sau = ${(COEFFS.shortagePriorityShare.value * 100).toFixed(0)}% — hiệu chỉnh trial R1 + R2 (đội dùng Customer priority mà khách ưu tiên 1 không được giao tốt hơn) → số trên trang ${COEFFS.shortagePriorityShare.value > 0 ? 'có đổi' : 'KHÔNG đổi'}. ${worst} Kịch bản hiện tại (neo R0): ${perPt}. Ưu tiên khách có penalty/điểm cao nhất có lợi nếu khách xếp sau vẫn giữ được SL hứa; khách nào chỉ dư ít điểm có thể bị kéo xuống dưới mức hứa. Info Center: ${impact}`,
      roi: [res.neo ? imp('Penalty service level (3 khách)', PEN) : notModeled('Penalty service level (3 khách)', 'hệ số trial = 0% → không đổi; xem trường hợp xấu nhất')],
    });
  }
  // --- ROUND 2 chính thức: đổi dây chuyền / máy trộn (mở từ R2, không phí đổi) ---
  if (cur.ops.bottlingLine !== base.ops.bottlingLine) {
    const L = data.ops.lines.find((x) => x.name === cur.ops.bottlingLine), L0 = data.ops.lines.find((x) => x.name === base.ops.bottlingLine);
    const tolNote = L && L0 && L.tolerance !== L0.tolerance
      ? ` Tolerances ${L0.tolerance} → ${L.tolerance}: ${/narrow/i.test(L.tolerance) ? 'dây chuyền kén bao bì, NL chất lượng kém làm hỏng nhiều hơn' : 'dung sai rộng hơn, ít hỏng vì NL'} (độ lớn: ước lượng).`
      : '';
    out.push({
      id: 'r2-line', severity: o.line.planAdherence < ob.line.planAdherence - 0.005 || o.line.outsourced > ob.line.outsourced + 0.5 ? 'warn' : 'info', from: 'Ops', to: ['SC', 'Sales', 'Finance'],
      title: `Dây chuyền chính ${base.ops.bottlingLine} → ${cur.ops.bottlingLine}${o.lines.length === 1 ? ' (cả 6 SKU)' : ''}`,
      detail: `Không phí đổi (Info Center). ${L ? `${L.name}: ${n0(L.speedLph)} L/giờ, ${L.workersPerShift} người/ca, changeover formula ${L.formulaChangeoverH} giờ + size ${L.sizeChangeoverH} giờ, start-up loss ${pct(L.startupLoss, 0)}, phí năm €${n0(L.annualFee)}, investment €${n0(L.investment)}.` : ''} Giờ/tuần: chạy ${n1(ob.line.run)} → ${n1(o.line.run)}, changeover ${n1(ob.line.changeover)} → ${n1(o.line.changeover)}, breakdown ${n1(ob.line.breakdown)} → ${n1(o.line.breakdown)}, overtime ${n1(ob.line.overtime)} → ${n1(o.line.overtime)}, thuê ngoài ${n1(ob.line.outsourced)} → ${n1(o.line.outsourced)}. Plan adherence ${pct(ob.line.planAdherence)} → ${pct(o.line.planAdherence)} → kéo SL từng SKU (SC) → SL khách và phạt (Sales).${tolNote} Số người/ca đổi thì lương ca và phí training đổi theo. SC: so giờ với Production interval tool của game (tab Round 2).`,
      roi: [imp('Permanent employees (bottling)', /^Permanent employees \(bottling\)/), imp('Bottling line fixed costs', /^Bottling line fixed costs/), imp('Flexible manpower + outsourcing (bottling)', /^(Flexible manpower|Outsourcing) \(bottling\)/), imp('Penalty service level (3 khách)', PEN), imp('Investment: Machines', /^Machines$/)],
    });
  }
  if (cur.ops.mixer !== base.ops.mixer) {
    const M = data.ops.mixers.find((x) => x.name === cur.ops.mixer);
    out.push({
      id: 'r2-mixer', severity: o.mixer.bottleneck || o.mixer.excessLitersPerWeek > ob.mixer.excessLitersPerWeek + 1 ? 'warn' : 'info', from: 'Ops', to: ['SC', 'Finance'],
      title: `Máy trộn chính ${base.ops.mixer} → ${cur.ops.mixer}${o.mixers.length === 1 ? ' (cả 6 SKU)' : ''}`,
      detail: `Không phí đổi (thư Mixers and bottling lines). ${M ? `${M.name}: mẻ ${n0(M.minBatchL)}–${n0(M.maxBatchL)} L, phí năm €${n0(M.annualFee)}, investment €${n0(M.investment)}.` : ''} Lô TB ${n0(ob.mixer.avgLotL)} → ${n0(o.mixer.avgLotL)} L, utilization ${pct(ob.mixer.utilization)} → ${pct(o.mixer.utilization)}, dư do mẻ tối thiểu ${n0(ob.mixer.excessLitersPerWeek)} → ${n0(o.mixer.excessLitersPerWeek)} L/tuần. Mẻ tối thiểu lớn + interval ngắn → sản xuất thừa, tồn và hủy tăng (SC). Model: máy trộn không làm đổi plan adherence (chỉ cờ quá tải).`,
      roi: [imp('Mixer fixed + variable costs', /^Mixer (fixed|variable) costs/), imp('Investment: Machines', /^Machines$/), imp('Investment: Stock', /^Stock$/)],
    });
  }
  // --- ROUND 2: nhiều dây chuyền / máy trộn + gán SKU (src/model/machines.ts) ---
  if (o.lines.length > 1 || o.mixers.length > 1) {
    const idle = [...o.lines.filter((l) => !l.skus.length).map((l) => l.name), ...o.mixers.filter((m) => !m.skus.length).map((m) => m.name)];
    const lineTxt = o.lines.map((l) => `${l.name} (${l.shifts} ca${l.smed ? ', SMED' : ''}${l.increaseSpeed ? ', speed' : ''}): ${l.skus.length ? l.skus.join(', ') : 'không SKU'} — tải ${pct(l.needHours / l.regularHours)} giờ ca, overtime ${n1(l.overtime)}, thuê ngoài ${n1(l.outsourced)} giờ/tuần, plan adherence ${pct(l.planAdherence)}`).join('; ');
    const mixTxt = o.mixers.length > 1 ? ` Máy trộn: ${o.mixers.map((m) => `${m.name}: ${m.skus.length ? m.skus.join(', ') : 'không SKU'}, utilization ${pct(m.utilization)}${m.excessLitersPerWeek > 1 ? `, dư ${n0(m.excessLitersPerWeek)} L/tuần do mẻ tối thiểu` : ''}`).join('; ')}.` : '';
    out.push({
      id: 'r2-multi', severity: idle.length || o.lines.some((l) => l.bottleneck) || o.mixers.some((m) => m.bottleneck) ? 'warn' : 'info', from: 'Ops', to: ['SC', 'Sales', 'Finance'],
      title: `${o.lines.length} dây chuyền + ${o.mixers.length} máy trộn${idle.length ? ` — ${idle.join(', ')} không có SKU nào (vẫn trả phí)` : ''}`,
      detail: `${lineTxt}.${mixTxt} Mỗi máy thêm: phí năm, operator × số ca, investment (Machines); SMED / speed tính theo từng dây chuyền; PM tính giờ cho từng dây chuyền; training €400 × operator mọi dây chuyền (luật game). Plan adherence từng SKU theo dây chuyền của nó → SL SKU (SC) → SL khách, phạt (Sales). Dây chuyền chỉ 1L hoặc chỉ PET → không size changeover (tool game). Ước lượng: SKU chạy một mình không changeover; breakdown theo tolerance từng máy; máy trộn chạy được theo giờ ca của dây chuyền nó cấp. Model ≈ tool game +4% giờ chạy (tab Round 2).`,
      roi: [imp('Bottling line fixed costs', /^Bottling line fixed costs/), imp('Permanent employees (bottling)', /^Permanent employees \(bottling\)/), imp('Mixer fixed + variable costs', /^Mixer (fixed|variable) costs/), imp('Investment: Machines', /^Machines$/), imp('Penalty service level (3 khách)', PEN)],
    });
  }
  // --- ROUND 2: category management (Sales > cat.mgmt) ---
  const offCells = cur.sales.catMgmtOff ?? [];
  if (offCells.length) {
    const gone = res.opsRaw.production.filter((p) => p.demandUnits <= 0).map((p) => p.sku);
    const deadComp = COMPONENTS.filter((c) => !res.opsRaw.production.some((p) => p.demandUnits > 0 && (data.products.find((x) => x.key === p.sku)?.bom[c] ?? 0) > 0));
    const fcNote = res.forecast.enabled ? ' Game KHÔNG tự giảm forecast: SKU còn bán cho khách khác phải tự hạ % ở ô Forecasting (xem cảnh báo forecast).' : '';
    out.push({
      id: 'r2-catmgmt', severity: 'warn', from: 'Sales', to: ['Ops', 'SC', 'Purchasing', 'Finance'],
      title: `Category management: bỏ ${offCells.length} ô khách × SKU${gone.length ? ` — ngừng hẳn ${gone.join(', ')}` : ''}`,
      detail: `${offCells.map((x) => x.replace('|', ' × ')).join('; ')}. Doanh thu ${n0(baseRes.sales.realizedRevenue)} → ${n0(res.sales.realizedRevenue)}; giờ dây chuyền (run + changeover) ${n1(ob.line.run + ob.line.changeover)} → ${n1(o.line.run + o.line.changeover)}/tuần.${gone.length ? ' SKU ngừng hẳn: không sản xuất, không tồn, bớt changeover (tool game: dòng SKU biến mất).' : ''}${deadComp.length ? ` Không SKU nào còn dùng ${deadComp.join(', ')}: không mua nữa, nhưng hợp đồng NCC vẫn còn tới khi Terminate (Info Center).` : ''}${fcNote} Chưa mô hình: CI khách khi bỏ SKU (game chưa đo). Số dòng đơn khách giảm theo số SKU còn bán (ước lượng).`,
      // Realized revenue là dòng TỔNG (isTotal) → row() bỏ qua, luôn ra ±0 (Antigravity R2 #12) → lấy thẳng từ finance
      roi: [{ label: 'Realized revenue', delta: res.finance.realizedRevenue - baseRes.finance.realizedRevenue }, imp('Investment: Stock', /^Stock$/), notModeled('Contract index khách', 'chưa đo khi bỏ SKU')],
    });
  }
  // --- ROUND 2: dual sourcing (Purchasing). Luật [game R2_Pur_moi]: phí / năm mỗi NCC phụ; NCC phụ chỉ nhận đơn khi NL sắp hết,
  // đơn = 1 tuần nhu cầu kế hoạch. Độ lớn availability / số đơn: ước lượng (COEFFS.dualSourcingCoverage, ASSUMPTIONS mục 49).
  const duals = res.purchasing.components.filter((x) => x.secondary);
  if (duals.length) {
    const fee = res.purchasing.dualSourcingFee;
    const parts = duals.map((x) => {
      const s2 = x.secondary!, a = res.sc.components.find((y) => y.key === x.key)!.availability, a1 = res.ops.scLink.availabilitySingle[x.key];
      const slow = s2.leadTimeDays >= x.leadTimeDays ? ` — CHẬM hơn/bằng NCC chính (${n0(x.leadTimeDays)} ngày): không bù được trễ, chỉ tốn phí` : '';
      // 0 đơn (vd category management bỏ hết SKU dùng NL này): phí vẫn trừ → phải hiện (Antigravity R2 #13)
      const unused = x.amountPurchased <= 1e-9 ? ' — KHÔNG SKU nào còn dùng NL này: 0 đơn, vẫn trả phí → nên bỏ NCC phụ' : '';
      return `${x.key}: ${s2.supplier} (lead time ${n0(s2.leadTimeDays)} ngày, reliability ${pct(s2.reliability)}, CI ${s2.contractIndex.toFixed(4)})${slow}${unused}; availability ${a1 !== undefined ? `${pct(a1, 2)} → ` : ''}${pct(a, 2)}; ≈ ${n1(s2.ordersPerRound)} đơn phụ / round (${pct(s2.share, 1)} lượng mua), €${n0(s2.purchaseValue)}`;
    });
    // Không có availability "chỉ 1 NCC" (NL không còn dùng) → coi như không tăng (trước 12/12 lấy 0 → báo tăng ảo cả 100 điểm)
    const gain = duals.reduce((s, x) => { const a = res.sc.components.find((y) => y.key === x.key)!.availability; return s + (a - (res.ops.scLink.availabilitySingle[x.key] ?? a)); }, 0);
    out.push({
      id: 'r2-dual', severity: gain < 0.005 ? 'warn' : 'info', from: 'Purchasing', to: ['SC', 'Ops', 'Sales', 'Finance'],
      title: `Dual sourcing: ${duals.length} NCC phụ — phí €${n0(fee)}/round${gain < 0.005 ? ', availability gần như không tăng' : ''}`,
      detail: `${parts.join('. ')}. Phí cố định [game] €${n0(fee)}/round (trả cả khi không đặt đơn). Model: NCC phụ rút ngắn thời gian phơi nhiễm thiếu hàng còn lead time NCC phụ → availability NL ↑ → plan adherence, SL TP ↑. `
        + `Chỉ đáng khi NL hay thiếu (safety stock NL thấp, NCC chính chậm / reliability thấp) và NCC phụ NHANH hơn. Độ lớn là ƯỚC LƯỢNG (chưa round nào dùng). Model (ước lượng): phần lượng NCC phụ = số đơn × 1 tuần forecast NL; NCC chính giao ít chuyến hơn tương ứng (tiền hàng, phí vận chuyển, chuyến nhận hàng kho NL cùng giảm), mỗi đơn NCC phụ thêm 1 dòng nhận hàng. Chưa mô hình: đàm phán điều kiện NCC phụ (dùng niêm yết).`,
      roi: [imp('Dual sourcing — phí NCC phụ', /^Dual sourcing/), imp(`Purchase value ${duals.map((x) => x.key).join(', ')}`, new RegExp(`^(?!Dual).*\\((${duals.map((x) => x.key).join('|')})\\)`)), imp('Penalty service level (3 khách)', PEN)],
    });
  }
  // --- ROUND 2: forecast (Sales > forecasting) lệch nhu cầu model. Game KHÔNG tự chỉnh forecast khi promotion đổi;
  // SS và lot size tính theo tuần FORECAST (R2_SC_moi, R2_Sales_ket_luan_thu). Mô hình: src/model/forecast.ts (ước lượng).
  const fx = res.forecast;
  const off = fx.enabled ? fx.products.filter((p) => Math.abs(p.ratio - 1) > 0.005) : [];
  if (off.length) {
    const low = off.filter((p) => p.ratio < 1), high = off.filter((p) => p.ratio > 1);
    const sgn = (x: number) => `${x >= 0 ? '+' : '−'}${pct(Math.abs(x))}`;
    const promoChanged = res.sales.customers.some((c) => c.terms.promotionalPressure !== c.termsR0.promotionalPressure);
    const sl = (k: SkuKey) => { const a = res.sc.products.find((x) => x.sku === k), b = baseRes.sc.products.find((x) => x.sku === k); return a && b ? ` SL pieces ${pct(b.slPiecesEst)} → ${pct(a.slPiecesEst)}.` : ''; };
    out.push({
      id: 'r2-forecast', severity: off.some((p) => Math.abs(p.ratio - 1) >= 0.025) ? 'warn' : 'info', from: 'Sales', to: ['SC', 'Ops', 'Purchasing'],
      title: `Forecast lệch nhu cầu model: ${low.length ? `${low.length} SKU thấp hơn (thiếu hàng)` : ''}${low.length && high.length ? ', ' : ''}${high.length ? `${high.length} SKU cao hơn (tồn, hủy)` : ''}`,
      detail: `${off.map((p) => `${p.sku}: forecast ${sgn(p.pct)}, nhu cầu ${sgn(p.demand / p.demandBase - 1)} → lệch ${sgn(p.ratio - 1)}; safety stock ${n1(p.ssDecision)} tuần forecast ≈ ${n1(p.ssEffective)} tuần nhu cầu thật.${sl(p.sku)} Gợi ý ${p.suggestPct >= 0 ? '+' : ''}${Math.round(p.suggestPct * 100)}%`).join('. ')}. `
        + `${promoChanged ? 'Promotion đã đổi: game KHÔNG tự tăng forecast. ' : ''}Luật game: safety stock và lot size tính theo tuần FORECAST → forecast thấp hơn nhu cầu = đệm mỏng hơn (thiếu hàng), cao hơn = tồn và hủy nhiều hơn. `
        + `Độ lớn là ƯỚC LƯỢNG: SS hiệu dụng = SS × r − (1 − r) × (interval + frozen) (r = forecast ÷ nhu cầu). Hạ forecast dưới nhu cầu ≈ giảm safety stock: muốn bớt tồn thì giảm SS ở tab SC cho rõ ràng, giữ forecast ≈ nhu cầu.`,
      roi: [imp('Penalty service level (3 khách)', PEN), imp('Investment: Stock', /^Stock$/), imp('Interest on products', /^Interest on products/), imp('Costs of scrap (ước lượng)', /^Costs of scrap$/)],
    });
  }
  // --- Tồn kho → Finance ---
  const dStock = res.sc.stockValue.total - baseRes.sc.stockValue.total;
  if (Math.abs(dStock) > 500) {
    out.push({
      id: 'stock-fin', severity: 'info', from: 'SC', to: ['Finance'],
      title: `Giá trị tồn kho ${dStock > 0 ? 'tăng' : 'giảm'} €${n0(Math.abs(dStock))}`,
      detail: `NL €${n0(baseRes.sc.stockValue.components)} → €${n0(res.sc.stockValue.components)}; TP €${n0(baseRes.sc.stockValue.products)} → €${n0(res.sc.stockValue.products)}. ${investmentRoiNote(res.finance.operatingProfit, res.finance.investment, baseRes.finance.investment)} Service level/penalty do tồn TP thay đổi: xem cảnh báo service level.`,
      roi: [imp('Investment: Stock', /^Stock$/), imp('Interest on components', /^Interest on components/), imp('Interest on products', /^Interest on products/)],
    });
  }
  const order = { critical: 0, warn: 1, info: 2 } as const;
  return out.sort((a, b) => order[a.severity] - order[b.severity]);
}
