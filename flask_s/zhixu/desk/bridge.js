const mixFrame=$('#mix'),frameApi=()=>mixFrame.contentWindow?.panelApi
function mixState(){return db.mix}
function pins(){
 const s=mixState()
 return s.pins.map(id=>s.items.find(n=>n.id===id)).filter(Boolean)
}
function shortcuts(){
 const root=db.mix.items.filter(r=>r.parent==='desk')
 const folder=root.find(n=>n.kind==='folder')
 const links=root.filter(n=>n.kind==='link').map(n=>({...n,title:n.name,star:db.mix.pins.includes(n.id)}))
 const other=db.pages.filter(p=>p.id!=='home').flatMap(p=>p.items).filter(i=>i.kind==='link')
 return [...(folder?[{...folder,kind:'office',title:folder.name}]:[]),...[...links,...other].sort((a,b)=>Number(!!b.star)-Number(!!a.star)).slice(0,3)]
}
function paintPins(){
 const el=$('#view .ribbon')
 if(!el)return
 const size=db.ribbonCols?.[pinKey()]||1
 el.classList.toggle('paired',size===2)
 el.innerHTML=pins().map(r=>'<button type="button" data-act="openPin" data-v="'+esc(r.id)+'">'+ico(r.kind==='folder'?'FolderOpen':r.kind==='link'?'Link':'StickyNote',16)+'<span>'+esc(r.name)+'</span>'+ico(r.kind==='folder'?'ChevronRight':'ArrowUpRight',14)+'</button>').join('')||btn('page','设置快捷访问','Plus','','home')
}
function pinKey(){return db.theme+'-'+(HomeCanvas.deviceLabel()==='手机'?'phone':'desktop')}
function pinOptions(){
 const key=pinKey(),enabled=db.heroLayouts?.[key]?.mixBar?.off===false
 return '<label class="field"><span><input type="checkbox" name="ribbonMode" value="1" '+(enabled?'checked':'')+'>显示首屏快捷访问条</span></label>'
}
function applyPins(x){
 const key=pinKey(),maps=db.heroLayouts??={},layout=maps[key]??={}
 const phone=key.endsWith('phone')
 layout.mixBar={x:phone?.5:db.theme===2?.05:.03,y:phone?.48:.5,s:phone?.8:1,...layout.mixBar,off:!Number(x.ribbonMode)}

}
function mixPanel(){
 if(!$('#boardStatus')){
  const b=document.createElement('button')
  b.id='boardStatus'
  b.type='button'
  b.dataset.act='profile'
  b.innerHTML='<i></i><span>'+(account?'同步中':'登录同步')+'</span>'
  b.title=account?'账号同步':'登录或注册'
  $('#bar').append(b)
  if(account)syncHome.paint()
 }
 const show=pageId==='home'
 $('#work').classList.toggle('mixMode',show)
 $('#content').hidden=show
 mixFrame.hidden=!show&&!mixFrame.classList.contains('atCover')
 if(show&&scrollY>0)loadDesk()
 return show
}
function showDesk(action,value){
 if(pageId!=='home'){pageId='home';panel()}
 down()
 const open=()=>{if(action==='search')frameApi()?.search(value)}
 if(action==='search')loadDesk(open)
}
function launchPin(id){
 const r=mixState().items.find(n=>n.id===id)
 if(!r)return showDesk()
 if(r.kind==='link'&&safe(r.url)){window.open(safe(r.url),'_blank','noopener,noreferrer');return}
 mixFrame.classList.add('atCover');mixFrame.hidden=false;document.body.classList.add('hasSheet')
 const open=()=>frameApi()?.openPinned(id)
 loadDesk(open)
}
window.deskBridge={
 searchText:TextSearch,
 coverWheelTail,
 home:()=>{up();$('#down').focus({preventScroll:true})},
 dismiss(){mixFrame.classList.remove('atCover');document.body.classList.remove('hasSheet');mixFrame.hidden=pageId!=='home'},
 art:name=>images.find(src=>src.includes('/art/'+name+'-')),
 reduceUpload,getSiteIcon,lookupSite,availableIcon,
 clock:()=>SunClock.calc(Date.now(),db.place),
 read:()=>structuredClone(db.mix),
 update(board){
  const before=db.mix
   db.mix=structuredClone(board)
   if(!save()){db.mix=before;return false}
  if(!HomeCanvas.editing){paintPins();paintShortcuts()}
  return true
 },
 wall(){return db.theme===2?sceneSrc(displayScene(currentSolar()).image):db.theme===0?images[db.scene]:db.theme===1?images[1]:null}
}
// The cover is usable before the iframe arrives. The last explicit action wins.
let deskAction=null
const deskUrl=$('#zx-app').dataset.desk
function loadDesk(action){
 if(frameApi()){action?.();return}
 if(action)deskAction=action
 if(mixFrame.hasAttribute('src'))return
 mixFrame.title='正在加载快捷访问'
 mixFrame.src=deskUrl
}
mixFrame.addEventListener('load',()=>{
 if(!mixFrame.hasAttribute('src'))return
 if(!frameApi()){
  mixFrame.removeAttribute('src')
  deskAction=null
  window.deskBridge.dismiss()
  toast('快捷访问加载失败，请重新点击快捷访问')
  return
 }
 mixFrame.title='快捷访问面板'
 const action=deskAction
 deskAction=null
 action?.()
})
function startMix(){
 const jump=location.hash==='#desk'||location.hash==='#work'
 const warm=()=>{if(pageId==='home')loadDesk()}
 if(jump){
  warm()
  requestAnimationFrame(()=>$('#work').scrollIntoView({behavior:'instant'}))
 }
 // PageDown, scrollbar and touch gestures can bypass the down button.
 window.addEventListener('scroll',()=>{if(scrollY>0)warm()},{passive:true})
 const later=()=>requestAnimationFrame(()=>{
  if('requestIdleCallback' in window)requestIdleCallback(warm,{timeout:850})
  else setTimeout(warm,160)
 })
 if(document.readyState==='complete')later()
 else window.addEventListener('load',later,{once:true})
}
