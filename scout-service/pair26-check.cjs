'use strict'
// Replay the same request through PeopleScout with no external dependencies.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false})
for(const file of ['scout-pair.js','scout-social.js','scout-github.js','scout-intent.js','scout-linkedin.js','scout-net.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),env,{filename:file})
}
const [S,P,O]=vm.runInContext('[ScoutPair,PeopleScout,OpenScout]',env)
const query='Find the maintainer who made the same change in both Alpha and Beta, with links to both merged pull requests.'
function fixture(){
 const user={id:133,login:'miralane',html_url:'https://github.com/miralane',type:'User'}
 const data={profile:{...user,name:'Mira Lane',twitter_username:'mira_dev'}}
 for(const name of ['alpha','beta']){
  const repo={full_name:'group/'+name,id:name==='alpha'?11:23,private:false,fork:false,name,owner:{id:44,login:'group'},html_url:'https://github.com/group/'+name}
  const number=repo.id+8,url=repo.html_url+'/pull/'+number
  const issue={number,title:'Add session replay detection',user:{...user},state:'closed',author_association:'MEMBER',html_url:url,pull_request:{html_url:url,merged_at:'2024-05-11T10:35:00Z'}}
  const pr={...issue,merged:true,merged_at:issue.pull_request.merged_at,merged_by:{...user},base:{repo}}
  const files=[{filename:'src/detect.py',additions:1,status:'modified',patch:'@@ -2,0 +3,1 @@\n+verify_session_replay(session_id)'}]
  data[name]={repo,issue,pr,files}
 }
 return data
}
let count=0
async function run(change,q=query){
 const data=fixture(),calls=[]
 if(change)change(data)
 const get=async url=>{
  const u=new URL(url),a=u.pathname.split('/'),name=u.searchParams.get('q')?.split(' ')[0].split('/').at(-1).toLowerCase()
  assert.equal(u.origin,'https://api.github.com')
  calls.push(u.pathname)
  let body
  if(u.pathname==='/search/repositories')body={items:[data[name].repo,...data[name].extra||[]]}
  else if(u.pathname==='/search/issues')body={items:[data[name].issue]}
  else if(u.pathname==='/users/miralane')body=data.profile
  else if(a[1]==='repos'&&a[2]==='group'){
   const target=data[a[3]]
   if(a.length===4)body=target.repo
   else{
    assert.equal(a[4],'pulls')
    assert.equal(a[5],String(target.pr.number))
    body=a[6]==='files'?target.files:target.pr
   }
  }else throw Error(url)
  return {json:async()=>body}
 }
 const result=await P.search({b:O.signals(q),log:[],started:performance.now(),signal:new AbortController().signal,norm:O.norm,progress:()=>{},tool:(_lane,_label,fn)=>fn(),get})
 assert.equal(result.ctx.route,'pair',q)
 count++
 return {result,calls}
}
async function reject(reason,change,q){
 const {result}=await run(change,q)
 assert.equal(result.candidates.length,0,reason)
 assert.ok(result.ctx.pairNote,reason)
 assert.equal(result.stats.confirmed,0,reason)
}
async function main(){
 assert.equal(S.plan('Find the maintainer for Alpha.'),null)
 assert.equal(S.plan('Find a maintainer with merged pull requests in Alpha and Beta.'),null)
 assert.equal(S.plan('找在 Alpha 和 Beta 两个项目中做过相同改动的维护者，附上两条已合并的 PR 链接。').unsupported,false)
 const {result}=await run()
 const c=result.candidates[0]
 assert.equal(result.reason,'ok')
 assert.equal(result.ctx.pairScan.read,2)
 assert.equal(c.name,'Mira Lane')
 assert.equal(c.social.url,'https://x.com/mira_dev')
 assert.equal(c.pair.pulls.map(x=>x.url).join(' '),'https://github.com/group/alpha/pull/19 https://github.com/group/beta/pull/31')
 assert.equal(c.pair.pulls[1].file,'src/detect.py')
 assert.equal((await run(null,query.replace('Alpha and Beta','group/alpha and group/beta'))).result.stats.confirmed,1)
 await reject('same title with unrelated implementation',d=>d.beta.files[0].patch='+verify_fresh_nonce(nonce)')
 await reject('shared boilerplate only',d=>{for(const r of [d.alpha,d.beta])r.files[0].patch='+import session_replay\n+log_debug_action(message)'})
 await reject('documentation only',d=>d.alpha.files[0].filename='docs/detect.py')
 await reject('test fixture only',d=>d.beta.files[0].filename='testdata/detect.py')
 await reject('unmerged patch',d=>d.beta.pr.merged=false)
 await reject('membership alone',d=>d.beta.pr.merged_by.id=1023)
 await reject('different authors',d=>d.beta.issue.user.id=1023)
 await reject('spoofed profile',d=>d.profile.id=1023)
 await reject('wrong base repository',d=>d.beta.pr.base.repo=d.alpha.repo)
 await reject('different title',d=>d.alpha.issue.title='Add session timeout setting')
 await reject('ambiguous names',d=>d.alpha.extra=[{...d.alpha.repo,id:99,full_name:'other/alpha',owner:{login:'other'},html_url:'https://github.com/other/alpha'}])
 await reject('required social identity',d=>delete d.profile.twitter_username,query+' Include their X handle.')
 await reject('explicit change must match',null,query.replace('same change','same change "protocol upgrade"'))
 assert.equal((await run(null,query+' Must be located in Tokyo.')).calls.length,0)
 assert.equal((await run(null,query.replace('and Beta','and Alpha'))).calls.length,0)
 console.log('Paired PR replay passed · '+count+' searches')
}
main().catch(e=>{console.error(e);process.exitCode=1})
