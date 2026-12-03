// Khung "Vấn đề" từng phòng (src/model/issues.ts): chỉ đọc kết quả model, so ngưỡng của app.
import { describe, expect, it } from 'vitest';
import off from '../src/data/official/round0.json';
import trial from '../src/data/round0.json';
import type { Round0Data } from '../src/data/types';
import { baselineInputs, simulate } from '../src/model/simulate';
import { buildIssues, gameComments } from '../src/model/issues';

const d = off as unknown as Round0Data;
const base = baselineInputs(d);
const b = simulate(base, d);

describe('Vấn đề R0 chính thức (không đổi quyết định)', () => {
  const issues = buildIssues(d, b, b);
  const ids = issues.map((i) => i.id);
  it('mọi vấn đề đều có ở R0, chưa xử lý; số hiện tại = số R0', () => {
    for (const i of issues) { expect(i.atR0).toBe(true); expect(i.resolved).toBe(false); expect(i.now).toBe(i.r0); }
  });
  it('nhận ra đúng các vấn đề R0 chính thức', () => {
    for (const id of ['ops-line', 'ops-adh', 'ops-fg-ovf', 'ops-rm-ovf-hours', 'sc-avail-Mango', 'pur-tr-PET', 'pur-rel-PET', 'pur-rel-Pack', 'pur-rej-Mango', 'pur-rej-Vitamin C', 'pur-rmcost', 'sales-sl-Super', 'sales-sl-Convi', 'sales-sl-SAVE', 'sales-penalty', 'fin-roi']) expect(ids, id).toContain(id);
    expect(ids).not.toContain('ops-rm-ovf'); // kho NL overflow 0,9% < 2%
    expect(ids.filter((x) => x.startsWith('sc-obs-')).length).toBe(6); // obsolete 7,8–12,5% cả 6 SKU
  });
  it('nhận xét nguyên văn của game theo phòng', () => {
    expect(gameComments(d, 'Sales').join(' ')).toMatch(/lower service level than agreed/);
  });
});

describe('Đổi quyết định → vấn đề chuyển trạng thái', () => {
  it('4 ca: dây chuyền hết quá tải; SL 3 khách vượt hứa → đã xử lý', () => {
    const i = structuredClone(base); i.ops.shifts = 4;
    const r = simulate(i, d);
    const is = buildIssues(d, r, b);
    const st = (id: string) => is.find((x) => x.id === id)?.resolved;
    expect(st('sales-sl-SAVE')).toBe(true);
    expect(st('sales-penalty')).toBe(true);
  });
  it('trial vẫn chạy (không có dashboards → không có nhận xét game)', () => {
    const t = trial as unknown as Round0Data;
    const tb = simulate(baselineInputs(t), t);
    expect(buildIssues(t, tb, tb).length).toBeGreaterThan(0);
    expect(gameComments(t, 'Ops')).toEqual([]);
  });
});
