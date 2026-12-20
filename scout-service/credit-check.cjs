'use strict'
// Run with node scout-service/credit-check.cjs [source-directory].
// No transport is available in the VM. The documents and episodes are synthetic.
const { test } = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = process.argv[2] || path.join(__dirname, '..')
function load(ScoutX) {
  const ctx = vm.createContext({ URL, URLSearchParams, ScoutX })
  for (const file of ['scout-social.js', 'scout-interviews.js', 'scout-work-first.js', 'scout-guests.js']) {
    vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), ctx, { filename: file })
  }
  return vm.runInContext('({work:ScoutWorkFirst, guests:ScoutGuests})', ctx)
}

const direct = 'Jane Smith, founder of Acme, built carbon removal equipment for industrial sites.'
const corroboration = 'Jane Smith, founder of Acme, runs the original workshop.'
const otherActor = 'Jane Smith, founder of Acme, built a bakery and Bob Jones built carbon removal equipment.'
const otherGuest = 'Jane Smith, founder of Acme, runs a bakery. Bob Jones built carbon removal equipment.'
const query = 'Find founders who built carbon removal equipment with public interviews'
function resolvedBrief() {
  const dimensions = ['carbon removal', 'equipment']
  return {
    ctx: { role: 'founder', business: true, dimensions, dimensionKeys: [...dimensions], core: query },
    roleOK: text => /\bfounder\b/i.test(text),
    features: text => dimensions.filter(k => text.toLowerCase().includes(k)),
    taskOK: text => /\bbuilt\b.*\bcarbon removal equipment\b/i.test(text),
  }
}

async function workSearch(first) {
  const { work } = load()
  const brief = resolvedBrief()
  const pages = [first, corroboration].map((s, i) => ({
    url: 'https://' + ['industry', 'journal'][i] + '.test/article',
    title: ['An industrial profile', 'A conversation about the workshop'][i],
    text: s + ' The article also covers the history of the local area, the wider industry, recent changes and upcoming events in the region.',
  }))
  const host = url => new URL(url).hostname
  const candidates = await work.search({
    host, root: host, valid: url => pages.some(page => page.url === url),
    exa: async (lane, term, prompt, urls) => urls ? pages.filter(page => urls.includes(page.url)) : lane === 'work' ? pages : [],
  }, brief, [], () => true)
  assert.equal(brief.ctx.creditScan.read, 2, 'must read both source pages')
  return { candidates, brief, work, pages }
}

test('Work credit cannot cross into another named subject’s clause', async () => {
  const { candidates, work, brief } = await workSearch(otherActor)
  assert.equal(work.rows(otherActor, brief).some(r => r.name === 'Jane Smith' && r.credit), false)
  assert.equal(candidates.length, 0)
  assert.equal(brief.ctx.creditScan.verified, 0)
})

test('Direct work plus an independent identity record retains the correct proof', async () => {
  const { candidates, pages } = await workSearch(direct)
  assert.equal(candidates.length, 1)
  const [person] = candidates
  assert.equal(person.name, 'Jane Smith')
  assert.equal(person.org, 'Acme')
  assert.equal(person.workFirst.verified, true)
  assert.equal(person.workFirst.proof.url, pages[0].url)
  assert.match(person.workFirst.proof.excerpt, /built carbon removal equipment/)
  assert.equal(person.workFirst.records[0].url, pages[1].url)
})

function episode(id, intro, handle) {
  return {
    collectionId: id, collectionName: 'Industry show ' + id, trackName: 'Jane Smith on the history of Acme ' + id,
    trackViewUrl: 'https://podcasts.apple.com/us/podcast/industry/id' + id + '?i=' + (1000 + id),
    releaseDate: '2025-04-03T09:00:00Z',
    description: intro + (handle ? '\nFollow Jane Smith on X: https://x.com/' + handle : ''),
  }
}

async function guestSearch(first, { githubHandle, fallback = false } = {}) {
  const podcastHandle = githubHandle ? 'janesmithqa' : ''
  const sources = [episode(101, first, podcastHandle), episode(202, corroboration, podcastHandle)]
  let checks = 0
  const { guests } = load(githubHandle && {
    github: async person => {
      checks++
      assert.equal(person.name, 'Jane Smith')
      assert.equal(person.org, 'Acme')
      const url = 'https://github.com/jane-test'
      return [{ ...person, url, xAccount: { handle: githubHandle, url: 'https://x.com/' + githubHandle, source: url, method: 'github' } }]
    },
  })
  const base = resolvedBrief()
  if (fallback) Object.assign(base.ctx, { fallbackTerms: ['carbon', 'removal', 'equipment'], business: false, dimensionKeys: [], dimensions: [] })
  const brief = guests.adapt(base, query + (githubHandle ? ' and X accounts' : ''))
  assert.equal(brief.ctx.guestPlan?.interview, true)
  if (githubHandle) assert.equal(brief.ctx.requireX, true)
  const candidates = await guests.search({
    tool: async (lane, label, run) => run(),
    get: async url => {
      const u = new URL(url)
      assert.equal(u.origin + u.pathname, 'https://itunes.apple.com/search')
      const identity = u.searchParams.get('term') === 'Jane Smith Acme'
      return { json: async () => ({ results: [sources[identity ? 1 : 0]] }) }
    },
  }, brief)
  assert.equal(brief.ctx.guestScan.episodes, 1, 'the discovery episode must parse')
  if (githubHandle) assert.equal(checks, 1, 'must compare both independent X claims')
  return { brief, candidates, sources }
}

test('A resolved interview brief still requires hands-on work, beyond a topic mention', async () => {
  const mention = 'Jane Smith, founder of Acme, discussed carbon removal equipment in the news.'
  const { brief, candidates } = await guestSearch(mention)
  assert.equal(brief.taskOK(mention), false)
  assert.equal(brief.taskOK(direct), true)
  assert.equal(candidates.length, 0)
})

for (const fallback of [false, true]) {
  const kind = fallback ? 'fallback' : 'resolved'
  test('Another guest’s project cannot qualify Jane with a ' + kind + ' brief', async () => {
    const { candidates, brief } = await guestSearch(otherGuest, { fallback })
    assert.equal(candidates.length, 0)
    assert.equal(brief.ctx.guestScan.verified, 0)
  })
  test('Direct evidence plus a second show qualifies Jane with a ' + kind + ' brief', async () => {
    const { candidates, sources } = await guestSearch(direct, { fallback })
    assert.equal(candidates.length, 1)
    const [person] = candidates
    assert.equal(person.name, 'Jane Smith')
    assert.equal(person.org, 'Acme')
    assert.equal(person.guests.verified, true)
    assert.equal(person.guests.count, 2)
    assert.equal(person.guests.proof.url, sources[0].trackViewUrl)
    assert.match(person.guests.proof.excerpt, /built carbon removal equipment/)
    assert.equal(person.guests.records[0].url, sources[1].trackViewUrl)
  })
}

test('Disputed X handles never remain the candidate’s primary link', async () => {
  const { candidates, sources } = await guestSearch(direct, { githubHandle: 'janedifferent' })
  // The search layer may drop the candidate or pass it to the final conflict filter.
  assert.ok(candidates.length <= 1)
  for (const person of candidates) {
    assert.equal(person.accountConflict, true)
    assert.ok(!person.xAccount)
    assert.ok(!person.url || sources.some(r => r.trackViewUrl === person.url), 'unsafe fallback URL ' + person.url)
  }
})

test('Matching X claims retain the account and its GitHub source', async () => {
  const { candidates } = await guestSearch(direct, { githubHandle: 'janesmithqa' })
  assert.equal(candidates.length, 1)
  const [person] = candidates
  assert.equal(person.accountConflict, false)
  assert.equal(person.xAccount.handle, 'janesmithqa')
  assert.equal(person.xAccount.url, 'https://x.com/janesmithqa')
  assert.equal(person.xAccount.source, 'https://github.com/jane-test')
  assert.equal(person.developerProof, person.xAccount.source)
})

test('A mention of the same business does not transfer another employee’s work', async () => {
  for (const actor of ['Bob Jones', 'Jane Anderson']) {
    const { candidates } = await guestSearch('Jane Smith, founder of Acme, runs a bakery. '+actor+' at Acme built carbon removal equipment.')
    assert.equal(candidates.length, 0)
  }
})
test('A matching episode title is not work evidence', () => {
  const { guests } = load()
  const p = guests.plan('Find founders with podcast interviews on carbon removal.')
  const r = { title: 'Jane Smith on carbon removal', intro: 'Jane Smith, founder of Acme, sells bread.', guest: 'The Show' }
  assert.deepEqual([...guests.extract(r,p)], [])
})
