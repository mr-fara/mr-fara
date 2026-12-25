import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {cfg,read} from './graphics.mjs'
import {metrics} from './stats.mjs'
import {fetchSnapshot} from './refresh.mjs'

test('calendar calculations include the last day, skip gaps and handle leap years',()=>{
  const res=metrics({asOf:'2024-03-01',languages:{Python:1},activity:{'2024-02-26':1,'2024-02-28':3,'2024-02-29':1,'2024-03-01':2,'2021-01-01':12}})
  assert.deepEqual([res.total,res.active,res.record,res.days.length],[7,4,3,365])
  assert.deepEqual(res.months.slice(-2).map(r=>r.value),[5,2])
})

test('pagination preserves day counts and includes uncategorized projects',async()=>{
  const saved=read('snapshot.json')
  const entries=metrics(saved).days.map(({date,n})=>({date,contributionCount:n}))
  let calls=0
  const result=await fetchSnapshot('test',async(_,options)=>{
    const {cursor,login}=JSON.parse(options.body).variables
    assert.equal(login,cfg.login)
    assert.equal(cursor,calls===0?null:'more')
    calls++
    const repositories={nodes:[{primaryLanguage:cursor?null:{name:'TypeScript'}}],totalCount:2,pageInfo:{hasNextPage:!cursor,endCursor:'more'}}
    const contributionsCollection={contributionCalendar:{weeks:[{contributionDays:entries}]}}
    return {ok:true,json:async()=>({data:{user:{repositories,contributionsCollection}}})}
  })
  assert.equal(calls,2)
  assert.deepEqual(result.activity,saved.activity)
  assert.deepEqual(result.languages,{TypeScript:1,Unclassified:1})
})

test('failed and incomplete refreshes do not replace cached data',async()=>{
  const before=read('snapshot.json')
  await assert.rejects(fetchSnapshot('test',async()=>({ok:false,status:403})),/HTTP 403/)
  await assert.rejects(fetchSnapshot('test',async()=>({ok:true,json:async()=>({errors:[{message:'denied'}]})})),/denied/)
  const user={contributionsCollection:{contributionCalendar:{weeks:[]}}}
  await assert.rejects(fetchSnapshot('test',async()=>({ok:true,json:async()=>({data:{user}})})),/Incomplete/)
  assert.deepEqual(read('snapshot.json'),before)
})

test('desktop, mobile, email and all six repository links resolve in the README',()=>{
  const root=new URL('../',import.meta.url)
  const file=readFileSync(new URL('README.md',root),'utf8')
  const images=[...file.matchAll(/src(?:set)?="([^"]+\.svg)"/g)]
  assert.equal(images.length,2*(7+cfg.projects.length+Object.values(cfg.contact).filter(Boolean).length))
  for(const [,src] of images){
    const path=new URL(src,root)
    assert.ok(existsSync(path))
    assert.match(readFileSync(path,'utf8'),/prefers-reduced-motion/)
  }
  for(const p of cfg.projects)assert.ok(file.includes('href="https://github.com/'+cfg.login+'/'+p.repo+'"'))
  for(const href of Object.values(cfg.contact))if(href)assert.ok(file.includes(href))
})
