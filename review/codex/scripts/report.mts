import {G,K,P,C,A,L,M,copy,patch,evaluate,d,read,S,root,write,round,apply,simulate,BASE,b,slipRoi} from './core.mts'
import {buildIssues} from '../../../src/model/issues.ts'
import assert from 'node:assert/strict'
const {out,interactions,extras}=read(S+'audit.json'),[base,safe,bal,att]=out,best=out.slice(1),g=bal.g,scan=read(S+'scan.json'),stats=read(S+'stats.json'),vp=read(S+'vp-result.json'),joined=read(S+'joined-result.json'),ui=read(S+'ui-check.json')
const fmt=(x,n=2)=>{assert(Number.isFinite(x));return x.toLocaleString('vi-VN',{minimumFractionDigits:n,maximumFractionDigits:n})},f=x=>fmt(x),m=x=>fmt(x,0),pc=x=>f(x)+'%',pct=x=>pc(100*x),ci=x=>fmt(x,4),diff=(x,n=2)=>(x>0?'+':'')+fmt(x,n),sg=x=>diff(x,0),short=['AT','CB','TC'],sku=K.map(k=>d.meta.skuNames[k].replace('Fressie ','').replace('1 liter','1L')),join=a=>a.join(' / '),v=x=>typeof x==='number'?String(x).replace('.',','):x,chg=(x,y,u='')=>x===y?'giữ '+v(y)+u:v(x)+u+' → '+v(y)+u
const a=[],add=(...t)=>a.push(...t,''),title=(n,s)=>add('#'.repeat(n)+' '+s),table=(h,t)=>{let head=h.split('|'),row=p=>{assert.equal(p.length,head.length,h);return '| '+p.map(k=>String(k).replaceAll('|',' · ')).join(' | ')+' |'};add(row(head),row(head.map(()=>'---')),...t.map(row))}
const tag=q=>[...q.bad.map(t=>({red:'đỏ',margin:'đệm',utilities:'điện/nước',rule:'ô cấm',juice:'nước ép',bias:'lệch dự báo',capacity:'tải',narrow:'bao bì',tank:'Tank'})[t]||t),...(q.web?.crit?.length?['đỏ web']:[])].join(', ')||'—'
const pair=q=>f(q.a)+' / '+f(q.v),note=q=>pair(q)+(tag(q)==='—'?'':' †')
const char=q=>q.replaceAll('"','""'),csv=(name,h,rows)=>write(root+name,'\uFEFF'+[h,...rows].map(r=>r.map(t=>'"'+char(String(t))+'"').join(';')).join('\r\n')+'\r\n')
csv('do_nhay.csv',['Nguồn','Phòng','Nhóm','Thử','ROI %','ROBUST %','Δ chính (điểm)','Δ ROBUST (điểm)','Thận trọng %','Trượt 1 %','Trượt 2 %','Cờ lọc sơ bộ','Đỏ eval'],scan.map(q=>['[model]',q.dept,q.group,q.name,fmt(q.a,4),fmt(q.v,4),diff(q.a-base.a,4),diff(q.v-base.v,4),fmt(q.c,4),fmt(q.h,4),fmt(q.j,4),tag(q),q.red.join(', ')]))
csv('tai_chinh.csv',['Nguồn','ID','Khoản mục (tên theo gốc)','Gốc €','AN TOÀN €','CÂN BẰNG €','TẤN CÔNG €','Δ CB − gốc €'],b.finance.rows.map(t=>['[model]',t.id,t.label,...out.map(q=>fmt(q.rows[t.id],2)),fmt(bal.rows[t.id]-base.rows[t.id],2)]))
const series=best.map((q,j)=>{
 const i=apply(patch(q.g)),r=simulate(i,d);assert.equal(ui[j].roi,q.a.toFixed(2));assert.equal(Object.keys(ui[j].tabs).length,6);assert(Object.values(ui[j].tabs).every(t=>!t.length))
 return Array.from({length:61},(_,k)=>100*slipRoi(i,r,k*.0005))
})
const color=['#2666aa','#007760','#c05118'],xx=x=>88+x*258,yy=y=>96+(32.5-y)*55
let svg=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 940 490" width="940" height="490" font-family="Segoe UI, Arial, sans-serif"><rect width="940" height="490" rx="16" fill="#f7fafc"/>']
const line=(x,y,X,Y,c,dash='',w=1)=>svg.push(`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`)
const txt=(x,y,t,c='#21394d',size=15,anchor='start',weight=400)=>svg.push(`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${t}</text>`)
txt(28,34,'ROI khi mức phục vụ của cả 6 SKU cùng giảm  [model]','#102f42',23,'start',700)
best.forEach((q,j)=>{let x=90+190*j;line(x,66,x+26,66,color[j],'',4);txt(x+36,71,q.name,color[j],15,'start',600)})
for(let y=27;y<=32;y++){line(88,yy(y),862,yy(y),'#d6e1e8');txt(73,yy(y)+5,y+'%','#436170',15,'end')}
for(let x=0;x<=3;x+=.5){line(xx(x),95,xx(x),yy(27),'#e4ebf0');txt(xx(x),427,v(x),'#365368',15,'middle')}
line(88,yy(28.5),862,yy(28.5),'#7b687b','5,5',1.5); txt(96,yy(28.5)-9,'Mốc CEO 28,5%','#69536d',14)
line(xx(1.3),99,xx(1.3),yy(27),'#687886','4,4')
txt(xx(1.3)+12,114,'Giao nhau ở khoảng 1,3 điểm','#344d65',15)
for(let [j,values] of series.entries()){
 svg.push(`<polyline fill="none" stroke="${color[j]}" stroke-width="3.5" stroke-linecap="round" points="${values.map((y,k)=>xx(k/20)+','+yy(y)).join(' ')}"/>`)
 for(let k of [0,20,40,60])svg.push(`<circle cx="${xx(k/20)}" cy="${yy(values[k])}" r="4.5" fill="${color[j]}"/>`)
 txt(874,yy(values[60])+[0,0,12][j],f(values[60]),color[j],14,'start',600)
}
txt(470,464,'Mức giảm SL so với model (điểm phần trăm)','#233e55',16,'middle',600)
write(root+'roi_theo_sl.svg',svg.join('\n')+'</svg>')
title(1,'35ff79c · TFC chính thức R2 · Phương án độc lập của Codex')
add('Commit \u006035ff79ccb588da1222d2a2ce5e6c0e384eb660fb\u0060 · main · PR #62 · 13/12/2026. Đã cập nhật origin/main, cài phụ thuộc, chạy verify, đạt **708/708** test trong 44 tệp [model]. Đã khôi phục dist, docs và src/data.')
add('**Chọn CÂN BẰNG nếu 8 CI và tool sản xuất khớp.** ROI 31,58%, ROBUST 29,76% [model]. So với mốc 28,5% của CEO, còn dư 1,26 điểm ROBUST và 0,35 điểm ở cột thận trọng. Chênh lệch so với gốc là +9,18 điểm ROI, +8,70 điểm ROBUST [model].')
add('**TẤN CÔNG** đạt 32,02% [model]. Đổi lại, biên giao Super chỉ 0,50 điểm. Nếu độ tin cậy của bao bì chưa rõ, xem bản giữ Tight ở mục 4. Nếu ngại máy hẹp, dùng trọn bộ **AN TOÀN** với Swiss Fill 2. Nhãn an toàn nói về máy và đệm giao hàng. Cân bằng vẫn đứng đầu khi xét ROBUST và ROI thận trọng.')
add('**Nguồn số.** [game] là dữ liệu official chép từ game. [model] gồm mô phỏng, điểm, chênh lệch, thống kê tìm kiếm và giả định thử sức chịu đựng. Nhãn trên bảng áp dụng cho mọi ô. Gốc là bộ đã nhập đầu R2, tức quyết định R1. Số R2 thực tế còn thiếu dữ liệu. Mọi giá trị tiền là euro. “Điểm” là điểm phần trăm nếu so 2 tỷ lệ.')
add('[game] R1 đội đạt **22,53%**, đội đầu **28,4%** theo OFFICIAL_R1_ANALYSIS.md §9. Tôi dùng thêm 28,5% làm mốc CEO muốn vượt. Chưa có kết quả đối thủ vòng này. Không thể suy hạng R2 từ điểm R1.')
add('[Tệp nạp trọng tài](r2_phuong_an.json) · [Độ nhạy từng phép thử](do_nhay.csv) · [54 dòng tài chính](tai_chinh.csv) · [Bảng nhập game](#nhap) · [Điều cần đo](#do)')
title(2,'1. Ba bộ quyết định và xếp hạng')
add('[model] ROBUST = (thận trọng + trượt 1 + trượt 2) / 3, tính trước làm tròn. Trọng tài lấy SL thấp hơn giữa 2 cách dự báo theo SKU cho cột thận trọng. Hai cột trượt dùng slipRoi trên cả 6 SKU. Chỉ thay doanh thu, giữ vốn. Chúng là phép thử độc lập, không cộng dồn.')
table('Bộ|ROI chính|Thận trọng|Trượt 1|Trượt 2|ROBUST|Δ ROBUST với gốc|Xếp',out.map((q,j)=>[q.name,...[q.a,q.c,q.h,q.j].map(pc),'**'+pc(q.v)+'**',j?diff(q.v-base.v):'—',['—',3,1,2][j]]))
add('[model] Sales dùng doanh thu thực thu như eval. Purchasing dùng CI trung bình. Ops là chi phí sản xuất và kho chia doanh thu. SC là vốn tồn kho. Cách tính điểm Purchasing và Ops còn là xấp xỉ.')
table('Bộ|OP €|Investment €|Revenue € = Sales ↑|Pur ↓|Ops ↓|SC € ↓|Hợp đồng €',out.map(q=>[q.name,m(q.op),m(q.inv),m(q.rev),ci(q.roles[0]),pct(q.roles[1]),m(q.roles[3]),m(q.ct)]))
add('**Giới hạn 32%** [model]. Tấn công hơn Cân bằng '+diff(att.a-bal.a)+' điểm ROI chính nhưng mất '+f(bal.v-att.v)+' điểm ROBUST. Khi cả 6 SKU trượt khoảng 1,3 điểm, 2 bộ cùng còn 30,39%. Ở mức trượt 2,5 điểm, Tấn công chỉ còn 28,36%, Cân bằng còn 29,09%.')
add('![ROI của ba bộ theo độ trượt SL](roi_theo_sl.svg)')
table('[model] Giảm SL toàn bộ|0,5 đ|1,3 đ|1,7 đ|2,5 đ|3 đ',best.map((q,j)=>[q.name,...[10,26,34,50,60].map(k=>pc(series[j][k]))]))
title(3,'Từ hợp đồng đến lợi nhuận')
add('[model] Khoản tăng lớn đến từ giá trị hợp đồng. Thưởng giảm vì đội hứa cao hơn. SAVE đóng góp '+sg(bal.rows.r2-base.rows.r2)+' € hợp đồng. Chi phí lao động cố định đóng chai giảm '+m(base.rows.r12-bal.rows.r12)+' €. Vốn máy tăng '+m(bal.rows.r41-base.rows.r41)+' €. Vì thế cần xem riêng lợi nhuận và vốn.')
let rows=[['Giá trị hợp đồng',q=>q.ct],['Thưởng ròng',q=>q.rev-q.ct],...Object.entries({'t-rev':'Thực thu','t-pur':'Mua hàng','t-prod':'Sản xuất','t-cogs':'Giá vốn','t-gm':'Lãi gộp','t-ind':'Chi phí gián tiếp',r23:'Trong đó tràn kho NL',r26:'Tràn kho TP',r27:'Hủy hàng',r24:'Bồn ngoài',r37:'Phân phối','t-op':'Lợi nhuận hoạt động',r40:'Vốn tồn kho',r41:'Vốn máy',r42:'Vốn thanh toán','t-inv':'Tổng vốn'}).map(([k,n])=>[n,q=>q.rows[k]])]
table('[model] €|Gốc|An toàn|Cân bằng|Tấn công|Δ CB với gốc',rows.map(([n,fn])=>[n,...out.map(q=>m(fn(q))),sg(fn(bal)-fn(base))]))
add('Các dòng con đã nằm trong tổng. Chi phí dương là khoản phải trả. Với Cân bằng, tăng lãi gộp '+m(bal.rows['t-gm']-base.rows['t-gm'])+' € trừ chi phí gián tiếp tăng '+m(bal.rows['t-ind']-base.rows['t-ind'])+' € cho ra OP tăng '+m(bal.op-base.op)+' € [model]. Sai khác 1 € có thể do làm tròn.')
write(root+'r2_phuong_an.md',a.join('\n'))
title(2,'2. Cách tìm và lý do loại')
add('[model] Chấm **'+m(stats.total)+'** cấu hình JSON khác nhau sau khi bỏ '+m(stats.duplicates)+' lượt trùng. '+m(stats.counts.ok)+' bộ qua lọc sơ bộ, '+m(stats.total-stats.counts.ok)+' bộ bị loại. Có **'+m(stats.illusion)+' bộ** vướng ít nhất 1 điều kiện chống lợi ảo hoặc giới hạn kỹ thuật dưới đây, có thể đồng thời đỏ hoặc thiếu CI. Chỉ số này chưa tính các rủi ro định tính như mất thưởng khi đổi NCC.')
add('Ưu tiên phân loại một lần theo thứ tự dưới đây. Cột cuối cho biết tổng số có cờ kể cả khi còn cờ khác [model].')
table('Nhóm|Bị loại lần đầu|Có cờ, kể cả trùng',[
 ['Đỏ eval',m(stats.counts.red),m(stats.overlap.red)],['CI ngoài table/game',m(stats.counts.CI),m(stats.overlap.CI)],
 ['Chống lợi ảo và kỹ thuật',m(stats.uniqueRisk),m(stats.illusion)],
 ['Đệm SL mỏng',m(stats.onlyMargin),m(stats.overlap.margin)]
])
add('[model] Trong số có thể trùng, '+m(stats.overlap.utilities)+' tăng giờ rửa hoặc chạy máy, '+m(stats.overlap.capacity)+' quá tải, '+m(stats.overlap.juice)+' hạ chất lượng Orange/Mango, '+m(stats.overlap.tank)+' đổi intake cùng Tank, '+m(stats.overlap.bias)+' chủ động lệch forecast, '+m(stats.overlap.narrow)+' hạ chất lượng bao bì với TopSpeed, '+m(stats.overlap.rule)+' đổi frozen, shortage, hứa dưới 80% hoặc interval 1. Riêng cảnh báo đỏ ghi nhận '+m(stats.alerts['sc-sl'])+' lần giảm SL SKU và '+m(stats.alerts['sc-age'])+' lần vượt tuổi cho phép.')
add('**Phương pháp [model].** Dùng OFFICIAL_R2=1, apply, report, slipRoi và BASE của scripts/eval.ts, simulate với src/data/official/round0.json. Không gán ciGame. Một cấu hình được nhận diện bằng 96 bit đầu của SHA-256 trên patch. Chỉ tính các lượt có trong nhật ký tìm kiếm. Các phép đo lại, tháo nhóm và thay giả định không cộng thêm vào cỡ mẫu.')
add('Quét từng nhóm. Chạy tiến hóa với 4 seed 371, 142, 721, 250. Mỗi lượt tạo 160 cá thể đầu, giữ 25 cá thể tốt, sinh 90 con mỗi thế hệ, giữ tối đa 84 cá thể khác nhau. Lai điều khoản, tồn kho, máy và danh mục. Đột biến 1–4 lần. Sau 56–65 thế hệ, leo đồi và quét lưới cục bộ. Có nhánh giữ Swiss Fill, nhánh tối đa ROBUST, nhánh tìm ROI chính lớn trong vùng ROBUST cao. Đây là kết quả tốt nhất tìm được theo từng tiêu chí, chưa có chứng minh tối ưu toàn cục.')
let st=stats.stages
table('[model] Chặng|Bộ mới',[
 ['Độ nhạy, gồm gốc',m(st.scan)],['Tiến hóa',m(st.evo)],['Tinh chỉnh và thử biên',m(st.a+st.e)],['Kiểm ngưỡng web và chọn ứng viên',m(st.w+st.f+st.max)],['4 VP và ghép',m(st.vp)],['Tương tác theo nhóm',m(st.joined)],['Lưới cuối quanh các bộ mạnh',m(st.fine)]])
add('**Điều kiện tự thêm [model].** Không tăng giờ rửa so với 7,75 giờ/tuần hoặc giờ chạy so với 94,47 giờ/tuần. Giữ forecast sát nhu cầu dự báo, làm tròn bước 5%. Giữ bao bì High khi dùng TopSpeed. Đệm SL trung tâm tối thiểu 0,5 điểm cho Super/Convi, 2,2 điểm cho SAVE. Bộ cuối dùng kho không quá 97% ở trung tâm và từng NL sẵn có ít nhất 99%. Không bỏ cặp bán, không dual, không cắt kiểm tra Mango và Vitamin C. Đây là các lựa chọn thận trọng của tôi. Tôi vẫn chạy các đối chứng phá điều kiện để đo hệ quả.')
add('Kiểm sâu trên ứng viên dẫn đầu. Ba bộ cuối đều qua 2 biên khuyến mãi, không hứa vượt SL, không đỏ eval lẫn web ở trung tâm và 2 biên. Với Tấn công, ở biên cao Super chỉ còn dư 0,44 điểm [model]. Các thử nghiệm hỏng máy và giao NL xấu ở mục 4 là tình huống giả định để đo thiệt hại. Không xếp chúng như bộ đủ điều kiện.')
title(3,'Các số cao hơn đã gạt ra')
add('[model] Web có thêm bảng vấn đề từng phòng. src/model/issues.ts gắn đỏ khi thuê ngoài kỳ vọng vượt **0,05 giờ/tuần** hoặc tăng ca trên 10% giờ ca. Ngưỡng này do ứng dụng đặt. Gốc thuê 0,333 giờ, dù eval báo không đỏ. Tôi áp dụng cả hai kiểm tra. Sai khác giữa 0,048 và 0,055 giờ quá nhỏ để coi là ranh giới an toàn vật lý.')
table('Thử riêng, không nộp|ROI|ROBUST|Thuê ngoài trung tâm → KM cao, giờ/tuần|Vì sao loại',extras.map((e,j)=>[['Heavy cả 3 khách, TopSpeed 1','Swiss Fill 2, Heavy Convi và SAVE','TopSpeed 1, hạn 70%'][j],pc(e.a),pc(e.v),ci(e.outs)+' → '+ci(e.hi),j===2?'Đỏ web khi KM cao':'Đỏ web ở trung tâm']))
add('Cấu hình có ROBUST 30,65% [model] cao nhất qua lọc đầu. Tôi giữ kiểm tra Mango và Vitamin C vì phần lợi khi tắt chỉ đến từ giảm công kiểm tra trong model. Đổi 2 ô này cho Cân bằng ra **'+note(bal.lab.at(-1))+'** và Tấn công **'+note(att.lab.at(-1))+'** (ROI / ROBUST, %). Model chưa tính đầy đủ rủi ro hàng lỗi. Không lấy khoản đó để nâng điểm.')
title(2,'3. Giao hàng, sản xuất và tồn kho')
add('[model] Cột khách ghi SL hứa → SL order lines dự báo. Số trong ngoặc là biên còn lại, theo điểm. Thử riêng SAVE trừ 1,7 điểm giao thực hiện. Giữ nguyên sản lượng, vốn, 2 khách khác. Tính lại thưởng/phạt bằng đường CI SAVE trong ciLookup.ts. Kiểm lại trường hợp trừ 0 cho kết quả trùng model.')
table('Bộ|Super|Convi|SAVE|SAVE sau trượt|Dư SAVE|Mất thưởng €|ROI riêng SAVE −1,7',out.map(q=>[q.name,...q.sales.map((t,j)=>fmt(100*t.promised,0)+' → '+f(q.sl[j])+' (+'+f(q.marg[j])+')'),pc(q.save.sl),diff(q.save.gap),m(q.save.loss),pc(q.save.roi)]))
add('R1 [game] hứa 92% cả 3 khách. SAVE chốt 20.00, SL game thấp hơn dự báo khoảng 1,7 điểm [model so game]. Cân bằng chốt 14.00 và hứa 96%. Sau cú trượt đó SAVE vẫn dư 0,72 điểm [model]. Giữ thêm đệm cho Super/Convi giúp cột thận trọng. Nếu ép hứa sát hơn theo ngưỡng 0,5 và 2,2 điểm, Cân bằng đổi thành '+join(bal.lab.find(t=>t.name==='SL sát hơn').g.s.map(s=>s[0]))+'%, ROI / ROBUST là '+note(bal.lab.find(t=>t.name==='SL sát hơn'))+'% [model].')
const kpi=(q,n)=>q.kpi.find(t=>t[0]===n)[1]
table('[model] Vận hành|Gốc|An toàn|Cân bằng|Tấn công',[
 ['Giờ chạy / tuần',q=>f(q.run)],['Giờ rửa trộn / tuần',q=>f(q.wash)],['Tải máy trộn',q=>pct(q.mix.utilization)],['Tổng giờ cần / 144 giờ ca',q=>f(q.line.needHours)],['OT giờ/tuần',q=>f(q.ot)],['Thuê ngoài giờ/tuần',q=>ci(q.outs)],['Đúng kế hoạch',q=>pct(q.ad)],['NL sẵn có thấp nhất',q=>pc(Math.min(...q.av))],['Kho NL',q=>pct(q.sw)],['Kho TP',q=>pct(q.fw)],['Tỷ lệ lỗi thời',q=>pct(kpi(q,'Obsolete products (%)'))],['Dư tuổi nhỏ nhất, tuần',q=>f(q.minAge)],['Cảnh báo vàng liên phòng / trong phòng',q=>q.web.yellow.length+' / '+q.web.issues.length]
].map(([name,fn])=>[name,...out.map(fn)]))
add('Đã chạy Chrome ẩn trên bản sao cục bộ dist/index.html, chế độ solo, mock. Kiểm các tab Ops, Supply Chain, Purchasing, Sales, Finance và Round 2 mới. **0 cảnh báo đỏ trong 18 lượt mở** cho 3 bộ [model]. Đồng thời kiểm crossWarnings và buildIssues trực tiếp. Cờ vàng còn ở tràn kho và thời vụ, lỗi thời SKU, giao nguyên liệu, vận chuyển PET, loại Vitamin C, lot, frozen, đổi promotion và NCC. Xem [kết quả web](scripts/ui-check.json).')
add('Tồn kho là điểm yếu. Cân bằng dùng 96,99% kho NL, dự kiến mất 14.626 € tràn kho TP [model]. Tỷ lệ lỗi thời 4,75% cao hơn gốc 4,00% [model]. Kết quả R1 đã chênh riêng khoản tràn TP tới 11.415 € giữa game và model. Không nên cắt thêm kho chỉ vì ROI chính.')
title(2,'4. Nếu giả định sai')
add('[game] Heavy tăng 4,0–5,5%, Middle 1,5–2,0%, Light 0,5–1,0%, có hệ số theo khách và SKU. [model] Thử hai đầu Heavy và Middle, giữ nền Light như lúc hiệu chỉnh, giữ nguyên forecast đã nhập. Chỉ Heavy có trong 3 quyết định mới. Thử riêng hệ số hỏng máy Narrow từ 1,25 lên 2,00. Thử riêng cả 5 NCC giao đúng hạn thấp hơn dự báo 5 điểm. Các mức trên là phép thử, chưa có xác suất game.')
add('[model] Mỗi ô ghi **ROI / ROI nếu thêm SAVE trượt 1,7 điểm**, đơn vị %. Dấu † có đỏ khi chịu cú sốc. Cột cuối mô tả cờ của phép thử trước khi trừ SAVE.')
table('Kịch bản|An toàn|Cân bằng|Tấn công|Báo động',bal.stress.map((s,j)=>[s.name,...best.map(q=>{let t=q.stress[j];return f(t.a)+' / '+f(t.save.roi)+(t.red.length?' †':'')}),['Không','Không','CB, TC vượt ngưỡng thuê ngoài và giảm SL. TC hụt Super, Convi','Cả 3 giảm SL SKU','Kết hợp các cờ trên'][j]]))
add('Gộp = KM thấp + giao NL kém 5 điểm + hỏng Narrow ×2 [model]. Với Cân bằng, giờ hỏng từ '+f(bal.line.breakdown)+' lên '+f(bal.stress[2].br)+' giờ/tuần. Nếu còn trượt SAVE, ROI gộp còn '+pc(bal.stress[4].save.roi)+'. Đây là phép thử bất lợi, chưa phải mức sàn. Nếu hụt thêm khoản tràn TP 11.415 € và Water 15.542 € như sai số R1, không bù chênh Energy, ROI gộp còn khoảng **'+pc(bal.stress[4].save.roi-100*(11415+15542)/simulate(apply(patch(bal.g)),d).finance.investment)+'** [model, quy đổi hai khoản theo vốn trung tâm].')
add('**Bản ít phụ thuộc giả định** [model]. Đổi về Swiss Fill 2 để tránh tolerance hẹp. Đưa 3 mức promotion về Light và forecast về 0% để bỏ phần tăng cầu ước tính. “Mua R1” khôi phục 5 hợp đồng, giữ SS và lot của bộ đang thử. Dấu † là biến thể không qua một hay nhiều bộ lọc. Số trong ô là ROI / ROBUST, đơn vị %.')
const lab=(q,n)=>q.lab.find(t=>t.name===n)
table('Bỏ phụ thuộc|An toàn|Cân bằng|Tấn công',['Swiss Fill 2','Light ×3','Swiss Fill 2 + Light','Khôi phục mua R1','Swiss Fill 2 + Light + mua R1','Tight tối ưu','Kho gốc'].map(n=>[n,...best.map(q=>lab(q,n)?note(lab(q,n)):'Đã dùng Tight')]))
add('Đổi riêng máy sang Swiss Fill 2 ở CB và TC làm đỏ web do thuê ngoài. Đổi riêng KM về Light ở AT làm đỏ SL SKU. Bản kết hợp **Swiss Fill 2 + Light + mua R1** qua lọc cho cả 3. Nó vẫn chịu sai số chung của dự báo SL và chi phí. Không có căn cứ gọi đây là ROI bảo đảm.')
add('**Đường lui nếu AA Packs chưa chắc** [model]. Lấy Cân bằng, dùng Tight High, Truck, FTL, 2 days, 8 tuần, 82%, CI 0,9342. Kho NL / TP là 415 / 1.320. Pack SS / lot là 2,9 / 1,9 tuần. Lô Mango 2,5 tuần. Giữ mọi ô khác của Cân bằng. ROI 31,53%, ROBUST 29,71%. Chênh ROBUST chỉ '+f(bal.v-lab(bal,'Tight tối ưu').v)+' điểm tính trên số chưa làm tròn. Nếu mỗi phép thử ROBUST của AA Packs mất thêm khoảng '+m((bal.v-lab(bal,'Tight tối ưu').v)*bal.inv/100)+' € chi phí so với Tight, giữ mọi yếu tố khác và vốn, lợi thế này biến mất. Chọn bản Tight nếu chưa kiểm được chất lượng và khả năng giao của AA Packs. [Tệp so sánh bản Tight](scripts/du_phong_tight.json).')
write(S+'du_phong_tight.json',JSON.stringify([bal,att].map(q=>({name:q.name+' · giữ Tight',patch:patch(lab(q,'Tight tối ưu').g)})),null,2)+'\n')
const stronger=read(S+'fine5-result.json').top[0]
add('**Nếu lo 5 NCC cùng giao kém** [model]. Một đối chứng riêng với Swiss Fill 2 đạt '+pc(stronger.a)+' / '+pc(stronger.v)+' và qua kiểm SL khi giảm 5 điểm độ tin cậy. Bộ này đổi thêm kho, tồn, hợp đồng và hạn dùng. Giá phải trả so với AT là '+f(safe.v-stronger.v)+' điểm ROBUST. [Chi tiết phép thử](scripts/fine5-result.json).')
write(root+'r2_phuong_an.md',a.join('\n'))
title(2,'5. Độ nhạy và xung đột giữa 4 VP')
add('[model] Thử từng nhóm trên gốc. Khi đổi khuyến mãi hoặc danh mục, tự đặt lại dự báo gần cầu nhất. Xếp theo chênh ROBUST. Lấy biến thể tốt nhất qua lọc sơ bộ của từng nhóm. Nếu không có, giữ 1 số đối chứng ở cuối và ghi lý do. Bảng này đo độ nhạy. Chưa áp kiểm tra web sâu vì ngay gốc cũng đỏ ops-line.')
const rename={rmPalletLocations:'Ô kho NL',fgPalletLocations:'Ô kho TP',rmFte:'FTE kho NL',fgFte:'FTE kho TP',intakeDays:'Intake',preventiveMaintenance:'Bảo trì',breakdownTraining:'Đào tạo',shifts:'Số ca',smed:'SMED',increaseSpeed:'Tăng tốc',mixer:'Máy trộn',bottlingLine:'Dây chuyền'}
const plot=[...new Set(scan.slice(1).map(q=>q.group))].map(group=>{
 let t=scan.filter(q=>q.group===group).sort((a,b)=>b.v-a.v),best=t.find(q=>!q.bad.length)||t[0]
 return {...best,len:t.length}
}).sort((a,b)=>Number(!!a.bad.length)-Number(!!b.bad.length)||b.v-a.v)
table('Phòng|Nhóm|Lượt|Thay đổi trên gốc|ROI %|Δ chính|ROBUST %|Δ ROBUST|Lý do loại',plot.map(q=>{
 let name=q.name
 if(['SS NL','SS TP','Lô NL'].includes(q.group))name=name.replace('.',',')+' tuần'
 if(['SL chung','Hạn chung','Hạn dùng','SL','Đúng hạn','Forecast'].includes(q.group))name+='%'
 if(rename[q.group])name=name.replace(q.group+' ','').replace('false','Tắt')
 if(q.group==='Chia dây chuyền')name='Swiss Fill 2 + MultiFlex 1, 3+2 ca'
 if(q.group==='Chia trộn')name='Fruitmix MQ + FMM 4000'
 if(q.group==='Kiểm NL')name='Tắt '+name
 return [q.dept,rename[q.group]||q.group,q.len,name,f(q.a),diff(q.a-base.a),f(q.v),diff(q.v-base.v),tag(q)]
}))
add('Trong 1.105 lượt, 339 qua lọc đầu [model]. Mức hứa chung 95% là thay đổi đơn lẻ mạnh nhất. Tăng hứa riêng SAVE lên 95% có giá trị lớn vì hợp đồng này chiếm '+pct(base.rows.r2/base.ct)+' doanh số hợp đồng gốc. Hạ Vitamin C xuống Poor, bỏ kiểm hàng hoặc bẻ dự báo đều bị gạt ở vòng quyết định. Model chưa phản ánh đầy đủ cái giá về chất lượng.')
add('Đã thử 4 dây chuyền, 3 máy trộn, 1–5 ca, cả 5 ô kiểm NL, bảo trì, huấn luyện và các tùy chọn theo máy. Đã quét 1–25 ngày cho từng SKU, SS và lô theo NL, SS TP, frozen 1–6 tuần. Đã thử 22 NCC gồm 5 NCC gốc, các tuyến vận chuyển khả dụng, đơn vị, hạng chất lượng, cửa sổ, thanh toán 1–8 và độ tin cậy. Sales thử đủ 6 điều khoản mở mỗi khách, 15 ô danh mục, forecast, shortage. Chưa thử mọi tổ hợp có thể có.')
title(3,'Từng VP tự tối ưu rồi ghép')
add('[model] Mỗi VP đổi riêng phòng mình. Pur giảm CI. Ops giảm tỷ lệ chi phí. Sales tăng giá trị hợp đồng theo bài học R1. SC giảm vốn tồn. Tách riêng doanh thu thực thu đúng điểm Sales của trọng tài. Bảng ghi biến động so với gốc. Tỷ lệ Ops tính bằng điểm, CI là chênh chỉ số.')
const vpNames=['Purchasing','Operations','Sales','Supply Chain','Ghép 4 bộ riêng','Cân bằng']
table('Đề xuất|Δ CI ↓|Δ Ops ↓|Δ hợp đồng € ↑|Δ thu € ↑|Δ tồn € ↓|Δ vốn €|ROI %|ROBUST %|Cờ sơ bộ',[...vp,bal].map((q,j)=>[vpNames[j],diff(q.roles[0]-base.roles[0],4),diff(100*(q.roles[1]-base.roles[1])),sg(q.ct-base.ct),sg(q.rev-base.rev),sg(q.roles[3]-base.roles[3]),sg(q.inv-base.inv),f(q.a),f(q.v),tag(q)]))
add('1. **Pur** trả sau 1 tuần cả 5 hợp đồng để giảm CI. Chuyển PET sang L’astique, Mango sang Home Grown. Vốn tăng '+m(vp[0].inv-base.inv)+' €. Điều này giải thích vì sao CB vẫn trả sau 8 tuần [model].',
'2. **Ops** chọn TopSpeed 1, kho 390 / 1.310, tắt kiểm Mango và Vitamin C. Tỷ lệ chi phí giảm '+f(100*(base.roles[1]-vp[1].roles[1]))+' điểm. Doanh thu giảm '+m(base.rev-vp[1].rev)+' €. CB giữ kiểm hàng [model].',
'3. **Sales** chọn 97 / 98 / 95%, thu tiền sau 6 tuần, bán Box. Tăng hợp đồng '+m(vp[2].ct-base.ct)+' € nhưng tăng vốn '+m(vp[2].inv-base.inv)+' €. CB thu sau 1 tuần [model].',
'4. **SC** đưa SS Orange về 2,8 tuần, lô Mango còn 0,2 tuần. Giảm vốn tồn '+m(base.roles[3]-vp[3].roles[3])+' €, mất '+m(base.rev-vp[3].rev)+' € thực thu [model].')
add('Ghép cơ học làm Super và Convi hụt '+f(-vp[4].marg[0])+' và '+f(-vp[4].marg[1])+' điểm so với hứa. Cờ sc-sl đỏ, dùng Pack Middle với TopSpeed. Loại. CB cải thiện cả 4 điểm phòng so với gốc [model].')
title(2,'6. Đòn bẩy mới, tương tác và đóng góp')
add('[model] Nhóm thử ghép có lặp giữa các điểm xuất phát. Lượt dưới đây là lượt đưa vào nhóm, đã tính khử trùng riêng trong tổng 171.333. Dòng nhiều máy, danh mục, dual lấy đại diện tốt theo ROBUST với lọc đầu và ngưỡng thuê ngoài trung tâm. Chưa tính chúng là đủ điều kiện nộp.')
table('Nhóm|Lượt|Qua lọc đầu|Còn sau kiểm thuê ngoài|ROI / ROBUST, %|Quyết định',[
 ['2L','2 dây chuyền','Bỏ. Chi phí máy và vốn cao.'],['3L','3 dây chuyền','Bỏ. Chia tiếp làm mất thêm lợi nhuận.'],['2M','2 máy trộn','Bỏ. Máy chính còn dư công suất.'],['3M','3 máy trộn','Bỏ. Đầu tư dư.'],['cat','Bỏ cặp hoặc SKU','Bỏ. Tốt nhất nhóm bỏ Super × O/Mango 1L. CI chưa đo.'],['dual','NCC phụ','Bỏ. Đại diện dùng Fruta del Sol cho Mango. Độ phủ còn giả định.'],['forecast','Forecast × SS','Chọn % gần cầu. Điểm tốt nhất nhóm là trường hợp không bẻ dự báo.']
].map(([k,n,why])=>[n,...joined.counts[k].map(m),pair(joined.tags[k]),why]))
add('Chia thêm máy đã thử extraLines, extraMixers, skuLine và skuMixer cho nhiều nhóm 1L, PET, cặp nhỏ và SKU riêng. Thử bật/tắt tăng tốc và SMED, thêm tối đa 2 dây chuyền và 2 máy trộn. Không suy diễn dây chuyền trùng loại chưa có trên web. Mỗi NCC phụ tốn 40.000 €/năm [game]. Hệ số bao phủ 1 [model] chưa được xác nhận.')
let list=scan.filter(q=>q.group==='Niêm yết'&&['Laranja Grande','Dose'].includes(q.name))
table('[game] Niêm yết R2|CI niêm yết [game]|ROI / ROBUST % [model]|Lý do bỏ',list.map(q=>[q.name,q.name==='Dose'?'1,1902':'0,9820',pair(q),q.name==='Dose'?'Poor, Tank, giờ máy vượt gốc':'Orange Poor, Tank, vi phạm chất lượng']))
add('**Promotion và forecast** [model]. CB dùng None / None / Heavy. So với trả lại Light ở cả 3 và forecast 0%, tăng '+f(bal.a-lab(bal,'Light ×3').a)+' điểm chính và '+f(bal.v-lab(bal,'Light ×3').v)+' điểm ROBUST. Tăng forecast 5% cho 3 SKU 1L. Khách SAVE mua nhiều 1L. PET tăng ít, giữ 0%. Web game cần nhập forecast riêng. Dùng cả 6 SKU cho mọi khách được mở.')
title(3,'Tương tác quanh Cân bằng')
add('[model] Mỗi hàng là một thí nghiệm. Số 0 giữ CB. A, B, C là các thao tác dưới đây, AB là làm cả hai. Mỗi ô ghi ROI / ROBUST theo %. Dấu † là có cờ loại. Gạch ngang là không có yếu tố thứ ba.')
add('1. A hứa lại 92% cả 3. B trả SS TP về gốc. C trả interval về gốc.',
'2. A giảm máy chính còn 3 ca. B thêm FMM 4000. C thêm MultiFlex 1 chạy 1 ca có SMED và speed. Cả hai máy phụ nhận O/Mango 1L và O/C-power PET ở công đoạn tương ứng.',
'3. A đặt forecast 0% cả 6. B trả SS TP về gốc.',
'4. A bỏ Super × O/Mango 1L và chỉnh dự báo. B mở kho TP về 1.465.',
'5. A đổi PET sang L’astique. B đổi cam kết PET lên 93%. C tăng SS PET từ 1,4 lên 1,9 tuần.')
table('Nhóm|0|A|B|AB|C|AC|BC|ABC',interactions.map(x=>[x.name,...['0','A','B','AB','C','AC','BC','ABC'].map(k=>{let t=x.results.find(q=>q.key===k);return t?note(t):'—'})]))
add('3 ca đẩy ROI chính lên 32,58% nhưng giảm SL và đỏ. Thêm máy trộn lẫn dây chuyền không cứu được ROBUST. Tăng SS PET giúp L’astique hết đỏ, song chiếm thêm vốn. Bỏ một cặp của Super vẫn kém CB khi trả kho về gốc. Hạ forecast về 0% trong khi vẫn chạy Heavy tạo số đẹp ở cột chính, làm hỏng đệm SL [model].')
title(3,'Bỏ từng nhóm khỏi từng phương án')
add('[model] Đặt riêng nhóm về giá trị gốc, giữ nguyên phần còn lại. Xếp giảm dần theo số điểm ROI chính mất đi. Số dương là đóng góp. Số âm nghĩa là bỏ nhóm sẽ tăng ROI chính. Phải xem cùng cờ và ROBUST. Không cộng các hàng. Dòng “NCC + cam kết” đã bao gồm 2 dòng kiểm riêng tên NCC và cam kết. Các ô giữ nguyên tạo chênh 0 nên lược khỏi bảng.')
add('“Đỏ” là cảnh báo eval. “Đỏ web” là vấn đề trên giao diện. “Đệm” là thấp hơn ngưỡng dự phòng. “CI” cần đo Negotiate trước, điểm chỉ dùng chẩn đoán. “Điện/nước” là vượt giờ gốc. Chi tiết từng ID ở [nhật ký kiểm](scripts/audit.json).')
for(let q of best){
 title(4,q.name)
 table('Bỏ nhóm|ROI còn %|Mất chính|ROBUST còn %|Mất ROBUST|Cờ khi bỏ',q.abl.map(t=>[t.name,f(t.a),diff(t.da),f(t.v),diff(t.dv),tag(t)]))
}
add('Điểm mấu chốt [model] là hứa SL và chọn khuyến mãi. Riêng CB, đảo interval về gốc đẩy ROI chính lên 32,19% nhưng làm đỏ. Không áp dụng rút chu kỳ đồng loạt của R1 cho bộ máy và mức hứa mới. Thử đồng bộ hạn 72% cho CB cũng đỏ tuổi tồn và thuê ngoài. Chốt 69% cho cả 3.')
write(root+'r2_phuong_an.md',a.join('\n'))
add('<a id="nhap"></a>')
title(2,'7. ĐIỀN GAME · CÂN BẰNG')
add('Bảng nhập dưới đây dùng giá trị đang nhập [game] → đề xuất [model]. “Giữ” là để nguyên giá trị ghi bên cạnh. NL là nguyên liệu. TP là thành phẩm. SS là tồn kho an toàn. Thực hiện theo tên SKU, vì thứ tự 2 SKU 1L có thể khác giữa bảng và ứng dụng. Kiểm mục 8 trước khi xác nhận hợp đồng.')
title(3,'Purchasing · 5 hợp đồng')
table('NL|NCC|Quality|Transport|Trade unit|Delivery window|Trả sau, tuần|Đúng hạn',P.map((k,j)=>[k,...G.p[j].map((v,i)=>chg(v,g.p[j][i],i===6?'%':''))]))
table('NL|Nguồn phụ|Kiểm hàng của Ops|Đúng hạn dự báo [model]|Loại [model]|Sẵn có [model]',P.map((k,j)=>[k,j<2?'Giữ khóa':'Giữ không chọn',chg(G.o.rmInspection[k]?'Yes':'No',g.o.rmInspection[k]?'Yes':'No'),pct(bal.pur[j].reliability),pct(bal.pur[j].rejection),fmt(bal.av[j],3)+'%']))
add('Chỉ thay nhà cung cấp Pack. Đối chiếu AA Packs trước khi kết thúc Tight. Không mở hợp đồng thứ 6. Đúng hạn **cam kết** nhập 81 / 88 / 83 / 98 / 85%. Tỷ lệ dự báo ở bảng thứ hai là đầu ra. Riêng AA Packs, CI do bảng game cung cấp. Tỷ lệ giao 71,80% và loại 3,50% đều do model ước tính. Chênh lệch này đặc biệt lớn với Squeeze. Chú ý lại ô kiểm hàng sau khi thay NCC.')
title(3,'Sales · 3 khách')
table('Khách|SL type khóa|SL hứa|Shelf life|Chốt đơn|Đơn vị|Thu sau, tuần|Pressure|Horizon khóa',C.map((c,j)=>[c,'giữ Order lines',...G.s[j].map((v,i)=>chg(v,g.s[j][i],i<2?'%':'')),'giữ '+BASE.sales.customers[c].promotionHorizon]))
add('Shortage rule giữ **Proportional**. Customer priority giữ Super → Convi → SAVE trong dữ liệu, không kích hoạt khi dùng Proportional. Không đổi loại SL hoặc horizon.')
table('SKU|Super|Convi|SAVE|Forecast %|Nhu cầu tuần [game]|Forecast tuần [model]|Cầu dự báo [model]',K.map((k,j)=>{
 let t=bal.f.find(a=>a.sku===k)
 return [sku[j],...C.map(c=>A.includes(c+'|'+k)?'giữ bán':'giữ khóa'),t.pct===0?'giữ 0%':'0% → +'+m(t.pct*100)+'%',m(t.weeklyDemand),m(t.forecast),m(t.demand)]
}))
add('Category management giữ 15 ô bán và 3 ô khóa. Nhập forecast bằng % theo hàng. Không gõ cột dự báo nhu cầu vào ô phần trăm.')
title(3,'Operations · kho, máy và gán SKU')
table('Màn hình|Ô|Giá trị',[
 ['Inbound','Pallet locations NL',chg(G.o.rmPalletLocations,g.o.rmPalletLocations)],['Inbound','Permanent FTE NL','giữ 2'],['Inbound','Intake','giữ 3 ngày'],['Inbound','Inspection 5 NCC','giữ No / No / No / Yes / Yes theo bảng Purchasing'],
 ['Mixing','Máy chính','giữ Fruitmix MQ'],['Mixing','Máy thêm 1 và 2','giữ trống cả 2'],
 ['Bottling','Dây chuyền chính',chg(G.o.bottlingLine,g.o.bottlingLine)],['Bottling','Shifts','giữ 4'],['Bottling','SMED','giữ Yes'],['Bottling','Increase speed','giữ Yes'],['Bottling','Preventive maintenance','giữ A little (Minimal)'],['Bottling','Solve breakdowns training','giữ Yes'],
 ['Bottling','Dây thêm 1 và 2','giữ trống cả 2. Ca, SMED, speed của cả 2 không áp dụng'],
 ['Outbound','Pallet locations TP',chg(G.o.fgPalletLocations,g.o.fgPalletLocations)],['Outbound','Permanent FTE TP','giữ 3']
])
add('Nếu đổi máy làm reset các ô, đặt lại 4 ca, SMED và tăng tốc. Gán đủ từng SKU theo bảng tiếp theo. Trong JSON, skuLine và skuMixer rỗng nghĩa là dùng máy chính cho cả 6.')
title(3,'Supply Chain · 5 NL và 6 TP')
add('Frozen period giữ **3 tuần**. Bảng đầu tính theo tuần. Interval ở bảng sau tính theo ngày. Cột cuối dùng để kiểm tuổi, không phải ô nhập.')
table('NL|SS tuần|Lot size tuần',P.map((k,j)=>[k,...G.n[j].map((v,i)=>chg(v,g.n[j][i]))]))
table('SKU|Interval ngày|SS TP tuần|Máy trộn|Dây chuyền|Tuổi lớn nhất / trần, tuần [model]',K.map((k,j)=>[sku[j],...G.t[j].map((v,i)=>chg(v,g.t[j][i])),'giữ Fruitmix MQ','Swiss Fill 1 → TopSpeed 1',join(bal.ages.find(t=>t[0]===k).slice(1).map(f))]))
title(3,'Nếu đội chọn bộ khác')
add('[model] Bảng này ghi số cuối cùng cần nhập. Các ô không liệt kê giữ y như Cân bằng. Đọc lần lượt theo thứ tự các hàng trong từng bảng trên. Không trộn riêng một cột của hai phương án.')
const serial=(a,k)=>join(a.map(t=>v(t[k])))
table('Ô|An toàn|Cân bằng|Tấn công',[
 ['Dây cho cả 6 SKU',q=>q.g.o.bottlingLine],['Kho NL / TP',q=>join([q.g.o.rmPalletLocations,q.g.o.fgPalletLocations])],['NCC Pack',q=>q.g.p[0][0]],['Đúng hạn 5 NL, %',q=>serial(q.g.p,6)],['SS 5 NL, tuần',q=>serial(q.g.n,0)],['Lô 5 NL, tuần',q=>serial(q.g.n,1)],['SL hứa 3 khách, %',q=>serial(q.g.s,0)],['Hạn dùng 3 khách, %',q=>serial(q.g.s,1)],['Giờ chốt',q=>serial(q.g.s,2)],['Khuyến mãi',q=>serial(q.g.s,5)],['Forecast 6 SKU, %',q=>join(K.map(k=>m(q.f.find(a=>a.sku===k).pct*100)))],['Interval 6 SKU, ngày',q=>serial(q.g.t,0)],['SS 6 TP, tuần',q=>serial(q.g.t,1)]
].map(([n,fn])=>[n,...best.map(fn)]))
add('<a id="do"></a>')
title(2,'8. Đo trong game trước khi xác nhận')
add('**1. Negotiate.** Xem trước cả 5 hợp đồng mua và 3 hợp đồng bán, có đủ điều khoản mới. So CI sau khi tính với bảng. Các số dưới đây là CI trọng tài [model], chưa phải kết quả đàm phán mới. Mỗi bộ có 7 CI table, 1 CI game giữ nguyên của Bio Mango, 0 estimate. Nếu CI hiển thị khác, lưu số đo và chấm lại trước khi chốt. Không tự điền CI giả định.')
table('CI cần so|Gốc [model]|An toàn|Cân bằng|Tấn công|Cơ sở 3 bộ',Array.from({length:8},(_,j)=>[j<5?P[j]:C[j-5],...out.map(q=>ci([...q.pur,...q.sales][j].contractIndex)),[...bal.pur,...bal.sales][j].ciBasis]))
add('**2. Kiểm NCC và bao bì.** AA Packs niêm yết 90% đúng hạn, còn 10% công suất, không chứng nhận [game]. Đề xuất trả sau 8 tuần, giao FTL, High, cửa sổ 2 ngày, cam kết 81%. Xác nhận đủ điều kiện chọn. Cần đặc biệt kiểm giá, thông báo chất lượng và từ chối hàng của Pack, PET. Số thực tế R2 còn thiếu dữ liệu. Nếu có tín hiệu xấu về AA Packs, ưu tiên bản Tight ở mục 4. Nếu rủi ro ở chính TopSpeed, ưu tiên An toàn.')
add('**3. Production interval tool.** [game] Mốc Swiss Fill 1 gốc là 99,5 giờ/tuần. [model] Nhập đúng forecast, máy, 4 ca, SMED và speed. Chọn lần lượt interval dưới đây. Đối chiếu giờ chạy, đổi công thức, đổi cỡ, tổng, tải và ghi chi phí tool hiển thị. Chênh vì làm tròn có thể xuất hiện. Nếu lệch đáng kể, kiểm lại thứ tự 1L, gán SKU và các công tắc trước khi dùng số ROI.')
table('[model] Bộ|Interval theo tên ở mục 7|Run h|Formula h|Size h|Tổng tool h|Tải tool|Tổng model h',out.map(q=>[q.name,q.g.t.map(t=>t[0]).join('/'),...[q.tool.runH,q.tool.formulaChangeoverH,q.tool.sizeChangeoverH,q.tool.totalH].map(f),pct(q.tool.utilization),f(q.line.needHours)]))
add('Tool dùng forecast, bỏ giờ hỏng và bảo trì. Model dùng sản lượng cần chạy và hệ số đổi công thức đã hiệu chỉnh. Tại Cân bằng, model dùng '+f(bal.run)+' giờ chạy + '+f(bal.line.changeover)+' giờ đổi + '+f(bal.line.breakdown)+' giờ hỏng + '+f(bal.line.maintenance)+' giờ bảo trì. Số tool và số model có mục đích khác nhau [model].')
add('**4. Đọc lại trước khi nộp.** Một người đối chiếu 5 NCC và 3 khách. Một người kiểm 15 ô bán, 6 forecast và 12 gán máy. Hai VP còn lại kiểm kho, tồn, chu kỳ và dấu cảnh báo. Đối chiếu hứa SAVE với mức đã trừ 1,7 điểm. Tránh thay riêng 1 ô theo cột ROI chính.')
title(2,'9. Model yếu ở đâu')
add('1. **Dự báo SL.** Neo theo R0 và hiệu chỉnh R1. R1 đạt 22,53% [game] so với 22,39% [model], lệch 0,14 điểm. Sai số giữa các dòng có thể bù nhau. Mức hụt riêng SAVE chưa chắc lặp lại ở deadline mới. ROBUST là trung bình 3 phép thử, không phải xác suất thắng.',
'2. **Khuyến mãi, forecast, danh mục.** Dùng điểm giữa khoảng cầu. Chưa đo CI khi bỏ cặp khách và SKU. Phí outbound order lines và orders giữ 1.068 € và 8.719 € [model]. Frozen và shortage chưa thay kết quả. Không nhận lợi từ các chỗ này.',
'3. **Máy.** Tolerance hẹp của TopSpeed chỉ phản ánh một phần rủi ro. Hạng High chưa cho biết cụ thể bao nhiêu bao bì sẽ bị loại. Chưa có dữ liệu thực về AA Packs với TopSpeed. Kiểm hàng nguyên liệu ngoài bao bì có chi phí, chưa lượng hóa đủ lợi ích. Máy trộn vượt 100% chưa kéo SL xuống đúng mức. Interval 1 ngày và máy trùng loại không đủ cơ sở.',
'4. **Mua và kho.** CI có bảng không bảo đảm giao đúng hạn. Ví dụ Squeeze hứa 83%, giao ước tính 68% [model]. Tồn NL đệm rất quan trọng. Dual có hệ số bao phủ 1. Intake với Tank chưa được nối đủ. Chất lượng nước ép chưa nối đủ sang CI khách. Cam kết SL dưới 80% không dùng để tối ưu.',
'5. **Điện, nước và tràn kho.** Water / Energy giữ 18.147 / 218.537 € [model]. R1 là 33.689 / 199.884 € [game]. Giờ rửa và chạy chỉ dùng để sàng lọc. Không ghi nhận tiết kiệm tự suy ra. Kết quả R2, CI đàm phán mới, sản lượng khuyến mãi thực và mức thuê ngoài thực đều còn thiếu dữ liệu.')
add('Nguồn đối chiếu gồm data/official/TFC_Official_R2.xlsx, dữ liệu official do repo trích xuất, OFFICIAL_R1_ANALYSIS.md §7–9, ASSUMPTIONS.md §46–51 và notes/R2_official_doc_file.md. [Thống kê](scripts/stats.json) · [Kết quả trọng tài](scripts/judge.txt) · [Kiểm chéo](scripts/audit.mts). Chỉ thử mô phỏng. Chưa thay đổi quyết định trên game thật.')
assert(!a.join('\n').match(/NaN|undefined|Infinity/))
assert.equal(out[2].web.crit.length,0)
assert(out.slice(1).every(t=>t.pur.concat(t.sales).filter(x=>x.ciBasis==='table').length===7))
assert.equal(stats.total,171333)
write(root+'r2_phuong_an.md',a.join('\n'))
console.log('OK',a.length,'rows',a.join('\n').length,'characters')
