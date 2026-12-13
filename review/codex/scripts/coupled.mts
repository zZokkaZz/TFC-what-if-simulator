import {G,P,C,K,A,L,M,S,root,copy,read,write,evaluate,market,listing,split,mix,round,simulate,apply,patch,d,b,inspect} from './core.mts'
import {runner,init,mutate,win,qual,units,dl,unit,promos,clamp,both} from './search.mts'
import {probe} from './web.mts'
const {check,save}=runner('joined'),{pick,coin,N}=init(27029)
const tags={},safe=[],counts={}
function push(g,key){
 let q=check(g)
 counts[key]??=[0,0,0];counts[key][0]++
 if(q.bad.length)return
 counts[key][1]++
 if(q.outs>.05)return
 counts[key][2]++
 if(!tags[key]||tags[key].v<q.v)tags[key]=q
 if(q.v>29)safe.push(q)
}
for(let id of ['e2','e4','w2','w3']){
 let a=read(S+id+'-result.json').top[0].g
 for(let l of [0,1,3])for(let line of [1,2,3,0].filter(z=>z!==l))for(let [sh,ss] of [[2,2],[3,1],[3,2],[2,3]])for(let k of [[0,1,2],[3,4,5],[1,4],[0],[3],[1,2,4],[1,2,4,5]])for(let speed of [true,false]){
  let g=copy(a);split(g,l,line,sh,ss,k);g.o.extraLines[0].increaseSpeed=speed
  if((sh+ss)%2===0&&coin(.3))mix(g,0,2,[1,4])
  push(g,'2L')
 }
 for(let v=0;v<140;v++){
  let g=copy(a);split(g,1,2,pick([2,3]),1,[1,4]);g.o.extraLines.push({name:L[3],shifts:pick([1,2]),increaseSpeed:coin(),smed:coin()})
  let k=pick([[2,5],[0],[3],[0,2],[3,5]]);for(let t of k)g.o.skuLine[K[t]]=L[3]
  if(v%3===0){mix(g,0,2,[1,4]);g.o.extraMixers.push(M[1]);g.o.skuMixer[K[0]]=M[1]}
  push(g,'3L')
 }
 for(let j of [0,1,2])for(let h of [0,1,2].filter(x=>x!==j))for(let k of [[1,4],[0,3],[1],[4],[2,5],[2,3,4,5]])for(let s of [3,4,5]){
  let g=copy(a);mix(g,j,h,k);g.o.shifts=s;push(g,'2M')
  let n=[0,1,2].find(x=>x!==j&&x!==h);g=copy(g);g.o.extraMixers.push(M[n]);g.o.skuMixer[K[5]]=M[n];push(g,'3M')
 }
 for(let t of [...A.map(k=>[k]),...K.map(y=>A.filter(c=>c.endsWith('|'+y)))])for(let fg of [1000,1150,1250,1350,1450])for(let u of [68,70,72]){
  let g=copy(a);g.cut=t;g.o.fgPalletLocations=fg;g.s.forEach(c=>c[1]=u);push(g,'cat')
 }
 for(let j=0;j<5;j++)for(let n of market[j])for(let truck of both(n)?['Truck','Boat']:[listing(j,n)[2]])for(let rel of [85,90,95,98])for(let ss of [-.6,0,.6]){
   let g=copy(a);g.p[j]=[n,G.p[j][1],truck,G.p[j][3],pick(win),8,rel];g.n[j][0]=clamp(g.n[j][0]+ss,.7,7)
   push(g,'NCC '+P[j]);if(j>=2&&G.p[j][0]!==n){g=copy(a);g.dual[j]=n;g.n[j][0]=pick([1,2,3,4,5]);push(g,'dual')}
 }
 for(let j=0;j<6;j++)for(let v of [-5,0,5])for(let ss of [-.5,-.3,0,.3,.5]){let g=copy(a);g.bias[j]=v;g.t[j][1]=round(g.t[j][1]+ss,1);push(g,'forecast')}
}
save();write(S+'joined-result.json',{tags,counts,top:safe.sort((a,b)=>b.v-a.v).slice(0,30)});console.log(counts)
