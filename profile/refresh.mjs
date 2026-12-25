import {writeFileSync,renameSync} from 'node:fs'
import {cfg} from './graphics.mjs'
import {metrics} from './stats.mjs'
import {pathToFileURL} from 'node:url'
const query=`query Profile($login:String!, $cursor:String) {
  user(login:$login){
    contributionsCollection {
      contributionCalendar {
        weeks { contributionDays { date contributionCount } }
      }
    }
    repositories(first:100,after:$cursor,privacy:PUBLIC,ownerAffiliations:[OWNER]){
      nodes{ primaryLanguage {name} }
      totalCount pageInfo { hasNextPage endCursor }
    }
  }
}`
export async function fetchSnapshot(token,request=fetch){
  if(!token)throw Error('GITHUB_TOKEN is required for a refresh. To build offline run node profile/build.mjs')
  const languages=Object.create(null),activity={},seen=new Set()
  let cursor=null,asOf,expected,count=0
  do{
    const r=await request('https://api.github.com/graphql',{
      method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','User-Agent':'mr-fara-profile'},
      body:JSON.stringify({query,variables:{login:cfg.login,cursor}}),signal:AbortSignal.timeout(30000)
    })
    if(!r.ok)throw Error('GitHub HTTP '+r.status)
    const body=await r.json()
    if(body.errors?.length||!body.data?.user)throw Error('GitHub GraphQL request failed. '+(body.errors?.[0]?.message??'User unavailable.'))
    const {contributionsCollection,repositories}=body.data.user
    if(!cursor){
      const entries=contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays)
        .sort((a,b)=>a.date.localeCompare(b.date)).slice(-365)
      if(entries.length!==365)throw Error('Incomplete contribution calendar')
      asOf=entries.at(-1).date
      for(const [i,entry] of entries.entries()){
        if(Date.parse(asOf)-Date.parse(entry.date)!==(364-i)*86400000||!Number.isInteger(entry.contributionCount)||entry.contributionCount<0)throw Error('Invalid contribution calendar')
        if(entry.contributionCount)activity[entry.date]=entry.contributionCount
      }
      expected=repositories.totalCount
    }
    for(const node of repositories.nodes){
      const name=node.primaryLanguage?.name||'Unclassified'
      languages[name]=(languages[name]??0)+1
      count++
    }
    if(!repositories.pageInfo.hasNextPage)break
    cursor=repositories.pageInfo.endCursor
    if(!cursor||seen.has(cursor))throw Error('Invalid repository pagination')
    seen.add(cursor)
  }while(cursor)
  if(!count||count!==expected)throw Error('Incomplete repository list')
  const snapshot={asOf,activity,languages:Object.fromEntries(Object.entries(languages).sort(([a,n],[b,m])=>m-n||a.localeCompare(b)))}
  metrics(snapshot)
  return snapshot
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const snapshot=await fetchSnapshot(process.env.GITHUB_TOKEN)
  const file=new URL('snapshot.json',import.meta.url),tmp=new URL('snapshot.json.tmp',import.meta.url)
  writeFileSync(tmp,JSON.stringify(snapshot,null,2)+'\n')
  renameSync(tmp,file)
}
