function sampleHome(home) {
  const now = Date.now()
  const links = [
    ['GitHub', 'https://github.com/pscly/myend', 'CodeXml'],
    ['Figma', 'https://www.figma.com/', 'Palette'],
    ['Notion', 'https://www.notion.com/', 'NotebookPen'],
    ['Obsidian', 'https://obsidian.md/', 'Layers'],
    ['ChatGPT', 'https://chatgpt.com/', 'MessageSquare'],
    ['Claude', 'https://claude.ai/', 'Sun'],
    ['Gemini', 'https://gemini.google.com/', 'Star'],
    ['MDN', 'https://developer.mozilla.org/zh-CN/', 'BookText'],
  ]
  const tasks = ['整理冬日摄影选片', '给读书会写一份提纲', '傍晚去江边散步', '确认周末的车票', '读完《山茶文具店》']
  Object.assign(home, {
    theme: 2, scene: 0, weather: '晴', place: {city:'成都',lon:104.0665},
    rule: 'midnight', hide: [], list: false, scale: 1, spaces: [], company: null,
    todo: {lists: [], todos: tasks.map((title,i) => ({
      id: uid(), title, note: '', parent: '', folded: false, important: i===1,
      due: dayKey(now), done: i<2 ? now-i*60000 : 0
    }))},
    pages: [
      {id:'home',name:'快捷访问',items:links.map(([title,url,icon],i) => ({
        id:uid(),kind:'link',title,url,icon,tone:i,star:true,iconMode:i===7?'preset':'site'
      }))},
      {id:'sky',name:'时令历书',items:[{id:'lun',kind:'almanac',title:'时令历书'}]},
      {id:'notes',name:'随手记',items:[
        {id:uid(),kind:'note',title:'周末散步路线',note:'沿着河岸走到旧书店，回程去花市挑一枝腊梅。',icon:'Trees',tone:3,size:'2x1'},
        {id:uid(),kind:'note',title:'摄影清单',note:'长焦镜头、备用电池、读卡器。',icon:'Camera',tone:1,size:'2x1'}
      ]},
    ]
  })
}

function profile() {
  show('知序 · 互动演示',
    '<div class="demoInfo"><p>勾选一项待办，拖动山间的透镜，或点一下它看看当候实景。下滑可以整理快捷访问和随手记。</p>' +
    '<p>这是独立的静态体验版。改动保存在当前浏览器，不提供账号同步、文件上传或私有 API。请勿填写真实隐私信息。</p>' +
    '<div><a href="https://github.com/pscly/myend" target="_blank" rel="noopener noreferrer">查看源码 ↗</a>' +
    '<button id="resetDemo" type="button">恢复示例</button></div></div>')
  document.getElementById('resetDemo').onclick = () => {
    show('恢复初始示例？','<p>本浏览器中的演示改动将被清除，其他站点和账号数据不受影响。</p>',() => {
      try {
        for (const id of ['id','data']) localStorage.removeItem(key+id)
      } catch { toast('无法访问本地存储'); return }
      history.replaceState(null, '', './')
      location.reload()
    },'恢复示例')
  }
}
