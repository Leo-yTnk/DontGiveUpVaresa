# Don’t give up Varesa! · 1.10.3

Every challenge is another step toward victory.

Diário de recuperação escolar em português brasileiro. A primeira visita abre uma demonstração fictícia. O projeto é independente. Varesa é uma personagem de Genshin Impact, da HoYoverse. O fundo do diário usa a imagem do Collective of Plenty fornecida para o projeto.

## Começar

Sirva a raiz com `python3 -m http.server 8000` e abra http://localhost:8000. Não abra o HTML diretamente pelo gerenciador de arquivos. Não há instalação de dependências para executar a aplicação. Em HTTPS, a primeira visita com conexão prepara o acesso offline. No iPhone, use Compartilhar → Adicionar à Tela de Início.

1. Em **Mais → Configurações → Importar perfil acadêmico**, escolha seu JSON particular. A importação substitui o diário após confirmação.
2. Em **Estudar → Professores**, cadastre o contato e prepare uma mensagem. Registre datas confirmadas e conteúdos em **Disciplinas**.
3. Em **Planejar → Roteiro**, ajuste os minutos disponíveis para cada dia da semana e adicione uma recomendação ao calendário.
4. Em **Estudar → Prática**, crie ou importe questões. Responda antes de consultar a resolução. Flashcards e discursivas usam autocorreção explícita. Exercícios numéricos aceitam vírgula ou ponto.
5. Registre a nota de recuperação na ficha da disciplina. O simulador mantém projeções separadas.

## Arquivos e personalização

- `data/demo.json` e `data/modelo.json` usam dados fictícios. O tipo `profile` tem versão 1, nome de exibição e uma lista de disciplinas com IDs únicos. Notas ausentes são null. A média oficial tem precedência sobre os semestres.
- `data/questoes.json` é um exemplo importável. O sid deve corresponder a uma disciplina do perfil. Na múltipla escolha, escreva uma alternativa por linha e use o texto da alternativa correta no gabarito.
- O backup de tipo `backup` reúne disciplinas, contatos, missões, sessões, calendário e histórico. A cor de destaque do diário é uma preferência do navegador. Backups podem conter dados pessoais. Guarde-os fora do repositório.
- Para um retrato privado, use **Configurações → Imagem da companheira**. A opção **Restaurar Varesa** volta à ilustração padrão em `assets/varesa.webp`.
- A interface usa HTML, CSS e módulos ES. `js/core.mjs` concentra os cálculos e a priorização, `js/validate.mjs` valida os arquivos, `js/store.mjs` cuida do IndexedDB e `js/forms.mjs` dos campos acessíveis.
- A encadernação usa `assets/livro-varesa.svg` em todas as telas. No desktop, o livro mantém a proporção original do SVG, com rolagem interna para o conteúdo. Em telas compactas, as duas extremidades preservam suas proporções e a faixa entre os fechos acompanha a altura do conteúdo.

- Os marcadores de navegação na margem esquerda do livro usam [Font Awesome Free 6.7.2](https://fontawesome.com/) de Fonticons, Inc. Os ícones seguem a licença CC BY 4.0. Consulte [LICENSE-Font-Awesome.txt](assets/icons/LICENSE-Font-Awesome.txt).

- As fontes Alegreya e Inter são servidas localmente. Consulte as licenças [Alegreya](assets/fonts/OFL-Alegreya.txt) e [Inter](assets/fonts/OFL-Inter.txt).

## Design system

- `assets/css/tokens.css` define fontes, escala tipográfica, paletas, espaçamentos, raios e estados. Os temas alteram os tokens de destaque.
- `assets/css/components.css` aplica esses tokens na navegação, em botões, campos, superfícies, listas, indicadores e diálogos. `style.css` define o livro, a distribuição do conteúdo e as composições específicas de cada página.
- `js/ui.mjs` renderiza cabeçalhos, painéis, linhas, ações, métricas e barras de progresso. Passe textos simples nos rótulos. Use HTML produzido pelos componentes nos espaços de conteúdo. `js/forms.mjs` continua responsável por renderizar campos a partir dos esquemas.
- Para uma ação dentro de um painel, combine `panel("Preparação", row("Prova", data, btn("event", "Editar", id)))`. Use `.surface` em seções com fundo de papel e `.button--secondary` para ações secundárias.

## Expedições e conquistas

O início mostra três objetivos diários. Concluir dois deles rende 60 EXP uma vez por dia. O bônus usa o histórico já salvo e acompanha a mesma data local do restante do diário. Os ranks avançam a cada 300 EXP. Conquistas mostra títulos, a sequência de dias com expedição concluída, medalhas e recompensas de aparência.

## Cálculos e planejamento

A média anual calculada é (S1 + 2 × S2) ÷ 3. Uma média oficial preenchida prevalece. MA ≥ 7 aprova diretamente. Após recuperação, a média final é (MA + RF) ÷ 2 e o critério é MF ≥ 6. A meta mínima exibida é 12 − MA. A regra configurada é aplicada na etapa de cálculo de cada média. Confirme o tratamento dos centésimos com a escola. Uma meta acima de 10 é inalcançável na escala usada.

A simulação de atividades admite pesos ajustáveis. A divisão inicial de N1 e N2 em partes iguais é uma hipótese. Cenários pessimista e otimista deslocam a nota esperada em um ponto, respeitando os limites da escala. O planejador ordena matérias por proximidade da prova, nota necessária, dificuldade percebida, tentativas recentes, domínio declarado e revisões devidas. As recomendações consomem até 25 minutos por bloco. Erros voltam no dia seguinte. Acertos ampliam o intervalo até 45 dias.

## Publicar no GitHub Pages

Em Settings → Pages → Build and deployment, selecione **GitHub Actions**. O workflow em `.github/workflows/pages.yml` testa as fórmulas e publica apenas os arquivos estáticos da aplicação. Um push em main inicia a publicação. Também é possível abrir Actions → Publicar diário → Run workflow. Para hospedagem pela raiz da branch main, os arquivos estáticos já estão na raiz. Todos os caminhos são relativos. Ao alterar arquivos públicos, altere a revisão do cache em sw.js.

## Testes e limites

Execute `node --test tests/core.test.mjs` com Node 22 ou mais recente. O diário funciona em uma origem por dispositivo e navegador. Não há sincronização de abas concorrentes, nuvem, envio automático de mensagens ou correção semântica de discursivas. Use uma aba por vez. Limpar os dados do navegador remove os registros. Exporte um backup antes de trocar de aparelho. O temporizador usa o relógio do dispositivo e retoma a atualização ao voltar ao aplicativo. Eventos ICS são exportados como dias inteiros. O modo offline exige que a primeira instalação do cache tenha terminado. Instalação e retenção de dados dependem do navegador e do espaço livre disponível.
