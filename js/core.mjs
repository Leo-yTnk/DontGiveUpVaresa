export const today = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
export function offset(day, n) {
  let d = new Date(day + "T12:00:00");
  d.setDate(d.getDate() + n);
  return today(d);
}
export const score = (v, p = {}) => {
  let k = 10 ** (p.decimals ?? 2);
  return (p.rule === "Truncar" ? Math.floor : Math.round)(v * k + 1e-8) / k;
};
export const annual = (s, p) =>
  s.official ??
  (s.s1 != null && s.s2 != null ? score((s.s1 + 2 * s.s2) / 3, p) : null);
export function grade(s, p) {
  let ma = annual(s, p),
    final = ma != null && s.rf != null ? score((ma + s.rf) / 2, p) : null;
  return {
    ma,
    final,
    min: ma == null ? null : score(12 - ma, { decimals: 4 }),
    passed: ma != null && (ma >= 7 || (final != null && final >= 6)),
  };
}
export const uid = () => crypto.randomUUID();
export const initial = [
  "Confirmar as datas de todas as recuperações",
  "Solicitar os conteúdos cobrados",
  "Pedir materiais de revisão",
  "Solicitar exercícios recomendados",
  "Verificar possibilidades de refazer atividades zeradas",
  "Confirmar os critérios de aprovação",
  "Organizar o cronograma de estudos",
];
export function mission(title, i = 0) {
  return {
    id: uid(),
    title,
    category: "Mundo",
    description: "O despertar da determinação",
    priority: "Alta",
    minutes: 10,
    xp: i === 2 ? 30 : 20,
    done: false,
    subtasks: "",
    notes: "",
  };
}
export function state(profile) {
  return {
    version: 1,
    kind: "backup",
    name: profile.name,
    subjects: profile.subjects,
    missions: initial.map(mission),
    questions: [],
    contacts: [],
    events: [],
    attempts: [],
    history: [],
    prefs: { minutes: 30, margin: 0.5, decimals: 2, rule: "Arredondar" },
    focus: null,
  };
}
export const exp = (s) => s.history.reduce((a, b) => a + b.xp, 0);
export function rankSubjects(s) {
  let day = today();
  return s.subjects
    .filter((x) => !grade(x, s.prefs).passed)
    .map((x) => {
      let days = x.date
          ? (Date.parse(x.date) - Date.parse(day)) / 864e5
          : Infinity,
        attempts = s.attempts.filter((a) => a.sid === x.id).slice(-5),
        rate = attempts.length
          ? attempts.filter((a) => a.ok).length / attempts.length
          : 0.5;
      let due = s.questions.filter(
        (q) => q.sid === x.id && q.due && q.due <= day,
      ).length;
      return {
        x,
        priority:
          (days >= 0 ? 25 / (1 + days / 4) : 0) +
          (grade(x, s.prefs).min ?? 0) +
          Number(x.difficulty || 3) +
          (1 - rate) * 6 +
          due +
          5 -
          (x.topics || []).reduce((a, b) => a + b.level, 0) /
            Math.max(1, x.topics?.length || 0),
      };
    })
    .sort((a, b) => b.priority - a.priority)
    .map((o) => o.x);
}
export const safeText = (v) =>
  String(v ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
