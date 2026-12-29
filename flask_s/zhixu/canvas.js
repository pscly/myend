// Presets retain their original flow. Only elements with saved placements are transformed.
const homeWidgets = [
  [
    ['caption', '风景标题', '.t0-kicker'],
    ['weather', '天气', '.t0-weather'],
    ['season', '节气与干支', '.t0-almanac'],
    ['clock', '时钟', '.t0-time'],
    ['date', '日期', '.t0-dates'],
    ['poem', '诗句', '.t0-poem'],
    ['scene', '换景按钮', '.t0-btn'],
  ],
  [
    ['caption', '题签', '.t1 .mark'],
    ['clock', '时钟', '.t1 .clock'],
    ['date', '日期与天气', '.t1 .meta'],
    ['poem', '诗句', '.t1 .verse'],
    ['season', '历法', '.t1 .cal'],
    ['seal', '节气印章', '.t1 .head'],
  ],
  [
    ['season', '节气', '.t2-tm h1'],
    ['hou', '物候', '.t2-hou'],
    ['hour', '北京时间与时辰', '.clockZone .t2-mt'],
    ['clock', '时钟', '.clockZone .t2-t'],
    ['place', '地点', '.placeButton'],
    ['date', '日期与农历', '.almanac'],
    ['pillars', '四柱', '.pillars'],
  ],
  [
    ['caption', '标题', '.t3 header b'],
    ['date', '日期与天气', '.t3 header p'],
    ['clock', '时钟', '.t3 h1'],
    ['subtitle', '副标题', '.t3 footer'],
    ['search', '搜索框', '.t3 label'],
    ['links', '快捷入口', '.t3 nav'],
  ],
  [
    ['clock', '时钟', '.paperClock'],
    ['date', '日期与农历', '.paperDate'],
    ['search', '搜索框', '.paperSearch'],
  ],
]
const addOns = [
  ['mixBar','快捷访问条','<div class="ribbon"></div>'],
  [
    'search',
    '搜索框',
    '<label class="paperSearch"><input data-search type="search"><span>↵</span></label>',
  ],
  [
    'links',
    '快捷入口',
    '<nav class="newLinks">' +
      [0, 1, 2, 3].map((n) => '<button data-link="' + n + '"></button>').join('') +
      '</nav>',
  ],
  ['weather', '天气', '<button data-act="settings">{{weather}}</button>'],
  ['season', '节气与物候', '<button data-act="almanac">{{term}} · {{hou}}</button>'],
  ['place', '地点', '<button data-act="location">{{city}}</button>'],
  ['hour', '真太阳时辰', '<button data-act="location">当地时辰 · {{hour}}</button>'],
  ['pillars', '四柱', '<button class="addedPillars" data-act="records">{{pillars}}</button>'],
]
function extraWidgets(t) {
  return addOns
    .filter(([id]) => !homeWidgets[t].some(([key]) => key === id))
    .map(([id, , html]) => '<div class="additional" data-add="' + id + '">' + html + '</div>')
    .join('')
}
const HomeCanvas = (() => {
  const observer = new ResizeObserver(() => {
    if (!drag && !direct?.active) resize()
  })
  const media = matchMedia('(max-width:740px), (pointer:coarse) and (max-height:500px)')
  const device = () => (media.matches ? 'phone' : 'desktop')
  const deviceLabel = () => (media.matches ? '手机' : '电脑')
  const layoutKey = () => db.theme + '-' + device()
  const prefs = () => db.heroPrefs?.[layoutKey()] || db
  function setPrefs(values) {
    db.heroPrefs = { ...db.heroPrefs, [layoutKey()]: values }
  }
  const bound = (v, min, max) => Math.min(max, Math.max(min, v))
  const pct = (x) => Math.round(x * 100) + '%'
  let entries = [],
    layout,
    stage,
    editor = null,
    selected,
    drag,
    undo = [],
    frame,
    scope
  // Some serif fonts use proportional digits despite tabular-nums. Reserve the widest
  // valid time so a minute rollover cannot move a saved edge or a resize grip.
  const metric = document.createElement('canvas').getContext('2d')
  function clockWidth(){
    for(const el of document.querySelectorAll('#view .val-time, #view .val-ss')){
      const style=getComputedStyle(el)
      metric.font=style.fontWeight+' '+style.fontSize+' '+style.fontFamily
      const width=c=>metric.measureText(c).width
      const digit=Math.max(...Array.from('0123456789',width))
      const main=el.dataset.val==='time'
      const spacing=parseFloat(style.letterSpacing)||0
      const n=main ? digit*4+width(':')+spacing*5 : digit*2+spacing*2
      el.style.minWidth=Math.ceil(n)+'px'
    }
  }
  function measure() {
    clockWidth()
    const view = $('#view').getBoundingClientRect()
    stage = {
      x: 14,
      y: $('#mast').offsetHeight + 3,
      w: view.width - 28,
      h: view.height - $('#mast').offsetHeight - 77,
    }
    for (const { el } of entries) {
      el.style.removeProperty('translate')
      el.style.removeProperty('scale')
    }
    for (const item of entries) {
      const box = item.el.getBoundingClientRect()
      item.base = { x: box.x - view.x, y: box.y - view.y, w: box.width, h: box.height }
    }
    draw()
  }
  function limit(i) {
    return Math.min(2.5, stage.w / i.base.w, stage.h / i.base.h)
  }
  function position(i) {
    const b = i.base,
      opt = layout[i.id] || {},
      placed = opt.x != null
    const s = placed ? Math.min(opt.s, limit(i)) : 1
    const w = b.w * s,
      h = b.h * s
    const x = placed ? stage.x + (stage.w - w) * opt.x : b.x
    const y = placed ? stage.y + (stage.h - h) * opt.y : b.y
    return { x, y, w, h, s }
  }
  function draw() {
    for (const i of entries) {
      const opt = layout[i.id] || {},
        hidden = opt.off ?? i.additional
      i.el.classList.toggle('widgetOff', hidden)
      const { x, y, w, h, s } = position(i)
      if (opt.x != null) {
        i.el.style.translate = x - i.base.x + 'px ' + (y - i.base.y) + 'px'
        i.el.style.scale = s
      } else {
        i.el.style.removeProperty('translate')
        i.el.style.removeProperty('scale')
      }
      if (!editor) continue
      const box = i.box
      box.hidden = hidden || !w || !h
      box.classList.toggle('is-active', selected === i)
      Object.assign(box.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' })
      const row = editor.querySelector('[data-pick="' + i.id + '"]')
      row.setAttribute('aria-pressed', String(!hidden))
      row.querySelector('span').textContent = hidden ? '＋' : '✓'
    }
    if (!editor) return
    const current = selected && !selected.box.hidden
    editor.querySelector('.sizeRead').textContent = current
      ? selected.title + ' · ' + pct(position(selected).s)
      : '选择组件'
    for (const el of editor.querySelectorAll('[data-needs]')) el.disabled = !current
    editor.querySelector('[data-tool=undo]').disabled = !undo.length
  }
/*DIRECT*/
  function mount() {
    closeDirect(true);directOutline(null)
    if (editor) return
    scope = layoutKey()
    layout = db.heroLayouts?.[scope] || {}
    observer.disconnect()
    entries = []
    function add(id, title, el, additional) {
      if (!el || el.hidden || getComputedStyle(el).display === 'none') return
      el.dataset.widget = id
      observer.observe(el)
      entries.push({ id, title, el, additional })
    }
    for (const [id, title, sel] of homeWidgets[db.theme]) add(id, title, $('#view ' + sel), false)
    for (const [id, title] of addOns) add(id, title, $('#view [data-add="' + id + '"]'), true)
    measure()
  }
  function pushUndo() {
    undo.push(structuredClone(layout))
    if (undo.length > 35) undo.shift()
  }
  function move(i, x, y, s) {
    const b = i.base
    s = bound(s, Math.min(0.55, limit(i)), limit(i))
    layout[i.id] = {
      x: bound((x - stage.x) / Math.max(1, stage.w - b.w * s), 0, 1),
      y: bound((y - stage.y) / Math.max(1, stage.h - b.h * s), 0, 1),
      s,
      off: false,
    }
    draw()
  }
  function zoom(i, delta) {
    const r = position(i),
      s = bound(r.s + delta, 0.55, limit(i))
    move(i, r.x + (r.w - i.base.w * s) / 2, r.y + (r.h - i.base.h * s) / 2, s)
  }
  function selectItem(i) {
    selected = i
    editor.querySelector('.widgetList').hidden = true
    draw()
  }
  function begin(e, i) {
    if (drag || e.button !== 0 || !e.isPrimary) return
    e.preventDefault()
    selectItem(i)
    i.box.setPointerCapture(e.pointerId)
    drag = {
      id: e.pointerId,
      i,
      x: e.clientX,
      y: e.clientY,
      r: position(i),
      resize: e.target.closest('.scaleGrip'),
      started: false,
    }
  }
  function pointerMove(e) {
    if (!drag || drag.id !== e.pointerId) return
    const { i, r, resize } = drag,
      dx = e.clientX - drag.x,
      dy = e.clientY - drag.y
    if (!drag.started) {
      if (Math.hypot(dx, dy) < 3) return
      pushUndo()
      drag.started = true
    }
    if (resize) {
      const factor = 1 + (dx * r.w + dy * r.h) / (r.w * r.w + r.h * r.h)
      move(i, r.x, r.y, r.s * factor)
    } else {
      let x = r.x + dx,
        y = r.y + dy
      const midX = (stage.w - r.w) / 2 + stage.x,
        midY = (stage.h - r.h) / 2 + stage.y
      const sx = Math.abs(x - midX) < 6,
        sy = Math.abs(y - midY) < 6
      editor.querySelector('.guideX').hidden = !sx
      editor.querySelector('.guideY').hidden = !sy
      move(i, sx ? midX : x, sy ? midY : y, r.s)
    }
  }
  function end(e) {
    if (!drag || e.pointerId !== drag.id) return
    if (e.type === 'pointercancel' && drag.started) layout = undo.pop()
    drag = null
    for (const line of editor.querySelectorAll('.guideLine')) line.hidden = true
    draw()
  }
  function start() {
    if (editor) return
    closeDirect(true);directOutline(null)
    closeD()
    collapseThemes()
    hideHints()
    window.scrollTo({ top: 0, behavior: 'instant' })
    layout = structuredClone(db.heroLayouts?.[layoutKey()] || {})
    undo = []
    document.body.classList.add('arrangingHero')
    $('#view').inert = true
    $('#mast').inert = true
    $('#work').inert = true
    editor = document.createElement('div')
    editor.className = 'layoutEditorLayer'
    editor.innerHTML =
      '<div class="layoutHead"><button data-tool="cancel">取消</button><strong>' +
      deviceLabel() +
      '布局 · ' +
      names[db.theme] +
      '</strong><button data-tool="done">完成</button></div>' +
      '<div class="guideLine guideX" hidden></div><div class="guideLine guideY" hidden></div>' +
      '<div class="widgetList" hidden><small>点选添加或隐藏组件</small>' +
      entries
        .map((i) => '<button data-pick="' + i.id + '">' + i.title + '<span></span></button>')
        .join('') +
      '</div>' +
      '<div class="layoutDock"><button data-tool="list">组件</button><i></i><button data-needs data-tool="smaller" aria-label="缩小">−</button><output class="sizeRead"></output><button data-needs data-tool="larger" aria-label="放大">＋</button><i></i><button data-tool="undo">撤销</button><button data-tool="reset">还原</button></div>'
    $('#hero').append(editor)
    selected = null
    for (const i of entries) {
      const el = document.createElement('button')
      el.className = 'widgetOutline'
      el.dataset.handle = i.id
      el.setAttribute('aria-label', '移动' + i.title)
      el.innerHTML = '<span class="scaleGrip" title="拖动缩放"></span>'
      el.onpointerdown = (e) => begin(e, i)
      el.onfocus = () => selectItem(i)
      el.onclick = () => selectItem(i)
      editor.append(el)
      i.box = el
    }
    editor.onpointermove = pointerMove
    editor.onpointercancel = editor.onpointerup = editor.onlostpointercapture = end
    editor.onclick = (e) => {
      const pick = e.target.closest('[data-pick]')?.dataset.pick
      const action = e.target.closest('[data-tool]')?.dataset.tool
      const list = editor.querySelector('.widgetList')
      if (pick) {
        const i = entries.find((j) => j.id === pick)
        pushUndo()
        const opt = layout[i.id] || {}
        if (i.box.hidden) {
          if (i.additional && opt.x == null) {
            const heights = [0.28, 0.69, 0.12, 0.86, 0.5]
            const empty = heights.find((y) =>
              entries.every(
                (j) =>
                  j.box.hidden ||
                  Math.abs(position(j).y + position(j).h / 2 - stage.y - y * stage.h) >
                    (i.base.h + position(j).h) / 2 + 6,
              ),
            )
            layout[i.id] = { x: 0.5, y: empty ?? 0.5, s: 1, off: false }
          } else layout[i.id] = { ...opt, off: false }
          selectItem(i)
        } else {
          layout[i.id] = { ...opt, off: true }
          if (selected === i) selected = null
        }
        draw()
        return
      }
      if (action === 'list') {
        list.hidden = !list.hidden
        return
      }
      if (!action) {
        list.hidden = true
        return
      }
      if (action === 'cancel' || action === 'done') {
        finish(action === 'done')
        return
      }
      if (action === 'undo' && undo.length) layout = undo.pop()
      if (action === 'reset') {
        pushUndo()
        layout = {}
        selected = null
      }
      if ((action === 'smaller' || action === 'larger') && selected) {
        pushUndo()
        zoom(selected, action === 'smaller' ? -0.1 : 0.1)
      }
      list.hidden = true
      draw()
    }
    measure()
    selectItem(
      entries.find((i) => i.id === 'clock' && !i.box.hidden) || entries.find((i) => !i.box.hidden),
    )
  }
  function finish(commit) {
    if (window.frameElement?.phoneLayout) {
      window.frameElement.phoneLayout.done(commit ? structuredClone(layout) : null)
      return
    }
    const previous = db.heroLayouts
    if (commit) {
      db.heroLayouts = { ...previous, [scope]: layout }
      if (!save() && !account) {
        db.heroLayouts = previous
        return
      }
    }
    drag = null
    editor.remove()
    editor = null
    document.body.classList.remove('arrangingHero')
    $('#view').inert = false
    $('#mast').inert = false
    $('#work').inert = false
    hero()
    if (commit) toast(deviceLabel() + '布局已保存')
  }
  document.addEventListener(
    'keydown',
    (e) => {
      if (!editor) return
      if (e.key === 'Tab') return
      e.stopImmediatePropagation()
      if (e.key === 'Escape') {
        finish(false)
        return
      }
      if (!selected) return
      const r = position(selected),
        step = e.shiftKey ? 10 : 1
      if (['+', '=', '-'].includes(e.key)) {
        pushUndo()
        zoom(selected, e.key === '-' ? -0.1 : 0.1)
      }
      if (!e.key.startsWith('Arrow')) return
      e.preventDefault()
      pushUndo()
      move(
        selected,
        r.x + step * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')),
        r.y + step * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp')),
        r.s,
      )
    },
    true,
  )
  function resize() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      if (!db) return
      if (layoutKey() !== scope) {
        if (editor) {
          finish(false)
          toast('屏幕类型已切换，本次编辑已取消')
        } else hero()
      } else measure()
    })
  }
  window.addEventListener('resize', resize)
  document.fonts.ready.then(resize)
  function placeTip(tip, key) {
    if (!Object.keys(layout || {}).length) return
    const a = key.getBoundingClientRect()
    Object.assign(tip.style, {
      position: 'fixed',
      inset: 'auto',
      width: 'min(330px, calc(100vw - 30px))',
      top: '0px',
      left: '0px',
      maxHeight: '60svh',
      overflow: 'auto',
    })
    const t = tip.getBoundingClientRect()
    const x = bound(a.left + a.width / 2 - t.width / 2, 12, innerWidth - t.width - 12)
    const y = bound(
      a.top > t.height + 18 ? a.top - t.height - 10 : a.bottom + 10,
      12,
      innerHeight - t.height - 12,
    )
    tip.style.left = x - t.left + 'px'
    tip.style.top = y - t.top + 'px'
  }
  function controls() {
    const here = btn('arrangeHero', '管理组件', 'PanelsTopLeft', 'editCanvas')
    const phone = media.matches ? '' : btn('phonePreview', '手机预览', 'LayoutGrid', 'editCanvas')
    return '<div class="canvasChoices">' + here + phone + '</div>'
  }
  function preview() {
    closeD()
    hideHints()
    const popup = document.createElement('dialog')
    popup.className = 'phoneCanvas'
    popup.setAttribute('aria-label', '手机布局预览')
    const frame = document.createElement('iframe')
    frame.title = '编辑手机布局'
    const resizePreview = () => {
      const s = Math.min(1, (innerHeight - 40) / 844, (innerWidth - 24) / 390)
      frame.style.transform = 'scale(' + s + ')'
      popup.style.width = 390 * s + 'px'
      popup.style.height = 844 * s + 'px'
    }
    frame.phoneLayout = {
      stamp: account?.stamp,
      state: structuredClone(db),
      done(value) {
        if (value) {
          const previous = db.heroLayouts
          db.heroLayouts = { ...previous, [db.theme + '-phone']: structuredClone(value) }
          if (!save() && !account) {
            db.heroLayouts = previous
            return
          }
          toast('手机布局已保存')
        }
        popup.close()
      },
    }
    popup.onclose = () => {
      window.removeEventListener('resize', resizePreview)
      popup.remove()
    }
    popup.onclick = (e) => {
      if (e.target === popup) popup.close()
    }
    window.addEventListener('resize', resizePreview)
    resizePreview()
    frame.src = '/home?layoutPreview=phone'
    popup.append(frame)
    document.body.append(popup)
    popup.showModal()
  }
  function startFrame() {
    const bridge = window.frameElement?.phoneLayout
    if (!bridge) return false
    if (bridge.stamp !== account?.stamp) {
      bridge.done(null)
      return true
    }
    db = structuredClone(bridge.state)
    initSpaces()
    hero()
    start()
    return true
  }
  return {
    start,
    mount,
    controls,
    preview,
    startFrame,
    deviceLabel,
    placeTip,
    prefs,
    setPrefs,
    get interacting() {return !!direct},
    get editing() {
      return !!editor
    },
  }
})()
