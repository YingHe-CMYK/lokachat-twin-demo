'use strict'
// Generate fresh, unrelated public-PR fixtures to catch query-specific shortcuts.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const env=vm.createContext({URL,URLSearchParams,performance})
for(const file of ['scout-pair.js','scout-social.js','scout-github.js']){
 vm.runInContext(fs.readFileSync(require.resolve('../'+file),'utf8'),env,{filename:file})
}
const S=vm.runInContext('ScoutPair',env)
const topic='Find the maintainer who made the same change in both Alpha and Beta, with links to both merged pull requests.'
const hash=s=>crypto.createHash('sha256').update(s).digest('hex')
const profile={id:11,login:'miralane',html_url:'https://github.com/miralane',name:'Mira Lane',type:'User'}
const fixture=(name,i)=>{
 const repo={id:i+22,name,full_name:'group/'+name,owner:{id:99,login:'group'},html_url:'https://github.com/group/'+name,private:false}
 const url=repo.html_url+'/pull/'+(i+10),merged_at='2024-05-01T09:40:00Z'
 const issue={number:i+10,title:'Add session replay detection',user:{...profile},node_id:'PR_'+name,state:'closed',author_association:'MEMBER',updated_at:merged_at,html_url:url,pull_request:{html_url:url,merged_at}}
 const pr={...issue,merged:true,merged_at,merged_by:{...profile},base:{repo},head:{sha:'a'.repeat(40)},merge_commit_sha:'b'.repeat(40)}
 const files=[{blob_url:repo.html_url+'/blob/'+pr.head.sha+'/src/check.py',filename:'src/check.py',status:'modified',patch:'+verify_session_replay(session_id)',additions:1}]
 return {issue,repo,pr,files}
}
let count=0
async function run(change=()=>{},request=topic){
 const repos=['alpha','beta'].map(fixture)
 const data={repos,archive:{archivedAt:'2024-05-02',records:repos.map(({pr,files})=>S.archiveEntry(pr,files,profile,hash))},code:403}
 assert.ok(!JSON.stringify(data.archive).includes('verify_session_replay'))
 change(data)
 const get=async url=>{
  if(url.startsWith('./'))return {json:async()=>data.archive}
  const u=new URL(url),q=u.searchParams.get('q')||''
  const row=repos.find(r=>q.toLowerCase().includes(r.repo.name))
  if(u.pathname.startsWith('/search/'))return {json:async()=>({items:[u.pathname.endsWith('issues')?row.issue:row.repo]})}
  if(u.pathname.startsWith('/users/')&&data.profile)return {json:async()=>data.profile}
  if(data.blockFiles&&/\/pulls\/\d+$/.test(u.pathname))return {json:async()=>repos.find(x=>x.pr.number===Number(u.pathname.split('/').at(-1))).pr}
  if(u.pathname.endsWith('/pulls/10')&&data.live)return {json:async()=>repos[0].pr}
  throw Error(String(data.code))
 }
 const log=[]
 count++
 const x=await S.search({b:{topic:request},log,get,signal:{aborted:false},norm:s=>s.toLowerCase(),progress:()=>{},tool:async(lane,name,run,fallback)=>{try{return await run()}catch(e){log.push({name,status:'limited'});return fallback}}},S.plan(request),(reason,d)=>({reason,...d}))
 return x.candidates
}
async function main(){
 const hits=await run()
 assert.equal(hits.length,1)
 assert.equal(hits[0].name,profile.name)
 assert.match(hits[0].branchReason,/archived 2024-05-02/)
 assert.equal(hits[0].pair.pulls[1].file,'src/check.py')
 assert.equal((await run(d=>{d.code=429;d.live=true})).length,1)
 assert.equal((await run(d=>{d.blockFiles=true;d.profile=profile})).length,1)
 assert.equal((await run(undefined,topic+' Include their X handle.')).length,0)
 for(const change of [
  d=>d.code=404,d=>d.repos[0].issue.node_id='other',d=>d.repos[0].issue.updated_at='2025-01-11T09:00:00Z',
  d=>d.repos[0].issue.pull_request.merged_at=null,d=>d.archive.records[1].mergedByAuthor=false,
  d=>d.archive.records[0].lines[0][0]='a'.repeat(64),d=>d.archive.records[0].authorId=71,
  d=>d.archive.records[0].repoId=999,d=>d.archive.records[0].title='Other change',
  d=>d.profile={...profile,id:42},d=>{d.live=true;d.repos[0].pr.head.sha='c'.repeat(40)},
  d=>d.archive.archivedAt='2100-05-25',d=>d.archive.records.pop(),d=>d.archive.records[0].lines=[null]
 ])assert.equal((await run(change)).length,0,String(change))
 console.log('Archive replay passed · '+count+' cases')
}
main().catch(e=>{console.error(e);process.exitCode=1})
