import {G,P,C,K,A,L,M,S,root,copy,read,write,evaluate,round} from './core.mts'
import {runner,init,clamp} from './search.mts'
import {probe} from './web.mts'
let [id,seed]=process.argv.slice(2),{check,save}=runner(id),{pick,N,coin,step}=init(+seed),memo=new Map(),top=[],high=[]
let attacks=id==='fine1'
let source=['max2','max1','f1'].flatMap(t=>{let a=read(S+t+'-result.json');return [a.top[0].g,a.high[0].g]})
function rate(g){
 let q=check(g); if(memo.has(q.k))return
 memo.set(q.k,1)
 if(q.bad.length||q.outs>.05||Math.max(q.sw,q.fw)>.97||Math.min(...q.av)<99||q.v<29.23)return
 if(top.length>=30&&q.v<top.at(-1).v&&q.a<high.at(-1).a)return
 let shocks=probe(g)
 if(shocks.some(z=>z.bad.some(a=>a!=='margin')||z.ext>.05||Math.min(...z.m)<0))return
 q.shocks=shocks
 for(let [b,k] of [[top,'v'],[high,'a']]){b.push(q);b.sort((a,b)=>b[k]-a[k]);if(b.length>30)b.pop()}
}
for(let g of source)rate(g)
for(let z=0;z<9;z++){
 for(let j=0;j<750;j++){
 let g=copy(coin(.29)?pick(source):pick((attacks?high:top).slice(0,12)).g)
 let w=pick([69,69,70,70,71]),a=pick(attacks?[[97,98,96,'17.00','12.00'],[97,98,96,'20.00','12.00'],[97,98,96,'17.00','14.00'],[97,97,96,'20.00','12.00']]:[[96,96,96,'17.00','14.00'],[96,97,96,'17.00','14.00'],[96,96,96,'20.00','14.00']])
 g.s.forEach((t,i)=>{t[0]=a[i];t[1]=w});g.s[0][2]=a[3];g.s[2][2]=a[4]
 for(let h=0,f=pick([1,2,2,3,4]);h<f;h++){
 let i=N(6),k=N(5),s=N(3)
 switch(N(11)){
 case 0:case 1:case 2:g.t[i][0]=clamp(g.t[i][0]+step([1,1,2,3]),4,23);break
 case 3:case 4:g.t[i][1]=clamp(g.t[i][1]+step([.1,.1,.2]),1,3.3);break
 case 5:g.n[k][0]=clamp(g.n[k][0]+step([.1,.2,.3]),.8,6);break
 case 6:g.n[k][1]=clamp(g.n[k][1]+step([.1,.2,.3]),.1,3);break
 case 7:g.p[k][6]=clamp(g.p[k][6]+step([1,2,3]),80,99);break
 case 8:{let key=coin()?'fgPalletLocations':'rmPalletLocations';g.o[key]=clamp(g.o[key]+step([5,10,20,30]),250,1650);break}
 case 9:g.s[s][5]=pick(['Light','None','Middle','Heavy']);break
 case 10:if(coin())g.t[1][0]=pick([17,18,19,20]);else g.t[4][0]=pick([17,18,19,20]);break
 }
 }
 rate(g)
 }
 save();write(S+id+'-result.json',{top,high});console.log(top[0].v,top[0].a,high[0].a,high[0].v)
}
