// The personal build embeds only rasterized public icons. URLs with paths and queries never enter the icon lookup.
const includedSites=account?.sites||/*SITES*/
const siteResults=new Map(),sitePending=new Map()
const sourceOf=i=>i.iconMode||(i.kind==='link'&&!i.symbol?'site':'preset')
function lookupSite(value){
 const url=safe(value)
 if(!url)return null
 const u=new URL(url),host=u.hostname.toLowerCase().replace(/\.$/,'')
 if(!host.includes('.')||!/^([a-z0-9-]+\.)+[a-z]{2,63}$/.test(host)||/\.(local|internal|localhost|lan|home|test|invalid|onion|arpa)$/.test(host)||u.port)return null
 return host
}
function includedIcon(host){
 if(!host)return null
 if(Object.hasOwn(includedSites,host))return includedSites[host]
 return null
}
function availableIcon(host){
 return host&&(siteResults.get(host)?.icon||includedIcon(host))
}
const percent=v=>v==null||v===''||!Number.isFinite(+v)?50:Math.min(100,Math.max(0,+v))
function iconImage(src,fit='contain',scale=1,small=false,x=50,y=50){
 const anchor=percent(x)+'% '+percent(y)+'%'
 return '<img alt="" draggable="false" class="tilePicture'+(small?' insetIcon':'')+'" referrerpolicy="no-referrer" src="'+esc(src)+'" style="object-fit:'+ (fit==='cover'?'cover':'contain')+';object-position:'+anchor+';transform-origin:'+anchor+';transform:scale('+Math.max(1,Math.min(2.5,+scale||1))+')">'
}
function iconBadge(i,mini,fallback){
 const mode=sourceOf(i),host=mode==='site'?lookupSite(i.url):null
 const art=availableIcon(host)
 let html=fallback,style='',attr=''
 if(mode==='upload'&&i.iconData?.startsWith('data:image/')){
  html=iconImage(i.iconData,i.pictureFit,i.pictureZoom,false,i.pictureX,i.pictureY);style=' photoBadge'
 }else if(host){
  if(art){html=siteImage(art,fallback);style=' siteBadge'}
  else attr=' data-need-icon="'+esc(host)+'"'
 }
 return '<span class="'+(mini?'miniIcon':'appIcon')+style+'"'+attr+' style="--tile:'+ink(i)+'">'+html+'</span>'
}
function compactIcon(i){
 return '<span class="compactIcon">'+badge(i,true)+'</span>'
}
function badgeMark(i){
 if(sourceOf(i)!=='site'||i.kind!=='link')return ''
 const host=lookupSite(i.url)
 if(!host||!containers().some(p=>p.items.some(o=>o!==i&&o.id!==i.id&&sourceOf(o)==='site'&&lookupSite(o.url)===host)))return ''
 return '<span class="kindBadge" style="--tile:'+ink(i)+'">'+ico(i.icon||'Link2',13)+'</span>'
}
function imageProbe(src){
 return new Promise(resolve=>{
  const img=new Image()
  img.fetchPriority='low'
  img.referrerPolicy='no-referrer'
  const finish=ok=>{clearTimeout(limit);img.onload=img.onerror=null;resolve(ok)}
  const limit=setTimeout(()=>{finish(false);img.removeAttribute('src')},3200)
  img.onload=()=>finish(img.naturalWidth>=12&&img.naturalHeight>=12)
  img.onerror=()=>finish(false)
  img.src=src
 })
}
// Prioritize the cover. Limit concurrent cross-site probes even for large folders.
const iconQueue=[]
let iconSlots=3
async function probeWhenReady(){
 if(document.readyState!=='complete')await new Promise(resolve=>window.addEventListener('load',resolve,{once:true}))
 if('requestIdleCallback' in window)await new Promise(resolve=>requestIdleCallback(resolve,{timeout:800}))
 if(iconSlots>0)iconSlots--
 else await new Promise(resolve=>iconQueue.push(resolve))
}
async function getSiteIcon(host,force=false){
 if(!host)return null
 const cached=availableIcon(host)
 if(!force&&cached)return cached
 if(!navigator.onLine)return cached
 if(sitePending.has(host))return sitePending.get(host)
 if(!force&&siteResults.get(host)?.retry>Date.now())return null
 const pending=(async()=>{
  if(!force)await probeWhenReady()
  try{
   for(const path of ['/favicon.ico','/favicon.svg','/favicon.png','/apple-touch-icon.png']){
    const src='https://'+host+path+(force?'?v='+Date.now():'')
    if(await imageProbe(src)){
     const icon={src,padded:true}
     siteResults.set(host,{icon})
     return icon
    }
   }
   if(!cached)siteResults.set(host,{retry:Date.now()+120000})
   return null
  }finally{
   if(!force){
    if(iconQueue.length)iconQueue.shift()()
    else iconSlots++
   }
  }
 })()
 sitePending.set(host,pending)
 try{return await pending}finally{sitePending.delete(host)}
}
function siteImage(icon,fallback){
 const image=iconImage(icon.src,'contain',1,icon.padded)
 return icon.src.startsWith('https:')?image+'<template>'+fallback+'</template>':image
}
// The actual image can still fail after a successful probe, e.g. a connection drops.
document.addEventListener('error',e=>{
 const img=e.target
 if(!img.matches?.('.siteBadge > img.tilePicture'))return
 const node=img.parentElement,template=node.querySelector('template')
 if(!template)return
 const host=lookupSite(img.src)
 if(siteResults.get(host)?.icon?.src===img.src)siteResults.set(host,{retry:Date.now()+120000})
 node.classList.remove('siteBadge')
 node.replaceChildren(template.content.cloneNode(true))
 if(host)node.dataset.needIcon=host
 const status=node.closest('.iconStudio')?.querySelector('.siteState')
 if(status){status.textContent='加载失败，使用备用图案';status.dataset.state='fallback'}
},true)
function hydrateIcon(node){
 const host=node.dataset.needIcon
 if(!host||!node.isConnected||lookupSite('https://'+host)!==host||node.closest('.iconStudio'))return
 getSiteIcon(host).then(icon=>{
  if(!icon||!node.isConnected||node.dataset.needIcon!==host)return
  node.classList.add('siteBadge');node.innerHTML=siteImage(icon,node.innerHTML)
  delete node.dataset.needIcon
 })
}
const iconObserver=new MutationObserver(records=>{
 for(const record of records)for(const node of record.addedNodes){
  if(node.nodeType!==1)continue
  if(node.dataset.needIcon)hydrateIcon(node)
  node.querySelectorAll('[data-need-icon]').forEach(hydrateIcon)
 }
})
iconObserver.observe(document.body,{childList:true,subtree:true})
window.addEventListener('online',()=>{siteResults.forEach((v,h)=>{if(!v.icon)siteResults.delete(h)});all('[data-need-icon]').forEach(hydrateIcon)})
const uploadLimit=8*1024*1024
async function reduceUpload(file){
 if(!file||!file.size||file.size>uploadLimit)throw Error('请选一张不超过 8 MB 的图片')
 if(!/^image\/(png|jpeg|webp|gif|x-icon|vnd.microsoft.icon)$/i.test(file.type))throw Error('请选择 PNG、JPG、WebP、GIF 或 ICO 图片')
 let bitmap
 try{bitmap=await createImageBitmap(file)}catch{throw Error('图片解码失败，请换一张图片')}
 try{
  if(bitmap.width*bitmap.height>32000000)throw Error('像素过高，建议先缩小图片')
  const ratio=Math.min(1,320/Math.max(bitmap.width,bitmap.height))
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio))
  const ctx=canvas.getContext('2d')
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(bitmap,0,0,canvas.width,canvas.height)
  let data=canvas.toDataURL('image/webp',.90)
  if(data.length>64000)data=canvas.toDataURL('image/webp',.73)
  if(data.length>100000)throw Error('图片复杂度较高，请换一张更小的图')
  return data
 }finally{bitmap.close()}
}
function iconStudio(i){
 const site=i.kind==='link'
 const modes=[...(site?[['site','网站图标']]:[]),['upload','本地图片'],['preset','手选图案']]
 return '<section class="iconStudio" aria-label="图标设置"><div class="iconStudio-box" id="styleDemo"></div><div class="iconStudio-main">'+
 '<div class="iconStudio-tabs" role="group" aria-label="图标来源">'+modes.map(([v,t])=>'<button type="button" class="iconStudio-tab" data-source="'+v+'">'+t+'</button>').join('')+'</div>'+
 '<input type="hidden" name="iconMode"><input type="hidden" name="pictureFit"><input type="hidden" name="pictureX"><input type="hidden" name="pictureY"><input type="hidden" name="iconData">'+
 (site?'<div class="iconStudio-pane" data-pane="site"><div class="iconStudio-row"><span role="status" class="siteState"></span><button type="button" class="refreshSite" aria-label="重新获取网站图标">'+ico('RotateCcw',14)+'刷新</button></div><small>只向网站根目录请求常用图标，不提交收藏路径或参数。</small></div>':'')+
 '<div class="iconStudio-pane" data-pane="upload"><div class="iconStudio-row"><button class="pickImage" type="button">'+ico('ImagePlus',16)+'选择图片</button><input type="file" name="uploadIcon" hidden accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon,.ico"><div class="iconStudio-seg"><button type="button" data-fit="contain">适应</button><button type="button" data-fit="cover">铺满</button></div></div>'+
 '<label class="iconStudio-zoom">缩放<input name="pictureZoom" type="range" min="1" max="2.5" step=".05"><output></output></label><div class="iconStudio-row"><small class="uploadState" role="status"></small><button class="clearPicture" type="button">移除</button></div></div>'+
 '<div class="iconStudio-pane" data-pane="preset"><small>选图案与配色，也可以输入文字或表情。</small></div></div></section>'
}
function iconValues(x){
 return {iconMode:x.iconMode,iconData:x.iconData||'',pictureFit:x.pictureFit||'contain',pictureZoom:+x.pictureZoom||1,pictureX:percent(x.pictureX),pictureY:percent(x.pictureY)}
}
function iconReady(form){
 if(!form.querySelector('.iconStudio'))return true
 const input=form.elements
 if(input.iconMode.value!=='upload')return true
 if(form.dataset.loading==='yes'){toast('正在处理图片');return false}
 if(!input.iconData.value){toast('请先选择一张本地图片');return false}
 return true
}
function setupStudio(i,form){
 const ui=s=>form.querySelector(s),el=form.elements,preview=ui('#styleDemo')
 let revision=0,timer,fileRev=0
 el.iconData.value=i.iconData||'';el.pictureFit.value=i.pictureFit||'contain'
 el.pictureZoom.value=i.pictureZoom||1
 el.pictureX.value=percent(i.pictureX);el.pictureY.value=percent(i.pictureY)
 function center(){el.pictureX.value=el.pictureY.value=50}
 let drag=null
 preview.onpointerdown=e=>{
  const img=preview.querySelector('.photoBadge img')
  if(!img?.naturalWidth||e.button!==0||!e.isPrimary)return
  e.preventDefault()
  const {width:w,height:h}=img.parentElement.getBoundingClientRect()
  const scale=(el.pictureFit.value==='cover'?Math.max:Math.min)(w/img.naturalWidth,h/img.naturalHeight)*el.pictureZoom.value
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:w-img.naturalWidth*scale,dy:h-img.naturalHeight*scale,left:+el.pictureX.value,top:+el.pictureY.value,img}
  preview.setPointerCapture(e.pointerId)
 }
 preview.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  if(Math.abs(drag.dx)>1)el.pictureX.value=percent(drag.left+100*(e.clientX-drag.x)/drag.dx)
  if(Math.abs(drag.dy)>1)el.pictureY.value=percent(drag.top+100*(e.clientY-drag.y)/drag.dy)
  drag.img.style.objectPosition=drag.img.style.transformOrigin=el.pictureX.value+'% '+el.pictureY.value+'%'
 }
 preview.onlostpointercapture=()=>{drag=null}
 preview.ondblclick=()=>{if(preview.querySelector('.photoBadge')){center();draw()}}
 function sample(){
  return {...i,...tileValues(Object.fromEntries(new FormData(form))),url:el.url?.value}
 }
 function draw(){
  const source=el.iconMode.value
  form.querySelectorAll('[data-source]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.source===source)))
  form.querySelectorAll('[data-pane]').forEach(b=>b.hidden=b.dataset.pane!==source)
  form.querySelectorAll('[data-fit]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fit===el.pictureFit.value)))
  ui('.manualIcons').hidden=source!=='preset'
  ui('.iconStudio-zoom output').textContent=Math.round(el.pictureZoom.value*100)+'%'
  ui('.clearPicture').hidden=!el.iconData.value
  preview.innerHTML=badge(sample())
  preview.title=source==='upload'&&el.iconData.value?'拖动调整位置，双击居中':''
 }
 function resolveSite(force=false,wait=0){
  clearTimeout(timer)
  const seq=++revision
  if(el.iconMode.value!=='site')return
  const host=lookupSite(el.url.value),status=ui('.siteState')
  function tell(text,kind){status.textContent=text;status.dataset.state=kind}
  if(!host){tell(el.url.value?'无法自动获取，使用备用图案':'填写网址后自动获取','fallback');return}
  if(!force&&availableIcon(host)){tell(includedIcon(host)?'已内置网站图标':'已获取网站图标','ok');return}
  if(!navigator.onLine){tell(availableIcon(host)?'离线，保留现有图标':'离线，使用备用图案','fallback');return}
  tell('正在获取网站图标…','pending')
  timer=setTimeout(async()=>{
   if(!form.isConnected||!mod.open||seq!==revision)return
   const icon=await getSiteIcon(host,force)
   if(!form.isConnected||!mod.open||seq!==revision)return
   tell(icon?'已获取网站图标':availableIcon(host)?'刷新失败，保留现有图标':'未找到，使用备用图案',icon?'ok':'fallback')
   draw()
  },wait)
 }
 function switchMode(source,explicit=false){
  el.iconMode.value=source
  if(explicit&&el.cover&&source==='upload')el.cover.value='icon'
  draw();resolveSite()
 }
 function uploadText(s){ui('.uploadState').textContent=s}
 async function upload(file){
  if(!file)return
  const seq=++fileRev
  switchMode('upload',true)
  form.dataset.loading='yes';uploadText('正在处理图片…')
  try{
   const data=await reduceUpload(file)
   if(seq!==fileRev||!form.isConnected)return
   el.iconData.value=data;el.pictureZoom.value='1';center()
   uploadText((account?'可拖动预览 · 随账号同步':'可拖动预览 · 仅存本机'))
  }catch(e){if(seq===fileRev)uploadText(e.message+(el.iconData.value?'，已保留原图':''))}
  finally{if(seq===fileRev){form.dataset.loading='no';el.uploadIcon.value='';draw()}}
 }
 form.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>switchMode(b.dataset.source,true))
 form.querySelectorAll('[data-fit]').forEach(b=>b.onclick=()=>{el.pictureFit.value=b.dataset.fit;draw()})
 if(el.url){
  el.url.addEventListener('input',()=>{draw();resolveSite(false,600)})
  ui('.refreshSite').onclick=()=>resolveSite(true)
 }
 ui('.pickImage').onclick=()=>el.uploadIcon.click()
 el.uploadIcon.onchange=()=>upload(el.uploadIcon.files[0])
 ui('.clearPicture').onclick=()=>{
  ++fileRev;form.dataset.loading='no';el.iconData.value='';el.pictureZoom.value='1'
  uploadText('选择或拖入图片 · 最高 8 MB')
  switchMode(el.url?'site':'preset')
 }
 const box=ui('.iconStudio')
 box.ondragover=e=>{e.preventDefault();box.classList.add('dragOver')}
 box.ondragleave=()=>box.classList.remove('dragOver')
 box.ondrop=e=>{e.preventDefault();e.stopPropagation();box.classList.remove('dragOver');upload(e.dataTransfer.files[0])}
 form.addEventListener('paste',e=>{const file=e.clipboardData.files[0];if(file){e.preventDefault();upload(file)}})
 form.addEventListener('input',e=>{
  if(e.target.name==='icon')el.symbol.value=''
  if(['icon','tone','symbol','pictureZoom'].includes(e.target.name))draw()
 })
 uploadText(el.iconData.value?(account?'可拖动预览 · 随账号同步':'可拖动预览 · 仅存本机'):'选择、拖入或粘贴图片 · 最高 8 MB')
 switchMode(sourceOf(i))
}
