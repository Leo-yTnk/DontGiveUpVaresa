import { english } from "./ingles-2026.mjs?v=5.2.3";

const comparison = (title, columns, rows) => ({ title, columns, rows });
const sequence = (title, entries) => ({ kind: "timeline", title, entries });

const portugues = [
  {
    title: "Concordância verbal",
    concepts: [
      ["Encontre o núcleo do sujeito", "Na regra geral, o verbo concorda em pessoa e número com o núcleo do sujeito. Em “As caixas de papel chegaram”, o núcleo é “caixas”. Confira na tabela os contextos em que a concordância depende da construção ou admite mais de uma forma."],
      ["Verbos impessoais", "Haver no sentido de existir ou acontecer e fazer indicando tempo decorrido ficam no singular. Em “Devem existir vagas”, existir tem sujeito. Em “Deve haver vagas”, a locução fica no singular."],
    ],
    visual: comparison("Compare as construções", ["Frase", "Regra"], [
      ["Existiam dúvidas.", "Dúvidas é o sujeito plural."], ["Havia dúvidas.", "Haver é impessoal."], ["Faz dois meses.", "Fazer indica tempo decorrido."],
    ]),
    example: "Em “Chegaram ao pátio os estudantes do oitavo ano”, procure quem realizou a ação. O núcleo é “estudantes”, embora apareça depois do verbo.",
    check: ["Qual frase concorda com o sujeito?", ["As folhas do livro caíram.", "As folhas do livro caiu.", "A folha do livro caíram."], "O núcleo plural “folhas” exige “caíram”."],
    apply: ["Qual frase descreve corretamente vagas disponíveis?", ["Pode haver novas vagas.", "Podem haver novas vagas.", "Pode existir novas vagas."], "Com haver impessoal, use “pode haver”. Com existir, seriam “podem existir”."],
    recall: ["Qual é o núcleo do sujeito em “O conjunto de mapas sumiu”?", "conjunto"],
    writing: ["Reescreva e justifique “Fazem três anos que chegaram a turma”.", "Faz três anos que chegou a turma. Fazer é impessoal nessa indicação de tempo. “Turma” é o núcleo singular do sujeito de chegou.", "Corrigi os dois verbos.", "Identifiquei a regra de cada um."],
  },
  {
    title: "Regência verbal",
    concepts: [
      ["Verbo e complemento", "Regência verbal trata da ligação entre o verbo e seu complemento. Leia o verbo com o sentido que ele tem na frase e verifique se o complemento pede preposição."],
      ["Mudanças de sentido", "Na norma-padrão, assistir no sentido de ver pede a, aspirar no sentido de desejar pede a e preferir relaciona uma coisa a outra. Em “aspirar o pó”, o sentido é sugar e o complemento vem direto."],
      ["Preposição e pronome", "Compare “lembrei o nome” e “lembrei-me do nome”. O material também distingue a construção formal de variantes informais, como “obedeça o pai”. Quando a questão pedir a norma-padrão, use “obedeça ao pai”."],
    ],
    visual: comparison("Regência na norma-padrão", ["Verbo e sentido", "Exemplo"], [
      ["Assistir · ver", "Assistimos ao documentário."], ["Obedecer · cumprir", "Obedecemos às regras."], ["Preferir · escolher", "Prefiro suco a refrigerante."],
    ]),
    example: "Troque “o filme” por “a série”. Em “assistimos ao filme”, a preposição a se junta ao artigo o. Com “a série”, aparece “assistimos à série”.",
    check: ["Qual complemento completa “Os alunos obedeceram...”?", ["ao regulamento.", "o regulamento.", "do regulamento."], "Obedecer rege a. A + o regulamento = ao regulamento."],
    apply: ["Qual frase usa a regência de preferir na norma-padrão?", ["Prefiro leitura a vídeo.", "Prefiro mais leitura do que vídeo.", "Prefiro leitura do que vídeo."], "A construção preferir uma coisa a outra liga a segunda opção pela preposição a."],
    recall: ["Qual preposição liga assistir, no sentido de ver, ao complemento na norma-padrão?", "a"],
    writing: ["Compare a regência de aspirar em “aspirar o ar” e “aspirar a um cargo”.", "No primeiro caso, aspirar significa inspirar e tem complemento direto. No segundo, significa desejar e rege a preposição a.", "Expliquei os dois sentidos.", "Mostrei a mudança de preposição."],
  },
  {
    title: "Crase",
    concepts: [
      ["Dois elementos se encontram", "O acento grave marca a fusão da preposição a com o artigo feminino a/as ou com o a inicial de aquele, aquela e aquilo. Procure primeiro a preposição exigida pela expressão anterior."],
      ["Teste da substituição", "Quando couber, substitua a palavra feminina por uma masculina equivalente. “Vou ao ginásio” ajuda a explicar “vou à biblioteca”. Antes de verbo, escreva “começou a estudar”, pois infinitivos nesse uso dispensam artigo."],
      ["A palavra feminina sozinha não decide", "Compare “voltei à escola” com “visitei a escola”. Em nomes de lugar, teste de onde você volta: “voltei da França”, então “fui à França”; “voltei de São Paulo”, então “fui a São Paulo”."],
    ],
    visual: comparison("Casos frequentes", ["Construção", "Exemplo"], [
      ["Preposição + artigo", "Voltei à escola."], ["Locução feminina", "Cheguei à tarde."], ["Horas determinadas", "A aula começa às oito."], ["Demonstrativo", "Refiro-me àquela regra."],
    ]),
    example: "Compare “Entreguei o livro à professora” e “Visitei a professora”. Em “entreguei ao professor”, ao confirma a fusão. Em “visitei o professor”, existe apenas o artigo.",
    check: ["Em qual frase o acento grave está correto?", ["A turma chegou às nove.", "A turma começou à ler.", "A turma visitou à escola."], "Às nove é uma indicação de hora determinada. As outras frases não reúnem preposição e artigo."],
    apply: ["Qual opção completa “Fiz referência ___ regra que você mostrou”?", ["àquela", "aquela", "áquela"], "Fazer referência rege a, que se funde com o início de aquela."],
    recall: ["Complete com uma palavra: visitei ___ biblioteca.", "a"],
    writing: ["Explique a grafia de “Escrevi à coordenadora” e “Convidei a coordenadora”.", "Escrever a alguém exige a preposição a. Com o artigo, resulta em à. Convidar alguém tem complemento direto e o a da segunda frase é artigo.", "Identifiquei os dois a em “à”.", "Expliquei a regência de convidar."],
  },
  {
    title: "Conectivos e relações de sentido",
    concepts: [
      ["Identifique a relação", "Conectivos ligam ideias. Pergunte se a segunda ideia acrescenta, explica, contrasta, exemplifica ou conclui o que veio antes."],
      ["Teste a troca", "Se a palavra nova mudar a relação entre as ideias, muda também o sentido. Em “Estudou, mas ainda tinha dúvidas”, o contraste ficaria perdido com “por isso”."],
      ["Uma forma pode ter mais de uma função", "O material lista algumas palavras em mais de um grupo. Analise a frase inteira: “por isso” pode ligar um fato à sua consequência, enquanto “porque” pode apresentar a causa ou justificar uma afirmação. Em “não só… mas também”, a expressão inteira indica adição."],
    ],
    visual: comparison("Relações e conectivos", ["Relação", "Conectivos frequentes"], [
      ["Adição", "além disso · também"], ["Oposição", "mas · porém"], ["Causa", "porque · visto que"], ["Conclusão", "portanto · por isso"], ["Exemplo", "por exemplo"],
    ]),
    example: "“A biblioteca fechou cedo. Por isso, a turma adiou a pesquisa.” A segunda frase apresenta uma consequência da primeira.",
    check: ["Qual expressão completa “Havia pouco tempo. ___, o grupo terminou a tarefa” com contraste?", ["Ainda assim", "Por isso", "Por exemplo"], "Ainda assim indica que a segunda ideia contraria uma expectativa criada pela primeira."],
    apply: ["Em “O corredor ficou molhado porque entrou água pela janela”, qual relação o conectivo estabelece?", ["Causa", "Conclusão", "Adição"], "A entrada de água explica a causa de o corredor ficar molhado."],
    recall: ["Qual relação “portanto” costuma expressar?", "conclusão"],
    writing: ["Escreva duas frases sobre a biblioteca e ligue as ideias com um conectivo de oposição.", "A biblioteca tem um bom acervo. Porém, o horário de abertura dificulta o acesso dos alunos.", "Criei um contraste claro.", "Escolhi um conectivo coerente."],
  },
  {
    title: "Artigo de opinião",
    concepts: [
      ["Tema, tese e argumento", "O tema é o assunto sobre o qual se escreve. A tese é a posição defendida. O argumento oferece uma razão para o leitor concordar. Dados, exemplos e referências sustentam essa razão quando têm ligação clara com a tese."],
      ["Contra-argumento e revisão", "Uma objeção relevante ajuda a testar a própria tese. Apresente-a com justiça e responda com uma razão. Revise se cada parágrafo desenvolve uma ideia e se os conectivos expressam a relação desejada."],
      ["Conectivos nos parágrafos argumentativos", "O material de Conectivos traz opções para o primeiro argumento, para o segundo e para a conclusão. Use “em primeiro lugar” para iniciar uma sequência, “além disso” para acrescentar, “porém” para contrastar e “portanto” para concluir. A ligação entre as ideias determina a escolha."],
    ],
    visual: sequence("Roteiro de escrita", [
      ["Introdução", "Contextualize o tema e formule a tese."], ["Desenvolvimento", "Defenda a tese com razões e evidências. Responda a uma objeção relevante."], ["Conclusão", "Retome a posição à luz do que foi demonstrado."],
    ]),
    example: "Tema: biblioteca escolar. Tese: a biblioteca deveria abrir no intervalo. Argumento: o horário atual coincide com as aulas e dificulta o empréstimo. Evidência possível: registros de empréstimo em turnos diferentes.",
    check: ["Qual alternativa é uma tese sobre o horário da biblioteca?", ["A biblioteca deveria abrir no intervalo.", "A biblioteca escolar.", "O horário consta no mural."], "A tese expressa uma posição discutível sobre o tema."],
    apply: ["Qual evidência ajuda a avaliar um argumento sobre acesso à biblioteca?", ["Registros de visitas por horário.", "A cor das paredes.", "A lista de aniversários."], "Registros por horário trazem dados diretamente ligados ao acesso."],
    recall: ["Como se chama a posição central defendida num artigo de opinião?", "tese"],
    writing: ["Escreva um parágrafo defendendo ou criticando a abertura da biblioteca no intervalo, com uma objeção e sua resposta.", "A biblioteca deveria abrir em parte do intervalo para atender quem tem aula durante o horário atual. Embora seja preciso organizar a supervisão, um rodízio pode manter o atendimento sem ocupar todo o intervalo.", "Apresentei uma tese clara.", "Desenvolvi um argumento.", "Respondi a uma objeção com coerência."],
  },
];

const ciencias = [
  {
    title: "Células, tecidos, órgãos e sistemas",
    concepts: [
      ["Níveis de organização", "A célula é a unidade básica dos seres vivos. Células especializadas e componentes ao seu redor formam tecidos. Diferentes tecidos organizados formam órgãos. Órgãos que cooperam compõem sistemas."],
      ["Estruturas da célula humana", "A membrana regula trocas. O citoplasma abriga reações e estruturas celulares. Na maioria das células humanas, o núcleo contém a maior parte do DNA. Mitocôndrias participam da produção de ATP, que fornece energia para processos celulares."],
    ],
    visual: sequence("Do menor nível ao organismo", [["Célula", "Célula muscular cardíaca."], ["Tecido", "Tecido muscular cardíaco."], ["Órgão", "Coração, formado por vários tecidos."], ["Sistema", "Cardiovascular, que inclui coração e vasos."], ["Organismo", "Pessoa, com sistemas integrados."]]),
    example: "O coração possui tecido muscular para contrair e tecido nervoso associado à coordenação de sua atividade. Um órgão costuma reunir tecidos diferentes.",
    check: ["Em qual nível se classifica o coração?", ["Órgão", "Tecido", "Célula"], "É um órgão porque reúne diferentes tecidos que atuam em conjunto."],
    apply: ["Qual componente controla a passagem de muitas substâncias para dentro e fora da célula?", ["Membrana plasmática", "Núcleo", "Tecido muscular"], "A membrana delimita a célula e regula suas trocas."],
    recall: ["Qual nível fica entre célula e órgão?", "tecido"],
    writing: ["Relacione célula, tecido, órgão e sistema usando o coração como exemplo.", "Células musculares cardíacas formam tecido muscular cardíaco. Esse e outros tecidos compõem o coração, órgão do sistema cardiovascular.", "Usei a ordem correta.", "Dei um exemplo em cada nível."],
  },
  {
    title: "Sistema cardiovascular",
    concepts: [
      ["Coração, sangue e vasos", "O coração impulsiona o sangue. Artérias levam sangue para fora do coração. Veias trazem sangue de volta. Capilares são vasos finos onde ocorrem trocas com os tecidos."],
      ["Dois circuitos", "Na circulação pulmonar, o sangue sai do ventrículo direito, passa pelos pulmões e retorna ao átrio esquerdo. Na sistêmica, sai do ventrículo esquerdo, passa pelo corpo e volta ao átrio direito."],
    ],
    visual: comparison("Componentes do sangue", ["Componente", "Função"], [["Hemácias", "Transportam principalmente oxigênio pela hemoglobina."], ["Leucócitos", "Participam da defesa."], ["Plaquetas", "Participam da coagulação."], ["Plasma", "Transporta substâncias dissolvidas."]]),
    example: "A artéria pulmonar sai do coração com sangue relativamente pobre em oxigênio. A direção do fluxo define o tipo de vaso.",
    check: ["Qual vaso faz trocas com os tecidos?", ["Capilar", "Aorta", "Veia cava"], "A parede fina dos capilares facilita a troca de substâncias."],
    apply: ["Qual câmara envia sangue para o corpo pela aorta?", ["Ventrículo esquerdo", "Átrio direito", "Ventrículo direito"], "O ventrículo esquerdo impulsiona a circulação sistêmica."],
    recall: ["Qual é o nome dos vasos que saem do coração?", "artérias"],
    writing: ["Explique por que a artéria pulmonar é uma artéria e descreva seu destino.", "Ela sai do ventrículo direito e leva sangue aos pulmões. É artéria pela direção do fluxo.", "Usei a direção como critério.", "Identifiquei o destino."],
  },
  {
    title: "Sistema respiratório",
    concepts: [
      ["Ventilação e gases", "Na inspiração tranquila, o diafragma contrai e desce. O volume do tórax aumenta, a pressão nos pulmões diminui e o ar entra. Na expiração tranquila, o diafragma relaxa e o ar sai."],
      ["Troca nos alvéolos", "Oxigênio difunde do ar alveolar para o sangue. Gás carbônico percorre a direção oposta. As paredes finas dos alvéolos e capilares facilitam a troca."],
    ],
    visual: sequence("Trajeto simplificado do ar", [["Entrada", "Nariz ou boca → faringe."], ["Vias aéreas", "Laringe → traqueia → brônquios → bronquíolos."], ["Troca", "Alvéolos em contato com capilares."]]),
    example: "Durante uma corrida, os músculos demandam mais energia. Respiração e circulação tendem a acelerar para acompanhar o transporte de oxigênio e a retirada de gás carbônico.",
    check: ["Onde ocorre a maior parte da troca gasosa pulmonar?", ["Alvéolos", "Traqueia", "Laringe"], "Os alvéolos oferecem superfície de contato com os capilares."],
    apply: ["O que ocorre quando o diafragma contrai durante a inspiração?", ["O volume do tórax aumenta.", "O volume do tórax diminui.", "O ar sai por aumento da pressão pulmonar."], "Ao descer, o diafragma aumenta o volume torácico e favorece a entrada de ar."],
    recall: ["Qual músculo desce na inspiração tranquila?", "diafragma"],
    writing: ["Descreva o caminho do oxigênio desde o alvéolo até o sangue.", "O oxigênio difunde do ar no alvéolo através das paredes do alvéolo e do capilar, entrando no sangue. Boa parte se liga à hemoglobina.", "Indiquei a direção da difusão.", "Relacionei alvéolo e capilar."],
  },
  {
    title: "Sistema nervoso",
    concepts: [
      ["Central e periférico", "O sistema nervoso central reúne encéfalo e medula espinal. O periférico inclui nervos e gânglios. Vias sensitivas levam informações ao sistema central. Vias motoras levam comandos a músculos ou glândulas."],
      ["Neurônios e reflexos", "Neurônios transmitem sinais ao longo de suas membranas e se comunicam por sinapses, em geral com neurotransmissores. Em certos reflexos, a medula coordena uma resposta rápida antes da percepção consciente."],
    ],
    visual: sequence("Reflexo de retirada", [["Receptor", "Detecta estímulo potencialmente nocivo."], ["Via sensitiva", "Leva o sinal à medula."], ["Integração", "Circuito medular ativa a resposta."], ["Via motora", "O músculo contrai e retira a mão."]]),
    example: "Ao tocar algo muito quente, a mão pode se afastar antes de você perceber conscientemente a dor, embora sinais também cheguem ao encéfalo.",
    check: ["Quais estruturas compõem o sistema nervoso central?", ["Encéfalo e medula espinal", "Nervos e gânglios", "Músculos e receptores"], "Encéfalo e medula espinal formam o sistema central."],
    apply: ["Qual via conduz o comando que contrai o músculo?", ["Motora", "Sensitiva", "Linfática"], "A via motora conduz a resposta até o músculo."],
    recall: ["Como se chama a junção funcional de comunicação entre neurônios?", "sinapse"],
    writing: ["Reconstrua o caminho de um reflexo de retirada.", "O receptor detecta o estímulo. A via sensitiva chega à medula, que integra o sinal. A via motora ativa o músculo.", "Separei entrada sensitiva e saída motora.", "Identifiquei a integração na medula."],
  },
  {
    title: "Sistema linfático",
    concepts: [
      ["Drenagem de líquido", "Parte do fluido que sai dos capilares sanguíneos fica entre as células. Quando entra nos capilares linfáticos, passa a ser chamado linfa e retorna à circulação venosa."],
      ["Defesa e absorção", "Linfonodos filtram a linfa e participam da resposta imune. O baço atua sobre o sangue. Vasos linfáticos intestinais também ajudam a transportar parte das gorduras absorvidas."],
    ],
    visual: sequence("Caminho do líquido", [["Tecidos", "Líquido intersticial entre as células."], ["Vasos linfáticos", "O líquido recolhido torna-se linfa."], ["Linfonodos", "Filtragem da linfa e vigilância imune."], ["Veias", "Retorno da linfa ao sangue."]]),
    example: "Quando a drenagem linfática fica prejudicada, pode haver acúmulo de líquido e inchaço no tecido, chamado linfedema.",
    check: ["Qual estrutura filtra a linfa?", ["Linfonodo", "Alvéolo", "Néfron"], "Linfonodos ficam no trajeto dos vasos linfáticos."],
    apply: ["Em qual circulação o líquido recolhido pelos vasos linfáticos retorna?", ["Venosa", "Arterial diretamente", "Urinária"], "Grandes ductos linfáticos devolvem a linfa ao sistema venoso."],
    recall: ["Como se chama o líquido dentro dos vasos linfáticos?", "linfa"],
    writing: ["Explique duas funções do sistema linfático.", "Ele devolve o excesso de líquido dos tecidos à circulação venosa e contribui para a defesa, com filtragem da linfa nos linfonodos.", "Descrevi a drenagem.", "Relacionei linfonodos à defesa."],
  },
  {
    title: "Sistema urinário",
    concepts: [
      ["Produção e trajeto da urina", "Os rins formam a urina. Ureteres levam a urina à bexiga, que a armazena. A uretra conduz a urina para fora."],
      ["Trabalho dos néfrons", "Nos néfrons, parte do plasma é filtrada. Água e outras substâncias úteis são reabsorvidas para o sangue. A secreção transfere certas substâncias para o túbulo. O conjunto ajuda a regular água, sais e eliminar resíduos."],
    ],
    visual: comparison("Estruturas e funções", ["Estrutura", "Função"], [["Rim", "Forma urina e regula a composição do sangue."], ["Ureter", "Conduz à bexiga."], ["Bexiga", "Armazena."], ["Uretra", "Conduz para fora."]]),
    example: "Ao reabsorver água, o rim pode conservar parte dela no corpo. O filtrado inicial tem composição diferente da urina final.",
    check: ["Qual estrutura conduz urina do rim à bexiga?", ["Ureter", "Uretra", "Néfron"], "Cada ureter liga um rim à bexiga."],
    apply: ["Qual processo devolve substâncias do túbulo renal para o sangue?", ["Reabsorção", "Secreção", "Ventilação"], "A reabsorção recupera substâncias do filtrado."],
    recall: ["Qual é a unidade funcional do rim?", "néfron"],
    writing: ["Diferencie ureter e uretra e indique a função da bexiga.", "Ureter liga rim à bexiga. A bexiga armazena a urina e a uretra a conduz para fora.", "Diferenciei os dois condutos.", "Expliquei o armazenamento."],
  },
  {
    title: "Sistema digestório",
    concepts: [
      ["Digestão e absorção", "Digestão mecânica fragmenta e mistura o alimento. A química quebra moléculas com ajuda de enzimas. A maior parte dos nutrientes é absorvida no intestino delgado. O intestino grosso absorve parte da água remanescente."],
      ["Órgãos que ajudam", "O fígado produz bile, a vesícula biliar a armazena e concentra, e o pâncreas libera enzimas e bicarbonato no duodeno. A bile emulsifica gorduras, facilitando a atuação das enzimas."],
    ],
    visual: sequence("Caminho do alimento", [["Boca", "Mastigação e ação inicial da saliva."], ["Esôfago e estômago", "Transporte, mistura e início da digestão significativa de proteínas."], ["Intestino delgado", "Continua a digestão e absorve a maior parte dos nutrientes."], ["Intestino grosso", "Absorve parte da água restante e forma as fezes."]]),
    example: "Emulsificar espalha a gordura em gotículas menores. Isso aumenta a superfície de contato para a lipase atuar.",
    check: ["Onde ocorre a maior parte da absorção de nutrientes?", ["Intestino delgado", "Esôfago", "Estômago"], "Dobras e vilosidades ampliam a superfície de absorção do intestino delgado."],
    apply: ["Qual órgão produz bile?", ["Fígado", "Vesícula biliar", "Pâncreas"], "O fígado produz a bile e a vesícula a armazena."],
    recall: ["Como se chama a fragmentação física dos alimentos pela boca?", "mastigação"],
    writing: ["Diferencie a digestão mecânica e a química usando a boca.", "A mastigação fragmenta fisicamente. A amilase da saliva começa a quebrar o amido.", "Dei um exemplo mecânico.", "Dei um exemplo químico."],
  },
  {
    title: "Sistema sensorial · Audição e visão",
    concepts: [
      ["Audição", "Ondas sonoras chegam ao tímpano. Os ossículos transmitem as vibrações à cóclea. Células sensoriais da cóclea convertem o movimento em sinais levados pelo nervo auditivo."],
      ["Visão", "Córnea e cristalino ajudam a focar a luz na retina. A íris regula o tamanho da pupila. Bastonetes auxiliam na visão com pouca luz. Cones participam da visão de cores e detalhes. O nervo óptico conduz sinais ao encéfalo."],
    ],
    visual: comparison("Da energia ao sinal", ["Sentido", "Estímulo", "Receptores"], [["Audição", "Vibração", "Células ciliadas da cóclea"], ["Visão", "Luz", "Cones e bastonetes da retina"]]),
    example: "Num lugar claro, a pupila costuma diminuir. Quem muda a abertura é a íris, enquanto córnea e cristalino ajudam a produzir o foco.",
    check: ["Onde ficam cones e bastonetes?", ["Retina", "Íris", "Cóclea"], "A retina abriga os fotorreceptores."],
    apply: ["Qual estrutura converte vibrações sonoras em sinais nervosos?", ["Cóclea", "Tímpano", "Cristalino"], "Na cóclea, células ciliadas respondem ao movimento."],
    recall: ["Que estrutura do olho regula o diâmetro da pupila?", "íris"],
    writing: ["Compare o caminho do estímulo na audição e na visão até o nervo correspondente.", "Na audição: tímpano, ossículos, cóclea e nervo auditivo. Na visão: córnea, pupila, cristalino, retina e nervo óptico.", "Ordenei as estruturas de cada sentido.", "Identifiquei as estruturas sensoriais."],
  },
  {
    title: "Sistema endócrino",
    concepts: [
      ["Mensagens hormonais", "Glândulas e células endócrinas liberam hormônios no sangue. Eles atuam em células com receptores adequados. Os hormônios ajudam a regular crescimento, metabolismo, reprodução e equilíbrio interno."],
      ["Regulação por resposta", "Depois de comer, o aumento da glicose estimula a liberação de insulina, que favorece a captação e o armazenamento. Quando a glicose cai, o glucagon favorece sua liberação pelo fígado. É um exemplo de regulação que reduz o desvio inicial."],
    ],
    visual: comparison("Exemplos de órgãos endócrinos", ["Órgão", "Exemplo de ação"], [["Hipófise", "Libera GH e hormônios que regulam outras glândulas."], ["Tireoide", "Hormônios relacionados ao metabolismo."], ["Pâncreas", "Insulina e glucagon regulam a glicemia."]]),
    example: "Pense em duas respostas diferentes à refeição e ao jejum. Após a refeição costuma predominar a ação da insulina. Em períodos de queda da glicose, o glucagon ajuda a elevá-la.",
    check: ["Que hormônio ajuda a reduzir a glicemia após uma refeição?", ["Insulina", "Glucagon", "GH"], "A insulina favorece a entrada de glicose em certos tecidos e o armazenamento."],
    apply: ["Por que um hormônio age em certos tecidos?", ["Suas células têm receptores adequados.", "O sangue circula somente neles.", "Todas as células respondem do mesmo modo."], "A resposta depende de reconhecer o sinal pelo receptor."],
    recall: ["Qual órgão produz insulina e glucagon?", "pâncreas"],
    writing: ["Compare a ação de insulina e glucagon na glicemia.", "A insulina favorece sua redução quando está elevada. O glucagon favorece o aumento quando está baixa.", "Descrevi as duas direções.", "Relacionei cada ação ao estado da glicemia."],
  },
  {
    title: "Doenças, prevenção e absenteísmo",
    concepts: [
      ["Doenças e fatores de risco", "Infecções são causadas por agentes infecciosos. Condições como hipertensão e diabetes tipo 2 podem envolver vários fatores. Um fator de risco altera a probabilidade de adoecer, sem determinar o resultado de cada pessoa."],
      ["Prevenção e impacto na presença", "Vacinação quando indicada, higiene das mãos, ventilação e medidas específicas de cada doença reduzem riscos. Absenteísmo é a ausência em atividades previstas, como aulas ou trabalho. Doença é uma entre várias causas de ausência."],
    ],
    visual: comparison("Exemplos de prevenção", ["Situação", "Medida coerente"], [["Infecções respiratórias", "Ventilar ambientes e seguir recomendações de vacinação."], ["Doenças transmitidas por alimentos", "Higienizar as mãos e evitar contaminação cruzada."], ["Risco de hipertensão", "Praticar atividade física e fazer acompanhamento de saúde."], ["Ruído intenso", "Reduzir volume e tempo de exposição."]]),
    example: "Se 4 de 40 presenças esperadas foram faltas, a taxa por presença prevista foi 4 ÷ 40 × 100 = 10%. O registro agregado, por si só, não revela a causa das faltas.",
    check: ["Como se chama a ausência em uma atividade prevista?", ["Absenteísmo", "Imunidade", "Circulação"], "Absenteísmo se refere às ausências em relação às atividades previstas."],
    apply: ["De 80 presenças previstas, foram registradas 12 faltas. Qual foi a taxa percentual?", 15, "12 ÷ 80 × 100 = 15%."],
    recall: ["Qual medida promove resposta imune específica antes do contato com um agente para o qual há vacina?", "vacinação"],
    writing: ["Proponha uma medida escolar contra infecções respiratórias e explique por que uma queda nas faltas não demonstra sua causa sozinha.", "Melhorar a ventilação pode reduzir a concentração de partículas no ar. As faltas também variam por outros motivos, como calendário e circulação de infecções.", "Propus uma medida e expliquei seu efeito.", "Distingui associação de causa."],
  },
];

const processos = [
  {
    title: "Segurança de alimentos",
    concepts: [
      ["Tipos de perigo", "Perigos biológicos incluem microrganismos. Os químicos incluem resíduos de saneantes. Os físicos são materiais como vidro. A transferência de contaminantes do alimento cru para um alimento pronto caracteriza contaminação cruzada."],
      ["Controles no processo", "Boas práticas incluem higiene de mãos e superfícies, separação entre crus e prontos e controle de tempo, temperatura e armazenamento. Para alergênicos, a aula destaca prevenir contato cruzado e garantir rotulagem adequada, com advertência fundamentada no controle de alergênicos."],
      ["Acesso, inocuidade, fraude e defesa", "Segurança alimentar envolve acesso contínuo a alimentos suficientes, seguros e nutritivos. Seus pilares são disponibilidade, acesso, utilização e estabilidade. Segurança dos alimentos trata de perigos que podem causar dano ao consumidor. A fraude busca vantagem econômica e também pode causar danos. A defesa protege contra interferências intencionais."],
    ],
    visual: comparison("Perigo, exemplo e controle", ["Perigo", "Exemplo", "Controle"], [["Biológico", "Transferência por utensílio", "Separe e higienize utensílios."], ["Químico", "Resíduo de saneante", "Siga o procedimento de higienização."], ["Químico na classificação da aula", "Alergênico não declarado", "Previna contato cruzado e verifique a rotulagem."], ["Físico", "Fragmento de vidro", "Previna quebra e isole o lote suspeito."]]),
    example: "Uma tábua usada em carne crua precisa passar pelo procedimento adequado de higienização antes de tocar alimento pronto. Usar tábuas separadas reduz o risco de transferência.",
    check: ["Um fragmento de vidro no alimento é que tipo de perigo?", ["Físico", "Biológico", "Químico"], "Vidro é um corpo estranho físico."],
    apply: ["Qual ação reduz a contaminação cruzada entre alimento cru e pronto?", ["Separar utensílios e higienizar superfícies.", "Usar a mesma faca sem lavar.", "Colocar os dois alimentos no mesmo recipiente."], "A separação e a higienização interrompem a transferência de contaminantes."],
    recall: ["Qual tipo de perigo é representado por resíduos de saneante?", "químico"],
    writing: ["Analise a preparação de salada após carne crua na mesma bancada. Identifique um perigo e duas medidas.", "Há risco de transferência de microrganismos. Separe as áreas ou utensílios e higienize a bancada e os equipamentos antes da salada.", "Identifiquei a transferência de microrganismos.", "Propus duas medidas coerentes."],
  },
  {
    title: "Rendimento industrial",
    concepts: [
      ["Defina a base do indicador", "Rendimento (%) = massa aproveitada ÷ massa de referência × 100. Para o corte de frango no primeiro exemplo da aula, a base é o peso vivo. No rendimento de linha da desossa bovina, compare a saída aproveitada com a entrada dos quartos. As proporções dos quartos usam como referência a meia carcaça resfriada."],
      ["Absorção e quebra de frio", "No chiller de aves, a absorção aumenta a massa da carcaça. O material usa 8% como limite no caso estudado. Nos bovinos, a quebra de frio reduz a massa por exsudação e perda de água da superfície. Os exemplos de 0,2% com aspersão e cerca de 1,5% sem aspersão são referências da aula, dependentes do processo."],
      ["Identifique as perdas e verifique a melhoria", "Procure onde se perde aproveitamento: condenações, depenagem, cortes fora do padrão, queda de produtos, refile irregular ou recortes descartados. Proponha uma ação para cada causa e defina o que medir antes e depois sob condições comparáveis."],
    ],
    visual: comparison("Compare os indicadores da aula", ["Indicador", "Referência da comparação", "O que observar"], [["Corte de ave", "Peso vivo, no exemplo da aula", "Massa do corte e pontos de perda."], ["Absorção no chiller", "Carcaça antes do resfriamento", "Ganho de massa. Acompanhe água, temperatura e borbulho."], ["Quebra de frio bovina", "Carcaça quente", "Perda de massa. Acompanhe temperatura, ventilação e armazenamento."], ["Linha de desossa bovina", "Massa dos quartos na entrada", "Aproveitamento de cortes e recortes."]]),
    example: "Um lote teve mais recortes descartados após mudança de equipe. Revise o padrão de refile, treine a equipe e registre as massas de entrada, cortes e recortes. Compare lotes semelhantes para verificar se o aproveitamento melhorou.",
    check: ["Entraram 50 kg e saíram 42 kg conformes. Qual foi o rendimento percentual?", 84, "42 ÷ 50 × 100 = 84%."],
    apply: ["Com rendimento de 75%, quantos kg de entrada são necessários para obter 60 kg conformes?", 80, "60 ÷ 0,75 = 80 kg."],
    recall: ["Num lote de 100 kg com 92 kg conformes, qual é o percentual de rendimento? Digite só o número.", 92],
    writing: ["Entram 200 kg. Saem 170 kg conformes, 20 kg de aparas e 10 kg por evaporação. Calcule o rendimento e aponte uma perda investigável.", "170 ÷ 200 × 100 = 85%. As aparas de 20 kg podem ser investigadas para verificar se há recorte excessivo.", "Usei a entrada como base.", "Interpretei a perda sem comprometer qualidade."],
  },
];

export const notebooks = {
  ingles: english,
  portugues: {
    source: "Slides de aula: Concordância Verbal, Regência Verbal, Crase e Conectivos. Artigo de opinião: revisão complementar.",
    preparation: "Resolva as questões de norma-padrão e escreva um parágrafo argumentativo com uma tese, uma justificativa e um conectivo adequado.",
    references: [
      ["Inep · Cartilha de redação do Encceja", "https://download.inep.gov.br/publicacoes/institucionais/avaliacoes_e_exames_da_educacao_basica/cartilha_encceja_2025_redacao_medio.pdf"],
      ["Seduc Goiás · Artigo de opinião e conectivos", "https://portal.educacao.go.gov.br/wp-content/uploads/2021/03/Atividade-6-8o-ano-LP-Artigo-de-opiniao-uso-de-conectivos-textuais-outdoor.pdf"],
    ],
    sections: portugues,
  },
  ciencias: {
    source: "Conteúdos indicados para a recuperação · Ciências.",
    preparation: "Trace o caminho de uma substância ou de um sinal em cada sistema e explique a função das estruturas que aparecem no percurso.",
    references: [["OpenStax · Anatomy and Physiology 2e", "https://openstax.org/details/books/anatomy-and-physiology-2e"]],
    sections: ciencias,
  },
  processos: {
    source: "Materiais de GPE: Segurança de Alimentos (partes 1 e 2), Rendimento Industrial (bovinos e aves) e Atividade N1.",
    preparation: "Conecte processo, causa, perda, ação e verificação. Na atividade N1, os grupos 2, 3 e 4 explicam e acompanham os indicadores sem fazer cálculos.",
    references: [
      ["Anvisa · Boas práticas para serviços de alimentação", "https://www.gov.br/anvisa/pt-br/centraisdeconteudo/publicacoes/alimentos/manuais-guias-e-orientacoes/cartilha-boas-praticas-para-servicos-de-alimentacao.pdf"],
      ["Anvisa · Procedimentos e boas práticas na fabricação", "https://www.gov.br/servidor/pt-br/siass/centrais_conteudo/manuais/resolucao-rdc-anvisa-n-275-de-21-de-outubro-de-2002.pdf/view"],
    ],
    sections: processos,
  },
};
