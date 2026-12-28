// DOM position is only a preview. The persisted order changes once, on drop.
let gesture=null,blockClick=0
const tiles=el=>[...el.querySelectorAll(':scope > .tile')]
const clearTarget=()=>all('.dropBefore,.dropAfter,.dropInto,.mergeTarget,.overCell,.noFit').forEach(n=>n.classList.remove('dropBefore','dropAfter','dropInto','mergeTarget','overCell','noFit'))
const byId=id=>containers().find(p=>p.id===id)
function commitMove(src,key,to){
 const rows=ordered(src),entry=rows.find(i=>i.id===key)
 if(!entry||!to)return
 const before=snapshot()
 if(to.type==='merge'){
  const target=rows.find(i=>i.id===to.id)
  if(!target||isFolder(target)||isFolder(entry)||entry===target)return
  newSpace(src,[target,entry],to.cell)
  return
 }
 if(to.type==='cell'){
  rememberGrid(src)
  setCell(src,key,to.index)
  alignByPosition(src)
 }else if(to.type==='sort'){
  const visible=rows.filter(i=>to.ids.includes(i.id))
  const a=visible.indexOf(entry),b=visible.findIndex(i=>i.id===to.id)
  if(a<0||b<0||a===b)return
  visible.splice(a,1);visible.splice(b,0,entry)
  let k=0
  const updated=rows.map(i=>to.ids.includes(i.id)?visible[k++]:i);saveOrder(src,updated);realign(src,updated)
 }else if(to.type==='move'){
  const dest=byId(to.id)
  if(!canMoveInto(entry,dest)||dest===src)return
  const next=ordered(dest);rememberGrid(src);forgetCell(src,key)
  saveOrder(src,rows.filter(i=>i!==entry))
  saveOrder(dest,[...next,entry])
 }else if(to.type==='group'&&!isFolder(entry)){
  if(to.id==='$pinned'){if(entry.star)return;entry.star=true;saveOrder(src,[entry,...rows.filter(i=>i!==entry)])}
  else if(to.id&&to.id!==groupName(entry))entry.group=to.id
  else return
 }else return
 save();undoMove=before
 refreshBoard();hero()
 toast(to.type==='move'?'已移至「'+byId(to.id).name+'」':to.type==='group'?'已调整分组':'已调整顺序')
}
function undoBoard(){
 if(!undoMove)return
 Object.assign(db,undoMove);undoMove=null
 if(office.open&&!spaceBy(activeSpace))office.close()
 save();refreshBoard();hero();toast('已撤销移动')
}
function openTile(id){if(spaceBy(id))spaceEditor(spaceBy(id));else edit(id)}
function dropPosition(g){
 clearTarget()
 const el=document.elementFromPoint(g.x,g.y)
 if(!el)return null
 const folder=spaceBy(g.key)
 const pageTab=el.closest('#bar [data-act=page],.returnZone')
 if(g.isTab){
  if(!pageTab||pageTab===g.tile)return null
  const order=db.pages.map(p=>p.id),from=order.indexOf(g.key),to=order.indexOf(pageTab.dataset.v)
  pageTab.classList.add(from<to?'dropAfter':'dropBefore')
  return {type:'tab',from,to}
 }
 if(pageTab){
  const id=pageTab.dataset.return||pageTab.dataset.v
  if(id===g.owner.id||(folder&&!canMoveInto(folder,byId(id))))return null
  pageTab.classList.add('dropInto')
  return {type:'move',id}
 }
 const group=el.closest('[data-act=officeFilter],[data-act=filter]')
 if(group&&group.dataset.v&&!folder){
  group.classList.add('dropInto')
  return {type:'group',id:group.dataset.v}
 }
 const board=el.closest('.board')
 if(board!==g.board)return null
 const empty=el.closest('.emptySlot')
 if(empty){
  const index=+empty.dataset.cell
  if(!canPlace(g,index)){empty.classList.add('noFit');return {type:'invalid'}}
  const region=coverCells(index,...cellSpan(g.tile),+board.dataset.cols)
  board.querySelectorAll('.emptySlot').forEach(slot=>{if(region.includes(+slot.dataset.cell))slot.classList.add('overCell')})
  return {type:'cell',index}
 }
 const list=tiles(board),a=list.indexOf(g.tile),target=el.closest('.tile')
 if(!target||target===g.tile)return null
 const b=list.indexOf(target),id=target.dataset.tile,r=target.getBoundingClientRect()
 const central=g.x>r.left+r.width*.2&&g.x<r.right-r.width*.2&&g.y>r.top+r.height*.08&&g.y<r.bottom-r.height*.13
 if(central&&spaceBy(id)&&(!folder||canMoveInto(folder,spaceBy(id)))){
  target.classList.add('dropInto')
  return {type:'move',id}
 }
 if(central&&!spaceBy(id)&&!folder&&!board.classList.contains('boardList')){
  target.classList.add('mergeTarget')
  return {type:'merge',id,cell:target.dataset.cell==null?null:+target.dataset.cell}
 }
 target.classList.add(a<b?'dropAfter':'dropBefore')
 return {type:'sort',id,ids:list.map(t=>t.dataset.tile)}
}
function startMove(g){
 if(g!==gesture||g.started)return
 g.started=true
 const r=g.tile.getBoundingClientRect()
 g.offsetX=g.startX-r.left;g.offsetY=g.startY-r.top
 const ghost=g.ghost=document.createElement('div')
 ghost.className=g.isTab?'board dragGhost tabGhost':g.board.className+' dragGhost'
 ghost.setAttribute('aria-hidden','true')
 ghost.style.width=r.width+'px';ghost.style.height=r.height+'px'
 ghost.append(g.tile.cloneNode(true))
 const host=office.open?office:document.body
 host.append(ghost)
 g.label=document.createElement('div');g.label.className='dragLabel';host.append(g.label)
 g.tile.classList.add('is-dragging')
 host.classList.add('dragActive')
 try{g.tile.setPointerCapture(g.id)}catch{}
 updateMove(g)
 function scroll(){
  if(gesture!==g)return
  const container=office.open?$('#office .g'):window
  const rect=office.open?container.getBoundingClientRect():{top:$('#bar').getBoundingClientRect().bottom,bottom:innerHeight}
  const delta=g.y<=rect.top+28?-10:g.y>=rect.bottom-28?10:0
  const target=document.elementFromPoint(g.x,g.y)
  if(delta&&!target?.closest('.returnZone,.tabs,.filters')){
   const y=container===window?scrollY:container.scrollTop
   container.scrollBy({top:delta,behavior:'instant'})
   if(y!==(container===window?scrollY:container.scrollTop))dropPosition(g)
  }
  g.frame=requestAnimationFrame(scroll)
 }
 g.frame=requestAnimationFrame(scroll)
}
function updateMove(g){
 g.ghost.style.transform='translate3d('+(g.x-g.offsetX)+'px,'+(g.y-g.offsetY)+'px,0) scale(1.035) rotate(-2deg)'
 const info=dropPosition(g)
 const names={tab:'调整页面顺序',cell:'移到空格',sort:'调整顺序',merge:'松开新建空间',move:'移入「'+(byId(info?.id)?.name||'')+'」',group:'更换分组',invalid:'空位不足'}
 g.label.hidden=!info
 if(info){
  g.label.textContent=names[info.type]
  g.label.style.left=Math.max(8,Math.min(innerWidth-g.label.offsetWidth-8,g.x-g.label.offsetWidth/2))+'px'
  g.label.style.top=(g.y<100?g.y+56:g.y-83)+'px'
 }
}
function finishMove(cancel){
 const g=gesture
 if(!g)return
 gesture=null;clearTimeout(g.delay);cancelAnimationFrame(g.frame)
 if(!g.started)return
 const target=cancel?null:dropPosition(g)
 clearTarget()
 blockClick=performance.now()+330
 g.ghost.remove();g.label.remove()
 g.tile.classList.remove('is-dragging')
 document.body.classList.remove('dragActive');office.classList.remove('dragActive')
 if(g.tile.hasPointerCapture(g.id))g.tile.releasePointerCapture(g.id)
 if(target?.type==='tab'){
  const before=snapshot()
  db.pages.splice(target.to,0,db.pages.splice(target.from,1)[0])
  save();undoMove=before;refreshBoard();toast('页面顺序已保存')
 }else if(target?.type==='invalid'){toast('请留出足够的连续空格');if(g.held)refreshBoard()}
 else if(target)commitMove(g.owner,g.key,target)
 else if(g.held)refreshBoard()
}
document.addEventListener('contextmenu',e=>{
 const tile=e.target.closest('.tile')
 if(!tile||mod.open)return
 e.preventDefault()
 if(gesture?.touch||gesture?.started||performance.now()<blockClick)return
 openTile(tile.dataset.tile)
})
document.addEventListener('pointerdown',e=>{
 if(!gesture)blockClick=0
 if(gesture||mod.open||e.button!==0||!e.isPrimary||e.target.closest('.tileTools,.sizeBtn'))return
 const tab=e.target.closest('#bar [data-act=page]')
 const tile=tab||e.target.closest('.tile'),board=tab?$('#bar'):tile?.closest('.board')
 if(!board||board.classList.contains('searching'))return
 const owner=tab?page():byId(board.dataset.owner),touch=e.pointerType!=='mouse'
 const g=gesture={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,tile,board,key:tab?tab.dataset.v:tile.dataset.tile,owner,touch,isTab:!!tab}
 if(touch&&organizing!==owner.id){
  g.delay=setTimeout(()=>{
   if(gesture!==g)return
   g.held=true;organizing=owner.id;board.classList.add('is-editing')
   startMove(g)
  },380)
 }
})
document.addEventListener('touchmove',e=>{if(gesture?.started&&e.cancelable)e.preventDefault()},{passive:false})
document.addEventListener('pointermove',e=>{
 const g=gesture
 if(!g||g.id!==e.pointerId)return
 g.x=e.clientX;g.y=e.clientY
 if(!g.started&&Math.hypot(g.x-g.startX,g.y-g.startY)>6){
  if(g.touch&&organizing!==g.owner.id){finishMove(true);return}
  startMove(g)
 }
 if(g.started){e.preventDefault();updateMove(g)}
})
document.addEventListener('pointerup',e=>{
 if(gesture?.id!==e.pointerId)return
 gesture.x=e.clientX;gesture.y=e.clientY;finishMove(false)
})
document.addEventListener('pointercancel',e=>{if(gesture?.id===e.pointerId)finishMove(true)})
window.addEventListener('blur',()=>finishMove(true))
document.addEventListener('click',e=>{
 if(e.detail&&performance.now()<blockClick){
  blockClick=0;e.preventDefault();e.stopImmediatePropagation();return
 }
 const tile=e.target.closest('.tile')
 if(!tile||mod.open||e.target.closest('.tileTools,.sizeBtn'))return
 if(tile.closest('.is-editing')){
  e.preventDefault();e.stopImmediatePropagation();openTile(tile.dataset.tile)
 }
},true)
document.addEventListener('keydown',e=>{
 if(mod.open||e.isComposing||e.target.matches('input,textarea,select'))return
 if(e.key==='Escape'&&(gesture?.started||organizing)){
  e.preventDefault();e.stopImmediatePropagation()
  if(gesture?.started)finishMove(true)
  else{organizing='';refreshBoard()}
  return
 }
 const tile=e.target.closest('.board:not(.searching) .tile')
 if(tile&&e.altKey&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault()
  const board=tile.closest('.board'),ids=tiles(board).map(t=>t.dataset.tile),id=tile.dataset.tile
  const dir=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1
  commitMove(byId(board.dataset.owner),id,{type:'sort',id:ids[ids.indexOf(id)+dir],ids})
  document.querySelector('.board [data-tile="'+id+'"] .launch')?.focus()
 }
},true)
