import { playSlide } from "./motion.mjs?v=5.4.2";
import { bootstrapIcon, subjectIcon } from "./ui.mjs?v=5.2.2";
import { topicVisuals } from "../data/visuais-caderno.mjs?v=5.3.1";
import { editorialResources } from "../data/recursos-editoriais.mjs?v=5.2.4";
import { safeText as e } from "./core.mjs";
import { bookGeometry, bookSeam, bookStrip } from "./book-geometry.mjs?v=5.2.4";
import { learningBank } from "./mastery.mjs?v=5.2.3";

const chapters = {
  juridico: [
    { headings: ["Conduta, dano e nexo causal", "Subjetiva e objetiva", "Aplicação ao dano no equipamento"] },
    { headings: ["O conjunto de bens", "Empresa, empresário e estabelecimento"] },
    { headings: ["Do pedido à sentença", "O papel das provas"] },
  ],
  estatistica: [
    { headings: ["Três formas de mostrar uma frequência", "Média a partir da tabela"], reference: ["Frequência relativa = contagem ÷ total", "Média = soma dos produtos (valor × frequência) ÷ total"] },
    { headings: ["Como localizar os quartis", "Limites dos outliers", "Como desenhar o box plot"], reference: ["AIQ = Q3 − Q1", "Limites = Q1 − 1,5 × AIQ e Q3 + 1,5 × AIQ"] },
    { headings: ["Da média ao desvio padrão", "Como interpretar a dispersão"], reference: ["Variância = soma dos desvios² ÷ n (população) ou ÷ (n − 1) (amostra)", "Desvio padrão = √variância"] },
    { headings: ["O sinal da covariância", "Direção e força da correlação"] },
  ],
  economia: [
    { headings: ["Preços e poder de compra", "Como calcular a alta", "Indicadores sociais"], reference: ["Variação = índice final ÷ índice inicial − 1"] },
    { headings: ["Meta da Selic", "Renda fixa e garantias", "Ações e dividendos"] },
    { headings: ["O cálculo do montante", "Prazos e taxas na mesma unidade", "Reaplicação em etapas"], reference: ["M = C × (1 + i)ⁿ", "J = M − C"] },
  ],
  fiscal: [
    { headings: ["Compra à vista ou a prazo", "Venda e baixa do estoque"], reference: ["Compra a prazo: débito em Estoques · crédito em Fornecedores", "Baixa: débito em CMV · crédito em Estoques"] },
    { headings: ["Entradas, saídas e saldo", "Da receita ao lucro bruto"], reference: ["Lucro bruto = receita líquida − CMV"] },
    { headings: ["Competência, entidade e continuidade", "Débitos e créditos do ICMS"] },
  ],
  matematica: [
    { headings: ["Termos, potências e sinais", "Produtos notáveis", "Como conferir a fatoração"], reference: ["(a ± b)² = a² ± 2ab + b²", "(a + b)(a − b) = a² − b²"] },
    { headings: ["Do enunciado às equações", "Ângulos dos quadriláteros", "Ajuste no gabarito da lista"] },
    { headings: ["Raízes reais", "Simplificação de radicais", "Teorema de Pitágoras"], reference: ["h² = a² + b²", "A hipotenusa fica diante do ângulo de 90°."] },
    { headings: ["Razões trigonométricas", "Áreas de figuras planas", "Quando a altura precisa ser calculada"], reference: ["sen = oposto ÷ hipotenusa · cos = adjacente ÷ hipotenusa", "tg = oposto ÷ adjacente · Área do triângulo = bh ÷ 2"] },
  ],
};

const sectionIcons = {
  concept: "lightbulb", reference: "journal-text", example: "pen",
  definition: "book-half", timeline: "diagram-3", diagram: "diagram-3",
  "common-error": "info-circle", observation: "info-circle", synthesis: "list-check",
  formula: "calculator", graph: "bar-chart", image: "image", comparison: "list-check",
};

function studySection(kind, title, content) {
  return `<section class="book-section book-section--${kind}">
    <h2>${bootstrapIcon(sectionIcons[kind] ?? "book")}${e(title)}</h2>
    <div class="book-section-content">${content}</div>
  </section>`;
}

function editorialBlock(resource) {
  const { kind, title, columns, rows, entries, caption, text, items, src, alt, steps, value, unit } = resource;
  if (columns) {
    return `<div class="book-section book-table-scroll" role="region" aria-label="${e(title)}" tabindex="0">
      <table class="book-table"><caption><span>${bootstrapIcon("list-check")}${e(title)}</span></caption>
        <thead><tr>${columns.map(column => `<th scope="col">${e(column)}</th>`).join("")}</tr></thead>
        <tbody>${rows.map(([label, ...values]) => `<tr><th scope="row">${e(label)}</th>
          ${values.map(value => `<td>${e(value)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </div>`;
  }
  if (kind === "definition") {
    return studySection(kind, title, `<dl class="book-definitions">${entries.map(([term, description]) =>
      `<div><dt>${e(term)}</dt><dd>${e(description)}</dd></div>`).join("")}</dl>`);
  }
  if (kind === "timeline") {
    return studySection(kind, title, `<ol class="book-timeline">${entries.map(([step, description]) =>
      `<li><strong>${e(step)}</strong> · ${e(description)}</li>`).join("")}</ol>`);
  }
  if (kind === "diagram" && !steps) {
    return studySection(kind, title, `<figure class="book-figure">
      <div class="book-triangle" aria-hidden="true"><span>3</span><span>4</span><span>5</span></div>
      <figcaption>${e(caption)}</figcaption>
    </figure>`);
  }
  if (kind === "image") return studySection(kind, title, `<figure class="book-figure">
    <img src="${e(src)}" alt="${e(alt)}" loading="lazy" decoding="async"><figcaption>${e(caption)}</figcaption></figure>`);
  if (kind === "indicator") return studySection(kind, title, `<p><strong>${e(value)} ${e(unit ?? "")}</strong></p><p>${e(text)}</p>`);
  if (kind === "graph") return studySection(kind, title, `<figure class="book-figure"><ul class="book-bars">${entries.map(([label, amount]) =>
    `<li>${e(label)} <meter min="0" max="${Math.max(1, ...entries.map(([, number]) => number))}" value="${Number(amount)}"></meter> ${e(amount)}</li>`).join("")}</ul>
    <figcaption>${e(caption)}</figcaption></figure>`);
  if (kind === "paragraph") return `<p>${e(text)}</p>`;
  if (kind === "subtitle") return `<h2>${e(title)}</h2>`;
  if (kind === "title") return `<h2 class="book-slide-title">${e(title)}</h2>`;
  if (items || steps) {
    const list = kind === "list" ? "ul" : "ol";
    return studySection(kind, title, `<${list}>${(items ?? steps).map(item => `<li>${e(item)}</li>`).join("")}</${list}>`);
  }
  return studySection(kind, title, `<p>${e(text)}</p>`);
}

export const bookHref = (subject, topic) => "#estudar/" + e(subject.id) + "/" + e(topic.key) + "/livro";

function chapterBlocks(subject, topic) {
  const page = subject.topics.indexOf(topic);
  const canonical = topic.key === subject.id + "-" + (page + 1);
  const { headings = [], reference = [] } = canonical ? chapters[subject.id]?.[page] ?? {} : {};
  const bank = learningBank(topic.key);
  const blocks = topic.notes.map((text, index) => ({
    kind: "concept",
    title: topic.noteHeadings?.[index] ?? headings[index] ?? (index ? "Complemento " + index : "Ideia principal"),
    text,
  }));
  if (bank?.prerequisite && !topic.visual) blocks.unshift({ kind: "reference", title: "Pré-requisitos", text: bank.prerequisite });
  if (topic.visual) blocks.push(topic.visual);
  for (const resource of editorialResources[topic.key] ?? []) {
    // Preserve the explanation as theory until the case exists in the exercise bank.
    blocks.push(resource.kind === "practice"
      ? { kind: "example", title: "Caso resolvido", text: resource.answer }
      : resource);
  }
  if (reference.length) blocks.push({ kind: "formula", title: "Fórmulas e regras", items: reference });
  if (topic.example) blocks.push({ kind: "example", title: "Exemplo resolvido", text: topic.example });
  if (bank?.extension) blocks.push({ kind: "concept", title: "Por trás do raciocínio", text: bank.extension });
  if (headings.length || reference.length) blocks.push({ kind: "synthesis", title: "Síntese", items: reference.length ? reference : headings });
  return blocks;
}

const layouts = new Set(["row", "column", "grid", "split", "full"]);

const visualIcons = {
  "visual-flow": "diagram-3", "visual-compare": "list-check", "visual-chart": "bar-chart",
  "visual-box": "bar-chart", "visual-scatter": "graph-up", "visual-triangle": "diagram-3", "visual-photo": "image",
};

function renderVisual(visual) {
  const { kind, title, entries, caption, labels, points, alt, src, credit, source } = visual;
  const heading = `<h2>${bootstrapIcon(visualIcons[kind])}${e(title)}</h2>`;
  if (kind === "visual-photo") return `<figure class="book-visual book-photo" hidden>
    ${heading}<img src="${e(src)}" alt="${e(alt)}" decoding="async" referrerpolicy="no-referrer">
    <figcaption><a href="${e(source)}" target="_blank" rel="noopener noreferrer">${e(credit)}</a></figcaption>
  </figure>`;
  let content;
  if (kind === "visual-flow") {
    content = `<ol class="book-flow">${entries.map(([label, detail]) =>
      `<li><strong>${e(label)}</strong><span>${e(detail)}</span></li>`).join("")}</ol>`;
  } else if (kind === "visual-compare") {
    content = `<dl class="book-compare">${entries.map(([label, detail]) =>
      `<div><dt>${e(label)}</dt><dd>${e(detail)}</dd></div>`).join("")}</dl>`;
  } else if (kind === "visual-chart") {
    const max = Math.max(1, ...entries.map(([, value]) => value));
    content = `<ul class="book-data-bars">${entries.map(([label, value]) =>
      `<li><span>${e(label)}</span><strong>${e(value.toLocaleString("pt-BR"))}</strong>
        <span class="book-data-track" aria-hidden="true"><i style="width:${value / max * 100}%"></i></span></li>`).join("")}</ul>`;
  } else if (kind === "visual-triangle") {
    content = `<div class="book-visual-triangle" aria-hidden="true"><div class="book-triangle">
      ${labels.map(label => `<span>${e(label)}</span>`).join("")}
    </div>${labels[0] === "Oposto" ? '<span class="book-angle-label">θ</span>' : ""}</div>`;
  } else if (kind === "visual-box") {
    content = `<div class="book-box-plot" aria-hidden="true">
      <i class="book-whiskers"></i><i class="book-quartile-box"></i><i class="book-median"></i>
      <div class="book-plot-scale"><span>2</span><span>4</span><span>6</span><span>8</span><span>10</span></div>
    </div>`;
  } else {
    content = `<div class="book-scatter" aria-hidden="true">${points.map(([a, b]) =>
      `<i style="left:${a / 6 * 100}%;bottom:${b / 7 * 100}%"></i>`).join("")}<span>x</span><span>y</span></div>`;
  }
  return `<figure class="book-visual">${heading}${content}${caption ? `<figcaption>${e(caption)}</figcaption>` : ""}</figure>`;
}

function renderComponent(component) {
  if (Object.hasOwn(visualIcons, component.kind)) return renderVisual(component);
  if (!layouts.has(component.kind)) return editorialBlock(component);
  return `<div class="book-composition book-composition--${component.kind}">${component.children.map(renderComponent).join("")}</div>`;
}

function blockWeight(block) {
  if (block.columns) return 170 + block.rows.length * 83;
  if (block.entries) return 130 + block.entries.length * 70;
  if (block.items) return 110 + block.items.length * 55;
  return 90 + (block.text ?? block.caption ?? "").length;
}

export function chapterSlides(subject, topic) {
  if (topic.slides?.length) return topic.slides;
  const groups = [];
  let group = [];
  let total = 0;
  for (const block of chapterBlocks(subject, topic)) {
    const weight = blockWeight(block);
    if (group.length && (group.length >= 3 || total + weight > 920)) {
      groups.push(group);
      group = [];
      total = 0;
    }
    group.push(block);
    total += weight;
  }
  const previous = groups.at(-1);
  if (group.length === 1 && previous && blockWeight(group[0]) <= 340) {
    if (previous.length < 3 && previous.reduce((n, block) => n + blockWeight(block), 0) + blockWeight(group[0]) <= 1160) {
      previous.push(group[0]);
      group = [];
    } else if (previous.length > 1 && blockWeight(previous.at(-1)) <= 460) {
      group.unshift(previous.pop());
    }
  }
  if (group.length || !groups.length) groups.push(group);

  const visuals = topicVisuals[topic.key] ?? [];
  const diagram = visuals.find(item => item.kind !== "visual-photo");
  const photograph = visuals.find(item => item.kind === "visual-photo");
  const extras = visuals.filter(item => item !== diagram && item !== photograph);
  return groups.map((children, index) => {
    const visual = index === 0 ? diagram : extras[index - 1];
    const side = [...(visual ? [visual] : []), ...(index === 0 && photograph ? [photograph] : [])];
    if (!side.length) return [{ kind: "column", children }];
    return [{ kind: "split", children: [
      { kind: "column", children }, { kind: "column", children: side },
    ] }];
  });
}

export function chapterConcepts(subject, topic) {
  const index = subject.topics.indexOf(topic);
  return topic.noteHeadings ?? chapters[subject.id]?.[index]?.headings ?? [];
}

export function studyReference(subject, topic) {
  return (topic.slides?.length ? topic.slides.flat() : chapterBlocks(subject, topic)).map(renderComponent).join("");
}

const readers = new Map();
const recentPositions = new Map();

function readPosition(topic, total) {
  let index = recentPositions.get(topic);
  if (index === undefined) {
    try { index = Number(localStorage.getItem("varesa:slide:" + topic)); } catch { index = 0; }
  }
  return Number.isInteger(index) ? Math.max(0, Math.min(total - 1, index)) : 0;
}

function slideBody(slides, index) {
  return slides[index].map(renderComponent).join("");
}

export function isLastBookSlide(key) {
  const total = readers.get(key)?.length;
  return Boolean(total && readPosition(key, total) === total - 1);
}

export function bookView(subject, topic, { controls, act = "", requireLastSlide = true } = {}) {
  const slides = chapterSlides(subject, topic);
  readers.set(topic.key, slides);
  const index = readPosition(topic.key, slides.length);
  return `<div class="book-reader" data-topic="${e(topic.key)}">
    <article class="field-book" data-topic="${e(topic.key)}" aria-label="Livro de estudos">
      <div class="book-leaf">
        <section class="book-page" aria-label="Página de leitura" tabindex="0">
          <header class="book-chapter">
            <p class="book-kicker">${subjectIcon(subject.id)}<span>${e(subject.name)}${act ? " · " + e(act) : ""}</span></p>
            <h1 data-shared="topic-${e(topic.key)}">${e(topic.title)}</h1>
          </header>
          <div class="book-slide">${slideBody(slides, index)}</div>
        </section>
      </div>
    </article>
    <footer class="book-footer">
      <nav class="spread-controls" aria-label="Slides do caderno">
        <button type="button" data-book-step="-1" aria-label="Slide anterior" ${index === 0 ? "disabled" : ""}>${bootstrapIcon("arrow-left")}</button>
        <span class="book-page-status" aria-live="polite">${index + 1} / ${slides.length}</span>
        <button type="button" data-book-step="1" aria-label="Próximo slide" ${index === slides.length - 1 ? "disabled" : ""}>${bootstrapIcon("arrow-right")}</button>
      </nav>
      <progress class="book-slide-progress" aria-label="Progresso da leitura" value="${index + 1}" max="${slides.length}"></progress>
      <div class="book-actions"${requireLastSlide ? " data-book-last-action" : ""}${requireLastSlide && !isLastBookSlide(topic.key) ? " hidden" : ""}>${controls ?? ""}</div>
    </footer>
  </div>`;
}

function showLoadedPhotos(container) {
  for (const img of container.querySelectorAll(".book-photo img")) {
    const reveal = () => { img.closest(".book-photo").hidden = false; };
    if (img.complete && img.naturalWidth) reveal();
    else img.addEventListener("load", reveal, { once: true });
  }
}

function stepSlide(reader, delta) {
  const topic = reader.dataset.topic;
  const slides = readers.get(topic);
  const index = readPosition(topic, slides.length);
  const next = index + delta;
  if (next < 0 || next >= slides.length) return;
  recentPositions.set(topic, next);
  try { localStorage.setItem("varesa:slide:" + topic, String(next)); } catch { /* The reading position remains in memory. */ }
  const page = reader.querySelector(".book-page");
  const content = page.querySelector(".book-slide");
  content.innerHTML = slideBody(slides, next);
  showLoadedPhotos(content);
  page.scrollTop = 0;
  positions.delete(topic);
  reader.querySelector(".book-page-status").textContent = (next + 1) + " / " + slides.length;
  reader.querySelector("progress").value = next + 1;
  const back = reader.querySelector('[data-book-step="-1"]');
  const forward = reader.querySelector('[data-book-step="1"]');
  back.disabled = next === 0;
  forward.disabled = next === slides.length - 1;
  const action = reader.querySelector("[data-book-last-action]");
  if (action) action.hidden = !isLastBookSlide(topic);
  const focused = document.activeElement;
  if (reader.contains(focused) && (focused.disabled || focused.closest("[hidden]"))) page.focus({ preventScroll: true });
  playSlide(content, delta);
}

function bindReader(reader) {
  reader.addEventListener("click", event => {
    const button = event.target.closest("[data-book-step]");
    if (button) stepSlide(reader, Number(button.dataset.bookStep));
  });
  reader.addEventListener("keydown", event => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest("input, textarea, select, [contenteditable], .book-table-scroll")) return;
    event.preventDefault();
    stepSlide(reader, event.key === "ArrowLeft" ? -1 : 1);
  });
  let touch;
  reader.addEventListener("touchstart", event => {
    touch = event.touches.length === 1 && !event.target.closest("button, a, .book-table-scroll") ? event.touches[0] : undefined;
  }, { passive: true });
  reader.addEventListener("touchcancel", () => { touch = undefined; }, { passive: true });
  reader.addEventListener("touchend", event => {
    if (!touch) return;
    const end = Array.from(event.changedTouches).find(point => point.identifier === touch.identifier);
    if (!end) { touch = undefined; return; }
    const { clientX, clientY } = end;
    const x = clientX - touch.clientX;
    const y = clientY - touch.clientY;
    touch = undefined;
    if (Math.abs(x) >= 55 && Math.abs(x) > 1.6 * Math.abs(y)) stepSlide(reader, x < 0 ? 1 : -1);
  }, { passive: true });
}

// The artwork is parsed on first use. Subsequent reading views reuse its
// original HTML and update the paper independently of the decorative layers.
let persistentBook;
const positions = new Map();
function rememberBook() {
  if (persistentBook?.isConnected) {
    positions.set(persistentBook.dataset.topic, persistentBook.querySelector(".book-page").scrollTop);
  }
}

function fitBook(reader) {
  const book = reader.querySelector(".field-book");
  const width = book.clientWidth;
  const height = book.clientHeight;
  if (!width || !height) return;
  const { scale, x, y, growth, left, top, right, bottom } = bookGeometry(width, height);
  Object.assign(book.querySelector(".book-leaf").style, {
    left: left + "px", top: top + "px",
    width: (right - left) + "px", height: (bottom - top) + "px",
  });

  const art = book.querySelector(".book-artwork");
  if (!art) return;
  art.classList.toggle("book-artwork--extended", growth >= 1);
  art.style.left = x + "px";
  art.style.top = y + "px";
  art.style.setProperty("--art-scale", scale);
  art.style.setProperty("--art-growth", growth + "px");
  art.style.setProperty("--art-strip-scale", scale + growth / bookStrip);
  art.style.setProperty("--art-seam", bookSeam + "px");
  art.style.setProperty("--art-strip-offset", bookSeam * (scale - 1) + "px");
}

const bookTextures = {
  "--grao": new URL("../assets/book-textures/grain.webp", import.meta.url),
  "--fibra": new URL("../assets/book-textures/fiber.webp", import.meta.url),
};
let artworkReady;
let texturesReady;

function prepareArtwork() {
  return artworkReady ??= import("./book-art.mjs?v=4.4.2").then(({ originalBookHTML }) => {
    const template = document.createElement("template");
    template.innerHTML = originalBookHTML;
    const art = template.content.firstElementChild;
    const artwork = document.createElement("div");
    artwork.className = "book-artwork";
    artwork.setAttribute("aria-hidden", "true");
    for (const [property, url] of Object.entries(bookTextures)) {
      artwork.style.setProperty(property, `url("${url}")`);
    }
    art.classList.add("book-art", "book-art--top");
    artwork.append(art);
    for (const band of ["strip", "bottom"]) {
      // Each band crops the same original artwork. Only the plain center strip grows.
      const layer = art.cloneNode(true);
      layer.removeAttribute("id");
      layer.querySelectorAll("[id]").forEach(node => node.removeAttribute("id"));
      layer.classList.replace("book-art--top", "book-art--" + band);
      artwork.append(layer);
    }
    return artwork;
  }).catch(() => null);
}

export function prepareBook() {
  texturesReady ??= Promise.allSettled(Object.values(bookTextures).map(url => {
    const image = new Image();
    image.src = url.href;
    return image.decode();
  }));
  return Promise.all([prepareArtwork(), texturesReady]);
}

function createBook(reader) {
  bindReader(reader);
  const book = reader.querySelector(".field-book");
  new ResizeObserver(() => fitBook(reader)).observe(book);
  prepareArtwork().then(artwork => {
    if (!artwork) return;
    book.prepend(artwork);
    fitBook(reader);
  }).catch(() => { /* The reading layer also works with its CSS paper fallback. */ });
  return reader;
}

export function renderBookContent(view, fragment) {
  rememberBook();
  const incoming = fragment.querySelector(".book-reader");
  if (!incoming) {
    view.replaceChildren(fragment);
    return;
  }
  const topic = incoming.dataset.topic;
  if (!persistentBook) {
    persistentBook = createBook(incoming);
    view.replaceChildren(fragment);
  } else {
    persistentBook.dataset.topic = topic;
    const leaf = incoming.querySelector(".book-leaf");
    persistentBook.querySelector(".field-book").dataset.topic = topic;
    persistentBook.querySelector(".book-leaf").replaceChildren(...leaf.childNodes);
    persistentBook.querySelector(".book-footer").replaceWith(incoming.querySelector(".book-footer"));
    const oldParent = persistentBook.parentNode;
    const newParent = incoming.parentNode;
    const sameParent = view.contains(persistentBook) && (
      (oldParent === view && newParent === fragment) ||
      (oldParent?.classList?.contains("event-mission") && newParent?.classList?.contains("event-mission"))
    );
    if (sameParent) {
      // Update the surrounding controls without detaching the mounted artwork.
      const after = [];
      while (incoming.nextSibling) after.push(newParent.removeChild(incoming.nextSibling));
      for (const node of [...oldParent.childNodes]) if (node !== persistentBook) node.remove();
      const before = [...newParent.childNodes].filter(node => node !== incoming);
      persistentBook.before(...before);
      persistentBook.after(...after);
    } else {
      incoming.replaceWith(persistentBook);
      view.replaceChildren(fragment);
    }
  }
  fitBook(persistentBook);
  showLoadedPhotos(persistentBook);
  persistentBook.querySelector(".book-page").scrollTop = positions.get(topic) ?? 0;
}

