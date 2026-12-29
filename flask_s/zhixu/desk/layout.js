function getGroup(n){
 const placed=config().groupByTile?.[n.id]
 return placed&&pref().groups.includes(placed)?placed:n.group
}
function placeInGroup(n,group){
 const layout=editDevice()
 if(n.group!==group)(layout.groupByTile??={})[n.id]=group
 else if(layout.groupByTile)delete layout.groupByTile[n.id]
}
function visibleGroups(){
 const groups=pref().groups,order=config().groupOrder||[]
 return [...new Set([...order.filter(g=>groups.includes(g)),...groups])]
}
const getSize=n=>config().sizes?.[n.id]||n.size
function cell(n){
 if(n.kind==='spacer')return spacerCell(n)
 const name=esc(n.name),arrow=n.kind==='folder'?'ChevronRight':n.kind==='note'?'SquarePen':'ArrowUpRight'
 return '<div class="tile" data-id="'+n.id+'">'+
  '<button type="button" class="entry" data-a="open" data-v="'+n.id+'" title="'+esc(n.name+' · '+subtitle(n))+'">'+itemIcon(n)+'<span class="info"><strong>'+name+'</strong><small>'+esc(subtitle(n))+'</small></span>'+ico(arrow,15)+'</button>'+
  btn('itemMenu','Ellipsis','管理 '+n.name,n.id,'itemMore')+
  '<button type="button" class="tileResize" title="拖动调整大小，双击恢复默认" aria-label="拖动调整 '+name+' 的大小" data-a="resize"></button></div>'
}
function grid(group,idx){
 const cfg=config(),order=cfg.order||[],closed=cfg.fold?.includes(group)&&!(peek?.parent===current()&&peek.group===group)
 const nodes=rows().filter(n=>getGroup(n)===group)
 const rank=id=>order.includes(id)?order.indexOf(id):Infinity
 nodes.sort((a,b)=>rank(a.id)-rank(b.id))
 const count=nodes.filter(n=>n.kind!=='spacer').length
 const reveal=count<nodes.length&&!closed?btn('showSpaces','Eye','显示占位边界',idx,'spaceToggle'):''
 const title='<div class="group-title">'+btn('fold',closed?'ChevronRight':'ChevronDown',group,idx,'',group)+'<small>'+count+'</small>'+reveal+'<i></i>'+
  (idx?btn('groupUp','ArrowUp','分组上移',idx,'groupOption'):'')+
  btn('groupEdit','Ellipsis','管理分组',idx,'groupOption')+btn('add','Plus','添加到'+group,idx)+'</div>'
 const empty=btn('add','Plus','添加内容',idx,'addRow','添加')
 return '<section data-group="'+idx+'">'+title+(closed?'':'<div class="grid mix">'+(nodes.map(cell).join('')||empty)+'</div>')+'</section>'
}
function gridArea(){return '<div class="groups">'+visibleGroups().map(grid).join('')+'</div>'}
function metrics(grid){
 const s=getComputedStyle(grid),gap=parseFloat(s.getPropertyValue('--gap')),row=parseFloat(s.getPropertyValue('--row'))
 const cols=inFolder()||phone.matches?4:8
 return {gap,row,cols,width:grid.clientWidth,step:(grid.clientWidth+gap)/cols}
}
// Read old pixel layouts unchanged. New manual sizes use whole columns and
// rows. Keep the fraction/height fallbacks for older clients and other grids.
const measured=grid=>grid.packedMetrics||metrics(grid)
function sizeFor(n,m){
 const {width,step,gap,cols,row}=m,custom=config().boundsByTile?.[n.id]
 const size=getSize(n)||'bar'
 const span=size==='icon'?1:size==='wide'?cols:size==='square'?2:cols/2
 const manual=Number.isInteger(custom?.rows)&&custom.rows>0&&custom.rows<=1024
 const units=manual?clamp(Math.round(custom.fraction*cols),1,cols):custom?custom.fraction*cols:span
 const w=clamp(units*step-gap,Math.min(48,step-gap),width)
 const square=custom?custom.square:size==='square'
 const h=square?w:manual?custom.rows*(row+gap)-gap:custom?.height??(size==='box'?row*2+gap:row)
 return {w,h}
}
function positionFor(el,m){
 const id=el.dataset.id,cfg=config(),pos=cfg.xy?.[id],legacy=cfg.slots?.[id]
 if(pos)return {x:pos.fraction*(m.width+m.gap),y:Number.isInteger(pos.rowIndex)&&pos.rowIndex>=0&&pos.rowIndex<=40000?pos.rowIndex*(m.row+m.gap):pos.top}
 if(Number.isFinite(legacy))return {x:(legacy%m.cols)*m.step,y:Math.floor(legacy/m.cols)*(m.row+m.gap)}
 return null
}
function savePos(id,x,y,m){
 const p=editDevice()
 const rowIndex=Math.round(y/(m.row+m.gap))
 const pos={fraction:x/(m.width+m.gap),top:y}
 if(Math.abs(rowIndex*(m.row+m.gap)-y)<.01)pos.rowIndex=rowIndex
 ;(p.xy??={})[id]=pos
 if(p.slots)delete p.slots[id]
}
function saveSize(id,r,m){
 const p=editDevice()
 const box={fraction:(r.w+m.gap)/(m.width+m.gap),height:r.h,square:!r.rows&&Math.abs(r.w-r.h)<.5}
 if(r.rows)box.rows=r.rows
 ;(p.boundsByTile??={})[id]=box
 savePos(id,r.x,r.y,m)
 p.priority=id
}
// Start from the requested slot. Pack displaced neighbors into the next
// available rectangle, preserving intentional gaps and never overlapping.
function findRoom(dim,want,taken,m,exactOnly=false){
 const {w,h}=dim,g=m.gap,eps=.4
 const start=want?{x:Math.min(want.x,m.width-w),y:want.y}:{x:0,y:0}
 const box=(x,y)=>({x,y,w,h})
 const fits=(x,y)=>!taken.some(b=>x<b.x+b.w+g-eps&&x+w+g>b.x+eps&&y<b.y+b.h+g-eps&&y+h+g>b.y+eps)
 if(fits(start.x,start.y))return box(start.x,start.y)
 if(exactOnly)return null
 const ys=[...new Set([0,...taken.map(b=>b.y+b.h+g)])].sort((a,b)=>a-b)
 for(const y of ys){
  const near=taken.filter(b=>y<b.y+b.h+g-eps&&y+h+g>b.y+eps).sort((a,b)=>a.x-b.x)
  let x=0
  for(const b of near){
   if(x+w+g<=b.x+eps)break
   x=Math.max(x,b.x+b.w+g)
  }
  if(x+w<=m.width+eps)return box(x,y)
 }
 return box(0,ys.at(-1))
}
function place(el,r){
 const {x,y,w,h}=r
 el.rect=r
 Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
 const style=w<131&&h<120?'icon':h>=106&&w<1.5*h?'square':h>=125?'box':'bar'
 for(const k of ['icon','square','bar','box'])el.classList.toggle(k,k===style)
 el.classList.toggle('compact',w<205)
 el.classList.toggle('short',h<72)
 el.style.setProperty('--glyph',Math.round(Math.min(44,Math.max(26,h-26),w*.60))+'px')
 el.querySelector('.entry').classList.toggle('strip',style!=='icon')
}
function pack(grid,live=null){
 const m=live?measured(grid):metrics(grid)
 if(!m.width)return
 grid.packedMetrics=m
 grid.style.setProperty('--columnStep',m.step+'px')
 const taken=[],nodes=Array.from(grid.querySelectorAll(':scope > .tile'))
 if(!nodes.length)return
 const preferred=live?.id||config().priority
 const rank=el=>el.dataset.id===preferred?-1:positionFor(el,m)?0:1
 nodes.sort((a,b)=>rank(a)-rank(b))
 for(const el of nodes){
  const id=el.dataset.id
  const r=live&&id===live.id?live:findRoom(sizeFor(find(id),m),positionFor(el,m),taken,m)
  taken.push(r);place(el,r)
 }
 grid.style.height=Math.ceil(Math.max(...taken.map(r=>r.y+r.h)))+'px'
}
function arrange(){
 for(const grid of page.querySelectorAll('.grid.mix'))pack(grid)
}
function reorder(id,target){
 const a=page.querySelector('[data-id="'+id+'"]'),b=page.querySelector('[data-id="'+target+'"]')
 if(!a||!b)return
 const m=metrics(a.parentNode)
 for(const el of a.parentNode.querySelectorAll('.tile')){
  const {x,y}=el===a?b.rect:el===b?a.rect:el.rect
  savePos(el.dataset.id,x,y,m)
 }
 editDevice().priority=id
}
function clock(){
 const t=bridge.clock()
 const stamp=page.querySelector('.seasonStamp')
 if(stamp){
  stamp.firstElementChild.textContent=t.term
  stamp.lastElementChild.textContent=t.civilLunar
 }
 for(const el of page.querySelectorAll('.tile[data-id]')){
  const n=find(el.dataset.id)
  if(n?.kind==='widget')el.querySelector('small').textContent=widgetText(n,t)
 }
}
function tools(){
 const undo=past.length?btn('undo','Undo2','撤销上一步'):''
 const redo=future.length?btn('redo','Undo2','重做上一步'):''
 const searchButton='<button type="button" class="searchTrigger" data-a="search" title="搜索所有层级  /" aria-label="搜索所有层级">'+ico('Search',17)+'<span>搜索快捷访问</span><kbd>/</kbd></button>'
 const season=inFolder()?'':'<div class="seasonStamp"><b></b><span></span></div>'
 return season+'<div class="tools">'+undo+redo+searchButton+btn('appearance','SlidersHorizontal','外观')+btn('add','Plus','添加','','primary','添加')+'</div>'
}
