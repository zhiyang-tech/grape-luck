import '@fontsource/fraunces/latin-900.css'
import '@fontsource/fraunces/latin-900-italic.css'
import '@fontsource-variable/nunito'
import './style.css'
import './sky.js'

const $=s=>document.querySelector(s)
const asset=name=>new URL(name,document.baseURI).href
const video=$('video'), field=$('#field'), tip=$('#tip'), help=$('dialog')
import {renderPerson} from './person.js'
const preview=document.createElement('canvas'), context=preview.getContext('2d',{alpha:false})
let sound=true, audio, mode='home', session=0, models, held, closed, lip, seen, lastHand
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function place(el,p){
 el.style.left=p.x+'px'
 el.style.top=p.y+'px'
}
let chantBuffer, loadingChant, nextShout=0
const shouts=new Set()
function prepareSound(){
 if(!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume().catch(console.warn)
 loadingChant??=fetch(asset('huss.mp3')).then(r=>r.arrayBuffer())
 .then(bytes=>audio.decodeAudioData(bytes))
 .then(buffer=>{chantBuffer=buffer})
 .catch(error=>{loadingChant=null;console.warn(error)})
}
function silenceChant(){
 for(const source of shouts)source.stop()
 shouts.clear()
 nextShout=0
}
function shout(victory=false){
 if(!sound)return
 if(!chantBuffer)return pop()
 const voice=audio.createBufferSource(), gain=audio.createGain()
 voice.buffer=chantBuffer
 // Leave a beat between the last bite and the complete three-word chant.
 const offset=.34, duration=victory?.63:.225
 const start=Math.max(audio.currentTime,nextShout)+(victory?.18:0)
 if(victory)$('#win').style.setProperty('--chant-delay', (start-audio.currentTime)+'s')
 gain.gain.setValueAtTime(0,start)
 gain.gain.linearRampToValueAtTime(.48,start+.008)
 gain.gain.setValueAtTime(.48,start+duration-.02)
 gain.gain.linearRampToValueAtTime(0,start+duration)
 voice.connect(gain).connect(audio.destination)
 shouts.add(voice)
 voice.onended=()=>shouts.delete(voice)
 voice.start(start,offset,duration)
 nextShout=start+duration
}
function pop(){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.frequency.setValueAtTime(370,t)
 o.frequency.exponentialRampToValueAtTime(930,t+.1)
 g.gain.setValueAtTime(.09,t)
 g.gain.exponentialRampToValueAtTime(.001,t+.15)
 o.connect(g).connect(audio.destination)
 o.start();o.stop(t+.16)
}
$('#sound').onclick=e=>{
 sound=!sound
 if(sound)prepareSound()
 else silenceChant()
 e.currentTarget.setAttribute('aria-pressed',sound)
 $('#waves').setAttribute('d',sound?'M15 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
 pop()
}
let startedAt=0, pausedAt=null
const elapsed=$('#elapsed')
function updateTimer(){
 const tenths=Math.floor(((pausedAt??performance.now())-startedAt)/100)
 const pad=n=>String(n).padStart(2,'0')
 const time=`${pad(Math.floor(tenths/600))}:${pad(Math.floor(tenths/10)%60)}.${tenths%10}`
 if(elapsed.textContent!==time)elapsed.textContent=time
 return time
}
$('#help').onclick=()=>{
 if(mode==='camera'){
 pausedAt=performance.now()
 updateTimer()
 }
 help.showModal()
}
help.addEventListener('close',()=>{
 if(pausedAt!==null)startedAt+=performance.now()-pausedAt
 pausedAt=null
})
function stop(){
 session++
 video.srcObject?.getTracks().forEach(track=>track.stop())
 video.srcObject=null
 $('#scene').hidden=true
 $('#preview').width=1
 preview.width=1
 $('#game').hidden=true
 $('#start span').textContent='Start camera'
 $('#mouth').hidden=$('#cursor').hidden=true
 field.replaceChildren()
 $('#hype').replaceChildren()
 held=lip=null
 closed=false
 seen=lastHand=-Infinity
}
function home(message=''){
 silenceChant()
 stop()
 mode='home'
 $('#win').hidden=true
 $('#intro').hidden=false
 $('#error').textContent=message
}
$('#quit').onclick=$('#again').onclick=()=>home()
window.addEventListener('pagehide',()=>home())
function score(){
 $('#score').textContent='🍇 '+(12-field.childElementCount)+' / 12'
}
function heart(x,y){
 const h=document.createElement('div')
 h.className='pop';h.textContent='♥'
 place(h,{x,y});$('main').append(h)
 h.animate([{transform:'scale(.4)'},{transform:'translateY(-86px) scale(1.4)',opacity:0}],700).onfinish=()=>h.remove()
}
function eat(b){
 if(help.open||!field.contains(b))return
 if(field.childElementCount<=3)shout()
 else pop()
 heart(b.offsetLeft,b.offsetTop)
 b.remove()
 held=null
 score()
 if(field.childElementCount===2||field.childElementCount===1){
 const word=document.createElement('b')
 word.textContent='HUSS'
 $('#hype').append(word)
 }
 if(!field.childElementCount){
 $('#finishTime').textContent=updateTimer()
 stop()
 mode='win'
 shout(true)
 $('#win').hidden=false
 for(let i=0;i<22;i++)setTimeout(()=>{
 if(mode==='win')heart(Math.random()*$('main').clientWidth,Math.random()*$('main').clientHeight)
 },i*75)
 }
}
function play(){
 mode='camera'
 startedAt=performance.now()
 pausedAt=help.open?startedAt:null
 updateTimer()
 $('#intro').hidden=true
 $('#game').hidden=false
 $('#scene').hidden=false
 tip.textContent='Show your face and hand'
 for(let i=0;i<12;i++){
 const b=document.createElement('div')
 b.className='grape'
 b.style.setProperty('--col',i%3)
 b.style.setProperty('--row',Math.floor(i/3))
 b.style.setProperty('--phone-col',i%2)
 b.style.setProperty('--phone-row',Math.floor(i/2))
 field.append(b)
 }
 score()
}


async function load(){
 const {FilesetResolver,HandLandmarker,FaceLandmarker,ImageSegmenter}=await import('@mediapipe/tasks-vision')
 const wasm=await FilesetResolver.forVisionTasks(asset('wasm'))
 const create=(type,name)=>type.createFromOptions(wasm,{
 runningMode:'VIDEO',baseOptions:{modelAssetPath:asset(name+'_landmarker.task')}
 })
 const face=await create(FaceLandmarker,'face')
 let hand
 try{
 hand=await create(HandLandmarker,'hand')
 const segmenter=await ImageSegmenter.createFromOptions(wasm,{
 runningMode:'VIDEO',baseOptions:{modelAssetPath:asset('selfie.tflite')},
 outputConfidenceMasks:true,outputCategoryMask:false
 })
 return {face,hand,segmenter}
 }catch(e){face.close();hand?.close();throw e}
}
$('#start').onclick=async()=>{
 if(mode==='loading'){home();return}
 if(sound)prepareSound()
 stop()
 const id=session
 mode='loading'
 $('#error').textContent=''
 $('#start span').textContent='Starting… Cancel'
 if(!navigator.mediaDevices?.getUserMedia)return home('Camera mode needs HTTPS or localhost.')
 try{
 const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:960}},audio:false})
 if(id!==session){stream.getTracks().forEach(t=>t.stop());return}
 video.srcObject=stream
 stream.getVideoTracks()[0].onended=()=>{if(id===session)home('Camera disconnected. Try again.')}
 await video.play()
 if(id!==session)return
 $('#start span').textContent='Loading tracking… Cancel'
 models??=load().catch(e=>{models=null;throw e})
 const trackers=await models
 if(id!==session)return
 play()
 loop(id,trackers)
 }catch(e){
 if(id===session)home(e.name==='NotAllowedError'?'Allow camera access in your browser.':'Couldn’t start camera tracking. Try again.')
 console.warn(e)
 }
}
function release(){
 if(held){
 held.className='grape'
 held.style.left=held.dataset.x
 held.style.top=held.dataset.y
 held=null
 }
 closed=false
}
// Move obstructing grapes only while the player isn't aiming at one.
function clearFace(face,width,height){
 const grapes=[...field.children]
 const size=grapes[0].offsetWidth
 const center={x:(face[234].x+face[454].x)*width/2,y:(face[10].y+face[152].y)*height/2}
 const rx=Math.abs(face[234].x-face[454].x)*width/2+size*.7
 const ry=Math.abs(face[10].y-face[152].y)*height/2+size*.7
 const clearance=p=>Math.hypot((p.x-center.x)/rx,(p.y-center.y)/ry)
 const positions=grapes.map(g=>({x:g.offsetLeft,y:g.offsetTop}))
 positions.forEach((pos,i)=>{
 if(clearance(pos)>=1)return
 let best=null,cost=Infinity
 for(let x=width*.59;x<=width*.9;x+=width*.04){
 for(let y=height*.22;y<=height*.78;y+=height*.04){
 const p={x,y}
 if(clearance(p)<1.15||positions.some((other,j)=>j!==i&&distance(p,other)<size*1.3))continue
 const d=distance(p,pos)
 if(d<cost){cost=d;best=p}
 }
 }
 if(!best)return
 positions[i]=best
 grapes[i].style.left=best.x/width*100+'%'
 grapes[i].style.top=best.y/height*100+'%'
 })
}
function loop(id,{face,hand,segmenter}){
 let frame=-1,last=0,faceTime=-Infinity
 let target=null, pickup=null, biteRadius=65,aimTime=-Infinity
 function highlight(next){
 if(target===next)return
 target?.classList.remove('target')
 target=next
 target?.classList.add('target')
 }
 function tick(now){
 if(session!==id)return
 requestAnimationFrame(tick)
 updateTimer()
 if(video.readyState<2||video.currentTime===frame||now-last<33||help.open)return
 last=now;frame=video.currentTime
 try{
 // Render once. Both trackers see the same mirrored pixels the player sees.
 const {width,height}=field.getBoundingClientRect()
 const vw=video.videoWidth,vh=video.videoHeight
 const scale=Math.min(1,Math.max(vw/width,vh/height))
 const w=Math.round(width*scale),h=Math.round(height*scale)
 if(preview.width!==w||preview.height!==h){
 preview.width=w
 preview.height=h
 }
 const cover=Math.max(w/vw,h/vh)
 context.setTransform(-1,0,0,1,w,0)
 context.drawImage(video,(w-vw*cover)/2,(h-vh*cover)/2,vw*cover,vh*cover)
 const point=p=>({x:p.x*width,y:p.y*height})
 if(now-faceTime>90){
 const f=face.detectForVideo(preview,now).faceLandmarks[0]
 faceTime=now
 if(f){
 if(f[454]&&!held&&!target&&now-lastHand>500)clearFace(f,width,height)
 const a=point(f[13]),b=point(f[14])
 lip={x:(a.x+b.x)/2,y:(a.y+b.y)/2}
 if(f[61]&&f[291])biteRadius=Math.min(110,Math.max(65,distance(point(f[61]),point(f[291]))*.85))
 seen=now;place($('#mouth'),lip)
 }
 }
 const valid=now-seen<950
 $('#mouth').hidden=!valid||!held
 const lm=hand.detectForVideo(preview,now).landmarks[0]
 renderPerson(preview,segmenter,now,lm)
 $('#cursor').hidden=!lm
 if(lm){
 lastHand=now
 // Aim and carry with the same fingertip, even when the thumb moves.
 const p=point(lm[8])
 place($('#cursor'),p)
 const ratio=distance(point(lm[4]),p)/Math.max(1,distance(point(lm[5]),point(lm[17])))
 if(ratio>.7)closed=false
 if(!held&&!closed){
 let nearest=null,min=field.firstChild.offsetWidth*.5+20
 for(const g of field.children){
 const d=distance(p,{x:g.offsetLeft,y:g.offsetTop})
 if(d<min){min=d;nearest=g}
 }
 // Keep the highlighted grape through the small fingertip motion of closing a pinch.
 const closing=target&&ratio<=.7&&now-aimTime<250&&
 distance(p,{x:target.offsetLeft,y:target.offsetTop})<target.offsetWidth*.5+26
 if(!closing)highlight(nearest)
 if(target&&ratio>.7)aimTime=now
 if(target&&ratio<.48){
 held=target
 highlight(null)
 pickup=p
 held.dataset.x=held.style.left;held.dataset.y=held.style.top
 held.classList.add('held')
 }
 }
 if(held){
 place(held,p)
 if(valid&&distance(pickup,p)>18&&distance(lip,p)<Math.max(biteRadius,held.offsetWidth)){
 closed=ratio<=.7
 eat(held)
 }
 }
 }else{
 highlight(null)
 if(now-lastHand>1000)release()
 }
 tip.textContent=!valid?'Center your face in the camera':!lm?'Show your hand':held?'Move your index finger to your lips':closed?'Open your fingers for the next grape':target?'Pinch to grab the glowing grape':'Point your index finger at a grape'
 }catch(e){console.warn(e);home('Tracking stopped. Try again.')}
 }
 requestAnimationFrame(tick)
}
