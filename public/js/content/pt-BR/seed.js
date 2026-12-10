/*
 * SQL Planet - banco de dados inicial do planeta Kalyx (pt-BR).
 *
 * Este script roda no navegador de cada jogador, dentro de um SQLite
 * em WebAssembly (sql.js). Cada aba tem o seu próprio banco, por isso
 * as sessões nunca interferem umas nas outras.
 *
 * Os VALORES não têm acentos (ex.: 'amigavel', 'medico') para que o
 * jogador não tropece na digitação. Textos da história podem ter acentos.
 */
window.SQLPlanetContent = window.SQLPlanetContent || {};
window.SQLPlanetContent['pt-BR'] = window.SQLPlanetContent['pt-BR'] || {};

window.SQLPlanetContent['pt-BR'].seed = `
CREATE TABLE colonia (
  id       INTEGER PRIMARY KEY,
  nome     TEXT NOT NULL,
  lider_id INTEGER
);

CREATE TABLE habitante (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  nome       TEXT NOT NULL,
  colonia_id INTEGER,
  especie    TEXT,
  profissao  TEXT,
  creditos   INTEGER DEFAULT 0,
  status     TEXT
);

CREATE TABLE item (
  nome            TEXT PRIMARY KEY,
  proprietario_id INTEGER
);

INSERT INTO colonia (id, nome, lider_id) VALUES
  (1, 'Vale Cristal', 1),
  (2, 'Cratera Rubra', 6),
  (3, 'Dunas de Prata', 12);

INSERT INTO habitante (id, nome, colonia_id, especie, profissao, creditos, status) VALUES
  (1,  'Aurora Nunes',  1, 'humano',     'governante',  950,  'amigavel'),
  (2,  'Tobias Ferraz', 1, 'humano',     'engenheiro',  280,  'amigavel'),
  (3,  'Kael Zorn',     1, 'zorgoniano', 'minerador',   410,  'amigavel'),
  (4,  'Lia Moura',     1, 'humano',     'medico',      520,  'amigavel'),
  (5,  'Bip-42',        1, 'robo',       'comerciante', 760,  'amigavel'),
  (6,  'Vex Draal',     2, 'zorgoniano', 'governante',  1800, 'hostil'),
  (7,  'Rok Tarn',      2, 'zorgoniano', 'engenheiro',  330,  'hostil'),
  (8,  'Drone X-9',     2, 'drone',      'vigia',       0,    'hostil'),
  (9,  'Drone X-10',    2, 'drone',      'vigia',       0,    'hostil'),
  (10, 'Mira Solano',   2, 'humano',     'piloto',      90,   'capturado'),
  (11, 'Grax',          2, 'zorgoniano', 'minerador',   640,  'hostil'),
  (12, 'Selene Okafor', 3, 'humano',     'governante',  1100, 'amigavel'),
  (13, 'Nix Altair',    3, 'humano',     'comerciante', 870,  'amigavel'),
  (14, 'Unit-7',        3, 'robo',       'engenheiro',  150,  'amigavel'),
  (15, 'Zeta Quorn',    3, 'zorgoniano', 'comerciante', 430,  'hostil'),
  (16, 'Ravi Castelo',  3, 'humano',     'minerador',   220,  'amigavel'),
  (17, 'Pip',           1, 'robo',       'cozinheiro',  60,   'amigavel'),
  (18, 'Yara Lunis',    3, 'humano',     'piloto',      310,  'hostil'),
  (19, 'Oskar Venn',    1, 'humano',     'xerife',      380,  'amigavel');

INSERT INTO item (nome, proprietario_id) VALUES
  ('chave de plasma',       NULL),
  ('bussola quantica',      NULL),
  ('lanterna de fotons',    NULL),
  ('kit de reparo',         NULL),
  ('sucata de titanio',     NULL),
  ('sucata de cobre',       NULL),
  ('cristal de energia',    13),
  ('cristal opaco',         16),
  ('celula de combustivel', 5),
  ('traje termico',         4),
  ('mapa estelar',          12),
  ('chave da cela',         6),
  ('coroa de obsidiana',    6),
  ('escudo de energia',     7),
  ('gerador portatil',      11),
  ('detector de minerais',  3),
  ('radio antigo',          17),
  ('binoculo',              19);
`;

/* Descrição das tabelas para o painel lateral (ordem e tipos das colunas). */
window.SQLPlanetContent['pt-BR'].schema = [
  { table: 'colonia',   columns: ['id', 'nome', 'lider_id'] },
  { table: 'habitante', columns: ['id', 'nome', 'colonia_id', 'especie', 'profissao', 'creditos', 'status'] },
  { table: 'item',      columns: ['nome', 'proprietario_id'] }
];
