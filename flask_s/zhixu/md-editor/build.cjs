const fs = require('node:fs')
const esbuild = require('esbuild')
const output = esbuild.buildSync({
  entryPoints:['editor.mjs'], target:'es2021', bundle:true, platform:'browser',
  format:'iife', minify:true, metafile:true, charset:'utf8', write:false, legalComments:'inline'
})
const packages = new Set()
for (const filename of Object.keys(output.metafile.inputs)) {
  const folder = /^(node_modules\/(?:@[^/]+\/)?[^/]+)/.exec(filename)?.[1]
  if (folder) packages.add(folder)
}
const licenses = new Map()
for (const folder of Array.from(packages).sort()) {
  const {name,version} = JSON.parse(fs.readFileSync(folder+'/package.json','utf8'))
  const filename = fs.readdirSync(folder).find(name=>/^license/i.test(name))
  if (!filename) throw new Error('No license for '+name)
  const text = fs.readFileSync(folder+'/'+filename,'utf8').trim()
  if (!licenses.has(text)) licenses.set(text,[])
  licenses.get(text).push(name+' '+version)
}
const notice = [...licenses].map(([text,names])=>names.join(', ')+'\n'+text).join('\n\n')
fs.writeFileSync('editor.js', '/*!\n'+notice.replaceAll('*/','* /')+'\n*/\n'+output.outputFiles[0].text)
console.log('Bundled',packages.size,'third-party packages with notices.')
