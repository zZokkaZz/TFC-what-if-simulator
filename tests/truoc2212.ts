// Chạy model với 4 hệ số TRƯỚC hiệu chỉnh 22/12/2026 (ASSUMPTIONS 63) rồi trả về giá trị trong file.
// Dùng cho các test cũ: ngưỡng giữ nguyên, đo đúng bản model mà chúng được viết ra; bản mặc định mới có test riêng (tests/hieu-chinh-2212.test.ts).
import { BEFORE_2212, COEFFS } from '../src/model/assumptions';

const cf = COEFFS as unknown as Record<string, { value: number }>;
export function before2212<T>(f: () => T): T {
  const ids = Object.keys(BEFORE_2212), keep = ids.map((id) => cf[id].value);
  ids.forEach((id) => { cf[id].value = (BEFORE_2212 as Record<string, number>)[id]; });
  try { return f(); } finally { ids.forEach((id, i) => { cf[id].value = keep[i]; }); }
}
