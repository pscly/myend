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
