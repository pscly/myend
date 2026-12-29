// Run with node --test tests/desk-layout.cjs from flask_s.
const test = require('node:test')
const assert = require('node:assert/strict')
const source = require('node:fs').readFileSync(require.resolve('../zhixu/desk/account.js'),'utf8')
const {normalizeHome, reconcileHome} = new Function(source+';return {normalizeHome,reconcileHome}')()
function fixture(){
  const link = id => ({id,kind:'link',url:'https://example.org/',title:id})
  return {
    theme:2, list:false,
    company:{id:'office',name:'Office',parentId:'home',slot:1,items:[{...link('third'),star:true}]},
    spaces:[{id:'desk',name:'nested',parentId:'office',slot:0,items:[]}],
    pages:[{id:'home',name:'工作导航',items:[link('first'),{...link('second'),size:'2x2'}],cells:{first:2,office:4}},
      {id:'notes',items:[{kind:'note',id:'n',note:'body'}],cells:{n:3}}],
    todo:{todos:[],lists:[]}
  }
}

test('read-only conversion keeps folder positions, holes, nested pins and the rest of the account',()=>{
  const old=fixture(), next=normalizeHome(old), {mix}=next
  assert.deepEqual(old,fixture())
  assert.deepEqual(normalizeHome(next),next)
  assert.deepEqual(next.pages[1],old.pages[1])
  assert.deepEqual(next.todo,old.todo)
  assert.deepEqual(mix.items.map(i=>i.id),['first','office','second','shortcut_desk','third'])
  assert.deepEqual(mix.items.map(i=>i.size),['icon','bar','square','bar','icon'])
  assert.equal(mix.items[3].parent,'office')
  assert.deepEqual(mix.pins,['third'])
  for(const device of ['desktop','phone']){
    const v=mix.prefs.desk[device]
    assert.deepEqual(v.slots,{first:2,office:4})
    assert.equal(v.boundsByTile.second.rows,2)
    assert.equal(v.boundsByTile.office.fraction,device==='desktop'?0.25:0.5)
  }
})

test('merge separate devices, signal a conflict for competing edits on one layout',()=>{
  const base=normalizeHome(fixture()),a=structuredClone(base),b=structuredClone(base)
  a.mix.prefs.desk.desktop.slots.first=4
  b.mix.prefs.desk.phone.slots.first=1
  const merged=reconcileHome(base,a,b)
  assert.equal(merged.mix.prefs.desk.desktop.slots.first,4)
  assert.equal(merged.mix.prefs.desk.phone.slots.first,1)
  b.mix.prefs.desk.desktop.slots.first=7
  assert.equal(reconcileHome(base,a,b),null)
})
