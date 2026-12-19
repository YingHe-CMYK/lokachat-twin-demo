const path=__dirname+'/../'
const fs=require('node:fs'),assert=require('node:assert/strict')
const social=eval(fs.readFileSync(path+'scout-social.js','utf8')+'\n;ScoutSocial')
const norm=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()
const pages=[{title:'Erik Dunteman — Startups',url:'https://www.ontonym.com/graphs/startups/person/erik_dunteman',text:'Erik Dunteman Founder and CEO at Butter.dev. https://www.linkedin.com/in/edunteman/ https://x.com/erikdunteman'}]
const x={name:'Erik Dunteman',org:'Butter.dev',li:'https://www.linkedin.com/in/edunteman/',confirmed:true}
const ref=pages[0]
let calls=0
const profile={type:'User',name:x.name,company:'@Butter.dev',twitter_username:'ErikDunteman',html_url:'https://github.com/test'}
const snak=value=>({mainsnak:{datavalue:{value}}})
const entity={id:'Q1',labels:{en:{value:x.name}},claims:{P31:[snak({id:'Q5'})],P108:[snak({id:'Q2'})],P2002:[snak('ErikDunteman')]}}
const ask=async({person=x,github=[],wd=null,org='Butter.dev',all=[],exa=[]}={})=>{
 const o={norm,tool:async(l,n,f,d)=>f(),exa:async()=>exa,get:async(url,opts,time)=>{
  calls++;assert(time>0&&time<=3600)
  const u=new URL(url)
  const data=u.pathname==='/search/users'?{items:github}:u.pathname.startsWith('/users/')?github.find(r=>r.html_url.endsWith(u.pathname.slice(6))):
    u.searchParams.get('action')==='wbsearchentities'?{search:wd?[{label:x.name,id:'Q1'}]:[]}:
    u.searchParams.get('ids')==='Q1'?{entities:{Q1:wd}}:{entities:{Q2:{id:'Q2',labels:{en:{value:org}}}}}
  return {json:async()=>data}
 }}
 return social.enrich(person,o,all)
}
;(async()=>{
 assert.equal(await ask({person:{...x,confirmed:false}}),null);assert.equal(calls,0)
 assert.equal(await ask({person:{...x,conflict:true}}),null);assert.equal(calls,0)
 assert.equal((await ask({all:pages})).method,'paired')
 assert.equal((await ask({exa:pages})).method,'paired')
 assert.equal((await ask({github:[profile]})).method,'github')
 assert.equal((await ask({github:[{...profile,twitter_username:null,blog:'https://twitter.com/real_url'}]})).handle,'real_url')
 assert.equal((await ask({wd:entity})).method,'wikidata')
 assert.equal((await ask({wd:entity,github:[profile],all:pages})).handle,'erikdunteman')
 assert.equal(await ask({github:[{...profile,company:'Butter.developer'}]}),null)
 assert.equal(await ask({github:[{...profile,name:'Erik Other'}]}),null)
 assert.equal(await ask({github:[{...profile,company:'No',bio:'Ex-Butter.dev'}]}),null)
 assert.equal(await ask({github:[profile,{...profile,html_url:'https://github.com/test2'}],all:pages}),null)
 assert.equal(await ask({github:[{...profile,blog:'https://x.com/different'}]}),null)
 assert.equal(await ask({github:[{...profile,twitter_username:'different'}],wd:entity}),null)
 assert.equal(await ask({wd:entity,org:'Butter.devops'}),null)
 assert.equal(await ask({wd:{...entity,claims:{...entity.claims,P2002:[{...snak('user'),rank:'deprecated'}]}}}),null)
 assert.equal(await ask({wd:{...entity,claims:{...entity.claims,P108:[{...snak({id:'Q2'}),qualifiers:{P582:[{}]}}]}}}),null)
 assert.equal(await ask({all:pages,github:[{...profile,twitter_username:'different'}]}),null)
 assert.equal(await ask({all:[{...ref,url:'https://nitter.net/erikdunteman'}]}),null)
 assert.equal(await ask({all:[{...ref,text:ref.text.replace('edunteman','edunteman2')}]}),null)
 assert.equal(await ask({all:[{...ref,text:ref.text.replace('https://x.com/erikdunteman','https://x.com/erikdunteman/status/11')}]}),null)
 assert.equal(await ask({all:pages,person:{...x,org:'Another company'}}),null)
 for(const reserved of ['lists','topics','trending','bookmarks','articles'])assert.equal(social.xAccount('https://x.com/'+reserved),'')
 const fresh={...x,developerProof:undefined}
 assert.equal((await ask({person:fresh,wd:entity})).method,'wikidata')
 assert.equal(fresh.developerProof,undefined)
 assert.equal(await ask({person:fresh,github:[{...profile,login:'wrong'}]}),null)
 assert.equal(await ask({person:fresh,wd:entity,github:[{...profile,twitter_username:'different'}]}),null)
 assert.equal(fresh.developerProof,undefined)
 await ask({person:fresh,wd:entity,github:[profile]})
 assert.equal(fresh.developerProof,profile.html_url)
 assert.equal(await ask({wd:{...entity,claims:{...entity.claims,P570:[snak({time:'+2020-01-01'})]}}}),null)
 assert.equal(await ask({wd:{...entity,claims:{...entity.claims,P2002:[{...snak('user'),qualifiers:{P580:[{datavalue:{value:{time:'+2099-01-01'}}}]}}]}}}),null)
 console.log('Social identity, dated facts, ambiguity, reservations and developer proof checks passed.')
})().catch(e=>{console.error(e);process.exitCode=1})
