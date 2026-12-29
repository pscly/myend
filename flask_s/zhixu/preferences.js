const guestCopy = () => load('data', null)
const guestSkip = 'zhixu10/skip/' + account?.uid
function settingsLinks() {
  return (
    '<div class="zx-links">' +
    (guestCopy() ? '<button type="button" data-zx="carry">带入游客布置</button>' : '') +
    (account.admin ? '<button type="button" data-zx="admin">注册管理</button>' : '') +
    '<button type="button" data-zx="records">时辰簿</button></div>'
  )
}
function startMember() {
  for (const [, v] of journalQueue()) applyRecord(JSON.parse(v))
  if (journalPending()) void syncJournal()
  addEventListener('online', syncJournal)
  setInterval(() => {
    if (!document.hidden || journalPending()) void syncJournal()
  }, 5000)
  if (guestCopy() && sessionStorage.getItem(guestSkip) !== guestDraftId()) offerGuest()
}
function appendPages(guest) {
  const mix=structuredClone(db.mix)
  const target=uid()
  if(guest.mix.items.length){
    const keys=new Map([['desk',target],...guest.mix.items.map(i=>[i.id,uid()])])
    const ref=id=>keys.get(id)||id
    mix.items.push({id:target,parent:'desk',name:'游客收藏',group:mix.prefs.desk.groups[0],kind:'folder',size:'bar',icon:'Folder',color:0})
    for(const item of guest.mix.items)mix.items.push({...item,id:ref(item.id),parent:ref(item.parent)})
    for(const [id,cfg] of Object.entries(guest.mix.prefs)){
      if(id==='home')continue
      for(const layout of [cfg,cfg.desktop,cfg.phone].filter(Boolean)){
        if(layout.order)layout.order=layout.order.map(ref)
        if(layout.priority)layout.priority=ref(layout.priority)
        for(const field of ['groupByTile','slots','sizes','xy','boundsByTile']){
          if(layout[field])layout[field]=Object.fromEntries(Object.entries(layout[field]).map(([k,v])=>[ref(k),v]))
        }
      }
      mix.prefs[ref(id)]=cfg
    }
    mix.pins.push(...guest.mix.pins.map(ref))
  }
  const pages = guest.pages.filter(p=>p.id!=='home'),
    spaces = [guest.company, ...guest.spaces].filter(Boolean)
  const all = [...pages]
  for(const p of all)all.push(...spaces.filter(s=>s.parentId===p.id))
  const ids = new Map(all.flatMap((p) => [p, ...p.items]).map((i) => [i.id, uid()]))
  for (const p of all) {
    p.id = ids.get(p.id)
    if (p.parentId) p.parentId = ids.get(p.parentId)
    if (p.cells)
      p.cells = Object.fromEntries(
        Object.entries(p.cells)
          .filter(([id]) => ids.has(id))
          .map(([id, n]) => [ids.get(id), n]),
      )
    for (const item of p.items) item.id = ids.get(item.id)
    let n = 1,
      base = p.name
    while (containers().some((c) => c.name === p.name)) p.name = base.slice(0, 13) + ' · ' + n++
  }
  const todo = structuredClone(db.todo)
  Todos.merge(todo, guest.todo)
  return { ...db, mix, todo, pages: [...db.pages, ...pages], spaces: [...db.spaces, ...all.slice(pages.length)] }
}
function offerGuest() {
  const guest = guestCopy()
  if (!guest) return
  const { records: entries = [], ...desk } = normalizeHome(guest)
  Todos.prepare(desk)
  const folders = [desk.company, ...desk.spaces].filter(Boolean)
  const count = [...desk.pages, ...folders].reduce(
    (n, p) => n + p.items.filter((i) => i.kind !== 'almanac').length,
    desk.todo.todos.length + desk.mix.items.length,
  )
  const initial =
    account.rev === 1 &&
    !account.admin &&
    !db.mix.items.length && !db.todo.todos.length && !db.pages.some((p) => p.items.some((i) => i.kind !== 'almanac'))
  sessionStorage.setItem(guestSkip, guestDraftId())
  show(
    '带入游客布置？',
    '<p>本机有 ' +
      desk.pages.length +
      ' 个页面、' +
      folders.length +
      ' 个空间和 ' +
      count +
      ' 项收藏、便笺或待办。</p>' +
      '<p>接收账号　<strong>' +
      esc(account.name) +
      '</strong></p>' +
      options(
        'how',
        '处理方式',
        initial
          ? [
              ['use', '采用游客首页和主题'],
              ['append', '追加收藏和页面'],
              ['keep', '保留账号首页'],
            ]
          : [
              ['keep', '保留账号首页'],
              ['append', '追加收藏和页面'],
            ],
      ) +
      (entries.length
        ? '<label><input type="checkbox" name="records"> 同时带入 ' +
          entries.length +
          ' 条私人时辰记录</label>'
        : '') +
      '<small>未选中的内容仍留在当前浏览器。已带入的本机副本会清除。</small>',
    async (x) => {
      if (!syncHome.ready()) {
        toast('请等当前同步完成后再试')
        return
      }
      if (x.how === 'keep' && !x.records) {
        closeD()
        return
      }
      const form = mod.querySelector('form'),
        submit = form.querySelector('[type=submit]')
      submit.disabled = true
      try {
        if (JSON.stringify(guestCopy()) !== JSON.stringify(guest)) throw Error()
        const next = x.how === 'append' ? appendPages(structuredClone(desk)) : desk
        if (x.how !== 'keep') {
          const { records: ignored, ...data } = next
          const r = await syncHome.request('home', {
            method: 'PUT',
            body: JSON.stringify({ base: syncHome.version(), change: guestDraftId(), data }),
          })
          if (!r.ok) throw Error()
          const left = entries.length ? { ...account.blank, records: entries } : null
          if (left) localStorage.setItem(key + 'data', JSON.stringify(left))
          else localStorage.removeItem(key + 'data')
        }
        if (x.records) {
          await importRecords(entries)
          if (x.how === 'keep')
            localStorage.setItem(key + 'data', JSON.stringify({ ...desk, records: [] }))
          else localStorage.removeItem(key + 'data')
        }
        location.reload()
      } catch {
        toast('未完成全部导入，请刷新后检查。未带入的内容仍在本机。')
        submit.disabled = false
      }
    },
    '确认',
  )
}
function guestDraftId() {
  let id = localStorage.getItem(key + 'id')
  if (!id) {
    id = uid()
    localStorage.setItem(key + 'id', id)
  }
  return id
}
async function registration(set) {
  try {
    const r = await syncHome.request(
      'registration',
      set ? { method: 'POST', body: JSON.stringify(set) } : {},
    )
    if (!r.ok) throw Error()
    const { mode, invite } = await r.json()
    show(
      '注册管理',
      options(
        'mode',
        '谁可以创建账号',
        [
          ['invite', '仅限邀请'],
          ['closed', '关闭注册'],
          ['public', '公开注册'],
        ],
        mode,
      ) +
        (mode === 'invite'
          ? '<div class="sync-alert"><p>一次性邀请码</p><strong class="zx-code">' +
            (invite || '已用完') +
            '</strong><button type="button" data-zx="rotate">生成新码</button></div>'
          : '') +
        '<small>更换邀请码会作废旧码。关闭注册后，游客仍能布置首页，已有账号可正常登录。设置对全站生效。</small>',
      (x) => registration({ mode: x.mode }),
      '保存设置',
    )
    if (set) toast('已更新注册设置')
  } catch {
    toast('注册设置未能加载，请检查权限和连接')
  }
}
document.addEventListener('click', (e) => {
  const cmd = e.target.closest('[data-zx]')?.dataset.zx
  if (!cmd) return
  if (cmd === 'export') return exportJournal()
  if (!account) return
  const actions = {
    carry: offerGuest,
    admin: () => registration(),
    rotate: () => registration({ mode: 'invite', rotate: true }),
    records,
    importRecords: pickRecords,
  }
  actions[cmd]?.()
})
