// Match a paper's authorship to a public contribution to the project citing it.
// Demo readiness comes from the instructions and examples, not followers.
const ScoutPractice=(()=>{
 const canon=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'')
 const clean=s=>String(s||'').replace(/\\['^"~]/g,'').replace(/[{}]/g,'').replace(/\s+/g,' ').trim()
 const topics=[
  ['说话人分离','speaker diarization',/说话人分离|说话人分段|谁在什么时候说话|speaker diari[sz]ation/i,/\b(?:speaker[ -]?diari[sz]ation|diari[sz]ation of speakers?)\b/i],
  ['语音识别','speech recognition',/语音识别|speech recognition/i,/\bspeech recognition\b/i],
  ['语音分离','speech separation',/语音分离|speech separation/i,/\bspeech separation\b/i],
  ['语音增强','speech enhancement',/语音增强|speech enhancement/i,/\bspeech enhancement\b/i]
 ]
 function adapt(b,input){
  const c=b.ctx,found=topics.filter(t=>t[2].test(input))
  if(c.route||c.org||c.name||c.handle||c.region||c.excluded?.length||found.length!==1||
    !/代码|开源|github|code|open.source/i.test(input)||!/研究|论文|research|paper/i.test(input)||
    !/演示|现场跑|实操|带着大家|demo|hands.on|workshop/i.test(input)||
    /现任|教授|排除|必须|只要|独立|重叠|中文模型|普通话模型|20\d\d|only|currently|exclude|overlapping|professor/i.test(input))return b
  const zh=/[\u3400-\u9fff]/.test(input)
  const subject=found[0][1],query=subject+' research code demo'
  const dimensionKeys=[subject,'paper byline','public code']
  const ctx={...c,role:'researcher',practice:subject,query,minimum:c.minimum||(/两位|二位|2位|\btwo\b/i.test(input)?2:1),
   dimensionKeys,dimensions:zh?[found[0][0],'研究署名','公开代码']:dimensionKeys,
   requireGitHub:true,requireX:!!c.requireX||/推特|\b(?:X|Twitter)\b/i.test(input)}
  return {...b,ctx,query,roleOK:s=>/^Research author/.test(s)}
 }
 function eligible(r){
  return Number.isSafeInteger(r?.id)&&r.id>0&&r.private===false&&!r.disabled&&!r.fork&&!r.archived&&r.owner?.login+'/'+r.name===r.full_name&&
   /^[a-z0-9-]{1,39}\/[a-z0-9_][a-z0-9_.-]{0,80}$/i.test(r.full_name)&&!r.full_name.includes('..')&&
   !/awesome|reading-list|resources|paper-list|courses/i.test(r.name)&&r.html_url==='https://github.com/'+r.full_name&&
   /^[a-z0-9_-]{1,48}$/i.test(r.default_branch)
 }
 function citation(doc,subject){
  const topic=topics.find(t=>t[1]===subject)
  if(!topic||!doc||doc.length>170000||!topic[3].test(doc)||!/citation|cite (?:this|our|the|us)/i.test(doc))return []
  const entries=[]
  for(const block of doc.split(/@(?:article|inproceedings|misc|techreport|conference|incollection)\s*\{/i).slice(1,15)){
   const title=clean(block.match(/(?:^|[,\s])title\s*=\s*["{]+([^\n]+?)["}]+[ \t]*,?[ \t]*(?:\n|$)/i)?.[1])
   const names=block.match(/(?:^|[,\s])author\s*=\s*["{]+([^\n]+?)["}]+[ \t]*,?[ \t]*(?:\n|$)/i)?.[1]
   if(!names||!title||title.length>190||!/^(?:[\p{L}\d])/u.test(title)||!topic[3].test(title)||/error rate|toolkit for .*evaluation|survey of|review of/i.test(title))continue
   const authors=names.split(/\s+and\s+/i).slice(0,20).map(n=>clean(n).split(/,\s*/).reverse().join(' ')).filter(n=>ScoutSocial.full(n))
   if(authors.length)entries.push({title,authors})
  }
  return entries
 }
 function readiness(doc){
  const code=doc.replace(/<!--[^]*?-->/g,' ')
  const wav=/\.wav\b|\.flac\b|\.mp3\b/i.test(code)
  const run=/(?:python(?:3)?\s+[a-z0-9_\-./]+\.py|[a-z0-9_]+\(\s*['"][^'"]+\.wav|(?:^|\n)\s*\S+ [^\n]{0,92}\.wav\b)/i.test(code)
  const embed=/embeddings?|affinity matrix|distance.score|feature vectors?/i.test(code)
  const example=/\bfrom [a-z0-9_.]+ import|\.predict\(|\.fit\(|\.fit_predict\(|\.cluster\(/i.test(code)
  const install=/pip install|uv add|conda install/i.test(code)
  const token=/access token|user token|token=|accept the user conditions|gated model|api key/i.test(code)
  const kind=wav&&run?'audio':embed&&example?'vectors':run?'script':'reference'
  return {kind,install,token,priority:({audio:8,vectors:4,script:3,reference:0})[kind]+Number(install)-Number(token)}
 }
 function join(r,doc,commits,ctx){
  if(!eligible(r))return []
  const citations=citation(doc,ctx.practice),mode=readiness(doc)
  const names=new Map()
  for(const m of commits){
   const a=m.author,title=String(m.commit?.message||'').split('\n')[0].trim()
   if(!a||a.type!=='User'||!Number.isSafeInteger(a.id)||a.id<1||!/^[a-z0-9-]{1,39}$/i.test(a.login)||a.html_url!=='https://github.com/'+a.login||
      !/^[a-f0-9]{40}$/.test(m.sha)||m.html_url!==r.html_url+'/commit/'+m.sha||m.parents?.length!==1||
      !title||title.length>160||/^update [\w./-]+$/i.test(title)||/https?:|@|readme|documentation|version|changelog|^merge|^revert|^bump|^docs?|^ci\b|^test/i.test(title))continue
   const name=clean(m.commit?.author?.name)
   if(!ScoutSocial.full(name)||/bot$|dependabot/i.test(a.login))continue
   const paper=citations.find(v=>v.authors.some(s=>canon(s)===canon(name)))
   if(!paper||names.has(a.login))continue
   const credit=paper.authors.find(s=>canon(s)===canon(name))
   const headline='Research author · '+r.full_name
   const proof={title:paper.title,url:r.html_url,excerpt:paper.title+' · '+credit}
   const records=[{title:r.name+' · README',url:r.html_url+'/blob/'+r.default_branch+'/README.md',excerpt:paper.title},
    {title,excerpt:title,url:m.html_url}]
   names.set(a.login,{name:credit,via:'github',org:r.full_name,place:'',headline,jobs:[headline],text:paper.title+' '+title,about:paper.title,
    url:a.html_url,github:{url:a.html_url,login:a.login,source:m.html_url},practice:{verified:true,proof,records,mode}})
  }
  return [...names.values()]
 }
 function order(rows,c){
  const zh=/[\u3400-\u9fff]/.test(c.core||c.topic),t=(cn,en)=>zh?cn:en
  const sorted=rows.slice().sort((a,b)=>b.practice.mode.priority-a.practice.mode.priority)
  const distinct=[],seen=new Set(),extras=[]
  for(const x of sorted){
   const {mode}=x.practice
   const explanation=mode.kind==='audio'?t('有音频文件输入和运行示例，适合从录音开始演示。','Includes audio-file input and a run example for a live walkthrough.'):
    mode.kind==='vectors'?t('可从特征向量演示聚类，需事先准备音频特征。','The clustering example needs extracted features before the session.'):
    mode.kind==='script'?t('给出了脚本命令，输入数据需要提前准备。','A script is documented. Prepare the inputs in advance.'):
    t('有研究代码，尚未核实完整的录音运行示例。','Research code found. An end-to-end audio example is unconfirmed.')
   x.branchReason=explanation+(mode.token?t('可能需要先开通模型权限。',' Check model access before presenting.'):'')+
    t('依据项目说明，未实跑。中文授课能力待确认。',' Based on documentation, not a test run. Chinese presentation skills are unverified.')
   if(seen.has(x.org))extras.push(x)
   else{distinct.push(x);seen.add(x.org)}
  }
  const out=[...distinct,...extras]
  delete c.branchSummary
  if(out.length>=2)c.branchSummary=out[0].practice.mode.priority>out[1].practice.mode.priority?
    t('建议先联系 '+out[0].name+'。按现场演示的准备量排序，已核对各自研究署名和项目提交。','Start with '+out[0].name+'. Ranked by demo setup. Research credit and repository commits were checked.'):
    t('两人的项目准备条件相近，建议先确认中文分享和可用的演示素材。','Similar setup. Confirm presentation language and demo material first.')
  return out
 }
 async function search(o,{ctx:c}){
  if(!c.practice)return []
  const criteria='"'+c.practice+'" "citation" in:readme fork:false archived:false'
  const repos=await o.tool('work','GitHub · '+c.practice,async()=>{
   const data=await (await o.get('https://api.github.com/search/repositories?'+new URLSearchParams({q:criteria,per_page:100,sort:'stars'}),{},9400)).json()
   return (data.items||[]).filter(eligible)
  },[])
  const topic=topics.find(t=>t[1]===c.practice)
  const list=repos.filter(r=>topic[3].test(r.name+' '+r.description)||/diari[sz]|cluster|eend/i.test(r.name)).slice(0,14)
  const stats=c.practiceScan={projects:repos.length,read:0,checked:0,verified:0}
  const docs=await Promise.all(list.map(r=>o.tool('work',r.full_name+' · README',async()=>{
   const res=await o.get('https://raw.githubusercontent.com/'+r.full_name+'/HEAD/README.md',{redirect:'error'},8500)
   if(res.redirected||Number(res.headers.get('content-length'))>170000)return []
   const doc=await res.text()
   stats.read++
   return citation(doc,c.practice).length?[{r,doc}]:[]
  },[])))
  const picked=docs.flat().sort((a,b)=>readiness(b.doc).priority-readiness(a.doc).priority).slice(0,6)
  const groups=await Promise.all(picked.map(({r,doc})=>o.tool('identity',r.full_name+' · GitHub',async()=>{
   const items=await (await o.get('https://api.github.com/repos/'+r.full_name+'/commits?per_page=30',{},8900)).json()
   stats.checked++
   return join(r,doc,items,c)
  },[])))
  const all=groups.flat()
  const rows=order(all.filter(v=>!all.some(x=>x.github.login!==v.github.login&&canon(x.name)===canon(v.name))),c)
  stats.verified=rows.length
  return rows
 }
 return {adapt,eligible,citation,readiness,join,search,order}
})()
