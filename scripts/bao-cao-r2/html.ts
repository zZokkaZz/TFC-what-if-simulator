/** Dựng HTML tự chứa (không CDN) từ SLIDES. */
import { dcOf, PHONG, SLIDES, type Block, type Slide } from './slides';
import type { QD } from './quyet-dinh';
import { dd, deur, nf } from './so';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const nhan = (t: string) => (t.startsWith('model') ? 'm' : t.startsWith('suy') ? 's' : t.startsWith('luật') ? 's' : 'g');
export const inl = (s: string) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/[+−]?€[\d.,]*\d/g, '<span class="nw">$&</span>').replace(/\s*\[((?:game|model|suy luận|luật)[^\]]*)\]/g, (_, t) => ` <span class="tag ${nhan(t)}">${t}</span>`);
const CH: Record<string, [string, string]> = { 'ĐÚNG': ['ok', '✓'], 'MỘT PHẦN': ['mp', '◐'], 'HÒA': ['hoa', '='], 'SAI': ['sai', '✕'], 'CHƯA CHẤM ĐƯỢC': ['chua', '?'] };
const chip = (c: string) => `<span class="chip ${CH[c][0]}"><i aria-hidden="true">${CH[c][1]}</i>${c.charAt(0) + c.slice(1).toLowerCase()}</span>`;
const tip = (t: string) => ` data-tip="${esc(t)}" tabindex="0"`;
const fig = (t: string, svg: string, note?: string, lg = '') => `<figure><figcaption>${inl(t)}</figcaption>${lg}<div class="svgw">${svg}</div>${note ? `<p class="note">${inl(note)}</p>` : ''}</figure>`;
const lgd = (a: string, b: string) => `<div class="lg"><span><i class="c1"></i>${esc(a)}</span><span><i class="c2"></i>${esc(b)}</span></div>`;
const T = (x: number, y: number, s: string, c = '', a = 'start') => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${c}" text-anchor="${a}">${esc(s)}</text>`;
const barPath = (x0: number, x1: number, y: number, h: number) => { const r = Math.min(4, Math.abs(x1 - x0)); return x1 >= x0 ? `M${x0} ${y}H${x1 - r}q${r} 0 ${r} ${r}V${y + h - r}q0 ${r} ${-r} ${r}H${x0}Z` : `M${x0} ${y}H${x1 + r}q${-r} 0 ${-r} ${r}V${y + h - r}q0 ${r} ${r} ${r}H${x0}Z`; };

function bars(b: Extract<Block, { k: 'bars' }>) {
  const W = 960, L = 300, R = 70, rh = 30, H = b.d.length * rh + 8, lo = Math.min(0, ...b.d.map((x) => x.v)), hi = Math.max(0, ...b.d.map((x) => x.v));
  const x = (v: number) => L + (lo < 0 ? 60 : 0) + ((v - lo) / (hi - lo)) * (W - L - R - (lo < 0 ? 60 : 0));
  const g = b.d.map((d, i) => { const y = i * rh + 6, x0 = x(0), x1 = x(d.v), s = dd(d.v, b.dp); return `<g class="m"${tip(`${d.l}: ${s} ${b.unit}${d.tip ? ` · ${d.tip}` : ''}`)}><rect x="0" y="${y - 5}" width="${W}" height="${rh}" class="hit"/>${T(L - 12, y + 14, d.l, 'lab', 'end')}<path d="${barPath(x0, x1, y, 18)}" class="${d.v >= 0 ? 'pos' : 'neg'}"/>${T(d.v >= 0 ? x1 + 7 : x1 - 7, y + 14, s, 'val', d.v >= 0 ? 'start' : 'end')}</g>`; }).join('');
  return fig(b.t, `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.t)}">${g}<line x1="${x(0)}" x2="${x(0)}" y1="0" y2="${H}" class="ax"/></svg>`, b.note);
}
function line(b: Extract<Block, { k: 'line' }>) {
  const W = 960, H = 300, L = 56, R = 20, T0 = 26, B = 40, hi = 2000, n = b.y.length, x = (i: number) => L + (i / (n - 1)) * (W - L - R), y = (v: number) => T0 + (1 - v / hi) * (H - T0 - B);
  const pts = b.y.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`), im = b.y.indexOf(Math.max(...b.y));
  const gr = [0, 500, 1000, 1500, 2000].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gr"/>${T(L - 8, y(v) + 4, nf(v), 'tk', 'end')}`).join('');
  const tx = [1, 26, 52, 78, 104, 130].map((d) => T(x(d - 1), H - 20, String(d), 'tk', 'middle')).join('');
  const hit = b.y.map((v, i) => `<rect x="${(x(i) - 3.5).toFixed(1)}" y="${T0}" width="7" height="${H - T0 - B}" class="hit" data-tip="Ngày ${i + 1}: ${nf(v)} pallet${v > b.ref.v ? `, vượt ${nf(v - b.ref.v)}` : ''}"/>`).join('');
  return fig(b.t, `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.t)}">${gr}${tx}${T((L + W - R) / 2, H - 3, b.x, 'tk', 'middle')}<polygon points="${x(0)},${y(0)} ${pts.join(' ')} ${x(n - 1)},${y(0)}" class="area"/><line x1="${L}" x2="${W - R}" y1="${y(b.ref.v)}" y2="${y(b.ref.v)}" class="ref"/><polyline points="${pts.join(' ')}" class="ln"/><circle cx="${x(im)}" cy="${y(b.y[im])}" r="4.5" class="dot"/>${T(x(im) + 9, y(b.y[im]) + 4, `Đỉnh ${nf(b.y[im])}`, 'val bg')}${T(W - R, y(b.ref.v) - 7, b.ref.l, 'lab bg', 'end')}${hit}</svg>`, b.note);
}
function cols(b: Extract<Block, { k: 'cols' }>) {
  const W = 960, H = 280, L = 48, R = 10, T0 = 22, B = 36, hi = 500, bw = (W - L - R) / b.d.length, y = (v: number) => T0 + (1 - v / hi) * (H - T0 - B), top = [...b.d].sort((p, q) => q.v - p.v).slice(0, 2).map((x) => x.l);
  const g = b.d.map((d, i) => { const x0 = L + i * bw + (bw - 20) / 2, y1 = y(d.v); return `<g class="m"${tip(`Tuần ${d.l}: ${nf(d.v)} nghìn chai`)}><rect x="${L + i * bw}" y="${T0}" width="${bw}" height="${H - T0 - B}" class="hit"/><path d="M${x0} ${y(0)}V${y1 + 4}q0 -4 4 -4h12q4 0 4 4V${y(0)}Z" class="pos"/>${top.includes(d.l) ? T(x0 + 10, y1 - 6, nf(d.v), 'val', 'middle') : ''}${T(x0 + 10, y(0) + 16, d.l, 'tk', 'middle')}</g>`; }).join('');
  return fig(b.t, `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.t)}">${[0, 100, 200, 300, 400, 500].map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="gr"/>${T(L - 8, y(v) + 4, nf(v), 'tk', 'end')}`).join('')}${g}<line x1="${L}" x2="${W - R}" y1="${y(b.ref.v)}" y2="${y(b.ref.v)}" class="ref"/>${T(W - R, y(b.ref.v) - 26, b.ref.l, 'lab bg', 'end')}${T((L + W - R) / 2, H - 2, 'Tuần', 'tk', 'middle')}</svg>`, b.note);
}
function dumb(b: Extract<Block, { k: 'dumb' }>) {
  const W = 960, L = 230, R = 60, rh = 38, T0 = 30, H = T0 + b.d.length * rh + 28, lo = 0.91, hi = 0.985, x = (v: number) => L + ((v - lo) / (hi - lo)) * (W - L - R), bot = T0 + b.d.length * rh;
  const g = b.d.map((d, i) => { const y = T0 + i * rh + rh / 2; const l = d.b < d.a; return `<g class="m"${tip(`${d.l}: ${nf(100 * d.a, 1)}% → ${nf(100 * d.b, 1)}% (${dd(100 * (d.b - d.a), 1)} điểm)`)}><rect x="0" y="${y - rh / 2}" width="${W}" height="${rh}" class="hit"/>${T(L - 14, y + 4, d.l, 'lab', 'end')}<line x1="${x(d.a)}" x2="${x(d.b)}" y1="${y}" y2="${y}" class="con"/><circle cx="${x(d.a)}" cy="${y}" r="5.5" class="d1"/><circle cx="${x(d.b)}" cy="${y}" r="5.5" class="d2"/>${T(x(d.b) + (l ? -11 : 11), y + 4, `${nf(100 * d.b, 1)}%`, 'val bg', l ? 'end' : 'start')}</g>`; }).join('');
  return fig(b.t, `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.t)}">${[0.92, 0.94, 0.96, 0.98].map((v) => `<line x1="${x(v)}" x2="${x(v)}" y1="${T0}" y2="${bot}" class="gr"/>${T(x(v), bot + 18, `${nf(100 * v)}%`, 'tk', 'middle')}`).join('')}<line x1="${x(b.ref.v)}" x2="${x(b.ref.v)}" y1="${T0 - 6}" y2="${bot}" class="ref"/>${T(x(b.ref.v), T0 - 12, b.ref.l, 'lab', 'middle')}${g}</svg>`, b.note, lgd(b.la, b.lb));
}
function pair(b: Extract<Block, { k: 'pair' }>) {
  const W = 960, L = 180, R = 60, rh = 54, H = b.d.length * rh, hi = Math.max(...b.d.flatMap((d) => [d.a, d.b])), x = (v: number) => L + (v / hi) * (W - L - R);
  const g = b.d.map((d, i) => { const y = i * rh + 6; return `<g class="m"${tip(`${d.l}: ${b.la} ${nf(d.a, 1)}, ${b.lb} ${nf(d.b, 1)} ${b.unit}`)}><rect x="0" y="${y - 6}" width="${W}" height="${rh}" class="hit"/>${T(L - 12, y + 24, d.l, 'lab', 'end')}<path d="${barPath(L, x(d.a), y, 18)}" class="d1"/>${T(x(d.a) + 7, y + 14, nf(d.a), 'val')}<path d="${barPath(L, x(d.b), y + 20, 18)}" class="d2"/>${T(x(d.b) + 7, y + 34, nf(d.b), 'val')}</g>`; }).join('');
  return fig(b.t, `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(b.t)}">${g}<line x1="${L}" x2="${L}" y1="0" y2="${H}" class="ax"/></svg>`, b.note, lgd(b.la, b.lb));
}
const tbl = (h: string[], r: string[][], num: number[] = [], note?: string) => `<div class="tw"><table><thead><tr>${h.map((x, i) => `<th${num.includes(i) ? ' class="n"' : ''}>${inl(x)}</th>`).join('')}</tr></thead><tbody>${r.map((c) => `<tr>${c.map((x, i) => `<td${num.includes(i) ? ' class="n"' : ''}>${CH[x] ? chip(x) : inl(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${note ? `<p class="note">${inl(note)}</p>` : ''}`;
const ul = (t: string[], g = 'ul') => `<${g}>${t.map((x) => `<li>${inl(x)}</li>`).join('')}</${g}>`;
export const GON = (l: string) => l.replace(' — thay Laranja Grande', '').replace(" — thay L'astique", '').replace(' — thay Dose', '').replace(' (dòng mới)', '').replace('Penalty service level – ', 'Thưởng/phạt ').replace('Contracted sales – ', 'Hợp đồng ').replace('Payment terms', 'Payment terms (vốn)').replace(/^Stock$/, 'Tồn kho (vốn)').replace(/^Machines$/, 'Máy (vốn)');
function qd(q: QD) {
  const dc = q.dc.map(dcOf);
  return `<div class="vd">${chip(q.cham)}<p>${inl(q.chamVi)}</p></div><div class="g2"><div><h3>Đã nhập gì</h3>${tbl(['Ô trong game', 'Round 1', 'Round 2'], q.o)}<h3>Vì sao chọn</h3>${ul(q.viSao)}</div><div><h3>Kết quả ra sao</h3>${ul(q.ketQua)}<h3>Rút kinh nghiệm</h3>${ul(q.hoc)}</div></div>${dc.length ? `<h3>Nếu chọn khác thì sao <span class="tag m">model</span></h3>${tbl(['Đổi riêng ô này', 'Mức đã chọn hơn hay kém', 'Operating profit', 'Chủ yếu nằm ở'], dc.map((r) => [`${r.o}: ${r.tu} thay vì ${r.den}`, `${dd(100 * r.dRoi, 2)} điểm ROI`, deur(r.dOp), r.dong.slice(0, 4).map((l) => `${GON(l.label)} ${deur(l.d)}`).join('; ') || 'không dòng nào đổi quá €500']), [1, 2], 'Dấu + nghĩa là mức đã chọn ở R2 tốt hơn. Các dòng tiền ghi theo hướng: R2 trừ phương án kia.')}` : ''}`;
}
const blk = (b: Block): string => {
  switch (b.k) {
    case 'p': return `<p>${inl(b.t)}</p>`; case 'h': return `<h3>${inl(b.t)}</h3>`; case 'ul': return ul(b.t); case 'ol': return ul(b.t, 'ol');
    case 'box': return `<div class="box ${b.tone}">${inl(b.t)}</div>`; case 'table': return tbl(b.h, b.r, b.num, b.note);
    case 'stats': return `<div class="stats">${b.r.map((s) => `<div><span>${esc(s.l)}</span><strong>${esc(s.v)}</strong><small>${esc(s.s)}</small></div>`).join('')}</div>`;
    case 'bars': return bars(b); case 'line': return line(b); case 'cols': return cols(b); case 'dumb': return dumb(b); case 'pair': return pair(b); case 'qd': return qd(b.q);
  }
};
const CSS = `:root{color-scheme:light;--bg:#f4f5f3;--sf:#fff;--tx:#191919;--t2:#5c5f5d;--ln:#dfe2de;--c1:#257de0;--c2:#f47230;--neg:#d23b3c;--ac:#14532d}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:12px}body{margin:0;background:var(--bg);color:var(--tx);font:16px/1.55 "Segoe UI",system-ui,-apple-system,Roboto,"Helvetica Neue",Arial,sans-serif}
nav{position:fixed;inset:0 auto 0 0;width:270px;overflow:auto;background:var(--sf);border-right:1px solid var(--ln);padding:18px 0 40px;font-size:13.5px}nav b{display:block;padding:14px 18px 4px;font-size:13px;color:var(--ac)}nav a{display:block;padding:4px 18px;color:var(--t2);text-decoration:none;line-height:1.35}nav a:hover{color:var(--tx);background:var(--bg)}nav a.on{color:var(--tx);background:var(--bg);font-weight:600}
main{margin-left:270px;padding:24px}section{background:var(--sf);border:1px solid var(--ln);border-radius:6px;max-width:1160px;margin:0 auto 24px;padding:36px 44px 30px;min-height:calc(100vh - 48px);display:flex;flex-direction:column}
.kh{display:flex;justify-content:space-between;color:var(--t2);font-size:13.5px;margin-bottom:6px}h1,h2{font-size:29px;line-height:1.22;margin:0 0 4px;letter-spacing:-.01em;text-wrap:balance}.sub{color:var(--t2);margin:0 0 14px;font-size:17px}h3{font-size:16.5px;margin:20px 0 6px}p{margin:8px 0;max-width:86ch}ul,ol{margin:6px 0 10px;padding-left:22px;max-width:90ch}li{margin:5px 0}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:0 40px}.g2 h3:first-child{margin-top:12px}.vd{display:flex;gap:14px;align-items:center;margin:10px 0 4px;padding:10px 0;border-block:1px solid var(--ln)}.vd p{margin:0;font-weight:600}
.chip{display:inline-flex;gap:6px;align-items:center;white-space:nowrap;font-size:13.5px;font-weight:600;padding:2px 10px 2px 6px;border-radius:4px;background:#eceeeb}.chip i{font-style:normal;width:18px;height:18px;border-radius:50%;display:grid;place-items:center;color:#fff;font-size:12px;background:#5c5f5d}.chip.ok i{background:#0a7d1c}.chip.sai i{background:#c62f30}.chip.mp i{background:#9a6200}
.tag{font-size:12px;color:var(--t2);border:1px solid var(--ln);border-radius:3px;padding:0 5px;white-space:nowrap;font-weight:400}.tag.m{border-style:dashed;border-color:#9aa09b}
.nw{white-space:nowrap}.tw{overflow-x:auto;margin:8px 0}table{border-collapse:collapse;width:100%;font-size:14.5px;line-height:1.42}th{text-align:left;font-weight:600;color:var(--t2);border-bottom:1.5px solid #b9beb9;padding:6px 12px 6px 0;vertical-align:bottom}td{border-bottom:1px solid var(--ln);padding:7px 12px 7px 0;vertical-align:top}.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.note{font-size:13.5px;color:var(--t2);margin:4px 0 8px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:0 28px;margin:14px 0 10px}.stats div{border-top:3px solid var(--ac);padding-top:8px}.stats span,.stats small{display:block;color:var(--t2);font-size:13.5px}.stats strong{font-size:29px;font-weight:650;letter-spacing:-.02em}
.box{background:#fbf5e6;border-radius:5px;padding:12px 16px;margin:12px 0;max-width:92ch}
figure{margin:14px 0 6px}figcaption{font-weight:600;margin-bottom:6px}svg{width:100%;height:auto;display:block}.lg{display:flex;gap:20px;font-size:13.5px;color:var(--t2);margin-bottom:4px}.lg i{display:inline-block;width:11px;height:11px;border-radius:50%;margin-right:6px}.lg .c1{background:var(--c1)}.lg .c2{background:var(--c2)}
svg text{font-size:13.5px;fill:var(--tx)}svg .tk{fill:var(--t2);font-size:12.5px}svg .lab{fill:#3d403e}svg .bg{paint-order:stroke;stroke:#fff;stroke-width:5px}.val{font-weight:600}.pos,.d1{fill:var(--c1)}.d2{fill:var(--c2)}.neg{fill:var(--neg)}circle{stroke:#fff;stroke-width:2}.dot{fill:var(--c1)}.ax{stroke:#8b908c}.gr{stroke:#e8eae7}.ref{stroke:var(--t2);stroke-width:1.5;stroke-dasharray:6 4}.ln{fill:none;stroke:var(--c1);stroke-width:2;stroke-linejoin:round}.area{fill:var(--c1);opacity:.1}.con{stroke:#b9beb9;stroke-width:3}.hit{fill:transparent}.m:hover .hit,.m:focus .hit{fill:#f4f5f3}.m{outline:none}
#tip{position:fixed;z-index:9;background:#191919;color:#fff;font-size:13.5px;padding:6px 10px;border-radius:4px;pointer-events:none;opacity:0;max-width:340px}
@media(max-width:1000px){nav{display:none}main{margin:0;padding:10px}section{padding:22px 16px;min-height:0}.g2{grid-template-columns:1fr}.stats{grid-template-columns:1fr 1fr;gap:16px}h1,h2{font-size:23px}.svgw{overflow-x:auto}svg{min-width:680px}}
@media print{nav,#tip{display:none}main{margin:0;padding:0}section{border:0;min-height:0;break-after:page;padding:0}@page{size:A4 landscape;margin:12mm}}`;
const JS = `const t=document.getElementById('tip'),h=(e,s)=>{t.textContent=s;t.style.opacity=1;const w=t.offsetWidth;t.style.left=Math.max(6,Math.min(innerWidth-w-8,e.x+14))+'px';t.style.top=(e.y>innerHeight-70?e.y-44:e.y+16)+'px'};document.addEventListener('pointermove',e=>{const m=e.target.closest&&e.target.closest('[data-tip]');m?h({x:e.clientX,y:e.clientY},m.dataset.tip):t.style.opacity=0});document.addEventListener('focusin',e=>{const m=e.target.closest('[data-tip]');if(m){const r=m.getBoundingClientRect();h({x:r.left+r.width/2,y:r.top},m.dataset.tip)}});document.addEventListener('focusout',()=>t.style.opacity=0);
const s=[...document.querySelectorAll('section')],l=[...document.querySelectorAll('nav a')];let cur=0;(()=>{const o=new IntersectionObserver(x=>x.forEach(e=>{if(e.isIntersecting){cur=s.indexOf(e.target);l.forEach((a,i)=>a.classList.toggle('on',i===cur));const a=l[cur],n=a.parentNode;if(a.offsetTop<n.scrollTop||a.offsetTop>n.scrollTop+innerHeight-60)n.scrollTop=a.offsetTop-200}}),{rootMargin:'-20% 0px -75% 0px'});s.forEach(x=>o.observe(x))})();
document.addEventListener('keydown',e=>{const k=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(k&&s[cur+k])s[cur+k].scrollIntoView()});`;
export function dungHtml() {
  const nh = [...new Set(SLIDES.map((s) => s.nhom))];
  const nav = nh.map((n) => `<b>${n}</b>${SLIDES.filter((s) => s.nhom === n).map((s) => `<a href="#${s.id}">${esc(s.t.length > 74 ? `${s.t.slice(0, s.t.lastIndexOf(' ', 72))}…` : s.t)}</a>`).join('')}`).join('');
  const sec = SLIDES.map((s: Slide, i) => `<section id="${s.id}"><div class="kh"><span>${s.nhom}${PHONG.includes(s.nhom) && !s.id.startsWith('phong-') ? ' · quyết định' : ''}</span><span>${i + 1} / ${SLIDES.length}</span></div><${i ? 'h2' : 'h1'}>${inl(s.t)}</${i ? 'h2' : 'h1'}>${s.sub ? `<p class="sub">${inl(s.sub)}</p>` : ''}${s.b.map(blk).join('')}</section>`).join('\n');
  return `<!DOCTYPE html>\n<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Round 2: từng quyết định, kết quả và bài học</title><style>${CSS}</style></head><body><nav aria-label="Mục lục">${nav}</nav><main>${sec}</main><div id="tip" role="tooltip"></div><script>${JS}</script></body></html>\n`;
}
