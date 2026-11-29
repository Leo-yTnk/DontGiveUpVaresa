import test from "node:test";
import assert from "node:assert/strict";
import { catalog, emptyJournal } from "../js/learning.mjs";
import { missions, applyMove, questions, inventory, blankRun, validateCampaign, mealGoal } from "../js/campaign.mjs";

const subjects = catalog();
const all = missions(subjects);
const answer = (run, m, q, ok = true) => {
  const value = ok ? q.answer : q.options?.find(o => o !== q.answer) ?? "-99999";
  assert.equal(applyMove(run, m, "answer", value), true);
};
test("as missões exigem os quatro atos e permitem chegar ao nível 90", () => {
  const journal = emptyJournal();
  journal.campaign = {};
  assert.equal(all.length, 39);
  for (const m of all) {
    const r = journal.campaign[m.key] = blankRun();
    assert.equal(applyMove(r,m,"feed"),false);
    assert.equal(applyMove(r,m,"test"),false);
    applyMove(r,m,"read");
    questions(m,false).forEach(q => answer(r,m,q));
    assert.equal(r.phase,2);
    applyMove(r,m,"test");
    const exam = questions(m,true);
    const prompts = [...questions(m, false), ...exam].map(q => q.prompt);
    assert.equal(new Set(prompts).size, prompts.length);
    exam.forEach((q,i)=>answer(r,m,q,i!==0));
    assert.equal(r.phase,4);
    assert.equal(applyMove(r,m,"feed"),true);
    assert.equal(applyMove(r,m,"feed"),false);
    validateCampaign(structuredClone(journal.campaign),subjects);
  }
  const bag = inventory(all,journal);
  assert.equal(bag.level,90);
  assert.equal(bag.ascensions,6);
  assert.equal(bag.crystals, all.length - bag.ascensions);
  assert.equal(bag.stocked.length,0);
  bag.gear.forEach(group=>assert.ok(group.size));
});
test("reprovação libera revisão, sem prêmio, e preserva o resultado até a nova tentativa",()=>{
  const m=all[0], r=blankRun(), journal={campaign:{[m.key]:r}};
  applyMove(r,m,"read");
  questions(m,false).forEach(q=>answer(r,m,q,false));
  applyMove(r,m,"test");
  questions(m,true).forEach((q,i)=>answer(r,m,q,i===0));
  assert.equal(r.phase,2);
  assert.equal(inventory(all,journal).won.length,0);
  validateCampaign(journal.campaign,subjects);
  applyMove(r,m,"test");
  const next=questions(m,true,1);
  answer(r,m,next[0]);
  validateCampaign(structuredClone(journal.campaign),subjects);
  next.slice(1).forEach(q=>answer(r,m,q));
  assert.equal(inventory(all,journal).stocked.length,1);
  validateCampaign(journal.campaign,subjects);
});

test("uma aprovação anterior continua válida com o banco ampliado", () => {
  const m = all[0], r = blankRun();
  r.practice = questions(m, false).slice(0, 2).map(q => ({ value: q.answer, ok: true }));
  r.lastFinal = questions(m, true).slice(0, 3).map(q => ({ value: q.answer, ok: true }));
  r.final = r.lastFinal.slice();
  r.phase = 4;
  r.tries = 1;
  r.fed = true;
  validateCampaign({[m.key]: r}, subjects);
  assert.equal(inventory(all, {campaign: {[m.key]: r}}).fed, 1);
});

test("aceite, capa de ato e feedback persistente na prática",()=>{
 const m=all[0],r=blankRun();
 assert.equal(applyMove(r,m,"accept"),true);
 assert.equal(r.startedPhase,-1);
 assert.equal(applyMove(r,m,"start"),true);
 assert.equal(r.startedPhase,0);
 assert.equal(applyMove(r,m,"read"),true);
 assert.equal(applyMove(r,m,"start"),true);
 assert.equal(r.startedPhase,1);
 for(const q of questions(m,false)){
  answer(r,m,q);
  assert.equal(r.pendingFeedback,true);
  validateCampaign({[m.key]:structuredClone(r)},subjects);
  assert.equal(applyMove(r,m,"feedback"),true);
  assert.equal(r.pendingFeedback,false);
 }
 assert.equal(r.phase,2);
 assert.equal(applyMove(r,m,"start"),true);
 assert.equal(r.startedPhase,2);
});

import {materialBundle,materialInventory,ascensions} from "../js/materials.mjs";
test("materiais seguem as seis ascensões e preservam o nível existente",()=>{
 const journal=emptyJournal();journal.campaign={};
 for(let i=0;i<all.length;i++){
  journal.campaign[all[i].key]={...blankRun(),phase:4,fed:true};
  const bag=inventory(all,journal),{stock}=materialInventory(all,journal,bag);
  assert.ok(Object.values(stock).every(n=>n>=0));
 }
 const bag=inventory(all,journal),{stock}=materialInventory(all,journal,bag);
 assert.equal(bag.level,90);
 assert.equal(stock["vajrada-gema"],0);
 const beforeNewLessons = inventory(all, { campaign: Object.fromEntries(Object.entries(journal.campaign).slice(0, mealGoal)) });
 assert.equal(beforeNewLessons.level, 90);
 const bonus = materialBundle(mealGoal + 1, mealGoal).mora;
 assert.equal(stock.mora, bonus * (all.length - Math.ceil(80 * mealGoal / 89)));
 assert.equal(ascensions.length,6);
 assert.equal(materialBundle(1,all.length)["vajrada-gema"],undefined);
});

import {bookView} from "../js/book.mjs";
import {originalBookHTML} from "../js/book-art.mjs";
test("livro usa geometria original sem reconstruir a decoração em cada render",()=>{
 const {subject,topic}=all[0],html=bookView(subject,topic,{controls:"<button>Continuar</button>"});
 assert.ok(html.includes('class="book-leaf"'));
 assert.ok(html.includes('data-book-step="1"'));
 assert.ok(!html.includes('id="capa"'));
 assert.ok(originalBookHTML.length>230000);
 for(const id of ["capa","fechos-laterais","cartao","medalhao","bloco-de-folhas","pagina-superior","ornamentos-pagina","marcador"])
   assert.ok(originalBookHTML.includes('id="'+id+'"'));
 assert.ok(originalBookHTML.includes("var(--grao)"));
 assert.ok(originalBookHTML.includes("var(--fibra)"));
});

import { missionStatus, nextMission } from "../js/journal-view.mjs";
import { studyReference } from "../js/book.mjs";

test("retoma a última missão em andamento e ignora uma missão já concluída", () => {
  const journal = emptyJournal();
  const [first, latest] = all;
  journal.campaign = { [first.key]: blankRun(), [latest.key]: blankRun() };
  journal.campaignActive = latest.key;
  assert.equal(nextMission(all, journal, subjects).key, latest.key);
  journal.campaign[latest.key].phase = 4;
  assert.equal(nextMission(all, journal, subjects).key, first.key);
});

test("começa a missão sem confirmação intermediária e bloqueia respostas duplicadas", () => {
  const mission = all[0], run = blankRun();
  assert.equal(applyMove(run, mission, "begin"), true);
  assert.equal(run.startedPhase, 0);
  assert.equal(applyMove(run, mission, "begin"), false);
  assert.equal(applyMove(run, mission, "read"), true);
  answer(run, mission, questions(mission, false)[0]);
  assert.equal(applyMove(run, mission, "answer", questions(mission, false)[1].answer), false);
  assert.match(missionStatus({ phase: 2, pendingFeedback: true }), /Ato II · Praticar/);
  assert.equal(applyMove(blankRun(), mission, "study"), true);
});

test("renderiza uma página do caderno de cada vez e mantém tabelas na consulta teórica", () => {
  const { subject, topic } = all.find(mission => mission.key === "estatistica-1");
  const book = bookView(subject, topic);
  assert.equal((book.match(/class="book-page"/g) ?? []).length, 1);
  const reference = studyReference(subject, topic);
  assert.match(reference, /<caption>[\s\S]*?Exemplo de frequência<\/span><\/caption>/);
  assert.doesNotMatch(book, /Aplicação orientada/);
  assert.doesNotMatch(reference, /Aplicação orientada/);
});
