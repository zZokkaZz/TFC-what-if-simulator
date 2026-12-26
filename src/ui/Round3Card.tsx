// Thẻ "Lựa chọn mới Round 3": luật [game], trạng thái trong model, và ΔROI [model] khi bật / tắt TỪNG ô trên bộ đang xem.
import { useMemo } from 'preact/hooks';
import type { Round0Data } from '../data/types';
import type { Inputs, Results } from '../model/types';
import type { Est } from '../model/assumptions';
import { COEFFS } from '../model/assumptions';
import { simulate } from '../model/simulate';
import { Badge, Card, Table } from './components';
import { eur, num, pct, signed } from './format';

export function Round3Card({ data, inputs, res, est }: { data: Round0Data; inputs: Inputs; res: Results; est: Est }) {
  const o = data.newOptionsR3!;
  const conv = o.outsourceFg.Conventional, auto = o.outsourceFg.Automated, mcc = o.outsourceFg.MCC;
  const rows = useMemo(() => {
    const t = (label: string, law: string, note: string, on: boolean, f: (i: Inputs) => void) => {
      const i = structuredClone(inputs); f(i);
      const r = simulate(i, data, est);
      return { label, law, note, on, d: r.finance.roi - res.finance.roi, op: r.finance.operatingProfit - res.finance.operatingProfit, inv: r.finance.investment - res.finance.investment };
    };
    const cur = inputs.ops.outsourceFg ?? 'None';
    const out = (k: string, law: string, note: string) => t(`Ops · thuê ngoài kho TP: ${k}`, law, note, cur === k, (i) => { i.ops.outsourceFg = cur === k ? 'None' : k; });
    return [
      t('Ops · tự thổi chai PET', `${eur(o.inflatePet.feePerYear)}/năm, vốn ${eur(o.inflatePet.investment)}; phôi × ${num(o.inflatePet.priceFactor, 1)} giá, × ${num(o.inflatePet.spaceFactor, 1)} chỗ`, 'Nhớ giảm chỗ và FTE kho NL đi kèm. Điện, người, hỏng máy của module: thiếu dữ liệu', !!inputs.ops.inflatePet, (i) => { i.ops.inflatePet = !inputs.ops.inflatePet; }),
      out('Conventional', `€${num(conv.perPalletDay, 2)}/pallet/ngày, nhận €${num(conv.perPalletIn, 2)}, xuất €${num(conv.perOrderLineOut, 2)}/dòng, hủy €${num(conv.perObsoleteLot ?? 0, 2)}/lô`, `${COEFFS.outsourceFgDays.value} ngày làm việc, cộng ${COEFFS.outsourceFgPrepMinutes.value} phút công €42/giờ mỗi pallet từ xưởng: đúng hóa đơn thật Round 3`),
      out('Automated', `€${num(auto.perPalletDay, 2)}/pallet/ngày, nhận €${num(auto.perPalletIn, 2)}, xuất €${num(auto.perOrderLineOut, 2)}/dòng`, 'Như trên'),
      out('MCC', `${eur(mcc.feePerYear)}/năm + biểu phí Automated`, `Chưa tính lợi ích (tối đa −${pct(mcc.maxDistributionSaving, 0)} phân phối, +${pct(mcc.maxCiIncrease, 1)} giá) của từng đối tác: thiếu dữ liệu`),
      ...data.sales.contracts.map((k) => t(`Sales · VMI ${k.customer}`, `${eur(o.vmiCustomer.feePerYear)}/năm; khóa deadline ${o.vmiCustomer.orderDeadline} và ${o.vmiCustomer.tradeUnit}`, 'Dự báo tốt hơn, hủy ít hơn: thiếu dữ liệu, chưa tính', !!inputs.sales.customers[k.customer].vmi, (i) => { i.sales.customers[k.customer].vmi = !inputs.sales.customers[k.customer].vmi; })),
      ...data.purchasing.contracts.map((k) => {
        const s = inputs.purchasing.suppliers[k.component], d = o.vmiSupplier.ciDelta[s], on = !!inputs.purchasing.vmi?.[k.component];
        return t(`Purchasing · VMI ${s}`, `${eur(o.vmiSupplier.feePerYear)}/năm; CI ${d === undefined ? 'thiếu dữ liệu' : num(d, 4)}`, 'Chỉ tính phần giảm giá', on, (i) => { i.purchasing.vmi = { ...i.purchasing.vmi, [k.component]: !on }; });
      }),
    ];
  }, [inputs, res, est]);
  return (
    <Card title="Lựa chọn mới Round 3 — bật / tắt từng ô trên bộ đang xem" extra={<Badge basis="estimate" />}>
      <p class="muted small-text">Luật và phí [game] chép từ data/official/TFC_Official_R3.xlsx. ΔROI là số model, mỗi dòng đổi đúng một ô, các ô khác giữ nguyên; không cộng dồn các dòng với nhau.</p>
      <Table head={['Ô', 'Luật, phí [game]', 'Đang', 'ΔROI nếu đổi', 'ΔOP', 'ΔInvestment', 'Lưu ý']}
        rows={rows.map((r) => [<b>{r.label}</b>, r.law, r.on ? 'BẬT' : 'tắt', <span class={r.d > 0 ? 'ok' : 'ko'}>{signed(r.d, 'pt', 2)}</span>, signed(r.op, 'eur'), Math.abs(r.inv) > 0.5 ? signed(r.inv, 'eur') : '—', r.note])} />
      <p class="muted small-text">Supplier development: {eur(o.supplierDevelopment.feePerYear)}/năm mỗi NCC, model chỉ trừ phí vì game không cho mức cải thiện. Promotion horizon: CI đo ở Round 3; mức giao đổi theo mô phỏng (ước lượng).</p>
    </Card>
  );
}
