const table = (title, columns, rows) => ({ title, columns, rows });

export const english = {
  source: "Roteiro oficial de Inglês · recuperação do 8º ano, 2026.",
  preparation: "Treine as três formas do Simple Present e leia os textos curtos. Os exemplos de vocabulário são de prática. Confira também a lista das unidades 2 e 3 no livro da turma.",
  references: [
    ["British Council · Present simple", "https://learnenglish.britishcouncil.org/free-resources/grammar/a1-a2/present-simple"],
    ["British Council · Comparative and superlative adjectives", "https://learnenglishteens.britishcouncil.org/grammar/a1-a2-grammar/comparative-superlative-adjectives"],
  ],
  sections: [
    {
      title: "Simple Present",
      concepts: [
        ["Afirmativa · rotinas e fatos", "Use a forma base com I, you, we e they: They study. Com he, she e it, em geral acrescente -s. Compare plays, watches, studies e has. O verbo be segue formas próprias: I am, she is, they are."],
        ["Negativa e pergunta", "Use do/don’t com I, you, we e they, e does/doesn’t com he, she e it. Depois de do ou does, use o verbo principal na forma base. Com be, escreva She isn’t tired e Is she tired?"],
      ],
      visual: table("A mesma ideia nas três formas", ["Forma", "Exemplo"], [["Afirmativa", "She studies at home."], ["Negativa", "She doesn’t study at home."], ["Interrogativa", "Does she study at home?"]]),
      example: "Leo watches the news. Para transformar em pergunta, use Does Leo watch the news? O -es já está marcado no auxiliar does.",
      recall: ["Complete com do ou does: ___ they work on Fridays?", "do"],
      check: ["Qual pergunta está correta?", ["Does Maya work on Fridays?", "Does Maya works on Fridays?", "Do Maya works on Fridays?"], "Maya corresponde a she. Use does e a forma base work."],
      apply: ["Qual é a negativa de He has lunch at noon?", ["He doesn’t have lunch at noon.", "He doesn’t has lunch at noon.", "He don’t have lunch at noon."], "Depois de doesn’t, has volta a have."],
      writing: ["Transforme Nina goes to school by bus em uma negativa e uma pergunta.", "Nina doesn’t go to school by bus. Does Nina go to school by bus?", "Usei doesn’t na negativa.", "Usei does na pergunta e go nas duas frases."],
    },
    {
      title: "Adverbs of Frequency",
      concepts: [
        ["Da maior à menor frequência", "Always significa sempre, usually normalmente, often frequentemente, sometimes às vezes e never nunca. Esses advérbios descrevem hábitos sem exigir porcentagens exatas."],
        ["Posição na frase", "Em frases neutras, coloque o advérbio antes do verbo principal: I often read. Com be, coloque-o depois: I am often busy. Sometimes também pode abrir a frase. Never já tem sentido negativo: We never skip lunch."],
      ],
      visual: table("A posição depende do verbo", ["Estrutura", "Exemplo"], [["Verbo principal", "They usually walk to school."], ["Verbo be", "They are usually early."], ["Sometimes no começo", "Sometimes they study together."]]),
      example: "Em She is often late, often vem depois de is. Em She often arrives late, often vem antes de arrives.",
      recall: ["Qual advérbio da lista significa nunca?", "never"],
      check: ["Em qual frase usually ocupa a posição esperada?", ["Ana usually studies at night.", "Ana studies usually at night.", "Ana usually at night studies."], "Com studies, coloque usually antes do verbo principal."],
      apply: ["Qual frase usa o advérbio com be na posição esperada?", ["We are often tired.", "We often are tired.", "We are tired often very."], "Na ordem neutra ensinada aqui, often vem depois de are."],
      writing: ["Escreva dois hábitos usando always ou often. Use be em uma frase e outro verbo na outra.", "I am often tired on Mondays. I always pack my bag at night.", "Posicionei o advérbio depois de be.", "Posicionei o advérbio antes do outro verbo."],
    },
    {
      title: "Comparatives and Superlatives",
      concepts: [
        ["Comparativo de superioridade", "Compare dois termos com -er + than ou more + adjetivo + than. Exemplos: colder than, bigger than, easier than e more interesting than."],
        ["Superlativo de superioridade", "Destaque um integrante do grupo com the + -est ou the most + adjetivo. No padrão consoante-vogal-consoante em exemplos como big, dobre a consoante final. Em easy, troque y por i. Memorize good → better → best e bad → worse → worst."],
      ],
      visual: table("Compare as formas", ["Adjetivo", "Comparativo", "Superlativo"], [["short", "shorter", "the shortest"], ["easy", "easier", "the easiest"], ["expensive", "more expensive", "the most expensive"], ["good", "better", "the best"], ["bad", "worse", "the worst"]]),
      example: "Monday is colder than Tuesday compara dois dias. Monday is the coldest day of the week destaca um dia entre todos os dias da semana.",
      recall: ["Qual é o comparativo de good? Digite uma palavra.", "better"],
      check: ["Complete: This exercise is ___ than the previous one.", ["easier", "the easiest", "more easy than"], "O enunciado já tem than. Use easier, com y transformado em i."],
      apply: ["Complete: Friday is ___ day of the week for me. Use o superlativo de bad.", ["the worst", "worse", "the most bad"], "O superlativo irregular de bad é worst, com the neste contexto."],
      writing: ["Use cold para comparar dois dias. Use interesting para destacar uma atividade em um grupo.", "Monday is colder than Tuesday. The science project is the most interesting activity in the class.", "Usei colder than na comparação.", "Usei the most interesting para destacar um integrante de um grupo."],
    },
    {
      title: "Unit 2 · Daily Routine",
      concepts: [
        ["Rotina, estudo e trabalho", "Aprenda expressões inteiras: wake up (acordar), get up (levantar), get dressed (vestir-se), have breakfast (tomar café da manhã), do homework (fazer a lição), start work (começar a trabalhar) e go to bed (ir para a cama)."],
        ["Texto para interpretar", "On weekdays, Nina gets up at seven. She has breakfast at home and takes the bus to school. After class, she does her homework. Her brother starts work at eight. On Saturdays they have lunch together."],
      ],
      visual: table("Expressões de hora e rotina", ["Expressão", "Uso"], [["at seven", "às sete"], ["on weekdays", "nos dias úteis"], ["after class", "depois da aula"], ["take the bus", "pegar o ônibus"]]),
      example: "What does Nina do after class? She does her homework. No texto, after class indica o momento da ação.",
      recall: ["Complete com uma palavra: ___ homework significa fazer a lição.", "do"],
      check: ["Segundo o texto, o que Nina faz antes de pegar o ônibus?", ["She has breakfast.", "She does her homework.", "She starts work."], "O texto diz que ela toma café em casa e depois pega o ônibus."],
      apply: ["Second text: Tom finishes class at four and starts work at five. What happens first?", ["He finishes class.", "He starts work.", "They have lunch."], "Four vem antes de five."],
      writing: ["Descreva três atividades da sua rotina em inglês. Inclua um horário.", "I get up at six. I take the bus to school. I do my homework after class.", "Escrevi três ações com combinações naturais.", "Incluí um horário e usei Simple Present."],
    },
    {
      title: "Unit 3 · Weather Watch",
      concepts: [
        ["Tempo, clima e previsão", "Weather descreve as condições atmosféricas de um momento ou dia. Climate se refere aos padrões de longo prazo. Weather forecast é a previsão do tempo. Revise sunny, cloudy, rainy, windy e foggy."],
        ["Previsão curta para interpretar", "The forecast says Saturday morning will be cloudy. Heavy rain and strong winds are expected in the afternoon. Sunday will be sunny and warmer. A thunderstorm brings thunder and lightning."],
      ],
      visual: table("Vocabulário da previsão", ["Palavra", "Sentido"], [["fog", "névoa ou neblina"], ["thunder", "trovão"], ["lightning", "relâmpago"], ["heatwave", "onda de calor"], ["flood", "inundação"]]),
      example: "Which day is warmer? Sunday is warmer. A palavra warmer compara a temperatura prevista dos dois dias.",
      recall: ["Complete com weather ou climate: A ___ forecast describes the next few days.", "weather"],
      check: ["According to the forecast, when is heavy rain expected?", ["On Saturday afternoon.", "On Saturday morning.", "On Sunday morning."], "O texto situa chuva forte no sábado à tarde."],
      apply: ["Which word refers to the light you see during a thunderstorm?", ["Lightning", "Thunder", "Fog"], "Lightning é o relâmpago. Thunder é o som do trovão."],
      writing: ["Escreva uma previsão de duas frases para dois dias. Compare a temperatura e cite uma condição do tempo.", "Friday will be cloudy and windy. Saturday will be sunnier and warmer than Friday.", "Usei vocabulário de previsão.", "Comparei a temperatura de dois dias."],
    },
  ],
};

export const englishExercises = [
  [["Complete com work ou works: They ___ on Mondays.", "work"], ["Complete com go ou goes: She ___ to class early.", "goes"], ["Complete com Do ou Does: ___ he get up at six?", "does"], ["Complete com play ou plays: Mia doesn’t ___ tennis.", "play"], ["Complete com watch ou watches: His sister ___ TV at night.", "watches"], ["Complete com have ou has: Does he ___ breakfast at home?", "have"]],
  [["Qual advérbio da lista significa sempre?", "always"], ["Qual advérbio da lista significa às vezes?", "sometimes"], ["Complete com often ou never: I go to the library frequently. I ___ go there.", "often"], ["Complete com is ou often: She ___ often tired after work.", "is"], ["Qual advérbio da lista equivale a normally?", "usually"], ["Complete: He ___ late. Use is never ou never is na ordem neutra.", "is never"]],
  [["Complete com colder ou coldest: Tuesday is ___ than Monday.", "colder"], ["Qual é o superlativo de good? Digite só o adjetivo.", "best"], ["Complete com taller ou tallest: Nina is the ___ student in the group.", "tallest"], ["Qual é o comparativo irregular de bad?", "worse"], ["Complete com hotter ou hottest: Today is ___ than yesterday.", "hotter"], ["Complete com more ou most: It is the ___ expensive book in the shop.", "most"]],
  [["Complete com up ou down: I wake ___ at seven.", "up"], ["Complete com take ou make: I ___ the bus at eight.", "take"], ["Mia finishes work at six. Complete com starts ou finishes: At six she ___ work.", "finishes"], ["Complete com at ou on: Leo has breakfast ___ seven.", "at"], ["Complete com get ou do: I ___ dressed before breakfast.", "get"], ["Complete com in ou on: I study ___ weekdays.", "on"]],
  [["Qual palavra significa nublado: sunny ou cloudy?", "cloudy"], ["Complete com windy ou rainy: The wind is strong. It is ___.", "windy"], ["Which word means trovão, thunder or lightning?", "thunder"], ["Which word means neblina, fog or flood?", "fog"], ["A long period of unusually hot weather is a heatwave or a thunderstorm?", "heatwave"], ["Which describes long-term patterns, climate or weather?", "climate"]],
];

export const englishAssessment = [
  ["Qual frase descreve corretamente uma rotina?", ["He studies in the morning.", "He study in the morning.", "He is study in the morning."], "Com he na afirmativa, study vira studies."],
  ["Rita never takes the bus. O que isso significa?", ["Rita nunca pega o ônibus.", "Rita raramente pega o ônibus.", "Rita sempre pega o ônibus."], "Never indica frequência zero."],
  ["Qual frase destaca uma atividade como a mais difícil do grupo?", ["It is the most difficult activity.", "It is more difficult than the first activity.", "It is the difficultest activity."], "Difficult usa the most no superlativo."],
  ["Mia starts work after lunch. Which comes first?", ["Lunch.", "Work.", "They happen at the same time."], "After indica que o trabalho começa depois do almoço."],
  ["The forecast says strong winds on Monday, then fog on Tuesday. Which day has poor visibility because of fog?", ["Tuesday.", "Monday.", "Both days because of fog."], "O texto indica neblina para terça-feira."],
];
