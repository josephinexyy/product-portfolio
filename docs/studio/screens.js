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
let viewerDeadline
function openViewerFrame(i,url){
 clearTimeout(viewerDeadline)
 viewer.querySelector('iframe')?.remove()
 const wait=viewer.querySelector('.waiting'),label=wait.querySelector('.statusText'),retry=wait.querySelector('button')
 wait.hidden=false;label.textContent='Opening…';retry.hidden=true
 const app=document.createElement('iframe')
 app.title=cards[i][0];app.allow='fullscreen'
 const current=()=>active===i&&app.parentNode===viewer
 function stalled(){
  if(!current()||app.classList.contains('loaded'))return
  label.textContent='Still waiting for '+cards[i][0]+'. Check your connection or open separately.'
  retry.hidden=false
 }
 retry.onclick=()=>{if(current()){backBtn.focus({preventScroll:true});openViewerFrame(i,url)}}
 app.onerror=stalled
 app.onload=()=>{
  if(!current())return
  // A browser error page or a Pages 404 can also dispatch load.
  if(new URL(url,location.href).origin===location.origin&&!app.contentDocument?.querySelector(i?'#scene':'#stats')){
   stalled();return
  }
  clearTimeout(viewerDeadline)
  if(document.activeElement===retry)backBtn.focus({preventScroll:true})
  app.classList.add('loaded');wait.hidden=true
 }
 viewerDeadline=setTimeout(stalled,8000)
 app.src=url;viewer.append(app)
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
 openViewerFrame(i,url)
 if(push)history.pushState({studioApp:i},'',i?'#garden':'#invoice')
 viewer.hidden=false
 if(push&&!reduced.matches)await transitionProject(s,true)
 backBtn.focus({preventScroll:true})
 s.el.classList.remove('lit');opening=false;syncRoute()
}
async function returnHome(){
 if(active<0)return
 clearTimeout(viewerDeadline)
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
