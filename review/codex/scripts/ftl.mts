import {G,K,P,C,L,S,copy,read,write,round} from './core.mts'
import {runner,init,clamp} from './search.mts'
import {probe} from './web.mts'
const {check,save}=runner('fine3'),{pick,N,coin,step}=init(6507),top=[],high=[],seen=new Set()
function rate(g){
 let q=check(g);if(seen.has(q.k))return;seen.add(q.k)
 if(q.bad.length||q.outs>.05||Math.max(q.sw,q.fw)>.97||Math.min(...q.av)<99||q.v<29.20)return
 if(top.length>=20&&q.v<top.at(-1).v&&q.a<high.at(-1).a)return
 let shocks=probe(g)
 if(shocks.some(z=>z.bad.some(a=>a!=='margin')||z.ext>.05||Math.min(...z.m)<0))return
 q.shocks=shocks
 for(let [b,k] of [[top,'v'],[high,'a']]){b.push(q);b.sort((a,b)=>b[k]-a[k]);if(b.length>20)b.pop()}
}
let bases=[read(S+'fine1-result.json').high[0].g,read(S+'fine2-result.json').top[0].g]
function flush(){save();write(S+'fine3-result.json',{top,high});console.log(top[0]?.v,top[0]?.a,high[0]?.a,high[0]?.v)}
for(let g of bases)rate(g)
for(let a of bases)for(let t of [1.8,1.9,2])for(let u of [2,2.1])for(let h of [1.7,1.8])for(let k of [1.6,1.7])for(let l of [1.4,1.5])for(let z of [415,425,440]){
 let g=copy(a);g.o.rmPalletLocations=z;g.p[1][3]='FTL';g.n[1][0]=l;g.t[1][1]=k;g.t[3][1]=h;g.t[4][1]=u;g.t[5][1]=t;rate(g)
}
for(let pass=0;pass<5;pass++){
 for(let j=0;j<600;j++){
  let g=copy(pick((coin()?top:high).slice(0,8)).g)
  for(let f=pick([1,2,2,3,4,5]);f>0;f--){
   let u=N(6),k=N(5)
   switch(N(9)){
   case 0:case 1:g.t[u][1]=clamp(g.t[u][1]+step([.1,.2]),1,3);break
   case 2:g.t[u][0]=clamp(g.t[u][0]+step([1,2,3]),4,22);break
   case 3:g.n[k][0]=clamp(g.n[k][0]+step([.1,.2]),1,6);break
   case 4:g.n[k][1]=clamp(g.n[k][1]+step([.1,.2,.3]),.1,3);break
   case 5:g.o.rmPalletLocations=pick([405,410,415,420,425,430,435]);break
   case 6:g.o.fgPalletLocations=pick([1290,1300,1310,1320,1330,1340,1350]);break
   case 7:g.p[k][6]=clamp(g.p[k][6]+step([1,2]),80,99);break
   case 8:g.s.forEach(a=>a[1]=70);break
   }
  }
  rate(g)
 }
 flush()
}
