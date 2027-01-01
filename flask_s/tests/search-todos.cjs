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
const Todos=new Function('setInterval','dayKey',source+';'+read('task-core.js')+';return Todos')(()=>{},()=>'today')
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
 assert.deepEqual(ids(),['s'])
 Todos.setHidden(b,['工作','生活',''])
 assert.deepEqual(ids(),[])
 Todos.setHidden(b,[])
 assert.deepEqual(b,before)
})
