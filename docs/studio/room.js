let camera,scene,renderer,sun,ambient,bulb
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))
function init(){
const T=THREE
camera=new T.PerspectiveCamera(25,2,.05,80);camera.up.set(0,0,1)
scene=new T.Scene
renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(1680,840,false);renderer.setClearColor(0xe0dace);frame.insertBefore(renderer.domElement,surfaces[0].el);renderer.domElement.style.opacity='0';renderer.domElement.style.transition='opacity .32s';renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
let shapes={},materials={}
for(let [id,col,m] of items){
if(!shapes[id]){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(geo[id][0],3));g.setIndex(geo[id][1]);g.computeVertexNormals();shapes[id]=g}
let lit=['ffe2ad','a6d9ff','e8f9ff','ff6b30'].includes(col)
let material=materials[col]??=new T.MeshStandardMaterial({color:'#'+col,emissive:lit?'#'+col:0,emissiveIntensity:.75,roughness:.47,side:T.DoubleSide,metalness:['c6c7c7','aaa59b','e8e4da'].includes(col)?.45:0})
let o=new T.Mesh(shapes[id],material);o.matrixAutoUpdate=false;o.matrix.fromArray(m);o.castShadow=!lit;o.receiveShadow=true;scene.add(o)
}
ambient=new T.HemisphereLight(0xfff6ec,0xc3afa0,2);ambient.position.set(0,0,4);sun=new T.DirectionalLight(0xffe6c4,2);sun.position.set(-6,4,3.5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.004;bulb=new T.PointLight(0xffae57,1,3);bulb.position.set(1.57,.62,.87);scene.add(sun,ambient,bulb)
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let guideTimer
function guide(){
 frame.classList.remove('quiet')
 clearTimeout(guideTimer)
 guideTimer=setTimeout(()=>frame.classList.add('quiet'),4400)
}
guide()
frame.addEventListener('pointerenter',guide)
frame.addEventListener('focusin',guide)
const compact=matchMedia('(max-width:760px)')
const strip=document.createElement('canvas'),ctx=strip.getContext('2d',{alpha:false})
strip.width=compact.matches?800:1280;strip.height=strip.width/2;strip.style.opacity='0';frame.insertBefore(strip,surfaces[0].el)
const sequences=Array.from({length:49},(_,i)=>i===0?'day.webp':i===48?'side.webp':'motion/'+String(i).padStart(2,'0')+'.webp')
let cache=[],running=false,target=0,velocity=0,last=0,ready=false,pending=false,blocked=false
let preparing=false,motionRequested=false
async function load(i){
 const img=new Image();img.fetchPriority=i===48?'auto':'low';img.src=sequences[i]
 await img.decode()
 cache[i]=img
}
async function prepare(){
 if(preparing)return
 preparing=true
 try{
 const front=new Image();front.src=sequences[0]
 await Promise.all([front.decode().then(()=>{cache[0]=front}),load(48)])
 if(pending)wake()
 }catch(e){blocked=true;wake()}
}
let keyframes
const economical=()=>navigator.connection?.saveData||/^(slow-)?2g$/.test(navigator.connection?.effectiveType)
function warmMotion(){
 if(reduced.matches||economical())return
 prepare()
 // Only three evenly spaced frames on hover. Reuse in-flight requests.
 return keyframes??=Promise.allSettled([24,12,36].map(load))
}
async function requestMotion(){
 if(motionRequested)return
 motionRequested=true
 prepare()
 if(!reduced.matches&&!economical()){
  await warmMotion()
  const queue=[]
  for(const step of compact.matches?[6,3]:[6,3,1]){
   for(let i=step;i<48;i+=step)if(i%12&&!queue.includes(i))queue.push(i)
  }
  await Promise.all(Array.from({length:compact.matches?3:5},async()=>{
   while(queue.length){try{await load(queue.shift())}catch{/* Blend available neighbours. */}}
  }))
 }
 ready=true;wake()
}
function reflect(){
 angle.textContent=side?'Front view':'Side view'
 orbit.textContent=live?'Exit 3D':'Free 3D'
 hint.textContent=blocked?'Select a view':!ready&&motionRequested?'Loading views…':compact.matches?'Tap or drag':'Select an object · Drag to explore'
}
function showFrame(){
 let n=t*48,lo=Math.floor(n),hi=Math.min(48,lo+1)
 if(!blocked&&cache[0]&&cache[48]&&!live){
  while(!cache[lo])lo--
  while(!cache[hi])hi++
  ctx.drawImage(cache[lo],0,0,strip.width,strip.height)
  if(n>lo){ctx.globalAlpha=(n-lo)/(hi-lo);ctx.drawImage(cache[hi],0,0,strip.width,strip.height)}
  ctx.globalAlpha=1
  const still=!live&&(t===0||t===1)&&!drag
  if(still){
   const src=t?'side.webp':'day.webp'
   if(photo.getAttribute('src')!==src)photo.src=src
   strip.style.transition='opacity .16s';strip.style.opacity='0'
  }else{strip.style.transition='none';strip.style.opacity='1'}
 }else if(blocked){strip.style.opacity='0';photo.src=side?'side.webp':'day.webp'}
 projectDesk()
 frame.classList.toggle('daylight',!live&&t===0&&!drag?.moved)
 
 if(live){
  camera.fov=360/Math.PI*Math.atan(1/lens.f)
  camera.position.set(lens.x,lens.y,lens.z);camera.lookAt(0,0,lens.aim)
  camera.updateProjectionMatrix()
  sun.intensity=2.2;ambient.intensity=2;bulb.intensity=lampOn?1.55:0;renderer.render(scene,camera)
 }
}
// Time-based Hermite easing. A reversal inherits the velocity of the previous move.
let move=null
function tick(now){
 const dt=Math.max(.001,(now-last)/1000);last=now
 const dest=target
 if(reduced.matches||blocked){t=target;velocity=0;extra=0;move=null}
 else{
  if(drag?.moved){
   t+=(dest-t)*(1-Math.exp(-42*dt));velocity=0;move=null
   if(Math.abs(dest-t)<.0005)t=dest
  }else if(t!==dest||velocity){
   if(!move||move.to!==dest){
    const duration=265+585*Math.abs(dest-t)
    move={start:now-Math.min(dt*1000,30),duration,from:t,to:dest,v:velocity*duration/1000}
   }
   const {start,duration,from,to,v}=move
   const u=Math.min(1,(now-start)/duration)
   const ease=u*u*u*(10+u*(-15+6*u))
   t=clamp(from+(to-from)*ease+v*u*(1-u)**3,0,1)
   velocity=((to-from)*30*u*u*(1-u)**2+v*(1-u)**2*(1-4*u))*1000/duration
   if(u>=1){t=dest;velocity=0;move=null}
  }else move=null
  if(!live){extra*=Math.exp(-dt*15);if(Math.abs(extra)<.002)extra=0}
 }
 showFrame()
 running=t!==target||velocity!==0||(!live&&extra!==0)
 frame.classList.toggle('moving',running||!!drag?.moved)
 if(running)requestAnimationFrame(tick)
}
function wake(){
 pending=true;reflect()
 if(!preparing)prepare()
 if((!blocked&&!(cache[0]&&cache[48]))||running)return
 last=performance.now();running=true;requestAnimationFrame(tick)
}
angle.addEventListener('pointerenter',warmMotion,{once:true})
angle.addEventListener('focus',warmMotion,{once:true})
angle.onclick=()=>{requestMotion();side=!side;target=+side;wake()}
if(!window.WebGL2RenderingContext)orbit.hidden=true
function library(src){
 return new Promise((resolve,reject)=>{
  const el=document.createElement('script');el.src=src;el.onload=resolve;el.onerror=reject
  document.head.append(el)
 })
}
orbit.onclick=async()=>{
 if(!renderer){
  orbit.disabled=true;orbit.textContent='Loading…'
  try{
   if(!document.createElement('canvas').getContext('webgl2'))throw Error('WebGL unavailable')
   await Promise.all([window.THREE||library('three.js'),typeof items!=='undefined'||library('scene.js')])
   init()
  }catch(e){orbit.hidden=true;return}
  finally{orbit.disabled=false;reflect()}
 }
 live=!live;strip.style.opacity='0';renderer.domElement.style.opacity=+live;wake()
}
let suppress=false
frame.addEventListener('click',e=>{if(suppress&&e.detail){e.stopImmediatePropagation();e.preventDefault()}},true)
frame.onpointerdown=e=>{
 if(e.button!==0||drag||opening)return
 suppress=false;drag={x:e.clientX,y:e.clientY,t,h:extra,id:e.pointerId,moved:false,at:e.timeStamp,previous:t,speed:0}
}
frame.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.abs(dx)+(live?Math.abs(dy):0)<6)return
 if(!drag.moved){requestMotion();drag.moved=suppress=true;frame.setPointerCapture(e.pointerId)}
 target=clamp(drag.t+dx/(frame.clientWidth*.52),0,1)
 const dt=Math.max(8,e.timeStamp-drag.at)
 drag.speed=.65*drag.speed+.35*(target-drag.previous)*1000/dt
 drag.previous=target;drag.at=e.timeStamp
 if(live)extra=clamp(drag.h+dy*.006,-.58,1.35)
 side=target>.5;wake()
}
function release(e){
 if(!drag||drag.id!==e.pointerId)return
 let moved=drag.moved
 if(moved&&!live&&!reduced.matches){
  velocity=e.timeStamp-drag.at<90?clamp(drag.speed,-1.6,1.6):0
  side=target+.12*velocity>.5
  if((+side-t)*velocity<0)velocity=0
  move=null
 }
 drag=null
 if(moved){if(!live)target=+side;guide();wake()}
}
frame.onpointerup=frame.onpointercancel=release
frame.onpointerleave=e=>{if(!drag?.moved)release(e)}
strip.style.pointerEvents='none'
deskW=frame.clientWidth;deskH=frame.clientHeight;showFrame();reflect()
 // Fetch only the side still after both previews have had a head start.
 if(!economical()){
  const warm=()=>setTimeout(prepare,1200)
  if(document.readyState==='complete')warm()
  else addEventListener('load',warm,{once:true})
 }
