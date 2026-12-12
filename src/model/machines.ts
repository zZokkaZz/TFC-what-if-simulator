// Round 2 chính thức: nhiều dây chuyền / máy trộn + gán SKU (R2_Ops_decisions, R2_Ops_moi).
// Luật game [chữ game]: tối đa 3 dây chuyền, 3 máy trộn; mỗi SKU gán 1 dây chuyền và 1 máy trộn; số ca, SMED, increase speed
// là ô của từng dây chuyền; PM và training là ô chung (PM: 1 hoặc 3 giờ / tuần / dây chuyền); không phí đổi máy.
// Hàm ở đây chỉ đọc ô quyết định → danh sách máy đang chọn và máy của từng SKU. Tên lạ / trùng → bỏ qua (model không vỡ).
import type { Round0Data, SkuKey } from '../data/types';
import type { LineSetting, OpsInputs } from './types';

export const MAX_LINES = 3;
export const MAX_MIXERS = 3;

/** Dây chuyền đang chọn: dây chuyền chính trước, rồi các dây chuyền thêm (không trùng tên, có trong dữ liệu, tối đa 3). */
export function lineSettings(o: OpsInputs, data?: Round0Data): LineSetting[] {
  const out: LineSetting[] = [{ name: o.bottlingLine, shifts: o.shifts, smed: o.smed, increaseSpeed: o.increaseSpeed }];
  for (const l of o.extraLines ?? []) {
    if (!l || typeof l.name !== 'string' || out.some((x) => x.name === l.name)) continue;
    if (data && !data.ops.lines.some((x) => x.name === l.name)) continue;
    out.push({ name: l.name, shifts: l.shifts, smed: !!l.smed, increaseSpeed: !!l.increaseSpeed });
    if (out.length >= MAX_LINES) break;
  }
  return out;
}

/** Máy trộn đang chọn: máy chính trước (không trùng, có trong dữ liệu, tối đa 3). */
export function mixerNames(o: OpsInputs, data?: Round0Data): string[] {
  const out = [o.mixer];
  for (const m of o.extraMixers ?? []) {
    if (typeof m !== 'string' || out.includes(m)) continue;
    if (data && !data.ops.mixers.some((x) => x.name === m)) continue;
    out.push(m);
    if (out.length >= MAX_MIXERS) break;
  }
  return out;
}

/** Dây chuyền của SKU: ô gán nếu tên đang được chọn, ngược lại dây chuyền chính. */
export function lineOfSku(o: OpsInputs, sku: SkuKey, data?: Round0Data): string {
  const v = o.skuLine?.[sku];
  return v && lineSettings(o, data).some((l) => l.name === v) ? v : o.bottlingLine;
}

export function mixerOfSku(o: OpsInputs, sku: SkuKey, data?: Round0Data): string {
  const v = o.skuMixer?.[sku];
  return v && mixerNames(o, data).includes(v) ? v : o.mixer;
}

/** true = đang dùng hơn 1 dây chuyền hoặc hơn 1 máy trộn. */
export function multiMachine(o: OpsInputs, data?: Round0Data): boolean {
  return lineSettings(o, data).length > 1 || mixerNames(o, data).length > 1;
}

/** Bỏ ô gán trỏ tới máy không còn chọn (game: phải gán lại SKU trước khi Discard). */
export function cleanSkuMap(m: Partial<Record<SkuKey, string>> | undefined, keep: string[]): Partial<Record<SkuKey, string>> {
  const out: Partial<Record<SkuKey, string>> = {};
  for (const [k, v] of Object.entries(m ?? {})) if (v && keep.includes(v)) out[k as SkuKey] = v;
  return out;
}

/**
 * Đổi máy CHÍNH sang một máy đang là máy THÊM: bỏ máy đó khỏi danh sách thêm và dọn ô gán SKU (Antigravity R2 #11: trước đây để lại
 * bản ghi ma trong extraLines / extraMixers → mất ô gán SKU, đổi máy chính về lại thì máy thêm "sống lại").
 * Dây chuyền: ô số ca / SMED / speed lấy theo cài đặt của chính máy đó (đang ở dòng máy thêm).
 */
export function primaryMixerPatch(o: OpsInputs, name: string): Partial<OpsInputs> {
  const ex = o.extraMixers ?? [];
  if (!ex.includes(name)) return { mixer: name };
  const extra = ex.filter((m) => m !== name);
  return { mixer: name, extraMixers: extra, skuMixer: cleanSkuMap(o.skuMixer, [name, ...extra]) };
}
export function primaryLinePatch(o: OpsInputs, name: string): Partial<OpsInputs> {
  const ex = o.extraLines ?? [];
  const me = ex.find((l) => l.name === name);
  if (!me) return { bottlingLine: name };
  const extra = ex.filter((l) => l.name !== name);
  return { bottlingLine: name, shifts: me.shifts, smed: me.smed, increaseSpeed: me.increaseSpeed, extraLines: extra, skuLine: cleanSkuMap(o.skuLine, [name, ...extra.map((l) => l.name)]) };
}
