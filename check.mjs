import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage({viewport:{width:1200,height:800}})
await p.addInitScript(()=>{
 window.calls=[]
 const start=AudioBufferSourceNode.prototype.start
 AudioBufferSourceNode.prototype.start=function(...args){
 window.calls.push({rate:this.playbackRate.value,start:args[0],offset:args[1],duration:args[2]})
 return start.apply(this,args)
 }
 navigator.mediaDevices.getUserMedia=async()=>{
 const canvas=document.createElement('canvas')
 canvas.width=960;canvas.height=720
 const ctx=canvas.getContext('2d')
 setInterval(()=>ctx.fillRect(0,0,960,720),33)
 return canvas.captureStream(30)
 }
})
p.on('pageerror',console.error)
p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,250))})
await p.goto('http://localhost:5173/')
await p.waitForTimeout(600)
await p.setViewportSize({width:390,height:844})
if(await p.locator('#demo,footer').count())throw Error('Camera-only interface expected')
await p.click('#start')
await p.waitForFunction(()=>document.querySelector('#elapsed').textContent!=='00:00.0')
await p.click('#help')
const paused=await p.textContent('#elapsed')
await p.waitForTimeout(400)
if(await p.textContent('#elapsed')!==paused)throw Error('Timer ran during help')
await p.click('dialog button')
await p.waitForFunction(value=>document.querySelector('#elapsed').textContent!==value,paused)
console.log(await p.locator('body').innerText())
await p.click('#quit',{timeout:2000})
await p.route('**/main.js*',async route=>{
 const response=await route.fetch()
 const body=(await response.text()).replace('loop(id,trackers)', 'loop(id,{...trackers,...window.fake})')
 await route.fulfill({response,body})
})
for(const width of [390,1280]){
await p.setViewportSize({width,height:820})
await p.reload()
await p.evaluate(()=>{
 const point=(x,y)=>{
 const f=document.querySelector('#field')
 return {x:x/f.clientWidth,y:y/f.clientHeight}
 }
 const center=()=>point(document.querySelector('#field').clientWidth/2,document.querySelector('#field').clientHeight/2)
 let frame=0
 window.fake={
 face:{detectForVideo:()=>({faceLandmarks:[{13:center(),14:center()}]})},
 hand:{detectForVideo:()=>{
 const g=document.querySelector('.grape'),phase=frame++%4
 const f=document.querySelector('#field')
 if(frame===1){
 const boxes=[...f.children].map(b=>b.getBoundingClientRect())
 const field=f.getBoundingClientRect()
 for(const [i,b] of boxes.entries()){
 if(b.left<field.left+field.width/2||b.right>field.right)throw Error('Grape outside right half')
 if(boxes.slice(i+1).some(c=>c.left<b.right&&c.right>b.left&&c.top<b.bottom&&c.bottom>b.top))throw Error('Overlapping grapes')
 }
 }
 if(phase===1){
 if(document.querySelectorAll('#hype b').length!==Math.max(0,3-f.childElementCount))throw Error('Chant timing failed')
 const cursor=document.querySelector('#cursor')
 if(Math.abs(cursor.offsetLeft-g.offsetLeft)>1||Math.abs(cursor.offsetTop-g.offsetTop)>1||!g.classList.contains('target'))throw Error('Fingertip alignment failed')
 }
 const x=phase===3?f.clientWidth/2:g.offsetLeft
 const y=phase===3?f.clientHeight/2+40:g.offsetTop
 return {landmarks:[Object.assign(Array(21).fill(point(x,y)),{4:point(x+(phase===1?32:80),y),8:point(x,y),5:point(50,50),17:point(130,50)})]}
 }}
 }
})
await p.click('#start')
await p.waitForSelector('#win',{timeout:10000})
const finish=await p.textContent('#finishTime')
if(await p.locator('#win .chant b:visible').count()!==3)throw Error('Missing final chant')
await p.waitForTimeout(750)
const calls=await p.evaluate(()=>window.calls)
if(calls.length!==4||calls.some((c,i)=>c.rate!==1||c.offset!==.34||c.duration!==(i===3?.63:.225))||calls[3].start<calls[2].start+.4)throw Error('Expected three singles followed by the victory chant')
for(const w of [320,390,700,701,1280]){
 await p.setViewportSize({width:w,height:820})
 const fit=await p.evaluate(()=>{
 const bounds=document.querySelector('main').getBoundingClientRect()
 const words=[...document.querySelectorAll('#win .chant b')]
 return words.every((word,i)=>{
 const rect=word.getBoundingClientRect()
 return rect.left>=bounds.left&&rect.right<=bounds.right&&
 (!i||parseFloat(getComputedStyle(word).fontSize)>parseFloat(getComputedStyle(words[i-1]).fontSize))
 })
 })
 if(!fit)throw Error('Chant overflow at '+w)
}
if(finish==='00:00.0'||finish!==await p.textContent('#elapsed')||finish!==await p.textContent('#finishTime'))throw Error('Finish time mismatch')
console.log('Finished in',finish)
console.log(width,'Fingertip alignment, relaxed carry and bite x 12 passed')
}
}finally{await browser.close()}
