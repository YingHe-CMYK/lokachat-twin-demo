// Repository activity identifies contributors to a project. It does not establish
// an employment relationship, a founder title, or permission to contact someone.
const ScoutGitHub=(()=>{
 const clean=s=>String(s||'').replace(/https?:\/\/\S+|\S+@\S+\.\S+/ig,'').replace(/\s+/g,' ').trim()
 const login=s=>/^[a-z\d][a-z\d-]{0,38}$/i.test(s||'')&&!/(?:^|-)bot$/i.test(s)
 const key=(s,norm)=>norm(s).replace(/\s/g,'')
 const topics=[
  [/模型网关|(?:llm|ai|model) (?:gateway|router)/i,'llm gateway'],
  [/可信执行环境|trusted execution/i,'trusted execution'],
  [/代码补全|code completion/i,'code completion'],
  [/推理部署|model inference/i,'inference'],
  [/音频处理|audio processing/i,'audio'],
  [/降噪|noise reduction/i,'noise reduction'],
  [/播客|podcast/i,'podcast'],
  [/开发集成|\bsdk\b/i,'sdk'],
  [/AI 基础设施|AI infrastructure/i,'AI infrastructure'],
  [/大模型|\bllms?\b/i,'llm'],
  [/自然语言处理|\bnlp\b/i,'nlp'],
  [/机器人|robotics/i,'robotics'],
  [/开发者工具|developer tools/i,'developer tools']
 ]
 function query(ctx,norm){
  const facets=(ctx.dimensions||[]).join(' ')
  const focus=topics.filter(([re])=>re.test(facets)).map(([,term])=>term)
  // Search project concepts, not job titles, personal names or raw pasted text.
  const skip=new Set(norm([ctx.role,ctx.region,ctx.name,'find help need who looking people person developers developer engineer engineers engineering expert experts creator creators contributor contributors maintainers maintainer author authors building built working software project projects tools open source github repo repository senior lead technical best experienced company using for and with the this that'].join(' ')).split(' '))
  const topic=ctx.must||ctx.topic||ctx.query||''
  const words=s=>norm(s).split(' ').filter(w=>w.length>=2&&!skip.has(w))
  const selected=ctx.org?words(ctx.org):focus.length?words(focus.slice(0,2).join(' ')):words(facets.replace(/开源|open[ -]source/ig,''))
  if(!selected.length)selected.push(...words(topic))
  const language=String(topic).match(/\b(?:python|golang|rust|javascript|typescript|java|kotlin|scala|swift|ruby|php)\b/i)?.[0]
  const phrase=[...new Set(selected)].slice(0,4).join(' ')
  return phrase&&language&&!ctx.org&&!phrase.includes(language.toLowerCase())?phrase+' language:'+language:phrase
 }
 function repository(r,brief,norm){
  const owner=r.owner?.login
  if(!login(owner)||!/^[a-z0-9_.-]{1,100}$/i.test(r.name)||/^\.{1,2}$/.test(r.name)||
    r.fork||r.archived||r.disabled||r.private||/^awesome(?:-|$)/i.test(r.name))return
  const slug=owner+'/'+r.name
  if(r.full_name!==slug||r.html_url!=='https://github.com/'+slug)return
  const license=r.license?.spdx_id
  const about=[slug,clean(r.description).slice(0,300),r.language,...(r.topics||[]).slice(0,15),
    license&&license!=='NOASSERTION'?'Open source ('+license+')':''].filter(Boolean).join(' · ')
  const org=brief.ctx.org
  if(org&&![owner,r.name].some(s=>key(s,norm)===key(org,norm)))return
  if(!brief.taskOK(about))return
  return {owner,slug,about,name:r.name,personal:r.owner.type==='User',score:brief.features(about).length}
 }
 function account(profile,org,norm){
  const fromField=String(profile.twitter_username||'').replace(/^@/,'')
  const handles=[/^[a-z0-9_]{1,15}$/i.test(fromField)?'https://x.com/'+fromField:'',String(profile.blog||'').replace(/^http:\/\//i,'https://')]
   .map(s=>ScoutSocial.xAccount(s).toLowerCase()).filter(Boolean)
  if(new Set(handles).size!==1||key(handles[0],norm)===key(org,norm)||/support$|careers$|^team_/i.test(handles[0]))return
  return {url:'https://x.com/'+handles[0],handle:handles[0],method:'github',source:profile.html_url}
 }
 function person(repo,author,p,ctx,norm){
  const name=clean(p.name),bio=clean(p.bio).slice(0,180)
  if(!name||name!==String(p.name||'').trim()||p.id!==author.id||p.type!=='User'||p.login!==author.login||
    p.html_url!=='https://github.com/'+p.login||!ScoutSocial.full(name)||ctx.name&&norm(ctx.name)!==norm(name))return
  const own=repo.personal&&repo.owner===p.login
  const org=ctx.org||(repo.personal?repo.name:repo.owner)
  const maintains=[...bio.matchAll(/\b(?:maintainer (?:of|for)|maintaining|i maintain)\s+@?([\w.-]+(?:\/[\w.-]+)?)/ig)]
    .some(m=>!/\b(?:ex|former|previously|retired|no longer)\b/i.test(bio.slice(Math.max(0,m.index-45),m.index))&&
     key(m[1],norm)===key(m[1].includes('/')?repo.slug:repo.name,norm))
  const role=maintains?'Maintainer':own?'Repository owner · GitHub contributor':'GitHub contributor'
  const occupation=role+' - '+org
  const headline=role+' · '+repo.slug
  const githubEvidence={title:repo.slug+' · GitHub commits',url:'https://github.com/'+repo.slug+'/commits?author='+p.login,
   excerpt:name+' (@'+p.login+') · '+author.contributions+' GitHub contributions to '+repo.slug+'. '+repo.about.slice(repo.slug.length+3,repo.slug.length+170)}
  const githubX=account(p,org,norm)
  return {via:'github',name,org,occupation,headline,jobs:[occupation],place:clean(p.location).slice(0,85),url:p.html_url,
   text:[name,headline,repo.about,bio].join(' '),about:repo.about,githubEvidence,...(repo.record?{workRecord:repo.record}:{}),...(githubX?{githubX}:{})}
 }
 async function search(o,brief){
  const {get,norm,tool}=o,empty={people:[],records:[]}
  const openWork=typeof ScoutWork!=='undefined'&&ScoutWork.allowed(brief.ctx)
  const q=openWork?'work':query(brief.ctx,norm)
  if(!q)return empty
  const deadline=Date.now()+13500
  async function read(path){
   const left=deadline-Date.now()
   if(left<1)throw Error('timeout')
   return (await get('https://api.github.com/'+path,{},Math.min(path.startsWith('search/')?8500:4800,left))).json()
  }
  const repos=openWork?await ScoutWork.repositories(o,brief,repository):await tool('work','GitHub · repositories',async()=>{
   const params=new URLSearchParams({q:q+' archived:false fork:false',per_page:'12'})
   const data=await read('search/repositories?'+params)
   return (data.items||[]).map(r=>repository(r,brief,norm)).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,2)
  },[])
  if(!repos.length)return empty
  const groups=await Promise.all(repos.map(repo=>tool('work','GitHub · '+repo.slug,async()=>{
   const list=repo.cached?repo.cached.people.map(v=>v.contributor):await read('repos/'+repo.slug+'/contributors?per_page=8')
   return list.filter(a=>a.type==='User'&&login(a.login)&&Number.isSafeInteger(a.id)&&a.contributions>0)
    .filter((a,i)=>!openWork||a.contributions>=3&&(a.login===repo.owner||i<2&&a.contributions>=list[0].contributions*.15))
    .map(author=>({author,repo})).sort((a,b)=>Number(b.author.login===repo.owner)-Number(a.author.login===repo.owner))
  },[])))
  // Interleave repositories before taking at most three unique public profiles.
  const selected=new Map()
  for(let i=0;i<8&&selected.size<3;i++)for(const list of groups){
   const item=list[i]
   if(item&&selected.size<3&&!selected.has(item.author.id))selected.set(item.author.id,item)
  }
  const people=await Promise.all([...selected.values()].map(({repo,author})=>tool('work','GitHub · @'+author.login,async()=>{
   const record=repo.cached?.people.find(v=>v.contributor.id===author.id)
   const [profile,commits]=record?[record.profile,record.changes]:await Promise.all([read('users/'+author.login),openWork?read('repos/'+repo.slug+'/commits?author='+author.login+'&per_page=45'):null])
   const x=person(repo,author,profile,brief.ctx,norm)
   if(!x||!openWork)return x
   const contribution=ScoutWork.contribution(commits,repo,author,brief)
   if(!contribution)return null
   return {...x,sourceDate:repo.cached?.asOf,contribution,github:{url:profile.html_url,login:author.login,source:contribution.url}}
  },null)))
  const unique=people.filter(Boolean).filter(p=>people.filter(t=>t&&norm(t.name)===norm(p.name)&&norm(t.org)===norm(p.org)).length===1)
  return {people:unique,records:[]}
 }
 return {search,account}
})()
