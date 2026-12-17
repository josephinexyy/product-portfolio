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
surface('felt',1590,1180,[-2.84,.103,.006],[1.59,0,0],[0,-1.18,0])
const matPlane=surfaces[0]
// One aluminium deck, in the same world coordinates as the screen hinge.
// Key widths are in standard keyboard units. Each row spans 15 units.
const deckRows=[
 [['esc',1.5],...Array.from({length:12},(_,i)=>'F'+(i+1)),['◉',1.5]],
 [...'`1234567890-=', ['delete',2]],
 [['tab',1.5],...'QWERTYUIOP[]',['∖',1.5]],
 [['caps lock',1.75],..."ASDFGHJKL;'",['return',2.25]],
 [['shift',2.25],...'ZXCVBNM,./',['shift',2.75]],
 ['fn','⌃','⌥',['⌘',1.25],['',5.25],['⌘',1.25],['⌥',1.25],'←','↑↓','→']
]
function deckArtwork(){
 const rows=deckRows.map((row,r)=>{
  let offset=0
  const keys=row.map(item=>{
   const [label,units]=Array.isArray(item)?item:[item,1]
   const x=132+offset*101, y=r===0?67:147+(r-1)*93
   offset+=units
   const w=101*units-9,h=r===0?63:76
   const size=label.length>2?23:r===0?24:32
   const glyph=label==='↑↓'
    ?'<path stroke="#171719" stroke-width="7" d="M0 38H92"/><text x="46" y="28">↑</text><text x="46" y="68">↓</text>'
    :'<text x="'+w/2+'" y="'+(h/2+size*.34)+'">'+label+'</text>'
   return `<g transform="translate(${x} ${y})" font-size="${size}">
    <rect y="6" width="${w}" height="${h}" rx="13" fill="#111114"/>
    <rect width="${w}" height="${h}" rx="13" fill="url(#cap)" stroke="#525254" stroke-width="2"/>
    ${glyph}</g>`
  })
  return keys.join('')
 }).join('')
 return `<svg viewBox="0 0 1770 1040" width="1770" height="1040" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="alloy" x2="1" y2=".15">
  <stop stop-color="#c7c7c5"/><stop offset=".14" stop-color="#dadbd9"/><stop offset=".45" stop-color="#bbbcbf"/><stop offset=".8" stop-color="#b2b1af"/><stop offset="1" stop-color="#c9c8c3"/>
 </linearGradient>
 <linearGradient id="cap" x2=".25" y2="1"><stop stop-color="#414144"/><stop offset="1" stop-color="#29292b"/></linearGradient>
 <linearGradient id="hinge" x2="0" y2="1"><stop stop-color="#0e0e10"/><stop offset=".5" stop-color="#414042"/><stop offset="1" stop-color="#19191a"/></linearGradient>
 <linearGradient id="palm" x2=".1" y2="1"><stop stop-color="#342f29" stop-opacity=".18"/><stop offset=".37" stop-color="#342f29" stop-opacity="0"/><stop offset="1" stop-color="#ffffff" stop-opacity=".07"/></linearGradient>
 <filter id="smooth" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="1.9 4.9"/></filter>
 <linearGradient id="speaker"><stop stop-color="#282725" stop-opacity=".12"/><stop offset=".55" stop-color="#191815" stop-opacity=".21"/><stop offset="1" stop-color="#282725" stop-opacity=".12"/></linearGradient>
 </defs>
 <rect width="1770" height="1040" rx="17" fill="url(#alloy)"/>
 <rect width="1770" height="1040" rx="17" fill="url(#palm)"/>
 <g filter="url(#smooth)"><rect x="132" y="0" width="1506" height="33" rx="11" fill="url(#hinge)"/>
 <path d="M182 2V32M1588 2V32" stroke="#858489" stroke-width="6"/>
 <rect x="27" y="85" width="65" height="510" rx="10" fill="url(#speaker)"/>
 <rect x="1678" y="85" width="65" height="510" rx="10" fill="url(#speaker)"/>
 <rect x="117" y="52" width="1536" height="564" rx="28" fill="#19191a" stroke="#716f6b" stroke-width="4"/>
 <g fill="#b9b9b8" text-anchor="middle" font-family="Arial,sans-serif">${rows}</g>
 <rect x="546" y="661" width="678" height="330" rx="28" fill="#484747" fill-opacity=".07" stroke="#6f6d68" stroke-opacity=".53" stroke-width="8"/>
 <path d="M569 669H1201" stroke="#615f5d" opacity=".17" stroke-width="5"/>
 </g></svg>`
}
surface('deck',1770,1040,[-1.195,.451,.077],[1.77,0,0],[0,-1.04,0],
 '<img draggable="false" alt="" src="data:image/svg+xml;charset=utf-8,'+encodeURIComponent(deckArtwork())+'">')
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
let projected=false
let active=-1,returnFocus,deskW=0,deskH=0,opening=false
function fitDesk(){
 deskW=frame.clientWidth;deskH=frame.clientHeight
 if(typeof camera!=='undefined')alignScreens()
}
function alignScreens(){
 if(!(deskW>0&&deskH>0)){
  frame.classList.remove('projected')
  return
 }
 // Keep a small visible gap where the raised left edge projects onto the desk.
 const gap=Math.max(0,(camera.position.x+1.2)*.036)
 matPlane.u[0]=1.59-gap
 const proj=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 ;[...surfaces,...deskScreens,powerFace].forEach(s=>{
 const vec=(a,w)=>new THREE.Vector4(...a,w).applyMatrix4(proj)
 const a=vec(s.origin,1),b=vec(s.u,0).multiplyScalar(1/s.w),d=vec(s.v,0).multiplyScalar(1/s.h)
 const col=p=>[(p.x+p.w)*deskW/(2*a.w),(p.w-p.y)*deskH/(2*a.w),0,p.w/a.w]
 s.matrix=[...col(b),...col(d),0,0,1,0,...col(a)]
 s.el.style.transform='matrix3d('+s.matrix.join(',')+')'
 })
 // A cached iframe may load before room.js has even run. Mount each
 // preview only after its first valid projection has been applied.
 if(!projected){
  if(!deskScreens.every(s=>s.matrix.every(Number.isFinite)&&s.el.style.transform))return
  projected=true
  for(const s of deskScreens){
   s.el.src=s.previewURL
   frame.insertBefore(s.el,toast)
  }
 }
 frame.classList.add('projected')
}
deskScreens.forEach((s,i)=>{
 const el=s.el=document.createElement('iframe')
 el.className='preview '+(i?'handheld':'laptop');el.width=s.w;el.height=s.h;el.inert=true;el.tabIndex=-1
 el.title=cards[i][0]+' preview';el.setAttribute('sandbox','allow-scripts')
 el.onload=()=>el.classList.add('previewReady')
 s.previewURL=i?'garden-screen.html?v=6':'billing-screen.html'
 const row=document.querySelectorAll('.row button')[i]
 const light=on=>el.classList.toggle('lit',on)
 for(const ev of ['pointerenter','focus'])for(const b of [buttons[i],row])b.addEventListener(ev,()=>light(true))
 for(const ev of ['pointerleave','blur'])for(const b of [buttons[i],row])b.addEventListener(ev,()=>light(false))
})
const resizeDesk=new ResizeObserver(fitDesk);resizeDesk.observe(frame)
// The preview stays on the device. Only the desk camera and viewer fade.
async function transitionProject(s,enter){
 if(reduced.matches||!frame.animate)return
 const desk=frame.getBoundingClientRect(),screen=s.el.getBoundingClientRect()
 const origin=(screen.left+screen.width/2-desk.left)+'px '+(screen.top+screen.height/2-desk.top)+'px'
 const direction=enter?'normal':'reverse'
 const cameraMotion=frame.animate([
  {transformOrigin:origin,transform:'scale(1)',filter:'blur(0px)'},
  {transformOrigin:origin,transform:'scale(1.035)',filter:'blur(2px)'}
 ],{duration:enter?370:260,easing:'ease-in-out',direction})
 const fade=viewer.animate([{opacity:0},{opacity:0,offset:.24},{opacity:1}],
  {duration:enter?370:260,easing:'ease-in-out',direction,fill:'both'})
 await Promise.allSettled([fade.finished,cameraMotion.finished])
 if(!enter)viewer.hidden=true
 fade.cancel()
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
 viewer.hidden=false
 if(push&&!reduced.matches)await transitionProject(s,true)
 backBtn.focus({preventScroll:true})
 s.el.classList.remove('lit');opening=false;syncRoute()
}
async function returnHome(){
 if(active<0)return
 const s=deskScreens[active];active=-1;opening=true
 if(!reduced.matches)await transitionProject(s,false)
 viewer.hidden=true;document.querySelector('main').inert=false
 viewer.querySelector('iframe')?.remove()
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
