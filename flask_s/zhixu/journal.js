// Clock entries and desktop edits use separate queues, including during conflict resolution.
const journalKey = account ? 'zhixu10/user/' + account.uid + '/journal/' : ''
const journalPending = () => !!account && Object.keys(localStorage).some((k) => k.startsWith(journalKey))
let journalBusy = false,
  journalError = false
function journalTools() {
  const status = account
    ? journalError
      ? '同步失败，稍后重试'
      : journalPending()
        ? '等待同步'
        : '已随账号同步'
    : '仅存本机'
  return (
    '<div class="line journal"><small id="journal-state">' +
    status +
    '</small><button type="button" data-zx="export">导出记录</button>' +
    (account ? '<button type="button" data-zx="importRecords">导入记录</button>' : '') +
    '</div>'
  )
}
function applyRecord(op) {
  db.records = db.records.filter((i) => i.id !== op.id)
  if (!op.deleted) db.records.unshift(op)
}
function recordChange(op) {
  if (account) {
    try {
      localStorage.setItem(journalKey + op.id, JSON.stringify(op))
    } catch {
      toast('本机存储不足，请导出记录后重试')
      return
    }
  }
  applyRecord(op)
  if (account) void syncJournal()
  else save()
}
function journalQueue() {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(journalKey))
    .map((k) => [k, localStorage.getItem(k)])
}
async function syncJournal() {
  if (!account || journalBusy) return
  journalBusy = true
  const ops = journalQueue()
  try {
    const r = await syncHome.request(
      'records',
      ops.length ? { method: 'POST', body: JSON.stringify(ops.map(([, v]) => JSON.parse(v))) } : {},
    )
    if (!r.ok) throw Error()
    const result = await r.json()
    for (const [k, v] of ops) if (localStorage.getItem(k) === v) localStorage.removeItem(k)
    const before = db.records.map((i) => i.id).join(',')
    db.records = result
    for (const [, v] of journalQueue()) applyRecord(JSON.parse(v))
    journalError = false
    if (mod.open && mod.querySelector('#recordLive') && before !== db.records.map((i) => i.id).join(','))
      records()
  } catch {
    journalError = true
  } finally {
    journalBusy = false
    const el = mod.querySelector('#journal-state')
    if (el)
      el.textContent = journalError
        ? '暂未同步，稍后重试'
        : journalPending()
          ? '等待同步'
          : '已随账号同步'
    if (!journalError && journalPending()) setTimeout(syncJournal, 50)
  }
}
function exportJournal() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ records: db.records })], { type: 'application/json' }),
  )
  a.download = '知序-时辰簿-' + Date.now() + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
async function importRecords(items) {
  if (!Array.isArray(items) || !items.length || items.length > 2000) throw Error()
  const r = await syncHome.request('records', {
    method: 'POST',
    body: JSON.stringify(items.map((i) => ({ ...i, deleted: false }))),
  })
  if (!r.ok) throw Error()
  await syncJournal()
}
function pickRecords() {
  const file = document.createElement('input')
  file.type = 'file'
  file.accept = '.json'
  file.onchange = async () => {
    try {
      const { records: items } = JSON.parse(await file.files[0].text())
      if (!Array.isArray(items)) throw Error()
      if (
        !confirm(
          '将 ' + items.length + ' 条记录加入 ' + account.name + ' 的时辰簿？已存在的记录会跳过。',
        )
      )
        return
      await importRecords(items)
      toast('已合并时辰记录')
    } catch {
      toast('请检查时辰簿副本格式及网络连接')
    }
  }
  file.click()
}
