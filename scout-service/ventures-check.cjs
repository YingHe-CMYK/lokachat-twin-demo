// Synthetic regression checks. No test names, answers or domains enter the provider.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const scope=vm.createContext({URL,URLSearchParams,window:{}})
for(const src of ['scout-social','scout-market','scout-intent','scout-net','scout-ventures'])vm.runInContext(fs.readFileSync(__dirname+'/../'+src+'.js','utf8'),scope)
const {V,I,O}=vm.runInContext('({V:ScoutVentures,I:ScoutIntent,O:OpenScout})',scope)
const subject='Find founders of podcast audio editing software'
const brief=I.portrait(subject,{},O.norm,O.terms)
const pages=[['Tone Fiction','{{plainlist|\n* [[Alpha Example]]<ref>{{cite web|title=Other Person}}</ref>\n*Beta Fiction\n}}'],['Demo Audio','[[Gamma Fiction]]<br />Delta Fiction'],['Noise Inc','']].map(([title,field],i)=>({
 title,ns:0,index:i+1,pageprops:{wikibase_item:'Q'+(i+1)},
 revisions:[{slots:{main:{content:'{{Infobox company\n| name = '+title+'\n| founders = '+field+'\n| key_people = Unrelated Person\n}}\n'+title+' offers podcast audio editing software with automatic speech cleanup.'}}}]
}))
const claim=id=>({mainsnak:{datavalue:{value:{id}}}})
const rows={Q1:{claims:{P112:[claim('Q11'),claim('Q12')]}},Q2:{claims:{P856:[]}},Q11:{id:'Q11',labels:{en:{value:'Alpha Example'}},claims:{P31:[claim('Q5')]}},Q12:{id:'Q12',labels:{en:{value:'Beta Fiction'}},claims:{P31:[claim('Q43229')]}}}
let requests=0
const o={norm:O.norm,tool:async(_lane,_name,run,fallback)=>{try{return await run()}catch{return fallback}},
 get:async url=>{
  requests++
  const params=new URL(url).searchParams
  if(params.has('gsrsearch'))return {json:async()=>({query:{pages}})}
  return {json:async()=>({entities:rows})}
 }}
;(async()=>{
 const result=await V.search(o,brief)
 assert.equal(requests,4)
 assert.equal(result.length,4)
 assert.equal(result.filter(x=>x.venture.verified).length,1)
 assert.equal(result[0].name,'Alpha Example')
 assert.equal(result[1].org,'Demo Audio')
 assert(!result.some(x=>/Unrelated|Other Person/.test(x.name)))
 pages[2].title='Story Tool'
 pages[2].revisions[0].slots.main.content+='\nStory Tool was founded in 2020 by brothers First and Second Example, both engineers.'
 const line=await V.search(o,brief)
 assert.equal(line.length,5)
 assert(line.some(x=>x.name==='Second Example'))
 assert(!line.some(x=>x.name==='First Example'))
 pages.pop()
 const strict=await V.search(o,{...brief,ctx:{...brief.ctx,technical:true}})
 assert(!strict.some(x=>x.venture.verified))
 const down=await V.search({...o,get:async url=>{if(url.includes('wikidata'))throw Error('offline');return o.get(url)}},brief)
 assert.equal(down.length,4)
 assert(!down.some(x=>x.venture.verified))
 const skip=await V.search(o,{...brief,ctx:{...brief.ctx,role:'investor'}})
 assert.equal(skip.length,0)
 const labels=['drones','medical supplies','field deployment','Africa']
 const features=s=>labels.filter((k,i)=>[/\bdrones?\b/i,/blood|vaccine|medical supplies/i,/deliver|transport/i,/Rwanda|Ghana|Africa/i][i].test(s))
 const ops={features,taskOK:s=>features(s).length===labels.length,
  ctx:{business:true,role:'founder',dimensions:labels,dimensionKeys:labels,topic:'Find founders operating medical drone deliveries in Africa'}}
 const deliveryPage=(body,field='Alpha Example')=>({title:'Example Logistics (transport company)',ns:0,index:0,pageprops:{wikibase_item:'Q1'},
  revisions:[{slots:{main:{content:'{{Infobox company\n| founder = '+field+'\n| headquarters_location = Ghana\n}}\n'+body}}}]})
 const lookup=async body=>V.search({...o,get:async url=>url.includes('en.wikipedia.org')?{json:async()=>({query:{pages:[deliveryPage(body)]}})}:o.get(url)},ops)
 const outcome='Example Logistics delivered 750 blood products by drone to hospitals in Rwanda.'
 const real=await lookup('Example Logistics operates delivery drones and is headquartered in Ghana.\n'+outcome)
 assert.equal(real.length,1)
 assert.equal(real[0].personId,'Q11')
 assert.equal(real[0].place,'')
 assert.equal(real[0].org,'Example Logistics')
 assert.equal(real[0].about,outcome)
 assert.equal(real[0].venture.verified,true)
 assert(real[0].venture.proof.excerpt.includes(outcome))
 for(const body of [
  'Example Logistics delivered vaccines by drone in Southern Europe. Its headquarters are in Ghana.',
  'Example Logistics from Ghana delivered vaccines by drone to hospitals in Europe.',
  'Example Logistics plans to deliver vaccines by drone to Rwanda.',
  'Example Logistics headquarters in Ghana announced that it delivered vaccines by drone in Germany.',
  'Example Logistics delivered mock blood by drone to hospitals in Ghana.',
  'Example Logistics did not deliver blood by drone in Ghana.',
  'Another Company delivered vaccines by drone in Ghana.',
  'Example Logistics entered an agreement to deliver vaccines by drone in Ghana.',
  'Example Logistics has a distribution center in Ghana. Its drones deliver medical supplies in Japan.'
 ])assert.equal((await lookup(body)).length,0,body)
 if(process.argv.length>2){
  const command=require('node:util').promisify(require('node:child_process').execFile)
  const get=async(url,opt,ms)=>{
   assert(['en.wikipedia.org','www.wikidata.org'].includes(new URL(url).hostname))
   const {stdout}=await command('curl',['--compressed','--max-time',String(ms/1000),'-fsS','-H','Origin: https://yinghe-cmyk.github.io',url],{maxBuffer:12000000})
   return {json:()=>JSON.parse(stdout)}
  }
  const tool=async(lane,label,fn,fallback)=>{try{return await fn()}catch(e){if(e.code==='ERR_ASSERTION')throw e;console.log(label,e.stderr?.slice(-100)||e.message.slice(0,75));return fallback}}
  for(const topic of process.argv.slice(2)){
   const portrait=I.portrait(topic,{},O.norm,O.terms)
   const found=await V.search({b:{topic},norm:O.norm,tool,get},portrait)
   console.log(JSON.stringify({ctx:portrait.ctx,results:found.filter(x=>x.venture.verified).map(x=>({name:x.name,org:x.org,personId:x.personId,proof:x.venture.proof,record:x.venture.record}))}))
   if(!found.some(x=>x.venture.verified))process.exitCode=1
  }
 }
 console.log('PASS product discovery, field isolation, human-only cross-check, grouped results, limited sources and technical claims')
})().catch(e=>{console.error(e);process.exitCode=1})
