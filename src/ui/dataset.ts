// Chọn bộ dữ liệu cho web: VÒNG CHÍNH THỨC (mặc định, người dùng chốt 02/12/2026) hoặc TRIAL (vòng thử, giữ để xem lại).
// Chọn bằng ?data=trial|official trên URL, hoặc nút trên thanh trên cùng (nhớ trong localStorage, tải lại trang).
// Mỗi bộ dữ liệu lưu riêng: bộ quyết định "một mình" (localStorage) và bản chung của nhóm (Firestore: mã đội + hậu tố).
import trialRaw from '../data/round0.json';
import officialRaw from '../data/official/round0.json';
import type { Round0Data, SkuKey } from '../data/types';

export type DatasetId = 'official' | 'trial';
const KEY = 'tfc-sim:dataset';

export function currentDataset(): DatasetId {
  try {
    const q = new URLSearchParams(location.search).get('data');
    if (q === 'trial' || q === 'official') return q;
    const s = localStorage.getItem(KEY);
    if (s === 'trial' || s === 'official') return s;
  } catch { /* bỏ qua */ }
  return 'official';
}

export const DATASET: DatasetId = currentDataset();
export const DATA = (DATASET === 'official' ? officialRaw : trialRaw) as unknown as Round0Data;
export const DATASET_LABEL: Record<DatasetId, string> = { official: 'Chính thức', trial: 'Trial' };

/** Đổi bộ dữ liệu: nhớ lựa chọn, bỏ ?data= trên URL, tải lại trang (model, bản chung, kịch bản đều theo bộ mới). */
export function switchDataset(id: DatasetId) {
  try { localStorage.setItem(KEY, id); } catch { /* bỏ qua */ }
  try {
    const u = new URL(location.href);
    u.searchParams.delete('data');
    location.href = u.toString();
  } catch { location.reload(); }
}

/** Hậu tố khóa lưu trên máy (localStorage) — trial giữ khóa cũ để không mất số đã lưu. */
export const storageSuffix = (id: DatasetId = DATASET) => (id === 'official' ? ':official' : '');

/** Mã đội trên Firestore: chính thức dùng mã + "-official" (đội nhập mã như cũ; bản chung trial và chính thức tách nhau). */
export const OFFICIAL_TEAM_SUFFIX = '-official';
export const teamPath = (team: string, id: DatasetId = DATASET) => (id === 'official' ? `${team}${OFFICIAL_TEAM_SUFFIX}` : team);

/**
 * Ô bị khóa ở round đang chơi — người dùng báo (game không cho đổi), KHÔNG đọc từ file.
 * 02/12/2026: Round 1 chính thức, máy trộn giữ Fruitmix MQ "như round trước".
 * 03/12/2026: dây chuyền đóng chai giữ Swiss Fill 1 (form Edit Line settings không có ô chọn máy).
 */
export const LOCKS: Partial<Record<'mixer' | 'bottlingLine', string>> = DATASET === 'official'
  ? {
    mixer: 'Round 1 chính thức: game không cho đổi máy trộn (người dùng báo 02/12/2026)',
    // 03/12/2026: đội kiểm màn hình Operations R1 (Claude in Chrome): form Edit Line settings chỉ có số ca, SMED, Increase speed — không có ô chọn dây chuyền
    bottlingLine: 'Round 1 chính thức: game không cho đổi dây chuyền đóng chai (đội kiểm màn hình Operations 03/12/2026: chỉ đổi được số ca, SMED, Increase speed)',
  }
  : {};

// ---------- Tên SKU hiển thị ----------
// Model dùng 6 khóa SKU cố định; vòng chính thức đặt tên thật trong meta.skuNames (vd khóa 'C-power 1L' = Fressie Orange/Mango+C 1L).
const SKU_KEYS: SkuKey[] = ['Orange 1L', 'C-power 1L', 'Mango 1L', 'Orange PET', 'C-power PET', 'Mango PET'];
const shortName = (full: string) => full.replace(/^Fressie\s+/i, '').replace(/\s+1 liter$/i, ' 1L');

/** Tên ngắn hiển thị của SKU (official: "Orange/Mango+C 1L"; trial: giữ khóa). */
export function skuLabel(key: string, data: Round0Data = DATA): string {
  const full = data.meta.skuNames?.[key as SkuKey];
  return full ? shortName(full) : key;
}

const SKU_RE = new RegExp(`(?<![\\w/+-])(${SKU_KEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\w])`, 'g');
/** Thay khóa SKU trong một câu chữ (cảnh báo, ghi chú của model) bằng tên thật — 1 lượt, không thay chồng. */
export function withSkuNames(text: string, data: Round0Data = DATA): string {
  if (!data.meta.skuNames) return text;
  return text.replace(SKU_RE, (k) => skuLabel(k, data));
}
