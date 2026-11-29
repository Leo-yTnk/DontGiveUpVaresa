import { bootstrapIcon, subjectIcon } from "./ui.mjs?v=5.2.2";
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
};

function studySection(kind, title, content) {
  return `<section class="book-section book-section--${kind}">
    <h2>${bootstrapIcon(sectionIcons[kind] ?? "book")}${e(title)}</h2>
    <div class="book-section-content">${content}</div>
  </section>`;
}

function editorialBlock(resource) {
  const { kind, title, columns, rows, entries, caption, text, answer } = resource;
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
  if (kind === "diagram") {
    return studySection(kind, title, `<figure class="book-figure">
      <div class="book-triangle" aria-hidden="true"><span>3</span><span>4</span><span>5</span></div>
      <figcaption>${e(caption)}</figcaption>
    </figure>`);
  }
  if (kind === "practice") {
    return studySection("example", title, `<p>${e(text)}</p><details><summary>Conferir resposta-modelo</summary><p>${e(answer)}</p></details>`);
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
  const bank = learningBank(topic.key);
  const blocks = [...sections];
  if (topic.visual) blocks.push(editorialBlock(topic.visual));
  blocks.push(...(editorialResources[topic.key] ?? []).filter(resource => includeChecks || resource.kind !== "practice").map(editorialBlock));
  if (reference.length) blocks.push(studySection("reference", "Fórmulas e regras",
    `<ul>${reference.map(line => `<li>${e(line)}</li>`).join("")}</ul>`));
  if (topic.example) blocks.push(studySection("example", "Exemplo resolvido", `<p>${e(topic.example)}</p>`));
  if (includeChecks && bank) {
    if (!topic.visual) blocks.unshift(studySection("reference", "Antes de começar", `<p>${e(bank.prerequisite)}</p>
      <p>Ao terminar, resolva um caso de ${e(topic.title.toLocaleLowerCase("pt-BR"))} e explique o motivo de cada decisão.</p>`));
    if (bank.extension) blocks.push(studySection("concept", "Por trás do raciocínio", `<p>${e(bank.extension)}</p>`));
    if (topic.question && topic.answer) blocks.push(
      studySection("example", "Pare e tente de memória",
        `<p>${e(topic.question)}</p><details><summary>Conferir explicação</summary><p>${e(topic.answer)}</p></details>`));
  }
  if (!sections.length) blocks.unshift(studySection("concept","Material de estudo","<p>O resumo ainda está pendente.</p>"));
  if (includeChecks && !bank && topic.question && topic.answer) blocks.push(studySection("example","Verificação de aprendizagem",
    `<p><strong>${e(topic.question)}</strong></p><details><summary>Conferir explicação</summary><p>${e(topic.answer)}</p></details>`));
  const check = topic.questions?.find(q=>q.key===topic.key+"-check");
  if (includeChecks && check?.solution) blocks.push(studySection("reference","Aplicação orientada",`<p><strong>${e(check.prompt)}</strong></p><p>${e(check.solution)}</p>`));
  if (includeChecks && bank && (headings.length || reference.length)) blocks.push(studySection("synthesis", "Síntese",
    `<ul>${(reference.length ? reference : headings).map(line => `<li>${e(line)}</li>`).join("")}</ul>`));
  return blocks;
}

export function chapterConcepts(subject, topic) {
  const index = subject.topics.indexOf(topic);
  return topic.noteHeadings ?? chapters[subject.id]?.[index]?.headings ?? [];
}

export function studyReference(subject, topic) {
  return studyBlocks(subject, topic, false).join("");
}

export function bookView(subject, topic, { controls, act = "", lead = "" } = {}) {
  const page = subject.topics.indexOf(topic);
  const previous = subject.topics[page - 1];
  const next = subject.topics[page + 1];
  const arrow = (neighbor, direction, label) => neighbor ?
    `<a href="${bookHref(subject, neighbor)}" rel="${direction}" aria-label="${label}: ${e(neighbor.title)}" title="${label}">${bootstrapIcon(direction === "prev" ? "arrow-left" : "arrow-right")}</a>` :
    '<span aria-hidden="true"></span>';
  return `<article class="field-book" data-topic="${e(topic.key)}" aria-label="Livro de estudos">
    <div class="book-leaf">
      <section class="book-page" aria-label="Página de leitura" tabindex="0">
        <header class="book-chapter">
          <p class="book-kicker">${subjectIcon(subject.id)}<span>${e(subject.name)}${act ? " · " + e(act) : ""}</span></p>
          <h1 data-shared="topic-${e(topic.key)}">${e(topic.title)}</h1>
        </header>
        ${lead}${studyBlocks(subject, topic).join("")}
      </section>
      <footer class="book-footer">
        <nav class="spread-controls" aria-label="Tópicos do livro">
          ${arrow(previous, "prev", "Tema anterior")}
          <span class="book-page-status" aria-label="Tema ${page + 1} de ${subject.topics.length}">${page + 1} / ${subject.topics.length}</span>
          ${arrow(next, "next", "Próximo tema")}
        </nav>
        <div class="book-actions">${controls ?? ""}</div>
      </footer>
    </div>
  </article>`;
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

function fitBook(book) {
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

function createBook(book) {
  new ResizeObserver(() => fitBook(book)).observe(book);
  import("./book-art.mjs?v=4.4.2").then(({ originalBookHTML }) => {
    const template = document.createElement("template");
    template.innerHTML = originalBookHTML;
    const art = template.content.firstElementChild;
    const artwork = document.createElement("div");
    artwork.className = "book-artwork";
    artwork.setAttribute("aria-hidden", "true");
    artwork.style.setProperty("--grao", `url("${new URL("../assets/book-textures/grain.webp", import.meta.url)}")`);
    artwork.style.setProperty("--fibra", `url("${new URL("../assets/book-textures/fiber.webp", import.meta.url)}")`);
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
    book.prepend(artwork);
    fitBook(book);
  }).catch(() => { /* The reading layer also works with its CSS paper fallback. */ });
  return book;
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
  fitBook(persistentBook);
  persistentBook.querySelector(".book-page").scrollTop = positions.get(topic) ?? 0;
}

