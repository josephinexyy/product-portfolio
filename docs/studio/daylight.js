// Coordinates are in the front camera's 1000 × 500 composition.
const weather=document.createElement('div')
weather.className='weather'
weather.setAttribute('aria-hidden','true')
weather.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 1000 500">
 <defs>
  <clipPath id="panes"><path d="M42 79L167 82L182 220L59 212Z M188 82L387 86L390 143L267 142L236 147L227 218L204 218Z M197 0H389V63L190 60Z"/></clipPath>
  <filter id="soft"><feGaussianBlur stdDeviation="5"/></filter>
  <linearGradient id="glow"><stop stop-color="#fff1ae" stop-opacity=".04"/><stop offset=".6" stop-color="#fff4c9" stop-opacity=".24"/><stop offset="1" stop-color="#fff4c9" stop-opacity="0"/></linearGradient>
 </defs>
 <g clip-path="url(#panes)" id="tree"></g>
 <g filter="url(#soft)"><path id="rays" fill="url(#glow)" d="M416 0H531L592 77L480 61Z M557 0H691L778 104L624 81Z M492 79L607 95L700 205L582 190Z M637 99L748 115L842 224L733 209Z M-50 311L18 323L148 348L-10 334Z M-60 404L168 432L354 496L114 475Z"/></g>
</svg>`
frame.insertBefore(weather,surfaces[0].el)
const tree=weather.querySelector('#tree'),rays=weather.querySelector('#rays')
function svg(tag,props,parent){
 const el=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(const [k,v] of Object.entries(props))el.setAttribute(k,v)
 parent.append(el);return el
}
const shade=svg('g',{opacity:.42},rays.parentElement)
for(let i=0;i<22;i++){
 const x=480+117*Math.sin(i*13)+i*7,y=47+42*Math.cos(i*9)+i*4
 if(x>435&&x<690&&y<146)svg('ellipse',{cx:x,cy:y,rx:6+i%5,ry:3+i%4,fill:'#755739',opacity:.23,transform:'rotate(-33 '+x+' '+y+')'},shade)
}
const sprigs=[[145,93,-47,30],[87,130,34,47],[165,171,-43,34],[198,115,44,39],[272,0,-39,40]].map(([x,y,dx,dy],i)=>{
 const g=svg('g',{opacity:.46},tree)
 svg('path',{d:`M${x} ${y} q${dx*.68} ${dy*.2} ${dx} ${dy}`,stroke:'#57553c','stroke-width':1.2,fill:'none'},g)
 for(let j=0;j<45;j++){
  const f=j/45,px=x+dx*(1.36*f-.36*f*f),py=y+dy*(.4*f+.6*f*f)
  svg('ellipse',{cx:px+Math.sin(j*13)*7,cy:py+Math.cos(j*19.5)*6,rx:1+j%3*.4,ry:1.9,fill:['#7873ac','#958cce','#b5a1db','#746ba9','#c8c0e5'][j%5]},g)
 }
 return {g,x,y}
})
const petals=Array.from({length:6},(_,i)=>svg('path',{d:'M-3 0Q0 -4 4 0Q1 4 -3 0',fill:i%2?'#9282cd':'#b498dd'},tree))
let phase=0,lastLight=0
function breeze(now){
 const still=reduced.matches||document.hidden||active!==-1||!frame.classList.contains('daylight')
 if(!still){
  phase+=Math.min(.12,(now-lastLight)/1000)
  const wind=Math.sin(phase*1.2)+.4*Math.sin(phase*2.1)
  sprigs.forEach(({g,x,y},i)=>g.setAttribute('transform',`rotate(${3*wind+2*Math.sin(phase+i)} ${x} ${y})`))
  petals.forEach((p,i)=>{
   const u=(phase/(8+i*.6)+i*.31)%1
   const x=66+i*29+u*51+10*Math.sin(u*11+i)
   p.setAttribute('transform',`translate(${x} ${88+u*148}) rotate(${u*440+i*70}) scale(1 ${Math.cos(u*10)})`)
   p.setAttribute('opacity',Math.min(1,u*12,(1-u)*10))
  })
  shade.setAttribute('transform',`translate(${22*Math.sin(phase/24)+wind*3} ${5*Math.sin(phase/15)+wind})`)
  rays.setAttribute('transform',`translate(${58*Math.sin(phase/24)} ${12*Math.sin(phase/15)})`)
 }
 lastLight=now
 setTimeout(()=>requestAnimationFrame(breeze),still?500:55)
}
requestAnimationFrame(breeze)
setInterval(()=>{
 if(!savedLoads&&!panel.open&&!document.hidden&&active===-1&&!reduced.matches)
  displayLoad(Math.round(140+6*Math.sin(Date.now()/3400)+2*Math.cos(Date.now()/1900)))
},2400)
