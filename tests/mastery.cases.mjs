import assert from "node:assert/strict";
import test from "node:test";
import { applyMove, blankRun, campaignItems, campaignQuestion, missions, validateCampaign } from "../js/campaign.mjs";
import { kitchen, missionPage } from "../js/campaign-view.mjs";
import { catalog, dueReviews, emptyJournal, questionsForRecall } from "../js/learning.mjs";
import { learningBank, reviewSchedule, skillEvidence } from "../js/mastery.mjs";

const subjects = catalog();
const all = missions(subjects);

test("as missões retomam o diagnóstico, consolidam em outra questão e liberam uma receita após o teste", () => {
  for (const m of all) {
    const journal = emptyJournal();
    let run = blankRun();
    assert.equal(applyMove(run, m, "diagnose"), true);
    assert.equal(applyMove(run, m, "read"), false);
    assert.doesNotMatch(missionPage(m, all, { campaign: { [m.key]: run } }), /Prólogo/);
    assert.equal(applyMove(run, m, "answer", campaignQuestion(m, run).answer), true);
    run = JSON.parse(JSON.stringify(run));
    assert.equal(run.final.length, 0);
    validateCampaign({ [m.key]: run }, subjects);
    assert.equal(applyMove(run, m, "read"), true);
    const practice = campaignItems(m, run, false);
    const final = campaignItems(m, run, true);
    assert.equal(new Set([...practice, ...final].map(q => q.prompt)).size, practice.length + final.length);
    for (const q of practice) {
      assert.equal(applyMove(run, m, "answer", q.answer, true), true);
      assert.equal(applyMove(run, m, "feedback"), true);
    }
    assert.equal(run.practice.every(item => item.assisted), true);
    assert.equal(applyMove(run, m, "test"), false);
    assert.equal(applyMove(run, m, "answer", "Resposta errada"), true);
    assert.equal(campaignQuestion(m, run).key, learningBank(m.key).retention.key);
    assert.equal(applyMove(run, m, "answer", campaignQuestion(m, run).answer), true);
    assert.equal(applyMove(run, m, "test"), true);
    for (const q of final) assert.equal(applyMove(run, m, "answer", q.answer), true);
    assert.equal(run.phase, 3);
    validateCampaign({ [m.key]: run }, subjects);
    assert.match(missionPage(m, all, { campaign: { [m.key]: run } }), /Ato II · Praticar/);
    assert.equal(applyMove(run, m, "answer", "Minha resolução."), true);
    assert.equal(run.phase, 4);
    journal.campaign = { [m.key]: run };
    assert.match(kitchen(all, journal), /Preparar e servir/);
    assert.equal(applyMove(run, m, "feed"), true);
    assert.equal(applyMove(run, m, "feed"), false);
    validateCampaign(journal.campaign, subjects);
  }
});

test("agendamento respeita 1, 3, 7 e 14 dias, aproxima revisão da prova e exige evidência independente", () => {
  const item = (qid, date, stage, extra) => ({ qid, date, stage, objective: true, ok: true, difficulty: 4, ...extra });
  const hits = [item("a", "2026-11-23", "practice"), item("b", "2026-11-23", "final", { assisted: true }),
    item("c", "2026-11-23", "final")];
  assert.equal(reviewSchedule(hits), "2026-11-24");
  assert.equal(skillEvidence(hits, "2026-11-23").label, "Em consolidação");
  hits.push(item("d", "2026-11-24", "retention"));
  assert.equal(reviewSchedule(hits), "2026-11-27");
  assert.equal(reviewSchedule(hits, "2026-11-26"), "2026-11-26");
  assert.equal(skillEvidence(hits, "2026-11-24").label, "Dominado");
  hits.push(item("e", "2026-11-27", "retention"));
  assert.equal(reviewSchedule(hits), "2026-12-04");
  hits.push(item("f", "2026-12-04", "retention"));
  assert.equal(reviewSchedule(hits), "2026-12-18");
  hits.push(item("g", "2026-12-18", "retention", { ok: false }));
  assert.equal(reviewSchedule(hits), "2026-12-19");
  assert.equal(skillEvidence(hits, "2026-12-19").label, "Revisão necessária");
});

test("Jornada encontra uma revisão vencida e oferece uma questão equivalente à última", () => {
  const m = all[0];
  const bank = learningBank(m.key);
  const journal = emptyJournal();
  journal.attempts = [{ qid: bank.review.key, skill: m.key, stage: "consolidation", objective: true, ok: true, date: "2026-11-26" }];
  assert.equal(dueReviews(journal, subjects, null, new Date("2026-11-29T16:00:00Z"))[0].topic.key, m.key);
  assert.equal(questionsForRecall(journal, m.topic)[0].key, bank.retention.key);
});
