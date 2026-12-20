'use strict'
// Synthetic public registry responses. No transport, browser or credentials.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {test}=require('node:test')
const scope=vm.createContext({URL})
for(const name of ['social','academic-links'])vm.runInContext(fs.readFileSync(require.resolve('../scout-'+name+'.js'),'utf8'),scope)
const A=vm.runInContext('ScoutAcademicLinks',scope)
const id='0000-0000-0000-0001',url='https://orcid.org/'+id
const proof={url:'https://doi.org/10.1234/example'}
const author=(extra={})=>({confirmed:true,supported:true,name:'Jamie Reed',org:'Cedar University',url,proof,paperEvidence:proof,
 paperRecord:{url:'https://openalex.org/W42'},evidence:[proof],...extra})
function link(value,n=1,extra={}){
 return {visibility:'public',source:{'source-orcid':{path:id}},'put-code':n,path:'/'+id+'/researcher-urls/'+n,url:{value},...extra}
}
const record=(links,extra={})=>({path:'/'+id+'/person',name:{visibility:'public','given-names':{value:'Jamie'},'family-name':{value:'Reed'}},
 'researcher-urls':{'researcher-url':links},...extra})
async function run(row,people=[author()],options={}){
 const ctx={},calls=[]
 await A.enrich({tool:(lane,label,fn)=>fn(),signal:options.signal,get:async(u,opt,ms)=>{
  assert.equal(u,'https://pub.orcid.org/v3.0/'+id+'/person')
  assert.equal(opt.headers.Accept,'application/json')
  assert.equal(opt.redirect,'error')
  assert.equal(opt.credentials,'omit')
  assert.ok(ms>0&&ms<=4600)
  calls.push(u)
  return {redirected:!!options.redirected,ok:true,json:async()=>row}
 }},people,ctx)
 return {people,x:people[0],ctx,calls}
}
test('ORCID lowercase public fields, HTTP and Twitter canonicalization, prior paper contact and evidence retention',async()=>{
 const row=record([link('http://www.linkedin.com/in/jamie-reed/'),link('https://twitter.com/JReed',2),link('https://x.com/jreed',3),
  link('https://github.com/jamie-reed',4),link('mailto:never-forward@example.org',5)])
 const x=author({paperContact:{source:'https://pubmed.ncbi.nlm.nih.gov/1/'},personId:'Q42'})
 const out=await run(row,[x])
 assert.equal(out.calls.length,1)
 assert.equal(out.ctx.academicLinkScan.linked,1)
 assert.equal(x.li,'https://www.linkedin.com/in/jamie-reed')
 assert.equal(x.social.url,'https://x.com/jreed')
 assert.equal(x.social.source,url)
 assert.equal(x.github.url,'https://github.com/jamie-reed')
 assert.equal(x.github.source,url)
 assert.equal(x.evidence[0],proof)
 assert.equal(x.evidence[1].url,url)
 assert.equal(x.paperContact.source,'https://pubmed.ncbi.nlm.nih.gov/1/')
 assert.doesNotMatch(JSON.stringify(x),/never-forward/)
})
test('One ORCID lookup handles duplicate author rows without duplicating citations',async()=>{
 const row=record([link('https://www.linkedin.com/in/jamie-reed/?originalSubdomain=nl',3,{visibility:'PUBLIC'})])
 const out=await run(row,[author(),author({paperEvidence:null,attribution:{verified:true}})])
 assert.equal(out.calls.length,1)
 for(const x of out.people){
  assert.equal(x.li,'https://www.linkedin.com/in/jamie-reed')
  assert.equal(x.evidence.length,2)
 }
 await run(row,out.people)
 assert.equal(out.x.evidence.length,2)
})
test('Unverified, invalid, mismatched and cancelled identities do not trigger a public lookup',async()=>{
 const cases=[{confirmed:false},{supported:false},{conflict:true},{proof:null},{paperRecord:null},{url:url+'?x=1'},{url:url.slice(0,-1)+'2'},{url:url.replace('orcid.org','orcid.org.invalid')}]
 const row=record([link('https://x.com/jreed')])
 assert.equal((await run(row,cases.map(author))).calls.length,0)
 assert.equal((await run(row,[author(),author({name:'Jamie Reid'})])).calls.length,0)
 assert.equal((await run(row,[author()],{signal:{aborted:true}})).calls.length,0)
})
test('Public visibility, exact name and matching owner and path are required',async()=>{
 const value='https://x.com/jreed'
 const good=record([link(value)])
 for(const extra of [{path:'/other/person'},{name:{...good.name,visibility:'limited'}},{name:{...good.name,'family-name':{value:'Reid'}}}]){
  assert.equal((await run({...good,...extra})).x.social,undefined)
 }
 assert.equal((await run(good,[author()],{redirected:true})).x.social,undefined)
 for(const extra of [{visibility:'limited'},{visibility:undefined},{visibility:'private'},{source:{'source-orcid':{path:'other'}}},{source:{'source-client-id':{path:id}}},{path:'/other/researcher-urls/1'},{'put-code':2},{'url-name':'Research Group Twitter'}]){
  assert.equal((await run(record([link(value,1,extra)]))).x.social,undefined)
 }
})
test('Disputed or institutional accounts, nonprofile routes, unsafe hosts and existing channels',async()=>{
 const entries=['https://x.com/first','https://x.com/second','https://linkedin.com/in/first','https://linkedin.com/in/second']
 const ambiguous=await run(record(entries.map((v,i)=>link(v,i+1))))
 assert.equal(ambiguous.x.social,undefined)
 assert.equal(ambiguous.x.li,undefined)
 assert.equal(ambiguous.x.accountConflict,true)
 const invalid=['https://x.com/jobs','https://x.com/search','https://x.com/cedaruniversity','https://x.com/name/status/42','https://x.com@other.org/person',
 'https://linkedin.com.evil.org/in/jamie','https://linkedin.com/in/../jamie','https://linkedin.com/company/jamie','https://linkedin.com/in/jamie?redirect=other',
 'https://x.com/../other','https://x.com:1234/other','mailto:never-forward@example.org','https://github.com/orgs']
 const blocked=await run(record(invalid.map((v,i)=>link(v,i+1))))
 assert.equal(blocked.x.evidence.length,1)
 assert.equal(blocked.ctx.academicLinkScan.linked,0)
 const before=author({li:'https://www.linkedin.com/in/prior',social:{handle:'prior'}})
 await run(record([link('https://x.com/other'),link('https://linkedin.com/in/other',2)]),[before])
 assert.equal(before.li,'https://www.linkedin.com/in/prior')
 assert.equal(before.social.handle,'prior')
})
