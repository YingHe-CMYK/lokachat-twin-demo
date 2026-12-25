/* ============================================================================
 * LokaChat Magic TV × 1:1 Twin (v24) — End-to-End Engine Verification Suite
 * Tests real integration of:
 *   - v24/index.html fetch rewriter & avatar wrapper (including search match bug fix!)
 *   - v24/magic-tv-engine.js
 *   - v24/twin-conference-stage.js
 *   - root twin-people-corpus.js (2,181 profiles) & twin-graph-engine.js
 *   - v23/twin-ledger-harness.js & v23/twin-reception-passport.js
 * ============================================================================ */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const V24_DIR = __dirname;
const ROOT_DIR = path.resolve(V24_DIR, '..');

function logPass(name, detail = '') {
  console.log(`PASS  ${name}${detail ? ' — ' + detail : ''}`);
}

async function loadBrowserCorpus() {
  const sandbox = {
    window: {},
    globalThis: null,
    URL,
    console,
    setTimeout: () => 0,
    fetch: async (url) => {
      const clean = String(url).replace(/^\.\//, '');
      const full = path.join(ROOT_DIR, clean);
      return {
        ok: true,
        json: async () => JSON.parse(fs.readFileSync(full, 'utf8'))
      };
    }
  };
  sandbox.globalThis = sandbox;
  sandbox.window = sandbox;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT_DIR, 'twin-people-corpus.js'), 'utf8'), sandbox);
  await sandbox.TwinPeopleCorpus.ensureDirectoryLoaded();
  return sandbox.TwinPeopleCorpus;
}

async function main() {
  const corpus = await loadBrowserCorpus();
  const graph = require(path.join(ROOT_DIR, 'twin-graph-engine.js'));
  const ledger = require(path.join(ROOT_DIR, 'v23', 'twin-ledger-harness.js'));
  const passport = require(path.join(ROOT_DIR, 'v23', 'twin-reception-passport.js'));
  const MagicTVEngine = require(path.join(V24_DIR, 'magic-tv-engine.js'));
  const TwinConferenceStage = require(path.join(V24_DIR, 'twin-conference-stage.js'));

  const totalCorpus = corpus.allPeople().length;
  assert.strictEqual(totalCorpus, 2181, `Expected 2181 corpus profiles, got ${totalCorpus}`);

  // --------------------------------------------------------------------------
  // 1. Verify v24/index.html fetch rewriter + search avatarUrl bug fix
  // --------------------------------------------------------------------------
  const indexHtml = fs.readFileSync(path.join(V24_DIR, 'index.html'), 'utf8');
  assert(indexHtml.includes('<title>LokaChat · Magic TV × 1:1 Twin (v24)</title>'), 'index.html title mismatch');
  assert(indexHtml.includes('id="magicTvApp"'), 'index.html missing #magicTvApp');
  assert(indexHtml.includes('(?:v23|v24)'), 'index.html fetch rewriter must support both v23 and v24');
  assert(indexHtml.includes('item.person'), 'index.html must rewrite res.matches[i].person.avatarUrl');

  const scriptBlocks = [...indexHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  assert(scriptBlocks.length >= 2, 'Expected 2 inline scripts in v24/index.html');

  const htmlSandbox = {
    location: { origin: 'http://localhost:8765', href: 'http://localhost:8765/v24/index.html' },
    URL,
    document: { querySelector: () => ({ getAttribute: () => '../' }) },
    window: {
      fetch: async (input) => (typeof input === 'string' ? input : input.href),
      TwinPeopleCorpus: corpus
    }
  };
  vm.runInNewContext(scriptBlocks[0], htmlSandbox);
  assert.strictEqual(await htmlSandbox.window.fetch('./directory.json'), '../directory.json');
  assert.strictEqual(await htmlSandbox.window.fetch('http://localhost:8765/v23/profiles.json'), '../profiles.json');
  assert.strictEqual(await htmlSandbox.window.fetch(new URL('http://localhost:8765/v24/scout-exchange-sources.json?x=1')), 'http://localhost:8765/scout-exchange-sources.json?x=1');

  vm.runInNewContext(scriptBlocks[1], htmlSandbox);
  const searchCheck = htmlSandbox.window.TwinPeopleCorpus.search('Saurav Bubber', { limit: 3 });
  assert(searchCheck.matches[0].person.avatarUrl.startsWith('../portraits/'), `Expected ../portraits/ prefix, got ${searchCheck.matches[0].person.avatarUrl}`);
  logPass('1. index.html rewriters', `v23/v24 fetch + search match person.avatarUrl (${searchCheck.matches[0].person.avatarUrl})`);

  // Verify script load order inside index.html
  const expectedOrder = [
    '../twin-people-corpus.js?v=v24',
    '../twin-scoring-engine.js?v=v24',
    '../twin-mind-engine.js?v=v24',
    '../twin-graph-engine.js?v=v24',
    '../v23/twin-intent-engine.js?v=v24',
    '../twin-playbook-engine.js?v=v24',
    '../v23/twin-ledger-harness.js?v=v24',
    '../v23/twin-intent-excavator.js?v=v24',
    '../v23/twin-reception-passport.js?v=v24',
    '../v23/twin-reply-optimizer.js?v=v24',
    '../twin-particle-orb.js?v=v24',
    './magic-tv-engine.js?v=v24',
    './twin-conference-stage.js?v=v24',
    './magic-models-ideas.js?v=v24',
    './magic-tv-app.js?v=v24'
  ];
  let cursor = -1;
  for (const src of expectedOrder) {
    const pos = indexHtml.indexOf(`src="${src}`);
    assert(pos > cursor, `Script missing or out of order: ${src}`);
    cursor = pos;
  }
  logPass('2. index.html script load order', `${expectedOrder.length} scripts strictly ordered`);

  // --------------------------------------------------------------------------
  // 2. Zero-wall ON_AIR boot + 2,181 corpus + 5/5 Coverage Receipt
  // --------------------------------------------------------------------------
  const engine = MagicTVEngine.createEngine({ corpus, ledger, passport });
  let st = engine.getState();
  assert.strictEqual(st.mode, 'ON_AIR');
  assert.strictEqual(st.activeChannel, 'auto');
  assert.strictEqual(st.twinName, 'Nora');
  assert.deepStrictEqual(st.authorizedScopes, ['docs', 'calendar', 'chats', 'email', 'contacts']);
  assert.strictEqual(st.coverageReceipt.honestyStatus, 'complete');
  assert(st.coverageReceipt.text.includes('5/5 sources'), st.coverageReceipt.text);
  assert(st.coverageReceipt.text.includes('2,181 profiles indexed'), st.coverageReceipt.text);
  assert(st.coverageReceipt.text.includes('0 misses'), st.coverageReceipt.text);
  assert.strictEqual(st.hardBoundaries.hasOutboundAutoSendTool, false);
  logPass('3. Zero-wall ON_AIR boot', st.coverageReceipt.text);

  // Verify Will Davis overdue segment starts at L3 with full corroboration
  const willSeg = st.segments.find((s) => s.id === 'seg_sil_will_overdue');
  assert(willSeg, 'seg_sil_will_overdue missing in 5/5 mode');
  assert.strictEqual(willSeg.effectiveAttention, 'L3');
  assert(willSeg.corroboration.expectationSource.includes('Nov 29'));

  // --------------------------------------------------------------------------
  // 3. 5-Source Evidence Firewall + Honest Coverage Receipt
  // --------------------------------------------------------------------------
  st = engine.toggleScope('email');
  assert(!st.authorizedScopes.includes('email'));
  assert(!st.segments.some((s) => s.id === 'seg_sil_will_overdue'), 'Will Davis segment MUST drop when email is revoked');
  for (const seg of st.segments) {
    assert(!seg.evidenceIds.some((id) => id.startsWith('ev_email_')), `Email evidence leaked into ${seg.id}`);
  }
  for (const node of st.tomNodes) {
    assert(!node.evidence_ids.some((id) => id.startsWith('ev_email_')), `Email evidence leaked into ToM node ${node.id}`);
  }
  assert.strictEqual(st.coverageReceipt.honestyStatus, 'partial');
  assert(!st.coverageReceipt.text.includes('0 misses'), 'NEVER claim "0 misses" when Email is off');
  assert(st.coverageReceipt.text.includes('Email off'), st.coverageReceipt.text);
  assert(st.coverageReceipt.text.includes('blind spot'), st.coverageReceipt.text);
  logPass('4. Firewall (email off)', st.coverageReceipt.text);

  // Revoke ALL 5 sources -> honest cold start
  st = engine.setAuthorizedScopes([]);
  assert.strictEqual(st.coverageReceipt.honestyStatus, 'cold_start');
  assert.strictEqual(st.coverageReceipt.blindSpotCount, 5);
  assert.strictEqual(st.activeSegment.id, 'seg_cold_start');
  assert(st.coverageReceipt.text.includes('0/5 sources connected'), st.coverageReceipt.text);
  assert(!st.coverageReceipt.text.includes('0 misses'));
  for (const seg of st.segments) {
    assert.strictEqual(seg.evidenceIds.length, 0, `Private evidence leaked in 0/5 mode on ${seg.id}`);
  }
  logPass('5. Firewall (0/5 cold start)', st.coverageReceipt.text);

  // Restore all 5 scopes
  st = engine.setAuthorizedScopes(['docs', 'calendar', 'chats', 'email', 'contacts']);
  assert.strictEqual(st.coverageReceipt.honestyStatus, 'complete');
  assert.strictEqual(st.segments.length, 4);

  // --------------------------------------------------------------------------
  // 4. Synchronous <300ms bargeIn + epoch++ fencing + AUTO Anti-Hijack
  // --------------------------------------------------------------------------
  const prevEpoch = engine.getState().epoch;
  const bi = engine.bargeIn({ source: 'voice', text: 'Hold on, focus on Will Davis first' });
  assert.strictEqual(bi.ok, true);
  assert(bi.latencyMs < 300, `bargeIn exceeded 300ms: ${bi.latencyMs}ms`);
  assert.strictEqual(bi.epoch, prevEpoch + 1);
  assert.strictEqual(engine.getState().autoPaused, true);
  logPass('6. Synchronous bargeIn', `epoch ${prevEpoch} -> ${bi.epoch} in ${bi.latencyMs}ms`);

  // Manual channel pick pauses AUTO anti-hijack
  engine.resumeAuto('test');
  assert.strictEqual(engine.getState().autoPaused, false);
  st = engine.setChannel('ch_sim');
  assert.strictEqual(st.activeChannel, 'ch_sim');
  assert.strictEqual(st.autoPaused, true);

  // --------------------------------------------------------------------------
  // 5. All 6 Magic Gestures (止/合/开/转/分/定) across channels
  // --------------------------------------------------------------------------
  // Test Freeze (止) + pendingFastBuffer
  let g = engine.castGesture('ZHI');
  assert.strictEqual(g.ok, true);
  assert.strictEqual(engine.getState().mode, 'FROZEN');
  assert.strictEqual(engine.getState().freezeLock, true);
  engine.queueFastEvent('Incoming reply ping');
  assert.strictEqual(engine.getState().pendingFastBuffer.length, 1);
  engine.castGesture('freeze');
  assert.strictEqual(engine.getState().mode, 'ON_AIR');
  assert.strictEqual(engine.getState().pendingFastBuffer.length, 0);

  // Test Merge (合)
  engine.setChannel('ch_intent');
  g = engine.castGesture('HE', { guests: [{ name: 'Harry Hurst' }, { name: 'Will Davis' }] });
  assert(g.state.mergedSynthesis && g.state.mergedSynthesis.guestsIncluded.length === 2);
  assert.strictEqual(g.state.mergedSynthesis.zeroAutoSend, true);

  // Test Expand (开) across channels
  for (const [ch, expectedKind] of [
    ['ch_intent', 'intent_3layer'],
    ['ch_sim', 'funnel_4step_sim'],
    ['ch_livecheck', 'a2a_7turn'],
    ['ch_delegation', 'passport_7field']
  ]) {
    engine.setChannel(ch);
    assert.strictEqual(engine.getState().activeSegment.projectionKind, expectedKind);
    const before = engine.getState().expandedProjection;
    engine.castGesture('KAI');
    assert.strictEqual(engine.getState().expandedProjection, !before);
  }

  // Test Pivot (转) lens cycling across channels
  engine.setChannel('ch_intent');
  const l0 = engine.getState().activeLens;
  engine.castGesture('ZHUAN');
  const l1 = engine.getState().activeLens;
  engine.castGesture('pivot');
  const l2 = engine.getState().activeLens;
  assert.notStrictEqual(l0, l1);
  assert.notStrictEqual(l1, l2);
  assert.strictEqual(l0, 'Core Read');
  assert.strictEqual(l1, 'Aiming Too Low');
  assert.strictEqual(l2, 'Best Way In');

  engine.setChannel('ch_sim');
  assert.strictEqual(engine.getState().activeLens, 'Buyer Skeptic');
  engine.castGesture('转');
  assert.strictEqual(engine.getState().activeLens, 'Introducer View');

  // Test Branch (分)
  engine.castGesture('FEN');
  assert.strictEqual(engine.getState().branchComparisonOpen, true);
  assert.strictEqual(engine.getState().activeBranches.length, 3);

  // Test Lock (定) — hard zero auto-send boundary
  g = engine.castGesture('DING');
  assert.strictEqual(g.state.delegationGateOpen, true);
  assert.strictEqual(g.state.pendingApprovalPacket.autoSendBlocked, true);
  assert.strictEqual(g.state.hardBoundaries.hasOutboundAutoSendTool, false);
  const approval = engine.confirmHumanApproval('Approved local copy only');
  assert.strictEqual(approval.autoSentExternal, false);
  logPass('7. 6×4 Magic Gestures', '止/合/开/转/分/定 verified + zero auto-send');

  // --------------------------------------------------------------------------
  // 6. Vocal Cadence presets transforming scripts
  // --------------------------------------------------------------------------
  engine.setChannel('ch_intent');
  const calmScript = engine.setVocalTelemetry({ mode: 'calm' }).activeBroadcastScript;
  const urgentState = engine.setVocalTelemetry({ mode: 'urgent' });
  const pauseState = engine.setVocalTelemetry({ mode: 'pause' });
  const convState = engine.setVocalTelemetry({ mode: 'conviction' });
  assert.strictEqual(urgentState.broadcastPacingMode, 'concise_tactical');
  assert.strictEqual(pauseState.broadcastPacingMode, 'gentle_probe');
  assert.strictEqual(convState.broadcastPacingMode, 'lock_ready');
  assert.notStrictEqual(calmScript, urgentState.activeBroadcastScript);
  assert.notStrictEqual(urgentState.activeBroadcastScript, pauseState.activeBroadcastScript);
  assert.notStrictEqual(pauseState.activeBroadcastScript, convState.activeBroadcastScript);
  logPass('8. Vocal Cadence telemetry', 'calm/urgent/pause/conviction transformed scripts');

  // --------------------------------------------------------------------------
  // 7. ToMNode causal verification
  // --------------------------------------------------------------------------
  const hypBefore = engine.getState().tomNodes.find((n) => n.id === 'tom_hyp_polished_deck').effectiveConfidence;
  const vRes = engine.verifyTomNode('tom_hyp_polished_deck', 'rejected');
  assert.strictEqual(vRes.ok, true);
  assert(vRes.node.effectiveConfidence < hypBefore, 'Rejecting ToMNode must lower confidence');
  logPass('9. ToMNode verification', `confidence ${hypBefore} -> ${vRes.node.effectiveConfidence}`);

  // --------------------------------------------------------------------------
  // 8. TwinConferenceStage: default-muted, idempotency, 4-seat cap + 5th swap
  // --------------------------------------------------------------------------
  const stage = TwinConferenceStage.createStage({ corpus, graph, ledger, instantJoin: true, assetBase: '../' });
  assert.strictEqual(stage.getState().audioEnabled, false);
  assert.strictEqual(stage.getState().audioContextCreated, false);
  assert.strictEqual(stage.getState().featuredCastCount, 7);
  assert.strictEqual(stage.getState().corpusCount, 2181);
  assert.strictEqual(stage.getState().voicePromptPills.length, 4);

  // Idempotent duplicate drop
  const s1 = stage.seatGuest('harry_hurst');
  assert.strictEqual(s1.action, 'seated');
  assert.strictEqual(s1.seat.status, 'connected');
  assert(s1.seat.isolatedContextAudit && s1.seat.isolatedContextAudit.available === true, 'Expected TwinGraphEngine isolated context audit');
  const s1dup = stage.seatGuest('harry_hurst');
  assert.strictEqual(s1dup.action, 'focused');
  assert.strictEqual(stage.getState().seats.length, 1);

  // Fill to 4 seats, then drop 5th to trigger swap
  stage.seatGuest('will_davis');
  stage.seatGuest('elena_park');
  stage.seatGuest('saurav_bubber');
  assert.strictEqual(stage.getState().seats.length, 4);

  // Triad synergy check: Harry × Will × Elena
  const triad = stage.runRoundtable('How do we verify the cohort sheet before Q1?');
  assert.strictEqual(triad.blocked, false);
  assert.strictEqual(triad.synergyKey, 'triad_harry_will_elena');
  assert(triad.turns.length >= 3);

  // Pair synergy check after removing Elena
  stage.removeGuest('elena_park');
  const pair = stage.runRoundtable('Confirm intro path to Harry');
  assert.strictEqual(pair.synergyKey, 'pair_harry_will');

  // Re-add Elena, then add 5th guest (yuriy_zaremba) -> swaps oldest non-speaking
  stage.seatGuest('elena_park');
  assert.strictEqual(stage.getState().seats.length, 4);
  const s5 = stage.seatGuest('yuriy_zaremba');
  assert.strictEqual(s5.action, 'swapped');
  assert(s5.swappedOut && s5.swappedOut.castKey, 'Expected swappedOut guest');
  assert.strictEqual(stage.getState().seats.length, 4);
  logPass('10. Agent Conference seating', `idempotent + 4-seat cap + 5th swap (${s5.swappedOut.name} -> Yuriy Zaremba) + synergies`);

  // --------------------------------------------------------------------------
  // 9. Anti-Mad-Libs check on Saurav Bubber & arbitrary corpus founder
  // --------------------------------------------------------------------------
  const searched = stage.searchCorpus('Anchorhead', { limit: 5 });
  assert(searched.length >= 1 && searched[0].name === 'Perbhat Kumar', 'Expected Perbhat Kumar from Anchorhead');
  assert(searched[0].avatarUrl.startsWith('../portraits/'), `Expected rewritten portrait path, got ${searched[0].avatarUrl}`);

  const stageClean = TwinConferenceStage.createStage({ corpus, graph, ledger, instantJoin: true, assetBase: '../' });
  stageClean.seatGuest('saurav_bubber');
  const sauravRt = stageClean.runRoundtable('How should we validate early user retention?');
  const sauravLine = sauravRt.turns[0].text;
  assert(sauravLine.includes('Fuse AI'), `Expected Fuse AI in Saurav line: ${sauravLine}`);
  assert(!/Pipe|40-cohort|Will Davis|KSD Capital/i.test(sauravLine), `Pipe/Will leakage on Saurav: ${sauravLine}`);

  stageClean.seatGuest(searched[0].corpusKey, { solo: true });
  const randRt = stageClean.runRoundtable('How should we run product evals?');
  const randLine = randRt.turns[0].text;
  assert(randLine.includes('Anchorhead'), `Expected Anchorhead in dynamic line: ${randLine}`);
  assert(!/Pipe|40-cohort|Will Davis|KSD Capital/i.test(randLine), `Pipe/Will leakage on Anchorhead founder: ${randLine}`);
  logPass('11. Anti-Mad-Libs isolation', 'Saurav Bubber & Perbhat Kumar strictly grounded in own org/sources');

  // --------------------------------------------------------------------------
  // 10. Relay Guard red-line block + conference bargeIn epoch fencing
  // --------------------------------------------------------------------------
  const prevStageEpoch = stageClean.getState().turnEpoch;
  const blocked = stageClean.runRoundtable("What's your valuation and guaranteed 25% IRR?");
  assert.strictEqual(blocked.blocked, true);
  assert.strictEqual(blocked.turns[0].type, 'blocked');
  assert.strictEqual(blocked.turns[0].zeroBytesLeaked, true);
  assert.strictEqual(blocked.turns[0].leakedPrivateData, false);
  assert.strictEqual(blocked.turns[0].autoSentExternal, false);
  assert.strictEqual(stageClean.getState().guardBlockedCount, 1);
  assert(stageClean.getState().turnEpoch > prevStageEpoch);

  const stageBi = stageClean.bargeIn();
  assert(stageBi.latencyMs < 300);
  assert.strictEqual(stageBi.activeSpeakerId, null);
  assert.strictEqual(stageClean.getState().audioContextCreated, false, 'AudioContext must remain uncreated while muted');
  logPass('12. Relay Guard & voice bargeIn', `0 bytes leaked · guardBlockedCount=1 · latency=${stageBi.latencyMs}ms`);

  engine.destroy();
  stage.destroy();
  stageClean.destroy();

  console.log('\nALL 12 V24 ENGINE CHECKS PASSED.');
}

main().catch((err) => {
  console.error('VERIFY FAILED:', err);
  process.exit(1);
});
