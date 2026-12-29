'use strict'
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s)).filter(n=>!n.closest(".under")),page=$('#page'),pop=$('#pop')
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const uid=()=>crypto.randomUUID().slice(0,12)
const ico=(k,n=18)=>'<svg viewBox="0 0 24 24" width="'+n+'" height="'+n+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[k]||icons.Link)+'</svg>'
const btn=(a,k,t,v='',cl='',label='')=>'<button type="button" class="'+cl+'" title="'+esc(t)+'" aria-label="'+esc(t)+'" data-a="'+a+'" data-v="'+esc(v)+'">'+(k?ico(k):'')+(label?'<span>'+esc(label)+'</span>':'')+'</button>'

const themes={mist:'浮光',paper:'素笺',night:'幽夜'}
const arts={sunset:'暮野',land10:'雪峰',land13:'云崖',lake:'湖光',forest:'松间',land9:'晨林',night:'星夜',land16:'林溪'}
const colors=['#347f7a','#5376b9','#b06547','#9b7044','#635ea3','#2e7456','#3e4b5b','#a55664']
const phone=parent.matchMedia('(max-width:740px), (pointer:coarse) and (max-height:500px)'),device=()=>phone.matches?'phone':'desktop'
const listOf=x=>state.items.filter(n=>n.parent===x),find=id=>state.items.find(n=>n.id===id)||spacer(id)
const host=u=>{try{let a=new URL(u);return /^(http|https):$/.test(a.protocol)&&!a.username&&!a.password?a.hostname.replace(/^www\./,''):''}catch{return ''}}
function make(kind,name,icon,color,parent,group,url='',size='bar'){
 return {id:uid(),kind,name,icon,color,parent,group,url,size}
}
let state=parent.deskBridge.read(),timer,scrollPos={},moving=null
// Undo belongs to this tab. A remote update invalidates both stacks.
const past=[],future=[]
function restore(forward){
 const from=forward?future:past,to=forward?past:future
 if(!from.length||moving||held)return
 const before=state
 state=from.at(-1)
 if(!persist()){state=before;return}
 from.pop();to.push(before)
 peek=null
 pop.close();render();refreshUnder()
 toast(forward?'已重做':'已撤销')
}
/*WINDOW*/
const pathFor=id=>{let a=[],seen=new Set();while(id&&id!=='desk'&&id!=='home'&&!seen.has(id)){seen.add(id);let n=find(id);if(!n)break;a.unshift(n);id=n.parent}return a}
const nameOf=id=>id==='home'?'首页':id==='desk'?'快捷访问':find(id)?.name||''
const pref=()=>state.prefs[current()],config=()=>({...pref(),...pref()[device()]})
const rows=()=>current()==='home'?state.pins.map(find).filter(Boolean):listOf(current()).concat(spacerRows())
function editDevice(){return pref()[device()]??={}}
function toast(msg,undo=false){
 clearTimeout(timer);const el=$('#toast');el.innerHTML=esc(msg)+(undo?btn('undo','Undo2','撤销','','','撤销'):'');el.classList.add('on');timer=setTimeout(()=>el.classList.remove('on'),3500)
}
function persist(){try{return bridge.update(state)}catch{toast('浏览器存储空间不足，请换用较小的图片');return false}}
function change(fn,msg='已保存'){
 let before=state;state=structuredClone(state)
 try{fn();if(!persist()){state=before;return}}catch(e){state=before;toast(e.message);return}
 past.push(before)
 if(past.length>16)past.shift()
 future.length=0
 pop.close();render();toast(msg,true);return true
}
phone.addEventListener('change',()=>{pop.close();render()})
document.addEventListener('error',e=>{
 if(e.target.matches?.('.glyph img'))e.target.classList.add('failed')
},true)
function itemIcon(n,small=false){
 const glyph=n.icon==='Gem'?'Layers':n.icon
 if(n.kind==='folder'&&!small){
  let kids=listOf(n.id).slice(0,4)
  return '<i class="folder" style="--c:'+colors[n.color]+'">'+(kids.length?kids.map(k=>itemIcon(k,true)).join(''):ico('FolderPlus',21))+'</i>'
 }
 const site=n.kind==='link'&&(!n.iconMode||n.iconMode==='site')?bridge.lookupSite(n.url):null
 const picture=n.iconData&&/^data:image\/(?:png|webp);base64,/.test(n.iconData)?n.iconData:bridge.availableIcon(site)?.src
 if(site&&!picture)bridge.getSiteIcon(site).then(art=>{
  if(!art)return
  for(const node of document.querySelectorAll('.glyph[data-site]')){
   if(node.dataset.site!==site)continue
   const img=document.createElement('img')
   img.alt='';img.draggable=false;img.src=art.src;node.prepend(img);node.removeAttribute('data-site')
  }
 })
 const symbol=(picture?'<img draggable="false" src="'+esc(picture)+'" alt="">':'')+ico(glyph,small?11:21)
 return '<i class="glyph" '+(site&&!picture?'data-site="'+esc(site)+'" ':'')+'style="--c:'+colors[n.color]+'">'+symbol+'</i>'
}
function widgetText(n,t){
 if(n.widget==='tasks'){
  const a=n.tasks||[],pending=a.filter(r=>!r.done)
  return a.length?(a.length-pending.length)+' / '+a.length+'　'+(pending[0]?.name||'全部完成'):'点击添加待办'
 }
 if(!t)t=bridge.clock()
 return n.widget==='calendar'?t.term+' · '+t.civilLunar+' · '+t.hour:t.civil.slice(0,5)+'　北京时间'
}
const subtitle=n=>n.kind==='widget'?widgetText(n):n.kind==='folder'?listOf(n.id).length+' 项':n.kind==='note'?n.text:host(n.url)
/*SPACERS*/
/*LAYOUT*/
function render(nav=false){
 if(moving)cancelGesture()
 if(!Object.hasOwn(state.prefs,current()))folderId='desk'
 const pos=nav?scrollPos[current()]||0:page.scrollTop,id=current(),home=id==='home',cfg=config(),base={...state.prefs.desk,...state.prefs.desk[device()]},skin=cfg.skin||base.skin
 const wall=(cfg.art||base.art)==='same'?{...state.prefs.home,...state.prefs.home[device()]}:(cfg.art?cfg:base)
 const art=wall.art,shared=(cfg.art||base.art)==='same',wallUrl=shared?bridge.wall():null
 if(!inFolder()){document.body.dataset.skin=skin;document.body.dataset.art=art}
 if(!inFolder())document.body.style.setProperty('--photo',shared?(wallUrl?'url('+wallUrl+')':'none'):art==='plain'?'none':'url("'+(art==='upload'?wall.photoData:'art/'+art+'.webp')+'")')
 document.body.style.setProperty('--opacity',String((cfg.opacity??44)/100))
 document.body.style.setProperty('--curve',(cfg.round??17)+'px')
 document.body.style.setProperty('--blur',(cfg.blur??18)+'px')
 if(!inFolder())dismissSheet()
 page.className='desk'+(cfg.dense?' dense':'')+(cfg.simple?' simple':'')
 if(inFolder()){
  document.body.classList.add('floating');page.setAttribute('role','dialog');page.setAttribute('aria-label',nameOf(id));page.dataset.tone=skin
  setBounds(cfg.bounds)
 }
 let upper=inFolder()?windowChrome():''
 {
  const trail=pathFor(id)
  const chooser=trail.length>1?btn('ancestors','ListTree','跳转到任意上级','','jump'):''
  const crumbs='<div class="pathbar">'+chooser+'<nav class="crumbs">'+btn('home','House','首页')+ico('ChevronRight',14)+btn('go','','快捷访问','desk',id==='desk'?'current':'','快捷访问')+trail.map(n=>ico('ChevronRight',14)+btn('go','',n.name,n.id,n.id===id?'current':'',n.name)).join('')+'</nav></div>'
  page.innerHTML=upper+'<div class="surface">'+(inFolder()?crumbs:'')+'<div class="heading">'+btn('back',id==='desk'?'ArrowUp':'ArrowLeft','返回上一级')+'<h1>'+esc(nameOf(id))+'</h1>'+(id==='desk'?'':btn('itemMenu','Ellipsis','文件夹选项',id))+tools()+'</div>'+gridArea()+'<div class="bottom">'+btn('groupAdd','Plus','新建分组','','','新建分组')+btn('folder','FolderPlus','新建文件夹','','','新建文件夹')+'</div></div>'
  if(id==='desk'){
   const foot=parent.document.querySelector('#zx-foot').cloneNode(true)
   foot.querySelectorAll('a').forEach(el=>el.target='_top')
   page.querySelector('.surface').append(foot)
  }
  if(inFolder())page.querySelector('.crumbs').scrollLeft=page.querySelector('.crumbs').scrollWidth
 }
 arrange();clock()
 page.scrollTop=pos
 if(nav&&inFolder())page.animate([{opacity:.15,transform:'translateY(12px) scale(.99)'},{opacity:1,transform:'none'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:300,easing:'cubic-bezier(.22,1,.36,1)'})
}
const field=(label,html)=>'<label>'+label+html+'</label>'
const input=(k,v='',ph='',extra='')=>'<input name="'+k+'" value="'+esc(v)+'" placeholder="'+esc(ph)+'" '+extra+'>'
const options=(k,choices,v)=>'<select name="'+k+'">'+choices.map(([x,t])=>'<option value="'+esc(x)+'" '+(x===v?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select>'
const sizes=[['icon','图标'],['bar','半行横条'],['wide','整行横条'],['square','正方形'],['box','大卡片']]
function show(title,html,submit,label='保存'){
 // Focusing a field in the iframe can scroll its parent between screens.
 // Keep panel dialogs on the desktop. A pinned cover dialog stays on the cover.
 const alignPanel=()=>{
  const frame=window.frameElement
  if(!pop.open||onCover||!frame||frame.hidden||parent.visualViewport?.scale>1.01)return
  const delta=frame.getBoundingClientRect().bottom-parent.innerHeight
  if(delta>1)parent.scrollBy({top:delta,behavior:'instant'})
 }
 pop.innerHTML='<form><div class="dialogHead"><h2>'+esc(title)+'</h2>'+btn('close','X','关闭')+'</div>'+html+(submit?'<p id="err" role="alert"></p><button type="submit" class="save">'+label+'</button>':'')+'</form>'
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
 pop.querySelector('form').onsubmit=e=>{e.preventDefault();try{submit(Object.fromEntries(new FormData(e.target)))}catch(err){$('#err').textContent=err.message}}
 pop.querySelector('input:not([type=range]),textarea')?.focus({preventScroll:true})
 alignPanel()
 requestAnimationFrame(alignPanel)
}
function checkText(s){if(!s?.trim())throw Error('请填写名称');return s.trim()}
function address(s){
 let u=s.trim();if(!/^[a-z]+:/i.test(u))u='https://'+u
 if(!host(u))throw Error('请输入有效的网址')
 return new URL(u).href
}
function forget(id){
 for(const p of Object.values(state.prefs))for(const d of ['desktop','phone']){
  if(!p[d])continue
  if(p[d].groupByTile)delete p[d].groupByTile[id]
  if(p[d].priority===id)delete p[d].priority
  if(p[d].sizes)delete p[d].sizes[id]
  if(p[d].slots)delete p[d].slots[id]
  if(p[d].xy)delete p[d].xy[id]
  if(p[d].boundsByTile)delete p[d].boundsByTile[id]
  if(p[d].order)p[d].order=p[d].order.filter(x=>x!==id)
 }
}
function reparent(id,parent,group){
 const row=find(id),old=state.prefs[row.parent]
 const keep=[]
 for(const d of ['desktop','phone'])for(const k of ['sizes','boundsByTile']){
  const val=old?.[d]?.[k]?.[id]
  if(val)keep.push([d,k,val])
 }
 forget(id)
 if(row.kind==='spacer'){
  delete old[device()].spacers[id]
  const target=state.prefs[parent][device()]??={}
  ;(target.spacers??={})[id]={group,size:row.size}
 }else Object.assign(row,{parent,group})
 for(const [d,k,val] of keep){
  const target=state.prefs[parent][d]??={}
  ;(target[k]??={})[id]=val
 }
}
function itemMenu(id){
 const n=find(id),isHere=id===current(),on=state.pins.includes(id)
 if(!n)return
 const sz=isHere?'':'<div class="pick">'+sizes.map(([v,t])=>btn('size',getSize(n)===v?'Check':'',t,v,getSize(n)===v?'selected':'',t)).join('')+'</div><p class="tip">拖动右下角按格调整大小，双击恢复默认</p>'
 const act=(a,k,t)=>btn(a,k,t,id,'line',t)
 if(n.kind==='spacer'){
  show('空白占位',act('fillSpace','CirclePlus','在这里添加内容')+sz+act('removeSpace','Trash2','移除留白'))
  pop.dataset.id=id
  return
 }
 show(n.name,sz+(!isHere?act('spaceBefore','Plus','在前面插入留白'):'')+act('editItem','Pencil',n.kind==='note'?'编辑随手记':'编辑名称与内容')+act('pin','Bookmark',on?'从首屏移除':'添加到首屏')+act('moveItem','MoveRight','移动到其他文件夹')+(!isHere?act('earlier','ArrowUp','向前移动')+act('later','ArrowDown','向后移动'):'')+act('delete','Trash2','删除'+(n.kind==='folder'?'文件夹':'条目')))
 pop.dataset.id=id
}
let addAt={}
function formItem(kind,id){
 const n=find(id),home=current()==='home',folder=kind==='folder',note=kind==='note',bulk=kind==='bulk',groups=visibleGroups()
 const widget=kind==='widget',gap=!n&&addAt.fill?spacer(addAt.fill):null
 const kinds=[['link','链接'],['folder','文件夹'],['note','随手记'],['widget','组件'],['bulk','批量'],['spacer','留白']]
 if(gap)kinds.splice(4)
 const tabs=n?'':'<div class="pick">'+kinds.map(([v,t])=>btn('kind','',t,v,kind===v?'selected':'',t)).join('')+'</div>'
 const group=n?n.group:gap?getGroup(gap):groups[addAt.group]||groups[0]
 if(kind==='spacer')return spacerForm(tabs,groups,group)
 let html=tabs
 if(bulk)html+=field('一行一个网址','<textarea required name="urls" rows="6" placeholder="https://example.com"></textarea>')
 else{
  if(widget)html+=field('组件类型',options('widget',[['tasks','待办小清单'],['calendar','今日历法'],['time','北京时间']],n?.widget||'tasks'))+'<p class="tip">小清单随快捷访问保存，独立于待办页面。</p>'
  if(!note&&!folder&&!widget)html+=field('网址',input('url',n?.url,'粘贴网址，自动填入站点域名','required'))
  html+=field('名称',input('title',n?.name,widget?'留空使用组件名':folder?'例如：灵感素材':note?'例如：本周计划':'网站名称','maxlength="70" '+(folder||note?'required':'')))
  if(note)html+=field('内容','<textarea name="text" rows="4" maxlength="2000">'+esc(n?.text)+'</textarea>')
 }
 let iconChanges={}
 if(kind==='link'){
  html+=field('图标',options('iconMode',[['site','自动获取网站图标'],['upload','上传图片'],['preset','使用图案']],n?.iconMode||'site'))
  html+='<input type="file" name="picture" accept="image/png,image/jpeg,image/webp" aria-label="上传图标">'
 }
 if(!n&&!home&&!gap)html+=field('所在分组',options('group',groups.map(g=>[g,g]),group))
 if(!n&&!gap)html+=field('初始尺寸',options('size',sizes,addAt.pos!=null?'icon':note?'wide':'bar'))
 if(!bulk)html+=field('标记颜色', '<div class="colors">'+colors.map((c,i)=>'<label style="--c:'+c+'"><input type="radio" name="color" value="'+i+'" '+((n?.color??0)===i?'checked':'')+'><i></i></label>').join('')+'</div>')
 if(gap)html+='<p class="tip">保留「'+esc(group)+'」中的位置和大小。</p>'
 show(n?'编辑':gap?'填入留白':'添加快捷访问',html,v=>{
  const url=kind==='link'?address(v.url):''
  if(kind==='link'){
   iconChanges.iconMode=v.iconMode
   if(v.iconMode!=='upload')iconChanges.iconData=''
   else if(!iconChanges.iconData&&!n?.iconData)throw Error('请选择图标图片')
  }
  const name=bulk?'':checkText(v.title?.trim()||(widget?{tasks:'待办小清单',calendar:'今日历法',time:'北京时间'}[v.widget]:host(url)))
  const urls=bulk?[...new Set(v.urls.split(/\s+/).filter(Boolean).map(address))]:[url]
  if(!urls.length||urls.length>100)throw Error('请一次添加 1 至 100 个网址')
  change(()=>{
   if(n){Object.assign(find(id),{...iconChanges,name,url,text:v.text,color:+v.color,widget:v.widget});return}
   for(const u of urls){
    const parent=home?'desk':current(),g=home?state.prefs.desk.groups[0]:gap?group:v.group
    const r=make(bulk?'link':kind,bulk?host(u):name,folder?'Folder':note?'Feather':'Globe',+v.color||0,parent,g,u,gap?getSize(gap):v.size)
    Object.assign(r,iconChanges)
    r.text=v.text
    if(widget){r.widget=v.widget;r.icon={tasks:'ListChecks',calendar:'CalendarDays',time:'Clock3'}[v.widget]}
    state.items.push(r)
    if(gap)fillSpace(gap.id,r.id)
    if(folder)state.prefs[r.id]={groups:['收藏']}
    if(home)state.pins.push(r.id)
    if(addAt.pos!=null&&group===g)(editDevice().slots??={})[r.id]=Number(addAt.pos)
   }
  },n?'已更新':'已添加')
 },n?'保存':'添加')
 if(kind==='link'){
  const form=pop.querySelector('form'),pic=form.elements.picture,save=form.querySelector('.save')
  pic.onchange=async()=>{
   if(!pic.files.length)return
   save.disabled=true;pic.disabled=true
   try{
    iconChanges.iconData=await bridge.reduceUpload(pic.files[0])
    form.elements.iconMode.value='upload'
    form.querySelector('#err').textContent=''
   }catch(e){form.querySelector('#err').textContent=e.message}
   finally{save.disabled=false;pic.disabled=false}
  }
 }
}
function moveItem(id){
 const n=find(id),choices=[['desk','快捷访问'],...state.items.filter(r=>r.kind==='folder'&&!pathFor(r.id).some(x=>x.id===id)).map(r=>[r.id,pathFor(r.id).map(x=>x.name).join(' / ')])]
 const groupOptions=p=>options('group',state.prefs[p].groups.map(g=>[g,g]),n.group)
 show('移动「'+n.name+'」',field('文件夹',options('parent',choices,n.parent))+'<div id="moveGroup">'+field('分组',groupOptions(n.parent))+'</div>',v=>{
  change(()=>{reparent(id,v.parent,v.group)},'已移动到'+nameOf(v.parent))
 },'移到这里')
 pop.querySelector('[name=parent]').onchange=e=>$('#moveGroup').innerHTML=field('分组',groupOptions(e.target.value))
}
function updateGroupName(name,next){
 for(const d of ['desktop','phone']){
  const p=pref()[d]
  if(!p)continue
  for(const spec of Object.values(p.spacers||{}))if(spec.group===name)spec.group=next||pref().groups[0]
  for(const [id,g] of Object.entries(p.groupByTile||{}))if(g===name){
   if(next)p.groupByTile[id]=next
   else delete p.groupByTile[id]
  }
  for(const key of ['groupOrder','fold'])if(p[key])p[key]=p[key].map(g=>g===name?next:g).filter(Boolean)
 }
}
function groupEdit(i){
 const name=visibleGroups()[i]
 show(name?'编辑分组':'新建分组',field('分组名称',input('title',name,'例如：平时常用','required maxlength=36'))+(name&&pref().groups.length>1?btn('removeGroup','Trash2','解散分组',i,'line','解散分组，内容并入其他组'):''),v=>{
 const title=checkText(v.title)
 if(pref().groups.some(g=>g===title&&g!==name))throw Error('已有同名分组')
 change(()=>{
  if(!name){pref().groups.push(title);return}
  pref().groups[pref().groups.indexOf(name)]=title;updateGroupName(name,title);rows().filter(r=>r.group===name).forEach(r=>r.group=title)
 })
 })
}
function appearance(){
 const cfg=config(),id=current(),home=id==='home'
 const nums=[['opacity','底色浓度',44,15,96],['round','圆角',17,0,38],['blur','模糊',18,0,32]]
 show('布局与背景','<p class="tip">'+esc(nameOf(id))+' · '+(phone.matches?'手机布局':'电脑布局')+' · 分开保存</p>'+
 field('条形外观',options('skin',Object.entries(themes),cfg.skin||state.prefs.desk.skin))+
 '<div class="wall">背景<div class="photos">'+Object.entries({...arts,plain:'纯色',...(!home?{same:'延续首屏'}:{}),...(!cfg.photo?{}:{upload:'我的图片'})}).map(([v,t])=>'<label style="background-image:'+(arts[v]?'url(art/'+v+'.webp)':'none')+'"><input name="art" type="radio" value="'+v+'" '+(v===(cfg.art||state.prefs.desk.art)?'checked':'')+'><span>'+t+'</span></label>').join('')+'<label class="upload">'+ico('Upload')+'上传<input type="file" accept="image/png,image/jpeg,image/webp" id="upload"></label></div></div>'+
 nums.map(([k,t,d,min,max])=>'<label class="range">'+t+'<input type="range" name="'+k+'" min="'+min+'" max="'+max+'" value="'+(cfg[k]??d)+'"><output>'+(cfg[k]??d)+'</output></label>').join('')+
 '<div class="checks"><label><input type="checkbox" name="dense" '+(cfg.dense?'checked':'')+'>紧凑排列</label><label><input type="checkbox" name="simple" '+(cfg.simple?'checked':'')+'>隐藏副标题</label></div>',v=>{
  if(uploading)throw Error('正在处理图片')
  const photo=data?uid():cfg.photo
  if(data&&data.length>2900000)throw Error('背景图片过大，请选择更小的图片')
  change(()=>Object.assign(editDevice(),{skin:v.skin,art:v.art,align:v.align,opacity:+v.opacity,round:+v.round,blur:+v.blur,dense:!!v.dense,simple:!!v.simple,photo,photoData:data||cfg.photoData}),'布局已保存')
 })
 let data,uploading=false
 pop.querySelectorAll('[type=range]').forEach(r=>r.oninput=()=>r.nextElementSibling.value=r.value)
 $('#upload').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  uploading=true
  try{
   if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>16000000)throw Error()
   const im=await createImageBitmap(file),c=document.createElement('canvas'),ratio=Math.min(1,1920/Math.max(im.width,im.height))
   c.width=im.width*ratio;c.height=im.height*ratio;c.getContext('2d').drawImage(im,0,0,c.width,c.height);im.close();data=c.toDataURL('image/webp',.83)
   const u=pop.querySelector('.upload');u.style.backgroundImage='url('+data+')'
   pop.querySelector('input[value="upload"]')?.parentElement.remove()
   u.innerHTML='<input name="art" type="radio" value="upload" checked><span>已选择</span>'
  }catch{$('#err').textContent='请选择 16 MB 以内的 PNG、JPEG 或 WebP 图片'}finally{uploading=false}
 }
}
/*LOOKUP*/
function openWidget(n){
 if(n.widget!=='tasks'){
  const t=bridge.clock()
  return show(n.name,'<p class="almanac">'+t.civilDay+' · '+t.term+' · '+t.civilLunar+'</p><p class="almanac">北京时间 '+t.civil+'　成都 '+t.hour+'</p><p class="almanac">'+t.pillars.join('　')+'</p>')
 }
 show(n.name,'<p class="tip">小清单 · '+esc(widgetText(n))+'</p>'+(n.tasks||[]).map((r,i)=>'<div class="task">'+btn('toggleTask',r.done?'CircleCheck':'Circle','切换完成',i,r.done?'done line':'line',r.name)+btn('removeTask','Trash2','删除待办',i)+'</div>').join('')+input('task','','写一条待办，按回车','required maxlength=150'),v=>{
  const name=checkText(v.task)
  change(()=>{(find(n.id).tasks??=[]).push({name,done:false})})
  openWidget(find(n.id))
 },'添加待办')
 pop.dataset.id=n.id
}
function openItem(n){
 if(!n)return
 if(n.kind==='folder')go(n.id)
 else if(n.kind==='note')formItem('note',n.id)
 else if(n.kind==='widget')openWidget(n)
 else if(host(n.url))window.open(n.url,'_blank','noopener,noreferrer')
}
function handle(a,v,el){
 const id=pop.dataset.id,n=find(v)
 switch(a){
 case 'shape':return applyShape(v)
 case 'shut':return go('desk')
 case 'go':return go(v)
 case 'desktop':case 'desk':return go('desk')
 case 'home':return go('home')
 case 'back':return back()
 case 'open':return openItem(n)
 case 'ancestors':return show('所在路径',['desk',...pathFor(current()).map(n=>n.id)].map((k,i)=>btn('go',i?'Folder':'LayoutGrid',nameOf(k),k,'line',(i+1)+'　'+nameOf(k))).join(''))
 case 'toggleTask':case 'removeTask':
  change(()=>{const tasks=find(id).tasks;if(a==='toggleTask')tasks[v].done=!tasks[v].done;else tasks.splice(+v,1)})
  return openWidget(find(id))
 case 'search':return search()
 case 'visitHit':pop.close();return openItem(n)
 case 'locate':return locate(n)
 case 'appearance':return appearance()
 case 'itemMenu':return itemMenu(v)
 case 'editItem':return formItem(n.kind,v)
 case 'groupEdit':return groupEdit(+v)
 case 'groupAdd':return groupEdit(-1)
 case 'moveItem':return moveItem(v)
 case 'close':return pop.close()
 case 'resize':return
 case 'undo':case 'redo':return restore(a==='redo')
 case 'add':case 'folder':addAt={group:+v||0,pos:el.dataset.pos};return formItem(a==='folder'?'folder':'link')
 case 'kind':return formItem(v)
 case 'spaceBefore':return addSpacer(getGroup(n),getSize(n),v)
 case 'fillSpace':addAt={fill:v};return formItem('link')
 case 'removeSpace':return removeSpacer(v)
 case 'showSpaces':return toggleSpacers(el)
 case 'size':return change(()=>{const p=editDevice();if(p.boundsByTile)delete p.boundsByTile[id];(p.sizes??={})[id]=v;p.priority=id},'已调整尺寸')
 case 'pin':return change(()=>{state.pins=state.pins.includes(v)?state.pins.filter(x=>x!==v):[...state.pins,v]},'首屏已更新')
 case 'earlier':case 'later':{
  const ids=visualOrder(page.querySelector('.tile[data-id="'+v+'"]').parentNode).map(t=>t.dataset.id)
  const target=ids[ids.indexOf(v)+(a==='earlier'?-1:1)]
  if(!target)return toast('已到分组边界')
  return change(()=>reorder(v,target,a==='later'),'已排序')
 }
 case 'delete':{
  let doomed=state.items.filter(r=>pathFor(r.id).some(x=>x.id===v)).map(x=>x.id)
  return show('确认删除','<p>删除「'+esc(n.name)+'」'+(doomed.length>1?'及其内部 '+(doomed.length-1)+' 项内容':'')+'？</p>',()=>{
   change(()=>{
    state.items=state.items.filter(r=>!doomed.includes(r.id));state.pins=state.pins.filter(x=>!doomed.includes(x))
    doomed.forEach(k=>{delete state.prefs[k];forget(k)})
   },'已删除')
  },'确认删除')
 }
 case 'fold':
  if(peek?.parent===current()&&peek.group===visibleGroups()[v]){peek=null;return render()}
  return change(()=>{const p=editDevice(),g=visibleGroups()[v],a=p.fold||[];p.fold=a.includes(g)?a.filter(x=>x!==g):[...a,g]},'已更新分组')
 case 'groupUp':return change(()=>{const g=visibleGroups();if(+v>0)[g[v],g[v-1]]=[g[v-1],g[v]];editDevice().groupOrder=g})
 case 'removeGroup':return change(()=>{const g=visibleGroups()[v];pref().groups.splice(pref().groups.indexOf(g),1);updateGroupName(g,null);rows().filter(n=>n.group===g).forEach(n=>n.group=pref().groups[0])})
 }
}
/*GESTURES*/
document.addEventListener('click',e=>{
 if(suppressClick(e))return
 const b=e.target.closest('[data-a]')
 if(b)handle(b.dataset.a,b.dataset.v,b)
 else if(e.target===pop)pop.close()
})
document.addEventListener('keydown',e=>{
 if(pop.open||e.isComposing)return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();return restore(e.shiftKey)
 }
 if(e.key==='/'||(e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))){e.preventDefault();search()}
 if(e.key==='Escape'){if(moving){cancelGesture();return}if(inFolder())go('desk');else back()}
})
let cooldown=0,delta=0,last=0,start
function slide(d){
 if(moving?.active||pop.open||inFolder())return
 if(current()==='home'&&d>0&&page.scrollTop+page.clientHeight>=page.scrollHeight-2)go('desk')
 else if(current()==='desk'&&d<0&&page.scrollTop<=1)go('home')
}
page.addEventListener('wheel',e=>{
 if(pop.open||e.ctrlKey||moving?.active||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
 const now=performance.now()
 if(bridge.coverWheelTail()){e.preventDefault();return}
 if(now-last>170)delta=0
 last=now
 if(now<cooldown){e.preventDefault();cooldown=now+160;return}
 delta+=e.deltaY*(e.deltaMode?16:1)
 if(Math.abs(delta)<8)return
 const from=current();slide(delta);delta=0
 if(current()!==from||from==='desk'&&page.scrollTop<=1&&e.deltaY<0){e.preventDefault();cooldown=now+240}
},{passive:false})
page.addEventListener('touchstart',e=>{start=e.touches.length===1?[e.touches[0].clientX,e.touches[0].clientY,page.scrollTop]:null},{passive:true})
page.addEventListener('touchend',e=>{
 if(!start||e.touches.length||moving?.active)return
 const dx=e.changedTouches[0].clientX-start[0],dy=start[1]-e.changedTouches[0].clientY
 if(Math.abs(dy)>Math.max(18,Math.abs(dx))&&Math.abs(start[2]-page.scrollTop)<4)slide(dy)
 start=null
},{passive:true})

let observedWidth=0
new ResizeObserver(()=>{
 const w=page.clientWidth
 if(w&&observedWidth!==w){observedWidth=w;if(!moving)arrange()}
}).observe(page)
setInterval(clock,10000)
render()
