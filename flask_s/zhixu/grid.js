// Anchors are saved as row-major cell indices. Pack only unanchored items, preserving deliberate holes.
const gridOf=p=>document.querySelector('.board[data-owner="'+p.id+'"]:not(.dragGhost)')
const cellSpan=el=>el.dataset.size.split('x').map(Number)
function forgetCell(p,id){if(p.cells)delete p.cells[id]}
function setCell(p,id,n){p.cells??={};p.cells[id]=n}
function realign(p,items){
 if(!p.cells)return
 const slots=Object.values(p.cells).sort((a,b)=>a-b)
 p.cells={}
 items.forEach((i,n)=>{if(slots[n]!=null)setCell(p,i.id,slots[n])})
}
function rememberGrid(p,grid=gridOf(p)){
 if(!grid?.classList.contains('placed'))return
 p.cells=Object.fromEntries(tiles(grid).map(t=>[t.dataset.tile,+t.dataset.cell]))
}
function coverCells(n,w,h,cols){
 if(n%cols+w>cols)return []
 return Array.from({length:h},(_,j)=>Array.from({length:w},(_,i)=>n+j*cols+i)).flat()
}
function renderCells(grid){
 if(!grid?.isConnected||grid.matches('.boardList,.searching,.dragGhost'))return
 const owner=byId(grid.dataset.owner)
 if(!owner||(isFolder(owner)?section:category)||grid.querySelector('.officeEmpty'))return
 const cols=getComputedStyle(grid).gridTemplateColumns.split(' ').length
 if(cols<2||!grid.clientWidth)return
 const marker=cols+'-'+grid.clientWidth
 if(grid.dataset.layout===marker)return
 grid.dataset.layout=marker
 grid.dataset.cols=cols
 grid.classList.add('placed')
 grid.querySelectorAll('.emptySlot').forEach(e=>e.remove())
 const list=tiles(grid),occupied=new Set(),cells=owner.cells||{}
 function place(el,index,exact){
  const [w,h]=cellSpan(el)
  let n=index
  for(;;n++){
   const region=coverCells(n,w,h,cols)
   if(region.length&&region.every(pos=>!occupied.has(pos))){
    region.forEach(pos=>occupied.add(pos))
    el.style.gridColumn=(n%cols+1)+' / span '+w
    el.style.gridRow=(Math.floor(n/cols)+1)+' / span '+h
    el.dataset.cell=n
    return true
   }
   if(exact)return false
  }
 }
 const free=list.filter(el=>{const index=cells[el.dataset.tile];return !Number.isInteger(index)||index<0||!place(el,index,true)})
 for(const el of free)place(el,cells[el.dataset.tile]??0,false)
 const used=Math.ceil((Math.max(-1,...occupied)+1)/cols)
 const min=isFolder(owner)?2:3
 const rows=Math.max(min,used+(occupied.size===used*cols?1:0))+(owner.extraRows||0)
 let slots=''
 for(let n=0;n<rows*cols;n++){
  if(occupied.has(n))continue
  const row=Math.floor(n/cols)+1,col=n%cols+1
  slots+='<button type="button" tabindex="'+(organizing===owner.id?'0':'-1')+'" class="emptySlot" data-act="slotAdd" data-cell="'+n+'" data-v="'+n+'" aria-label="添加到第 '+row+' 行第 '+col+' 列" style="grid-column:'+col+';grid-row:'+row+'">'+ico('Plus',17)+'</button>'
 }
 grid.insertAdjacentHTML('beforeend',slots)
}
function arrangeGrids(){
 for(const g of all('.board[data-owner]:not(.dragGhost)'))renderCells(g)
}
window.addEventListener('resize',arrangeGrids)
function gridActions(p){
 if(organizing!==p.id||p.list||(isFolder(p)?section||oq:category||q))return ''
 return '<div class="gridActions">'+btn('extendGrid','增加一行','Plus')+btn('tidy','紧凑排列','LayoutGrid')+'</div>'
}
function canPlace(g,index){
 const cols=+g.board.dataset.cols
 const cells=coverCells(index,...cellSpan(g.tile),cols)
 if(!cells.length)return false
 return tiles(g.board).every(el=>el===g.tile||!coverCells(+el.dataset.cell,...cellSpan(el),cols).some(n=>cells.includes(n)))
}
function alignByPosition(p){
 const indexes=p.cells||{}
 saveOrder(p,ordered(p).sort((a,b)=>(indexes[a.id]??Infinity)-(indexes[b.id]??Infinity)))
}
