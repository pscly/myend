import {EditorState, Compartment, Prec, Transaction} from '@codemirror/state'
import {
  EditorView, keymap, placeholder, lineNumbers, highlightActiveLine, highlightActiveLineGutter,
  Decoration, ViewPlugin, WidgetType
} from '@codemirror/view'
import {defaultKeymap, history, historyKeymap, indentWithTab, undo, redo} from '@codemirror/commands'
import {autocompletion, completionKeymap, acceptCompletion, closeCompletion} from '@codemirror/autocomplete'
import {searchKeymap} from '@codemirror/search'
import {markdownLanguage, markdownKeymap} from '@codemirror/lang-markdown'
import {HighlightStyle, syntaxHighlighting, syntaxTree} from '@codemirror/language'
import {tags as t} from '@lezer/highlight'
import {render} from './render.mjs'

const highlight = syntaxHighlighting(HighlightStyle.define([
  {tag: t.heading, color:'var(--md-head)', fontWeight:'700'},
  {tag: t.strong, fontWeight:'700'},
  {tag: t.emphasis, fontStyle:'italic'},
  {tag: t.strikethrough, textDecoration:'line-through'},
  {tag: [t.link, t.labelName], color:'var(--md-link)'},
  {tag: [t.url, t.monospace, t.literal], color:'var(--md-code)'},
  {tag: [t.quote, t.comment], color:'var(--md-muted)'},
  {tag: [t.processingInstruction, t.meta], color:'var(--md-mark)'}
]))

function colors(dark) {
  const accent = dark ? '#8cc9ff' : '#1b755a'
  return EditorView.theme({
    '&': {
      height:'100%', minHeight:'inherit', color:'inherit', backgroundColor:'transparent',
      '--md-head':dark ? accent : 'currentColor',
      '--md-link':accent, '--md-code':dark ? '#93daba' : '#286644',
      '--md-mark':dark ? '#edbd84' : '#95592e',
      '--md-muted':dark ? '#9aa8bb' : '#72837b',
      '--md-soft':dark ? '#263243' : '#e6f1ec',
      '--md-border':dark ? '#344051' : '#dbe5dd'
    },
    '&.cm-focused':{outline:'none'},
    '.cm-scroller':{lineHeight:'1.85', overflow:'auto', minHeight:'inherit', overscrollBehavior:'contain'},
    '.cm-content':{caretColor:accent, padding:'4px 0', minHeight:'inherit'},
    '.cm-line':{padding:'0 4px'},
    '.cm-placeholder':{color:'var(--md-muted)'},
    '.cm-gutters':{backgroundColor:'transparent', color:'var(--md-muted)', borderRight:'none'},
    '.cm-lineNumbers .cm-gutterElement':{padding:'0 14px 0 6px', fontSize:'.88em', minWidth:'40px'},
    '.cm-activeLine, .cm-activeLineGutter':{backgroundColor:dark ? '#ffffff09' : '#20392708'},
    '.cm-activeLineGutter':{color:accent},
    '.cm-tooltip':{
      border:'1px solid var(--md-border)', borderRadius:'12px', padding:'5px',
      color:dark ? '#dde9fa' : '#19392d', backgroundColor:dark ? '#222a36' : '#fff',
      boxShadow:'0 8px 24px #12261821', overflow:'hidden', zIndex:50
    },
    '.cm-tooltip.cm-tooltip-autocomplete > ul':{
      fontFamily:'"PingFang SC",system-ui,sans-serif', fontSize:'14px', lineHeight:1.65,
      maxWidth:'min(430px, 84vw)', maxHeight:'min(32vh, 280px)', minWidth:'min(265px, 76vw)'
    },
    '.cm-tooltip.cm-tooltip-autocomplete > ul > li':{
      display:'flex', alignItems:'baseline', borderRadius:'7px', padding:'7px 10px', gap:'8px'
    },
    '.cm-tooltip-autocomplete ul li[aria-selected]':{backgroundColor:'var(--md-soft)', color:accent},
    '.cm-completionLabel':{overflow:'hidden', textOverflow:'ellipsis'},
    '.cm-completionDetail':{fontStyle:'normal', fontSize:'12px', marginLeft:'auto', color:'var(--md-muted)', maxWidth:'48%', overflow:'hidden', textOverflow:'ellipsis'},
    '.cm-panel.cm-search':{fontSize:'13px', padding:'5px'},
    '.cm-panel.cm-search input':{padding:'3px 6px', maxWidth:'40%'}
  }, {dark})
}
const themes = [colors(false), colors(true)]
const sourceMode = [
  lineNumbers(), highlightActiveLine(), highlightActiveLineGutter(),
  EditorView.theme({
    '.cm-scroller':{fontFamily:'"SF Mono",Menlo,Consolas,"PingFang SC",monospace',fontSize:'14px', lineHeight:'2'},
    '.cm-content':{padding:'12px 0'}
  })
]

class CheckBox extends WidgetType {
  constructor(done, offset) { super(); this.done = done; this.offset = offset }
  eq(other) { return other.done === this.done && other.offset === this.offset }
  toDOM(view) {
    const box = document.createElement('input')
    box.type = 'checkbox'
    box.checked = this.done
    box.setAttribute('aria-label','切换任务状态')
    box.addEventListener('change', () => {
      const from = view.posAtDOM(box) + this.offset
      if (/^\[[ xX]\]$/.test(view.state.sliceDoc(from, from + 3)))
        view.dispatch({changes:{from:from + 1, to:from + 2, insert: box.checked ? 'x' : ' '}})
      view.focus()
    })
    return box
  }
}
const hidden = Decoration.replace({})
const doneLine = Decoration.mark({class:'zxmd-finished'})
function inlineDecorations(view) {
  const ranges = [], {state} = view, {doc} = state
  const selected = state.selection.main
  const activeStart = doc.lineAt(selected.from).from, activeEnd = doc.lineAt(selected.to).to
  const tree = syntaxTree(state)
  for (const {from, to} of view.visibleRanges) {
    tree.iterate({from, to, enter(node) {
      const {name,from:a,to:b} = node
      if (a >= b) return
      if (/^ATXHeading\d$/.test(name)) {
        const level = Math.min(+name.at(-1),3)
        ranges.push(Decoration.mark({class:'zxmd-h'+level}).range(a,b))
      }
      // Never replace syntax under the cursor or in the current selection.
      if (a <= activeEnd && b >= activeStart) return
      if (name === 'HeaderMark') {
        ranges.push(hidden.range(a, b + (state.sliceDoc(b,b+1)===' ' ? 1 : 0)))
      } else if (name === 'TaskMarker') {
        const start = node.node.parent?.parent?.from ?? a
        const checked = state.sliceDoc(a+1,a+2).toLowerCase() === 'x'
        // An ordered or multi-line list may have a more complex prefix. Keep it.
        const left = a-start<8 && /^[-+*]\s+$/.test(state.sliceDoc(start,a)) ? start : a
        ranges.push(Decoration.replace({widget:new CheckBox(checked,a-left)}).range(left,b))
        const end = doc.lineAt(b).to
        if (checked && end>b) ranges.push(doneLine.range(b,end))
      } else if (name === 'EmphasisMark' || name === 'StrikethroughMark' ||
                 (name === 'CodeMark' && node.node.parent?.name === 'InlineCode')) {
        ranges.push(hidden.range(a,b))
      } else if (name === 'Link' && doc.lineAt(a).to >= b && b-a < 1024) {
        const raw = state.sliceDoc(a,b)
        const close = raw.indexOf('](')
        if (close > 1 && raw.endsWith(')')) {
          ranges.push(hidden.range(a,a+1),hidden.range(a+close,b))
        }
      }
    }})
  }
  return Decoration.set(ranges,true)
}
const liveMode = [
  EditorView.theme({
    '.cm-scroller':{fontFamily:'inherit',fontSize:'16px'},
    '.zxmd-h1':{fontSize:'1.48em'}, '.zxmd-h2':{fontSize:'1.28em'}, '.zxmd-h3':{fontSize:'1.12em'},
    '.zxmd-finished':{color:'var(--md-muted)', textDecoration:'line-through'},
    '.cm-content input[type=checkbox]':{marginRight:'3px', cursor:'pointer', accentColor:'var(--md-link)'}
  }),
  ViewPlugin.fromClass(class {
    constructor(view){this.decorations = inlineDecorations(view)}
    update(u) {
      if (u.docChanged || u.viewportChanged || u.selectionSet || syntaxTree(u.startState)!==syntaxTree(u.state))
        this.decorations = inlineDecorations(u.view)
    }
  }, {decorations:v=>v.decorations})
]

function completionSource(suggest) {
  return context => {
    const {pos,state} = context
    const before = state.sliceDoc(Math.max(pos-140,state.doc.lineAt(pos).from),pos)
    const match = /(?:^|[^\w])(@|\[\[|#)([^\s\[\]@#]{0,100})$|(?:^|\s)(\/)([^\s/]{0,48})$/.exec(before)
    if (!match) return null
    const trigger = match[1] || match[3], query = match[2] ?? match[4]
    const options = (suggest?.(query,trigger) || []).slice(0,50).map(({label,detail,insert}) => ({
      label,detail,apply:insert
    }))
    if (!options.length) return null
    return {from:pos-trigger.length-query.length, options, filter:false}
  }
}

function create(host, options={}) {
  const mode = new Compartment(), theme = new Compartment()
  const files = event => {
    const data = event.clipboardData || event.dataTransfer
    if (!data?.files?.length || !options.onAttach) return false
    event.preventDefault()
    options.onAttach(Array.from(data.files))
    return true
  }
  let live = options.live !== false, dark = !!options.dark
  const extensions = () => [
      EditorState.tabSize.of(2), history(), markdownLanguage, highlight,
      theme.of(themes[dark ? 1 : 0]), mode.of(live ? liveMode : sourceMode),
      EditorView.lineWrapping, placeholder(options.placeholder || ''),
      EditorView.contentAttributes.of({spellcheck:'false', 'aria-label':'Markdown 正文'}),
      EditorView.updateListener.of(u=>{
        if (u.docChanged) options.onChange?.(u.state.doc.toString())
      }),
      EditorView.domEventHandlers({
        keydown(event){ if (event.key !== 'Escape') event.stopPropagation(); return false },
        paste:files,
        drop(event, v) {
          if (!event.dataTransfer?.files.length) return false
          const at = v.posAtCoords({x:event.clientX,y:event.clientY})
          if (at != null) v.dispatch({selection:{anchor:at}})
          return files(event)
        }
      }),
      autocompletion({
        override:[completionSource(options.suggest)], defaultKeymap:false, icons:false,
        activateOnTypingDelay:50, interactionDelay:0, maxRenderedOptions:12
      }),
      Prec.highest(keymap.of([
        ...['Ctrl-Enter','Meta-Enter','Mod-s'].map(key=>({
          key, run:()=>{closeCompletion(view);options.onSave?.();return true}
        })),
        {key:'Mod-b', run:()=>{wrap('**');return true}},
        {key:'Mod-i', run:()=>{wrap('*');return true}},
        {key:'Tab', run:acceptCompletion}, ...completionKeymap
      ])),
      keymap.of([...markdownKeymap, ...defaultKeymap, ...historyKeymap, ...searchKeymap, indentWithTab])
  ]
  const view = new EditorView({parent:host,doc:options.value || '',extensions:extensions()})
  function insert(str) {
    view.focus()
    view.dispatch({...view.state.replaceSelection(str),scrollIntoView:true,
      annotations:Transaction.userEvent.of('input.type')})
  }
  function getSelection() {
    const {from,to} = view.state.selection.main
    return view.state.sliceDoc(from,to)
  }
  function wrap(before,after=before) {
    const {from,to} = view.state.selection.main
    view.dispatch({changes:{from,to,insert:before+getSelection()+after},
      selection:{anchor:from+before.length,head:to+before.length},scrollIntoView:true})
    view.focus()
  }
  function line(prefix) {
    const state = view.state, {from,to} = state.selection.main
    const first = state.doc.lineAt(from).number
    const last = state.doc.lineAt(Math.max(from,to-1)).number
    const changes=[]
    for (let i=first;i<=last;i++) changes.push({from:state.doc.line(i).from,insert:prefix})
    const diff=state.changes(changes)
    view.dispatch({changes:diff,selection:{anchor:diff.mapPos(from,1),head:diff.mapPos(to,1)},scrollIntoView:true})
    view.focus()
  }
  return {
    get:()=>view.state.doc.toString(), getSelection, insert, wrap, line,
    set(text) {
      closeCompletion(view)
      // Switching files must not expose the previous file via undo.
      view.setState(EditorState.create({doc:text, extensions:extensions()}))
    },
    focus:()=>view.focus(), hasFocus:()=>view.hasFocus, destroy:()=>view.destroy(),
    live(flag){live=flag;view.dispatch({effects:mode.reconfigure(flag ? liveMode : sourceMode)})},
    dark(flag){dark=flag;view.dispatch({effects:theme.reconfigure(themes[flag?1:0])})},
    undo:()=>undo(view),redo:()=>redo(view)
  }
}
window.ZxMarkdown = {create,render}
