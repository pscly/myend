// Ship only one ASCII initial per CJK character. No runtime dictionary download.
const {pinyin}=require('pinyin-pro')
module.exports=read=>{
 const first=s=>pinyin(s,{pattern:'first',toneType:'none',separator:''})
 const table=Array.from({length:0xA000-0x4E00},(_,i)=>{
  const letter=first(String.fromCharCode(i+0x4E00))
  return /^[a-z]$/.test(letter)?letter:'_'
 }).join('')
 // Common readings that depend on the surrounding word.
 const words='重庆 重新 重复 重启 重试 重建 重温 重叠 银行 行业 行情 行列 行长 行家 同行 工行 建行 农行 中行 邮储银行 音乐 乐器 乐队 乐谱 乐曲 声乐 长大 成长 校长 家长 院长 部长 队长 组长 厂长 站长 会长 厦门 朝阳 便宜 调整 调研 调查 调度 调用 调试 传记 单于 会计 区块链 角色 睡觉 还原 归还 还书'.split(' ')
 const phrases=Object.fromEntries(words.map(w=>[w,first(w)]))
 Object.assign(phrases,{重构:'cg',重置:'cz',重装:'cz',重做:'cz',重命名:'cmm',重写:'cx',分行:'fh',央行:'yh',招行:'zh'})
 const license=read('node_modules/pinyin-pro/LICENSE')
 return '/* pinyin-pro initials\n'+license+'*/\n'+read('search.js')
  .replace('/*INITIALS*/',JSON.stringify(table))
  .replace('/*PHRASES*/',JSON.stringify(phrases))
}
