// Synthetic regression checks. No test names, answers or domains enter the provider.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const scope=vm.createContext({URL,URLSearchParams,window:{}})
for(const src of ['scout-social','scout-intent','scout-net','scout-ventures'])vm.runInContext(fs.readFileSync(__dirname+'/../'+src+'.js','utf8'),scope)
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
 console.log('PASS product discovery, field isolation, human-only cross-check, grouped results, limited sources and technical claims')
})().catch(e=>{console.error(e);process.exitCode=1})
