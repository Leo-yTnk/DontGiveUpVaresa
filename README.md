# Don’t Give Up, Varesa! · 5.2.2

Diário de recuperação do 8º ano, com estudos para as provas de 2026.

- **Jornada** indica revisões vencidas, o próximo estudo e a prova mais próxima. O plano oferece 15, 30, 45 ou 60 minutos.
- **Missões** organiza os conteúdos por matéria. Missões novas começam pelo diagnóstico e passam por leitura, prática com dicas, consolidação em um caso diferente e avaliação objetiva e discursiva.
- **Cronograma** reúne as provas e a grade escolar completa. As metas usam a fórmula **12 − média anual**.
- **Progresso** mostra conclusão de missões, resultados de prática, evidência de aprendizagem, histórico de testes, boletim e acesso à cozinha.

A priorização considera provas próximas, nota mínima, tópicos pendentes, erros, revisões vencidas e pesos conhecidos no edital. [Regras pedagógicas e estrutura do banco](docs/aprendizagem.md) · [Changelog](CHANGELOG.md).

## Dados no dispositivo

O banco IndexedDB usa o nome `varesa-expedicao` e as chaves históricas `profile` e `learning-v1`. Respostas, atos e recompensas são gravados no navegador. O controle de revisão rejeita gravações feitas a partir de uma versão desatualizada do diário em outra aba.

Em **Progresso → Dados neste dispositivo**, é possível exportar e restaurar um backup privado. A importação aceita os formatos anteriores de perfil e banco de questões. Backups antigos podem conter dados pessoais. As rotas numéricas e os links para livros, sessões e recuperação continuam acessíveis.

## Executar e publicar

Execute `python3 -m http.server 8000` na raiz e acesse http://localhost:8000. Rode `node --test tests/*.test.mjs` com Node 22 ou mais recente. O GitHub Actions publica no GitHub Pages após alterações em `main`. Após a primeira visita com conexão, a interface e o conteúdo ficam disponíveis offline. As texturas do livro também são armazenadas para leitura offline. Os arquivos escolares são carregados sob demanda.

A encadernação original é HTML e CSS em `js/book-art.mjs`. A moldura preserva a escala dos adornos e se alonga por uma faixa sem ornamentos para preencher a altura disponível. Cada tema ocupa uma página HTML de uma coluna, com rolagem dentro do livro. As rotas atualizam o conteúdo no mesmo documento, com animação de elementos compartilhados. A preferência do sistema por movimento reduzido é respeitada.

Varesa é uma personagem de Genshin Impact, da HoYoverse. Este é um projeto de fã independente. As licenças dos [ícones](assets/icons/LICENSE-Font-Awesome.txt), da [DM Serif Display](assets/fonts/OFL-DM-Serif-Display.txt) e da [Inter](assets/fonts/OFL-Inter.txt) acompanham o repositório.

