// Round 2 thật (data/TFC_Round2.xlsx → src/data/round2.json): dựng bộ quyết định R2 để chạy lại model (backtest R2).
// Dùng chung cách dựng của Round 1 (round1Inputs): cùng cấu trúc decision log. Thêm: máy trộn (R2 có ô Mixer trong decision log)
// và order deadline chuẩn hóa về dạng lựa chọn của sheet ("20.00 pm" → "20.00").
import type { Round0Data } from '../data/types';
import type { Round2Data } from '../data/round2Types';
import type { Inputs } from './types';
import { round1Inputs } from './round1';
import { baselineInputs } from './baseline';

const hourOf = (s: string) => Number((s.match(/\d{1,2}/) ?? ['NaN'])[0]);

export function round2Inputs(data: Round0Data, r2: Round2Data, opts: { gameSupplierActuals: boolean } = { gameSupplierActuals: true }): Inputs {
  const i = round1Inputs(data, r2, opts);
  const mixer = (r2.decisions.ops as { mixer?: string }).mixer;
  if (mixer) {
    if (!data.ops.mixers.some((m) => m.name === mixer)) throw new Error(`Máy trộn "${mixer}" không có trong sheet R0`);
    i.ops.mixer = mixer;
  }
  // round1Inputs giữ nguyên chuỗi R0 khi cùng giờ; khác giờ thì chuỗi game ("20.00 pm") → đổi về lựa chọn của sheet ("20.00")
  const choices = data.sales.options.find((o) => o.key === 'orderDeadline')?.choices ?? [];
  const base = baselineInputs(data);
  for (const [name, c] of Object.entries(i.sales.customers)) {
    if (c.orderDeadline === base.sales.customers[name]?.orderDeadline) continue;
    const hit = choices.find((x) => hourOf(x) === hourOf(c.orderDeadline));
    if (!hit) throw new Error(`Order deadline "${c.orderDeadline}" (${name}) không có trong lựa chọn của sheet`);
    c.orderDeadline = hit;
  }
  return i;
}
