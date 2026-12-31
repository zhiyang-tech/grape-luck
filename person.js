const output=document.querySelector('#preview')
const view=output.getContext('2d')
const mask=document.createElement('canvas')
mask.width=mask.height=256
const ctx=mask.getContext('2d',{willReadFrequently:true})
const pixels=ctx.createImageData(256,256)
const fingers=[[0,1,2,3,4],[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]]

// Supplement the selfie mask where the model misses an outstretched finger.
function includeHand(hand,w,h){
 const path=ids=>{
 view.beginPath()
 for(const i of ids)view.lineTo(hand[i].x*w,hand[i].y*h)
 }
 const palm=Math.hypot((hand[5].x-hand[17].x)*w,(hand[5].y-hand[17].y)*h)
 view.lineCap=view.lineJoin='round'
 view.lineWidth=Math.max(4,palm*.19)
 path([0,1,2,5,9,13,17])
 view.closePath()
 view.fill()
 view.stroke()
 for(const ids of fingers){
 path(ids)
 view.stroke()
 }
}
export function renderPerson(frame,segmenter,now,hand){
 const {width:w,height:h}=frame
 if(output.width!==w||output.height!==h){
 output.width=w
 output.height=h
 }
 ctx.drawImage(frame,0,0,256,256)
 segmenter.segmentForVideo(mask,now,result=>{
 const confidence=result.confidenceMasks[0].getAsFloat32Array()
 // Trim uncertain edges by a fraction of a mask pixel before feathering.
 for(let i=0;i<confidence.length;i++){
 const c=confidence[i]
 const edge=Math.min(c,confidence[i-256]??c,confidence[i+256]??c,
 i%256?confidence[i-1]:c,i%256===255?c:confidence[i+1])
 const t=Math.max(0,Math.min(1,(.6*c+.4*edge-.41)/.49))
 pixels.data[i*4+3]=255*t*t*(3-2*t)
 }
 })
 ctx.putImageData(pixels,0,0)
 view.globalCompositeOperation='copy'
 view.filter='blur(1px)'
 view.drawImage(mask,0,0,w,h)
 view.filter='none'
 view.globalCompositeOperation='source-over'
 if(hand)includeHand(hand,w,h)
 view.globalCompositeOperation='source-in'
 view.drawImage(frame,0,0)
}
