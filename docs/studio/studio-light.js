function sydneyPeriod(date){
 const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Australia/Sydney',hour:'2-digit',hourCycle:'h23'}).format(date))
 return hour<6||hour>=19?'night':hour<10?'morning':hour<16?'afternoon':'golden'
}
;(()=>{
const byId=id=>document.getElementById(id)
const period=byId('period'),lamp=byId('lightToggle'),visit=byId('windowToggle'),back=byId('returnDesk'),view=byId('lookout'),canvas=byId('harbour')
const colour={
 morning:['Morning','brightness(1.07) saturate(.87)','#dcefff20',1.03,'#9fc6e2','#ffebd4','#78a6ba','#6793a8','#8097a7','#fffed8'],
 afternoon:['Afternoon','brightness(1)','#ffecd000',1,'#78b5e3','#eaf5f4','#599ab6','#317792','#597e90','#fff4cf'],
 golden:['Golden hour','brightness(.95) sepia(.22) saturate(1.14)','#ff9d3924',.95,'#ac98c0','#ffcd94','#cd9481','#755f85','#80667b','#fff1b4'],
 night:['Night','brightness(.39) saturate(.8)','#1729594d',.54,'#101a3b','#495677','#374869','#132441','#202d46','#fff5d6']
}
function layer(name,before){
 const el=document.createElement('div');el.className=name;el.setAttribute('aria-hidden','true');frame.insertBefore(el,before)
}
layer('atmosphere',surfaces[0].el)
layer('lampLight',deskScreens[0].el)
buttons[4].classList.add('windowHit');buttons[5].classList.add('lampHit')
let current='',previousAuto='',manualLamp=false
function light(on){
 lampOn=on
 frame.style.setProperty('--beam',on?'1':'0')
 for(const button of [lamp,buttons[5]])button.setAttribute('aria-pressed',String(on))
 buttons[5].firstElementChild.textContent=on?'Switch lamp off':'Switch lamp on'
 if(live)wake()
}
function refresh(reset=false){
 const local=sydneyPeriod(new Date())
 period.options[0].textContent='Auto · '+colour[local][0]
 const next=period.value==='auto'?local:period.value
 if(next===current&&!reset)return
 if(reset||local!==previousAuto)manualLamp=false
 previousAuto=local;current=next
 const [,grade,wash,tone]=colour[next]
 frame.dataset.period=next
 frame.style.setProperty('--grade',grade);frame.style.setProperty('--wash',wash);frame.style.setProperty('--tone',tone)
 if(!manualLamp)light(next==='night'||next==='golden')
 if(!view.hidden)paint()
}
period.onchange=()=>refresh(true)
lamp.onclick=()=>{manualLamp=true;light(!lampOn)}
setInterval(()=>refresh(),15000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
// Keep the original camera and focus when visiting the window.
let saved=null,closing=false,approachFrame=0,timer=0,animation=0,started=0,lastDraw=0
function visitWindow(){
 if(saved||opening||active!==-1||orbit.disabled)return
 saved={t,target,side,live,extra,focus:document.activeElement}
 frame.inert=true;drag=null;move=null;velocity=0
 for(const b of [angle,orbit,visit,lamp])b.disabled=true
 document.querySelector('.row').inert=true
 if(live){live=false;renderer.domElement.style.opacity=0}
 side=false;target=0;extra=0;wake()
 const approach=()=>{
  if(!saved||closing)return
  if((t!==0||running)&&!blocked){approachFrame=requestAnimationFrame(approach);return}
  frame.classList.add('approach')
  requestAnimationFrame(()=>{if(saved&&!closing)frame.classList.add('closeup')})
  timer=setTimeout(()=>{
   view.hidden=false;started=performance.now();paint()
   requestAnimationFrame(()=>{if(saved&&!closing)view.classList.add('open')})
   back.focus({preventScroll:true});animation=requestAnimationFrame(draw)
  },reduced.matches?0:670)
 }
 approach()
}
function leave(){
 if(!saved||closing)return
 closing=true;clearTimeout(timer);cancelAnimationFrame(approachFrame);cancelAnimationFrame(animation)
 view.classList.remove('open');frame.classList.remove('closeup')
 setTimeout(()=>{
  view.hidden=true;frame.classList.remove('approach');frame.inert=false
  for(const b of [angle,orbit,visit,lamp])b.disabled=false
  document.querySelector('.row').inert=false
  side=saved.side;target=saved.target;extra=saved.extra
  if(saved.live){live=true;renderer.domElement.style.opacity=1;t=saved.t}
  wake();saved.focus?.focus({preventScroll:true})
  saved=null;closing=false
 },reduced.matches?0:1050)
}
visit.onclick=visitWindow;back.onclick=leave
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.open&&saved)leave()})
// Landscape layers use a seeded layout. Distant buildings stay still while
// nearby branches respond to the breeze and the last part of the approach.
let c=canvas.getContext('2d')
const foliage=new Map()
canvas.width=1800;canvas.height=900
let seed
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
function oval(x,y,a,b,rot,fill){
 c.fillStyle=fill;c.beginPath();c.ellipse(x,y,a,b,rot,0,2*Math.PI);c.fill()
}
function path(d,fill,stroke,width=1){
 const p=new Path2D(d)
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
}
function gradient(y,h,a,b){let g=c.createLinearGradient(0,y,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function paint(now=performance.now()){
 const seconds=reduced.matches?0:(now-started)/1000
 const [, , , ,sky,horizon,water,deep,hill,sunColour]=colour[current]
 const dark=current==='night',gold=current==='golden'
 const sunX=gold?782:dark?695:552,sunY=gold?273:dark?129:145
 seed=4231;c.setTransform(1.5,0,0,1.5,0,0)
 rect(0,0,1200,365,gradient(0,365,sky,horizon))
 if(dark)for(let i=0;i<106;i++)oval(rand()*1200,rand()*288,.4+rand(),1,0,'#fff9dfaa')
 const glow=c.createRadialGradient(sunX,sunY,12,sunX,sunY,167)
 glow.addColorStop(0,sunColour+'99');glow.addColorStop(1,sunColour+'00')
 rect(0,0,1200,360,glow);oval(sunX,sunY,dark?17:29,dark?17:29,0,sunColour)
 if(!dark)for(let i=0;i<32;i++)oval(rand()*1200,90+rand()*175,rand()*110+20,rand()*5+1,-.04,'#fff8ee24')
 path('M0 311 Q140 254 290 311T565 320Q710 275 860 313T1200 279V374H0Z',hill+'9a')
 for(let i=0;i<66;i++){
  const x=300+rand()*580,w=6+rand()*22,h=13+rand()*36+Math.exp(-(((x-474)/103)**2))*rand()*97
  rect(x,353-h,w,h,hill);rect(x,353-h,w*.27,h,'#fff3df25')
  if(dark)for(let j=0;j<6;j++)rect(x+2+rand()*(w-3),355-h+rand()*(h-4),2,2,'#ffda8e95')
 }
 rect(454,198,3,112,hill);rect(447,217,17,8,hill)
 // Harbour arch, deck and suspension members.
 const ink=dark?'#121d33':'#394c58'
 path('M632 348 Q854 135 1076 348 Q854 176 632 348Z',ink)
 for(let j=1;j<36;j++){let u=j/36,x=632+444*u,y=348-388*u*(1-u);if(y<317)rect(x,y,1.2,319-y,ink)}
 rect(576,317,600,7,ink)
 for(const x of [665,1024]){rect(x,283,19,70,ink);rect(x+3,278,13,5,ink)}
 rect(0,350,1200,250,gradient(350,600,water,deep))
 for(let i=0;i<740;i++){
  const x=rand()*1200,y=351+rand()*248,w=rand()*42+4
  rect(x+Math.sin(seconds*.76+i)*4,y,w,rand()*1.8+.3,Math.abs(x-sunX)<rand()*87?sunColour+'90':i%2?'#fffaf02e':'#20396525')
 }
 const boatX=385+(seconds*3)%475
 c.save();c.translate(boatX,430+Math.sin(seconds)*1.3)
 path('M-22 0H25L16 6H-15Z',ink);path('M0 -45V-3H-19Z M3 -36V-3H18Z',dark?'#b7bfd3':'#fff9e9');c.restore()
 const drift=Math.sin(seconds*.86)*3+Math.sin(seconds*1.43)
 const approach=reduced.matches?0:Math.exp(-seconds*3)*34
 const blossoms=dark?['#443971','#66558c','#79639d','#9580b7']:gold?['#705184','#aa6aa1','#ca89b7','#ebafcf']:['#675996','#8371c2','#a590d9','#c4b3ed']
 function spray(x,y,size,phase){
  const dx=drift*Math.sin(phase)*1.5
  for(let j=0;j<16;j++){
   const a=rand()*6.28,r=rand()*size
   let px=x+Math.cos(a)*r+dx,py=y+Math.sin(a)*r*.72
   const length=10+rand()*24
   if(j%4===0){
    for(let k=0;k<9;k++)oval(px+k*3,py+k*1.5,5,1.7,k%2?.94:-.68,dark?'#192a38':'#465f4b')
   }else for(let k=0;k<12;k++){
    const p=k/12
    oval(px+(rand()-.5)*17*(1-p*.6)+p*dx,py+p*length,3+rand()*3,3+rand()*4,rand()*2,blossoms[Math.floor(rand()*4)])
   }
  }
 }
 function canopy(side,drawBranches){
  const key=current+side
  if(!foliage.has(key)){
   const buffer=document.createElement('canvas')
   buffer.width=990;buffer.height=900
   const context=c;c=buffer.getContext('2d')
   c.setTransform(1.5,0,0,1.5,side===1?-810:0,0)
   seed=side===1?914:315;drawBranches();c=context
   foliage.set(key,buffer)
   if(foliage.size>4)foliage.delete(foliage.keys().next().value)
  }
  c.save();c.translate(side*(approach-5)+drift*.7,0)
  c.transform(1,0,drift*.002,1,0,0)
  c.drawImage(foliage.get(key),side===1?540:0,0,660,600);c.restore()
 }
 canopy(-1,()=>{
 path('M-20 515Q137 348 149 246Q181 145 370 -5L432 -10Q233 119 191 252Q152 412 -12 585Z',dark?'#161526':'#48363a')
 for(const [x,y,ex,ey] of [[43,419,385,256],[125,344,22,77],[150,262,325,110],[217,143,531,70],[232,121,106,-2],[58,417,315,535],[0,552,244,503]]){
  path(`M${x} ${y}Q${(x+ex)/2} ${ey+20} ${ex} ${ey}`,null,'#382d38',6)
  for(let k=0;k<8;k++){let f=k/7;spray(x+(ex-x)*f,y*(1-f)**2+2*(1-f)*f*(ey+20)+ey*f*f,49,k)}
 }
 })
 canopy(1,()=>{
 path('M1220 2Q1080 98 876 75M1210 600Q1100 470 968 478',null,dark?'#15162a':'#392e39',14)
 for(let i=0;i<18;i++){spray(870+i*21,65+22*Math.sin(i*.4),58,i);spray(966+i*17,470+i*7,50,i)}
 })
 for(let i=0;i<21;i++){
  let u=(i*.237+seconds*.065)%1
  oval(120+i*49+60*u+Math.sin(u*12+i)*23,600*u,4,1.7,9*u+i,blossoms[i%4])
 }
}
function draw(now){
 if(closing||view.hidden)return
 if(!reduced.matches&&!document.hidden&&now-lastDraw>50){paint(now);lastDraw=now}
 animation=requestAnimationFrame(draw)
}
refresh(true)
})()
