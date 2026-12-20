// Recovery is optional and local. A historical record cannot establish a
// current role, willingness to trade, recent posts or current email address.
const ScoutMarketIndex=(()=>{
 const limited=o=>o.log?.some(v=>['Exa · web','Exa · pages'].includes(v.name)&&['limited','unavailable'].includes(v.status))
 const link=u=>/^https:\/\/[a-z0-9.-]+\//i.test(u)
 const root=u=>new URL(u).hostname.replace(/^www\./,'')
 const separate=(a,b)=>link(a)&&link(b)&&root(a)!==root(b)
 async function read(o){
  if(o.signal?.aborted)return
  try{
   const data=await (await o.get('./scout-market-index.json?v=people26',{},3000)).json()
   if(/^\d{4}-\d\d-\d\d$/.test(data?.asOf)&&['tasks','deals','hints'].every(k=>Array.isArray(data[k])))return data
  }catch{} // Live results are still usable when the index is unavailable.
 }
 async function load(o){
  return limited(o)?read(o):undefined
 }
 // Only ID pointers may be used when the live provider is healthy.
 async function postPointers(o){return (await read(o))?.hints||[]}
 function mark(x,asOf){
  x.operator.asOf=asOf
  x.operator.archived=x.operator.live
  x.operator.live=[]
  return x
 }
 function records(data,p){
  if(!data||p.market!=='cash'||p.type&&p.type!=='business'||p.needs.length!==1||
   !['vet','funds'].includes(p.need)||p.job||p.founder||p.handsOn||p.tooSpecific||
   p.proof&&!['ads','billing'].includes(p.proof)||p.software&&p.need!=='vet')return []
  const grouped=new Map()
  for(const {name,org,skill,source,credit,account} of data.tasks){
   if(!separate(source.url,credit.url)||skill.key!==p.need||![skill.speaker,skill.author].includes(name)||
    p.proof==='ads'&&!skill.ad||p.proof==='billing'&&!skill.billing||p.software&&!(skill.software&&skill.billing)||
    p.need==='funds'&&!skill.capital||p.need==='vet'&&!skill.ad&&!skill.billing)continue
   const id=[name,org,source.url].join('|')
   if(grouped.has(id))continue
   const row=v=>({...v,guest:root(v.url),intro:[v.title,v.scope].filter(Boolean).join(" "),indexed:true})
   const saved={name,org,role:'',asOf:data.asOf,records:[{...row(source),skill:{...skill,url:source.url}},row(credit)]}
   if(account&&/^[a-z0-9_]{1,15}$/.test(account.handle)&&account.sources?.length&&account.sources.every(v=>link(v.url))){
    saved.account={social:{handle:account.handle,url:'https://x.com/'+account.handle,source:account.sources[0].url},evidence:account.sources}
   }
   grouped.set(id,saved)
  }
  return [...grouped.values()]
 }
 function brokerRows(data,p){
  if(!data||p.market!=='cash'||p.job||p.founder||p.software||p.tooSpecific)return []
  return data.deals.filter(b=>Number.isSafeInteger(b.count)&&b.count>0&&b.checks?.length&&b.checks.every(v=>separate(v.url,b.url)))
   .map(b=>({...b,asOf:data.asOf,excerpt:b.title}))
 }
 // A previous buyer statement can only supplement a marketplace independently
 // rediscovered in this search. Never infer a purchase from a team biography.
 function buyer(leads,p,cn){
  if(p.market!=='cash'||p.type!=='receivables'||p.needs.length!==1||p.need!=='buyer'||
   p.proof||p.job||p.founder||p.handsOn||p.person||p.count||p.software||p.tooSpecific)return
  for(const x of leads){
   const b=x.operator.counterparty
   if(!b||!b.reviewed||!b.published||!separate(b.proof,b.team)||!x.operator.live.length)continue
   const {name,org,why,ask,team}=b
   const topic=cn?'机构买入应收款':'Institutional receivables purchases'
   const occupation=org+' · '+(cn?'受访买方代表':'Buyer representative')
   const proof={url:b.proof,title:b.published+' · Institutional Investor',excerpt:why}
   const scope=cn?'采访记录了机构当时的买入行为，官网核对姓名与机构。无法据此判断今天是否愿意出价。':'The interview describes past purchases. The official page corroborates affiliation only. Current buying interest is unknown.'
   const live=[proof,{url:team,title:org+(cn?' · 团队页':' · team')}]
   return mark({name,org,occupation,headline:occupation,kind:'operator',proof,url:proof.url,evidence:live.slice(),text:why,
    operator:{topic,scope,why,ask,refs:[],live,team,priority:1,proximity:1,work:['buyer'],model:'receivables'},
    missing:[],pref:[],relevant:[topic],eligible:true,confirmed:true,supported:true},b.reviewed)
  }
 }
 return {limited,load,postPointers,records,mark,brokerRows,buyer}
})()
