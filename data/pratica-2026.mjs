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

// Problemas para recuperar a ideia em outro contexto, sem consultar o resumo.
export const transfer = {
  juridico: [
    ["Uma peça foi danificada numa queda antes de chegar à oficina. A oficina devolveu a peça sem causar dano adicional. Qual elemento ligaria o prejuízo à oficina?", ["Nexo causal", "Capacidade civil", "Registro empresarial"], "É preciso demonstrar que a conduta atribuída à oficina causou o dano. A mera passagem pela oficina não demonstra esse vínculo."],
    ["Uma cafeteria muda de dona, mas mantém máquinas, estoque e mobiliário organizados para operar. O que esse conjunto representa?", ["Estabelecimento", "Empresário", "Empresa como atividade"], "O conjunto organizado de bens é o estabelecimento. A nova dona exerce a atividade, que é a empresa."],
    ["O juiz precisa descobrir se uma máquina queimou por defeito elétrico. Qual prova ajuda a responder à questão técnica?", ["Perícia", "Sentença", "Contestação"], "A perícia fornece uma análise técnica para esclarecer a causa. A sentença resolve o caso e a contestação apresenta a defesa."],
  ],
  estatistica: [
    ["Num levantamento, 4 alunos leram 1 livro e 6 leram 3 livros. Qual foi a média?", "2,2", "(4 × 1 + 6 × 3) ÷ 10 = 22 ÷ 10 = 2,2 livros."],
    ["Num conjunto, Q1 = 12 e Q3 = 20. Pelo critério de 1,5 × AIQ, o valor 34 é um outlier superior?", ["Sim, porque passa de 32", "Não, porque o limite é 36", "Sim, porque passa de 20"], "AIQ = 20 − 12 = 8. O limite superior é 20 + 1,5 × 8 = 32. O valor 34 ultrapassa esse limite."],
    ["Uma turma tem notas 6, 6 e 6. Outra tem 4, 6 e 8. Qual tem maior desvio padrão?", ["A segunda", "A primeira", "As duas têm o mesmo desvio"], "As duas médias dão 6. Na segunda turma há notas afastadas da média, portanto sua dispersão é maior."],
    ["Em uma amostra, consumo de sorvete e casos de queimadura solar têm r = +0,82. O que se pode concluir?", ["Há associação positiva, sem prova de causalidade", "Sorvete causa queimaduras", "O sinal mostra associação inversa"], "Um r positivo mostra que as variáveis tendem a subir juntas. Calor e exposição ao sol podem influenciar ambas."],
  ],
  economia: [
    ["Um índice de preços vai de 150 para 144. Qual foi a variação percentual? Digite apenas o número.", "-4", "(144 ÷ 150 − 1) × 100 = −4%. O índice caiu quatro por cento."],
    ["Quem emite o CDB que aparece na plataforma de uma corretora?", ["A instituição financeira que capta o dinheiro", "O Tesouro Nacional", "A B3 em todos os casos"], "O emissor do CDB é a instituição financeira. A corretora pode distribuir o título sem ser sua emissora."],
    ["Quanto renderam, em reais, R$ 200 a 5% ao mês por dois meses com juros compostos?", "20,5", "200 × 1,05² = 220,50. Subtraia os R$ 200 iniciais para obter R$ 20,50 de juros."],
  ],
  fiscal: [
    ["Uma loja paga em dinheiro uma dívida já registrada com um fornecedor. Qual conta é debitada?", ["Fornecedores", "Caixa", "Receita de vendas"], "A obrigação diminui a débito em Fornecedores. A saída de dinheiro reduz Caixa a crédito."],
    ["Uma loja vende um item por R$ 70. Pelo PEPS, o item saiu de um lote com custo unitário de R$ 25. Qual o lucro bruto sem deduções?", "45", "A receita é R$ 70. O CMV é R$ 25 pelo custo do lote mais antigo. 70 − 25 = 45."],
    ["A apuração tem R$ 780 de débitos e R$ 540 de créditos, além de R$ 90 de saldo credor anterior. Quanto recolher em reais, sem outros ajustes?", "150", "780 − 540 − 90 = 150. Os créditos do período e o saldo credor anterior reduzem o total a recolher."],
  ],
  matematica: [
    ["Qual fatoração equivale a 3x² − 48?", ["3(x − 4)(x + 4)", "3(x − 4)²", "3(x − 16)(x + 16)"], "Retire 3 como fator comum. O termo x² − 16 é a diferença entre os quadrados x² e 4²."],
    ["Dois ingressos somam R$ 34. O mais caro custa R$ 8 a mais que o outro. Qual é o preço do mais barato em reais?", "13", "Se x é o mais barato, x + (x + 8) = 34. Então 2x = 26 e x = 13."],
    ["Uma escada de 13 m encostada à parede alcança 12 m de altura. A que distância da parede está o pé da escada, em metros?", "5", "A escada é a hipotenusa. A distância² = 13² − 12² = 25. A distância é 5 m."],
    ["Uma rampa de 12 m faz 30° com o chão. Use sen 30° = 0,5. Qual altura vertical ela vence, em metros?", "6", "O seno é altura ÷ comprimento da rampa. Então a altura é 12 × 0,5 = 6 m."],
  ],
};
