const sceneSrc=i=>i<images.length?images[i]:houArt[i-images.length]
if(seasonalNotes.length!==24||seasonalNotes.some(([name,...notes],i)=>name!==LunarUtil.JIE_QI[i]||notes.length!==4))throw Error('物候顺序有误')
const scenes=['霞映雪峰','松林暮色','旷野斜阳','星河入夜','雪岭流云','雾海金门','云海初晴','林泉透光','雾入深林','雪峰映湖','雨岚深谷','碧水回环']
let previewIndex=null, chooserIndex=0
function sceneInfo(n){
 const t=Math.floor(n/3),h=n%3
 const term=LunarUtil.JIE_QI[t],stage=LunarUtil.HOU[h],phen=LunarUtil.WU_HOU[n]
 return {n,term,stage,phen,hou:stage+' · '+phen,image:db.scenes?.[n]??(images.length+n),termNote:seasonalNotes[t][1],houNote:seasonalNotes[t][h+2]}
}
function displayScene(x){return sceneInfo(previewIndex??x.scene)}
function paintScene(x){
 if(document.body.classList.contains('floatStudy'))return
 const root=$('#view .t2');if(!root)return
 let ss=displayScene(x)
 if(root.dataset.scene===String(ss.n))return
 root.dataset.scene=ss.n
 $('.season-note')?.sync(ss)
 let land=root.querySelector('.land')
 if(!land){
  land=document.createElement('div');land.className='land';land.setAttribute('aria-hidden','true');root.prepend(land)
 }
 const img=document.createElement('img')
 img.alt='';img.fetchPriority='high';img.decoding='async'
 img.style.setProperty('--y','50%')
 img.style.setProperty('--x',(ss.image<images.length?50:(focusX[ss.n]??50))+'%')
 img.style.setProperty('--zoom','1')
 img.onload=()=>{
  if(root.dataset.scene!==String(ss.n))return
  const old=land.querySelector('img:last-child')
  land.append(img)
  if(old){old.classList.add('retiring');setTimeout(()=>old.remove(),900)}
 }
 img.onerror=()=>{
  if(root.dataset.scene!==String(ss.n))return
  if(!img.dataset.fallback){img.dataset.fallback='1';img.src=images[0]}
  else toast('无法加载画面，请检查首页旁的图片目录')
 }
 img.src=sceneSrc(ss.image)
 // A hint never determines the displayed scene. SunClock remains authoritative.
 if(previewIndex===null&&account?.presets){
  const step=ss.n%3
  const until=step===2?x.end:Math.min(x.end,x.begin+(step+1)*5*86400000)
  try{localStorage.setItem('zhixu/scene/'+account.uid,JSON.stringify({path:new URL(img.src).pathname,until}))}catch{}
 }
}
function chooser(){
 const x=currentSolar(),s=sceneInfo(chooserIndex)

 let row=''
 for(let i=0;i<4;i++){
  row+='<div class="seasonRow"><b>'+'春夏秋冬'[i]+'</b>'
  for(let j=0;j<6;j++){
   const t=(i*6+3+j)%24
   row+=btn('pickTerm',LunarUtil.JIE_QI[t],null,(t===Math.floor(chooserIndex/3)?'selected ':'')+(t===Math.floor(x.scene/3)?'current':''),t)
  }
  row+='</div>'
 }
 let phases=[0,1,2].map(h=>{
  const info=sceneInfo(chooserIndex-chooserIndex%3+h)
  return '<button type="button" data-act="pickHou" data-v="'+info.n+'" class="'+(info.n===chooserIndex?'selected':'')+'"><img src="'+sceneSrc(info.image)+'" alt=""><span>'+info.stage+' · '+info.phen+'</span></button>'
 }).join('')
 show('节气与七十二候','<div class="seasonGrid">'+row+'</div><div class="phaseGrid">'+phases+'</div>'+
 '<div class="seasonRead"><p><b>'+s.term+'</b>'+s.termNote+'</p><p><b>'+s.phen+'</b>'+s.houNote+'</p></div>'+
 options('image','为「'+s.term+' · '+s.stage+'」选风景',[[ -1,'本候原画 · '+s.phen],...scenes.map((n,i)=>[i,n])],db.scenes?.[chooserIndex]??-1)+
 '<small>物候取自传统历书，各地风物有早晚。当前为'+x.term+' · '+sceneInfo(x.scene).hou+'。更换风景只影响选中的这一候。预览期间，四柱和时钟仍显示此刻。</small>'+
 '<div class="line">'+btn('liveScene','回到当下','RotateCcw')+btn('previewScene','全屏预览','Image','solid')+'</div>')
 mod.classList.add('seasonModal')
 mod.querySelector('select').onchange=e=>{
  db.scenes??={}
  if(+e.target.value<0)delete db.scenes[chooserIndex]
  else db.scenes[chooserIndex]=+e.target.value
  save();chooser();if(displayScene(currentSolar()).n===chooserIndex)hero()
 }
}
function liveScene(){previewIndex=null;closeD();hero()}
function sceneShift(delta){
 const x=currentSolar()
 previewIndex=((previewIndex??x.scene)+delta+72)%72
 sceneLabels(x)
}
function sceneLabels(x){
 const live=previewIndex==null
 const nav=$('#sceneNav')
 if(!nav)return
 nav.innerHTML=btn('scenePrev','上一候','ChevronLeft','iconOnly')+btn('seasons',live?'节气风景':'预览中','Image','selectSeason')+btn('sceneNext','下一候','ChevronRight','iconOnly')+(live?'':btn('liveScene','回到当下','RotateCcw','revert'))
 tick()
}
// 横图在窄屏上的视觉重心，按候单独校准。
const focusX={0:34,1:60,3:45,4:42,5:56,6:31,7:46,9:38,10:37,11:48,12:49,14:53,15:38,17:40,19:54,21:33,22:41,25:43,26:43,27:32,28:42,29:53,30:36,31:32,33:43,34:46,35:31,37:44,38:41,39:76,40:34,41:33,42:38,44:21,45:37,46:44,47:45,48:27,49:80,50:25,55:39,58:45,59:44,60:39,62:72,63:38,65:59,69:78,70:39,71:36}
function wireSeasonNotes(){
 const anchor=$('.t2-tm'), keys=[anchor.querySelector('h1'),anchor.querySelector('.t2-hou')]
 const note=document.createElement('div')
 note.className='season-note'
 note.id='seasonNote'
 note.hidden=true
 note.setAttribute('role','region')
 note.setAttribute('aria-labelledby','seasonTitle')
 note.innerHTML='<div class="noteHead"><strong id="seasonTitle"></strong><span></span></div><p aria-live="polite"></p><div class="noteWhen"></div><nav aria-label="预览本节气三候"></nav>'
 anchor.append(note)
 let active=0,delay,pinned=false
 const tabs=Array.from({length:3},(_,i)=>{
  const tab=document.createElement('button')
  tab.type='button'
  tab.innerHTML='<small>'+LunarUtil.HOU[i]+'</small><span></span>'
  tab.addEventListener('click',()=>{
   const x=currentSolar(),cur=displayScene(x).n
   const n=cur-cur%3+i
   previewIndex=n===x.scene?null:n
   active=1
   pinned=true
   sceneLabels(x)
   note.sync(sceneInfo(n))
  })
  note.querySelector('nav').append(tab)
  return tab
 })
 note.sync=s=>{
  keys.forEach((key,i)=>{
   key.setAttribute('aria-label',(i?s.hou:s.term)+'，查看'+(i?'物候':'节气')+'介绍')
   key.setAttribute('aria-expanded',String(!note.hidden&&i===active))
  })
  if(note.hidden)return
  note.querySelector('strong').textContent=active?s.phen:s.term
  note.querySelector('.noteHead span').textContent=active?s.term+' · '+s.stage:'太阳黄经 '+((270+15*Math.floor(s.n/3))%360)+'°'
  note.querySelector('p').textContent=active?s.houNote:s.termNote;updateProgress(currentSolar())
  tabs.forEach((tab,i)=>{
   const name=LunarUtil.WU_HOU[s.n-s.n%3+i]
   tab.querySelector('span').textContent=name
   tab.setAttribute('aria-pressed',String(s.n%3===i))
   tab.setAttribute('aria-label','预览'+LunarUtil.HOU[i]+name)
  })
 }
 const sync=()=>note.sync(displayScene(currentSolar()))
 note.hideInfo=()=>{
  clearTimeout(delay)
  if(note.hidden)return
  pinned=false
  note.hidden=true
  keys.forEach(key=>key.setAttribute('aria-expanded','false'))
 }
 function reveal(i,pin){
  clearTimeout(delay)
  for(const other of all('.infoTip:not([hidden])'))other.hideInfo()
  active=i
  pinned=pin
  note.hidden=false
  sync();HomeCanvas.placeTip(note,keys[i])
 }
 keys.forEach((key,i)=>{
  key.tabIndex=0
  key.setAttribute('role','button')
  key.setAttribute('aria-controls',note.id)
  if(!i&&HomeCanvas.prefs().hide.includes('term'))key.hidden=true
  key.addEventListener('pointerenter',e=>{
   if(e.pointerType==='mouse')reveal(i,false)
  })
  key.addEventListener('click',()=>{if(pinned&&active===i)note.hideInfo();else reveal(i,true)})
  key.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();key.click()}
  })
 })
 anchor.addEventListener('pointerenter',()=>clearTimeout(delay))
 anchor.addEventListener('pointerleave',e=>{
  if(e.pointerType==='mouse')delay=setTimeout(note.hideInfo,160)
 })
 anchor.addEventListener('focusout',e=>{if(!anchor.contains(e.relatedTarget))note.hideInfo()})
 anchor.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!note.hidden){
   e.stopPropagation();note.hideInfo();keys[active].focus({preventScroll:true})
  }
 })
 sync()
}
