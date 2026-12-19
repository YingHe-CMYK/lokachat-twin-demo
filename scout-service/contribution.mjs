// Validate public, immutable commit identifiers, return only filenames and
// observed signals. Never proxy arbitrary URLs, patch text, emails or cookies.
const repo=/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_][a-z0-9_.-]{0,86}$/i
export function scan(raw,hash){
 if(!raw.startsWith('From '+hash+' ')||!/^From: .{1,190} </m.test(raw))return []
 const files=[]
 for(const block of raw.split(/^diff --git /m).slice(1,100)){
  const file=block.match(/^a\/([a-z0-9_/][a-z0-9._/-]{1,185}) b\/\1\r?\n/i)?.[1]
  if(!file||file.includes('..')||!/\.(?:[cm]?[jt]sx?|py|go|rs|vue|svelte|html|swift|kt|java|cpp|cc|dart)$/i.test(file)||/(?:^|[./_-])(?:vendor|docs?|examples?|dist|demo|fixtures?|mocks?|generated|test[s]?|specs?|snapshots?|__tests__|node_modules|min)(?:[./_-]|$)/i.test(file))continue
  const lines=block.split('\n').filter(l=>/^\+(?!\+\+)\s*\S/.test(l)&&!/^\+\s*(?:#|\/\/|\/\*|\*|<!--)/.test(l)&&l.length<=1200)
  const code=lines.join('\n')
  if(lines.length<3)continue
  const flags=[]
  const flag=(k,t)=>{if(t.test(code))flags.push(k)}
  flag('dialog',/\b(?:alert)?dialog\b|aria-modal|Modal(?:Content|Overlay|Dialog)?\b/i)
  flag('loop',/focus[-_]?trap|trapFocus|focusLock|containFocus|FocusScope|focusable(?:Selector|Node|Elements?)|tabbables?|(?:last|first)(?:Focusable|Tabbable)/i)
  flag('return',/restoreFocus|returnFocus|(?:trigger|opener)\.focus\(|(?:prev(?:ious)?(?:ly)?|return|trigger|opener|prior|last)(?:Active|Focused|Button|Focus|Element|Ref|Target)\w*.{0,80}\.focus\(|document\.activeElement/i)
  flag('key',/onKeyDown|['"]key(?:down|up)['"]|\.key\b|keyboardevent/i)
  flag('escape',/['"]Esc(?:ape)?['"]|onEscapeKeyDown/i)
  flag('tab',/['"]Tab['"]|\.shiftKey/i)
  flag('focus',/\.focus\(|initialFocus|autoFocus|useFocusTrap/i)
  flag('image',/imageData|\.getContext\(|\.drawImage\(|\.toBlob\(|createObjectURL\(|(?:process|load|resize|transform)Image/i)
  flag('cutout',/removeBackground|backgroundRemoval|remove_background|remove_bg|segmentation|RMBG|rembg|(?:alpha|image|output|foreground)Mask/i)
  flag('local',/webgpu|wasm|transformers|\.run\(|\.infer\(|\.predict\(|onnxruntime|RawImage|pipeline\(/i)
  flag('replay',/sessionReplay|replay|recording|rrweb|player\b|playback|timestamp|seekTo|\.jumpTo/i)
  flag('exception',/(?:Error|Exception)(?:Id|Stack|Event|Object|Message|Info|List|Boundary|Type|Preview|Page|Detail|Payload|Card|Trace|Frame|Timeline)|stackTrace|onerror|unhandledrejection|\.errors\b|\.stack\b|['"]error['"]/i)
  if(flags.length)files.push({file,flags})
 }
 return files.slice(0,36)
}
export async function read(url,limit,load){
 const r=await load(url,{redirect:'manual',headers:{'User-Agent':'TwinPublicPreview/1.0 (+https://yinghe-cmyk.github.io/lokachat-twin-demo/workflow.html)'},signal:AbortSignal.timeout(6000)})
 if(!r.ok||r.redirected||!r.headers.get('content-type')?.startsWith(url.endsWith('.patch')?'text/plain':'text/html')){await r.body?.cancel();return ''}
 const reader=r.body.getReader(),decoder=new TextDecoder()
 let raw='',size=0
 try{
  while(size<limit){
   const {done,value}=await reader.read()
   if(done)break
   raw+=decoder.decode(value.subarray(0,limit-size),{stream:true})
   size+=value.length
  }
 }finally{await reader.cancel().catch(()=>{})}
 if(url.endsWith('.patch'))return raw
 for(const match of raw.matchAll(/<script[^>]*type="application\/json"[^>]*>([^]*?)<\/script>/gi)){
  if(!match[1].includes('"rawLines"'))continue
  let lines
  try{JSON.parse(match[1],(k,v)=>{if(k==='rawLines'&&Array.isArray(v)&&v.every(t=>typeof t==='string'))lines=v;return v})}catch{continue}
  if(lines)return lines.join('\n').slice(0,80000)
 }
 return ''
}
export async function inspect({slug,hash,ref},load=(url,opt)=>fetch(url,opt)){
 if(typeof slug!=='string'||!repo.test(slug)||slug.includes('..')||typeof hash!=='string'||!/^[a-f0-9]{40}$/.test(hash)||ref!=null&&!['main','master','develop'].includes(ref))return null
 const url='https://github.com/'+slug+'/commit/'+hash
 const [patch,doc]=await Promise.all([read(url+'.patch',480000,load),ref?read('https://github.com/'+slug+'/blob/'+ref+'/README.md',590000,load).catch(()=>''):''])
 const files=scan(patch,hash)
 if(!files.length)return null
 const text=doc.replace(/<!--[^]*?-->/g,' ').replace(/!?\[([^\]]*)\]\([^)]+\)/g,'$1').replace(/<[^>]+>/g,' ')
 const snippets=text.split(/\n|(?<=[.!?])\s+/).map(v=>v.replace(/[*|#_]/g,'').trim()).filter(v=>v.length>12&&v.length<300&&!/https?:|@|[0-9]{9,}/.test(v)&&/self.host|session replay|error monitoring|javascript errors?|error tracking|background removal|remove background|browser|on.device|client.side|locally/i.test(v)).slice(0,9)
 return {url,files,snippets}
}
