import {G,K,P,C,A,L,M,copy,patch,evaluate,d,read,S,root,listing,market,setMach,split,mix,write,round,Bwash,Brun,apply,simulate,BASE,b,inspect,run,wash,z0,r0,crossWarnings,report,slipRoi} from './core.mts'
import {scenario} from './web.mts'
import {buildIssues} from '../../../src/model/issues.ts'
import {withEst} from '../../../src/model/assumptions.ts'
import {salesSlCurve} from '../../../src/model/ciLookup.ts'
import {buildKpis} from '../../../src/model/kpi.ts'
import {productionTool} from '../../../src/model/productionTool.ts'
import assert from 'node:assert/strict'
const names=['Gốc','AN TOÀN','CÂN BẰNG','TẤN CÔNG']
const gs=[G,...['max3','fine4','fine4'].map((id,j)=>read(S+id+'-result.json')[j===2?'high':'top'][0].g)]
const patches=gs.map((g,j)=>({name:names[j],patch:patch(g)}))
write(root+'r2_phuong_an.json',JSON.stringify(patches.slice(1),null,2)+'\n')
function web(i,r,D=d){
 const w=crossWarnings(D,r0,i,r,z0),iss=buildIssues(D,r,z0).filter(v=>!v.resolved)
 const list=(a,k)=>a.filter(v=>v.severity===k).map(v=>v.id)
 return {crit:[...list(w,'critical'),...list(iss,'critical')],yellow:list(w,'warn'),issues:list(iss,'warn')}
}
function saveOnly(r,D=d,drop=.017){
 const c=r.sales.customers.find(v=>v.customer==='SAVE'),k=D.sales.contracts.find(v=>v.customer==='SAVE'),f=salesSlCurve('SAVE',k.serviceLevel,k.contractIndex,D)
 function calc(loss){let gap=f(c.slOrderLines-loss)-f(c.promised);return c.contracted/c.contractIndex*(gap>=0?gap*.5:-Math.min(.3,-2*gap)*c.penaltyAnchor)}
 assert(Math.abs(calc(0)-c.penalty)<.0001)
 return {sl:(c.slOrderLines-drop)*100,gap:(c.slOrderLines-drop-c.promised)*100,loss:c.penalty-calc(drop),roi:100*(r.finance.operatingProfit-c.penalty+calc(drop))/r.finance.investment}
}
function test(g){
 let i=apply(patch(g)),r=simulate(i,d),e=evaluate(g)
 return {...e,g,web:web(i,r),sl:r.sales.customers.map(u=>100*u.slOrderLines),minAge:Math.min(...r.sc.products.map(p=>p.allowedAgeWeeks-p.maxAgeWeeks))}
}
const toggle=(arr,i)=>(g)=>g[arr].forEach((r,j)=>r[i]=G[arr][j][i])
const group={
 'Hứa SL':toggle('s',0),'Hạn dùng':toggle('s',1),'Giờ chốt':toggle('s',2),'Đơn vị bán':toggle('s',3),'KM + forecast':toggle('s',5),
 'Dây chuyền':g=>g.o.bottlingLine=G.o.bottlingLine,'Kho NL':g=>g.o.rmPalletLocations=G.o.rmPalletLocations,'Kho TP':g=>g.o.fgPalletLocations=G.o.fgPalletLocations,
 'Chỉ đổi NCC':toggle('p',0),'NCC + cam kết':a=>a.p=copy(G.p),'Cam kết NCC':toggle('p',6),'Đơn vị mua':toggle('p',3),'SS NL':toggle('n',0),'Lô NL':toggle('n',1),'Chu kỳ':toggle('t',0),'SS TP':toggle('t',1)
}
function zeroF(g){g.bias=K.map(k=>-Math.round(100*patch(g).sales.forecastPct[k]))}
let out=[]
for(let [idx,g] of gs.entries()){
 const i=apply(patch(g)),r=simulate(i,d),base=test(g),name=names[idx]
 assert(Math.abs(base.a-100*r.finance.roi)<1e-9)
 if(idx){assert.deepEqual(base.bad,[]);assert.deepEqual(base.web.crit,[])}
 let lab=[],stress=[],abl=[]
 const variant=(name,fn,to=lab)=>{let a=copy(g);fn(a);let v=test(a);to.push({...v,name,da:base.a-v.a,dv:base.v-v.v})}
 if(idx){
 for(let [n,fn] of Object.entries(group))variant(n,fn,abl)
 abl=abl.filter(t=>Math.abs(t.da)+Math.abs(t.dv)>1e-7).sort((a,b)=>b.da-a.da)
 if(idx>1)variant('Tight tối ưu',a=>Object.assign(a,copy(read(S+'fine3-result.json')[idx===2?'top':'high'][0].g)))
 variant('Swiss Fill 2',a=>a.o.bottlingLine=L[3])
 variant('Light ×3',toggle('s',5))
 variant('Swiss Fill 2 + Light',a=>{a.o.bottlingLine=L[3];toggle('s',5)(a)})
 variant('Khôi phục mua R1',a=>a.p=copy(G.p))
 variant('Swiss Fill 2 + Light + mua R1',a=>{a.o.bottlingLine=L[3];toggle('s',5)(a);a.p=copy(G.p)})
 variant('Forecast 0',zeroF)
 variant('Hạn dùng 72%',a=>a.s.forEach(s=>s[1]=72))
 variant('SL sát hơn',a=>a.s.forEach((s,j)=>s[0]=Math.floor(base.sl[j]-(j===2?2.2:.5))))
 variant('Giảm còn 3 ca',a=>a.o.shifts=3)
 variant('Thêm ca 5',a=>a.o.shifts=5)
 variant('Kho gốc',a=>{a.o.fgPalletLocations=G.o.fgPalletLocations;a.o.rmPalletLocations=G.o.rmPalletLocations})
 variant('Tắt kiểm Mango và C',a=>{a.o.rmInspection.Mango=false;a.o.rmInspection['Vitamin C']=false})
 }
 for(let [n,side,rel,tol] of [['KM thấp','min',0,0],['KM cao','max',0,0],['Narrow ×2','',0,2],['Giao NL −5 đ','',5,0],['Gộp','min',5,2]]){
  let D=side?scenario(side):d,I=copy(i)
  if(rel)for(let t of r.purchasing.components)I.purchasing.terms[t.key].reliabilityActual=Math.max(0,t.reliability-rel/100)
  let R=simulate(I,D,tol?withEst({'toleranceMult.Narrow':tol}):undefined),w=web(I,R,D),q=inspect(g,I,R,D)
  if(idx&&n.startsWith('KM')){assert.deepEqual(w.crit,[]);assert.deepEqual(q.red,[])}
  stress.push({name:n,a:100*R.finance.roi,c:100*R.conservative.roi,save:saveOnly(R,D),red:[...new Set([...w.crit,...q.red])],m:q.marg,ext:R.ops.line.outsourced,avail:Math.min(...R.sc.components.map(t=>100*t.availability)),br:R.ops.line.breakdown,fw:R.ops.fg.utilization})
 }
 let kpi=buildKpis(d,r,z0).map(x=>[x.label,x.scenario])
 let tool=productionTool(i,d,Object.fromEntries(r.forecast.products.map(u=>[u.sku,u.forecast])))[0]
 out.push({...base,name,tool,kpi,save:saveOnly(r),stress,abl,lab,rows:Object.fromEntries(r.finance.rows.map(t=>[t.id,t.value])),mix:r.ops.mixer,line:r.ops.line,sales:r.sales.customers,pur:r.purchasing.components,f:r.forecast.products,ages:r.sc.products.map(t=>[t.sku,t.maxAgeWeeks,t.allowedAgeWeeks])})
 console.log(name,base.a,base.v,saveOnly(r).roi,base.web.crit)
}
let interactions=[]
for(let [n,fs] of [
 ['SL, SS TP, chu kỳ',[group['Hứa SL'],group['SS TP'],group['Chu kỳ']]],
 ['Ca, trộn, dây chuyền',[a=>a.o.shifts=3,a=>mix(a,0,2,[1,4]),a=>split(a,1,2,a.o.shifts,1,[1,4])]],
 ['Forecast, SS TP',[zeroF,group['SS TP']]],
 ['Danh mục, kho TP',[a=>a.cut=['Super|Mango 1L'],group['Kho TP']]],
 ['NCC PET, độ tin cậy, SS NL',[a=>a.p[1][0]="L'astique",a=>a.p[1][6]=93,a=>a.n[1][0]=1.9]]
]){
 let results=[]
 for(let u=0;u<2**fs.length;u++){let a=copy(gs[2]),key='';fs.forEach((fn,j)=>{if(u&(1<<j)){fn(a);key+='ABC'[j]}});results.push({key:key||'0',...test(a)})}
 interactions.push({name:n,results})
}
let extras=['e2','a4','f1-result'].map(id=>{let v=read(S+id+'.json').top[0].g;let i=apply(patch(v));return {id,...test(v),hi:simulate(i,scenario('max')).ops.line.outsourced}})
const content={out,interactions,extras}
write(S+'audit.json',content)
write(S+'judge.txt',out.map(e=>report(e.name,apply(patch(e.g)))).join('\n'))
console.log('OK')
