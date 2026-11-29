import { breaks, schoolDays } from "../data/recuperacao-2026.mjs";
import { safeText as e } from "./core.mjs";
import { marks, marksFor, preparation } from "./learning.mjs?v=4.2.0";
import { heading, row } from "./ui.mjs?v=4.2.0";

export const shortDate = (date) => date.slice(5).split("-").reverse().join("/");
export const fullDate = (date) => new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" })
  .format(new Date(date + "T12:00:00"));
export const timeLabel = ({ start, end }) => start + "–" + end;
export const formatMark = (number) => number == null ? "—" :
  new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(number);

export function recoverySchedule(mode, subjects, profile) {
  const onlyExams = mode === "provas";
  const days = schoolDays.map(({ date, entries }) => {
    const items = onlyExams ? entries.filter((item) => item.type === "Prova") :
      [...entries, ...breaks.filter(({ start }) => entries.some((entry) => entry.start > start))]
        .sort((a, b) => a.start.localeCompare(b.start));
    if (!items.length) return "";
    const rows = items.map((item) => {
      if (!item.type) return row(item.title, timeLabel(item));
      const exam = item.type === "Prova";
      const label = `${item.type} · ${timeLabel(item)} · ${item.period}ª aula${item.room ? " · " + item.room : ""}`;
      return `<div class="recovery-event"${exam ? " data-exam" : ""}>${
        row(item.title, label, exam ? `<a href="#estudar/${item.subject}" class="text-link">Conteúdo</a>` : "")
      }</div>`;
    }).join("");
    return `<details class="fold" open><summary>${e(fullDate(date))}</summary>${rows}</details>`;
  }).join("");
  return `<p class="muted">8º ano · 27/11 a 04/12/2026 · Horário de São Paulo</p>
    <nav class="inline-tabs" aria-label="Filtrar cronograma">
      <a href="#recuperacoes/cronograma"${!onlyExams ? ' aria-current="page"' : ""}>Grade completa</a>
      <a href="#recuperacoes/provas"${onlyExams ? ' aria-current="page"' : ""}>Só provas</a>
    </nav><div class="recovery-grid">${days}</div>
    <details class="fold"><summary>Conteúdos cobrados</summary>
      ${subjects.filter((subject) => subject.exam).map((subject) =>
        row(subject.name, subject.topics.map((topic) => topic.title).join(" · ") || "Conteúdo ainda sem material",
          `<a class="text-link" href="#estudar/${e(subject.id)}">Abrir matéria</a>`)).join("")}
    </details>
    ${!profile?.isDemo && profile?.events?.length ? `<details class="fold"><summary>Registros do calendário anterior</summary>
      ${[...profile.events].sort((a, b) => a.date.localeCompare(b.date)).map((event) => row(event.title, shortDate(event.date))).join("")}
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
    return `<tr><th scope="row"><a href="#estudar/${e(subject.id)}">${e(subject.name)}</a></th>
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
      '<p>Nenhum simulado concluído no novo fluxo.</p>'}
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
      recoverySchedule(mode, subjects, profile) : recoveryResults(subjects, profile, journal)}`;
}
