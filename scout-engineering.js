// Public work discovery. The search terms describe capabilities, not products,
// companies or individuals. The user's own business context is not a job filter.
const ScoutEngineering=(()=>{
 function intent(input){
  if(!/谁|找|推荐|比较|请教|开发者|工程师|邀请|想请|先约|做过|聊聊|who |talk to|developer|builder|contributors?|find |engineers?/i.test(input)||
    /创始人|教授|研究员|论文|投资人|排除|不要找|现任|位于|只找.{0,7}(?:国|市|省)|\b(?:founder|CEO|CTO|investor|researcher|except|based in|located in|excluding|maintainer)s?\b/i.test(input))return
  const zh=/[\u3400-\u9fff]/.test(input),t=(z,e)=>zh?z:e
  const number=input.match(/(?:找|比较|推荐|请教|邀请|请|对比|给我|需要|想要)?\s*([一两二三四五六七八九\d])(?:个|位|名|人)|\b(one|two|three|four|five|[1-9])\s+(?:people|different|engineers?|developers?|builders?|contributors?|authors?|speakers?|instructors?)/i)
  const count=number?.[1]||number?.[2]?.toLowerCase()
  const words=['','one','two','three','four','five']
  const minimum=Math.max(1,Number(count)||0,words.indexOf(count),'〇一二三四五六七八九'.indexOf(count?.replace('两','二')))
  const base={route:'engineering',role:'developer',minimum,requireGitHub:true,requireX:/\b(?:X|Twitter)\b|推特/i.test(input)}
  const plans=[]
  if(/去(?:除|掉)?背景|抠图|background remov(?:al|er)|remove (?:image )?backgrounds?/i.test(input)&&/本地|离线|用户电脑|浏览器|不上传|设备上|on.device|locally|client.side|in.browser|offline/i.test(input)&&/开源|open.source/i.test(input))
   plans.push({module:'image',supportDesk:/客服|support (?:team|agent|desk)|helpdesk/i.test(input),dimensions:t(['开源图片去背景','本地处理'],['Open-source background removal','On-device processing'])})
  if(/session replay|会话回放|用户行为回放/i.test(input)&&/self.host|私有化|自己部署|自托管|本地部署/i.test(input)&&/errors?|bugs?|前端异常|报错|错误/i.test(input))
   plans.push({module:'replay',dimensions:t(['自托管','会话回放','前端错误排查'],['Self-hosting','Session replay','Frontend errors'])})
  if(/dialog|modal|对话框|弹窗|模态框/i.test(input)&&/focus|焦点/i.test(input)&&/keyboard|键盘|无障碍|a11y|accessible/i.test(input))
   plans.push({module:'dialog',dimensions:t(['无障碍弹窗','焦点管理','键盘交互'],['Accessible dialog','Focus management','Keyboard navigation'])})
  if(plans.length!==1||/必须(?:还|同时)|还要(?:支持|具备)|React|Svelte|Vue\b|python|rust\b|typescript|angular\b|swift|linux|windows|iOS|android|macOS|移动端|纯离线|without (?:dependencies|network)|must also|(?<!\w)only (?:using|with)/i.test(input))return
  return {...base,...plans[0],dimensionKeys:plans[0].dimensions}
 }
 const repoOK=s=>/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_][a-z0-9_.-]{0,86}$/i.test(s)&&!s.includes('..')
 function lead(item,ctx,repos){
  const {author:u,commit:c,repository:r,sha,html_url:url}=item||{}
  const slug=r?.full_name||'',name=c?.author?.name?.trim(),message=c?.message||'',title=message.split('\n')[0].trim()
  if(!repoOK(slug)||!r?.id||r.private||r.fork||!/^[a-f0-9]{40}$/.test(sha)||url!=='https://github.com/'+slug+'/commit/'+sha||
    !u?.id||u.type!=='User'||!name||!ScoutSocial.full(name)||!/^[a-z\d-]{1,39}$/i.test(u.login)||u.html_url!=='https://github.com/'+u.login||
    /bot\b|claude|copilot|codex|dependabot|automation|agent\b/i.test(name+' '+u.login)||/^(?:merge|tests?|docs?|chore|release|revert|remove|bump|ci|build)(?:\b|:)|https?:|@|[<>]|^(?:fix|update) (?:typo|docs?)/i.test(title)||title.length>180||!title)return
  const repo=repos.find(v=>v.id===r.id&&v.full_name===slug)
  const m=ctx.module
  if(m!=='dialog'&&!repo)return
  if(m==='dialog'&&!/dialog|modal/i.test(title)||m==='dialog'&&!/trap|focus|accessib|a11y/i.test(title))return
  if(m==='replay'&&!/error|exception/i.test(title)||m==='replay'&&!/replay|player|recording/i.test(title))return
  if(m==='image'&&!/model|webgpu|inference|remov|segment|onnx|mask/i.test(title))return
  const score=(m==='dialog'?2*Number(/accessible.?dialog|trap|focus restoration|focus manag/i.test(title))+Number(/keyboard|escape/i.test(title)):0)+Number(/accessib|a11y|implement|add |feat|trap/i.test(title))+Number(/focus|error|model/i.test(title))+Number(/keyboard|escape|restore|replay/i.test(message.slice(0,400)))
  return {slug,sha,url,title,name,u,repo,score}
 }
 const weight={tab:2,escape:1,return:2,loop:3,focus:1,key:1}
 function verify(d,data,ctx,zh){
  if(!data||data.url!==d.url||!Array.isArray(data.files))return
  const t=(z,e)=>zh?z:e
  const {slug,title,url,name,u,repo}=d
  const docs=(data.snippets||[]).filter(s=>!/\b(?:not|never|unless|planned|coming soon|no longer)\b/i.test(s))
  const text=docs.join(' ')
  const m=ctx.module
  let selected,features,why,detail
  for(const f of data.files){
   if(!Array.isArray(f.flags)||f.file.includes('..')||!/^[a-z0-9_./-]+$/i.test(f.file))continue
   const has=k=>f.flags.includes(k)
   if(m==='dialog'){
    if(!has('key')||!has('focus')||!has('tab')||!has('loop')&&!has('return')||(!has('dialog')&&!/modal|dialog|focus.?trap/i.test(f.file)))continue
    const raw={loop:t('约束焦点范围','focus containment'),tab:t('Tab 切换','Tab navigation'),escape:t('Esc 关闭','Escape handling'),return:t('原焦点记录或恢复','prior focus handling')}
    features=Object.keys(raw).filter(has)
    detail=features.map(k=>raw[k]).join(t('、',', '))
    why=t('这次提交涉及'+detail+'，可从这段代码了解弹窗的键盘操作。','This change covers '+detail+'. Ask how the dialog handles keyboard-only use.')
   }else if(m==='image'){
    if(!has('cutout')||!has('local')||!/\b(?:in (?:the |your )?browser|locally|on.device|client.side|browser.based)\b/i.test(text)||!/(?:remove|remov(?:er|al)|removing).{0,30}background|background.{0,22}remov/i.test(text))continue
    features=['cutout','local']
    detail=t('在浏览器内处理图片','Local browser processing')
    why=ctx.supportDesk?t('项目支持浏览器内去背景。可以让客服在本机先处理截图，再决定是否上传成品。接入时还要核对模型下载和日志设置。','The tool runs in the browser. Staff could process screenshots locally before uploading a result. Check model downloads and logging before integration.'):t('这次提交涉及浏览器内去背景的实现。接入前可请对方说明模型下载、本机推理和原图的处理方式。','This change concerns in-browser background removal. Ask how model loading, local inference and original images are handled.')
   }else{
    if(!has('replay')||!has('exception')||!/\bself[- ]host/i.test(text)||!/session replay.{0,130}(?:associated|linked|tied|corresponding|related).{0,55}error|error.{0,95}(?:replay|recording) (?:of|for|linked)/i.test(text)||!/\.[jt]sx?$/i.test(f.file))continue
    features=['replay','exception']
    detail=t('错误发生时定位关联会话','Go from an error to its recorded session')
    why=t('项目文档列出自托管方式，错误详情能打开关联会话。可以回看前端报错前的操作，减少让客户重复演示的次数。','The project documents self-hosting and links errors to recorded sessions. Replay the actions before the JavaScript error instead of asking customers to reproduce it live.')
   }
   selected=f;break
  }
  if(!selected)return
  const depth=features.reduce((n,k)=>n+(weight[k]||1),0)
  const proof={url,title:slug,excerpt:title}
  const file={url:'https://github.com/'+slug+'/blob/'+d.sha+'/'+selected.file,title:slug,excerpt:selected.file}
  const records=[file,{url:u.html_url,title:name+' · @'+u.login}]
  if(repo)records.push({url:repo.html_url+'/blob/'+repo.default_branch+'/README.md',title:detail})
  if(m==='image')records.push({url:repo.html_url,title:repo.license.spdx_id})
  const headline='Developer · '+slug
  return {name,url:u.html_url,org:slug,via:'github',jobs:[headline],headline,place:'',text:title+' '+detail,about:title,verifiedFocus:depth,
   engineering:{why,detail,features,slug},changes:{verified:true,proof,records,depth,count:1},
   github:{url:u.html_url,login:u.login,source:url},contribution:file,specs:repo?[{title:t('项目说明','Project documentation'),excerpt:detail,url:records[2].url}]:[]}
 }
 // Reuse only public discovery entries in this tab. Verify the selected
 // changes again for every request. Do not retain commit author emails.
 const recent=new Map()
 function reduceItem(kind,row){
  if(kind==='repositories'){
   const {id,full_name,html_url,fork,archived,private:hidden,default_branch,license,description}=row
   return {id,full_name,html_url,fork,archived,private:hidden,default_branch,license:{spdx_id:license?.spdx_id},description}
  }
  const {author,sha,html_url,repository:r,commit:c}=row
  return {sha,html_url,author:author&&{id:author.id,type:author.type,login:author.login,html_url:author.html_url},
   repository:r&&{id:r.id,full_name:r.full_name,fork:r.fork,private:r.private},
   commit:{author:{name:c?.author?.name},message:c?.message?.slice(0,400)}}
 }
 async function search(o,brief){
  const {ctx}=brief,m=ctx.module
  const run=(kind,q)=>{
   const key=kind+'|'+q,hit=recent.get(key)
   const fresh=hit&&Date.now()-hit.time<180000
   return o.tool('work','GitHub · '+q+(fresh?(o.b.cn?' · 近期检索':' · recent search'):''),async()=>{
   if(fresh)return hit.items
   const r=await o.get('https://api.github.com/search/'+kind+'?'+new URLSearchParams({q,per_page:kind==='repositories'?20:60}),{},9800)
   const data=await r.json()
   const items=(data.items||[]).map(v=>reduceItem(kind,v))
   if(items.length&&!data.incomplete_results){
    if(recent.size>=16)recent.delete(recent.keys().next().value)
    recent.set(key,{items,time:Date.now()})
   }
   return items
  },[])
  }
  const image=m==='image'
  let repos=[],queries=[]
  if(m==='dialog')queries=['"focus trap" "dialog" keyboard "focus restoration" component','"focus trap" "dialog" "Escape" component keyboard']
  else{
   const list=await run('repositories',image?'"background removal" in:name,description stars:>100':'"session replay" "self-hosted" in:readme stars:>100')
   repos=list.filter(r=>r.id&&repoOK(r.full_name)&&r.html_url==='https://github.com/'+r.full_name&&!r.fork&&!r.archived&&!r.private&&['main','master','develop'].includes(r.default_branch)&&
    (image?/^(?:AGPL-3\.0|Apache-2\.0|MIT|GPL-[23]\.0|BSD-[23]-Clause)$/.test(r.license?.spdx_id)&&/browser|client.side|local|on.device/i.test(r.description):
     /session replay/i.test(r.description)&&/error|monitor|reproduc|bugs|observab/i.test(r.description)))
    .sort((a,b)=>Number(/errors?|monitor/i.test(b.description))-Number(/errors?|monitor/i.test(a.description))).slice(0,3)
   queries=repos.map(r=>'repo:'+r.full_name+(image?' model':' "session replay" error'))
  }
  const found=(await Promise.all(queries.map(q=>run('commits',q)))).flat()
  const matches=[...new Map(found.map(p=>lead(p,ctx,repos)).filter(Boolean).map(v=>[v.url,v])).values()].sort((a,b)=>b.score-a.score)
  const top=matches.slice(0,7)
  ctx.changeScan={read:found.length,matched:matches.length,authors:new Set(matches.map(d=>d.u.id)).size,checked:top.length,files:0}
  const checks=await Promise.all(top.map(d=>o.tool('identity',d.slug+' · '+d.sha.slice(0,7),async()=>{
   const res=await o.get(o.api+'/contribution',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug:d.slug,hash:d.sha,ref:d.repo?.default_branch})},10500)
   const row=verify(d,await res.json(),ctx,o.b.cn)
   if(row)ctx.changeScan.files++
   return row?[row]:[]
  },[])))
  const byUser=new Map()
  for(const x of checks.flat().sort((a,b)=>b.verifiedFocus-a.verifiedFocus))if(!byUser.has(x.github.login))byUser.set(x.github.login,x)
  return [...byUser.values()]
 }
 return {intent,search,verify,lead}
})()
