// Discover package authors from the current brief. The author, repository
// owner and publishing handle must agree. These are related, self-reported
// records, not independent identity verification. Never emit registry email.
const ScoutMakers=(()=>{
 const origin='https://registry.npmjs.org/'
 const account=/^[a-z0-9][a-z0-9-]{0,38}$/i
 const pkg=/^(?:@[a-z0-9][a-z0-9._-]{0,63}\/)?[a-z0-9][a-z0-9._-]{0,125}$/
 const negative=/\b(?:does not|no longer|deprecated|unmaintained|placeholder|coming soon|wrapper for|fork of|mirror of|unofficial|install only|not yet|template for|planned|experimental fork|inspired by)\b/i
 const description=p=>String(p?.description||'').replace(/\s+/g,' ').trim()
 function plan(c){
  if(c.name||c.org||c.region||c.handle||c.requireX||c.route||c.technical||c.foundedYear||c.excluded?.length||
   !c.practitioner&&c.role!=='developer'||!c.dimensionKeys?.length||
   /投资|创始人|技术负责人|教授|论文|公司|亲自实现|代码提交|团队|开源贡献|企业版|操作步骤|怎么操作|维护者|\b(?:founder|ceo|cto|investor|maintainer|company|teams?|employed|conference|merged|commits?|implemented|contributed|how to|how (?:do|can) i)\b/i.test(c.core||''))return
  const terms=[...new Set(c.dimensionKeys.join(' ').toLowerCase().match(/\b[a-z][a-z0-9]{1,25}\b/g)||[])].filter(v=>!['software','apps','application','source','founder','developer','services','product','tool','mobile'].includes(v))
  if(!terms.length||terms.length>6||terms.length===1&&!/(?:插件|库|开源|组件|开发者|装包|\b(?:library|plugin|packages?|npm|sdk|module|open source|developer|engineer)\b)/i.test(c.core||''))return
  if(!/(?:库|包|插件|组件|开发者|生成|解析|处理|转换|识别|压缩|截图|提取|开源|文档|\b(?:library|package|sdk|tools?|code|parsing|extract|generate|convert|render|plugin|npm|open.source|developer|engineer)\b)/i.test(c.core||''))return
  const exact=extra(c)
  return [...new Set([...terms,...exact.map(v=>v[1])])].join(' ')
 }
 // Chinese action words are easy to lose when the object is an acronym.
 function extra(c){
  return [[/解析/,'parser',/\bpars(?:e|es|er|ers|ing)\b/i],[/二维码/,'qr',/\bqr(?:code)?\b/i],[/生成器/,'generator',/\bgenerat(?:e|es|or|ors|ing)\b/i],[/压缩/,'compression',/\bcompress\w*\b/i],[/转码/,'transcoder',/\btranscod\w*\b/i],[/校验|验证器/,'validation',/\bvalidat\w*\b/i],[/解码/,'decoder',/\bdecod\w*\b/i],[/编码器/,'encoder',/\bencod\w*\b/i]].filter(v=>v[0].test(c.core||''))
 }
 function shortlist(rows,brief){
  return rows.map(v=>v.package).filter(p=>{
   if(!pkg.test(p?.name)||!p?.name||!/^[0-9]+\.[0-9]+\.[0-9]+$/.test(p.version)||p.deprecated)return false
   const t=description(p),user=p.publisher?.username
   return t.length>=15&&t.length<=360&&!negative.test(t)&&brief.taskOK(t)&&extra(brief.ctx).every(v=>v[2].test(t))&&account.test(user||'')&&
    p.maintainers?.some(m=>m.username===user)&&owner(p.links?.repository)?.[1].toLowerCase()===user.toLowerCase()
  }).slice(0,5)
 }
 function owner(uri){
  return String(uri||'').replace(/^git\+/,'').replace(/\.git$/,'').match(/^https:\/\/github\.com\/([a-z0-9-]{1,39})\/([a-z0-9][\w.-]{0,120})\/?$/i)
 }
 function verify(p,d,brief){
  if(!shortlist([{package:p}],brief).length||!d||d.name!==p.name||d.version!==p.version||d.deprecated||description(p)!==description(d))return
  const repo=owner(d.repository?.url),user=p.publisher.username
  if(!repo||repo[0].toLowerCase()!==owner(p.links.repository)[0].toLowerCase()||d._npmUser?.name&&d._npmUser.name!==user||
    !d.maintainers?.some(m=>m.name===user))return
  const name=String(d.author?.name||'').normalize('NFC').trim()
  if(!ScoutSocial.full(name)||!/^\p{Lu}[\p{L}.'’-]+(?: \p{Lu}[\p{L}.'’-]+){1,3}$/u.test(name)||/\b(?:Project|Team|Studio|Systems|Contributors|Authors|Community|Software|Foundation|Collective|Support|Solutions|Inc|Documentation|Group|LLC|Labs|Works)\b/i.test(name))return
  const url='https://github.com/'+repo[1]
  const authored=String(d.author?.url||'').replace(/\/$/,'').replace(/^http:/,'https:').toLowerCase()===url.toLowerCase()
  const compact=s=>s.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'')
  if(!authored&&(/github\.com\//i.test(d.author?.url||'')||compact(name)!==compact(user)))return
  const org=d.name,headline='Developer · '+org,text=description(p)
  const proof={title:org+' · npm '+d.version,url:'https://www.npmjs.com/package/'+org+'/v/'+d.version,excerpt:text}
  const records=[{title:'npm · @'+user,url:'https://www.npmjs.com/~'+user},{title:repo[1]+'/'+repo[2],url:repo[0]}]
  return {name,url,org,headline,jobs:[headline],place:'',via:'builder',maker:true,about:text,text,
   builder:{verified:true,proof,records}}
 }
 async function search(o,brief){
  const text=plan(brief.ctx)
  if(!text)return []
  const read=async path=>(await o.get(origin+path,{redirect:'error'},4300)).json()
  const rows=await o.tool('work','npm · '+text,async()=>shortlist((await read('-/v1/search?'+new URLSearchParams({text,size:60}))).objects,brief),[])
  const results=await Promise.all(rows.map(p=>o.tool('identity','npm · '+p.name,async()=>{
   const v=verify(p,await read(p.name.replace('/','%2f')+'/'+p.version),brief)
   return v?[v]:[]
  },[])))
  return results.flat()
 }
 return {plan,shortlist,verify,search}
})()
