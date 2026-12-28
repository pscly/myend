const cities={'成都':104.0665,'重庆':106.5516,'北京':116.4074,'上海':121.4737,'广州':113.2644,'深圳':114.0579,'杭州':120.1551,'武汉':114.3054,'南京':118.7969,'西安':108.9398,'苏州':120.5853,'昆明':102.8329,'长沙':112.9388,'郑州':113.6254,'青岛':120.3826,'天津':117.2,'香港':114.1694,'台北':121.5654,'拉萨':91.1322,'乌鲁木齐':87.6168}
const currentSolar=(ms=Date.now())=>SunClock.calc(ms,db.place,db.rule)
const wx=ch=>LunarUtil.WU_XING_GAN[ch]||LunarUtil.WU_XING_ZHI[ch]
function colored(ch,withLabel=false){
 const element=wx(ch)
 return '<b data-wx="'+element+'" aria-label="'+ch+'属'+element+'">'+ch+(withLabel?element:'')+'</b>'
}
function pillarText(x){
 return x.pillars.map((pair,i)=>'<div><small>'+'年月日时'[i]+'柱</small>'+colored(pair[0])+colored(pair[1])+'</div>').join('')
}
function coloredPairs(x){
 return x.pillars.map(pair=>colored(pair[0])+colored(pair[1])).join('　')
}
function values(x){
 const [,m,d]=x.civilDay.split('-')
 return {...x,...displayScene(x),date:+m+'月'+(+d)+'日',lunar:'农历'+x.civilLunar,
 time:x.civil.slice(0,5),ss:x.civil.slice(-2),ganzhi:x.pillars[0]+'年',weather:db.weather}
}
function solarDetail(x){
 const hour=branches.indexOf(x.hour[0])*2
 const label=selector=>document.getElementById(selector)
 label('hourLabel').textContent=x.hour+' · '+x.pillars[3]
 label('hourRange').textContent=pad((hour+23)%24)+':00 – '+pad(hour+1)+':00'
 label('solarExact').textContent=x.solarTime
 label('placeLabel').textContent=x.city+' · '+x.longitude
 label('solarDate').textContent=x.solarDay
 label('solarLon').textContent=SunClock.signed(x.lng)
 label('solarEot').textContent=SunClock.signed(x.eot)
 label('solarDiff').textContent=(x.difference<0?'慢 ':x.difference>0?'快 ':'')+Math.floor(Math.abs(x.difference)/60)+' 分 '+pad(Math.abs(x.difference)%60)+' 秒'
}
function wireHints(){
 const hints=[['.clockZone','#hourButton','#solarTip'],['.pillarZone','.pillars','#elementTip']]
 for(const [zone,trigger,pop] of hints){
  const root=$(zone),key=$(trigger),tip=$(pop)
  let tapped=false
  const setOpen=open=>{
   if(open){
    $('.season-note')?.hideInfo()
    for(const other of all('.infoTip:not([hidden])'))if(other!==tip)other.hideInfo()
    if(pop==='#solarTip')solarDetail(currentSolar())
   } else tapped=false
   tip.hidden=!open
   if(open)HomeCanvas.placeTip(tip,pop==='#solarTip'?$('.t2-t'):key)
   key.setAttribute('aria-expanded',String(open))
  }
  tip.hideInfo=()=>setOpen(false)
  root.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!key.hidden)setOpen(true)})
  root.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')setOpen(false)})
  root.addEventListener('pointerover',e=>{
   if(e.pointerType!=='mouse'||key.hidden)return
   if(e.target.closest('[data-act=location]'))setOpen(false)
   else if(tip.hidden&&(e.target.closest('.t2-t,.t2-mt,.pillars')))setOpen(true)
  })
  key.addEventListener('focus',()=>{if(key.matches(':focus-visible'))setOpen(true)})
  key.addEventListener('blur',()=>setOpen(false))
  root.addEventListener('click',e=>{
   if(e.target.closest('[data-act=location],.infoTip')||key.hidden)return
   if(e.pointerType==='mouse'&&!tip.hidden){setOpen(false);return}
   tapped=!tapped
   setOpen(tapped)
  })
  if(key.getAttribute('role')==='button')key.addEventListener('keydown',e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();key.click()}
  })
 }
}
function hideHints(){
 const open=all('#view :is(.infoTip,.season-note):not([hidden])')
 open.forEach(el=>el.hideInfo())
 return open.length>0
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.clockZone,.pillarZone,.t2-tm')||e.target.closest('[data-act=location]'))hideHints()})
window.addEventListener('scroll',hideHints,{passive:true})
window.addEventListener('blur',hideHints)
function tick(){
 if(document.hidden)return
 const x=db.theme===2?currentSolar():null,v=x?values(x):today()
 all('#view [data-val]').forEach(el=>{const n=v[el.dataset.val];if(el.textContent!==n)el.textContent=n})
 if(x){
 paintScene(x);updateProgress(x);const p=$('.pillars')
 if(p.dataset.key!==x.pillars.join('')+x.term){
  p.innerHTML=pillarText(x);p.dataset.key=x.pillars.join('')+x.term
  $('.elementPairs').innerHTML=x.pillars.map((pair,i)=>'<div><small>'+'年月日时'[i]+'柱</small>'+colored(pair[0],true)+colored(pair[1],true)+'</div>').join('')
 }
 }
 if(db.theme!==2&&$('.addedPillars')&&$('.addedPillars').dataset.key!==v.pillars.join('')){const p=$('.addedPillars');p.dataset.key=v.pillars.join('');p.innerHTML=pillarText(v)}
 if(followNow&&$('.calBox')){
  const live=x||currentSolar()
  if($('.calBox').dataset.live!==live.civilDay+live.scene+live.hour+live.pillars.join(''))calendar()
 }
 if(x&&!$('#solarTip').hidden)solarDetail(x)
 if($('#placePreview')&&mod.open)placePreview()
 if($('#recordLive')&&mod.open)$('#recordLive').textContent=currentSolar().solarTime
}
function placePreview(){
 const f=mod.querySelector('form'),el=$('#placePreview')
 const lon=f.elements.lon.valueAsNumber,city=f.elements.city.value.trim()
 if(!city||!Number.isFinite(lon)||Math.abs(lon)>180){el.textContent='请填写地名和有效经度';return}
 const x=SunClock.calc(Date.now(),{city,lon},f.elements.rule.value)
 el.innerHTML='<div class="line"><span>真太阳时</span><span>'+esc(x.solarDay)+'</span></div><b>'+x.solarTime+'</b><div>'+coloredPairs(x)+'</div><small>经度修正 '+SunClock.signed(x.lng)+'　均时差 '+SunClock.signed(x.eot)+'</small>'
}
function locationDialog(){
 const preset=cities[db.place.city]===db.place.lon?db.place.city:'custom'
 show('选择位置',options('preset','城市参考点',[...Object.keys(cities).map(n=>[n,n]),['custom','自定义地点']],preset)+
 '<div class="pair">'+field('city','显示名称',db.place.city,'required maxlength="12"')+field('lon','经度（东正西负）',db.place.lon,'type="number" step="any" min="-180" max="180" required')+'</div>'+
 '<div class="placePreview" id="placePreview"></div>'+
 options('rule','日柱换日方式',[['midnight','子正换日 · 真太阳时 00:00'],['zi','子初换日 · 真太阳时 23:00']],db.rule)+
 '<small>年柱以立春为界，月柱按交节时刻切换。日柱按所选规则，时柱按真太阳时，晚子时的时干按次日推算。城市经度是参考值，可按实际位置调整。设置仅保存在此浏览器。</small>',x=>{
 if(!x.city.trim()||!Number.isFinite(+x.lon)||Math.abs(+x.lon)>180)return toast('请检查地名和经度')
 db.place={city:x.city.trim(),lon:+x.lon};db.rule=x.rule;redraw('已记住位置 · '+db.place.city)
 },'保存位置')
 const f=mod.querySelector('form'),inputs=f.elements
 f.oninput=e=>{
 const pick=inputs.preset.value
 if(e.target===inputs.preset&&pick!=='custom'){inputs.city.value=pick;inputs.lon.value=cities[pick]}
 if([inputs.city,inputs.lon].includes(e.target))inputs.preset.value='custom'
 placePreview()
 }
 placePreview()
}
function records(){
 const v=currentSolar()
 show('时辰簿','<div class="placePreview"><div class="line"><span>'+esc(v.city)+' · '+v.longitude+'</span><span>'+v.solarDay+'</span></div><b id="recordLive">'+v.solarTime+'</b><small>点击下方按钮，保存当前时刻与四柱。</small></div>'+btn('capture','记下此刻','Bookmark','solid')+
 journalTools()+'<div class="loglist">'+db.records.map(i=>'<article><div class="line"><strong>'+esc(i.city)+' · '+esc(i.solarTime)+'</strong>'+btn('deleteLog','删除这条记录','Trash2','iconOnly',i.id)+'</div><div>'+coloredPairs(i)+'</div><small>真太阳日 '+esc(i.solarDay)+' · '+esc(i.longitude)+' · '+(i.rule==='zi'?'子初':'子正')+'换日<br>北京时间 '+esc(i.civilDay)+' '+esc(i.civil)+'</small></article>').join('')+'</div>')
}
function capture(){
 const v=currentSolar()
 if(db.records[0]?.civil===v.civil&&db.records[0]?.civilDay===v.civilDay&&db.records[0]?.lon===v.lon)return
 recordChange({...v,id:uid()});records()
}
