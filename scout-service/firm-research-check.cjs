// Synthetic records only. Real network access is not required.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const scope=vm.createContext({URL,URLSearchParams,window:{}})
for(const f of ['scout-net','scout-social','scout-firm-research'])vm.runInContext(fs.readFileSync(__dirname+'/../'+f+'.js','utf8'),scope)
const [R,N]=vm.runInContext('[ScoutFirmResearch, OpenScout]',scope)
const c=value=>({mainsnak:{datavalue:{value}}}),ref=q=>c({id:q})
const item=(id,name,claims={})=>({id,labels:{en:{value:name}},claims})
const page=(q,title,source)=>({pageprops:{wikibase_item:q},title,ns:0,revisions:[{slots:{main:{content:source}}}]})
const source="{{Infobox company\n| founders = {{ubl|[[Morgan Sample]]|[[Casey Example]]}}\n| headquarters = Westvale\n}}\n'''Violet Fern''' is a platform for automatic orchard irrigation and soil moisture monitoring."
const records={Q11:item('Q11','Violet Fern',{P112:[ref('Q12'),ref('Q13')],P2002:[c('violetfern')]}),
 Q12:item('Q12','Morgan Sample',{P31:[ref('Q5')],P2002:[c('samplehandle')],P6634:[c('sample-contact')],P551:[ref('Q15')],P2037:[c('mint-example')]}),
 Q13:item('Q13','Casey Example',{P31:[ref('Q5')],P2002:[c('violetfern')]}),Q15:item('Q15','Eastvale')}
const topic='Find founders of orchard irrigation products. Private text nobody@invalid.example https://example.com'
const brief={ctx:{topic,role:'founder',dimensions:['orchard','irrigation'],dimensionKeys:['orchard','irrigation'],searchHints:[{label:'soil',words:['soil']}]},
 taskOK:s=>/orchard/i.test(s)&&/irrigation/i.test(s),features:s=>['orchard','irrigation'].filter(k=>s.includes(k)),roleOK:s=>/founder/i.test(s),placeOK:s=>/vale/i.test(s)}
const calls=[]
async function run({ctx={},body=source,entities=records,custom,offline=false,contract={}}={}){
 calls.length=0
 const o={b:{topic:ctx.topic||topic},norm:N.norm,tool:async(l,n,fn,fb)=>{try{return await fn()}catch(e){if(offline)return fb;throw e}},
  get:async(url,opt,ms)=>{
   const u=new URL(url),a=u.searchParams
   calls.push(u)
   assert.equal(a.get('origin'),'*')
   assert(ms>0&&ms<15000)
   if(offline)throw Error('offline')
   if(u.hostname==='www.wikidata.org'){
    const keys=a.get('ids').split('|')
    return {json:async()=>({entities:Object.fromEntries(keys.map(k=>[k,entities[k]]))})}
   }
   assert(['en.wikipedia.org','de.wikipedia.org'].includes(u.hostname))
   if(a.has('titles'))assert.equal(a.get('titles'),'Orchid Rain')
   else assert.equal(a.get('generator'),'search')
   assert(!/private|nobody|Violet|example\.com|invalid/i.test(a.get('gsrsearch')))
   return {json:async()=>({query:{pages:custom?custom(u.hostname):[page('Q11','Violet Fern',body)]}})}
  }}
 return R.discover(o,{...brief,...contract,ctx:{...brief.ctx,...ctx}})
}
;(async()=>{
 const a=await run()
 assert.equal(a.length,2)
 assert.equal(calls.length,4)
 assert.equal(a[0].name,'Morgan Sample')
 assert.equal(a[0].xAccount.handle,'samplehandle')
 assert.equal(a[0].github.login,'mint-example')
 assert.equal(a[0].url,'https://www.linkedin.com/in/sample-contact')
 assert(!a[1].xAccount)
 assert(a.every(x=>x.company.verified&&x.company.proof.url.endsWith('/Violet_Fern')&&x.company.records[0].url.endsWith('/Q11#P112')))
 assert.equal((await run({ctx:{region:'Eastvale'}})).length,1)
 assert.equal((await run({ctx:{region:'Westvale'}})).length,0)
 assert.equal((await run({ctx:{role:'investor'}})).length,0)
 assert.equal(calls.length,0)
 assert.equal((await run({ctx:{org:'A predetermined organization'}})).length,0)
 assert.equal((await run({ctx:{technical:true}})).filter(x=>x.company.verified).length,0)
 assert.equal((await run({ctx:{requireX:true}})).filter(x=>x.company.verified).length,1)
 assert.equal((await run({offline:true})).length,0)
 for(const body of [
  source.replace('founders','key_people'),
  source.replace('is a platform','does not offer a platform'),
  source.replace('is a platform','acquired a platform'),
  source.replace('is a platform','hopes to build a platform'),
  source.replace('is a platform','is a customer of a platform'),
  source.replace('orchard','forest')+'<ref>orchard irrigation</ref>',
  source.replace('is a platform','is a business. Another company offers a platform'),
  source.replace('headquarters','defunct')
 ])assert.equal((await run({body})).length,0,body)
 assert.equal((await run({entities:{...records,Q11:item('Q11','Violet Fern',{P112:[ref('Q28')]})}})).length,0)
 const past=c({time:'+2001-01-01T00:00:00Z',precision:11})
 assert.equal((await run({entities:{...records,Q12:item('Q12','Morgan Sample',{P31:[ref('Q5')],P570:[past]})}})).length,1)
 assert.equal((await run({entities:{...records,Q11:item('Q11','Violet Fern',{P112:[ref('Q12')],P576:[past]})}})).length,0)
 const german=await run({ctx:{topic:'Suche Gründer für Baumgärten und Bewässerung',dimensions:['Baumgärten','Bewässerung']},
  contract:{taskOK:s=>s.includes('Baumgärten')&&s.includes('Bewässerung'),features:()=>['Baumgärten','Bewässerung']},
  custom:h=>h.startsWith('de.')?[page('Q11','Violet Fern',"{{Infobox Unternehmen\n| Gründer = Morgan Sample\n}}\n'''Violet Fern''' bietet automatische Bewässerung für Baumgärten.")]:[]})
 assert.equal(german.length,1)
 assert(german[0].company.proof.url.startsWith('https://de.wikipedia.org/'))
 const product=await run({entities:{...records,Q71:item('Q71','Mint Leaf',{P178:[ref('Q11')]})},
  custom:()=>[page('Q71','Mint Leaf',"{{Infobox software\n| developer = Violet Fern\n}}\n'''Mint Leaf''' is a tool for orchard irrigation.")]})
 // The current developer or acquirer is not proof of who created the product.
 assert.equal(product.length,0)
 const site={...item('Q81','Orchid Rain'),sitelinks:{dewiki:{title:'Orchid Rain'}}}
 const cross=(credit,q='Q81')=>run({entities:{Q81:site},custom:host=>host.startsWith('de.')?
  [page(q,'Orchid Rain','{{Infobox Website\n| '+credit+' = River Example\n}}')]:
  [page('Q81','Orchid Rain',"{{Infobox website\n| founder = River Example\n}}\n'''Orchid Rain''' is an orchard irrigation app.\nThe app was originally developed by River Example.")]})
 assert.equal((await cross('Betreiber')).length,0)
 assert.equal((await cross('Entwickler')).length,0)
 assert.equal((await cross('Gründer','Q82')).length,0)
 const alternate=await cross('Gründer')
 assert.equal(alternate.length,1)
 assert(alternate[0].company.shared&&alternate[0].company.verified)
 console.log('PASS problem-led firm discovery, evidence, English/German, signed roles, product ownership, channels, region, bounded offline failures')
})().catch(e=>{console.error(e);process.exitCode=1})
