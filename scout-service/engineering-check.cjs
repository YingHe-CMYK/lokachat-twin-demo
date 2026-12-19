const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const v=vm.createContext({URL,URLSearchParams})
for(const name of ['social','engineering','intent','net','x'])vm.runInContext(fs.readFileSync(require.resolve('../scout-'+name+'.js'),'utf8'),v)
const {E,I}=vm.runInContext('({E:ScoutEngineering,I:ScoutIntent})',v)
assert.equal(E.intent('想请两位开发者讲一讲无障碍弹窗的焦点管理和键盘行为').minimum,2)
assert.equal(E.intent('Compare two developers who built accessible dialogs with focus management and keyboard support').minimum,2)
assert.equal(E.intent('Who built an open source background remover running locally?').module,'image')
assert(!E.intent('找开源图片去背景工具的创始人，要求浏览器内运行'))
assert(!E.intent('Who built a session replay service for errors?'))
assert(!E.intent('Find a CSS designer for a dialog'))
assert(I.infer('Find Brooke at that conference last month.').clarify?.identity)
assert(!I.infer('Find Brooke at that conference last month. https://example.org/talk').clarify?.identity)
const author={id:255,type:'User',login:'sun',html_url:'https://github.com/sun'}
const slug='designlab/console',sha='d'.repeat(40)
const item={html_url:'https://github.com/'+slug+'/commit/'+sha,sha,author,commit:{author:{name:'Jamie Sun'},message:'feat: add dialog focus trap'},repository:{id:34,full_name:slug}}
const c={module:'dialog'}
for(const fake of [{author:{...author,type:'Bot'}},{author:{...author,html_url:'https://github.com/other'}},{sha:'a'.repeat(40)},{commit:{...item.commit,message:'docs: add dialog focus trap'}}])assert(!E.lead({...item,...fake},c,[]))
const d=E.lead(item,c,[]),data={url:d.url,files:[{file:'src/dialog.ts',flags:['key','tab','focus','loop']}]}
assert(E.verify(d,data,c,true))
assert(!E.verify(d,{...data,url:d.url+'f'},c,true))
assert(!E.verify(d,{...data,files:[{file:'src/a.ts',flags:['key','loop']},{file:'src/b.ts',flags:['tab','focus']}]},c,true))
assert(!E.verify(d,data,{module:'replay'},true))
console.log('PASS work context, number requested, event ambiguity, developer identity, linked change and same-file behavior')
assert.equal(E.intent('想找一位开发者，做过浏览器开源抠图的').supportDesk,false)
;(async()=>{
 let reads=0,checks=0
 const o={b:{cn:true},api:'https://unit.test',tool:(phase,name,fn)=>fn(),get:async url=>{
  if(url.endsWith('/contribution')){
   checks++
   return {json:async()=>checks===1?data:{...data,files:[]}}
  }
  reads++
  return {json:async()=>({items:[item]})}
 }}
 assert.equal((await E.search(o,{ctx:c})).length,1)
 assert.equal((await E.search(o,{ctx:c})).length,0)
 assert.equal(reads,2)
 assert.equal(checks,2)
 console.log('PASS reused discovery and fresh file check')
})().catch(e=>{console.error(e);process.exitCode=1})
