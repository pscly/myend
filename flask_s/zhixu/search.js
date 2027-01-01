const TextSearch=(()=>{
 const initials=/*INITIALS*/, phrases=/*PHRASES*/
 const phrase=new RegExp(Object.keys(phrases).sort((a,b)=>b.length-a.length).join('|'),'g')
 const normalize=value=>String(value??'').normalize('NFKC').toLowerCase()
 const cache=new Map()
 let length=0
 function shorthand(text){
  if(cache.has(text))return cache.get(text)
  const key=text.replace(phrase,w=>phrases[w])
   .replace(/[一-鿿]/g,c=>initials[c.charCodeAt(0)-0x4e00])
   .replace(/[ \t·•—-]+/g,'')
  // Bound retained notebook text and keep the index in this tab only.
  if(text.length<=32000){
   while(cache.size>=6000||length+text.length>600000){
    const oldest=cache.keys().next().value
    length-=oldest.length
    cache.delete(oldest)
   }
   cache.set(text,key)
   length+=text.length
  }
  return key
 }
 function rank(value,term){
  const text=normalize(value),q=normalize(term).trim()
  if(!q||text===q)return 0
  if(text.startsWith(q))return 1
  if(text.includes(q))return 2
  if(!/^[a-z0-9]+$/.test(q)||!/[一-鿿]/.test(text))return Infinity
  const key=shorthand(text)
  return key===q?3:key.startsWith(q)?4:key.includes(q)?5:Infinity
 }
 return {normalize,rank,has:(value,term)=>rank(value,term)!==Infinity}
})()
const includesText=TextSearch.has
