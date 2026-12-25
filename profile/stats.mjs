import {box, label, end, mid, cmd, panel, seq, group, enter, line} from './graphics.mjs'
const day=86400000
const iso=ts=>new Date(ts).toISOString().slice(0,10)
const names='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const sum=a=>a.reduce((s,n)=>s+n,0)
export function metrics({asOf,activity,languages}){
  const last=Date.parse(asOf),first=last-364*day
  if(!Number.isFinite(last)||iso(last)!==asOf)throw Error('Invalid calendar date')
  let run=0,record=0,total=0,active=0
  const days=[],months=[]
  for(let n=11;n>=0;n--){
    const d=new Date(Date.UTC(new Date(last).getUTCFullYear(),new Date(last).getUTCMonth()-n,1))
    months.push({label:names[d.getUTCMonth()],key:iso(d).slice(0,7),value:0})
  }
  for(let t=first;t<=last;t+=day){
    const date=iso(t),n=activity[date]??0
    if(!Number.isInteger(n)||n<0)throw Error('Invalid count on '+date)
    total+=n;active+=Number(n>0);run=n?run+1:0;record=Math.max(record,run)
    const m=months.find(m=>m.key===date.slice(0,7))
    if(m)m.value+=n
    days.push({date,n})
  }
  const lang=Object.entries(languages).sort((a,b)=>b[1]-a[1])
  const count=sum(Object.values(languages))
  if(lang.length>5)lang.splice(4,lang.length-4,['Other',sum(lang.slice(4).map(x=>x[1]))])
  return {total,record,days,active,months,lang,count,asOf}
}
const ramp=['a','b','c','d','muted']
export function charts(data,m){
  const {months,lang,count,asOf}=metrics(data)
  const max=Math.max(1,...months.map(o=>o.value)),w=m?520:1000
  let bars=cmd(26,42,'git stats')+label(26,75,'Contributions by month',17,'muted')
  const step=(m?465:445)/12
  months.forEach(({label:name,value},j)=>{
    const x=24+step*j+step/2
    const n=Math.ceil(value/max*12)
    bars+=enter(label(x,272,name,16,'muted',mid)+seq(12,k=>box(x-13,239-k*10,26,7.5,k>=n?'tile':k>=9?'b':'a',1.4, k<n?`opacity="${.52+.04*k}"`:''))+
      (value?label(x,234-n*10,value,16,'fg',mid,600):''),j)
  })
  let languages=cmd(26,42,'ls languages/')+label(26,75,'Primary language per public repo',17,'muted')
  const full=count>100?100:Math.max(0,count), cols=full>25?10:5, side=full>25?17.6:35
  const pieces=lang.flatMap(([_,value],i)=>Array(Math.round(value)).fill(i))
  languages+=seq(full,i=> {
    const color=ramp[pieces[Math.floor(i*count/full)]]
    return enter(box(28+i%cols*side,101+Math.floor(i/cols)*side,side-4,side-4,color,side>20?5:2),i*.45)
  })
  languages+=lang.map(([name,n],i)=>box(230,106+i*35,13,13,ramp[i],2)+label(257,118+i*35,name.length>17?name.slice(0,16)+'…':name,17,'fg')+label(472,118+i*35,n,17,'muted',end,600)).join('')
  return panel(w,m?598:302,'Contributions and primary languages • '+asOf,bars+
    (m?line(24,302,472):box(494,24,1.5,254,'line'))+
    group(languages,m?'transform="translate(0 294)"':'transform="translate(500 0)"'))
}
export function activityGraph(data,m){
  const {days,active,record,total,asOf,count}=metrics(data)
  const w=m?520:1000, ncols=m?2:4,col=(w-40)/ncols
  let body=cmd(26,42,'git log --since=1.year',m?18:20)+label(w-26,42,asOf,17,'muted',end)
  const fields=[[total,'Contributions'],[active,'Active days'],[record,'Best streak (days)'],[count,'Public repos']]
  fields.forEach(([n,title],i)=>{
    const x=20+(i%ncols)*col+col/2,y=107+Math.floor(i/ncols)*97
    body+=enter(label(x,y,n,39,i===0?'a':'fg',mid,700)+label(x,y+29,title,17,'muted',mid),i)
  })
  const offset=new Date(days[0].date).getUTCDay(),columns=Math.ceil((offset+days.length)/7)
  const grid=(w-50)/columns, top=m?299:195,peak=Math.max(...days.map(x=>x.n),1)
  let previous=-4
  days.forEach(({date,n},i)=>{
    const c=Math.floor((offset+i)/7),r=(offset+i)%7,x=26+c*grid
    if(date.endsWith('-01') && c-previous>=(m?7:3)&&c<columns-1){
      body+=label(x,top-15,names[Number(date.slice(5,7))-1],m?15:16,'muted',mid)
      previous=c
    }
    const color=n===0?'line':n===peak?'b':'a'
    const alpha=n && n<peak ? .28+.72*n/peak:1
    const tile=box(x,top+r*grid,grid*.815,grid*.815,color,grid*.15,`opacity="${alpha.toFixed(3)}"`)
    body+=group(tile,`class="tile" style="animation-delay:${(c*.029+r*.012).toFixed(3)}s"`)
  })
  const bottom=Math.round(top+7*grid)+29
  body+=label(26,bottom,'Last 365 days',16,'muted')+label(w-202,bottom,'Less',15,'muted')+
    seq(5,i=>box(w-154+17*i,bottom-12,13,13,i===0?'line':i===4?'b':'a',2,'opacity="'+[1,.4,.6,.8,1][i]+'"'))+label(w-26,bottom,'More',15,'muted',end)
  return panel(w,bottom+26,'Public activity • '+asOf,body,`.tile{animation:paint 12s ease-in-out infinite both}
  @keyframes paint{0%{opacity:.2;transform:translateY(2px)}5%,84%{opacity:1;transform:none}95%,100%{opacity:.2}}`)
}
