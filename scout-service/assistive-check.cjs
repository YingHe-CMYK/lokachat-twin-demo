const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const ctx=vm.createContext({URL,URLSearchParams})
for(const src of ['social','interviews','guests','linkedin','assistive'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+src+'.js','utf8'),ctx)
const A=vm.runInContext('ScoutAssistive',ctx)
const cn='我们想做一款给盲人用的手机应用，拍张照就能听到周围有什么。帮我找一位做出过这类产品的创始人，讲讲用户具体怎么操作，再给我一个能约他聊聊的公开渠道。'
const en='Find a founder of a mobile app that lets blind users hear a description of a photo of their surroundings.'
const adapt=input=>A.adapt({ctx:{role:'founder',topic:'rewritten by planner'}},input)
assert(adapt(en).ctx.assistive)
assert(adapt(cn).ctx.assistive)
assert(!adapt('Find a founder of an app connecting blind people with volunteers for video calls.').ctx.assistive)
assert(!adapt('找一位盲人导航工具创始人').ctx.assistive)
const description='Built for blind users. Point the camera at nearby objects to hear a description of the scene. Share images from your phone by choosing us in the share sheet. The app can read and describe those images for you. Please email us at support@brightroad.example.'
const listing={kind:'software',trackId:29,trackViewUrl:'https://apps.apple.com/us/app/brightroad-ai/id29',trackName:'Brightroad AI',artistName:'Brightroad Technologies',sellerName:'Brightroad Technologies',sellerUrl:'https://brightroad.example',description}
assert(A.listing(listing))
for(const bad of [
 'Blind users may take a picture, then video call a volunteer to hear an object description.',
 'For blind users. Snap a photo of a document to hear the printed text.',
 'For blind users. Point your camera at objects to hear their description.',
 description.replace('hear a description of the scene','watch a video call'),
 description.replace('read and describe','edit'),
 'Coming soon. '+description
])assert(!A.listing({...listing,description:bad}),bad)
assert(!A.listing({...listing,sellerUrl:'https://unrelated.example'}))
assert(!A.listing({...listing,description:description.replace('brightroad.example','other.example')}).teamEmail)
const guest=(i,description)=>({trackName:'An interview with Dana Lopez',collectionId:i,collectionName:'Series '+i,
 trackViewUrl:'https://podcasts.apple.com/us/podcast/programme/id'+i+'?i='+i,description})
const credit=guest(1,'Dana Lopez, co-founder of Brightroad AI, shares how the mobile app makes photographs accessible to blind people.')
const record=guest(2,'Today we meet Dana Lopez, founder of Brightroad, to learn about tools for visually impaired people.')
async function run(q,app,episodes,count){
 const b=adapt(q)
 const hits=await A.search({tool:async(l,n,fn)=>fn(),get:async url=>({json:async()=>({results:new URL(url).searchParams.get('entity')==='software'?[app]:episodes})})},b)
 assert.equal(hits.length,count)
 if(!count)return
 const x=hits[0]
 assert.equal(x.name,'Dana Lopez')
 assert.equal(x.assistive.teamContact,app.trackViewUrl)
 assert.equal(x.assistive.teamEmail,'support@brightroad.example')
 assert.equal(x.assistive.records.length,2)
 assert.equal(x.homepage,undefined)
 assert(b.scopeOK(x.text))
 assert(x.branchReason.includes(x.assistive.teamEmail))
}
;(async()=>{
 await run(cn,listing,[credit,record],1)
 await run(en,listing,[credit,record],1)
 await run(en,listing,[credit,credit],0)
 await run(en,listing,[credit,guest(3,record.description.replace('Dana Lopez','Casey Jordan'))],0)
 await run(en,listing,[credit,guest(3,record.description.replace('Brightroad','Brightroad Investors'))],0)
 await run(en,{...listing,description:description.replace('brightroad.example','unrelated.example')},[credit,record],0)
 await run(en+' Personal contact.',listing,[credit,record],0)
 console.log('PASS accessibility · mechanism, product, two independent founder credits, channel provenance, English and Chinese.')
})().catch(e=>{console.error(e);process.exitCode=1})
