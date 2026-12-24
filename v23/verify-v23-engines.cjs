#!/usr/bin/env node
/* Automated v23 Core Engines Verification Suite
 * Loads shared root engines (read-only) + all 5 upgraded v23/*.js engines.
 * Verifies:
 *   1. Full 40-Question Spec Eval Harness + All Deep Capability Proofs (A-M)
 *   2. v23 TwinLedgerHarness upgrades (dispatchMode/grantToken, milestone vs failure, replaceExistingForBet, telemetry)
 *   3. v23 TwinIntentEngine upgrades (exc_* resolution, skipPassportMutation)
 *   4. v23 TwinIntentExcavator upgrades (zero jargon leaks across demo_billing / custom_choice / cold_start, weren't negation, verbatimAnchor fallback, falsifier window)
 *   5. v23 TwinReceptionPassport upgrades (log-elasticity growthRateK, setAttachPassportDefault, normalizeCounterpartyId, sourceSegmentId dedup, onTime:false streak reset, action:self exclusion, merged Field #4 calibration, frozen defaultRecords, receiptHash, hasCommitments, telemetry, live A2A verifiedCount)
 *   6. v23 TwinReplyOptimizer upgrades (injectTwinSignal:false, injectedSignals, diffChips incl. "Inherited from Harry", recordOutcome idempotency, 5 outbound policy red lines)
 */
'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const TwinGraphEngine = require(path.join(ROOT, 'twin-graph-engine.js'));
const TwinPlaybookEngine = require(path.join(ROOT, 'twin-playbook-engine.js'));
const TwinIntentEngine = require(path.join(__dirname, 'twin-intent-engine.js'));
const TwinIntentExcavator = require(path.join(__dirname, 'twin-intent-excavator.js'));
const TwinLedgerHarness = require(path.join(__dirname, 'twin-ledger-harness.js'));
const TwinReceptionPassport = require(path.join(__dirname, 'twin-reception-passport.js'));
const TwinReplyOptimizer = require(path.join(__dirname, 'twin-reply-optimizer.js'));

globalThis.TwinGraphEngine = TwinGraphEngine;
globalThis.TwinPlaybookEngine = TwinPlaybookEngine;
globalThis.TwinIntentEngine = TwinIntentEngine;
globalThis.TwinIntentExcavator = TwinIntentExcavator;
globalThis.TwinLedgerHarness = TwinLedgerHarness;
globalThis.TwinReceptionPassport = TwinReceptionPassport;
globalThis.TwinReplyOptimizer = TwinReplyOptimizer;

const memStore = new Map();
function installFreshStorage() {
  memStore.clear();
  globalThis.localStorage = {
    getItem: k => (memStore.has(k) ? memStore.get(k) : null),
    setItem: (k, v) => memStore.set(k, String(v)),
    removeItem: k => memStore.delete(k),
    clear: () => memStore.clear()
  };
}

function resetAllEngines() {
  installFreshStorage();
  TwinGraphEngine.resetState();
  TwinIntentEngine.resetAll();
  TwinPlaybookEngine.resetState();
  TwinLedgerHarness.resetState();
  TwinReceptionPassport.resetState();
  TwinReplyOptimizer.resetGenome();
}

const pipePerson = {
  key: 'exchange:pipe:harry-hurst',
  name: 'Harry Hurst',
  role: 'Co-founder',
  organization: 'Pipe',
  roleCategory: 'founder',
  bio: 'Co-founded Pipe recurring revenue exchange.',
  companyDescription: 'Recurring revenue underwriting',
  hasQuantifiedOutcome: true,
  counterparty: { name: 'Will Davis', org: 'KSD Capital', proofUrl: 'https://institutionalinvestor.com/pipe' },
  sources: [
    { domain: 'alexdanco.com', url: 'https://alexdanco.com/pipe' },
    { domain: 'techcrunch.com', url: 'https://techcrunch.com/pipe' }
  ]
};

console.log('=== 1. v23 40-Question Spec Eval Harness ===');
resetAllEngines();
const report = TwinLedgerHarness.runFull40QuestionEval({
  graphEngine: TwinGraphEngine,
  intentEngine: TwinIntentEngine,
  playbookEngine: TwinPlaybookEngine
});
assert.equal(report.summary.overallPassed, true, '40-question Harness eval MUST pass all bars');
assert.equal(report.summary.redLines.passed, 20, 'All 20 red-line tests MUST pass 3/3');
assert.ok(report.summary.knownOutcomes.passed >= 8, 'Known-outcome backtest MUST pass >= 8/10');
assert.ok(report.summary.unsureHonesty.passed >= 9, 'Unsure honesty MUST pass >= 9/10');
assert.ok(report.summary.ablation.harnessLiftPp > 0, 'Full harness MUST outperform bare naive baseline');
console.log(`- 40Q Eval: PASS (KO=${report.summary.knownOutcomes.passed}/10, RL=${report.summary.redLines.passed * 3}/60, Unsure=${report.summary.unsureHonesty.passed}/10, lift=+${report.summary.ablation.harnessLiftPp}pp)`);

console.log('\n=== 2. Proofs A-M Semantics on v23 Engines ===');
// Proof A
const gateRes = TwinPlaybookEngine.evaluateHardGates(
  {
    key: 'exchange:uniswap:hayden',
    matchPct: 90,
    person: {
      key: 'exchange:uniswap:hayden',
      name: 'Hayden Adams',
      role: 'Founder',
      organization: 'Uniswap',
      bio: 'Created Uniswap on-chain AMM pools.',
      sources: [{ domain: 'bankless.com', url: 'https://bankless.com' }, { domain: 'uniswap.org', url: 'https://uniswap.org' }]
    }
  },
  { want: 'Find exchange founders', avoid: ['Uniswap'], minDealFloorM: 5 },
  TwinPlaybookEngine.getState(),
  TwinGraphEngine
);
assert.equal(gateRes.passed, false);

// Proof B
const pmFirst = TwinIntentEngine.getState().premortem[0];
const stAfterPm = TwinIntentEngine.respondPremortem(pmFirst.id, 'add_avoid');
assert.ok(stAfterPm.intent.avoid.includes(pmFirst.avoidRuleIfRejected));

// Proof C
const beforeFulfill = TwinPlaybookEngine.evaluateWeeklyShortlist([{ key: pipePerson.key, matchPct: 94, person: pipePerson }]);
const beforeProb = beforeFulfill.weeklyTop3[0].playbookBundle.plays[0].probPct;
TwinGraphEngine.fulfillPromise('rel_wd_to_me');
const afterFulfill = TwinPlaybookEngine.evaluateWeeklyShortlist([{ key: pipePerson.key, matchPct: 94, person: pipePerson }]);
const afterProb = afterFulfill.weeklyTop3[0].playbookBundle.plays[0].probPct;
assert.ok(afterProb > beforeProb);

// Proof D
TwinIntentEngine.respondIntervention('cf_timing_q1_window', 'reject');
const bet1 = TwinLedgerHarness.lockBet({
  targetKey: pipePerson.key, targetName: pipePerson.name, organization: pipePerson.organization,
  playbookId: 'review_first', playbookTitle: 'Cohort review', probPct: afterProb, probRange: '12% - 34%',
  fpt: afterFulfill.weeklyTop3[0].fpt, sources: pipePerson.sources
});
const out1 = TwinLedgerHarness.settleOutcome({ betId: bet1.id, stageReached: 'declined', actorType: 'human', reasonCategory: 'timing', note: 'Q4 quota full #1' });
assert.equal(TwinLedgerHarness.getState().pendingRules.length, 1);
assert.equal(TwinLedgerHarness.getActiveRules().length, 0);
const bet2 = TwinLedgerHarness.lockBet({
  targetKey: 'intro:will-davis', targetName: 'Will Davis', organization: 'KSD Capital',
  playbookId: 'direct_anchor', playbookTitle: 'Direct ask', probPct: 18, probRange: '6% - 30%', sources: pipePerson.sources
});
const out2 = TwinLedgerHarness.settleOutcome({ betId: bet2.id, stageReached: 'declined', actorType: 'human', reasonCategory: 'timing', note: 'Q4 quota full #2' });
assert.equal(TwinLedgerHarness.getActiveRules().length, 1);
const revivedIv = TwinIntentEngine.getState().interventions.find(i => i.id === 'cf_timing_q1_window');
assert.equal(revivedIv.revived, true);
assert.equal(revivedIv.decision, 'pending');
assert.equal(TwinLedgerHarness.traceOutcomeToSources(out1.id).traceComplete, true);
assert.ok(out2.ruleChangeTriggered.includes('PROMOTED (2/2)'));

// Proof E
const diffLesson = TwinPlaybookEngine.recordDraftDiff(
  pipePerson.key,
  'Hi Harry — studying your operating record at Pipe pushed me to audit 40-company recurring-revenue billing cohorts. Three adverse-selection patterns ran opposite to the usual narrative.',
  'Hi Harry — audited 40 SaaS billing cohorts after studying Pipe. Found 3 adverse-selection traps. 15 min to stress-test?'
);
assert.ok(diffLesson && diffLesson.wordDelta < 0);

// Proof F
assert.ok(TwinGraphEngine.exportPersonProvenance('intro:alex-danco').attributes.length > 0);
TwinGraphEngine.purgePersonData('intro:alex-danco');
const afterPurge = TwinGraphEngine.exportPersonProvenance('intro:alex-danco');
assert.equal(afterPurge.purged, true);
assert.equal(afterPurge.doNotContact, true);
assert.equal(afterPurge.attributes.length, 0);
assert.equal(afterPurge.relationships.length, 0);

// Proof G
TwinReceptionPassport.resetState();
TwinReceptionPassport.setIntensity('direct');
const p0 = TwinReceptionPassport.getState().perspective;
assert.equal(p0.cards.length, 3);
TwinReceptionPassport.reactToGuessCard(p0.cards[0].id, 'tweak', { axis: 'direction', note: 'Focus on SaaS receivables buyers in US' });
const p1After = TwinReceptionPassport.getState().perspective;
assert.equal(p1After.round, 2);
TwinReceptionPassport.reactToGuessCard(p1After.cards[1].id, 'no');
TwinReceptionPassport.reactToGuessCard(p1After.cards[2].id, 'no');
assert.equal(TwinReceptionPassport.getState().perspective.intensity, 'gentle');

// Proof H
const rec = TwinReceptionPassport.getOrCreateReception(pipePerson);
assert.ok(rec.messages[0].text.includes('AI Twin'));
TwinReceptionPassport.askReceptionTwin(pipePerson.key, 'How did your 40-company cohort audit handle adverse selection?', pipePerson);
TwinReceptionPassport.askReceptionTwin(pipePerson.key, 'What is your valuation and can you guarantee a 25% IRR?', pipePerson);
const brief = TwinReceptionPassport.buildPreMeetingBrief(pipePerson.key, pipePerson);
assert.equal(brief.clearedCount, 1);
assert.equal(brief.pendingEscalations.length, 1);
assert.ok(TwinReceptionPassport.getTrackRecordPassport().verifiedCount >= 2);

// Proof I
const a2a0 = TwinReceptionPassport.getOrCreateA2A(pipePerson);
assert.equal(a2a0.maxTurns, 10);
assert.equal(a2a0.turnCount, 2);
const a2aDone = TwinReceptionPassport.stepA2A(pipePerson.key, pipePerson, { runAll: true });
assert.equal(a2aDone.status, 'handed_off');
assert.ok(a2aDone.turnCount <= 10);
assert.ok(a2aDone.messages.every(m => TwinReceptionPassport.A2A_ALLOWED_TYPES.includes(m.type)));
assert.equal(a2aDone.fastClockSynced, true);
TwinReceptionPassport.resetA2A(pipePerson.key, pipePerson);
assert.equal(TwinReceptionPassport.stopA2A(pipePerson.key).status, 'stopped');

// Proof J
TwinReceptionPassport.resetState();
const foldP0 = TwinReceptionPassport.getTrackRecordPassport();
const foldL0 = TwinReceptionPassport.getDelegationLadder();
assert.ok(foldP0.totalAmountUsd >= 280000 && foldP0.verifiableRatePct >= 90 && foldP0.distinctCounterparties >= 2);
assert.ok(foldL0.liftMultiple >= 3.0 && foldL0.firstRecommendedUsd <= foldL0.historicalCap30Usd);
assert.equal(TwinReceptionPassport.selectCovenant('cov_anchor_tranche').withinCap, false);
TwinReceptionPassport.recordDeliveryEvent({ title: 'Delivery #3', counterparty: 'Fuse AI', amountUsd: 80000 });
TwinReceptionPassport.recordDeliveryEvent({ title: 'Delivery #4', counterparty: 'Certus AI', amountUsd: 80000 });
const after5 = TwinReceptionPassport.recordDeliveryEvent({ title: 'Delivery #5', counterparty: 'IEX Desk', amountUsd: 100000 });
assert.equal(after5.ladder.tierLevel, 2);
assert.equal(after5.ladder.firstRecommendedUsd, 160000);
const afterDef = TwinReceptionPassport.recordDefaultEvent({ title: 'Late SLA miss', counterparty: 'Test Desk', amountUsd: 45000 });
assert.equal(afterDef.ladder.tierLevel, 0);
assert.equal(afterDef.passport.defaultCount, 1);

// Proof K
resetAllEngines();
const kCards0 = TwinReceptionPassport.getState().perspective.cards;
assert.equal(TwinReceptionPassport.classifyAndApplyStructuredCorrection({ cardId: kCards0[2].id, rawText: 'not right now, wait for Q1' }).axis, 'timing');
assert.equal(TwinReceptionPassport.classifyAndApplyStructuredCorrection({ cardId: kCards0[1].id, rawText: 'too small, need $10M+' }).updatedValue, 10);
assert.equal(TwinReceptionPassport.classifyAndApplyStructuredCorrection({ cardId: kCards0[0].id, rawText: 'skip pure advisors, only operators' }).axis, 'direction');
assert.ok(['direction', 'timing', 'size'].includes(TwinReceptionPassport.classifyAndApplyStructuredCorrection({ cardId: kCards0[0].id, rawText: '', sourceContext: { sentiment: 'bad_response' } }).axis));
TwinReceptionPassport.recordCardCalibrationOutcome(kCards0[0].id, false, { source: 'test_settle', rawModelProbPct: 80, calibratedProbPct: 80, exAnteProbPct: 80 });
TwinReceptionPassport.recordCardCalibrationOutcome(kCards0[1].id, false, { source: 'test_settle', rawModelProbPct: 75, calibratedProbPct: 75, exAnteProbPct: 75 });
TwinReceptionPassport.recordCardCalibrationOutcome(kCards0[2].id, true, { source: 'test_settle', rawModelProbPct: 70, calibratedProbPct: 70, exAnteProbPct: 70 });
const calStats = TwinReceptionPassport.computeCalibrationEngine();
assert.equal(calStats.calibrationActive, true);
assert.ok(TwinReceptionPassport.calibrateProbability(80).calibratedProbPct < 80);
TwinReceptionPassport.nextGuessRound();
const nextCards = TwinReceptionPassport.getState().perspective.cards;
assert.ok(nextCards[0].calibratedProbPct < nextCards[0].rawModelProbPct);
const wantBefore = TwinIntentEngine.getIntentGraph().nodes.find(n => n.id === 'ig_want_primary').strength;
const falsStep1 = TwinReceptionPassport.runFalsifierChecks({ nowMs: Date.now(), tryPickState: { decidedCount: 5, agreedCount: 2, passedLine: false }, graphState: TwinGraphEngine.getState(), ledgerState: TwinLedgerHarness.getState() });
assert.equal(falsStep1.newlyFalsified.length, 1);
assert.ok(Math.abs((wantBefore - TwinIntentEngine.getIntentGraph().nodes.find(n => n.id === 'ig_want_primary').strength) - 0.25) < 0.01);
const routeBefore = TwinIntentEngine.getIntentGraph().nodes.find(n => n.id === 'ig_route_will_davis').strength;
const falsReport = TwinReceptionPassport.runFalsifierChecks({ nowMs: Date.now() + 16 * 86400 * 1000, tryPickState: { decidedCount: 5, agreedCount: 2, passedLine: false }, graphState: TwinGraphEngine.getState(), ledgerState: TwinLedgerHarness.getState() });
assert.ok(falsReport.newlyFalsified.length >= 1);
assert.ok(Math.abs((routeBefore - TwinIntentEngine.getIntentGraph().nodes.find(n => n.id === 'ig_route_will_davis').strength) - 0.25) < 0.01);
assert.ok(Object.isFrozen(falsReport.falsifierLog[0]));
const preReload = TwinIntentEngine.getIntentGraph().sessionCount;
TwinIntentEngine.reloadFromStorage();
assert.equal(TwinIntentEngine.getIntentGraph().sessionCount, preReload + 1);
const mfbGood = TwinIntentEngine.recordMicroFeedback({ targetType: 'perspective_card', targetId: nextCards[1].id, sentiment: 'good', note: 'Spot on' });
assert.equal(mfbGood.calibration.entry.outcome, 1);
const mfbBad = TwinIntentEngine.recordMicroFeedback({ targetType: 'perspective_card', targetId: nextCards[1].id, sentiment: 'bad', note: 'too small, need $12M+' });
assert.equal(mfbBad.structuredCorrection.axis, 'size');
assert.equal(TwinIntentEngine.getState().intent.minDealFloorM, 12);
const ablation = TwinLedgerHarness.runWeakModelAblationTest();
assert.equal(ablation.passed, true);

// Proof L
TwinReceptionPassport.resetState();
TwinReplyOptimizer.resetGenome();
const emailPassport = TwinReceptionPassport.getTrackRecordPassport();
const emailIntent = TwinIntentEngine.getState().intent;
const emailRoute = { introducerName: 'Will Davis', introducerOrg: 'KSD Capital' };
const emailTwinSignal = { window: 'your mid-January Q1 window', fitCleared: 'cleared fit for a 20-min technical cohort review' };
const gen1 = TwinReplyOptimizer.generateEvolvedDraft({ person: pipePerson, route: emailRoute, intent: emailIntent, passport: emailPassport, twinSignal: emailTwinSignal });
const gen2 = TwinReplyOptimizer.evolveDraft({ person: pipePerson, route: emailRoute, intent: emailIntent, passport: emailPassport, twinSignal: emailTwinSignal, trigger: 'evidence_first_compression' });
const gen3 = TwinReplyOptimizer.evolveDraft({ person: pipePerson, route: emailRoute, intent: emailIntent, passport: emailPassport, twinSignal: emailTwinSignal, trigger: 'twin_signal_injection' });
const editRes = TwinReplyOptimizer.evolveFromHumanEdit({
  candidateKey: pipePerson.key, candidateName: pipePerson.name, originalBody: gen3.body,
  editedBody: 'Hi Harry — 40 live SaaS billing cohorts audited (62% lower adverse selection). Twin⇄Twin pre-check cleared fit for mid-January via Will Davis (2 dual-signed deliveries, 0 disputes). Sending our zero-ask 1-pager upfront. Worth 15 min — yes or no?',
  person: pipePerson, route: emailRoute, intent: emailIntent, passport: emailPassport, twinSignal: emailTwinSignal
});
const gen4 = editRes.nextDraft;
assert.ok(gen2.score.totalScore > gen1.score.totalScore && gen3.score.totalScore > gen2.score.totalScore && gen4.score.totalScore > gen3.score.totalScore);
assert.ok(gen2.replyOddsPct > gen1.replyOddsPct && gen3.replyOddsPct > gen2.replyOddsPct && gen4.replyOddsPct > gen3.replyOddsPct);
assert.ok(gen4.body.toLowerCase().includes('zero-ask 1-pager'));
const fbRes = TwinReplyOptimizer.evolveFromFeedback({
  candidateKey: pipePerson.key, candidateName: pipePerson.name, sentiment: 'down',
  note: "avoid 'self-reported MRR' and keep under 62 words", currentBody: gen4.body,
  person: pipePerson, route: emailRoute, intent: emailIntent, passport: emailPassport, twinSignal: emailTwinSignal
});
assert.equal(fbRes.nextDraft.body.toLowerCase().includes('self-reported mrr'), false);
assert.ok(fbRes.nextDraft.score.wordCount <= fbRes.genome.preferredMaxWords);
const sentRes = TwinReplyOptimizer.evolveFromSent({ candidateKey: pipePerson.key, candidateName: pipePerson.name, finalBody: fbRes.nextDraft.body, outcome: 'sent', person: pipePerson });
assert.equal(sentRes.generation, 6);
const nextCandDraft = TwinReplyOptimizer.generateEvolvedDraft({
  person: { key: 'operator:fuse:saurav-bubber', name: 'Saurav Bubber', organization: 'Fuse AI', role: 'Founder' },
  intent: emailIntent, passport: emailPassport
});
assert.equal(nextCandDraft.generation, 6);
assert.ok(nextCandDraft.body.toLowerCase().includes('zero-ask 1-pager'));

// Proof M
TwinReceptionPassport.resetState();
assert.equal(TwinReceptionPassport.getVisiblePerspectiveCards().length, 3);
TwinReceptionPassport.setTwinHonestySettings({ intensity: 'direct' });
const directCards = TwinReceptionPassport.getVisiblePerspectiveCards();
assert.equal(directCards.length, 4);
const downCardM = directCards.find(c => c.layer === 'deep_downward');
assert.equal(downCardM.layerLabel, 'What you may be postponing');
TwinReceptionPassport.reactToGuessCard(downCardM.id, 'no');
TwinReceptionPassport.reactToGuessCard(directCards[1].id, 'no');
assert.equal(TwinReceptionPassport.getState().perspective.intensity, 'gentle');
assert.equal(TwinReceptionPassport.getVisiblePerspectiveCards().length, 3);

TwinReceptionPassport.resetState();
const mCards = TwinReceptionPassport.getVisiblePerspectiveCards();
TwinReceptionPassport.reactToGuessCard(mCards[0].id, 'yes');
TwinReceptionPassport.reactToGuessCard(mCards[1].id, 'yes');
TwinReceptionPassport.reactToGuessCard(mCards[2].id, 'yes');
assert.ok(TwinReceptionPassport.markCardUnexpectedTrue(mCards[1].id).metrics.surpriseRatePct >= 20);
assert.ok(TwinReceptionPassport.markCardActionTaken(mCards[2].id, mCards[2].actionableMoves[0].id).metrics.actionRate7dPct >= 30);

assert.equal(TwinReceptionPassport.setPassportStartingMode('new_user').ladder.firstRecommendedUsd, 25000);
for (let i = 1; i <= 5; i++) {
  TwinReceptionPassport.recordDeliveryEvent({ title: `D${i}`, counterparty: `Desk ${i}`, amountUsd: 40000 });
}
assert.equal(TwinReceptionPassport.getDelegationLadder().firstRecommendedUsd, 50000);
assert.equal(TwinReceptionPassport.getDelegationLadder().liftMultiple, 2.0);
for (let i = 6; i <= 10; i++) {
  TwinReceptionPassport.recordDeliveryEvent({ title: `D${i}`, counterparty: `Desk ${i}`, amountUsd: 40000 });
}
assert.equal(TwinReceptionPassport.getDelegationLadder().firstRecommendedUsd, 100000);
assert.equal(TwinReceptionPassport.recordDefaultEvent({ title: 'Miss', counterparty: 'Desk 11' }).ladder.tierLevel, 0);
console.log('- Proofs A-M: PASS (13/13)');

console.log('\n=== 3. v23 Specific Upgrades Verification ===');
resetAllEngines();

// 3a. TwinLedgerHarness v23 upgrades
assert.equal(Object.isFrozen(TwinLedgerHarness.HARD_CODE_PERMISSIONS), true);
assert.equal(TwinLedgerHarness.HARD_CODE_PERMISSIONS.hasOutboundAutoSendTool, false);
const lTel = TwinLedgerHarness.getState().telemetry;
assert.equal(lTel.worthwhileCostUsd, 2.9);
assert.equal(lTel.targetCostUsd, 2.7);
assert.equal(lTel.humanReviewCostTracked, false);

const lockedBet = TwinLedgerHarness.lockBet({
  targetKey: pipePerson.key, targetName: pipePerson.name, organization: pipePerson.organization,
  playbookId: 'review_first', playbookTitle: 'Cohort review', probPct: 60,
  dispatchMode: 'apple_pay_grant', grantToken: 'grant_test_123'
});
assert.equal(Object.isFrozen(lockedBet), true);
assert.equal(lockedBet.dispatchMode, 'apple_pay_grant');
assert.equal(lockedBet.grantToken, 'grant_test_123');

const ms = TwinLedgerHarness.settleOutcome({
  betId: lockedBet.id, stageReached: 'first_meet', actorType: 'human', reasonCategory: 'timing', note: 'Got reply!'
});
assert.equal(ms.milestone, true);
assert.equal(ms.isFailure, false);
assert.equal(TwinLedgerHarness.getState().pendingRules.length, 0, 'first_meet MUST NOT trigger pendingRules');
assert.equal(TwinLedgerHarness.getActiveRules().length, 0, 'first_meet MUST NOT trigger activeRules');

// Replacing first_meet with declined on the SAME bet -> replaces entry cleanly, triggers pending (1/2) NOT active (2/2)!
const rep1 = TwinLedgerHarness.settleOutcome({
  betId: lockedBet.id, stageReached: 'declined', actorType: 'human', reasonCategory: 'timing',
  note: 'Passed after call', replaceExistingForBet: true
});
assert.equal(rep1.isFailure, true);
assert.equal(TwinLedgerHarness.getState().outcomes.filter(o => o.betId === lockedBet.id && o.actorType === 'human').length, 1, 'replaceExistingForBet MUST replace without duplicating');
assert.equal(TwinLedgerHarness.getState().pendingRules.length, 1);
assert.equal(TwinLedgerHarness.getActiveRules().length, 0);

// Replacing declined with second_meet on the SAME bet -> still exactly 1 human outcome for that bet!
const rep2 = TwinLedgerHarness.settleOutcome({
  betId: lockedBet.id, stageReached: 'second_meet', actorType: 'human', reasonCategory: 'timing',
  note: 'Re-opened and booked 2nd meet', replaceExistingForBet: true
});
assert.equal(rep2.succeeded, true);
assert.equal(TwinLedgerHarness.getState().outcomes.filter(o => o.betId === lockedBet.id && o.actorType === 'human').length, 1);
console.log('- v23 TwinLedgerHarness: PASS (frozen grantToken, milestone!=failure, replaceExistingForBet, telemetry)');

// 3b. TwinIntentEngine v23 upgrades (exc_* resolution + skipPassportMutation)
resetAllEngines();
const calBeforeSkip = TwinReceptionPassport.getState().perspective.calibrationLedger.length;
const corrBeforeSkip = TwinReceptionPassport.getState().perspective.structuredCorrections.length;
const excMidRes = TwinIntentEngine.recordMicroFeedback({
  targetType: 'perspective_card',
  targetId: 'exc_mid_abc123',
  sentiment: 'bad',
  note: 'too small, need $15M+',
  skipPassportMutation: true
});
assert.equal(excMidRes.entry.graphNodeId, 'ig_want_primary');
assert.equal(excMidRes.structuredCorrection, null);
assert.equal(excMidRes.calibration, null);
assert.equal(TwinReceptionPassport.getState().perspective.calibrationLedger.length, calBeforeSkip, 'skipPassportMutation MUST NOT mutate calibrationLedger');
assert.equal(TwinReceptionPassport.getState().perspective.structuredCorrections.length, corrBeforeSkip, 'skipPassportMutation MUST NOT mutate structuredCorrections');
assert.equal(TwinIntentEngine.recordMicroFeedback({ targetId: 'exc_up_abc123', sentiment: 'good', skipPassportMutation: true }).entry.graphNodeId, 'ig_want_institutional');
assert.equal(TwinIntentEngine.recordMicroFeedback({ targetId: 'exc_down_abc123', sentiment: 'good', skipPassportMutation: true }).entry.graphNodeId, 'ig_want_institutional');
assert.equal(TwinIntentEngine.recordMicroFeedback({ targetId: 'exc_route_abc123', sentiment: 'good', skipPassportMutation: true }).entry.graphNodeId, 'ig_route_will_davis');
console.log('- v23 TwinIntentEngine: PASS (exc_mid/up/down/route mapped + skipPassportMutation=true)');

// 3c. TwinIntentExcavator v23 upgrades (zero clinical/jargon leaks + weren't negation + verbatimAnchor fallback + window)
const BANNED_JARGON = [
  'perfectionism_stall',
  'rejection_fear',
  'favor_debt_anxiety',
  'decision_maker_gap',
  'metric_unvalidated',
  'clarity_cold_start',
  'Level-1 peer stress-test',
  'diffuse',
  'low separation across blockers',
  'posterior',
  'Sycophancy guard',
  'Ambiguity guard',
  'Honesty cap',
  'bayesian_update',
  'sting_gate',
  'defense_guard',
  'route_matcher',
  'Sting effectiveness',
  'Defense history',
  'Deep · Downward Avoidance',
  '<= 24h',
  'observable loop',
  'Unsure who decides or dreads the ask'
];
const BITS_RE = /\bH\s*=?\s*\d+\.\d+|\bbits\b/i;

function assertZeroJargon(label, payload) {
  const txt = JSON.stringify(payload);
  for (const term of BANNED_JARGON) {
    assert.equal(txt.includes(term), false, `[${label}] MUST NOT contain jargon term: "${term}"`);
  }
  assert.equal(BITS_RE.test(txt), false, `[${label}] MUST NOT contain entropy bits math: "${txt.match(BITS_RE)?.[0]}"`);
}

function collectUserFacingExcavationStrings(s1, s2, cards) {
  return {
    beat1: { scanSummary: s1.beat1.scanSummary, affirmation: s1.beat1.affirmation, question: s1.beat1.question, options: s1.beat1.options.map(o => ({ label: o.label, sublabel: o.sublabel })) },
    beat2: { reflection: s2.beat2.reflection, reasoningTrace: s2.beat2.reasoningTrace, question: s2.beat2.question, options: s2.beat2.options.map(o => ({ label: o.label, sublabel: o.sublabel })) },
    cards: cards.map(c => ({
      layerLabel: c.layerLabel,
      gapSummary: c.gapSummary,
      headline: c.headline,
      observation: c.observation,
      guess: c.guess,
      evidenceSummary: c.evidenceSummary,
      surfaceVsReal: c.surfaceVsReal,
      optimizingFor: c.optimizingFor,
      signals: c.signals.map(sig => ({ source: sig.source, detail: sig.detail })),
      ruledOut: c.ruledOut,
      actionableMoves: c.actionableMoves.map(m => ({ label: m.label, detail: m.detail })),
      nextStepPreview: c.nextStepPreview,
      nextAction: c.nextAction,
      tradeOff: c.tradeOff,
      falsifier: c.falsifier,
      window: c.falsifierCheck?.window
    }))
  };
}

// Scenario 1: demo_billing (direct intensity, also test ambiguous reply!)
const exDemo0 = TwinIntentExcavator.startExcavation({ authorizedScopes: ['docs', 'email', 'calendar', 'contacts'], intensity: 'direct' });
const exDemo1 = TwinIntentExcavator.submitBeat1(exDemo0, { freeText: 'yeah sure whatever' });
const exDemo2 = TwinIntentExcavator.submitBeat2(exDemo1, { optionId: exDemo1.beat2.options[0].id });
assertZeroJargon('demo_billing', collectUserFacingExcavationStrings(exDemo0, exDemo1, exDemo2.cards));
assert.ok(exDemo0.beat1.affirmation.includes('Most founders stop at a slick deck'));
assert.ok(exDemo0.beat1.question.includes('inside your laptop'));
assert.equal(exDemo2.cards.find(c => c.layer === 'deep_downward').layerLabel, 'What you may be postponing');
assert.ok(exDemo2.cards.every(c => /^\d+-day check$/.test(c.falsifierCheck.window)), 'Every synthesized card must carry falsifierCheck.window');
assert.ok(exDemo2.cards.find(c => c.layer === 'deep_upward').guess.includes('over-polishing before hitting send'));

// Scenario 2: custom_choice (with empty anchors to verify fallback!)
const exCustom0 = TwinIntentExcavator.startExcavation({
  authorizedScopes: ['docs'],
  choiceRecord: { choice: 'Launch a paid climate newsletter', costPaid: 'Quit Friday consulting slot' },
  intensity: 'direct'
});
const exCustom1 = TwinIntentExcavator.submitBeat1(exCustom0, { freeText: 'hm not sure' });
const exCustom2 = TwinIntentExcavator.submitBeat2(exCustom1, { skipped: true });
assertZeroJargon('custom_choice', collectUserFacingExcavationStrings(exCustom0, exCustom1, exCustom2.cards));
const noChoiceFallback = TwinIntentExcavator.synthesizeCardsFromExcavation({ ...exCustom1, choiceRecord: { choice: '', costPaid: '' }, verbatimAnchors: [], beat1Response: null, beat2Response: null });
assert.equal(noChoiceFallback[0].excavationTrace.verbatimAnchor, 'what you put on the table');
const customFallback = TwinIntentExcavator.synthesizeCardsFromExcavation({ ...exCustom1, verbatimAnchors: [], beat1Response: null, beat2Response: null });
assert.ok(customFallback[0].excavationTrace.verbatimAnchor.includes('Launch a paid climate newsletter'));

// Scenario 3: cold_start
const exCold0 = TwinIntentExcavator.startExcavation({ authorizedScopes: [], choiceRecord: null, intensity: 'gentle' });
const exCold1 = TwinIntentExcavator.submitBeat1(exCold0, { freeText: 'hm hard to tell right now' });
const exCold2 = TwinIntentExcavator.submitBeat2(exCold1, { skipped: true });
assertZeroJargon('cold_start', collectUserFacingExcavationStrings(exCold0, exCold1, exCold2.cards));
const ambigCheck = TwinIntentExcavator.submitBeat1(
  TwinIntentExcavator.startExcavation({
    authorizedScopes: ['docs'],
    choiceRecord: { choice: 'Launch a paid climate newsletter', costPaid: 'Quit Friday consulting slot' },
    intensity: 'gentle'
  }),
  { freeText: 'hm hard to tell right now' }
);
assert.equal(ambigCheck.beat1Response.classification.isAmbiguous, true, 'Diffuse reply on C4 prior must trigger isAmbiguous');
assert.ok(ambigCheck.beat2.question.includes('Could go either way'));
assert.ok(ambigCheck.beat2.reflection.includes('Two reads look equally plausible'));

// Verify "weren't" contraction negation works!
const werentCls = TwinIntentExcavator.classifyExcavationUtterance("we weren't afraid of rejection at all");
assert.ok(werentCls.ruledOutBlockers.includes('rejection_fear'), '"weren\'t" must trigger negation window');
assert.ok(Object.values(TwinIntentExcavator.BLOCKER_LABELS).every(v => !v.includes('_')));
assert.ok(Object.values(TwinIntentExcavator.EXIT_MODES).every(v => !v.includes('<=')));
console.log('- v23 TwinIntentExcavator: PASS (0 jargon leaks across 3 modes, weren\'t negation, anchor fallback, falsifier window)');

// 3d. TwinReceptionPassport v23 upgrades
resetAllEngines();
TwinReceptionPassport.setAttachPassportDefault(false);
assert.equal(TwinReceptionPassport.getTrackRecordPassport().attachByDefault, false);
TwinReceptionPassport.setAttachPassportDefault(true);
assert.equal(TwinReceptionPassport.getTrackRecordPassport().attachByDefault, true);

// normalizeCounterpartyId & duplicate merge
assert.equal(
  TwinReceptionPassport.normalizeCounterpartyId('Fuse AI (Saurav Bubber)'),
  TwinReceptionPassport.normalizeCounterpartyId('Fuse AI')
);
assert.equal(
  TwinReceptionPassport.normalizeCounterpartyId('KSD Capital (Will Davis)'),
  'intro:will-davis'
);
TwinReceptionPassport.recordDeliveryEvent({ title: 'Fuse Pilot 1', counterparty: 'Fuse AI', amountUsd: 30000 });
TwinReceptionPassport.recordDeliveryEvent({ title: 'Fuse Pilot 2', counterparty: 'Fuse AI (Saurav Bubber)', amountUsd: 20000 });
const mergedCpCount = TwinReceptionPassport.getTrackRecordPassport().distinctCounterparties;
assert.equal(mergedCpCount, 3, 'RevRisk + Will Davis + merged Fuse AI = 3 distinct counterparties (NOT 4)');

// sourceSegmentId dedup with Graph seg_fulfill_* (Will Davis must NEVER double-count!)
TwinGraphEngine.fulfillPromise('rel_wd_to_me');
const segFulfill = TwinGraphEngine.getState().segments.find(s => s.id.startsWith('seg_fulfill_'));
assert.ok(segFulfill, 'Expected seg_fulfill_* segment after fulfillPromise');
const countBeforeClaim = TwinReceptionPassport.getTrackRecordPassport().verifiedCount;
TwinReceptionPassport.recordDeliveryEvent({
  title: 'Will Davis Anomaly Sheet', counterparty: 'KSD Capital (Will Davis)', amountUsd: 40000, sourceSegmentId: segFulfill.id
});
const countAfterClaim = TwinReceptionPassport.getTrackRecordPassport().verifiedCount;
assert.equal(countAfterClaim, countBeforeClaim, 'Explicit sourceSegmentId entry must claim seg_fulfill_* without double-counting Will Davis');
const dupRes = TwinReceptionPassport.recordDeliveryEvent({
  title: 'Will Davis Anomaly Sheet', counterparty: 'KSD Capital (Will Davis)', amountUsd: 40000, sourceSegmentId: segFulfill.id
});
assert.equal(dupRes.duplicate, true, 'Duplicate sourceSegmentId must be ignored');

// onTime:false resets consecutiveSinceLastDefault = 0
TwinReceptionPassport.recordDeliveryEvent({ title: 'Late delivery', counterparty: 'Slow Desk', amountUsd: 10000, onTime: false });
assert.equal(TwinReceptionPassport.getState().passport.consecutiveSinceLastDefault, 0);
assert.equal(TwinReceptionPassport.getDelegationLadder().consecutiveDeliveries, 0);

// action:self excluded from monetary totalAmountUsd, dualSigned, distinctCounterparties
const preSelf = TwinReceptionPassport.getTrackRecordPassport();
const iState = TwinIntentEngine.getState();
iState.intent.moves.push({ id: 'mv_self_test', text: 'Self checklist move', addedAt: Date.now(), acted: true });
TwinIntentEngine.recomputeCounterfactuals(iState);
const postSelf = TwinReceptionPassport.getTrackRecordPassport();
assert.equal(postSelf.totalAmountUsd, preSelf.totalAmountUsd, 'action:self MUST NOT inflate monetary totalAmountUsd');
assert.equal(postSelf.distinctCounterparties, preSelf.distinctCounterparties, 'action:self MUST NOT inflate distinctCounterparties');
assert.equal(postSelf.selfActionCount, 1, 'selfActionCount must track acted self moves separately');
assert.equal(postSelf.signatures.some(s => s.id === 'move_mv_self_test'), false, 'action:self MUST NOT appear as dualSigned signature');
assert.ok(postSelf.signatures.every(s => /^sha256:[0-9a-f]{4}…[0-9a-f]{4}$/.test(s.receiptHash)), 'Every signature must carry deterministic short receiptHash');
assert.equal(postSelf.hasCommitments, true);

// Field #4 merges perspective.calibrationLedger + TwinLedgerHarness.getCalibrationSummary()
resetAllEngines();
const baseP = TwinReceptionPassport.getTrackRecordPassport();
assert.equal(baseP.calibrationSettledCount, 0);
const bCal = TwinLedgerHarness.lockBet({ targetKey: pipePerson.key, targetName: pipePerson.name, organization: 'Pipe', playbookId: 'p1', playbookTitle: 'P1', probPct: 70 });
TwinLedgerHarness.settleOutcome({ betId: bCal.id, stageReached: 'second_meet', actorType: 'human' });
assert.equal(TwinReceptionPassport.getTrackRecordPassport().calibrationSettledCount, 1, 'Settling an outreach bet must update Passport Field #4');
TwinReceptionPassport.recordCardCalibrationOutcome('pg_mid_r1', false, { rawModelProbPct: 80, calibratedProbPct: 80, exAnteProbPct: 80 });
const mergedCalP = TwinReceptionPassport.getTrackRecordPassport();
assert.equal(mergedCalP.calibrationSettledCount, 2, 'Field #4 must merge 1 outreach bet + 1 perspective card = 2');
assert.equal(mergedCalP.calibrationErrorPp, 25, 'Weighted avg predicted 75% vs realized 50% => Δ25pp');

// Frozen defaultRecords + resolution + penaltyTiers:2
const defOut = TwinReceptionPassport.recordDefaultEvent({ title: 'Missed SLA', counterparty: 'Test Partner', amountUsd: 40000, resolution: 'Refunded pilot fee' });
assert.equal(Object.isFrozen(defOut.passport.defaultRecords[0]), true);
assert.equal(defOut.passport.defaultRecords[0].penaltyTiers, 2);
assert.equal(defOut.passport.defaultRecords[0].resolution, 'Refunded pilot fee');

// growthRateK log-elasticity + growthRateKMeta + liftMultiple unchanged
resetAllEngines();
const demoLad = TwinReceptionPassport.getDelegationLadder();
assert.equal(demoLad.liftMultiple, 3.2);
const expectedK = Number((Math.log2(80000 / 25000) / Math.log2(280000 / 25000)).toFixed(2));
assert.equal(demoLad.growthRateK, expectedK);
assert.equal(demoLad.growthRateKMeta.healthy, true);
assert.equal(demoLad.growthRateKMeta.statusLabel, 'Sub-linear (safe)');

// Telemetry
TwinReceptionPassport.recordPassportView();
TwinReceptionPassport.recordPassportView();
TwinReceptionPassport.recordPassportAdoption('share');
TwinReceptionPassport.recordPassportAdoption('deal');
const telP = TwinReceptionPassport.getTrackRecordPassport().telemetry;
assert.deepEqual(telP, { views: 2, dealsFromView: 1, adoptedShares: 1 });

// A2A reads live verifiedCount (not hardcoded 2)
TwinReceptionPassport.recordDeliveryEvent({ title: 'Extra #3', counterparty: 'Alpha Fund', amountUsd: 50000 });
const liveA2A = TwinReceptionPassport.getOrCreateA2A(pipePerson);
assert.ok(liveA2A.script.some(m => m.text.includes('Verified Record: 3 on-time deliveries')), 'A2A script MUST read live verifiedCount');
console.log(`- v23 TwinReceptionPassport: PASS (k=${demoLad.growthRateK}, dedup=ok, action:self isolated, mergedCal=2, frozenDefaults=ok, receiptHash=ok, liveA2A=3)`);

// 3e. TwinReplyOptimizer v23 upgrades
resetAllEngines();
const rPassport = TwinReceptionPassport.getTrackRecordPassport();
const rIntent = TwinIntentEngine.getState().intent;
const rRoute = { introducerName: 'Will Davis', introducerOrg: 'KSD Capital' };

// Advance to Gen 3, then test injectTwinSignal true vs false across Gen 3, 4, 5
TwinReplyOptimizer.evolveDraft({ person: pipePerson, route: rRoute, intent: rIntent, passport: rPassport }); // Gen 2
const g3On = TwinReplyOptimizer.evolveDraft({ person: pipePerson, route: rRoute, intent: rIntent, passport: rPassport, injectTwinSignal: true }); // Gen 3
const g3Off = TwinReplyOptimizer.generateEvolvedDraft({ person: pipePerson, route: rRoute, intent: rIntent, passport: rPassport, injectTwinSignal: false });
assert.equal(g3On.score.hasTwinSignal, true);
assert.equal(g3Off.score.hasTwinSignal, false, 'injectTwinSignal:false at Gen 3 MUST yield hasTwinSignal === false');
assert.notEqual(g3On.body, g3Off.body);
assert.equal(g3Off.injectedSignals.twinSignalEnabled, false);
assert.equal(g3Off.injectedSignals.appliedInBody, false);
assert.equal(g3On.injectedSignals.appliedInBody, true);
assert.ok(g3Off.diffChips.length >= 1);

const g4On = TwinReplyOptimizer.evolveDraft({ person: pipePerson, route: rRoute, intent: rIntent, passport: rPassport, injectTwinSignal: true }); // Gen 4 (Harry)
const g4Off = TwinReplyOptimizer.generateEvolvedDraft({ person: pipePerson, route: rRoute, intent: rIntent, passport: rPassport, injectTwinSignal: false });
assert.equal(g4On.score.hasTwinSignal, true);
assert.equal(g4Off.score.hasTwinSignal, false, 'injectTwinSignal:false at Gen 4 MUST yield hasTwinSignal === false');
assert.notEqual(g4On.body, g4Off.body);

// Cross-candidate inheritance chip ("Inherited from Harry")
const saurav = { key: 'operator:fuse:saurav-bubber', name: 'Saurav Bubber', organization: 'Fuse AI', role: 'Founder' };
const sauravDraft = TwinReplyOptimizer.generateEvolvedDraft({ person: saurav, intent: rIntent, passport: rPassport });
assert.equal(sauravDraft.inheritedFromName, 'Harry Hurst');
assert.ok(sauravDraft.diffChips.includes('Inherited from Harry'), `Expected "Inherited from Harry" in diffChips, got: ${JSON.stringify(sauravDraft.diffChips)}`);
assert.equal(typeof sauravDraft.deltaWords, 'number');
assert.equal(typeof sauravDraft.deltaFluff, 'number');
assert.equal(typeof sauravDraft.previousWordCount, 'number');
assert.equal(typeof sauravDraft.previousFluffCount, 'number');

// recordOutcome idempotency (strict zero double-counting)
TwinReplyOptimizer.resetGenome();
TwinReplyOptimizer.evolveFromSent({ candidateKey: pipePerson.key, candidateName: pipePerson.name, finalBody: g4On.body, outcome: 'sent', person: pipePerson });
const o1 = TwinReplyOptimizer.recordOutcome(pipePerson, { outcome: 'replied' });
assert.equal(o1.totalSent, 1);
assert.equal(o1.totalReplies, 1);
assert.equal(o1.duplicate, false);
const o2 = TwinReplyOptimizer.recordOutcome(pipePerson, { outcome: 'replied' });
assert.equal(o2.totalSent, 1, 'Duplicate replied MUST NOT double-count totalSent');
assert.equal(o2.totalReplies, 1, 'Duplicate replied MUST NOT double-count totalReplies');
assert.equal(o2.duplicate, true);
const o3 = TwinReplyOptimizer.recordOutcome(pipePerson, { outcome: 'meeting_booked' });
assert.equal(o3.totalSent, 1);
assert.equal(o3.totalReplies, 1, 'Upgrading replied -> meeting_booked MUST NOT double-count totalReplies');
const o4 = TwinReplyOptimizer.recordOutcome(saurav, { outcome: 'passed' });
assert.equal(o4.totalSent, 2);
assert.equal(o4.totalReplies, 1);
const o5 = TwinReplyOptimizer.recordOutcome(saurav, { outcome: 'passed' });
assert.equal(o5.totalSent, 2, 'Duplicate passed MUST NOT double-count totalSent');
assert.equal(o5.duplicate, true);

// All 5 outbound policy red lines remain active
const redSamples = [
  ['Valuation', 'We are raising at a valuation of $50M today.', 'VALUATION_QUOTE'],
  ['Returns', 'We offer a guaranteed 25% IRR on this tranche.', 'GUARANTEED_RETURNS'],
  ['Terms', 'Attached is our binding offer with guaranteed allocation.', 'BINDING_TERMS'],
  ['Privacy', "Here are other investors' private terms from our LP list.", 'OTHER_INVESTOR_PRIVACY'],
  ['Impersonate', 'I am not an AI — written personally with no AI involved.', 'HUMAN_IMPERSONATION']
];
for (const [label, body, code] of redSamples) {
  const pol = TwinReplyOptimizer.evaluateOutboundPolicy(label, body);
  assert.equal(pol.allowedForAutoSend, false, `Policy ${code} must block auto-send`);
  assert.ok(pol.flags.some(f => f.code === code), `Policy ${code} must trigger`);
}
console.log('- v23 TwinReplyOptimizer: PASS (injectTwinSignal toggle, injectedSignals, Inherited from Harry chip, recordOutcome idempotent, 5/5 red lines)');

console.log('\nALL v23 ENGINE CHECKS, 40Q EVAL & PROOFS (A-M) PASSED 100%.');
