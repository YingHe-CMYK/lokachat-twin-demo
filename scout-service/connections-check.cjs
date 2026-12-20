// Synthetic data. Only the URL parser and the in-memory connections module are available.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const scope=vm.createContext({URL})
for(const file of ['scout-linkedin.js','scout-connections.js']){
 vm.runInContext(fs.readFileSync(__dirname+'/../'+file,'utf8'),scope)
}
const C=vm.runInContext('ScoutConnections',scope)
const csv='\uFEFFNotes:\r\n"When exporting, some email addresses may be missing."\r\n\r\n'+
 'First Name,Last Name,URL,Email Address,Company,Position,Connected On\r\n'+
 'Lin,Park,https://uk.linkedin.com/in/lin-park/?trk=demo,ignore@example.org,"Studio, Lab","Creative\r\nDirector",1 Jan 2026\r\n'+
 'Lin,Park,https://www.linkedin.com/in/lin-park,,Other,,\r\n'+
 'Maya,Bell,https://linkedin.com/in/maya,,Stealth,,\r\n'+
 'Ray,Lin,https://linkedin.com/company/org,,Unseen,,\r\n'+
 'Ari,West,https://linkedin.com.evil.com/in/ari,,Unseen,,\r\n'+
 'Bob,Lee,,,Unseen,,'
const check=(result,expected)=>assert.deepEqual({...result},expected)
const no={direct:false,via:''}
assert.equal(C.count(),0)
check(C.load(csv),{type:'connections',count:2})
check(C.match('https://www.linkedin.com/in/lin-park','Other'),{direct:true,via:''})
check(C.match('https://www.linkedin.com/in/lin-park-fake','Studio, Lab','Lin Park'),no)
check(C.match('https://linkedin.com/in/another',' Studio,   Lab ','Alex Li'),{direct:false,via:'Lin Park'})
for(const name of ['Studio','Studio, Labs','Other','Unseen','Stealth',''])check(C.match('',name),no)
check(C.load('"First Name","Last Name","Summary","Headline","Industry"\nKim,Lee,"Do not\nretain","CEO, ""Lab""",Software'),{type:'profile',headline:'CEO, "Lab" · Software'})
assert.equal(C.count(),2)
for(const bad of ['',null,'Given Name\nKim','Headline,Industry\n,','Headline,Industry\na,b\nc,d',csv+'\r\n"unfinished',csv+'\r\nbroken,row','First Name,Last Name,URL,Company\nA,B,,XYZ']){
 assert.throws(()=>C.load(bad))
 assert.equal(C.count(),2)
}
check(C.load('Last Name,First Name,Profile URL,Company\nJames,Tao,https://www.linkedin.com/in/tao,Studio'),{type:'connections',count:1})
check(C.match('https://www.linkedin.com/in/lin-park','Other'),no)
check(C.match('https://linkedin.com/in/tao/','Studio'),{direct:true,via:''})
C.clear()
assert.equal(C.count(),0)
check(C.match('https://www.linkedin.com/in/tao','Studio'),no)
console.log('LinkedIn import, local matching, namesakes, invalid CSV, replacement and clear passed.')
