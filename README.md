# Don’t Give Up, Varesa! · 2.0.0

Diário de recuperação do 8º ano. A primeira visita abre os estudos da recuperação de 2026.

- **Hoje** apresenta a próxima prova, uma sessão recomendada ou em andamento e um plano de estudos para o dia.
- **Estudar** reúne tópicos, explicações, prática, minissimulado, revisão de erros e materiais por matéria.
- **Recuperações** reúne o boletim sem identificação, o cronograma, a preparação e os resultados de simulados.

Os cinco guias anteriores são acompanhados de exercícios autorais identificáveis em `data/pratica-2026.mjs`. Eles são práticas do diário. A grade e o boletim têm fontes próprias e ficam em `data/recuperacao-2026.mjs`. A nota mínima é **12 − média anual**. Os simulados e as estimativas de preparação ficam separados das notas da escola.

## Recomendação e preparação

As provas seguem o fuso de São Paulo. A priorização considera provas próximas, nota mínima, tópicos pendentes, erros, revisões vencidas e conteúdos com peso conhecido no edital. O plano usa até três blocos curtos e alterna matérias quando há opções. O intervalo de revisão aumenta após acertos espaçados e diminui após erros. A indicação de preparação requer evidência por tópico em mais de um dia. Leitura, duração estimada e autocorreção ficam fora desse cálculo.

Nem toda matéria tem material disponível. As datas e os horários dessas matérias continuam no cronograma.

## Dados locais e atualização

A aplicação mantém o banco IndexedDB `varesa-expedicao` e a chave histórica `profile`. As sessões novas usam a chave `learning-v1`. Rascunhos, etapa, respostas, rolagem e tentativas são gravados localmente. O histórico anterior fica disponível para o cálculo quando é possível associá-lo às questões legadas. As antigas missões, contatos e outros dados do perfil podem ser recuperados no backup privado. O aplicativo recusa gravações com versões antigas da mesma sessão entre abas.

Em **Recuperações → Dados neste dispositivo**, é possível exportar o diário e restaurar um backup. A importação também aceita perfis e bancos de questões do formato anterior. Evite compartilhar esses arquivos, pois perfis antigos podem conter dados pessoais. As rotas numéricas anteriores redirecionam para as áreas correspondentes.

## Executar e publicar

Execute `python3 -m http.server 8000` na raiz e acesse http://localhost:8000. Rode `node --test tests/*.test.mjs` com Node 22 ou mais recente. O GitHub Actions publica no GitHub Pages após alterações em `main`. A primeira visita com conexão prepara o cache offline dos guias e da interface. Os arquivos escolares são carregados sob demanda.

A encadernação usa o mesmo HTML em todas as larguras e `assets/livro-varesa.svg`. Os tokens de movimento ficam em `assets/css/tokens.css`. Nos navegadores compatíveis, a View Transition API anima a posição do elemento compartilhado. As transições são instantâneas com movimento reduzido.

Varesa é uma personagem de Genshin Impact, da HoYoverse. Este é um projeto de fã independente. Os ícones são do [Font Awesome Free 6.7.2](https://fontawesome.com/). As licenças dos [ícones](assets/icons/LICENSE-Font-Awesome.txt), da [Alegreya](assets/fonts/OFL-Alegreya.txt) e da [Inter](assets/fonts/OFL-Inter.txt) acompanham o repositório.
