const T=THREE,camera=new T.PerspectiveCamera(25,2,.05,80),scene=new T.Scene
camera.up.set(0,0,1)
let renderer,sun,ambient,bulb,theta=.245,pitch=.29
function project(){camera.updateMatrixWorld();alignScreens();position(v=>{let p=new T.Vector3(...v).project(camera);return [50+50*p.x,50-50*p.y]})}
function init(){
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
let cache=[],running=false,t=0,target=0,velocity=0,last=0,dim=0,ready=false,extra=0,pending=false,blocked=false
async function load(i){
 const img=new Image();img.src=i===49?'night.webp':sequences[i];await img.decode()
 cache[i]=img
}
async function prepare(){
 try{
 await load(0); await Promise.all([48,49].map(load)); if(pending)wake()
 let queue=Array.from({length:47},(_,i)=>i+1)
 if(compact.matches||navigator.connection?.saveData)queue=queue.filter(i=>i%2===0)
 if(reduced.matches)queue=[]
 queue.sort((a,b)=>(b&-b)-(a&-a))
 await Promise.all(Array.from({length:compact.matches?3:5},async()=>{while(queue.length){try{await load(queue.shift())}catch{/* Interpolate across missing frames. */}}}))
 ready=true;wake()
 }catch(e){blocked=true;wake()}
}
function reflect(){
 angle.textContent=side?'Front view':'Side view'
 dusk.textContent=night?'Day':'Dusk'
 orbit.textContent=live?'Exit 3D':'Free 3D'
 hint.textContent=blocked?'Select a view':!ready&&pending?'Loading views…':compact.matches?'Tap or drag':'Select an object · Drag to explore'
}
function showFrame(){
 let n=t*48,lo=Math.floor(n),hi=Math.min(48,lo+1)
 if(!blocked&&cache[0]&&cache[48]&&cache[49]&&!live){
  while(!cache[lo])lo--
  while(!cache[hi])hi++
  ctx.drawImage(cache[lo],0,0,strip.width,strip.height)
  if(n>lo){ctx.globalAlpha=(n-lo)/(hi-lo);ctx.drawImage(cache[hi],0,0,strip.width,strip.height)}
  if(dim>0){ctx.globalAlpha=dim;ctx.drawImage(cache[49],0,0,strip.width,strip.height)}
  ctx.globalAlpha=1
  const still=!live&&(t===0||t===1)&&(dim===1||dim===0)&&!drag
  if(still){
   const src=dim?'night.webp':t?'side.webp':'day.webp'
   if(photo.getAttribute('src')!==src)photo.src=src
   strip.style.transition='opacity .16s';strip.style.opacity='0'
  }else{strip.style.transition='none';strip.style.opacity='1'}
 }else if(blocked){strip.style.opacity='0';photo.src=night?'night.webp':side?'side.webp':'day.webp'}
 let a=Math.atan(.25)*(1-t)-Math.atan(.6)*t,rad=Math.hypot(6,1.5)*(1-t)+Math.hypot(5,3)*t
 camera.fov=360/Math.PI*Math.atan(9/(41-4*t));camera.position.set(rad*Math.sin(a),-rad*Math.cos(a),2.63+t*.25+extra);camera.lookAt(0,0,.79-.1*t)
 frame.style.setProperty('--tone',String(1-.39*dim))
 camera.updateProjectionMatrix();project()
 frame.classList.toggle('daylight',!live&&t===0&&dim===0&&!night&&!drag?.moved)
 
 if(live){
  sun.intensity=2.2-dim*2;ambient.intensity=2-dim*1.5;bulb.intensity=.37+2*dim;renderer.render(scene,camera)
 }
}
// Time-based Hermite easing. A reversal inherits the velocity of the previous move.
let move=null
function tick(now){
 const dt=Math.max(.001,(now-last)/1000);last=now
 let dest=night?0:target
 if(!night&&dim>.001&&dest>0)dest=0
 if(reduced.matches||blocked){t=target;velocity=0;dim=+night;extra=0;move=null}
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
   t=THREE.MathUtils.clamp(from+(to-from)*ease+v*u*(1-u)**3,0,1)
   velocity=((to-from)*30*u*u*(1-u)**2+v*(1-u)**2*(1-4*u))*1000/duration
   if(u>=1){t=dest;velocity=0;move=null}
  }else move=null
  const aim=night&&t===0?1:0
  dim+=(aim-dim)*(1-Math.exp(-dt*11));if(Math.abs(dim-aim)<.01)dim=aim
  if(!live){extra*=Math.exp(-dt*15);if(Math.abs(extra)<.002)extra=0}
 }
 showFrame()
 running=t!==target||velocity!==0||dim!==+night||(!live&&extra!==0)
 frame.classList.toggle('moving',running||!!drag?.moved)
 if(running)requestAnimationFrame(tick)
}
function wake(){
 pending=true;reflect()
 if((!blocked&&!(cache[0]&&cache[48]&&cache[49]))||running)return
 last=performance.now();running=true;requestAnimationFrame(tick)
}
angle.onclick=()=>{night=false;side=!side;target=+side;wake()}
dusk.onclick=()=>{night=!night;side=false;target=0;wake()}
if(!document.createElement('canvas').getContext('webgl2'))orbit.hidden=true
orbit.onclick=()=>{
 if(!renderer){
  if(typeof items==='undefined'){
   orbit.disabled=true;orbit.textContent='Loading…'
   let script=document.createElement('script');script.src='scene.js';script.onload=()=>{orbit.disabled=false;orbit.click()};script.onerror=()=>{orbit.disabled=false;reflect()};document.head.append(script);return
  }
  init()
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
 if(!drag.moved){drag.moved=suppress=true;frame.setPointerCapture(e.pointerId)}
 night=false;target=T.MathUtils.clamp(drag.t+dx/(frame.clientWidth*.52),0,1)
 const dt=Math.max(8,e.timeStamp-drag.at)
 drag.speed=.65*drag.speed+.35*(target-drag.previous)*1000/dt
 drag.previous=target;drag.at=e.timeStamp
 if(live)extra=T.MathUtils.clamp(drag.h+dy*.006,-.58,1.35)
 side=target>.5;wake()
}
function release(e){
 if(!drag||drag.id!==e.pointerId)return
 let moved=drag.moved
 if(moved&&!live&&!reduced.matches){
  velocity=e.timeStamp-drag.at<90?T.MathUtils.clamp(drag.speed,-1.6,1.6):0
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
deskW=frame.clientWidth;deskH=frame.clientHeight;showFrame();reflect();prepare()
