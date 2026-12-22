// HIỆU CHỈNH THEO KẾT QUẢ OFFICIAL R2 (18/12/2026) — phần 2: official R1 (round cũ) khi bật 5 công tắc (đang TẮT chờ CEO duyệt).
// Ghi lại đúng cái giá phải trả nếu bật: dòng được sửa sát game hơn, NHƯNG ROI R1 lệch xa hơn (R1 trước đây khớp nhờ lỗi bù nhau:
// thưởng SAVE model cao +€29k bù chi phí obsolete / scrap / thời vụ model cao). Ngưỡng cũ ±0,5 điểm (tests/backtest-official-r1.test.ts)
// KHÔNG nới — đang giữ vì công tắc tắt. Số game đọc từ JSON; phần 1: tests/rules-r2-official.test.ts.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import off from '../src/data/official/round0.json';
import gj from '../src/data/official/round1_results.json';
import type { Round0Data } from '../src/data/types';
import type { OfficialR1Results } from '../src/data/officialR1Types';
import type { Results } from '../src/model/types';
import { CALIBRATION_SWITCHES_1812, CALIBRATION_SWITCHES_1912, COEFFS } from '../src/model/assumptions';
import { before2212 } from './truoc2212';
import { simulate } from '../src/model/simulate';

process.env.OFFICIAL = '1'; // scripts/eval.ts đọc biến này lúc nạp: gốc = official R0
const { apply } = await import('../scripts/eval');

const d = off as unknown as Round0Data;
const g = gj as unknown as OfficialR1Results;
const patch = JSON.parse(readFileSync('notes/round1_official_patch.json', 'utf8'))[0].patch;
for (const c of Object.keys(patch.purchasing.terms)) {
  const t = patch.purchasing.terms[c], comp = (g.components as any)[c];
  t.ciGame = (g.decisions.purchasing as any)[c]['Contract index'];
  t.reliabilityActual = comp.reliability;
  t.rejectionActual = comp.rejection;
}
const sw = COEFFS as unknown as Record<string, { value: number }>;
// Đo đúng GÓI 5 công tắc 18/12 như lúc thiết kế: công tắc 19/12 (gộp SL theo dòng đơn) giữ = 0 trong phép đo này
// (bật nó thì deadline 0,0028 không còn tác dụng — ASSUMPTIONS 61; mặc định mới đo ở tests/backtest-official-r1.test.ts).
const ALL = [...CALIBRATION_SWITCHES_1812, ...CALIBRATION_SWITCHES_1912];
const setSwitches = (v: number) => { for (const id of CALIBRATION_SWITCHES_1812) sw[id].value = v; for (const id of CALIBRATION_SWITCHES_1912) sw[id].value = 0; };
// Đặt TƯỜNG MINH cả "tắt" lẫn "bật" rồi trả về giá trị trong file → test không phụ thuộc mặc định (CEO bật thì vẫn đo đúng).
const saved = ALL.map((id) => sw[id].value);
const restore = () => ALL.forEach((id, i) => { sw[id].value = saved[i]; });
const gf = (l: string) => g.finance.find((x) => x.label === l)!.r1;
const fin = (r: Results, re: RegExp) => r.finance.rows.filter((x) => !x.isTotal && re.test(x.label)).reduce((s, x) => s + x.value, 0);
const sl = (r: Results, c: string) => r.sales.customers.find((x) => x.customer === c)!.slOrderLines;

describe('Official R1 (số NCC thật) khi bật cả 5 công tắc', () => {
  let offRes: Results, on: Results;
  beforeAll(() => { setSwitches(0); offRes = before2212(() => simulate(apply(patch), d)); setSwitches(1); on = before2212(() => simulate(apply(patch), d)); restore(); });
  afterAll(restore);

  it('Other ±€10 (luật 3% contracted), Raw materials inspection ±5% (luật 2 giờ × €42 × dòng nhận hàng)', () => {
    expect(Math.abs(fin(on, /^Other$/) - gf('Other'))).toBeLessThan(10);
    expect(Math.abs(fin(on, /^Raw materials inspection/) / gf('Raw materials inspection') - 1)).toBeLessThan(0.05);
  });
  it('SL order lines SAVE và Super sát game hơn khi tắt (SAVE lệch < 0,5 điểm, Super < 0,3); Convi (12.00) không đổi', () => {
    for (const c of ['SAVE', 'Super']) {
      const game = (g.customers as any)[c].slOrderLines;
      expect(Math.abs(sl(on, c) - game), c).toBeLessThan(Math.abs(sl(offRes, c) - game));
    }
    expect(Math.abs(sl(on, 'SAVE') - (g.customers as any).SAVE.slOrderLines)).toBeLessThan(0.005);
    expect(Math.abs(sl(on, 'Super') - (g.customers as any).Super.slOrderLines)).toBeLessThan(0.003);
    expect(sl(on, 'Convi')).toBe(sl(offRes, 'Convi'));
  });
  it('GIÁ PHẢI TRẢ (ghi lại, không che): Energy theo lít lệch 1,0–1,5% (giờ run model +1,6% vì obsolete official model cao); ROI model thấp hơn game 0,5–1,1 điểm', () => {
    const e = fin(on, /^Energy$/) / gf('Energy') - 1;
    expect(e).toBeGreaterThan(0.01);
    expect(e).toBeLessThan(0.015);
    const dRoi = on.finance.roi - gf('ROI');
    expect(dRoi).toBeLessThan(-0.005);
    expect(dRoi).toBeGreaterThan(-0.011);
    // Khi tắt (mặc định đến khi CEO duyệt) vẫn trong ngưỡng cũ ±0,5 điểm
    expect(Math.abs(offRes.finance.roi - gf('ROI'))).toBeLessThan(0.005);
  });
});
