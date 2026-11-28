// Each chapter adds one practice question and two final questions.
// The final also uses the independent application problem from its study guide.
const number = (prompt, answer, solution) => ({ prompt, answer: String(answer), numeric: true, solution });
const choice = (prompt, options, solution) => ({ prompt, options, answer: options[0], solution });

export const acts = {
  "juridico-1": [
    choice("Alguém deixou de fazer uma checagem necessária por descuido. Qual forma de culpa aparece?", ["Negligência", "Dolo", "Nexo causal"], "Negligência é a omissão de um cuidado necessário."),
    choice("Qual característica identifica a responsabilidade subjetiva?", ["É preciso analisar dolo ou culpa", "O prejuízo basta por si só", "Sempre dispensa o nexo causal"], "Na modalidade subjetiva, a análise inclui dolo ou culpa."),
    choice("Se uma hipótese legal de responsabilidade objetiva se aplica, o que ainda precisa ser ligado à conduta?", ["O dano sofrido", "A intenção de causar prejuízo", "O nome comercial"], "O nexo causal liga a conduta ao dano.")],
  "juridico-2": [
    choice("O forno usado por uma confeitaria integra qual conjunto?", ["Estabelecimento", "Atividade econômica", "Personalidade jurídica"], "O forno é um dos bens organizados para a atividade."),
    choice("Uma livraria reúne estoque, mobiliário e marca para operar. Como classificar a marca nesse conjunto?", ["Bem imaterial", "Bem imóvel", "Atividade econômica"], "A marca é um bem imaterial que pode integrar o estabelecimento."),
    choice("No caso de uma pessoa que organiza uma padaria, o que a expressão empresa designa?", ["A atividade econômica organizada", "Somente o prédio", "Somente a pessoa que trabalha"], "Empresa designa a atividade. Os bens organizados formam o estabelecimento.")],
  "juridico-3": [
    choice("Que documento apresenta o pedido do autor?", ["Petição inicial", "Contestação", "Laudo pericial"], "O autor formula seu pedido na petição inicial."),
    choice("O réu foi chamado oficialmente a integrar o processo. Qual ato ocorreu?", ["Citação", "Sentença", "Perícia"], "A citação chama o réu para integrar a relação processual."),
    choice("O autor pede reparação e o réu contesta. Quem profere a sentença?", ["Juiz", "Perito", "Autor"], "O juiz decide. O perito fornece esclarecimentos técnicos.")],
  "estatistica-1": [
    number("De 40 pessoas, 10 usam bicicleta. Qual é o percentual? Digite apenas o número.",25,"10 ÷ 40 × 100 = 25%."),
    number("Dois alunos fizeram 4 pontos e um fez 7. Qual é a média?",5,"(2 × 4 + 7) ÷ 3 = 5."),
    number("Uma categoria representa 30% de 50 observações. Qual é sua frequência absoluta?",15,"0,30 × 50 = 15 observações.")],
  "estatistica-2": [
    number("Com Q1 = 6 e Q3 = 15, qual é a amplitude interquartil?",9,"AIQ = 15 − 6 = 9."),
    number("Com Q1 = 10 e Q3 = 14, qual é o limite inferior pelo critério de 1,5 × AIQ?",4,"AIQ = 4. Limite inferior = 10 − 6 = 4."),
    choice("O limite superior é 30. Os maiores valores observados são 25, 28 e 35. Onde termina o bigode superior?",["28","30","35"],"O bigode termina no maior valor observado dentro do limite, que é 28.")],
  "estatistica-3": [
    number("Os valores de uma população são 3 e 7. Qual é a média?",5,"(3 + 7) ÷ 2 = 5."),
    number("Uma população tem variância 16. Qual é seu desvio padrão?",4,"A raiz quadrada de 16 é 4."),
    number("Em uma população de 4 valores, a soma dos desvios quadráticos é 20. Qual é a variância?",5,"Para a população, divida por n. 20 ÷ 4 = 5.")],
  "estatistica-4": [
    choice("Quando uma variável tende a cair enquanto outra sobe, qual é o sinal esperado da covariância?",["Negativo","Positivo","Sempre zero"],"Variação em sentidos opostos corresponde a covariância negativa."),
    choice("Entre −0,25 e +0,78, qual correlação tem maior intensidade linear?",["+0,78","−0,25","São iguais"],"O módulo de 0,78 é maior que o de −0,25."),
    choice("O coeficiente de Pearson é próximo de zero. Qual conclusão é adequada?",["Há pouca associação linear","É impossível haver qualquer relação","Uma variável causa a outra"],"Uma relação não linear pode existir mesmo com r próximo de zero.")],
  "economia-1": [
    number("Um índice vai de 100 a 108. Qual a alta percentual? Digite apenas o número.",8,"108 ÷ 100 − 1 = 0,08."),
    number("Duas altas consecutivas de 10% levam o índice inicial 100 a quanto?",121,"100 × 1,10 × 1,10 = 121."),
    choice("Qual indicador ajuda a comparar a desigualdade na distribuição da renda?",["Gini","IPCA","Selic"],"O índice de Gini mede desigualdade na distribuição.")],
  "economia-2": [
    choice("Quem emite o título público comprado no Tesouro Direto?",["Tesouro Nacional","B3","Corretora"],"O Tesouro Nacional emite o título."),
    choice("Comprar uma ação dá ao investidor qual posição?",["Participação no capital de uma empresa","Depósito de poupança","Empréstimo ao Tesouro"],"Uma ação representa uma fração do capital da companhia."),
    choice("Ao comparar dois títulos, qual característica indica a facilidade de convertê-los em dinheiro?",["Liquidez","Dividendos","Inflação"],"Liquidez descreve a facilidade de converter o investimento em dinheiro.")],
  "economia-3": [
    number("R$ 300 rendem 10% por um mês. Qual o montante em reais?",330,"300 × 1,10 = 330."),
    number("R$ 100 rendem 20% por dois meses com capitalização mensal. Qual o montante em reais?",144,"100 × 1,20² = 144."),
    number("R$ 400 tornaram-se R$ 484 em dois períodos iguais. Qual foi a taxa composta por período, em porcentagem?",10,"484 ÷ 400 = 1,21. A raiz de 1,21 é 1,10. A taxa é 10%.")],
  "fiscal-1": [
    choice("Na compra à vista, sem impostos, qual conta é debitada pela entrada da mercadoria?",["Estoques","Caixa","Receita"],"O aumento da conta de estoques é registrado a débito."),
    choice("Na venda a prazo, qual conta é debitada pelo direito de receber?",["Clientes","Fornecedores","CMV"],"O direito de receber aumenta a conta Clientes."),
    choice("Na baixa da mercadoria vendida, qual é o crédito pelo custo?",["Estoques","Caixa","CMV"],"A saída reduz Estoques a crédito. O CMV recebe o débito.")],
  "fiscal-2": [
    number("Receita líquida de R$ 160 e CMV de R$ 70. Qual é o lucro bruto em reais?",90,"160 − 70 = 90."),
    number("Há duas unidades a R$ 8 e três a R$ 12. No PEPS, qual o CMV das três primeiras unidades vendidas?",28,"Saem primeiro as duas antigas e depois uma nova. 2 × 8 + 12 = 28."),
    number("Duas unidades custaram R$ 10 cada e duas novas custaram R$ 14 cada. Qual o novo custo médio unitário?",12,"(2 × 10 + 2 × 14) ÷ 4 = 12.")],
  "fiscal-3": [
    choice("Qual princípio separa o patrimônio da empresa e o do proprietário?",["Entidade","Competência","Continuidade"],"O princípio da entidade distingue os patrimônios."),
    choice("Um serviço de novembro será pago em dezembro. Pelo regime de competência, em que mês registrar a despesa?",["Novembro","Dezembro","Janeiro"],"A despesa pertence ao período em que ocorreu."),
    number("Sem outros ajustes, os débitos são R$ 600, os créditos R$ 250 e o saldo credor anterior R$ 100. Quanto recolher?",250,"600 − 250 − 100 = 250.")],
  "matematica-1": [
    choice("Qual produto equivale a x² − 25?",["(x − 5)(x + 5)","(x − 5)²","(x − 25)(x + 25)"],"A diferença de quadrados usa os fatores conjugados."),
    choice("Qual é a expansão de (x + 4)²?",["x² + 8x + 16","x² + 16","x² + 4x + 16"],"O termo do meio é 2 × x × 4 = 8x."),
    choice("Qual é a fatoração completa de 5x² − 45?",["5(x − 3)(x + 3)","5(x − 9)(x + 9)","5(x − 3)²"],"Fatore 5 e então escreva x² − 9 como produto de conjugados.")],
  "matematica-2": [
    number("Se x + y = 10 e x − y = 6, qual é x?",8,"Somando, 2x = 16 e x = 8."),
    number("Dois números somam 26 e têm diferença 6. Quanto vale o maior?",16,"Somando as equações, duas vezes o maior dá 32."),
    number("Uma loja vendeu 10 itens de R$ 3 ou R$ 5 e recebeu R$ 38. Quantos itens de R$ 5 vendeu?",4,"Se todos custassem R$ 3, seriam R$ 30. A diferença de R$ 8 corresponde a 4 itens com acréscimo de R$ 2.")],
  "matematica-3": [
    number("Um triângulo retângulo tem catetos 6 e 8. Quanto mede a hipotenusa?",10,"6² + 8² = 100 e √100 = 10."),
    number("Uma quadra retangular tem lados de 8 m e 15 m. Quanto mede a diagonal em metros?",17,"8² + 15² = 289. A diagonal mede 17 m."),
    choice("Qual é a forma simplificada de √50?",["5√2","2√5","25√2"],"√50 = √25 × √2 = 5√2.")],
  "matematica-4": [
    number("Um triângulo tem base 10 cm e altura 4 cm. Qual a área em cm²?",20,"10 × 4 ÷ 2 = 20."),
    number("Um triângulo tem base 10 m e lado de 8 m a 30° da base. Use sen 30° = 0,5. Qual a área em m²?",20,"Altura = 8 × 0,5 = 4 m. Área = 10 × 4 ÷ 2 = 20 m²."),
    number("Um trapézio tem bases 4 e 10 cm e altura 3 cm. Qual a área em cm²?",21,"(4 + 10) × 3 ÷ 2 = 21 cm².")],
};
