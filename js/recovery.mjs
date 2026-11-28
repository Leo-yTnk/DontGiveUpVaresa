import { breaks, disciplines, recoveryMarks, schoolDays, schoolEvents, schoolSubject } from "../data/recuperacao-2026.mjs";
import { studyGuides } from "../data/resumos-2026.mjs";
import { safeText as e, grade } from "./core.mjs";
import { empty, heading, panel, row } from "./ui.mjs";

const shortDate = (date) => date.slice(5).split("-").reverse().join("/");
const dayLabel = (date) => new Intl.DateTimeFormat("pt-BR", { weekday: "long" })
  .format(new Date(date + "T12:00:00"));
const timeLabel = ({ start, end }) => start + "–" + end;
const studyLink = (id) => `<a href="#11/${id}" class="text-link">Estudar</a>`;

export function recoveryReport() {
  const format = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const rows = recoveryMarks.map(([id, official]) => {
    const { ma, min } = grade({ official });
    return `<tr><th scope="row">${e(disciplines[id])}</th><td>${format.format(ma)}</td><td><strong>${format.format(min)}</strong></td></tr>`;
  }).join("");
  return heading("Boletim de recuperação", '<a class="text-link" href="#10/provas">Consultar provas →</a>') +
    panel("Nota mínima por disciplina", `<p id="recovery-formula">A média final é <strong>(média anual + nota da recuperação) ÷ 2</strong>. Para chegar a 6,00, a nota mínima é <strong>12 − média anual</strong>.</p>
      <table class="recovery-marks" aria-label="Notas mínimas por disciplina" aria-describedby="recovery-formula">
        <thead><tr><th scope="col">Disciplina</th><th scope="col">Média anual</th><th scope="col">Mínima na recuperação</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <p class="muted">Exemplo em Matemática. (4,36 + 7,64) ÷ 2 = 6,00.</p>`);
}

export function recoverySchedule(profile, mode) {
  const mine = new Set(profile.isDemo ? [] : profile.subjects
    .filter((subject) => !grade(subject, profile.prefs).passed)
    .map((subject) => schoolSubject(subject.name)));
  const selected = mode === "provas" ? "provas"
    : mode === "minhas" && [...mine].some(Boolean) ? "minhas"
    : "todas";
  const filters = [
    ["todas", "Grade completa", "#10"],
    ["provas", "Provas", "#10/provas"],
    ...([...mine].some(Boolean) ? [["minhas", "Minhas disciplinas", "#10/minhas"]] : []),
  ].map(([key, label, href]) =>
    `<a href="${href}"${key === selected ? ' aria-current="page"' : ""}>${label}</a>`).join("");

  const days = schoolDays.map(({ date, entries }) => {
    let items = entries.filter(({ type, subject }) =>
      selected === "provas" ? type === "Prova" : selected === "minhas" ? mine.has(subject) : true);
    if (!items.length) return "";
    if (selected === "todas") {
      items = [...items, ...breaks.filter(({ start }) => entries.some((entry) => entry.start > start))]
        .sort((a, b) => a.start.localeCompare(b.start));
    }
    const rows = items.map((item) => {
      if (!item.type) return row(item.title, timeLabel(item));
      const label = `${item.type} · ${timeLabel(item)} · ${item.period}ª aula${item.room ? " · " + item.room : ""}`;
      return `<div class="recovery-event"${item.type === "Prova" ? " data-exam" : ""}>${
        row(item.title, label, item.type === "Prova" && studyGuides[item.subject] ? studyLink(item.subject) : "")
      }</div>`;
    }).join("");
    return panel(shortDate(date) + " · " + dayLabel(date), rows);
  }).join("");

  return heading("Cronograma da recuperação", '<a class="text-link" href="#12">Notas para passar →</a><a class="text-link" href="#6">Calendário pessoal →</a>') +
    '<p class="muted">8º ano · 27 de novembro a 4 de dezembro de 2026 · Horário de São Paulo</p>' +
    `<nav class="workspace-sections recovery-filters" aria-label="Filtrar cronograma">${filters}</nav>` +
    `<div class="recovery-grid">${days || empty("Sem horários neste filtro.")}</div>` +
    '<p class="muted">Fonte: grade da coordenação. O edital de Jurídico indica dezembro de forma geral. A grade informa aula e prova em 30/11.</p>';
}

export function recoveryStudy(id) {
  const guide = Object.hasOwn(studyGuides, id) ? studyGuides[id] : null;
  const exams = schoolEvents.filter(({ type }) => type === "Prova");
  if (!guide) {
    const available = exams.filter(({ subject }) => Object.hasOwn(studyGuides, subject));
    return heading("Resumos da recuperação", '<a class="text-link" href="#10/provas">Consultar provas →</a>') +
      '<p class="muted">Revise um tópico e tente responder de memória antes de abrir a resolução.</p>' +
      `<div class="subject-archive">${available.map((exam) => `<a class="subject-tile recovery-study-link surface" href="#11/${exam.subject}">
        <div class="subject-info"><h2>${e(exam.title)}</h2><span class="muted">Prova em ${shortDate(exam.date)} · ${exam.start}</span></div>
        <span aria-hidden="true">→</span>
      </a>`).join("")}</div>` +
      '<p class="muted">Ainda sem material enviado para Ciências, Gestão de Processo e Excelência, Gestão de Varejo, Língua Inglesa e Língua Portuguesa.</p>';
  }

  const exam = exams.find(({ subject }) => subject === id);
  const references = guide.references?.map(([label, href]) =>
    `<li><a href="${e(href)}" class="text-link">${e(label)}</a></li>`).join("");
  return '<a class="text-link back-link" href="#11">← Resumos</a>' +
    heading(disciplines[id]) +
    panel("Para a prova", `<p><strong>${shortDate(exam.date)} · ${timeLabel(exam)}</strong></p><p>${e(guide.preparation)}</p>`) +
    `<div class="recovery-grid">${guide.sections.map(({ title, notes, question, answer }) =>
      panel(title, `<ul class="recovery-notes">${notes.map((note) => `<li>${e(note)}</li>`).join("")}</ul>
        <p><strong>Teste rápido</strong> · ${e(question)}</p>
        <details class="recovery-answer"><summary>Ver resolução</summary><p>${e(answer)}</p></details>`)
    ).join("")}</div>` +
    panel("Fontes de estudo", `<p>${e(guide.source)}</p>${references ? `<ul>${references}</ul>` : ""}`);
}
