let folderId='desk',onCover=false,under=null,held=null
const bridge=parent.deskBridge
const current=()=>folderId
const shade=document.createElement('div'),resizeKnob=document.createElement('button')
shade.id='veil';resizeKnob.id='sizer';resizeKnob.title='拖动调整窗口大小';resizeKnob.setAttribute('aria-label',resizeKnob.title)
resizeKnob.type='button'
resizeKnob.setAttribute('aria-controls','page')
resizeKnob.setAttribute('aria-description','拖动右下角，或使用方向键缩放，按回车在正方形与长方形之间切换')
resizeKnob.innerHTML='<svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.9" aria-hidden="true"><path d="M3 11l8-8M6 14l8-8M11 14l3-3"/></svg>'
document.body.append(shade,resizeKnob)
const inFolder=()=>current()!=='desk'
function freeze(){
 if(under)return
 under=page.cloneNode(true);under.removeAttribute('id');under.classList.add('under')
 under.inert=true;under.setAttribute('aria-hidden','true')
 under.querySelectorAll('[data-id]').forEach(el=>el.removeAttribute('data-id'))
 document.body.append(under);under.scrollTop=page.scrollTop
}
function refreshUnder(){
 if(!inFolder()||onCover||!under)return
 const folder=folderId,top=page.scrollTop
 folderId='desk';render()
 page.scrollTop=scrollPos.desk||0
 freeze()
 folderId=folder;render()
 page.scrollTop=top
}
function go(id){
 peek=null
 if(id==='home'){if(inFolder())go('desk');bridge.home();return}
 if(id!=='desk'&&find(id)?.kind!=='folder')id='desk'
 cancelBounds()
 scrollPos[current()]=page.scrollTop
 if(id!=='desk'&&!inFolder())freeze()
 if(id==='desk'&&inFolder()&&onCover)bridge.dismiss()
 pop.close()
 folderId=id;render(true)
}
function back(){
 if(!inFolder())return bridge.home()
 go(find(current())?.parent||'desk')
}
function dismissSheet(){
 cancelBounds()
 under?.remove();under=null
 document.body.classList.remove('floating','pinned')
 page.removeAttribute('style');page.removeAttribute('role');page.removeAttribute('aria-label')
 if(onCover){onCover=false;bridge.dismiss()}
}
const clamp=(x,l,h)=>Math.min(h,Math.max(l,x))
function setBounds(rect={}){
 const maxW=Math.max(1,innerWidth-20),maxH=Math.max(1,innerHeight-20)
 let w=clamp(rect.w??760,Math.min(maxW,256),maxW)
 let h=clamp(rect.h??488,Math.min(maxH,224),maxH)
 if(rect.square)w=h=Math.min(w,h)
 const x=clamp(rect.x??(innerWidth-w)/2,10,innerWidth-w-10)
 const y=clamp(rect.y??(innerHeight-h)/2,10,innerHeight-h-10)
 Object.assign(page.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
 Object.assign(resizeKnob.style,{left:x+w+'px',top:y+h+'px'})
 resizeKnob.dataset.size=Math.round(w)+' × '+Math.round(h)
 page.classList.toggle('small',w<600)
 page.classList.toggle('compactWindow',w<360)
 return {x,y,w,h,square:Math.abs(w-h)<1}
}
function windowChrome(){
 const narrow=config().bounds?.square
 return '<div class="handle"><div class="grip" title="拖动窗口">'+ico('GripVertical',16)+'<span>'+esc(nameOf(current()))+'</span></div>'+
 btn('shape','SquareStack','正方形窗口','square',narrow?'lit':'')+btn('shape','RectangleHorizontal','长方形窗口','wide',!narrow?'lit':'')+btn('shape','Expand','放大窗口','max')+btn('shut','X','关闭文件夹')+'</div>'
}
function applyShape(v){
 const s=Math.min(580,innerWidth-22,innerHeight-22)
 const bounds=v==='square'?{w:s,h:s,square:true}:v==='max'?{w:innerWidth-20,h:innerHeight-20}:{w:800,h:phone.matches?Math.min(552,innerHeight*.72):456}
 editDevice().bounds=bounds;persist();render()
}
function rememberBounds(rect){
 const prefs=editDevice(),previous=prefs.bounds
 prefs.bounds=rect
 if(!persist()){prefs.bounds=previous;setBounds(previous);return}
 for(const button of page.querySelectorAll('[data-a=shape]')){
  button.classList.toggle('lit',button.dataset.v===(rect.square?'square':'wide'))
 }
}
function resizeFrom(b,dx,dy){
 return setBounds({x:b.x,y:b.y,w:Math.min(innerWidth-b.x-10,b.width+dx),h:Math.min(innerHeight-b.y-10,b.height+dy)})
}
function cancelBounds(){
 if(!held)return
 const {grip,id,folder}=held
 held=null
 document.body.removeAttribute('data-window-drag')
 if(grip.hasPointerCapture(id))grip.releasePointerCapture(id)
 if(current()===folder)setBounds(config().bounds)
}
document.addEventListener('pointerdown',e=>{
 if(!inFolder()||pop.open||held||e.button!==0||!e.isPrimary)return
 const grip=e.target.closest('.grip,#sizer')
 if(!grip)return
 // Finish the entrance animation before measuring; its scale is not part of the saved size.
 for(const animation of page.getAnimations())animation.cancel()
 const box=page.getBoundingClientRect()
 held={move:grip!==resizeKnob,x:e.clientX,y:e.clientY,box,id:e.pointerId,grip,folder:current()}
 document.body.dataset.windowDrag=held.move?'move':'resize'
 grip.setPointerCapture(e.pointerId)
 e.preventDefault()
})
document.addEventListener('pointermove',e=>{
 if(!held||held.id!==e.pointerId)return
 const {x,y,box:b,move}=held,dx=e.clientX-x,dy=e.clientY-y
 held.next=move?setBounds({x:b.x+dx,y:b.y+dy,w:b.width,h:b.height}):resizeFrom(b,dx,dy)
})
window.addEventListener('pointerup',e=>{
 if(!held||held.id!==e.pointerId)return
 const {folder,next}=held
 held=null
 document.body.removeAttribute('data-window-drag')
 if(next&&current()===folder)rememberBounds(next)
})
for(const event of ['pointercancel','lostpointercapture']){
 window.addEventListener(event,e=>{if(e.pointerId===held?.id)cancelBounds()})
}
window.addEventListener('blur',cancelBounds)
window.addEventListener('resize',()=>{
 cancelBounds()
 if(inFolder())setBounds(config().bounds)
})
resizeKnob.addEventListener('keydown',e=>{
 if(!inFolder()||held||pop.open)return
 const step=e.shiftKey?32:12
 const delta={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowDown:[0,step],ArrowUp:[0,-step]}[e.key]
 if(delta){
  e.preventDefault()
  rememberBounds(resizeFrom(page.getBoundingClientRect(),...delta))
 }else if(e.key==='Enter'||e.key===' '){
  e.preventDefault()
  applyShape(config().bounds?.square?'wide':'square')
 }
})
shade.onclick=()=>go('desk')
window.panelApi={
 busy:()=>!!(held||moving||pop.open),
 receive(board){
  if(!board||JSON.stringify(board)===JSON.stringify(state))return
  const old=folderId, pos=page.scrollTop
  state=structuredClone(board)
  past.length=future.length=0;peek=null
  clearTimeout(timer);$('#toast').classList.remove('on')
  if(inFolder()&&find(old)?.kind==='folder'){
   const pinned=onCover
   onCover=false;folderId='desk';render();page.scrollTop=scrollPos.desk||0;freeze()
   onCover=pinned;folderId=old
  }else folderId='desk'
  render()
  page.scrollTop=folderId===old?pos:scrollPos.desk||0
 },
 go,
 openPinned(id){
  if(inFolder())go('desk')
  onCover=true;document.body.classList.add('pinned')
  openItem(find(id))
 },
 search,
 repaint(){if(!inFolder())render()}
}
pop.addEventListener('close',()=>{if(onCover&&!inFolder()&&!pop.open)dismissSheet()})
