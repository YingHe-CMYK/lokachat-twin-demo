// Synthetic product-origin records. These tests exercise both discovery paths.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const scope=vm.createContext({URL,URLSearchParams,window:{}})
for(const f of ['scout-net','scout-social','scout-firm-research','scout-ventures'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),scope)
const [R,V,N]=vm.runInContext('[ScoutFirmResearch,ScoutVentures,OpenScout]',scope)
const snak=value=>({mainsnak:{datavalue:{value}}}),ref=id=>snak({id})
const item=(id,label,claims={})=>({id,labels:{en:{value:label}},claims})
const page=(id,title,body)=>({title,ns:0,pageprops:{wikibase_item:id},revisions:[{slots:{main:{content:body}}}]})
const product="{{Infobox software\n|developer = [[Sample Buyer]]\n}}\n'''Leaf Lens''' is a soil moisture analysis app owned by Sample Buyer. It uses soil measurements to automate orchard irrigation.\nThe app was developed by [[Orchid Lab]], a company led by founder Robin Sample, who designed Leaf Lens.<ref>{{cite news | title=Orchid Lab launches Leaf Lens for farmers | url=https://press.example.org/launch }}</ref>"
const company="{{Infobox company\n| founder = [[Robin Sample]]\n| key_people = Alex Buyer\n}}\n'''Orchid Lab''' is a software developer."
const buyer="{{Infobox company\n| founder = Alex Buyer\n}}\n'''Sample Buyer''' is a financial institution. It acquired Leaf Lens. The app offers orchard irrigation and soil measurement software."
const entities={Q11:item('Q11','Leaf Lens',{P178:[ref('Q99')]}),Q99:item('Q99','Sample Buyer',{P112:[ref('Q91')]}),
 Q91:item('Q91','Alex Buyer',{P31:[ref('Q5')]}),Q12:item('Q12','Orchid Lab',{P856:[snak('https://orchid.example.org/')]}),
 Q61:item('Q61','Robin Sample',{P31:[ref('Q5')],P6634:[snak('sample-researcher')]})}
const brief={ctx:{business:true,topic:'Find founders of orchard irrigation products',query:'orchard irrigation software',role:'founder',dimensions:['orchard','irrigation'],dimensionKeys:['orchard','irrigation']},
 taskOK:s=>/orchard/i.test(s)&&/irrigation/i.test(s),features:s=>['orchard','irrigation'].filter(k=>s.includes(k)),roleOK:s=>/founder/i.test(s)}
async function run({body=product,firm=company,rows=entities,ctx={},onlyBuyer=false,search=R.discover}={}){
 const o={valid:N.valid,norm:N.norm,tool:async(l,n,f)=>f(),exa:async(l,q,t,sites)=>{
  assert.deepEqual(Array.from(sites),['https://orchid.example.org/'])
  return [{url:sites[0],text:'We developed Leaf Lens for farmers.'}]
 },get:async url=>{
  const u=new URL(url),a=u.searchParams
  if(u.hostname==='www.wikidata.org')return {json:()=>({entities:Object.fromEntries(a.get('ids').split('|').map(k=>[k,rows[k]]))})}
  assert.equal(u.hostname,'en.wikipedia.org')
  if(a.has('titles')){
   assert.equal(a.get('titles'),'Orchid Lab')
   return {json:()=>({query:{pages:[page('Q12','Orchid Lab',firm)]}})}
  }
  return {json:()=>({query:{pages:[onlyBuyer?page('Q99','Sample Buyer',buyer):page('Q11','Leaf Lens',body)]}})}
 }}
 return search(o,{...brief,ctx:{...brief.ctx,...ctx}})
}
;(async()=>{
 const [x]=await run()
 assert.equal(x.name,'Robin Sample')
 assert.equal(x.org,'Orchid Lab')
 assert.equal(x.url,'https://en.wikipedia.org/wiki/Orchid_Lab')
 assert.equal(x.company.verified,true)
 assert.equal(x.company.proof.url,'https://en.wikipedia.org/wiki/Leaf_Lens')
 assert.equal(x.company.records.find(r=>r.url.endsWith('/launch')).excerpt,'Orchid Lab launches Leaf Lens for farmers')
 assert.equal(x.company.records.find(r=>r.url.includes('orchid.example.org')).excerpt,'We developed Leaf Lens for farmers.')
 assert.equal((await run({rows:{...entities,Q12:item('Q12','Orchid Lab',{P112:[ref('Q61')]})}}))[0].url,'https://www.linkedin.com/in/sample-researcher')
 for(const config of [
  {body:product.replace('launches Leaf Lens','acquired Leaf Lens')},
  {body:product.replace('launches Leaf Lens','launches Cloud Reader')},
  {body:product.replace('Orchid Lab launches','Sample Buyer launches')},
  {body:product.replace('developed by','purchased by')},
  {body:product.replace('founder Robin Sample','director Robin Sample')},
  {body:product.replace('https://press.example.org/launch','javascript:bad')},
  {firm:company.replace('founder','key_people')},
  {rows:{...entities,Q12:item('Q12','Orchid Lab',{P112:[ref('Q91')]})}},
  {ctx:{requireX:true}},{ctx:{technical:true}},{ctx:{region:'Other city'}}
 ])assert.equal((await run(config)).length,0)
 for(const search of [R.discover,V.search]){
  const matches=await run({onlyBuyer:true,search})
  assert(!matches.some(r=>r.company?.verified||r.venture?.verified),'No founder credit by acquisition')
 }
 const show=(id,description)=>({trackName:'Robin Sample, founder of Orchard Lab',description,collectionId:id,
  collectionName:'Example Interview '+id,trackViewUrl:'https://podcasts.apple.com/us/podcast/fiction/id'+id+'?i='+id})
 const direct=show(11,'Robin Sample on Twitter: @verified_guest')
 const guest=show(21,"TODAY’S GUEST:\nTWITTER: https://twitter.com/verified_guest\nCONTACT:\nTWITTER: https://twitter.com/the_host")
 const interview=async(results,verified=true)=>{
  const row={name:'Robin Sample',personId:'Q141',org:'Orchard Lab',url:'https://www.wikidata.org/wiki/Q141',company:{verified,records:[]}}
  const o={norm:N.norm,valid:N.valid,tool:async(l,n,f)=>f(),get:async url=>{
   assert.equal(new URL(url).searchParams.get('term'),'Sample Orchard Lab')
   return {json:()=>({results})}
  }}
  await R.contacts(o,{business:true,topic:'Find their personal profile'},[row],Date.now()+5000)
  return row
 }
 const guestRecord=await interview([direct,guest])
 assert.equal(guestRecord.url,'https://x.com/verified_guest')
 assert.equal(guestRecord.company.records.length,2)
 for(const rows of [[direct],[guest],[direct,direct],[direct,show(22,'Twitter: @verified_guest')],
  [direct,show(23,'Robin Sample on Twitter: @somebody_else')],[direct,{...guest,trackName:'Robin Other, founder of Orchard Lab'}],
  [direct,guest,show(24,'Robin Sample on Twitter: @somebody_else')]])assert(!(await interview(rows)).xAccount)
 assert(!(await interview([direct,guest],false)).xAccount)
 console.log('PASS linked creator, external release, official site, ambiguous role, identity mismatch, acquisition and task constraints')
})().catch(e=>{console.error(e);process.exitCode=1})
