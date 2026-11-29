import assert from "node:assert/strict";
import test from "node:test";
import { bookView, chapterSlides, studyReference } from "../js/book.mjs";
import { missions } from "../js/campaign.mjs";
import { journey } from "../js/journal-view.mjs";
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
  assert.match(html, /today-card-copy"><strong>Jurídico<\/strong>/);
  assert.match(html, /id="journey-schedule-title"/);
  assert.match(html, /href="#jornada\/grade"/);
  assert.match(html, /href="#cozinha"/);
});
