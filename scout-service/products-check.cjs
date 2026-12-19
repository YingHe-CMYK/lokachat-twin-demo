'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict')
const source=name=>fs.readFileSync(__dirname+'/../scout-'+name+'.js','utf8')
const net=source('net')
const {norm,terms,valid}=eval(net.slice(net.indexOf('const tidy='),net.indexOf('function host('))+'\n;({norm,terms,valid})')
const ScoutIntent=eval(source('intent')+'\n;ScoutIntent')
const ScoutSocial=eval(source('social')+'\n;ScoutSocial')
const PeopleScout=eval(source('linkedin')+'\n;PeopleScout')
const ScoutProducts=eval(source('products')+'\n;ScoutProducts')
const founder={full_name:'Jean Morris',title:'Co-founder / CTO',founder_bio:'I built our editing engine.',is_active:true,
 linkedin_url:'https://www.linkedin.com/in/example-jean/',x_url:'https://x.com/example_jean'}
const company={name:'Example Studio',slug:'example-studio',status:'Active',website:'https://example.org/',
 url:'https://www.ycombinator.com/companies/example-studio',founders:[founder],all_locations:'New York',
 one_liner:'Podcast production software',long_description:'Automatic podcast editing with AI audio enhancement and background noise removal.'}
const launch={title:'Example Studio',body:'Deploy open-source language models in production using LLM inference. Run open models at scale.',url:'https://www.ycombinator.com/launches/Ex-sample'}
async function search(rows,query='找做播客音频后期工具的创始人',integrate=false){
 const brief=ScoutIntent.portrait(query,{},norm,terms)
 const log=[]
 const get=async(url,opt,ms)=>{
  assert(ms>0&&ms<=20000)
  assert.match(url,/^https:\/\/devasheeshg\.github\.io\/yc-api\/(?:meta|tags\/[\w-]+)\.json$/)
  log.push(url)
  if(url.endsWith('/meta.json'))return {json:async()=>({tags:{podcasts:{count:7},'open-source':{count:160},infrastructure:{count:190},'../wrong':{count:2}}})}
  return {json:async()=>rows}
 }
 const o={get,norm,terms,valid,tool:(lane,n,fn)=>fn()}
 if(integrate)return PeopleScout.search({...o,b:{topic:query},signal:new AbortController().signal,
  log:[{lane:'people',status:'limited'}],progress:()=>{},started:performance.now(),exa:async()=>[],decide:async()=>({})})
 const data=await ScoutProducts.search(o,brief)
 assert(log.length<=4)
 return data
}
;(async()=>{
 const integrated=await search([{...company,launches:[launch]}],'找部署开源模型的创始人',true)
 assert.equal(integrated.reason,'ok')
 assert.equal(integrated.candidates[0].kind,'yc')
 assert(integrated.candidates[0].evidence.some(e=>e.url===launch.url))
 const candidates=await search([company])
 assert.equal(candidates.length,1)
 const x=candidates[0]
 assert.equal(x.name,founder.full_name)
 assert.equal(x.catalog.source,company.url)
 assert.equal(x.catalog.site,company.website)
 assert.equal(x.catalog.social.handle,'example_jean')
 assert.match(x.about,/our editing engine/)
 assert.match(x.headline,/CTO/)
 assert.equal((await search([{...company,launches:[launch]}],'找部署开源模型的创始人'))[0].catalog.launch,launch.url)
 assert.equal((await search([{...company,launches:[{...launch,title:'Different Product'}]}],'找部署开源模型的创始人')).length,0)
 assert.equal((await search([{...company,founders:[founder,{...founder,full_name:'Another Person'}]}])).length,0)
 for(const changes of [{status:'Inactive'},{url:'https://www.ycombinator.com/companies/other'},{website:'javascript:alert(1)'},{founders:[]},
  {long_description:'Stream audio and listen to podcasts.'}]){
  assert.equal((await search([{...company,...changes}])).length,0)
 }
 for(const changes of [{is_active:false},{title:'Former founder'},{linkedin_url:'https://example.com/profile'},{full_name:'Test'}]){
  assert.equal((await search([{...company,founders:[{...founder,...changes}]}])).length,0)
 }
 assert.equal((await search([{...company,x_url:founder.x_url}]))[0].catalog.social,null)
 assert.equal((await search([company],'Find early stage investors')).length,0)
 console.log('PASS topic search, official links, product and founder evidence, launch, ambiguous and inactive profiles')
})().catch(e=>{console.error(e);process.exitCode=1})
