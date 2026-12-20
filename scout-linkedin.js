// Public index only. No cookies, LinkedIn account access or direct scraping.
const PeopleScout=(()=>{
// Keep email as a work surface when it describes a product, unless a
// separate part of the request asks for the person's address.
function emailRequired(query){
 const explicit=/\b(?:address(?:es)? +for|(?:his|her|their|personal|verified|published|public|work|direct|business|contact) +e-?mails?|e-?mail +address(?:es)?|(?:with|include|find|give|provide|want|need|via|by|reach|contact) +(?:an? |me )?e-?mail)\b|(?:本人|个人|工作|公开|商务|他的|她的|他们的|提供|给我|附上|带上|联系|需要)(?:的)?(?:电子邮件|邮箱)|(?:电子邮件|邮箱)地址/i
 if(!explicit.test(query)){
  query=query.replace(/\b(?:between|across|in|into|from|for|managing|manage|automate|writing|write|draft|send|sync|read|incoming|outgoing|triage|process|classify|filter|parse|search|summarize|sort|compose|organize|translate) +(?:my |your |the )?e-?mails?\b|\be-?mail (?:(?:and|or) (?:calendars?|documents?|chat|files?|text)|clients?|apps?|marketing|automation|tools?|inbox|providers?|campaigns?|security|filtering|processing|triage|management|platform|delivery|software)\b|(?:整理|收发|处理|管理|编写|发送|撰写|回复|归类|同步|自动化|切换|在)(?:我的)?(?:邮箱|电子邮件)|(?:邮箱|电子邮件)(?:客户端|应用|助手|工具|软件|营销|系统|平台|内容|自动化|和文档)/gi,' ')
 }
 return /邮箱|电子邮件|\be-?mail(?:s| addresses)?\b/i.test(query)&&!/不要(?:.*?)(?:邮箱|邮件)|(?:邮箱|邮件).{0,6}(?:不需要|也行|即可|或)|不需要(?:邮箱|邮件)|without (?:an? )?e-?mail|(?:\bor\b|或).{0,15}(?:e-?mail|邮箱)|e-?mail.{0,12}\bor\b/i.test(query)
}
function profileURL(url){
 try{
  if(typeof url!=='string'||/[\s\\]/.test(url)||!/^https:\/\/(?:www\.|[a-z]{2}\.)?linkedin\.com\/in\/[^/?#]+\/?(?:[?#].*)?$/i.test(url))return ''
  const u=new URL(url)
  const slug=decodeURIComponent(u.pathname.match(/^\/in\/([^/]+)\/?$/)?.[1]||'')
  if(!/^[\p{L}\p{N}_.~-]+$/u.test(slug)||!/[\p{L}\p{N}]/u.test(slug))return ''
  return 'https://www.linkedin.com/in/'+encodeURIComponent(slug)
 }catch{return ''}
}
// Only a request for a contact creates a constraint. A person's employer,
// a past experience or the platform a product integrates with may be LinkedIn.
function linkedinRoutes(required){
 const s=required.replace(/https?:\/\/\S+/gi,' ').replace(/领英|\blinkedin\b/gi,' LinkedIn ')
  .replace(/推特|\btwitter\b/gi,' X ').replace(/电子邮件|邮箱|\be-mail\b/gi,' email ')
  .replace(/\s+/g,' ').trim()
 if(!s.includes('LinkedIn'))return []
 const n=s.replace(/\b(?:no(?: need for)?|not(?: using)?|without|(?:don['’]t|do not) (?:need|include|want|require)|optional|exclude|skip) (?:an? |their |personal )*LinkedIn\b/gi,' ')
  .replace(/(?:不需要|不用|不要|无需|不必|排除)(?:附上|提供|给出|找)?\s*LinkedIn/gi,' ')
  .replace(/LinkedIn\s*(?:profiles?|links?|contacts?|账号|主页|链接)?\s*(?:(?:is |are )?(?:not (?:required|needed)|optional)|可选|不强求|不需要|非必需)/gi,' ')
  .replace(/LinkedIn\s*(?:ads?\b|api\b|sales navigator|learning|marketing|advertising|employees?\b|engineers?\b|广告|投放|营销|员工|公司|工作|任职|内容运营)/gi,' ')
 if(!n.includes('LinkedIn'))return []
 const channels=n.replace(/\b(?:their|a|an|public|personal|verified|profiles?|links?|accounts?|handles?|urls?|addresses|address)\b|(?:个人|本人|他的|她的|他们的|公开的?|主页|链接|账号|账户|地址|资料)/gi,' ').replace(/\s+/g,' ')
 const pair=channels.match(/(?:\bLinkedIn\s*(?:or\b|或(?:者)?|\/)\s*(X|email|GitHub)\b|\b(X|email|GitHub)\s*(?:or\b|或(?:者)?|\/)\s*LinkedIn\b)/i)
 if(pair)return ['LinkedIn',({x:'X',email:'Email',github:'GitHub'})[(pair[1]||pair[2]).toLowerCase()]]
 const profile=/LinkedIn\s*(?:profiles?\b|urls?\b|links?\b|contacts?\b|accounts?\b|handles?\b|账号|账户|链接|网址|主页|资料|联系方式)/i
 const request=/\b(?:include|including|with|via|on|through|share|give|provide|need|show|find|supply|require|have|and|plus)\s+(?:(?:us|me|their|his|her|an?|the|public|personal|verified|direct|own|individual|valid|working|to|my)\s+)*LinkedIn\b|['’]s LinkedIn\b|[,，。;；]\s*LinkedIn\s*[.!?。！？]?$/i
 const explicit=/(?:附上?|提供|给出|要有|要带|带上|给我|列出|本人的?|个人的?|他的|她的|需要|通过|联系|可用|有|加|在)\s*LinkedIn/i
 return profile.test(n)||request.test(n)||explicit.test(n)?['LinkedIn']:[]
}
const unmark=v=>v.replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').replace(/^#+\s*/,'').replace(/\*+/g,'').trim()
function parse(x){
 const url=profileURL(x.url)
 if(!url)return null
 const name=unmark(x.title.split(/ [|–—] | - LinkedIn/i)[0]).replace(/, .*/,'').replace(/^[^\p{L}]+/u,'').trim()
 if(!name||name.length>75||!/\p{L}/u.test(name)||/[<>{}@]|linkedin|company page/i.test(name))return null
 const lines=x.lines.slice(x.lines.findIndex(x=>/^Highlights:/.test(x))+1)
 const headline=lines.filter(l=>!l.startsWith('#')&&!/^(Title|URL|Author|Published):|connections|followers/i.test(l)).slice(0,2).map(unmark)
 const jobs=lines.filter(l=>l.startsWith('### ')&&/\(Current\)/i.test(l)).map(l=>unmark(l).replace(/ *\(Current\).*$/i,''))
 const org=jobs[0]?.split(' - ').at(-1)||headline[0]?.match(/(?: at | @\s*)([A-Z][\w.-]*(?: [A-Z][\w.-]*){0,2})/)?.[1]||''
 const stripped=x.text.split(/(?:Total Experience|Experience:|Department:)/i)[0]
 const about=(lines.includes('## About')?lines.slice(lines.indexOf('## About')+1):[]).join(' ').split(/Total Experience|## Experience|Department:|###/i)[0]
 return {url,via:'linkedin',name:name.replace(/\s+\([A-Z]{1,6}\)$/,''),about:unmark(about).slice(0,650),headline:headline[0]?.slice(0,165)||'',place:headline[1]?.slice(0,76)||'',jobs,org,text:stripped.slice(0,850)+' '+jobs.join(' ')+' '+x.text.split('### ').slice(0,2).join(' ').slice(0,2200)}
}

const clean=s=>unmark(String(s||'')).replace(/https?:\/\/\S+|\S+@\S+\.\S+/g,'').replace(/(?:Title|Author|Published|Highlights): ?|N\/A\b|\d{4}-\d\d-\d\dT[\d:.]+Z/g,'').replace(/\s+/g,' ').trim()
const blocked=/(\.|^)(?:teapaw\.org|me\.sh|profileage\.com|realalpha\.app|linkedin\.com|rocketreach\.co|zoominfo\.com|contactout\.com|theorg\.com|facebook\.com|signalhire\.com|apollo\.io|leadiq\.com|crunchbase\.com|exa\.ai|wiza\.co|linkedin\.cn|pinterest\.com|lusha\.com|clay\.com|pitchbook\.com|lead411\.com|village\.ai|aeroleads\.com|adapt\.io|instagram\.com|x\.com|twitter\.com|theirstack\.com|leadmagic\.io|datanyze\.com|theirstack\.com|thevc\.kr|leadIQ\.com|peopledata\.com|theorg\.com|contactout\.com|saleshandy\.com|leadnear\.com|owler\.com|tracxn\.com|wellfound\.com|cbinsights\.com|growjo\.com|hunter\.io|thecompanycheck\.com|peoplesearch\.com|prospectoo\.com|companiesmarketcap\.com|seamless\.ai|leadgibbon\.com|contactanyone\.com|ontonym\.com)$/i
const stale=/\b(?:was the|used to be|formerly|former|ex|previously|no longer|retired|stepped down|resigned|has left|departed)\b.{0,38}(?:ceo|cto|chief|president|head of|executive)|\b(?:shut down|ceased operations|company closed|discontinued operations|closed its doors|stepping down as)\b/i
const action=/\b(?:created|co[- ]?created|led|leads|shipped|invested|backed|architected|pioneered|authored|developed|launched|designed|built|maintain(?:er|s)|introduced|wrote|published|grew|implemented|engineered|deployed|runs|building)\b|主导|创建|开发|投资了/i
async function pool(list,size,fn){
 const out=[],queue=list.entries()
 await Promise.all(Array.from({length:Math.min(list.length,size)},async()=>{for(const [i,item] of queue)out[i]=await fn(item,i)}))
 return out
}
// A publication identifier is a lead. Follow the scholar's own public links
// only after the name and ORCID returned by the registry both agree.
async function authorLinks(o,x){
 const id=x.url.match(/^https:\/\/orcid\.org\/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])$/)?.[1]
 if(!id)return
 await o.tool('contact','ORCID · public profile',async()=>{
  const r=await o.get('https://pub.orcid.org/v3.0/'+id+'/person',{headers:{Accept:'application/json'}},4700)
  const v=await r.json(),n=v.name
  if(v.path!=='/'+id+'/person'||!n||!n['given-names']?.value||!n['family-name']?.value||
   o.norm(n['given-names'].value+' '+n['family-name'].value)!==o.norm(x.name))return []
  const links=(v['researcher-urls']?.['researcher-url']||[]).filter(link=>link.visibility==='PUBLIC'&&
   link.source?.['source-orcid']?.path===id).map(link=>o.valid(link.url?.value)).filter(Boolean)
  const one=items=>new Set(items).size===1?items[0]:''
  const li=one(links.map(profileURL).filter(Boolean))
  const handle=one(links.map(s=>ScoutSocial.xAccount(s)).filter(Boolean))
  const gh=one(links.filter(s=>/^https:\/\/github\.com\/[a-z0-9-]{1,39}\/?$/i.test(s)))
  if(li&&!x.li)x.li=li
  if(gh&&!x.github)x.github={url:gh,login:new URL(gh).pathname.split('/')[1],source:x.url}
  if(handle&&!x.social&&!x.accountConflict)x.social={handle,url:'https://x.com/'+handle,method:'orcid',source:x.url}
  if(li||handle||gh)x.evidence.push({title:x.name+' · ORCID',url:x.url})
  return [li,handle,gh].filter(Boolean)
 },[])
}
// An ORCID, rather than a shared name, joins a publication to a public
// person item. Reject ambiguous joins, retired identifiers and name conflicts.
async function authorIdentity(o,x){
 const id=x.url.match(/^https:\/\/orcid\.org\/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])$/)?.[1]
 if(!id||x.social||x.li||x.github||x.accountConflict)return
 const read=async args=>(await o.get('https://www.wikidata.org/w/api.php?'+new URLSearchParams({...args,origin:'*',format:'json'}),{},4200)).json()
 await o.tool('contact','ORCID ↔ Wikidata',async()=>{
  const data=await read({action:'query',list:'search',srnamespace:0,srlimit:3,srprop:'',srsearch:'haswbstatement:P496='+id})
  const items=(data.query?.search||[]).map(v=>v.title).filter(v=>/^Q[1-9]\d+$/.test(v))
  if(items.length!==1)return []
  const q=items[0]
  const item=(await read({action:'wbgetentities',ids:q,props:'labels|claims|aliases',languages:'en'})).entities?.[q]
  if(!item||item.id!==q)return []
  const values=k=>[...new Set((item.claims?.[k]||[]).filter(v=>v.rank!=='deprecated'&&!v.qualifiers?.P582).map(v=>v.mainsnak?.datavalue?.value).filter(Boolean))]
  const ids=values('P496')
  if(!values('P31').some(v=>v.id==='Q5')||values('P570').length||ids.length!==1||ids[0]!==id)return []
  const match=n=>o.norm(n).replace(/ [a-z] /g,' ')
  if(![item.labels?.en,...item.aliases?.en||[]].some(n=>n?.value&&match(n.value)===match(x.name)))return []
  const source='https://www.wikidata.org/wiki/'+q
  const handles=values('P2002'),github=values('P2037'),sites=values('P856')
  if(handles.length===1&&/^[a-z\d_]{1,15}$/i.test(handles[0])&&ScoutSocial.xAccount('https://x.com/'+handles[0]))x.social={url:'https://x.com/'+handles[0],handle:handles[0],source:source+'#P2002',method:'wikidata'}
  if(github.length===1&&/^[a-z\d][a-z\d-]{0,38}$/i.test(github[0]))x.github={url:'https://github.com/'+github[0],login:github[0],source:source+'#P2037'}
  if(sites.length===1&&o.valid(sites[0]))x.homepage={url:o.valid(sites[0]),source:source+'#P856'}
  if(!x.social&&!x.github&&!x.homepage)return []
  x.evidence.push({title:x.name+' · ORCID ↔ Wikidata',url:source+'#P496'})
  return [q]
 },[])
}
async function search(o){
 const {b,signal,progress,log,exa,decide,norm,terms,host,root,started,publications}=o
 const input=b.topic,ms=()=>Math.round(performance.now()-started)
 const baseData=(reason,extra={})=>({mode:'people',b,reason,ctx:{},candidates:[],stats:{profiles:0,reviewed:0,confirmed:0,baseline:[]},log,evidence:[],ms:ms(),...extra})
 if(b.verify||b.letter)return baseData('invitation')
 const request=ScoutIntent.focus?.(input)||input
 const profession=typeof ScoutProfession!=='undefined'&&ScoutProfession.plan(request)
 const question=!profession&&ScoutIntent.businessQuestion?.(input)
 if(question)return baseData('clarify',{clarify:question})
 // A selected operating task takes precedence over the broad marketplace
 // default. Explicit requests about exchange operators retain their route.
 const explicitTask=typeof ScoutProductFit!=='undefined'&&ScoutProductFit.plan(request)
 const selectedTask=explicitTask?.obligations||input.includes(' · ')&&explicitTask?.goals?.some(g=>g.label==='marketplace')
 let operator=!selectedTask&&typeof ScoutExchange!=='undefined'&&ScoutExchange.plan(input)
 if(!profession&&!explicitTask&&!operator&&typeof ScoutExchange!=='undefined'&&typeof ScoutMarketGoal!=='undefined'){
  const interpretation=await ScoutMarketGoal.interpret(o,input)
  if(interpretation)operator=ScoutExchange.plan(input,interpretation)
 }
 if(operator)return ScoutExchange.search(o,operator,baseData)
 const joint=typeof ScoutPair!=='undefined'&&ScoutPair.plan(request)
 if(joint)return ScoutPair.search(o,joint,baseData)
 const scoped=typeof ScoutChanges!=='undefined'&&ScoutChanges.plan(request)
 const inferred=ScoutIntent.infer(request),specific=scoped||ScoutIntent.route?.(request)
 if(!profession&&inferred.clarify&&(!specific||inferred.clarify.identity)||!input)return baseData('clarify',{clarify:inferred.clarify})
 const profiles='Individual professional profiles with the requested responsibilities and specific work. Exclude job openings, unrelated industries and company accounts.'
 // Use one targeted people query. A raw-text baseline consumed a verification
 // slot, sent unnecessary context and could promote people from excluded terms.
 const onePass={pages:[],ms:0}
 const profileHint=typeof ScoutX==='undefined'?{}:ScoutX.intent(request)
 const explicitWork=typeof ScoutLandscape!=='undefined'&&ScoutLandscape.plan({},inferred.required)?.mode==='creator'&&/创作者|设计师|插画师|\b(?:designer|illustrator|artist)\b/i.test(inferred.required)
 const plan=profession||specific||explicitTask||explicitWork||typeof ScoutGuests!=='undefined'&&ScoutGuests.plan(request)?.interview||profileHint.requireX&&(profileHint.name||profileHint.handle)&&!inferred.inferRole?{}:await decide('plan','criteria',{topic:request})
 let portrait=ScoutIntent.portrait(request,plan,norm,terms)
 if(!profession&&!specific&&typeof ScoutTopics!=='undefined')portrait=await ScoutTopics.adapt(o,portrait,request)
 const salesTargets=!specific&&typeof ScoutPurpose!=='undefined'&&ScoutPurpose.sales(inferred.required)
 let brief
 if(profession)brief=ScoutProfession.brief(profession,request,portrait)
 else if(salesTargets)brief=ScoutPurpose.adapt(portrait,salesTargets)
 else {
  const initial=scoped?ScoutChanges.brief(scoped,portrait,request,norm):portrait
  const focused=scoped||typeof ScoutProductFit==='undefined'?initial:ScoutProductFit.adapt(initial,request)
  const adapted=scoped||focused.ctx.productNeed||typeof ScoutDiscovery==='undefined'?focused:await ScoutDiscovery.adapt(o,focused,request)
  const joined=typeof ScoutGuests==='undefined'?adapted:ScoutGuests.adapt(adapted,inferred.required)
  const refined=typeof ScoutScope==='undefined'?joined:ScoutScope.adapt(joined,inferred.required)
  brief=typeof ScoutBranches==='undefined'?refined:ScoutBranches.adapt(refined,inferred.required)
  if(typeof ScoutFieldStudy!=='undefined')brief=ScoutFieldStudy.adapt(brief,inferred.required,b.cn)
  if(typeof ScoutAssistive!=='undefined')brief=ScoutAssistive.adapt(brief,inferred.required)
  if(typeof ScoutPractice!=='undefined')brief=ScoutPractice.adapt(brief,inferred.required)
  if(typeof ScoutPackage!=='undefined')brief=ScoutPackage.adapt(brief,inferred.required)
 }
 const {ctx,features,taskOK,roleOK,placeOK,has,query}=brief
 if(typeof ScoutDemoPost!=='undefined'&&ScoutDemoPost.required(inferred.required)){ctx.requireX=true;ctx.requireDemoPost=true}
 if(!ctx.requireDemoPost&&ctx.requireX&&typeof ScoutDemoPost!=='undefined'&&ScoutDemoPost.required(input)){
  ctx.preferOriginal=true
  if(/最近|近期|\brecent(?:ly)?\b/i.test(input))ctx.preferredSince=new Date(Date.now()-30*86400000).toISOString().slice(0,10)
 }
 ctx.staff=!!ctx.org&&/\bemployees?\b|\bcurrently working at\b|现任员工|在职员工|目前在职/i.test(inferred.required)&&!/\b(?:former|past|previous)\b|离职|前员工/i.test(inferred.required)
 const requiresMail=emailRequired(inferred.required)
 const requiresRoute=/\bpitch my (?:idea|company|business) to\b|能联系到|能联络到|可以直接联系|能找到本人的|联系方式|公开渠道|如何联系|怎么联系|联系渠道|联系入口|合作的入口|约.{0,4}聊.{0,6}公开渠道|(?:工作)?联络方式|(?:public )?way to reach|提问入口|公开提问|how can I reach|\b(?:contact details?|i can contact|who (?:could|can|should) i contact|can get in touch|how (?:can|do) I (?:reach|contact)|where can I ask|contact route|way to (?:reach|contact))\b/i.test(inferred.required)
 if(requiresMail||requiresRoute)ctx.contactNeed=requiresMail?'email':'route'
 const routes=linkedinRoutes(inferred.required)
 if(routes.length){
  ctx.contactNeed='linkedin'
  ctx.linkedinRoutes=routes
  if(routes.includes('X')&&!ctx.handle&&!ctx.requireDemoPost)ctx.requireX=false
  if(routes.includes('GitHub'))ctx.requireGitHub=false
 }
 const since=typeof ScoutPosts!=='undefined'&&ScoutPosts.period(inferred.required)
 if(since)ctx.since=since
 if(typeof ScoutPosts!=='undefined'&&ScoutPosts.requested?.(inferred.required)&&!ctx.requireDemoPost){
  ctx.requireOriginalPost=true
  ctx.requireX=true
 }
 const phases={},mark=key=>{phases[key]=ms()-Object.values(phases).reduce((a,b)=>a+b,0)}
 mark('interpret')
 const {role,org,region,name,topic,must}=ctx
 const dimensions=ctx.dimensionKeys??ctx.dimensions??[]
 const exactRole=!!org&&!/developer|maintainer|founder/.test(role)&&!/几位|所有|多人|一批|多位|高管|团队成员|executives|researchers|employees|scientists|founders|members|list all/i.test(input)
 const employerKey=s=>norm(s).replace(/ (?:llc|ltd|gmbh|inc|corp|limited|plc|co|com)$/,'').replace(/\s/g,'')
 const same=(a,b)=>!!a&&!!b&&employerKey(a)===employerKey(b)
 const domainOK=s=>!!s.url&&!blocked.test(host(s.url))&&!ScoutSocial.mirror(s.url)&&!/(?:email.{0,12}phone|phone.{0,12}email|email address|contact info|email finder|phone number|email and contact)/i.test(s.title)
 const target=(ctx.requireDemoPost&&ctx.topic&&!/[@<>]|https?:/.test(ctx.topic)?[ctx.topic,query].filter(Boolean).join(' '):ctx.practitioner?['product creators engineers founders',...dimensions].join(' '):query||request).slice(0,144)
 progress(log,ctx)
 const open=!ctx.route
 const neighbours=open&&typeof ScoutSimilarity!=='undefined'&&typeof ScoutProducts!=='undefined'&&ScoutSimilarity.need(request,ctx)?
  o.tool('work','Related founding teams',()=>ScoutSimilarity.search(o,brief,request),[]):Promise.resolve([])
 const socialFocus=[...new Set([ctx.region,...dimensions,ctx.role].filter(Boolean))].join(' ')||target
 const dateFilter=since||ctx.preferredSince
 const socialQuery=dateFilter||ctx.requireDemoPost||ctx.requireOriginalPost||ctx.preferOriginal?'site:x.com inurl:status '+socialFocus+(dateFilter?' after:'+dateFilter:''):'site:x.com '+target+' bio'
 const posts=open&&ctx.requireX?exa('x',socialQuery,'Find original posts by individuals about the requested work, including status URLs, names and project details. Exclude company profiles and reposts.'):[]
 const primaryWork=open?exa('work',target+(profession?' official leadership team bio':ctx.salesTargets?' first customers sales interview':' projects interviews case study'),'Find official team pages and reports that credit individuals with doing this work. Include the exact sentences with names, roles, actions, organizations and linked personal profiles. Exclude job ads and directories.'):[]
 const [baseline,focused,web,social,works,catalog,github,wiki,authors,partners,products,profilesX,ventures,historical,recorded,firms,apps,interviews,manuals,makers,capital,guests,encyclopedia,landscape,branches,studies,accessible,practical,,workFirst,rounds,caseRecords,leads]=await Promise.all([
  onePass,open?exa('people',(org?'site:linkedin.com/in/ ':'category:people ')+target,profiles):[],
  primaryWork,
  posts,
  b.academic&&typeof ScoutPapers==='undefined'?publications({...ctx,topic:must||topic}):null,
  !open||ctx.foundedYear?[]:Promise.all([
   typeof ScoutCatalog==='undefined'?[]:ScoutCatalog.search(o,brief),
   typeof ScoutWorkLibrary==='undefined'?[]:ScoutWorkLibrary.search(o,brief)
  ]).then(groups=>groups.flat()),
  open&&typeof ScoutGitHub!=='undefined'&&(/developer|maintainer/.test(role)||typeof ScoutWork!=='undefined'&&ScoutWork.allowed(ctx))?ScoutGitHub.search(o,brief):null,
  open&&!ctx.foundedYear&&typeof ScoutWiki!=='undefined'&&org?ScoutWiki.search(o,brief):[],
  open&&!ctx.fieldStudy&&!ctx.practice&&typeof ScoutPapers!=='undefined'&&(b.academic||role==='researcher')?ScoutPapers.search(o,brief):[],
  open&&typeof ScoutPortfolio!=='undefined'?ScoutPortfolio.search(o,brief):[],
  open&&!ctx.foundedYear&&typeof ScoutProducts!=='undefined'?ScoutProducts.search(o,brief):[],
  open&&typeof ScoutX!=='undefined'?ScoutX.search(o,brief):[],
  open&&typeof ScoutVentures!=='undefined'?ScoutVentures.search(o,brief):[],
  open&&typeof ScoutHistory!=='undefined'?ScoutHistory.search(o,brief):[],
  ctx.route==='packageWork'?ScoutPackage.search(o,brief):ctx.route==='cli'?ScoutCli.search(o,brief).then(rows=>rows.map(x=>({...x,discussions:x.cli}))):ctx.route==='discussions'?ScoutDiscussions.search(o,brief):ctx.route==='methods'?ScoutExperiments.search(o,brief):ctx.route==='maintenance'?ScoutMaintainers.search(o,brief):ctx.route==='guides'?ScoutGuides.search(o,brief):ctx.route==='answers'?ScoutAnswers.search(o,brief):ctx.route==='fixes'?ScoutFixes.search(o,brief):ctx.route==='maintainer'?ScoutMaintainer.search(o,brief):ctx.route==='engineering'?ScoutEngineering.search(o,brief):ctx.route==='examples'?ScoutExamples.search(o,brief):ctx.route==='origin'?ScoutOrigin.search(o,brief):ctx.route==='changes'?ScoutChanges.search(o,brief):ctx.route==='book'?ScoutBook.search(o,brief):ctx.route==='creator'?ScoutCreatorSearch.search(o,brief):ctx.route==='company'?ScoutCompanies.search(o,brief):ctx.route==='builder'?ScoutBuilders.search(o,brief):ctx.route==='leader'?ScoutLeaders.search(o,brief):ctx.route==='attribution'?ScoutAttribution.search(o,brief):[],
  open&&typeof ScoutFirmResearch!=='undefined'?ScoutFirmResearch.discover(o,brief):[],
  open&&typeof ScoutStore!=='undefined'?ScoutStore.search(o,brief):[],
  open&&typeof ScoutInterviews!=='undefined'?ScoutInterviews.search(o,brief):[],
  open&&typeof ScoutHandbook!=='undefined'?ScoutHandbook.search(o,brief):[],
  open&&typeof ScoutMakers!=='undefined'?ScoutMakers.search(o,brief):[],
  open&&typeof ScoutCapital!=='undefined'?ScoutCapital.search(o,brief):[],
  open&&typeof ScoutGuests!=='undefined'?ScoutGuests.search(o,brief):[],
  open&&typeof ScoutEncyclopedia!=='undefined'?ScoutEncyclopedia.search(o,brief):[],
  open&&typeof ScoutLandscape!=='undefined'?ScoutLandscape.search(o,brief):[],
  open&&typeof ScoutBranches!=='undefined'?ScoutBranches.search(o,brief):[],
  open&&ctx.fieldStudy?ScoutFieldStudy.search(o,brief):[],
  open&&ctx.assistive?ScoutAssistive.search(o,brief):[],
  open&&ctx.practice?ScoutPractice.search(o,brief):[],
  open&&typeof ScoutWork!=='undefined'?ScoutWork.software(o,brief):[],
  open&&typeof ScoutWorkFirst!=='undefined'?ScoutWorkFirst.search(o,brief,primaryWork,domainOK):[],
  open&&typeof ScoutFinancing!=='undefined'?ScoutFinancing.search(o,brief,profileURL):[],
  open&&typeof ScoutTrackRecord!=='undefined'?ScoutTrackRecord.search(o,brief):[],neighbours
 ])
 if(signal.aborted)throw signal.reason
 const sources=[...web,...social,...(works?.pages||[])].filter(domainOK)
 const people=new Map()
 const add=x=>{
  if(ctx.fieldStudy&&!x?.fieldstudy||ctx.assistive&&!x?.assistive||ctx.practice&&!x?.practice||ctx.pickupPlan&&!x?.branchReason)return
  if(ctx.staff&&x?.via!=='wiki'&&!(x?.via==='linkedin'&&x.jobs?.some(j=>same(j.split(' - ').at(-1),org)&&!/^((?:co[- ]?)?founder|advisor|board member|investor) - /i.test(j))))return
  if(ctx.guestPlan?.interview&&!x?.guests)return
  if(ctx.route&&!x?.[ctx.route]&&!(ctx.route==='creator'&&x?.builder)&&!(ctx.route==='maintainer'&&x?.engineering&&x.changes?.verified))return
  if(ctx.foundedYear&&!x?.history)return
  if(!x||!x.name||x.via!=='linkedin'&&x.via!=='paper'&&(!/^\p{Lu}[\p{L}.'’-]+(?: (?:(?:de|del|van|von|da|dos|der|di|la) ){0,2}\p{Lu}[\p{L}.'’-]+){1,3}$/u.test(x.name)||/\b(?:Interview|Building|Making|With|Tech|Behind|How|The|Product|Marketing|About|Leadership|Profile|Meet|Founder|Lead|Person|Officer|Directory)\b/i.test(x.name))||name&&norm(name)!==norm(x.name))return
  const key=norm(x.name)+'|'+employerKey(x.org||org)
  if(!ScoutSocial.full(x.name)&&(!/^[\u4e00-\u9fff]{2,5}$/.test(x.name)||x.via!=='linkedin'))return
  if(same(x.name,x.org)||/\b(?:Studio|Venture|Consulting|Agency|Technologies|Solutions|Enterprises|Digital)\b/i.test(x.name))return
  const jobs=org?[...x.jobs].sort((a,b)=>Number(same(b.split(' - ').at(-1),org))-Number(same(a.split(' - ').at(-1),org))):x.jobs
  const occupation=jobs[0]||x.headline||''
  const current=org&&jobs.length?jobs.find(j=>same(j.split(' - ').at(-1),org)&&roleOK(j)):null
  const orgOk=!org||!!current||!jobs.length&&has(occupation,org)
  const operatorOwner=!org&&role==='operations'&&x.workFirst?.verified&&x.workFirst.ownerOperated
  const roleOk=x.track?.action==='sold to hospitals'&&role==='sales'||x.track?.verified&&role==='investor'&&!!ctx.investment||x.landscape?.verified&&!org&&(!role||roleOK(occupation)||role==='operations'&&['exec','launch'].includes(x.landscape.mode)||/^(?:creator|designer|author|artist)$/i.test(role)&&x.landscape.mode==='creator')||x.interview?.verified&&ctx.inferred|| (org&&jobs.length?!!current:roleOK(occupation)||!org&&jobs.some(roleOK)||operatorOwner)&&!stale.test(occupation)
  const regionOk=placeOK(x.place||x.headline)
  const personal=[occupation,x.headline,x.about].join(' ')
  const foundOnWeb=sources.some(s=>has(s.text,x.name)&&has(s.text,x.org||org))
  const value=105*Number(!!x.track)+95*Number(!!x.financing)+70*Number(!!x.workFirst)+100*Number(!!x.branchEvidence)+80*Number(!!x.landscape)+60*Number(!!x.guests)+12*(x.paperCount||0)+3*Number(!!x.paperContact)+Number(x.position===1)+44*Number(!!x.capital)+75*Number(!!x.handbook)+55*Number(!!(x.company?.verified||x.venture?.verified||x.interview?.verified))+(x.catalog?.quality||0)*4+45*Number(!!x.xEvidence||!!x.deal||!!x.history)+14*Number(!!x.catalog?.launch)+18*Number(!!x.catalog||!!x.githubEvidence||!!x.wikiEvidence)+20*Number(foundOnWeb)+8*Number(taskOK(personal))+5*Number(!!(x.org||org))+4*Number(ScoutSocial.full(x.name))+3*Number(x.jobs.length>0)+40*Number(orgOk&&roleOk&&regionOk)+25*Number(taskOK(x.text))+8*features(personal).length+3*features(x.text).length+Number(x.via==='linkedin')*4+Number(x.via==='paper')*8
  const prev=people.get(key)
  // The requested employer replaces x.org below. Do not let a profile for a
  // different employer join an eligible work record through the same name.
  if(x.via==='linkedin'&&!orgOk)return
  const person={...x,org:org||x.org,occupation:current||occupation,jobs,orgOk,roleOk,regionOk,value,eligible:!!(orgOk&&roleOk&&regionOk)}
  if(prev){
   const workScore=x=>Number(x.eligible)*2+Number(!!(x.contribution?.url&&x.githubEvidence||x.changes?.verified))
   const lead=workScore(prev)===workScore(person)?(prev.value>=value?prev:person):workScore(prev)>workScore(person)?prev:person
   const secondary=lead===prev?person:prev
   // Preserve a launch even when another feed wins for the same person.
   if(secondary.catalog?.corroboration&&lead.catalog&&!lead.catalog.corroboration&&
      host(lead.catalog.site)===host(secondary.catalog.site))lead.catalog.corroboration=secondary.catalog.corroboration
   lead.also=[...new Set([...(prev.also||[]),x.url,prev.url])].filter(v=>v!==lead.url)
   people.set(key,lead)
  }else people.set(key,person)
 }
 const base=baseline.pages.map(parse).filter(Boolean)
 base.forEach(add);focused.map(parse).forEach(add)
 if(ctx.requireDemoPost&&typeof ScoutDemoPost!=='undefined'&&ScoutDemoPost.discover){
  const authors=await ScoutDemoPost.discover(o,brief,[...social,...web],domainOK)
  authors.forEach(add)
 }
 caseRecords.forEach(add);rounds.forEach(add);workFirst.forEach(add);studies.forEach(add);accessible.forEach(add);practical.forEach(add);landscape.forEach(add);branches.forEach(add);encyclopedia.forEach(add);guests.forEach(add);capital.forEach(add);makers.forEach(add);manuals.forEach(add);interviews.forEach(add);apps.forEach(add);historical.forEach(add);recorded.forEach(add);firms.forEach(add);ventures.forEach(add);partners.forEach(add);products.forEach(add);profilesX.forEach(add);catalog.forEach(add);wiki.forEach(add);authors.forEach(add);github?.people.forEach(add)
 for(const page of [...web,...social])if(domainOK(page)||ScoutSocial.mirror(page.url)||ScoutSocial.xAccount(page.url))add(ScoutSocial.seed(page))
 for(const item of (works?.list||[]).slice(0,5)){
  if(!item.name||!item.url||!item.org)continue
  add({via:'paper',name:item.name,org:item.org,jobs:[],headline:'Researcher · '+item.org,url:item.url,place:item.org,text:item.name+' '+item.title+' '+item.org,about:item.title})
 }
 const list=()=>[...people.values()].sort((a,b)=>b.value-a.value)
 if(!ctx.route&&!ctx.foundedYear&&!list().some(x=>x.eligible)&&sources.length){
  const hint=await decide('work','discover',ctx,sources.map(x=>x.text))
  if(hint.name&&sources.some(s=>has(s.text,hint.name))){
   const pages=await exa('people','category:people '+[hint.name,org||hint.org,role].filter(Boolean).join(' '),profiles)
   pages.map(parse).forEach(add)
  }
 }
 const direct=x=>Number(!!(x.githubEvidence&&x.contribution?.url||x.changes?.verified))
 const qualified=list().sort((a,b)=>direct(b)-direct(a)).filter((x,i,a)=>x.eligible&&!a.slice(0,i).some(v=>v.eligible&&norm(v.name)===norm(x.name)))
 const limit=ctx.minimum?Math.min(ctx.minimum,10):(exactRole||ctx.name||ctx.handle?1:9)
 const seek=qualified.slice(0,exactRole?3:Math.max(9,limit*2))
 const alt=qualified.find(x=>x.via==='linkedin'&&taskOK(x.text)&&!seek.includes(x))
 if(alt&&!exactRole&&!seek.some(x=>x.via==='linkedin'))seek.push(alt)
 const independent=qualified.find(x=>x.via!=='linkedin'&&taskOK(x.text)&&!seek.includes(x))
 if(independent&&!exactRole&&!seek.some(x=>x.via!=='linkedin'))seek.push(independent)
 // When names already have independent work credits, do not use up the
 // last index request looking up a less relevant person's biography.
 if(seek.some(x=>x.org?.length>=3&&!profileURL(x.url)&&(routes.length||
   !ctx.requireX&&!x.xAccount&&!x.li&&(x.landscape?.verified||x.workFirst?.verified||x.guests?.verified||x.assistive?.verified))))o.reserveContact?.()
 mark('discover')
 const check=async x=>{
  if(x.capital)return ScoutCapital.check(x,brief,profileURL)
  const record=x.track||x.financing||x.workFirst||x.assistive||x.practice||x.landscape||x.discussions||x.methods||x.guests||x.maintenance||x.guides||x.answers||x.fixes||x.changes||x.interview||x.company||x.history||x.venture||x.leader||x.builder||x.attribution
  if(record){
   const proof=record.proof
   const evidence=[proof,...(record.records||[record.record])].filter(v=>v?.url)
   const supported=!!(record.verified&&(!ctx.requireGitHub||x.github?.url||/^https:\/\/github\.com\/[\w-]+$/.test(x.url))&&proof?.url&&proof.url!==x.url&&evidence.length>=2)
   const kind=x.track?'track':x.financing?'financing':x.workFirst?'workFirst':x.assistive?'assistive':x.practice?'practice':x.landscape?'landscape':x.discussions?'discussions':x.methods?'paper':x.guests?'guests':x.maintenance?'maintenance':x.guides?'guides':x.answers?'answers':x.fixes?'fixes':x.changes?'changes':x.interview?'interview':x.company?'company':x.history?'history':x.venture?'venture':x.leader?'leader':x.builder?'builder':'attribution'
   const relevant=supported?ctx.dimensions:features(x.text)
   return {...x,evidence,proof,productOk:supported,supported,outcomeOk:supported,relevant,confirmed:supported,kind,li:profileURL(x.url),
    pref:brief.preference(x.text),missing:ctx.dimensions.filter(k=>!relevant.includes(k)),
    score:[relevant.length,0,relevant.length,Number(supported),0,0,0],corroborated:false,social:x.xAccount,all:[]}
  }
  if(x.xEvidence||x.deal){
   const proof=x.xEvidence||x.deal.proof
   const evidence=[proof,...(x.deal?x.deal.records:[x.xRecord,...(x.xRecords||[])])]
   const relevant=features(x.text)
   const productOk=taskOK(x.text)
   const sameRecord=x.url===proof.url||!proof.url
   const strict=/亲自投过|主导投资|亲手|个人实绩|personally invested|led investments|have shipped/.test(input)
   const outcomeOk=!strict||!!x.deal&&!/主导投资|亲手|个人实绩|led investments|have shipped/.test(input)
   const supported=productOk&&!sameRecord&&outcomeOk
   return {...x,evidence,proof,productOk,supported,outcomeOk,relevant,confirmed:supported,kind:x.deal?'portfolio':'x',
    li:profileURL(x.url),pref:brief.preference(x.text),missing:ctx.dimensions.filter(k=>!relevant.includes(k)),
    score:[relevant.length,Number(!!x.deal?.direct),relevant.length,1,brief.preference(x.text).length,Number(!!x.deal?.live),x.deal?.count||0],
    corroborated:false,social:x.xAccount,all:[]}
  }
  if(x.githubEvidence||x.catalog||x.wikiEvidence||x.paperEvidence){
   const c=x.catalog,personal=x.occupation+' '+(c?.kind==='fund'?c.summary:x.about||'')
   const kind=c?.kind||(x.paperEvidence?'paper':x.wikiEvidence?'wiki':'github')
   const proof=x.workRecord||x.paperEvidence||x.wikiEvidence||x.githubEvidence||c?.joint?.[0]||{title:x.org+(c.website?' · Website':c.launch?' · YC Launch':''),url:c.website||c.launch||c.source,excerpt:c.summary.length>340?c.summary.slice(0,338).replace(/\s+\S*$/,'')+'…':c.summary}
   const strongRole=ctx.technical?(/\bcto\b|chief tech|head of engineering/i.test(x.occupation)?2:/technical|engineer|architect|inference/i.test(personal)?1:0):0
   const personalFocus=features(personal)
   const requiresAction=/亲自|本人实现|personally (?:developed|built)|implemented|亲自投过|主导投资|personally invested|led investments|亲手|做过.{0,15}实验|have shipped|个人实绩/i.test(input)
   const productLaunch=kind==='yc'&&!!c.launch&&/founder/i.test(x.occupation)&&taskOK(x.text)&&!(/亲自|本人实现|implemented|亲手|个人实绩|personally|主导|实验/i.test(input))
   const outcomeOk=!requiresAction||!!(x.githubEvidence&&x.contribution?.url)||productLaunch||!x.githubEvidence&&kind!=='fund'&&taskOK(personal)&&action.test(x.about||'')
   const productOk=taskOK(ctx.productNeed&&c?c.summary:x.text)&&outcomeOk
   const li=profileURL(x.url)
   const stageMissing=kind==='fund'&&(brief.stageOK?!brief.stageOK(c.summary):/种子轮|\b(?:pre[- ]?)?seed\b/i.test(input)&&!/\b(?:pre[- ]?)?seed\b|种子轮/i.test(c.summary))
   const responsibilityMissing=!!c&&ctx.technical&&strongRole!==2&&!(productLaunch&&strongRole===1&&/shipped|负责交付|发布/i.test(input)&&/engineer|architect|built|develop|inference|technical/i.test(x.about))
   const supported=productOk&&!stageMissing&&!responsibilityMissing&&!!(x.paperEvidence&&x.paperRecord&&!/现任|教授|current\b|professor/i.test(input)&&(!/通讯作者|通信作者|corresponding author/i.test(input)||x.paperContact)||x.githubEvidence||x.wikiEvidence&&x.url!==proof.url||li&&c?.source&&c.source!==li||typeof ScoutProducts!=='undefined'&&ScoutProducts.personalX?.(x)||typeof ScoutWorkLibrary!=='undefined'&&ScoutWorkLibrary.credited(x))&&!(name&&org&&/现任|current\b/i.test(input))
   const evidence=[proof]
   if(x.paperContact)evidence.push({title:x.name+' · PubMed',url:x.paperContact.source})
   if(x.contribution)evidence.push(x.contribution)
   if(x.workRecord&&x.githubEvidence)evidence.push(x.githubEvidence)
   if(c?.kind==='documentation'){
    evidence.push({title:x.name+' · Founding role',url:c.source})
    if(c.social&&!evidence.some(v=>v.url===c.social.source))evidence.push({title:x.name+' · X attribution',url:c.social.source})
   }
   if(c?.source&&proof.url!==c.source&&c.kind==='yc'&&o.valid(c.source))evidence.push({title:x.org+' · YC',url:c.source})
   for(const e of c?.joint||[])if(o.valid(e.url)&&!evidence.some(v=>v.url===e.url))evidence.push(e)
   if(x.wikiEvidence)evidence.push({title:x.org+' · Wikipedia',url:x.url})
   if(x.paperRecord)evidence.push(x.paperRecord,...(x.otherPapers||[]))
   if(c?.news&&o.valid(c.news.url)&&!evidence.some(e=>e.url===c.news.url))evidence.push(c.news)
   if(c?.launch&&o.valid(c.launch)&&!evidence.some(e=>e.url===c.launch))evidence.push({title:x.org+' · YC Launch',url:c.launch})
   if(c?.website&&c.website!==c.source&&!evidence.some(e=>e.url===c.website))evidence.push({title:x.org+' · Website',url:c.website})
   return {...x,personalFocus,strongRole,stageMissing,responsibilityMissing,score:[features(x.text).length,Number(strongRole),c?.quality||0,personalFocus.length,Number(!!x.githubEvidence),brief.preference(x.text).length,0,0],
    proof,evidence,li,supported,confirmed:supported,kind,corroborated:false,productOk,outcomeOk,missing:ctx.dimensions.filter(k=>!features(x.text).includes(k)),
    relevant:features(x.text),pref:brief.preference(x.text),social:x.githubX||c?.social||null,all:[]}
  }
  const employer=x.org
  const employerID=employerKey(employer)
  const isOrgSite=url=>employerID.length>=3&&employerKey(root(url).split('.')[0])===employerID
  const look=[...new Set(['"'+x.name+'"',employer,role.replaceAll(' + ',' '),!org&&(must||ctx.dimensions.join(' ')),'bio work'].filter(Boolean))].join(' ')
  const all=[...sources]
  const proofFor=r=>{
   if(root(r.url)===root(x.url)||!has(r.text,x.name))return []
   const text=clean(r.text),lower=text.toLowerCase(),key=x.name.toLowerCase(),sections=[]
   const positions=[]
   for(let i=lower.indexOf(key);i!==-1&&positions.length<12;i=lower.indexOf(key,i+key.length))positions.push(i)
   if(!positions.length&&has(text,x.name))positions.push(norm(text).indexOf(norm(key)))
   for(const pos of positions){
    const near=text.slice(Math.max(0,pos-95),pos+key.length+210)
    const direct=isOrgSite(r.url)
    const titleOK=roleOK(near)
    const employerOK=employer?has(near,employer)||direct&&has(text,employer)||employerID.length>=4&&norm(near).replace(/ /g,'').includes(employerID):ScoutSocial.full(x.name)&&features(near).length>0&&taskOK(near)
    if(!employerOK||!titleOK&&!direct)continue
    const past=stale.test(near)||/\b(?:was|previously served as) (?:the )?(?:chief|cto|ceo)\b/i.test(near)
    const scoped=text.slice(pos,pos+key.length+175)
    const simple=text.slice(pos,pos+key.length+211)
    const start=text.slice(Math.max(0,pos-78),pos).split(/[.!?] /).at(-1)
    const snippet=(simple.startsWith(x.name+' '+x.name)?simple.slice(x.name.length+1):roleOK(simple)?simple:(start.length<70?start:'')+simple).trim()
    const sentences=snippet.split(/(?<=[.!?]) +/).map(s=>s.replace(/\\ \w+ /g,' ').trim())
    const preferred=sentences.filter(s=>s.length>32).sort((a,b)=>features(b).length-features(a).length||Number(action.test(b))-Number(action.test(a)))[0]||snippet
    const excerpt=preferred.split(/\s+/).slice(0,24).join(' ')+(preferred.split(/\s+/).length>24||!/[.!?]$/.test(preferred)?'…':'')
    const activity=action.test(scoped.slice(0,key.length+100))
    const weight=15*Number(!past)+9*Number(titleOK)+6*Number(direct)+3*features(near).length+2*Number(activity)
    sections.push({title:r.title,url:r.url,excerpt,near,stale:past,direct,titleOK,activity,weight})
   }
   return sections
  }
  const records=all.flatMap(proofFor)
  if(!records.some(v=>v.titleOK&&v.direct&&!v.stale&&taskOK(x.headline+' '+v.near))){
   const more=await exa('identity',look,'Independent professional evidence naming this exact person, position and employer together. Prioritize first-party biographies, authored work, official project sites, interviews about specific projects and investments. No brokers.')
   all.push(...more.filter(domainOK))
   records.push(...more.filter(domainOK).flatMap(proofFor))
  }
  records.sort((a,b)=>b.weight-a.weight)
  const proof=records.find(v=>!v.stale&&v.titleOK)
  const conflict=stale.test(x.headline)||records.some(v=>v.stale&&v.direct&&!proof?.direct)||!proof&&records.some(v=>v.stale)
  const facts=records.filter(v=>v.titleOK&&!v.stale).map(v=>v.near).join(' ')
  const current=[x.occupation,x.headline,x.about,facts].filter(Boolean).join(' ')
  const relevant=features(current),wider=features(x.text),pref=brief.preference(current)
  const needsInvestment=/亲自投过|主导投资|personally invested|led investments/i.test(input)
  const needsProduct=/做过.{0,20}产品|shipped|实操|实际开发/i.test(input)
  const needsExperiment=/做过.{0,15}实验|ran experiments/i.test(input)
  const outcomeOk=(!needsInvestment||/\b(?:[Ii]nvested in|[Ll]ed (?:our |the )?investments? in|[Bb]acked|portfolio includes|investments include) [A-Z]|投资了/.test(current))&&
   (!needsProduct||/product|software|\bapp\b|studio|platform|system|tool|open source|service|api|gateway|inference|infrastructure|\bsaas\b/i.test(current))&&
   (!needsExperiment||/experiment|a\/b test|split test|实验/i.test(current))
  const productOk=taskOK(current)&&outcomeOk
  const home=x.via==='web'&&isOrgSite(x.url)
  const corroborated=!!proof&&!conflict&&(x.via==='linkedin'||x.via==='paper'||x.via==='social'&&!!ScoutSocial.xAccount(x.url)||home||x.via==='web'&&proof.direct&&/\/(?:team|people|about|speakers?|authors?)\//i.test(proof.url))
  const technicalRole=!ctx.technical||/\bcto\b|head of engineering|chief tech|engineer|architect|technical (?:co[- ]?)?founder/i.test(x.occupation+' '+x.about+' '+(proof?.near||''))
  const supported=technicalRole&&corroborated&&productOk&&x.orgOk&&x.roleOk&&x.regionOk&&!!(name||org||ctx.dimensions.length||role)
  // Lexicographic sort. Fit is compared before evidence and preferences.
  const breadth=new Set(records.filter(v=>v.titleOK&&!v.stale).map(r=>root(r.url))).size
  const score=[relevant.length,ctx.technical?(/\bcto\b|chief tech/i.test(x.occupation)?2:/engineer|architect/i.test(x.occupation)?1:0):0,features(proof?.near||'').length,Number(proof?.activity||false),pref.length,Number(proof?.direct||false),Math.min(3,breadth)]
  const evidence=[...new Map(records.filter(v=>v.titleOK&&!v.stale).reverse().map(v=>[root(v.url),v])).values()].reverse().slice(0,3)
  const li=[x.url,...(x.also||[])].map(profileURL).find(Boolean)||''
  return {...x,responsibilityMissing:!technicalRole,score,proof:proof||records[0],corroborated,productOk,conflict,supported,confirmed:supported,outcomeOk,
    evidence,li,relevant,pref,missing:ctx.dimensions.filter(v=>!relevant.includes(v)),all:[...all,...baseline.pages,...focused,...social]}
 }
 const checked=await pool(seek,3,check)
 // The native catalog and the external route must both respect a named
 // mechanism. Common industry words can otherwise pass the catalog filter.
 if(typeof ScoutTask!=='undefined'&&typeof ScoutSimilarity!=='undefined'&&ScoutSimilarity.need(request,ctx)){
  for(const x of checked){
   if(!x.supported||x.verifiedAction||x.track?.verified||x.contribution?.url)continue
   const proof=[x.catalog?.summary,x.proof?.excerpt,x.proof?.near].filter(Boolean).join(' · ')
   const gaps=ScoutTask.missedMechanisms(request,proof)
   if(!ScoutTask.aligned(request,proof))gaps.push('Specific product workflow')
   if(gaps.length){
    x.supported=x.confirmed=false
    x.missing=[...new Set([...(x.missing||[]),...gaps])]
   }
  }
 }
 for(const x of checked){
  if(x.supported&&ScoutIntent.customerMarketsOK?.(ctx,[x.catalog?.summary,x.proof?.excerpt,...(x.evidence||[]).map(e=>e.excerpt)].filter(Boolean).join(' · '))===false){
   x.supported=x.confirmed=false
   x.missing=[...new Set([...(x.missing||[]),...ctx.customerMarkets])]
  }
 }
 if(typeof ScoutSimilarity!=='undefined'&&ScoutSimilarity.coarse(ctx,request)){
  // Industry membership alone cannot establish the requested work. A
  // separately ranked product can still appear with the original excerpt.
  for(const x of checked){
   if(!x.supported||x.verifiedAction||x.track?.verified||x.contribution?.url)continue
   const text=x.catalog?.summary||x.proof?.excerpt||x.proof?.near||''
   if(ScoutDiscovery.fit(text,ctx)<3){
    x.supported=x.confirmed=false
    x.missing.push('Specific product capability')
   }
  }
 }
 // Apply person-level conditions after all discovery routes, including
 // snapshots. Finding a company that serves a client is not a sales credit.
 if(ctx.salesTargets||ctx.profession)for(const x of checked){
  if(!x.supported)continue
  if(ctx.profession&&ScoutProfession.meets(ctx.profession,x))continue
  if(ctx.salesTargets){
   if(x.track?.verified&&x.track.action==='sold to hospitals'){x.salesCredit=x.track.summary;continue}
   const sale=ScoutPurpose.salesProof(x,ctx)
   if(sale){x.salesCredit=sale;continue}
  }
  x.supported=x.confirmed=x.outcomeOk=false
  x.missing.push(ctx.profession?'Current position and location':'Direct evidence of selling to '+ctx.salesTargets.join(' and '))
 }
 if(ctx.leadRound&&typeof ScoutPurpose!=='undefined')for(const x of checked){
  if(!x.supported)continue
  if(x.track?.verified&&x.track.action==='led'){x.leadCredit=x.track.summary;continue}
  if(x.financing?.verified&&x.financing.product&&brief.stageOK(x.financing.phase)&&brief.sectorOK(x.financing.product))continue
  const credit=ScoutPurpose.leadProof(x,brief)
  if(credit){x.leadCredit=credit;continue}
  x.supported=x.confirmed=x.outcomeOk=false
  x.missing.push('A matching round led by this person')
 }
 // A listed partner may work on a deal without leading it or investing personally.
 if(ctx.investment&&typeof ScoutCapital!=='undefined'&&ScoutCapital.strict(input)){
  for(const x of checked){
   if(!x.supported||x.track?.verified&&['invested','led'].includes(x.track.action)||x.financing?.verified||x.capital||x.deal&&!ScoutCapital.lead(input))continue
   x.supported=x.confirmed=x.outcomeOk=false
   x.missing.push(o.b.cn?'未核实本人的交易职责':'Personal investment responsibility unconfirmed')
  }
 }
 if(typeof ScoutSpecs!=='undefined')await ScoutSpecs.verify(o,ctx,checked)
 // A portfolio or seed label alone doesn't establish the company's revenue at the time.
 if(/before (?:they|it) had (?:any |significant )?revenue|pre[- ]revenue|未有收入|尚无营收|还没收入/i.test(inferred.required)&&/invest(?:or|ed|ment)|投过|投资/i.test(inferred.required)){
  for(const x of checked){
   const tied=x.evidence.some(e=>[e.excerpt,e.near].filter(Boolean).some(t=>t.split(/(?<=[.!?。！？])\s*/).some(s=>has(s,x.name)&&
    /\b(?:backed|invested|led|funded)\b|投资了|领投/i.test(s)&&/\bpre[- ]revenue\b|before [^.]{1,24}(?:revenue|sales)|尚无营收|还没收入/i.test(s)&&!/\b(?:did not|never|not yet|without investing)\b|并未|没有投资/i.test(s))))
   if(!tied){x.supported=x.confirmed=x.outcomeOk=false;x.missing.push(b.cn?'未核实本人在营收前的投资':'Unverified investment before revenue')}
  }
 }
 if(brief.visualEvidence)for(const x of checked){
  if(!x.evidence.some(e=>brief.visualEvidence(e.excerpt))){
   x.supported=x.confirmed=x.outcomeOk=false
   x.missing.push(b.cn?'缺少从照片生成菜谱的直接证据':'No direct evidence of photo-to-recipe generation')
  }
 }
 // Records from specialist routes must also establish every required
 // capability. A title, someone's bio or a profile URL cannot fill a gap.
 if(ctx.productNeed)for(const x of checked){
  if(!x.supported)continue
  const body=x.catalog?.summary||x.proof?.excerpt||''
  if(!taskOK(body)){
   x.supported=x.confirmed=x.productOk=false
   x.missing=ctx.dimensions.filter(k=>!features(body).includes(k))
  }
 }
 if(brief.scopeOK)for(const x of checked){
  const evidence=[x.occupation,x.place,x.about,...x.evidence.map(e=>[e.title,e.excerpt,e.near].join(' '))].join(' ')
  if(!brief.scopeOK(evidence)){
   x.supported=x.confirmed=x.outcomeOk=false
   x.missing.push(b.cn?'作品或活动尚未覆盖全部要求':'Missing required work or location evidence')
  }
 }
 if(signal.aborted)throw signal.reason
 const compare=(a,b)=>{
  for(let i=0;i<Math.max(a.score.length,b.score.length);i++){
   const delta=(b.score[i]||0)-(a.score[i]||0)
   if(delta)return delta
  }
  return b.value-a.value
 }
 if(typeof ScoutPriority!=='undefined'&&ScoutPriority.annotate)for(const x of checked){
  ScoutPriority.annotate(x,brief)
  if(x.salesCredit)x.verifiedAction=x.salesCredit
 }
 const verified=checked.filter(x=>x.supported).sort(compare)
 if(typeof ScoutLaunches!=='undefined'&&typeof ScoutDiscovery!=='undefined'&&ctx.indexSize){
  await ScoutLaunches.verify(o,brief,verified)
  for(const x of verified){
   const c=x.catalog,ref=c?.corroboration
   if(ref&&!x.evidence.some(e=>e.url===ref.url))x.evidence.push(ref)
   // Satisfy hard constraints first, then prefer specific work over reach.
   if(['yc','exchange','snapshot'].includes(c?.kind))x.score.splice(2,0,ScoutDiscovery.fit(c.summary,ctx),Number(!!ref||!!c.website))
  }
  verified.sort(compare)
 }
 mark('verify')
 // For comparable matches put distinct project experience before a second
 // person from the same team. Never upgrade anyone who failed the checks.
 if(typeof ScoutPriority!=='undefined')verified.splice(0,verified.length,...ScoutPriority.rank(verified,ctx))
 else if(limit>1&&role.includes('founder')&&!org){
  const seen=new Set(),second=[]
  for(const x of verified){
   const key=employerKey(x.org)
   if(key&&seen.has(key))second.push(x)
   seen.add(key)
  }
  for(const x of second)verified.push(...verified.splice(verified.indexOf(x),1))
 }
 if(ctx.distinctTeams&&!ctx.requireX&&!ctx.contactNeed){
  const teams=new Set()
  for(const x of [...verified]){
   const k=employerKey(x.org)
   if(!k||teams.has(k))verified.splice(verified.indexOf(x),1)
   else teams.add(k)
  }
 }
 if(ctx.practice)verified.splice(0,verified.length,...ScoutPractice.order(verified,ctx))
 const multiple=exactRole&&(verified.length>1||verified.some(x=>/\bco[ -]?ceo\b/i.test(x.occupation+' '+x.headline)))
 const candidates=[...verified,...checked.filter(x=>!x.supported).sort((a,b)=>Number(b.corroborated)-Number(a.corroborated)||compare(a,b))]
 for(const x of candidates)x.confirmed=!multiple&&x.supported&&(ctx.requireX||ctx.contactNeed||ctx.compareParts||verified.indexOf(x)<limit)
 mark('rank')
 let shown=candidates.filter(x=>x.confirmed)
 if(typeof ScoutAcademicLinks!=='undefined')await ScoutAcademicLinks.enrich(o,shown,ctx)
 await Promise.all([
  typeof ScoutX!=='undefined'&&ScoutX.resolve?ScoutX.resolve(o,shown):null,
  pool(shown.filter(x=>(x.attribution||x.paperEvidence&&!x.paperContact)&&!x.personId&&/^https:\/\/orcid\.org\//.test(x.url)),2,async x=>{if(typeof ScoutAcademicLinks==='undefined')await authorLinks(o,x);await authorIdentity(o,x)})
 ])
 await pool(shown.filter(x=>!x.social&&!x.accountConflict&&(!x.kind||x.kind==='wiki'||x.workFirst||ctx.requireX&&!['builder','changes','guests'].includes(x.kind))),3,async x=>{x.social=await ScoutSocial.enrich(x,o,x.all)})
 if(signal.aborted)throw signal.reason
 // Only join a second profile to a work record on an exact name and employer.
 // Conflicting public URLs remain unresolved, even when one ranks higher.
 const collectProfiles=(x,pages)=>{
  const matches=pages.map(parse).filter(p=>p&&norm(p.name)===norm(x.name)&&
   (p.jobs.length?p.jobs.some(j=>same(j.split(' - ').at(-1),x.org)):
    same(p.headline.split(/\s+(?:at|@)\s+/i)[1]?.split(/\s+[|·–—]\s+/)[0],x.org)&&has(p.about,x.org)))
  const urls=new Set([x.li,x.url,...(x.also||[]),...matches.map(p=>p.url)].map(profileURL).filter(Boolean))
  x.linkedinConflict=urls.size>1
  x.li=urls.size===1?[...urls][0]:''
  if(!x.li)return
  x.linkedinSource=x.catalog?.source||(/^https:\/\/orcid\.org\//.test(x.url)?x.url:x.proof?.url)
  if(matches.length&&!x.evidence.some(e=>e.url===x.li))x.evidence.push({title:x.name+' · LinkedIn',url:x.li})
 }
 for(const x of shown)collectProfiles(x,focused)
 const pending=shown.filter(x=>!x.li&&!x.linkedinConflict&&x.org?.length>=3&&
   (routes.length||!x.social&&!x.github&&!x.homepage&&!x.paperContact&&!x.landscape?.teamContact&&!x.assistive?.teamContact&&
    (x.landscape||x.guests||x.assistive||x.workFirst)))
 await pool(pending.slice(0,3),2,async x=>{
  const pages=await exa('contact','site:linkedin.com/in/ "'+x.name+'" "'+x.org+'"','Individual profiles only. Include this person’s name and work for the named project or employer.')
  collectProfiles(x,pages)
 })
 if(typeof ScoutChannels!=='undefined')await ScoutChannels.enrich(o,shown,ctx)
 const needsWebsite=ctx.requireX&&/where (?:she|he|they) (?:lists?|publishes?|shares?)|本人(?:的)?(?:网站|站点|主页)|个人(?:网站|官网)|(?:personal|own) (?:website|site|homepage|blog)/i.test(input)
 const developerAlternative=/(?:或(?:者)?|\bor\b)\s*(?:本人的?|个人的?|a |an? |their )?(?:开发者(?:资料|主页|档案)|dev\.to|github|developer profile|个人网站|本人网站|personal site|personal website)/i.test(input)&&/开发者(?:资料|主页|档案)|dev\.to|github|developer profile/i.test(input)
 const hasRequiredSite=x=>x.websiteProof||developerAlternative&&x.developerProof
 if(needsWebsite&&typeof ScoutX!=='undefined'&&ScoutX.confirmSites)await ScoutX.confirmSites(o,shown.filter(x=>!hasRequiredSite(x)))
 if(needsWebsite&&o.api){
  const lookup=shown.filter(x=>x.personId&&x.homepage?.url&&x.social?.handle&&!hasRequiredSite(x)).slice(0,3)
  await pool(lookup,2,x=>o.tool('contact','X · '+x.name,async()=>{
   const res=await o.get(o.api+'/profile',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:x.personId})},11500)
   const data=await res.json()
   if(data.id!==x.personId||norm(data.name)!==norm(x.name)||data.handle.toLowerCase()!==x.social.handle.toLowerCase()||
      !o.valid(data.url)||new URL(data.url).hostname!==new URL(x.homepage.url).hostname)return []
   x.websiteProof=data.url
   x.evidence.push({title:x.name+' · @'+x.social.handle,url:data.url})
   return [data.url]
  },[]))
 }
 if(ctx.requireOriginalPost)await pool(shown.filter(x=>x.social&&!x.accountConflict),2,async x=>{
  delete x.recentPost
  const verified=await ScoutPosts.verify(o,brief,x,[...social,...web])
  if(verified.length){
   x.recentPost=verified[0]
   x.evidence=[...x.evidence.filter(p=>!verified.some(v=>p.url===v.url)),...verified]
  }
 })
 if(ctx.requireDemoPost)await ScoutDemoPost.verify(o,ctx,shown)
 else if(ctx.preferOriginal)await ScoutDemoPost.verify(o,{...ctx,since:ctx.preferredSince},shown)
 if(ctx.contactNeed){
  for(const x of shown){
   const email=x.paperContact?.email&&o.valid(x.paperContact.source)
   const channel=email||x.li||x.social?.source&&!x.accountConflict&&x.social?.url||x.github?.url||x.homepage?.url||x.maintenance?.issues||x.discussions?.issues||x.capital?.orgRoute||(x.assistive?.teamContact||x.landscape?.teamContact)&&!/本人|personal (?:contact|email|channel)/i.test(input)
   const matchesRoute=!!x.li||routes.includes('X')&&x.social?.source&&!x.accountConflict&&x.social?.url||
    routes.includes('Email')&&email||routes.includes('GitHub')&&x.github?.url
   const missingEmail=requiresMail&&!routes.includes('Email')&&!email
   if(missingEmail||!(routes.length?matchesRoute:channel)){
    x.confirmed=x.supported=false
    x.contactMissing=missingEmail?'email':ctx.contactNeed
    x.missing.push(missingEmail?'Email':routes.length?routes.join(b.cn?' 或 ':' or '):b.cn?'公开联系渠道':'Contact route')
   }
  }
  shown=shown.filter(x=>x.confirmed)
 }
 if(ctx.requireX||ctx.contactNeed){
  if(ctx.requireX)for(const x of shown)if(!x.social||ctx.requireDemoPost&&!x.demoPost||ctx.requireOriginalPost&&!x.recentPost||needsWebsite&&!hasRequiredSite(x)||ctx.handle&&x.social.handle.toLowerCase()!==ctx.handle.toLowerCase()){
   x.confirmed=false;x.supported=false;x.siteMissing=!!(needsWebsite&&x.social&&!hasRequiredSite(x));x.missing.push(ctx.requireDemoPost&&!x.demoPost||ctx.requireOriginalPost&&!x.recentPost?(b.cn?'本人发布的作品原帖':'Original post by the creator'):'X')
  }
  if(ctx.distinctTeams){
   const teams=new Set()
   for(const x of shown.filter(x=>x.confirmed)){
    const k=employerKey(x.org)
    if(!k||teams.has(k))x.confirmed=false
    else teams.add(k)
   }
  }
  shown=shown.filter(x=>x.confirmed)
  if(!ctx.compareParts){
   if(ctx.preferOriginal&&shown.some(x=>x.demoPost)){
    // Only break a tie. A post cannot outweigh a stronger work match.
    for(let i=1;i<shown.length;i++)for(let j=i;j>0&&shown[j].demoPost&&!shown[j-1].demoPost&&
      JSON.stringify(shown[j].score)===JSON.stringify(shown[j-1].score);j--){
     ;[shown[j-1],shown[j]]=[shown[j],shown[j-1]]
    }
    candidates.sort((a,b)=>Number(b.confirmed)-Number(a.confirmed)||shown.indexOf(a)-shown.indexOf(b))
   }
   shown.slice(limit).forEach(x=>x.confirmed=false)
   shown=shown.slice(0,limit)
  }
 }
 if(ctx.compareParts){
  const pair=ctx.branchPlan?ScoutBranches.pair(ctx,shown):ScoutScope.pair(ctx.compareParts,shown)
  if(!pair.length)ctx.incompletePair=true
  for(const x of shown)if(!pair.includes(x)){
   x.confirmed=false
   x.missing.push(b.cn?'尚未核实两种不同的经历':'Two distinct kinds of experience not verified')
  }
  shown=pair
  if(pair.length)candidates.sort((a,b)=>Number(b.confirmed)-Number(a.confirmed)||pair.indexOf(a)-pair.indexOf(b))
 }
 if(ctx.preferences?.includes('Personal X')&&!ctx.compareParts&&typeof ScoutPriority!=='undefined'){
  shown=ScoutPriority.rank(shown,ctx)
  candidates.sort((a,b)=>Number(b.confirmed)-Number(a.confirmed)||shown.indexOf(a)-shown.indexOf(b))
 }
 if(ctx.practice){
  shown=ScoutPractice.order(shown,ctx)
  candidates.sort((a,b)=>Number(b.confirmed)-Number(a.confirmed)||shown.indexOf(a)-shown.indexOf(b))
 }
 if(ctx.profession)for(const x of candidates){
  if(!x.confirmed&&ScoutProfession.profile(ctx.profession,x))x.profileOnly=true
 }
 if(signal.aborted)throw signal.reason
 if(leads.length&&!multiple&&!needsWebsite){
  const names=new Set(shown.map(x=>norm(x.name)))
  const blocked=new Set(candidates.filter(x=>x.conflict||x.linkedinConflict||x.contactMissing||x.siteMissing||x.accountConflict&&ctx.requireX).map(x=>norm(x.name)))
  const fresh=leads.filter(x=>!names.has(norm(x.name))&&!blocked.has(norm(x.name)))
  if(fresh.length){
   const display=new Set(fresh.map(x=>norm(x.name)))
   const others=candidates.filter(x=>!display.has(norm(x.name))&&!x.confirmed)
   candidates.splice(0,candidates.length,...shown,...fresh,...others)
   ctx.similarCount=fresh.length
  }
 }
 for(const x of candidates){delete x.all;delete x.text}
 const sourcesTried=log.filter(v=>['people','work','identity','x'].includes(v.lane))
 const unavailable=v=>['limited','unavailable','deferred'].includes(v.status)
 // An unrelated lookup is not a successful search for professional profiles.
 const offline=sourcesTried.length>0&&sourcesTried.every(unavailable)||
  (ctx.profession||ctx.salesTargets||ctx.investment)&&!checked.length&&sourcesTried.some(v=>v.lane==='people'&&unavailable(v))
 const reason=multiple?'multiple':shown.length?'ok':offline&&!ctx.rechecked&&!checked.length?'offline':checked.some(x=>x.conflict)?'conflict':!checked.length||checked.every(x=>!x.productOk)?'mismatch':'missing'
 mark('contact')
 const stats={phases,profiles:new Set(list().map(x=>norm(x.name))).size,reviewed:checked.length,confirmed:shown.length,baseline:base.slice(0,3).map(x=>({name:x.name,url:x.url})),baselineMs:baseline.ms,shortlist:seek.map(x=>x.name),
  social:shown.filter(x=>x.social).length,web:sources.length,posts:social.filter(v=>ScoutSocial.xAccount(v.url)||ScoutSocial.mirror(v.url)).length}
 return baseData(reason,{ctx,candidates,stats})
}
return {search,profileURL,parse,authorLinks,linkedinRoutes,emailRequired}
})()
