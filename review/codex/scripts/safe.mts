import {G,K,P,C,L,S,copy,read,write,round,apply,simulate,inspect,d,patch} from './core.mts'
import {runner,init,clamp} from './search.mts'
import {probe} from './web.mts'
const {check,save}=runner('fine5'),source=read(S+'max3-result.json').top[0].g,{pick,N,coin,step}=init(9761),all=[],seen=new Set()
function rate(g){
 let q=check(g);if(seen.has(q.k))return;seen.add(q.k)
 if(q.bad.length||q.outs>.05||Math.max(q.sw,q.fw)>.96||Math.min(...q.av)<99||q.v<27||q.marg[2]<3||Math.min(...q.marg)<1.9)return
 if(all.length>=25&&q.v<all.at(-1).v)return
 let i=apply(patch(g)),r=simulate(i,d)
 for(let t of r.purchasing.components)i.purchasing.terms[t.key].reliabilityActual=t.reliability-.05
 let res=simulate(i,d),s=inspect(g,i,res)
 if(s.bad.length||res.ops.line.outsourced>.05)return
 let shocks=probe(g)
 if(shocks.some(z=>z.bad.length||z.ext>.05||Math.min(...z.m)<0))return
 q.shocks=shocks
 all.push(q);all.sort((a,b)=>b.v-a.v);if(all.length>25)all.pop()
}
for(let n=0;n<6;n++){
for(let u=0;u<640;u++){
 let g=copy(all.length&&!coin(.18)?pick(all.slice(0,8)).g:source)
 if(!all.length||coin(.2)){
 g.p=copy(G.p);g.n=copy(G.n)
 g.o.rmPalletLocations=pick([425,450,475,485,500]);g.o.fgPalletLocations=pick([1125,1150,1200,1250])
 g.t.forEach(t=>t[1]=round(t[1]+pick([.1,.2,.3])))
 }
 for(let h=pick([1,2,2,3,4,5]);h>0;h--){
 let k=N(5),j=N(6)
 switch(N(11)){
 case 0:case 1:g.t[j][1]=clamp(g.t[j][1]+step([.1,.2,.3]),1,3);break
 case 2:g.t[j][0]=clamp(g.t[j][0]+step([1,2,3]),4,21);break
 case 3:case 4:g.p[k][6]=clamp(g.p[k][6]+step([1,2,3]),G.p[k][6]-3,99);break
 case 5:g.o.rmPalletLocations=clamp(g.o.rmPalletLocations+step([5,10,15,25]),380,520);break
 case 6:g.o.fgPalletLocations=clamp(g.o.fgPalletLocations+step([5,10,15,25,30]),1050,1360);break
 case 7:case 8:g.n[k][0]=clamp(g.n[k][0]+step([.1,.2,.4]),1,6);break
 case 9:g.n[k][1]=clamp(g.n[k][1]+step([.1,.2,.3]),.1,3);break
 case 10:{let v=pick([69,70,71,72,73]);g.s.forEach(s=>s[1]=v);break}
 }
 }
 rate(g)
}
save();write(S+'fine5-result.json',{top:all});console.log(all.length,all[0]?.a,all[0]?.v)
}
