// Synthetic records for the public product → founder bridge.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=k=>fs.readFileSync(__dirname+'/../scout-'+k+'.js','utf8')
const net=read('net')
const {norm,terms}=eval(net.slice(net.indexOf('const tidy='),net.indexOf('const match='))+';({norm,terms})')
const ScoutMarket=eval(read('market')+';ScoutMarket')
const ScoutIntent=eval(read('intent')+';ScoutIntent')
const ScoutStore=eval(read('store')+';ScoutStore')
const brief=ScoutIntent.portrait('我需要找到开发预约链接和日历空闲时段自助预约工具的创始人',{},norm,terms)
const app={kind:'software',trackId:44,trackName:'BrightDay: appointment scheduling',artistName:'BrightDay',sellerName:'BrightDay LLC',sellerUrl:'https://www.brightday.example/',trackViewUrl:'https://apps.apple.com/us/app/brightday/id44?utm=something',description:'Share your scheduling link so clients can book meetings during open time slots on your connected calendar.'}
const r=ScoutStore.listing(app,brief)
assert.equal(r?.host,'brightday.example')
assert(!r.url.includes('?'))
for(const bad of [
 {sellerName:'New Buyer'}, {sellerUrl:'https://brightday.example@other.example'}, {sellerUrl:'javascript:void(0)'},
 {trackId:42}, {artistName:'Another company'}, {trackName:'Other Calendar'}, {kind:'audiobook'},
 {description:'COMING SOON. '+app.description}, {description:'Use our scheduling link to book a call. Different available views: agenda, day, month.'},
 {description:'Try a companion app for other calendars. '+app.description}
])assert(!ScoutStore.listing({...app,...bad},brief),JSON.stringify(bad))
const p={name:'Sam Demo',org:'BrightDay',orgSites:['https://brightday.example'],occupation:'Founder - BrightDay',company:{verified:true,proof:{url:'https://directory.example/story'},records:[]}}
const rows=ScoutStore.join([r],[p],brief)
assert.equal(rows.length,1)
assert.equal(rows[0].company.proof.url,r.url)
assert.equal(rows[0].company.records[0],p.company.proof)
for(const bad of [{company:{verified:false}}, {orgSites:['https://brightday.example.net']}, {org:'BrightDay Labs'}, {occupation:'Designer'}])assert.equal(ScoutStore.join([r],[{...p,...bad}],brief).length,0)
console.log('Public app listings · product excerpt, publisher, domain and founder checks passed')

const legal=ScoutIntent.portrait('Find two founders from different companies that automate contract review for lawyers.',{},norm,terms)
assert(!ScoutMarket.passage(legal,'Contract AI. Automate contract review. Most AI contract tools are built for lawyers.'))
assert(ScoutMarket.passage(legal,'Other tools help with accounting. Our software automates contract review for lawyers.'))
