// Round 2 chính thức: thêm / bỏ dây chuyền, máy trộn và gán SKU (R2_Ops_decisions). Ô của dây chuyền thêm: số ca, SMED, speed.
import type { Round0Data, SkuKey } from '../data/types';
import type { LineSetting, OpsInputs } from '../model/types';
import { BOTTLING } from '../model/rules';
import { lineOfSku, lineSettings, MAX_LINES, MAX_MIXERS, mixerNames, mixerOfSku } from '../model/machines';
import { SKUS } from '../model/sales';
import { Badge, SelectField, YesNo } from './components';
import { skuLabel } from './dataset';
import { num } from './format';

interface P { data: Round0Data; o: OpsInputs; b: OpsInputs; dis: boolean; setOps: (patch: Partial<OpsInputs>) => void }

const NONE = '';

/** Bỏ ô gán trỏ tới máy không còn chọn (game: phải gán lại SKU trước khi Discard). */
function cleanMap(m: Partial<Record<SkuKey, string>> | undefined, keep: string[]): Partial<Record<SkuKey, string>> {
  const out: Partial<Record<SkuKey, string>> = {};
  for (const [k, v] of Object.entries(m ?? {})) if (v && keep.includes(v)) out[k as SkuKey] = v;
  return out;
}

export function ExtraMixerFields({ data, o, b, dis, setOps }: P) {
  const names = mixerNames(o, data);
  const extras = names.slice(1);
  const setExtras = (list: string[]) => {
    const keep = [o.mixer, ...list];
    setOps({ extraMixers: list, skuMixer: cleanMap(o.skuMixer, keep) });
  };
  const slots = Array.from({ length: MAX_MIXERS - 1 }, (_, i) => i).filter((i) => i <= extras.length);
  return (
    <>
      {slots.map((i) => {
        const cur = extras[i] ?? NONE;
        const opts = data.ops.mixers.filter((m) => m.name === cur || !names.includes(m.name));
        return (
          <SelectField label={`Máy trộn thêm ${i + 1}`} value={cur} disabled={dis} changed={cur !== ((b.extraMixers ?? [])[i] ?? NONE)}
            options={[{ value: NONE, label: '(không)' }, ...opts.map((m) => ({ value: m.name, label: `${m.name} · ${num(m.minBatchL)}–${num(m.maxBatchL)} L · €${num(m.annualFee)}/năm` }))]}
            onChange={(v) => { const l = [...extras]; if (v === NONE) l.splice(i, 1); else l[i] = v; setExtras(l); }} />
        );
      })}
      {names.length > 1 && (
        <div class="field">
          <span class="f-label">Allocate products to mixers</span>
          {SKUS.map((s) => {
            const cur = mixerOfSku(o, s, data);
            return (
              <SelectField label={skuLabel(s, data)} value={cur} disabled={dis} changed={cur !== mixerOfSku(b, s, data)}
                options={names.map((n) => ({ value: n, label: n }))}
                onChange={(v) => setOps({ skuMixer: { ...cleanMap(o.skuMixer, names), [s]: v } })} />
            );
          })}
          <span class="f-hint">Mỗi SKU 1 máy trộn (luật game). Phí năm, phí giờ, investment theo từng máy. Mẻ tối thiểu lớn + SKU bán ít → sản xuất thừa, vướng shelf life <Badge basis="estimate" /></span>
        </div>
      )}
    </>
  );
}

export function ExtraLineFields({ data, o, b, dis, setOps }: P) {
  const all = lineSettings(o, data);
  const extras = all.slice(1);
  const setExtras = (list: LineSetting[]) => {
    const keep = [o.bottlingLine, ...list.map((l) => l.name)];
    setOps({ extraLines: list, skuLine: cleanMap(o.skuLine, keep) });
  };
  const slots = Array.from({ length: MAX_LINES - 1 }, (_, i) => i).filter((i) => i <= extras.length);
  const bx = b.extraLines ?? [];
  return (
    <>
      {slots.map((i) => {
        const cur = extras[i];
        const opts = data.ops.lines.filter((l) => l.name === cur?.name || !all.some((x) => x.name === l.name));
        const patch = (p: Partial<LineSetting>) => { const l = [...extras]; l[i] = { ...l[i], ...p }; setExtras(l); };
        return (
          <div class="sub-block">
            <SelectField label={`Dây chuyền thêm ${i + 1}`} value={cur?.name ?? NONE} disabled={dis} changed={(cur?.name ?? NONE) !== (bx[i]?.name ?? NONE)}
              options={[{ value: NONE, label: '(không)' }, ...opts.map((l) => ({ value: l.name, label: `${l.name} · ${num(l.speedLph)} L/giờ · ${l.workersPerShift} người/ca · ${l.tolerance}` }))]}
              onChange={(v) => {
                const l = [...extras];
                // Mặc định khi thêm máy trong game: 2 ca, không SMED, không speed (R2_Ops_day_chuyen_thu "Mặc định khi thêm máy")
                if (v === NONE) l.splice(i, 1); else l[i] = cur ? { ...cur, name: v } : { name: v, shifts: 2, smed: false, increaseSpeed: false };
                setExtras(l);
              }} />
            {cur && (
              <>
                <SelectField label={`Number of shifts (${cur.name})`} value={cur.shifts} disabled={dis} changed={cur.shifts !== bx[i]?.shifts}
                  options={[1, 2, 3, 4, 5].map((s) => ({ value: s, label: `${s} ca · ${BOTTLING.shiftHours[s]} giờ/tuần` }))}
                  onChange={(v) => patch({ shifts: v })} />
                <YesNo label={`SMED action (${cur.name})`} value={cur.smed} disabled={dis} changed={cur.smed !== !!bx[i]?.smed} hint="€20.000/năm / dây chuyền · changeover −30%" onChange={(v) => patch({ smed: v })} />
                <YesNo label={`Increase speed (${cur.name})`} value={cur.increaseSpeed} disabled={dis} changed={cur.increaseSpeed !== !!bx[i]?.increaseSpeed} hint="€30.000/năm / dây chuyền · +10% lít/giờ" onChange={(v) => patch({ increaseSpeed: v })} />
              </>
            )}
          </div>
        );
      })}
      {all.length > 1 && (
        <div class="field">
          <span class="f-label">Allocate products to bottling lines</span>
          {SKUS.map((s) => {
            const cur = lineOfSku(o, s, data);
            return (
              <SelectField label={skuLabel(s, data)} value={cur} disabled={dis} changed={cur !== lineOfSku(b, s, data)}
                options={all.map((l) => ({ value: l.name, label: l.name }))}
                onChange={(v) => setOps({ skuLine: { ...cleanMap(o.skuLine, all.map((l) => l.name)), [s]: v } })} />
            );
          })}
          <span class="f-hint">Mỗi SKU 1 dây chuyền (luật game). Dây chuyền chỉ chạy 1L hoặc chỉ PET → không size changeover (tool game). Mỗi dây chuyền: phí năm, operator × số ca, investment; PM tính giờ cho từng dây chuyền. SKU chạy một mình trên 1 dây chuyền → model coi không changeover <Badge basis="estimate" /></span>
        </div>
      )}
    </>
  );
}
