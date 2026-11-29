import { safeText as e } from "./core.mjs";
import { actNames, inventory, numerals, runFor, visibleAct, score, questionsForMission } from "./campaign.mjs?v=5.3.2";
import { dailyPlan, dueReviews, marksFor, preparation, recommend, studyDay, track, upcoming } from "./learning.mjs?v=5.2.3";
import { skillEvidence } from "./mastery.mjs?v=5.2.3";
import { formatMark, shortDate, timeLabel, recoveryReport, recoveryResults, recoverySchedule } from "./recovery.mjs?v=5.3.0";
import { bootstrapIcon, heading, progressMeter, row, subjectIcon } from "./ui.mjs?v=5.2.2";

export const missionLink = mission => "#missoes/" + mission.key;

export function missionStatus(run) {
  if (!run) return "Disponível";
  if (run.phase === 4) return "Concluída";
  const phase = run.pendingFeedback ? 1 : visibleAct(run);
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

function todayActivities(all, journal, subjects, profile, now) {
  const { budget, done, spent } = dailyPlan({ ...journal, studyMinutes: journal.studyMinutes ?? 15 }, subjects, profile, now);
  const missionByTopic = new Map(all.map(mission => [mission.key, mission]));
  const topics = new Map(subjects.flatMap(subject => subject.topics.map(topic => [topic.key, { subject, topic }])));
  const due = dueReviews(journal, subjects, profile, now);
  const practiceDone = done.flatMap(session => session.topics.map(key => ({
    ...topics.get(key), minutes: Math.max(1, Math.round(session.minutes / session.topics.length)), completed: true,
  }))).filter(item => item.topic);
  const examRanks = new Map(upcoming(now, new Set(subjects.map(subject => subject.id))).map((exam, index) => [exam.subject, index]));
  const candidates = new Map();
  for (const activity of recommend(journal, subjects, profile, now)) {
    const key = activity.topic.key;
    if (!candidates.has(key) && (activity.recall || runFor(journal, key).phase !== 4)) {
      candidates.set(key, { ...activity, minutes: 8 });
    }
  }
  for (const activity of due) {
    candidates.set(activity.topic.key, { ...candidates.get(activity.topic.key), ...activity, minutes: 6, recall: true });
  }
  const ranked = [...candidates.values()].sort((left, right) =>
    (examRanks.get(left.subject.id) ?? Infinity) - (examRanks.get(right.subject.id) ?? Infinity) ||
    Number(Boolean(right.recall)) - Number(Boolean(left.recall)) ||
    (right.score ?? 0) - (left.score ?? 0));
  let remaining = Math.max(0, budget - spent);
  const selected = [];
  for (const item of ranked) {
    if (item.minutes > remaining) continue;
    remaining -= item.minutes;
    selected.push(item);
  }
  const items = [...selected, ...practiceDone].map(item => {
    const mission = missionByTopic.get(item.topic.key);
    const base = `#estudar/${e(item.subject.id)}/${e(item.topic.key)}`;
    return { ...item, link: item.recall ? base + "/relembrar" : mission ? missionLink(mission) : base + "/livro" };
  });
  return { budget, items };
}

function todayCard(item) {
  return `<li><a class="today-card card card--stitched" href="${item.link}">
    <span class="today-card-top"><span class="today-card-icon">${subjectIcon(item.subject.id)}</span>
      <span class="today-card-meta">${item.completed ? `<span aria-label="Concluída">${bootstrapIcon("check2-circle")}</span>` : ""}
        <small>${item.minutes} min</small></span></span>
    <strong>${item.recall ? "Revisar · " : ""}${e(item.subject.name)}</strong>
    <span class="today-card-topic">${e(item.topic.title)}</span>
  </a></li>`;
}

export function journey(all, journal, subjects, profile, now = new Date(), scheduleMode = "provas") {
  const next = nextMission(all, journal, subjects, profile, now);
  const reviews = dueReviews(journal, subjects, profile, now);
  const { budget, items } = todayActivities(all, journal, subjects, profile, now);
  const due = reviews[0];
  const recallHref = item => `#estudar/${e(item.subject.id)}/${e(item.topic.key)}/relembrar`;
  const nextExam = upcoming(now, new Set(subjects.map(({ id }) => id)))[0];
  const subject = subjects.find(item => item.id === nextExam?.subject);
  const target = subject ? marksFor(subject, profile).min : null;
  const { won, level } = inventory(all, journal);
  const saved = next && journal.campaign?.[next.key];
  const title = due ? e(due.topic.title) : next ? e(next.topic.title) : "Você concluiu a jornada";
  const targetLink = due ? recallHref(due) : next ? missionLink(next) : "#progresso";
  const action = due ? "Revisar de memória" : saved ? "Continuar estudo" : next ? "Iniciar estudo" : "Ver meu progresso";
  return `<div class="journey">
    <section class="journey-hero">
      <div class="journey-copy">
        <h1>Jornada</h1>
        <p class="eyebrow">${due ? "Revisão pendente · " + e(due.subject.name) : next ? "Próxima atividade · " + e(next.subject.name) : "Missões concluídas"}</p>
        <h2 ${next && !due ? 'data-shared="topic-' + next.key + '"' : ""}>${title}</h2>
        ${saved && !due ? `<p class="journey-act">${e(missionStatus(saved))}</p>` : ""}
        <a href="${targetLink}" class="button button--gold">${action}${bootstrapIcon("arrow-right")}</a>
      </div>
      <img class="journey-art" src="./assets/collective-of-plenty.webp" width="1774" height="998" alt="" fetchpriority="high" decoding="async">
    </section>
    <section class="journey-plan"><header class="journey-plan-heading"><h2>Sessão de hoje</h2>
      <div class="journey-duration"><label for="study-duration">Tempo disponível</label>
      <select id="study-duration">${[15, 30, 45, 60].map(minutes => `<option value="${minutes}" ${minutes === budget ? "selected" : ""}>${minutes} min</option>`).join("")}</select></div></header>
      ${items.length ? `<ol class="today-cards">${items.map(todayCard).join("")}</ol>` :
        "<p>Sem atividades para o tempo disponível. Você pode continuar uma missão ou consultar o livro.</p>"}
    </section>
    <div class="journey-overview">
      <section class="journey-exam card">
        <p class="eyebrow">Próxima prova de recuperação</p>
        ${nextExam ? `<h2>${e(nextExam.title)}</h2>
        <p><time datetime="${nextExam.date}">${shortDate(nextExam.date)}</time> · ${e(timeLabel(nextExam))}${nextExam.date === studyDay(now) ? " · Hoje" : ""}</p>
        ${target == null ? "" : `<p class="exam-target">Meta na prova <strong>${formatMark(target)}</strong></p>`}` :
        '<h2>Provas encerradas</h2><p class="muted">Consulte a grade e as metas da recuperação.</p>'}
        <a href="#jornada/provas" class="text-link">${bootstrapIcon("calendar3")} Cronograma da recuperação</a>
      </section>
      <section class="journey-status card">
        <p class="eyebrow">Seu avanço</p>
        <h2>${won.length} de ${all.length} missões concluídas</h2>
        ${progressMeter("Missões concluídas", won.length, all.length)}
        <p class="muted">Varesa · nível ${level}</p>
        <div class="journey-shortcuts">
          <a href="#progresso" class="text-link">${bootstrapIcon("graph-up")} Ver desempenho</a>
          <a href="#cozinha" class="text-link">${bootstrapIcon("basket2")} Cozinha</a>
        </div>
      </section>
    </div>
    <section id="cronograma" class="journey-schedule" aria-labelledby="journey-schedule-title">
      <h2 id="journey-schedule-title" tabindex="-1">Cronograma da recuperação</h2>
      ${recoverySchedule(scheduleMode, subjects, profile, journal, {
        now, links: { tests: "#jornada/provas", full: "#jornada/grade" }, showNext: false,
      })}
    </section>
    <footer class="journal-footer"><a class="text-link" href="#estudar">${bootstrapIcon("book")} Livros e materiais</a></footer>
  </div>`;
}

export function progressPage(all, journal, subjects, profile) {
  const { won, level, stocked } = inventory(all, journal);
  const practice = all.flatMap(mission => [...(runFor(journal, mission.key).previous?.practice ?? []), ...runFor(journal, mission.key).practice]);
  const tests = all.flatMap(mission => {
    const run = runFor(journal, mission.key);
    const lastFinal = run.lastFinal.length ? run.lastFinal : run.previous?.lastFinal ?? [];
    const results = run.results ?? [];
    const previous = run.tries - results.length;
    return [
      ...(previous > 0 && !results.length && lastFinal.length ? [row(mission.topic.title,
        "Tentativa " + run.tries + " · " + score(lastFinal) + " de " + lastFinal.length + " acertos")] : []),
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
    <details class="fold"><summary>Caderno de erros e revisões</summary>
      ${subjects.flatMap(subject => subject.topics.map(topic => {
        const attempts = track(journal, topic, profile).filter(item => item.stage !== "diagnostic");
        if (!attempts.length) return "";
        const evidence = skillEvidence(attempts, studyDay(), subject.exam?.date);
        const errors = new Map();
        for (const item of attempts.filter(item => item.ok === false)) errors.set(item.qid, (errors.get(item.qid) ?? 0) + 1);
        return `<details class="fold"><summary>${e(subject.name)} · ${e(topic.title)} — ${e(evidence.label)}</summary>
          <p>${evidence.correct} de ${evidence.independent} acertos independentes${evidence.due ? " · Revisão em " + shortDate(evidence.due) : ""}</p>
          ${errors.size ? `<ul>${[...errors].map(([qid, count]) => {
            const mission = all.find(item => item.key === topic.key);
            const q = topic.questions.find(item => item.key === qid) ?? (mission && questionsForMission(mission).find(item => item.id === qid));
            const label = q?.prompt ?? qid.slice(qid.indexOf("-", topic.key.length + 1) + 1);
            return `<li>${e(label)} · ${count} ${count === 1 ? "erro" : "erros"}${q?.solution ? `<p>${e(q.solution)}</p>` : ""}</li>`;
          }).join("")}</ul>` : "<p>Sem erros registrados.</p>"}
          <a class="text-link" href="#estudar/${e(subject.id)}/${e(topic.key)}/relembrar">Resolver questão equivalente</a>
        </details>`;
      })).join("") || "<p>As tentativas aparecem aqui depois do estudo.</p>"}
    </details>
    <details class="fold"><summary>Histórico de testes das missões</summary>${tests.join("") || "<p>Os resultados aparecem após o primeiro teste final.</p>"}</details>
    <details class="fold"><summary>Simulados e registros anteriores</summary>${recoveryResults(subjects, profile, journal)}</details>
    <details class="fold"><summary>Boletim e metas escolares</summary>${recoveryReport(subjects, profile, journal)}</details>
    <footer class="journal-footer"><a class="text-link" href="#recuperacoes/dados">Dados neste dispositivo</a></footer>`;
}
