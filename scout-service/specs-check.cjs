// First-party product evidence is conditional on public domain agreement.
const fs=require('node:fs'),assert=require('node:assert/strict')
const S=eval(fs.readFileSync(__dirname+'/../scout-specs.js','utf8')+'\nScoutSpecs')
const c={topic:'谁实际做过让访客按当地时间选择，预约后写入日历的工具？',dimensionKeys:['booking link','calendar availability']}
assert.deepEqual(S.requirements(c),['local','sync','author'])
assert.deepEqual(S.requirements({...c,topic:'找做预约工具的人'}),[])
const row={site:'https://exampleproduct.com/',sites:['https://www.exampleproduct.com/'],org:'Example Product'}
assert.equal(S.website(row),'https://exampleproduct.com')
for(const p of [{org:'Freestyle'},{sites:[]},{site:'https://exampleproduct.com:8080/'},{site:'https://exampleproduct.com@invalid.example/'},{site:'https://127.0.0.1/'},{site:'https://exampleproduct.com/user/'}])assert(!S.website({...row,...p}))
const page=S.extract('<a href="/help/invitee-time-zones">Doc</a> <a href="//example.com/help/fake">Skip</a><script>Automatically add meetings to your calendar</script>')
assert.deepEqual(page.links,['/help/invitee-time-zones'])
assert(!S.quote(page.text,'sync'))
assert(S.quote('We automatically add meetings to your calendar after booking.','sync'))
assert(!S.quote('We do not automatically add meetings to your calendar.','sync'))
assert(S.quote('Example detects the time zone automatically. It shows times in their local time.','local'))
assert(!S.quote('We use time zones.','local'))
const o={b:{cn:true},tool:async(l,name,fn,empty)=>empty}
const x={supported:true,confirmed:true,missing:[],evidence:[]}
S.verify(o,c,[x]).then(()=>{
 assert(!x.confirmed&&x.missing.length===3)
 console.log('Documentation: official domain, safe links, literal local time, calendar write and missing-proof demotion passed.')
}).catch(e=>{console.error(e);process.exitCode=1})
