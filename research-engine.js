// Independent local passes over the public Exchange index. No user text leaves the browser.
const Research=(()=>{
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const terms=s=>norm(s).match(/[a-z0-9]+/g)||[]
const stop=new Set(('a the for in who with from is we i are and on my to about at go of how please want can help person find looking me this founder founders behind company team an it has by you ai ceo cto cmo coo chief contact reach out would like up explore talk discuss speak introduce product tech technical technology lead leads head meet need working responsible partnership partnerships integration integrations partnership operations marketing growth business development decision maker sales channel distribution that building companies could should us owns handles builds building startup startups').split(' '))
const tags=[
 ['restaurants',/餐厅|餐饮|restaurant|hospitality/,/restaurant|hospitality|dining|food service/],
 ['table management',/桌位管理|餐位管理|table management/,/table management|table inventory|seating management/],
 ['reservations',/订座|订位|table reserv/,/reservations|table booking/],
 ['payment recovery',/支付失败|被动流失|payment recovery|failed payments|involuntary churn/,/failed payments|failed transactions|payment recovery|involuntary churn|payment failures/],
 ['language learning',/语言学习|学外语|学英语|language learning|learn a language/,/language learning|learn a language|speaking practice|learn english/],
 ['voice',/语音|电话|来电|voice|phone call/,/voice|phone call|inbound call/],
 ['reception',/接听|接电|前台|接待|接线|receptionist|answer calls/,/receptionist|answer.{0,15}calls|picks up.{0,12}phone/],
 ['buying signals',/购买意向|意向信号|buying (intent|signals)/,/buying|intent signal/],
 ['Australia',/澳大利亚|澳洲|australia/,/australia/],
 ['appointments',/预约|排期|appointments?|scheduling/,/appointments?|scheduling|bookings?/],
 ['home services',/家政|上门服务|家庭服务|home service/,/home service|contractors|hvac|plumbing/],
 ['water leaks',/漏水|泄漏|水务|water leak|leak detection/,/water|leak detection/],
 ['sales',/销售|获客|外呼|sales|prospecting|outbound/,/sales|prospect|warm leads|outbound/],
 ['health',/医疗|诊所|health|clinic/,/health|medical|clinic/],
 ['model routing',/模型路由|llm.{0,9}rout/,/llm.{0,24}rout|model rout/],
 ['trusted execution',/\btee\b|可信执行/,/\btee\b|trusted execution/],
 ['consciousness',/意识模型|consciousness/,/consciousness/]
]
const roles=[
 ['CTO',/\bcto\b|chief technology|技术负责人|技术联创|技术合伙|技术总监|技术创始|技术联合|技术对接|technical (?:co.?founder|lead|head)|engineering lead/],
 ['CMO',/\bcmo\b|chief marketing|市场负责|营销负责|增长负责|marketing (?:lead|head)|head of marketing/],
 ['COO',/\bcoo\b|运营负责|运营总|chief operating|head of operations|operations lead/],
 ['CEO',/\bceo\b|首席执行|执行总裁|chief executive/],
 ['CFO',/\bcfo\b|财务负责|chief financial/]]
const rolePatterns={CTO:/\bcto\b|chief technology officer/,CMO:/\bcmo\b|chief marketing officer/,COO:/\bcoo\b|chief operating officer/,CEO:/\bceo\b|chief executive officer/,CFO:/\bcfo\b|chief financial officer/}
const purposes=[
 ['technical integration',/对接技术|集成|接口|接入|技术|\bapi\b|integrat|technical|engineering/,'CTO'],
 ['operations',/运营|operations/,'COO'],
 ['distribution',/渠道|营销|分发|推广|增长|市场|distribution|marketing|channel|growth/,'CMO'],
 ['financing',/融资|投资|出资|funding|invest|financ/,'CEO'],
 ['partnership',/合作|partnership|partner|collaborat/,'CEO']]
function brief(raw){
 const q=norm(raw),role=roles.find(([,re])=>re.test(q))?.[0]||''
 const intent=purposes.find(([,re])=>re.test(q))
 const verify=/核实|核验|是否.{0,9}本人|同一个人|自称|verify|confirm.{0,28}identity|same person|legitimate|claimed to be|claims? to be|背景调查/.test(q)
 const labels=tags.filter(([,re])=>re.test(q)).map(([label])=>label)
 const domains=[...new Set(q.match(/(?:[a-z0-9-]+\.)+[a-z]{2,}(?![a-z])/g)||[])].map(d=>d.replace(/^www\./,''))
 const goal=purposes.find(([,re,code])=>re.test(q)&&code!==role)?.[0]||intent?.[0]||'introduction'
 const needs=role||intent?.[2]||''
 return {q,role,needs,goal,verify,labels,domains,words:[...new Set(terms(q).filter(w=>!stop.has(w)&&w.length>2))],
 conflict:labels.includes('consciousness')&&(labels.includes('model routing')||labels.includes('trusted execution')),
 alias:/化名|名为|别名|曾用名|代号|网名|alias|本人|同一人|same person|pseudonym/.test(q)}
}
function index(rows){
 return rows.map(x=>({i:x.i,domain:x.domain,name:norm(x.name),org:norm(x.nameOrg),team:x.team,role:norm(x.role),bio:norm(x.founder_bio),text:norm(x.description+' '+x.category)}))
}
function scan(lane,rows,b){
 const out={},padded=' '+terms(b.q).join(' ')+' '
 const phrase=s=>terms(s).some(w=>w.length>2&&!stop.has(w))&&padded.includes(' '+terms(s).join(' ')+' ')
 for(const x of rows){
  if(lane==='identity'){
   const same=b.q.trim()===x.org||b.q.trim()===x.domain
   const person=!x.team&&(b.q.trim()===x.name||x.name.includes(' ')&&phrase(x.name))
   const org=same||b.domains.includes(x.domain)||x.org.length>2&&!stop.has(x.org)&&!['voice','health','water','learning','language','sales','agents','support','security','model','platform','agent','pilot','router','home','research','email','cloud','data','contact','growth','founders'].includes(x.org)&&phrase(x.org)
   if(org||person)out[x.i]={org,person,weight:person?120:same||b.domains.includes(x.domain)?100:Math.min(90,50+x.org.length)}
  }else if(lane==='fit'){
   const hits=tags.filter(([label,,re])=>b.labels.includes(label)&&re.test(x.text)).map(([label])=>label)
   const words=b.words.filter(w=>x.text.includes(w)||x.org.includes(w)||x.name.includes(w))
   if(hits.length||words.length)out[x.i]={hits,words}
  }else if(lane==='role'){
   const re=rolePatterns[b.needs]
   const exact=re&&re.test(x.role)
   const owns=b.goal==='distribution'&&/\b(leads?|heads?|runs?|head of|in charge of) (?:growth|marketing|partnerships|distribution)\b/.test(x.bio)&&x.bio.includes(x.org)
   // A former employer in a biography is not a current title.
   const bio=re&&re.test(x.bio.split(/[.;\n]|previously|formerly|prior to|\bex-/)[0])&&x.bio.split(/[.;\n]/)[0].includes(x.org)
   if(!x.team)out[x.i]={hit:exact?'title':bio?'bio':!b.role&&owns?'responsibility':'',source:!!x.bio,leader:/\bceo\b/.test(x.role)}
  }
 }
 return out
}
function combine(rows,b,[identity,fit,role],omitted=[]){
 const matches=Object.values(identity),best=Math.max(0,...matches.map(v=>v.weight))
 const explicitCompany=matches.some(m=>m.org),explicitPerson=matches.some(m=>m.person)
 const anchored=best>0
 const all=[]
 for(const x of rows){
  const i=x.i,id=identity[i],f=fit[i],r=role[i]
  if(omitted.includes(i))continue
  if(anchored&&(!id||id.weight<best&&!id.person))continue
  if(!anchored){
   const requiresSector=b.labels.filter(t=>['restaurants','table management','home services','Australia','payment recovery','water leaks','health'].includes(t))
   if(!requiresSector.every(t=>f?.hits.includes(t)))continue
   if(b.verify||b.domains.length)continue
   if(b.labels.length?!(f?.hits.length>=Math.ceil(b.labels.length*0.66)):!f?.words.length||f.words.length<Math.min(2,b.words.length))continue
  }
  const score=(id?.weight||0)+(f?.hits.length||0)*20+(f?.words.length||0)*2+(r?.hit?13:0)+(r?.leader?2:0)+(r?3:0)
  all.push({i,score,hit:r?.hit||'',hits:f?.hits||[],named:!!id?.person})
 }
 all.sort((a,c)=>c.score-a.score||a.i-c.i)
 const hardGap=!!(b.role&&!all.some(a=>a.hit))
 const conflicted=(b.domains.length>0&&explicitPerson&&!rows.some(x=>identity[x.i]?.person&&b.domains.includes(x.domain)))||explicitCompany&&explicitPerson&&!matches.some(v=>v.org&&v.person)
 const blocked=b.verify||b.conflict||conflicted||!!hardGap
 const candidates=all.filter(a=>!b.role||hardGap||a.hit)
 const picks=[],seen=new Set()
 for(const a of candidates){const x=rows[a.i];if(!anchored&&seen.has(x.domain))continue;seen.add(x.domain);picks.push(a);if(picks.length===3)break}
 return {picks,count:all.length,anchored,blocked,hardGap:!!hardGap,conflicted,
 counts:[Object.keys(identity).length,Object.keys(fit).length,Object.values(role).filter(x=>x.hit).length]}
}
return {brief,index,scan,combine,lanes:['identity','fit','role']}
})()
if(typeof module!=='undefined')module.exports=Research
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
 let rows
 onmessage=({data:{lane,index,brief,id}})=>{if(index)rows=index;postMessage({id,result:Research.scan(lane,rows,brief)})}
}
