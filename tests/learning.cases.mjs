import { test } from "node:test";
import assert from "node:assert/strict";
import { schoolEvents } from "../data/recuperacao-2026.mjs";
import {
  catalog, correct, dailyPlan, emptyJournal, examTime, exams, marksFor, preparation,
  recommend, recordAttempt, reviewItems, studyDay, upcoming,
} from "../js/learning.mjs";

const saturday = new Date("2026-11-28T13:00:00-03:00");
const nextDay = new Date("2026-11-29T13:00:00-03:00");
const subjects = catalog();
const subject = (id) => subjects.find((item) => item.id === id);
const topic = subject("juridico").topics[0];
const question = topic.questions[0];
const session = { id: "test", sid: "juridico", retries: {} };

test("recomenda pelo calendário de São Paulo e não inclui prova já iniciada", () => {
  assert.equal(studyDay(new Date("2026-11-28T01:00:00Z")), "2026-11-27");
  assert.equal(upcoming(saturday)[0].subject, "juridico");
  const exam = exams.find((exam) => exam.subject === "juridico");
  assert.notEqual(upcoming(new Date(examTime(exam).getTime() + 60000))[0].subject, "juridico");
  assert.equal(marksFor(subject("matematica")).min, 7.64);
  assert.equal(dailyPlan(emptyJournal(), subjects, null, saturday).plan[0].subject.id, "juridico");
});

test("respeita disponibilidade, alterna matérias e exclui um tópico concluído hoje", () => {
  const journal = emptyJournal();
  const before = dailyPlan(journal, subjects, null, saturday);
  assert.equal(before.plan.reduce((sum, item) => sum + item.minutes, 0), 24);
  assert.notEqual(before.plan[0].subject.id, before.plan[1].subject.id);
  journal.completed.push({ date: "2026-11-28", mode: "lesson", minutes: 8, sid: "juridico", topics: [topic.key] });
  const after = dailyPlan(journal, subjects, { prefs: { day6: 12 } }, saturday);
  assert.equal(after.plan.length, 1);
  assert.equal(after.plan[0].minutes, 4);
  assert.notEqual(after.plan[0].topic.key, topic.key);
});

test("erros pendentes ganham prioridade e novas tentativas mantêm evidência separada", () => {
  const journal = emptyJournal();
  recordAttempt(journal, question, session, false, "2026-11-28");
  assert.deepEqual(reviewItems(journal, subject("juridico")), [question]);
  assert.equal(recommend(journal, subjects, null, nextDay)[0].reason, "Erros para revisar");
  const retry = { ...session, retries: { [question.key]: true } };
  recordAttempt(journal, question, retry, true, "2026-11-29");
  assert.equal(journal.attempts.at(-1).retry, true);
  assert.deepEqual(reviewItems(journal, subject("juridico")), []);
  assert.equal(preparation(journal, subject("juridico")), "Domínio ainda sem evidência suficiente");
});

test("evidência requer respostas objetivas em dias distintos para cada tópico", () => {
  const journal = emptyJournal();
  for (const item of subject("juridico").topics) {
    for (const date of ["2026-11-28", "2026-11-28"]) recordAttempt(journal, item.questions[0], session, true, date);
  }
  assert.equal(preparation(journal, subject("juridico")), "Domínio ainda sem evidência suficiente");
  for (const item of subject("juridico").topics) recordAttempt(journal, item.questions[0], session, true, "2026-11-30");
  assert.equal(preparation(journal, subject("juridico")), "Bom desempenho recente nos tópicos praticados");
});

test("mantém questões, notas e tentativas compatíveis com o perfil legado", () => {
  const original = {
    name: "Dado de teste",
    subjects: [{ id: "a", name: "Matemática", official: 4.36, rf: 8 }],
    questions: [{ id: "q", sid: "a", topic: "Radicais", type: "Numérica", prompt: "Quanto vale a raiz?", answer: "2.5" }],
    attempts: [{ qid: "q", sid: "a", date: "2026-11-27", ok: false }],
  };
  const math = catalog(original).find(({ id }) => id === "matematica");
  const legacy = math.topics.at(-1).questions[0];
  assert.equal(correct(legacy, "2,5"), true);
  assert.equal(correct(legacy, "0x2"), false);
  assert.equal(marksFor(math, original).final, 6.18);
  assert.deepEqual(reviewItems(emptyJournal(), math, original), [legacy]);
  assert.equal(catalog({ ...original, isDemo: true }).flatMap((item) => item.topics).some((item) => item.title === "Radicais"), false);
});
test("remove Varejo do catálogo e da grade sem deslocar Português", () => {
  const profile = { subjects: [{ id: "antigo", name: "Gestão de Varejo", official: 5.75 }] };
  assert.ok(!catalog(profile, { includeAll: true }).some(subject => subject.id === "varejo"));
  assert.ok(!schoolEvents.some(event => event.subject === "varejo"));
  const portugues = schoolEvents.find(event => event.subject === "portugues" && event.type === "Prova");
  assert.equal(portugues.start, "07:50");
});
