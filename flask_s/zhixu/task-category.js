// A category is stored only on the root. The badge and the drop targets use
// the same palette on the cover and in every task view.
const TaskCategory=(()=>{
 const palette=['#278568','#4676bd','#b56b29','#9460ae','#bb5265','#24828c','#78862b','#7365c3']
 function color(name){
  if(!name)return '#697888'
  const i=db.todo.lists.indexOf(name)
  return palette[i]||'hsl('+Math.round(i*137.508%360)+' 48% 48%)'
 }
 function badge(name){
  return '<span class="categoryBadge" style="--category:'+color(name)+'"><b>'+esc(Todos.categoryName(name))+'</b></span>'
 }
 const tip=name=>Todos.categoryName(name)+' · 点击或拖动切换分类'
 function button(name,t){
  return '<button type="button" class="tdTag" data-category-task="'+esc(t.id)+'" title="'+esc(tip(name))+'" aria-label="'+esc(t.title+'，'+tip(name))+'">'+badge(name)+'</button>'
 }
 function paint(el,name,t){
  el.dataset.categoryTask=t.id
  el.title=tip(name)
  el.setAttribute('aria-label',t.title+'，'+tip(name))
  el.innerHTML=badge(name)
 }
 function selection(el){
  const board=db.todo,byId=new Map(board.todos.map(t=>[t.id,t]))
  const task=byId.get(el.dataset.categoryTask)
  if(!task)return
  let root=task
  for(let i=0;root?.parent&&i<8;i++)root=byId.get(root.parent)
  if(!root||root.parent)return
  return {board,task,root,names:['',...board.lists],from:root.bucket||'',home:!!el.closest('#focusRows')}
 }
 function choices(s){
  const hidden=new Set(s.board.homeHidden)
  return s.names.map((name,i)=>'<button type="button" data-category-index="'+i+'" aria-pressed="'+(s.from===name)+'">'+
   badge(name)+(name&&hidden.has(name)&&$('#study')?'<small>首页隐藏</small>':'')+'</button>').join('')
 }
 function move(s,index){
  const name=s.names[index],{board,root,task}=s
  if(name===undefined||name===s.from)return
  const apply=()=>{
   if(db.todo!==board||!board.todos.includes(root)||root.parent||(root.bucket||'')!==s.from||
      (name&&!board.lists.includes(name)))return toast('待办已更新，请重新选择')
   const hidden=name&&board.homeHidden?.includes(name)&&$('#study')
   const leaving=s.home&&!Todos.inDay(task,name,Todos.today())
   const message='已移至「'+Todos.categoryName(name)+'」'+(hidden?'，该分类在首页隐藏':leaving?'，未设日期，可在待办页查看':'')
   if(Todos.changeCategory)Todos.changeCategory(root,name,message)
   else{
    if(name)root.bucket=name
    else delete root.bucket
    toast(save()?message:'本机保存失败，请保持页面打开')
   }
  }
  if(task!==root){
   show('切换整组分类','<p class="tdSubject">子任务跟随上级。「'+esc(root.title)+'」和全部子任务将一起移至「'+esc(Todos.categoryName(name))+'」。</p>',()=>{closeD();apply()},'移动整组')
  }else apply()
 }
 function choose(el){
  const s=selection(el)
  if(!s)return
  show('切换分类','<div class="categoryPicker"><strong>'+esc(s.task.title)+'</strong><div class="categoryTargets">'+choices(s)+'</div>'+
   (s.names.length===1?'<small>在待办页点「＋ 分类」添加其他分类。</small>':'')+'</div>')
  mod.querySelector('.categoryTargets').onclick=e=>{
   const item=e.target.closest('[data-category-index]')
   if(!item)return
   closeD();move(s,item.dataset.categoryIndex)
  }
 }
 let drag=null,suppressDrop=false
 function startDrag(d){
  const tray=document.createElement('div')
  tray.className='categoryTray'
  tray.innerHTML='<strong>拖到分类后松开</strong><div class="categoryTargets">'+choices(d)+'</div>'
  document.body.append(tray)
  const rect=d.el.getBoundingClientRect()
  const above=rect.top>innerHeight-rect.bottom
  const room=(above?rect.top:innerHeight-rect.bottom)-24
  tray.style.maxHeight=Math.max(80,room)+'px'
  tray.style.left=Math.max(8,Math.min(rect.right-tray.offsetWidth+24,innerWidth-tray.offsetWidth-8))+'px'
  tray.style.top=(above?rect.top-tray.offsetHeight-10:rect.bottom+10)+'px'
  const ghost=document.createElement('div')
  ghost.className='categoryGhost'
  ghost.textContent=d.task.title
  document.body.append(ghost)
  d.el.classList.add('movingCategory')
  d.tray=tray;d.ghost=ghost
 }
 function target(d,e){
  const item=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-category-index]')
  return item&&d.tray.contains(item)?item:null
 }
 function finish(e){
  const d=drag
  if(!d||(e.pointerId!=null&&e.pointerId!==d.id))return
  drag=null
  const item=d.tray&&e.type==='pointerup'&&target(d,e)
  d.el.classList.remove('movingCategory')
  d.tray?.remove();d.ghost?.remove()
  if(d.el.hasPointerCapture(d.id))d.el.releasePointerCapture(d.id)
  // Touch browsers send a click after pointerup. A tap should open the
  // picker only on that click, and dropping must not click through the tray.
  suppressDrop=!!d.tray||e.type!=='pointerup'
  if(item)move(d,item.dataset.categoryIndex)
 }
 document.addEventListener('pointerdown',e=>{
  suppressDrop=false
  const el=e.target.closest('.tdTag')
  if(!el||!e.isPrimary||e.button!==0||drag)return
  const s=selection(el)
  if(!s)return
  e.preventDefault()
  el.setPointerCapture(e.pointerId)
  drag={...s,el,id:e.pointerId,x:e.clientX,y:e.clientY}
 })
 document.addEventListener('pointermove',e=>{
  const d=drag
  if(!d||d.id!==e.pointerId)return
  if(!d.tray){
   if(Math.hypot(d.x-e.clientX,d.y-e.clientY)<5)return
   startDrag(d)
  }
  d.ghost.style.transform='translate('+Math.max(4,Math.min(innerWidth-d.ghost.offsetWidth-4,e.clientX+14))+'px,'+(e.clientY+14)+'px)'
  const area=d.tray.querySelector('.categoryTargets'),rect=area.getBoundingClientRect()
  if(e.clientX>rect.left&&e.clientX<rect.right&&e.clientY>=rect.top&&e.clientY<=rect.bottom){
   if(e.clientY<rect.top+16)area.scrollTop-=10
   if(e.clientY>rect.bottom-16)area.scrollTop+=10
  }
  const active=target(d,e)
  if(active!==d.over){
   d.over?.classList.remove('categoryOver')
   active?.classList.add('categoryOver')
   d.over=active
  }
 })
 for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,finish)
 window.addEventListener('blur',finish)
 document.addEventListener('click',e=>{
  if(suppressDrop&&e.detail>0){
   suppressDrop=false;e.preventDefault();e.stopImmediatePropagation();return
  }
  const el=e.target.closest('.tdTag')
  if(el)choose(el)
 },true)
 function addShortcut(form){
  form.classList.add('tdAddForm')
  const submit=form.querySelector('[type=submit]')
  submit.setAttribute('aria-keyshortcuts','Control+Enter')
  submit.insertAdjacentHTML('beforeend','<kbd>Ctrl + Enter</kbd>')
 }
 document.addEventListener('keydown',e=>{
  if(drag&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish(e);return}
  if(e.isComposing||e.keyCode===229||e.key!=='Enter'||e.altKey||e.shiftKey||e.metaKey||e.defaultPrevented)return
  const form=e.target.closest('form.tdAddForm,form.tdQuick,form.tdEditor')
  if(form){
   if(e.ctrlKey){
    e.preventDefault()
    if(!e.repeat&&!mod.dataset.uploading)form.requestSubmit()
   }else if(e.target.matches('[name=title]'))e.preventDefault()
   return
  }
  if(!e.ctrlKey||e.repeat||drag||document.querySelector('dialog[open]')||HomeCanvas.editing||
     e.target.closest('textarea,input,select,[contenteditable=true],#nb'))return
  if(document.body.classList.contains('floatStudy')&&$('#work').getBoundingClientRect().top>innerHeight*.5){
   e.preventDefault();Study.quickAdd()
  }else if(Todos.active()&&$('#work').getBoundingClientRect().top<=innerHeight*.5){
   e.preventDefault();Todos.create()
  }
 },true)
 return {badge,button,paint,addShortcut,busy:()=>!!drag}
})()
