import { materials, ascensions, materialBundle, materialInventory } from "./materials.mjs?v=5.2.3";
import { bootstrapIcon, explanation, progressMeter, subjectIcon } from "./ui.mjs?v=5.2.2";
import { safeText as e } from "./core.mjs";
import { bookView, chapterConcepts, studyReference } from "./book.mjs?v=5.4.4";
import { missionLink as href, missionStatus } from "./journal-view.mjs?v=5.4.2";
import { examPriority, shortDate } from "./recovery.mjs?v=5.3.0";
import { actNames, numerals, runFor, modernRunFor, visibleAct, reward, inventory, mealGoal, passMark, score, campaignItems, campaignQuestion, questionsForMission } from "./campaign.mjs?v=5.3.2";
import { displayAnswer, practiceTarget } from "./mission-practice.mjs?v=5.3.0";
import { learningBank, skillEvidence } from "./mastery.mjs?v=5.2.3";
import { studyDay, track } from "./learning.mjs?v=5.2.3";

const link = (target, label, secondary = false) => `<a class="button${secondary ? " button--secondary" : ""}" href="${target}">${e(label)}</a>`;
const button = (key, move, label) => `<button type="button" class="button" data-move="${move}" data-mission="${key}">${e(label)}</button>`;
const shared = key => `data-shared="topic-${e(key)}"`;
const dishIcon = (dish, key) => `<span class="dish-icon" data-shared="dish-${e(key)}" aria-hidden="true"><img src="./assets/genshin/foods/${dish}.png" width="64" height="64" alt="" decoding="async"></span>`;
const materialCard = (id,n,have) => {
 const a=materials[id];
 return `<div class="material-card rarity-${a.rarity??1}"><img src="./assets/genshin/${a.filename}" width="64" height="64" alt="" loading="lazy" decoding="async"><strong>${e(a.name)}</strong><small>${have===undefined ? "×"+n.toLocaleString("pt-BR") : have.toLocaleString("pt-BR")+" / "+n.toLocaleString("pt-BR")}</small></div>`;
};
const materialCards = (cost,stock) => Object.entries(cost).filter(([,n])=>n>0).map(([id,n])=>materialCard(id,n,stock===undefined?undefined:Math.max(0,stock[id]??0))).join("");
const recipes = [
  [["🍄", "Cogumelo"], ["🧀", "Queijo"], ["🌾", "Farinha"]],
  [["🍄", "Cogumelo"], ["🥛", "Leite"], ["🧂", "Sal"]],
  [["🍎", "Frutas"], ["🌾", "Farinha"], ["🧈", "Manteiga"]],
  [["🍗", "Frango"], ["🧈", "Manteiga"], ["🧅", "Cebola"]],
  [["🍐", "Pera"], ["🍇", "Uvas"], ["🍎", "Maçã"]],
  [["🌹", "Rosa"], ["🥛", "Leite"], ["🥚", "Ovo"]],
];

export function missionBoard(all, journal, featured, subjects, profile) {
  const { won } = inventory(all, journal);
  const groups = new Map();
  for (const mission of all) {
    const id = mission.subject.id;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(mission);
  }
  const unavailable = subjects.filter(subject => subject.exam && !groups.has(subject.id));
  return `<div class="event-board">
    <header class="page-heading"><div><h1>Missões</h1><p>Escolha um conteúdo para estudar.</p></div>
      <div class="board-progress"><small>${won.length} de ${all.length} concluídas</small>
      ${progressMeter("Missões concluídas", won.length, all.length)}</div></header>
    <div class="event-directory card">
      ${[...groups.values()].map(group => {
        const subject = group[0].subject;
        const priority = examPriority(subject, profile);
        return `<details class="mission-group" ${subject.id === (featured?.subject.id ?? all[0]?.subject.id) ? "open" : ""}>
        <summary><span class="subject-mark">${subjectIcon(subject.id)}</span>
        <span><strong>${e(subject.name)}</strong>${subject.exam ? `<small>Prova em ${shortDate(subject.exam.date)}${priority ? " · " + e(priority) : ""}</small>` : ""}</span>
        <small class="group-count">${group.filter(m => runFor(journal,m.key).phase===4).length} / ${group.length}</small></summary>
        <ul class="divided-list">${group.map(m => {
          const run = journal.campaign?.[m.key];
          return `<li><a class="mission-line" href="${href(m)}">
          <span><strong ${shared(m.key)}>${e(m.topic.title)}</strong><small>${run ? visibleAct(modernRunFor(journal, m.key)) + " de 3 atos concluídos" : "Começa pelo caderno"}</small></span>
          <span class="mission-state" data-state="${run?.phase === 4 ? "complete" : run ? "active" : "available"}">${e(missionStatus(run))}</span>
        </a></li>`;
        }).join("")}</ul></details>`;
      }).join("")}
      ${unavailable.length ? `<details class="mission-group unavailable"><summary>Matérias sem missão <small>${unavailable.length}</small></summary>
        <ul class="divided-list">${unavailable.map(subject => `<li><a class="mission-line" href="#estudar/${e(subject.id)}"><strong class="subject-title">${subjectIcon(subject.id)}${e(subject.name)}</strong>
          <span class="mission-state" data-state="locked">${subject.topics.length ? "Materiais disponíveis" : "Bloqueada · sem material"}</span></a></li>`).join("")}</ul>
      </details>` : ""}
    </div>
    <footer class="journal-footer"><a class="text-link" href="#estudar">${bootstrapIcon("book")} Livros e materiais</a></footer>
  </div>`;
}

function steps(m, phase) {
  return `<ol class="act-track" aria-label="Atos da missão" data-shared="act-track-${e(m.key)}">${actNames.map((name,i) =>
    `<li class="${i < phase ? "cleared" : ""}" ${i === phase ? 'aria-current="step"' : ""}>
      <b aria-hidden="true">${i < phase ? "✓" : numerals[i]}</b><span class="sr-only">Ato ${numerals[i]}${i < phase ? ", concluído" : ""}: </span><span>${name}</span></li>`).join("")}</ol>`;
}

function consultation(mission) {
  return `<details class="lesson-consult"><summary aria-label="Consultar material" title="Consultar material"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5" stroke-linecap="round"/></svg></summary>
    <div class="consult-content" tabindex="0" role="region" aria-label="Resumo de ${e(mission.topic.title)}">${studyReference(mission.subject, mission.topic)}</div></details>`;
}
const complexTypes = new Set(["multiple", "matching", "ordering"]);
const instructions = {
  single: "Selecione uma alternativa.",
  multiple: "Selecione todas as alternativas corretas.",
  matching: "Escolha a correspondência de cada item.",
  ordering: "Selecione o primeiro item, depois o segundo e assim por diante.",
  cloze: "Escreva apenas o trecho que completa a lacuna.",
  correction: "Escreva a frase corrigida.",
  boolean: "Marque verdadeiro ou falso.",
  short: "Escreva sua resposta.",
};

function orderedOptions(q) {
  const choices = [...q.options];
  const seed = [...q.id].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0, 17);
  for (let i = choices.length - 1, state = seed; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = state % (i + 1);
    [choices[i], choices[j]] = [choices[j], choices[i]];
  }
  if (Array.isArray(q.answer) && choices.length > 1 && choices.every((item, i) => item === q.answer[i])) choices.push(choices.shift());
  return choices;
}

function exerciseFields(q) {
  if (q.type === "matching" || q.type === "ordering") {
    const options = orderedOptions(q).map(option => `<option value="${e(option)}">${e(option)}</option>`).join("");
    const labels = q.type === "matching" ? q.items : q.answer.map((_, i) => "Posição " + (i + 1));
    return `<div class="exercise-pairs">${labels.map(label => `<label><span>${e(label)}</span><select name="answers" required>
      <option value="">Selecione</option>${options}</select></label>`).join("")}</div>`;
  }
  if (q.options) {
    const multiple = q.type === "multiple";
    return orderedOptions(q).map(option => `<label class="answer-option">
      <input type="${multiple ? "checkbox" : "radio"}" name="${multiple ? "answers" : "answer"}" ${multiple ? "" : "required"} value="${e(option)}">
      <span>${e(option)}</span></label>`).join("");
  }
  return `<label class="act-response">${q.numeric ? "Resposta em números" : "Sua resposta"}
    ${q.type === "correction" ? '<textarea name="answer" rows="3" maxlength="600" required></textarea>' :
    `<input name="answer" ${q.numeric ? 'inputmode="decimal"' : ""} autocomplete="off" maxlength="200" required>`}</label>`;
}

export function readMissionAnswer(form) {
  const data = new FormData(form);
  if (!complexTypes.has(form.dataset.exerciseType)) return String(data.get("answer") ?? "").trim();
  const values = data.getAll("answers").map(String);
  if (!values.length || values.some(value => !value)) return "";
  if (form.dataset.exerciseType === "ordering" && new Set(values).size !== values.length) return "";
  return JSON.stringify(values);
}

function expectedAnswer(q) {
  return displayAnswer(q, Array.isArray(q.answer) ? JSON.stringify(q.answer) : q.answer);
}

function feedbackPanel(q, answer, m) {
  return `<section class="exercise-feedback ${answer.ok ? "is-correct" : "is-incorrect"}" aria-labelledby="exercise-feedback-title">
    <h2 id="exercise-feedback-title" data-phase-focus tabindex="-1">${bootstrapIcon(answer.ok ? "check2-circle" : "info-circle")}${answer.ok ? "Resposta correta" : "Resposta incorreta"}</h2>
    ${answer.ok ? "" : `<p><strong>Resposta esperada</strong> ${e(expectedAnswer(q))}</p>`}
    ${explanation(q.solution)}
    ${answer.ok ? "" : "<p>Você vai retomar esta questão na correção da prática.</p>"}
    ${button(m.key, "feedback", "Continuar")}
  </section>`;
}

function exercise(m, run, pool, history) {
  const final = run.phase === 3;
  const pending = run.pendingFeedback;
  const q = pending ? pool.find(item => item.id === pending.id) : campaignQuestion(m, run, history);
  if (!q) return `<section class="act-paper"><h2 data-phase-focus tabindex="-1">Vamos corrigir os exercícios que você errou!</h2>
    <p>${run.queue.length} ${run.queue.length === 1 ? "questão pendente" : "questões pendentes"}</p>${button(m.key, "review-errors", "Começar a correção")}</section>`;
  const total = final ? campaignItems(m, run, true).length : practiceTarget(pool, m);
  const complete = final ? run.final.length : run.practice.length;
  const label = run.errorReview ? "Correção da prática" : !final && complete >= total && (!pending || complete > total) ? "Questão de reforço" :
    `Questão ${Math.min(total, complete + (pending ? 0 : 1))} de ${total}`;
  const body = `<p class="event-label">${e(label)}</p>
    ${progressMeter("Questões respondidas pela primeira vez", Math.min(total, complete), total)}
    <p class="eyebrow">${e(q.objective)}</p>`;
  const content = pending ? `<section class="exercise-card act-paper">${body}<h2>${e(q.prompt)}</h2>
      <p><strong>Sua resposta</strong> ${e(displayAnswer(q, pending.value))}</p>${feedbackPanel(q, pending, m)}</section>` :
    `<form class="exercise-card act-paper" id="act-answer" data-mission="${m.key}" data-exercise-type="${e(q.type)}">
      ${body}<div class="exercise-question">
        <h2 id="exercise-prompt" data-phase-focus tabindex="-1">${e(q.prompt)}</h2>
        ${final ? "" : consultation(m)}</div>
      <fieldset aria-labelledby="exercise-prompt">
        <p>${instructions[q.type]}</p>${exerciseFields(q)}</fieldset>
      <button class="button">${bootstrapIcon("check2-circle")}${final ? (complete + 1 === total ? "Entregar avaliação" : "Registrar e continuar") : "Verificar resposta"}</button>
    </form>`;
  return content;
}

function feedback(items, answers, onlyErrors) {
  return answers.map((answer,i) => {
    if (onlyErrors && answer.ok) return "";
    const q = items[i];
    if (!q) return "";
    const format = value => q.type ? displayAnswer(q, value) : value;
    return `<section class="correction"><p class="event-label">${answer.ok ? "Correta" : "Para revisar"} · Questão ${i + 1}</p>
      <h3>${e(q.prompt)}</h3><dl class="answer-comparison"><div><dt>Sua resposta</dt><dd>${e(format(answer.value))}</dd></div>
      <div><dt>Resposta esperada</dt><dd>${e(q.type ? expectedAnswer(q) : q.answer)}</dd></div></dl>
      <h4>Resolução</h4>${explanation(q.solution)}</section>`;
  }).join("");
}

function assessmentCover(m, run) {
  const prev = run.lastFinal;
  const items = campaignItems(m, run, true);
  return `<section class="act-paper"><p class="event-label">Avaliação independente</p>
    <h2 data-phase-focus tabindex="-1">${prev.length ? "Resultado · " + score(prev) + " de " + prev.length + " acertos" : "Hora de verificar o que você aprendeu"}</h2>
    <p>Responda sem consultar o caderno. Para concluir a missão, acerte pelo menos ${passMark(items.length)} de ${items.length} questões.</p>
    ${prev.length ? `<details class="solution-details"><summary>Rever os erros da avaliação</summary>${feedback(campaignItems(m, run, true, run.tries - 1), prev, true)}</details>` : ""}
    ${button(m.key,"test",prev.length ? "Tentar novamente" : "Começar avaliação")}</section>`;
}
function writtenFeedback(m, run) {
  if (!run.writing) return "";
  const { prompt, answer, rubric } = learningBank(m.key).writing;
  return `<details class="solution-details"><summary>Autoavaliar a questão discursiva</summary>
    <p>${e(prompt)}</p><h3>Sua resolução</h3><p class="written-answer">${e(run.writing)}</p>
    <h3>Resposta-modelo</h3><p>${e(answer)}</p>
    <fieldset><legend>Confira na sua resposta</legend>${rubric.map(item =>
      `<label class="answer-option"><input type="checkbox"><span>${e(item)}</span></label>`).join("")}</fieldset></details>`;
}
function prize(m, run, all, journal) {
  const loot = reward(m.rewardIndex);
  const bag = inventory(all,journal);
  const {ordered}=materialInventory(all,journal,bag);
  const bundle=materialBundle(ordered.indexOf(m.key)+1,Math.min(mealGoal, all.length));
  const next = [...all.slice(m.index+1),...all.slice(0,m.index)].find(n => runFor(journal,n.key).phase!==4);
  const evidence = skillEvidence(track(journal, m.topic), studyDay(), m.subject.exam?.date);
  return `<section class="act-paper prize"><p class="event-label" data-phase-focus tabindex="-1">Teste aprovado · ${score(run.lastFinal)} de ${run.lastFinal.length}</p>
    <div class="serving-scene">${run.fed ? "" : dishIcon(loot.dish[0],m.key)}
    <img class="dining-portrait" src="./assets/varesa.webp" alt="Varesa" width="68" height="88"></div><h2>${e(loot.dish[1])}</h2><p>Escoffier preparou este prato para a Varesa.</p>
    <p class="loot-line">${e(loot.item)}</p><div class="material-grid">${materialCards(bundle)}</div>
    <p>Ato II · ${score(run.practice.filter(item => !item.assisted))} acertos sem consulta.</p>
    <p>${e(evidence.label)}${evidence.due ? " · Próxima revisão em " + shortDate(evidence.due) : ""}</p>
    <p>Varesa diz: “Você praticou e mostrou o que aprendeu. Vamos comemorar!”</p>
    ${run.fed ? `<p class="fed-note">Varesa já comeu. Nível atual: ${inventory(all,journal).level}.</p>` : link("#cozinha","Preparar na cozinha")}
    ${next ? link(href(next),"Próxima missão",!run.fed) : link("#cozinha","Ver a cozinha",!run.fed)}
    <a class="text-link" href="#estudar/${m.subject.id}/${m.key}/relembrar">Revisar este conteúdo de memória</a>
    <details><summary>Conferir o teste</summary>${feedback(campaignItems(m,run,true,run.tries-1),run.lastFinal,false)}</details>${writtenFeedback(m,run)}
    </section>`;
}
const actHeadings = actNames;
const actDescriptions = [
  "Leia as ideias principais e os exemplos resolvidos.",
  "Resolva uma questão de cada vez. O material fica disponível para consulta.",
  "Resolva o teste sem consultar o material. A correção aparece no final.",
];
function acceptPage(m, all, journal) {
  const loot = reward(m.rewardIndex);
  const bundle=materialBundle(inventory(all,journal).won.length+1,Math.min(mealGoal, all.length));
  const concepts = chapterConcepts(m.subject, m.topic);
  return `<section class="act-paper mission-accept"><p class="event-label">${e(m.subject.name)} · Missão disponível</p><h1 ${shared(m.key)}>${e(m.topic.title)}</h1>
    ${concepts.length ? `<p>${concepts.map(e).join(" · ")}</p>` : ""}
    ${steps(m, -1)}
    ${button(m.key,"accept","Aceitar missão")}
    <details class="fold reward-details" open><summary>Recompensas da missão</summary><div class="reward-preview">
      <div>${dishIcon(loot.dish[0],m.key)}<strong>${e(loot.dish[1])}</strong></div>
      <div><span aria-hidden="true">✦</span><strong>${e(loot.item)}</strong></div>
      </div><div class="material-grid">${materialCards(bundle)}</div><p>Receba as recompensas ao acertar pelo menos dois terços do teste final.</p>
    </details></section>`;
}
function actCover(m, phase) {
  return `<header class="act-cover"><span class="act-diamond" aria-hidden="true"></span>
    <div><p class="event-label">Ato ${numerals[phase]} · ${actHeadings[phase]}</p>
    <h1 ${shared(m.key)}>${e(m.topic.title)}</h1><p>${actDescriptions[phase]}</p></div></header>`;
}

export function missionPage(m, all, journal) {
  const run = modernRunFor(journal, m.key);
  const phase = visibleAct(run);
  const reading = run.accepted && run.phase === 0;
  const body = run.phase === 4 ? prize(m, run, all, journal) :
    !run.accepted ? acceptPage(m, all, journal) :
    reading ? bookView(m.subject, m.topic, { controls: button(m.key, "read", "Praticar"), act: "Ato I · Compreender" }) :
    run.phase === 2 ? assessmentCover(m, run) : exercise(m, run, questionsForMission(m), journal.attempts?.filter(item => item.skill === m.key));
  const scene = run.accepted || run.phase === 4 ? m.key + "-" + phase : "";
  return `<div class="event-mission"${reading ? ' data-reading' : ""}${scene ? ` data-act-scene="${e(scene)}"` : ""}><div class="mission-toolbar"><a class="text-link back-link" href="#missoes">${bootstrapIcon("arrow-left")} Missões</a>
    ${scene ? `<span class="mission-state" data-state="${phase === 3 ? "complete" : "active"}">${phase === 3 ? "Concluída" : phase + " de 3 atos concluídos"}</span>` : ""}</div>
    ${scene && !reading ? `<div class="mission-progress">${steps(m, phase)}</div>
      ${phase < 3 ? actCover(m, phase) : `<header class="act-cover"><div><p class="event-label">Missão concluída</p><h1 ${shared(m.key)}>${e(m.topic.title)}</h1></div></header>`}` : ""}${body}</div>`;
}

export function kitchen(all, journal, meal) {
  const bag = inventory(all, journal);
  const { stock, next } = materialInventory(all, journal, bag);
  const complete = all.length > 0 && bag.fed === all.length;
  const line = meal ? "Que delícia! Obrigada!" : complete ? "Já provei todos os pratos!" :
    bag.stocked.length ? "O que temos de gostoso hoje?" : "Volta quando o próximo prato estiver pronto!";
  const goal = Math.min(mealGoal, all.length);
  const nextLevel = goal ? Math.min(90, 1 + Math.floor(89 * (bag.fed + 1) / goal)) : 1;

  return `<div class="event-kitchen">
    <a class="text-link back-link" href="#progresso">${bootstrapIcon("arrow-left")} Progresso</a>
    <header class="kitchen-title"><h1>Cozinha da Escoffier</h1></header>
    <div class="kitchen-layout">
      <section class="kitchen-scene${meal ? " kitchen-scene--served" : ""}" aria-labelledby="kitchen-level">
        <div class="kitchen-stage">
          <span class="kitchen-lamp" aria-hidden="true"></span>
          <img class="dining-portrait" src="./assets/genshin/varesa-balcao.webp" width="1120" height="624" alt="" decoding="async">
          <p class="kitchen-dialogue">${line}</p>
          <span class="kitchen-serve-target" aria-hidden="true"></span>
        </div>
        <div class="kitchen-counter">
          <div class="kitchen-level" data-shared="kitchen-level">
            <h2 id="kitchen-level">Varesa <span>Nível ${bag.level}</span></h2>
            <small>${bag.fed} de ${all.length} pratos servidos</small>
          </div>
          <progress value="${bag.level}" max="90" aria-label="Nível de Varesa de 1 a 90"></progress>
          <p class="kitchen-status">${meal
            ? `+${meal.gain} ${meal.gain === 1 ? "nível" : "níveis"}${meal.ascended ? " · Ascensão desbloqueada!" : ""}`
            : complete ? "Nível máximo alcançado!" : `${bag.ascensions} de 6 ascensões concluídas`}</p>
        </div>
      </section>
      <section class="kitchen-menu card card--stitched" aria-labelledby="kitchen-menu-title">
        <header class="kitchen-menu-heading">
          <img src="./assets/genshin/escoffier.png" width="56" height="56" alt="" decoding="async">
          <div><h2 id="kitchen-menu-title" tabindex="-1">Receitas desbloqueadas</h2>
          <p>${bag.stocked.length ? `O próximo prato leva Varesa ao nível ${nextLevel}.` : complete
            ? "Todos os pratos foram servidos." : "Passe no teste final de uma missão para ganhar um prato."}</p></div>
        </header>
        ${bag.stocked.length ? `<ul class="kitchen-dishes">${bag.stocked.map(m => {
          const { dish } = reward(m.rewardIndex);
          return `<li><details class="recipe-card"><summary class="kitchen-dish card">${dishIcon(dish[0], m.key)}
            <span class="kitchen-dish-name"><strong>${e(dish[1])}</strong><small>${e(m.topic.title)}</small></span>
            <span aria-hidden="true">＋</span></summary>
            <form class="kitchen-recipe" data-mission="${e(m.key)}"><fieldset><legend>Coloque os ingredientes na tigela</legend>
              ${recipes[m.rewardIndex % recipes.length].map(([icon, name]) =>
                `<label class="answer-option"><input type="checkbox" name="ingredient" value="${e(name)}" required><span><span aria-hidden="true">${icon}</span> ${e(name)}</span></label>`).join("")}
            </fieldset><button type="submit" class="button">${bootstrapIcon("basket2")} Preparar e servir</button></form>
          </details></li>`;
        }).join("")}</ul>` : complete ? "" : link("#missoes", "Ver missões")}
      </section>
    </div>
    <div class="kitchen-collection card">
      <details class="kitchen-fold"><summary>Pratos servidos</summary>
        ${bag.fed ? `<ul>${bag.won.filter(m => runFor(journal,m.key).fed).map(m =>
          `<li>${e(reward(m.rewardIndex).dish[1])} · ${e(m.topic.title)}</li>`).join("")}</ul>` :
          "<p>Os pratos aparecem aqui depois de servidos.</p>"}</details>
      <details class="kitchen-fold"><summary>Equipamento e talentos</summary><div class="gear-grid">
        ${["Artefatos", "Arma", "Talentos"].map((label, i) => `<div><h3>${label}</h3>${i === 1 ? '<img class="weapon-reward" src="./assets/genshin/varesa-weapon.webp" width="64" height="64" alt="" decoding="async">' : ""}${bag.gear[i].size ?
          [...bag.gear[i]].map(([name, n]) => `<p>${e(name)} · ${i === 2 ? "nível" : "grau"} ${n}</p>`).join("") :
          "<p>A obter nas missões.</p>"}</div>`).join("")}
      </div></details>
      <details class="kitchen-fold"><summary>Materiais de ascensão${next ? ` <small>Próxima · Nível ${next.level}</small>` : ""}</summary>
        ${next ? `<div class="material-grid">${materialCards(next.cost, stock)}</div>` : "<p>Todas as ascensões concluídas!</p>"}
        <h3>Inventário</h3><div class="material-grid">${materialCards(Object.fromEntries(Object.keys(materials)
          .filter(id => id !== "escoffier").map(id => [id, Math.max(0, stock[id] ?? 0)]))) || "<p>Os materiais aparecem após a primeira missão aprovada.</p>"}</div>
        <details><summary>Todas as fases de ascensão</summary>
          ${ascensions.map(t => `<h3>Nível ${t.level}</h3><div class="material-grid">${materialCards(t.cost)}</div>`).join("")}
        </details>
      </details>
    </div>
  </div>`;
}
