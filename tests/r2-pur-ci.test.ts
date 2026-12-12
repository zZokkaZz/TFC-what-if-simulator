// Bảng CI NCC Round 2 (R2_Pur_negotiate): model (src/model/ciLookup.ts purCiFromTable) phải ra ĐÚNG CI game sau Calculate,
// cả từng ô đổi lẫn 21 tổ hợp, kể cả reliability 100% (CI ≈ 3) — Antigravity R2 #2 (12/12): trước đó build chỉ đọc bảng R1 →
// "Tight 100%" ra 0,98 thay vì 3,02 (ROI ảo +7 điểm). Đọc thẳng Excel.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import off from '../src/data/official/round0.json';
import type { ComponentKey, Round0Data } from '../src/data/types';
import type { PurchasingTerms } from '../src/model/types';
import { purCiFromTable } from '../src/model/ciLookup';
import { defaultTerms, listingTerms } from '../src/model/purchasing';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const wb = XLSX.readFile('data/official/TFC_Official_R2.xlsx');
type Cell = string | number | boolean | null;
const rows = (name: string): Cell[][] => XLSX.utils.sheet_to_json<Cell[]>(wb.Sheets[name], { header: 1, raw: true, defval: null, blankrows: false });
const str = (v: unknown) => String(v ?? '').normalize('NFC').replace(/\s+/g, ' ').trim();
const d = off as unknown as Round0Data;
const COMP: Record<string, ComponentKey> = { Pack: 'Pack', PET: 'PET', Orange: 'Orange', Mango: 'Mango', 'Vitamin C': 'Vitamin C' };

// Gốc R2: NCC đang dùng = R2_Pur_decisions; NCC khác = niêm yết R2
const dec = rows('R2_Pur_decisions');
const h = dec.findIndex((r) => str(r[0]) === 'Nguyên liệu');
const col = (re: RegExp) => dec[h].findIndex((x) => re.test(str(x)));
const cur: Record<string, PurchasingTerms> = {};
for (const r of dec.slice(h + 1)) {
  const c = COMP[str(r[0])]; if (!c) continue;
  const rel = Number(r[col(/^Agreed delivery reliability/)]);
  cur[str(r[col(/^NCC$/)])] = {
    transport: str(r[col(/^Transport mode$/)]), tradeUnit: str(r[col(/^Trade unit$/)]), quality: str(r[col(/^Quality$/)]) as PurchasingTerms['quality'],
    deliveryWindow: str(r[col(/^Delivery window$/)]), paymentTermWeeks: Number(r[col(/^Payment term/)]), agreedReliability: rel > 1 ? rel / 100 : rel,
    ciGame: null, reliabilityActual: null, rejectionActual: null,
  };
}
const neg = rows('R2_Pur_negotiate').filter((r) => COMP[str(r[0])] && typeof r[3] === 'number');
const base = (c: ComponentKey, sup: string, level: number) => (level === 1 ? cur[sup] : listingTerms(d, c, sup));

/** Áp các ô đổi ghi trong cột "Tổ hợp" (1 ô hoặc TỔ HỢP nhiều ô). */
function apply(t: PurchasingTerms, text: string): PurchasingTerms {
  const x = { ...t };
  let s = text.replace(/^\(thêm\)\s*/, '').replace(/\s*\(trùng gốc\)$/, '');
  if (/^gốc/.test(s)) return x;
  let m: RegExpMatchArray | null;
  if ((m = s.match(/mọi điều khoản như hợp đồng hiện tại \((\w+), payment (\d+), (\w+), (\d+)%, (.+)\)$/))) {
    return { ...x, quality: m[1] as PurchasingTerms['quality'], paymentTermWeeks: Number(m[2]), tradeUnit: m[3], agreedReliability: Number(m[4]) / 100, deliveryWindow: m[5] };
  }
  s = s.replace(/^TỔ HỢP:\s*/, '');
  for (const part of s.split(' + ')) {
    if ((m = part.match(/^Quality:? (High|Middle|Poor)$/))) x.quality = m[1] as PurchasingTerms['quality'];
    else if ((m = part.match(/^Trade unit(?: như hợp đồng hiện tại)?:? (.+)$/))) x.tradeUnit = m[1];
    else if ((m = part.match(/^Delivery window(?: như hợp đồng hiện tại)?:? (.+)$/))) x.deliveryWindow = m[1];
    else if ((m = part.match(/^Payment term:? (\d+)$/))) x.paymentTermWeeks = Number(m[1]);
    else if ((m = part.match(/^Agreed delivery reliability:? (\d+)%/))) x.agreedReliability = Number(m[1]) / 100;
    else if ((m = part.match(/^Transport mode:? (Truck|Boat)$/))) x.transport = m[1];
    else throw new Error(`không hiểu "${part}" trong "${text}"`);
  }
  return x;
}

describe('CI NCC Round 2: model = game sau Calculate (R2_Pur_negotiate)', () => {
  const cases = neg.map((r) => ({ c: COMP[str(r[0])], sup: str(r[1]), text: str(r[2]), ci: Number(r[3]), level: Number(r[7]) === 2 ? 2 : 1 }));
  it('đọc đủ: > 250 dòng có số, 22 NCC', () => {
    expect(cases.length).toBeGreaterThan(250);
    expect(new Set(cases.map((x) => x.sup)).size).toBe(22);
  });
  it('mọi dòng (từng ô + tổ hợp, cả reliability 100%): lệch ≤ 0,0006', () => {
    const bad: string[] = [];
    let n = 0;
    for (const x of cases) {
      const t = apply(base(x.c, x.sup, x.level), x.text);
      const m = purCiFromTable(x.c, x.sup, t, defaultTerms(d, x.c, x.sup), d);
      if (m === null || Math.abs(m - x.ci) > 0.0006) bad.push(`${x.sup} | ${x.text}: game ${x.ci} vs model ${m === null ? 'null (ước lượng)' : m.toFixed(4)}`);
      n++;
    }
    // 7 tổ hợp "mọi điều khoản như hợp đồng hiện tại" (NCC khác): 5 có mức reliability CHƯA đo riêng (L'asco 90%, Merk Pak / Rapid Pack 87%,
    // Domanga / Mr. Mango 98%) → model trả null = dùng ước lượng (không ngoại suy, đúng thiết kế); 2 có reliability nội suy giữa 2 mức đo
    // (AA Packs 87%, Pété 93%) → lệch 0,0010 (đường CI theo reliability cong — mentor: 3 đoạn bậc hai — nội suy thẳng thấp hơn 0,001).
    const known = /^(L'asco|Merk Pak|Rapid Pack|Domanga|Mr\. Mango) \| .*như hợp đồng hiện tại.*model null/;
    const interp = /^(AA Packs|Pété) \| .*như hợp đồng hiện tại.*game ([\d.]+) vs model ([\d.]+)$/;
    for (const b of bad) {
      const m = b.match(interp);
      if (m) expect(Math.abs(Number(m[2]) - Number(m[3])), b).toBeLessThanOrEqual(0.0011);
    }
    expect(bad.filter((b) => !known.test(b) && !interp.test(b)), bad.join('\n')).toEqual([]);
    expect(bad.length).toBe(7);
    expect(n).toBe(cases.length);
  });
  it('reliability 100% → CI ≈ 3 như game; 99% vẫn ≈ 1 (không nội suy qua bước nhảy)', () => {
    const t = cur['Tight'];
    const at = (rel: number) => purCiFromTable('Pack', 'Tight', { ...t, agreedReliability: rel }, defaultTerms(d, 'Pack', 'Tight'), d)!;
    expect(at(1)).toBeCloseTo(3.0202, 3);
    expect(at(0.99)).toBeCloseTo(1.0122, 3);
    // giữa 99% và 100% không có số game (game nhận % nguyên) → null (dùng ước lượng), KHÔNG nội suy lên ~2
    expect(purCiFromTable('Pack', 'Tight', { ...t, agreedReliability: 0.995 }, defaultTerms(d, 'Pack', 'Tight'), d)).toBeNull();
  });
});
