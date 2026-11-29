import test from "node:test";
import assert from "node:assert/strict";
import { applyMove, campaignItems, campaignQuestion, missions, modernRunFor, questionsForMission, validateCampaign } from "../js/campaign.mjs";
import { missionPage } from "../js/campaign-view.mjs";
import { catalog, emptyJournal } from "../js/learning.mjs";
import { gradeExercise } from "../js/mission-practice.mjs";

const subjects = catalog();
const all = missions(subjects);
const answer = q => Array.isArray(q.answer) ? JSON.stringify(q.answer) : q.answer;

test("os 39 temas têm banco consistente e as matérias prioritárias superam 40 questões por tema", () => {
  const types = new Set();
  for (const mission of all) {
    const pool = questionsForMission(mission);
    assert.equal(new Set(pool.map(q => q.id)).size, pool.length);
    assert.equal(new Set(pool.map(q => q.prompt)).size, pool.length);
    if (["matematica", "portugues", "ingles"].includes(mission.subject.id)) assert.ok(pool.length >= 40);
    for (const q of pool) {
      assert.ok(q.objective && q.solution && q.difficulty);
      assert.equal(gradeExercise(q, answer(q)), true, q.prompt);
      assert.equal(gradeExercise(q, "resposta claramente incorreta"), false, q.prompt);
      if (q.options) assert.equal(new Set(q.options).size, q.options.length, q.prompt);
      types.add(q.type);
    }
  }
  assert.equal(types.size, 8);
});

test("prática mantém a primeira resposta, retoma o erro após recarregar e libera a avaliação", () => {
  const mission = all.find(m => m.key === "ingles-1");
  let run = modernRunFor(emptyJournal(), mission.key);
  assert.match(missionPage(mission, all, emptyJournal()), /Aceitar missão/);
  assert.ok(applyMove(run, mission, "accept"));
  assert.match(missionPage(mission, all, { ...emptyJournal(), campaign: { [mission.key]: run } }), /Ato I · Compreender/);
  assert.ok(applyMove(run, mission, "read"));
  const first = campaignQuestion(mission, run);
  applyMove(run, mission, "answer", "resposta errada");
  assert.equal(applyMove(run, mission, "answer", answer(first)), false);
  assert.match(missionPage(mission, all, { ...emptyJournal(), campaign: { [mission.key]: run } }), /Resposta incorreta/);
  applyMove(run, mission, "feedback");
  for (let next = campaignQuestion(mission, run); next; next = campaignQuestion(mission, run)) {
    assert.ok(applyMove(run, mission, "answer", answer(next)));
    assert.ok(applyMove(run, mission, "feedback"));
  }
  assert.ok(run.practice.length >= 10);
  assert.match(missionPage(mission, all, { ...emptyJournal(), campaign: { [mission.key]: run } }), /Vamos corrigir/);
  run = JSON.parse(JSON.stringify(run));
  validateCampaign({ [mission.key]: run }, subjects);
  assert.ok(applyMove(run, mission, "review-errors"));
  assert.equal(campaignQuestion(mission, run).id, first.id);
  assert.ok(applyMove(run, mission, "answer", answer(first)));
  assert.ok(applyMove(run, mission, "feedback"));
  assert.equal(run.practice[0].ok, false);
  assert.equal(run.corrections[0].ok, true);
  assert.equal(run.phase, 2);
  assert.ok(applyMove(run, mission, "test"));
  const assessment = campaignItems(mission, run, true);
  assert.ok(assessment.every(q => q.use === "assessment" && !run.practice.some(a => a.id === q.id)));
  for (const q of assessment) assert.ok(applyMove(run, mission, "answer", answer(q)));
  assert.equal(run.phase, 4);
  validateCampaign({ [mission.key]: run }, subjects);
});

test("o backup antigo preserva tentativas e um ato concluído preserva a recompensa", () => {
  const mission = all[0];
  const legacy = { phase: 1, accepted: true, practice: [], final: [], lastFinal: [], tries: 0, fed: false };
  const run = modernRunFor({ campaign: { [mission.key]: legacy } }, mission.key);
  assert.equal(run.previous, legacy);
  assert.equal(run.phase, 1);
  validateCampaign({ [mission.key]: run }, subjects);
  const finished = { ...legacy, phase: 4, fed: true };
  assert.equal(modernRunFor({ campaign: { [mission.key]: finished } }, mission.key), finished);
});

test("formatos estruturados e respostas ortográficas usam correções distintas", () => {
  assert.equal(gradeExercise({ type: "multiple", answer: ["a", "b"] }, '["b","a"]'), true);
  assert.equal(gradeExercise({ type: "multiple", answer: ["a", "b"] }, '["a","a"]'), false);
  assert.equal(gradeExercise({ type: "ordering", answer: ["a", "b"] }, '["b","a"]'), false);
  assert.equal(gradeExercise({ type: "matching", answer: ["de", "com"] }, '["de","com"]'), true);
  assert.equal(gradeExercise({ type: "cloze", answer: "à", exact: true }, "a"), false);
});
