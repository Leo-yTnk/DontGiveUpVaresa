import { exp, offset, today } from "./core.mjs";

export const DAILY_REWARD = 60;
export const DAILY_TARGET = 2;
export const RANK_EXP = 300;
const dailyKey = (day) => "daily:" + day;

export function expedition(state, day = today()) {
  const history = state.history.filter((entry) => entry.date === day);
  const goals = [
    { label: "Concluir uma missão", href: "#2", done: history.some((entry) => String(entry.key).startsWith("mission")) },
    { label: "Conferir um exercício", href: "#4", done: state.attempts.some((entry) => entry.date === day) },
    { label: "Completar uma sessão de foco", href: "#4", done: history.some((entry) =>
      entry.label === "Sessão de estudo concluída" && !String(entry.key).startsWith("mission")) },
  ];
  return {
    goals,
    progress: Math.min(DAILY_TARGET, goals.filter((goal) => goal.done).length),
    rewarded: history.some((entry) => entry.key === dailyKey(day)),
  };
}

export function awardExpedition(state, day = today()) {
  const { progress, rewarded } = expedition(state, day);
  if (rewarded || progress < DAILY_TARGET) return 0;
  state.history.push({ key: dailyKey(day), label: "Expedição diária concluída", date: day, xp: DAILY_REWARD });
  return DAILY_REWARD;
}

export function adventure(state, day = today()) {
  const xp = exp(state);
  const level = 1 + Math.floor(xp / RANK_EXP);
  const completedDays = new Set(state.history
    .filter((entry) => entry.key === dailyKey(entry.date))
    .map((entry) => entry.date));
  let streak = 0;
  let cursor = completedDays.has(day) ? day : offset(day, -1);
  while (completedDays.has(cursor)) {
    streak++;
    cursor = offset(cursor, -1);
  }
  return {
    xp,
    level,
    title: level >= 5 ? "Guardião" : level >= 3 ? "Explorador" : level === 2 ? "Batedor" : "Aprendiz",
    progress: xp % RANK_EXP,
    streak,
    expeditions: completedDays.size,
  };
}
