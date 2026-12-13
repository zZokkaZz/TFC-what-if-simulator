import {G,P,C,K,A,L,M,S,root,copy,read,write,evaluate,market,listing,split,mix,round} from './core.mts'
import {runner,init,mutate,win,qual,units,dl,unit,promos} from './search.mts'
const {check,save}=runner('vp'),R=init(20261213),{N,pick,coin,step}=R,scan=read(S+'scan.json'),vp=[]
for(let [j,dept] of ['Pur','Ops','Sales','SC'].entries()){
 const fn=q=>[-q.roles[0],-q.roles[1],q.ct,-q.roles[3]][j]
 let best=check(copy(G))
 const test=g=>{let q=check(g);if(!q.bad.length&&(fn(q)>fn(best)+1e-9||Math.abs(fn(q)-fn(best))<1e-9&&q.v>best.v))best=q}
 for(let a of scan.filter(a=>a.dept===dept))test(a.g)
 for(let pass=0;pass<2;pass++){
  for(let a of scan.filter(a=>a.dept===dept)){
    let g=copy(best.g)
    for(let k of ['t','n','p','dual','s'])for(let i in g[k])if(JSON.stringify(a.g[k][i])!==JSON.stringify(G[k][i])){
     if(k==='p'&&a.g[k][i][0]!==G[k][i][0])g[k][i]=copy(a.g[k][i])
     else if(k==='dual')g[k][i]=a.g[k][i]
     else for(let z in a.g[k][i])if(a.g[k][i][z]!==G[k][i][z])g[k][i][z]=a.g[k][i][z]
    }
    if(dept==='Ops'){
     if(a.g.o.extraLines.length||a.g.o.extraMixers.length)continue
     for(let k in a.g.o)if(JSON.stringify(a.g.o[k])!==JSON.stringify(G.o[k]))g.o[k]=copy(a.g.o[k])
    }
    if(a.g.cut.length)g.cut=copy(a.g.cut)
    if(g.dual.some((v,i)=>v===g.p[i][0]))continue
    test(g)
  }
  for(let m=0;m<175;m++){
   let g=copy(best.g)
   for(let t=0;t<2;t++){
    let a=mutate(copy(g),R,'free')
    for(let k of [['p','dual'],['o'],['s','cut'],['t','n']][j])g[k]=a[k]
   }
   if(g.dual.some((v,i)=>v===g.p[i][0]))continue
   test(g)
  }
 }
 vp.push(best);console.log(dept,best.a,best.v)
}
let g={...copy(G),o:vp[1].g.o,s:vp[2].g.s,cut:vp[2].g.cut,n:vp[3].g.n,t:vp[3].g.t,p:vp[0].g.p,dual:vp[0].g.dual}
vp.push(check(g));save();write(S+'vp-result.json',vp)

