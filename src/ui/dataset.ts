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
 * Lịch sử: Round 1 chính thức khóa máy trộn (Fruitmix MQ, người dùng báo 02/12/2026) và dây chuyền (Swiss Fill 1, đội kiểm 03/12/2026).
 * 11/12/2026: ROUND 2 chính thức MỞ cả hai (data/official/TFC_Official_R2.xlsx, R2_Ops_decisions: "MỚI MỞ ở Round 2"; Info Center:
 * "There are no additional costs for switching bottling lines"; thư Mixers and bottling lines: không phí mua / bán khi đổi).
 */
export const LOCKS: Partial<Record<'mixer' | 'bottlingLine', string>> = {};

/**
 * Ghi chú khi đổi máy ở vòng chính thức Round 2: model có MỘT dây chuyền và MỘT máy trộn cho cả 6 SKU, nên chọn máy khác ở đây
 * = trong game: Select máy mới, gán cả 6 SKU sang máy đó, Discard máy cũ. Dùng 2–3 máy cùng lúc: model CHƯA có (xem tab Round 2).
 */
export const MACHINE_NOTE: Partial<Record<'mixer' | 'bottlingLine', string>> = DATASET === 'official'
  ? {
    mixer: 'Round 2 mở: không phí đổi (thư Mixers and bottling lines). Model: 1 máy trộn cho cả 6 SKU = Select máy mới, gán cả 6 SKU, Discard máy cũ. Dùng 2–3 máy trộn: chưa mô hình',
    bottlingLine: 'Round 2 mở: không phí đổi (Info Center). Model: 1 dây chuyền cho cả 6 SKU = Select dây chuyền mới, gán cả 6 SKU, Discard Swiss Fill 1. Chạy 2–3 dây chuyền: chưa mô hình',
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
