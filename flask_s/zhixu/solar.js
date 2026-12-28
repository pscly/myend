// All numeric instants are Unix milliseconds. Shift UTC fields, never the system timezone.
const SunClock=(()=>{
 const rad=Math.PI/180, day=86400000, cst=8*3600000
 const two=n=>String(n).padStart(2,'0')
 function parts(ms){
  let d=new Date(ms)
  return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate(),d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds()]
 }
 const date=a=>a.slice(0,3).map(two).join('-'), clock=a=>a.slice(3).map(two).join(':')
 const asLunar=a=>Solar.fromYmdHms(...a).getLunar()
 // USNO, Computing Approximate Solar Coordinates. Difference in degrees -> seconds.
 function equation(ms){
  const D=(ms-Date.UTC(2000,0,1,12))/day
  const q=(280.459+.98564736*D)%360,g=(357.529+.98560028*D)*rad
  const L=(q+1.915*Math.sin(g)+.020*Math.sin(2*g))*rad
  const e=(23.439-.00000036*D)*rad
  const ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L))/rad
  return (((q-ra+900)%360)-180)*240
 }
 const signed=n=>(n<0?'−':'+')+two(Math.floor(Math.abs(n)/60))+'′ '+two(Math.abs(n)%60)+'″'
 const coord=n=>Math.abs(n).toFixed(4)+'° '+(n<0?'W':'E')
 function calc(ms,place,rule='midnight'){
  if(!Number.isFinite(place.lon)||Math.abs(place.lon)>180)throw Error('经度超出范围')
  const lng=(place.lon-120)*240, eot=equation(ms), offset=(lng+eot)*1000
  const beijing=parts(ms+cst), solar=parts(ms+cst+offset)
  // The solar term is an absolute instant. Only day and hour follow the local solar clock.
  const civilLunar=asLunar(beijing), sunLunar=asLunar(solar)
  const pillars=[civilLunar.getYearInGanZhiExact(),civilLunar.getMonthInGanZhiExact(),
   rule==='zi'?sunLunar.getDayInGanZhiExact():sunLunar.getDayInGanZhiExact2(),sunLunar.getTimeInGanZhi()]
  const midnightShift=Math.round((Date.UTC(solar[0],solar[1]-1,solar[2])-Date.UTC(beijing[0],beijing[1]-1,beijing[2]))/day)
  const prev=civilLunar.getPrevJieQi(false)
  const first=prev.getSolar()
  const begin=Date.UTC(first.getYear(),first.getMonth()-1,first.getDay(),first.getHour()-8,first.getMinute(),first.getSecond())
  const next=civilLunar.getNextJieQi(false).getSolar()
  const end=Date.UTC(next.getYear(),next.getMonth()-1,next.getDay(),next.getHour()-8,next.getMinute(),next.getSecond())
  const scene=LunarUtil.JIE_QI.indexOf(prev.getName())*3+Math.min(2,Math.max(0,Math.floor((ms-begin)/(5*day))))
  return {scene,begin,end,ms,city:place.city,lon:place.lon,longitude:coord(place.lon),solarDay:date(solar),civilDay:date(beijing),
   solarTime:clock(solar),civil:clock(beijing),lng:Math.round(lng),eot:Math.round(eot),delta:signed(Math.round(offset/1000)),
   difference:Math.round(offset/1000),midnightShift,term:prev.getName(),hour:pillars[3][1]+'时',
   civilLunar:civilLunar.getMonthInChinese()+'月'+civilLunar.getDayInChinese(),
   lunar:sunLunar.getMonthInChinese()+'月'+sunLunar.getDayInChinese(),pillars,rule}
 }
 return {calc,parts,equation,signed,coord}
})()
