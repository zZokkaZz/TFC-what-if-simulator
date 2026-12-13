import {G,K,P,C,L,S,copy,read,write,round,market,listing} from './core.mts'
import {runner,init,clamp,win,units,both} from './search.mts'
import {probe} from './web.mts'
const {check,save}=runner('fine4'),tops=read(S+'fine3-result.json'),all=[],cache=new Map()
function rate(g,fn,lim=-999){
 let q=check(g)
 if(q.bad.length||q.outs>.05||Math.max(q.sw,q.fw)>.97||Math.min(...q.av)<99||q.v<29.2||fn(q)<lim)return null
 if(cache.has(q.k))return cache.get(q.k)
 let shocks=probe(g)
 if(shocks.some(z=>z.bad.some(a=>a!=='margin')||z.ext>.05||Math.min(...z.m)<0)){cache.set(q.k,null);return null}
 q.shocks=shocks;all.push(q);cache.set(q.k,q);return q
}
for(let key of ['high','top']){
 const fn=q=>key==='high'?q.a:q.v;let best=rate(copy(tops[key][0].g),fn)
 function step(f){let src=best;f(h=>{let g=copy(src.g);h(g);let a=rate(g,fn,fn(best)+1e-8);if(a)best=a})}
 for(let pass=0;pass<2;pass++){
 for(let j of [1,2,3,0,4]){
 step(add=>{for(let sup of market[j])for(let t of both(sup)?['Boat','Truck']:[listing(j,sup)[2]])for(let rel of [best.g.p[j][6],90,95,98])for(let delta of [-.4,0,.4])add(g=>{g.p[j][0]=sup;g.p[j][2]=t;g.p[j][6]=rel;g.n[j][0]=round(g.n[j][0]+delta)})})
 step(add=>{for(let u of units[j])for(let w of win)for(let d of [-.2,-.1,0,.1,.2])add(g=>{g.p[j][3]=u;g.p[j][4]=w;g.n[j][1]=clamp(g.n[j][1]+d,.1,3)})})
 step(add=>{for(let d of [-.4,-.3,-.2,-.1,0,.1,.2,.3,.4])for(let h of [-.3,-.2,-.1,0,.1,.2,.3])add(g=>{g.n[j][0]=round(g.n[j][0]+d);g.n[j][1]=clamp(g.n[j][1]+h,.1,3)})})
 }
 for(let j of [0,1,2,3,4,5])step(add=>{for(let t of [-3,-2,-1,0,1,2])for(let a of [-.2,-.1,0,.1,.2,.3])add(g=>{g.t[j][0]+=t;g.t[j][1]=round(g.t[j][1]+a)})})
 for(let u of ['rmPalletLocations','fgPalletLocations'])step(add=>{for(let t=-20;t<=20;t++)add(g=>g.o[u]+=t)})
 for(let j of [1,2,0,3,4])step(add=>{for(let rel of [-4,-3,-2,-1,0,1,2,3])for(let delta of [-.2,-.1,0,.1,.2])add(g=>{g.p[j][6]=clamp(g.p[j][6]+rel,80,99);g.n[j][0]=round(g.n[j][0]+delta)})})
 console.log(key,best.v,best.a,best.g.p.map(t=>t[0]));save()
 write(S+'fine4-result.json',{top:[...all].sort((a,b)=>b.v-a.v).slice(0,20),high:[...all].sort((a,b)=>b.a-a.a).slice(0,20)})
 }
}
