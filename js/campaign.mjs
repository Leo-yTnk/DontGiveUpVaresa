import { acts } from "../data/atos.mjs";
import { correct } from "./learning.mjs?v=5.2.3";
import { learningBank } from "./mastery.mjs?v=5.2.3";
import { exercisePool, activeExercise, assessmentItems, moveMission, validateModernRun, newMissionRun } from "./mission-practice.mjs?v=5.3.0";
import { notebookLesson } from "./notebook.mjs?v=5.2.3";

export const actNames = ["Compreender", "Praticar", "Dominar"];
export const numerals = ["I", "II", "III"];
const dishes = [
  ["mushroom-pizza", "Pizza de cogumelos"], ["cream-of-mushroom-soup", "Creme de cogumelos"],
  ["fruit-tandem-turnovers", "Pastéis de frutas"], ["butter-chicken", "Frango na manteiga"],
  ["fruits-aplenty", "Frutas em abundância"], ["rose-custard", "Creme de rosas"],
];
const artifacts = ["Flor da Horta", "Pluma da Colheita", "Ampulheta de Cobre", "Cálice de Barro", "Tiara de Ramos"];
const talents = ["Ataque normal", "Habilidade elemental", "Supremo"];

export function missions(subjects) {
  const ordered = subjects.flatMap(subject => subject.topics.filter(topic => Object.hasOwn(acts, topic.key) || notebookLesson(topic.key))
    .map(topic => ({ subject, topic })))
    .sort((a,b) => (a.subject.exam?.date ?? "").localeCompare(b.subject.exam?.date ?? "") ||
      a.subject.name.localeCompare(b.subject.name, "pt-BR") || a.topic.key.localeCompare(b.topic.key, "pt-BR", { numeric: true }));
  const legacy = ordered.filter(({ topic }) => Object.hasOwn(acts, topic.key));
  const notebooks = ordered.filter(({ topic, subject }) => subject.id !== "ingles" && notebookLesson(topic.key));
  const english = ordered.filter(({ subject }) => subject.id === "ingles");
  const rewardOrder = new Map([...legacy, ...notebooks, ...english].map(({ topic }, index) => [topic.key, index]));
  return ordered.map((mission, index) => ({ ...mission, index, key: mission.topic.key, rewardIndex: rewardOrder.get(mission.topic.key) }));
}

export const blankRun = () => ({ phase: 0, practice: [], final: [], lastFinal: [], tries: 0, fed: false });
export const runFor = (journal, key) => journal.campaign?.[key] ?? blankRun();
export const modernRunFor = (journal, key) => newMissionRun(journal.campaign?.[key]);
export const visibleAct = run => run.phase === 4 ? 3 : run.phase === 0 ? 0 : run.phase === 1 ? 1 : 2;
const pools = new WeakMap();
export function questionsForMission(mission) {
  if (!pools.has(mission)) {
    const bank = learningBank(mission.key);
    pools.set(mission, exercisePool(mission, questions(mission, false),
      [...questions(mission, true), bank.assessment], [bank.diagnostic, bank.review, bank.retention]));
  }
  return pools.get(mission);
}
export const passMark = total => Math.ceil(total * 2 / 3);
export const score = (answers) => answers.filter(answer => answer.ok).length;

export function questions(mission, final, round = 0) {
  const { key, topic, index } = mission;
  const [extra, ...test] = acts[key] ?? notebookLesson(key).acts;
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

export function campaignQuestion(mission, run, history) {
  if (run.flow === 3) return activeExercise(questionsForMission(mission), mission, run, history);
  const bank = learningBank(mission.key);
  if (run.flow && run.phase === 0 && !run.diagnostic) return bank.diagnostic;
  if (run.phase === 1) return questions(mission, false)[run.practice.length];
  if (run.flow && run.phase === 2) return run.consolidation?.length ? bank.retention : bank.review;
  if (run.phase === 3) {
    return campaignItems(mission, run, true)[run.final.length] ?? (run.flow ? bank.writing : undefined);
  }
}

export function campaignItems(mission, run, final, round = final ? run.tries : 0) {
  if (run.flow === 3) {
    const pool = questionsForMission(mission);
    return final ? assessmentItems(pool, round) : pool.filter(q => q.use === "practice");
  }
  const items = questions(mission, final, round);
  return final && run.flow ? [...items, learningBank(mission.key).assessment] : items;
}

function finishTest(run) {
  run.lastFinal = run.final.slice();
  run.tries++;
  run.phase = score(run.final) >= passMark(run.final.length) ? 4 : 2;
  if (run.flow && run.phase === 2) {
    run.consolidation = [];
    run.resultPending = true;
  }
}

export function questionStage(run) {
  if (run.flow === 3) return run.phase === 3 ? "final" : run.errorReview ? "review" : "practice";
  return ["diagnostic", "practice", "consolidation", "final"][run.phase];
}

export function applyMove(run, mission, action, value = "", assisted = false, history) {
  if (run.flow === 3) return moveMission(questionsForMission(mission), mission, run, action, value, assisted, passMark, history);
  if (action === "diagnose" && run.phase === 0 && !run.accepted) {
    run.flow = 2;
    run.accepted = true;
    run.consolidation = [];
    return true;
  }
  if (run.flow === 2) {
    if (run.resultPending) {
      if (action !== "review-failure") return false;
      run.resultPending = false;
      return true;
    }
    const question = campaignQuestion(mission, run);
    if (action === "read" && !run.diagnostic) return false;
    if (action === "test" && !run.consolidation.some(item => item.ok)) return false;
    if (action === "answer" && question && !run.pendingFeedback && (run.phase !== 2 || run.consolidation.length < 2)) {
      if (!value.trim() || value.length > (question.rubric ? 1600 : 100) ||
          (question.options && !question.options.includes(value))) return false;
      const answer = { value, ok: correct(question, value), assisted: Boolean(assisted) && run.phase === 1 };
      if (run.phase === 0) {
        run.diagnostic = answer;
      } else if (run.phase === 1) {
        run.practice.push(answer);
        run.pendingFeedback = true;
        if (run.practice.length === questions(mission, false).length) run.phase = 2;
      } else if (run.phase === 2) {
        run.consolidation.push(answer);
      } else if (question.rubric) {
        run.writing = value;
        finishTest(run);
      } else {
        run.final.push(answer);
      }
      return true;
    }
    if (action === "retry-consolidation" && run.phase === 2 && run.consolidation.length === 2 &&
        !run.consolidation.some(item => item.ok)) {
      run.consolidation = [];
      return true;
    }
    if (action === "answer") return false;
  }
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
        finishTest(run);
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
// Existing diaries reach level 90 after the original number of meals.
export const mealGoal = Object.keys(acts).length;

export function inventory(all, journal) {
  const won = all.filter(m => runFor(journal, m.key).phase === 4);
  const stocked = won.filter(m => !runFor(journal, m.key).fed);
  const fed = won.length - stocked.length;
  const goal = Math.min(mealGoal, all.length);
  const level = goal ? Math.min(90, 1 + Math.floor(89 * fed / goal)) : 1;
  const ascensions = [20,40,50,60,70,80].filter(cap => level > cap).length;
  const gear = [new Map(), new Map(), new Map()];
  for (const mission of won) {
    const { item, kind } = reward(mission.rewardIndex ?? mission.index);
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
    if (r?.flow === 3 && mission) {
      validateModernRun(questionsForMission(mission), r, passMark);
      if (r.previous?.flow === 3) throw Error("Histórico de missão incompatível.");
      if (r.previous) validateCampaign({ [key]: r.previous }, subjects);
      continue;
    }
    const validSheet = (sheet, final, round) => {
      const items = campaignItems(mission, r, final, round);
      return Array.isArray(sheet) && sheet.length <= items.length &&
        sheet.every((a,i) => a && typeof a.value === "string" && a.value.length <= 100 &&
          a.ok === correct(items[i], a.value) && (a.assisted === undefined || typeof a.assisted === "boolean"));
    };
    if (!mission || !r || !Number.isInteger(r.phase) || r.phase < 0 || r.phase > 4 ||
      !Number.isSafeInteger(r.tries) || r.tries < 0 || typeof r.fed !== "boolean" ||
      !validSheet(r.practice, false, 0) || !validSheet(r.lastFinal,true, Math.max(0,r.tries-1)) ||
      !validSheet(r.final,true, r.phase === 3 ? r.tries : Math.max(0,r.tries-1)) ||
      (r.phase >= 2 && ![2, 4].includes(r.practice.length)) || (r.phase === 1 && r.practice.length >= 4) ||
      (r.phase === 3 && r.final.length >= 6 && r.flow !== 2) ||
      (r.phase === 4 && (!(r.flow ? [campaignItems(mission, r, true).length] : [3, 6]).includes(r.lastFinal.length) ||
        score(r.lastFinal) < passMark(r.lastFinal.length))) ||
      (r.results !== undefined && (!Array.isArray(r.results) || r.results.length > r.tries ||
        r.results.some(item => !item || !Number.isInteger(item.correct) || !Number.isInteger(item.total) ||
          item.total < 1 || item.total > campaignItems(mission, r, true).length || item.correct < 0 || item.correct > item.total ||
          (item.date !== undefined && (typeof item.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)))))) ||
      (r.fed && r.phase !== 4)) throw Error("Há um ato incompatível neste backup.");
    if (r.flow !== undefined) {
      const bank = learningBank(key);
      const valid = (item, question) => item && typeof item.value === "string" && item.value.length <= 100 &&
        item.value.trim() && item.ok === correct(question, item.value);
      if (r.flow !== 2 || (r.diagnostic ? !valid(r.diagnostic, bank.diagnostic) : r.phase !== 0) ||
          !Array.isArray(r.consolidation) || r.consolidation.length > 2 ||
          (r.consolidation.length && r.phase < 2) ||
          !r.consolidation.every((item, i) => valid(item, i ? bank.retention : bank.review)) ||
          (r.writing !== undefined && (typeof r.writing !== "string" || r.writing.length > 1600)) ||
          (r.resultPending !== undefined && typeof r.resultPending !== "boolean") ||
          (r.resultPending && (r.phase !== 2 || !r.tries || r.consolidation.length)))
        throw Error("Há dados de aprendizagem incompatíveis neste backup.");
    }
  }
}
