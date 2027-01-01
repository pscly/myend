// Authenticated edition only. Never accept the owner ID from form data.

const syncHome = !account ? null : (() => {
  const { uid: user, stamp, name } = account
  const prefix = 'zhixu10/user/' + user + '/'
  const tabKey = prefix + 'tab'
  let token = sessionStorage.getItem(tabKey) || uid()
  const key = () => prefix + 'draft/' + token
  function readDraft() {
    const own = localStorage.getItem(key())
    if (own) return JSON.parse(own)
    // Closed windows can leave a local draft. Never overwrite a concurrent tab's draft.
    const other = Object.keys(localStorage).find((k) => k.startsWith(prefix + 'draft/'))
    return other ? JSON.parse(localStorage.getItem(other)) : null
  }
  let pending = readDraft(),
    rev = account.rev,
    changed = account.updated
  let confirmed = normalizeHome(account.data)
  sessionStorage.setItem(tabKey, token)
  let busy = false,
    conflict = null,
    queued = null,
    task,
    phase = 'ok',
    problem = '',
    paused = false
  const messages = {
    ok: '已同步',
    saving: '同步中…',
    pending: '等待同步',
    offline: '暂时离线',
    conflict: '版本冲突',
    new: '账号有更新',
    error: '同步未完成',
  }
  const labels = () => messages[phase]
  const time = (ms) =>
    new Date(ms).toLocaleString('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
  const panelOpen = () => mod.open && !!mod.querySelector('.sync-panel')
  function paint() {
    const avatar = document.querySelector('#mast .avatar')
    if (avatar) {
      avatar.dataset.sync = phase
      avatar.title = '账号同步 · ' + labels()
      avatar.setAttribute('aria-label', avatar.title)
      avatar.textContent = name.slice(0, 1).toUpperCase()
    }
    const head = document.querySelector('#study .headPic')
    if (head) {
      head.title = name + ' · ' + labels()
      head.setAttribute('aria-label', head.title)
      head.querySelector('i').textContent = name.slice(0, 1).toUpperCase()
    }
    const boardStatus = document.querySelector('#boardStatus')
    if (boardStatus) {
      boardStatus.dataset.sync = phase
      boardStatus.title = name + ' · ' + HomeCanvas.deviceLabel() + '布局 · ' + labels()
      boardStatus.setAttribute('aria-label',boardStatus.title)
      boardStatus.querySelector('span').textContent = labels()
    }
    const badge = document.querySelector('#tdSync')
    if (badge) { badge.dataset.sync = phase; badge.textContent = labels() }
    const pill = document.querySelector('#syncPill')
    if (pill) {
      pill.dataset.sync = phase
      pill.hidden = ['ok', 'saving'].includes(phase)
      pill.textContent = labels()
    }
    if (panelOpen()) mod.querySelector('.sync-panel').innerHTML = content()
  }
  function state(next, msg = '') {
    phase = next
    problem = msg
    paint()
  }
  function content() {
    const other = conflict || queued
    return (
      '<div class="sync-hd"><div><strong>' +
      esc(name) +
      '</strong> <span class="sync-chip" data-sync="' +
      phase +
      '">' +
      labels() +
      '</span><p class="sync-sub">' +
      (conflict ? '本机基于版本 ' + rev : '账号版本 ' + rev + ' · ' + time(changed)) +
      '</p></div><button type="button" data-sync-act="refresh" class="sync-btn">刷新</button></div>' +
      (other
        ? '<div class="sync-alert"><strong>' +
          (conflict ? '两台设备都修改了首页' : '另一台设备更新了首页') +
          '</strong><p>账号版本 ' +
          other.rev +
          ' · ' +
          time(other.updated) +
          (conflict ? '。使用账号版本前会自动下载本机副本。' : '') +
          '</p><div class="sync-act">' +
          (conflict
            ? '<button type="button" class="sync-btn" data-sync-act="mine">保留本机版本</button>'
            : '') +
          '<button type="button" class="sync-btn is-gold" data-sync-act="theirs">使用账号版本</button></div></div>'
        : '') +
      (problem ? '<p class="sync-alert">' + esc(problem) + '</p>' : '') +
      '<div class="sync-scope"><p>文件夹、内容和首屏收藏随账号同步。电脑和手机分别保存排序、留白、大小和浮窗位置。</p></div>' +
      settingsLinks() +

      '<div class="sync-ft"><button type="button" class="sync-btn" data-sync-act="download">下载本机副本</button><button type="button" class="sync-btn" data-sync-act="import">导入副本</button><button type="button" class="sync-link" data-sync-act="logout">退出登录</button></div>'
    )
  }
  function open() {
    show('账号同步', '<section class="sync-panel">' + content() + '</section>')
    if (!busy && !conflict && !queued) void run()
  }
  function pack() {
    const { records, ...data } = db
    return data
  }
  function render(data, initial = false) {
    const previous = pageId
    db = { ...normalizeHome(data), records: db?.records || account.records }
    resetBoard()
    previewIndex = null
    month = selected = null
    initSpaces()
    pageId = Todos.destination(initial ? db.landing : previous, initial)
    category = q = oq = section = ''
    followNow = true
    if(initial)Study.mount()
    hero()
    panel()
    frameApi()?.receive(db.mix)
    paint()
  }
  function store() {
    try {
      localStorage.setItem(key(), JSON.stringify(pending))
      return true
    } catch {
      toast('本机存储不足，请保持页面打开直到同步完成')
      return false
    }
  }
  function clearDraft(change) {
    for (const k of Object.keys(localStorage)) {
      if (
        k.startsWith(prefix + 'draft/') &&
        JSON.parse(localStorage.getItem(k) || 'null')?.change === change
      )
        localStorage.removeItem(k)
    }
  }
  function saveDraft() {
    const data = JSON.parse(JSON.stringify(pack()))
    const old = pending?.change
    pending = { base: rev, change: uid(), data }
    const stored = store()
    if (stored && old) clearDraft(old)
    if (conflict) {
      state('conflict')
      return true
    }
    state('pending')
    schedule(250)
    return true
  }
  function schedule(ms) {
    clearTimeout(task)
    task = setTimeout(run, ms)
  }
  async function request(path, options = {}) {
    const response = await fetch('/api/' + path, {
      ...options,
      cache: 'no-store',
      headers: { 'Content-Type': 'application/json', ...options.headers, 'X-Session': stamp },
      signal: AbortSignal.timeout(path.startsWith('todo/export') ? 180000 : path==='todo/images' ? 60000 : 8500),
    })
    if (response.status === 401) {
      paused = true
      location.replace('/login')
      throw Error('expired')
    }
    return response
  }
  function idle() {
    return (
      !HomeCanvas.editing && !HomeCanvas.interacting && !frameApi()?.busy() && !document.querySelector('.phoneCanvas[open]') &&
      !gesture && !Study.busy() && !Todos.busy() && !TaskCategory.busy() &&
      !organizing &&
      !office.open &&
      (!mod.open || panelOpen()) &&
      !q &&
      !document.activeElement?.matches('input,textarea,select')
    )
  }
  function accept(other) {
    confirmed = normalizeHome(other.data)
    rev = other.rev
    changed = other.updated
    queued = conflict = null
    render(confirmed)
    state('ok')
  }
  function incoming(other) {
    if (other.rev <= rev) return
    if (pending) {
      if (other.change === pending.change) {
        clearDraft(pending.change)
        pending = null
        confirmed = normalizeHome(other.data)
        rev = other.rev
        changed = other.updated
        state('ok')
        return
      }
      if (!idle()) {
        queued = other
        state('new')
        return
      }
      if (pending.base === rev && confirmed) {
        const remote = normalizeHome(other.data)
        const combined = reconcileHome(confirmed,pending.data,remote)
        if (combined) {
          confirmed = remote
          rev = other.rev
          changed = other.updated
          queued = null
          render(combined)
          saveDraft()
          return
        }
      }
      conflict = other
      queued = null
      state('conflict')
    } else if (idle()) {
      accept(other)
      toast('已同步另一台设备的首页')
    } else {
      queued = other
      state('new')
    }
  }
  async function run() {
    if (paused || busy || conflict) return
    // An update received mid-drag must never replace the board under the pointer.
    if (queued) {
      if (!idle()) { schedule(450); return }
      const remote = queued
      queued = null
      incoming(remote)
      if (!conflict) schedule(pending ? 0 : 5000)
      return
    }
    busy = true
    const sent = pending
    if (sent) state('saving')
    try {
      const r = sent
        ? await request('home', { method: 'PUT', body: JSON.stringify(sent) })
        : await request('home?since=' + rev)
      if (r.status === 409) {
        incoming(await r.json())
        return
      }
      if ([413, 422].includes(r.status)) {
        state(
          'error',
          r.status === 413
            ? '首页数据过大，请减少上传的图片后再保存。'
            : '格式不受支持，修改已留在本机，请先下载副本。',
        )
        return
      }
      if (!r.ok) throw Error('network')
      if (sent) {
        const result = await r.json()
        confirmed = normalizeHome(sent.data)
        rev = result.rev
        changed = result.updated
        clearDraft(sent.change)
        if (pending?.change === sent.change) pending = null
        else if (pending) {
          pending.base = rev
          store()
        }
        state(pending ? 'pending' : 'ok')
      } else if (r.status !== 204) incoming(await r.json())
      else if (!pending && !queued) state('ok')
    } catch {
      if (!paused)
        state(
          'offline',
          pending ? '本机改动尚未同步，恢复连接后自动重试。' : '暂时无法检查其他设备的更新。',
        )
    } finally {
      busy = false
      if (!paused && !conflict && phase !== 'error')
        schedule(phase === 'offline' ? 5000 : queued ? 450 : pending ? 100 : 5000)
    }
  }
  function download() {
    const a = document.createElement('a')
    a.download = '玄微-' + name + '-' + Date.now() + '.json'
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ version: 1, base: rev, data: pack() }, null, 2)], {
        type: 'application/json',
      }),
    )
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  }
  async function act(action) {
    if (action === 'download') {
      download()
      return
    }
    if (busy) {
      toast('请等待同步完成')
      return
    }
    if (action === 'import') {
      if (pending || queued) {
        toast('请先完成当前同步')
        return
      }
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = '.json'
      input.onchange = async () => {
        const file = input.files[0]
        if (!file || busy || pending || queued) return
        busy = true
        try {
          if (file.size > 8 * 1024 * 1024) throw Error()
          const copy = JSON.parse(await file.text())
          if (copy.version !== 1 || !Array.isArray(copy.data?.pages)) throw Error()
          if (
            !panelOpen() ||
            !confirm(
              '将 ' +
                copy.data.pages.length +
                ' 个页面导入 ' +
                name +
                ' 并替换账号首页？会先下载现有首页的副本。请只导入自己的文件。',
            )
          )
            return
          download()
          const r = await request('home', {
            method: 'PUT',
            body: JSON.stringify({ base: rev, change: uid(), data: normalizeHome(copy.data) }),
          })
          if (r.status === 409) {
            incoming(await r.json())
            toast('账号有更新，未执行导入')
            return
          }
          if (!r.ok) throw Error()
          location.reload()
        } catch {
          toast('导入未完成，请检查副本格式、大小和连接')
        } finally {
          busy = false
          schedule(5000)
        }
      }
      input.click()
      return
    }
    if (action === 'logout') {
      if (journalPending()) {
        toast('请先同步时辰簿')
        return
      }
      if (pending) {
        toast('有未同步的改动，请先处理再退出')
        return
      }
      try {
        const r = await request('logout', { method: 'POST' })
        if (r.ok) {
          paused = true
          location.replace('/')
          return
        }
      } catch {}
      toast('退出失败，请检查网络后重试')
      return
    }
    if (action === 'refresh') {
      void syncJournal()
      if (conflict || queued) {
        try {
          const r = await request('home')
          if (!r.ok) throw Error()
          incoming(await r.json())
        } catch {
          toast('未能刷新账号版本')
        }
      } else {
        await run()
        if (phase === 'ok') toast('已是最新版本')
      }
      return
    }
    const other = conflict || queued
    if (!other) return
    if (conflict) {
      if (
        !confirm(
          action === 'mine'
            ? '用本机首页更新账号？其他设备将收到这个版本。'
            : '用账号版本替换本机改动？确认后会自动下载本机副本。',
        )
      )
        return
      if (action === 'theirs') download()
    }
    if (action === 'mine' && pending) {
      confirmed = normalizeHome(other.data)
      rev = other.rev
      changed = other.updated
      conflict = queued = null
      saveDraft()
      await run()
    } else if (action === 'theirs') {
      if (pending) clearDraft(pending.change)
      pending = null
      closeD()
      accept(other)
      schedule(0)
    }
  }
  function start() {
    who = name
    const b = document.createElement('button')
    b.id = 'syncPill'
    b.type = 'button'
    b.hidden = true
    b.onclick = open
    document.body.append(b)
    if (pending && pending.change === account.change) {
      clearDraft(pending.change)
      pending = null
    }
    if (pending && pending.base !== account.rev) {
      conflict = account
      confirmed = null
      rev = pending.base
      phase = 'conflict'
    } else if (pending) phase = 'pending'
    render(pending?.data || account.data, true)
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-sync-act]')
      if (b) void act(b.dataset.syncAct)
    })
    addEventListener('online', () => schedule(0))
    addEventListener('pageshow', (e) => {
      if (e.persisted) location.reload()
    })
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) schedule(0)
    })
    mod.addEventListener('close', () => {
      if (queued) schedule(20)
    })
    schedule(pending ? 0 : 5000)
  }
  return {
    start,
    open,
    saveDraft,
    paint,
    run,
    request,
    version: () => rev,
    ready: () => !pending && !queued && !conflict && !busy,
  }
})()
