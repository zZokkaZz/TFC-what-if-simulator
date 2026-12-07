// Phí vận chuyển NL gồm phí hành chính 10,5% (07/12, phản biện Antigravity M1). Nguồn luật: Info Center official
// (Reports > Supplier: "This includes the cost for shipments, FTLs or pallets and an administrative cost of 10.5%").
// Trước khi sửa: NCC MỚI (không neo R0) thiếu đúng 10,5% — trial R2 Medina −10,6%, Tampa −10,5% so với game.
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import trial from '../src/data/round0.json';
import off from '../src/data/official/round0.json';
import r1j from '../src/data/round1.json';
import r2j from '../src/data/round2.json';
import type { Round0Data } from '../src/data/types';
import type { Round1Data } from '../src/data/round1Types';
import type { Round2Data } from '../src/data/round2Types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { round1Inputs } from '../src/model/round1';
import { round2Inputs } from '../src/model/round2';
import { TRANSPORT } from '../src/model/rules';

const XLSX: typeof import('xlsx') = createRequire(import.meta.url)('xlsx');
const d = trial as unknown as Round0Data;
const o = off as unknown as Round0Data;

describe('Luật phí vận chuyển: + 10,5% phí hành chính', () => {
  it('Info Center official có đúng câu "administrative cost of 10.5%"; TRANSPORT.adminShare = 0,105', () => {
    const wb = XLSX.readFile('data/official/TFC_Official_R0.xlsx');
    const text = XLSX.utils.sheet_to_json<unknown[]>(wb.Sheets.R0_InfoCenter, { header: 1, defval: null }).flat().map(String).join(' ');
    expect(text).toMatch(/administrative cost of 10\.5%/);
    expect(TRANSPORT.adminShare).toBe(0.105);
  });

  it('baseline official: phí vận chuyển 5 NCC = đúng sheet (NCC R0 neo tỷ lệ, hệ số 1,105 triệt tiêu)', () => {
    const r = simulate(baselineInputs(o), o);
    for (const c of r.purchasing.components) expect(c.transportCost).toBeCloseTo(c.transportCostR0, 6);
  });

  it('trial R2: NCC mới Medina (Orange, tank) và Tampa (Mango, IBC) — phí vận chuyển mô hình trong ±3% game', () => {
    const r2 = r2j as unknown as Round2Data;
    const r = simulate(round2Inputs(d, r2), d);
    for (const key of ['Orange', 'Mango'] as const) {
      const m = r.purchasing.components.find((c) => c.key === key)!;
      expect(m.isR0Supplier).toBe(false);
      expect(Math.abs(m.transportCost / r2.suppliers[key].transportCosts - 1)).toBeLessThan(0.03);
    }
  });

  it('trial R1: PET Philyp (NCC mới, FTL) vẫn khớp game ±2% sau khi suy lại pallet/xe', () => {
    const r1 = r1j as unknown as Round1Data;
    const r = simulate(round1Inputs(d, r1), d);
    const m = r.purchasing.components.find((c) => c.key === 'PET')!;
    expect(Math.abs(m.transportCost / r1.suppliers.PET.transportCosts - 1)).toBeLessThan(0.02);
  });
});
