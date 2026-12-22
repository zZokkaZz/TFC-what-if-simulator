/**
 * Dựng báo cáo Round 2: notes/bao_cao_R2.html (slide, tự chứa) và notes/gemini_R2_tu_A_den_Z.md (đưa cho Gemini).
 * Số game đọc từ src/data/official/*.json; số model chạy trực tiếp; lời văn ở scripts/bao-cao-r2/.
 *   npx tsx scripts/bao-cao-r2.ts
 */
import { writeFileSync } from 'node:fs';
const { dungHtml } = await import('./bao-cao-r2/html');
writeFileSync('notes/bao_cao_R2.html', dungHtml());
const { dungMd } = await import('./bao-cao-r2/md');
writeFileSync('notes/gemini_R2_tu_A_den_Z.md', dungMd());
console.log('ok');
