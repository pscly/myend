// Keep the editor and private notebook out of the cover's startup path.
const NoteEntry=(()=>{
  const host=document.createElement('section')
  host.id='nb'
  host.hidden=true
  let loading,book,legacy=false,target=''
  function load(){
    if(loading)return
    host.innerHTML='<p class="nb-wait">正在打开随手记…</p>'
    const script=document.createElement('script')
    script.src='/*BOOK*/'
    script.nonce=$('#zx-app').nonce
    loading=true
    script.onload=()=>{
      book=window.createNotebook(host,()=>{
        legacy=true
        panel()
      })
      if(!host.hidden)book.enter(target)
    }
    script.onerror=()=>{
      loading=false
      host.innerHTML='<button type="button" class="nb-wait">加载失败，点击重试</button>'
      host.firstChild.onclick=load
    }
    document.head.append(script)
  }
  function present(){
    if(window!==window.top)return false
    if(pageId!=='notes')legacy=false
    const active=pageId==='notes'&&!legacy
    if(active){
      if(!host.isConnected)$('#content').before(host)
      if(host.hidden){
        host.hidden=false
        if(book)book.enter(target)
        else load()
      }
    }else if(!host.hidden){
      host.hidden=true
      target=''
      book?.leave()
    }
    $('#content').querySelectorAll('.nb-return').forEach(b=>b.remove())
    if(legacy){
      const b=document.createElement('button')
      b.type='button'
      b.className='nb-return'
      b.textContent='← 返回 Markdown 随手记'
      b.onclick=()=>{legacy=false;goPage('notes')}
      $('#content').prepend(b)
    }
    return active
  }
  function start(){
    const jump=()=>{
      if(!db.pages.some(p=>p.id==='notes'))return
      const m=/^#(?:notes|note-([\w-]{1,72}))$/.exec(location.hash)
      if(!m)return
      legacy=false
      target=m[1]||''
      if(!host.hidden)book?.enter(target)
      goPage('notes')
    }
    addEventListener('hashchange',jump)
    jump()
  }
  function find(query){
    legacy=false
    if(!host.hidden&&book?.search(query)){goPage('notes');return}
    target={query}
    goPage('notes')
  }
  return {start,present,find,search:str=>!host.hidden&&book?.search(str)}
})()
