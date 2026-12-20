// node scout-service/build-capabilities.cjs path-to-yc-oss-companies-all.json
// No names, biographies, excerpts or contact details enter the index.
const fs=require('node:fs'),vm=require('node:vm'),root=__dirname+'/../'
const fit=vm.runInNewContext(['scout-problem.js','scout-product-fit.js'].map(f=>fs.readFileSync(root+f,'utf8')).join('\n')+'\nScoutProductFit')
const posts=Object.fromEntries(fit.indexGoals().map(g=>[g.label,[]]))
const projects=new Map(JSON.parse(fs.readFileSync(process.argv[2])).map(p=>[p.id,p]))
const goals=fit.indexGoals()
let covered=0
for(const [id,,slug] of require(root+'scout-projects.json').items){
 const p=projects.get(id)
 if(!p||p.slug!==slug)continue
 covered++
 const text=[p.one_liner,p.long_description].join('\n')
 for(const g of goals)if(g.test(text))posts[g.label].push(id)
}
if(covered<5000)throw Error('Cannot verify the project ID mapping')
fs.writeFileSync(root+'scout-capabilities.json',JSON.stringify(posts)+'\n')
console.log(covered,'source projects,',goals.length,'posting lists')
