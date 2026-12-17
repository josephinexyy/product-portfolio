// Project both device displays from the same world coordinates as the camera.
// Project the stand, shell and controls with the same camera as the game.
const surfaces=[]
function surface(name,w,h,origin,u,v,html=''){
 const el=document.createElement('div')
 el.className='surface '+name
 el.style.width=w+'px';el.style.height=h+'px'
 el.setAttribute('aria-hidden','true');el.innerHTML=html
 frame.insertBefore(el,toast)
 surfaces.push({el,w,h,origin,u,v})
 return el
}
// The desk mat sits in world space, below the single handheld and its stand.
surface('felt',1620,1180,[-2.84,.103,.006],[1.62,0,0],[0,-1.18,0])
surface('contact',1170,720,[-2.45,-.095,.016],[1.17,0,0],[0,-.72,0])
surface('base',578,316,[-2.159,-.174,.033],[.578,0,0],[0,-.316,0])
surface('support',430,235,[-2.085,-.31,.262],[.43,0,0],[0,-.064,-.235])
// Shell coordinates in millimetres. Every control shares the display plane.
const point=(x,y,depth=0)=>[-2.412+x/1000,-.173-.00072*y+.000694*depth,.532-.000694*y-.00072*depth]
const across=[1.084,0,0],down=[0,-.36,-.347]
for(let i=8;i>0;i--){
 const slice=surface('edge',1084,500,point(0,0,8*i),across,down)
 slice.style.backgroundColor='hsl(35 13% '+(79-i*2.6)+'%)'
}
surface('console',1084,500,point(0,0),across,down,
 '<div class="stick left"></div><div class="cross"></div><div class="pad"><i></i><i></i><i></i><i></i></div><div class="stick right"></div><div class="slots"></div><div class="slots other"></div>')
const labels=['esc 1 2 3 4 5 6 7 8 9 0 − + ⌫','tab Q W E R T Y U I O P [ ] ∖','⇪ A S D F G H J K L : ” ↵ ·','⇧ Z X C V B N M , . / ⇧ ↑ ·','fn ⌃ ⌥ ⌘ · · · · · ⌘ ⌥ ← ↓ →','· · · · · · · · · · · · · ·']
surface('legends',1610,606,[-1.115,.437,.091],[1.61,0,0],[0,-.606,0],
 labels.flatMap(row=>row.split(' ')).map(key=>'<span>'+key+'</span>').join(''))
surface('track',640,382,[-.63,-.167,.079],[.64,0,0],[0,-.382,0])
surface('metal',1780,425,[-1.2,-.17,.075],[1.78,0,0],[0,-.425,0])
const deskScreens = [
 {w:1180,h:710,origin:[-1.153,.436,1.135],u:[1.686,0,0],v:[0,0,-1.016]},
 {w:640,h:400,origin:point(222,50),u:[.64,0,0],v:[0,-.288,-.2776]}
]
const face=document.createElement('div')
face.className='powerFace'
face.setAttribute('aria-hidden','true')
face.innerHTML='<b>VOLT</b><strong>140</strong><em>W</em><i></i>'
frame.insertBefore(face,toast)
const powerFace={w:344,h:272,origin:[.705,-.87,.337],u:[.344,0,0],v:[0,0,-.272],el:face}
let savedLoads=null
function displayLoad(watts){
 face.querySelector('strong').textContent=watts
 face.querySelector('i').style.width=(78*watts/300)+'%'
}
const viewer=document.createElement('div')
viewer.id='viewer'
viewer.hidden=true
viewer.innerHTML='<nav><button id="homeBtn">← Studio</button><span></span><a target="_blank" rel="noopener">Open separately ↗</a></nav><div class="waiting">Opening…</div>'
document.body.append(viewer)
const backBtn=viewer.querySelector('button')
let active=-1,returnFocus,deskW=0,deskH=0,opening=false
function fitDesk(){
 deskW=frame.clientWidth;deskH=frame.clientHeight
 if(typeof camera!=='undefined')alignScreens()
}
function alignScreens(){
 const proj=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 ;[...surfaces,...deskScreens,powerFace].forEach(s=>{
 const vec=(a,w)=>new THREE.Vector4(...a,w).applyMatrix4(proj)
 const a=vec(s.origin,1),b=vec(s.u,0).multiplyScalar(1/s.w),d=vec(s.v,0).multiplyScalar(1/s.h)
 const col=p=>[(p.x+p.w)*deskW/(2*a.w),(p.w-p.y)*deskH/(2*a.w),0,p.w/a.w]
 s.matrix=[...col(b),...col(d),0,0,1,0,...col(a)]
 if(!s.zoom)s.el.style.transform='matrix3d('+s.matrix.join(',')+')'
 })
}
deskScreens.forEach((s,i)=>{
 const el=s.el=document.createElement('iframe')
 el.className='preview '+(i?'handheld':'laptop');el.width=s.w;el.height=s.h;el.inert=true;el.tabIndex=-1
 el.title=cards[i][0]+' preview';el.setAttribute('sandbox','allow-scripts')
 el.style.opacity='0';el.onload=()=>{el.style.opacity='1'};el.src=i?'garden-screen.html?v=6':'billing-screen.html'
 frame.insertBefore(el,toast)
 const row=document.querySelectorAll('.row button')[i]
 const light=on=>{if(!s.zoom)el.classList.toggle('lit',on)}
 for(const ev of ['pointerenter','focus'])for(const b of [buttons[i],row])b.addEventListener(ev,()=>light(true))
 for(const ev of ['pointerleave','blur'])for(const b of [buttons[i],row])b.addEventListener(ev,()=>light(false))
})
const resizeDesk=new ResizeObserver(fitDesk);resizeDesk.observe(frame)
function fly(s,forward){
 if(reduced.matches)return Promise.resolve()
 const box=frame.getBoundingClientRect(),w=window.innerWidth,h=window.innerHeight
 const full=[w/s.w,0,0,0,0,(h-50)/s.h,0,0,0,0,1,0,-box.left,50-box.top,0,1]
 s.zoom=true;frame.parentElement.classList.add('expanding');s.el.classList.add('zoom')
 return new Promise(resolve=>{
  let start=performance.now()
  function step(now){
   const t=Math.max(0,Math.min(1,(now-start)/(forward?590:455)))
   let p=t*t*t*(10+t*(-15+6*t));if(!forward)p=1-p
   s.el.style.transform='matrix3d('+full.map((n,j)=>s.matrix[j]*(1-p)+p*n).join(',')+')'
   if(t<1)requestAnimationFrame(step);else resolve()
  }
  requestAnimationFrame(step)
 })
}
function endFlight(s){
 s.zoom=false;s.el.classList.remove('zoom','lit');frame.parentElement.classList.remove('expanding');alignScreens()
}
function projectURL(i){return cards[i][4]}
async function launch(i,push=true){
 if(active!==-1||opening)return
 opening=true;active=i;returnFocus=document.activeElement
 if(frame.getBoundingClientRect().bottom<60||frame.getBoundingClientRect().top>innerHeight)frame.scrollIntoView({block:'center'})
 document.body.classList.add('viewing'); document.querySelector('main').inert=true
 const s=deskScreens[i],url=projectURL(i)
 viewer.querySelector('span').textContent=cards[i][0]
 viewer.querySelector('a').href=url
 const app=document.createElement('iframe')
 app.title=cards[i][0];app.src=url;app.allow='fullscreen';app.onload=()=>{app.classList.add('loaded');viewer.querySelector('.waiting').hidden=true}
 viewer.querySelector('.waiting').hidden=false;viewer.append(app)
 if(push)history.pushState({studioApp:i},'',i?'#garden':'#invoice')
 if(push)await fly(s,true)
 if(active!==i)return
 viewer.hidden=false;document.querySelector('main').inert=true;backBtn.focus({preventScroll:true})
 endFlight(s);opening=false;syncRoute()
}
async function returnHome(){
 if(active<0)return
 const s=deskScreens[active];active=-1;opening=true
 viewer.hidden=true;document.querySelector('main').inert=false
 viewer.querySelector('iframe')?.remove()
 await fly(s,false);endFlight(s)
 document.body.classList.remove('viewing');opening=false
 returnFocus?.focus({preventScroll:true});syncRoute()
}
backBtn.onclick=()=>{if(history.state?.studioApp!=null)history.back()
 else{history.replaceState(null,'',location.pathname+location.search);syncRoute()}}
function syncRoute(){
 if(opening)return
 const wanted=['#invoice','#garden'].indexOf(location.hash)
 if(active===wanted)return
 if(active>=0)returnHome()
 else if(wanted>=0)launch(wanted,false)
}
addEventListener('popstate',syncRoute)
addEventListener('hashchange',syncRoute)
addEventListener('DOMContentLoaded',syncRoute)
addEventListener('keydown',e=>{if(active!==-1&&e.key==='Escape')backBtn.click()})
