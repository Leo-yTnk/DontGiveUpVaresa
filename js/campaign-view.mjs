import { explanation, progressMeter } from "./ui.mjs?v=4.2.0";
import { safeText as e } from "./core.mjs";
import { bookView } from "./book.mjs?v=4.1.0";
import { actNames, numerals, questions, runFor, reward, inventory, passMark, score } from "./campaign.mjs?v=4.2.0";

const href = m => "#missoes/" + m.key;
const link = (target, label, secondary = false) => `<a class="event-button${secondary ? " quiet" : ""}" href="${target}">${e(label)}</a>`;
const button = (key, move, label) => `<button class="event-button" data-move="${move}" data-mission="${key}">${e(label)}</button>`;
const status = run => run.phase === 4 ? "Concluída" : "Ato " + numerals[run.phase] + " · " + actNames[run.phase];
const shared = key => `data-shared="mission-${key}"`;
const dishIcon = (icon, key) => `<span class="dish-icon" data-shared="dish-${key}" aria-hidden="true">${icon}</span>`;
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
        ${featured ? `<p class="cover-meta">${e(featured.subject.name)} · ${status(runFor(journal,featured.key))}</p>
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
          <small>${journal.campaign?.[m.key] ? status(runFor(journal,m.key)) : "Começar"}</small></a>`).join("")}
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
    <fieldset><legend>${e(q.prompt)}</legend>${q.options ? q.options.map(opt =>
      `<label class="event-option"><input type="radio" name="answer" required value="${e(opt)}"><span>${e(opt)}</span></label>`).join("") :
      '<label class="numeric-label">Sua resposta<input type="text" inputmode="decimal" autocomplete="off" maxlength="100" name="answer" required placeholder="Digite o número"></label>'}</fieldset>
    <button class="event-button">${sheet.length + 1 < items.length ? "Registrar e continuar" : final ? "Ver resultado" : "Revisar respostas"}</button>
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
  const next = [...all.slice(m.index+1),...all.slice(0,m.index)].find(n => runFor(journal,n.key).phase!==4);
  return `<section class="act-paper prize"><p class="event-label">Teste aprovado · ${score(run.lastFinal)} de ${run.lastFinal.length}</p>
    <div class="serving-scene">${run.fed ? "" : dishIcon(loot.dish[0],m.key)}
    <img class="dining-portrait" src="./assets/varesa.webp" alt="Varesa" width="68" height="88"></div><h2>${e(loot.dish[1])}</h2><p>Escoffier preparou este prato para a Varesa.</p>
    <p class="loot-line">${e(loot.item)} · 1 cristal de ascensão</p>
    ${run.fed ? `<p class="fed-note">Varesa já comeu. Nível atual: ${inventory(all,journal).level}.</p>` : button(m.key,"feed","Alimentar a Varesa")}
    ${next ? link(href(next),"Próxima missão",!run.fed) : link("#cozinha","Ver a cozinha",!run.fed)}
    <a class="event-textlink" href="#estudar/${m.subject.id}/${m.key}/relembrar">Revisar este conteúdo de memória</a>
    <details><summary>Conferir o teste</summary>${feedback(questions(m,true,run.tries-1),run.lastFinal,false)}</details>
    </section>`;
}
export function missionPage(m, all, journal) {
  const run = runFor(journal,m.key);
  const body = run.phase===0 ? bookView(m.subject,m.topic,{ sharedKey: "mission-"+m.key, controls: button(m.key,"read","Concluir leitura e praticar") }) :
    run.phase===2 ? review(m,run) : run.phase===4 ? prize(m,run,all,journal) : exercise(m,run);
  return `<div class="event-mission"><a class="event-textlink" href="#missoes">‹ Todas as missões</a>
    <header class="act-heading"><p class="event-label">${e(m.subject.name)} · ${status(run)}</p>
    ${run.phase === 0 ? `` : `<h1 ${shared(m.key)}>${e(m.topic.title)}</h1>`}</header>
    <div class="mission-progress">
      <span>${run.phase} de ${actNames.length} atos concluídos</span>
      ${progressMeter("Atos concluídos nesta missão", run.phase, actNames.length)}
      ${steps(run.phase)}</div>${body}</div>`;
}
export function kitchen(all, journal) {
  const bag = inventory(all,journal);
  return `<div class="event-kitchen"><header class="kitchen-heading"><div><p class="event-label">Escoffier</p><h1>Cozinha</h1>
    <p>Cada prato servido ajuda Varesa a chegar ao nível 90.</p></div>
    <img class="dining-portrait" src="./assets/varesa.webp" width="120" height="160" alt="Varesa"></header>
    <section class="level-strip" data-shared="kitchen-level"><h2>Varesa · nível ${bag.level}</h2>
    <progress value="${bag.level}" max="90" aria-label="Nível de Varesa até 90"></progress>
    <p>${bag.fed} de ${all.length} pratos servidos · ${bag.ascensions} de 6 ascensões</p></section>
    <section class="kitchen-section"><h2>Pratos prontos</h2>
    ${bag.stocked.length ? bag.stocked.map(m=>{const {dish}=reward(m.index);return `<div class="dish-row">${dishIcon(dish[0],m.key)}
      <span><strong>${e(dish[1])}</strong><small>${e(m.topic.title)}</small></span>${button(m.key,"feed","Servir")}</div>`}).join("") :
      `<p>${bag.fed === all.length ? "Todos os pratos foram servidos." : "Passe no teste final de uma missão para receber um prato de Escoffier."}</p>${link("#missoes","Ver missões",true)}`}</section>
    <section class="kitchen-section"><h2>Equipamento e talentos</h2><div class="gear-grid">
    ${["Artefatos","Arma","Talentos"].map((label,i)=>`<div><h3>${label}</h3>${bag.gear[i].size ?
       [...bag.gear[i]].map(([name,n])=>`<p>${e(name)} · ${i===2 ? "nível" : "grau"} ${n}</p>`).join("") :
       '<p>A obter nas missões.</p>'}</div>`).join("")}
    <div><h3>Materiais de ascensão</h3><p>${bag.crystals} cristais disponíveis. Um cristal é usado automaticamente ao passar dos níveis 20, 40, 50, 60, 70 e 80.</p></div>
    </div></section></div>`;
}
