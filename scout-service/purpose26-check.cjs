'use strict'
// Exercise decisions on opposite cases. No profile or network required.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8')
const env=vm.createContext({URL,URLSearchParams,AbortController,AbortSignal,performance,window:{}})
for(const [,file] of read('scout.html').matchAll(/<script src="(scout-[a-z0-9-]+\.js)/g)){
 vm.runInContext(read(file),env,{filename:file})
 if(file==='scout-net.js')break
}
const [I,O,P,G,R]=vm.runInContext('[ScoutIntent,OpenScout,ScoutPurpose,ScoutProfession,ScoutPriority]',env)
const brief=q=>I.portrait(q,{},O.norm,O.terms)
const person=excerpt=>({name:'Casey Liu',proof:{url:'https://example.org/story',excerpt}})
const q="We're bootstrapped. We need customers for our voice AI, not investors. Who has sold into hospitals?"
const sales=P.adapt(brief(q),P.sales(I.infer(q).required)).ctx
assert.equal(sales.role,'sales')
assert.ok(sales.dimensionKeys.some(k=>/voice/.test(k)))
assert.equal(sales.salesTargets.join(),'hospitals')
assert.ok(P.salesProof(person('Casey Liu sold voice AI tools to hospitals.'),sales))
for(const s of ['Casey Liu built voice AI for hospitals.','Casey Liu advised Dana who sold voice AI to hospitals.','Casey Liu sold voice AI to banks where staff help hospitals.','Casey Liu never sold voice AI to hospitals.','Casey Liu sold software to hospitals.','Dana Kim sold voice AI to hospitals. Casey Liu works there.','Casey Liu sold voice AI to clinics, not hospitals.']){
 assert.equal(P.salesProof(person(s),sales),'',s)
}
const round=brief('Our startup sells observability tools. Who could lead our pre-seed round, preferably with an X profile?')
assert.equal(round.ctx.leadRound,true)
assert.equal(round.ctx.requireX,false)
assert.deepEqual([...round.ctx.preferences],['Personal X'])
assert.ok(P.leadProof(person('Casey Liu led a pre-seed round for an observability startup.'),round))
for(const s of ['Casey Liu signed an announcement about an observability pre-seed investment.', 'Casey Liu led a seed investment in observability.','Casey Liu led a pre-seed round for a biotech company.', 'Casey Liu led a pre-seed round. Another investor backed observability.','Casey Liu wants to lead a pre-seed round in observability.','Casey Liu’s firm led a pre-seed round for an observability startup.']){
 assert.equal(P.leadProof(person(s),round),'',s)
}
assert.ok(!brief('Who could join our pre-seed round in observability?').ctx.leadRound)
assert.ok(I.infer('Who should I meet?').clarify?.choices.length)
assert.ok(I.infer('I need the best person to help with our launch.').clarify?.choices.length)
const pref={field:'voice',role:'investor',goal:'source'}
assert.equal(P.personalize('Who should I meet?',pref).q,'Find founders of voice AI companies.')
assert.equal(P.personalize('I need an investor in fintech.',pref),undefined)
assert.equal(P.personalize('Who should I meet?',{}),undefined)
const job=G.plan('Group Product Manager Located In Florida')
const row={name:'Riley Kay',via:'linkedin',li:'https://www.linkedin.com/in/example',roleOk:true,regionOk:true,orgOk:true,eligible:true,occupation:'Group Product Manager',place:'Miami, Florida'}
assert.ok(G.profile(job,row))
assert.ok(!G.meets(job,row))
for(const invalid of [{place:'California'},{occupation:'Product Manager'},{occupation:'Former Group Product Manager'},{conflict:true},{eligible:false},{li:''}]){
 assert.ok(!G.profile(job,{...row,...invalid}),JSON.stringify(invalid))
}
console.log('PASS sales, personal lead credit, optional X, ambiguous and profile-driven searches, single-source separation')
