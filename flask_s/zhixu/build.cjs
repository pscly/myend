const fs=require('fs'),icons=require('lucide'),read=s=>fs.readFileSync(s,'utf8')
const names='MapPin History Building2 Sun Moon Landmark BookText CalendarDays SlidersHorizontal Search Plus ChevronDown ChevronUp ChevronLeft ChevronRight ArrowUpRight ArrowUp ArrowDown PanelTop UserRound CircleUserRound FolderOpen Pencil Trash2 Ellipsis Star X Check Compass CloudSun LayoutGrid List Music Mountain Trees Telescope Waves Flower2 Image Clock3 CalendarClock BookOpen PanelsTopLeft ReceiptText ChartNoAxesCombined Files Brain Table2 ClipboardList Layers ListChecks Network Orbit CodeXml Link2 NotebookPen StickyNote Settings2 Shapes Globe RotateCcw Wind CloudRain Cloud Snowflake SunMoon Calendar Range Cloudy ArrowLeft Mouse Pointer Menu Bookmark NotebookTabs Grip GripVertical Undo2 Palette FolderCog FolderPlus LayoutDashboard Coffee CodeXml Laptop Film BookMarked Headphones Camera Mail Send ImagePlus Heart Gamepad2 ShoppingBag Bot Zap Cloud FolderKanban Monitor Play Hash Database Server Radio Package AppWindow Terminal Sparkles Eye EyeOff MoveHorizontal Move Grid2X2 Download Upload KeyRound ArrowLeftRight CornerDownLeft Flag ListTodo IndentIncrease IndentDecrease ArrowDownToLine ChevronRight CalendarPlus CircleCheck CheckCheck CalendarOff SquarePen CalendarRange ListTree CalendarCheck2 ArrowUpRight FolderClosed Folders FileText FilePlus2 FileDown FolderInput CalendarRange CalendarDays Inbox Images Square SquareCheck SquarePen MessageSquareText CloudCheck CircleAlert AtSign Paperclip Maximize2 Minimize2 Heading Bold Italic CodeXml ListFilter CloudUpload Archive PanelLeft Quote Highlighter BookOpenText MoreHorizontal Columns2 Copy ChevronDown Link Unlink Tags FileArchive SunMedium ArrowLeftToLine CheckSquare2 Pin RotateCcw Tag EllipsisVertical ListRestart XCircle'.split(' ')
let sprites=[...new Set(names)].filter(n=>icons[n]).map(n=>'<symbol id="ic'+n+'" viewBox="0 0 24 24">'+icons[n].map(([tag,props])=>'<'+tag+' '+Object.entries(props).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</symbol>').join('')
const asset=path=>{if(!fs.existsSync(path))throw Error(path);return path}
const houArt=Array.from({length:72},(_,i)=>asset('hou/'+i+'.webp'))
if(new Set(houArt.map(path=>fs.readFileSync(path).toString('base64'))).size!==72)throw Error('缺少独立候景')
const css=read('main.css')+read('design/office.txt').split('</style>')[0].replace('<style>','')+read('office.css')+read('solar.css')+read('notes.css')+read('v4.css')+read('board.css')+read('grid.css')+read('icons.css')+read('sync.css')+read('brand.css')+read('canvas.css')+read('todos.css')+read('desk/bridge.css')+read('motion.css')+read('modules.css')+read('notebook.css')
const themes=[0,1,2,3].map(n=>{
 let src=read(n===2?'design/seasons.txt':'design/neon'+n+'.txt')
 if(!src.includes('</style>'))return '<div>预览中</div>'
 let html=src.slice(src.indexOf('<style'),src.lastIndexOf('</div>')+6)
 if(/(<script|<iframe|<object|<link\b|\bon\w+\s*=|@import|javascript:|\b(?:href|src)\s*=|url\(\s*["']?(?:https?:|\/\/))/i.test(html))throw Error('review '+n)
 if(n===1)html=html.replace('V900H735Z','L1460 811Q1038 749 754 744Z').replace('V900H790Z','V925H960Q1130 800 812 752Z').replace('V900H-20Z" fill="url(#t1-m4)','Q325 817 -20 851Z" fill="url(#t1-m4)').replace('<defs>', '<defs><filter id="ink" x="-5%" y="-10%" width="110%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".025 .04" numOctaves="4" result="turb"/><feDisplacementMap in="SourceGraphic" in2="turb" scale="19" xChannelSelector="R" yChannelSelector="G"/></filter>').replaceAll(' fill="url(#t1-m',' filter="url(#ink)" fill="url(#t1-m').replace('0 0 0 .05 0','0 0 0 .12 0').replace('preserveAspectRatio="xMidYMax slice"','preserveAspectRatio="xMidYMax slice"')
 if(n===2)html=html.replace('<button data-act="seasons">换景</button>','<div id="sceneNav"></div>').replace('>记录</button>','>时辰记录</button>').replace(/<footer class="t2-ft">[\s\S]*?<\/footer>/,()=>read('design/clock.html'))
 return html
})
const images=['lake','forest','sunset','night','cloud','bridge','land7','land8','land9','land10','land13','land16'].map(n=>asset('art/'+n+'.webp'))
function inject(s){return JSON.stringify(s).replaceAll('<','\\u003c')}
const blank=read('design/blank.html')
const crypto=require('node:crypto')
const digest=data=>crypto.createHash('sha256').update(data).digest('hex').slice(0,16)
const image=path=>('/_zx/'+path.replace('.webp','-'+digest(fs.readFileSync(path))+'.webp'))
// Keep lazy resources used by open v1.0.5, v1.3.1 and v1.4.0 tabs.
const generated=new Set(['tasks-8652eec89950040d.js','tasks-199e0559d448581c.js','tasks-5074a6761ea035d0.js','tasks-1ac29566237f1c30.js','desk-e4954c0daac472af.html','book-2d800220b16ad34a.js'])
fs.mkdirSync('bundles',{recursive:true})
function bundle(name,ext,content){
 const file=name+'-'+digest(content)+'.'+ext
 generated.add(file)
 fs.writeFileSync('bundles/'+file,content)
 return '/_zx/'+file
}
const study=require('./study-build.cjs')
const app=require('./search-build.cjs')(read)+'\n;'+[
 'solar.js','main.js','office.js','location.js','phenology.js','seasons.js','v4.js',
 'board.js','move.js','grid.js','spaces.js','icons.js','journal.js','preferences.js',
 'canvas.js','task-core.js','task-category.js','desk/account.js','desk/bridge.js','sync.js','modules.js','note-entry.js'
].map(name=>read(name).replace('/*DIRECT*/',()=>read('desk/cover.js'))).join('\n;\n')
 .replace('/*IMAGES*/',()=>inject(images.map(image)))
 .replace('/*HOUART*/',()=>inject(houArt.map(image)))
 .replace('/*BOOK*/',()=>bundle('book','js',read('md-editor/editor.js')+'\n;'+read('notebook.js')))
 .replace('/*SITES*/','{}')
const start='\n;if(!HomeCanvas.startFrame()){if(account){syncHome.start();startMember()}else boot();Study.mount();startMix();if(account){Modules.start();NoteEntry.start()}}\n'
const plain='const Study={mount(){},draw(){},longCover:()=>false,busy:()=>false}'
const enriched=read('hills.js')+'\n'+read('study.js').replace('/*STUDY*/',()=>inject(study.logos))
const shell='<div id="study" hidden>'+study.html+'</div><button id="backStudy" hidden>返回浮翠</button>'
const common=read('base.html')
 .replace('SPRITES',()=> '<!--'+read('art/Lucide-LICENSE.txt')+'-->'+sprites)
 .replace('/*CALENDAR*/',bundle('calendar','js','/*'+read('vendor/package/LICENSE')+'*/'+read('vendor/package/lunar.js')))
 .replace('/*TASKS*/',bundle('tasks','js',['photos.js','task-tools.js','todos.js'].map(read).join('\n;\n')))
 .replace('/*DESK*/',bundle('desk','html',require('./desk/build.cjs')(read)))
for(const name of ['guest','sync','owner']){
 const available=name==='owner'?themes:[null,null,null,null]
 const owner=name==='owner'
 const html=common
  .replace('<!--STUDY-->',()=>owner?shell:'')
  .replace('/*CSS*/',bundle('home','css',owner?css+read('study.css'):css))
  .replace('/*CORE*/',bundle('home','js',app+'\n;'+(owner?enriched:plain)+start))
  .replace('/*THEMES*/',()=>inject([...available,blank]))
  .replace(name==='guest'?'/*ACCOUNT*/':'/*PRIVATE*/','null')
  .replace('<!--SCENE_HINT-->',()=>name==='owner'?'<script nonce="{{NONCE}}">'+read('scene-hint.js')+'</script>':'')
  .replace("connect-src 'none'",name==='guest'?"connect-src 'none'":"connect-src 'self'")
 fs.writeFileSync(name+'.html',html,{mode:0o600})
}
for(const f of fs.readdirSync('bundles')){
 if(/^(home|calendar|tasks|desk|book)-[a-f0-9]{16}\.(js|css|html)$/.test(f)&&!generated.has(f))fs.unlinkSync('bundles/'+f)
}
if(fs.existsSync('local/links.json')){
 const sources=['guest.html','sync.html','owner.html',...[...generated].map(f=>'bundles/'+f)].map(read)
 for(const i of JSON.parse(read('local/links.json'))){
  if(sources.some(s=>s.includes(i.url)||s.includes(i.title)))throw Error('Unexpected private data in build')
 }
}
console.log('Built three private templates and '+generated.size+' public assets.')
