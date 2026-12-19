import vm from 'node:vm'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const context=vm.createContext({URL,URLSearchParams})
for(const name of ['social','maintainers'])vm.runInContext(fs.readFileSync(new URL('../scout-'+name+'.js',import.meta.url),'utf8'),context)
const M=vm.runInContext('ScoutMaintainers',context)
const c=M.intent('找维护过开源 Python 说话人分离工具、能讨论重叠语音处理的人。')
assert(c?.speech)
assert(!M.intent('找维护过开源 Python 说话人分离工具、已解决重叠语音处理的人，必须实现实时功能。'))
const slug='owner/voice',ref='main',url='https://github.com/'+slug
const owner={login:'owner',id:32,type:'User',html_url:'https://github.com/owner'}
const repo={id:54,owner,full_name:slug,name:'voice',language:'Python',html_url:url,has_issues:true,license:{spdx_id:'MIT'},default_branch:ref}
const doc=M.description(repo,c,'Does not support overlapping speech.\nAsk @owner about overlapping speech.\n<!-- obsolete overlapping speech -->')
assert.equal(JSON.stringify(doc.snippets),JSON.stringify(['Does not support overlapping speech.']))
for(const bad of ['test/../x','https://example.org'])assert(!M.eligible({...repo,full_name:bad},c))
assert(!M.eligible({...repo,default_branch:'../x'},c))
const change=i=>({repository:repo,author:owner,commit:{author:{name:'Avery Walker'},message:i===1?'Improve speaker diarization':'Support diarization intervals'},html_url:url+'/commit/'+String(i).repeat(40),sha:String(i).repeat(40)})
const a=change(1),b=change(2)
assert.equal(M.verify(repo,[a,b],doc,c).maintenance.issues,url+'/issues')
for(const invalid of [a,{...b,author:{...owner,id:48}},{...b,repository:{...repo,id:42}},{...b,commit:{...a.commit,message:'Fix typo in README'}}])assert(!M.verify(repo,[a,invalid],doc,c))
for(const invalid of [{url:doc.url,snippets:['Supports transcription.']},{...doc,url:url+'/blob/test/README.md'}])assert(!M.verify(repo,[a,b],invalid,c))
assert(!M.verify({...repo,has_issues:false},[a,b],doc,c))
assert(M.intent('Find an open source Python maintainer working on "streaming video" and "timestamp drift".'))
console.log('Maintainers • scope, documentation, ID, evidence, dedup, channel OK')
