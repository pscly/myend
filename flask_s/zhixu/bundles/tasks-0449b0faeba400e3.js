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

;
// API credentials are only managed in a signed-in browser. Never put tokens in home data or URLs.
const TaskTools = (() => {
  const scopeLabels={read:'读取',write:'新增和修改',delete:'删除',images:'图片'}
  const date=seconds=>seconds?dayKey(seconds*1000):'从未使用'
  function sheet(title,content) {
    show(title,'<div class="tdTools">'+content+'</div>')
    return mod.querySelector('.tdTools')
  }
  const base=location.origin+'/api/v1/todo'
  function download(blob,name) {
    const a=document.createElement('a')
    a.download=name
    a.href=URL.createObjectURL(blob)
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  async function call(path,settings={}) {
    const r=await syncHome.request('todo/'+path,settings)
    if(r.status===412)throw Error('另一台设备更新了数据，请先同步再重新预览')
    if(r.status===413)throw Error('文件超过 8 MB，请分批导入')
    if(r.status===422)throw Error(path.startsWith('import')?'格式或层级无效，或图片不属于当前账号，请检查文件':'请检查输入或附件大小')
    if(!r.ok)throw Error('暂时无法完成，请稍后重试')
    return r
  }
  function fail(error){
    toast(error.name==='Error'?error.message:'网络连接失败，请重试')
  }
  function transfer(){
    if(!account){
      const el=sheet('导入与导出','<p>游客可导出本机待办。登录后可导入文件、备份图片和管理 API 密钥。</p><button type="button" class="solid">下载 JSON</button>')
      el.querySelector('button').onclick=()=>download(new Blob([JSON.stringify({format:'zhixu-todo/1',...db.todo},null,2)]),'zhixu-guest.json')
      return
    }
    const el=sheet('导入与导出',
      '<strong>导出全部清单</strong><div class="tdFormats">'+
      [['json','JSON','层级、日期、图片引用'],['md','Markdown','适合 Obsidian'],['csv','CSV','适合电子表格'],['zip','ZIP','含解密图片及文档']].map(([format,title,detail])=>
        '<button type="button" data-export="'+format+'">'+ico('Download')+'<span>'+title+'<small>'+detail+'</small></span></button>').join('')+'</div>'+
      '<small>ZIP 包含可直接打开的私人图片，请妥善保管。上限 100 张、64 MB。</small>'+
      '<strong>追加到当前账号</strong><button type="button" class="tdPick" id="tdImport">'+ico('Upload')+'选择文件并预览</button><input type="file" id="tdFile" hidden accept=".json,.md,.csv">'+
      '<small>支持 UTF-8 JSON、Markdown 复选框和 CSV。重复 ID 跳过，不覆盖现有任务。仅 JSON 能恢复本账号的图片引用。</small>'+
      '<div id="tdPreview" role="status"></div>')
    const status=el.querySelector('#tdPreview')
    let busy=false
    const ready=()=>!busy && syncHome.ready()
    el.querySelectorAll('[data-export]').forEach(b=>b.onclick=async()=>{
      if(!ready())return toast('请先等当前同步完成')
      busy=true
      const fmt=b.dataset.export
      status.textContent='正在生成导出文件…'
      try{
        const r=await call('export?format='+fmt)
        download(await r.blob(),'知序待办-'+dayKey(Date.now())+'.'+fmt)
        status.textContent='文件已生成'
      }catch(e){status.textContent='导出未完成';fail(e)}
      finally{busy=false}
    })
    const file=el.querySelector('#tdFile')
    el.querySelector('#tdImport').onclick=()=>ready()?file.click():toast('请先等当前同步完成')
    file.onchange=async()=>{
      const f=file.files[0]
      if(!f || busy)return
      file.value=''
      const fmt=f.name.split('.').pop().toLowerCase()
      if(!['json','md','csv'].includes(fmt) || f.size>8388608)return toast('请选择 8 MB 以内的 JSON、Markdown 或 CSV')
      const path='import?format='+fmt
      busy=true
      status.textContent='正在检查文件…'
      try{
        const info=await (await call(path,{method:'POST',body:f})).json()
        if(info.rev!==syncHome.version())throw Error('账号版本有更新，请先同步再导入')
        status.innerHTML='<strong>'+esc(f.name)+'</strong><p>新增 '+info.added+' 条待办、'+info.lists+' 个清单，跳过 '+info.skipped+' 条。</p>'+
          (info.added||info.lists?'<button type="button" class="solid">确认追加</button>':'')
        const confirm=status.querySelector('button')
        if(confirm)confirm.onclick=async()=>{
          if(!ready())return toast('请等待同步完成')
          busy=true
          confirm.disabled=true
          try{
            await call(path+'&preview=0',{method:'POST',headers:{'If-Match':'"'+info.rev+'"'},body:f})
            closeD()
            await syncHome.run()
            toast('导入完成')
          }catch(e){status.textContent='未能追加，请重新预览';fail(e)}
          finally{busy=false}
        }
      }catch(e){status.textContent='未导入任何数据';fail(e)}
      finally{busy=false}
    }
  }
  async function keys() {
    if(!account)return profile()
    const el=sheet('API 管理',
      '<small>只授权当前账号的待办数据，密钥不具备登录权限。</small>'+
      '<code>'+esc(base)+'</code><a href="/api/v1/todo/openapi.json" rel="noopener" target="_blank">查看 OpenAPI 文档 ↗</a><a href="/api/v1/todo/guide" target="_blank" rel="noopener">调用示例与导入格式 ↗</a>'+
      '<button type="button" id="tdCreateToken" class="solid">创建密钥</button><div class="tdKeys">正在读取…</div>')
    el.querySelector('#tdCreateToken').onclick=issue
    const list=el.querySelector('.tdKeys')
    try {
      const data=await (await call('tokens')).json()
      list.innerHTML=data.tokens.map(t=>'<div><span><strong>'+esc(t.label)+'</strong><small>'+t.scopes.map(k=>scopeLabels[k]).join('、')+' · '+(t.expires*1000<Date.now()?'已过期':date(t.expires)+' 到期')+'</small><small>上次使用　'+date(t.last_used)+'</small></span><button type="button" class="danger" data-revoke="'+t.id+'">撤销</button></div>').join('')||'<small>尚未创建密钥</small>'
      list.querySelectorAll('[data-revoke]').forEach(b=>b.onclick=async()=>{
        if(!confirm('撤销后使用该密钥的应用将立即失去访问权限，确定撤销？'))return
        try{await call('tokens/'+b.dataset.revoke,{method:'DELETE'});await keys()}
        catch(e){fail(e)}
      })
    }catch(e){list.textContent='加载失败';fail(e)}
  }
  function issue(){
    show('创建待办密钥',field('label','用途或应用名称','','required maxlength="48" placeholder="例如：我的 AI 助手"')+
      options('days','有效期',[[7,'7 天'],[30,'30 天'],[90,'90 天'],[365,'1 年']],30)+
      '<div class="tdTools"><small>默认只读任务与备注。按需开启额外权限。</small>'+
      '<label><input type="checkbox" name="write">新增、修改、完成及导入</label>'+
      '<label><input type="checkbox" name="delete" disabled>删除任务</label>'+
      '<label><input type="checkbox" name="images">读取图片，配合写权限可上传</label></div>',async x=>{
        const form=mod.querySelector('form'),submit=form.querySelector('[type=submit]')
        if(submit.disabled)return
        submit.disabled=true
        try{
          const body={days:+x.days,label:x.label,scopes:Object.keys(scopeLabels).filter(k=>x[k])}
          const {token}=await (await call('tokens',{method:'POST',body:JSON.stringify(body)})).json()
          if(!form.isConnected || !mod.open)return
          const el=sheet('密钥只显示这一次','<small>请复制到应用的安全凭据设置。请勿放进提示词、URL 或公开仓库。</small><input readonly aria-label="新密钥"><button type="button" class="solid" id="tdCopy">复制密钥</button><button type="button" id="tdBack">完成</button>')
          const output=el.querySelector('input')
          output.value=token
          mod.addEventListener('close',()=>{output.value=''},{once:true})
          el.querySelector('#tdCopy').onclick=async()=>{
            try{await navigator.clipboard.writeText(output.value);toast('已复制')}
            catch{output.select();toast('请选择并手动复制')}
          }
          el.querySelector('#tdBack').onclick=()=>{output.value=''; keys()}
        }catch(e){fail(e);submit.disabled=false}
      },'创建')
    const fields=mod.querySelector('form').elements
    fields.write.onchange=()=>{fields.delete.disabled=!fields.write.checked;if(fields.delete.disabled)fields.delete.checked=false}
  }
  return {keys,transfer}
})()

;
// Loaded on demand. Core search and the due badge work without this chunk.
;(() => {
  const {active,today,pretty,offset,short}=Todos
  function screen() {
    const s=state(db.todo)
    return '<div class="heading tdTitle"><div><div class="eyebrow">'+esc(who)+'<b> / </b>'+
      '<button id="tdSync" data-act="profile">'+(account?'同步中':'仅在本机')+'</button></div>'+
      '<h1>待办</h1></div><div class="tools"><label class="search">'+ico('Search')+
      '<input id="tdSearch" type="search" aria-label="搜索待办" placeholder="搜待办、分类或首字母" value="'+esc(s.query)+'"><kbd>/</kbd></label>'+
      btn('transfer','导入导出','ArrowLeftRight','tdTool')+
      btn('apiKeys','API 管理','KeyRound','tdTool')+
      btn('newTodo','新建待办','Plus','solid')+'</div></div><div id="results">'+view(db.todo)+'</div>'
  }
  const bucketOf=row=>(row.path[0]||row.task).bucket||''
  function setList(t,name) {
    if(!t.parent && name) t.bucket=name
    else delete t.bucket
  }
  function listHeader(p,s) {
    return '<div class="tdScope"><label>'+ico('Layers',16)+'<select aria-label="切换分类" id="tdScope">'+
      [['*','全部分类'],['','默认待办'],...p.lists.map(n=>[n,n])].map(([key,n])=>
        '<option value="'+esc(key)+'"'+(s.scope===key?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'+
      button('newList','新建分类','Plus','分类')+(s.scope && s.scope!=='*'?button('manage','管理分类','Settings2'):'')+'</div>'
  }
  function listDialog(p,rename=false){
    const s=state(p), old=rename?s.scope:''
    show(rename?'管理分类':'新建分类',
      field('listName','分类名称',old,'required maxlength="48" autofocus placeholder="例如：工作、学习、生活"')+
      ($('#study')?'<label class="tdHomeChoice"><input type="checkbox" name="home" '+(!rename||!p.homeHidden?.includes(old)?'checked':'')+'><span>在首页「今日待办」显示<small>仅显示今天到期的任务，子任务跟随所属分类。</small></span></label>':'')+
      (rename?'<button type="button" class="danger" id="tdRemoveList">移除分类，保留任务</button>':''), x=>{
        const name=x.listName.trim()
        if(!name || ['*','收集箱','默认待办','全部清单','全部分类'].includes(name) || (name!==old&&p.lists.includes(name)))return toast('请换一个分类名称')
        closeD()
        commit(p, tasks=>{
          if(rename){
            p.lists[p.lists.indexOf(old)]=name
            for(const t of tasks) if(t.bucket===old)t.bucket=name
          }else p.lists.push(name)
          const hidden=(p.homeHidden||[]).filter(n=>!rename||n!==old)
          const hideOnHome=$('#study') ? !x.home : rename&&p.homeHidden?.includes(old)
          if(hideOnHome)hidden.push(name)
          Todos.setHidden(p,hidden)
          s.scope=name
          resetQuery(s)
          choose(s,'all')
        })
      })
    if(rename)$('#tdRemoveList').onclick=()=>{
      show('移除分类','<p>移除「'+esc(old)+'」后，其中的任务及子任务都会回到默认待办。</p>',()=>{
        closeD()
        commit(p,tasks=>{
          for(const t of tasks) if(t.bucket===old)delete t.bucket
          p.lists=p.lists.filter(n=>n!==old)
          Todos.setHidden(p,(p.homeHidden||[]).filter(n=>n!==old))
          s.scope=''
        })
      },'移入默认待办')
    }
  }
  function resetQuery(s){
    s.query=''
    if($('#tdSearch'))$('#tdSearch').value=''
  }
  function updateCount(){
    const n=db.todo.todos.filter(t=>!t.done&&t.due&&t.due<=today()).length
    const badge=$('.tdCount')
    if(badge){
      badge.hidden=!n
      badge.textContent=n
      badge.parentNode.title='今天到期或已经逾期 '+n+' 项'
    }
  }
  const monthOf = key => key.slice(0,7) + '-01'
  // Keep the current view on a remote refresh, never revive a stale undo snapshot.
  const ui={filter:'all',day:'',month:monthOf(today()),text:'',due:'',calendar:false,scope:'*',query:''}
  function state(p){
    if(ui.page!==p){
      ui.undo=null
      ui.page=p
      if(ui.scope && !p.lists.includes(ui.scope))ui.scope='*'
    }
    return ui
  }
  function tree(tasks) {
    const index = new Map(), groups = new Map(), rows = []
    const children = id => groups.get(id) || []
    for (const t of tasks) {
      if (!groups.has(t.parent)) groups.set(t.parent, [])
      groups.get(t.parent).push(t)
    }
    function visit(task, path) {
      const row = {task, path, depth:path.length, kids:children(task.id), below:[], height:1}
      index.set(task.id, row)
      rows.push(row)
      for (const child of row.kids) {
        const sub = visit(child, [...path, task])
        row.below.push(child, ...sub.below)
        row.height = Math.max(row.height, sub.height + 1)
      }
      return row
    }
    children('').forEach(t => visit(t, []))
    return {index, rows, children}
  }
  const button = (act, title, icon='', label='', attrs='') =>
    '<button type="button" data-todo="'+act+'" title="'+esc(title)+'" aria-label="'+esc(title)+'" '+attrs+'>' +
    (icon ? ico(icon,16) : '') + label + '</button>'
  const pathText = row => row.path.map(t => t.title).join(' › ')
  let dragging, lastDay=today()
  function busy() {
    return !!dragging || !!(db && state(db.todo).text)
  }
  function refresh(p,animate=false) {
    if (p !== db.todo || !active()) return
    updateCount()
    const el = $('#todoDesk')
    if (el) {
      el.outerHTML=view(p)
      const s=state(p)
      if(s.text)Todos.textHint($('.tdQuick'),(!s.explicit&&parsePrefix(s.text)?.title)||s.text)
      if(animate)$('#todoDesk .tdList')?.classList.add('changing')
    }
    else panel()
  }
  function commit(p, change, message) {
    const s=state(p)
    const previous=structuredClone({todos:p.todos,lists:p.lists,homeHidden:p.homeHidden,scope:s.scope})
    change(p.todos)
    s.undo = previous
    if (!save()) toast('无法写入本机，请保持页面打开')
    else if (message) toast(message)
    refresh(p)
  }
  function reveal(path, unfinished) {
    for (const t of path) {
      t.folded=false
      if (unfinished) t.done=0
    }
  }
  function move(p, task, parent, anchor=null, after=false) {
    const {index}=tree(p.todos)
    const row=index.get(task.id), dest=index.get(parent)
    if (parent && (!dest || parent===task.id || row.below.includes(dest.task) ||
        dest.depth+1+row.height>8)) return toast('不能移入自身或子任务，最多支持 8 级')
    if (anchor === task) return
    commit(p, list=>{
      list.splice(list.indexOf(task),1)
      const listName=bucketOf(row)
      task.parent=parent
      setList(task,listName)
      if (dest) reveal([...dest.path, dest.task], !task.done)
      list.splice(anchor ? list.indexOf(anchor)+Number(after) : list.length,0,task)
    })
  }
  function shift(p, t, action) {
    const {index,children}=tree(p.todos)
    const s=state(p)
    const siblings=children(t.parent).filter(k=>s.scope==='*'||bucketOf(index.get(k.id))===s.scope), i=siblings.indexOf(t)
    const prev=siblings[i-1], next=siblings[i+1], up=index.get(t.parent)?.task
    if (action==='indent' && prev) move(p,t,prev.id)
    if (action==='outdent' && up) move(p,t,up.parent,up,true)
    if (action==='earlier' && prev) move(p,t,t.parent,prev)
    if (action==='later' && next) move(p,t,t.parent,next,true)
  }
  function toggle(p,row) {
    const t=row.task, unfinished=row.below.filter(k=>!k.done)
    function apply() {
      commit(p,()=>{
        if (t.done) {
          t.done=0
          reveal(row.path,true)
        } else {
          t.done=Date.now()
          for(const child of unfinished) child.done=t.done
        }
      })
    }
    if (!t.done && unfinished.length) {
      show('完成整组任务？','<p>「'+esc(t.title)+'」还有 '+unfinished.length+' 条未完成的子任务。确认后会一起勾选。</p>',()=>{closeD(); apply()},'全部完成')
    } else apply()
  }
  const views = [
    ['all','全部'], ['today','今天'], ['week','近 7 天'], ['important','重要'], ['late','逾期'], ['done','已完成']
  ]
  function matches(t,filter,day,category=t.bucket) {
    if(filter==='done') return !!t.done
    if(t.done) return false
    if(filter==='today') return Todos.inDay(t,category,today())
    if(filter==='date') return t.due===day
    if(filter==='week') return t.due>=today() && t.due<=offset(today(),6)
    if(filter==='important') return t.important
    if(filter==='late') return !!t.due && t.due<today()
    return true
  }
  function choose(s,filter,day='') {
    s.filter=filter
    s.day=day
    s.calendar=false
    if (day) s.month=monthOf(day)
    if (!s.text) {
      s.explicit=false
      s.due=day || (['today','week'].includes(filter)?today():'')
      s.important=filter==='important'
    }
  }
  function monthView(s,tasks) {
    const counts = new Map()
    for(const t of tasks) if(t.due&&!t.done) counts.set(t.due, (counts.get(t.due)||0)+1)
    const date=new Date(s.month), y=date.getUTCFullYear(), m=date.getUTCMonth()
    const blank=(date.getUTCDay()+6)%7, days=new Date(Date.UTC(y,m+1,0)).getUTCDate()
    let html='<div class="tdMonth'+(s.calendar?' expanded':'')+'"><div class="tdMonthTop"><strong>'+y+' 年 '+(m+1)+' 月</strong>'+
      button('prev','上个月','ChevronLeft','','data-step="-1"')+button('now','定位今天','','今')+
      button('next','下个月','ChevronRight','','data-step="1"')+'</div><div class="tdDays">'+
      [...'一二三四五六日'].map(d=>'<span>'+d+'</span>').join('')+'<i></i>'.repeat(blank)
    for(let i=1;i<=days;i++) {
      const key=s.month.slice(0,8)+pad(i), n=counts.get(key)||0
      html+=button('date',key+' · '+n+' 项待办','',String(i),
        'data-day="'+key+'" class="'+(n?'hasDue ':'')+(key===today()?'isToday':'')+'" aria-pressed="'+(s.day===key)+'"')
    }
    return html+'</div><small>圆点表示当天有待办 · 北京时间</small></div>'
  }
  function taskView(row,flat) {
    const t=row.task, n=row.below.length, done=row.below.filter(k=>k.done).length
    const path=flat?pathText(row):'', depth=flat?0:row.depth
    const late=!t.done && t.due && t.due<today()
    const due=t.due?(late?'逾期 · '+short(t.due):pretty(t.due)):''
    return '<div class="tdRow'+(t.done?' finished':'')+'" data-task="'+esc(t.id)+'" style="--depth:'+depth+'">'+
      (!flat?button('grip','拖动排序或调整层级','GripVertical','', 'class="tdGrip"'):'')+
      (!flat && n?button('fold',t.folded?'展开子任务':'收起子任务',t.folded?'ChevronRight':'ChevronDown','','aria-expanded="'+!t.folded+'"'):
        flat?'':'<span class="tdSpacer"></span>')+
      button('toggle',(t.done?'重新打开':'完成')+' · '+t.title,t.done?'Check':'','','role="checkbox" aria-checked="'+!!t.done+'"')+
      '<button type="button" class="tdName" data-todo="edit">'+(path?'<small>'+esc(path)+'</small>':'')+
      '<span>'+esc(t.title)+(n?'<small class="tdRatio">'+done+' / '+n+'</small>':'')+'</span>'+
      (t.note?'<small class="tdExcerpt">'+esc(Todos.notePreview(t))+'</small>':'')+
      (t.done?'<small>完成于 '+stamp(t.done)+'</small>':'')+'</button>'+
      TaskCategory.button(bucketOf(row),t)+
      (t.images?.length?button('photos','查看 '+t.images.length+' 张图片','Image',String(t.images.length)):'')+
      button('due',t.due?'截止 '+t.due:'设置日期',due?'':'CalendarPlus',esc(due),'class="'+(late?'tdLate':t.due===today()?'tdActive':!due?'tdSubtle':'')+'"')+
      button('star',t.important?'取消重要':'标为重要','Star','','aria-pressed="'+t.important+'"')+
      (row.depth<7?button('child','添加子任务','Plus'):'<span class="tdSpacer"></span>')+'</div>'
  }
  function view(p) {
    const s=state(p), term=s.query.trim()
    const rows=tree(p.todos).rows.filter(r=>s.scope==='*'||bucketOf(r)===s.scope)
    const tasks=rows.map(r=>r.task)
    const count=f=>rows.filter(r=>matches(r.task,f,s.day,bucketOf(r))).length
    const done=count('done'), flat=s.filter!=='all'||!!term
    const visible=rows.filter(r=> term ? [r.task.title,r.task.note,r.task.due,pathText(r),Todos.categoryName(bucketOf(r)),!bucketOf(r)?'收集箱':''].some(x=>includesText(x,term)) : flat ? matches(r.task,s.filter,s.day,bucketOf(r)) :
      (!r.task.done || s.completed) && !r.path.some(t=>t.folded))
    if (flat) visible.sort((a,b)=>s.filter==='done' ? b.task.done-a.task.done :
      (a.task.due||'~').localeCompare(b.task.due||'~') || +b.task.important - +a.task.important)
    const draftDue=(!s.explicit&&parsePrefix(s.text)?.due)||s.due
    const tabs = views.map(([key,label])=>button('filter',label,'',label+'<span>'+count(key)+'</span>',
      'data-key="'+key+'" aria-pressed="'+(s.filter===key)+'"')).join('')
    return '<section id="todoDesk" aria-label="待办清单"><div class="tdMain">'+
      '<div class="tdHead">'+listHeader(p,s)+
      '<div class="tdMeter" title="已完成 '+done+' 项，共 '+tasks.length+' 项"><i style="width:'+(tasks.length?100*done/tasks.length:0)+'%"></i></div>'+
      '<small class="tdTotal">已完成 '+done+' / '+tasks.length+'</small>'+
      (s.undo?button('undo','撤销上一步','Undo2','撤销'):'')+
      button('month','查看日历','CalendarDays','','aria-expanded="'+!!s.calendar+'"')+'</div>'+
      (term?'<div class="tdMatches">找到 '+visible.length+' 条相关任务'+button('clearQuery','退出搜索','X','退出搜索')+'</div>':'<nav class="tdViews" aria-label="待办筛选">'+tabs+'</nav>')+
      (s.day&&!term?button('clear','清除日期筛选','X',short(s.day)+' · '+visible.length+' 项','class="tdSelected"'):'')+
      '<form class="tdQuick">'+ico('Plus',18)+'<textarea name="title" rows="1" class="tdText" autocomplete="off" aria-label="快速添加待办" placeholder="试试「明天 买花」" title="例如：明天 买花、下周一 交报告、2027-01-08 出行">'+esc(s.text)+'</textarea>'+
      button('quickDue','选择截止日','CalendarDays',draftDue?esc(pretty(draftDue)):'')+
      button('quickStar','标为重要','Star','','aria-pressed="'+!!s.important+'"')+
      '<button class="tdSubmit" aria-label="添加待办" aria-keyshortcuts="Control+Enter" title="添加待办 (Ctrl + Enter)"><kbd>Ctrl</kbd>'+ico('CornerDownLeft',17)+'</button><small class="tdHint" role="status"></small></form>'+
      '<div class="tdList">'+(visible.map(r=>taskView(r,flat)).join('')||
        '<div class="tdEmpty">'+ico('CircleCheck',23)+'<span>'+
        (term?'没有找到相关任务':!tasks.length?'从一件小事开始':s.filter==='all'?'所有待办都完成了':s.filter==='done'?'还没有已完成的任务':'这里没有待办')+'</span></div>')+'</div>'+
      (!flat && done ? button('completed',s.completed?'隐藏已完成':'显示已完成',s.completed?'EyeOff':'Eye',(s.completed?'隐藏':'显示')+'已完成 · '+done):'')+
      '</div>'+monthView(s,tasks)+'</section>'
  }
  function start(){
    closeD()
    goPage('@todo')
    $('.tdQuick textarea').focus({preventScroll:true})
  }
  function create(){edit(db.todo)}
  function open(key){
    closeD()
    goPage('@todo')
    if(db.todo.todos.some(t=>t.id===key))edit(db.todo,key)
  }
  function dueEditor(p,t) {
    const s=state(p), key=t?t.due:((!s.explicit&&parsePrefix(s.text)?.due)||s.due)
    function apply(due) {
      closeD()
      if(t) commit(p,()=>{t.due=due})
      else {s.due=due; s.explicit=true; refresh(p); $('.tdQuick textarea').focus({preventScroll:true})}
    }
    show('截止日期', (t?'<strong class="tdSubject">'+esc(t.title)+'</strong>':'')+
      field('due','日期 · 北京时间',key,'type="date" min="1900-01-01" max="9999-12-31"')+
      '<div class="tdShortcuts">'+[['今天',today()],['明天',offset(today(),1)],['一周后',offset(today(),7)],['无日期','']].map(([label,v])=>'<button type="button" data-pick="'+v+'">'+label+'</button>').join('')+'</div>', x=>apply(x.due))
    mod.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>apply(b.dataset.pick))
  }
  function add(p, data) {
    if(p.todos?.length>=20000) return toast('本页已满，请新建页面')
    const s=state(p), t={id:uid(),done:0,folded:false,...data}
    if(!t.title) return toast('请先填写待办内容')
    const parent=tree(p.todos||[]).index.get(t.parent)
    if (t.parent && (!parent || parent.depth>=7)) return toast('最多支持 8 级任务')
    if(!t.parent){
      setList(t,t.bucket??(s.scope==='*'?'':s.scope))
      if(s.scope!=='*')s.scope=t.bucket||''
    }
    resetQuery(s)
    if (!matches(t,s.filter,s.day,parent?bucketOf(parent):t.bucket)) choose(s,'all')
    commit(p, list=>{
      if(parent) reveal([...parent.path,parent.task],true)
      list.push(t)
    })
  }
  function fromNote(id) {
    const [,note]=locate(id)
    if(office.open) office.close()
    goPage('@todo')
    edit(db.todo,'','',note)
  }
  function edit(p,id='',parent='',note=null,initial=[]) {
    const {index,rows,children}=tree(p.todos||[]), s=state(p)
    const row=index.get(id), t=row?.task, root=t?.parent??parent
    const listName=row?bucketOf(row):root?bucketOf(index.get(root)):(s.scope==='*'?'':s.scope)
    const choices=[['','无上级 · 顶层任务']]
    for (const r of rows) {
      if (t && (r.task===t || row.below.includes(r.task))) continue
      if (r.depth+1+(row?.height||1)>8) continue
      choices.push([r.task.id,'　'.repeat(r.depth)+(!r.depth&&r.task.bucket?'['+r.task.bucket+'] ':'')+r.task.title])
    }
    const siblings=children(root).filter(k=>s.scope==='*'||bucketOf(index.get(k.id))===s.scope), i=siblings.indexOf(t)
    const tools=t?'<div class="tdEditTools">'+
      (i>0?button('earlier','上移','ArrowUp')+button('indent','降为上一项的子任务','IndentIncrease'):'')+
      (i<siblings.length-1?button('later','下移','ArrowDown'):'')+
      (root?button('outdent','提升一级','IndentDecrease'):'')+
      button('remove','删除任务','Trash2','删除')+'</div>':''
    show(t?'编辑待办':note?'从笔记创建待办':parent?'添加子任务':'新建待办',
      (note?'<small>保留原笔记，新的待办可以独立修改。</small>':'' )+
      Todos.titleField(t?.title||note?.title)+
      '<div class="tdParentFields">'+options('bucket','所属分类',[['','默认待办'],...p.lists.map(n=>[n,n])],listName)+
      options('parent','上级任务',choices,root)+'</div>'+
      field('due','截止日期 · 北京时间',t?.due??(s.day||(['week','today'].includes(s.filter)?today():'')),'type="date" min="1900-01-01" max="9999-12-31"')+
      '<div class="field tdNote"><div><label for="tdBody">备注</label><small class="tdCount"></small>'+
      '<button type="button" class="tdExpand" aria-expanded="false" aria-controls="tdBody">展开备注</button></div>'+
      '<textarea id="tdBody" name="note" rows="3" placeholder="写下细节或下一步…">'+esc(t?.note??note?.note)+'</textarea></div>'+
      TaskPhotos.field()+
      '<label><input name="important" type="checkbox" '+((t?.important??(s.filter==='important'))?'checked':'')+'>标为重要</label>'+tools, async x=>{
        const text=Todos.taskText(x.title,x.note)
        if(!text)return toast(Todos.tooLong)
        const fields={...text,due:x.due,important:!!x.important,parent:x.parent}
        if(!fields.title) return toast('请填写任务名称')
        if(!fields.parent)fields.bucket=x.bucket||''
        if(!t && p.todos.length>=20000)return toast('清单已满，请先整理任务')
        const images=await photos.upload()
        if(!images || !mod.open || !form.isConnected)return
        if(images.length)fields.images=images
        else if(t?.images)fields.images=[]
        if(initial.length){s.text=''; choose(s,s.filter,s.day)}
        closeD()
        if(!t) return add(p,fields)
        commit(p,list=>{
          if(t.parent!==fields.parent) {
            const target=index.get(fields.parent)
            if(target) reveal([...target.path,target.task],!t.done)
            list.splice(list.indexOf(t),1)
            list.push(t)
          }
          Object.assign(t,fields)
          setList(t,x.bucket)
          if(s.scope!=='*')s.scope=t.parent?bucketOf(index.get(t.parent)):(t.bucket||'')
        })
      }, t?'保存':'添加')
    const form=mod.querySelector('form')
    form.classList.add('tdEditor')
    const expand=form.querySelector('.tdExpand')
    expand.onclick=()=>{
      const full=form.classList.toggle('tdReading')
      expand.textContent=full?'收起备注':'展开备注'
      expand.setAttribute('aria-expanded',String(full))
      mod.scrollTop=0
    }
    form.elements.title.oninvalid=()=>{
      if(form.classList.contains('tdReading'))expand.click()
    }
    form.elements.title.oninput=form.elements.note.oninput=()=>Todos.textHint(form)
    Todos.textHint(form)
    if(!t)TaskCategory.addShortcut(form)
    const photos=TaskPhotos.editor(form,t?.images,initial)
    const parentInput=form.elements.parent, listInput=form.elements.bucket
    const inherit=()=>{
      listInput.disabled=!!parentInput.value
      if(parentInput.value)listInput.value=bucketOf(index.get(parentInput.value))
    }
    inherit()
    parentInput.onchange=inherit
    const original=JSON.stringify([...new FormData(form)])
    mod.querySelectorAll('.tdEditTools button').forEach(b=>b.onclick=()=>{
      const act=b.dataset.todo
      if (photos.changed() || JSON.stringify([...new FormData(form)])!==original) return toast('请先保存刚才的修改')
      if (act==='remove') {
        const cut=new Set([t,...row.below])
        show('删除待办','<p class="tdSubject">确定删除「'+esc(t.title)+'」'+(row.below.length?'及其 '+row.below.length+' 项子任务':'')+'？</p>',()=>{
          closeD()
          commit(p,list=>{p.todos=list.filter(x=>!cut.has(x))},'已删除，可撤销')
        },'删除')
      } else {
        closeD()
        shift(p,t,act)
      }
    })
  }
  // Require a space after the date so titles like “明天的天气” stay literal.
  function parsePrefix(text) {
    const parts=/^(今天|明天|后天|下周[一二三四五六日]|[0-9]{4}-[0-9]{2}-[0-9]{2})[ \t　]+(.+)$/su.exec(text.trim())
    if(!parts) return null
    const [,prefix,title]=parts
    let due=prefix
    if(prefix.startsWith('下周')) {
      const weekday=(new Date(today()).getUTCDay()+6)%7
      due=offset(today(),7-weekday+'一二三四五六日'.indexOf(prefix.at(-1)))
    } else if(['今天','明天','后天'].includes(prefix)) {
      due=offset(today(),['今天','明天','后天'].indexOf(prefix))
    } else if(!Number.isFinite(Date.parse(prefix)) || prefix<'1900-01-01' || offset(prefix,0)!==prefix) return null
    return {due,title}
  }
  function submit(e) {
    if(!e.target.matches('.tdQuick')) return
    e.preventDefault()
    const p=db.todo, s=state(p), title=e.target.elements.title.value.trim()
    if(!title) return toast('请先填写待办内容')
    if(p.todos?.length>=20000) return toast('本页已满，请新建页面')
    const parsed=s.explicit?null:parsePrefix(title)
    const text=Todos.taskText(parsed?.title||title)
    if(!text)return toast(Todos.tooLong)
    const data={...text,due:parsed?.due||s.due,important:!!s.important,parent:''}
    s.text=''
    choose(s,s.filter,s.day)
    add(p,data)
    $('.tdQuick textarea').focus({preventScroll:true})
  }
  document.addEventListener('submit',submit)
  function withPhotos(files){
    if(!account) return toast('请先登录，再添加图片')
    const s=state(db.todo)
    const parsed=s.explicit?null:parsePrefix(s.text)
    edit(db.todo,'','',null,Array.from(files))
    const fields=mod.querySelector('form').elements
    fields.title.value=parsed?.title||s.text
    Todos.textHint(fields.title.form)
    fields.due.value=parsed?.due||s.due
    fields.important.checked=!!s.important
  }
  document.addEventListener('paste',e=>{
    if(e.target.matches('.tdQuick textarea') && e.clipboardData.files.length){
      e.preventDefault()
      withPhotos(e.clipboardData.files)
    }
  })
  document.addEventListener('dragover',e=>{
    if(e.target.closest('.tdQuick') && e.dataTransfer.types.includes('Files'))e.preventDefault()
  })
  document.addEventListener('drop',e=>{
    if(e.target.closest('.tdQuick') && e.dataTransfer.files.length){
      e.preventDefault()
      withPhotos(e.dataTransfer.files)
    }
  })
  document.addEventListener('change',e=>{
    if(e.target.id!=='tdScope')return
    const s=state(db.todo)
    s.scope=e.target.value
    resetQuery(s)
    choose(s,'all')
    refresh(db.todo,true)
  })
  document.addEventListener('input',e=>{
    if(e.target.id==='tdSearch'){
      state(db.todo).query=e.target.value
      refresh(db.todo,true)
      return
    }
    if(!e.target.matches('.tdQuick textarea')) return
    const s=state(db.todo)
    s.text=e.target.value
    const parsed=s.explicit?null:parsePrefix(s.text)
    Todos.textHint(e.target.form,parsed?.title||s.text)
    if(!s.explicit) {
      const due=parsed?.due||s.due
      const label=due?pretty(due):''
      $('#todoDesk [data-todo=quickDue]').innerHTML=ico('CalendarDays',16)+esc(label)
    }
  })
  document.addEventListener('click',e=>{
    const b=e.target.closest('#todoDesk [data-todo]')
    if(!b) return
    const p=db.todo, s=state(p), action=b.dataset.todo
    const id=b.closest('[data-task]')?.dataset.task
    const row=id && tree(p.todos).index.get(id), t=row?.task
    switch(action) {
      case 'newList': return listDialog(p)
      case 'manage': return listDialog(p,true)
      case 'clearQuery': resetQuery(s); break
      case 'undo': {
        if(!s.undo)return
        p.todos=s.undo.todos
        p.lists=s.undo.lists
        Todos.setHidden(p,s.undo.homeHidden||[])
        s.scope=s.undo.scope
        s.undo=null
        if(!save())toast('未能写入本机')
        break
      }
      case 'filter': choose(s,b.dataset.key); break
      case 'clear': choose(s,'all'); break
      case 'month': s.calendar=!s.calendar; break
      case 'completed': s.completed=!s.completed; break
      case 'next':
      case 'prev': {
        const d=new Date(s.month)
        d.setUTCMonth(d.getUTCMonth()+Number(b.dataset.step))
        if(d.getUTCFullYear()>=1900 && d.getUTCFullYear()<=9999) s.month=d.toISOString().slice(0,10)
        break
      }
      case 'now': resetQuery(s); choose(s,'date',today()); break
      case 'date': resetQuery(s); s.day===b.dataset.day?choose(s,'all'):choose(s,'date',b.dataset.day); break
      case 'quickStar': s.important=!s.important; break
      case 'quickDue': return dueEditor(p)
      case 'due': return dueEditor(p,t)
      case 'star': return commit(p,()=>{t.important=!t.important})
      case 'toggle': return toggle(p,row)
      case 'photos': return TaskPhotos.view(t.images)
      case 'edit':
        edit(p,id)
        if(e.target.closest('.tdExcerpt'))mod.querySelector('.tdExpand').click()
        return
      case 'child': return edit(p,'',id)
      case 'fold': return commit(p,()=>{t.folded=!t.folded})
      default: return
    }
    refresh(p,['filter','date','clear','clearQuery','completed'].includes(action))
    if(action==='quickStar') $('.tdQuick textarea').focus({preventScroll:true})
  })
  // Pointer capture keeps mouse and touch reordering independent of the icon grid.
  document.addEventListener('pointerdown',e=>{
    const handle=e.target.closest('.tdGrip')
    if(!handle || e.button!==0 || !e.isPrimary) return
    const el=handle.closest('[data-task]'), p=db.todo
    dragging={el,p,id:e.pointerId,handle}
    handle.setPointerCapture(e.pointerId)
  })
  document.addEventListener('pointermove',e=>{
    if(!dragging || e.pointerId!==dragging.id) return
    const d=dragging
    d.el.classList.add('tdDragging')
    if(d.target) delete d.target.dataset.drop
    d.target=document.elementFromPoint(e.clientX,e.clientY)?.closest('#todoDesk [data-task]')
    if(!d.target || d.target===d.el)return
    const box=d.target.getBoundingClientRect(), y=(e.clientY-box.top)/box.height
    d.target.dataset.drop=y<.27?'before':y>.73?'after':'child'
  })
  function release(e) {
    if(!dragging || (e.pointerId!=null && e.pointerId!==dragging.id))return
    const {p,el,target}=dragging
    dragging=null
    el.classList.remove('tdDragging')
    const mode=target?.dataset.drop
    if(!mode)return
    delete target.dataset.drop
    if(e.type!=='pointerup' || db.todo!==p)return
    const {index}=tree(p.todos)
    const t=index.get(el.dataset.task).task, dest=index.get(target.dataset.task).task
    if(mode==='child')move(p,t,dest.id)
    else move(p,t,dest.parent,dest,mode==='after')
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) document.addEventListener(type,release)
  document.addEventListener('keydown',e=>{
    if (e.key==='Escape' && dragging) {release(e);e.stopImmediatePropagation();return}
    const row=e.target.closest('#todoDesk [data-task]')
    if(!row || !e.altKey || e.isComposing || state(db.todo).filter!=='all')return
    const act={ArrowLeft:'outdent',ArrowRight:'indent',ArrowUp:'earlier',ArrowDown:'later'}[e.key]
    if (!act)return
    e.preventDefault()
    const t=db.todo.todos.find(t=>t.id===row.dataset.task)
    shift(db.todo,t,act)
    $('#todoDesk [data-task="'+t.id+'"] .tdName')?.focus()
  },true)
  setInterval(()=>{
    if(lastDay===today() || !db || busy() || mod.open) return
    updateCount()
    const s=state(db.todo)
    if(s.month===monthOf(lastDay) && !s.day)s.month=monthOf(today())
    lastDay=today()
    choose(s,s.filter,s.day)
    refresh(db.todo)
  },30000)
  Object.assign(Todos,{changeCategory(task,name,message){
    commit(db.todo,()=>setList(task,name),message)
  },invalidateUndo(){ui.undo=null},studyToggle(id){const row=tree(db.todo.todos).index.get(id);if(row)toggle(db.todo,row)},screen,open,start,create,busy,fromNote})
})()
