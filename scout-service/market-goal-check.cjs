// No network. Examples here exercise claim boundaries, not discovery hints.
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
const file=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8')
for(const [,name] of file('scout.html').matchAll(/<script src="(scout-[a-z-]+\.js)/g)){
 vm.runInContext(file(name),env,{filename:name})
 if(name==='scout-net.js')break
}
const [E,O,G,B]=vm.runInContext('[ScoutExchange,OpenScout,ScoutMarketGoal,ScoutBroker]',env)
const o={...O,root:url=>new URL(url).hostname.split('.').slice(-2).join('.')}
const broker='找做过上百笔线上生意买卖的经纪人'
for(const [q,n] of [[broker,100],['超过100笔',101],['两百零六宗',206],['三万两千笔',32000],['50万笔',500000],['at least 1,200 transactions',1200],['找两位做交易所的人',0]])assert.equal(G.read(q).count,n,q)
assert.equal(E.plan(broker).need,'deals')
assert.equal(E.plan('怎么让机构给订阅回款出价').need,'bids')
assert.equal(E.plan('怎么让机构给订阅回款出价').type,'receivables')
assert.equal(E.plan('做线上生意买卖的平台，怎么找来第一批买家').need,'buyers')
assert.equal(E.plan('我把公司挂出去了，发现对方没钱').need,'funds')
assert.equal(E.plan('找做交易所亲自成交过一千笔的人').handsOn,true)
assert.equal(E.plan('找交易所做过50万笔交易的人').count,500000)
assert.equal(G.read('帮我找交易所做过200笔交易额上千万美元的人').tooSpecific,true)
// Keep an ordinal separate from a personal sales count. A percentage is
// attributable only when the speaker, dates, units and boundary are clear.
const M=vm.runInContext('ScoutMarketEvidence',env)
const interview=(q,text)=>M.outcome(M.article(o,{url:'https://news.example.org/interview',title:'Mira Lane (Amberbridge)',text:'Mira Lane: '+text}),'Mira Lane',['Amberbridge'],E.plan(q))
const price='找交易所亲自决定版权收益权第一单拍卖底价的人'
const metric='找把交易所违约率降低到百分之一以下的人'
assert.equal(G.read(price).count,0)
assert.equal(E.plan(price).proof,'price')
assert.equal(interview(price,'I set the reserve price for our first auction using three comparable transactions.').length,1)
assert.equal(interview(price,'We set the reserve price for our first auction using three comparable transactions.').length,0)
assert.equal(interview(price,'I advised a buyer in the first auction.').length,0)
const outcome='I reduced our default rate from 2.1% in 2019 to 0.8% in 2021.'
assert.equal(interview(metric,outcome)[0]?.data.after,0.8)
for(const text of [outcome.replace('I ','We '),outcome.replace('0.8','1'),outcome.replace('2019','2022'),outcome.replace('default','delinquency'),outcome.replace('2019',''),outcome.replace('I reduced','I wish I reduced')])assert.equal(interview(metric,text).length,0,text)
const article=(text,org='news.example.org')=>({title:'Meet the broker: Mira Lane',url:'https://'+org+'/interview',text:'Mira Lane runs Amberbridge. '+text+' She is a broker selling online businesses.'})
const good=article('She has closed 130+ deals. Contact Mira Lane (mira@amberbridge.com)')
const second={title:'Mira Lane - Business Broker',url:'https://www.amberbridge.com/broker/mira-lane/',text:'Mira Lane is a senior M&A advisor.'}
const claim=B.claims(o,good)[0]
assert.equal(claim.name,'Mira Lane')
assert.equal(claim.org,'Amberbridge')
assert.equal(claim.count,130)
assert(claim.direct&&claim.plus)
assert(B.corroborate(o,claim,second).personal)
for(const override of [{url:'https://wrong.org/team/'},{url:'https://www.amberbridge.com/customers/'},{text:'Mira Lane left the firm. Broker directory.'},{text:'Mira Smith is our business broker.'}])assert(!B.corroborate(o,claim,{...second,...override}))
const shared=article('Mira has participated in 220 transactions.')
assert.equal(B.claims(o,shared)[0].direct,false)
for(const text of ['The platform closed 900 deals.','Our team has closed 130 deals.','Mira has not closed 130 deals.','She has closed 130 deals collectively.','Her colleague Tina worked there. She has closed 220 deals.','Mira has closed 300 real estate transactions.','She hopes to have closed 300 deals.','Mira has closed 150 deals as a team.','Mira has closed 150 deals pending approval.','Mira has closed 113 listings.','They have closed 105 deals.','Another broker, Mira Smith, joined later. Mira has closed 130 deals.'])assert.equal(B.claims(o,article(text)).length,0,text)
async function find(q,source,secondary=second){
 let count=0
 const out=await B.search({...o,exa:async(lane,query)=>{
  count++
  if(lane==='work'){assert(!/Mira Lane|Amberbridge/i.test(query));return [source]}
  assert(/Mira Lane.*Amberbridge/.test(query));return [secondary]
 }},E.plan(q),true)
 assert(count<=4)
 return out.candidates
}
;(async()=>{
 const [x]=await find(broker,good)
 assert.equal(x.operator.email,'mira@amberbridge.com')
 assert.equal((await find(broker,article('She has closed 130+ deals. Contact Mira Lane (mira@unrelated.com)')))[0].operator.email,'')
 assert.equal((await find(broker.replace('上百','两百'),good)).length,0)
 assert.equal((await find(broker,shared)).length,1)
 assert.equal((await find(broker.replace('做过','亲自完成过'),shared)).length,0)
 assert.equal((await find(broker,good,{...second,url:'https://wrong.com/team/'})).length,0)
 assert.equal((await find(broker+'，还必须是 CEO',good)).length,0)
 console.log('PASS one-line intent, counts, personal vs team, corroborated employer, public work contacts and threshold checks')
})().catch(err=>{console.error(err);process.exitCode=1})
