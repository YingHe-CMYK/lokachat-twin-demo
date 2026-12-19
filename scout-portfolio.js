// Match stage and vertical on *one* investment. Do not combine evidence from
// unrelated deals, or infer that a listed partner led the round.
const ScoutPortfolio=(()=>{
 const groups=[
  ['document workspace','协作文档','如何判断个人使用开始转为团队协作？','Which signal shows individual use has turned into team adoption?'],
  ['spreadsheet apps','表格应用','从表格迁到团队应用时，哪个环节最能推动付费？','What drives a team to pay when moving beyond spreadsheets?'],
  ['workflow automation','流程自动化','做垂直协作软件，先打通哪个审批环节最容易让团队留下来？','Which approval workflow would you validate first to retain teams?'],
  ['automated timekeeping','自动工时管理','如何证明节约的工时足以让团队长期付费？','How would you prove the time saved justifies a recurring team plan?'],
  ['collaborative design','协同设计','如何判断协作功能在带来自然增长？','How would you measure adoption through collaboration?']
 ]
 const type=d=>groups.find(g=>d.topics.includes(g[0]))
 async function search({b,tool,get,norm,valid},brief){
  const {ctx,taskOK,roleOK}=brief
  if(!/investor|partner/.test(ctx.role)||!ctx.dimensions.length||ctx.region||!roleOK('Partner'))return []
  if(/领投|主导投资|个人出资|天使投资人|lead investor|personally funded|angel investor|led (?:the )?(?:round|investment)/i.test(b.topic))return []
  const data=await tool('work','First Round · portfolio',async()=> (await get('scout-portfolio.json?v=people6')).json(),null)
  if(!data||ctx.org&&norm(ctx.org)!==norm(data.org))return []
  const deals=new Map()
  for(const d of data.deals){
   const text=[d.company,d.stage,...d.category,...d.topics,type(d)?'productivity':''].join(' ')
   if(!taskOK(text))continue
   for(const name of d.partners){
    const p=data.partners[name]
    if(!p||!valid(p.url)||!valid(d.url)||ctx.name&&norm(name)!==norm(ctx.name))continue
    if(!deals.has(name))deals.set(name,[])
    deals.get(name).push({...d,text})
   }
  }
  if(!deals.size)return []
  const roster=await tool('identity','First Round · team',async()=>{
   const s=await (await get('https://www.firstround.com/team/',{},6500)).text()
   if(!s.includes('/team/investing/'))throw Error('roster')
   return s
  },'')
  const rows=[]
  for(const [name,ds] of deals){
   const p=data.partners[name], live=!!roster
   if(live&&!roster.includes(new URL(p.url).pathname.replace(/\/$/,'')))continue
   ds.sort((a,b)=>brief.preference(b.text).length-brief.preference(a.text).length||Number(!!type(b))-Number(!!type(a)))
   const d=ds[0],handle=ScoutSocial.xAccount(p.x)
   const detail=ds.slice(0,3).map(v=>[v.company,v.stage,type(v)&&b.cn?type(v)[1]:v.topics[0]||v.category[0]].filter(Boolean).join(' · ')).join(' / ')
   const title='Partner - '+data.org
   rows.push({via:'portfolio',name,org:data.org,url:p.li||p.url,place:'',jobs:[title],headline:title,text:d.text,about:detail,
    deal:{date:data.date,live,company:d.company,question:type(d)?.slice(2),count:ds.length,direct:type(d)?.[0]==='document workspace',
     proof:{title:data.org+' · '+d.company,url:d.url,excerpt:detail},records:[{title:name+' · '+data.org,url:p.url},
      ...ds.slice(0,3).filter(v=>valid(v.site)).map(v=>({title:v.company,url:v.site}))]},
    xAccount:handle?{url:'https://x.com/'+handle,handle,source:p.url,method:'firm'}:null})
  }
  return rows
 }
 return {search}
})()
