import assert from 'node:assert/strict'
import {lookup,authorLinks,official,choose,rules} from './manual.mjs'
const state={type:'item',id:'Q109',labels:{en:{value:'Printly'}},sitelinks:{enwiki:{title:'Printly (application)'}}}
const claim=value=>({mainsnak:{datavalue:{value}}})
const product=(url='https://printly.org/')=>({...state,claims:{P31:[claim({id:'Q4830453'})],P856:[claim(url)]}})
assert.equal(official(product()).site,'https://printly.org')
for(const url of ['https://printly.org/preview','https://anything.org','https://internal.test','https://printly.org:/','http://printly.org','https://printly.org@host.test','https://printly.org./','https://127.0.0.1/'])assert(!official(product(url)))
assert(!official({...state,claims:{...product().claims,P31:[claim({id:'Q5'})]}}))
const about='<p>Printly was created by <a href="https://annelee.net/">Anne Lee</a>, with help from <a href="https://gregbell.com">Greg Bell</a></p>'
assert.deepEqual(authorLinks(about,'Printly').map(a=>a.name),['Anne Lee'])
for(const h of [about.replace('Printly','Other'),about.replace('created by','reviewed by'),about.replace('created by','not created by'),about.replace('annelee','another')])assert.equal(authorLinks(h,'Printly').length,0)
const test=rules('User-agent: *\nDisallow: /help/staff/\nDisallow: /pay/*\nUser-agent: OtherAgent\nDisallow: /')
assert(test('/help/manual')&&!test('/help/staff/news')&&!test('/pay/hi'))
assert.deepEqual(choose(['/admin/publish','/help/newsletters','/help/publishing-content','/help/paywall','/help/previews'],[['publish','newsletter'],['preview']]),['/help/publishing-content','/help/previews'])
const topics=[['publish','newsletter'],['preview','paid']]
const log=[]
function read(url,opts){
 const u=new URL(url)
 const payload=(body,t)=>new Response(body,{headers:{'content-type':t}})
 if(u.hostname==='www.wikidata.org')return Response.json({entities:{Q109:product()}})
 assert.equal(u.origin,'https://printly.org')
 assert.equal(opts.redirect,'manual')
 log.push(u.pathname)
 if(u.pathname==='/robots.txt')return payload('User-agent: *\nDisallow: /help/preview','text/plain')
 if(u.pathname==='/about/')return payload(about,'text/html')
 if(u.pathname==='/sitemap.xml')return payload('<urlset><loc>https://fake.example/help/preview</loc><loc>https://printly.org/help/preview</loc><loc>https://printly.org/help/publish</loc></urlset>','application/xml')
 if(u.pathname==='/help/publish')return payload('<article><script>publish a secret</script>Publish a newsletter to your subscribers.</article>','text/html')
 throw Error('unexpected path')
}
for(const args of [['https://printly.org',topics],['Q109',[['https://printly.org']]],['Q109',[[]]]])assert.equal(await lookup(...args,read),null)
assert.equal(log.length,0)
const result=await lookup('Q109',topics,read)
assert.deepEqual(result.docs.map(d=>d.snippets),[['Publish a newsletter to your subscribers.']])
assert.deepEqual(log.sort(),['/about/','/help/publish','/robots.txt','/sitemap.xml'])
console.log('PASS verified product domain, bounded sitemap traversal, explicit founder links, conflicting credits, robots, script removal')
