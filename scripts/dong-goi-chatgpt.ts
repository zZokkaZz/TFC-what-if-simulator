/** Đóng gói model + tài liệu cho ChatGPT dò phương án R3. Chạy: npx tsx scripts/dong-goi-chatgpt.ts <thư mục ra>. */
import { copyFileSync, mkdirSync } from 'node:fs';
import { buildSync } from 'esbuild';

const out = process.argv[2];
if (!out) throw new Error('Thiếu thư mục ra');
mkdirSync(out, { recursive: true });
buildSync({ entryPoints: ['scripts/bo-cong-cu-r3.ts'], bundle: true, platform: 'node', format: 'esm', outfile: `${out}/tfc-r3.mjs`, logLevel: 'warning' });
for (const [from, to] of [
  ['notes/prompt_chatgpt_R3.md', '00_CAU_LENH.md'], ['notes/BAT_DAU_CHAT_MOI_R3.md', '01_BAT_DAU.md'], ['notes/R3_official_doc_file.md', '02_R3_CAI_MOI.md'],
  ['notes/R3_do_phuong_an.md', '03_R3_DO_LAN_DAU.md'], ['notes/R3_bai_hoc_tu_R2.md', '04_BAI_HOC_R2.md'], ['MODEL_GUIDE.md', '05_MODEL_GUIDE.md'],
  ['notes/gemini_R2_tu_A_den_Z.md', '06_R2_TU_A_DEN_Z.md'], ['ASSUMPTIONS.md', '07_ASSUMPTIONS.md'], ['notes/R3_pa_loi_chung.json', 'pa_loi_chung.json'],
]) copyFileSync(from, `${out}/${to}`);
