// Chạy model với hệ số của một bản CŨ rồi trả về giá trị trong file. Dùng cho các test ghi lại bản cũ: ngưỡng giữ nguyên, đo đúng bản model mà chúng
// được viết ra; bản mặc định mới có test riêng.
//  - truocR3KQ: bản 25/12, trước khi có kết quả thật Round 3 (ASSUMPTIONS 71–77) — bản mới: tests/hieu-chinh-r3kq.test.ts
//  - before2412: trước 24/12/2026 (ASSUMPTIONS 68: mức giao neo Round 2, lít dư máy trộn, cỡ đơn không tròn) — bản mới: tests/neo-r2.test.ts
//  - truocHanDung: bản sáng 25/12, trước khi hạn dùng tính theo từng khách và theo độ dày đệm (ASSUMPTIONS 70) — bản mới: tests/han-dung-rieng.test.ts
//  - truocLuat: bản chiều 24/12, trước khi đạt kế hoạch chỉ tính theo giờ làm thêm và mốc Round 2 dùng forecast đã nộp (ASSUMPTIONS 69.12) — bản mới: tests/neo-r2.test.ts
//  - truocDemMe: bản sáng 24/12, thêm việc chưa đếm mẻ trộn theo cỡ lô dao động (ASSUMPTIONS 69) — bản mới: tests/quy-luat.test.ts, tests/o-cam.test.ts
//  Mọi bản cũ hơn đều tắt luôn phần 26/12.
//  - before2212: trước 22/12/2026 (ASSUMPTIONS 63, 4 hệ số), tức cả hai lần sửa đều tắt — bản 22/12: tests/hieu-chinh-2212.test.ts
import type { Round0Data } from '../src/data/types';
import { BEFORE_2212, BEFORE_2412, BEFORE_R3KQ, COEFFS } from '../src/model/assumptions';
import { START } from '../scripts/do-phuong-an-r3';

const cf = COEFFS as unknown as Record<string, { value: number }>;
function withOld<T>(v: Record<string, number>, f: () => T): T {
  const ids = Object.keys(v), keep = ids.map((id) => cf[id].value);
  ids.forEach((id) => { cf[id].value = v[id]; });
  try { return f(); } finally { ids.forEach((id, i) => { cf[id].value = keep[i]; }); }
}
export const truocR3KQ = <T>(f: () => T): T => withOld(BEFORE_R3KQ, f);
/** Đủ mẻ theo lịch, như Production interval tool của game (tool không tính những mẻ game bỏ khi tồn còn cao; mẻ làm thật: COEFFS.batchMadeRate, ASSUMPTIONS 71). */
export const duMeTheoLich = <T>(f: () => T): T => withOld({ batchMadeRate: 0 }, f);
const HAN_CU = { ...BEFORE_R3KQ, shelfLifeByCustomer: 0, shelfByStockR2: 0 };
export const truocHanDung = <T>(f: () => T): T => withOld(HAN_CU, f);
const LUAT_CU = { ...HAN_CU, adherenceOvertimeLaw: 0, slAdherenceLog: 0, slPerAdherence: 0.3 };
export const truocLuat = <T>(f: () => T): T => withOld(LUAT_CU, f);
export const truocDemMe = <T>(f: () => T): T => withOld({ ...LUAT_CU, mixerLotsVary: 0 }, f);
/** Dữ liệu với mốc Round 2 kiểu cũ: forecast khớp nhu cầu thật (bộ đang nhập Round 3) thay vì +5% đã nộp. Dùng cùng truocLuat / truocDemMe. */
export function mocCu(d: Round0Data): Round0Data {
  const a = d.slAnchorR2!, i = structuredClone(a.inputs);
  i.sales.forecastPct = { ...START.sales.forecastPct };
  return { ...d, slAnchorR2: { ...a, inputs: i } };
}
export const before2412 = <T>(f: () => T): T => withOld({ ...BEFORE_2412, ...BEFORE_R3KQ }, f);
export const before2212 = <T>(f: () => T): T => withOld({ ...BEFORE_2212, ...BEFORE_2412, ...BEFORE_R3KQ }, f);
