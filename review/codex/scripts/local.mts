import {G,K,P,C,A,L,M,copy,patch,evaluate,d,read,S,root,listing,market,setMach,split,mix,write,round,Bwash,Brun,apply,simulate,BASE,b} from './core.mts'
import {runner,init,clamp,dl,unit,win,qual,units,promos,both} from './search.mts'
const [id,from,mode,seed,passes]=process.argv.slice(2)
const R=init(+seed),{pick,N,coin,step}=R,{check,save,top}=runner(id,mode)
let cur=check(read(S+from+'.json').top[0].g)
function group(fn){let orig=cur;fn(f=>{let g=copy(orig.g);f(g);let x=check(g);if(x.score>cur.score+1e-7)cur=x})}
function ops(){
 group(add=>{for(let l of [0,1,3])for(let s of [3,4,5])for(let m of ['Minimal','Extensive','None'])for(let sm of [true,false])for(let tr of [true,false])add(g=>{setMach(g,l,s);Object.assign(g.o,{preventiveMaintenance:m,smed:sm,breakdownTraining:tr})})})
 for(let c of P)group(add=>add(g=>g.o.rmInspection[c]=!g.o.rmInspection[c]))
 for(let u of ['rm','fg'])group(add=>{for(let n=1;n<=(u==='rm'?3:5);n++)for(let t=-150;t<=150;t+=15)add(g=>{g.o[u+'Fte']=n;g.o[u+'PalletLocations']+=t})})
}
function sales(){
 for(let j of [2,1,0])group(add=>{for(let sl of [94,95,96,97,98,99])for(let x of dl)for(let u of unit)add(g=>{g.s[j][0]=sl;g.s[j][2]=x;g.s[j][3]=u})})
 group(add=>{for(let p of promos)for(let q of promos)for(let r of promos)add(g=>g.s.forEach((s,k)=>s[5]=[p,q,r][k]))})
 group(add=>{for(let s=65;s<=78;s++)add(g=>g.s.forEach(t=>t[1]=s))})
}
function products(pass){
 for(let j of [1,4,2,0,3,5])group(add=>{for(let m=0;m<160;m++)add(g=>{
  let [ip,ss]=g.t[j];let v=m<75?ss+((m%15)-7)/10:pick([1.3,1.5,1.7,1.8,1.9,2.1,2.3,2.6,2.8,3.1])
  g.t[j]=[clamp(m<75?ip+Math.floor(m/15)-2:ip+step([1,2,3,4,5,6,8]),2,22),clamp(v,.7,3.6)]
  if(m>=75){let k=N(6);if(k!==j){g.t[k][0]=clamp(g.t[k][0]+step([1,2,3,4]),3,22);g.t[k][1]=clamp(g.t[k][1]+step([.1,.2,.4]),1,3.2)}if(coin(.35))g.s.forEach(a=>a[1]=clamp(a[1]+step([1,2]),66,76))}
 })})
}
function pur(pass){
 for(let j of [2,1,0,4,3]){
  group(add=>{for(let v of [0,.1,.2,.3,.4,.5,.6,.7,.8,1,1.2,1.4,1.6,1.8,2,2.2,2.4,2.5,2.6,2.8,3,3.5,4])for(let ss of [-.2,0,.2])add(g=>{g.n[j]=[clamp(g.n[j][0]+ss,.6,7),v]})})
  group(add=>{for(let rel of [80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99])for(let delta of [-.6,-.4,-.2,-.1,0,.1,.2,.4,.7,1])add(g=>{g.p[j][6]=rel;g.n[j][0]=clamp(g.n[j][0]+delta,.6,7.5)})})
  group(add=>{for(let w of win)for(let t of units[j])for(let v of [0,.2,.5])add(g=>{g.p[j][4]=w;g.p[j][3]=t;g.n[j][0]=clamp(g.n[j][0]+v,.6,7.5)})})
  if(pass==0)group(add=>{for(let n of market[j])for(let u of both(n)?['Boat','Truck']:[listing(j,n)[2]])for(let t of units[j])for(let rel of [listing(j,n)[6],95,90,85])add(g=>{g.p[j]=[n,j===4?pick(['Middle','High','Poor']):'High',u,t,pick(win),8,rel]})})
 }
}
for(let k=0;k<+passes;k++){
 if(k%2) {products(k);pur(k);ops();sales()}else {sales();ops();pur(k);products(k);sales()}
 console.log(id,k,cur.v,cur.a,cur.score)
 save()
}
