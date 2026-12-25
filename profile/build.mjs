import {mkdirSync,writeFileSync} from 'node:fs'
import {cfg,esc,hero,read} from './graphics.mjs'
import {story,toolkit,project,projectHeading,contact,footer} from './cards.mjs'
import {activityGraph,charts,metrics} from './stats.mjs'

const base=new URL('../',import.meta.url)
const data=read('snapshot.json')
const {count,total,active,record,asOf}=metrics(data)
const url='https://github.com/'+cfg.login
const assets=new Map()
const clean=s=>s.replace(/[^a-zA-Z0-9-]+/g,'-').toLowerCase()
function image(id,alt,fn,link='',width=100) {
  const prefix='assets/'+id
  for(const mobile of [false,true]){
    const img=fn(mobile)
    if(img.includes('undefined')||img.includes('NaN')||img.includes('<script'))throw Error('Invalid image '+id)
    assets.set(prefix+(mobile?'-mobile':'')+'.svg',img)
  }
  const element=`<picture><source media="(max-width: 720px)" srcset="./${prefix}-mobile.svg"><img src="./${prefix}.svg" width="${width}%" alt="${esc(alt)}"></picture>`
  return link?`<a href="${esc(link)}">${element}</a>`:element
}
const center=block=>`<p align="center">\n  ${block}\n</p>`
const readme=[
  center(image('hero',cfg.name+' • '+cfg.role+' • '+cfg.availability,hero,cfg.contact.Portfolio)),
  center(image('background',cfg.timeline.map(r=>r.join(' · ')).join('. '),story)),
  center(image('stack',cfg.stack.join(', '),toolkit)),
  center(image('charts','Monthly contributions. Primary language by public repository. '+Object.entries(data.languages).map(([l,n])=>l+' '+n).join(', '),m=>charts(data,m),cfg.contact.GitHub)),
  center(image('year',`${total} contributions, ${active} active days, longest streak of ${record} days over 365 days ending ${asOf}. ${count} public repositories.`,m=>activityGraph(data,m),url+'#js-contribution-activity-description')),
  center(image('projects','Selected projects',projectHeading,cfg.contact.GitHub))
]
for(let i=0;i<cfg.projects.length;i+=2){
  readme.push(center(cfg.projects.slice(i,i+2).map((p,j)=>image('repo-'+clean(p.repo),p.title+' — '+p.lines.join(' ')+' '+p.tags.join(', '),m=>project(p,i+j,m),url+'/'+p.repo,49)).join('\n  ')))
}
const links=Object.entries(cfg.contact).filter(([,href])=>href)
readme.push(center(links.map(([name,href])=>image('link-'+clean(name),name,m=>contact(name,m),href,Math.floor(98/links.length))).join('\n  ')))
readme.push(center(image('footer','End of profile • @'+cfg.login,footer)))
readme.push(`<details>
<summary>Read the text version</summary>

### ${cfg.name}

${cfg.role} · ${cfg.availability}

${cfg.timeline.map(row=>'- '+row.join(' · ')).join('\n')}

**Tools** · ${cfg.stack.join(', ')}

### Selected work

${cfg.projects.map(p=>'- **['+p.title+']('+url+'/'+p.repo+')** — '+p.lines.join(' ')+' *'+p.tags.join(', ')+'*').join('\n')}

${links.map(([key,href])=>'['+key+']('+href+')').join(' · ')}

</details>`)
mkdirSync(new URL('assets/',base),{recursive:true})
for(const [file,content] of assets)writeFileSync(new URL(file,base),content+'\n')
writeFileSync(new URL('README.md',base),readme.join('\n\n')+'\n')
console.log('Built '+assets.size+' SVGs for @'+cfg.login+' using data through '+asOf)
