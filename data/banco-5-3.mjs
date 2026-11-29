// Practice and assessment are authored in separate cases with stable identifiers.
const bank = {};
function add(theme, objective, difficulty, rows, type = "cloze") {
  const list = bank[theme] ??= [];
  rows.forEach(([prompt, answer, solution, extra = {}], index) => {
    list.push({
      key: theme + "-53-" + String(list.length + 1).padStart(2, "0"),
      type, objective, difficulty, use: (index + Math.floor(index / 4)) % 4 === 3 ? "assessment" : "practice",
      prompt, answer: Array.isArray(answer) ? answer : String(answer), solution, exact: true, ...extra,
    });
  });
}
const numerics = (theme, objective, difficulty, cases) =>
  add(theme, objective, difficulty, cases.map(([prompt, answer, solution]) => [prompt, answer, solution, { numeric: true }]), "short");
const truth = (claim, correct, why) => [claim, correct ? "Verdadeiro" : "Falso", why,
  { options: ["Verdadeiro", "Falso"] }];
const select = (prompt, answer, wrong, solution) => [prompt, answer, solution, { options: [answer, ...wrong] }];
const match = (prompt, pairs, solution) => [prompt, pairs.map(([, value]) => value), solution,
  { items: pairs.map(([item]) => item), options: [...new Set(pairs.map(([, value]) => value))] }];
const order = (prompt, words, solution) => [prompt, words, solution, { options: words }];
const multiple = (prompt, right, wrong, solution) => [prompt, right, solution, { options: [...right, ...wrong] }];
const from = (raw) => raw.trim().split("\n").map(line => line.trim().split("|"));
const eight = Array.from({ length: 8 }, (_, i) => i + 2);

add("matematica-1", "Reduzir termos semelhantes", 1, eight.map((n, i) => {
  const expressions = [
    [n+"x + 4x − x", (n+3)+"x", "Os termos em x são semelhantes. Some os coeficientes."],
    [n+"a² + 3a − a²", (n-1)+"a² + 3a", "O termo em a tem grau diferente e permanece separado."],
    ["12y − ("+n+"y − 2)", (12-n)+"y + 2", "O sinal de menos troca os sinais dos dois termos do parêntese."],
    ["3b² − b + "+n+"b", "3b² + "+(n-1)+"b", "Somente os dois termos em b têm a mesma parte literal."],
  ];
  return expressions[i % expressions.length].map((x, k) => k === 0 ? "Simplifique e use os expoentes como no enunciado: " + x + "." : x);
}));
add("matematica-1", "Usar propriedades de potências", 2, eight.map((n,i)=> i%2
  ? ["Simplifique (a^"+n+")². Use a notação a^n.", "a^"+(2*n), "Na potência de potência, multiplique os expoentes: "+n+" × 2."]
  : ["Simplifique x^"+(n+4)+" ÷ x^"+n+", com x diferente de zero. Use a notação x^n.", "x^4", "No quociente de potências de mesma base, subtraia os expoentes."]));
add("matematica-1", "Expandir produtos notáveis", 3, eight.map((n,i)=> {
  const middle=i%2?" − ":" + ";
  const answer="x²"+middle+(2*n)+"x + "+(n*n);
  return select("Qual é a forma desenvolvida de (x"+middle+n+")²?", answer,
    ["x² + "+n*n,"x²"+middle+n+"x + "+n*n,"x² − "+n*n],
    "Eleve os dois termos ao quadrado e inclua o dobro do produto, com o sinal de "+(i%2?"menos.":"mais."));
}),"single");
add("matematica-1", "Fatorar expressões", 4, eight.map((n,i)=> i%2
  ? select("Fatore x² − "+n*n+".", "(x + "+n+")(x − "+n+")", ["(x − "+n+")²","x(x − "+n+")","(x + "+n+")²"], "Use a diferença entre dois quadrados.")
  : select("Coloque o fator comum máximo em evidência: "+n+"x² + "+(n*3)+"x.", n+"x(x + 3)", [n+"(x + 3)", n+"x²(x + 3)", "x("+n+"x + 3)"], "O fator comum é "+n+"x; divida cada termo por ele e confira por distribuição.")), "single");
numerics("matematica-1", "Interpretar e calcular uma expressão", 3, eight.map((n,i)=>i%2
  ? ["Um retângulo tem lados x + "+n+" e x − "+n+". Qual a área se x = "+(n+3)+"?", (2*n+3)*3, "Os lados se tornam "+(2*n+3)+" e 3. Multiplique as medidas."]
  : ["Calcule o valor de 2p² − 3p + 1 para p = "+n+".",2*n*n-3*n+1,"Primeiro calcule p². Depois multiplique por 2, desconte 3p e some 1."]));

numerics("matematica-2","Resolver por eliminação",2,eight.map((n,i)=> {
  const y=i%4+1;return ["Em x + y = "+(n+y)+" e x − y = "+(n-y)+", determine x.",n,"Somando as equações, y se cancela e 2x = "+(2*n)+"."];
}));
numerics("matematica-2","Resolver por substituição",2,eight.map((n,i)=> {
  const offset=i%4+2; return ["Se a = b + "+offset+" e 2a + b = "+(3*n+2*offset)+", qual é b?", n,
    "Troque a por b + "+offset+": 3b + "+2*offset+" = "+(3*n+2*offset)+". Isole b."];
}));
numerics("matematica-2","Modelar quantidades e preços",3,eight.map((n,i)=>i%2
  ? ["Há "+(n+7)+" bicicletas e triciclos com "+(3*n+14)+" rodas no total. Quantos são os triciclos?",n,"Se todos fossem bicicletas, haveria "+(2*n+14)+" rodas. Cada triciclo acrescenta uma roda."]
  : ["Uma banca vendeu "+(n+6)+" itens, cadernos de R$ 8 e lápis de R$ 2, arrecadando R$ "+(8*n+12)+". Quantos cadernos foram vendidos?",n,"Comece com 2 reais por item. Cada caderno vale 6 reais a mais que um lápis."]));
numerics("matematica-2","Usar a soma dos ângulos internos",3,eight.map((n,i)=>i%2
  ? ["Um paralelogramo tem um ângulo de "+(40+n*5)+"°. Quanto mede um ângulo consecutivo, em graus?",140-n*5,"Os ângulos consecutivos são suplementares: somam 180°."]
  : ["Três ângulos de um quadrilátero medem "+(50+n*5)+"°, 90° e 100°. Determine o quarto, em graus.",120-n*5,"A soma dos quatro ângulos internos é 360°. Subtraia os três ângulos conhecidos."]));
add("matematica-2","Comprovar soluções e reconhecer inconsistências",4,eight.map((n,i)=>truth(
  "O par ("+n+", "+(n+1)+") resolve x + y = "+(2*n+1)+" e 2x − y = "+(n-1+(i%2))+".",! (i%2),
  "A soma confere. Na segunda equação, 2x − y = "+(n-1)+", o que "+(i%2?"difere do valor proposto.":"confere com o valor proposto."))),"boolean");

numerics("matematica-3","Avaliar raízes reais e distinguir sinal",1,eight.map((n,i)=>i%2
  ? ["Calcule a raiz cúbica principal de "+(-(n**3))+".", -n,"Uma potência cúbica mantém o sinal da base e (−"+n+")³ resulta no radicando."]
  : ["Qual é o valor de −√"+n*n+"?",-n,"O radical representa a raiz principal não negativa. O sinal externo torna o resultado negativo."]));
add("matematica-3","Simplificar radicais",2,eight.map((n,i)=>{
  const k=[2,3,5,7][i%4];return ["Simplifique √"+(n*n*k)+". Use √ na resposta.",n+"√"+k,
    "Decomponha "+n*n*k+" em "+n*n+" × "+k+". Extraia √"+n*n+" = "+n+".",{accepted:[n+"*√"+k]}];
}));
add("matematica-3","Operar com radicais",3,eight.map((n,i)=> i%2
  ? ["Calcule "+n+"√3 + √12 − √3. Use √ na resposta.",(n+1)+"√3","Como √12 = 2√3, some os coeficientes: "+n+" + 2 − 1."]
  : ["Calcule (√"+(n*n*2)+") × √2.",2*n,"O primeiro radical vale "+n+"√2. Depois √2 × √2 = 2.",{numeric:true}]));
numerics("matematica-3","Aplicar Pitágoras a medidas",3,eight.map((n,i)=>i%2
  ? ["Uma escada de "+5*n+" m está com o pé afastado "+3*n+" m da parede, que é perpendicular ao piso. Que altura em metros ela alcança?",4*n,"A escada é a hipotenusa. Calcule √((5n)² − (3n)²), com n = "+n+"."]
  : ["Um terreno retangular de "+5*n+" por "+12*n+" metros recebe um caminho reto ligando vértices opostos. Quanto mede esse caminho?",13*n,
    "O caminho é a hipotenusa. Some os quadrados das medidas e tire a raiz."]));
add("matematica-3","Identificar triângulo retângulo pelo recíproco",4,eight.map((n,i)=>truth(
  "Os segmentos "+(3*n)+", "+(4*n)+" e "+(5*n+i%2)+" formam um triângulo retângulo.",!(i%2),
  "A soma dos quadrados dos lados menores é "+25*n*n+". O quadrado do maior é "+(5*n+i%2)**2+".")),"boolean");

numerics("matematica-4","Encontrar medidas com seno e cosseno",2,eight.map((n,i)=>i%2
  ? ["Em um triângulo retângulo, a hipotenusa mede "+5*n+" cm e cos θ = 0,8. Quanto mede em cm o cateto adjacente a θ?",4*n,"O cosseno é adjacente dividido pela hipotenusa; multiplique 0,8 pela hipotenusa."]
  : ["Uma rampa de "+2*n+" m forma 30° com o piso. Use sen 30° = 0,5. Qual é a altura em metros?",n,"A altura é o cateto oposto; multiplique o comprimento inclinado pelo seno."]));
numerics("matematica-4","Usar tangente em contextos geométricos",3,eight.map((n,i)=>i%2
  ? ["Uma torre projeta uma sombra de "+2*n+" m. A tangente do ângulo de elevação do Sol é 1,5. Qual é a altura em metros?",3*n,"Multiplique o cateto adjacente (sombra) pela tangente."]
  : ["Uma rampa sobe "+3*n+" m, e a tangente da inclinação é 0,75. Qual é a projeção horizontal em metros?",4*n,"Tangente = altura ÷ projeção. Assim, projeção = altura ÷ 0,75."]));
numerics("matematica-4","Calcular áreas de quadriláteros e triângulos",2,eight.map((n,i)=> {
  const cases = [
    ["Um losango tem diagonais de "+(2*n)+" cm e 9 cm. Qual é a área em cm²?",9*n,"Multiplique as diagonais e divida por 2."],
    ["Um trapézio tem bases de "+(n+4)+" e "+n+" cm e altura de 6 cm. Qual é a área em cm²?",6*n+12,"Some as bases, multiplique pela altura e divida por 2."],
    ["Um paralelogramo tem base de "+n+" cm, lado inclinado de 7 cm e altura perpendicular de 5 cm. Calcule a área em cm².",5*n,"Multiplique a base pela altura perpendicular."],
    ["Um triângulo tem base de "+(2*n)+" cm e altura perpendicular de 7 cm. Calcule a área em cm².",7*n,"A área triangular corresponde a metade do produto entre base e altura."],
  ];
  return cases[i % cases.length];
}));
numerics("matematica-4","Decompor figuras para calcular a área",4,eight.map((n,i)=>i%2
  ? ["Um painel combina um retângulo de "+(2*n)+" por 5 cm e, acima dele, um triângulo com a mesma base e altura 3 cm. Qual é a área total em cm²?",13*n,"Some a área retangular (10 × "+n+") e a triangular (3 × "+n+")."]
  : ["No interior de uma placa de "+(2*n)+" por 8 cm, recortam um quadrado de lado "+n+" cm. Que área em cm² sobra?",16*n-n*n,"Subtraia a área do quadrado da área retangular."]));
numerics("matematica-4","Combinar razão trigonométrica e área",4,eight.map((n,i)=>i%2
  ? ["Os lados de um paralelogramo medem 10 cm e "+2*n+" cm, formando 30°. Use sen 30° = 0,5. Qual é a área em cm²?",10*n,"Com base 10, a altura é o lado inclinado vezes seno: "+n+" cm."]
  : ["Um triângulo tem base de 12 cm e lado de "+2*n+" cm formando 30° com a base. Use sen 30° = 0,5. Determine a área em cm².",6*n,"A altura vale "+n+" cm. Calcule base × altura ÷ 2."]));
const presentCases = from(`
The twins|share|shares|a room
My aunt|teach|teaches|history
The gardener|water|waters|the plants
Your parents|cook|cooks|on Sundays
Mia|carry|carries|a sketchbook
They|study|studies|after lunch
The bus|pass|passes|the library
His brother|fix|fixes|bikes
We|watch|watches|the news
The team captain|try|tries|a new routine
Luis and Ana|read|reads|after class
It|rain|rains|in spring
The children|play|plays|in the park
That clinic|open|opens|at seven
My cousins|wash|washes|the dishes
The little dog|sleep|sleeps|near the door
I|take|takes|the bus
You|enjoy|enjoys|comics
Julia| go|goes|to the gym
The baby|cry|cries|at night
We|have|has|breakfast early
Ben|have|has|lunch at school
The museum|close|closes|in the evening
Birds|fly|flies|over the lake
`).map(row=>row.map(value=>value.trim()));
const thirdPerson = new Set([1,2,4,6,7,9,11,13,15,18,19,21,22]);
add("ingles-1","Aplicar a forma-base e a terceira pessoa",1,presentCases.slice(0,8).map(([subject,base,third,tail],i)=> [
  subject+" ___ "+tail+". ("+base+")", thirdPerson.has(i)?third:base,
  thirdPerson.has(i)?"O sujeito equivale a he, she ou it. Use "+third+".":"Com sujeito plural, use a forma-base "+base+".",
]));
add("ingles-1","Formar perguntas e respostas curtas",2,presentCases.slice(8,16).map(([subject,base,,tail],i)=> {
  const answer=thirdPerson.has(i+8)?"Does":"Do";
  return ["___ "+subject.replace(/^(The|Your|His|My)\b/, word => word.toLowerCase())+" "+base+" "+tail+"? Escreva o auxiliar.",answer,
    "Use "+answer+" para esse sujeito. O verbo "+base+" fica na forma-base."];
}));
add("ingles-1","Formar negativas com do e does",2,presentCases.slice(16).map(([subject,base,,tail],i)=> {
  const answer=thirdPerson.has(i+16)?"does not":"do not";
  return [subject+" ___ "+base+" "+tail+". Preencha com a forma negativa completa do auxiliar.",answer,
    "Use "+answer+" para esse sujeito, seguido do verbo principal na forma-base.",{accepted:[answer==="does not"?"doesn't":"don't"]}];
}));
add("ingles-1","Corrigir concordância e uso do auxiliar",3,from(`
Marta don't like chess.|Marta doesn't like chess.|Marta é terceira pessoa; use doesn't + like.
Does Paolo plays tennis?|Does Paolo play tennis?|Depois de does, o verbo fica sem -s.
The students goes home at four.|The students go home at four.|Students está no plural; use go.
She studys in the afternoon.|She studies in the afternoon.|Consoante + y muda para -ies.
My sister have a guitar.|My sister has a guitar.|Has é a forma de have com she.
Do your uncle live here?|Does your uncle live here?|Your uncle equivale a he; use does.
We doesn't need a ticket.|We don't need a ticket.|Com we, use don't.
He wash the car every week.|He washes the car every week.|Wash termina em -sh; acrescente -es.
`).map(([p,a,s])=>["Reescreva corretamente: "+p,a,s]),"correction");
add("ingles-1","Distinguir afirmação, negação e interrogação",4,from(`
Does she play chess?|pergunta|Does antes do sujeito inicia a pergunta.
They do not speak French.|negação|Do not indica negação.
Noah rides to school.|afirmação|A forma rides expressa um hábito.
The cats don't sleep outside.|negação|Don't é a contração de do not.
Do you train before class?|pergunta|Do abre a pergunta com you.
The lights turn on at six.|afirmação|Turn é forma-base com sujeito plural.
Nina doesn't collect stamps.|negação|Doesn't é usado com Nina; collect fica na base.
Does the library close early?|pergunta|Does vem antes do sujeito singular.
`).map(([p,a,s])=>select("Classifique: "+p,a,["afirmação","negação","pergunta"].filter(v=>v!==a),s)),"single");

add("ingles-2","Interpretar a frequência em contexto",1,from(`
Leo skips zero lessons. He ___ attends every lesson.|always|Every lesson indica que acontece sempre.
Bia swims on most weekends. She ___ swims on weekends.|usually|Most weekends indica o habitual.
Tom has never tried surfing. He ___ goes surfing.|never|Nenhuma ocorrência corresponde a never.
Sara takes the train on some days, but not most days. She ___ takes the train.|sometimes|Some days indica às vezes.
He plays twice a year. He ___ plays.|rarely|Twice a year indica baixa frequência.
They arrive on time on every school day. They ___ arrive on time.|always|Every school day indica todas as vezes nesse contexto.
I visit my aunt frequently. I ___ visit my aunt.|often|Frequently e often expressam frequência alta.
Our class has zero tests on Sundays. We ___ have tests on Sundays.|never|Zero ocorrência indica never.
`).map(([p,a,s])=>select(p,a,["always","usually","sometimes","rarely","often","never"].filter(v=>v!==a),s)),"single");
const frequencyOrders = from(`
Voices in a library|Students often whisper here|Advérbio antes do verbo principal whisper.
Habit before school|I always eat breakfast|Always fica antes de eat.
Frequency with be|You are usually early|Usually vem depois de are.
Weather at the coast|The nights are sometimes cold|Sometimes vem depois de are.
Sports practice|We rarely miss practice|Rarely vem antes de miss.
Anna's punctuality|Anna is never late|Never vem depois de is.
First-person plural|We often study together|Often vem antes de study.
The team's mood|They are always cheerful|Always vem depois de are.
`);
add("ingles-2","Posicionar advérbios em frases neutras",2,frequencyOrders.map(([p,a,s])=>order("Ordene em posição neutra. Contexto: "+p+".",a.split(" "),s)),"ordering");
add("ingles-2","Corrigir advérbios com verbo principal e be",3,from(`
They are hungry never.|They are never hungry.|Never vem imediatamente depois de are.
The bus arrives usually at seven.|The bus usually arrives at seven.|Posição neutra: antes de arrives.
He sometimes is nervous.|He is sometimes nervous.|Posição neutra: depois de is.
I drink often tea at night.|I often drink tea at night.|Em posição neutra, often vem antes de drink.
The pool is crowded always.|The pool is always crowded.|Always vem depois de is.
Mia forgets never her keys.|Mia never forgets her keys.|Never vem antes de forgets.
The boys are tired rarely.|The boys are rarely tired.|Rarely vem depois de are.
Nina visits usually her cousins.|Nina usually visits her cousins.|Usually vem antes de visits.
`).map(([p,a,s])=>["Reescreva com o advérbio na posição neutra: "+p,a,s]),"correction");
add("ingles-2","Compreender a ordem relativa de frequência",2,[
  ["Ordene de maior para menor frequência.",["always","usually","often","sometimes","never"],"Always indica todas as vezes e never nenhuma."],
  ["Ordene de menor para maior frequência. Use todos os termos.",["never","rarely","sometimes","usually"],"Rarely é raramente e usually é normalmente."],
  ["Ordene do hábito menos frequente ao mais frequente.",["hardly ever","sometimes","often","always"],"Hardly ever significa quase nunca."],
  ["Ordene do mais frequente ao menos frequente entre estes termos.",["always","frequently","rarely"],"Frequently equivale a frequentemente."],
].map(([p,a,s])=>order(p,a,s)),"ordering");
add("ingles-2","Verificar o sentido do advérbio",4,[
  truth("Em 'I rarely eat fish', o falante come peixe com pouca frequência.",true,"Rarely indica baixa frequência."),
  truth("'She is never absent' significa que ela falta em algumas ocasiões.",false,"Never indica zero ocorrências."),
  truth("'They often call us' e 'They frequently call us' exprimem frequência semelhante.",true,"Often e frequently indicam frequência alta."),
  truth("'I always walk to class' admite dias típicos em que o falante vai de carro.",false,"Always afirma que o padrão ocorre todas as vezes."),
  truth("'We sometimes study outside' não informa o número exato de dias.",true,"Sometimes indica frequência sem contagem exata."),
  truth("'He hardly ever cycles' descreve um hábito muito frequente.",false,"Hardly ever significa quase nunca."),
  truth("'Ana usually arrives first' descreve um padrão que admite exceções.",true,"Usually indica normalmente, sem exigir sempre."),
  truth("'They are often late' descreve atrasos frequentes.",true,"Often modifica a frequência com que estão atrasados."),
  truth("'We never eat at noon' informa que o grupo come ao meio-dia em algumas ocasiões.",false,"Never exclui a ocorrência."),
  truth("'Always' e 'usually' têm exatamente o mesmo significado.",false,"Usually admite exceções; always indica sempre."),
  truth("'Sometimes' pode ser traduzido por 'às vezes'.",true,"A expressão marca ocorrência ocasional."),
  truth("'Rarely' expressa menos frequência que 'often'.",true,"Rarely significa raramente e often, frequentemente."),
],"boolean");

const compareWords = from(`
tall|taller|tallest
small|smaller|smallest
big|bigger|biggest
easy|easier|easiest
busy|busier|busiest
hot|hotter|hottest
nice|nicer|nicest
late|later|latest
interesting|more interesting|most interesting
difficult|more difficult|most difficult
careful|more careful|most careful
expensive|more expensive|most expensive
good|better|best
bad|worse|worst
happy|happier|happiest
thin|thinner|thinnest
`);
const comparatives = from(`
Jake|Sam
This bag|that suitcase
The new screen|the old one
This test|last week's test
The kitchen|the hall
Today|yesterday
Your neighbor|mine
The second bus|the first one
This story|the other book
Exercise B|exercise A
The driver in blue|the driver in red
The train ticket|the bus ticket
My new headphones|my old ones
The storm today|the storm yesterday
Lia|Ben
This sheet|that card
`);
add("ingles-3","Comparar duas entidades com than",2,compareWords.map(([base,comp],i)=> {
  const [a,b]=comparatives[i];return [a+" "+(a.endsWith("s") && i===12?"are":"is")+" ___ than "+b+". ("+base+")",comp,
    "A frase compara dois termos. O comparativo de "+base+" é "+comp+"."];
}));
const superlativeContexts=from(`
Maya is the ___ of the three siblings.
This is the ___ room in the house.
Sahara is the ___ school house by enrollment.
Puzzle A is the ___ one in the book.
Monday is the ___ day at the clinic.
This is the ___ day of the year.
Lara is the ___ person in the group.
This is the ___ report we received today.
It is the ___ exhibit in the museum.
That climb is the ___ of the three.
She is the ___ driver in the family.
It is the ___ hotel in town.
That's the ___ offer we've had.
It was the ___ day of the whole trip.
Ben was the ___ child at the party.
This is the ___ sheet in the pack.
`);
add("ingles-3","Destacar um membro de um grupo",3,compareWords.map(([base,,sup],i)=> [
  superlativeContexts[i][0]+" ("+base+")",sup,"A frase seleciona um item do grupo. Com the, use a forma "+sup+".",
]));
add("ingles-3","Corrigir comparações e formas irregulares",4,from(`
This book is more cheaper than that one.|This book is cheaper than that one.|Cheaper já é comparativo. Não use more junto.
Jo is the better player in the whole class.|Jo is the best player in the whole class.|Em toda a turma, use o superlativo best.
This city is biger than our town.|This city is bigger than our town.|Em big, dobre g antes de -er.
Her bag is more heavy than mine.|Her bag is heavier than mine.|Heavy troca y por i antes de -er.
That is the baddest result in the group.|That is the worst result in the group.|O superlativo de bad é worst.
Today is hoter than yesterday.|Today is hotter than yesterday.|Hot dobra t antes do sufixo.
This is the most easy item in the test.|This is the easiest item in the test.|Easy forma easiest, com troca de y por i.
This film is gooder than the first one.|This film is better than the first one.|Good tem o comparativo irregular better.
`).map(([p,a,s])=>["Corrija a forma de comparação de toda a frase: "+p,a,s]),"correction");

const routines=from(`
wake up|acordar
get up|levantar da cama
get dressed|vestir-se
have breakfast|tomar café da manhã
take the bus|pegar o ônibus
do homework|fazer a lição de casa
go to bed|ir para a cama
brush your teeth|escovar os dentes
wash your face|lavar o rosto
have lunch|almoçar
walk to school|ir a pé para a escola
take a shower|tomar banho
feed the dog|alimentar o cachorro
make the bed|arrumar a cama
pack your bag|arrumar a mochila
set the alarm|programar o despertador
do the dishes|lavar a louça
tidy your room|arrumar o quarto
have dinner|jantar
read a book|ler um livro
`);
add("ingles-4","Reconhecer expressões de rotina completas",1,routines.map(([en,pt])=>[
  "Escreva a expressão em inglês para "+pt+". Use your em expressões que pedem um possessivo.",en,en+" corresponde a "+pt+" neste vocabulário.",
  {accepted:({"get up":["get out of bed"],"take the bus":["catch the bus"],"have breakfast":["eat breakfast"],"have lunch":["eat lunch"],"have dinner":["eat dinner"],"take a shower":["have a shower"],"tidy your room":["clean your room"]})[en]??[]},
]));
const routinesInContext=from(`
On weekdays, Nia leaves home at seven and walks to school.|How does Nia get to school?|on foot|Walks significa que ela vai a pé.
At noon, Rafael usually has lunch with his grandparents.|When does Rafael have lunch?|at noon|At noon significa ao meio-dia.
Eva does her homework before dinner.|What does Eva do before dinner?|her homework|Before mostra que a lição vem antes do jantar.
Sam feeds the dog after he gets dressed.|What does Sam do after getting dressed?|feeds the dog|A expressão feed the dog significa alimentar o cachorro.
Nate takes the bus on Mondays and rides his bike on Fridays.|How does Nate travel on Fridays?|by bike|A informação de sexta vem depois de and.
After breakfast, I make the bed, then pack my bag.|What is the last action mentioned?|pack my bag|Then indica a etapa seguinte.
Lia wakes up at six but gets up fifteen minutes later.|When does Lia get up?|at six fifteen|Seis horas mais quinze minutos equivalem a 6h15.
Marc never studies before breakfast.|Does Marc study before breakfast?|no|Never indica que a ação não acontece.
Ben has dinner at seven and starts reading at half past seven.|When does Ben start reading?|at half past seven|Half past seven é sete e meia.
At six, Rina sets the table. They eat dinner at seven.|What does Rina do at six?|sets the table|A indicação at six está ligada a sets the table.
`);
add("ingles-4","Ler sequências, horários e hábitos",3,routinesInContext.map(([p,q,a,s])=>[
  p+" "+q,a,s,{accepted:({"on foot":["she walks","she walks to school"],"at noon":["noon","12:00"],"her homework":["does her homework"],"feeds the dog":["he feeds the dog"],"by bike":["he rides his bike"],"pack my bag":["packing my bag"],"at six fifteen":["6:15","at 6:15"],"no":["no, he doesn't","no, he does not"],"at half past seven":["7:30","at 7:30"],"sets the table":["she sets the table"]})[a]??[]},
]),"short");
add("ingles-4","Organizar ações e marcadores de tempo",4,[
  ["Em 'First I wake up, then I get dressed, and finally I have breakfast', coloque as ações em ordem.",["wake up","get dressed","have breakfast"],"First inicia, then dá a próxima ação e finally dá a última."],
  ["Em 'I do homework after I take a shower', coloque as ações em ordem.",["take a shower","do homework"],"O banho acontece antes da lição."],
  ["Ordene 'Before lunch, I walk the dog. After lunch, I clean the kitchen.'",["walk the dog","have lunch","clean the kitchen"],"Before e after indicam as ações em relação ao almoço."],
  ["Ordene 'Mila reads at seven, then sets her alarm, and finally goes to bed.'",["read","set the alarm","go to bed"],"A leitura inicia a sequência."],
  ["Ordene 'I ride home, do the dishes, and then read until dinner.'",["ride home","do the dishes","read","have dinner"],"Until dinner indica o limite final da leitura."],
  ["Ordene: 'After brushing his teeth, Omar makes his bed before breakfast.'",["brush his teeth","make his bed","have breakfast"],"A escovação vem antes de arrumar a cama, ainda antes do café."],
  ["Ordene: 'Rosa packs her bag before she leaves, then takes the bus.'",["pack her bag","leave","take the bus"],"A mochila é arrumada antes de sair; o ônibus vem depois."],
  ["Ordene: 'Ben feeds his cat after his first class, but before lunch.'",["have his first class","feed his cat","have lunch"],"A ação fica entre a primeira aula e o almoço."],
  ["Ordene: 'Before setting the alarm, I turn off the light after reading.'",["read","turn off the light","set the alarm"],"A leitura precede apagar a luz, e o alarme vem por último."],
  ["Ordene 'Lia takes her bus at eight, cleans the board at nine, and has lunch at twelve.'",["take the bus","clean the board","have lunch"],"Os horários são 8h, 9h e 12h."],
].map(([p,a,s])=>order(p,a,s)),"ordering");

const weather=from(`
cloudy|nublado
foggy|com neblina
windy|com ventania
sunny|ensolarado
stormy|tempestuoso
snowy|com neve
rainy|chuvoso
humid|úmido
thunder|trovão
lightning|relâmpago
shower|pancada de chuva
drizzle|garoa
hail|granizo
forecast|previsão
temperature|temperatura
freezing|gelado
mild|ameno
heatwave|onda de calor
umbrella|guarda-chuva
raincoat|capa de chuva
`);
add("ingles-5","Associar vocabulário a condições e proteção",1,weather.map(([en,pt])=>select(
  "Em uma previsão, qual é o sentido de ‘"+en+"’?",pt,
  weather.filter(([,translation])=>translation!==pt).map(([,translation])=>translation).slice((en.length%5), (en.length%5)+3).filter(value=>value!==pt),
  "Nesse contexto, "+en+" significa "+pt+".")),"single");
add("ingles-5","Ler previsão e escolher ações coerentes",3,from(`
Sun in the morning, heavy rain after 3 p.m.|When is heavy rain forecast?|after 3 p.m.|After indica o período posterior às 15h.
Thick fog until nine, with clear skies by noon.|What will limit visibility early?|fog|Thick fog significa neblina intensa.
Cold on Monday, warmer on Tuesday.|Which day will be warmer?|Tuesday|A comparação indica temperatura maior na terça.
Hail is possible in the late afternoon.|What could fall from the sky as pieces of ice?|hail|Hail significa granizo.
A heatwave is expected to last three days.|How long may the heatwave last?|three days|The forecast gives a duration of three days.
Strong winds at the coast; calm inland.|Where are the winds expected to be stronger?|at the coast|At the coast significa no litoral.
Light drizzle at sunrise, snow by night.|What is expected at night?|snow|By night apresenta a condição esperada para a noite.
A storm is moving east through the valley.|In which direction is the storm moving?|east|Moving east descreve movimento para leste.
The temperature will fall below zero overnight.|What will the temperature fall below?|zero|Below zero quer dizer abaixo de zero.
The playground is dry now, with showers predicted for lunch.|What is expected at lunchtime?|showers|Showers são pancadas de chuva.
`).map(([p,q,a,s])=>[p+" "+q,a,s,{accepted:({"after 3 p.m.":["after 3 pm"],"three days":["3 days"],"at the coast":["the coast","on the coast"],showers:["rain showers"]})[a]??[]}]),"short");
add("ingles-5","Distinguir weather, climate e forecast",4,from(`
The temperature right now is 16 °C.|weather|Descreve a condição atual.
The region has dry winters on average.|climate|A média de muitos invernos descreve um padrão.
Snow is expected tomorrow.|forecast|A frase prevê uma condição futura.
Storm clouds are visible over the town now.|weather|É uma observação do momento.
Average summer temperatures have risen over several decades.|climate|A tendência de décadas descreve o clima.
The weather service expects fog on Friday.|forecast|O serviço informa uma previsão.
Residents measure long-term changes in annual rainfall.|climate|Chuva anual ao longo de muitos anos é dado climático.
The wind is gusting at the harbor this afternoon.|weather|A frase se refere a uma tarde específica.
There will probably be drizzle after midnight.|forecast|Probably indica incerteza numa previsão futura.
The town normally has warm, rainy summers across many years.|climate|O padrão de muitos verões define o clima.
`).map(([p,a,s])=>select("Classifique a informação: "+p,a,["weather","climate","forecast"].filter(x=>x!==a),s)),"single");
const grammar = (theme, objective, difficulty, raw, type = "cloze") => add(theme,objective,difficulty,from(raw),type);
grammar("portugues-1","Encontrar o núcleo do sujeito",1,`
Os painéis de alumínio ___ durante a revisão. (vibrar, presente)|vibram|O núcleo painéis está no plural.
A caixa de ferramentas ___ sobre a mesa. (ficar, presente)|fica|O núcleo singular é caixa.
As revisões do texto ___ sentido. (fazer, presente)|fazem|Revisões é o núcleo e pede plural.
O conjunto de ingressos ___ no envelope. (caber, presente)|cabe|O núcleo é conjunto; ingressos apenas o especifica.
A pintura das fachadas ___ manutenção. (exigir, presente)|exige|Pintura é o núcleo singular.
Os detalhes do contrato ___ neste anexo. (constar, presente)|constam|O verbo concorda com detalhes.
As folhas da árvore ___ nessa época. (cair, presente)|caem|O núcleo folhas é plural.
O índice das atividades ___ na última página. (aparecer, presente)|aparece|O verbo concorda com índice.
`);
grammar("portugues-1","Aplicar concordância com sujeito composto",2,`
As mochilas e o casaco ___ na sala. (permanecer, presente)|permanecem|Os dois núcleos ligados por e pedem plural.
A professora e o diretor ___ a feira. (organizar, presente)|organizam|O sujeito composto exige terceira pessoa do plural.
Uma caneta e um lápis ___ na gaveta. (estar, presente)|estão|Some os dois núcleos do sujeito.
A água e o ar ___ pelos dutos. (passar, presente)|passam|O verbo concorda com água e ar.
A atriz e a equipe ___ para o ensaio. (voltar, presente)|voltam|O plural abrange os dois grupos do sujeito.
O frio e a chuva ___ a visibilidade. (reduzir, presente)|reduzem|Frio e chuva são os dois núcleos do sujeito.
Bruno e Lia ___ a tarefa. (dividir, presente)|dividem|Dois sujeitos na terceira pessoa pedem plural.
Uma faixa e um cartaz ___ a entrada. (indicar, presente)|indicam|A faixa e o cartaz, juntos, indicam a entrada.
`);
grammar("portugues-1","Distinguir haver, existir e fazer impessoal",3,`
___ mesas livres na biblioteca. (haver, presente)|Há|Haver com sentido de existir fica no singular.
___ mapas antigos no arquivo. (existir, presente)|Existem|Existir concorda com o sujeito plural mapas.
___ três anos que a obra começou. (fazer, presente)|Faz|Fazer com sentido de tempo decorrido é impessoal.
___ muitos pedidos após o anúncio. (haver, pretérito perfeito)|Houve|Haver no sentido de ocorrer fica no singular.
___ duas hipóteses para o resultado. (existir, pretérito imperfeito)|Existiam|Existir concorda com hipóteses.
Deve ___ duas saídas neste prédio. (haver ou haverem)|haver|Haver impessoal não leva uma desinência de plural.
Os trabalhos ___ diferença na comunidade. (fazer, presente)|fazem|Aqui fazer tem sujeito plural e não indica tempo decorrido.
___ duas semanas que viajamos. (fazer, presente)|Faz|Tempo decorrido com fazer mantém o verbo no singular.
`);
grammar("portugues-1","Corrigir flexões em frases contextualizadas",4,`
Reescreva: Os relatos da testemunha consta no registro.|Os relatos da testemunha constam no registro.|O núcleo relatos pede constam.
Reescreva: O grupo de estudantes chegaram cedo.|O grupo de estudantes chegou cedo.|Grupo é o núcleo singular.
Reescreva: Houveram atrasos no evento.|Houve atrasos no evento.|Haver com valor de ocorrer é impessoal.
Reescreva: Fazem seis meses que mudei de escola.|Faz seis meses que mudei de escola.|Fazer indicando tempo decorrido fica no singular.
Reescreva: A mesa e a cadeira ficou na sala.|A mesa e a cadeira ficaram na sala.|Os núcleos ligados por e pedem plural.
Reescreva: As janelas do corredor estava abertas.|As janelas do corredor estavam abertas.|Janelas é o núcleo plural.
Reescreva: Devem haver avisos no mural.|Deve haver avisos no mural.|A impessoalidade de haver deixa deve no singular.
Reescreva: Existe dúvidas sobre a data.|Existem dúvidas sobre a data.|Existir concorda com dúvidas.
`,"correction");
add("portugues-1","Justificar a escolha pela norma-padrão",4,from(`
Havia papéis na sala.|Haver impessoal|Havia equivale a existiam, mas haver fica no singular.
Restam dois ingressos.|Sujeito depois do verbo|O verbo concorda com dois ingressos.
A turma de teatro estreia sexta.|Núcleo singular|O núcleo do sujeito é turma.
A chuva e o granizo atingiram o bairro.|Sujeito composto|Chuva e granizo são dois núcleos.
Faz dias que espero.|Fazer impessoal|O verbo indica tempo decorrido.
Os telhados das casas cederam.|Núcleo plural|Os telhados são o sujeito; das casas especifica telhados.
Faltavam peças no quebra-cabeça.|Sujeito depois do verbo|Peças é o sujeito plural.
O caderno de provas sumiu.|Núcleo singular|Caderno é o núcleo e pede verbo no singular.
`).map(([p,a,s])=>select("Qual regra explica a concordância em ‘"+p+"’?",a,["Haver impessoal","Sujeito depois do verbo","Núcleo singular","Núcleo plural","Sujeito composto","Fazer impessoal"].filter(v=>v!==a),s)),"single");

grammar("portugues-2","Aplicar regência com sentido específico",1,`
Aspirava ___ um cargo de gestão. (preposição)|a|Aspirar no sentido de desejar pede a.
A palestra agradou ___ público. (use a preposição e o artigo)|ao|Agradar no sentido de satisfazer pede a na regência tradicional.
Gosto ___ música de câmara.|de|Gostar rege de.
A equipe confia ___ seus representantes.|em|Confiar, nesse sentido, rege em.
Simpatizo ___ a nova vizinha.|com|Simpatizar rege com, sem pronome reflexivo nessa construção.
Concordamos ___ a proposta da turma.|com|Aprovar a proposta nesse enunciado equivale a concordar com ela.
A criança obedeceu ___ professor. (preposição e artigo)|ao|Obedecer exige a, que se contrai com o.
O grupo depende ___ doações.|de|Depender rege de.
`);
grammar("portugues-2","Distinguir sentidos de assistir, aspirar e visar",2,`
Assisti ___ espetáculo inteiro. Complete conforme a norma-padrão tradicional.|ao|Assistir no sentido de ver pede a; a + o = ao.
O enfermeiro assistiu ___ paciente durante o exame. Use apenas o artigo definido na construção transitiva direta.|o|Assistir no sentido de prestar assistência admite complemento direto.
O aparelho aspirou ___ pó do tapete. Use o artigo definido.|o|Aspirar, com sentido de sugar, é transitivo direto.
Ela aspira ___ primeiro lugar no torneio. Use a contração adequada.|ao|Aspirar no sentido de desejar rege a.
O gerente visou ___ documento. Use o artigo definido.|o|Visar no sentido de pôr visto admite complemento direto.
O programa visa ___ bem-estar coletivo. Use a regência tradicional com a.|ao|Com sentido de ter por objetivo, na construção solicitada usa-se visar a.
Assistimos ___ documentário como espectadores. Complete com preposição e artigo.|ao|Assistir a, no sentido de ver.
O atleta aspirou ___ ar frio ao sair do ginásio. Use o artigo definido.|o|Inalar o ar é o sentido transitivo direto de aspirar.
`);
grammar("portugues-2","Transformar construções pronominais e relativas",3,`
Complete: Lembrei-me ___ nome do autor. Use preposição e artigo.|do|Lembrar-se rege de.
Complete: Esqueci-me ___ carteira no balcão. Use preposição e artigo.|da|Esquecer-se rege de, que se contrai com a.
Complete: Este é o tema ___ que ela gosta.|de|Gosta de um tema; de acompanha o relativo que.
Complete: A causa ___ que me refiro é pública.|a|Referir-se rege a.
Complete: A pessoa ___ quem simpatizo chegou.|com|Simpatizar com alguém.
Complete: Este é o projeto ___ que confio.|em|Confiar em um projeto.
Complete: Este é o artista ___ que me lembro.|de|Lembrar-se de alguém.
Complete: O livro ___ que faço alusão é novo.|a|Fazer alusão exige a.
`);
grammar("portugues-2","Reescrever com a regência pedida",4,`
Reescreva conforme a regência tradicional de preferir: Prefiro mais o trem do que o carro.|Prefiro o trem ao carro.|Preferir relaciona o primeiro termo ao segundo por a.
Reescreva na norma-padrão: O estudante namora com a colega.|O estudante namora a colega.|Na regência tradicional, namorar é transitivo direto.
Reescreva usando a construção pronominal: Lembrei o recado.|Lembrei-me do recado.|Com pronome, lembrar rege de.
Reescreva usando a construção sem pronome: Esqueci-me da caneta.|Esqueci a caneta.|Sem pronome, esquecer pode receber complemento direto.
Reescreva com a regência tradicional: A equipe obedeceu o regulamento.|A equipe obedeceu ao regulamento.|Obedecer rege a; a + o = ao.
Reescreva com a regência tradicional de assistir no sentido de ver: Vimos o jogo.|Assistimos ao jogo.|Assistir a, quando significa ver.
Reescreva mantendo preferir: Prefiro mais a praia do que a piscina.|Prefiro a praia à piscina.|Preferir algo a outra coisa; a + a = à.
Reescreva trocando quer por aspira: Ele quer o posto de capitão.|Ele aspira ao posto de capitão.|Aspirar no sentido de desejar exige a.
`,"correction");
add("portugues-2","Relacionar verbo e preposição",4,[
  [["gostar","de"],["concordar","com"],["obedecer","a"]],
  [["simpatizar","com"],["confiar","em"],["depender","de"]],
  [["referir-se","a"],["aproximar-se","de"],["insistir","em"]],
  [["assistir (ver)","a"],["discordar","de"],["colaborar","com"]],
  [["torcer","por"],["preferir (segundo termo)","a"],["sonhar","com"]],
  [["precisar","de"],["participar","de"],["contar (confiar)","com"]],
  [["aspirar (desejar)","a"],["simpatizar","com"],["lembrar-se","de"]],
  [["responder (a uma pergunta)","a"],["confiar","em"],["queixar-se","de"]],
].map(pairs=>match("Relacione a preposição ao verbo no sentido indicado: "+pairs.map(([v])=>v).join(", ")+".",pairs,
  pairs.map(([v,p])=>v+" pede "+p+" neste uso").join("; ")+".")),"matching");

grammar("portugues-3","Identificar a fusão da preposição com o artigo",1,`
Entreguei o relatório ___ coordenadora.|à|Entregar algo a alguém exige a, e coordenadora vem com o artigo a.
Visitei ___ escola ontem.|a|Visitar recebe objeto direto; só aparece o artigo.
Voltamos ___ praça depois do almoço.|à|Voltar a + a praça resulta em à.
Agradeci ___ professora pelo convite.|à|Agradecer a alguém exige a preposição a.
A equipe reorganizou ___ sala.|a|Reorganizar é transitivo direto e não pede a.
Respondi ___ perguntas da banca. (use o artigo definido)|às|Responder a + as perguntas resulta em às.
A loja chamou ___ gerente.|a|Chamar alguém não exige preposição nessa construção.
Pedi ajuda ___ vizinha.|à|Quem pede algo a alguém usa a preposição a.
`);
grammar("portugues-3","Reconhecer locuções e casos sem artigo",2,`
Chegarei ___ noite para a reunião.|à|À noite é uma locução adverbial feminina.
Ele saiu ___ pé.|a|Pé é substantivo masculino e a locução não leva acento grave.
Peça ___ ela uma cópia.|a|O pronome pessoal ela não recebe artigo definido.
Terminamos ___ uma hora qualquer.|a|Uma é artigo indefinido; não ocorre a fusão a + a.
Partiremos ___ oito horas.|às|Na indicação de horário definido, use às.
O grupo conversou ___ distância de dois metros.|à|Há distância especificada: à distância de dois metros.
O menino começou ___ escrever.|a|Antes de infinitivo, não há artigo feminino.
Estávamos ___ espera da resposta.|à|À espera de é locução prepositiva feminina.
`);
grammar("portugues-3","Aplicar a crase em demonstrativos e lugares",3,`
Refiro-me ___ que chegou primeiro. Use aquele com a preposição.|àquele|Referir-se a + aquele resulta em àquele.
Aludi ___ acontecimentos citados. Use aqueles na forma adequada.|àqueles|A preposição a contrai-se com aqueles.
Devolvi o livro ___ pessoa que você apresentou. Use aquela com a preposição.|àquela|Devolver algo a alguém exige a; a + aquela = àquela.
Remetemos ___ alunas os cadernos. Use aquelas com a preposição.|àquelas|Remeter algo a alguém exige a; a + aquelas = àquelas.
Da Bahia voltamos ontem. Amanhã iremos ___ Bahia.|à|Voltar da Bahia mostra que o lugar aceita o artigo a.
De Roma voltamos ontem. Amanhã iremos ___ Roma.|a|Voltar de Roma mostra que o lugar não recebe artigo nesse uso.
Da Argentina saíram de trem. No verão, voltaram ___ Argentina.|à|O artigo aparece em da Argentina; com a preposição a temos à.
Vou ___ Lisboa. Volto de Lisboa na sexta.|a|De Lisboa, sem artigo, leva apenas a preposição.
`);
const craseCases = [
  truth("Em ‘Fomos à escola’, o a grave marca preposição e artigo.",true,"Ir a + a escola produz à escola."),
  truth("Em ‘Começou à estudar’, o acento grave é obrigatório.",false,"Antes de infinitivo, não há artigo feminino."),
  truth("Em ‘Entregamos o aviso a Beatriz’, escrever também ‘à Beatriz’ pode ser correto se o nome admitir artigo.",true,"O artigo diante de nome feminino depende do uso no contexto."),
  truth("Em ‘Levou flores a ela’, deve-se escrever ‘à ela’.",false,"Ela é pronome pessoal e não admite artigo."),
  truth("Em ‘Andaram a cavalo’, há somente preposição.",true,"A locução com cavalo não tem artigo feminino."),
  truth("Em ‘Saiu às pressas’, a forma com acento grave cabe na locução.",true,"Às pressas é locução adverbial feminina."),
  truth("Em ‘Viajaremos a partir das seis’, acentua-se ‘à partir’.",false,"Começa com infinitivo; não há artigo feminino."),
  truth("Em ‘Copiamos a lista’, usar ‘à lista’ é correto.",false,"Copiar tem objeto direto nesse caso."),
];
add("portugues-3","Verificar quando o acento grave é obrigatório ou ausente",4,craseCases,"boolean");
add("portugues-3","Reconhecer vários casos em conjunto",4,[
  [["Vou à biblioteca.","Saímos às nove."],["Chequei à agenda.","Chegamos à pé."],"Ir a + a biblioteca e a hora definida admitem crase."],
  [["Agora estou à espera do aviso.","Fiz alusão àquela técnica."],["Comecei à ler.","Apontei à ela o caminho."],"Locução feminina e fusão com aquela explicam as corretas."],
  [["Entregue a carta à diretora.","O texto alude à reforma."],["Vi à diretora.","Assisti à ela como espectador."],"Entregar a alguém e aludir a algo exigem preposição."],
  [["À tarde, leremos o capítulo.","Desceu às pressas."],["Deu início à estudar.","Pedi à uma colega."],"À tarde e às pressas são locuções femininas."],
  [["Retornou à Argentina.","Refiro-me àquilo."],["Viajei à Lisboa e voltei de Lisboa.","Escrevi à ele."],"Argentina recebe artigo, e aquilo admite fusão com a."],
  [["O chá foi servido à francesa.","Chegue às dez."],["Comece à beber água.","Peguei à xícara."],"À francesa é uma locução que indica modo; às dez marca hora."],
  [["Respondeu à primeira pergunta.","Virou à esquerda."],["Visitou à exposição.","Caminhou à pé."],"Responder pede a; à esquerda é locução."],
  [["A aula começa às sete.","Convido você a participar."],["Prefiro esta à qualquer outra.","Entreguei à ele."],"Horário definido pede crase, e verbo no infinitivo dispensa artigo."],
].map(([a,w,s],i)=>multiple("Em quais frases o emprego de a, à ou às está correto? Selecione todas as corretas do grupo "+(i+1)+".",a,w,s)),"multiple");
const connectives = from(`
Perdeu o ônibus porque acordou tarde.|causa|Acordar tarde explica o motivo de perder o ônibus.
Estudou, mas ficou nervoso.|oposição|Mas contrapõe o estudo à reação.
Treinou tanto que chegou exausto.|consequência|A exaustão resulta da intensidade do treino.
Desligue a luz para que o filme comece.|finalidade|Começar o filme é o objetivo da ação.
Lia leu o capítulo e fez anotações.|adição|As anotações se somam à leitura.
Ou você revisa agora, ou deixa para amanhã.|alternativa|A frase oferece duas opções.
Embora estivesse cansada, terminou a tarefa.|concessão|O cansaço não impediu o término.
Quando o alarme tocar, feche a porta.|tempo|O alarme marca o momento de fechar.
Se chover, a prova será na quadra coberta.|condição|A chuva é a hipótese para mudar o local.
O mapa está incompleto; portanto, procure outra fonte.|conclusão|A orientação decorre das informações anteriores.
Lia recolheu o material, pois a aula terminou.|causa|O fim da aula explica por que recolheu.
O curso ganhou livros e tablets.|adição|Os tablets se somam aos livros.
Aline preparou o cartaz para divulgar a feira.|finalidade|Divulgar a feira é a meta.
Assim que saiu do prédio, viu a chuva.|tempo|Assim que localiza a ação no tempo.
Caso tenha dúvidas, consulte o caderno.|condição|Ter dúvidas é a condição para consultar.
Ainda que o prazo seja curto, faremos a revisão.|concessão|O prazo curto é um obstáculo que não impede a revisão.
Nem o frio nem o atraso o fizeram desistir.|adição|Nem adiciona duas circunstâncias negativas.
A energia acabou; logo, o projetor parou de funcionar.|conclusão|O enunciado infere o motivo da interrupção.
O jogo foi adiado devido à chuva.|causa|Devido à indica o motivo do adiamento.
Ela comparou as fontes a fim de conferir a informação.|finalidade|Conferir a informação é o objetivo da comparação.
`);
add("portugues-4","Reconhecer a relação semântica entre ideias",2,connectives.map(([p,a,s])=>select("Qual relação se destaca em ‘"+p+"’?",a,
  ["causa","oposição","consequência","finalidade","adição","alternativa","concessão","tempo","condição","conclusão"].filter(x=>x!==a),s)),"single");
const connectExpected = from(`
Havia atrasos na linha; ___, decidimos sair a pé.|por isso|Liga o atraso à decisão decorrente.
Ela chegou cedo ___ precisava abrir a sala.|porque|Introduz o motivo de chegar cedo.
Ele reuniu os dados ___ pudesse comparar os resultados.|para que|A comparação é o propósito da coleta.
___ o prazo fosse curto, revisaram o trabalho.|embora|A brevidade do prazo não impede a revisão.
___ você chegar, avise aqui.|quando|Indica o momento em que deve avisar.
___ você não puder vir, mande sua parte por e-mail.|se|Indica hipótese de não comparecer.
O cartaz ficou bonito, ___ a data estava errada.|mas|Introduz uma oposição entre qualidades.
A turma reuniu pilhas ___ também recolheu baterias velhas.|e|Acrescenta uma segunda ação à primeira.
___ prepara o rascunho hoje, ou escreve amanhã.|ou|A construção correlativa oferece duas opções.
O grupo terminou o inventário; ___, já podemos conferir a lista.|portanto|Apresenta uma conclusão.
`);
const connectiveOptions = ["por isso","porque","para que","embora","quando","se","mas","e","ou","portanto"];
add("portugues-4","Escolher conectivos que mantêm a intenção da frase",3,connectExpected.map(([p,a,s])=>select(p,a,
  connectiveOptions.filter(x=>x!==a && !([a,x].includes("portanto") && [a,x].includes("por isso")) && !([a,x].includes("quando") && [a,x].includes("se"))).filter(x=>
    a==="e" ? !["mas","ou"].includes(x) : a==="mas" ? !["e","por isso","portanto"].includes(x) : a==="porque" ? !["quando","embora","se"].includes(x) : a==="embora" ? !["se","quando","porque"].includes(x) : true),s)),"single");
const relationPairs = [
  [["porque","causa"],["porém","oposição"],["para que","finalidade"]],
  [["ainda que","concessão"],["logo","conclusão"],["quando","tempo"]],
  [["caso","condição"],["além disso","adição"],["ou","alternativa"]],
  [["já que","causa"],["por exemplo","exemplificação"],["contudo","oposição"]],
  [["desde que (sob a condição de)","condição"],["assim que","tempo"],["a fim de","finalidade"]],
  [["como (no início, equivalendo a porque)","causa"],["mesmo que","concessão"],["ou seja","reformulação"]],
  [["conforme","conformidade"],["à medida que","proporção"],["por conseguinte","conclusão"]],
  [["de modo que (com sentido de resultado)","consequência"],["não só… como também","adição"],["enquanto (durante o tempo em que)","tempo"]],
  [["depois que","tempo"],["visto que","causa"],["se bem que","concessão"]],
  [["quer… quer","alternativa"],["mediante a condição de que","condição"],["isto é","reformulação"]],
];
add("portugues-4","Relacionar conectivos ao seu valor no contexto",4,relationPairs.map(pairs=>match(
 "Associe os conectivos às relações, considerando os sentidos indicados: "+pairs.map(([word])=>word).join(", ")+".",pairs,
 pairs.map(([word,relation])=>word+" marca "+relation).join("; ")+".")),"matching");

const opinion = from(`
biblioteca escolar|A biblioteca deve abrir no recreio.|Alunos que usam transporte escolar não conseguem ficar depois da aula.|Abrir no recreio exige alguém para supervisionar o espaço.|A escola pode organizar um rodízio de supervisão entre funcionários.
coleta seletiva|A escola deve instalar lixeiras de coleta seletiva.|Separar resíduos reduz a mistura de materiais recicláveis com restos de comida.|A separação exige que todos aprendam qual recipiente usar.|Etiquetas com exemplos podem orientar a comunidade escolar.
feira de ciências|A escola deve realizar uma feira de ciências todo semestre.|Apresentar uma investigação obriga os alunos a verificar dados e explicar conclusões.|Organizar a feira ocupa tempo de aula.|A preparação pode integrar atividades de Ciências, Matemática e Português.
uso do celular|A escola deve permitir celular em pesquisas orientadas pelo professor.|Uma ferramenta de busca facilita a comparação de duas fontes durante uma atividade.|Notificações podem distrair a turma.|Desativar notificações e limitar o uso ao período da pesquisa reduz a distração.
horta escolar|A escola deve reservar uma área para uma horta pedagógica.|Cuidar de plantas permite observar na prática o efeito da água e da luz.|A horta precisa de cuidados em dias sem aula.|O projeto pode começar com espécies resistentes e um rodízio de manutenção.
transporte para a escola|A escola deve solicitar uma travessia sinalizada perto da entrada.|A sinalização torna o ponto de passagem mais previsível para pedestres e motoristas.|A instalação exige autorização do poder público.|A comunidade pode instruir o pedido com relatos e observações do fluxo.
intervalo|A escola deve oferecer um espaço silencioso no intervalo.|Quem precisa descansar pode encontrar um local com menos ruído sem sair do campus.|Destinar uma sala limita outros usos naquele horário.|Pode-se testar o espaço em uma sala que já fique disponível no recreio.
leitura coletiva|A turma deve reservar um momento semanal de leitura coletiva.|Conversar sobre o mesmo texto permite que colegas comparem interpretações.|Alguns alunos preferem escolher seus próprios livros.|Em semanas alternadas, a turma pode escolher trechos de textos sugeridos pelos estudantes.
consumo de água|A escola deve investigar desperdício de água antes de ampliar o uso de cartazes.|Localizar vazamentos ajuda a resolver perdas que independem do comportamento dos alunos.|Inspecionar instalações exige tempo da manutenção.|A verificação pode coincidir com o calendário de manutenção já previsto.
alimentação|A cantina deve disponibilizar água potável junto das refeições.|Disponibilizar água torna mais fácil beber durante o intervalo.|A instalação de um ponto adicional custa dinheiro.|A escola pode primeiro verificar se os pontos existentes podem ser melhor sinalizados.
`);
for (const [label, kind, correctIndex, objective, difficulty] of [
  ["tese defendida","tese",1,"Distinguir tema de posição defendida",1],
  ["argumento favorável","argumento",2,"Selecionar justificativas ligadas à tese",2],
  ["objeção relevante","objeção",3,"Reconhecer uma contraposição legítima",3],
  ["resposta à objeção","resposta",4,"Verificar a refutação proposta",4],
]) {
  add("portugues-5",objective,difficulty,opinion.map(row=>select("Em um artigo sobre "+row[0]+", qual trecho funciona como "+label+"?",row[correctIndex],
    row.slice(1).filter(x=>x!==row[correctIndex]),"O trecho funciona como "+kind+". "+
      (correctIndex===1?"Ele afirma a posição da autora sobre o tema.":correctIndex===2?"Ele oferece uma razão que sustenta a posição.":correctIndex===3?"Ele descreve uma dificuldade real da proposta.":"Ele enfrenta a dificuldade com uma ação possível."))),"single");
}


const applications = [
  ["ciencias-2","Explicar a circulação coronariana","Uma coronária fica obstruída. Quais afirmações descrevem o efeito imediato?",
    ["O miocárdio recebe menos oxigênio.","A coronária irriga o próprio músculo cardíaco."],
    ["O primeiro efeito é interromper a filtração dos rins.","A obstrução faz o sangue sair pela válvula mitral."],
    "As coronárias levam sangue ao músculo cardíaco. Seu bloqueio compromete a oxigenação local."],
  ["ciencias-3","Identificar a hematose","Parte dos alvéolos contém líquido. O que acontece diretamente?",
    ["A difusão de gases entre o ar e o sangue fica prejudicada.","O ar pode continuar passando por parte das vias aéreas."],
    ["O líquido melhora a passagem de oxigênio.","A hematose ocorre principalmente na traqueia."],
    "Nos alvéolos, ar e sangue ficam separados por uma barreira delgada. Acúmulo de líquido dificulta essa troca."],
  ["ciencias-4","Distinguir funções somática e autônoma","Alguém retira a mão de uma superfície quente e percebe o coração acelerado. Identifique as funções.",
    ["A retirada da mão usa músculos esqueléticos.","O aumento da frequência cardíaca envolve regulação autônoma."],
    ["O movimento da mão depende do músculo cardíaco.","O reflexo exige planejamento consciente de cada contração."],
    "A retirada pode ocorrer por reflexo somático. A frequência cardíaca é regulada involuntariamente."],
  ["ciencias-5","Relacionar drenagem linfática e edema","Vasos linfáticos deixam de drenar uma parte do braço. Quais efeitos são coerentes?",
    ["O líquido intersticial pode se acumular.","A região pode inchar."],
    ["O líquido entre as células desaparece imediatamente.","O tecido deixa de receber nutrientes pela digestão."],
    "A drenagem linfática retira parte do líquido intersticial e o devolve ao sangue. Se falha, pode surgir edema."],
  ["ciencias-6","Relacionar ADH e conservação de água","O organismo aumenta a ação do ADH. O que se espera?",
    ["Mais água é reabsorvida pelos rins.","A urina tende a sair em menor volume e mais concentrada."],
    ["Mais água é eliminada na urina.","O ADH favorece a diluição da urina nesse cenário."],
    "O ADH favorece a reabsorção de água. Em consequência, sobra menos água na urina."],
  ["ciencias-7","Diferenciar emulsificação e digestão enzimática","Como bile e lipase atuam na digestão de gorduras?",
    ["A bile emulsifica a gordura.","A lipase age sobre uma superfície de gordura ampliada pela emulsificação."],
    ["A bile é uma enzima que quebra a gordura.","A lipase produz a bile no estômago."],
    "A bile dispersa a gordura em gotículas. A lipase atua na digestão química das moléculas de gordura."],
  ["ciencias-8","Relacionar visão e equilíbrio aos sensores","Uma pessoa entra em uma sala escura depois de girar. Escolha as estruturas que respondem a esses estímulos.",
    ["Os bastonetes respondem à baixa luminosidade.","Os canais semicirculares detectam rotação da cabeça."],
    ["A cóclea detecta a baixa luminosidade.","Os cones detectam a rotação da cabeça."],
    "Os bastonetes da retina são sensíveis à pouca luz. Os canais semicirculares integram o sistema vestibular."],
  ["ciencias-9","Explicar o papel da insulina","No diabetes tipo 1, células beta são destruídas pelo sistema imune. Quais afirmações são corretas?",
    ["A produção de insulina diminui.","A insulina ajuda a reduzir a glicose no sangue."],
    ["As células beta produzem bile.","A insulina aumenta a glicemia ao bloquear a entrada de glicose em tecidos."],
    "As células beta produzem insulina, hormônio que favorece a entrada de glicose em certos tecidos e seu armazenamento."],
  ["ciencias-10","Integrar sistemas em uma atividade cotidiana","Após almoçar, uma estudante ouve o sinal e sobe correndo. Quais relações entre sistemas estão corretas?",
    ["O sistema nervoso coordena o movimento a partir de sinais sensoriais.","O cardiovascular transporta nutrientes e oxigênio aos músculos.","O urinário contribui para o equilíbrio de água e sais."],
    ["O digestório coordena a contração das pernas.","O linfático realiza a troca de oxigênio nos alvéolos."],
    "O caso reúne resposta ao som, coordenação de movimento, transporte de substâncias e regulação do meio interno."],
  ["processos-1","Diferenciar acesso a alimentos de fraude","Uma escola não garante refeições o mês todo. Um fornecedor vende um alimento trocando seu rótulo para lucrar. Como classificar os casos?",
    ["A falta de acesso contínuo é problema de segurança alimentar.","A substituição enganosa com objetivo econômico caracteriza fraude de alimentos."],
    ["Os dois casos são necessariamente contaminação microbiológica.","O acesso alimentar é garantido desde que a refeição seja higienizada."],
    "Segurança alimentar inclui acesso adequado e contínuo. Trocar deliberadamente a identidade do produto para obter lucro caracteriza fraude."],
  ["processos-2","Propor ações para melhorar o rendimento","A desossa bovina passou a gerar mais recortes descartados. O que ajuda a medir e melhorar o aproveitamento?",
    ["Pesar entradas e saídas úteis em lotes comparáveis.","Padronizar o refile e a separação dos recortes.","Treinar a equipe e acompanhar a qualidade da saída."],
    ["Medir apenas o peso total de entrada.","Comparar lotes muito diferentes sem controlar as condições."],
    "Para a mesma entrada, mais descarte tende a reduzir o aproveitamento. Compare entradas e saídas úteis em condições semelhantes."],
];
for (const [tema, objetivo, pergunta, corretas, distratores, explicação] of applications) {
  add(tema, objetivo, 3, [multiple(pergunta, corretas, distratores, explicação)], "multiple");
}

// New questions are contributed per theme. Existing assessment prompts remain reserved.
export const additionalQuestions = bank;
