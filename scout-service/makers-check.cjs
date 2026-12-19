const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const scope=vm.createContext({URL,URLSearchParams})
for(const n of ['social','makers'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+n+'.js','utf8'),scope)
const M=vm.runInContext('ScoutMakers',scope)
const brief={ctx:{role:'developer',dimensionKeys:['markdown','parser'],core:'Who is a developer of Markdown parser software?'},taskOK:t=>/markdown/i.test(t)&&/parser/i.test(t)}
const pkg={name:'md-safe',version:'1.0.2',description:'A lightweight Markdown parser for mobile browsers.',publisher:{username:'avalee'},maintainers:[{username:'avalee'}],links:{repository:'https://github.com/avalee/md-safe'}}
const d={name:pkg.name,version:pkg.version,description:pkg.description,author:{name:'Ava Lee'},maintainers:[{name:'avalee'}],_npmUser:{name:'avalee'},repository:{url:'git+'+pkg.links.repository+'.git'}}
assert.equal(M.plan(brief.ctx),'markdown parser')
assert.equal(M.plan({...brief.ctx,core:'请找做过 Markdown 解析器的开发者'}),'markdown parser')
for(const c of [{role:'founder'},{name:'Ava Lee'},{org:'X'},{route:'creator'},{region:'Taiwan'},{requireX:true},{core:'找开发者提交代码的公司'}])assert.equal(M.plan({...brief.ctx,...c}),undefined)
assert.equal(M.verify(pkg,d,brief).url,'https://github.com/avalee')
for(const p of [{description:'A parser for XML'},{deprecated:true},{publisher:{username:'other'}},{links:{repository:'https://github.com.fake.test/avalee/md-safe'}}])assert.equal(M.shortlist([{package:{...pkg,...p}}],brief).length,0)
for(const change of [{author:{name:'John Smith'}},{author:{name:'Our Team'}},{repository:{url:'git+https://github.com/avalee/other.git'}},{version:'1.0.3'},{maintainers:[]},{_npmUser:{name:'other'}}])assert.equal(M.verify(pkg,{...d,...change},brief),undefined)
assert.equal(M.verify(pkg,{...d,author:{name:'Ava Lee',url:'https://github.com/unrelated'}},brief),undefined)
const cn={ctx:{role:'developer',core:'找一位做过 CSV 解析库的开发者',dimensionKeys:['csv']},taskOK:t=>/csv/i.test(t)}
assert.equal(M.plan(cn.ctx),'csv parser')
assert.equal(M.shortlist([{package:{...pkg,description:'Fast CSV file export'}}],cn).length,0)
console.log('PASS live package attribution rules, cross-account mismatches, bilingual scope, roles and version consistency')
