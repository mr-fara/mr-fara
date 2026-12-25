import {panel,cmd,cfg,box,seq,group,enter,label,mid,end,sans,line} from './graphics.mjs'

const iconPaths={
  shield:'M12 2 3.5 5v6c0 5 4.4 9.4 8.5 11 4.1-1.6 8.5-6 8.5-11V5z M8 12l3 3 5-6',
  pulse:'M3 5h18v13H3z M9 21h6 M6 12h3l2-4 2 7 2-4h3',
  qr:'M2 2h7v7H2zM15 2h7v7h-7zM2 15h7v7H2zM5.5 5.5h.1m12.9 0h.1M5.5 18.5h.1M13 13h3v3h-3v4m7-7h2v4m-5 4h4v-1',
  bars:'M3 21h18M5 17v-6h3v6zM11 17V6h3v11zM17 17V3h3v14z',
  bag:'M5 7h14l2 14H3z M8 9V6a4 4 0 0 1 8 0v3 M9 13q3 4 6 0',
  web:'M2 4h20v16H2zM2 9h20M6 6.5h.1M9 6.5h.1M9 12l-3 2.5 3 2.5m6 0 3-2.5-3-2.5m-2 0-2 5',
  out:'M6 18 18 6M7 6h11v11',
  Portfolio:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
  Email:'M2 4.5h20v15H2z M2 5l10 8 10-8',
  LinkedIn:'M3 3h18v18H3zM7.2 10v7M7.2 7h.1M11.3 10v7m0-4q.3-3 3-3 2.8 0 2.8 3v4',
  GitHub:'M8 21c-4 1-4-2-6-3M15.8 22v-3.5c0-1-.4-1.8-1-2.2 3.5-.4 6.8-1.8 6.8-7 0-1.4-.6-2.7-1.6-3.6.3-1.1.3-2.3-.2-3.5-1.7-.1-3.1.6-4.4 1.5-2.2-.6-4.6-.6-6.8 0-1.3-.9-2.7-1.6-4.4-1.5-.5 1.2-.5 2.4-.2 3.5a5.3 5.3 0 0 0-1.6 3.6c0 5.2 3.3 6.6 6.8 7-.6.4-1 1.3-1 2.2V22',
  Python:'M11 3H8Q6 3 6 6V9H3Q1 9 1 12V14Q1 16 4 16H6V14Q6 12 9 12H15Q18 12 18 9V6Q18 3 15 3ZM6 8h6M9 6h.1 M18 8h2q3 0 3 3v2q0 3-3 3h-2v2q0 3-3 3H9q-3 0-3-3v-2m6 0h6m-3 2h.1',
  'Node.js':'M12 1.6 21.5 7v10L12 22.4 2.5 17V7z M9 16V8l6 8V8',
  'Next.js':'M22 12a10 10 0 1 0-20 0 10 10 0 1 0 20 0M8 16V8l9 12M16 8v6',
  Flask:'M9 2h6M10 2v7l-7 11q-.6 2 2 2h14q2.6 0 2-2L14 9V2M8 13h8 M11 17h.1m3 2h.1',
  MongoDB:'M12 1c-1 4-6 6-6 11 0 4 3 7 6 9 4-2 6-6 6-9 0-5-4-7-6-11ZM12 9v14',
  PostgreSQL:'M8.8 16c-2 2-5-1-6-6C1 3 4 1 10 3q8-2 11 1c3 4-1 11-3 12q2 1 4 0-1 3-6 3Q11 25 10 19v-5c-3-3-3-8 0-10m6 1q4 6 0 9v5M11 8h.2M16 8h.2M5 19q4 0 5-3',
  MySQL:'M3 6a9 3.5 0 0 0 18 0 9 3.5 0 0 0-18 0v12a9 3.5 0 0 0 18 0V6M3 12a9 3.5 0 0 0 18 0',
  Linux:'M3 4h18v16H3z M7 9l3 3-3 3m6 0h4',
  Git:'M12 1 23 12 12 23 1 12z M8 5l8 8 M12 9v7 M13.3 9a1.3 1.3 0 1 0-2.6 0 1.3 1.3 0 1 0 2.6 0M13.3 16a1.3 1.3 0 1 0-2.6 0 1.3 1.3 0 1 0 2.6 0'
}
export function glyph(name,x,y,size,color='a'){
  let d
  if(name==='TypeScript'||name==='JavaScript')d=box(2,2,20,20,color,2)+label(20.3,19,name==='TypeScript'?'TS':'JS',11.9,'bg',end+' '+sans,800)
  else if(name==='React')d=seq(3,i=>`<ellipse cx="12" cy="12" rx="11" ry="4.2" transform="rotate(${i*60},12,12)" fill="none" stroke="var(--${color})" stroke-width="1.3"/>`)+'<circle cx="12" cy="12" r="2" fill="var(--'+color+')"/>'
  else d=`<path d="${iconPaths[name]}" stroke="var(--${color})" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
  return group(d,`transform="translate(${x} ${y}) scale(${size/24})"`)
}
export function story(m){
  const w=m?520:1000
  let s=cmd(26,42,'git log --graph')+label(w-27,42,'BACKGROUND',16,'muted',end)
  s+=box(34,78,2,(m?75:40)*3,'dim')
  cfg.timeline.forEach(([time,org,what],i)=>{
    const y=85+i*(m?75:40),tint=i===0?'b':'a'
    s+=enter(box(28,y-13,14,14,tint,3,i?'':'class="pulse"')+label(59,y,time,17,tint)+
        label(m?164:185,y,org,m?20:19,'fg',sans,650)+label(m?59:425,m?y+28:y,what,m?18:19,'muted',sans),i+1)
  })
  return panel(w,m?367:237,'Education and experience',s)
}
export function toolkit(m){
  const w=m?520:1000,n=m?3:6,col=(w-42)/n
  let s=cmd(26,43,'ls stack/')+label(w-27,43,'TOOLS',16,'muted',end)
  cfg.stack.forEach((tech,i)=>{
    const y=65+Math.floor(i/n)*101, x=21+(i%n)*col, cx=x+col/2
    s+=enter(box(x+4,y,col-8,92,'tile',9)+
      group(glyph(tech,cx-18,y+13,36,i%3===2?'b':'a'),`class="flip" style="animation-delay:${i*.3}s"`)+
      label(cx,y+76,tech,17,'fg',mid,550),i)
  })
  return panel(w,m?481:281,'Technology stack',s,`.flip{animation:flip 12s infinite;transform-box:fill-box;transform-origin:center}
  @keyframes flip{0%,6%,100%{transform:none}3%{transform:translateY(-2px) scaleX(.15)}}`)
}
export function projectHeading(m){
  const w=m?520:1000
  return panel(w,68,'Selected projects',cmd(26,42,'ls projects/')+label(w-27,42,'06 REPOSITORIES',16,'muted',end))
}
function wrap(text,max) {
  const result=['']
  for(const word of text.split(' ')) {
    if(result.at(-1).length+word.length>=max)result.push(word)
    else result[result.length-1]=(result.at(-1)+' '+word).trim()
  }
  return result
}
export function project(p,i,m){
  const w=m?278:489,h=m?324:196
  const tint=['a','b','b','a','a','b'][i]
  let body=glyph(p.icon,22,22,m?34:30,tint)+glyph('out',w-46,24,22,'muted')+
    label(m?21:66,m?92:46,p.title,m?25:24,'fg',sans,700)
  const lines=m?wrap(p.lines.join(' '),24):p.lines
  body+=lines.map((l,j)=>label(m?21:23,(m?129:88)+j*(m?25:26),l,m?19.5:19,'muted',sans)).join('')
  let x=22
  for(const tag of (m?p.tags.slice(0,1):p.tags)){
    let width=tag.length*(m?12:10)+22
    body+=box(x,h-51,width,31,'tile',6)+label(x+width/2,h-30,tag,m?18:16,tint,mid,600)
    x+=width+9
  }
  let marks=seq(7,k=>box(w-113+k*8,31,5,10,tint,1,`opacity="${.1+k*.09}"`))
  return panel(w,h,p.title,marks+enter(body,i%2))
}
export function contact(name,m){
  const w=m?142:236,h=m?109:66
  return panel(w,h,name,glyph(name,m?54:31,m?16:20,m?34:26,'a')+
    label(m?71:124,m?86:41,name,m?23:20,'fg',mid,600)+(m?'':glyph('out',193,24,18,'muted')))
}
export function footer(m){
  const w=m?520:1000,n=m?45:93
  let p=cmd(26,42,'git push origin main',19)+label(w-27,42,'100%',18,'b',end)
  p+=seq(n,i=>box(26+i*(w-50)/n,62,(w-50)/n-2.3,15,i/n>.8?'b':'a',1.8,`class="load" style="animation-delay:${(i/n*1.65).toFixed(3)}s"`))
  p+=label(26,111,'Everything up-to-date',17,'muted')+label(w-27,111,'@'+cfg.login,17,'muted',end)
  return panel(w,135,'Git terminal animation',p,'.load{animation:fill 9s both infinite}@keyframes fill{0%,100%{opacity:.12}7%,77%{opacity:1}82%{opacity:.12}}')
}
