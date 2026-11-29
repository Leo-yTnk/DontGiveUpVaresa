import { learningContent } from "../data/aprendizagem-2026.mjs";
import { assessment, conceptExtensions } from "../data/trilha-2026.mjs";
import { notebookLesson } from "./notebook.mjs?v=5.2.2";

const intervals = [1, 3, 7, 14];
const dayMs = 864e5;

export function learningBank(key) {
  const lesson = notebookLesson(key);
  if (lesson) return lesson.bank;
  const row = learningContent[key];
  if (!row) return null;
  const [prerequisite, diagnostic, review, retention, writing] = row;
  const short = ([prompt, answer, solution], stage, difficulty) => ({
    key: key + "-" + stage, skill: key, stage, difficulty, prompt, answer: String(answer), solution,
    numeric: typeof answer === "number", short: typeof answer === "string",
  });
  const [prompt, answer, ...rubric] = writing;
  const [testPrompt, testAnswer, testSolution] = assessment[key];
  const options = Array.isArray(testAnswer) ? testAnswer : null;
  return {
    prerequisite,
    extension: conceptExtensions[key],
    diagnostic: short(diagnostic, "diagnostic", 1),
    review: short(review, "consolidation", 3),
    retention: short(retention, "retention", 3),
    assessment: options ?
      { ...short([testPrompt, options[0], testSolution], "assessment", 4), short: false, options: [...options.slice(1), options[0]] } :
      short(assessment[key], "assessment", 4),
    writing: { key: key + "-writing", skill: key, difficulty: 5, prompt, answer, rubric },
  };
}

export function reviewSchedule(attempts, examDate) {
  const evidence = attempts.filter(({ stage, objective }) => objective && ["practice", "final", "consolidation", "retention"].includes(stage));
  const last = evidence.at(-1);
  if (!last) return null;
  let step = 0;
  let countedDay = last.date;
  for (let i = evidence.length - 1; i >= 0; i--) {
    const item = evidence[i];
    if (!item.ok || item.assisted || item.retry) break;
    if (item.stage === "retention" && (i === evidence.length - 1 || item.date !== countedDay)) {
      step++;
      countedDay = item.date;
    }
  }
  const interval = intervals[Math.min(step, intervals.length - 1)];
  const planned = new Date(Date.parse(last.date) + interval * dayMs).toISOString().slice(0, 10);
  return examDate && last.date < examDate && examDate < planned ? examDate : planned;
}

export function skillEvidence(attempts, today, examDate) {
  const measured = attempts.filter(item => item.objective && item.stage !== "diagnostic");
  const independent = measured.filter(item => !item.retry && !item.assisted);
  const successes = new Map();
  for (const item of independent) {
    if (item.ok) successes.set(item.qid, item);
    else successes.clear();
  }
  const dates = new Set([...successes.values()].map(item => item.date));
  const retained = independent.some(item => item.ok && item.stage === "retention" &&
    independent.some(earlier => earlier.ok && earlier.qid !== item.qid && earlier.date < item.date));
  const due = reviewSchedule(attempts, examDate);
  let label = "Não avaliado";
  if (measured.length) label = "Em aprendizagem";
  if (successes.size >= 2) label = "Em consolidação";
  if (successes.size >= 3 && dates.size >= 2 && retained &&
      [...successes.values()].some(item => item.difficulty >= 3)) label = "Dominado";
  if (due && due <= today) label = "Revisão necessária";
  return { label, due, independent: independent.length, correct: independent.filter(item => item.ok).length, retained };
}

export function hintLevels(question, topic) {
  const bank = learningBank(topic.key);
  return [
    bank?.prerequisite ?? "Identifique a ideia principal do enunciado.",
    "Separe o que o enunciado fornece do que ele pede. Escolha uma regra ou um conceito para ligá-los.",
    topic.example ?? "Aplique a regra a um caso mais simples antes de voltar ao enunciado.",
    question.solution ?? question.answer,
  ];
}

