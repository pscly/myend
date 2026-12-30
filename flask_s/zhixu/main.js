'use strict'
const {account,seed,themes}=JSON.parse(document.getElementById('zx-data').textContent)
const images=/*IMAGES*/.map(assetUrl),houArt=/*HOUART*/.map(assetUrl)
function assetUrl(s){return s.startsWith('data:')?s:new URL(s,document.baseURI).href}
const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const esc=v=>String(v??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]))
const ico=(n,size=18)=>'<svg class="ico" width="'+size+'" height="'+size+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><use href="#ic'+n+'"/></svg>'
const btn=(a,l,i,c='',v='')=>'<button type="button" class="'+c+'" data-act="'+a+'" data-v="'+esc(v)+'" title="'+esc(l)+'" aria-label="'+esc(l)+'">'+(i?ico(i):'')+(c.includes('iconOnly')?'':'<span>'+esc(l)+'</span>')+'</button>'
const uid=()=>crypto.randomUUID(), key='zhixu10/guest/', names=['湖光','松间','玄微','序','自定'],styleNames=['沉浸风景','宋式山水','节气风景','现代效率','自由布置'],glyphs=['Mountain','Trees','Orbit','LayoutGrid','PanelsTopLeft']
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(key+k))??d}catch{return d}}
let who='游客', db, pageId, category='', q='', timer, month, selected, scrollTimer
const page=()=>db.pages.find(p=>p.id===pageId)||db.pages[0]
function toast(msg){(mod.open?mod:office.open?office:document.body).append($('#toast'));$('#toast').textContent=msg;$('#toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('visible'),2300)}
function save(){
 queueMicrotask(()=>Study.draw())
 undoMove=null
 if(account)return syncHome.saveDraft()
 try{localStorage.setItem(key+'id',uid());localStorage.setItem(key+'data',JSON.stringify(db));return true}
 catch{toast('浏览器无法保存，改动仅本次有效');return false}
}
function boot(){resetBoard();previewIndex=null;month=selected=null;db=normalizeHome(load('data',{...seed,records:[]}));initSpaces();pageId=Todos.destination(db.landing,true);category=q=oq=section='';followNow=true;hero();panel()}
const branches='子丑寅卯辰巳午未申酉戌亥'
const pad=n=>String(n).padStart(2,'0')
function today(){
 const x=currentSolar(),v=values(x)
 const weekday=new Date(x.ms+CST).getUTCDay()
 return {...v,date:v.date+' 周'+'日一二三四五六'[weekday]}
}
const safe=u=>{try{let a=new URL(u);return /^https?:$/.test(a.protocol)&&!a.username&&!a.password?a.href:''}catch{return ''}}
function paintShortcuts(){
 let links=shortcuts()
 all('[data-link]').forEach((el,j)=>{const item=links[j];el.removeAttribute('title');el.removeAttribute('aria-label');el.innerHTML=(item?compactIcon(item):ico('Plus',19))+'<span>'+esc(item?.title||'添加链接')+'</span>';el.dataset.act='quick';el.dataset.v=j})
}
const outer=()=>'<span class="monogram zx-mark">知序</span>'
function hero(){
 if(!themes[db.theme])db.theme=4
 let t=db.theme,d=t===2?values(currentSolar()):today()
 document.body.dataset.t=t
 $('#mast').innerHTML=outer()+'<div class="switcher">'+names.map((n,i)=>!themes[i]?'':btn('theme',n,glyphs[i],i===t?'active':'',i)).join('')+'</div><div class="right">'+btn('settings','自定义','SlidersHorizontal','tune')+btn('profile',account?'我':'登录','','avatar')+'</div>'
 $('#down').innerHTML='<span>我的面板</span>'+ico('ChevronDown',18)
 $('#view').innerHTML=(themes[t]+extraWidgets(t)).replaceAll('art/lake.webp',images[db.scene]).replace(/\{\{(\w+)\}\}/g,(_,k)=>k==='pillars'?pillarText(d):'<span class="val val-'+k+'" data-val="'+k+'">'+esc(d[k])+'</span>')
 $('#view').style.setProperty('--scale',HomeCanvas.prefs().scale)
 if(t===0){
 $('.t0-sub').textContent=scenes[db.scene]
 $('.t0-poem').textContent=['微光浮水面，远雪静无声','深林人不知，明月来相照','山气日夕佳，飞鸟相与还','星垂平野阔，月涌大江流','明月出天山，苍茫云海间','海上生明月，天涯共此时','云开千峰出，日照万壑明','树隙光如雨，溪声落满山','远林烟未散，幽径入云深','水静山如镜，雪明天欲开','细雨青山外，微岚古涧中','山随碧水转，云向远峰行'][db.scene]
 }
 if(t===2)sceneLabels(d)
 enhanceHero(t)
 for(let el of all('[data-val]')){
 if(HomeCanvas.prefs().hide.includes(el.dataset.val)) el.hidden=true
 if(el.dataset.val==='weather')el.title='示例天气 · 点击自定义修改'
 }
 if(t===2){$('#hourButton').hidden=HomeCanvas.prefs().hide.includes('hour');wireHints();wireSeasonNotes()}
 paintShortcuts()
 let input=$('[data-search]'); if(input){input.placeholder='搜链接、页面和笔记';input.setAttribute('aria-label',input.placeholder)}
 paintPins();HomeCanvas.mount();Study.draw()
}
setInterval(tick,1000)
document.addEventListener('visibilitychange',tick)
const action=(l,a='save')=>'<button class="solid" type="submit" data-submit="'+a+'">'+esc(l)+'</button>'
const groupName=i=>i.group||({note:'笔记',almanac:'历书',link:'收藏'})[i.kind]
function centerTab(){
 const tabs=$('#bar .tabs'),cur=tabs.querySelector('.selected')
 if(cur)tabs.scrollLeft=cur.offsetLeft-tabs.offsetLeft-tabs.clientWidth/2+cur.clientWidth/2
}
function panel(){
 let p=page(),tasks=Todos.active(),custom=account&&Modules.virtual(pageId)
 $('#bar').classList.toggle('is-editing',organizing===p.id)
 $('#bar').innerHTML=btn('up','回到首页','ArrowUp','homeBtn')+'<div class="tabs">'+Todos.tabs()+'</div>'+btn('newPage',account?'添加内容':'新建页面','Plus','iconOnly addPage')+btn('settings',account?'首页设置':'自定义','SlidersHorizontal','iconOnly')
 $('#content').classList.toggle('isTasks',tasks)
 $('#content').innerHTML=custom?'':tasks?Todos.screen():'<div class="heading"><div><div class="eyebrow">'+esc(who)+'<b> / </b>'+pad(db.pages.indexOf(p)+1)+'</div><h1>'+esc(p.name)+btn('pageOptions','管理页面','Settings2','iconOnly')+'</h1></div><div class="tools"><label class="search">'+ico('Search')+'<input id="find" type="search" autocomplete="off" placeholder="搜页面、笔记和待办" value="'+esc(q)+'"><kbd>/</kbd></label>'+boardTools(p)+btn('add','添加','Plus','solid')+'</div></div><div id="results"></div>'
 const desk=mixPanel()
 centerTab()
 if(account){
  Modules.present()
  if(NoteEntry.present()){ $('#content').hidden=true;syncHome.paint();return }
 }
 if(custom){$('#content').hidden=true;syncHome.paint();return}
 if(desk)return; if(!tasks)results()
 else if(account)syncHome.paint()
}
const mod=$('#modal')
function show(title,html,submit,saveLabel='保存'){
 hideHints()
 mod.classList.remove('seasonModal','finder','preferences','tileEditor','layoutEditor');document.body.append($('#toast'))
 mod.innerHTML='<div class="dtop"><h2>'+esc(title)+'</h2>'+btn('close','关闭','X','iconOnly')+'</div><form>'+html+(submit?'<footer>'+btn('close','取消')+action(saveLabel)+'</footer>':'')+'</form>'
 mod.querySelector('form').onsubmit=e=>{e.preventDefault();if(submit&&iconReady(e.target))submit(Object.fromEntries(new FormData(e.target)))}
 if(!mod.open)mod.showModal();mod.scrollTop=0
}
function closeD(){if(!mod.dataset.uploading)mod.close()}
function redraw(msg){const saved=save();closeD();hero();panel();if(office.open){$('#os').value=oq;officeResults()}if(msg)toast(saved?msg:'未能写入本机，改动仅本次有效')}
const field=(name,label,val='',attrs='')=>'<label class="field">'+label+'<input name="'+name+'" value="'+esc(val)+'" '+attrs+'></label>'
const options=(name,label,arr,val)=>'<label class="field">'+label+'<select name="'+name+'">'+arr.map(([key,n])=>'<option value="'+esc(key)+'" '+(key===val?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'
function locate(id){let p=containers().find(x=>x.items.some(i=>i.id===id));return [p,p.items.find(i=>i.id===id)]}
function edit(id,kind='link'){
 const requested=consumeCell(boardOwner())
 let [p,i]=id?locate(id):[boardOwner(),{id:uid(),kind,group:office.open&&!['$pinned',''].includes(section)?section:'',icon:kind==='link'?'Link2':'StickyNote'}],link=i.kind==='link'
 show((id?'编辑':'添加')+(link?'链接':'笔记'),
 field('title','标题',i.title,'required maxlength="54" autofocus')+
 (link?field('url','网址',i.url,'type="url" required placeholder="https://"'):'')+
 '<label class="field">内容与备注<textarea name="note" rows="'+(link?2:6)+'" maxlength="5000">'+esc(i.note)+'</textarea></label>'+
 tileFields(i)+
 (id?options('position','页内顺序',p.items.map((x,n)=>[n,'第 '+(n+1)+' 项'+(x===i?'（当前）':'')]),p.items.indexOf(i)):'')+
 '<div class="pair">'+options('page','放入位置',containers().filter(p=>!isMixed(p)).map(x=>[x.id,x.name]),p.id)+field('group','分组',i.group,'list="groups" maxlength="20"')+'</div><datalist id="groups">'+[...new Set(containers().flatMap(x=>x.items.map(groupName)))].map(g=>'<option value="'+esc(g)+'"></option>').join('')+'</datalist><div class="line"><label><input type="checkbox" name="star" '+(i.star?'checked':'')+'> 置顶</label>'+(id?btn('remove','删除','Trash2','danger',id):'')+'</div>',x=>{
 if(!x.title.trim())return toast('请输入标题')
 if(link&&!safe(x.url))return toast('请使用 http 或 https 网址')
 let target=containers().find(z=>z.id===x.page)
 const oldPos=p.items.indexOf(i),pinChanged=!!x.star!==!!i.star
 if(p!==target||!id){p.items=p.items.filter(z=>z!==i);target.items.push(i)}
 else if(x.position!=null){p.items.splice(p.items.indexOf(i),1);p.items.splice(+x.position,0,i)}
 if(pinChanged&&x.star){target.items=target.items.filter(z=>z!==i);target.items.unshift(i)}
 Object.assign(i,tileValues(x),{title:x.title.trim(),note:x.note.trim(),url:x.url,group:x.group.trim(),star:!!x.star})
 if(target!==p)forgetCell(p,i.id)
 if(requested!=null&&target===p){rememberGrid(p);setCell(p,i.id,requested);alignByPosition(p)}
 else if(pinChanged&&i.star&&target.cells)setCell(target,i.id,0)
 else if(id&&target===p&&oldPos!==+x.position)realign(p,ordered(p))
 if(!isFolder(target)&&!office.open)pageId=target.id;category=q=oq=section='';redraw('已保存至「'+target.name+'」')
 });wireEditor(i)
}
function pageEdit(create){
 let p=page(),n=db.pages.indexOf(p)
 show(create?'新建页面':'管理页面',field('title','页面名称',create?'':p.name,'maxlength="18" required autofocus')+(create?'':options('index','页面顺序',db.pages.map((_,i)=>[i,'第 '+(i+1)+' 页']),n)+(db.pages.length>1?btn('deletePage','删除本页','Trash2','danger'):'')),x=>{
 if(!x.title.trim())return toast('请输入名称')
 if((account&&x.title.trim()===Modules.title&&(create||p.id!==Modules.page()))||db.pages.some(z=>z.name===x.title.trim()&&(create||z!==p)))return toast('已有同名页面')
 if(create){p={id:uid(),name:x.title.trim(),items:[]};db.pages.push(p)}else{p.name=x.title.trim();db.pages.splice(n,1);db.pages.splice(+x.index,0,p)}
 pageId=p.id;category=q='';redraw()
 })
}
function confirmD(msg,fn){show('确认删除','<p>'+esc(msg)+'</p>',()=>{fn();category=q='';redraw('已删除')},'确认删除')}
function settings(fromBar=false){
 let widgets={ss:'秒钟',hou:'物候',pillars:'四柱',weather:'天气',date:'日期',lunar:'农历',term:'节气',hour:'时辰',ganzhi:'干支'}
 show('自定义首页',(fromBar&&account?btn('dashboard',Modules.title,'ChartNoAxesCombined','solid'):'')+HomeCanvas.controls()+pinOptions()+'<small>直接拖动首页组件，拖右下角调整大小。手机上长按移动，轻触显示缩放角。</small>'+(account?.presets?'<div class="options">'+names.map((n,i)=>!themes[i]?'':btn('choose',styleNames[i],glyphs[i],i===db.theme?'solid':'',i)).join('')+'</div>':'')+
 (db.theme===0?'<div class="scenes">'+images.map((u,i)=>'<button type="button" class="'+(db.scene===i?'cur':'')+'" data-act="chooseScene" data-v="'+i+'" aria-label="风景 '+(i+1)+'"><img src="'+u+'"></button>').join('')+'</div>':'')+
 '<div class="eyebrow">显示组件 · '+HomeCanvas.deviceLabel()+'</div><div class="checks">'+Object.entries(widgets).filter(([k])=>themes[db.theme].includes('{{'+k+'}}')).map(([k,v])=>'<label><input type="checkbox" name="'+k+'" '+(HomeCanvas.prefs().hide.includes(k)?'':'checked')+'>'+v+'</label>').join('')+'</div>'+
 options('landing','下滑默认打开',[...db.pages.map(p=>[p.id,p.name]),['@todo','待办']],Todos.destination(db.landing))+options('scale','时钟字号',[[.84,'小'],[1,'标准'],[1.1,'大']],HomeCanvas.prefs().scale)+field('weatherText','天气示例文字',db.weather,'maxlength="18" required')+'<small>时间使用北京时间，时辰与四柱按所选地点推算。天气为示例。</small>',x=>{
 applyPins(x);db.landing=x.landing;pageId=x.landing;HomeCanvas.setPrefs({hide:Object.keys(widgets).filter(k=>themes[db.theme].includes('{{'+k+'}}')?!x[k]:HomeCanvas.prefs().hide.includes(k)),scale:+x.scale});db.weather=x.weatherText.trim()||'多云';redraw('首页设置已保存')
 });mod.classList.add('preferences')
}
function up(){scrollTo({top:0,behavior:motion()})}
function motion(){return matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}
function down(){if(pageId==='home')loadDesk();frameApi()?.repaint(); $('#work').scrollIntoView({behavior:motion()})}

// Only bridge the gap between the cover and the panel. Inside the panel,
// keep normal scrolling, including long lists and nested scroll areas.
let coverWheelTail
function setupCoverScroll() {
 const work=$('#work')
 const blocked=()=>HomeCanvas.editing||HomeCanvas.interacting || gesture || document.querySelector('dialog[open]') ||
  (window.visualViewport?.scale ?? 1)>1.01
 const edge=()=>Math.min(work.offsetTop,document.documentElement.scrollHeight-innerHeight)
 let wheelSum=0, lastWheel=-Infinity, locked=false
 // The pointer can cross into the panel iframe during the same gesture.
 coverWheelTail=()=>{
  const now=performance.now()
  if(!locked||now-lastWheel>180)return false
  lastWheel=now
  return true
 }
 let touching=false, startY=null, settleTimer

 function settle(){
  if(touching || blocked() || Study.longCover())return
  const top=edge(), from=startY
  startY=null
  if(scrollY<=1 || scrollY>=top-1)return
  if(from===null) {
   if(scrollY>=top/2)down()
   else up()
  } else if(from>top+2 || scrollY-from>=10)down()
  else if(from<=1 || from-scrollY>=10)up()
  else down()
 }
 function schedule(){
  clearTimeout(settleTimer)
  if(!touching)settleTimer=setTimeout(settle,100)
 }
 window.addEventListener('scroll',schedule,{passive:true})

 window.addEventListener('wheel',e=>{
  if(Study.longCover())return
  if(e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey ||
     Math.abs(e.deltaY)<=Math.abs(e.deltaX) || blocked())return
  if(e.target.closest('#focusRows')&&$('#focusRows').scrollHeight>$('#focusRows').clientHeight+2)return
  if(e.target.closest('textarea,select,[contenteditable],.season-note,.infoTip'))return
  const now=performance.now()
  if(now-lastWheel>150){locked=false;wheelSum=0}
  lastWheel=now
  // Consume the tail of the same trackpad flick, not the next gesture.
  if(locked){if(e.cancelable)e.preventDefault();return}
  const top=edge()
  if(scrollY>top+1 || (scrollY>=top-1 && e.deltaY>0) || (scrollY<=1 && e.deltaY<0))return
  if(e.cancelable)e.preventDefault()
  if(wheelSum*e.deltaY<0)wheelSum=0
  wheelSum+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  if(Math.abs(wheelSum)<8)return
  locked=true
  startY=null
  if(wheelSum>0)down()
  else up()
 },{passive:false})

 // Let the browser handle touch scrolling and zoom. Decide after the finger
 // lifts, once any native momentum has stopped moving the page.
 window.addEventListener('touchstart',e=>{
  touching=true
  startY=e.touches.length===1 && !blocked()?scrollY:null
 },{passive:true})
 function release(e){
  touching=e.touches.length>0
  if(!touching)schedule()
 }
 window.addEventListener('touchend',release,{passive:true})
 window.addEventListener('touchcancel',release,{passive:true})
}
setupCoverScroll()

function seek(str=''){if(account&&pageId==='notes'&&NoteEntry.search(str))return;if(account&&Modules.virtual(pageId)){showDesk('search',str);return}if(pageId==='home'||(Todos.active()&&db.pages[0].id==='home')){showDesk('search',str);return}if(Todos.active())pageId=db.pages[0].id;category='';q=str;panel();down();$('#find').focus({preventScroll:true})}
function goPage(id){if(id==='home')frameApi()?.go('desk');if(organizing!==id)organizing='';pageId=id;category=q='';panel();if(account&&(id==='notes'||Modules.virtual(id)||id===Modules.page()))$('#work').scrollIntoView({behavior:'instant'});else down()}
function choose(t){if(!themes[+t])return;previewIndex=null;db.theme=+t;save();hero()}
function goLink(i){if(safe(i.url))window.open(safe(i.url),'_blank','noopener,noreferrer')}
function profile(){
 if(account)return syncHome.open()
 show('把布置带到其他设备','<p>当前为游客，改动仅保存在这个浏览器。登录或注册后，可选择带入本机布置。</p><div class="profiles"><a class="solid" href="/login?next=/home">登录</a><a href="/reg?next=/home">创建账号</a></div>')
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el)return
 const a=el.dataset.act,v=el.dataset.v
 const actions={
 seasons:()=>{chooserIndex=previewIndex??currentSolar().scene;chooser()},liveScene,
 pickTerm:()=>{chooserIndex=+v*3+chooserIndex%3;chooser()},pickHou:()=>{chooserIndex=+v;chooser()},
 previewScene:()=>{previewIndex=chooserIndex;closeD();sceneLabels(currentSolar())},
 sceneNext:()=>sceneShift(1),scenePrev:()=>sceneShift(-1),
 phonePreview:()=>HomeCanvas.preview(),arrangeHero:()=>HomeCanvas.start(),down,up,settings:()=>settings(!!el.closest('#bar')),profile,close:closeD,location:locationDialog,records,capture,
 deleteLog:()=>show('删除记录','<p>确定删除这条太阳时记录？</p>',()=>{recordChange({id:v,deleted:true});records()},'删除'),
 office:()=>enterSpace(v,includesText(spaceBy(v).name,q)?'':q),closeOffice:()=>office.close(),officeFilter:()=>{section=v;officeResults();$('#office .g').scrollTop=0},
 theme:()=>choose(v),choose:()=>{choose(v);settings()},chooseScene:()=>{db.scene=+v;save();hero();settings()},
 scene:()=>{db.scene=(db.scene+1)%images.length;save();hero()},
 almanac:()=>{followNow=true;selected=month=highlight=null;let p=db.pages.find(p=>p.items.some(i=>i.kind==='almanac'));if(p)goPage(p.id);else show('时令历书','<div class="calBox"></div>');if(!p)calendar()},
 quick:()=>{let i=shortcuts()[+v];if(i?.kind==='office')launchPin(i.id);else if(i)goLink(i);else showDesk()},
 list:()=>{const p=boardOwner();p.list=!p.list;save();refreshBoard()},
 dashboard:()=>{if(account)Modules.open('monitor')},
 plugin:()=>{if(account)Modules.open(v)},widget:()=>{if(account)goPage(v)},
 filter:()=>{category=v;results()},page:()=>goPage(v),newPage:()=>account?Modules.add():pageEdit(true),pageOptions:()=>pageEdit(false),
 deletePage:()=>confirmD('删除「'+page().name+'」和其中的 '+page().items.length+' 项内容？',()=>{const keep=children(page());db.pages=db.pages.filter(p=>p.id!==pageId);pageId=db.pages[0].id;for(const s of keep)s.parentId=pageId}),
 tasks:()=>{closeD();goPage('@todo')},newTodo:()=>Todos.create(),transfer:()=>TaskTools.transfer(),apiKeys:()=>TaskTools.keys(),add:()=>addMenu(),todo:()=>Todos.start(),fromNote:()=>Todos.fromNote(v),findTodo:()=>Todos.open(v),
 link:()=>edit(),note:()=>edit(null,'note'),edit:()=>edit(v),
 read:()=>{let [,i]=locate(v);if(i.kind==='almanac'){closeD();goPage(locate(v)[0].id);return} Todos.read(i)},
 star:()=>{let [p,i]=locate(v);i.star=!i.star;if(i.star){p.items=p.items.filter(z=>z!==i);p.items.unshift(i);if(p.cells)setCell(p,i.id,0)}save();results();hero();if(office.open)officeResults();toast(i.star?'已置顶':'已取消置顶')},
 remove:()=>{let [p,i]=locate(v);confirmD('确定删除「'+i.title+'」？',()=>{p.items=p.items.filter(x=>x!==i);forgetCell(p,i.id)})},
 addCal:()=>{page().items.unshift({kind:'almanac',title:'时令历书',id:uid(),icon:'CalendarDays'});q='';redraw()},
 removeCal:()=>{if(mod.open){closeD();return}confirmD('从此页移除时令历书？',()=>page().items=page().items.filter(i=>i.kind!=='almanac'))},
 now:()=>{followNow=true;selected=month=null;calendar()},
 prev:()=>calendarMove(-1),next:()=>calendarMove(1),
 day:()=>calendarDay(+v),period:()=>period(+v),
 ...extraActions(v),...boardActions(v),...spaceActions(v)
 }
 actions[a]?.()
})
document.addEventListener('input',e=>{if(e.target.id==='find'){q=e.target.value.trim();results()}})
document.addEventListener('keydown',e=>{
 if(HomeCanvas.editing||mod.open||office.open||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
 if(e.target.matches('input,textarea')){
 if(e.key==='Enter'&&e.target.matches('[data-search]')){e.preventDefault();seek(e.target.value.trim())}
 if(e.key==='Enter'&&e.target.id==='find')$('#results .pageResult,#results .folderBtn,#results .visit')?.click()
 return
 }
 if(e.key==='/'){e.preventDefault();if(scrollY<innerHeight*.55)finder();else if(Todos.active())$('#tdSearch')?.focus();else seek()}
 if(e.key==='Escape'&&!hideHints())up()
})
mod.addEventListener('click',e=>{if(e.target===mod){const r=mod.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeD()}})
