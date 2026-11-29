export const disciplines = {
  fiscal: "Contabilidade Fiscal",
  estatistica: "Estatística",
  tecnologia: "Tecnologias digitais",
  historia: "História",
  portugues: "Língua Portuguesa",
  geografia: "Geografia",
  jogos: "Gamificação para Aulas Práticas",
  ciencias: "Ciências",
  juridico: "Jurídico",
  ingles: "Língua Inglesa",
  processos: "Gestão de Processo e Excelência",
  matematica: "Matemática",
  educacao: "Educação Financeira",
  economia: "Economia e Matemática Financeira",
};

const slots = [
  ["07:00", "07:50"],
  ["07:50", "08:40"],
  ["09:10", "10:00"],
  ["10:00", "10:50"],
  ["10:50", "11:40"],
  ["12:40", "13:30"],
  ["13:30", "14:20"],
  ["14:20", "15:10"],
];

// Each row follows the eight class periods in the coordination schedule.
export const schoolDays = [
  ["2026-11-27", ["fiscal", "estatistica", "tecnologia", null, "historia", "portugues", "geografia"]],
  ["2026-11-30", [null, "jogos", "portugues", "ciencias", "juridico", "juridico!", "ingles", "historia!"]],
  ["2026-12-01", ["processos", "estatistica!", "tecnologia!", "jogos!", "ciencias", "matematica", "matematica", "portugues"]],
  ["2026-12-02", [null, "portugues!", "educacao", "economia", "ingles!", "matematica", "geografia!"]],
  ["2026-12-03", ["economia!", "fiscal", "matematica", null, "educacao!", "ciencias!"]],
  ["2026-12-04", ["processos!", "matematica!", "fiscal!"]],
].map(([date, classes]) => ({
  date,
  entries: classes.flatMap((entry, index) => {
    if (!entry) return [];
    const subject = entry.replace("!", "");
    const period = index + 1;
    const [start, end] = slots[index];
    const type = entry.endsWith("!") ? "Prova" : "Aula";
    const room = subject === "juridico" ? "Jurídico 8"
      : subject === "fiscal" ? (date === "2026-12-03" ? "Contabilidade Paulo 8ab" : "Contabilidade Cícero 8ab")
      : "";
    return [{ id: `rec-${date}-${period}`, date, subject, period, start, end, type, room, title: disciplines[subject] }];
  }),
}));

export const schoolEvents = schoolDays.flatMap(({ entries }) => entries);

// Keep only the subjects in recovery and the annual averages used by the formula.
export const recoveryMarks = [
  ["matematica", 4.36],
  ["estatistica", 5.06],
  ["economia", 5.57],
  ["processos", 6.56],
  ["ingles", 6.62],
  ["fiscal", 6.64],
  ["portugues", 6.70],
  ["juridico", 6.73],
  ["ciencias", 6.78],
];

export const breaks = [
  { start: "08:40", end: "09:10", title: "Intervalo" },
  { start: "11:40", end: "12:40", title: "Almoço" },
];

const normalize = (name) => name.trim().normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
export const isRemovedSubject = (name) => /\bgestao (?:de|do) varejo\b/.test(normalize(name));
export function schoolSubject(name) {
  const normalized = normalize(name);
  if (normalized.includes("contabilidade fiscal")) return "fiscal";
  if (normalized.includes("economia e matematica financeira") || normalized.includes("economia e mercado de capitais")) return "economia";
  if (normalized === "gpe") return "processos";
  return Object.keys(disciplines).find((id) => normalize(disciplines[id]) === normalized);
}

