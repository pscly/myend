// Spacers belong to a device's layout, never to the shared bookmark tree.
function spacer(id){
 const spec=state.prefs[current()]?.[device()]?.spacers?.[id]
 if(!/^blank_[a-f0-9-]{12}$/.test(id)||!spec)return
 return {id,kind:'spacer',name:'空白占位',icon:'Move',color:0,parent:current(),
  group:pref().groups.includes(spec.group)?spec.group:pref().groups[0],size:spec.size}
}
function spacerRows(){
 return Object.keys(config().spacers||{}).map(spacer).filter(Boolean)
}
function spacerCell(n){
 return '<div class="tile spacer" data-id="'+n.id+'">'+
  '<button type="button" class="entry" data-a="itemMenu" data-v="'+n.id+'" aria-label="管理空白占位">'+
  '<span class="spaceGrip">'+ico('GripVertical',17)+'<span>留白</span></span></button>'+
  '<button type="button" class="tileResize" data-a="resize" aria-label="调整留白大小" title="拖动调整留白，双击恢复"></button></div>'
}
function toggleSpacers(button){
 const section=button.closest('section')
 const visible=section.classList.toggle('revealSpaces')
 button.setAttribute('aria-pressed',visible)
 button.title=visible?'隐藏占位边界':'显示占位边界'
 button.setAttribute('aria-label',button.title)
}
function revealSpacer(id){
 const tile=page.querySelector('.spacer[data-id="'+id+'"]')
 if(!tile)return
 tile.classList.add('newSpace')
 const r=tile.getBoundingClientRect(),b=page.getBoundingClientRect()
 if(r.bottom>b.bottom-12||r.top<b.top+60)page.scrollTop+=r.top+r.height/2-b.top-b.height/2
 setTimeout(()=>tile.classList.remove('newSpace'),3500)
}
const visualOrder=grid=>[...grid.querySelectorAll('.tile')].sort((a,b)=>a.rect.y-b.rect.y||a.rect.x-b.rect.x)
function addSpacer(group,size,beforeId){
 const id='blank_'+uid(),before=beforeId&&page.querySelector('.tile[data-id="'+beforeId+'"]')
 const saved=change(()=>{
  const layout=editDevice()
  if(layout.fold)layout.fold=layout.fold.filter(g=>g!==group)
  ;(layout.spacers??={})[id]={group,size}
  if(!before){
   // Reserve a real slot so later additions cannot fill this space.
   const index=visibleGroups().indexOf(group)
   const grid=page.querySelector('section[data-group="'+index+'"] .grid')
   if(grid){
    const met=measured(grid),tiles=visualOrder(grid)
    const r=findRoom(sizeFor(spacer(id),met),null,tiles.map(el=>el.rect),met)
    for(const el of tiles)savePos(el.dataset.id,el.rect.x,el.rect.y,met)
    savePos(id,r.x,r.y,met)
   }
   return
  }
  // Insert into the existing run. A uniform row wraps to its next line.
  const grid=before.parentNode,met=measured(grid),rect=before.rect
  const order=visualOrder(grid),taken=order.map(t=>t.rect)
  const later=order.slice(order.indexOf(before))
  for(const el of order)savePos(el.dataset.id,el.rect.x,el.rect.y,met)
  saveSize(id,rect,met)
  let carry=before
  for(const tile of later.slice(1)){
   const r=tile.rect
   if(tile.classList.contains('spacer'))continue
   if(Math.abs(r.w-rect.w)>.5||Math.abs(r.h-rect.h)>.5)break
   savePos(carry.dataset.id,r.x,r.y,met)
   carry=tile
  }
  const last=carry.rect,x=last.x+last.w+met.gap
  const next=x+last.w<=met.width+.4?{x,y:last.y}:{x:0,y:last.y+last.h+met.gap}
  const end=findRoom(rect,next,taken,met,true)||findRoom(rect,{x:0,y:Math.max(...taken.map(r=>r.y+r.h))+met.gap},taken,met)
  savePos(carry.dataset.id,end.x,end.y,met)
 },'已添加留白，拖动可调整位置')
 if(saved)revealSpacer(id)
}
function removeSpacer(id){
 const tile=page.querySelector('.spacer[data-id="'+id+'"]')
 if(!tile)return
 const grid=tile.parentNode,met=measured(grid),order=visualOrder(grid)
 change(()=>{
  // Close the vacated slot without disturbing other intentional gaps.
  let vacancy=tile.rect
  for(const el of order.slice(order.indexOf(tile)+1)){
   const r=el.rect
   if(el.classList.contains('spacer')||Math.abs(r.w-vacancy.w)>.5||Math.abs(r.h-vacancy.h)>.5)break
   savePos(el.dataset.id,vacancy.x,vacancy.y,met)
   vacancy=r
  }
  delete editDevice().spacers[id]
  forget(id)
 },'已移除留白')
}
function spacerForm(tabs,groups,group){
 const first=rows().find(n=>getGroup(n)===group&&n.kind!=='spacer')
 const normal=first&&getSize(first)==='bar'?'bar':'icon'
 const where=phone.matches?'手机':'电脑'
 const choices=[['icon','一格'],['bar','半行'],['wide','整行']]
 show('添加快捷访问',tabs+'<p class="tip">留出一块空白，平时只显示背景。拖动可换位置，右下角按格缩放。仅影响'+where+'布局。</p>'+
  field('所在分组',options('group',groups.map(g=>[g,g]),group))+
  '<div class="spaceChoices">'+choices.map(([key,name])=>'<label><input type="radio" name="size" value="'+key+'" '+(key===normal?'checked':'')+'><i></i>'+name+'</label>').join('')+'</div>',
  v=>addSpacer(v.group,v.size),'添加留白')
 pop.querySelector('[name=size]:checked').focus({preventScroll:true})
}
function fillSpace(id,newId){
 const layout=editDevice(),el=page.querySelector('.spacer[data-id="'+id+'"]')
 const met=measured(el.parentNode)
 savePos(newId,el.rect.x,el.rect.y,met)
 if(layout.boundsByTile?.[id])layout.boundsByTile[newId]=layout.boundsByTile[id]
 layout.priority=newId
 delete layout.spacers[id]
 forget(id)
}
