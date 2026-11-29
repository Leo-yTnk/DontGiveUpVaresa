import { materials, ascensions, materialBundle, materialInventory } from "./materials.mjs?v=5.2.3";
import { bootstrapIcon, explanation, progressMeter, subjectIcon } from "./ui.mjs?v=5.2.2";
import { safeText as e } from "./core.mjs";
import { bookView, chapterConcepts, studyReference } from "./book.mjs?v=5.3.0-draft.1";
import { missionLink as href, missionStatus } from "./journal-view.mjs?v=5.3.0-draft.1";
import { examPriority, shortDate } from "./recovery.mjs?v=5.3.0-draft.1";
import { actNames, numerals, questions, runFor, reward, inventory, mealGoal, passMark, score, campaignItems, campaignQuestion } from "./campaign.mjs?v=5.2.3";
import { hintLevels, learningBank, skillEvidence } from "./mastery.mjs?v=5.2.3";
import { studyDay, track } from "./learning.mjs?v=5.2.3";

const link = (target, label, secondary = false) => `<a class="button${secondary ? " button--secondary" : ""}" href="${target}">${e(label)}</a>`;
const button = (key, move, label) => `<button type="button" class="button" data-move="${move}" data-mission="${key}">${e(label)}</button>`;
const shared = key => `data-shared="topic-${e(key)}"`;
const dishIcon = (icon, key) => `<span class="dish-icon" data-shared="dish-${key}" aria-hidden="true">${icon}</span>`;
const materialCard = (id,n,have) => {
 const a=materials[id];
 return `<div class="material-card rarity-${a.rarity??1}"><img src="./assets/genshin/${a.filename}" width="64" height="64" alt="" loading="lazy" decoding="async"><strong>${e(a.name)}</strong><small>${have===undefined ? "×"+n.toLocaleString("pt-BR") : have.toLocaleString("pt-BR")+" / "+n.toLocaleString("pt-BR")}</small></div>`;
};
const materialCards = (cost,stock) => Object.entries(cost).filter(([,n])=>n>0).map(([id,n])=>materialCard(id,n,stock===undefined?undefined:Math.max(0,stock[id]??0))).join("");
const recipes = [
  [["🥕", "Cenoura"], ["🥔", "Batata"], ["🥣", "Massa"]],
  [["🎃", "Abóbora"], ["🧅", "Cebola"], ["🌿", "Ervas"]],
  [["🍓", "Frutas"], ["🌾", "Farinha"], ["🥛", "Leite"]],
  [["🍚", "Arroz"], ["🧅", "Cebola"], ["🌿", "Especiarias"]],
  [["🥬", "Folhas"], ["🍅", "Tomate"], ["🥕", "Cenoura"]],
  [["🥛", "Leite"], ["🥚", "Ovo"], ["🌿", "Baunilha"]],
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
    <div class="event-directory">
      ${[...groups.values()].map(group => {
        const subject = group[0].subject;
        const priority = examPriority(subject, profile);
        return `<details class="mission-group" ${subject.id === (featured?.subject.id ?? all[0]?.subject.id) ? "open" : ""}>
        <summary><span class="subject-mark">${subjectIcon(subject.id)}</span>
        <span><strong>${e(subject.name)}</strong>${subject.exam ? `<small>Prova em ${shortDate(subject.exam.date)}${priority ? " · " + e(priority) : ""}</small>` : ""}</span>
        <small class="group-count">${group.filter(m => runFor(journal,m.key).phase===4).length} / ${group.length}</small></summary>
        <ul>${group.map(m => {
          const run = journal.campaign?.[m.key];
          return `<li><a class="mission-line" href="${href(m)}">
          <span><strong ${shared(m.key)}>${e(m.topic.title)}</strong><small>${run ? run.phase + " de 4 atos concluídos" : "Começa pelo diagnóstico"}</small></span>
          <span class="mission-state" data-state="${run?.phase === 4 ? "complete" : run ? "active" : "available"}">${e(missionStatus(run))}</span>
        </a></li>`;
        }).join("")}</ul></details>`;
      }).join("")}
      ${unavailable.length ? `<details class="mission-group unavailable"><summary>Matérias sem missão <small>${unavailable.length}</small></summary>
        <ul>${unavailable.map(subject => `<li><a class="mission-line" href="#estudar/${e(subject.id)}"><strong class="subject-title">${subjectIcon(subject.id)}${e(subject.name)}</strong>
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

function consultation(mission, open = false) {
  return `<details class="lesson-consult"${open ? " open" : ""}><summary>${open ? "Conceitos para revisar" : "Consultar material"}</summary>
    <div class="consult-content" tabindex="0" role="region" aria-label="Resumo de ${e(mission.topic.title)}">${studyReference(mission.subject, mission.topic)}</div></details>`;
}
function exercise(m, run) {
  const final = run.phase === 3;
  const diagnostic = run.phase === 0;
  const consolidate = run.phase === 2;
  const sheet = final ? run.final : consolidate ? run.consolidation : run.practice;
  const q = campaignQuestion(m, run);
  const items = final || run.phase === 1 ? campaignItems(m, run, final) : [];
  const total = items.length + (final && run.flow ? 1 : 0);
  const label = diagnostic ? "Prólogo · Diagnóstico" : consolidate ? "Questão de consolidação" : `Questão ${sheet.length + 1} de ${total}`;
  return `<form class="act-paper" id="act-answer" data-mission="${m.key}">
    <p class="event-label" data-phase-focus tabindex="-1">${label}</p>
    ${total ? progressMeter("Respostas registradas", sheet.length, total) : ""}
    ${diagnostic ? "<p>Responda de memória. Essa questão orienta a leitura e vale apenas como diagnóstico.</p>" : ""}
    ${final ? `<p class="test-rule">Acerte ao menos ${passMark(items.length)} de ${items.length} questões objetivas para passar. ${run.flow ? "A questão escrita tem uma rubrica para autoavaliação." : ""} A correção aparece após a entrega.</p>` : ""}
    ${consolidate && sheet.length ? feedback([learningBank(m.key).review], sheet, false) : ""}
    <fieldset><legend data-shared="prompt-${e(m.key)}-${run.phase}-${sheet.length}">${e(q.prompt)}</legend>${q.options ? q.options.map(opt =>
      `<label class="answer-option"><input type="radio" name="answer" required value="${e(opt)}"><span>${e(opt)}</span></label>`).join("") :
      q.rubric ? '<label class="act-response">Sua resolução<textarea name="answer" required rows="5" maxlength="1600"></textarea></label>' :
      `<label class="act-response">${q.numeric ? "Sua resposta em números" : "Sua resposta em poucas palavras"}<input type="text" ${q.numeric ? 'inputmode="decimal"' : ""} autocomplete="off" maxlength="100" name="answer" required></label>`}</fieldset>
    ${run.phase === 1 ? consultation(m) + (run.flow ? hintLevels(q, m.topic).map((hint, i) =>
      `<details class="lesson-hint"><summary>Dica ${i + 1}</summary><p>${e(hint)}</p></details>`).join("") : "") : ""}
    <button class="button">${bootstrapIcon(final ? "journal-check" : "check2-circle")}${final ? (sheet.length + 1 < total ? "Registrar e continuar" : "Entregar e ver resultado") : "Verificar resposta"}</button>
  </form>`;
}
function feedback(items, answers, onlyErrors, onlyCorrect = false) {
  return answers.map((a,i) => {
    if ((onlyErrors && a.ok) || (onlyCorrect && !a.ok)) return "";
    const q = items[i];
    return `<section class="correction"><p class="event-label">${a.ok ? "Correta" : "Para revisar"} · Questão ${i + 1}</p>
    <h3>${e(q.prompt)}</h3><dl class="answer-comparison"><div><dt>Sua resposta</dt><dd>${e(a.value)}</dd></div>
    <div><dt>Resposta esperada</dt><dd>${e(q.answer)}</dd></div></dl>
    <h4>Resolução</h4>${explanation(q.solution)}</section>`;
  }).join("");
}
function review(m, run) {
  const retry = run.tries > 0;
  const sheet = retry ? run.lastFinal : run.practice;
  const items = campaignItems(m,run,retry,retry ? run.tries-1 : 0);
  const hits = score(sheet);
  const bank = learningBank(m.key);
  const reviewDone = run.consolidation?.some(item => item.ok);
  return `<section class="act-paper"><p class="event-label">${retry ? "Resultado do teste" : "Revisão da prática"}</p>
    <h2 data-phase-focus tabindex="-1">${hits} de ${sheet.length} acertos</h2>
    <p>${retry ? "Você pode rever as explicações e tentar o teste de novo." : hits === sheet.length ?
      "Você acertou tudo. Quando estiver pronto, siga para o teste." : "Confira a resolução das questões que você errou antes de seguir."}</p>
    ${feedback(items,sheet,true)}
    ${hits ? `<details class="solution-details"><summary>Conferir os acertos</summary>${feedback(items,sheet,false,true)}</details>` : ""}
    ${run.flow ? writtenFeedback(m, run) + feedback([bank.review, bank.retention], run.consolidation, false) : ""}
    ${run.resultPending ? button(m.key, "review-failure", "Consolidar antes de tentar novamente") : run.flow && !reviewDone
      ? button(m.key,"retry-consolidation","Refazer a verificação de consolidação")
      : button(m.key,"test",retry ? "Tentar o teste novamente" : "Começar o teste final")}</section>`;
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
    ${run.diagnostic ? `<p>Diagnóstico ${run.diagnostic.ok ? "correto" : "com ponto a reforçar"} · Ato II: ${score(run.practice.filter(item => !item.assisted))} acertos sem ajuda.</p>` : ""}
    <p>${e(evidence.label)}${evidence.due ? " · Próxima revisão em " + shortDate(evidence.due) : ""}</p>
    <p>Varesa diz: “Você praticou e mostrou o que aprendeu. Vamos comemorar!”</p>
    ${run.fed ? `<p class="fed-note">Varesa já comeu. Nível atual: ${inventory(all,journal).level}.</p>` : link("#cozinha","Preparar na cozinha")}
    ${next ? link(href(next),"Próxima missão",!run.fed) : link("#cozinha","Ver a cozinha",!run.fed)}
    <a class="text-link" href="#estudar/${m.subject.id}/${m.key}/relembrar">Revisar este conteúdo de memória</a>
    <details><summary>Conferir o teste</summary>${feedback(campaignItems(m,run,true,run.tries-1),run.lastFinal,false)}</details>${writtenFeedback(m,run)}
    </section>`;
}
const actHeadings = ["Compreender", "Aplicar", "Consolidar", "Demonstrar"];
const actDescriptions = [
  "Leia as ideias principais e os exemplos resolvidos.",
  "Resolva uma questão de cada vez. O material fica disponível para consulta.",
  "Reveja suas respostas antes de avançar para o teste.",
  "Resolva o teste sem consultar o material. A correção aparece no final.",
];
function acceptPage(m, all, journal) {
  const loot = reward(m.rewardIndex);
  const bundle=materialBundle(inventory(all,journal).won.length+1,Math.min(mealGoal, all.length));
  const concepts = chapterConcepts(m.subject, m.topic);
  return `<section class="act-paper mission-accept"><p class="event-label">${e(m.subject.name)} · Missão disponível</p><h1 ${shared(m.key)}>${e(m.topic.title)}</h1>
    ${concepts.length ? `<p>${concepts.map(e).join(" · ")}</p>` : ""}
    ${steps(m, -1)}
    ${button(m.key,"diagnose","Aceitar e iniciar diagnóstico")}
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

function immediateFeedback(m,run) {
  const i=run.practice.length-1, a=run.practice[i], q=questions(m,false)[i];
  return `<section class="act-paper immediate-feedback"><p class="event-label">${a.ok ? "Resposta correta" : "Vamos revisar"} · Questão ${i+1}</p>
  <h2 data-phase-focus tabindex="-1">${a.ok ? "Muito bem!" : "Entenda a resposta"}</h2><h3 data-shared="prompt-${e(m.key)}-1-${i}">${e(q.prompt)}</h3>
  <dl class="answer-comparison"><div><dt>Sua resposta</dt><dd>${e(a.value)}</dd></div><div><dt>Resposta esperada</dt><dd>${e(q.answer)}</dd></div></dl>
  <h3>Resolução</h3>${explanation(q.solution)}${a.ok ? "" : consultation(m, true)}${button(m.key,"feedback",run.phase===2?"Avançar para revisão":"Próxima questão")}</section>`;
}
export function missionPage(m, all, journal) {
  const run = runFor(journal,m.key);
  const accepted = Boolean(journal.campaign?.[m.key]);
  const diagnostic = run.flow && run.phase === 0 && !run.diagnostic;
  const reading = accepted && run.phase === 0 && !diagnostic;
  const phase = run.pendingFeedback ? 1 : run.phase;
  const body = !accepted ? acceptPage(m, all, journal) :
    run.pendingFeedback ? immediateFeedback(m, run) :
    reading ? bookView(m.subject, m.topic, {
      controls: button(m.key,"read","Praticar"), act: "Ato I · Compreender",
      lead: run.diagnostic ? `<details class="diagnostic-feedback"${run.diagnostic.ok ? "" : " open"}><summary>${run.diagnostic.ok ? "Pré-requisito demonstrado" : "Ponto de partida para a leitura"}</summary>${feedback([learningBank(m.key).diagnostic], [run.diagnostic], false)}</details>` : "",
    }) :
    phase === 2 && (!run.flow || run.resultPending || run.consolidation.some(item => item.ok) || run.consolidation.length === 2) ? review(m, run) :
    phase === 4 ? prize(m, run, all, journal) : exercise(m, run);
  const scene = accepted ? m.key + "-" + (diagnostic ? "diagnostic" : phase) : "";
  return `<div class="event-mission"${scene ? ` data-act-scene="${e(scene)}"` : ""}><div class="mission-toolbar"><a class="text-link back-link" href="#missoes">${bootstrapIcon("arrow-left")} Missões</a>
    ${accepted ? `<span class="mission-state" data-state="${phase === 4 ? "complete" : "active"}">${phase === 4 ? "Concluída" : phase + " de 4 atos concluídos"}</span>` : ""}</div>
    ${accepted && !reading ? `<div class="mission-progress">${steps(m, phase)}</div>
      ${diagnostic ? `<header class="act-cover"><h1 ${shared(m.key)}>${e(m.topic.title)}</h1></header>` : phase < 4 ? actCover(m, phase) : `<header class="act-cover"><div><p class="event-label">Missão concluída</p><h1 ${shared(m.key)}>${e(m.topic.title)}</h1></div></header>`}` : ""}${body}</div>`;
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
      <section class="kitchen-menu" aria-labelledby="kitchen-menu-title">
        <header class="kitchen-menu-heading">
          <img src="./assets/genshin/escoffier.png" width="56" height="56" alt="" decoding="async">
          <div><h2 id="kitchen-menu-title" tabindex="-1">Receitas desbloqueadas</h2>
          <p>${bag.stocked.length ? `O próximo prato leva Varesa ao nível ${nextLevel}.` : complete
            ? "Todos os pratos foram servidos." : "Passe no teste final de uma missão para ganhar um prato."}</p></div>
        </header>
        ${bag.stocked.length ? `<ul class="kitchen-dishes">${bag.stocked.map(m => {
          const { dish } = reward(m.rewardIndex);
          return `<li><details class="recipe-card"><summary class="kitchen-dish">${dishIcon(dish[0], m.key)}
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
    <div class="kitchen-collection">
      <details class="kitchen-fold"><summary>Pratos servidos</summary>
        ${bag.fed ? `<ul>${bag.won.filter(m => runFor(journal,m.key).fed).map(m =>
          `<li>${e(reward(m.rewardIndex).dish[1])} · ${e(m.topic.title)}</li>`).join("")}</ul>` :
          "<p>Os pratos aparecem aqui depois de servidos.</p>"}</details>
      <details class="kitchen-fold"><summary>Equipamento e talentos</summary><div class="gear-grid">
        ${["Artefatos", "Arma", "Talentos"].map((label, i) => `<div><h3>${label}</h3>${bag.gear[i].size ?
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

