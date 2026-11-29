import { safeText as e } from "./core.mjs";
import { actNames, inventory, numerals, runFor, score } from "./campaign.mjs?v=5.1.4";
import { marksFor, preparation, recommend, studyDay, upcoming } from "./learning.mjs?v=5.1.4";
import { formatMark, shortDate, timeLabel, recoveryReport, recoveryResults } from "./recovery.mjs?v=5.1.4";
import { bootstrapIcon, heading, progressMeter, row } from "./ui.mjs?v=5.1.2";

export const missionLink = mission => "#missoes/" + mission.key;

export function missionStatus(run) {
  if (!run) return "Disponível";
  if (run.phase === 4) return "Concluída";
  const phase = run.pendingFeedback ? 1 : run.phase;
  return "Ato " + numerals[phase] + " · " + actNames[phase];
}

export function nextMission(all, journal, subjects, profile, now = new Date()) {
  const pending = all.filter(mission => runFor(journal, mission.key).phase !== 4);
  const latest = pending.find(mission => mission.key === journal.campaignActive);
  if (latest) return latest;
  const continued = pending.find(mission => journal.campaign?.[mission.key]);
  if (continued) return continued;
  const ranked = recommend(journal, subjects, profile, now);
  return ranked.map(({ topic }) => pending.find(mission => mission.key === topic.key)).find(Boolean) ?? pending[0];
}

export function journey(all, journal, subjects, profile, now = new Date()) {
  const next = nextMission(all, journal, subjects, profile, now);
  const nextExam = upcoming(now, new Set(subjects.map(({ id }) => id)))[0];
  const subject = subjects.find(item => item.id === nextExam?.subject);
  const target = subject ? marksFor(subject, profile).min : null;
  const { won, level } = inventory(all, journal);
  const saved = next && journal.campaign?.[next.key];
  const title = next ? e(next.topic.title) : "Você concluiu a jornada";
  const targetLink = next ? missionLink(next) : "#progresso";
  const action = saved ? "Continuar estudo" : next ? "Iniciar estudo" : "Ver meu progresso";
  return `<div class="journey">
    <section class="journey-hero">
      <div class="journey-copy">
        <h1>Jornada</h1>
        <p class="eyebrow">${next ? "Próxima atividade · " + e(next.subject.name) : "Missões concluídas"}</p>
        <h2 ${next ? 'data-shared="topic-' + next.key + '"' : ""}>${title}</h2>
        ${saved ? `<p class="journey-act">${e(missionStatus(saved))}</p>` : ""}
        <a href="${targetLink}" class="button button--gold">${action}${bootstrapIcon("arrow-right")}</a>
      </div>
      <img class="journey-art" src="./assets/collective-of-plenty.webp" width="1774" height="998" alt="" fetchpriority="high" decoding="async">
    </section>
    <div class="journey-overview">
      <section class="journey-exam">
        <p class="eyebrow">Próxima prova de recuperação</p>
        ${nextExam ? `<h2>${e(nextExam.title)}</h2>
        <p><time datetime="${nextExam.date}">${shortDate(nextExam.date)}</time> · ${e(timeLabel(nextExam))}${nextExam.date === studyDay(now) ? " · Hoje" : ""}</p>
        ${target == null ? "" : `<p class="exam-target">Meta na prova <strong>${formatMark(target)}</strong></p>`}` :
        '<h2>Provas encerradas</h2><p class="muted">Consulte a grade e as metas da recuperação.</p>'}
        <a href="#cronograma" class="text-link">${bootstrapIcon("calendar3")} Abrir cronograma</a>
      </section>
      <section class="journey-status">
        <p class="eyebrow">Seu avanço</p>
        <h2>${won.length} de ${all.length} missões concluídas</h2>
        ${progressMeter("Missões concluídas", won.length, all.length)}
        <p class="muted">Varesa · nível ${level}</p>
        <a href="#progresso" class="text-link">${bootstrapIcon("graph-up")} Ver desempenho e recompensas</a>
      </section>
    </div>
    <footer class="journal-footer"><a class="text-link" href="#estudar">${bootstrapIcon("book")} Livros e materiais</a></footer>
  </div>`;
}

export function progressPage(all, journal, subjects, profile) {
  const { won, level, stocked } = inventory(all, journal);
  const practice = all.flatMap(mission => runFor(journal, mission.key).practice);
  const tests = all.flatMap(mission => {
    const run = runFor(journal, mission.key);
    const results = run.results ?? [];
    const previous = run.tries - results.length;
    return [
      ...(previous > 0 && !results.length && run.lastFinal.length ? [row(mission.topic.title,
        "Tentativa " + run.tries + " · " + score(run.lastFinal) + " de " + run.lastFinal.length + " acertos")] : []),
      ...results.map(({ correct, total, date }, i) => row(mission.topic.title,
        (date ? shortDate(date) + " · " : "") + "Tentativa " + (previous + i + 1) + " · " + correct + " de " + total + " acertos")),
    ];
  });
  return `${heading("Progresso")}
    <div class="progress-overview">
      <section><p class="eyebrow">Conclusão</p><h2>${won.length} de ${all.length} missões</h2>
        ${progressMeter("Missões concluídas", won.length, all.length)}<p class="muted">Missões com teste final aprovado.</p></section>
      <section><p class="eyebrow">Prática</p><h2>${practice.length ? score(practice) + " de " + practice.length + " acertos" : "Sem respostas ainda"}</h2>
        <p class="muted">Respostas registradas no Ato II.</p></section>
      <section><p class="eyebrow">Recompensas</p><h2>Varesa · nível ${level}</h2><p class="muted">${stocked.length ? stocked.length + (stocked.length === 1 ? " prato para servir" : " pratos para servir") : "Pratos e materiais são ganhos nos testes."}</p>
        <a href="#cozinha" class="button${stocked.length ? "" : " button--secondary"}">${bootstrapIcon("basket2")} Abrir cozinha</a></section>
    </div>
    <section class="progress-learning"><h2>Domínio por matéria</h2>
      <p class="muted">Estimativa que considera respostas objetivas em dias diferentes.</p>
      ${subjects.filter(subject => subject.topics.length).map(subject =>
        row(subject.name, preparation(journal, subject, profile), `<a class="text-link" href="#estudar/${e(subject.id)}">Revisar</a>`)).join("")}
    </section>
    <details class="fold"><summary>Histórico de testes das missões</summary>${tests.join("") || "<p>Os resultados aparecem após o primeiro teste final.</p>"}</details>
    <details class="fold"><summary>Simulados e registros anteriores</summary>${recoveryResults(subjects, profile, journal)}</details>
    <details class="fold"><summary>Boletim e metas escolares</summary>${recoveryReport(subjects, profile, journal)}</details>
    <footer class="journal-footer"><a class="text-link" href="#recuperacoes/dados">Dados neste dispositivo</a></footer>`;
}
