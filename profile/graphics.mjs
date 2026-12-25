// SVG drawing primitives and the animated profile title. No scripts in image files.
import { readFileSync } from 'node:fs'
export const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8'))
export const cfg = read('config.json')
const tones = {
  cyan: ['#06131f','#0c1d2d','#203c50','#effaff','#a3bcd1','#3aeaff','#63ffd0','#6b99ff','#b29dff', '#17445d'],
  ember:['#170f10','#251618','#4c2a27','#fff5e6','#d8b8a9','#ff653d','#ffbd70','#fa9986','#dfa8cc','#6b2d20']
}
const bright = {
  cyan: ['#f4fbff','#e8f4fa','#bdd8e4','#092038','#3b586a','#006c92','#007761','#2457ac','#694eb4','#aed5e9'],
  ember:['#fffaf2','#f8ede3','#e9cfc1','#361715','#704438','#bd3511','#9d5100','#b84b3f','#92306c','#edbba5']
}
const palette=process.env.PROFILE_THEME || cfg.palette
if (!Object.hasOwn(tones,palette)) throw Error('Choose cyan or ember')
const keys = ['bg','tile','line','fg','muted','a','b','c','d','dim']
function applyColors(svg){return svg.replace(/var\(--([a-z]+)\)/g,(_,key)=>key==='inv'?_:tones[palette][keys.indexOf(key)])}
const lightRules=tones[palette].map((hex,i)=>['fill','stroke','stop-color'].map(p=>'['+p+'=\"'+hex+'\"]{'+p+':'+bright[palette][i]+'}').join('')).join('')
export const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
export const box=(x,y,w,h,color='tile',r=0,props='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="var(--${color})" ${props}/>`
export const label=(x,y,t,size=18,color='fg',props='',weight=500)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="var(--${color})" ${props}>${esc(t)}</text>`
export const mid='text-anchor="middle"', end='text-anchor="end"', sans='font-family="Arial,Helvetica,sans-serif"'
export const line=(x,y,w)=>box(x,y,w,1.2,'line')
export const group=(content,props='')=>'<g '+props+'>'+content+'</g>'
export const enter=(content,i)=>group(content,`class="in" style="animation-delay:${i*70}ms"`)
export const cmd=(x,y,command,size=21)=>label(x,y,'$',size,'a','',700)+label(x+size,y,command,size,'fg','',650)
export function panel(w,h,title,draw,css=''){
  return applyColors(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">
<title>${esc(title)}</title>
<style>
@media(prefers-color-scheme:light){${lightRules}.face path{opacity:var(--inv)}}
text{font-family:"SFMono-Regular",Consolas,"Liberation Mono",monospace}
text[font-family]{font-family:Arial,Helvetica,sans-serif}
.in{animation:appear .48s both}
@keyframes appear{from{opacity:.14;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}
.pulse{animation:pulse 3s infinite ease-in-out}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.42}}
${css}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
${box(1,1,w-2,h-2,'bg',15,'stroke="var(--line)" stroke-width="2"')}
${draw}
</svg>`)
}
const letters={
  F:[31,16,16,30,16,16,16], A:[14,17,17,31,17,17,17], R:[30,17,17,30,20,18,17],
  N:[17,25,25,21,19,19,17], S:[15,16,16,14,1,1,30], I:[31,4,4,4,4,4,31],
  M:[17,27,21,21,17,17,17], L:[16,16,16,16,16,16,31], ' ':[0,0,0,0,0,0,0]
}
function wordmark(text,x,y,width){
  let col=0, paths=['','','','','','','',''], background='', noise=''
  const count=text.length*6-1-text.split(' ').length*1+1
  for (const ch of text.toUpperCase()) {
    const rows=letters[ch]
    if (!rows) throw Error('Missing pixel glyph for '+ch)
    for(let c=0;c<(ch===' '?5:6)&&col<count;c++,col++){
      rows.forEach((row,r)=>{
        let d=`M${col*10} ${r*10}h8.4v8.4h-8.4z`
        if(c<5 && (row & (16>>c))) paths[Math.floor(8*col/count)]+=d
        else {background+=d; if((col*7+r*r*3+r*7)%13<3) noise+=d}
      })
    }
  }
  return group(`<path d="${background}" fill="var(--dim)" opacity=".27"/><path class="noise" d="${noise}" fill="var(--a)" opacity="0"/>`+
    paths.map((d,i)=>`<path fill="var(--a)" d="${d}" class="reveal" style="animation-delay:${i*88}ms"/>`).join(''),`transform="translate(${x} ${y}) scale(${width/(count*10)})"`)
}
function portrait(x,y,size){
  const grid=read('portrait.json'), rows=grid.length
  const blocks=Array.from({length:12},()=>Array(16).fill(''))
  grid.forEach((row,r)=>[...row].forEach((v,c)=>{
    const k=parseInt(v,16)
    if(k)blocks[Math.floor((r+c)*12/(2*rows))][k]+=`M${c*10} ${r*10}h9v9h-9z`
  }))
  const art=blocks.map((band,i)=>group(band.map((d,j)=>d?`<path style="--inv:${(1-.92*Math.pow(j/15,1.4)).toFixed(3)}" fill="var(--a)" opacity="${(.04+.96*Math.pow(j/15,1.85)).toFixed(3)}" d="${d}"/>`:'').join(''),`class="face" style="animation-delay:${70*i}ms"`)).join('')
  return group(`<path d="M0 54V0H54M586 0H640V54M0 586V640H54M586 640H640V586" stroke="var(--a)" fill="none" stroke-width="5"/>
<path d="M0 320H16M624 320H640M320 0V16" stroke="var(--dim)" stroke-width="4"/><g transform="scale(0.8)">${art}</g>
<rect y="1" width="640" height="3" fill="var(--b)" class="scan" opacity="0"/>`,`transform="translate(${x} ${y}) scale(${size/640})"`)
}
export function hero(small){
  const w=small?520:1000,h=small?478:310
  const size=small?222:254
  let body=`<defs>
<radialGradient id="glow"><stop stop-color="var(--a)" stop-opacity=".14"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></radialGradient>
<pattern id="dust" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="var(--dim)"/></pattern></defs>
<rect x="9" y="9" width="${w-18}" height="${h-18}" fill="url(#dust)" opacity=".55"/>
<ellipse cx="${small?260:184}" cy="${h/2}" rx="${small?252:310}" ry="${h*.7}" fill="url(#glow)"/>`
  body+=portrait(small?149:31,small?26:28,size)
  if(small){
    body+=wordmark(cfg.name,26,279,468)+label(260,368,'@'+cfg.login,20,'a',mid,600)+
      label(260,406,cfg.role,21,'fg',mid+' '+sans,600)+label(260,445,cfg.availability,18,'b',mid)
  }else{
    body+=cmd(330,66,'whoami',21)+label(961,66,'@'+cfg.login,20,'muted',end)+
    wordmark(cfg.name,330,101,634)+label(330,211,cfg.role,26,'fg',sans,600)+
    box(331,246,11,11,'b',2,'class="pulse"')+label(355,257,cfg.availability,19,'b')
  }
  return panel(w,h,cfg.name+' • '+cfg.role,body,`
.face{animation:resolve 10s ease both infinite}
.reveal{animation:assemble 10s ease both infinite}
.noise{animation:static 10s ease infinite}
.scan{animation:pass 5s linear infinite}
@keyframes resolve{0%{opacity:.14;transform:translateY(-10px)}6%,89%{opacity:1;transform:none}95%,100%{opacity:.14;transform:none}}
@keyframes assemble{0%,2%{opacity:.13;transform:translateX(6px)}6%,90%{opacity:1;transform:none}93%,100%{opacity:.13;transform:none}}
@keyframes static{0%,96%,100%{opacity:.46}10%,90%{opacity:0}}
@keyframes pass{0%{opacity:0;transform:translateY(0)}5%,37%{opacity:.7}42%,100%{opacity:0;transform:translateY(632px)}}`)
}

