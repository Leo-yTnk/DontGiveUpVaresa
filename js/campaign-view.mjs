import { materials, ascensions, materialBundle, materialInventory } from "./materials.mjs?v=4.4.0";
import { bootstrapIcon, explanation, progressMeter } from "./ui.mjs?v=5.1.2";
import { safeText as e } from "./core.mjs";
import { bookView, chapterConcepts, studyReference } from "./book.mjs?v=5.1.3";
import { missionLink as href, missionStatus } from "./journal-view.mjs?v=5.1.4";
import { examPriority, shortDate } from "./recovery.mjs?v=5.1.4";
import { actNames, numerals, questions, runFor, reward, inventory, passMark, score } from "./campaign.mjs?v=5.1.4";

const link = (target, label, secondary = false) => `<a class="button${secondary ? " button--secondary" : ""}" href="${target}">${e(label)}</a>`;
const button = (key, move, label) => `<button type="button" class="button" data-move="${move}" data-mission="${key}">${e(label)}</button>`;
const shared = key => `data-shared="topic-${e(key)}"`;
const dishIcon = (icon, key) => `<span class="dish-icon" data-shared="dish-${key}" aria-hidden="true">${icon}</span>`;
const materialCard = (id,n,have) => {
 const a=materials[id];
 return `<div class="material-card rarity-${a.rarity??1}"><img src="./assets/genshin/${a.filename}" width="64" height="64" alt="" loading="lazy" decoding="async"><strong>${e(a.name)}</strong><small>${have===undefined ? "×"+n.toLocaleString("pt-BR") : have.toLocaleString("pt-BR")+" / "+n.toLocaleString("pt-BR")}</small></div>`;
};
const materialCards = (cost,stock) => Object.entries(cost).filter(([,n])=>n>0).map(([id,n])=>materialCard(id,n,stock===undefined?undefined:Math.max(0,stock[id]??0))).join("");
const courseIcons = { juridico: "§", estatistica: "Σ", fiscal: "≡", matematica: "√", economia: "%" };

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
        <summary><span class="subject-mark" aria-hidden="true">${courseIcons[subject.id]}</span>
        <span><strong>${e(subject.name)}</strong>${subject.exam ? `<small>Prova em ${shortDate(subject.exam.date)}${priority ? " · " + e(priority) : ""}</small>` : ""}</span>
        <small class="group-count">${group.filter(m => runFor(journal,m.key).phase===4).length} / ${group.length}</small></summary>
        <ul>${group.map(m => {
          const run = journal.campaign?.[m.key];
          return `<li><a class="mission-line" href="${href(m)}">
          <span><strong ${shared(m.key)}>${e(m.topic.title)}</strong><small>${run ? run.phase + " de 4 atos concluídos" : "Começa pela leitura"}</small></span>
          <span class="mission-state" data-state="${run?.phase === 4 ? "complete" : run ? "active" : "available"}">${e(missionStatus(run))}</span>
        </a></li>`;
        }).join("")}</ul></details>`;
      }).join("")}
      ${unavailable.length ? `<details class="mission-group unavailable"><summary>Matérias sem missão <small>${unavailable.length}</small></summary>
        <ul>${unavailable.map(subject => `<li><a class="mission-line" href="#estudar/${e(subject.id)}"><strong>${e(subject.name)}</strong>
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
  const sheet = final ? run.final : run.practice;
  const items = questions(m,final,final ? run.tries : 0);
  const q = items[sheet.length];
  return `<form class="act-paper" id="act-answer" data-mission="${m.key}">
    <p class="event-label" data-phase-focus tabindex="-1">Questão ${sheet.length + 1} de ${items.length}</p>
    ${progressMeter(final ? "Respostas registradas no teste" : "Respostas registradas na prática", sheet.length, items.length)}
    ${final ? `<p class="test-rule">Acerte ao menos ${passMark(items.length)} de ${items.length} para passar. A correção aparece no final.</p>` : ""}
    <fieldset><legend data-shared="prompt-${e(m.key)}-${run.phase}-${sheet.length}">${e(q.prompt)}</legend>${q.options ? q.options.map(opt =>
      `<label class="answer-option"><input type="radio" name="answer" required value="${e(opt)}"><span>${e(opt)}</span></label>`).join("") :
      '<label class="numeric-label">Sua resposta<input type="text" inputmode="decimal" autocomplete="off" maxlength="100" name="answer" required placeholder="Digite o número"></label>'}</fieldset>
    ${final ? "" : consultation(m)}
    <button class="button">${bootstrapIcon(final ? "journal-check" : "check2-circle")}${final ? (sheet.length + 1 < items.length ? "Registrar e continuar" : "Ver resultado") : "Verificar resposta"}</button>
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
  const items = questions(m,retry,retry ? run.tries-1 : 0);
  const hits = score(sheet);
  return `<section class="act-paper"><p class="event-label">${retry ? "Resultado do teste" : "Revisão da prática"}</p>
    <h2 data-phase-focus tabindex="-1">${hits} de ${sheet.length} acertos</h2>
    <p>${retry ? "Você pode rever as explicações e tentar o teste de novo." : hits === sheet.length ?
      "Você acertou tudo. Quando estiver pronto, siga para o teste." : "Confira a resolução das questões que você errou antes de seguir."}</p>
    ${feedback(items,sheet,true)}
    ${hits ? `<details class="solution-details"><summary>Conferir os acertos</summary>${feedback(items,sheet,false,true)}</details>` : ""}
    ${button(m.key,"test",retry ? "Tentar o teste novamente" : "Começar o teste final")}</section>`;
}
function prize(m, run, all, journal) {
  const loot = reward(m.index);
  const bag = inventory(all,journal);
  const {ordered}=materialInventory(all,journal,bag);
  const bundle=materialBundle(ordered.indexOf(m.key)+1,all.length);
  const next = [...all.slice(m.index+1),...all.slice(0,m.index)].find(n => runFor(journal,n.key).phase!==4);
  return `<section class="act-paper prize"><p class="event-label" data-phase-focus tabindex="-1">Teste aprovado · ${score(run.lastFinal)} de ${run.lastFinal.length}</p>
    <div class="serving-scene">${run.fed ? "" : dishIcon(loot.dish[0],m.key)}
    <img class="dining-portrait" src="./assets/varesa.webp" alt="Varesa" width="68" height="88"></div><h2>${e(loot.dish[1])}</h2><p>Escoffier preparou este prato para a Varesa.</p>
    <p class="loot-line">${e(loot.item)}</p><div class="material-grid">${materialCards(bundle)}</div>
    ${run.fed ? `<p class="fed-note">Varesa já comeu. Nível atual: ${inventory(all,journal).level}.</p>` : button(m.key,"feed","Alimentar a Varesa")}
    ${next ? link(href(next),"Próxima missão",!run.fed) : link("#cozinha","Ver a cozinha",!run.fed)}
    <a class="text-link" href="#estudar/${m.subject.id}/${m.key}/relembrar">Revisar este conteúdo de memória</a>
    <details><summary>Conferir o teste</summary>${feedback(questions(m,true,run.tries-1),run.lastFinal,false)}</details>
    </section>`;
}
const actHeadings = ["Conhecimento", "Prática", "Revisão", "Provação"];
const actDescriptions = [
  "Leia as ideias principais e os exemplos resolvidos.",
  "Resolva uma questão de cada vez. O material fica disponível para consulta.",
  "Reveja suas respostas antes de avançar para o teste.",
  "Resolva o teste sem consultar o material. A correção aparece no final.",
];
function acceptPage(m, all, journal) {
  const loot = reward(m.index);
  const bundle=materialBundle(inventory(all,journal).won.length+1,all.length);
  const concepts = chapterConcepts(m.subject, m.topic);
  return `<section class="act-paper mission-accept"><p class="event-label">${e(m.subject.name)} · Missão disponível</p><h1 ${shared(m.key)}>${e(m.topic.title)}</h1>
    ${concepts.length ? `<p>${concepts.map(e).join(" · ")}</p>` : ""}
    ${steps(m, -1)}
    ${button(m.key,"begin","Aceitar e abrir o livro")}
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
  const reading = accepted && run.phase === 0;
  const phase = run.pendingFeedback ? 1 : run.phase;
  const body = !accepted ? acceptPage(m, all, journal) :
    run.pendingFeedback ? immediateFeedback(m, run) :
    reading ? bookView(m.subject, m.topic, { controls: button(m.key,"read","Praticar"), act: "Ato I · Conhecimento" }) :
    phase === 2 ? review(m, run) : phase === 4 ? prize(m, run, all, journal) : exercise(m, run);
  return `<div class="event-mission"><div class="mission-toolbar"><a class="text-link back-link" href="#missoes">${bootstrapIcon("arrow-left")} Missões</a>
    ${accepted ? `<span class="mission-state" data-state="${phase === 4 ? "complete" : "active"}">${phase === 4 ? "Concluída" : phase + " de 4 atos concluídos"}</span>` : ""}</div>
    ${accepted && !reading ? `<div class="mission-progress">${steps(m, phase)}</div>
      ${phase < 4 ? actCover(m, phase) : `<header class="act-cover"><div><p class="event-label">Missão concluída</p><h1 ${shared(m.key)}>${e(m.topic.title)}</h1></div></header>`}` : ""}${body}</div>`;
}
export function kitchen(all, journal, meal) {
  const bag = inventory(all, journal);
  const { stock, next } = materialInventory(all, journal, bag);
  const complete = all.length > 0 && bag.fed === all.length;
  const line = meal ? "Que delícia! Obrigada!" : complete ? "Já provei todos os pratos!" :
    bag.stocked.length ? "O que temos de gostoso hoje?" : "Volta quando o próximo prato estiver pronto!";
  const nextLevel = all.length ? 1 + Math.floor(89 * (bag.fed + 1) / all.length) : 1;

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
          <div><h2 id="kitchen-menu-title" tabindex="-1">Pratos prontos</h2>
          <p>${bag.stocked.length ? `O próximo prato leva Varesa ao nível ${nextLevel}.` : complete
            ? "Todos os pratos foram servidos." : "Passe no teste final de uma missão para ganhar um prato."}</p></div>
        </header>
        ${bag.stocked.length ? `<ul class="kitchen-dishes">${bag.stocked.map(m => {
          const { dish } = reward(m.index);
          return `<li class="kitchen-dish">${dishIcon(dish[0], m.key)}
            <div class="kitchen-dish-name"><strong>${e(dish[1])}</strong><small>${e(m.topic.title)}</small></div>
            <button type="button" class="button" data-move="feed" data-mission="${e(m.key)}" aria-label="Servir ${e(dish[1])}">${bootstrapIcon("basket2")} Servir</button>
          </li>`;
        }).join("")}</ul>` : complete ? "" : link("#missoes", "Ver missões")}
      </section>
    </div>
    <div class="kitchen-collection">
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
