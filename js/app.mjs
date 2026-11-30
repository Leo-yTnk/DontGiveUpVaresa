import { cancelMotion, captureMotion, playDisclosure, playMotion, playServing } from "./motion.mjs?v=5.4.2";
import { journey, nextMission, progressPage } from "./journal-view.mjs?v=5.4.2";
import { missions, inventory, applyMove, modernRunFor, validateCampaign, campaignQuestion, questionStage, score } from "./campaign.mjs?v=5.3.2";
import { missionBoard, missionPage, kitchen, readMissionAnswer } from "./campaign-view.mjs?v=5.4.2";
import { gradeExercise } from "./mission-practice.mjs?v=5.3.0";
import { bookHref, bookView, isLastBookSlide, renderBookContent } from "./book.mjs?v=5.4.2";
import { safeText as e, uid } from "./core.mjs";
import { read, writeStudy } from "./store.mjs";
import { validate } from "./validate.mjs";
import { recoveryPage, shortDate, timeLabel } from "./recovery.mjs?v=5.3.0";
import { bootstrapIcon, btn, heading, progressMeter, explanation, subjectIcon } from "./ui.mjs?v=5.2.2";
import {
  catalog, correct, dailyPlan, emptyJournal, isObjective, marks,
  nextReviewDate, preparation, questProgress, questionsForRecall, recordAttempt, reviewItems, studyDay, track,
} from "./learning.mjs?v=5.2.3";
import { materials } from "../data/materiais-2026.mjs";

const main = document.querySelector("main");
const view = document.querySelector("#view");
const notice = document.querySelector("#notice");
const navLinks = [...document.querySelectorAll(".world-nav-link")];
const keys = { journal: "learning-v1", profile: "profile" };
const pageScroll = new Map();
const pageArea = { estudar: "missoes", cozinha: "progresso" };
const durations = { lesson: 8, recall: 6, review: 6, exam: 30 };
const legacyRoutes = {
  0: "jornada", 1: "jornada", 2: "hoje", 3: "estudar", 4: "estudar", 5: "estudar",
  6: "recuperacoes/cronograma", 7: "recuperacoes/notas", 8: "jornada",
  9: "recuperacoes/dados", 10: "recuperacoes/cronograma", 11: "estudar", 12: "recuperacoes/notas",
};

let profile, journal, subjects, campaign;
let moving = false;
let saveQueue = Promise.resolve();
let displayedHash;
let route;
let scrollTimer;
let noticeTimer;
let storageAvailable = true;
let storedRevision = 0;

const subjectFor = (id) => subjects.find((subject) => subject.id === id);
const sessionUrl = (session) => "#estudar/" + session.sid + "/" + session.key;
const topicUrl = (sid, key, recall = false) => sessionUrl({ sid, key }) +
  (recall ? "/relembrar" : journal.sessions[key]?.phase === "done" ? "/novo" : "");
const planUrl = ({ subject, topic, recall }) => topicUrl(subject.id, topic.key, recall);
const back = (href, label) => `<a href="${href}" class="text-link back-link">${bootstrapIcon("arrow-left")} ${e(label)}</a>`;
const action = (href, label) => `<a href="${href}" class="button">${e(label)}</a>`;
const share = (id) => ` data-shared="${e(id)}"`;
const currentDay = () => studyDay();

function notify(message, persistent = false) {
  notice.textContent = message;
  clearTimeout(noticeTimer);
  if (!persistent) noticeTimer = setTimeout(() => { notice.textContent = ""; }, 4500);
}

function persist() {
  if (!storageAvailable) return;
  saveQueue = saveQueue.catch(() => {}).then(async () => {
    storedRevision = await writeStudy(structuredClone(journal), storedRevision);
  });
  return saveQueue.catch((error) => notify(error?.message ||
    "O navegador não conseguiu salvar o progresso. Exporte uma cópia em Dados neste dispositivo.", true));
}

function parseRoute(hash) {
  const [area, id, key, command] = hash.slice(1).split("/");
  let target = [area, id, key, command];
  if (Object.hasOwn(legacyRoutes, area)) {
    const [section, detail] = legacyRoutes[area].split("/");
    const original = profile?.subjects?.find((subject) => subject.id === id);
    const legacySubject = original && subjects.find((subject) => subject.official === original);
    target = [section, area === "10" && id === "provas" ? id :
      area === "11" ? id : area === "3" ? legacySubject?.id : detail];
  }
  if (target[0] === "hoje") target = ["jornada"];
  if (!["jornada", "missoes", "cronograma", "progresso", "estudar", "recuperacoes", "cozinha"].includes(target[0])) target = ["jornada"];
  return { area: target[0], id: target[1], key: target[2], restart: ["novo", "relembrar", "praticar"].includes(target[3]),
    recall: target[3] === "relembrar", book: target[3] === "livro", practice: target[3] === "praticar" };
}

function examQuestions(subject) {
  const groups = subject.topics.map(topic => {
    const checks = topic.questions.filter(question => question.key === topic.key + "-check" || question.key === topic.key + "-apply");
    return [...checks, ...topic.questions.filter(question => question.challenge).filter((_, index) => index % 2 === 0),
      ...topic.questions.filter(question => question.legacy && isObjective(question))];
  });
  return Array.from({ length: Math.max(0, ...groups.map(group => group.length)) }, (_, index) =>
    groups.flatMap(group => group[index] ? [group[index]] : [])).flat();
}

function startSession(subject, { key, restart, recall, practice }) {
  const previous = journal.sessions[key];
  if (previous?.sid === subject.id && (!restart || previous.phase !== "done")) {
    const beginPractice = practice && previous.phase === "learn" && previous.ids.length > 0;
    if (beginPractice) {
      previous.phase = "practice";
      previous.scroll = 0;
    }
    if (previous.phase !== "done" && (beginPractice || journal.active !== key)) {
      journal.active = key;
      persist();
    }
    return previous;
  }
  const topic = subject.topics.find((item) => item.key === key);
  const mode = topic ? recall ? "recall" : "lesson" : key === "revisao-" + subject.id ? "review" : key === "simulado-" + subject.id ? "exam" : "";
  if (!mode) return null;
  const questions = mode === "lesson" ? topic.questions.filter((question) => !question.challenge && !question.stage && question.key !== key + "-apply") :
    mode === "recall" ? questionsForRecall(journal, topic, profile) :
    mode === "review" ? reviewItems(journal, subject, profile) : examQuestions(subject);
  if (mode !== "lesson" && !questions.length) return previous ?? null;
  const now = new Date();
  const minutes = dailyPlan(journal, subjects, profile, now).plan.find((item) => item.topic.key === key)?.minutes;
  const session = {
    id: uid(), key, sid: subject.id, mode, minutes: minutes ?? durations[mode],
    phase: mode === "lesson" && !(practice && questions.length) ? "learn" : "practice", index: 0, scroll: 0,
    ids: questions.map((question) => question.key), answers: {}, results: {}, retries: {},
  };
  journal.sessions[key] = session;
  journal.active = key;
  persist();
  return session;
}

function libraryView() {
  const order = [...subjects].sort((a, b) =>
    Number(marks.has(b.id)) - Number(marks.has(a.id)) ||
    Number(Boolean(b.guide)) - Number(Boolean(a.guide)) ||
    (a.exam?.date ?? "z").localeCompare(b.exam?.date ?? "z") || a.name.localeCompare(b.name, "pt-BR"));
  return heading("Domínios de estudo") + `<div class="study-index">${order.map((subject) => {
    const practiced = new Set(journal.completed.filter((entry) => entry.sid === subject.id && entry.total > 0)
      .flatMap((entry) => entry.topics));
    return `<a class="study-entry" href="#estudar/${e(subject.id)}">
      <span class="domain-emblem">${subjectIcon(subject.id)}</span>
      <span><strong${share("subject-" + subject.id)}>${e(subject.name)}</strong><small>${subject.topics.length ?
        practiced.size + " de " + subject.topics.length + " tópicos praticados" : "Material pendente"}</small></span>
    </a>`;
  }).join("")}</div>`;
}

function sourcesFor(subject) {
  const documents = materials[subject.id] ?? [];
  const references = subject.guide?.references ?? [];
  if (!subject.guide && !documents.length && !subject.official?.materials) return "";
  const resources = [...documents.map(([title, path]) => [title, "./assets/materiais/" + path]), ...references];
  return `<details class="card domain-sources"><summary>Materiais e fontes</summary>
    <div class="domain-source-content">
    ${subject.guide ? `<p>${e(subject.guide.source)}</p>` : ""}
    ${resources.length ? `<ul class="resource-list divided-list">${resources.map(([title, href]) =>
      `<li><a href="${e(href)}" target="_blank" rel="noopener">${e(title)}</a></li>`).join("")}</ul>` : ""}
    ${subject.official?.materials ? `<p class="private-copy">${e(subject.official.materials)}</p>` : ""}
    </div>
  </details>`;
}

function topicStatus(topic, done) {
  const attempts = track(journal, topic, profile);
  if (topic.questions.some((question) => attempts.findLast((entry) => entry.qid === question.key)?.ok === false)) {
    return "Reforçar";
  }
  const objective = attempts.filter((item) => item.objective && !item.retry);
  const latest = new Map(objective.map((item) => [item.date, item.ok]));
  if ([...latest.values()].slice(-2).filter(Boolean).length === 2) return "Acertos em dois dias";
  return done ? "Estudado" : "Pendente";
}

function subjectView(subject) {
  const unfinished = Object.values(journal.sessions).find((session) => session.sid === subject.id && session.phase !== "done");
  const done = new Set(journal.completed.filter((item) => item.sid === subject.id && ["lesson", "recall"].includes(item.mode)).flatMap((item) => item.topics));
  const planned = dailyPlan(journal, subjects, profile).plan.find((item) => item.subject.id === subject.id);
  const first = planned?.topic ?? subject.topics.find((topic) => !done.has(topic.key)) ?? subject.topics[0];
  const reviewCount = reviewItems(journal, subject, profile).length;
  const canSimulate = subject.topics.some((topic) => topic.questions.some(isObjective));
  const start = first ? action(unfinished ? sessionUrl(unfinished) :
    campaign.some(m => m.key === first.key) ? "#missoes/" + first.key : topicUrl(subject.id, first.key, planned?.recall),
    unfinished ? "Retomar missão" : planned?.recall ? "Iniciar revisão" :
    done.size === subject.topics.length ? "Rever conteúdo" : "Iniciar missão") : "";
  const sources = sourcesFor(subject);
  const practice = canSimulate || reviewCount ? `<section class="card domain-section"><h2>Prática</h2>
    <ul class="divided-list">
      ${reviewCount ? `<li><a href="${topicUrl(subject.id, "revisao-" + subject.id)}" class="journal-row">
        <span>Rever erros</span><small>${reviewCount}</small></a></li>` : ""}
      ${canSimulate ? `<li><a href="${topicUrl(subject.id, "simulado-" + subject.id)}" class="journal-row">
        <span>Fazer simulado</span><small>${examQuestions(subject).length} questões</small></a></li>` : ""}
    </ul></section>` : "";
  return `<div class="domain-page">
    ${back("#estudar", "Domínios")}
    <header class="card card--stitched domain-header">
      <div class="domain-heading">
        <span class="subject-mark">${subjectIcon(subject.id)}</span>
        <div><h1${share("subject-" + subject.id)}>${e(subject.name)}</h1>
          ${subject.exam ? `<p class="domain-exam">${bootstrapIcon("calendar3")}
            <span>Prova em <time datetime="${e(subject.exam.date)}">${shortDate(subject.exam.date)}</time> · ${timeLabel(subject.exam)}</span></p>` : ""}
        </div>
      </div>
      ${start}
    </header>
    <div class="domain-layout">
      <section class="card domain-section domain-topics">
        <h2>${subject.exam ? "Tópicos da prova" : "Tópicos de estudo"}</h2>
        ${subject.guide ? `<p class="domain-guide">${e(subject.guide.preparation)}</p>` : ""}
        ${subject.topics.length ? `<ul class="divided-list">${subject.topics.map((topic) =>
          `<li><a class="journal-row chapter-row" href="${bookHref(subject, topic)}">
            <span><strong${share("topic-" + topic.key)}>${e(topic.title)}</strong><small>${topicStatus(topic, done.has(topic.key))}</small></span>
            <span class="chapter-action">${bootstrapIcon("book")} <span>Ler no livro</span></span>
          </a></li>`).join("")}</ul>` : "<p>Os materiais desta matéria ainda não estão disponíveis.</p>"}
      </section>
      <div class="domain-sidebar">
        <section class="card domain-section domain-preparation">
          <h2>Preparação</h2><p>${e(preparation(journal, subject, profile))}</p>
        </section>
        ${practice}
        ${sources}
      </div>
    </div>
  </div>`;
}

function sessionContext(session) {
  const subject = subjectFor(session.sid);
  const topic = subject.topics.find((item) => item.key === session.key);
  const questions = new Map(subject.topics.flatMap((item) => item.questions.map((question) => [question.key, { ...question, topic: item }])));
  return { subject, topic, questions, question: questions.get(session.ids[session.index]) };
}

const formatAnswer = (question) => question.solution || question.answer;

function practiceView(question, session) {
  const value = session.answers[question.key] ?? "";
  const options = question.options?.map((option) =>
    `<label class="answer-option"><input type="radio" name="response" value="${e(option)}" required
      ${value === option ? "checked" : ""}> <span>${e(option)}</span></label>`).join("");
  return `<form id="practice">
    <fieldset><legend${share("prompt-" + question.key)}>${e(question.prompt)}</legend>
      ${options || `<label for="response" class="muted">${question.numeric ? "Sua resposta numérica" : "Escreva o que você lembra"}</label>
        <textarea id="response" name="response" rows="3" maxlength="12000" ${question.numeric ? 'inputmode="decimal"' : ""} required>${e(value)}</textarea>`}
    </fieldset>
    <button>${session.mode === "exam" ? (session.index + 1 === session.ids.length ? "Corrigir simulado" : "Próxima questão") :
      isObjective(question) ? "Conferir resposta" : "Ver resolução"}</button>
  </form>`;
}

function correctionView(question, session) {
  const ok = session.results[question.key];
  return `<h2${share("prompt-" + question.key)}>${e(question.prompt)}</h2>
    <div class="answer-feedback" data-result="${ok === true ? "correct" : "review"}">
      <p><strong>${ok == null ? "Compare sua resposta" : ok ? "Resposta correta" : "Vamos rever este ponto"}</strong></p>
      <p>Sua resposta: ${e(session.answers[question.key])}</p>
      <p>${e(formatAnswer(question))}</p>
      ${question.solution && !question.options ? `<p>Gabarito: ${e(question.answer)}</p>` : ""}
    </div>
    <div class="actions">
      ${ok == null ? btn("assess", "Acertei", "yes", false) + btn("assess", "Preciso revisar", "no") :
        btn("advance", session.index + 1 < session.ids.length ? "Próxima questão" : "Continuar", "", false) +
        (ok ? "" : btn("retry", "Tentar de novo"))}
    </div>`;
}

function sessionReview(session, questions) {
  const wrong = session.ids.filter((key) => session.first?.[key] === false || session.results[key] === false);
  return `<h2>${session.mode === "exam" ? "Correção do simulado" : wrong.length ? "Revisão de erros" : "O que ficou desta sessão"}</h2>
    ${session.mode === "exam" ? `<p>${session.ids.length - wrong.length} de ${session.ids.length} acertos</p>` : ""}
    ${(session.mode === "exam" ? session.ids : wrong).filter((key) => questions.has(key)).map((key) => {
      const question = questions.get(key);
      return `<section class="review-note"><h3>${e(question.topic.title)}</h3>
        <p>${e(question.prompt)}</p><p><strong>Resposta esperada</strong> · ${e(question.answer)}</p>
        ${explanation(formatAnswer(question))}
        <p class="muted">${session.first?.[key] === false && session.results[key] === true ? "Corrigido na nova tentativa" :
          session.results[key] ? "Acertou" : "Precisa revisar"} · Primeira resposta: ${e(session.firstAnswers?.[key] ?? session.answers[key])}</p></section>`;
    }).join("") || "<p>Você conferiu as respostas desta sessão. Volte ao tópico em outro dia para testar o que lembra.</p>"}
    ${btn("complete", "Concluir sessão", "", false)}`;
}

function nextAction() {
  const { plan } = dailyPlan(journal, subjects, profile);
  const next = plan[0];
  return next ? `<p class="muted">Próximo estudo · ${e(next.topic.title)} · ${e(next.subject.name)}</p>
    ${action(planUrl(next), "Iniciar próxima missão")}` : action("#jornada", "Voltar à jornada");
}

function finishView(session, topic) {
  const run = journal.completed.find((entry) => entry.id === session.id);
  if (!run) return "";
  const reviewTitles = run.reviewTitles ?? [];
  const earned = questProgress(journal).rewards.get(run.id) ?? 0;
  const revisit = nextReviewDate(journal, session);
  return `<div class="answer-feedback milestone" data-result="correct"><h2>Missão concluída!</h2>
    ${earned ? `<span class="xp-badge">${bootstrapIcon("check2-circle")} +${earned} XP</span>` : ""}
    <p>${e(topic?.title ?? (session.mode === "exam" ? "Simulado" : "Revisão de erros"))}</p>
    <p>${run.total ? `<strong>${run.correct} de ${run.total}</strong> respostas acertadas na primeira tentativa${run.self ? " · inclui autocorreção" : ""}.` :
      "Leitura concluída. Ainda sem exercícios avaliados neste tópico."}</p>
    ${reviewTitles.length ? `<p>Para revisar: ${e(reviewTitles.join(", "))}.</p>` : ""}
    ${revisit ? `<p>Próxima revisão prevista para <strong>${shortDate(revisit)}</strong>.</p>` : ""}
    </div>${nextAction()}`;
}

function sessionView(session) {
  const { subject, topic, questions, question } = sessionContext(session);
  const title = topic?.title ?? (session.mode === "exam" ? "Simulado" : "Revisão de erros");
  const phaseNames = { practice: session.mode === "recall" ? "Recuperar de memória" :
    "Praticar", correct: "Corrigir", review: "Revisar", done: "Concluir" };
  let body;
  if (session.phase === "learn") {
    return back("#estudar/" + e(subject.id), "Voltar ao domínio") + bookView(subject, topic, {
      controls: btn("learned", session.ids.length ? "Praticar agora" : "Concluir leitura", "", false),
    });
  }
  if (session.phase === "practice" && question) body = practiceView(question, session);
  else if (session.phase === "correct" && question) body = correctionView(question, session);
  else if (session.phase === "review") body = sessionReview(session, questions);
  else if (session.phase === "done") body = finishView(session, topic);
  else body = '<p>Essa questão pertence a um material que não está disponível neste aparelho.</p>';
  return back("#estudar/" + e(subject.id), "Voltar ao domínio") + `<article class="study-column lesson-panel">
    <header class="chapter-heading"><p class="eyebrow">${e(subject.name)}</p><h1${share("topic-" + session.key)}>${e(title)}</h1></header>
    <p class="phase-label" tabindex="-1">${phaseNames[session.phase]}${question && ["practice", "correct"].includes(session.phase) ?
      " · Questão " + (session.index + 1) + " de " + session.ids.length : ""}</p>
    ${question && ["practice", "correct"].includes(session.phase) ? progressMeter(session.mode === "exam" ? "Progresso do simulado" : "Progresso da prática", session.index + Number(session.phase === "correct"), session.ids.length) : ""}
    ${body}
  </article>`;
}

function deviceData() {
  return back("#recuperacoes", "Recuperações") + heading("Dados neste dispositivo") + `
    <p>O progresso é salvo neste navegador. Guarde seu backup em local privado.</p>
    <div class="actions">${btn("export", "Exportar backup")}</div>
    <label for="import-data">Restaurar backup ou importar perfil e questões</label>
    <input id="import-data" type="file" accept=".json,application/json">
    ${profile?.studyNotes ? `<details class="fold"><summary>Caderno do diário anterior</summary>
      <p class="private-copy">${e(profile.studyNotes)}</p></details>` : ""}`;
}

function readingView(subject, topic) {
  const existing = journal.sessions[topic.key];
  const hasPractice = topic.questions.length > 0;
  const studyMission = campaign.find(m => m.key === topic.key);
  const href = studyMission ? "#missoes/" + topic.key : hasPractice ? sessionUrl({ sid: subject.id, key: topic.key }) + "/praticar" : topicUrl(subject.id, topic.key);
  const label = existing?.phase === "done" ? hasPractice ? "Praticar de novo" : "Ler de novo" : existing && existing.phase !== "learn" ?
    "Retomar missão" : hasPractice ? "Praticar agora" : "Ir para a missão";
  const run = studyMission && modernRunFor(journal, studyMission.key);
  const controls = run?.phase === 0 ?
    `<button type="button" class="button" data-move="study" data-mission="${e(studyMission.key)}">Praticar</button>` :
    action(href, studyMission ? "Retomar missão" : label);
  return back("#estudar/" + e(subject.id), "Voltar ao domínio") +
    bookView(subject, topic, { controls, requireLastSlide: studyMission ? run.phase === 0 : hasPractice });
}

function render(next, { focus = false, animate = false, scroll, meal } = {}) {
  const subject = next.area === "estudar" && subjectFor(next.id);
  const topic = subject && next.book && subject.topics.find((item) => item.key === next.key);
  const session = subject && next.key && !next.book ? startSession(subject, next) : null;
  if (session && next.restart) history.replaceState(history.state, "", sessionUrl(session));
  const previousScroll = main.scrollTop;
  view.style.minHeight = "";
  const template = document.createElement("template");
  const mission = next.area === "missoes" && campaign.find(item => item.key === next.id);
  switch (next.area) {
    case "jornada":
    case "cronograma":
      template.innerHTML = journey(campaign, journal, subjects, profile, undefined, next.id === "grade" ? "cronograma" : "provas");
      break;
    case "missoes": template.innerHTML = mission ? missionPage(mission, campaign, journal) :
      missionBoard(campaign, journal, nextMission(campaign, journal, subjects, profile), subjects, profile); break;
    case "progresso": template.innerHTML = progressPage(campaign, journal, subjects, profile); break;
    case "cozinha": template.innerHTML = kitchen(campaign, journal, meal); break;
    case "recuperacoes": template.innerHTML = next.id === "dados" ? deviceData() :
      recoveryPage(next.id, subjects, profile, journal) +
      '<footer class="journal-footer"><a href="#recuperacoes/dados" class="text-link">Dados neste dispositivo</a></footer>'; break;
    default: template.innerHTML = topic ? readingView(subject, topic) :
      session ? sessionView(session) : subject ? subjectView(subject) : libraryView();
  }
  const hash = location.hash;
  const navArea = next.area === "recuperacoes" ? ["cronograma", "provas"].includes(next.id) ?
    "jornada" : "progresso" : next.area === "cronograma" ? "jornada" : pageArea[next.area] ?? next.area;
  const title = template.content.querySelector("h1");
  title?.setAttribute("tabindex", "-1");
  if (next.area === "missoes" && !mission && route?.area === "missoes" && route.id) {
    const previousMission = [...template.content.querySelectorAll(".mission-line")]
      .find(link => link.getAttribute("href") === "#missoes/" + route.id);
    previousMission?.closest("details")?.setAttribute("open", "");
  }
  const before = animate ? captureMotion(view) : new Map();
  cancelMotion(view);
  const previousAct = view.querySelector("[data-act-scene]")?.dataset.actScene;
  route = { ...next, restart: false, practice: false };
  displayedHash = hash;
  main.dataset.area = next.area === "cronograma" ? "jornada" : next.area;
  renderBookContent(view, template.content);
  navLinks.forEach(link => {
    if (link.dataset.section === navArea) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.title = (title?.textContent ?? "Jornada") + " · Don’t Give Up, Varesa!";
  const exercise = view.querySelector(".exercise-card");
  let savedExerciseScroll;
  if (exercise && scroll == null) {
    try { savedExerciseScroll = Number(sessionStorage.getItem("varesa:exercise-scroll:" + hash)) || undefined; }
    catch { /* The document still tracks scroll in memory. */ }
  }
  const targetScroll = scroll === "keep" ? previousScroll : scroll ?? session?.scroll ?? pageScroll.get(hash) ?? savedExerciseScroll ?? 0;
  if (targetScroll > 0 && (exercise || view.querySelector("#practice, .immediate-feedback"))) {
    const shortage = targetScroll - (main.scrollHeight - main.clientHeight);
    if (shortage > 0) view.style.minHeight = (view.offsetHeight + shortage) + "px";
  }
  main.scrollTop = targetScroll;
  const scheduleRoute = next.area === "cronograma" || (next.area === "jornada" && ["grade", "provas"].includes(next.id));
  const scheduleTitle = scheduleRoute && view.querySelector("#journey-schedule-title");
  if (scheduleTitle && scroll !== "keep") {
    scheduleTitle.scrollIntoView({ block: "start" });
    if (focus) scheduleTitle.focus({ preventScroll: true });
  } else if (focus) (view.querySelector("[data-phase-focus], .phase-label") ?? view.querySelector("h1"))?.focus({ preventScroll: true });
  const act = view.querySelector("[data-act-scene]");
  const actOpening = Boolean(act && act.dataset.actScene !== previousAct);
  if (animate || actOpening) playMotion(view, before, { actOpening, feedback: scroll === "keep" });
}

function stashScroll() {
  if (route?.area === "missoes" && view.querySelector(".exercise-card")) {
    try { sessionStorage.setItem("varesa:exercise-scroll:" + displayedHash, String(main.scrollTop)); }
    catch { /* Storage may be disabled. */ }
  }
  const session = route?.area === "estudar" && !route.book && journal?.sessions[route.key];
  if (session?.phase && session.phase !== "done" && session.scroll !== main.scrollTop) {
    session.scroll = main.scrollTop;
    persist();
  }
}

function complete(session) {
  if (session.phase === "done") return;
  const { topic, questions } = sessionContext(session);
  const reviewKeys = session.ids.filter((id) => session.first?.[id] === false || session.results[id] === false);
  journal.completed.push({
    id: session.id, sid: session.sid, date: currentDay(), mode: session.mode, minutes: session.minutes,
    topics: topic ? [topic.key] : [...new Set(session.ids.map((id) => questions.get(id).topic.key))],
    correct: session.ids.filter((id) => (session.first?.[id] ?? session.results[id]) === true).length,
    total: Object.keys(session.results).length, self: session.ids.some((id) => !isObjective(questions.get(id))),
    reviewTitles: [...new Set(reviewKeys.map((id) => questions.get(id).topic.title))],
  });
  session.phase = "done";
  if (journal.active === session.key) {
    journal.active = Object.values(journal.sessions).filter((item) => item.phase !== "done").at(-1)?.key ?? null;
  }
}

function respond(session, question, result) {
  session.first ??= {};
  session.firstAnswers ??= {};
  session.first[question.key] ??= result;
  session.firstAnswers[question.key] ??= session.answers[question.key];
  session.results[question.key] = result;
  recordAttempt(journal, question, session, result, currentDay(), session.mode === "recall" ? {
    skill: question.skill ?? session.key, difficulty: question.difficulty ?? 2, stage: "retention",
  } : undefined);
}

function advance(session) {
  if (session.index + 1 < session.ids.length) {
    session.index++;
    session.phase = "practice";
  } else session.phase = "review";
}

async function changePhase(session, keepScroll = false) {
  session.scroll = keepScroll ? main.scrollTop : 0;
  const currentRoute = route;
  const saving = persist();
  if (session.phase === "done" || (session.mode === "exam" && session.phase === "review")) {
    const finish = view.querySelector('[data-a="complete"], [data-a="learned"], #practice button');
    if (finish) finish.disabled = true;
    await saving;
  }
  if (currentRoute !== route) return;
  render({ ...route, restart: false }, { focus: true, animate: true, scroll: keepScroll ? "keep" : 0 });
}

function exportData() {
  const url = URL.createObjectURL(new Blob([JSON.stringify({ kind: "varesa-journal", version: 1, profile, journal }, null, 2)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "diario-varesa.private.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function validateJournal(value, importedProfile) {
  if (value?.version !== 1 || !value.sessions || Array.isArray(value.sessions) ||
      !Array.isArray(value.completed) || !Array.isArray(value.attempts)) throw Error("Backup de estudo incompatível.");
  if (value.studyMinutes !== undefined && ![15, 30, 45, 60].includes(value.studyMinutes)) throw Error("Tempo de estudo incompatível.");
  const importedSubjects = catalog(importedProfile, { includeAll: true, includeRemoved: true });
  validateCampaign(value.campaign, importedSubjects);
  const byId = new Map(importedSubjects.map((subject) => [subject.id, subject]));
  for (const [key, session] of Object.entries(value.sessions)) {
    const subject = byId.get(session?.sid);
    const ids = new Set(subject?.topics.flatMap((topic) => topic.questions.map((question) => question.key)));
    if (!subject || key !== session.key || !Object.hasOwn(durations, session.mode) ||
        !["learn", "practice", "correct", "review", "done"].includes(session.phase) ||
        !Array.isArray(session.ids) || !session.ids.every((id) => ids.has(id)) ||
        !Number.isInteger(session.index) || session.index < 0 || session.index > Math.max(0, session.ids.length - 1) ||
        !session.answers || !session.results || !session.retries) throw Error("Há uma sessão incompatível neste backup.");
  }
  if (value.completed.some((item) => !item || !Array.isArray(item.topics) || typeof item.date !== "string") ||
      value.attempts.some((item) => !item || typeof item.date !== "string") ||
      (value.active != null && !Object.hasOwn(value.sessions, value.active))) throw Error("Histórico de estudo incompatível.");
}

async function importData(file) {
  if (!file) return;
  if (file.size > 16e6) throw Error("O arquivo precisa ter até 16 MB.");
  const data = JSON.parse(await file.text());
  let nextProfile = profile;
  let nextJournal = journal;
  if (data.kind === "varesa-journal" && data.version === 1) {
    if (data.profile) validate(data.profile, "backup");
    validateJournal(data.journal, data.profile);
    nextProfile = data.profile;
    nextJournal = data.journal;
  } else if (data.kind === "backup") {
    validate(data, "backup");
    nextProfile = data;
  } else if (data.kind === "questions") {
    if (!profile) throw Error("Importe um perfil ou backup que contenha as disciplinas dessas questões.");
    validate(data, "questions", profile);
    const saved = new Set(profile.questions.map((question) => question.id));
    nextProfile = { ...profile, questions: [...profile.questions, ...data.questions.filter((question) => !saved.has(question.id))] };
  } else if (data.kind === "profile") {
    validate(data, "profile");
    if (profile && !profile.isDemo) throw Error("Seu diário já tem um perfil. Para trocar o conjunto de dados, restaure um backup.");
    nextProfile = { ...data, kind: "backup", prefs: { minutes: 24, margin: .5, decimals: 2, rule: "Arredondar" },
      attempts: [], questions: [], events: [], history: [], contacts: [], missions: [] };
  } else throw Error("Tipo de arquivo incompatível.");
  if (data.kind !== "questions" && !confirm("Restaurar os dados do arquivo neste aparelho? Exporte o diário atual se quiser guardar uma cópia.")) return;
  if (nextJournal === journal) {
    const incoming = new Map(catalog(nextProfile, { includeAll: true }).map((subject) => [subject.id, subject]));
    nextJournal = structuredClone(journal);
    for (const [id, session] of Object.entries(nextJournal.sessions)) {
      const subject = incoming.get(session.sid);
      const questionIds = new Set(subject?.topics.flatMap((topic) => topic.questions.map((question) => question.key)));
      if (!subject || session.ids.some((qid) => !questionIds.has(qid))) delete nextJournal.sessions[id];
    }
    if (!Object.hasOwn(nextJournal.sessions, nextJournal.active)) nextJournal.active = null;
  }
  await saveQueue.catch(() => {});
  storedRevision = await writeStudy(nextJournal, storedRevision, nextProfile === profile ? undefined : nextProfile);
  profile = nextProfile;
  journal = nextJournal;
  subjects = catalog(profile);
  campaign = missions(subjects);
  render(route, { scroll: "keep" });
  notify("Dados importados.");
}

async function campaignMove(key, action, value = "", assisted = false) {
  const mission = campaign.find(item => item.key === key);
  if (!mission || moving || (["read", "study"].includes(action) && !isLastBookSlide(key))) return;
  const currentRoute = route;
  const oldRun = modernRunFor(journal, key);
  const run = structuredClone(oldRun);
  const history = journal.attempts.filter(item => item.skill === key);
  if (!applyMove(run, mission, action, value, assisted, history)) return;
  moving = true;
  const beforeMeal = action === "feed" ? inventory(campaign, journal) : null;
  const update = async () => {
    const snapshot = structuredClone(journal);
    snapshot.campaign ??= {};
    snapshot.campaign[key] = run;
    if (action !== "feed") snapshot.campaignActive = key;
    if (action === "answer") {
      const answered = campaignQuestion(mission, oldRun, history);
      const stage = questionStage(oldRun);
      if (answered && (oldRun.flow === 3 || isObjective(answered))) {
        const result = oldRun.flow === 3 ? gradeExercise(answered, value) : correct(answered, value);
        const qid = answered.id ?? answered.key ?? key + "-" + stage + "-" + answered.prompt;
        const retry = snapshot.attempts.some(item => item.qid === qid);
        recordAttempt(snapshot, { ...answered, key: qid },
          { id: "mission-" + key, sid: mission.subject.id, retries: { [qid]: retry } }, result, currentDay(),
          { skill: key, stage, objective: true, difficulty: answered.difficulty ?? (stage === "final" ? 4 : 2), assisted });
      }
      if (run.tries > oldRun.tries) {
        const lastLegacy = oldRun.previous?.lastFinal ?? oldRun.lastFinal;
        const previous = oldRun.results?.length ? oldRun.results : (lastLegacy.length ? [{
          correct: score(lastLegacy), total: lastLegacy.length,
        }] : []);
        run.results = [...previous, { correct: score(run.lastFinal), total: run.lastFinal.length, date: currentDay() }];
      }
      if (run.phase === 4) snapshot.completed.push({ id: "mission-" + key, date: currentDay(), mode: "exam",
        sid: mission.subject.id, topics: [key], correct: score(run.final), total: run.final.length, minutes: 12, self: false });
    }
    if (storageAvailable) storedRevision = await writeStudy(snapshot, storedRevision);
    journal.campaign = snapshot.campaign;
    journal.campaignActive = snapshot.campaignActive;
    if (action === "answer") {
      if (snapshot.attempts.length > journal.attempts.length) journal.attempts.push(snapshot.attempts.at(-1));
      if (run.phase === 4) journal.completed.push(snapshot.completed.at(-1));
    }
  };
  try {
    saveQueue = saveQueue.catch(() => {}).then(update);
    await saveQueue;
    const afterMeal = beforeMeal && inventory(campaign, journal);
    const meal = afterMeal && {
      gain: afterMeal.level - beforeMeal.level,
      ascended: afterMeal.ascensions > beforeMeal.ascensions,
    };
    if (meal && route === currentRoute) {
      const dish = [...view.querySelectorAll(".kitchen-dish .dish-icon")]
        .find(icon => icon.dataset.shared === "dish-" + key);
      await playServing(dish, view.querySelector(".kitchen-serve-target"), main);
    }
    if (route === currentRoute && action === "study") {
      location.hash = "#missoes/" + key;
    } else if (route === currentRoute && meal) {
      render(route, { scroll: "keep", meal });
      view.querySelector("#kitchen-menu-title")?.focus({ preventScroll: true });
    } else if (route === currentRoute) {
      const keepScroll = ["answer", "feedback"].includes(action);
      render(route, { animate: true, focus: true, scroll: keepScroll ? "keep" : 0 });
    } else if (["jornada", "missoes", "progresso", "cozinha"].includes(route.area)) {
      render(route, { scroll: "keep" });
    }
    if (meal) {
      notify(`Prato servido! Varesa chegou ao nível ${afterMeal.level}.${meal.ascended ? " Ascensão desbloqueada!" : ""}`);
    }
  } catch (error) { notify(error.message, true); }
  finally { moving = false; }
}

view.addEventListener("click", (event) => {
  const details = event.target.closest("summary")?.parentElement;
  if (!event.defaultPrevented && details?.matches("details:not(.exercise-question .lesson-consult)")) {
    event.preventDefault();
    playDisclosure(details);
  }
  const move = event.target.closest("[data-move]");
  if (move) { campaignMove(move.dataset.mission, move.dataset.move); return; }
  const button = event.target.closest("[data-a]");
  if (!button) return;
  const { a: command, id } = button.dataset;
  if (command === "export") { exportData(); return; }
  const session = journal.sessions[route?.key];
  if (!session) return;
  const { question } = sessionContext(session);
  if (command === "learned" && session.phase === "learn" && isLastBookSlide(session.key)) {
    if (session.ids.length) session.phase = "practice";
    else complete(session);
  } else if (command === "assess" && session.phase === "correct" && question && !isObjective(question)) {
    respond(session, question, id === "yes");
    advance(session);
  } else if (command === "advance" && session.phase === "correct") advance(session);
  else if (command === "retry" && session.phase === "correct") {
    session.retries[question.key] = true;
    session.answers[question.key] = "";
    session.phase = "practice";
  } else if (command === "complete" && session.phase === "review") complete(session);
  else return;
  changePhase(session, ["assess", "advance", "retry"].includes(command));
});

function captureAnswer(event) {
  if (event.target.name !== "response") return;
  const session = journal.sessions[route?.key];
  if (session?.phase !== "practice") return;
  session.answers[session.ids[session.index]] = event.target.value;
  persist();
}
view.addEventListener("input", captureAnswer);
view.addEventListener("change", (event) => {
  if (event.target.id === "import-data") {
    importData(event.target.files[0]).catch((error) => notify(error.message));
  }
  if (event.target.id === "study-duration" && [15, 30, 45, 60].includes(Number(event.target.value))) {
    journal.studyMinutes = Number(event.target.value);
    persist();
    const scroll = main.scrollTop;
    render(route, { scroll });
    view.querySelector("#study-duration")?.focus({ preventScroll: true });
  }
});

view.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const consult = event.target.closest(".exercise-question")?.querySelector(".lesson-consult[open]");
  if (!consult) return;
  event.preventDefault();
  consult.open = false;
  consult.querySelector("summary").focus({ preventScroll: true });
});

view.addEventListener("toggle", (event) => {
  if (event.target.open && event.target.matches(".lesson-consult")) {
    const form = event.target.closest("#act-answer");
    if (form) form.dataset.assisted = "true";
  }
}, true);

view.addEventListener("submit", (event) => {
  if (event.target.id === "act-answer") {
    event.preventDefault();
    const form = event.target;
    const answer = readMissionAnswer(form);
    if (!answer) { notify("Preencha todas as respostas. Na ordenação, use cada item uma vez."); return; }
    campaignMove(form.dataset.mission, "answer", answer,
      form.dataset.assisted === "true" || Boolean(form.querySelector("details[open]")));
    return;
  }
  if (event.target.matches(".kitchen-recipe")) {
    event.preventDefault();
    campaignMove(event.target.dataset.mission, "feed");
    return;
  }
  if (event.target.id !== "practice") return;
  event.preventDefault();
  const session = journal.sessions[route?.key];
  if (session?.phase !== "practice") return;
  const { question } = sessionContext(session);
  const answer = String(new FormData(event.target).get("response") ?? "").trim();
  if (!answer) { notify("Escreva ou selecione uma resposta."); return; }
  session.answers[question.key] = answer;
  const result = correct(question, answer);
  if (result != null) respond(session, question, result);
  if (session.mode === "exam") advance(session);
  else session.phase = "correct";
  changePhase(session, true);
});

main.addEventListener("scroll", () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(stashScroll, 120);
}, { passive: true });
document.addEventListener("visibilitychange", () => { if (document.hidden) stashScroll(); });
window.addEventListener("pagehide", stashScroll);
document.querySelector("#skip-to-main").addEventListener("click", (event) => { event.preventDefault(); main.focus(); });
window.addEventListener("hashchange", () => {
  if (displayedHash !== undefined) pageScroll.set(displayedHash, main.scrollTop);
  stashScroll();
  if (journal) render(parseRoute(location.hash), { focus: true, animate: true });
});

try {
  [profile, journal] = await Promise.all([read(keys.profile), read(keys.journal)]);
} catch {
  storageAvailable = false;
  notify("O armazenamento está indisponível. O progresso desta visita pode ser exportado em Dados neste dispositivo.", true);
}
journal ??= emptyJournal();
storedRevision = journal.revision ?? 0;
subjects = catalog(profile);
campaign = missions(subjects);
render(parseRoute(location.hash), { animate: true });
if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {});

