const sky=document.querySelector('#sky')
let seed=222
function rand(){seed=seed*16807%2147483647; return seed/2147483647}
for(let i=0;i<195;i++){
 const x=rand()*100,y=rand()*100
 if(x>25&&x<75&&y>15&&y<88)continue
 const size=i%7?rand()*3+1:rand()*18+9
 sky.insertAdjacentHTML('beforeend',`<svg class="star" viewBox="0 0 20 20" width="${size}" style="left:${x}%;top:${y}%;animation-delay:-${rand()*4}s" fill="${i%3?'#fff0bb':'#efcaff'}">${size<6?'<circle cx="10" cy="10" r="10"/>':'<path d="M10 0Q11 10 20 10Q11 10 10 20Q9 10 0 10Q9 10 10 0"/>'}</svg>`)
}
sky.insertAdjacentHTML('beforeend',`<svg style="top:9%;right:10%;width:9%;max-width:104px;filter:drop-shadow(0 0 24px #ffcd7377)" viewBox="0 0 100 100"><path fill="#ffdf8b" d="M63 5A46 46 0 1 0 94 66A41 41 0 0 1 63 5"/></svg>
<svg viewBox="0 0 180 95" style="left:8%;top:15%;width:15%"><defs><linearGradient id="trail"><stop stop-color="#ffdffd"/><stop offset="1" stop-color="#ffcaff" stop-opacity="0"/></linearGradient></defs><path fill="url(#trail)" d="M24 70Q84 20 180 0Q85 27 24 76"/><path fill="#ffe795" d="M24 49Q25 72 46 72Q25 72 24 95Q23 72 2 72Q23 72 24 49"/></svg>`)
for(let side of ['left','right']){
 seed=732
 let clouds=''
 for(let j=0;j<3;j++){
 let color=['#8352c7','#6537ac','#482485'][j]
 for(let i=0;i<9;i++){
 let x=i*88,y=130+j*91+Math.sin(i*.2)*210+rand()*45
 clouds+=`<circle cx="${x}" cy="${y}" r="105" fill="${color}"/>`
 }
 }
 sky.insertAdjacentHTML('beforeend',`<svg style="${side}:0;bottom:0;width:56%;height:35%;transform:scaleX(${side==='left'?1:-1})" viewBox="0 0 760 360" preserveAspectRatio="none">${clouds}</svg>`)
}
