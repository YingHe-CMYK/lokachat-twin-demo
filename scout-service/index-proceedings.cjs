// Run with the path to downloaded public NeurIPS annual tables of contents.
// Save bibliographic fields only. No abstracts, full texts or contact details.
const fs=require('node:fs'),path=require('node:path'),dir=process.argv[2]
const byYear={}
for(const file of fs.readdirSync(dir).filter(f=>/^\d{4}\.html$/.test(f))){
 const text=fs.readFileSync(path.join(dir,file),'utf8')
 const year=file.slice(0,4),rows={}
 for(const match of text.matchAll(/href="\/paper_files\/paper\/(\d{4})\/hash\/([a-f\d]{32})-Abstract.html">([^<>]+)<\/a>\s*<span class="paper-authors">([^<>]+)<\/span>/gi)){
  if(match[1]!==year)throw Error('year mismatch')
  rows[match[2]]=[match[3].trim(),match[4].trim().split(/,\s+/)]
 }
 if(Object.keys(rows).length<120)throw Error('unexpected format: '+file)
 byYear[year]=rows
 console.log(year,Object.keys(rows).length)
}
fs.writeFileSync(path.join(__dirname,'proceedings.json'),JSON.stringify({source:'https://proceedings.neurips.cc/paper/',byYear})+'\n')
