import { notebooks } from "../data/cadernos-2026.mjs?v=5.2.3";
import { notebookAssessment, notebookExercises } from "../data/exercicios-cadernos-2026.mjs?v=5.2.3";

const lessons = new Map();

function exercise([prompt, expected, solution], extra = {}) {
  if (Array.isArray(expected)) {
    return { prompt, options: [...expected.slice(1), expected[0]], answer: expected[0], solution, ...extra };
  }
  return { prompt, answer: String(expected), solution,
    numeric: typeof expected === "number", short: typeof expected === "string", ...extra };
}

export const notebookGuides = Object.fromEntries(Object.entries(notebooks).map(([id, guide]) => {
  const sections = guide.sections.map((chapter, index) => {
    const key = id + "-" + (index + 1);
    const { title, concepts, visual, example, check, apply, recall, writing } = chapter;
    const [diagnostic, secondPractice, firstTest, secondTest, review, retention] = notebookExercises[id][index];
    const explain = (item, concept) => [...item, concepts[concept][1]];
    const spelling = key === "portugues-3" ? { spelling: true } : {};
    const staged = (item, stage, difficulty, concept) => exercise(explain(item, concept),
      { ...spelling, key: key + "-" + stage, skill: key, stage, difficulty });
    const bank = {
      prerequisite: concepts[0][0] + ".",
      diagnostic: staged(diagnostic, "diagnostic", 1, 0),
      review: staged(review, "consolidation", 3, 0),
      retention: staged(retention, "retention", 3, 1),
      assessment: exercise(notebookAssessment[id][index], { key: key + "-assessment", skill: key, stage: "assessment", difficulty: 4 }),
      writing: { key: key + "-writing", skill: key, difficulty: 5, prompt: writing[0], answer: writing[1], rubric: writing.slice(2) },
    };
    const answer = String(recall[1]);
    const recallExplanation = "Resposta esperada: " + answer + ". " + concepts[0][1];
    const topic = {
      key, title, noteHeadings: concepts.map(([label]) => label), notes: concepts.map(([, note]) => note),
      visual, example, question: recall[0], answer: recallExplanation,
      questions: [
        exercise(check, { key: key + "-check" }),
        exercise(apply, { key: key + "-apply" }),
        exercise([...recall, recallExplanation], { ...spelling, key: key + "-recall" }),
        bank.review, bank.retention,
      ],
    };
    lessons.set(key, {
      bank,
      acts: [secondPractice, firstTest, secondTest].map((item, i) => exercise(explain(item, i % 2),
        { ...spelling, key: key + "-act-" + i })),
    });
    return topic;
  });
  return [id, { ...guide, sections }];
}));

export const notebookLesson = key => lessons.get(key);
