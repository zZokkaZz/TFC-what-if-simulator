import {G,K,P,C,A,L,M,copy,patch,evaluate,d,read,S,root,listing,market,setMach,split,mix,write,round} from './core.mts'
const out=[],seen=new Set(),t=Date.now();let last=t
function add(dept,group,name,f){
 let g=copy(G); f(g);let id=JSON.stringify(g);if(seen.has(id))return;seen.add(id)
 let e=evaluate(g)
 out.push({dept,group,name,g,...e})
 if(Date.now()-last>20000){write(S+'scan.json',out);console.log(out.length,group);last=Date.now()}
}
add('Gốc','Gốc','R2',()=>{})
for(let [k,v] of Object.entries({rmPalletLocations:[250,300,350,375,400,425,450,525,550,600,700],fgPalletLocations:[800,900,1000,1100,1150,1200,1250,1300,1350,1400,1500,1600],rmFte:[0,1,2,3,4],fgFte:[0,1,2,3,4,5,6],intakeDays:[1,2,4,5,7,10,15,20],preventiveMaintenance:['Minimal','Extensive','None'],breakdownTraining:[false],shifts:[1,2,3,5],smed:[false],increaseSpeed:[false],mixer:M,bottlingLine:L})){
 for(let a of v)add('Ops',k,k+' '+a,g=>g.o[k]=a)
}
for(let c of P)add('Ops','Kiểm NL',c,g=>g.o.rmInspection[c]=!g.o.rmInspection[c])
for(let j=0;j<4;j++)for(let h=0;h<4;h++)if(j!==h)for(let u of [[3,4,5],[1,4],[3],[0,3]])for(let sh of [[2,2],[3,2],[2,3]])add('Ops','Chia dây chuyền',[j,h,u.join('+'),sh.join('+')].join('/'),g=>split(g,j,h,...sh,u))
for(let j=0;j<3;j++)for(let h=0;h<3;h++)if(j!==h)for(let u of [[1,4],[0,2,3],[1,2,4,5],[0],[3],[0,3],[3,4,5]])add('Ops','Chia trộn',[j,h,u.join('+')].join('/'),g=>mix(g,j,h,u))
for(let j=0;j<3;j++)for(let k=0;k<6;k++)for(let w of [[75,80,90,93,94,95,96,97,98,99,100],[60,65,67,69,70,71,72,73,74,75,78,80,85],['12.00','14.00','17.00','20.00'],['Box','Pallet layer','Pallet'],[2,3,4,5,6,7,8],['None','Middle','Heavy']][k])add('Sales',['SL','Hạn dùng','Chốt đơn','Đơn vị bán','Hạn thu','Khuyến mãi'][k],C[j]+' '+w,g=>g.s[j][k]=w)
for(let [k,vs] of [[0,[93,94,95,96,97,98,99]],[1,[65,69,70,71,72,73,74,75]],[5,['None','Middle','Heavy']]])for(let v of vs)add('Sales',['SL chung','Hạn chung','','','','KM chung'][k],String(v),g=>g.s.forEach(s=>s[k]=v))
for(let cell of A)add('Sales','Bỏ cặp',cell,g=>g.cut=[cell])
for(let sku of K)add('Sales','Bỏ SKU',sku,g=>g.cut=A.filter(c=>c.endsWith('|'+sku)))
for(let j=0;j<6;j++)for(let x of [-10,-5,5,10,15])add('Sales','Forecast',K[j]+' '+x,g=>g.bias[j]=x)
for(let r of ['First come, first served','Customer priority'])add('Sales','Thiếu hàng',r,g=>g.rule=r)
for(let j=0;j<6;j++){
 for(let v=1;v<=25;v++)add('SC','Chu kỳ',K[j]+' '+v,g=>g.t[j][0]=v)
 for(let v=0;v<=42;v+=2)add('SC','SS TP',K[j]+' '+v/10,g=>g.t[j][1]=v/10)
}
for(let v=1;v<=6;v++)add('SC','Frozen',String(v),g=>g.freeze=v)
for(let j=0;j<5;j++){
 let c=P[j],n=d.purchasing.negotiation.find(x=>x.component===c)
 for(let z=0;z<2;z++)for(let v of z===0?[0,.5,1,1.3,1.5,1.7,2,2.2,2.5,2.8,3,3.5,4,4.5,5,6,7,8]:[0,.1,.2,.3,.4,.5,.6,.7,.8,1,1.2,1.5,2,2.5,3,4,6,10,26])add('SC',z?'Lô NL':'SS NL',c+' '+v,g=>g.n[j][z]=v)
 for(let name of market[j]){
  if(name===G.p[j][0])continue
  let l=listing(j,name)
  add('Pur','Niêm yết',name,g=>g.p[j]=l)
  for(let mode of ['Dose','Fruta del Sol','Sabrosa Fresca'].includes(name)?['Boat','Truck']:[l[2]])add('Pur','Đổi NCC',name+' '+mode,g=>g.p[j]=[name,G.p[j][1],mode,...G.p[j].slice(3,6),Math.min(99,l[6])])
  if(j>=2)add('Pur','NCC phụ',name,g=>g.dual[j]=name)
 }
 for(let [k,vs] of [[1,n.qualities],[3,n.tradeUnits],[4,n.deliveryWindows],[5,[1,2,3,4,5,6,7]],[6,[75,80,82,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100]]])for(let v of vs)add('Pur',['','Chất lượng','','Đơn vị mua','Cửa sổ','Hạn trả','Đúng hạn'][k],c+' '+v,g=>g.p[j][k]=v)
}
write(S+'scan.json',out)
console.log(out.length,out.filter(a=>!a.bad.length).length,(Date.now()-t)/1000)
for(let h of new Set(out.map(o=>o.group))){let best=out.filter(x=>x.group===h&&!x.bad.length).sort((a,b)=>b.v-a.v)[0];if(best)console.log(h,best.name,round(best.a),round(best.v))}

