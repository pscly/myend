const fs=require('fs'),icons=require('lucide'),read=s=>fs.readFileSync(s,'utf8')
const names='MapPin History Building2 Sun Moon Landmark BookText CalendarDays SlidersHorizontal Search Plus ChevronDown ChevronUp ChevronLeft ChevronRight ArrowUpRight ArrowUp ArrowDown PanelTop UserRound CircleUserRound FolderOpen Pencil Trash2 Ellipsis Star X Check Compass CloudSun LayoutGrid List Music Mountain Trees Telescope Waves Flower2 Image Clock3 CalendarClock BookOpen PanelsTopLeft ReceiptText ChartNoAxesCombined Files Brain Table2 ClipboardList Layers ListChecks Network Orbit CodeXml Link2 NotebookPen StickyNote Settings2 Shapes Globe RotateCcw Wind CloudRain Cloud Snowflake SunMoon Calendar Range Cloudy ArrowLeft Mouse Pointer Menu Bookmark NotebookTabs Grip GripVertical Undo2 Palette FolderCog FolderPlus LayoutDashboard Coffee CodeXml Laptop Film BookMarked Headphones Camera Mail Send ImagePlus Heart Gamepad2 ShoppingBag Bot Zap Cloud FolderKanban Monitor Play Hash Database Server Radio Package AppWindow Terminal Sparkles Eye EyeOff MoveHorizontal Move Grid2X2 Download Upload KeyRound ArrowLeftRight CornerDownLeft Flag ListTodo IndentIncrease IndentDecrease ArrowDownToLine ChevronRight CalendarPlus CircleCheck CheckCheck CalendarOff SquarePen CalendarRange ListTree CalendarCheck2 ArrowUpRight'.split(' ')
let sprites=[...new Set(names)].filter(n=>icons[n]).map(n=>'<symbol id="ic'+n+'" viewBox="0 0 24 24">'+icons[n].map(([tag,props])=>'<'+tag+' '+Object.entries(props).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</symbol>').join('')
const asset=path=>{if(!fs.existsSync(path))throw Error(path);return path}
const houArt=Array.from({length:72},(_,i)=>asset('hou/'+i+'.webp'))
if(new Set(houArt.map(path=>fs.readFileSync(path).toString('base64'))).size!==72)throw Error('缺少独立候景')
const template=read('base.html').replace('SPRITES',()=> '<!--'+read('art/Lucide-LICENSE.txt')+'-->'+sprites).replace('/*COMMON*/',()=>read('main.css')+read('design/office.txt').split('</style>')[0].replace('<style>','')+read('office.css')+read('solar.css')+read('notes.css')+read('v4.css')+read('board.css')+read('grid.css')+read('icons.css')+read('sync.css')+read('brand.css')+read('canvas.css')+read('todos.css')+read('desk/bridge.css')).replace('/*LIB*/',()=> '/*'+read('vendor/package/LICENSE')+'*/'+read('vendor/package/lunar.js')).replace('/*APP*/',()=>[read('solar.js'),read('main.js').trim().replace(/boot\(\)$/, ''),read('office.js'),read('location.js'),read('phenology.js'),read('seasons.js'),read('v4.js'),read('board.js'),read('move.js'),read('grid.js'),read('spaces.js'),read('icons.js'),read('journal.js'),read('preferences.js'),read('canvas.js').replace('/*DIRECT*/',()=>read('desk/cover.js')),read('photos.js'),read('task-tools.js'),read('todos.js'),read('desk/account.js'),'const panelSource='+inject(require('./desk/build.cjs')(read)),read('desk/bridge.js'),'/*START*/'].join('\n;\n')).replace('/*HOUART*/',()=>inject(houArt))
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
const common=template.replace('/*SITES*/','{}').replace('/*IMAGES*/',()=>inject(images))
const guest=common.replace('/*ACCOUNT*/','null').replace('/*START*/','if(!HomeCanvas.startFrame()){boot();startMix()}')
const sync=common.replace("connect-src 'none'", "connect-src 'self'").replace('/*PRIVATE*/','null')
 .replaceAll('可拖动预览 · 仅存本机','可拖动预览 · 随账号同步')
 .replace('/*START*/',()=>read('sync.js')+'\nif(!HomeCanvas.startFrame()){syncHome.start();startMember();startMix()}')
for(const [name,source] of Object.entries({guest,sync,owner:sync})){
 const available=name==='owner'?themes:[null,null,null,null]
 const html=source.replace('/*THEMES*/',()=>inject([...available,blank]))
 if(fs.existsSync('local/links.json') && JSON.parse(read('local/links.json')).some(i=>html.includes(i.url)||html.includes(i.title)))throw Error('Unexpected private data in template')
 fs.writeFileSync(name+'.html',html,{mode:0o600})
}
console.log('Built guest, member and owner templates.')
