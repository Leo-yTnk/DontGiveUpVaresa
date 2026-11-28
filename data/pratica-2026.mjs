// Exercícios autorais de fixação baseados nos guias. A ordem acompanha os tópicos.
export const practice = {
  juridico: [
    ["Há dano, mas ele não foi causado pela conduta investigada. Qual elemento está faltando?", ["Nexo causal", "Dano", "Intenção"], "Sem vínculo entre a conduta e o dano, falta o nexo causal, inclusive em responsabilidade objetiva."],
    ["Qual exemplo representa o estabelecimento de uma padaria?", ["O conjunto organizado de fornos, balcões e estoque", "A atividade de vender pão", "A pessoa que exerce a atividade"], "O estabelecimento é o conjunto organizado de bens. A atividade é a empresa e quem a exerce é o empresário."],
    ["Em que peça o réu normalmente apresenta sua defesa?", ["Contestação", "Petição inicial", "Sentença"], "A petição inicial traz o pedido do autor. A contestação é a defesa do réu. A sentença contém a decisão do juiz."],
  ],
  estatistica: [
    ["Num grupo de 20 estudantes, 5 vão à escola de bicicleta. Qual é a frequência percentual?", ["25%", "5%", "20%"], "Divida a frequência absoluta pelo total e multiplique por 100. (5 ÷ 20) × 100 = 25%."],
    ["Com Q1 = 10 e Q3 = 18, qual é o limite superior para identificar outliers?", ["30", "26", "22"], "A amplitude interquartil é 8. Some 1,5 × 8 a Q3, obtendo 18 + 12 = 30."],
    ["Três valores de uma população são iguais a 6. Qual é o desvio padrão?", ["0", "6", "3"], "A média é 6. Todos os desvios em relação a ela são zero, então a variância e sua raiz são zero."],
    ["Qual coeficiente indica a associação linear mais forte?", ["−0,90", "+0,60", "+0,15"], "Compare os módulos. 0,90 é o maior. O sinal negativo informa o sentido da associação."],
  ],
  economia: [
    ["Um índice de preços passou de 120 para 126. Qual foi a inflação no período?", ["5%", "6%", "26%"], "Divida o índice final pelo inicial e subtraia 1. 126 ÷ 120 − 1 = 0,05 = 5%."],
    ["Qual instituição define a meta da Selic?", ["Copom, do Banco Central", "B3", "FGC"], "O Copom define a meta. A B3 é a bolsa e o FGC protege créditos elegíveis conforme suas regras."],
    ["Qual é o montante de R$ 500 após dois meses a 10% ao mês, com juros compostos?", ["R$ 605", "R$ 600", "R$ 550"], "Aplique o fator 1,10 ao saldo a cada mês. 500 × 1,10² = 605."],
  ],
  fiscal: [
    ["Ao comprar mercadoria a prazo, sem impostos, qual conta recebe o crédito?", ["Fornecedores", "Caixa", "Estoques"], "Debite Estoques pela entrada do bem. Credite Fornecedores pela obrigação de pagar depois."],
    ["Há um lote antigo a R$ 8 por unidade e um recente a R$ 10. Qual é o custo da primeira unidade vendida pelo PEPS?", ["R$ 8", "R$ 9", "R$ 10"], "PEPS significa primeiro que entra, primeiro que sai. A unidade sai do lote mais antigo."],
    ["Há débitos de R$ 420, créditos de R$ 300 e saldo credor anterior de R$ 40. Quanto recolher sem outros ajustes?", ["R$ 80", "R$ 120", "R$ 160"], "Subtraia os créditos e o saldo credor dos débitos. 420 − 300 − 40 = 80."],
  ],
  matematica: [
    ["Qual é a fatoração completa de 2x² − 18?", ["2(x − 3)(x + 3)", "2(x − 3)²", "(2x − 9)(x + 2)"], "Coloque 2 em evidência. Use a diferença de quadrados em x² − 9 para obter 2(x − 3)(x + 3)."],
    ["Se x + y = 12 e x − y = 4, qual é a solução?", ["x = 8 e y = 4", "x = 4 e y = 8", "x = 6 e y = 6"], "Some as equações para obter 2x = 16. Com x = 8, a primeira equação dá y = 4. Confira a diferença."],
    ["Um triângulo retângulo tem catetos 9 e 12. Quanto mede a hipotenusa?", ["15", "21", "13"], "h² = 9² + 12² = 225. A raiz positiva é 15."],
    ["Um triângulo tem base 8 cm e lado inclinado de 6 cm a 30° da base. Use sen 30° = 0,5. Qual é a área?", ["12 cm²", "24 cm²", "48 cm²"], "A altura é 6 × 0,5 = 3 cm. A área é (8 × 3) ÷ 2 = 12 cm²."],
  ],
};

export const examples = {
  juridico: [
    "Um técnico deixa cair um equipamento do cliente por imprudência. A queda liga a conduta ao dano. Numa análise de responsabilidade subjetiva, a imprudência é a culpa.",
    "Numa loja, prateleiras, estoque e máquinas compõem o conjunto de bens organizado para vender. Esse conjunto é o estabelecimento.",
    "Num processo por dano a um equipamento, o autor pede indenização, o réu se defende na contestação e uma perícia pode esclarecer a causa do dano.",
  ],
  estatistica: [
    "Três pessoas leram 2 livros e duas leram 4. A média é (3 × 2 + 2 × 4) ÷ 5 = 2,8. A frequência relativa de 4 livros é 2/5.",
    "Se Q1 = 4 e Q3 = 10, AIQ = 6. Some 9 a Q3 para achar o limite superior, 19. Um valor observado de 20 fica fora.",
    "Para a população 2 e 4, a média é 3. Os desvios são −1 e 1. A variância é (1 + 1) ÷ 2 = 1 e o desvio padrão também é 1.",
    "Entre r = −0,70 e r = +0,40, o primeiro tem maior intensidade porque 0,70 > 0,40. O sinal negativo indica sentidos opostos.",
  ],
  economia: [
    "Se o índice foi de 100 a 110, a alta foi 110 ÷ 100 − 1 = 10%. A mesma quantia compra menos se os preços sobem.",
    "Ao comparar um CDB de banco e um título do Tesouro Direto, identifique primeiro quem emite cada produto. Depois compare liquidez e forma de rendimento.",
    "R$ 400 a 5% por dois meses passam a R$ 420 no primeiro mês e a R$ 441 no segundo. O segundo mês rende 5% de R$ 420.",
  ],
  fiscal: [
    "Uma compra de R$ 40 à vista, sem impostos, aumenta Estoques a débito e diminui Caixa a crédito, ambos em R$ 40.",
    "Uma venda de R$ 30 com custo de R$ 12, sem deduções, gera lucro bruto de R$ 18. O custo sai do estoque e entra no CMV.",
    "Com R$ 300 de débitos e R$ 220 de créditos do mês, sem saldo anterior, o ICMS simplificado a recolher é R$ 80.",
  ],
  matematica: [
    "Para fatorar 5x² − 20, coloque 5 em evidência. Use a diferença de quadrados no parêntese. Resultado: 5(x − 2)(x + 2).",
    "Se x + y = 10 e x − y = 2, some as duas equações. Assim, 2x = 12 e x = 6. Substitua para achar y = 4.",
    "Um triângulo com catetos 5 e 12 tem h² = 25 + 144 = 169. Como se trata de um comprimento, h = 13.",
    "Um lado de 10 cm inclinado a 30° forma altura de 10 × 0,5 = 5 cm. Com base de 6 cm, a área do triângulo fica 6 × 5 ÷ 2 = 15 cm².",
  ],
};
