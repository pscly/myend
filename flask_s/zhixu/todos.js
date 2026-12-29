// The task board belongs to the account, independently of removable desktop pages.
// A root owns its list membership. Descendants follow it when a branch moves.
const Todos = (() => {
  const active=()=>pageId==='@todo'
  const destination=(id,initial=false)=>{
    if (initial && new URLSearchParams(location.search).get('open')==='todo') return '@todo'
    if (id==='@todo') return id
    return db.pages.find(p=>p.id===id)?.id || db.pages[0].id
  }
  function merge(board,incoming) {
    for (const name of incoming.lists) if (!board.lists.includes(name)) board.lists.push(name)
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
    const entries=db.pages.map(x=>btn('page',x.name,'',pageId===x.id?'selected':'',x.id))
    const n=db.todo.todos.filter(t=>!t.done && t.due && t.due<=today()).length
    entries.splice(1,0,'<button type="button" data-act="tasks" class="tdTab'+(active()?' selected':'')+'" '+
      (active()?'aria-current="page" ':'')+'title="今天到期或已经逾期 '+n+' 项">'+ico('ListChecks',16)+'待办'+
      '<small class="tdCount"'+(!n?' hidden':'')+'>'+n+'</small></button>')
    return entries.join('')
  }
  function screen() {
    const s=state(db.todo)
    return '<div class="heading tdTitle"><div><div class="eyebrow">'+esc(who)+'<b> / </b>'+
      '<button id="tdSync" data-act="profile">'+(account?'同步中':'仅在本机')+'</button></div>'+
      '<h1>待办</h1></div><div class="tools"><label class="search">'+ico('Search')+
      '<input id="tdSearch" type="search" aria-label="搜索待办" placeholder="搜索待办和备注" value="'+esc(s.query)+'"><kbd>/</kbd></label>'+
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
    return '<div class="tdScope"><label>'+ico('Layers',16)+'<select aria-label="切换清单" id="tdScope">'+
      [['*','全部清单'],['','收集箱'],...p.lists.map(n=>[n,n])].map(([key,n])=>
        '<option value="'+esc(key)+'"'+(s.scope===key?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>'+
      button('newList','新建清单','Plus')+(s.scope && s.scope!=='*'?button('manage','管理清单','Settings2'):'')+'</div>'
  }
  function listDialog(p,rename=false){
    const s=state(p), old=rename?s.scope:''
    show(rename?'管理清单':'新建清单',
      field('listName','清单名称',old,'required maxlength="48" autofocus placeholder="例如：工作、学习、生活"')+
      (rename?'<button type="button" class="danger" id="tdRemoveList">移除清单，保留任务</button>':''), x=>{
        const name=x.listName.trim()
        if(!name || ['*','收集箱','全部清单'].includes(name) || (name!==old&&p.lists.includes(name)))return toast('请换一个清单名称')
        closeD()
        commit(p, tasks=>{
          if(rename){
            p.lists[p.lists.indexOf(old)]=name
            for(const t of tasks) if(t.bucket===old)t.bucket=name
          }else p.lists.push(name)
          s.scope=name
          resetQuery(s)
          choose(s,'all')
        })
      })
    if(rename)$('#tdRemoveList').onclick=()=>{
      show('移除清单','<p>移除「'+esc(old)+'」后，其中的任务及子任务都会回到收集箱。</p>',()=>{
        closeD()
        commit(p,tasks=>{
          for(const t of tasks) if(t.bucket===old)delete t.bucket
          p.lists=p.lists.filter(n=>n!==old)
          s.scope=''
        })
      },'移入收集箱')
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
  const today = () => dayKey(Date.now())
  const offset = (key, days) => new Date(Date.parse(key) + days * DAY).toISOString().slice(0, 10)
  const short = key => {
    const [y,m,d] = key.split('-')
    return (today().startsWith(y) ? '' : y + '年') + Number(m) + '月' + Number(d) + '日'
  }
  const pretty = key => key === today() ? '今天' : key === offset(today(),1) ? '明天' : short(key)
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
  function search(term) {
    return db.todo.todos.filter(t=>[t.title,t.note,t.due].some(v=>includesText(v,term)))
      .map(t=>({key:t.id,title:t.title,detail:'待办 · '+(t.done?'已完成':t.due?pretty(t.due):'无日期')}))
  }
  let dragging, lastDay=today()
  function busy() {
    return !!dragging || !!(db && state(db.todo).text)
  }
  function refresh(p) {
    if (p !== db.todo || !active()) return
    updateCount()
    const el = $('#todoDesk')
    if (el) el.outerHTML = view(p)
    else panel()
  }
  function commit(p, change, message) {
    const s=state(p)
    const previous=structuredClone({todos:p.todos,lists:p.lists,scope:s.scope})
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
  function matches(t,filter,day) {
    if(filter==='done') return !!t.done
    if(t.done) return false
    if(filter==='today') return t.due===today()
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
    const path=[(flat||!row.depth)&&ui.scope==='*'?bucketOf(row):'',flat?pathText(row):''].filter(Boolean).join(' › '), depth=flat?0:row.depth
    const late=!t.done && t.due && t.due<today()
    const due=t.due?(late?'逾期 · '+short(t.due):pretty(t.due)):''
    return '<div class="tdRow'+(t.done?' finished':'')+'" data-task="'+esc(t.id)+'" style="--depth:'+depth+'">'+
      (!flat?button('grip','拖动排序或调整层级','GripVertical','', 'class="tdGrip"'):'')+
      (!flat && n?button('fold',t.folded?'展开子任务':'收起子任务',t.folded?'ChevronRight':'ChevronDown','','aria-expanded="'+!t.folded+'"'):
        flat?'':'<span class="tdSpacer"></span>')+
      button('toggle',(t.done?'重新打开':'完成')+' · '+t.title,t.done?'Check':'','','role="checkbox" aria-checked="'+!!t.done+'"')+
      '<button type="button" class="tdName" data-todo="edit">'+(path?'<small>'+esc(path)+'</small>':'')+
      '<span>'+esc(t.title)+(n?'<small class="tdRatio">'+done+' / '+n+'</small>':'')+'</span>'+
      (t.note?'<small>'+esc(t.note)+'</small>':'')+
      (t.done?'<small>完成于 '+stamp(t.done)+'</small>':'')+'</button>'+
      (t.images?.length?button('photos','查看 '+t.images.length+' 张图片','Image',String(t.images.length)):'')+
      button('due',t.due?'截止 '+t.due:'设置日期',due?'':'CalendarPlus',esc(due),'class="'+(late?'tdLate':t.due===today()?'tdActive':!due?'tdSubtle':'')+'"')+
      button('star',t.important?'取消重要':'标为重要','Star','','aria-pressed="'+t.important+'"')+
      (row.depth<7?button('child','添加子任务','Plus'):'<span class="tdSpacer"></span>')+'</div>'
  }
  function view(p) {
    const s=state(p), term=s.query.trim()
    const rows=tree(p.todos).rows.filter(r=>s.scope==='*'||bucketOf(r)===s.scope)
    const tasks=rows.map(r=>r.task)
    const count=f=>tasks.filter(t=>matches(t,f,s.day)).length
    const done=count('done'), flat=s.filter!=='all'||!!term
    const visible=rows.filter(r=> term ? [r.task.title,r.task.note,r.task.due,pathText(r),bucketOf(r)].some(x=>includesText(x,term)) : flat ? matches(r.task,s.filter,s.day) :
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
      '<form class="tdQuick">'+ico('Plus',18)+'<input name="title" maxlength="180" autocomplete="off" aria-label="快速添加待办" placeholder="试试「明天 买花」" title="例如：明天 买花、下周一 交报告、2027-01-08 出行" value="'+esc(s.text)+'">'+
      button('quickDue','选择截止日','CalendarDays',draftDue?esc(pretty(draftDue)):'')+
      button('quickStar','标为重要','Star','','aria-pressed="'+!!s.important+'"')+
      '<button class="tdSubmit" aria-label="添加待办" title="添加待办">'+ico('CornerDownLeft',17)+'</button></form>'+
      '<div class="tdList">'+(visible.map(r=>taskView(r,flat)).join('')||
        '<div class="tdEmpty">'+ico('CircleCheck',23)+'<span>'+
        (term?'没有找到相关任务':!tasks.length?'从一件小事开始':s.filter==='all'?'所有待办都完成了':s.filter==='done'?'还没有已完成的任务':'这里没有待办')+'</span></div>')+'</div>'+
      (!flat && done ? button('completed',s.completed?'隐藏已完成':'显示已完成',s.completed?'EyeOff':'Eye',(s.completed?'隐藏':'显示')+'已完成 · '+done):'')+
      '</div>'+monthView(s,tasks)+'</section>'
  }
  function start(){
    closeD()
    goPage('@todo')
    $('.tdQuick input').focus({preventScroll:true})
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
      else {s.due=due; s.explicit=true; refresh(p); $('.tdQuick input').focus({preventScroll:true})}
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
    if (!matches(t,s.filter,s.day)) choose(s,'all')
    commit(p, list=>{
      if(parent) reveal([...parent.path,parent.task],true)
      list.push(t)
    })
  }
  function read(note) {
    show(note.title,'<p class="read">'+esc(note.note||'暂无内容')+'</p><div class="tdNoteActions">'+
      btn('edit','编辑笔记','Pencil','solid',note.id)+btn('fromNote','创建待办','ListChecks','',note.id)+'</div>')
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
      field('title','任务名称',t?.title||note?.title||'','required maxlength="180" autofocus')+
      '<div class="tdParentFields">'+options('bucket','所属清单',[['','收集箱'],...p.lists.map(n=>[n,n])],listName)+
      options('parent','上级任务',choices,root)+'</div>'+
      field('due','截止日期 · 北京时间',t?.due??(s.day||(['week','today'].includes(s.filter)?today():'')),'type="date" min="1900-01-01" max="9999-12-31"')+
      '<label class="field">备注<textarea name="note" rows="3" maxlength="5000" placeholder="写下细节或下一步…">'+esc(t?.note??note?.note)+'</textarea></label>'+
      TaskPhotos.field()+
      '<label><input name="important" type="checkbox" '+((t?.important??(s.filter==='important'))?'checked':'')+'>标为重要</label>'+tools, async x=>{
        const fields={title:x.title.trim(),note:x.note.trim(),due:x.due,important:!!x.important,parent:x.parent}
        if(!fields.title) return toast('请填写任务名称')
        if(!fields.parent && x.bucket)fields.bucket=x.bucket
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
    const parts=/^(今天|明天|后天|下周[一二三四五六日]|[0-9]{4}-[0-9]{2}-[0-9]{2})\s+(.+)$/u.exec(text.trim())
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
    const data={title:parsed?.title||title,note:'',due:parsed?.due||s.due,important:!!s.important,parent:''}
    s.text=''
    choose(s,s.filter,s.day)
    add(p,data)
    $('.tdQuick input').focus({preventScroll:true})
  }
  document.addEventListener('submit',submit)
  function withPhotos(files){
    if(!account) return toast('请先登录，再添加图片')
    const s=state(db.todo)
    const parsed=s.explicit?null:parsePrefix(s.text)
    edit(db.todo,'','',null,Array.from(files))
    const fields=mod.querySelector('form').elements
    fields.title.value=parsed?.title||s.text
    fields.due.value=parsed?.due||s.due
    fields.important.checked=!!s.important
  }
  document.addEventListener('paste',e=>{
    if(e.target.matches('.tdQuick input') && e.clipboardData.files.length){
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
    refresh(db.todo)
  })
  document.addEventListener('input',e=>{
    if(e.target.id==='tdSearch'){
      state(db.todo).query=e.target.value
      refresh(db.todo)
      return
    }
    if(!e.target.matches('.tdQuick input')) return
    const s=state(db.todo)
    s.text=e.target.value
    if(!s.explicit) {
      const due=parsePrefix(s.text)?.due||s.due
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
      case 'edit': return edit(p,id)
      case 'child': return edit(p,'',id)
      case 'fold': return commit(p,()=>{t.folded=!t.folded})
      default: return
    }
    refresh(p)
    if(action==='quickStar') $('.tdQuick input').focus({preventScroll:true})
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
  return {active,prepare,merge,destination,tabs,screen,open,search,start,create,busy,read,fromNote}
})()
