// npm install in zhixu first, then node --test tests/*.cjs in flask_s.
const test=require('node:test')
const assert=require('node:assert/strict')
const read=file=>require('node:fs').readFileSync(__dirname+'/../zhixu/'+file,'utf8')
const source=require('../zhixu/search-build.cjs')(read)
const {rank,has}=new Function(source+';return TextSearch')()
test('initials and literal text can be used in parallel',()=>{
 for(const [text,q] of [['今日待办','jrdb'],['随手记','ＳＳＪ'],['我的微信读书','WxDs'],['知乎','zh'],
   ['重庆银行','cqyh'],['网易云音乐','wyyyy'],['AI助手2','aizs2'],['公众号','众号'],
   ['https://Example.org/a','example.org/a'],['2027-01-01','01-01'],['立春','lc']]){
  assert.ok(has(text,q),text)
 }
 assert.ok(!has('微信读书','wxzd'))
 assert.ok(!has('随手记','suishouji'))
 assert.ok(!has('出差计划','[.*]'))
 assert.ok(rank('SSJ','ssj')<rank('随手记','ssj'))
 assert.ok(rank('随手记','ssj')<rank('我的随手记','ssj'))
})
const Todos=new Function('setInterval','dayKey',source+';'+read('task-core.js')+';return Todos')(()=>{},ms=>new Date(ms+8*3600000).toISOString().slice(0,10))
function fixture(){
 return {lists:['工作','生活'],todos:[
  {id:'c',parent:'p',due:'today'},
  {id:'p',parent:'r',due:'tomorrow'},
  {id:'r',parent:'',bucket:'工作',due:''},
  {id:'s',parent:'',bucket:'生活',done:123,due:'today'},
  {id:'i',parent:'',due:'today'}]}
}
test('home filters by root category only, independent of task order, due dates and completion',()=>{
 const b=fixture(),before=structuredClone(b)
 const ids=()=>Todos.onHome(b,'today').map(t=>t.id)
 assert.deepEqual(ids(),['c','s','i'])
 Todos.setHidden(b,['工作',''])
 assert.deepEqual(ids(),['s','i'])
 Todos.setHidden(b,['工作','生活',''])
 assert.deepEqual(ids(),['i'])
 Todos.setHidden(b,[])
 assert.deepEqual(b,before)
})

test('undated default items roll over until midnight after completion in Beijing',()=>{
 const done=Date.parse('2027-01-01T15:59:59Z')
 const board={lists:['工作'],homeHidden:[''],todos:[
  {id:'carry',due:'',done:0},{id:'finished',due:'',done},
  {id:'child',due:'',parent:'finished',done},
  {id:'tomorrow',due:'2027-01-02',done:0},
  {id:'other',bucket:'工作',due:'',done:0},
  {id:'nested',parent:'other',due:'',done:0}
 ]}
 const before=structuredClone(board)
 const ids=day=>Todos.onHome(board,day).map(t=>t.id)
 assert.deepEqual(ids('2027-01-01'),['carry','finished','child'])
 assert.deepEqual(ids('2027-01-02'),['carry','tomorrow'])
 assert.deepEqual(ids('2027-01-03'),['carry'])
 assert.deepEqual(board,before)
 board.todos[1].done=0
 assert.deepEqual(ids('2027-01-03'),['carry','finished'])
})

test('task text keeps paragraphs, existing notes and Unicode at the API limits',()=>{
 const raw='整理计划\n\n'+ '读书📖'.repeat(100)
 assert.deepEqual(Todos.taskText(raw),{title:'整理计划',note:raw})
 assert.deepEqual(Todos.taskText('读书','旧备注'),{title:'读书',note:'旧备注'})
 const short='🌱'.repeat(180)
 assert.deepEqual(Todos.taskText(short),{title:short,note:''})
 const long='🌱'.repeat(181)
 assert.deepEqual(Todos.taskText(long,'旧备注'),{title:'🌱'.repeat(36)+'…',note:long+'\n\n旧备注'})
 assert.equal(Todos.taskText('🌱'.repeat(5000)).note.length,10000)
 assert.equal(Todos.taskText('🌱'.repeat(5001)),null)
 assert.equal(Todos.taskText('标题','字'.repeat(5001)),null)
 assert.equal(Todos.taskText(raw,raw).note,raw)
})
test('a pasted title repeated in a note is previewed only once',()=>{
 const title='一段很长的待办内容'.repeat(20)
 const note=title.slice(0,20)+'\n'+title.slice(20)+'\n第二段'
 assert.ok(!Todos.notePreview({title,note}).includes('一段很长'))
 assert.equal(Todos.notePreview({title,note:'新的一段'}),'新的一段')
 assert.equal(Todos.notePreview({title,note:''}),'')
})
