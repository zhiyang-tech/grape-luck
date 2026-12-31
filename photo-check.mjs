import {chromium} from 'playwright-core'
import {readFile} from 'node:fs/promises'
const photo=await readFile(process.argv[2]||'test-hand.jpg')
const browser=await chromium.launch({channel:'chrome'})
try{
const p=await browser.newPage()
await p.route('**/test-hand.jpg',route=>route.fulfill({body:photo,contentType:'image/jpeg'}))
p.on('console',m=>console.log(m.text().slice(0,120)))
for(const width of [1280,390]){
await p.setViewportSize({width,height:820})
await p.goto('http://localhost:5173/')
await p.evaluate(async()=>{
const img=new Image()
img.src='/test-hand.jpg'
await img.decode()
const c=document.createElement('canvas')
c.width=960;c.height=720
const ctx=c.getContext('2d')
let x=0
function draw(){
ctx.fillStyle='#aaa';ctx.fillRect(0,0,960,720)
ctx.drawImage(img,310+x,250)
}
draw()
window.shiftHand=v=>{x=v;draw()}
setInterval(draw,33)
navigator.mediaDevices.getUserMedia=async()=>c.captureStream(30)
})
await p.click('#start')
await p.waitForSelector('#cursor',{timeout:8000})
for(const shift of [-80,80]){
await p.evaluate(v=>window.shiftHand(v),shift)
await p.waitForTimeout(900)
const res=await p.evaluate(shift=>{
const a=document.querySelector('#preview').getBoundingClientRect(),b=document.querySelector('#cursor').getBoundingClientRect()
const k=Math.max(a.width/960,a.height/720)
return {visible:b.width>0,dx:b.x+b.width/2-(a.x+a.width/2-shift*k),dy:b.y+b.height/2-(a.y+a.height/2-39*k)}
},shift)
console.log(width,shift,res)
if(!res.visible||Math.hypot(res.dx,res.dy)>18)process.exitCode=1
}
await p.click('#quit')
}
}finally{await browser.close()}
