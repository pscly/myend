// Reuse only an unexpired, same-origin landscape hint for this account.
;(()=>{
 try{
  const {path,until}=JSON.parse(localStorage.getItem('zhixu/scene/{{OWNER}}'))
  if(Date.now()>=until||!/^\/_zx\/(art|hou)\/[a-z0-9]+-[a-f0-9]{16}\.webp$/.test(path))return
  const link=document.createElement('link')
  link.rel='preload';link.as='image';link.href=path
  document.head.append(link)
 }catch{}
})()
