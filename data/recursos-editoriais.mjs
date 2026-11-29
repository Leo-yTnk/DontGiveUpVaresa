// Supplements derived from the existing recovery guides and worked examples.
export const editorialResources = {
  "juridico-1": [
    { kind: "comparison", title: "O que demonstrar em cada regime",
      columns: ["Regime", "Além de conduta, dano e nexo"],
      rows: [["Subjetiva", "Dolo ou culpa."], ["Objetiva", "Hipótese legal ou atividade de risco que justifique esse regime."]] },
  ],
  "juridico-2": [
    { kind: "definition", title: "Três termos para distinguir", entries: [
      ["Empresa", "A atividade econômica exercida."],
      ["Empresário", "Quem exerce a atividade."],
      ["Estabelecimento", "O conjunto de bens organizado para exercer a atividade."],
    ] },
  ],
  "juridico-3": [
    { kind: "timeline", title: "Uma sequência típica do processo", entries: [
      ["Petição inicial", "O autor apresenta o pedido."],
      ["Citação e defesa", "O réu é chamado ao processo e pode se defender."],
      ["Produção de provas", "Os fatos são examinados."],
      ["Sentença", "O juiz decide o pedido."],
    ] },
  ],
  "estatistica-1": [
    { kind: "table", title: "Exemplo de frequência",
      columns: ["Livros lidos", "Contagem", "Percentual"],
      rows: [["1", "2", "40%"], ["3", "3", "60%"], ["Total", "5", "100%"]] },
  ],
  "estatistica-2": [
    { kind: "table", title: "Leitura do box plot para Q1 = 6 e Q3 = 14",
      columns: ["Medida", "Resultado"], rows: [["Intervalo interquartil", "14 − 6 = 8"], ["Limite inferior", "6 − 12 = −6"], ["Limite superior", "14 + 12 = 26"]] },
    { kind: "observation", title: "Atenção aos bigodes", text: "Marque os bigodes nos valores observados dentro dos limites. Os limites calculados servem para decidir quais pontos são outliers." },
  ],
  "estatistica-3": [
    { kind: "timeline", title: "Do conjunto de valores à dispersão",
      entries: [["Centralize", "Calcule a média e subtraia de cada observação."], ["Eleve ao quadrado", "Some os quadrados dos desvios."], ["Divida", "Use n na população ou n − 1 na amostra."], ["Extraia a raiz", "O desvio padrão volta à unidade original."]] },
  ],
  "estatistica-4": [
    { title: "Direção e intensidade", columns: ["Medida", "Interpretação"],
      rows: [["Covariância", "O sinal indica a direção. A magnitude depende da escala."], ["Correlação de Pearson", "O sinal indica a direção. O módulo mede a intensidade da relação linear."]] },
  ],
  "economia-1": [
    { title: "O indicador depende da pergunta", columns: ["Pergunta", "Indicador"],
      rows: [["Quanto os preços variaram?", "Índice de preços, como o IPCA."], ["Quanto a renda se concentra?", "Índice de Gini."], ["Como comparar saúde, educação e renda?", "IDH."]] },
  ],
  "economia-2": [
    { title: "Relações entre investidor e emissor", columns: ["Ativo", "Relação"],
      rows: [["Título público", "Você adquire um título de dívida do governo."], ["CDB", "Você adquire um título de dívida de um banco."], ["Ação", "Você adquire participação em uma companhia."]] },
  ],
  "economia-3": [
    { title: "Exemplo de juros compostos com R$ 100 a 10% ao mês", columns: ["Mês", "Saldo"],
      rows: [["0", "R$ 100,00"], ["1", "R$ 110,00"], ["2", "R$ 121,00"]] },
    { kind: "synthesis", title: "Antes de calcular", text: "Identifique o capital, deixe a taxa e o prazo na mesma unidade, calcule o montante e subtraia o capital para obter os juros." },
  ],
  "fiscal-1": [
    { title: "Lançamentos de uma venda à vista", columns: ["Fato", "Débito", "Crédito"],
      rows: [["Reconhecer a venda", "Caixa", "Receita de vendas"], ["Baixar a mercadoria", "CMV", "Estoques"]] },
  ],
  "fiscal-2": [
    { kind: "timeline", title: "Custo médio móvel com dois lotes",
      entries: [["Estoque inicial", "10 unidades de R$ 5,00, total de R$ 50,00."], ["Entrada", "10 unidades de R$ 7,00, novo total de R$ 120,00."], ["Novo custo médio", "R$ 120,00 ÷ 20 = R$ 6,00."], ["Saída", "5 unidades geram CMV de R$ 30,00 e saldo de R$ 90,00."]] },
  ],
  "fiscal-3": [
    { title: "Princípios e exemplos", columns: ["Princípio", "Aplicação"],
      rows: [["Competência", "Despesa de novembro pertence a novembro mesmo quando paga depois."], ["Entidade", "Separe gastos do negócio dos gastos pessoais."], ["Continuidade", "Considere a operação futura nas condições usuais."]] },
  ],
  "matematica-1": [
    { title: "Produtos notáveis em uma mesma base", columns: ["Expressão", "Desenvolvimento"],
      rows: [["(x + 3)²", "x² + 6x + 9"], ["(x − 3)²", "x² − 6x + 9"], ["(x + 3)(x − 3)", "x² − 9"]] },
  ],
  "matematica-2": [
    { kind: "timeline", title: "Sistema por eliminação",
      entries: [["Escreva", "x + y = 12 e x − y = 4."], ["Some", "2x = 16, então x = 8."], ["Substitua", "8 + y = 12, então y = 4."], ["Confira", "8 + 4 = 12 e 8 − 4 = 4."]] },
  ],
  "matematica-3": [
    { kind: "diagram", title: "Onde está a hipotenusa?", caption: "Triângulo retângulo com catetos de 3 e 4 unidades e hipotenusa de 5. O lado de 5 unidades fica diante do ângulo reto." },
    { kind: "common-error", title: "Erro comum com radicais", text: "Em geral, √(a + b) não é igual a √a + √b. Por exemplo, √(9 + 16) = 5, enquanto √9 + √16 = 7." },
  ],
  "matematica-4": [
    { title: "Escolha a razão pelos lados disponíveis", columns: ["Razão", "Lados em relação ao ângulo"],
      rows: [["Seno", "Oposto ÷ hipotenusa"], ["Cosseno", "Adjacente ÷ hipotenusa"], ["Tangente", "Oposto ÷ adjacente"]] },
  ],
};

