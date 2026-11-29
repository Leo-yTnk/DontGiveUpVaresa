import assert from "node:assert/strict";
import test from "node:test";
import { bookView, chapterSlides, isLastBookSlide, studyReference } from "../js/book.mjs";
import { missions } from "../js/campaign.mjs";
import { journey } from "../js/journal-view.mjs";
import { topicVisuals } from "../data/visuais-caderno.mjs";
import { catalog, emptyJournal } from "../js/learning.mjs";

const subjects = catalog();
const all = missions(subjects);

test("os cadernos das missões paginam a teoria e mantêm os controles fora da encadernação", () => {
  for (const { subject, topic } of all) {
    const slides = chapterSlides(subject, topic);
    assert.ok(slides.length > 1, topic.key);
    assert.doesNotMatch(studyReference(subject, topic), /Pare e tente|Aplicação orientada|Conferir resposta-modelo/);
    const html = bookView(subject, topic);
    assert.match(html, /<\/article>\s*<footer class="book-footer">/);
    assert.match(html, /data-book-step="-1"[^>]*disabled/);
  }
});

test("o leitor aceita composições editoriais aninhadas", () => {
  const { subject, topic } = all[0];
  const components = [{ kind: "split", children: [
    { kind: "paragraph", text: "Primeira coluna" },
    { kind: "observation", title: "Observação", text: "Segunda coluna" },
  ] }];
  const html = studyReference(subject, { ...topic, slides: [components] });
  assert.match(html, /book-composition--split/);
  assert.match(html, /Primeira coluna[\s\S]+Segunda coluna/);
});

test("a Jornada oferece a prova mais próxima, o cronograma e acesso à Cozinha", () => {
  const now = new Date("2026-11-29T12:00:00-03:00");
  const html = journey(all, emptyJournal(), subjects, undefined, now);
  assert.match(html, /today-card-top">[\s\S]*?<small>8 min<\/small>[\s\S]*?<strong>Jurídico<\/strong>\s*<span class="today-card-topic">/);
  assert.match(html, /id="journey-schedule-title"/);
  assert.match(html, /href="#jornada\/grade"/);
  assert.match(html, /href="#cozinha"/);
});

test("cada missão abre o caderno com uma figura relacionada e seus blocos teóricos são preservados", () => {
  const kindOf = component => component.children ? component.children.flatMap(kindOf) : [component];
  for (const { subject, topic } of all) {
    const slides = chapterSlides(subject, topic);
    const components = slides.flat(1).flatMap(kindOf);
    assert.ok(slides.length < components.length, topic.key);
    assert.match(bookView(subject, topic), /<figure class="book-visual(?: |")/, topic.key);
    for (const note of topic.notes) assert.ok(components.some(component => component.text === note), topic.key);
    assert.ok(topicVisuals[topic.key].length);
  }
});

test("as fontes ilustradas ficam nos slides certos e têm alternativa gráfica independente da rede", () => {
  for (const key of ["ciencias-1", "ciencias-2", "ciencias-3", "ciencias-8", "ingles-5", "matematica-4"]) {
    const { subject, topic } = all.find(mission => mission.key === key);
    const page = bookView(subject, topic);
    assert.match(page, /class="book-visual book-photo" hidden/);
    assert.match(page, /src="https:\/\/thumb\.wikimedia\.org\//);
    assert.match(page, /<figcaption><a href="https:\/\/commons\.wikimedia\.org\//);
    assert.match(page, /<figure class="book-visual">/);
  }
});

test("a ação de prática aparece somente no último slide", t => {
  const { subject, topic } = all[0];
  const lastKey = "varesa:slide:" + topic.key;
  const positions = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: { getItem: key => positions.get(key) },
  });
  t.after(() => delete globalThis.localStorage);
  const options = { controls: "<button>Praticar</button>" };
  assert.match(bookView(subject, topic, options), /data-book-last-action hidden/);
  positions.set(lastKey, String(chapterSlides(subject, topic).length - 1));
  assert.match(bookView(subject, topic, options), /data-book-last-action><button>Praticar/);
  assert.equal(isLastBookSlide(topic.key), true);
});
