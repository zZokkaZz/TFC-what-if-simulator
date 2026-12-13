import {G,P,C,K,A,L,M,S,root,copy,read,write,evaluate,market,listing,split,mix,round,simulate,apply,patch,d,b,inspect} from './core.mts'
import {runner,init,mutate,win,qual,units,dl,unit,promos,clamp} from './search.mts'
import {probe} from './web.mts'
import {buildIssues} from '../../../src/model/issues.ts'
const [id,mode,seed,from,passes]=process.argv.slice(2)
const {check,save}=runner(id),R=init(+seed),{N,pick,coin,step}=R,records=new Map(),safe=mode==='safe',att=mode==='attack',fast=mode==='fast',combo=mode==='combo'
const src=read(S+from+'-result.json').top[0].g
function rank(g){
 let q=check(g);if(records.has(q.k))return records.get(q.k)
 let value=q.v, flags=[]
 if(q.bad.length)flags.push('base')
 if(q.outs>.05)flags.push('web')
 if(q.sw>(safe?.94:.97)||q.fw>(safe?.94:.97)||Math.min(...q.av)<99||g.p.some((s,i)=>s[1]!==G.p[i][1])) flags.push('risk')
 if(safe&&(q.marg[2]<3||Math.min(...q.marg)<1.95||q.outs>.043))flags.push('safe')
 if(!att&&!fast&&!combo&&g.o.bottlingLine===L[1]&&q.outs>.044)flags.push('buffer')
 if(flags.length)value-=60+5*flags.length
 if(!flags.length){
  let residual=q.v
  if(!att&&!fast&&!combo&&q.v<best-0.2)value-=40
  else{
   let shocks=probe(g)
   q.shocks=shocks
   if(shocks.some(z=>z.bad.some(x=>x!=='margin')||(!att&&z.ext>.05)))flags.push('end')
   if(flags.length)value-=20
   if(!flags.length&&value>best)best=value
   if(!flags.length&&att)value+=Math.min(0,q.a-32.15)*.75
  }
 }
 let z={...q,value,flags};records.set(q.k,z);return z
}
let best=-100
let cur=rank(src)
function group(fn){let orig=cur;fn(f=>{let g=copy(orig.g);f(g);let z=rank(g);if(z.value>cur.value+1e-7)cur=z})}
function out(){
 let a=[...records.values()].filter(q=>!q.flags.length&&q.shocks)
 let top=a.sort((a,b)=>b.v-a.v).slice(0,75)
 let high=a.filter(q=>q.v>top[0]?.v-.75).sort((a,b)=>b.a-a.a).slice(0,40)
 write(S+id+'-result.json',{top,high,other:a.filter(q=>q.shocks.every(z=>z.ext<=.05)).sort((a,b)=>b.v-a.v).slice(0,30),cur})
 console.log(id,'web',a.length,top[0]?.v,top[0]?.a,high[0]?.a,cur.value);save()
}
for(let pass=0;pass<+passes;pass++){
 for(let j of [2,1,0,3,4]){
  group(add=>{for(let rel of [G.p[j][6],82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99])for(let step of [-.4,-.2,-.1,0,.1,.2,.4])add(g=>{g.p[j][6]=rel;g.n[j][0]=clamp(g.n[j][0]+step,.6,7)})})
  group(add=>{for(let tu of units[j])for(let l of [.1,.2,.3,.4,.5,.6,.7,.8,.9,1,1.2,1.5,2,2.1,2.2,2.4,2.6,2.8,3,3.5,4])add(g=>{g.p[j][3]=tu;g.n[j][1]=l})})
  group(add=>{for(let w of win)for(let u of [0,-.1,.1])add(g=>{g.p[j][4]=w;g.n[j][0]=clamp(g.n[j][0]+u,.6,7)})})
 }
 for(let key of ['rm','fg'])group(add=>{for(let j=1;j<=4;j++)for(let a=-90;a<=90;a+=10)add(g=>{g.o[key+'Fte']=j;g.o[key+'PalletLocations']+=a})})
 for(let j of [2,0,1])group(add=>{for(let x of dl)for(let sl of [94,95,96,97,98,99])for(let u of unit)add(g=>{g.s[j][0]=sl;g.s[j][2]=x;g.s[j][3]=u})})
 group(add=>{for(let a of ['None','Heavy'])for(let y of promos)for(let z of promos)for(let sh=67;sh<=72;sh++)add(g=>g.s.forEach((s,i)=>{s[1]=sh;s[5]=[a,y,z][i]}))})
 for(let j of [1,4,5,2,0,3])group(add=>{for(let x=-3;x<=4;x++)for(let y of [-.6,-.4,-.3,-.2,-.1,0,.1,.2,.3,.4,.6])add(g=>{g.t[j][0]=clamp(g.t[j][0]+x,3,23);g.t[j][1]=clamp(g.t[j][1]+y,.9,3.7)})})
 for(let m=0;m<20;m++)group(add=>{for(let z=0;z<50;z++)add(g=>{let j=N(6),k=N(6),i=N(3),u=N(5)
  g.t[j][0]=clamp(g.t[j][0]+step([1,2,3]),3,23);g.t[k][1]=clamp(g.t[k][1]+step([.1,.2,.3]),1,3.3)
  if(coin(.4)){g.s[i][5]=pick(promos);if(coin())g.s[i][2]=pick(dl)}if(coin(.4)){g.p[u][6]=clamp(g.p[u][6]+step([1,2,3]),81,99);g.n[u][0]=clamp(g.n[u][0]+step([.1,.2,.4]),1,6)}
  if(coin(.3)){let sh=pick([68,69,70,71,72]);g.s.forEach(s=>s[1]=sh)}
 })})
 out()
}
