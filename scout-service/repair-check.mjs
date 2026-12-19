import {repair} from './repair.mjs'
import assert from 'node:assert/strict'
const hash='a'.repeat(40),slug='sample/recovery',author='Test User',dimensions=['iOS','Bluetooth','recording','disconnect']
const opt={hash,slug,author,dimensions}
const text='From '+hash+' Mon Sep 17 00:00:00 2001\nFrom: Test User <noreply@example.org>\nSubject: [PATCH] Fix route changes\n\n---\n 1 file changed\n\ndiff --git a/Audio.swift b/Audio.swift\nindex abc..def 100644\n--- a/Audio.swift\n+++ b/Audio.swift\n@@ -10,1 +10,4 @@\n+if reason == .oldDeviceUnavailable && bluetoothConnected {\n+  restartRecording()\n+  audioEngine.inputNode.installTap()\n+}\n'
const read=raw=>(url,o)=>{
 assert.equal(url,'https://github.com/'+slug+'/commit/'+hash+'.patch')
 assert.equal(o.redirect,'manual')
 return new Response(raw,{headers:{'content-type':'text/plain'}})
}
for(const q of [{slug:'../other'},{author:'x@example.org'},{hash:'notvalid'},{dimensions:['iOS','iOS']},{dimensions:['iOS','survey']}])assert.equal(await repair({...opt,...q},()=>assert.fail('unexpected network')),null)
for(const v of [text.replace(hash,'b'.repeat(40)),text.replace(author,'Someone Else'),text.replaceAll('Audio.swift','Audio.test.swift'),text.replace('@@ -','- '),text.replaceAll('\n+','\n-'),text.replace('+++ b/Audio','+++ b/Other')])assert.equal(await repair(opt,read(v)),null)
assert.deepEqual(await repair(opt,read(text)),{slug,hash,author,file:'Audio.swift'})
console.log('PASS immutable author and implementation check, strict response fields, no private addresses or source')
