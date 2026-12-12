/*
 * SQL Planet - roteiro das missões (pt-BR).
 *
 * Campos de cada missão:
 *   id        identificador estável (usado no progresso salvo e em futuros relatórios)
 *   chapter   índice do capítulo em `chapters`
 *   scene     cenário: queda | vale | dunas | cratera | nave | decolagem
 *   speaker   quem fala (chave de `characters`)
 *   story     fala/narração (HTML simples)
 *   task      o que o jogador deve fazer
 *   concept   explicação curta do conceito novo (opcional, HTML)
 *   hint      dica
 *   solution  uma solução possível (liberada após algumas tentativas)
 *   type      'select'  -> o resultado da consulta é comparado ao de `expected`
 *             'modify'  -> o banco inteiro, após o comando, é comparado ao banco
 *                          que resultaria de `expected`
 *             'custom'  -> `check` (SQL que devolve 1 ou 0) decide
 *   verb      comando exigido em missões de modificação (INSERT, UPDATE, DELETE)
 *   require   lista de { re, msg }: expressões que precisam aparecer no comando
 *   orderBy   { col, dir } para missões em que a ordem do resultado importa
 *   success   fala exibida quando a missão é concluída
 *
 * Marcadores substituídos em tempo de execução:
 *   {{nome}} nome do jogador      {{pid}} id do jogador na tabela habitante
 */
window.SQLPlanetContent = window.SQLPlanetContent || {};
window.SQLPlanetContent['pt-BR'] = window.SQLPlanetContent['pt-BR'] || {};

window.SQLPlanetContent['pt-BR'].characters = {
  aria:     { name: 'ARIA',          role: 'computador de bordo', species: 'ia' },
  narrador: { name: 'Narrador',      role: '',                    species: null },
  tobias:   { name: 'Tobias Ferraz', role: 'engenheiro',          species: 'humano' },
  oskar:    { name: 'Oskar Venn',    role: 'xerife',              species: 'humano' },
  bip:      { name: 'Bip-42',        role: 'comerciante',         species: 'robo' },
  nix:      { name: 'Nix Altair',    role: 'comerciante',         species: 'humano' },
  aurora:   { name: 'Aurora Nunes',  role: 'governante',          species: 'humano' },
  mira:     { name: 'Mira Solano',   role: 'piloto',              species: 'humano' }
};

window.SQLPlanetContent['pt-BR'].chapters = [
  { title: 'A queda',            subtitle: 'Consultas com SELECT e WHERE' },
  { title: 'Vale Cristal',       subtitle: 'IS NULL, INSERT e UPDATE' },
  { title: 'Negócios',           subtitle: 'OR, IN, LIKE, ORDER BY e LIMIT' },
  { title: 'O relatório',        subtitle: 'Funções de agregação, GROUP BY e HAVING' },
  { title: 'Peças e pilotos',    subtitle: 'Junções com JOIN' },
  { title: 'O resgate',          subtitle: 'DELETE e UPDATE de várias colunas' },
  { title: 'Decolagem',          subtitle: 'Juntando tudo' }
];

window.SQLPlanetContent['pt-BR'].missions = [
  /* ===================== CAPÍTULO 1: A QUEDA ===================== */
  {
    id: 'm01', chapter: 0, scene: 'queda', speaker: 'aria',
    story: 'Alerta! Alerta! A sua nave, a <b>Andorinha</b>, caiu no planeta <b>Kalyx</b>. ' +
      'O casco rachou, mas o computador de bordo sobreviveu e se conectou ao banco de dados do planeta. ' +
      'Ele tem três tabelas: <code>colonia</code>, <code>habitante</code> e <code>item</code> (veja o painel do banco de dados). ' +
      'Vamos descobrir onde estamos.',
    task: 'Consulte <b>todas as colunas</b> e <b>todas as linhas</b> da tabela <code>colonia</code>.',
    concept: '<code>SELECT * FROM tabela</code> mostra todo o conteúdo de uma tabela. ' +
      'O asterisco (<code>*</code>) significa “todas as colunas”. ' +
      'Digite o comando no terminal e pressione <b>Executar</b> (ou Ctrl+Enter).',
    hint: 'Troque “tabela” pelo nome da tabela de colônias.',
    solution: 'SELECT * FROM colonia',
    type: 'select', expected: 'SELECT * FROM colonia',
    success: 'Três colônias. Vale Cristal é a mais próxima do local da queda.'
  },
  {
    id: 'm02', chapter: 0, scene: 'queda', speaker: 'aria',
    story: 'Kalyx tem três colônias. Agora preciso saber quem vive aqui.',
    task: 'Consulte todos os registros da tabela <code>habitante</code>.',
    hint: 'É o mesmo comando da missão anterior, com outra tabela.',
    solution: 'SELECT * FROM habitante',
    type: 'select', expected: 'SELECT * FROM habitante',
    success: 'Humanos, zorgonianos, robôs e até drones. Que planeta movimentado.'
  },
  {
    id: 'm03', chapter: 0, scene: 'queda', speaker: 'aria',
    story: 'Informação demais para a minha tela rachada.',
    task: 'Mostre apenas as colunas <code>nome</code> e <code>profissao</code> de todos os habitantes.',
    concept: 'Em vez do <code>*</code>, liste as colunas desejadas separadas por vírgula: ' +
      '<code>SELECT coluna1, coluna2 FROM tabela</code>.',
    hint: 'SELECT nome, ... FROM habitante',
    solution: 'SELECT nome, profissao FROM habitante',
    type: 'select', expected: 'SELECT nome, profissao FROM habitante',
    success: 'Bem mais legível.'
  },
  {
    id: 'm04', chapter: 0, scene: 'queda', speaker: 'aria',
    story: 'Várias profissões se repetem. Quero uma lista limpa, sem repetições.',
    task: 'Liste as profissões que existem no planeta, <b>sem repetir</b> nenhuma.',
    concept: '<code>SELECT DISTINCT coluna FROM tabela</code> elimina as linhas repetidas do resultado.',
    hint: 'Use DISTINCT antes do nome da coluna profissao.',
    solution: 'SELECT DISTINCT profissao FROM habitante',
    type: 'select', expected: 'SELECT DISTINCT profissao FROM habitante',
    require: [{ re: '\\bdistinct\\b', msg: 'Use DISTINCT para eliminar as repetições.' }],
    success: 'Há engenheiros no planeta. É exatamente do que precisamos.'
  },
  {
    id: 'm05', chapter: 0, scene: 'queda', speaker: 'aria',
    story: 'O suporte de vida do seu traje está falhando e o propulsor da nave está destruído. ' +
      'Você precisa de um <b>engenheiro</b>.',
    task: 'Liste todos os dados dos habitantes cuja profissão é <code>\'engenheiro\'</code>.',
    concept: '<code>WHERE</code> filtra as linhas: <code>SELECT * FROM tabela WHERE coluna = \'valor\'</code>. ' +
      'Textos ficam entre aspas simples. Os valores do banco não têm acentos.',
    hint: "SELECT * FROM habitante WHERE profissao = '...'",
    solution: "SELECT * FROM habitante WHERE profissao = 'engenheiro'",
    type: 'select', expected: "SELECT * FROM habitante WHERE profissao = 'engenheiro'",
    success: 'Três engenheiros. Mas um deles tem status hostil...'
  },
  {
    id: 'm06', chapter: 0, scene: 'queda', speaker: 'aria',
    story: 'Rok Tarn é hostil. Melhor não bater na porta dele.',
    task: 'Liste os engenheiros que também têm status <code>\'amigavel\'</code>.',
    concept: '<code>AND</code> exige que as duas condições sejam verdadeiras: ' +
      '<code>WHERE condicao1 AND condicao2</code>.',
    hint: "Junte as duas condições: profissao = 'engenheiro' AND status = '...'",
    solution: "SELECT * FROM habitante WHERE profissao = 'engenheiro' AND status = 'amigavel'",
    type: 'select', expected: "SELECT * FROM habitante WHERE profissao = 'engenheiro' AND status = 'amigavel'",
    success: 'Tobias Ferraz vive no Vale Cristal (colonia_id 1), a poucos quilômetros daqui. Hora de caminhar.'
  },

  /* ===================== CAPÍTULO 2: VALE CRISTAL ===================== */
  {
    id: 'm07', chapter: 1, scene: 'vale', speaker: 'tobias',
    story: 'Uma nave caída? Eu até consigo consertar o seu propulsor... mas uma tempestade de areia ' +
      'espalhou as minhas ferramentas pelo vale. Veja se há <b>itens sem dono</b> por aí.',
    task: 'Liste os itens que <b>não têm</b> proprietário.',
    concept: 'Um campo vazio no banco vale <code>NULL</code>. Para testá-lo use <code>IS NULL</code> ' +
      '(e não <code>= NULL</code>, que nunca é verdadeiro).',
    hint: 'SELECT * FROM item WHERE proprietario_id IS ...',
    solution: 'SELECT * FROM item WHERE proprietario_id IS NULL',
    type: 'select', expected: 'SELECT * FROM item WHERE proprietario_id IS NULL',
    success: 'A chave de plasma é minha! Pode pegá-la... quer dizer, espere aí, o xerife está vindo.'
  },
  {
    id: 'm08', chapter: 1, scene: 'vale', speaker: 'oskar',
    story: 'Alto lá, forasteiro! Aqui ninguém pega nada sem estar registrado no banco de dados do planeta.',
    task: 'Cadastre-se na tabela <code>habitante</code> com nome <code>\'{{nome}}\'</code>, ' +
      '<code>colonia_id</code> 1, <code>especie</code> <code>\'humano\'</code>, ' +
      '<code>profissao</code> <code>\'astronauta\'</code>, <code>creditos</code> 0 e ' +
      '<code>status</code> <code>\'amigavel\'</code>. Não informe o <code>id</code>: ele é gerado automaticamente.',
    concept: '<code>INSERT INTO tabela (col1, col2, ...) VALUES (valor1, valor2, ...)</code> cria uma linha nova. ' +
      'Os valores seguem a mesma ordem das colunas listadas. Números vão sem aspas; textos, com aspas simples.',
    hint: "INSERT INTO habitante (nome, colonia_id, especie, profissao, creditos, status) VALUES ('{{nome}}', 1, ...)",
    solution: "INSERT INTO habitante (nome, colonia_id, especie, profissao, creditos, status) VALUES ('{{nome}}', 1, 'humano', 'astronauta', 0, 'amigavel')",
    type: 'custom', verb: 'INSERT',
    check: "SELECT (SELECT COUNT(*) FROM habitante) = 20 AND " +
      "(SELECT COUNT(*) FROM habitante WHERE profissao = 'astronauta' AND colonia_id = 1 AND especie = 'humano' " +
      "AND creditos = 0 AND status = 'amigavel' AND length(trim(nome)) > 0) = 1",
    success: 'Muito bem. Bem-vindo a Kalyx, {{nome}}.'
  },
  {
    id: 'm09', chapter: 1, scene: 'vale', speaker: 'oskar',
    story: 'Todo habitante tem um número de identificação. Você vai precisar do seu.',
    task: 'Descubra o seu <code>id</code>: consulte apenas a coluna <code>id</code> do habitante com o seu nome.',
    hint: "SELECT id FROM habitante WHERE nome = '...'",
    solution: "SELECT id FROM habitante WHERE nome = '{{nome}}'",
    type: 'select', expected: "SELECT id FROM habitante WHERE profissao = 'astronauta'",
    success: 'Seu id é {{pid}}. Guarde esse número. Agora sim, pode pegar as coisas.'
  },
  {
    id: 'm10', chapter: 1, scene: 'vale', speaker: 'tobias',
    story: 'Primeiro a minha ferramenta preferida: a chave de plasma.',
    task: 'Atualize a tabela <code>item</code> para que <b>você</b> (id {{pid}}) seja o proprietário do item <code>\'chave de plasma\'</code>.',
    concept: '<code>UPDATE tabela SET coluna = valor WHERE condicao</code> altera linhas existentes. ' +
      '<b>Cuidado:</b> sem o <code>WHERE</code>, todas as linhas da tabela são alteradas!',
    hint: "UPDATE item SET proprietario_id = {{pid}} WHERE nome = '...'",
    solution: "UPDATE item SET proprietario_id = {{pid}} WHERE nome = 'chave de plasma'",
    type: 'modify', verb: 'UPDATE',
    expected: "UPDATE item SET proprietario_id = {{pid}} WHERE nome = 'chave de plasma'",
    success: 'Isso! Agora, recolha o resto.'
  },
  {
    id: 'm11', chapter: 1, scene: 'vale', speaker: 'tobias',
    story: 'Ainda há outras coisas espalhadas pelo vale. Pode ficar com todas.',
    task: 'Com um único comando, torne-se proprietário de <b>todos</b> os itens que ainda estão sem dono.',
    hint: 'O WHERE pode usar a mesma condição da missão em que você procurou itens sem dono.',
    solution: 'UPDATE item SET proprietario_id = {{pid}} WHERE proprietario_id IS NULL',
    type: 'modify', verb: 'UPDATE',
    expected: 'UPDATE item SET proprietario_id = {{pid}} WHERE proprietario_id IS NULL',
    success: 'A mochila ficou pesada.'
  },
  {
    id: 'm12', chapter: 1, scene: 'vale', speaker: 'tobias',
    story: 'Vamos ver o que você juntou.',
    task: 'Liste todos os dados dos itens que pertencem a você.',
    hint: 'Filtre a tabela item pelo seu id na coluna proprietario_id.',
    solution: 'SELECT * FROM item WHERE proprietario_id = {{pid}}',
    type: 'select', expected: 'SELECT * FROM item WHERE proprietario_id = {{pid}}',
    success: 'Um kit de reparo, ótimo! Mas o propulsor precisa de uma fonte de energia: um <b>cristal de energia</b>. ' +
      'E cristais custam caro.'
  },

  /* ===================== CAPÍTULO 3: NEGÓCIOS ===================== */
  {
    id: 'm13', chapter: 2, scene: 'vale', speaker: 'tobias',
    story: 'Você não tem créditos? Então venda alguma coisa. Comerciantes e mineradores compram de tudo, ' +
      'mas só negocie com quem for amigável.',
    task: 'Liste os habitantes <b>amigáveis</b> cuja profissão seja <code>\'comerciante\'</code> <b>ou</b> <code>\'minerador\'</code>.',
    concept: '<code>OR</code> exige que pelo menos uma das condições seja verdadeira. ' +
      'Quando misturar <code>AND</code> e <code>OR</code>, use parênteses: ' +
      '<code>WHERE a = 1 AND (b = 2 OR b = 3)</code>. Sem eles, o <code>AND</code> é avaliado primeiro.',
    hint: "WHERE status = 'amigavel' AND (profissao = '...' OR profissao = '...')",
    solution: "SELECT * FROM habitante WHERE status = 'amigavel' AND (profissao = 'comerciante' OR profissao = 'minerador')",
    type: 'select',
    expected: "SELECT * FROM habitante WHERE status = 'amigavel' AND (profissao = 'comerciante' OR profissao = 'minerador')",
    success: 'Bip-42 mora aqui mesmo no vale. Vamos falar com ele.'
  },
  {
    id: 'm14', chapter: 2, scene: 'vale', speaker: 'bip',
    story: 'BIP! Cliente detectado. Compro dois itens: <code>bussola quantica</code> e <code>lanterna de fotons</code>. ' +
      'Transfira os dois para mim. Meu id é 5. BIP!',
    task: 'Com um único comando, transfira a <code>\'bussola quantica\'</code> e a <code>\'lanterna de fotons\'</code> para o habitante de id 5.',
    concept: '<code>IN</code> testa se um valor está numa lista: <code>WHERE nome IN (\'a\', \'b\')</code> ' +
      'é o mesmo que <code>WHERE nome = \'a\' OR nome = \'b\'</code>.',
    hint: "UPDATE item SET proprietario_id = 5 WHERE nome IN ('...', '...')",
    solution: "UPDATE item SET proprietario_id = 5 WHERE nome IN ('bussola quantica', 'lanterna de fotons')",
    type: 'modify', verb: 'UPDATE',
    expected: "UPDATE item SET proprietario_id = 5 WHERE nome IN ('bussola quantica', 'lanterna de fotons')",
    success: 'Mercadoria recebida. BIP!'
  },
  {
    id: 'm15', chapter: 2, scene: 'vale', speaker: 'bip',
    story: 'Pagamento: 300 créditos. Atualize o seu saldo. BIP!',
    task: 'Some 300 aos seus créditos atuais (não escreva o valor final: use uma conta).',
    concept: 'O <code>SET</code> aceita contas que usam o valor atual da coluna: ' +
      '<code>SET coluna = coluna + 10</code>.',
    hint: 'UPDATE habitante SET creditos = creditos + ... WHERE id = {{pid}}',
    solution: 'UPDATE habitante SET creditos = creditos + 300 WHERE id = {{pid}}',
    type: 'modify', verb: 'UPDATE',
    expected: 'UPDATE habitante SET creditos = creditos + 300 WHERE id = {{pid}}',
    require: [{ re: 'creditos\\s*\\+', msg: 'Use uma conta com o valor atual: creditos = creditos + 300.' }],
    success: '300 créditos na conta. Agora falta achar o cristal.'
  },
  {
    id: 'm16', chapter: 2, scene: 'vale', speaker: 'tobias',
    story: 'O cristal... não lembro o nome exato do item, só sei que tem “cristal” no nome.',
    task: 'Liste todos os dados dos itens cujo nome <b>contém</b> a palavra <code>cristal</code>.',
    concept: '<code>LIKE</code> compara textos com padrões. <code>%</code> substitui qualquer sequência de caracteres: ' +
      '<code>WHERE nome LIKE \'%ab%\'</code> encontra nomes que contêm “ab” em qualquer posição.',
    hint: "WHERE nome LIKE '%...%'",
    solution: "SELECT * FROM item WHERE nome LIKE '%cristal%'",
    type: 'select', expected: "SELECT * FROM item WHERE nome LIKE '%cristal%'",
    success: 'O cristal de energia pertence ao habitante 13, Nix Altair, comerciante das Dunas de Prata. Boa viagem!'
  },
  {
    id: 'm17', chapter: 2, scene: 'dunas', speaker: 'nix',
    story: 'Cristal de energia? Custa <b>450 créditos</b>, nem um a menos. Volte quando tiver o dinheiro.',
    task: 'Você só tem 300. Quem poderia ajudar? Liste <code>nome</code> e <code>creditos</code> de todos os habitantes, ' +
      'do <b>mais rico</b> para o <b>mais pobre</b>.',
    concept: '<code>ORDER BY coluna</code> ordena o resultado em ordem crescente. ' +
      'Acrescente <code>DESC</code> para ordem decrescente: <code>ORDER BY coluna DESC</code>.',
    hint: 'SELECT nome, creditos FROM habitante ORDER BY ...',
    solution: 'SELECT nome, creditos FROM habitante ORDER BY creditos DESC',
    type: 'select', expected: 'SELECT nome, creditos FROM habitante ORDER BY creditos DESC',
    orderBy: { col: 1, dir: 'desc' },
    success: 'Lista longa. Vamos ficar só com o topo.'
  },
  {
    id: 'm18', chapter: 2, scene: 'dunas', speaker: 'aria',
    story: 'Só me interessam os mais ricos.',
    task: 'Repita a consulta anterior, mas mostre apenas os <b>3 primeiros</b>.',
    concept: '<code>LIMIT n</code>, no fim da consulta, limita o resultado às <i>n</i> primeiras linhas.',
    hint: 'Acrescente LIMIT ao final da consulta anterior.',
    solution: 'SELECT nome, creditos FROM habitante ORDER BY creditos DESC LIMIT 3',
    type: 'select', expected: 'SELECT nome, creditos FROM habitante ORDER BY creditos DESC LIMIT 3',
    orderBy: { col: 1, dir: 'desc' },
    require: [{ re: '\\blimit\\b', msg: 'Use LIMIT para ficar só com as primeiras linhas.' }],
    success: 'Vex Draal é o mais rico... e o mais hostil.'
  },
  {
    id: 'm19', chapter: 2, scene: 'dunas', speaker: 'aria',
    story: 'Pedir dinheiro para alguém hostil não parece uma boa ideia.',
    task: 'Liste todos os dados dos habitantes amigáveis com <b>mais de 900</b> créditos.',
    concept: 'Para números, use os operadores <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code>, ' +
      '<code>&lt;=</code>, <code>=</code> e <code>&lt;&gt;</code> (diferente). Números vão sem aspas.',
    hint: "WHERE status = 'amigavel' AND creditos > ...",
    solution: "SELECT * FROM habitante WHERE status = 'amigavel' AND creditos > 900",
    type: 'select', expected: "SELECT * FROM habitante WHERE status = 'amigavel' AND creditos > 900",
    success: 'Aurora Nunes governa o Vale Cristal. Ela pode ajudar. Voltando para o vale!'
  },

  /* ===================== CAPÍTULO 4: O RELATÓRIO ===================== */
  {
    id: 'm20', chapter: 3, scene: 'vale', speaker: 'aurora',
    story: 'Um astronauta pedindo créditos? Faremos um acordo: preciso de um <b>relatório</b> sobre Kalyx ' +
      'e não tenho ninguém que saiba consultar o banco. Faça o relatório e eu pago 150 créditos. ' +
      'Primeira pergunta: quantos habitantes o planeta tem?',
    task: 'Conte quantas linhas existem na tabela <code>habitante</code>.',
    concept: 'Funções de agregação resumem várias linhas num único valor. ' +
      '<code>SELECT COUNT(*) FROM tabela</code> conta as linhas.',
    hint: 'SELECT COUNT(*) FROM ...',
    solution: 'SELECT COUNT(*) FROM habitante',
    type: 'select', expected: 'SELECT COUNT(*) FROM habitante',
    require: [{ re: '\\bcount\\s*\\(', msg: 'Use a função COUNT.' }],
    success: 'Contando com você, claro.'
  },
  {
    id: 'm21', chapter: 3, scene: 'vale', speaker: 'aurora',
    story: 'Quanto dinheiro circula no planeta?',
    task: 'Calcule a <b>soma</b> dos créditos de todos os habitantes.',
    concept: '<code>SUM(coluna)</code> soma os valores de uma coluna numérica.',
    hint: 'SELECT SUM(...) FROM habitante',
    solution: 'SELECT SUM(creditos) FROM habitante',
    type: 'select', expected: 'SELECT SUM(creditos) FROM habitante',
    require: [{ re: '\\bsum\\s*\\(', msg: 'Use a função SUM.' }],
    success: 'Interessante.'
  },
  {
    id: 'm22', chapter: 3, scene: 'vale', speaker: 'aurora',
    story: 'Os humanos estão bem de vida em Kalyx?',
    task: 'Calcule a <b>média</b> de créditos dos habitantes da espécie <code>\'humano\'</code>.',
    concept: '<code>AVG(coluna)</code> calcula a média. Funções de agregação podem ser combinadas com <code>WHERE</code>: ' +
      'o filtro é aplicado antes do cálculo.',
    hint: "SELECT AVG(creditos) FROM habitante WHERE especie = '...'",
    solution: "SELECT AVG(creditos) FROM habitante WHERE especie = 'humano'",
    type: 'select', expected: "SELECT AVG(creditos) FROM habitante WHERE especie = 'humano'",
    require: [{ re: '\\bavg\\s*\\(', msg: 'Use a função AVG.' }],
    success: 'Razoável.'
  },
  {
    id: 'm23', chapter: 3, scene: 'vale', speaker: 'aurora',
    story: 'E a desigualdade? Quero a maior e a menor fortuna.',
    task: 'Numa única consulta, mostre o <b>maior</b> e o <b>menor</b> valor de créditos entre os habitantes (nessa ordem).',
    concept: '<code>MAX(coluna)</code> e <code>MIN(coluna)</code> devolvem o maior e o menor valor. ' +
      'Várias funções podem aparecer no mesmo <code>SELECT</code>, separadas por vírgula.',
    hint: 'SELECT MAX(creditos), MIN(...) FROM habitante',
    solution: 'SELECT MAX(creditos), MIN(creditos) FROM habitante',
    type: 'select', expected: 'SELECT MAX(creditos), MIN(creditos) FROM habitante',
    require: [
      { re: '\\bmax\\s*\\(', msg: 'Use a função MAX.' },
      { re: '\\bmin\\s*\\(', msg: 'Use a função MIN.' }
    ],
    success: 'Uma diferença e tanto.'
  },
  {
    id: 'm24', chapter: 3, scene: 'vale', speaker: 'aurora',
    story: 'Agora quero saber quantos habitantes há de cada espécie.',
    task: 'Mostre cada <code>especie</code> e a quantidade de habitantes dela.',
    concept: '<code>GROUP BY coluna</code> separa as linhas em grupos com o mesmo valor, e a função de agregação ' +
      'é calculada para cada grupo: <code>SELECT coluna, COUNT(*) FROM tabela GROUP BY coluna</code>.',
    hint: 'SELECT especie, COUNT(*) FROM habitante GROUP BY ...',
    solution: 'SELECT especie, COUNT(*) FROM habitante GROUP BY especie',
    type: 'select', expected: 'SELECT especie, COUNT(*) FROM habitante GROUP BY especie',
    require: [{ re: '\\bgroup\\s+by\\b', msg: 'Use GROUP BY para agrupar por espécie.' }],
    success: 'Mais humanos do que eu imaginava.'
  },
  {
    id: 'm25', chapter: 3, scene: 'vale', speaker: 'aurora',
    story: 'Qual colônia concentra mais riqueza?',
    task: 'Mostre cada <code>colonia_id</code> e a <b>soma</b> dos créditos dos habitantes dessa colônia.',
    hint: 'Agrupe por colonia_id e use SUM(creditos).',
    solution: 'SELECT colonia_id, SUM(creditos) FROM habitante GROUP BY colonia_id',
    type: 'select', expected: 'SELECT colonia_id, SUM(creditos) FROM habitante GROUP BY colonia_id',
    require: [{ re: '\\bgroup\\s+by\\b', msg: 'Use GROUP BY.' }, { re: '\\bsum\\s*\\(', msg: 'Use a função SUM.' }],
    success: 'O Vale Cristal soma mais créditos, mas na Cratera Rubra (colônia 2) quase tudo está nas mãos de uma só pessoa: Vex Draal.'
  },
  {
    id: 'm26', chapter: 3, scene: 'vale', speaker: 'aurora',
    story: 'Última pergunta: quais profissões são as mais comuns? Só me interessam as que têm <b>mais de 2</b> habitantes.',
    task: 'Mostre cada <code>profissao</code> e a quantidade de habitantes, mas apenas das profissões com mais de 2 habitantes.',
    concept: '<code>WHERE</code> filtra linhas <i>antes</i> do agrupamento. Para filtrar os <i>grupos</i>, use ' +
      '<code>HAVING</code> depois do <code>GROUP BY</code>: <code>... GROUP BY coluna HAVING COUNT(*) &gt; 5</code>.',
    hint: 'SELECT profissao, COUNT(*) FROM habitante GROUP BY profissao HAVING ...',
    solution: 'SELECT profissao, COUNT(*) FROM habitante GROUP BY profissao HAVING COUNT(*) > 2',
    type: 'select', expected: 'SELECT profissao, COUNT(*) FROM habitante GROUP BY profissao HAVING COUNT(*) > 2',
    require: [{ re: '\\bhaving\\b', msg: 'Use HAVING para filtrar os grupos.' }],
    success: 'Relatório completo! Excelente trabalho.'
  },
  {
    id: 'm27', chapter: 3, scene: 'vale', speaker: 'aurora',
    story: 'Promessa é dívida: 150 créditos para você.',
    task: 'Some 150 aos seus créditos.',
    hint: 'É como a missão em que o Bip-42 pagou você.',
    solution: 'UPDATE habitante SET creditos = creditos + 150 WHERE id = {{pid}}',
    type: 'modify', verb: 'UPDATE',
    expected: 'UPDATE habitante SET creditos = creditos + 150 WHERE id = {{pid}}',
    require: [{ re: 'creditos\\s*\\+', msg: 'Use uma conta: creditos = creditos + 150.' }],
    success: 'Agora você tem 450 créditos. De volta às Dunas de Prata!'
  },

  /* ===================== CAPÍTULO 5: PEÇAS E PILOTOS ===================== */
  {
    id: 'm28', chapter: 4, scene: 'dunas', speaker: 'nix',
    story: 'Voltou com o dinheiro? Então pague: 450 créditos.',
    task: 'Subtraia 450 dos seus créditos.',
    hint: 'Desta vez a conta é uma subtração.',
    solution: 'UPDATE habitante SET creditos = creditos - 450 WHERE id = {{pid}}',
    type: 'modify', verb: 'UPDATE',
    expected: 'UPDATE habitante SET creditos = creditos - 450 WHERE id = {{pid}}',
    require: [{ re: 'creditos\\s*-', msg: 'Use uma conta: creditos = creditos - 450.' }],
    success: 'Pagamento confirmado.'
  },
  {
    id: 'm29', chapter: 4, scene: 'dunas', speaker: 'nix',
    story: 'Negócio fechado. O cristal é seu.',
    task: 'Torne-se o proprietário do item <code>\'cristal de energia\'</code>.',
    hint: 'É como pegar a chave de plasma, lá no começo.',
    solution: "UPDATE item SET proprietario_id = {{pid}} WHERE nome = 'cristal de energia'",
    type: 'modify', verb: 'UPDATE',
    expected: "UPDATE item SET proprietario_id = {{pid}} WHERE nome = 'cristal de energia'",
    success: 'O cristal brilha na sua mão. Hora de voltar ao Vale Cristal.'
  },
  {
    id: 'm30', chapter: 4, scene: 'vale', speaker: 'tobias',
    story: 'Com o cristal, consigo consertar o propulsor. Mas há outro problema: para sair de Kalyx ' +
      'é preciso atravessar o cinturão de asteroides. Você vai precisar de um <b>piloto</b> experiente.',
    task: 'Liste todos os dados dos habitantes cuja profissão é <code>\'piloto\'</code>.',
    hint: "WHERE profissao = '...'",
    solution: "SELECT * FROM habitante WHERE profissao = 'piloto'",
    type: 'select', expected: "SELECT * FROM habitante WHERE profissao = 'piloto'",
    success: 'Yara Lunis é hostil. E Mira Solano... está <b>capturada</b>!'
  },
  {
    id: 'm31', chapter: 4, scene: 'vale', speaker: 'aria',
    story: 'O <code>colonia_id</code> é só um número. Para saber o <b>nome</b> da colônia de cada piloto, ' +
      'é preciso combinar as tabelas <code>habitante</code> e <code>colonia</code>.',
    task: 'Mostre o nome de cada piloto e o <b>nome da colônia</b> onde ele vive (nessa ordem de colunas).',
    concept: '<code>JOIN</code> combina linhas de duas tabelas que se relacionam: ' +
      '<code>SELECT a.col, b.col FROM a JOIN b ON a.chave = b.id</code>. ' +
      'Quando duas tabelas têm colunas com o mesmo nome, escreva <code>tabela.coluna</code> ' +
      '(por exemplo, <code>habitante.nome</code> e <code>colonia.nome</code>).',
    hint: 'SELECT habitante.nome, colonia.nome FROM habitante JOIN colonia ON habitante.colonia_id = colonia.id WHERE ...',
    solution: "SELECT habitante.nome, colonia.nome FROM habitante JOIN colonia ON habitante.colonia_id = colonia.id WHERE habitante.profissao = 'piloto'",
    type: 'select',
    expected: "SELECT habitante.nome, colonia.nome FROM habitante JOIN colonia ON habitante.colonia_id = colonia.id WHERE habitante.profissao = 'piloto'",
    require: [{ re: '\\bjoin\\b', msg: 'Use JOIN para combinar as tabelas.' }],
    success: 'Mira está presa na Cratera Rubra.'
  },
  {
    id: 'm32', chapter: 4, scene: 'vale', speaker: 'oskar',
    story: 'Cratera Rubra... Sei quem manda lá, mas quero ver você descobrir sozinho.',
    task: 'Mostre o nome do habitante que é <b>líder</b> da colônia <code>\'Cratera Rubra\'</code>.',
    hint: 'A coluna colonia.lider_id guarda o id do líder: FROM colonia JOIN habitante ON colonia.lider_id = habitante.id',
    solution: "SELECT habitante.nome FROM colonia JOIN habitante ON colonia.lider_id = habitante.id WHERE colonia.nome = 'Cratera Rubra'",
    type: 'select',
    expected: "SELECT habitante.nome FROM colonia JOIN habitante ON colonia.lider_id = habitante.id WHERE colonia.nome = 'Cratera Rubra'",
    require: [{ re: '\\bjoin\\b', msg: 'Use JOIN entre colonia e habitante.' }],
    success: 'Vex Draal. Foi ele quem prendeu a Mira.'
  },
  {
    id: 'm33', chapter: 4, scene: 'vale', speaker: 'oskar',
    story: 'O Vex carrega as chaves da prisão com ele. Veja o que ele tem.',
    task: 'Mostre apenas o <b>nome</b> dos itens que pertencem ao habitante chamado <code>\'Vex Draal\'</code>, ' +
      'combinando as tabelas <code>item</code> e <code>habitante</code>.',
    hint: "SELECT item.nome FROM item JOIN habitante ON item.proprietario_id = habitante.id WHERE habitante.nome = '...'",
    solution: "SELECT item.nome FROM item JOIN habitante ON item.proprietario_id = habitante.id WHERE habitante.nome = 'Vex Draal'",
    type: 'select',
    expected: "SELECT item.nome FROM item JOIN habitante ON item.proprietario_id = habitante.id WHERE habitante.nome = 'Vex Draal'",
    require: [{ re: '\\bjoin\\b', msg: 'Use JOIN entre item e habitante.' }],
    success: 'A chave da cela! Precisamos dela.'
  },
  {
    id: 'm34', chapter: 4, scene: 'vale', speaker: 'oskar',
    story: 'Antes de invadir, planeje. Quantos habitantes há em cada colônia?',
    task: 'Mostre o <b>nome de cada colônia</b> e a quantidade de habitantes que vivem nela.',
    concept: '<code>JOIN</code> e <code>GROUP BY</code> funcionam juntos: primeiro as tabelas são combinadas, ' +
      'depois as linhas são agrupadas.',
    hint: 'SELECT colonia.nome, COUNT(*) FROM habitante JOIN colonia ON ... GROUP BY colonia.nome',
    solution: 'SELECT colonia.nome, COUNT(*) FROM habitante JOIN colonia ON habitante.colonia_id = colonia.id GROUP BY colonia.nome',
    type: 'select',
    expected: 'SELECT colonia.nome, COUNT(*) FROM habitante JOIN colonia ON habitante.colonia_id = colonia.id GROUP BY colonia.nome',
    require: [{ re: '\\bjoin\\b', msg: 'Use JOIN para obter o nome da colônia.' }, { re: '\\bgroup\\s+by\\b', msg: 'Use GROUP BY.' }],
    success: 'Seis na Cratera Rubra. Tome cuidado. Partindo para a Cratera!'
  },

  /* ===================== CAPÍTULO 6: O RESGATE ===================== */
  {
    id: 'm35', chapter: 5, scene: 'cratera', speaker: 'aria',
    story: 'Sensores detectam vigias patrulhando a prisão.',
    task: 'Liste todos os dados dos habitantes da espécie <code>\'drone\'</code>.',
    hint: "WHERE especie = '...'",
    solution: "SELECT * FROM habitante WHERE especie = 'drone'",
    type: 'select', expected: "SELECT * FROM habitante WHERE especie = 'drone'",
    success: 'Dois drones. O xerife Oskar deixou com você um desativador remoto.'
  },
  {
    id: 'm36', chapter: 5, scene: 'cratera', speaker: 'aria',
    story: 'Desativador pronto. Ao desativar os drones, os registros deles somem do banco de dados.',
    task: 'Remova da tabela <code>habitante</code> todos os registros da espécie <code>\'drone\'</code>.',
    concept: '<code>DELETE FROM tabela WHERE condicao</code> apaga as linhas que atendem à condição. ' +
      '<b>Cuidado:</b> <code>DELETE FROM tabela</code> sem <code>WHERE</code> apaga a tabela inteira!',
    hint: "DELETE FROM habitante WHERE especie = '...'",
    solution: "DELETE FROM habitante WHERE especie = 'drone'",
    type: 'modify', verb: 'DELETE',
    expected: "DELETE FROM habitante WHERE especie = 'drone'",
    success: 'Drones desativados. O caminho está livre.'
  },
  {
    id: 'm37', chapter: 5, scene: 'cratera', speaker: 'aria',
    story: 'Vex Draal está roncando no trono. A chave da cela está pendurada no cinto dele.',
    task: 'Pegue a <code>\'chave da cela\'</code>: torne-se o proprietário dela.',
    hint: 'UPDATE item SET proprietario_id = ... WHERE nome = ...',
    solution: "UPDATE item SET proprietario_id = {{pid}} WHERE nome = 'chave da cela'",
    type: 'modify', verb: 'UPDATE',
    expected: "UPDATE item SET proprietario_id = {{pid}} WHERE nome = 'chave da cela'",
    success: 'Peguei! Para a prisão, rápido.'
  },
  {
    id: 'm38', chapter: 5, scene: 'cratera', speaker: 'mira',
    story: 'Quem é você? Não importa! Me tire daqui e me leve para o Vale Cristal, rápido.',
    task: 'Com um único comando, mude o <code>status</code> de Mira Solano para <code>\'amigavel\'</code> ' +
      '<b>e</b> a <code>colonia_id</code> dela para 1.',
    concept: 'Um <code>UPDATE</code> pode alterar várias colunas de uma vez, separadas por vírgula: ' +
      '<code>SET col1 = valor1, col2 = valor2</code>.',
    hint: "UPDATE habitante SET status = 'amigavel', colonia_id = 1 WHERE ...",
    solution: "UPDATE habitante SET status = 'amigavel', colonia_id = 1 WHERE nome = 'Mira Solano'",
    type: 'modify', verb: 'UPDATE',
    expected: "UPDATE habitante SET status = 'amigavel', colonia_id = 1 WHERE nome = 'Mira Solano'",
    success: 'Livre! Eu piloto qualquer coisa que tenha motor. Vamos embora!'
  },

  /* ===================== CAPÍTULO 7: DECOLAGEM ===================== */
  {
    id: 'm39', chapter: 6, scene: 'nave', speaker: 'mira',
    story: 'Essa nave não decola com peso extra. Jogue fora as sucatas que você carrega.',
    task: 'Apague da tabela <code>item</code> todos os itens cujo nome <b>começa</b> com <code>sucata</code>.',
    hint: "DELETE FROM item WHERE nome LIKE '...%'",
    solution: "DELETE FROM item WHERE nome LIKE 'sucata%'",
    type: 'modify', verb: 'DELETE',
    expected: "DELETE FROM item WHERE nome LIKE 'sucata%'",
    success: 'Bem mais leve.'
  },
  {
    id: 'm40', chapter: 6, scene: 'nave', speaker: 'tobias',
    story: 'Me entregue as peças e eu conserto o propulsor num instante. Meu id é 2.',
    task: 'Com um único comando, transfira para Tobias (id 2) a <code>\'chave de plasma\'</code>, ' +
      'o <code>\'kit de reparo\'</code> e o <code>\'cristal de energia\'</code>.',
    hint: "UPDATE item SET proprietario_id = 2 WHERE nome IN (...)",
    solution: "UPDATE item SET proprietario_id = 2 WHERE nome IN ('chave de plasma', 'kit de reparo', 'cristal de energia')",
    type: 'modify', verb: 'UPDATE',
    expected: "UPDATE item SET proprietario_id = 2 WHERE nome IN ('chave de plasma', 'kit de reparo', 'cristal de energia')",
    success: 'Propulsor consertado! Ela está pronta para voar.'
  },
  {
    id: 'm41', chapter: 6, scene: 'nave', speaker: 'aria',
    story: 'Última verificação antes da decolagem: confirmar a tripulação.',
    task: 'Liste <code>nome</code> e <code>profissao</code> dos habitantes <b>amigáveis</b> cuja profissão seja ' +
      '<code>\'piloto\'</code> ou <code>\'astronauta\'</code>.',
    hint: "WHERE status = 'amigavel' AND profissao IN ('...', '...')",
    solution: "SELECT nome, profissao FROM habitante WHERE status = 'amigavel' AND profissao IN ('piloto', 'astronauta')",
    type: 'select',
    expected: "SELECT nome, profissao FROM habitante WHERE status = 'amigavel' AND profissao IN ('piloto', 'astronauta')",
    success: 'Tripulação confirmada: piloto e astronauta. Motores ligados. Contagem regressiva: 3... 2... 1...'
  }
];

window.SQLPlanetContent['pt-BR'].ending = {
  scene: 'decolagem',
  title: 'Missão cumprida!',
  text: 'A Andorinha rasga a atmosfera de Kalyx. Mira desvia dos asteroides como quem dança, ' +
    'e em poucos minutos o planeta vermelho e prateado vira um ponto no retrovisor. ' +
    'Você está voltando para casa, {{nome}}, e leva na bagagem algo que nenhuma tempestade de areia vai espalhar: ' +
    'as 41 missões de SQL que você cumpriu.'
};
