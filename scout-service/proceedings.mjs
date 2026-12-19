// Fetch citation fields for a single published paper. The caller cannot supply
// a hostname, query, arbitrary path or redirect. Returned markup is never rendered.
export async function neurips({year,id,suffix},load=fetch){
 if(!Number.isInteger(year)||year<1987||year>new Date().getUTCFullYear()||
    typeof id!=='string'||!/^[0-9a-f]{32}$/.test(id)||
    !['','-Conference','-Datasets_and_Benchmarks','-Journal_Track'].includes(suffix))return null
 const url='https://proceedings.neurips.cc/paper_files/paper/'+year+'/hash/'+id+'-Abstract'+suffix+'.html'
 const res=await load(url,{headers:{'User-Agent':'TwinPublicPreview/1.0'},redirect:'manual',signal:AbortSignal.timeout(6500),cf:{cacheTtl:86400,cacheEverything:true}})
 if(!res.ok||res.redirected||!res.headers.get('content-type')?.includes('text/html'))return null
 const reader=res.body.getReader(),decoder=new TextDecoder()
 let raw=''
 try{
  while(raw.length<64000&&!raw.includes('</head>')){
   const {value,done}=await reader.read()
   if(done)break
   raw+=decoder.decode(value,{stream:true})
  }
 }finally{await reader.cancel()}
 const meta=raw.slice(0,64000).split('</head>')[0].match(/<meta\s+[^<>]{1,800}>/ig)||[]
 const citation=meta.filter(s=>/name=["']citation_(author|title|conference_title|journal_title|publication_date|inbook_title)["']/i.test(s)).slice(0,128).join('\n')
 return citation?{url,citation}:null
}
