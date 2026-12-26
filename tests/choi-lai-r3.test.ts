// Mổ xẻ Round 3 (26/12/2026, ASSUMPTIONS 78): hạn dùng riêng từng khách được game xác nhận, phần hụt CỘNG THÊM của khách đòi tươi nhất,
// và bảng "chơi lại Round 3" (scripts/choi-lai-r3.ts, scripts/kiem-thang.ts). Số game đọc từ JSON đã so từng ô với Excel.
import { describe, expect, it } from 'vitest';
import r1 from '../src/data/official/round1_results.json';
import r2 from '../src/data/official/round2_results.json';
import r3 from '../src/data/official/round3_results.json';
import { SKUS } from '../src/model/sales';
import { simulate } from '../src/model/simulate';
import { applyVmi } from '../src/model/round3';
import { cham } from '../scripts/cham-r3';
import { build } from '../scripts/bo-cong-cu-r3';
import { d, START, withC } from '../scripts/do-phuong-an-r3';
import { hut, LAN } from '../scripts/do-nhay-r2';
import { doiCua, ghep, thangSku } from '../scripts/kiem-thang';
import { chuoi, hua, khoNhaR3, LAI, NOP, nguoiKhoNha } from '../scripts/choi-lai-r3';

const tuoi = (q: { customerProducts: unknown[] }, c: string, s: string) => (q.customerProducts as { customer: string; sku: string; attainedShelfLife: number }[]).find((x) => x.customer === c && x.sku === s)!.attainedShelfLife;

describe('game xác nhận: mỗi khách một giới hạn hạn dùng', () => {
  it('chai PET: hứa bằng nhau thì hàng của Super không tươi hơn SAVE (R1, R2); hứa 76 / 68 thì tươi hơn ở cả ba mã (R3)', () => {
    for (const s of ['Orange PET', 'C-power PET', 'Mango PET']) {
      expect(tuoi(r1, 'Super', s) - tuoi(r1, 'SAVE', s), `R1 ${s}`).toBeLessThan(0);
      expect(tuoi(r2, 'Super', s) - tuoi(r2, 'SAVE', s), `R2 ${s}`).toBeLessThan(0);
      expect(tuoi(r3, 'Super', s) - tuoi(r3, 'SAVE', s), `R3 ${s}`).toBeGreaterThan(0.005);
    }
  });
});

describe('phần hụt cộng thêm của khách đòi hàng tươi nhất (COEFFS.shelfOwnByStock)', () => {
  it('ba khách hứa bằng nhau: bật hay tắt ra cùng một số', () => {
    for (const x of [0.68, 0.72, 0.8]) {
      const i = structuredClone(START); for (const c of Object.values(i.sales.customers)) c.shelfLife = x;
      const a = simulate(i, d).finance.roi; let b = 0; withC({ shelfOwnByStock: 0 }, () => { b = simulate(i, d).finance.roi; });
      expect(b).toBe(a);
    }
  });
  it('chạy lại một ô của bảng ra đúng số đã ghi', () => {
    const t = d.slAnchorR2!.sens.sku['C-power PET'].shelfOwnBy!, a = t.ss.indexOf(3), b = t.interval.indexOf(10), z = t.level.indexOf(0.85), o = { ss: 3, ngay: 10 };
    const x = (hut('C-power PET', { ...o, shelfRieng: { Super: 0.85 } }, LAN).Super - hut('C-power PET', o, LAN).Super) / hut('C-power PET', {}, LAN).Super;
    expect(Math.round(x * 1e4) / 1e4).toBe(t.them.Super[a][b][z]);
  });
  it('mô phỏng thẳng cả bộ quyết định và công thức web đồng ý về mức LỜI THÊM khi hứa lệch mạnh, tới Super 85%', () => {
    const lan = 40, nha = chuoi()[1][1], bo = [nha, { ...nha, 'sales.customers.Super.shelfLife': 0.82, 'sales.customers.Convi.shelfLife': 0.68, 'sales.customers.SAVE.shelfLife': 0.66 }, { ...nha, 'sales.customers.Super.shelfLife': 0.85, 'sales.customers.Convi.shelfLife': 0.68, 'sales.customers.SAVE.shelfLife': 0.66 }].map((p) => build(p));
    const goc = Object.fromEntries(SKUS.map((s) => [s, thangSku(s, {}, lan)])), kq = bo.map((i) => ghep(i, Object.fromEntries(SKUS.map((s) => [s, thangSku(s, doiCua(applyVmi(i, d), s).o, lan)])), goc));
    for (const j of [1, 2]) expect(Math.abs((kq[j].roiWeb - kq[0].roiWeb) - (kq[j].roiThang - kq[0].roiThang)) * 100, `bộ ${j}`).toBeLessThan(0.3);
    expect(kq[2].web.Super).toBeLessThan(kq[0].web.Super - 0.01); // hứa 85% phải mất hơn 1 điểm mức giao của Super
  }, 30000);
});

describe('chơi lại Round 3', () => {
  const c = chuoi();
  it('chuỗi việc kết thúc đúng ở notes/R3_choi_lai.json', () => { expect(c.at(-1)![1]).toEqual(LAI); expect(c[0][1]).toEqual(NOP); });
  it('giữ kho nhà hơn bộ đã nộp; cả chuỗi hơn ít nhất 1,2 điểm ở trung bình và ở tình huống xấu nhất', () => {
    const [n, nha, , , , , , cuoi] = c.map(([, p]) => cham(p));
    expect(nha.tb - n.tb).toBeGreaterThan(0.3); expect(nha.xau - n.xau).toBeGreaterThan(0.3);
    expect(cuoi.tb - n.tb).toBeGreaterThan(1.2); expect(cuoi.xau - n.xau).toBeGreaterThan(1.2);
  });
  it('kho nhà theo đường tồn thật Round 3 rẻ hơn hóa đơn thuê thật ít nhất €18.000 ở 1.250–1.425 chỗ', () => {
    const bill = r3.finance.filter((x) => /^Outsourcing (pallet locations|handling)$/.test(x.label)).reduce((s, x) => s + (x.r3 ?? 0), 0);
    expect(bill).toBe(263394);
    for (const v of [1, 2] as const) { expect(nguoiKhoNha(v, 3)).toBeLessThan(Math.min(nguoiKhoNha(v, 2), nguoiKhoNha(v, 4))); for (const cho of [1250, 1300, 1350, 1425]) expect(bill - khoNhaR3(cho) - nguoiKhoNha(v, 3), `${cho} R${v}`).toBeGreaterThan(18000); }
  });
  it('đặt mức giao thật vào công thức thưởng phạt của web: khớp game trong €500 mỗi khách; SAVE hứa 97% thu hơn 96%', () => {
    const that: Record<string, number> = { Super: 6420, Convi: 9876, SAVE: 50536 }, h: Record<string, number> = { Super: 0.96, Convi: 0.98, SAVE: 0.96 };
    for (const k of Object.keys(that)) { expect(r3.finance.some((x) => x.label === k && x.r3 === that[k]), `${k} trong sheet`).toBe(true); expect(Math.abs(hua(k, h[k]).thuongPhat - that[k]), k).toBeLessThan(500); }
    const t = (m: number) => { const x = hua('SAVE', m); return x.hopDong + x.thuongPhat; }; expect(t(0.97) - t(0.96)).toBeGreaterThan(15000); expect(t(0.99)).toBeLessThan(t(0.96));
  });
});
