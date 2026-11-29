export const studyGuides = {
  juridico: {
    source: "Edital de Recuperação 2026 — Jurídico (Direito Civil).",
    preparation: "A prova vem logo depois da aula de 30/11. Revise os três tópicos antes de chegar e use a aula para tirar dúvidas.",
    references: [
      ["Código Civil, arts. 186, 927 e 1.142", "https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm"],
      ["Código de Processo Civil", "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm"],
    ],
    sections: [
      {
        title: "Responsabilidade civil objetiva e subjetiva",
        notes: [
          "Comece por três perguntas. Qual foi a conduta? Qual foi o dano? Qual é o nexo causal entre eles?",
          "Na responsabilidade subjetiva, verifique também dolo (intenção) ou culpa, como negligência ou imprudência. Na objetiva, a obrigação de indenizar pode existir independentemente de culpa nas hipóteses previstas em lei ou quando se aplica a regra da atividade de risco.",
          "Exemplo: um prestador instala uma peça com imprudência e danifica o equipamento do cliente. A imprudência, o dano e o vínculo entre ambos são elementos para analisar a responsabilidade subjetiva.",
        ],
        question: "Na responsabilidade objetiva, quais elementos ainda é preciso analisar?",
        answer: "A conduta ou fato relevante, o dano, o nexo causal e a hipótese que autoriza aplicar a responsabilidade objetiva.",
      },
      {
        title: "Estabelecimento empresarial",
        notes: [
          "É o conjunto organizado de bens usados para exercer a empresa. Pode reunir equipamentos, mercadorias e outros bens materiais ou imateriais.",
          "Pense numa padaria. A atividade é produzir e vender, o empresário é quem exerce a atividade e o estabelecimento reúne os bens organizados para fazê-la funcionar.",
        ],
        question: "Uma padaria muda de endereço e leva equipamentos, estoques e os demais bens organizados. O que isso mostra?",
        answer: "Que o estabelecimento reúne os bens organizados e pode continuar existindo com a mudança do local físico.",
      },
      {
        title: "Processo civil",
        notes: [
          "Em uma sequência típica, o autor apresenta o pedido na petição inicial, o réu é citado e pode se defender, as provas esclarecem os fatos e o juiz profere sentença. Conciliação e recursos podem fazer parte do caminho.",
          "Diferencie pedido, defesa, prova e decisão. Em um caso de indenização, comprovantes e perícia podem ajudar a demonstrar o dano e sua causa.",
        ],
        question: "Qual é a função da contestação?",
        answer: "É a peça em que o réu apresenta sua defesa e responde às alegações e aos pedidos do autor.",
      },
    ],
  },
  estatistica: {
    source: "Revisão para a Recuperação — slides 2–21 e sequência visual da videoaula de Estatística (aprox. 21 min).",
    preparation: "Prova impressa com cinco questões de dois pontos. Leve calculadora, lápis, caneta, borracha e régua. Covariância e correlação vêm calculadas para você interpretar.",
    sections: [
      {
        title: "Frequências e média",
        notes: [
          "Frequência absoluta conta as ocorrências. A relativa é a contagem ÷ total e a percentual é essa fração × 100%. Confira se as contagens somam n e se os percentuais somam 100%, considerando arredondamentos.",
          "Na tabela, multiplique cada valor pela frequência, some os produtos e divida pelo total de observações.",
        ],
        question: "Dois alunos leram 1 livro e três leram 3 livros. Qual é a média e qual percentual leu 3 livros?",
        answer: "Média = (2 × 1 + 3 × 3) ÷ 5 = 2,2 livros. Percentual = 3 ÷ 5 × 100% = 60%.",
      },
      {
        title: "Quartis, outliers e box plot",
        notes: [
          "Ordene os dados. Para esta prova, use posição p × (n + 1), com p = 0,25, 0,50 e 0,75. Se a posição cair entre dois lugares, use a média dos vizinhos conforme a orientação dos slides.",
          "AIQ = Q3 − Q1. Os limites são Q1 − 1,5 × AIQ e Q3 + 1,5 × AIQ. Valores fora deles são outliers.",
          "Desenhe a caixa de Q1 a Q3 e marque a mediana. Os bigodes vão aos valores efetivamente observados mais extremos dentro dos limites. Marque os outliers como pontos isolados.",
        ],
        question: "Se Q1 = 8 e Q3 = 14, quais são os limites? O valor 24 é outlier?",
        answer: "AIQ = 6. Limite inferior = −1 e superior = 23. Como 24 > 23, ele é outlier.",
      },
      {
        title: "Variância e desvio padrão",
        notes: [
          "Calcule a média, subtraia-a de cada valor, eleve os desvios ao quadrado e some. Divida por n para população ou por n − 1 para amostra. Tire a raiz da variância para obter o desvio padrão.",
          "Ao comparar dados na mesma unidade, um desvio padrão menor indica valores mais concentrados em torno da média.",
        ],
        question: "Para a população 2, 4 e 6, quanto valem a variância e o desvio padrão?",
        answer: "Média 4 e soma dos quadrados 8. Variância = 8 ÷ 3 ≈ 2,67 e desvio padrão = √(8/3) ≈ 1,63.",
      },
      {
        title: "Covariância e correlação",
        notes: [
          "A covariância positiva indica que os valores tendem a variar no mesmo sentido. A negativa indica sentidos opostos. Um valor próximo de zero sugere pouca associação linear, considerando a escala. As unidades afetam a magnitude da covariância.",
          "Na correlação de Pearson, o sinal dá a direção e |r| indica a força linear. Uma associação pode ser explicada por uma terceira variável, causalidade reversa ou coincidência.",
        ],
        question: "Qual associação linear é mais forte, r = −0,82 ou r = +0,65? O que o sinal indica?",
        answer: "−0,82 tem maior magnitude. O sinal negativo indica que, conforme uma variável aumenta, a outra tende a diminuir.",
      },
    ],
  },
  economia: {
    source: "Edital de Recuperação 2026 — Economia e Mercado de Capitais.",
    preparation: "Cinco questões de dois pontos. Três tratam de juros compostos. Leve calculadora científica com potências. O celular fica guardado. Refaça os exercícios de Excel à mão.",
    sections: [
      {
        title: "Inflação, IPCA, IDH e Gini",
        notes: [
          "Inflação é a alta geral dos preços. O IPCA acompanha a variação de preços de uma cesta de consumo. Com a renda nominal constante, uma alta de preços reduz o poder de compra.",
          "O número-índice compara um período com a base, geralmente 100. Para comparar dois períodos, faça índice final ÷ índice inicial − 1. Para acumular taxas, multiplique os fatores (1 + i) e subtraia 1.",
          "O IDH reúne saúde, educação e renda. O índice de Gini mede desigualdade na distribuição: na escala de 0 a 1, 0 indica igualdade e valores mais próximos de 1 indicam maior concentração.",
        ],
        question: "Com inflação de 5% e depois 10%, a partir do índice 100, qual é o índice final?",
        answer: "100 × 1,05 × 1,10 = 115,5. A inflação acumulada é 15,5%.",
      },
      {
        title: "Selic e investimentos",
        notes: [
          "O Copom, do Banco Central, define a meta da Selic. Mudanças nela influenciam o custo do crédito e a economia.",
          "Poupança, CDB e títulos do Tesouro Direto são exemplos de renda fixa. Compare emissor, liquidez e regra de rendimento. O FGC cobre produtos elegíveis, como poupança e CDB, conforme suas condições. Títulos públicos contam com a garantia do Tesouro Nacional.",
          "Uma ação representa uma participação na empresa. Dividendos são uma forma de distribuir resultados aos acionistas. A B3 é a bolsa brasileira, onde vários desses ativos são negociados.",
        ],
        question: "Quem emite um CDB e quem emite o título público comprado no Tesouro Direto?",
        answer: "O CDB é emitido por uma instituição financeira. O título público é emitido pelo Tesouro Nacional.",
      },
      {
        title: "Juros compostos e taxas equivalentes",
        notes: [
          "M = C × (1 + i)ⁿ e J = M − C. Para valor presente, C = M ÷ (1 + i)ⁿ. Para achar a taxa, i = (M ÷ C)^(1/n) − 1. Para achar n, compare as potências de (1 + i).",
          "A taxa i e o prazo n devem usar a mesma unidade. Para converter uma taxa mensal em anual, use (1 + i mensal)¹² − 1. Para trimestral, use expoente 3. Se a taxa é anual e o prazo está em dias úteis, o fator na base 252 é (1 + i anual)^(dias úteis ÷ 252).",
          "Ao reaplicar todo o montante, use o saldo final da primeira aplicação como capital da segunda, ou multiplique os fatores de cada etapa.",
        ],
        question: "R$ 1.000 rendem 2% no primeiro mês e 3% no segundo, com reaplicação integral. Quanto sobra ao final?",
        answer: "M = 1.000 × 1,02 × 1,03 = R$ 1.050,60. Os juros somam R$ 50,60.",
      },
    ],
  },
  fiscal: {
    source: "Edital de Recuperação 2026 — Matemática / Fiscal (contabilidade).",
    preparation: "Pratique o ciclo completo de compra, estoque, venda, apuração do resultado e ICMS. Use o mesmo método de avaliação de estoque indicado no exercício.",
    references: [["SEFAZ-SP — Regulamento do ICMS, arts. 85 a 87", "https://legislacao.fazenda.sp.gov.br/Paginas/art085.aspx"]],
    sections: [
      {
        title: "Lançamentos de compras e vendas",
        notes: [
          "Em uma compra simplificada sem impostos, debite Estoques e credite Caixa (à vista) ou Fornecedores (a prazo). Cada lançamento precisa ter o mesmo total a débito e a crédito.",
          "Na venda, debite Caixa ou Clientes e credite Receita de Vendas. Registre também a baixa da mercadoria: débito em CMV (Custo das Mercadorias Vendidas) e crédito em Estoques, pelo custo.",
        ],
        question: "Uma mercadoria que custou R$ 30 é vendida por R$ 50 à vista. Quais são os dois lançamentos, sem impostos?",
        answer: "Débito Caixa e crédito Receita em R$ 50. Débito CMV e crédito Estoques em R$ 30.",
      },
      {
        title: "Ficha de estoques e DRE",
        notes: [
          "Registre entradas, saídas e saldo em quantidade e valor. Em cada saída, o método do exercício define o custo: no PEPS, saem primeiro os lotes mais antigos; na média móvel, recalcule o custo médio a cada entrada.",
          "A DRE mostra o resultado do período. Receita bruta menos deduções dá receita líquida. Receita líquida menos CMV dá lucro bruto. Depois entram as despesas e demais resultados, conforme a estrutura do exercício.",
        ],
        question: "Dez unidades custaram R$ 8 cada. Cinco foram vendidas por R$ 12 cada, sem impostos. Qual é o estoque final e o lucro bruto?",
        answer: "Estoque final de 5 unidades, no valor de R$ 40. Receita de R$ 60, CMV de R$ 40 e lucro bruto de R$ 20.",
      },
      {
        title: "Princípios contábeis e RPA do ICMS",
        notes: [
          "Competência registra receitas e despesas no período em que ocorrem. Entidade separa o patrimônio do negócio do patrimônio do proprietário. Continuidade considera a operação futura normal. Revise os demais nomes e exemplos usados em aula.",
          "Em uma apuração simplificada do ICMS no RPA de São Paulo, confronte os débitos das saídas com os créditos permitidos das entradas e considere o saldo anterior e os ajustes se aparecerem no enunciado.",
        ],
        question: "Em um exercício sem ajustes, há R$ 540 de débitos, R$ 310 de créditos do mês e R$ 40 de saldo credor anterior. Quanto fica a recolher?",
        answer: "R$ 540 − R$ 310 − R$ 40 = R$ 190.",
      },
    ],
  },
  matematica: {
    source: "Edital de Recuperação Final de Matemática e listas das aulas 1 a 4.",
    preparation: "Faça a Parte A antes de cada aula e leve as dúvidas. Faça as quatro Partes B depois das aulas e entregue as resoluções autorais em 04/12, na prova. As listas valem até 1 ponto e a prova vale até 9. Sem calculadora. A prova fornece as razões trigonométricas necessárias.",
    sections: [
      {
        title: "Aula 1 · Cálculo algébrico",
        notes: [
          "Some termos com as mesmas letras e expoentes. Na multiplicação de potências de mesma base, some os expoentes. Na divisão, subtraia, com divisor diferente de zero. Ao subtrair um polinômio, troque o sinal de todos os termos dele.",
          "(a ± b)² = a² ± 2ab + b². (a + b)(a − b) = a² − b². Ao fatorar, procure primeiro o fator comum. Depois teste agrupamento, diferença de quadrados e trinômio quadrado perfeito.",
          "Continue até completar a fatoração. Confira multiplicando os fatores.",
        ],
        question: "Fatore completamente 3x³ − 27x.",
        answer: "3x(x² − 9) = 3x(x + 3)(x − 3).",
      },
      {
        title: "Aula 2 · Sistemas de equações",
        notes: [
          "Defina as incógnitas, traduza dois fatos em duas equações, use substituição ou eliminação e confira o par nas duas equações. Interprete o resultado na unidade do problema.",
          "No quadrilátero, a soma interna é 360°. No paralelogramo, os ângulos opostos são iguais e os consecutivos somam 180°. No trapézio isósceles, os ângulos de cada base são iguais e os ângulos internos junto ao mesmo lado não paralelo são suplementares.",
          "Na questão A7 da lista, o par escrito no gabarito não fecha o total de veículos. As equações c + m = 20 e 4c + 2m = 70 dão 15 carros e 5 motos.",
        ],
        question: "Há 16 cadernos de R$ 5 e de R$ 8. O total é R$ 98. Quantos há de cada?",
        answer: "x + y = 16 e 5x + 8y = 98. Subtraindo 5(x + y) da segunda, 3y = 18. São 10 de R$ 5 e 6 de R$ 8.",
      },
      {
        title: "Aula 3 · Radiciação e Pitágoras",
        notes: [
          "A raiz quadrada principal é não negativa. Uma raiz real de índice par exige radicando não negativo. Raízes ímpares aceitam negativos, como ∛(−27) = −3.",
          "Extraia a potência perfeita do radical. Exemplo: √72 = √(36 × 2) = 6√2. Em raízes quadradas reais, as propriedades do produto e do quociente valem para não negativos, com denominador positivo no quociente. Somas e diferenças exigem outro tratamento.",
          "Em triângulo retângulo, h² = a² + b². A hipotenusa está diante do ângulo de 90°. Para verificar se três lados formam um triângulo retângulo, teste se o quadrado do maior é a soma dos outros dois quadrados.",
        ],
        question: "Um retângulo mede 7 m por 24 m. Quanto mede a diagonal?",
        answer: "√(7² + 24²) = √625 = 25 m.",
      },
      {
        title: "Aula 4 · Trigonometria e áreas",
        notes: [
          "Marque o ângulo de referência. Seno = oposto ÷ hipotenusa, cosseno = adjacente ÷ hipotenusa e tangente = oposto ÷ adjacente. Se trocar o ângulo agudo, os papéis dos catetos se invertem.",
          "Triângulo: A = bh/2. Retângulo e paralelogramo: A = bh. Trapézio: A = (B + b)h/2. Losango: A = Dd/2. Use altura perpendicular e expresse a área em unidade quadrada.",
          "Se o enunciado der um ângulo e um lado inclinado, use trigonometria para achar a altura antes de calcular a área. Nas listas, arredonde só ao final conforme a instrução.",
        ],
        question: "Um triângulo tem base de 12 cm e um lado de 10 cm que faz 30° com a base. Use sen 30° = 0,5. Qual é a área?",
        answer: "A altura é 10 × 0,5 = 5 cm. A área é 12 × 5 ÷ 2 = 30 cm².",
      },
    ],
  },
};

/* Complementos didáticos: procedimentos e erros frequentes, alinhados ao resumo existente. */
const extensions = {
 juridico: [
  [["Roteiro de análise","Identifique o fato e quem o praticou. Descreva o prejuízo concreto e explique a ligação entre fato e dano. Depois determine se o caso exige prova de culpa ou se há uma hipótese de responsabilidade objetiva. Sem nexo causal, não basta apontar que houve dano."],["Atenção na prova","Responsabilidade objetiva não significa indenização automática: continuam relevantes o dano, o nexo causal e o fundamento jurídico aplicável. Dolo é intenção; culpa pode decorrer de negligência, imprudência ou imperícia."]],
  [["Elementos do estabelecimento","Bens materiais incluem máquinas, utensílios e estoque; bens imateriais podem incluir marcas e outros direitos utilizados na atividade. O elemento central é a organização desses bens para exercer a empresa."],["Distinção essencial","Empresa é a atividade econômica organizada; empresário é quem a exerce; estabelecimento é o complexo de bens. O imóvel pode integrar o estabelecimento, mas não é sinônimo dele."]],
  [["Sequência de raciocínio","Localize quem pede a tutela (autor), contra quem (réu), qual é o pedido e quais fatos o justificam. A citação permite ao réu participar do processo; a contestação é a defesa. Documentos, testemunhas e perícia podem ajudar a esclarecer fatos controvertidos."],["Atenção na prova","Sentença não é a mesma coisa que pedido ou contestação. É um pronunciamento judicial; pode haver hipóteses de encerramento sem julgamento do mérito e possibilidade de recurso. A sequência concreta depende do procedimento."]]
 ],
 estatistica: [
  [["Tabela de frequências passo a passo","Organize os valores em linhas. Conte quantas observações pertencem a cada valor (f). Some as frequências para obter n. Divida cada f por n e multiplique por 100 para obter a porcentagem. Acrescente a coluna x × f se precisar da média."],["Erro frequente","Não tire a média apenas dos valores distintos quando têm frequências diferentes. Exemplo: 2 aparece três vezes e 8 uma vez. A média é (2 × 3 + 8 × 1) ÷ 4 = 3,5, não 5."]],
  [["Construção de um box plot","Calcule Q1, Q2 e Q3 depois de ordenar os valores. A caixa representa o intervalo entre Q1 e Q3; Q2 é a mediana. Calcule os limites de 1,5 AIQ e encontre as observações mais extremas ainda dentro desses limites. Desenhe os bigodes até elas."],["Erro frequente","Os limites calculados não são necessariamente observações e não devem virar automaticamente os extremos dos bigodes. Métodos de quartis variam: nesta recuperação siga o procedimento específico indicado nos slides."]],
  [["Exemplo comparativo","Os conjuntos 4, 5, 6 e 1, 5, 9 têm média 5. Os desvios do primeiro são −1, 0, 1; do segundo são −4, 0, 4. As variâncias populacionais são 2/3 e 32/3, respectivamente. O segundo apresenta maior dispersão."],["Unidades e interpretação","A variância está na unidade original elevada ao quadrado; o desvio padrão retorna à unidade original. Não confunda desvio padrão pequeno com média pequena. Confira se o enunciado pede população ou amostra."]],
  [["Leitura de resultados","Observe primeiro o sinal da covariância ou de r. Depois, para Pearson, compare a magnitude absoluta de r, que varia de 0 a 1. Valores próximos de ±1 indicam associação linear forte; próximos de zero, associação linear fraca."],["Limites da interpretação","Correlação zero não exclui relações não lineares. Uma correlação forte não demonstra, sozinha, que uma variável causa a outra. A covariância depende das unidades, enquanto r é adimensional."]]
 ],
 economia: [
  [["Variações sucessivas","Transforme cada porcentagem em fator multiplicativo: aumento de 8% equivale a 1,08; queda de 8%, a 0,92. Multiplique os fatores antes de subtrair 1. Exemplo: +10% e −10% dão 1,10 × 0,90 = 0,99, ou queda de 1%."],["Indicadores não equivalentes","IPCA mede variação de preços, IDH sintetiza dimensões do desenvolvimento humano e Gini mede desigualdade. Um indicador não pode substituir o outro: crescimento de renda média pode coexistir com desigualdade."]],
  [["Comparação de investimentos","Compare o emissor, o prazo de resgate, o risco de crédito e a regra de remuneração. Prefixado tem taxa contratada; pós-fixado acompanha um indicador; híbrido combina componentes. Mesmo renda fixa pode oscilar antes do vencimento."],["Atenção na prova","Selic é uma referência de juros, não a rentabilidade automática de todo investimento. Ações não garantem dividendos nem retorno. O FGC só protege produtos e valores elegíveis nas condições vigentes."]],
  [["Procedimento de cálculo","Identifique C, M, i e n. Converta a porcentagem para decimal (2% = 0,02) e alinhe a unidade de taxa e prazo. Substitua em M = C(1+i)ⁿ. Exemplo: 500 a 4% ao mês por 2 meses resulta em 500 × 1,04² = 540,80."],["Taxas equivalentes e arredondamento","Não multiplique uma taxa mensal por 12 para obter a taxa anual efetiva composta. A taxa equivalente de 2% ao mês é (1,02)¹² − 1, aproximadamente 26,82% ao ano. Preserve casas decimais durante o cálculo e arredonde dinheiro no final."]]
 ],
 fiscal: [
  [["Método das partidas dobradas","Classifique as contas afetadas. Em uma compra à vista, Estoques (ativo) aumenta por débito e Caixa (ativo) diminui por crédito. Em uma venda a prazo, Clientes aumenta por débito e Receita aumenta por crédito."],["Dois registros na venda","A receita corresponde ao preço de venda; o CMV corresponde ao custo dos itens vendidos. Registre separadamente a entrada do valor ou direito a receber e a baixa do estoque. Não use o preço de venda como custo da mercadoria."]],
  [["Média móvel com exemplo","Compre 10 unidades por R$ 4 e depois 10 por R$ 6. O saldo é 20 unidades, custo total R$ 100 e média R$ 5. Se vender 8, o CMV pela média móvel será R$ 40 e o estoque final R$ 60."],["PEPS e resultado","Com os mesmos lotes, pelo PEPS as primeiras 8 unidades saem a R$ 4: CMV de R$ 32 e estoque final de R$ 68. Na DRE, o CMV reduz a receita líquida para apurar o lucro bruto; não é uma segunda receita."]],
  [["Competência versus caixa","Se uma venda é realizada em novembro e recebida em dezembro, a receita pertence, em regra, ao período em que foi reconhecida pelo regime de competência, não necessariamente ao mês do recebimento."],["Apuração simplificada do imposto","Separe débitos das saídas, créditos admitidos das entradas e saldos anteriores. Subtraia os créditos e o saldo credor dos débitos, considerando ajustes fornecidos. Saldo negativo pode representar crédito a transportar; siga as regras do enunciado."]]
 ],
 matematica: [
  [["Organização de expressões","Retire parênteses respeitando os sinais, agrupe termos semelhantes e aplique as regras de potência. Exemplo: 3x² − (x² − 2x) = 2x² + 2x. Fatorando, resulta em 2x(x+1)."],["Identificação de padrões","Comece pelo maior fator comum. Depois verifique se existe diferença de quadrados ou quadrado perfeito. Em x² − 6x + 9, os extremos são x² e 3², e o termo central é −2·x·3; portanto, (x−3)². Não confunda (a+b)² com a²+b²."]],
  [["Substituição e eliminação","Em x+y=9 e x−y=3, somar as equações elimina y: 2x=12, x=6. Substitua na primeira: y=3. Confira nas duas. Na substituição, isole uma incógnita e substitua sua expressão na outra equação."],["Geometria e conferência","Desenhe a figura e marque relações de ângulos. Se dois ângulos consecutivos de um paralelogramo são x e 2x, então 3x=180°, logo 60° e 120°. Não suponha que todos os quadriláteros têm ângulos retos."]],
  [["Simplificação de radicais","Procure fatores que sejam potências perfeitas: √48=√(16×3)=4√3. Radicais semelhantes podem ser somados: 2√3+4√3=6√3. Em geral, √(a+b) não é √a+√b."],["Problemas de Pitágoras","Identifique o triângulo retângulo antes de calcular. Para achar um cateto, reorganize: a²=h²−b². Exemplo: h=13 e b=5 dão a=√(169−25)=12. Use a mesma unidade para todos os lados."]],
  [["Escolha da razão trigonométrica","Marque o ângulo e a incógnita. Se conhece a hipotenusa e procura o cateto oposto, use seno; se procura o adjacente, cosseno. Se o problema envolve os dois catetos, use tangente. Escreva a razão antes de substituir os dados."],["Área de figuras compostas","Divida a figura em partes conhecidas e some ou subtraia as áreas. Calcule alturas perpendiculares quando necessário. Exemplo: trapézio de bases 10 e 6, altura 4: (10+6)×4÷2=32 unidades². Não confunda perímetro com área."]]
 ]
};
for (const [id, topics] of Object.entries(extensions)) {
  topics.forEach((entries,i)=>{
    const section=studyGuides[id].sections[i];
    section.noteHeadings={};
    for(const [heading,paragraph] of entries){
      section.noteHeadings[section.notes.length]=heading;
      section.notes.push(paragraph);
    }
  });
}
