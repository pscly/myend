const fs=require('fs'),lucide=require('lucide')
function icon(key,n=20){
 const spec=lucide[key]
 if(!spec)throw Error(key)
 return '<svg aria-hidden="true" viewBox="0 0 24 24" width="'+n+'" height="'+n+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+spec.map(([tag,p])=>'<'+tag+' '+Object.entries(p).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
}
const brand=require('simple-icons'),logos={}
for(const [name,id] of Object.entries({ChatGPT:'openai',Claude:'claude',Gemini:'googlegemini',GitHub:'github',Obsidian:'obsidian',Notion:'notion'})){
 logos[name]=brand['si'+id[0].toUpperCase()+id.slice(1)].svg.replace('<svg ','<svg aria-hidden="true" fill="currentColor" ').replace(/<title>.*?<\/title>/,'')
}
logos.Figma='<svg viewBox="0 0 32 42"><path fill="#f45134" d="M16 0H9a7 7 0 0 0 0 14h7Z"/><path fill="#ff8475" d="M16 0h7a7 7 0 0 1 0 14h-7Z"/><path fill="#a65aff" d="M16 14H9a7 7 0 0 0 0 14h7Z"/><circle fill="#16bdef" cx="23" cy="21" r="7"/><path fill="#15d49b" d="M16 28H9a7 7 0 1 0 7 7Z"/></svg>'
module.exports={logos,html:fs.readFileSync('shell.html','utf8').replace(/{{(\w+)}}/g,(_,k)=>icon(k))}
