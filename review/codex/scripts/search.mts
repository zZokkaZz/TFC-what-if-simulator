import {G,K,P,C,A,L,M,copy,patch,evaluate,d,read,S,root,listing,market,setMach,split,mix,write,round,Bwash,Brun,apply,simulate,BASE,b} from './core.mts'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import fs from 'node:fs'
export const hash=g=>createHash('sha256').update(JSON.stringify(patch(g))).digest('hex').slice(0,24)
export const key=(r)=>r.bad.includes('red')?'red':r.bad.includes('CI')?'CI':r.bad[0]||'ok'
export const units=d.purchasing.negotiation.map(x=>x.tradeUnits), promos=['None','Light','Middle','Heavy'],dl=['12.00','14.00','17.00','20.00'],unit=['Box','Pallet layer','Pallet'],win=['4 hours','1 day','2 days','1 week'],qual=['High','Middle','Poor']
export const both=(n)=>['Dose','Sabrosa Fresca','Fruta del Sol'].includes(n)
export const clamp=(x,m,M)=>round(Math.min(M,Math.max(m,x)),2)
export function init(seed){
 let v=seed;const rnd=()=>{v=(Math.imul(v,1664525)+1013904223)>>>0;return v/4294967296},N=n=>Math.floor(rnd()*n),pick=a=>a[N(a.length)],coin=(p=.5)=>rnd()<p,step=a=>pick(a)*(coin()?1:-1)
 return {rnd,N,pick,coin,step}
}
export function runner(id,mode='free'){
 const seen=new Map(),log=[],top=[],families={},fails={},start=Date.now()
 let last=start,best=-999,calls=0
 function check(g){
   let k=hash(g);if(seen.has(k))return seen.get(k)
   const e=evaluate(g);let val=e.v,q={g,...e,k},bad=e.bad
   const ok=!bad.length
   if(mode==='safe'){if(e.marg[0]<2||e.marg[1]<2||e.marg[2]<3||g.o.bottlingLine!==L[3]||g.o.extraLines.length||g.o.extraMixers.length||g.o.mixer!==M[0]||g.cut.length||g.dual.some(Boolean)||g.p.some((t,j)=>t[0]!==G.p[j][0]||t[1]!==G.p[j][1])||Math.min(...e.av)<99||e.fw>.94||e.sw>.94||g.o.intakeDays!==3) val-=100}
   if(mode==='swiss'&&(g.o.bottlingLine===L[1]||g.o.extraLines.some(l=>l.name===L[1])))val-=100
   if(mode==='stable'&&(g.o.extraLines.length||g.o.extraMixers.length||g.o.mixer!==M[0]||g.cut.length||g.dual.some(Boolean)||g.p.some((t,j)=>t[0]!==G.p[j][0]||t[1]!==G.p[j][1])||g.o.intakeDays!==3||Math.min(...e.av)<98.5||e.fw>.96||e.sw>.96)) val-=100
   if(mode==='plain'&&(g.s.some(t=>t[5]!=='Light')||g.o.bottlingLine===L[1]||g.o.extraLines.length||g.o.extraMixers.length||g.o.mixer!==M[0]||g.cut.length||g.dual.some(Boolean)))val-=100
   q.score=ok?val:val-200-bad.length
   seen.set(k,q);calls++;log.push([k,key(q),round(e.v,6),round(e.a,6),bad.join(','),e.red.join(',')])
   if(ok){
    if(q.score>best)best=q.score
    if(top.length<60||q.score>top.at(-1).score){top.push(q);top.sort((a,b)=>b.score-a.score);if(top.length>60)top.pop()}
   }
   const tags=[g.o.bottlingLine,g.o.mixer,'shifts'+g.o.shifts,'promo'+g.s.map(s=>s[5][0]).join(''),...g.p.map(t=>t[0])]
   if(g.o.extraLines.length)tags.push('extraLines'+g.o.extraLines.length)
   if(g.o.extraMixers.length)tags.push('extraMixers'+g.o.extraMixers.length)
   if(g.dual.some(Boolean))tags.push('dual')
   if(g.cut.length)tags.push('cat')
   for(let tag of tags){let repo=ok?families:fails;if(!repo[tag]||repo[tag].v<e.v)repo[tag]=q}
   if(Date.now()-last>20000)save()
   if(Date.now()-start>480000){save();process.exit(0)}
   return q
 }
 function save(){
  write(S+id+'.json',{mode,top,families,fails,calls});fs.writeFileSync(S+id+'.gz',gzipSync(JSON.stringify(log)))
  console.log(id,mode,Math.round((Date.now()-start)/1000)+'s',calls,'best',round(best),'pass',log.filter(t=>t[1]==='ok').length)
  last=Date.now()
 }
 return {check,save,top,seen}
}
export function mutate(g,R,mode){
 const {pick,coin,N,step}=R,k=N(6),j=N(5),i=N(3),a=g.s[i],o=g.o,t=g.t[k],p=g.p[j],n=g.n[j]
 const v=N(100)
 if(v<9){let z=pick([0,1,2,3,4,5,0,0,2,3]);a[z]=pick([[94,95,96,97,98,99],[66,68,70,72,74],dl,unit,[1,2,3],promos][z])}
 else if(v<14){let sh=pick([67,68,69,70,71,72,73,74,75,76]);g.s.forEach(a=>a[1]=sh)}
 else if(v<20){let sl=pick([[97,97,95],[96,96,95],[97,98,96],[98,98,96],[97,97,96],[96,97,96],[96,96,94],[97,97,94],[96,96,96]]);g.s.forEach((a,i)=>a[0]=sl[i])}
 else if(v<25){g.s.forEach(a=>a[5]=pick(['Heavy','Heavy','Heavy','Light','None','Middle']))}
 else if(v<35)t[1]=clamp(t[1]+step([.1,.2,.3,.5,.7]),.7,3.6)
 else if(v<44){t[0]=clamp(t[0]+step([1,2,3,4,7]),2,24);if(coin())t[1]=clamp(t[1]+step([.1,.2,.4]),1,3.5);if(coin())g.t[(k+1+N(5))%6][0]=clamp(g.t[(k+1)%6][0]+step([1,2]),3,21)}
 else if(v<53){let u=N(2);n[u]=clamp(n[u]+step([.1,.2,.4,.8,1.5]),u?.1:.5,u?5:7)}
 else if(v<64){let u=pick([1,2,3,4,5,6,6,6]);p[u]=pick([[],qual,both(p[0])?['Truck','Boat']:[p[2]],units[j],win,[5,6,7,8],[80,82,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99]][u]);if(coin(.4))n[0]=clamp(n[0]+step([.2,.3,.5]),.6,7)}
 else if(v<70){let name=pick(market[j]);let a=listing(j,name);g.p[j]=coin(.25)?a:[name,j<4?'High':pick(qual),a[2],pick([a[3],G.p[j][3]]),pick(win),8,pick([a[6],G.p[j][6],90,93,95,98])];g.dual[j]=null}
 else if(v<78){let f=coin();let z=f?'fgPalletLocations':'rmPalletLocations';o[z]=clamp(o[z]+step([10,25,50,75,100,150]),f?700:200,f?1800:1000)}
 else if(v<83){let f=pick(['rmFte','fgFte','intakeDays','rmInspection']);if(f==='rmInspection')o[f][P[j]]=!o[f][P[j]];else o[f]=f==='intakeDays'?pick([1,2,3,5,7]):f==='rmFte'?pick([1,2,3]):pick([2,3,4])}
 else if(v<89){let z=pick(['smed','increaseSpeed','breakdownTraining','preventiveMaintenance','shifts']);o[z]=z==='preventiveMaintenance'?pick(['Minimal','Extensive','None']):z==='shifts'?pick([3,4,5]):!o[z]}
 else if(v<92)setMach(g,pick([0,1,3,1,3]),pick([3,4,4,4,5]),pick([0,0,1,2]))
 else if(v<94){let c=N(3)+2;g.dual[c]=pick([null,...market[c].filter(n=>n!==g.p[c][0])])}
 else if(v<96)g.cut=coin(.3)?[]:[pick(A)]
 else if(v<98){let a=pick([0,1,3]);split(g,a,pick([0,1,2,3].filter(n=>n!==a)),pick([2,3]),pick([1,2,3]),pick([[0,1,2],[3,4,5],[0,3],[1,4],[0],[3]]))}
 else{let h=N(3);mix(g,h,pick([0,1,2].filter(n=>n!==h)),pick([[1,4],[1,2,4],[0],[0,3],[3,4,5]]))}
 return g
}
function cross(g,q,R){
 const {coin}=R
 for(let h of ['s','n','t','p'])for(let j=0;j<g[h].length;j++)if(coin(.32)){g[h][j]=copy(q[h][j]);if(h==='p')g.dual[j]=q.dual[j]}
 if(coin(.4))g.o=copy(q.o)
 if(coin(.25))g.cut=copy(q.cut)
 return g
}
export function evolve(id,seed,mode,epochs,warm=[]){
 const R=init(seed),{N,pick,coin}=R,{check,save,top}=runner(id,mode),sort=(a,b)=>b.score-a.score
 let pop=[check(copy(G)),...warm.map(x=>check(x))]
 for(let z=0;z<160;z++){
  let g=copy(G);let l=mode==='safe'||mode==='plain'||mode==='swiss'?3:pick([1,1,3])
  setMach(g,l,pick([4,4,4,5]));g.o.preventiveMaintenance=pick(['Extensive','Minimal'])
  let promo=mode==='plain'?'Light':pick(['Heavy','Heavy','Heavy','Light','Middle']),sh=pick([68,68,69,70,71])
  g.s.forEach((t,i)=>{t[0]=pick(i===2?[94,95]:[95,96,97]);t[1]=sh;t[5]=promo;t[2]=pick([t[2],'12.00','20.00'])})
  if(coin())g.t[1][1]=pick([2.4,2.5,2.6]);if(coin())g.t[4][1]=pick([2.4,2.5,2.6])
  pop.push(check(g))
 }
 for(let gen=0;gen<epochs;gen++){
  pop.sort(sort);let elite=pop.slice(0,25);let pool=elite.slice()
  let p=()=>pop[Math.floor(R.rnd()**1.8*Math.min(pop.length,75))].g
  for(let i=0;i<90;i++){
   let g=copy(p()); if(coin(.55))cross(g,p(),R)
   let times=pick([1,1,1,2,2,3,4]);for(let j=0;j<times;j++)mutate(g,R,mode)
   pool.push(check(g))
  }
  pop=Array.from(new Map(pool.sort(sort).map(v=>[v.k,v])).values()).slice(0,84)
 }
 save()
}
if(process.argv[1]?.endsWith('search.mts')){const [id,s,mode,ep,from]=process.argv.slice(2);evolve(id,+s,mode,+ep,from?read(S+from+'.json').top.slice(0,20).map(x=>x.g):[])}

