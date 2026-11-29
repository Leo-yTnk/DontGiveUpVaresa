import { extraQuestions } from "../data/desafios.mjs";
import { annual, grade } from "./core.mjs";
import { disciplines, isRemovedSubject, recoveryMarks, schoolEvents, schoolSubject } from "../data/recuperacao-2026.mjs?v=5.2.2";
import { studyGuides } from "../data/resumos-2026.mjs";
import { examples, practice, transfer } from "../data/pratica-2026.mjs?v=3.0.0";
import { learningBank, reviewSchedule, skillEvidence } from "./mastery.mjs?v=5.2.3";
import { notebookGuides } from "./notebook.mjs?v=5.2.3";

export const timeZone = "America/Sao_Paulo";
const dateFormat = new Intl.DateTimeFormat("sv-SE", { timeZone });
export const studyDay = (date = new Date()) => dateFormat.format(date);
const dayMs = 864e5;
const daysBetween = (a, b) => (Date.parse(b) - Date.parse(a)) / dayMs;
const norm = (text) => String(text ?? "").trim().normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const weekDay = (day) => new Date(day + "T12:00:00Z").getUTCDay();

export const marks = new Map(recoveryMarks);
export const exams = schoolEvents.filter((event) => event.type === "Prova");
export const examTime = (exam) => new Date(exam.date + "T" + exam.start + ":00-03:00");
export const upcoming = (now, ids = marks) => exams.filter((exam) => ids.has(exam.subject) && examTime(exam) >= now);
export const emptyJournal = () => ({ version: 1, sessions: {}, attempts: [], completed: [], active: null });

export function catalog(profile, { includeAll = false, includeRemoved = false } = {}) {
  const list = Object.entries(disciplines).map(([id, name]) => {
    const notebook = notebookGuides[id];
    if (notebook) {
      return { id, name, guide: notebook, exam: exams.find(exam => exam.subject === id),
        topics: notebook.sections.map(topic => ({ ...topic, questions: [...topic.questions] })) };
    }
    const guide = studyGuides[id];
    const topics = (guide?.sections ?? []).map((section, index) => {
      const [prompt, options, solution] = practice[id][index];
      const key = id + "-" + (index + 1);
      // Rotate the correct choice deterministically without changing saved answers.
      const shift = (index + name.length) % options.length;
      const choices = [...options.slice(shift), ...options.slice(0, shift)];
      const [challenge, values, explanation] = transfer[id][index];
      const alternatives = Array.isArray(values);
      const rotation = (shift + 1) % options.length;
      const bank = learningBank(key);
      return {
        ...section, key, example: examples[id][index], important: id === "economia" && index === 2,
        questions: [
          { key: key + "-check", prompt, options: choices, answer: options[0], solution },
          { key: key + "-recall", prompt: section.question, answer: section.answer },
          { key: key + "-apply", prompt: challenge, answer: alternatives ? values[0] : values, solution: explanation,
            ...(alternatives ? { options: [...values.slice(rotation), ...values.slice(0, rotation)] } : { numeric: true }) },
          ...extraQuestions(key).map((question, i) => {
            const offset = (index + i + 1) % (question.options?.length ?? 1);
            return { ...question, key: key + "-challenge-" + (i + 1), challenge: true,
              ...(question.options ? { options: [...question.options.slice(offset), ...question.options.slice(0, offset)] } : {}) };
          }),
          ...(bank ? [bank.review, bank.retention] : []),
        ],
      };
    });
    return { id, name, guide, exam: exams.find((exam) => exam.subject === id), topics };
  });
  for (const original of (profile?.isDemo ? [] : profile?.subjects ?? [])) {
    const removed = isRemovedSubject(original.name);
    if (removed && !includeRemoved) continue;
    const id = removed ? "varejo" : schoolSubject(original.name) ?? "local-" + original.id;
    let subject = list.find((item) => item.id === id);
    if (!subject) {
      subject = { id, name: original.name, topics: [] };
      list.push(subject);
    }
    subject.official = original;
    const questions = (profile.questions ?? []).filter((question) => question.sid === original.id);
    const groups = new Map();
    for (const topic of original.topics ?? []) groups.set(topic.title, []);
    for (const question of questions) {
      const name = question.topic || "Questões salvas";
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push({
        key: "saved-" + question.id, legacy: question,
        prompt: question.prompt, answer: question.answer, solution: question.solution,
        options: question.type === "Múltipla escolha" ? question.options.split("\n").map((value) => value.trim()).filter(Boolean) : undefined,
        numeric: question.type === "Numérica",
      });
    }
    [...groups].forEach(([title, questions], index) => {
      const existing = subject.topics.find((topic) => norm(topic.title) === norm(title));
      if (existing) existing.questions.push(...questions);
      else subject.topics.push({ key: "local-" + original.id + "-" + index, title, notes: [], questions });
    });
  }
  return includeAll ? list : list.filter((subject) => {
    const { ma } = marksFor(subject, profile);
    return ma != null && ma < 7;
  });
}

export function marksFor(subject, profile) {
  const official = annual(subject.official ?? {}, profile?.prefs) ?? marks.get(subject.id);
  return grade({ official, rf: subject.official?.rf }, profile?.prefs);
}

export const isObjective = (question) => Boolean(question.options || question.numeric || question.short);

export function correct(question, answer) {
  if (question.options) return answer === question.answer;
  if (question.spelling) return answer.trim().normalize("NFC").toLowerCase() === question.answer.toLowerCase();
  if (question.short) return norm(answer).replace(/[.!?]+$/, "") === norm(question.answer);
  if (!question.numeric) return null;
  const decimal = (value) => /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(value.trim());
  return decimal(answer) && Number(answer.replace(",", ".")) === Number(question.answer.replace(",", "."));
}

export function track(journal, topic, profile) {
  const questions = new Map(topic.questions.map((question) => [question.key, question]));
  const oldKeys = new Map(topic.questions.filter((q) => q.legacy).map((q) => [q.legacy.id, q]));
  const prior = (profile?.attempts ?? []).flatMap((attempt) => {
    const question = oldKeys.get(attempt.qid);
    return question ? [{ ...attempt, qid: question.key, objective: isObjective(question) }] : [];
  });
  return [...prior, ...journal.attempts.filter((attempt) => questions.has(attempt.qid) || attempt.skill === topic.key)];
}

export function dueReviews(journal, subjects, profile, now = new Date()) {
  const day = studyDay(now);
  return subjects.flatMap(subject => subject.topics.flatMap(topic => {
    if (!learningBank(topic.key)) return [];
    const attempts = track(journal, topic, profile);
    const due = reviewSchedule(attempts, subject.exam?.date);
    if (!due || due > day) return [];
    return [{ subject, topic, due }];
  })).sort((a, b) => a.due.localeCompare(b.due) || a.topic.key.localeCompare(b.topic.key));
}

export function preparation(journal, subject, profile) {
  const assessed = subject.topics.filter((topic) => topic.questions.some(isObjective));
  if (!assessed.length || assessed.length < subject.topics.length) return "Domínio ainda sem evidência suficiente";
  const tracked = assessed.map(topic => track(journal, topic, profile));
  if (!tracked.some(items => items.some(item => item.stage))) {
    const legacy = tracked.map(items => items.filter(item => item.objective && !item.retry));
    if (legacy.some(items => new Set(items.map(item => item.date)).size < 2)) return "Domínio ainda sem evidência suficiente";
    return legacy.some(items => items.slice(-2).some(item => !item.ok)) ? "Reforçar os tópicos com erros" :
      "Bom desempenho recente nos tópicos praticados";
  }
  const evidence = tracked.map(items => skillEvidence(items, studyDay(), subject.exam?.date));
  const mastered = evidence.filter(item => item.label === "Dominado").length;
  if (!evidence.some(item => item.independent)) return "Domínio ainda sem evidência suficiente";
  return mastered + " de " + assessed.length + " temas com evidência de domínio";
}

export function recommend(journal, subjects, profile, now = new Date()) {
  const day = studyDay(now);
  const live = new Set(upcoming(now, new Set(subjects.map(({ id }) => id))).map((exam) => exam.subject));
  const completedToday = new Set(journal.completed.filter((session) => session.date === day && ["lesson", "recall", "exam"].includes(session.mode)).flatMap((session) => session.topics));
  const recent = journal.completed.filter((session) => session.date === day).at(-1);
  const candidates = subjects.flatMap((subject) => {
    const pending = subject.topics.filter((topic) => !journal.completed.some((session) => session.topics.includes(topic.key))).length;
    const exam = subject.exam ?? (subject.official?.date && { date: subject.official.date, start: "23:59" });
    const days = exam ? daysBetween(day, exam.date) : Infinity;
    const urgent = exam && examTime(exam) >= now ? 36 / (1 + days / 3) : 0;
    const minimum = marksFor(subject, profile).min ?? 0;
    return subject.topics.flatMap((topic) => {
      if (completedToday.has(topic.key)) return [];
      const attempts = track(journal, topic, profile);
      const last = attempts.at(-1);
      const latestByQuestion = topic.questions.map((question) => attempts.findLast((item) => item.qid === question.key)).filter(Boolean);
      const evidence = attempts.filter((item) => item.objective && !item.retry && !item.assisted).slice(-4);
      const wrong = evidence.filter((item) => !item.ok).length;
      const overdue = latestByQuestion.map((item) => daysBetween(item.date, day) - (item.ok ? (item.interval ?? 2) : 1));
      const overdueDays = Math.max(-1, ...overdue);
      const due = overdueDays >= 0;
      const errors = latestByQuestion.filter((attempt) => attempt.ok === false).length;
      const unseen = !last && !journal.completed.some((session) => session.topics.includes(topic.key));
      const reason = errors ? "Erros para revisar" : due ? "Revisão programada" : unseen ? "Tópico pendente" : "Reforço";
      const score = urgent + minimum + Math.min(6, pending * 1.5) + wrong * 2 + errors * 6 +
        (due ? 7 + Math.min(5, overdueDays) : 0) + (unseen ? 5 : 0) + (topic.important ? 4 : 0) +
        (subject.official?.difficulty || 0) - (recent?.sid === subject.id ? 6 : 0);
      return [{ subject, topic, reason, recall: errors > 0 || due, score, priority: live.has(subject.id) || urgent > 0, timely: unseen || due || errors > 0 }];
    });
  });
  const timely = candidates.filter((item) => item.timely);
  const preferred = timely.filter((item) => item.priority);
  const pool = preferred.length ? preferred : timely;
  return pool.sort((a, b) => b.score - a.score || a.topic.key.localeCompare(b.topic.key));
}

export function dailyPlan(journal, subjects, profile, now = new Date()) {
  const day = studyDay(now);
  const budget = Number(journal.studyMinutes ?? profile?.prefs?.["day" + weekDay(day)] ?? profile?.prefs?.minutes ?? 24);
  const done = journal.completed.filter((session) => session.date === day);
  const spent = done.reduce((total, session) => total + session.minutes, 0);
  const remaining = Math.max(0, budget - spent);
  const ranked = recommend(journal, subjects, profile, now);
  const plan = [];
  let minutes = remaining;
  while (minutes >= 4 && ranked.length) {
    const different = plan.length ? ranked.findIndex((item) => item.subject.id !== plan.at(-1).subject.id) : 0;
    const [item] = ranked.splice(Math.max(0, different), 1);
    const duration = Math.min(8, minutes);
    plan.push({ ...item, minutes: duration });
    minutes -= duration;
  }
  return { budget, done, spent, plan };
}

export function recordAttempt(journal, question, session, ok, date = studyDay(), evidence) {
  const previous = journal.attempts.filter((item) => item.qid === question.key).at(-1) ?? question.legacy;
  const sameDay = previous?.date === date;
  const interval = ok ? (sameDay && previous.interval >= 2 ? previous.interval :
    Math.min(30, Math.max(2, (previous?.interval || 1) * 2))) : 1;
  journal.attempts.push({
    qid: question.key, sid: session.sid, ok, date, interval,
    objective: isObjective(question), retry: Boolean(session.retries[question.key]), session: session.id,
    ...evidence,
  });
}

export function reviewItems(journal, subject, profile) {
  return subject.topics.flatMap((topic) => {
    const attempts = track(journal, topic, profile);
    return topic.questions.filter((question) => attempts.findLast((attempt) => attempt.qid === question.key)?.ok === false);
  });
}

export function questProgress(journal, day = studyDay()) {
  const credited = new Map();
  const studiedDays = new Set();
  const topics = new Set();
  for (const run of journal.completed) {
    if (!(run.total > 0)) continue;
    studiedDays.add(run.date);
    const cycle = ["lesson", "recall"].includes(run.mode) ? "topic" : run.mode;
    const scope = cycle === "topic" ? run.topics.join(",") : run.sid;
    const key = [run.date, cycle, scope].join("/");
    if (!credited.has(key)) {
      const reward = (run.mode === "exam" ? 45 : 30) + (run.correct === run.total ? 15 : 0);
      credited.set(key, { id: run.id, reward });
    }
    run.topics.forEach((topic) => topics.add(topic));
  }
  const rewards = new Map([...credited.values()].map(({ id, reward }) => [id, reward]));
  const xp = [...rewards.values()].reduce((sum, reward) => sum + reward, 0);
  let streak = 0;
  let date = Date.parse(day) - (studiedDays.has(day) ? 0 : dayMs);
  while (studiedDays.has(new Date(date).toISOString().slice(0, 10))) {
    streak++;
    date -= dayMs;
  }
  return { xp, level: 1 + Math.floor(xp / 120), progress: xp % 120, streak, topics: topics.size, rewards };
}

export function nextReviewDate(journal, session) {
  const dates = session.ids.flatMap((id) => {
    const attempt = journal.attempts.findLast((item) => item.qid === id && item.session === session.id);
    if (!attempt) return [];
    return [new Date(Date.parse(attempt.date) + attempt.interval * dayMs).toISOString().slice(0, 10)];
  });
  return dates.sort()[0];
}

export function questionsForRecall(journal, topic, profile, day = studyDay()) {
  const attempts = track(journal, topic, profile);
  const bank = learningBank(topic.key);
  if (bank) {
    const candidates = [bank.retention, bank.review];
    const last = attempts.findLast(item => candidates.some(question => item.qid === question.key));
    return [candidates.find(question => question.key !== last?.qid)];
  }
  const pending = topic.questions.filter((question) => {
    const last = attempts.findLast((attempt) => attempt.qid === question.key);
    return last && (!last.ok || daysBetween(last.date, day) >= (last.interval ?? 2));
  });
  const applied = topic.questions.find((question) => question.key === topic.key + "-apply");
  return [...new Set([...(applied ? [applied] : []), ...pending, ...(!pending.length && !applied ? topic.questions : [])])];
}

