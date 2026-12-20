// Cross-project work needs two merged changes with one numeric author ID.
// Count work on matching implementation lines, never popularity, as evidence.
const ScoutPair=(()=>{
 const slug=/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_][a-z0-9_.-]{0,88}$/i
 const lower=s=>String(s||'').toLowerCase()
 const neat=s=>lower(s).replace(/[^\p{L}\d]+/gu,' ').trim()
 const login=/^[a-z0-9][a-z0-9-]{0,38}$/i
 const id=n=>Number.isSafeInteger(n)&&n>0
 const user=u=>u?.type==='User'&&id(u.id)&&typeof u.login==='string'&&login.test(u.login)&&!/(?:^|-)(?:agent|bot|automation)$|dependabot|renovate|copilot/i.test(u.login)&&u.html_url==='https://github.com/'+u.login
 const same=(a,b)=>user(a)&&user(b)&&a.id===b.id&&a.login===b.login
 function plan(input){
  if(!/\b(?:same|identical|matching) (?:code )?(?:changes?|fix|patch|feature|update)\b|相同(?:的)?(?:改动|修改|功能|补丁|变更)|同一(?:个|项|份)?(?:改动|修复|变更|补丁)/i.test(input)||
   !/\b(?:PRs?|pull requests?)\b|合并请求/i.test(input))return null
  const names=input.match(/(?:\b(?:in|to|for|on|across) (?:both )?|在\s*)([\w./-]+)(?:\s+(?:and|&)\s+|\s*(?:、|和|与)\s*)([\w./-]+)/i)
  if(!names)return null
  const projects=[names[1],names[2].replace(/[.]$/,'')]
  const maintainer=/\bmaintainers?\b|维护者|维护人/i.test(input)
  const required=typeof ScoutIntent==='undefined'?input:ScoutIntent.requiredText(input)
  const requireX=/\b(?:X|Twitter)\b|推特/i.test(required)
  const quoted=required.match(/["“]([a-z\d][a-z\d _.-]{1,48})["”]/i)
  const focus=quoted?neat(quoted[1]):''
  // Do not silently discard a third repository, named person, change type,
  // time window, geographic restriction, channel or exclusion.
  const rest=required.replace(names[0],' ').replace(quoted?.[0]||'',' ')
   .replace(/\b(?:who|which|was|is|i|want|can|you|has|their|made|the|did|what|find|finds|me|a|an|person|someone|show|give|identify|please|both|merged|merge|same|identical|matching|changes?|fix|patch|code|feature|update|with|and|for|plus|include|including|link[s]?|to|URLs?|pull|requests?|PRs?|submit(?:s|ted)?|implemented|authored|contributed|developer|maintainer|engineer|contributor|GitHub|original|personal|account|handle|profile|X|Twitter)\b/gi,' ')
   .replace(/(?:我要|我想|帮我|需要|找出|寻找|给我|找到|找|一位|一个|那位|维护者|维护人|开发者|工程师|贡献者|谁|做过|完成|做了|提交|过|合并|请求|相同|同一|个|项目|项|补丁|修改|改动|变更|功能|修复|两个|两条|仓库|的|分别|都|了|附上|给出|以及|链接|本人|个人|账号|推特|和|已|中)/g,'')
   .replace(/[\s，。?？!！.,;；:：、]/g,'')
  const unsupported=!!rest||lower(projects[0])===lower(projects[1])||projects.some(s=>s.includes('..')||!(slug.test(s)||/^[a-z0-9_][a-z0-9_.-]{0,88}$/i.test(s)))
  return {projects,requireX,focus,maintainer,unsupported}
 }
 function repository(input,items){
  const full=input.includes('/')
  const choices=items.filter(r=>r&&id(r.id)&&r.private===false&&!r.archived&&!r.fork&&!r.disabled&&!r.mirror_url&&
   slug.test(r.full_name)&&!r.full_name.includes('..')&&r.full_name===r.owner?.login+'/'+r.name&&r.html_url==='https://github.com/'+r.full_name&&
   lower(full?r.full_name:r.name)===lower(input))
  if(choices.length===1)return choices[0]
  // An unqualified name can point to unrelated projects. Accept the
  // namesake only when it overwhelmingly dominates equally named results.
  const ranked=choices.slice().sort((a,b)=>b.stargazers_count-a.stargazers_count)
  if(!full&&ranked.length>1&&ranked[0].stargazers_count>=Math.max(500,ranked[1].stargazers_count*15))return ranked[0]
 }
 const skip=/\b(?:chore|dependenc(?:y|ies)|bump|deps|lockfile|readme|docs?|document(?:ation)?|translations?|typos?|revert(?:s|ed|ing)?|sponsors?|tests?|examples?|tutorial|release notes|versions?|security|workflow trigger|pull request target)\b/i
 function lead(r,p,goal){
  if(!id(p?.number)||!user(p.user)||p.state!=='closed'||p.draft||p.html_url!==r.html_url+'/pull/'+p.number||p.pull_request?.html_url!==p.html_url||
    !Number.isFinite(Date.parse(p.pull_request.merged_at))||Date.parse(p.pull_request.merged_at)>Date.now()+60000||
    goal.maintainer&&!/^(OWNER|MEMBER)$/.test(p.author_association))return
  const title=neat(p.title)
  if(title.length<15||title.length>150||skip.test(title)||title.split(' ').length<3||goal.focus&&!(' '+title+' ').includes(' '+goal.focus+' '))return
  return {repo:r,n:p.number,url:p.html_url,title,merged:p.pull_request.merged_at,user:p.user,node:p.node_id,updated:p.updated_at,association:p.author_association}
 }
 function detail(l,p,goal){
  // Membership alone does not prove who maintains a repository.
  return p?.merged===true&&p.state==='closed'&&p.number===l.n&&p.html_url===l.url&&p.merged_at===l.merged&&p.base?.repo?.id===l.repo.id&&
   p.base.repo.full_name===l.repo.full_name&&same(p.user,l.user)&&neat(p.title)===l.title&&
   (!goal.maintainer||p.author_association==='OWNER'&&l.repo.owner.id===p.user.id||
    /^(OWNER|MEMBER)$/.test(p.author_association)&&same(p.user,p.merged_by))
 }
 function edits(files){
  const changes=new Map()
  for(const f of files){
   const path=f.filename||''
   if(!/\.(?:py|go|rs|rb|cc|cpp|c|h|hpp|cs|java|swift|sh|lua|tsx?|jsx?|[cm]js|kt|scala|dart|php|toml|ya?ml)$/i.test(path)||
      /(?:^|[\/._-])(?:docs?|examples?|tests?|fixtures?|vendor|benchmarks?|testdata|sample|mocks?|generated|dist|node_modules)(?:[\/._-]|$)|\.min\.|\.d\.ts$/i.test(path)||
      !/^(?:added|modified|renamed)$/.test(f.status)||!(f.additions>0))continue
   for(const line of (f.patch||'').split('\n')){
    if(!/^\+(?!\+\+)\s*\S/.test(line)||/^\+\s*(?:#|\/\/|\/\*|\*|import |from |export \{|return (?:true|false|null|None)\b)/i.test(line))continue
    const code=line.slice(1).replace(/\s+/g,' ').trim()
    if(/^(?:- )?(?:name|description|title|label):/i.test(code)||code.length<13||code.length>250||!/\w{4}/.test(code))continue
    const file=path.split('/').pop(),key=file+'\n'+code
    changes.set(key,{path,tokens:neat(code).split(' ')})
   }
  }
  return changes
 }
 function eligible(a,title){
  const significant=title.split(' ').filter(s=>s.length>=4&&!/^(?:this|that|from|when|with|into|change|update|also|using|uses|support|allow|ensure|enable|remove|files?|only|make)$/.test(s))
  return [...a].filter(([,l])=>significant.some(t=>l.tokens.includes(t)))
 }
 function intersection(a,b,title){
  const shared=[]
  for(const [key,l] of eligible(a,title)){
   const r=b.get(key)
   if(r)shared.push([l.path,r.path])
  }
  return shared
 }
 // Archive only facts about public merges and digests of qualifying lines.
 // The generator supplies SHA-256. No source text or profile payload is saved.
 function archiveEntry(pr,files,profile,hash){
  const repo=pr.base.repo
  const l=lead(repo,{...pr,pull_request:{html_url:pr.html_url,merged_at:pr.merged_at}}, {})
  if(!l||!repository(repo.full_name,[repo])||!same(profile,pr.user)||!detail(l,pr,{})||!pr.node_id||!pr.head?.sha)throw Error('Invalid public PR')
  const usable=files.filter(f=>f.blob_url?.startsWith(repo.html_url+'/blob/'+pr.head.sha+'/'))
  const lines=eligible(edits(usable),l.title).map(([key,l])=>[hash(key),l.path])
  return {node:l.node,url:l.url,repoId:repo.id,title:pr.title,updated:l.updated,merged:l.merged,head:pr.head.sha,
   merge:pr.merge_commit_sha,authorId:pr.user.id,login:pr.user.login,name:profile.name,association:l.association,
   mergedByAuthor:same(pr.user,pr.merged_by),lines}
 }
 function historical(data,pair,goal,profile,meta){
  // Never discover a person from a snapshot. Require fresh search hits
  // including repository, immutable PR and author IDs, title and both dates.
  const date=data?.archivedAt
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!(Date.parse(date)<=Date.now())||!Array.isArray(data.records))return
  const rows=pair.map(l=>data.records.find(x=>x?.node===l.node&&x.url===l.url))
  for(const [i,r] of rows.entries()){
   const l=pair[i],p=meta[i]
   if(!r||!r.node||r.repoId!==l.repo.id||r.authorId!==l.user.id||r.login!==l.user.login||
      r.merged!==l.merged||r.updated!==l.updated||r.association!==l.association||neat(r.title)!==l.title||
      !Number.isFinite(Date.parse(r.updated))||Date.parse(r.updated)>Date.parse(date)+86400000||
      ![r.head,r.merge].every(s=>/^[0-9a-f]{40}$/.test(s))||!Array.isArray(r.lines)||
      !r.lines.every(v=>Array.isArray(v)&&v.length===2&&/^[0-9a-f]{64}$/.test(v[0])&&typeof v[1]==='string'&&v[1])||
      goal.maintainer&&!(r.association==='OWNER'&&l.repo.owner.id===r.authorId||r.mergedByAuthor===true)||
      p&&(!detail(l,p,goal)||p.node_id!==r.node||p.head?.sha!==r.head||p.merge_commit_sha!==r.merge))return
  }
  if(!ScoutSocial.full(rows[0].name||'')||rows[0].name!==rows[1].name||profile&&!same(profile,pair[0].user))return
  const lines=new Map(rows[1].lines)
  const hit=rows[0].lines.find(([hash])=>lines.has(hash))
  if(hit)return {date,name:rows[0].name,title:rows[0].title,shared:[[hit[1],lines.get(hit[0])]]}
 }
 async function search(o,goal,baseData){
  const now=performance.now(),stats={profiles:0,reviewed:0,confirmed:0,baseline:[],phases:{}}
  const scan={repos:[],read:0,matched:0,checked:0,verified:0}
  const ctx={route:'pair',topic:o.b.topic,role:goal.maintainer?'maintainer':'developer',requireGitHub:true,requireX:goal.requireX,
   name:'',org:'',dimensions:[...goal.projects],dimensionKeys:[...goal.projects],minimum:1,preferences:[],excluded:[],
   requirements:['Same change in two merged pull requests',...(goal.focus?[goal.focus]:[])],pairScan:scan}
  const done=(candidates,note='')=>{
   ctx.pairNote=note
   stats.confirmed=candidates.length
   stats.phases.discoverAndVerify=Math.round(performance.now()-now)
   const limited=o.log.some(l=>l.status==='unavailable'||l.status==='limited')
   return baseData(candidates.length?'ok':limited?'offline':'mismatch',{ctx,candidates,stats})
  }
  o.progress(o.log,ctx)
  if(goal.unsupported)return done([],'I could not verify both merged changes with all the extra conditions in this request.')
  let archive
  const transient=new Set()
  const read=(path,lane,label)=>o.tool(lane,label,async()=>{
   const r=await o.get('https://api.github.com/'+path,{redirect:'error'},9600).catch(e=>{
    if(/^(403|429|5\d\d)$/.test(e.message))transient.add(path)
    throw e
   })
   return r.json()
  },null)
  const repos=await Promise.all(goal.projects.map(async name=>{
   const full=name.includes('/')
   const url=full?'repos/'+name:'search/repositories?'+new URLSearchParams({q:name+' in:name fork:false',sort:'stars',per_page:8})
   const data=await read(url,'work','GitHub · '+name)
   return repository(name,full?[data]:data?.items||[])
  }))
  if(!repos.every(Boolean)||repos[0].id===repos[1].id)return done([],'I could not resolve two distinct public repositories. Use owner/repository for any ambiguous name.')
  scan.repos=repos.map(r=>r.full_name)
  const sets=await Promise.all(repos.map(async r=>{
   const data=await read('search/issues?'+new URLSearchParams({q:'repo:'+r.full_name+' is:pr is:merged -author:app/dependabot',sort:'updated',order:'desc',per_page:100}),'work',r.full_name+' · merged pull requests')
   const rows=data?.items||[]
   scan.read+=rows.length
   return rows.map(p=>lead(r,p,goal)).filter(Boolean)
  }))
  const pairs=sets[0].flatMap(a=>sets[1].filter(b=>b.title===a.title&&same(a.user,b.user)).map(b=>[a,b]))
  scan.matched=pairs.length
  stats.profiles=new Set(pairs.map(([a])=>a.user.id)).size
  if(!pairs.length)return done([],'No matching change by the same author was verified among the recent merged pull requests in both projects.')
  const profiles=new Map()
  for(const pair of pairs.slice(0,3)){
   const u=pair[0].user
   if(o.signal.aborted)throw o.signal.reason
   if(!profiles.has(u.id))profiles.set(u.id,read('users/'+u.login,'identity','GitHub · @'+u.login))
   stats.reviewed=profiles.size
   scan.checked++
   const paths=pair.map(l=>'repos/'+l.repo.full_name+'/pulls/'+l.n)
   const meta=await Promise.all(pair.map((l,i)=>read(paths[i],'identity',l.repo.full_name+' #'+l.n)))
   let p=await profiles.get(u.id),shared,archivedAt='',title
   const missing=[]
   if(!p)missing.push('users/'+u.login)
   meta.forEach((m,i)=>{if(!m)missing.push(paths[i])})
   if(!missing.length){
    if(!same(u,p)||!pair.every((l,i)=>detail(l,meta[i],goal)))continue
    const filePaths=paths.map(path=>path+'/files?per_page=100')
    const files=await Promise.all(pair.map((l,i)=>read(filePaths[i],'work',l.repo.full_name+' · changed files')))
    if(files.every(Array.isArray)){
     shared=intersection(edits(files[0]),edits(files[1]),pair[0].title)
     title=meta[0].title
    }else if(files.every(f=>!f))missing.push(...filePaths)
    else continue
   }
   if(missing.length){
    if(!missing.every(path=>transient.has(path)))continue
    archive??=o.tool('work','GitHub · archived patch fingerprints',async()=>{
     const r=await o.get('./scout-pair-archive.json?v=27',{redirect:'error'},2200)
     return r.json()
    },null)
    const cached=historical(await archive,pair,goal,p,meta)
    if(!cached)continue
    p??={...u,name:cached.name}
    shared=cached.shared
    archivedAt=cached.date
    title=cached.title
   }
   if(!shared?.length||!ScoutSocial.full(p.name||''))continue
   const social=ScoutGitHub.account(p,pair[0].repo.owner.login,o.norm)
   if(goal.requireX&&!social)continue
   title=title.replace(/^[^\p{L}\d]+/u,'').trim()
   const pulls=pair.map((l,i)=>({title:l.repo.full_name+' #'+l.n,url:l.url,merged:l.merged.slice(0,10),file:shared[0][i]}))
   const proof=pulls.map(pr=>({title:pr.title,url:pr.url,excerpt:title+' · '+pr.merged}))
   const evidence=[...proof,...pulls.map(pr=>({title:pr.file,url:pr.url+'/files',excerpt:pr.file})),{title:p.name,url:u.html_url}]
   const occupation=(goal.maintainer?'Maintainer':'Contributor')+' · '+goal.projects.join(' & ')
   const branchReason=title+'. The same account authored both merged changes'+(goal.maintainer?' and had merge access in each project':'')+'. The patches share an implementation change.'+(archivedAt?' GitHub search checked both merges. Patch and author records archived '+archivedAt+'.':'')
   const x={name:p.name,org:goal.projects.join(' & '),occupation,headline:occupation,via:'github',kind:'github',url:p.html_url,github:{url:p.html_url,login:u.login,source:pulls[0].url},
    social,proof:proof[0],evidence,branchReason,pair:{title,pulls,archivedAt},changes:{verified:true,count:2,depth:2},confirmed:true,supported:true,outcomeOk:true,productOk:true,
    score:[2,1],missing:[],pref:[],relevant:ctx.dimensions}
   if(archivedAt)scan.archivedAt=archivedAt
   scan.verified++
   return done([x])
  }
  return done([],'Matching titles alone are insufficient. I could not verify the same author, required role and substantive changes in both repositories'+(goal.requireX?' together with a personal X account':'')+'.')
 }
 return {plan,search,archiveEntry}
})()
