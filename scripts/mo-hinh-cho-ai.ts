/**
 * CỬA VÀO MODEL THÔ cho AI khác (ChatGPT, Codex…): nhập được MỌI ô của game, kể cả ô bộ chấm không cho đổi
 * (bỏ mã, dual sourcing, thêm dây chuyền / máy trộn, frozen…), và chơi lại Round 1, Round 2 đã nộp để tìm chỗ model tính sai.
 * Chỉ gom lại cho dễ gọi, KHÔNG thêm công thức. Gói cùng dữ liệu thành một file .mjs, chạy bằng Node, không cần cài gì.
 */
import { d, START, withC } from './do-phuong-an-r3';
import type { Inputs, Results } from '../src/model/types';
import { simulate } from '../src/model/simulate';

export { build, current, DIEU_KHOAN, DOM, EXTRA } from './bo-cong-cu-r3';
export { cham, chamInputs, SCEN } from './cham-r3';
export { ASSUMPTIONS, COEFFS } from '../src/model/assumptions';
export { baselineInputs } from '../src/model/simulate';
export { catMgmtCells } from '../src/model/sales';
export { listingTerms } from '../src/model/purchasing';
export { simulate, withC };
/** Dữ liệu gốc Round 0 mà model neo vào (máy, nhà cung cấp, định mức, bảng Contract index…). */
export const duLieu = d;
/** Bộ Round 3 đang nhập trong game (= bộ đã nộp ở Round 2). Mỗi lần gọi ra một bản riêng, sửa thoải mái. */
export function boDangNhap(): Inputs { const i = structuredClone(START); for (const t of Object.values(i.sales.customers)) t.ciGame = null; return i; }
export const chay = (i: Inputs): Results => simulate(i, d);
/** Mọi dòng tiền của một kết quả: [nhóm, dòng, €]. */
export const dongTien = (r: Results) => r.finance.rows.filter((x) => !x.isTotal).map((x) => [x.group, x.label, x.value] as const);
/** Các dòng tiền khác nhau từ `tu` euro trở lên giữa hai kết quả: [dòng, trước, sau, chênh]. */
export function khac(a: Results, b: Results, tu = 500) {
  const g = (r: Results) => dongTien(r).reduce((m, [, l, v]) => m.set(l, (m.get(l) ?? 0) + v), new Map<string, number>()), x = g(a), y = g(b);
  return [...new Set([...x.keys(), ...y.keys()])].map((l) => [l, Math.round(x.get(l) ?? 0), Math.round(y.get(l) ?? 0), Math.round((y.get(l) ?? 0) - (x.get(l) ?? 0))] as const).filter((z) => Math.abs(z[3]) >= tu).sort((p, q) => Math.abs(q[3]) - Math.abs(p[3]));
}
