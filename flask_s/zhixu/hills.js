// Original canvas landscape. Paint once per palette, then sample it through the lens.
function landscape(canvas,night=false,scene=0){
 const W=1500,H=850,c=canvas.getContext('2d')
 canvas.width=W;canvas.height=H
 let seed=187+scene*503
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const line=(x,y,a,b,ink,w=1)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=ink;c.stroke()}
 const grad=(y0,y1,...colors)=>{const g=c.createLinearGradient(0,y0,0,y1);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const disc=(x,y,r,ink)=>{c.fillStyle=ink;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const glint=(x,y,r,center)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,center);g.addColorStop(1,'rgba(255,233,169,0)');disc(x,y,r,g)}
 c.fillStyle=night?grad(0,655,'#132c3a','#2d5865','#9cbab0'):grad(0,635,'#aed4cb','#e1e8cf','#fae6b6')
 c.fillRect(0,0,W,H)
 const sunX=1090+scene*26,sunY=205+scene*14
 if(!night)glint(sunX,sunY,670,'#ffe3a5')
 else for(let i=0;i<135;i++)disc(rand()*W,rand()*400,.3+rand()*1.9,'#fbf8e490')
 glint(sunX,sunY,198,night?'#f4f6f47a':'#fffabbaa')
 disc(sunX,sunY,night?61:82,night?'#fff9d8':grad(sunY-82,sunY+82,'#fffacc','#ffda8d','#ffb271'))
 for(let i=0;i<215;i++){
  const x=rand()*W,y=rand()*340
  line(x,y,x+rand()*310,y-.8,'#fffbe61c',rand()*2)
 }
 // Smooth, offset strata with fine irregular ridges and parallel relief lines.
 const profiles=[
 [366,341,367,388,373,350,368,353,310,318,275,311,263,300,239,200],
 [340,389,421,420,435,407,432,390,371,400,348,316,340,304,297,280],
 [394,408,446,424,454,481,451,423,453,399,423,383,350,395,382,320],
 [404,450,484,509,480,508,490,466,493,464,412,431,397,381,320,289],
 [451,469,516,479,498,531,550,537,520,492,507,461,442,463,431,379],
 [513,531,550,563,570,579,592,571,576,551,501,514,493,457,450,435],
 [486,517,542,583,595,612,647,678,685,704,723,713,720,716,710,691],
 [718,748,765,729,714,693,658,654,609,622,591,573,560,514,487,437],
 [546,570,623,657,641,671,692,713,756,781,804,818,815,827,855,860],
 [935,900,863,816,832,834,805,754,729,690,695,658,621,587,559,505]]
 const day=['#9db9a5','#87b29f','#67a296','#4e9084','#328279','#186960','#0a514e','#176257','#083f3a','#083e39']
 const dark=['#4b797f','#38686c','#345864','#295464','#1e4e56','#12404d','#10353b','#063638','#0b292e','#052427']
 function ridge(k){
  let p=profiles[k],q=rand()*20
  return x=>{
   let i=Math.max(0,Math.min(14,Math.floor(x/100))),t=x/100-i
   let a=p[i],b=p[i+1],m=(b-(p[i-1]??a))/2,n=((p[i+2]??b)-a)/2
   return a+t*(m+t*(3*(b-a)-2*m-n+t*(2*(a-b)+m+n))) +Math.sin(x*.026+q)*5+Math.sin(x*.058+k)*2.5+Math.sin(x*.12+q)*1.3+Math.cos(x*.29)*.8+Math.sin(x*.74+k)*.6
  }
 }
 function pine(x,y,h,color){
  c.fillStyle=color
  line(x,y+2,x,y-h,color,h*.024)
  for(let j=1;j<=11;j++){
   const at=y-h+j*h*.073,w=h*(.02+j*.012)*(.65+rand()*.52)
   for(let side of [-1,1]){
    c.beginPath();c.moveTo(x,at-h*.09)
    c.lineTo(x+w*side,at+h*.06);c.lineTo(x+side*w*.73,at+h*.048)
    c.lineTo(x+w*side*1.1,at+h*.086);c.lineTo(x,at+h*.042);c.fill()
   }
  }
 }
 const hills=(k)=>{
  const top=ridge(k),ink=(night?dark:day)[k]
  let low=k<6?664:960
  c.beginPath();c.moveTo(0,H)
  for(let x=0;x<=W;x++)c.lineTo(x,top(x))
  c.lineTo(W,H);c.closePath()
  c.fillStyle=grad(Math.min(...profiles[k]),low,ink,k<6?(night?'#819f9e':'#d3dfbf'):(night?'#05191e':'#032926'));c.fill()
  c.save();c.clip()
  for(let h=1;h<240;h+=4.5){
   c.beginPath()
   for(let x=0;x<=W;x+=4)c.lineTo(x,top(x)+h*(1+Math.sin(.007*x+k)*.18))
   c.strokeStyle=k<6?'#edffed1a':'#c4f1b014';c.lineWidth=.94;c.stroke()
  }
  c.restore()
  if(k>2){
   for(let i=0;i<430;i++){
    const x=rand()*W
    if(k===6&&x>455||k===7&&x<925||k===8&&x>650||k===9&&x<935)continue
    pine(x,top(x)+3,(rand()**2+.22)*(k>6?45:k>4?24:12),ink)
   }
  }
  if(k===9){for(const [x,h] of [[1472,245],[1392,148],[1433,112],[1340,132],[1296,90],[1204,85],[1180,44]])pine(x,top(x)+10,h,ink)}
 }
 for(let i=0;i<6;i++)hills(i)
 c.fillStyle=night?grad(586,734,'#859b9b','#245766'):grad(586,730,'#ece9c5','#94c8b6','#33817b');c.fillRect(0,586,W,264)
 for(let i=0;i<1150;i++){
  let x=rand()*W,y=586+rand()**1.8*164
  line(x,y,x+rand()*63,y,i%3?'#34655938':'#fff7c997',rand()*2)
 }
 for(let i=6;i<10;i++)hills(i)
 // A single skiff and its reflected ripples.
 c.save();c.translate(788,634);c.fillStyle='#133f38';c.beginPath();c.moveTo(-36,-5);c.quadraticCurveTo(-4,1,37,-5);c.lineTo(25,3);c.lineTo(-20,3);c.fill()
 line(8,0,8,-52,'#143d39',1.8);c.fillStyle='#fff1c8';c.beginPath();c.moveTo(5,-52);c.quadraticCurveTo(-12,-36,-16,-9);c.lineTo(5,-12);c.fill();c.restore()
 for(let i=0;i<6;i++)line(761+rand()*20,639+i*3,813-rand()*20,639+i*3,'#133f3873')
 for(let [x,y,s] of [[818,229,1],[862,204,.82],[894,222,.52],[796,257,.55],[758,242,.52]]){
  c.save();c.translate(x,y);c.scale(s,s);c.fillStyle='#153d39'
  c.beginPath();c.moveTo(-20,-9);c.quadraticCurveTo(-9,-9,0,-1);c.quadraticCurveTo(7,-13,21,-15);c.quadraticCurveTo(6,-8,1,4);c.quadraticCurveTo(-5,-4,-20,-9);c.fill();c.restore()
 }
 const raster=c.getImageData(0,0,W,H),a=raster.data
 for(let i=0;i<a.length;i+=4){let v=(rand()+rand()-1)*19;for(let j=0;j<3;j++)a[i+j]+=v}
 c.putImageData(raster,0,0)
}
