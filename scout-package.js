// Discover packages by the operation and data in the request. No package,
// maintainer, institution or homepage has to be supplied in advance.
const ScoutPackage=(()=>{
 function plan(input){
  if(!/\bpython\b/i.test(input)||!/维护|\bmaintain(?:s|ed|ers?|ing)?\b/i.test(input)||
   !/开源|open[ -]source/i.test(input)||!/库|软件包|\b(?:librar(?:y|ies)|packages?|modules?)\b/i.test(input)||
   /排除|不要|必须|仅限|现任|最近|亲自|修过|至少|独立|邮箱|@|https?:|\b(?:only|based in|already fixed|has fixed|recently|last year|before|after|since|excluding|security|exploit|crypto|email|20\d\d)\b/i.test(input))return
  const cn=/[\u3400-\u9fff]/.test(input)
  const main=input.split(/[?？。.!！]/)[0]
  const en=main.match(/\b(?:library|libraries|package|module)s?\s+(?:maintainers?\s+)?(?:for|that|to|which)\s+(.{4,85})$/i)
  const task=(en?.[1]||main).replace(/,\s*(?:who|which)\s+maintain.*$/i,'')
  const words=task.toLowerCase().replace(/提取|抽取|抓取/g,' extract ').replace(/解析/g,' parse ').replace(/表格/g,' tables ').replace(/图片|图像/g,' images ').replace(/文本|文字/g,' text ').replace(/数据/g,' data ').replace(/转换/g,' convert ')
  const action=words.match(/\b(extract|pars|convert|compress|detect|read|writ|render|validat|generat|analy[sz]|process|clean|decod|encod|split|merg|search|scrap)(?:e|ing|es|s|ed|ion|or)?\b/i)?.[1]
  if(!action||(!en&&!cn))return
  const keys=[...new Set((words.match(/[a-z0-9]{2,32}/g)||[]).filter(t=>!t.startsWith(action)&&!/^(?:for|on|the|and|in|into|of|from|to|as|an|or|by|with|files?|documents?|open|source|python|data|library|package|module)$/.test(t)))]
  if(!keys.length||keys.length>4)return
  const label=words.match(new RegExp('\\b'+action+'[a-z]*\\b','i'))[0]
  const dimensions=['Python',...keys.map(k=>k.length<=4?k.toUpperCase():k),label]
  const query=keys.join(' ')+' language:Python archived:false fork:false'
  return {route:'packageWork',role:'maintainer',query,keys,action,dimensions,dimensionKeys:['python',...keys,action],requireGitHub:true}
 }
 function adapt(b,input){
  const c=b.ctx
  if(c.route||c.name||c.org||c.handle||c.region||c.excluded?.length)return b
  const p=plan(input)
  if(!p)return b
  return {...b,ctx:{...c,...p,minimum:c.minimum||1,requireX:!!c.requireX||/推特|\b(?:Twitter|X)\b/i.test(input)},query:p.query,
   roleOK:s=>/^Maintainer · /.test(s),features:s=>p.dimensions.filter(d=>s.toLowerCase().includes(d.toLowerCase().replace('…',''))),taskOK:s=>!!describe(s,p)}
 }
 function describe(raw,c){
  if(typeof raw!=='string'||raw.length>240000)return
  const text=raw.replace(/<!--[^]*?-->/g,' ').replace(/\x60\x60\x60[^]*?\x60\x60\x60/g,' ').replace(/!?\[([^\]]*)\]\([^)]+\)/g,'$1').replace(/<[^>]+>/g,' ').replace(/[*_\x60|#]/g,' ').replace(/\s+/g,' ')
  if(!/\b(?:pip install|python package|python library|python module|python [23])\b/i.test(text))return
  const tokens=c.keys.map(v=>new RegExp('\\b'+v.replace(/s$/,'')+'s?\\b','i'))
  const action=new RegExp('\\b'+c.action+'[a-z]*\\b','ig')
  for(const m of text.matchAll(action)){
   const window=text.slice(Math.max(0,m.index-135),m.index+149).trim()
   if(tokens.every(t=>t.test(window))&&!/https?:|@|\b(?:not|cannot|unable|unsupported|never|doesn't|alternatives?|roadmap|planning)\b/i.test(window))return window
  }
 }
 function eligible(r){
  // The branch is checked before building raw and documentation URLs.
  return /^(?:main|master|develop|stable|trunk|release)$/.test(r?.default_branch)&&
   ScoutMaintainers.eligible({...r,default_branch:'main'},{lang:'Python'})&&r.has_issues===true
 }
 function verify(r,c,note,commits){
  if(!eligible(r)||!note||!r.id)return
  const owner=r.owner,updates=new Map()
  for(const rec of commits){
   const who=rec.author,name=rec.commit?.author?.name,title=rec.commit?.message?.split('\n')[0]?.trim()
   if(who?.id!==owner.id||who.login!==owner.login||who.type!=='User'||who.html_url!==owner.html_url||
    !name||!ScoutSocial.full(name)||!title||title.length<8||title.length>155||!/^([a-f\d]{40})$/.test(rec.sha)||
    rec.html_url!==r.html_url+'/commit/'+rec.sha||rec.parents?.length!==1||
    /@|https?:|[<>]|\b(?:merge|revert|readme|docs?|documentation|bump|release|version|upgrade|dependencies|typo|changelog|ci)\b/i.test(title))continue
   updates.set(rec.sha,{name,title,url:rec.html_url,excerpt:title})
  }
  // Show changes to the requested operation before generic maintenance.
  const relevance=row=>c.keys.filter(k=>new RegExp('\\b'+k.replace(/s$/,'')+'s?\\b','i').test(row.title)).length+
   Number(new RegExp('\\b'+c.action,'i').test(row.title))
  const rows=[...updates.values()].sort((a,b)=>relevance(b)-relevance(a))
  if(new Set(rows.map(x=>x.title)).size<2||new Set(rows.map(x=>x.name)).size!==1)return
  const org=r.full_name,headline='Maintainer · '+org,issues=r.html_url+'/issues',url=owner.html_url
  const proof={title:org+' · README',url:r.html_url+'/blob/'+r.default_branch+'/README.md',excerpt:note}
  const records=rows.slice(0,3).map(({title,url,excerpt})=>({title,url,excerpt}))
  records.push({url:issues,title:org+' · Issues'})
  return {name:rows[0].name,org,url,headline,jobs:[headline],via:'github',place:'',about:note,text:note+' '+rows.map(v=>v.title).join(' '),
   github:{login:owner.login,url,source:rows[0].url},verifiedFocus:c.dimensions.length,packageWork:true,
   maintenance:{verified:true,proof,records,issues,count:rows.length,license:r.license.spdx_id}}
 }
 async function search(o,{ctx:c}){
  const stats=c.maintenanceScan={read:0,checked:0,commits:0,verified:0}
  const publicDocs=ScoutMaintainer.reader(o,stats,'package')
  const cached=publicDocs.replay(c,(r,note,commits,install)=>describe(install+'. '+note,c)&&verify(r,c,note,commits))
  if(cached.length)return cached
  const api='https://api.github.com/'
  const list=await o.tool('work','GitHub · Python · '+c.keys.join(' '),async()=>{
   const params=new URLSearchParams({q:c.query,per_page:50})
   return (await (await publicDocs.get(api+'search/repositories?'+params,{redirect:'error'},9200)).json()).items||[]
  },[])
  stats.read=list.length
  const pool=list.filter(eligible).sort((a,b)=>Number(b.description?.toLowerCase().includes(c.action)||false)-Number(a.description?.toLowerCase().includes(c.action)||false)).slice(0,4)
  const docs=await Promise.all(pool.map(r=>o.tool('work',r.full_name+' · README',async()=>{
   const body=await ScoutMaintainer.readme({get:publicDocs.get,signal:o.signal},r,stats)
   if(!body)return
   stats.checked++
   const note=describe(body,c)
   if(!note)return
   return {r,note,install:body.match(/\b(?:pip install|python package|python library|python module|python [23])\b/i)?.[0]||''}
  },null)))
  const confirmed=[]
  for(const {r,note,install} of docs.filter(Boolean)){
   if(stats.pausedUntil||confirmed.length>=(c.minimum||1))break
   const row=await o.tool('identity',r.owner.login+' · GitHub',async()=>{
    const commits=await (await publicDocs.get(api+'repos/'+r.full_name+'/commits?author='+r.owner.login+'&per_page=60',{redirect:'error'},8100)).json()
    if(!Array.isArray(commits))return
    stats.commits+=commits.length
    const result=verify(r,c,note,commits)
    if(result){
     const sources=new Set(result.maintenance.records.map(v=>v.url))
     publicDocs.save(r,note,commits.filter(a=>sources.has(a.html_url)),install)
    }
    return result
   },null)
   if(row)confirmed.push(row)
  }
  stats.verified=confirmed.length
  return confirmed
 }
 return {plan,adapt,describe,eligible,verify,search}
})()
