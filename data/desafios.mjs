// Five additional questions per topic: two for practice and three for assessment.
const numeric = (prompt, answer, ...steps) => ({ prompt, answer: String(answer), numeric: true, solution: steps.join("\n") });
const choice = (prompt, options, ...steps) => ({ prompt, options, answer: options[0], solution: steps.join("\n") });

const legal = {
  "juridico-1": [
    choice("O dano apareceu antes da conduta atribuída ao réu. Qual elemento fica comprometido?", ["Nexo causal", "Dano", "Capacidade civil"], "Compare a ordem dos fatos. A conduta posterior não explica um dano já existente.", "O nexo causal exige ligação entre a conduta relevante e o dano."),
    choice("Um motorista deliberadamente destrói o portão do vizinho. Como classificar o elemento subjetivo?", ["Dolo", "Negligência", "Imprudência"], "O enunciado descreve ação deliberada dirigida ao dano.", "Negligência é a falta de cuidado. Aqui há intenção."),
    choice("Uma atividade de risco causou dano comprovado. Sem prova de culpa, qual análise é adequada?", ["Verificar o regime objetivo aplicável e o nexo", "Afastar qualquer responsabilidade", "Presumir intenção de causar dano"], "Identifique primeiro o regime aplicável à atividade.", "Mesmo sem depender de culpa, a responsabilidade objetiva exige dano e nexo."),
    choice("Um prestador deixou de isolar uma área como era devido. O cliente caiu em razão disso. Quais fatos sustentam a análise subjetiva?", ["Omissão culposa, lesão e vínculo entre elas", "Apenas a presença do cliente", "Apenas a lesão"], "A falta de isolamento é uma omissão relevante. A lesão é o dano.", "O vínculo aparece porque a queda decorreu da omissão."),
    choice("Em um regime objetivo, o dano decorreu exclusivamente de um fato sem relação com a atividade do réu. O que falta?", ["Nexo entre a atividade e o dano", "Intenção do réu", "Valor financeiro da atividade"], "Separe a ocorrência do dano e sua causa.", "O regime objetivo pode dispensar culpa, mas não cria ligação causal onde ela inexiste."),
  ],
  "juridico-2": [
    choice("A clientela compra de uma loja online. A loja organiza estoque, máquinas e uma marca para operar. O que é o estabelecimento?", ["O conjunto organizado de bens", "O volume de vendas", "A pessoa do empresário"], "Liste os meios usados na atividade e observe como foram reunidos.", "A atividade é a empresa. O conjunto de bens organizado para exercê-la é o estabelecimento."),
    choice("Uma escola comercial transfere suas instalações e leva a estrutura organizada. Qual mudança, sozinha, não define outro estabelecimento?", ["A troca de endereço", "A reorganização dos bens", "A incorporação de uma nova estrutura"], "Substitua o endereço mentalmente, mantendo os recursos e a organização.", "Estabelecimento e endereço não são conceitos equivalentes."),
    choice("Uma pequena empresa usa uma marca e uma máquina locada. Qual distinção é correta?", ["A marca é imaterial e a máquina é material", "Ambas são imateriais", "Ambas são imóveis"], "Classifique pela natureza do bem, não por como ele foi obtido.", "A máquina é física. A marca é um bem imaterial."),
    choice("O dono de uma padaria vende um único forno usado. Isso, por si só, transfere o estabelecimento?", ["Não, foi transferido um bem isolado", "Sim, qualquer venda transfere o estabelecimento", "Sim, desde que o forno seja material"], "Identifique o objeto da venda: um forno.", "O estabelecimento é um conjunto organizado, não cada bem em separado."),
    choice("Qual alternativa distingue corretamente empresário, empresa e estabelecimento?", ["Sujeito, atividade e conjunto organizado de bens", "Atividade, sujeito e endereço", "Sujeito, imóvel e atividade"], "Pergunte quem exerce, o que exerce e com quais meios.", "Essas três respostas correspondem, respectivamente, ao empresário, à empresa e ao estabelecimento."),
  ],
  "juridico-3": [
    choice("O autor junta fotos da falha e notas de conserto. Qual é a função desses documentos?", ["Ajudar a provar os fatos alegados", "Substituir a sentença", "Citar o réu"], "Separe o pedido do suporte apresentado para fundamentá-lo.", "Fotos e notas são meios de prova documental."),
    choice("A parte ré nega a origem do dano logo após ser citada. Em qual peça apresenta essa defesa?", ["Contestação", "Petição inicial", "Laudo"], "Quem se defende é o réu.", "A contestação é a peça usada para responder às alegações do autor."),
    choice("A causa de uma rachadura exige conhecimento de engenharia. Que meio de prova atende a essa necessidade?", ["Perícia", "Citação", "Contestação"], "A origem física da rachadura depende de análise técnica.", "A perícia produz esclarecimento especializado. O juiz aprecia essa prova e decide."),
    choice("Qual sequência representa as funções típicas de um processo contestado?", ["Pedido, citação, defesa, provas e sentença", "Sentença, provas, pedido e defesa", "Defesa, pedido, sentença e citação"], "O processo começa pelo pedido. A citação chama o réu a participar.", "Depois da oportunidade de defesa e da produção de provas cabíveis, o juiz decide."),
    choice("Uma perícia identifica a causa do vazamento. Quem decide se o pedido de indenização procede?", ["O juiz, considerando a prova", "O perito, por ter elaborado o laudo", "O autor, por ter formulado o pedido"], "O laudo esclarece uma questão técnica.", "A decisão sobre o pedido pertence ao juiz."),
  ],
};

const concepts = {
  "estatistica-4": [
    [["r = −0,75", "r = +0,60", "r = +0,12"], "Qual coeficiente indica a associação linear mais intensa?", "Compare os módulos, que medem intensidade sem considerar direção.", "0,75 supera 0,60 e 0,12. O sinal negativo indica direções opostas."],
    [["O módulo de r permanece igual", "O módulo de r dobra", "r passa a zero"], "A altura foi convertida de metros para centímetros. O que acontece à intensidade da correlação de Pearson?", "A conversão multiplica todos os valores de altura por uma constante positiva.", "A padronização embutida em Pearson cancela essa mudança de escala."],
    [["Há associação, mas o calor pode explicar ambas as variáveis", "Comprar sorvete causa calor", "r positivo prova causa direta"], "Vendas de sorvete e uso de ventiladores crescem juntos. Qual interpretação é defensável?", "Um r positivo indica tendência de aumento conjunto.", "Uma terceira variável, como a temperatura, pode influenciar os dois resultados."],
    [["Uma associação curva forte ainda é possível", "Não existe relação entre as variáveis", "A relação é necessariamente crescente"], "O gráfico mostra uma curva em U e Pearson fica perto de zero. O que isso indica?", "Na primeira metade, valores de y caem com x; na segunda, sobem.", "As tendências opostas podem se compensar em Pearson, que mede relação linear."],
    [["r não muda se ambas as escalas aumentam por fatores positivos", "r aumenta quando os números aumentam", "r precisa estar na unidade dos dados"], "Duas equipes medem as mesmas grandezas em unidades diferentes. Que resultado deve coincidir?", "Conversões multiplicativas positivas alteram escalas, não o padrão de associação.", "Pearson é adimensional e mantém o sinal e o módulo."],
  ],
  "economia-2": [
    [["Liquidez e prazo de resgate", "Somente a taxa anunciada", "Somente o nome do distribuidor"], "O dinheiro pode ser necessário amanhã. Qual aspecto precisa ser conferido antes da taxa?", "A finalidade exige acesso rápido ao recurso.", "Verifique se o resgate é permitido e quando o dinheiro fica disponível."],
    [["Título público", "CDB", "Ação"], "Um produto representa uma dívida do Tesouro Nacional. Qual é ele?", "Identifique o emissor antes de comparar rendimentos.", "No CDB, o emissor é uma instituição financeira; em um título público federal, é o Tesouro."],
    [["Pode haver perda numa venda antes do vencimento", "Renda fixa garante ganho a qualquer momento", "O preço nunca muda"], "O preço de um título prefixado caiu após as taxas de mercado subirem. O que pode ocorrer se ele for vendido hoje?", "O comprador compara o fluxo fixo do título antigo com taxas novas mais altas.", "Para competir, o preço do título antigo pode cair; a venda antecipada realiza o preço vigente."],
    [["O investidor detém participação da empresa", "O investidor emprestou ao Tesouro", "A taxa futura de dividendos é fixa"], "Uma pessoa comprou ações de uma companhia. O que pode afirmar?", "Uma ação é parte do capital de uma companhia.", "Dividendos dependem dos resultados e decisões aplicáveis; não são juros fixos."],
    [["Um paga taxa nominal conhecida e o outro acompanha um índice", "Ambos travam a mesma rentabilidade nominal", "Só o prefixado tem emissor"], "Qual diferença existe entre um investimento prefixado e um pós-fixado vinculado ao CDI?", "No prefixado, a taxa contratada já é conhecida.", "No pós-fixado, o índice varia durante o período. O rendimento efetivo depende dessa trajetória."],
  ],
  "fiscal-1": [
    [["Débito em Estoques e crédito em Fornecedores", "Débito em Caixa e crédito em Receita", "Débito em Fornecedores e crédito em Estoques"], "A loja recebeu mercadoria e pagará ao fornecedor em 30 dias, sem impostos. Qual o lançamento?", "A entrada aumenta o ativo Estoques, registrado a débito.", "A compra ainda não foi paga e aumenta o passivo Fornecedores, registrado a crédito."],
    [["Débito em Caixa e crédito em Clientes", "Débito em Estoques e crédito em Clientes", "Débito em Receita e crédito em Caixa"], "A loja recebeu uma venda reconhecida anteriormente a prazo. Qual o lançamento do recebimento?", "O dinheiro entra em Caixa. Debite esse ativo.", "O direito anterior desaparece; credite Clientes. A receita já foi reconhecida quando ocorreu a venda."],
    [["240 de receita e 150 de CMV", "390 de receita e zero de CMV", "90 de receita e zero de CMV"], "Venda à vista por R$ 240 de mercadoria que custou R$ 150, sem impostos. Quais valores são reconhecidos?", "A venda gera receita de R$ 240 e entrada em Caixa.", "A baixa, separada da venda, debita CMV e credita Estoques por R$ 150."],
    [["Débito em Fornecedores e crédito em Caixa", "Débito em Estoques e crédito em Caixa", "Débito em Caixa e crédito em Fornecedores"], "Uma dívida com fornecedor, já reconhecida, foi paga integralmente. Qual o lançamento?", "A dívida diminui. Debite Fornecedores.", "O caixa diminui. Credite Caixa. O estoque já havia sido registrado na compra."],
    [["Falta debitar CMV e creditar Estoques por R$ 42", "Falta debitar Caixa novamente", "Nenhum outro lançamento é necessário"], "Uma loja registrou venda de R$ 70, mas a mercadoria de custo R$ 42 segue no saldo. O que falta?", "O registro da receita não movimenta automaticamente o custo no lançamento apresentado.", "Registre a baixa pelo custo de R$ 42, não pelo preço de venda."],
  ],
};

const scenarios = {
  "estatistica-1": [[3,8,5,14],[4,3,2,9],[6,12,4,17],[2,10,8,5],[3,6,7,16]],
  "estatistica-2": [[8,12,19],[12,18,27],[10,14,21],[20,24,30],[14,22,35]],
  "estatistica-3": [[4,3],[8,2],[15,6],[12,5],[30,8]],
  "economia-1": [[150,8,10],[250,12,10],[360,25,20],[400,5,20],[500,20,25]],
  "economia-3": [[200,10],[500,20],[800,5],[600,10],[400,25]],
  "fiscal-2": [[3,8,5,11],[4,5,7,9],[6,15,3,21],[5,12,4,18],[7,20,6,25]],
  "fiscal-3": [[480,150,60,20],[650,320,45,15],[950,480,120,30],[720,560,170,20],[1000,520,130,40]],
  "matematica-1": [[2,7],[5,4],[6,2],[3,8],[4,9]],
  "matematica-2": [[5,8,14,6],[4,7,17,9],[6,9,20,7],[5,12,18,5],[6,13,22,8]],
  "matematica-3": [[6,8,24],[9,12,40],[8,15,51],[12,16,48],[15,20,90]],
  "matematica-4": [[6,10,8],[10,14,12],[18,22,16],[8,16,14],[14,24,10]],
};

const compute = {
  "estatistica-1": ([n,x,m,y]) => numeric(`Em uma pesquisa, ${n} alunos leram ${x} livros e ${m} leram ${y}. Quantos livros a turma leu no total?`,n*x+m*y,
    `Multiplique cada valor por sua frequência: ${n} × ${x} = ${n*x} e ${m} × ${y} = ${m*y}.`,`Some as contagens ponderadas: ${n*x} + ${m*y} = ${n*x+m*y}. Dividir por ${n+m} responderia à média, que é outra medida.`),
  "estatistica-2": ([q1,q3,max]) => numeric(`O box plot tem Q1 = ${q1}, Q3 = ${q3} e máximo observado ${max}. Qual é o limite superior de 1,5 × AIQ?`,q3+1.5*(q3-q1),
    `Subtraia os quartis: AIQ = ${q3} − ${q1} = ${q3-q1}.`,`Some 1,5 × ${q3-q1} a Q3. Compare o máximo ao limite: só é atípico se o ultrapassar.`),
  "estatistica-3": ([m,d]) => numeric(`Três valores formam a população ${m-d}, ${m} e ${m+d}. Quanto vale a soma dos quadrados dos desvios em relação à média?`,2*d*d,
    `O valor central é a média porque os extremos são simétricos. Os desvios são −${d}, 0 e ${d}.`, `Eleve cada desvio ao quadrado e some: ${d*d} + 0 + ${d*d}. A variância exigiria dividir por 3.`),
  "economia-1": ([start,up,down]) => numeric(`Um índice começa em ${start}, sobe ${up}% e depois cai ${down}%. Qual é o índice final?`,+(start*(1+up/100)*(1-down/100)).toFixed(2),
    `Converta as taxas em fatores: (1 + ${up}/100) e (1 − ${down}/100).`,`Multiplique ${start} pelos dois fatores. A queda se aplica ao valor já reajustado, então não basta subtrair as porcentagens.`),
  "economia-3": ([start,rate]) => numeric(`Um capital de R$ ${start} rende ${rate}% ao mês por dois meses. Quanto rendeu em juros compostos, em reais?`,+(start*((1+rate/100)**2-1)).toFixed(2),
    `Calcule o montante multiplicando ${start} por (1 + ${rate}/100)². O segundo mês rende sobre o saldo do primeiro.`,`Subtraia o capital inicial do montante para obter só os juros.`),
  "fiscal-2": ([n,x,m,y]) => numeric(`Há ${n} unidades a R$ ${x} e entraram ${m} a R$ ${y}. Pelo PEPS, qual o custo de vender ${n+2} unidades?`,n*x+2*y,
    `Baixe o lote antigo inteiro por ${n} × ${x} = ${n*x}.`,`Complete a saída com duas unidades do lote recente por 2 × ${y} = ${2*y}. Some os valores para obter o CMV.`),
  "fiscal-3": ([debit,credit,previous,adjust]) => numeric(`A apuração tem R$ ${debit} de débitos, R$ ${credit} de créditos do período, R$ ${previous} de saldo credor anterior e um ajuste a débito de R$ ${adjust}. Em reais, quanto recolher?`,debit+adjust-credit-previous,
    `Some o ajuste aos débitos. Total: ${debit} + ${adjust} = ${debit+adjust}.`,`Desconte primeiro os créditos do período, depois o saldo credor anterior. O saldo final positivo é o imposto a recolher.`),
  "matematica-1": ([factor,root]) => choice(`Qual é a fatoração completa de ${factor}x³ − ${factor*root*root}x?`,[`${factor}x(x − ${root})(x + ${root})`,`${factor}x(x − ${root})²`,`${factor}(x − ${root})(x + ${root})`],
    `Coloque ${factor}x em evidência. Sobra x² − ${root*root}.`,`Reconheça a diferença de dois quadrados. Os termos cruzados se anulam quando você multiplica os fatores conjugados.`),
  "matematica-2": ([cheap,high,total,count]) => numeric(`Foram vendidos ${total} ingressos de R$ ${cheap} ou R$ ${high}, com receita de R$ ${(total-count)*cheap+count*high}. Quantos ingressos de R$ ${high} foram vendidos?`,count,
    `Se todos custassem R$ ${cheap}, a receita seria R$ ${total*cheap}.`,`Cada ingresso mais caro acrescenta R$ ${high-cheap}. Divida a diferença de R$ ${count*(high-cheap)} por esse acréscimo e confira no total.`),
  "matematica-3": ([x,y,z]) => numeric(`Uma caixa retangular tem dimensões ${x}, ${y} e ${z} cm. Qual é o quadrado da diagonal que atravessa a caixa?`,x*x+y*y+z*z,
    `A diagonal da base tem quadrado ${x}² + ${y}² = ${x*x+y*y}.`,`Essa diagonal e a altura formam outro triângulo retângulo. Some ${z}². A questão pede o quadrado da diagonal, então pare antes de extrair a raiz.`),
  "matematica-4": ([x,y,side]) => numeric(`Um trapézio tem bases ${x} e ${y} cm. Seu lado inclinado mede ${side} cm e faz 30° com a base. Com sen 30° = 0,5, qual é a área em cm²?`,(x+y)*side/4,
    `A altura é o cateto oposto a 30°, logo mede ${side} × 0,5 = ${side/2} cm.`,`Use área = (base maior + base menor) × altura ÷ 2. O lado inclinado não substitui a altura perpendicular.`),
};

const synthesis = {
  "estatistica-1": numeric("Em dois grupos, 4 alunos leram em média 3 livros e 6 alunos leram em média 8. Qual é a média conjunta?", 6,
    "Recupere os totais: 4 × 3 = 12 e 6 × 8 = 48 livros.", "Some 60 livros e divida pelos 10 alunos. A média simples de 3 e 8 daria 5,5 e trataria grupos de tamanhos diferentes como iguais."),
  "estatistica-2": choice("Q1 = 14, Q3 = 22 e as duas maiores observações são 33 e 35. Onde termina o bigode superior?", ["33", "34", "35"],
    "A amplitude entre os quartis é 8. O limite superior é 22 + 1,5 × 8 = 34.", "O bigode termina na maior observação dentro do limite. 33 está dentro; 35 fica como ponto atípico. 34 é o limite, não uma observação."),
  "estatistica-3": numeric("Na população 10, 10, 14 e 14, quanto vale o desvio padrão?", 2, "A média é 12. Os quatro desvios são −2, −2, 2, 2.", "Cada quadrado é 4. A soma é 16 e a variância populacional é 16 ÷ 4 = 4. A raiz de 4 é 2."),
  "economia-1": numeric("Um índice cai de 200 para 160. Qual alta percentual, a partir de 160, faz o índice voltar a 200? Digite só o número.", 25, "A diferença em pontos é 40. A base da alta é 160, o valor depois da queda.", "Divida 40 por 160 e multiplique por 100. A alta é 25%, embora a queda original tenha sido de 20%."),
  "economia-3": numeric("Um investimento cresceu de R$ 500 para R$ 605 em dois períodos iguais e consecutivos. Qual foi a taxa percentual por período?", 10,
    "O fator acumulado foi 605 ÷ 500 = 1,21.", "A taxa é constante e composta, então tire a raiz quadrada do fator acumulado: 1,10. Subtraia 1 e converta em porcentagem."),
  "fiscal-2": numeric("Chegaram 3 unidades a R$ 10 e depois 7 a R$ 20. Pelo custo médio ponderado, qual é o CMV de 4 unidades vendidas?", 68, "O custo total é 3 × 10 + 7 × 20 = R$ 170 para 10 unidades.", "O custo médio é R$ 17. Multiplique por 4. Ao contrário do PEPS, os lotes não são separados no cálculo da saída."),
  "fiscal-3": choice("A apuração tem R$ 450 de débitos e R$ 520 em créditos válidos, sem ajustes. Qual é o resultado?", ["Saldo credor de R$ 70", "Imposto a recolher de R$ 70", "Imposto a recolher de R$ 970"], "Subtraia os créditos dos débitos: 450 − 520 = −70.", "O resultado negativo indica crédito excedente, não imposto a pagar no período."),
  "matematica-1": choice("Qual é a fatoração completa de 3x³ − 18x² + 27x?", ["3x(x − 3)²", "3x(x − 3)(x + 3)", "3(x − 3)²"], "Coloque 3x em evidência. Sobra x² − 6x + 9.", "Reconheça o quadrado perfeito: 9 = 3² e −6x = −2 × 3 × x. Confira expandindo (x − 3)²."),
  "matematica-2": numeric("Uma cantina vendeu 12 itens: sanduíches a R$ 8 e sucos a R$ 5. A receita foi de R$ 81. Quantos sucos foram vendidos?", 5, "Se s é o número de sanduíches e j o de sucos, temos s + j = 12 e 8s + 5j = 81.", "Substitua s por 12 − j: 96 − 3j = 81. Logo j = 5. Confira: 7 sanduíches e 5 sucos somam R$ 81."),
  "matematica-3": numeric("Uma caixa mede 6 cm por 8 cm na base e tem diagonal espacial de 26 cm. Qual é a altura em cm?", 24, "A base tem diagonal √(6² + 8²) = 10 cm.", "No triângulo formado com a altura, 26 cm é a hipotenusa. A altura vale √(26² − 10²) = √576 = 24 cm."),
  "matematica-4": numeric("Um trapézio tem bases de 10 e 18 cm e área de 112 cm². Qual é sua altura em cm?", 8, "A média das bases é (10 + 18) ÷ 2 = 14 cm.", "Como a área é a média das bases vezes a altura, divida 112 por 14."),
};

export function extraQuestions(key) {
  if (legal[key]) return legal[key];
  if (concepts[key]) return concepts[key].map(([options, prompt, ...steps]) => choice(prompt, options, ...steps));
  return scenarios[key] ? [...scenarios[key].slice(0, 4).map(compute[key]), synthesis[key]] : [];
}
