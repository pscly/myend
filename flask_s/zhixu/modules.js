// Only authenticated homes start the dashboard. No provider keys in the home document.
const Modules = (() => {
  const button = '<button type="button" class="zx-open" aria-label="我的看板" title="我的看板">'+ico('ChartNoAxesCombined',20)+'</button>'
  const dlg = document.createElement('dialog')
  dlg.id = 'zx-panel'
  dlg.setAttribute('aria-label','我的看板')
  const strip = document.createElement('section')
  strip.id = 'zx-strip'
  const safe = new URLSearchParams(location.search).has('safe')
  const api = '/api/modules'
  let state, selectedSite, range = 7, busy = false
  const pick = s=>dlg.querySelector(s)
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
  const last = row=>Object.values(row.balance).at(-1)
  const site = row=>row.provider!=='html'
  function changes(row,unit){
    const current=row.balance[state.today]?.values[unit], old=row.balance[day(1)]?.values[unit]
    if(current==null||old==null)return '暂无昨日对比'
    const diff=(Number(current)-Number(old)).toFixed(8)
    return '较昨日 '+(+diff>0?'+':'')+fmt(diff,8)
  }
  function graph(points,unit,bars=false){
    const entries=points.filter(p=>p.v!=null)
    if(!entries.length)return '<p class="zx-hint">这段时间还没有数据</p>'
    const vals=entries.map(p=>+p.v)
    const min=bars?0:Math.min(...vals), max=Math.max(...vals)
    let path='', dots='', prev=false
    points.forEach(({date,v},i)=>{
      if(v==null){prev=false;return}
      const x=6+348*i/(points.length-1), y=max===min?(bars?78:43):78-68*(+v-min)/(max-min)
      const label='<title>'+date+' · '+amount(v,unit)+'</title>'
      if(bars)dots+='<rect x="'+(x-3)+'" y="'+y+'" width="6" height="'+Math.max(1,78-y)+'" rx="2">'+label+'</rect>'
      else{
        path+=(prev?'L':'M')+x+' '+y
        dots+='<circle cx="'+x+'" cy="'+y+'" r="'+(range===7?3.6:2)+'">'+label+'</circle>'
      }
      prev=true
    })
    return '<svg viewBox="0 0 360 86" class="zx-plot" role="img" aria-label="'+(bars?'每日费用':'每日余额')+'"><path d="M6 10H354M6 44H354M6 78H354" stroke="currentColor" opacity=".13" stroke-dasharray="3 4"/><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="2.5"/>'+dots+'</svg>'+
      '<div class="zx-line zx-hint"><span>'+day(range-1).slice(5)+'</span><span>'+(entries.length===1?'首次记录':entries.length+' 天有记录')+'</span><span>'+state.today.slice(5)+'</span></div>'
  }
  function trends(row,unit){
    const dates=Array.from({length:range},(_,i)=>day(range-i-1))
    const series=dates.map(date=>({date,v:row.balance[date]?.values[unit]}))
    const costs=dates.map(date=>({date,v:row.usage[date]?.unit===unit?row.usage[date].cost:null}))
    const records=dates.filter((d,i)=>series[i].v!=null||costs[i].v!=null).reverse()
    const hasCosts=costs.some(p=>p.v!=null)
    const total=costs.reduce((a,p)=>a+Number(p.v||0),0)
    const windowTotal=row.usage[state.today]?.unit===unit?row.usage[state.today]?.windows?.[range]:null
    const summary=windowTotal?'近 '+range+' 天费用 · '+windowTotal.requests+' 次请求':'实际费用 · 已报合计'
    const value=last(row).values[unit]
    return '<div class="zx-money">'+(unit==='Credits'?fmt(value,10):amount(value,unit))+' <small>'+unit+'</small></div>'+
      '<div class="zx-line zx-hint"><span>'+changes(row,unit)+'</span><span>'+stamp(last(row).at)+' 更新</span></div>'+
      graph(series,unit)+(hasCosts?'<div class="zx-cost"><div class="zx-line"><b>'+summary+'</b><span>'+amount(windowTotal?.cost??total,unit)+'</span></div>'+graph(costs,unit,true)+(windowTotal?'<p class="zx-hint">站点汇总含采集前的消费，图中仅展示已有的每日记录。</p>':'')+'</div>':'')+
      '<details><summary>每日明细 · '+unit+'</summary><table><thead><tr><th>日期</th><th>余额</th>'+(hasCosts?'<th>实际费用</th><th>请求</th>':'')+'</tr></thead><tbody>'+
      records.map(d=>{
        const v=row.balance[d]?.values[unit], u=row.usage[d]
        return '<tr><td>'+d.slice(5)+'</td><td>'+(v==null?'—':fmt(v,10))+'</td>'+(hasCosts?'<td>'+(u?.unit===unit?fmt(u.cost,10)+'</td><td>'+u.requests:'—</td><td>—')+'</td>':'')+'</tr>'
      }).join('')+'</tbody></table></details>'
  }
  function title(row){
    return '<strong>'+ico(site(row)?'ChartNoAxesCombined':'CodeXml',19)+esc(row.title)+'</strong>'
  }
  function card(row){
    const content=site(row)?
      (row.error?'<p class="zx-warning">'+esc(row.error)+' · '+stamp(row.attempted)+'</p>':'')+
      (last(row)?Object.keys(last(row).values).map(u=>trends(row,u)).join(''):'<p>暂无余额记录</p>'):
      '<div class="zx-widget">'+action('run','运行模块','Play')+'</div>'
    return '<article data-mid="'+row.id+'"><div class="zx-line">'+title(row)+'<div class="zx-tools">'+
      (site(row)&&!row.paused?action('refresh','刷新余额','RotateCcw','solo'):'')+
      action('pin',row.pinned?'从首页隐藏':'显示在首页',row.pinned?'Eye':'EyeOff','solo')+
      action('edit','编辑模块','Pencil','solo')+'</div></div>'+content+'</article>'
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
  function position(){
    const parent=document.body.classList.contains('floatStudy')?$('.folio'):$('#hero')
    if(strip.parentNode!==parent)parent.insertBefore(strip,parent.querySelector('.lowerCue'))
  }
  function pins(){
    const pinned=state.items.filter(r=>r.pinned)
    const snapshot=JSON.stringify(pinned)
    if(strip.snapshot===snapshot)return
    strip.snapshot=snapshot
    strip.hidden=!pinned.length
    const sites=pinned.filter(site), widgets=pinned.filter(r=>!site(r))
    const widgetKey=JSON.stringify(widgets)
    const summary=sites.length?'<div class="zx-summary">'+sites.map(r=>{
      const values=last(r)?.values
      return '<button class="zx-open" data-site="'+r.id+'" title="查看趋势">'+title(r)+'<b>'+
        (values?Object.entries(values).map(([u,v])=>amount(v,u)).join(' · '):'—')+
        '</b><small>'+(r.error?'更新失败':last(r)?stamp(last(r).at):'待更新')+'</small>'+ico('ArrowUpRight',16)+'</button>'
    }).join('')+'</div>':''
    if(strip.widgetKey===widgetKey){
      strip.querySelector('.zx-summary')?.remove()
      strip.insertAdjacentHTML('afterbegin',summary)
      return
    }
    strip.widgetKey=widgetKey
    strip.innerHTML=summary+(widgets.length?'<div class="zx-custom">'+widgets.map(r=>'<div><button class="zx-open">'+title(r)+ico('ArrowUpRight',16)+'</button><div class="zx-widget"></div></div>').join('')+'</div>':'')
    position()
    strip.querySelectorAll('.zx-widget').forEach((host,i)=>mount(host,widgets[i]).catch(e=>host.textContent=e.message))
  }
  function shell(name,html,tools=''){
    dlg.innerHTML='<div class="zx-line zx-top"><h2>'+name+'</h2><div class="zx-tools">'+tools+action('close','关闭','X','solo')+'</div></div><p role="alert" class="zx-warning"></p>'+html
    dlg.scrollTop=0
  }
  function overview(){
    const items=state.items.slice()
    const index=items.findIndex(r=>r.id===selectedSite)
    if(index>0)items.unshift(...items.splice(index,1))
    const capacity=size(state.used)+' / '+state.mb+' MB'
    shell('我的看板','<div class="zx-line zx-meta"><div class="zx-tools">'+[7,30,90].map(n=>action('range'+n,n+' 天',null,range===n?'selected':'')).join('')+'</div><span>北京时间 · 每小时采集</span></div>'+
      '<div class="zx-grid">'+items.map(card).join('')+
      (!state.items.length?'<div class="zx-empty">添加 AI 站点查看每日余额，或用 HTML 写一个自己的模块。</div>':'')+'</div>'+
      '<div class="zx-line zx-base"><span>'+ico('Database',15)+' 模块空间　'+capacity+'</span>'+
      (account.admin?action('quotas','配额管理','SlidersHorizontal'):'')+'</div>',
      action('add','添加模块','Plus','selected'))
  }
  async function reload(open=true){
    state=await call()
    pins()
    if(open&&dlg.open)overview()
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
  async function editor(row){
    const editing=!!row
    const source=editing&&!site(row)?await call('/'+row.id):null
    if(source&&source.rev!==row.rev)throw Error('模块已更新，请重新打开看板')
    const code=source?.html??sample
    const options={html:'HTML 自定义模块', ...state.providers}
    if(row&&!options[row.provider])options[row.provider]='已下线'
    const provider=row?.provider||'html'
    shell(editing?'编辑模块':'添加模块','<form autocomplete="off"><label>类型<select name="provider" '+(editing?'disabled':'')+'>'+
      Object.entries(options).map(([id,label])=>'<option value="'+esc(id)+'" '+(id===provider?'selected':'')+'>'+esc(label)+'</option>').join('')+
      '</select></label><label>名称<input name="label" required maxlength="64" value="'+esc(row?.title??'喝水记录')+'"></label>'+
      '<section id="zx-source"><label>模块代码<textarea spellcheck="false" name="source" maxlength="256000">'+esc(code)+'</textarea></label>'+
      '<p class="zx-hint">支持 HTML、CSS 和内联 JS。只运行信任的代码，请勿填写密钥。沙箱限制联网。每个模块独享异步 JSON 接口 zx.get(key)、zx.set(key, value)、zx.delete(key)、zx.keys()。</p>'+
      '<div class="zx-line"><label>高度（像素）<input name="height" type="number" min="100" max="800" value="'+(row?.height||180)+'"></label>'+action('preview','预览','Play')+'</div>'+
      '<div id="zx-preview" hidden></div></section>'+
      '<section id="zx-key"><label>API Key<input name="token" type="password" maxlength="512" autocomplete="new-password" placeholder="'+(editing?'留空保留现有密钥':'仅发送给所选站点')+'"></label>'+
      '<p class="zx-hint">密钥在服务器加密保存。更换同一账号的密钥会保留历史，切换账号请新建模块。</p></section>'+
      '<label class="zx-check"><input type="checkbox" name="pin" '+(!editing||row.pinned?'checked':'')+'>显示在首页</label>'+
      '<div class="zx-line">'+(editing?action('delete','删除模块','Trash2','danger'):'<span></span>')+'<div class="zx-tools">'+action('back','取消')+'<button class="selected">保存</button></div></div></form>')
    const form=pick('form'), f=form.elements
    const toggle=()=>{
      const html=f.provider.value==='html'
      pick('#zx-source').hidden=!html
      pick('#zx-key').hidden=html
      f.token.required=!html&&!editing
      f.source.required=html
      f.height.disabled=!html
    }
    f.provider.onchange=()=>{
      f.label.value=f.provider.value==='html'?'喝水记录':options[f.provider.value]
      f.token.value=''
      toggle()
    }
    toggle()
    pick('[data-cmd=preview]').onclick=()=>{
      const host=pick('#zx-preview')
      host.hidden=false
      mount(host,{title:'临时预览',height:Math.max(100,Math.min(800,+f.height.value))},f.source.value)
      host.scrollIntoView({block:'nearest'})
    }
    if(editing)pick('[data-cmd=delete]').onclick=()=>{
      if(confirm('删除「'+row.title+'」和全部历史数据？此操作无法撤销。'))
        work(async()=>{await call('/'+row.id,'DELETE',{rev:row.rev});await reload()})
    }
    form.onsubmit=e=>{
      e.preventDefault()
      const payload={title:f.label.value,provider:f.provider.value,pinned:f.pin.checked,rev:row?.rev}
      if(payload.provider==='html')Object.assign(payload,{html:f.source.value,height:+f.height.value})
      else payload.token=f.token.value.trim()
      work(async()=>{
        await call(editing?'/'+row.id:'',editing?'PATCH':'POST',payload)
        f.token.value=''
        await reload()
      })
    }
  }
  async function quotas(){
    const rows=await call('/admin/quotas')
    shell('配额管理','<p class="zx-hint">每人默认 50 MB。调低配额保留已有数据，0 MB 表示禁止新增。</p>'+
      rows.map(r=>'<form class="zx-quota" data-uid="'+r.uid+'"><strong>'+esc(r.name)+'</strong><span>'+size(r.used)+'</span><input type="number" required min="0" max="10240" aria-label="配额 MB" value="'+r.mb+'"> MB<button class="selected">保存</button></form>').join(''),action('back','返回'))
    for(const form of dlg.querySelectorAll('form'))form.onsubmit=e=>{
      e.preventDefault()
      work(async()=>{
        await call('/admin/quotas','POST',{uid:+form.dataset.uid,mb:+form.querySelector('input').value})
        state=await call()
        form.querySelector('button').textContent='已保存'
        form.oninput=()=>form.querySelector('button').textContent='保存'
      })
    }
  }
  async function work(fn){
    if(busy)return
    busy=true
    dlg.setAttribute('aria-busy','true')
    try{await fn()}catch(e){
      if(!dlg.open)return
      pick('[role=alert]').textContent=e.message
      dlg.scrollTop=0
    }finally{busy=false;dlg.removeAttribute('aria-busy')}
  }
  function open(focusId){
    if(dlg.open||busy)return
    shell('我的看板','正在读取…')
    dlg.showModal()
    selectedSite=focusId
    work(()=>reload())
  }
  function start(){
    if(window!==window.top)return
    document.body.append(dlg)
    $('#study .floatNav')?.insertAdjacentHTML('beforeend',button)
    document.addEventListener('click',e=>{const btn=e.target.closest('.zx-open');if(btn)open(btn.dataset.site)})
    document.addEventListener('keydown',e=>{if(dlg.open)e.stopImmediatePropagation()},true)
    dlg.onclose=()=>{dlg.replaceChildren()}
    dlg.onclick=e=>{
      const cmd=e.target.closest('[data-cmd]')?.dataset.cmd
      if(!cmd||cmd==='delete'||cmd==='preview')return
      if(cmd==='close'){dlg.close();return}
      work(async()=>{
        if(cmd==='back')return overview()
        if(cmd==='quotas')return quotas()
        if(cmd==='add')return editor()
        if(cmd.startsWith('range')){range=+cmd.slice(5);return overview()}
        const item=e.target.closest('[data-mid]')
        const row=state.items.find(r=>r.id===item.dataset.mid)
        if(cmd==='edit')return editor(row)
        if(cmd==='run')return mount(item.querySelector('.zx-widget'),row)
        if(cmd==='pin')await call('/'+row.id,'PATCH',{rev:row.rev,pinned:!row.pinned})
        if(cmd==='refresh'){
          try{await call('/'+row.id+'/refresh','POST',{})}
          catch(e){await reload();throw e}
        }
        await reload()
      })
    }
    new MutationObserver(position).observe(document.body,{attributes:true,attributeFilter:['class']})
    window.addEventListener('hashchange',()=>{if(location.hash==='#dashboard')open()})
    if(location.hash==='#dashboard')open()
    else reload(false).catch(()=>{})
    setInterval(()=>{
      if(!document.hidden&&!dlg.open&&!busy)reload(false).catch(()=>{})
    }, 300000)
  }
  return {start,button}
})()
