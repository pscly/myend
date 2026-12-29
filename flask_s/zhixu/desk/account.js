// The board is one account document. Membership is shared, every arrangement
// lives under either desktop or phone. Resolve disjoint edits on a stale rev,
// but leave genuine conflicts to the existing account conflict dialog.
function reconcileHome(base, mine, other) {
  const equal=(a,b)=>a===b || (
    a!=null && b!=null && typeof a==='object' && typeof b==='object' &&
    Array.isArray(a)===Array.isArray(b) && Object.keys(a).length===Object.keys(b).length &&
    Object.keys(a).every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k])))
  const conflict=Symbol()
  function choose(b,m,o) {
    if(equal(m,b))return o
    if(equal(o,b)||equal(m,o))return m
    throw conflict
  }
  function split(data){
    const {mix,heroLayouts={},heroPrefs={},study={},...rest}=data
    const parts={rest,heroLayouts,heroPrefs,study,views:{}}
    if(mix){
      const {prefs,...tree}=mix
      parts.contents={...tree,prefs:{}}
      for(const [id,{desktop,phone,...common}] of Object.entries(prefs)){
        parts.contents.prefs[id]=common
        parts.views[id]={desktop,phone}
      }
    }
    return parts
  }
  try {
    const a=split(base),b=split(mine),c=split(other)
    const result=structuredClone(choose(a.rest,b.rest,c.rest))
    for(const field of ['heroLayouts','heroPrefs','study']){
      for(const k of new Set([a,b,c].flatMap(x=>Object.keys(x[field])))){
        const setting=choose(a[field][k],b[field][k],c[field][k])
        if(setting!==undefined)(result[field]??={})[k]=setting
      }
    }
    const body=choose(a.contents,b.contents,c.contents)
    if(body){
      result.mix=structuredClone(body)
      for(const id of new Set([a,b,c].flatMap(x=>Object.keys(x.views)))){
        for(const device of ['phone','desktop']){
          const layout=choose(a.views[id]?.[device],b.views[id]?.[device],c.views[id]?.[device])
          if(layout===undefined)continue
          if(!result.mix.prefs[id])throw conflict
          result.mix.prefs[id][device]=layout
        }
      }
    }
    return structuredClone(result)
  }catch(err){
    if(err!==conflict)throw err
    return null
  }
}

// Existing account homes stay intact. Derive the first mixed board from
// the same root, links and folder hierarchy until its first deliberate edit.
function accountBoard(home){
  const tree={version:1,items:[],pins:[],prefs:{desk:{groups:['常用'],art:'land13',skin:'mist'},home:{groups:['快捷访问']}}}
  const root=home.pages.find(p=>p.id==='home')
  if(!root)return tree
  const spaces=[home.company,...(home.spaces||[])].filter(Boolean)
  if(home.company&&!home.company.parentId)spaces[0]={...home.company,parentId:'home',slot:0}
  const queue=[[root,'desk']]
  const seen=new Set(),keys=new Map(),reserved=new Set(['desk','home',...spaces.map(s=>s.id),...[root,...spaces].flatMap(p=>p.items.map(i=>i.id))])
  function key(id){
    if(id!=='desk'&&id!=='home')return id
    let alt='shortcut_'+id
    while(reserved.has(alt))alt+='_'
    if(!keys.has(id))keys.set(id,alt)
    return keys.get(id)
  }
  for(const [page,parent] of queue){
    if(seen.has(page.id))continue
    seen.add(page.id)
    const groups=tree.prefs[parent].groups
    const order=page.items.filter(n=>n.kind!=='almanac')
    for(const f of spaces.filter(f=>f.parentId===page.id).sort((a,b)=>a.slot-b.slot))order.splice(f.slot??order.length,0,f)
    for(const n of order){
      const folder=!!n.parentId,id=key(n.id),group=groups[0]
      const size=n.size||(folder?'2x1':'1x1')
      const kind=folder?'folder':n.kind
      const row={id,parent,group,kind,name:(folder?n.name:n.title)||'未命名',url:n.url||'',
        icon:n.icon|| (folder?'Folder':'Globe'),color:Math.abs(Number(n.tone)||0)%8,
        size:(page.list??home.list)?'wide':size==='2x2'?'square':size==='1x1'?'icon':'bar',
        iconMode:n.iconMode||(n.symbol?'preset':'site'),tag:n.group||''}
      for(const field of ['pictureFit','pictureX','pictureY','pictureZoom','symbol']){
        if(n[field]!=null)row[field]=n[field]
      }
      for(const device of ['desktop','phone']){
        if(page.list??home.list)continue
        const slot=page.cells?.[n.id]
        if(slot==null&&size==='1x1')continue
        const layout=tree.prefs[parent][device]??={}
        if(slot!=null)(layout.slots??={})[id]=slot
        if(size!=='1x1'){
          const cols=parent==='desk'&&device==='desktop'?8:4
          ;(layout.boundsByTile??={})[id]={fraction:2/cols,rows:size==='2x2'?2:1,height:70}
        }
      }
      if(n.note)row.text=n.note
      if(n.iconData)row.iconData=n.iconData
      tree.items.push(row)
      if(n.star)tree.pins.push(id)
      if(folder){tree.prefs[id]={groups:['收藏']};queue.push([n,id])}
    }
  }
  return tree
}
function normalizeHome(home){
  const copy=structuredClone(home)
  const root=copy.pages.find(p=>p.id==='home')
  if(root&&['工作导航','我的收藏'].includes(root.name))root.name='快捷访问'
  copy.mix??=accountBoard(copy)
  return copy
}

// The legacy home subtree remains in the document for rollback, never a second live destination.
function isMixed(p){
 const visited=new Set()
 while(p&&!visited.has(p.id)){
  if(p.id==='home')return true
  visited.add(p.id)
  p=p.parentId&&spaceBy(p.parentId)
 }
 return false
}
