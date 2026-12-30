// Pages and spaces own shortcuts. A space is referenced by parentId, never copied into another collection.
let activeSpace='',proposedCell=null
const spaces=()=>[db.company,...(db.spaces||[])].filter(Boolean)
const spaceBy=id=>spaces().find(s=>s.id===id)
const currentSpace=()=>spaceBy(activeSpace)||spaces()[0]
const children=p=>spaces().filter(s=>s.parentId===p.id)
const spaceCount=s=>s.items.length+children(s).length
function containers(){return [...db.pages,...spaces()]}
function initSpaces(){
 Todos.prepare(db)
 db.spaces??=[]
 if(db.company&&!db.company.parentId)Object.assign(db.company,{parentId:homePage().id,slot:0})
 activeSpace='';proposedCell=null
}
function snapshot(){return structuredClone({pages:db.pages,company:db.company,spaces:db.spaces})}
function ordered(p){
 const result=p.items.filter(i=>i.kind!=='almanac')
 const folders=children(p).sort((a,b)=>a.slot-b.slot)
 for(const folder of folders)result.splice(Math.min(result.length,folder.slot??result.length),0,folder)
 return result
}
function saveOrder(p,items){
 items.forEach((i,n)=>{if(isFolder(i)){i.slot=n;i.parentId=p.id}})
 p.items=[...p.items.filter(i=>i.kind==='almanac'),...items.filter(i=>!isFolder(i))]
}
function parentOf(folder){return byId(folder.parentId)||homePage()}
function canMoveInto(item,dest){
 if(!dest||isMixed(dest))return false
 if(!isFolder(item))return true
 for(let ancestor=dest;ancestor;ancestor=byId(ancestor.parentId))if(ancestor.id===item.id)return false
 return true
}
function enterSpace(id,query=''){
 const space=spaceBy(id)
 if(!space)return
 activeSpace=id
 openOffice(query,id)
}
function newSpace(parent=boardOwner(),members=[],cell=null){
 const examples=['学习空间','工作空间','生活空间','灵感空间']
 const name=examples.find(n=>!spaces().some(s=>s.name===n))||'新空间'
 const folder={id:uid(),parentId:parent.id,name,items:[],tone:spaces().length%palette.length,icon:'FolderOpen',size:members.length?'1x1':'2x1'}
 spaceEditor(folder,true,members,cell)
}
function spaceEditor(s,creating=false,members=[],cell=null){
 const parent=parentOf(s),rows=ordered(parent),originalIndex=rows.indexOf(s)
 const preview=members.length?'<div class="mergePair">'+members.map(i=>'<div>'+badge(i)+'<span>'+esc(i.title)+'</span></div>').join(ico('Plus'))+'</div>':''
 const targets=containers().filter(p=>canMoveInto(s,p))
 show(creating?'新建空间':'编辑空间',preview+
 field('title','空间名称',s.name,'required maxlength="18" autofocus')+
 tileFields(s)+
 options('cover','封面',[['mini','内容缩略图'],['icon','独立图标']],s.cover||'mini')+
 (creating?'':options('parent','放入位置',targets.map(p=>[p.id,p.name]),parent.id)+
 options('index','排列顺序',rows.map((i,n)=>[n,'第 '+(n+1)+' 项']),originalIndex)+btn('dissolve','解散空间，保留内容','FolderOpen','danger',s.id)),x=>{
  const name=x.title.trim()
  if(!name)return toast('请输入空间名称')
  if(spaces().some(f=>f!==s&&name===f.name))return toast('已有同名空间')
  const before=snapshot(),dest=creating?parent:byId(x.parent)
  if(!canMoveInto(s,dest))return toast('不能移进自身或子空间')
  const appearance=tileValues(x)
  Object.assign(s,appearance,{name,cover:x.cover})
  if(creating){
   if(cell!=null)rememberGrid(parent)
   const first=members.length?rows.indexOf(members[0]):rows.length
   const kept=rows.filter(i=>!members.includes(i))
   const insert=rows.slice(0,first).filter(i=>!members.includes(i)).length
   s.items=[...members]
   db.spaces.push(s)
   kept.splice(insert,0,s)
   saveOrder(parent,kept)
   for(const i of members)forgetCell(parent,i.id)
   if(cell!=null)setCell(parent,s.id,cell)
  }else if(dest!==parent){
   const next=ordered(dest)
   saveOrder(parent,rows.filter(i=>i!==s));saveOrder(dest,[...next,s])
   forgetCell(parent,s.id)
  }else if(+x.index!==originalIndex){
   rows.splice(originalIndex,1);rows.splice(+x.index,0,s);saveOrder(parent,rows);realign(parent,rows)
  }
  closeD();category=q=section=oq=''
  const stored=save();if(creating||dest!==parent)undoMove=before
  if(office.open)$('#os').value=''
  refreshBoard();hero()
  toast(stored?(creating?'已创建':'已更新')+'「'+name+'」':'未能写入本机，改动仅本次有效')
 },creating?'创建空间':'保存')
 wireEditor(s)
 const form=mod.querySelector('form')
 form.addEventListener('input',e=>{if(['icon','symbol','uploadIcon'].includes(e.target.name))form.elements.cover.value='icon'})
 if(creating)mod.querySelector('input[name=title]').select()
}
function dissolveSpace(id){
 const s=spaceBy(id),parent=parentOf(s)
 show('解散「'+s.name+'」','<p>所有链接、便笺和子空间会移回「'+esc(parent.name)+'」。</p>',()=>{
  const before=snapshot(),back=ordered(parent).flatMap(i=>i===s?ordered(s):[i])
  if(s===db.company)db.company=null
  else db.spaces=db.spaces.filter(i=>i!==s)
  forgetCell(parent,id);saveOrder(parent,back)
  if(activeSpace===id&&office.open){if(isFolder(parent))enterSpace(parent.id);else office.close()}
  save();undoMove=before;closeD();refreshBoard();hero();toast('内容已移回上一级')
 },'确认解散')
}
function addMenu(cell=null){
 const p=boardOwner()
 proposedCell=cell==null?null:{owner:p.id,cell}
 show('添加到「'+p.name+'」','<div class="addmenu">'+btn('newSpace','新建空间','FolderPlus')+btn('link','网站链接','Link2')+btn('note','文字笔记','NotebookPen')+(isFolder(p)?'':btn('todo','待办任务','ListChecks'))+(isFolder(p)||p.items.some(i=>i.kind==='almanac')?'':btn('addCal','时令历书','CalendarDays'))+(account&&!isFolder(p)?btn('newPage','添加页面或插件','Package'):'')+'</div>')
}
function consumeCell(p){
 const cell=proposedCell?.owner===p.id?proposedCell.cell:null
 proposedCell=null;return cell
}
function spaceActions(v){
 return {
  newSpace:()=>{const p=boardOwner();newSpace(p,[],consumeCell(p))},
  folderStyle:()=>spaceEditor(spaceBy(v)),
  dissolve:()=>dissolveSpace(v),
  backSpace:()=>enterSpace(v),
  slotAdd:()=>addMenu(+v),
  extendGrid:()=>{const p=boardOwner();p.extraRows=(p.extraRows||0)+1;save();refreshBoard();const grid=gridOf(p);grid?.querySelector('.emptySlot:last-child')?.scrollIntoView({block:'nearest'})},
  tidy:()=>{const p=boardOwner(),before=snapshot();delete p.cells;p.extraRows=0;save();undoMove=before;refreshBoard()},
  findSpace:()=>{const term=$('#fast').value.trim();closeD();enterSpace(v,includesText(spaceBy(v).name,term)?'':term)}
 }
}
