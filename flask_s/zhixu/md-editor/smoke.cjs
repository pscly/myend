// Requires Playwright and Chrome in the local test environment.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const fs = require('node:fs')

;(async()=>{
  const browser = await chromium.launch({channel:'chrome', headless:true})
  try {
    const p = await browser.newPage({viewport:{width:1024,height:740}})
    p.setDefaultTimeout(3000)
    const errors = [],requests=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',msg=>{if (msg.type()==='error') errors.push(msg.text().slice(0,220))})
    await p.route('**/*',async r=>{
      if (r.request().url()==='https://notes.invalid/editor.js')
        await r.fulfill({body:fs.readFileSync('editor.js'),contentType:'application/javascript'})
      else if (r.request().url()==='https://notes.invalid/home/notes/files/abc')
        await r.fulfill({body:'<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>',contentType:'image/svg+xml'})
      else if(r.request().url()==='https://notes.invalid/')
        await r.fulfill({contentType:'text/html',body:`<!doctype html>
          <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self'; script-src 'nonce-test'; style-src 'unsafe-inline'">
          <style>#host{height:340px;color:#17392c}body{font:16px sans-serif}</style>
          <div id="host"></div><script nonce="test" src="/editor.js"></script>`})
      else {requests.push(r.request().url());await r.abort()}
    })
    await p.goto('https://notes.invalid/')
    const output = await p.evaluate(()=>{
      const {render}=ZxMarkdown
      const preview = document.createElement('section')
      preview.innerHTML=render([
        '# 笔记','- [x] 检查','- [ ] 测试','',
        '[[上次的笔记|名称]] #旅行/摄影 [任务](#todo-14) [引用](#note-x) ![附件](/home/notes/files/abc)',
        '', '|x|y|','|-|-|','|1|2|','',
        '\x60\x60\x60js','console.log("<script>")','\x60\x60\x60','',
        '[坏链接](javascript:alert(1)) ![外站](https://bad.invalid/a.png) <img src=x onerror=alert(1)> [[\" onclick=\"abc]]'
      ].join('\n'))
      return [preview.querySelector('h1').textContent,preview.querySelectorAll('li.zxmd-task').length,
        preview.querySelector('input').checked,preview.querySelector('[data-wiki]').dataset.wiki,
        preview.querySelector('[data-tag]').dataset.tag,preview.querySelector('a[href="#todo-14"]')!=null,
        preview.querySelector('a[href="#note-x"]')!=null,preview.querySelectorAll('img').length,
        preview.querySelector('img').getAttribute('src'),preview.querySelectorAll('script,[onerror],[onclick],[href^=javascript]').length,
        preview.querySelectorAll('td').length,preview.querySelector('code').textContent.trim()]
    })
    assert.deepEqual(output,['笔记',2,true,'上次的笔记','旅行/摄影',true,true,1,'/home/notes/files/abc',0,2,'console.log("<script>")'])
    await p.evaluate(()=>{
      window.changes=[];window.saved=[];window.uploads=[]
      window.edit=ZxMarkdown.create(document.querySelector('#host'), {
        value:'',live:true,placeholder:'写点什么',
        onChange:value=>changes.push(value),onSave:()=>saved.push(edit.get()),
        onAttach:files=>uploads.push(files[0].name),
        suggest:(query,trigger)=>[{label:'冬日山行',detail:trigger+query,insert:'[[冬日山行]] '}]
      })
      edit.focus()
    })
    await p.keyboard.insertText('参考 @冬日')
    await p.locator('.cm-tooltip-autocomplete').waitFor()
    assert.equal(await p.locator('.cm-completionDetail').textContent(),'@冬日')
    await p.keyboard.press('Enter')
    assert.equal(await p.evaluate(()=>edit.get()),'参考 [[冬日山行]] ')
    await p.keyboard.press('Control+Enter')
    assert.deepEqual(await p.evaluate(()=>saved),['参考 [[冬日山行]] '])
    await p.evaluate(()=>{edit.set('## 明天\n- [x] 出发\n- [ ] 回来\n\n**加粗** [引用](#note-abc)');edit.focus()})
    await p.locator('.cm-content input[type=checkbox]').nth(1).click()
    assert.match(await p.evaluate(()=>edit.get()),/- \[x\] 回来/)
    await p.evaluate(()=>{edit.live(false);edit.dark(true);edit.set('');edit.focus();edit.insert('文档');edit.line('## ')})
    assert.equal(await p.evaluate(()=>edit.get()),'## 文档')
    await p.locator('.cm-lineNumbers').waitFor()
    await p.evaluate(()=>{edit.wrap('**');edit.insert('文本');edit.live(true);edit.dark(false)})
    assert.equal(await p.evaluate(()=>edit.get()),'## 文档**文本**')
    await p.evaluate(()=>{
      const target=document.querySelector('.cm-content')
      const data=new DataTransfer()
      data.items.add(new File(['fake'],'demo.png',{type:'image/png'}))
      target.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}))
      target.dispatchEvent(new DragEvent('drop',{dataTransfer:data,bubbles:true,cancelable:true,clientX:20,clientY:20}))
    })
    assert.deepEqual(await p.evaluate(()=>uploads),['demo.png','demo.png'])
    await p.setViewportSize({width:390,height:840})
    for (const trigger of ['[[','#','/','@']) {
      await p.evaluate(()=>{edit.set('');edit.focus()})
      await p.keyboard.insertText(trigger)
      await p.locator('.cm-tooltip-autocomplete').waitFor()
      assert.equal(await p.locator('.cm-completionDetail').textContent(),trigger)
      await p.keyboard.press('Enter')
      assert.equal(await p.evaluate(()=>edit.get()),'[[冬日山行]] ')
    }
    await p.evaluate(()=>{edit.set('');edit.insert('@')})
    await p.locator('.cm-tooltip-autocomplete').waitFor()
    await p.locator('.cm-completionLabel').first().click()
    assert.equal(await p.evaluate(()=>edit.get()),'[[冬日山行]] ')
    await p.evaluate(()=>{edit.set('切换便签');edit.undo()})
    assert.equal(await p.evaluate(()=>edit.get()),'切换便签')
    await p.evaluate(()=>{edit.set('');edit.focus()})
    await p.keyboard.insertText('- [ ] 任务')
    await p.keyboard.press('Enter')
    assert.match(await p.evaluate(()=>edit.get()), /\n- \[ \] $/)
    assert.ok(await p.evaluate(()=>changes.length>0))
    assert.deepEqual(errors,[])
    assert.deepEqual(requests,[])
    await p.evaluate(()=>edit.destroy())
    assert.equal(await p.locator('.cm-editor').count(),0)
    console.log('Markdown render, CSP, completions, task edit, toolbar, save and attachments OK')
  } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
