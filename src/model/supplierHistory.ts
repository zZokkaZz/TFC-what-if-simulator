// Lịch sử NCC đã dùng (R1, R2: reliability / rejection THẬT của game kèm cam kết lúc đó) → "số game" dự kiến cho round sau.
// Dùng khi LẬP PHƯƠNG ÁN (scripts/eval.ts, maxroi.ts): điền sẵn ô reliability / rejection thực tế như đội nhập tay trên web.
// KHÔNG dùng trong lõi simulate() → R0 vẫn đúng từng ô sheet.
import r1j from '../data/round1.json';
import r2j from '../data/round2.json';
import type { ComponentKey } from '../data/types';
import type { Round1Data } from '../data/round1Types';
import type { Round2Data } from '../data/round2Types';
import { reliabilityShift } from './purchasing';

export interface SupplierObservation { round: number; supplier: string; agreedReliability: number; quality: string; reliability: number; rejection: number }

const ROUNDS: { round: number; data: Pick<Round1Data, 'decisions'> & { suppliers: Record<ComponentKey, { reliability: number; rejection: number }> } }[] = [
  { round: 1, data: r1j as unknown as Round1Data },
  { round: 2, data: r2j as unknown as Round2Data },
];

/** Quan sát gần nhất của NCC cho nguyên liệu `c` (round ≤ maxRound), null nếu chưa từng dùng ở R1/R2. */
export function latestSupplierObservation(c: ComponentKey, supplier: string, maxRound = Infinity): SupplierObservation | null {
  let best: SupplierObservation | null = null;
  for (const { round, data } of ROUNDS) {
    if (round > maxRound) continue;
    const dec = data.decisions?.purchasing?.[c], res = data.suppliers?.[c];
    if (!dec || !res || dec.supplier !== supplier) continue;
    if (!best || round > best.round) best = { round, supplier, agreedReliability: dec.agreedReliability, quality: dec.quality, reliability: res.reliability, rejection: res.rejection };
  }
  return best;
}

/** Reliability thực tế dự kiến khi ký cam kết `agreed`: quan sát gần nhất + dịch theo Δ cam kết (hạ → × COEFFS.reliabilityCutFactor). */
export function expectedReliability(obs: SupplierObservation, agreed: number): number {
  return Math.min(1, Math.max(0, obs.reliability + reliabilityShift(agreed - obs.agreedReliability)));
}
