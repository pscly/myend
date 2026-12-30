// Only authenticated homes start the dashboard. No provider keys in the home document.
const Modules = (() => {
  const root = document.createElement('section')
  root.hidden=true
  root.id = 'zx-panel'
  const safe = new URLSearchParams(location.search).has('safe')
  const api = '/api/modules'
  let state, selectedSite, metric='balance', range = 7, busy = false
  const pick = s=>root.querySelector(s)
  const action = (id, label, icon, style='') =>
    '<button type="button" data-cmd="'+id+'" class="'+style+'" title="'+label+'" aria-label="'+label+'">'+
    (icon?ico(icon):'')+(style.includes('solo')?'':label)+'</button>'
  async function call(path='', method='GET', data) {
    const response = await fetch(api+path, {method, headers:{'X-Session':account.stamp,'Content-Type':'application/json'},
      body: data===undefined?undefined:JSON.stringify(data), cache:'no-store', redirect:'error'})
    if(response.status===204)return
    const payload = await response.json().catch(()=>null)
    if(!response.ok)throw Error(payload?.error || (response.status===401?'登录已过期，请刷新页面':'操作失败，请检查连接或输入大小'))
    return payload
  }
  const fmt = (v, digits=6)=>Number(v).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:digits})
  const amount = (v,u)=>u==='Credits'?fmt(v,10)+' Credits':(u==='CNY'?'¥':'$')+fmt(v)
  const size = n=>n<1048576?Math.ceil(n/1024)+' KB':fmt(n/1048576,2)+' MB'
  const day = i=>new Date(Date.parse(state.today)-i*86400000).toISOString().slice(0,10)
  const stamp = at=>new Date(at*1000+28800000).toISOString().slice(5,16).replace('T',' ')
  const last = row=>row.balance[Object.keys(row.balance).sort().at(-1)]
  const site = row=>row.provider!=='html'
  const compact=(value,unit)=>{
    const n=Number(value)
    const tiny=n!==0&&Math.abs(n)<.01
    const digits=tiny?Math.min(10,1-Math.floor(Math.log10(Math.abs(n)))):2
    const [whole,part]=fmt(value,digits).split('.')
    const prefix=unit==='CNY'?'¥':unit==='USD'?'$':''
    return '<span class="zx-num" title="'+esc(value)+' '+unit+'">'+
      (prefix?'<small>'+prefix+'</small>':'')+whole+'<span>.'+part+'</span>'+
      (unit==='Credits'?'<small> Credits</small>':'')+'</span>'
  }
  const unitName=u=>u==='CNY'?'人民币':u==='USD'?'美元':'点数'
  const idFor=r=>r.provider==='deepseek'?'Waves':last(r)?.values.Credits!=null?'Sparkles':'Layers'
  const symbol=r=>'<span class="zx-symbol">'+ico(idFor(r),19)+'</span>'
  const landscape='<svg class="zx-ranges" viewBox="0 0 150 92" aria-hidden="true">'+
    '<circle cx="113" cy="27" r="11" fill="#f7c080"/>'+
    '<path fill="currentColor" opacity=".11" d="M0 92Q46 37 67 50C91 62 121 15 150 23V92Z"/>'+
    '<path fill="currentColor" opacity=".17" d="M21 92C66 65 62 41 95 56S130 39 150 40V92Z"/>'+
    '<path fill="currentColor" opacity=".23" d="M52 92C92 75 110 48 150 65V92Z"/>'+
    '<path fill="none" stroke="currentColor" opacity=".45" d="M24 86Q52 59 86 70T150 58M71 32l5 2 4-4m2-4 4 1 3-3"/></svg>'
  function siteButton(row, selected){
    const values=Object.entries(last(row)?.values||{})
    return '<button type="button" data-mid="'+row.id+'" data-cmd="select" aria-pressed="'+selected+'" class="zx-site">'+(selected?landscape:'')+
      '<span class="zx-identity">'+symbol(row)+'<span>'+esc(row.title)+'</span>'+
      (row.error?'<i title="更新失败" aria-label="更新失败"></i>':'')+'</span>'+
      '<span class="zx-values">'+(values.map(([u,v])=>compact(v,u)).join('')||'暂无余额')+'</span></button>'
  }
  function tools(row){
    const pinned=row.pinned
    return '<div class="zx-tools">'+
      (site(row)&&!row.paused?action('refresh','刷新余额','RotateCcw','solo'):'')+
      action('pin',site(row)?(pinned?'取消优先显示':'优先显示'):(pinned?'停用自动运行':'打开此标签时自动运行'),
        site(row)?'Star':pinned?'Eye':'EyeOff','solo'+(pinned?' marked':''))+
      action('edit',site(row)?'编辑站点':'编辑模块','Pencil','solo')+'</div>'
  }
  function datesFor(row,unit){
    return Array.from({length:range},(_,i)=>{
      const date=day(range-i-1)
      const usage=row.usage[date]?.unit===unit?row.usage[date]:null
      return {date,balance:row.balance[date]?.values[unit],cost:usage?.cost,requests:usage?.requests}
    })
  }
  function trend(points,unit,key){
    const samples=points.filter(p=>p[key]!=null)
    const vals=samples.map(p=>+p[key])
    const line=key==='balance',min=line?Math.min(...vals):Math.min(0,...vals)
    const max=line?Math.max(...vals):Math.max(...vals,0),span=max-min||1
    const value=v=>key==='requests'?Number(v).toLocaleString('zh-CN')+' 次':amount(v,unit)
    const width=720,step=width/points.length
    const y=n=>max===min?69:122-(n-min)*108/span
    let stroke='',marks='',connected=false
    points.forEach((p,i)=>{
      if(p[key]==null){connected=false;return}
      const x=(i+.5)*step,h=y(+p[key])
      const hint='<title>'+p.date+' · '+value(p[key])+'</title>'
      if(line){
        stroke+=(connected?'L':'M')+x+' '+h
        marks+='<circle cx="'+x+'" cy="'+h+'" r="'+(range===7?4:2.5)+'">'+hint+'</circle>'
      }else{
        const w=Math.min(step*.56,28)
        marks+='<rect x="'+(x-w/2)+'" y="'+Math.min(h,y(0))+'" width="'+w+'" height="'+Math.max(1,Math.abs(y(0)-h))+'" rx="3">'+hint+'</rect>'
      }
      connected=true
    })
    const enter=points.map(p=>p[key]==null?'暂无记录':value(p[key]))
    const labels=points.map(p=>p.date.slice(5))
    return '<div class="zx-graph" data-key="'+key+'">'+
      '<div class="zx-axis"><span>'+value(max)+'</span><span>'+value(min)+'</span></div>'+
      '<div class="zx-scope" tabindex="0" role="slider" aria-label="按日期查看数值" aria-valuemin="1" aria-valuemax="'+range+'" aria-valuenow="'+range+'" aria-valuetext="'+labels.at(-1)+' '+enter.at(-1)+'" data-values="'+esc(JSON.stringify(enter))+'">'+
      '<svg aria-hidden="true" viewBox="0 0 720 136" preserveAspectRatio="none"><path d="M0 14H720M0 68H720M0 122H720" stroke="currentColor" opacity=".17" stroke-dasharray="4 4"/>'+
      '<path d="'+stroke+'" fill="none" stroke="currentColor" stroke-width="2.6" vector-effect="non-scaling-stroke"/>'+marks+'</svg>'+
      '<span class="zx-marker"><span></span></span><div class="zx-labels">'+
      labels.filter((d,i)=>!i||i===range-1||i===Math.floor(range/2)).map(d=>'<span>'+d+'</span>').join('')+'</div></div></div>'
  }
  function inspectChart(el,index){
    index=Math.max(0,Math.min(range-1,index))
    const msg=day(range-1-index).slice(5)+'　'+JSON.parse(el.dataset.values)[index]
    el.setAttribute('aria-valuenow',index+1)
    el.setAttribute('aria-valuetext',msg)
    const mark=el.querySelector('.zx-marker')
    mark.firstChild.textContent=msg
    mark.style.left=(index+.5)/range*100+'%'
    mark.classList.toggle('right',index>=range/2)
  }
  const metrics={balance:'余额',cost:'费用',requests:'请求'}
  function history(points,u){
    const options=Object.keys(metrics).filter(k=>points.filter(p=>p[k]!=null).length>1)
    if(!options.length){
      const initial=points.find(p=>p.balance!=null)
      const first=initial?.date===state.today
      return '<div class="zx-sparse">'+ico('CalendarCheck2',20)+'<div><b>'+(first?'已记录今日余额':initial?'本期有一笔余额记录':'本期暂无余额记录')+'</b>'+
        '<span>'+(initial?initial.date+(first?' · 明日采集后可查看对比':' · 再次采集后可查看走势'):'上方保留最近一次查询结果')+'</span></div></div>'
    }
    const key=options.includes(metric)?metric:options[0]
    const n=points.filter(r=>r[key]!=null).length
    return '<div class="zx-history"><div class="zx-line"><strong>'+metrics[key]+'趋势 <small>'+n+' 天有记录</small></strong>'+
      (options.length>1?'<div class="zx-seg">'+options.map(k=>action('chart-'+k,metrics[k],null,k===key?'selected':'')).join('')+'</div>':'')+
      '</div>'+trend(points,u,key)+'</div>'
  }
  function table(rows,u,usage){
    const raw=v=>v==null?'—':esc(v)
    return '<div class="zx-table"><table><thead><tr><th>日期</th><th>余额</th>'+(usage?'<th>费用</th><th>请求</th>':'')+
      '</tr></thead><tbody>'+rows.map(p=>'<tr><td>'+p.date.slice(5)+'</td><td>'+raw(p.balance)+'</td>'+
      (usage?'<td>'+raw(p.cost)+'</td><td>'+raw(p.requests)+'</td>':'')+'</tr>').join('')+'</tbody></table></div>'
  }
  function detail(row,u){
    const points=datesFor(row,u)
    const daily=points.filter(p=>p.balance!=null||p.cost!=null).reverse()
    const today=points.at(-1),known=points.filter(p=>p.cost!=null)
    const period=row.usage[state.today]?.unit===u?row.usage[state.today].windows?.[range]:null
    const sum=k=>known.reduce((sum,p)=>sum+Number(p[k]),0)
    const requests=n=>n==null?'—':Number(n).toLocaleString('zh-CN')
    const money=n=>n==null?'—':compact(n,u)
    const stat=(label,value)=>'<div><span>'+label+'</span><b>'+value+'</b></div>'
    const label=period||known.length===range?'近 '+range+' 天':'已记录 '+known.length+' 天'
    const props=known.length?'<div class="zx-stats">'+stat('今日费用',money(today.cost))+stat('今日请求',requests(today.requests))+
      stat(label+'费用',money(period?.cost??sum('cost')))+stat(label+'请求',requests(period?.requests??sum('requests')))+'</div>':''
    const yesterday=points.at(-2).balance
    const delta=today.balance!=null&&yesterday!=null?Number(today.balance)-Number(yesterday):null
    return '<section class="zx-unit"><div class="zx-meta"><span>'+unitName(u)+'余额 <b>'+esc(last(row).values[u])+' '+u+'</b></span>'+
      (delta!=null?'<span>较昨日 '+(delta>0?'+':'')+fmt(delta,8)+'</span>':'')+'</div>'+props+history(points,u)+
      (period&&known.length<range?'<p class="zx-hint">近 '+range+' 天合计由站点提供，明细仅含开始采集后的记录。</p>':'')+
      (daily.length?'<details><summary>每日明细 · '+u+' <small>'+daily.length+' 天</small>'+ico('ChevronDown',16)+'</summary>'+table(daily,u,known.length)+'</details>':'')+'</section>'
  }
  function report(row){
    const latest=last(row)
    return '<article class="zx-report" data-mid="'+row.id+'"><div class="zx-report-top">'+
      '<div class="zx-report-name"><strong>'+esc(row.title)+'</strong><span>'+(latest?stamp(latest.at)+' 更新':'等待采集')+'</span></div>'+
      '<div class="zx-seg">'+[7,30,90].map(n=>action('range'+n,n+' 天',null,range===n?'selected':'')).join('')+'</div>'+tools(row)+'</div>'+
      (row.error?'<p class="zx-warning">'+esc(row.error)+' · '+stamp(row.attempted)+'</p>':'')+
      (latest?Object.keys(latest.values).map(u=>detail(row,u)).join(''):'<p class="zx-hint">暂无成功的余额记录，请检查站点和密钥。</p>')+'</article>'
  }
  // The frame has an opaque origin. Its port only supports operations against this id.
  async function mount(host,row,preview){
    if(safe && preview===undefined){host.textContent='安全模式 · 已停用脚本';return}
    const source=preview===undefined?await call('/'+row.id):null
    if(source&&source.rev!==row.rev)throw Error('模块已更新，请刷新页面')
    const html=preview??source.html
    if(!host.isConnected)return
    const frame=document.createElement('iframe')
    frame.sandbox='allow-scripts'
    frame.title=row.title
    frame.referrerPolicy='no-referrer'
    frame.height=row.height
    frame.src='/_zx/module-frame'
    const {port1,port2}=new MessageChannel()
    const local=new Map()
    let pending=0, loaded=false
    port1.onmessage=async ({data})=>{
      if(!frame.isConnected){port1.close();return}
      if(!data||!Number.isSafeInteger(data.id))return
      const {id,op,key,value}=data
      if(++pending>10){pending--;port1.postMessage({id,error:'请降低读写频率'});return}
      try{
        let result
        if(preview!==undefined){
          if(op==='set')local.set(key,value)
          if(op==='delete')local.delete(key)
          result=op==='keys'?[...local.keys()]:op==='get'?local.get(key)??null:true
        }else result=(await call('/'+row.id+'/data','POST',{op,key,value})).result
        port1.postMessage({id,result})
      }catch(e){port1.postMessage({id,error:e.message})}
      finally{pending--}
    }
    frame.onload=()=>{
      if(!loaded){loaded=true;frame.contentWindow.postMessage(html,'*',[port2])}
    }
    host.replaceChildren(frame)
  }
  const title='中转站余额监控'
  const draft='@new-html'
  const widgetId=id=>'@html:'+id
  let widgets=[], navigationRev=0, active=null, previous, template
  // Alias an existing tab without renaming or saving its notes.
  function page(){
    if(db.monitorHidden===true)return null
    const match=name=>db.pages.find(p=>p.id!=='home'&&p.id!=='notes'&&p.name.trim()===name)
    return (match(title)||match('自定义'))?.id||'@dashboard'
  }
  const virtual=id=>id===draft||id==='@dashboard'&&!!page()||widgets.some(w=>widgetId(w.id)===id)
  function tabs(){
    const entries=[]
    if(page())entries.push(btn('dashboard',title,'',pageId===page()?'selected':''))
    for(const row of widgets){
      const id=widgetId(row.id)
      entries.push(btn('widget',row.title,'CodeXml',pageId===id?'selected':'',id))
    }
    if(pageId===draft)entries.push(btn('widget','新建 HTML','CodeXml','selected',draft))
    return entries
  }
  function updateTabs(rows){
    navigationRev++
    const next=rows.map(({id,title})=>({id,title}))
    if(JSON.stringify(widgets)===JSON.stringify(next))return
    widgets=next
    $('#bar .tabs').innerHTML=Todos.tabs()
    centerTab()
  }
  async function navigation(){
    const rev=++navigationRev
    try{
      const rows=await call('/navigation')
      if(rev===navigationRev)updateTabs(rows)
    }catch{
      if(rev===navigationRev)toast('HTML 标签读取失败，请刷新页面重试')
    }
  }
  function newWidget(preset){
    if(pageId!==draft)previous=pageId
    template=preset
    if(pageId===draft)active=null
    goPage(draft)
  }
  const content=[
    {id:'page',name:'普通页面',icon:'NotebookTabs',description:'整理链接、笔记和空间',open:()=>pageEdit(true)},
    {id:'html',name:'自定义 HTML',icon:'CodeXml',description:'粘贴代码或导入本地 HTML 文件',open:()=>newWidget(null),render:widgetView}
  ]
  const plugins=[
    {id:'monitor',name:title,icon:'ChartNoAxesCombined',description:'查看余额、用量和历史趋势',open:()=>{
      if(!page()){delete db.monitorHidden;save()}
      goPage(page())
    },render:overview},
    {id:'water',name:'喝水记录',icon:'Coffee',description:'按天记录杯数，可修改源码',open:()=>newWidget({title:'喝水记录',html:sample,height:150})}
  ]
  const registry=new Map([...content,...plugins].map(entry=>[entry.id,entry]))
  function add(){
    const choice=p=>'<button type="button" data-act="plugin" data-v="'+p.id+'">'+ico(p.icon,21)+
      '<span><strong>'+p.name+'</strong><small>'+p.description+'</small></span>'+
      (p.id==='monitor'?'<em>'+(page()?'打开':'添加')+'</em>':'')+ico('ChevronRight',16)+'</button>'
    show('添加内容','<div class="zx-choices">'+content.map(choice).join('')+
      '<h3>插件</h3>'+plugins.map(choice).join('')+'</div>')
  }
  function open(id){
    closeD()
    registry.get(id)?.open()
  }
  function shell(name,html,tools='',sheet=false,hint=''){
    if(root.hidden)return
    root.setAttribute('aria-label',name)
    root.classList.toggle('zx-form-view',sheet)
    root.innerHTML='<div class="zx-line zx-top"><div><h2>'+esc(name)+'</h2>'+
      (hint?'<p class="zx-hint">'+hint+'</p>':'')+'</div><div class="zx-tools">'+tools+
      (sheet&&!tools?action('back','返回','ArrowLeft'):'')+'</div></div><p role="alert" class="zx-warning"></p>'+html
  }
  function renderSite(){
    const sites=state.items.filter(site).sort((a,b)=>b.pinned-a.pinned)
    const current=sites.find(r=>r.id===selectedSite)||sites[0]
    if(!current)return
    selectedSite=current.id
    pick('.zx-sites').innerHTML=sites.map(row=>siteButton(row,row===current)).join('')
    pick('.zx-insight').innerHTML=report(current)
  }
  function footer(monitor=false){
    return '<div class="zx-line zx-base"><span>'+ico('Database',15)+' 共享空间　'+size(state.used)+' / '+state.mb+' MB</span>'+
      '<div class="zx-tools">'+(account.admin?action('quotas','配额管理','SlidersHorizontal'):'')+
      (monitor?action('hide','隐藏插件','EyeOff'):'')+'</div></div>'
  }
  function overview(){
    shell(title,(state.items.some(site)?'<div class="zx-sites" aria-label="选择站点"></div><div class="zx-insight"></div>':
      '<div class="zx-empty">'+ico('ChartNoAxesCombined',32)+'<h3>还没有接入站点</h3>点击「添加站点」，选择服务商并填写 API Key。</div>')+
      footer(true),action('add','添加站点','Plus','selected'),false,'北京时间 · 每小时自动采集')
    renderSite()
  }
  function widgetView(){
    const row=state.items.find(r=>!site(r)&&widgetId(r.id)===pageId)
    if(!row){goPage(db.pages[0].id);toast('该模块已删除');return}
    shell(row.title,'<div class="zx-widget-box"><div class="zx-widget">'+
      (row.pinned?'':action('run','运行模块','Play'))+'</div></div>'+footer(),tools(row))
    if(row.pinned){
      const host=pick('.zx-widget')
      mount(host,row).catch(e=>host.textContent=e.message)
    }
  }
  function back(){
    if(pageId===draft)goPage(Todos.destination(previous))
    else registry.get(pageId===page()?'monitor':'html').render()
  }
  async function reload(){
    const view=active
    if(view===draft)return editor(null,true)
    const next=await call(view===page()?'':'?view=html')
    if(view!==active)return
    state=next
    updateTabs(next.items.filter(r=>!site(r)))
    back()
  }
  function present(){
    if(window!==window.top)return
    const view=pageId===page()||virtual(pageId)?pageId:null
    if(active===view)return
    active=view
    state=null
    root.hidden=!view
    root.replaceChildren()
    if(!view)return
    if(!root.isConnected)$('#content').before(root)
    shell(view===page()?title:'HTML 模块','<div class="zx-loading">正在读取…</div>')
    work(reload)
  }
  const sample=`<style>
button{background:#106954;color:white;border:0;padding:9px 18px;border-radius:20px}
b{font:36px Georgia;margin-right:20px}
</style>
<p>今天喝了几杯水？</p>
<b id="count">0</b><button id="more">再喝一杯</button>
<script>
(async()=>{
  const day = new Date().toLocaleDateString()
  const el = document.querySelector('#count')
  el.textContent = await zx.get(day) || 0
  document.querySelector('#more').onclick = async () => {
    const n = Number(el.textContent) + 1
    await zx.set(day,n)
    el.textContent = n
  }
})()
</script>`
  async function editor(row,html=row?.provider==='html'){
    const editing=!!row,view=active
    const source=editing&&html?await call('/'+row.id):null
    if(view!==active)return
    if(source&&source.rev!==row.rev)throw Error('模块已更新，请刷新页面')
    const options={...state?.providers}
    if(row&&!html&&!options[row.provider])options[row.provider]='已下线'
    const provider=html?'html':row?.provider||Object.keys(options)[0]
    const label=row?.title??(html?template?.title:options[provider])
    const fields=html?
      '<section id="zx-source"><label>模块代码<textarea spellcheck="false" required name="source" maxlength="256000" placeholder="在这里粘贴 HTML">'+esc(source?.html??template?.html)+'</textarea></label>'+
      '<div class="zx-line">'+action('import','导入 HTML','Upload')+'<input hidden type="file" accept=".html,.htm,text/html">'+action('preview','预览','Play')+'</div>'+
      '<p class="zx-hint">支持 HTML、CSS 和内联 JS。沙箱限制联网，请勿放入密钥。只运行信任的代码。预览数据不会保存。</p>'+
      '<details><summary>模块存储接口</summary><p class="zx-hint">独立的异步 JSON 存储 · zx.get(key)、zx.set(key, value)、zx.delete(key)、zx.keys()</p></details></section>'+
      '<div id="zx-preview" hidden></div><label>高度（像素）<input name="height" type="number" required min="100" max="800" value="'+(row?.height??template?.height??300)+'"></label>':
      '<section id="zx-key"><label>API Key<input name="token" type="password" maxlength="512" autocomplete="new-password" '+(editing?'':'required')+' placeholder="'+(editing?'留空保留现有密钥':'仅发送给所选站点')+'"></label>'+
      '<p class="zx-hint">密钥在服务器加密保存。更换同一账号的密钥会保留历史，切换账号请添加新站点。</p></section>'
    shell((editing?'编辑':'添加')+(html?' HTML 模块':'站点'),'<form autocomplete="off">'+
      (html?'':'<label>服务商<select name="provider" '+(editing?'disabled':'')+'>'+
        Object.entries(options).map(([id,name])=>'<option value="'+esc(id)+'" '+(id===provider?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label>')+
      '<label>名称<input name="label" required maxlength="64" placeholder="标签页名称" value="'+esc(label)+'"></label>'+fields+
      '<label class="zx-check"><input type="checkbox" name="pin" '+(!editing||row.pinned?'checked':'')+'>'+(html?'打开此标签时自动运行':'优先显示')+'</label>'+
      '<div class="zx-line">'+(editing?action('delete',html?'删除模块':'删除站点','Trash2','danger'):'<span></span>')+
      '<div class="zx-tools">'+action('back','取消')+'<button class="selected">保存</button></div></div></form>','',true)
    const form=pick('form'), f=form.elements
    if(html){
      const input=pick('input[type=file]')
      pick('[data-cmd=import]').onclick=()=>input.click()
      input.onchange=async()=>{
        const file=input.files[0]
        if(!file)return
        input.value=''
        try{
          if(file.size>1024000)throw Error('文件过大')
          const code=await file.text()
          if(code.length>256000)throw Error('代码最多 256000 个字符')
          if(!form.isConnected||f.source.value&&!confirm('用文件内容替换当前代码？'))return
          f.source.value=code
          if(!f.label.value)f.label.value=file.name.replace(/\.html?$/i,'').slice(0,64)
        }catch(e){toast(e.message)}
      }
      pick('[data-cmd=preview]').onclick=()=>{
        const host=pick('#zx-preview')
        host.hidden=false
        mount(host,{title:'临时预览',height:Math.max(100,Math.min(800,+f.height.value))},f.source.value)
        host.scrollIntoView({block:'nearest'})
      }
    }else f.provider.onchange=()=>{
      f.label.value=options[f.provider.value]
      f.token.value=''
    }
    if(editing)pick('[data-cmd=delete]').onclick=()=>{
      if(confirm('删除「'+row.title+'」和全部历史数据？此操作无法撤销。'))
        work(async()=>{
          await call('/'+row.id,'DELETE',{rev:row.rev})
          if(html)updateTabs(widgets.filter(w=>w.id!==row.id))
          if(view!==active)return
          if(html)goPage(db.pages.find(p=>p.id==='notes')?.id||db.pages[0].id)
          else await reload()
        })
    }
    form.onsubmit=e=>{
      e.preventDefault()
      const payload={title:f.label.value.trim(),provider:html?'html':f.provider.value,pinned:f.pin.checked,rev:row?.rev}
      if(html)Object.assign(payload,{html:f.source.value,height:+f.height.value})
      else payload.token=f.token.value.trim()
      work(async()=>{
        const saved=await call(editing?'/'+row.id:'',editing?'PATCH':'POST',payload)
        if(html){
          const tab={id:saved.id,title:payload.title}
          updateTabs(editing?widgets.map(w=>w.id===tab.id?tab:w):[...widgets,tab])
        }else{
          selectedSite=saved.id
          f.token.value=''
        }
        if(view!==active)return
        if(html&&!editing)goPage(widgetId(saved.id))
        else await reload()
      })
    }
  }
  async function quotas(){
    const rows=await call('/admin/quotas')
    if(root.hidden||!state)return
    shell('配额管理','<p class="zx-hint">每人默认 50 MB。调低配额保留已有数据，0 MB 表示禁止新增。</p>'+
      rows.map(r=>'<form class="zx-quota" data-uid="'+r.uid+'"><strong>'+esc(r.name)+'</strong><span>'+size(r.used)+'</span><input type="number" required min="0" max="10240" aria-label="配额 MB" value="'+r.mb+'"> MB<button class="selected">保存</button></form>').join(''),action('back','返回'),true)
    for(const form of root.querySelectorAll('form'))form.onsubmit=e=>{
      e.preventDefault()
      work(async()=>{
        await call('/admin/quotas','POST',{uid:+form.dataset.uid,mb:+form.querySelector('input').value})
        const next=await call(pageId===page()?'':'?view=html')
        if(!form.isConnected)return
        state=next
        form.querySelector('button').textContent='已保存'
        form.oninput=()=>form.querySelector('button').textContent='保存'
      })
    }
  }
  async function work(fn){
    if(busy)return
    busy=true
    const view=active
    root.setAttribute('aria-busy','true')
    try{await fn()}catch(e){
      if(root.hidden||active!==view)return
      if(!state&&active!==draft)shell(view===page()?title:'HTML 模块',action('retry','重新读取','RotateCcw'))
      pick('[role=alert]').textContent=e.message
      pick('[role=alert]').scrollIntoView({block:'nearest'})
    }finally{
      busy=false
      root.removeAttribute('aria-busy')
      if(!root.hidden&&pick('.zx-loading')&&!state)work(reload)
    }
  }
  function start(){
    if(window!==window.top)return
    root.addEventListener('keydown',e=>{
      e.stopPropagation()
      if(e.key==='Escape'&&root.classList.contains('zx-form-view')&&!busy)back()
      if(e.target.matches('.zx-scope')&&['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault()
        inspectChart(e.target,Number(e.target.getAttribute('aria-valuenow'))+(e.key==='ArrowLeft'?-2:0))
      }
    })
    const pointAt=e=>{
      const el=e.target.closest('.zx-scope')
      if(!el)return
      const rect=el.getBoundingClientRect()
      inspectChart(el,Math.floor(range*(e.clientX-rect.left)/rect.width))
    }
    root.addEventListener('pointermove',pointAt)
    root.addEventListener('pointerdown',pointAt)
    root.onclick=e=>{
      const target=e.target.closest('[data-cmd]')
      const cmd=target?.dataset.cmd
      if(!cmd||['delete','preview','import'].includes(cmd))return
      work(async()=>{
        if(cmd==='retry')return reload()
        if(cmd==='back')return back()
        if(cmd==='quotas')return quotas()
        if(cmd==='add')return editor()
        if(cmd==='hide'){
          if(confirm('从导航隐藏余额监控？站点和历史会保留，定时采集继续。可通过「+」重新添加。')){
            db.monitorHidden=true
            save()
            goPage(db.pages.find(p=>p.id==='notes')?.id||db.pages[0].id)
          }
          return
        }
        if(cmd.startsWith('range')||cmd.startsWith('chart-')||cmd==='select'){
          if(cmd==='select'){selectedSite=target.dataset.mid;metric='balance'}
          else if(cmd.startsWith('range'))range=+cmd.slice(5)
          else metric=cmd.slice(6)
          renderSite()
          const selector=cmd==='select'?'[aria-pressed=true]':'[data-cmd="'+cmd+'"]'
          pick(selector)?.focus({preventScroll:true})
          return
        }
        const item=target.closest('[data-mid]')
        const row=state.items.find(r=>item?r.id===item.dataset.mid:widgetId(r.id)===pageId)
        if(!row)return
        if(cmd==='edit')return editor(row)
        if(cmd==='run')return mount(pick('.zx-widget'),row)
        const view=active
        if(cmd==='pin')await call('/'+row.id,'PATCH',{rev:row.rev,pinned:!row.pinned})
        if(cmd==='refresh'){
          try{await call('/'+row.id+'/refresh','POST',{})}
          catch(e){if(view===active)await reload();throw e}
        }
        if(view===active)await reload()
      })
    }
    navigation()
    const jump=()=>{if(location.hash==='#dashboard'&&page())goPage(page())}
    window.addEventListener('hashchange',jump)
    jump()
    setInterval(()=>{
      if(!document.hidden&&!root.hidden&&!busy&&pick('.zx-sites')&&!root.contains(document.activeElement)&&!pick('details[open]')){
        work(async()=>{
          const next=await call()
          if(root.hidden||!pick('.zx-sites'))return
          updateTabs(next.items.filter(r=>!site(r)))
          state=next
          if(!next.items.some(site))overview()
          else renderSite()
        })
      }
    },300000)
  }
  return {start,page,present,add,open,tabs,virtual,title}
})()
