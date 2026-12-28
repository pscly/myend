const office=$('#office')
let section='',oq=''
function openOffice(query='',id=spaces()[0]?.id){
 const space=spaceBy(id)
 if(!space)return
 activeSpace=id
 const parent=parentOf(space)
 document.body.append($('#toast'));section='';oq=query;organizing=''
 office.setAttribute('aria-label',space.name)
 office.className='office'+(db.theme===2?'':' light')
 office.innerHTML='<div class="hd"><div class="fl">'+(isFolder(parent)?btn('backSpace','返回上一级','ArrowLeft','iconOnly',parent.id):'')+'<button class="mk" data-act="folderStyle" data-v="'+id+'" aria-label="编辑空间">'+ico(space.icon||'Building2',22)+'</button><div><h2>'+esc(space.name)+'</h2><div class="s" id="total"></div></div></div><div class="fl officeTools">'+boardTools(space)+btn('closeOffice','关闭空间','X','x iconOnly')+'</div></div><div class="bar"><label class="sch">'+ico('Search',17)+'<input type="search" id="os" autocomplete="off" aria-label="搜索空间" placeholder="搜索链接、分组或便笺" value="'+esc(oq)+'"></label><div class="tabs"></div></div><div class="g"></div><div class="ft"><span class="s" id="ocount"></span><div class="fl">'+btn('newSpace','新建空间','FolderPlus','b')+btn('note','新增便笺','NotebookPen','b')+btn('link','新增链接','Plus','b p')+'</div></div>'
 if(!office.open)office.showModal()
 officeResults()
}
function officeResults(){
 const p=currentSpace()
 if(!p)return
 let items=ordered(p),gs=[...new Set(p.items.map(groupName))]
 if(!gs.includes(section)&&section!=='$pinned')section=''
 $('#total').textContent='独立空间 · '+items.length+' 项'
 const tabs=$('#office .tabs')
 tabs.innerHTML=['','$pinned',...gs].map(g=>btn('officeFilter',g==='$pinned'?'置顶':g||'全部',null,'t'+(g===section?' on':''),g)).join('')
 let selectedTab=tabs.querySelector('.on')
 if(selectedTab)tabs.scrollLeft=selectedTab.offsetLeft-tabs.offsetLeft-tabs.clientWidth/2+selectedTab.clientWidth/2
 let arr=items.filter(i=>isFolder(i)?includesText(i.name,oq):(!section||(section==='$pinned'?i.star:groupName(i)===section))&&matchItem(i,oq))
 $('#ocount').textContent=arr.length+' 项'+(oq?'匹配':'')
 renderOfficeGrid(arr)
}
office.addEventListener('input',e=>{if(e.target.id==='os'){oq=e.target.value.trim();officeResults()}})
office.addEventListener('click',e=>{if(e.target===office){let r=office.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)office.close()}})
