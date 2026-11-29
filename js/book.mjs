import { editorialResources } from "../data/recursos-editoriais.mjs?v=5.0.0";
import { safeText as e } from "./core.mjs";
import { bookGeometry } from "./book-geometry.mjs?v=5.1.1";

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

function studySection(kind, title, content) {
  return `<section class="book-section book-section--${kind}">
    <h2>${e(title)}</h2>
    <div class="book-section-content">${content}</div>
  </section>`;
}

function editorialBlock(resource) {
  const { kind, title, columns, rows, entries, caption, text } = resource;
  if (columns) {
    return `<div class="book-section book-table-scroll" role="region" aria-label="${e(title)}" tabindex="0">
      <table class="book-table"><caption>${e(title)}</caption>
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
  if (kind === "diagram") {
    return studySection(kind, title, `<figure class="book-figure">
      <div class="book-triangle" aria-hidden="true"><span>3</span><span>4</span><span>5</span></div>
      <figcaption>${e(caption)}</figcaption>
    </figure>`);
  }
  return studySection(kind, title, `<p>${e(text)}</p>`);
}

export const bookHref = (subject, topic) => "#estudar/" + e(subject.id) + "/" + e(topic.key) + "/livro";

function studyBlocks(subject, topic, includeChecks = true) {
  const page = subject.topics.indexOf(topic);
  const canonical = topic.key === subject.id + "-" + (page + 1);
  const { headings = [], reference = [] } = canonical ? chapters[subject.id]?.[page] ?? {} : {};
  const sections = topic.notes.map((note, index) =>
    studySection("concept", topic.noteHeadings?.[index] ?? headings[index] ?? (index ? "Complemento " + index : "Ideia principal"), `<p>${e(note)}</p>`));
  const extras = [];
  if (reference.length) extras.push(studySection("reference", "Fórmulas e regras",
    `<ul>${reference.map(line => `<li>${e(line)}</li>`).join("")}</ul>`));
  if (topic.example) extras.push(studySection("example", "Exemplo resolvido", `<p>${e(topic.example)}</p>`));
  const blocks = [...sections, ...extras, ...(editorialResources[topic.key] ?? []).map(editorialBlock)];
  if (!sections.length) blocks.unshift(studySection("concept","Material de estudo","<p>O resumo ainda está pendente.</p>"));
  if (includeChecks && topic.question && topic.answer) blocks.push(studySection("example","Verificação de aprendizagem",
    `<p><strong>${e(topic.question)}</strong></p><details><summary>Conferir explicação</summary><p>${e(topic.answer)}</p></details>`));
  const check = topic.questions?.find(q=>q.key===topic.key+"-check");
  if (includeChecks && check?.solution) blocks.push(studySection("reference","Aplicação orientada",`<p><strong>${e(check.prompt)}</strong></p><p>${e(check.solution)}</p>`));
  return blocks;
}

export function chapterConcepts(subject, topic) {
  const index = subject.topics.indexOf(topic);
  return topic.noteHeadings ?? chapters[subject.id]?.[index]?.headings ?? [];
}

export function studyReference(subject, topic) {
  return studyBlocks(subject, topic, false).join("");
}

// Keep headings with their content and balance the two physical leaves using
// editorial blocks. Each leaf scrolls independently when a section is long.
function bookPages(subject, topic) {
  const blocks = studyBlocks(subject, topic);
  const total = blocks.reduce((length, block) => length + block.length, 0);
  let left = 0;
  let split = 1;
  for (let i = 0; i < blocks.length - 1; i++) {
    left += blocks[i].length;
    if (Math.abs(total / 2 - left) <= Math.abs(total / 2 - (left - blocks[i].length))) split = i + 1;
    else break;
  }
  return [blocks.slice(0, split), blocks.slice(split)].map((parts, i) =>
    `<section class="book-page" aria-label="Página ${i + 1} de 2" tabindex="0"${i ? " hidden" : ""}>
      ${parts.join("") || "<p>Fim deste tópico.</p>"}
    </section>`).join("");
}

export function bookView(subject, topic, { controls, standalone = false, act = "" } = {}) {
  const page = subject.topics.indexOf(topic);
  const previous = subject.topics[page - 1];
  const next = subject.topics[page + 1];
  return `<article class="field-book" data-topic="${e(topic.key)}" aria-label="Livro de estudos">
    <div class="book-leaf">
      <header class="book-chapter">
        <p class="book-kicker"><span>${e(subject.name)}${act ? " · " + e(act) : ""}</span><span aria-label="Tópico ${page + 1} de ${subject.topics.length}">${page + 1} / ${subject.topics.length}</span></p>
        <h1 data-shared="topic-${e(topic.key)}">${e(topic.title)}</h1>
      </header>
      <div class="book-scroll">${bookPages(subject, topic)}</div>
      <footer class="book-footer">
        <nav class="spread-controls" aria-label="Páginas do livro">
          <button type="button" data-book-turn="-1" aria-label="Página anterior" title="Página anterior" disabled><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg></button>
          <span class="book-page-status" role="status" data-book-position>1 / 2</span>
          <button type="button" data-book-turn="1" aria-label="Próxima página" title="Próxima página" disabled><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg></button>
        </nav>
        <div class="book-actions">${controls ?? ""}</div>
      </footer>
    </div>
  </article>
  ${standalone && (previous || next) ? `<nav class="book-pager" aria-label="Navegar pelos tópicos"><span>Outros tópicos</span>
        ${previous ? `<a href="${bookHref(subject, previous)}"><span>Anterior</span>${e(previous.title)}</a>` : ""}
        ${next ? `<a href="${bookHref(subject, next)}"><span>Próximo</span>${e(next.title)}</a>` : ""}
      </nav>` : ""}`;
}

// The artwork is parsed on first use. Subsequent reading views reuse its
// original HTML and update the paper independently of the decorative layers.
let persistentBook;
const positions = new Map();
const portrait = globalThis.matchMedia?.("(max-width: 819px)") ?? { matches: false };

function pagesIn(book) {
  return [...book.querySelectorAll(".book-page")];
}

function positionOf(book) {
  return Number(book.dataset.page ?? 0);
}

function rememberBook() {
  if (!persistentBook?.isConnected) return;
  positions.set(persistentBook.dataset.topic, {
    page: positionOf(persistentBook), scroll: pagesIn(persistentBook).map((page, index) => page.hidden ? positions.get(persistentBook.dataset.topic)?.scroll[index] ?? 0 : page.scrollTop),
  });
}

function displayPage(book, index, focus = false) {
  const pages = pagesIn(book);
  const current = Math.max(0, Math.min(pages.length - 1, index));
  book.dataset.page = current;
  pages.forEach((page, i) => { page.hidden = portrait.matches && i !== current; });
  book.querySelector("[data-book-position]").textContent = (current + 1) + " / " + pages.length;
  book.querySelector('[data-book-turn="-1"]').disabled = current === 0;
  book.querySelector('[data-book-turn="1"]').disabled = current === pages.length - 1;
  if (focus) pages[current]?.focus({ preventScroll: true });
}

export function turnBookPage(book, delta) {
  if (!book) return;
  const next = positionOf(book) + delta;
  if (next < 0 || next >= pagesIn(book).length) return;
  rememberBook();
  displayPage(book, next, true);
  const page = pagesIn(book)[next];
  if (portrait.matches) page.scrollTop = positions.get(book.dataset.topic)?.scroll[next] || 0;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    page.getAnimations?.().forEach(animation => animation.cancel());
    page.animate?.([
      { opacity: .5, translate: (portrait.matches ? delta * 12 : 0) + "px 0" },
      { opacity: 1, translate: "none" },
    ], { duration: 210, easing: "cubic-bezier(.22,.72,.18,1)" });
  }
}

function fitBook(book) {
  const width = book.clientWidth;
  const height = book.clientHeight;
  if (!width || !height) return;
  book.dataset.bookMode = portrait.matches ? "portrait" : "spread";
  const leaf = book.querySelector(".book-leaf");
  const geometry = bookGeometry(width, height, portrait.matches);
  const art = book.querySelector(".book-art");
  if (art) {
    Object.assign(art.style, {
      left: geometry.x + "px", top: geometry.y + "px", transform: "scale(" + geometry.scale + ")",
    });
    art.style.setProperty("--book-stretch", geometry.stretch);
    art.style.setProperty("--book-growth", geometry.growth + "px");
  }
  Object.assign(leaf.style, {
    left: geometry.left + "px", top: geometry.top + "px",
    width: (geometry.right - geometry.left) + "px", height: (geometry.bottom - geometry.top) + "px",
  });
}

function createBook(book) {
  new ResizeObserver(() => fitBook(book)).observe(book);
  portrait.addEventListener("change", () => {
    rememberBook();
    displayPage(book, positionOf(book));
    fitBook(book);
    restoreBook(book);
  });
  book.addEventListener("focusin", event => {
    const page = event.target.closest(".book-page");
    if (page) displayPage(book, pagesIn(book).indexOf(page));
  });
  import("./book-art.mjs?v=4.4.2").then(({ originalBookHTML }) => {
    const template = document.createElement("template");
    template.innerHTML = originalBookHTML;
    const art = template.content.firstElementChild;
    art.classList.add("book-art");
    art.setAttribute("aria-hidden", "true");
    art.style.setProperty("--grao", `url("${new URL("../assets/book-textures/grain.webp", import.meta.url)}")`);
    art.style.setProperty("--fibra", `url("${new URL("../assets/book-textures/fiber.webp", import.meta.url)}")`);
    book.prepend(art);
    fitBook(book);
  }).catch(() => { /* The reading layer also works with its CSS paper fallback. */ });
  return book;
}

function restoreBook(book) {
  const saved = positions.get(book.dataset.topic);
  if (!saved) return;
  pagesIn(book).forEach((page, i) => { if (!page.hidden) page.scrollTop = saved.scroll[i]; });
}

export function renderBookContent(view, fragment) {
  rememberBook();
  const incoming = fragment.querySelector(".field-book");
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
    persistentBook.querySelector(".book-leaf").replaceChildren(...leaf.childNodes);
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
  displayPage(persistentBook, positions.get(topic)?.page ?? 0);
  fitBook(persistentBook);
  restoreBook(persistentBook);
}
