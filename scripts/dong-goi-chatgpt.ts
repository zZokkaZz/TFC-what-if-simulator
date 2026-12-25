/**
 * Đóng gói bộ chấm + bằng chứng + tài liệu cho ChatGPT kiểm chéo bộ 13 ô (vòng 4). Chạy: npx tsx scripts/dong-goi-chatgpt.ts <thư mục ra>.
 * Ba file .mjs tự chứa model và dữ liệu, chỉ cần Node. Ba file .csv là số thật của game để bên kia tự tính lại bằng cách của họ.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { buildSync } from 'esbuild';
import o0 from '../src/data/official/round0.json';
import o1 from '../src/data/official/round1_results.json';
import o2 from '../src/data/official/round2_results.json';
import t0 from '../src/data/round0.json';
import { luatDatKeHoach, VONG } from './quy-luat';

const out = process.argv[2];
if (!out) throw new Error('Thiếu thư mục ra');
mkdirSync(out, { recursive: true });
for (const [vao, ra] of [['cham-r3', 'cham-r3'], ['quy-luat', 'quy-luat'], ['mo-phong-cli', 'mo-phong']]) buildSync({ entryPoints: [`scripts/${vao}.ts`], bundle: true, platform: 'node', format: 'esm', outfile: `${out}/${ra}.mjs`, logLevel: 'warning' });

const csv = (f: string, dau: string[], dong: (string | number)[][]) => writeFileSync(`${out}/${f}`, [dau, ...dong].map((r) => r.join(',')).join('\n') + '\n');
// 90 ô khách × mã × vòng [game]
csv('o_khach_ma_vong.csv', ['vong', 'khach', 'ma', 'chot_don_gio', 'muc_hua', 'bat_uu_tien', 'dem_tuan', 'chu_ky_ngay', 'nhu_cau_tuan', 'phan_mua_trong_ma', 'phan_doanh_thu_cua_khach', 'hut_dong', 'hut_thung'], VONG.flatMap((v) => v.o.map((x) => {
  const k = v.khach.find((z) => z.ten === x.khach)!, d = (v.dem as Record<string, number[]>)[x.ma], T = v.o.filter((y) => y.ma === x.ma).reduce((s, y) => s + y.cau, 0), H = v.khach.reduce((s, y) => s + y.hopDong, 0);
  return [v.ten, x.khach, x.ma, k.chot, k.hua, v.uuTien ? 1 : 0, d?.[0] ?? '', d?.[1] ?? '', Math.round(x.cau), (x.cau / T).toFixed(4), (k.hopDong / H).toFixed(4), x.dong.toFixed(4), x.thung.toFixed(4)];
})));
// 4 vòng có số từng ngày: nhu cầu từng tuần và tồn cuối tuần (tuần nhu cầu) của 6 mã [game]
const A = (x: any) => ({ ton: (k: string) => x.daily.slice(-130).map((y: any) => y.fgWeeks[k]) as number[], cau: (k: string) => x.weekly.weeks.slice(-26).map((y: any) => y.demand[k]) as number[] });
const B = (x: any) => ({ ton: (k: string) => x.dailyStockWeeks.products[k].slice(-130) as number[], cau: (k: string) => x.weeklyDemand[k].slice(-26) as number[] });
csv('tuan_ma_vong.csv', ['vong', 'ma', 'tuan', 'nhu_cau', 'ton_cuoi_tuan_tinh_bang_tuan_nhu_cau'], ([['thử R0', A(t0)], ['chính thức R0', A(o0)], ['chính thức R1', B(o1)], ['chính thức R2', B(o2)]] as const).flatMap(([v, s]) => (o0 as any).products.flatMap((p: any) => {
  const c = s.cau(p.key), t = s.ton(p.key); return c.map((x, w) => [v, p.key, w + 1, x, t[5 * w + 4]]);
})));
// 42 ô mã × vòng của luật đạt kế hoạch [game]: giờ ca, giờ làm thêm + thuê ngoài, tích sẵn hàng của các nguyên liệu trong mã, đạt kế hoạch thật
csv('dat_ke_hoach.csv', ['vong', 'ma', 'gio_ca_moi_tuan', 'gio_lam_them_va_thue_ngoai', 'san_hang_nguyen_lieu', 'dat_ke_hoach'], luatDatKeHoach().o.map((x) => [x.vong, x.ma, x.ca, (x.them * x.ca).toFixed(2), x.san.toFixed(4), x.that.toFixed(4)]));
// Bộ 13 ô nhưng giữ 4 ca: lựa chọn an toàn, sinh từ bộ 13 ô để không bao giờ lệch nhau
const { 'ops.shifts': _, ...bonCa } = JSON.parse(readFileSync('notes/R3_chot_moi.json', 'utf8'));
const { 'sales.customers.Convi.serviceLevel': __, ...muoiHai } = JSON.parse(readFileSync('notes/R3_chot_moi.json', 'utf8')); // bộ 12 ô ChatGPT đề nghị ở vòng 4: Convi giữ 97%
for (const [ten, bo] of [['bo_4_ca', bonCa], ['bo_4_ca_97', { ...bonCa, 'sales.customers.SAVE.serviceLevel': 0.97 }], ['bo_12_o', muoiHai]] as const) writeFileSync(`${out}/${ten}.json`, JSON.stringify(bo, null, 1) + '\n');
for (const [from, to] of [
  ['notes/R3_vong4_tra_loi_chatgpt.md', '00_DOC_TRUOC_TRA_LOI_VONG_4.md'], ['notes/prompt_chatgpt_R3_vong4.md', '00_CAU_LENH.md'], ['notes/R3_quy_luat.md', '01_QUY_LUAT.md'], ['notes/R3_phieu_nhap_13_o.md', '02_PHIEU_13_O.md'], ['notes/R3_phieu_nhap.md', '03_PHIEU_9_O.md'],
  ['notes/BAT_DAU_CHAT_MOI_R3.md', '04_BAT_DAU.md'], ['notes/R3_official_doc_file.md', '05_R3_CAI_MOI.md'], ['ASSUMPTIONS.md', '06_ASSUMPTIONS.md'], ['MODEL_GUIDE.md', '07_MODEL_GUIDE.md'], ['notes/gemini_R2_tu_A_den_Z.md', '08_R2_TU_A_DEN_Z.md'],
  ['notes/R3_chot_cuoi.json', 'bo_9_o.json'], ['notes/R3_chot_moi.json', 'bo_13_o.json'],
]) copyFileSync(from, `${out}/${to}`);
// Mốc kiểm in trong câu lệnh phải đúng y số mà bộ chấm trong gói in ra; model đổi mà quên sửa câu lệnh thì dừng ở đây
const bo = ['bo_9_o.json', 'bo_4_ca.json', 'bo_13_o.json'];
for (const [file, ...lenh] of [['00_CAU_LENH.md', 'cham', ...bo], ['00_CAU_LENH.md', 'xacsuat', ...bo, 'lan=400', 'hat=1'], ['00_DOC_TRUOC_TRA_LOI_VONG_4.md', 'cham', 'bo_9_o.json', 'bo_4_ca.json', 'bo_4_ca_97.json', 'bo_12_o.json', 'bo_13_o.json']]) {
  const ra = execFileSync('node', ['cham-r3.mjs', ...lenh], { cwd: out, encoding: 'utf8' }).trimEnd();
  if (!readFileSync(`${out}/${file}`, 'utf8').includes(ra)) throw new Error(`Mốc kiểm của lệnh "${lenh.join(' ')}" trong ${file} đã cũ. Số đúng bây giờ:\n${ra}`);
}
console.log('Gói xong, mốc kiểm trong câu lệnh khớp bộ chấm.');
