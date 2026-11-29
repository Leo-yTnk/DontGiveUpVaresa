import { safeText as text } from "./core.mjs";

// Content and actions are HTML from view helpers. Labels and values are escaped here.
export const bootstrapIcon = (name) =>
  `<svg class="icon" aria-hidden="true"><use href="./assets/icons/bootstrap.svg?v=5.2.2#${name}"></use></svg>`;

const subjectIcons = new Map(Object.entries({
  fiscal: "calculator", estatistica: "bar-chart", tecnologia: "laptop", historia: "clock-history",
  portugues: "pen", geografia: "globe2", jogos: "controller", ciencias: "heart-pulse",
  juridico: "bank", ingles: "translate", processos: "gear", matematica: "diagram-3",
  educacao: "cash-coin", economia: "graph-up",
}));

export const subjectIcon = id => bootstrapIcon(subjectIcons.get(id) ?? "book");

const actionGroup = (actions) => actions ? `<div class="actions">${actions}</div>` : "";

export const btn = (action, label, id = "", secondary = true) =>
  `<button type="button" class="button${secondary ? " button--secondary" : ""}"
    data-a="${text(action)}" data-id="${text(id)}">${text(label)}</button>`;

export const heading = (title, actions = "") =>
  `<header class="page-heading"><h1>${text(title)}</h1>${actionGroup(actions)}</header>`;

export const panel = (title, content, actions = "") =>
  `<section class="panel">
    <header class="section-heading"><h2>${text(title)}</h2>${actionGroup(actions)}</header>
    ${content}
  </section>`;

export const row = (title, subtitle = "", actions = "") =>
  `<div class="row">
    <div><strong>${text(title)}</strong>${subtitle ? `<small>${text(subtitle)}</small>` : ""}</div>
    ${actionGroup(actions)}
  </div>`;

export const stats = (...pairs) =>
  `<dl class="stats">${pairs.map(([label, value]) =>
    `<div><dt>${text(label)}</dt><dd>${text(value)}</dd></div>`
  ).join("")}</dl>`;

export const folios = (left, right) =>
  `<div class="folios"><div>${left}</div><div>${right}</div></div>`;

export const empty = (message) => message ? `<p class="muted">${text(message)}</p>` : "";
export const kicker = (label) => `<p class="eyebrow">${text(label)}</p>`;
export const progressMeter = (label, value, max) =>
  `<progress aria-label="${text(label)}" value="${text(value)}" max="${text(max)}"></progress>`;

export function explanation(solution) {
  const lines = String(solution).split("\n");
  return lines.length > 1 ? `<ol class="solution-steps">${lines.map(line => `<li>${text(line)}</li>`).join("")}</ol>` :
    `<p>${text(lines[0])}</p>`;
}

