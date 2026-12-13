import fs from 'node:fs'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {spawnSync} from 'node:child_process'
import {S,root,read,write,apply,d,simulate} from './core.mts'
import assert from 'node:assert/strict'
const dir=fs.mkdtempSync(path.resolve(S,'ui-local-')),source=fs.readFileSync('dist/index.html','utf8')
console.log('local',dir)
let out=[]
for(let [j,z] of read(root+'r2_phuong_an.json').entries()){
 const i=apply(z.patch),f=path.resolve(dir,'app'+j+'.html')
 const setup='<head><meta http-equiv="Content-Security-Policy" content="connect-src \'none\'"><script>localStorage.setItem("tfc-sim:session:v1",JSON.stringify({mode:"solo",team:"",role:"ops"}));localStorage.setItem("tfc-sim:inputs:v1:official",JSON.stringify('+JSON.stringify(i)+'));localStorage.setItem("tfc-sim:tab","ops");</script>'
 const extra='<script>setTimeout(async()=>{let obs={roi:document.body.innerText.slice(0,430),tabs:{}};for(let b of Array.from(document.querySelectorAll("button[role=tab]"))){if(/Ops|Sales|Purchasing|Supply Chain|Finance|Round 2/.test(b.innerText)){b.click();await new Promise(r=>setTimeout(r,90));obs.tabs[b.innerText]=Array.from(document.querySelectorAll(".warn-critical")).map(z=>z.innerText.slice(0,120))}}document.body.setAttribute("data-check",encodeURIComponent(JSON.stringify(obs)))},200)</script></body>'
 fs.writeFileSync(f,source.replace('<head>',()=>setup).replace('</body>',()=>extra))
 let r=spawnSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--disable-background-networking','--no-first-run','--no-default-browser-check','--user-data-dir='+path.join(dir,'p'+j),'--virtual-time-budget=4000','--dump-dom',pathToFileURL(f).href+'?mock=1&data=official'],{windowsHide:true,timeout:24000,maxBuffer:15000000,encoding:'utf8'})
 let m=r.stdout?.match(/data-check="([^"]+)"/)
 if(!m)throw Error([r.status,r.error,r.stderr?.slice(0,600),r.stdout?.slice(-350)].join(' '))
 let w=JSON.parse(decodeURIComponent(m[1]))
 console.log(z.name,w)
 const roi=(simulate(i,d).finance.roi*100).toFixed(2)
 assert(w.roi.replaceAll(',','.').includes(roi))
 assert(Object.keys(w.tabs).length>=4&&Object.values(w.tabs).every(v=>!v.length))
 out.push({name:z.name,roi,tabs:w.tabs})
}
write(S+'ui-check.json',out)
