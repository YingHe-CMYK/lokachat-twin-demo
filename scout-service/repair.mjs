// Answer a bounded question about an immutable public commit. Return neither
// patch text nor addresses. The client checks the GitHub user ID and PR link.
import fixes from '../scout-fixes.js'
import {read} from './contribution.mjs'
const person=/^[\p{L}\p{M}][\p{L}\p{M}.'’ -]{1,85}$/u
const repo=/^[a-z0-9][a-z0-9-]{0,38}\/[a-z0-9_][a-z0-9_.-]{0,86}$/i
export function matchFile(raw,{hash,dimensions,author}){
 if(!raw.startsWith('From '+hash+' '))return
 const header=raw.split(/\r?\n\r?\n/,1)[0]
 const names=[...header.matchAll(/^From: "?([^<>"\r\n]{1,90}?)"? <[^<>\r\n]+>\r?$/gm)]
 if(names.length!==1||names[0][1].trim()!==author)return
 // Read added code from real diff hunks, never the commit message, examples
 // of patches in an email body, unchanged context or deletions.
 const separator=raw.match(/\r?\n---\r?\n/)
 if(!separator)return
 const chunks=raw.slice(separator.index).split(/^diff --git /m).slice(1,100),files=[]
 for(const chunk of chunks){
  const filename=chunk.match(/^a\/([a-z0-9_/][a-z0-9._+/-]{1,185}) b\/\1\r?\n/i)?.[1]
  if(!filename||filename.includes('..')||!chunk.includes('\n+++ b/'+filename+'\n'))continue
  const patch=chunk.split(/^@@ -\d+(?:,\d+)? \+\d+(?:,\d+)? @@[^\n]*\n/m).slice(1).join('\n')
  const additions=patch.split('\n').filter(v=>v.length<=1200&&/^\+(?!\+\+)\s*\S/.test(v))
  if(additions.length)files.push({filename,patch:additions.join('\n'),additions:additions.length})
 }
 return fixes.implementation(files,{dimensions})
}
export async function repair({slug,hash,dimensions,author},load=fetch){
 if(typeof slug!=='string'||!repo.test(slug)||slug.includes('..')||typeof hash!=='string'||!/^[a-f0-9]{40}$/.test(hash)||
  typeof author!=='string'||!person.test(author)||!Array.isArray(dimensions)||dimensions.length<2||dimensions.length>6||
  new Set(dimensions).size!==dimensions.length||!dimensions.every(k=>fixes.keys.includes(k)))return null
 const raw=await read('https://github.com/'+slug+'/commit/'+hash+'.patch',480000,load)
 const file=matchFile(raw,{hash,dimensions,author})
 return file?{file,slug,hash,author}:null
}
