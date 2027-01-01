// Index shared contents only while the dialog is open. Include the actual
// device group, even after a cross-group drag. Spacers stay out of search.
let peek=null
function search(initial=''){
 if(moving||held)return
 document.body.classList.toggle('zxStill',parent.document.body.classList.contains('zxStill'))
 const {normalize,rank,has}=parent.deskBridge.searchText
 const byId=new Map(state.items.map(n=>[n.id,n])),paths=new Map([['desk','']])
 function folderPath(id){
  if(paths.has(id))return paths.get(id)
  const parts=[],seen=new Set()
  while(byId.has(id)&&!seen.has(id)){
   seen.add(id)
   const row=byId.get(id)
   parts.push(row.name)
   id=row.parent
  }
  return parts.reverse().join(' / ')
 }
 const index=state.items.map(n=>{
  const prefs=state.prefs[n.parent],override=prefs?.[device()]?.groupByTile?.[n.id]
  const group=prefs?.groups.includes(override)?override:n.group
  if(!paths.has(n.parent))paths.set(n.parent,folderPath(n.parent))
  const container=paths.get(n.parent)
  const path=[container,group].filter(Boolean).join(' / ')
  const short=container.split(' / ').slice(-2).join(' / ')||group
  return {n,path,short,title:normalize(n.name),body:normalize([n.url,n.text,n.tag,path,...(n.tasks||[]).map(task=>task.name)].join('\n'))}
 })
 show('搜索快捷访问','<div class="lookup"><label class="query">'+ico('Search',19)+
  '<input name="q" type="search" autocomplete="off" placeholder="搜名称、网址或拼音首字母" aria-label="搜索快捷访问" aria-controls="hits"></label>'+
  '<div class="matchSummary" role="status"></div><div id="hits"></div>'+
  '<div class="keyGuide"><span>↑ ↓ 选择</span><span>回车 打开</span><span>⇧ 回车 定位</span><span>Esc 关闭</span></div></div>')
 const q=pop.querySelector('[name=q]'),hits=pop.querySelector('#hits'),summary=pop.querySelector('.matchSummary')
 let selected=0
 function choose(i,scroll=true){
  if(!hits.children.length)return
  hits.children[selected]?.classList.remove('active')
  selected=(i+hits.children.length)%hits.children.length
  const row=hits.children[selected]
  row.classList.add('active')
  if(scroll){
   const b=hits.getBoundingClientRect(),r=row.getBoundingClientRect()
   if(r.top<b.top)hits.scrollTop-=b.top-r.top
   else if(r.bottom>b.bottom)hits.scrollTop+=r.bottom-b.bottom
  }
 }
 function update(){
  const text=normalize(q.value).trim(),terms=text.split(/\s+/)
  const found=text?index.filter(r=>terms.every(t=>has(r.title,t)||has(r.body,t))):index
  if(text){
   for(const r of found)r.score=rank(r.title,text)
   found.sort((a,b)=>a.score-b.score)
  }
  const items=found.slice(0,80)
  summary.textContent=(text?'找到 '+found.length+' 项':'全部快捷访问 · '+index.length)+(found.length>80?'，仅显示前 80 项':'')
  hits.innerHTML=items.map(({n,path,short})=>'<div class="hit"><button type="button" class="result" data-a="visitHit" data-v="'+n.id+'">'+
   itemIcon(n)+'<span><strong>'+esc(n.name)+'</strong><small title="'+esc(path)+'">'+esc(innerWidth<540?short:path)+'</small></span></button>'+
   btn('locate','MapPin','定位到「'+n.name+'」',n.id,'locate','定位')+'</div>').join('')
  hits.scrollTop=0
  if(items.length)choose(0,false)
  else hits.innerHTML='<p class="noMatch">'+(text?'试试网址中的域名，或上一级文件夹的名称。':'添加链接、文件夹或随手记后，就能在这里找到。')+'</p>'
 }
 q.oninput=update
 q.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();pop.close();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
   e.preventDefault()
   if(hits.querySelector('.hit'))choose(selected+(e.key==='ArrowDown'?1:-1))
  }
  if(e.key==='Enter'){
   e.preventDefault()
   hits.querySelector(e.shiftKey?'.active .locate':'.active .result')?.click()
  }
 }
 hits.onpointermove=e=>{
  const row=e.target.closest('.hit')
  if(row&&row!==hits.children[selected])choose([...hits.children].indexOf(row),false)
 }
 q.value=initial||'';update();q.focus()
}
function locate(n){
 if(!n)return
 const id=n.id
 go(n.parent)
 const group=getGroup(n)
 if(config().fold?.includes(group)){
  peek={parent:n.parent,group}
  render()
 }
 const el=page.querySelector('.tile[data-id="'+id+'"]')
 if(!el)return
 page.scrollTop+=el.offsetHeight/2+el.getBoundingClientRect().top-page.getBoundingClientRect().top-page.clientHeight/2
 el.querySelector('.entry').focus({preventScroll:true})
 el.classList.add('located')
 setTimeout(()=>el.classList.remove('located'),2300)
}
