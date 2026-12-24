// Quy luật rút từ 6 vòng thật (scripts/quy-luat.ts, notes/R3_quy_luat.md). Khóa lại để tài liệu và quyết định Round 3 không nói quá số liệu.
import { describe, expect, it } from 'vitest';
import o1j from '../src/data/official/round1_results.json';
import o2j from '../src/data/official/round2_results.json';
import { COEFFS } from '../src/model/assumptions';
import { catDem, dauVetUuTien, doiGioChot, duongGia, hoiQuyGioChot, khachChotMuon, lapLai, loaiTheoQuality, meTron, ngayTinhPhi, taiVaKeHoach, traTienHangLoai, VONG, treLich } from '../scripts/quy-luat';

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

describe('xưởng phản ứng chậm: sau một tuần đơn cao, tuần 4–6 mới có hàng bù', () => {
  it('24 chuỗi mã × vòng: tuần 1–3 gần như không bù, tuần 4–6 bù hơn nửa phần, hoán vị p < 0,02', () => {
    const x = treLich(); expect(x.chuoi).toBe(24); expect(x.bu.length).toBe(9);
    expect(Math.abs(x.tuan1den3)).toBeLessThan(0.3); expect(x.tuan4den6).toBeGreaterThan(0.45); expect(x.tuan4den6).toBeLessThan(0.8); expect(x.p).toBeLessThan(0.02);
    expect(Math.max(...x.bu)).toBe(x.bu[4]); // tuần bù mạnh nhất = 3 tuần đóng băng + 1
  });
});

describe('ba luật tiền tìm thêm 24/12', () => {
  it('hàng bị loại vẫn phải trả tiền: 15/15 dòng chính thức có lượng mua = nhu cầu ÷ (1 − loại) và tiền = giá × lượng mua (lệch < 0,5%)', () => {
    const x = traTienHangLoai(); expect(x.length).toBe(15);
    for (const y of x) { expect(Math.abs(y.mua / y.mongDoi - 1), `${y.vong} ${y.nl}`).toBeLessThan(0.005); expect(Math.abs(y.tien - 1), `${y.vong} ${y.nl}`).toBeLessThan(0.005); }
  });
  it('quality thấp hơn thì hàng loại nhiều hơn ở mọi nguyên liệu có số', () => {
    const x = loaiTheoQuality(); expect(x.map((y) => y.nl).sort()).toEqual(['Mango', 'Orange', 'PET', 'Pack', 'Vitamin C']);
    for (const y of x) { const v = [y.High, y.Middle, y.Poor].filter((q) => q).map((q) => q!.tb); for (let i = 1; i < v.length; i++) expect(v[i], y.nl).toBeGreaterThan(v[i - 1]); }
    expect(x.reduce((s, y) => s + (y.High?.n ?? 0) + (y.Middle?.n ?? 0) + (y.Poor?.n ?? 0), 0)).toBe(28);
  });
  it('số mẻ trộn: cỡ lô dao động khớp cả 6 vòng (dưới 0,3%), chia đều lệch tới hơn 2%', () => {
    const x = meTron(); expect(x.map((y) => y.vong)).toEqual(VONG.map((v) => v.ten));
    for (const y of x) expect(Math.abs(y.daoDong), y.vong).toBeLessThan(0.003);
    expect(Math.max(...x.map((y) => Math.abs(y.deu)))).toBeGreaterThan(0.02);
  });
  it('giá nhà cung cấp: hạ reliability càng sâu càng rẻ, tới sàn 10 điểm dưới niêm yết thì đứng', () => {
    const x = duongGia(), g = (l: number) => x.find((y) => Math.abs(y.lech - l) < 1e-9)!.doi; expect(x.every((y) => Number.isFinite(y.doi))).toBe(true);
    for (let i = 1; i < x.length; i++) expect(x[i].doi).toBeGreaterThanOrEqual(x[i - 1].doi - 1e-9);
    expect(g(-0.12)).toBeCloseTo(g(-0.1), 9); expect(g(-0.1)).toBeCloseTo(-0.05, 4); expect(g(0.05)).toBeCloseTo(0.015, 4);
  });
});
