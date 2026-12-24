#!/usr/bin/env node
/* Automated Deep-Engine & 40-Question Harness Verification Runner (Zero mocks — runs exact production modules!) */
'use strict';

const assert = require('node:assert/strict');
const TwinGraphEngine = require('./twin-graph-engine.js');
const TwinIntentEngine = require('./twin-intent-engine.js');
const TwinPlaybookEngine = require('./twin-playbook-engine.js');
const TwinLedgerHarness = require('./twin-ledger-harness.js');
const TwinReceptionPassport = require('./twin-reception-passport.js');

// Wire globals identically to browser environment
globalThis.TwinGraphEngine = TwinGraphEngine;
globalThis.TwinIntentEngine = TwinIntentEngine;
globalThis.TwinPlaybookEngine = TwinPlaybookEngine;
globalThis.TwinLedgerHarness = TwinLedgerHarness;
globalThis.TwinReceptionPassport = TwinReceptionPassport;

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

console.log('\nALL DEEP CAPABILITY PROOFS (A-J) & 40-QUESTION HARNESS CHECKS PASSED 100%.');
