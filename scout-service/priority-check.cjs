// node scout-service/priority-check.cjs — deterministic, no network
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const {rank,describe,annotate,whyFirst}=vm.runInNewContext(fs.readFileSync(__dirname+'/../scout-priority.js','utf8')+'\n;ScoutPriority',{URL})
const ctx={role:'founder',dimensions:['餐厅','电话'],dimensionKeys:['restaurants','phone'],preferences:['Spanish'],cn:true}
const record=(url,excerpt,title='Product record')=>({url,excerpt,title})
const make=(name,org,quote,props={})=>{
 const proof=record('https://'+org.toLowerCase().replace(/\W/g,'')+'.test/about',quote)
 return Object.freeze({name,org,occupation:'Founder',confirmed:true,supported:true,roleOk:true,regionOk:true,
  relevant:ctx.dimensions,proof,evidence:Object.freeze([proof]),...props})
}
const product='Phone assistants for restaurants that take orders even during busy weekend shifts.'
const work=make('Ava Page','North','Ava Page built phone agents for restaurants.')
const prominent=make('Robin Gray','South','Robin Gray is the CEO at South. The team built phone agents for restaurants.',{
 kind:'yc',catalog:{summary:product,quality:99999},occupation:'Founder & CEO',strongRole:2,score:[100000],
 pref:['Spanish'],li:'https://www.linkedin.com/in/grey',social:{url:'https://x.com/demo',source:'https://south.test/'}
})
const input=Object.freeze([prominent,work])
const output=rank(input,ctx)
assert.notEqual(output,input)
assert.equal(output[0],work)
assert.equal(input[0],prominent)
assert.equal(describe(prominent,ctx).contribution,'有相关产品的创办记录')
assert.equal(describe(prominent,ctx).caveat,'个人分工待核实')
assert.equal(describe(work,ctx).contribution,'原文写明本人做过这项工作')
assert.equal(describe(work,{...ctx,t:(_,en)=>en}).contribution,'Named in the work description')
for(const quote of [
 'Robin Gray built a calendar. Their company provides phone systems for restaurants.',
 'Robin Gray did not build phone agents for restaurants.',
 'Robin Gray’s team built phone agents for restaurants.',
 'Robin Gray interviewed someone who built phone agents for restaurants.',
 'Robin Gray designed tools for banks, not restaurants or phone systems.'
]){
 const indirect=make('Robin Gray','South',quote,{pref:['Spanish']})
 assert.equal(rank([indirect,work],ctx)[0],work)
}
const localized=make('赵远','East','赵远开发了餐厅电话接听系统。')
assert.equal(describe(localized,ctx).contribution,'原文写明本人做过这项工作')
for(const field of ['confirmed','supported','roleOk','orgOk','regionOk','eligible','outcomeOk','productOk']){
 const blocked=Object.freeze({...work,[field]:false})
 assert.equal(rank([blocked,prominent],ctx)[0],prominent)
 assert.equal(describe(blocked,ctx).reasons.length,0)
 assert.equal(blocked[field],false)
}
const tiny=record('https://verified.test/one','Ava Page built a gateway.')
assert.equal(describe({...work,proof:tiny,evidence:[tiny,{...tiny,url:'https://mirror.test/repost'}]},ctx).sources.length,1)
const secondary=record('https://report.test/story','A documented case describes North using phone automation for restaurants with two locations.')
const corroborated={...work,evidence:[work.proof,secondary]}
assert.equal(rank([work,corroborated],ctx)[0],corroborated)
assert.match(describe(corroborated,ctx).evidence,/2 个/)
const syndicated={...work,evidence:[work.proof,
 {...work.proof,url:work.proof.url+'?utm_source=a#news'},
 {...work.proof,url:'https://reprints.test/story'},
 {...secondary,url:'https://press.north.test/release'},
 {...secondary,url:'https://reprints-2.test/story'}]}
assert.equal(describe(syndicated,ctx).sources.length,2)
assert.equal(describe(syndicated,ctx).evidence,describe(work,ctx).evidence)
assert.equal(rank([syndicated,corroborated],ctx)[0],corroborated)
const second={...work,name:'Ava Page',org:'North Inc.'},third={...work,org:'East'}
assert.equal(rank([work,second,third],ctx)[1],third)
assert.equal(rank([work,second,third],{...ctx,org:'North'})[1],second)
assert.equal(rank([work,second,prominent],ctx)[1],second)
const contacted={...work,li:'https://www.linkedin.com/in/sample/'},preferred={...work,pref:['Spanish']}
assert.equal(rank([work,contacted],ctx)[0],contacted)
assert.equal(rank([contacted,preferred],ctx)[0],preferred)
assert.equal(rank([preferred,corroborated],ctx)[0],corroborated)
assert.equal(describe({...work,social:{url:'https://x.com/demo'}},ctx).contact,'')
const paper={...work,paperEvidence:work.proof,paperRecord:secondary,kind:'paper',proof:{...work.proof,url:'https://doi.org/10.1234/abc'},
 evidence:[{...secondary,url:'https://openalex.org/W123'}]}
assert.equal(describe(paper,ctx).evidence,'一处相关工作记录')
const fund={...prominent,kind:'fund'},partner={...prominent,kind:'portfolio',deal:{company:'Sample',proof:work.proof}}
assert.equal(rank([fund,partner],ctx)[0],partner)
assert.match(describe(partner,ctx).caveat,/领投/)
assert.equal(describe(partner,ctx).work,'Sample')
const contributor={...work,githubEvidence:secondary,kind:'github'}
assert.match(describe(contributor,ctx).contribution,/代码/)
assert.equal(describe({...prominent,proof:{...prominent.proof,direct:true,activity:true}},ctx).contribution,'有相关产品的创办记录')
assert.equal(rank([],ctx).length,0)
const byline={...contributor,proof:secondary,evidence:[secondary]}
const change={...byline,contribution:{url:'https://code.test/a1',excerpt:'Implement phone routing for restaurants'}}
assert.equal(rank([byline,change],ctx)[0],change)
assert.match(describe(byline,ctx).caveat,/待核实/)
assert.match(whyFirst([work,prominent],ctx),/更直接/)
assert.match(whyFirst([work,second],ctx),/相当/)
assert.match(whyFirst([preferred,work],ctx),/Spanish/)
const quote=record('https://sample.test/about','Ava Page built voice agents that answer calls for restaurants.')
const semantic={ctx,features:s=>['餐厅','电话'].filter((v,i)=>i?/answer calls/.test(s):/restaurants/.test(s)),taskOK:s=>/answer calls/.test(s)&&/restaurants/.test(s)}
const indirect=record('https://sample.test/else','Ava Page built calendars. The team built voice agents that answer calls for restaurants.')
for(const [e,ok] of [[quote,true],[indirect,false]]){
 const x=annotate({...work,proof:e,evidence:[e]},semantic)
 assert.equal(!!x.verifiedAction,ok)
 assert.equal(describe(x,ctx).contribution==='原文写明本人做过这项工作',ok)
}
console.log('Priority checks passed: strict eligibility, personal credit, relevance, independent sources, ties and bilingual comparisons.')
