import { materials, ascensions, materialBundle, materialInventory } from "./materials.mjs?v=4.4.0";
import { explanation, progressMeter } from "./ui.mjs?v=4.2.0";
import { safeText as e } from "./core.mjs";
import { bookView } from "./book.mjs?v=4.3.1";
import { actNames, numerals, questions, runFor, reward, inventory, passMark, score } from "./campaign.mjs?v=4.3.0";

const href = m => "#missoes/" + m.key;
const link = (target, label, secondary = false) => `<a class="event-button${secondary ? " quiet" : ""}" href="${target}">${e(label)}</a>`;
const button = (key, move, label) => `<button class="event-button" data-move="${move}" data-mission="${key}">${e(label)}</button>`;
const status = run => run.phase === 4 ? "Concluída" : "Em andamento · Ato " + numerals[run.phase] + " · " + actNames[run.phase];
const shared = key => `data-shared="mission-${key}"`;
const dishIcon = (icon, key) => `<span class="dish-icon" data-shared="dish-${key}" aria-hidden="true">${icon}</span>`;
const materialCard = (id,n,have) => {
 const a=materials[id];
 return `<div class="material-card rarity-${a.rarity??1}"><img src="./assets/genshin/${a.filename}" width="64" height="64" alt="" decoding="async"><strong>${e(a.name)}</strong><small>${have===undefined ? "×"+n.toLocaleString("pt-BR") : have.toLocaleString("pt-BR")+" / "+n.toLocaleString("pt-BR")}</small></div>`;
};
const materialCards = (cost,stock) => Object.entries(cost).filter(([,n])=>n>0).map(([id,n])=>materialCard(id,n,stock===undefined?undefined:Math.max(0,stock[id]??0))).join("");
const courseIcons = { juridico: "§", estatistica: "Σ", fiscal: "≡", matematica: "√", economia: "%" };

export function missionBoard(all, journal, preferred) {
  const bag = inventory(all, journal);
  const pending = all.filter(m => runFor(journal,m.key).phase !== 4);
  const featured = pending.find(m => journal.campaign?.[m.key]) ?? pending.find(m => m.key === preferred) ?? pending[0];
  const groups = new Map();
  for (const mission of all) {
    if (!groups.has(mission.subject.id)) groups.set(mission.subject.id, []);
    groups.get(mission.subject.id).push(mission);
  }
  return `<div class="event-board">
    <section class="event-cover">
      <div class="cover-copy"><h1>Missões</h1>
        ${featured ? `<p class="cover-meta">${e(featured.subject.name)} · ${journal.campaign?.[featured.key] ? status(runFor(journal,featured.key)) : "Disponível para aceitar"}</p>
          <h2 ${shared(featured.key)}>${e(featured.topic.title)}</h2>
          ${link(href(featured), journal.campaign?.[featured.key] ? "Continuar missão" : "Abrir missão")}` :
          `<h2>Você concluiu todas as missões!</h2>${link("#cozinha","Visitar a cozinha")}`}
      </div><img class="event-scenery" src="./assets/collective-of-plenty.webp" width="1774" height="998" alt="Varesa na paisagem de Natlan" fetchpriority="high" decoding="async">
    </section>
    <section class="event-directory"><header><h2>Escolha uma missão</h2><span>${bag.won.length} de ${all.length} concluídas</span></header>
      ${progressMeter("Missões concluídas", bag.won.length, all.length)}
      ${[...groups.values()].map(group => `<details class="mission-group" ${group[0].subject.id === (featured?.subject.id ?? all[0]?.subject.id) ? "open" : ""}>
        <summary><span class="subject-mark" aria-hidden="true">${courseIcons[group[0].subject.id]}</span>
        <strong>${e(group[0].subject.name)}</strong><small>${group.filter(m => runFor(journal,m.key).phase===4).length}/${group.length}</small></summary>
        ${group.map(m => `<a class="mission-line" href="${href(m)}"><span ${m.key === featured?.key ? "" : shared(m.key)}>${e(m.topic.title)}</span>
          <small>${journal.campaign?.[m.key] ? status(runFor(journal,m.key)) : "Disponível para aceitar"}</small></a>`).join("")}
      </details>`).join("")}
      <a class="event-textlink" href="#estudar">Consultar livros e materiais</a>
    </section>
  </div>`;
}

function steps(phase) {
  return `<ol class="act-track" aria-label="Atos da missão" data-shared="act-track">${actNames.map((name,i) =>
    `<li class="${i < phase ? "cleared" : ""}" ${i === phase ? 'aria-current="step"' : ""}>
      <b>${i < phase ? "✓" : numerals[i]}</b><span>${name}</span></li>`).join("")}</ol>`;
}
function exercise(m, run) {
  const final = run.phase === 3;
  const sheet = final ? run.final : run.practice;
  const items = questions(m,final,final ? run.tries : 0);
  const q = items[sheet.length];
  return `<form class="act-paper" id="act-answer" data-mission="${m.key}">
    <p class="event-label">${final ? "Teste final" : "Prática"} · ${sheet.length+1} de ${items.length}</p>
    ${progressMeter(final ? "Respostas registradas no teste" : "Respostas registradas na prática", sheet.length, items.length)}
    ${final ? `<p class="test-rule">Acerte ao menos ${passMark(items.length)} de ${items.length} para passar. A correção aparece no final.</p>` : ""}
    ${!final ? `<details class="lesson-consult"><summary>Consultar material</summary><div class="consult-content">${m.topic.notes.map(note=>`<p>${e(note)}</p>`).join("")}${m.topic.example ? `<h3>Exemplo</h3><p>${e(m.topic.example)}</p>` : ""}</div></details>` : ""}
    <fieldset><legend>${e(q.prompt)}</legend>${q.options ? q.options.map(opt =>
      `<label class="event-option"><input type="radio" name="answer" required value="${e(opt)}"><span>${e(opt)}</span></label>`).join("") :
      '<label class="numeric-label">Sua resposta<input type="text" inputmode="decimal" autocomplete="off" maxlength="100" name="answer" required placeholder="Digite o número"></label>'}</fieldset>
    <button class="event-button">${final ? (sheet.length + 1 < items.length ? "Registrar e continuar" : "Ver resultado") : "Verificar resposta"}</button>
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
    <h2>${hits} de ${sheet.length} acertos</h2>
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
  return `<section class="act-paper prize"><p class="event-label">Teste aprovado · ${score(run.lastFinal)} de ${run.lastFinal.length}</p>
    <div class="serving-scene">${run.fed ? "" : dishIcon(loot.dish[0],m.key)}
    <img class="dining-portrait" src="./assets/varesa.webp" alt="Varesa" width="68" height="88"></div><h2>${e(loot.dish[1])}</h2><p>Escoffier preparou este prato para a Varesa.</p>
    <p class="loot-line">${e(loot.item)}</p><div class="material-grid">${materialCards(bundle)}</div>
    ${run.fed ? `<p class="fed-note">Varesa já comeu. Nível atual: ${inventory(all,journal).level}.</p>` : button(m.key,"feed","Alimentar a Varesa")}
    ${next ? link(href(next),"Próxima missão",!run.fed) : link("#cozinha","Ver a cozinha",!run.fed)}
    <a class="event-textlink" href="#estudar/${m.subject.id}/${m.key}/relembrar">Revisar este conteúdo de memória</a>
    <details><summary>Conferir o teste</summary>${feedback(questions(m,true,run.tries-1),run.lastFinal,false)}</details>
    </section>`;
}
const actDescriptions = [
  "Leia os conceitos, as regras e os exemplos resolvidos no livro.",
  "Resolva uma questão de cada vez. Consulte o material se precisar e confira a correção imediatamente.",
  "Reveja os erros, compare as respostas e entenda a resolução antes do teste.",
  "Demonstre o que aprendeu sem consultar o material. A correção aparece ao terminar."
];
function acceptPage(m, all, journal) {
  const loot = reward(m.index);
  const bundle=materialBundle(inventory(all,journal).won.length+1,all.length);
  return `<section class="act-paper mission-accept"><img class="cover-sigil" src="./assets/sigil.svg" alt="" width="56" height="56">
    <p class="event-label">Missão disponível · ${e(m.subject.name)}</p><h1 ${shared(m.key)}>${e(m.topic.title)}</h1>
    <p>Estude este conteúdo em quatro atos: leitura, prática, revisão e teste final.</p>
    <h2>Recompensas da missão</h2><div class="reward-preview">
      <div>${dishIcon(loot.dish[0],m.key)}<strong>${e(loot.dish[1])}</strong></div>
      <div><span aria-hidden="true">✦</span><strong>${e(loot.item)}</strong></div>
      </div><p class="event-label">Materiais da próxima aprovação</p><div class="material-grid">${materialCards(bundle)}</div><p>Receba as recompensas ao acertar pelo menos dois terços do teste final.</p>
    ${button(m.key,"accept","Aceitar missão")}</section>`;
}
function actCover(m, run) {
  return `<section class="act-paper act-cover"><img class="cover-sigil" src="./assets/sigil.svg" alt="" width="56" height="56">
    <p class="event-label">Ato ${numerals[run.phase]} de IV</p><h1>${actNames[run.phase]}</h1><p class="act-topic">${e(m.topic.title)}</p>
    <p>${actDescriptions[run.phase]}</p>${button(m.key,"start","Iniciar ato")}</section>`;
}
function immediateFeedback(m,run) {
  const i=run.practice.length-1, a=run.practice[i], q=questions(m,false)[i];
  return `<section class="act-paper immediate-feedback"><p class="event-label">${a.ok ? "Resposta correta" : "Vamos revisar"} · Questão ${i+1}</p>
  <h2>${a.ok ? "Muito bem!" : "Entenda a resposta"}</h2><h3>${e(q.prompt)}</h3>
  <dl class="answer-comparison"><div><dt>Sua resposta</dt><dd>${e(a.value)}</dd></div><div><dt>Resposta esperada</dt><dd>${e(q.answer)}</dd></div></dl>
  <h3>Resolução</h3>${explanation(q.solution)}${button(m.key,"feedback",run.phase===2?"Avançar para revisão":"Próxima questão")}</section>`;
}
export function missionPage(m, all, journal) {
  const run = runFor(journal,m.key);
  const accepted = Boolean(journal.campaign?.[m.key]);
  const cover = run.phase < 4 && run.startedPhase !== run.phase;
  const body = !accepted ? acceptPage(m,all,journal) :
    run.pendingFeedback ? immediateFeedback(m,run) :
    cover ? actCover(m,run) :
    run.phase===0 ? bookView(m.subject,m.topic,{ sharedKey: "mission-"+m.key, controls: button(m.key,"read","Concluir leitura e praticar") }) :
    run.phase===2 ? review(m,run) : run.phase===4 ? prize(m,run,all,journal) : exercise(m,run);
  return `<div class="event-mission"><div class="mission-toolbar"><a class="event-textlink" href="#missoes">‹ Missões</a>
    <span class="mission-state" data-state="${run.phase===4?"complete":accepted?"active":"available"}">${accepted ? status(run) : "Aguardando aceite"}</span></div>
    ${accepted ? `<div class="mission-progress"><span>${run.phase} de ${actNames.length} atos concluídos</span>
      ${progressMeter("Atos concluídos nesta missão",run.phase,actNames.length)}${steps(run.phase)}</div>` : ""}${body}</div>`;
}
export function kitchen(all, journal) {
  const bag = inventory(all,journal);
  const {stock,next}=materialInventory(all,journal,bag);
  return `<div class="event-kitchen"><header class="kitchen-heading"><div><p class="event-label">Escoffier</p><h1>Cozinha</h1>
    <p>Cada prato servido ajuda Varesa a chegar ao nível 90.</p></div>
    <img class="chef-portrait" src="./assets/genshin/escoffier.png" width="220" height="200" alt="Escoffier" decoding="async"></header>
    <section class="level-strip" data-shared="kitchen-level"><h2>Varesa · nível ${bag.level}</h2>
    <progress value="${bag.level}" max="90" aria-label="Nível de Varesa até 90"></progress>
    <p>${bag.fed} de ${all.length} pratos servidos · ${bag.ascensions} de 6 ascensões</p><img class="dining-portrait" src="./assets/varesa.webp" width="68" height="88" alt="Varesa"></section>
    <section class="kitchen-section"><h2>Pratos prontos</h2>
    ${bag.stocked.length ? bag.stocked.map(m=>{const {dish}=reward(m.index);return `<div class="dish-row">${dishIcon(dish[0],m.key)}
      <span><strong>${e(dish[1])}</strong><small>${e(m.topic.title)}</small></span>${button(m.key,"feed","Servir")}</div>`}).join("") :
      `<p>${bag.fed === all.length ? "Todos os pratos foram servidos." : "Passe no teste final de uma missão para receber um prato de Escoffier."}</p>${link("#missoes","Ver missões",true)}`}</section>
    <section class="kitchen-section"><h2>Equipamento e talentos</h2><div class="gear-grid">
    ${["Artefatos","Arma","Talentos"].map((label,i)=>`<div><h3>${label}</h3>${bag.gear[i].size ?
       [...bag.gear[i]].map(([name,n])=>`<p>${e(name)} · ${i===2 ? "nível" : "grau"} ${n}</p>`).join("") :
       '<p>A obter nas missões.</p>'}</div>`).join("")}
    </div></section><section class="kitchen-section"><h2>Materiais de ascensão</h2>${next?`<p>Próxima ascensão · nível ${next.level}</p><div class="material-grid">${materialCards(next.cost,stock)}</div>`:"<p>Todas as ascensões concluídas!</p>"}<h3>Inventário</h3><div class="material-grid">${materialCards(Object.fromEntries(Object.keys(materials).filter(id=>id!=="escoffier").map(id=>[id,Math.max(0,stock[id]??0)])))||"<p>Os materiais aparecem após a primeira missão aprovada.</p>"}</div><details><summary>Consultar todas as fases de ascensão</summary>${ascensions.map(t=>`<h3>Nível ${t.level}</h3><div class="material-grid">${materialCards(t.cost)}</div>`).join("")}</details></section></div>`;
}
