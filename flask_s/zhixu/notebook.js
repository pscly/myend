// Loaded on first visit only. The same document and CodeMirror instance serve
// the compact composer and workspace. Read mode never edits the source.
window.createNotebook = (root, legacy) => {
  const md=window.ZxMarkdown, $n=s=>root.querySelector(s)
  const now=()=>Math.floor(Date.now()/1000)
  const stamp=ts=>new Date(ts*1000+CST).toISOString().slice(0,19).replace('T',' ')
  const today=()=>stamp(now()).slice(0,10)
  const when=n=>stamp(n.created).replace(today(),'今天').slice(0,-3)
  const name=n=>n.title||stamp(n.created)
  const heading=n=>n.title||n.body.trim().split('\n',1)[0].replace(/^#+\s*/,'').slice(0,54)||name(n)
  const label=s=>String(s).replace(/[\\\[\]\r\n]/g,' ')
  const fileURL=id=>'/home/notes/files/'+id
  const size=n=>n<1048576?Math.ceil(n/1024)+' KB':(n/1048576).toFixed(1)+' MB'
  const action=(k,t,icon='',v='',c='')=>'<button type="button" data-n="'+k+'" data-key="'+esc(v)+'" class="'+c+'" title="'+esc(t)+'" aria-label="'+esc(t)+'">'+(icon?ico(icon,17):'')+(c.includes('solo')?'':'<span>'+esc(t)+'</span>')+'</button>'
  const icon=(k,t,i,v='',c='')=>action(k,t,i,v,'solo '+c)
  const tags=n=>Array.from(n.body.matchAll(/(?:^|\s)#([\p{L}\p{N}_-]+(?:\/[\p{L}\p{N}_-]+)*)/gu),m=>m[1])
  const draftPrefix='zhixu/markdown/'+account.uid+'/'
  const blank=()=>({id:uid(),body:'',title:'',folder:filter==='folder'?key:'',rev:0,star:false,attachments:[],created:now()})
  let data={notes:[],files:[],folders:[],used:0,mb:50},filter='all',key='',term='',limit=24
  let mode='feed',reading,editor,draft,dirty=false,revision=0,autoTimer,saveJob,uploads=0,viewToken=0
  let inlineCard,inlineParent,inlineNext
  let live=true,preview=false,bulk=false,chosen=new Set(),tabs=[],conflict=false
  const note=id=>data.notes.find(n=>n.id===id)
  const active=()=>data.notes.filter(n=>!n.deleted)
  const file=id=>data.files.find(f=>f.id===id)
  const linkTo=(n,to)=>n.meta?.memos?.parent===to.id||n.meta?.memos?.relations?.some?.(r=>r.memo===to.id)||n.body.includes('](#note-'+to.id+')')||n.body.includes('[['+name(to)+']]')||n.body.includes('[['+heading(to)+']]')
  const refs=n=>active().filter(x=>x!==n&&linkTo(x,n))
  function safeRun(fn){
    return Promise.resolve().then(fn).catch(e=>{toast(e.message||'操作未完成，请稍后再试')})
  }
  async function api(path='',method='GET',value,blob=false){
    const headers={'X-Session':account.stamp}
    let body
    if(value instanceof File){
      headers['X-Filename']=encodeURIComponent(value.name)
      headers['Content-Type']=value.type||'application/octet-stream'
      body=value
    }else if(value!==undefined){
      headers['Content-Type']='application/json'
      body=JSON.stringify(value)
    }
    let r
    try{r=await fetch('/api/notes'+path,{method,headers,body,cache:'no-store',redirect:'error'})}
    catch{throw Error('连接中断，请联网后重试')}
    if(!r.ok){
      const msg=(await r.json().catch(()=>null))?.error
      throw Object.assign(Error(msg||({401:'登录已过期，请刷新',413:'文件或内容过大',502:'附件存储暂时不可用'})[r.status]||'操作失败，请刷新重试'),{status:r.status})
    }
    if(r.status===204)return
    return blob?r.blob():r.json()
  }
  function download(blob,filename){
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob);a.download=filename;a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  function findDrafts(){
    try{return Object.keys(localStorage).filter(k=>k.startsWith(draftPrefix)).flatMap(k=>{
      try{const d=JSON.parse(localStorage[k]);return d&&d.body&&k===draftPrefix+d.id?[d]:[]}catch{return []}
    })}catch{return []}
  }
  function stash(){
    if(!dirty)return
    try{
      localStorage.setItem(draftPrefix+draft.id,JSON.stringify(draft))
      status('本机草稿已保存')
    }catch{status('本机空间不足，请手动保存',true)}
  }
  function status(msg,warn=false){
    const el=$n('.nb-status')
    if(el){el.textContent=msg;el.classList.toggle('warn',warn)}
  }
  function suggest(query,trigger){
    const options=[]
    if(trigger==='/'){
      for(const [title,insert] of [['小标题','## '],['待办清单','- [ ] '],['引用','> '],['代码块','```\n\n```'],['表格','| 项目 | 内容 |\n| --- | --- |\n|  |  |'],['今天',today()],['分隔线','\n---\n']])
        options.push({label:title,detail:'Markdown',insert})
    }
    if(trigger==='#')for(const tag of new Set(active().flatMap(tags)))options.push({label:tag,detail:'标签',insert:'#'+tag+' '})
    if(trigger==='@'||trigger==='[['){
      for(const n of active())if(n.id!==draft.id){
        const t=heading(n)
        options.push({label:t,detail:n.folder||'笔记',insert:'['+(trigger==='@'?'@':'')+label(t)+'](#note-'+n.id+') '})
      }
      if(trigger==='@'){
        for(const [i,s] of ['今天','明天'].entries())options.push({label:s,detail:'日期',insert:stamp(now()+i*86400).slice(0,10)+' '})
        options.push({label:'中转站余额监控',detail:'插件',insert:'[@中转站余额监控](#dashboard) '})
        for(const t of db.todo.todos)options.push({label:t.title,detail:'待办',insert:'[@'+label(t.title)+'](#todo-'+t.id+') '})
        for(const f of data.files)options.push({label:f.name,detail:'附件',insert:'['+label(f.name)+']('+fileURL(f.id)+') '})
      }
    }
    return options.filter(o=>includesText(o.label,query)).slice(0,40)
  }
  function describe(){
    $n('.nb-location').textContent=(draft.folder||'收件箱')+' / '+(draft.rev||draft.title?name(draft)+'.md':'新便签')
    $n('.nb-filename').textContent=name(draft)+'.md'
    $n('.nb-save span').textContent=draft.rev?'保存修改':'保存并新建'
    $n('.nb-save').disabled=!!uploads||!draft.body.trim()
    $n('.nb-preview').innerHTML=mode==='work'?md.render(draft.body):''
    $n('.nb-live span').textContent=live?'切换源码':'即时渲染'
    $n('.nb-count').textContent=draft.body.length+' 字　 Markdown'
  }
  function change(text){
    if(draft.body===text)return
    draft.body=text
    dirty=true;revision++
    clearTimeout(autoTimer)
    status('正在记录…')
    autoTimer=setTimeout(()=>{stash();if(draft.rev&&text.trim()&&!conflict&&!uploads)safeRun(persist)},550)
    describe()
  }
  function mountEditor(){
    editor?.destroy()
    editor=md.create($n('.nb-host'),{value:draft.body,live:mode==='feed'&&live,dark:mode==='work',
      onSave:()=>safeRun(()=>finish(true)),onChange:change,onAttach:attach,suggest,
      placeholder:'此刻，想记点什么？'})
    describe()
  }
  function switchDraft(d,restore=false){
    clearTimeout(autoTimer)
    draft=structuredClone(d)
    dirty=restore;conflict=false;revision++
    $n('.nb-copy').hidden=true
    mountEditor()
    status(restore?'已恢复本机草稿':draft.rev?'已保存':'')
    root.classList.toggle('writing',!!(d.rev||restore))
  }
  // Never issue competing revisions of a note. New text entered during a
  // request remains dirty, and receives the server's revision on success.
  async function persist(){
    clearTimeout(autoTimer)
    if(saveJob)await saveJob
    if(!dirty)return
    if(uploads)throw Error('附件正在上传，请稍候')
    if(!draft.body.trim())throw Error('空白内容不会覆盖原笔记')
    stash()
    if(conflict)throw Error('另一处已修改，请另存副本')
    const d=draft,r=revision
    const attachments=new Set(Array.from(d.body.matchAll(/\/home\/notes\/files\/([\w-]{1,72})/g),m=>m[1]).filter(id=>file(id)))
    for(const id of d.attachments||[])if(!note(d.id)?.body.includes(fileURL(id)))attachments.add(id)
    const payload={rev:d.rev,folder:d.folder,title:d.title,star:!!d.star,body:d.body,attachments:[...attachments]}
    status('正在保存…')
    saveJob=api('/'+d.id,'PUT',payload).then(saved=>{
      data.notes=[saved,...data.notes.filter(n=>n.id!==saved.id)]
      d.rev=saved.rev;d.created=saved.created;d.attachments=saved.attachments
      if(r===revision){
        dirty=false
        try{localStorage.removeItem(draftPrefix+d.id)}catch{}
        status('已保存')
      }else stash()
      describe()
      if(inlineCard&&inlineCard.isConnected)paintSide();else paintList()
    }).catch(e=>{
      if(e.status===409){conflict=true;$n('.nb-copy').hidden=false}
      status(e.message,true)
      throw e
    }).finally(()=>{saveJob=null})
    return saveJob
  }
  async function settle(){
    if(uploads)throw Error('请等待附件上传完成')
    if(dirty&&!draft.body.trim()&&!draft.rev){
      if(saveJob)await saveJob
      if(!draft.rev){dirty=false;try{localStorage.removeItem(draftPrefix+draft.id)}catch{}}
    }
    while(dirty||saveJob)await persist()
  }
  async function finish(more){
    if(!draft||!dirty&&!draft.rev&&!more&&!saveJob){root.classList.remove('writing');return}
    const id=draft.id
    const wasInline=!!inlineCard
    await settle()
    if(draft.id!==id)return
    if(wasInline){
      restoreInline()
      switchDraft(blank())
      $n('.nb-copy').hidden=true
      root.classList.remove('writing')
      setMode('feed')
      refresh().catch(e=>toast(e.message))
      return
    }
    switchDraft(blank())
    $n('.nb-copy').hidden=true
    if(!more)setMode('feed')
    else {root.classList.add('writing');editor.focus()}
    refresh().catch(e=>toast(e.message))
  }
  async function attach(files){
    if(!files?.length)return
    if(mode==='read')return
    uploads++;describe()
    try{
      for(const f of files){
        status('正在上传 '+f.name)
        if(f.size>16*1048576)throw Error('单个附件最大 16 MB')
        const saved=await api('/files'+($n('.nb-original').checked?'?original=1':''),'POST',f)
        if(!file(saved.id))data.files.push(saved)
        const image=/^image\/(png|jpeg|webp|gif)$/.test(saved.mime)
        editor.insert((image?'!':'')+'['+label(saved.name)+']('+fileURL(saved.id)+')\n')
      }
      if(!root.hidden)editor.focus()
    }catch(e){toast(e.message);status(e.message,true)}
    finally{uploads--;describe();if(root.hidden&&dirty)safeRun(settle)}
  }
  let requestSeq=0
  async function refresh(){
    const seq=++requestSeq
    const next=await api()
    if(seq!==requestSeq)return
    data=next
    paintList()
  }
  function setMode(next){
    mode=next
    root.dataset.mode=mode
    root.classList.remove('tree-open')
    preview=false;root.classList.remove('mobile-preview')
    $n('.nb-compose').hidden=mode==='read'
    $n('.nb-reader').hidden=mode!=='read'
    if(mode!=='read'){
      editor.dark(mode==='work')
      editor.live(mode==='feed'&&live)
      describe()
    }
    if(!root.hidden)$('#work').scrollIntoView({behavior:'instant'})
    paintList()
  }
  async function openNote(n,view){
    await settle()
    if(!n||n.deleted)throw Error('找不到这条笔记')
    if(view==='read'){
      restoreInline()
      reading=n.id
      renderReader(n)
      setMode('read')
    }else if(view==='work'){
      restoreInline()
      tabs=[...new Set([...tabs,n.id])].slice(-8)
      switchDraft(n)
      setMode(view)
      editor.focus()
    }else{
      await beginInline(n)
    }
  }
  function cardNode(id){
    return [...root.querySelectorAll('.nb-card')].find(el=>el.dataset.id===id)
  }
  function restoreInline(){
    if(!inlineCard)return
    const compose=$n('.nb-compose')
    inlineCard.classList.remove('nb-inline-open')
    if(compose&&inlineParent?.isConnected){
      if(inlineNext?.isConnected)inlineParent.insertBefore(compose,inlineNext)
      else inlineParent.appendChild(compose)
    }
    inlineCard=inlineParent=inlineNext=null
  }
  async function beginInline(n){
    if(inlineCard?.dataset.id===n.id){editor.focus();return}
    restoreInline()
    switchDraft(n)
    setMode('feed')
    const card=cardNode(n.id),compose=$n('.nb-compose')
    if(!card||!compose)throw Error('找不到这条笔记')
    inlineParent=compose.parentNode
    inlineNext=compose.nextSibling
    inlineCard=card
    card.classList.add('nb-inline-open')
    card.appendChild(compose)
    editor.focus()
    card.scrollIntoView({block:'center',behavior:'smooth'})
  }
  function renderReader(n){
    const d=stamp(n.created)
    const back=refs(n)
    $n('.nb-reader').innerHTML='<div class="nb-line nb-date"><i>'+d.slice(5,10).replace('-','.')+'</i><b>随手记</b><div class="nb-end">'+action('feed','返回','ArrowLeft')+icon('work','放大编辑','Maximize2',n.id)+icon('edit','编辑','Pencil',n.id)+'</div></div>'+
      '<article class="nb-paper"><div class="nb-line nb-meta">'+esc(name(n))+'.md · '+esc(n.folder||'收件箱')+'</div>'+
      (n.title&&!n.body.startsWith('# ')?'<h1>'+esc(n.title)+'</h1>':'')+
      '<div class="nb-md">'+md.render(n.body)+'</div>'+extras(n)+
      '<div class="nb-line nb-actions">'+action('edit','编辑','Pencil',n.id)+action('download','下载 .md','Download',n.id)+action('copylink','复制链接','Link2',n.id)+'</div></article>'+
      (back.length?'<h3>引用这条笔记</h3>'+back.map(x=>action('read',heading(x),'Link2',x.id)).join(''):'')
  }
  function extras(n){
    return '<div class="nb-assets">'+n.attachments.filter(id=>!n.body.includes(fileURL(id))).map(id=>{
      const f=file(id)
      if(!f)return ''
      return '<a href="'+fileURL(id)+'" target="_blank" rel="noopener">'+
        (f.mime.startsWith('image/')?'<img loading="lazy" alt="'+esc(f.name)+'" src="'+fileURL(id)+'">':ico('Paperclip')+esc(f.name))+'</a>'
    }).join('')+'</div>'
  }
  function card(n){
    const id=n.id,trash=n.deleted
    const pick=bulk?icon('select',chosen.has(id)?'取消选择':'选中',chosen.has(id)?'SquareCheck':'Square',id):''
    const buttons=trash?action('restore','恢复','RotateCcw',id)+icon('purge','永久删除','Trash2',id):
      icon('star',n.star?'取消收藏':'收藏','Star',id,n.star?'marked':'')+icon('edit','原地编辑','Pencil',id)+icon('more','更多操作','Ellipsis',id)
    const html=md.render(n.body.length>2500?n.body.slice(0,2500)+'…':n.body)
    return '<article class="nb-card" data-id="'+id+'"><div class="nb-line nb-meta">'+pick+
      '<time title="'+esc(name(n))+'.md">'+when(n)+'</time> · '+ico('Folder',14)+'<span>'+esc(n.folder||'收件箱')+'</span>'+
      '<div class="nb-end">'+buttons+'</div></div>'+
      (n.title&&!n.body.startsWith('# ')?'<h3>'+esc(n.title)+'</h3>':'')+
      '<div class="nb-md">'+html+'</div>'+extras(n)+
      (trash?'':'<div class="nb-line nb-links">'+action('read','阅读','BookOpen',id)+icon('work','放大编辑','Maximize2',id)+
      (n.body.length>500?' <small>打开全文</small>':'')+'</div>')+'</article>'
  }
  const matchFolder=(n,path)=>n.folder===path||path&&n.folder.startsWith(path+'/')
  function results(){
    return data.notes.filter(n=>{
      if(!!n.deleted!==(filter==='trash'))return false
      if(term&&![n.title,n.body,n.folder,stamp(n.created),...n.attachments.map(id=>file(id)?.name||'')].some(t=>includesText(t,term)))return false
      if(filter==='folder')return matchFolder(n,key)
      if(filter==='tag')return tags(n).some(t=>t===key||t.startsWith(key+'/'))
      if(filter==='day')return stamp(n.created).startsWith(key)
      if(filter==='star')return n.star
      if(filter==='images')return n.attachments.length>0
      return true
    }).sort((a,b)=>b.created-a.created||b.updated-a.updated)
  }
  function group(title,iconName,type,value='',count=''){
    return '<button type="button" data-n="filter" data-key="'+esc(value)+'" data-filter="'+type+'" class="nb-row '+(filter===type&&key===value?'nb-on':'')+'">'+
      ico(iconName,16)+'<span>'+esc(title)+'</span><small>'+count+'</small></button>'
  }
  function paintSide(){
    const notes=active(),days=new Map(),allTags=new Map()
    for(const n of notes){
      const day=stamp(n.created).slice(0,10)
      days.set(day,(days.get(day)||0)+1)
      for(const tag of new Set(tags(n)))allTags.set(tag,(allTags.get(tag)||0)+1)
    }
    const heat=Array.from({length:112},(_,i)=>{
      const d=stamp(now()-(111-i)*86400).slice(0,10),count=days.get(d)||0
      return '<button type="button" data-n="filter" data-filter="day" data-key="'+d+'" title="'+d+' · '+count+' 条" aria-label="'+d+' · '+count+' 条" class="heat'+Math.min(4,count)+'"></button>'
    }).join('')
    const list=[...new Set(['',...data.folders,...notes.map(n=>n.folder)])].sort()
    const folders=list.map(f=>'<div class="nb-folder" data-path="'+esc(f)+'" style="padding-left:'+Math.min(50,(f.split('/').length-1)*12)+'px">'+
      group(f.split('/').pop()||'收件箱',f?'Folder':'Inbox','folder',f,notes.filter(n=>matchFolder(n,f)).length)+
      (f?icon('folderMenu','文件夹操作','Ellipsis',f):'')+'</div>'+
      (mode==='work'?notes.filter(n=>n.folder===f).map(n=>action('work',name(n)+'.md','FileText',n.id,'nb-file '+(draft.id===n.id?'nb-on':''))).join(''):'')).join('')
    $n('.nb-side').innerHTML='<div class="nb-line nb-side-title"><h1>随手记</h1><div class="nb-end">'+icon('search','搜索笔记','Search')+icon('new','新建笔记','FilePlus2')+'</div></div>'+
      group('全部记录','Layers','all','',notes.length)+group('已收藏','Star','star','',notes.filter(n=>n.star).length)+group('附件','Images','files','',data.files.length)+
      '<div class="nb-stats"><div class="nb-line">记录足迹<div class="nb-end">'+icon('calendar','按日期查看','CalendarDays')+'</div></div><div class="nb-heat">'+heat+'</div>近 112 天 · 记录了 '+[...days.keys()].filter(d=>d>=stamp(now()-111*86400).slice(0,10)&&d<=today()).length+' 天</div>'+
      '<div class="nb-line nb-sub">文件夹<div class="nb-end">'+icon('folder','新建文件夹','Plus')+'</div></div>'+folders+
      '<div class="nb-line nb-sub">常用标签</div><div class="nb-tags">'+([...allTags].sort((a,b)=>b[1]-a[1]).slice(0,40).map(([tag])=>action('tag','# '+tag,'',tag)).join('')||'<small>输入 #标签 自动归类</small>')+'</div>'+
      '<div class="nb-bottom">'+group('回收站','Trash2','trash','',data.notes.length-notes.length)+
      action('transfer','导入与导出','ArrowLeftRight','','nb-row')+
      action('legacy','旧版内容','NotebookTabs','','nb-row')+
      '<div class="nb-space">共享空间　'+size(data.used)+' / '+data.mb+' MB<meter value="'+data.used+'" max="'+Math.max(1,data.mb*1048576)+'"></meter></div></div>'
  }
  function paintList(){
    if(!$n('.nb-list'))return
    $n('.nb-list').classList.remove('changing')
    paintSide()
    const items=results()
    const drafts=findDrafts().filter(d=>d.id!==draft?.id)
    $n('.nb-recover').innerHTML=drafts.map(d=>action('recover','恢复草稿 · '+heading(d),'History',d.id)+icon('discard','丢弃这份草稿','X',d.id)).join('')
    $n('.nb-tabs').innerHTML=tabs.map(id=>note(id)).filter(n=>n&&!n.deleted).map(n=>action('work',name(n)+'.md','FileText',n.id,draft.id===n.id?'nb-on':'')).join('')+
      (draft&&!draft.rev?'<b>新便签.md</b>':'')+icon('new','新建文件','Plus')
    if(mode!=='feed')return
    const shared=filter==='all'||filter==='day'&&key===today()||filter==='images'
    const caption=({star:'收藏',trash:'回收站',folder:key||'收件箱',tag:'#'+key,files:'附件'})[filter]||key
    $n('.nb-filters').innerHTML=(shared?action('all','全部动态','','',filter==='all'?'nb-active':'')+
      action('today','今天','','',filter==='day'?'nb-active':'')+action('images','有附件','','',filter==='images'?'nb-active':''):
      action('all','返回','ArrowLeft')+'<b>'+esc(caption)+'</b>')+
      '<div class="nb-end">'+(filter==='day'?action('daily','汇总','BookOpen'):'')+icon('calendar','日期与每日笔记','CalendarDays')+
      icon('transfer','导入与导出','ArrowLeftRight')+(filter==='trash'||filter==='files'?'':icon('bulk','批量操作','ListChecks'))+'</div>'
    $n('.nb-bulk').innerHTML=bulk?action('selectAll','全选 '+items.length)+action('move','移动')+action('export','导出')+action('delete','删除')+action('bulk','取消'):''
    if(filter==='files'){
      $n('.nb-list').innerHTML=data.files.filter(f=>includesText(f.name,term)).map(f=>'<div class="nb-line nb-asset"><a href="'+fileURL(f.id)+'" target="_blank" rel="noopener">'+ico('Paperclip')+esc(f.name)+'</a><small>'+size(f.size)+'</small><div class="nb-end">'+icon('attachExisting','插入笔记','Plus',f.id)+icon('removeFile','删除未引用附件','Trash2',f.id)+'</div></div>').join('')||'<p class="nb-empty">还没有附件，可直接粘贴图片。</p>'
      return
    }
    $n('.nb-list').innerHTML=items.slice(0,limit).map(card).join('')+(items.length>limit?action('next','加载更多'):'')||
      '<div class="nb-empty">'+ico('NotebookPen',30)+'<p>'+(term?'没有匹配的笔记':notesEmpty()?'写下第一条随手记，标题可以留空。':'这里还没有记录')+'</p></div>'
    $n('.nb-list').querySelectorAll('.nb-card').forEach(el=>{
      if(filter!=='trash'){
        el.draggable=!matchMedia('(pointer: coarse)').matches
        el.querySelectorAll('input[data-line]').forEach(i=>i.disabled=false)
      }
    })
  }
  function notesEmpty(){return !data.notes.length&&filter==='all'}
  function setFilter(type,value=''){
    filter=type;key=value;limit=24;bulk=false;chosen.clear();term=''
    $n('.nb-search input').value=''
    if(!dirty&&!draft.rev)draft.folder=filter==='folder'?key:''
    describe()
    setMode('feed')
  }
  function find(query){
    if(!$n('.nb-search'))return
    setFilter('all')
    search(query)
  }
  function search(str){
    if(!$n('.nb-search'))return false
    if(mode!=='feed')setMode('feed')
    $n('.nb-search').hidden=false
    const input=$n('.nb-search input')
    term=input.value=str||''
    input.focus()
    paintList()
    return true
  }
  // Dialogs share the application's focus handling and Escape key.
  function sheet(title,html,submit,button){
    show(title,'<div class="nb-dialog">'+html+'</div>',submit?form=>safeRun(async()=>{
      const save=mod.querySelector('footer .solid')
      if(save.disabled)return
      save.disabled=true
      try{await submit(form);if(save.isConnected)closeD()}finally{save.disabled=false}
    }):null,button)
    mod.querySelector('.nb-dialog').onclick=handle
  }
  const folderOptions=f=>options('folder','保存位置',[...new Set(['',...data.folders,f])].map(p=>[p,p||'收件箱']),f)
  function folderForm(path='',rename=false){
    sheet(rename?'重命名或移动文件夹':'新建文件夹',field('path','文件夹路径',rename?path:path?path+'/':'','maxlength="512" placeholder="工作/产品设计" required')+
      '<small>使用 / 创建多级目录。移动文件夹会同时移动下级内容。</small>',async form=>{
        const dest=form.path.trim()
        if(!dest)throw Error('请填写文件夹路径')
        await api('/folders','POST',rename?{path,to:dest}:{path:dest})
        await refresh();setFilter('folder',dest)
      })
  }
  function noteMenu(n){
    sheet(heading(n),action('work','放大编辑','Maximize2',n.id)+action('rename','名称与位置','FolderInput',n.id)+
      action('copylink','复制链接','Link2',n.id)+action('download','下载 Markdown 正文','FileDown',n.id)+
      action('export','连同附件导出','FileArchive',n.id)+action('delete','移到回收站','Trash2',n.id,'danger'))
  }
  async function modify(ids,changes){
    if(!ids.length)throw Error('请先选择笔记')
    try{
      for(const id of ids){
        const n=note(id)
        if(!n)continue
        await api('/'+id,changes?'PATCH':'DELETE',{rev:n.rev,...changes})
      }
    }finally{
      chosen.clear()
      bulk=false
      await refresh()
    }
  }
  function exportForm(ids){
    if(!ids.length)throw Error('没有选中可导出的笔记')
    sheet('导出 '+ids.length+' 条笔记',options('mode','文件格式',[['markdown','Markdown 文件夹（ZIP）'],['obsidian','Obsidian 笔记库（ZIP）'],['memos','Memos 迁移包（ZIP）']],'markdown')+
      '<small>包含所选笔记及附件。导出文件没有加密，请妥善保管。Memos 迁移包默认使用私密可见性。</small>',async({mode})=>{
        const blob=await api('/export','POST',{ids,mode},true)
        download(blob,mode+'-export-'+today()+'.zip')
      },'下载 ZIP')
  }
  function transfers(){
    sheet('导入与导出','<label class="field">导入 Markdown 文件、Obsidian 或 Memos 压缩包<input type="file" accept=".md,.markdown,.zip" id="nb-import"></label>'+
      '<small>请保留原始 ZIP 结构。导入前会显示预览，同一标识的记录默认跳过。</small>'+
      action('exportAll','导出全部笔记与附件','Download')+action('exportView','导出当前筛选结果','ListFilter')+
      action('copyLegacy','从旧版复制文字笔记','Copy')+'<p role="status"></p>')
    mod.querySelector('#nb-import').onchange=e=>safeRun(async()=>{
      const f=e.target.files[0]
      if(!f)return
      if(f.size>64*1048576)throw Error('迁移包不能超过 64 MB')
      const area=mod.querySelector('.nb-dialog p')
      area.textContent='正在检查迁移包…'
      try{
        const info=await api('/import','POST',f)
        if(!area.isConnected)return
        sheet('导入预览','<b>'+esc(f.name)+'</b><p>共 '+info.total+' 条笔记、'+info.files+' 个附件。将新增 '+info.created+' 条，跳过 '+info.skipped+' 条。导入后占用 '+size(info.used)+' / '+info.mb+' MB。</p>'+
          info.warnings.map(w=>'<small>'+esc(w)+'</small>').join(''),info.created?async()=>{
            const r=await api('/import?confirm=1','POST',f)
            await refresh();setFilter('all')
            closeD();toast('已导入 '+r.created+' 条，跳过 '+r.skipped+' 条')
          }:null,'确认导入')
      }finally{area.textContent='';e.target.value=''}
    })
  }
  function copyLegacy(){
    const old=db.pages.find(p=>p.id==='notes')
    const items=old.items.filter(i=>i.kind==='note')
    if(!items.length)throw Error('旧版随手记页面暂无可复制的文字笔记')
    sheet('从旧版复制','<p>把 '+items.length+' 条文字笔记复制到「旧版随手记」，保留原页面。已复制的记录会跳过。</p>',async()=>{
      for(const item of items){
        const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(item.id))
        const id='old-'+Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
        if(!note(id))await api('/'+id,'PUT',{rev:0,title:'',body:'# '+item.title+'\n\n'+(item.note||''),folder:'旧版随手记',star:!!item.star})
      }
      await refresh();setFilter('folder','旧版随手记')
    },'复制')
  }
  function daily(){
    const list=results().reverse()
    if(!list.length)throw Error('该日期还没有笔记')
    const body='# '+key+' 每日笔记\n\n'+list.map(n=>'## '+stamp(n.created).slice(11,16)+' · [原文](#note-'+n.id+')\n\n'+n.body).join('\n\n')
    switchDraft({...blank(),body,folder:'每日笔记'},true)
    setFilter('all');editor.focus();stash()
  }
  async function actions(k,v,t){
    const n=note(v),ids=v?[v]:Array.from(chosen)
    switch(k){
      case 'save':return finish(true)
      case 'copy':{
        const old=draft.id
        draft.id=uid();draft.rev=0;draft.title='副本 '+heading(draft)
        dirty=true;conflict=false;stash()
        await finish(true)
        localStorage.removeItem(draftPrefix+old)
        return
      }
      case 'cancel':
        if(dirty&&!confirm('放弃尚未保存的内容？'))return
        if(saveJob)await saveJob.catch(()=>{})
        localStorage.removeItem(draftPrefix+draft.id)
        restoreInline()
        switchDraft(blank());setMode('feed');return
      case 'tree':root.classList.toggle('tree-open');return
      case 'preview':preview=!preview;root.classList.toggle('mobile-preview',preview);return
      case 'live':live=!live;editor.live(live);describe();editor.focus();return
      case 'expand':restoreInline();setMode('work');editor.focus();return
      case 'shrink':setMode('feed');editor.focus();return
      case 'location':return sheet('保存位置',folderOptions(draft.folder)+field('title','文件名（留空使用时间）',draft.title,'maxlength="255"'),form=>{
        draft.title=form.title.trim().replace(/\.md$/i,'');draft.folder=form.folder
        if(draft.body){dirty=true;revision++;stash()}
        describe()
      })
      case 'format':
        if(['**','*','`'].includes(v))editor.wrap(v)
        else editor.line(v)
        return
      case 'insert':editor.insert(v);return
      case 'image':case 'file':{
        const input=$n('.nb-pick')
        input.accept=k==='image'?'image/png,image/jpeg,image/webp,image/gif':''
        input.click();return
      }
      case 'attachExisting':editor.insert((file(v).mime.startsWith('image/')?'!':'')+'['+label(file(v).name)+']('+fileURL(v)+')\n');return
      case 'search':return search(term)
      case 'clearSearch':term='';$n('.nb-search').hidden=true;paintList();return
      case 'more':return noteMenu(n)
      case 'read':return openNote(n,'read')
      case 'work':return openNote(n,'work')
      case 'edit':return openNote(n,'feed')
      case 'download':return download(new Blob([n.body],{type:'text/markdown;charset=utf-8'}),name(n).replace(/[:*?"<>|]/g,'-')+'.md')
      case 'copylink':await navigator.clipboard.writeText(location.origin+'/home#note-'+v);toast('已复制私有链接');return
    }
    await settle()
    if(draft.rev||dirty||root.classList.contains('writing'))switchDraft(blank())
    switch(k){
      case 'new':switchDraft(blank());setMode(mode==='work'?'work':'feed');editor.focus();return
      case 'feed':case 'all':return setFilter('all')
      case 'next':limit+=24;return paintList()
      case 'filter':return setFilter(t.dataset.filter,v)
      case 'today':return setFilter('day',today())
      case 'day':case 'tag':case 'images':return setFilter(k,v)
      case 'daily':return daily()
      case 'calendar':return sheet('按日期查看',field('day','日期',filter==='day'?key:today(),'type="date" required')+
        '<small>选中一天后，可汇总当天的记录，生成一篇可编辑的每日笔记。</small>',form=>setFilter('day',form.day),'查看')
      case 'transfer':return transfers()
      case 'exportAll':return exportForm(active().map(x=>x.id))
      case 'exportView':return exportForm(results().filter(x=>!x.deleted).map(x=>x.id))
      case 'export':return exportForm(ids)
      case 'legacy':return legacy()
      case 'copyLegacy':return copyLegacy()
      case 'removeFile':
        if(confirm('删除这个未引用的附件？此操作无法撤销。')){
          await api('/files/'+v,'DELETE')
          await refresh()
        }
        return
      case 'bulk':bulk=!bulk;chosen.clear();return paintList()
      case 'selectAll':chosen=new Set(results().map(x=>x.id));return paintList()
      case 'select':if(chosen.has(v))chosen.delete(v);else chosen.add(v);return paintList()
      case 'recover':{
        const d=findDrafts().find(d=>d.id===v)
        if(d){switchDraft(d,true);setMode('feed');editor.focus()}
        return
      }
      case 'discard':
        if(confirm('从此浏览器丢弃这份未同步的本地草稿？')){localStorage.removeItem(draftPrefix+v);paintList()}
        return
      case 'star':return modify(ids,{star:!n.star})
      case 'delete':if(confirm('将 '+ids.length+' 条笔记移到回收站？'))await modify(ids,{deleted:true});return
      case 'restore':return modify(ids,{deleted:false})
      case 'purge':if(confirm('永久删除这条笔记？可在附件页单独清理文件。'))await modify(ids,null);return
      case 'rename':case 'move':
        if(!ids.length)throw Error('请先选择笔记')
        return sheet('名称与位置',(n?field('title','文件名（留空使用时间）',n.title,'maxlength="255"'):'')+folderOptions(n?.folder||''),form=>
          modify(ids,{folder:form.folder,...(n?{title:form.title.trim().replace(/\.md$/i,'')}:{})}))
      case 'folder':return folderForm(filter==='folder'?key:'')
      case 'folderMenu':return sheet(v,action('child','新建子文件夹','FolderPlus',v)+action('changeFolder','移动或重命名','Pencil',v)+action('removeFolder','解散并保留内容','FolderInput',v))
      case 'child':return folderForm(v)
      case 'changeFolder':return folderForm(v,true)
      case 'removeFolder':
        if(confirm('解散文件夹，将笔记和子目录移到上一级？')){
          await api('/folders','POST',{path:v,to:''})
          await refresh();setFilter('all')
        }
        return
    }
  }
  function handle(e){
    const el=e.target,card=el.closest('.nb-card'),ctrl=el.closest('[data-n]')
    if(ctrl){
      if(ctrl.closest('.nb-dialog'))closeD()
      return safeRun(()=>actions(ctrl.dataset.n,ctrl.dataset.key,ctrl))
    }
    if(el.closest('.nb-compose'))return
    const anchor=el.closest('a')
    if(anchor||el.closest('[data-tag]')){
      if(!anchor)return safeRun(()=>actions('tag',el.closest('[data-tag]').dataset.tag))
      const dest=anchor.getAttribute('href')
      if(!dest.startsWith('#'))return
      e.preventDefault()
      if(anchor.dataset.wiki){
        const n=active().find(n=>[n.title,heading(n),name(n)].includes(anchor.dataset.wiki))
        return safeRun(()=>openNote(n,'feed'))
      }
      if(dest.startsWith('#note-'))return safeRun(()=>openNote(note(dest.slice(6)),'feed'))
      if(dest.startsWith('#todo-')){goPage('@todo');Todos.open(dest.slice(6))}
      if(dest==='#dashboard')Modules.open('monitor')
      return
    }
    if(card&&!note(card.dataset.id)?.deleted){
      if(el.matches('input[data-line]')){
        const n=note(card.dataset.id),lines=n.body.split('\n'),i=+el.dataset.line
        lines[i]=lines[i].replace(/\[[ xX]\]/,el.checked?'[x]':'[ ]')
        return safeRun(async()=>{await settle();await modify([n.id],{body:lines.join('\n')})})
      }
      if(!getSelection().toString())safeRun(()=>actions(bulk?'select':'edit',card.dataset.id))
    }
  }
  function layout(){
    root.innerHTML='<div class="nb-mobile nb-line"><h1>随手记</h1><div class="nb-end">'+icon('search','搜索','Search')+icon('tree','文件夹和设置','PanelLeft')+'</div></div>'+
      '<div class="nb-side"></div><div class="nb-main">'+
      '<div class="nb-search nb-line" hidden>'+ico('Search')+'<input type="search" aria-label="搜索笔记" placeholder="搜笔记、附件或首字母">'+icon('clearSearch','关闭搜索','X')+'</div>'+
      '<div class="nb-recover"></div><div class="nb-reader" hidden></div>'+
      '<div class="nb-compose"><div class="nb-tabs nb-line"></div>'+
      '<div class="nb-line nb-bar"><button type="button" data-n="location">'+ico('Folder',15)+'<span class="nb-location"></span>'+ico('ChevronDown',14)+'</button>'+
      '<div class="nb-end"><span class="nb-status" role="status"></span>'+icon('cancel','收起并放弃未保存内容','X')+
      icon('shrink','回到时间流','Minimize2','','nb-shrink')+icon('expand','放大编辑','Maximize2','','nb-expand')+'</div></div>'+
      '<div class="nb-line nb-tools">'+icon('format','标题','Heading','## ')+icon('format','加粗','Bold','**')+icon('format','斜体','Italic','*')+
      icon('format','列表','List','- ')+icon('format','任务','ListChecks','- [ ] ')+icon('format','引用','Quote','> ')+icon('format','行内代码','CodeXml','`')+
      '<div class="nb-end">'+action('live','切换源码','','','nb-live')+action('preview','编辑 / 预览','','','nb-toggle')+'</div></div>'+
      '<div class="nb-columns"><div class="nb-host"></div><div class="nb-md nb-preview"></div></div>'+
      '<div class="nb-foot nb-line">'+icon('image','插入图片','Image')+icon('file','上传附件','Paperclip')+icon('insert','引用笔记、文件或待办','AtSign','@')+
      icon('insert','标签','Hash','#')+icon('format','待办清单','ListChecks','- [ ] ','nb-wide')+icon('expand','放大编辑','Maximize2','','nb-expand')+
      '<label><input class="nb-original" type="checkbox">原图</label><input type="file" multiple hidden class="nb-pick"><div class="nb-end"><small class="nb-wide">⌘ ↵</small>'+
      action('save','保存并新建','','','nb-save')+'</div></div><button type="button" data-n="copy" class="nb-copy" hidden>保留本地版本，另存副本</button>'+
      '<div class="nb-info nb-line"><span class="nb-filename"></span><small class="nb-count nb-end"></small></div></div>'+
      '<div class="nb-timeline"><div class="nb-line nb-filters"></div><div class="nb-line nb-bulk"></div><div class="nb-list"></div></div></div>'
    root.onclick=handle
    $n('.nb-pick').onchange=e=>{attach([...e.target.files]);e.target.value=''}
    $n('.nb-search input').oninput=e=>{term=e.target.value;limit=24;paintList();$n('.nb-list').classList.add('changing')}
    $n('.nb-compose').onfocusin=()=>root.classList.add('writing')
    $n('.nb-compose').onkeydown=e=>e.stopPropagation()
    $n('.nb-list').ondragstart=e=>{
      const id=e.target.closest('.nb-card')?.dataset.id
      if(id)e.dataTransfer.setData('application/x-zhixu-note',id)
    }
    $n('.nb-side').ondragover=e=>{if(e.target.closest('.nb-folder'))e.preventDefault()}
    $n('.nb-side').ondrop=e=>{
      const dest=e.target.closest('.nb-folder'),id=e.dataTransfer.getData('application/x-zhixu-note')
      if(!dest||!note(id))return
      e.preventDefault()
      safeRun(async()=>{await settle();await modify([id],{folder:dest.dataset.path})})
    }
    $n('.nb-compose').ondragover=e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()}
    $n('.nb-compose').ondrop=e=>{
      if(!e.defaultPrevented&&e.dataTransfer.files.length){e.preventDefault();attach([...e.dataTransfer.files])}
    }
  }
  // Only a deliberate click outside ends a quick entry. File chooser, IME,
  // suggestion menu, browser blur and a switch to another app are not commits.
  document.addEventListener('click',e=>{
    if(root.hidden||!editor||mode!=='feed'||mod.open||!root.classList.contains('writing'))return
    if(e.composedPath().includes($n('.nb-compose'))||e.target.closest('dialog,.cm-tooltip,[data-n],.nb-card,.nb-search'))return
    if(root.contains(e.target)||!e.target.closest('button,a,input,textarea,select'))safeRun(()=>finish(false))
  },true)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stash()})
  addEventListener('pagehide',stash)
  addEventListener('online',()=>{if(dirty&&root.hidden)safeRun(settle)})
  async function enter(id){
    const token=++viewToken
    try{
      if(saveJob)await saveJob.catch(()=>{})
      if(!editor){
        data=await api()
        if(root.hidden||token!==viewToken)return
        layout()
        switchDraft(blank())
        root.dataset.mode='feed'
        paintList()
      }else{
        await refresh()
        if(root.hidden||token!==viewToken)return
        if(!dirty&&!uploads){switchDraft(blank());setMode('feed')}
      }
      if(id?.query)find(id.query)
      else if(id&&token===viewToken)await openNote(note(id),'feed')
    }catch(e){
      if(!editor){
        root.innerHTML='<div class="nb-wait">'+esc(e.message)+' <button type="button">重试</button></div>'
        $n('button').onclick=()=>enter(id)
      }else toast(e.message)
    }
  }
  function leave(){
    viewToken++
    if(editor&&dirty){stash();if(!uploads)safeRun(settle)}
  }
  return {enter,leave,search}
}
