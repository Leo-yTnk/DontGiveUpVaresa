import { correct } from "./learning.mjs?v=5.2.3";
import { additionalQuestions } from "../data/banco-5-3.mjs?v=5.3.0";

const prioritySubjects = new Set(["matematica", "portugues", "ingles"]);

export function exercisePool(mission, practice, assessment, reinforcement) {
  const pack = (question, use, index) => ({
    ...question, id: question.key ?? mission.key + "-" + use + "-" + (index + 1),
    type: question.type ?? (question.options ? "single" : "short"),
    objective: question.objective ?? "Fundamentos do tema",
    difficulty: question.difficulty ?? (use === "assessment" ? 3 : 1),
    use,
  });
  const old = [...practice.map((q, i) => pack(q, "practice", i)),
    ...assessment.filter(q => q.options || q.short || q.numeric).map((q, i) => pack(q, "assessment", i))];
  const extra = additionalQuestions[mission.key] ?? [];
  const reserves = new Set(old.filter(q => q.use === "assessment").map(q => q.prompt));
  const review = reinforcement.filter(q => q && !reserves.has(q.prompt) && (q.options || q.short || q.numeric));
  const rows = [...old, ...review.map((q, i) => pack({ ...q, difficulty: i + 2 }, "practice", old.length + i)), ...extra.map((q, i) => pack(q, q.use, i))];
  return Array.from(new Map(rows.map(q => [q.prompt, q])).values());
}

const clean = (answer, exact = true) => {
  const value = String(answer).replaceAll("’", "\'").normalize(exact ? "NFC" : "NFD").trim().replace(/\s+/g, " ").toLowerCase();
  return (exact ? value : value.replace(/\p{M}/gu, "")).replace(/[.!?]+$/, "");
};

export function gradeExercise(q, value) {
  if (["multiple", "matching", "ordering"].includes(q.type)) {
    let values;
    try { values = JSON.parse(value); } catch { return false; }
    if (!Array.isArray(values) || values.some(item => typeof item !== "string") || values.length !== q.answer.length) return false;
    if (q.type === "multiple") return new Set(values).size === q.answer.length && values.every(item => q.answer.includes(item));
    return values.every((item, i) => item === q.answer[i]);
  }
  if (q.options) return q.answer === value;
  if (q.numeric) return correct(q, value);
  const normalize = answer => {
    const output = clean(answer, q.exact ?? Boolean(q.spelling || q.type !== "short"));
    return /^matematica-/.test(q.id) ? output.replace(/\s+/g, "").replace(/−/g, "-") : output;
  };
  return [q.answer, ...(q.accepted ?? [])].some(answer => normalize(answer) === normalize(value));
}

export function displayAnswer(q, value) {
  if (!Array.isArray(q.answer)) return value;
  let parts;
  try { parts = JSON.parse(value); } catch { return value; }
  return Array.isArray(parts) ? parts
    .map((part, i) => q.type === "matching" ? q.items[i] + " → " + part : part).join(" · ") : value;
}

export function newMissionRun(old) {
  if (old?.flow === 3 || old?.phase === 4) return old;
  return {
    flow: 3, accepted: Boolean(old?.accepted || old?.phase > 0), phase: old?.phase > 0 ? 1 : 0,
    practice: [], corrections: [], queue: [], final: [], lastFinal: [], errorReview: false,
    tries: old?.tries ?? 0, fed: false, results: old?.results ?? [],
    ...(old ? { previous: old } : {}),
  };
}

function choosePractice(pool, run, mission, history = []) {
  const practices = pool.filter(q => q.use === "practice");
  const attempted = new Set(run.practice.map(a => a.id));
  const pending = practices.filter(q => !attempted.has(q.id));
  const covered = new Set(practices.filter(q => attempted.has(q.id)).map(q => q.objective));
  const unseen = pending.filter(q => !covered.has(q.objective));
  const minimum = Math.min(practices.length, prioritySubjects.has(mission.subject.id) ? 10 : 5);
  const needsReinforcement = run.practice.length < minimum + 2 &&
    run.practice.filter(a => !a.ok).length >= Math.ceil(minimum * 0.4);
  if (run.practice.length >= minimum && !unseen.length && !needsReinforcement) return;
  const last = practices.find(q => q.id === run.practice.at(-1)?.id);
  const mistakes = new Set(practices.filter(q => [...history, ...run.practice].some(a => (a.id ?? a.qid) === q.id && !a.ok)).map(q => q.objective));
  const level = Math.min(4, 1 + Math.floor(run.practice.filter(a => a.ok).length / 3));
  const candidates = run.practice.length >= minimum ? (unseen.length ? unseen : pending.filter(q => mistakes.has(q.objective))) : pending;
  return [...candidates].sort((a,b) =>
    Number(covered.has(a.objective)) - Number(covered.has(b.objective)) ||
    Math.abs(a.difficulty - level) - Math.abs(b.difficulty - level) ||
    Number(mistakes.has(b.objective)) - Number(mistakes.has(a.objective)) ||
    Number(a.type === last?.type) - Number(b.type === last?.type))[0];
}

export function practiceTarget(pool, mission) {
  const practices = pool.filter(q => q.use === "practice");
  return Math.min(practices.length, Math.max(new Set(practices.map(q => q.objective)).size,
    prioritySubjects.has(mission.subject.id) ? 10 : 5));
}

export function assessmentItems(pool, round = 0) {
  const reserved = pool.filter(q => q.use === "assessment");
  const offset = reserved.length > 8 ? (round * 3) % reserved.length : 0;
  const available = [...reserved.slice(offset), ...reserved.slice(0, offset)];
  const covered = new Set();
  const selected = available.filter(q => {
    if (covered.has(q.objective)) return false;
    covered.add(q.objective);
    return true;
  });
  selected.push(...available.filter(q => !selected.includes(q)).sort((a,b) => b.difficulty - a.difficulty));
  return selected.slice(0, 8).sort((a,b) => a.difficulty - b.difficulty);
}

export function activeExercise(pool, mission, run, history) {
  if (run.phase === 3) return assessmentItems(pool, run.tries)[run.final.length];
  if (run.phase !== 1) return;
  return run.errorReview ? pool.find(q => q.id === run.queue[0]) : choosePractice(pool, run, mission, history);
}

export function moveMission(pool, mission, run, action, value, assisted, passMark, history) {
  if (action === "accept" && !run.accepted && run.phase === 0) { run.accepted = true; return true; }
  if ((action === "read" && run.accepted || action === "study") && run.phase === 0) {
    run.accepted = true; run.phase = 1; return true;
  }
  if (action === "review-errors" && run.phase === 1 && !run.pendingFeedback && !run.errorReview &&
      run.queue.length && !choosePractice(pool, run, mission)) { run.errorReview = true; return true; }
  if (action === "feedback" && run.pendingFeedback) {
    delete run.pendingFeedback;
    if (!run.queue.length && !choosePractice(pool, run, mission)) run.phase = 2;
    return true;
  }
  if (action === "test" && run.phase === 2) { run.phase = 3; run.final = []; return true; }
  if (action === "feed" && run.phase === 4 && !run.fed) { run.fed = true; return true; }
  if (action !== "answer" || run.pendingFeedback) return false;
  const question = activeExercise(pool, mission, run, history);
  if (!question || typeof value !== "string" || !value.trim() || value.length > 1800) return false;
  const record = { id: question.id, value, ok: gradeExercise(question, value), assisted: Boolean(assisted && run.phase === 1) };
  if (run.phase === 3) {
    run.final.push(record);
    if (run.final.length === assessmentItems(pool, run.tries).length) {
      run.lastFinal = run.final.slice();
      run.tries++;
      run.phase = run.final.filter(a => a.ok).length >= passMark(run.final.length) ? 4 : 2;
    }
  } else {
    if (run.errorReview) {
      run.corrections.push(record);
      run.queue.shift();
      if (!record.ok) {
        run.queue.push(question.id);
      } else if (question.difficulty >= 3 && run.practice.some(a => a.id === question.id && !a.ok)) {
        const used = new Set([...run.practice, ...run.corrections].map(a => a.id));
        const equivalent = pool.find(q => q.use === "practice" && q.objective === question.objective &&
          !used.has(q.id) && !run.queue.includes(q.id));
        if (equivalent) run.queue.push(equivalent.id);
      }
    } else {
      run.practice.push(record);
      if (!record.ok) run.queue.push(question.id);
    }
    run.pendingFeedback = record;
  }
  return true;
}

export function validateModernRun(pool, run, passMark) {
  const byId = new Map(pool.map(q => [q.id, q]));
  const isAttempt = (q, entry) => q && entry && entry.id === q.id && typeof entry.value === "string" &&
    entry.value.trim() && entry.value.length <= 1800 && typeof entry.assisted === "boolean" &&
    entry.ok === gradeExercise(q, entry.value);
  const practice = entry => byId.get(entry?.id)?.use === "practice" && isAttempt(byId.get(entry.id), entry);
  const sheet = (rows, round) => Array.isArray(rows) && rows.every((entry, index) => isAttempt(assessmentItems(pool, round)[index], entry));
  if (!Number.isInteger(run.phase) || run.phase < 0 || run.phase > 4 ||
      !Number.isSafeInteger(run.tries) || run.tries < 0 || typeof run.accepted !== "boolean" ||
      typeof run.fed !== "boolean" || (run.fed && run.phase !== 4) ||
      typeof run.errorReview !== "boolean" || !Array.isArray(run.practice) || !run.practice.every(practice) ||
      new Set(run.practice.map(entry => entry.id)).size !== run.practice.length ||
      !Array.isArray(run.corrections) || !run.corrections.every(practice) ||
      !Array.isArray(run.queue) || new Set(run.queue).size !== run.queue.length ||
      !run.queue.every(id => byId.get(id)?.use === "practice" && (run.errorReview || run.practice.some(entry => entry.id === id && !entry.ok))) ||
      !Array.isArray(run.results) || run.results.length > run.tries ||
      !run.results.every(result => result && Number.isInteger(result.correct) && Number.isInteger(result.total) &&
        result.correct >= 0 && result.correct <= result.total && result.total > 0 && result.total <= 8 &&
        (result.date === undefined || /^\d{4}-\d{2}-\d{2}$/.test(result.date))) ||
      !sheet(run.final, run.phase === 3 ? run.tries : Math.max(0, run.tries - 1)) ||
      !sheet(run.lastFinal, Math.max(0, run.tries - 1)) ||
      (run.pendingFeedback && (run.phase !== 1 || JSON.stringify(run.pendingFeedback) !==
        JSON.stringify((run.errorReview ? run.corrections : run.practice).at(-1)))) ||
      (run.phase >= 2 && run.queue.length) || (run.phase === 4 &&
        (run.lastFinal.length !== assessmentItems(pool, run.tries - 1).length ||
          run.lastFinal.filter(a => a.ok).length < passMark(run.lastFinal.length)))) {
    throw Error("Há um ato incompatível neste backup.");
  }
}
