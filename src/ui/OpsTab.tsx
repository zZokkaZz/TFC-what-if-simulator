import type { ComponentChildren } from 'preact';
import { IssuesPanel } from './IssuesPanel';
import { LOCKS, MACHINE_NOTE, MULTI_MACHINE, skuLabel } from './dataset';
import { ExtraLineFields, ExtraMixerFields } from './MachinesFields';
import { primaryLinePatch, primaryMixerPatch } from '../model/machines';
import type { ComponentKey, Round0Data } from '../data/types';
import type { Inputs, OpsInputs, Results, WarehouseResult, SkuProduction } from '../model/types';
import type { Est } from '../model/assumptions';
import { simulate } from '../model/simulate';
import { useMemo } from 'preact/hooks';
import type { Warning } from '../model/warnings';
import { WarningsPanel } from './WarningsPanel';
import { RawMissing, RawTable, HistoryTable } from './RawTable';
import { opsChecks } from '../model/acceptance';
import { BOTTLING, OUTSOURCED_ALERT_H } from '../model/rules';
import { COMPONENTS } from '../model/purchasing';
import { OUTSOURCE_TYPES } from '../model/round3';
import { COEFFS } from '../model/assumptions';
import { OPS_LIMITS } from '../sync/limits';
import { Badge, Card, Grid, Metric, NumberField, SelectField, Table, YesNo } from './components';
import { DailyChart, LineHoursChart } from './charts';
import { eur, num, pct, signed } from './format';
import { causesFor } from './trace';

interface Props {
  data: Round0Data;
  inputs: Inputs;
  base: Inputs;
  res: Results;
  baseRes: Results;
  changed: string[];
  setOps: (patch: Partial<OpsInputs>) => void;
  resetOps: () => void;
  editable: boolean;
  lockReason?: string;
  est: Est;
  warnings: Warning[];
}

const COMP_LABEL: Record<ComponentKey, string> = { Pack: 'Pack 1L', PET: 'PET', Orange: 'Orange', Mango: 'Mango', 'Vitamin C': 'Vitamin C' };

/** Chu kỳ ở ô SC; mẻ tối thiểu của máy trộn kéo dài chu kỳ thật thì ghi "chọn → thật". */
const chuKy = (p: SkuProduction, chon: number) => { const that = p.batchesPerWeek > 0 ? 5 / p.batchesPerWeek : chon; return that > chon + 0.3 ? `${chon} → ${num(that, 1)} (đủ mẻ tối thiểu)` : chon; };

export function OpsTab({ data, inputs, base, res, baseRes, changed, setOps, resetOps, editable, lockReason, est, warnings }: Props) {
  const o = inputs.ops, b = base.ops;
  const R = res.ops, B = baseRes.ops;
  const r0 = data.ops.results;
  const c = (k: string) => causesFor(k, changed);
  const anyOpsChanged = changed.some((p) => p.startsWith('ops.'));
  const dis = !editable;
  const outOn = !!R.fgOutsource;
  // Nguồn hệ số inspection: breakdown nếu bật inspection cho PET (so với không bật)
  const inspPet = useMemo(() => {
    const on = structuredClone(inputs), off = structuredClone(inputs);
    on.ops.rmInspection = { ...on.ops.rmInspection, PET: true };
    off.ops.rmInspection = { ...off.ops.rmInspection, PET: false };
    return { on: simulate(on, data, est).ops.line.breakdown, off: simulate(off, data, est).ops.line.breakdown };
  }, [inputs, est]);
  const petQ = inputs.purchasing.suppliers.PET && data.purchasing.market.find((m) => m.component === 'PET' && m.supplier === inputs.purchasing.suppliers.PET)?.quality;

  return (
    <div class="two-col">
      {/* ===== CỘT TRÁI: QUYẾT ĐỊNH ===== */}
      <aside class="decisions">
        <div class="dec-head">
          <h2>Quyết định Operations</h2>
          <button class="btn" disabled={!anyOpsChanged || dis} onClick={resetOps}>Reset Ops về R0</button>
        </div>
        {lockReason && <p class="lock">🔒 {lockReason}</p>}

        <fieldset>
          <legend>Inbound · Kho nguyên liệu</legend>
          <div class="field">
            <span class="f-label">Raw materials inspection</span>
            <div class="checks">
              {COMPONENTS.map((k) => {
                const sup = inputs.purchasing.suppliers[k];
                return (
                  <label class={`chk${o.rmInspection[k] !== b.rmInspection[k] ? ' changed' : ''}`}>
                    <input type="checkbox" disabled={dis} checked={o.rmInspection[k]} onChange={(e) => setOps({ rmInspection: { ...o.rmInspection, [k]: (e.currentTarget as HTMLInputElement).checked } })} />
                    {COMP_LABEL[k]} <small>({sup})</small>
                  </label>
                );
              })}
            </div>
            <span class="f-hint">+2 giờ công/dòng đơn nhận hàng (luật). Giảm hỏng máy chỉ với bao bì Pack/PET kém <span class="badge badge-estimate" title="Hệ số không có trong Info Center hay file Excel — chưa xác minh với game">ước lượng · chưa xác minh</span>: giả định Poor ×{num(est.qualityBreakdownMult.Poor, 2)}, Middle ×{num(est.qualityBreakdownMult.Middle, 2)} so với High; inspection bớt {num(est.inspectionQualityRelief * 100)}% phần dư. Với PET {petQ ?? ''}: breakdown {num(inspPet.off, 1)} → {num(inspPet.on, 1)} giờ/tuần. Chỉnh hệ số ở tab "Giả định & R0".</span>
          </div>
          <NumberField label="Number of pallet locations" unit="pallet" value={o.rmPalletLocations} disabled={dis} limit={OPS_LIMITS.rmPalletLocations} step={10} changed={o.rmPalletLocations !== b.rmPalletLocations} hint="€200/chỗ/năm · thiếu chỗ → overflow €3/pallet/ngày" onChange={(v) => setOps({ rmPalletLocations: v })} />
          <NumberField label="Number of permanent employees" unit="FTE" value={o.rmFte} disabled={dis} limit={OPS_LIMITS.rmFte} step={1} changed={o.rmFte !== b.rmFte} hint="€40.000/năm, 40 giờ/tuần · thiếu → thời vụ €42/giờ" onChange={(v) => setOps({ rmFte: v })} />
          <NumberField label="Intake time" unit="ngày" value={o.intakeDays} limit={OPS_LIMITS.intakeDays} step={1} disabled={dis} changed={o.intakeDays !== b.intakeDays} hint={<>Cộng vào lead time NL → component availability (tab Supply Chain) → plan adherence; dàn đỉnh giờ nhận hàng (mũ 0,5) <Badge basis="estimate" /></>} onChange={(v) => setOps({ intakeDays: v })} />
        </fieldset>

        {data.newOptionsR3 && <fieldset>
          <legend>Tự thổi chai PET (Round 3)</legend>
          <YesNo label="Inflate PET bottles" value={!!o.inflatePet} disabled={dis} changed={!!o.inflatePet !== !!b.inflatePet} onChange={(v) => setOps({ inflatePet: v })}
            hint={`[game] ${eur(data.newOptionsR3.inflatePet.feePerYear)}/năm + vốn ${eur(data.newOptionsR3.inflatePet.investment)} · phôi bằng ${num(data.newOptionsR3.inflatePet.priceFactor, 1)} giá chai, chiếm ${num(data.newOptionsR3.inflatePet.spaceFactor, 1)} chỗ. Bật thì giảm luôn chỗ và FTE kho NL`} />
        </fieldset>}

        <fieldset>
          <legend>Mixing</legend>
          <SelectField label="Mixer" value={o.mixer} disabled={dis || !!LOCKS.mixer} changed={o.mixer !== b.mixer} hint={LOCKS.mixer ? `🔒 ${LOCKS.mixer}` : MACHINE_NOTE.mixer}
            options={data.ops.mixers.map((m) => ({ value: m.name, label: `${m.name} · ${num(m.minBatchL)}–${num(m.maxBatchL)} L · €${num(m.annualFee)}/năm` }))}
            onChange={(v) => setOps(primaryMixerPatch(o, v))} />
          {MULTI_MACHINE && <ExtraMixerFields data={data} o={o} b={b} dis={dis} setOps={setOps} />}
        </fieldset>

        <fieldset>
          <legend>Bottling</legend>
          <SelectField label="Bottling line" value={o.bottlingLine} disabled={dis || !!LOCKS.bottlingLine} changed={o.bottlingLine !== b.bottlingLine}
            options={data.ops.lines.map((l) => ({ value: l.name, label: `${l.name} · ${num(l.speedLph)} L/giờ · ${num(l.workersPerShift)} người/ca · ${l.tolerance}` }))}
            hint={LOCKS.bottlingLine ? `🔒 ${LOCKS.bottlingLine}` : MACHINE_NOTE.bottlingLine}
            onChange={(v) => setOps(primaryLinePatch(o, v))} />
          <SelectField label={MULTI_MACHINE ? `Number of shifts (${o.bottlingLine})` : 'Number of shifts'} value={o.shifts} disabled={dis} changed={o.shifts !== b.shifts}
            options={[1, 2, 3, 4, 5].map((s) => ({ value: s, label: `${s} ca · ${BOTTLING.shiftHours[s]} giờ/tuần` }))}
            onChange={(v) => setOps({ shifts: v })} />
          <YesNo label={MULTI_MACHINE ? `SMED action (${o.bottlingLine})` : 'SMED action'} value={o.smed} disabled={dis} changed={o.smed !== b.smed} hint="€20.000/năm · changeover −30%" onChange={(v) => setOps({ smed: v })} />
          <YesNo label={MULTI_MACHINE ? `Increase speed (${o.bottlingLine})` : 'Increase speed'} value={o.increaseSpeed} disabled={dis} changed={o.increaseSpeed !== b.increaseSpeed} hint="€30.000/năm · +10% lít/giờ" onChange={(v) => setOps({ increaseSpeed: v })} />
          {MULTI_MACHINE && <ExtraLineFields data={data} o={o} b={b} dis={dis} setOps={setOps} />}
          <SelectField label="Preventive maintenance" value={o.preventiveMaintenance} disabled={dis} changed={o.preventiveMaintenance !== b.preventiveMaintenance}
            options={[{ value: 'None', label: 'None' }, { value: 'Minimal', label: 'A little (Minimal) · 1 giờ/tuần, −30% hỏng' }, { value: 'Extensive', label: 'A lot (Extensive) · 3 giờ/tuần, −50% hỏng' }]}
            hint={MULTI_MACHINE ? 'Ô chung: giờ PM tính cho từng dây chuyền' : undefined}
            onChange={(v) => setOps({ preventiveMaintenance: v as OpsInputs['preventiveMaintenance'] })} />
          <YesNo label="Solve breakdowns training" value={o.breakdownTraining} disabled={dis} changed={o.breakdownTraining !== b.breakdownTraining} hint={MULTI_MACHINE ? '€400/người (operator mọi dây chuyền) · thời gian sửa −40%' : '€400/người · thời gian sửa −40%'} onChange={(v) => setOps({ breakdownTraining: v })} />
        </fieldset>

        <fieldset>
          <legend>Outbound · Kho thành phẩm (DC Netherlands)</legend>
          {data.newOptionsR3 && <SelectField label="Outsource warehouse (Round 3)" value={o.outsourceFg ?? 'None'} disabled={dis} changed={(o.outsourceFg ?? 'None') !== (b.outsourceFg ?? 'None')}
            options={OUTSOURCE_TYPES.map((x) => ({ value: x, label: x === 'None' ? 'None (kho tự làm)' : x }))} onChange={(v) => setOps({ outsourceFg: v })}
            hint={outOn ? `Hết phí chỗ, tràn và người kho TP; trả theo biểu phí (${COEFFS.outsourceFgDays.value} ngày làm việc) + €4,20 công chuẩn bị mỗi pallet` : 'Thuê ngoài: hai ô bên dưới không còn tính phí. Round 3 thật thuê kho đắt hơn tự làm'} />}
          {o.outsourceFg === 'MCC' && data.newOptionsR3 && <SelectField label="Đối tác MCC" value={o.mccPartner ?? ''} disabled={dis} changed={(o.mccPartner ?? '') !== (b.mccPartner ?? '')}
            options={[{ value: '', label: '— Chọn đối tác —' }, ...data.newOptionsR3.outsourceFg.MCC.partners.map((x) => ({ value: x, label: x }))]} onChange={(v) => setOps({ mccPartner: v })}
            hint="Mức giảm phân phối của từng đối tác: thiếu dữ liệu, model chưa tính" />}
          <NumberField label="Number of pallet locations" unit="pallet" value={o.fgPalletLocations} disabled={dis || outOn} limit={OPS_LIMITS.fgPalletLocations} step={10} changed={o.fgPalletLocations !== b.fgPalletLocations} hint="€200/chỗ/năm · thiếu chỗ → overflow €3/pallet/ngày" onChange={(v) => setOps({ fgPalletLocations: v })} />
          <NumberField label="Number of permanent employees" unit="FTE" value={o.fgFte} disabled={dis || outOn} limit={OPS_LIMITS.fgFte} step={1} changed={o.fgFte !== b.fgFte} hint="€40.000/năm, 40 giờ/tuần · thiếu → thời vụ €42/giờ" onChange={(v) => setOps({ fgFte: v })} />
        </fieldset>

        <details class="ctx">
          <summary>Thông số từ phòng khác đang dùng (sửa ở tab Supply Chain / Purchasing)</summary>
          <p>SC: safety stock NL {inputs.sc.components.PET.safetyStockWeeks} tuần, lot size {inputs.sc.components.PET.lotSizeWeeks} tuần · production interval {inputs.sc.products['Orange 1L'].productionIntervalDays} ngày · safety stock TP {inputs.sc.products['Orange 1L'].safetyStockWeeks} tuần · frozen {inputs.sc.frozenPeriodWeeks} tuần.</p>
          <p>NCC: {res.purchasing.components.map((s) => `${COMP_LABEL[s.key]} ${s.supplier} (${s.quality}, ${s.tradeUnit})`).join(' · ')}.</p>
        </details>
      </aside>

      {/* ===== CỘT PHẢI: KẾT QUẢ ===== */}
      <div class="results">
        <IssuesPanel data={data} res={res} baseRes={baseRes} dept="Ops" />
        <WarningsPanel warnings={warnings} filterTo="Ops" title="Cảnh báo liên quan Ops" />
        {(R.lines.length > 1 || R.mixers.length > 1) && (
          <Card title="Từng dây chuyền / máy trộn (Round 2)" alert={R.lines.some((l) => l.bottleneck) || R.mixers.some((m) => m.bottleneck)}
            extra={<Badge basis="estimate" />}>
            <Table head={['Dây chuyền', 'SKU', 'Ca', 'Run', 'Changeover', 'Breakdown', 'Overtime', 'Thuê ngoài', 'Tải / giờ ca', 'Plan adherence']}
              rows={R.lines.map((l) => [
                <b>{l.name}</b>, l.skus.length ? l.skus.map((k) => skuLabel(k, data)).join(', ') : <span class="warn-text">không SKU nào (vẫn trả phí máy + lương)</span>,
                `${l.shifts} (${l.regularHours} giờ)${l.smed ? ' · SMED' : ''}${l.increaseSpeed ? ' · speed' : ''}`,
                num(l.run, 1), num(l.changeover, 1), num(l.breakdown, 1), num(l.overtime, 1), num(l.outsourced, 1),
                <span class={l.bottleneck ? 'warn-text' : ''}>{pct(l.needHours / l.regularHours)}</span>, pct(l.planAdherence),
              ])} />
            {R.mixers.length > 1 && (
              <Table head={['Máy trộn', 'SKU', 'Lô / tuần', 'Lô TB (L)', 'Giờ trộn + rửa', 'Utilization', 'Dư do mẻ tối thiểu (L/tuần)']}
                rows={R.mixers.map((m) => [
                  <b>{m.name}</b>, m.skus.length ? m.skus.map((k) => skuLabel(k, data)).join(', ') : <span class="warn-text">không SKU nào (vẫn trả phí máy)</span>,
                  num(m.lotsPerWeek, 1), num(m.avgLotL), num(m.mixHours + m.cleanHours, 1), <span class={m.bottleneck ? 'warn-text' : ''}>{pct(m.utilization)}</span>, num(m.excessLitersPerWeek),
                ])} />
            )}
            <p class="muted">Giờ/tuần, cùng tỷ lệ neo R0 với số tổng bên dưới. So với Production interval tool của game: tab Round 2, bảng "Tool game tính lại" (đúng công thức tool, từng dây chuyền). Breakdown theo tolerance từng máy là ước lượng.</p>
          </Card>
        )}
        <Card title={`Dây chuyền đóng chai — ${R.line.name}`} alert={R.line.bottleneck}
          extra={<span class="muted">{num(R.line.speedLph)} L/giờ · {R.line.regularHours} giờ ca/tuần</span>}>
          <LineHoursChart bars={[
            { name: 'R0 thật (game)', run: r0.line.run, changeover: r0.line.changeover, breakdown: r0.line.breakdown, maintenance: 0, unused: r0.line.unused, overtime: r0.line.overtime, outsourced: r0.line.outsourcedH, regular: BOTTLING.shiftHours[data.ops.decisions.shifts] },
            { name: 'Baseline mô hình', run: B.line.run, changeover: B.line.changeover, breakdown: B.line.breakdown, maintenance: B.line.maintenance, unused: B.line.unused, overtime: B.line.overtime, outsourced: B.line.outsourced, regular: B.line.regularHours },
            { name: 'Kịch bản hiện tại', run: R.line.run, changeover: R.line.changeover, breakdown: R.line.breakdown, maintenance: R.line.maintenance, unused: R.line.unused, overtime: R.line.overtime, outsourced: R.line.outsourced, regular: R.line.regularHours },
          ]} />
          <Grid>
            <Metric label="Run time" value={`${num(R.line.run, 1)} giờ/tuần`} raw={R.line.run} base={B.line.run} deltaKind="num" r0={num(r0.line.run, 1)} causes={c('run')} hint="Lít cần đóng ÷ tốc độ + giờ hao hụt start-up" />
            <Metric label="Changeover" value={`${num(R.line.changeover, 1)} giờ/tuần`} raw={R.line.changeover} base={B.line.changeover} deltaKind="num" good="down" r0={num(r0.line.changeover, 1)} basis="calibrated" causes={c('changeover')} hint={`${num(R.line.changeoversPerWeek, 1)} changeover/tuần × ${num(R.line.avgChangeoverH, 2)} giờ`} />
            <Metric label="Breakdown" value={`${num(R.line.breakdown, 1)} giờ/tuần`} raw={R.line.breakdown} base={B.line.breakdown} deltaKind="num" good="down" r0={num(r0.line.breakdown, 1)} basis="calibrated" causes={c('breakdown')} />
            <Metric label="Unused" value={`${num(R.line.unused, 1)} giờ/tuần`} raw={R.line.unused} base={B.line.unused} deltaKind="num" r0={num(r0.line.unused, 1)} basis="calibrated" causes={c('lineLoad')} />
            <Metric label="Overtime" value={`${num(R.line.overtime, 1)} giờ/tuần`} raw={R.line.overtime} base={B.line.overtime} deltaKind="num" good="down" r0={num(r0.line.overtime, 1)} basis="calibrated" alert={R.line.overtime > 0.1 * R.line.regularHours} causes={c('lineLoad')} />
            <Metric label="Production plan adherence" value={pct(R.line.planAdherence)} raw={R.line.planAdherence} base={B.line.planAdherence} deltaKind="pt" good="up" r0={pct(r0.line.planAdherence)} basis="calibrated" alert={R.line.planAdherence < 0.85} causes={c('adherence')} hint="Ảnh hưởng service level: +0,97 điểm SL / điểm adherence (hồi quy 6 SKU R0, ước lượng) → penalty → doanh thu (tab Sales)" />
            <Metric label="Start-up productivity loss" value={eur(R.line.startupLossEur)} raw={R.line.startupLossEur} base={B.line.startupLossEur} deltaKind="eur" good="down" r0={eur(r0.line.startupLossEur)} causes={c('startup')} hint="Số mẻ × (tỷ lệ start-up loss × tốc độ × 1 giờ) × giá vốn/đv" />
            <Metric label={`Giờ tải TB / còn trống tới ${R.lines.length > 1 ? `${R.lines.length} × ` : ''}168 giờ`} value={`${num(R.line.needHours, 1)} / ${num(R.line.freeHours, 1)} giờ`} raw={R.line.needHours} base={B.line.needHours} deltaKind="num" good="down" causes={c('lineLoad')} hint={`Còn trống = ${R.lines.length > 1 ? `168 × ${R.lines.length} dây chuyền` : '168'} − giờ tải trung bình (kể cả overtime)`} />
            {R.line.outsourced > 0.05 && <Metric label="Thuê ngoài (> 168 giờ)" value={`${num(R.line.outsourced, 1)} giờ/tuần`} basis="estimate" alert={R.line.outsourced > OUTSOURCED_ALERT_H} />}
          </Grid>
          <details>
            <summary>Chi tiết theo SKU</summary>
            <Table head={['SKU', 'Interval (ngày)', 'Mẻ/round', 'Lít/mẻ', 'Lô trộn/mẻ', 'Availability NL (R0)', 'Plan adherence', 'Start-up loss']}
              rows={R.production.map((p) => [skuLabel(p.sku, data), chuKy(p, inputs.sc.products[p.sku]?.productionIntervalDays ?? p.intervalDays), num(p.batchesPerWeek * 26, 0), num(p.batchLiters), `${p.mixerLotsPerBatch} × ${num(p.mixerLotL)} L${Math.abs(p.mixerLotsAvg - p.mixerLotsPerBatch) > 0.05 ? ` (TB ${num(p.mixerLotsAvg, 1)} mẻ)` : ''}`, pct(p.availability), pct(p.adherence), eur(p.startupLossEur)])} />
          </details>
        </Card>

        <Card title={`Máy trộn — ${R.mixer.name}`} alert={R.mixer.bottleneck}>
          <Grid>
            <Metric label="Cleaning time" value={pct(R.mixer.cleaningShare)} raw={R.mixer.cleaningShare} base={B.mixer.cleaningShare} deltaKind="pt" good="down" r0={pct(r0.mixer.cleaningShare)} causes={c('mixer')} hint="Giờ vệ sinh ÷ (giờ trộn + vệ sinh); vệ sinh 1 lần mỗi lần đổi SKU" />
            <Metric label="Lô trung bình" value={`${num(R.mixer.avgLotL)} L`} raw={R.mixer.avgLotL} base={B.mixer.avgLotL} deltaKind="num" deltaDigits={0} r0={`${num(r0.mixer.avgLotL)} L`} causes={c('mixer')} />
            <Metric label="Số lô/tuần" value={num(R.mixer.lotsPerWeek, 1)} raw={R.mixer.lotsPerWeek} base={B.mixer.lotsPerWeek} deltaKind="num" causes={c('mixer')} />
            <Metric label="Giờ máy chạy/tuần" value={`${num(R.mixer.mixHours + R.mixer.cleanHours, 1)} giờ`} raw={R.mixer.mixHours + R.mixer.cleanHours} base={B.mixer.mixHours + B.mixer.cleanHours} deltaKind="num" good="down" causes={c('mixer')} hint="Trộn + vệ sinh; phí theo giờ chạy" />
            <Metric label="Tải máy trộn / giờ dây chuyền" value={pct(R.mixer.utilization, 0)} raw={R.mixer.utilization} base={B.mixer.utilization} deltaKind="pt" good="down" basis="estimate" alert={R.mixer.bottleneck} causes={c('mixer')} />
            <Metric label="Lít dư do mẻ tối thiểu" value={`${num(R.mixer.excessLitersPerWeek)} L/tuần`} raw={R.mixer.excessLitersPerWeek} base={B.mixer.excessLitersPerWeek} deltaKind="num" deltaDigits={0} good="down" alert={R.mixer.excessLitersPerWeek > 0} causes={c('mixer')} hint="Mẻ nhỏ hơn mẻ tối thiểu bị làm tròn lên → đóng chai thêm" />
          </Grid>
        </Card>

        <WarehouseCard title="Kho nguyên liệu (NL)" w={R.rm} wb={B.rm} fte={o.rmFte} r0={{ util: r0.rm.utilization, overflow: r0.rm.overflow, hours: r0.rm.hoursPerWeek, usage: r0.rm.usage, daysAbove: data.dailyStats.rmDaysAboveFixed, peak: Math.max(...data.daily.map((d) => d.rmHours)), flexEur: finR0(data, /^Inbound flexible/), ovfEur: finR0(data, /^Overflow raw/) }} causes={{ stock: c('rmStock'), hours: c('rmHours'), flex: c('rmFlex') }} labels={{ fixed: 'Việc cố định', receiving: 'Nhận hàng', inspection: 'RM inspection', issuing: 'Cấp cho sản xuất', overflowMoves: 'Chuyển overflow' }}>
          <details>
            <summary>Dòng nguyên liệu (từ quyết định SC + NCC)</summary>
            <Table head={['NL', 'NCC', 'Trade unit', 'Demand per week', 'Order size', 'Lần nhận/round', 'Stock (weeks)', 'Chỗ chứa TB (mô hình)']}
              rows={res.sc.components.map((x) => {
                const f = R.components.find((y) => y.key === x.key)!;
                const v = (c: { value: number | null }, d = 0) => (c.value === null ? '—' : num(c.value, d));
                return [COMP_LABEL[x.key], f.supplier, f.tradeUnit, v(x.sheet.demandPerWeek), v(x.sheet.orderSize), v(x.deliveries, 1), v(x.sheet.stockWeeks, 1), `${num(f.avgLocations, 1)} ${f.storage === 'tank' ? 'tank' : 'pallet'}`];
              })} />
            <p class="muted">Số theo tab 7 / tab 10; đổi quyết định thì = số sheet × (mô hình mới ÷ mô hình baseline). Chỗ chứa TB là số mô hình (pallet/tank).</p>
          </details>
        </WarehouseCard>

        <Card title="Tank yard (PulpStore, thuê ngoài)">
          <Grid>
            <Metric label="Tank trung bình / đỉnh" value={`${num(R.tankYard.avgTanks, 1)} / ${R.tankYard.peakTanks}`} r0={`dùng ${data.ops.results.tankYard.usage ?? 'thiếu dữ liệu'} (tab 10, app neo theo số này) · ${data.ops.results.tankYard.usageNoteTab5 !== null ? num(data.ops.results.tankYard.usageNoteTab5, 2) : 'thiếu dữ liệu'} (tab 5, ghi chú) · sức chứa ${data.ops.results.tankYard.capacity ?? '—'}`} causes={c('tank')} hint="Hai tab lệch: tab 10 Usage = 6 (làm tròn), ghi chú tab 5 = 5,85. App neo tank TB theo tab 10." />
            <Metric label="Chi phí tank yard" value={eur(R.tankYard.cost)} raw={R.tankYard.cost} base={B.tankYard.cost} deltaKind="eur" good="down" r0={eur(finR0(data, /tank yard/i))} basis="estimate" causes={c('tank')} hint="€25/tank/ngày (130 ngày làm việc) + €10/tank nhận + €100/tank giao cho sản xuất" />
          </Grid>
        </Card>

        {R.fgOutsource ? (
          <Card title={`Kho thành phẩm thuê ngoài — ${R.fgOutsource.type}${R.fgOutsource.partner ? ` (${R.fgOutsource.partner})` : ''}`} extra={<Badge basis="estimate" />}>
            <Table head={['Khoản', 'Lượng / round', '€ / round']} rows={[
              ['Lưu kho', `${num(R.fgOutsource.avgPallets)} pallet TB × ${COEFFS.outsourceFgDays.value} ngày`, eur(R.fgOutsource.storage)],
              ['Nhận hàng', `${num(R.fgOutsource.palletsIn)} pallet${R.fgOutsource.split ? ` × (phí nhận + €${num(R.fgOutsource.prepPerPallet, 2)} công chuẩn bị)` : ''}`, eur(R.fgOutsource.inbound)],
              ['Xuất hàng', `${num(R.fgOutsource.orderLines)} order line`, eur(R.fgOutsource.outbound)],
              ...(R.fgOutsource.obsolete > 0 ? [[R.fgOutsource.split ? 'Hủy hàng' : 'Hủy hàng (tối đa)', R.fgOutsource.split ? `${num(R.fgOutsource.palletsScrapped)} pallet` : `${num(R.fgOutsource.lots)} lô`, eur(R.fgOutsource.obsolete)]] : []),
              ...(R.fgOutsource.fixedFee > 0 ? [['Phí năm MCC', '½ năm', eur(R.fgOutsource.fixedFee)]] : []),
              [<b>Tổng</b>, '', <b>{eur(R.fgOutsource.total)}</b>],
            ]} />
            <p class="muted">Biểu phí [game] + hóa đơn thật Round 3: lưu 130 ngày làm việc; mỗi pallet từ xưởng còn mất 6 phút công chuẩn bị trả giá thời vụ €42/giờ, khoản này không ghi trong biểu phí. Không còn phí chỗ, tràn, người cố định, thời vụ kho TP. Round 3 thật tốn €263.394, đắt hơn tự làm kho (xem cảnh báo).</p>
          </Card>
        ) : (<WarehouseCard title="Kho thành phẩm (TP) — DC Netherlands" w={R.fg} wb={B.fg} fte={o.fgFte} r0={{ util: r0.fg.utilization, overflow: r0.fg.overflow, hours: r0.fg.hoursPerWeek, usage: r0.fg.usage, daysAbove: data.dailyStats.fgDaysAboveFixed, peak: Math.max(...data.daily.map((d) => d.fgHours)), flexEur: finR0(data, /^Outbound flexible/), ovfEur: finR0(data, /^Overflow finished/) }} causes={{ stock: c('fgStock'), hours: c('fgHours'), flex: c('fgFlex') }} labels={{ fixed: 'Việc cố định', inbound: 'Nhập từ sản xuất', picking: 'Soạn hàng', scrap: 'Hủy hàng obsolete', overflowMoves: 'Chuyển overflow' }} stockBasis="calibrated">
        </WarehouseCard>)}

        <CostCard res={res} baseRes={baseRes} />

        <Card title="Toàn bộ số liệu Ops trong sheet (nguyên văn, đúng thứ tự cột)">
          <RawMissing data={data} />
          <p class="muted">Chép <b>y như file</b> <code>{data.meta.source}</code>, không tính toán. Số "R0 thật" ở các thẻ phía trên đều lấy từ các bảng này.</p>
          <RawTable data={data} id="ops-dec" />
          <RawTable data={data} id="ops-res" />
          <RawTable data={data} id="ops-mixers" />
          <RawTable data={data} id="ops-lines" note="Cột cuối là công thức trong sheet (công nhân/ca × số ca hiện tại × €40.000)." />
          <RawTable data={data} id="an-line" note="Lưu ý: tab 10 ghi Breakdown 11,0 giờ/tuần, tab 5 ghi 10,8. App dùng 10,8 (tab 5)." />
          <RawTable data={data} id="an-mixer" />
          <RawTable data={data} id="an-wh" note="Tank yard: tab 10 ghi capacity 20, usage 6, 1,2 tank/tuần; tab 5 ghi 29 tank-days/tuần." />
          <RawTable data={data} id="an-dist" />
          <h4>Giờ công kho theo ngày — số THẬT R0 <span class="src">— tab 11_R0 Theo ngày</span></h4>
          <div class="charts2">
            <div><h4>Kho NL (R0)</h4><DailyChart values={data.daily.filter((x) => x.day >= 1).map((x) => x.rmHours)} limit={data.dailyStats.rmFixedHoursPerDay} unit="giờ" limitLabel="Giờ cố định/ngày (R0)" /></div>
            <div><h4>Kho TP (R0)</h4><DailyChart values={data.daily.filter((x) => x.day >= 1).map((x) => x.fgHours)} limit={data.dailyStats.fgFixedHoursPerDay} unit="giờ" limitLabel="Giờ cố định/ngày (R0)" /></div>
          </div>
          <RawTable data={data} id="daily-stats" />
          <RawTable data={data} id="ops-norms" />
          <details>
            <summary>P&L Round 0 đầy đủ — tab 2</summary>
            <RawTable data={data} id="fin" />
          </details>
          <HistoryTable data={data} groups={/Dây chuyền|Máy trộn|Kho/i} title="Lịch sử Round -2 so với Round 0 (dây chuyền, máy trộn, kho)" />
        </Card>

        <Card title="Độ chính xác của mô hình (số mô hình THÔ so với R0 — không phải số hiển thị)">
          <p class="muted">Mọi số hiển thị ở trên = <b>số đề bài × (mô hình mới ÷ mô hình baseline)</b>, nên khi chưa đổi gì chúng bằng đúng số sheet. Bảng này cho biết bản thân mô hình (chưa neo) sát game tới đâu — để biết phần "thay đổi" đáng tin bao nhiêu. Dòng "hiệu chỉnh" khớp do cấu tạo.</p>
          <Table head={['Chỉ số', 'R0 thật', 'Mô hình', 'Lệch', 'Sai số cho phép', '']}
            rows={opsChecks(data, baseRes, est).map((k) => {
              const f = (x: number) => (k.unit === '%' ? pct(x, k.id === 'fgOverflow' ? 2 : 1) : k.unit === '€' ? eur(x) : num(x, k.unit === 'L' || k.unit === 'pallet' || k.unit === 'ngày' ? 0 : 1));
              return [k.label, f(k.r0), f(k.model), k.unit === '%' ? signed(k.diff, 'pt') : signed(k.diff, k.unit === '€' ? 'eur' : 'num'), k.unit === '%' ? `±${num((k.tol.abs ?? 0) * 100)} điểm %` : k.tol.abs !== undefined ? `±max(${num(k.tol.abs)}; ${num((k.tol.rel ?? 0) * 100)}%)` : `±${num((k.tol.rel ?? 0) * 100)}%`, <span>{k.ok ? <span class="ok">✔ đạt</span> : <span class="ko">✖ lệch</span>} {k.calibrated && <Badge basis="calibrated" />}{k.derived && <span class="badge badge-r0" title="Số R0 dựng lại từ tab 11 (tồn tuần × nhu cầu dự báo), game không in trực tiếp">R0 suy ra</span>}</span>];
            })} />
        </Card>
      </div>
    </div>
  );
}

function finR0(data: Round0Data, re: RegExp): number {
  return data.finance.lines.find((l) => re.test(l.label))?.value ?? 0;
}

interface WhProps {
  title: string;
  w: WarehouseResult;
  wb: WarehouseResult;
  fte: number;
  r0: { util: number; overflow: number; hours: number; usage: number; daysAbove: number; peak: number; flexEur: number; ovfEur: number };
  causes: { stock: ReturnType<typeof causesFor>; hours: ReturnType<typeof causesFor>; flex: ReturnType<typeof causesFor> };
  labels: Record<string, string>;
  stockBasis?: 'calibrated';
  children?: ComponentChildren;
}

function WarehouseCard({ title, w, wb, fte, r0, causes, labels, stockBasis, children }: WhProps) {
  const alert = w.overflowShare > 0.05 || w.utilization > 1;
  const hoursAlert = w.hoursPerWeek > w.fixedHoursPerWeek || w.daysAboveFixed > 10;
  return (
    <Card title={title} alert={alert || hoursAlert} extra={<span class="muted">{num(w.capacity)} pallet · {num(fte, 1)} FTE</span>}>
      <Grid>
        <Metric label="Utilization (pallet TB / sức chứa)" value={pct(w.utilization)} raw={w.utilization} base={wb.utilization} deltaKind="pt" r0={`${pct(r0.util)} (${num(r0.usage)} pallet)`} basis={stockBasis} alert={w.utilization > 1} causes={causes.stock} hint={`TB ${num(w.avgPallets)} pallet, đỉnh ${num(w.peakPallets)}`} />
        <Metric label="Overflow" value={pct(w.overflowShare)} raw={w.overflowShare} base={wb.overflowShare} deltaKind="pt" good="down" r0={pct(r0.overflow)} basis="calibrated" alert={w.overflowShare > 0.05} causes={causes.stock} hint={`TB ${num(w.avgOverflowPallets, 1)} pallet/ngày ở overflow`} />
        <Metric label="Phí overflow" value={eur(w.overflowCost)} raw={w.overflowCost} base={wb.overflowCost} deltaKind="eur" good="down" r0={eur(r0.ovfEur)} causes={causes.stock} />
        <Metric label="Giờ công cần / cố định" value={`${num(w.hoursPerWeek, 1)} / ${num(w.fixedHoursPerWeek)} giờ/tuần`} raw={w.hoursPerWeek} base={wb.hoursPerWeek} deltaKind="num" good="down" r0={`${num(r0.hours)} giờ/tuần`} alert={w.hoursPerWeek > w.fixedHoursPerWeek} causes={causes.hours} />
        <Metric label="Thời vụ (€42/giờ)" value={`${num(w.flexHours)} giờ · ${eur(w.flexCost)}`} raw={w.flexCost} base={wb.flexCost} deltaKind="eur" good="down" r0={eur(r0.flexEur)} basis="calibrated" alert={w.flexWarn} causes={causes.flex} hint={`Giờ vượt giờ cố định cộng theo ngày (${num(w.excessHours)} giờ) × hệ số năng suất thời vụ`} />
        <Metric label="Ngày vượt giờ cố định / đỉnh" value={`${w.daysAboveFixed} ngày · ${num(w.peakDayHours, 1)} giờ`} raw={w.daysAboveFixed} base={wb.daysAboveFixed} deltaKind="num" deltaDigits={0} good="down" r0={`${r0.daysAbove} ngày · ${num(r0.peak, 1)} giờ`} basis="calibrated" causes={causes.flex} hint="Dao động theo ngày lấy từ tab 11 (R0), co giãn theo cỡ lô và mức giờ TB của kịch bản" />
        <Metric label="Đỉnh pallet / ngày vượt sức chứa" value={`${num(w.peakPallets)} · ${w.daysOverCapacity} ngày`} raw={w.peakPallets} base={wb.peakPallets} deltaKind="num" deltaDigits={0} basis="calibrated" alert={w.daysOverCapacity > 20} causes={causes.stock} hint="Pallet theo ngày = mức TB mô hình + dao động R0 (tab 11) × cỡ lô mới / cỡ lô R0" />
      </Grid>
      {w.flexWarn && (
        <p class="note warn"><b>⚠ Thời vụ chiếm {pct(w.flexShare, 0)} giờ công kho.</b> Info Center không nêu giới hạn thời vụ, nên mô hình cho thuê bao nhiêu cũng được — kết quả có thể quá lạc quan (game có thể giới hạn hoặc năng suất thời vụ thấp hơn nữa). Xem ASSUMPTIONS.md.</p>
      )}
      <p class="note">
        Đỉnh pallet mô hình <b>{num(w.peakPallets)}</b> (đang thuê {num(w.capacity)}). Đủ chỗ cho đỉnh + biên an toàn: <b>{num(w.recommendedCapacity)}</b> chỗ.
        Tối ưu theo chi phí (chỗ €100/round so với overflow €3/pallet/ngày): <b>{num(w.costOptimalCapacity)}</b> chỗ → chỗ + overflow {eur(w.costAtOptimal)} so với hiện tại {eur(w.capacity * 100 + w.overflowCost)}
        {' '}<span class="badge badge-estimate" title="Đỉnh pallet thật phụ thuộc nhu cầu ngẫu nhiên từng round; chưa tính giờ công chuyển overflow">ước lượng – có thể quá lạc quan</span>
      </p>
      <div class="charts2">
        <div>
          <h4>Giờ công theo ngày (mô hình)</h4>
          <DailyChart values={w.daily.hours} limit={(fte * 40) / 5} unit="giờ" limitLabel="Giờ cố định/ngày" />
        </div>
        <div>
          <h4>Pallet theo ngày (mô hình)</h4>
          <DailyChart values={w.daily.pallets} limit={w.capacity} unit="pallet" limitLabel="Pallet locations" />
        </div>
      </div>
      <details>
        <summary>Giờ công theo hạng mục (giờ/tuần)</summary>
        <Table head={['Hạng mục', 'Baseline', 'Kịch bản']} rows={Object.keys(labels).map((k) => [labels[k], num(wb.hoursBreakdown[k] ?? 0, 1), num(w.hoursBreakdown[k] ?? 0, 1)])} />
      </details>
      {children}
    </Card>
  );
}

function CostCard({ res, baseRes }: { res: Results; baseRes: Results }) {
  const rows = res.ops.costs.map((cst) => {
    const bv = baseRes.ops.costs.find((x) => x.id === cst.id)?.value ?? 0;
    const d = cst.value - bv;
    return [
      <span>{cst.label} <Badge basis={cst.basis} /></span>,
      cst.group === 'production' ? 'Sản xuất' : 'Kho',
      eur(bv),
      eur(cst.value),
      Math.abs(d) < 0.5 ? '' : <span class={d < 0 ? 'good' : 'bad'}>{signed(d, 'eur')}</span>,
    ];
  });
  const tot = (r: Results) => r.ops.productionCost + r.ops.warehouseCost;
  const d = tot(res) - tot(baseRes);
  rows.push([<b>Tổng chi phí Ops</b>, '', <b>{eur(tot(baseRes))}</b>, <b>{eur(tot(res))}</b>, Math.abs(d) < 0.5 ? '' : <b class={d < 0 ? 'good' : 'bad'}>{signed(d, 'eur')}</b>]);
  rows.push([<span>Ops score = (sản xuất + kho) / doanh thu <Badge basis="estimate" /></span>, '', pct(baseRes.finance.opsScore), pct(res.finance.opsScore), '']);
  const dInv = res.ops.machinesInvestment - baseRes.ops.machinesInvestment;
  rows.push([<b>Thay đổi đầu tư (máy trộn + dây chuyền)</b>, 'Investment', eur(baseRes.ops.machinesInvestment), eur(res.ops.machinesInvestment), Math.abs(dInv) < 0.5 ? '' : <b class={dInv < 0 ? 'good' : 'bad'}>{signed(dInv, 'eur')}</b>]);
  return (
    <Card title="Chi phí Ops (cả round = 26 tuần)">
      <Table head={['Hạng mục', 'Nhóm', 'Baseline', 'Kịch bản', 'Δ']} rows={rows} cls="costs" />
      <p class="muted">Doanh thu theo mô hình Sales (penalty, promotion, CI — ước lượng). Chi phí năm × 0,5 = chi phí 1 round. Thay đổi đầu tư không phải chi phí, nhưng làm đổi Investment → ROI. Chi phí chuyển đổi máy chưa có dữ liệu (tính 0) <Badge basis="estimate" />.</p>
    </Card>
  );
}
