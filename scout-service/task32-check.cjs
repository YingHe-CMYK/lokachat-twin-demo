'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const read=f=>fs.readFileSync(__dirname+'/../'+f,'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{},localCN:false,setTimeout,clearTimeout})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [K,S,B]=vm.runInContext('[ScoutTask,ScoutSimilarity,ScoutProblem]',env)
const task=K.analyze('I need a restaurant that lets me scan a QR code to order and pay')
const q='We waste hours sending reminders to customers to pay invoices.'
assert(S.need(q))
assert(S.need('每次月底都要手工对账，想让商家自动收到付款提醒。'))
for(const ctx of [{org:'Company'},{region:'Berlin'},{role:'investor'},{requireGitHub:true},{requireOriginalPost:true},{contactNeed:'email'}])assert(!S.need(q,ctx))
for(const input of ['I want the best expert','We want to hire an engineer for data sync','I need a lawyer to review my invoices','找个人','我想找最牛的人'])assert(!S.need(input))
assert.equal(B.plan('Each month we manually chase clients to pay overdue invoices.').goals.map(x=>x.label).join(),'Invoice collections')
assert.equal(B.plan('We manually enter invoice amounts into a ledger.').goals[0].label,'Invoice data capture')
const plain='Automated phone ordering for restaurants with integrated payments.'
const proof='Let restaurant guests scan a QR code, place an order and pay at their table.'
assert(K.measure(task,proof).ratio>K.measure(task,plain).ratio)
assert(K.missedMechanisms('顾客想在餐厅扫码点餐',plain).includes('QR code'))
assert(!K.missedMechanisms('顾客想在餐厅扫码点餐',proof).length)
assert(!K.measure(task,'We do not offer QR ordering or restaurant payments.').mass)
assert(!K.analyze('My internal private name is UnknownName, QR invoicing app').search.includes('UnknownName'))
const index={items:Array.from({length:100},(_,n)=>[n+1]),terms:{restaurant:'0.1',qr:'1',order:'0.1',users:'0.1.1'}}
assert.equal(K.lexical(task,index)[0].row[0],2)
const row={row:[42,'batch','slug','demo.org'],passage:plain}
const apply=(url,id=42,text=proof)=>K.reading(task,row,{id,host:'demo.org',pages:[{url,text}]})
for(const link of ['https://demo.org.other.net/','https://wrong.org','javascript:alert(1)','https://u:p@demo.org/','http://demo.org/','https://demo.org:8000/'])apply(link)
apply('https://demo.org/',43)
apply('https://demo.org/',42,'We plan to offer QR orders for restaurants next year.')
assert.equal(row.passage,plain)
apply('https://www.demo.org/features')
assert.equal(row.passage,proof)
assert.equal(row.website,'https://www.demo.org/features')
assert(!K.aligned('Find an audio editor','A PDF editor.'))
assert(K.aligned('Find a photo editor','Edit your images on the go.'))
assert(!K.aligned('Find a code editor','A video editor that works with VS Code.'))
assert(K.aligned('Find a code editor','Developers can edit code together in a browser.'))
assert(!K.aligned('Send emergency alerts to staff phones','A dispatch system sends a drone to the scene.'))
assert(K.aligned('Send emergency alerts to staff phones','Send instant SMS alerts to team members.'))
assert.deepEqual(Array.from(K.measure(K.analyze('live collaboration on code'),'The edits live in one project and connect to VS Code.').hits),[])
assert(!K.aligned('Identify a crop disease from a photo','We design more resilient crops.'))
assert(K.aligned('Identify a crop disease from a photo','Identify plant diseases by uploading a plant picture.'))
assert(!K.aligned('Identify a crop disease from a photo','Diagnosis of patient infections using images of rapid tests.'))
assert(K.aligned('Identify a crop disease from a photo','Identify crop diseases on farms by uploading photos.'))
const partial={rank:.6,credit:{name:'Founder'},passage:'Split expenses among your friends',match:{criteria:4,main:2,mass:2,ratio:.5}}
assert.equal(S.prioritize([partial],[null]).length,1)
assert.equal(S.prioritize([{...partial,credit:null}],[null]).length,0)
const transport=K.analyze('需要一个海运和进口清关服务商')
assert(K.measure(transport,'Shipping by sea, including the customs process for importers.').main>=3)
const weak={rank:.69,match:K.measure(task,'Pay now for a ticket.')}
const strong={rank:.59,match:K.measure(task,proof)}
assert.equal(S.prioritize([weak,strong],[null,null]).length,1)
assert.equal(S.prioritize([weak,strong],[.4,.2])[0].rank,.59)
console.log('OK · situation, scope, invoice purpose, named mechanism, ranking, sparse fallback and source boundaries')
