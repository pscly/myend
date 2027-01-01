// All dates in the calendar are Beijing calendar dates stored as UTC fields.
// Only day/hour pillars and the highlighted shichen follow the selected longitude.
const DAY=86400000,CST=8*3600000
let followNow=true,highlight=null
const stamp=ms=>new Date(ms+CST).toISOString().slice(5,16).replace('-','月').replace('T','日 ')
const dayKey=ms=>new Date(ms+CST).toISOString().slice(0,10)
const matchItem=(i,term)=>[i.title,i.note,i.group,i.url].some(v=>includesText(v,term))
function phase(x){
 const start=x.begin+x.scene%3*5*DAY
 const finish=x.scene%3===2?x.end:start+5*DAY
 const next=sceneInfo((x.scene+1)%72)
 return {progress:(x.ms-start)/(finish-start),start,finish,day:1+Math.floor((x.ms-start)/DAY),next}
}
function phaseText(x){
 const {day,finish,next}=phase(x)
 return '本候第 '+day+' 天 · '+stamp(finish)+' 进入'+(next.term!==x.term?next.term+' · ':'')+next.phen
}
function updateProgress(x){
 const track=$('.v4-vtrack')
 if(!track)return
 const preview=previewIndex!==null
 track.hidden=preview||HomeCanvas.prefs().hide.includes('hou')
 if(!track.hidden){
  const {progress}=phase(x)
  const percent=Math.min(100,Math.max(0,progress*100)).toFixed(2)+'%'
  if(track.style.getPropertyValue('--elapsed')!==percent)track.style.setProperty('--elapsed',percent)
 }
 const label=$('.noteWhen')
 if(label&&!$('#seasonNote').hidden){
  const description=preview?'预览中 · 时钟与四柱仍为此刻':phaseText(x)
  if(label.textContent!==description)label.textContent=description
 }
}
function enhanceHero(t){
 const mast=$('#mast')
 const themes=mast.querySelector('.switcher')
 const right=mast.querySelector('.right')
 const bar=document.createElement('nav')
 bar.className='v4-bar';bar.setAttribute('aria-label','首页工具')
 bar.innerHTML='<div class="v4-theme"><button type="button" class="themeNow" aria-controls="themePop" aria-expanded="false" aria-label="切换主题，当前'+names[t]+'"><i></i>'+names[t]+ico('ChevronDown',13)+'</button></div>'
 themes.id='themePop';themes.hidden=true
 bar.firstChild.append(themes)
 mast.append(bar)
 const toggle=bar.querySelector('.themeNow')
 toggle.onclick=()=>{themes.hidden=!themes.hidden;toggle.setAttribute('aria-expanded',String(!themes.hidden))}
 bar.firstChild.addEventListener('focusout',e=>{if(!bar.firstChild.contains(e.relatedTarget))collapseThemes()})
 if(!account?.presets)bar.firstChild.remove()
 if(t===2){
  const sceneNav=$('#sceneNav')
  bar.append(sceneNav)
  $('.t2-act').remove()
  const title=$('.t2-hou')
  title.insertAdjacentHTML('beforeend','<span class="v4-vtrack" aria-hidden="true"></span>')
  title.hidden=HomeCanvas.prefs().hide.includes('hou')
  $('.pillarZone').hidden=HomeCanvas.prefs().hide.includes('pillars')
  $('.t2-t sup').hidden=HomeCanvas.prefs().hide.includes('ss')
  $('.almanac').hidden=HomeCanvas.prefs().hide.includes('date')&&HomeCanvas.prefs().hide.includes('lunar')
  bar.insertAdjacentHTML('beforeend',btn('records','时辰记录','History','iconOnly'))
  updateProgress(currentSolar())
 }
 bar.insertAdjacentHTML('beforeend','<span class="v4-sep"></span>'+btn('finder','快捷搜索 ( / )','Search','iconOnly'))
 if(t!==2)bar.insertAdjacentHTML('beforeend',btn('records','时辰簿','History','iconOnly'))
 bar.append(...right.children)

 right.remove()
 if(account)syncHome.paint();else bar.querySelector('.avatar').setAttribute('aria-label','登录或注册')
}
function collapseThemes(){
 const pop=$('#themePop')
 if(!pop||pop.hidden)return false
 pop.hidden=true;$('.themeNow').setAttribute('aria-expanded','false')
 return true
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.v4-theme'))collapseThemes()})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&collapseThemes()){e.stopImmediatePropagation();$('.themeNow').focus()}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!e.isComposing&&!office.open&&!mod.open){
  e.preventDefault();finder()
 }
},true)
function extraActions(v){
 return {finder,openPin:()=>{closeD();launchPin(v)},look:()=>{if(!account?.presets){closeD();show('物候风景','<img class="previewHou" alt="物候风景" src="'+esc(houArt[+v])+'">');return}previewIndex=+v;closeD();if(db.theme!==2){db.theme=2;save()}hero();up()},
  searchBook:()=>{closeD();NoteEntry.find(v)},
  findPage:()=>{closeD();goPage(v)}, findOffice:()=>{closeD();openOffice(v)},
  findNote:()=>{const [p,i]=locate(v);closeD();if(isFolder(p)){enterSpace(p.id,i.title);return}goPage(p.id);if(i.kind==='note')Todos.read(i)}}
}
function finder(){
 collapseThemes()
 show('快捷搜索','<label class="fastBox">'+ico('Search')+'<input type="search" id="fast" placeholder="搜内容或拼音首字母，如 ssj" autocomplete="off" aria-label="快捷搜索" autofocus></label><div id="hits"></div><small>↑ ↓ 选择　回车打开　Esc 收起</small>')
 mod.classList.add('finder')
 const input=$('#fast'), hits=$('#hits')
 let cursor=0
 function draw(){
  const term=input.value.trim(),items=[]
  function add(action,id,title,detail,icon,url){
   const tag=url?'a':'button', attrs=url?'href="'+esc(safe(url))+'" rel="noreferrer noopener" target="_blank"':'type="button" data-act="'+action+'" data-v="'+esc(id)+'"'
   items.push({rank:TextSearch.rank(title,term),html:'<'+tag+' '+attrs+'>'+(typeof icon==='object'?compactIcon(icon):ico(icon,18))+'<strong>'+esc(title)+'</strong><small>'+esc(detail)+'</small></'+tag+'>'})
  }
  for(const s of spaces().filter(s=>!isMixed(s))){
   const count=s.items.filter(i=>matchItem(i,term)).length
   if(includesText(s.name,term)||count)add('findSpace',s.id,s.name,term&&count?count+' 项匹配':'打开小窗',s)
  }
  for(const n of db.mix.items){
   const fields=[n.name,n.url,n.text,n.tag,n.group,...(n.tasks||[]).map(t=>t.name)]
   if(term?(fields.some(v=>includesText(v,term))||(/\s/.test(term)&&includesText(fields.join(' '),term))):db.mix.pins.includes(n.id))
    add('openPin',n.id,n.name,'快捷访问',n.kind==='folder'?'FolderOpen':'Link2')
  }
  const list=db.pages.filter(p=>p.id!=='home').flatMap(p=>p.items.map(i=>({p,i}))).filter(({i})=>i.kind!=='almanac'&&(term?matchItem(i,term):i.star))
  list.sort((a,b)=>Number(!!b.i.star)-Number(!!a.i.star))
  for(const {i,p} of list)add('findNote',i.id,i.title,p.name,i,i.kind==='link'?i.url:null)
  if(includesText('待办 今日待办 清单 分类 todo',term))add('tasks','','待办','全部分类','ListChecks')
  if(term)for(const h of Todos.search(term))add('findTodo',h.key,h.title,h.detail,'ListChecks')
  for(const p of db.pages)if(includesText(p.name,term))add('findPage',p.id,p.name,'页面','PanelsTopLeft')
  if(term)for(let n=0;n<72;n++){
   const s=sceneInfo(n)
   if(includesText(s.term+s.stage+s.phen,term))add('look',n,s.phen,s.term+' · '+s.stage,'Image')
  }
  if(term)items.sort((a,b)=>a.rank-b.rank)
  // Opening the finder alone must not fetch the private notebook.
  if(term&&account&&db.pages.some(p=>p.id==='notes')){
   add('searchBook',term,'在随手记中搜索',term,'NotebookPen')
  }
  hits.innerHTML=items.map(i=>i.html).join('')||'<small>没有匹配内容，换一个词试试。</small>'
  hits.style.setProperty('--rows',Math.max(2,Math.min(items.length,9))*48+'px')
  cursor=0;paint();hits.scrollTop=0
 }
 function paint(){
  const rows=hits.querySelectorAll('a,button')
  if(!rows.length)return
  cursor=(cursor+rows.length)%rows.length
  rows.forEach((el,j)=>el.classList.toggle('current',j===cursor))
  rows[cursor].scrollIntoView({block:'nearest'})
 }
 input.oninput=draw
 input.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();closeD();return}
  if(e.key==='Enter'){e.preventDefault();hits.querySelector('.current')?.click()}
  if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();cursor+=e.key==='ArrowDown'?1:-1;paint()}
 }
 hits.addEventListener('click',e=>{if(e.target.closest('a'))closeD()})
 input.focus();draw()
}
function calendarDay(n){
 const date=month+(n-1)*DAY
 followNow=dayKey(date-CST)===currentSolar().civilDay
 selected=followNow?null:date
 highlight=null;calendar()
}
function calendarMove(delta){
 const d=new Date(month)
 const y=d.getUTCFullYear(),m=d.getUTCMonth()+delta
 const last=new Date(Date.UTC(y,m+1,0)).getUTCDate()
 selected=Date.UTC(y,m,Math.min(last,new Date(selected).getUTCDate()))
 month=Date.UTC(y,m,1);followNow=false;highlight=null;calendar()
}
function calendar(){
 const box=$('.calBox')
 if(!box)return
 const now=currentSolar()
 if(followNow||selected==null){selected=Date.parse(now.civilDay+'T00:00:00Z');highlight=null}
 const date=new Date(selected),y=date.getUTCFullYear(),m=date.getUTCMonth()
 month=Date.UTC(y,m,1)
 const time=followNow?now.ms:selected-CST+DAY/2
 const x=followNow?now:currentSolar(time),s=sceneInfo(x.scene)
 const length=new Date(Date.UTC(y,m+1,0)).getUTCDate()
 let html=''
 for(let j=1;j<=length;j++){
  const day=Solar.fromYmd(y,m+1,j).getLunar(),term=day.getJieQi()
  const sub=term||(day.getDay()===1?day.getMonthInChinese()+'月':day.getDayInChinese())
  const focus=selected===month+(j-1)*DAY
  html+='<button type="button" data-act="day" data-v="'+j+'" aria-pressed="'+focus+'" class="'+(focus?'today ':'')+(term?'jie':'')+'" style="'+(j===1?'grid-column-start:'+(1+new Date(month).getUTCDay()):'')+'">'+j+'<small>'+sub+'</small></button>'
 }
 const {progress}=phase(x)
 const intro=followNow?'此刻':'北京 12:00'
 const head='<div class="calTop">'+btn('prev','上月','ChevronLeft','iconOnly')+'<b>'+y+' 年 '+(m+1)+' 月</b>'+btn('next','下月','ChevronRight','iconOnly')+'</div>'
 const body='<div class="days">'+'日一二三四五六'.split('').map(n=>'<small>'+n+'</small>').join('')+html+'</div>'
 const shown=sceneSrc(s.image)
 const span=phase(x)
 const timing=stamp(span.start)+' 至 '+stamp(span.finish)
 const cover='<button class="v4-banner" data-act="look" data-v="'+s.n+'" aria-label="在首页预览'+s.phen+'"><img alt="" src="'+shown+'"><span class="stamp">'+s.stage+'</span><span class="v4-bannerText">'+s.term+' · '+s.phen+'</span>'+ico('ArrowUpRight')+'</button>'
 const caption='<div class="v4-meta">'+x.civilDay+'　'+intro+' · 农历'+x.civilLunar+'</div><div class="v4-hprog"><i style="width:'+progress*100+'%"></i></div><p class="v4-desc">'+s.houNote+'</p><small>本候　'+timing+'（北京）</small>'
 const solar='<div class="v4-local">'+esc(x.city)+' · 真太阳时辰　'+x.hour+'　'+x.pillars[3]+'</div><div class="hours">'+[...branches].map((b,i)=>'<button type="button" data-act="period" data-v="'+i+'">'+b+'</button>').join('')+'</div><p id="period"></p>'
 box.innerHTML='<div class="cal">'+head+body+'<div class="line">'+btn('now','今天','Calendar')+btn('removeCal',mod.open?'关闭':'移除历书',mod.open?'X':'Trash2')+'</div></div><div class="reading">'+cover+caption+solar+'</div>'
 box.dataset.live=now.civilDay+now.scene+now.hour+now.pillars.join('')
 period(highlight??branches.indexOf(x.hour[0]),false)
}

function period(i,manual=true){
 if(manual)highlight=i
 $('#period').textContent=branches[i]+'时　'+pad((i*2+23)%24)+':00 – '+pad(i*2+1)+':00 · 按真太阳时'
 all('.hours button').forEach((b,k)=>b.classList.toggle('now',k===i))
}
