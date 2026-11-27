import {
  today,
  offset,
  score,
  annual,
  grade,
  uid,
  state,
  exp,
  rankSubjects,
  safeText as e,
  mission,
} from "./core.mjs";
import { read, write } from "./store.mjs";
import { f, fields, values, choices, marks, required } from "./forms.mjs";
import { validate } from "./validate.mjs";
const $ = (q) => document.querySelector(q),
  main = $("main"),
  view = $("#view"),
  bookIndex = $(".book-index"),
  sectionTitle = $("#section-title"),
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
];
const sections = {
  home: [0],
  plan: [2, 6, 1],
  study: [4, 3, 5, 7],
  more: [8, 9],
};
const sectionLabels = { plan: "Planejamento", study: "Estudos", more: "Meu diário" };
const icons = [
  "M3 11 12 3l9 8v10h-6v-7H9v7H3Z",
  "M3 4q6-2 9 2 4-4 9-2v15q-5-2-9 2-4-4-9-2Zm9 2v15",
  "m5 3 14 0v18l-7-4-7 4Z",
  "m2 8 10-5 10 5-10 5Zm4 3v6l6 3 6-3v-6",
  "m3 20 3-13 6-5 6 5 3 13Zm5 0v-8l4-3 4 3v8",
  "M3 4h18v13H9l-6 4ZM7 9h10",
  "M3 6h18v15H3Zm4-4v7m10-7v7M3 11h18",
  "M3 19h18M5 15l5-6 4 3 6-8",
  "m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z",
  "M3 7h18M3 17h18M8 3v8m8 2v8",
];
const icon = (i) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' +
  icons[i] +
  '"/></svg>';
const link = (i, withIcon = false) =>
  '<a href="#' +
  i +
  '" ' +
  (page === i ? 'aria-current="page"' : "") +
  ">" +
  (withIcon ? icon(i) : "") +
  e(pages[i]) +
  "</a>";
let s,
  page = 0,
  detail = "",
  saving = Promise.resolve(),
  submitFn,
  noticeTimer,
  session = null,
  filter = "Todas";
const btn = (action, label, id = "", light = true) =>
  '<button type="button" class="' +
  (light ? "light" : "") +
  '" data-a="' +
  action +
  '" data-id="' +
  e(id) +
  '">' +
  e(label) +
  "</button>";
const panel = (title, body) =>
  '<section class="panel"><h2>' + e(title) + "</h2>" + body + "</section>";
const empty = (t) => '<p class="muted">' + e(t) + "</p>",
  kicker = (t) => '<div class="eyebrow">' + e(t) + "</div>";
const row = (a, b = "", actions = "") =>
  '<div class="row"><div><strong>' +
  e(a) +
  "</strong><br><small>" +
  e(b) +
  '</small></div><div class="actions">' +
  actions +
  "</div></div>";
const statistic = (label, value) =>
  '<div><span class="eyebrow">' +
  e(label) +
  "</span><strong>" +
  e(value) +
  "</strong></div>";
const stats = (...pairs) =>
  '<section class="stats">' +
  pairs.map((x) => statistic(...x)).join("") +
  "</section>";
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
  let snapshot = structuredClone(s);
  saving = saving
    .catch(() => {})
    .then(() => write(snapshot))
    .catch(() => {
      notify("Falha ao salvar. Exporte um backup antes de fechar.");
      throw Error("IndexedDB");
    });
  render();
  if (msg) notify(msg);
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
const heading = (title) => "<h1>" + e(title) + "</h1>";
function render() {
  let [p, id] = location.hash.slice(1).split("/");
  page = Number(p) || 0;
  if (!pages[page]) page = 0;
  detail = id || "";
  const [section, destinations] = Object.entries(sections).find(([, ids]) =>
    ids.includes(page),
  );
  for (const control of $("#nav").children) {
    if (control.dataset.section === section)
      control.setAttribute("aria-current", page === destinations[0] ? "page" : "true");
    else control.removeAttribute("aria-current");
  }
  bookIndex.hidden = section === "home";
  sectionNav.innerHTML = bookIndex.hidden ? "" : destinations.map((i) => link(i, true)).join("");
  sectionTitle.textContent = sectionLabels[section] ?? "";
  document.querySelector(".book").dataset.section = section;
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
  ][page]();
  if (section === "home" && s.portrait) {
    const portrait = view.querySelector("[data-portrait]");
    portrait.src = s.portrait;
    portrait.alt = "Imagem da companheira escolhida pelo estudante";
  }
  clock();
}
const active = () =>
  s.missions.filter(
    (m) =>
      !m.done &&
      (!m.dependency || s.missions.find((z) => z.id === m.dependency)?.done),
  );
function journalSummary() {
  const xp = exp(s), level = 1 + Math.floor(xp / 300);
  const passed = s.subjects.filter((x) => grade(x, s.prefs).passed).length;
  return (
    '<section class="journal-summary" aria-labelledby="adventure-progress-title">' +
    '<div class="portrait-mount"><img class="journal-portrait" src="./assets/varesa.webp" width="633" height="1000" data-portrait alt="Varesa, personagem de Genshin Impact"></div>' +
    '<h2 id="adventure-progress-title">Rank de aventura</h2>' +
    '<p class="rank-value"><strong>' + level + '</strong><span>' + xp + ' EXP total</span></p>' +
    '<progress aria-label="EXP para o próximo rank" value="' + (xp % 300) + '" max="300"></progress>' +
    '<p class="rank-caption">' + (xp % 300) + ' / 300 EXP para o próximo rank</p>' +
    '<dl><div><dt>Disciplinas aprovadas</dt><dd>' + passed + ' / ' + s.subjects.length + '</dd></div>' +
    '<div><dt>Em recuperação</dt><dd>' + (s.subjects.length - passed) + '</dd></div></dl>' +
    '<a href="#8">Ver conquistas</a></section>'
  );
}
function home() {
  let next = rankSubjects(s)
      .filter((x) => x.date >= today())
      .sort((a, b) => a.date.localeCompare(b.date))[0],
    ms = active()
      .filter((m) => !m.defer || m.defer <= today())
      .sort(
        (a, b) =>
          ["Alta", "Média", "Baixa"].indexOf(a.priority) -
          ["Alta", "Média", "Baixa"].indexOf(b.priority),
      ),
    h = s.history.filter((x) => x.date === today()),
    msg = h.length
      ? "Olha o caminho que você já abriu hoje. Uma pausa também cabe na aventura."
      : next
        ? "Já temos um destino no mapa. Vamos praticar um conteúdo de cada vez?"
        : [
            "Uma missão de cada vez. Vamos conseguir!",
            "Respira. Escolha um desafio pequeno e eu vou com você.",
            "Até as grandes travessias começam com um passo curtinho.",
          ][new Date().getDate() % 3];
  return (
    '<section class="welcome" aria-labelledby="welcome-title"><p class="welcome-date">' +
    e(new Intl.DateTimeFormat("pt-BR", { dateStyle: "full" }).format(new Date())) +
    '</p><h1 id="welcome-title">Olá, ' + e(s.name) + '!</h1>' +
    '<p class="welcome-message">' + e(msg) + '</p>' +
    (s.isDemo
      ? '<p class="demo-line">Demonstração com notas fictícias. <a href="#9">Importar meu perfil</a></p>'
      : "") +
    '</section><div class="dashboard-grid"><section class="mission-ledger" aria-labelledby="mission-ledger-title">' +
    '<header><h2 id="mission-ledger-title">Missões prioritárias</h2><a href="#2">Ver todas</a></header>' +
    (ms.length
      ? '<ul>' + ms.slice(0, 2).map((m, i) =>
          '<li><div class="mission-note">' +
          (i === 0 ? '<small class="next-mission-label">Próximo passo</small>' : '') +
          '<h3>' + e(m.title) + '</h3><small>' + e(m.category + ' · ' + m.minutes + ' min') +
          '</small></div><div class="mission-footer"><span class="mission-exp">' + e(m.xp) + ' EXP</span>' +
          btn("mission", "Abrir", m.id, i !== 0) + '</div></li>',
        ).join("") + '</ul>'
      : empty("Nenhuma missão pendente para hoje.") + btn("go", "Começar a praticar", "4", false)) +
    '</section>' +
    journalSummary() +
    '<section class="journal-agenda" aria-labelledby="journal-agenda-title">' +
    '<h2 id="journal-agenda-title">Agenda</h2>' +
    '<article class="agenda-card"><div class="agenda-note"><h3>Próxima prova</h3><p>' +
    (next ? e(next.name + " · " + date(next.date)) : "Nenhuma data confirmada") +
    '</p></div>' +
    (next ? '<div class="agenda-footer">' + btn("go", "Ver disciplina", "3/" + next.id) + '</div>' : '') +
    '</article><article class="agenda-card"><div class="agenda-note"><h3>Hoje</h3><p>' +
    h.length + " atividades com EXP<br>" +
    events().filter((x) => x.date === today()).length + " eventos" +
    '</p></div><div class="agenda-footer">' + btn("go", "Calendário", "6") +
    '</div></article></section></div>'
  );
}
const avail = () => s.prefs["day" + new Date().getDay()] ?? s.prefs.minutes;
function manual() {
  let remaining = Math.max(
      0,
      avail() -
        s.events
          .filter((v) => v.date === today() && v.type === "Estudo")
          .reduce((a, v) => a + v.minutes, 0),
    ),
    recs = [];
  for (let x of rankSubjects(s)) {
    if (remaining <= 0) break;
    let minutes = Math.min(25, remaining),
      missing = !x.date || !x.topics?.length,
      title = missing
        ? "Confirmar " +
          [!x.date ? "data" : "", !x.topics?.length ? "conteúdos" : ""]
            .filter(Boolean)
            .join(" e ") +
          " com o professor"
        : "Praticar de memória · " +
          [...x.topics].sort((a, b) => a.level - b.level)[0].title;
    recs.push(
      row(
        x.name,
        title + " · " + minutes + " min",
        btn("plan", "Planejar", x.id + "|" + minutes),
      ),
    );
    remaining -= minutes;
  }
  return (
    heading("Roteiro de estudo") +
    panel(
      "Tempo disponível",
      row(
        "Hoje",
        avail() + " minutos disponíveis",
        btn("availability", "Editar semana"),
      ),
    ) +
    panel(
      "Roteiro recomendado",
      recs.join("") ||
        empty(
          "Seu tempo disponível já está reservado. Você pode descansar ou ajustar a semana.",
        ),
    ) +
    panel(
      "Método de estudo",
      "<ol><li>Tente responder sem consultar o material.</li><li>Confira a resolução e registre a origem do erro.</li><li>Refaça o item em outra sessão. A área de prática marca a próxima revisão.</li></ol>",
    )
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
  let ms = s.missions.filter(
    (m) => filter === "Todas" || m.category === filter,
  );
  return (
    heading("Missões") +
    btn("newMission", "Criar missão", "", false) +
    fields(
      [
        choices("filter", "Categoria", [
          "Todas",
          "Arconte",
          "História",
          "Diária",
          "Mundo",
        ]),
      ],
      { filter },
    ) +
    panel(
      "Diário de missões",
      ms
        .map((m) =>
          row(
            (m.done ? "✓ " : "") + m.title,
            [
              m.category,
              m.priority,
              m.minutes + " min",
              m.xp + " EXP",
              m.defer ? "Adiada até " + date(m.defer) : "",
            ]
              .filter(Boolean)
              .join(" · "),
            btn("mission", "Abrir", m.id),
          ),
        )
        .join("") || empty("Nenhuma missão nesta categoria."),
    )
  );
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
  let x = sub(detail);
  if (!x)
    return (
      heading("Disciplinas") +
      btn("subjectEdit", "Adicionar disciplina", "", false) +
      (s.subjects.length
        ? '<div class="subject-archive">' +
          s.subjects.map((subject) => {
            const element = subject.element;
            const elementIcon = { Electro: 7, Anemo: 1, Geo: 4, Hydro: 3, Cryo: 8, Pyro: 2, Dendro: 0 }[element] ?? 8;
            const passed = grade(subject, s.prefs).passed;
            return (
              '<a class="subject-tile" data-element="' + e(element) + '" href="#3/' + e(subject.id) + '">' +
              '<span class="subject-tile-element">' + icon(elementIcon) + e(element) + '</span>' +
              '<h2>' + e(subject.name) + '</h2>' +
              '<span class="subject-tile-footer"><span>' +
              (passed ? "Aprovada" : "Em acompanhamento") + '</span><span>MA ' + num(annual(subject, s.prefs)) + '</span></span></a>'
            );
          }).join("") + "</div>"
        : empty("Adicione uma disciplina para começar seu arquivo."))
    );
  let g = grade(x, s.prefs),
    t = s.contacts.find((c) => c.sid === x.id);
  return (
    btn("go", "← Disciplinas", "3") +
    '<div class="element-band">' +
    icon(
      { Electro: 7, Anemo: 1, Geo: 4, Hydro: 3, Cryo: 8, Pyro: 2, Dendro: 0 }[
        x.element
      ] ?? 8,
    ) +
    "<div>" +
    kicker(x.element) + heading(x.name) +
    "</div></div>" +
    stats(
      ["Média anual", num(g.ma)],
      ["RF mínima", g.ma >= 7 ? "Dispensada" : num(g.min)],
      [
        "Meta pessoal",
        num(
          x.target ??
            (g.min != null ? Math.min(10, g.min + s.prefs.margin) : null),
        ),
      ],
      ["RF registrada", num(x.rf)],
    ) +
    btn("subjectEdit", "Editar disciplina", x.id, false) +
    panel(
      "Preparação",
      row("Prova", date(x.date)) +
        row("Professor", t?.name || "A confirmar", btn("go", "Contatos", "5")) +
        row("Materiais", x.materials || "Ainda sem materiais.") +
        row("Dúvidas", x.doubts || "Nenhuma dúvida registrada."),
    ) +
    panel(
      "Talentos por conteúdo",
      (x.topics || [])
        .map((z) =>
          row(
            z.title,
            "Autoavaliação " + z.level + "/5 · " + performance(x.id, z.title),
            btn("topic", "Editar", z.id),
          ),
        )
        .join("") + btn("topic", "Adicionar conteúdo"),
    ) +
    panel(
      "Missões relacionadas",
      s.missions
        .filter((m) => m.sid === x.id)
        .map((m) =>
          row(
            m.title,
            m.done ? "Concluída" : "Pendente",
            btn("mission", "Abrir", m.id),
          ),
        )
        .join("") || empty("Nenhuma missão vinculada."),
    ) +
    panel("Histórico de exercícios e simulados", attemptList(x.id))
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
  let errors = s.questions.filter((q) => q.last === false),
    due = s.questions.filter((q) => q.due && q.due <= today());
  return (
    heading("Prática") +
    panel(
      "Modo de foco",
      '<div class="timer" id="clock"></div><div class="actions">' +
        btn(
          "focus",
          s.focus ? "Configurar sessão" : "Iniciar sessão",
          "",
          false,
        ) +
        (s.focus
          ? btn("pause", s.focus.end ? "Pausar" : "Retomar") +
            btn("endfocus", "Encerrar")
          : "") +
        "</div>",
    ) +
    (session
      ? practice()
      : panel(
          "Treino de recuperação ativa",
          '<div class="actions">' +
            btn("start", "Praticar", "normal", false) +
            btn("start", "Simulado", "exam") +
            btn("start", "Revisões de hoje (" + due.length + ")", "due") +
            btn("start", "Rever erros (" + errors.length + ")", "errors") +
            "</div>",
        )) +
    panel(
      "Banco de questões",
      btn("question", "Cadastrar questão") +
        btn("import", "Importar JSON", "questions") +
        s.questions
          .map((q) =>
            row(
              q.prompt,
              (sub(q.sid)?.name || "") + " · " + q.type,
              btn("question", "Editar", q.id),
            ),
          )
          .join(""),
    ) +
    panel(
      "Caderno de estudo",
      empty(
        s.studyNotes || "Guarde uma explicação com suas próprias palavras.",
      ) + btn("studyNotes", "Editar anotações"),
    ) +
    panel("Últimas tentativas", attemptList())
  );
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
  return panel(
    "Desafio em andamento",
    body + btn("stopPractice", "Encerrar treino"),
  );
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
  return (
    heading("Professores") +
    btn("contact", "Adicionar professor", "", false) +
    panel(
      "Acompanhamentos",
      s.contacts
        .map((c) =>
          row(
            c.name || "Professor a identificar",
            (sub(c.sid)?.name || "") + " · " + c.status,
            btn("contact", "Editar", c.id) + btn("message", "Mensagem", c.id),
          ),
        )
        .join("") ||
        empty(
          "Cadastre um professor e a disciplina para preparar seu primeiro contato.",
        ),
    )
  );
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
  let ev = events(),
    days = period(),
    items = ev.filter((x) => days.includes(x.date));
  return (
    heading("Calendário") +
    fields(
      [
        choices("mode", "Visualização", ["Dia", "Semana", "Mês"]),
        f("calDay", "Data de referência", "date"),
      ],
      { mode: calModeState, calDay },
    ) +
    '<div class="actions">' +
    btn("period", "Anterior", "-1") +
    btn("period", "Próximo", "1") +
    btn("event", "Adicionar evento", "", false) +
    btn("ics", "Exportar ICS") +
    "</div>" +
    (days.length > 1
      ? '<div class="calendar">' +
        ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
          .map((x) => "<small>" + x + "</small>")
          .join("") +
        "<i></i>".repeat(new Date(days[0] + "T12:00:00").getDay()) +
        days
          .map(
            (d) =>
              '<button class="day ' +
              (d === calDay ? "active" : "") +
              '" data-a="day" data-id="' +
              d +
              '">' +
              Number(d.slice(-2)) +
              "<small>" +
              "●".repeat(Math.min(3, ev.filter((x) => x.date === d).length)) +
              "</small></button>",
          )
          .join("") +
        "</div>"
      : "") +
    panel(
      "Agenda do período",
      items
        .map((x) =>
          row(
            x.title,
            date(x.date) +
              " · " +
              x.type +
              (x.minutes ? " · " + x.minutes + " min" : ""),
            s.events.includes(x) ? btn("event", "Editar", x.id) : "",
          ),
        )
        .join("") ||
        empty("Período livre. Adicione uma sessão ou um descanso."),
    )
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
  let x = sub(simSid) || s.subjects[0];
  if (!x)
    return (
      heading("Simulador de notas") +
      empty("Adicione uma disciplina.")
    );
  simSid = x.id;
  let g = grade(x, s.prefs),
    rf = simRF[x.id] ?? Math.min(10, g.min ?? 6);
  return (
    heading("Simulador de notas") +
    fields(
      [
        choices(
          "simSid",
          "Disciplina",
          s.subjects.map((z) => [z.id, z.name]),
        ),
      ],
      { simSid },
    ) +
    panel(
      "Projetar recuperação",
      '<label>Nota simulada<input id="range" type="range" min="0" max="10" step=".01" value="' +
        rf +
        '"></label><label>RF numérica<input id="rf" type="number" min="0" max="10" step=".01" value="' +
        rf +
        '"></label>' +
        btn("allRF", "Aplicar esta nota a todas as recuperações") +
        '<div id="projection">' +
        projection(x, rf) +
        "</div>",
    ) +
    (x.chain ? chainPanel(x) : "") +
    empty(
      "As projeções não alteram notas registradas. Registre a RF oficial em Disciplinas.",
    )
  );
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
  let xp = exp(s);
  return (
    heading("Conquistas") +
    panel(
      "Rank " + (1 + Math.floor(xp / 300)),
      '<progress aria-label="Progresso do rank" max="300" value="' +
        (xp % 300) +
        '"></progress>' +
        empty((xp % 300) + " / 300 EXP para o próximo rank"),
    ) +
    stats(
      ["Missões concluídas", s.missions.filter((m) => m.done).length],
      ["Tentativas", s.attempts.length],
      [
        "Talentos no nível 5",
        s.subjects.flatMap((x) => x.topics || []).filter((x) => x.level === 5)
          .length,
      ],
    ) +
    panel(
      "Paletas da expedição",
      [
        ["original", "Electro", 0],
        ["rosa", "Alvorada", 100],
        ["aurora", "Brisa", 300],
      ]
        .map(([k, t, n]) =>
          row(t, n + " EXP", xp >= n ? btn("theme", "Equipar", k) : ""),
        )
        .join(""),
    ) +
    panel(
      "Histórico de evolução",
      s.history
        .slice()
        .reverse()
        .map((h) => row(h.label, date(h.date) + " · +" + h.xp + " EXP"))
        .join("") ||
        empty("A primeira missão concluída ficará registrada aqui."),
    )
  );
}
function settings() {
  return (
    heading("Configurações") +
    panel(
      "Perfil e critérios",
      row(
        s.name,
        s.prefs.rule + " · " + s.prefs.decimals + " casas decimais",
        btn("prefs", "Editar"),
      ) +
        row(
          "Imagem da companheira",
          "PNG, JPEG ou WebP local, até 2 MB.",
          btn("portrait", "Escolher imagem") +
            (s.portrait ? btn("removePortrait", "Restaurar Varesa") : ""),
        ),
    ) +
    panel(
      "Dados neste dispositivo",
      empty(
        "O backup pode conter notas, dúvidas e contatos pessoais. Guarde-o em local privado.",
      ) +
        btn("export", "Exportar backup JSON") +
        btn("import", "Restaurar backup", "backup") +
        btn("import", "Importar perfil acadêmico", "profile") +
        '<p><a class="sheetlink" href="./data/modelo.json" download>Baixar modelo de perfil</a> · <a class="sheetlink" href="./data/questoes.json" download>Modelo de questões</a></p>',
    ) +
    panel(
      "Reiniciar diário",
      empty(
        "Apaga os registros deste dispositivo e retorna à demonstração fictícia.",
      ) + btn("reset", "Apagar dados locais"),
    ) +
    empty(
      "Don’t give up Varesa! · 1.5.1 · Projeto de fã independente, sem vínculo com a HoYoverse.",
    )
  );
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
