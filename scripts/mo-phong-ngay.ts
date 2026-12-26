/**
 * MÔ PHỎNG TỪNG NGÀY 1 SKU THÀNH PHẨM (24/12/2026) — trả lời câu model web không đo được: đệm, chia mẻ, luật chia hàng, khuyến mãi báo trước
 * làm mức giao (order lines) đổi bao nhiêu. Công cụ ngoài model: không chạy trong trình duyệt; kết quả chép vào src/data/official/do_nhay_r2.json.
 *
 * Luật [game, Info Center]: hàng phải giao đủ trong ngày, thiếu thì dòng đơn đó là hụt và giao bù sau; lô cũ giao trước; hàng còn ít hạn dùng hơn
 * mức hứa thì khách không nhận (hạn 100 ngày làm việc); MPS chạy cuối tuần, đóng băng F tuần; lịch = tồn kinh tế + đệm + dự báo;
 * horizon khuyến mãi Short 1 / Middle 4 / Long 7 tuần. Ước lượng (game không công bố): cỡ đơn, nhịp và độ cao đỉnh khuyến mãi, lô về trễ,
 * cách MPS đuổi theo tồn. Vì vậy chạy 5 bộ tham số × 2 cách hiểu horizon = 10 mô hình, đều đã so với 24 điểm mã × vòng thật; chỉ dùng TỶ LỆ
 * so với chính bộ Round 2, không dùng số tuyệt đối.
 */

/** Sinh số ngẫu nhiên có hạt giống (sfc32). */
function rng(seed: number) {
  let a = 0x9e3779b9 ^ seed, b = 0x243f6a88 ^ Math.imul(seed, 0x85ebca6b), c = 0xb7e15162, d = 1;
  const f = () => {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (((a + b) | 0) + d) | 0; d = (d + 1) | 0; a = b ^ (b >>> 9); b = (c + (c << 3)) | 0; c = (c << 21) | (c >>> 11); c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
  for (let i = 0; i < 20; i++) f();
  return f;
}
const normal = (u: () => number) => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
/** Gamma(k, 1/k): trung bình 1 (Marsaglia–Tsang). */
function gamma(u: () => number, k: number): number {
  const boost = k < 1 ? Math.pow(1 - u(), 1 / k) : 1, d = (k < 1 ? k + 1 : k) - 1 / 3, c = 1 / Math.sqrt(9 * d);
  for (;;) {
    let x: number, v: number;
    do { x = normal(u); v = 1 + c * x; } while (v <= 0);
    v = v * v * v;
    const w = 1 - u();
    if (Math.log(w) < 0.5 * x * x + d - d * v + d * Math.log(v)) return (d * v * boost) / k;
  }
}

/** Tham số ước lượng. extra = tuần tồn cộng thêm ngoài đệm; theta = phần chênh lệch MPS sửa mỗi lần; sn = nhiễu cỡ lô (tuần). */
export interface ThamSo { cvLine: number; promoWeeks: number; promo: Record<string, number>; extra: number; theta: number; sn: number; dmax: number }
const ts = (theta: number, cvLine: number, sn: number, extra: number, heavy: number): ThamSo => ({ cvLine, promoWeeks: 6.5, promo: { None: 0, Light: (1.5 * heavy) / 2.3, Middle: (1.85 * heavy) / 2.3, Heavy: heavy }, extra, theta, sn, dmax: 5 });
export const BO_THAM_SO: Record<string, ThamSo> = { E1: ts(0.35, 0.9, 0.5, 0.9, 2.3), E2: ts(0.6, 0.9, 0.5, 0.6, 2.3), E3: ts(1, 0.9, 0, 0.6, 2.5), E4: ts(0.6, 0.65, 0.9, 0.7, 2.3), E5: ts(1, 0.9, 0.5, 0.6, 2.7) };
/** 10 mô hình: 5 bộ tham số × (MPS dồn hàng trước khuyến mãi báo trước hay không). */
export const MO_HINH = Object.keys(BO_THAM_SO).flatMap((k) => [false, true].map((don) => ({ ten: `${k}${don ? ' dồn' : ''}`, p: BO_THAM_SO[k], don })));
export const HORIZON_TUAN: Record<string, number> = { Short: 1, Middle: 4, Long: 7 };

export interface Khach { ten: string; /** phần nhu cầu SKU (Σ = 1) */ mu: number; /** dòng đơn/tuần */ dong: number; promo: string; horizon: string; /** hạn dùng còn lại đã hứa */ shelf: number; /** thứ tự ưu tiên, nhỏ = trước */ uuTien: number }
export interface KichBan { khach: Khach[]; ss: number; ngay: number; frozen: number; /** đạt kế hoạch sản xuất */ datKeHoach: number; /** mẻ tối thiểu của máy trộn, tuần nhu cầu */ meToiThieu: number; /** mẻ tối đa của máy trộn, tuần nhu cầu: lô lớn hơn phải chia ≥ 2 mẻ, mỗi mẻ vẫn ≥ tối thiểu */ meToiDa?: number; uuTien: boolean }
export interface KetQua { hutDong: Record<string, number>; /** hụt theo lượng (thùng) */ hutLuong: Record<string, number>; hutTong: number; tonTuan: number; huy: number; soMe: number; /** hàng hủy ÷ nhu cầu (cách game tính Obsoletes %) */ huyNhuCau: number; /** hạn dùng còn lại TB của hàng giao cho từng khách (game: Attained shelf life) */ tuoi: Record<string, number> }

const TUAN = 26, NONG = 14;
interface Don { ngay: number; k: number; q: number; t: number }
interface MauNhuCau { don: Don[][]; promo: Float64Array[]; u1: Float64Array; u2: Float64Array; z: Float64Array; pha: number }
/** Nhu cầu + rủi ro phía cung của một lần chạy: dùng chung cho mọi kịch bản cùng khách và khuyến mãi (so sánh cùng số ngẫu nhiên). */
function mau(khach: Khach[], p: ThamSo, seed: number): MauNhuCau {
  const T = TUAN + NONG, nd = T * 5, us = rng(seed * 7 + 1), promo: Float64Array[] = [], don: Don[][] = Array.from({ length: nd }, () => []);
  const n = nd + 80, u1 = Float64Array.from({ length: n }, us), u2 = Float64Array.from({ length: n }, us), z = Float64Array.from({ length: n }, () => normal(us)), pha = us();
  khach.forEach((k, ki) => {
    const u = rng(seed * 1009 + ki * 31 + 5), x = p.promo[k.promo] * k.mu, pr = new Float64Array(T + 40), shape = 1 / (p.cvLine * p.cvLine);
    let t = u() * p.promoWeeks;
    for (let i = 0; i < 60; i++) { const a = u(), b = u(); if (t < T + 39 && x > 0) pr[Math.floor(t)] += x * (0.6 + 0.8 * a); t += p.promoWeeks * (0.75 + 0.5 * b); }
    promo.push(pr);
    const nen = Math.max(0, k.mu - x / p.promoWeeks), ud = rng(seed * 2003 + ki * 17 + 9);
    for (let w = 0; w < T; w++) {
      const soDong = Math.floor(k.dong) + (ud() < k.dong - Math.floor(k.dong) ? 1 : 0), ngayP = Math.floor(ud() * 5), tP = ud();
      if (pr[w] > 0) don[w * 5 + ngayP].push({ ngay: w * 5 + ngayP, k: ki, q: pr[w], t: tP });
      for (let i = 0; i < soDong; i++) { const q = (nen / k.dong) * gamma(ud, shape), ng = w * 5 + Math.floor(ud() * 5); don[ng].push({ ngay: ng, k: ki, q, t: ud() }); }
    }
  });
  return { don, promo, u1, u2, z, pha };
}
const kho = new Map<string, MauNhuCau[]>();
export const xoaBoNho = () => kho.clear();

/** Chạy một kịch bản `lan` lần; trả về hụt dòng từng khách (chưa gồm dòng trễ do order deadline), tồn, hủy, số mẻ. */
export function moPhong(kb: KichBan, p: ThamSo, don: boolean, lan = 150, seed = 41): KetQua {
  const khach = kb.khach, nk = khach.length, tuoi = khach.map((k) => Math.round((1 - k.shelf) * 100) - 1), MA = Math.max(...tuoi), nd = (TUAN + NONG) * 5;
  const id = JSON.stringify([khach.map((k) => [k.mu, k.dong, k.promo]), p.cvLine, p.promoWeeks, p.promo, lan, seed]);
  let ms = kho.get(id);
  if (!ms) { ms = Array.from({ length: lan }, (_, i) => mau(khach, p, seed * 100003 + i)); if (kho.size > 60) kho.clear(); kho.set(id, ms); }
  const tuoiL = new Float64Array(nk), giaoL = new Float64Array(nk); let ghi = false;
  const dong = new Float64Array(nk), hut = new Float64Array(nk), luong = new Float64Array(nk), hutL = new Float64Array(nk), qNgay = kb.ngay / 5;
  let ton = 0, huy = 0, sx = 0, me = 0;
  const lo = new Float64Array(MA + 2), ve = new Float64Array(nd + 90);
  for (const m of ms) {
    lo.fill(0); ve.fill(0);
    for (let a = 0, n = Math.min(MA, Math.floor((kb.ss + kb.ngay / 10) * 5)); a < n; a++) lo[a] = 0.2;
    let no: { k: number; q: number }[] = [], ke = Math.floor(m.pha * kb.ngay), dangLam = 0, ib = 0;
    while (ke < kb.frozen * 5 + 5) { ve[ke + Math.floor(m.u1[ib++] * p.dmax)] += qNgay; dangLam += qNgay; ke += kb.ngay; }
    const lay = (k: number, can: number) => { // lô cũ nhất còn đủ hạn cho khách k đi trước
      let con = can;
      for (let a = Math.min(tuoi[k], MA); a >= 0 && con > 1e-12; a--) if (lo[a] > 0) { const x = Math.min(lo[a], con); lo[a] -= x; con -= x; if (ghi) { tuoiL[k] += x * a; giaoL[k] += x; } }
      return con;
    };
    for (let d = 0; d < nd; d++) {
      const w = Math.floor(d / 5), do_ = w >= NONG; ghi = do_;
      if (ve[d] > 0) { lo[0] += ve[d]; dangLam -= ve[d]; if (do_) { sx += ve[d]; me++; } }
      if (no.length) no = no.map((x) => ({ k: x.k, q: lay(x.k, x.q) })).filter((x) => x.q > 1e-12); // giao bù trước
      const ds = m.don[d];
      if (ds.length) {
        const xep = [...ds].sort((x, y) => (kb.uuTien ? khach[x.k].uuTien - khach[y.k].uuTien : tuoi[x.k] - tuoi[y.k]) || x.t - y.t);
        let can = 0, co = 0; for (const x of ds) can += x.q; for (let a = 0; a <= MA; a++) co += lo[a];
        const tyLe = !kb.uuTien && co < can ? co / can : 1; // Proportional: chia đều theo lượng đặt trong ngày
        for (const x of xep) {
          const thieu = x.q * (1 - tyLe) + lay(x.k, x.q * tyLe);
          if (do_) { dong[x.k]++; luong[x.k] += x.q; hutL[x.k] += thieu; if (thieu > 1e-6 * x.q + 1e-12) hut[x.k]++; }
          if (thieu > 1e-9) no.push({ k: x.k, q: thieu });
        }
      }
      if (do_) { for (let a = 0; a <= MA; a++) ton += lo[a]; huy += lo[MA]; }
      for (let a = MA; a > 0; a--) lo[a] = lo[a - 1];
      lo[0] = 0;
      if (d % 5 === 4) { // MPS cuối tuần: xếp lô cho tuần ngay sau vùng đóng băng
        let ei = dangLam; for (let a = 0; a <= MA; a++) ei += lo[a]; for (const x of no) ei -= x.q;
        while (ke < (w + kb.frozen + 2) * 5) {
          const het = ke + kb.ngay, can = Math.max(0, (het - (d + 1)) / 5);
          let biet = 0, nenBiet = 0;
          if (don) khach.forEach((k, i) => {
            if (p.promo[k.promo] <= 0) return;
            const h = HORIZON_TUAN[k.horizon];
            for (let ww = w + 1; ww <= w + h; ww++) if (ww * 5 < het) biet += m.promo[i][ww];
            nenBiet += (Math.min(h, can) * p.promo[k.promo] * k.mu) / p.promoWeeks;
          });
          let q = kb.ss + p.extra + can - nenBiet + biet - ei;
          q = qNgay + p.theta * (q - qNgay) + p.sn * m.z[ib];
          if (q >= kb.meToiThieu * 0.5) {
            q = Math.max(q, kb.meToiThieu * (kb.meToiDa ? Math.ceil(q / kb.meToiDa - 1e-9) : 1));
            const dd = Math.max(d + 1, ke + Math.floor(m.u1[ib] * p.dmax) + (m.u2[ib] < 1 - kb.datKeHoach ? 5 : 0));
            if (dd < nd + 89) ve[dd] += q;
            dangLam += q; ei += q;
          }
          ib++; ke += kb.ngay;
        }
      }
    }
  }
  const n = ms.length * TUAN * 5, s = (a: Float64Array) => a.reduce((x, y) => x + y, 0);
  return { hutDong: Object.fromEntries(khach.map((k, i) => [k.ten, hut[i] / Math.max(1, dong[i])])), hutLuong: Object.fromEntries(khach.map((k, i) => [k.ten, hutL[i] / Math.max(1e-9, luong[i])])), hutTong: s(hut) / Math.max(1, s(dong)), tonTuan: ton / n, huy: huy / Math.max(1e-9, sx), soMe: me / ms.length, huyNhuCau: huy / Math.max(1e-9, s(luong)), tuoi: Object.fromEntries(khach.map((k, i) => [k.ten, 1 - tuoiL[i] / Math.max(1e-9, giaoL[i]) / 100])) };
}
