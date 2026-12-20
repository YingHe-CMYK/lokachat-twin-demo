const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const env=vm.createContext({URL,URLSearchParams})
for(const key of ['social','practice'])vm.runInContext(fs.readFileSync(__dirname+'/../scout-'+key+'.js','utf8'),env)
const P=vm.runInContext('ScoutPractice',env)
const q='请找两位公开过说话人分离研究代码的作者，准备中文实操分享。'
const {ctx}=P.adapt({ctx:{topic:q}},q)
assert.equal(ctx.practice,'speaker diarization')
assert.equal(ctx.minimum,2)
assert(!P.adapt({ctx:{}},'请给说话人分离项目做中文分享。').ctx.practice)
const r={id:112,full_name:'example-org/xyz',name:'xyz',owner:{login:'example-org'},html_url:'https://github.com/example-org/xyz',default_branch:'main',private:false}
const doc='## Citation\n@article{talk,\n  author={River, Morgan and Robin West},\n  title={{On speaker diarization}},\n  year={2024}\n}\noutput = pipeline("audio.wav")\n'
const sha='a'.repeat(40)
const commit={author:{type:'User',login:'morgan',id:222,html_url:'https://github.com/morgan'},commit:{author:{name:'Morgan RIVER'},message:'Improve diarization of long speeches'},sha,parents:[{}],html_url:r.html_url+'/commit/'+sha}
const row=P.join(r,doc,[commit],ctx)[0]
assert.equal(row.practice.mode.kind,'audio')
assert.equal(row.practice.proof.url,r.html_url)
assert.equal(P.join(r,doc.replace('River, Morgan','Another Name'),[commit],ctx).length,0)
assert.equal(P.join(r,doc.replace('speaker diarization','Image analysis'),[commit],ctx).length,0)
for(const bad of [{sha:'abc'},{author:null},{parents:[]},{html_url:'https://example.org'},{commit:{...commit.commit,message:'Update README.md'}}])assert.equal(P.join(r,doc,[{...commit,...bad}],ctx).length,0)
const secondary={...row,org:'other/app',name:'Robin West',practice:{...row.practice,mode:P.readiness('from lib import analyze\ncompute embeddings')}}
assert.equal(P.order([secondary,row],ctx)[0].name,row.name)
assert.match(ctx.branchSummary,/Morgan/)
assert.match(row.branchReason,/中文.*待确认/)
console.log('Research practice, named contribution, repository and demo ranking passed.')
