import json,hashlib,html,subprocess,sys,time,re
from pathlib import Path
root=Path(sys.argv[1])
root.mkdir(parents=True,exist_ok=True)
holdout='--holdout' in sys.argv[2:]
# Freeze the company sample based on the published directory at a83a997, before building the new matching code.
rows=[p for p in json.load(open('directory.json'))['projects'] if re.fullmatch('https://www.ycombinator.com/companies/[a-z0-9-]+',p['founder_source'] or '')]
urls={p['founder_source']:p['name'] for p in rows}
urls=sorted(urls.items(),key=lambda p:hashlib.sha256(('people27:founder:'+p[0]).encode()).digest())
urls=urls[100:150] if holdout else urls[:100]
(root/'selection.json').write_text(json.dumps(urls,indent=1))
for i,(url,name) in enumerate(urls):
 path=root/('ref%03d.json'%i)
 if path.exists():continue
 p=subprocess.run(['curl','--max-time','13','-sS','-w','%{http_code}',url],stdout=subprocess.PIPE)
 data,code=p.stdout[:-3].decode(errors='ignore'),p.stdout[-3:].decode()
 if code in ['429','403']:print('paused',code,i);break
 try:
  if code!='200':raise ValueError('HTTP '+code)
  decoded=html.unescape(data)
  founders=json.JSONDecoder().raw_decode(decoded.split('"founders":',1)[1])[0]
  people=[{k:x.get(k) for k in ('full_name','title','twitter_url')} for x in founders if x['is_active'] and x.get('full_name')]
  assert people
  path.write_text(json.dumps({'url':url,'company':name,'people':people},ensure_ascii=False))
 except Exception as e:print(i,'unavailable',code)
 if i%10==0:print(i,flush=True)
 time.sleep(1)
