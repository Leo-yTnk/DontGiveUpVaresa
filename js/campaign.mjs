import { acts } from "../data/atos.mjs";
import { correct } from "./learning.mjs?v=4.2.0";

export const actNames = ["Leitura", "Prática", "Revisão", "Teste final"];
export const numerals = ["I", "II", "III", "IV"];
const dishes = [
  ["🥧", "Torta de legumes"], ["🍲", "Caldo de abóbora"], ["🥞", "Panquecas de frutas"],
  ["🍛", "Arroz de especiarias"], ["🥗", "Salada da colheita"], ["🍮", "Flã de baunilha"],
];
const artifacts = ["Flor da Horta", "Pluma da Colheita", "Ampulheta de Cobre", "Cálice de Barro", "Tiara de Ramos"];
const talents = ["Ataque normal", "Habilidade elemental", "Supremo"];

export function missions(subjects) {
  return subjects.flatMap(subject => subject.topics.filter(topic => Object.hasOwn(acts, topic.key))
    .map(topic => ({ subject, topic })))
    .sort((a,b) => (a.subject.exam?.date ?? "").localeCompare(b.subject.exam?.date ?? "") ||
      a.subject.name.localeCompare(b.subject.name, "pt-BR") || a.topic.key.localeCompare(b.topic.key))
    .map((mission, index) => ({ ...mission, index, key: mission.topic.key }));
}

export const blankRun = () => ({ phase: 0, practice: [], final: [], lastFinal: [], tries: 0, fed: false });
export const runFor = (journal, key) => journal.campaign?.[key] ?? blankRun();
export const passMark = total => Math.ceil(total * 2 / 3);
export const score = (answers) => answers.filter(answer => answer.ok).length;

export function questions(mission, final, round = 0) {
  const { key, topic, index } = mission;
  const [extra, ...test] = acts[key];
  const base = final ? [topic.questions.find(q => q.key === key + "-apply"), ...test] :
    [topic.questions.find(q => q.key === key + "-check"), extra];
  const added = topic.questions.filter(question => question.challenge);
  const offset = round % base.length;
  const rotated = final ? [...base.slice(offset), ...base.slice(0, offset), ...added.slice(2)] :
    [...base, ...added.slice(0, 2)];
  return rotated.map((question, i) => {
    if (!question.options) return question;
    const offset = (index + i + round + 1) % question.options.length;
    return { ...question, options: [...question.options.slice(offset), ...question.options.slice(0, offset)] };
  });
}

export function applyMove(run, mission, action, value = "") {
  if (action === "study" && run.phase === 0) {
    run.accepted = true;
    run.startedPhase = 1;
    run.phase = 1;
  } else if (action === "begin" && run.phase === 0 && !run.accepted) {
    run.accepted = true;
    run.startedPhase = 0;
  } else if (action === "accept" && run.phase === 0 && !run.accepted) {
    run.accepted = true;
    run.startedPhase = -1;
  } else if (action === "start" && run.phase < 4 && !run.pendingFeedback) {
    run.accepted = true;
    run.startedPhase = run.phase;
  } else if (action === "feedback" && run.pendingFeedback) {
    run.pendingFeedback = false;
  } else if (action === "read" && run.phase === 0) run.phase = 1;
  else if (action === "test" && run.phase === 2) {
    run.phase = 3;
    run.final = [];
  } else if (action === "feed" && run.phase === 4 && !run.fed) run.fed = true;
  else if (action === "answer" && !run.pendingFeedback && (run.phase === 1 || run.phase === 3)) {
    const final = run.phase === 3;
    const sheet = final ? run.final : run.practice;
    const items = questions(mission, final, final ? run.tries : 0);
    const question = items[sheet.length];
    if (!question || !value.trim() || value.length > 100 || (question.options && !question.options.includes(value))) return false;
    sheet.push({ value, ok: correct(question, value) });
    if (!final && run.accepted) run.pendingFeedback = true;
    if (sheet.length === items.length) {
      if (!final) run.phase = 2;
      else {
        run.lastFinal = sheet.slice();
        run.tries++;
        run.phase = score(sheet) >= passMark(sheet.length) ? 4 : 2;
      }
    }
  } else return false;
  return true;
}

export function reward(index) {
  const kind = index % 3;
  const item = kind === 0 ? artifacts[Math.floor(index / 3) % artifacts.length] :
    kind === 1 ? "Catalisador da Colheita" : talents[Math.floor(index / 3) % talents.length];
  return { dish: dishes[index % dishes.length], item, kind };
}
export function inventory(all, journal) {
  const won = all.filter(m => runFor(journal, m.key).phase === 4);
  const stocked = won.filter(m => !runFor(journal, m.key).fed);
  const fed = won.length - stocked.length;
  const level = all.length ? Math.min(90, 1 + Math.floor(89 * fed / all.length)) : 1;
  const ascensions = [20,40,50,60,70,80].filter(cap => level > cap).length;
  const gear = [new Map(), new Map(), new Map()];
  for (const mission of won) {
    const { item, kind } = reward(mission.index);
    gear[kind].set(item, (gear[kind].get(item) ?? 0) + 1);
  }
  return { won, stocked, fed, level, ascensions, crystals: won.length - ascensions, gear };
}
export function validateCampaign(saved, subjects) {
  if (saved === undefined) return;
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) throw Error("Dados de missões inválidos.");
  const byKey = new Map(missions(subjects).map(m => [m.key, m]));
  for (const [key, r] of Object.entries(saved)) {
    const mission = byKey.get(key);
    const validSheet = (sheet, final, round) => Array.isArray(sheet) && sheet.length <= questions(mission, final, round).length &&
      sheet.every((a,i) => a && typeof a.value === "string" && a.value.length <= 100 &&
        a.ok === correct(questions(mission, final, round)[i], a.value));
    if (!mission || !r || !Number.isInteger(r.phase) || r.phase < 0 || r.phase > 4 ||
      !Number.isSafeInteger(r.tries) || r.tries < 0 || typeof r.fed !== "boolean" ||
      !validSheet(r.practice, false, 0) || !validSheet(r.lastFinal,true, Math.max(0,r.tries-1)) ||
      !validSheet(r.final,true, r.phase === 3 ? r.tries : Math.max(0,r.tries-1)) ||
      (r.phase >= 2 && ![2, 4].includes(r.practice.length)) || (r.phase === 1 && r.practice.length >= 4) ||
      (r.phase === 3 && r.final.length >= 6) ||
      (r.phase === 4 && (![3, 6].includes(r.lastFinal.length) || score(r.lastFinal) < passMark(r.lastFinal.length))) ||
      (r.results !== undefined && (!Array.isArray(r.results) || r.results.length > r.tries ||
        r.results.some(item => !item || !Number.isInteger(item.correct) || !Number.isInteger(item.total) ||
          item.total < 1 || item.total > questions(mission, true).length || item.correct < 0 || item.correct > item.total ||
          (item.date !== undefined && (typeof item.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)))))) ||
      (r.fed && r.phase !== 4)) throw Error("Há um ato incompatível neste backup.");
  }
}
