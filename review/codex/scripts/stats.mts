import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {S,root,read,write,round} from './core.mts'
import {hash,key} from './search.mts'
let map=new Map(),counts={},overlap={},alerts={},stages={},first={},top={},duplicates=0
function count(k,v,a){a[k]=(a[k]||0)+v}
function take(t,stage){let [id,k,v,a,bad,red]=t
 if(map.has(id)){duplicates++;if(Math.abs(map.get(id)[2]-v)>.00001||map.get(id)[1]!==k)throw Error(id);return}
 map.set(id,t);count(k,1,counts)
 for(let s of bad.split(',').filter(Boolean))count(s,1,overlap)
 for(let s of red.split(',').filter(Boolean))count(s,1,alerts)
 count(stage,1,stages)
 if(k==='ok'){count(stage,1,first);top[stage]=Math.max(top[stage]||-999,v)}
}
for(let a of read(S+'scan.json'))take([hash(a.g),key(a),a.v,a.a,a.bad.join(','),a.red.join(',')],'scan')
for(let s of ['evo','a','e','w','f','max','vp','joined','fine']){
 for(let f of fs.readdirSync(S).filter(x=>new RegExp('^'+s+'[0-9]*\\.gz$').test(x)).sort()){
 for(let t of JSON.parse(gunzipSync(fs.readFileSync(S+f)).toString()))take(t,s)
 }}
const risky=['juice','tank','utilities','rule','bias','narrow','capacity']
const illusion=[...map.values()].filter(t=>t[4].split(',').some(x=>risky.includes(x))).length
const uniqueRisk=[...map.values()].filter(t=>t[1]!=='red'&&t[1]!=='CI'&&t[4].split(',').some(x=>risky.includes(x))).length
const onlyMargin=[...map.values()].filter(t=>t[4]==='margin').length
if(uniqueRisk+onlyMargin+counts.ok+counts.CI+counts.red!==map.size)throw Error('unclassified')
const obj={illusion,uniqueRisk,onlyMargin,total:map.size,duplicates,counts,overlap,alerts,stages,first,top}
write(S+'stats.json',obj);console.log(obj)
