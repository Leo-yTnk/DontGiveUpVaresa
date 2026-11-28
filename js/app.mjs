import {
  today,
  offset,
  score,
  annual,
  grade,
  uid,
  state,
  rankSubjects,
  safeText as e,
  mission,
} from "./core.mjs";
import { read, write } from "./store.mjs";
import { f, fields, values, choices, marks, required } from "./forms.mjs";
import { validate } from "./validate.mjs";
import { adventure, awardExpedition, DAILY_REWARD, DAILY_TARGET, expedition, RANK_EXP } from "./expedition.mjs";
import { recoveryReport, recoverySchedule, recoveryStudy } from "./recovery.mjs";
import { schoolSubject } from "../data/recuperacao-2026.mjs";
import { studyGuides } from "../data/resumos-2026.mjs";
import { btn, heading, panel, row, stats, folios, empty, kicker, progressMeter } from "./ui.mjs";
const $ = (q) => document.querySelector(q),
  main = $("main"),
  view = $("#view"),
  nav = $("#nav"),
  sectionNav = $("#section-nav"),
  dialog = $("dialog"),
  sheet = $("#sheet");
const pages = [
  "Início",
  "Roteiro",
  "Missões",
  "Disciplinas",
  "Prática",
  "Professores",
  "Calendário",
  "Simulador de notas",
  "Conquistas",
  "Configurações",
  "Cronograma",
  "Resumos",
  "Boletim",
];
const sections = {
  home: [0],
  plan: [2, 6, 10, 12, 1],
  study: [4, 11, 3, 5, 7],
  more: [8, 9],
};
const sectionLabels = {
  plan: "Planejamento",
  study: "Estudos",
  more: "Meu diário",
};
const elementPaths = {
  Electro: "m13 2-9 12h7l-1 8 10-12h-7l1-8Z",
  Geo: "m12 2 10 10-10 10L2 12Zm0 5 5 5-5 5-5-5Z",
  Anemo: "M12 20C8 14 3 13 3 5c4 3 6 3 9 8 3-5 5-5 9-8 0 8-5 9-9 15Z",
  Hydro: "M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-13ZM8 15a4 4 0 0 0 4 4",
  Cryo: "M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M8 4l4 4 4-4M8 20l4-4 4 4",
  Pyro: "M13 2c2 6 8 8 8 13a9 9 0 0 1-18 0c0-3 2-6 4-8 0 4 2 5 2 5 3-3 4-6 4-10Z",
  Dendro: "M4 20c0-9 6-14 16-16 0 10-5 16-12 16Zm0 0 10-10",
};
const elementIcon = (element) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${elementPaths[element] ?? elementPaths.Electro}"/></svg>`;
const link = (i) =>
  `<a href="#${i}"${page === i ? ' aria-current="page"' : ""}>${e(pages[i])}</a>`;
let s,
  page = 0,
  detail = "",
  saving = Promise.resolve(),
  submitFn,
  noticeTimer,
  session = null,
  filter = "Todas";
const sub = (id) => s.subjects.find((x) => x.id === id),
  selSub = (optional = false) =>
    choices("sid", "Disciplina", [
      ...(optional ? [["", "Geral"]] : []),
      ...s.subjects.map((x) => [x.id, x.name]),
    ]);
const award = (key, label, xp) => {
  if (!s.history.some((h) => h.key === key))
    s.history.push({ key, label, xp, date: today() });
};
function notify(t) {
  $("#notice").textContent = t;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => ($("#notice").textContent = ""), 3800);
}
function save(msg) {
  const bonus = awardExpedition(s);
  let snapshot = structuredClone(s);
  saving = saving
    .catch(() => {})
    .then(() => write(snapshot))
    .catch(() => {
      notify("Falha ao salvar. Exporte um backup antes de fechar.");
      throw Error("IndexedDB");
    });
  render();
  if (bonus) notify([msg, "Expedição concluída · +" + bonus + " EXP"].filter(Boolean).join(" · "));
  else if (msg) notify(msg);
  return saving;
}
function show(title, body) {
  dialog.setAttribute("aria-label", title);
  sheet.innerHTML = btn("close", "Fechar") + "<h2>" + e(title) + "</h2>" + body;
  if (!dialog.open) dialog.showModal();
  sheet.scrollTop = 0;
}
function edit(title, schema, obj, fn) {
  show(
    title,
    "<form>" + fields(schema, obj) + "<button>Salvar</button></form>",
  );
  submitFn = (form) => fn(values(form, schema));
}
dialog.addEventListener("submit", (ev) => {
  ev.preventDefault();
  try {
    let res = submitFn(ev.target);
    if (res === false) return;
    dialog.close();
    save("Alterações salvas.");
  } catch (err) {
    notify(err.message);
  }
});
function render() {
  const [p, id] = location.hash.slice(1).split("/");
  page = Number(p) || 0;
  if (!Number.isInteger(page) || !pages[page]) page = 0;
  detail = id || "";
  document.title = page ? `${pages[page]} · Don’t give up Varesa!` : "Don’t give up Varesa!";
  const [section, destinations] = Object.entries(sections).find(([, ids]) =>
    ids.includes(page),
  );
  for (const control of nav.children) {
    if (control.dataset.section === section)
      control.setAttribute("aria-current", page === destinations[0] && !detail ? "page" : "location");
    else control.removeAttribute("aria-current");
  }
  sectionNav.hidden = section === "home";
  sectionNav.setAttribute("aria-label", sectionLabels[section] || "Nesta seção");
  const sectionLinks = sectionNav.hidden ? "" : destinations.map(link).join("");
  if (sectionNav.innerHTML !== sectionLinks) sectionNav.innerHTML = sectionLinks;
  view.innerHTML = [
    home,
    manual,
    missions,
    subjects,
    domains,
    teachers,
    calendar,
    simulator,
    achievements,
    settings,
    () => recoverySchedule(s, detail),
    () => recoveryStudy(detail),
    recoveryReport,
  ][page]();
  clock();
}

const active = () =>
  s.missions.filter(
    (m) =>
      !m.done &&
      (!m.dependency || s.missions.find((z) => z.id === m.dependency)?.done),
  );
function dailyExpedition() {
  const { goals, progress, rewarded } = expedition(s);
  return `<section class="journal-slip surface expedition-slip"${rewarded ? " data-completed" : ""}>
    <header class="record-heading">
      <h2>Expedição diária</h2><strong class="rank-title">+${DAILY_REWARD} EXP</strong>
    </header>
    ${progressMeter("Progresso da expedição diária", progress, DAILY_TARGET)}
    <p class="muted">${rewarded ? "Recompensa recebida" : progress + " de " + DAILY_TARGET + " objetivos"}</p>
    <ul class="expedition-goals">${goals.map(({ label, href, done }) =>
      `<li><span aria-hidden="true">${done ? "✓" : "○"}</span>${
        done ? `<span class="status-done">${label}<span class="visually-hidden"> concluído</span></span>`
          : `<a href="${href}">${label}</a>`
      }</li>`
    ).join("")}</ul>
  </section>`;
}

function home() {
  const next = rankSubjects(s)
    .filter((subject) => subject.date >= today())
    .sort((a, b) => a.date.localeCompare(b.date))[0];
  const priority = ["Alta", "Média", "Baixa"];
  const missions = active()
    .filter((mission) => !mission.defer || mission.defer <= today())
    .sort((a, b) => priority.indexOf(a.priority) - priority.indexOf(b.priority));
  const first = missions[0];
  const { level, title, progress, streak } = adventure(s);
  const dateLabel = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" }).format(new Date());
  const todayEvents = events().filter((event) => event.date === today()).length;

  return `<header class="home-heading">
    <p class="home-date"><time datetime="${today()}">${e(dateLabel)}</time></p>
    <h1>Olá, ${e(s.name)}!</h1>
  </header>
  <div class="home-board">
    <div class="home-column">
      <section class="journal-slip surface featured-slip">
        <header class="record-heading"><h2>Próximo passo</h2></header>
        ${first
          ? `<p class="slip-title">${e(first.title)}</p>
            <p class="muted">${e(first.minutes)} min · ${e(first.xp)} EXP</p>
            ${btn("mission", "Abrir missão", first.id, false)}`
          : `<p class="muted">Nenhuma missão disponível para hoje.</p>
            <a class="button" href="#4">Ir para a prática</a>`}
        <a class="record-action" href="#2">Ver missões <span aria-hidden="true">→</span></a>
      </section>
    </div>
    <section class="portrait-page surface" aria-labelledby="home-rank">
      <div class="portrait-frame">
        <img src="${s.portrait ? e(s.portrait) : "./assets/varesa.webp"}"
          ${s.portrait ? "data-custom-portrait" : ""}
          alt="${s.portrait ? "Imagem da companheira escolhida pelo estudante" : "Varesa"}">
      </div>
      <div class="portrait-caption">
        <h2 id="home-rank">Rank de aventura <strong>${level}</strong></h2>
        <p class="rank-title">${title}</p>
        ${progressMeter("EXP para o próximo rank", progress, RANK_EXP)}
        <p class="muted">${progress} / ${RANK_EXP} EXP${streak ? " · " + streak + (streak === 1 ? " dia seguido" : " dias seguidos") : ""}</p>
        <a class="text-link" href="#8">Ver conquistas <span aria-hidden="true">→</span></a>
      </div>
    </section>
    <div class="home-column">
      ${dailyExpedition()}
      <section class="journal-slip surface">
        <header class="record-heading"><h2>Agenda</h2></header>
        ${next
          ? `<p class="slip-title">${e(next.name)}</p>
            <p class="muted">Próxima prova · ${date(next.date)}</p>
            <a class="text-link" href="#3/${e(next.id)}">Ver disciplina <span aria-hidden="true">→</span></a>`
          : `<p class="muted">Sem provas com data confirmada.</p>`}
        <a class="text-link" href="#10">Cronograma da recuperação →</a>
        <a class="text-link" href="#12">Notas para passar →</a>
        <a class="record-action" href="#6">Calendário${todayEvents ? ` · ${todayEvents} hoje` : ""} <span aria-hidden="true">→</span></a>
      </section>
    </div>
  </div>
  ${s.isDemo ? `<p class="demo-line">Demonstração com dados fictícios.
    <a href="#9">Importar perfil</a></p>` : ""}`;
}
const avail = () => s.prefs["day" + new Date().getDay()] ?? s.prefs.minutes;
function manual() {
  const available = avail();
  const booked = s.events
    .filter((event) => event.date === today() && event.type === "Estudo")
    .reduce((sum, event) => sum + event.minutes, 0);
  let remaining = Math.max(0, available - booked);
  const recs = [];
  for (const subject of rankSubjects(s)) {
    if (remaining <= 0) break;
    const minutes = Math.min(25, remaining);
    const missing = [!subject.date ? "data" : "", !subject.topics?.length ? "conteúdos" : ""]
      .filter(Boolean);
    const task = missing.length
      ? "Confirmar " + missing.join(" e ") + " com o professor"
      : "Praticar de memória · " + [...subject.topics].sort((a, b) => a.level - b.level)[0].title;
    recs.push(row(subject.name, task + " · " + minutes + " min",
      btn("plan", "Planejar", subject.id + "|" + minutes)));
    remaining -= minutes;
  }
  return heading("Roteiro de estudo", btn("availability", "Editar semana")) +
    folios(
      panel("Recomendações de hoje", recs.join("") ||
        empty("Seu tempo disponível já está reservado.")),
      panel("Tempo de estudo", stats(["Disponíveis", available + " min"], ["Agendados", booked + " min"])) +
        panel("Método de estudo", `<ol class="study-steps">
          <li>Responda de memória.</li>
          <li>Confira a resolução e anote o erro.</li>
          <li>Refaça o exercício em outra sessão.</li>
        </ol>`),
    );
}
function missionFields(m) {
  return [
    f("title", "Título", "text", required),
    f("description", "Descrição", "textarea"),
    selSub(true),
    choices("category", "Tipo", ["Arconte", "História", "Diária", "Mundo"]),
    choices("priority", "Prioridade", ["Alta", "Média", "Baixa"]),
    f("date", "Prazo", "date"),
    f("minutes", "Duração (min)", "number", {
      min: 1,
      max: 600,
      required: true,
    }),
    f("xp", "EXP", "number", { min: 0, max: 300, required: true }),
    f("subtasks", "Subtarefas · uma por linha", "textarea"),
    choices("dependency", "Depende de", [
      ["", "Nenhuma"],
      ...s.missions.filter((v) => v !== m).map((v) => [v.id, v.title]),
    ]),
    f("notes", "Anotações", "textarea"),
  ];
}
function missions() {
  const missions = s.missions.filter(
    (mission) => filter === "Todas" || mission.category === filter,
  );
  const filters = fields(
    [choices("filter", "Categoria", ["Todas", "Arconte", "História", "Diária", "Mundo"])],
    { filter },
  );
  const entries = missions.map((mission) => {
    const dependency = mission.dependency && !s.missions.find((item) => item.id === mission.dependency)?.done;
    const status = mission.done ? "Concluída" : dependency ? "Aguardando outra missão" : "";
    const metadata = [
      mission.category,
      mission.priority,
      mission.minutes + " min",
      mission.xp + " EXP",
      mission.defer ? "Adiada até " + date(mission.defer) : "",
    ].filter(Boolean).join(" · ");
    return `<li class="mission-entry">
      <div><h2>${e(mission.title)}</h2><small>${e(metadata)}</small></div>
      ${status ? `<small class="${mission.done ? "status-done" : ""}">${status}</small>` : ""}
      ${btn("mission", "Abrir", mission.id)}
    </li>`;
  });
  return heading("Missões", btn("newMission", "Criar missão", "", false)) +
    `<div class="control-bar">${filters}<p class="muted">${missions.length} ${missions.length === 1 ? "missão" : "missões"}</p></div>` +
    (entries.length ? `<ul class="mission-list">${entries.join("")}</ul>` : empty("Nenhuma missão nesta categoria."));
}
const subFields = () => [
  f("name", "Disciplina", "text", required),
  choices("element", "Elemento", [
    "Electro",
    "Geo",
    "Anemo",
    "Hydro",
    "Cryo",
    "Pyro",
    "Dendro",
  ]),
  ...["s1", "s2", "official", "rf", "target"].map((k, i) =>
    f(
      k,
      [
        "1º semestre",
        "2º semestre",
        "Média anual oficial (opcional)",
        "Recuperação registrada",
        "Meta pessoal",
      ][i],
      "number",
      marks,
    ),
  ),
  f("date", "Prova confirmada", "date"),
  choices("difficulty", "Dificuldade percebida", [1, 2, 3, 4, 5]),
  f("materials", "Materiais e referências", "textarea"),
  f("doubts", "Dúvidas", "textarea"),
];
function subjects() {
  const subject = sub(detail);
  if (!subject) {
    const entries = s.subjects.map((item) => {
      const result = grade(item, s.prefs);
      return `<a class="subject-tile surface" data-element="${e(item.element)}" href="#3/${e(item.id)}">
        <div class="subject-mark">${elementIcon(item.element)}</div>
        <div class="subject-info">
          <h2>${e(item.name)}</h2>
          <span class="${result.passed ? "status-done" : "muted"}">${result.passed ? "Aprovada" : "Em acompanhamento"}</span>
        </div>
        <span class="subject-grade"><small>Média anual</small><strong>${num(result.ma)}</strong></span>
      </a>`;
    });
    return heading("Disciplinas", btn("subjectEdit", "Adicionar disciplina", "", false)) +
      (entries.length ? `<div class="subject-archive">${entries.join("")}</div>` : empty("Adicione uma disciplina para começar."));
  }
  const result = grade(subject, s.prefs);
  const studyId = schoolSubject(subject.name);
  const contact = s.contacts.find((item) => item.sid === subject.id);
  const target = subject.target ?? (result.min == null ? null : Math.min(10, result.min + s.prefs.margin));
  const topics = (subject.topics || []).map((topic) =>
    row(topic.title, "Autoavaliação " + topic.level + "/5 · " + performance(subject.id, topic.title),
      btn("topic", "Editar", topic.id))
  ).join("");
  const missions = s.missions.filter((mission) => mission.sid === subject.id)
    .map((mission) => row(mission.title, mission.done ? "Concluída" : "Pendente",
      btn("mission", "Abrir", mission.id))).join("");

  return `<a class="text-link back-link" href="#3">← Disciplinas</a>
    <header class="page-heading subject-heading" data-element="${e(subject.element)}">
      <div class="subject-mark">${elementIcon(subject.element)}</div>
      <div><p class="eyebrow">${e(subject.element)}</p><h1>${e(subject.name)}</h1></div>
      <div class="actions">
        ${Object.hasOwn(studyGuides, studyId) ? `<a class="button button--secondary" href="#11/${studyId}">Ver resumo</a>` : ""}
        ${btn("subjectEdit", "Editar disciplina", subject.id)}
      </div>
    </header>` +
    stats(
      ["Média anual", num(result.ma)],
      ["RF mínima", result.ma >= 7 ? "Dispensada" : num(result.min)],
      ["Meta pessoal", num(target)],
      ["RF registrada", num(subject.rf)],
    ) +
    folios(
      panel("Conteúdos", topics || empty("Nenhum conteúdo cadastrado."), btn("topic", "Adicionar conteúdo")) +
        panel("Missões da disciplina", missions || empty("Nenhuma missão vinculada.")),
      panel("Preparação",
        row("Prova", date(subject.date)) +
        row("Professor", contact?.name || "A confirmar", '<a class="text-link" href="#5">Contatos →</a>') +
        row("Materiais", subject.materials || "Ainda sem materiais.") +
        row("Dúvidas", subject.doubts || "Nenhuma dúvida registrada.")) +
        panel("Histórico de exercícios e simulados", attemptList(subject.id)),
    );
}
function performance(sid, topic) {
  let a = s.attempts.filter((v) => v.sid === sid && v.topic === topic);
  return a.length
    ? a.filter((v) => v.ok).length + "/" + a.length + " acertos registrados"
    : "Sem tentativas";
}
function attemptList(sid) {
  return (
    s.attempts
      .filter((a) => !sid || a.sid === sid)
      .slice(-30)
      .reverse()
      .map((a) =>
        row(
          a.prompt,
          (a.exam ? "Simulado · " : "") +
            date(a.date) +
            " · " +
            (a.ok ? "Acerto" : "Revisar") +
            " · Resposta: " +
            a.answer,
        ),
      )
      .join("") || empty("As tentativas aparecerão aqui após a prática.")
  );
}
const types = ["Flashcard", "Múltipla escolha", "Discursiva", "Numérica"];
const qfields = () => [
  selSub(),
  choices("type", "Formato", types),
  f("prompt", "Enunciado", "textarea", required),
  f("options", "Alternativas · uma por linha", "textarea"),
  f("answer", "Resposta ou gabarito", "textarea", required),
  f("solution", "Resolução", "textarea"),
  f("topic", "Conteúdo"),
  choices("difficulty", "Dificuldade", [
    "Inicial",
    "Intermediária",
    "Avançada",
  ]),
  f("source", "Fonte"),
];
function domains() {
  const errors = s.questions.filter((question) => question.last === false).length;
  const due = s.questions.filter((question) => question.due && question.due <= today()).length;
  const focus = `<div class="focus-clock timer" id="clock"></div><div class="actions">
    ${btn("focus", s.focus ? "Configurar sessão" : "Iniciar sessão", "", !s.focus)}
    ${s.focus ? btn("pause", s.focus.end ? "Pausar" : "Retomar", "", false) + btn("endfocus", "Encerrar") : ""}
  </div>`;
  const training = `<section class="practice-start surface">
    <h2>Recuperação ativa</h2>
    <p>Tente responder de memória antes de conferir o gabarito.</p>
    <div class="actions">${btn("start", "Praticar", "normal", false)}${btn("start", "Simulado", "exam")}</div>
    <div class="review-links">
      ${btn("start", "Revisões de hoje (" + due + ")", "due")}
      ${btn("start", "Rever erros (" + errors + ")", "errors")}
    </div>
  </section>`;
  const bank = s.questions.map((question) =>
    row(question.prompt, [sub(question.sid)?.name, question.type].filter(Boolean).join(" · "),
      btn("question", "Editar", question.id)),
  ).join("");

  return heading("Prática", '<a class="text-link" href="#11">Resumos da recuperação →</a>') +
    folios(
      session ? practice() : training,
      panel("Sessão de foco", focus) +
        panel("Caderno de estudo",
          `<p class="study-notes">${e(s.studyNotes || "Registre o que você aprendeu com suas próprias palavras.")}</p>`,
          btn("studyNotes", "Editar")),
    ) +
    panel("Banco de questões", bank || empty("Cadastre ou importe questões para praticar."),
      btn("question", "Cadastrar questão") + btn("import", "Importar JSON", "questions")) +
    panel("Últimas tentativas", attemptList());
}
function practice() {
  let q = s.questions.find((x) => x.id === session.ids[session.index]);
  if (!q) return "";
  let body =
    kicker(
      (session.mode === "exam" ? "Simulado" : "Prática") +
        " · " +
        (session.index + 1) +
        " de " +
        session.ids.length,
    ) +
    "<h3>" +
    e(q.prompt) +
    "</h3><p>" +
    e(q.topic) +
    "</p>";
  if (session.revealed) {
    body +=
      panel(
        "Gabarito",
        empty(q.answer) +
          empty(q.solution || "Sem resolução cadastrada.") +
          row("Sua resposta", session.answer),
      ) +
      (q.type === "Flashcard" || q.type === "Discursiva"
        ? btn("assess", "Preciso revisar", "no") +
          btn("assess", "Acertei", "yes")
        : empty(session.ok ? "Resposta correta." : "Vamos revisar este item.") +
          btn("advance", "Continuar"));
  } else {
    body +=
      '<form id="practice">' +
      (q.type === "Múltipla escolha"
        ? fields(
            [
              choices("response", "Sua resposta", [
                ["", "Selecione"],
                ...q.options.split("\n").filter(Boolean),
              ]),
            ],
            {},
          )
        : fields(
            [
              f(
                "response",
                q.type === "Flashcard"
                  ? "Tente recordar antes de revelar"
                  : "Sua resposta",
                "textarea",
                required,
              ),
            ],
            {},
          )) +
      "<button>Conferir resposta</button></form>";
  }
  return `<section class="challenge surface" aria-label="Desafio em andamento">
    ${body}<footer>${btn("stopPractice", "Encerrar treino")}</footer>
  </section>`;
}
function record(ok) {
  let q = s.questions.find((v) => v.id === session.ids[session.index]);
  s.attempts.push({
    id: uid(),
    qid: q.id,
    sid: q.sid,
    topic: q.topic || "",
    prompt: q.prompt,
    answer: session.answer,
    ok,
    date: today(),
    exam: session.mode === "exam",
  });
  let prior = q.last;
  q.last = ok;
  q.interval = ok ? Math.min(45, Math.max(2, (q.interval || 1) * 2)) : 1;
  q.due = offset(today(), q.interval);
  if (prior === false && ok)
    award("review" + q.id + today(), "Erro revisado", 75);
  session.correct += Number(ok);
}
function advance() {
  session.index++;
  session.revealed = false;
  if (session.index === session.ids.length) {
    let text = session.correct + " de " + session.ids.length + " acertos";
    if (session.mode === "exam")
      award("exam" + session.id, "Simulado · " + text, 100);
    session = null;
    save("Treino concluído · " + text);
  } else save();
}
const contactStates = [
  "Contato pendente",
  "Mensagem preparada",
  "Mensagem enviada",
  "Aguardando resposta",
  "Resposta recebida",
  "Resolvido",
];
const goals = [
  "Solicitar conteúdos",
  "Solicitar exercícios",
  "Esclarecer dúvidas",
  "Confirmar datas",
  "Solicitar orientação",
  "Refazer atividades",
  "Agradecer",
];
function teachers() {
  const entries = s.contacts.map((contact) =>
    `<li class="contact-record surface">
      <div><h2>${e(contact.name || "Professor a identificar")}</h2>
      <p class="muted">${e(sub(contact.sid)?.name || "")}</p></div>
      <dl class="contact-meta"><div><dt>Situação</dt><dd>${e(contact.status)}</dd></div>
        <div><dt>Próximo contato</dt><dd>${date(contact.next)}</dd></div></dl>
      <div class="actions">${btn("message", "Mensagem", contact.id, false)}${btn("contact", "Editar", contact.id)}</div>
    </li>`
  );
  return heading("Professores", btn("contact", "Adicionar professor", "", false)) +
    (entries.length ? `<ul class="contact-list">${entries.join("")}</ul>`
      : empty("Cadastre um professor e a disciplina para preparar seu primeiro contato."));
}
let calDay = today(),
  calModeState = "Semana";
function events() {
  return [
    ...s.events,
    ...s.subjects
      .filter((x) => x.date)
      .map((x) => ({ id: x.id, date: x.date, type: "Prova", title: x.name })),
    ...s.missions
      .filter((m) => !m.done && (m.defer || m.date))
      .map((m) => ({
        id: m.id,
        date: m.defer || m.date,
        type: "Missão",
        title: m.title,
      })),
    ...s.questions
      .filter((q) => q.due)
      .map((q) => ({
        id: q.id,
        date: q.due,
        type: "Revisão",
        title: q.prompt,
      })),
    ...s.contacts
      .filter((c) => c.next)
      .map((c) => ({
        id: c.id,
        date: c.next,
        type: "Contato",
        title: c.name || sub(c.sid)?.name,
      })),
  ].sort((a, b) => a.date.localeCompare(b.date));
}
function period() {
  let d = new Date(calDay + "T12:00:00"),
    start =
      calModeState === "Mês"
        ? calDay.slice(0, 8) + "01"
        : calModeState === "Semana"
          ? offset(calDay, -d.getDay())
          : calDay;
  let n =
    calModeState === "Mês"
      ? new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
      : calModeState === "Semana"
        ? 7
        : 1;
  return Array.from({ length: n }, (_, i) => offset(start, i));
}
function calendar() {
  const entries = events();
  const days = period();
  const items = entries.filter((item) => days.includes(item.date));
  const month = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" })
    .format(new Date(calDay + "T12:00:00"));
  const controls = fields(
    [choices("mode", "Visualização", ["Dia", "Semana", "Mês"]), f("calDay", "Data", "date")],
    { mode: calModeState, calDay },
  );
  const eventList = items.map((item) =>
    row(item.title, date(item.date) + " · " + item.type + (item.minutes ? " · " + item.minutes + " min" : ""),
      s.events.includes(item) ? btn("event", "Editar", item.id) : ""),
  ).join("");
  const weekdayHead = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
    .map((day) => `<small>${day}</small>`).join("");
  const dayButtons = days.map((day) => {
    const count = entries.filter((entry) => entry.date === day).length;
    return `<button type="button" class="day${day === calDay ? " active" : ""}"
      data-a="day" data-id="${day}" aria-label="${date(day)} · ${count} ${count === 1 ? "evento" : "eventos"}"
      ${day === calDay ? 'aria-current="date"' : ""}>
      ${Number(day.slice(-2))}${count ? `<span class="day-mark" aria-hidden="true"></span>` : ""}
    </button>`;
  }).join("");
  const periodLabel = calModeState === "Mês" ? month
    : calModeState === "Semana" ? date(days[0]).slice(0, 5) + " a " + date(days.at(-1)).slice(0, 5)
    : date(calDay);
  const calendarGrid = days.length > 1
    ? `<div class="calendar">${weekdayHead}${
        '<span aria-hidden="true"></span>'.repeat(new Date(days[0] + "T12:00:00").getDay())
      }${dayButtons}</div>`
    : "";
  return heading("Calendário", '<a class="text-link" href="#10">Cronograma da recuperação →</a>' + btn("event", "Adicionar evento", "", false)) +
    `<div class="control-bar calendar-controls">${controls}</div>` +
    folios(
      `<section class="period-sheet surface" aria-label="Selecionar período">
        <div class="period-heading">
          <button type="button" class="button button--secondary period-button" data-a="period" data-id="-1" aria-label="Período anterior">‹</button>
          <h2>${e(periodLabel)}</h2>
          <button type="button" class="button button--secondary period-button" data-a="period" data-id="1" aria-label="Próximo período">›</button>
        </div>${calendarGrid}
      </section>`,
      panel(calModeState === "Dia" ? "Agenda do dia" : "Agenda do período",
        eventList || empty("Nenhum evento neste período."), btn("ics", "Exportar ICS")),
    );
}
const date = (d) => (d ? d.split("-").reverse().join("/") : "A confirmar");
let simSid = "",
  simRF = {},
  chainDraft = {};
const num = (v) =>
  v == null
    ? "—"
    : v.toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 4,
      });
function simulator() {
  const subject = sub(simSid) || s.subjects[0];
  if (!subject) return heading("Simulador de notas") +
    empty("Adicione uma disciplina para simular sua nota.") +
    '<a class="button" href="#3">Ir para disciplinas</a>';

  simSid = subject.id;
  const result = grade(subject, s.prefs);
  const rf = simRF[subject.id] ?? Math.min(10, result.min ?? 6);
  const selector = fields(
    [choices("simSid", "Disciplina", s.subjects.map((item) => [item.id, item.name]))],
    { simSid },
  );
  const controls = panel("Nota de recuperação",
    selector +
      `<div class="grade-controls">
        <label>Ajustar nota<input id="range" type="range" min="0" max="10" step=".01" value="${rf}"></label>
        <label>Nota<input id="rf" type="number" min="0" max="10" step=".01" value="${rf}"></label>
      </div>` +
      btn("allRF", "Aplicar a todas as recuperações") +
      '<p class="muted">Para registrar a nota oficial, abra a ficha em <a href="#3">Disciplinas</a>.</p>',
  );
  return heading("Simulador de notas", '<a class="text-link" href="#12">Boletim de recuperação →</a>') +
    folios(controls, panel("Resultado projetado", `<div id="projection">${projection(subject, rf)}</div>`)) +
    (subject.chain ? chainPanel(subject) : "");
}
function projection(x, rf) {
  let g = grade(x, s.prefs),
    sim = grade({ ...x, rf }, s.prefs),
    count = s.subjects.filter(
      (z) =>
        grade(z, s.prefs).passed ||
        grade({ ...z, rf: simRF[z.id] ?? (z.id === x.id ? rf : z.rf) }, s.prefs)
          .passed,
    ).length;
  return (
    stats(
      ["RF mínima", g.ma >= 7 ? "Dispensada" : num(g.min)],
      [
        "Meta pessoal",
        num(
          x.target ??
            (g.min == null ? null : Math.min(10, g.min + s.prefs.margin)),
        ),
      ],
      ["MF projetada", num(sim.final)],
      [
        "Falta na MF",
        num(sim.final == null ? null : Math.max(0, 6 - sim.final)),
      ],
    ) +
    row(
      "Aprovações projetadas",
      count +
        " de " +
        s.subjects.length +
        " · " +
        s.subjects.filter((v) => grade(v, s.prefs).passed).length +
        " registradas",
    ) +
    [-1, 0, 1]
      .map((d, i) => {
        let v = Math.max(0, Math.min(10, rf + d)),
          r = grade({ ...x, rf: v }, s.prefs);
        return row(
          ["Pessimista", "Esperado", "Otimista"][i],
          "RF " +
            num(v) +
            " · MF " +
            num(r.final) +
            " · " +
            (r.passed ? "Aprovação projetada" : "Abaixo do critério"),
        );
      })
      .join("")
  );
}
function chainPanel(x) {
  let c = (chainDraft[x.id] ??= structuredClone(x.chain));
  return panel(
    "Atividades do segundo semestre",
    empty(
      "Pesos de N1 e N2 ajustáveis. O valor inicial de 50% para cada é uma hipótese a confirmar.",
    ) +
      c.labels
        .map(
          (t, i) =>
            '<div class="grid">' +
            fields(
              [
                f("v" + i, t, "number", { ...marks }),
                f("w" + i, "Peso (%)", "number", { min: 0, max: 100 }),
              ],
              { ["v" + i]: c.values[i], ["w" + i]: c.weights[i] },
            ) +
            "</div>",
        )
        .join("") +
      fields(
        [
          f("n2", "N2", "number", marks),
          f("n1weight", "Peso de N1 no semestre (%)", "number", {
            min: 0,
            max: 100,
          }),
        ],
        c,
      ) +
      '<div id="chain">' +
      chainResult(x, c) +
      "</div>",
  );
}
function achievements() {
  const { level, title, progress, xp, streak, expeditions } = adventure(s);
  const missionDone = s.missions.some((mission) => mission.done) ||
    s.history.some((entry) => String(entry.key).startsWith("mission"));
  const medals = [
    ["Primeiro passo", "Conclua sua primeira missão.", missionDone],
    ["Dia produtivo", "Conclua sua primeira expedição diária.", expeditions >= 1],
    ["Ritmo de aventura", "Complete 3 expedições diárias.", expeditions >= 3],
    ["Explorador", "Chegue ao rank de aventura 3.", level >= 3],
  ].map(([name, description, earned]) => `<li class="medal-entry">
    <strong>${name}</strong><small${earned ? ' class="status-done"' : ""}>${earned ? "Conquistada · " : ""}${description}</small>
  </li>`).join("");
  const history = s.history.slice().reverse().map((entry) =>
    row(entry.label, date(entry.date) + " · +" + entry.xp + " EXP")
  ).join("");
  const palettes = [
    ["original", "Electro", 0],
    ["rosa", "Alvorada", 100],
    ["aurora", "Brisa", 300],
  ].map(([id, name, minimum]) =>
    `<div class="palette-row">
      <div class="palette-dot" data-palette="${id}" aria-hidden="true"></div>
      <div><strong>${name}</strong><small>${minimum} EXP</small></div>
      ${xp >= minimum ? btn("theme", "Equipar", id) : '<small>Bloqueada</small>'}
    </div>`
  ).join("");
  return heading("Conquistas") +
    folios(
      `<section class="rank-plate surface">
        <h2>Rank de aventura</h2><p class="rank-number">${level}</p>
        <p class="rank-title">${title}</p>
        ${progressMeter("Progresso do rank", progress, RANK_EXP)}
        <p class="muted">${progress} / ${RANK_EXP} EXP para o próximo rank</p>
      </section>` +
      stats(
        ["Expedições concluídas", expeditions],
        ["Dias seguidos", streak],
        ["Missões concluídas", s.missions.filter((mission) => mission.done).length],
        ["Tentativas", s.attempts.length],
        ["Talentos no nível 5", s.subjects.flatMap((item) => item.topics || []).filter((topic) => topic.level === 5).length],
      ) +
      panel("Paletas da expedição", palettes),
      panel("Medalhas", `<ul class="medal-list">${medals}</ul>`) +
      panel("Histórico de evolução", history || empty("As atividades que rendem EXP aparecem aqui.")),
    );
}
function settings() {
  return heading("Configurações") +
    folios(
      panel("Perfil e critérios",
        row(s.name, s.prefs.rule + " · " + s.prefs.decimals + " casas decimais", btn("prefs", "Editar")) +
        row("Imagem da companheira", "PNG, JPEG ou WebP de até 2 MB.",
          btn("portrait", "Escolher imagem") +
          (s.portrait ? btn("removePortrait", "Restaurar Varesa") : ""))),
      panel("Dados neste dispositivo",
        row("Backup do diário", "Inclui registros pessoais e deve ser guardado em local privado.",
          btn("export", "Exportar JSON") + btn("import", "Restaurar backup", "backup")) +
        row("Perfil acadêmico", "Importe seu perfil para preparar o diário.",
          btn("import", "Importar perfil", "profile")) +
        `<p class="model-links"><a href="./data/modelo.json" download>Modelo de perfil</a>
          <a href="./data/questoes.json" download>Modelo de questões</a></p>`) +
      `<section class="reset-note">
        <div><h2>Reiniciar diário</h2><p>Apaga os registros locais e abre a demonstração.</p></div>
        ${btn("reset", "Apagar dados locais")}
      </section>`,
    ) +
    '<p class="app-version">Don’t give up Varesa! · 1.12.1 · Projeto de fã independente.</p>';
}
function download(filename, content, type) {
  let url = URL.createObjectURL(new Blob([content], { type })),
    a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function pick(accept, fn) {
  let el = document.createElement("input");
  el.type = "file";
  el.accept = accept;
  el.onchange = async () => {
    try {
      if (el.files[0]) await fn(el.files[0]);
    } catch (err) {
      notify(err.message);
    }
  };
  el.click();
}
function clock() {
  let c = $("#clock");
  let t = s.focus,
    secs = t
      ? Math.max(0, t.end ? Math.ceil((t.end - Date.now()) / 1000) : t.left)
      : 25 * 60;
  if (c)
    c.textContent =
      (t?.type || "Foco") +
      " · " +
      Math.floor(secs / 60)
        .toString()
        .padStart(2, "0") +
      ":" +
      String(secs % 60).padStart(2, "0");
  if (t && secs === 0) {
    if (t.type === "Foco") award(t.id, "Sessão de estudo concluída", 60);
    s.focus =
      t.type === "Foco"
        ? { ...t, type: "Pausa", end: Date.now() + t.rest * 60000 }
        : null;
    save("Etapa concluída. Respire um pouco!");
  }
}
function missionView(m) {
  let deps = s.missions.find((z) => z.id === m.dependency),
    steps = (m.subtasks || "").split("\n").filter(Boolean);
  show(
    m.title,
    empty(m.description || m.category) +
      row(
        sub(m.sid)?.name || "Geral",
        m.priority + " · " + m.minutes + " min · " + m.xp + " EXP",
      ) +
      row("Prazo", date(m.date)) +
      (deps ? row("Depende de", deps.title) : "") +
      steps
        .map(
          (v, i) =>
            '<label class="check"><input type="checkbox" data-step="' +
            i +
            '" data-m="' +
            m.id +
            '" ' +
            ((m.checked || []).includes(i) ? "checked" : "") +
            ">" +
            e(v) +
            "</label>",
        )
        .join("") +
      empty(m.notes || "") +
      '<div class="actions">' +
      (!m.done
        ? btn("finish", "Concluir", m.id, false)
        : empty("Missão concluída")) +
      btn("editMission", "Editar", m.id) +
      btn("defer", "Adiar", m.id) +
      btn("up", "Mover acima", m.id) +
      btn("down", "Mover abaixo", m.id) +
      btn("deleteMission", "Excluir", m.id) +
      "</div>",
  );
}
async function act(a, id) {
  let m = s.missions.find((x) => x.id === id),
    x = sub(id),
    c = s.contacts.find((z) => z.id === id),
    q = s.questions.find((z) => z.id === id);
  switch (a) {
    case "close":
      dialog.close();
      break;
    case "go":
      location.hash = id;
      break;
    case "availability": {
      let fs = [
        "Domingo",
        "Segunda",
        "Terça",
        "Quarta",
        "Quinta",
        "Sexta",
        "Sábado",
      ].map((d, i) =>
        f("day" + i, d + " (minutos)", "number", {
          min: 0,
          max: 720,
          required: true,
        }),
      );
      edit(
        "Disponibilidade semanal",
        fs,
        Object.fromEntries(
          fs.map((k) => [k.key, s.prefs[k.key] ?? s.prefs.minutes]),
        ),
        (v) => Object.assign(s.prefs, v),
      );
      break;
    }
    case "plan": {
      let [sid, n] = id.split("|"),
        z = sub(sid),
        missing = !z.date || !z.topics?.length,
        t = missing
          ? "Consultar professor · " + z.name
          : "Prática de memória · " + z.name;
      s.events.push({
        id: uid(),
        title: t,
        date: today(),
        type: "Estudo",
        minutes: +n,
      });
      s.missions.push({
        ...mission(t),
        sid,
        category: missing ? "Mundo" : "Diária",
        minutes: +n,
        date: today(),
        description: missing
          ? "Confirmar a data e os conteúdos que ainda faltam."
          : "Responder de memória, conferir e corrigir.",
      });
      save("Sessão e missão adicionadas ao dia.");
      break;
    }
    case "mission":
      missionView(m);
      break;
    case "newMission":
    case "editMission": {
      let v = m || mission("");
      edit("Missão", missionFields(v), v, (data) => {
        let seen = new Set([v.id]),
          dep = data.dependency;
        while (dep) {
          if (seen.has(dep)) throw Error("A dependência formaria um ciclo.");
          seen.add(dep);
          dep = s.missions.find((z) => z.id === dep)?.dependency;
        }
        if (v.subtasks !== data.subtasks) v.checked = [];
        Object.assign(v, data);
        if (!m) s.missions.push(v);
      });
      break;
    }
    case "finish":
      if (
        m.dependency &&
        !s.missions.find((z) => z.id === m.dependency)?.done
      ) {
        notify("Conclua primeiro a missão vinculada.");
        break;
      }
      if (
        (m.subtasks || "")
          .split("\n")
          .filter(Boolean)
          .some((_, i) => !(m.checked || []).includes(i))
      ) {
        notify("Ainda há subtarefas para marcar.");
        break;
      }
      m.done = true;
      award("mission" + id, m.title, m.xp);
      dialog.close();
      save("Missão concluída! +" + m.xp + " EXP");
      break;
    case "up":
    case "down": {
      let i = s.missions.indexOf(m),
        j = Math.max(
          0,
          Math.min(s.missions.length - 1, i + (a === "up" ? -1 : 1)),
        );
      s.missions.splice(i, 1);
      s.missions.splice(j, 0, m);
      dialog.close();
      save("Ordem atualizada.");
      break;
    }
    case "defer":
      edit(
        "Adiar missão",
        [f("defer", "Retomar em", "date", required)],
        { defer: offset(today(), 1) },
        (v) => Object.assign(m, v),
      );
      break;
    case "deleteMission":
      if (confirm("Excluir esta missão e liberar suas dependências?")) {
        s.missions = s.missions.filter((z) => z !== m);
        s.missions.forEach((z) => {
          if (z.dependency === id) z.dependency = "";
        });
        dialog.close();
        save();
      }
      break;
    case "subjectEdit": {
      let z = x || { id: uid() };
      edit("Ficha da disciplina", subFields(), z, (v) => {
        Object.assign(z, v);
        if (!x) s.subjects.push(z);
        if (z.rf != null)
          award("rf" + z.id, "Recuperação realizada · " + z.name, 300);
      });
      break;
    }
    case "topic": {
      let z = sub(detail),
        t = z.topics?.find((k) => k.id === id);
      edit(
        "Talento por conteúdo",
        [
          f("title", "Conteúdo confirmado", "text", required),
          f("level", "Autoavaliação (1–5)", "number", {
            min: 1,
            max: 5,
            required: true,
          }),
        ],
        t || { level: 1 },
        (v) => {
          let k = t || { id: uid() };
          Object.assign(k, v);
          if (!t) (z.topics ??= []).push(k);
          if (k.level === 5)
            award("talent" + k.id, "Talento · " + k.title, 150);
        },
      );
      break;
    }
    case "question": {
      let z = q || { id: uid() };
      edit("Questão", qfields(), z, (v) => {
        validate(
          { version: 1, kind: "questions", questions: [{ ...z, ...v }] },
          "questions",
          s,
        );
        Object.assign(z, v);
        if (!q) s.questions.push(z);
      });
      break;
    }
    case "studyNotes":
      edit(
        "Caderno de estudo",
        [f("studyNotes", "Anotações", "textarea")],
        s,
        (v) => Object.assign(s, v),
      );
      break;
    case "start": {
      let pool = s.questions.filter((z) =>
        id === "due"
          ? z.due && z.due <= today()
          : id === "errors"
            ? z.last === false
            : true,
      );
      if (!pool.length) {
        notify("Nenhuma questão disponível para este treino.");
        break;
      }
      session = {
        id: uid(),
        mode: id,
        ids: pool.slice(0, id === "exam" ? 10 : 20).map((z) => z.id),
        index: 0,
        correct: 0,
        revealed: false,
      };
      render();
      break;
    }
    case "stopPractice":
      session = null;
      render();
      break;
    case "assess":
      record(id === "yes");
      advance();
      break;
    case "advance":
      advance();
      break;
    case "focus": {
      if (s.focus && !confirm("Substituir o temporizador em andamento?")) break;
      edit(
        "Sessão de foco",
        [
          f("minutes", "Foco (minutos)", "number", {
            min: 1,
            max: 90,
            required: true,
          }),
          f("rest", "Pausa (minutos)", "number", {
            min: 1,
            max: 30,
            required: true,
          }),
        ],
        { minutes: 25, rest: 5 },
        (v) => {
          s.focus = {
            ...v,
            id: uid(),
            type: "Foco",
            end: Date.now() + v.minutes * 60000,
          };
        },
      );
      break;
    }
    case "pause":
      if (s.focus.end) {
        s.focus.left = Math.max(
          0,
          Math.ceil((s.focus.end - Date.now()) / 1000),
        );
        s.focus.end = null;
      } else s.focus.end = Date.now() + s.focus.left * 1000;
      save();
      break;
    case "endfocus":
      s.focus = null;
      save();
      break;
    case "contact": {
      let z = c || { id: uid() };
      edit(
        "Ficha do professor",
        [
          selSub(),
          f("name", "Nome do professor"),
          f("channel", "Canal de contato"),
          f("email", "E-mail", "email"),
          choices("status", "Estado", contactStates),
          f("requested", "Informações solicitadas", "textarea"),
          f("reply", "Resposta recebida", "textarea"),
          f("last", "Último contato", "date"),
          f("next", "Próximo acompanhamento", "date"),
          f("materials", "Materiais enviados", "textarea"),
          f("notes", "Observações", "textarea"),
        ],
        z,
        (v) => {
          Object.assign(z, v);
          if (!c) s.contacts.push(z);
          if (
            [
              "Mensagem enviada",
              "Aguardando resposta",
              "Resposta recebida",
              "Resolvido",
            ].includes(v.status)
          )
            award("contact" + z.id, "Contato com professor", 50);
        },
      );
      break;
    }
    case "message": {
      show(
        "Preparar mensagem",
        fields(
          [
            choices("goal", "Objetivo", goals),
            f("message", "Texto para revisar", "textarea"),
          ],
          { message: c.message || message(c, 0) },
        ) +
          '<div class="actions">' +
          btn("draft", "Salvar rascunho", id) +
          btn("copy", "Copiar", id) +
          btn("mail", "Abrir e-mail", id) +
          "</div>",
      );
      sheet.dataset.contact = id;
      break;
    }
    case "draft":
      c.message = sheet.querySelector("textarea").value;
      c.status = "Mensagem preparada";
      dialog.close();
      save("Rascunho salvo.");
      break;
    case "copy":
      await navigator.clipboard.writeText(
        sheet.querySelector("textarea").value,
      );
      notify("Mensagem copiada.");
      break;
    case "mail":
      location.href =
        "mailto:" +
        encodeURIComponent(c.email || "") +
        "?subject=" +
        encodeURIComponent("Recuperação · " + (sub(c.sid)?.name || "")) +
        "&body=" +
        encodeURIComponent(sheet.querySelector("textarea").value);
      break;
    case "day":
      calDay = id;
      calModeState = "Dia";
      render();
      break;
    case "period": {
      let d = new Date(calDay + "T12:00:00");
      if (calModeState === "Mês") {
        d.setDate(1);
        d.setMonth(d.getMonth() + Number(id));
        calDay = today(d);
      } else
        calDay = offset(calDay, Number(id) * (calModeState === "Dia" ? 1 : 7));
      render();
      break;
    }
    case "event": {
      let z = s.events.find((v) => v.id === id);
      edit(
        "Evento",
        [
          f("title", "Título", "text", required),
          choices("type", "Tipo", [
            "Estudo",
            "Descanso",
            "Atividade",
            "Contato",
            "Revisão",
            "Prova",
          ]),
          f("date", "Data", "date", required),
          f("minutes", "Duração estimada (min)", "number", {
            min: 1,
            max: 1440,
          }),
        ],
        z || { date: calDay },
        (v) => {
          if (z) Object.assign(z, v);
          else s.events.push({ ...v, id: uid() });
        },
      );
      if (z)
        sheet.insertAdjacentHTML(
          "beforeend",
          btn("delEvent", "Excluir evento", id),
        );
      break;
    }
    case "delEvent":
      if (confirm("Excluir este evento?")) {
        s.events = s.events.filter((v) => v.id !== id);
        dialog.close();
        save();
      }
      break;
    case "ics": {
      let clean = (v) =>
          String(v)
            .replace(/\\/g, "\\\\")
            .replace(/\r?\n/g, "\\n")
            .replace(/[,;]/g, (c) => "\\" + c),
        lines = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//Varesa//Diario//PT-BR",
          "CALSCALE:GREGORIAN",
        ];
      for (let z of events())
        lines.push(
          "BEGIN:VEVENT",
          "UID:" + clean(z.type + "-" + z.id) + "@varesa.local",
          "DTSTAMP:" +
            new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+/, ""),
          "DTSTART;VALUE=DATE:" + z.date.replaceAll("-", ""),
          "DTEND;VALUE=DATE:" + offset(z.date, 1).replaceAll("-", ""),
          "SUMMARY:" + clean(z.title),
          "END:VEVENT",
        );
      download(
        "agenda.ics",
        [...lines, "END:VCALENDAR", ""].join("\r\n"),
        "text/calendar",
      );
      break;
    }
    case "allRF": {
      let v = Number($("#rf").value);
      s.subjects
        .filter((z) => !grade(z, s.prefs).passed)
        .forEach((z) => (simRF[z.id] = v));
      render();
      notify("Cenário coletivo atualizado.");
      break;
    }
    case "theme":
      localStorage.setItem("varesa-theme", id);
      document.body.dataset.theme = id;
      notify("Paleta equipada.");
      break;
    case "prefs":
      edit(
        "Preferências",
        [
          f("name", "Como quer ser chamado?", "text", required),
          choices("rule", "Critério de cálculo", ["Arredondar", "Truncar"]),
          choices("decimals", "Casas decimais", ["1", "2", "3"]),
          f("margin", "Margem de segurança", "number", {
            step: 0.01,
            min: 0,
            max: 5,
            required: true,
          }),
        ],
        { ...s.prefs, name: s.name },
        (v) => {
          s.name = v.name;
          Object.assign(s.prefs, {
            rule: v.rule,
            decimals: +v.decimals,
            margin: v.margin,
          });
        },
      );
      break;
    case "portrait":
      pick("image/png,image/jpeg,image/webp", async (file) => {
        if (
          file.size > 2e6 ||
          !["image/png", "image/jpeg", "image/webp"].includes(file.type)
        )
          throw Error("Selecione uma imagem compatível de até 2 MB.");
        let reader = new FileReader();
        reader.onload = () => {
          s.portrait = reader.result;
          save("Imagem aplicada.");
        };
        reader.readAsDataURL(file);
      });
      break;
    case "removePortrait":
      delete s.portrait;
      save();
      break;
    case "export":
      download(
        "diario-varesa.private.json",
        JSON.stringify(s, null, 2),
        "application/json",
      );
      break;
    case "import":
      pick(".json,application/json", async (file) => {
        if (file.size > 8e6) throw Error("Limite de 8 MB por arquivo.");
        let obj = JSON.parse(await file.text());
        validate(obj, id, s);
        if (id === "questions") {
          let ids = new Set(s.questions.map((v) => v.id));
          let fresh = obj.questions.filter((v) => !ids.has(v.id));
          s.questions.push(...fresh);
          await save(fresh.length + " questões importadas.");
        } else if (
          confirm(
            "Substituir o diário atual? Exporte antes se quiser mantê-lo.",
          )
        ) {
          s = id === "backup" ? obj : state(obj);
          session = null;
          simRF = {};
          chainDraft = {};
          await save("Importação concluída.");
        }
      });
      break;
    case "reset":
      if (
        confirm(
          "Apagar notas, contatos, questões e todo o histórico deste diário?",
        )
      ) {
        localStorage.removeItem("varesa-theme");
        document.body.dataset.theme = "";
        s = state(await demo());
        s.isDemo = true;
        session = null;
        simRF = {};
        chainDraft = {};
        await save("Diário reiniciado.");
      }
      break;
  }
}
function message(c, i) {
  let text = [
    "Quais conteúdos serão cobrados na recuperação?",
    "Poderia indicar exercícios para praticar?",
    "Poderia me ajudar com esta dúvida: [escreva sua dúvida]?",
    "Poderia confirmar a data e o horário da recuperação?",
    "Por qual conteúdo recomenda que eu comece a estudar?",
    "Existe a possibilidade de refazer alguma atividade?",
    "Agradeço pela orientação e pelo tempo dedicado a me ajudar.",
  ][i];
  return (
    "Olá" +
    (c.name ? ", " + c.name : "") +
    "! Tudo bem?\n\nEstou me preparando para a recuperação de " +
    (sub(c.sid)?.name || "minha disciplina") +
    ". " +
    text +
    (i === 6 ? "" : "\n\nAgradeço desde já pela ajuda!")
  );
}
document.addEventListener("click", (ev) => {
  let b = ev.target.closest("[data-a]");
  if (b) act(b.dataset.a, b.dataset.id).catch((err) => notify(err.message));
  if (ev.target.closest("#sheet a")) dialog.close();
  if (ev.target.closest(".skip")) {
    ev.preventDefault();
    main.focus();
    main.scrollIntoView({ block: "start" });
  }
});
document.addEventListener("change", (ev) => {
  let t = ev.target;
  if (t.name === "goal")
    sheet.querySelector("textarea").value = message(
      s.contacts.find((c) => c.id === sheet.dataset.contact),
      goals.indexOf(t.value),
    );
  if (t.name === "simSid") {
    simSid = t.value;
    render();
  }
  if (t.name === "filter") {
    filter = t.value;
    render();
  }
  if (t.name === "calDay" && t.value) {
    calDay = t.value;
    render();
  }
  if (t.name === "mode") {
    calModeState = t.value;
    render();
  }
  if (t.dataset.step != null) {
    let m = s.missions.find((z) => z.id === t.dataset.m),
      i = +t.dataset.step;
    m.checked = (m.checked || []).filter((v) => v !== i);
    if (t.checked) m.checked.push(i);
    save();
  }
});
main.addEventListener("input", (ev) => {
  let t = ev.target,
    x = sub(simSid);
  if (t.id === "rf" || t.id === "range") {
    if (t.value === "" || !t.validity.valid) return;
    simRF[x.id] = Number(t.value);
    $(t.id === "rf" ? "#range" : "#rf").value = t.value;
    $("#projection").innerHTML = projection(x, +t.value);
  }
  if (page === 7 && /^(v\d|w\d|n2|n1weight)$/.test(t.name)) {
    let c = chainDraft[x.id],
      v = t.value === "" ? NaN : +t.value;
    if (t.name[0] === "v") c.values[+t.name.slice(1)] = v;
    else if (t.name[0] === "w") c.weights[+t.name.slice(1)] = v;
    else c[t.name] = v;
    $("#chain").innerHTML = chainResult(x);
  }
});
main.addEventListener("submit", (ev) => {
  if (ev.target.id !== "practice") return;
  ev.preventDefault();
  let answer = new FormData(ev.target).get("response").trim();
  if (!answer) return notify("Informe sua resposta.");
  let q = s.questions.find((z) => z.id === session.ids[session.index]);
  session.answer = answer;
  session.revealed = true;
  if (q.type === "Numérica" || q.type === "Múltipla escolha") {
    session.ok =
      q.type === "Numérica"
        ? Number(answer.replace(",", ".")) ===
          Number(q.answer.replace(",", "."))
        : answer === q.answer;
    record(session.ok);
    save();
  } else render();
});
function chainResult(x) {
  let c = chainDraft[x.id];
  if (
    c.weights.some((v) => !Number.isFinite(v) || v < 0) ||
    Math.abs(c.weights.reduce((a, b) => a + b, 0) - 100) > 0.00001 ||
    [...c.values, c.n2].some((v) => !Number.isFinite(v) || v < 0 || v > 10) ||
    !(c.n1weight >= 0 && c.n1weight <= 100)
  )
    return empty("Informe notas de 0 a 10 e pesos que totalizem 100%.");
  let n1 = score(
      c.values.reduce((a, v, i) => a + (v * c.weights[i]) / 100, 0),
      s.prefs,
    ),
    s2 = score((n1 * c.n1weight + c.n2 * (100 - c.n1weight)) / 100, s.prefs),
    ma = annual({ ...x, s2, official: null }, s.prefs);
  return stats(
    ["N1", num(n1)],
    ["2º semestre", num(s2)],
    ["MA simulada", num(ma)],
    ["RF mínima", ma >= 7 ? "Dispensada" : num(ma == null ? null : 12 - ma)],
  );
}
const demo = async () => {
  let r = await fetch("./data/demo.json");
  if (!r.ok) throw Error("Demonstração indisponível");
  return r.json();
};
$("#skip-to-main").addEventListener("click", (event) => {
  event.preventDefault();
  main.focus();
});
window.addEventListener("hashchange", () => {
  if (!s) return;
  if (dialog.open) dialog.close();
  render();
  main.scrollTop = 0;
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
try {
  s = await read();
  if (!s) {
    s = state(await demo());
    s.isDemo = true;
    await write(s);
  }
  if (awardExpedition(s)) await write(s);
  document.body.dataset.theme = localStorage.getItem("varesa-theme") || "";
  render();
  setInterval(clock, 1000);
  if ("serviceWorker" in navigator)
    navigator.serviceWorker
      .register("./sw.js")
      .catch(() => notify("Modo offline indisponível neste navegador."));
} catch (err) {
  main.textContent =
    "Não foi possível abrir o diário. Verifique o armazenamento do navegador e recarregue. " +
    err.message;
}
