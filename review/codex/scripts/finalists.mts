import {G,P,C,K,A,L,M,S,root,copy,read,write,evaluate,market,listing,split,mix,round,simulate,apply,patch,d,b,inspect} from './core.mts'
import {runner,init,mutate,win,qual,units,dl,unit,promos,clamp} from './search.mts'
import {probe} from './web.mts'
const [id,source,seed,mode]=process.argv.slice(2)
const {check,save}=runner(id),R=init(+seed),{pick,coin,N,step}=R,tops=[],memo=new Map(),att=mode==='attack',safe=mode==='safe'
const base=read(S+source+'-result.json').top[0].g
function calc(g,limit=-500){
 let q=check(g);if(memo.has(q.k))return memo.get(q.k)
 if(q.bad.length||q.outs>.05||Math.max(q.sw,q.fw)>.97||Math.min(...q.av)<99)return null
 if(safe&&(Math.min(...q.marg)<1.94||q.marg[2]<3))return null
 if(!att&&q.marg[2]<2.3)return null
 let value=q.v
 if(att)value-=Math.max(0,32.2-q.a)*.8
 if(value<limit)return null
 let shocks=probe(g)
 if(shocks.some(z=>z.bad.some(a=>a!=='margin')||z.ext>.05||Math.min(...z.m)<0))return null
 let o={...q,value,shocks}
 memo.set(o.k,o);tops.push(o);return o
}
let cur
for(let n of [source,'f2','w4','f3']){
 let g=copy(read(S+n+'-result.json').top[0].g);if(safe&&g.o.bottlingLine!==L[3])continue
 if(att){g.s[0][0]=97;g.s[1][0]=98;g.s[2][2]='12.00';g.s[0][2]='17.00'}
 let q=calc(g)
 if(q&&(!cur||q.value>cur.value))cur=q
}
if(!cur)throw Error('no seed')
function group(fn){
 let orig=cur;fn(f=>{let g=copy(orig.g);f(g);let q=calc(g,cur.value-.018);if(q&&q.value>cur.value+1e-8)cur=q})
}
function flush(){
 let top=tops.sort((a,b)=>b.value-a.value).slice(0,50)
 write(S+id+'-result.json',{top,high:tops.filter(t=>t.v>cur.v-.32).sort((a,b)=>b.a-a.a).slice(0,30)});save();console.log(id,cur.v,cur.a,cur.outs)
}
for(let z=0;z<2;z++){
 group(add=>{for(let s=65;s<=73;s++)for(let a of ['None','Heavy','Light'])for(let b of promos)for(let c of promos)add(g=>g.s.forEach((r,i)=>{r[1]=s;r[5]=[a,b,c][i]}))})
 for(let j of [0,1,2])group(add=>{for(let sl of [94,95,96,97,98,99])for(let x of dl)for(let y of unit)add(g=>{g.s[j][0]=sl;g.s[j][2]=x;g.s[j][3]=y})})
 for(let j of [1,2,0,3,4])group(add=>{
  for(let w of win)for(let n of [0,-.1,.1])for(let rel of [G.p[j][6],cur.g.p[j][6],cur.g.p[j][6]+1,cur.g.p[j][6]-1])add(g=>{g.p[j][4]=w;g.p[j][6]=rel;g.n[j][0]=round(g.n[j][0]+n)})
  for(let u of units[j])for(let n of [.1,.2,.3,.4,.5,.6,.7,.8,.9,1,1.2,1.4,1.8,2,2.1,2.2,2.3,2.4,2.5,2.6])add(g=>{g.p[j][3]=u;g.n[j][1]=n})
 })
 for(let m=0;m<45;m++)group(add=>{for(let n=0;n<60;n++)add(g=>{
   let i=N(6),j=N(6),k=N(5),s=N(3);if(coin(.7))g.t[i][0]=clamp(g.t[i][0]+step([1,1,2,3,4]),3,21)
   if(coin(.75))g.t[j][1]=clamp(g.t[j][1]+step([.1,.2,.3,.4]),1,3.3)
   if(coin(.32)){let h=pick([67,68,69,70,71,72]);g.s.forEach(a=>a[1]=h)}
   if(coin(.25))g.s[s][5]=pick(promos)
   if(coin(.2))g.s[s][2]=pick(dl)
   if(coin(.45))g.n[k][0]=clamp(g.n[k][0]+step([.1,.2,.3]),.7,7)
   if(coin(.2))g.p[k][6]=clamp(g.p[k][6]+step([1,2,3]),80,99)
   if(coin(.25)){let key=coin()?'fgPalletLocations':'rmPalletLocations';g.o[key]=clamp(g.o[key]+step([5,10,20,40,60]),250,1650)}
  })})
 flush()
}
