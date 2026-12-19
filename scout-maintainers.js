// Start with a problem and a language. Search the project index, then join
// the owner's public commits with the README and the repository's support channel.
const ScoutMaintainers=(()=>{
 const cn=/[\u3400-\u9fff]/
 function intent(input){
  if(!/维护过|维护者|维护开源|maintain(?:ed|er|ers|ing|s)?\b/i.test(input)||!/开源|open.source/i.test(input)||
   /限定|不要|必须实现|已经解决|独立|现任|在职|位于|最近|至少|创始人|邮箱|@|https?:|exclude|only |based in|has fixed|founder|last month/i.test(input))return
  const lang=input.match(/\b(?:Python|JavaScript|Rust|TypeScript|Java|Swift|Kotlin|Go|Ruby)\b/i)?.[0]
  if(!lang)return
  const speech=/说话人分离|说话人区分|说话人日志|speaker diari[zs]ation/i.test(input)&&/讲话重叠|重叠语音|同时(?:说话|讲话)|overlapping (?:speech|speakers)|simultaneous speakers/i.test(input)
  const quoted=[...input.matchAll(/["“]([a-z][a-z -]{3,36})["”]/gi)].map(v=>v[1].toLowerCase())
  if(!speech&&quoted.length!==2)return
  const [topic,feature]=speech?['speaker diarization','overlap']:quoted
  const terms=speech?['overlap','simultaneous speaker','simultaneous-speaker']:[feature]
  const dimensions=[lang,speech&&cn.test(input)?'说话人分离':topic,speech&&cn.test(input)?'重叠语音':feature]
  const minimum=/两位|二位|\btwo\b/i.test(input)?2:/三位|\bthree\b/i.test(input)?3:1
  return {role:'maintainer',route:'maintenance',minimum,dimensions,dimensionKeys:[lang,topic,feature],lang,subject:topic,feature,terms,speech,
    requireX:/\b(?:X|Twitter)\b|推特/i.test(input),requireGitHub:true}
 }
 const name=/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_][a-z0-9_.-]{0,86}$/i
 function eligible(r,c){
  const u=r?.owner
  return u?.type==='User'&&Number.isSafeInteger(u.id)&&u.id>0&&name.test(r.full_name)&&!r.full_name.includes('..')&&
    r.full_name===u.login+'/'+r.name&&r.html_url==='https://github.com/'+r.full_name&&u.html_url==='https://github.com/'+u.login&&
    r.language?.toLowerCase()===c.lang.toLowerCase()&&r.has_issues===true&&!r.private&&!r.archived&&!r.fork&&!r.disabled&&
    !/awesome|[ -]list|tutorial|examples|course|papers/i.test(r.name)&&
    /^(?:Apache-2\.0|MIT|BSD-[23]-Clause|ISC|MPL-2\.0|(?:A|L)?GPL-[23]\.0(?:-only|-or-later)?)$/.test(r.license?.spdx_id)&&['main','master','develop'].includes(r.default_branch)
 }
 function commit(a,r,c){
  const u=a?.author,person=a?.commit?.author?.name,body=String(a?.commit?.message||'').slice(0,1600),title=body.split('\n')[0]
  if(!person||!ScoutSocial.full(person)||u?.type!=='User'||u.id!==r.owner.id||u.login!==r.owner.login||u.html_url!==r.owner.html_url||
    a.repository?.id!==r.id||a.repository?.full_name!==r.full_name||a.repository.owner?.id!==r.owner.id||
    !/^[a-f0-9]{40}$/.test(a.sha)||a.html_url!==r.html_url+'/commit/'+a.sha||/^(?:merge|revert|docs?|test|build|chore|bump|ci)\b/i.test(title)||
    /https?:|@|[<>]/i.test(title)||title.length>174||title.length<10)return
  const relevant=c.speech?/\b(?:diariz\w*|diaris\w*|speaker (?:assignment|split|label|segmentation)|assign speakers?)\b/i.test(title):title.toLowerCase().includes(c.subject)
  if(relevant)return {person,title,url:a.html_url}
 }
 function verify(r,items,doc,c){
  if(!eligible(r,c)||doc?.url!==r.html_url+'/blob/'+r.default_branch+'/README.md'||!Array.isArray(doc.snippets))return
  const facts=doc.snippets.filter(v=>typeof v==='string'&&v.length<=350&&!/https?:|@/.test(v))
  const negatives=/\b(?:not|cannot|unable|without|unsupported|never|no)\b/i
  const note=facts.sort((a,b)=>Number(negatives.test(a))-Number(negatives.test(b))).find(s=>c.speech?/overlap(?:ping)?[- ](?:aware speaker|speech|speakers?|voices?)|simultaneous[- ]speaker/i.test(s):s.toLowerCase().includes(c.feature))
  if(!note||negatives.test(note)&&!c.speech)return
  const statements=new Map()
  for(const a of items){
   const row=commit(a,r,c)
   if(row&&!statements.has(row.url))statements.set(row.url,row)
  }
  const changes=[...statements.values()]
  if(changes.length<2||new Set(changes.map(d=>d.title)).size<2||new Set(changes.map(d=>d.person)).size!==1)return
  const {person}=changes[0],login=r.owner.login,url=r.owner.html_url,org=r.full_name
  const headline='Maintainer · '+org
  const proof={title:org+' · README',url:doc.url,excerpt:note}
  const records=changes.slice(0,3).map(({title,url})=>({title,url,excerpt:title}))
  const issues=r.html_url+'/issues'
  records.push({url:issues,title:org+' · Issues'})
  return {name:person,url,org,via:'github',place:'',jobs:[headline],headline,about:note,text:note+' '+changes.map(d=>d.title).join(' '),verifiedFocus:c.dimensions.length,
   github:{url,login,source:changes[0].url},maintenance:{verified:true,limitation:negatives.test(note),proof,records,issues,license:r.license.spdx_id,count:changes.length}}
 }
 function description(r,c,raw){
  if(typeof raw!=='string'||raw.length>180000)return
  const terms=c.terms,url=r.html_url+'/blob/'+r.default_branch+'/README.md'
 const text=raw.replace(/<!--[^]*?-->/g,' ').replace(/```[^]*?```/g,' ').replace(/!?\[([^\]]*)\]\([^)]+\)/g,'$1').replace(/<[^>]+>/g,' ')
 const parts=text.split(/\n{2,}|\n(?=\s*[-*#] )|(?<=[.!?])\s+/).map(s=>s.replace(/[*|#_`]/g,'').replace(/\s+/g,' ').replace(/^[ -]+/,'').trim())
 const snippets=parts.filter(v=>v.length>=15&&v.length<=350&&!/https?:|@|[0-9]{9,}|password|token:|secret|credential/i.test(v)&&terms.some(t=>v.toLowerCase().includes(t.toLowerCase()))).slice(0,8)
 return snippets.length?{url,snippets}:null
 }
 async function search(o,{ctx:c}){
  const stats=c.maintenanceScan={read:0,checked:0,commits:0,verified:0}
  const search=async(method,params)=>(await (await o.get('https://api.github.com/search/'+method+'?'+new URLSearchParams(params),{},8800)).json()).items||[]
  const q='"'+c.subject+'" '+c.feature+' language:'+c.lang+' in:readme archived:false fork:false'
  const repos=await o.tool('work','GitHub · '+c.subject,()=>search('repositories',{q,per_page:50,sort:'stars'}),[])
  stats.read=repos.length
  const selected=repos.filter(r=>eligible(r,c)).slice(0,6)
  if(!selected.length)return []
  stats.checked=selected.length
  const qualifier=selected.map(r=>'repo:'+r.full_name).join(' ')
  const query=qualifier+' '+(c.speech?'diarization':'"'+c.subject+'"')
  if(query.length>250)return []
  const [changes,docs]=await Promise.all([
   o.tool('identity','GitHub · contributors',()=>search('commits',{q:query,per_page:100}),[]),
   Promise.all(selected.map(r=>o.tool('work',r.full_name+' · README',async()=>{
    const url='https://raw.githubusercontent.com/'+r.full_name+'/'+r.default_branch+'/README.md'
    const response=await o.get(url,{redirect:'error'},9000)
    if(response.redirected||Number(response.headers.get('content-length'))>180000)return null
    const text=await response.text()
    if(/^\s*[{[]/.test(text))return null
    return description(r,c,text)
   },null)))
  ])
  stats.commits=changes.length
  const people=selected.map((r,i)=>verify(r,changes,docs[i],c)).filter(Boolean)
  stats.verified=people.length
  return people
 }
 return {intent,eligible,commit,verify,description,search}
})()
