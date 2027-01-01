// The task board belongs to the account, independently of removable desktop pages.
// A root owns its list membership. Descendants follow it when a branch moves.
const Todos = (() => {
  const active=()=>pageId==='@todo'
  const destination=(id,initial=false)=>{
    if (initial && new URLSearchParams(location.search).get('open')==='todo') return '@todo'
    if (id==='@todo') return id
    if (account && id==='@dashboard' && Modules.page()) return Modules.page()
    if (account && Modules.virtual(id)) return id
    return db.pages.find(p=>p.id===id)?.id || db.pages[0].id
  }
  // Count Unicode code points like the Python validator. Never truncate the saved text.
  function taskText(text,existing='') {
    let title=text.trim(),note=existing.trim()
    if(title.includes('\n') || [...title].length>180){
      if(title!==note)note=title+(note?'\n\n'+note:'')
      const first=[...title.split('\n',1)[0].trim()]
      title=first.length>36?first.slice(0,36).join('')+'…':first.join('')
    }
    return [...note].length>5000?null:{title,note}
  }
  function notePreview({title,note}) {
    if(!note)return ''
    const prefix=title.replace(/\s/g,'').replace(/…$/,'')
    if(prefix && note.slice(0,512).replace(/\s/g,'').startsWith(prefix))
      return '查看全文 · '+[...note].length+' 字'
    return [...note.slice(0,320)].slice(0,160).join('')
  }
  function titleField(value='',placeholder='') {
    return '<label class="field">任务名称<textarea class="tdText" rows="1" name="title" required autofocus placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea>'+
      '<small class="tdHint" role="status"></small></label>'
  }
  const tooLong='备注最多 5000 字，请缩短或分成多条待办'
  function textHint(form,text=form.elements.title.value) {
    const fields=taskText(text,form.elements.note?.value)
    const hint=form.querySelector('.tdHint')
    hint.classList.toggle('tdError',!fields)
    hint.textContent=!fields?tooLong:fields.title!==text.trim()?'将用首行生成标题，全文存入备注':''
    const counter=form.querySelector('.tdCount')
    if(counter)counter.textContent=[...form.elements.note.value].length+' / 5000'
  }
  function merge(board,incoming) {
    for (const name of incoming.lists) if (!board.lists.includes(name)) {
      board.lists.push(name)
      if(incoming.homeHidden?.includes(name))(board.homeHidden??=[]).push(name)
    }
    const taken=new Set(board.todos.map(t=>t.id)), ids=new Map()
    for(const t of incoming.todos) {
      const id=taken.has(t.id)?uid():t.id
      ids.set(t.id,id)
      taken.add(id)
    }
    for (const t of incoming.todos) board.todos.push({...t,id:ids.get(t.id),parent:ids.get(t.parent)||''})
  }
  // Migrate lazily, including local guest drafts. Only save on the next user edit.
  function prepare(home) {
    const board=home.todo??={todos:[],lists:[]}
    for(const p of home.pages) {
      if(p.todos?.length) {
        let name=''
        if(p.id!=='notes') {
          const base=p.name.trim().slice(0,48)||'原清单'
          name=base
          let n=1
          while(['*','收集箱','全部清单',...board.lists].includes(name)) name=base+' · '+ ++n
        }
        const todos=p.todos.map(t=>t.parent||!name?t:{...t,bucket:name})
        merge(board,{todos,lists:name?[name]:[]})
      }
      delete p.todos
    }
  }
  function tabs() {
    const monitor=account&&Modules.page()
    const pages=monitor?db.pages.filter(p=>p.id!==monitor):db.pages
    const entries=pages.map(x=>btn('page',x.name,'',pageId===x.id?'selected':'',x.id))
    const n=db.todo.todos.filter(t=>!t.done && t.due && t.due<=today()).length
    entries.splice(1,0,'<button type="button" data-act="tasks" class="tdTab'+(active()?' selected':'')+'" '+
      (active()?'aria-current="page" ':'')+'title="今天到期或已经逾期 '+n+' 项">'+ico('ListChecks',16)+'待办'+
      '<small class="tdCount"'+(!n?' hidden':'')+'>'+n+'</small></button>')
    if(account){
      const notes=pages.findIndex(p=>p.id==='notes'||p.name==='随手记')
      const after=notes<0?entries.length:notes+1+(notes>=1?1:0)
      entries.splice(after,0,...Modules.tabs())
    }
    return entries.join('')
  }
  const today = () => dayKey(Date.now())
  const offset = (key, days) => new Date(Date.parse(key) + days * DAY).toISOString().slice(0, 10)
  const short = key => {
    const [y,m,d] = key.split('-')
    return (today().startsWith(y) ? '' : y + '年') + Number(m) + '月' + Number(d) + '日'
  }
  const pretty = key => key === today() ? '今天' : key === offset(today(),1) ? '明天' : short(key)
  // A child follows its root even when its parent has no due date.
  function categories(board){
    const byId=new Map(board.todos.map(t=>[t.id,t]))
    return task=>{
      for(let i=0;task?.parent && i<8;i++)task=byId.get(task.parent)
      return task?.bucket||''
    }
  }
  function setHidden(board,names){
    if(names.length)board.homeHidden=names
    else delete board.homeHidden
  }
  // The empty bucket is still the API inbox. Its undated items carry over
  // until the Beijing calendar day after completion, without changing due.
  const categoryName=name=>name||'默认待办'
  function inDay(task,name,day){
    if(task.due)return task.due===day
    return !name&&(!task.done||dayKey(task.done)===day)
  }
  function onHome(board,day,category=categories(board)){
    const hidden=new Set(board.homeHidden)
    return board.todos.filter(t=>{
      const name=category(t)
      return (!name||!hidden.has(name))&&inDay(t,name,day)
    })
  }
  function search(term) {
    const category=categories(db.todo)
    return db.todo.todos.filter(t=>[t.title,t.note,t.due,categoryName(category(t)),!category(t)?'收集箱':''].some(v=>includesText(v,term)))
      .map(t=>({key:t.id,title:t.title,detail:categoryName(category(t))+' · '+(t.done?'已完成':t.due?pretty(t.due):'无日期')}))
  }
  function read(note) {
    show(note.title,'<p class="read">'+esc(note.note||'暂无内容')+'</p><div class="tdNoteActions">'+
      btn('edit','编辑笔记','Pencil','solid',note.id)+btn('fromNote','创建待办','ListChecks','',note.id)+'</div>')
  }
  // The task editor, drag handlers, image upload and import/export share one request.
  let loading=null,ready=false
  function load(){
    if(loading)return loading
    const app=document.getElementById('zx-app')
    const script=document.createElement('script')
    script.nonce=app.nonce
    script.src=app.dataset.tasks
    loading=new Promise((resolve,reject)=>{
      script.onload=()=>{
        if(Todos.screen===screen){reject();return}
        ready=true
        if(active())panel()
        resolve()
      }
      script.onerror=reject
    }).catch(()=>{
      script.remove()
      loading=null
      const retry=$('#loadTasks')
      if(retry)retry.textContent='待办加载失败，点击重试'
      else toast('待办加载失败，请重试')
    })
    document.head.append(script)
    return loading
  }
  function screen(){
    load()
    return '<button type="button" id="loadTasks" class="solid" data-act="tasks">正在加载待办…</button>'
  }
  const invoke=name=>(...args)=>load().then(()=>{if(ready)Todos[name](...args)})
  let badgeDay=today()
  const badgeTimer=setInterval(()=>{
    if(ready)return clearInterval(badgeTimer)
    if(!db||badgeDay===today())return
    badgeDay=today()
    const tabs=$('#bar .tabs')
    if(tabs)tabs.innerHTML=Todos.tabs()
  },30000)
  return {taskText,notePreview,titleField,textHint,tooLong,load,active,categories,categoryName,inDay,setHidden,onHome,prepare,merge,destination,tabs,search,read,today,offset,pretty,short,screen,
    busy:()=>false,open:invoke('open'),start:invoke('start'),create:invoke('create'),fromNote:invoke('fromNote')}
})()
