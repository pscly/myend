const Study=(()=>{
 const logos=/*STUDY*/
 const node=$('#study'),heroBox=$('#hero'),back=$('#backStudy'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const find=s=>node.querySelector(s)
 const str=k=>db?.study?.[k]
 function update(patch){
  db.study={...db.study,...patch}
  save()
 }
 const choice=(k,d)=>str(k)??d
 const lights=()=>document.body.classList.contains('evening')
 const live=()=>document.body.classList.contains('floatStudy')
 const ease='cubic-bezier(.2,.84,.24,1.08)'
 let loaded=false,season=null,art='ink',key='',taskKey='',lastDay='',favKey='',lastPercent=0,spin,dragging
 let muted=false
 const animate=(el,frames,ms=430,e=ease)=>{if(!reduced.matches&&!muted)el.animate(frames,{duration:ms,easing:e})}
 function longCover(){return live()&&heroBox.offsetHeight>innerHeight+25}
 function mode(on){
  const update=()=>{
   document.body.classList.toggle('floatStudy',on)
   node.hidden=!on
   $('#view').inert=on;$('#mast').inert=on
   back.hidden=on
   if(on){draw();requestAnimationFrame(()=>{lens.position();moveNav(find('.floatNav button'))})}
   else{hero();if(season!=null&&db.theme===2){previewIndex=season;sceneLabels(currentSolar())}}
   scrollTo({top:0,behavior:'instant'})
  }
  if(!muted&&!reduced.matches&&document.startViewTransition){
   const dest=on?node:$('#view'),src=on?$('#view'):node
   src.style.viewTransitionName='seasonal'
   document.startViewTransition(()=>{src.style.viewTransitionName='';update();dest.style.viewTransitionName='seasonal'}).finished.finally(()=>dest.style.viewTransitionName='')
  }else update()
 }
 function roll(el,value){
  const txt=String(value)
  if(el.dataset.text===txt)return
  const old=el.dataset.text||''
  el.dataset.text=txt
  const fr=document.createDocumentFragment()
  ;[...txt].forEach((n,i)=>{
   const d=document.createElement('span')
   d.className=n===':'?'colon':'digit'
   d.textContent=n;fr.append(d)
   if(n!==old[i]&&n!==':')animate(d,[{opacity:0,transform:'translateY(65%)'},{opacity:1,transform:'translateY(0)'}],old?340:620)
  })
  el.replaceChildren(fr)
 }
 const lens=(()=>{
  let pos={x:.748,y:.54},capture=null,paint,drawId,suppress=false
  function position(){
   const btn=find('.bubble'),surface=find('.range')
   if(!btn||btn.hidden||!surface.clientWidth)return
   const w=surface.clientWidth,h=surface.clientHeight,r=btn.offsetWidth/2
   const x=Math.max(r+3,Math.min(w-r-3,pos.x*w)),y=Math.max(r+3,Math.min(h-r-3,pos.y*h))
   btn.style.left=x+'px';btn.style.top=y+'px'
   const c=btn.firstChild.getContext('2d'),size=c.canvas.width
   c.clearRect(0,0,size,size)
   const zoom=Math.max(w/surface.width,h/surface.height),X=(x-w/2)/zoom+surface.width/2,Y=(y-h/2)/zoom+surface.height/2
   for(let j=0;j<=18;j++){
    const f=1-.019*j,scale=1.28-.48*Math.pow(1-j/18,4),a=r*f/zoom/scale
    c.save();c.beginPath();c.arc(size/2,size/2,size*f/2,0,2*Math.PI);c.clip()
    c.drawImage(surface,X-a,Y-a,a*2,a*2,size*(1-f)/2,size*(1-f)/2,size*f,size*f);c.restore()
   }
  }
  function make(){
   const el=find('.bubble'),area=find('.vista')
   el.onpointerdown=e=>{
    if(e.button!==0)return
    capture={id:e.pointerId,x:e.clientX,y:e.clientY,rect:area.getBoundingClientRect(),old:pos};suppress=false
    el.setPointerCapture(e.pointerId)
   }
   el.onpointermove=e=>{
    const u=capture;if(!u||u.id!==e.pointerId)return
    const dx=e.clientX-u.x,dy=e.clientY-u.y
    if(Math.hypot(dx,dy)>4)suppress=true
    if(!suppress)return
    pos={x:Math.min(.98,Math.max(.02,u.old.x+dx/u.rect.width)),y:Math.min(.98,Math.max(.02,u.old.y+dy/u.rect.height))}
    cancelAnimationFrame(drawId);drawId=requestAnimationFrame(position)
   }
   el.onlostpointercapture=()=>{
    if(!capture)return
    capture=null
    if(!suppress)return
    position()
    const a=el.getBoundingClientRect()
    if([...area.querySelectorAll('.vistaTime,.currentSeason,.viewStepper,.expandView')].some(b=>{
     const r=b.getBoundingClientRect()
     return r.left<a.right&&a.left<r.right&&r.top<a.bottom&&a.top<r.bottom
    })){
     pos={x:.748,y:.54};position()
     const dest=el.getBoundingClientRect()
     animate(el,[{transform:'translate('+(a.x-dest.x)+'px,'+(a.y-dest.y)+'px)'},{transform:'none'}],350)
    }
   }
   el.onclick=e=>{if(suppress&&e.detail){e.stopPropagation();suppress=false}}
   el.onkeydown=e=>{
    if(e.key==='Home'){pos={x:.748,y:.54};position();e.preventDefault()}
   }
   new ResizeObserver(position).observe(area)
  }
  function paintLand(s){
   const canvas=find('.range'),stamp=[art,s.n,s.image,lights()].join('/')
   if(stamp===key)return
   key=stamp
   const draw=()=>{
    position();animate(canvas,[{opacity:.55,filter:'blur(6px)',scale:1.035},{opacity:1,filter:'blur(0)',scale:1}],560)
   }
   if(art==='ink'){
    landscape(canvas,lights(),s.n%3-1);draw()
   }else{
    const img=paint=new Image()
    paint.onload=()=>{
     if(stamp!==key||img!==paint)return
     canvas.width=paint.naturalWidth;canvas.height=paint.naturalHeight
     canvas.getContext('2d').drawImage(paint,0,0);draw()
    }
    paint.onerror=()=>{
     if(stamp!==key||img!==paint)return
     art='ink';paintLand(s);toast('当候图片暂时不可用，已显示山水')
    }
    paint.src=sceneSrc(s.image)
   }
   find('.vista').classList.toggle('realPic',art==='photo')
   find('.bubble').title=art==='ink'?'拖动透镜 · 轻点看实景':'拖动透镜 · 轻点回到青绿山水'
  }
  return {position,make,paintLand}
 })()
 function time(){
  if(!loaded||!live()||document.hidden)return
  const x=currentSolar(),v=values(x),s=sceneInfo(season??x.scene)
  roll(find('#hours'),v.time);roll(find('#secs'),v.ss)
  const txt=(sel,val)=>{let el=find(sel);if(el.textContent!==val)el.textContent=val}
  txt('#mday',v.date+'  星期'+'日一二三四五六'[new Date(x.civilDay).getUTCDay()])
  txt('#lday',v.lunar);txt('#homeCity',x.city)
  txt('#sName',s.term);txt('#sPhase',s.phen);txt('#sStep',s.stage)
  find('[data-do=live]').hidden=season==null
  txt('.hourChip',x.hour)
  find('#hourPeek').innerHTML='<strong>'+esc(x.city)+' · '+x.hour+'</strong><p>真太阳时　'+x.solarTime+'</p><small>经度修正 '+SunClock.signed(x.lng)+'　均时差 '+SunClock.signed(x.eot)+'</small>'
  const pairs=x.pillars.join('')
  const el=find('.elements')
  if(el.dataset.pairs!==pairs){
   el.dataset.pairs=pairs
   el.innerHTML=x.pillars.map((p,i)=>'<button data-do="pillars" title="'+p[0]+'属'+wx(p[0])+'，'+p[1]+'属'+wx(p[1])+'"><span>'+'年月日时'[i]+'柱</span><div>'+colored(p[0])+colored(p[1])+'</div></button>').join('')
  }
  if(find('#seasonPeek').dataset.n!==String(s.n)){
   find('#seasonPeek').dataset.n=s.n
   find('#seasonPeek').innerHTML='<strong>'+s.term+' · '+s.hou+'</strong><p>'+s.termNote+'</p><p>'+s.houNote+'</p>'
   animate(find('.currentSeason'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}])
  }
  lens.paintLand(s)
  const day=Todos.today()
  if(lastDay!==day&&!dragging&&!TaskCategory.busy()){lastDay=day;tasks()}
 }
 function ring(n){
  const arc=find('.sweep'),pin=find('.pinDot'),num=find('#pct')
  cancelAnimationFrame(spin)
  const start=performance.now(),from=lastPercent
  function step(now){
   const u=muted||reduced.matches?1:Math.min(1,(now-start)/690),f=1-(1-u)**4
   const v=lastPercent=from+(n-from)*f
   arc.style.strokeDasharray=v+' 100'
   pin.setAttribute('transform','rotate('+v*3.6+' 66 66)')
   num.textContent=Math.round(v)
   if(u<1)spin=requestAnimationFrame(step)
  }
  step(start)
 }
 function focus(){return Todos.onHome(db.todo,Todos.today())}
 function pickCategories(){
  const board=db.todo,day=Todos.today(),category=Todos.categories(board)
  const names=['',...board.lists],hidden=new Set(board.homeHidden),counts=new Map()
  for(const t of board.todos)if(Todos.inDay(t,category(t),day)){
   const name=category(t)
   counts.set(name,(counts.get(name)||0)+1)
  }
  show('首页显示分类','<div class="focusPicker"><p>默认待办始终显示。没设日期的默认任务会保留到完成当天结束。</p>'+
   '<div class="focusChoices">'+names.map((name,i)=>'<label><input type="checkbox" name="pick'+i+'" '+(!name?'checked disabled':hidden.has(name)?'':'checked')+'>'+TaskCategory.badge(name)+'<small>今天 '+(counts.get(name)||0)+' 项</small></label>').join('')+'</div>'+
   '<button type="button" id="editCategories">'+ico('Layers',15)+'前往待办管理分类</button></div>',x=>{
    if(board!==db.todo)return toast('待办已同步，请重新选择')
    Todos.setHidden(board,names.filter((name,i)=>name&&!x['pick'+i]))
    Todos.invalidateUndo?.()
    if(!save())return toast('保存失败，请稍后重试')
    closeD();tasks()
   })
  $('#editCategories').onclick=()=>{
   if(mod.querySelector('input:checked:not([checked]),input[checked]:not(:checked)'))return toast('请先保存分类选择')
   closeD();goPage('@todo')
  }
 }
 function tasks(){
  if(dragging)return
  const hidden=new Set(db.todo.homeHidden)
  hidden.delete('')
  const filter=find('.focusFilter')
  filter.classList.toggle('filtered',hidden.size>0)
  filter.title=hidden.size?'首页已隐藏 '+hidden.size+' 个分类':'首页显示分类'
  const category=Todos.categories(db.todo),list=Todos.onHome(db.todo,Todos.today(),category)
  const done=list.filter(t=>t.done).length
  const sig=JSON.stringify([db.todo.lists,list.map(t=>[t.id,t.title,t.important,t.done,category(t)])])
  if(taskKey===sig)return
  taskKey=sig
  find('#numDone').textContent=done;find('#numAll').textContent=list.length
  ring(list.length?Math.round(done*100/list.length):0)
  const box=find('#focusRows'),old=new Map([...box.children].map(n=>[n.dataset.id,n]))
  for(const t of list){
   let row=old.get(t.id)
   if(!row){
    row=document.createElement('div');row.className='checkRow';row.dataset.id=t.id
    row.innerHTML='<button data-do="check" class="doCheck">'+ico('Check',15)+'</button><button class="doTitle" data-do="edit"></button><button type="button" class="tdTag"></button><button class="gripTask" title="拖动排序" aria-label="拖动排序或按上下键">'+ico('GripVertical',16)+'</button>'
   }
   row.classList.toggle('finished',!!t.done)
   row.firstChild.setAttribute('aria-pressed',!!t.done);row.firstChild.setAttribute('aria-label',(t.done?'重新打开':'完成')+t.title)
   const label=row.children[1]
   label.title=t.title
   label.innerHTML='<span>'+esc(t.title)+'</span>'+(t.important?'<i></i>':'')
   TaskCategory.paint(row.querySelector('.tdTag'),category(t),t)
   box.append(row)
   if(!old.has(t.id)&&box.childElementCount<=6)animate(row,[{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'none'}],300)
   old.delete(t.id)
  }
  for(const n of old.values())n.remove()
  if(!list.length)box.innerHTML='<button data-do="add" class="emptyDay">'+ico('Plus')+'添加今天的第一件事</button>'
 }
 function reorder(){
  const box=find('#focusRows')
  const swap=(row,to)=>{
   const others=[...box.children],old=others.map(n=>n.getBoundingClientRect().top)
   const at=others.indexOf(row)
   if(at===to||!others[to])return
   box.insertBefore(row,to>at?others[to].nextSibling:others[to])
   others.forEach((n,i)=>{if(n!==row)animate(n,[{transform:'translateY('+(old[i]-n.getBoundingClientRect().top)+'px)'},{transform:'none'}],260)})
  }
  const commit=()=>{
   const pool=focus(),order=[...box.children].map(n=>pool.find(t=>t.id===n.dataset.id))
   if(order.length!==pool.length||order.some(i=>!i))return
   db.todo.todos=db.todo.todos.map(t=>pool.includes(t)?order.shift():t)
   Todos.invalidateUndo?.();save();panel()
  }
  box.onkeydown=e=>{
   if(!e.target.closest('.gripTask')||!['ArrowUp','ArrowDown'].includes(e.key))return
   e.preventDefault();const n=e.target.closest('.checkRow');swap(n,[...box.children].indexOf(n)+(e.key==='ArrowUp'?-1:1));commit();n.lastChild.focus()
  }
  box.onpointerdown=e=>{
   const grip=e.target.closest('.gripTask')
   if(!grip||e.button!==0)return
   const row=grip.parentNode,boxRect=row.getBoundingClientRect()
   dragging={row,offset:e.clientY-boxRect.top,id:e.pointerId}
   row.classList.add('lift');box.setPointerCapture(e.pointerId);e.preventDefault()
  }
  box.onpointermove=e=>{
   if(!dragging||dragging.id!==e.pointerId)return
   const {row,offset}=dragging,rect=box.getBoundingClientRect()
   const nodes=[...box.children]
   const y=Math.min(rect.bottom-5,Math.max(rect.top+3,e.clientY))-rect.top+box.scrollTop
   if(box.scrollHeight>box.clientHeight){
    if(e.clientY>rect.bottom-10)box.scrollTop+=8
    if(e.clientY<rect.top+10)box.scrollTop-=8
   }
   const idx=Math.min(nodes.length-1,Math.floor(y/(row.offsetHeight+parseFloat(getComputedStyle(box).rowGap))))
   swap(row,idx);row.style.transform='translateY('+(e.clientY-offset-rect.top-row.offsetTop+box.scrollTop)+'px) scale(1.01)'
  }
  box.onlostpointercapture=box.onpointerup=box.onpointercancel=e=>{
   if(!dragging)return
   const {row}=dragging;dragging=null
   row.classList.remove('lift');const transform=row.style.transform;row.style.transform=''
   animate(row,[{transform},{transform:'none'}],310)
   if(e.type==='pointerup')commit();else{taskKey='';tasks()}
  }
 }
 function favs(){
  const links=db.mix.items, byId=new Map(links.map(n=>[n.id,n]))
  const defaults=[...new Set([...db.mix.pins,...links.filter(n=>n.parent==='desk').map(n=>n.id)])]
  return (str('picks')??defaults).map(id=>byId.get(id)).filter(Boolean).slice(0,8)
 }
 function symbolFor(n){
  if(/^data:image\/(png|webp);base64,/.test(n.iconData))
   return iconImage(n.iconData,n.pictureFit,n.pictureZoom,false,n.pictureX,n.pictureY)
  if(n.symbol)return esc(n.symbol)
  const brand=Object.hasOwn(logos,n.name)?logos[n.name]:''
  if(brand&&n.kind==='link'&&n.iconMode!=='preset')return brand
  const fallback={folder:'FolderOpen',note:'NotebookPen',link:'Globe',widget:'LayoutGrid'}
  return ico(document.getElementById('ic'+n.icon)?n.icon:fallback[n.kind],23)
 }
 function dock(){
  const fav=favs(),sig=JSON.stringify(fav)
  if(sig===favKey)return
  favKey=sig
  find('.docks').innerHTML=fav.map(n=>{
   const symbol=symbolFor(n)
   const site=n.kind==='link'&&!n.iconData&&!n.symbol&&sourceOf(n)==='site'&&
    !Object.hasOwn(logos,n.name)?lookupSite(n.url):null
   const probe=site?' data-need-icon="'+esc(site)+'"':''
   return '<button data-do="pin" data-v="'+esc(n.id)+'" title="'+esc(n.name)+'"><i'+probe+' data-logo="'+esc(n.name)+'">'+symbol+'</i><span>'+esc(n.name)+'</span></button>'
  }).join('')||'<button data-do="pick">选择常用入口</button>'
 }
 function draw(){
  if(!loaded||!live())return
  muted=!choice('effects',true)
  node.classList.toggle('still',muted)
  document.body.classList.toggle('zxStill',muted)
  document.body.classList.toggle('evening',choice('night',false))
  find('.sunSwitch').setAttribute('aria-checked',lights())
  const lensButton=find('.bubble'),wasHidden=lensButton.hidden
  lensButton.hidden=!choice('glass',true)
  if(season===null)art=str('art')||'ink'
  time();tasks();dock()
  if(wasHidden&&!lensButton.hidden)lens.position()
 }
 function quickAdd(){
  const names=['',...db.todo.lists],hidden=new Set(db.todo.homeHidden)
  hidden.delete('')
  const choices=names.map(n=>[n,Todos.categoryName(n)+(hidden.has(n)?' · 首页隐藏':'')])
  show('新增今日待办',Todos.titleField('','今天想做什么？')+
   options('bucket','所属分类',choices,'')+
   '<label class="dailyCarry"><input type="checkbox" name="carry" checked>未完成时每天显示<small>默认待办不设截止日期，完成后次日移出首页。</small></label>',x=>{
   const text=Todos.taskText(x.title)
   if(!text)return toast(Todos.tooLong)
   if(!text.title)return toast('请填写任务名称')
   if(db.todo.todos.length>=20000)return toast('清单已满，请先整理任务')
   Todos.invalidateUndo?.()
   db.todo.todos.unshift({...(x.bucket?{bucket:x.bucket}:{}),id:uid(),...text,parent:'',folded:false,important:false,due:!x.bucket&&x.carry?'':Todos.today(),done:0})
   const saved=save();panel();closeD();find('#focusRows').scrollTop=0
   if(saved&&hidden.has(x.bucket))toast('已添加至「'+Todos.categoryName(x.bucket)+'」，该分类在首页隐藏')
  },'添加')
  const form=mod.querySelector('form')
  form.elements.title.oninput=()=>Todos.textHint(form)
  form.elements.bucket.onchange=()=>{form.querySelector('.dailyCarry').hidden=!!form.elements.bucket.value}
  TaskCategory.addShortcut(form)
 }
 function pick(){
  const current=favs().map(n=>n.id)
  show('常用入口','<p>选择最多八项，按勾选顺序排列。</p><div class="pickStudy">'+db.mix.items.map(n=>'<label><input type="checkbox" value="'+esc(n.id)+'" '+(current.includes(n.id)?'checked':'')+'>'+esc(n.name)+'</label>').join('')+'</div>',()=>{
   update({picks:current});closeD();dock()
  })
  mod.querySelector('.pickStudy').onchange=e=>{
   const el=e.target
   if(el.checked){
    if(current.length>=8){el.checked=false;toast('最多保留八个入口');return}
    current.push(el.value)
   }else current.splice(current.indexOf(el.value),1)
  }
 }
 function prefs(){
  show('浮翠 · 外观','<div class="studyOptions"><label><input type="checkbox" name="enabled" '+(choice('enabled',true)?'checked':'')+'>下次打开时默认显示浮翠</label><label><input type="checkbox" name="effects" '+(!muted?'checked':'')+'>动效与数字滚动</label><label><input type="checkbox" name="glass" '+(!find('.bubble').hidden?'checked':'')+'>山水放大镜</label><label><input type="checkbox" name="photo" '+(art==='photo'?'checked':'')+'>使用七十二候实景</label><button type="button" class="solid" id="editOld">进入原版首页，调整组件</button></div>',x=>{
   season=null
   update({enabled:!!x.enabled,effects:!!x.effects,glass:!!x.glass,art:x.photo?'photo':'ink'})
   closeD()
  })
  $('#editOld').onclick=()=>{closeD();mode(false)}
 }
 function moveNav(button){
  const plate=find('.floatNav i')
  plate.style.width=button.offsetWidth+'px';plate.style.transform='translateX('+button.offsetLeft+'px)'
  find('.floatNav').querySelectorAll('button').forEach(el=>el.classList.toggle('hoverNav',button===el))
 }
 async function action(e){
  const el=e.target.closest('[data-do]');if(!el)return
  const act=el.dataset.do,id=el.closest('[data-id]')?.dataset.id,x=currentSolar()
  if(el.closest('.floatNav'))moveNav(el)
  if(act==='night'){
   const night=document.body.classList.toggle('evening');update({night});el.setAttribute('aria-checked',night);time()
  }else if(act==='prefs')prefs()
  else if(act==='me')profile()
  else if(act==='expand')mode(false)
  else if(act==='reveal'){art=art==='ink'?'photo':'ink';update({art});time()}
  else if(act==='home')up()
  else if(act==='desk')goPage('home')
  else if(act==='todo')goPage('@todo')
  else if(act==='notes'||act==='sky'){
   const page=db.pages.find(p=>p.id===act)||db.pages.find(p=>p.items.some(i=>i.kind===(act==='sky'?'almanac':'note')))
   if(page)goPage(page.id)
   else if(act==='sky'){show('时令历书','<div class="calBox"></div>');calendar()}
   else toast('请先在面板添加随手记页面')
  }
  else if(act==='find')finder()
  else if(act==='pin')launchPin(el.dataset.v)
  else if(act==='pick')pick()
  else if(act==='categories')pickCategories()
  else if(act==='add')quickAdd()
  else if(act==='check'){await Todos.load();Todos.studyToggle?.(id);tasks()}
  else if(act==='edit')Todos.open(id)
  else if(act==='prev'||act==='next'||act==='live'){
   const n=((season??x.scene)+(act==='prev'?71:1))%72
   season=act==='live'||n===x.scene?null:n
   art=season===null?(str('art')||'ink'):'photo';time()
  }else if(act==='season'){
   const s=sceneInfo(season??x.scene)
   show(s.term+' · '+s.hou,'<p>'+s.termNote+'</p><p>'+s.houNote+'</p><button type="button" class="solid" id="openGallery">七十二候风景</button>')
   $('#openGallery').onclick=()=>{closeD();mode(false);setTimeout(()=>{chooserIndex=season??x.scene;chooser()},400)}
  }else if(act==='hour'){
   find('#hourPeek').classList.toggle('showHint')
  }else if(act==='pillars'){
   show('四柱五行','<div class="studyPairs">'+x.pillars.map((v,i)=>'<div>'+'年月日时'[i]+'柱　'+colored(v[0],true)+'　'+colored(v[1],true)+'</div>').join('')+'</div><button type="button" class="solid" data-act="records">时辰记录</button>')
  }else if(act==='copy'){
   try{
    await navigator.clipboard.writeText(x.pillars.join(' '))
    el.innerHTML=ico('Check',18);el.classList.add('copied');toast('四柱已复制')
    setTimeout(()=>{el.innerHTML=ico('Copy',18);el.classList.remove('copied')},1650)
   }catch{show('复制四柱','<input readonly value="'+x.pillars.join(' ')+'">');mod.querySelector('input').select()}
  }
 }
 function mount(){
  if(loaded||!account?.presets||window.frameElement?.phoneLayout)return
  loaded=true
  const enabled=choice('enabled',true)
  node.hidden=!enabled;back.hidden=enabled
  document.body.classList.toggle('floatStudy',enabled)
  $('#view').inert=enabled;$('#mast').inert=enabled
  find('#marks').innerHTML=Array.from({length:80},(_,i)=>'<path d="M66 3v'+(i%5?'5':'8')+'" transform="rotate('+i*4.5+' 66 66)"/>').join('')
  node.addEventListener('click',action)
  const nav=find('.floatNav'),reset=()=>moveNav(nav.querySelector('button'))
  nav.onpointerover=nav.onfocusin=e=>{const b=e.target.closest('button');if(b)moveNav(b)}
  nav.onpointerleave=nav.onfocusout=reset
  window.addEventListener('resize',reset);window.addEventListener('scroll',()=>{if(scrollY<20)reset()},{passive:true})
  back.onclick=()=>mode(true)
  document.addEventListener('pointerdown',e=>{if(!e.target.closest('.hourChip'))find('#hourPeek').classList.remove('showHint')})
  document.addEventListener('keydown',e=>{if(e.key==='Escape')find('#hourPeek').classList.remove('showHint')})
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()})
  reorder();lens.make();draw();reset()
  setInterval(time,1000)
 }
 return {mount,draw,longCover,quickAdd,busy:()=>!!dragging}
})()
