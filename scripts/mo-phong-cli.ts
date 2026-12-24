/**
 * Chạy mô phỏng từng ngày cho MỘT mã thành phẩm, so với chính bộ Round 2 (để AI khác kiểm chéo phần độ nhạy mà web dùng).
 *   npx tsx scripts/mo-phong-cli.ts "Mango 1L" ss=3 ngay=10 uuTien=SAVE,Convi,Super horizon.Convi=Long [frozen=2] [shelf=0.7] [lan=200]
 * Đóng gói: scripts/dong-goi-chatgpt.ts → mo-phong.mjs. Mọi số in ra là ƯỚC LƯỢNG; đọc tỷ lệ "so Round 2", đừng đọc số tuyệt đối.
 */
import type { SkuKey } from '../src/data/types';
import { SKUS } from '../src/model/sales';
import { kichBan, type Doi } from './do-nhay-r2';
import { MO_HINH, moPhong } from './mo-phong-ngay';

const [sku, ...rest] = process.argv.slice(2), opt: Record<string, string> = Object.fromEntries(rest.map((x) => x.split('=')));
if (!SKUS.includes(sku as SkuKey)) console.log(`Cách dùng: node mo-phong.mjs "<mã>" ss=<tuần> ngay=<ngày> uuTien=A,B,C horizon.<khách>=Short|Middle|Long frozen=<tuần> shelf=<0–1> lan=<số lần>\nMã: ${SKUS.join(' · ')}`);
else {
  const hz = Object.fromEntries(Object.entries(opt).filter(([k]) => k.startsWith('horizon.')).map(([k, v]) => [k.slice(8), v])), so = (k: string) => (opt[k] === undefined ? undefined : Number(opt[k]));
  const doi: Doi = { ss: so('ss'), ngay: so('ngay'), frozen: so('frozen'), shelf: so('shelf'), uuTien: opt.uuTien?.split(','), horizon: Object.keys(hz).length ? hz : undefined };
  const lan = Number(opt.lan ?? 200), a = kichBan(sku as SkuKey), b = kichBan(sku as SkuKey, doi), ra = MO_HINH.map((m) => [moPhong(a, m.p, m.don, lan), moPhong(b, m.p, m.don, lan)]);
  const tb = (f: (i: number) => number) => ra.reduce((s, _, i) => s + f(i), 0) / ra.length, tl = (x: number[]) => `${Math.min(...x).toFixed(2)}–${Math.max(...x).toFixed(2)}`;
  console.log(`${sku}: Round 2 = ${a.ss} tuần / ${a.ngay} ngày / frozen ${a.frozen}; thử = ${b.ss} / ${b.ngay} / ${b.frozen}${doi.uuTien ? ` / ưu tiên ${doi.uuTien.join(' > ')}` : ''}. 10 biến thể × ${lan} lần 26 tuần.`);
  for (const k of a.khach) console.log(`  ${k.ten.padEnd(6)} hụt dòng ${(tb((i) => ra[i][0].hutDong[k.ten]) * 100).toFixed(2)}% → ${(tb((i) => ra[i][1].hutDong[k.ten]) * 100).toFixed(2)}% | tỷ lệ so Round 2: ${(tb((i) => ra[i][1].hutDong[k.ten]) / tb((i) => ra[i][0].hutDong[k.ten])).toFixed(2)} (các biến thể ${tl(ra.map(([x, y]) => y.hutDong[k.ten] / x.hutDong[k.ten]))})`);
  console.log(`  tồn TB ${tb((i) => ra[i][0].tonTuan).toFixed(2)} → ${tb((i) => ra[i][1].tonTuan).toFixed(2)} tuần | hủy ${(tb((i) => ra[i][0].huy) * 100).toFixed(1)} → ${(tb((i) => ra[i][1].huy) * 100).toFixed(1)}% sản lượng`);
}
