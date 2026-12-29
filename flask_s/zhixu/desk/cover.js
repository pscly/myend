  // Use the exact same placement math and per-theme storage as the full canvas.
  let direct=null,hovered=null,skipClick=false,fade
  const outline=document.createElement('div')
  outline.className='directOutline'
  outline.hidden=true
  const knob=document.createElement('button')
  knob.type='button'
  knob.className='coverResize'
  outline.append(knob)
  $('#hero').append(outline)
  function directOutline(i) {
    clearTimeout(fade)
    hovered=i
    outline.hidden=!i||!!editor||i.el.classList.contains('widgetOff')
    if(outline.hidden)return
    const {x,y,w,h}=position(i)
    Object.assign(outline.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
    knob.title='拖动调整'+i.title+'大小'
    knob.setAttribute('aria-label',knob.title)
  }
  function clearAfter(ms){
    clearTimeout(fade)
    fade=setTimeout(()=>{if(!direct)directOutline(null)},ms)
  }
  const heroNode=$('#hero')
  const atTarget=e=>entries.find(i=>i.el===e.target.closest('[data-widget]'))
  heroNode.addEventListener('pointerover',e=>{
    if(editor||direct||e.pointerType==='touch')return
    if(e.target===knob){clearTimeout(fade);return}
    const i=atTarget(e)
    if(i)directOutline(i)
    else if(hovered)clearAfter(320)
  })
  heroNode.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'&&!direct)directOutline(null)})
  heroNode.addEventListener('pointerdown',e=>{
    if(editor||direct||!e.isPrimary||e.button!==0||e.target.closest('input,.season-note,.infoTip'))return
    skipClick=false
    const size=e.target===knob
    const i=size?hovered:atTarget(e)
    if(!i)return
    directOutline(i)
    const d=direct={i,size,id:e.pointerId,x:e.clientX,y:e.clientY,r:position(i),touch:e.pointerType==='touch',saved:layout}
    if(d.touch&&!size)d.hold=setTimeout(()=>{if(d===direct){d.ready=true;outline.classList.add('engaged')}},220)
    if(size)e.preventDefault()
  })
  function closeDirect(cancel){
    if(!direct)return
    const d=direct
    direct=null
    clearTimeout(d.hold)
    outline.classList.remove('engaged')
    if(d.active){
      skipClick=true
      if(!cancel&&scope===layoutKey()){
        const prev=db.heroLayouts
        db.heroLayouts={...prev,[scope]:layout}
        if(!save()){db.heroLayouts=prev;layout=d.saved;draw()}
      }else{layout=d.saved;draw()}
    }
    if(d.touch)clearAfter(1800)
    else clearAfter(600)
  }
  window.addEventListener('pointermove',e=>{
    const d=direct
    if(!d||e.pointerId!==d.id)return
    const {i,r}=d,dx=e.clientX-d.x,dy=e.clientY-d.y
    if(!d.active){
      if(Math.hypot(dx,dy)<5)return
      if(d.touch&&!d.ready&&!d.size){closeDirect(true);return}
      d.active=true
      layout=structuredClone(d.saved)
      heroNode.setPointerCapture(d.id)
      hideHints();outline.classList.add('engaged')
    }
    if(d.size){
      const scale=r.s*(1+(dx*r.w+dy*r.h)/(r.w*r.w+r.h*r.h))
      move(i,r.x,r.y,scale)
    }else move(i,r.x+dx,r.y+dy,r.s)
    directOutline(i)
  })
  heroNode.addEventListener('touchmove',e=>{
    if((direct?.ready||direct?.active)&&e.cancelable)e.preventDefault()
  },{passive:false})
  heroNode.addEventListener('click',e=>{
    if(skipClick||e.target===knob){
      skipClick=false;e.preventDefault();e.stopImmediatePropagation()
    }
  },true)
  window.addEventListener('pointerup',e=>{if(direct?.id===e.pointerId)closeDirect(false)})
  window.addEventListener('pointercancel',e=>{if(direct?.id===e.pointerId)closeDirect(true)})
  window.addEventListener('blur',()=>{closeDirect(true);directOutline(null)})
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&direct)closeDirect(true)},true)
  window.addEventListener('resize',()=>{closeDirect(true);directOutline(null)})
  document.addEventListener('scroll',()=>{if(!direct)directOutline(null)},{passive:true})
