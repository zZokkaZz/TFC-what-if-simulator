import {G,K,P,C,A,L,M,copy,patch,evaluate,d,read,S,root,listing,market,setMach,split,mix,write,round,Bwash,Brun,apply,simulate,BASE,b,inspect,run,wash} from './core.mts'
import {runner,init,clamp,dl,unit,win,qual,units,promos,both} from './search.mts'
export function scenario(side){
 let D=copy(d),lvl=D.sales.options.find(o=>o.key==='promotionalPressure').levels
 for(let k of ['Heavy','Middle'])lvl[k].min=lvl[k].max=lvl[k][side]
 return D
}
const lo=scenario('min'),hi=scenario('max')
export function probe(g){let i=apply(patch(g));return [lo,hi].map(D=>{let r=simulate(i,D),q=inspect(g,i,r,D);return {a:r.finance.roi*100,c:r.conservative.roi*100,red:q.red,bad:q.bad,m:q.marg,sw:r.ops.rm.utilization,fw:r.ops.fg.utilization,sl:r.sc.products.map((p,j)=>100*(p.slPiecesEst-b.sc.products[j].slPiecesEst)),age:Math.min(...r.sc.products.map(p=>p.allowedAgeWeeks-p.maxAgeWeeks)),ext:r.ops.line.outsourced,load:r.ops.mixer.utilization}})}
if(process.argv[1]?.endsWith('web.mts')){
 const [id,mode,seed,from,passes]=process.argv.slice(2),R=init(+seed),{pick,N,coin,step}=R,{check,save}=runner(id)
 const hist=[],memo=new Map(),safe=mode==='safe',fast=mode==='attack',sw=mode==='sw',loose=mode==='loose'
 function rate(g){
  const q=check(g);if(memo.has(q.k))return memo.get(q.k)
  let v=q.v
  if(q.bad.length)v-=100
  if(q.outs>.05)v-=10+100*(q.outs-.05)
  if(safe&&q.outs>.041)v-=4+100*(q.outs-.041)
  if(q.sw>(safe?.94:.965)||q.fw>(safe?.94:.965)||Math.min(...q.av)<(safe?99.25:98.8)||q.marg[2]<(safe?3:2.2)||(safe&&Math.min(...q.marg)<2))v-=80
  if(safe&&g.p.some((a,j)=>a[6]<G.p[j][6]-2))v-=80
  if(!fast&&!loose&&g.p.some((a,j)=>a[0]!==G.p[j][0]||a[1]!==G.p[j][1]))v-=80
  if(v>0&&!loose&&q.outs<=.05){
   let w=probe(g);q.shock=w
   let pen=0;for(let z of w){pen+=Math.max(0,-.5-Math.min(...z.sl))+Math.max(0,-z.age)+Math.max(0,Math.max(z.sw,z.fw)-.999)
    if((!fast&&z.ext>.05)||z.bad.some(s=>s!=='margin'))pen+=.1
   }if(pen>1e-8)v-=5+pen*6
  }
  let a={...q,final:v};memo.set(q.k,a);return a
 }
 let start=read(S+from+'.json').top[0].g
 let base=copy(start)
 base.o.bottlingLine=(sw||safe)?L[3]:L[1];base.o.rmInspection=copy(G.o.rmInspection)
 base.o.rmPalletLocations=safe?470:455;base.o.fgPalletLocations=safe?1350:1320
 if(!fast&&!loose)base.p[4][1]='Middle'
 if(safe){base.p=copy(G.p);base.n=copy(G.n);base.s.forEach((a,i)=>{a[0]=[96,96,95][i];a[2]=['17.00','12.00','12.00'][i]})}
 base.t=[[6,2.5],[16,2],[7,2.2],[8,1.8],[17,2.1],[13,2.1]]
 base.s.forEach((a,i)=>{a[1]=(safe||sw)?66:68;a[5]=((safe||sw)?['None','Heavy','Light']:['None','None','Heavy'])[i];a[0]=[96,96,safe?95:96][i]})
 if(mode==='soft'){base.s[1][5]='Heavy';base.s[2][5]='Middle';base.s[2][0]=95}
 if(id.startsWith('up')){base=copy(start);base.o.rmInspection=copy(G.o.rmInspection)}
 for(let j=0;j<5;j++)if(!base.n[j][1])base.n[j][1]=G.n[j][1]
 let cur=rate(base)
 function group(fn){let orig=cur;fn(f=>{let g=copy(orig.g);f(g);let z=rate(g);if(z.final>cur.final+1e-7)cur=z})}
 function rnd(g){let i=N(3),j=N(5),k=N(6),t=g.t[k],s=g.s[i],n=g.n[j],p=g.p[j],o=g.o
  switch(N(16)){
   case 0:case 1:case 2:case 3:t[1]=clamp(t[1]+step([.1,.1,.2,.3,.5]),1,3.5);break
   case 4:case 5:case 6:t[0]=clamp(t[0]+step([1,2,3,4]),3,22);if(coin())t[1]=clamp(t[1]+step([.1,.2,.3]),1,3.5);break
   case 7:case 8: n[0]=clamp(n[0]+step([.1,.2,.4,.7]),.6,7);if(coin())p[6]=clamp(p[6]+step([1,2,4]),80,99);break
   case 9:n[1]=clamp(n[1]+step([.1,.3,.5,1]),.1,4);break
   case 10:s[2]=pick(dl);if(coin())s[0]=pick([94,95,96,97,98]);break
   case 11: {let v=pick([68,69,70,71,72,73,74,75,76]);g.s.forEach(a=>a[1]=v);break}
   case 12:s[3]=pick(unit);if(coin())s[5]=pick(promos);break
   case 13:p[4]=pick(win);if(coin(.4))p[3]=pick(units[j]);break
   case 14:o.preventiveMaintenance=pick(['Minimal','Extensive']);if(coin(.3)&&fast)o.rmInspection[P[j]]=!o.rmInspection[P[j]];break
   case 15: {let u=pick(['rmPalletLocations','fgPalletLocations']);o[u]=clamp(o[u]+step([10,25,50]),200,1600);break}
  }
 }
 for(let pass=0;pass<+passes;pass++){
  for(let j of [1,4,2,3,5,0])group(add=>{for(let x=-3;x<=4;x++)for(let y of [-.6,-.4,-.3,-.2,-.1,0,.1,.2,.3,.4,.6])add(g=>{g.t[j][0]=clamp(g.t[j][0]+x,3,23);g.t[j][1]=clamp(g.t[j][1]+y,.9,3.7)})})
  group(add=>{for(let sh=64;sh<=74;sh++)for(let x of ['None','Heavy'])for(let y of promos)for(let z of promos)add(g=>g.s.forEach((s,i)=>{s[1]=sh;s[5]=[x,y,z][i]}))})
  for(let j of [2,0,1])group(add=>{for(let x of dl)for(let y of [94,95,96,97,98,99])for(let u of unit)add(g=>{g.s[j][2]=x;g.s[j][0]=y;g.s[j][3]=u})})
  group(add=>{for(let x of promos)for(let y of promos)for(let z of promos)add(g=>g.s.forEach((s,i)=>s[5]=[x,y,z][i]))})
  for(let j of [2,1,0,3,4])group(add=>{for(let v of [G.p[j][6],82,83,85,87,88,89,90,91,92,93,94,95,96,97,98,99])for(let delta of [-.5,-.3,-.1,0,.1,.3,.5])add(g=>{g.p[j][6]=v;g.n[j][0]=clamp(g.n[j][0]+delta,.6,7)})})
  for(let i=0;i<26;i++)group(add=>{for(let j=0;j<52;j++)add(g=>{let times=pick([1,1,2,2,3,4]);for(let a=0;a<times;a++)rnd(g)})})
  hist.push(cur);save();write(S+id+'-result.json',{hist,top:[...memo.values()].sort((a,b)=>b.final-a.final).slice(0,60)});console.log(id,cur.v,cur.a,cur.final)
 }
}
