// Only opaque references enter the synced home. Local previews are short-lived.
const TaskPhotos=(()=>{
  const src=id=>'/home/todo/images/'+encodeURIComponent(id)
  let viewer
  function gallery(urls,start=0){
    if(!urls.length)return
    viewer?.close()
    const dialog=document.createElement('dialog')
    viewer=dialog
    dialog.className='tdGallery'
    dialog.setAttribute('aria-label','查看待办图片')
    dialog.innerHTML='<div><button type="button" aria-label="上一张">'+ico('ChevronLeft')+'</button><span></span>'+
      '<button type="button" aria-label="下一张">'+ico('ChevronRight')+'</button>'+
      '<button type="button" aria-label="关闭大图">'+ico('X')+'</button></div>'+
      '<img alt="待办图片"><small hidden>图片暂时无法加载，请关闭后再试。</small>'
    const [prev,next,exit]=dialog.querySelectorAll('button'),image=dialog.querySelector('img')
    function change(step){
      start=(start+step+urls.length)%urls.length
      dialog.querySelector('span').textContent=(start+1)+' / '+urls.length
      dialog.querySelector('small').hidden=true
      image.hidden=false
      image.src=urls[start]
    }
    image.onerror=()=>{image.hidden=true;dialog.querySelector('small').hidden=false}
    prev.disabled=next.disabled=urls.length===1
    prev.onclick=()=>change(-1)
    next.onclick=()=>change(1)
    exit.onclick=()=>dialog.close()
    dialog.onkeydown=e=>{
      e.stopPropagation()
      if(e.key==='ArrowLeft')change(-1)
      if(e.key==='ArrowRight')change(1)
    }
    dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
    dialog.onclose=()=>dialog.remove()
    document.body.append(dialog)
    dialog.showModal()
    change(0)
  }
  function field(){
    if(!account)return '<small>登录后可添加图片，附件随账号同步。</small>'
    return '<div class="tdPhotos"><div class="tdThumbs"></div>'+
      '<input type="file" hidden multiple accept="image/jpeg,image/png,image/webp" aria-label="选择待办图片">'+
      '<button type="button" class="tdPick">'+ico('ImagePlus',17)+'选择、粘贴或拖入图片</button>'+
      '<small role="status">最多 9 张 · 每张 8 MB 以内 · 保存时上传至腾讯云 COS</small></div>'
  }
  function editor(form,existing=[],initial=[]){
    const box=form.querySelector('.tdPhotos')
    if(!box)return {upload:async()=>[],changed:()=>false}
    const entries=existing.map(id=>({id,url:src(id)}))
    const picker=box.querySelector('input'), status=box.querySelector('small')
    const thumbs=box.querySelector('.tdThumbs')
    const hint=status.textContent
    let dirty=false, busy=false
    function render(){
      thumbs.replaceChildren()
      entries.forEach((entry,i)=>{
        const tile=document.createElement('div')
        tile.innerHTML='<button type="button" aria-label="查看第 '+(i+1)+' 张图片"><img alt="图片 '+(i+1)+'"></button>'+
          '<button type="button" aria-label="移除第 '+(i+1)+' 张图片">'+ico('X',13)+'</button>'
        tile.querySelector('img').src=entry.url
        tile.firstChild.onclick=()=>gallery(entries.map(e=>e.url),i)
        tile.lastChild.onclick=()=>{
          if(busy)return
          dirty=true
          if(entry.file)URL.revokeObjectURL(entry.url)
          entries.splice(i,1)
          status.textContent=entry.id?'保存后将从任务中移除，历史版本仍可恢复。':hint
          render()
        }
        thumbs.append(tile)
      })
    }
    function attach(files){
      if(busy)return
      status.textContent=hint
      for(const file of files){
        if(entries.length>=9){status.textContent='最多可添加 9 张图片';break}
        if(!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>8388608){
          status.textContent='已跳过不支持的文件。请选择 8 MB 以内的 JPG、PNG 或 WebP。'
          continue
        }
        dirty=true
        entries.push({file,url:URL.createObjectURL(file)})
      }
      render()
    }
    box.querySelector('.tdPick').onclick=()=>picker.click()
    picker.onchange=()=>{attach(picker.files);picker.value=''}
    form.addEventListener('paste',e=>{
      if(e.clipboardData.files.length){e.preventDefault();attach(e.clipboardData.files)}
    })
    form.ondragover=e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();box.classList.add('tdOver')}}
    form.ondragleave=e=>{if(!form.contains(e.relatedTarget))box.classList.remove('tdOver')}
    form.ondrop=e=>{
      e.preventDefault()
      box.classList.remove('tdOver')
      attach(e.dataTransfer.files)
    }
    function lock(e){if(busy)e.preventDefault()}
    mod.addEventListener('cancel',lock)
    mod.addEventListener('close',()=>{
      mod.removeEventListener('cancel',lock)
      for(const e of entries)if(e.file)URL.revokeObjectURL(e.url)
    },{once:true})
    attach(initial)
    async function upload(){
      if(busy)return null
      if(entries.every(e=>e.id))return entries.map(e=>e.id)
      busy=true
      mod.dataset.uploading='yes'
      const submit=form.querySelector('[type=submit]'), label=submit.textContent
      form.inert=true
      try{
        for(const [i,e] of entries.entries()){
          if(e.id)continue
          status.textContent=submit.textContent='上传中 '+(i+1)+' / '+entries.length
          const r=await syncHome.request('todo/images',{method:'POST',body:e.file,headers:{'Content-Type':e.file.type}})
          if(!r.ok){
            if([413,415,422].includes(r.status))throw new Error('invalid')
            throw new Error('network')
          }
          e.id=(await r.json()).id
        }
        return entries.map(e=>e.id)
      }catch(error){
        const msg=error.message==='invalid'?'请移除无效、过大或动态的图片后重试。':'上传未完成，图片和文字已保留在窗口中，请联网后重试。'
        status.textContent=msg
        toast(msg)
        return null
      }finally{
        busy=false
        form.inert=false
        delete mod.dataset.uploading
        submit.textContent=label
      }
    }
    return {upload,changed:()=>dirty}
  }
  return {field,editor,view:ids=>gallery(ids.map(src))}
})()
