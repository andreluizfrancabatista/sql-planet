/*
 * SQL Planet - textos da interface (pt-BR).
 * Para adicionar outro idioma no futuro, crie content/<idioma>/ui.js,
 * seed.js e missions.js com as mesmas chaves.
 */
window.SQLPlanetContent = window.SQLPlanetContent || {};
window.SQLPlanetContent['pt-BR'] = window.SQLPlanetContent['pt-BR'] || {};

window.SQLPlanetContent['pt-BR'].ui = {
  htmlLang: 'pt-BR',
  title: 'SQL Planet',
  tagline: 'Um jogo para aprender SQL',
  loading: 'Ligando os sistemas da nave...',
  loadError: 'Não foi possível carregar o banco de dados do jogo. Recarregue a página.',

  startIntro: 'A sua nave caiu num planeta distante. Para voltar para casa, você vai precisar ' +
    'conversar com os habitantes, negociar, investigar e resgatar alguém... tudo por meio de comandos SQL ' +
    'no banco de dados do planeta. Ao longo das 41 missões (em geral, de uma a duas horas), você vai praticar ' +
    'SELECT, INSERT, UPDATE, DELETE, funções de agregação, agrupamentos e junções.',
  nameLabel: 'Como você se chama?',
  namePlaceholder: 'Seu nome (até 20 letras)',
  nameHelp: 'Seu nome será cadastrado no banco do planeta durante o jogo.',
  nameInvalid: 'Digite um nome com pelo menos 2 letras.',
  nameTaken: 'Esse nome já pertence a um habitante do planeta. Escolha outro.',
  start: 'Começar a missão',
  resume: 'Continuar de onde parei',
  restartFromStart: 'Começar do zero',
  savedProgress: 'Encontramos um jogo salvo neste navegador:',

  chapter: 'Capítulo',
  mission: 'Missão',
  of: 'de',
  task: 'Sua tarefa',
  concept: 'Conceito novo',
  terminal: 'Terminal SQL',
  run: 'Executar',
  runShortcut: 'Ctrl+Enter',
  clear: 'Limpar',
  placeholder: 'Digite um comando SQL aqui...',
  result: 'Resultado',
  noRows: 'A consulta não retornou nenhuma linha.',
  rowsAffected: (n) => n === 1 ? '1 linha afetada.' : `${n} linhas afetadas.`,
  rowsCount: (n) => n === 1 ? '1 linha' : `${n} linhas`,
  continue: 'Continuar',
  hint: 'Dica',
  showSolution: 'Ver solução',
  solutionLocked: (n) => `A solução fica disponível após ${n} tentativa(s) sem sucesso.`,
  solutionLabel: 'Uma solução possível:',
  useSolution: 'Copiar para o terminal',

  schema: 'Banco de dados',
  schemaHelp: 'Clique no nome de uma tabela ou coluna para inseri-lo no terminal.',
  notebook: 'Caderno de bordo',
  notebookEmpty: 'Os conceitos que você aprender aparecem aqui.',
  menu: 'Menu',
  sandbox: 'Modo livre',
  sandboxOn: 'Modo livre ativado: os comandos rodam numa cópia do banco e não contam para as missões. ' +
    'Ao sair, as alterações feitas aqui são descartadas.',
  sandboxExit: 'Voltar ao jogo',
  replayIntro: 'Rever a fala atual',
  restart: 'Reiniciar o jogo',
  restartConfirm: 'Tem certeza? Todo o progresso será apagado.',
  yes: 'Sim, reiniciar',
  no: 'Cancelar',
  close: 'Fechar',

  // feedback
  ok: 'Missão cumprida!',
  empty: 'Digite um comando SQL antes de executar.',
  multiple: 'Execute um comando por vez (há mais de um comando separado por ponto e vírgula).',
  forbidden: 'Neste jogo as tabelas já existem: comandos como CREATE, DROP e ALTER (DDL) não são usados. ' +
    'Use SELECT, INSERT, UPDATE ou DELETE.',
  notAllowed: 'Comando não permitido no jogo. Use SELECT, INSERT, UPDATE ou DELETE.',
  sqlError: 'O banco de dados recusou o comando:',
  expectSelectGotModify: 'Esta missão pede uma consulta (SELECT). O seu comando alteraria o banco, então a alteração foi desfeita.',
  expectModifyGotSelect: (verb) => `Consulta executada. Para cumprir a missão, use um comando ${verb}.`,
  wrongVerb: (got, verb) => `Esta missão pede um comando ${verb}, não ${got}. A alteração foi desfeita.`,
  colsMismatch: (got, exp) => `O seu resultado tem ${got} coluna(s), mas a missão pede ${exp}. Confira quais colunas a tarefa pede.`,
  rowsMismatch: (got, exp) => `O seu resultado tem ${got} linha(s), mas a missão espera ${exp}. Confira as condições do WHERE.`,
  valuesMismatch: 'A quantidade de linhas e colunas está certa, mas os valores não batem com o que a missão pede.',
  orderMismatch: 'Os dados estão certos, mas a ordem não. Confira o ORDER BY.',
  modifyMismatch: (tables) => `O banco não ficou como a missão pede (tabela ${tables} diferente do esperado). ` +
    'A alteração foi desfeita para que você tente de novo.',
  noRowsChanged: 'Nenhuma linha foi alterada. Confira a condição do WHERE e os valores (textos sem acento, entre aspas simples).',
  customMismatch: 'O comando foi aceito pelo banco, mas não cumpriu exatamente a tarefa. A alteração foi desfeita para que você tente de novo.',
  sandboxDone: 'Comando executado no modo livre.',

  // final
  endTime: 'Tempo de jogo',
  endAttempts: 'Comandos executados',
  playAgain: 'Jogar de novo',

  // traduções de mensagens comuns do SQLite
  sqliteErrors: [
    [/no such table: (\S+)/i, 'a tabela "$1" não existe.'],
    [/no such column: (\S+)/i, 'a coluna "$1" não existe. Confira o nome e a tabela.'],
    [/near "([^"]*)": syntax error/i, 'erro de sintaxe perto de "$1".'],
    [/incomplete input/i, 'o comando está incompleto.'],
    [/ambiguous column name: (\S+)/i, 'a coluna "$1" existe em mais de uma tabela. Escreva tabela.coluna.'],
    [/UNIQUE constraint failed: (\S+)/i, 'já existe uma linha com esse valor em "$1".'],
    [/NOT NULL constraint failed: (\S+)/i, 'a coluna "$1" não pode ficar vazia.'],
    [/(\d+) values for (\d+) columns/i, 'há $1 valores para $2 colunas.'],
    [/table (\S+) has (\d+) columns but (\d+) values were supplied/i, 'a tabela $1 tem $2 colunas, mas foram informados $3 valores.'],
    [/misuse of aggregate/i, 'uso indevido de função de agregação (talvez ela devesse estar no HAVING, e não no WHERE).'],
    [/unrecognized token: "([^"]*)"/i, 'símbolo não reconhecido: $1 (verifique as aspas).']
  ]
};
