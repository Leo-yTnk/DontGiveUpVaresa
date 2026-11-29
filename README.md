# Don’t Give Up, Varesa! · 5.4.0

Diário de recuperação do 8º ano, com estudos para as provas de 2026.

- **Jornada** reúne o cronograma oficial, a sessão de hoje, o próximo estudo e o acesso à Cozinha. A sessão prioriza as provas próximas e oferece 15, 30, 45 ou 60 minutos.
- **Missões** organiza os conteúdos por matéria. Cada missão passa por três atos: Compreender, Praticar e Dominar. A prática reúne exercícios inéditos, feedback e retomada dos erros. A avaliação usa um conjunto reservado.
- Na Jornada, o cronograma oferece os filtros **Provas** e **Grade completa**. As metas usam a fórmula **12 − média anual**.
- **Progresso** mostra conclusão de missões, resultados de prática, evidência de aprendizagem, histórico de testes, boletim e acesso à cozinha.

A priorização considera provas próximas, nota mínima, tópicos pendentes, erros, revisões vencidas e pesos conhecidos no edital. [Regras pedagógicas e estrutura do banco](docs/aprendizagem.md) · [Changelog](CHANGELOG.md).

## Dados no dispositivo

O banco IndexedDB usa o nome `varesa-expedicao` e as chaves históricas `profile` e `learning-v1`. Respostas, atos e recompensas são gravados no navegador. O controle de revisão rejeita gravações feitas a partir de uma versão desatualizada do diário em outra aba.

Em **Progresso → Dados neste dispositivo**, é possível exportar e restaurar um backup privado. A importação aceita os formatos anteriores de perfil e banco de questões. Backups antigos podem conter dados pessoais. As rotas numéricas e os links para livros, sessões e recuperação continuam acessíveis.

## Executar e publicar

Execute `python3 -m http.server 8000` na raiz e acesse http://localhost:8000. Rode `node --test tests/*.test.mjs` com Node 22 ou mais recente. O GitHub Actions publica no GitHub Pages após alterações em `main`. Após a primeira visita com conexão, a interface e o conteúdo ficam disponíveis offline. As texturas do livro também são armazenadas para leitura offline. Os arquivos escolares são carregados sob demanda.

A encadernação original é HTML e CSS em `js/book-art.mjs`. A moldura preserva a escala dos adornos e se alonga por uma faixa sem ornamentos para preencher a altura disponível. Cada tema reúne conceitos e exemplos em slides ilustrados. Os esquemas próprios funcionam offline. As fotografias externas têm créditos e são armazenadas depois de carregadas com conexão. Os controles ficam abaixo da encadernação e a navegação aceita teclado e gesto horizontal. O leitor guarda o último slide por tema. As rotas atualizam o conteúdo no mesmo documento, com animação de elementos compartilhados. A preferência do sistema por movimento reduzido é respeitada.

Varesa é uma personagem de Genshin Impact, da HoYoverse. Este é um projeto de fã independente. As licenças dos [ícones](assets/icons/LICENSE-Font-Awesome.txt), da [DM Serif Display](assets/fonts/OFL-DM-Serif-Display.txt) e da [Inter](assets/fonts/OFL-Inter.txt) acompanham o repositório.


### Interface e movimento

As cores, fontes, dimensões e durações ficam em `assets/css/tokens.css`. `components.css` define as superfícies, os controles e seus estados. As folhas da campanha e do caderno aplicam essas regras ao layout e aos materiais de cada tela.

`js/motion.mjs` usa os mesmos tempos do CSS nas entradas, trocas de slide, consultas e recompensas. As transições entre telas medem a posição de origem e animam o elemento de destino. Use `data-shared` quando dois elementos representam o mesmo conteúdo em telas consecutivas. Ao revisar uma interação, confira teclado, tela estreita e movimento reduzido.

### Composição dos slides

O leitor usa os blocos teóricos do tema. Para uma composição editorial explícita, adicione ao tópico uma propriedade `slides` com um array de slides. Cada slide contém os seus próprios componentes, e os componentes estruturais aceitam `children`. Os tipos `row`, `grid` e `split` distribuem componentes lado a lado quando há espaço na página. A ordem do conteúdo é preservada em telas menores.

```js
slides: [[
  { kind: "paragraph", text: "O quadrado da hipotenusa é a soma dos quadrados dos catetos." },
  { kind: "split", children: [
    { kind: "formula", title: "Pitágoras", items: ["h² = a² + b²"] },
    { kind: "example", title: "Catetos de 3 cm e 4 cm", text: "h² = 9 + 16 = 25. A hipotenusa mede 5 cm." },
  ] },
]]
```

O banco de Matemática, Português e Inglês acrescenta 40 questões por tema. O ato Praticar começa com pelo menos dez questões diferentes nessas matérias e cobre todos os objetivos do tema. Os erros voltam ao final e a aprovação exige pelo menos dois terços na avaliação.
