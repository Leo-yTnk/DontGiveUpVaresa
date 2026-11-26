const fail = (message) => {
  throw Error("Arquivo inválido. " + message);
};
const check = (condition, message) => {
  if (!condition) fail(message);
};
const text = (x, max = 12000) => typeof x === "string" && x.length <= max;
const id = (x) =>
  text(x, 96) &&
  /^[a-zA-Z0-9_-]+$/.test(x) &&
  !["__proto__", "constructor", "prototype"].includes(x);
const number = (x, min, max) =>
  typeof x === "number" && Number.isFinite(x) && x >= min && x <= max;
function list(rows, key = "id") {
  check(
    Array.isArray(rows) && rows.length <= 30000,
    "Lista ausente ou extensa.",
  );
  let seen = new Set();
  for (let row of rows) {
    check(
      row && typeof row === "object" && !Array.isArray(row),
      "Registro inválido.",
    );
    if (key) {
      check(
        id(row[key]) && !seen.has(row[key]),
        "Identificador inválido ou repetido.",
      );
      seen.add(row[key]);
    }
  }
}
function clean(value, depth = 0) {
  check(depth <= 12, "Estrutura profunda demais.");
  if (value && typeof value === "object")
    for (let [k, v] of Object.entries(value)) {
      check(
        !["__proto__", "prototype", "constructor"].includes(k),
        "Chave inválida.",
      );
      clean(v, depth + 1);
    }
}
export function validate(data, kind, current) {
  clean(data);
  check(
    data?.kind === kind && data.version === 1,
    "Tipo ou versão incompatível.",
  );
  let subs = kind === "questions" ? current.subjects : data.subjects;
  list(subs);
  check(subs.length > 0, "Inclua uma disciplina.");
  let ids = new Set(subs.map((x) => x.id));
  for (let x of subs) {
    check(
      text(x.name, 200) && x.name.trim() && text(x.element, 20),
      "Nome ou elemento inválido.",
    );
    for (let k of ["s1", "s2", "official", "rf", "target"])
      check(x[k] == null || number(x[k], 0, 10), "Nota fora de 0–10.");
    if (x.topics) {
      list(x.topics);
      for (let t of x.topics)
        check(text(t.title) && number(t.level, 1, 5), "Talento inválido.");
    }
    if (x.chain) {
      let c = x.chain;
      check(
        Array.isArray(c.labels) &&
          c.labels.length === 3 &&
          c.labels.every((v) => text(v)) &&
          Array.isArray(c.values) &&
          c.values.length === 3 &&
          c.values.every((v) => number(v, 0, 10)) &&
          Array.isArray(c.weights) &&
          c.weights.length === 3 &&
          c.weights.every((v) => number(v, 0, 100)) &&
          number(c.n2, 0, 10) &&
          number(c.n1weight, 0, 100),
        "Composição de N1 inválida.",
      );
    }
  }
  if (kind !== "questions")
    check(text(data.name, 200), "Nome do perfil inválido.");
  if (kind === "profile") return;
  list(data.questions);
  for (let q of data.questions) {
    check(
      ids.has(q.sid) &&
        text(q.prompt) &&
        q.prompt.trim() &&
        text(q.answer) &&
        q.answer.trim() &&
        ["Numérica", "Discursiva", "Flashcard", "Múltipla escolha"].includes(
          q.type,
        ),
      "Questão incompleta ou disciplina desconhecida.",
    );
    if (q.type === "Múltipla escolha") {
      let o = String(q.options || "")
        .split("\n")
        .map((v) => v.trim())
        .filter(Boolean);
      check(
        o.length >= 2 && o.includes(q.answer),
        "Inclua alternativas e copie uma delas para o gabarito.",
      );
    }
    if (q.type === "Numérica")
      check(
        Number.isFinite(Number(q.answer.replace(",", "."))),
        "Gabarito numérico inválido.",
      );
  }
  if (kind === "questions") return;
  for (let k of ["missions", "events", "attempts", "contacts"]) list(data[k]);
  list(data.history, null);
  check(
    data.prefs &&
      number(data.prefs.minutes, 0, 720) &&
      number(data.prefs.margin, 0, 5) &&
      [1, 2, 3].includes(data.prefs.decimals) &&
      ["Truncar", "Arredondar"].includes(data.prefs.rule),
    "Preferências inválidas.",
  );
  for (let m of data.missions)
    check(
      text(m.title) &&
        text(m.subtasks ?? "") &&
        number(m.xp, 0, 300) &&
        number(m.minutes, 1, 600) &&
        (!m.checked || Array.isArray(m.checked)),
      "Missão inválida.",
    );
  for (let h of data.history)
    check(text(h.label) && number(h.xp, 0, 300), "Histórico inválido.");
  for (let c of data.contacts)
    check(ids.has(c.sid), "Professor sem disciplina.");
  for (let o of [
    ...subs,
    ...data.missions,
    ...data.events,
    ...data.contacts,
    ...data.history,
    ...data.attempts,
    ...data.questions,
  ])
    for (let k of ["date", "next", "due", "defer", "last"]) {
      if (k === "last" && typeof o[k] === "boolean") continue;
      if (o[k])
        check(
          typeof o[k] === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(o[k]) &&
            Number.isFinite(Date.parse(o[k])),
          "Data inválida.",
        );
    }
  for (let o of data.events)
    check(text(o.title) && o.date, "Evento sem data ou título.");
  if (data.portrait)
    check(
      typeof data.portrait === "string" &&
        /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(
          data.portrait,
        ),
      "Imagem incompatível.",
    );
}
