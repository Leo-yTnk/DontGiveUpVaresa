import { originalBookHTML } from "./book-art.mjs?v=4.4.2";
import { safeText as e } from "./core.mjs";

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

export const bookHref = (subject, topic) => "#estudar/" + e(subject.id) + "/" + e(topic.key) + "/livro";

export function bookView(subject, topic, { controls, standalone = false, sharedKey = topic.key } = {}) {
  const page = subject.topics.indexOf(topic);
  const canonical = topic.key === subject.id + "-" + (page + 1);
  const { headings = [], reference = [] } = canonical ? chapters[subject.id]?.[page] ?? {} : {};
  const previous = subject.topics[page - 1];
  const next = subject.topics[page + 1];
  const sections = topic.notes.map((note, index) =>
    studySection("concept", topic.noteHeadings?.[index] ?? headings[index] ?? (index ? "Complemento " + index : "Ideia principal"), `<p>${e(note)}</p>`));
  const extras = [];
  if (reference.length) extras.push(studySection("reference", "Fórmulas e regras",
    `<ul>${reference.map(line => `<li>${e(line)}</li>`).join("")}</ul>`));
  if (topic.example) extras.push(studySection("example", "Exemplo resolvido", `<p>${e(topic.example)}</p>`));
  const blocks = [...sections,...extras];
  if (!sections.length) blocks.unshift(studySection("concept","Material de estudo","<p>O resumo ainda está pendente.</p>"));
  if (topic.question && topic.answer) blocks.push(studySection("example","Verificação de aprendizagem",
    `<p><strong>${e(topic.question)}</strong></p><details><summary>Conferir explicação</summary><p>${e(topic.answer)}</p></details>`));
  const check = topic.questions?.find(q=>q.key===topic.key+"-check");
  if (check?.solution) blocks.push(studySection("reference","Aplicação orientada",`<p><strong>${e(check.prompt)}</strong></p><p>${e(check.solution)}</p>`));
  return `<article class="field-book" aria-label="Livro de estudos">
    <div class="book-leaf">
      <header class="book-chapter">
        <p class="book-kicker"><span>${e(subject.name)}</span><span aria-label="Tópico ${page + 1} de ${subject.topics.length}">${page + 1} / ${subject.topics.length}</span></p>
        <h1 data-shared="${e(sharedKey)}">${e(topic.title)}</h1>
      </header>
      <div class="book-scroll"><div class="book-notes">${blocks.join("")}</div></div>
      <nav class="spread-controls" aria-label="Páginas do livro"><button type="button" data-book-turn="-1" disabled>‹ Anterior</button><span aria-live="polite" data-book-position>1–2</span><button type="button" data-book-turn="1" disabled>Próxima ›</button></nav>
      <div class="book-actions">${controls ?? ""}</div>
      ${standalone && (previous || next) ? `<nav class="book-pager" aria-label="Navegar pelos tópicos">
        ${previous ? `<a href="${bookHref(subject, previous)}"><span>Anterior</span>${e(previous.title)}</a>` : ""}
        ${next ? `<a href="${bookHref(subject, next)}"><span>Próximo</span>${e(next.title)}</a>` : ""}
      </nav>` : ""}
    </div>
  </article>`;
}

// The original 1672×941 artwork is parsed only once. The reading leaf lives
// inside its original upper-page group; only its content is replaced.
let persistentBook;
let bookObserver;
const desktopBook = matchMedia("(min-width: 760px)");

function paginateBook(book, delta = 0, target = null) {
  const notes=book.querySelector(".book-notes");
  const scroll=book.querySelector(".book-scroll");
  if(!notes||!scroll)return;
  if(!desktopBook.matches){
    notes.style.removeProperty("--book-page-offset");
    book.dataset.spread="0";
    return;
  }
  const width=notes.clientWidth;
  if(!width||!notes.clientHeight)return;
  const gap=parseFloat(getComputedStyle(notes).columnGap)||0;
  const step=width+gap;
  const columnWidth=(width-gap)/2;
  // Multicolumn fragmentation flows the same semantic document into physical
  // pages. Measure actual overflow rather than counting notes or cards.
  const columns=Math.max(2,Math.round((notes.scrollWidth+gap)/(columnWidth+gap)));
  const total=Math.ceil(columns/2);
  let index=Number(book.dataset.spread||0)+delta;
  if(target){
    const rect=target.getBoundingClientRect(), origin=notes.getBoundingClientRect();
    index=Math.floor(Math.max(0,rect.left-origin.left)/step);
  }
  index=Math.max(0,Math.min(total-1,index));
  book.dataset.spread=String(index);
  notes.style.setProperty("--book-page-offset",(-index*step)+"px");
  book.querySelector("[data-book-position]").textContent=(index*2+1)+"–"+Math.min(index*2+2,columns)+" / "+columns;
  book.querySelector('[data-book-turn="-1"]').disabled=index===0;
  book.querySelector('[data-book-turn="1"]').disabled=index===total-1;
  scroll.scrollLeft=0;
}
export function turnBookPage(book,delta){
  if(!book||!desktopBook.matches)return;
  paginateBook(book,delta);
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
    book.querySelector(".book-notes").animate?.([{opacity:.45},{opacity:1}],{duration:130,easing:"ease-out"});
  }
}
function fitBook(book) {
  const w=book.clientWidth,h=book.clientHeight;
  if(!w||!h)return;
  const desktop=desktopBook.matches;
  const scale=Math.min(w/1672,h/941);
  const sx=desktop?scale:w/1672,sy=desktop?scale:h/900;
  const art=book.querySelector(".book-art");
  art.style.setProperty("--book-sx",sx);
  art.style.setProperty("--book-sy",sy);
  art.style.setProperty("--book-left",(desktop?(w-1672*scale)/2:0)+"px");
  art.style.setProperty("--book-top",(desktop?(h-941*scale)/2:0)+"px");
  art.style.setProperty("--book-ix",1/sx);
  art.style.setProperty("--book-iy",1/sy);
  art.style.setProperty("--book-ornament-y",Math.min(1,sx/sy));
  art.style.setProperty("--book-ornament-x",Math.min(1,sy/sx));
  art.style.setProperty("--book-content-w",(1274*sx)+"px");
  art.style.setProperty("--book-content-h",((desktop?645:610)*sy)+"px");
  paginateBook(book);
}
function anchorOrnament(node,x,y) {
  if(!node)return;
  const wrapper=document.createElement("div");
  wrapper.className="book-ornament-anchor";
  wrapper.style.transformOrigin=x+"px "+y+"px";
  node.before(wrapper);wrapper.append(node);
}
function createBook(book,leaf) {
  const tpl=document.createElement("template");
  tpl.innerHTML=originalBookHTML;
  const art=tpl.content.firstElementChild;
  art.classList.add("book-art");
  art.querySelector("#pagina-superior").append(leaf);
  // Adapt the vertical paper span without squashing the original individual
  // ornaments on tall/narrow screens. Every original path and gradient remains.
  for(const [id,x,y] of [["cartao",1180,113],["medalhao",1180,113],["encaixe-superior",836,100],["encaixe-inferior",836,840],["fecho-superior",1555,310],["fecho-inferior",1555,700],["marcador",1116,813]]) {
    anchorOrnament(art.querySelector("#"+id),x,y);
  }
  const corners=art.querySelector("#ornamentos-pagina")?.children[1];
  if(corners){
    [...corners.children].forEach((node,i)=>anchorOrnament(node,i%2?1494:168,i<2?139:782));
  }
  book.append(art);
  bookObserver=new ResizeObserver(()=>fitBook(book));
  bookObserver.observe(book);
  desktopBook.addEventListener("change",()=>fitBook(book));
  book.addEventListener("toggle",()=>paginateBook(book),true);
  book.addEventListener("focusin",event=>{
    if(event.target.closest(".book-notes"))paginateBook(book,0,event.target);
  });
  document.fonts?.ready.then(()=>fitBook(book));
  return book;
}
export function renderBookContent(view,fragment) {
  const incoming=fragment.querySelector(".field-book");
  if(!incoming){view.replaceChildren(fragment);return;}
  const leaf=incoming.querySelector(".book-leaf");
  if(!persistentBook){
    persistentBook=createBook(incoming,leaf);
    view.replaceChildren(fragment);
  }else{
    persistentBook.querySelector(".book-leaf").replaceChildren(...leaf.childNodes);
    persistentBook.dataset.spread="0";
    const oldParent=persistentBook.parentNode,newParent=incoming.parentNode;
    const sameParent=view.contains(persistentBook)&&(
      (oldParent===view&&newParent===fragment)||
      (oldParent?.classList?.contains("event-mission")&&newParent?.classList?.contains("event-mission"))
    );
    if(sameParent){
      // Keep the book and its artwork connected to the DOM between topics.
      const before=[],after=[];let found=false;
      for(const node of [...newParent.childNodes]){
        if(node===incoming){found=true;continue;}
        (found?after:before).push(node);
      }
      for(const node of [...oldParent.childNodes])if(node!==persistentBook)node.remove();
      persistentBook.before(...before);
      persistentBook.after(...after);
    }else{
      incoming.replaceWith(persistentBook);
      view.replaceChildren(fragment);
    }
  }
  fitBook(persistentBook);
}
