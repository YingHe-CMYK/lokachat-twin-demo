"""Refresh factual partner–company–stage records from the firm's public directory.
Run from the repo root with Python 3. Optional --cache reads a local audit capture.
Fail closed on schema drift. No profiles or companies are selected by name.
"""
import argparse, datetime, html, json, pathlib, re, time, urllib.request

parser=argparse.ArgumentParser()
parser.add_argument('--cache',type=pathlib.Path)
cache=parser.parse_args().cache
base='https://www.firstround.com'

def read(path,key):
    if cache:
        return (cache/key).read_text()
    time.sleep(1)
    with urllib.request.urlopen(base+path,timeout=25) as r:
        return r.read().decode()

def link(page, pattern):
    hits=set(v.strip() for v in re.findall('href="([^"]+)"',page) if re.fullmatch(pattern,v.strip(),re.I))
    return hits.pop() if len(hits)==1 else ''

# Use observable product characteristics. Category alone does not imply collaboration.
topics={
    'spreadsheet apps':r'(?=.*spreadsheet)(?=.*app)',
    'document workspace':r'documents worked more like software|document collaboration',
    'workflow automation':r'automat.*workflows?|workflows?.*automat',
    'automated timekeeping':r'automated timekeeping',
    'collaborative design':r'collaborate.*design|design.*collaborate',
    'security':r'\bsecurity\b',
    'developer tools':r'\bdevelopers?\b',
    'model inference':r'inference|model serving',
    'payments':r'\bpayments\b',
    'customer support':r'customer (?:support|service)',
    'legal':r'law firms|lawyers|legal',
    'sales':r'\bsales\b',
    'marketing':r'\bmarketing\b',
    'education':r'school|classroom|education',
    'open source':r'open[ -]source',
    'LLM':r'\bLLMs?\b|language models?'
}
directory=read('/team/','frteam')
partners={}
for slug,label in sorted(set(re.findall(r'href="/team/investing/([a-z-]+)"[^>]*>.*?<img alt="([^"]+)"',directory))):
    path='/team/investing/'+slug
    body=read(path,'team-'+slug).split('<body',1)[1].split('<footer',1)[0]
    body=re.sub(r'<script.*?</script>','',body,flags=re.S)
    name=html.unescape(label)
    bio=' '.join(html.unescape(re.sub(r'<[^>]*>',' ',body)).split())
    if name+' Partner ' not in bio[:185]:
        continue
    partners[name]={'url':base+path+'/', 'li':link(body,r'https://(?:www\.)?linkedin\.com/in/[\w%-]+/?'),
        'x':link(body,r'https://(?:www\.)?(?:twitter|x)\.com/[\w]{1,15}/?')}
page=read('/companies/','fr')
flight=''.join(json.loads(t) for t in re.findall(r'self.__next_f.push\(\[1,("(?:[^"\\]|\\.)*")\]\)',page))
def extract(name):
    return json.JSONDecoder().raw_decode(flight[flight.index('[',flight.index(name)):])[0]
categories={v['id']:v['title'] for v in extract('"companyCategories":[{"featured')}
deals=[]
for v in extract('"companies":[{"cardType"'):
    people=[p for p in v.get('partners') or [] if p in partners]
    if not people or not v.get('initialPartnership'):
        continue
    statement=' '.join(n['text'] for row in v.get('statement') or [] for n in row['children'])
    site=v.get('website') or ''
    deals.append({'company':v['title'],'stage':v['initialPartnership'],'partners':people,
        'category':[categories[c] for c in v.get('companyCategories') or [] if c in categories],
        'topics':[k for k,p in topics.items() if re.search(p,statement,re.I)],
        'site':site if site.startswith('https://') else '',
        'url':base+'/companies/'+v['slug']+'/' if v.get('sectionsCount') else base+'/companies/'})
if len(deals)<40 or len(partners)<3:
    raise ValueError('Source format or roster changed. Inspect before publishing.')
data={'date':str(datetime.datetime.now(datetime.timezone.utc).date()),'org':'First Round','partners':partners,'deals':deals}
pathlib.Path('scout-portfolio.json').write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
print(data['date'],len(partners),'partners',len(deals),'companies')
