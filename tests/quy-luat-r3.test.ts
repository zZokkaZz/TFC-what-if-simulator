// Round 3 chấm các quy luật rút ra từ sáu vòng trước (scripts/quy-luat-r3.ts, OFFICIAL_R3_ANALYSIS.md, notes/R3_quy_luat.md). Khóa lại để tài liệu không nói quá số liệu.
import { describe, expect, it } from 'vitest';
import o3j from '../src/data/official/round3_results.json';
import { baCaR3, chenhSaveSuper, datKeHoachR3, doiDemR3, doTuoi, forecastR3, giaoTB, hangLoaiR3, meTronR3, ngayR3, R3, taiR3, treR3, uuTienR3 } from '../scripts/quy-luat-r3';
import { VONG } from '../scripts/quy-luat';

const o3 = o3j as any;
describe('Round 3 chấm quy luật cũ (phép thử ngoài mẫu)', () => {
  it('đọc đúng số Round 3 và không lẫn vào sáu vòng cũ', () => {
    expect(VONG.length).toBe(6); expect(R3.ten).toBe('chính thức R3'); expect(R3.roi).toBe(o3.ranking.roi); expect(R3.o.length).toBe(15);
    for (const k of R3.khach) { expect(k.giao).toBe(o3.customers[k.ten].slOrderLines); expect(k.thuongPhat).toBe(o3.customers[k.ten].bonus); }
  });
  it('ĐÚNG: SAVE rời giờ chốt 20.00 thì hết bị hụt hơn Super (ba vòng trước hụt hơn 1,5–1,8 điểm)', () => {
    const x = chenhSaveSuper(); expect(x.map((y) => y.chot)).toEqual([20, 20, 20, 14]);
    for (const y of x.slice(0, 3)) expect(y.tb, y.vong).toBeGreaterThan(1.4); expect(x[3].tb).toBeLessThan(0); expect(x[3].pet).toBeLessThan(-0.5);
  });
  it('CHƯA RÕ: dấu vết luật ưu tiên không lặp lại: SAVE xếp đầu giảm như đoán, nhưng Super xếp cuối cũng giảm', () => {
    const [sa, , su] = uuTienR3(); expect(sa.tl).toBeLessThan(1); expect(sa.hi).toBeLessThan(1.01); expect(su.tl).toBeLessThan(1);
  });
  it('ĐÚNG: phí "mỗi pallet mỗi ngày" là 130 ngày: tràn kho nguyên liệu ra 129–130, tiền thuê kho ra đúng giá €1,30', () => {
    const x = ngayR3(); expect(x.tu).toBeLessThan(130); expect(x.den).toBeGreaterThan(130); expect(x.giaNgay130).toBeCloseTo(1.3, 2); expect(x.giaNgay182).toBeLessThan(0.95);
  });
  it('ĐÚNG: công thức đạt kế hoạch đoán sáu ô mới lệch TB 0,3 điểm, không chỉnh gì; ba ca làm thêm đúng khoảng đã đoán', () => {
    const x = datKeHoachR3(); expect(x.o.length).toBe(6); expect(x.saiTb).toBeLessThan(0.0035); expect(x.saiMax).toBeLessThan(0.005); expect(x.ca.o.length).toBe(48);
    const b = baCaR3(); expect(b.that.them).toBe(3.4); expect(Math.min(...b.doan.map((y) => y.them3)) - b.that.them).toBeLessThan(0.5); expect(Math.abs(Math.min(...b.doan.map((y) => y.dat3)) - b.that.dat)).toBeLessThan(0.006);
    expect(Math.round(b.tien[0] - b.tien[1])).toBe(63398);
  });
  it('NÓI LẠI: dày đệm mã nhỏ thì bớt hụt; cắt đệm mã LỚN không làm hụt thêm (làm 3–6 ngày một lần)', () => {
    const x = Object.fromEntries(doiDemR3().map((y) => [y.ma, y]));
    for (const m of ['Mango 1L', 'C-power PET']) { expect(x[m].den[0], m).toBeGreaterThan(x[m].tu[0]); expect(x[m].hutR3, m).toBeLessThan(x[m].hutR2 / 2 + 0.01); expect(x[m].huyR3, m).toBeGreaterThan(x[m].huyR2); }
    for (const m of ['Orange 1L', 'Orange PET']) { expect(x[m].den[0], m).toBeLessThan(x[m].tu[0]); expect(x[m].hutR3, m).toBeLessThan(x[m].hutR2); }
    expect(x['Orange 1L'].huyR3).toBeLessThan(1);
  });
  it('ĐÚNG: xưởng bù hàng chậm (30 chuỗi, tuần 4–6), forecast 0% lệch dưới 0,3%, hàng loại vẫn trả tiền, số mẻ trộn lệch dưới 0,6%', () => {
    const t = treR3(); expect(t.chuoi).toBe(30); expect(t.tuan4den6).toBeGreaterThan(0.45); expect(t.tuan1den3).toBeLessThan(0.2); expect(t.p).toBeLessThan(0.02);
    for (const f of forecastR3()) { expect(f.nhap, f.ma).toBe(0); expect(Math.abs(f.lech), f.ma).toBeLessThanOrEqual(0.003); }
    for (const x of hangLoaiR3()) { expect(Math.abs(x.mua / x.mongDoi - 1), x.nl).toBeLessThan(0.005); expect(Math.abs(x.tien - 1), x.nl).toBeLessThan(0.005); }
    expect(Math.abs(meTronR3().daoDong)).toBeLessThan(0.006);
  });
  it('ĐÚNG: hạn dùng riêng từng khách: hàng PET của Super tươi hơn SAVE từ Round 3, trước đó thì không', () => {
    const x = doTuoi(); for (const v of x) for (const m of v.ma) (v.vong === 'R3' ? expect(m.chenh, `${v.vong} ${m.ma}`).toBeGreaterThan(0) : expect(m.chenh, `${v.vong} ${m.ma}`).toBeLessThan(0));
  });
  it('tải máy càng cao thì kế hoạch càng vỡ: thêm Round 3 vẫn đúng thứ tự cả bảy vòng; Round 3 là vòng giao tốt nhất và được thưởng', () => {
    const x = taiR3(); expect(x.length).toBe(7); for (let i = 1; i < x.length; i++) expect(x[i].dat, x[i].vong).toBeGreaterThan(x[i - 1].dat);
    const g = giaoTB(); expect(Math.max(...g.map((y) => y.giao))).toBe(g[3].giao); expect(Math.round(g[3].tien)).toBe(66832);
  });
});
