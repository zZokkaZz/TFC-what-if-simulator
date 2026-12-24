// Quy luật rút từ 6 vòng thật (scripts/quy-luat.ts, notes/R3_quy_luat.md). Khóa lại để tài liệu và quyết định Round 3 không nói quá số liệu.
import { describe, expect, it } from 'vitest';
import o1j from '../src/data/official/round1_results.json';
import o2j from '../src/data/official/round2_results.json';
import { COEFFS } from '../src/model/assumptions';
import { catDem, dauVetUuTien, doiGioChot, hoiQuyGioChot, khachChotMuon, lapLai, ngayTinhPhi, taiVaKeHoach, VONG } from '../scripts/quy-luat';

describe('sáu vòng đọc đúng số game', () => {
  it('đủ 6 vòng, mỗi vòng 3 khách và 15 ô khách × mã; ROI và mức giao đúng file kết quả', () => {
    expect(VONG.map((v) => v.ten)).toEqual(['thử R0', 'thử R1', 'thử R2', 'chính thức R0', 'chính thức R1', 'chính thức R2']);
    for (const v of VONG) { expect(v.khach.length, v.ten).toBe(3); expect(v.o.length, v.ten).toBe(15); expect(v.khach.every((k) => [12, 14, 17, 20].includes(k.chot) && k.hua >= 0.9 && k.hopDong > 0), v.ten).toBe(true); }
    for (const [t, o] of [['chính thức R1', o1j], ['chính thức R2', o2j]] as const) {
      const v = VONG.find((x) => x.ten === t)!, g = o as any;
      expect(v.roi).toBe(g.ranking.roi);
      for (const k of v.khach) { expect(k.giao).toBe(g.customers[k.ten].slOrderLines); expect(k.thuongPhat).toBe(g.customers[k.ten].bonus); }
    }
  });
});

describe('chốt đơn muộn làm mất điểm giao', () => {
  it('vòng nào chỉ có một khách chốt 20.00 thì khách đó bị giao kém nhất: 5 trên 5 vòng', () => {
    const x = khachChotMuon(); expect(x.length).toBe(5); expect(x.every((y) => y.kemNhat && y.kem > 0.01)).toBe(true);
  });
  it('vòng thử: đổi 12.00 → 20.00 mất 1,5–2,8 điểm, 17.00 → 20.00 mất ít hơn; web dùng 1,95 điểm nằm trong khoảng đó', () => {
    const [lm, dom] = doiGioChot(); expect([lm.tu, lm.den, dom.tu, dom.den]).toEqual([17, 20, 12, 20]);
    expect(dom.diem).toBeLessThan(-1.5); expect(dom.diem).toBeGreaterThan(-2.8); expect(lm.diem).toBeLessThan(-0.5); expect(lm.diem).toBeGreaterThan(dom.diem);
  });
  it('hồi quy 90 ô: 20.00 kém 12.00 hơn 4 lần sai số; hệ số web nằm trong ±1 sai số', () => {
    const q = hoiQuyGioChot(); expect(q.n).toBe(90);
    expect(q.chot20[0] / q.chot20[1]).toBeLessThan(-4); expect(q.moiGio[0] / q.moiGio[1]).toBeLessThan(-4);
    expect(Math.abs(q.chot20[0] + COEFFS.lateLines20.value * 100)).toBeLessThan(q.chot20[1]); expect(Math.abs(q.chot17[0] + COEFFS.lateLines17.value * 100)).toBeLessThan(q.chot17[1]);
  });
});

describe('luật ưu tiên khách có tác dụng thật', () => {
  it('vòng bật ưu tiên: khách số 1 hụt ít dòng hơn trên cùng lượng thùng thiếu; vòng chia đều thì không', () => {
    const u = dauVetUuTien(), g = (re: RegExp) => u.nhom.find((x) => re.test(x.nhom))!;
    expect(g(/Food/).tb).toBeLessThan(-0.1); expect(g(/Food/).tb).toBeLessThan(g(/LAND/).tb); expect(g(/LAND/).tb).toBeLessThan(g(/Dominick/).tb);
    expect(Math.abs(g(/SAVE/).tb)).toBeLessThan(0.06); expect(u.t).toBeLessThan(-2.5);
  });
});

describe('các quy luật còn lại', () => {
  it('phí "mỗi pallet mỗi ngày" tính 130 ngày: cả 12 số tràn kho đều chứa 130 (± 1 ngày) trong khoảng làm tròn, không số nào chỉ khớp 182', () => {
    const x = ngayTinhPhi(); expect(x.length).toBe(12); expect(COEFFS.outsourceFgDays.value).toBe(130);
    for (const y of x) { expect(y.tu, `${y.vong} ${y.kho}`).toBeLessThan(131); expect(y.den, `${y.vong} ${y.kho}`).toBeGreaterThan(129); }
    expect(x.filter((y) => y.tu > 131 || y.den > 182).length).toBeLessThanOrEqual(1); // riêng kho TP vòng thử R0: tràn 0,1% nên khoảng làm tròn rất rộng
  });
  it('tải dây chuyền càng cao, kế hoạch càng vỡ (đúng thứ tự cả 6 vòng)', () => {
    const x = taiVaKeHoach(); for (let i = 1; i < x.length; i++) expect(x[i].dat, x[i].vong).toBeGreaterThan(x[i - 1].dat);
  });
  it('Round 2 cắt đệm 4 mã nhỏ thì cả 4 mã đều hụt thêm', () => {
    const x = catDem().filter((y) => y.den[0] < y.tu[0]); expect(x.map((y) => y.ma).sort()).toEqual(['C-power 1L', 'C-power PET', 'Mango 1L', 'Mango PET']);
    for (const y of x) expect(y.hutR2, y.ma).toBeGreaterThan(y.hutR1);
  });
  it('cả hai game: Round 1 giao tốt và được thưởng, Round 2 giao tụt và bị phạt', () => {
    for (const x of lapLai()) { expect(x.giao[1]).toBeGreaterThan(x.giao[2]); expect(x.tien[1]).toBeGreaterThan(0); expect(x.tien[2]).toBeLessThan(0); }
  });
});
