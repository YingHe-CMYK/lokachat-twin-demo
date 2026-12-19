// Verification must survive different product names, duplicate names,
// absent steps, mismatched URLs and descriptions of hypothetical features.
const fs=require('node:fs'), vm=require('node:vm'),assert=require('node:assert/strict')
const ctx=vm.createContext({URL,URLSearchParams})
for(const k of ['social','handbook','market','intent','net','x'])vm.runInContext(fs.readFileSync(require.resolve('../scout-'+k+'.js'),'utf8'),ctx)
const {H,I,N}=vm.runInContext('({H:ScoutHandbook,I:ScoutIntent,N:OpenScout})',ctx)
const q='我想请教做过电子刊的人。内容同时发布到网站和邮箱，所有人可以试读，剩余部分限付费读者。'
const brief=I.portrait(q,{},N.norm,N.terms)
const mode=H.plan(brief.ctx),o={b:{cn:true},valid:x=>x}
assert(mode.publishing)
const raw='{{Infobox software\n| website = {{URL|https://printly.org}}\n}}\n== History ==\nAnne Lee created Printly in 2006.'
const row={ns:0,title:'Printly (application)',pageprops:{wikibase_item:'Q109'},revisions:[{slots:{main:{content:raw}}}]}
const p=H.project(row)
const doc={label:'Printly',title:row.title,id:p.id,site:'https://printly.org',authors:[{name:'Anne Lee',url:'https://annelee.org',role:'Creator',source:'https://printly.org/about/'}],docs:[
 {url:'https://printly.org/help/publish',snippets:['Publish a post and send an email newsletter, or do both.','The publishing menu includes site and email options.']},
 {url:'https://printly.org/help/preview',snippets:['Public preview lets you insert a divider by typing /paywall.','With paid-members only access, paid members see the full post while free members see content above the preview.']}
]}
const join=(a=p,b=doc)=>H.join(a,b,brief,mode,o)
assert.equal(join()[0].name,'Anne Lee')
assert.equal(join()[0].specs.length,2)
for(const diff of [{id:'Q120'},{site:'https://other.org'},{authors:[]},{docs:doc.docs.slice(1)},{docs:doc.docs.slice(0,1)},{docs:[doc.docs[0],{...doc.docs[1],url:'https://other.org/paywall'}]}])assert.equal(join(p,{...doc,...diff}).length,0)
for(const body of ['Anne Lee invested in Printly.','Anne Lee never created Printly.','Anne Lee built a competitor to Printly.','Anne Lee built another tool for Printly.','Jane Lee created Printly.'])assert(!H.contribution({body},doc.label,'Anne Lee'),body)
assert(!H.plan({...brief.ctx,core:'只找亲自开发的人'}))
assert(!N.signals('Who built an email newsletter product?').verify)
assert(N.signals('Please verify this email invitation').verify)
console.log('PASS product, docs, attribution, subject, missing evidence, intent and invitation isolation')
