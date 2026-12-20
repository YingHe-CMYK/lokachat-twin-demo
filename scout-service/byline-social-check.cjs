'use strict'
// These local editorial examples exercise attribution, never network search.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const load=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
const ScoutSocial=eval(load('scout-social.js')+'\n;ScoutSocial')
const OpenScout=eval(load('scout-net.js')+'\n;OpenScout')
const resolver=eval(load('scout-byline-social.js')+'\n;ScoutBylineSocial')
const o={norm:OpenScout.norm,valid:OpenScout.valid,root:url=>new URL(url).hostname.split('.').slice(-2).join('.')}
const person={name:'Mira Lane',org:'AmberBridge',li:'https://www.linkedin.com/in/mira-lane/'}
const resolve=(records,x=person)=>resolver.resolve(o,x,records)
const interview={url:'https://news.example.org/meet',title:'A conversation with Mira Lane',text:'Mira Lane, founder of AmberBridge, on its launch. Interviewer: Where can people reach you? Mira: My Twitter is Twitter.com/green_lane.'}
const article={url:'https://press.example.net/post',title:'A week in the market',text:'By Mira Lane, CTO at AmberBridge. How the first deals happened. Follow Mira Lane on X: @Green_lane'}
const paired={url:'https://news.example.org/bio',title:'Life at AmberBridge',text:'AmberBridge CEO Mira Lane. Mira Lane LinkedIn: https://au.linkedin.com/in/mira-lane Twitter: https://mobile.twitter.com/green_lane'}
const team={url:'https://www.amberbridge.com/team',title:'Our team',text:'Mira Lane | Chief Executive Officer | X: https://x.com/green_lane'}
const exact={...interview,text:'Mira Lane is a researcher at AmberBridge. Mira Lane on Twitter: @miralane'}
const other={...article,url:'https://stories.example.edu/a',text:'AmberBridge CEO Mira Lane joins us for a Q&A. Mira Lane on Twitter: twitter.com/green_lane'}
const personal={...article,text:'By Mira Lane, founder at AmberBridge. You can find me on Twitter at @green_lane.'}
const guest={...article,title:'An interview with Mira Lane',text:'Our guest Mira Lane, who is the CEO of AmberBridge. Mira on Twitter: twitter.com/green_lane'}
const firstPerson={...interview,text:'Mira Lane is the CEO of AmberBridge. Mira Lane: My X is @green_lane'}
const markdown={...team,text:'Mira Lane | Chief Executive Officer | [X](https://x.com/bespoke)'}
for(const [rows,handle] of [
 [[personal],'green_lane'],[[guest,other],'green_lane'],[[firstPerson],'green_lane'],[[markdown],'bespoke'],
 [[interview],'green_lane'],[[team],'green_lane'],[[paired],'green_lane'],[[exact],'miralane'],
 [[article,other],'green_lane'],[[{...interview,text:interview.text.replace('Mira: My Twitter is','Mira Lane: You can follow me on X at')}],'green_lane']
]){
 const result=resolve(rows)
 assert.equal(result?.social.url,'https://x.com/'+handle,JSON.stringify(rows))
 assert.equal(result.social.source,result.evidence[0].url)
 assert.equal(result.evidence.length,rows.length)
 for(const e of result.evidence){
  assert(e.title&&e.excerpt.toLowerCase().includes(handle))
  assert(rows.some(r=>r.url===e.url&&r.text.includes(e.excerpt)))
 }
}
const replace=(p,from,to)=>({...p,text:p.text.replace(from,to)})
for(const rows of [
 [guest],[{...guest,title:'An interview with a different guest'},other],
 [replace(firstPerson,'Mira Lane:','Host Mira Lane:')],
 [replace(firstPerson,'Mira Lane:','Alex:')],[replace(personal,'By Mira Lane','By Kyra Lee and Mira Lane')],
 [replace(personal,'You can','I quoted him. He said you can')],
 [{...firstPerson,text:firstPerson.text+' Mira Lane is CEO of OtherWorks.'}],
 [replace(interview,'Mira:','Host Mira:')],
 [article],[other],[interview,exact],[article,replace(other,'green_lane','orange_lane')],
 [article,{...article,url:other.url}],[article,{...other,url:'https://other.example.net/duplicate'}],
 [replace(interview,'My Twitter','Our Twitter')],[replace(interview,'Mira:','Host:')],[replace(interview,'Mira:','Mira Young:')],
 [replace(interview,'Mira:','Alex Lane:')],[replace(interview,'Mira:','Mira Young: Welcome! Mira:')],
 [replace(interview,'founder of AmberBridge','founder of AmberBridgeCloud')],
 [replace(interview,'founder of AmberBridge','founder of BlueBridge. Our sponsor is AmberBridge')],
 [replace(interview,'Twitter.com/green_lane','Twitter.com/green_lane/status/123')],
 [replace(interview,'Twitter.com/green_lane','Twitter.com/intent')],
 [replace(interview,'Twitter.com/green_lane','Twitter.com/AmberBridge')],
 [replace(interview,'Twitter.com/green_lane','Twitter.com/Team_Amber_Bridge')],
 [replace(interview,'Twitter.com/green_lane','Twitter.com.evil.com/miralane')],
 [replace(interview,'Twitter.com/green_lane','@user@social.net')],
 [replace(paired,'mira-lane','different-person')],
 [replace(exact,'Mira Lane on Twitter','Mira Lynn on Twitter')],
 [replace(exact,'Mira Lane on Twitter','Host Mira Lane on Twitter')],
 [replace(exact,'Mira Lane on Twitter','AmberBridge on Twitter')],
 [replace(exact,'Mira Lane on Twitter','Mira Lane on Instagram')],
 [replace(exact,'Mira Lane on Twitter','Mira Lane')],
 [replace(team,'Mira Lane |','Casey Lane |')],[{...team,url:article.url}],
 [{...exact,url:'https://x.com/miralane'}],[{...exact,url:'https://nitter.net/miralane'}],
 [{...exact,url:'http://plain.example.net/untrusted'}],[{...exact,url:'https://contactout.com/contact'}],
 [{...exact,title:'Mira Lane | Phone number and email address'}]
])assert.equal(resolve(rows),undefined,JSON.stringify(rows))
for(const x of [{conflict:true},{eligible:false},{confirmed:false},{accountConflict:true},{social:{handle:'another'}},{name:'Mira'},{org:''}])assert.equal(resolve([interview],{...person,...x}),undefined)
console.log('PASS transcript speakers, editorial credits, staff links, disjoint sources, lookalikes, non-personal accounts and ambiguity')
