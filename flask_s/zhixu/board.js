// One ordered collection per desktop. The space occupies a slot without copying its contents into the page.
let organizing='',undoMove=null
const homePage=()=>db.pages.find(p=>p.id==='home')||db.pages[0]
const boardOwner=()=>office.open?currentSpace():page()
const isFolder=i=>!!i?.parentId
const palette=[
 ['松石','#227f76'],['靛蓝','#496fc4'],['朱砂','#bc5843'],['丁香','#8260be'],
 ['琥珀','#b47732'],['海青','#2089b2'],['胭脂','#b5517b'],['竹青','#56854d'],['墨色','#536079']
]
const iconList='BookOpen PanelsTopLeft ReceiptText ChartNoAxesCombined Files Brain CalendarClock Table2 ClipboardList BookText Layers ListChecks Network Waves Orbit Link2 StickyNote Building2 Star Heart CloudSun Moon Zap Globe Mail Image Camera CodeXml Terminal Bot Coffee Gamepad2 Headphones ShoppingBag Bookmark Music Mountain FolderOpen'.split(' ')
const initialTones={i3:1,i5:4,i8:0,i2:3,i11:5,i15:2,i6:7,i9:1,i4:6,i21:4,i24:0,i13:0,i10:3,i31:5,i32:2,office:4}
const toneOf=i=>i.tone??initialTones[i.id]??(i.kind==='note'?4:1)
const tileSize=i=>i.size||(isFolder(i)?'2x1':'1x1')
const ink=i=>palette[toneOf(i)]?.[1]||palette[0][1]
function resetBoard(){organizing='';undoMove=null}
function boardTools(p){
 return '<div class="boardTools">'+btn('list',p.list?'图标视图':'列表视图',p.list?'LayoutGrid':'List','iconOnly')+btn('layout','桌面外观','Palette','iconOnly')+
 btn('arrange',organizing===p.id?'完成':'整理',organizing===p.id?'Check':'Grip','arrange'+(organizing===p.id?' on':''),p.id)+'</div>'
}
function boardActions(v){
 return {arrange:()=>{organizing=organizing===v?'':v;refreshBoard()},
  layout:layoutDialog,undoBoard:undoBoard,
  cycleSize:()=>cycleSize(v)}
}
function refreshBoard(){
 const root=office.open?$('#office .g'):null,scroll=root?.scrollTop
 panel()
 if(office.open){officeResults();root.scrollTop=scroll}
}
function boardClass(p,search=false){
 return 'board '+(p.list?'boardList ':'')+(organizing===p.id?'is-editing ':'')+(p.density||'regular')+' '+(p.shape||'round')+(p.noNames?' noNames':'')+(search?' searching':'')
}
function boardHelp(p){
 const inside=isFolder(p),active=organizing===p.id
 if(!active&&!undoMove)return ''
 const text=inside?'拖到标签换组，拖到底部移回上一级':'拖到空格摆放，叠在图标中央建空间，拖到边缘排序'
 return '<div class="boardHelp">'+(active?'<span>'+text+' · 点击图标编辑</span>':'<span>已保存布局</span>')+(undoMove?btn('undoBoard','撤销','Undo2','undoBoard'):'')+'</div>'
}
const graphemes=new Intl.Segmenter('zh',{granularity:'grapheme'})
function badge(i,mini=false){
 const glyph=mini&&i.symbol?[...graphemes.segment(i.symbol)][0].segment:i.symbol
 const fallback=(glyph?'<span class="glyphText" data-len="'+[...graphemes.segment(glyph)].length+'">'+esc(glyph)+'</span>':ico(i.icon||'Link2',mini?15:31))
 return iconBadge(i,mini,fallback)
}
function makeTile(i,p){
 const folder=isFolder(i),inside=isFolder(p),link=i.kind==='link',title=folder?i.name:i.title
 const tag=link?'a':'button'
 const attrs=link?'target="_blank" rel="noreferrer noopener" href="'+esc(safe(i.url))+'"':'type="button" data-act="'+(folder?'office':'read')+'" data-v="'+i.id+'"'
 const size=tileSize(i)
 const detail=folder?spaceCount(i)+' 项 · 打开小窗':i.note||(link?new URL(i.url).hostname:'空白笔记')
 const contents=folder?ordered(i):[]
 const icon=folder&&i.cover!=='icon'?'<span class="miniFolder">'+(contents.length?contents.slice(0,size==='1x1'?4:size==='2x2'?9:6).map(o=>badge(o,true)).join(''):ico(i.icon||'FolderOpen',27))+'</span>':badge(i)
 const type=folder?'spaceTile':inside?'it':'entry'
 const key=folder?'data-folder':inside?'data-oid="'+i.id+'"':'data-item="'+i.id+'"'
 const action=folder?'folderStyle':'edit'
 const editing=organizing===p.id
 const editBtn=btn(action,'编辑',editing?'Pencil':'Ellipsis','iconOnly tileEdit',i.id)
 return '<article class="tile '+type+'" data-tile="'+i.id+'" '+key+' data-size="'+size+'" style="--tile:'+ink(i)+'">'+
 '<'+tag+' draggable="false" '+attrs+' class="launch '+(folder?'folderBtn':inside?'jump':'visit')+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+icon+
 '<span class="tileText"><strong class="nm">'+esc(title)+'</strong><small>'+esc(detail)+'</small></span></'+tag+'>'+
 '<div class="tileTools">'+badgeMark(i)+(folder?'':btn('star',i.star?'取消置顶':'置顶','Star','iconOnly pin'+(i.star?' pinned':''),i.id))+editBtn+'</div>'+
 (editing?btn('cycleSize','切换尺寸','MoveHorizontal','iconOnly sizeBtn',i.id):'')+'</article>'
}
function group(label,items,scope=page()){
 return '<div class="sectionTitle">'+esc(label)+' <small>'+pad(items.filter(i=>!isFolder(i)).length)+'</small></div><div class="'+boardClass(scope,!!q)+'" data-owner="'+scope.id+'">'+items.map(i=>makeTile(i,scope)).join('')+'</div>'
}
function results(){if(pageId==='home')return
 const p=page(),dest=$('#results')
 let out=''
 if(q){
  if(includesText("待办 今日待办 清单 分类 todo",q))out+=btn("tasks","待办","ListChecks","pageResult")
  for(const hit of Todos.search(q))out+=btn('findTodo',hit.title,'ListChecks','pageResult',hit.key)
  for(const s of spaces()){const hits=s.items.filter(i=>matchItem(i,q));if(hits.length||includesText(s.name,q))out+=companyEntry(s,hits.length)}
  for(const x of db.pages){
   if(includesText(x.name,q))out+=btn('page',x.name,'PanelsTopLeft','pageResult',x.id)
   const matches=x.items.filter(i=>matchItem(i,q)&&i.kind!=='almanac')
   if(matches.length)out+=group(x.name,matches,x)
   if(x.items.some(i=>i.kind==='almanac'&&matchItem(i,q)))out+=btn('page','时令历书','CalendarDays','pageResult',x.id)
  }
  dest.innerHTML=out||'<p class="empty">没找到相关内容，换个关键词试试。</p>';return
 }
 const orderedItems=ordered(p)
 const groups=[...new Set(orderedItems.filter(i=>!isFolder(i)).map(groupName))]
 if(!groups.includes(category))category=''
 if(groups.length>1)out+='<div class="filters">'+['',...groups].map(g=>btn('filter',g||'全部','',g===category?'chosen':'',g)).join('')+'</div>'
 if(p.items.some(i=>i.kind==='almanac'))out+='<div class="calBox"></div>'
 const visible=orderedItems.filter(i=>isFolder(i)||!category||groupName(i)===category)
 if(visible.length||organizing===p.id){
  out+=group(category||(p===homePage()?'个人收藏':'收藏与便笺'),visible)
  out+='<div class="boardHint">'+ico('Grip',15)+'<span>拖到空格自由摆放 · 叠放建空间 · 右键编辑</span><span>长按整理 · 叠放建空间</span></div>'
 }
 dest.innerHTML=boardHelp(p)+gridActions(p)+(out||'<div class="empty">'+ico('NotebookTabs',40)+'<h2>从这里开始布置</h2><p>添加常用链接、一段笔记或一本时令历书。</p>'+btn('add','添加内容','Plus','solid')+'</div>')
 if($('.calBox'))calendar();arrangeGrids()
}
function companyEntry(s,count){
 return '<button class="folderBtn searchFolder" data-act="office" data-v="'+s.id+'">'+ico(s.icon||'FolderOpen')+'<strong>'+esc(s.name)+'</strong><small>'+(count?count+' 项匹配':'打开小窗')+'</small></button>'
}
function renderOfficeGrid(items){
 const p=currentSpace(),grid=$('#office .g'),toolbar=$('#office .boardTools')
 toolbar.outerHTML=boardTools(p)
 grid.innerHTML=boardHelp(p)+gridActions(p)+'<div class="'+boardClass(p,!!oq)+'" data-owner="'+p.id+'">'+(items.map(i=>makeTile(i,p)).join('')||(organizing===p.id?'':'<p class="officeEmpty">'+(p.items.length?'没有匹配项，试试更换分组或关键词。':'收好第一个工作链接，或写一条给自己的便笺。')+'</p>'))+'</div>'
 const footer=$('#office .ft')
 footer.querySelector('.returnZone')?.remove()
 footer.insertAdjacentHTML('afterbegin','<div class="returnZone" data-return="'+parentOf(p).id+'">'+ico('ArrowUpRight',18)+'移回「'+esc(parentOf(p).name)+'」</div>')
 $('#office .hd h2').textContent=p.name
 office.setAttribute('aria-label',p.name);arrangeGrids()
}
function layoutDialog(){
 const p=boardOwner()
 show('桌面外观 · '+p.name,
 options('density','图标间距与大小',[['compact','紧凑'],['regular','标准'],['large','宽松']],p.density||'regular')+
 options('shape','图标轮廓',[['round','圆角方形'],['circle','圆形'],['square','微圆角']],p.shape||'round')+
 options('view','显示方式',[['board','图标桌面'],['list','详细列表']],p.list?'list':'board')+
 '<label><input type="checkbox" name="noNames" '+(p.noNames?'checked':'')+'> 隐藏小图标的名称</label>'+
 '<small>每个页面和空间可分别设置。点击「整理」后，可点图标切换尺寸、编辑内容。</small>',x=>{
  Object.assign(p,{density:x.density,shape:x.shape,list:x.view==='list',noNames:!!x.noNames})
  save();closeD();refreshBoard()
 })
}
function tileFields(i){
 const folder=isFolder(i),icons=[...new Set([i.icon||'Link2',...iconList])]
 return '<div class="tileFields">'+iconStudio(i)+'<div class="styleSummary"><div class="sizeOptions">'+[['1x1','图标'],['2x1','横卡'],['2x2','方卡']].map(([value,text])=>'<label><input type="radio" name="size" value="'+value+'" '+(tileSize(i)===value?'checked':'')+'><span>'+text+'<small>'+value.replace('x',' × ')+'</small></span></label>').join('')+'</div></div>'+
 '<div class="manualIcons"><div class="swatches" aria-label="图标颜色">'+palette.map(([name,c],n)=>'<label title="'+name+'"><input type="radio" name="tone" aria-label="'+name+'" value="'+n+'" '+(toneOf(i)===n?'checked':'')+'><span style="--tile:'+c+'"></span></label>').join('')+'</div>'+
 ('<div class="picChoices">'+icons.map(icon=>'<label title="'+icon+'"><input name="icon" type="radio" value="'+icon+'" aria-label="'+icon+'" '+(icon===(i.icon||'Link2')?'checked':'')+'><span>'+ico(icon,19)+'</span></label>').join('')+'</div>'+field('symbol','图标文字或表情（最多 4 字，缩略图显示首字）',i.symbol,'maxlength="20" placeholder="如 研、AI、🌿"'))+'</div></div>'
}
function tileValues(x){return {...iconValues(x),tone:+x.tone,icon:x.icon||'Building2',size:x.size,symbol:[...graphemes.segment((x.symbol||'').trim())].slice(0,4).map(g=>g.segment).join('')}}
function wireEditor(i){
 mod.classList.add('tileEditor')
 setupStudio(i,mod.querySelector('form'))
}
function cycleSize(id){
 const tile=spaceBy(id)||locate(id)[1]
 const sizes=['1x1','2x1','2x2']
 tile.size=sizes[(sizes.indexOf(tileSize(tile))+1)%3]
 save();refreshBoard()
}
office.addEventListener('close',()=>{if(spaceBy(organizing))organizing='';activeSpace='';panel()})
