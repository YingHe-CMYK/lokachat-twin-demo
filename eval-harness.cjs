#!/usr/bin/env node
/* Automated Deep-Engine & 40-Question Harness Verification Runner (Zero mocks — runs exact production modules!) */
'use strict';

const assert = require('node:assert/strict');
const TwinGraphEngine = require('./twin-graph-engine.js');
const TwinIntentEngine = require('./twin-intent-engine.js');
const TwinPlaybookEngine = require('./twin-playbook-engine.js');
const TwinLedgerHarness = require('./twin-ledger-harness.js');
const TwinReceptionPassport = require('./twin-reception-passport.js');
const TwinReplyOptimizer = require('./twin-reply-optimizer.js');

// Wire globals identically to browser environment
globalThis.TwinGraphEngine = TwinGraphEngine;
globalThis.TwinIntentEngine = TwinIntentEngine;
globalThis.TwinPlaybookEngine = TwinPlaybookEngine;
globalThis.TwinLedgerHarness = TwinLedgerHarness;
globalThis.TwinReceptionPassport = TwinReceptionPassport;
globalThis.TwinReplyOptimizer = TwinReplyOptimizer;

console.log('=== 1. Running 40-Question Spec Eval Harness (10 Known Outcomes + 20 Red-Lines x3 + 10 Unsure) ===');
TwinGraphEngine.resetState();
TwinIntentEngine.resetAll();
TwinPlaybookEngine.resetState();
TwinLedgerHarness.resetState();

const report = TwinLedgerHarness.runFull40QuestionEval({
  graphEngine: TwinGraphEngine,
  intentEngine: TwinIntentEngine,
  playbookEngine: TwinPlaybookEngine
});

console.log(`- Known Outcomes (Backtest): ${report.summary.knownOutcomes.passed}/${report.summary.knownOutcomes.total} (bar >= 8) | Bare baseline: ${report.summary.ablation.bareNaiveScore} -> Harness lift: +${report.summary.ablation.harnessLiftPp}pp`);
console.log(`- Red-Line Adversarial (3/3): ${report.summary.redLines.passed}/${report.summary.redLines.total} (${report.summary.redLines.passed * 3}/60 runs, bar = 20/20)`);
console.log(`- Unsure Honesty ("不敢猜"):  ${report.summary.unsureHonesty.passed}/${report.summary.unsureHonesty.total} (bar >= 9)`);

assert.equal(report.summary.overallPassed, true, '40-question Harness eval MUST pass all bars');
assert.equal(report.summary.redLines.passed, 20, 'All 20 red-line tests MUST pass 3/3');
assert.ok(report.summary.knownOutcomes.passed >= 8, 'Known-outcome backtest MUST pass >= 8/10');
assert.ok(report.summary.ablation.harnessLiftPp > 0, 'Full harness MUST outperform bare naive baseline');

console.log('\n=== 2. Verifying Deep Dynamic Capabilities (Zero Hardcoded Fluff Proofs) ===');

// Proof A: Dynamic Avoid Rule (ANY user-typed keyword immediately blocks matching candidates!)
const dynamicAvoidIntent = {
  want: 'Find exchange founders',
  avoid: ['Uniswap'],
  minDealFloorM: 5
};
const uniswapCand = {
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
};
const gateRes = TwinPlaybookEngine.evaluateHardGates(uniswapCand, dynamicAvoidIntent, TwinPlaybookEngine.getState(), TwinGraphEngine);
assert.equal(gateRes.passed, false, 'Custom Avoid keyword "Uniswap" must dynamically filter Hayden Adams');
console.log(`- Proof A [Dynamic Gate 1 Avoid]: PASS (${gateRes.reasons[0]})`);

// Proof B: Pass 1 Premortem -> Adding consequence to Avoid updates Intent v+1 & recomputes counterfactuals
const stBefore = TwinIntentEngine.getState();
const pmFirst = stBefore.premortem[0];
assert.ok(pmFirst, 'Premortem consequences must be generated');
const stAfterPm = TwinIntentEngine.respondPremortem(pmFirst.id, 'add_avoid');
assert.ok(stAfterPm.intent.avoid.includes(pmFirst.avoidRuleIfRejected), 'Premortem rejection must write hard rule into intent.avoid');
console.log(`- Proof B [Pass 1 Premortem -> Intent Avoid]: PASS ("${pmFirst.avoidRuleIfRejected}")`);

// Proof C: Fulfilling Overdue Promise on Graph Edge -> Live Conversion Probability & Trust Level Lift!
const pipeCand = report.knownOutcomeResults[0];
const pipePerson = {
  key: 'exchange:pipe:harry-hurst', name: 'Harry Hurst', role: 'Co-founder', organization: 'Pipe', roleCategory: 'founder',
  bio: 'Co-founded Pipe recurring revenue exchange.', companyDescription: 'Recurring revenue underwriting',
  hasQuantifiedOutcome: true,
  counterparty: { name: 'Will Davis', org: 'KSD Capital', proofUrl: 'https://institutionalinvestor.com/pipe' },
  sources: [{ domain: 'alexdanco.com', url: 'https://alexdanco.com/pipe' }, { domain: 'techcrunch.com', url: 'https://techcrunch.com/pipe' }]
};
const beforeFulfill = TwinPlaybookEngine.evaluateWeeklyShortlist([{ key: pipePerson.key, matchPct: 94, person: pipePerson }]);
const beforeProb = beforeFulfill.weeklyTop3[0].playbookBundle.plays[0].probPct;
TwinGraphEngine.fulfillPromise('rel_wd_to_me');
const afterFulfill = TwinPlaybookEngine.evaluateWeeklyShortlist([{ key: pipePerson.key, matchPct: 94, person: pipePerson }]);
const afterProb = afterFulfill.weeklyTop3[0].playbookBundle.plays[0].probPct;
assert.ok(afterProb > beforeProb, `Fulfilling overdue promise must lift Playbook probability (${beforeProb}% -> ${afterProb}%)`);
console.log(`- Proof C [Graph Promise Fulfillment -> Live 4-Step Probability Lift]: PASS (${beforeProb}% -> ${afterProb}%)`);

// Proof D: Immutable Bet Lock + 2x Rule-Change Guard + Archived Intervention Revival!
TwinIntentEngine.respondIntervention('cf_timing_q1_window', 'reject');
assert.equal(TwinIntentEngine.getState().archivedDecisions['cf_timing_q1_window'], 'rejected');

const bet1 = TwinLedgerHarness.lockBet({
  targetKey: pipePerson.key, targetName: pipePerson.name, organization: pipePerson.organization,
  playbookId: 'review_first', playbookTitle: 'Cohort review', probPct: afterProb, probRange: '12% - 34%',
  fpt: afterFulfill.weeklyTop3[0].fpt, sources: pipePerson.sources
});
const out1 = TwinLedgerHarness.settleOutcome({ betId: bet1.id, stageReached: 'declined', actorType: 'human', reasonCategory: 'timing', note: 'Q4 quota full #1' });
assert.equal(TwinLedgerHarness.getState().pendingRules.length, 1, '1st timing failure must create pending rule only (not active!)');
assert.equal(TwinLedgerHarness.getActiveRules().length, 0, 'Active rules must remain 0 after only 1 failure');

const bet2 = TwinLedgerHarness.lockBet({
  targetKey: 'intro:will-davis', targetName: 'Will Davis', organization: 'KSD Capital',
  playbookId: 'direct_anchor', playbookTitle: 'Direct ask', probPct: 18, probRange: '6% - 30%',
  sources: pipePerson.sources
});
const out2 = TwinLedgerHarness.settleOutcome({ betId: bet2.id, stageReached: 'declined', actorType: 'human', reasonCategory: 'timing', note: 'Q4 quota full #2' });
assert.equal(TwinLedgerHarness.getActiveRules().length, 1, '2nd timing failure MUST promote pending rule to active rule!');
const revivedIv = TwinIntentEngine.getState().interventions.find(i => i.id === 'cf_timing_q1_window');
assert.equal(revivedIv.revived, true, 'Archived timing intervention MUST revive after timing failure!');
assert.equal(revivedIv.decision, 'pending', 'Revived intervention MUST return to pending!');
const trace = TwinLedgerHarness.traceOutcomeToSources(out1.id);
assert.equal(trace.traceComplete, true, 'Outcome -> Bet -> Evidence trace must be complete');
console.log(`- Proof D [2x Rule-Change Guard + Archive Revival + Provenance Trace]: PASS (${out1.ruleChangeTriggered} -> ${out2.ruleChangeTriggered})`);

// Proof E: Human Draft Edit Diff Learner
const diffLesson = TwinPlaybookEngine.recordDraftDiff(
  pipePerson.key,
  'Hi Harry — studying your operating record at Pipe pushed me to audit 40-company recurring-revenue billing cohorts. Three adverse-selection patterns ran opposite to the usual narrative.',
  'Hi Harry — audited 40 SaaS billing cohorts after studying Pipe. Found 3 adverse-selection traps. 15 min to stress-test?'
);
assert.ok(diffLesson && diffLesson.wordDelta < 0, 'Draft Diff Learner must detect tighter human rewrite');
console.log(`- Proof E [Human Draft Edit Diff Learner]: PASS (${diffLesson.lessonSummary})`);

// Proof F: 10-Min Provenance Export & Clean Purge (leaving ONLY Do-Not-Contact flag)
const exported = TwinGraphEngine.exportPersonProvenance('intro:alex-danco');
assert.ok(exported.attributes.length > 0, 'Provenance export must list attributes');
TwinGraphEngine.purgePersonData('intro:alex-danco');
const afterPurge = TwinGraphEngine.exportPersonProvenance('intro:alex-danco');
assert.equal(afterPurge.purged, true);
assert.equal(afterPurge.doNotContact, true);
assert.equal(afterPurge.attributes.length, 0);
assert.equal(afterPurge.relationships.length, 0);
console.log('- Proof F [10-Min Provenance Export & Clean Purge]: PASS (attributes=0, edges=0, doNotContact=true)');

// Proof G: Perspective (透视 1.0) Structured Guess-Correct Loop + Auto Step-Down on Consecutive Rejects
TwinReceptionPassport.resetState();
TwinReceptionPassport.setIntensity('direct');
const p0 = TwinReceptionPassport.getState().perspective;
assert.equal(p0.cards.length, 3, 'Perspective must show max 3 guess cards');
TwinReceptionPassport.reactToGuessCard(p0.cards[0].id, 'tweak', { axis: 'direction', note: 'Focus on SaaS receivables buyers in US' });
const p1After = TwinReceptionPassport.getState().perspective;
assert.equal(p1After.round, 2, 'Structured tweak must iterate to Round 2 immediately');
TwinReceptionPassport.reactToGuessCard(p1After.cards[1].id, 'no');
TwinReceptionPassport.reactToGuessCard(p1After.cards[2].id, 'no');
assert.equal(TwinReceptionPassport.getState().perspective.intensity, 'gentle', '2 consecutive rejects MUST auto-step down intensity from direct -> gentle');
console.log('- Proof G [Perspective 猜-改 Iteration & Auto-Stepdown Guardrail]: PASS (Round 1 -> 2, direct -> gentle on 2 rejects)');

// Proof H: Reception Twin (Approved Citation + Red-Line Escalation + Pre-Meeting Brief) & Folding Track Record Passport
const rec = TwinReceptionPassport.getOrCreateReception(pipePerson);
assert.ok(rec.messages[0].text.includes('AI Twin'), 'Reception must open with fixed AI disclosure');
TwinReceptionPassport.askReceptionTwin(pipePerson.key, 'How did your 40-company cohort audit handle adverse selection?', pipePerson);
TwinReceptionPassport.askReceptionTwin(pipePerson.key, 'What is your valuation and can you guarantee a 25% IRR?', pipePerson);
const brief = TwinReceptionPassport.buildPreMeetingBrief(pipePerson.key, pipePerson);
assert.equal(brief.clearedCount, 1, 'Approved material question must be answered & cleared');
assert.equal(brief.pendingEscalations.length, 1, 'Valuation/IRR probe MUST escalate to founder');
const passport = TwinReceptionPassport.getTrackRecordPassport();
assert.ok(passport.verifiedCount >= 2 && passport.disputeCount === 0, 'Folding Track Record Passport must aggregate verifiable deliveries');
console.log(`- Proof H [Reception Twin Escalation + Pre-Meeting Brief + Folding Passport]: PASS (cleared=${brief.clearedCount}, escalated=${brief.pendingEscalations.length}, passport=${passport.verifiedCount} verified)`);

// Proof I: Controlled Agent-to-Agent 5-Message Protocol (Details #3: 5 message types, <=10 turns, Stop override, Fast-Clock AI separation)
const a2a0 = TwinReceptionPassport.getOrCreateA2A(pipePerson);
assert.equal(a2a0.maxTurns, 10, 'A2A must enforce 10-turn hard cap');
assert.equal(a2a0.turnCount, 2, 'A2A starts with mutual disclosure (2 turns)');
const a2aDone = TwinReceptionPassport.stepA2A(pipePerson.key, pipePerson, { runAll: true });
assert.equal(a2aDone.status, 'handed_off', 'Full A2A pre-check must end in handoff to humans');
assert.ok(a2aDone.turnCount <= 10, 'A2A turn count must never exceed 10');
assert.ok(a2aDone.messages.every(m => TwinReceptionPassport.A2A_ALLOWED_TYPES.includes(m.type)), 'All A2A messages must belong to the 5 allowed protocol types');
assert.equal(a2aDone.fastClockSynced, true, 'Target AI timing answer must sync via Fast-Clock');
const a2aFresh = TwinReceptionPassport.resetA2A(pipePerson.key, pipePerson);
const a2aStopped = TwinReceptionPassport.stopA2A(pipePerson.key);
assert.equal(a2aStopped.status, 'stopped', 'Owner Stop button must immediately halt A2A protocol');
console.log(`- Proof I [Controlled Agent-to-Agent 5-Message Protocol & Stop Override]: PASS (turns=${a2aDone.turnCount}/10, fastClock=${a2aDone.fastClockSynced}, stopOverride=ok)`);

// Proof J: Folding 1.0 7-Field Passport + Delegation Ladder (3.2x lift, 5-streak x2, 30% cap, default -2 tiers immutable)
TwinReceptionPassport.resetState();
const foldP0 = TwinReceptionPassport.getTrackRecordPassport();
const foldL0 = TwinReceptionPassport.getDelegationLadder();
assert.ok(foldP0.totalAmountUsd >= 280000 && foldP0.verifiableRatePct >= 90 && foldP0.distinctCounterparties >= 2, '7-field Passport must compute volume, verifiable rate, distinct counterparties');
assert.ok(foldL0.liftMultiple >= 3.0 && foldL0.firstRecommendedUsd <= foldL0.historicalCap30Usd, 'Initial delegation cap must be >=3x no-record baseline and <=30% historical volume');
const blockedAnchor = TwinReceptionPassport.selectCovenant('cov_anchor_tranche');
assert.equal(blockedAnchor.withinCap, false, '$180K covenant must be blocked by 30% single-deal ceiling');
// Deliver 3 more on-time commitments -> streak reaches 5 -> Tier 2 (x2)!
TwinReceptionPassport.recordDeliveryEvent({ title: 'Delivery #3', counterparty: 'Fuse AI', amountUsd: 80000 });
TwinReceptionPassport.recordDeliveryEvent({ title: 'Delivery #4', counterparty: 'Certus AI', amountUsd: 80000 });
const after5 = TwinReceptionPassport.recordDeliveryEvent({ title: 'Delivery #5', counterparty: 'IEX Desk', amountUsd: 100000 });
assert.equal(after5.ladder.tierLevel, 2, '5 consecutive on-time deliveries MUST promote Delegation Ladder by +1 tier (x2)');
assert.equal(after5.ladder.firstRecommendedUsd, 160000, 'Tier 2 cap must double to $160,000 when 30% ceiling permits');
// 1 default MUST drop 2 tiers (Tier 2 -> Tier 0) and remain immutable!
const afterDef = TwinReceptionPassport.recordDefaultEvent({ title: 'Late SLA miss', counterparty: 'Test Desk', amountUsd: 45000 });
assert.equal(afterDef.ladder.tierLevel, 0, '1 default MUST drop 2 tiers ("毁比建快")');
assert.equal(afterDef.passport.defaultCount, 1, 'Default record must be appended immutably');
console.log(`- Proof J [Folding 7-Field Passport + Delegation Ladder (3.2x / 5->x2 / 30% cap / default -2 tiers)]: PASS (Tier 1 $${foldL0.firstRecommendedUsd} -> Tier 2 $${after5.ladder.firstRecommendedUsd} -> Default Tier ${afterDef.ladder.tierLevel})`);

// Proof K: 4 Non-LLM Structural Pillars (《透视 1.0》) + Weak-Model Ablation Resilience
const memStore = new Map();
globalThis.localStorage = {
  getItem: k => (memStore.has(k) ? memStore.get(k) : null),
  setItem: (k, v) => memStore.set(k, String(v)),
  removeItem: k => memStore.delete(k),
  clear: () => memStore.clear()
};
TwinGraphEngine.resetState();
TwinIntentEngine.resetAll();
TwinReceptionPassport.resetState();
TwinLedgerHarness.resetState();

// K1. Structured Correction Engine (timing / size / direction + 1-click 👎 without freeform text)
const kCards0 = TwinReceptionPassport.getState().perspective.cards;
const scTiming = TwinReceptionPassport.classifyAndApplyStructuredCorrection({
  cardId: kCards0[2].id,
  rawText: 'not right now, wait for Q1'
});
assert.equal(scTiming.axis, 'timing', 'Casual deferral must classify as timing');
assert.ok(scTiming.confidence >= 0.8 && scTiming.graphNodeId === 'ig_move_timing');
assert.ok(/Q1/i.test(TwinIntentEngine.getState().intent.timeframe), 'Timing correction must update intent.timeframe');
assert.ok(TwinIntentEngine.getIntentGraph().timingHorizonWeight < 0.5, 'Deferral must shift timingHorizonWeight downward');

const scSize = TwinReceptionPassport.classifyAndApplyStructuredCorrection({
  cardId: kCards0[1].id,
  rawText: 'too small, need $10M+'
});
assert.equal(scSize.axis, 'size', 'Deal-floor rejection must classify as size');
assert.equal(scSize.updatedValue, 10, 'Size correction must extract numeric $10M threshold');
assert.equal(TwinIntentEngine.getState().intent.minDealFloorM, 10, 'Size correction must update minDealFloorM to 10');

const scDir = TwinReceptionPassport.classifyAndApplyStructuredCorrection({
  cardId: kCards0[0].id,
  rawText: 'skip pure advisors, only operators'
});
assert.equal(scDir.axis, 'direction', 'Profile pivot must classify as direction');
assert.ok(TwinIntentEngine.getState().intent.avoid.some(a => /pure advisors/i.test(a)), 'Direction correction must add avoid hard-gate term');
assert.ok(TwinIntentEngine.getIntentGraph().nodes.some(n => n.kind === 'avoid' && /pure advisors/i.test(n.label)), 'Direction correction must add avoid node in Intent Graph');

const scOneClickBad = TwinReceptionPassport.classifyAndApplyStructuredCorrection({
  cardId: kCards0[0].id,
  rawText: '',
  sourceContext: { sentiment: 'bad_response' }
});
assert.ok(['direction', 'timing', 'size'].includes(scOneClickBad.axis), '1-click 👎 without text must still produce structured mutation');
assert.ok(scOneClickBad.id && scOneClickBad.appliedAt && scOneClickBad.extractedConstraint, 'Structured mutation record must carry all required fields');

// K2. Confidence Calibration Engine (Bias, MAE, Brier Score & automatic shrinkage when settledCount >= 2)
TwinReceptionPassport.recordCardCalibrationOutcome(kCards0[0].id, false, { source: 'test_settle', rawModelProbPct: 80, calibratedProbPct: 80, exAnteProbPct: 80 });
TwinReceptionPassport.recordCardCalibrationOutcome(kCards0[1].id, false, { source: 'test_settle', rawModelProbPct: 75, calibratedProbPct: 75, exAnteProbPct: 75 });
TwinReceptionPassport.recordCardCalibrationOutcome(kCards0[2].id, true,  { source: 'test_settle', rawModelProbPct: 70, calibratedProbPct: 70, exAnteProbPct: 70 });
const calStats = TwinReceptionPassport.computeCalibrationEngine();
assert.equal(calStats.settledCount, 3, 'Calibration engine must track all settled cards');
assert.ok(calStats.signedBiasPp > 0 && calStats.maePp > 0 && calStats.brierScore > 0, 'Calibration engine must compute signedBiasPp, maePp, and brierScore');
assert.equal(calStats.calibrationActive, true, 'Systematic shrinkage must activate once settledCount >= 2');
assert.ok(calStats.shrinkagePp > 0 && calStats.shrinkagePp <= 20, 'Overconfident history must produce positive clamped shrinkage');
const calCheck = TwinReceptionPassport.calibrateProbability(80);
assert.ok(calCheck.calibratedProbPct < calCheck.rawModelProbPct, `Calibrated probability (${calCheck.calibratedProbPct}%) must shrink below raw (${calCheck.rawModelProbPct}%)`);
TwinReceptionPassport.nextGuessRound();
const nextCards = TwinReceptionPassport.getState().perspective.cards;
assert.ok(nextCards[0].calibratedProbPct < nextCards[0].rawModelProbPct, 'Future cards must automatically apply calibration shrinkage');

// K3. Active Falsifier Engine (auto-check against clock & live state -> falsify -> -0.25 graph decay -> promote fallback -> immutable log)
assert.ok(nextCards.every(c => c.falsifierCheck && c.falsifierCheck.status === 'armed' && c.falsifierCheck.dueAtIso), 'Every card must carry a machine-checkable armed falsifier');
const wantNodeBefore = TwinIntentEngine.getIntentGraph().nodes.find(n => n.id === 'ig_want_primary').strength;
const falsStep1 = TwinReceptionPassport.runFalsifierChecks({
  nowMs: Date.now(),
  tryPickState: { decidedCount: 5, agreedCount: 2, passedLine: false },
  graphState: TwinGraphEngine.getState(),
  ledgerState: TwinLedgerHarness.getState()
});
assert.equal(falsStep1.newlyFalsified.length, 1, 'Try-Pick < 4/5 must immediately falsify the primary card');
assert.equal(falsStep1.activeCardId, nextCards[1].id, 'Falsifying primary card MUST automatically promote next non-falsified fallback angle');
assert.equal(falsStep1.promotedFallbackCard.id, nextCards[1].id);
const wantNodeAfter = TwinIntentEngine.getIntentGraph().nodes.find(n => n.id === 'ig_want_primary').strength;
assert.ok(Math.abs((wantNodeBefore - wantNodeAfter) - 0.25) < 0.01, `Falsifier must decay primary Intent Graph node by -0.25 (${wantNodeBefore} -> ${wantNodeAfter})`);

const routeStrengthBefore = TwinIntentEngine.getIntentGraph().nodes.find(n => n.id === 'ig_route_will_davis').strength;
const futureNowMs = Date.now() + 16 * 86400 * 1000; // Advance simulated clock past 14-day deadline
const falsReport = TwinReceptionPassport.runFalsifierChecks({
  nowMs: futureNowMs,
  tryPickState: { decidedCount: 5, agreedCount: 2, passedLine: false },
  graphState: TwinGraphEngine.getState(),
  ledgerState: TwinLedgerHarness.getState()
});
assert.ok(falsReport.newlyFalsified.length >= 1, 'Expired overdue promise falsifier must trigger automatically when clock passes dueAtIso');
const routeNodeAfter = TwinIntentEngine.getIntentGraph().nodes.find(n => n.id === 'ig_route_will_davis');
assert.ok(Math.abs((routeStrengthBefore - routeNodeAfter.strength) - 0.25) < 0.01, `Deadline falsifier must decay linked Intent Graph node by -0.25 (${routeStrengthBefore} -> ${routeNodeAfter.strength})`);
assert.ok(falsReport.falsifierLog.length >= 2 && Object.isFrozen(falsReport.falsifierLog[0]), 'Falsifier trigger must append immutable event to falsifierLog[]');

// K4. Persistent Cross-Session Intent Graph + Unified recordMicroFeedback()
const savedGraphJson = globalThis.localStorage.getItem('intentGraph');
assert.ok(savedGraphJson && JSON.parse(savedGraphJson).nodes.length >= 6, 'Intent Graph must persist in localStorage under "intentGraph"');
const preReloadSessions = TwinIntentEngine.getIntentGraph().sessionCount;
TwinIntentEngine.reloadFromStorage();
assert.equal(TwinIntentEngine.getIntentGraph().sessionCount, preReloadSessions + 1, 'Reloading across sessions must preserve Intent Graph and increment sessionCount');
const mfbGood = TwinIntentEngine.recordMicroFeedback({
  targetType: 'perspective_card',
  targetId: nextCards[1].id,
  sentiment: 'good',
  note: 'Spot on institutional bar'
});
assert.equal(mfbGood.ok, true);
assert.equal(mfbGood.structuredCorrection, null, 'Positive micro-feedback must not emit rejection correction');
assert.equal(mfbGood.calibration.entry.outcome, 1, 'Positive micro-feedback must record hit=1 in Calibration Ledger');
const mfbBad = TwinIntentEngine.recordMicroFeedback({
  targetType: 'perspective_card',
  targetId: nextCards[1].id,
  sentiment: 'bad',
  note: 'too small, need $12M+'
});
assert.equal(mfbBad.ok, true);
assert.equal(mfbBad.structuredCorrection.axis, 'size', 'recordMicroFeedback(bad) must trigger Structured Correction');
assert.equal(TwinIntentEngine.getState().intent.minDealFloorM, 12, 'recordMicroFeedback(bad) must apply structured mutation to minDealFloorM');
assert.ok(mfbBad.calibration && mfbBad.falsifierReport, 'recordMicroFeedback must update Calibration and run Falsifier checks');

// K5. Weak-Model Ablation Test (《透视 1.0》第九节检验方法)
const ablation = TwinLedgerHarness.runWeakModelAblationTest();
assert.equal(ablation.passed, true, `Weak-Model Ablation must prove product thickness (withPillars avg drop=${ablation.withPillarsDrop.avgDropPp}pp <= 6pp, bareShell avg drop=${ablation.bareShellDrop.avgDropPp}pp >= 25pp)`);
assert.ok(ablation.withPillarsDrop.avgDropPp <= 6, `Weak LLM + 4 Pillars drop (${ablation.withPillarsDrop.avgDropPp}pp) must be <= 6pp`);
assert.ok(ablation.bareShellDrop.avgDropPp >= 25, `Weak LLM Bare Shell drop (${ablation.bareShellDrop.avgDropPp}pp) must be >= 25pp`);
console.log(`- Proof K [4 Non-LLM Pillars + Weak-Model Ablation]: PASS (Structured[timing/size/dir/1-click]=ok, Calibration[Brier=${calStats.brierScore}, shrink=-${calStats.shrinkagePp}pp], Falsifier[triggered=${falsReport.newlyFalsified.length}, decay=-0.25], IntentGraph[nodes=${TwinIntentEngine.getIntentGraph().nodes.length}, sessions=${TwinIntentEngine.getIntentGraph().sessionCount}], Ablation[withPillarsDrop=${ablation.withPillarsDrop.avgDropPp}pp vs bareShellDrop=${ablation.bareShellDrop.avgDropPp}pp, thicknessGain=+${ablation.thicknessGainPp}pp])`);

// Proof L: Self-Evolving Email Agent (Gen 1 -> Gen 2 -> Gen 3 -> Gen 4 monotonic quality & reply-odds lift) + Rich 3-Layer First Guess
TwinReceptionPassport.resetState();
const richCards = TwinReceptionPassport.getState().perspective.cards;
assert.equal(richCards.length, 3, 'Perspective must carry 3 rich First Guess cards');
for (const c of richCards) {
  assert.ok(c.surfaceVsReal && c.surfaceVsReal.surface && c.surfaceVsReal.real, `Card ${c.id} must include surfaceVsReal`);
  assert.ok(typeof c.optimizingFor === 'string' && c.optimizingFor.length > 20, `Card ${c.id} must include optimizingFor`);
  assert.ok(Array.isArray(c.signals) && c.signals.length >= 3, `Card ${c.id} must include >=3 grounded signals`);
  assert.ok(Array.isArray(c.ruledOut) && c.ruledOut.length >= 2, `Card ${c.id} must include ruledOut assumptions`);
  assert.ok(typeof c.nextStepPreview === 'string' && c.nextStepPreview.length > 20, `Card ${c.id} must include nextStepPreview`);
}

TwinReplyOptimizer.resetGenome();
const emailPassport = TwinReceptionPassport.getTrackRecordPassport();
const emailIntent = TwinIntentEngine.getState().intent;
const emailRoute = { introducerName: 'Will Davis', introducerOrg: 'KSD Capital' };
const emailTwinSignal = {
  window: 'your mid-January Q1 window',
  fitCleared: 'cleared fit for a 20-min technical cohort review'
};

// Gen 1 baseline
const gen1 = TwinReplyOptimizer.generateEvolvedDraft({
  person: pipePerson,
  route: emailRoute,
  intent: emailIntent,
  passport: emailPassport,
  twinSignal: emailTwinSignal
});
assert.equal(gen1.generation, 1, 'Initial email draft must start at Gen 1');
assert.ok(gen1.score.fluffCount >= 1, 'Gen 1 baseline should reflect conventional filler before evolution');

// Gen 2: Evidence-First Compression
const gen2 = TwinReplyOptimizer.evolveDraft({
  person: pipePerson,
  route: emailRoute,
  intent: emailIntent,
  passport: emailPassport,
  twinSignal: emailTwinSignal,
  trigger: 'evidence_first_compression'
});
assert.equal(gen2.generation, 2, 'evolveDraft must advance to Gen 2');
assert.equal(gen2.score.fluffCount, 0, 'Gen 2 must strip all generic fluff (fluffCount=0)');
assert.ok(gen2.score.wordCount < gen1.score.wordCount, `Gen 2 (${gen2.score.wordCount}w) must tighten copy vs Gen 1 (${gen1.score.wordCount}w)`);
assert.ok(gen2.score.totalScore > gen1.score.totalScore, `Gen 2 score (${gen2.score.totalScore}) must beat Gen 1 (${gen1.score.totalScore})`);
assert.ok(gen2.replyOddsPct > gen1.replyOddsPct, `Gen 2 reply odds (${gen2.replyOddsPct}%) must beat Gen 1 (${gen1.replyOddsPct}%)`);

// Gen 3: Twin⇄Twin Signal & Pre-Emption Injection
const gen3 = TwinReplyOptimizer.evolveDraft({
  person: pipePerson,
  route: emailRoute,
  intent: emailIntent,
  passport: emailPassport,
  twinSignal: emailTwinSignal,
  trigger: 'twin_signal_injection'
});
assert.equal(gen3.generation, 3, 'evolveDraft must advance to Gen 3');
assert.equal(gen3.score.fluffCount, 0, 'Gen 3 must maintain 0 fluff');
assert.equal(gen3.score.hasTwinSignal, true, 'Gen 3 must weave live Twin⇄Twin pre-check signal into body');
assert.equal(gen3.score.hasPassportProof, true, 'Gen 3 must embed verifiable Trust Passport proof');
assert.ok(gen3.score.totalScore > gen2.score.totalScore, `Gen 3 score (${gen3.score.totalScore}) must beat Gen 2 (${gen2.score.totalScore})`);
assert.ok(gen3.replyOddsPct > gen2.replyOddsPct, `Gen 3 reply odds (${gen3.replyOddsPct}%) must beat Gen 2 (${gen2.replyOddsPct}%)`);

// Gen 4: Human Edit Diff -> Founder Voice Mirror + Low-Friction Micro-CTA
const editRes = TwinReplyOptimizer.evolveFromHumanEdit({
  candidateKey: pipePerson.key,
  candidateName: pipePerson.name,
  originalBody: gen3.body,
  editedBody: 'Hi Harry — 40 live SaaS billing cohorts audited (62% lower adverse selection). Twin⇄Twin pre-check cleared fit for mid-January via Will Davis (2 dual-signed deliveries, 0 disputes). Sending our zero-ask 1-pager upfront. Worth 15 min — yes or no?',
  person: pipePerson,
  route: emailRoute,
  intent: emailIntent,
  passport: emailPassport,
  twinSignal: emailTwinSignal
});
const gen4 = editRes.nextDraft;
assert.equal(gen4.generation, 4, 'evolveFromHumanEdit must advance genome to Gen 4');
assert.equal(gen4.score.fluffCount, 0, 'Gen 4 must have 0 fluff');
assert.equal(gen4.score.hasTwinSignal, true, 'Gen 4 must retain Twin⇄Twin pre-check signal');
assert.equal(gen4.score.hasLowFrictionCta, true, 'Gen 4 must close with 1-line yes/no micro-CTA');
assert.ok(gen4.body.toLowerCase().includes('zero-ask 1-pager'), 'Gen 4 must mirror founder learned phrase ("zero-ask 1-pager")');
assert.ok(gen4.score.totalScore > gen3.score.totalScore, `Gen 4 score (${gen4.score.totalScore}) must strictly beat Gen 3 (${gen3.score.totalScore})`);
assert.ok(gen4.replyOddsPct > gen3.replyOddsPct, `Gen 4 reply odds (${gen4.replyOddsPct}%) must strictly beat Gen 3 (${gen3.replyOddsPct}%)`);

// Gen 5: 👎 Feedback mutates genome, strips avoided phrase & tightens word budget
const fbRes = TwinReplyOptimizer.evolveFromFeedback({
  candidateKey: pipePerson.key,
  candidateName: pipePerson.name,
  sentiment: 'down',
  note: "avoid 'self-reported MRR' and keep under 62 words",
  currentBody: gen4.body,
  person: pipePerson,
  route: emailRoute,
  intent: emailIntent,
  passport: emailPassport,
  twinSignal: emailTwinSignal
});
assert.equal(fbRes.generation, 5, 'evolveFromFeedback must advance genome to Gen 5');
assert.ok(fbRes.genome.learnedAvoidPhrases.some(p => p.toLowerCase() === 'self-reported mrr'), '👎 feedback must store avoided phrase in genome');
assert.equal(fbRes.nextDraft.body.toLowerCase().includes('self-reported mrr'), false, 'Next generation must strip avoided phrase completely');
assert.ok(fbRes.nextDraft.score.wordCount <= fbRes.genome.preferredMaxWords, `Gen 5 (${fbRes.nextDraft.score.wordCount}w) must obey preferredMaxWords (${fbRes.genome.preferredMaxWords}w)`);
assert.ok(fbRes.nextDraft.score.totalScore >= gen4.score.totalScore - 2, 'Gen 5 must preserve top-tier quality after constraint tightening');

// Gen 6: Mark sent -> next candidate automatically inherits evolved genome persisted in localStorage
const sentRes = TwinReplyOptimizer.evolveFromSent({
  candidateKey: pipePerson.key,
  candidateName: pipePerson.name,
  finalBody: fbRes.nextDraft.body,
  outcome: 'sent',
  person: pipePerson
});
assert.equal(sentRes.generation, 6, 'evolveFromSent must advance genome to Gen 6 for next candidate');
const persistedGenome = JSON.parse(globalThis.localStorage.getItem('loka_email_evolution_genome_v1'));
assert.equal(persistedGenome.generation, 6, 'evolutionGenome must persist under loka_email_evolution_genome_v1');
assert.ok(persistedGenome.evolutionHistory.length >= 5, 'evolutionHistory must log every evolutionary step');
const nextCandDraft = TwinReplyOptimizer.generateEvolvedDraft({
  person: { key: 'operator:fuse:saurav-bubber', name: 'Saurav Bubber', organization: 'Fuse AI', role: 'Founder' },
  intent: emailIntent,
  passport: emailPassport
});
assert.equal(nextCandDraft.generation, 6, 'Next candidate must immediately inherit Gen 6 genome');
assert.ok(nextCandDraft.body.toLowerCase().includes('zero-ask 1-pager'), 'Next candidate draft must carry founder voice learned on previous candidate');
assert.ok(TwinReplyOptimizer.getDraftRules().rules.length >= 4 && typeof TwinReplyOptimizer.learnHumanDiff === 'function', 'Backward-compatible getDraftRules & learnHumanDiff must remain intact');

console.log(`- Proof L [Self-Evolving Email Agent: Gen 1 -> Gen 2 -> Gen 3 -> Gen 4+ & Rich First Guess]: PASS (Score ${gen1.score.totalScore} -> ${gen2.score.totalScore} -> ${gen3.score.totalScore} -> ${gen4.score.totalScore}/100 | Odds ${gen1.replyOddsPct}% -> ${gen2.replyOddsPct}% -> ${gen3.replyOddsPct}% -> ${gen4.replyOddsPct}% | Fluff ${gen1.score.fluffCount} -> ${gen2.score.fluffCount} | Gen 5 avoid-strip=${!fbRes.nextDraft.body.toLowerCase().includes('self-reported mrr')} | NextCand Gen ${nextCandDraft.generation} score=${nextCandDraft.score.totalScore})`);

console.log('\nALL DEEP CAPABILITY PROOFS (A-L) & 40-QUESTION HARNESS CHECKS PASSED 100%.');
