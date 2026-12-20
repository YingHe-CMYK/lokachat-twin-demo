'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
const ScoutSocial=eval(read('scout-social.js')+'\n;ScoutSocial')
const OpenScout=eval(read('scout-net.js')+'\n;OpenScout')
const X=eval(read('scout-operator-social.js')+'\n;ScoutOperatorSocial')
const person={name:'Mira Lane',org:'AmberBridge',li:'https://www.linkedin.com/in/mira-lane'}
const one={url:'https://podcast.example.org/a',title:'An interview with Mira Lane',text:'Mira Lane, CEO of AmberBridge, on credit. Mira on Twitter twitter.com/greenlane'}
const two={url:'https://business.example.net/b',title:'Working with Mira Lane',text:'Mira Lane is the founder of AmberBridge. Mira Lane LinkedIn: https://au.linkedin.com/in/mira-lane/ Twitter: https://mobile.twitter.com/greenlane'}
let calls=0
const resolve=async(rows,subjects=[person],required=true)=>{
 const o={norm:OpenScout.norm,valid:OpenScout.valid,root:url=>new URL(url).hostname.split('.').slice(-2).join('.'),exa:async(lane,term)=>{
  calls++;assert.equal(lane,'contact')
  assert(term.includes('Twitter')&&!term.includes('greenlane'));return rows
 }}
 return X.enrich(o,subjects,{required})
}
;(async()=>{
 const result=(await resolve([one,two])).get(person.name)
 assert.equal(result.social.url,'https://x.com/greenlane')
 assert.equal(result.social.source,two.url)
 assert.equal(result.evidence.length,2)
 assert.equal((await resolve([two])).size,1)
 const exact={...one,text:one.text.replace('twitter.com/greenlane','@miralane')}
 assert.equal((await resolve([exact])).size,1)
 for(const rows of [[one],[one,{...one,url:'https://other.example.org/b'}],
  [one,{...two,text:two.text.replace('greenlane','otherhandle')}],
  [{...two,text:two.text.replace('mira-lane','another-li')}],
  [{...two,text:two.text.replace('AmberBridge','AmberBridgeCorp')}],
  [{...two,text:two.text.replace('greenlane','AmberBridge')}],
  [{...exact,text:exact.text.replace('Mira on Twitter','Host on Twitter')}],
  [{...two,url:'https://x.com/greenlane'}],[{...two,url:'https://nitter.net/greenlane'}],
  [{...two,text:two.text.replace('greenlane','greenlane/status/531')}]
 ])assert.equal((await resolve(rows)).size,0)
 calls=0
 for(const invalid of [{accountConflict:true},{conflict:true},{eligible:false},{confirmed:false},{social:{handle:'known'}}]){
  assert.equal((await resolve([two],[{...person,...invalid}])).size,0)
 }
 assert.equal((await resolve([two],[person,{...person,org:'Different'}])).size,0)
 assert.equal(calls,0)
 const subjects=[{name:'Anne Hardy',org:'Alpha',operator:{team:'https://alpha.org'}},{name:'Paul Hill',org:'Beta'},person]
 assert.equal((await resolve([one,two],subjects,false)).size,1);assert.equal(calls,2)
 console.log('PASS two independent guest links, personal profile pairing, account conflicts, impostors and two-query limit')
})().catch(e=>{console.error(e);process.exitCode=1})
