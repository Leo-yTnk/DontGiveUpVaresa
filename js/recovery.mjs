import { breaks, isRemovedSubject, schoolDays } from "../data/recuperacao-2026.mjs?v=5.2.2";
import { safeText as e } from "./core.mjs";
import { examTime, marks, marksFor, preparation, studyDay, upcoming } from "./learning.mjs?v=5.2.3";
import { heading, row, subjectIcon } from "./ui.mjs?v=5.2.2";

export const shortDate = (date) => date.slice(5).split("-").reverse().join("/");
export const fullDate = (date) => new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" })
  .format(new Date(date + "T12:00:00"));
export const timeLabel = ({ start, end }) => start + "–" + end;
export const formatMark = (number) => number == null ? "—" :
  new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(number);

export function examPriority(subject, profile, now = new Date()) {
  if (!subject.exam || examTime(subject.exam) < now) return "";
  const days = (Date.parse(subject.exam.date) - Date.parse(studyDay(now))) / 864e5;
  return days <= 2 || (marksFor(subject, profile).min ?? 0) >= 7 ? "Prioridade alta" : "Recuperação";
}

export function recoverySchedule(mode, subjects, profile, journal, { legacy = false, now = new Date(), links, showNext = true } = {}) {
  const onlyExams = mode === "provas";
  const today = studyDay(now);
  const bySubject = new Map(subjects.map(subject => [subject.id, subject]));
  const next = upcoming(now, bySubject)[0];
  const days = schoolDays.map(({ date, entries }) => {
    const items = onlyExams ? entries.filter(item => item.type === "Prova" && bySubject.has(item.subject)) :
      [...entries, ...breaks.filter(({ start }) => entries.some(entry => entry.start > start))]
        .sort((a, b) => a.start.localeCompare(b.start));
    if (!items.length) return "";
    const rows = items.map(item => {
      if (!item.type) return `<li class="schedule-event"><div class="schedule-subject"><strong>${e(item.title)}</strong><small>${e(timeLabel(item))}</small></div></li>`;
      const exam = item.type === "Prova";
      const subject = bySubject.get(item.subject);
      const label = [!onlyExams && item.type, timeLabel(item), !onlyExams && item.period + "ª aula", item.room].filter(Boolean).join(" · ");
      const target = exam && subject ? marksFor(subject, profile).min : null;
      const preparationLabel = exam && subject?.topics.length ? preparation(journal, subject, profile) : "";
      const priority = exam && subject ? examPriority(subject, profile, now) : "";
      return `<li class="schedule-event"${exam ? " data-exam" : ""}>
        <div class="schedule-subject"><strong class="subject-title">${subjectIcon(item.subject)}${e(item.title)}</strong><small>${e(label)}</small>
          ${priority || preparationLabel ? `<small>${[priority, preparationLabel].filter(Boolean).map(e).join(" · ")}</small>` : ""}</div>
        ${target == null ? "" : `<div class="schedule-target"><small>Meta na prova</small><strong>${formatMark(target)}</strong></div>`}
        ${exam && subject?.topics.length ? `<a href="#estudar/${e(item.subject)}" class="text-link">Estudar</a>` : ""}
      </li>`;
    }).join("");
    return `<details class="schedule-day"${date >= today || !schoolDays.some(day => day.date >= today) ? " open" : ""}>
      <summary><time datetime="${date}">${e(fullDate(date))}</time></summary>
      <ul>${rows}</ul></details>`;
  }).join("");
  const archived = (profile?.isDemo ? [] : profile?.events ?? []).filter(event => !isRemovedSubject(event.title));
  const tests = links?.tests ?? (legacy ? "#recuperacoes/provas" : "#cronograma");
  const full = links?.full ?? (legacy ? "#recuperacoes/cronograma" : "#cronograma/grade");
  return `${showNext && next ? `<section class="schedule-next">
      <p class="eyebrow">Próxima prova de recuperação</p><h2 class="subject-title">${subjectIcon(next.subject)}${e(next.title)}</h2>
      <p>${e(fullDate(next.date))} · ${e(timeLabel(next))}</p>
      ${bySubject.get(next.subject)?.topics.length ? `<a class="button" href="#estudar/${e(next.subject)}">Preparar para a prova</a>` : ""}
    </section>` : ""}
    <nav class="inline-tabs" aria-label="Filtrar cronograma">
      <a href="${tests}"${onlyExams ? ' aria-current="page"' : ""}>Provas</a>
      <a href="${full}"${!onlyExams ? ' aria-current="page"' : ""}>Grade completa</a>
    </nav><p class="muted">8º ano · 27/11 a 04/12/2026 · Horário de São Paulo</p>
    <div class="schedule-list">${days}</div>
    <details class="fold"><summary>Conteúdos cobrados</summary>
      ${subjects.filter(subject => subject.exam).map(subject => row(subject.name,
        subject.topics.map(topic => topic.title).join(" · ") || "Conteúdo ainda sem material",
        `<a class="text-link" href="#estudar/${e(subject.id)}">Abrir matéria</a>`)).join("")}
    </details>
    ${archived.length ? `<details class="fold"><summary>Registros do calendário anterior</summary>
      ${archived.sort((a, b) => a.date.localeCompare(b.date)).map(event => row(event.title, shortDate(event.date))).join("")}
    </details>` : ""}
    <p class="muted">Fonte da grade: coordenação. O edital de Jurídico indica dezembro de forma geral. A grade informa aula e prova em 30/11.</p>`;
}

export function recoveryReport(subjects, profile, journal) {
  const report = subjects
    .filter((subject) => marks.has(subject.id) || subject.official)
    .sort((a, b) => (marksFor(b, profile).min ?? -1) - (marksFor(a, profile).min ?? -1));
  const officialResults = report.some((subject) => subject.official?.rf != null);
  const rows = report.map((subject) => {
    const { ma, min, final } = marksFor(subject, profile);
    const required = min == null ? "—" : ma >= 7 && !marks.has(subject.id) ? "Aprovado por média" : formatMark(min);
    return `<tr><th scope="row"><a href="#estudar/${e(subject.id)}" class="subject-title">${subjectIcon(subject.id)}${e(subject.name)}</a></th>
      <td>${formatMark(ma)}</td><td><strong>${required}</strong></td>
      ${officialResults ? `<td>${formatMark(subject.official?.rf)}</td><td>${formatMark(final)}</td>` : ""}</tr>`;
  }).join("");
  return `<div class="table-scroll" role="region" aria-label="Tabela do boletim" tabindex="0">
    <table class="recovery-marks">
      <thead><tr><th scope="col">Disciplina</th><th scope="col">Média anual</th><th scope="col" aria-label="Nota mínima na recuperação">Nota mínima</th>
      ${officialResults ? '<th scope="col">Nota de recuperação registrada</th><th scope="col">Média final calculada</th>' : ""}</tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <details class="fold"><summary>Fórmula da nota mínima</summary>
      <p>Média final = (média anual + nota da recuperação) ÷ 2. Para chegar a 6,00, a nota mínima é <strong>12 − média anual</strong>.</p>
      <p>Em Matemática, (4,36 + 7,64) ÷ 2 = 6,00.</p>
    </details>
    <details class="fold"><summary>Preparação por matéria</summary>
      <p class="muted">Estimativa baseada nos exercícios do diário. As notas escolares estão no boletim acima.</p>
      ${report.map((subject) => row(subject.name, preparation(journal, subject, profile))).join("")}
    </details>`;
}

export function recoveryResults(subjects, profile, journal) {
  const oldExams = (profile?.isDemo ? [] : profile?.attempts ?? []).filter((attempt) => attempt.exam);
  const runs = journal.completed.filter((session) => session.mode === "exam").slice().reverse();
  return `<p class="muted">Resultados de prática do diário. As notas oficiais estão no boletim.</p>
    ${runs.map((run) => row(subjects.find((subject) => subject.id === run.sid)?.name ?? "Simulado",
      shortDate(run.date) + " · " + run.correct + " de " + run.total + " acertos")).join("") ||
      '<p>Nenhum simulado concluído.</p>'}
    ${oldExams.length ? `<details class="fold"><summary>Tentativas de simulados anteriores</summary>
      ${oldExams.map((attempt) => row(attempt.prompt, shortDate(attempt.date) + " · " + (attempt.ok ? "Acerto" : "Revisar"))).join("")}
    </details>` : ""}`;
}

export function recoveryPage(mode, subjects, profile, journal) {
  const tab = mode === "resultados" ? mode : mode === "provas" || mode === "cronograma" ? "cronograma" : "notas";
  return heading("Recuperações") + `
    <nav class="inline-tabs" aria-label="Consulta de recuperação">
    ${[["notas", "Boletim"], ["cronograma", "Cronograma"], ["resultados", "Simulados"]].map(([id, label]) =>
      `<a href="#recuperacoes/${id}"${tab === id ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
    </nav>${tab === "notas" ? recoveryReport(subjects, profile, journal) : tab === "cronograma" ?
      recoverySchedule(mode, subjects, profile, journal, { legacy: true }) : recoveryResults(subjects, profile, journal)}`;
}

