// "VẤN ĐỀ" TỪNG PHÒNG — đọc số R0 (sheet) và số kịch bản (model), so với NGƯỠNG CỦA APP (không phải luật game).
// Mục đích: mở app là thấy ngay mỗi phòng đang có vấn đề gì; đổi quyết định thì dòng nào hết vấn đề chuyển xanh.
// Không thêm giả định mới vào model: chỉ đọc Results. Ngưỡng ghi ở ISSUE_THRESHOLDS (hiện trên giao diện).
import { OUTSOURCED_ALERT_H } from './rules';
import type { Round0Data } from '../data/types';
import type { Results } from './types';

export type IssueDept = 'Ops' | 'Supply Chain' | 'Purchasing' | 'Sales' | 'Finance';
export interface Issue {
  id: string;
  dept: IssueDept;
  severity: 'critical' | 'warn';
  title: string;
  /** Số R0 (sheet) và số kịch bản hiện tại, đã định dạng */
  r0: string;
  now: string;
  /** Kịch bản hiện tại đã hết vấn đề (theo ngưỡng) */
  resolved: boolean;
  /** Vấn đề này có ở R0 không (false = vấn đề MỚI do quyết định kịch bản) */
  atR0: boolean;
  why: string;
}

/** Ngưỡng của app (chọn để lọc vấn đề đáng chú ý — KHÔNG phải luật game). */
export const ISSUE_THRESHOLDS = {
  overtimeShare: 0.1, // overtime > 10% giờ ca
  outsourcedH: OUTSOURCED_ALERT_H, // giờ thuê ngoài đóng chai / tuần
  planAdherence: 0.85,
  overflowShare: 0.02, // overflow kho > 2%
  daysAboveFixed: 10, // > 10 ngày vượt giờ công cố định
  obsolete: 0.05, // obsolete SKU > 5%
  availability: 0.98, // availability NL < 98%
  transportShare: 0.25, // phí vận chuyển > 25% purchase value
  reliability: 0.93,
  rejection: 0.05,
  rmCostShare: 0.5, // nguyên liệu > 50% doanh thu
  lineUtilization: 0.85, // (run + changeover) ÷ giờ ca > 85% — mốc 75–85% của tài liệu mentor VSCC (kinh nghiệm năm trước)
};

const pct = (x: number, d = 1) => `${(x * 100).toLocaleString('vi-VN', { maximumFractionDigits: d, minimumFractionDigits: d })}%`;
const n1 = (x: number) => x.toLocaleString('vi-VN', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
const eur = (x: number) => `€${Math.round(x).toLocaleString('vi-VN')}`;

export function buildIssues(data: Round0Data, res: Results, base: Results): Issue[] {
  const T = ISSUE_THRESHOLDS;
  const out: Issue[] = [];
  /** Một vấn đề: `bad(r)` đúng = có vấn đề ở bộ kết quả r. Chỉ đưa vào nếu có ở R0 hoặc kịch bản. */
  const add = (o: Omit<Issue, 'resolved' | 'atR0' | 'r0' | 'now'> & { bad: (r: Results) => boolean; show: (r: Results) => string }) => {
    const atR0 = o.bad(base), now = o.bad(res);
    if (!atR0 && !now) return;
    out.push({ id: o.id, dept: o.dept, severity: o.severity, title: o.title, why: o.why, r0: o.show(base), now: o.show(res), resolved: !now, atR0 });
  };

  // ---------- Ops ----------
  add({
    id: 'ops-line', dept: 'Ops', severity: 'critical', title: 'Dây chuyền quá tải: tăng ca / thuê ngoài',
    bad: (r) => r.ops.line.overtime > T.overtimeShare * r.ops.line.regularHours || r.ops.line.outsourced > T.outsourcedH,
    show: (r) => `OT ${n1(r.ops.line.overtime)} giờ/tuần · thuê ngoài ${n1(r.ops.line.outsourced)} giờ · ${r.ops.line.regularHours} giờ ca`,
    why: `Overtime > ${pct(T.overtimeShare, 0)} giờ ca hoặc thuê ngoài từ ${n1(T.outsourcedH)} giờ/tuần (> 168 giờ, chi phí ×2) → plan adherence thấp → SL khách thấp → phạt.`,
  });
  add({
    id: 'ops-util', dept: 'Ops', severity: 'warn', title: 'Dây chuyền dùng quá nhiều giờ ca (utilization)',
    bad: (r) => (r.ops.line.run + r.ops.line.changeover) > T.lineUtilization * r.ops.line.regularHours,
    show: (r) => `${pct((r.ops.line.run + r.ops.line.changeover) / r.ops.line.regularHours)} (run ${n1(r.ops.line.run)} + changeover ${n1(r.ops.line.changeover)} giờ ÷ ${r.ops.line.regularHours} giờ ca)`,
    why: `(Run + changeover) ÷ giờ ca > ${pct(T.lineUtilization, 0)}: tài liệu mentor VSCC khuyên giữ ~75–85% (kinh nghiệm năm trước, không phải luật game) — nhu cầu dao động nên vượt mức này thì thường phải tăng ca / thuê ngoài.`,
  });
  add({
    id: 'ops-adh', dept: 'Ops', severity: 'critical', title: 'Plan adherence thấp',
    bad: (r) => r.ops.line.planAdherence < T.planAdherence, show: (r) => pct(r.ops.line.planAdherence),
    why: `< ${pct(T.planAdherence, 0)}: sản xuất không theo kịp kế hoạch → hết hàng TP → service level khách.`,
  });
  for (const [k, w, name] of [['rm', 'ops-rm-ovf', 'kho NL'], ['fg', 'ops-fg-ovf', 'kho TP']] as const) {
    add({
      id: w, dept: 'Ops', severity: 'warn', title: `Thiếu chỗ ${name} (overflow)`,
      bad: (r) => r.ops[k].overflowShare > T.overflowShare, show: (r) => `${pct(r.ops[k].overflowShare)} · ${eur(r.ops[k].overflowCost)}`,
      why: `Overflow > ${pct(T.overflowShare, 0)}: €3/pallet/ngày (luật). Cân nhắc thêm pallet locations hoặc giảm tồn.`,
    });
    add({
      id: `${w}-hours`, dept: 'Ops', severity: 'warn', title: `Giờ công ${name} vượt giờ cố định nhiều ngày`,
      bad: (r) => r.ops[k].daysAboveFixed > T.daysAboveFixed, show: (r) => `${r.ops[k].daysAboveFixed} ngày · thời vụ ${eur(r.ops[k].flexCost)}`,
      why: `> ${T.daysAboveFixed} ngày vượt giờ cố định → thuê thời vụ €42/giờ (luật).`,
    });
  }

  // ---------- Supply Chain ----------
  const sku = (s: string) => data.meta.skuNames?.[s as keyof NonNullable<typeof data.meta.skuNames>]?.replace(/^Fressie\s+/i, '').replace(/\s+1 liter$/i, ' 1L') ?? s;
  for (const p of base.sc.products) {
    add({
      id: `sc-obs-${p.sku}`, dept: 'Supply Chain', severity: 'warn', title: `Obsolete cao: ${sku(p.sku)}`,
      bad: (r) => (r.sc.products.find((x) => x.sku === p.sku)?.obsoleteEst ?? 0) > T.obsolete,
      show: (r) => pct(r.sc.products.find((x) => x.sku === p.sku)!.obsoleteEst),
      why: `> ${pct(T.obsolete, 0)} nhu cầu bị hủy vì quá hạn → Costs of scrap + sản xuất bù. Giảm safety stock / interval, hoặc shelf life hứa thấp hơn.`,
    });
  }
  for (const c of base.sc.components) {
    add({
      id: `sc-avail-${c.key}`, dept: 'Supply Chain', severity: 'critical', title: `Thiếu nguyên liệu: ${c.key}`,
      bad: (r) => (r.sc.components.find((x) => x.key === c.key)?.availability ?? 1) < T.availability,
      show: (r) => `availability ${pct(r.sc.components.find((x) => x.key === c.key)!.availability)}`,
      why: `< ${pct(T.availability, 0)}: dây chuyền chờ nguyên liệu → plan adherence ↓. Tăng safety stock NL, NCC tin cậy hơn / lead time ngắn hơn.`,
    });
  }

  // ---------- Purchasing ----------
  for (const c of base.purchasing.components) {
    const of = (r: Results) => r.purchasing.components.find((x) => x.key === c.key)!;
    add({
      id: `pur-tr-${c.key}`, dept: 'Purchasing', severity: 'warn', title: `Phí vận chuyển cao: ${c.key}`,
      bad: (r) => of(r).transportCost / Math.max(1, of(r).purchaseValue) > T.transportShare,
      show: (r) => `${of(r).supplier} · ${pct(of(r).transportCost / Math.max(1, of(r).purchaseValue))} purchase value`,
      why: `> ${pct(T.transportShare, 0)}: lô nhỏ / trade unit nhỏ / NCC xa. Cân nhắc FTL, lot size lớn hơn, NCC gần.`,
    });
    add({
      id: `pur-rel-${c.key}`, dept: 'Purchasing', severity: 'warn', title: `Giao hàng kém tin cậy: ${c.key}`,
      bad: (r) => of(r).reliability < T.reliability, show: (r) => `${of(r).supplier} · reliability ${pct(of(r).reliability)}`,
      why: `< ${pct(T.reliability, 0)}: cần safety stock NL cao hơn, dễ thiếu NL.`,
    });
    add({
      id: `pur-rej-${c.key}`, dept: 'Purchasing', severity: 'warn', title: `Hàng lỗi cao: ${c.key}`,
      bad: (r) => of(r).rejection > T.rejection, show: (r) => `${of(r).supplier} · rejection ${pct(of(r).rejection)}`,
      why: `> ${pct(T.rejection, 0)}: hàng bị trả về → thiếu NL; bao bì kém còn làm hỏng dây chuyền.`,
    });
  }
  add({
    id: 'pur-rmcost', dept: 'Purchasing', severity: 'warn', title: 'Chi phí nguyên liệu chiếm phần lớn doanh thu',
    bad: (r) => r.purchasing.kpi.rawMaterialCosts > T.rmCostShare, show: (r) => pct(r.purchasing.kpi.rawMaterialCosts),
    why: `Raw material costs > ${pct(T.rmCostShare, 0)} doanh thu (dashboard game).`,
  });

  // ---------- Sales ----------
  for (const c of base.sales.customers) {
    const of = (r: Results) => r.sales.customers.find((x) => x.customer === c.customer)!;
    add({
      id: `sales-sl-${c.customer}`, dept: 'Sales', severity: of(base).penalty < -100000 ? 'critical' : 'warn', title: `Giao dưới mức hứa: ${c.customer}`,
      bad: (r) => of(r).slMeasured < of(r).promised - 1e-9,
      show: (r) => `SL ${pct(of(r).slMeasured)} / hứa ${pct(of(r).promised, 0)} · ${of(r).penalty < 0 ? 'phạt' : 'thưởng'} ${eur(of(r).penalty)}`,
      why: 'Thiếu SL hứa → penalty (contracted × (1 − attained CI ÷ CI)). Tăng SL thực tế (capacity, safety stock) hoặc hứa thấp hơn (CI giảm).',
    });
  }
  add({
    id: 'sales-penalty', dept: 'Sales', severity: 'critical', title: 'Tổng phạt service level lớn',
    bad: (r) => r.sales.penaltyTotal < -0.05 * r.finance.realizedRevenue,
    show: (r) => `${eur(r.sales.penaltyTotal)} (${pct(-r.sales.penaltyTotal / Math.max(1, r.finance.realizedRevenue))} doanh thu)`,
    why: 'Phạt > 5% realized revenue.',
  });

  // ---------- Finance ----------
  add({
    id: 'fin-roi', dept: 'Finance', severity: 'critical', title: 'Công ty đang lỗ',
    bad: (r) => r.finance.operatingProfit < 0, show: (r) => `ROI ${pct(r.finance.roi, 2)} · OP ${eur(r.finance.operatingProfit)}`,
    why: 'Operating profit âm. Đòn bẩy lớn nhất thường là phạt SL (Sales) và capacity dây chuyền (Ops).',
  });

  const rank = (i: Issue) => (i.resolved ? 2 : i.severity === 'critical' ? 0 : 1);
  return out.sort((a, b) => rank(a) - rank(b));
}

/** Nhận xét nguyên văn của game trên dashboard từng phòng (vòng chính thức có data.dashboards). */
export function gameComments(data: Round0Data, dept: IssueDept): string[] {
  const key = dept === 'Ops' ? 'ops' : dept === 'Supply Chain' ? 'sc' : dept === 'Purchasing' ? 'purchasing' : dept === 'Sales' ? 'sales' : null;
  // Câu nhận xét ROI lặp ở mọi phòng → chỉ hiện ở Finance
  const rows = key ? (data.dashboards?.[key] ?? []).filter((x) => !/^ROI/.test(x.kpi)) : Object.values(data.dashboards ?? {}).flat().filter((x) => /^ROI/.test(x.kpi)).slice(0, 1);
  return [...new Set(rows.map((x) => x.comment).filter((x): x is string => !!x))];
}
