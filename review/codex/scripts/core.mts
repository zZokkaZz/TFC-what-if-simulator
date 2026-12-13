import {apply,report,BASE,slipRoi,termsFor,OFFICIAL_R2} from '../../../scripts/eval.ts'
import {simulate,baselineInputs} from '../../../src/model/simulate.ts'
import {forecastEffect} from '../../../src/model/forecast.ts'
import {catMgmtCells,catKey,simulateSales} from '../../../src/model/sales.ts'
import {crossWarnings} from '../../../src/model/warnings.ts'
import {roleScores} from '../../../src/model/kpi.ts'
import {validateDept} from '../../../src/sync/limits.ts'
import fs from 'node:fs'
if(!OFFICIAL_R2) throw Error('OFFICIAL_R2=1')
export const root='review/codex/', S=root+'scripts/', read=f=>JSON.parse(fs.readFileSync(f,'utf8')), write=(f,x)=>fs.writeFileSync(f,typeof x==='string'?x:JSON.stringify(x)),d=read('src/data/official/round0.json'), b=simulate(BASE,d),r0=baselineInputs(d),z0=simulate(r0,d)
export {apply,report,BASE,slipRoi,termsFor,simulate,simulateSales,crossWarnings,roleScores,validateDept}
export const K=['Orange 1L','Mango 1L','C-power 1L','Orange PET','C-power PET','Mango PET'],C=['Super','Convi','SAVE'],P=Object.keys(BASE.sc.components),L=d.ops.lines.map(l=>l.name),M=d.ops.mixers.map(m=>m.name),A=catMgmtCells(d).map(a=>catKey(a.customer,a.sku))
export const copy=structuredClone, sum=a=>a.reduce((u,v)=>u+v,0),round=(x,n=2)=>+x.toFixed(n),market=P.map(c=>d.purchasing.market.filter(t=>t.component===c).map(t=>t.supplier)),obj=(keys,fn)=>Object.fromEntries(keys.map((x,i)=>[x,fn(x,i)]))
export const fromT=(name,t)=>[name,t.quality,t.transport,t.tradeUnit,t.deliveryWindow,t.paymentTermWeeks,Math.round(100*t.agreedReliability)]
export const listing=(j,name)=>fromT(name,termsFor(P[j],name))
export const G={o:copy(BASE.ops),p:P.map(c=>fromT(BASE.purchasing.suppliers[c],BASE.purchasing.terms[c])),dual:[null,null,null,null,null],n:P.map(c=>{let t=BASE.sc.components[c];return [t.safetyStockWeeks,t.lotSizeWeeks]}),t:K.map(k=>{let t=BASE.sc.products[k];return [t.productionIntervalDays,t.safetyStockWeeks]}),s:C.map(c=>{let t=BASE.sales.customers[c];return [92,68,t.orderDeadline,t.tradeUnit,1,'Light']}),cut:[],bias:[0,0,0,0,0,0],freeze:3,rule:'Proportional'}
const cacheF=new Map()
export function patch(g){
 let x={ops:g.o,purchasing:{suppliers:obj(P,(_,j)=>g.p[j][0]),terms:obj(P,(_,j)=>{const [,quality,transport,tradeUnit,deliveryWindow,paymentTermWeeks,rel]=g.p[j];return {quality,transport,tradeUnit,deliveryWindow,paymentTermWeeks,agreedReliability:rel/100}}),secondary:Object.fromEntries(P.flatMap((c,j)=>g.dual[j]?[[c,g.dual[j]]]:[]))},sc:{components:obj(P,(_,j)=>({safetyStockWeeks:g.n[j][0],lotSizeWeeks:g.n[j][1]})),products:obj(K,(_,j)=>({productionIntervalDays:g.t[j][0],safetyStockWeeks:g.t[j][1]})),frozenPeriodWeeks:g.freeze},sales:{customers:obj(C,(_,j)=>{let [sl,sh,orderDeadline,tradeUnit,paymentTermWeeks,promotionalPressure]=g.s[j];return {serviceLevel:sl/100,shelfLife:sh/100,orderDeadline,tradeUnit,paymentTermWeeks,promotionalPressure}}),catMgmtOff:g.cut,shortageRule:g.rule}}
 let code=g.s.map(v=>v[5]).join()+g.cut.join()
 if(!cacheF.has(code)){let f=forecastEffect(apply(x),d).products;cacheF.set(code,K.map(k=>Math.round(100*f.find(t=>t.sku===k).suggestPct)))}
 let F=cacheF.get(code)
 x.sales.forecastPct=obj(K,(_,j)=>Math.min(305,Math.max(-100,F[j]+g.bias[j]))/100)
 return x
}
export const wash=r=>sum(r.ops.mixers.map(m=>m.cleanHours)),run=r=>sum(r.ops.lines.map(m=>m.run)),Bwash=wash(b),Brun=run(b)
export function metrics(i,r,dat=d){
 let [a,c,h,j]=[r.finance.roi,r.conservative.roi,slipRoi(i,r,.01),slipRoi(i,r,.02)].map(x=>100*x)
 return {a,c,h,j,v:(c+h+j)/3}
}
export function inspect(g,i,r,dat=d){
 let cs=r.sales.customers, pur=r.purchasing.components,o=r.ops
 let red=crossWarnings(dat,BASE,i,r,b).filter(w=>w.severity==='critical').map(x=>x.id)
 let bad=[],marg=cs.map(t=>round(100*(t.slOrderLines-t.promised),5)),ci=[...cs,...pur,...pur.map(x=>x.secondary).filter(Boolean)]
 if(red.length)bad.push('red')
 if(ci.some(x=>!['table','game'].includes(x.ciBasis)))bad.push('CI')
 if(g.p.slice(2,4).some(t=>t[1]!=='High')||g.dual.slice(2,4).some((s,k)=>s&&listing(k+2,s)[1]!=='High'))bad.push('juice')
 if(g.o.intakeDays!==3&&g.p.some(x=>x[3]==='Tank'))bad.push('tank')
 if(g.freeze!==3||g.rule!==G.rule||g.s.some(x=>x[0]<80)||g.t.some(x=>x[0]===1))bad.push('rule')
 if(o.lines.some(l=>l.needHours>168)||o.mixers.some(m=>m.utilization>1||m.excessLitersPerWeek>1))bad.push('capacity')
 if(g.bias.some(x=>x!==0))bad.push('bias')
 if(marg.some((x,k)=>x<(k===2?2.2:.5)))bad.push('margin')
 if(wash(r)>Bwash+.00001||run(r)>Brun+.00001)bad.push('utilities')
 if(cs.some(x=>!x.demand))bad.push('client')
 if(g.p.slice(0,2).some(x=>x[1]!=='High')&&o.lines.some(x=>x.name===L[1]))bad.push('narrow')
 if(P.some((p,j)=>g.dual[j]===g.p[j][0])||Object.keys(i).some(k=>validateDept(k,i[k]).length))bad.push('input')
 return {red,bad,marg}
}
export function evaluate(g){
 const i=apply(patch(g)),r=simulate(i,d),q=inspect(g,i,r),m=metrics(i,r)
 let roles=roleScores(d,r,z0).map(x=>x.scenario)
 let points={outs:r.ops.line.outsourced,dl:r.sc.products.map((p,j)=>100*(p.slPiecesEst-b.sc.products[j].slPiecesEst)),...m,...q,roles,ct:sum(r.sales.customers.map(x=>x.contracted)),rev:r.finance.realizedRevenue,op:r.finance.operatingProfit,inv:r.finance.investment,run:run(r),wash:wash(r),av:r.sc.components.map(t=>round(100*t.availability,3)),load:r.ops.lines.map(t=>round(t.needHours/t.regularHours,3)),sw:r.ops.rm.utilization,fw:r.ops.fg.utilization,ot:r.ops.line.overtime,ad:r.ops.line.planAdherence,obs:r.finance.rows.find(t=>t.id==='r27')?.value}
 if(!Number.isFinite(m.v))throw Error('ROI')
 return points
}
export const setMach=(g,j=3,sh=4,mi=0)=>Object.assign(g.o,{bottlingLine:L[j],shifts:sh,mixer:M[mi],extraLines:[],extraMixers:[],skuLine:{},skuMixer:{}})
export function split(g,j,h,sh,sh2,which=[3,4,5]){Object.assign(g.o,{bottlingLine:L[j],shifts:sh,extraLines:[{name:L[h],shifts:sh2,smed:true,increaseSpeed:true}],skuLine:obj(which.map(u=>K[u]),()=>L[h])})}
export function mix(g,j,h,which=[1,4]){Object.assign(g.o,{mixer:M[j],extraMixers:[M[h]],skuMixer:obj(which.map(u=>K[u]),()=>M[h])})}
export function status(g){let i=apply(patch(g)); console.log(report('Check',i),inspect(g,i,simulate(i,d)))}

