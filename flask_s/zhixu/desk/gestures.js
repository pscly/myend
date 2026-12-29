// A tap always opens the item. On touchscreens the icon and corner can move
// immediately, while dragging text vertically still scrolls a long list.
const badge=document.createElement('output')
badge.id='gestureLabel'
document.body.append(badge)
let lastDrop=null
const quietMotion=matchMedia('(prefers-reduced-motion: reduce)')
const glide='cubic-bezier(.2,.8,.2,1)'
function playMotion(el,frames,duration=220){
 if(!el||quietMotion.matches)return
 return el.animate(frames,{duration,easing:glide})
}
function tileRects(){
 if(quietMotion.matches)return
 return new Map([...page.querySelectorAll('.grid .tile')].map(el=>[el.dataset.id,el.firstElementChild.getBoundingClientRect()]))
}
function tuckIntoFolder(item,folder){
 if(!item||!folder||quietMotion.matches)return
 const box=folder.getBoundingClientRect(),{icon,x,y}=item
 const dx=box.x+box.width/2-x,dy=box.y+box.height/2-y
 icon.classList.add('dropToken')
 icon.setAttribute('aria-hidden','true')
 Object.assign(icon.style,{left:(x-17.5)+'px',top:(y-17.5)+'px'})
 document.body.append(icon)
 const animation=playMotion(icon,[
  {transform:'none',opacity:1},
  {transform:'translate('+dx+'px,'+dy+'px) scale(.26)',opacity:0}
 ],245)
 animation.oncancel=animation.onfinish=()=>icon.remove()
}
// Animate from the visible location, even if a preview was interrupted.
function settle(m,before){
 if(!before||quietMotion.matches)return
 const destination=m.landed||m.id
 const now=[...page.querySelectorAll('.grid .tile')].map(el=>[el,el.getBoundingClientRect()])
 for(const [el,r] of now){
  const id=el.dataset.id,old=before.get(id),entry=el.firstElementChild
  if(id===destination){
   if(m.landed){
    const glyph=entry.querySelector('.folder')
    tuckIntoFolder(m.token,glyph)
    playMotion(glyph,[{transform:'scale(.78)'},{transform:'scale(1.09)',offset:.62},{transform:'none'}],330)
   }else if(!m.resize){
    const x=m.x-r.left-r.width/2,y=m.y-r.top-r.height/2
    playMotion(entry,[{transform:'translate('+x+'px,'+y+'px) scale(.78)',opacity:.35},{transform:'scale(1.025)',offset:.72,opacity:1},{transform:'none'}],265)
   }
   if(m.target||m.resize){
    playMotion(el,[{boxShadow:'0 0 0 1px var(--drop), inset 0 0 0 1px var(--drop)'},{boxShadow:'0 0 0 8px transparent, inset 0 0 0 1px transparent'}],420)
   }
  }
  if(!old||id===m.id)continue
  const x=old.left-r.left,y=old.top-r.top
  if(Math.abs(x)+Math.abs(y)>.8)playMotion(entry,[{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}])
 }
}
function sameDrop(a,b){
 return a?.type===b?.type&&a?.t===b?.t&&a?.grid===b?.grid&&a?.x===b?.x&&a?.y===b?.y
}
// Commit by pointer location immediately. Only delay moving other entries:
// crossing a rim or a gap should not send the intended folder sliding away.
function previewDrop(m,next){
 if(sameDrop(m.target,next))return
 clearTimeout(m.reflow)
 m.target=next
 markCenter(m,next)
 if(next?.type==='swap'&&m.highlight?.type==='swap')return showDrop(m,next)
 if(next?.type==='swap'||next?.type==='place'){
  showDrop(m,null)
  m.reflow=setTimeout(()=>{
   if(moving===m&&m.target===next)showDrop(m,next)
  },110)
 }else showDrop(m,next)
}
// Reserve the two drop slots before packing bystanders. A full row must
// never cause the receiving item to lose its slot to an unrelated card.
// The preview and the saved layout use these same rectangles.
function planDrop(m,next){
 if(next.plan)return next.plan
 const dest=next.t?.parentNode||next.grid
 // A sort is a permutation of occupied slots. Never feed those slots back
 // through the collision solver, even if a scrollbar changed the live width.
 if(next.shifts){
  const slots=new Map(Array.from(m.grid.querySelectorAll('.tile'),el=>
   [el,el===m.t?next.t.rect:next.shifts.get(el)??el.rect]))
  return next.plan=new Map([[m.grid,{slots,met:m.metrics,height:m.grid.getBoundingClientRect().height}]])
 }
 let landing=next.t?.rect||next,returning=m.before
 // Adjacent cards of different sizes can exchange their combined space.
 // Anchor the trailing card to the outer edge to avoid displacing a third.
 if(next.t&&dest===m.grid){
  const a=m.before,b=next.t.rect,g=m.metrics.gap,near=d=>Math.abs(d)<.5
  if(near(a.y-b.y)){
   if(near(a.x+a.w+g-b.x))landing={x:b.x+b.w-a.w,y:b.y}
   if(near(b.x+b.w+g-a.x))returning={x:a.x+a.w-b.w,y:a.y}
  }else if(near(a.x-b.x)){
   if(near(a.y+a.h+g-b.y))landing={x:b.x,y:b.y+b.h-a.h}
   if(near(b.y+b.h+g-a.y))returning={x:a.x,y:a.y+a.h-b.h}
  }
 }
 const plans=new Map()
 for(const grid of new Set([m.grid,dest])){
  const met=measured(grid),slots=new Map(),taken=[]
  function reserve(el,want,exactOnly=false){
   const r=findRoom(el.rect,want,taken,met,exactOnly)
   if(!r)return false
   slots.set(el,r)
   taken.push(r)
   return true
  }
  if(grid===dest)reserve(m.t,landing)
  if(grid===m.grid&&next.t)reserve(next.t,returning)
  // Leave unaffected cards in place before relocating any collisions.
  const displaced=[]
  for(const el of grid.querySelectorAll('.tile')){
   if(el===m.t||el===next.t)continue
   if(!reserve(el,el.rect,true))displaced.push(el)
  }
  for(const el of displaced)reserve(el,el.rect)
  const height=Math.max(met.row,Math.ceil(Math.max(0,...taken.map(r=>r.y+r.h))))
  plans.set(grid,{slots,met,height})
 }
 return next.plan=plans
}
// Translate contents only. Hit boxes and the center circle stay anchored
// under the pointer, including when a larger item adds an extra row.
function showDrop(m,next){
 const old=m.highlight
 if(sameDrop(old,next))return
 m.highlight=next
 if(old?.t)delete old.t.dataset.accept
 document.body.classList.toggle('dropUp',next?.type==='up')
 for(const button of m.shifted){
  button.style.removeProperty('transform')
 }
 m.shifted.clear()
 m.preview.remove()
 if(!next||next.type==='up')return
 if(next.type==='merge'||next.type==='enter'){
  next.t.dataset.accept=next.type
  return
 }
 const plans=planDrop(m,next)
 const boxes=new Map([...plans.keys()].map(g=>[g,g.getBoundingClientRect()]))
 function shift(el,dx,dy){
  if(Math.abs(dx)+Math.abs(dy)<.5)return
  el.style.transform='translate('+dx+'px,'+dy+'px)'
  m.shifted.add(el)
 }
 let offset=0
 for(const section of page.querySelectorAll('.groups > section')){
  const grid=section.querySelector('.grid')
  const plan=plans.get(grid)
  if(offset)shift(section.querySelector('.group-title'),0,offset)
  if(!plan){
   if(offset)for(const el of section.querySelectorAll('.entry,.addRow'))shift(el,0,offset)
   continue
  }
  const box=boxes.get(grid)
  for(const [el,r] of plan.slots){
   if(el===m.t){
    Object.assign(m.preview.style,{left:r.x+'px',top:(offset+r.y)+'px',width:r.w+'px',height:r.h+'px'})
    grid.append(m.preview)
    continue
   }
   const origin=boxes.get(el.parentNode)
   shift(el.firstElementChild,box.left+r.x-origin.left-el.rect.x,offset+box.top+r.y-origin.top-el.rect.y)
  }
  offset+=plan.height-box.height
 }
 if(offset)shift(page.querySelector('.bottom'),0,offset)
}
function resizePreview(m){
 // Only animate neighbors that cross slots, never the corner being dragged.
 if(quietMotion.matches)return pack(m.grid,m.result)
 const neighbors=[...m.grid.children].filter(el=>el!==m.t&&el.rect)
 const prev=neighbors.map(el=>el.rect)
 pack(m.grid,m.result)
 neighbors.forEach((el,i)=>{
  const x=prev[i].x-el.rect.x,y=prev[i].y-el.rect.y
  if(Math.abs(x)+Math.abs(y)<.5)return
  const entry=el.firstElementChild
  const value=getComputedStyle(entry).transform
  const matrix=value==='none'?{e:0,f:0}:new DOMMatrixReadOnly(value)
  for(const anim of entry.getAnimations())anim.cancel()
  playMotion(entry,[{transform:'translate('+(x+matrix.e)+'px,'+(y+matrix.f)+'px)'},{transform:'none'}],175)
 })
}

function suppressClick(e){
 return lastDrop&&performance.now()-lastDrop.at<450&&
  Math.hypot(e.clientX-lastDrop.x,e.clientY-lastDrop.y)<8&&e.detail!==0
}
function label(m,text){
 badge.textContent=text
 badge.style.left=clamp(m.x-badge.offsetWidth/2,6,innerWidth-badge.offsetWidth-6)+'px'
 badge.style.top=clamp(m.y-56,6,innerHeight-42)+'px'
}
function resizeRect(m,dx,dy){
 const {gap,row,step,width}=m.metrics,r=m.before
 const pitch=row+gap
 // A short deliberate pull advances one cell, then each full cell adds
 // another step. Keep a dead zone so a shaky click never resizes a tile.
 function span(size,delta,unit,max){
  const base=Math.max(1,Math.round((size+gap)/unit))
  const threshold=Math.min(24,unit*.38)
  const steps=Math.floor((Math.abs(delta)+unit-threshold)/unit)
  return clamp(base+Math.sign(delta)*steps,1,Math.max(1,max))
 }
 const columns=span(r.w,dx,step,Math.floor((width-r.x+gap+.01)/step))
 const rows=span(r.h,dy,pitch,Math.max(Math.ceil((r.h+gap)/pitch),Math.floor((Math.max(280,innerHeight*.84)+gap)/pitch)))
 return {id:m.id,x:r.x,y:r.y,w:columns*step-gap,h:rows*pitch-gap,columns,rows}
}
function begin(e){
 if(e.button!==0||!e.isPrimary||moving||held||pop.open||e.target.closest('.itemMore'))return
 const t=e.target.closest('.tile')
 if(!t||!t.rect)return
 for(const a of page.getAnimations())a.cancel()
 const resize=!!e.target.closest('.tileResize'),grid=t.parentNode
 lastDrop=null;const m=moving={id:t.dataset.id,t,grid,resize,metrics:measured(grid),before:t.rect,pointer:e.pointerId,
  sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,scroll:page.scrollTop,
  button:e.target.closest('button'),touch:e.pointerType==='touch',instant:resize||!!e.target.closest('.folder,.glyph,.spaceGrip')}
 if(m.touch&&!m.instant)m.hold=setTimeout(()=>{m.ready=true;t.classList.add('ready')},230)
 if(resize)e.preventDefault()
}
function activate(m){
 m.active=true
 clearTimeout(m.hold);start=null
 if(m.button.hasPointerCapture(m.pointer)===false)m.button.setPointerCapture(m.pointer)
 document.body.dataset.gesture=m.resize?'size':'move'
 if(m.resize){m.t.classList.add('sizing');return}
 const n=find(m.id)
 if(inFolder()){
  // Use the open directory's direct parent even if the backdrop shows the root.
  const folder=find(current()),parent=folder.parent
  const label=nameOf(parent)
  m.up={type:'up',parent,folder:folder.id,group:folder.group,text:'移到上一级「'+label+'」'}
  const bar=m.bar=page.querySelector('.handle')
  bar.dataset.upLabel='↖  上一级 · '+label
  const b=page.getBoundingClientRect()
  // A maximized window can leave only a few pixels of backdrop to aim for.
  m.tight=Math.max(b.left,b.top,innerWidth-b.right,innerHeight-b.bottom)<55
  if(m.tight)bar.classList.add('upZone')
 }
 m.ghost=document.createElement('div')
 m.ghost.className='dragChip'
 m.ghost.setAttribute('aria-hidden','true')
 m.ghost.innerHTML=itemIcon(n)+'<div><strong>'+esc(n.name)+'</strong><small></small></div>'
 document.body.append(m.ghost)
 m.t.classList.remove('ready')
 m.t.classList.add('source')
 m.shifted=new Set()
 m.preview=document.createElement('div');m.preview.className='dropSpot'
 playMotion(m.ghost,[{scale:'.86',opacity:0},{scale:'1',opacity:1}],145)
}
// Shift a run of equally sized entries through its occupied slots. Empty
// cells remain empty. Mixed-size and cross-group drops use the packing solver.
function shiftSlots(m,t){
 if(t.parentNode!==m.grid)return null
 const movingSpace=m.t.classList.contains('spacer')
 const receivingSpace=t.classList.contains('spacer')
 if(receivingSpace&&!movingSpace)return null
 const ordered=visualOrder(m.grid).filter(el=>!el.classList.contains('spacer')||el===m.t||el===t)
 const start=ordered.indexOf(m.t),end=ordered.indexOf(t)
 if(start<0||end<0||start===end)return null
 const result=new Map(),step=Math.sign(end-start)
 for(let i=start;i!==end;i+=step){
  const el=ordered[i+step],r=el.rect
  if(Math.abs(r.w-m.before.w)>.5||Math.abs(r.h-m.before.h)>.5)return null
  result.set(el,ordered[i].rect)
 }
 return result
}
// Measure from the original tile, never a translated preview. The circle that
// is drawn is exactly the hit area. The final pointer position always wins.
function itemDrop(m,t,group){
 const b=find(t.dataset.id)
 if(b.kind==='spacer'||m.t.classList.contains('spacer')){
  if(m.target?.t===t&&m.target.type==='swap')return m.target
  return {type:'swap',text:b.kind==='spacer'?'与留白换位':'移动留白',group,t,shifts:shiftSlots(m,t)}
 }
 // A folder dragged onto a sibling always creates a new container. A
 // shortcut dragged onto an existing folder still goes directly inside it.
 const accept=b.kind==='folder'&&find(m.id).kind!=='folder'?'enter':'merge'
 const r=t.getBoundingClientRect()
 const radius=Math.min(r.width*.25,r.height*.29,m.touch?23:19)
 const distance=Math.hypot(m.x-r.left-r.width/2,m.y-r.top-r.height/2)
 if(distance<=radius){
  const text=accept==='enter'?'移入「'+b.name+'」':'合并为文件夹'
  return {type:accept,text,group,t,radius}
 }
 if(m.target?.t===t&&m.target.type==='swap')return m.target
 const shifts=shiftSlots(m,t)
 return {type:'swap',text:shifts?.size>1?'调整顺序':'交换位置',group,t,radius,shifts}
}
function markCenter(m,next){
 if(!next?.radius){m.center?.remove();return}
 if(!m.center){
  m.center=document.createElement('span')
  m.center.className='dropCenter'
  m.center.setAttribute('aria-hidden','true')
  m.center.textContent='+'
 }
 const {x,y,w,h}=next.t.rect
 const grid=next.t.parentNode
 if(m.center.parentNode!==grid)grid.append(m.center)
 m.center.classList.toggle('inside',next.type!=='swap')
 Object.assign(m.center.style,{left:(x+w/2)+'px',top:(y+h/2)+'px',width:2*next.radius+'px',height:2*next.radius+'px'})
}
function dragTarget(m){
 const {x,y}=m
 if(m.up){
  const r=page.getBoundingClientRect()
  if(x<r.left||x>=r.right||y<r.top||y>=r.bottom)return m.up
  if(m.tight&&y<=m.bar.getBoundingClientRect().bottom)return m.up
 }
 const hit=document.elementFromPoint(x,y)
 const t=hit?.closest('#page .tile')
 let grid=hit?.closest('#page section')?.querySelector('.grid')
 if(!grid||!hit.closest('.grid')){
  const near=all('#page .grid').find(el=>{
   const b=el.getBoundingClientRect()
   return x>=b.left&&x<=b.right&&y>=b.bottom&&y<=b.bottom+38
  })
  grid=near||grid
 }
 if(!grid||!page.contains(hit))return null
 const group=visibleGroups()[grid.parentNode.dataset.group]
 if(t&&t!==m.t)return itemDrop(m,t,group)
 const g=grid.getBoundingClientRect(),metricsNow=measured(grid),{width,step,gap,row}=metricsNow
 const w=Math.min(m.before.w,width)
 const oldX=g.left+m.before.x,oldY=g.top+m.before.y
 const same=grid===m.grid
 const px=same?x-m.sx+oldX-g.left:x-g.left-w/2
 const py=same?y-m.sy+oldY-g.top+page.scrollTop-m.scroll:y-g.top-m.before.h/2
 const qx=clamp(Math.round(px/step)*step,0,width-w)
 const qy=clamp(Math.round(py/(row+gap))*(row+gap),0,g.height+gap)
 if(same&&Math.abs(m.before.x-qx)<1&&Math.abs(m.before.y-qy)<1)return null
 return {type:'place',text:group+' · 放在这里',group,grid,x:qx,y:qy,w,h:m.before.h}
}
function drawGesture(m){
 if(m.resize){
  const r=resizeRect(m,m.x-m.sx,m.y-m.sy+page.scrollTop-m.scroll)
  if(r.columns!==m.result?.columns||r.rows!==m.result?.rows){
   m.result=r
   resizePreview(m)
  }
  label(m,r.columns+' 列 × '+r.rows+' 行')
 }else{
  const next=dragTarget(m)
  previewDrop(m,next)
  const msg=next?.text||(m.t.classList.contains('spacer')?'移动留白':m.up?'拖出窗口移到上一级':'移到正中心可合并或移入')
  m.ghost.dataset.action=next?.type||''
  if(m.hint!==msg){
   m.hint=msg
   m.ghost.querySelector('small').textContent=msg
  }
  const x=clamp(m.x-m.ghost.offsetWidth/2,6,innerWidth-m.ghost.offsetWidth-6)
  const y=clamp(m.y<85?m.y+35:m.y-(m.touch?119:99),5,innerHeight-m.ghost.offsetHeight-5)
  m.ghost.style.transform='translate3d('+x+'px,'+y+'px,0)'
 }
}
function scrollEdge(m){
 if(moving!==m||!m.active)return
 const b=page.getBoundingClientRect(),old=page.scrollTop
 if(m.target?.type==='up'){m.frame=requestAnimationFrame(()=>scrollEdge(m));return}
 if(m.y>b.bottom-28)page.scrollTop+=9
 else if(m.y<b.top+30)page.scrollTop-=9
 if(old!==page.scrollTop)drawGesture(m)
 m.frame=requestAnimationFrame(()=>scrollEdge(m))
}
function travel(e){
 const m=moving
 if(!m||e.pointerId!==m.pointer)return
 m.x=e.clientX;m.y=e.clientY
 const dx=m.x-m.sx,dy=m.y-m.sy
 if(!m.active){
  if(Math.hypot(dx,dy)<(m.resize?3:5))return
  if(m.touch&&!m.ready&&!m.instant&&Math.abs(dy)>Math.abs(dx))return cancelGesture()
  activate(m)
  if(!m.resize)m.frame=requestAnimationFrame(()=>scrollEdge(m))
 }
 drawGesture(m)
}
function cleanup(m){
 moving=null
 clearTimeout(m.hold);clearTimeout(m.reflow);cancelAnimationFrame(m.frame)
 if(m.ghost)previewDrop(m,null)
 if(m.bar){m.bar.classList.remove('upZone');delete m.bar.dataset.upLabel}
 m.ghost?.remove();m.preview?.remove()
 m.t.classList.remove('ready','source','sizing')
 delete document.body.dataset.gesture
 badge.textContent=''
 if(m.button.hasPointerCapture(m.pointer))m.button.releasePointerCapture(m.pointer)
 if(m.active)lastDrop={x:m.x,y:m.y,at:performance.now()}
}
function cancelGesture(){
 const m=moving;if(!m)return
 const before=m.active&&tileRects()
 cleanup(m)
 if(m.active&&m.resize)arrange()
 settle(m,before)
}
function commitDrop(m){
 const target=m.target
 if(!target)return
 const {type,group,t}=target,other=find(t?.dataset.id),id=m.id
 if(type==='up'){
  const {folder,parent}=target,container=find(folder)
  if(current()!==folder||container?.parent!==parent||find(id)?.parent!==folder)return
  const title=nameOf(parent),blank=find(id).kind==='spacer'
  const saved=change(()=>{
   reparent(id,parent,container.group)
   const prefs=state.prefs[parent]
   for(const d of blank?[device()]:['desktop','phone']){
    const layout=prefs[d],g=layout?.groupByTile?.[folder]
    if(g&&prefs.groups.includes(g))layout.groupByTile[id]=g
   }
  },'已移到「'+title+'」')
  if(!saved)return
  if(parent==='desk')refreshUnder()
  const note=$('#toast')
  const message=document.createElement('span')
  message.className='upMessage'
  message.append(note.firstChild)
  note.prepend(message)
  note.insertAdjacentHTML('beforeend',btn('go','','查看上一级',parent,'','查看'))
  const crumb=page.querySelector('.crumbs [data-v="'+parent+'"]')
  const r=crumb?.getBoundingClientRect(),b=page.getBoundingClientRect()
  const anchor=r&&r.left>=b.left&&r.top>=b.top&&r.right<=b.right?crumb:page.querySelector('.grip')
  tuckIntoFolder(m.token,anchor)
  playMotion(anchor,[{opacity:.5},{opacity:1}],300)
  return
 }
 if(type==='enter'){
  if(pathFor(other.id).some(t=>t.id===id))return toast('不能移入自己的子文件夹')
  return change(()=>{
   m.landed=other.id
   reparent(id,other.id,state.prefs[other.id].groups[0])
  },'已移入 '+other.name)
 }
 if(type==='merge'){
  return change(()=>{
   // A new wrapper gets the target's location and shape. Preserve the
   // original folders and their descendants, including each window's layout.
   const names=new Set(rows().map(n=>n.name))
   let name='新建文件夹',num=2
   while(names.has(name))name='新建文件夹 '+num++
   const f=make('folder',name,'Folder',0,current(),group,'',other.size)
   m.landed=f.id
   state.items.splice(state.items.findIndex(i=>i.id===other.id),0,f)
   state.prefs[f.id]={groups:['收藏']}
   saveSize(f.id,t.rect,measured(t.parentNode))
   for(const k of [id,other.id])reparent(k,f.id,'收藏')
  },'已合并为新文件夹')
 }
 change(()=>{
  const src=find(id)
  const plans=planDrop(m,target)
  if(type==='swap')placeInGroup(other,getGroup(src))
  for(const {slots,met} of plans.values()){
   for(const [el,r] of slots)savePos(el.dataset.id,r.x,r.y,met)
  }
  placeInGroup(src,group)
  editDevice().priority=id
 },'已更新位置')
}
function release(e){
 const m=moving;if(!m||m.pointer!==e.pointerId)return
 if(!m.active)return cleanup(m)
 m.x=e.clientX;m.y=e.clientY;drawGesture(m)
 const target=m.target,before=tileRects()
 if(before&&['enter','merge','up'].includes(target?.type)){
  const icon=m.ghost.firstElementChild,r=icon.getBoundingClientRect()
  m.token={icon,x:r.left+r.width/2,y:r.top+r.height/2}
 }
 cleanup(m)
 m.target=target
 if(m.resize){
  if(Math.abs(m.result.w-m.before.w)+Math.abs(m.result.h-m.before.h)<.01)arrange()
  else change(()=>saveSize(m.id,m.result,m.metrics),'已调整大小')
 }
 else commitDrop(m)
 settle(m,before)
}
page.addEventListener('pointerdown',begin)
window.addEventListener('pointermove',travel)
window.addEventListener('pointerup',release)
for(const evt of ['pointercancel','lostpointercapture'])window.addEventListener(evt,e=>{
 if(e.pointerId===moving?.pointer&&(!moving.active||!moving.button.hasPointerCapture(e.pointerId)))cancelGesture()
})
window.addEventListener('blur',cancelGesture)
window.addEventListener('resize',cancelGesture)
page.addEventListener('touchmove',e=>{
 if((moving?.ready||moving?.active)&&e.cancelable)e.preventDefault()
},{passive:false})
page.addEventListener('contextmenu',e=>{
 const t=e.target.closest('.tile')
 if(t){e.preventDefault();if(!moving?.active&&!moving?.touch)itemMenu(t.dataset.id)}
})
page.addEventListener('dblclick',e=>{
 const t=e.target.closest('.tileResize')?.closest('.tile')
 if(!t)return
 change(()=>{
  const prefs=editDevice(),id=t.dataset.id
  if(prefs.boundsByTile)delete prefs.boundsByTile[id]
  if(prefs.sizes)delete prefs.sizes[id]
 },'已还原大小')
})
page.addEventListener('keydown',e=>{
 const target=e.target.closest('.tileResize')?.closest('.tile')
 if(!target||!e.key.startsWith('Arrow'))return
 e.preventDefault()
 const step=24
 const [x,y]={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowDown:[0,step],ArrowUp:[0,-step]}[e.key]
 const id=target.dataset.id,m=metrics(target.parentNode)
 const r=resizeRect({metrics:m,before:target.rect,id},x,y)
 change(()=>saveSize(id,r,m),'已调整大小')
 page.querySelector('[data-id="'+id+'"] .tileResize')?.focus({preventScroll:true})
})
