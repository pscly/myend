// Same-origin static iframe. All account data comes from the parent after loading.
module.exports = read => {
 const get=file=>read('desk/'+file)
 let js=get('panel.js')
 for(const part of ['window','spacers','layout','lookup','gestures']){
  js=js.replace('/*'+part.toUpperCase()+'*/',()=>get(part+'.js'))
 }
 const css=(get('style.css')+get('window.css')).replaceAll('#page',':is(#page,.under)').replaceAll('.floating :is(#page,.under)', '.floating #page')
 return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
 <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
 <meta name="referrer" content="no-referrer">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data: blob: https:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
 <title>知序 · 快捷访问</title><style>${css+get('window-resize.css')+get('direct.css')+get('polish.css')+read('motion.css')}</style></head>
 <body><main id="page"></main><dialog id="pop"></dialog><div role="status" id="toast"></div>
 <script>if(self===parent)location.replace('/')</script>
 <script>${get('icons.js')}\n;\n${js}</script></body></html>`
}
